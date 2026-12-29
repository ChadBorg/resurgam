// Clay, paint and hair, for drawing his world at full size. A part is modelled as a height, gets its colours,
// then thousands of single hairs, threads or scratches; from the height come the sides the light falls on.
// Nothing is photographed and nothing comes out of a picture generator: all of it is this code.
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
export const rgb = h => [0, 2, 4].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)), blend = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]
export const dice = (seed = 1) => { let s = Math.imul(seed + 11, 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 } }
export const grain = (x, y, s = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 }
export const soft = (x, y, s = 0) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return mix(mix(grain(a, b, s), grain(a + 1, b, s), p), mix(grain(a, b + 1, s), grain(a + 1, b + 1, s), p), q) }
const many = f => (x, y, n = 4, s = 0) => { let v = 0, k = .5, sum = 0; for (let i = 0; i < n; i++) { v += k * f(soft(x, y, s + i)); sum += k; const X = x * 1.62 + y * 1.18 + 7.3; y = y * 1.62 - x * 1.18 + 3.1; x = X; k *= .5 } return v / sum }
export const cloud = many(v => v), ridge = many(v => 1 - Math.abs(2 * v - 1))
// Cells: how far to the nearest and the second nearest point, and which one it is.
export const cells = (x, y, s = 0) => { const a = Math.floor(x), b = Math.floor(y); let p = 9, q = 9, id = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const u = a + i, v = b + j, d = Math.hypot(u + grain(u, v, s) - x, v + grain(u, v, s + 9) - y); if (d < p) { q = p; p = d; id = u * 73 + v * 179 } else if (d < q) q = d } return [p, q, id] }
export const curve = (p, n = 10, closed = false) => { const out = [], m = p.length, at = i => closed ? p[(i + m) % m] : p[clamp(i, 0, m - 1)]; for (let i = 0; i < (closed ? m : m - 1); i++) for (let k = 0; k < n; k++) { const t = k / n, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); out.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))) } if (!closed) out.push(p[m - 1]); return out }
export const mirror = p => p.map(([x, ...r]) => [-x, ...r])
export const round = (d, r) => { const t = Math.min(1, d / r); return r * Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t))) }

