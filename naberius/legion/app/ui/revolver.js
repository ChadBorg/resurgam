// The gun itself, without a hand: first of all a revolver that anybody knows by its shadow, and only then a bat.
// Measured on real ones, with the length of the cylinder as the measure: barrel two and a half of it, the hole of the guard not quite one, the grip two, in one curve. Each part of the animal does the work of the part it stands for:
// the head is the hammer that bites, its long ears are what the thumb pulls, the tail is the guard, a claw is the trigger, the folded wing is the lever below the barrel.
// The barrel points right and is level. 0,0 is the upper left corner of the cylinder, up is minus.
import {MAT as M, smooth} from "./paint.js"
const R = Math.PI / 180, SILVER = M.claw
const spun = (p, [cx, cy], deg) => { const c = Math.cos(deg * R), n = Math.sin(deg * R); return p.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * n, cy + (x - cx) * n + (y - cy) * c]) }
const box = (x, y, a, b) => [[x, y], [a, y], [a, b], [x, b]], curve = (p, n = 4) => smooth(p, n), arc = (p, n = 4) => smooth(p, n, false)
const kit = s => ({
  part: (f, rim = M.dark, lift = 0) => s.group(f, rim, lift), steel: (p, lift = 0, mat = M.pelt) => s.poly(p, mat, {flat: true, lift}), line: (p, lift, mat = M.iron, w = 1) => s.line(p, w, mat, {flat: true, lift}),
  // Point by point inside a box, however it's turned: f tells what lies there
  over: ([x0, y0, x1, y1], f) => { const m = s.m, d = m[0] * m[3] - m[1] * m[2], c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => s.map(p)), X = c.map(p => p[0]), Y = c.map(p => p[1]); for (let b = Math.floor(Math.min(...Y)); b <= Math.max(...Y); b++) for (let a = Math.floor(Math.min(...X)); a <= Math.max(...X); a++) { const u = a + .5 - s.ox - m[4], v = b + .5 - s.oy - m[5], x = (u * m[3] - v * m[2]) / d, y = (v * m[0] - u * m[1]) / d; if (x < x0 || x >= x1 || y < y0 || y >= y1) continue; const r = f(x, y, a, b); if (r) s.put(a, b, r[0], 0, 0, r[1]) } }
})
const HOLE = 254, clear = (s, mat) => { for (let i = 0; i < s.data.length; i += 4) if (s.data[i] === HOLE) { if (mat) { s.data[i] = mat; s.data[i + 1] = s.data[i + 2] = 128; s.data[i + 3] = 112 } else s.data.fill(0, i, i + 4) } }
export const DESIGNS = ["slim", "grown"]
const glows = lit => lit > .1 ? [M.ember, -1 + 2 * lit] : [M.eye, -1]

