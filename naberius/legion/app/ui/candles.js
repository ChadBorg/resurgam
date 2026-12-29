// Red wax candles, all over the cave: different heights, grown together, wax run down the rock. And their flames.
import {MAT as M, F, Sheet, grain, soft} from "./paint.js"
// x and y: where it stands (screen blocks, the foot). h and w: how big. z: how near. One light for each group.
export const GROUPS = (cx, gy) => [
  {x: cx - 88, y: gy + 8, z: 30, k: 2.1, r: 30, list: [[-13, -3, 15, 5], [-6, -6, 25, 6], [2, -2, 18, 6], [9, 2, 10, 5], [-10, 4, 8, 5]]},
  {x: cx + 86, y: gy + 9, z: 30, k: 2.1, r: 30, list: [[-11, 1, 11, 5], [-4, -5, 22, 6], [4, -3, 28, 6], [11, 2, 15, 5], [1, 4, 8, 6]]},
  {x: cx - 104, y: 129, z: 16, k: 1.9, r: 24, list: [[-3, 0, 13, 5], [4, 0, 8, 4]]},
  {x: cx + 107, y: 117, z: 16, k: 1.9, r: 24, list: [[-4, 0, 9, 4], [2, 0, 15, 5]]},
  {x: cx - 63, y: gy - 25, z: 10, k: 1.7, r: 25, list: [[-5, -1, 13, 5], [1.6, 1, 7, 5], [6, -1.4, 9, 4]]},
  {x: cx + 70, y: gy - 41, z: 10, k: 1.7, r: 26, list: [[-5, .4, 8, 5], [1.4, -1.4, 11, 4], [2.6, 1.8, 4, 4]]},
  {x: cx - 38, y: gy + 17, z: 40, k: 1.5, r: 27, list: [[-4, 0, 8, 6], [4, 2, 5, 6]]},
  {x: cx + 42, y: gy + 18, z: 40, k: 1.5, r: 27, list: [[0, 0, 10, 6], [-8, 2, 5, 5]]},
  {x: cx - 52, y: gy - 71, z: 20, k: 1.3, r: 20, list: [[0, 0, 8, 5]]},
  {x: cx + 52, y: gy - 71, z: 20, k: 1.3, r: 20, list: [[0, 0, 6, 5]]}]
