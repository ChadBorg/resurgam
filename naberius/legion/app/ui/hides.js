// What hangs from the grand staff: long strips of his own flayed skin, cut like talismans and written on from top to bottom. The outside towards us, dark brown red, the writing burnt through it, so that it glows; raw red along its edge, in the tears, at the tips, and where a strip is twisted once and shows its inside. A draft that nothing loads yet.
// Each hangs from one place that one sees, its head pulled into two corners by the tendon, and swings by itself: a bend that wanders from the knot down to the tip. 0,0 is where the staff's foot stands. Learned: reference/talismans/LEARNED.md
import {MAT as M, grain} from "./paint.js"
const mix = (a, b, k) => a + (b - a) * k
// The head signs: out of the old book of the spirits, only their bones. Seven wide for the broad one, five or three for the others
const SIGNS = {
  fork: ["#..#..#", "#..#..#", ".#.#.#.", "..###..", "...#...", "..#.#..", ".#...#.", "#..#..#", ".#...#.", "..#.#..", "...#..."],
  moon: ["#...#", "#...#", ".###.", "..#..", ".#.#.", "#...#", ".#.#.", "..#.."], eye: ["..#..", ".###.", "#...#", "#.#.#", "#...#", ".###.", "..#.."], claw: ["#.#", "#.#", "###", ".#.", "###", "#.#"]}
// The writing under it, one hand for all of it: one sign under the other from the knot to the torn end, two dots of hide between them, seven or five dots wide, three on the narrow strips, and a seal at the end of the wide ones. No letters, no crosses and no faces
const HAND = {
  lid: [".#####.", "#.....#", "#..#..#", ".#...#.", "...#...", ".##.##."], wings: ["#.....#", "##...##", "#.#.#.#", "...#...", "..#.#..", "##...##"], crown: ["#..#..#", "#.#.#.#", ".#...#.", ".#...#.", "..#.#..", "...#..."],
  seal: ["###.###", "#.....#", "#..#..#", "#.....#", "#######"], hall: ["#######", "#.....#", "#.###.#", "#.....#", "##...##"], gate: ["#######", "#.....#", "#.#.#.#", "#.#.#.#", "###.###"],
  shield: ["#...#", "#...#", "#.#.#", "#...#", ".#.#.", "..#.."], chain: [".#.", "#.#", ".#.", "#.#", ".#."], zig: ["#..", "##.", ".##", "..#", ".##"], drop: [".#.", ".#.", "#.#", "#.#", ".#."], bell: ["###", ".#.", "#.#", "#.#", ".#."], egg: [".#.", ".##", "#.#", "##.", ".#."]}
// x, y: where it is tied. fall: how the tendon runs from there to the strip. long: how long. l, r: how far it reaches left and right of its middle. bend: how it hangs when all is still, sideways, at a third, two thirds and the end. torn: a rounded tear in its edge: side, from which row, how deep, how high. holes: column, row, how wide, how high
// flaps: where its edge has peeled over and shows its red: side, row, how high. twist: from which row to which one sees its inside. tongue: the slit in the lower end: at which column, how high, how much shorter the one half is. lines: the writing under the head sign: from which row, which sign. It breaks off where the skin is torn. The head sign glows most, the upper half less, the lower half one step darker
export const HIDES = [
  {key: "long", x: -4, y: -79, fall: [-17, 13], long: 54, l: 3, r: 3, bend: [-.6, -.4, -1.4], sign: "eye", lines: "19 chain 30 bell 37 egg", torn: [[1, 36, 1, 4], [-1, 41, 1, 4]], holes: [], flaps: [], twist: [15, 28], tongue: [0, 9, -5], curl: [-1, 0], slow: .92, late: .7, dim: .3, seed: 3},
  {key: "low", x: -8, y: -36, fall: [-4, 4], long: 30, l: 5, r: 5, bend: [0, .2, .6], lines: "8 crown 16 hall", torn: [[-1, 13, 1, 4]], holes: [], flaps: [], tongue: [0, 8, 4], curl: [-1, 0], slow: 1.12, late: 1.9, dim: .4, seed: 11},
  {key: "narrow", x: 12, y: -67, fall: [13, 8], long: 53, l: 2, r: 3, bend: [.2, .4, .8], sign: "claw", lines: "12 chain 19 zig 26 egg 33 bell 40 drop", torn: [[1, 21, 1, 4], [-1, 33, 1, 5]], holes: [], flaps: [[1, 27, 5]], tongue: [0, 8, 4], curl: [0, 1], slow: .96, late: 2.6, dim: .2, seed: 17},
  {key: "short", front: true, x: 6, y: -79, fall: [9, 6], long: 36, l: 4, r: 5, bend: [0, .2, .4], sign: "moon", lines: "14 wings 22 seal", torn: [[-1, 17, 1, 4]], holes: [], flaps: [], tongue: [0, 8, 4], curl: [0, 1], slow: .95, late: 1.9, dim: 0, seed: 23},
  {key: "broad", front: true, x: -5, y: -79, fall: [-7, 11], long: 45, l: 5, r: 5, bend: [-.2, -.6, -1.4], sign: "fork", lines: "17 lid 25 shield 33 gate", torn: [[-1, 17, 1, 4], [1, 29, 2, 5]], holes: [], flaps: [[1, 20, 6]], tongue: [0, 7, -4], curl: [-1, 0], slow: .97, late: 0, dim: 0, seed: 5}]
