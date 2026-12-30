// The gun itself, without a hand: first of all a revolver that anybody knows by its shadow, and only then a bat.
// Measured on real ones, with the length of the cylinder as the measure: barrel two and a half of it, the hole of the guard not quite one, the grip two, in one curve. Each part of the animal does the work of the part it stands for:
// the head is the hammer that bites, its long ears are what the thumb pulls, the tail is the guard, a claw is the trigger, the folded wing is the lever below the barrel.
// The barrel points right and is level. 0,0 is the upper left corner of the cylinder, up is minus.
import {MAT as M, smooth} from "./paint.js"
export const SILVER = M.claw
const R = Math.PI / 180
const spun = (p, [cx, cy], deg) => { const c = Math.cos(deg * R), n = Math.sin(deg * R); return p.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * n, cy + (x - cx) * n + (y - cy) * c]) }
export const box = (x, y, a, b) => [[x, y], [a, y], [a, b], [x, b]], curve = (p, n = 4) => smooth(p, n), arc = (p, n = 4) => smooth(p, n, false)
export const kit = s => ({
  part: (f, rim = M.dark, lift = 0) => s.group(f, rim, lift), steel: (p, lift = 0, mat = M.pelt) => s.poly(p, mat, {flat: true, lift}), line: (p, lift, mat = M.iron, w = 1) => s.line(p, w, mat, {flat: true, lift}),
  // Point by point inside a box, however it's turned: f tells what lies there
  over: ([x0, y0, x1, y1], f) => { const m = s.m, d = m[0] * m[3] - m[1] * m[2], c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => s.map(p)), X = c.map(p => p[0]), Y = c.map(p => p[1]); for (let b = Math.floor(Math.min(...Y)); b <= Math.max(...Y); b++) for (let a = Math.floor(Math.min(...X)); a <= Math.max(...X); a++) { const u = a + .5 - s.ox - m[4], v = b + .5 - s.oy - m[5], x = (u * m[3] - v * m[2]) / d, y = (v * m[0] - u * m[1]) / d; if (x < x0 || x >= x1 || y < y0 || y >= y1) continue; const r = f(x, y, a, b); if (r) s.put(a, b, r[0], r[2] || 0, r[3] || 0, r[1]) } }
})
const GRIP = -2, HOLE = 254, clear = (s, mat) => { for (let i = 0; i < s.data.length; i += 4) if (s.data[i] === HOLE) { if (mat) { s.data[i] = mat; s.data[i + 1] = s.data[i + 2] = 128; s.data[i + 3] = 112 } else s.data.fill(0, i, i + 4) } }
export const glows = lit => lit > .1 ? [M.ember, -1.8 + 1.9 * lit] : [M.eye, -1]

