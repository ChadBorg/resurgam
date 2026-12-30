// The glove as he wears it while he reads, in the size of the room: the one of claws.js (drawn for the near picture), brought down to what one can read here. Black iron over his own hand, long claws, the red stone on its back, one crack that glows, and round his cuff the fan: five ribs with skin of iron between them, each ending in a spike that bends back and holds his sleeve.
// It goes along with every way he holds that hand, because it's drawn over the same knuckles and bends (hand() in naberius.js asks for them)
import {MAT as M, Sheet} from "./paint.js"
const {cos, sin, PI, hypot, max, min, round, floor, ceil, abs} = Math, R = PI / 180, mix = (a, b, k) => a + (b - a) * k
export const over = (p, q, k) => [mix(p[0], q[0], k), mix(p[1], q[1], k)]
//   its tones, those of the glove from near
export const T = {k0: [M.steel, -5], k1: [M.steel, .4], k2: [M.steel, 2.4], k3: [M.steel, 4.4], k4: [M.steel, 6.4], warm: [M.rim, -.4], bone: [M.lash, 0], gap: [M.dark, -2], deep: [M.pelt, -4], dark: [M.pelt, -2], lite: [M.pelt, 2], worn: [M.steel, 4.4], dull: [M.steel, 6.4], lip: [M.steel, 8.2], pale: [M.steel, 8.9], rim: [M.rim, 0], rim2: [M.rim, -1.6], edge: [M.steel, 2.6], red0: [M.eye, -3], red1: [M.eye, -1], red2: [M.eye, 1], red3: [M.eye, 4], blood0: [M.gore, -4], blood1: [M.gore, -2.2], blood2: [M.gore, -.4], blood3: [M.eye, -.4], drop: [M.eye, 1.4], cloth0: [M.coat, -3], cloth1: [M.coat, 1], chip: [M.wood, 7], torn: [M.wood, 2.6], bark: [M.dark, -1], white: [M.bone, 3], grey: [M.bone, -2], fold: [M.coat, -3], pull: [M.coat, 2.4]}
export const poly = (s, p, t) => s.poly(p, T[t][0], {flat: true, lift: T[t][1]}), line = (s, p, t, w = 1) => s.line(p, w, T[t][0], {lift: T[t][1]}), dot = (s, x, y, t) => s.put(floor(x * s.z) + s.ox, floor(y * s.z) + s.oy, T[t][0], 0, 0, T[t][1])
export const bow = (a, c, b, n = 10) => Array.from({length: n + 1}, (_, i) => { const t = i / n; return over(over(a, c, t), over(c, b, t), t) })
// A spike: thickest at its root, one gentle bend, evenly thinner, one dot at the end. Its upper side is light, the lower one in shadow. w: how wide at the root
export function spike(s, a, c, b, w, {edge = true, tones = ["dull", "lip", "lip"]} = {}) {
  const N = 16, p = bow(a, c, b, N), half = i => w / 2 * (1 - (i / N) ** 1.3) + .1, side = m => p.map(([x, y], i) => { const u = p[max(0, i - 1)], v = p[min(N, i + 1)], l = hypot(v[0] - u[0], v[1] - u[1]) || 1; return [x - (v[1] - u[1]) / l * m * half(i), y + (v[0] - u[0]) / l * m * half(i)] })
  let A = side(-1), B = side(1); if (A[4][1] + A[4][0] * .6 > B[4][1] + B[4][0] * .6) [A, B] = [B, A]          // A lies towards the light
  const was = s.mask, own = s.mask = new Uint8Array(s.w * s.h); if (edge) line(s, edge === "low" ? [B[0], ...B, p[N]] : [...A, ...B.slice().reverse(), A[0]], "gap", 2); poly(s, [...A, ...B.slice().reverse()], tones[0]); poly(s, [...A, ...p.slice().reverse().map(([x, y], i) => over([x, y], B[N - i], .2))], tones[1]); line(s, p.slice(N - 4), tones[1]); line(s, A.slice(1, N * .5 | 0).map(([x, y], i) => over([x, y], p[i + 2], .5)), tones[2])
  line(s, [A[0], B[0]], "rim2", 1.2)          // where it grows out: its skin, worn grey
  s.mask = was; const all = s.spikes ||= new Uint8Array(s.w * s.h); for (let i = 0; i < own.length; i++) if (own[i]) { all[i] = 1; if (was) was[i] = 1 }          // a claw has its black edge and no light line round that
}
//   the fan, measured along his forearm from the wrist and across it: where a rib ends, where its claw bends, its point
export const OPEN = [[[5.6, -8.6], [8.6, -11], [11.6, -11]], [[14.6, -7.4], [18.4, -9.8], [22.2, -8.8]], [[19.6, -4], [24.6, -5.6], [29.6, -3.6]], [[13.4, 3.6], [17.2, 3], [20.8, 5.4]], [[8, 8], [11, 9], [12.8, 12]]]
//   pull: how far each of them has drawn in, 0 to 1. open: how far they spread, by the dot: 1 three dots wider than at rest, -1 three dots closer
const drawn = (pull, open) => OPEN.map((f, i) => { const k = pull?.[i] || 0, o = Array.isArray(open) ? open[i] : open || 0, a = [1, f[0][1] * .6]; const p = f.map(([x, y], j) => [x + (j ? -.6 : 0) * abs(o), y + o * (i - 2) * (j ? 1.4 : .7)]), root = over(p[0], a, k); return p.map(([x, y]) => [root[0] + (x - p[0][0]) * (1 - k * k), root[1] + (y - p[0][1]) * (1 - k * k)]) })
//   when it bites, the points of these two are through the cloth
const THROUGH = [1, 2]
export const reach = pull => max(...drawn(pull).map(f => f[2][0]))
export function fan(s, [x, y], [ux, uy], {pull = null, open = 0, dig = 0, rips = 0, bite = 0, long = 1, wide = 1, side = 1, lit = .6, w = 3.6, dir, drips = [[3, 5]]} = {}) {
  if (dir) [ux, uy] = dir; const at = ([a, b]) => [x + ux * a * long - uy * b * wide * side, y + uy * a * long + ux * b * wide * side], FAN = drawn(pull, open).map((f, i) => bite && THROUGH.includes(i) ? [f[0], f[1], over(f[1], f[2], .45)] : f), J = FAN.map(f => at(f[0])), root = i => at([-1, FAN[i][0][1] * .66])
  // the sleeve under the spikes is plain dark cloth: no buttons, no hem, no light between two of them
  const hull = new Sheet(s.w, s.h, s.ox, s.oy), D = s.data; hull.z = s.z; hull.straight(); hull.poly([J[0], ...FAN.map(f => at([f[2][0] + 1, f[2][1]])), J[4], root(4), root(0)], M.coat, {flat: true})
  for (let i = 0; i < D.length; i += 4) if (D[i + 3] && (hull.data[i + 3] ? [M.coat, M.gold, M.lace, M.lining, M.rim] : [M.gold, M.lace]).includes(D[i])) { D[i] = M.coat; D[i + 1] = D[i + 2] = 128; D[i + 3] = 128 - 22 }
  // one that is drawing in slips back under the skin between the ribs
  const claws = under => { for (const i of [4, 3, 0, 1, 2]) if (!(pull?.[i] > .96) && (pull?.[i] > .05) === under) spike(s, over(J[i], root(i), .06), at(FAN[i][1]), at(FAN[i][2]), 3.3, {tones: ["worn", "lip", "lip"]}) }; claws(true)
  s.group(() => { for (let i = 0; i < 4; i++) { const m = at([mix(FAN[i][0][0], FAN[i + 1][0][0], .5) - 2, (FAN[i][0][1] + FAN[i + 1][0][1]) / 2]); poly(s, [root(i), ...bow(J[i], m, J[i + 1], 8), root(i + 1)], "k1") } }, M.steel, -5)
  for (const i of [4, 3, 2, 1, 0]) rod(s, [root(i), over(J[i], root(i), .04)], 2.8, {mid: .9, tones: ["k3", "k1", "k0", "k0"]})          // each rib a line of its own, from his hand to its claw
  if (!(pull && min(...pull) > .5)) { const q = p => p.map(at); poly(s, q([[-.4, -6.6], [4, -7.4], [4, 7], [-.4, 6.2]]), "k0"); poly(s, q([[.6, -5.8], [3, -6.4], [3, 6], [.6, 5.4]]), "k1"); line(s, q([[2.6, -6], [2.6, 5.6]]), "k4") }          // the band round his wrist: here the hand ends and the cuff begins
  claws(false)
  for (const [i, h] of drips) if (!(pull?.[i] > .1)) { const [x, y] = at(FAN[i][2]); line(s, [[x, y], [x, y + h]], "blood1"); line(s, [[x, y + h - 1.6], [x, y + h]], "blood2") }          // two of them have got through the cloth
  if (bite) for (const [i, h, ways, falls] of [[1, 7, [[.15, -1, 11], [.7, -.75, 8]], [[3, 11]]], [2, 5, [[.35, -1, 7]], [[0, 9], [2, 13], [-3, 14]]]]) { const [x, y] = at(FAN[i][2]); wound(s, x, y, ways, h * bite, bite < 1 ? [] : falls) }
  if (dig) digs(s, [x, y], dig, rips)
  s.late?.(); s.late = null
}
// Where a claw or a sting is through the cloth: a hole, the cloth pulled towards it in a few folds, and out of it runs what is his. h: how far down it runs, ways: where the folds go, falls: [x, y] of the drops that have already landed, lighter than the cloth
const stains = (s, x, y, t) => { const i = ((floor(y) + s.oy) * s.w + floor(x) + s.ox) * 4; if (!s.data[i + 3] || s.data[i] === M.coat) dot(s, x, y, t) }          // his iron stays clean. The coat itself is another sheet, under this one
const onto = stains
const wound = (s, x, y, ways, h, falls = []) => {
  for (const [dx, dy, n] of ways) for (let i = 2; i <= n; i++) { const up = abs(dy) > abs(dx); onto(s, x + dx * i, y + dy * i, "fold"); if (i < n * .5) onto(s, x + dx * i - (up ? 1 : 0), y + dy * i + (up ? 0 : 1), "fold"); if (i < n) onto(s, x + dx * i + (up ? 1 : 0), y + dy * i - (up ? 0 : 1), "pull") }
  poly(s, [[x - 1.6, y - 1.6], [x + 1.6, y - 1.4], [x + 2, y + 1.2], [x + .4, y + 2.2], [x - 1.6, y + 1.2]], "gap"); if (h <= 0) return
  for (let i = 0; i <= h; i++) { dot(s, x, y + 1 + i, i > h - 2 ? "drop" : "blood3"); if (i < h * .45) dot(s, x + 1, y + 1 + i, "blood1") }
  for (const [a, b] of falls) { dot(s, x + a, y + b, "drop"); dot(s, x + a, y + b + 1, "blood3") }
}
// Now and then a tendril comes out from under the plates, stands up like the tail of a scorpion, whips over and drives its sting through the cloth into his upper arm. k: up to .5 it rises and leans back, at 1 it's in, its bow wide open and the pale sting to be seen down to the hole; from there to 2 it's out again and sinks back, the sting is red, and the hole bleeds; up to 3 only the hole is left, and the blood soaks into the cloth
const RISEN = [[9, -4], [18, -9], [19, -19], [12, -23]], STRUCK = [[9, -4], [35, -10], [27, -50], [2.6, -14.6]]
const digs = (s, [X, Y], k, rips) => {
  const up = k <= 1 ? min(1, k * 2) : min(1, (2 - k) * 2), into = k <= 1 ? max(0, k * 2 - 1) : max(0, 1 - (k - 1) * 2), at = ([x, y]) => [X + x, Y + y], W = RISEN.map((p, i) => over(over(RISEN[0], p, up), STRUCK[i], into)), H = at(STRUCK[3]); if (k >= 2) return void (k < 3 && !rips && hole(s, H, 1, k - 2))
  const go = q => { const a = over(over(W[0], W[1], q), over(W[1], W[2], q), q), b = over(over(W[1], W[2], q), over(W[2], W[3], q), q); return at(over(a, b, q)) }, p = Array.from({length: 19}, (_, i) => go(i / 18)), hit = into > .9, root = into > .3 ? mix(.84, .87, into) : 14 / 18
  if (!rips && (hit || k > 1)) hole(s, H, hit ? 0 : k - 1, 0, k - 1)
  const body = p.filter((_, i) => i / 18 <= root + .01); rod(s, body, 3.4 + .8 * into, {cuts: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50], mid: .8 + .5 * into, tones: into > .3 ? ["lip", "k3", "k1", "k1"] : ["k4", "k2", "k1", "k1"]}); for (const i of [3, 7, 11]) dot(s, p[i][0], p[i][1], "red1")
  spike(s, go(root), go((root + 1) / 2), go(1), into > .3 ? 5.4 : 3.2, {tones: into > .3 ? ["lip", "pale", "pale"] : ["worn", "lip", "lip"]}); if (k > 1 && !hit && up > .3) for (const q of [1, .985, .97, .95]) { const [x, y] = go(q); dot(s, x, y, "drop"); dot(s, x + 1, y, "blood3") }
  if (k > 1 && !hit && k < 1.6) { const [x, y] = go(1); for (let i = 0; i < 2; i++) dot(s, x - 1, y + 3 + 14 * (k - 1.1) + i, i ? "drop" : "blood3") }          // iron in rings, a light edge on it, its sting is one of the claws
}
//   where it has gone in: a bright wet place, the cloth pulled towards it, drops to the sides, and it runs down. late: how long it has been out, dry: how far it has soaked in
const SOAKS = {drop: "blood3", blood3: "blood2", blood2: "blood1", blood1: "blood0", blood0: "fold"}
const hole = (s, [x, y], late, dry = 0, fell = 0) => {
  const soaks = t => { for (let i = 0; i < floor(dry * 4); i++) t = SOAKS[t] || t; return t }, onto = (s, x, y, t) => stains(s, x, y, soaks(t))
  for (const [dx, dy, n] of [[-.95, -.35, 8], [.8, .6, 8], [-.5, .85, 6]]) for (let i = 3; i <= n; i++) { onto(s, x + dx * i, y + dy * i, "fold"); if (i < n) onto(s, x + dx * i, y + dy * i - 1, "pull") }
  for (const [a, b, t] of [[-2, 0, "blood3"], [-1, 0, "drop"], [0, 0, "drop"], [1, 0, "drop"], [2, 0, "blood3"], [-2, 1, "drop"], [-1, 1, "drop"], [0, 1, "drop"], [1, 1, "drop"], [-1, 2, "blood3"], [0, 2, "drop"], [1, 2, "blood3"], [0, -1, "blood3"], [-1, -1, "blood3"]]) onto(s, x + a, y + b, t)
  const run = late === 1 ? 11 : round(6 + 7 * late); for (let i = 2; i <= run; i++) { const a = x + i * .92, b = y + 1 + i * .62; onto(s, a, b, i > run - 2 ? "drop" : "blood3"); if (i < run * .7) onto(s, a, b + 1, "blood2") }          // down along his sleeve
  if (!late) for (const [a, b] of [[-5, -4], [-8, -6], [-3, -7], [6, 2]]) { onto(s, x + a, y + b, "drop"); onto(s, x + a + (a < 0 ? 1 : -1), y + b, "blood3") }
  if (!late) for (const [a, b] of [[10, -3], [13, 2]].map(([a, b]) => [a + round(75 * fell), b + round(240 * fell)])) { onto(s, x + a, y + b, "blood3"); onto(s, x + a, y + b + 1, "drop"); onto(s, x + a, y + b + 2, "drop"); if (b < 2 + 240 * fell) onto(s, x + a + 1, y + b + 1, "drop"), onto(s, x + a + 1, y + b + 2, "drop") }          // two fly out over the dark
}
//   his hand in it, for each way he holds it: the plate over its back, the fingers (knuckle, two bends, where the claw begins, where it bends, its point), the thumb, the stone, the cracks
//   a finger from its knuckle: which way it goes (180 to the left, 90 down), how long its two pieces are, by how much each joint bends it, how long its claw is and by how much that hooks
const turtle = (p, a, [l1, l2], bend, claw, hook) => { const go = ([x, y], d, l) => [x + cos(d * R) * l, y + sin(d * R) * l], p1 = go(p, a, l1), p2 = go(p1, a + bend, l2), c = go(p2, a + 2 * bend, claw * .56); return [p, p1, p2, c, go(c, a + 2 * bend + hook, claw * .56)] }
export const KINDS = {
  lie: {          // at rest over the end of the chair's arm (tap: which finger is up just now, as he drums on it), bent like his bare one: the weight is on the back of the hand, the knuckles lie on the edge, and from there his fingers hang down, short, because one looks along them
    back: [[-6, -1], [6, -1], [8, 2], [9.8, 5.4], [9.4, 8.6], [-5, 9.4], [-7.6, 6.8], [-7.2, 2]],
    fingers: [[[-5, 8], [-6.4, 12.4], [-6.2, 15.4], [-6.4, 19.8], [-4, 23.4]], [[.4, 9], [.6, 14], [.8, 17.8], [.4, 22.6], [2.8, 26.4]], [[5.6, 8.6], [6.8, 13.4], [7, 16.8], [6.8, 21.2], [8.8, 24.8]], [[9, 6.8], [11, 10], [11.2, 13], [11.4, 16.6], [10, 19.8]]],
    thumb: [[-6.4, 3.6], [-9.6, 7], [-11, 10.4], [-12.2, 14.8], [-9.8, 18]], gem: [.6, 2.6], plates: [[[[-5.6, -.4], [-7, 3], [-7, 6.4], [-4.6, 7.4], [-4, 2]], [[-5.6, .2], [-6.8, 3], [-6.8, 6]]], [[[5.4, -.6], [6, 4.4], [7.4, 7], [9.4, 6], [7.8, 2]], []]],
    caps: [[-7.4, 7.2, 5], [-2, 8.2, 5], [3.4, 7.8, 5], [7.2, 5.8, 4]], cracks: [[[-3, 4.6], [-3.4, 7], [-1.6, 9.6], [-2, 12]], [[-3, -.6], [-4.4, -1]]], fan: {}
  },
  swing: {          // on the corner of the book, the fingers side by side, each with one bend
    back: [[1.8, -4.8], [2, 6], [.4, 9.2], [-3, 11], [-7.6, 11], [-11.2, 9], [-13, 3], [-12.4, -5], [-8.4, -8.2], [-4, -7.2], [-1, -5.8]],
    fingers: [turtle([-11, -5], 184, [8, 6.4], -16, 9, -26), turtle([-12, -.4], 176, [8.6, 6.8], -16, 9.6, -26), turtle([-11, 4.4], 167, [8.2, 6.4], -16, 9, -26), turtle([-8.6, 8.4], 157, [6.6, 5.4], -16, 8, -26)],
    thumb: turtle([-3.8, -6.4], 212, [6, 5.4], -18, 8.4, -30), gem: [-3.2, 1], plates: [[[[1, -4.6], [-4, -5.8], [-8.8, -5.4], [-7.6, -2.6], [-2, -3]], [[.6, -4.6], [-4, -5.6], [-8.6, -5.2]]], [[[-8.4, -1.8], [-11.4, -3], [-11.6, 4], [-8.8, 5], [-7.6, 2.6]], [[-8.6, -1.8], [-11.2, -2.8]]], [[[1.4, 5.4], [-6.4, 5.8], [-9.4, 8], [-7, 10.4], [-1, 9.8], [1.6, 7.4]], [[1, 5.4], [-6.2, 5.8], [-9, 8]]]], cracks: [[[-6.9, -1.1], [-9.7, -2.1], [-12.5, -1.5], [-14.9, -3.5], [-18.5, -3.8]], [[-5.9, 4.5], [-6.4, 6.5], [-5.2, 9.3]]], shade: [[-10, -6], [-24, -6], [-28, 1], [-28.6, 6], [-24, 7.6], [-16, 11], [-9, 11]], fan: {}
  },
  rise: {          // on the way up, before one sees it from behind: the hand turns, it gets broader, and the fingers come apart
    back: [[1.8, -5.8], [2, 6], [0, 8.6], [-4, 10.8], [-9, 10.8], [-12.4, 8.4], [-14, 1], [-13.6, -6], [-10.8, -10], [-6, -9.4], [-1.4, -7]],
    fingers: [turtle([-11.6, -7.8], 188, [7.6, 5.8], -8, 9.4, -20), turtle([-13, -2.4], 181, [8.8, 6.6], -8, 10, -20), turtle([-12.4, 3.4], 173, [8, 6], -8, 9.4, -20), turtle([-10, 8.6], 163, [6.2, 4.8], -8, 8, -20)],
    thumb: turtle([-3.8, -8], 222, [6.6, 5.6], -14, 8.4, -24), gem: [-3.8, .6], plates: [[[[1, -5.4], [-4, -7.2], [-9.4, -7.6], [-8, -3.4], [-2.4, -3.6]], [[.6, -5.4], [-4, -7], [-9.2, -7.4]]], [[[-9, -2.4], [-12, -3.4], [-12.2, 4], [-9.4, 5], [-8.2, 2.6]], [[-9.2, -2.4], [-11.8, -3.2]]], [[[1.4, 5.6], [-6.4, 6], [-9.6, 8.4], [-7, 10.4], [-1, 9.8], [1.6, 7.4]], [[1, 5.6], [-6.2, 6], [-9.2, 8.2]]]], cracks: [[[-7.5, -1.5], [-10.3, -2.5], [-13.1, -1.9], [-15.5, -3.9], [-19.1, -4.2]], [[-6.5, 4.1], [-7, 6.1], [-5.8, 8.9]]], shade: [[-11, -8], [-22, -9], [-27, -2], [-26, 5], [-22, 9], [-15, 12], [-9, 11]], fan: {}
  },
  jerk: {          // it stings him, and his fingers fly open for a moment, all but the two that hold the leaf
    holds: true, leaf: [[-31, -4], [-37, -8.4], [-35.4, 1.6]], back: [[1.8, -4.8], [2, 6], [.4, 9.2], [-3, 11], [-7.6, 11], [-11.2, 9], [-13, 3], [-12.4, -5], [-8.4, -8.2], [-4, -7.2], [-1, -5.8]],
    fingers: [turtle([-10.4, -5.4], 184, [8.4, 6.4], -4, 9, -64), turtle([-11.6, -.2], 172, [9, 6.8], 6, 11, -6), turtle([-11, 4.9], 152, [7.6, 6], 6, 9.4, -6), turtle([-8.6, 9.6], 130, [6, 4.6], 6, 8, -6)],
    thumb: turtle([-3.6, -6.8], 200, [8.2, 6.6], -10, 12.6, -46), gem: [-3.2, 1], plates: [[[[-6, -4.6], [-11.6, -4.4], [-11.6, 4], [-8.8, 4.8], [-7.2, 2.4]], []], [[[1.4, 5.6], [-5.6, 5.6], [-9.2, 7.6], [-7, 10.4], [-1, 9.8], [1.6, 7.6]], [[1, 5.8], [-5.4, 5.8], [-8.8, 7.6]]]], cracks: [[[-6.9, -1.1], [-9.7, -2.1], [-12.5, -1.5], [-14.9, -3.5], [-18.5, -3.8]], [[-5.9, 4.5], [-6.4, 6.5], [-5.2, 9.3]]], shade: [[-10, -6], [-24, -6], [-28, 1], [-28.6, 6], [-24, 7.6], [-16, 11], [-9, 11]], fan: {}
  },
  pinch: {          // the corner of a leaf between the claw of his thumb, from above, and that of his first finger, from below; the other three stand off a little behind it
    holds: true, leaf: [[-31, -4], [-37, -8.4], [-35.4, 1.6]], back: [[1.8, -4.8], [2, 6], [.4, 9.2], [-3, 11], [-7.6, 11], [-11.2, 9], [-13, 3], [-12.4, -5], [-8.4, -8.2], [-4, -7.2], [-1, -5.8]],
    fingers: [turtle([-10.4, -5.4], 184, [8.4, 6.4], -4, 9, -64), turtle([-11.6, -.2], 176, [9, 6.8], -14, 11, -30), turtle([-11, 4.9], 172, [7, 4.4], -22, 8.4, -24), turtle([-8.6, 9.6], 164, [5.4, 3], -30, 7, -20)],
    thumb: turtle([-3.6, -6.8], 200, [8.2, 6.6], -10, 12.6, -46), gem: [-3.2, 1], plates: [[[[-6, -4.6], [-11.6, -4.4], [-11.6, 4], [-8.8, 4.8], [-7.2, 2.4]], []], [[[1.4, 5.6], [-5.6, 5.6], [-9.2, 7.6], [-7, 10.4], [-1, 9.8], [1.6, 7.6]], [[1, 5.8], [-5.4, 5.8], [-8.8, 7.6]]]], cracks: [[[-6.9, -1.1], [-9.7, -2.1], [-12.5, -1.5], [-14.9, -3.5], [-18.5, -3.8]], [[-5.9, 4.5], [-6.4, 6.5], [-5.2, 9.3]]], shade: [[-10, -6], [-24, -6], [-28, 1], [-28.6, 6], [-24, 7.6], [-16, 11], [-9, 11]], fan: {}
  }}
