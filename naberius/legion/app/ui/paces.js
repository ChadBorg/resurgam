// How he walks. A round is two steps, sixteen drawings; a foot that stands on the floor stays where it is, and so does the staff.
import {PACE_OUT} from "./walker.js"
const TAU = Math.PI * 2, HAND = -29.4, HIGH = 62, ON = .45
// Where the staff is in the round: it's set down together with the near foot, stands while he passes it, then swings to the front
export function stick(t) {
  let x, y = 0; const half = PACE_OUT * ON / 2; if (t < ON) x = HAND - half + PACE_OUT * t; else { const k = (t - ON) / (1 - ON), e = k * k * (3 - 2 * k); x = HAND + half - 2 * half * e; y = Math.round(5 * Math.sin(Math.PI * k) ** .8) }
  return {x: Math.round(x), y, lean: Math.atan2(HAND - x, HIGH) * 360 / TAU}
}
export const STEPS = 16, STILL = {x: Math.round(HAND), y: 0, lean: 0}
// Walks to x. s.goer must be there. each: how long one drawing stands. on(step): what each step does to the room
export function* paces(me, to, {each = 2, on = null, stop = () => false} = {}) {
  const g = me.s.goer, d = Math.sign(to - g.x) || 1, one = PACE_OUT / STEPS; g.flip = d > 0; let i = Math.abs(to - g.x) > PACE_OUT ? 12 : 12
  while (Math.abs(to - g.x) >= one && !stop()) { i = (i + 1) % STEPS; g.t = i / STEPS; g.x += d * one; if (g.staff) g.staff = stick(g.t); if (i % 8 === 0) { on?.(g, i); me.onSound?.(i ? "step" : "staff") } yield each }
  g.t = null; if (g.staff) g.staff = {...STILL}
}
