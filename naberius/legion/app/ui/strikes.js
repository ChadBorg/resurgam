// He strikes with both hands, seen from the front: the body that always stands there, whole, with its three necks between its shoulders. Up it stretches, down it sinks into its knees and leans over the cut, everything in one piece. Where his shoulders are comes from the body, so his arms (blows.js) always grow out of them
// Looked at for it: reference/sword, "The raised blow from the front" and the woodchoppers
import {STANCES, standing, rolls} from "./stand.js"
import {Sheet} from "./paint.js"
import {AT} from "./sleeve.js"
import {arms} from "./blows.js"
const X = 124, Y = 190, UP = 24, round = Math.round          // where he stands in the picture, and how far he's up out of his chair
const TOES = [[-9, 2], [-2, 4.6], [5, 4], [11, .6]], LEFT = [[-10, .6], [-4, 3.6], [3, 4], [9, 1]]
Object.assign(STANCES, {
  // stretched: his heels leave the floor, his shoulders go up with his arms
  lifts: {flies: 3, chest: [2, -3], hips: [1, -1], roll: 0, twist: [0, 0], wide: [-6, 6], dip: [0, 0], tilt: [-9, -9], out: [3, -3], open: [3, 3], knee: [-1, 2], edge: -2.4,
    R: {foot: [25, 27, 3], toes: TOES, light: 2.6, way: [[8, -62, 9.6], [15, -47, 9.8], [22, -35, 9], [23, -26, 7], [25, -14, 6.8]]}, L: {foot: [-21, -23, 2], toes: LEFT, light: 2.4, way: [[-8, -62, 9.6], [-13, -47, 9.6], [-19, -34, 8.6], [-20, -26, 7], [-21, -15, 6.8]]}},
  // through: both knees bent and apart, his hips far down, his chest over the cut
  falls: {flies: 10, chest: [-6, 19], hips: [2, 21], roll: -4, twist: [-.3, -.15], wide: [-13, 14], dip: [-1, -2], tilt: [0, 0], out: [3, -6], open: [7, 7], knee: [-1, 0], edge: -1.8,
    R: {foot: [36, 38, 4], toes: TOES, light: 2.8, way: [[9, -46, 9.8], [24, -40, 10.8], [36, -30, 10.2], [38, -19, 7.6], [36, -9, 7]]}, L: {foot: [-31, -33, 5], toes: LEFT, light: 3, way: [[-7, -46, 9.8], [-22, -40, 10.8], [-32.6, -30, 10.2], [-34, -19, 7.6], [-31, -9, 7]]}}})
// Where his two shoulders are in the picture, the one on the left first
export function shoulders(stance, near) {
  const {chest, tilt, out, roll} = standing(stance), lean = (x, y) => rolls(roll)(x, y).map((v, i) => v - [x, y][i]), at = v => [X + (v[0] - X) * near.z + near.x, Y + (v[1] - Y) * near.z + near.y]
  return [-1, 1].map((d, i) => { const l = lean(d * AT[0], AT[1] - 26); return at([X + round(chest[0]) + round(out[i]) + round(l[0]) + d * AT[0], Y - UP + round(chest[1]) + round(tilt[i]) + round(l[1]) + AT[1]]) })
}
export const POSES = {
  up: {stance: "lifts", near: {z: .8, x: 34, y: 2}, far: {F: [163, 47], aim: 30, bow: 1}, by: {F: [151.6, 53.6], aim: 30, bow: -1}, heads: {mid: {y: 2, jaw: .3, look: -1}, left: {y: 1, jaw: .5, tip: 4, x: -4}, right: {y: 1, jaw: .4, tip: 2, x: -4}}, hem: 0},
  down: {stance: "falls", near: {z: .88, x: 49, y: 3}, far: {F: [126, 151], aim: 268, bow: -1, seen: .78}, by: {F: [126.6, 134.6], aim: 268, bow: 1}, heads: {mid: {tip: -4, down: 1, jaw: .5, y: 2, look: -1}, left: {tip: -6, jaw: .5, y: -6, x: -3}, right: {tip: -8, jaw: .3, y: -4}}, hem: 2}}
// His arms for blows.js
export const hold = p => { const [l, r] = shoulders(p.stance, p.near); return {far: {S: l, ...p.far}, near: {S: r, ...p.by}, z: p.near.z} }
const HEAD = {lid: 0, jaw: 0, over: null, ear: 0, wind: 0, down: 0, look: 0, slim: 1, short: 0, tip: 0, x: 0, y: 0, turn: 0, across: 0}
export function stands(s, name, {sword = null, id = name, bare = false} = {}) {
  const p = typeof name === "string" ? POSES[name] : name, none = {what: "wrings", none: 1, elbow: [150, 130], wrist: [150, 130]}, wide = () => new Sheet(248, 216, 0, 0), h = hold(p)
  Object.assign(s, {up: UP, stands: 0, tails: 0, sag: 0, breath: 0, chest: 0, shift: null, hem: p.hem || 0, stance: p.stance, near: p.near, back: null, beast: null, band: null, armL: none, armR: none, book: {none: true}})
  for (const k of ["left", "mid", "right"]) Object.assign(s[k], HEAD, p.heads[k]); s.mid.read = 0
  s.victim = bare ? null : {view: "blow", light: [], paint: {id: "strike" + id, arms: "strike" + id, own: true, sleeves: () => arms(wide(), h, "sleeves"), sheet: () => { const t = sword ? sword(wide()) : wide(); return arms(t, h, "hands") }}}
}
