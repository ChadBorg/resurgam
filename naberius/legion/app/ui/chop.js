// What his sword does before the blow, and the blow itself: he looks at it and it rages at him, he takes it in both hands over his heads, and it comes down the middle, at us. Everything in the picture's own dots, 248 by 216, the middle is 124
// Looked up before the first stroke: reference/sword/LEARNED.md, "Fury in a fist, the look at the blade, and the chop from above"
import {MAT as M, Sheet, smooth, grain} from "./paint.js"
import {limb, baked} from "./victim.js"
import {done, cries, burst, flesh, drop, wet} from "./torn.js"
import {blade, profile, facing, edge, grip} from "./rage.js"
export const MID = 124
const {max, min, hypot, atan2, floor, sin, PI} = Math
export function sleeves(view) { if (BLOWS[view]) { const s = back(new Sheet(276, 216, 28, 0), BLOWS[view]); for (const l of [...BLOWS[view].arms].reverse()) limb(l).sleeve(s); return s } const s = new Sheet(248, 216, 0, 0); for (const l of ARMS[view]) limb(l).sleeve(s); return s }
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
  strike: blow({near: {z: 1.125, x: 98, y: 8}, back: [4, 0], aim: -150, to: [40, -21], at: {root: [133, 153], face: [134, 140], tip: [124, 215], fists: [[139, 101], [145, 85]]}, way: [[116, 60], [108, 86], [103, 114], [103, 142], [109, 170], [122, 196]]}),
  through: blow({near: {z: 1.1875, x: 94, y: 58}, back: [2, 56], beaten: 186, head: [174, 84, .92, 14], at: {root: [127, 153], face: [127, 136], tip: [122, 238], fists: [[139, 108], [146, 92]]}})}
