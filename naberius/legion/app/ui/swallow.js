// The one picture of the grand staff's birth: the wood of the staff climbs over the bat that sat on it. The whole left side of the stage, over him, under his fist.
// Its colours are its own (MAT.picture: a dot carries its colour, the light of the cave only makes it brighter or darker); what burns is the fire's: stone and cracks
import {MAT as M, Sheet, smooth} from "./paint.js"
const rgb = h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), Math.max(1, parseInt(h.slice(4, 6), 16))], GAIN = 1.22, ramp = t => t.split(" ").map(h => rgb(h).map(v => Math.max(1, Math.min(255, Math.round(v * GAIN)))))
export const W = ramp("0a070b 150f15 231a21 382c35 564853 82737f b8adba f6eff2"),          // fur and skin, dark to light
  R = ramp("1d050a 3a0912 5c0d1a 8c1222 b3172b e8293f ffc4c0"), D = ramp("070607 130f11 211b1d 382f2f 574a49 81716b ab988d"), H = ramp("16131b 2c2632 463c4e 6a5b70 9585a0 bda9b4 e8d6cc"), CUT = ramp("6a4634 a87c58 dcb88c")
const EMBER = l => ({ember: l}), NONE = {none: 1}, rnd = (...a) => { let v = 0; for (const q of a) { v = Math.imul(v, 31) + Math.imul(Math.floor(q), 0x9e3779b1) + 97 | 0; v ^= v >>> 13; v = Math.imul(v, 0x4bf19f61); v ^= v >>> 16 } return (v & 0xffff) / 65536 }
const two = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
// A brush on a sheet, in dots of the stage. m bends the ground under it
class Brush {
  constructor(w, h) { this.s = new Sheet(w, h, 0, 0); this.w = w; this.h = h; this.m = v => v }
  put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h || this.on && !this.on((y * this.w + x) * 4)) return; const i = (y * this.w + x) * 4, d = this.s.data; if (c.none) return void d.fill(0, i, i + 4); if (c.ember != null) return this.s.put(x, y, M.ember, 0, 0, c.ember); d[i] = M.picture; d[i + 1] = c[0]; d[i + 2] = c[1]; d[i + 3] = c[2] }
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
function face(p, {jaw = 1, back = .85, look = [1.2, .4], blood = 1, half = 0} = {}) {          // half: only as far as it has got when it wakes on the barrel. The cheeks without skin, the jaw bare bone, one eye still dead
  const shut = jaw < .3, calm = !blood && shut, small = Math.hypot(p.m([1, 0])[0] - p.m([0, 0])[0], p.m([1, 0])[1] - p.m([0, 0])[1]) < .75
  const was = p.m, turned = ([x, y]) => { if (y > 17) y = 17 + (y - 17) * jaw; return was([x * (x < 0 ? .64 : 1.04) - 5 - 7 * Math.exp(-x * x / 170 - (y - 13) ** 2 / 420) - 2.4 * Math.exp(-x * x / 90 - (y - 3) ** 2 / 90), y]) }; p.m = turned
  mirror(p, s => { const near = s > 0, b = back * (near ? 8 : 3), a = [8, -19], tip = [32 + b, -52 + b * 1.3], e = [28, -7], q = (u, k) => two(u, [20, -26], k), L = [13, -42 + b * .4], Q = [38 + b * .5, -28 + b]
    const O = smooth([a, L, tip, Q, e], 6), skin = (k, c) => p.poly(O.map(v => q(v, k)), c, false); p.poly(O, near ? W[2] : W[1], false); skin(.24, R[1]); skin(.42, near ? R[3] : R[2]); if (near) skin(.62, R[4])          // light comes through the thin skin
    p.on = i => p.s.data[i + 1] > 2.6 * p.s.data[i + 2]          // the veins stay on the red of the skin
    const root = [19, -17]; for (const [u, k] of [[tip, .86], [L, .7], [Q, .7]]) p.line([root, two(two(root, u, .5), [20, -30], .15), two(root, u, k)], 1, near ? R[2] : R[1]); for (const k of [0, 6, 12]) p.line([[15 + k * .8, -25 - k * 1.5], [22 + k * .7, -28 - k * 1.5], [30 + k * .4, -24 - k * 1.3]], 1, near ? R[2] : R[1]); p.on = null
    p.line([a, L, tip], 1.6, W[4]); p.line([two(a, L, .5), L, two(L, tip, .7)], 1, near ? W[5] : W[4]); p.line([tip, Q, e], 1, W[3])
    if (!near) { p.poly([[Q[0] + 6, Q[1] - 13], [Q[0] - 1, Q[1] - 10], [Q[0] - 11, Q[1] - 4], [Q[0] - 2, Q[1] - 2], [Q[0] + 5, Q[1] + 3]], D[0], false); p.line([[Q[0] + 1, Q[1] - 11], [Q[0] - 11, Q[1] - 4], [Q[0], Q[1] - 1]], 1, W[4], false) } })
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
  if (half) {
    mirror(p, q => { p.poly([[9, 10], [20, 3], [27, 6], [24, 20], [17, 34], [11, 40], [13, 28], [15, 18]], R[1]); for (let k = 0; k < 5; k++) p.line([[22 - k * 2.4, 5 + k * 1.4], [20 - k * 1.5, 18 + k], [14 - k * .6, 33 + k]], 1.4, k % 2 ? R[2] : q > 0 ? R[4] : R[3]); p.line([[12, 9], [20, 3], [27, 5]], 2.4, B[3]); p.line([[12, 8], [20, 2], [26, 4]], 1, B[5]) })
    p.poly([[-15, 30], [-12, 28], [-9, 38], [-4, 43], [4, 43], [9, 38], [12, 28], [15, 30], [12, 43], [5, 51], [-5, 51], [-12, 43]], D[0]); p.poly([[-14, 31], [-12, 30], [-8.6, 39], [-4, 44.4], [4, 44.4], [8.6, 39], [12, 30], [14, 31], [11, 42], [4.6, 49], [-4.6, 49], [-11, 42]], B[3]); p.line([[-13.4, 31], [-9.6, 41], [-4, 46], [4, 46]], 1.4, B[5]); p.dot(-10, 40, B[6], 2, 2)
    mirror(p, () => { p.poly([[5.4, 44], [9, 41], [7.4, 33]], B[6], false); p.dot(3, 42, B[6], 1, 2) })
  }
  // the nose: a naked pad with two holes, and on it the leaf, a spear of skin with a light side and a dark one
  p.m = v => was([v[0] + 3, v[1] + .6]); p.poly([[-23, 3], [-19, -1.6], [-11, -2.6], [-3.6, 0], [-1.6, 5], [-6, 8.6], [-15, 9], [-22, 7.4]], W[4]); p.poly([[-22, 3], [-18.4, -1], [-12, -1.8], [-8, 1], [-10, 6], [-16, 7.6], [-21, 6.6]], W[5]); p.poly([[-21, 3.4], [-18, .4], [-15, .4], [-17, 5], [-20, 5.6]], W[6])
  p.poly([[-19.4, 2.4], [-16.6, 1.6], [-16, 4], [-17.6, 5.4]], R[0], false); p.poly([[-10.4, 1.8], [-6.6, 1.6], [-6.4, 4], [-9, 5.4]], R[0], false); p.line([[-14, 2], [-13.4, 8]], 1, W[2])
  p.m = v => was([v[0] + 5, v[1] + .6]); p.poly([[-18, 1], [-19, -5], [-14.6, -14], [-9.6, -22], [-7, -13], [-6, -4], [-8, 1]], W[1], false); p.poly([[-17, 1], [-17.8, -5], [-13.8, -13], [-9.8, -20], [-11.4, -9], [-12.4, 1]], W[6], false); p.poly([[-12.4, 1], [-11.4, -9], [-9.6, -18.6], [-8, -12], [-7, -4], [-8.8, 1]], W[4], false); p.line([[-12.6, 1], [-11.6, -8], [-9.8, -18]], 1, W[3]); p.line([[-15.4, -1], [-15, -6]], 1, W[5]); p.m = turned
  // spit: two threads between the jaws, they hang through
  if (jaw > .6) { p.line([[-7, 19], [-8.4, 28], [-8, 35]], 1, W[5]); p.line([[4, 12], [5, 22], [4.4, 29]], 1, W[4]) }
  // the eyes: black beads that stand out of their holes, one light in each, a sickle of white where they're turned away, the lids swollen and red. The brow is up at the nose: fear, not rage
  mirror(p, s => { if (half && s < 0) { p.poly([[-19, -5], [-13, -9], [-6, -4], [-8, 2], [-16, 2]].map(([x, y]) => [-x, y]), W[1]); p.line([[18, -3], [13, 0], [8, -2]], 1.6, D[0]); p.line([[18, -4], [13, -2], [8, -4]], 1, W[4]); return } const r = s > 0 ? .9 : .86, m = p.m; p.m = v => m([-v[0] * r + 13.5, v[1] * r - 5])
    p.poly([[-8.4, 2], [-6, -6], [1, -8.6], [7.4, -5], [8.4, 2], [4, 7.6], [-4, 7.6]], calm ? W[1] : R[2]); p.poly([[-7, 1.4], [-5, -5], [1, -7], [6, -4], [7, 1.6], [3, 6], [-3.6, 6]], R[0])
    p.poly([[-6, 1], [-4, -4.4], [1, -6], [5.4, -3], [6, 1.6], [2.4, 5], [-3, 5]], calm ? W[1] : W[6]); const a = -s * look[0], b = look[1]; p.poly([[a - 6, b + 1], [a - 4.2, b - 4], [a, b - 5.6], [a + 4.4, b - 3.8], [a + 6, b + .6], [a + 3.6, b + 4.8], [a - 3, b + 5]], D[0]); p.poly([[a - 3.4, b + 3.4], [a, b + 4.4], [a + 3.4, b + 3], [a, b + 3]], W[2]); p.dot(a + (small ? 2.4 : 1.6), b - 2.4, W[7], small ? 1 : 2, small ? 1 : 2); if (!small && (s > 0 || blood)) p.dot(a - 2, b + 2, W[5])
    p.line([[-6, 3], [-3, 5.6], [2, 5.6], [6, 2.6]], 1, calm || s < 0 && !blood ? R[1] : R[4]); p.line([[-10, 2], [-7, -5], [0, -9.2], [8, -10]], 2, W[3]); p.line([[-9, -3], [-5, -8], [1, -10.6]], 1, s < 0 ? W[5] : W[4]); p.line([[-10, -2], [-5, -10], [1, -13]], 1, W[1]); p.line([[-6, 7], [1, 8.6], [7, 6]], 1, calm ? W[3] : R[3])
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
// Its last hand lies on his fist: he's the only one who could help. live 0: it has long been wood, and its fingers have grown on
const holds = (p, live) => { const F = live ? [[[30, 109], [35, 112], [37, 120]], [[31, 109], [40, 111], [43, 118]], [[29, 110], [30, 115], [31, 122]]] : [[[30, 109], [35, 112], [37, 121], [35, 130]], [[31, 109], [41, 111], [44, 119], [43, 127]], [[29, 110], [29, 116], [31, 124], [28, 133]]], way = [[25, 90], [17, 100], [29, 109]]
  if (!live) { p.line(way, [7, 5], D[0]); wood(p, way, [6, 4.4], 97, {cracks: [[.2, .8, 0]], raw: .8}); F.forEach((q, i) => { p.line(q, [4.4, 2.6], D[0]); wood(p, q, [3.4, 1.2], 98 + i, {raw: 1}) }); return }
  p.line(way, [7.4, 5], D[0]); p.line(way, [5.4, 3.2], W[3]); p.line(way.map(([x, y]) => [x - 1, y - .8]), [2.6, 1.4], W[5]); p.line([[19, 101.4], [29, 110]], 1, R[3]); for (let k = 0; k < 6; k++) p.line([[24 - k * 1.2, 92 + k * 1.6], [22 - k * 1.2, 95 + k * 1.6]], 1, W[k % 2 ? 2 : 6])
  for (const q of F) { p.line(q, [4.6, 3.2], D[0]); p.line(q, [2.8, 1.8], W[4]); p.line(q.map(([x, y]) => [x - .5, y - .6]), 1, W[6]); const [a, b] = q[1], e = q[2]; p.dot(a - 1, b - 1, W[7], 2, 1); p.dot(e[0], e[1], D[0], 2, 3); p.dot(e[0], e[1] - 1, W[7], 1, 3) } p.blob(30, 109, 2.4, W[4]); p.dot(29, 107, W[6], 2, 1) }
// What hurts: a root is growing under its skin, from the hip to the throat. As in a neck that's strained: one band of light, one deep hollow beside it, no line round it, and where it's tightest it's palest
const under = (p, path, w) => { const at = (dx, dy) => path.map(([x, y]) => [x + dx, y + dy]); p.line(at(w[0] * .34, w[0] * .22), [w[0] + 2, w[1] + 1.4], W[2]); p.line(at(w[0] * .42, w[0] * .3), [w[0] * .7, w[1] * .5], W[1]); p.line(path, [w[0] + .6, w[1]], W[4]); p.line(at(-w[0] * .1, -w[0] * .08), [w[0] * .7, w[1] * .7], W[5]); p.line(at(-w[0] * .2, -w[0] * .16), [w[0] * .3, 1], W[6]) }
export function swallow({jaw = 1, look = [1.4, 1.8], front = 0} = {}) {
  if (front) { const p = new Brush(56, 140); holds(p, 1); return p.s } const p = new Brush(132, 196); shaft(p, 8)
  wing(p, [97, 9], [[117, 15], [116, 37], [106, 56]], [80, 68], [[[94.6, 55], [97, 49], [96, 44], [100, 34], [100, 44], [98.8, 49], [100.6, 54.6]]]); limb(p, [78, 74], [87, 50], [97, 9], [9, 4.4]); p.line([[96, 9], [93, 7.4], [90.6, 8.6]], [4, 2], W[0]); p.line([[95.6, 8.6], [93, 7], [91, 8.4]], [2.4, 1], W[2]); p.dot(93, 6, W[3], 2, 1)
  // its body leans out of the staff: below it is wood already, above it is fur
  p.poly([[40, 70], [58, 60], [80, 64], [92, 78], [93, 96], [86, 108], [70, 110], [52, 110], [38, 96]], W[1]); p.poly([[42, 71], [58, 62], [77, 66], [85, 78], [80, 92], [66, 101], [50, 102], [41, 92]], W[2]); p.poly([[60, 66], [74, 68], [80, 78], [76, 88], [66, 92], [58, 84]], W[3])
  for (let k = 0; k < 34; k++) { const x = 44 + 42 * rnd(k, 1), y = 64 + 38 * rnd(k, 2), l = 4 + 4 * rnd(k, 3); p.line([[x, y], [x + .6 + 1.4 * rnd(k, 4), y + l]], 1, k % 4 === 0 ? W[4] : k % 3 ? W[3] : W[1]) }
  // the trunk stands up out of his fist, thick, and spreads as roots over the belly and the side
  wood(p, [[60, 109], [73, 105], [84, 96], [91, 84]], [10, 1.6], 24, {twigs: [[.5, 4, 8, 3]], cracks: [[.2, .45, 0]], raw: .6, dark: 2}); wood(p, [[38, 114], [31, 102], [37, 90], [32, 76]], [10, 1.6], 22, {twigs: [[.5, -9, -8, 3.4]], cracks: [[.2, .45, 0]], raw: .6, dark: 2})
  wood(p, [[43, 121], [45, 110], [52, 103]], [26, 16], 21, {cracks: [[.02, .5, .4]], raw: .75}); wood(p, [[58, 104], [66, 97], [72, 92]], [15, 13], 25, {raw: .7, dark: 1})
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
  // the belly: bare, drawn tight. It's wood already where it leaves his fist, and the skin still closes round it like a sleeve
  p.poly([[30, 109], [29, 100], [35, 93], [46, 89], [53, 82], [61, 84], [64, 92], [69, 100], [71, 107], [62, 111], [52, 114], [42, 115]], D[0]); p.poly([[31, 108.4], [30.6, 100], [36, 94], [46, 90], [53, 83.6], [60, 85], [62.6, 92], [67.6, 100], [69.4, 106], [61, 109.6], [51, 112.6], [42, 113.6]], W[2]); p.poly([[32.6, 106], [32, 100], [37, 95], [46, 91.6], [54, 85.6], [59, 87], [61, 93], [65, 100], [66, 105], [58, 108], [50, 111], [42, 112]], W[3]); p.poly([[37, 106], [38, 97], [47, 93], [54, 87], [57, 92], [59, 101], [52, 107], [44, 111]], W[4])
  // side roots, thinner, only felt: the skin lifts over them
  for (const q of [[[50, 106], [56, 104], [62, 106]], [[52, 98], [58, 98.4], [62, 101]]]) { p.line(q.map(([x, y]) => [x + .6, y + 1.2]), [2.4, 1], W[2]); p.line(q, [2, 1], W[4]) } under(p, [[44, 101], [39, 101.6], [34, 105]], [3.6, 1.2]); under(p, [[45, 113], [48.4, 106], [43.6, 100], [50, 94.6], [53, 89]], [8.4, 8.4])
  // where it bends, the skin is nearly white; from there folds run out into the soft skin, and in it one sees the veins
  for (const [x, y] of [[42, 98.6], [47, 105], [50, 92.6]]) { p.dot(x - 1, y, W[7], 2, 1); p.dot(x - 1, y - 1, W[7], 1, 1) } for (const q of [[[40, 96.6], [36, 96], [33.6, 98]], [[41, 106], [37, 108], [35, 107]], [[56, 98], [59, 99.4], [63, 99]], [[55, 107], [59, 106.6]], [[57, 90], [60, 90.6]]]) p.line(q, 1, W[2]); for (const q of [[[38, 104], [35, 102], [34, 99.6]], [[55, 105], [59, 107], [61, 106.4]], [[57, 96.6], [60, 95], [61, 92]]]) p.line(q, 1, R[3])
  // at the collarbone it has just come through: the skin stands up round it, wet, and the first blood runs down along the ridge
  const burst = [[47, 90], [50, 85], [47.4, 79], [53, 81], [54, 75], [58, 80.6], [63.6, 77], [62, 84], [66, 88], [60, 90.6], [57, 96], [53.6, 91.6]], heart = [56, 86], in_ = k => burst.map(v => two(heart, v, k))
  p.poly(in_(1.1), D[0], false); p.poly(burst, R[3], false); p.poly(in_(.8), R[1], false); p.poly(in_(.6), R[0], false); for (const [i, j, c] of [[0, 1, 6], [1, 2, 7], [2, 3, 6], [3, 4, 7], [4, 5, 5], [5, 6, 6], [11, 0, 7], [10, 11, 6], [8, 9, 4]]) p.line([burst[i], burst[j]], 1, W[c], false); for (const i of [1, 3, 5, 7, 9, 11]) p.line([burst[i], two(heart, burst[i], .5)], 1, R[4], false)
  const root = [[54, 92], [57, 84], [55, 77], [60, 70], [58, 62]]; p.line(root, [9, 3.6], D[0]); wood(p, root, [7.4, 1.6], 64, {twigs: [[.36, 9, -3, 3, 1], [.6, -7, -4, 2.4], [.8, 5, -5, 2]], cracks: [[.05, .5, .1]], raw: 1}); p.line(root.slice(0, 4).map(([x, y]) => [x - 2, y]), [1.6, 1], D[6]); p.line([[56.6, 71], [57, 64]], 1, D[5]); p.dot(54, 83, W[7], 1, 2); p.dot(52, 78, W[7]); p.dot(57, 72, W[6])
  for (const [q, w] of [[[[53, 92], [52, 97], [54, 102]], 1.6], [[[59, 91], [60, 98]], 1]]) p.line(q, [w, 1], R[4]); p.dot(54, 102, R[5], 1, 4); p.dot(60, 98, R[5], 1, 3)
  const lip = (path, w, seed) => { p.line(path.map(([x, y]) => [x + (path[0][0] < 75 ? 1.4 : -1.4), y + .6]), [w[0] + 1, w[1] + 1], R[0]); wood(p, path, w, seed, {raw: .6, dark: 2}) }
  lip([[64, 97], [65, 91], [66, 86], [66, 80], [68.6, 76]], [5, 1.2], 61); lip([[93, 95], [89, 91], [85.4, 86], [85, 80], [81.6, 76.4]], [6, 1.2], 62); lip([[68, 101], [71, 95.6], [71.4, 91.6], [74.6, 89]], [4.4, 1.2], 63)
  wood(p, [[76, 92], [83, 97], [89.4, 92], [91.4, 84], [93, 76], [88.6, 61]], [12, 1.6], 37, {cracks: [[.14, .44, -.1]], raw: 1, tip: .42}); p.line([[91, 86], [92.8, 78], [91.4, 70]], 2, R[4]); p.line([[92.6, 82], [92.4, 74]], 1, R[5]); p.dot(91, 69, R[5], 1, 3)
  for (const [x, y, n] of [[73, 97, 11], [79, 98, 7], [68, 95, 6]]) { p.dot(x, y, R[4], 1, n); p.dot(x, y + n, R[5], 1, 2) }
  return p.s
}
// It begins: the claw has struck. It goes in at the side and comes out at the breast, the second one is already at its other side, and it fights with everything it has
const B = ramp("08070a 17131b 2b2531 453d4e 6f6679 a79eb2 ddd6e4")
export function struck({jaw = 1, look = [1.6, 1.4]} = {}) {
  const p = new Brush(132, 196); shaft(p, 6)
  wing(p, [89, 9], [[109, 13], [109, 35], [98, 52]], [74, 58], [[[88, 51], [90, 42], [93, 33], [93, 42], [94.6, 50]]]); limb(p, [66, 60], [79, 42], [89, 9], [8, 4]); p.line([[88, 9], [85, 7.4], [82.6, 8.6]], [4, 2], W[0]); p.line([[87.6, 8.6], [85, 7], [83, 8.4]], [2.4, 1], W[2]); p.dot(85, 6, W[3], 2, 1)
  // the body rears up from the claws of the staff, away from what has it
  p.poly([[34, 50], [46, 44], [64, 48], [74, 60], [74, 74], [64, 82], [50, 78], [38, 68]], W[0]); p.poly([[35, 51], [46, 45], [63, 49], [72, 61], [72, 73], [63, 80], [51, 76], [39, 67]], W[2]); p.poly([[44, 56], [54, 53], [64, 58], [67, 68], [61, 75], [50, 71]], W[3])
  for (let k = 0; k < 60; k++) { const x = 40 + 30 * rnd(k, 1), y = 50 + 24 * rnd(k, 2); p.line([[x, y], [x + 1 + rnd(k, 4), y + 3 + 3 * rnd(k, 3)]], 1, W[k % 5 === 0 ? 5 : k % 3 ? 4 : 1]) }
  // the second one has only reached its flank, and it pushes it away with its other arm
  wood(p, [[44, 102], [33, 90], [27, 78], [18, 71], [21, 60], [34, 57]], [8, 1.2], 41, {twigs: [[.5, -8, 1, 2.6]], cracks: [[.1, .4, 0]], raw: 1, tip: .3})
  limb(p, [38, 54], [16, 44], [22, 64], [7, 4]); p.blob(22, 65, 2.2, W[4]); for (const [x, y] of [[17, 65], [19, 69], [25, 69]]) p.line([[22, 65], [x, y]], 1.4, W[5])
  // the great one: out of the neck of the staff, round it, and in
  wood(p, [[40, 100], [54, 95], [66, 82], [82, 80], [92, 66], [84, 58], [68, 63]], [12, 4.4], 37, {cracks: [[.1, .34, -.1]], raw: 1, twigs: [[.6, 9, 3, 3.4]]})
  for (const q of [[[66, 52], [71, 55], [79, 50], [86, 53], [78, 54], [71, 60]], [[70, 60], [77, 60], [84, 65], [76, 64], [70, 65]]]) { p.poly(q.map(([x, y]) => [x + .4, y + 1.4]), D[0], false); p.poly(q, R[2], false); p.line(q.slice(0, 4), 1, W[4], false); p.line([q[1], q[2]], 1, R[4], false) } p.poly([[65, 56], [70, 57], [69, 61], [72, 63], [69, 66], [71, 70], [65, 69]], R[1], false); p.line([[69, 57], [68, 61], [70, 63], [68, 66], [69, 70]], 1, R[4], false); p.dot(71, 70, R[4], 1, 6); p.dot(71, 76, R[5])
  for (const [q, l] of [[[[60, 78], [65, 77], [69, 73]], 1.8], [[[56, 81.6], [62, 81.6], [66, 79]], .8], [[[63, 73.4], [66, 72], [67.4, 69.6]], .4]]) { p.line(q, 3.4, D[0]); p.line(q, 1.8, EMBER(l - .4)); p.dot(q[1][0] - 1, q[1][1], EMBER(l + 1.6), 3, 1); p.line(q.map(([x, y]) => [x, y + 2.4]), 1, B[4]) }          // the stone, seen between its ribs
  const hole = [[52, 60], [57, 57], [59, 61], [64, 62], [63, 67], [65, 71], [61, 74], [59, 79], [55, 77], [50, 79], [50, 73], [47, 69], [51, 65]], mid = [56, 69], in_ = k => hole.map(v => two(mid, v, k)); p.poly(in_(1.1), D[0], false); p.poly(hole, R[2], false); p.poly(in_(.74), R[0], false); p.poly(in_(.5), D[0], false); for (const [i, j] of [[0, 3], [4, 6], [11, 12]]) p.line(hole.slice(i, j + 1), 1.4, W[5], false); p.line(hole.slice(6, 11), 1, R[4], false)
  // and there it comes out, wet to the point
  wood(p, [[59, 66], [55, 69], [49, 74], [46, 84]], [7.4, 1.2], 38, {raw: .6, tip: .8}); p.line([[57, 68], [52, 72.4], [48.6, 78]], 2, R[4]); p.line([[56, 69], [51.4, 74]], 1, R[5]); p.dot(46, 85, R[4], 1, 5); p.dot(46, 90, R[5], 1, 2); p.dot(55, 78, R[4], 2, 6); p.dot(55, 84, R[5], 2, 2)
  p.at(38, 38, -10, .76); face(p, {jaw, back: .9, look, blood: false}); p.straight()
  return p.s
}
// What's below his fist: out of the root that came from the grip a shaft has grown, thicker with every picture
const shaft = (p, w) => wood(p, [[40, 130], [40, 143], [45, 157], [40, 174], [39, 194]], [w, w * .3], 96, {twigs: w > 8 ? [[.3, 8, -5, 3, 1], [.56, -8, 3, 2.6]] : [[.3, 5, -4, 2.4]], cracks: [[.06, .3, .2], [.46, .74, -.1]]})
// The crystal: straight edges, planes that each take the light in their own way, and cracks that run right through them. In it two sparks, one on each side of the great crack: two souls
const gem = (p, x, y) => { const at = q => q.map(([a, b]) => [x + a, y + b]), shard = (P, T, ls) => { p.poly(at(P.map(([a, b]) => [a * 1.14, b * 1.08])), D[0], false); const n = P.length, m = T.length; P.forEach((v, i) => p.poly(at([v, P[(i + 1) % n], T[(i + 1) % m], T[i % m]]), EMBER(ls[i]), false)); p.poly(at(T), EMBER(ls[n]), false) }
  // two smaller ones lean out behind it, then the great one: long, with a point above and one below, its planes from a bright one at our left to a nearly black one at the right
  shard([[-9, -15], [-4, -9], [-4, 4], [-10, 8], [-13, -4]], [[-9, -9], [-6, -6], [-6, 2], [-9, 4], [-10, -4]], [.4, -1, -2, -1, .4, .2]); shard([[11, -12], [14, -3], [11, 9], [5, 6], [5, -6]], [[10, -7], [11, -2], [10, 4], [7, 3], [7, -4]], [-.4, -2, -2, -2, -1, -1.2])
  const P = [[1, -20], [8, -9], [8.6, 3], [2, 18], [-6, 8], [-8, -6]], T = [[0, -11], [3.6, -6], [4, 2], [1, 8], [-3.6, 4], [-4, -5]]; shard(P, T, [.4, -1, -2, -1.4, .3, 1, .2]); p.poly(at([T[5], T[0], [-.6, -2], [-2, 1]]), EMBER(1), false)
  p.line(at([P[5], P[0]]), 1, EMBER(2), false); p.line(at([T[5], T[0], T[1]]), 1, EMBER(2), false); p.dot(x + 1, y - 19, EMBER(4), 1, 2); p.dot(x - 7, y - 6, EMBER(4), 1, 2)
  // the great crack from edge to edge, and what branches off it; deep in it the fire is white hot, but only here and there
  for (const [q, w] of [[[[7, -11], [3, -7], [4, -3], [-1, 0], [0, 4], [-4, 7], [-3, 11]], 1.6], [[[4, -3], [8, -1]], 1], [[[-1, 0], [-5, -2], [-8, -1]], 1], [[[0, 4], [5, 7]], 1], [[[-1, -15], [1, -11], [-1, -8]], 1]]) p.line(at(q), w, D[0], false); for (const [a, b] of [[4, -6], [0, -1], [-3, 6], [-6, -3]]) p.dot(x + a, y + b, EMBER(2.4))
  // two sparks, one on each side of the crack
  for (const [a, b] of [[-3, -5], [3, 3]]) { p.dot(x + a - 1, y + b, EMBER(2.4), 3, 1); p.dot(x + a, y + b - 1, EMBER(2.4), 1, 3); p.dot(x + a, y + b, EMBER(4)) } }
// The other one, the bat of his ring: long since wood. One only finds it at the second look: ears laid back along the trunk, the eyes sunk in, the leaf of its nose, and its mouth a knothole, as open as when it stopped screaming
const second = (p, x, y) => { p.at(x, y, 10, 1); p.poly([[-9, -6], [-13, -21], [-6, -12], [0, -10], [6, -12], [12, -20], [10, -5], [8, 5], [5, 16], [0, 19], [-5, 16], [-8, 6]], D[0]); p.poly([[-8, -6], [-11.4, -18], [-5, -10], [0, -8.6], [5, -10], [10.4, -17], [8.8, -5], [7, 5], [4, 14.6], [0, 17], [-4, 14.6], [-7, 5]], D[2])
  p.poly([[-8, -6], [-11.4, -18], [-7, -11], [-6, -6]], D[3]); p.poly([[-9, -10], [-10.6, -16], [-7, -10], [-7, -7]], D[0]); p.poly([[7.6, -9], [9.8, -15], [8.4, -7]], D[0]); p.line([[-8, -6], [-11.4, -18], [-6, -11], [0, -9]], 1, D[5]); p.line([[5, -10.4], [10.4, -17]], 1, D[4])
  p.poly([[-7, -5], [-2, -8], [-1.6, 0], [-4, 4], [-6.6, 3]], D[4]); p.poly([[2, -8], [6, -6], [6.4, 2], [3, 3]], D[3])
  // where its eyes were: sunk in, a fold of bark above each
  for (const o of [-1, 1]) { p.poly([[o * 1.8, -3.6], [o * 4.4, -5], [o * 7.2, -4], [o * 6.8, -1], [o * 4, .4], [o * 2, -1]], D[1]); p.line([[o * 1.8, -1.6], [o * 4, .4], [o * 6.8, -1.2]], 1.4, D[0]); p.line([[o * 2, -4.6], [o * 4.4, -6], [o * 7, -5]], 1, D[o < 0 ? 6 : 5]) }
  p.poly([[0, -8], [1.8, -1], [0, 2.4], [-1.8, -1]], D[4]); p.line([[-.4, -7], [-1.2, -1]], 1, D[6]); p.dot(-2, 2, D[0]); p.dot(1, 2, D[0])
  // the knothole: pulled crooked, two fangs that are wood as well, and the bark is growing across it to shut it. Deep down there's a last ember
  p.poly([[-4.8, 5], [-1, 3.4], [4, 4.4], [5, 9], [3, 14.6], [-.6, 16], [-3.4, 12.6]], D[3]); p.poly([[-3.8, 6], [-.6, 4.6], [3, 5.6], [3.8, 9], [2.2, 13.4], [-.2, 14.4], [-2.4, 11.6]], D[0]); p.line([[-3.6, 11.6], [-4.8, 5.6], [-1, 3.6]], 1, D[5]); p.line([[-2.4, 5.8], [-1.8, 9]], 1, D[6]); p.line([[2.2, 5.8], [1.8, 7.6]], 1, D[5]); p.dot(1, 10, EMBER(-.8), 1, 2)
  p.line([[-4, 9.6], [-1, 10.6], [2, 13.4]], 1.2, D[4]); p.line([[4.6, 6.6], [2.4, 9.6]], 1, D[3]); p.straight() }
// After: it is the staff now. The bark has grown over half its face and round its neck, its mouth doesn't shut any more, and its eye still moves
export function grown({jaw = .42, look = [.4, 1.2], front = 0} = {}) {
  if (front) { const p = new Brush(56, 140); holds(p, 0); return p.s }          // its hand is still on his fist, only it's wood now
  const p = new Brush(96, 196)
  const branch = (path, w, seed, o) => { const lies = w[0] > 8 ? path.slice(2) : path; p.line(lies.map(([x, y]) => [x - .6, y + 1.4]), [w[0] * .8 + 1.4, w[1] + 1.2], R[1]); p.line(lies.map(([x, y]) => [x - .8, y + .8]), [w[0] * .8 + .6, w[1] + .8], R[3]); wood(p, path, w, seed, o) }
  p.poly([[44, 48], [58, 44], [64, 58], [60, 70], [48, 66], [42, 58]], W[1]); for (let k = 0; k < 14; k++) { const x = 46 + 13 * rnd(k, 1), y = 48 + 15 * rnd(k, 2); p.line([[x, y], [x + 1.4, y + 4]], 1, W[k % 4 ? 2 : 4]) }
  p.at(36, 42, -10, .82); face(p, {jaw, look, back: .8}); p.straight()
  branch([[64, 78], [56, 69], [46, 70], [36, 67]], [7, 1.6], 71, {dark: 1, twigs: [[.5, -3, 6, 2.4]]}); branch([[63, 52], [54, 46], [46, 50], [40, 47]], [6, 1.4], 72, {})
  branch([[54, 102], [62, 88], [66, 74], [60, 60], [64, 46], [58, 32], [62, 18], [57, 5]], [12, 2.4], 73, {twigs: [[.5, 13, -8, 4.4, 1], [.62, -13, -3, 3.6], [.76, -10, -8, 3], [.36, 7, -3, 3]], cracks: [[.05, .16, .1], [.44, .62, -.1], [.7, .84, .1]]})
  branch([[32, 104], [24, 92], [18, 80], [23, 68], [19, 58], [24, 50]], [9, 1.6], 74, {twigs: [[.56, 10, 0, 3]], cracks: [[.1, .5, 0]]})
  for (const [x, y, n] of [[40, 49, 5], [58, 24, 4]]) { p.dot(x, y, R[4], 1, n); p.dot(x, y + n, R[5], 1, 2) }
  // the shaft has grown with it, down to the floor, and in the grip there's silver
  shaft(p, 10)
  for (const [x, y, w] of [[42, 107, 10], [42, 112, 9]]) { p.line([[x - w, y - 1.4], [x, y + 1], [x + w, y - 1.4]], 3.6, D[0]); p.line([[x - w + 1, y - 1.4], [x, y + 1], [x + w - 1, y - 1.4]], 2, H[3]); p.line([[x - w + 1, y - 2], [x - 2, y + .2]], 1, H[5]); p.dot(x - w + 3, y - 1, H[6], 2, 1); }
  gem(p, 37, 87)
  // where its breastbone was sits the stone, and the broken ribs of both sides hold it, as claws hold a stone in a ring
  for (const [y, l, r] of [[79, 30, 46], [87.4, 28.4, 44.6], [96, 31.4, 42]]) for (const q of [[[21, y - 5], [23, y], [l, y + 1.4]], [[53, y - 5], [51, y], [r, y + 1.4]]]) { p.line(q, [4.6, 2.6], D[0]); p.line(q, [2.8, 1.2], B[3]); p.line(q.map(([u, v]) => [u, v - .8]), [1.2, 1], B[5]); p.dot(q[2][0] - (q[2][0] > 37 ? 0 : 1), y + .6, B[6], 2, 1) }
  second(p, 62, 80)
  return p.s
}
// ---- He has shot it. Its pieces lock into each other on the barrel like a puzzle: bones black with an edge of silver, sinews pulled tight across the joints, blood runs in between as the glue. And it wakes
const bone = (p, a, b, w = 4, k = 1.5) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], n = [-u[1], u[0]], ends = q => [-1, 1].map(o => [q[0] + n[0] * o * w * .42, q[1] + n[1] * o * w * .42]), up = n[0] * -.6 + n[1] * -.8 > 0 ? 1 : -1
  p.line([a, b], w + 2, D[0], false); for (const q of [a, b]) for (const e of ends(q)) p.blob(...e, w * k * .36 + 1, D[0]); p.line([a, b], w, B[2], false); for (const q of [a, b]) for (const e of ends(q)) { p.blob(...e, w * k * .36, B[3]) }
  const o = w * .3 * up; p.line([[a[0] + n[0] * o, a[1] + n[1] * o], [b[0] + n[0] * o, b[1] + n[1] * o]], Math.max(1, w * .3), B[5], false); p.line([[a[0] - n[0] * o, a[1] - n[1] * o], [b[0] - n[0] * o, b[1] - n[1] * o]], 1, B[1], false); for (const q of [a, b]) { const e = ends(q)[up > 0 ? 1 : 0]; p.dot(e[0] - 1, e[1] - 1, B[6]) } }
const sinew = (p, a, b, n = 2) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, v = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 2; p.line([[a[0] + v[0] * o * 1.5, a[1] + v[1] * o * 1.5], [(a[0] + b[0]) / 2 + v[0] * o * .4, (a[1] + b[1]) / 2 + v[1] * o * .4], [b[0] + v[0] * o * 1.5, b[1] + v[1] * o * 1.5]], 1, i % 2 ? R[3] : R[5]) } }
const rib = (p, path, w = 3) => { p.line(path, [w + 2, w + 1], D[0]); p.line(path, [w, w * .6], B[2]); p.line(path.map(([x, y]) => [x - .3, y - w * .3]), [w * .4, 1], B[5]); p.dot(path[0][0] - 1, path[0][1] - 1, B[6], 2, 1) }
const trail = (p, [x, y], [dx, dy], n = 4) => { for (let i = 1; i <= n; i++) { const u = x + dx * i + 1.4 * rnd(i, x), v = y + dy * i + 1.4 * rnd(i, y, 3); p.dot(u, v, R[i < 3 ? 5 : 4], i < 3 ? 2 : 1, i < 2 ? 2 : 1) } }
export function wakes({front = 0} = {}) {
  const p = new Brush(112, 192)
  if (!front) {
    // one wing is still bones and sinew: long thin fingers out of one knuckle, that's how one knows a wing. Skin has only begun to grow, from the knuckle out
    const K = [87, 28], F = [[[96, 19], [107, 19]], [[100, 31], [109, 47]], [[95, 42], [104, 64]], [[84, 44], [88, 66]]]; p.poly([K, two(K, F[0][0], .9), two(K, F[1][0], .55), two(K, F[1][0], 1.1), two(K, F[2][0], .6), two(K, F[2][0], 1.1), two(K, F[3][0], .7)], R[1], false); p.poly([K, two(K, F[0][0], .6), two(K, F[1][0], .4), two(K, F[1][0], .8), two(K, F[2][0], .4), two(K, F[2][0], .7)], R[3], false)
    for (const [m, t] of F) { p.line([K, m, t], [3.6, 2.2], D[0], false); p.line([K, m, t], [2.2, 1], B[4], false); p.line([K, m].map(([x, y]) => [x - .6, y - .4]), 1, B[5], false); p.blob(m[0], m[1], 1.9, D[0]); p.blob(m[0], m[1], 1.2, B[5]) }
    bone(p, [58, 74], [73, 60], 4.6, 1.7); bone(p, [74, 57], [86, 30], 3.8, 1.6); sinew(p, [66, 62], [78, 46], 3); sinew(p, [56, 68], [68, 60]); p.line([K, [83, 24], [80, 27]], [3.6, 2], D[0]); p.line([K, [83, 24], [80, 27]], [2, 1], B[6])
    p.poly([[31, 72], [20, 76], [14, 85], [15, 95], [23, 107], [27, 98], [33, 92]], R[0]); p.poly([[30, 75], [20, 79], [17, 88], [24, 98], [29, 88]], R[1])
    // its back: vertebrae laid along the barrel, a thorn on each
    for (let i = 0; i < 9; i++) { const t = i / 8, x = 56 - 26 * t, y = 112 - 46 * t; p.poly([[x - 6, y - 2], [x + 5, y - 7], [x + 8, y - 1], [x - 2, y + 4]], D[0], false); p.poly([[x - 4, y - 2], [x + 4, y - 5.6], [x + 6, y - 1.4], [x - 2, y + 2.4]], B[i % 2 ? 2 : 3], false); p.line([[x + 4, y - 4], [x + 11, y - 3]], [2.6, 1], D[0], false); p.line([[x + 4, y - 4], [x + 10, y - 3.4]], [1.8, 1], B[4], false); p.dot(x + 5, y - 5, B[6], 2, 1); p.line([[x - 3, y + 3], [x + 5, y - .6]], 1, R[4], false) }
    // two ribs still stand open, and its arm goes round behind the barrel: that way one sees that the gun goes through it
    rib(p, [[44, 66], [27, 60], [15, 56], [10, 47]], 2.8); rib(p, [[44, 76], [26, 72], [12, 66], [7, 57]], 3.2)
    p.line([[42, 78], [24, 79], [13, 86]], [8, 5], D[0]); p.blob(13, 86, 3.4, D[0]); p.line([[42, 78], [24, 79], [13, 86]], [6, 3.4], W[2]); p.blob(13, 86, 2.4, W[3]); p.line([[30, 76.6], [23, 77], [12, 84]], [2, 1], W[4]); p.dot(11, 84, W[5], 2, 2); for (let k = 0; k < 8; k++) { const x = 30 - k * 1.9, y = 77 + k * .9; p.line([[x, y], [x + 1, y + 3 + rnd(k, 9)]], 1, W[k % 3 ? 1 : 4]) }
    // the grip has begun to grow: a root of black bark, not yet at the floor
    wood(p, [[50, 152], [46, 159], [48, 165], [45, 171]], [8, 1.2], 91, {twigs: [[.4, 5, 3, 1.8]], cracks: [[.05, .7, 0]], raw: 1})
    return p.s
  }
  // the breast: on our right already fur and skin, on the left the cage is open. The lower ribs are locked round the barrel, the upper ones are still closing
  const hide = [[40, 60], [52, 62], [63, 72], [67, 86], [62, 99], [51, 105], [44, 103], [48, 96], [43, 92], [47, 86], [42, 80], [46, 74], [40, 69]]
  p.poly(hide.map(([x, y]) => [x + (x > 46 ? 1 : -1), y + .6]), D[0], false); p.poly(hide, W[2], false); p.poly([[48, 66], [57, 70], [62, 82], [58, 94], [51, 99], [52, 88], [48, 78]], W[3]); for (let k = 0; k < 40; k++) { const x = 47 + 17 * rnd(k, 1), y = 65 + 32 * rnd(k, 2); p.line([[x, y], [x + 1.4, y + 3 + 2 * rnd(k, 3)]], 1, W[k % 5 === 0 ? 5 : k % 3 ? 4 : 1]) }
  p.line([[40, 69], [46, 74], [42, 80], [47, 86], [43, 92], [48, 96], [44, 103]], 2.4, R[1], false); p.line([[41, 69], [47, 74], [43, 80], [48, 86], [44, 92], [49, 96]], 1, R[3], false); for (const [a, b] of [[[42, 80], [37, 78]], [[43, 92], [39, 90]], [[40, 69], [36, 68]]]) p.line([a, b], [2, 1], R[3], false)
  rib(p, [[49, 100], [38, 104], [31, 99], [33, 93]], 3.4); rib(p, [[47, 92], [33, 96], [25, 90], [29, 83]], 3.6); rib(p, [[45, 84], [29, 87], [20, 80], [25, 73]], 3.6);
  for (const [x, y, n] of [[33, 93, 5], [29, 84, 4], [47, 87, 9], [40, 104, 6]]) { p.dot(x, y, R[4], 1, n); p.dot(x, y + n, R[5], 1, 2) }
  // every piece has found its place but one: the breastbone, he shot that out. The ribs of both sides end in the air, broken, and one looks through between them into the room
  const G = [[50, 73], [54, 70], [58, 73], [62, 72], [63, 78], [66, 81], [64, 86], [64.6, 91], [60, 93], [56, 97], [52, 94], [49, 90], [50, 84], [47.6, 79]], mid = [57, 83], small = k => G.map(v => two(v, mid, k))
  p.poly(small(-.2), D[0], false); p.poly(small(-.1), W[4], false); p.poly(small(0), R[3], false); p.poly(small(.14), R[0], false)
  for (const [y, l, r] of [[76, 53, 60.6], [81.6, 52.4, 61.6], [87.4, 53, 60], [92, 54, 58.6]]) for (const [q, o] of [[[[46, y - 1], [l, y]], 1], [[[67, y - 2], [r, y + .6]], -1]]) { p.line(q, [4.4, 3.4], D[0], false); p.line(q, [2.6, 2], B[4], false); p.line(q.map(([u, v]) => [u, v - .8]), 1, B[6], false); p.dot(q[1][0] + o, y - .6, R[5], 1, 2) }
  p.poly([[54.8, 75], [58.6, 74.6], [59, 79.4], [60, 81.6], [58.6, 84], [59, 89.6], [57, 92], [55.4, 90], [54.8, 85], [54, 82], [55, 79]], NONE, false)
  p.dot(56, 95, R[4], 2, 6); p.dot(56, 101, R[5], 2, 3); p.dot(61, 94, R[4], 1, 5); p.dot(51, 95, R[4], 1, 4)
  // its other arm is whole again and digs its claws into the gun
  p.line([[13, 86], [14, 96], [23, 108]], [5.4, 4.4], D[0]); p.line([[13, 86], [14, 96], [23, 108]], [3.6, 2.8], W[2]); p.line([[11.6, 87], [12.8, 97], [21.6, 108]], 1, W[5])
  p.blob(24, 109, 2.6, W[4]); for (const [m, t] of [[[28, 106], [33, 110]], [[29, 110], [32, 115]], [[25, 114], [26, 119]]]) { p.line([[24, 109], m, t], [3.6, 2], D[0]); p.line([[24, 109], m, t], [2.2, 1], W[4]); p.dot(t[0], t[1], W[7], 1, 2) }
  // the neck: bare muscle, strand beside strand
  p.poly([[36, 50], [54, 50], [56, 66], [44, 68], [38, 62]], R[1], false); for (let i = 0; i < 6; i++) p.line([[38 + 3 * i, 50], [40 + 2.6 * i, 60], [42 + 2.4 * i, 67]], 1.6, i % 3 === 0 ? R[4] : i % 3 === 1 ? R[2] : R[5])
  p.at(38, 40, -10, .74); face(p, {jaw: .62, back: .5, look: [1.4, .8], blood: 0, half: 1}); p.straight()
  // what's still on its way comes up from the floor on one bent path. The puddle stands in cones, every point aims at the gun, and each thread has a bone at its upper end
  const up = (x, y) => { p.dot(x - 1, y - 1, D[0], 4, 5); p.dot(x, y, R[4], 2, 2); p.dot(x, y, R[5], 1, 1); p.dot(x, y + 2, R[3], 1, 2); p.dot(x, y + 4, R[2], 1, 2) }
  p.poly([[25, 187], [28, 184], [34, 182.6], [41, 182.6], [46, 184], [48, 186.6], [45, 188.6], [37, 189.6], [29, 189]], D[0], false); p.poly([[27, 187], [30, 184.6], [36, 183.6], [42, 184], [46, 186.4], [43, 188], [36, 188.8], [30, 188]], R[1], false); p.line([[30, 188], [36, 188.6], [42, 188]], 1, R[3], false); p.dot(44, 186, R[4], 2, 1)
  for (const [x, w, h, l] of [[31, 2.6, 7, 0], [43, 3, 9, -3], [37, 4.4, 15, -4]]) { p.poly([[x - w - 1.4, 187], [x - w * .4 - .8, 185 - h * .35], [x + l - .6, 185 - h], [x + l + 1, 185 - h], [x + w * .5 + .6, 185 - h * .35], [x + w + 1.4, 187]], D[0], false); p.poly([[x - w, 187], [x - w * .3, 185 - h * .35], [x + l, 186 - h], [x + w * .36, 185 - h * .35], [x + w, 187]], R[2], false); p.line([[x - w * .5, 186], [x - w * .1, 184 - h * .35], [x + l, 187 - h]], 1, R[4], false) }
  // threads of blood still tie every piece to the puddle: thick below, thin above
  for (const [q, w] of [[[[33, 173], [31, 167], [26, 163], [20, 157]], 3], [[[33, 173], [30, 163], [22, 152], [15, 141]], 2]]) { p.line(q, [w + 2, 2.8], D[0], false); p.line(q, [w, 1], R[2], false); p.line(q.map(([x, y]) => [x - .7, y]), [w * .5, 1], R[4], false) }
  // the shank with its foot: turned the right way already, a finger's breadth below the knee
  bone(p, [11, 146], [18, 154], 4, 1.6); for (const q of [[[18, 154], [23, 154], [26, 157]], [[19, 155], [22, 158], [23, 161]], [[18, 156], [18, 160], [16, 163]]]) { p.line(q, [3.4, 2.4], D[0], false); p.line(q, [1.8, 1], B[4], false); const e = q[2]; p.dot(e[0], e[1], B[6], 1, 2) } sinew(p, [9, 141], [11, 146])
  // the thigh is broken in two. Its teeth fit into each other, one hand's breadth of nothing between them, and a sinew has hold of both
  p.line([[23, 119], [17, 124]], 6, D[0]); p.line([[23, 119], [27, 118]], 5.4, D[0]); p.blob(28, 117, 3.6, D[0]); p.line([[23, 119], [17, 124]], 4, B[2]); p.line([[22, 119], [27, 118]], 3.4, B[3]); p.blob(28, 117, 2.6, B[4]); p.dot(27, 115, B[6], 2, 1); p.blob(22, 120, 2.6, B[3]); p.line([[21, 118.6], [16, 123]], 1.2, B[5])
  for (const [x, y] of [[13, 125], [16, 129]]) { p.line([[17, 124], [x, y]], [3.4, 1.6], D[0], false); p.line([[17, 124], [x, y]], [2.4, 1], B[4], false) }
  p.line([[11, 131], [9, 140]], 5.4, D[0]); p.blob(9, 141, 3.6, D[0]); p.line([[11, 131], [9, 140]], 3.4, B[2]); p.blob(8, 141, 2.2, B[4]); p.blob(11, 141, 1.8, B[3]); p.line([[9.6, 131], [7.6, 139]], 1, B[5])
  for (const [x, y] of [[9, 126.6], [12.4, 129], [14.6, 130.4]]) { p.line([[11, 132], [x, y]], [3.2, 1.6], D[0], false); p.line([[11, 132], [x, y]], [2.2, 1], B[4], false) }
  sinew(p, [20, 124], [13, 134]); p.dot(26, 115, R[5], 2, 2)
  for (const [x, y] of [[21, 143], [28, 148], [4, 149]]) up(x, y)
  sinew(p, [30, 104], [25, 112])
  return p.s
}
