// What stands in that coat, and how he gets out of it. A drawing with bones: say where its joints are, and the feathers follow. It looks to the right; 0,0 is the ground under it. Angles in degrees, 0 to the right, 90 up.
// Studied from common and red-crowned cranes in their dance: the neck is as long as a leg, the "knee" is a heel and bends backwards, the long feathers over the tail hang, and at the end of a spread wing the flight feathers stand apart like fingers.
import {MAT as M, Sheet, smooth} from "../paint.js"
import {figure} from "../stand.js"
import {arm} from "../naberius.js"
import {collar} from "./him.js"
const D = Math.PI / 180, go = ([x, y], a, l) => [x + Math.cos(a * D) * l, y - Math.sin(a * D) * l], mix = (a, b, k) => a + (b - a) * k, mid = (p, q, k = .5) => [mix(p[0], q[0], k), mix(p[1], q[1], k)]
// One long feather: as broad as at its root for two thirds of its length, then a round tip. bow: how far it bends
const feather = (s, p, ang, len, w, m, lift, bow = 0) => { const q = go(p, ang + bow, len * .4), r = go(q, ang, len * .3), t = go(r, ang - bow, len * .3); s.line([p, q, r, mid(r, t, .6), t], [w * .8, w, w * .94, w * .66, w * .2], m, {lift}) }
// A wing. a: the angles of upper arm, forearm and hand, l: how long they are, fan: the angles of the flight feathers from the foremost to the last one by the wrist, sec: the angle of the feathers at the shoulder, long: how long the longest is
export const FOLDED = {a: [206, 14, 200], l: [15, 17, 13], fan: [216, 224], sec: 226, long: 46}
function wing(s, S, {a, l, fan, sec, long}, near) {
  const m = M.pelt, E = go(S, a[0], l[0]), W = go(E, a[1], l[1]), H = go(W, a[2], l[2]), k = near ? 0 : -1.2, way = t => (t < .5 ? mid(W, E, t * 2) : mid(E, S, t * 2 - 1))
  const n = 12; for (let i = n; i >= 0; i--) { const t = i / n; feather(s, way(t), mix(fan[1], sec, Math.min(1, t * 1.15)), long * (mix(.8, .58, t) + (i % 2 ? .03 : 0)), 8.6, m, k + (i % 2 ? -1.6 : -.6), 4) }
  const N = 9; for (let i = N - 1; i >= 0; i--) { const t = i / (N - 1); feather(s, mid(H, W, t), mix(fan[0], fan[1], t), long * (.84 + .18 * Math.sin(Math.PI * (.22 + .6 * t))), mix(5.4, 7.6, t), m, k + (i % 2 ? -.8 : .4), 6) }
  // the small feathers over the roots of the long ones, and the arm itself
  for (let i = 9; i >= 0; i--) { const t = i / 9; feather(s, way(t), mix(fan[1], sec, Math.min(1, t * 1.15)), long * .34, 9, m, k + (i % 2 ? .3 : .9), 3) } s.line(smooth([S, E, W, H], 5, false), Array.from({length: 16}, (_, i) => mix(15, 5, i / 15)), m, {lift: 1.2 + k}); return {S, E, W, H}
}
// A leg. thigh: where the feathers end, heel: the joint that bends backwards, foot: where it stands. up: 0 it stands on it, 1 its toes hang, -1 it stands there as his own feet always do, the toes towards us
const HIS = [[[-9, 2], [-2, 4.6], [5, 4], [11, .6]], [[-10, .6], [-4, 3.6], [3, 4], [9, 1]]]
const STANDS = [[[6, -1.6], [14, .8]], [[4, 1], [9.6, 5]], [[-1, 1], [-1.4, 5]], [[-4, -.6], [-8.4, 1]]], HANGS = [[[3.4, 6], [6.4, 14]], [[1, 7], [1, 16.4]], [[-2, 6], [-4, 13]], [[-3.6, 1], [-8, 4]]]
function leg(s, from, {thigh: T, heel, foot, up = 0}, near) {
  const l = near ? 1 : -.6; s.line([from, mid(from, T), T, mid(T, heel, .3)], [22, 17, 8.4, 3], M.pelt, {lift: l - .4}); s.line([T, mid(T, heel, .8), heel, mid(heel, foot, .2), mid(heel, foot), foot], [3.4, 3.4, 5.4, 3.4, 3, 3.8], M.claw, {lift: l, tone: (a, b) => (b % 4 === 0 ? -1.4 : 0)})
  const [x, y] = foot; if (up < 0) { for (const [a, b] of HIS[near ? 0 : 1]) { s.line([[x, y - 2], [x + a * .6, y], [x + a, y + b + 1]], [3.4, 2.8, 2], M.claw, {lift: l}); s.line([[x + a, y + b + 1], [x + a * 1.25, y + b + 4]], [2.2, 1], M.nose, {lift: 1.8}) } return } STANDS.forEach((F, i) => { const [a, b] = F.map((p, j) => mid(p, HANGS[i][j], up)); s.line([foot, [x + a[0], y + a[1]], [x + b[0], y + b[1]]], [4, 3.2, 1.2], M.claw, {lift: l + .3}) })
}
// The head: a small one, and a beak longer than it. dir: 1 to the right, -1 to the left. front: it's turned towards us, 0 to 1, and both its eyes are on you
function face(s, H, ang, beak = 0, dir = 1, lift = 0, eye = 1) {
  const f = (u, v) => { const [x, y] = go([0, 0], ang, u), [p, q] = go([x, y], ang + 90, v); return [H[0] + dir * p, H[1] + q] }
  s.poly(smooth([f(-5, -1), f(-4, 4), f(1, 5.4), f(6, 3.4), f(8, .6), f(5, -2.8), f(-1, -3.6)], 3), M.pelt, {puff: 3, lift: 1 + lift})
  if (eye >= 0) s.poly([f(6, 2.8), f(14, 2 + beak), f(27, .4 + beak * 3), f(6, .1)], M.claw, {flat: true, lift: 1 + lift}); if (eye >= 0) s.poly([f(6, .2), f(25, -.6 - beak * 6), f(13, -1.8 - beak * 2), f(5, -2.4)], M.claw, {flat: true, lift: lift - .4}); const [ex, ey] = f(2.4, 1.6); if (eye < 0) return; if (eye > 1) { s.dot(ex - 1, ey - 1, M.eye, 1 + lift, 3, 3); s.dot(ex, ey, M.eye, 3, 1, 1) } else if (eye > 0) s.dot(ex - 1, ey, M.eye, 1 + lift, 2, 2)
}
// The neck by itself, from wherever it comes out
export function throat(s, points, ang, beak = 0, dir = 1, lift = .6, eye = 1) { const N = smooth(points, 5, false); s.line(N, N.map((_, i) => mix(20, 5.4, Math.min(1, (i / (N.length * .7)) ** .8))), M.pelt, {lift}); face(s, points.at(-1), ang, beak, dir, lift, eye) }
export function crane({body, tilt, neck, head = 0, beak = 0, legs = [], near = FOLDED, far = FOLDED, plume = 250, droop = 1, eye = 1, only = false}) {
  const s = new Sheet(340, 280, 170, 240), at = (u, v) => { const [x, y] = go(body, tilt, u); return go([x, y], tilt + 90, v) }, breast = at(20, 2), root = at(30, 6)
  if (only) { s.group(() => { leg(s, at(-4, -10), legs[1], false); leg(s, at(2, -10), legs[0], true) }, M.rim, -.6); return s }          // the rest of it is hidden so well that nobody has to draw it
  s.group(() => {
    wing(s, at(14, 9), far, false); if (legs[1]) leg(s, at(-4, -10), legs[1], false)
    // the feathers over the tail: long, loose, each its own way, and they hang
    for (const [i, a, l] of [[0, 30, 25], [1, 20, 33], [2, 10, 39], [3, 0, 42], [4, -10, 40], [5, -20, 35], [6, -32, 27]]) { const p = at(-13 - i, 9 - i * 2.6), q = go(p, 180 + tilt + a * .5, 15), t = go(q, mix(180 + tilt, plume, droop) + a, l * .75); s.line(smooth([p, q, mid([q[0] - 1.6, q[1] - 1], t), t], 4, false), Array.from({length: 13}, (_, k) => mix(10, 1.4, (k / 12) ** 2)), M.pelt, {lift: i % 2 ? -1.6 : -.4}) }
    s.poly(smooth([at(31, 4), at(22, 14), at(6, 16.6), at(-12, 13), at(-25, 7), at(-31, -1), at(-22, -9), at(-6, -15), at(11, -15), at(24, -9)], 4), M.pelt, {puff: 11})
    throat(s, [breast, root, ...neck], head, beak, 1, .6, eye)          // thick where it comes out of the breast, thin below the head
    if (legs[0]) leg(s, at(2, -10), legs[0], true)
    wing(s, at(12, 6), near, true)
  }, M.rim, -.6); return s
}
// From the front, with both wings open: it stands before the picture as a cross. lift: how high the wings are, -30 to 60 degrees; fold: how far they're drawn in, 0 to 1; legs: [where the foot is, how far it's up]; dangle: they hang
export function wide({y = -94, lift = 20, neck = 0, head = 0, beak = 0, legs = [[-8, 0], [9, 2]], dangle = 0, long = 46, l = [22, 34, 19], look = 1, fold = 0, high = 88, eye = 1, bend = 0}) {
  const s = new Sheet(340, 280, 170, 240)
  s.group(() => {
    for (const d of [-1, 1]) { const f = a => (d > 0 ? a : 180 - a), k = fold; wing(s, [d * 9, y - 18], {a: [f(mix(lift * .5 + 24, -52, k)), f(mix(lift - 6, 74, k)), f(mix(lift - 14, -60, k))], l: l.map(v => v * (1 - .35 * k)), fan: [f(mix(lift - 16, -74, k)), f(mix(lift - 88, -92, k))], sec: f(-96), long}, true) }
    for (const [i, x] of [[0, -7], [1, 0], [2, 7]]) feather(s, [x, y + 8], 270 + x * 2.4, 34 - Math.abs(x), 10, M.pelt, i === 1 ? -.6 : -1.4)
    legs.forEach(([x, up], i) => { const d = i ? 1 : -1, foot = [x, mix(-up, y + 82 - up, dangle)]; leg(s, [d * 7, y + 14], {thigh: [d * 7, y + 32], heel: [mix(d * 7, x, .5) + d * (1.5 + 7 * bend), mix(y + 32, foot[1], .36)], foot, up: dangle}, true) })
    s.poly(smooth([[-9, y - 28], [-15, y - 12], [-15.6, y + 4], [-10, y + 19], [0, y + 24], [10, y + 19], [15.6, y + 4], [15, y - 12], [9, y - 28], [0, y - 34]], 4), M.pelt, {puff: 12, lift: .4})
    for (let j = 0; j < 6; j++) for (let i = -2; i <= 2; i++) { const w = Math.sin(j * 7.1 + i * 3.7), x = i * 7 + (j % 2 ? 3.4 : 0) + 1.6 * w, v = y - 20 + j * 7 + 2 * Math.sin(i * 5.3 + j), z = 3 + .8 * w; if (Math.abs(x) > 12 - Math.abs(j - 2.6) * 1.2 || w < -.8) continue; s.line([[x - z, v - 3], [x - z * .6, v], [x, v + 1.8], [x + z * .6, v], [x + z, v - 3]], 1, M.pelt, {lift: 2.6 + .8 * w}); s.line([[x - 1.4, v + 2.4], [x, v + 3.2], [x + 1.4, v + 2.4]], 1, M.pelt, {lift: -2.4}) }          // its breast: small round feathers, no two alike
    throat(s, [[0, y - 18], [0, y - 34], [neck * .5 - 2 * look, y - 34 - high * .23], [neck, y - 34 - high * .45], [neck + 2 * look, y - 34 - high * .64]], head, beak, look, .8, eye)
  }, M.rim, -.6); return s
}
// ---- how he comes out of it
const both = [p => p, p => p.map(([x, y]) => [-x, y])]
// A head of his that nobody looks out of any more: the same drawing, and where its eyes were burning there are holes. k: 0 they burn, 1 they're out
export const blind = (s, k = 1) => { const d = s.data; for (let i = 0; i < d.length; i += 4) if (d[i] === M.eye) { if (k >= 1) { d[i] = M.dark; d[i + 3] = 100 } else d[i + 3] = Math.max(1, d[i + 3] - Math.round(44 * k)) } return s }
// His hands on both sides of a head, 0,0 its chin. The heel of the hand lies below the cheek, the back of it is outside, three fingers go up the side of the head next to each other and press their claws into the fur, the thumb lies before the jaw; the ears stay free. open: how far they're away from it, 0 to 1
export function clasp({open = 0}) {
  const s = new Sheet(110, 80, 55, 60), k = open, o = 9 * k; for (const f of both) { const P = p => f(p.map(([x, y]) => [x + o, y + 2 * k]))
    // from the one at the back, that lies outside, to the one in front: knuckle, joint, tip, and the end of its claw. They stand up along the side of the head, as with everybody who takes a helmet off, and only the last joint bends in
    const F = [[[34.6, -8], [35.4 + k, -19], [30.4 + 4 * k, -27.6], [24 + 6 * k, -31.4]], [[29.6, -10], [29.4 + k, -19.6], [24 + 4 * k, -25.4], [17.2 + 6 * k, -27]], [[24.6, -8.6], [23 + k, -15.4], [18.6 + 4 * k, -18.8], [12 + 6 * k, -19]]]
    if (open < .3) for (const [, , , [x, y]] of F) { s.line(P([[x + 1, y - 2.6], [x - 1.6, y], [x + 1, y + 2.4]]), 1.6, M.dark, {lift: -3}); s.line(P([[x - 3, y - 2], [x - 3.6, y + 1.6]]), 1, M.pelt, {lift: 2.4}) }          // where the claws go in, the fur gives way
    for (const [i, [a, b, c, e]] of F.entries()) { s.group(() => s.line(P([[a[0] - .4, a[1] + 5], a, b, c]), [7, 6.6, 5.8, 4.2], M.pelt, {lift: .6 + i * .9}), M.rim, -1.2); const [x, y] = P([b])[0]; s.dot(Math.round(x) - 1, Math.round(y) - 1, M.pelt, 4, 2, 2); s.line(P([[c[0] + .4, c[1] + .4], [(c[0] + e[0]) / 2, (c[1] + e[1]) / 2 - .8], e]), [3.6, 2.8, 1.2], M.claw, {lift: 1.4}) }
    s.group(() => {
      s.poly(P([[24, 7], [31, 9.6], [36, 5], [38.4, -3], [38, -9], [33, -10.6], [27, -10.4], [21.6, -8], [20.6, 0]]), M.pelt, {puff: 5, lift: 2.2})
      s.line(P([[29, 5], [21.6, 3], [14 + 2 * k, -1.4]]), [8, 6, 3.6], M.pelt, {lift: 3})
    }, M.rim, -1.2)
    for (const [i, [a, b]] of F.entries()) s.line(P([[a[0] + (b[0] - a[0]) * .5, a[1] + (b[1] - a[1]) * .5], [a[0] - .2, a[1] + 5]]), 4.4, M.pelt, {lift: 1.4 + i * .5})          // the back of the hand goes over into the fingers without an edge
    s.line(P([[28.6, -.6], [22, -1.4], [17 + 2 * k, -4]]), 1, M.dark, {lift: -3}); for (const [x, y] of [[34.4, -7], [29.4, -8.6], [24.6, -7]]) { s.line(P([[x - 1.6, y], [x + 1.4, y - .4]]), 1.6, M.pelt, {lift: 4.6}); s.line(P([[x + 2.6, y - 2.6], [x + 1.8, y + 3]]), 1, M.dark, {lift: -2}) }          // the knuckles, and the hollows between them
    s.line(P([[14 + 2 * k, -1.6], [11 + 2 * k, -4], [9 + 3 * k, -7]]), [3.2, 2.4, 1], M.claw, {lift: 1.4}) }
  return s
}
// A sleeve with the arm up in it: the elbow is a corner, and from the bend inside the folds go out like a fan. As the other sleeves, measured for the arm on the right, with the shoulder where it is
export function lifts({elbow: E, wrist: W, b = 0}) {
  const s = new Sheet(130, 160, 20, 155), S = [37, -74 - b], unit = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l] }, u = unit(E[0] - S[0], E[1] - S[1]), f = unit(W[0] - E[0], W[1] - E[1]), g = unit(u[0] - f[0], u[1] - f[1]), side = d => (-d[1] * g[0] + d[0] * g[1] > 0 ? [-d[1], d[0]] : [d[1], -d[0]]), n = side(u), m = side(f), at = (p, ...d) => d.reduce(([x, y], [v, k]) => [x + v[0] * k, y + v[1] * k], p), end = at(W, [f, -4]), tip = at(E, [g, 10.4])          // g: where the elbow points to; n and m: the outer side of the upper arm and of the forearm
  s.group(() => {
    s.poly([at(S, [n, 10.4], [u, -6]), at(S, [n, 10.8], [u, 3]), at(E, [n, 8.8], [u, -4]), tip, at(E, [n, -7.6], [u, 2]), at(S, [n, -9], [u, 4]), at(S, [n, -8], [u, -7])], M.coat, {puff: 7, lift: -.5})
    s.line([at(E, [m, -7.6], [f, 3]), at(end, [m, -7.4])], 1.6, M.coat, {lift: -3})          // the forearm lies before the upper arm, and its shadow on it
    s.poly([tip, at(E, [m, 8.8], [f, 3]), at(end, [m, 6.8]), at(end, [m, -6.4]), at(E, [m, -7], [f, 5]), at(E, [m, -6.4], [f, -3])], M.coat, {puff: 6.4, lift: .3})
    const in_ = at(E, [g, -6]); for (const [k, l] of [[-.8, 8], [-.1, 11], [.6, 9]]) { const c = Math.cos(k), z = Math.sin(k), d = [g[0] * c - g[1] * z, g[0] * z + g[1] * c], q = [-d[1], d[0]]; s.poly([at(in_, [q, 1.4]), at(in_, [d, l]), at(in_, [q, -1.4])], M.coat, {flat: true, lift: -2}); s.line([at(in_, [q, 2], [d, 1]), at(in_, [q, 1], [d, l])], 1, M.coat, {lift: 1}) }
    const way = Math.hypot(end[0] - E[0], end[1] - E[1]); for (const k of [.52, .74]) s.line([at(E, [f, way * k], [m, 5.4]), at(E, [f, way * (k + .08)], [m, -2])], [2, 1], M.coat, {lift: -1.7}); s.line([at(S, [n, 8], [u, 6]), at(E, [n, 6.6], [u, -5]), at(E, [g, 7.6])], 1.2, M.coat, {lift: 1.3})
  }); return s
}
// The end of it: his cuff, without anything that would look out of it
export const cuffed = o => { const s = arm({...o, what: "bare"}), d = s.data; for (let i = 0; i < d.length; i += 4) if (d[i] === M.lace) { d[i] = M.pelt; d[i + 3] = 110 } return s }
// The coat with nobody in it, on its way down. It's his own drawing, collar, zigzag, buckle and hem, and only what the floor does to it is new: below it's pushed together, fold upon fold, and from each fold one sees the lowest strip, while the rest of it lies hidden behind.
// k: 0 it still stands as if he wore it, 1 it lies on the floor. shut: how far its front has fallen shut. limp: how much of the shape of an arm the sleeves have lost. void: one looks into it, and there's nothing
const LONG = 131, FACE = 5, DEEP = 20, FROM = 5          // how high the coat is; how much of a fold one sees, how much cloth is in it, and where the first begins above the hem
let coats = {}
const whole = shut => coats[shut] ||= (() => { const s = new Sheet(140, 140, 70, 134); s.lay(figure({empty: true, shut}), 0, 0); s.lay(collar(), 0, -24); return s })()
// Where a point that hangs h above the floor in the coat has come to
const sunk = (h, k) => { const all = mix(LONG, 27, k), p = Math.max(0, (LONG - all) / (1 - FACE / DEEP)), low = p * FACE / DEEP; return h < FROM + p ? Math.min(low, Math.max(0, h - FROM) * FACE / DEEP) : h - p + low }
const WORN = [[37, -106], [44, -93], [47.6, -80], [48.6, -70], [48, -61]]          // how a sleeve hangs with his arm in it
export function robe({k = 0, shut = 1, limp = 1, front = false, void: hollow = false}) {
  const s = new Sheet(230, 150, 115, 140), from = whole(Math.round(shut * 8) / 8), d = from.data, all = mix(LONG, 27, k), p = Math.max(0, (LONG - all) / (1 - FACE / DEEP)), low = p * FACE / DEEP, m = Math.min(1, k * 1.6)
  if (!front) { const Y = h => -sunk(h, k), F = (x, y) => (Math.abs(((x + 60) * .9 + y * .3) % 9 - 4) < 1.4 ? -1 : 0) + (y > -low ? Math.sin((y + 1.4 * Math.sin(x * .16)) * 1.26) * 1.5 : 0)
    s.group(() => { s.poly(smooth([[-14, Y(121)], [-9, Y(126)], [0, Y(127)], [9, Y(126)], [14, Y(121)], [26, Y(100)], [23, Y(70)], [mix(30, 48, m), Y(34)], [mix(34, 52, m), -4], [22, -3], [12, -5], [3, -2.4], [-7, -4.6], [-16, -2.6], [-mix(34, 52, m), -4], [-mix(30, 46, m), Y(34)], [-23, Y(70)], [-26, Y(100)]], 3), M.lining, {flat: true, lift: -2.4, tone: F}); if (k < .6) s.line([[-14, Y(121)], [-9, Y(126)], [0, Y(127)], [9, Y(126)], [14, Y(121)]], 1.6, M.lining, {lift: .4}) }, M.lining, -4); if (hollow) s.poly([[-13, Y(112)], [-15, Y(123)], [0, Y(127)], [15, Y(123)], [13, Y(112)], [12, Y(94)], [9, Y(70)], [-9, Y(70)], [-12, Y(94)]], M.dark, {flat: true, lift: -3}); return s }
  s.group(() => {
    // the sleeves first: flat, nothing in them, two folds, and where the floor is they lie down
    for (const f of both) { const i = f === both[1] ? 1 : 0, Y = -sunk(106, k), len = 63, at = t => { const y = Y + t * len; if (limp < 1) { const w = WORN.length - 1, j = Math.min(w - 1, Math.floor(t * w)), e = t * w - j, [a, b] = [WORN[j], WORN[j + 1]]; return [mix(mix(a[0], b[0], e), 36 + 8.4 * t + 2 * Math.sin(Math.PI * Math.min(1, t * 1.3)), limp), mix(mix(a[1], b[1], e), y, limp)] } return y < -3 ? [36 + mix(8.4, 5, m) * t + 2 * Math.sin(Math.PI * Math.min(1, t * 1.3)) + (i ? 2 : 0) * m * t, y] : [36 + mix(8.4, 5, m) * t + (y + 3) * (.72 + .1 * i), -3 + 1.4 * Math.sin((y + 3) * .3 + i)] }, W = smooth([0, .2, .4, .6, .8, 1].map(at), 4, false), wide = W.map((_, j) => mix(mix(20, 15, j / W.length), mix(15, 12.4, j / W.length), limp)), end = W.length - 1, [ex, ey] = W[end], [qx, qy] = W[end - 3], n = Math.hypot(ex - qx, ey - qy) || 1, u = [(ex - qx) / n, (ey - qy) / n]
      s.line(f(W), wide, M.coat, {lift: -.3}); s.line(f(W.map(([x, y], j) => [x - wide[j] * .3 * u[1], y + wide[j] * .3 * u[0]])), wide.map(w => w * .3), M.coat, {lift: -1.7}); s.line(f(W.map(([x, y], j) => [x + wide[j] * .28 * u[1], y - wide[j] * .28 * u[0]])), 1.4, M.coat, {lift: 1.4})
      for (const t of [.42 + .08 * i, .74]) { const j = Math.round(t * end), [x, y] = W[j]; s.line(f([[x - 6 * u[1] - 1, y + 6 * u[0] - 2], [x, y + 1.6], [x + 5.4 * u[1], y - 5.4 * u[0] + .4]]), [1, 2, 1], M.coat, {lift: -2.6}) }
      // the cuff has come down over the end of it
      const c = (a, b) => [ex + u[0] * a + u[1] * b, ey + u[1] * a - u[0] * b]; s.poly(f([c(-5, -7), c(-4, 7), c(3, 6.4), c(4.4, -6)]), M.coat, {flat: true, lift: .6}); s.line(f([c(-5, -7), c(-4, 7)]), 1.2, M.gold, {lift: -.4}); s.line(f([c(4, -6), c(2.8, 6.4)]), 1.2, M.gold, {lift: -.8}); for (const b of [-3.6, 0, 3.6]) s.dot(...f([c(-.6, b)])[0], M.gold, .2, 2, 2); s.line(f([c(5.4, -5), c(4, 5.4)]), 1.4, M.dark, {lift: -3}) }
    for (let r = 0; r < Math.ceil(all) + 8; r++) for (let x = -80; x < 80; x++) {
      const e = mix(1.5, 3.2, m) * Math.sin(x * .085 + r * .16 + 1) + mix(.8, 1.5, m) * Math.sin(x * .21 - r * .13), v = low > 1 ? r + e * Math.min(1, r / 4) * Math.min(1, low / 6) : r; let h, l = 0, sx = 1, dx = 0
      if (v < low) { const j = Math.floor(v / FACE), i = v - j * FACE, q = Math.sin(j * 2.4 + 1); h = FROM + j * DEEP + i; sx = 1 + (.36 - .05 * j) * m; dx = 3 * q * m; l = i < 1 ? -3 : i < 2 ? -1.2 : i >= FACE - 1 ? 1.5 : 0 }
      else { h = v - low + (p > 0 ? FROM + p : 0); sx = 1 + .2 * m * Math.max(0, 1 - (v - low) / 26); if (h > 88) sx *= 1 + .1 * m }
      const X = Math.floor((x - dx) / sx) + from.ox, Z = from.oy - 1 - Math.floor(h); if (X < 0 || Z < 0 || X >= from.w || Z >= from.h) continue; const i = (Z * from.w + X) * 4, c = d[i]; if (!d[i + 3] || c === M.dark && h > 96 || c === M.lining && h > 118) continue
      const rim = c === M.rim; if (rim && (!d[i - 1] || !d[i + 7] || !d[i - from.w * 4 + 3] || !d[i + from.w * 4 + 3])) continue; const edge = rim && !(limp < .5 && h > 80); s.put(x + s.ox, s.oy - 1 - r, edge ? M.coat : c, d[i + 1] / 127.5 - 1, d[i + 2] / 127.5 - 1, edge ? -3 : (d[i + 3] - 128) / 16 + l)
    }
    // the golden edge of its front goes to and fro over the folds, from the collar down to the floor
    if (k > .6) for (const f of both) { const n = Math.floor(low / FACE), e = f === both[1] ? 1 : 0; for (let j = 0; j < n; j++) { const y = -j * FACE - 1, x = 28 + 2 * (n - j) / n + (e ? 1.6 : 0), z = (j + e) % 2 ? 3 : -.6; s.line(f([[x + z, y], [x + 2.4 - z, y - FACE + 1]]), 1.2, M.gold, {lift: j % 2 ? .4 : -.6}) } }
  }, M.rim, -.4); return s
}
// A hand that goes back up its sleeve: only what is still below the edge of the cuff. d: how far it's in
export function gone({d = 0, ...o}) { const s = arm({...o, what: "hang"}), e = new Sheet(s.w, s.h, s.ox, s.oy), edge = Math.round(o.wrist[1] + 3); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const from = y + d; if (y - s.oy < edge || from >= s.h) continue; const i = (from * s.w + x) * 4; if (s.data[i + 3]) e.data.set(s.data.subarray(i, i + 4), (y * s.w + x) * 4) } return e }
// One of its feathers, black, with an edge that catches the light. a: how it lies in the air, in degrees; bow: which way it's bent; hot: it has touched the ground and burns along its quill
// It has what makes a feather one: a pale quill that's bare at its lower end, down where the vane begins, the vane narrow on one side and wide on the other, and on the wide side the barbs have come apart in two places
export function plume({a = 0, bow = 1, hot = 0, flat = false, long = 1}) {
  const s = new Sheet(72, 72, 36, 36), c = Math.cos(a * D), z = Math.sin(a * D) * (flat ? .3 : 1), b = bow, bend = u => -(long > 1 ? 3 : 1.9) * b * Math.cos((u + 3) / 11), P = L => L.map(([u, v]) => { const w = (v * (long > 1 ? 1.75 : 1.2) + bend(u)) * (flat ? .6 : 1); return [u * long * c - w * z, u * long * z + w * (flat ? .5 : c)] }), body = hot > 1 ? M.ember : M.pelt
  s.group(() => s.poly(P([[-9.6, -.8 * b], [-6, -1.7 * b], [4, -2 * b], [11, -1.9 * b], [14.4, -1.2 * b], [15.6, .2 * b], [13, .8 * b], [15, 2 * b], [13.4, 3.2 * b], [10.4, 3.7 * b], [7.6, .8 * b], [7.4, 3.6 * b], [1.4, 3.8 * b], [-1.6, .8 * b], [-1.6, 3.6 * b], [-5, 3.2 * b], [-7.6, 1 * b], [-8.2, 2.4 * b], [-10, 1 * b]]), body, {flat: true, lift: .6}), hot > 1 ? 0 : M.rim, 0)
  if (long > 1 || !flat) for (const [u, v] of [[-10.6, 2.4 * b], [-11.4, -1.6 * b], [-9, 3.6 * b]]) s.line(P([[-9.4, 0], [u, v]]), 1, hot ? body : M.rim, {lift: 0})
  s.line(P([[-15.6, 0], [-12, 0], [-6, 0]]), [1, long > 1 ? 2 : 1.4, 1], hot > 1 ? M.ember : M.claw, {lift: 1}); s.line(P([[-6, 0], [2, 0], [9, 0]]), 1, hot ? M.ember : M.claw, {lift: hot ? 2 : -.6}); return s
}
