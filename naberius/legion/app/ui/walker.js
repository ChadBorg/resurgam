// Naberius on his feet, seen from the side: what walks through the cave. He looks to the left here; the other way round he's turned over. 0,0 is the ground under his weight.
// The staff is in the hand on the far side: it stands behind him, his snout is before it. .more.grip is where it goes through that hand.
import {MAT as M, Sheet, grain} from "./paint.js"
import {side, middle} from "./naberius.js"
import {kept} from "./shelf.js"
export const K = .82, PACE_OUT = 48                         // how large he is back there, and how far one full round of two steps carries him, in points of the picture
const TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k, unit = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l] }, wrap = t => (t % 1 + 1) % 1
const ragged = (a, b, n, deep, seed = 1) => { const out = []; for (let i = 0; i < n; i++) { const t = i / n, u = (i + .55) / n; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + deep * (.6 + .7 * grain(i, seed))]) } out.push(b); return out }
const lay = (s, p, x, y, flip, dark = 0) => { x = Math.round(x * K); y = Math.round(y * K); for (let b = 0; b < p.h; b++) for (let a = 0; a < p.w; a++) { const i = (b * p.w + a) * 4; if (p.data[i + 3]) s.put((flip ? x - (a - p.ox) - 1 : x + a - p.ox) + s.ox, y + b - p.oy + s.oy, p.data[i], (p.data[i + 1] / 127.5 - 1) * (flip ? -1 : 1), p.data[i + 2] / 127.5 - 1, (p.data[i + 3] - 128) / 16 + (p.data[i] === M.eye ? 0 : dark)) } }
// Something that lies over him: against the dark behind him it gets the light line, over his own coat a deep one, or it would look cut out and stuck on
export function over(s, draw, rim = -1.4) {
  const was = s.data.slice(), old = s.mask, mine = s.mask = new Uint8Array(s.w * s.h); draw(); s.mask = null
  for (let y = 1; y < s.h - 1; y++) for (let x = 1; x < s.w - 1; x++) { const k = y * s.w + x; if (mine[k]) continue; const l = mine[k - 1], r = mine[k + 1], u = mine[k - s.w], d = mine[k + s.w]; if (!(l || r || u || d)) continue; const m = was[k * 4 + 3] ? was[k * 4] : 0
    if (m && m !== M.rim) s.put(x, y, m === M.gold ? M.coat : m, 0, 0, -3.6); else s.put(x, y, M.rim, (l ? 1 : 0) - (r ? 1 : 0), (u ? 1 : 0) - (d ? 1 : 0), rim) }
  if (old) for (let i = 0; i < mine.length; i++) if (mine[i]) old[i] = 1; s.mask = old
}
// One foot in the round of a step. t: 0 it comes down in front, .5 it leaves the ground behind, then it swings through. x, y of the foot, how far it has rolled, how much the toes hang
const STRIDE = PACE_OUT / K / 2                              // so far a foot that stands moves back under him
function foot(t) {
  t = wrap(t); if (t < .5) { const k = t / .5; return {x: STRIDE * (k - .53), y: 0, roll: k, hang: 0} }
  const k = (t - .5) / .5, e = k * k * (3 - 2 * k); return {x: STRIDE * (.47 - e), y: -8.6 * Math.sin(Math.PI * Math.min(1, k * 1.06)) ** .8, roll: 1 - k, hang: k < .8 ? 1 - .5 * k : (1 - k) * 2}
}
function leg(s, t, hip, dark) {
  const {x, y, roll, hang} = foot(t), A = [x + mix(8.6, -1.4, roll) + 5 * hang, y - 19.6 - 1.4 * roll], up = [hip[0] + 1.6, hip[1]], knee = [mix(up[0], A[0], .5) - 7.4, mix(up[1], A[1], .52)]
  s.group(() => { s.line([up, knee], [13, 9.6], M.pelt, {lift: dark + .4}); s.line([knee, A], [9, 5.4], M.pelt, {lift: dark}); s.line([[knee[0] - 1.6, knee[1] - 3], [A[0] - 1.6, A[1] - 3]], 1.4, M.pelt, {lift: dark + 1.7}) }, M.rim, -2.4 + dark)
  const F = [x, y - 3.6], toe = (a, b, w = 2.4) => { const c = Math.cos(-hang * 1.05), n = Math.sin(-hang * 1.05), r = (p, q) => [F[0] + p * c - q * n, F[1] + p * n + q * c], tip = r(a, b), m = r(a * .55, b * .3 - 1.6); s.line([F, m, tip], [3.2, w + .4, w], M.claw, {lift: dark}); const n2 = r(a * 1.34, b + (hang ? 1.4 : .8)); s.line([tip, n2], [w * .8, 1], M.nose, {lift: 1.6 + dark}) }
  s.group(() => { s.line([A, [mix(A[0], F[0], .7), mix(A[1], F[1], .7)], F], [5, 3.6, 4.2], M.claw, {lift: dark - .4, tone: (a, b) => (b % 3 === 0 ? -1.4 : 0)}); toe(5.6, 2.8, 2); toe(-9.6, 1.4); toe(-8, 4.4); toe(-3.2, 5) }, M.rim, -1.8 + dark)
}
// A sleeve from the side: a round shoulder, the upper arm 17 thick, a knob at the elbow, the forearm 12 at its cuff; folds where it's pulled and where it's pushed together
export function sleeve(s, S, E, W, dark = 0) {
  const u = unit(E[0] - S[0], E[1] - S[1]), f = unit(W[0] - E[0], W[1] - E[1]), turn = u[0] * f[1] - u[1] * f[0] > 0 ? -1 : 1, n = [-u[1] * turn, u[0] * turn], m = [-f[1] * turn, f[0] * turn], c = unit(n[0] + m[0], n[1] + m[1]), at = (p, d, k, e = [0, 0], j = 0) => [p[0] + d[0] * k + e[0] * j, p[1] + d[1] * k + e[1] * j]          // n, m, c: away from the elbow's outer side is minus
  const O = -1, all = [at(S, u, -7.6, n, 2), at(S, u, -7, n, -5), at(S, n, O * 9, u, -1), at(S, n, O * 9, u, 6), at(E, n, O * 7.6, u, -4), at(E, c, O * 8.6), at(E, m, O * 7.4, f, 4), at(W, m, O * 6.4), at(W, m, 6.2), at(E, m, 6.4, f, 5), at(E, c, 7), at(E, n, 6.6, u, -5), at(S, n, 8.4, u, 5), at(S, n, 8, u, -3)]
  over(s, () => {
    s.poly(all, M.coat, {puff: 7.4, lift: dark + .7}); const dip = (a, b, w = 1.5) => { s.line([a, b], [w, .8], M.coat, {lift: dark - 1.8}); s.line([at(a, [0, -1], 1.4), at(b, [0, -1], 1)], [1, .8], M.coat, {lift: dark + .8}) }
    dip(at(S, n, 6.6, u, 5), at(S, n, -4, u, 8)); dip(at(S, n, 6, u, 9), at(S, n, -1, u, 13)); dip(at(E, c, 6), at(E, c, -2.4, u, -4)); dip(at(E, c, 6), at(E, c, -2.6, f, 3)); s.dot(...at(E, c, -6), M.coat, dark + 2.2, 2, 2)
    s.poly([at(W, m, -7, f, -6), at(W, m, 6.8, f, -6), at(W, m, 7, f, .6), at(W, m, -7.2, f, .6)], M.coat, {puff: 4, lift: dark + .8}); s.line([at(W, m, -7, f, -6), at(W, m, 6.8, f, -6)], 1, M.gold, {lift: dark - .8}); s.line([at(W, m, -7.2, f, .6), at(W, m, 7, f, .6)], 1.6, M.gold, {lift: dark}); for (const k of [-3.6, 0, 3.6]) s.dot(...at(W, m, k, f, -3), M.gold, dark + .6, 1, 2)
  })
  return {u, f, m, at}
}
// t: where he is in his round of two steps, 0 to 1. null: he stands. arm: "staff" he sets it down before him, "swing" it hangs, "book" both hands hold one, read: which leaf
// eyes: where each head looks and how it is held: [the one before us, the one in the middle, the far one]
export function walker({t = null, arm = "swing", staff = 0, tip = 0, near = 0, far = 0, look = 0, jaw = 0, lid = 0, nlid = 0, ear = 0, breath = 0, lift = 0, leaf = 0, bow = 0} = {}) {
  const s = new Sheet(120, 146, 64, 132), goes = t != null, w = goes ? t : 0, bob = goes ? 1.5 * Math.cos(w * 2 * TAU - .7) : 0, b = breath + (goes ? -bob : 0), late = goes ? Math.sin(w * 2 * TAU - 1.9) : 0, twice = goes ? Math.sin(w * TAU - 1.2) : 0
  s.turn(0, 0, 0, K); let grip = null; const B = p => p.map(([x, y]) => [x - bow * Math.max(0, -y - 60) * .12, y - b])
  const hip = [2, -52 - b], a = goes ? w : .2, c = goes ? w + .5 : .62; if (goes) leg(s, c, [hip[0] + 1, hip[1]], -1.7); else { stand(s, 9, -1.6) }
  // the far half of the coat, from inside: dark, a little ahead
  const f = 2.4 * late + (goes ? 1.6 : 0); s.group(() => { s.poly(B([[-12, -62], [6, -62], [12, -34], [13, -12], ...ragged([10, -11], [-19 - f, -13], 6, 4, 3), [-19 - f, -13], [-16 - f * .5, -36]]), M.lining, {flat: true, lift: -2.6, tone: (x, y) => (y > -40 ? -.6 : 0)}); s.line(B([[-12.6, -60], [-16 - f * .5, -36], [-19 - f, -14]]), 1.4, M.gold, {lift: -1.6}) })
  if (goes) leg(s, a, hip, 0); else stand(s, -4, 0)
  if (staff) { const y = -2.4 * lift, F = B([[-28, -75 + y]])[0]; sleeve(s, B([[-6, -86]])[0], B([[-9, -67 + y * .4]])[0], F, -1); grip = [F[0] - 7.6, F[1] - 1]; fist(s, grip) }
  else if (arm === "swing") { const sw = goes ? 7 * Math.sin(w * TAU + .4) : 0; far_arm(s, B([[-7, -87]])[0], B([[-9 + sw * .4, -69]])[0], B([[-15 + sw, -57]])[0]) }
  // the near half: chest, back, and the long skirt that swings after him
  const r = 3 * twice, h = 1.6 * late, SKIRT = [[-13.6, -86], [-15, -76], [-13, -62], [-9 + .4 * h, -44], [-6 + h, -26], [-7 + 1.5 * h, -11], ...ragged([-7 + 1.5 * h, -11], [27 + r + h, -9], 9, 4.6, 5), [27 + r + h, -9], [23 + .7 * r, -28], [16 + .2 * r, -46], [12.6, -61], [17, -74], [18.6, -86], [14, -95], [4, -99], [-8, -97]]
  s.group(() => {
    s.poly(B(SKIRT), M.coat, {puff: 9, tone: (x, y) => (y > -30 ? -.6 : y < -50 && x > -8 ? -1.3 : 0), bump: (x, y) => { const d = y / K + 60; return d > 0 ? 1.7 * Math.sin((x / K - d * (.16 * x / K / 14 + .05 * twice)) * .62 + 1.1) * Math.min(1, d / 20) : 0 }})
    s.line(B([[-13, -62], [-9 + .4 * h, -44], [-6 + h, -26], [-7 + 1.5 * h, -12]]), 1.8, M.gold, {tone: (x, y) => (y % 4 === 0 ? -1.2 : 0)}); s.line(B(ragged([-6 + 1.5 * h, -13], [26 + r + h, -11], 9, 0)), 1, M.gold, {lift: -.5})
    for (const q of [[[-14, -63], [-4, -60], [6, -60], [13, -63]], [[-14, -61.4], [-4, -58.4], [6, -58.4], [13, -61.4]]]) s.line(B(q), 1, M.gold, {lift: q[0][1] < -62 ? -.4 : -1.6}); s.dot(...B([[-9, -61]])[0], M.gold, 1, 3, 3)
    const g = (x, y) => [x + (.5 + (x - 6) / 40) * r + h, y]; for (const p of [[g(20, -13), g(19, -24), g(15, -29), g(15, -38)], [g(13, -14), g(12.6, -21)]]) s.line(B(p), 1, M.gold, {lift: -.3}); for (const [x, y] of [[15, -40], [14, -39], [16, -39], [15, -38]]) s.dot(...B([g(x, y)])[0], M.gold, 0)
    for (const [p, q] of [[[2, -56], [4 + h, -26]], [[9, -55], [15 + r, -30]], [[13, -84], [12, -68]], [[-4, -58], [-2 + h, -40]]]) { s.line(B([p, q]), [1.7, .8], M.coat, {lift: -1.9}); s.line(B([[p[0] - 1.2, p[1]], [q[0] - 1, q[1]]]), [1, .8], M.coat, {lift: 1}) }
  })
  // his near arm, and what it holds
  const S = B([[7, -86]])[0]
  if (arm === "tome") { const E = B([[12, -67]])[0], W = B([[-1, -58]])[0]; over(s, () => lay(s, kept({out: 1}), -12, -78 - b, false)); sleeve(s, S, E, W); hangs(s, [W[0], W[1] + 1], 0, true) }          // his own book, under his arm
  if (arm === "swing") { const q = goes ? -6.4 * Math.sin(w * TAU + .4) : 0, E = B([[10.6 + q * .5, -66]])[0], W = B([[5 + q * 1.3, -51.6]])[0]; sleeve(s, S, E, W); hangs(s, W, q) }
  // necks and mane
  lay(s, side({big: .47, tip: -4 + far, look: 1, lid: .5, ear: .1}), 14 - bow, -108 - b, true, -1)
  s.group(() => {
    s.poly(B([[-15, -92], [-14, -101], [-6, -108], [9, -107], [18, -99], [20, -91], ...ragged([20, -91], [-15, -90], 9, 6.4, 3)]), M.pelt, {flat: true}); for (const [x, y] of [[-11, -90], [-5, -87], [2, -86], [9, -87], [15, -90]]) s.line(B([[x, y - 2.6], [x + 1.4, y + 2]]), 1.4, M.pelt, {lift: 1.7}); s.line(B([[-3, -104], [6, -100], [8, -92]]), 1, M.pelt, {lift: -5})
  }, M.pelt, -5)
  lay(s, side({big: .6, tip: tip, look, jaw, lid, ear}), -13 - bow * 1.4, -98 - b + .6 * bow, false); lay(s, middle({big: .48, tip: near, look: 0, lid: nlid, down: 0}), 9, -94 - b, false)
  if (arm === "book") {                                      // a book from the shelf, open on one hand, the other one lies on the page
    const E = B([[3, -67]])[0], W = B([[-14, -73]])[0]; sleeve(s, S, E, W); const [x, y] = [W[0] - 12, W[1] - 7]; s.group(() => { s.poly([[x - 11, y - 6], [x - 1, y + 2], [x + 10, y - 7], [x + 9, y - 4], [x - 1, y + 5], [x - 11, y - 3]], M.coat, {flat: true, lift: .4}); s.poly([[x - 10, y - 8], [x - 5, y - 6.6], [x - 1, y + 2], [x - 10, y - 5]], M.sheet, {flat: true, lift: -1}); s.poly([[x + 9, y - 9], [x + 3, y - 7], [x - 1, y + 2], [x + 9, y - 6]], M.sheet, {flat: true, lift: -.2}); if (leaf) s.poly([[x - 1, y + 1], [x + mix(8, -8, leaf), y - 9 - 7 * Math.sin(Math.PI * leaf)], [x + mix(9, -9, leaf), y - 6 - 7 * Math.sin(Math.PI * leaf)], [x - 1, y + 3]], M.sheet, {flat: true, lift: 1}) }); hangs(s, [W[0] - 1, W[1] + 1], 0, true)
  }
  s.more = {grip: grip && [grip[0] * K, grip[1] * K]}; s.straight(); return s
}
function stand(s, x, dark) { s.group(() => { s.line([[x + 1, -24], [x + 3, -14], [x, -4]], [6, 4.4, 4.2], M.claw, {lift: dark - .4, tone: (a, b) => (b % 3 === 0 ? -1.4 : 0)}); for (const [a, c, e] of [[5.6, -.8, 2], [-10, -1.6, 2.4], [-8, 1.4, 2.4], [-3, 2, 2.4]]) { s.line([[x, -4], [x + a * .55, -4], [x + a, c]], [3.2, e + .4, e], M.claw, {lift: dark}); s.line([[x + a, c], [x + a * 1.3, c + 1.6]], [e * .8, 1], M.nose, {lift: 1.6 + dark}) } }, M.rim, -1.8 + dark) }
function far_arm(s, S, E, W) { const k = sleeve(s, S, E, W, -1.9); s.group(() => { const [x, y] = W; s.poly([k.at(W, k.m, -4.4), k.at(W, k.m, 4), k.at(W, k.m, 4.4, k.f, 6), k.at(W, k.m, -3, k.f, 8)], M.pelt, {flat: true, lift: -.6}); for (const [a, l] of [[-2.6, 14], [.4, 15], [3.2, 13]]) { s.line([k.at(W, k.m, a, k.f, 6), k.at(W, k.m, a * 1.2, k.f, l - 3)], 2.6, M.pelt, {lift: -.6}); s.line([k.at(W, k.m, a * 1.2, k.f, l - 3), k.at(W, k.m, a * 1.1 - .6, k.f, l + 1)], [1.8, 1], M.claw, {lift: -1.6}) } }, M.rim, -2.6) }
// A hand that hangs: knuckles, then four fingers a little bent, each its own length. holds: it lies under a book instead
export function hangs(s, [x, y], sway, holds) {
  over(s, () => {
    if (holds) { s.poly([[x + 2, y - 4], [x - 4, y - 5], [x - 12, y - 2], [x - 13, y + 1.6], [x - 6, y + 4], [x + 2, y + 4]], M.pelt, {flat: true}); for (const [a, c] of [[-13, -9], [-16.6, -6.4], [-17, -2.6]]) { s.line([[x - 9, y + c * .3], [x + a, y + c * .5]], 3, M.pelt, {lift: 1}); s.line([[x + a, y + c * .5], [x + a - 2.4, y + c * .5 - 3.6]], [2, 1], M.claw) } return }
    const q = sway * .12; s.poly([[x - 5, y], [x + 5, y], [x + 6 + q, y + 6], [x + 3 + q, y + 10], [x - 5 + q, y + 9.6], [x - 6.4 + q, y + 5]], M.pelt, {flat: true}); s.poly([[x - 3, y + 1], [x + 3, y + 1], [x + 3 + q, y + 6], [x - 3 + q, y + 6]], M.pelt, {flat: true, lift: 1.7})
    for (const [a, l] of [[-4.6, 15], [-1.4, 17.4], [1.8, 16.4], [4.8, 13.6]]) { s.line([[x + a + q, y + 8], [x + a * 1.1 + q * 1.6 - .6, y + l - 3]], 2.8, M.pelt, {lift: a < 0 ? .8 : 0}); s.line([[x + a * 1.1 + q * 1.6 - .6, y + l - 3], [x + a * 1.1 + q * 2 - 1.6, y + l + 1.6]], [2, 1], M.claw) }
  }, -1.6)
}
// Closed round the staff: four fingers one above the other, each with its claw, the thumb over them
export function fist(s, [x, y]) {
  s.group(() => {
    s.poly([[x + 8, y - 5], [x + 2, y - 7], [x - 4, y - 6.4], [x - 5.6, y - 1], [x - 4.6, y + 6], [x + 2, y + 8], [x + 8, y + 5.6]], M.pelt, {flat: true}); s.poly([[x + 6.6, y - 3.6], [x + 1, y - 5], [x + .4, y + 1], [x + 6, y + 3]], M.pelt, {flat: true, lift: 1.7})
    for (const [i, c] of [-4.4, -.8, 2.8, 6].entries()) { s.line([[x + 1.6, y + c], [x - 5 + (i === 3 ? 1 : 0), y + c + .4]], 3, M.pelt, {lift: i % 2 ? .2 : 1}); s.line([[x - 5, y + c + .4], [x - 7.4, y + c + 2.2]], [2, 1], M.claw); if (i) s.line([[x + 1, y + c - 1.9], [x - 4, y + c - 1.6]], 1, M.pelt, {lift: -5}) }
    s.line([[x + 5, y - 5], [x + .6, y - 8.4], [x - 2.6, y - 8.4]], [3.4, 2.8, 2.4], M.pelt, {lift: 1.4}); s.line([[x - 2.6, y - 8.4], [x - 5.8, y - 7]], [2, 1], M.claw)
  }, M.rim, -1.6)
}
