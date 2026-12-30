// What stands in that coat, and how he gets out of it. A drawing with bones: say where its joints are, and the feathers follow. It looks to the right; 0,0 is the ground under it. Angles in degrees, 0 to the right, 90 up.
// Studied from common and red-crowned cranes in their dance: the neck is as long as a leg, the "knee" is a heel and bends backwards, the long feathers over the tail hang, and at the end of a spread wing the flight feathers stand apart like fingers.
import {MAT as M, Sheet, smooth} from "../paint.js"
import {BELT, figure} from "../stand.js"
import {arm, side} from "../naberius.js"
import {collar} from "./him.js"
const clamp = v => Math.max(0, Math.min(1, v)), D = Math.PI / 180, go = ([x, y], a, l) => [x + Math.cos(a * D) * l, y - Math.sin(a * D) * l], mix = (a, b, k) => a + (b - a) * k, mid = (p, q, k = .5) => [mix(p[0], q[0], k), mix(p[1], q[1], k)]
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
// Three toes as thin as twigs lie flat on the ground, the two outer ones far out to the sides, the middle one straight ahead, and the fourth is only a spur that doesn't touch it. From the side, and from the front
const STANDS = [[[8, -.4], [16, 1]], [[4.4, 2], [9, 5]], [[5, -2], [10.6, -2]], [[-2.6, -3], [-5.4, -1.4]]], AHEAD = [[[7, .4], [14, 1.4]], [[.6, 3], [1.2, 6]], [[-7, .4], [-14.4, 1.8]], [[-1.8, -3], [-3, -1.4]]], HANGS = [[[3.4, 6], [6.4, 14]], [[1, 7], [1, 16.4]], [[-2, 6], [-4, 13]], [[-3.6, 1], [-8, 4]]]
function leg(s, from, {thigh: T, heel, foot, up = 0, full = 0}, near) {          // full: it's drawn up, and the feathers of the thigh stand off round it
  const l = near ? 1 : -.6; if (full) s.poly([[from[0] - 20 * full, from[1] - 6], [T[0] - 19 * full, T[1]], [T[0] - 6 * full, T[1] + 9 * full], [T[0] + 3, T[1]], from], M.pelt, {flat: true, lift: l - .6}); s.line([from, mid(from, T), T, mid(T, heel, .3)], [22, 17 + 7 * full, 8.4 + 12 * full, 3 + 8 * full], M.pelt, {lift: l - .4}); const w = Math.hypot(foot[0] - heel[0], foot[1] - heel[1]) || 1, h = 3 / w; shank(s, heel, foot, l); s.line([T, mid(T, heel, .72), mid(T, heel, .9), heel, mid(heel, foot, h)], [3, 2.3, 4, 4.8, 3.2], M.muzzle, {lift: l, tone: (a, b) => (b % 4 === 0 ? 3.4 : b % 4 === 1 ? 1 : 0)})          // black as itself above the heel, in rings, and below it, and only the foot is as pale as his own
  { const n = Math.hypot(heel[0] - T[0], heel[1] - T[1]) || 1, c = [(heel[0] - T[0]) / n, (heel[1] - T[1]) / n], f = (v, u) => [T[0] - c[1] * v + c[0] * u, T[1] + c[0] * v + c[1] * u]; for (const [v, u] of [[-4.6, 3.4], [4.4, 2.6], [-1.6, 7.4], [1.6, 5]]) s.poly([f(v - 2.4, -7), f(v + 2.4, -7), f(v * .9 + .6, u), f(v * .9 - .6, u)], M.pelt, {flat: true, lift: l - .5}) }          // the feathers of its thigh hang over where the bare leg begins
  const [x, y] = foot; if (up < 0) { for (const [a, b] of HIS[near ? 0 : 1]) { s.line([[x, y - 2], [x + a * .6, y], [x + a, y + b + 1]], [3.4, 2.8, 2], M.claw, {lift: l}); s.line([[x + a, y + b + 1], [x + a * 1.25, y + b + 4]], [2.2, 1], M.nose, {lift: 1.8}) } return } toes(s, foot, STANDS, up, l) }
// As dark as the leg they grow out of, in rings like it, and only the claw at the end of each is as pale as his
function toes(s, [x, y], F, up, l, inner = -1) { for (const i of [2, 3, 0, 1]) { const [a, b] = F[i].map((p, j) => mid(i === inner ? [p[0] * .72, p[1]] : p, HANGS[i][j], up)), n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, spur = i === 3, u = [(b[0] - a[0]) / n, (b[1] - a[1]) / n]; s.line([[x, y], [x + a[0], y + a[1]], [x + b[0], y + b[1]]], spur ? [2.6, 2, 1.4] : [4, 3, 2.2], M.claw, {lift: l - 6, tone: (p, q) => (Math.round(Math.abs(p - x) + Math.abs(q - y)) % 4 === 1 ? 2 : 0)}); s.line([[x + b[0] - u[0], y + b[1] - u[1]], [x + b[0] + u[0] * 2.4, y + b[1] + u[1] * 2.4 + (up > .5 ? 0 : .9)]], spur ? [1.2, .8] : [2, 1], M.claw, {lift: l + 2.4}) } }
// It stands over candles, and later over a ring of fire: what faces down and hangs low gets their light, and what faces up stays in the dark. His black turns warm only where a lamp really stands by, see light.js, so this goes out with them. Without it the bird stands before the picture and not in it
const DOTS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const glows = (s, hot = 0) => { const d = s.data, w = s.w; for (let x = 0; x < w; x++) for (let y = s.h - 1, t = 0; y >= 0; y--) { const i = (y * w + x) * 4; if (!d[i + 3]) { t = 0; continue } const m = d[i], near = clamp((160 + 40 * hot - s.oy + y) / 110), down = (d[i + 2] - 127.5) / 127; let l = 0          // t: how far it is down to its edge. The light creeps up from there and is lost in the feathers
  if (m === M.pelt || m === M.muzzle) { const u = near * Math.exp(-t / (9 - 1.5 * hot)) * (down > -.3 ? 1 : .6); l = u > .06 ? (10.4 + 9 * hot) * u + (DOTS[(y & 3) * 4 + (x & 3)] / 16 - .5) * 3 * Math.min(1, 3 * u) : 0; t++ } else if (m === M.rim) { l = down > .2 ? 3.6 * near : (down < -.2 ? -2 : -1.2) * clamp((178 - s.oy + y) / 30) + 2.4 * clamp((s.oy - y - 160) / 14); t = Math.max(1, t) } if (l) d[i + 3] = Math.max(1, Math.min(255, d[i + 3] + Math.round(16 * l))) } return s }
