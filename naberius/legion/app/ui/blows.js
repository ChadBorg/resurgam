// Both his arms in the blow he strikes with two hands: the other hand closes round the grip, up over his heads, down the middle, and the point in the floor.
// Upper arm to forearm is 36 to 27 in every picture, times z: how near he is. All places in the picture's own dots, 248 by 216
// Looked at for it: reference/sword/LEARNED.md, the axe and the swordsmen with the blade over their heads: the hands stay a fist apart, the elbows are never level, and at the end both arms are nearly straight
import {limb} from "./victim.js"
import {MAT as M, Sheet, nearer} from "./paint.js"
import {AT} from "./sleeve.js"
import {arm as bare} from "./naberius.js"
import {clutch} from "./sword.js"
const {hypot, round, max, min, abs, atan2, cos, sin, PI} = Math, R = PI / 180, dist = (a, b) => hypot(a[0] - b[0], a[1] - b[1]), unit = (x, y) => { const l = hypot(x, y) || 1; return [x / l, y / l] }, go = (p, d, k, e = [0, 0], j = 0) => [p[0] + d[0] * k + e[0] * j, p[1] + d[1] * k + e[1] * j], step = v => round(v / 4) * 4
export const LONG = [36, 27]
// One arm. S: his shoulder, F: the middle of his fist, z: how near he is, aim: which way what he holds goes through his fist (90 straight up), from: on which side of his fist the wrist is, in degrees, 0 to the right, 90 below; without it his hand goes on in one line from the forearm, as whoever strikes has it
// bow: how far out of the line from shoulder to wrist the elbow stands, 1 to the right of it as one goes down, -1 to the left; between the two it points at us, and both halves look shorter. seen: how much of its length one sees, where the whole arm comes towards us. If the fist is a little too far away the shoulder goes along, up to 6 dots
export function arm({S, F, z = 1, aim = 90, view = "grips", left = true, bow = 1, seen = 1, from = null, reach = 17.5, ...o}) {
  aim = step(aim); const [up, fore] = LONG.map(v => v * seen * z), joint = (P, Q, a, b) => { const d = max(abs(a - b) + 2, min(a + b - .4, dist(P, Q))), k = (a * a + d * d - b * b) / (2 * d), h = Math.sqrt(max(0, a * a - k * k)) * bow, u = unit(Q[0] - P[0], Q[1] - P[1]); return [P[0] + u[0] * k + u[1] * h, P[1] + u[1] * k - u[0] * h] }
  const E0 = joint(S, F, up, fore + reach * z), a = from == null ? atan2(E0[1] - F[1], E0[0] - F[0]) : from * R, x = (left ? 1 : -1) * reach * cos(a), y = -reach * sin(a), held = left ? 180 - aim : aim, r = -held * R, heel = [x * cos(r) + y * sin(r), y * cos(r) - x * sin(r)]
  const hand = {F: F.map(round), z, aim: held, view, left, heel, ...o}, W = limb({...hand, S, E: S}).wrist, far = dist(W, S), pull = max(0, min(6, far - up - fore + .6)); if (pull) S = S.map((v, i) => v + (W[i] - v) * pull / far)
  const E = joint(S, W, up, fore), turn = (p, q) => atan2(q[1] - p[1], q[0] - p[0]) / R, bend = abs((turn(W, F) - turn(E, W) + 540) % 360 - 180)          // bend: how far his wrist is bent
  return {...hand, S, E, W, up: dist(S, E) / z, fore: dist(E, W) / z, wrist: bend, seen, pull, short: max(0, dist(W, S) - up - fore)}          // short: by how much he can't reach it, has to be 0
}
// The sleeve, one shape from the shoulder to the cuff, in his own measure, for the arm on the right: round at the shoulder wherever the arm points, round at the elbow, folds at the armpit and in the crook. Where it grows out of the coat it has no light edge but a seam
function tube(E, W) {
  const [l0, t0, r0, b0] = [0, 1].flatMap(i => [Math.floor(min(AT[i], E[i], W[i])) - 22]).concat([0, 1].map(i => Math.ceil(max(AT[i], E[i], W[i])) + 22)), s = new Sheet(r0 - l0, b0 - t0, -l0, -t0), u = unit(E[0] - AT[0], E[1] - AT[1]), n = [u[1], -u[0]], f = unit(W[0] - E[0], W[1] - E[1]), out = f[0] * n[0] + f[1] * n[1] >= 0 ? 1 : -1, m = [-f[1] * out, f[0] * out], q = m[0] * u[0] + m[1] * u[1] > 0 ? m : m.map(v => -v), long = dist(E, AT), l = dist(W, E)          // out: the crook is on that side
  const half = Math.sqrt(max(.01, (1 + u[0] * f[0] + u[1] * f[1]) / 2)), c = unit(u[0] - f[0], u[1] - f[1]), straight = half > .97, back = n.map(v => -v * out), p = (a, k, j) => go(a, back, k, u, j), g = (a, k, j) => go(a, q, k, f, j)          // back: the outside of the upper arm, q: the outside of the forearm
  const high = max(0, min(1, (-u[1] - .3) / .5))          // an arm that's raised doesn't hang out under his shoulder
  const crook = straight ? go(E, back, -8) : go(E, c, -min(20, 8.4 / max(.42, half))), bends = [.12, .32, .5, .68, .88].map(k => go(E, unit(back[0] * (1 - k) + q[0] * k, back[1] * (1 - k) + q[1] * k), 9))
  const outer = [p(AT, 10.4, long * .22), p(AT, 10.2, long * .45), p(E, 8.8, -7), p(E, 9, -2), ...bends, g(E, 9, 2), g(E, 8.6, l * .4), g(W, 7.4, -4), g(W, 7.2, 0)], inner = [g(W, -7.2, 0), g(W, -7.6, -5), crook, p(AT, -8.8, min(long * .5, 13))]
  s.group(() => {
    s.poly([p(AT, -9, 2), p(AT, -7.4, -6 + 5 * high), go(AT, u, -10 + 8 * high), p(AT, 7.6, -6.4 + 5 * high), p(AT, 10.2, 1), ...outer, ...inner], M.coat, {puff: 8})
    const fold = (a, b, w) => { const v = unit(b[0] - a[0], b[1] - a[1]), o = v[1] > 0 ? [v[1], -v[0]] : [-v[1], v[0]], L = dist(a, b); s.poly([go(a, v, L * .2, o, w * 1.2), go(a, v, L * .6, o, w * 1.8), b, go(a, v, L * .6)], M.coat, {flat: true, lift: .8}); s.poly([go(a, o, w), go(a, v, L * .5, o, w * .7), b, go(a, v, L * .5, o, -w * .6), go(a, o, -w)], M.coat, {flat: true, lift: -2}) }          // a dark wedge, and beside it the edge that catches the light
    for (const [k, j, w] of [[2, 7, 1.1], [5, 15, 1], [0, 21, .9]]) fold(p(AT, -8, 7), p(AT, k, j), w)          // it pulls at the armpit
    if (!straight) for (const [k, j, w] of [[-5, .9, 1.1], [.6, 1, 1.4], [5.4, .85, 1.1]]) fold(crook, go(crook, unit(E[0] - crook[0], E[1] - crook[1]), 11.5 * j, u, k), w); else for (const j of [-5, 3]) fold(p(E, -8, j), p(E, 1, j - 3), 1)          // pushed together in the crook
    fold(g(W, -6.6, -7), g(W, 1, -11), 1); fold(g(W, 6.4, -5), g(W, 0, -8), .9)
  })
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (s.data[i] !== M.rim || !s.data[i + 3]) continue; const X = (x - s.ox + .5) / s.z - AT[0], Y = (y - s.oy + .5) / s.z - AT[1]; if (X * u[0] + Y * u[1] < 5) s.put(x, y, M.coat, 0, 0, -.6) }
  for (const [k, j, K, J, w] of [[3.4, 10, 2, -9, 1.3], [-3, 8, -4.6, -8, 1.1]]) { const a = p(AT, k, j), b = p(AT, K, J), m = p(AT, (k + K) / 2 + .8, (j + J) / 2); s.line([a, m, b], [1, w * 2, 1.4], M.coat, {flat: true, lift: -2.4}); s.line([a, m, b].map(([x, y]) => [x + 1.3, y - .5]), [.6, w, .6], M.coat, {flat: true, lift: 1}) }          // where it grows out of the coat there is no edge, two folds run out of it
  return s
}
const own = ({S, z, left}) => { const d = left ? -1 : 1, X = S[0] - d * AT[0] * z, Y = S[1] - AT[1] * z; return {X, Y, at: ([x, y]) => [d * (x - X) / z, (y - Y) / z]} }
const cloth = (t, a) => { const {X, Y, at} = own(a); return t.lay(nearer(a.z, () => tube(at(a.E), at(a.W))), round(X * t.z), round(Y * t.z), a.left) }, claw = (t, a) => { const {X, Y, at} = own(a), elbow = at(a.E), wrist = at(a.W).map(round), F = at(a.F).map(round), way = [wrist[0] - elbow[0], wrist[1] - elbow[1]]
  return t.lay(nearer(a.z, () => a.open ? bare({elbow, wrist, what: a.open, way}) : calm(clutch({elbow, wrist, aim: a.aim, view: a.view, heel: a.heel, F}), F, a.aim)), round(X * t.z), round(Y * t.z), a.left) }          // open: his hand on the way to the grip, one of those he has at his chair
