// He strikes with both hands, seen from the front: the body that always stands there, whole, with its three necks between its shoulders. Up it stretches, down it sinks into its knees and leans over the cut, everything in one piece. Where his shoulders are comes from the body, so his arms (blows.js) always grow out of them
// Looked at for it: reference/sword, "The raised blow from the front" and the woodchoppers
import {STANCES, standing, rolls} from "./stand.js"
import {MAT as M, Sheet} from "./paint.js"
import {AT} from "./sleeve.js"
import {arms} from "./blows.js"
const X = 124, Y = 190, UP = 24, round = Math.round          // where he stands in the picture, and how far he's up out of his chair
const TOES = [[-9, 2], [-2, 4.6], [5, 4], [11, .6]], LEFT = [[-10, .6], [-4, 3.6], [3, 4], [9, 1]]
Object.assign(STANCES, {
  // gathered under the blade: his knees give, his shoulders come in and up with his arms
  lifts: {flies: 4, chest: [0, 9], hips: [0, 8], roll: 0, twist: [0, 0], wide: [-6, 7], dip: [-1, -1], tilt: [-7, -7], out: [8, -8], open: [4, 4], knee: [-1, 0], edge: -2.4,
    R: {foot: [27, 29, 3], toes: TOES, light: 2.6, way: [[8, -56, 9.6], [18, -44, 10], [28, -33, 9.4], [28, -24, 7.2], [27, -13, 7]]}, L: {foot: [-22, -24, 2], toes: LEFT, light: 2.6, way: [[-8, -56, 9.6], [-16, -44, 9.8], [-24, -33, 9], [-24, -24, 7.2], [-22, -14, 7]]}},
  // through: his hips stay behind, his chest falls over the cut, the leg behind him gets long
  falls: {flies: 10, chest: [-9, 31], hips: [3, 24], roll: -4, twist: [-.2, -.1], wide: [-12, 14], dip: [-1, -2], tilt: [0, 0], out: [2, -2], open: [7, 6], knee: [-1, 0], edge: -1.8,
    R: {foot: [50, 53, 3], toes: TOES, light: 2.4, way: [[11, -44, 9.8], [26, -39.6, 10.6], [38.4, -32, 9.8], [43.6, -21, 7.4], [48.6, -9, 6.8]]}, L: {foot: [-47, -49, 4], toes: LEFT, light: 3, way: [[-7, -44, 9.8], [-22, -39.4, 10.8], [-35.4, -31.4, 10.2], [-40.6, -20, 7.6], [-45.4, -9, 7]]}}})
// Where his two shoulders are in the picture, the one on the left first
export function shoulders(stance, near) {
  const {chest, tilt, out, roll} = standing(stance), lean = (x, y) => rolls(roll)(x, y).map((v, i) => v - [x, y][i]), at = v => [X + (v[0] - X) * near.z + near.x, Y + (v[1] - Y) * near.z + near.y]
  return [-1, 1].map((d, i) => { const l = lean(d * AT[0], AT[1] - 26); return at([X + round(chest[0]) + round(out[i]) + round(l[0]) + d * AT[0], Y - UP + round(chest[1]) + round(tilt[i]) + round(l[1]) + AT[1]]) })
}
export const POSES = {
  up: {stance: "lifts", near: {z: 1, x: 22, y: 0}, far: {F: [146, 31], aim: 54, bow: 1}, by: {F: [138, 42], aim: 54, bow: -1}, heads: {mid: {y: 13, jaw: .3, look: -1}, left: {y: 11, jaw: .5, tip: -11, x: 1, ear: 0}, right: {y: 11, jaw: .4, tip: -11, x: 1, ear: 0}}, hem: 0, fur: 11},
  down: {stance: "falls", near: {z: 1, x: 20, y: 0}, far: {F: [126, 163], aim: 268, bow: -1}, by: {F: [126.6, 145.8], aim: 268, bow: 1}, heads: {mid: {tip: -4, down: 1, jaw: .5, y: 0, look: -1}, left: {tip: -8, jaw: .5, y: -2, x: -2}, right: {tip: -8, jaw: .3, y: -4, x: -2}}, hem: 2}}
// Where his outer heads lie over his raised arms it gets darker on the sleeves, or black fur and dark cloth become one: three dots round each muzzle, however he holds it, only on what's there already
export function shades(t, {stance, near, heads}) {
  const {chest} = standing(stance), was = t.data.slice()
  for (const [k, d] of [["left", -1], ["right", 1]]) { const h = heads[k], x = near.x + X + chest[0] + d * (17 + h.x), y = near.y + Y - UP + chest[1] - 92 + h.y, a = (h.tip + 11) * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); t.poly([[9, -22], [14, -19], [20, -15], [30, -12], [36, -10], [39, -6], [37, 3], [32, 10], [12, 10]].map(([u, v]) => [x + d * (u * c + v * n), y + v * c - u * n]), M.coat, {flat: true, lift: -3}) }
  for (let i = 0; i < was.length; i += 4) if (was[i] !== M.coat || !was[i + 3]) for (let j = 0; j < 4; j++) t.data[i + j] = was[i + j]
  return t
}
// His arms for blows.js
export const hold = p => { const [l, r] = shoulders(p.stance, p.near); return {far: {S: l, ...p.far}, near: {S: r, ...p.by}, z: p.near.z} }
const HEAD = {lid: 0, jaw: 0, over: null, ear: 0, wind: 0, down: 0, look: 0, slim: 1, short: 0, tip: 0, x: 0, y: 0, turn: 0, across: 0}
export function stands(s, name, {sword = null, id = name, bare = false} = {}) {
  const p = typeof name === "string" ? POSES[name] : name, none = {what: "wrings", none: 1, elbow: [150, 130], wrist: [150, 130]}, wide = () => new Sheet(248, 216, 0, 0), h = hold(p)
  Object.assign(s, {up: UP, stands: 0, tails: 0, sag: 0, breath: 0, chest: 0, shift: null, hem: p.hem || 0, fur: p.fur || 0, stance: p.stance, near: p.near, back: null, beast: null, band: null, armL: none, armR: none, book: {none: true}})
  for (const k of ["left", "mid", "right"]) Object.assign(s[k], HEAD, p.heads[k]); s.mid.read = 0
  s.victim = bare ? null : {view: "blow", light: [], paint: {id: "strike" + id, arms: "strike" + id, own: true, sleeves: () => shades(arms(wide(), h, "sleeves"), p), sheet: () => { const t = sword ? sword(wide()) : wide(); return arms(t, h, "hands") }}}
}
