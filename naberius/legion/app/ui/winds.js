// What the ring's creature leaves on his arm while its other end is a weapon: the turns of its tail
import {MAT as M} from "./paint.js"
import {lerp, clamp} from "./play.js"
export const TURNS = 3, WIDE = 9, STEP = 8          // how often it goes round his arm, how far from the middle of it, and from one turn to the next
// On wrist and forearm, drawn into the sheet of the arm (elbow and wrist as arm() has them). For whatever is in his hand after that. n: how many
export function winds(s, [ex, ey], [wx, wy], n = TURNS) {
  const l = Math.hypot(wx - ex, wy - ey) || 1, a = [(wx - ex) / l, (wy - ey) / l], q = [-a[1], a[0]], at = (u, v) => [wx + a[0] * u + q[0] * v, wy + a[1] * u + q[1] * v]
  for (let i = 0; i < TURNS; i++) { const k = clamp(n - i, 0, 1); if (k < .1) continue; const u = 2 - STEP * i, w = i ? WIDE : 6, to = lerp(-w, w, k); s.group(() => { const p = Array.from({length: 8}, (_, j) => { const v = lerp(-w, to, j / 7); return at(u - 3.6 * (v / w) + 2 * (1 - (v / w) ** 2), v) }); s.line(p, [3.6 - .5 * i, 3.4 - .5 * i], M.claw, {lift: .4}); for (const j of [2, 4, 6]) s.dot(...p[j], M.claw, -3, 1, 2); if (n <= i + 1) { const v = to / w, [x, y] = p[7]; s.line([[x, y], at(u - 3.6 * v - 3, to + 3.4), at(u - 3.6 * v - 7, to + 3)], [2.4, 1.6, .8], M.iron, {lift: 1}) } }, M.dark, 0) }
}
