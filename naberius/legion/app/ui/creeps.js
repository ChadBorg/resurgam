// The short way of his glove: off his hand and into the ring when he gets up, out of the ring and onto his hand when he sits down again. A second each, in the size of the room.
// It doesn't fade. The claws at his cuff let go of the sleeve one after the other and draw in, the iron runs off his arm and his fingers to their tips, the stone rides in front of it, a strand of it reaches over to the finger of his other hand, winds round that and tightens until it's the ring. Backwards it's the way on, and there it bites at the end
import {Sheet, MAT as M} from "./paint.js"
import {line, poly, spike, stone, reach} from "./worn.js"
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
// bare, clad: his arm without it and with it, two sheets of the same size. to: where the ring sits on his other hand
export function creeps(bare, clad, {off: n, lit = .6, to}, {wrist: [X, Y], elbow, roll = 0}) {
  const s = bare, C = cos(roll * R), S = sin(roll * R), at = ([x, y]) => [X + x * C - y * S, Y + x * S + y * C], ex = elbow[0] - X, ey = elbow[1] - Y, l = hypot(ex, ey) || 1, W = s.w, D = s.data
  if (clad) {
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
    const [x, y] = head > 0 ? jump(head) : at(along(PATH, go)), shut = part(n, 19, 21.4), small = mix(1, .62, shut)
    if (n > 10.4) {          // the stone goes on legs: the claws from his cuff. They take hold of his finger, one after the other, and pull it along. On the other hand they close round the finger, and that's the band of the ring
      const [hx, hy] = head > 0 ? [-1, 0] : [-C, -S], out = part(n, 10.4, 11.8), step = Math.floor(n) % 2 ? 1 : -1, q = (a, r) => [x + (hx * cos(a * R) - hy * sin(a * R)) * r, y + (hy * cos(a * R) + hx * sin(a * R)) * r]
      // the iron hangs under it in threads, and is drawn along
      if (go > 0 && head < .5) for (const [d, z, m] of [[.34, 3, -1], [.24, -3, 1], [.42, 0, 2]]) { const e = at(along(PATH, max(0, go - d))), c = [(e[0] + x) / 2, (e[1] + y) / 2 + m]; line(s, [[e[0], e[1] + z], [c[0], c[1] + z * .7], [x, y]], "gap", [2, 4.4]); line(s, [[e[0], e[1] + z], [c[0], c[1] + z * .7], [x, y]], "k3", [1, 2]) }
      // which way each of them stands from where it's going, how long it is, by how much its point lags: the longest reaches ahead and hooks in, two pull at the sides, two drag behind. a: opened, z: closed round the finger
      const big = 5.2 * small; poly(s, [0, 60, 120, 180, 240, 300].map(a => q(a, big + 1)), "gap"); poly(s, [0, 60, 120, 180, 240, 300].map(a => q(a, big)), "dark")
      const legs = [[150, 12.6, 20, 150], [-146, 12, -20, -150], [74, 14, 34, 84], [-82, 13.6, -34, -84], [step > 0 ? 10 : -6, step > 0 ? 18.4 : 14.6, -26, 12]]
      for (const [i, [a, long, lag, z]] of legs.entries()) { const b = mix(a + step * (i % 2 ? 9 : -9) * (i < 4 ? 1 : 0), z, shut), r = mix(5 + (long - 5) * out, 9 * small, shut), g = mix(lag, i === 4 ? 70 : Math.sign(z) * 62, shut); spike(s, q(b, 4.4 * small), q(b - g * .12, r * .74), q(b + g, r), mix(4.8, 3, shut), {tones: ["worn", "lip", "lip"]}) }
    }
    stone(s, x, y, mix(lit, 1, part(n, 0, 3)))
  }
  return s
}
