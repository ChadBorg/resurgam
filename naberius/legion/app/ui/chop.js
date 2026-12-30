// What his sword does before the blow, and the blow itself: he looks at it and it rages at him, he takes it in both hands over his heads, and it comes down the middle, at us. Everything in the picture's own dots, 248 by 216, the middle is 124
// Looked up before the first stroke: reference/sword/LEARNED.md, "Fury in a fist, the look at the blade, and the chop from above"
import {MAT as M, Sheet, smooth, grain} from "./paint.js"
import {limb, baked} from "./victim.js"
import {done, cries, burst, flesh, drop, wet} from "./torn.js"
import {quarter} from "./naberius.js"
import {blade, profile, facing, edge, grip} from "./rage.js"
export const MID = 124
const {max, min, hypot, atan2, floor, round, sin, PI} = Math
export function sleeves(view) { if (BLOWS[view]) { const s = back(new Sheet(276, 216, 28, 0), BLOWS[view]); for (const l of [...BLOWS[view].arms].reverse()) limb(l).sleeve(s); if (BLOWS[view].way) nape(s, BLOWS[view]); return s } const s = new Sheet(248, 216, 0, 0); for (const l of ARMS[view]) limb(l).sleeve(s); return s }
const UP = {root: [187, -8], tip: [217, -62]}, ARMS = {
  look: [{S: [83, 90], E: [104, 138], F: [58, 125], z: 1.3, aim: 90, kind: "folds"}],
  up: [{S: [119, 99], E: [134, 60], F: [179, 38], z: 1, aim: 110, bend: 20, view: "grips", kind: "reach", tall: 70, lamp: .8}, {S: [198, 117], E: [212, 78], F: [174, 50], z: 1, aim: 110, bend: 20, view: "grips", kind: "reach", left: false, tall: 70, lamp: .5}],
  down: [{S: [82, 96], E: [68, 134], F: [124, 131], z: 1.5, aim: 90, bend: 14, view: "grips", lamp: .4, kind: "folds"}, {S: [166, 96], E: [182, 138], F: [125, 147], z: 1.45, aim: 90, bend: 14, view: "grips", lamp: .1, kind: "folds", left: false}],
  through: [{S: [88, 126], E: [72, 166], F: [102, 190], z: 1.2, aim: 90, bend: 26, view: "grips", kind: "folds"}, {S: [160, 126], E: [176, 164], F: [147, 188], z: 1.2, aim: 90, bend: 26, view: "grips", kind: "folds", left: false}]}
// The blow: he stands at the side, bent into it, both arms stretched, and the sword comes at us with its edge first. Its point is low and nearest to us, so it's largest there. strike: two thirds down. through: it has gone through the lower edge of the picture, and he hangs over it with all his weight.
// at: places in the picture's dots. near: how much nearer than usual he stands himself; own() takes a place of the picture back into his measure. dy: how much lower his back is than in the first one
const own = ({near: n}, x, y) => [(x - 124 - n.x) / n.z + 124, (y - 190 - n.y) / n.z + 190], blow = b => { const o = (x, y) => own(b, x, y), [lower, upper] = b.at.fists, [x, y] = b.back, {aim = -138, to = [29, -33]} = b
  b.arms = [{S: o(196 + x, 60 + y), E: o(lower[0] + to[0], lower[1] + to[1]), F: o(...lower), z: 1.5, aim, view: "clasps", lamp: 1.8, kind: "comes"}, {S: o(208 + x, 50 + y), E: o(upper[0] + to[0] - 2, upper[1] + to[1] + 2), F: o(...upper), z: 1.4, aim, view: "clasps", lamp: 1.3, kind: "comes"}]; return b }          // aim: the fists lie askew over the grip, as on an axe, and so his forearms and the blade are nearly one line
