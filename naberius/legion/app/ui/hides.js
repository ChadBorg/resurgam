// What hangs from the grand staff: long strips of his own flayed skin, cut like talismans and written on from top to bottom. The outside towards us, dark brown red, the writing burnt through it, so that it glows; raw red along its edge, in the tears, at the tips, and where a strip is twisted once and shows its inside. A draft that nothing loads yet.
// Each hangs from one place that one sees, its head pulled into two corners by the tendon, and swings by itself: a bend that wanders from the knot down to the tip. 0,0 is where the staff's foot stands. Learned: reference/talismans/LEARNED.md
import {MAT as M, Sheet, grain} from "./paint.js"
const mix = (a, b, k) => a + (b - a) * k
// The head signs: out of the old book of the spirits, only their bones. Seven wide for the broad one, five or three for the others
const SIGNS = {
  fork: ["#..#..#", "#..#..#", ".#.#.#.", "..###..", "...#...", "..#.#..", ".#...#.", "#..#..#", ".#...#.", "..#.#..", "...#..."],
  moon: ["#...#", "#...#", ".###.", "..#..", ".#.#.", "#...#", ".#.#.", "..#.."], eye: ["..#..", ".###.", "#...#", "#.#.#", "#...#", ".###.", "..#.."], claw: ["#.#", "#.#", "###", ".#.", "###", "#.#"]}
// The writing under it, one hand for all of it: one sign under the other from the knot to the torn end, two dots of hide between them, seven or five dots wide, three on the narrow strips, and a seal at the end of the wide ones, taller than wide as real ones are. No letters, no crosses and no faces
const HAND = {
  fangs: ["#.....#", ".#...#.", "#.#.#.#", ".#.#.#.", "..#.#..", "...#..."], wings: ["#.....#", "##...##", "#.#.#.#", "...#...", "..#.#..", "##...##"], crown: ["#..#..#", "#.#.#.#", ".#...#.", ".#...#.", "..#.#..", "...#..."],
  lock: ["#####", "#...#", "#.#.#", "#.#.#", "#...#", "#####"], stamp: ["#####", "#.#.#", "##.##", "##.##", "#.#.#", "#####"], tower: ["#.#.#", "#####", "#...#", "#.#.#", "#...#", "#####"],
  shield: ["#...#", "#...#", "#.#.#", "#...#", ".#.#.", "..#.."], chain: [".#.", "#.#", ".#.", "#.#", ".#."], zig: ["#..", "##.", ".##", "..#", ".##"], drop: [".#.", ".#.", "#.#", "#.#", ".#."], bell: ["###", ".#.", "#.#", "#.#", ".#."], egg: [".#.", ".##", "#.#", "##.", ".#."]}
// x, y: where it is tied. fall: how the tendon runs from there to the strip. long: how long. l, r: how far it reaches left and right of its middle. bend: how it hangs when all is still, sideways, at a third, two thirds and the end. torn: a rounded tear in its edge: side, from which row, how deep, how high. holes: column, row, how wide, how high
// flaps: where its edge has peeled over and shows its red: side, row, how high. twist: from which row to which one sees its inside. tongue: the slit in the lower end: at which column, how high, how much shorter the one half is. lines: the writing under the head sign: from which row, which sign. It breaks off where the skin is torn. The head sign glows most, the upper half less, the lower half one step darker
export const HIDES = [
  {key: "long", x: -4, y: -79, fall: [-17, 13], long: 54, l: 3, r: 3, bend: [-.6, -.4, -1.4], sign: "eye", lines: "19 chain 30 bell 37 egg", torn: [[1, 36, 1, 4], [-1, 41, 1, 4]], holes: [], flaps: [], twist: [15, 28], tongue: [0, 9, -5], curl: [-1, 0], slow: .92, late: .7, dim: .3, seed: 3},
  {key: "low", x: -8, y: -36, fall: [-4, 4], long: 30, l: 5, r: 5, bend: [0, .2, .6], lines: "8 crown 16 tower", torn: [[-1, 13, 3, 4]], holes: [], flaps: [], tongue: [0, 8, 4], curl: [-1, 0], slow: 1.12, late: 1.9, dim: .4, seed: 11},
  {key: "narrow", x: 12, y: -67, fall: [13, 8], long: 53, l: 2, r: 3, bend: [.2, .4, .8], sign: "claw", lines: "12 chain 19 zig 26 egg 33 bell 40 drop", torn: [[1, 21, 1, 4], [-1, 33, 1, 5]], holes: [], flaps: [[1, 27, 5]], tongue: [0, 8, 4], curl: [0, 1], slow: .96, late: 2.6, dim: .2, seed: 17},
  {key: "short", front: true, x: 6, y: -79, fall: [9, 6], long: 36, l: 4, r: 5, bend: [0, .2, .4], sign: "moon", lines: "14 wings 22 lock", torn: [[1, 19, 3, 4]], holes: [], flaps: [], tongue: [0, 8, 4], curl: [0, 1], slow: .95, late: 1.9, dim: 0, seed: 23},
  {key: "broad", front: true, x: -5, y: -79, fall: [-7, 11], long: 45, l: 5, r: 5, bend: [-.2, -.6, -1.4], sign: "fork", lines: "17 fangs 25 shield 33 stamp", torn: [[-1, 22, 3, 4], [1, 30, 3, 4]], holes: [], flaps: [[1, 17, 7]], tongue: [0, 6, -4], curl: [-1, 0], slow: .97, late: 0, dim: 0, seed: 5}]
