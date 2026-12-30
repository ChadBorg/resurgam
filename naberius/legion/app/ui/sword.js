// What the ring turns into when somebody wants to see another device's screen: a sword. The creature once more, and this time it ends long and black and alive.
// Its bones have locked into each other like the pieces of a puzzle: that's the blade. Blood stands in the joints, signs are cut into the ridge. What was its head or its wings is the guard, the crystal sits in its teeth, its neck wound round with red sinew is the grip, and its feet are the weight at the end.
// Everything here is measured from the middle of his fist: x along the blade, plus towards the point, y across it. Then it's turned to where he holds it (aim: degrees, 90 is straight up, 0 outwards). The whole arm is drawn turned over in the picture, as in naberius.js.
import {MAT as M, Sheet, smooth} from "./paint.js"
import {arm, hand, solid} from "./naberius.js"
import {crystal} from "./staff.js"
const R = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k
const along = (list, t) => { for (let i = 1; i < list.length; i++) if (t <= list[i][0]) { const [a, v] = list[i - 1], [b, w] = list[i]; return mix(v, w, (t - a) / (b - a)) } return list.at(-1)[1] }
export const turned = ([x, y], aim) => { const a = -aim * R, c = Math.cos(a), n = Math.sin(a); return [x * c - y * n, x * n + y * c] }
const SHOULDER = 5          // the guard sits this much further out than it was drawn, so that the whole fist has room between it and the weight
// The signs, along the blade: strokes with sickles, forks and hooks, no crosses among them
export const SIGNS = [[[[-3.4, 0], [1, 0]], [[1, -2.4], [2.8, -1.6], [3.4, 0], [2.8, 1.6], [1, 2.4]], [[-3.4, -1.8], [-1.6, 0], [-3.4, 1.8]]], [[[-3, -2.2], [0, 0], [-3, 2.2]], [[0, 0], [3.4, 0]]], [[[-2.6, 2.2], [1, 0], [-2.6, -2.2]], [[3, -2.2], [1.8, 0], [3, 2.2]]], [[[-3.2, 0], [0, -2.4], [3.2, 0], [0, 2.4], [-3.2, 0]]], [[[-3, -2], [-1, 1.6], [1, -1.6], [3, 2]]]]
// half: half its width along the way (0 the guard, 1 the point). joints: where one bone locks into the next. bow: how far its back leaves the straight line. signs: which signs, and in which piece
export const KINDS = {
  jaws: {root: 20, long: 88, bow: () => 0, half: [[0, 5.6], [.3, 5], [.6, 4.1], [.82, 3], [.92, 1.9], [1, 0]], joints: [.19, .38, .55, .7, .83], waist: .4, signs: [[0, 0], [1, 1], [2, 2]]},
  wings: {root: 22, long: 88, bow: () => 0, half: [[0, 5], [.3, 4.6], [.6, 3.8], [.8, 3], [.91, 2], [1, 0]], joints: [.17, .33, .48, .62, .75, .87], waist: 1.7, signs: [[0, 3], [2, 1]]},
  spine: {root: 18, long: 90, bow: t => 15 * t * t - 6 * t, half: [[0, 5], [.3, 4.8], [.6, 4.2], [.8, 3.1], [.92, 1.8], [1, 0]], joints: [.16, .32, .47, .61, .74, .86], waist: 0, signs: [[0, 4], [1, 0], [3, 2]]}}