// Something round, seen from the side: one bright band in its upper third, dark below, and a last bit of light from the floor. v: -1 its upper edge, 1 its lower one
const round = v => v < -.76 ? [M.pelt, .2] : v < -.6 ? [M.iron, -1.4] : v < -.36 ? [M.iron, 3.8] : v < -.16 ? [M.iron, -1] : v < .1 ? [M.iron, -3] : v < .7 ? [M.pelt, 0] : [M.iron, -3.2]
// What's cut into the cylinder: two signs of his papers, each larger than the side one sees, so they run over its edges and one sees it turn
const SEAL = ["..#..", "..#..", "..#..", "..#..", ".#.#.", ".#.#.", "#...#", "#...#", "#.#.#", "#.#.#", "#...#", "#...#", ".#.#.", ".#.#.", "..#..", "..#..", "..#..", "..#..", "#...#", "#...#", "#...#", "#...#", ".#.#.", ".#.#.", "..#..", "..#..", "#####", "#####", "..#..", "..#..", ".#.#.", ".#.#.", "#...#", "#...#", "#...#", "#...#"]
// Two or three flutes run into it from the front, and between them lie the mouths of its chambers. What burns in it burns in there, each by itself: one bright line across the whole front is the brim of a mug
export function drum(s, {over}, [x0, y0, x1, y1], {spin, hot, glow, lit, fire}) {
  const cy = (y0 + y1) / 2, r = (y1 - y0) / 2, w = x1 - x0, burns = lit > .1 || fire; over([x0, y0, x1, y1], (x, y) => {
    const v = (y - cy) / r, u = x - x0, front = x1 - x; if (Math.abs(v) > .8 && (u < 1.4 || front < 1.4)) return [M.dark, 0]          // its edges are rounded
    const a = Math.asin(v) / R - spin * 60, k = (a % 60 + 60) % 60 - 30, long = w * .45, half = front < long ? 17 * Math.sqrt(1 - (front / long) ** 2) + 1 : 0
    const body = v < -.84 ? -2 : v < -.62 ? -.4 : v < -.3 ? 2 : v < -.1 ? .4 : v < .24 ? -.8 : v < .6 ? -1.6 : v < .84 ? -2.6 : -1.6
    if (Math.abs(k) < half) return k > half - 9 && front > 1 ? [M.iron, body + 2] : [M.dark, -1]          // a flute, like a drop: black, its lower lip in the light
    if (front < 2.2 && 30 - Math.abs(k) < 11) return fire ? [M.ember, 3] : burns ? [hot, glow + (front < 1.1 ? .8 : -.6)] : [M.dark, -2]
    if (u < 7 && u >= 2) { const n = Math.floor((((a + 90) % 360 + 360) % 360) / 10); if (SEAL[n][Math.floor(u - 2)] === "#") return burns ? [hot, 1.6 * glow - (Math.abs(v) > .6 ? 1.4 : .4)] : [M.iron, body - 2] }
    return [M.iron, body]
  })
}
// The hammer is its head on a short neck, turned half to us: it bites into the cylinder over the strap. Two eyes and two ears, so it's a bat however the gun is turned. Its ears stand, wherever its head tilts to; while a thumb pulls it back by them they lie flat, and its mouth comes open
const FAR = [[[0, -8.6], [-3.4, -12.6], [-13, -18.4], [-10.4, -11.8], [-6, -8.4]], [[-3, -8], [-4.6, -12], [-3.4, -16.4], [1.4, -12.6], [2.6, -7]]], NEAR = [[[-5.4, -8], [-11, -13.4], [-20.4, -16.4], [-17.4, -8], [-10.4, -2.4]], [[-5, -7], [-7, -12.4], [-13.8, -15.8], [-14.6, -9.6], [-11, -3]]]
const small = (l, x, y) => l.map(q => q.map(([a, b]) => [x + (a - x) * .74, y + (b - y) * .74]))
const FAR_IN = [[[-3, -9.6], [-5, -12], [-10.8, -16], [-8.6, -11.8], [-5.4, -9.4]], [[-1.6, -9], [-2.8, -11.6], [-2.6, -14], [.4, -11.8], [.8, -9]]], NEAR_IN = [[[-8.2, -7.6], [-11.8, -11.2], [-18, -14], [-15.6, -8.4], [-10.8, -4.6]], [[-6.6, -7.6], [-8, -11.4], [-12.4, -13.4], [-12.4, -9], [-10, -5.4]]]
const EARS = [small(FAR, -2, -8), small(FAR_IN, -2, -8), small(NEAR, -8, -5), small(NEAR_IN, -8, -5)]
export function head(s, {part, steel, line}, cock, ears, hot, glow, lit, eyes = 1) {
  const at = deg => a => spun(a, [-8, 4], deg), tip = a => spun(a, [0, -1], -14), up = at(-32 * cock), p = a => up(tip(a)), n = at(-14 * cock), B = M.bat, of = 1, I = M.iron, rise = ([a, b]) => spun(a.map((q, i) => q.map((v, j) => v + (b[i][j] - v) * (1 - ears))), [-3, -7], 38 * cock * (1 - ears)), eye = lit > .1 ? [hot, glow] : [M.eye, 0]
  part(() => steel(n([[-3, 1.4], [-3.4, -2], [-8.4, -2], [-9.6, 0], [-8.6, 1.8]]), of, B), M.batRim, -.8)
  part(() => { steel(p(rise(EARS[0])), of, B); steel(p(rise(EARS[1])), -2.4, M.lining) }, M.rim, .8)
  part(() => {
    steel(p([[-9.6, -7], [-6, -9.6], [0, -9.4], [3, -7.4], [4.4, -4], [4, -1.8], [1.6, -.4], [-3, -.4], [-7.4, -.6], [-10.4, -3.4]]), of, B); line(p([[-6, -8.6], [-1, -8.4]]), -1, I); steel(p([[-1.4, -3.2], [-.6, -5.8], [.6, -8.8], [1.8, -5.8], [2.8, -3.2]]), -1.6, I); line(p([[.6, -8], [.7, -4]]), .6, I)          // the leaf on its nose, and no two holes: that's a pig
    if (eyes < .3) { line(p([[-3.6, -1.6], [3, -1.4]]), -.6, I); steel(p([[-3.4, -.6], [2.6, -.4], [2, 1], [-2.6, 1]]), 0, B) } else { steel(p([[-4.6, -2.6], [3.6, -2.6], [2.6, -.4 + 2 * cock], [-3.4, -.4 + 2.4 * cock]]), -.4, M.throat); for (const x of [-2.6, 2.4]) { steel(p([[x - 1.4, -2.6], [x + 1.6, -2.6], [x + .8, 2], [x - .8, 2]]), 0, M.dark); line(p([[x, -2.4], [x, 1.4]]), 3, M.white) } }
    if (eyes < .3) { s.dot(...p([[-5.6, -5.4]])[0], M.dark, 0, 3, 1); s.dot(...p([[2.6, -5.8]])[0], M.dark, 0, 2, 1); if (lit > .1) s.dot(...p([[-5, -5.4]])[0], hot, -2 + lit, 2, 1) } else { s.dot(...p([[-5.6, -6]])[0], eye[0], eye[1] + .6, 3, 2); s.dot(...p([[-4.6, -5.4]])[0], eye[0], eye[1] + 2, 1, 1); s.dot(...p([[2.8, -6.4]])[0], eye[0], eye[1] + .6, 2, 2); s.dot(...p([[2.8, -5.6]])[0], eye[0], eye[1] + 1.6, 1, 1) }
  }, M.rim, .8)
  part(() => { steel(p(rise(EARS[2])), of, B); steel(p(rise(EARS[3])), eyes < .3 ? -1.4 : -.2, M.lining) }, M.rim, .8)
}
// The grip stands steep, as on a real one, and thread crosses on it in small diamonds
export const FRONT = arc([[-2, 14.4], [-5.6, 16.4], [-8.2, 20], [-10, 24.6], [-12.4, 29.8], [-12.4, 33.6]]), BACK = arc([[-11, 6.4], [-14.2, 8.8], [-17.2, 12.6], [-19.6, 18.4], [-21.6, 25.4], [-23.6, 32.4]])
export const wound = (s, {over}, x0 = -26, y0 = 8, x1 = 0, y1 = 33, in_ = (x, y) => { const u = (y - 11) * .907 - (x + 7.4) * .42, v = (x + 7.4) * .907 + (y - 11) * .42; return u > .6 && Math.abs(v) < 5 }) => { const [X, Y] = s.map([-14, 20]).map(Math.round), on = (q, n) => (q % n + n) % n === 0; over([x0, y0, x1, y1], (x, y, a, c) => s.data[(c * s.w + a) * 4] === M.lining && in_(x, y) && (on(a + c - X - Y, 6) || on(a - c - X + Y, 6)) ? [M.lining, GRIP + 2.4] : null) }          // the same steel as the frame, cut crosswise, so that it doesn't slip
// W: where its wrist sits below the barrel, T: the tips of its two fingers. Between them the skin hangs in arcs, no two alike
const wing = ({part, steel, line}, s, y0, W, T, end) => part(() => { const dip = (a, b, k) => Array.from({length: 9}, (_, i) => { const u = i / 8; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - k * 4 * u * (1 - u)] })
  const edge = [W, ...T, end]; s.poly([[14, y0], ...edge.slice(1).flatMap((e, i) => dip(edge[i], e, [3, 5, 3.4, 2][i]))], M.lining, {flat: true, tone: (x, y) => (y < y0 + 2.4 ? -.8 : y < y0 + 6 ? .6 : -.2)})
  for (const [x, y] of T) line([[W[0] - 1, y0 + 1], [x, y]], -.6, SILVER); line([[14, y0 + .6], [W[0], y0 + .6]], .6, SILVER); line([[W[0] - .4, y0 + 1], [W[0] + 2.4, y0 + 2.2], [W[0] + 3, y0 + 4]], 1.6, SILVER)          // the arm along the barrel, its thumb's claw in front, and from the wrist the fingers, spread like a fan
  for (const [x, y] of T) line([[x + .4, y - .8], [x, y + .4]], 1.4, SILVER) })
