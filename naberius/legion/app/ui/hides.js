// What hangs from the grand staff: long strips of his own flayed skin, cut like talismans and written on from top to bottom. The black hide towards us, the writing burnt through it, so that it glows; raw red along one edge, in the tears and where a tongue of the lower end curls round. A draft that nothing loads yet.
// Each hangs from one place that one sees, by one tendon, and swings by itself: the root hardly, the tip later and farther. 0,0 is where the staff's foot stands. Learned: reference/talismans/LEARNED.md
import {MAT as M} from "./paint.js"
const mix = (a, b, k) => a + (b - a) * k
// The head signs: out of the old book of the spirits, only their bones. Seven wide for the two in front, five for the others
const SIGNS = {
  posts: ["##...##", ".#...#.", ".#...#.", ".#####.", ".#.#.#.", "##.#.##", "...#...", "#######", ".#...#.", "..#.#..", "...#..."],
  horns: [".#...#.", "#.#.#.#", "..###..", "#######", "...#...", "#######", "..###..", "#.#.#.#", ".#...#."],
  hooks: ["#.#.#", "#.#.#", ".###.", "..#..", "#####", "..#..", ".###."], cup: ["#...#", "#...#", ".###.", "..#..", "#...#", ".###.", "..#.."], eye: ["..#..", ".###.", "#...#", "#.#.#", "#...#", ".###.", "..#.."], claw: ["#.#", "#.#", "###", ".#.", "###", "#.#"]}
// The writing under it: signs of one hand that hang on one line, so that the eye runs down
const HAND = {a: ["..#..", ".###.", "..#..", "#####"], b: ["..#..", "##.##", "..#..", ".###."], c: [".#.#.", ".###.", "..#..", "#####"], d: ["..#..", "#####", "..#..", ".#.#."], e: ["..#..", ".####", "..#..", "####."], f: ["#.#.#", "..#..", ".###.", "..#.."], s: ["..#..", ".###.", "##.##", ".###.", "..#.."]}
// x, y: where it is tied. fall: how the tendon runs from there to the strip. long, w: the strip. bend: how it hangs when all is still, sideways, at a third, two thirds and the end. torn: a rounded tear in its edge: side, from which row, how deep, how high. tongue: the slit in the lower end: at which column, how high, how much shorter the one half is. raw: on which side one sees its red
export const HIDES = [
  {key: "behind", x: -4, y: -79, fall: [-13, 12], long: 55, w: 7, bend: [-.4, -.4, -1], sign: "cup", text: "bedafcbs", torn: [[-1, 20, 2, 5]], tongue: [-1, 8, -5], raw: -1, curl: [-1, 0], slow: .9, late: .7, dim: .9},
  {key: "low", x: -8, y: -36, fall: [-4, 3], long: 32, w: 7, bend: [0, .2, .4], sign: "eye", text: "cfd", torn: [[-1, 19, 1, 4]], tongue: [0, 8, 4], raw: 1, curl: [-1, 0], slow: 1.1, late: 1.9, dim: .2},
  {key: "narrow", x: 12, y: -67, fall: [11, 6], long: 30, w: 5, bend: [.4, 1, 2], sign: "claw", text: "aeb", torn: [], tongue: [0, 7, 3], raw: 1, curl: [0, 1], slow: 1.2, late: 2.6, dim: .5},
  {key: "right", front: true, x: 12, y: -66, fall: [5, 7], long: 35, w: 7, bend: [0, .4, 1], sign: "hooks", text: "febd", torn: [[1, 21, 2, 5]], tongue: [0, 8, 4], raw: 1, curl: [0, 1], slow: 1.04, late: 1.2, dim: 0},
  {key: "left", front: true, x: -5, y: -79, fall: [-8, 8], long: 48, w: 9, bend: [-.2, -.6, -1.4], sign: "posts", text: "adfceb", torn: [[1, 30, 2, 5]], tongue: [0, 10, -5], raw: 1, curl: [-1, 0], slow: .94, late: 0, dim: 0}]