export const BLOWS = {
  strike: blow({near: {z: 1.125, x: 98, y: 8}, back: [4, 0], aim: -150, to: [40, -21], at: {root: [132, 160], face: [133, 148], tip: [124, 215], fists: [[139, 98], [145, 82]]}, way: [[116, 60], [108, 86], [103, 114], [103, 142], [109, 170], [122, 196]]}),
  through: blow({near: {z: 1.1875, x: 94, y: 58}, back: [2, 56], beaten: 169, head: [199, 112], floor: 206, at: {root: [127, 166], face: [120, 143], tip: [122, 238], fists: [[139, 101], [146, 85]]}})}
const arc = (x, y, a, b, n = 10) => Array.from({length: n}, (_, i) => [x + a * Math.cos(i / n * 2 * Math.PI), y + b * Math.sin(i / n * 2 * Math.PI)])
// Its face from the front: it screams at us. Upright here; in the blow it hangs upside down, for the blade comes out of its crown and points down
function roars(s, x, y, k, deg, broken = 0) {          // broken: the jaw hangs from one side only, one eye has shut, the other is dull
  const w = broken * .34, J = broken ? p => p.map(([a, b]) => { const u = a - 15, v = b - 4; return [15 + u * Math.cos(w) + v * sin(w), 4 - u * sin(w) + v * Math.cos(w)] }) : p => p, F = M.mane, S = M.snout, two = f => { f(-1); f(1) }, X = (p, d) => p.map(([a, b]) => [a * d, b]), all = p => [...X(p, 1), ...X(p, -1).reverse()]; s.turn(0, 0, deg, k, x, y)
  two(d => { s.group(() => s.poly(X([[12, -20], [18, -34], [27, -46], [37, -53], [35, -43], [37, -36], [29, -24], [20, -10]], d), F, {puff: 5, lift: -.6}), M.dark, -1); s.poly(X([[18, -20], [23, -32], [33, -46], [30, -32], [22, -16]], d), M.throat, {flat: true, lift: -4}) })          // its ears, thrown out to both sides
  s.group(() => s.poly(smooth(all([[0, -26], [12, -25], [22, -17], [26, -4], [24, 10], [20, 24], [16, 36], [8, 44], [0, 46]]), 5), F, {puff: 18, lift: 0}), M.dark, -1)
  if (broken) { s.poly([[-17, 0], [15, 2], [17, 12], [6, 20], [-8, 16], [-20, 10]], M.throat, {flat: true, lift: -1.6}); s.poly([[-9, 6], [12, 6], [8, 16], [-4, 14]], M.dark, {flat: true}) }
  s.group(() => s.poly(J(smooth(all([[0, 44], [8, 42], [15, 34], [18, 20], [17, 6], [0, 2]]), 5)), S, {puff: 4, lift: -1}), M.dark, -1); s.poly(J(smooth(all([[0, 37], [7, 35], [12, 28], [14.6, 16], [14, 6], [0, 4]]), 5)), M.dark, {flat: true})          // the jaw hangs open to the hinge, behind it black
  if (!broken) s.poly(J(smooth(all([[0, 35], [6, 33], [9, 26], [7, 19], [3, 17], [0, 20]]), 5)), M.throat, {flat: true, lift: 1.4}); s.line(J([[0, 33], [0, 22]]), 1, M.throat, {flat: true, lift: -2})
  if (broken) for (const [p, w] of [[[[-15, 2], [-19, 10], [-20, 18]], [4, 1.4, 3]], [[[-10, 4], [-12, 13], [-14, 22]], [3, 1, 3]]]) s.line(p, w, M.gore, {flat: true, lift: 1})          // what still holds it
  s.group(() => s.poly(all([[0, -13], [5, -12], [10, -4], [16, 2], [17, 8], [10, 9], [5, 6], [0, 8]]), S, {puff: 6, lift: .4}), M.dark, -1); s.group(() => s.poly(all([[0, -13], [4, -10], [7, -3], [6, 2], [2, 3], [0, 2]]), M.nose, {puff: 3, lift: 1.4}), M.dark, -1); two(d => { s.poly(arc(3 * d, -1, 1.4, 1.8), M.dark, {flat: true}); for (const l of [[[7, -10], [11, -6], [15, 0]], [[9, -12], [14, -8], [19, 0]]]) s.line(X(l, d), 1.2, S, {lift: -4}) })          // nose pushed up, folds beside it
  if (!broken) two(d => { s.poly(X([[6, -10], [12, -15], [21, -17], [22, -11], [16, -6], [9, -6]], d), M.dark, {flat: true}); s.poly(X([[8, -9.4], [13, -12.6], [19.6, -14.4], [19, -10.6], [14, -7.6], [9.6, -7.4]], d), M.eye, {flat: true, lift: 1}); s.line(X([[14.4, -13], [13.6, -8]], d), 1.6, M.ink, {flat: true, lift: -3}); s.dot(...X([[16.6, -12.4]], d)[0], M.white, 1, 1, 4); s.group(() => s.line(X([[4, -10], [11, -18], [23, -21]], d), [4, 5, 3], F, {lift: 1.6}), M.dark, -1) })
  else { two(d => { s.poly(X([[4, -7], [10, -15], [22, -18], [26, -13], [23, -5], [14, -1.6], [7, -3]], d), M.dark, {flat: true}); s.group(() => s.line(X([[4, -10], [11, -18], [23, -21]], d), [4, 5, 3], F, {lift: 1.6}), M.dark, -1) }); s.poly(smooth(X([[7, -7], [11, -12], [18, -15], [23, -13], [21, -7], [14, -4.4]], 1), 4), M.eye, {flat: true, lift: -1}); s.line(X([[15.6, -13], [15, -6]], 1), 2, M.ink, {flat: true, lift: -3}); s.poly(X([[6, -9], [11, -15], [19, -18], [24, -14], [16, -12], [10, -9]], 1), F, {flat: true, lift: 1.4}); s.line(X([[7, -7], [13, -8.6], [21, -13]], -1), 2, F, {lift: 2}) }
  for (const [a, b, l, w] of [[10, 6, 13, 4], [5.4, 6, 5, 2.2], [14, 7, 5, 2.2]]) two(d => s.line([[a * d, b], [(a - .4) * d, b + l * .5], [(a - 1) * d, b + l]], [w, w * .7, 1], M.claw, {lift: 3})); for (const [a, b, l, w] of [[8.6, 35, 11, 3.6], [4, 37, 5, 2], [12, 31, 5, 2]]) two(d => { if (!broken || d > 0 && a !== 4) s.line(J([[a * d, b], [(a + .6) * d, b - l]]), [w, 1], M.claw, {lift: 2}) })
  if (broken) { const T = smooth([[-13, 24], [-5, 25], [-5, 14], [-8, 6], [-10, -1], [-14, -5], [-19, -3], [-20, 4], [-17, 12], [-15, 18]], 5); s.group(() => s.poly(T, M.throat, {puff: 4, lift: 2}), M.dark, -1); s.line([[-9, 22], [-10, 10], [-15, 0]], 1, M.throat, {lift: -2}); s.line([[-12, 18], [-13, 9], [-17, 2]], 1, M.throat, {lift: 5}) }          // its tongue has fallen out over its snout
  s.line([[9, 18], [8.4, 22], [9.4, 25]], broken ? .01 : 1, M.white, {flat: true, lift: -2.4}); s.straight()
}
// Its blade seen edge first, slim, all of it on the way towards us: the edge is a line of light down the middle, both flats fall away from it, on both sides stand the ribs that have become hooks, longer the nearer they are to us, two of them broken off. The sting is the last and the largest
function thorns(s, a, b, k0 = 4, k1 = 8, grows = 1.13) {          // grows: how much longer each piece looks than the one before it, below 1 it goes away from us
  const L = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], q = (u, v) => [a[0] + d[0] * u - d[1] * v, a[1] + d[1] * u + d[0] * v], n = 8, base = L * .66, part = Array.from({length: n}, (_, i) => grows ** i), sum = part.reduce((p, c) => p + c, 0), U = [0], w = u => k0 + (k1 - k0) * min(1, u / base) ** 1.3; for (const p of part) U.push(U.at(-1) + p * base / sum)
  // Few hooks, each on a foot as broad as its piece of bone, no two alike, never two at the same height: [which piece, which side, how long, 1: broken off, 2: something of the picture still hangs on it]
  const slant = [0, 1.2, -1, 1.5, -.7, 1.3, -1.6, .9, -1.3], meat = []
  for (const [i, v, long, is] of [[.2, 1, .5, 1], [1.4, -1, .9, 0], [3, 1, 1.25, 2], [4.2, -1, .5, 1], [5.4, -1, 1.5, 2], [6.8, 1, .45, 1]]) { const m = floor(i), t = U[m + 1] - U[m], c = U[m] + t * (.5 + i - m), W = w(c), l = W * 1.7 * long, z = t * .82, P = p => p.map(([u, k]) => q(c + u * z, v * (W * .6 + k * (l + W * .4))))
    s.group(() => s.poly(is === 1 ? P([[-1.1, 0], [-.5, .5], [-.3, .9], [0, .6], [.25, 1], [.6, .5], [1, 0]]) : P([[-1.2, 0], [-.7, .36], [0, .68], [.9, .9], [2.1, 1], [1.7, .7], [1.4, .4], [1.3, 0]]), M.pelt, {flat: true, lift: v < 0 ? 2.2 : 1}), M.batRim, v < 0 ? .4 : -1)
    if (is === 1) { s.poly(P([[-.4, .7], [0, .5], [.4, .8], [.1, .95]]), M.gore, {flat: true, lift: 1}); s.dot(...P([[-.1, 1]])[0], M.claw, 2) } else s.line(P([[-.7, .3], [0, .62], [.9, .86], [1.9, 1]]), [1, 1.6, 1.6, 1], v < 0 ? M.white : M.claw, {flat: true, lift: v < 0 ? 1.6 : -1})
    if (is === 2) meat.push([...P([[.9, .74]])[0], v, W]) }
  const S = L - base, tip = v => [q(base, v * k1), q(base + S * .1, v * k1 * 1.24), q(base + S * .42, v * k1 * .92), q(base + S * .74, v * k1 * .46), q(L, 0)], side = v => [...U.map(u => q(u, v * w(u))), ...tip(v)]
  s.group(() => s.poly([...side(-1), ...side(1).reverse()], M.pelt, {flat: true, lift: .2}), M.batRim, .4); s.poly([...side(1), q(L, 0), q(0, 0)], M.pelt, {flat: true, lift: -2.6}); s.poly([...side(-1).map(([x, y], i) => i > n ? [x, y] : q(U[i], -w(U[i]) * .5)), q(L, 0), q(0, 0)], M.claw, {flat: true, lift: -1.4})
  s.line([...U.map(u => q(u, 0)), q(base + S * .5, 0), q(L, 0)], [...U.map(u => 1 + 1.4 * u / base), 2.6, 1], M.white, {flat: true, lift: 3.4})
  for (let i = 1; i <= n; i++) { const u = U[i], W = w(u), z = slant[i] * (.7 + u / base), p = (e, v) => q(u + z * v + e, v * (W + .8)), g = .5 + .5 * u / base; s.poly([p(-g, -1), p(g, -1), p(g * .8, 0), p(g, 1), p(-g, 1), p(-g * .8, 0)], M.gore, {flat: true, lift: 1}); s.line([p(0, -.7), p(0, 0), p(0, .7)], max(1, g * .9), M.dark, {flat: true}) }
  for (const [x, y, v, W] of meat) { const h = W * 1.2; s.group(() => s.poly([[x - 1.6, y - 2.4], [x + 1.6, y - 2.6], [x + 2.6, y + h * .3], [x + 1.4 + v, y + h * .7], [x + 2.2 + v, y + h * 1.2], [x + .8, y + h * 1.7], [x + .2, y + h], [x - 1 - v, y + h * 1.3], [x - 2.4, y + h * .5]], M.gore, {flat: true, lift: -2.6}), M.dark, -1); s.line([[x - 1.6, y - 2], [x - 2, y + h * .5], [x - 1 - v, y + h * 1.1]], 1, M.snout, {flat: true, lift: 1}); s.dot(x + 1, y + h * .4, M.gore, 1, 1, 3) }          // a shred of skin and meat, run through
}
// The way it came: what the blade has torn out hangs behind it in the air. Thick at the blade, a ragged ribbon with holes in it further back, then only drops
function trail(s, way, w) {
  const v = new Sheet(s.w, s.h, s.ox, s.oy), p = smooth(way, 9, false), n = p.length - 1, out = (i, e) => { const [x, y] = p[i], [a, b] = p[max(0, i - 1)], [c, d] = p[min(n, i + 1)], l = hypot(c - a, d - b) || 1; return [x - e * (d - b) / l, y + e * (c - a) / l] }, side = (k, e) => Array.from({length: n + 1}, (_, i) => out(i, k * w * (i / n) ** 1.2 * (.2 + 1.1 * grain(floor(i / 1.7), e)))), at = floor(n * .3)
  v.poly([...side(1, 3).slice(at), ...side(-1, 8).slice(at).reverse()], M.gore, {flat: true, lift: -1.4}); for (const [a, b, e, k] of [[.42, .7, .25, 2.4], [.66, .97, -.3, 2.6], [.8, 1, .4, 1.6]]) v.line(p.slice(floor(a * n), floor(b * n)).map((_, i) => out(floor(a * n) + i, e * w * (a + i / n))), 1, M.gore, {flat: true, lift: k * .7}); for (const [t, e, r] of [[.5, -.1, 1.2], [.62, .2, 1.6], [.76, -.2, 1.4]]) { const [x, y] = out(floor(t * n), e * w); v.poly(arc(x, y, r, r * 1.8), M.dark, {flat: true}) }
  for (const [t, e, r] of [[.02, .3, .8], [.09, -.5, 1.3], [.16, .4, 1.9], [.24, -.3, 1.5], [.27, 1, .7], [.36, 1.3, 1.2], [.5, -1.3, 1], [.58, 1.5, 1.7], [.74, 1.4, .9], [.86, 1.5, 1.4]]) { const [x, y] = out(floor(t * n), e * w * .8), [a, b] = p[floor(t * n)], [c, d] = p[min(n, floor(t * n) + 2)]; drop(v, x, y, r, a - c, b - d) }
  s.lay(wet(v), 0, 0)
}
// The teeth it has lost: they're still in the air
function flying(s, x, y, k) { for (const [a, b, d, l, w] of [[0, 4, 200, 6, 3], [-8, -6, 240, 5, 2.4], [4, -14, 280, 6, 3], [-12, 10, 160, 4, 2], [-4, 18, 130, 5, 2.4]]) { const u = Math.cos(d * PI / 180) * k, v = sin(d * PI / 180) * k, p = x + a * k, q = y + b * k; s.group(() => s.line([[p, q], [p + u * l * .6, q + v * l * .6], [p + u * l, q + v * l]], [w * k, w * k * .7, 1], M.claw, {lift: 2}), M.dark, -1); s.line([[p - u * 2, q - v * 2], [p, q]], 1, M.gore, {flat: true, lift: 1}) } }
// Where it's stuck: the stone has burst round it, its plates stand up on both sides, black between them, and what ran down the blade gathers in the cracks
function stuck(s, B) {
  const P = p => p.map(([x, y]) => own(B, x + 122, y + B.floor)), v = new Sheet(s.w, s.h, s.ox, s.oy)
  for (const p of [[[-6, 0], [-16, 3], [-26, 2], [-41, 6], [-27, 4.6], [-15, 6]], [[6, 0], [17, 3], [27, 1], [44, 5], [28, 4], [16, 5.4]], [[-8, 2], [-14, 6], [-13, 10], [-9, 7], [-4, 4]], [[3, 3], [9, 7], [18, 9], [10, 9.4], [2, 5]]]) s.poly(P(p), M.dark, {flat: true})
  v.poly(P([[-15, 2], [-9, -.6], [8, -.6], [13, 1], [20, 2.4], [14, 4], [17, 6], [7, 5.4], [2, 8], [-3, 5.4], [-12, 5.6], [-9, 3.6]]), M.gore, {flat: true, lift: -1}); v.line(P([[-8, 2.4], [-2, 3.4], [5, 2.6]]), 1, M.gore, {flat: true, lift: 2.6}); s.lay(wet(v), 0, 0)
  for (const [p, l] of [[[[-8, 2], [-11, -5], [-18, -8], [-21, -1], [-15, 3]], .6], [[[8, 2], [10, -4], [17, -7], [21, 0], [14, 3]], -.6], [[[-5, 3.4], [-7, -1], [-12, 1], [-10, 4.6]], 1.6]]) s.group(() => { s.poly(P(p), M.rock, {puff: 2, lift: l}); s.line(P(p.slice(1, 3)), 1, M.rock, {lift: 4 + l}) }, M.dark, -1)
}
// The cuff of his sleeve: round, wider at its open end, a fold turned back, gold along both hems. at: where the hand comes out, from: the way back to his elbow
function cuff(s, [x, y], [dx, dy], r) {
  const l = hypot(dx, dy), d = [dx / l, dy / l], q = (u, v) => [x + d[0] * u - d[1] * v, y + d[1] * u + d[0] * v], bow = (u, w, h) => Array.from({length: 11}, (_, i) => { const a = (i / 10 - .5) * PI; return q(u - h * Math.cos(a), w * sin(a)) })
  s.group(() => s.poly([...bow(0, r, r * .42), q(r * .7, r * .86), q(r * 1.1, r * .8), q(r * 1.1, -r * .8), q(r * .7, -r * .86)], M.coat, {puff: 7, lift: .2}), M.rim, -1)
  for (const [v, w] of [[-.42, 2], [.12, 2.4], [.56, 1.6]]) s.line([q(r * .06 - r * .3 * Math.cos(v * 1.4), r * v), q(r * .6, r * v * .9), q(r * 1.05, r * v * .8)], [1, w, 1], M.coat, {flat: true, lift: -2.4})
  s.line(bow(0, r, r * .42), 2, M.gold, {flat: true, lift: .8}); s.line(bow(r * .36, r * .95, r * .42), 1, M.gold, {flat: true, lift: -2.4})
}
function strike(cuts, B) {
  const s = new Sheet(276, 216, 28, 0), h = new Sheet(276, 216, 28, 0), o = new Sheet(276, 216, 28, 0), b = new Sheet(276, 216, 28, 0), c = 1 / B.near.z, AT = B.at, [fx, fy] = own(B, ...AT.face), lean = atan2(AT.root[0] - AT.tip[0], AT.tip[1] - AT.root[1]) * 180 / PI
  for (const l of [...B.arms].reverse()) { const o = limb(l), [x, y] = o.wrist; if (B.head) { const t = new Sheet(276, 216, 28, 0), [X, Y] = own(B, B.head[0] - 36, B.head[1] - 56); o.hand(t); for (let q = 0; q < Y * t.z; q++) t.data.fill(0, (q * t.w + round(X * t.z + t.ox)) * 4, (q + 1) * t.w * 4); s.lay(t, 0, 0) } else o.hand(s); if (!B.head || l === B.arms[0]) cuff(s, [x, y], [l.E[0] - x, l.E[1] - y], 7.6 * l.z) }
  if (B.head) s.lay(quarter({tip: -46, lid: .3, wind: .9, jaw: .25}), ...own(B, ...B.head).map(round))
  if (cuts && B.way) trail(s, B.way.map(p => own(B, ...p)), 6.4 * c); if (!B.beaten) grip(s, own(B, AT.fists[0][0] - 1, AT.fists[0][1] + 8), own(B, ...AT.face), 5)
  if (cuts) { thorns(b, own(B, ...AT.root), own(B, ...AT.tip), 4 * c, 8 * c); baked(b, [-.3, -.4, .85], {low: 1, high: 6}); if (cuts === 2) for (let i = 0; i < b.data.length; i += 4) if (b.data[i]) { b.data[i] = M.white; b.data[i + 1] = b.data[i + 2] = 128; b.data[i + 3] = 255 } if (B.floor) { const y = round(own(B, 0, B.floor)[1] * b.z + b.oy); b.data.fill(0, y * b.w * 4) } s.lay(b, 0, 0); if (B.floor) stuck(s, B) }
  if (B.beaten) { cries(h, fx, fy, B.beaten, .66 * c, {ears: 0, bulge: 3, dull: 1, spit: 0, wide: 1.2, slack: 6}); flying(h, ...own(B, 96, 128), c); baked(h, [-.5, -.5, .75], {low: 1, high: 5.4}) } else { roars(h, fx, fy, .55 * c, 180 + lean); baked(h, [-.3, -.5, .8], {low: 1.7, high: 6.6}) } s.lay(h, 0, 0)
  { const [x, y] = own(B, AT.root[0], AT.root[1] - 1); o.turn(0, 0, 180 + lean, (B.beaten ? .7 : .5) * c, x, y); burst(o, 0, 0, 0); flesh(o, 0, 0, 1, .3, .8, 0); o.straight(); baked(o, [-.3, -.5, .8], {low: .6, high: 5}); s.lay(o, 0, 0) }
  return s
}
// Whoever bends that far shows us his back above his heads: round, the coat stretched tight over it, a hollow down its middle
const back = (s, B) => { const P = p => p.map(([x, y]) => own(B, x + B.back[0], y + B.back[1])), fold = (p, w, side = 1) => { const m = smooth(P(p), 5, false); s.line(m, [1, w, w * .8, 1], M.coat, {flat: true, lift: -3}); s.line(m.map(([x, y]) => [x + side * w * .7, y - .4]), 1, M.coat, {flat: true, lift: 1.6}) }
  s.group(() => { s.poly([...smooth(P([[158, 80], [161, 60], [170, 40], [184, 25], [200, 17], [214, 17], [229, 27], [240, 44], [247, 66]]), 5, false), ...P([[252, 60], [249, 78], [254, 84], [246, 92], [247, 103], [236, 104], [200, 92], [172, 92]])], M.coat, {puff: 9, lift: -.9}) }, M.rim, 0)
  for (const [p, w, d] of [[[[207, 18], [212, 34], [214, 52], [211, 70]], 3, 1], [[[221, 22], [228, 38], [230, 58], [226, 82]], 2.4, 1], [[[190, 23], [186, 34], [178, 44]], 2, -1], [[[236, 40], [241, 58], [240, 80]], 1.8, 1], [[[200, 19], [200, 30], [196, 40]], 1.4, -1]]) fold(p, w, d); return s }
