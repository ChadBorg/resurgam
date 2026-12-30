// THE DEAD BAT IN THE BLOOD (jug.js). It lies on the floor of the bottle, crushed as if by a pestle in a mortar: one heap, highest in the middle, nothing in its place. The skull is split from the eye to the teeth, its jaw lies on the other side and upside down, the ear is torn off.
// What says "bat" at every level is a broken fan: three fingers from one wrist, one of them snapped, with a rag of the wing between them.
// Now and then it twitches, and seldomer it tries to heal: the pieces pull together, the skull lifts, an eye glows. But the blood is cursed. It climbs after the new flesh, turns it black and eats it, and everything falls apart again. It never comes to anything, on the cord neither.
import {Dots, lerp, rnd, soft} from "./blood.js"
const HIDE = "0b090e 17141b 26222d 3d3645".split(" "), SKIN = "4a2c38 6e4450 96656c".split(" "), RAW = "3e1018 74303a a8565c d08c84".split(" "), OLD = "5a4c46 8c7d73 bcaea3 e4dace".split(" "), BLACK = "060408"
const KEY = {a: OLD[3], b: OLD[2], c: OLD[1], d: OLD[0], r: RAW[0], R: RAW[1], M: RAW[2], W: RAW[3], h: HIDE[1], f: HIDE[2], p: "706784", q: "4a4358", t: "f4ebdf", "#": "050306", 1: SKIN[0], 2: SKIN[1], 3: SKIN[2]}
// x: pulp, lumps of dark flesh and black hide
const HEAP = [
"...........a................",
"...........ba.......ab......",
".p..........b......bRc......",
".pp.........c3....b2.c......",
".phpp.......c13..b31..c.....",
"..pMhpp..b...b12cc113..b....",
"..pRMhhpqcRR.c11b1123..b....",
"...pRMMhhqMRRrb1b13.3..c....",
"...qhRMMhhRMRrbabb22313.a...",
"...bbqhhhrRRMbRrcxx113hq....",
"..bb##qhRrbRrMRRrxbxxx3hhq..",
"..bb##qrMR#bbRrMRxxbxxxxhhq.",
"..cbbb##xbbbbcxxxbxxcbbbcxq.",
".qxcbt#xbbbbbxxxcxxxbxxxbbhq",
".xxxx##xxtxtxxtxxbxxt#tx.xx.",
"qxxbxxxxxxxxxxxxxxcxxxxxxxxf",
"xxxxcxxbxxxxbxxxxbxxxxxxbxx.",
"..xxbxxxxxxxxxxxxxxxxxxcxx..",
"....xxxxxxxxxxxxxxxxxxxx....",
".....kkrkkhkkrkkhkkrk......."]
// as far as it ever gets: tendons haul the pieces back to where they belong, but the skull won't close, the jaw hangs by a thread, and one sees through it. e, E: the eye
const KNITS = [
".......................ab...",
".....................bbRa...",
"...................bbR1c2...",
".................bbRr1c12c..",
"...........pq...cbR11c112c..",
"......##RRhhMphpbRr1c1112c..",
".....###RRRhMhphpb1c111#2c..",
"....RRaaabcrhhqhp.c112#2c...",
"..aabbbbc##eRRrRhp.c12#.2c..",
".##bbbbrb##eERrR....c1#.2d..",
".abbbbcraabbRRrr....33..2d..",
".a#t##a#cbRRrRRRp........d..",
"...t###..rRrcRRRq........d..",
"....rrrrM.RrrRbRRq..........",
"..t..rrrM.qRMRRbRMq.........",
"..t##a#aMqrRMrcRRbRRq.......",
"..bbbbbbbqrRMRRMRMcRrq..b...",
"..#cbccc#.xrRMRbRMRcRrbxxxq.",
"..q#####bxxxRRMRMRRxxxcxxxf.",
".xxxcbxxxxbxxxxxxxxxxxbcxxx.",
"..xxxcxxxxxcxxxbcxxxxxbcxx..",
"...xxcxxxxxxxccxxxxxxxckxx..",
"....xxxxxxxxxxxxxxxxxxxx....",
".....kkrkkhkkrkkhkkrkk......"]
// Once the blood has climbed over the front fang, only two teeth with two dark gaps are left of the jaw, and that looks like a tiny face. So from that picture on one of the gaps is bone: [column, row]
const GAP = [6, 15], jawed = (c, x, y, q) => c.drowned && x === GAP[0] && y === GAP[1] ? "c" : q
// the tendons that pull: from where in the heap to which piece
const HAULS = [[[16, 12], [18, 7]], [[18, 14], [19, 9]], [[20, 16], [24, 12]], [[4, 16], [5, 12]], [[10, 15], [7, 11]]]
// the pieces: [columns, rows, how far below its place it begins, how far aside]. The rest is the mound
const PIECES = {wing: [16, 27, 0, 12, 11, 0], brow: [7, 15, 0, 12, 8, 1], snout: [0, 6, 7, 12, 7, -1], jaw: [1, 8, 13, 17, 4, 0]}
const OF = (x, y) => Object.keys(PIECES).find(n => { const [a, b, c, d] = PIECES[n]; return x >= a && x <= b && y >= c && y <= d && !(n === "wing" && y > 10 && x < 20) }) || "mound", TO = HAULS.map(([, [x, y]]) => OF(x, y))
// FALLS: how far together it is when it begins to fall. BACK: what sticks out of the heap [from column, to column, how deep it lies before it comes up]: the torn ear, the splinter, the fan
const FALLS = .86, BACK = [[0, 8, 5], [8, 15, 7], [15, 28, 2]]
// c: {rise: 0 to 1, how far it has pulled itself together; heave: how far the middle of the heap lifts; twitch: 0 to 1; eye: 0 to 3; jaw: the jaw hangs a dot lower; fell: it falls apart again}
export function corpse(c) {
  const p = new Dots(64, 68), k = c.rise || 0, tw = c.twitch || 0, eye = ["050306", "640d19", "c41a36", "ff6a5c"][Math.round(c.eye || 0)], lump = (x, y) => soft(x * .38 + 3, y * .52 + 1), pulp = (x, y) => { const v = lump(x, y), lit = v - lump(x - 1, y - 1); return v > .57 ? (lit > .09 ? "4a4358" : lit > .04 ? HIDE[3] : HIDE[1]) : v > .5 ? HIDE[0] : lit < -.05 ? RAW[0] : lit > .13 && rnd(x, y) > .7 ? RAW[3] : lit > .09 ? RAW[2] : v < .3 ? RAW[1] : rnd(x, y) > .8 ? RAW[0] : RAW[1] }
  const put = (x, y, q) => { x = Math.round(x); y = Math.round(y); if (y < 61) p.set(17 + x, y, q === "x" ? pulp(x, y) : q === "e" ? eye : q === "E" ? (c.eye > 2 ? "ffd0b8" : eye) : KEY[q] || HIDE[0]) }
  if (k > 0 && !c.fell) {
    const Y = 61 - KNITS.length, down = n => n === "mound" ? 5 * (1 - k) : PIECES[n][4] * (1 - k), aside = n => n === "mound" ? 0 : PIECES[n][5] * Math.round(1 - k)
    HAULS.forEach(([a, b], i) => { const A = [a[0], a[1] + down("mound")], B = [b[0] + aside(TO[i]), b[1] + down(TO[i])], n = Math.ceil(Math.max(Math.abs(A[0] - B[0]), Math.abs(A[1] - B[1]))) || 1; for (let j = 0; j <= n; j++) { const u = j / n; p.set(17 + Math.round(lerp(A[0], B[0], u) + .8 * Math.sin(u * 3.1)), Y + Math.round(lerp(A[1], B[1], u)), RAW[u > .4 && u < .6 ? 3 : 2]) } })
    for (const mound of [false, true]) KNITS.forEach((r, y) => [...r].forEach((q, x) => { const n = OF(x, y); if (q !== "." && (n === "mound") === mound) put(x + aside(n), Y + y + down(n) + (n === "jaw" && c.jaw ? 1 : 0), jawed(c, x, y, q)) }))
  }
  // the heap as it lies. A twitch goes through the snapped finger, the ear and the jaw on its thread; before it rises it heaves in the middle; and while it rises its old pieces go under
  if (k < .75 && !(c.fell && k)) { const Y = 61 - HEAP.length, sink = 11 * Math.min(1, k * 1.5), heave = x => (c.heave || 0) * Math.exp(-(((x - 13) / 6) ** 2)); HEAP.forEach((r, y) => [...r].forEach((q, x) => { if (q === ".") return; const finger = x >= 19 && y < 9 && (x > 22 || y < 5), ear = x < 7 && y < 6, jaw = tw > .6 && x > 19 && x < 27 && y > 11 && y < 15; put(x + (finger ? tw : ear ? -tw * .5 : 0), Y + y + (y < 15 ? sink : 0) - heave(x) - (finger ? tw : jaw ? 1 : 0) + (ear ? tw : 0), q) })); if (tw > .6 && !k) for (const [x, q] of [[20, "r"], [21, "R"], [22, "M"], [23, "r"], [24, "R"], [25, "r"]]) put(x, Y + 14, q) }
  // It falls apart: wing and skull go down behind the mound, each at its own pace, and what stuck out of the heap before comes up behind them dot by dot. So nothing is swapped, and nothing hops
  if (c.fell && k) {
    const u = Math.min(1, Math.max(0, 1 - k / FALLS)), v = 1 - u, H = 61 - HEAP.length, Y = 61 - KNITS.length, heap = (is, low) => HEAP.forEach((r, y) => [...r].forEach((q, x) => { if (q !== "." && is(x, y)) put(x, H + y + low, q) })), knits = (is, low) => KNITS.forEach((r, y) => [...r].forEach((q, x) => { const n = OF(x, y); if (q !== "." && is(n)) put(x + (n === "mound" ? 0 : PIECES[n][5] * Math.round(1 - k)), Y + y + low(n), jawed(c, x, y, q)) }))
    for (const [a, b, d] of BACK) heap((x, y) => y < 9 && x >= a && x < b, d * v); knits(n => n !== "mound", n => PIECES[n][4] * (1 - k) * (1 + u)); if (u < .7) knits(n => n === "mound", () => 5 * (1 - k)); heap((x, y) => y > 8, 9 * v * v)
  }
  const o = p.copy(); o.rim(BLACK); return o
}