export class Art {
  // w and h in dots of the screen, 0,0 lies at ox,oy. Everything is worked out twice as fine and made smaller at the end.
  constructor(w, h, ox, oy, S = 2) { Object.assign(this, {w, h, ox, oy, S, W: Math.round(w * S), H: Math.round(h * S)}); const n = this.W * this.H, f = () => new Float32Array(n); this.z = f(); this.a = f(); this.c = [f(), f(), f()]; this.g = f(); this.t = f(); this.e = f() }
  X(i) { return (i + .5) / this.S - this.ox } Y(j) { return (j + .5) / this.S - this.oy }
  at(x, y) { const i = Math.floor((x + this.ox) * this.S), j = Math.floor((y + this.oy) * this.S); return i < 0 || j < 0 || i >= this.W || j >= this.H ? -1 : j * this.W + i }
  // Which dots lie inside a shape and how far from its edge.
  inside(path) {
    const S = this.S, p = path.map(([x, y]) => [(x + this.ox) * S, (y + this.oy) * S]); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
    x0 = Math.max(0, Math.floor(x0) - 1); y0 = Math.max(0, Math.floor(y0) - 1); x1 = Math.min(this.W - 1, Math.ceil(x1) + 1); y1 = Math.min(this.H - 1, Math.ceil(y1) + 1); const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1), m = new Uint8Array(w * h)
    for (let j = 0; j < h; j++) { const y = y0 + j + .5, xs = []; for (let i = 0, k = p.length - 1; i < p.length; k = i++) { const a = p[i], b = p[k]; if (a[1] > y !== b[1] > y) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) } xs.sort((a, b) => a - b); for (let q = 0; q + 1 < xs.length; q += 2) for (let i = Math.max(0, Math.ceil(xs[q] - x0 - .5)); i <= Math.min(w - 1, Math.floor(xs[q + 1] - x0 - .5)); i++) m[j * w + i] = 1 }
    return {x0, y0, w, h, m, d: far(m, w, h)}
  }
  dye(n, l, k = 1) { if (!l) return; const {c, g, t, e, a = 1} = l; k *= a; if (k <= 0) return; if (c) for (let q = 0; q < 3; q++) this.c[q][n] = mix(this.c[q][n], c[q], this.a[n] > .02 ? k : 1); if (g != null) this.g[n] = mix(this.g[n], g, k); if (t != null) this.t[n] = mix(this.t[n], t, k); if (e != null) this.e[n] = mix(this.e[n], e, k); this.a[n] = Math.max(this.a[n], k) }
  // Models a shape and gives it a colour. high(x, y, d) is the height, d how far from the edge; look(x, y, d) what it looks like.
  shape(path, {high, look, edge = 1, over = true, base = 0, k = 1} = {}) {
    const f = path.d ? path : this.inside(path), S = this.S; for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) { const q = j * f.w + i; if (!f.m[q]) continue; const n = (j + f.y0) * this.W + i + f.x0, d = f.d[q] / S, x = this.X(i + f.x0), y = this.Y(j + f.y0), cover = clamp(d / edge) * k; if (high) { const z = base + high(x, y, d); if (!over && z < this.z[n] && this.a[n] > .5) continue; this.z[n] = this.a[n] > .02 ? mix(this.z[n], z, cover) : z } if (look) this.dye(n, look(x, y, d), cover) }
    return f
  }
  each(f) { for (let j = 0, n = 0; j < this.H; j++) for (let i = 0; i < this.W; i++, n++) if (this.a[n] > 0) f(this.X(i), this.Y(j), n) }
  // A brush along a line: adds to the height (or takes away) and may colour. w may change along the way. set: a rope or wire of its own.
  stroke(line, w, {add = 0, look = null, flat = false, only = true, set = false, base = 0} = {}) {
    const S = this.S, seen = new Map(), last = line.length - 1, W = i => (typeof w === "function" ? w(i / last) : Array.isArray(w) ? w[Math.min(w.length - 1, Math.round(i / last * (w.length - 1)))] : w)
    for (let i = 0; i < last; i++) { const ax = (line[i][0] + this.ox) * S, ay = (line[i][1] + this.oy) * S, bx = (line[i + 1][0] + this.ox) * S, by = (line[i + 1][1] + this.oy) * S, dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1e-6, wa = W(i) * S, wb = W(i + 1) * S, r = Math.max(wa, wb) + 1
      for (let y = Math.max(0, Math.floor(Math.min(ay, by) - r)); y <= Math.min(this.H - 1, Math.ceil(Math.max(ay, by) + r)); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - r)); x <= Math.min(this.W - 1, Math.ceil(Math.max(ax, bx) + r)); x++) { const t = clamp(((x + .5 - ax) * dx + (y + .5 - ay) * dy) / l), d = Math.hypot(x + .5 - ax - t * dx, y + .5 - ay - t * dy), h = Math.max(wa * (1 - t) + wb * t, .01), u = d / h; if (d > h + .7) continue; const n = y * this.W + x, was = seen.get(n); if (!was || was[0] > u) seen.set(n, [u, (i + t) / last, h, (x + .5 - ax) * dy - (y + .5 - ay) * dx > 0 ? 1 : -1]) } }
    for (const [n, [u, t, h, side]] of seen) { if (only && !set && this.a[n] < .02) continue; const cover = clamp(h - u * h + .5) * Math.min(1, h / .5), x = this.X(n % this.W), y = this.Y(Math.floor(n / this.W)), a = typeof add === "function" ? add(t, u * side, x, y) : add; if (set) { const z = (typeof base === "function" ? base(t, x, y) : base) + a * Math.sqrt(Math.max(0, 1 - u * u)); this.z[n] = this.a[n] > .02 ? mix(this.z[n], z, cover) : z } else this.z[n] += a * (flat ? cover : Math.pow(Math.max(0, 1 - u * u), 1.5)); if (look) this.dye(n, look(t, u * side, x, y), cover) }
    return this
  }
  // One hair. It follows flow(x, y) => [dx, dy], is thickest near its root and ends in nothing.
  hair(x, y, flow, {len = 12, w = 1.1, lift = 1.2, root, tip, g = .3, stiff = .8, bend = 0, a = 1, drop = 1.5, t: thru = 0, ds = .6}) {
    const S = this.S, n = Math.max(3, Math.round(len / ds)), c = Math.cos(bend), s = Math.sin(bend), dir = (x, y) => { const [fx, fy] = flow(x, y), l = Math.hypot(fx, fy) || 1; return [(fx * c - fy * s) / l, (fx * s + fy * c) / l] }; let [dx, dy] = dir(x, y); const i0 = this.at(x, y); let base = i0 >= 0 && this.zero[i0] > -1e8 ? this.zero[i0] : null, was = base, fall = drop; if (base == null) return
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = w * (t < .15 ? .6 + t * 2.7 : Math.pow(1 - (t - .15) / .85, .7)) * S, here = this.at(x, y); if (here < 0) return; const z0 = this.zero[here]; if (z0 > -1e8) { if (i) fall = clamp(mix(fall, (was - z0) / ds, .5), drop * .4, 2.6); was = z0; base = mix(base, z0, .6) } else { base -= fall * ds; fall *= .97 }
      const px = (x + this.ox) * S, py = (y + this.oy) * S, R = Math.max(r, .55), thin = Math.min(1, r / .55), top = lift * (.3 + .7 * Math.sin(Math.PI * Math.min(1, t * 1.05 + .08))), m = Math.min(1, t * 1.25)
      for (let j = Math.max(0, Math.floor(py - R - .7)); j <= Math.min(this.H - 1, py + R + .7); j++) for (let q = Math.max(0, Math.floor(px - R - .7)); q <= Math.min(this.W - 1, px + R + .7); q++) { const vx = q + .5 - px, vy = j + .5 - py, d = Math.abs(vy * dx - vx * dy), cover = clamp(R - d + .5) * clamp(R - Math.hypot(vx, vy) + .7) * a * thin; if (cover <= .01) continue; const k = j * this.W + q, u = Math.min(1, d / R), z = base + top + .5 * R / S * Math.sqrt(1 - u * u), al = this.a[k], f = al > .05 ? cover : 1
        this.z[k] = al > .05 ? mix(this.z[k], z, cover) : z; for (let v = 0; v < 3; v++) this.c[v][k] = mix(this.c[v][k], root[v] + (tip[v] - root[v]) * m, f); this.g[k] = mix(this.g[k], g, f); this.t[k] = mix(this.t[k], thru, f); this.e[k] = mix(this.e[k], 0, f); this.a[k] = Math.max(al, cover) }
      x += dx * ds; y += dy * ds; const [vx, vy] = dir(x, y); dx = mix(vx, dx, stiff); dy = mix(vy, dy, stiff); const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l
    }
  }
  // Hair all over a shape. where(x, y, d, r) gives null or how it is there; what lies on top (order) is drawn last.
  fur(path, n, flow, where, order, seed = 1) {
    const r = dice(seed), f = path.d ? path : this.inside(path), S = this.S, list = []; this.zero = Float32Array.from(this.z, (z, i) => this.a[i] > .3 ? z : -1e9); let guard = 0
    while (list.length < n && guard++ < n * 20) { const i = Math.floor(r() * f.w), j = Math.floor(r() * f.h), q = j * f.w + i; if (!f.m[q]) continue; const x = this.X(i + f.x0), y = this.Y(j + f.y0), o = where(x, y, f.d[q] / S, r); if (o) list.push([order(x, y) + 6 * r(), x, y, o]) }
    list.sort((a, b) => a[0] - b[0]); for (const [, x, y, o] of list) this.hair(x, y, flow, o); return f
  }
  // Darker where little light gets in: hollows, folds, the ground between hairs.
  hollow(list = [[2, .5], [8, .35], [24, .25]]) { for (const [r, k] of list) { const b = blur(this.z, this.a, this.W, this.H, Math.max(1, Math.round(r * this.S))); for (let n = 0; n < b.length; n++) if (this.a[n] > .02) { const d = (b[n] - this.z[n]) / (r * .4 + .6), v = d > 0 ? 1 - k * (1 - Math.exp(-d * 1.8)) : 1 + Math.min(.25, -d * .2) * k; for (let q = 0; q < 3; q++) this.c[q][n] *= v } } return this }
  // The finished part. col: colour and edge. map: side x, side y, gloss, special (under 128 light goes through it, over that it glows by itself). high: the height, coarse, for turning it.
  done({steep = 1, grid} = {}) {
    grid ||= 8; const {w, h, W, H, S, z, a} = this, col = new Uint8Array(w * h * 4), map = new Uint8Array(w * h * 4), Z = (i, j, o) => { i = clamp(i, 0, W - 1); j = clamp(j, 0, H - 1); const n = j * W + i; return a[n] > .05 ? z[n] : o }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let A = 0, R = 0, G = 0, B = 0, nx = 0, ny = 0, nz = 0, g = 0, t = 0, e = 0
      const j1 = Math.min(H, Math.ceil(y * S + S)), i1 = Math.min(W, Math.ceil(x * S + S)); let N = 0
      for (let j = Math.floor(y * S); j < j1; j++) for (let i = Math.floor(x * S); i < i1; i++) { const n = j * W + i, k = a[n]; N++; if (k <= .004) continue; const o = z[n], gx = (Z(i + 1, j, o) - Z(i - 1, j, o)) * S / 2 * steep, gy = (Z(i, j + 1, o) - Z(i, j - 1, o)) * S / 2 * steep, l = 1 / Math.sqrt(gx * gx + gy * gy + 1); A += k; R += this.c[0][n] * k; G += this.c[1][n] * k; B += this.c[2][n] * k; nx -= gx * l * k; ny -= gy * l * k; nz += l * k; g += this.g[n] * k; t += this.t[n] * k; e += this.e[n] * k }
      if (A <= 0) continue; const q = (y * w + x) * 4, l = 1 / (Math.hypot(nx, ny, nz) || 1), u = v => Math.round(255 * Math.pow(clamp(v / A), 1 / 2.2)); col[q] = u(R); col[q + 1] = u(G); col[q + 2] = u(B); col[q + 3] = Math.round(255 * clamp(A / N)); map[q] = Math.round(127.5 + 127.5 * nx * l); map[q + 1] = Math.round(127.5 + 127.5 * ny * l); map[q + 2] = Math.round(255 * clamp(g / A * Math.pow(Math.hypot(nx, ny, nz) / A, 6))); e /= A; t /= A; map[q + 3] = e > .02 ? 128 + Math.round(127 * clamp(e)) : Math.round(127 * clamp(t)) }
    const gw = Math.ceil(w / grid) + 1, gh = Math.ceil(h / grid) + 1, high = []; for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { let v = 0, k = 0; const G = Math.min(grid, 12); for (let q = -G; q <= G; q += 2) for (let p = -G; p <= G; p += 2) { const n = this.at(i * grid - this.ox + p, j * grid - this.oy + q); if (n >= 0 && a[n] > .3) { v += z[n]; k++ } } high.push(k ? Math.round(v / k) : null) }
    return {w, h, ox: this.ox, oy: this.oy, col, map, grid, gw, gh, high}
  }
}
// How far every dot of a mask is from its edge.
function far(m, w, h) { const I = 1e6, d = new Float32Array(w * h), one = (n, get, set) => { const v = new Int32Array(n), z = new Float64Array(n + 1), f = new Float64Array(n); for (let i = 0; i < n; i++) f[i] = get(i); let k = 0; z[0] = -1e12; z[1] = 1e12; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r) } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e12 } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = q - v[k]; set(q, r * r + f[v[k]]) } }
  for (let i = 0; i < w * h; i++) d[i] = m[i] ? I : 0; if (!w || !h) return d
  for (let x = 0; x < w; x++) one(h, j => d[j * w + x], (j, v) => { d[j * w + x] = v }); for (let y = 0; y < h; y++) one(w, i => d[y * w + i], (i, v) => { d[y * w + i] = v }); for (let i = 0; i < w * h; i++) d[i] = Math.sqrt(d[i]); return d }
