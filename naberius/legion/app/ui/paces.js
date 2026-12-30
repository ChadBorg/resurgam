// How he walks. A round is two steps, sixteen drawings; a foot that stands on the floor stays where it is.
import {PACE_OUT, K} from "./walker.js"
import {BEHIND} from "./floor.js"
export const STEPS = 16
// Where he is when nobody says anything else: behind his chair, and so a little smaller. In front of it he's as large as on his chair
export const BACK = {y: BEHIND.y, size: BEHIND.size}
// Straight there, whatever stands in between: who wants to get round the chair takes goes() in about.js, or ways() in floor.js
// Walks to a place: a number, that's how far to the side, or {x, y, size}. s.goer must be there and look that way. each: how long one drawing stands. on(step): what each step does to the room
// He sets out from the feet he stands on and stops on them again, so it's always whole rounds; how far each carries him is stretched a little to fit. A foot on the floor stays where it is, also when he comes towards us
export function* paces(me, to, {each = 2, on = null, stop = () => false} = {}) {
  const g = me.s.goer, a = {...BACK, ...g}, b = {y: a.y, size: a.size, ...(typeof to === "number" ? {x: to} : to)}, dx = b.x - a.x, dy = b.y - a.y, one = PACE_OUT / K * (a.size + b.size) / 2, r = Math.max(1, Math.round(Math.hypot(dx, 1.7 * dy) / one)), n = STEPS * r; g.flip = dx > 0
  const near = v => Math.round(v * 20) / 20, sx = near(Math.abs(dx) / r / one), sy = near(dy / r / one); g.sx = sx; g.sy = sy || undefined
  for (let k = 1; k <= n && !stop(); k++) { const i = (8 + k) % STEPS, t = k / n; g.t = i / STEPS; g.x = a.x + dx * t; if (dy || b.size !== a.size) { g.y = a.y + dy * t; g.size = Math.round(50 * (a.size + (b.size - a.size) * t)) / 50 } if (i % 8 === 0) { on?.(g, i); me.onSound?.("step") } yield each }
  g.t = null; g.sx = g.sy = undefined;
}
