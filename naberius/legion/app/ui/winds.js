// What the ring's creature leaves on his arm while its other end is a weapon: the turns of its tail
import {MAT as M} from "./paint.js"
import {lerp, clamp} from "./play.js"
export const TURNS = 3          // how often it goes round his arm
const OPEN = .45          // and a piece of the next turn, which is the end of it
// On wrist and forearm, drawn into the sheet of the arm once the sleeve is there (elbow and wrist as arm() has them). For whatever is in his hand after that. n: how many, dim: how much darker
// What one sees of something wound round an arm are bands that run across it, all leaning the same way. At the outline of the arm they turn away and are gone; what joins them is behind. So a band is only put where there's arm already, and one dot beyond, where it bulges
export function winds(s, [ex, ey], [wx, wy], n = TURNS, dim = 0) {
  const l = Math.hypot(wx - ex, wy - ey) || 1, a = [(wx - ex) / l, (wy - ey) / l], q = [-a[1], a[0]], step = clamp(l / 2.7, 5.5, 8.5), W = 9, all = clamp(n, 0, TURNS) * (TURNS + OPEN) / TURNS, w0 = s.w, d = s.data, was = new Uint8Array(w0 * s.h); if (all < .05) return
  const isArm = m => m === M.coat || m === M.gold || m === M.lace || m === M.lining || m === M.rim || m === M.pelt, on = (x, y) => x >= 0 && y >= 0 && x < w0 && y < s.h && was[y * w0 + x]; for (let i = 0; i < was.length; i++) was[i] = d[i * 4 + 3] && isArm(d[i * 4]) ? 1 : 0
  for (let y = Math.floor(Math.min(ey, wy) - 16); y <= Math.max(ey, wy) + 16; y++) for (let x = Math.floor(Math.min(ex, wx) - 16); x <= Math.max(ex, wx) + 16; x++) {
    const X = x + s.ox, Y = y + s.oy, here = on(X, Y), side = here ? 0 : on(X, Y - 1) || on(X, Y + 1) || on(X - 1, Y) || on(X + 1, Y) ? 1 : 0; if (!here && !side) continue
    const dx = x + .5 - wx, dy = y + .5 - wy, u = dx * a[0] + dy * a[1], v = dx * q[0] + dy * q[1], t = v / W; if (Math.abs(t) > 1.4) continue
    for (let i = 0; i <= TURNS; i++) {
      const k = clamp(all - i, 0, 1), k1 = i === TURNS ? k / OPEN * .62 : k; if (k <= 0) break; const end = lerp(-1.1, 1.4, k1), last = i === TURNS || k < 1; if (t > end) continue
      const mid = -1 - step * i - 3.6 * t + 1.8 * (1 - t * t), thin = last ? clamp((end - t) * 2.2, 0, 1) : 1, half = lerp(2.3, 1.4, Math.min(1, t * t * 1.4)) * (.3 + .7 * thin), e = u - mid; if (e > half || e < -half - 1.1) continue
      if (e < -half) { if (here) s.put(X, Y, M.dark, 0, 0, 0); continue }          // its shadow, on the side of the elbow
      const joint = ((v + 40 + 1.7 * i) % 4.6) < 1 && e < half - 1.2, out = 1 - Math.min(1, Math.abs(t) * 1.1); s.put(X, Y, side ? M.rim : M.claw, a[0] * e * .2 + q[0] * t * .8, a[1] * e * .2 + q[1] * t * .8, side ? -2.4 : joint ? -5 : -4 + 1.9 * out + (e > half - 1 ? .9 : 0) + dim) }
  }
}