export function blur(z, a, W, H, r) { let v = new Float32Array(W * H), k = new Float32Array(W * H); for (let i = 0; i < v.length; i++) { k[i] = a[i] > .3 ? 1 : 0; v[i] = z[i] * k[i] } const pass = (s, dx) => { const o = new Float32Array(W * H), [n, m, p, q] = dx ? [H, W, W, 1] : [W, H, 1, W]; for (let j = 0; j < n; j++) { let sum = 0; const b = j * p; for (let i = 0; i <= r && i < m; i++) sum += s[b + i * q]; for (let i = 0; i < m; i++) { o[b + i * q] = sum; if (i + r + 1 < m) sum += s[b + (i + r + 1) * q]; if (i - r >= 0) sum -= s[b + (i - r) * q] } } return o }; for (let n = 0; n < 2; n++) { v = pass(pass(v, true), false); k = pass(pass(k, true), false) } for (let i = 0; i < v.length; i++) v[i] = k[i] > .5 ? v[i] / k[i] : z[i]; return v }
// A body out of egg shapes that flow into each other: [x, y, z, a, b, c, turn]. Gives its height at a place.
export const clay = (eggs, k = 10) => { const e = eggs.map(([x, y, z, a, b, c, t = 0]) => [x, y, z, a, b, c, Math.cos(t * Math.PI / 180), Math.sin(t * Math.PI / 180)]); return (x, y) => { let best = -1e3; for (const [ex, ey, ez, a, b, c, co, si] of e) { const dx = x - ex, dy = y - ey, u = (dx * co + dy * si) / a, v = (-dx * si + dy * co) / b, t = 1 - u * u - v * v, z = t > 0 ? ez + c * Math.sqrt(t) : ez + c * Math.max(-3, t) * 1.4, h = Math.max(k - Math.abs(best - z), 0) / k; best = Math.max(best, z) + h * h * k * .25 } return best } }
// Which way the hair lies: from a few arrows [x, y, dx, dy].
export const flows = (arrows, p = 1.6) => { const l = arrows.map(([x, y, dx, dy]) => { const n = Math.hypot(dx, dy); return [x, y, dx / n, dy / n] }); return (x, y) => { let u = 0, v = 0; for (const [ax, ay, dx, dy] of l) { const w = 1 / Math.pow((x - ax) ** 2 + (y - ay) ** 2 + 60, p); u += dx * w; v += dy * w } return [u, v] } }