// Something round, seen from the side: one bright band in its upper third, dark below, and a last bit of light from the floor. v: -1 its upper edge, 1 its lower one
const round = v => v < -.76 ? [M.pelt, .2] : v < -.6 ? [M.iron, -2] : v < -.36 ? [M.iron, 1.8] : v < -.16 ? [M.iron, -1.8] : v < .1 ? [M.iron, -3] : v < .7 ? [M.pelt, 0] : [M.iron, -3.2]
// What's cut into the cylinder: two signs of his papers, each larger than the side one sees, so they run over its edges and one sees it turn
const SEAL = ["..#..", "..#..", "..#..", "..#..", ".#.#.", ".#.#.", "#...#", "#...#", "#.#.#", "#.#.#", "#...#", "#...#", ".#.#.", ".#.#.", "..#..", "..#..", "..#..", "..#..", "#...#", "#...#", "#...#", "#...#", ".#.#.", ".#.#.", "..#..", "..#..", "#####", "#####", "..#..", "..#..", ".#.#.", ".#.#.", "#...#", "#...#", "#...#", "#...#"]
function drum(s, {over}, [x0, y0, x1, y1], {spin, hot, glow, gem = 0}) {
  const cy = (y0 + y1) / 2, r = (y1 - y0) / 2, w = x1 - x0; over([x0, y0, x1, y1], (x, y) => {
    const v = (y - cy) / r, u = x - x0, front = x1 - x; if (Math.abs(v) > .84 && (u < 2 || front < 1) || Math.abs(v) > .66 && u < 1) return [HOLE, 0]          // its back edge is rounded
    const a = Math.asin(v) / R - spin * 60, k = ((a + 30) % 60 + 60) % 60 - 30, long = w * .5, half = front < long ? 14 * Math.sqrt(1 - (front / long) ** 2) + 1 : 0
    const body = v < -.84 ? -2 : v < -.62 ? -.4 : v < -.3 ? 2.6 : v < -.1 ? .4 : v < .24 ? -.6 : v < .6 ? -1.4 : v < .84 ? -2.4 : -3
    if (Math.abs(k) < half && Math.abs(v) < .9) return gem ? [hot, glow + (k > half - 10 ? .8 : -.8)] : [M.iron, k > half - 8 ? body + 1 : body - 2.2]          // a flute, like a drop: dark above, its lower lip in the light
    if (u < 6 && u >= 1) { const n = Math.floor((((a + 90) % 360 + 360) % 360) / 10); if (SEAL[n][Math.floor(u - 1)] === "#") return [hot, 1.6 * glow - (Math.abs(v) > .6 ? 1.4 : .4)] }
    return [M.iron, body]
  })
}
// The hammer is its head: it bites the cylinder. Short nose, two fangs, two tall ears laid back, and they're what a thumb pulls. pin: what it turns on
function head(s, {part, steel, line}, cock, hot, glow) {
  const p = a => spun(a, [-6, 3], -36 * cock).map(([x, y]) => [x - 2.8, y + .8]), B = M.iron, of = -2.7, ear = (q, inner) => part(() => { steel(p(q), of, B); steel(p(inner), -1.2, M.batEar); line(p([inner[0], inner[2]]), .6, M.batEar) }, M.batRim, -.8)
  part(() => steel(p([[-1.6, 4], [-1.6, -1], [-7, -1], [-7.6, 4]]), -.4, M.bat))
  const E = [[-1.6, -7.6], [-5, -9.6], [-9.8, -11.2], [-16.4, -13], [-13, -8.8], [-9, -5.8], [-5, -4]], I = [[-5.2, -8], [-9.2, -9.6], [-13.8, -11.4], [-11.2, -8.6], [-8.2, -6.4]], by = (q, x, y) => q.map(([a, b]) => [a + x, b + y])
  part(() => { steel(p(by(E, 2.4, -2)), of, B); line(p([[-3.4, -10.4], [-7.4, -12], [-11, -13.2]]), -2.4, M.batEar) }, M.batRim, -.8); ear(by(E, -2.4, 2.4), by(I, -2.4, 2.4))
  part(() => {
    steel(p([[-3, .8], [2, 1.2], [3, 0], [3.4, -2.8], [4.8, -4.2], [4.6, -7.4], [3, -6.2], [.8, -6.4], [-.6, -8.6], [-4, -9.2], [-7, -7], [-8, -3.6], [-6.4, -.6]]), of, B); line(p([[-1.2, -8], [-4.4, -8.6]]), 0, B); steel(p([[1, -5.4], [4, -5.6], [4, -3.4], [1, -3.2]]), -1.4, B)          // brow and nose
    steel(p([[-2.4, -2.8], [3.8, -3], [2.8, 0], [-1, -.8]]), .6, M.throat); for (const u of [3, .6]) line(p([[u, -2.8], [u - .2, -.4]]), 3, M.white); s.dot(...p([[-2.6, -6.2]])[0], hot, glow + .6, 2, 2); s.dot(...p([[-1.6, -5.2]])[0], hot, glow + 1.8, 1, 1); s.dot(...p([[4, -5]])[0], M.dark, 0, 1, 1)
  }, M.batRim, -.8)
}
// Thread wound tight round the grip, like that on his staff: turn beside turn, across it
const AXIS = [-Math.SQRT1_2, Math.SQRT1_2], wound = (s, {over}, [x0, y0], long) => over([-30, 5, 0, 30], (x, y, a, c) => { if (s.data[(c * s.w + a) * 4] !== M.pelt) return null; const u = (x - x0) * AXIS[0] + (y - y0) * AXIS[1], v = (x - x0) * AXIS[1] - (y - y0) * AXIS[0]; return u < 0 || u > long || Math.abs(v) > 9 || (u + 28.4) % 2.83 > 1.42 ? null : [M.eye, v < -3 ? .4 : v > 3 ? -2 : -.6] })
const FRONT = arc([[-2, 14.4], [-6.4, 14.8], [-11, 16.8], [-14.6, 19.8], [-16, 22.4], [-14.6, 24.4]]), BACK = arc([[-9.6, 7], [-15, 8.8], [-20.4, 11.8], [-24.8, 15.6], [-27.4, 19.2], [-28, 22.4]])
// W: where its wrist sits below the barrel, T: the tips of its two fingers. Between them the skin hangs in arcs, no two alike
const wing = ({part, steel, line}, s, y0, W, T, end, big) => part(() => { const dip = (a, b, k) => Array.from({length: 9}, (_, i) => { const u = i / 8; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - k * 4 * u * (1 - u)] })
  s.poly([[14, y0], W, ...dip(W, T[0], 1), ...dip(T[0], T[1], 3), ...dip(T[1], end, 2.4)], M.lining, {flat: true, tone: (x, y) => (y < y0 + 3 ? .4 : y < y0 + 6 ? -.6 : -1.6)}); if (big) line([W, [T[1][0] + .6, T[1][1] - .8]], -.8, SILVER); else line([[W[0] - 4, y0 + 1.6], [24.6, y0 + 4], [19.6, y0 + 7]], -3, SILVER); line([[15, y0 + .5], W], .2, SILVER)
  for (const [x, y] of T) line([[x + .6, y - 1.2], [x - .6, y + .6]], .8, SILVER) })