// The neck of the head that reaches out over his hands: a thick rope of fur from between his shoulders to behind its ears
const nape = (s, B) => { const P = p => p.map(([x, y]) => own(B, x, y)); s.group(() => { s.poly(P([[148, 40], [151, 28], [160, 18], [173, 14], [186, 18], [199, 30], [205, 46], [198, 58], [180, 60], [162, 54]]), M.mane, {puff: 8, lift: -.4}); for (const [a, b, c] of [[[162, 20], [163, 10], [170, 17]], [[176, 17], [178, 8], [184, 19]]]) s.poly(P([a, b, c]), M.mane, {flat: true, lift: 0}) }, M.rim, 0); for (const [p, l] of [[[[170, 28], [182, 34], [194, 48]], 2], [[[166, 38], [178, 46], [188, 60]], -2.4], [[[174, 24], [188, 30], [200, 44]], -2], [[[168, 46], [180, 56], [190, 70]], 1.6]]) s.line(smooth(P(p), 5, false), [1, 2.4, 2, 1], M.mane, {flat: true, lift: l}) }
// Up over his heads with it, as far back as it goes: the whole sword leans away from us, its face between his fists and the sky
function raises(cuts) {
  const [x, y] = UP.root, [u, w] = UP.tip, l = hypot(u - x, w - y), d = [(x - u) / l, (y - w) / l], lean = atan2(u - x, y - w) * 180 / PI, on = v => [x + d[0] * v, y + d[1] * v], room = () => new Sheet(300, 316, 14, 100), s = room(), b = room(), h = room(), o = room(), v = room()
  if (cuts) { done(b, UP.root, [x - d[0] * (l - 20), y - d[1] * (l - 20)], 9.6, 8, {w1: 3.8, first: 8, point: 20, less: .9}); baked(b, [.45, -.6, .65], {low: .8, high: 6}); s.lay(b, 0, 0) }
  grip(s, on(30), on(66), 6); roars(h, ...on(15), .52, lean); baked(h, [-.3, -.5, .8], {low: .8, high: 6}); s.lay(h, 0, 0); o.turn(0, 0, lean, .44, ...UP.root); burst(o, 0, 0, 0); flesh(o, 0, 0, 1, .3, .8, 0); o.straight(); baked(o, [-.3, -.5, .8], {low: .6, high: 5}); s.lay(o, 0, 0)
  { const o = p => p.map(([x, y]) => own({near: {z: .8125, x: 38, y: 14}}, x, y)); s.poly(o([[157, 118], [166, 117], [175, 122], [175, 133], [166, 136], [156, 135]]), M.coat, {flat: true, lift: -1.2}); s.poly(o([[163, 118], [167, 118], [165, 127], [160, 135], [157, 135]]), M.coat, {flat: true, lift: .4}); s.line(o([[172, 120], [171, 127], [173, 135]]), 1.4, M.coat, {flat: true, lift: -3}) }          // the corner of his collar would stick out there like a third hand
  for (const l of [...ARMS.up].reverse()) limb(l).hand(s)
  return s
}
// It's done. The sword hangs from his fist, the point on the stone, and what's in it has gone quiet: its mouth still open, its eye half shut
function lowers(cuts) {
  const s = new Sheet(276, 216, 28, 0), b = new Sheet(276, 216, 28, 0), h = new Sheet(276, 216, 28, 0), o = new Sheet(276, 216, 28, 0), F = [80, 128], a = [70, 160], e = [60, 194], deg = 180 + atan2(a[0] - e[0], e[1] - a[1]) * 180 / PI
  if (cuts) { done(b, a, e, 9, 8, {w1: 3.4, first: 8, point: 20, less: .92}); baked(b, [-.45, -.5, .7], {low: .6, high: 6}); s.lay(b, 0, 0) }
  cries(h, F[0] - 4, F[1] + 18, deg - 6, .46, {ears: 0, bulge: 3, wide: .55}); baked(h, [-.3, -.5, .8], {low: .7, high: 5}); s.lay(h, 0, 0); o.turn(0, 0, deg, .6, ...a); burst(o, 0, 0, 0); flesh(o, 0, 0, 1, .3, .8, 0); o.straight(); baked(o, [-.3, -.5, .8], {low: .5, high: 5}); s.lay(o, 0, 0)
  for (const l of ARMS.lowers) limb(l).hand(s); return s
}
ARMS.lowers = [{S: [83, 90], E: [76, 114], F: [80, 128], z: 1.1, aim: -72, view: "palm", kind: "hangs", lamp: .6}]
export function chop({view = "look", blade: cuts = 1} = {}) {
  if (BLOWS[view]) return strike(cuts, BLOWS[view]); if (view === "up") return raises(cuts); if (view === "lowers") return lowers(cuts)
  const s = new Sheet(248, 216, 0, 0), hands = () => { for (const l of [...ARMS[view]].reverse()) limb(l).hand(s) }
  if (view === "look") { grip(s, [58, 106], [58, 148]); blade(s, {root: [57, 95], dir: -24, parts: [[21, 0], [18, 30], [17, -32], [32, 62]]}); profile(s, [56, 97], {k: 1.05, tip: -16}) }
  if (view === "down") grip(s, [124, 118], [124, 162], 7)
  hands(); if (!cuts) return s
  const o = new Sheet(248, 216, 0, 0); if (view === "down") { edge(o, [124, 106]); facing(o, [124, 104], {k: .7, open: .8}) }
  if (cuts === 2) for (let i = 0; i < o.data.length; i += 4) if (o.data[i]) { o.data[i] = M.white; o.data[i + 1] = o.data[i + 2] = 128; o.data[i + 3] = 255 }          // 2: only its shape, all white, to know which dots are its own
  return s.lay(o, 0, 0)
}
