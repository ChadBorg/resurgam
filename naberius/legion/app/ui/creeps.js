// The short way of his glove: off his hand and into the ring when he gets up, out of the ring and onto his hand when he sits down again. A second each, in the size of the room.
// It doesn't fade. The claws at his cuff let go of the sleeve one after the other and draw in, the iron runs off his arm and his fingers to their tips, the stone rides in front of it, a strand of it reaches over to the finger of his other hand, winds round that and tightens until it's the ring. Backwards it's the way on, and there it bites at the end
import {Sheet, MAT as M} from "./paint.js"
import {line, poly, reach, rod, spike, stone} from "./worn.js"
const {cos, sin, PI, hypot, max, min, round, abs} = Math, R = PI / 180, part = (n, a, b) => max(0, min(1, (n - a) / (b - a))), mix = (a, b, k) => a + (b - a) * k, over = (p, q, k) => [mix(p[0], q[0], k), mix(p[1], q[1], k)]
export const OFF = 24          // so many pictures: at 0 the whole glove, at the last one the ring alone
//   which claw lets go when: from the outside inwards, the longest one last
const LETS = [2.4, 4.2, 5.2, 3.2, 1.4]
export const pulls = n => LETS.map(a => { const k = part(n, a, a + 2.6); return k * k * (3 - 2 * k) })
//   how far from the stone there is still iron: from his elbow first, then from the tips of his fingers, until it has all run together under it
const left = n => mix(38, 0, part(n, 7.4, 11.2)), back = n => n < 7.8 ? reach(pulls(n)) + 3 : mix(14, 0, part(n, 7.8, 10.6))
//   the way of the stone over his hand, as hand() measures it: from its seat over the first knuckle down that finger to its claw
const PATH = [[-4.4, .6], [-11, -4], [-19, -5], [-25.4, -3.4], [-31, 0]]
const along = (P, k) => { const i = min(P.length - 2, Math.floor(k * (P.length - 1))); return over(P[i], P[i + 1], k * (P.length - 1) - i) }
// What is left of the glove is a hand by itself, and it crawls: the stone on its back, the crack that runs out of it into the middle finger, the band where his wrist was, four fingers and a thumb, and on each of them one of the pale claws. Two reach out while the others pull.
//   h: which way it goes. step: 0 or 1. out: how far it has got up. shut: how far it has closed round the finger of his other hand
const FIVE = [[-1.4, 4.4, 84, 30], [4, 3.6, 34, 26], [5, 1, 9, 10], [4.6, -1.8, -17, -12], [3, -4, -48, -26]], ROUND = [[96, 1], [40, 1], [4, -1], [-62, -1], [-112, -1]]          // where each begins, which way it stands, by how much its claw turns; and where it lies when it holds the finger, and to which side it goes round
function crawls(s, [x, y], [hx, hy], {step, out, shut, thread}) {
  const small = mix(1, .7, shut), q = ([a, b]) => [x + (hx * a - hy * b) * small, y + (hy * a + hx * b) * small], go = ([a, b], d, r) => [a + cos(d * R) * r, b + sin(d * R) * r]
  for (const e of thread) line(s, [e, [(e[0] + x) / 2, (e[1] + y) / 2 + 2], q([-7, 0])], "gap", [2, 4]), line(s, [e, [(e[0] + x) / 2, (e[1] + y) / 2 + 2], q([-7, 0])], "k3", 1)
  if (shut < .5) { poly(s, [[-9.4, -4], [-9.4, 4.4], [-4, 5], [-4, -4.6]].map(q), "k0"); poly(s, [[-8, -3], [-8, 3.4], [-5, 4], [-5, -3.6]].map(q), "k1"); line(s, [q([-7.6, -3]), q([-7.6, 3.4])], "k4") }
  const B = [[-5, -3.4], [-5, 3.8], [-1, 5], [3.6, 4.6], [5.4, 1], [5, -2.4], [2, -4.8]]; poly(s, B.map(p => q(over(p, [0, 0], -.22))), "k0"); poly(s, B.map(q), "k1"); line(s, [[-4.6, 3.8], [-1, 4.8], [3.4, 4.4]].map(q), "k4")
  for (const i of [0, 4, 3, 2, 1]) {
    const [a, b, d, turn] = FIVE[i], [r, side] = ROUND[i], reaches = (i + step) % 2 ? 1 : 0, l1 = (3 + 1.6 * reaches) * out, l2 = (7 + 1.4 * reaches) * out, p = [a, b], k = go(p, d, l1), c = go(k, d - turn * .3, l2 * .55), e = go(c, d - turn, l2 * .55), o = [0, 0], at = (free, a, l) => q(over(free, go(o, a, l), shut))
    const K = at(k, r, 7), C = at(c, r + 34 * side, 10.6), E = at(e, r + 66 * side, 10.4); spike(s, K, C, E, 3.2, {tones: ["worn", "lip", "lip"]}); if (l1 > 1.6 && shut < .5) rod(s, [q(go(p, d, -1.4)), K], 3, {mid: .9})
  }
  if (shut < .5) { line(s, [[4, .2], [6, 1.2], [8.6, .6]].map(q), "red1"); line(s, [[-3, -2.6], [-1, -4.4]].map(q), "red0") }
}
// bare, clad: his arm without it and with it, two sheets of the same size. to: where the ring sits on his other hand
export function creeps(bare, clad, {off: n, lit = .6, to}, {wrist: [X, Y], elbow, roll = 0}) {
  const s = bare, C = cos(roll * R), S = sin(roll * R), at = ([x, y]) => [X + x * C - y * S, Y + x * S + y * C], ex = elbow[0] - X, ey = elbow[1] - Y, l = hypot(ex, ey) || 1, W = s.w, D = s.data
  if (clad && n < 11.3) {
    const L = left(n), Q = back(n); for (let y = 0; y < s.h; y++) for (let x = 0; x < W; x++) {
      const u = x - s.ox + .5 - X, v = y - s.oy + .5 - Y, a = (u * ex + v * ey) / l, h = -(u * C + v * S), q = v * C - u * S, hand = h > 0 && h > a, far = hand ? hypot(h - 4.4, (q - .6) * 1.1) : max(a, -h), jag = L < 37 ? 2.4 * sin(q * .8 + 2) : 0, k = (y * W + x) * 4
      if (far < (hand ? L : Q) + jag) for (let c = 0; c < 4; c++) D[k + c] = clad.data[k + c]
    }
  }
  const go = part(n, 11.4, 16.8), ring = to || at([-40, 4]), tip = at(PATH.at(-1)), head = part(n, 16.8, 19), tail = part(n, 18, 20), mid = [(tip[0] + ring[0]) / 2, min(tip[1], ring[1]) - 5], jump = k => over(over(tip, mid, k), over(mid, ring, k), k)
  if (head > 0 && tail < 1) {          // over the gap it draws a strand after it, thick in front and drawn out thin behind, with the light on it
    const way = Array.from({length: 13}, (_, i) => jump(mix(tail, head, i / 12))); line(s, way, "gap", [3, 6]); line(s, way, "dark", [1.4, 4]); line(s, way.map(([x, y]) => [x, y - 1]), "worn"); line(s, way.slice(3).map(([x, y]) => [x, y + 1]), "red0")
  }
  if (n < 21) {
    const [x, y] = head > 0 ? jump(head) : at(along(PATH, go)), shut = part(n, 18.2, 20.6), small = mix(1, .62, shut)
    if (n > 10.4) crawls(s, [x, y], head > 0 ? [-1, 0] : [-C, -S], {step: Math.floor(n) % 2, out: part(n, 10.4, 12), shut, thread: go > 0 && head < .5 ? [.3, .2].map(d => at(along(PATH, max(0, go - d)))) : []})
    stone(s, x, y, mix(lit, 1, part(n, 0, 3)))
  }
  return s
}
