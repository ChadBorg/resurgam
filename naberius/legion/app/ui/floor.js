// What stands on the floor of the cave, and the ways round it. Whoever walks in here asks this first: what he can sit on he can't walk through.
// x goes to the side, y towards us, from the ground between his feet when he sits. Everything is read off the drawings: how wide each thing stands there, and from where to where it goes in the depth
import {K} from "./walker.js"
import {GROUPS} from "./candles.js"
import {AT, CASE} from "./room.js"
// The two ways through the cave, one behind his chair, one before it. out: so far to the side nothing of him is to be seen any more. Only out there he gets from the one to the other
export const BEHIND = {y: -27, size: K, out: 176}, BEFORE = {y: 4, size: 1, out: 188}
export const THINGS = [{name: "chair", x: [-60, 60], y: [-22, 0]}, {name: "skull", x: [-75, -58], y: [-3, 3]}, {name: "bookcase", x: [AT - CASE.half - 2, AT + CASE.half + 2], y: [-32, -29]},
  ...GROUPS(0, 0).map((g, i) => ({name: "candles " + i, i, all: g.list.map(([dx, dy, , w]) => ({x: [g.x + dx - w / 2 - 2, g.x + dx + w / 2 + 2], y: [g.y + dy - 1, g.y + dy + 2]}))})).filter(g => g.i < 2 || g.i === 6 || g.i === 7)]          // the ones at the wall stand behind him wherever he goes, so they're in nobody's way
// Is somebody who stands at y before the chair, or behind it? What is painted when, and which lamps shine on the back of the chair only, all goes by this
export const before = (y = BEHIND.y) => y > -11
// The floor he takes: his coat to the side, his claws in the depth
export const stands = ({x, y = BEHIND.y, size = K}) => ({x: [x - 49 * size, x + 49 * size], y: [y - size, y + 5 * size]})
const cross = (a, b) => a.x[0] < b.x[1] && b.x[0] < a.x[1] && a.y[0] < b.y[1] && b.y[0] < a.y[1]
// The names of all he'd stand in there
export const meets = g => { const f = stands(g); return THINGS.filter(t => (t.all || [t]).some(p => cross(f, p))).map(t => t.name) }
// How he gets from where he is to a place, piece by piece: {to} he walks there, {at} he comes in again there. to: {x, y, size}, side: on which side round the chair, else on the one he's on
export function ways(from, {side, ...to}) {
  const a = before(from.y) ? BEFORE : BEHIND, b = to.y == null ? a : before(to.y) ? BEFORE : BEHIND, {out, ...lane} = b; if (a === b) return [{to: {...lane, x: to.x}}]
  const d = side ?? (from.x < 0 ? -1 : 1); return [{to: {x: d * a.out, y: a.y, size: a.size}}, {at: {...lane, x: d * out}}, {to: {...lane, x: to.x}}]
}
