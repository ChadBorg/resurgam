// How he walks. A round is two steps, sixteen drawings; a foot that stands on the floor stays where it is, and so does the staff.
import {PACE_OUT, K} from "./walker.js"
const TAU = Math.PI * 2, HAND = -49, HIGH = 67, ON = .45
// Where the staff is in the round: it's set down together with the near foot, stands while he passes it, then swings to the front
export function stick(t, sx = 1, sy = 0) {
  let x, y = 0; const half = PACE_OUT * ON / 2; if (t < ON) x = HAND - half + PACE_OUT * t; else { const k = (t - ON) / (1 - ON), e = k * k * (3 - 2 * k); x = HAND + half - 2 * half * e; y = Math.round(5 * Math.sin(Math.PI * k) ** .8) }
  const off = (x - HAND) * sx
  return {x: Math.round(HAND + off), y: y + Math.round((x - HAND) * sy), lean: Math.atan2(-off, HIGH) * 360 / TAU}
}
export const STEPS = 16, STILL = {x: -53, y: 0, lean: 0}          // standing he holds it a little further from him
// Where he is when nobody says anything else: behind his chair, and so a little smaller. In front of it he's as large as on his chair
export const BACK = {y: -27, size: K}
// Walks to a place: a number, that's how far to the side, or {x, y, size}. s.goer must be there and look that way. each: how long one drawing stands. on(step): what each step does to the room
// He sets out from the feet he stands on and stops on them again, so it's always whole rounds; how far each carries him is stretched a little to fit. A foot on the floor stays where it is, also when he comes towards us
export function* paces(me, to, {each = 2, on = null, stop = () => false} = {}) {
  const g = me.s.goer, a = {...BACK, ...g}, b = {y: a.y, size: a.size, ...(typeof to === "number" ? {x: to} : to)}, dx = b.x - a.x, dy = b.y - a.y, one = PACE_OUT / K * (a.size + b.size) / 2, r = Math.max(1, Math.round(Math.hypot(dx, 1.7 * dy) / one)), n = STEPS * r; g.flip = dx > 0
  const near = v => Math.round(v * 20) / 20, sx = near(Math.abs(dx) / r / one), sy = near(dy / r / one); g.sx = sx; g.sy = sy || undefined
  for (let k = 1; k <= n && !stop(); k++) { const i = (8 + k) % STEPS, t = k / n; g.t = i / STEPS; g.x = a.x + dx * t; if (dy || b.size !== a.size) { g.y = a.y + dy * t; g.size = Math.round(50 * (a.size + (b.size - a.size) * t)) / 50 } if (g.staff) g.staff = stick(g.t, g.sx, g.sy); if (i % 8 === 0) { on?.(g, i); me.onSound?.(i ? "step" : "staff") } yield each }
  g.t = null; g.sx = g.sy = undefined; if (g.staff) g.staff = {...STILL}
}
