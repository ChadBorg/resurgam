// Draws shapes into blocks. Every block knows what it is made of and which way it faces,
// so the light in the cave can fall on it later.
export const MAT = {none: 0, fur: 1, mane: 2, coat: 3, lining: 4, gold: 5, lace: 6, claw: 7, bone: 8, nose: 9, ear: 10, throat: 11, wood: 12, iron: 13, sheet: 14, rock: 15, moss: 16, rim: 17, snout: 18, groove: 19, bat: 20, batSkin: 21, batArm: 22, batRim: 23, batEar: 24, eye: 25, char: 26, dark: 27, ink: 28, water: 29, white: 30, echo: 31, page: 32, tome: 33, cwax: 34, fossil: 35, mist: 36, breath: 37, ember: 40, wax: 41, flame: 42, glyph: 43, gloss: 44, pelt: 45, muzzle: 46, stick: 47, picture: 255}

export const grain = (x, y) => { let h = Math.imul(x + 64 | 0, 374761393) + Math.imul(y + 64 | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) & 1023) / 1023 }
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

// A shape and a row of it: where its edge crosses the height y, and whether x lies inside. And how far it is to the nearest side, in blocks
const cuts = (p, y) => { const out = []; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if (a[1] > y !== b[1] > y) out.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) } return out }
const within = (row, x) => { let c = false; for (let i = 0; i < row.length; i++) if (x < row[i]) c = !c; return c }
const edges = p => { const out = new Float64Array(5 * p.length); for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[j], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1]; out.set([a[0], a[1], dx, dy, dx * dx + dy * dy || 1], 5 * i) } return out }
const near = (q, x, y) => { let m = 1e18, X = 0, Y = 0; for (let i = 0; i < q.length; i += 5) { const ax = x - q[i], ay = y - q[i + 1], dx = q[i + 2], dy = q[i + 3], t = Math.max(0, Math.min(1, (ax * dx + ay * dy) / q[i + 4])), ex = ax - t * dx, ey = ay - t * dy, d = ex * ex + ey * ey; if (d < m) { m = d; X = ex; Y = ey } } return Math.hypot(X, Y) }
export class Sheet {
  constructor(w, h, ox = 0, oy = 0) { this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.data = new Uint8Array(w * h * 4); this.mask = this.box = null; this.straight() }
  put(x, y, mat, nx = 0, ny = 0, lift = 0) {               // x and y in blocks of the sheet
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return
    const i = (y * this.w + x) * 4, d = this.data
    d[i] = mat; d[i + 1] = Math.round(127.5 + 127 * Math.max(-1, Math.min(1, nx))); d[i + 2] = Math.round(127.5 + 127 * Math.max(-1, Math.min(1, ny))); d[i + 3] = Math.max(1, Math.min(255, Math.round(128 + lift * 16)))
    if (this.mask) this.mask[y * this.w + x] = 1
    const b = this.box; if (b) { if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y }
  }
  has(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.data[(y * this.w + x) * 4 + 3] > 0 }
  // Everything drawn inside gets one thin edge around it, over what was there before.
  group(draw, rim = MAT.rim, lift = 0) {
    const {w, h, mask: was, box: wide} = this, mask = this.mask = new Uint8Array(w * h), box = this.box = [w, h, -1, -1]; draw(); this.mask = null; const [x0, y0, x1, y1] = box          // only where something was drawn
    if (rim) for (let y = Math.max(0, y0 - 1); y <= Math.min(h - 1, y1 + 1); y++) for (let x = Math.max(0, x0 - 1); x <= Math.min(w - 1, x1 + 1); x++) {
      const i = y * w + x; if (mask[i]) continue; const l = x > 0 && mask[i - 1], r = x < w - 1 && mask[i + 1], u = y > 0 && mask[i - w], d = y < h - 1 && mask[i + w]
      if (l || r || u || d) this.put(x, y, rim, (l ? 1 : 0) - (r ? 1 : 0), (u ? 1 : 0) - (d ? 1 : 0), lift)
    }
    if (was) for (let y = y0; y <= y1; y++) for (let i = y * w + x0, e = y * w + x1; i <= e; i++) if (mask[i]) was[i] = 1
    if (wide && x1 >= 0) { wide[0] = Math.min(wide[0], x0); wide[1] = Math.min(wide[1], y0); wide[2] = Math.max(wide[2], x1); wide[3] = Math.max(wide[3], y1) }
    this.box = wide; this.mask = was; return this
  }
  turn(cx, cy, deg, scale = 1, dx = 0, dy = 0) { this.s = scale; const a = deg * Math.PI / 180, c = Math.cos(a) * scale, s = Math.sin(a) * scale; this.m = [c, s, -s, c, cx + dx - cx * c + cy * s, cy + dy - cx * s - cy * c]; return this }
  straight() { this.s = 1; this.m = [1, 0, 0, 1, 0, 0]; return this }
  map([x, y]) { const m = this.m; return [m[0] * x + m[2] * y + m[4] + this.ox, m[1] * x + m[3] * y + m[5] + this.oy] }
  // A shape, blown up like a cushion: puff says how far from the edge it goes on rising. bump adds folds and fur.
  poly(pts, mat, {puff = 4, bump = null, lift = 0, tilt = [0, 0], flat = false, tone = null} = {}) {
    puff *= this.s; const p = pts.map(q => this.map(q)); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9
    for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
    x0 = Math.max(0, Math.floor(x0) - 1); y0 = Math.max(0, Math.floor(y0) - 1); x1 = Math.min(this.w - 1, Math.ceil(x1) + 1); y1 = Math.min(this.h - 1, Math.ceil(y1) + 1)
    if (flat && !bump) { for (let y = y0; y <= y1; y++) { const row = cuts(p, y + .5); for (let x = x0; x <= x1; x++) if (within(row, x + .5)) this.put(x, y, mat, tilt[0], tilt[1], lift + (tone ? tone(x - this.ox, y - this.oy) : 0)) } return this }
    const sides = flat ? null : edges(p), high = (x, y, row) => { const b = bump ? bump(x - this.ox, y - this.oy) : 0; if (flat) return b; const d = within(row, x) ? near(sides, x, y) : 0, k = Math.min(1, d / puff); return puff * Math.sqrt(1 - (1 - k) * (1 - k)) + b }, e = .7
    for (let y = y0; y <= y1; y++) {
      const cy = y + .5, row = cuts(p, cy); if (!row.length) continue; const over = cuts(p, cy - e), under = cuts(p, cy + e)
      for (let x = x0; x <= x1; x++) {
        const cx = x + .5; if (!within(row, cx)) continue
        const gx = (high(cx + e, cy, row) - high(cx - e, cy, row)) / (2 * e), gy = (high(cx, cy + e, under) - high(cx, cy - e, over)) / (2 * e), l = Math.hypot(gx, gy, 1.1)
        this.put(x, y, mat, -gx / l + tilt[0], -gy / l + tilt[1], lift + (tone ? tone(x - this.ox, y - this.oy) : 0))
      }
    }
    return this
  }
  // A line with a width, from point to point. w may be a list.
  line(pts, w, mat, opt = {}) {
    const p = pts.map(q => this.map(q)), W = i => (Array.isArray(w) ? w[Math.min(i, w.length - 1)] : w) * this.s, seen = new Map()
    for (let i = 0; i + 1 < p.length; i++) {
      const [ax, ay] = p[i], [bx, by] = p[i + 1], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1e-6, r = Math.max(W(i), W(i + 1)) / 2 + 1
      for (let y = Math.max(0, Math.floor(Math.min(ay, by) - r)); y <= Math.min(this.h - 1, Math.ceil(Math.max(ay, by) + r)); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - r)); x <= Math.min(this.w - 1, Math.ceil(Math.max(ax, bx) + r)); x++) {
        const cx = x + .5, cy = y + .5, t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / (len * len))), ex = cx - ax - t * dx, ey = cy - ay - t * dy, d = Math.hypot(ex, ey), h = (W(i) * (1 - t) + W(i + 1) * t) / 2
        if (d > Math.max(h, .5)) continue
        const k = y * this.w + x, was = seen.get(k), rel = d / Math.max(h, .5); if (was && was[0] <= rel) continue
        seen.set(k, [rel, ex / Math.max(h, .8), ey / Math.max(h, .8), t + i])
      }
    }
    for (const [k, [, nx, ny, t]] of seen) this.put(k % this.w, Math.floor(k / this.w), mat, nx * .9, ny * .9, (opt.lift || 0) + (opt.tone ? opt.tone(k % this.w - this.ox, Math.floor(k / this.w) - this.oy, t) : 0))
    return this
  }
  dot(x, y, mat, lift = 0, w = 1, h = 1, nx = 0, ny = 0) { const [a, b] = this.map([x, y]); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(Math.floor(a) + i, Math.floor(b) + j, mat, nx, ny, lift); return this }
  // A picture out of letters: {letter: material} or {letter: [material, lift]}
  rows(rows, x, y, key, {flip = false, size = 1} = {}) {
    const w = Math.max(...rows.map(r => r.length)); rows.forEach((r, j) => { for (let i = 0; i < w; i++) { const k = key[r[flip ? w - 1 - i : i]]; if (!k) continue; const [m, l] = Array.isArray(k) ? k : [k, 0]; this.dot(x + i * size, y + j * size, m, l, size, size) } }); return this
  }
}
