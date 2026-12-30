// The glove as he wears it while he reads, in the size of the room: the one of claws.js (drawn for the near picture), brought down to what one can read here. Black iron over his own hand, long claws, the red stone on its back, one crack that glows, and round his cuff the fan: five ribs with skin of iron between them, each ending in a spike that bends back and holds his sleeve.
// It goes along with every way he holds that hand, because it's drawn over the same knuckles and bends (hand() in naberius.js asks for them)
import {MAT as M, Sheet} from "./paint.js"
const {cos, sin, PI, hypot, max, min, round, floor, abs} = Math, R = PI / 180, mix = (a, b, k) => a + (b - a) * k, over = (p, q, k) => [mix(p[0], q[0], k), mix(p[1], q[1], k)]
//   its tones, those of the glove from near
const T = {bone: [M.lash, 0], gap: [M.dark, -2], deep: [M.pelt, -4], dark: [M.pelt, -2], lite: [M.pelt, 2], worn: [M.steel, 2.9], dull: [M.steel, 4.9], lip: [M.steel, 6.1], pale: [M.steel, 8.9], rim: [M.rim, 0], rim2: [M.rim, -1.6], edge: [M.steel, 2], red0: [M.eye, -3], red1: [M.eye, -1], red2: [M.eye, 1], red3: [M.eye, 4], blood0: [M.gore, -4], blood1: [M.gore, -2.2], blood2: [M.gore, -.4]}
export const poly = (s, p, t) => s.poly(p, T[t][0], {flat: true, lift: T[t][1]}), line = (s, p, t, w = 1) => s.line(p, w, T[t][0], {lift: T[t][1]}), dot = (s, x, y, t) => s.put(floor(x * s.z) + s.ox, floor(y * s.z) + s.oy, T[t][0], 0, 0, T[t][1])
const bow = (a, c, b, n = 10) => Array.from({length: n + 1}, (_, i) => { const t = i / n; return over(over(a, c, t), over(c, b, t), t) })
// A spike: thickest at its root, one gentle bend, evenly thinner, one dot at the end. Its upper side is light, the lower one in shadow. w: how wide at the root
export function spike(s, a, c, b, w, {edge = true, tones = ["dull", "lip", "lip"]} = {}) {
  const N = 16, p = bow(a, c, b, N), half = i => w / 2 * (1 - (i / N) ** 1.3) + .1, side = m => p.map(([x, y], i) => { const u = p[max(0, i - 1)], v = p[min(N, i + 1)], l = hypot(v[0] - u[0], v[1] - u[1]) || 1; return [x - (v[1] - u[1]) / l * m * half(i), y + (v[0] - u[0]) / l * m * half(i)] })
  let A = side(-1), B = side(1); if (A[4][1] + A[4][0] * .6 > B[4][1] + B[4][0] * .6) [A, B] = [B, A]          // A lies towards the light
  const was = s.mask, own = s.mask = new Uint8Array(s.w * s.h); if (edge) line(s, edge === "low" ? [B[0], ...B, p[N]] : [...A, ...B.slice().reverse(), A[0]], "gap", 2); poly(s, [...A, ...B.slice().reverse()], tones[0]); poly(s, [...A, ...p.slice().reverse().map(([x, y], i) => over([x, y], B[N - i], .2))], tones[1]); line(s, p.slice(N - 4), tones[1]); line(s, A.slice(1, N * .5 | 0).map(([x, y], i) => over([x, y], p[i + 2], .5)), tones[2])
  line(s, [A[0], B[0]], "rim2", 1.2)          // where it grows out: its skin, worn grey
  s.mask = was; const all = s.spikes ||= new Uint8Array(s.w * s.h); for (let i = 0; i < own.length; i++) if (own[i]) { all[i] = 1; if (was) was[i] = 1 }          // a claw has its black edge and no light line round that
}
//   the fan, measured along his forearm from the wrist and across it: where a rib ends, where its claw bends, its point
const OPEN = [[[5.6, -8.6], [8.6, -11], [11.6, -11]], [[14.6, -7.4], [18.4, -9.8], [22.2, -8.8]], [[19.6, -4], [24.6, -5.6], [29.6, -3.6]], [[13.4, 3.6], [17.2, 3], [20.8, 5.4]], [[8, 8], [11, 9], [12.8, 12]]]
//   pull: how far each of them has drawn in, 0 to 1. open: how far they spread, by the dot: 1 three dots wider than at rest, -1 three dots closer
const drawn = (pull, open) => OPEN.map((f, i) => { const k = pull?.[i] || 0, o = Array.isArray(open) ? open[i] : open || 0, a = [1, f[0][1] * .6]; const p = f.map(([x, y], j) => [x + (j ? -.6 : 0) * abs(o), y + o * (i - 2) * (j ? 1.4 : .7)]), root = over(p[0], a, k); return p.map(([x, y]) => [root[0] + (x - p[0][0]) * (1 - k * k), root[1] + (y - p[0][1]) * (1 - k * k)]) })
//   when it bites, the points of these two are through the cloth
const THROUGH = [1, 2]
export const reach = pull => max(...drawn(pull).map(f => f[2][0]))
export function fan(s, [x, y], [ux, uy], {pull = null, open = 0, dig = 0, bite = 0, long = 1, wide = 1, side = 1, lit = .6, w = 3.6, dir, drips = [[3, 5]]} = {}) {
  if (dir) [ux, uy] = dir; const at = ([a, b]) => [x + ux * a * long - uy * b * wide * side, y + uy * a * long + ux * b * wide * side], FAN = drawn(pull, open).map((f, i) => bite && THROUGH.includes(i) ? [f[0], f[1], over(f[1], f[2], .45)] : f), J = FAN.map(f => at(f[0])), root = i => at([-1, FAN[i][0][1] * .66])
  // the sleeve under the spikes is plain dark cloth: no buttons, no hem, no light between two of them
  const hull = new Sheet(s.w, s.h, s.ox, s.oy), D = s.data; hull.z = s.z; hull.straight(); hull.poly([J[0], ...FAN.map(f => at([f[2][0] + 1, f[2][1]])), J[4], root(4), root(0)], M.coat, {flat: true})
  for (let i = 0; i < D.length; i += 4) if (D[i + 3] && (hull.data[i + 3] ? [M.coat, M.gold, M.lace, M.lining, M.rim] : [M.gold, M.lace]).includes(D[i])) { D[i] = M.coat; D[i + 1] = D[i + 2] = 128; D[i + 3] = 128 - 22 }
  // one that is drawing in slips back under the skin between the ribs
  const claws = under => { for (const i of [4, 3, 0, 1, 2]) if (!(pull?.[i] > .96) && (pull?.[i] > .05) === under) spike(s, over(J[i], root(i), .06), at(FAN[i][1]), at(FAN[i][2]), 3.3, {tones: i < 2 ? ["worn", "lip", "lip"] : ["edge", "dull", "dull"]}) }; claws(true)
  s.group(() => { for (let i = 0; i < 4; i++) { const m = at([mix(FAN[i][0][0], FAN[i + 1][0][0], .5) - 2, (FAN[i][0][1] + FAN[i + 1][0][1]) / 2]); poly(s, [root(i), ...bow(J[i], m, J[i + 1], 8), root(i + 1)], i % 2 ? "deep" : "dark") } for (const [i, j] of J.entries()) line(s, [root(i), j], "dark", [2.4, w + .4]) }, M.dark, -2)          // a rib grows thicker all the way into the root of its spike: nothing hangs on a thread
  // each rib has one light edge and is black otherwise; what grows out of its end is one solid pale claw, like those on his fingers
  for (const [i, j] of J.entries()) line(s, [over(root(i), j, .5), over(root(i), j, .94)].map(([x, y]) => [x + .4, y - .8]), "edge")
  claws(false)
  for (const [i, h] of drips) if (!(pull?.[i] > .1)) { const [x, y] = at(FAN[i][2]); line(s, [[x, y], [x, y + h]], "blood1"); line(s, [[x, y + h - 1.6], [x, y + h]], "blood2") }          // two of them have got through the cloth
  if (bite) for (const [i, h] of [[1, 9], [2, 6]]) { const [x, y] = at(FAN[i][2]); poly(s, [[x - 1.6, y - 2], [x + 1.4, y - 1.2], [x + 2.2, y + 1.4], [x + .4, y + 2.6], [x - 1.4, y + 1]], "gap"); line(s, [[x - .6, y - 1], [x + 1, y + 1.4]], "blood1"); line(s, [[x + .4, y + 2], [x + .4, y + 2 + h * bite]], "blood1"); line(s, [[x + .4, y + h * bite], [x + .4, y + 2 + h * bite]], "blood2") }
  if (dig) digs(s, [x, y], dig)
  s.late?.(); s.late = null
}
// Now and then a tendril comes out from under the plates, stands up like a sting and goes into his upper arm. dig: up to .5 it rises and leans back, at 1 it's in, and there it's wet
const digs = (s, [X, Y], k) => {
  const up = min(1, k * 2), into = max(0, k * 2 - 1), at = ([x, y]) => [X + x, Y + y], A = [9, -4], tip = over(over(A, [12, -23], up), [2.6, -13.6], into), m1 = over(over(A, [18, -9], up), [19, -13], into), m2 = over(over(A, [19, -19], up), [12, -23], into)
  const p = Array.from({length: 19}, (_, i) => { const q = i / 18, a = over(over(A, m1, q), over(m1, m2, q), q), b = over(over(m1, m2, q), over(m2, tip, q), q); return at(over(a, b, q)) })
  line(s, p, "gap", [6, 3.4]); line(s, p, "lite", [3.6, 1.6]); line(s, p.slice(0, -4).map(([x, y]) => [x - .8, y + .8]), "red0"); line(s, p.slice(1, -3).map(([x, y]) => [x + .5, y - .9]), "worn"); if (into < .6) spike(s, p[13], p[16], p[18], 2.6, {tones: ["worn", "lip", "lip"]})          // its sting is one of the claws, small
  if (into === 1) { const [x, y] = at(tip); poly(s, [[x - 3, y - .8], [x + 1.4, y - 1.6], [x + 2.4, y + .6], [x, y + 2.4], [x - 2.6, y + 1.4]], "blood0"); line(s, [[x - 1, y + 1], [x - .8, y + 4]], "blood1"); dot(s, x, y, "blood2") }
}
//   his hand in it, for each way he holds it: the plate over its back, the fingers (knuckle, two bends, where the claw begins, where it bends, its point), the thumb, the stone, the cracks
//   a finger from its knuckle: which way it goes (180 to the left, 90 down), how long its two pieces are, by how much each joint bends it, how long its claw is and by how much that hooks
const turtle = (p, a, [l1, l2], bend, claw, hook) => { const go = ([x, y], d, l) => [x + cos(d * R) * l, y + sin(d * R) * l], p1 = go(p, a, l1), p2 = go(p1, a + bend, l2), c = go(p2, a + 2 * bend, claw * .56); return [p, p1, p2, c, go(c, a + 2 * bend + hook, claw * .56)] }
const KINDS = {
  lie: {
    back: [[-4.4, -2], [4.4, -2], [5.4, 0], [9.6, 4], [11, 8.6], [9, 11], [-7, 11], [-9.4, 7], [-8, 3], [-5, 0]],
    fingers: [[[-6.4, 9], [-8.4, 15], [-8.4, 21], [-7.4, 29], [-12.6, 34]], [[-1, 10], [-1.6, 17.4], [-1.2, 24], [0, 33], [-6, 39]], [[4.4, 10], [5.2, 17], [5.6, 23], [6.6, 31.6], [1, 37.6]], [[9, 8], [11.6, 13.4], [12, 18.4], [13, 26], [8.4, 31]]],
    thumb: [[-7, 3], [-12.6, 7], [-14.6, 12], [-15.6, 19], [-20, 22]], gem: [.6, 4.4], fan: {dir: [.06, -.998]}
  },
  swing: {          // on the corner of the book, the fingers side by side, each with one bend
    back: [[1.6, -4.8], [1.6, 4.8], [-1, 5.8], [-3.6, 8.8], [-7.4, 10.4], [-11.4, 8.8], [-13, 3], [-12.4, -5], [-8.4, -8.2], [-4, -7.2], [-1, -5.8]],
    fingers: [turtle([-11, -5], 184, [8, 6.4], -16, 9, -26), turtle([-12, -.4], 176, [8.6, 6.8], -16, 9.6, -26), turtle([-11, 4.4], 167, [8.2, 6.4], -16, 9, -26), turtle([-8.6, 8.4], 157, [6.6, 5.4], -16, 8, -26)],
    thumb: turtle([-3.8, -6.4], 212, [6, 5.4], -18, 8.4, -30), gem: [-4.4, .6], slit: 3, cracks: [[[-8, .4], [-10.6, -.2], [-12, 2.4], [-15.4, 2.4], [-17, 4.4], [-20, 4.4]], [[-12, 2.4], [-11, 6], [-12.6, 8.4]], [[-6, -3], [-7.6, -5.4]], [[0, 0], [2.4, 1]]], fan: {}
  },
  pinch: {          // the corner of a leaf between the claw of his thumb, from above, and that of his first finger, from below; the other three stand off a little behind it
    holds: true, leaf: [[-31, -4], [-37, -8.4], [-35.4, 1.6]], back: [[1.6, -4.8], [1.6, 4.8], [-1, 5.8], [-3.6, 8.8], [-7.4, 10.4], [-11.4, 8.8], [-13, 3], [-12.4, -5], [-8.4, -8.2], [-4, -7.2], [-1, -5.8]],
    fingers: [turtle([-10.8, -4.6], 184, [8.2, 6.4], -4, 9.6, 14), turtle([-12, 0], 175, [9, 6.8], -14, 11, -30), turtle([-11, 4.6], 174, [7, 4], -22, 8.4, -24), turtle([-8.6, 8.2], 166, [5.4, 3], -30, 7, -20)],
    thumb: turtle([-3.6, -6.8], 200, [8.2, 6.6], -10, 12.6, -46), gem: [-4.4, .6], slit: 3, cracks: [[[-8, .4], [-10.6, -.2], [-12, 2.4], [-15.4, 2.4], [-17, 4.4], [-20, 4.4]], [[-12, 2.4], [-11, 6], [-12.6, 8.4]], [[-6, -3], [-7.6, -5.4]], [[0, 0], [2.4, 1]]], fan: {}
  }}
