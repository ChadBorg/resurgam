// The cut, picture by picture, 24 of them a second: how he stands, where his fist is and where the blade points. It's measured after a real one: a man with a sword, a film with 30 pictures a second, looked at one by one.
// He holds still for a long time. Then his foot goes, then his hips, then the elbow; his fist comes down before the blade has moved at all, and the blade flies in three pictures. After that nothing moves.
import {standing, rolls} from "./stand.js"
import {fist} from "./sword.js"
const mix = (a, b, k) => typeof b === "number" ? (a ?? 0) + (b - (a ?? 0)) * k : Array.isArray(b) ? b.map((v, i) => mix(a?.[i], v, k)) : b && typeof b === "object" ? Object.fromEntries(Object.keys({...a, ...b}).map(i => [i, i in b ? mix(a?.[i], b[i], k) : a[i]])) : k < .5 ? a ?? b : b
// What the rest of him does: his heads and the arm with the book, which swings against the sword
const REST = {
  still: {left: {tip: -6, x: 0, y: 0, jaw: 0}, mid: {look: 0, down: 0, x: 0, y: 0, tip: 0, jaw: 0}, right: {tip: 0, x: 0, y: 0, jaw: 0}, armR: {elbow: [48, -52], wrist: [45, -40], what: "case", sleeve: "hangs"}, book: {x: 45, y: -32, lean: -2}, hem: 0},
  loaded: {left: {tip: -8, x: -1, y: 1, jaw: 0}, mid: {look: -1, down: 0, x: -2, y: 0, tip: 6, jaw: 0}, right: {tip: -8, x: 0, y: 0, jaw: 0}, armR: {elbow: [64, -73], wrist: [84, -61], what: "case", sleeve: "leans"}, book: {x: 66, y: -44, lean: 4}, hem: 0},
  struck: {left: {tip: -8, x: -1, y: 3, jaw: .8}, mid: {look: 1, down: 0, x: 0, y: 4, tip: -8, jaw: 1}, right: {tip: 12, x: 0, y: 3, jaw: .8}, armR: {elbow: [76, -88], wrist: [90, -78], what: "case", sleeve: "leans"}, book: {x: 92, y: -71, lean: -12}, hem: 3},
  spent: {left: {tip: -10, x: 0, y: 0, jaw: 0}, mid: {look: 1, down: 1, x: 2, y: 2, tip: -6, jaw: 0}, right: {tip: 8, x: 0, y: 0, jaw: 0}, armR: {elbow: [60, -56], wrist: [64, -43], what: "case", sleeve: "hangs"}, book: {x: 64, y: -35, lean: 0}, hem: 0},
  sunk: {left: {tip: -12, x: 0, y: 2, jaw: 0}, mid: {look: 1, down: 1, x: 2, y: 4, tip: -6, jaw: 0}, right: {tip: 10, x: 0, y: 1, jaw: 0}, armR: {elbow: [60, -56], wrist: [64, -43], what: "case", sleeve: "hangs"}, book: {x: 64, y: -35, lean: 0}, hem: 0}}
