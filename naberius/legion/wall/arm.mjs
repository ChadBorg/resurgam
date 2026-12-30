// arm.mjs: the arm of the beast behind the wall. Bones in space, flesh and fur round them, seen from the front. A wolf's foreleg grown into a hand.
// x to the right, y down, z out of the wall towards whoever looks. f: where the hand points, u: the back of the hand, s: across it
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(...a), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, mix = (a, b, t) => add([a[0] * (1 - t), a[1] * (1 - t), a[2] * (1 - t)], b, t)
export const turn = (v, k, a) => { const c = Math.cos(a), n = Math.sin(a), w = cross(k, v), d = dotp(k, v) * (1 - c); return [v[0] * c + w[0] * n + k[0] * d, v[1] * c + w[1] * n + k[1] * d, v[2] * c + w[2] * n + k[2] * d] }
export const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 3.3) * 43758.5453; return s - Math.floor(s) }
export const FUR = 1, NAIL = 2, PAD = 3, LOCK = 4, RAW = 5, CORD = 6, SINEW = 7
// The toes from the outside in: where they begin across the hand, how far they stand apart, how long and thick they are, how long the nail is
export const TOES = [{s: -1, out: -.36, l: .82, r: .9, n: .92}, {s: -.34, out: -.1, l: 1.05, r: 1, n: 1.08}, {s: .32, out: .12, l: 1, r: 1.02, n: 1}, {s: .96, out: .38, l: .8, r: .94, n: .9}]
// pose: {wrist, elbow, f, u, size, spread, curl: [knuckle, middle, tip] for all or for each toe, bend: how much a nail is bent, chipped: which nail has lost its point, thumb}
// one nail from its root at o: dir(q) gives the way at the angle q. thick: at the root. It keeps its thickness for two thirds and only then comes to a point
export function horn(o, dir, q, reach, thick, bend, id, {N = 14, chip = 1, part = NAIL} = {}) { const B = [], line = [o], r = n => thick * Math.pow(1 - Math.min(1, n / N), .5) + .3; for (let n = 0; n < N * chip; n++) { const to = add(o, dir(q), reach / N); B.push({a: o, b: to, ra: r(n), rb: chip < 1 && n >= N * chip - 1 ? r(n + 1) * .8 : r(n + 1), part, id, n: n / N}); o = to; line.push(o); q += bend / N } return [B, line] }
export function bones(p) {
  const k = p.size ?? 1, B = [], f = unit(p.f), u = unit(sub(p.u, f.map(v => v * dotp(p.u, f)))), s = cross(f, u), put = (a, b, ra, rb, part, more = {}) => B.push({a, b, ra: ra * k, rb: rb * k, part, ...more}), at = (F, S, U) => add(add(add(p.wrist, f, F * k), s, S * k), u, U * k)
  // the forearm: two bones side by side under the skin, thick with muscle below the elbow, all sinew above the wrist
  const e = p.elbow, w = p.wrist, along = unit(sub(w, e)), side = unit(cross(along, u)), back = cross(side, along), L = len(sub(w, e)), g = (t, S, U) => add(add(add(e, along, L * t), side, S * k), back, U * k)
  // p.tied: where a cord cuts in, as [place along the arm, how deep]. There it's thin, and beside it the flesh swells. p.slim: pulled long like a sleeve
  const slim = p.slim ?? 1, pinch = t => slim * (p.lost ? Math.min(1, .62 + .8 * Math.max(0, t)) : 1) * (p.tied || []).reduce((m, [c, much]) => { const d = (t - c) * L / k; return m * (1 - much * Math.exp(-d * d / 5) + (p.swell ?? .55) * much * (Math.exp(-((d - 6) ** 2) / 9) + Math.exp(-((d + 6) ** 2) / 9))) }, 1), thick = (t, l) => { for (let q = 1; q < l.length; q++) if (t <= l[q][0] || q === l.length - 1) { const [a, ra] = l[q - 1], [b, rb] = l[q], u = Math.max(0, Math.min(1, (t - a) / (b - a))); return ra + (rb - ra) * u } }
  const tube = (l, S, U) => { const n = p.tied ? 40 : 10, t0 = l[0][0], t1 = l[l.length - 1][0], r = t => thick(t, l) * pinch(t), c = (v, t) => (v[0] + (v[1] - v[0]) * (t - t0) / (t1 - t0)) * pinch(t); for (let q = 0; q < n; q++) { const a = t0 + (t1 - t0) * q / n, b = t0 + (t1 - t0) * (q + 1) / n; put(g(a, c(S, a), c(U, a)), g(b, c(S, b), c(U, b)), r(a), r(b), FUR, {id: "arm", t0: a, t1: b}) } }
  tube([[-.1, 16], [.22, 17.5], [.6, 10.6], [1, 7.6]], [0, 0], [-.5, 0]); tube([[.35, 8.6], [1, 5.6]], [5, 3], [5, 2]); tube([[.3, 8.6], [1, 5.4]], [-6, -3.2], [3, 1.6])
  put(at(-3, -4.5, 1), at(3, -4.8, 1.5), 7, 7, FUR, {id: "wrist"}); put(at(-3, 4.5, 1), at(3, 4.8, 1.5), 7, 7, FUR, {id: "wrist"})          // the wrist: a broad knot of small bones
  const nails = [], tufts = [], ends = []
  TOES.forEach((t, i) => {
    const c = p.curl[0].length ? p.curl[i] : p.curl, a = t.out * (p.spread ?? 1) + (p.aside?.[i] ?? 0), dir = turn(f, u, -a), ax = turn(unit(cross(u, dir)), dir, p.roll?.[i] ?? 0), bend = q => turn(dir, ax, q), root = at(2, t.s * 7.4, 2), m = at(21 + 3.5 * (1 - t.s * t.s), t.s * 13.6, 3.5)
    put(root, m, 6.2, 7.2 * t.r, FUR, {id: "hand"})          // the long bone in the hand, one sees it under the skin
    const long = p.long?.[i] ?? 1, j1 = add(m, bend(c[0]), 12.5 * t.l * k * long), j2 = add(j1, bend(c[0] + c[1]), 11 * t.l * k * long); put(m, j1, 7.2 * t.r * (p.thin ?? 1), 6.5 * t.r * (p.thin ?? 1), FUR, {id: "toe" + i}); put(j1, j2, 6.9 * t.r * (p.thin ?? 1), (p.taper ?? 6.3) * t.r, FUR, {id: "toe" + i, last: 1}); tufts.push([j2, bend(c[0] + c[1]), ax, t.r])
    put(add(j2, bend(c[0] + c[1] + 1.4), 2.2 * k), add(j2, bend(c[0] + c[1] + .5), 3.4 * k), Math.min(4.6, (p.taper ?? 6.3) * .73) * t.r, Math.min(4.4, (p.taper ?? 6.3) * .7) * t.r, PAD, {id: "toe" + i})
    ends.push({at: j2, dir: bend(c[0] + c[1]), ax, r: 6.3 * t.r * k})
    if (p.torn !== i) { const [N, line] = horn(p.low ? add(add(j2, bend(c[0] + c[1] + 1.5), p.low * k), bend(c[0] + c[1]), -1.5 * k) : add(j2, bend(c[0] + c[1] + c[2] - .5), 1.6 * k), bend, c[0] + c[1] + c[2], 30 * t.n * k * (p.nails ?? 1) * (p.nailLong?.[i] ?? 1), (p.root ?? 3.5) * t.r * k, p.bend ?? 1.25, "nail" + i, {chip: p.chipped === i ? .66 : 1}); B.push(...N); nails.push(line) } else nails.push([j2, j2])
  })
  { // the thumb: a wolf's dewclaw, grown long: sits far back on the inside
    const c = p.thumb ?? [.5, .6, .5], sg = p.flip ? 1 : -1, dir = turn(f, u, -sg * (p.thumbOut ?? .95)), ax = unit(cross(u, dir)), bend = q => turn(dir, ax, q), m = at(p.thumbAt ?? 6, sg * 9, 0), j0 = add(m, bend(c[0]), 11 * k), j1 = add(j0, bend(c[0] + c[1] * .5), 8 * k); put(m, j0, 6.8, 6, FUR, {id: "thumb"}); put(j0, j1, 6, 5.3, FUR, {id: "thumb"}); let q = c[0] + c[1], o = j1; const N = 8, line = [o]
    for (let n = 0; n < N; n++) { const to = add(o, bend(q), 23 * k * (p.nails ?? 1) / N), r = n => 3.2 * Math.pow(1 - n / N, .62) + .3; put(o, to, r(n), r(n + 1), NAIL, {id: "nailT", n: n / N}); o = to; line.push(o); q += 1.2 / N }
    nails.push(line)
  }
  // the fur stands off in locks, wet and pointed, always towards the hand: long behind the arm, short on the back of the hand, a tuft at the root of every nail
  const locks = (n, seed, where) => { for (let q = 0; q < n; q++) { const [o, d, l, r] = where(rnd(q, seed), rnd(q, seed + 1), rnd(q, seed + 2), rnd(q, seed + 3)), sag = p.sag ?? [0, .25, 0], h = add(add(o, d, l * k * .55), sag, l * k * .2); put(o, h, r, r * .7, LOCK, {id: "lock"}); put(h, add(add(o, d, l * k), sag, l * k * .6), r * .7, .3, LOCK, {id: "lock"}) } }
  if (p.fur !== 0) {
    locks(p.fur ?? 64, 11, (a, b, c, d) => { const t = a * .93, w2 = b * 6.283, R = ((t < .3 ? 17 : 17 - (t - .3) * 11.5) - 1) * pinch(t), n = add([side[0] * Math.cos(w2), side[1] * Math.cos(w2), side[2] * Math.cos(w2)], back, Math.sin(w2)), long = Math.sin(w2) < -.1 ? 1.35 : .9; return [add(add(e, along, L * t), n, R * k), unit(add(along, n, (.42 + .3 * d) * (p.bristle ?? 1))), (p.tied || []).some(([T]) => t > T - (p.bare ?? .085) && t < T + .4 * (p.bare ?? .085)) ? .1 : (7 + 7 * c) * long * (p.tied ? .8 : 1), (p.tied || []).some(([T]) => t > T - (p.bare ?? .085) && t < T + .4 * (p.bare ?? .085)) ? .1 : 2.2 + 1.2 * d] })
    tufts.forEach(([o, d, ax, r], q) => { const up = cross(ax, d); for (let n = 0; n < 6; n++) { const w2 = n * 1.05 + rnd(q, n), v = add([ax[0] * Math.cos(w2), ax[1] * Math.cos(w2), ax[2] * Math.cos(w2)], up, Math.sin(w2)), a = add(o, v, 4.4 * r * k), l = 4 + 3 * rnd(n, q + 70), h = add(a, unit(add(d, v, .1)), l * k); put(a, h, 2, .4, LOCK, {id: "tuft"}) } })
    locks(p.back ?? 16, 31, (a, b, c, d) => { const S = (a * 2 - 1) * 13; return [at(4 + 15 * b, S, 7.5 - Math.abs(S) * .22), unit(add(f, u, (.3 + .2 * d) * (p.bristle ?? 1))), 5 + 4 * c, 1.8 + .7 * d] })
  }
  return {B, nails, ends, f, u, s, along, side, back, L, g: (t, a, R) => add(add(add(e, along, L * t), side, Math.cos(a) * R * k), back, Math.sin(a) * R * k), at}
}
// Draws the bones into dots: how near, which way the surface looks, what it is, and how far along the bone
export function cast(B, W, H, far = 0, mid = [W / 2, H / 2]) {
  const n = W * H, o = {W, H, z: new Float32Array(n).fill(-1e9), nx: new Float32Array(n), ny: new Float32Array(n), nz: new Float32Array(n), part: new Uint8Array(n), bone: new Int16Array(n).fill(-1), t: new Float32Array(n), v: new Float32Array(n)}
  const see = a => { const g = 1 + a[2] * far; return [mid[0] + (a[0] - mid[0]) * g, mid[1] + (a[1] - mid[1]) * g, a[2], g] }
  B.forEach((b, id) => { const A = see(b.a), C = see(b.b), L = Math.hypot(C[0] - A[0], C[1] - A[1], C[2] - A[2]), N = Math.max(1, Math.ceil(L / .6)); for (let q = 0; q <= N; q++) { const t = q / N, x = A[0] + (C[0] - A[0]) * t, y = A[1] + (C[1] - A[1]) * t, z = A[2] + (C[2] - A[2]) * t, r = b.ra * A[3] * (1 - t) + b.rb * C[3] * t; for (let Y = Math.max(0, Math.ceil(y - r)); Y <= Math.min(H - 1, y + r); Y++) for (let X = Math.max(0, Math.ceil(x - r)); X <= Math.min(W - 1, x + r); X++) { const dx = X - x, dy = Y - y, h = r * r - dx * dx - dy * dy; if (h < 0) continue; const d = Math.sqrt(h), i = Y * W + X; if (z + d > o.z[i]) { o.z[i] = z + d; o.nx[i] = dx / r; o.ny[i] = dy / r; o.nz[i] = d / r; o.part[i] = b.part; o.bone[i] = id; o.t[i] = t; o.v[i] = (dx * (C[1] - A[1]) - dy * (C[0] - A[0])) / (Math.hypot(C[0] - A[0], C[1] - A[1]) || 1) } } } })
  return o
}