// Bare tendons between them, without skin: where from, how long, how thick
const CORDS = [{x: 7, y: -55, long: 40, w: 1.6, bend: 8, slow: 1.2, late: 2.4, back: true}]
// how far a strip swings: q how far down it, t the time in seconds. The bend wanders down: the tip does what the knot did before. jolts: [when, how hard] each time the staff was moved: it answers and dies away. No two swing alike
const drift = (h, q, t, jolts) => { const w = 1.72 * h.slow * Math.sqrt(40 / Math.max(30, h.long)), far = q ** 1.15; let x = far * (2.9 * Math.sin(w * t - h.late * 2 - 2.5 * q) + 1.1 * Math.sin(w * .57 * t - h.late - 1.9 * q)); for (const [at, hard] of jolts) { const u = t - at - .22 * q; if (u > 0) x += hard * far * Math.exp(-u / 1.5) * Math.sin(w * 2.1 * u) } return x }
const still = (h, q) => { const [a, b, c] = h.bend, u = q * 3; return u < 1 ? a * u : u < 2 ? mix(a, b, u - 1) : mix(b, c, u - 2) }
// its edge: cut by hand, never straight for long
const edge = (n, j) => Math.round(.8 * Math.sin(j * .34 + n) + .5 * Math.sin(j * .15 + n * 2.3))
const GROUND = -4.4          // the hide itself: a dark brown red, lighter than the cave behind it and darker than his coat
export function hides(s, {back = false, t = 0, jolts = [], lit = 1, only = null, upto = {}} = {}) {
  const put = (x, y, m, l = 0) => { const [X, Y] = s.map([x, y]); s.put(Math.floor(X), Math.floor(Y), m, 0, 0, l) }
  for (const c of CORDS) if (!!c.back === back) s.group(() => { const p = []; for (let i = 0; i <= 10; i++) { const q = i / 10; p.push([c.x + c.bend * q ** 1.4 + drift(c, q, t, jolts) * .6, c.y + c.long * q]) } s.line(p, p.map((_, i) => mix(c.w + .4, .8, i / 10)), M.lining, {lift: 1.8 - (back ? 1 : 0)}) }, M.dark, 0)
  for (const h of HIDES) {
    if (only && !only.includes(h.key)) continue
    const X = h.x + h.fall[0], Y = h.y + h.fall[1], far = j => Math.max(0, (j + 9) / (h.long + 9)), at = j => X + Math.round(still(h, Math.max(0, j / h.long)) + drift(h, far(j), t, jolts)), [slit, up, less] = h.tongue, ends = [Math.max(0, less), Math.max(0, -less)], {dim, seed} = h
    const glow = ((t / 7 + h.late * .39) % 1) * (h.long + 26) - 8, wakes = j => Math.max(0, 1 - Math.abs(j - glow) / 7)          // a slow light that runs down the writing, one strip after the other
    // How far it reaches in this row: its cut edges, its tears, and where it is twisted
    const head = h.sign ? 5 + SIGNS[h.sign].length : 3, sides = j => { let l = -h.l + edge(seed, j), r = h.r + edge(seed + 9, j), wound = 0, inside = false; if (j < head) { l = Math.min(l, -h.l); r = Math.max(r, h.r) }
      for (const [side, from, deep, high] of h.torn) if (j >= from && j < from + high) { const d = Math.round(deep * Math.sin(Math.PI * (j - from + .5) / high)); if (side < 0) l += d; else r -= d; if (d) wound = side }
      if (h.twist) { const [a, b] = h.twist, k = Math.min(Math.abs(j - a), Math.abs(j - b)); inside = j > a && j < b; if (inside) { l++; r-- } if (k < 4) { const f = .3 + .7 * k / 4, m = (l + r) / 2 + (j < (a + b) / 2 ? 1 : -1) * (k - 2) * .3, d = (r - l + 1) * f / 2; l = Math.round(m - d + .5); r = Math.max(l + 1, Math.round(m + d - .5)) } } return {l, r, wound, inside} }
    // A sign is burnt into the middle of the hide it stands on, and it moves and lights up as one piece: the bend of the strip never pulls it out of shape
    const written = new Map(), lay = (rows, from, tone) => { let lo = -99, hi = 99; rows.forEach((_, j) => { const {l, r} = sides(from + j), c = at(from + j), f = h.flaps.some(([, a, high]) => from + j > a && from + j < a + high - 1) ? 1 : 0; lo = Math.max(lo, c + l + 1); hi = Math.min(hi, c + r - 1 - f) }); const x = Math.floor((lo + hi + 1 - rows[0].length + 1) / 2), lit = tone + (tone > 2 ? 1.4 : 2) * wakes(from + rows.length / 2) / 10; rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === "#") written.set((from + j) * 256 + x + i + 128, lit) }) }
    if (h.sign) lay(SIGNS[h.sign], 4, 3); for (const [, row, sign] of h.lines.matchAll(/(\d+) (\w+)/g)) lay(HAND[sign], +row, +row < h.long * .7 ? 2 : 1)
    // the tendon runs out to the strip and there splits in two, one end for each corner
    const root = at(0) - X, knot = [X + root * .8 + .5, Y - 2.4]; if (!back) s.group(() => { s.line([[h.x, h.y], [h.x + h.fall[0] * .7 + root * .4, h.y + (h.fall[1] - 2.4) * .36], knot], [2.2, 1.6, 1.4], M.lining, {lift: 2.8 - dim}); s.line([knot, [X + root - h.l + 1, Y + .6]], 1, M.lining, {lift: 2.4 - dim}); s.line([knot, [X + root + h.r, Y + 1.6]], 1, M.lining, {lift: 1.8 - dim}) }, M.dark, 0)
    if (!!h.front === back) continue
    s.group(() => { for (let j = 0; j < h.long; j++) {
      const c = at(j), ground = GROUND - Math.max(0, Y + j + 50) * .06, e = h.long - 1 - j, tongued = e < up, {l, r, wound, inside} = sides(j)
      // the lower end: two tongues, each narrows to a tip that curls outwards and shows its red
      const parts = j < 2 ? [[l, l + j, 0], [r - j, r, 1]].map(([a, b, n]) => (j || !n ? [a, b, true] : [1, 0])) : tongued ? [[l, slit - 1, 0], [slit + 1, r, 1]].filter(p => e >= ends[p[2]]).map(([a, b, n]) => { const f = e - ends[n], wide = b - a + 1, take = Math.max(0, wide - 1 - Math.floor(f * .7)), off = Math.round(h.curl[n] * 2 * Math.max(0, 1 - f / 5) ** 1.6); return [a + (h.curl[n] < 0 ? 0 : take) + off, b - (h.curl[n] < 0 ? take : 0) + off, f < 3] }) : [[l, r, false]]
      for (const [a, b, red] of parts) for (let i = a; i <= b; i++) {
        const hole = h.holes.find(([p, q, w, g]) => i >= p - 1 && i <= p + w && j >= q - 1 && j <= q + g); if (hole) { const [p, q, w, g] = hole; if (i >= p && i < p + w && j >= q && j < q + g) continue }
        const w = red || j < 4 || j > (upto[h.key] ?? 99) ? 0 : written.get(j * 256 + c + i + 128), loud = w >= 3, wake = w % 1 * 10
        if (w && i > a && i < b) inside ? put(c + i, Y + j, M.tongue, -3 - dim) : put(c + i, Y + j, loud ? M.ember : M.eye, (loud ? .4 + 1.2 * lit - dim : (w < 2 ? -.6 : 1.2) - .3 * dim) + wake)
        else if (i === a && !red && grain(j >> 2, seed) > .16) put(c + i, Y + j, M.batRim, (inside ? -.2 : .9) - dim)          // the light from the candles catches its left edge, not everywhere
        else if (inside) put(c + i, Y + j, M.tongue, (i <= a + 1 ? 3 : i >= b - 1 ? -1.6 : -.2) - dim)
        else if (red || hole || j < 4 && (i < a + 2 || i > b - 2 || j < 3) || wound && i === (wound < 0 ? a : b) || i === b && grain(j >> 3, seed + 5) > .8) put(c + i, Y + j, M.tongue, (red ? .6 : hole ? 0 : j < 4 ? 1 : wound ? .6 : -1.6) - dim)
        else put(c + i, Y + j, M.stale, (i === a ? 1.4 : i === b ? -1.4 : 0) + ground - dim) }
      for (const [side, from, high] of h.flaps) if (j >= from && j < from + high) { const k = j - from, wide = Math.min(3, k + 1, high - k + 1) - (k === high - 1 ? 1 : 0), o = side < 0 ? l : r; for (let i = 0; i < wide; i++) put(c + o + side * (i - (k > 1 ? 1 : 0)), Y + j, M.tongue, (i === wide - 1 ? 3 : 0) - dim) } } }, M.dark, 0)
  }
}