// The fist in the colours of his other hands: his black, one lighter place on the back of it and one on each finger, and between the fingers three black lines. Claws and edge stay as they are
const FINGERS = [[8.2, 4.4, -5.8, 3.7, -.3], [1.6, 5.4, -6.8, 3.2, -.2], [-4.4, 4.2, -5.6, 2.9, .2], [-9.6, 1.6, -3.4, 2.4, .7]]          // as in sword.js: along the grip, its knuckle, its lower end, half its width, how far they draw together
function calm(s, [X, Y], aim) {
  const c = cos(-aim * R), n = sin(-aim * R), to = ([u, v]) => [X + u * c - v * n, Y + u * n + v * c], d = s.data, his = i => d[i] === M.snout || d[i] === M.pelt
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] && his(i)) { d[i] = M.pelt; d[i + 1] = d[i + 2] = 128; d[i + 3] = 128 }
  const was = d.slice(), patch = p => s.poly(p.map(to), M.pelt, {flat: true, lift: 2}); patch([[-5, 6.4], [4.6, 7], [4, 9.2], [-3, 8.8]])
  FINGERS.forEach(([u, v, q, e, m], i) => { patch([[u - e * .5, v - 1], [u + e * .4, v - 1], [u + e * .4 + m * .4, v - 4.4], [u - e * .5 + m * .4, v - 4.4]]); if (i < 3) { const x = u - e; s.line([[x + .2, v - .6], [x + m * .4, (v + q) / 2], [x + m, q + .6]].map(to), 1, M.pelt, {flat: true, lift: -5}) } })
  for (let i = 0; i < d.length; i += 4) if (was[i] !== M.pelt || !was[i + 3]) for (let k = 0; k < 4; k++) d[i + k] = was[i + k]          // only on his hand
  return s
}
// The poses, and which picture each belongs to. far: the arm with the fist at the guard, near: the other one, always behind it on the same handle
export const POSES = {
  A: {far: {S: [111, 90], F: [128, 134], aim: 112, bow: -1}, near: {S: [190, 94], F: [134, 150], aim: 112, bow: 1}, z: 1},
  U: {far: {S: [162, 126], F: [206, 80], aim: 77, bow: -1}, near: {S: [215, 141], F: [202.6, 94], aim: 77, bow: -1}, z: .81},
  C1: {far: {S: [172, 98], F: [164, 50], aim: 155, bow: 1}, near: {S: [206, 94], F: [174, 45], aim: 155, bow: -1}, z: .83},
  C2: {far: {S: [187, 110], F: [140, 104], aim: 216, seen: .8}, near: {S: [201, 102], F: [153, 94], aim: 216, seen: .8}, z: .88},
  D: {far: {S: [195, 113], F: [140, 118], aim: 263, bow: .8, seen: .94}, near: {S: [200, 109], F: [142.5, 100], aim: 262, bow: .7, seen: .92}, z: .92}}