// ---- WHAT IT DOES, and what the blood does to it. Times in moments of 130 ms, halves too. The twitch is short; it comes up slowly and falls quickly; the eye changes its light four times in a whole attempt, never twice within half a second
const at = (l, m) => { for (let i = 1; i < l.length; i++) if (m < l[i][0]) { const [a, u] = l[i - 1], [b, v] = l[i]; return m < a ? u : lerp(u, v, (m - a) / (b - a)) } return l[l.length - 1][1] }, step = (l, m) => { let v = l[0][1]; for (const [a, u] of l) if (m >= a) v = u; return v }
const JERK = [[0, 1.1], [1.5, .5], [2.5, 0], [4, .7], [5.5, 0]], MORE = 12
export const LONG = {twitch: 24, tries: 60, fed: 60 + MORE}
// what falls back into the blood: [x, y, what, how long it has been falling]
const drops = (l, m) => l.map(([x, y, k, t]) => [x, y, k, m - t]).filter(([, , , t]) => t >= 0 && t < 5).map(([x, y, k, t]) => [x, Math.round(y + .7 * t * t), k])
// Rings run out from where something stirs the blood: [x, how high, how far they have come]. Bubbles rise from it: [x, how deep, how large]. deep: how many dots of blood stand over it
const ring = (x, high, m, long = 18) => m < 0 || m >= long ? null : [x, high * (1 - m / long), 1 + 2.2 * m], bead = (x, r, m, deep) => m < 0 || m > 8 || deep < 5 ? null : m > 7 ? [x, 0, r] : [x, 1 - m / 7, r], some = l => l.filter(Boolean)
// It steams in breaths, one after the other, never two at once: [column, when it begins, how long it lasts]. And where it hisses
const BREATHS = {tries: [[31, 10, 20], [34, 30, 19]], fed: [[31, 10, 20], [31, 30, 19], [33, 49, 19]]}, HISS = [19, 23, 27, 31, 34, 38, 42, 45]
// name: "twitch", "tries", or "fed" on the cord: there it holds out longer and gets a little further, and fails all the same. deep: how many dots of blood there are
export function moves(name, m, deep) {
  if (name === "twitch") return {twitch: step(JERK, m), rings: some([ring(38, deep > 17 ? 2.7 : .6, m), ring(38, deep > 17 ? 1.7 : .3, m - 4)]), beads: some([bead(36, 1, m - 1, deep - 12), bead(40, 2, m - 3, deep - 12), bead(24, 1, m - 5.5, deep - 12)])}
  // off the cord it's one long pull. On it there are three, each higher than the one before: slowly up, trembling, and back at once. After the last one the blood has it
  const fed = name === "fed", M = !fed ? m : m < 28 ? m : Math.max(28, m - MORE), shakes = fed ? m > 24 && m < 27 || m > 33 && m < 36 || m > 43 && m < 49 : m > 30 && m < 37
  const rise = fed && m < 49 ? at([[0, 0], [9, 0], [14, .3], [20, .62], [24, .82], [27, .82], [28, .64], [33, .96], [36, .96], [37, .76], [43, 1.14], [49, 1.14]], m) : at([[0, 0], [9, 0], [14, .3], [20, .62], [24, .82], [34, 1], [37, fed ? 1.14 : 1], [38, .86], [40, .3], [41, 0]], M), climb = at([[0, 0], [29, 0], [36, 1], [39, 1], [45, 0]], M)
  return {rise, heave: at([[0, 0], [2, 1], [3, .2], [5, 1.6], [6.5, .4], [9, 2.4], [14, 0]], M), fell: M > 37, jaw: shakes && Math.floor(m) % 2, eye: step([[0, 0], [20, 1], [26, 3], [37, 1], [41, 0]], M), twitch: M < 9 ? .6 * step(JERK, M % 6) : 0, climb, eaten: at([[0, 0], [36.5, 0], [38.5, .6], [41, .6], [45, 0]], M) * (deep < 3.6 ? .5 : 1),
    // how far it's eaten open: the wound closes a little, and the blood opens it again, wider each time
    acid: fed ? at([[0, 0], [12, 0], [18, .5], [22, .34], [28, .74], [32.5, .26], [37.5, .86], [42.5, .3], [49, 1], [53, .5], [56, 0]], m) : at([[0, 0], [12, 0], [18, .5], [22, .34], [27, .74], [31.5, .24], [36.5, 1], [41, .5], [44, 0]], m),
    steam: BREATHS[name].map(([x, t, long], i) => [x, m - t, i, long]).find(([, t, , long]) => t > 0 && t < long) || null, hiss: M > 10 && M < 45 ? HISS.filter((x, i) => (m * 2 + i * 5) % 9 < 3).map((x, i) => [x, (m * 2 + i * 5) % 9 < 1]) : null,
    strings: climb > .05 ? [[20, 47, 2, -1], [27, 46, 2, 1], [36, 44, 2, 1]] : null, falls: drops([[22, 47, 1, 38], [35, 45, 2, 38.5], [30, 48, 2, 39], [39, 46, 1, 40]], M),
    rings: some([ring(30, .6, M - 5, 10), ring(38, .8, M - 13, 12), ring(32, 1.5, M - 40.5)]), beads: some([bead(27, 1, M - 6, deep - 12), bead(34, 2, M - 9, deep - 12), bead(25, 2, M - 41, deep - 10), bead(37, 1, M - 43, deep - 10), bead(31, 2, M - 45.5, deep - 10)])}
}
