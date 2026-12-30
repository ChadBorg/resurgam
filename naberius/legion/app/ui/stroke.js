// The cut, picture by picture, 24 of them a second: how he stands, where his fist is and where the blade points. It's measured after a real one: a man with a sword, a film with 30 pictures a second, looked at one by one.
// He holds still for a long time. Then his foot goes, then his hips, then the elbow; his fist comes down before the blade has moved at all, and the blade flies in three pictures. After that nothing moves.
import {standing, rolls} from "./stand.js"
import {fist} from "./sword.js"
const mix = (a, b, k) => typeof b === "number" ? (a ?? 0) + (b - (a ?? 0)) * k : Array.isArray(b) ? b.map((v, i) => mix(a?.[i], v, k)) : b && typeof b === "object" ? Object.fromEntries(Object.keys({...a, ...b}).map(i => [i, i in b ? mix(a?.[i], b[i], k) : a[i]])) : k < .5 ? a ?? b : b
// What the rest of him does: his heads and the arm with the book, which swings against the sword
const REST = {
  still: {left: {tip: -6, x: 0, y: 0, jaw: 0}, mid: {look: 0, down: 0, x: 0, y: 0, tip: 0, jaw: 0}, right: {tip: 0, x: 0, y: 0, jaw: 0}, armR: {elbow: [48, -52], wrist: [45, -40], what: "case", sleeve: "hangs"}, book: {x: 45, y: -32, lean: -2}, hem: 0},
  loaded: {left: {tip: -10, x: -3, y: -3, jaw: 0}, mid: {look: -1, down: 0, x: -2, y: 0, tip: 6, jaw: 0}, right: {tip: -8, x: 0, y: 0, jaw: 0}, armR: {elbow: [60, -68], wrist: [66, -52], what: "case", sleeve: "leans"}, book: {x: 66, y: -44, lean: 4}, hem: 0},
  struck: {left: {tip: -8, x: -1, y: 3, jaw: .8}, mid: {look: 1, down: 0, x: 0, y: 4, tip: -8, jaw: 1}, right: {tip: 12, x: 0, y: 3, jaw: .8}, armR: {elbow: [76, -88], wrist: [90, -78], what: "case", sleeve: "leans"}, book: {x: 92, y: -71, lean: -12}, hem: 3},
  spent: {left: {tip: -10, x: 0, y: 0, jaw: 0}, mid: {look: 1, down: 1, x: 2, y: 2, tip: -6, jaw: 0}, right: {tip: 8, x: 0, y: 0, jaw: 0}, armR: {elbow: [60, -56], wrist: [64, -43], what: "case", sleeve: "hangs"}, book: {x: 64, y: -35, lean: 0}, hem: 0}}
