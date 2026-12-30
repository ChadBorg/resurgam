// The shadow of one thing on another: his sleeve on his coat, on the velvet of his chair. Red on red can't be told apart without it
import {MAT as M, Sheet} from "./paint.js"
// Close round it all the way, and further off only above it and to both sides, for its lower edge is what the candles on the floor light
const NEAR = [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, -2], [1, -1], [-1, -1], [1, 1], [-1, 1], [3, 0], [-3, 0], [0, -3], [2, -2], [-2, -2]], FAR = [[4, -1], [-4, -1], [0, -5], [5, -3], [-5, -3], [3, -5], [-3, -5], [0, -7], [6, -2], [-6, -2]]
// a: what casts it, on: what it falls on, dx, dy: where the zero of on lies, seen from the zero of a. k: how dark, 1 is all of it. What comes back is a piece of on, darker, and its zero is that of a
export function shade(a, on, dx = 0, dy = 0, k = 1) {
  let x0 = a.w, x1 = 0, y0 = a.h, y1 = 0; for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) if (a.data[(y * a.w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  if (x1 < x0) return new Sheet(1, 1, 0, 0)
  const L = 7, s = new Sheet(x1 - x0 + 2 * L + 1, y1 - y0 + 2 * L + 1, a.ox - x0 + L, a.oy - y0 + L), has = (x, y) => x >= 0 && y >= 0 && x < a.w && y < a.h && a.data[(y * a.w + x) * 4 + 3] > 0
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const u = x + x0 - L, v = y + y0 - L; if (has(u, v)) continue; const p = u - a.ox - dx + on.ox, q = v - a.oy - dy + on.oy; if (p < 0 || q < 0 || p >= on.w || q >= on.h) continue; const i = (q * on.w + p) * 4; if (!on.data[i + 3]) continue
    const near = NEAR.some(([b, c]) => has(u + b, v + c)); if (!near && !FAR.some(([b, c]) => has(u + b, v + c))) continue; const j = (y * s.w + x) * 4; s.data.set(on.data.subarray(i, i + 4), j); s.data[j + 3] = Math.max(1, s.data[j + 3] - Math.round((near ? 60 : 34) * k)) }
  return s
}
// Upper arm and forearm of one sleeve told apart: the forearm a step lighter, and the shadow it throws on the lower half of the upper arm. t: the sheet the sleeve lies on, S, E, W: shoulder, elbow, wrist, k: how much, folds: 1 the cloth is pushed together in the crook, and one sees it
export function apart(t, S, E, W, k = 1, folds = 0, mat = M.coat) {
  const unit = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l, l] }, [ux, uy, up] = unit(S, E), [fx, fy, fore] = unit(E, W); if (!k || fore < 8) return
  const nx = ux + fx, ny = uy + fy, side = Math.sign(-uy * fx + ux * fy) || 1, deep = Math.min(20, 9 / Math.max(.2, Math.cos(Math.acos(Math.max(-1, Math.min(1, ux * fx + uy * fy))) / 2))), crook = [(ux - fx) / (Math.hypot(ux - fx, uy - fy) || 1), (uy - fy) / (Math.hypot(ux - fx, uy - fy) || 1)], all = [S, E, W], [x0, x1, y0, y1] = [Math.min(...all.map(p => p[0])), Math.max(...all.map(p => p[0])), Math.min(...all.map(p => p[1])), Math.max(...all.map(p => p[1]))].map((v, i) => Math.round(v + (i % 2 ? 16 : -16)))
  for (let y = Math.max(0, y0 + t.oy); y < Math.min(t.h, y1 + t.oy); y++) for (let x = Math.max(0, x0 + t.ox); x < Math.min(t.w, x1 + t.ox); x++) {
    const i = (y * t.w + x) * 4; if (t.data[i] !== mat || !t.data[i + 3]) continue; const a = x - t.ox + .5 - E[0], b = y - t.oy + .5 - E[1]; let v = 0
    const down = 1 + (a * ux + b * uy) / up, in_ = side * (-uy * a + ux * b), far = Math.hypot(a, b), bow = Math.max(0, Math.min(1, (18 - far) / 9)) * Math.max(0, Math.min(1, (-in_ - 1) / 5))          // bow: how near it is to the outside of the elbow. There the light goes out: a straight bright edge that runs into it makes a corner of it
    if (a * nx + b * ny > 0) v = 15; else if (down > .42 && in_ > 9 - 22 * (down - .42)) v = -17
    v -= 40 * bow; if (folds && far > 3) for (const [turn, long] of [[0, 13], [.5, 10], [-.5, 10]]) { const c = Math.cos(turn), n = Math.sin(turn), p = crook[0] * c - crook[1] * n, q = crook[0] * n + crook[1] * c, x1 = a + crook[0] * deep, y1 = b + crook[1] * deep, go = x1 * p + y1 * q; if (go > 0 && go < long && Math.abs(x1 * q - y1 * p) < 1.5 - go / long) { v -= 15; break } }
    if (v) t.data[i + 3] = Math.max(1, Math.min(255, t.data[i + 3] + Math.round(v * k))) }
}
