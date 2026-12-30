// What his sword does before the blow, and the blow itself: he looks at it and it rages at him, he takes it in both hands over his heads, and it comes down the middle, at us. Everything in the picture's own dots, 248 by 216, the middle is 124
// Looked up before the first stroke: reference/sword/LEARNED.md, "Fury in a fist, the look at the blade, and the chop from above"
import {MAT as M, Sheet, smooth} from "./paint.js"
import {limb} from "./victim.js"
export const MID = 124
const STEEL = M.pelt, SILVER = M.claw, RED = M.eye, WET = M.throat
const S5 = p => smooth(p, 5), flip = (p, d) => p.map(([a, b]) => [a * d, b])
export function sleeves(view) { const s = new Sheet(248, 216, 0, 0); for (const l of ARMS[view]) limb(l).sleeve(s); return s }
// How the sword stands in the picture in which he looks at it: its head has thrown itself round to his thumb, its wings have hooked their claws into his fist, and behind that its back bends the other way; two of its bones have slipped
const RAGE = {turn: [[4, 0], [12, 17], [34, 17], [100, -30]], slips: [0, 0, 3.4, 0, 0, -3.2, 0, 0]}
const FED = {blood: 1, crack: 3, bite: 1, lit: .6, heat: .4}          // the sword as it is since it has bitten and bled
const ARMS = {
  look: [{S: [83, 90], E: [104, 142], F: [58, 131], z: 1.3, aim: 90, kind: "folds", sword: {...FED, heat: 1, eyes: 1, scream: 1, gem: 1, wings: [2, 2], hold: 14, away: .9, rage: RAGE}}],
  up: [{S: [84, 121], E: [58, 96], F: [123, 58], z: 1.1, aim: 90, view: "long", kind: "reach", tall: 70, sword: {...FED, hold: 0}}, {S: [164, 121], E: [190, 96], F: [125, 77], z: 1.1, aim: 90, view: "long", kind: "reach", left: false, tall: 70}],
  down: [{S: [86, 108], E: [74, 142], F: [125, 146], z: 1.15, aim: 90, view: "long", kind: "folds", sword: {...FED, eyes: 1, hold: 0, away: .1, wings: [1, 1]}}, {S: [162, 108], E: [174, 142], F: [121, 166], z: 1.15, aim: 90, view: "long", kind: "folds", left: false}],
  through: [{S: [88, 126], E: [80, 160], F: [119, 180], z: 1.2, aim: 270, view: "cut", kind: "leans"}, {S: [160, 126], E: [168, 160], F: [129, 169], z: 1.2, aim: 270, view: "cut", kind: "leans", left: false}]}
