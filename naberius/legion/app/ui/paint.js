// Draws shapes into the points of a sprite. Every point knows what it is made of and which way it faces,
// so the light in the cave can fall on it later, in steps. Shapes are measured in units; F points make one unit.
export const F = 2.5
export const MAT = {none: 0, fur: 1, mane: 2, coat: 3, lining: 4, gold: 5, lace: 6, claw: 7, bone: 8, nose: 9, ear: 10, throat: 11, wood: 12, iron: 13, sheet: 14, rock: 15, moss: 16, rim: 17, snout: 18, groove: 19, bat: 20, batSkin: 21, batArm: 22, batRim: 23, batEar: 24, eye: 25, char: 26, dark: 27, ink: 28, water: 29, white: 30, echo: 31, page: 32, tome: 33, cwax: 34, fossil: 35, mist: 36, breath: 37, ember: 40, wax: 41, flame: 42, glyph: 43, gloss: 44, picture: 255}

export const grain = (x, y) => { let h = Math.imul(x + 64 | 0, 374761393) + Math.imul(y + 64 | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) & 1023) / 1024 }
export const soft = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return (grain(a, b) * (1 - s) + grain(a + 1, b) * s) * (1 - t) + (grain(a, b + 1) * (1 - s) + grain(a + 1, b + 1) * s) * t }
export const cloud = (x, y, n = 3) => { let v = 0, a = .5, sum = 0; for (let i = 0; i < n; i++) { v += a * soft(x, y); sum += a; x = x * 2.03 + 17; y = y * 2.03 + 5; a *= .5 } return v / sum }

// A smooth line through all points.
export const smooth = (p, n = 6, closed = true) => {
  const out = [], m = p.length, at = i => closed ? p[(i + m) % m] : p[Math.max(0, Math.min(m - 1, i))]
  for (let i = 0; i < (closed ? m : m - 1); i++) for (let k = 0; k < n; k++) {
    const t = k / n, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)
    out.push([f(0), f(1)])
  }
  if (!closed) out.push(p[m - 1])
  return out
}

