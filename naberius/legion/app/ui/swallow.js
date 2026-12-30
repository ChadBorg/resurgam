// The one picture of the grand staff's birth: the wood of the staff climbs over the bat that sat on it. The whole left side of the stage, over him, under his fist.
// Its colours are its own (MAT.picture: a dot carries its colour, the light of the cave only makes it brighter or darker); what burns is the fire's: stone and cracks
import {MAT as M, Sheet, smooth} from "./paint.js"
const rgb = h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), Math.max(1, parseInt(h.slice(4, 6), 16))], GAIN = 1.22, ramp = t => t.split(" ").map(h => rgb(h).map(v => Math.max(1, Math.min(255, Math.round(v * GAIN)))))
export const W = ramp("0a070b 150f15 231a21 382c35 564853 82737f b8adba f6eff2"),          // fur and skin, dark to light
  R = ramp("1d050a 3a0912 5c0d1a 8c1222 b3172b e8293f ffc4c0"), D = ramp("070607 130f11 211b1d 382f2f 574a49 81716b ab988d"), H = ramp("16131b 2c2632 463c4e 6a5b70 9585a0 bda9b4 e8d6cc"), CUT = ramp("6a4634 a87c58 dcb88c")
const EMBER = l => ({ember: l}), rnd = (...a) => { let v = 0; for (const q of a) { v = Math.imul(v, 31) + Math.imul(Math.floor(q), 0x9e3779b1) + 97 | 0; v ^= v >>> 13; v = Math.imul(v, 0x4bf19f61); v ^= v >>> 16 } return (v & 0xffff) / 65536 }
const two = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
// A brush on a sheet, in dots of the stage. m bends the ground under it
class Brush {
  constructor(w, h) { this.s = new Sheet(w, h, 0, 0); this.w = w; this.h = h; this.m = v => v }
  put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h || this.on && !this.on((y * this.w + x) * 4)) return; if (c.ember != null) return this.s.put(x, y, M.ember, 0, 0, c.ember); const i = (y * this.w + x) * 4, d = this.s.data; d[i] = M.picture; d[i + 1] = c[0]; d[i + 2] = c[1]; d[i + 3] = c[2] }
  has(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.s.data[(y * this.w + x) * 4 + 3] > 0 }
  at(x = 0, y = 0, deg = 0, k = 1) { const a = deg * Math.PI / 180, c = Math.cos(a) * k, n = Math.sin(a) * k; this.m = v => [x + v[0] * c - v[1] * n, y + v[0] * n + v[1] * c]; return this }
  straight() { this.m = v => v }
  // a flat shape. round: through its corners in a curve. mask(x, y): leaves out dots
  poly(p, c, round = true, mask) {
    const q = (round ? smooth(p, 6) : p).map(this.m), y0 = Math.max(0, Math.floor(Math.min(...q.map(v => v[1])))), y1 = Math.min(this.h - 1, Math.ceil(Math.max(...q.map(v => v[1])))), n = q.length
    for (let y = y0; y <= y1; y++) { const cuts = []; for (let i = 0, j = n - 1; i < n; j = i++) { const a = q[i], b = q[j]; if (a[1] > y !== b[1] > y) cuts.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) } cuts.sort((a, b) => a - b); for (let i = 0; i + 1 < cuts.length; i += 2) for (let x = Math.ceil(cuts[i] - .5); x <= Math.floor(cuts[i + 1] + .5); x++) if (!mask || mask(x, y)) this.put(x, y, c) }
  }
  line(p, w, c, round = true) {
    const q = round ? smooth(p, 8, false) : p, n = q.length - 1, W_ = Array.isArray(w) ? w : [w, w], at = t => W_.length < 3 ? W_[0] + (W_[1] - W_[0]) * t : t < .5 ? W_[0] + (W_[1] - W_[0]) * t * 2 : W_[1] + (W_[2] - W_[1]) * (t * 2 - 1)
    for (let i = 0; i < n; i++) { const a = this.m(q[i]), b = this.m(q[i + 1]), m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2)); for (let j = 0; j <= m; j++) this.blob(a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m, at((i + j / m) / n) / 2, c) }
  }
  blob(x, y, r, c) { if (r <= .6) return this.put(x, y, c); for (let b = Math.ceil(y - r); b <= y + r; b++) for (let a = Math.ceil(x - r); a <= x + r; a++) if ((a - x) ** 2 + (b - y) ** 2 <= r * r) this.put(a, b, c) }
  dot(x, y, c, w = 1, h = 1) { const [a, b] = this.m([x, y]); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(Math.round(a) + i, Math.round(b) + j, c) }
}
// ---- wood: it goes in kinks, not in curves; plates with splits between them, grain along it, knots, twigs. The fire is deep in its cracks
const soften = p => { const q = [p[0]]; for (let i = 1; i < p.length - 1; i++) q.push(two(p[i], p[i - 1], .2), two(p[i], p[i + 1], .2)); return [...q, p[p.length - 1]] }
const walk = p => { const out = []; let s = 0; for (let i = 0; i + 1 < p.length; i++) { const [x, y] = p[i], [u, v] = p[i + 1], L = Math.hypot(u - x, v - y) || 1, n = Math.max(1, Math.floor(L * 2)); for (let k = 0; k < n; k++) out.push([x + (u - x) * k / n, y + (v - y) * k / n, (u - x) / L, (v - y) / L, s + L * k / n]); s += L } out.long = s; return out }
function wood(p, path, w, seed, {twigs = [], knots = [], cracks = [], raw = 1, tip = 0, far = 1, dark = 0} = {}) {          // dark: so many steps down, it lies behind or in the shade
  const d_ = i => D[Math.max(0, i - dark)]
  const all = walk(soften(path)), L = all.long, q = all.slice(0, Math.max(2, Math.round(all.length * far))), end = L * far
  for (const [t, dx, dy, k, cut] of twigs) { if (t > far) continue; const [x, y] = all[Math.floor(t * (all.length - 1))], e = [x + dx, y + dy]; wood(p, [[x, y], [x + dx * .55 - dy * .12, y + dy * .55 + dx * .12], e], [k, cut ? k * .8 : 1], seed + Math.floor(t * 90), {raw, dark}); if (cut) { const n = Math.hypot(dx, dy), X = dx / n, Y = dy / n; for (const [o, l, c] of [[-1.4, 2, 3], [-.4, 5, 5], [.6, 3, 2], [1.5, 4.4, 4]]) p.line([[e[0] - Y * o, e[1] + X * o], [e[0] - Y * o * 1.2 + X * l, e[1] + X * o * 1.2 + Y * l]], 1, d_(c)) } }
  const half = (s, side) => { const r = (w[1] + (w[0] - w[1]) * Math.max(0, 1 - s / end) ** .8) / 2; return Math.max(.5, r * (r > 1.4 ? 1 + raw * (.24 * (rnd(seed, side + 3, s / 6) - .5) + .1 * (rnd(seed, side + 9, s / 2.4) - .5)) : 1)) }
  for (const [x, y, tx, ty, s] of q) for (const side of [-1, 1]) { const r = half(s, side) + 1; if (s < 1) continue; p.put(x - ty * side * r, y + tx * side * r, D[0]); p.put(x - ty * side * (r - .5), y + tx * side * (r - .5), D[0]) }
  const round = knots.map(([t, r]) => [t * L, r]), parts = (v, s) => { for (const [at, r] of round) { const g = Math.exp(-(((s - at) / (r * 1.9)) ** 2)) * r * 1.5; v -= Math.sign(v) * Math.min(Math.abs(v), g) } return v }          // the grain parts before a knot and meets again behind it
  for (const [x, y, tx, ty, s] of q) {
    const nx = -ty, ny = tx, light = nx * -.8 + ny * -.35 > 0 ? 1 : -1
    for (const side of [-1, 1]) { const r = half(s, side); for (let d = 0; d <= r; d += .5) {
      const u = side * d / r * light, big = r > 5, k = Math.floor((parts(side * d, s) + 40) / (big ? 1.9 : 1)), a = rnd(seed, k, (s + 11 * rnd(seed, k)) / (big ? 10 + 6 * rnd(seed, k, 3) : 5 + 4 * rnd(seed, k, 3))), horn = tip && s > end * (1 - tip) + (rnd(seed, k, 7) - .5) * 13; let c   // bark goes over into horn in splinters, strand by strand
      if (horn) c = u > .4 ? H[5] : u > -.1 ? H[4] : u > -.6 ? H[3] : H[2]
      else { c = u > .45 ? d_(3) : u > -.3 ? d_(2) : d_(1); if (a < .24 * raw) c = u > -.3 ? d_(1) : D[0]; else if (a > 1 - .12 * raw && u > 0) c = d_(4); if (u > .8 && r > 1.2 && rnd(seed, 5, s / 5) > .16 * raw) c = d_(5); if (r > 2.4 && rnd(seed, 9, s / 11) > 1 - .45 * raw && s % 11 < 1.2 && Math.abs(u) > .25) c = D[0] }
      p.put(x + nx * side * d, y + ny * side * d, c) } }
  }
  for (const [a, b, o, hot = 1] of cracks) for (const [x, y, tx, ty, s] of q.slice(Math.floor(a * all.length), Math.floor(b * all.length))) { const r = half(s, 1) * o + (rnd(seed, 3, s / 3) - .5) * 1.6, X = x - ty * r, Y = y + tx * r; p.put(X - ty, Y + tx, D[0]); p.put(X, Y, EMBER((rnd(seed, 2, s / 4) > .35 ? .6 : -1) * hot + (rnd(seed, 1, s / 3) > .8 ? 1.4 : 0))) }
  for (const [t, r] of knots) { if (t > far) continue; const [x, y, tx, ty] = all[Math.floor(t * (all.length - 1))]; for (const [m, c, o] of [[1.9, D[1], -1], [1.9, D[3], 1]]) p.line([[x - tx * r * m * 1.5, y - ty * r * m * 1.5], [x - tx * r * m * .7 - ty * o * r * m * .72, y - ty * r * m * .7 + tx * o * r * m * .72], [x + tx * r * m * .7 - ty * o * r * m * .72, y + ty * r * m * .7 + tx * o * r * m * .72], [x + tx * r * m * 1.5, y + ty * r * m * 1.5]], 1, c); p.poly([[x - r, y], [x - r * .5, y - r * 1.3], [x + r * .6, y - r * 1.2], [x + r, y], [x + r * .5, y + r * 1.3], [x - r * .6, y + r * 1.2]], D[3], false); p.line([[x - r, y], [x - r * .5, y - r * 1.3], [x + r * .6, y - r * 1.2]], 1, D[5], false); p.poly([[x - r * .55, y], [x, y - r * .8], [x + r * .55, y], [x, y + r * .8]], D[0], false); p.dot(x, y, D[2]) }
}
// ---- the animal
const mirror = (p, f) => { const m = p.m; for (const s of [-1, 1]) { p.m = v => m([v[0] * s, v[1]]); f(s) } p.m = m }
// Its face, 0,0 between the eyes: drawn from in front and then turned a third to the left, the nose comes towards us. jaw 0 to 1, back: how far the ears lie back, look: where the pupils are
function face(p, {jaw = 1, back = .85, look = [1.2, .4], blood = 1} = {}) {
  const shut = jaw < .3, calm = !blood && shut, small = Math.hypot(p.m([1, 0])[0] - p.m([0, 0])[0], p.m([1, 0])[1] - p.m([0, 0])[1]) < .75
  const was = p.m, turned = ([x, y]) => { if (y > 17) y = 17 + (y - 17) * jaw; return was([x * (x < 0 ? .64 : 1.04) - 5 - 7 * Math.exp(-x * x / 170 - (y - 13) ** 2 / 420) - 2.4 * Math.exp(-x * x / 90 - (y - 3) ** 2 / 90), y]) }; p.m = turned
  mirror(p, s => { const near = s > 0, b = back * (near ? 8 : 3), a = [8, -19], tip = [32 + b, -52 + b * 1.3], e = [28, -7], q = (u, k) => two(u, [20, -26], k), L = [13, -42 + b * .4], Q = [38 + b * .5, -28 + b]
    const O = smooth([a, L, tip, Q, e], 6), skin = (k, c) => p.poly(O.map(v => q(v, k)), c, false); p.poly(O, near ? W[2] : W[1], false); skin(.24, R[1]); skin(.42, near ? R[3] : R[2]); if (near) skin(.62, R[4])          // light comes through the thin skin
    p.on = i => p.s.data[i + 1] > 2.6 * p.s.data[i + 2]          // the veins stay on the red of the skin
    const root = [19, -17]; for (const [u, k] of [[tip, .86], [L, .7], [Q, .7]]) p.line([root, two(two(root, u, .5), [20, -30], .15), two(root, u, k)], 1, near ? R[2] : R[1]); for (const k of [0, 6, 12]) p.line([[15 + k * .8, -25 - k * 1.5], [22 + k * .7, -28 - k * 1.5], [30 + k * .4, -24 - k * 1.3]], 1, near ? R[2] : R[1]); p.on = null
    p.line([a, L, tip], 1.6, W[4]); p.line([two(a, L, .5), L, two(L, tip, .7)], 1, near ? W[5] : W[4]); p.line([tip, Q, e], 1, W[3])
    if (near) { p.poly([[Q[0] + 3, Q[1] - 6], [Q[0] - 5, Q[1] - 1], [Q[0] + 2, Q[1] + 3]], D[0], false); p.line([[Q[0] + 1, Q[1] - 6], [Q[0] - 5, Q[1] - 1], [Q[0] + 1, Q[1] + 3]], 1, blood ? R[4] : W[3], false) } })
  // the skull: fur in rags at the edge, then planes. The light comes from the left and from below
  const rag = []; for (let i = 0; i < 44; i++) { const a = i * 2 * Math.PI / 44, r = i % 2 ? [31, 37] : [26.5, 32]; const x = Math.sin(a) * r[0], y = 11 - Math.cos(a) * r[1]; rag.push([x * (y < 8 ? 1 : shut ? Math.max(.34, 1 - (y - 8) / 34) : Math.max(.62, 1 - (y - 8) / 95)), y > -20 ? y : y * .86]) }
  p.poly(rag, W[1], false); p.poly(shut ? [[-20, -14], [0, -20], [20, -14], [25, 0], [17, 14], [9, 34], [-9, 34], [-17, 14], [-25, 0]] : [[-20, -14], [0, -20], [20, -14], [26, 0], [23, 16], [15, 34], [-15, 34], [-23, 16], [-26, 0]], W[2]); p.poly([[-20, -12], [-4, -18.6], [12, -17], [17, -11], [4, -12], [-8, -9], [-17, -3], [-22, 6], [-24, 0]], W[3])
  for (let k = 0; k < 9; k++) { const x = -18 + k * 4.4, y = -15 - 3.4 * Math.cos((x) / 14); p.line([[x, y + 4], [x * 1.06, y], [x * 1.12, y - 4]], 1, k % 3 ? W[3] : W[4]) }
  for (let k = 0; k < 26; k++) { const x = -20 + 40 * rnd(k, 21), y = -16 + 9 * rnd(k, 22) + Math.abs(x) * .14; p.line([[x, y], [x * 1.05, y - 3 - 2 * rnd(k, 23)]], 1, W[k % 4 === 0 ? 5 : k % 3 === 0 ? 1 : k % 3 === 1 ? 2 : 4]) }          // fur on the brow, it stands on end
  mirror(p, s => {
    p.poly([[2, -17], [10, -17], [20, -10], [23, -2], [16, -9], [6, -10], [2, -6]], W[3]); if (!shut) p.poly([[24, 3], [23, 15], [18, 29], [15, 30], [18, 16], [20, 5]], s < 0 ? W[4] : W[3])
    for (let k = 0; k < (shut ? 2 : 7); k++) { p.line([[22.6 - k * 1.5, 5 + k * 5.2], [25 - k * 1.5, 8 + k * 5.4], [28 - k * 1.7, 9.4 + k * 5.6]], 1, s > 0 ? W[k % 2 ? 3 : 4] : W[4]); if (s > 0) p.line([[18.6 - k * 1.2, 8 + k * 5], [21 - k * 1.3, 12.6 + k * 5]], 1, W[k % 2 ? 4 : 1]) }
    p.poly([[1, -8], [7, -6], [8, 2], [15, 8], [19, 13], [16, 16], [8, 10], [1, 8]], W[4]); p.poly([[1, 2], [6, 3], [12, 9], [18, 14], [16, 17], [9, 11], [1, 9]], W[5]) })
  if (!shut) {
  // the hole: throat, palate with its ridges, the tongue thick and wet
  p.poly([[-16, 17], [-9, 11], [0, 9], [9, 11], [16, 17], [15.4, 30], [9, 41], [0, 44], [-9, 41], [-15.4, 30]], R[0]); for (const [y, w] of [[14, 9], [17, 11], [20, 11]]) p.line([[-w, y + 2], [0, y], [w, y + 2]], 1, R[1])
  p.poly([[-11, 30], [-5, 26], [0, 25], [5, 26], [11, 30], [9, 39], [0, 43], [-9, 39]], R[3]); p.poly([[-8, 31], [-3, 27.4], [2, 27], [7, 30.6], [4, 36], [-4, 37]], R[4]); p.line([[0, 27], [.6, 33], [0, 40]], 1, R[2]); p.line([[-6.4, 30.6], [-4, 28.6], [-2, 28]], 1.4, R[5]); p.dot(-5, 32, R[6]); p.dot(3, 29, R[5], 2, 1); p.line([[-9, 37], [-4, 40.6], [2, 41]], 1, R[2])
  p.poly([[-11, 37], [-6, 41], [0, 43], [6, 41], [11, 37], [8, 45], [3, 50], [-3, 50], [-8, 45]], W[3]); p.line([[-9, 40], [0, 44], [9, 40]], 1, W[5]); p.line([[-6, 46], [0, 48.6], [6, 46]], 1, W[2]); p.line([[-14, 15], [-9, 10.4], [0, 8.6], [9, 10.4], [14, 15]], 1, W[6])
  mirror(p, s => {
    p.poly([[6, 11], [9.4, 12], [8.4, 16], [7.4, 20]], W[7], false); p.dot(8, 13, W[6], 1, 3); p.dot(3, 10, W[7], 1, 2); p.dot(12, 14, W[6], 1, 2); if (jaw > .4) { p.poly([[7, 41], [9, 40], [8.4, 37], [8, 35]], W[7], false); p.dot(4, 40, W[6], 1, 2) }
    for (let k = 0; k < 3; k++) { p.line([[9 + k * 3, -4 + k * 2], [9 + k * 3.4, 6 + k * 2.4]], 1, W[1]); p.line([[10 + k * 3, -4 + k * 2], [10 + k * 3.4, 6 + k * 2.4]], 1, s < 0 ? W[5] : W[4]) } })          // the skin of the nose is pushed up in folds
  } else {          // shut: a short snout, the lips in a bow that hangs at the corners, the points of its teeth over the lower one
    p.poly([[-11, 12], [-5, 9], [0, 8], [5, 9], [11, 12], [10, 22], [5, 38], [-5, 38], [-10, 22]], W[3]); p.poly([[-10, 11], [0, 8], [10, 11], [9, 17], [4, 19], [0, 17], [-4, 19], [-9, 17]], W[4]); p.poly([[-9, 11], [-2, 9], [1, 14], [-4, 17], [-8, 16]], W[5])
    p.line([[-10, 27], [-6, 20], [0, 17.6], [5, 20], [10, 28]], 1.4, R[0]); p.line([[-4, 28], [1, 26], [5, 29]], 1, W[5]); p.dot(-6, 19, W[7], 1, small ? 1 : 2); p.dot(5, 19, W[7], 1, 2)
  }
  // the nose: a naked pad with two holes, and on it the leaf, a spear of skin with a light side and a dark one
  p.m = v => was([v[0] + 3, v[1] + .6]); p.poly([[-23, 3], [-19, -1.6], [-11, -2.6], [-3.6, 0], [-1.6, 5], [-6, 8.6], [-15, 9], [-22, 7.4]], W[4]); p.poly([[-22, 3], [-18.4, -1], [-12, -1.8], [-8, 1], [-10, 6], [-16, 7.6], [-21, 6.6]], W[5]); p.poly([[-21, 3.4], [-18, .4], [-15, .4], [-17, 5], [-20, 5.6]], W[6])
  p.poly([[-19.4, 2.4], [-16.6, 1.6], [-16, 4], [-17.6, 5.4]], R[0], false); p.poly([[-10.4, 1.8], [-6.6, 1.6], [-6.4, 4], [-9, 5.4]], R[0], false); p.line([[-14, 2], [-13.4, 8]], 1, W[2])
  p.m = v => was([v[0] + 5, v[1] + .6]); p.poly([[-18, 1], [-19, -5], [-14.6, -14], [-9.6, -22], [-7, -13], [-6, -4], [-8, 1]], W[1], false); p.poly([[-17, 1], [-17.8, -5], [-13.8, -13], [-9.8, -20], [-11.4, -9], [-12.4, 1]], W[6], false); p.poly([[-12.4, 1], [-11.4, -9], [-9.6, -18.6], [-8, -12], [-7, -4], [-8.8, 1]], W[4], false); p.line([[-12.6, 1], [-11.6, -8], [-9.8, -18]], 1, W[3]); p.line([[-15.4, -1], [-15, -6]], 1, W[5]); p.m = turned
  // spit: two threads between the jaws, they hang through
  if (jaw > .6) { p.line([[-7, 19], [-8.4, 28], [-8, 35]], 1, W[5]); p.line([[4, 12], [5, 22], [4.4, 29]], 1, W[4]) }
  // the eyes: black beads that stand out of their holes, one light in each, a sickle of white where they're turned away, the lids swollen and red. The brow is up at the nose: fear, not rage
  mirror(p, s => { const r = s > 0 ? .9 : .86, m = p.m; p.m = v => m([-v[0] * r + 13.5, v[1] * r - 5])
    p.poly([[-8.4, 2], [-6, -6], [1, -8.6], [7.4, -5], [8.4, 2], [4, 7.6], [-4, 7.6]], calm ? W[1] : R[2]); p.poly([[-7, 1.4], [-5, -5], [1, -7], [6, -4], [7, 1.6], [3, 6], [-3.6, 6]], R[0])
    p.poly([[-6, 1], [-4, -4.4], [1, -6], [5.4, -3], [6, 1.6], [2.4, 5], [-3, 5]], calm ? W[1] : W[6]); const a = -s * look[0], b = look[1]; p.poly([[a - 6, b + 1], [a - 4.2, b - 4], [a, b - 5.6], [a + 4.4, b - 3.8], [a + 6, b + .6], [a + 3.6, b + 4.8], [a - 3, b + 5]], D[0]); p.poly([[a - 3.4, b + 3.4], [a, b + 4.4], [a + 3.4, b + 3], [a, b + 3]], W[2]); p.dot(a + (small ? 2.4 : 1.6), b - 2.4, W[7], small ? 1 : 2, small ? 1 : 2); if (!small) p.dot(a - 2, b + 2, W[5])
    p.line([[-6, 3], [-3, 5.6], [2, 5.6], [6, 2.6]], 1, calm ? R[2] : R[4]); p.line([[-10, 2], [-7, -5], [0, -9.2], [8, -10]], 2, W[3]); p.line([[-9, -3], [-5, -8], [1, -10.6]], 1, s < 0 ? W[5] : W[4]); p.line([[-10, -2], [-5, -10], [1, -13]], 1, W[1]); p.line([[-6, 7], [1, 8.6], [7, 6]], 1, calm ? W[3] : R[3])
    if (blood) { p.line([[-1, 8], [-2, 14], [0, 22]], 2, R[4]); p.line([[-2, 9], [-2.6, 14], [-1, 20]], 1, R[5]); p.line([[4, 8], [5, 16]], 1, R[4]); p.dot(0, 22, R[5], 2, 3) } p.m = m })
  if (blood) { p.line([[20, -22], [19, -14], [21, -7], [22, 3]], 2.2, R[4]); p.line([[19.4, -20], [18.6, -14], [20, -8]], 1, R[5]); p.dot(21, 3, R[5], 2, 2) }
  p.m = was
}
// the wing at the end of its arm, the light behind it: thin skin between dark fingers, torn
const wing = (p, K, tips, root, holes = []) => {
  // the skin hangs in bows from tip to tip
  const bow = (a, b, k) => { const m = two(two(a, b, .5), K, k); return smooth([a, two(two(a, m, .55), K, .03), m, two(two(b, m, .55), K, .03), b], 4, false) }, e = [K]; tips.forEach((t, i) => { const n = tips[i + 1] || root; e.push(...bow(t, n, tips[i + 1] ? .3 : .12)) })
  const in_ = k => e.map(v => two(K, v, k))
  p.line([...e, K], 3, D[0], false); p.poly(e, R[0], false); p.poly(in_(.93), R[1], false); p.poly(in_(.78), R[2], false); p.poly(in_(.52), R[3], false)          // a dark edge parts it from what hangs behind it; the light comes through nearest the wrist
  for (let k = 0; k < 16; k++) { const t = two(tips[k % tips.length], tips[(k + 1) % tips.length], rnd(k, 61)), v = two(K, t, .35 + .4 * rnd(k, 62)); p.line([v, [v[0] + 2 * rnd(k, 63) - 1, v[1] + 3 + 3 * rnd(k, 64)]], 1, R[rnd(k, 65) > .5 ? 1 : 2]) }
  for (const t of tips) { const d = [t[0] - K[0], t[1] - K[1]], m = [K[0] + d[0] * .48 + d[1] * .1, K[1] + d[1] * .48 - d[0] * .1]; p.line([K, m, t], [2.6, 1.4], W[0]); p.line([[K[0] - .6, K[1]], [m[0] - .6, m[1]], t], 1, W[3]); p.dot(m[0] - 1, m[1], W[4], 2, 1) }
  for (const h of holes) { p.hole(h); p.line(h, 1, R[3], false) }
}
Brush.prototype.hole = function (h) { const d = this.s.data; this.poly(h, D[0], false); const q = h.map(this.m), y0 = Math.min(...q.map(v => v[1])); for (let y = Math.floor(y0); y < Math.max(...q.map(v => v[1])); y++) for (let x = Math.floor(Math.min(...q.map(v => v[0]))); x <= Math.max(...q.map(v => v[0])); x++) { const i = (y * this.w + x) * 4; if (x >= 0 && y >= 0 && x < this.w && y < this.h && d[i] === M.picture && d[i + 1] === D[0][0] && d[i + 2] === D[0][1]) d[i] = d[i + 1] = d[i + 2] = d[i + 3] = 0 } }
const limb = (p, S, E, K, w) => { p.line([S, E], [w[0] + 1.6, w[1] + 1.6], W[0]); p.line([S, E], w, W[2]); p.line([[S[0] - 1.4, S[1] - 1], [E[0] - 1.4, E[1] - 1]], [w[0] * .5, w[1] * .5], W[3]); p.line([[S[0] - 2.4, S[1]], [E[0] - 2, E[1] - 1]], 1, W[4]); p.line([E, K], [w[1] + 1.6, w[1] * .7 + 1.6], W[0]); p.line([E, K], [w[1], w[1] * .7], W[2]); p.line([[E[0] - 1, E[1] - 1], [K[0] - 1, K[1] - 1]], [w[1] * .5, 1], W[3]); p.line([[E[0] - 2, E[1] - 1], [K[0] - 1.6, K[1]]], 1, W[4]); p.blob(E[0] - .5, E[1] - .5, w[1] * .42, W[3]); p.dot(E[0] - 2, E[1] - 2, W[5], 2, 1) }
export function swallow({jaw = 1, look = [1.2, .4]} = {}) {
  const p = new Brush(132, 128)
  wing(p, [97, 9], [[117, 15], [116, 37], [106, 56]], [80, 68], [[[94.6, 55], [97, 49], [96, 44], [100, 34], [100, 44], [98.8, 49], [100.6, 54.6]]]); limb(p, [78, 74], [87, 50], [97, 9], [9, 4.4]); p.line([[96, 9], [93, 7.4], [90.6, 8.6]], [4, 2], W[0]); p.line([[95.6, 8.6], [93, 7], [91, 8.4]], [2.4, 1], W[2]); p.dot(93, 6, W[3], 2, 1)
  // its body leans out of the staff: below it is wood already, above it is fur
  p.poly([[40, 70], [58, 60], [80, 64], [92, 78], [93, 96], [86, 108], [70, 110], [52, 110], [38, 96]], W[1]); p.poly([[42, 71], [58, 62], [77, 66], [85, 78], [80, 92], [66, 101], [50, 102], [41, 92]], W[2]); p.poly([[60, 66], [74, 68], [80, 78], [76, 88], [66, 92], [58, 84]], W[3])
  for (let k = 0; k < 34; k++) { const x = 44 + 42 * rnd(k, 1), y = 64 + 38 * rnd(k, 2), l = 4 + 4 * rnd(k, 3); p.line([[x, y], [x + .6 + 1.4 * rnd(k, 4), y + l]], 1, k % 4 === 0 ? W[4] : k % 3 ? W[3] : W[1]) }
  // the trunk stands up out of his fist, thick, and spreads as roots over the belly and the side
  wood(p, [[60, 109], [73, 105], [84, 96], [91, 84]], [10, 1.6], 24, {twigs: [[.5, 4, 8, 3]], cracks: [[.2, .45, 0]], raw: .6, dark: 2}); wood(p, [[38, 114], [31, 102], [37, 90], [32, 76]], [10, 1.6], 22, {twigs: [[.5, -9, -8, 3.4]], cracks: [[.2, .45, 0]], raw: .6, dark: 2})
  wood(p, [[43, 119], [47, 108], [56, 99], [68, 92]], [28, 17], 21, {cracks: [[.02, .5, .4]], raw: .75})
  // the back of its head and its neck go over into the wood
  p.poly([[50, 30], [66, 28], [76, 44], [82, 62], [80, 84], [62, 82], [54, 62]], W[1]); for (let k = 0; k < 40; k++) { const x = 54 + 24 * rnd(k, 11), y = 30 + 48 * rnd(k, 12); p.line([[x, y], [x + 2 + 2 * rnd(k, 13), y + 3 + 3 * rnd(k, 14)]], 1, W[k % 5 === 0 ? 4 : k % 2 ? 2 : 3]) }
  p.at(37, 48, -8, .92); face(p, {jaw, look}); p.straight()
  // up the neck, over the cheek and into the ear: half its face is bark. Under every branch the skin is torn open and dark
  const branch = (path, w, seed, o) => { const lies = w[0] > 10 ? path.slice(2) : path; p.line(lies.map(([x, y]) => [x - .4, y + 1.6]), [w[0] + 1.6, w[1] + 1.4], R[1]); p.line(lies.map(([x, y]) => [x - .8, y + 1]), [w[0] + 1, w[1] + 1], R[3]); wood(p, path, w, seed, o) }
  branch([[79, 64], [68, 66], [59, 58], [51, 61]], [7, 1.4], 51, {twigs: [[.45, -4, -9, 3], [.7, -5, -7, 2.4]]}); branch([[83, 88], [72, 84], [62, 87], [52, 80]], [8, 1.4], 52, {twigs: [[.5, -6, -10, 3.4]], cracks: [[.1, .4, 0]], dark: 2}); branch([[70, 40], [61, 33], [58, 22], [49, 20]], [6, 1.4], 53, {twigs: [[.4, -10, 2, 3], [.62, 5, -10, 2.6]]})
  branch([[84, 98], [83, 84], [75, 72], [77, 56], [69, 42], [72, 24], [66, 6]], [17, 3], 31, {twigs: [[.72, 12, -9, 5, 1], [.84, -8, -10, 3]], knots: [[.31, 3.4]], cracks: [[.06, .26, .15], [.36, .5, -.2], [.6, .74, .1]]})
  for (const [x, y, n] of [[52, 80, 6], [51, 61, 5], [50, 34, 3]]) { p.dot(x - 1, y, R[4], 2, 2); p.dot(x, y + 2, R[4], 1, n); p.dot(x, y + n + 1, R[5]) }
  // its breast is torn open, and where its heart was the stone burns. From under it the claw of the staff comes out to our side
  const tear = [[60, 84], [65, 80], [62, 73], [69, 75.4], [71, 67], [75.6, 73], [83, 68], [82.4, 75.6], [90, 75], [85.6, 81], [89, 87], [81, 89], [76, 94], [70, 90], [63, 91], [65.6, 86]], mid = [75, 82], inner = k => tear.map(v => two(mid, v, k))
  p.poly(inner(1.12), D[0], false); p.poly(tear, R[2], false); p.poly(inner(.86), R[1], false); p.poly(inner(.7), R[0], false); for (const [i, j] of [[1, 2], [3, 4], [5, 6], [14, 15]]) p.line([tear[i], tear[j]], 1, W[5], false); for (const [i, j] of [[7, 8], [9, 10], [12, 13]]) p.line([tear[i], tear[j]], 1, W[3], false)
  for (const i of [2, 4, 6, 8]) p.line([tear[i], two(mid, tear[i], 1.3)], 1.4, R[3], false)
  const st = (l, k) => p.poly([[75 - 7.4 * k, 82.6], [71.6, 84 - 7.4 * k], [78.6, 84 - 6.8 * k], [75 + 7.6 * k, 82.4], [79.4, 84 + 6 * k], [72.6, 84 + 6.8 * k], [75 - 6.8 * k, 87]], EMBER(l), false); st(-1.6, 1); st(-.4, .8); p.poly([[70, 81], [73, 77.6], [78, 79], [76, 83], [71, 85]], EMBER(.6), false); p.line([[69, 86], [74, 83.4], [76, 88]], 1, EMBER(2), false); p.line([[74, 83], [79, 80], [81, 81]], 1, EMBER(2), false); p.dot(72, 79, EMBER(4), 2, 1)
  p.poly([[65, 75], [70, 72], [80, 72], [85, 77], [81, 79.4], [75, 78], [69, 80]], R[0], false); p.line([[68, 81], [70, 78.6], [75, 77.4], [80, 78.6], [82.4, 80.6]], 1.4, EMBER(-2)); p.dot(71, 81, EMBER(4), 2, 1)
  const lip = (path, w, seed) => { p.line(path.map(([x, y]) => [x + (path[0][0] < 75 ? 1.4 : -1.4), y + .6]), [w[0] + 1, w[1] + 1], R[0]); wood(p, path, w, seed, {raw: .6, dark: 2}) }
  lip([[56, 97], [61, 93], [64.4, 87], [65, 80], [68.6, 76]], [6.4, 1.2], 61); lip([[93, 95], [89, 91], [85.4, 86], [85, 80], [81.6, 76.4]], [6, 1.2], 62); lip([[68, 101], [71, 95.6], [71.4, 91.6], [74.6, 89]], [4.4, 1.2], 63)
  wood(p, [[76, 92], [83, 97], [89.4, 92], [91.4, 84], [93, 76], [88.6, 61]], [12, 1.6], 37, {cracks: [[.14, .44, -.1]], raw: 1, tip: .42}); p.line([[91, 86], [92.8, 78], [91.4, 70]], 2, R[4]); p.line([[92.6, 82], [92.4, 74]], 1, R[5]); p.dot(91, 69, R[5], 1, 3)
  for (const [x, y, n] of [[73, 97, 11], [79, 98, 7], [68, 95, 6]]) { p.dot(x, y, R[4], 1, n); p.dot(x, y + n, R[5], 1, 2) }
  return p.s
}
// Before: it sits on the claws of the staff as they sit in the wild, propped on its wrists, the elbows high beside its head. Behind it one claw of the staff has bent over it, and it doesn't know
export function sits({look = [.6, .6], bent = 1} = {}) {
  const p = new Brush(132, 128)
  wood(p, [[39, 93], [47, 99], [62, 96], [74, 86], [76, 72], [83, 58], [82, 40], [84, 28], [73, 17]], [9.6, 1.4], 37, {cracks: [[.12, .5, -.1]], raw: 1, tip: .34, far: bent})
  // the folded wing: skin in folds between the forearm and its side, the fingers lie along the arm
  const arm = (S, E, H, near) => { const d = near ? 1 : 0; p.poly([S, E, [E[0] + (E[0] < 44 ? -1 : 1) * 2, E[1] + 10], H, [H[0] + (S[0] - H[0]) * .5, H[1] - 3], [S[0], S[1] + 16]], R[0]); p.poly([S, two(E, S, .15), two(H, S, .2), [S[0], S[1] + 13]], R[1 + d]); for (const t of [.35, .65]) p.line([two(E, S, t * .5), two(two(H, S, t), E, .1)], 1, W[1]); limb(p, S, E, H, near ? [7, 4] : [6, 3.6]); p.line([[E[0] + 1, E[1] + 3], [H[0] + (H[0] < 44 ? 2.4 : -2.4), H[1] - 4]], 1.4, W[2]) }
  // the wings are folded: long fingers laid together, they run from the wrist up past the elbow and stick out behind it, the skin hangs between them
  for (const [d, H, T] of [[-1, [28, 60], [[13, 32], [10, 40], [12, 49], [18, 57]]], [1, [61, 61], [[77, 33], [80, 41], [78, 50], [71, 58]]]]) { const e = [H, [H[0] + d * 6, 42], T[0], two(two(T[0], T[1], .5), H, .1), T[1], two(two(T[1], T[2], .5), H, .1), T[2], two(two(T[2], T[3], .5), H, .1), T[3]]
    p.line([...e, H], 3, D[0], false); p.poly(e, R[0], false); p.poly(e.map(v => two(H, v, .8)), d < 0 ? R[0] : R[1], false); for (const [i, t] of T.entries()) { const m = two(two(H, t, .5), [H[0] + d * 6, 40], .16); p.line([H, m, t], 1.6, W[1]); p.line([H, [m[0], m[1] - .6], t], 1, i ? W[2] : W[3]); p.dot(m[0], m[1] - 1, W[4]) } }
  p.poly([[30, 42], [44, 34], [60, 41], [64, 50], [59, 57], [45, 60], [31, 57], [26, 50]], W[0]); p.poly([[31, 43], [44, 36], [58, 42], [62, 50], [57, 55], [45, 58.6], [32, 55], [28, 50]], W[2]); p.poly([[36, 50], [44, 47], [53, 50], [55, 55], [45, 58.4], [35, 55]], W[3])
  for (let k = 0; k < 44; k++) { const x = 30 + 29 * rnd(k, 1), y = 46 + 9 * rnd(k, 2); p.line([[x, y], [x + (x - 44) * .06, y + 2 + 2 * rnd(k, 3)]], 1, W[k % 4 === 0 ? 5 : k % 3 ? 4 : 2]) }
  arm([33, 47], [19, 38], [28, 60], 0); arm([56, 47], [71, 39], [61, 61], 1)
  for (const [x, y, d] of [[28, 60, -1], [61, 61, 1]]) { p.blob(x, y, 2, W[4]); for (const k of [-1, 1]) p.line([[x + k, y], [x + k * 2.4, y + 3], [x + k * 2, y + 5]], 1, k === d ? W[5] : W[3]); p.line([[x + d, y - 1], [x + d * 4, y - 2], [x + d * 5, y + 1]], 1, W[6]) }          // the thumbs hold on to the claws
  p.poly([[33, 42], [43, 38], [54, 42], [50, 51], [42, 54], [36, 50]], W[1]); p.at(43, 33, 0, .58); face(p, {jaw: .25, back: .15, look, blood: false}); p.straight()
  return p.s
}
// It begins: the claw has struck. It goes in at the side and comes out at the breast, the second one is already at its other side, and it fights with everything it has
export function struck({jaw = 1, look = [1.6, 1.4]} = {}) {
  const p = new Brush(132, 128)
  wing(p, [89, 9], [[109, 13], [109, 35], [98, 52]], [74, 58], [[[88, 51], [90, 42], [93, 33], [93, 42], [94.6, 50]]]); limb(p, [66, 60], [79, 42], [89, 9], [8, 4]); p.line([[88, 9], [85, 7.4], [82.6, 8.6]], [4, 2], W[0]); p.line([[87.6, 8.6], [85, 7], [83, 8.4]], [2.4, 1], W[2]); p.dot(85, 6, W[3], 2, 1)
  // the body rears up from the claws of the staff, away from what has it
  p.poly([[34, 50], [46, 44], [64, 48], [74, 60], [74, 74], [64, 82], [50, 78], [38, 68]], W[0]); p.poly([[35, 51], [46, 45], [63, 49], [72, 61], [72, 73], [63, 80], [51, 76], [39, 67]], W[2]); p.poly([[44, 56], [54, 53], [64, 58], [67, 68], [61, 75], [50, 71]], W[3])
  for (let k = 0; k < 60; k++) { const x = 40 + 30 * rnd(k, 1), y = 50 + 24 * rnd(k, 2); p.line([[x, y], [x + 1 + rnd(k, 4), y + 3 + 3 * rnd(k, 3)]], 1, W[k % 5 === 0 ? 5 : k % 3 ? 4 : 1]) }
  // the second one has only reached its flank, and it pushes it away with its other arm
  wood(p, [[44, 102], [33, 90], [27, 78], [18, 71], [21, 60], [34, 57]], [8, 1.2], 41, {twigs: [[.5, -8, 1, 2.6]], cracks: [[.1, .4, 0]], raw: 1, tip: .3})
  limb(p, [38, 54], [16, 44], [22, 64], [7, 4]); p.blob(22, 65, 2.2, W[4]); for (const [x, y] of [[17, 65], [19, 69], [25, 69]]) p.line([[22, 65], [x, y]], 1.4, W[5])
  // the great one: out of the neck of the staff, round it, and in
  wood(p, [[40, 100], [54, 95], [66, 82], [82, 80], [92, 66], [84, 58], [68, 63]], [12, 4.4], 37, {cracks: [[.1, .62, -.1]], raw: 1, twigs: [[.6, 9, 3, 3.4]]})
  const hurt = [[76, 57], [72, 59], [74, 62], [70, 64], [74, 67], [71, 70], [77, 70]]; p.poly(hurt.map(([x, y]) => [x - 4, y]), R[1], false); p.line(hurt.map(([x, y]) => [x - 5, y]), 1.6, R[4], false); p.line(hurt.map(([x, y]) => [x - 6.4, y]), 1, W[5], false); for (const [x, y, n] of [[70, 70, 5], [67, 71, 10]]) { p.dot(x, y, R[4], 1, n); p.dot(x, y + n, R[5], 1, 2) }
  // and there it comes out, wet to the point
  p.poly([[58, 62], [62, 60], [61, 65], [64, 69], [58, 70], [55, 74], [54, 69], [50, 68], [54, 65], [53, 61]], R[1], false); p.line([[53, 61], [54, 65], [50, 68], [54, 69], [55, 74]], 1, R[5], false)
  wood(p, [[59, 66], [54, 69], [49, 74], [47, 82]], [7, 1.2], 38, {raw: .6, tip: .8}); p.line([[57, 68], [52, 72.4], [49.4, 77]], 2, R[4]); p.line([[56, 69], [51.4, 74]], 1, R[5]); p.dot(47, 83, R[4], 1, 5); p.dot(47, 88, R[5], 1, 2); p.dot(53, 73, R[4], 1, 8); p.dot(53, 81, R[5])
  p.at(38, 38, -10, .76); face(p, {jaw, back: .9, look, blood: false}); p.straight()
  return p.s
}
// After: it is the staff now. The bark has grown over half its face and round its neck, its mouth doesn't shut any more, and its eye still moves
export function grown({jaw = .42, look = [.4, 1.2]} = {}) {
  const p = new Brush(132, 128)
  const branch = (path, w, seed, o) => { const lies = w[0] > 8 ? path.slice(2) : path; p.line(lies.map(([x, y]) => [x - .6, y + 1.4]), [w[0] * .8 + 1.4, w[1] + 1.2], R[1]); p.line(lies.map(([x, y]) => [x - .8, y + .8]), [w[0] * .8 + .6, w[1] + .8], R[3]); wood(p, path, w, seed, o) }
  p.poly([[44, 48], [58, 44], [64, 58], [60, 70], [48, 66], [42, 58]], W[1]); for (let k = 0; k < 14; k++) { const x = 46 + 13 * rnd(k, 1), y = 48 + 15 * rnd(k, 2); p.line([[x, y], [x + 1.4, y + 4]], 1, W[k % 4 ? 2 : 4]) }
  p.at(36, 42, -10, .82); face(p, {jaw, look, back: .8}); p.straight()
  branch([[64, 78], [56, 69], [46, 70], [36, 67]], [7, 1.6], 71, {dark: 1, twigs: [[.5, -3, 6, 2.4]]}); branch([[63, 52], [54, 46], [46, 50], [40, 47]], [6, 1.4], 72, {})
  branch([[54, 102], [62, 88], [66, 74], [60, 60], [64, 46], [58, 32], [62, 18], [57, 5]], [12, 2.4], 73, {twigs: [[.5, 13, -8, 4.4, 1], [.62, -13, -3, 3.6], [.76, -10, -8, 3], [.36, 7, -3, 3]], cracks: [[.05, .3, .1], [.42, .62, -.1], [.7, .84, .1]], knots: [[.3, 2.6]]})
  branch([[32, 104], [24, 92], [18, 80], [23, 68], [19, 58], [24, 50]], [9, 1.6], 74, {twigs: [[.56, 10, 0, 3]], cracks: [[.1, .5, 0]]})
  for (const [x, y, n] of [[40, 49, 5], [58, 24, 4]]) { p.dot(x, y, R[4], 1, n); p.dot(x, y + n, R[5], 1, 2) }
  return p.s
}