// The blade as it comes at us, edge first: small at his hands, large where it's near, the point nearest of all. q: how far on its way in the picture between y (at the guard) and end (the point)
const comes = ({x = MID, y = 108, end = 34, w = 4.6, near = 21, point = .74} = {}) => { const half = q => q < point ? w + (near - w) * (q / point) ** 1.35 : near * Math.max(0, (1 - q) / (1 - point)) ** .82; return {half, at: (q, v = 0) => [x + v * half(q), y + (end - y) * q]} }
const EYE_SIGN = [[[-4, 0], [-2, -2.4], [0, -3], [2, -2.4], [4, 0], [2, 2.4], [0, 3], [-2, 2.4], [-4, 0]]], HORNS = [[[3, -2.6], [0, -2.6], [-2, -1.6], [-3, 0], [-2, 1.6], [0, 2.6], [3, 2.6]]], DROP = [[[5, 0], [1.4, -1.6], [-1, -1.8], [-2.4, 0], [-1, 1.8], [1.4, 1.6], [5, 0]]]
function edge(s, o) {
  const {at, half} = comes(o), N = 60, ts = Array.from({length: N + 1}, (_, i) => i / N), side = (d, k = 1) => ts.map(t => at(t, d * k)), mid = ts.map(t => at(t)), face = (d, a, b, lift) => s.poly([...side(d, a), ...side(d, b).reverse()], STEEL, {flat: true, lift})
  s.group(() => { face(-1, 0, 1, 4.4); face(1, 0, 1, -2.4); face(-1, .56, 1, 2); face(1, .56, 1, -4.2) }, M.batRim, .6)          // two faces that fall away from the edge, one in the light and one in the dark, and each ends in a bevel
  for (const t of [.09, .19, .31, .46, .66]) { const h = half(t), k = .02 + .0036 * h; for (const d of [-1, 1]) { const V = m => [at(t - k + m, d), at(t - k * .1 + m, d * .56), at(t + k + m, 0)]; s.line(V(0), h > 12 ? 1.6 : 1, M.dark, {flat: true}); s.line(V(h > 12 ? .018 : .012), 1, d < 0 ? M.batRim : STEEL, {lift: d < 0 ? 0 : -.4}) } }          // the joints of the puzzle, wider apart the nearer they are
  for (const [t, strokes, k] of [[.14, DROP, .5], [.385, HORNS, 1], [.7, EYE_SIGN, 2.1]]) for (const p of strokes) { const g = k * 1.5, [x, y] = at(t), q = p.map(([u, v]) => [x + v * g, y + u * g * Math.sign((o?.end ?? 0) - (o?.y ?? 99))]); s.line(q, .8 + .9 * k, WET, {lift: 1}); s.line(q, .6 + .5 * k, RED, {lift: 1.4}) }          // the signs, burning, across both faces
  s.line(side(1), 1, M.batRim, {lift: .4}); s.line(side(-1), ts.map(t => .8 + .05 * half(t)), SILVER, {lift: 1.8}); s.line(mid, ts.map(t => Math.min(3, .9 + .1 * half(t))), SILVER, {lift: 4.6})          // the edge itself, that is the line it will cut
}
// The guard seen over the blade: the crown of its head, the wings thrown out to both sides, claws ahead, and its eyes on us
function guard(s, x, y, k) {
  s.turn(0, 0, 0, k, x, y); const two = [-1, 1]
  for (const d of two) s.group(() => { s.poly(flip([[4, -4], [16, -12], [31, -10], [40, -15], [36, -4], [40, 6], [30, 2], [24, 9], [17, 3], [8, 6]], d), STEEL, {flat: true, lift: d < 0 ? 1 : -1}); s.poly(flip([[14, -6], [30, -7], [35, 1], [29, -1], [23, 5], [17, 0]], d), WET, {flat: true, lift: d < 0 ? -1.6 : -3}) }, M.batRim, d < 0 ? 0 : -1.4)
  for (const d of two) { s.line(flip([[5, -4], [16, -11], [31, -10]], d), [3.4, 2.8, 2], M.batRim, {lift: d < 0 ? 0 : -2}); s.group(() => s.line(flip([[30, -11], [37, -15], [41, -22]], d), [3.4, 2.4, 1], SILVER, {lift: 2}), M.dark, -1) }
  s.group(() => { for (const d of two) s.poly(flip([[4, -8], [8, -20], [17, -25], [15, -12], [10, -3]], d), STEEL, {puff: 3, lift: d < 0 ? 1.4 : -.4}); s.poly(S5([[0, -11], [8, -9], [12, -2], [10, 6], [5, 11], [0, 12], [-5, 11], [-10, 6], [-12, -2], [-8, -9]]), STEEL, {puff: 7, lift: 1}) }, M.batRim, 0)
  for (const d of two) { s.poly(flip([[7, -11], [9, -18], [14, -21], [13, -12], [9, -6]], d), WET, {flat: true, lift: 0}); s.poly(flip([[4, 3], [10, -2], [10.6, 2], [6, 6]], d), M.dark, {flat: true}); s.poly(flip([[5, 3.6], [9.6, -.6], [9, 2.4], [6, 4.8]], d), RED, {flat: true, lift: 3}) }
  s.straight()
}
export function chop({view = "look", blade = 1} = {}) {
  const s = new Sheet(248, 216, 0, 0), hands = () => { for (const l of [...ARMS[view]].reverse()) limb(l).hand(s) }
  hands(); if (!blade) return s
  const o = new Sheet(248, 216, 0, 0); if (view === "down") edge(o, {y: 112, end: 34}); if (view === "through") { edge(o, {y: 200, end: 290, w: 7, near: 26}); guard(o, MID, 197, .96) }
  if (blade === 2) for (let i = 0; i < o.data.length; i += 4) if (o.data[i]) { o.data[i] = M.white; o.data[i + 1] = o.data[i + 2] = 128; o.data[i + 3] = 255 }          // 2: only its shape, all white, to know which dots are its own
  return s.lay(o, 0, 0)
}