// Bold planes instead of cushions: a side looks one of twelve ways, and is flat, leaning or steep.
const facet = (x, y) => { const l = Math.hypot(x, y); if (l < .2) return [0, 0]; const a = Math.round(Math.atan2(y, x) * 6 / Math.PI) * Math.PI / 6, k = l < .5 ? .36 : l < .8 ? .66 : .92; return [k * Math.cos(a), k * Math.sin(a)] }
export class Sheet {
  constructor(w, h, ox = 0, oy = 0) { this.w = w = Math.ceil(w * F); this.h = h = Math.ceil(h * F); this.ox = Math.round(ox * F); this.oy = Math.round(oy * F); this.data = new Uint8Array(w * h * 4); this.mask = null; this.straight() }
  put(x, y, mat, nx = 0, ny = 0, lift = 0) {               // x and y in points of the sheet
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return
    const i = (y * this.w + x) * 4, d = this.data
    d[i] = mat; d[i + 1] = Math.round(127.5 + 127 * Math.max(-1, Math.min(1, nx))); d[i + 2] = Math.round(127.5 + 127 * Math.max(-1, Math.min(1, ny))); d[i + 3] = Math.max(1, Math.min(255, Math.round(128 + lift * 16)))
    if (this.mask) this.mask[y * this.w + x] = 1
  }
  has(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.data[(y * this.w + x) * 4 + 3] > 0 }
  // Everything drawn inside gets one thin edge around it, over what was there before.
  group(draw, rim = MAT.rim, lift = -3) {
    const was = this.mask, mask = this.mask = new Uint8Array(this.w * this.h); draw(); this.mask = null
    if (rim) for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (mask[y * this.w + x]) continue
      const at = (a, b) => a >= 0 && b >= 0 && a < this.w && b < this.h && mask[b * this.w + a], l = at(x - 1, y), r = at(x + 1, y), u = at(x, y - 1), d = at(x, y + 1)
      if (l || r || u || d) this.put(x, y, rim, (l ? 1 : 0) - (r ? 1 : 0), (u ? 1 : 0) - (d ? 1 : 0), lift)
    }
    if (was) for (let i = 0; i < mask.length; i++) if (mask[i]) was[i] = 1
    this.mask = was; return this
  }
  turn(cx, cy, deg, scale = 1, dx = 0, dy = 0) { this.s = scale; const a = deg * Math.PI / 180, c = Math.cos(a) * scale, s = Math.sin(a) * scale; this.m = [c, s, -s, c, cx + dx - cx * c + cy * s, cy + dy - cx * s - cy * c]; return this }
  straight() { this.s = 1; this.m = [1, 0, 0, 1, 0, 0]; return this }
  map([x, y]) { const m = this.m; return [(m[0] * x + m[2] * y + m[4]) * F + this.ox, (m[1] * x + m[3] * y + m[5]) * F + this.oy] }
  // A shape, blown up like a cushion: puff says how far from the edge it goes on rising. bump adds folds and fur.
  poly(pts, mat, {puff = 4, bump = null, lift = 0, tilt = [0, 0], flat = false, tone = null} = {}) {
    puff *= this.s * F; const p = pts.map(q => this.map(q)); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9
    for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
    x0 = Math.max(0, Math.floor(x0) - 1); y0 = Math.max(0, Math.floor(y0) - 1); x1 = Math.min(this.w - 1, Math.ceil(x1) + 1); y1 = Math.min(this.h - 1, Math.ceil(y1) + 1)
    const inside = (x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c } return c }
    const near = (x, y) => { let m = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[j], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)) } return m }
    const high = (x, y) => { const b = bump ? bump((x - this.ox) / F, (y - this.oy) / F) * F : 0; if (flat) return b; const d = inside(x, y) ? near(x, y) : 0, k = Math.min(1, d / puff); return puff * Math.sqrt(1 - (1 - k) * (1 - k)) + b }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const cx = x + .5, cy = y + .5; if (!inside(cx, cy)) continue
      const e = .7, gx = (high(cx + e, cy) - high(cx - e, cy)) / (2 * e), gy = (high(cx, cy + e) - high(cx, cy - e)) / (2 * e), l = Math.hypot(gx, gy, 1.1)
      const n = facet(-gx / l, -gy / l); this.put(x, y, mat, n[0] + tilt[0], n[1] + tilt[1], lift + (tone ? tone((x - this.ox) / F, (y - this.oy) / F) : 0))
    }
    return this
  }
  // A line with a width, from point to point. w may be a list.
  line(pts, w, mat, opt = {}) {
    const p = pts.map(q => this.map(q)), W = i => (Array.isArray(w) ? w[Math.min(i, w.length - 1)] : w) * this.s * F, seen = new Map()
    for (let i = 0; i + 1 < p.length; i++) {
      const [ax, ay] = p[i], [bx, by] = p[i + 1], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1e-6, r = Math.max(W(i), W(i + 1)) / 2 + 1
      for (let y = Math.max(0, Math.floor(Math.min(ay, by) - r)); y <= Math.min(this.h - 1, Math.ceil(Math.max(ay, by) + r)); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - r)); x <= Math.min(this.w - 1, Math.ceil(Math.max(ax, bx) + r)); x++) {
        const cx = x + .5, cy = y + .5, t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / (len * len))), ex = cx - ax - t * dx, ey = cy - ay - t * dy, d = Math.hypot(ex, ey), h = (W(i) * (1 - t) + W(i + 1) * t) / 2
        if (d > Math.max(h, .5)) continue
        const k = y * this.w + x, was = seen.get(k), rel = d / Math.max(h, .5); if (was && was[0] <= rel) continue
        seen.set(k, [rel, ex / Math.max(h, .8), ey / Math.max(h, .8), t + i])
      }
    }
    for (const [k, [, nx, ny, t]] of seen) this.put(k % this.w, Math.floor(k / this.w), mat, nx * .9, ny * .9, (opt.lift || 0) + (opt.tone ? opt.tone((k % this.w - this.ox) / F, (Math.floor(k / this.w) - this.oy) / F, t) : 0))
    return this
  }
  dot(x, y, mat, lift = 0, w = 1, h = 1, nx = 0, ny = 0) { const [a, b] = this.map([x, y]); w = Math.max(1, Math.round(w * F)); h = Math.max(1, Math.round(h * F)); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(Math.floor(a) + i, Math.floor(b) + j, mat, nx, ny, lift); return this }
  // A picture out of letters: {letter: material} or {letter: [material, lift]}
  rows(rows, x, y, key, {flip = false, size = 1} = {}) {
    const w = Math.max(...rows.map(r => r.length)); rows.forEach((r, j) => { for (let i = 0; i < w; i++) { const k = key[r[flip ? w - 1 - i : i]]; if (!k) continue; const [m, l] = Array.isArray(k) ? k : [k, 0]; this.dot(x + i * size, y + j * size, m, l, size, size) } }); return this
  }
}
// One lock of fur: broad at the root, ending in a point, dark under it and light along its upper side.
export function lock(s, a, b, w, mat, {lift = 0, bend = 0, light = 1.2, dark = -2} = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l], up = n[1] < 0 || n[1] === 0 && n[0] < 0 ? 1 : -1, at = (t, o) => { const c = bend * Math.sin(Math.PI * t); return [a[0] + dx * t + n[0] * (o + c), a[1] + dy * t + n[1] * (o + c)] }
  const p = [at(0, -w * .5), at(.35, -w * .5), at(.7, -w * .26), b, at(.7, w * .26), at(.35, w * .5), at(0, w * .5)]
  if (dark) s.poly(p.map(([x, y]) => [x + .3, y + .75]), mat, {flat: true, lift: lift + dark})
  s.poly(p, mat, {puff: w * .55, lift}); if (light) s.line([at(.12, up * w * .22), at(.45, up * w * .24), at(.78, up * w * .08)], .4, mat, {lift: lift + light})
}
// Many of them along a line; to(i, t) says where each one points, as a way from its root
export function locks(s, path, n, w, mat, to, o = {}) {
  const len = [0]; for (let i = 1; i < path.length; i++) len.push(len[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]))
  for (let i = 0; i < n; i++) { const t = n === 1 ? .5 : i / (n - 1), d = t * len[len.length - 1]; let k = 1; while (k < len.length - 1 && len[k] < d) k++; const u = (d - len[k - 1]) / (len[k] - len[k - 1] || 1), x = path[k - 1][0] + (path[k][0] - path[k - 1][0]) * u, y = path[k - 1][1] + (path[k][1] - path[k - 1][1]) * u, v = to(i, t), g = .82 + .36 * grain(i + 3, n + (o.seed || 0)); lock(s, [x, y], [x + v[0] * g, y + v[1] * g], w * (.9 + .25 * grain(i, 5)), mat, {...o, lift: (o.lift || 0) + (o.vary || 0) * (Math.round(grain(i, 9 + (o.seed || 0)) * 2) - 1)}) }
}
// A woven pattern, point by point: a stem that winds, with a flower in every bend. u and v in points of the sheet
const WOVEN = ["......#.....", ".....###....", "..#..###..#.", ".###..#..###", ".####.#.####", "..###.#.###.", "....#####...", ".....###....", "....#####...", "..###.#.###.", ".##...#...##", "......#....."]
export const woven = (u, v, k = 1) => { const y = Math.floor(v / k), r = Math.floor(y / 12), x = Math.floor(u / k) + (r & 1) * 9; if (((x % 18) + 18) % 18 > 11) return 0; return WOVEN[((y % 12) + 12) % 12][((x % 18) + 18) % 18] === "#" ? 1 : 0 }
// No single point stands alone: one that resembles none of the eight around it becomes like the neighbour it resembles most.
export function tidy(s) {
  const d = s.data, w = s.w, was = d.slice(), near = [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1]
  for (let y = 1; y < s.h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const k = y * w + x, i = k * 4; if (!was[i + 3]) continue
    let best = 1e9, from = -1, alone = true
    for (const n of near) { const j = (k + n) * 4; if (!was[j + 3]) continue; const other = was[j] !== was[i], q = Math.abs(was[j + 3] - was[i + 3]) + (other ? 40 : 0) + .1 * (Math.abs(was[j + 1] - was[i + 1]) + Math.abs(was[j + 2] - was[i + 2])); if (q < 17) { alone = false; break } if (q < best) { best = q; from = j } }
    if (alone && from >= 0) for (let c = 0; c < 4; c++) d[i + c] = was[from + c]
  }
  return s
}
