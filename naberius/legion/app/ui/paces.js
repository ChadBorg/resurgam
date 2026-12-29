// How he walks. A round is two steps, sixteen drawings; a foot that stands on the floor stays where it is, and so does the staff.
import {PACE_OUT} from "./walker.js"
const TAU = Math.PI * 2, HAND = -49, HIGH = 67, ON = .45
// Where the staff is in the round: it's set down together with the near foot, stands while he passes it, then swings to the front
export function stick(t) {
  let x, y = 0; const half = PACE_OUT * ON / 2; if (t < ON) x = HAND - half + PACE_OUT * t; else { const k = (t - ON) / (1 - ON), e = k * k * (3 - 2 * k); x = HAND + half - 2 * half * e; y = Math.round(5 * Math.sin(Math.PI * k) ** .8) }
  return {x: Math.round(x), y, lean: Math.atan2(HAND - x, HIGH) * 360 / TAU}
}
export const STEPS = 16, STILL = {x: Math.round(HAND), y: 0, lean: 0}
// Walks to x. s.goer must be there and look that way. each: how long one drawing stands. on(step): what each step does to the room
// He sets out from the feet he stands on and stops on them again, so it's always whole rounds; how far each carries him is stretched a little to fit
export function* paces(me, to, {each = 2, on = null, stop = () => false} = {}) {
  const g = me.s.goer, far = to - g.x, d = Math.sign(far) || 1, n = STEPS * Math.max(1, Math.round(Math.abs(far) / PACE_OUT)), from = g.x; g.flip = d > 0
  for (let k = 1; k <= n && !stop(); k++) { const i = (8 + k) % STEPS; g.t = i / STEPS; g.x = from + far * k / n; if (g.staff) g.staff = stick(g.t); if (i % 8 === 0) { on?.(g, i); me.onSound?.(i ? "step" : "staff") } yield each }
  g.t = null; if (g.staff) g.staff = {...STILL}
}
