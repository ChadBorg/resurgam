// What his sword does before the blow, and the blow itself: he looks at it and it rages at him, he takes it in both hands over his heads, and it comes down the middle, at us. Everything in the picture's own dots, 248 by 216, the middle is 124
// Looked up before the first stroke: reference/sword/LEARNED.md, "Fury in a fist, the look at the blade, and the chop from above"
import {MAT as M, Sheet, smooth} from "./paint.js"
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
const own = ({near: n}, x, y) => [(x - 124 - n.x) / n.z + 124, (y - 190 - n.y) / n.z + 190], blow = b => { const o = (x, y) => own(b, x, y), [lower, upper] = b.at.fists, [x, y] = b.back
  b.arms = [{S: o(196 + x, 60 + y), E: o(lower[0] + 29, lower[1] - 33), F: o(...lower), z: 1.5, aim: -138, view: "clasps", lamp: 1.8, kind: "comes"}, {S: o(208 + x, 50 + y), E: o(upper[0] + 27, upper[1] - 31), F: o(...upper), z: 1.4, aim: -138, view: "clasps", lamp: 1.3, kind: "comes"}]; return b }          // aim: the fists lie askew over the grip, as on an axe, and so his forearms and the blade are nearly one line
export const BLOWS = {
  strike: blow({near: {z: 1.125, x: 98, y: 8}, back: [4, 0], at: {root: [133, 149], face: [135, 134], tip: [124, 215], fists: [[138, 109], [144, 93]]}, way: [[222, -4], [178, -6], [142, 14], [118, 54], [106, 104], [106, 150], [112, 186]]}),
  through: blow({near: {z: 1.1875, x: 94, y: 58}, back: [2, 56], beaten: 194, at: {root: [128, 193], face: [130, 177], tip: [121, 268], fists: [[139, 150], [146, 134]]}})}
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
  const long = {"-1": [.6, 1.1, .6, 1.5, .3, .8, 1.6, 1], 1: [1, .5, 1.3, .3, .9, 1.6, .7, 1.4]}, slant = [0, 1.2, -1, 1.5, -.7, 1.3, -1.6, .9, -1.3]
  for (let i = 0; i < n; i++) for (const v of [-1, 1]) { const t = U[i + 1] - U[i], c = U[i] + t * (v < 0 ? .34 : .66), W = w(c), l = W * 1.7 * long[v][i], stump = long[v][i] < .5; s.group(() => s.poly(stump ? [q(c - t * .4, v * W * .7), q(c - t * .2, v * (W + l * .8)), q(c, v * (W + l * .5)), q(c + t * .1, v * (W + l)), q(c + t * .5, v * W * .7)] : [q(c - t * .45, v * W * .7), q(c - t * .16, v * (W + l * .5)), q(c + t * .4, v * (W + l * .92)), q(c + t * 1.05, v * (W + l)), q(c + t * .6, v * (W + l * .56)), q(c + t * .5, v * W * .7)], M.pelt, {flat: true, lift: v < 0 ? .4 : -.8}), M.batRim, v < 0 ? .4 : -1)
    if (stump) { s.line([q(c - t * .16, v * (W + l * .8)), q(c + t * .1, v * (W + l * .9))], 1.6, M.gore, {flat: true, lift: 1}); s.dot(...q(c - t * .1, v * (W + l)), M.claw, 2) } else s.line([q(c - t * .3, v * (W + l * .3)), q(c - t * .1, v * (W + l * .62)), q(c + t * .45, v * (W + l * .94)), q(c + t * 1.02, v * (W + l))], [1, 1 + i * .12, 1], v < 0 ? M.white : M.claw, {flat: true, lift: v < 0 ? 1.6 : -1}) }
  const S = L - base, tip = v => [q(base, v * k1), q(base + S * .1, v * k1 * 1.24), q(base + S * .42, v * k1 * .92), q(base + S * .74, v * k1 * .46), q(L, 0)], side = v => [...U.map(u => q(u, v * w(u))), ...tip(v)]
  s.group(() => s.poly([...side(-1), ...side(1).reverse()], M.pelt, {flat: true, lift: .2}), M.batRim, .4); s.poly([...side(1), q(L, 0), q(0, 0)], M.pelt, {flat: true, lift: -2.6}); s.poly([...side(-1).map(([x, y], i) => i > n ? [x, y] : q(U[i], -w(U[i]) * .5)), q(L, 0), q(0, 0)], M.claw, {flat: true, lift: -1.4})
  s.line([...U.map(u => q(u, 0)), q(base + S * .5, 0), q(L, 0)], [...U.map(u => 1 + 1.4 * u / base), 2.6, 1], M.white, {flat: true, lift: 3.4})
  for (let i = 1; i <= n; i++) { const u = U[i], W = w(u), z = slant[i] * (.7 + u / base), p = (e, v) => q(u + z * v + e, v * (W + .8)), g = .5 + .5 * u / base; s.poly([p(-g, -1), p(g, -1), p(g * .8, 0), p(g, 1), p(-g, 1), p(-g * .8, 0)], M.gore, {flat: true, lift: 1}); s.line([p(0, -.7), p(0, 0), p(0, .7)], max(1, g * .9), M.dark, {flat: true}) }
}
// The way it came: what was on the blade still hangs in the air in one bow, thicker and closer together the nearer to the blade
function trail(s, way, w) {
  const v = new Sheet(s.w, s.h, s.ox, s.oy), p = smooth(way, 9, false), n = p.length - 1, cut = (a, b) => p.slice(floor(a * n), floor(b * n) + 1)
  for (const [a, b, k] of [[.02, .16, .34], [.24, .46, .6], [.53, .76, .86], [.81, 1, 1]]) { const q = cut(a, b), m = q.length; v.line(q, q.map((_, i) => max(1, w * k * sin(PI * min(1, (i + 1) / m) ** .7) * (1 + .3 * sin(i * 2.1)))), M.gore, {flat: true, lift: -1.6}); v.line(q.slice(floor(m * .3), floor(m * .8)).map(([x, y]) => [x - .8, y - .3]), 1, M.gore, {flat: true, lift: 2.4}) }
  for (const [t, r, out] of [[.19, .5, 2], [.21, 1.2, -1], [.49, 1.7, 1], [.51, .5, -5], [.62, 1.2, 7], [.7, .5, -6], [.785, 1.9, -1], [.88, 1.4, 8], [.93, .5, 11], [.97, 1.2, -6]]) { const [x, y] = p[floor(t * n)], [a, b] = p[floor(t * n) - 2], l = hypot(x - a, y - b) || 1; drop(v, x + out * (y - b) / l, y - out * (x - a) / l, r, a - x, b - y) }
  s.lay(wet(v), 0, 0)
}
// Its face after the blow, from the side: it has taken all of it. The jaw is torn out of its hinge, its eye has turned away, and its teeth fly
function beaten(s, x, y, k, deg) {
  cries(s, x, y, deg, k, {ears: 0, bulge: 2, wide: 1.35, spit: 0}); s.turn(0, 0, deg, k, x, y)
  for (const [a, b, d, l, w] of [[56, -12, 40, 9, 4], [50, 12, -30, 6, 3], [64, 22, 80, 7, 3.4], [44, -44, 10, 6, 3], [72, 0, 130, 5, 2.4]]) { const u = Math.cos(d * PI / 180), v = sin(d * PI / 180); s.group(() => s.line([[a, b], [a + u * l * .6, b + v * l * .6], [a + u * l, b + v * l]], [w, w * .7, 1], M.claw, {lift: 2}), M.dark, -1); s.line([[a - u * 3, b - v * 3], [a, b]], [1, w * .8], M.gore, {flat: true, lift: 1}) }
  s.straight()
}
function strike(cuts, B) {
  const s = new Sheet(276, 216, 28, 0), h = new Sheet(276, 216, 28, 0), o = new Sheet(276, 216, 28, 0), b = new Sheet(276, 216, 28, 0), c = 1 / B.near.z, AT = B.at, [fx, fy] = own(B, ...AT.face), lean = atan2(AT.root[0] - AT.tip[0], AT.tip[1] - AT.root[1]) * 180 / PI
  for (const l of [...B.arms].reverse()) limb(l).hand(s)
  if (cuts) { thorns(b, own(B, ...AT.root), own(B, ...AT.tip), 4 * c, 8 * c); baked(b, [-.3, -.4, .85], {low: 1, high: 6}); if (cuts === 2) for (let i = 0; i < b.data.length; i += 4) if (b.data[i]) { b.data[i] = M.white; b.data[i + 1] = b.data[i + 2] = 128; b.data[i + 3] = 255 } s.lay(b, 0, 0) }
  if (B.beaten) beaten(h, fx, fy, .6 * c, B.beaten); else roars(h, fx, fy, .62 * c, 180 + lean); baked(h, [-.3, -.5, .8], {low: 1.7, high: 6.6}); s.lay(h, 0, 0)
  { const [x, y] = own(B, AT.root[0], AT.root[1] - 1); o.turn(0, 0, 180 + lean, .5 * c, x, y); burst(o, 0, 0, 0); flesh(o, 0, 0, 1, .3, .8, 0); o.straight(); baked(o, [-.3, -.5, .8], {low: .6, high: 5}); s.lay(o, 0, 0) }
  if (cuts && B.way) trail(s, B.way.map(p => own(B, ...p)), 5 * c)
  return s
}
// Whoever bends that far shows us his back above his heads: round, the coat stretched tight over it, a hollow down its middle
const back = (s, B) => { const P = p => p.map(([x, y]) => own(B, x + B.back[0], y + B.back[1])), fold = (p, w, side = 1) => { const m = smooth(P(p), 5, false); s.line(m, [1, w, w * .8, 1], M.coat, {flat: true, lift: -3}); s.line(m.map(([x, y]) => [x + side * w * .7, y - .4]), 1, M.coat, {flat: true, lift: 1.6}) }
  s.group(() => { s.poly([...smooth(P([[158, 80], [161, 60], [170, 40], [184, 25], [200, 17], [214, 17], [229, 27], [240, 44], [247, 66]]), 5, false), ...P([[252, 60], [249, 78], [254, 84], [246, 92], [247, 103], [236, 104], [200, 92], [172, 92]])], M.coat, {puff: 9, lift: -.9}) }, M.rim, 0)
  for (const [p, w, d] of [[[[207, 18], [212, 34], [214, 52], [211, 70]], 3, 1], [[[221, 22], [228, 38], [230, 58], [226, 82]], 2.4, 1], [[[190, 23], [186, 34], [178, 44]], 2, -1], [[[236, 40], [241, 58], [240, 80]], 1.8, 1], [[[200, 19], [200, 30], [196, 40]], 1.4, -1]]) fold(p, w, d); return s }
