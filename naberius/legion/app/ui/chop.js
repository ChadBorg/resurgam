// What his sword does before the blow, and the blow itself: he looks at it and it rages at him, he takes it in both hands over his heads, and it comes down the middle, at us. Everything in the picture's own dots, 248 by 216, the middle is 124
// Looked up before the first stroke: reference/sword/LEARNED.md, "Fury in a fist, the look at the blade, and the chop from above"
import {MAT as M, Sheet, smooth} from "./paint.js"
import {limb} from "./victim.js"
export const MID = 124
const STEEL = M.pelt, SILVER = M.claw, RED = M.eye, WET = M.throat
const S5 = p => smooth(p, 5), flip = (p, d) => p.map(([a, b]) => [a * d, b])
export function sleeves(view) { const s = new Sheet(248, 216, 0, 0); for (const l of ARMS[view]) limb(l).sleeve(s); return s }
// How the sword stands in the picture in which he looks at it: its head has thrown itself round to his thumb, its wings have hooked their claws into his fist, and behind that its back bends the other way; two of its bones have slipped
const RAGE = {turn: [[4, 0], [12, 17], [34, 17], [100, -30]], slips: [0, 0, 2.8, 0, 0, -2.8, 0, 0]}
const FED = {blood: 1, crack: 3, bite: 1, lit: .6, heat: .4}          // the sword as it is since it has bitten and bled
const ARMS = {
  look: [{S: [83, 90], E: [104, 154], F: [58, 144], z: 1.3, aim: 90, kind: "folds", sword: {...FED, eyes: 1, scream: 1, gem: 1, wings: [2, 2], hold: 15, away: .94, rage: RAGE}}],
  up: [{S: [84, 121], E: [58, 96], F: [123, 58], z: 1.1, aim: 90, view: "long", kind: "reach", tall: 70, sword: {...FED, hold: 0}}, {S: [164, 121], E: [190, 96], F: [125, 77], z: 1.1, aim: 90, view: "long", kind: "reach", left: false, tall: 70}],
  down: [{S: [86, 108], E: [80, 130], F: [120, 102], z: 1.1, aim: 270, view: "cut", kind: "folds"}, {S: [162, 108], E: [168, 130], F: [128, 91], z: 1.1, aim: 270, view: "cut", kind: "folds", left: false}],
  through: [{S: [88, 126], E: [86, 156], F: [118, 158], z: 1.2, aim: 270, view: "cut", kind: "folds"}, {S: [160, 126], E: [162, 156], F: [130, 148], z: 1.2, aim: 270, view: "cut", kind: "folds", left: false}]}
// The blade as it comes at us, edge first: small at his hands, large at its point. u: how far along it, 0 at the guard, 1 at the point; v: across, 1 is its edge there
const NEAR = 1.27, comes = ({x = MID, y = 124, end = 214, w = 8.4} = {}) => { const p = u => u * (NEAR - 1) / (NEAR - u), big = u => NEAR / (NEAR - u); return {p, big, half: u => w * big(u) * halved(u), at: (u, v = 0) => [x + v * w * big(u) * halved(u), y + (end - y) * p(u)]} }
const HALVES = [[0, .92], [.5, 1], [.66, .95], [.78, .78], [.88, .5], [.95, .24], [1, 0]], halved = t => { for (let i = 1; i < HALVES.length; i++) if (t <= HALVES[i][0]) { const [a, v] = HALVES[i - 1], [b, w] = HALVES[i]; return v + (w - v) * (t - a) / (b - a) } return 0 }
const SIGNS = [[.3, [[[-4, 0], [-2, -2], [2, -2], [4, 0], [2, 2], [-2, 2], [-4, 0]], [[-1, 0], [1, 0]]]], [.58, [[[3, -2], [0, -2], [-2, -1], [-3, 0], [-2, 1], [0, 2], [3, 2]], [[0, 0], [2, 0]]]], [.77, [[[4, 0], [1, -1], [-1, -1], [-2, 0], [-1, 1], [1, 1], [4, 0]]]]]
function edge(s, o) {
  const {at, big, half} = comes(o), N = 40, ts = Array.from({length: N + 1}, (_, i) => i / N), side = (d, k = 1) => ts.map(t => at(t, d * k)), mid = ts.map(t => at(t))
  s.group(() => { s.poly([...side(-1), ...side(1).reverse()], STEEL, {flat: true, lift: -3}); s.poly([...side(-1), ...mid.slice().reverse()], STEEL, {flat: true, lift: 1.6}); s.poly([...side(-1), ...side(-1, .62).reverse()], STEEL, {flat: true, lift: -.6}); s.poly([...side(1), ...side(1, .62).reverse()], STEEL, {flat: true, lift: -5}) }, M.batRim, .4)          // two faces that fall away from the edge, one in the light and one in the dark, each with its hollow
  for (const t of [.12, .24, .36, .48, .6, .71, .81]) { const k = .02 + .012 * big(t); for (const d of [-1, 1]) { s.line([at(t - k, d), at(t, d * .5), at(t + k, 0)], .8 + .3 * big(t), M.dark, {flat: true, lift: 0}); s.line([at(t - k + .012, d), at(t + .012, d * .5), at(t + k + .012, 0)], 1, d < 0 ? M.batRim : STEEL, {lift: d < 0 ? -.6 : -1}) } }          // the joints of the puzzle, wider apart the nearer they are
  for (const [t, strokes] of SIGNS) for (const d of [-1, 1]) { const g = big(t) * .62; for (const p of strokes) s.line(p.map(([u, v]) => { const [x, y] = at(t); return [x + d * half(t) * .5 + v * g * .62, y - u * g] }), .6 + .28 * big(t), RED, {lift: d < 0 ? 1.4 : .2}) }
  for (const [a, b] of [[0, .2], [.38, .5], [.66, .7]]) for (const d of [-1, 1]) s.line([at(a, d * .5), at(b, d * .5)], 1, RED, {lift: -1.6})
  for (const d of [-1, 1]) s.line(side(d), d < 0 ? 1.4 : 1, d < 0 ? SILVER : M.batRim, {lift: d < 0 ? 1.4 : .6})
  s.line(mid, ts.map(t => .9 + .55 * big(t) * halved(t)), SILVER, {lift: 4.4})          // the edge itself, that is the line it will cut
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
  if (view === "down") { edge(s, {y: 122, end: 214, w: 8.4}); guard(s, MID, 118, .9) }
  if (view === "through") { edge(s, {y: 172, end: 250, w: 9}); guard(s, MID, 168, 1) }
  return s
}
