// The glove as he wears it while he reads, in the size of the room: the one of claws.js (drawn for the near picture), brought down to what one can read here. Black iron over his own hand, long claws, the red stone on its back, one crack that glows, and round his cuff the fan: five ribs with skin of iron between them, each ending in a spike that bends back and holds his sleeve.
// It goes along with every way he holds that hand, because it's drawn over the same knuckles and bends (hand() in naberius.js asks for them)
import {MAT as M, Sheet} from "./paint.js"
const {cos, sin, PI, hypot, max, min, round, floor, abs} = Math, R = PI / 180, mix = (a, b, k) => a + (b - a) * k, over = (p, q, k) => [mix(p[0], q[0], k), mix(p[1], q[1], k)]
//   its tones, those of the glove from near
const T = {gap: [M.dark, -2], deep: [M.pelt, -4], dark: [M.pelt, -2], lite: [M.pelt, 2], worn: [M.steel, 2.9], dull: [M.steel, 4.9], lip: [M.steel, 6.1], pale: [M.steel, 8.9], rim: [M.rim, 0], rim2: [M.rim, -1.6], red0: [M.eye, -3], red1: [M.eye, -1], red2: [M.eye, 1], red3: [M.eye, 4], blood0: [M.gore, -4], blood1: [M.gore, -2.2], blood2: [M.gore, -.4]}
const poly = (s, p, t) => s.poly(p, T[t][0], {flat: true, lift: T[t][1]}), line = (s, p, t, w = 1) => s.line(p, w, T[t][0], {lift: T[t][1]}), dot = (s, x, y, t) => s.put(floor(x * s.z) + s.ox, floor(y * s.z) + s.oy, T[t][0], 0, 0, T[t][1])
const bow = (a, c, b, n = 10) => Array.from({length: n + 1}, (_, i) => { const t = i / n; return over(over(a, c, t), over(c, b, t), t) })
// A spike: thickest at its root, one gentle bend, evenly thinner, one dot at the end. Its upper side is light, the lower one in shadow. w: how wide at the root
function spike(s, a, c, b, w, {edge = true} = {}) {
  const N = 16, p = bow(a, c, b, N), half = i => w / 2 * (1 - (i / N) ** 1.3) + .1, side = m => p.map(([x, y], i) => { const u = p[max(0, i - 1)], v = p[min(N, i + 1)], l = hypot(v[0] - u[0], v[1] - u[1]) || 1; return [x - (v[1] - u[1]) / l * m * half(i), y + (v[0] - u[0]) / l * m * half(i)] })
  let A = side(-1), B = side(1); if (A[4][1] + A[4][0] * .6 > B[4][1] + B[4][0] * .6) [A, B] = [B, A]          // A lies towards the light
  if (edge) line(s, [...A, ...B.slice().reverse(), A[0]], "gap", 2); poly(s, [...A, ...B.slice().reverse()], "worn"); poly(s, [...A, ...p.slice().reverse().map(([x, y], i) => over([x, y], B[N - i], .2))], "dull"); line(s, p.slice(N - 4), "dull"); line(s, A.slice(2, N * .6 | 0).map(([x, y], i) => over([x, y], p[i + 2], .5)), "lip")
  line(s, [A[0], B[0]], "rim2", 1.2)          // where it grows out: its skin, worn grey
}
//   the fan, measured along his forearm from the wrist and across it: where a rib ends, where its spike bends, its point
const FAN = [[[12, -12], [21, -18], [27, -9]], [[17.6, -6.6], [28, -9.6], [36, -3]], [[19.6, .4], [30, .6], [40, 5]], [[17, 7], [27, 10.6], [34, 14]], [[11, 12], [19, 18.6], [27, 18]]]
export function fan(s, [x, y], [ux, uy], {long = 1, wide = 1, side = 1, lit = .6, w = 4, dir} = {}) {
  if (dir) [ux, uy] = dir; const at = ([a, b]) => [x + ux * a * long - uy * b * wide * side, y + uy * a * long + ux * b * wide * side], J = FAN.map(f => at(f[0])), root = i => at([0, FAN[i][0][1] * .3])
  for (const i of [0, 4, 1, 3, 2]) spike(s, J[i], at(FAN[i][1]), at(FAN[i][2]), w)
  s.group(() => { for (let i = 0; i < 4; i++) { const m = at([mix(FAN[i][0][0], FAN[i + 1][0][0], .5) - 9, (FAN[i][0][1] + FAN[i + 1][0][1]) / 2]); poly(s, [root(i), ...bow(J[i], m, J[i + 1], 8), root(i + 1)], i % 2 ? "deep" : "dark") } for (const [i, j] of J.entries()) line(s, [root(i), j], "dark", [1.4, w + 1]) }, M.rim, 0)          // a rib grows thicker all the way into the root of its spike: nothing hangs on a thread
  for (const [i, j] of J.entries()) line(s, [over(root(i), j, .3), over(root(i), j, .96)], i === 2 ? "dull" : "worn")
}
//   his hand in it, for each way he holds it: the plate over its back, the fingers (knuckle, two bends, where the claw begins, where it bends, its point), the thumb, the stone, the cracks
const KINDS = {
  lie: {
    back: [[-4.4, -2], [4.4, -2], [5.4, 0], [9.6, 4], [11, 8.6], [9, 11], [-7, 11], [-9.4, 7], [-8, 3], [-5, 0]],
    fingers: [[[-6.4, 9], [-8.4, 15], [-8.4, 21], [-7.4, 29], [-12.6, 34]], [[-1, 10], [-1.6, 17.4], [-1.2, 24], [0, 33], [-6, 39]], [[4.4, 10], [5.2, 17], [5.6, 23], [6.6, 31.6], [1, 37.6]], [[9, 8], [11.6, 13.4], [12, 18.4], [13, 26], [8.4, 31]]],
    thumb: [[-7, 3], [-12.6, 7], [-14.6, 12], [-15.6, 19], [-20, 22]], gem: [.6, 4.4], fan: {dir: [.06, -.998], long: .82, wide: .96}
  },
  swing: {
    back: [[1, -4.6], [1, 4.6], [-1, 10], [-4.6, 13], [-10, 13], [-14.6, 9], [-16, 3], [-13.4, -2.4], [-8, -5.6], [-3, -5.4]],
    fingers: [[[-13, 2], [-20, 5], [-25, 8.4], [-34, 12], [-37, 22]], [[-11, 8], [-16.4, 13.6], [-20, 18], [-27, 25], [-27, 35]], [[-6.6, 10.6], [-9.6, 17], [-12, 22.4], [-17, 31], [-14.6, 40]], [[-2.6, 10], [-4, 16], [-5.4, 20.4], [-8.6, 28], [-5, 34]]],
    thumb: [[-7, -4], [-13, -8], [-18, -9.4], [-27, -12], [-33, -5]], gem: [-6, 2], cracks: [[[-9, 2.6], [-13, 3], [-15, 5], [-20, 5.6], [-24, 8]], [[-13, 3], [-13.4, 7], [-16, 11]], [[-3, 2], [0, 1]]], fan: {long: .8, wide: .92}
  }}
