// Draws shapes into blocks. Every block knows what it is made of and which way it faces,
// so the light in the cave can fall on it later.
export const MAT = {none: 0, fur: 1, mane: 2, coat: 3, lining: 4, gold: 5, lace: 6, claw: 7, bone: 8, nose: 9, ear: 10, throat: 11, wood: 12, iron: 13, sheet: 14, rock: 15, moss: 16, rim: 17, snout: 18, groove: 19, bat: 20, batSkin: 21, batArm: 22, batRim: 23, batEar: 24, eye: 25, char: 26, dark: 27, ink: 28, water: 29, white: 30, echo: 31, page: 32, tome: 33, cwax: 34, fossil: 35, mist: 36, breath: 37, tongue: 38, lash: 39, ember: 40, wax: 41, flame: 42, glyph: 43, gloss: 44, pelt: 45, muzzle: 46, stick: 47, steel: 48, relic: 49, stale: 50, gore: 51, exact: 254, picture: 255}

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

// Everything drawn inside comes out smaller, as he is at the back of the room. It's drawn anew, not shrunk: a line of one block stays one block
let zoom = 1
export const zoomed = (z, draw) => { const was = zoom; zoom = z; try { return draw() } finally { zoom = was } }
export const nearer = (z, draw) => zoomed(zoom * z, draw)          // so much larger than what's round it
export class Sheet {
  constructor(w, h, ox = 0, oy = 0) { if (zoom > 1) [w, h, ox, oy] = [w, h, ox, oy].map(v => Math.ceil(v * zoom)); this.z = zoom; this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.data = new Uint8Array(w * h * 4); this.mask = null; this.straight() }
  put(x, y, mat, nx = 0, ny = 0, lift = 0) {               // x and y in blocks of the sheet
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return
    const i = (y * this.w + x) * 4, d = this.data
    d[i] = mat; d[i + 1] = Math.round(127.5 + 127 * Math.max(-1, Math.min(1, nx))); d[i + 2] = Math.round(127.5 + 127 * Math.max(-1, Math.min(1, ny))); d[i + 3] = Math.max(1, Math.min(255, Math.round(128 + lift * 16)))
    if (this.mask) this.mask[y * this.w + x] = 1
    const b = this.box; if (b) { if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y }
  }
  // Another sheet laid into this one, its 0,0 at x, y of this one's
  lay(p, x, y, flip = false, lift = 0) {
    const {w, h, mask, box} = this, W = p.w, X = Math.round(x) + this.ox + (flip ? p.ox - W : -p.ox), Y = Math.round(y) + this.oy - p.oy, from = p.dots ||= new Uint32Array(p.data.buffer, p.data.byteOffset, W * p.h), to = this.dots ||= new Uint32Array(this.data.buffer, this.data.byteOffset, w * h)
    const a0 = Math.max(0, -X), a1 = Math.min(W, w - X), up = Math.round(lift * 16); for (let b = Math.max(0, -Y), end = Math.min(p.h, h - Y); b < end; b++) for (let a = a0, i = b * W, k = (Y + b) * w + X; a < a1; a++) {
      const v = from[flip ? i + W - 1 - a : i + a]; if (!v) continue; to[k + a] = flip || up ? (v & 0xff00ff | (flip ? 255 - (v >> 8 & 255) : v >> 8 & 255) << 8 | Math.max(1, Math.min(255, (v >>> 24) + up)) << 24) >>> 0 : v          // which way a point faces is turned over with it
      if (mask) { mask[k + a] = 1; if (box) { const x = X + a, y = Y + b; if (x < box[0]) box[0] = x; if (y < box[1]) box[1] = y; if (x > box[2]) box[2] = x; if (y > box[3]) box[3] = y } }
    } return this
  }
  // The same picture on a sheet no larger than what is on it
  trimmed() {
    const {w: W, h: H, data} = this; let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0, i = 3; y < H; y++) for (let x = 0; x < W; x++, i += 4) if (data[i]) { if (x < x0) x0 = x; if (x >= x1) x1 = x + 1; if (y < y0) y0 = y; y1 = y + 1 }
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0), d = new Uint8Array(w * h * 4); if (x1) for (let y = 0; y < h; y++) d.set(data.subarray(((y + y0) * W + x0) * 4, ((y + y0) * W + x0 + w) * 4), y * w * 4); return {data: d, w, h, ox: this.ox - x0, oy: this.oy - y0, more: this.more}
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
  turn(cx, cy, deg, scale = 1, dx = 0, dy = 0) { this.s = scale * this.z; const a = deg * Math.PI / 180, c = Math.cos(a) * scale, s = Math.sin(a) * scale; this.m = [c, s, -s, c, cx + dx - cx * c + cy * s, cy + dy - cx * s - cy * c].map(v => v * this.z); return this }
  straight() { this.s = this.z; this.m = [this.z, 0, 0, this.z, 0, 0]; return this }
  map([x, y]) { const m = this.m; return [m[0] * x + m[2] * y + m[4] + this.ox, m[1] * x + m[3] * y + m[5] + this.oy] }
  // A shape, blown up like a cushion: puff says how far from the edge it goes on rising. bump adds folds and fur.
  poly(pts, mat, {puff = 4, bump = null, lift = 0, tilt = [0, 0], flat = false, tone = null} = {}) {
    puff *= this.s; const p = pts.map(q => this.map(q)); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9
    for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
    x0 = Math.max(0, Math.floor(x0) - 1); y0 = Math.max(0, Math.floor(y0) - 1); x1 = Math.min(this.w - 1, Math.ceil(x1) + 1); y1 = Math.min(this.h - 1, Math.ceil(y1) + 1)
    // Row by row: where the edge crosses this height, and which of its pieces are near enough to matter. Further in than puff it no longer rises
    const n = p.length, row = y => { const cuts = [], near = []; for (let i = 0, j = n - 1; i < n; j = i++) { const a = p[i], b = p[j]; if (a[1] > y !== b[1] > y) cuts.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]); if (!flat && Math.min(a[1], b[1]) - y < puff && y - Math.max(a[1], b[1]) < puff) { const dx = a[0] - b[0], dy = a[1] - b[1]; near.push(b[0], b[1], dx, dy, dx * dx + dy * dy || 1) } } return {y, cuts, near} }
    const inside = (x, r) => { let c = false; for (const v of r.cuts) if (x < v) c = !c; return c }
    const high = (x, r) => { const b = bump ? bump(x - this.ox, r.y - this.oy) : 0; if (flat) return b; let k = 0; if (inside(x, r)) { const e = r.near; let m = puff * puff; for (let i = 0; i < e.length; i += 5) { const X = x - e[i], Y = r.y - e[i + 1], t = Math.max(0, Math.min(1, (X * e[i + 2] + Y * e[i + 3]) / e[i + 4])), u = X - t * e[i + 2], v = Y - t * e[i + 3], d = u * u + v * v; if (d < m) m = d } k = Math.min(1, Math.sqrt(m) / puff) } return puff * Math.sqrt(1 - (1 - k) * (1 - k)) + b }
    const e = .7, plain = flat && !bump; for (let y = y0; y <= y1; y++) {
      const cy = y + .5, here = row(cy), at = here.cuts; if (!at.length) continue; if (at.length > 2 || at[0] > at[1]) at.sort((a, b) => a - b); const over = plain ? null : row(cy - e), under = plain ? null : row(cy + e)
      for (let i = 0; i < at.length; i += 2) for (let x = Math.max(x0, Math.ceil(at[i] - .5)), end = Math.min(x1, Math.ceil(at[i + 1] - .5) - 1); x <= end; x++) {
        const cx = x + .5; if (plain) { this.put(x, y, mat, tilt[0], tilt[1], tone ? lift + tone(x - this.ox, y - this.oy) : lift); continue }
        const gx = (high(cx + e, here) - high(cx - e, here)) / (2 * e), gy = (high(cx, under) - high(cx, over)) / (2 * e), l = Math.hypot(gx, gy, 1.1)
        this.put(x, y, mat, -gx / l + tilt[0], -gy / l + tilt[1], lift + (tone ? tone(x - this.ox, y - this.oy) : 0))
      }
    }
    return this
  }
  // A line with a width, from point to point. w may be a list.
  line(pts, w, mat, opt = {}) {
    const p = pts.map(q => this.map(q)), W = i => (Array.isArray(w) ? w[Math.min(i, w.length - 1)] : w) * this.s, n = p.length - 1; if (n < 1) return this
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < n; i++) { const [ax, ay] = p[i], [bx, by] = p[i + 1], r = Math.max(W(i), W(i + 1)) / 2 + 1; x0 = Math.min(x0, ax - r, bx - r); x1 = Math.max(x1, ax + r, bx + r); y0 = Math.min(y0, ay - r, by - r); y1 = Math.max(y1, ay + r, by + r) }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(this.w - 1, Math.ceil(x1)); y1 = Math.min(this.h - 1, Math.ceil(y1)); const wide = x1 - x0 + 1, high = y1 - y0 + 1; if (wide < 1 || high < 1) return this
    const seen = new Float64Array(wide * high * 4)          // for every point the piece it's nearest to: how far from its middle (and 1), which way it faces, how far along
    for (let i = 0; i < n; i++) {
      const [ax, ay] = p[i], [bx, by] = p[i + 1], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1e-6, r = Math.max(W(i), W(i + 1)) / 2 + 1, left = Math.max(0, Math.floor(Math.min(ax, bx) - r)), right = Math.min(this.w - 1, Math.ceil(Math.max(ax, bx) + r)), wi = W(i), wj = W(i + 1)
      for (let y = Math.max(0, Math.floor(Math.min(ay, by) - r)), low = Math.min(this.h - 1, Math.ceil(Math.max(ay, by) + r)); y <= low; y++) for (let x = left; x <= right; x++) {
        const cx = x + .5, cy = y + .5, t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / (len * len))), ex = cx - ax - t * dx, ey = cy - ay - t * dy, h = (wi * (1 - t) + wj * t) / 2, most = Math.max(h, .5); if (Math.abs(ex) > most || Math.abs(ey) > most) continue
        const d = Math.hypot(ex, ey); if (d > most) continue; const k = ((y - y0) * wide + x - x0) * 4, rel = d / most + 1; if (seen[k] && seen[k] <= rel) continue
        seen[k] = rel; seen[k + 1] = ex / Math.max(h, .8); seen[k + 2] = ey / Math.max(h, .8); seen[k + 3] = t + i
      }
    }
    for (let y = y0, k = 0; y <= y1; y++) for (let x = x0; x <= x1; x++, k += 4) if (seen[k]) this.put(x, y, mat, seen[k + 1] * .9, seen[k + 2] * .9, (opt.lift || 0) + (opt.tone ? opt.tone(x - this.ox, y - this.oy, seen[k + 3]) : 0))
    return this
  }
  dot(x, y, mat, lift = 0, w = 1, h = 1, nx = 0, ny = 0) { const [a, b] = this.map([x, y]); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(Math.floor(a) + i, Math.floor(b) + j, mat, nx, ny, lift); return this }
  // A picture out of letters: {letter: material} or {letter: [material, lift]}
  rows(rows, x, y, key, {flip = false, size = 1} = {}) {
    const w = Math.max(...rows.map(r => r.length)); rows.forEach((r, j) => { for (let i = 0; i < w; i++) { const k = key[r[flip ? w - 1 - i : i]]; if (!k) continue; const [m, l] = Array.isArray(k) ? k : [k, 0]; this.dot(x + i * size, y + j * size, m, l, size, size) } }); return this
  }
}
