// Once, at the very end, when it has crushed his hand and he has howled: he lifts the new glove, its back to us, folds his fingers in one after the other, and one of them stays up.
// It's the glove of worn.js seen from behind, upright: the same black iron, the same stone, the same five ribs. As every hand does that (reference/finger): the long finger is as long as the hand is wide, on both sides of it the others stand as round humps, a third as high, their points hidden behind them. His thumb lies at the side
// Every finger is set row by row, in whole dots, in each of its sizes: a plate, a joint a little wider than it, the next plate. Light only down one side
import {T, poly, line, dot, rod, spike, stone, crack} from "./worn.js"
import {MAT as M, Sheet} from "./paint.js"
const {max, min, round, floor, tan, PI} = Math, mix = (a, b, k) => a + (b - a) * k
//   the tones of a row, w dots wide: along a plate, along the edge of one, along a joint. The one that stands catches more light
const ALONG = {5: "k4 k2 k1 k1 k1", 6: "k4 k3 k2 k1 k1 k1", 7: "k4 k3 k2 k2 k1 k1 k1"}, LIP = {5: "k4 lip lip k4 k2", 6: "k4 lip lip lip k4 k2", 7: "lip lip lip lip lip k4 k2"}, ROUND = {5: "k3 k3 k2 k2 k1", 6: "k4 k3 k3 k2 k2 k1", 7: "k4 k4 k3 k3 k2 k1 k1"}
const NIGHT = 128 + 11 * T.k0[1] + 6
const row = (t, w) => t[w].split(" "), inner = (t, w) => ["", ...row(t, w).slice(1, -1), ""], black = w => Array(w).fill("k0"), wide = r => [r[0], ...r, "k1"]
//   his claws from behind: a nail of iron on the last plate, broad at its root, hooked to the front, narrower than the finger it grows from. By how many rows of it one sees
const NAIL = [["", "", "", "", "", "pale", ""], ["", "", "", "", "pale", "lip", ""], ["", "", "", "pale", "lip", "", ""], ["", "", "pale", "lip", "dull", "", ""], ["", "", "pale", "lip", "dull", "", ""]]
//   the long one, from its tip down: w wide, its three plates a, b, c rows long
const stands = (w, a, b, c, bare) => {
  const n = (7 - w) >> 1, nail = NAIL.map(r => bare ? Array(w).fill("") : r.slice(n, n + w)), out = [...nail, [...inner(ALONG, w)].map((t, i) => nail[4][i] || t && "k1")], plate = (l, joint) => { if (joint) out.push(inner(black(w).reduce((o, t) => (o[w] = (o[w] || "") + t + " ", o), {}), w).map(t => t.trim()), wide(row(LIP, w)), wide(row(ROUND, w))); for (let i = joint ? 2 : 0; i < l; i++) out.push(row(ALONG, w)) }
  const k = row(ALONG, w); out.push(k.map((t, i) => nail[4][i] ? "k0" : t)); plate(c - 1); if (w > 6) for (const r of out.slice(4)) r[w - 1] = ""; plate(b, 1); plate(a, 1); return bare ? out.slice(4) : out
}
//   folded in: a round hump, its upper joint, black, and the plate under it. h: how high
const hump = (w, h) => { const top = max(3, round(h * .55)), out = [inner(LIP, w), row(LIP, w), row(ROUND, w)]; while (out.length < top) out.push(row(ALONG, w)); out.push(black(w), row(LIP, w)); while (out.length < h) out.push(row(ALONG, w)); return out }
//   from left to right: little, ring, the one, first. x: its left side, y: where it grows out of his hand, w: how wide, long: its plates, h: how high it is when it's folded, tip: where the point of its long claw bends to
export const FOUR = [{x: -13, y: -13, w: 5, long: [6, 4, 4], h: 8, tip: -3.4}, {x: -7, y: -15, w: 6, long: [8, 7, 5], h: 10, tip: -2.4}, {x: 0, y: -15, w: 7, long: [10, 8, 7], h: 10, tip: 1}, {x: 8, y: -14, w: 6, long: [8, 6, 5], h: 10, tip: 3.4}]
const shape = ({w, long: [a, b, c], h}, k, far) => far && k <= .25 ? stands(w, a - 1, b - 1, c, true) : far && k <= .6 ? stands(w, round(a * .7), round(b * .5), 3, true) : k >= .9 ? hump(w, h) : k > .6 ? hump(w, h + 3) : k > .25 ? stands(w, round(a * .8), round(b * .6), 3).slice(2) : stands(w, a, b, c)
// dim: 1 while it still turns, as dark as it is lying, 0 once it stands before us
// folds: how far each of the four is bent away from us, 0 straight, 1 folded in. thumb: the same for him. claws: 1 while the hand is open, then they bend over to the front, .66 and .33, and at 0 one looks along the last one, so there's only a short piece of it
export function flipped(s, X, Y, turned, roll, o) {
  const {folds = [1, 1, 0, 1], thumb = 1, claws = 0, lit = 0, dim = 0} = o, k = tan(roll * PI / 180), lean = y => round(y * k), at = (x, y) => [X + (turned ? -x : x) + lean(-y) , Y + y], P = p => p.map(([x, y]) => at(x, y)); let first = true
  const set = (x, y, t, claw) => { if (!t) return; const u = X + (turned ? -x - 1 : x) + lean(-y), v = Y + y; dot(s, u, v, t); if (claw) (s.spikes ||= new Uint8Array(s.w * s.h))[(floor(v) + s.oy) * s.w + floor(u) + s.ox] = 1 }          // a claw has no light line round it
  const finger = (f, k) => { const rows = shape(f, k, claws > .1 && k <= .6), n = rows.length, X = f.x + f.w / 2, Y = f.y - n; if (claws > .1 && k <= .6) { const l = 13 * (1 - k * .5), h = roll < -10 ? -1 : 1, to = claws > .8 ? [[f.tip * 1.2, -l * .5], [f.tip, -l]] : claws > .5 ? [[h, -l * .95], [6 * h, -l * .62]] : [[1.6 * h, -l * .8], [6 * h, -1.4]]; spike(s, ...P([[X, Y + 3], ...to.map(([a, b]) => [X + a, Y + b])]), f.w - .4) } rows.forEach((r, j) => { const y = f.y - n + j, off = (r.length - f.w) / 2; r.forEach((t, i) => set(f.x + i - off, y, t, j < 5 && /pale|lip|dull/.test(t) && k <= .25)) }); return n }
  const own = () => { if (!first) return; first = false
    const tall = [0, 1, 3, 2].map(i => [i, finger(FOUR[i], folds[i])]); for (const [i, n] of tall) if (i < 3) { const f = FOUR[i], g = FOUR[i + 1], h = min(n, tall.find(([j]) => j === i + 1)[1]); for (let y = 0; y < h; y++) set(f.x + f.w, max(f.y, g.y) - 1 - y, "k0") }          // between two of them it's black
    // the back of his hand: dark iron, a light edge on the left, and four grooves that run from between his fingers towards the stone
    const back = [[-13, -14], [14, -14], [13, -9], [10, -4], [7.4, 1], [-6.4, 1], [-10, -4], [-13, -9]]; poly(s, P(back), "k1"); line(s, P([[-12.6, -10], [-12.6, -9], [-9.6, -4], [-6.4, .6]]), "k3"); for (const [a, b] of [[[-9, -11.4], [-6.4, -7.4]], [[-3.6, -11.4], [-3, -9.6]], [[9, -11.4], [7.4, -7.4]]]) line(s, P([a, b]), "k3")
    for (const [a, b] of [[[-7.6, -13], [-5, -8.6]], [[-.6, -13], [-.6, -11]], [[7.4, -13], [6, -8.6]], [[-7, -3], [-4, .4]], [[8, -3], [5, .4]]]) line(s, P([a, b]), "k0")
    // his thumb: folded, it lies close at the side, two plates and the bend between them. Open, it stands away from his hand
    const D = s.data, was = s.mask?.slice(), t = p => P([[8, -.6], [mix(17, 14.4, thumb), mix(-8, -7.4, thumb)], [mix(21, 15.4, thumb), mix(-15, -15.6, thumb)]]); rod(s, t(), 5.4, {cuts: [3, 10], tones: ["lip", "k3", "k2", "k1"], mid: 1.6}); for (let i = 0; was && i < was.length; i++) if (!was[i] && s.mask[i] && D[i * 4] === M.steel && D[i * 4 + 3] < NIGHT) { s.mask[i] = 0; D.fill(0, i * 4, i * 4 + 4) }          // outside it has no black edge: the light line lies right on it
    if (thumb < .8) spike(s, ...P([[mix(20.6, 15.6, thumb), mix(-14, -14.6, thumb)], [mix(23, 16, thumb), mix(-19, -21, thumb)], [mix(22, 10.6, thumb), mix(-26, -25, thumb)]]), 4.4)
    for (const f of FOUR) { [inner(LIP, f.w), row(ROUND, f.w), row(ALONG, f.w)].forEach((r, j) => r.forEach((t, i) => set(f.x + i, f.y + j, t || "k0"))) }          // the caps on his knuckles
    if (!(folds[2] > .3)) for (const [x, y] of [[0, -20], [1, -20], [0, -29], [1, -30], [0, -37], [6, -23], [6, -31]]) set(x, y, "k0")          // a nick in the edge of every plate
    if (o.drop != null && !(folds[2] > .3)) { const y = round(mix(-34, -19, o.drop)); for (let i = 0; i < 6; i++) set(4, y - i, i < 1 ? "drop" : i < 4 ? "blood3" : "blood1"); set(3, y, "blood3") }          // and a drop runs down the finger
    const g = at(1, -5); crack(s, P([[2, -10], [4, -12], [3, -14]]), true); s.late = () => stone(s, ...g, lit)
    if (dim) for (let i = 0; i < D.length; i += 4) if (D[i] === M.steel && D[i + 3] > NIGHT) D[i + 3] = max(NIGHT, round(D[i + 3] - 16 * dim * (s.spikes?.[i >> 2] ? 1 : 2.2)))          // while it turns to us, the light of the candles comes onto it only little by little
  }
  return {spot() {}, knuckle() {}, seam() {}, lames() {}, plane: own, finger: own}
}
// And its cuff, while he does that: the five ribs lie down along his sleeve, close and dark, so that one sees the arm that goes up into the hand. k: how far they have lain down
export function laid(s, [x, y], [ux, uy], {side = 1} = {}) {
  const at = ([a, b]) => [x + ux * a - uy * b * side, y + uy * a + ux * b * side], q = p => p.map(at)
  const hull = new Sheet(s.w, s.h, s.ox, s.oy), D = s.data; hull.z = s.z; hull.straight(); hull.poly(q([[-2, -12], [20, -12], [20, 12], [-2, 12]]), M.coat, {flat: true}); for (let i = 0; i < D.length; i += 4) if (D[i + 3] && hull.data[i + 3] && (D[i] === M.gold || D[i] === M.lace)) { D[i] = M.coat; D[i + 1] = D[i + 2] = 128; D[i + 3] = 128 - 8 }          // no buttons and no hem between them, as under the fan
  for (const [i, l] of [[0, 9], [4, 9], [1, 12], [3, 12], [2, 14]]) { const b = (i - 2) * 3; poly(s, q([[2, b - 2], [l - 3, b - 1.8], [l + 1.6, b * .94], [l - 3, b + 1.8], [2, b + 2]]), "k0"); poly(s, q([[2, b - 1], [l - 3.4, b - 1], [l, b * .95], [l - 3.4, b + .8], [2, b + .8]]), "k1"); line(s, q([[3, b - .6], [l - 3, b - .6]]), "k2"); line(s, q([[l - 4, b * .98 - .5], [l - 1, b * .97 - .5]]), "dull"); line(s, q([[l - 4, b * .98 + .5], [l + 1.4, b * .92 + .3]]), "lip") }
  poly(s, q([[-1.4, -7], [3.4, -8], [3.4, 8], [-1.4, 7]]), "k0"); poly(s, q([[-.6, -6.2], [2.6, -7], [2.6, 7], [-.6, 6.2]]), "k1"); line(s, q([[2, -6.6], [2, 6.6]]), "k3"); s.late?.(); s.late = null
}
