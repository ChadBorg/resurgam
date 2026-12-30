// What his sword does before the blow, and the blow itself: he looks at it and it rages at him, he takes it in both hands over his heads, and it comes down the middle, at us. Everything in the picture's own dots, 248 by 216, the middle is 124
// Looked up before the first stroke: reference/sword/LEARNED.md, "Fury in a fist, the look at the blade, and the chop from above"
import {MAT as M, Sheet} from "./paint.js"
import {limb, baked} from "./victim.js"
import {done, cries, burst, flesh} from "./torn.js"
import {blade, profile, facing, edge, grip} from "./rage.js"
export const MID = 124
export function sleeves(view) { const s = new Sheet(248, 216, 0, 0); for (const l of ARMS[view]) limb(l).sleeve(s); return s }
const ARMS = {
  look: [{S: [83, 90], E: [104, 138], F: [58, 125], z: 1.3, aim: 90, kind: "folds"}],
  up: [{S: [86, 128], E: [84, 90], F: [124, 45], z: 1, aim: 90, bend: 20, view: "grips", kind: "reach", tall: 70, lamp: .6}, {S: [162, 128], E: [164, 92], F: [124, 57], z: 1, aim: 90, bend: 20, view: "grips", kind: "reach", left: false, tall: 70, lamp: .4}],
  down: [{S: [82, 96], E: [68, 134], F: [124, 131], z: 1.5, aim: 90, bend: 14, view: "grips", lamp: .4, kind: "folds"}, {S: [166, 96], E: [182, 138], F: [125, 147], z: 1.45, aim: 90, bend: 14, view: "grips", lamp: .1, kind: "folds", left: false}],
  strike: [{S: [84, 106], E: [62, 150], F: [120, 160], z: 1.45, aim: 90, bend: 14, view: "clasps", lamp: .4, kind: "folds"}, {S: [164, 106], E: [188, 154], F: [123, 181], z: 1.5, aim: 90, bend: 14, view: "clasps", lamp: .1, kind: "folds", left: false}],
  through: [{S: [88, 126], E: [72, 166], F: [102, 190], z: 1.2, aim: 90, bend: 26, view: "grips", kind: "folds"}, {S: [160, 126], E: [176, 164], F: [147, 188], z: 1.2, aim: 90, bend: 26, view: "grips", kind: "folds", left: false}]}
// It comes at us, down the middle: the same sword as at the end of its growing, seen from where it lands. Its root is before his chest, its point has gone out of the picture over our heads
const ROOT = [121, 110]
function strike(cuts) {
  const s = new Sheet(276, 216, 28, 0), h = new Sheet(276, 216, 28, 0), o = new Sheet(276, 216, 28, 0), b = new Sheet(276, 216, 28, 0), [x, y] = ROOT, k = .92
  for (const l of [...ARMS.strike].reverse()) limb(l).hand(s)
  cries(h, x + 7 * k, y + 19 * k, -20, .56 * k, {ears: 0, bulge: 3}); baked(h, [.35, -.45, .85], {low: 1, high: 6}); s.lay(h, 0, 0); o.turn(0, 0, 0, .74 * k, x - 1.4 * k, y - 3 * k); burst(o, 0, 0); o.straight(); baked(o, [.45, -.6, .65], {low: .6, high: 6}); s.lay(o, 0, 0)
  if (cuts) { done(b, [x, y], [x, y - 62], 10.8, 8, {w1: 7.6, first: 12, point: 30, less: .89, comes: {Z: 60, c: .8, k, turn: .66}}); const f = new Sheet(276, 216, 28, 0); f.turn(0, 0, 0, .74 * k, x - 1.4 * k, y - 3 * k); flesh(f, 0, 0, 1, .3, .8, 0); f.straight(); if (cuts === 1) { baked(b, [-.3, -.4, .85], {low: 1, high: 6}); baked(f, [.45, -.6, .65], {low: .6, high: 6}) } b.lay(f, 0, 0); if (cuts === 2) for (let i = 0; i < b.data.length; i += 4) if (b.data[i]) { b.data[i] = M.white; b.data[i + 1] = b.data[i + 2] = 128; b.data[i + 3] = 255 } s.lay(b, 0, 0) }
  return s
}
export function chop({view = "look", blade: cuts = 1} = {}) {
  if (view === "strike") return strike(cuts)
  const s = new Sheet(248, 216, 0, 0), hands = () => { for (const l of [...ARMS[view]].reverse()) limb(l).hand(s) }
  if (view === "look") { grip(s, [58, 106], [58, 148]); blade(s, {root: [57, 95], dir: -24, parts: [[21, 0], [18, 30], [17, -32], [32, 62]]}); profile(s, [56, 97], {k: 1.05, tip: -16}) }
  if (view === "up") { blade(s, {root: [124, 18], dir: 4, parts: [[60, 0]], wide: 8}); grip(s, [124, 30], [124, 68], 6); facing(s, [124, 18], {k: .84}) }
  if (view === "down") grip(s, [124, 118], [124, 162], 7)
  hands(); if (!cuts) return s
  const o = new Sheet(248, 216, 0, 0); if (view === "down") { edge(o, [124, 106]); facing(o, [124, 104], {k: .7, open: .8}) }
  if (cuts === 2) for (let i = 0; i < o.data.length; i += 4) if (o.data[i]) { o.data[i] = M.white; o.data[i + 1] = o.data[i + 2] = 128; o.data[i + 3] = 255 }          // 2: only its shape, all white, to know which dots are its own
  return s.lay(o, 0, 0)
}