// He draws it in before his chest: the elbow on that side goes back and out, and for two pictures the forearm points at us. The other hand comes across, slower at first
const CLOSES = [[77, 146, 1, 1.24, 194, 139, .6], [80, 145, .8, 1.22, 191, 141.5, .67], [88, 142, .5, 1.17, 183, 145, .77], [101, 139, 0, 1.1, 171, 148.6, .88], [114, 136.6, -.45, 1.04, 158, 151, .96], [123, 135, -.85, 1.01, 147, 151.4, 1], [127, 134.2, -1, 1, 138, 150.8, 1]], OPEN = ["hang", "hang", "swing", "swing", "turn", "turn"], lean = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
const WAY = [...CLOSES.map(([x, y, bow, z, X, Y, seen], n) => [n, {far: {S: lean([115, 97], POSES.A.far.S, n / 6), F: [x, y], aim: 90 + n * 3.6, bow, z, seen: min(1, .86 + .035 * n), ...(!n && {from: 0})}, near: {S: lean([186, 93], POSES.A.near.S, n / 6), F: [X, Y], aim: 90 + n * 3.6, bow: 1, z: 1, seen, ...(n < 2 && {from: -90 + 24 * n}), ...(OPEN[n] && {open: OPEN[n]})}, z: 1}]), [7, POSES.A],
  [8, {far: {S: [122, 98], F: [146, 108], aim: 106, bow: -.8}, near: {S: [197, 104], F: [150, 124.6], aim: 106, bow: 1}, z: .95}], [9, {far: {S: [140, 111], F: [172, 84], aim: 94, bow: -1}, near: {S: [208, 120], F: [173, 100], aim: 94, bow: .5}, z: .9}], [10, {far: {S: [155, 121], F: [196, 77], aim: 82, bow: -.8}, near: {S: [212, 134], F: [193.6, 91.6], aim: 82, bow: -.4}, z: .85}],
  [11, POSES.U], [17, POSES.U], [18, POSES.C1], [19, POSES.C2], [20, POSES.D], [24, sunk(POSES.D, 3)]]