export const point = (kind, F, aim) => { const K = KINDS[kind], [x, y] = turned([SHOULDER + K.root + K.long * 1.05, K.bow(1)], aim); return [F[0] + x, F[1] + y] }
// How it grows. bones: how many of its bones sit locked, and the part behind the point is the way of the next one: it climbs up the edge from the mouth, on a red sinew, now on the left and now on the right, turns over the top and snaps down, its notch on the tooth of the one below. fresh: how long ago the last one locked, in moments: the joint still glows. wings: how far each is spread, 0 folded back over the hand, 1 the guard. jaw: 1 thrown open, 0 its fangs in the stone
export function draw(s, F, aim, {kind = "wings", lit = 0, crack = 0, bones = 99, fresh = 9, wings = [1, 1], jaw = 0} = {}) {
  const K = KINDS[kind], L = K.long, [ox, oy] = turned([SHOULDER, 0], aim), out = () => s.turn(0, 0, -aim, 1, F[0] + ox, F[1] + oy), in_ = d => { const [x, y] = turned([d, 0], aim); s.turn(0, 0, -aim, 1, F[0] + x, F[1] + y) }; out()
  const X = t => K.root + L * t, mid = K.bow, cells = [0, ...K.joints, 1]
  // each bone is broad at its ends and thin in the middle; the next one begins a little narrower: that's the step in the outline
  const half = t => { let i = 0; while (i < cells.length - 2 && t >= cells[i + 1]) i++; const u = (t - cells[i]) / (cells[i + 1] - cells[i]), w = along(K.half, t); return i >= cells.length - 2 ? w : w + K.waist * (Math.pow(Math.abs(2 * u - 1), 2) - .5) * (u > .5 ? 1.2 : .5) }
  const N = 160, ts = Array.from({length: N + 1}, (_, i) => i / N), B = (t, v) => { const d = .004, a = (mid(Math.min(1, t + d)) - mid(Math.max(0, t - d))) / (L * 2 * d), l = Math.hypot(1, a); return [X(t) - a / l * v, mid(t) + v / l] }
  const all = cells.length - 1, sits = Math.min(all, Math.floor(bones + 1e-6)), q = sits < all ? bones - sits : 0, end = cells[sits], side = sits % 2 ? 1 : -1, ease = k => k * k * (3 - 2 * k), leg = (a, b) => ease(Math.max(0, Math.min(1, (q - a) / (b - a))))
  // where the bone on its way is just now: along, across, and how far it's turned, round the middle of its root
  const far = L * end + 10, way = [mix(mix(-far, 7, leg(0, .5)), 0, leg(.74, 1)), side * mix(8.6, 0, leg(.42, .74)), side * mix(mix(-14, 38, leg(.2, .56)), 0, leg(.54, .78))]; let off = false
  const P = (t, v) => { const p = B(t, v); if (!off) return p; const [x, y] = B(end, 0), a = way[2] * R, c = Math.cos(a), n = Math.sin(a), u = p[0] - x, w = p[1] - y; return [x + way[0] + u * c - w * n, y + way[1] + u * n + w * c] }
  const tips = [], thorn = (t, l, d, w = 5, lean = 1) => { const q = P(t + (w * .5 + l * lean) / L, d * (half(t) + l)); tips.push([P(t + (w * .4 + (l - 1.4) * lean) / L, d * (half(t) + l - 1.4)), P(t + (w * .5 + (l + 2) * lean) / L, d * (half(t) + l + 1.8))]); s.poly([P(t - w / L, d * (half(t) - 1.6)), q, P(t + w * .7 / L, d * (half(t) - 1.6))], M.pelt, {flat: true, lift: 3}) }
  // ---- the blade: black, its left half in the light, its right half dark: between them runs the ridge
  const bone = i => { const [a, b] = [cells[i], cells[i + 1]], last = i === all - 1, size = j => [mix(5.4, 3, j / 5) / L, mix(2.4, 1.3, j / 5)], [k, w] = size(i), e = ts.filter(t => t > a && t < b), low = 1.6 / L, [K0, W0] = size(i - 1)
    const root = d => (off && i ? [P(a + K0, 0), P(a + K0, d * W0), P(a + K0 * .7, d * W0 * 1.25), P(a + K0 * .55, d * W0 * .75), P(a, d * W0 * .8)] : [P(a, 0)]), side = d => [...root(d), P(a, d * half(a + .001)), ...e.map(t => P(t, d * half(t))), P(b - (last ? 0 : low), d * half(b - .001)), ...(last ? [] : [P(b, d * w * .8), P(b + k * .55, d * w * .75), P(b + k * .7, d * w * 1.25), P(b + k, d * w), P(b + k, 0)])]
    s.poly(side(1), M.pelt, {flat: true, lift: i % 2 ? -.7 : -2}); s.poly(side(-1), M.pelt, {flat: true, lift: i % 2 ? 1.7 : 3.6}) }
  const thorns = (from, to) => { if (kind === "spine") for (const [i, t] of [.03, .19, .35, .5, .64, .77].entries()) if (t >= from && t < to) thorn(t, 7.4 - .8 * i, -1, 5.4 - .4 * i, 1.1); if (kind === "jaws" && from <= .19 && .19 < to) { thorn(.19, 4.6, -1, 5, 1.3); thorn(.19, 4.6, 1, 5, 1.3) } }
  const ridge = (a, b) => { const p = ts.filter(t => t > Math.max(.06, a) && t < Math.min(.93, b)).map(t => P(t, 0)); if (p.length > 1) s.line(p, 1, M.batRim, {tone: (x, y, u) => (u % 60 < 34 ? -3 : -4.4)}) }
  if (sits) { s.group(() => { thorns(0, end); for (let i = sits - 1; i >= 0; i--) bone(i) }, M.batRim, 0); ridge(0, end) }          // from the point down, so that each bone's tooth lies over the next one
  // a sharp end: the outline runs together in one dot
  const spike = (a, b, lift = .4) => s.line([a, b], 1, M.batRim, {lift}); const ends = i => { if (i === all - 1) spike(P(.985, 0), P(1.05, 0), 1.2); for (const [a, b] of tips) spike(a, b); tips.length = 0 }; ends(sits - 1)
  // the one on its way, and the sinews that pull it: a long one out of the mouth as long as it climbs, two short ones across the gap when it hangs over its place
  if (q > .01) {
    const tooth = d => B(end + 3 / L, d * 2), pull = (a, b, sag) => s.line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag], b], 1, M.eye, {lift: -.4})
    off = true; const foot = d => P(end + .004, d * 2.6); if (q < .6) pull([12, side * 6], foot(0), side * 3 * (1 - q)); else if (sits) for (const d of [-1, 1]) pull(tooth(d), foot(d), d * 2 * (1 - q)); s.group(() => { thorns(end, cells[sits + 1]); bone(sits) }, M.batRim, .4); ridge(end, cells[sits + 1]); ends(sits); off = false
  }
  // in each joint a thread of blood, round one shoulder of the tooth, now the left one and now the right one
  for (const [i, t] of K.joints.entries()) if (i < sits - 1) { const now = i === sits - 2 && fresh < 5, k = mix(5.4, 3, i / 5) / L, w = mix(2.4, 1.3, i / 5), d = i % 2 ? 1 : -1, lock = d => [P(t - 1.6 / L, d * (half(t - .001) - .6)), P(t, d * w * .85), P(t + k * .5, d * w * .8), P(t + k * .72, d * (w + .5)), P(t + k + .3 / L, d * w * .7), P(t + k + .3 / L, 0)]; s.line(lock(-d), 1, M.batRim, {lift: -d < 0 ? -2.6 : -4}); s.line(lock(d), 1, now ? M.ember : M.eye, {lift: now ? 2.4 - .6 * fresh : lit > .1 ? 1.2 * lit : -2}); if (now) s.line(lock(-d), 1, M.ember, {lift: 1.4 - .6 * fresh}) }
  // the signs, few and large, cut into the ridge
  for (const [c, n] of K.signs) if (c < sits) { const t = (cells[c] + cells[c + 1]) / 2 + (c ? .02 : .05), k = mix(1.15, .8, c / 4); for (const p of SIGNS[n]) s.line(p.map(([u, v]) => P(t + u * k / L, v * k)), 1, lit > .1 ? M.ember : M.eye, {lift: lit > .1 ? 1.4 * lit : .4}) }
  // ---- grip, weight, guard
  const wound = (a, b, w) => { s.group(() => s.poly([[a, -w], [b, -w], [b, w], [a, w]], M.pelt, {puff: 3, lift: .6}), M.batRim, -.6); for (let x = a + 1.8; x < b - 1; x += 3.4) s.line([[x, -w + .5], [x + 1.6, w - .5]], 1, M.eye, {lift: -1.6}) }
  const ring = (x, w) => s.line([[x, -w], [x, w]], 2, M.claw, {lift: 1.6})
  const gem = (x, y, size) => { const c = crystal({size, turn: .3, lit, s0: crack > 0 ? 1 : 0, s1: crack > 1 ? 1 : 0, s2: crack > 2 ? 1 : 0}), [a, b] = s.map([x, y]), m = s.m, z = s.s; s.straight(); s.lay(c, Math.round(a - s.ox), Math.round(b - s.oy)); s.m = m; s.s = z }
  const fang = (a, b, w = 2.4) => s.line([a, [mix(a[0], b[0], .5), mix(a[1], b[1], .4)], b], [w, w * .7, .6], M.claw, {lift: 2})
  if (kind === "jaws") {
    in_(0); wound(-14, 15, 2.8); in_(-1); ring(-13, 3.6)
    s.group(() => s.poly(smooth([[-13, -3], [-15.6, -5.4], [-19, -5.2], [-22, -2.4], [-28, 0], [-22, 2.4], [-19, 5.2], [-15.6, 5.4], [-13, 3]], 5), M.pelt, {puff: 4, lift: .8}), M.batRim, 0); s.dot(-17.4, -.6, M.eye, -.4, 2, 2); out()
    s.group(() => { for (const d of [-1, 1]) {
      const up = d < 0; s.poly([[10.6, 0], [9, d * 4], [8.4, d * 9], [9.6, d * 15], [13, d * 21], [18.4, d * 25.4], ...(up ? [[23, d * 27], [27, d * 25.6], [32, d * 28.4], [32, d * 24]] : [[25, d * 27], [32, d * 26]]), [27, d * 22.4], [22, d * 19.4], [18.6, d * 14.6], [17.4, d * 9], [19, d * 5], [19, 0]], M.pelt, {puff: 4, lift: up ? 1.6 : .8})
    } }, M.batRim, .4)
    for (const d of [-1, 1]) { fang([22, d * 20.6], [33, d * 16], 3.4); fang([19.4, d * 15.6], [24.4, d * 13.4], 2.4); fang([18, d * 11], [21.6, d * 9.8], 2) } spike([32, -28], [35, -29.6]); spike([32, 26], [35, 26.6])
    s.line([[13.4, -13], [12.8, -9]], 2, M.eye, {lift: 1.6}); gem(16, .4, .66)
  }
  if (kind === "wings") {
    in_(0); wound(-14, 13, 2.8); in_(-1); ring(-13, 3.6)
    s.group(() => s.poly(smooth([[-13, -2.4], [-15, -5], [-18.6, -5.6], [-22, -3.4], [-23, 0], [-22, 3.4], [-18.6, 5.6], [-15, 5], [-13, 2.4]], 5), M.pelt, {puff: 4, lift: .8}), M.batRim, 0); for (const d of [-1, 0, 1]) s.line([[-13.6, d * 2], [-17, d * 4.4], [-21, d * 3]], [2, 1.6, 1], M.claw, {lift: 1.2}); out()
    const wing = d => { const k = wings[d < 0 ? 0 : 1], a = -d * 96 * (1 - k) * R, c = Math.cos(a), n = Math.sin(a), z = mix(.62, 1, Math.min(1, k)); return ([x, y]) => { const u = (x - 14) * mix(1, z, .4), v = (y * d - d * 5) * z; return [14 + u * c - v * n, d * 5 + u * n + v * c] } }
    for (const d of [-1, 1]) if (wings[d < 0 ? 0 : 1] > 0) { const at = wing(d); s.group(() => s.poly([[11, 0], [17, 6], [21, 12], [24, 19], [31, 21], [24.4, 23], [19, 28], [8.6, 34], [12, 27.6], [4.4, 25], [10, 20.4], [2.4, 15.4], [9, 12.4], [6, 7], [7, 0]].map(at), M.pelt, {flat: true, lift: -.6}), M.batRim, 0)
      for (const p of [[9.4, 33], [5.2, 24.6], [3.4, 15.6]]) s.line([[22.4, 20], [mix(22.4, p[0], .5) + 1.4, mix(20, p[1], .5) + .6], p].map(at), 1, M.batRim, {lift: -1.6}); s.line([[14, 5], [19, 11.4], [23, 20]].map(at), [3.4, 2.6, 2.4], M.pelt, {lift: 3}); fang(at([23, 20]), at([31.6, 21.4]), 2.6) }
    s.group(() => { for (const d of [-1, 1]) s.poly([[19, d * 7], [28, d * 9.4], [38, d * 14], [34, d * 7.6], [27, d * 3], [21, d * 1]], M.pelt, {flat: true, lift: 2.6}); s.poly(smooth([[27, -4.4], [25, 0], [27, 4.4], [21, 8], [15, 7], [9, 4.4], [6.6, 0], [9, -4.4], [15, -7], [21, -8]], 5), M.pelt, {puff: 5, lift: 1}) }, M.batRim, .6)
    for (const d of [-1, 1]) s.line([[24, d * 7.6], [33, d * 10.4]], 1, M.eye, {lift: -1.8}); for (const d of [-1, 1]) s.line([[22.6, d * 6], [20.6, d * 2.6]], 2, M.eye, {lift: 1.6}); gem(12.6, .4, .6); for (const d of [-1, 1]) fang([18.4 + 1.6 * jaw, d * (3.6 + 2 * jaw)], [10.6 + 5 * jaw, d * (2.6 + 4 * jaw)], 2.4)
  }
  if (kind === "spine") {
    in_(0); wound(-14, 14, 2.8); in_(-1); ring(-13, 3.6)
    s.group(() => s.poly(smooth([[-13, -3], [-16, -4.8], [-19.4, -3.8], [-22, .4], [-22.4, 6], [-18.6, 13], [-18.6, 6.4], [-15.6, 4], [-13, 3]], 5), M.pelt, {puff: 4, lift: .8}), M.batRim, 0); out()
    s.group(() => {
      s.poly([[10, 0], [8.4, 5], [9, 12], [12.4, 18], [18, 22], [24, 23.6], [32, 23], [26, 19.6], [21, 16], [17.8, 11.4], [17.2, 7], [19, 4], [19, 0]], M.pelt, {puff: 4, lift: 1.2})
      s.poly([[19, 0], [18, -5], [16, -11], [11.4, -17.4], [4.4, -22], [-6, -24], [.6, -19.4], [5, -14], [7.6, -7], [9, 0]], M.pelt, {puff: 4, lift: .6})
    }, M.batRim, .4)
    fang([21, 17], [31.4, 14], 3.4); fang([18, 11.6], [23.6, 10.4]); fang([5.4, -15], [-3, -13], 2.8); s.dot(12.6, 7.6, M.eye, 1.6, 2, 3); gem(15.4, .4, .62)
  }
  s.straight(); return s
}

