// What his sword does before the blow, and the blow itself: he looks at it and it rages at him, he takes it in both hands over his heads, and it comes down the middle, at us. Everything in the picture's own dots, 248 by 216, the middle is 124
// Looked up before the first stroke: reference/sword/LEARNED.md, "Fury in a fist, the look at the blade, and the chop from above"
import {MAT as M, Sheet} from "./paint.js"
import {limb} from "./victim.js"
export const MID = 124
const STEEL = M.pelt, RED = M.eye
export function sleeves(view) { const s = new Sheet(248, 216, 0, 0); for (const l of ARMS[view]) limb(l).sleeve(s); return s }
// How the sword stands in the picture in which he looks at it: its head has thrown itself round to his thumb, its wings have hooked their claws into his fist, and behind that its back bends the other way; two of its bones have slipped
const RAGE = {face: -6, turn: [[4, 0], [12, 20], [34, 22], [58, -14], [78, -14], [100, -80]], slips: [0, 0, 3.4, 0, -3.2, 0, 2.6, 0]}
const OVER = {face: 5, turn: [[12, 0], [32, 10], [52, 16], [74, -4], [104, 14]], slips: [0, 0, 3, 0, -3, 0, 2.6, 0]}          // over his heads it still fights him
const FED = {blood: 1, crack: 3, bite: 1, lit: .6, heat: .4}          // the sword as it is since it has bitten and bled
const ARMS = {
  look: [{S: [83, 90], E: [104, 142], F: [58, 131], z: 1.3, aim: 90, kind: "folds", sword: {...FED, heat: 1, eyes: 1, scream: 1, gem: 1, wings: [2, 2], hold: 14, away: .94, rage: RAGE}}],
  up: [{S: [84, 98], E: [71, 72], F: [134, 32], z: 1.1, aim: 26, view: "long", kind: "reach", tall: 70, sword: {...FED, lamp: 1.6, heat: 1, eyes: 1, scream: 1, gem: 1, wings: [2, 2], hold: 0, away: 1.15, rage: OVER}}, {S: [164, 98], E: [180, 74], F: [154, 42], z: 1.1, aim: 154, view: "palm", lamp: 1.4, kind: "reach", left: false, tall: 70}],
  down: [{S: [86, 108], E: [72, 142], F: [123, 146], z: 1.4, aim: 96, view: "cut", lamp: 1.4, kind: "folds"}, {S: [162, 108], E: [176, 136], F: [126, 126], z: 1.3, aim: 84, view: "cut", lamp: .8, kind: "folds", left: false}],
  through: [{S: [88, 126], E: [76, 172], F: [121, 194], z: 1.3, aim: 96, view: "cut", lamp: 1.2, kind: "folds"}, {S: [160, 126], E: [172, 168], F: [128, 176], z: 1.2, aim: 84, view: "cut", lamp: .8, kind: "folds", left: false}]}
// The blade as it comes at us. He strikes straight at us, so one sees its edge and nothing of its flat: one line, three dots at his fists, nine near the point, which is lowest and nearest to us, white-hot where it's sharp (reference/sword, "Fury in a fist ...", 11). Above his fists it's only the way it has come: a hair of light from the upper edge of the picture. from: where his fists are, end: the point
function edge(s, {x = MID, from = 140, end = 192, w = 1.5, near = 4.6} = {}) {
  const half = q => q < .84 ? w + (near - w) * (q / .84) ** 1.3 : near * ((1 - q) / .16) ** .7, at = (q, v = 0) => [x + v * half(q), from + (end - from) * q], N = 50, ts = Array.from({length: N + 1}, (_, i) => i / N), side = (d, k = 1) => ts.map(t => at(t, d * k)), face = (d, l) => s.poly([...side(d, 0), ...side(d).reverse()], STEEL, {flat: true, lift: l})
  s.line([[x, 0], [x, from]], [1, 2.2], M.throat, {flat: true, lift: 1}); s.line([[x, 0], [x, from]], 1, M.white, {flat: true, lift: 2.4})
  s.group(() => { face(-1, 3.4); face(1, -2.6) }, M.batRim, 1)
  for (const t of [.2, .36, .5, .62, .73, .83]) for (const d of [-1, 1]) s.line([at(t - .012, d), at(t + .012, d * .4)], 1, RED, {lift: d < 0 ? 1 : -.6})          // of the puzzle one only sees where its joints end, and they glow
  s.line(ts.map(t => at(t)), ts.map(t => Math.max(1, half(t) * .66)), M.white, {flat: true, lift: 3.6})
}
export function chop({view = "look", blade = 1} = {}) {
  const s = new Sheet(248, 216, 0, 0), hands = () => { for (const l of view === "up" ? ARMS.up : [...ARMS[view]].reverse()) limb(l).hand(s) }
  hands(); if (!blade) return s
  const o = new Sheet(248, 216, 0, 0); if (view === "down") edge(o)
  if (blade === 2) for (let i = 0; i < o.data.length; i += 4) if (o.data[i]) { o.data[i] = M.white; o.data[i + 1] = o.data[i + 2] = 128; o.data[i + 3] = 255 }          // 2: only its shape, all white, to know which dots are its own
  return s.lay(o, 0, 0)
}
