// How he walks. A round is two steps, sixteen drawings; a foot that stands on the floor stays where it is.
import {PACE_OUT, K, OUT, HALT, pose, gets} from "./walker.js"
import {BEHIND} from "./floor.js"
export const STEPS = 16
// Where he is when nobody says anything else: behind his chair, and so a little smaller. In front of it he's as large as on his chair
export const BACK = {y: BEHIND.y, size: BEHIND.size}
// Straight there, whatever stands in between: who wants to get round the chair takes goes() in about.js, or ways() in floor.js
// Walks to a place: a number, that's how far to the side, or {x, y, size}. s.goer must be there and look that way. each: how long one drawing stands. on(step): what each step does to the room
// out, halt: before the first step his weight goes over onto it, and after the last one he comes to rest, see weighs(). Without them he walks at once, as when he comes in from outside. quick(): he's in a hurry, then each of its drawings stands for one picture only
// He sets out from the feet he stands on and stops on them again, so it's always whole rounds; how far each carries him is stretched a little to fit. A foot on the floor stays where it is, also when he comes towards us. The last half step before he stops takes him longer than the others
export function* paces(me, to, {each = 2, on = null, stop = () => false, out = false, halt = false, quick = () => false} = {}) {
  const g = me.s.goer, {x: from, ...lane} = {...BACK, ...g}, goal = typeof to === "number" ? {x: to} : to, b = {y: lane.y, size: lane.size, ...goal}, d = b.x > from ? 1 : -1, one = PACE_OUT / K * (lane.size + b.size) / 2, near = v => Math.round(v * 20) / 20; g.flip = d > 0
  let x = from, y = lane.y, dx, dy, r, sx = 1, sy = 0; for (let i = 0; i < 3; i++) { const [a, c] = out ? gets(false, sx, sy) : [0, 0], [e, f] = halt ? gets(true, sx, sy) : [0, 0]; x = from + d * lane.size * a; y = lane.y + lane.size * c; dx = b.x - d * b.size * e - x; dy = b.y - b.size * f - y; r = Math.max(1, Math.round(Math.hypot(dx, 1.7 * dy) / one)); sx = near(Math.abs(dx) / r / one); sy = near(dy / r / one) }
  const n = STEPS * r; g.sx = sx; g.sy = sy || undefined; if (out) yield* weighs(me, OUT, {stop, quick})
  for (let k = 1; k <= n && !stop(); k++) { const i = (8 + k) % STEPS, t = k / n; g.t = i / STEPS; g.x = x + dx * t; if (dy || b.size !== lane.size) { g.y = y + dy * t; g.size = Math.round(50 * (lane.size + (b.size - lane.size) * t)) / 50 } if (i % 8 === 0) { on?.(g, i); me.onSound?.("step") } yield each + (halt && n - k < 3 && !quick() ? 1 : 0) }
  g.t = null; if (halt && !stop()) yield* weighs(me, HALT, {stop, quick}); g.sx = g.sy = undefined
}
// What's between standing and walking, picture by picture: OUT or HALT in walker.js, for steps as g.sx and g.sy say. He himself goes along with it, in the end as far as gets() there says. me: whoever has s.goer, and onSound if it's to be heard
// back: he goes backwards, still facing us. Then it's all the other way round: HALT from its end is how he sets off, OUT from its end how he stops
export function* weighs(me, list, {stop = () => false, quick = () => false, back = false} = {}) {
  const g = me.s.goer, {y = BACK.y, sx, sy} = g, halt = list === HALT, first = halt ? OUT.length + 1 : 1, size = g.size ?? BACK.size, d = g.flip ? size : -size, end = gets(halt, sx, sy), [x0, y0] = back ? [g.x - d * end[0], y - size * end[1]] : [g.x, y], at = ([a, c]) => { g.x = x0 + d * a; if (sy) g.y = y0 + size * c }
  const all = list.map((p, i) => [first + i, p]); if (back) all.reverse()
  for (const [set, {n, step}] of all) { const p = pose(set, sx, sy); g.set = set; at([p.ahead, p.low]); if (step) me.onSound?.("step", .4); for (let k = 0; k < (quick() ? 1 : n); k++) { if (stop()) return void (g.set = 0); yield 1 } }
  at(back ? [0, 0] : end); g.set = 0
}