// How one sees his hand. palm: raised beside him, the four fingers come round the grip towards us. back: the grip lies square in his fist and we see its back, as when he has drawn it back. long: the grip lies slantwise through his palm and goes on where his arm ends, as when it hangs, cuts and has cut: no wrist bends far enough for anything else.
// fist: the middle of the fist from his wrist, in the hand's own frame. turn: how far the hand is turned with the sword
const HAND = {palm: {fist: [16, 3], turn: aim => 90 - aim}, back: {fist: [0, -15], turn: aim => -aim}, long: {fist: [21, -8], turn: aim => -aim}}
export const fist = ([x, y], aim, view = "palm", bend = 0) => { const {fist: [a, b], turn} = HAND[view], r = (turn(aim) + bend) * R; return [Math.round(x + a * Math.cos(r) - b * Math.sin(r)), Math.round(y + a * Math.sin(r) + b * Math.cos(r))] }
function holds(s, [x, y], [X, Y], view, roll, aim) {
  const C = Math.cos(roll * R), S = Math.sin(roll * R), to = ([u, v]) => view === "long" ? [X + u * Math.cos(-aim * R) - v * Math.sin(-aim * R), Y + u * Math.sin(-aim * R) + v * Math.cos(-aim * R)] : [x + u * C - v * S, y + u * S + v * C], glint = (p, lift = -3) => s.line(p.map(to), 1, M.batRim, {lift})          // the thin light on the edge of a finger: black on black one wouldn't see it otherwise
  if (view === "palm") { const h = hand(s, x, y, false, roll); return solid(s, 1, () => {
    // the ball of the hand behind the grip; between it and the tips of the fingers one sees the red of the grip
    h.plane([[-6, -4], [-1, -4.4], [3, -7.6], [9, -9.6], [10, -6], [9.4, 2], [9, 9], [8, 13], [4, 12.4], [0, 8], [-3, 4.6], [-6, 4]], -.6); h.plane([[-2, -3], [2.4, -6], [6.4, -6.6], [7, 0], [5, 5], [1, 5]], 2.6); h.seam([[2.6, 5.6], [6, 3.6], [8, 0]])
    // four fingers, one below the other, each from its middle joint far out on the right to its tip, and between two of them the deepest black
    const F = [[25, -5.2, 15.4, -5], [26.6, .6, 15, 1.2], [25.6, 6.4, 15.2, 7], [22.4, 11.8, 15.8, 12]]
    for (const [i, [a, v, b, w]] of F.entries()) { const o = i === 3 ? 2.1 : 2.6; h.plane([[a - 4, v - o], [a - 1, v - o], [a + .6, v - o + 1.6], [a + .6, v + o - 1.6], [a - 1, v + o], [a - 4, v + o], [b, w + o], [b - 1.4, w + o - 1.6], [b - 1.4, w - o + 1.6], [b, w - o]], 3.4) }
    for (const [i, [a, v, b, w]] of F.entries()) { const o = i === 3 ? 2.1 : 2.6; if (i < 3) h.seam([[a + 1, v + o + .3], [b - 1, w + o + .3]]); glint([[a - 1.4, v - o + .4], [b + 1, w - o + .4]], i ? -3.4 : -2.4); h.seam([[a - 5.4, v - o + 1.6], [a - 5.8, v + o - 1]]) }
    for (const [a, v, b, w] of F) s.line([[b - .6, w + .2], [b - 4, w + 1.4]].map(to), [2.4, 1], M.claw, {lift: .6})
    // the thumb goes the other way: up from the ball of the hand and over the first finger, right under the guard
    h.plane([[-1, -4.6], [3, -9.6], [8, -13.4], [14, -14.4], [19.6, -13], [19.6, -10], [14, -9.6], [9.6, -8], [7, -5]], 3.4); h.seam([[8.6, -7], [13, -8.8], [20, -9.2]]); glint([[3.4, -9.8], [8, -13], [14, -13.8], [18.6, -12.6]], -2.4); h.seam([[11.6, -13], [12.4, -10]])
    s.line([[19.4, -11.4], [23.6, -10]].map(to), [2.6, 1], M.claw, {lift: .8})
  }, {gap: 2}) }
  if (view === "back") { const h = hand(s, x, y, false, roll); return solid(s, 1, () => {
    h.finger([[8, -6], [13, -9.6], [17.6, -13], [21.6, -17]], 5)
    h.plane([[-4.4, 3], [-5, -2], [-8.4, -7.6], [-10.6, -13], [-10.6, -20.6], [-6, -23.4], [0, -24], [6, -23.4], [11, -21], [11, -12], [9, -5.4], [5, -.6], [4.4, 3]])
    h.plane([[-8, -10], [-4, -13], [3, -14], [8, -11.4], [6, -6.4], [0, -4], [-5, -6]], 1.4); h.plane([[-4.4, 3], [-5, -2], [-1, -3], [4, -3.4], [9, -5.4], [5, -.6], [4.4, 3]], -1.4)
    for (const [u, v, t] of [[8.4, -15.4, -23.6], [2.8, -16.6, -25], [-2.8, -16.2, -24.6], [-8.2, -13.8, -21.6]]) { h.plane([[u - 2.2, v], [u + 2.2, v], [u + 2.2, t + 1.4], [u - 2.2, t + 1.4]], 3.6); h.plane([[u - 2.4, t + 2.4], [u - 1.6, t], [u + 1.6, t], [u + 2.4, t + 2.4]], 4); h.plane([[u - 2.4, v + 1.6], [u - 1.2, v - .6], [u + 1.2, v - .6], [u + 2.4, v + 1.6]], 4) }
    for (const [a, b, c] of [[5.6, -14.6, -23.6], [0, -15.4, -24.4], [-5.6, -14, -23]]) h.seam([[a, b], [a, c]]); for (const [u, v, t] of [[8.4, -15.4, -23.6], [2.8, -16.6, -25], [-2.8, -16.2, -24.6], [-8.2, -13.8, -21.6]]) glint([[u + 1.8, v + .6], [u + 1.8, t + 2]], u > 8 ? -2.6 : -3.4); for (const [a, b] of [[-5, -3], [0, .2], [5, 3]]) h.seam([[a, -11.6], [b, -6]])
  }, {gap: 2}) }
  // long: everything from the middle of the fist. The edge and the four middle joints are on the side of y minus, his arm comes from behind on the side of y plus
  const h = hand(s, X, Y, false, -aim)
  solid(s, 1, () => {
    const F = [[[6, 3.6], [11, -2.6], [11.6, -8.4]], [[.8, 2.4], [5.4, -4.4], [5.4, -10.8]], [[-4.6, .4], [-.4, -5.8], [-1, -11.4]], [[-9.8, -1.2], [-6.2, -6.6], [-7, -10.6]]]          // knuckle, middle of the finger, its middle joint; there it bends under the grip
    h.plane([[-26, 14], [-25, 4], [-18, -1.4], [-12, -4], [-7, -2.4], [-1, -.4], [4, 1.4], [8, 4], [6, 8], [-1, 11.4], [-10, 13.4], [-18, 14]], .4)
    h.plane([[-20, 10.6], [-17, 4], [-10, 1], [-3, 3.4], [2.6, 6], [-2, 8.8], [-10, 10.8]], 2); h.plane([[-26, 14], [-25, 4], [-20, 1.6], [-21, 8], [-20, 13.6]], -1.4)
    for (const [i, [a, b, c]] of F.entries()) { const w = i === 3 ? 2.1 : 2.5, d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d * w, ny = (b[0] - a[0]) / d * w; h.plane([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [c[0] + w, c[1] + 1], [c[0] + w - 1.2, c[1] - 1.4], [c[0] - w + 1.2, c[1] - 1.4], [c[0] - w, c[1] + 1], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], 3.6) }
    for (const [a, b, c] of F) { h.knuckle(...a); h.knuckle(c[0], c[1] + .6) }
    for (const [i, [a, b, c]] of F.entries()) if (i < 3) { const [d, e, f] = F[i + 1]; h.seam([[(a[0] + d[0]) / 2 + .4, (a[1] + d[1]) / 2 - .6], [(b[0] + e[0]) / 2, (b[1] + e[1]) / 2], [(c[0] + f[0]) / 2, (c[1] + f[1]) / 2 - 2.4]]) }
    for (const [a, b] of [[[2, 4.6], [-9, 7.6]], [[-3.4, 3], [-13, 5.4]], [[-8.4, 1.4], [-17, 3.6]]]) h.seam([a, b])
    for (const [i, [a, b, c]] of F.entries()) glint([[a[0] - 2.4, a[1] - .4], [b[0] - 2.3, b[1]], [c[0] - 2.2, c[1] + .6]], i ? -3.4 : -3)
    h.finger([[-6, 11.4], [2, 9.8], [10, 7], [17, 3.6]], 5); glint([[-4, 8.8], [3, 7.2], [9, 5]], -3); h.seam([[-9, 9.6], [-2, 8], [5, 5.8], [10.6, 3.8]])
  }, {gap: 2})
}
// His whole arm with it. way: which way the sleeve comes to the wrist
export function sworn({elbow, wrist, aim = 90, view = "palm", bend = 0, tail = 0, way = [wrist[0] - elbow[0], wrist[1] - elbow[1]], ...o} = {}) {
  const s = new Sheet(330, 330, 165, 210), F = fist(wrist, aim, view, bend), under = view === "palm"
  if (under) { draw(s, F, aim, o); s.lay(arm({elbow, wrist, what: "sword", way, tail}), 0, 0) } else { s.lay(arm({elbow, wrist, what: "sword", way, tail}), 0, 0); draw(s, F, aim, o) }
  holds(s, wrist, F, view, HAND[view].turn(aim) + bend, aim); s.more = {fist: F, point: point(o.kind || "wings", F, aim)}; return s
}
