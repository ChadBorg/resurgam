// The signs of the controller's buttons, painted dot by dot. One rule: the letter is always bone. What has a sign of its own on the Thor (A, B, X, Y, the triangle of Start, the square of Select)
// is laid out of bones, as on the wall of an ossuary. A shoulder is a smaller letter under a long bone or a rib, a moved stick stands in a ring with a point each way. A pressed stick lies in a dish of bone,
// it's pushed in there. The cross is four bones, each for itself. A golden nail holds the letter where the button sits on the Thor.
// The keys of the keyboard on the lower screen are the same signs, "k:a" to "k:z", "k:7", "k:f4", "k:@", "k:shift": the same bones, the same fire, only without the nail, for that says where a button sits on the Thor.
// Their dots are in letters.js. They stand on a stone that somebody else paints, so their picture says more: x and y, where the letter's upper left dot lies in it at rest. s: how many dots deep it is, the stone goes with it.
// heat: 0 to 1, how much it burns, for the light in the joints round the stone. Whatever shines there takes it from here and has no clock of its own, or it flashes
// paint(name, {is, t, long, fire}) gives {w, h, d}: the dots, with an edge of EDGE dots all round for sparks and crumbs that fly out of the sign itself.
// lamp: Ctrl and its like, on without a finger until they're tapped again. One looks back at them while searching for the next key, so they have to be readable: they flare up, then they are bone again and only their foot stands in the fire. stays: the fire reaches higher.
// is: as key.js says it. t: for how many ms it has been down, or let go. long: after how many ms of holding something happens, 0 for nothing. had: for how many ms it was down before it was let go. fed: for how many ms it had been burning already when it was pressed again. ash: {t, had}, if it was as good as out when it was pressed again: for how many ms it had been going out, and how long it was down that time. fire: whose fire it burns with. The cross takes one of these for each of its bones: {up: {...}, left: {...}, ...}
import {FIRE, CANDLE} from "./light.js"
import {LETTERS, SMALLS} from "./letters.js"
export const EDGE = 4, COOL = 330, EMBER = 330, GLOW = 300, FED = 230, LONG = 1000, OUT = 130
// Until when something moves, in ms: after that nothing is painted any more. A held one is an ember for as long as it's held
export const LASTS = {rest: 0, up: COOL + 120, none: 200}
const DEEP = "040306", known = new Map(), abgr = h => { let v = known.get(h); if (v === undefined) known.set(h, v = (0xff000000 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0); return v }
const shade = (h, k) => [0, 2, 4].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("")
// from the darkest glow to white hot
const glows = {}, glow = fire => { if (glows[fire]) return glows[fire]; const t = FIRE[fire]?.tones || CANDLE; return glows[fire] = [shade(t[0], .35), shade(t[0], .7), t[0], t[1], t[2], ...(fire === "box" ? ["ffb066", "fff0c8"] : [t[3], t[4]])] }
class Pic {
  constructor(w, h) { this.w = w + 2 * EDGE; this.h = h + 2 * EDGE; this.c = new Array(this.w * this.h) }
  set(x, y, c) { x += EDGE; y += EDGE; if (c && x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y * this.w + x] = c }
  // made once, when the picture is finished and somebody looks at it
  get d() { return this.dots ||= Uint32Array.from(this.c, c => (c ? abgr(c) : 0)) }
}
const key2 = (x, y) => x * 64 + y, hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v) }
const deep = t => (t < 16 ? 2 : t < 55 ? 3 : t < 90 ? 2 : 1)
// ---- what it's doing, in numbers. s: how many dots deep. fill: how much of the holding is over. cool: how far it has gone out
// nth: pressed how many times in a row. No flame and no spark comes twice the same, and it doesn't flash with every press either: it burns on
// for GLOW ms after the last one and goes out only then, once. Nothing bright may flash more than three times a second in one place, that can hurt people
// old: for how many ms it hasn't been topped up. gone: for how many it has been going out. burnt: how far the fuse has got, now or the last time, for what burnt then still glows
// In a row, that is pressed again within a second, it stays down and burns on evenly: nothing in it moves or flares, whatever the finger does. When no other press comes it comes up once and goes out once, stay ms after the last one.
// Each press only sends one spark off, from another place each time. run: for how many ms the row has been going. reach: how far the fuse got in it, for that never goes back. bursts: held for its purpose the ring bursts, but never twice within a second
function now(is, t, long, had, fed, nth, ash, run = 0, reach = 0, stay = 0, bursts = true, wait = 0) {
  const down = is === "down" || is === "held", row = nth > 0 && (down || is === "up"), since = down ? t : had + t, fill = !long ? 0 : Math.min(1, (is === "up" ? had : t) / long), burnt = row ? Math.max(fill, reach) : fill, bang = row && down && long && bursts && t > long, more = row ? {nth, ash, calm: !bang, row: run, one: since / 300, old: Math.max(0, down ? t - LONG : t - stay), spark: -1} : {fed, nth: 0, ash: null, calm: false, row: null, one: null, old: null}
  // the ring has just burst: it goes out in peace first, only then does it catch again
  if (row && ash && since < wait) return {...more, t: 999, long, had: ash.had, fed: 0, gone: ash.t + since, s: 0, fill: 1, burnt: 1, cool: Math.min(1.3, (ash.t + since) / COOL), old: null, crumb: -1}
  if (row && !bang && (down ? t <= LONG : t < stay)) return {...more, t: ash ? Math.min(130, since - wait) : 130, long, fed: ash ? 0 : FED, s: 1, hot: true, fill, burnt, crumb: -1}
  if (down) return {spark: t < 230 && !long ? t / 230 : -1, ...more, t, long, s: deep(t), hot: true, fill, burnt, crumb: -1}
  if (is === "up") { const gone = t - (row ? stay : 0); return {spark: t < 200 ? t / 200 : -1, ...more, t: gone, long, had: row ? had + stay : had, gone, s: gone < (row ? OUT : 24) ? 1 : 0, low: gone < OUT, fill, burnt, cool: Math.min(1, gone / COOL), crumb: -1} }
  return {t, s: is === "none" ? 1 : 0, dull: is === "none", crumb: is === "none" ? t / 180 : -1, spark: -1}
}
// what flies off: a few sparks, they rise from the ends of the bones as over any fire. When it's out, two wisps of smoke, and the ash falls off. Or a crumb of the wall, that falls
function flies(p, n, F, from, seed, all) {
  if (n.one != null && n.one < 1) { const [x, y] = all[Math.floor((n.nth * .618 + .3) % 1 * all.length)], k = n.one; p.set(Math.round(x + (hash(seed, 3) - .5) * 5 * k + Math.sin(k * 5)), Math.round(y - 2 - 6 * k), F[k < .4 ? 6 : k < .75 ? 5 : 4]) }
  if (n.spark >= 0) from.slice(0, 4).forEach(([x, y], i) => { const k = (n.spark - .12 - .13 * ((i * 2 + seed) % 4)) * 1.6; if (k > 0 && k < 1) p.set(Math.round(x + (hash(seed, i) - .5) * 5 * k + Math.sin(k * 5 + i)), Math.round(y - 2 - 6 * k), F[k < .4 ? 6 : k < .75 ? 5 : 4]) })
  const smoke = n.cool ?? (n.hot && !n.long && n.t > EMBER ? (n.t - EMBER) / COOL + .3 : 0)
  if (smoke > .3) from.slice(0, 2).forEach(([x, y], i) => { const k = (smoke - .3 - .12 * i) / .6; if (k > 0 && k < 1) p.set(Math.round(x + Math.sin(k * 6 + 2 * i)), Math.round(y - 2 - 5 * k), k < .5 ? "5a5558" : "353136") })
  if (n.cool != null) for (let i = 0; i < 4; i++) { const k = (n.gone - 215 - 28 * i) / 150, [x, y] = from[(i + seed) % from.length]; if (k > 0 && k < 1) p.set(Math.round(x + (hash(i, seed) - .5) * 5 + Math.sin(k * 4 + i)), Math.round(Math.max(y, 5) + 1 + 6 * k * k + 2 * k), k < .5 ? "84807f" : "484548") }
  if (n.crumb >= 0) for (let i = 0; i < 3; i++) { const k = n.crumb - .12 * i; if (k >= 0 && k < 1) { const x = Math.round(p.w / 2 - EDGE - 4 + 3 * i + (hash(seed, i) - .5) * 2), y = Math.round(p.h - 2 * EDGE - 4 + 7 * k * k); p.set(x, y, "755748"); if (i === 1) p.set(x + 1, y, "513a33") } }
}
// ---- laid out of bones: a light, b, c in shadow, d a stain, k where one lies over another. Each stroke is one bone, thin in the middle, its two ends never alike
const LAID = {
  a: [".....###......", "....#####.....", "....k#####....", "....##k###....", "....##k.##k...", "....#k..###...", "...##k...##...", "...########k..", "..##kkkkk###..", "..##......##k.", ".##k......###.", "####.....#####", "##.#.....##.##"],
  b: [".#.##.##....", "#########...", ".##.k..###..", ".##k....##k.", ".##k...##k..", ".##.#####k..", ".#d#.kk###..", ".##k....##k.", ".##k.....##k", ".##k....###k", "####.k####k.", "#########k..", "##.##.k....."],
  x: ["##.##....##.##", "#####....####.", ".####....##k..", "..####..##k...", "...k###k#.....", "....k###......", "....k###k.....", "....#k#d#.....", "...##k.###....", "..##k..k###...", ".###....####..", "#####...#####.", "##.##...##.##."],
  y: ["##.##....##.##", "#####....####.", ".####....###..", "..####..##k...", "...k###k##....", "....k####.....", ".....k##k.....", ".....###......", ".....###......", ".....#d#......", ".....###......", "....#####.....", "....##.##....."],
  up: ["##..#.", "######", ".####.", "..##..", "..##..", "..##.."],
  left: ["##.....", "###....", ".######", ".######", "###....", ".#....."],
  right: [".....##", "....###", "######.", "######.", "....###", ".....##"],
  down: ["..##..", "..##..", "..##..", ".####.", "######", ".#..##"]}