function sunk(p, by) { const d = a => ({...a, S: [a.S[0], a.S[1] + by], F: [a.F[0], a.F[1] + by]}); return {...p, far: d(p.far), near: d(p.near)} }
const mix = (a, b, k) => a == null || b == null || typeof a === "string" ? a : typeof a === "number" ? a + (b - a) * k : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : Object.fromEntries(Object.keys({...a, ...b}).map(q => [q, mix(a[q] ?? DEFAULT[q], b[q] ?? DEFAULT[q], k)])), DEFAULT = {bow: 1, seen: 1, z: 1}
// How he holds it at picture n of the blow, counted from the last one of the growing
export function pose(n) { let i = 0; while (i < WAY.length - 2 && WAY[i + 1][0] <= n) i++; const [a, p] = WAY[i], [b, q] = WAY[i + 1], k = max(0, min(1, (n - a) / (b - a))); return mix(p, q, k) }
const both = p => { const q = typeof p === "string" ? POSES[p] : typeof p === "number" ? pose(p) : p; return [arm({z: q.z, left: true, ...q.far}), arm({z: q.z, left: false, ...q.near})] }
export const lengths = p => both(p).map(a => ({S: a.S, E: a.E, W: a.W, F: a.F, up: a.up, fore: a.fore, wrist: a.wrist, seen: a.seen, pull: a.pull, short: a.short}))
// p: a name in POSES, or the number of the picture. part: "sleeves" or "hands", because the handle lies between them. The far arm first, the near one over it
export function arms(t, p, part) { for (const a of both(p)) (part === "hands" ? claw : cloth)(t, a); return t }