// Bare tendons between them, without skin: where from, how long, how thick
const CORDS = [{x: 7, y: -55, long: 40, w: 1.6, bend: 8, slow: 1.2, late: 2.4, back: true}]
// how far a strip swings: q how far down it, t the time in seconds. jolts: [when, how hard] each time the staff was moved: it answers and dies away. No two swing alike
const drift = (h, q, t, jolts) => { const w = 1.72 * h.slow * Math.sqrt(40 / h.long), far = q ** 1.5; let x = far * (2.5 * Math.sin(w * t - h.late * 2 - 1.5 * q) + 1.3 * Math.sin(w * .57 * t - h.late - 1.1 * q)); for (const [at, hard] of jolts) { const u = t - at - .16 * q; if (u > 0) x += hard * far * Math.exp(-u / 1.25) * Math.sin(w * 1.5 * u) } return x }
const still = (h, q) => { const [a, b, c] = h.bend, u = q * 3; return u < 1 ? a * u : u < 2 ? mix(a, b, u - 1) : mix(b, c, u - 2) }
export function hides(s, {back = false, t = 0, jolts = [], lit = 1, only = null} = {}) {
  const put = (x, y, m, l = 0) => { const [X, Y] = s.map([x, y]); s.put(Math.floor(X), Math.floor(Y), m, 0, 0, l) }
  for (const c of CORDS) if (!!c.back === back) s.group(() => { const p = []; for (let i = 0; i <= 10; i++) { const q = i / 10; p.push([c.x + c.bend * q ** 1.4 + drift(c, q, t, jolts), c.y + c.long * q]) } s.line(p, p.map((_, i) => mix(c.w + .4, .8, i / 10)), M.lining, {lift: 1.8 - (back ? 1 : 0)}) }, M.dark, 0)
  for (const h of HIDES) {
    if (only && !only.includes(h.key)) continue
    const X = h.x + h.fall[0], Y = h.y + h.fall[1], half = Math.floor(h.w / 2), at = j => X + Math.round(still(h, j / h.long) + drift(h, j / h.long, t, jolts)), sign = SIGNS[h.sign], [slit, up, less] = h.tongue, ends = [Math.max(0, less), Math.max(0, -less)], L = -half, R = h.w - half - 1, {dim} = h
    const glow = ((t / 7 + h.late * .39) % 1) * (h.long + 26) - 8, wakes = j => Math.max(0, 1 - Math.abs(j - glow) / 7)          // a slow light that runs down the writing, one strip after the other
    const written = new Map(), lay = (rows, from, loud) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === "#") written.set((from + j) * 64 + i - (r.length >> 1) + 32, loud) }); let y = 5; lay(sign, y, 2); y += sign.length + 2; for (const c of h.text) { lay(HAND[c], y, 1); y += 4 }
    if (!back) s.group(() => s.line([[h.x, h.y], [h.x + h.fall[0] * .7, h.y + h.fall[1] * .36], [X + .5, Y + 1]], [2.6, 1.8, 1.6], M.lining, {lift: 2.8 - dim}), M.dark, 0)
    if (!!h.front === back) continue
    s.group(() => { for (let j = 0; j < h.long; j++) {
      const c = at(j), pull = [half - 1, half - 2, 1, 0][j] ?? 0, e = h.long - 1 - j; let l = L + Math.max(0, pull), r = R - Math.max(0, pull), wound = 0
      for (const [side, from, deep, high] of h.torn) if (j >= from && j < from + high) { const d = Math.round(deep * Math.sin(Math.PI * (j - from + .5) / high)); if (side < 0) l += d; else r -= d; if (d) wound = side }
      // the lower end: two tongues, each narrows to a tip that curls outwards and shows its red
      const parts = e < up ? [[l, slit - 1, 0], [slit + 1, r, 1]].filter(p => e >= ends[p[2]]).map(([a, b, n]) => { const f = e - ends[n], wide = b - a + 1, take = Math.max(0, wide - 1 - Math.floor(f * .8)), off = Math.round(h.curl[n] * 2 * Math.max(0, 1 - f / 5) ** 1.6); return [a + (h.curl[n] < 0 ? 0 : take) + off, b - (h.curl[n] < 0 ? take : 0) + off, f < 3] }) : [[l, r, false]]
      for (const [a, b, red] of parts) for (let i = a; i <= b; i++) { const w = e < up ? 0 : written.get(j * 64 + i + 32)
        if (w && i > a - (w > 1) && i < b + (w > 1)) put(c + i, Y + j, w > 1 ? M.ember : M.eye, (w > 1 ? .4 + 1.2 * lit : -1.4 + .8 * lit) + 1.4 * wakes(j) - dim)
        else if (red || j < 3 || i === (h.raw < 0 ? a : b) && e >= up && !(j % 9 === 7) || wound && i === (wound < 0 ? a : b)) put(c + i, Y + j, M.lining, (red ? 1 : j < 3 ? 1.6 - .6 * j : .4) - dim)
        else put(c + i, Y + j, M.pelt, (i === a ? 2 : i === b ? -1 : 0) - dim) } } }, M.batRim, -.8 - dim)
  }
}