// Drawn for this size, not made smaller: one piece of iron along a way, in rows of one whole dot. The first row on the side of the light is its edge, then a middle tone, then dark, the last one in shadow, and round all of it a dot of black.
//   cuts: where one plate ends and the next begins, in dots along the way. The plate before a cut stands out over the one behind it, so a joint is a step in the outline. under: the candles reach it from below
export function rod(s, p, w, {cuts = [], under = false, mid = 1.1, from = 0, nicks = [], tones: [a0, a1, a2, a3] = ["k4", "k2", "k1", "k1"]} = {}) {
  const segs = []; let L = 0; for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], l = hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / l, uy = (by - ay) / l, m = ux - uy * .3 < 0 ? -1 : 1; segs.push({ax, ay, ux, uy, l, m, at: L}); L += l }          // m: which side of it lies up
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), all = [0, ...cuts, L], W = w / 2 + 2.4
  for (let Y = floor(min(...ys) - W); Y <= max(...ys) + W; Y++) for (let X = floor(min(...xs) - W); X <= max(...xs) + W; X++) {
    let best = 1e9, v = 0, d = 0; for (const [i, g] of segs.entries()) { const x = X + .5 - g.ax, y = Y + .5 - g.ay, a = x * g.ux + y * g.uy, c = max(i ? 0 : -9, min(i === segs.length - 1 ? 1e9 : g.l, a)), e = hypot(x - g.ux * c, y - g.uy * c); if (e < best - .01) { best = e; v = (y * g.ux - x * g.uy) * g.m; d = g.at + c } }
    if (d < from - 1 || d > L + 1) continue; let k = 0; while (k < all.length - 2 && d >= all[k + 1]) k++;          // a joint leans over by a dot: the plate in front lies over the one behind it like a scale
    const f = max(0, min(1, (d - all[k]) / (all[k + 1] - all[k]))), h = w / 2 * (cuts.length ? .84 + .28 * f : 1), r = v + h
    if (r < -1.15 || r > 2 * h + 1.15) continue; const end = d < from || d > L, lies = r / h - 1, joint = cuts.some(c => d >= c - lies && d < c + 1 - lies)
    dot(s, X + .5, Y + .5, end || joint || r < 0 || r >= 2 * h ? "k0" : r < 2 && nicks.some(c => d >= c + r * .6 && d < c + 1 + r * .6) ? "k0" : r < 1 ? a0 : r < 1 + mid ? a1 : r < 2 * h - 1 || 2 * h < 3 ? a2 : under ? "warm" : a3)
  }
}
const finger = (s, way, w, o) => { spike(s, way[2], way[3], way[4], w); const l = hypot(way[1][0] - way[0][0], way[1][1] - way[0][1]); rod(s, way.slice(0, 3), w, {cuts: [l], ...o}) }
//   the stone, dot by dot: 3 its own light, 2 red, 1 the side that lies in the dark, o black all round it, c and d where the two cracks come out of it. Smaller than on the large glove, so that one sees the hand it sits on
const GEM = ["...ooooo...", "..c22222oo.", ".o2333222oo", "o222332221o", "oo22221111o", ".od222111oo", ".doo111oo..", "...ooooo..."]
export const stone = (s, x, y, lit) => { const X = round(x) - 5, Y = round(y) - 4, l = 2.4 * (lit - .6); GEM.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = r[i]; if (c === ".") continue; const [m, v] = c === "o" ? T.k0 : c === "c" ? T.red2 : c === "d" ? T.red1 : [M.eye, {1: -3, 2: -1, 3: 1}[c] + l]; s.put(X + i + s.ox, Y + j + s.oy, m, 0, 0, v) } }) }
//   the corner he has got hold of: it lifts off the leaf, one sees its pale back, and under it lies a shadow
const leaf = (s, [a, b, c]) => { const d = [1, 1.6]; s.poly([a, b, c].map(([x, y]) => [x + d[0], y + d[1]]), M.dark, {flat: true, lift: -2}); s.poly([a, b, c], M.sheet, {flat: true, lift: 0}); line(s, [b, c], "gap"); s.line([a, b], 1, M.sheet, {lift: 2}) }
//   a crack in the iron, dot by dot away from the stone: bright where it leaves it, then dark. The long one is two dots thick at the stone and one at its end
export const crack = (s, p, long) => { let n = 0; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], k = ceil(max(abs(c - a), abs(d - b))); for (let j = i > 1 ? 1 : 0; j <= k; j++, n++) { const x = a + (c - a) * j / k, y = b + (d - b) * j / k; if (long && n < 5) dot(s, x, y + 1, n < 3 ? "red1" : "red0"); dot(s, x, y, long ? n < 4 ? "red2" : n < 7 ? "red1" : "red0" : n < 2 ? "red1" : "red0") } } }
//   his bare hand is short and may go from the arm of the chair to the book in one piece. In the glove one sees how the wrist turns on the way, whatever he is about to do there (when he turns a leaf he says it himself, in room-life.js)
export const wristed = s => { const a = s.armR; if (!s.iron || s.iron.crush || !a || a.up || a.roll) return s; const [x, y] = a.wrist, roll = a.what === "lie" ? (y > -50 ? 0 : y > -52 ? -80 : -62) : a.what === "swing" ? (x > 44.5 ? -34 : x > 42.5 ? -16 : 0) : 0; return roll ? {...s, armR: {...a, what: "swing", roll}} : s }
//   when it stings him (stings.js): what that does to his heads lies over whatever they are doing just then, and they go on with that below it. s.smart: {left, mid, right}
export const smarts = s => (s.smart ? {...s, left: {...s.left, ...s.smart.left}, mid: {...s.mid, ...s.smart.mid}, right: {...s.right, ...s.smart.right}} : s)
//   three more ways he holds his bare hand, seldom: at the snout of his book, flat on a leaf, under the chin of a head. In the glove it's one of the hands above, turned that far. When he scratches, it goes to and fro (half)
const AS = {turn: ["swing", 18], slide: ["swing", 12], scratch: ["rise", 74]}
// What hand() in naberius.js gives when he wears it: the same calls, other shapes. o: {lit, run}
export function gloved(s, X, Y, turned, roll, o) {
  roll ||= o.roll || 0          // pinches() has no turn of its own
  if (AS[o.what] && !o.kind) { roll += AS[o.what][1] - 12 * (o.half || 0); if (o.what === "slide") turned = false; o = {...o, kind: AS[o.what][0]} }
  const C = cos(roll * R), S = sin(roll * R), P = p => p.map(([x, y]) => { if (roll) [x, y] = [x * C - y * S, x * S + y * C]; return [turned ? X - x : X + x, Y + y] }), K = KINDS[o.kind || o.what]; let first = true
  const own = () => { if (first) { first = false; const thumb = () => finger(s, P(K.thumb), 4.4, {nicks: [8.6]}); if (K.shade) poly(s, P(K.shade), "k0"); if (!K.holds) thumb(); for (const i of [3, 2, 1, 0]) finger(s, P(o.what === "lie" && o.tap === i ? K.fingers[i].map(([x, y], j) => [x, y - [0, 1, 2.6, 3.6, 4.2][j]]) : K.fingers[i]), i === 3 ? 3.6 : 4, {under: i === 3, nicks: [[11.6], [5.6], [9.2], []][i]});
    // the back of his hand: a dark ground, and on it the plates that run together at the stone, each with a light edge on top
    s.group(() => poly(s, P(K.back), "k1"), M.steel, -5); for (const [p, e, tone] of K.plates) { const q = P(p); line(s, [...q, q[0]], "k0", 2); poly(s, q, tone || "k1"); if (e.length) { line(s, P(e).map(([x, y]) => [x, y + 1]), "k2"); line(s, P(e), "k4") } }
    for (const [x, y, w] of K.caps || []) for (let j = 0; j < 3; j++) for (let i = -1; i <= w; i++) { const [[a, b]] = P([[x + i + .5, y + j + .5]]); dot(s, a, b, i < 0 || i === w ? "k0" : j ? j > 1 ? "k1" : i < w - 1 ? "k3" : "k1" : i && i < w - 1 ? "lip" : "k4") }          // the knuckles: where it bends over the edge, light falls on each of them
    const [g] = P([K.gem]); if (K.holds) { if (!o.stands) leaf(s, P(K.leaf)); thumb() } for (const [i, c] of (K.cracks || []).entries()) crack(s, P(c), !i); s.late = o.off ? null : () => stone(s, ...g, o.lit) } }          // the stone sits on top of all of it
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
// And his arm, while it rests: as with his bare one the sleeve ends in its hem, there's a dark opening, and out of it comes the arm, in iron: the five ribs side by side, light on the left and dark on the right, as something round is. Then the band, then his hand. The claws of the ribs come out beside it and hold the hem, the outer two at its edges
export function lain(s, [x, y], h) {
  const at = p => p.map(([a, b]) => [x + a, y + b]), q = -h, claw = (...p) => spike(s, ...at(p), 3, {tones: ["worn", "lip", "lip"]})
  claw([-3.6, q - 1], [-3.8, q - 4], [-1.8, q - 6.6]); claw([.8, q - 1.6], [1.4, q - 6], [4.6, q - 9.4]); claw([4.8, q - 1], [6.4, q - 5], [10, q - 7])
  poly(s, at([[-5.8, q - .6], [5.8, q - .6], [6, -2.4], [-6, -2.4]]), "k0"); poly(s, at([[-5, q + 1], [1.6, q + 1], [1.6, -2.4], [-5.2, -2.4]]), "k1")
  for (const [a, t] of [[-4.6, "k4"], [-2.2, "k3"], [.4, "k3"]]) { line(s, at([[a, q + 1.6], [a - .2, -3]]), t); line(s, at([[a + 1, q + 1], [a + .8, -3]]), "k2"); line(s, at([[a + 2, q], [a + 1.8, -3]]), "k0") } line(s, at([[3.4, q + 1], [3.4, -3]]), "k1"); line(s, at([[5, q + 1], [5.2, -3]]), "warm")
  claw([-5.4, q + 3], [-8.6, q + 1.4], [-7.6, q - 3]); claw([5.6, q + 3.4], [9.6, q + 2.4], [13, q - .6])
  poly(s, at([[-7, -3], [7, -3], [7.4, .4], [-7.4, .4]]), "k0"); poly(s, at([[-6, -2.2], [6, -2.2], [6.4, -.4], [-6.4, -.4]]), "k1"); line(s, at([[-5.8, -2], [4, -2]]), "k4"); s.late?.(); s.late = null
}
//   how his forearm lies towards us in each way he holds it: long, how much of its length one sees
export const FANS = Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, v.fan]))