// The blade's way in the cut. k: 1 when it begins, 0 when it's through. His fist comes down on the same round line, so the bow it leaves behind and the pictures before it are one movement
const FROM = -143, DOWN = [25, -74], THROUGH = [110, 165], bowed = k => ({aim: 195 + FROM * k, at: [THROUGH[0] - DOWN[0] * k ** 1.3, THROUGH[1] + DOWN[1] * k ** 1.3], away: 1 - .15 * k, sweep: k < .7 ? {from: FROM, shift: DOWN, rest: k} : null})
// What's left of the bow in the pictures after it: it stays where it was, his fist goes on
const LEFT = gone => ({from: FROM, shift: DOWN, aim: 195, at: THROUGH, gone})
// n: the picture. to: which stance he is on the way to; go: how far his feet, his hips and what is above them have come, in twenty-fourths. at, elbow: where his fist and his elbow are in the picture. aim: where the blade points, 0 to the left, 90 up, 180 to the right. away: how much of its length one sees. lamp: up there it's dark, only the stone in the sword lights his hand
export const KEYS = [
  {n: 0, to: "still>loaded", go: [0, 0, 0], at: [43, 118], elbow: [80, 124], aim: 92, away: 1, view: "palm", sleeve: "reach"},
  {n: 4, to: "still>loaded", go: [16, 9, 4], at: [46, 104], elbow: [74, 118], aim: 82, away: .82, view: "palm", sleeve: "reach"},
  {n: 8, to: "still>loaded", go: [24, 18, 14], at: [59, 70], elbow: [61, 115], aim: 54, away: .66, view: "long", sleeve: "reach", behind: true, lamp: 1.6},
  {n: 12, to: "still>loaded", go: [24, 24, 24], at: [80, 40], elbow: [67, 87], aim: 26, away: .57, view: "long", sleeve: "reach", behind: true, lamp: 1.6},
  {n: 22, to: "loaded>struck", go: [0, 0, 0], at: [81, 39], elbow: [67, 86], aim: 24, away: .56, view: "long", sleeve: "reach", behind: true, lamp: 1.6},
  {n: 24, to: "loaded>struck", go: [16, 8, 0], at: [81, 39], elbow: [66, 87], aim: 24, away: .56, view: "long", sleeve: "reach", behind: true, lamp: 1.6},
  {n: 25, to: "loaded>struck", go: [24, 17, 1], at: [82, 51], elbow: [59, 95], aim: 31, away: .65, view: "long", sleeve: "reach", lamp: 1.6},
  {n: 26, to: "loaded>struck", go: [24, 22, 9], at: [84, 84], elbow: [53, 118], aim: 52, away: .85, view: "long", sleeve: "reach", behind: true, lamp: .8},
  {n: 27, to: "loaded>struck", go: [24, 24, 16], elbow: [40, 119], view: "cut", sleeve: "folds", behind: true, lamp: 1.1, ...bowed(.5)},
  {n: 28, to: "loaded>struck", go: [24, 24, 21], elbow: [50, 124], view: "cut", sleeve: "folds", lamp: 1.1, ...bowed(.27)},
  {n: 29, to: "loaded>struck", go: [24, 24, 24], elbow: [71, 120], view: "cut", sleeve: "folds", lamp: 1.1, ...bowed(0)},
  {n: 30, sweep: LEFT(.5), to: "struck>spent", go: [24, 7, 8], at: [94, 162], elbow: [62, 116], aim: 203, away: 1, view: "cut", sleeve: "folds", lamp: 1.1},
  {n: 31, sweep: LEFT(.8), to: "struck>spent", go: [24, 16, 18], at: [80, 156], elbow: [56, 112], aim: 207, away: 1, view: "over", sleeve: "folds", lamp: 1.1},
  {n: 32, to: "struck>spent", go: [24, 24, 24], at: [71, 152], elbow: [53, 109], aim: 207, away: 1, view: "over", sleeve: "folds", lamp: 1.1, stands: 1},
  {n: 40, to: "spent>sunk", go: [24, 24, 24], at: [70, 154], elbow: [51, 111], aim: 206, away: 1, view: "over", sleeve: "folds", lamp: 1.1, stands: 1}]