export const barrel = ({over, part}, x0, x1, y0, y1) => part(() => over([x0, y0, x1, y1], (x, y) => round((y - y0) / (y1 - y0) * 2 - 1)))

// What every one of them has in the middle: frame, drum, trigger and guard
export function works(s, k, {spin = 0, hot, glow, lit = 0, fire = false, air = false, gem = false}) {
  const {part, steel, line} = k
  // the frame
  part(() => {
    steel([[-5, -4], [11, -4], [17, -3.4], [19.4, -2], [19.4, 4.6], [17.6, 7], [16.6, 11.4], [13.6, 13.4], [1, 13.4], [-1.6, 15.4], [-5, 16.4], [-10, 9], [-11.6, 6], [-10.6, 1.4], [-8, -1.6]], -2.4, M.iron); steel([[-9.6, 7.8], [-6, 6], [-3, 9], [-2, 13], [-5, 16.4]], -2.4, M.iron)
    // in front of the drum it goes on, as thick as the drum is, and only then it steps down to the barrel
    line([[-4.5, -3.5], [11, -3.5], [17.6, -2.4]], 1.8); line([[14.6, 1.6], [18.6, 1.6]], .8); line([[14.6, 12.4], [16, 8], [18.6, 4.6]], -.4); line([[13.5, 12.6], [2, 12.6]], -2.8); s.dot(-4.4, 11.6, M.iron, .8, 2, 2)
  })
  part(() => { steel(box(-1, -2, 13, -1), air ? 0 : -1, air ? HOLE : M.dark); if (air) { steel(box(-1, -2, 0, 12), 0, HOLE); steel(box(-1, 11, 13, 12), 0, HOLE) } steel(box(12, -2, 14, 12), air ? 0 : -2, air ? HOLE : M.dark); drum(s, k, air ? [0, -1, 12, 11] : [-.6, -.8, 12.8, 11.4], {spin, hot, glow, lit, fire}) }, 0)
  // trigger and guard. One sees through the ring: that hole says more than anything else what this is
  trigger(s, k); guard(s, k)
}
export const trigger = (s, {part, steel}) => part(() => steel(curve([[3.6, 12.6], [6.4, 12.6], [5, 14.4], [5, 16], [6.6, 18.4], [4.8, 18], [3.4, 16.2], [3, 14.4]]), .2, SILVER))
// The ring round the trigger. When a finger is in it, it's drawn once more over the finger
export const guard = (s, {part}) => part(() => s.line(arc(RING), 1.6, M.iron, {lift: 1.4}))
// Shut it lies under the barrel as the lever does on the old ones: thick at the frame, tapering, two thirds of the barrel long, and its thumb's claw is the catch at the end. f: how far it's open, as when it was alive. l: how much of it there still is
export const lever = (k, s, f = 0, l = 1) => { if (f > .05) return wing(k, s, 4, [40, 4.4], [[33.6, 4 + 10.4 * f], [21.6, 4 + 13 * f]], [14, 4 + 5.6 * f]); const x = 15 + 21 * l, {part, steel, line} = k; if (l > .1) part(() => { steel([[14, 3], [x + 1, 3], [x, 6], [x - 5, 6.8], [14, 9]], -1.4, M.iron); line([[17, 5.8], [x - 5, 5]], .8); steel([[x - 1.4, 3], [x + 1.4, 3], [x + .4, 7]], .6, SILVER) }) }
// The mouth of the barrel is cut off straight, with a thorn for a sight a little way behind it. Any thickening there makes a bottle of it, or a hat
export const END = 55, ends = ({part, steel, line}, x) => part(() => { steel([[x - 6.6, -2], [x - 5, -6], [x - 4, -2]], .8, SILVER); line([[x - .8, .2], [x - .8, 1.8]], 1.2, M.iron) })
// Everything drawn inside is larger or smaller, seen from [cx, cy]. The hammer is small on the revolver, so that one sees a hammer first and only then a head
export const PIN = [-8, 1], SMALL = .74, grows = (s, [cx, cy], z, draw) => { const m = s.m; s.m = [m[0] * z, m[1] * z, m[2] * z, m[3] * z, m[4] + (m[0] * cx + m[2] * cy) * (1 - z), m[5] + (m[1] * cx + m[3] * cy) * (1 - z)]; try { draw() } finally { s.m = m } }
// The grip, in one curve, and a claw at its heel
export function grip(s, k, shoe = true) {
  const {part, steel, line} = k
  part(() => { steel([[-11, 7], [-7, 9], [-4, 12.4], ...FRONT, [-17, 33.4], [-23.6, 33], ...BACK.slice().reverse()], GRIP, M.lining); line(FRONT.slice(2).map(([x, y]) => [x - .8, y]), -3); wound(s, k) })
  part(() => { steel([[-24, 31.6], [-12.2, 32.6], [-11.4, 35.6], [-12.2, 38], [-17, 39], [-23.4, 38.4], [-26, 36]], GRIP, M.lining) })
  // shod with steel: one sees where it comes out of his fist again
  if (shoe) part(() => { steel([[-27, 36.8], [-22.6, 38.2], [-17, 38.8], [-11.8, 37.8], [-11.6, 40], [-13.4, 41.6], [-18.4, 42.4], [-25, 41.6], [-27.8, 39.6]], -.6, M.lining); line([[-26.4, 37.6], [-22.4, 38.8], [-17, 39.4], [-12.4, 38.6]], -2, SILVER) })
}
// The light on it, once it's drawn. mine: which dots are its own
export function edged(s, mine, shine) {
  // In a dark room the steel has a glint of its own, or it would drown
  if (shine) for (let i = 0, d = s.data; i < mine.length; i++) if (mine[i] && (d[i * 4] === M.iron || d[i * 4] === SILVER || d[i * 4] === M.lining || d[i * 4] === M.batEar)) d[i * 4 + 3] = Math.max(1, Math.min(255, d[i * 4 + 3] + 16 * shine))
  // its edge isn't the same all round: light above, nearly gone below, and the lines between its parts are quiet
  for (let i = 0, W = s.w, d = s.data; i < mine.length; i++) if (d[i * 4] === M.batRim && (mine[i] || mine[i - 1] || mine[i + 1] || mine[i - W] || mine[i + W])) d[i * 4 + 3] = 128 + 16 * ((mine[i] ? -1.8 : mine[i + W] ? .4 : mine[i - W] ? -2.6 : -1) + Math.max(0, shine))
}
// In two places the dark swallows its edge
export const sinks = (s, {over}) => { for (const [mat, lift, ...b] of [[M.pelt, -.6, 12, 6, 17, 12], [M.lining, 2.4, 13, 8, 40, 20]]) over(b, (x, y, a, c) => s.data[(c * s.w + a) * 4] === M.batRim ? [mat, lift] : null) }
// Against its own fire it's an outline, side-on, and only what everybody knows is left of it: barrel and sight, the rod under it, the drum behind its gap, the hammer, the ring round the trigger, the grip. Whatever else it is lies flat against it
export const RING = [[14, 12.6], [16.6, 16], [15, 21], [10, 24], [4, 23.6], [-.6, 20.6], [-2.8, 15]]
function outline(s, k) {
  const {part, steel} = k, box = (x, y, X, Y) => [[x, y], [X, y], [X, Y], [x, Y]]; part(() => {
    steel(box(16, -2.6, END, 4), 0); steel([[END - 6.6, -2], [END - 5, -6.4], [END - 3.6, -2]], 0); steel([[16, 3], [35, 3], [34, 6], [29, 7], [16, 9]], 0); steel(box(-8, -4.4, 19.4, -2.4), 0); steel(box(-4, -3, 17, 0), 0); steel(box(12, -3, 17, 13), 0); steel([[14.8, -4], [19.4, -4], [20, 5], [18, 13], [14.8, 14]], 0); steel(box(-4, 11.6, 18, 14.6), 0); steel([[-3, -4], [-3, 15], [-6, 17], [-12, 8], [-11, 0], [-8, -4]], 0)
    steel([[0, 0], [1.4, -1], [11.4, -1], [12.8, 0], [12.8, 11], [11.4, 12], [1.4, 12], [0, 11]], 0); steel(box(-3, -2.6, .6, 12.8), 0); steel(curve([[-6, -3], [-7.4, -8], [-11.4, -11.8], [-16, -12.6], [-16, -10.8], [-12.6, -8.6], [-11, -4], [-10, 3]]), 0)
    s.line(arc(RING), 1.7, M.iron); steel(curve([[4, 13], [7, 13], [5.6, 15.6], [6.4, 19.4], [4.8, 19], [3.6, 16]]), 0)
  }, 0); grip(s, k); return s
}
// cock: 0 to 1, how far the head is pulled back. spin: in chambers. lit: how much burns in it. air: its shadow alone, one sees through the slits
export function revolver(s, {cock = 0, ears = cock, spin = 0, lit = 0, fire = false, air = false, shine = 0, eyes = 1, black = false} = {}) {
  const k = kit(s); if (black) return outline(s, k); const [hot, glow] = glows(lit), was = s.mask, mine = s.mask = new Uint8Array(s.w * s.h); s.group(() => {
    lever(k, s); barrel(k, 14, END, -2, 4); ends(k, END); works(s, k, {spin, hot, glow, lit, fire, air}); grows(s, PIN, SMALL, () => head(s, k, cock, ears, hot, glow, lit, eyes)); grip(s, k)
  }, M.batRim, 0); s.mask = was; if (was) for (let i = 0; i < mine.length; i++) if (mine[i]) was[i] = 1
  clear(s, air ? 0 : M.dark); if (air) return s
  edged(s, mine, shine); sinks(s, k); return s
}