const arc = (x, y, a, b, n = 10) => Array.from({length: n}, (_, i) => [x + a * Math.cos(i / n * 2 * Math.PI), y + b * Math.sin(i / n * 2 * Math.PI)])
// Its face from the front: it screams at us. Upright here; in the blow it hangs upside down, for the blade comes out of its crown and points down
function roars(s, x, y, k, deg) {
  const F = M.mane, S = M.snout, two = f => { f(-1); f(1) }, X = (p, d) => p.map(([a, b]) => [a * d, b]), all = p => [...X(p, 1), ...X(p, -1).reverse()]; s.turn(0, 0, deg, k, x, y)
  two(d => { s.group(() => s.poly(X([[12, -20], [18, -34], [27, -46], [37, -53], [35, -43], [37, -36], [29, -24], [20, -10]], d), F, {puff: 5, lift: -.6}), M.dark, -1); s.poly(X([[18, -20], [23, -32], [33, -46], [30, -32], [22, -16]], d), M.throat, {flat: true, lift: -4}) })          // its ears, thrown out to both sides
  s.group(() => s.poly(smooth(all([[0, -26], [12, -25], [22, -17], [26, -4], [24, 10], [20, 24], [16, 36], [8, 44], [0, 46]]), 5), F, {puff: 18, lift: 0}), M.dark, -1)
  s.group(() => s.poly(smooth(all([[0, 44], [8, 42], [15, 34], [18, 20], [17, 6], [0, 2]]), 5), S, {puff: 4, lift: -1}), M.dark, -1); s.poly(smooth(all([[0, 37], [7, 35], [12, 28], [14.6, 16], [14, 6], [0, 4]]), 5), M.dark, {flat: true})          // the jaw hangs open to the hinge, behind it black
  s.poly(smooth(all([[0, 35], [6, 33], [9, 26], [7, 19], [3, 17], [0, 20]]), 5), M.throat, {flat: true, lift: 1.4}); s.line([[0, 33], [0, 22]], 1, M.throat, {flat: true, lift: -2})
  s.group(() => s.poly(all([[0, -13], [5, -12], [10, -4], [16, 2], [17, 8], [10, 9], [5, 6], [0, 8]]), S, {puff: 6, lift: .4}), M.dark, -1); s.group(() => s.poly(all([[0, -13], [4, -10], [7, -3], [6, 2], [2, 3], [0, 2]]), M.nose, {puff: 3, lift: 1.4}), M.dark, -1); two(d => { s.poly(arc(3 * d, -1, 1.4, 1.8), M.dark, {flat: true}); for (const l of [[[7, -10], [11, -6], [15, 0]], [[9, -12], [14, -8], [19, 0]]]) s.line(X(l, d), 1.2, S, {lift: -4}) })          // nose pushed up, folds beside it
  two(d => { s.poly(X([[6, -10], [12, -15], [21, -17], [22, -11], [16, -6], [9, -6]], d), M.dark, {flat: true}); s.poly(X([[8, -9.4], [13, -12.6], [19.6, -14.4], [19, -10.6], [14, -7.6], [9.6, -7.4]], d), M.eye, {flat: true, lift: 1}); s.line(X([[14.4, -13], [13.6, -8]], d), 1.6, M.ink, {flat: true, lift: -3}); s.dot(...X([[16.6, -12.4]], d)[0], M.white, 1, 1, 4); s.group(() => s.line(X([[4, -10], [11, -18], [23, -21]], d), [4, 5, 3], F, {lift: 1.6}), M.dark, -1) })
  for (const [a, b, l, w] of [[10, 6, 13, 4], [5.4, 6, 5, 2.2], [14, 7, 5, 2.2]]) two(d => s.line([[a * d, b], [(a - .4) * d, b + l * .5], [(a - 1) * d, b + l]], [w, w * .7, 1], M.claw, {lift: 3})); for (const [a, b, l, w] of [[8.6, 35, 11, 3.6], [4, 37, 5, 2], [12, 31, 5, 2]]) two(d => s.line([[a * d, b], [(a + .6) * d, b - l]], [w, 1], M.claw, {lift: 2}))
  s.line([[9, 18], [8.4, 22], [9.4, 25]], 1, M.white, {flat: true, lift: -2.4}); s.straight()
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
// Its face after the blow, from the side and upside down: it has taken all of it. Few large shapes: the round skull, the snout that points down to the left, one eye with the lid fallen half over it, and the lower jaw, torn out on one side and hanging by the other. Its teeth fly
function beaten(s, x, y, k, deg) {
  const F = M.mane, N = M.snout; s.turn(0, 0, deg, k, x, y)
  for (const [p, w] of [[[[6, 4], [10, 13], [6, 22]], [5, 2, 4]], [[[14, 3], [15, 12], [13, 24]], [3, 1.2, 3]]]) s.line(smooth(p, 5, false), [w[0], w[0], w[1], w[1], w[1], w[2], w[2]], M.gore, {flat: true, lift: 1})          // what still holds the jaw: two strings of flesh
  s.group(() => s.poly([[-3, 20], [6, 20], [15, 25], [23, 30], [21, 38], [10, 35], [0, 31]], N, {puff: 5, lift: .4}), M.dark, -1); s.group(() => s.poly([[25, 29], [35, 24], [43, 15], [50, 14], [51, 21], [44, 31], [34, 37], [26, 38], [28, 33]], N, {puff: 5, lift: .8}), M.dark, -1)          // the lower jaw: out of its hinge, and broken in the middle
  s.poly([[21, 29], [26, 26], [27, 38], [22, 39], [24, 33]], M.gore, {flat: true, lift: .6}); s.group(() => s.poly([[18, 28], [26, 23], [22, 31]], M.claw, {flat: true, lift: 2}), M.dark, -1); s.line([[3, 21], [13, 26], [20, 30]], 2, M.throat, {flat: true, lift: 1}); s.line([[29, 28], [37, 23], [43, 16]], 2, M.throat, {flat: true, lift: 1})
  for (const [a, b, c, d, w] of [[45, 16, 39, 7, 5], [34, 25, 31, 20, 3], [14, 25, 16, 20, 3], [8, 22, 9, 18, 3]]) s.group(() => s.line([[a, b], [c, d]], [w, 1], M.claw, {lift: 2.4}), M.dark, -1)
  s.group(() => s.poly(smooth([[-34, 2], [-28, -18], [-10, -28], [8, -26], [17, -14], [17, 0], [8, 10], [-2, 20], [-14, 30], [-30, 26]], 5), F, {puff: 20, lift: 1}), M.dark, -1)          // the skull, and behind it the thick of its neck
  s.group(() => s.poly([[6, -20], [16, -26], [28, -28], [38, -26], [43, -17], [40, -8], [30, -2], [18, 3], [8, 7], [2, 0]], N, {puff: 9, lift: 1.2}), M.dark, -1); s.group(() => s.poly(smooth([[36, -28], [43, -27], [47, -19], [44, -11], [39, -12], [37, -20]], 5), M.nose, {puff: 4, lift: 1.4}), M.dark, -1); s.dot(44, -18, M.dark, 3, 3)
  for (const p of [[[18, -25], [21, -16], [19, -6]], [[26, -27], [29, -17], [27, -7]]]) s.line(p, 2, N, {lift: -3})
  s.group(() => s.line([[35, -6], [37, 3], [35, 11]], [5, 3.4, 1], M.claw, {lift: 2.4}), M.dark, -1); s.line([[22, 2], [23, 8]], [3, 1], M.claw, {lift: 1}); s.poly([[26, 0], [30, -3], [31, 1], [28, 4]], M.gore, {flat: true, lift: 1})          // one fang is left, and a gap where the next one was
  for (const [a, b, u, v] of [[-26, -8, -36, -12], [-20, -20, -29, -27], [-28, 8, -39, 9], [-24, 20, -34, 26], [-6, -27, -13, -35]]) s.poly([[a - 3, b + 5], [u, v], [a + 4, b - 4]], F, {flat: true, lift: 1})          // wet tufts
  s.poly([[-9, -4], [-4, -12], [5, -14], [12, -9], [9, -2], [0, 1]], M.dark, {flat: true}); s.poly([[-4, -4.4], [2, -8], [9, -8.4], [8, -4.6], [2, -2]], M.eye, {flat: true, lift: -.6}); s.group(() => s.poly([[-13, -8], [-7, -18], [5, -21], [14, -14], [11, -8.6], [2, -9.4], [-6, -5]], F, {puff: 3, lift: .6}), M.dark, -1)
  s.poly([[9, 6], [4, 0], [-3, 1], [-9, -4], [-14, -2], [-9, 4], [-12, 9], [-4, 8], [0, 14], [4, 9]], M.gore, {flat: true, lift: .4}); s.poly([[24, 0], [20, -8], [22, -15], [26, -9], [29, -4]], M.gore, {flat: true, lift: .8})          // the corner of its mouth has torn up to its eye
  for (const [a, b, d, l, w] of [[62, 6, 40, 10, 5], [54, -8, -30, 7, 4], [72, 34, 80, 8, 4], [58, -32, 10, 7, 4], [82, 10, 130, 6, 3]]) { const u = Math.cos(d * PI / 180), v = sin(d * PI / 180); s.group(() => s.line([[a, b], [a + u * l * .6, b + v * l * .6], [a + u * l, b + v * l]], [w, w * .7, 1], M.claw, {lift: 2}), M.dark, -1); s.line([[a - u * 3, b - v * 3], [a, b]], [1, w * .8], M.gore, {flat: true, lift: 1}) }
  s.straight()
}
// His middle head when nothing is left in his arms: it hangs, its forehead towards us, the ears back, the snout short and in its own shadow. Only the eyes look up, close under the brow
function spent(s, x, y, k, deg) {
  s.turn(0, 0, deg, k, x, y); const F = M.fur, both = f => { f(p => p); f(p => p.map(([a, b]) => [-a, b])) }
  s.group(() => { s.poly([[-13, -22], [-24, -36], [-40, -45], [-50, -44], [-45, -34], [-34, -20], [-19, -10]], F, {puff: 4, lift: .6}); s.poly([[13, -24], [21, -36], [31, -42], [35, -38], [32, -26], [19, -12]], F, {puff: 4, lift: -.6}) }, M.rim, 0); s.poly([[-19, -23], [-29, -35], [-41, -41], [-45, -40.6], [-41, -34], [-32, -23], [-22, -16]], M.ear, {flat: true, lift: -1})
  s.group(() => { s.poly([[-20, -14], [-26, -4], [-21, -4], [-25, 6], [-18, 4], [-19, 12], [-11, 7], [11, 7], [18, 13], [18, 5], [25, 7], [21, -3], [27, -3], [20, -14]], M.mane, {flat: true, lift: -.6}); s.poly(smooth([[-20, -10], [-21, -22], [-14, -32], [0, -36], [14, -32], [21, -22], [20, -10], [10, -2], [-10, -2]], 5), F, {puff: 13, lift: .7}) }, M.rim, 0)
  for (const [p, l] of [[[[-3, -35], [-4, -24], [-2, -13]], -2], [[[4, -35], [5, -25], [3, -14]], -1.4], [[[-11, -32], [-13, -22], [-10, -14]], 1.6], [[[11, -31], [13, -22], [11, -14]], 1.2], [[[0, -30], [1, -22], [0, -15]], 1.8]]) s.line(p, [1, 1.8, 1], F, {flat: true, lift: l})
  s.group(() => { s.poly([[-8, -8], [8, -8], [10.4, 2], [10, 11], [5.4, 17], [-5.4, 17], [-10, 11], [-10.4, 2]], M.snout, {puff: 5, lift: .4}); s.poly([[-4.6, -10], [4.6, -10], [6, 1], [4, 7], [-4, 7], [-6, 1]], F, {puff: 3, lift: 2}) }, M.dark, -1); both(f => { s.line(f([[7, 0], [8.6, 6], [7.6, 13]]), 1, M.snout, {lift: 3}); s.line(f([[6.8, 14], [7, 22]]), [3, 1], M.bone, {lift: 1.4}) })
  s.group(() => s.poly([[-6, 5], [6, 5], [7, 9.6], [2.4, 14.4], [-2.4, 14.4], [-7, 9.6]], M.nose, {puff: 3, lift: 1.6}), M.dark, -1); s.line([[-4, 6], [2, 6]], 1, M.nose, {lift: 7}); s.dot(-4, 10, M.dark, 2, 1); s.dot(3, 10, M.dark, 2, 1); s.line([[-3, 17], [-4, 23], [-3, 28]], [2, 1.4, 2.4], M.gore, {flat: true, lift: 1})
  both(f => { s.poly(f([[4, -2], [15, -9], [18, -7], [16, -2], [9, 2], [5, 2]]), M.dark, {flat: true}); s.poly(f([[6, -1.6], [15, -7], [16.4, -5.6], [14, -2.4], [9, 0], [6.4, .4]]), M.eye, {flat: true, lift: 1}); s.poly(f([[10, -4.6], [13, -6], [12.6, -3], [10.6, -2]]), M.ink, {flat: true, lift: -2}); s.group(() => s.poly(f([[2, -5], [4, -11], [12, -16], [20, -15], [19, -9.4], [11, -6.4], [5, -2.6]]), F, {puff: 3, lift: 1.4}), M.dark, -1) }); s.straight()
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
  for (const l of [...B.arms].reverse()) { const o = limb(l), [x, y] = o.wrist; o.hand(s); if (!B.head) cuff(s, [x, y], [l.E[0] - x, l.E[1] - y], 7.6 * l.z) }
  if (B.head) { const [x, y, k, deg] = B.head; spent(s, ...own(B, x, y), k * c, deg) }
  if (cuts && B.way) trail(s, B.way.map(p => own(B, ...p)), 6.4 * c); if (!B.beaten) grip(s, own(B, AT.fists[0][0] - 1, AT.fists[0][1] + 8), own(B, ...AT.face), 5)
  if (cuts) { thorns(b, own(B, ...AT.root), own(B, ...AT.tip), 4 * c, 8 * c); baked(b, [-.3, -.4, .85], {low: 1, high: 6}); if (cuts === 2) for (let i = 0; i < b.data.length; i += 4) if (b.data[i]) { b.data[i] = M.white; b.data[i + 1] = b.data[i + 2] = 128; b.data[i + 3] = 255 } s.lay(b, 0, 0) }
  if (B.beaten) beaten(h, fx, fy, .56 * c, B.beaten); else roars(h, fx, fy, .55 * c, 180 + lean); baked(h, [-.3, -.5, .8], {low: 1.7, high: 6.6}); s.lay(h, 0, 0)
  { const [x, y] = own(B, AT.root[0], AT.root[1] - 1); o.turn(0, 0, 180 + lean, (B.beaten ? .4 : .5) * c, x, y); burst(o, 0, 0, 0); flesh(o, 0, 0, 1, .3, .8, 0); o.straight(); baked(o, [-.3, -.5, .8], {low: .6, high: 5}); s.lay(o, 0, 0) }
  return s
}
// Whoever bends that far shows us his back above his heads: round, the coat stretched tight over it, a hollow down its middle
const back = (s, B) => { const P = p => p.map(([x, y]) => own(B, x + B.back[0], y + B.back[1])), fold = (p, w, side = 1) => { const m = smooth(P(p), 5, false); s.line(m, [1, w, w * .8, 1], M.coat, {flat: true, lift: -3}); s.line(m.map(([x, y]) => [x + side * w * .7, y - .4]), 1, M.coat, {flat: true, lift: 1.6}) }
  s.group(() => { s.poly([...smooth(P([[158, 80], [161, 60], [170, 40], [184, 25], [200, 17], [214, 17], [229, 27], [240, 44], [247, 66]]), 5, false), ...P([[252, 60], [249, 78], [254, 84], [246, 92], [247, 103], [236, 104], [200, 92], [172, 92]])], M.coat, {puff: 9, lift: -.9}) }, M.rim, 0)
  for (const [p, w, d] of [[[[207, 18], [212, 34], [214, 52], [211, 70]], 3, 1], [[[221, 22], [228, 38], [230, 58], [226, 82]], 2.4, 1], [[[190, 23], [186, 34], [178, 44]], 2, -1], [[[236, 40], [241, 58], [240, 80]], 1.8, 1], [[[200, 19], [200, 30], [196, 40]], 1.4, -1]]) fold(p, w, d); return s }
// Up over his heads with it, as far back as it goes: the whole sword leans away from us, its face between his fists and the sky
function raises(cuts) {
  const [x, y] = UP.root, [u, w] = UP.tip, l = hypot(u - x, w - y), d = [(x - u) / l, (y - w) / l], lean = atan2(u - x, y - w) * 180 / PI, on = v => [x + d[0] * v, y + d[1] * v], room = () => new Sheet(300, 316, 14, 100), s = room(), b = room(), h = room(), o = room(), v = room()
  if (cuts) { done(b, UP.root, [x - d[0] * (l - 20), y - d[1] * (l - 20)], 9.6, 8, {w1: 3.8, first: 8, point: 20, less: .9}); baked(b, [.45, -.6, .65], {low: .8, high: 6}); s.lay(b, 0, 0) }
  grip(s, on(30), on(66), 6); roars(h, ...on(15), .52, lean); baked(h, [-.3, -.5, .8], {low: .8, high: 6}); s.lay(h, 0, 0); o.turn(0, 0, lean, .44, ...UP.root); burst(o, 0, 0, 0); flesh(o, 0, 0, 1, .3, .8, 0); o.straight(); baked(o, [-.3, -.5, .8], {low: .6, high: 5}); s.lay(o, 0, 0)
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
