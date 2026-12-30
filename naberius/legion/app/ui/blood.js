// What the bottle (jug.js) and the bat (carcass.js) are drawn with: a picture of dots, bodies with a light on them, and what floats in blood or falls out of it.
// The same x and y always give the same dot: nothing here is left to chance, so nothing shimmers.
import {smooth} from "./paint.js"
export const rnd = (x, y) => { let h = Math.imul(x + 64 | 0, 374761393) + Math.imul(y + 64 | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) & 1023) / 1023 }
export const soft = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return (rnd(a, b) * (1 - s) + rnd(a + 1, b) * s) * (1 - t) + (rnd(a, b + 1) * (1 - s) + rnd(a + 1, b + 1) * s) * t }
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const lerp = (a, b, k) => a + (b - a) * k
export const pick = (ramp, v) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(v)))]
export const curve = way => { const p = smooth(way, 8, false), n = p.length - 1; return k => { const f = clamp(k) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i, a = p[i], b = p[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), (b[0] - a[0]) / l, (b[1] - a[1]) / l] } }
export const shapeOf = pts => (x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c } return c }
export const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k / 4 }
export const capsule = ([ax, ay, ar, bx, by, br]) => { const dx = bx - ax, dy = by - ay, q = dx * dx + dy * dy || 1; return (x, y) => { const k = clamp(((x - ax) * dx + (y - ay) * dy) / q); return lerp(ar, br, k) - Math.hypot(x - ax - dx * k, y - ay - dy * k) } }
export const flesh = (list, soft_ = 6, deep = 13) => { const c = list.map(capsule), f = (x, y) => c.reduce((m, g) => smax(m, g(x, y), soft_), -99); return {f, H: (x, y) => { const v = f(x, y); return v <= 0 ? v * .6 : Math.sqrt(1 - (1 - Math.min(v / deep, 1)) ** 2) * deep } } }
export const lights = (H, x, y, k = 1) => { const dx = (H(x + 1, y) - H(x - 1, y)) / 2 * k, dy = (H(x, y + 1) - H(x, y - 1)) / 2 * k; return (dx * .4 + dy * .76 + .5) / Math.hypot(dx, dy, 1) }          // -1 to 1
export const tone = (ramp, v, x, y) => pick(ramp, v + (rnd(x, y) - .5) * .34)
export function part(p, box, is, col, seam = "060408") { const [x0, y0, x1, y1] = box, l = []; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { if (is(x, y)) l.push([x, y, col(x, y)]); else if (seam && p.at(x, y) && (is(x + 1, y) || is(x - 1, y) || is(x, y + 1) || is(x, y - 1))) l.push([x, y, seam]) } for (const q of l) p.set(...q) }
export const bump = (d, w) => Math.exp(-((d / w) ** 2))
export const away = (x, y, [a, b], [c, d]) => { const dx = c - a, dy = d - b, k = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy)); return [Math.hypot(x - a - dx * k, y - b - dy * k), k] }
export const heavy = (p, l) => { for (const [x, y, r, dx, dy] of l) { const n = Math.hypot(dx, dy) || 1; for (let i = 0; i <= r * 3; i++) { const q = r * (1 - i / (r * 3 + 1)) ** .8; for (let b = -Math.ceil(q); b <= q; b++) for (let a = -Math.ceil(q); a <= q; a++) if (Math.hypot(a, b) <= q) { const X = x - dx / n * i + a, Y = y - dy / n * i + b; if (i === 0 || !["b52033", "dc3a46", "e08a96"].includes(p.at(Math.round(X), Math.round(Y)))) p.set(X, Y, a + b < -q * .7 && i < r ? "e08a96" : a + b < 0 ? "b52033" : "640d19") } } } }
export const crust = (p, is, bones = []) => { const l = []; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { if (!is(x, y) || bones.some(b => b(x, y))) continue; const k = Math.min(Math.abs(soft(x * .15, y * .2) - .5), Math.abs(soft(x * .19 + 9, y * .11) - .5)), edge = !is(x, y - 1) || !is(x + 1, y); l.push([x, y, k < .03 ? "6b6260" : edge ? "4a4342" : soft(x * .5, y * .5) > .7 ? "2b2324" : "120d0d"]) } for (const q of l) p.set(...q) }
export function bubble(p, x, y, r, inside, {burst = 0} = {}) { for (let j = -r; j < r; j++) for (let i = -r; i < r; i++) { const a = i + .5, b = j + .5, h = Math.hypot(a, b) - r; if (h > .1 || !inside(x + i, y + j) || burst && b < -r * .3) continue; const t = -b / r - Math.max(0, a / r) * .7; p.set(x + i, y + j, h > -.95 ? (t > .62 ? "ff9a8a" : t > .1 ? "c41a36" : "4a0717") : burst ? "2c0410" : t > .45 && r > 2 ? "b52033" : "7c0d20") } if (burst) heavy(p, [[x - r - 1, y - r - 1, 1, -.7, -1], [x + 1, y - r - 4, 1.3, .1, -1], [x + r + 1, y - r, 1, .8, -1]]) }
export const BLOOD = "16020a 2c0410 4a0717 6f0a1e 98102a c41a36 ee4450 ffb0a0".split(" "), CLOT = "170408 2a060c 420a11 5e0e17 7c161c a02a24 d8502f ffb080".split(" "), BONE = "18100f 312524 544743 7c6e68 a0938c bfb3ab dbd1c8".split(" ")
// A colour each dot, "rrggbb", or none
export class Dots {
  constructor(w, h, c) { this.w = w; this.h = h; this.c = c || new Array(w * h).fill(null) }
  at(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.c[y * this.w + x] }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y * this.w + x] = c }
  over(p, dx = 0, dy = 0) { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) this.set(x + dx, y + dy, p.c[y * p.w + x]); return this }
  // black round everything that's there: it stands in front of a wall
  rim(k) { const o = this.c.slice(), {w, h} = this; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!o[y * w + x] && (x && o[y * w + x - 1] || x < w - 1 && o[y * w + x + 1] || y && o[y * w + x - w] || y < h - 1 && o[y * w + x + w])) this.c[y * w + x] = k; return this }
  copy() { return new Dots(this.w, this.h, this.c.slice()) }
  // as numbers, as a canvas takes them
  ints() { const o = new Uint32Array(this.c.length); this.c.forEach((c, i) => { if (c) o[i] = int(c) }); return o }
}
const known = new Map(); export const int = c => { let n = known.get(c); if (n === undefined) known.set(c, n = (0xff000000 | parseInt(c.slice(4, 6), 16) << 16 | parseInt(c.slice(2, 4), 16) << 8 | parseInt(c.slice(0, 2), 16)) >>> 0); return n }