const finger = (s, way, w) => {
  line(s, way.slice(0, 3), "gap", w + 2); spike(s, way[2], way[3], way[4], w)
  let edge = []
  for (const j of [2, 1]) {          // two plates, the one nearer to the hand lies over the next, black where they part
    const a = way[j - 1], b = way[j], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1], u[0]], q = (d, v) => [a[0] + u[0] * d + n[0] * v, a[1] + u[1] * d + n[1] * v], h = w / 2, m = n[1] + n[0] * .3 < 0 ? 1 : -1
    poly(s, [q(0, -h - .8), q(l + 2, -h - .8), q(l + 3, 0), q(l + 2, h + .8), q(0, h + .8)], "gap"); poly(s, [q(0, -h), q(l, -h), q(l + 1.6, 0), q(l, h), q(0, h)], "dark"); edge = [q(j < 2 ? l * .2 : 0, m * (h - .4)), q(l, m * (h - .4)), ...edge]
  }
  line(s, edge, "worn")          // one long light edge from the knuckle to the claw
}
export const stone = (s, x, y, lit) => {          // red with a flat side of its own light above and a dark one below, one white dot, and black all round it
  const X = round(x), Y = round(y), at = p => p.map(([a, b]) => [X + a, Y + b]), red = l => ({flat: true, lift: l + 2.4 * (lit - .6)}); poly(s, at([[-6, 0], [-3, -4], [3, -4.6], [6, -2], [5, 2], [1, 4.4], [-4, 4]]), "gap")
  s.poly(at([[-4.6, .4], [-2.4, -3], [2.6, -3.4], [4.8, -1.4], [3.8, 1.6], [.6, 3.2], [-3.2, 3]]), M.eye, red(-1)); s.poly(at([[-4, 0], [-2.2, -2.6], [2.4, -3], [1, .4], [-3, 1.4]]), M.eye, red(0)); s.poly(at([[1, .6], [4.4, -1], [3.6, 1.4], [.6, 3]]), M.eye, red(-3)); line(s, at([[-1.6, -1.6], [.2, -1.6]]), "red2")
}
//   the corner he has got hold of: it lifts off the leaf, one sees its pale back, and under it lies a shadow
const leaf = (s, [a, b, c]) => { const d = [1, 1.6]; s.poly([a, b, c].map(([x, y]) => [x + d[0], y + d[1]]), M.dark, {flat: true, lift: -2}); s.poly([a, b, c], M.sheet, {flat: true, lift: 0}); line(s, [b, c], "gap"); s.line([a, b], 1, M.sheet, {lift: 2}) }
// What hand() in naberius.js gives when he wears it: the same calls, other shapes. o: {lit, run}
export function gloved(s, X, Y, turned, roll, o) {
  roll ||= o.roll || 0          // pinches() has no turn of its own
  const C = cos(roll * R), S = sin(roll * R), P = p => p.map(([x, y]) => { if (roll) [x, y] = [x * C - y * S, x * S + y * C]; return [turned ? X - x : X + x, Y + y] }), K = KINDS[o.what]; let first = true
  const own = () => { if (first) { first = false; const thumb = () => finger(s, P(K.thumb), 4.4); if (!K.holds) thumb(); for (const i of [3, 2, 1, 0]) finger(s, P(K.fingers[i]), i === 3 ? 3.4 : 4); if (K.holds) { leaf(s, P(K.leaf)); thumb() } if (K.slit) { const f = P(K.fingers[K.slit]); line(s, [over(f[0], f[1], .5), f[1], over(f[1], f[2], .8)], "red0", 1.6); line(s, [over(f[0], f[1], .8), f[1], over(f[1], f[2], .5)], "bone") }          // the little finger is torn open along its side, as from near
    s.group(() => poly(s, P(K.back), "dark"), M.dark, -2); poly(s, P([[-4, 0], [-2, 0], [-4, 9], [-8.4, 9], [-8, 5]]), "lite"); const [g] = P([K.gem]); for (const [i, c] of (K.cracks || []).entries()) { line(s, P(c), "red0", i ? 1 : 1.6); line(s, P(c.slice(0, i ? 2 : 4)), i > 1 ? "red0" : "red1"); if (!i) line(s, P(c.slice(0, 3)), "red2") } s.late = o.off ? null : () => stone(s, ...g, o.lit) } }          // the stone sits on top of all of it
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