// Bare tendons between them, without skin: where from, how long, how thick
const CORDS = [{key: "cord", x: 7, y: -55, long: 40, w: 1.6, bend: 8, slow: 1.2, late: 2.4, back: true}]
// Each has a loop of its own, 5 to 9 seconds long, twice to and fro and the second time never like the first; none is as long as another's, so the five of them together don't come back for days. REST: the moment, in seconds, at which it hangs as on the approved picture. PACE: so many pictures a second
export const REST = .6, PACE = 12, beat = t => Math.round((t - REST) * PACE) / PACE + REST          // beat: the moment of the loop that belongs to a time
const swift = h => 1.72 * h.slow * Math.sqrt(40 / Math.max(30, h.long)), loop = h => Math.round(4 * Math.PI / swift(h) * PACE), run = (h, t) => (t - REST) * PACE / loop(h)
// how far a strip swings: q how far down it, t the time in seconds. The bend wanders down: the tip does what the knot did before. jolts: [when, how hard] each time the staff was moved: it flies outwards, away from the bones, the knot first and the ragged end last, comes back less far and dies away. Less than nothing: it's drawn in first. They're heavy, and each takes a moment of its own before it follows (WAITS)
const WAITS = {broad: 0, short: .13, low: .24, cord: .3, long: .37, narrow: .46}
const drift = (h, q, t, jolts) => { const w = swift(h), at = 4 * Math.PI * run(h, t), far = q ** 1.15; let x = far * (2.9 * Math.sin(at + w * REST - h.late * 2 - 2.5 * q) + 1.1 * Math.sin(at / 2 + w * .57 * REST - h.late - 1.9 * q)); for (const [when, hard] of jolts) { const u = t - when - .26 * q - WAITS[h.key]; if (u > 0) { const y = hard * far * Math.exp(-u / 1.6) * Math.sin(w * 1.9 * u) * u * u / (u * u + .014); x += (h.x + (h.fall?.[0] ?? 0) < 0 ? -1 : 1) * (y > 0 ? y : .55 * y) } } return x }
// Now and then one single sign of a strip glows up, slowly, and dies away: only on every second round, and the next time it's another one. It burns like embers do: the glow creeps down through it, a row every eighth of a second, from dark red over red and salmon to pale, and goes out the same way. [which: its place from the top down, how many pictures ago it began]. PULSE: so many pictures it takes
const PULSE = 42, CREEP = 1.4, ember = (k, j, rows) => { const u = (k - CREEP * j) / (PULSE - CREEP * rows); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0 }, glows = (h, t) => { const n = Math.round((t - REST) * PACE), L = loop(h), from = Math.round(L * (.12 + h.late * .31 % .6)), k = ((n - from) % L + L) % L, round = Math.floor((n - from) / L), signs = h.lines.split(" ").length / 2 + (h.sign ? 1 : 0); if (round & 1 || k >= PULSE) return null; return [(((round >> 1) * 2 + h.seed) % signs + signs) % signs, k] }
// The curled ends are the heaviest and come last: what the strip above them did half a second ago
const drags = (h, t, jolts) => drift(h, 1, t - .5, jolts) - drift(h, 1, t, jolts) - drift(h, 1, REST - .5, []) + drift(h, 1, REST, [])
const still = (h, q) => { const [a, b, c] = h.bend, u = q * 3; return u < 1 ? a * u : u < 2 ? mix(a, b, u - 1) : mix(b, c, u - 2) }
// its edge: cut by hand, never straight for long
const edge = (n, j) => Math.round(.8 * Math.sin(j * .34 + n) + .5 * Math.sin(j * .15 + n * 2.3))
const GROUND = -4.4          // the hide itself: a dark brown red, lighter than the cave behind it and darker than his coat
export function hides(s, {back = false, t = 0, jolts = [], lit = 1, only = null, upto = {}, signs = null} = {}) {          // signs: which sign of which strip glows just now, {key: [which, how]}; without it the clock says so
  const put = (x, y, m, l = 0) => { const [X, Y] = s.map([x, y]); s.put(Math.floor(X), Math.floor(Y), m, 0, 0, l) }
  for (const c of CORDS) if (!!c.back === back && (!only || only.includes(c.key))) s.group(() => { const p = []; for (let i = 0; i <= 10; i++) { const q = i / 10; p.push([c.x + c.bend * q ** 1.4 + drift(c, q, t, jolts) * .6, c.y + c.long * q]) } s.line(p, p.map((_, i) => mix(c.w + .4, .8, i / 10)), M.lining, {lift: 1.8 - (back ? 1 : 0)}) }, M.dark, 0)
  for (const h of HIDES) {
    if (only && !only.includes(h.key)) continue
    const X = h.x + h.fall[0], Y = h.y + h.fall[1], far = j => Math.max(0, (j + 9) / (h.long + 9)), at = j => X + Math.round(still(h, Math.max(0, j / h.long)) + drift(h, far(j), t, jolts)), [slit, up, less] = h.tongue, ends = [Math.max(0, less), Math.max(0, -less)], {dim, seed} = h
    const glow = ((REST / 7 + h.late * .39) % 1) * (h.long + 26) - 8, wakes = j => Math.max(0, 1 - Math.abs(j - glow) / 7), burns = signs ? signs[h.key] : glows(h, t), pull = drags(h, t, jolts)          // the writing isn't equally bright everywhere: a few rows of it glow a little more
    // How far it reaches in this row: its cut edges, its tears, and where it is twisted
    const head = h.sign ? 5 + SIGNS[h.sign].length : 3, sides = j => { let l = -h.l + edge(seed, j), r = h.r + edge(seed + 9, j), wound = 0, inside = false; if (j < head) { l = Math.min(l, -h.l); r = Math.max(r, h.r) }
      for (const [side, from, deep, high] of h.torn) if (j >= from && j < from + high) { const d = Math.round(deep * Math.sin(Math.PI * (j - from + .5) / high)); if (side < 0) l += d; else r -= d; if (d) wound = side }
      if (h.twist) { const [a, b] = h.twist, k = Math.min(Math.abs(j - a), Math.abs(j - b)); inside = j > a && j < b; if (inside) { l++; r-- } if (k < 4) { const f = .3 + .7 * k / 4, m = (l + r) / 2 + (j < (a + b) / 2 ? 1 : -1) * (k - 2) * .3, d = (r - l + 1) * f / 2; l = Math.round(m - d + .5); r = Math.max(l + 1, Math.round(m + d - .5)) } } return {l, r, wound, inside} }
    // A sign is burnt into the middle of the hide it stands on, and it moves and lights up as one piece: the bend of the strip never pulls it out of shape
    const written = new Map(); let nth = 0; const lay = (rows, from, tone) => { const since = burns && burns[0] === nth ? burns[1] : -1; nth++; let lo = -99, hi = 99; rows.forEach((_, j) => { const {l, r} = sides(from + j), c = at(from + j), f = h.flaps.some(([, a, high]) => from + j > a && from + j < a + high - 1) ? 1 : 0; lo = Math.max(lo, c + l + 1); hi = Math.min(hi, c + r - 1 - f) }); const x = Math.floor((lo + hi + 1 - rows[0].length + 1) / 2), w = tone + (tone > 2 ? 1.4 : 2) * wakes(from + rows.length / 2) / 10; rows.forEach((r, j) => { const lit = {w, hot: since < 0 ? 0 : ember(since, j, rows.length)}; for (let i = 0; i < r.length; i++) if (r[i] === "#") written.set((from + j) * 256 + x + i + 128, lit) }) }
    if (h.sign) lay(SIGNS[h.sign], 4, 3); for (const [, row, sign] of h.lines.matchAll(/(\d+) (\w+)/g)) lay(HAND[sign], +row, +row < h.long * .7 ? 2 : 1)
    // the tendon runs out to the strip and there splits in two, one end for each corner
    const root = at(0) - X, knot = [X + root * .8 + .5, Y - 2.4]; if (!back) s.group(() => { s.line([[h.x, h.y], [h.x + h.fall[0] * .7 + root * .4, h.y + (h.fall[1] - 2.4) * .36], knot], [2.2, 1.6, 1.4], M.lining, {lift: 2.8 - dim}); s.line([knot, [X + root - h.l + 1, Y + .6]], 1, M.lining, {lift: 2.4 - dim}); s.line([knot, [X + root + h.r, Y + 1.6]], 1, M.lining, {lift: 1.8 - dim}) }, M.dark, 0)
    if (!!h.front === back) continue
    s.group(() => { for (let j = 0; j < h.long; j++) {
      const c = at(j), ground = GROUND - Math.max(0, Y + j + 50) * .06, e = h.long - 1 - j, tongued = e < up, {l, r, wound, inside} = sides(j)
      // the lower end: two tongues, each narrows to a tip that curls outwards and shows its red
      const parts = j < 2 ? [[l, l + j, 0], [r - j, r, 1]].map(([a, b, n]) => (j || !n ? [a, b, true] : [1, 0])) : tongued ? [[l, slit - 1, 0], [slit + 1, r, 1]].filter(p => e >= ends[p[2]]).map(([a, b, n]) => { const f = e - ends[n], wide = b - a + 1, take = Math.max(0, wide - 1 - Math.floor(f * .7)), off = Math.round(h.curl[n] * Math.max(.8, Math.min(3.6, 2 + h.curl[n] * pull * .5)) * Math.max(0, 1 - f / 5) ** 1.6); return [a + (h.curl[n] < 0 ? 0 : take) + off, b - (h.curl[n] < 0 ? take : 0) + off, f < 3] }) : [[l, r, false]]
      for (const [a, b, red] of parts) for (let i = a; i <= b; i++) {
        const hole = h.holes.find(([p, q, w, g]) => i >= p - 1 && i <= p + w && j >= q - 1 && j <= q + g); if (hole) { const [p, q, w, g] = hole; if (i >= p && i < p + w && j >= q && j < q + g) continue }
        const sign = red || j < 4 || j > (upto[h.key] ?? 99) ? null : written.get(j * 256 + c + i + 128), {w = 0, hot = 0} = sign || {}, loud = w >= 3, wake = w % 1 * 10
        if (w && i > a && i < b) inside ? put(c + i, Y + j, M.tongue, -3 - dim) : hot > .3 && (hot > .62 || w < 2) ? put(c + i, Y + j, hot > .62 && hot <= .93 ? M.ember : M.eye, hot > .93 ? 2.7 : hot > .62 ? 1.6 : 1.2) : put(c + i, Y + j, loud ? M.ember : M.eye, loud ? .4 + 1.2 * lit - dim + wake : Math.min(2.7, (w < 2 ? -.6 : 1.2) - .3 * dim + wake))
        else if (i === a && !red && grain(j >> 2, seed) > .16) put(c + i, Y + j, M.batRim, (inside ? -.2 : .9) - dim)          // the light from the candles catches its left edge, not everywhere
        else if (inside) put(c + i, Y + j, M.tongue, (i <= a + 1 ? 3 : i >= b - 1 ? -1.6 : -.2) - dim)
        else if (red || hole || j < 4 && (i < a + 2 || i > b - 2 || j < 3) || wound && i === (wound < 0 ? a : b) || i === b && grain(j >> 3, seed + 5) > .8) put(c + i, Y + j, M.tongue, (red ? .6 : hole ? 0 : j < 4 ? 1 : wound ? .6 : -1.6) - dim)
        else if (j > (upto[h.key] ?? 99)) put(c + i, Y + j, M.pelt, (i === a ? 2 : i === b ? -1 : 0) - dim)          // where nothing is written yet it's still the black hide of the everyday staff
        else put(c + i, Y + j, M.stale, (i === a ? 1.4 : i === b ? -1.4 : 0) + ground - dim) }
      for (const [side, from, high] of h.flaps) if (j >= from && j < from + high) { const k = j - from, wide = Math.min(3, k + 1, high - k + 1) - (k === high - 1 ? 1 : 0), o = side < 0 ? l : r; for (let i = 0; i < wide; i++) i === wide - 2 && k > 1 && k < high - 2 ? put(c + o + side * (i - 1), Y + j, M.lash, 0) : put(c + o + side * (i - (k > 1 ? 1 : 0)), Y + j, M.tongue, (i === wide - 1 ? 3 : 0) - dim) } } }, M.dark, 0)
  }
}
// Its jaw hangs on tendons too: after a hard jolt it sinks one dot, twice, and is pulled up again. t and jolts as below
export const trembles = (t, jolts = []) => +jolts.some(([when, hard]) => { const n = Math.floor((t - when) * 24 + .01); return Math.abs(hard) > 5 && (n === 2 || n === 3 || n === 7 || n === 8) })
// Whether the room shows this staff at all. false: it has today's (great.js), and nothing of this is ever drawn
export const PLAYS = false
// In the room each of them is a picture of its own, so that nothing is drawn anew only because one of them has moved: at rest all of them come out of the store. From the back to the front; null: here stands the staff itself, drawn with skins: false
// t: the clock of the room, jolts: [when, how hard] on the same clock. While it swings out (six seconds) no picture comes twice, so none is kept, and there are twice as many of them, or it would hop
const ORDER = [["cord", true], ["long", true], ["low", true], ["narrow", true], null, ["long"], ["low"], ["narrow"], ["short"], ["broad"]], ROUND = 6
export function hangs(t, jolts = [], lit = 1) {
  const n = Math.round((t - REST) * PACE), hit = jolts.filter(([at]) => t > at && t - at < ROUND), m = Math.round((t - REST) * 2 * PACE), when = hit.length ? m / 2 / PACE + REST : null
  return ORDER.map(o => { if (!o) return null; const [key, back = false] = o, h = [...HIDES, ...CORDS].find(v => v.key === key), k = (n % loop(h) + loop(h)) % loop(h), at = when ?? k / PACE + REST, tie = !back && !h.front, sign = h.lines && !tie ? glows(h, t) : null, root = tie ? Math.round(still(h, 0) + drift(h, 9 / (h.long + 9), at, hit)) : 0
    return {key: `hide${key}${tie ? "tie" + root : back || h.front ? (when == null ? k : "~" + m + ";" + hit) + (sign ? "*" + sign : "") : ""},${lit}`, once: (when != null || !!sign) && !tie, make: () => { const s = new Sheet(108, 92, 54, 88); hides(s, {back, only: [key], t: at, jolts: hit, lit, signs: {[key]: sign}}); return s }} })
}
// Whoever moves the staff tells its strips: s: his state, hard: how hard, 13 when it's stamped down, 4 when he only breathes
export const pushes = (s, hard) => { const now = s.time - (s.hung || 0); s.jolts = [...(s.jolts || []).filter(([at]) => now >= at && now - at < ROUND), [now, hard]] }
// every picture of the loops, for whoever wants to have them drawn before they are needed
export const pictures = () => [...HIDES, ...CORDS].reduce((n, h) => n + loop(h), 0)
