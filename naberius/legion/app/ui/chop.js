// What his sword does before the blow, and the blow itself: he looks at it and it rages at him, he takes it in both hands over his heads, and it comes down the middle, at us. Everything in the picture's own dots, 248 by 216, the middle is 124
// Looked up before the first stroke: reference/sword/LEARNED.md, "Fury in a fist, the look at the blade, and the chop from above"
import {MAT as M, Sheet, smooth} from "./paint.js"
import {limb, baked} from "./victim.js"
import {done, cries, burst, flesh} from "./torn.js"
import {blade, profile, facing, edge, grip} from "./rage.js"
export const MID = 124
const {max, min, hypot, atan2, PI} = Math
export function sleeves(view) { if (view === "strike") return new Sheet(248, 216, 0, 0); const s = new Sheet(248, 216, 0, 0); for (const l of ARMS[view]) limb(l).sleeve(s); return s }
const ARMS = {
  look: [{S: [83, 90], E: [104, 138], F: [58, 125], z: 1.3, aim: 90, kind: "folds"}],
  up: [{S: [86, 128], E: [84, 90], F: [124, 45], z: 1, aim: 90, bend: 20, view: "grips", kind: "reach", tall: 70, lamp: .6}, {S: [162, 128], E: [164, 92], F: [124, 57], z: 1, aim: 90, bend: 20, view: "grips", kind: "reach", left: false, tall: 70, lamp: .4}],
  down: [{S: [82, 96], E: [68, 134], F: [124, 131], z: 1.5, aim: 90, bend: 14, view: "grips", lamp: .4, kind: "folds"}, {S: [166, 96], E: [182, 138], F: [125, 147], z: 1.45, aim: 90, bend: 14, view: "grips", lamp: .1, kind: "folds", left: false}],
  through: [{S: [88, 126], E: [72, 166], F: [102, 190], z: 1.2, aim: 90, bend: 26, view: "grips", kind: "folds"}, {S: [160, 126], E: [176, 164], F: [147, 188], z: 1.2, aim: 90, bend: 26, view: "grips", kind: "folds", left: false}]}