// One candle. Its rim has melted in one place, there the wax runs over, and every run ends in a drop.
export function wax(h, w, seed = 1) {
  const s = new Sheet(w + 22, h + 16, (w + 22) / 2, h + 8), W = w * F / 2, H = Math.round(h * F), g = i => grain(seed * 7 + i, seed + 3 * i), lean = (g(1) - .5) * Math.min(5, H * .09), at = y => lean * Math.pow(-y / H, 2), put = (x, y, nx, ny, l) => s.put(Math.round(x) + s.ox, Math.round(y) + s.oy, M.cwax, nx, ny, l)
  s.group(() => {
    // what has run down and grown cold round its foot
    for (let y = -4; y < 9; y++) for (let x = -Math.ceil(W + 13); x <= W + 13; x++) { let d = Math.hypot(x / (W + 5), (y - 1) / 3.4); for (let k = 0; k < 5; k++) d = Math.min(d, Math.hypot((x - (g(k + 20) - .5) * 2 * (W + 7)) / (3.5 + 4 * g(k + 30)), (y - 2 - 3 * g(k + 40)) / (1.6 + 1.6 * g(k + 50)))); if (d < 1) put(x, y, x / (W + 9), -.75, d > .74 ? -1.6 : d < .4 ? .6 : -.2) }
  }, M.cwax, -5)
  s.group(() => {
    for (let y = -H; y <= 2; y++) { const half = W * (1 + .07 * Math.sin(y * .13 + seed) + .16 * Math.max(0, 1 + (y - 2) / 8)), c = at(y); for (let x = Math.ceil(c - half); x < c + half; x++) { const n = (x + .5 - c) / half, top = y + H, glow = Math.max(0, 3 - Math.floor(top / 4)) * .8; put(x, y, n * .92, 0, glow + (n > -.62 && n < -.3 ? .9 : 0) + (n > .72 ? -.9 : 0) - (y > -3 ? .5 : 0)) } }
    const n = 3 + Math.floor(g(9) * 3); for (let k = 0; k < n; k++) {                    // the runs
      const u = (k + .5) / n * 2 - 1 + (g(k + 60) - .5) * .4, r = k % 2 ? 1 : 1.6, len = H * (.22 + .62 * g(k + 70)); let y = -H - 1; for (; y < -H + len; y++) { const x = at(y) + u * (W + .8); for (let q = -Math.round(r); q <= Math.round(r); q++) put(x + q, y, q * .5, 0, (q < 0 ? 1.9 : q > 0 ? -1.1 : 1) + Math.max(0, 2 - (y + H) / 6)) }
      const x = at(y) + u * (W + .8); for (let b = -2; b <= 3; b++) for (let q = -2; q <= 2; q++) if (Math.hypot(q, b - .5) < 2.5) put(x + q, y + b, q * .4, b * .3, q < 0 && b < 1 ? 2.4 : b > 1 ? -1.2 : .8) }
    for (let y = -4; y <= 3; y++) for (let x = -Math.ceil(W) - 1; x <= W + 1; x++) { const d = Math.hypot((x + .5) / (W + .6), y / 2.6); if (d < 1) put(x + at(-H), y - H, 0, -.4, d > .66 ? (y > 0 ? 3.6 : 2.6) : y < 0 ? 1 : 4.4) }      // the rim, and the molten wax inside it
  }, M.cwax, -5)
  const x = Math.round(at(-H)); for (let y = -5; y < 0; y++) s.put(x + s.ox, y - H + s.oy, y < -3 ? M.flame : M.dark, 0, 0, y < -3 ? -.5 : 0)
  s.more = {x: x / F, y: -(H + 4) / F}; return s
}
// The flame: twelve pictures of each size, drawn from its outline. own: it burns in the letter's colour. size: 0 ducked, 1 small, 2 tall
const BELLY = [[0, .34], [.1, .74], [.24, 1], [.4, .9], [.56, .64], [.72, .37], [.86, .17], [1, .04]]
const KEYS = [[0, 1, 0], [.5, 1.04, .3], [.9, .98, .7], [.6, .9, .3], [0, .94, -.4], [-.5, 1.06, -.2], [-1, 1, .3], [-.7, .9, .8], [-.2, 1.1, .5], [.3, 1.14, -.3], [.2, .96, -.8], [-.1, 1.02, 0]]      // lean, height, wave
export function flame(size, i, own) {
  const s = new Sheet(16, 18, 8, 16), [lean, tall, wave] = KEYS[i % 12], H = [6, 14, 21][size] * tall, W = [2.8, 4, 5.2][size] * (1.06 - .1 * (tall - 1)), m = own ? M.ember : M.flame
  const half = t => { for (let k = 1; k < BELLY.length; k++) if (t <= BELLY[k][0]) { const [a, b] = BELLY[k - 1], [c, d] = BELLY[k]; return W * (b + (d - b) * (t - a) / (c - a)) } return 0 }, mid = t => lean * 3.4 * t * t + wave * 1.5 * Math.sin(t * 5.2) * t
  for (let y = 0; y < H; y++) { const t = (y + .5) / H, w = half(t), c = mid(t); for (let x = Math.floor(c - w); x <= c + w; x++) { const d = Math.abs(x + .5 - c) / Math.max(.6, w), v = Math.min(1, (1 - d) * 1.5) * (t < .1 ? .5 : t < .52 ? 1 : 1.35 - t * .85) * Math.min(1, w / 2); s.put(x + s.ox, s.oy - y, m, 0, 0, v > .86 ? 4 : v > .54 ? 2 : v > .26 ? .8 : -1) } }
  if (size && i % 4 === 2) { const x = Math.round(mid(1) + lean), y = Math.round(H + 2); s.put(x + s.ox, s.oy - y, m, 0, 0, -1); s.put(x + s.ox, s.oy - y - 1, m, 0, 0, -1) }      // a piece comes loose
  return s
}