const barrel = ({over, part}, x0, x1, y0, y1) => part(() => over([x0, y0, x1, y1], (x, y) => round((y - y0) / (y1 - y0) * 2 - 1)))
const mouth = ({part, steel, line}, x, y0, y1) => part(() => { steel(box(x, y0, x + 3, y1), .8, M.bat); line([[x + .5, y0 + 2.5], [x + 2.5, y0 + 2.5]], 1.4) })

// cock: 0 to 1, how far the head is pulled back. spin: in chambers. lit: how much burns in it. air: its shadow alone, one sees through the slits
export function revolver(s, which = "slim", {cock = 0, spin = 0, lit = .5, air = false} = {}) {
  const k = kit(s), {part, steel, line, over} = k, [hot, glow] = glows(lit), big = which === "grown"
  s.group(() => {
    if (!big) { wing(k, s, 4, [35, 4.4], [[30.4, 11.4], [20, 15]], [14, 9.6]); barrel(k, 14, 46, -2, 4); part(() => steel([[42, -2], [42, -4.6], [43.6, -4.6], [45, -2]], .4, SILVER)); mouth(k, 44, -3, 5) }
    else {
      wing(k, s, 7, [35, 7.4], [[30.4, 13.4], [20, 17]], [14, 11.6]); part(() => { steel([...curve([[33, 7], [34, 11.6], [38, 11.4], [40, 9.6], [52, 9.6], [54, 11.4], [58, 11.6], [59, 7]], 3)], -2.7, M.iron); line([[39, 8.5], [55, 8.5]], -.8) }); barrel(k, 14, 73, -4, 7); part(() => { steel([[12, -6], [20, -6], [21, -8], [60, -8], [66, -6], [72, -4], [12, -4]], .6); line([[13, -5.5], [64, -5.5]], -1) })
      for (let i = 0; i < 5; i++) { const x = 20 + i * 9.4, l = [19, 17.6, 16.4, 15.4, 14.4][i], q = [0, .6, -.4, .4, 0][i]; part(() => { s.line(arc([[x + 3, -6], [x + .6 + q, -2.6], [x, 3], [x + 1.4, l - 6], [x + 6.6, l]]), [3.4, 3.4, 3.4, 3.4, 3.4, 3.2, 3.2, 3.2, 3, 2.8, 2.6, 2.4, 2.2, 1.8, 1.4, 1.2, .8], SILVER, {flat: true, lift: -1.2}); line(arc([[x + 2, -5], [x - .4 + q, -2.6], [x - 1, 3], [x + .2, l - 7]]), .4, SILVER); steel([[x - .6, -9], [x + 5, -9], [x + 6, -5.6], [x, -5.6]], -.6, SILVER); steel([[x - 3, -11], [x + 2, -9], [x - .6, -8]], -.6, SILVER) }) }
      part(() => steel([[66, -5], [66, -6], [70, -9.6], [72, -9.6], [72, -5]], .4, M.bat)); mouth(k, 71, -5, 8)
    }
    // the frame
    part(() => {
      steel([[-5, -4], [11, -4], [14, -3], [16, -1], [16, 6], [14, 11], [12, 13], [1, 13], [-1.6, 15.4], [-5, 15.6], [-9.6, 7.8], [-8.6, 5.4], [-5.6, 3]], .6)
      line([[-4.5, -3.5], [11, -3.5], [15, -1]], 1.8); line([[13.5, 8.6], [11.6, 11.6], [2, 11.6]], -2.8); line([[-7.4, 6.4], [-5, 9], [-5.6, 11], [-3, 13.6]], -1, M.eye); line([[-5, 9], [-2.4, 9.8]], -1, M.eye)
    })
    part(() => { for (const g of [box(-1, -2, 0, 12), box(-1, -2, 13, -1), box(-1, 11, 13, 12)]) steel(g, air ? 0 : -1, air ? HOLE : M.dark); steel(box(12, -2, 14, 12), air ? 0 : glow, air ? HOLE : hot); drum(s, k, [0, -1, 12, 11], {spin, hot, glow, gem: big, air}) }, 0)
    // trigger and guard
    part(() => steel(curve([[3.6, 12.6], [6.4, 12.6], [5, 15], [5, 17], [7, 19.8], [5, 19.2], [3.4, 17], [3, 15]]), .4, SILVER))
    part(() => s.line(arc([[11.6, 12.4], [13, 16], [11.4, 20.4], [6.6, 22.6], [1.6, 21.4], [-1.4, 18], [-1.8, 15]]), 1.3, M.pelt, {lift: 1.4}))
    head(s, k, cock, hot, glow)
    // the grip, in one curve, and a claw at its heel
    part(() => { steel([[-9.6, 7.4], [-6.2, 9], [-4, 12.4], ...FRONT, [-17.4, 25.6], [-22.4, 26], ...BACK.slice().reverse()], -.2); line(BACK.slice(2, 15).map(([x, y]) => [x + 1.2, y + 1.2]), -2.6); wound(s, k, [-9, 13.6], 12) })
    part(() => steel([[-28.2, 19.6], [-26, 22.4], [-22.6, 24.4], [-22, 26.2], [-26, 26], [-30, 26.6], [-29, 23.4]], -.6, SILVER))
  }, M.batRim, 0)
  clear(s, air ? 0 : M.dark); if (!air) for (const b of [[-17, 14, -9, 21], [12, 6, 17, 12]]) over(b, (x, y, a, c) => s.data[(c * s.w + a) * 4] === M.batRim ? [M.pelt, -.6] : null)          // in two places the dark swallows its edge
  return s
}