// The bare leg from the front, from where the feathers of the thigh end: rings, a knob at the heel, and the pale foot
// From the heel down a crane's leg is one thing with its foot: thin, in rings, and as pale as that, only darker the higher up
function shank(s, heel, foot, l) { const n = Math.abs(foot[1] - heel[1]) || 1; s.line([heel, mid(heel, foot, .12), mid(heel, foot, .5), mid(heel, foot, .86), foot], [3.4, 2.4, 2, 2.2, 3.2], M.claw, {lift: l - .6, tone: (a, b) => (b % 3 === 0 ? -1.8 : 0) - 4 - 5.4 * clamp((foot[1] - b) / n)}) }
function bare(s, T, heel, foot, up, d) {          // d: which side it's on, so that the two feet keep clear of each other
  const [x, y] = foot; shank(s, heel, foot, 1); s.line([[T[0], T[1] - 6], mid(T, heel, .6), mid(T, heel, .88), heel, mid(heel, foot, .1)], [4.6, 2.4, 3.8, 5.2, 3.4], M.muzzle, {lift: .8, tone: (a, b) => (b % 4 === 0 ? 3.4 : b % 4 === 1 ? 1 : 0)}); s.dot(heel[0] - 1.6, heel[1] - 1, M.muzzle, 4.4, 2, 1)
  toes(s, foot, AHEAD, up, 1, d > 0 ? 2 : 0)
}
// Where a foot stands there's little light under it: dark, and at the edge only every other point
const under = (s, [X, Y]) => { for (let y = -4; y <= 5; y++) for (let x = -19; x <= 19; x++) { const r = Math.hypot(x / 18, (y - .5) / 4.4); if (r < 1 && (r < .62 || (x + y) % 2 === 0)) s.put(Math.round(X + 2 + x + s.ox), Math.round(Y + y + s.oy), M.dark, 0, 0, -3.4) } }
// The head: a small one, and a beak longer than it. dir: 1 to the right, -1 to the left. front: it's turned towards us, 0 to 1, and both its eyes are on you
function face(s, H, ang, beak = 0, dir = 1, lift = 0, eye = 1) {
  const f = (u, v) => { const [x, y] = go([0, 0], ang, u), [p, q] = go([x, y], ang + 90, v); return [H[0] + dir * p, H[1] + q] }
  for (const [a, b, c, w] of [[[-2, 4], [-9, 7.4], [-16.6, 6.4], 3.4], [[-4, 2], [-11, 3], [-19, -.4], 3.6], [[-4, -.6], [-9.6, -1.4], [-14, -5.4], 3]]) s.line([f(...a), f(...b), f(...c)], [w, w * .7, .8], M.pelt, {lift: lift - .2})          // three long feathers at the back of its head, they stand off when it moves
  s.poly(smooth([f(-5.6, -1), f(-4.6, 4), f(1, 5.8), f(7, 3.4), f(9, .6), f(5, -3), f(-1, -4)], 3), M.pelt, {puff: 3, lift: 1 + lift})
  if (eye >= 0) s.poly([f(6, 2.8), f(14, 2 + beak), f(27, .4 + beak * 3), f(6, .1)], M.claw, {flat: true, lift: 1 + lift}); if (eye >= 0) s.poly([f(6, .2), f(25, -.6 - beak * 6), f(13, -1.8 - beak * 2), f(5, -2.4)], M.claw, {flat: true, lift: lift - .4}); const [ex, ey] = f(2.6, 1.4).map(Math.round); if (eye < 0) return; if (eye > 0) { const d = dir, slit = eye > 1 ? [[-2, -1], [-1, -1], [-1, 0], [0, 0], [1, 0], [0, 1], [1, 1]] : [[-2, -1], [-1, -1], [-1, 0], [0, 0], [1, 0]]; for (const [x, y] of slit) s.dot(ex + d * x, ey + y, M.eye, x === 0 && y === 0 ? 3 : 1 + lift, 1, 1); s.line([f(-2.4, 4.2), f(2, 4), f(6.4, 1.8)], 1.2, M.pelt, {lift: 2.6 + lift}) }          // his own eye, narrow and slanting, with a brow over it
}
// Half turned towards us: as high as ever, and only k of its width is left, measured from its middle at a. Its feet stay where they stand
const narrow = (s, k, a = 0) => { if (k === 1) return s; const f = ([x, y]) => [a + (x - a) * k, y]; return {group: (...o) => s.group(...o), line: (L, ...o) => s.line(L.map(f), ...o), poly: (L, ...o) => s.poly(L.map(f), ...o), dot: (x, y, ...o) => s.dot(...f([x, y]), ...o)} }
// The lower half of its neck is no pipe: pointed feathers lie over each other there and stand off at both sides, like the mane of whoever wears that coat
const hackles = (s, N, lift) => { for (const [i, t] of [.2, .3, .4, .5, .6].entries()) { const k = Math.round(t * (N.length - 1)), p = N[k], q = N[Math.max(0, k - 2)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], w = mix(9, 2, t / .7), long = mix(10, 7, t / .7); for (const v of [-1, 1]) { const o = v * (i % 2 ? 1 : .86), a = [p[0] - d[1] * w * o, p[1] + d[0] * w * o], off = i % 2 ? 5 : 4, b = [a[0] + d[0] * long - d[1] * off * v, a[1] + d[1] * long + d[0] * off * v]; s.line([[p[0] - d[1] * w * o * .3, p[1] + d[0] * w * o * .3], a, b], [4.4, 4, .8], M.pelt, {lift: lift + (i % 2 ? .5 : -.9)}) } } }
// The neck by itself, from wherever it comes out
export function throat(s, points, ang, beak = 0, dir = 1, lift = .6, eye = 1) { const N = smooth(points, 5, false); s.line(N, N.map((_, i) => mix(20, 5.4, Math.min(1, (i / (N.length * .7)) ** .8))), M.pelt, {lift}); hackles(s, N, lift); face(s, points.at(-1), ang, beak, dir, lift, eye) }
export function crane({body, tilt, neck, head = 0, beak = 0, legs = [], near = FOLDED, far = FOLDED, plume = 250, droop = 1, eye = 1, only = false, edge = 0, sq = 1, out = false}) {          // out: only the near leg from the heel down, for what lies in front of the rest of it
  const sheet = new Sheet(340, 280, 170, 240), s = narrow(sheet, sq), at = (u, v) => { const [x, y] = go(body, tilt, u); return go([x, y], tilt + 90, v) }, breast = at(20, 2), root = at(30, 6)
  if (only) { s.group(() => { leg(s, at(-4, -10), legs[1], false); leg(s, at(2, -10), legs[0], true) }, M.rim, -.6); return sheet }          // the rest of it is hidden so well that nobody has to draw it
  if (only === false) for (const l of out ? legs.slice(0, 1) : legs) if (!l.up) under(sheet, l.foot)
  legs = legs.map(l => ({...l, foot: [l.foot[0] / mix(sq, 1, Math.max(0, l.up || 0)), l.foot[1]]}))
  if (out) { s.group(() => leg(s, at(2, -10), legs[0], true), M.rim, -.6); glows(sheet); sheet.data.fill(0, 0, (sheet.oy - 50) * sheet.w * 4); return sheet }
  s.group(() => {
    if (only === null) return throat(s, [breast, root, ...neck], head, beak, 1, .6, eye)          // it's still in the collar up to its neck
    wing(s, at(14, 9), far, false); if (legs[1]) leg(s, at(-4, -10), legs[1], false)
    // the feathers over the tail: long, loose, each its own way, and they hang
    for (const [i, a, l] of [[0, 30, 25], [1, 20, 33], [2, 10, 39], [3, 0, 42], [4, -10, 40], [5, -20, 35], [6, -32, 27]]) { const p = at(-13 - i, 9 - i * 2.6), q = go(p, 180 + tilt + a * .5, 15), t = go(q, mix(180 + tilt, plume, droop) + a, l * .75); s.line(smooth([p, q, mid([q[0] - 1.6, q[1] - 1], t), t], 4, false), Array.from({length: 13}, (_, k) => mix(10, 1.4, (k / 12) ** 2)), M.pelt, {lift: i % 2 ? -1.6 : -.4}) }
    s.poly(smooth([at(31, 4), at(22, 14), at(6, 16.6), at(-12, 13), at(-25, 7), at(-31, -1), at(-22, -9), at(-6, -15), at(11, -15), at(24, -9)], 4), M.pelt, {puff: 11})
    throat(s, [breast, root, ...neck], head, beak, 1, .6, eye)          // thick where it comes out of the breast, thin below the head
    if (legs[0]) s.group(() => leg(s, at(2, -10), legs[0], true), M.pelt, -2.4)          // a dark line keeps it apart from the other one
    wing(s, at(12, 6), near, true)
  }, M.rim, -.6 + edge); return glows(sheet)
}
// From the front, with both wings open: it stands before the picture as a cross. lift: how high the wings are, -30 to 60 degrees; fold: how far they're drawn in, 0 to 1; legs: [where the foot is, how far it's up]; dangle: they hang
export function wide({y = -94, lift = 20, neck = 0, head = 0, beak = 0, legs = [[-8, 0], [9, 2]], dangle = 0, long = 46, l = [22, 34, 19], look = 1, fold = 0, high = 88, eye = 1, bend = 0, sq = 1, turns = 1, wrist = 0, hot = 0}) {          // wrist: how far the hand of the wing hangs back from the arm. hot: the ring burns all round, so there's more light from below. turns: how much of its head's length one sees, while that goes round
  const sheet = new Sheet(340, 280, 170, 240), s = narrow(sheet, sq); if (!dangle) for (const [x, up] of legs) if (up < 4) under(sheet, [x, -up]); legs = legs.map(([x, up]) => [up ? x : x / sq, up])
  s.group(() => {
    for (const d of [-1, 1]) { const f = a => (d > 0 ? a : 180 - a), k = fold; wing(s, [d * 9, y - 18], {a: [f(mix(lift * .5 + 24 + wrist * 1.1, -52, k)), f(mix(lift - 6 + wrist * .25, 74, k)), f(mix(lift - 14 - wrist * 1.5, -60, k))], l: l.map(v => v * (1 - .35 * k)), fan: [f(mix(lift - 16, -74, k)), f(mix(lift - 88, -92, k))], sec: f(-96), long}, true) }
    // Its body is a shield: broad at the shoulders, and the belly hangs round between the thighs. Those are two clubs of feathers outside of it, and only below them the bare legs begin, as far apart as the body is wide
    // Behind the legs its long loose tail feathers hang down between them, below where the thighs end: a real one has no gap there
    for (const [x, a, l, k] of [[-8.4, 266, 36, -2.6], [8.4, 274, 34, -2.6], [-4.4, 268, 45, -1.8], [4.8, 272, 43, -1.8], [.4, 270, 50, -1]]) feather(s, [x, y + 12], a, l, 8.6, M.pelt, k, x > 0 ? 2 : -2)
    legs.forEach(([x, up], i) => { const d = i ? 1 : -1, hip = [d * 10.4, y + 8], T = [mix(d * 12, x, .3), y + mix(43, 37, dangle)], foot = [x, mix(-up, y + 82 - up, dangle)]
      s.group(() => { bare(s, T, [mix(d * 12, x, .6) + d * (1.4 * bend + .7 * Math.max(0, Math.abs(x) - 12) * (1 - dangle)), mix(T[1], foot[1], .38)], foot, dangle, d); s.poly(smooth([[hip[0] - 6, hip[1]], [hip[0] + 6, hip[1]], [hip[0] + 6.6 + d, hip[1] + 9], [mix(hip[0], T[0], .6) + 4.4, mix(hip[1], T[1], .6)], [T[0] + 2.4, T[1] - 4], [T[0] + 1.4, T[1] + 1], [T[0], T[1] - 2], [T[0] - 1.4, T[1] + 2], [T[0] - 2.4, T[1] - 4], [mix(hip[0], T[0], .6) - 4.4, mix(hip[1], T[1], .6)], [hip[0] - 6.6 + d, hip[1] + 9]], 3), M.pelt, {puff: 6, lift: i ? .2 : .9}); for (const [u, v, l] of [[-2.6, 10, 9], [1.8, 15, 8], [-1, 21, 7], [2.8, 6, 7]]) s.line([[hip[0] + u, hip[1] + v], [mix(hip[0] + u, T[0], .3), hip[1] + v + l]], [2.6, .8], M.pelt, {lift: i ? 1.6 : 2.6}); for (const [v, l, w] of [[.42, 8, 3.4], [.66, 8, 2.6], [.86, 7, 2]]) for (const e of [-1, 1]) { const q = mid(hip, T, v), o = 6.4 * (1 - v) + 1.2; s.poly([[q[0] + e * (o - w), q[1] - 3], [q[0] + e * (o + .4), q[1] - 2], [q[0] + e * (o + 1.2), q[1] + l * (e === d ? 1 : .7)], [q[0] + e * (o - w * .7), q[1] + 3]], M.pelt, {flat: true, lift: i ? .4 : 1.2}) } }, M.pelt, -3) })
    s.poly(smooth([[-9, y - 28], [-16, y - 13], [-15.4, y + 1], [-10.4, y + 13], [-5.4, y + 24], [0, y + 29], [5.4, y + 24], [10.4, y + 13], [15.4, y + 1], [16, y - 13], [9, y - 28], [0, y - 34]], 4), M.pelt, {puff: 14, lift: -.5})
    for (const [x, v, w] of [[-7, 5, 3.4], [0, 7, 3.6], [7, 5, 3.2], [-3.6, 13, 3], [4, 13, 2.8], [0, 20, 2.6]]) { s.line([[x - w, y + v - 3], [x - w * .6, y + v], [x, y + v + 1.8], [x + w * .6, y + v], [x + w, y + v - 3]], 1, M.pelt, {lift: 2.8}); s.line([[x - 1.4, y + v + 2.6], [x, y + v + 3.4], [x + 1.4, y + v + 2.6]], 1, M.pelt, {lift: -3}) }
    // its neck is no pipe in a jug: it widens and goes over into the shoulders
    s.poly(smooth([[-5, y - 52], [-7.4, y - 42], [-12.4, y - 32], [-19, y - 24], [-15, y - 14], [0, y - 10], [15, y - 14], [19, y - 24], [12.4, y - 32], [7.4, y - 42], [5, y - 52]], 4), M.pelt, {puff: 9, lift: .1})
    // the feathers of its neck go on over the breast like a bib, lighter, and end in points above the belly
    s.group(() => { s.poly([[-8, y - 30], [-14.6, y - 16], [-14, y - 7], [-11, y - 9], [-9.4, y - 1], [-6, y - 5.4], [-3.4, y + 3], [-.4, y - 3], [2.6, y + 3.4], [5.4, y - 5], [8.8, y - .6], [10.8, y - 9], [14, y - 7], [14.6, y - 16], [8, y - 30]], M.pelt, {puff: 7, lift: 2.2}); for (const [x, v, l] of [[-9, -17, 1], [-5, -12, 1.4], [0, -9, 1.2], [5, -13, .6], [9.4, -17, .2], [-2.4, -20, 1], [3, -21, .6]]) s.line([[x * .8, y + v - 6], [x, y + v], [x * 1.05, y + v + 5]], [1, 2.6, .8], M.pelt, {lift: 3.4 + l}) }, M.pelt, -3.4)
    throat(narrow(s, turns, neck), [[0, y - 18], [-1 * look, y - 34], [neck * .4 - 7 * look, y - 34 - high * .17], [neck * .8 - 6 * look, y - 34 - high * .34], [neck + 3 * look, y - 34 - high * .5], [neck + 4 * look, y - 34 - high * .64]], head, beak, look, .8, eye)
  }, M.rim, -.6); return glows(sheet, hot)
}
// ---- how he comes out of it
const both = [p => p, p => p.map(([x, y]) => [-x, y])]
// A head of his that nobody looks out of any more: the same drawing, and where its eyes were burning there are holes. k: 0 they burn, 1 they're out
// One of his heads, laid down on the arm of the chair: asleep, and heavy as something dead is. It doesn't stand on its neck like a bust, it lies on its jaw. The wood carries that, the snout hangs out over it on one side, and on the other the neck goes on, limp, and falls down over the edge in locks. 0,0: behind the jaw. sag: how far the neck has gone down, 0 to 1
export function laid({sag = 1, air = false, ...o}) {
  const s = side({...o, lid: 2, bare: true}), g = ([x, y]) => [x - 1.5 * (1 - sag), y - (x > 0 ? 5 * (1 - sag) * Math.min(1, x / 12) : 0)], b = new Sheet(s.w, s.h, s.ox, s.oy), f = p => p.map(g)
  // where it lies there's no light between it and the wood
  if (!air) for (let x = -13; x <= 6; x++) for (let y = 3; y <= 6; y++) if (y < 5 || (x + y) % 2 === 0) b.put(x + b.ox, y + b.oy, M.dark, 0, 0, -3.6)
  b.group(() => {
    b.poly(f([[-12, 3], [-10, -10], [-2, -16.4], [5, -15.6], [11, -11.4], [15.4, -4.6], [17.6, 3], [18.4, 9.6], [17, 15.4], [15.2, 11.6], [13.4, 19], [10.8, 13], [8.6, 17.4], [6.4, 11], [3.4, 14.6], [1.6, 8], [-1.6, 10.4], [-3.4, 5.6], [-8, 7]]), M.pelt, {puff: 5, lift: -.4})
    for (const [q, l] of [[[[3, -11], [9, -8.6], [12.4, -2.4], [11.4, 3], [9, -.6], [7, 4.4], [4.6, -1.4], [1.6, 1.6], [.4, -6]], 1], [[[11.6, 1.4], [15.4, 3.4], [16, 9.4], [14, 7.4], [12.6, 13], [10.6, 7]], .7], [[[1.4, 3], [6, 4.4], [7, 9.6], [4.4, 7.6], [2.6, 10]], .6]]) b.poly(f(q), M.muzzle, {flat: true, lift: l})
  }, M.rim, -.4)
  b.lay(s, 0, 0)
  // Where it was torn off: the hide all the way round, a dark gap, and inside it flesh in a few big parts, the bone, angular and above the middle, and the windpipe below it, pressed flat. One looks at it aslant
  const C = g([13.4, 1.6]), X = [.27, .963], hole = (a, v, u = v) => { const c = Math.cos(a) * 11.4 * v, e = Math.sin(a) * 4.8 * u; return [C[0] + X[0] * c + X[1] * e, C[1] + X[1] * c - X[0] * e] }, ring = (v, u, j = 0) => Array.from({length: 24}, (_, i) => hole(i / 12 * Math.PI, v * (1 + j * (i % 2 ? 1 : -1)), u)), spot = (v, u) => [C[0] + X[0] * v + X[1] * u, C[1] + X[1] * v - X[0] * u]
  b.poly(ring(1, 1), M.dark, {flat: true, lift: -3.4}); b.poly(ring(.9, .82, .07), M.throat, {flat: true, lift: -3.2})
  for (const [L, l] of [[[spot(-8, 1), spot(-5.4, 3), spot(-1.4, 3), spot(-2.4, 0), spot(-6, -1)], -.8], [[spot(-.4, 3.4), spot(4, 3.4), spot(6.6, 1.6), spot(3, .4), spot(0, .8)], .2], [[spot(0, -2.6), spot(4.4, -2.6), spot(7.4, -.4), spot(3.4, -.6)], -1.4]]) b.poly(L, M.throat, {flat: true, lift: l})
  b.line([spot(-6.6, 2.4), spot(-3, 3.4)], 1, M.throat, {lift: 2.4}); b.line([spot(1, 3.6), spot(5, 2.6)], 1, M.throat, {lift: 3}); b.line([spot(-4.6, -2.4), spot(-2.4, -1.4), spot(-.6, -2.4)], 1.4, M.bone, {lift: -4})
  if (!air) for (const [v, L] of [[6.4, 9], [8.8, 14], [10.2, 6]]) { const [x, y] = spot(v, 1.6); b.line([[x, y], [x + .4, y + L * .6 * sag], [x, y + L * sag]], [2.2, 1.6, 2.4], M.throat, {lift: -2}); b.dot(x - .4, y + L * sag - 1, M.throat, 2.4, 1, 1) }          // and it still drips over the wood
  for (let i = 0; i < 96; i++) { const a = i / 96 * 2 * Math.PI, [x, y] = hole(a, 1), low = Math.cos(a); b.put(Math.round(x + b.ox), Math.round(y + b.oy), M.muzzle, 0, 0, .4 + 1.2 * low) }
  // and its eye is shut as it is on something dead: one slanting line, dark, under a brow with a little light on it
  const d = b.data; for (let i = 0; i < d.length; i += 4) if (d[i] === M.lash) { d[i] = M.dark; d[i + 3] = 84; const j = i - b.w * 4; if (d[j] === M.pelt || d[j] === M.muzzle || d[j] === M.fur) { d[j] = M.muzzle; d[j + 3] = 178 } }
  return b
}
export const blind = (s, k = 1) => { const d = s.data; for (let i = 0; i < d.length; i += 4) if (d[i] === M.eye) { if (k >= 1) { d[i] = M.dark; d[i + 3] = 100 } else d[i + 3] = Math.max(1, d[i + 3] - Math.round(44 * k)) } return s }
// The same head further back: somebody stands before it, and it's not its turn. It's hardly more than a black shape then, only its jaw keeps the edge of light that the candles give it from below. k: 0 to 1
const PALE = new Set([M.rim, M.lace, M.bone, M.white, M.claw])
export const fades = (s, k, pale = 34) => { const d = s.data; if (k > 0) for (let i = 0; i < d.length; i += 4) if (d[i + 3]) if (pale > 99 && k >= 1 && (d[i] === M.bone || d[i] === M.white)) { d[i] = M.pelt; d[i + 3] = 96 } else d[i + 3] = Math.max(1, d[i + 3] - Math.round((d[i] === M.rim ? (d[i + 2] > 170 ? 8 : 62) : PALE.has(d[i]) ? pale : d[i] === M.ear ? 26 : 8) * k)); return s }
// His coat on the floor is the same dark wine it is on him. It lies among the candles, flat, and they would make it bright red with a golden buckle, and that's somebody else's coat. k: how far it's down
export const wine = (s, k) => { const d = s.data; if (k > 0) for (let i = 0; i < d.length; i += 4) if (d[i + 3] && (d[i] === M.coat || d[i] === M.gold || d[i] === M.rim)) d[i + 3] = Math.max(1, d[i + 3] - Math.round((d[i] === M.coat ? 34 : d[i] === M.gold ? 40 : 14) * k)); return s }
// Down in the collar it's dark: what's above y1 is seen as always, what's below y0 not at all, except for an eye. k: how much of the dark there is. eye: how bright that is, 0 shut to 1; only: nothing but the eye. to: what's below that isn't touched. Below the belt it's cut off, there it's in the way of nobody
export const dusk = (s, {k = 1, y0 = -110, y1 = -125, eye = 1, only = false, end = -62, to = 99}) => { const d = s.data; for (let y = 0; y < s.h; y++) { const v = y - s.oy; for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, u = x - s.ox, m = only ? 1 : k * clamp((v + .22 * Math.abs(u) + 1.6 * Math.sin(u * 2.3 + v * 1.1) - y1) / (y0 - y1)); if (!d[i + 3] || v > to) continue; if (v > end) { d[i + 3] = 0; continue } if (d[i] === M.eye) { if (eye <= 0) { d[i] = M.dark; d[i + 1] = d[i + 2] = 128; d[i + 3] = 80 } else d[i + 3] = Math.max(1, d[i + 3] - Math.round(52 * (1 - eye))); continue } if (m > .86) { d[i] = M.dark; d[i + 1] = d[i + 2] = 128; d[i + 3] = 80 } else d[i + 3] = Math.max(1, d[i + 3] - Math.round(62 * m)) } } return s }
// His hands on both sides of a head, 0,0 its chin. The heel of the hand lies below the cheek, the back of it is outside, three fingers go up the side of the head next to each other and press their claws into the fur, the thumb lies before the jaw; the ears stay free. open: how far they're away from it, 0 to 1
export function clasp({open = 0, only = 0, tip = 0, on = null, under = false}) {          // only: -1 the one on the left, 1 the one on the right. tip: they turn with what they hold. under: it comes from below with the palm up, so its heel is where its fingers were
  const s = on || (tip ? new Sheet(130, 130, 65, 85).turn(0, 0, tip) : new Sheet(110, 80, 55, 60)), k = open, o = 9 * k; for (const f of both) { if (only && only !== (f === both[0] ? 1 : -1)) continue; const P = p => f(p.map(([x, y]) => [x + o, under ? -24 - y : y + 2 * k]))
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
// A sleeve with the arm up in it: the elbow is round, and from the bend inside the folds go out like a fan. As the other sleeves, measured for the arm on the right, with the shoulder where it is
export const UPPER = 33, FORE = 25          // how long his arm is, from the shoulder to the elbow and from there to the wrist: four to three, and in every picture the same
// The shoulder goes along: up with a hand that goes up, and a little outwards with one that reaches out
const both2 = v => v * v * (3 - 2 * v)
export const shoulder = ([x, y]) => { const r = both2(clamp((-62 - y) / 50)); return [mix(38, 36, r) + 4 * clamp((x - 60) / 28), -76 - 9 * r] }
// Where the elbow is when the wrist is at w: of the two places it can be, the one that's further out and a little down, where everybody has it
const clamp2 = v => Math.max(-1, Math.min(1, v)), OUT = 28 * D, off = a => Math.abs(Math.atan2(Math.sin(a - OUT), Math.cos(a - OUT)))
export function jointed(w) {
  const S = shoulder(w), x = w[0] - S[0], y = w[1] - S[1], d = Math.max(UPPER - FORE, Math.hypot(x, y)), c = Math.acos(clamp2((UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d))), t = Math.atan2(y, x), a = off(t + c) < off(t - c) ? t + c : t - c
  return {s: S, e: [S[0] + UPPER * Math.cos(a), S[1] + UPPER * Math.sin(a)], far: d}
}
// One sleeve from the collar to the wrist, in one piece: the shoulder is the widest place and lies under the edge of the collar, the elbow is round as a bent arm in thick cloth is, and there are folds only under the arm and inside the elbow
export function lifts({elbow: E, wrist: W, S = shoulder(W), b = 0, tuck = [Math.min(36, S[0] - 1), -57 - b]}) {          // tuck: where the cloth under the arm goes back into the coat
  const s = new Sheet(150, 170, 40, 160), unit = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l] }, u = unit(E[0] - S[0], E[1] - S[1]), f = unit(W[0] - E[0], W[1] - E[1]), g = unit(u[0] - f[0], u[1] - f[1]), out = d => [d[1], -d[0]], n = out(u), side = d => (-d[1] * g[0] + d[0] * g[1] > 0 ? [-d[1], d[0]] : [d[1], -d[0]]), m = side(f), at = (p, ...d) => d.reduce(([x, y], [v, k]) => [x + v[0] * k, y + v[1] * k], p), end = at(W, [f, -3]), o = side(u), round = [[o, 8.6], [unit(o[0] + g[0], o[1] + g[1]), 8.6], [g, 8.8], [unit(g[0] + m[0], g[1] + m[1]), 8.5], [m, 8.4]].map(d => at(E, d))          // n: the upper and outer side of the upper arm; o and m: the side of both parts on which the elbow points; g: where the elbow points to; round: the way round it
  s.group(() => {
    s.poly(smooth([[20, -93 - b], [28, -90 - b], at(S, [n, 10.6], [u, 1]), at(S, [n, 10.4], [u, 9]), at(E, [n, 8.6], [u, -5]), at(E, [n, 7.4], [u, 3]), at(E, [n, -7.4], [u, 3]), at(E, [n, -8.4], [u, -5]), at(S, [n, -9.6], [u, 10]), tuck, [24, -58 - b], [18, -76 - b]], 2), M.coat, {puff: 8, lift: -.4})
    s.poly([at(E, [o, 8.6], [u, -5]), ...round, at(E, [m, 8.4], [f, 3]), at(E, [m, -6], [f, 2]), at(E, [o, -6], [u, -2])], M.coat, {puff: 6, lift: 0})
    s.line([at(E, [m, -7.6], [f, 4]), at(end, [m, -7.2])], 1.4, M.coat, {lift: -2.6})          // the forearm lies before the upper arm, and its shadow on it
    s.poly([...round.slice(2), at(E, [m, 8.4], [f, 3]), at(end, [m, 6.8]), at(end, [m, -6.4]), at(E, [m, -7.2], [f, 5]), at(E, [m, -6.4], [f, -3])], M.coat, {puff: 6.4, lift: .3})
    const pit = [31, -63 - b]; for (const [q, l] of [[at(S, [n, 3], [u, 7]), 1.2], [at(S, [n, -2], [u, 11]), 1.3], [at(S, [n, -6.6], [u, 13]), 1]]) { const d = unit(q[0] - pit[0], q[1] - pit[1]), k = [-d[1], d[0]]; s.poly([at(pit, [k, l]), q, at(pit, [k, -l])], M.coat, {flat: true, lift: -1.8}) }          // it hangs from the shoulder and pulls under the arm
    const in_ = at(E, [g, -6]); for (const [k, l] of [[-.8, 7], [-.1, 10], [.6, 8]]) { const c = Math.cos(k), z = Math.sin(k), d = [g[0] * c - g[1] * z, g[0] * z + g[1] * c], q = [-d[1], d[0]]; s.poly([at(in_, [q, 1.4]), at(in_, [d, l]), at(in_, [q, -1.4])], M.coat, {flat: true, lift: -2}); s.line([at(in_, [q, 2], [d, 1]), at(in_, [q, 1], [d, l])], 1, M.coat, {lift: 1}) }
    s.line([[27, -88 - b], at(S, [n, 8.4], [u, 3]), at(E, [n, 6.4], [u, -7])], 1.2, M.coat, {lift: 1.2})
  })
  // On his own coat a sleeve has no edge: there it's one cloth with it, and only a soft fold says where it begins
  const d = s.data; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, X = x - s.ox, Y = y - s.oy + b; if (d[i] === M.rim && X < 37 && Y > -78) { d[i] = M.coat; d[i + 1] = d[i + 2] = 128; d[i + 3] = 100 } }
  return s
}
// What looks out between his cuff and his hand is fur here, never white
export const plain = s => { const d = s.data; for (let i = 0; i < d.length; i += 4) if (d[i] === M.lace) { d[i] = M.pelt; d[i + 3] = 110 } return s }
// The end of it: his cuff, without anything that would look out of it
export const cuffed = o => plain(arm({...o, what: "bare"}))
// The coat with nobody in it, on its way down. It's his own drawing, collar, zigzag, buckle and hem, and only what the floor does to it is new: below it's pushed together, fold upon fold, and from each fold one sees the lowest strip, while the rest of it lies hidden behind.
// k: 0 it still stands as if he wore it, 1 it lies on the floor. shut: how far its front has fallen shut. limp: how much of the shape of an arm the sleeves have lost. void: one looks into it, and there's nothing
// What tells everybody that it's a coat and not a sofa: the collar and the shoulders are stiff and stay standing on what lies there, open, with the dark lining in them; one sleeve lies flat on the floor and one looks into its cuff, the other one lies folded; and the belt can be followed from one side to the other
const mixed2 = (a, b, k) => a.map((p, i) => mixed(p, b[i], k)), mixed = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), LONG = 131, FACE = 5, FROM = 5, LEFT = 43          // how high the coat is; how much of a fold one sees, where the first begins above the hem; how high it still is once it has slid down
const DEEP = k => FACE / mix(.25, .1, k), press = (k, t = 0) => (LONG - mix(LONG, LEFT - 14 * t, k)) / (1 - FACE / DEEP(k)), ends = k => { const v = clamp((k - .55) / .45); return v * v * (3 - 2 * v) }          // how much cloth is in a fold; how much of the coat lies in folds; how much of the way to where it stays
let coats = {}
const whole = (shut, gape) => coats[shut + "," + gape] ||= (() => { const s = new Sheet(140, 140, 70, 134); s.lay(figure({empty: true, shut}), 0, 0); s.lay(collar(), 0, -24); return gape ? opens(s, gape) : s })()
// With nobody in it its front falls open, from the shoulders down to the belt, on one side further than on the other: the collar and what hangs from it are pushed outwards, and nothing is cut off. [how high above the floor, how far from the middle its edge is then]
const GAPES = [[[133, 5], [126, 8], [118, 10], [110, 12], [103, 11.4], [98, 10.4], [94, 8], [91, 3], [86, 1], [75, 0]], [[133, 6], [127, 9], [120, 11], [111, 10.6], [104, 12.4], [97, 11], [94, 7], [90, 2], [84, 1], [75, 0]]], WAS = [[133, 20], [131, 18], [125, 13], [110, 11], [103, 8.6], [95, 6.6], [94, 11], [75, 8]], STAYS = 45          // WAS: where its edge is while somebody wears it. STAYS: as far out as this nothing moves, that's his shoulder
const along = (L, h) => { if (h >= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (h >= L[i][0]) { const [a, x] = L[i - 1], [b, y] = L[i]; return mix(y, x, (h - b) / (a - b)) } return L.at(-1)[1] }, wider = (d, h, g) => g * (along(GAPES[d < 0 ? 0 : 1], h) + .5 * Math.sin(h * .9 + 2 * d) * (h > 92 && h < 118 ? 1 : 0))
export function opens(s, g, up = 0) {          // up: how much higher that sheet lies
  const from = s.data.slice(); for (let h = 75; h < 134; h++) for (const d of [-1, 1]) {
    const i = x => ((s.oy - 1 - h + up) * s.w + (d < 0 ? -1 - x : x) + s.ox) * 4, none = x => !from[i(x) + 3] || from[i(x)] === M.dark; let a = 0, f = STAYS; while (a < STAYS && none(a)) a++; while (f > a && !from[i(f) + 3]) f--; if (a >= f) continue
    const w = wider(d, h, g), o = Math.min(w, 5 * g * clamp((h - 116) / 14)), e = Math.round(a + w), z = Math.max(e + 1, Math.round(f + o)), row = Array.from({length: STAYS + 7}, (_, x) => { const v = i(Math.round(a + (x - e) * (f - a) / (z - e))); return x >= e && x <= z ? from.slice(v, v + 4) : null })
    for (let x = 0; x < row.length; x++) if (row[x]) s.data.set(row[x], i(x)); else if (up && x < e) { if (x >= a) s.data.set([M.dark, 128, 128, 80], i(x)) } else if (x <= Math.max(f, z)) s.data.fill(0, i(x), i(x) + 4)
  } return s
}
// What has run over his shoulders lies on the cloth, not on its edge and not in the air between. up: how much higher that sheet lies
export const shy = (s, d, g, up = 24) => { for (let y = 0; y < s.h; y++) { const h = up - 1 - (y - s.oy); if (h < 75) break; const e = Math.round(along(WAS, h) + wider(d, h, g)) + 2; for (let x = 0; x <= e; x++) { const X = s.ox - 1 - x; if (X >= 0) s.data.fill(0, (y * s.w + X) * 4, (y * s.w + X) * 4 + 4) } } return s }
// The other way round: what stands inside it is seen only between its two edges. more: how many dots further
export const between = (s, g, more = 0, up = 24) => { for (let y = 0; y < s.h; y++) { const h = up - 1 - (y - s.oy); for (let x = 0; x < s.w; x++) { const X = x - s.ox, d = X < 0 ? -1 : 1; if ((X < 0 ? -1 - X : X) >= (h < 75 ? 0 : Math.round(along(WAS, h) + wider(d, h, g))) + more) s.data.fill(0, (y * s.w + x) * 4, (y * s.w + x) * 4 + 4) } } return s }
// How high the middle of his own belt hangs in it: it's one belt, all the way down
const girdle = x => -(mix(BELT[0], BELT[1], (x + 29) / 58) + 2.8 + Math.max(0, 1 - Math.abs(x) / 29))
// Where a point that hangs h above the floor in the coat has come to
const above = k => Math.round(FROM * clamp(k * 16))          // the first fold doesn't lie at that height at once
const sunk = (h, k, t = 0) => { const p = press(k, t), r = FACE / DEEP(k), low = p * r, F = above(k); return h < F + p ? Math.min(low, Math.max(0, h - F) * r) : h - p + low }
// How the two sleeves lie in the end, from the shoulder to the cuff: the one on the left of the picture stretched out over the floor, the one on the right short and away from it. Both are flat, there's nothing in them. Measured for the right side
// First as they come down, then once the collar has tipped over
const LIES = [[[[30, -22], [39, -15], [45, -10], [50, -5.6], [54, -2], [57, .8]], [[29, -22], [36, -13], [42, -7], [47, -2], [51, 3], [54, 7]]], [[[40, -13], [46, -9.4], [51.6, -7], [57, -5.8], [62, -5.8], [66, -7]], [[0, -13], [12, -11.4], [24, -8.8], [35, -5], [45, -.6], [53, 4.6]]]]
const WORN = [[37, -100.6], [44, -91], [47.6, -80], [48.6, -70], [48, -61]]          // how a sleeve hangs with his arm in it
// Once it lies there, it's a few large folds and not a hundred small ones: from the collar they run down and outwards, each with a long light back and a short dark side. x, r: the point, r up from the floor
const swell = (x, r) => { const a = Math.abs(x), t = (r + 5 * Math.sin(a * .06 + (x < 0 ? .4 : 1.5)) + a * .16) / 11.5, f = t - Math.floor(t); return f < .16 ? -3 : f < .3 ? -1.4 : f > .84 ? 1.6 : .2 }
export function robe({k = 0, shut = 1, limp = 1, front = false, gape = 0, tip = 0}) {          // tip: nobody stands in the collar any more, it falls over to the side, 0 to 1
  const s = new Sheet(230, 160, 115, 140), from = whole(Math.round(shut * 8) / 8, gape), d = from.data, all = mix(LONG, LEFT - 14 * tip, k), deep = DEEP(k), p = press(k, tip), low = p * FACE / deep, m = Math.min(1, k * 1.6), z = ends(k), over = v => Math.round(z * (tip * 17 * clamp(v / low) + mix(.12, .6, tip) * Math.max(0, v - low)))
  if (!front) { if (z > .2) s.poly(smooth([[-58 * z, 3], [-50, -8], [-30, -15 - 3 * tip], [mix(-12, -6, tip), -19 - 2 * tip], [mix(10, 6, tip), mix(-20, -21, tip)], [mix(26, 34, tip), mix(-19, -22, tip)], [mix(40, 46, tip), mix(-12, -18, tip)], [mix(56, 55, tip), mix(-3, -10, tip)], [60 * z, 4], [50, 5.4], [30, 4], [12, 7], [-8, 7.6], [-24, 6], [-40, 7]], 3), M.dark, {flat: true, lift: -2})          // the dark it lies in
    const Y = h => -sunk(h, k, tip), brim = [[-14, 121], [-9, 126], [0, 127], [9, 126], [14, 121]].map(([x, h]) => [x * (1 + .6 * gape), Y(h)]), tips = L => L.map(([x, y]) => [x + over(-y), y < -9 ? -9 + (y + 9) * (1 - .55 * tip) : y]), F = (x, y) => (Math.abs(((x + 60) * .9 + y * .3) % 9 - 4) < 1.4 ? -1 : 0) + (y > -low ? Math.sin((y + 1.4 * Math.sin(x * .16)) * 1.26) * 1.5 : 0)
    s.group(() => { s.poly(smooth(tips([...brim, [26, Y(100)], [23, Y(70)], [mix(30, 48, m), Y(34)], [mix(34, 52, m), -4], [22, -3], [12, -5], [3, -2.4], [-7, -4.6], [-16, -2.6], [-mix(34, 52, m), -4], [-mix(30, 46, m), Y(34)], [-23, Y(70)], [-26, Y(100)]]), 3), M.lining, {flat: true, lift: -2.4, tone: F}); if (k < .6) s.line(brim, 1.6, M.lining, {lift: .4}) }, M.lining, -4); if (gape && k < .5) { const a = Y(125), b = Y(92), q = s.data; for (let y = Math.max(0, Math.floor(a) + s.oy); y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, u = Math.abs(x - s.ox), t = (1 - 2 * k) * clamp((y - s.oy - a + .12 * u + 1.4 * Math.sin(x * 1.9)) / (b - a)); if (q[i] !== M.lining) continue; if (t > .9) { q[i] = M.dark; q[i + 1] = q[i + 2] = 128; q[i + 3] = 80 } else q[i + 3] = Math.max(1, q[i + 3] - Math.round(26 + 26 * t)) } } return s }
  s.group(() => {
    // the sleeves first: flat, nothing in them, two folds, and where the floor is they lie down
    const sleeves = from => { for (const f of both) {
      const i = f === both[1] ? 1 : 0, Y = -sunk(106, k, tip), len = 63, hung = t => { const y = Y + t * len; if (limp < 1) { const w = WORN.length - 1, j = Math.min(w - 1, Math.floor(t * w)), e = t * w - j, [a, b] = [WORN[j], WORN[j + 1]]; return [mix(mix(a[0], b[0], e), 36 + 8.4 * t + 2 * Math.sin(Math.PI * Math.min(1, t * 1.3)), limp), mix(mix(a[1], b[1], e), y, limp)] } return y < -3 ? [36 + mix(8.4, 5, m) * t + 2 * Math.sin(Math.PI * Math.min(1, t * 1.3)) + (i ? 2 : 0) * m * t, y] : [36 + mix(8.4, 5, m) * t + (y + 3) * (.72 + .1 * i), -3 + 1.4 * Math.sin((y + 3) * .3 + i)] }, at = t => { const a = hung(t), j = Math.round(t * 5), b = mixed(LIES[0][i][j], LIES[1][i][j], tip); return [mix(a[0], b[0], z), mix(a[1], b[1], z)] }
      const W = smooth([0, .2, .4, .6, .8, 1].map(at), 4, false), end = W.length - 1, wide = W.map((_, j) => mix(mix(mix(20, 15, j / W.length), mix(15, 12.4, j / W.length), limp), 10.6 - 2.2 * Math.sin(Math.PI * Math.min(1, j / W.length * 1.15)), z)), way = j => { const [a, b] = [W[Math.max(0, j - 2)], W[Math.min(end, j + 2)]], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / n, (b[1] - a[1]) / n] }, side = (j, v) => { const [a, b] = way(j), [x, y] = W[j]; return [x - v * wide[j] * b, y + v * wide[j] * a] }, first = Math.ceil(from * end), all = W.map((_, j) => j).slice(first), [ex, ey] = W[end], u = way(end)
      if (z < .4) {
        s.line(f(all.map(j => W[j])), all.map(j => wide[j]), M.coat, {lift: -.3}); s.line(f(all.map(j => side(j, .3))), all.map(j => wide[j] * .3), M.coat, {lift: -1.7}); s.line(f(all.map(j => side(j, -.28))), 1.4, M.coat, {lift: 1.4})
        for (const t of [.42 + .08 * i, .74]) if (t > from) { const j = Math.round(t * end); s.line(f([side(j, .42), W[j], side(Math.min(end, j + 1), -.4)]), [1, 2, 1], M.coat, {lift: -2.6}) }
      } else {          // empty cloth has no round back: it's one tone all over, its edge goes in and out, and a few creases run across it where it has been pushed together
        const edge = (j, d) => side(j, d * (.46 + .09 * Math.sin(j * (d > 0 ? 1.3 : 1.05) + 2 * i + d))); s.poly(f([...all.map(j => edge(j, -1)), ...[...all].reverse().map(j => edge(j, 1))]), M.coat, {flat: true, lift: -.3, tilt: [0, -.25]})
        for (const [t, l] of [[.36, 1], [.5, -1], [.62, 1], [.76, -1]]) if (t >= from) { const j = Math.round(t * end), k = Math.min(end, j + 2); s.line(f([edge(j, l), side(j + 1, l * .12), side(k, -l * .2)]), [2, 1.6, 1], M.coat, {lift: -2.6}); s.line(f([edge(k, l), side(k, l * .16)]), 1, M.coat, {lift: 1.5}) }
      }
      // the cuff has come down over the end of it, and one looks in: there's nobody
      const thin = mix(1, .62, z), c = (a, b) => [ex + u[0] * a + u[1] * b * thin, ey + u[1] * a - u[0] * b * thin], o = mix(.7, i ? 2.8 : 1.8, z); s.poly(f([c(-5, -7), c(-4, 7), c(3, 6.4), c(4.4, -6)]), M.coat, {flat: true, lift: .6}); s.line(f([c(-5, -7), c(-4, 7)]), 1.2, M.gold, {lift: -.4 - 1.8 * z}); if (z < .6) for (const b of [-3.6, 0, 3.6]) s.dot(...f([c(-.6, b)])[0], M.gold, mix(.2, -1, z), 2, 2)
      s.poly(f([0, 45, 90, 135, 180, 225, 270, 315].map(a => c(4.4 + o * Math.cos(a * D), 6.2 * Math.sin(a * D)))), M.dark, {flat: true, lift: -3}); s.line(f([-100, -50, 0, 50, 100].map(a => c(4.8 + (o + .6) * Math.cos(a * D), 6.6 * Math.sin(a * D)))), 1.2, M.gold, {lift: .2}) } }
    sleeves(0)
    for (let r0 = 0; r0 < Math.ceil(all) + 8; r0++) for (let X0 = -90; X0 < 90; X0++) { const x = X0 - over(r0), r = r0 > low ? low + (r0 - low) * (1 + 1.1 * tip * clamp(-x / 10)) : r0;
      const big = Math.max(0, Math.min(1, (k - .5) / .4)), e = mix(1.5, 3.2, m) * Math.sin(x * .085 + r * .16 + 1) + mix(.8, 1.5, m) * Math.sin(x * .21 - r * .13), v = low > 1 ? r + e * Math.min(1, r / 4) * Math.min(1, low / 6) : r; let h, l = 0, sx = 1, dx = 0; if (z > .3 && v < low && Math.abs(x) > mix(56, 41, z) + 2.4 * Math.sin(r * 1.9 + (X0 > 0 ? 1 : 0))) continue
      if (v < low) { const j = Math.floor(v / FACE), i = v - j * FACE, q = Math.sin(j * 2.4 + 1); h = above(k) + j * deep + i; sx = 1 + (.36 - .05 * j) * m; dx = 3 * q * m; l = (i < 1 ? -3 : i < 2 ? -1.2 : i >= FACE - 1 ? 1.5 : 0) * (1 - big) + big * swell(x, r) }
      else { h = v - low + (p > 0 ? above(k) + p : 0); sx = 1 + .2 * m * Math.max(0, 1 - (v - low) / 26); if (h > 88) sx *= 1 + .1 * m }
      const X = Math.floor((x - dx) / sx) + from.ox, Z = from.oy - 1 - Math.floor(h); if (X < 0 || Z < 0 || X >= from.w || Z >= from.h) continue; const i = (Z * from.w + X) * 4, c = d[i]; if (!d[i + 3] || c === M.dark && h > 96 || c === M.lining && h > 118) continue
      if (z > 0 && (c === M.dark || c === M.gold) && Math.abs(h - girdle((x - dx) / sx)) < 6) { s.put(X0 + s.ox, s.oy - 1 - r0, M.coat, 0, .2, l - 1); continue } const rim = c === M.rim, seam = rim && k === 0 && h > 70 && Math.abs(x) > 26; if (seam) { s.put(X0 + s.ox, s.oy - 1 - r0, M.rim, d[i + 1] / 127.5 - 1, d[i + 2] / 127.5 - 1, -5 * limp); continue } if (rim && (!d[i - 1] || !d[i + 7] || !d[i - from.w * 4 + 3] || !d[i + from.w * 4 + 3])) continue; const edge = rim && !(limp < .5 && h > 80), calm = big && v < low && (c === M.coat || edge || c === M.gold && (h < 60 || h > 78)) ? big : 0, own = edge ? -3 : (d[i + 3] - 128) / 16; if (calm > .5) s.put(X0 + s.ox, s.oy - 1 - r0, M.coat, .5 * Math.cos(x * .05), .35, l); else s.put(X0 + s.ox, s.oy - 1 - r0, edge ? M.coat : c, d[i + 1] / 127.5 - 1, d[i + 2] / 127.5 - 1, own * (1 - calm) + l)
    }
    // The collar comes down last. It isn't a sail with wind in it: nothing holds it any more, so it creases, all creases from where it's sewn on
    if (k > .55) for (const f of both) { const e = f === both[1] ? 1 : 0, Y = h => -sunk(h, k, tip); for (const [a, b, m, x] of [[86, 97, 1, 38], [84, 104, 3, 31], [83, 109, 2, 24 + 2 * e]]) { if (b < FROM + p - 6) continue; const O = L => f(L).map(([x, y]) => [x + over(-y), y]); s.line(O([[17, Y(a)], [mix(17, x, .5) + m, mix(Y(a), Y(b), .42)], [x, Y(b)]]), [1.8, 2, 1], M.coat, {lift: -1.8}); s.line(O([[18.6, Y(a) + .4], [mix(17, x, .5) + m + 1.6, mix(Y(a), Y(b), .42) + 1], [x + 1, Y(b) + 1.4]]), 1, M.coat, {lift: 1.8}) } }
    // What was below his belt lies before it on the floor: three large quiet folds, the golden hem all the way along, one corner of it turned over, and the belt across it
    if (z > 0) {
      const P = L => L.map(([x, y]) => [x * mix(.8, 1, z) + 4, y * mix(.5, 1, z)]), top = [[-52, -3], [-42, -8], [-30, -10.6], [-17, -9], [-4, -11.4], [10, -9], [22, -11], [34, -8.6], [44, -9.4], [53, -3]], hem = [[54, 0], [45, 2.4], [33, 1], [22, 3.6], [8, 2.2], [-7, 4.6], [-20, 2], [-33, 3.8], [-45, 1.2], [-53, 0]]
      if (z > .2) s.group(() => {
        s.poly(smooth(P([...top, ...hem]), 3), M.coat, {puff: 3.4, lift: -.3})
        for (const [a, b, c] of [[[-26, -9], [-34, -4], [-41, 1]], [[4, -9.4], [1, -4], [-8, 2.6]], [[30, -8.4], [37, -4], [40, .6]]]) { s.line(P([a, b, c]), [1, 2.4, 3], M.coat, {lift: -2.6}); s.line(P([[a[0] - 2.6, a[1] + .6], [b[0] - 3, b[1]], [c[0] - 3.6, c[1] - .4]]), [1, 1.4, 1.4], M.coat, {lift: 1.6}) }
        s.line(smooth(P(hem.map(([x, y]) => [x * .985, y - 1.2])), 4, false), 1.3, M.gold, {tone: (x, y) => ((x + 60) % 9 < 2 ? -1.6 : 0)})

      }, M.rim, -1)
      const B = smooth(mixed2([-30, -21, -12, -4, 5, 13, 22, 30].map(x => [x * 1.1, -sunk(girdle(x), k, tip)]), P(mixed2([[-44, -5], [-32, -8], [-19, -5.4], [-6, -8.4], [9, -5], [23, -8], [36, -5.6], [45, -1]], [[-40, -8], [-31, -9], [-22, -3], [-9, -2.6], [2, -8], [15, -8.6], [27, -4], [38, -3]], tip)), clamp(z * 1.3)), 4, false); s.line(B, 5, M.dark, {lift: 1}); for (const v of [-1.8, 1.8]) s.line(B.map(([x, y]) => [x, y + v]), 1, M.gold, {lift: v < 0 ? -1.4 : -2.4}); const [x, y] = mixed([-6.6, -sunk(girdle(-6), k, tip)], P([mixed([-8, -8], [-21, -3.4], tip)])[0], clamp(z * 1.3)), t = clamp(z * 1.3) * tip, q = (u, v) => [x + u - 1.1 * v * t, y + v * mix(1, .66, t) + .3 * u * t]          // the clasp lies on its back like all the rest: hardly half as high, askew, and a fold of the coat has come to lie over one end of it
      s.group(() => { s.poly([q(-3.6, -3.6), q(3.6, -3.6), q(3.6, 3.8), q(-3.6, 3.8)], M.gold, {puff: 1.6 - .9 * t, lift: -.2 - 1.2 * t}); s.poly([q(-1.4, -1.4), q(1.4, -1.4), q(1.4, 1.6), q(-1.4, 1.6)], M.dark, {flat: true}) }, M.dark, 0); if (t > .5) { s.poly([[x + .4, y - 4.6], [x + 5, y - 5], [x + 9, y - 2], [x + 7, y + 2.6], [x + 2.6, y + 3.4], [x + 2.4, y]], M.coat, {flat: true, lift: .2}); s.line([[x + .2, y - 4.6], [x + 2.2, y - .4], [x + 2.4, y + 3.6]], 1.2, M.coat, {lift: 1.8}); s.line([[x + 5, y - 3], [x + 6.4, y + 2]], 1.4, M.coat, {lift: -2.4}) }
      s.group(() => sleeves(mix(.95, .5, clamp(z * 1.8))), M.rim, -1)
    }
  }, M.rim, -.4)
  // No line runs round the opening: cloth that hangs there has no light on its edge
  if (gape) { const q = s.data, Y = h => -sunk(h, k, tip); for (let y = Math.max(0, Math.floor(Y(134)) + s.oy); y < Math.min(s.h, Math.ceil(Y(71)) + s.oy); y++) for (let x = s.ox - 28; x < s.ox + 28; x++) { const i = (y * s.w + x) * 4; if (q[i] === M.rim) { q[i] = M.lining; q[i + 1] = q[i + 2] = 128; q[i + 3] = 74 } } }
  return s
}
// What one sees at the top of an empty collar: the inside of its back, an edge with a little light on it, and under it the lining goes down into the dark
function behind(s, inside) {
  const d = s.data; for (let x = 0; x < s.w; x++) { let top = -1; for (let y = 0; y < s.h; y++) { const i = (y * s.w + x) * 4, u = x - s.ox; if (d[i] !== M.dark || !inside(u, y - s.oy)) { if (top >= 0) break; continue } if (top < 0) top = y
    const t = y - top, fold = Math.abs(u) % 6 === 4 ? 1 : 0, deep = t + fold * 2 + .02 * u * u; if (t && deep > 11 + (x + y) % 2 * 3) continue; d[i] = t ? M.lining : M.rim; d[i + 1] = d[i + 2] = 128; d[i + 3] = Math.round(128 + 16 * (t ? (t < 3 ? .5 : -.1) - deep * .2 : -.8)) } } return s
}
// The collar he has left: in it there's nothing but black, no line of anything
export const hollow = s => { const d = s.data; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, v = y - s.oy, u = Math.abs(x - s.ox), at = v < -86 ? 13 - (v + 101) / 7.5 : 11 - (v + 86) / 3; if (d[i + 3] && u < at - 1.4 && v < -70) { d[i] = M.dark; d[i + 1] = d[i + 2] = 128; d[i + 3] = 80 } } return behind(s, (u, v) => Math.abs(u) < 15 && v < -76) }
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
// The last one, larger, since it stays: 46 long along its quill, which is an arch, 12 wide at most. 0,0 is the middle of its quill, a: how it's turned, in degrees; at 0 the end of the quill is on the right and the tip hangs down on the left
// What tells it from a blade: it's nowhere straight, down stands off at the root, and the barbs are thin lines close together that all lean towards the tip
export function lost({a = 0, sag = .74}) {
  const s = new Sheet(90, 90, 45, 45), N = 50, quill = []; { let x = 0, y = 0; for (let i = 0; i <= N; i++) { const d = (188 - 78 * sag * (i / N) ** 1.5) * D; quill.push([x, y, d]); x += Math.cos(d); y += Math.sin(d) } } const [mx, my] = quill[N >> 1], c = Math.cos(a * D), z = Math.sin(a * D)
  // u: along the quill from its bare end, v: off it, to the wide side
  const at = (u, v) => { const i = Math.max(0, Math.min(N - 1e-6, u)), k = Math.floor(i), f = i - k, [x0, y0, d0] = quill[k], [x1, y1, d1] = quill[k + 1], d = d0 + (d1 - d0) * f, x = x0 + (x1 - x0) * f + (u - i) * Math.cos(d) + v * Math.sin(d) - mx, y = y0 + (y1 - y0) * f + (u - i) * Math.sin(d) - v * Math.cos(d) - my; return [x * c - y * z, x * z + y * c] }, P = L => L.map(([u, v]) => at(u, v))
  // the wide side in locks that end apart from each other, but with one outline round them all: with one each they were fingers
  const LOCKS = [[11, 6.6, 12], [18, 8.4, 13], [25.4, 8.8, 13], [32.4, 7.6, 13], [39, 5.4, 12]]
  s.group(() => {
    s.poly(P([[9, 0], [13, -2.2], [22, -3.2], [34, -3.4], [44, -3], [49, -1.8], [51, .2], [48, 1], [30, 1]]), M.pelt, {flat: true, lift: .4})
    for (const [u, w, l] of LOCKS) s.poly(P([[u - 1, 0], [u + 1.6, w * .42], [u + 5, w * .82], [u + 8, w], [u + l, w + .2], [u + l - 3.2, w * .56], [u + l - 5, 0]]), M.pelt, {flat: true, lift: .4})
  }, M.rim, 0)
  for (const [u, w] of LOCKS) { s.line(P([[u + 1, 1.2], [u + 3.4, w * .5], [u + 7, w * .86]]), 1, M.pelt, {lift: 3}); s.line(P([[u + 4.4, 1.2], [u + 6.8, w * .5], [u + 9.6, w * .8]]), 1, M.pelt, {lift: 1.6}) }
  for (let u = 13; u < 46; u += 4) s.line(P([[u, -1], [u + 2.6, -2.4]]), 1, M.pelt, {lift: 1.8})
  // down at the root, short and soft
  for (const [u, v] of [[8, 2.4], [10, 3.4], [8.6, -2]]) s.line(P([[10.4, 0], [u, v]]), 1, M.rim, {lift: -.6})
  s.line(P([[0, 0], [4, 0], [9, 0]]), [1, 1.6, 1.6], M.claw, {lift: 1}); s.line(P([[9, 0], [20, 0], [30, 0], [48, 0]]), 1, M.claw, {lift: 0}); return s
}
