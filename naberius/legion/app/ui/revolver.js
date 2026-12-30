// The gun itself, without a hand: first of all a revolver that anybody knows by its shadow, and only then a bat.
// Measured on real ones, with the length of the cylinder as the measure: barrel two and a half of it, the hole of the guard not quite one, the grip two, in one curve. Each part of the animal does the work of the part it stands for:
// the head is the hammer that bites, its long ears are what the thumb pulls, the tail is the guard, a claw is the trigger, the folded wing is the lever below the barrel.
// The barrel points right and is level. 0,0 is the upper left corner of the cylinder, up is minus.
import {MAT as M, smooth, grain} from "./paint.js"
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
// Its signs, a few strokes each, as on his papers. u runs along the barrel, v across it, both from -1 to 1
const SIGNS = [[[[-1, 0], [1, 0]], [[1, -.9], [.3, -.9], [.3, .9], [1, .9]], [[-1, -.5], [-1, .5]]], [[[-1, 0], [0, -1], [1, 0], [0, 1], [-1, 0]], [[-.2, 0], [.2, 0]]], [[[-.9, -.9], [.9, .9], [.9, -.9], [-.9, .9], [-.9, -.9]]], [[[1, -.8], [-.2, -1], [-.7, -.2], [.6, .3], [.2, 1], [-1, .8]]], [[[-1, -1], [.4, 0], [-1, 1]], [[1, -.9], [1, .9]], [[.4, 0], [1, 0]]], [[[.1, -1], [1, -.3], [1, .4], [.1, 1], [-.5, 0], [.1, -1]], [[-.5, 0], [-1.1, 0]]]]
export const sign = ({line}, i, [x, y], [a, b], lift, mat) => { for (const l of SIGNS[i % 6]) line(l.map(([u, v]) => [x + a * u, y + b * v]), lift, mat) }
// One that's cast into the steel: a groove, black where its upper edge throws a shadow, worn bright along the lower one, full of soot, and only here and there does it still burn down in it
export const cast = (k, s, i, [x, y], [a, b], lift, mat) => { sign(k, i, [x, y - 1], [a, b], -6, M.dark); sign(k, i, [x + .2, y + 1], [a, b], 1.2, M.iron); const was = s.data.slice(); sign(k, i, [x, y], [a, b], lift, mat); const d = s.data; for (let j = 0; j < d.length; j += 4) if (d[j] === mat && (was[j] !== mat || was[j + 3] !== d[j + 3])) { const g = grain(j >> 2, i + 3), v = grain((j >> 4) + 7, i); if (g < .2 || v < .16) { d[j] = M.dark; d[j + 3] = 96 } else if (v > .7) d[j + 3] = Math.min(255, d[j + 3] + 14); else if (v < .4) d[j + 3] = Math.max(1, d[j + 3] - 16) } }
// Six chambers with a rib of bone between each two, and a sign on every one. What burns in it burns in the signs, and at the front in the mouths of the chambers, each by itself
export function drum(s, k, [x0, y0, x1, y1], {spin, hot, glow, lit, fire}) {
  const cy = (y0 + y1) / 2, r = (y1 - y0) / 2, w = x1 - x0, burns = lit > .1 || fire; k.over([x0, y0, x1, y1], (x, y) => {
    const u = x - x0, front = x1 - x, v = (y - cy) / (r * (1 - .2 * Math.abs(2 * u / w - 1) ** 2.6)); if (Math.abs(v) > 1) return null          // it has a belly like a barrel: it stands out above and below whatever it sits in
    const a = Math.asin(v) / R - spin * 60, q = (a % 60 + 60) % 60, body = v < -.8 ? -2.6 : v < -.5 ? -.6 : v < .1 ? -1.8 : v < .7 ? -3 : -4
    if (front < 2 && q > 12 && q < 48) return burns ? [hot, fire ? 3 : glow] : [M.dark, -2]
    if (q < 7) return [M.dark, -3]; if (q < 17) return [SILVER, v < -.3 ? 1 : v < .4 ? -.4 : -2]          // the groove, and beside it the rib that catches the light
    return [M.iron, body]
  })
  for (let j = 0; j < 6; j++) { const c = ((j * 60 + 33 + spin * 60 + 180) % 360 + 360) % 360 - 180; if (Math.abs(c) < 64) cast(k, s, j, [x0 + w * .44, cy + r * Math.sin(c * R)], [3.3, 2.7 * Math.cos(c * R)], burns ? Math.max(glow, -.4) + (fire ? 2 : .4) : -2.4, burns ? hot : M.eye) }
}
// The hammer is its head on a short neck, turned half to us: it bites into the cylinder over the strap. Two eyes and two ears, so it's a bat however the gun is turned. Its ears stand, wherever its head tilts to; while a thumb pulls it back by them they lie flat, and its mouth comes open
// Its two ears lie so close together that they make one spur, bent backwards as on a real one. In front of them and behind them one sees through, down to the frame
const FAR = [[[-1, -8.4], [-5, -11.4], [-12.4, -15], [-10, -10], [-6, -7.4]], [[-1, -8.6], [-4, -12], [-9.4, -16.4], [-9, -11], [-6, -8]]], NEAR = [[[-5, -8.2], [-8, -11], [-11.4, -14], [-15.6, -17.6], [-15, -12], [-12.4, -6.6], [-9.4, -3]], [[-5, -8.2], [-7.4, -12], [-10, -16], [-13, -20], [-14, -14], [-12.6, -8], [-9.6, -3.4]]]
const FAR_IN = [[[-4, -9.4], [-6.4, -11], [-10.6, -13.6], [-9, -10.4], [-6.4, -8.6]], [[-3.4, -9.6], [-5.4, -12], [-8.4, -14.6], [-8, -11], [-6, -8.8]]], NEAR_IN = [[[-7.6, -7.8], [-10, -10.6], [-13.8, -14.4], [-13, -9.4], [-10, -4.8]], [[-7.4, -8], [-9.4, -12], [-12.2, -16.6], [-12.2, -11], [-10, -5.2]]]
const EARS = [FAR, FAR_IN, NEAR, NEAR_IN]
export function head(s, {part, steel, line}, cock, ears, hot, glow, lit, eyes = 1) {
  const at = deg => a => spun(a, [-8, 4], deg), tip = a => spun(a, [0, -1], -14), up = at(-30 * cock), p = a => up(tip(a)).map(([x, y]) => [x - 3 * cock, y + cock]), n = a => at(-30 * cock)(a).map(([x, y]) => [x - 1.6 * cock, y]), B = M.bat, of = 1, I = M.iron, rise = ([a, b]) => spun(a.map((q, i) => q.map((v, j) => v + (b[i][j] - v) * (1 - ears))), [-6, -7], 62 * cock * (1 - ears)), eye = lit > .1 ? [hot, glow] : [M.eye, 0]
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
    steel([[-5, -4], [11, -3], [14, -4.4], [18, -4.2], [18.6, 6.6], [17, 9.4], [13.6, 10.4], [12, 11.4], [1, 11.4], [-1.6, 15.4], [-5, 16.4], [-10, 9], [-11.6, 6], [-10.6, 1.4], [-8, -1.6]], -2.4, M.iron); steel([[-9.6, 7.8], [-6, 6], [-3, 9], [-2, 13], [-5, 16.4]], -2.4, M.iron)
    // in front of the drum it goes on, as thick as the drum is, and only then it steps down to the barrel
    line([[14, -3.8], [17.8, -3.6], [18, 6]], 1.4, SILVER); s.dot(-4.4, 11.6, M.iron, .8, 2, 2)
  })
  part(() => { steel(box(-1, -2, 13, -1), air ? 0 : -1, air ? HOLE : M.dark); if (air) { steel(box(-1, -2, 0, 12), 0, HOLE); steel(box(-1, 11, 13, 12), 0, HOLE) } steel(box(12, -2, 14, 12), air ? 0 : -2, air ? HOLE : M.dark); drum(s, k, air ? [0, -1, 12, 11] : [-.6, -5.6, 12.8, 14.6], {spin, hot, glow, lit, fire}) }, 0)
  // trigger and guard. One sees through the ring: that hole says more than anything else what this is
  trigger(s, k); guard(s, k)
}
// The revolver's own: here the drum has to be seen. It stands out above and below, before it and behind it there's a notch one looks through, and the hammer stands behind it by itself. HOLE_OF: the ring, large enough for a finger with light on both sides of it
export const DRUM = [3, -8.4, 17.6, 14.6], LOOP = [[12.6, 11], [16.4, 14.6], [16, 20], [12, 24.8], [6, 25.6], [.4, 23], [-3, 16.4]]
export const hook = (s, {part, steel}) => part(() => steel(curve([[4.4, 11.6], [7.4, 11.6], [6, 14.4], [6.2, 16.6], [8, 19.6], [6, 19], [4.2, 16.6], [3.8, 14]]), .2, SILVER))
export const loop = (s, {part}) => part(() => s.line(arc(LOOP), 2.4, M.iron, {lift: 1.4}))
export function body(s, k, {spin = 0, hot, glow, lit = 0, fire = false, open = false} = {}) {          // open: the drum has swung out, one looks through the frame
  const {part, steel, line} = k
  part(() => {
    steel([[-6.6, -2.4], [-2, -4.2], [1.6, -4.6], [2.4, -3], [18.6, -3], [18.8, -5.6], [21.6, -5.4], [22.4, 5], [20.6, 8.2], [18.8, 8.4], [18.4, 7], [14, 10.6], [2, 11.4], [-1.6, 15.4], [-5, 16.4], [-10, 9], [-11.6, 6], [-10.6, 1.4], [-8.6, -1]], -2.4, M.iron); steel([[-9.6, 7.8], [-6, 6], [-3, 9], [-2, 13], [-5, 16.4]], -2.4, M.iron)
    line([[-6, -1.8], [-2, -3.4], [1.2, -3.8]], 1.4, SILVER); line([[19.4, -4.6], [21, -4.4], [21.6, 4.6]], 1.4, SILVER); s.dot(-4.4, 11.6, M.iron, .8, 2, 2)
  })
  if (!open) part(() => drum(s, k, DRUM, {spin, hot, glow, lit, fire})); hook(s, k); loop(s, k)
}
export const trigger = (s, {part, steel}) => part(() => steel(curve([[3.6, 12.6], [6.4, 12.6], [5, 14.4], [5, 16], [6.6, 18.4], [4.8, 18], [3.4, 16.2], [3, 14.4]]), .2, SILVER))
export const RING = [[14, 12.6], [16.6, 16], [15, 21], [10, 24], [4, 23.6], [-.6, 20.6], [-2.8, 15]]
// The ring round the trigger. When a finger is in it, it's drawn once more over the finger
export const guard = (s, {part}) => part(() => s.line(arc(RING), 1.6, M.iron, {lift: 1.4}))
// Shut it lies where a revolver has its rod: one long finger of its wing from the frame to two thirds of the barrel, its claw hooked in there, and between finger and barrel the skin, red, torn into two arcs. So there are three steps to be seen: frame, finger, and the bare barrel. f: how far it's open, as when it was alive. l: how much of it there still is
export const rod = ({part, steel, line}) => part(() => { steel([[21, 3], [31, 3], [31.6, 4.6], [31, 6], [21, 6.4]], -.6, M.iron); line([[22, 4.4], [30, 4.4]], 1.8, SILVER); steel([[30.4, 3], [33, 3], [34, 5.6], [32.8, 8.4], [32, 6], [30.4, 5.8]], 1, SILVER) })
export const lever = (k, s, f = 0, l = 1) => { if (f > .05) return wing(k, s, 4, [40, 4.4], [[33.6, 4 + 10.4 * f], [21.6, 4 + 13 * f]], [14, 4 + 5.6 * f]); const x = 16 + 22 * l, {part, steel, line} = k; if (l > .1) { part(() => steel([[17, 2], [17, 8.6], [21, 7.4], [25, 7.2], [28.4, 8.6], [31.6, 6.8], [35, 6.6], [x, 8], [x, 2]], 2.4, M.lining), 0); part(() => { s.line([[17, 8.8], [28, 9.2], [x, 7.6]], [2.4, 1.6, 1.8], M.iron, {flat: true, lift: -1}); line([[19, 8.2], [28, 8.6], [x - 1, 7]], 1.2, SILVER); s.line([[x, 7.4], [x + 2.6, 8.4], [x + 3.4, 11]], [2.2, 1.8, 1], SILVER, {flat: true, lift: 1.4}) }) } }
// The mouth of the barrel is cut off straight, with a thorn for a sight a little way behind it. Any thickening there makes a bottle of it, or a hat
export const END = 55, ends = ({part, steel, line}, x) => part(() => { steel([[x - 6.6, -2], [x - 5, -6], [x - 4, -2]], .8, SILVER); line([[x - .8, .2], [x - .8, 1.8]], 1.2, M.iron) })
// The revolver's barrel is its thigh: a straight black bone, cut off square, and one sees into it: a round hole with an edge that catches the light. No knuckle and no splinter at its end: the one makes a club of it, the other a blade. Nothing is written on it: two drums long and bare, or one sees a staff with signs and no gun. The sight is the claw of its thumb
export const MUZZLE = 47, shank = (s, k, hot, glow, lit, {fire = false} = {}) => {
  const {part, steel, line} = k, end = MUZZLE
  part(() => steel([[end - 8, -2], [end - 7, -6.4], [end - 4.6, -8.4], [end - 4.4, -5.4], [end - 3, -2]], 1, SILVER)); part(() => {
    steel([[20, -3.8], [end, -3.8], [end, 3.8], [20, 3.8]], -2, M.iron); steel([[22, 1.2], [end - 2, 1.2], [end - 2, 3.4], [22, 3.4]], 0, M.pelt); line([[23, -3], [end - 1, -3]], 2.4, SILVER); line([[24, -.6], [end - 6, -.6]], -.6, SILVER)
    if (!fire) for (const [i, x] of [[1, 28], [4, 35], [0, 41]]) { sign(k, i, [x, 1.4], [2, 1.5], -5, M.dark) }
  })
  const hole = (a, b) => curve(Array.from({length: 8}, (_, i) => [end + a * Math.cos(i * Math.PI / 4), b * Math.sin(i * Math.PI / 4)]), 2); part(() => { steel(hole(2.2, 3.9), 1.4, SILVER); steel(hole(1.2, 2.7), -5, M.dark); if (fire) steel(hole(1.2, 2.7), 4, M.ember) })
}
// What the shot one's bones become on it, one after the other: a rail of bone under the barrel, block beside block, each with its thorn. n: how many of the two are in. The other place is still empty, in the shape of the next one, and burns at its edges
export const SEAT = [36.4, 7.6], thorny = (x, y, k = 1) => [[-3.8, -2.6], [3.8, -2.6], [3.8, 2.2], [1.8, 2.8], [.8, 8], [-1, 3], [-3.8, 2.2]].map(([a, b]) => [x + a * k, y + b * k])
const rail = (s, {part, steel, line}, n) => {
  for (let i = 0; i < Math.min(2, n); i++) part(() => { const x = SEAT[0] - 9 * (1 - i); steel(thorny(x, SEAT[1], 1.06), .6, SILVER); line([[x - 3.4, 4.8], [x + 3.2, 4.8]], 3, SILVER); line([[x - .6, 7.6], [x + 1, 7.6]], -3, M.iron) }, M.dark, -1)
  if (n > 1) return; const [x, y] = SEAT; steel(thorny(x, y, 1.42), 0, M.ember); steel(thorny(x, y, 1.24), 2.6, M.ember); steel(thorny(x, y, 1), -6, M.dark)
}
// Everything drawn inside is larger or smaller, seen from [cx, cy]. The hammer is small on the revolver, so that one sees a hammer first and only then a head
export const PIN = [-8, 1], SMALL = .94, SPUR = .7, grows = (s, [cx, cy], z, draw) => { const m = s.m; s.m = [m[0] * z, m[1] * z, m[2] * z, m[3] * z, m[4] + (m[0] * cx + m[2] * cy) * (1 - z), m[5] + (m[1] * cx + m[3] * cy) * (1 - z)]; try { draw() } finally { s.m = m } }
// The grip, in one curve, and a claw at its heel
// far: by how much it goes on below his fist
export function grip(s, k, shoe = true, far = 0) {
  const {part, steel, line} = k, on = p => p.map(([x, y]) => { const u = far * Math.max(0, Math.min(1, (y - 20) / 13)); return [far ? -18 + (x + 18) * (1 - .26 * Math.max(0, Math.min(1, (y - 24) / 12))) - .3 * u : x - .3 * u, y + u] }), foot = p => far ? curve(on(p), 3) : on(p)
  part(() => { steel(on([[-11, 7], [-7, 9], [-4, 12.4], ...FRONT, [-17, 33.4], [-23.6, 33], ...BACK.slice().reverse()]), GRIP, M.lining); line(on(FRONT.slice(2)).map(([x, y]) => [x - .8, y]), -3); wound(s, k) })
  part(() => { steel(foot([[-24, 31.6], [-12.2, 32.6], [-11.4, 35.6], [-12.2, 38], [-17, 39], [-23.4, 38.4], [-26, 36]]), GRIP, M.lining) })
  // shod with steel: one sees where it comes out of his fist again
  if (shoe) part(() => { steel(foot([[-27, 36.8], [-22.6, 38.2], [-17, 38.8], [-11.8, 37.8], [-11.6, 40], [-13.4, 41.6], [-18.4, 42.4], [-25, 41.6], [-27.8, 39.6]]), -.6, M.lining); line(on([[-26.4, 37.6], [-22.4, 38.8], [-17, 39.4], [-12.4, 38.6]]), -2, SILVER) })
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
// cock: 0 to 1, how far the head is pulled back. spin: in chambers. lit: how much burns in it. air: its shadow alone, one sees through the slits
export function revolver(s, {cock = 0, ears = cock, spin = 0, lit = 0, fire = false, air = false, shine = 0, eyes = 1, raw = false, fits = 0, open = false} = {}) {
  const k = kit(s), [hot, glow] = glows(lit), was = s.mask, mine = s.mask = new Uint8Array(s.w * s.h); s.group(() => {
    if (!raw && !fits) rod(k); if (fits) rail(s, k, fits); if (!raw) shank(s, k, hot, glow, lit, {fire}); body(s, k, {spin, hot, glow, lit, fire, open}); if (!raw) grows(s, PIN, SPUR, () => head(s, k, cock, ears, hot, glow, lit, eyes)); grip(s, k, true, 6)
  }, M.batRim, 0); s.mask = was; if (was) for (let i = 0; i < mine.length; i++) if (mine[i]) was[i] = 1
  clear(s, air ? 0 : M.dark); if (air) return s
  edged(s, mine, shine); sinks(s, k); return s
}