// The blade's way in the cut. k: 1 when it begins, 0 when it's through. His fist comes down on the same round line, so the bow it leaves behind and the pictures before it are one movement
const FROM = -144, DOWN = [6, -51], THROUGH = [88, 151], bowed = k => ({aim: 189 + FROM * k, at: [THROUGH[0] - DOWN[0] * k ** 1.3, THROUGH[1] + DOWN[1] * k ** 1.3], away: 1 - .1 * k, sweep: k < .6 ? {from: FROM * (1 - k), shift: DOWN.map(v => v * (1 - k ** 1.3))} : null})
// What's left of the bow in the pictures after it: it stays where it was, his fist goes on
const LEFT = gone => ({from: FROM, shift: DOWN, aim: 189, at: THROUGH, gone})
// n: the picture. to: which stance he is on the way to; go: how far his feet, his hips and what is above them have come, in twenty-fourths. at, elbow: where his fist and his elbow are in the picture. aim: where the blade points, 0 to the left, 90 up, 180 to the right. away: how much of its length one sees. lamp: up there it's dark, only the stone in the sword lights his hand
export const KEYS = [
  {n: 0, to: "still>loaded", go: [0, 0, 0], at: [43, 116], elbow: [80, 122], aim: 92, away: 1, view: "palm", sleeve: "reach"},
  {n: 4, to: "still>loaded", go: [16, 9, 4], at: [46, 104], elbow: [74, 118], aim: 82, away: .82, view: "palm", sleeve: "reach"},
  {n: 8, to: "still>loaded", go: [24, 18, 14], at: [62, 72], elbow: [65, 102], aim: 54, away: .66, view: "long", sleeve: "reach", behind: true, lamp: 1.6},
  {n: 12, to: "still>loaded", go: [24, 24, 24], at: [87, 47], elbow: [72, 91], aim: 30, away: .6, view: "long", sleeve: "reach", behind: true, lamp: 1.6},
  {n: 22, to: "loaded>struck", go: [0, 0, 0], at: [88, 46], elbow: [72, 90], aim: 28, away: .58, view: "long", sleeve: "reach", behind: true, lamp: 1.6},
  {n: 24, to: "loaded>struck", go: [18, 4, 0], at: [88, 46], elbow: [70, 91], aim: 28, away: .58, view: "long", sleeve: "reach", behind: true, lamp: 1.6},
  {n: 25, to: "loaded>struck", go: [24, 11, 4], at: [86, 54], elbow: [62, 96], aim: 33, away: .66, view: "long", sleeve: "reach", behind: true, lamp: 1.6},
  {n: 26, to: "loaded>struck", go: [24, 17, 11], at: [84, 80], elbow: [55, 108], aim: 52, away: .85, view: "long", sleeve: "reach", lamp: .8},
  {n: 27, to: "loaded>struck", go: [24, 21, 17], elbow: [51, 119], view: "long", sleeve: "folds", ...bowed(.7)},
  {n: 28, to: "loaded>struck", go: [24, 23, 22], elbow: [50, 128], view: "long", sleeve: "folds", ...bowed(.33)},
  {n: 29, to: "loaded>struck", go: [24, 24, 24], elbow: [50, 133], view: "long", sleeve: "folds", ...bowed(0)},
  {n: 30, sweep: LEFT(.42), to: "struck>spent", go: [24, 7, 8], at: [79, 151], elbow: [47, 127], aim: 202, away: 1, view: "long", sleeve: "folds"},
  {n: 31, sweep: LEFT(.68), to: "struck>spent", go: [24, 16, 18], at: [68, 146], elbow: [45, 119], aim: 210, away: 1, view: "over", sleeve: "folds"},
  {n: 32, to: "struck>spent", go: [24, 24, 24], at: [64, 145], elbow: [44, 116], aim: 211.5, away: 1, view: "over", sleeve: "folds", stands: 1}]
export const STILL = 29          // the picture in which the blade is through
// The same for any picture between them, as the scene wants to have it
export function stroke(n) {
  const i = Math.max(0, KEYS.findLastIndex(k => k.n <= n)), a = KEYS[i], b = KEYS[Math.min(i + 1, KEYS.length - 1)], l = b.n - a.n, k = l ? (n - a.n) / l : 0, [from, to] = b.to.split(">"), same = a.to === b.to, first = same ? a.go : [0, 0, 0], go = first.map((v, j) => Math.round(v + (b.go[j] - v) * k))
  const stance = i === 0 && !k ? null : k || same ? `${from}>${to}:${go}` : `${a.to}:${a.go}`, how = standing(stance || "still"), lean = rolls(how.roll), [dx, dy] = lean(-41, -102).map((v, j) => Math.round(v - [-41, -102][j])), A = 124 + Math.round(how.chest[0]) + Math.round(how.out[0]) + dx, U = 166 + Math.round(how.chest[1]) + Math.round(how.tilt[0]) + dy, own = ([x, y]) => [A - x, y - U]
  const at = own(mix(a.at, b.at, k)), aim = mix(a.aim, b.aim, k), off = fist([0, 0], aim, a.view), rest = mix(REST[a.to.split(">")[0]], REST[a.to.split(">")[1]], a.go[2] / 24), next = mix(REST[from], REST[to], b.go[2] / 24), {armR, book, ...more} = mix(rest, next, k)
  return {up: 24, stance, ...more, armR, book: {n: 0, one: true, k: 1, lift: null, ...book}, armL: {what: "sword", elbow: own(mix(a.elbow, b.elbow, k)), wrist: [at[0] - off[0], at[1] - off[1]], aim, away: mix(a.away, b.away, k), view: a.view, sleeve: a.sleeve, ...(a.behind && {behind: true}), ...(a.lamp && {lamp: a.lamp}), ...(a.sweep && !k && {sweep: a.sweep}), ...(a.stands && {stands: 1})}}
}
// Where the point is in the picture
export const tip = n => { const i = Math.max(0, KEYS.findLastIndex(k => k.n <= n)), a = KEYS[i], b = KEYS[Math.min(i + 1, KEYS.length - 1)], k = b.n > a.n ? (n - a.n) / (b.n - a.n) : 0, [x, y] = mix(a.at, b.at, k), r = mix(a.aim, b.aim, k) * Math.PI / 180, l = 9 + 31 + 71 * mix(a.away, b.away, k); return [x - l * Math.cos(r), y - l * Math.sin(r)] }
