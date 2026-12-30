// Once, at the very end, when it has crushed his hand and he has howled: he lifts the new glove, its back to us, folds his fingers in one after the other, and one of them stays up.
// It's the glove of worn.js seen from behind, upright, in its size: the same black iron, the same stone and claws. As every hand does that (reference/finger): the long finger is longer than the hand is wide, the others are a row of humps, knuckle and first joint, their points hidden behind them, of his thumb one sees the root
import {T, poly, line, dot, spike, rod, stone, crack, over} from "./worn.js"
import {MAT as M} from "./paint.js"
const {cos, sin, PI, max, min, round, hypot} = Math, R = PI / 180, mix = (a, b, k) => a + (b - a) * k
//   from his wrist upwards. Each finger: where its knuckle is, how far it leans, how long its two joints and its claw are, how wide it is. From left to right: little, ring, the one, first
export const FOUR = [{at: [-7.4, -12.4], lean: -7, long: [6, 4.4], claw: 6.4, w: 4.2}, {at: [-2.9, -14.4], lean: -3, long: [7.6, 5.6], claw: 7.6, w: 4.4}, {at: [1.9, -14.8], lean: 2, long: [11.4, 9.4], claw: 10, w: 5.4}, {at: [6.7, -13.4], lean: 6, long: [7.4, 5.6], claw: 7.6, w: 4.4}]
// folds: how far each of the four is bent away from us, 0 straight, 1 folded in. thumb: the same for him
export function flipped(s, X, Y, turned, roll, o) {
  const {folds = [1, 1, 0, 1], thumb = 1} = o, C = cos(roll * R), S = sin(roll * R), P = p => p.map(([x, y]) => [X + (turned ? -1 : 1) * (x * C - y * S), Y + x * S + y * C]); let first = true
  const LIT = ["k4", "k2", "k1", "k3"], STANDS = ["lip", "k4", "k2", "k4"]          // the one that stands catches the most light: it has to be read at one glance
  const finger = ({at: [x, y], lean, long: [a, b], claw, w}, k, one) => {
    const ux = sin(lean * R), uy = -cos(lean * R), to = (d, side = 0) => [x + ux * d - uy * side, y + uy * d + ux * side]
    if (k > .8) {          // folded: one sees its first joint from above, short, and the edge where the second one goes down behind it
      const l = a * .72, h = w / 2 + .3, p = P([to(-1, -h), to(l - 1.4, -h), to(l, -h + 1.4), to(l, h - 1.4), to(l - 1.4, h), to(-1, h)]); line(s, [...p, p[0]], "k0", 2.2); poly(s, p, "k3"); poly(s, P([to(-1, h - 1.4), to(l - 1.4, h - 1.4), to(l - 1.4, h), to(-1, h)]), "k1"); line(s, p.slice(0, 3), "k4"); line(s, p.slice(2, 4), "lip"); line(s, P([to(l - 1.6, -h + 1.4), to(l - 1.6, h - 1.4)]), "k4"); return
    }
    const cut = 1 - k * .5, l1 = a * (1 - k * .2), l2 = b * cut, tip = claw * (1 - k * .7)          // half folded: it gets shorter, and its claw goes behind it
    spike(s, ...P([to(l1 + l2 - .6, -.3), to(l1 + l2 + tip * .6, -1), to(l1 + l2 + tip, w * .42)]), w - .6); rod(s, P([to(-1.4), to(l1 + l2)]), w, {cuts: [2.6, l1 + 1.4, l1 + l2 * .55 + 1.4].filter(c => c < l1 + l2), tones: one ? STANDS : LIT, mid: one ? 1.6 : 1.2})
  }
  const own = () => { if (!first) return; first = false
    // his thumb: its root bulges out at the side, the rest lies in front of the folded fingers, where one can't see it
    if (thumb < .6) { const k = thumb; spike(s, ...P([[mix(15.4, 12.6, k), mix(-12.6, -14, k)], [mix(18, 13.4, k), mix(-15.6, -16.6, k)], [mix(18.4, 12.6, k), mix(-20, -18.6, k)]]), 4) } rod(s, P([[4.8, -3], [10, -7], thumb < .6 ? [15.4, -13] : [10.6, -12.4]]), 4.6, {cuts: [6.4], tones: LIT})
    for (const i of [0, 3, 1]) finger(FOUR[i], folds[i]); finger(FOUR[2], folds[2], folds[0] > .8)
    // the back of his hand: one dark ground, a plate on each side that runs towards the stone, and over them the four caps on his knuckles
    const back = [[-4.4, 1], [-8.6, -5], [-10, -11.6], [-8, -13.4], [-3, -15.4], [2.4, -15.8], [7.4, -14.4], [9.6, -11.4], [8.6, -5], [4.8, 1]]; line(s, P([...back, back[0]]), "k0", 2); s.group(() => poly(s, P(back), "k1"), M.steel, -5)
    for (const [p, e] of [[[[-3.8, .4], [-8, -5.4], [-9.2, -10.6], [-5.4, -10.8], [-3.4, -7.4], [-3, -2]], [[-8, -5.4], [-9.2, -10.6], [-5.4, -10.8]]], [[[4, .4], [7.8, -5], [8.8, -10.4], [6.2, -11.2], [4, -8], [3.4, -2]], [[7.8, -5], [8.8, -10.4], [6.2, -11.2]]], [[[-2.4, .4], [-2.6, -2.4], [.4, -3.4], [3, -2.4], [2.8, .4]], [[-2.6, -2.4], [.4, -3.4], [3, -2.4]]]]) { line(s, P([...p, p[0]]), "k0", 2); poly(s, P(p), "k1"); line(s, P(e).map(([x, y]) => [x, y + 1]), "k2"); line(s, P(e), "k4") }
    for (const {at: [x, y], w} of FOUR) { const p = [[x - w / 2 + .2, y + 1.6], [x - w / 2 + .6, y - 1], [x, y - 2], [x + w / 2 - .6, y - 1], [x + w / 2 - .2, y + 1.6], [x, y + 2.8]]; line(s, P([...p, p[0]]), "k0", 2); poly(s, P(p), "k2"); line(s, P(p.slice(1, 4)), "lip") }
    const g = P([[.2, -7.6]])[0], one = FOUR[2].at; crack(s, [[round(g[0]) - 1, round(g[1]) - 4], ...P([[.6, -11.6], [2.4, -13.6], [1.2, -17], [2.6, -20]])], true); crack(s, [[round(g[0]) - 3, round(g[1]) + 3], ...P([[-4, -3], [-3.4, -.6]])], false); s.late = () => stone(s, ...g, o.lit)
  }
  return {spot() {}, knuckle() {}, seam() {}, lames() {}, plane: own, finger: own}
}