// Shoulders: smaller letters under one long bone, L1 and R1, for the long flat bar on the Thor, or under a rib, L2 and R2, for the half moon. The thicker end is the outer one.
// A stick is round. Moved: a ring with a point each way. Pressed: a dish, and in it still smaller letters
const SMALL = {R: "##.##../######./.##k.##/.##k.##/.#####./.####k./.##k##./###.###/##...##", L: "##.#.../####.../.##k.../.##..../.##..../.##...#/.##..##/#######/##.####", 1: ".##/###/###/.##/.##/.##/.##/###/#.#", 2: ".####./##k.##/#..k##/...##k/..##k./.##k../##k..#/######/##.###", 3: "#####./##.##./..##k./.####./k..##k/....##/#...##/##k##./.####."}
const TINY = {L: "##../##../##../##../##../##.#/####/####", R: "####./##..#/##..#/##..#/####./##.#./##..#/##..#", 3: "###./#.##/..##/.##./..##/..##/#.##/###.", l: "##../##../##../##../##../##.#/####", r: "####./##..#/##..#/####./##.#./##..#/##..#"}
const ROOF = {1: [".##................", "##################.", "###################", ".##.............##k"], 2: [".......######......", "....###########....", "########kkkkkk####.", "####k...........###", ".##..............#."]}
const mirror = r => r.map(q => [...q].reverse().join("")), split = (k, S = SMALL) => S[k].split("/")
// lay(w, h, [rows, x, y], ...): one over the other
const lay = (w, h, ...parts) => { const o = Array.from({length: h}, () => Array(w).fill(".")); for (const [q, x, y] of parts) q.forEach((l, j) => [...l].forEach((k, i) => { if (k !== ".") o[y + j][x + i] = k })); return o.map(l => l.join("")) }
// where a small letter cracks, and which dots are its own
const STROKES = {R: ["1,1 1,3 2,5 2,7 1,8", "4,0 5,1 5,3 4,4", "4,5 5,7 5,8"], L: ["1,1 1,3 2,5 2,6 1,7", "3,7 6,7"], 1: ["1,1 1,3 2,5 2,7"], 2: ["2,0 4,1 4,2 3,4 2,5 1,6 1,7", "3,7 5,7"], 3: ["2,0 3,1 3,2 2,3", "3,3 4,4 5,5 4,7 2,8"], Ls: ["0,0 0,6", "1,6 3,6"], Rs: ["0,0 0,7", "2,0 3,0 4,1 4,3 3,4", "3,5 4,6 4,7"], ls: ["0,0 0,5", "1,6 3,6"], rs: ["0,0 0,6", "2,0 3,0 4,1 4,2 3,3", "3,4 4,6"], "3s": ["0,0 2,0 3,1 3,2 2,3 1,3", "3,4 3,5 2,7 0,7"]}
const INNER = {}, SMALLER = {}, own = (name, q, x, y, a, b, S = SMALL, k = "") => { INNER[name] = new Set(q.flatMap((l, j) => [...l].flatMap((k, i) => (k === "." ? [] : [key2(x + i, y + j)])))); const put = (c, x0) => STROKES[c + k].map(s => s.split(" ").map(v => { const [i, j] = v.split(",").map(Number); return `${i + x0},${j + y}` }).join(" ")); SMALLER[name] = [...put(a, x), ...(b ? put(b, x + split(a, S)[0].length + 1) : [])] }
const word = (a, b, S) => split(a, S).map((l, i) => l + "." + split(b, S)[i])
// a stick that's moved: the same dish, smaller, and a point each way beside it
const TOP = [".....................", ".....................", ".....................", ".....................", ".....................", "........#####........", ".......#.....#.......", "......#.......#......", ".....#.........#.....", ".....#.........#.....", ".....#.........#.....", ".....#.........#.....", ".....#.........#.....", "......#.......#......", ".......#.....#.......", "........#####........", ".....................", ".....................", ".....................", ".....................", "....................."], POINTS = ["..........#..........", ".........###.........", "........#####........", ".....................", ".....................", ".....................", ".....................", ".....................", "..#...............#..", ".##...............##.", "###...............###", ".##...............##.", "..#...............#..", ".....................", ".....................", ".....................", ".....................", ".....................", "........#####........", ".........###.........", "..........#.........."]
const DISH = ["......#######......", "...####.....####...", "..##...........##..", ".##.............##.", ".##.............##.", "##...............##", "##...............##", "##...............#d", "##...............##", "#d...............##", "##...............##", ".##.............##.", ".##.............##.", "..##...........##..", "...####.....####...", "......#######......"]
// its floor, 0 to 1 from the edge that lies in shadow to the one the light falls on
const floorOf = M => new Map(M.flatMap((l, y) => [...l].flatMap((k, x) => (k === "." && y && y < M.length - 1 && /[#d]/.test(l.slice(0, x)) && /[#d]/.test(l.slice(x)) ? [[key2(x, y), (y - 1.5 + x / 12) / (M.length - 2)]] : []))))
// The edge of a small round button. It stands out of the case, so it has a side below, and pressed it goes in
const DISC = [".....#####.....", "...##.....##...", "..#.........#..", ".#...........#.", ".#...........#.", "#.............#", "#.............#", "#.............#", "#.............#", ".#...........#.", ".#...........#.", "..#.........#..", "...##.....##...", ".....#####....."], FLOOR = {dish: floorOf(DISH), stud: floorOf(DISC), top: floorOf(TOP)}
for (const a of "LR") {
  const n = a.toLowerCase(); for (const b of "12") { const q = word(a, b), m = ROOF[b], w = m[0].length; const x = w - q[0].length >> 1; LAID[n + b] = lay(w, 15, [a === "L" ? m : mirror(m), 0, 0], [q, x, 6]); own(n + b, q, x, 6, a, b) }
  const q = word(a, "3", TINY), x = a === "L" ? 5 : 4; LAID[n + "3"] = lay(19, 16, [DISH, 0, 0], [q, x, 4]); own(n + "3", q, x, 4, a, "3", TINY, "s"); const m = split(n, TINY), v = 8; LAID[n + "s"] = lay(21, 21, [TOP, 0, 0], [POINTS, 0, 0], [m, v, 7]); own(n + "s", m, v, 7, n, "", TINY, "s"); POINTS.forEach((l, y) => [...l].forEach((k, x) => k === "#" && INNER[n + "s"].add(key2(x, y))))
}
// Start, Select and Home are small round buttons on the Thor with their sign printed on them: a triangle, a square, a little house. (Home is not ours, it's only shown where one says what holding it does.)
const print = (name, q, x, y) => { LAID[name] = lay(15, 14, [DISC, 0, 0], [q, x, y]); INNER[name] = new Set(q.flatMap((l, j) => [...l].flatMap((k, i) => ("#d".includes(k) ? [key2(x + i, y + j)] : [])))) }
print("start", ["##.......", "####.....", "#..###...", "#....###.", "d......##", "#....###.", "#..###...", "####.....", "##......."], 4, 2)
print("select", ["########", "##....##", "#......#", "#......#", "d......#", "#......#", "##....##", "########"], 3, 3)
print("home", ["....#....", "...###...", "..##.##..", ".##...##.", "##.....##", ".#.....#.", ".#.##..#.", ".#.##..#."], 3, 3)
const STUDS = ["start", "select", "home"], BOWLS = ["l3", "r3", "ls", "rs", ...STUDS], bowlOf = n => BOWLS.includes(n)
// where the light falls on it: a lit, b, c in shadow. It comes from the upper left
const lights = n => { const R = LAID[n], on = (x, y) => "#d".includes(R[y]?.[x] || "."); LAID[n] = R.map((r, y) => [...r].map((k, x) => { if (k !== "#") return k; if ((STUDS.includes(n) || n[1] === "s") && !INNER[n].has(key2(x, y))) { const v = x + y - (r.length + R.length) / 2 + 1; return v < -3.5 ? "a" : v > 3.5 ? "c" : "b" } const v = !on(x, y - 1) + !on(x - 1, y) - !on(x + 1, y) - !on(x, y + 1); return v > 0 ? "a" : v < -1 || v < 0 && !on(x, y + 1) ? "c" : "b" }).join("")) }
for (const n in LAID) lights(n)
// how far along the way a dot lies, 0 to 1: the fire of a long press runs there. In a dish it's the rim, once round from the top
const WAY = {a: (x, y) => (x < 6 ? (12 - y) / 30 : .4 + y / 20), b: (x, y) => (x < 4 ? (12 - y) / 30 : .4 + y / 20), x: (x, y) => (Math.abs(x + y - 12.5) < 3.2 ? y / 24 : .5 + y / 24), y: (x, y) => (y > 6 ? .6 + (y - 6) / 15 : x < 7 ? y / 20 : .3 + y / 20)}
// the same as a share of all its dots, so the fire runs as fast everywhere and is through just when it's time
const each = f => Object.fromEntries(Object.entries(LAID).map(([n, R]) => [n, f(n, R)]))
const runs = (n, R) => { const q = R.flatMap((l, y) => [...l].flatMap((k, x) => ("abcd".includes(k) && !(bowlOf(n) && INNER[n].has(key2(x, y))) ? [[bowlOf(n) ? (Math.atan2(x - R[0].length / 2 + .5, R.length / 2 - .5 - y) / 6.2832 + 1) % 1 : WAY[n] ? WAY[n](x, y) : x, x, y]] : []))).sort((a, b) => a[0] - b[0]); return new Map(q.map(([, x, y], i) => [key2(x, y), i / q.length])) }, RUN = each(runs)
// the ends of the bones, they catch fire first and go out last
const ENDS = {home: [[3.5, 7], [11, 7], [7, 3], [4, 10], [10, 10]], a: [[6, 1], [2, 11], [11, 11]], b: [[1.5, .5], [1.5, 11.5], [7, 1], [8.5, 11]], x: [[2, 1], [11, 1], [2, 11], [10, 11]], y: [[2, 1], [11, 1], [6, 11]], start: [[4, 2], [4, 10], [12, 6]], select: [[3, 3], [10, 3], [3, 10], [10, 10]], up: [[1, 0], [4, 0], [2.5, 5]], left: [[0, .5], [0, 4.5], [6, 2.5]], right: [[6, .5], [6, 4.5], [0, 2.5]], down: [[1, 5], [4, 5], [2.5, 0]], l1: [[1.5, 1], [17, 2], [4, 14], [13, 14]], r1: [[1.5, 2], [17, 1], [4, 14], [13, 14]], l2: [[1, 3], [17, 3], [9, 0], [4, 14], [13, 14]], r2: [[1, 3], [17, 3], [9, 0], [4, 14], [13, 14]], ls: [[10, 0], [.5, 10], [20, 10], [10, 20], [9, 7], [9, 13]], rs: [[10, 0], [.5, 10], [20, 10], [10, 20], [9, 7], [9, 13]], l3: [[5.5, 4], [5.5, 11], [8, 10], [11, 4], [11, 11]], r3: [[4.5, 4], [4.5, 11], [8, 11], [11, 4], [11, 11]]}
// where each bone cracks: along its length, as dry bone does in the fire, and once across below a knot. The light comes out of it. Each line runs from dot to dot
const LINES = {home: ["7,3 3,7", "7,3 11,7", "4,8 4,10", "10,8 10,10"], a: ["3,11 2,10 3,8 4,6 5,3 6,1 7,3 9,5 10,8 11,11", "5,7 8,7"], b: ["1,1 1,4 2,6 2,9 1,12", "5,1 8,2 9,3 8,4", "5,5 7,6 9,7 10,9 8,11 5,11"], x: ["2,1 3,3 5,4 5,5 6,6 7,7 8,8 9,9 10,11", "11,0 9,2 8,4", "4,7 3,8 2,9 2,11"], y: ["2,1 3,3 5,4 6,6 6,9 5,11", "11,0 9,3 8,4"], start: ["4,2 4,10", "6,3 9,4 12,6", "11,7 8,8 6,9"], select: ["3,3 3,9", "5,3 10,3", "10,5 10,10", "8,10 3,10"], up: ["1,0 2,2 2,5", "3,3 3,4"], left: ["1,4 2,3 6,3", "3,2 4,2"], right: ["5,1 4,2 0,2", "2,3 3,3"], down: ["2,0 2,3 1,4", "3,1 3,2"], l1: ["2,1 7,1 8,2 15,2"], r1: ["3,2 10,2 11,1 16,1"], l2: ["2,2 5,1 13,1 16,2"], r2: ["2,2 5,1 13,1 16,2"], ls: ["10,0 10,2", "0,10 2,10", "20,10 18,10", "10,20 10,18"], rs: ["10,0 10,2", "0,10 2,10", "20,10 18,10", "10,20 10,18"], l3: [], r3: []}
for (const n of BOWLS) if (n[1] !== "s") LINES[n].push(...(STUDS.includes(n) ? ["6,0 10,1 12,2", "13,3 14,6 13,10", "10,12 7,13 2,11", "1,10 0,7 1,3 4,1"] : ["7,0 13,1 16,3", "17,4 18,7 16,12", "14,14 8,15 3,13", "1,11 0,7 2,3 5,1"]))
const steps = s => { const q = s.split(" ").map(v => v.split(",").map(Number)), o = []; q.slice(1).forEach(([x, y], i) => { const [a, b] = q[i], m = Math.max(Math.abs(x - a), Math.abs(y - b)) || 1; for (let k = i ? 1 : 0; k <= m; k++) o.push([Math.round(a + (x - a) * k / m), Math.round(b + (y - b) * k / m)]) }); return o }
// how far from its middle, 0 to 1: it opens there and runs to both ends
const cracks = n => new Map([...LINES[n], ...(SMALLER[n] || [])].flatMap(s => { const o = steps(s); return o.map(([x, y], i) => [key2(x, y), Math.abs(2 * i / (o.length - 1) - 1)]) })), CRACK = each(cracks)
// how far a dot lies from a crack: 0 in it, 1 right beside it, 2 anywhere else. The light only reaches to 1, the rest is charred
const fars = (n, R) => { const at = (x, y) => CRACK[n].get(key2(x, y)) < .9; return new Map(R.flatMap((l, y) => [...l].map((_, x) => [key2(x, y), at(x, y) ? 0 : at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ? 1 : 2]))) }, FAR = each(fars)
// the lightest dot of all: on each knot, where it looks to the light
const shines = (n, R) => new Set(ENDS[n].flatMap(([ex, ey]) => { let best = 0, d = 2.6; R.forEach((l, y) => [...l].forEach((k, x) => { const v = Math.hypot(x - ex, y - ey) + .3 * (x + y - ex - ey); if (k === "a" && v < d) { d = v; best = key2(x, y) } })); return best ? [best] : [] })), SHINE = each(shines)
// ---- the keyboard. A, B, X and Y are the ones of the buttons. A word and F1 to F12 are written out of small letters. Each is only made ready when it's painted for the first time
const WORDS = {esc: "ESC", tab: "TAB", ctrl: "CTRL", alt: "ALT", signs: "@#?", abc: "ABC", small_y: "Y"}, board = n => n[1] === ":", words = n => board(n) && !LETTERS[n.slice(2)] && !LAID[n.slice(2)], QUIETER = {win: 1, android: 1, away: 1}
const moved = (l, by) => l.map(s => s.split(" ").map(v => { const [x, y] = v.split(",").map(Number); return `${x + by},${y}` }).join(" "))
function learn(name) {
  const k = name.slice(2); if (LAID[k]?.length === 13 && k.length === 1) { for (const T of [LAID, ENDS, LINES, CRACK, FAR, SHINE, TONGUES, RUN]) T[name] = T[k]; return }
  if (LETTERS[k]) [LAID[name], LINES[name]] = LETTERS[k]
  else { let x = 0; const g = [...(WORDS[k] || k.toUpperCase())].map(c => { const [q, l] = SMALLS[c], at = x; x += q[0].length + 1; return [q, moved(l, at)] }); LAID[name] = g[0][0].map((_, y) => g.map(([q]) => q[y]).join(".")); LINES[name] = g.flatMap(q => q[1]) }
  // its knots are where a crack begins or ends. The two highest that lie apart carry a flame, one high, one low
  const ends = []; for (const l of LINES[name]) { const q = l.split(" "); for (const v of [q[0], q[q.length - 1]]) { const p = v.split(",").map(Number); if (!ends.some(e => Math.hypot(e[0] - p[0], e[1] - p[1]) < 2.6)) ends.push(p) } }
  ends.sort((a, b) => a[1] - b[1] || (a[0] * 7 + k.charCodeAt(0)) % 5 - (b[0] * 7 + k.charCodeAt(0)) % 5); ENDS[name] = ends; const [one] = ends, two = ends.find(e => Math.abs(e[0] - one[0]) > 3 && e[1] < 7), high = +(k.charCodeAt(k.length - 1) % 3 > 0); TONGUES[name] = [[one[0], two ? high : 1], ...(two ? [[two[0], 1 - high]] : [])]
  // on a word the flames are low and stand in the middle of its first and its last letter, on top of it
  if (words(name)) { const w = [...(WORDS[k] || k.toUpperCase())].map(c => SMALLS[c][0][0].length), all = LAID[name][0].length; TONGUES[name] = [[w[0] >> 1, 0], [all - 1 - (w.at(-1) >> 1), 0]] }
  lights(name); const R = LAID[name]; RUN[name] = new Map(); CRACK[name] = cracks(name); FAR[name] = fars(name, R); SHINE[name] = shines(name, R)
}
// ---- the nail, where the button sits on the Thor: X above, A right, B below, Y left. It goes with the letter that's printed there, so turning A and B round in the settings doesn't move it
const AT = {x: "n", a: "e", b: "s", y: "w"}, NAIL = {n: [6, 3], e: [10, 5], s: [5, 12], w: [4, 7]}
const nail = (p, x, y, n, free) => { const C = n.hot && !n.calm && n.t < 200 ? ["ffffff", "ffe7a8", "ffe7a8", "f0c667"] : ["ffe7a8", "f0c667", "d9ae4f", "8a5f2c"]; for (let a = -1; a < 3; a++) for (let b = -1; b < 3; b++) if (!(a > -1 && a < 2 && b > -1 && b < 2) && free(x + a, y + b)) p.set(x + a, y + b, DEEP); C.forEach((c, i) => p.set(x + i % 2, y + (i >> 1), c)) }
const BONES = {a: "c2b4a2", b: "978876", c: "62564e", d: "665950", k: DEEP}, DULL = {a: "9c8b79", b: "746659", c: "4a403c", d: "574b44", k: DEEP}, CHAR = {a: "5a4a46", b: "3e3231", c: "261d1e", d: "261d1e", k: DEEP}, BROWN = {a: "8f6a49", b: "694a35", c: "443025", d: "4a3428", k: DEEP}, QUIET = {a: "ac9d8a", b: "94866f", c: "76695b", d: "6f6356", k: DEEP}, ASH = {a: "95908f", b: "6e6a6b", c: "484548", d: "504c4e", k: DEEP}
// Each letter hangs on its one nail. Struck it goes in, let go it swings round the nail until it's still: X from side to side below its nail, A and Y up and down beside theirs, B on top of its own.
// So the movement says as well where the button sits. What hangs on no nail, Start and Select, only lies there: its bones are knocked apart and close again
const swing = n => (n.cool != null && !n.calm ? 3.4 * Math.exp(-n.t / 140) * Math.sin(n.t / 34) : 0)
const MOVES = {n: (x, y, a) => [Math.round(a * (y - 3) / 9), 0], s: (x, y, a) => [Math.round(a * (12 - y) / 11), 0], e: (x, y, a) => [0, Math.round(-.75 * a * (12 - x) / 11)], w: (x, y, a) => [0, Math.round(-.75 * a * (x - 3) / 10)]}
// a rim bursts into four, cut where it isn't quite even
const CUT = (x, y) => (Math.atan2(y - 6.5, x - 7) / 1.5708 + 4.3) % 4, RING = (x, y) => [[.8, .7], [-.6, .9], [-.9, -.6], [.7, -.9]][Math.floor(CUT(x, y))]
const SPLIT = (x, y) => [x < 3 ? -1 : x > 17 ? 1 : 0, y < 3 ? -1 : y > 17 ? 1 : 0], APART = {l1: (x, y) => [0, y < 5 ? -1 : 0], r1: (x, y) => [0, y < 5 ? -1 : 0], l2: (x, y) => [0, y < 5 ? -1 : 0], r2: (x, y) => [0, y < 5 ? -1 : 0]}
const FLAMES = [["..3", ".4.", "45.", "556"], [".3.", "...", ".54", "655"], ["3..", "44.", ".5.", "565"], [".4.", "455"], [".3."]], LOW = [[".3.", ".5."], ["..4", ".5."], ["4..", ".5."], [".4."], [".3."]]
const TORCH = [[".2.", ".3.", "34.", "45.", "455", "565", "564"], ["..2", ".3.", ".43", "453", "554", "565", "564"], [".2.", ".3.", "343", ".54", "455", "565", "564"]]
// where the flames stand: no fire comes in pairs, so one is high, one low, and on every sign in another place
const TONGUES = {home: [[7, 1], [10, 0]], a: [[6, 1], [10, 0]], b: [[2, 0], [7, 1]], x: [[2, 1], [11, 0]], y: [[2, 0], [10, 1]], start: [[6, 0], [4, 1]], select: [[4, 0], [9, 1]], up: [[4, 1]], left: [[1, 1]], right: [[4, 1]], down: [[2, 1]], l1: [[4, 1], [13, 0]], r1: [[6, 0], [14, 1]], l2: [[2, 0], [10, 1]], r2: [[6, 0], [16, 1]], ls: [[10, 1], [19, 0]], rs: [[10, 0], [1, 1]], l3: [[6, 0], [11, 1]], r3: [[5, 1], [12, 0]]}
// The four bones of the cross: where each lies, and which way is out. Pressed it's knocked towards the middle, let go it springs out and back
const CROSS = {up: [5, 0, 0, -1], left: [0, 5, -1, 0], right: [9, 5, 1, 0], down: [5, 10, 0, 1]}
// It burns from the middle outwards: the shaft first. A knot that's red all over is a heart
const FROM = {up: [2.5, 5], left: [6, 2.5], right: [0, 2.5], down: [2.5, 0]}
const spring = n => (n.calm ? -!!(n.hot || n.low) : n.hot ? (n.t < 16 || n.t > 54 ? -1 : -2) : n.dull ? -1 : n.cool == null || n.t > 150 ? 0 : n.t < 24 ? -1 : n.t < 56 || n.t > 90 ? 1 : 2)
// The dish: dark along the inner edge above, light along the one below, for it's hollow. Pressed the letter sinks into it and the light goes over to the other edge
const BOWL = [DEEP, "0a070a", "0e0a0d", "151014", "1f181a", "3d322e"], OTHER = {a: "c", b: "b", c: "a", d: "d"}
// The small round one is a slice of bone: a pale rim, dark in the middle, and a side one sees until it's pressed in
const SLICE = {a: "cfc1ae", b: "a99a86", c: "85776a", d: "665950"}, FACE = ["2b2421", "231d1b", "1b1614"], SIDE = ["564a41", "3a312c"], SUNK = {a: "a99a86", b: "b9ab97", c: "cfc1ae", d: "978876"}
// a letter this small has no room for a dark side
const SMALLEST = {a: "c2b4a2", b: "ad9f8c", c: "8d7f6e", d: "857767"}, RIM = {a: "b5a794", b: "978876", c: "756859", d: "655849"}
const press = n => (n.calm ? 2 * !!(n.hot || n.low) : n.hot ? (n.t < 16 ? 1 : 2) : n.dull ? 1 : n.cool == null || n.t > 95 ? 0 : n.t < 24 ? 1 : -1)
const pop = n => (n.calm ? +!!(n.hot || n.low) : n.hot ? (n.t < 55 ? 2 : 1) : n.dull ? 1 : n.cool == null || n.t > 95 ? 0 : n.t < 24 ? 1 : -1)
// how far what stands above the fire is bone again, and the fire below: how many rows of the letter glow
const lamp = (n, o) => { const row = o.nth > 0, was = o.is === "up"; n.stays = o.stays; if (n.hot || n.cool != null) n.lamp = Math.max(0, Math.min(1.3, ((was ? o.had : o.t) - (row ? LONG : EMBER)) / COOL)) + (n.cool ?? 0) }
// how much it burns as a whole: it catches in a tenth of a second, calms down to an ember, and goes out
const warm = (n, T) => (n.hot || n.cool != null ? Math.max(0, 1 - (n.cool ?? 0)) * (n.calm && n.old == null ? 1 : Math.min(T / 110, 1, Math.max(n.stays ? .7 : .45, 1 - (n.calm ? n.old : T - EMBER) / 450))) : 0)
function laid(name, n, F, p, ox = 0, y0 = 0) {
  const typed = board(name), small = typed && words(name); if (typed && !LAID[name] && name !== "k:space") learn(name)
  if (name === "k:space") return Object.assign(new Pic(1, 13 + 5), {x: EDGE, y: EDGE + 1, s: n.s, heat: +warm(n, (n.fed || 0) + (n.cool != null ? n.had + n.t : n.t)).toFixed(3)})
  const gone = n.long && n.t > n.long && n.hot ? n.t - n.long : n.cool != null && !(n.long && n.had > n.long) ? n.t : 999, burst = n.long && n.hot, knock = gone > 169 || n.calm ? 0 : burst ? (gone < 30 ? 2 : gone < 94 ? 3 : gone < 126 ? 2 : 1) : gone < 24 || gone > 80 ? 1 : 2
  const R = LAID[name], w = R[0].length, side = AT[name], bowl = bowlOf(name), stud = STUDS.includes(name), top = name[1] === "s", floor = FLOOR[stud ? "stud" : top ? "top" : "dish"], out = CROSS[name], oy = top ? -1 : (ROOF[name[1]] ? 0 : 1) + (bowl || out ? 0 : n.s), a = swing(n), dots = [], at = new Set(), hop = typed ? Math.min(0, pop(n)) : 0; p ||= new Pic(w, typed ? R.length + 5 : 18)
  const put = (x, y, c) => p.set(x + ox, y + y0 + oy, c), inner = (x, y) => INNER[name].has(key2(x, y)), k2 = out ? spring(n) : stud ? press(n) : top ? (n.calm ? +!!(n.hot || n.low) : n.hot ? (n.t > 15 && n.t < 55 ? 2 : 1) : n.cool != null && n.t < 60 ? 1 : 0) : bowl ? pop(n) : 0, down = stud ? k2 : 0
  const move = (x, y) => (typed ? [0, hop] : side ? MOVES[side](x, y, a) : out ? [out[2] * k2, out[3] * k2] : top ? SPLIT(x, y).map(v => v * k2) : bowl ? (inner(x, y) ? [0, k2] : burst && knock ? RING(x, y).map((v, i) => Math.round(v * knock) + i * down) : [0, down]) : knock ? APART[name](x, y).map(v => v * knock) : [0, 0])
  R.forEach((q, y) => [...q].forEach((k, x) => { if (!"abcd".includes(k)) return; const [i, j] = move(x, y); dots.push([x, y, k, x + i, y + j]); at.add(key2(x + i, y + j)) }))
  const has = (x, y) => at.has(key2(x, y)), hollow = (x, y) => bowl && floor.has(key2(x, y - down)), end = (x, y) => Math.min(...ENDS[name].map(e => Math.hypot(e[0] - x, e[1] - y))), hot = n.hot && (!n.long || bowl), [cx, cy] = side ? [NAIL[side][0] + .5, NAIL[side][1] - .5] : [0, 0]
  for (const [, , , X, Y] of dots) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (!has(X + i, Y + j) && !hollow(X + i, Y + j)) put(X + i, Y + j, DEEP)
  // what lies in shadow inside a letter. The grinning face burns inside: pressed, its eyes and its mouth light up, and the bone round them goes black
  const holes = name === "k:android" ? warm(n, (n.fed || 0) + (n.cool != null ? n.had + n.t : n.t)) : 0; if (typed) R.forEach((q, y) => [...q].forEach((k, x) => { if (k === "k" && !has(x, y + hop)) put(x, y + hop, holes > .08 ? F[holes > .7 ? 6 : holes > .4 ? 5 : holes > .2 ? 4 : 2] : DEEP) }))
  if (oy < 2) for (const [, , , X, Y] of dots) if (!has(X + 1, Y + 1) && !has(X + 1, Y + 2) && !hollow(X + 1, Y + 2) && !hollow(X, Y)) put(X + 1, Y + 2, "030204")
  const T = (n.fed || 0) + (n.cool != null ? n.had + n.t : n.t), lit = hot && (T > 50 || n.ash && n.ash.t + T < .4 * COOL) || n.cool < .4
  if (stud) {
    const all = [...floor.keys(), ...(burst && knock ? [] : dots.filter(d => !inner(d[0], d[1])).map(d => key2(d[0], d[1])))]
    for (const q of all) for (let i = -1; i < 2; i++) { const X = (q >> 6) + i, Y = (q & 63) + 3; if (!has(X, Y) && !hollow(X, Y)) put(X, Y, DEEP) }
    for (const q of all) for (let j = down + 1; j < 3; j++) { const X = q >> 6, Y = (q & 63) + j; if (!has(X, Y) && !hollow(X, Y)) put(X, Y, SIDE[+(X > 9)]) }
    for (const [q, v] of floor) put(q >> 6, (q & 63) + down, lit ? F[+(v > .8)] : FACE[v < .3 ? 0 : v < .75 ? 1 : 2])
  } else if (bowl) { const sunk = n.hot || n.dull || n.cool != null && n.t < 24; for (const [q, v] of floor) { const u = Math.max(0, Math.min(.99, sunk ? 1 - v : v)); put(q >> 6, q & 63, lit && u > .3 ? F[u > .8 ? 1 : 0] : BOWL[Math.floor(u * (sunk ? 5 : 6))]) } }
  if (bowl && !n.hot && !n.dull) for (const [x, y, , X, Y] of dots) if (inner(x, y)) for (const [i, j, c] of stud ? [[-1, -1, "0c0908"], [0, -1, "0c0908"], [1, 1, "4d423a"], [0, 1, "4d423a"]] : [[1, 1, DEEP]]) if (hollow(X + i, Y + j) && !has(X + i, Y + j) && (c !== "4d423a" || !has(X + i + 1, Y + j + 1))) put(X + i, Y + j, c)
  // What bursts is white for a moment, then yellow, orange, red: each piece cools from its ends, and the crack goes last
  // Bone in the fire turns brown, then black, then it glows. It catches where the nail sits, for that's where one presses, and runs from there. Without a nail it runs from the ends of the bones to their middle, or, held for a purpose, along the bones: what it hasn't reached is still bone.
  // Behind the front the light stays only in the cracks and right beside them. The rest chars, the knots first, and on what looks up grows ash
  // Let go early, the front runs on, and each dot cools from when it caught fire. What was held for a purpose and let go too soon stays bone from there on
  // Lit again when it was as good as out, it catches like the first time, only out of its own ash instead of bone
  const open = Math.min(1, (T - 50) / 110), cracks = CRACK[name], far = FAR[name], tick = Math.floor(T / 140), slow = Math.floor(T / 560), front = side ? 3 + T * .12 : out ? .8 + T * .06 : 1.9 + T * .075, ember = (k, i, w) => (small ? F[T < 600 || n.cool != null ? (i ? 5 : 4) : i ? 4 : 3] : w < 2 ? F[i ? 3 : 2] : CHAR[k])
  // it goes out dot by dot, the cracks last: glowing, black, grey, and bone again
  // a word this small keeps its whole shape all the while: no part of it goes black before the others, or an F is a Y
  const fades = (h, k, i, u, w, bone) => (small ? (h < .12 ? (w ? ember(k, i, w) : F[6]) : h < .28 ? F[i || !w ? 5 : 4] : h < .42 ? F[i || !w ? 4 : 3] : h < .56 ? F[3] : h < .8 ? ASH[k] : bone) : h < .1 ? (w ? ember(k, i, w) : F[6 - (u > .45)]) : h < .3 ? (w ? (w < 2 && i ? F[2] : CHAR[k]) : F[5 - (u > .6)]) : h < .46 ? (w ? CHAR[k] : F[3]) : h < .6 ? CHAR[k] : h < .8 ? ASH[k] : bone)
  for (const [x, y, k, X, Y] of dots) {
    // the rim of a dish stays what it is, but while something is held for a purpose the fire runs round on it
    const rim = bowl && !inner(x, y), L = n.long && (!bowl || rim), C = n.dull ? DULL : rim ? stud ? SLICE : RIM : stud ? SUNK : bowl ? SMALLEST : small || typed && QUIETER[name.slice(2)] ? QUIET : BONES; if (rim && (!n.long || n.dull)) { put(X, Y, C[!stud && (n.hot || n.cool != null && n.t < 24) ? OTHER[k] : k]); continue }
    // A small word burns evenly, only its foot is darker: the arm of an F is a single dot, and in the shade
    const i = small ? +(y < R.length - 1) : {a: 2, b: 1, d: 1, c: 0}[k], e = rim ? 11.8 * Math.min(CUT(x, y) % 1, 1 - CUT(x, y) % 1) : out ? Math.hypot(FROM[name][0] - x, FROM[name][1] - y) : end(x, y), u = cracks.get(key2(x, y)), w = Math.min(bowl && !rim || small ? 1 : 2, far.get(key2(x, y))), h0 = hash(x * 5 + 1, y * 3); let c = k === "a" && !n.dull && !rim && SHINE[name].has(key2(x, y)) ? "e2d4bd" : C[k]
    if (n.hot || n.cool != null) {
      // by how many dots the front is past this one, and for how many ms
      const d = L ? (Math.max(.02, n.burnt) - RUN[name].get(key2(x, y))) * 34 : front - (side ? Math.hypot(x - cx, y - cy) : e), since = L ? d * n.long / 34 + (n.cool != null ? (n.old ?? n.t) + Math.max(0, n.had - n.long) : 0) : n.old != null ? Math.min(n.ash ? d * (side ? 8.3 : 13) : 1e9, 25 + n.old) : d * (side ? 8.3 : 13), odd = .26 * (h0 - .5) - (w ? 0 : .16), h = Math.min(n.cool ?? 0, since / COOL) + odd
      if (!L && bowl && burst && gone < 100) c = F[w ? 5 : 6]
      else if (L && n.hot && n.t > n.long) { const g = gone / 260 + .3 * Math.max(0, 1 - e / 5) + .12 * h0; c = gone < 30 ? F[6] : g < .34 ? F[w ? 5 : 6] : g < .52 ? F[w ? 4 - !i : 6] : g < .74 ? F[w ? 3 - (w > 1) : 5] : g < .95 ? (w ? ember(k, i, w) : F[5]) : w ? (w < 2 && i ? F[2] : CHAR[k]) : F[4 + (hash(x * 7 + y, tick) > .5)] }
      else if (n.lamp > 0) { const v = R.length - 1 - y, f = small ? 2 : 3, lick = hash(x * 3 + 1, slow) > .5; c = v >= f ? fades(n.lamp + odd, k, i, u, w, v === f && !(n.cool > .5) ? BROWN[k] : C[k]) : n.cool != null ? fades(n.cool + odd, k, i, u, w, C[k]) : F[v ? v === 1 ? 5 - lick : 4 - lick : 6 - lick] }
      else if (d <= 0 && n.ash) c = L && RUN[name].get(key2(x, y)) * n.long > n.ash.had ? C[k] : fades((n.ash.t + T) / COOL + odd, k, i, u, w, C[k])
      else if (d <= 0) c = L && n.cool > .2 ? C[k] : d > -1.3 ? CHAR[k] : d > -2.6 ? BROWN[k] : C[k]
      else if (!w && n.hot && (L || (n.old ?? 99) >= 40 && u <= open)) c = F[L || T < EMBER ? 6 - (u > .45) : Math.max(small ? 4 : 3, 5 + (Math.abs(u - (T / 900 % 1)) < .2) - (u > .7) - (hash(x * 7 + y, tick) > .85))]
      else if (out && w > 1) c = n.cool == null || h < .5 ? CHAR[k] : h < .75 ? ASH[k] : C[k]
      else if (since < 20) c = F[i ? 5 : 4]
      else if (since < 55 + 90 * h0 && h < .3) c = F[!w ? 6 : i ? 4 : 3]
      else if (n.hot) c = i === 2 && w && !L && !small && e < (T - 480) / 130 ? ASH[k] : ember(k, i, w)
      else c = fades(h, k, i, u, w, C[k])
    }
    put(X, Y, c)
  }
  // the fire it stands in, behind the letter: low, one tongue higher than the next, and it moves twice a second at most
  if (n.lamp > .6 && n.hot) for (let x = -1; x <= w; x++) { const q = hash(x * 5, slow) * .5 + hash(x * 3, 7) * .5, high = Math.round((.4 + 1.6 * q) * (x < 0 || x === w ? .5 : 1)); for (let b = 0; b < high; b++) if (!has(x, R.length - 1 - b)) put(x, R.length - 1 - b, F[b === high - 1 ? 2 : b ? 3 : 4]) }
  // Tapped twice it stays: then it stands between two flames, one high, one low, beside it and never over it
  if (n.lamp > .6 && n.hot && n.stays) for (const [x, way, less] of [[-1, -1, 0], [w, 1, 2]]) TORCH[(slow + less) % 3].slice(less).forEach((q, j) => [...q].forEach((c, i) => { if (+c) put(x + way * i, R.length - 7 + less + j, F[+c]) }))
  // the flames stand behind the letter. A foot stays, a tip is another one every time
  if (hot && n.t < EMBER || n.cool < .3 && (n.old == null || !n.long || bowl)) TONGUES[name].forEach(([x, high], e) => {
    const col = dots.filter(d => d[0] === x && (!bowl || inner(d[0], d[1]))).sort((q, v) => q[4] - v[4])[0]; if (!col || side && Math.hypot(col[0] - cx, col[1] - cy) > front || out && Math.hypot(FROM[name][0] - col[0], FROM[name][1] - col[1]) > front) return
    const f = (high ? FLAMES : LOW)[n.calm && !(n.ash && T < 45) && n.cool == null ? (Math.floor((n.row || 0) / 260) + e) % 3 : n.cool == null && n.t > 290 ? 4 : n.cool != null || T < 45 || n.t > 240 ? 3 : (Math.floor(T / 60) + e + (n.nth || 0)) % 3], X = col[3], Y = col[4] - f.length
    f.forEach((q, b) => [...q].forEach((k, c) => { if (+k && !has(X - 1 + c, Y + b)) put(X - 1 + c, Y + b, F[+k]) }))
  })
  if (side) { const [x, y] = NAIL[side]; nail(p, x + ox, y + y0 + (side === "e" || side === "w" ? 1 : 0) + n.s, n, (X, Y) => !has(X - ox, Y - y0 - oy)) }
  if (burst && gone < 220) (bowl ? [[12, 12], [2, 11], [2, 2], [12, 1], [14, 6]] : ENDS[name]).forEach(([x, y], q) => { const k = gone / 220, a = Math.atan2(y - R.length / 2, x - w / 2) + 1.1 * (hash(q, 5) - .5), l = 3 + (5 + 4 * hash(q, 2)) * Math.sqrt(k); if (k < .5 + .5 * hash(q, 8)) for (const s of k < .3 ? [0, 1] : [0]) put(Math.round(x + Math.cos(a) * (l - s)), Math.round(y + Math.sin(a) * (l - s) + 4 * k * k), F[k < .35 ? 6 : k < .7 ? 5 : 3]) })
  const fuse = n.long && n.hot && n.t < n.long && dots.find(([x, y]) => RUN[name].get(key2(x, y)) >= n.fill)
  if (fuse) for (let q = 0; q < 3; q++) { const k = ((n.t / 150 + q / 3) % 1), g = hash(q, Math.floor(n.t / 150 + q / 3)) - .5; if (k > .15) put(Math.round(fuse[3] + g * 9 * k), Math.round(fuse[4] - 5 * k + 4 * k * k), F[k < .5 ? 6 : 4]) }
  flies(p, n, F, ENDS[name].map(e => [e[0] + ox, e[1] + y0 + oy]), name.charCodeAt(typed ? 2 : 0) + 3 * (n.nth || 0), n.one == null ? [] : dots.filter(d => !out || Math.hypot(FROM[name][0] - d[0], FROM[name][1] - d[1]) > 3.5).map(d => [d[3] + ox, d[4] + y0 + oy]))
  if (typed) Object.assign(p, {x: EDGE, y: EDGE + 1, s: n.s, heat: +warm(n, T).toFixed(3)}); return p
}
// A and B the other way round: the two letters, one before the other. k: 0 A is in front, 1 B is, and between that they go past each other
export function pair(k = 0) {
  const p = new Pic(20, 18), at = v => [Math.round(7 * v), 1 + Math.round(3 * (1 - v))], back = {a: "978876", b: "62564e", c: "40363a", d: "40363a"}
  for (const [name, v, C] of (k < .5 ? [["b", 1 - k, back], ["a", k, BONES]] : [["a", k, back], ["b", 1 - k, BONES]])) { const [ox, oy] = at(v); for (const pass of [0, 1]) LAID[name].forEach((l, y) => [...l].forEach((c, x) => { if (!"abcd".includes(c)) return; if (pass) return p.set(x + ox, y + oy, C[c]); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) p.set(x + i + ox, y + j + oy, DEEP) })) }
  return p
}
const one = (o, name, F, ...at) => { const n = now(o.is || "rest", o.t || 0, o.long || 0, o.had ?? 999, o.fed || 0, o.nth || 0, o.ash, o.run, o.reach, o.stay, o.bursts, o.wait); if (o.lamp) lamp(n, o); return laid(name, n, F, ...at) }
export function paint(name, o = {}) {
  const F = glow(o.fire); if (name !== "dpad") return one(o, name, F)
  const p = new Pic(16, 18); for (const n in CROSS) one(o[n] || {}, n, F, p, CROSS[n][0], CROSS[n][1]); return p
}
