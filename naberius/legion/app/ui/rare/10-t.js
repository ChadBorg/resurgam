// What has grown there in all that time: a tree that holds the chair. Its roots flow like wax, they meet, grow into one, and part again, and so there are holes like eyes between them.
// Every point of it knows from when on it's there (born), so it grows from one picture to the next without being drawn again. k: 0 a seed, 1 it's as wide as the screen
import {MAT as M, grain, smooth, soft} from "../paint.js"
import {G, UW, UH, UX} from "./10-a.js"
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, at = (t, k) => { const n = t.length - 1, i = Math.min(n - 1, Math.floor(k * n)); return lerp(t[i], t[i + 1], k * n - i) }
// Points one step apart, or one sees each of them
const even = p => { const o = [p[0]]; let rest = 0; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], q = Math.hypot(c - a, d - b); let t = .5 - rest; for (; t <= q; t += .5) o.push([a + (c - a) * t / q, b + (d - b) * t / q]); rest = q - (t - .5) } o.push(p.at(-1)); return o }
const strand = (p, w, from, to, o = {}) => ({p: even(smooth(p, 9, false)), w, from, to, z: 0, lift: 0, fat: .16, ...o})
// Laid over each other by height, so what crosses grows together
export function* weave(L) {
  const n = UW * UH, z = new Float32Array(n).fill(-1e9), born = new Float32Array(n).fill(9), data = new Uint8Array(n * 4)
  for (const [id, l] of L.entries()) {
    if (id % 6 === 5) yield
    const P = l.p; let run = 0; for (let i = 0; i < P.length; i++) {
      const [x, y] = P[i], [a, b] = P[Math.max(0, i - 1)], [c, d] = P[Math.min(P.length - 1, i + 1)], q = Math.hypot(c - a, d - b) || 1, u = (c - a) / q, v = (d - b) / q, k = i / (P.length - 1), r = Math.max(.62, at(l.w, k) * (1 + (l.w[0] > 3 ? .28 : .1) * (soft(run * .05 + id * 7, id) - .5) * 2)); run += Math.hypot(x - a, y - b)
      const R = Math.ceil(r), tb = lerp(l.from, l.to, k); for (let Y = Math.max(0, Math.floor(y) - R); Y <= Math.min(UH - 1, Math.floor(y) + R + 1); Y++) for (let X = Math.max(0, Math.floor(x) - R); X <= Math.min(UW - 1, Math.floor(x) + R + 1); X++) {
        const e = X + .5 - x, f = Y + .5 - y, s = (e * e + f * f) / (r * r); if (s >= 1) continue; const h = l.z + r * .9 * Math.sqrt(1 - s), j = Y * UW + X, side = (f * u - e * v) / r; if (h <= z[j]) continue
        // the bark lies in long folds along it, deeper where it's thick
        const fold = r > 2 ? Math.sin(side * (r > 7 ? 9 : 6) + 2.2 * soft(run * .05, id * 3.1) + id) : 0, deep = fold > .55 ? -.5 - .14 * Math.min(r, 8) : fold < -.6 ? .35 : 0, rough = r > 2.4 ? (grain(X * 3 + id, Y) - .5) * .5 : 0
        z[j] = h; born[j] = tb + l.fat * Math.abs(side) * Math.min(1, r / 7); const i4 = j * 4; data[i4] = l.m || G.bark; data[i4 + 1] = clamp(127.5 + 127.5 * (e / r * .95 + (fold > .55 ? .2 : 0)), 0, 255); data[i4 + 2] = clamp(127.5 + 127.5 * (f / r * .95), 0, 255); data[i4 + 3] = clamp(128 + 16 * (l.lift + deep + rough), 1, 255)
      }
    }
  }
  yield
  // Where one lies on another there's a shadow on the lower one, and round all of it a dark line
  const was = Float32Array.from(z), more = []; for (let y = 0; y < UH; y++) for (let x = 0; x < UW; x++) { const j = y * UW + x; let top = -1e9, b = 9; for (const [e, f] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const X = x + e, Y = y + f; if (X < 0 || Y < 0 || X >= UW || Y >= UH) continue; const t = Y * UW + X; if (was[t] > top) { top = was[t]; b = born[t] } } if (top < -1e8) continue; if (was[j] < -1e8) { more.push([j, b]); continue } if (top > was[j] + 2.2) data[j * 4 + 3] = Math.max(1, data[j * 4 + 3] - 34) }
  for (const [j, b] of more) { data.set([M.dark, 128, 128, 112], j * 4); born[j] = b + .004 } return {w: UW, h: UH, ox: 0, oy: 0, data, born}
}
// ---- the net on both sides of him, like the one over the temple door: it leaves him an opening. For each height: where it begins and where it ends, counted from the middle
const ROWS = [30, 50, 74, 100, 126, 148, 166, 181, 194, 206], IN = [20, 50, 70, 75, 67, 59, 62, 71, 84, 102], OUT = [40, 82, 108, 120, 126, 138, 152, 168, 182, 190]
function net(d) {
  const L = [], g = (a, b) => grain(a + (d > 0 ? 40 : 0), b + 77), N = 11, way = []; for (let i = 0; i < N; i++) way.push(ROWS.map((_, r) => clamp((i + .5) / N + .1 * (g(i * 3 + 1, r) - .5))))
  // neighbours meet and part again: that's where the holes come from
  for (let r = 1; r < ROWS.length - 1; r++) for (let i = (r + (d > 0 ? 1 : 0)) % 2; i < N - 1; i += 2) if (g(i, r + 50) > .22) { const m = (way[i][r] + way[i + 1][r]) / 2; way[i][r] = m - .008; way[i + 1][r] = m + .008 }
  const X = (u, r) => UX + d * lerp(IN[r], OUT[r], u), Y = (u, r, i) => ROWS[r] + 7 * (g(i, r + 20) - .5) - (r > 6 ? 5 * Math.sin(u * 3) : 0) + (r < 3 ? 14 * u : 0)
  way.forEach((u, i) => { const main = [1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0][i], w = main ? [6, 5.4, 5, 5, 4.4, 3] : [2.8, 2.2, 2 + g(i, 1), 1.8, 1.4], t = .16 + .04 * g(i, 2) + .012 * i, stop = main ? ROWS.length : ROWS.length - 1 - Math.floor(2 * g(i, 5)); L.push(strand(u.slice(0, stop).map((v, r) => [X(v, r), Y(v, r, i)]), w, t, t + .42 + .1 * g(i, 3), {z: main ? 0 : 1.4 * g(i, 4), lift: main ? .2 : .5, id: i})) })
  // thin ones from one to the next
  for (let i = 0; i < 26; i++) { const a = Math.floor(g(i, 101) * N), r = 1 + Math.floor(g(i, 102) * (ROWS.length - 3)), b = clamp(a + (g(i, 103) > .5 ? 2 : -2), 0, N - 1); if (a === b) continue; const p = [X(way[a][r], r), Y(way[a][r], r, a)], q = [X(way[b][r + 1], r + 1), Y(way[b][r + 1], r + 1, b)], t = .5 + .24 * g(i, 104); L.push(strand([p, [lerp(p[0], q[0], .4) + d * 3, lerp(p[1], q[1], .5) + 4 * (g(i, 105) - .5)], q], [1.3, .9, 1.2], t, t + .1, {z: 3.4, lift: .8})) }
  // and hairs that hang free
  for (let i = 0; i < 9; i++) { const r = 5 + Math.floor(g(i, 111) * 3), x = X(way[Math.floor(g(i, 112) * 4)][r], r), y = ROWS[r]; L.push(strand([[x, y], [x - d * 3 * g(i, 113), y + 8], [x - d * 2 * g(i, 114), y + 14 + 12 * g(i, 115)]], [.8, .7, .6], .7, .82, {z: 2, lift: .3})) } return L
}
// These lie on the chair itself and hold it: over each arm, under the seat, round a foot. They come when it's in the air
const HOLDS = [[[[122, 118], [133, 122], [144, 121], [150, 129], [147, 140], [139, 150]], [2.6, 2.4, 2, 1.8]], [[[262, 110], [250, 113], [240, 113], [235, 120], [238, 133], [247, 146]], [2.8, 2.4, 2, 1.8]], [[[128, 154], [140, 163], [158, 167], [178, 165], [198, 169], [212, 178], [219, 192]], [3.6, 3, 2.4, 1.8]], [[[256, 152], [246, 161], [234, 164], [224, 160], [219, 151]], [3, 2.4, 1.6, 1]], [[[120, 172], [136, 176], [150, 172], [160, 180], [158, 192]], [3.8, 3.2, 2.6, 2]], [[[262, 172], [247, 178], [236, 174], [224, 181], [228, 194]], [3.8, 3.2, 2.6, 2]], [[[150, 40], [158, 30], [168, 28], [172, 36], [166, 46]], [2.6, 2.2, 1.6]], [[[236, 44], [226, 34], [215, 33], [212, 42], [217, 52]], [2.6, 2.2, 1.6]]]
export const front = () => weave([...net(-1), ...net(1), ...HOLDS.map(([p, w], i) => strand(p, w, .62 + .03 * i, .84 + .02 * i, {z: 5, lift: .7}))])
// ---- behind him: what all of it comes from, its folds as deep as a man, and the crown. It came up out of a crack beside the chair's foot
export const SEED = [UX + 67, 194]
function limbs() {
  const L = [], r = i => grain(i, 911), twigs = []; let id = 0
  const goes = (x, y, dir, long, w, from, deep) => { const p = [[x, y]]; let a = dir; const n = 5; for (let i = 0; i < n; i++) { a += (r(++id) - .5) * .7 + (deep ? -.12 * Math.cos(a) * Math.sign(Math.sin(a) || 1) : 0); x += Math.cos(a) * long / n; y += Math.sin(a) * long / n * .82; p.push([x, y]) } const to = from + .13 + .08 * r(++id), l = strand(p, [w, w * .72, w * .5, Math.max(.6, w * .3)], from, to, {z: -deep * 2, lift: .9 - .1 * deep}); L.push(l); if (deep >= 2) twigs.push(l); if (deep >= 3) return
    for (let i = deep ? 1 : 2; i <= n; i++) { const s = (i + id) % 2 ? 1 : -1; goes(...p[i], a + s * (.45 + .5 * r(++id)), long * (.36 + .2 * r(++id)), w * .5, lerp(from, to, i / n), deep + 1) } }
  for (const [x, y, d, l, w] of [[172, 62, Math.PI + .02, 138, 7], [214, 58, -.06, 140, 7], [176, 46, Math.PI + .2, 118, 5.6], [208, 44, -.5, 120, 5.6], [170, 84, Math.PI - .12, 112, 4.6], [218, 80, .12, 116, 4.6], [186, 34, Math.PI + 1.1, 60, 4.4], [198, 34, -1.05, 62, 4.4]]) goes(x, y, d, l, w, .4 + .06 * r(++id), 0)
  return {L, twigs}
}
export function* back() {
  const {L, twigs} = limbs(), S = [strand([SEED, [UX + 68, 180], [UX + 73, 156], [UX + 71, 130], [UX + 73, 104], [UX + 66, 78], [UX + 50, 54], [UX + 28, 34], [UX + 8, 18], [UX - 10, 2]], [8, 7, 6, 5, 4], 0, .26, {z: 4, fat: .6, lift: .5, own: true})]
  // its body: many of them side by side, close together, that spread at the foot
  for (let i = 0; i < 15; i++) { const u = (i - 7) / 7, g = j => grain(i * 5 + j, 313), t = .12 + .22 * Math.abs(u + .2) + .03 * g(1); S.push(strand([[UX - 2 + u * 34, 8 + 6 * g(6)], [UX - 3 + u * 36, 40], [UX - 4 + u * 42 + 5 * (g(2) - .5), 78], [UX - 4 + u * 54 + 7 * (g(3) - .5), 116], [UX - 2 + u * 76, 148 + 6 * g(4)], [UX + u * 104, 170 + 9 * g(5)], [UX + u * 128, 184 + 10 * g(7)]], [7, 7.4, 7, 6.6, 5.4, 4, 1.4], t, t + .3, {z: -16 - 4 * Math.abs(u), lift: -.5, fat: .1})) }
  const young = []; for (let i = 0; i < 9; i++) { const l = S[0], q = Math.floor(l.p.length * (.3 + .075 * i)), [x, y] = l.p[q], d = i % 2 ? 1 : -1; young.push(strand([[x, y], [x + d * 5, y - 5], [x + d * (9 + 5 * grain(i, 5)), y - 7]], [1.2, .8, .6], .26 * (.3 + .075 * i) + .02, .26 * (.3 + .075 * i) + .08, {z: 5, lift: .8})) }
  const s = yield* weave([...S, ...young, ...L])
  // Leaves sit in clouds at the ends, light on top, with dark holes in them, one can look through
  const {data, born} = s, leaf = (x, y, lift, t, nx, ny) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= UW || y >= UH) return; const j = y * UW + x; data.set([G.leaf, clamp(127.5 + 110 * nx, 0, 255), clamp(127.5 + 110 * ny, 0, 255), clamp(128 + 16 * lift, 1, 255)], j * 4); born[j] = Math.min(born[j] > 8 ? 9 : born[j], t) }
  [...young, ...twigs].forEach((l, i) => { const [x, y] = l.p.at(-1), g = j => grain(i, j + 500); if (i > 8 && g(1) < .3 || Math.hypot(x - 103, y - 17) < 30) return; const w = l.w[0] < 1.3 && i < 9 ? 7 : 9 + 9 * g(2), h = w * .56; for (let j = 0; j < w * 5; j++) { const a = 6.283 * grain(j, i + 3), q = Math.sqrt(grain(j, i + 9)), u = Math.cos(a) * q, v = Math.sin(a) * q; if (soft((x + u * w) * .22, (y + v * h) * .3 + i) < .47) continue; const t = l.to + .03 + .16 * q, d = grain(j, 7) > .5 ? 1 : -1, f = .9 - 1.5 * v - .7 * u + (grain(j, 11) - .5) * .8; leaf(x + u * w, y + v * h, f + .5, t, u * .7, v * .9 - .2); leaf(x + u * w + d, y + v * h + (grain(j, 13) > .6 ? 1 : 0), f, t, u * .7, v * .9); if (grain(j, 17) > .6) leaf(x + u * w + 2 * d, y + v * h + 1, f - .6, t, u, v) } }); return s
}