const finger = (s, way, w) => {
  line(s, way.slice(0, 3), "gap", w + 2); spike(s, way[2], way[3], way[4], w)
  for (const j of [2, 1]) {          // two plates, the one nearer to the hand lies over the next: a light edge on the side of the light, and black where they part
    const a = way[j - 1], b = way[j], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1], u[0]], q = (d, v) => [a[0] + u[0] * d + n[0] * v, a[1] + u[1] * d + n[1] * v], h = w / 2, m = n[0] + n[1] * .3 < 0 ? 1 : -1
    poly(s, [q(0, -h - .8), q(l + 2, -h - .8), q(l + 3, 0), q(l + 2, h + .8), q(0, h + .8)], "gap"); poly(s, [q(0, -h), q(l, -h), q(l + 1.6, 0), q(l, h), q(0, h)], "dark"); line(s, [q(l * .2, m * (h - .7)), q(l - .4, m * (h - .7))], "worn"); line(s, [q(l - .4, m * (h - .7)), q(l + .8, 0)], "dull")
  }
}
const stone = (s, x, y, lit) => { const X = round(x), Y = round(y); s.poly([[X - 4, Y], [X - 2, Y - 3], [X + 2, Y - 3], [X + 4, Y - .6], [X + 2.4, Y + 3], [X - 2, Y + 3]], T.gap[0], {flat: true, lift: T.gap[1]}); s.poly([[X - 3, Y + .4], [X - 1.6, Y - 2], [X + 2, Y - 2], [X + 3.4, Y - .4], [X + 1.6, Y + 2.4], [X - 1.4, Y + 2.4]], M.eye, {flat: true, lift: -2 + 3 * lit}); line(s, [[X - 1.4, Y - 1], [X + 1, Y - 1.4]], "red3") }
// What hand() in naberius.js gives when he wears it: the same calls, other shapes. o: {lit, run}
export function gloved(s, X, Y, turned, roll, o) {
  const C = cos(roll * R), S = sin(roll * R), P = p => p.map(([x, y]) => { if (roll) [x, y] = [x * C - y * S, x * S + y * C]; return [turned ? X - x : X + x, Y + y] }), K = KINDS[o.what]; let first = true
  const own = () => { if (first) { first = false; finger(s, P(K.thumb), 5); for (const i of [3, 0, 2, 1]) finger(s, P(K.fingers[i]), i === 3 ? 4 : 5); s.group(() => poly(s, P(K.back), "dark"), M.dark, -2); poly(s, P([[-4, 0], [-2, 0], [-4, 9], [-8.4, 9], [-8, 5]]), "lite"); for (const f of K.fingers) { const [[x, y]] = P([f[0]]); line(s, [[x - 2.4, y], [x, y + 2], [x + 2, y]], "worn"); line(s, [[x - 2.4, y], [x - 1, y + 1]], "dull") } const [g] = P([K.gem]); for (const c of K.cracks || []) { line(s, P(c), "red0", 1.6); line(s, P(c.slice(0, -1)), "red2") } stone(s, ...g, o.lit) } }
  if (K) return {spot() {}, knuckle() {}, seam() {}, lames() {}, plane: own, finger: own}
  return {
    spot() {}, knuckle() {}, seam() {}, lames() {},
    plane(p, lift = 0) { if (first) { first = false; poly(s, P(p), "dark") } else if (lift > 1) poly(s, P(p), "lite"); else if (lift < -1) poly(s, P(p), "deep") },
    finger(way, w, {claw = true} = {}) {
      const p = P(way), n = p.length, k = p.slice(0, claw ? n - 1 : n), end = k.at(-1), tip = p[n - 1]
      line(s, k, "gap", w + 2.4); line(s, k, "dark", w + .6); line(s, k.map(([x, y]) => [x - 1.4, y - .6]), "lite", 2); if (!claw) return
      const d = [tip[0] - end[0], tip[1] - end[1]], l = hypot(...d) || 1, more = [end[0] + d[0] * 1.9, end[1] + d[1] * 1.9]; spike(s, end, over(end, more, .5).map((v, i) => v + (i ? d[0] : -d[1]) / l * -2), more, w)
    }
  }
}
//   how his forearm lies towards us in each way he holds it: long, how much of its length one sees
export const FANS = Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, v.fan]))
