// den.mjs: what every act with the arm shares: the hole, and the grooves
import {W, H, N, BRICKS, soft, clamp, rnd, FRESH, MEAT, FIRE, JOINTS} from "./kit.mjs"
export const HOLE = [203, 93, 38, 35]
// The hole goes along the stones, but none of them breaks straight: what stands at the edge is broken off slantwise, each at its own angle, some are out altogether, some stick in. No straight line is longer than one stone
export function hole() {
  const open = new Uint8Array(N), d2 = (x, y) => { const a = Math.atan2(y - HOLE[1], x - HOLE[0]); return Math.hypot((x - HOLE[0]) / HOLE[2], (y - HOLE[1]) / HOLE[3]) * (1 + .3 * (soft(Math.cos(a) * 2.4 + 9, Math.sin(a) * 2.4 + 9) - .5)) }, own = new Int16Array(N).fill(-1)
  BRICKS.forEach((b, n) => { for (let y = b.y; y < b.y + b.h; y++) for (let x = Math.max(0, b.x); x < Math.min(W, b.x + b.w); x++) if (y >= 0 && y < H) own[y * W + x] = n
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, m = d2(cx, cy) + (rnd(b.x, b.y) - .5) * .16; if (m > 1.3) return; let cut = () => true
    if (m > .72) { const out = Math.atan2(cy - HOLE[1], (cx - HOLE[0])), a = out + (rnd(b.x, b.y + 3) - .5) * 1.7, k = (1.02 - m) * b.w * .9, c = Math.cos(a), s = Math.sin(a); cut = (x, y) => (x - cx) * c + (y - cy) * s * 1.25 + 2.2 * (soft(x * .4, y * .4 + n) - .5) < k }
    for (let y = b.y; y < b.y + b.h; y++) for (let x = Math.max(0, b.x); x < Math.min(W - 2, b.x + b.w); x++) if (y > 30 && y < 189 && cut(x, y)) open[y * W + x] = 1 })
  // the mortar between two stones is gone where both are
  for (let r = 0; r < 3; r++) for (let y = 32; y < 188; y++) for (let x = 1; x < W - 3; x++) { const i = y * W + x; if (own[i] >= 0 || open[i]) continue; if (d2(x, y) < .8 || (open[i - 1] && open[i + 1]) || (open[i - W] && open[i + W]) || (d2(x, y) < 1.15 && open[i - 1] + open[i + 1] + open[i - W] + open[i + W] > 1)) open[i] = 1 }
  // only what hangs together with the middle
  const seen = new Uint8Array(N), todo = [HOLE[1] * W + HOLE[0]]; seen[todo[0]] = 1; while (todo.length) { const i = todo.pop(); for (const j of [i - 1, i + 1, i - W, i + W]) if (open[j] && !seen[j]) { seen[j] = 1; todo.push(j) } }
  return seen
}
// A groove is a dent. Black inside, a thin light edge only below, where the light from above falls on it, broken off at every joint. All run the same way, each ends under its nail.
// way: [[x, y] of the nail, how far back, how wide, ember: how warm its bottom still is near the nail]
export function carve({put, open}, WAYS, [dx, dy]) {
  const deep = new Float32Array(N), L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy * Math.sign(ux || 1), ny = ux * Math.sign(ux || 1), D = new Float32Array(N), A = new Float32Array(N), U = new Float32Array(N), E = new Float32Array(N)
  const near = JOINTS.reduce((l, j) => { for (let k = -4; k <= 4; k++) if (j + k >= 0 && j + k < H) l[j + k] = Math.min(l[j + k], Math.abs(k)); return l }, Array(H).fill(9))
  // in every stone the cut sits a little elsewhere; at every joint it crosses the corner of the stone is gone, a bite wider than the cut
  WAYS.forEach(([[x1, y1], far, w0, ember], q) => { for (let y = 31; y < 189; y++) for (let x = 0; x < W; x++) { const px = x - x1, py = y - y1, s = px * ux + py * uy; if (s < -4 || s > far) continue; const u = clamp(s / far), r = JOINTS.findLastIndex(j => j <= y), step = s < 8 ? 0 : (rnd(r, q * 5 + 1) - .5) * 4.4, bite = Math.max(0, 1 - near[y] / 3.4) * (rnd(r + (y - JOINTS[r] > 5 ? 1 : 0), q * 3) > .35 ? 4.2 : 1) * (.4 + soft(x * .3, q)), w = w0 * (s < 0 ? 1 + s / 4 : Math.min(1, .5 + s / 12)) * (1 - u) ** .7 * (.62 + .85 * soft(s * .16, q * 7)) + bite * (1 - u) ** .5 + 1.5 * (soft(s * .7, q * 5) - .5), v = px * nx + py * ny - 2 * Math.sin(u * Math.PI) - step; if (w > .5 && Math.abs(v) < w && 1 - Math.abs(v) / w > D[y * W + x]) { const i = y * W + x; D[i] = 1 - Math.abs(v) / w; A[i] = v / w; U[i] = s; E[i] = ember * clamp(1.15 - s / 46) } } })
  const down = ny > 0 ? 1 : -1
  for (let i = 0; i < N; i++) if (D[i] > 0 && !open[i]) { const x = i % W, y = Math.floor(i / W), a = A[i] * down, rough = soft(x * .34, y * .34); deep[i] = D[i]; if (E[i] > .15 && Math.abs(a) < .34) { const v = E[i] * (1.5 + 3 * soft(x * .2, y * .2)) - .9; if (v > .5) { put(x, y, FIRE, v); continue } } put(x, y, FRESH, a > .22 ? 1.2 + 3.1 * (a - .22) + 2.4 * (rough - .5) : a < -.72 && rough > .55 ? 1.6 : 0) }
  for (let y = 32; y < 188; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (deep[i] || open[i]) continue; if (deep[i - W] > 0 && near[y] > 1 && soft(x * .26, y * .26) > .4) put(x, y, FRESH, 4 + 2.6 * soft(x * .4, y)) }
  return deep
}