// The blow, two thirds down: he stands at the side, bent into it, both arms stretched, and the sword comes at us with its edge first. Its point is low and nearest to us, so it's largest there. Everything here is in the picture's dots; NEAR is how much nearer than usual he stands himself, and own() takes a place of the picture back into his measure
export const NEAR = {z: 1.125, x: 94, y: 8}
const own = (x, y) => [(x - 124 - NEAR.x) / NEAR.z + 124, (y - 190 - NEAR.y) / NEAR.z + 190], AT = {root: [135, 143], face: [137, 127], tip: [124, 214], fists: [[140, 99], [146, 82]]}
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
function thorns(s, a, b, k0 = 4, k1 = 8) {
  const L = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], q = (u, v) => [a[0] + d[0] * u - d[1] * v, a[1] + d[1] * u + d[0] * v], n = 8, base = L * .66, part = Array.from({length: n}, (_, i) => 1.13 ** i), sum = part.reduce((p, c) => p + c, 0), U = [0], w = u => k0 + (k1 - k0) * min(1, u / base) ** 1.3; for (const p of part) U.push(U.at(-1) + p * base / sum)
  const long = {"-1": [.7, 1, .8, 1.15, .3, 1.1, .95, 1.2], 1: [.9, .75, 1.1, .3, 1.05, .9, 1.2, 1.05]}, slant = [0, 1.2, -1, 1.5, -.7, 1.3, -1.6, .9, -1.3]
  for (let i = 0; i < n; i++) for (const v of [-1, 1]) { const t = U[i + 1] - U[i], c = U[i] + t * (v < 0 ? .34 : .66), W = w(c), l = W * 1.7 * long[v][i], stump = long[v][i] < .5; s.group(() => s.poly(stump ? [q(c - t * .4, v * W * .7), q(c - t * .2, v * (W + l * .8)), q(c, v * (W + l * .5)), q(c + t * .1, v * (W + l)), q(c + t * .5, v * W * .7)] : [q(c - t * .45, v * W * .7), q(c - t * .16, v * (W + l * .5)), q(c + t * .4, v * (W + l * .92)), q(c + t * 1.05, v * (W + l)), q(c + t * .6, v * (W + l * .56)), q(c + t * .5, v * W * .7)], M.pelt, {flat: true, lift: v < 0 ? .4 : -.8}), M.batRim, v < 0 ? .4 : -1)
    if (stump) { s.line([q(c - t * .16, v * (W + l * .8)), q(c + t * .1, v * (W + l * .9))], 1.6, M.gore, {flat: true, lift: 1}); s.dot(...q(c - t * .1, v * (W + l)), M.claw, 2) } else s.line([q(c - t * .3, v * (W + l * .3)), q(c - t * .1, v * (W + l * .62)), q(c + t * .45, v * (W + l * .94)), q(c + t * 1.02, v * (W + l))], [1, 1 + i * .12, 1], v < 0 ? M.white : M.claw, {flat: true, lift: v < 0 ? 1.6 : -1}) }
  const S = L - base, tip = v => [q(base, v * k1), q(base + S * .1, v * k1 * 1.24), q(base + S * .42, v * k1 * .92), q(base + S * .74, v * k1 * .46), q(L, 0)], side = v => [...U.map(u => q(u, v * w(u))), ...tip(v)]
  s.group(() => s.poly([...side(-1), ...side(1).reverse()], M.pelt, {flat: true, lift: .2}), M.batRim, .4); s.poly([...side(1), q(L, 0), q(0, 0)], M.pelt, {flat: true, lift: -2.6}); s.poly([...side(-1).map(([x, y], i) => i > n ? [x, y] : q(U[i], -w(U[i]) * .5)), q(L, 0), q(0, 0)], M.claw, {flat: true, lift: -1.4})
  s.line([...U.map(u => q(u, 0)), q(base + S * .5, 0), q(L, 0)], [...U.map(u => 1 + 1.4 * u / base), 2.6, 1], M.white, {flat: true, lift: 3.4})
  for (let i = 1; i <= n; i++) { const u = U[i], W = w(u), z = slant[i] * (.7 + u / base), p = (e, v) => q(u + z * v + e, v * (W + .8)), g = .5 + .5 * u / base; s.poly([p(-g, -1), p(g, -1), p(g * .8, 0), p(g, 1), p(-g, 1), p(-g * .8, 0)], M.gore, {flat: true, lift: 1}); s.line([p(0, -.7), p(0, 0), p(0, .7)], max(1, g * .9), M.dark, {flat: true}) }
}
function strike(cuts) {
  const s = new Sheet(276, 216, 28, 0), h = new Sheet(276, 216, 28, 0), o = new Sheet(276, 216, 28, 0), b = new Sheet(276, 216, 28, 0), c = 1 / NEAR.z, [fx, fy] = own(...AT.face), lean = atan2(AT.root[0] - AT.tip[0], AT.tip[1] - AT.root[1]) * 180 / PI
  for (const l of [...ARMS.strike].reverse()) { const a = limb(l); a.sleeve(s); a.hand(s) }          // both arms lie before his collar: one can follow them from the shoulder to the claws
  if (cuts) { thorns(b, own(...AT.root), own(...AT.tip), 4 * c, 8 * c); baked(b, [-.3, -.4, .85], {low: 1, high: 6}); if (cuts === 2) for (let i = 0; i < b.data.length; i += 4) if (b.data[i]) { b.data[i] = M.white; b.data[i + 1] = b.data[i + 2] = 128; b.data[i + 3] = 255 } s.lay(b, 0, 0) }
  roars(h, fx, fy, .66 * c, 180 + lean); baked(h, [-.3, -.5, .8], {low: .8, high: 6}); s.lay(h, 0, 0)
  { const [x, y] = own(AT.root[0], AT.root[1] - 1); o.turn(0, 0, 180 + lean, .5 * c, x, y); burst(o, 0, 0, 0); flesh(o, 0, 0, 1, .3, .8, 0); o.straight(); baked(o, [-.3, -.5, .8], {low: .6, high: 5}); s.lay(o, 0, 0) }
  return s
}
ARMS.strike = [{S: own(200, 80), E: own(176, 74), F: own(...AT.fists[0]), z: 1.5, aim: -122, view: "clasps", lamp: 1.4, kind: "comes"}, {S: own(210, 74), E: own(180, 60), F: own(...AT.fists[1]), z: 1.4, aim: -122, view: "clasps", lamp: 1, kind: "comes"}]          // aim: the fists lie askew over the grip, as on an axe, and so his forearms and the blade are nearly one line
export function chop({view = "look", blade: cuts = 1} = {}) {
  if (view === "strike") return strike(cuts)
  const s = new Sheet(248, 216, 0, 0), hands = () => { for (const l of [...ARMS[view]].reverse()) limb(l).hand(s) }
  if (view === "look") { grip(s, [58, 106], [58, 148]); blade(s, {root: [57, 95], dir: -24, parts: [[21, 0], [18, 30], [17, -32], [32, 62]]}); profile(s, [56, 97], {k: 1.05, tip: -16}) }
  if (view === "up") { blade(s, {root: [124, 18], dir: 4, parts: [[60, 0]], wide: 8}); grip(s, [124, 30], [124, 68], 6); facing(s, [124, 18], {k: .84}) }
  if (view === "down") grip(s, [124, 118], [124, 162], 7)
  hands(); if (!cuts) return s
  const o = new Sheet(248, 216, 0, 0); if (view === "down") { edge(o, [124, 106]); facing(o, [124, 104], {k: .7, open: .8}) }
  if (cuts === 2) for (let i = 0; i < o.data.length; i += 4) if (o.data[i]) { o.data[i] = M.white; o.data[i + 1] = o.data[i + 2] = 128; o.data[i + 3] = 255 }          // 2: only its shape, all white, to know which dots are its own
  return s.lay(o, 0, 0)
}