// Up over his heads with it, as far back as it goes: the whole sword leans away from us, its face between his fists and the sky, and what's still wet on it flies off behind him in one bow
function raises(cuts) {
  const [x, y] = UP.root, [u, w] = UP.tip, l = hypot(u - x, w - y), d = [(x - u) / l, (y - w) / l], lean = atan2(u - x, y - w) * 180 / PI, on = v => [x + d[0] * v, y + d[1] * v], room = () => new Sheet(300, 316, 14, 100), s = room(), b = room(), h = room(), o = room(), v = room()
  if (cuts) { done(b, UP.root, [x - d[0] * (l - 20), y - d[1] * (l - 20)], 9.6, 8, {w1: 3.8, first: 8, point: 20, less: .9}); baked(b, [.45, -.6, .65], {low: .8, high: 6}); s.lay(b, 0, 0) }
  grip(s, on(30), on(66), 6); roars(h, ...on(15), .52, lean); baked(h, [-.3, -.5, .8], {low: .8, high: 6}); s.lay(h, 0, 0); o.turn(0, 0, lean, .44, ...UP.root); burst(o, 0, 0, 0); flesh(o, 0, 0, 1, .3, .8, 0); o.straight(); baked(o, [-.3, -.5, .8], {low: .6, high: 5}); s.lay(o, 0, 0)
  for (const l of [...ARMS.up].reverse()) limb(l).hand(s)
  if (cuts) trail(s, [[24, 46], [36, 12], [62, -22], [98, -46], [140, -60], [184, -66]], 4.4)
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