// Which of these pictures is shown when. The blade itself runs as it was measured, one for one. But he begins slowly and is drawn back slowly, and after the cut nothing stops dead: for eight pictures cloth, arms and knees sink on, each less than the one before (the curve of the real cut, LEARNED.md)
export const TIME = [0, .3, .8, 1.5, 2.5, 3.7, 5, 6.3, 7.5, 8.6, 9.6, 10.4, 11, 11.4, 11.7, 12, ...Array.from({length: 8}, (_, i) => 13 + i), 22, 23, 24, 25, 26, 27, 28, 29, 29.6, 30.1, 30.5, 30.9, 31.2, 31.5, 31.75, 32, 33.2, 34.6, 36, 37.2, 38.2, 39, 39.5, 39.8, 40]
const HEM = {29: 3, 29.6: 3, 30.1: 1, 30.5: -1, 30.9: -3, 31.2: -4, 31.5: -4, 31.75: -3, 32: -2, 33.2: -1, 34.6: 1, 36: 2, 37.2: 2, 38.2: 1}          // the hem swings on after him, over and back
// His other arm, from the moment the blade comes: it swings back and his hand lands on his back, the way men with sabres stand. So the shoulders turn, and nothing of his is in the way of the blade.
// In the picture: his elbow, his wrist. Before that it's in REST: he opens his hand and flings it out, as fencers do
const TUCK = [{n: 26, elbow: [190, 121], wrist: [184, 141], roll: 0}, {n: 27, elbow: [178, 127], wrist: [160, 141], roll: 20}, {n: 28, elbow: [169, 130], wrist: [137, 145], hid: true}, {n: 29, elbow: [165, 131], wrist: [132, 145], hid: true}, {n: 32, elbow: [168, 128], wrist: [135, 143], hid: true}]
const tucked = (n, X, Y) => { if (n < 26) return null; const i = TUCK.findLastIndex(k => k.n <= n), a = TUCK[i], b = TUCK[Math.min(i + 1, TUCK.length - 1)], k = b.n > a.n ? (n - a.n) / (b.n - a.n) : 0, at = j => mix(a[j], b[j], k).map((v, m) => Math.round(v - [X, Y][m])); return {what: "back", hand: "swing", roll: a.roll || 0, elbow: at("elbow"), wrist: at("wrist"), ...(a.hid && {hid: true}), ...(n >= 29 && {claws: [ends(n)[0] + 2 - X, ends(n)[1] - 18 - Y].map(Math.round)})} }          // claws: from the moment he stands with it on his back, its fingers round his waist
// The book hangs at his belt (tome.js) and weighs. Where the belt ends in the picture, and what the book does under it: it hangs after him, comes two pictures later than he does, swings over and back and comes to rest
const BELT = [[0, 147, 122], [4, 153, 123], [8, 160, 125], [12, 165, 126], [22, 166, 127], [24, 157, 131], [25, 146, 137], [26, 138, 139], [27, 134, 139], [28, 132, 140], [29, 134, 139], [30, 135, 137], [32, 136, 131], [40, 136, 133]], TAIL = 12
const ends = n => { const i = Math.max(0, BELT.findLastIndex(k => k[0] <= n)), a = BELT[i], b = BELT[Math.min(i + 1, BELT.length - 1)], k = b[0] > a[0] ? (n - a[0]) / (b[0] - a[0]) : 0; return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] }
let hung = null
const swings = n => { if (!hung) { hung = new Map(); let x = 21, v = 0, p = ends(0), w = 0; for (const m of TIME) { const e = ends(m); const go = e[0] - p[0]; v += -.07 * x - .1 * v - (go - w) * .8; w = go; p = e; if (m > 1) x = Math.max(-15, Math.min(21, x + v)); else v = 0; hung.set(m, x) } } const x = Math.round(hung.get(n) ?? hung.get(TIME.findLast(m => m <= n)) ?? 0), [X, Y] = ends(n); return {at: [Math.round(X) + x, Math.round(Y) + TAIL - Math.round(x * x / 60)], hung: [x, TAIL - Math.round(x * x / 60)], lean: Math.max(-7, Math.min(7, Math.round(x * .45)))} }
export const STILL = 29          // the picture in which the blade is through
// The sword as it is since it has bitten and bled (feeds.js)
export const FED_SWORD = {blood: 1, crack: 3, bite: 1, lit: .6, heat: .4}
// The same for any picture between them, as the scene wants to have it
export function stroke(n) {
  const i = Math.max(0, KEYS.findLastIndex(k => k.n <= n)), a = KEYS[i], b = KEYS[Math.min(i + 1, KEYS.length - 1)], l = b.n - a.n, k = l ? (n - a.n) / l : 0, [from, to] = b.to.split(">"), same = a.to === b.to, first = same ? a.go : [0, 0, 0], go = first.map((v, j) => Math.round(v + (b.go[j] - v) * k))
  const stance = i === 0 && !k ? null : k || same ? `${from}>${to}:${go}` : `${a.to}:${a.go}`, how = standing(stance || "still"), lean = rolls(how.roll), [dx, dy] = lean(-41, -102).map((v, j) => Math.round(v - [-41, -102][j])), A = 124 + Math.round(how.chest[0]) + Math.round(how.out[0]) + dx, U = 166 + Math.round(how.chest[1]) + Math.round(how.tilt[0]) + dy, [ex, ey] = lean(41, -102).map((v, j) => Math.round(v - [41, -102][j])), own = ([x, y]) => [A - x, y - U]
  const at = own(mix(a.at, b.at, k)), aim = mix(a.aim, b.aim, k), off = fist([0, 0], aim, n > 5.5 && n < 8 ? "turned" : a.view), rest = mix(REST[a.to.split(">")[0]], REST[a.to.split(">")[1]], a.go[2] / 24), next = mix(REST[from], REST[to], b.go[2] / 24), B = 124 + Math.round(how.chest[0]) + Math.round(how.out[1]) + ex, V = 166 + Math.round(how.chest[1]) + Math.round(how.tilt[1]) + ey, {armR: free, book: held, ...more} = mix(rest, next, k), back = tucked(n, B, V), bag = swings(n), book = {x: bag.at[0] - B, y: bag.at[1] - V, lean: bag.lean, hung: bag.hung},
    armR = back || {...free, what: n > 1.6 ? "swing" : "case", ...(n > 1.6 ? {loose: 1, roll: -10 * Math.round(2 + 5 * Math.min(1, n / 10))} : n > .2 && {loose: n > .5 ? 4 : 2})}
  return {up: 24, stance, ...more, ...(HEM[n] != null && {hem: HEM[n]}), armR, book: {n: 0, one: true, k: 1, lift: null, ...book}, armL: {what: "sword", ...FED_SWORD, elbow: own(mix(a.elbow, b.elbow, k)), wrist: [at[0] - off[0], at[1] - off[1]], aim, away: mix(a.away, b.away, k), view: n > 5.5 && n < 8 ? "turned" : a.view, sleeve: a.sleeve, ...(a.behind && {behind: true}), ...(a.lamp && {lamp: a.lamp}), ...(n > STILL && n < 31.6 ? {sweep: LEFT(Math.round(Math.min(.95, .1 + .4 * (n - STILL)) * 20) / 20)} : a.sweep && !k && {sweep: a.sweep}), ...(a.stands && {stands: 1})}}
}
// Where the point is in the picture
export const tip = n => { const i = Math.max(0, KEYS.findLastIndex(k => k.n <= n)), a = KEYS[i], b = KEYS[Math.min(i + 1, KEYS.length - 1)], k = b.n > a.n ? (n - a.n) / (b.n - a.n) : 0, [x, y] = mix(a.at, b.at, k), r = mix(a.aim, b.aim, k) * Math.PI / 180, l = 13 + 31 + 71 * mix(a.away, b.away, k); return [x - l * Math.cos(r), y - l * Math.sin(r)] }
