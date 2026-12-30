// The one that didn't stop, close to us, with the barrel in its chest. 0,0 is where the mouth of the barrel lies.
// It's held, not hanging there: one wing is pulled open, the other lies at its side, its head is thrown back and one sees its throat. The arm of the wing goes down to the elbow and far up to the wrist, and from there the fingers fan out, as with a real one.
import {MAT as M, Sheet, smooth, grain, cloud} from "./paint.js"
import {SILVER} from "./revolver.js"
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), R = Math.PI / 180
// n: 0 alive, 1 only its shape before the fire, 2 to 4 the light goes through it, 5 what's left of it. pull: how it strains, -1 to 1. jaw: how far its mouth is open. eye: it sees. sag: 1 all its weight hangs. beat: what still beats in there. sway: how what hangs from it hangs
export function prey({n = 0, pull = 0, jaw = 1, eye = 1, sag = 0, beat = 0, sway = 0, gap = 0} = {}) {
  if (n > 0 && n < 5) return folds(n)
  const s = new Sheet(140, 124, 46, 56), torn = n === 5, d = pull, drop = 3 * sag, tilt = 14 * sag, S = [8, -11], hung = (a, b) => (torn ? mix(a, b, sag) : a), W = hung([40 + 2 * d, -25 - 3 * d], [32, -21]), E = hung([22, 5], [21, 3]), F = [hung([70 + 2 * d, -13 - 2 * d], [43, 11]), hung([65 + d, 12], [35, 17]), hung([45, 25], [27, 12])], J = F.map((f, i) => { const m = mix(W, f, .52), o = [[1.5, -2.5], [2.5, -1], [1.5, 0]][i]; return [m[0] + o[0], m[1] + o[1]] }), hip = [11, 15]
  s.turn(0, 0, tilt, 1, -2 * sag, drop)
  // ---- the wing at its side
  s.group(() => {
    s.poly([[-7, -13], [-15, -10], [-24, -21 + d], [-27, -12], [-25.4, 6], [-19, 28 + 2 * sag], [-15.4, 15], [-10, 6]], M.batSkin, {puff: 3, tilt: [-.2, .1], lift: -.6})
    for (const [a, b] of [[[-20, -4], [-19, 27 + 2 * sag]], [[-16, -2], [-15.4, 15]]]) s.line([[-23, -18 + d], a, b], .9, M.batArm, {lift: -1})
    s.line([[-7, -11], [-13, 5], [-23.6, -20 + d]], [3, 2.4, 1.8], M.batArm, {lift: -.2}); s.line([[-23.6, -20 + d], [-26.4, -25 + d], [-28.4, -24 + d]], [1.6, 1.2, .8], M.claw, {lift: .4})
  }, M.dark, -1)
  // ---- the wing that's open
  const bones = (m, l, w = 1) => {
    F.forEach((f, i) => { s.line([W, J[i], f], [1.5 * w, 1.1 * w, .8], m, {lift: l - .3}); s.dot(J[i][0] - .5, J[i][1] - .5, m, l + .6, 2, 2) })
    s.line([S, E], [3.4 * w, 2.4 * w], m, {lift: l}); s.line([E, W], [2.4 * w, 1.8 * w], m, {lift: l + .3}); s.dot(E[0] - 1, E[1] - 1, m, l + .8, 3, 3); s.line([W, [W[0] + 1.6, W[1] - 5], [W[0] + 4.4, W[1] - 6.4]], [1.8, 1.4, .8], M.claw, {lift: .8})
  }
  if (!torn) s.group(() => {
    s.poly([S, [18, -11 + d], [30, -17 - 2 * d], W, ...[F[0], F[1], F[2], hip].flatMap((f, i, l) => { const a = i ? l[i - 1] : W, m = mix(a, f, .5), c = mix(m, i ? W : [50, 0], i ? .2 : .06); return i ? [c, f] : [f] }), [6, 4]], M.batSkin, {puff: 2.4, tilt: [.12, .2], bump: (x, y) => .5 * Math.sin(x * .5 + y * 1.1) * (cloud(x * .1, y * .1, 2) > .5 ? 1 : .3)})
    for (const k of [.3, .55, .8]) s.line([mix(E, W, k), mix(mix(E, W, k), mix(F[2], hip, .5), .8)], .7, M.batSkin, {lift: -1.4}); bones(M.batArm, 0)
  }, M.dark, -1)
  else { // bare to the bones, and what was between them hangs down in strips
    s.group(() => { for (const [a, l, w, o] of [[mix(E, W, .16), 24, 4.6, 0], [mix(E, W, .5), 17, 4, 1], [mix(W, J[2], .5), 13, 3.4, 0], [mix(J[2], F[2], .4), 11, 3, 1], [mix(W, J[1], .7), 16, 4.4, 1], [mix(J[1], F[1], .5), 9, 3, 0], [mix(J[0], F[0], .2), 13, 4, 0]]) { const e = sway * (1 + l / 12) + (o ? 1 : -1); s.poly([[a[0] - w, a[1] - 1], [a[0] + w, a[1] - .5], [a[0] + w * .7 + e * .4, a[1] + l * .45], [a[0] + w * .2 + e, a[1] + l], [a[0] - w * .3 + e * .6, a[1] + l * .6], [a[0] - w * .6 + e * .3, a[1] + l * .7]], o ? M.batSkin : M.tongue, {puff: 2, lift: o ? -.4 : -1.6}) } }, M.dark, -1)
    s.group(() => bones(SILVER, .3, 1.15), M.dark, -1)
  }
  // ---- its body. Fur, belly to us
  const fur = (x, y) => .55 * (grain(x, y >> 1) - .5), body = [[-10, -11], [-8, -15], [-4, -18], [4, -17], [10, -12], [11.4, -7], [13.6, -5], [11.6, -1], [12.6, 3], [10, 5], [11.4, 12], [8.6, 18], [5, 17], [3, 20.6], [0, 15], [-3.4, 14], [-4, 8], [-7.4, 7], [-7, 1], [-11, -1], [-9.4, -6]]
  s.group(() => {
    for (const p of n ? [[[3, 14], [5, 21], [2, 27]], [[10, 13], [14, 19], [13, 26]]] : [[[2, 12], [1, 18], [3.4, 24]], [[8, -6], [13, -4], [13, 1]]]) s.line(p, [4.4, 3, 2.4], M.bat, {lift: .2})
    s.poly(body, M.bat, {puff: 6, bump: fur, lift: torn ? 0 : .7}); if (!torn) { s.poly([[-6, -12], [0, -15], [6, -10], [8, -2], [6, 3], [7.6, 10], [4, 14], [0, 8], [-4, 1]], M.batArm, {puff: 5, lift: .3, bump: (x, y) => 1.1 * (grain(x, y >> 2) - .5)}); for (const [x, y] of [[-4, -6], [-3.4, -2.4], [-2, 1.2]]) s.line([[x - 2, y + 1], [x + 2, y - .6], [x + 6, y + 1], [x + 10, y - .4]], 1, M.batArm, {lift: -1.8}) }
  }, M.dark, -1)
  if (torn) opened(s, beat, sway, sag)
  // ---- its head, thrown back: or fallen on its shoulder
  const [hx, hy, hd] = torn ? [-9 + sag, -25 + 5 * sag, 50 - 26 * sag] : [-6, -18.6 - .6 * d, 38 + 7 * d]
  if (torn) { const N = smooth([[-1, -11], [-1.6 - 2 * sag, -17 - sag], [hx + 9, hy + 3], [hx + 5, hy + 2]], 3, false); s.group(() => s.line(N, 5, M.tongue, {lift: -1.8}), M.dark, -1); for (let i = 1; i < N.length - 2; i += 3) { const [x, y] = N[i], [u, v] = N[i + 1], l = Math.hypot(u - x, v - y) || 1; s.group(() => s.line([[x - 3 * (v - y) / l, y + 3 * (u - x) / l], [x + 3 * (v - y) / l, y - 3 * (u - x) / l]], 2.4, SILVER, {lift: .2}), M.dark, -2) } }          // a piece of neck, bone by bone, or its head sits on its heart
  const was = [...s.m]; { const c = Math.cos((hd + tilt) * R), k = Math.sin((hd + tilt) * R), [a, b] = s.map([hx, hy]); s.m = [c, k, -k, c, a - s.ox, b - s.oy] }
  torn ? bared(s, jaw, fur) : skull(s, {jaw, eye, torn, fur}); s.m = was
  // its mane, over the seam of head and body, or it would be a ball on an egg
  if (!torn) s.group(() => { for (const [x, y, a, l] of [[-9, -13, 150, 7], [-6, -16, 128, 8], [-2.4, -17.4, 100, 8], [1.4, -17, 76, 8], [5, -15, 52, 8], [8, -12, 30, 7]]) { const c = Math.cos(a * R), k = Math.sin(a * R); s.poly([[x - 2.6 * k, y - 3 + 2.6 * c], [x + 2.6 * k, y - 3 - 2.6 * c], [x + l * c, y - 3 + l * k]], M.bat, {puff: 2, lift: .9}) } }, M.dark, -1)
  if (!n) dent(s, d)
  s.straight(); if (gap) { const c = Math.cos(75 * R), k = Math.sin(75 * R); s.poly([[48, 4], [36, 18], [30, 15], [20, 21], [11, 14], [8, -2], [48, -4]].map(([x, y]) => [-((x - 47) * c + (y - 1) * k), -(x - 47) * k + (y - 1) * c]), M.dark, {flat: true, lift: -3}) }          // the gun's own wing lies before it: a black edge between, or red runs into red
  if (n) { if (n === 1) shape(s); else if (n < 5) return s }
  return edge(s, n)
}
// Its head from the side, its snout to the left: a high brow, a short face, the leaf on its nose, ears as wide as the brow
function skull(s, {jaw, eye, torn, bare, fur, ears = true, plain = false}) {          // plain: as an outline has it, a mouth and two fangs
  const J = jaw * (torn ? 42 : 56) * R, low = ([x, y]) => { const a = x + 1, b = y - 4, c = Math.cos(-J), k = Math.sin(-J); return [-1 + a * c - b * k, 4 + a * k + b * c] }
  if (ears) s.group(() => { s.poly([[1, -6], [4, -15], [11, -22], [13.6, -14], [11, -5], [7, -1]], M.bat, {puff: 3}); s.poly([[4, -7], [6.4, -14], [10.4, -18.4], [11, -12], [8.6, -5]], M.batEar, {puff: 3, lift: -.8}) }, M.dark, -1)
  const deep = () => s.poly([[4, 3], [-6, 3], [-12, 2.4], ...[[-11, 4.6], [-4, 4.6]].map(low)], M.throat, {flat: true, lift: .8}); if (plain) deep(); s.group(() => { if (torn) s.poly([[-1, 1], [-3, 8], [3, 10], [7, 4]], M.throat, {puff: 3, lift: -1}); if (!torn && !plain) deep(); s.poly([[4, 3], [-4, 4.6], [-11.6, 3.4], [-12.4, 5.4], [-9, 8], [-2, 9], [5, 7]].map(low), torn ? SILVER : M.bat, {puff: 3, lift: torn ? -.4 : .2}); if (!plain) s.poly([[0, 4.4], [-10, 4], [-9.6, 5.6], [-1, 6.4]].map(low), M.tongue, {flat: true, lift: -.2}) }, M.dark, -1)
  for (const [x, l] of torn ? [[-11, 3.4], [-8, 1.8], [-5.6, 1.6]] : plain ? [[-9.6, 5]] : [[-10.6, 4.4], [-6, 1.6]]) s.line([low([x, 4]), low([x - .4, 4 - l])], [1.6, .8], M.white, {lift: torn ? .4 : 2})
  s.group(() => {
    s.poly(smooth([[-6, -6], [-2, -9], [4, -9], [9.4, -5], [10, 1], [6, 4.6], [0, 4.4], [-6, 3.4], [-12, 3.4], [-14.6, 1.4], [-14, -1.6], [-10, -3]], 3), torn ? SILVER : M.bat, {puff: 5, bump: torn ? null : fur, lift: torn ? -.6 : .3})
    if (torn && !bare) { s.poly([[1, -9.6], [6, -8.4], [9, -2], [7, 4], [3, 4.6], [4, -1], [1.6, -4]], M.bat, {puff: 3, bump: fur}); s.line([[1, -9], [3.6, -4], [3, 1], [4.4, 4.6]], 1.2, M.tongue, {lift: -.6}) }
    s.poly([[-13.4, -1.4], [-16, -7], [-10.6, -3]], torn ? M.dark : M.snout, {puff: 1.6, lift: torn ? 0 : .6}) }, M.dark, -1)
  for (const [x, l] of torn ? [[-12, 5.4], [-8.4, 2.2], [-5.6, 1.6]] : plain ? [[-10.6, 6.4]] : [[-11.6, 5.6], [-6.4, 2]]) s.line([[x, 3], [x - .3, 3 + l]], [plain ? 2.6 : 1.8, .8], M.white, {lift: torn ? .8 : 2.4})
  if (torn || !eye) { s.poly([[-5.4, -4.4], [-1.6, -5], [-.6, -1.6], [-3.4, 0], [-5.8, -1.4]], M.dark, {flat: true, lift: -2}); if (bare) { s.poly([[-7.6, -2.4], [-3.4, -4.8], [1.4, -6.6], [1.2, -3], [-2, -.6], [-6.4, -.4]], M.dark, {flat: true, lift: -3}); s.line([[-8.6, -3], [-3.6, -5.8], [2, -7.8]], 1.7, SILVER, {lift: .6}); s.poly([[2.8, -4.4], [5.4, -6], [8, -4.4], [6.8, -1.4], [4.4, -.6]], M.dark, {flat: true, lift: -.6}); s.line([[-7.4, 1.4], [-2, 2.2], [3, 1.6], [9, -1.4]], 1.2, SILVER, {lift: .7}); s.line([[2.6, -8.8], [1.4, -6.4], [2.6, -4.6]], .7, M.dark, {lift: -1}); s.line([[-12.4, 0], [-10, -.8], [-9, .8]], 1.2, M.dark, {lift: -2}); s.dot(-4.4, -2.6, M.ember, 1.4, 3, 1); s.dot(-3.6, -2.8, M.ember, 2.8, 2, 2) } } else { s.dot(-5.8, -4, M.dark, -2, 6, 4); s.dot(-5.4, -4, M.eye, .4, 4, 2); s.dot(-4, -3, M.eye, -.8, 2, 1) }
}
// Half a face. It's the very head it had, same outline, same ears, only in front there's no skin on it any more: bone, fangs and an empty socket. Behind that it's still fur, and one sees the edge where it stops
function bared(s, jaw, fur) {
  const J = jaw * 56 * R, low = ([x, y]) => { const a = x + 1, b = y - 4, c = Math.cos(-J), k = Math.sin(-J); return [-1 + a * c - b * k, 4 + a * k + b * c] }
  // of the ear in front there's a rag left, the one behind is whole
  s.group(() => s.poly([[-3, -8], [-4.4, -13], [-2.6, -12], [-2, -17], [.4, -13], [1.6, -14.4], [3, -8]], M.bat, {puff: 1.6, lift: -.2}), M.dark, -1)
  s.group(() => { s.poly([[1, -6], [4, -15], [11, -22], [12, -17.4], [9.6, -15], [13.4, -13.6], [12.4, -10], [10, -9.6], [11.6, -6], [7, -1]], M.bat, {puff: 3}); s.poly([[4, -7], [6.4, -14], [9.6, -18], [8, -14], [9.4, -10], [8, -5]], M.lining, {flat: true, lift: 0}) }, M.dark, -1)
  s.group(() => { s.poly([[2, 3.4], [-6, 3], [-10, 3], ...[[-8, 4.6], [-2, 4.6]].map(low)], M.throat, {flat: true, lift: -1}); s.poly([[4, 3], [-4, 4.8], [-11.6, 3.8], [-12.6, 5.4], [-9.4, 7.4], [-2, 8], [5, 6.6]].map(low), SILVER, {puff: 3, lift: -.4}) }, M.dark, -1)
  for (const [x, l] of [[-11, 5], [-7.6, 1.8], [-5, 1.6]]) s.line([low([x, 4.4]), low([x - .4, 4.4 - l])], [1.8, .8], M.white, {lift: .6})
  s.group(() => {
    s.poly(smooth([[-6, -6], [-2, -9], [4, -9], [9.4, -5], [10, 1], [6, 4.6], [0, 4.4], [-6, 3.4], [-12, 3.4], [-14.6, 1.4], [-14, -1.6], [-10, -3]], 3), M.bat, {puff: 5, bump: fur, lift: .5})
    s.poly([...smooth([[2, 4.4], [-6, 3.4], [-12, 3.4], [-14.6, 1.4], [-14, -1.6], [-10, -3], [-6, -6], [-2, -9], [2.4, -9.4]], 3, false), [1.4, -7.4], [3.6, -5.6], [2, -3.2], [5, -1.4], [3, .6], [4.4, 2.6]], SILVER, {puff: 5, lift: .1})
  }, M.dark, -1)
  s.line([[2.8, -9], [1.8, -7.2], [4, -5.4], [2.4, -3.2], [5.4, -1.4], [3.4, .6], [4.6, 3]], 1.7, M.tongue, {lift: .2})          // the edge of its skin, raw, and it doesn't run straight
  s.poly(smooth([[-7, -1.4], [-5, -3.6], [-1.4, -5.8], [-.2, -4.4], [-1.8, -2], [-4.6, -.6]], 3), M.dark, {flat: true, lift: -3}); s.line([[-7.6, -3], [-4.8, -5.2], [-.8, -7]], 1, SILVER, {lift: 1.6}); s.poly([[-14, -.6], [-11.4, -1.8], [-11.6, .8], [-13.4, 1.4]], M.dark, {flat: true, lift: -3}); s.line([[-10, 1.8], [-5, 2], [0, 1.6]], 1, SILVER, {lift: 1})
  for (const [x, l] of [[-11.8, 9.4], [-8, 4.6], [-5.4, 1.8], [-3, 1.6]]) s.line([[x, 3], [x - .3, 3 + l]], [2.2, .8], M.white, {lift: 1.6})
}
// The ribs that lie before the barrel: it's stuck in there, among them, and its mouth isn't seen any more
const BARS = [[[-8.4, 1], [-3, -1.6], [5, -.6], [11, 4.4], [12.4, 10]], [[-7.6, 16], [-1.6, 12.8], [4.6, 13.6], [8.4, 17.6], [8, 21]], [[-7, -7], [-1, -9.6], [6, -8.6], [10.6, -3.6]], [[-9.4, -2.6], [-6, -5.4], [-2.6, -5.6]]], THIN = [3.4, 3.4, 3.2, 3, 2.8, 2.6, 2.4, 2.1, 1.8, 1.5, 1.2, 1, .8]
export function cage({sag = 0} = {}) {
  const s = new Sheet(140, 124, 46, 56); s.turn(0, 0, 14 * sag, 1, -2 * sag, 3 * sag); for (const p of BARS.slice(0, 2)) s.group(() => s.line(smooth(p, 3, false).slice(1), THIN.slice(1), SILVER, {lift: .3}), M.dark, -3); return s.straight()
}
// Its chest, torn open: the hollow is black, three thick ribs still stand across it like bars, and behind them, far below its jaw, hangs the one thing that hasn't understood yet
function opened(s, beat, sway, sag) {
  s.group(() => s.poly([[-9, -9], [-3, -12], [5, -11], [11, -4], [12, 7], [8, 17], [1, 18], [-6, 11], [-10, 0]], M.eye, {puff: 3, lift: -1.8, bump: (x, y) => .5 * (grain(x >> 1, y >> 1) - .5)}), M.tongue, -1.6)
  s.poly([[-7.4, -8], [-1, -10.4], [6, -9.4], [10, -1], [10.4, 8], [6.6, 16], [.6, 16.6], [-5, 10], [-8.4, 1]], M.dark, {flat: true, lift: -3})
  // no heart as on a playing card: a fist of meat that leans to one side, two thick pipes out of it, and the fire only in its seams
  { const g = beat, w = 1.08 + .2 * g, h = p => p.map(([x, y]) => [x * w * (1 - .26 * sag) + 1.4 - 9.4 * sag, 7.4 + 15 * sag + (y + 2) * w * (1 - .26 * sag)]); s.group(() => { s.line(h([[1.4, -7], [2.4, -11], [1.4, -16]]), [3.2, 2.6, 2.4], M.tongue, {lift: -1.8}); s.poly(smooth(h([[-4, -6.4], [-.6, -8], [3.6, -7], [5.4, -2.6], [4.2, 1.8], [1, 5], [-2.6, 4.4], [-5, .8], [-5.6, -3.4]]), 3), M.tongue, {puff: 6, lift: -1.5 + 1.6 * g}); s.line(smooth(h([[-4.6, 1], [-5, -3], [-3.4, -5.8], [-.6, -7], [2.4, -6.4]]), 3, false), 1, M.tongue, {lift: 2 + g}) }, M.dark, -3)
    for (const [way, l, n] of [[[[-3.6, -4.6], [-1, -3.4], [.2, -.6], [-1, 2.6]], 2, 1.2], [[[.2, -.6], [2.8, .4], [3.6, 2]], 1, .9], [[[-1, -3.4], [1.8, -5]], 0, .8]]) s.line(h(way), n, M.ember, {lift: l - 2.6 + 3.4 * g}) }
  // the ribs before it: thick, each its own way, with black between them. On the other side they're broken off and stand out
  for (let i = 0; i < 6; i++) { const u = i / 5, x = -5.6 - 4 * Math.sin(Math.PI * (.15 + .7 * u)), y = -9 + 23 * u; s.group(() => s.line([[x - 1.8, y], [x + 1.8, y + .6]], 3.2, SILVER, {lift: -.6}), M.dark, -2) }          // its spine, down the side of its back
  for (const p of BARS) s.group(() => s.line(smooth(p, 3, false), THIN, SILVER, {lift: .3}), M.dark, -2)
  for (const [x, y, l] of [[10, -9, 6], [12.6, 3, 7]]) s.group(() => s.line([[x, y], [x + l * .55, y - l * .5], [x + l, y - l * .2]], [2.4, 2, 1], SILVER, {lift: .4}), M.dark, -1)
  // blood close by is no spray: a few thick ribbons with one hard light on them
  for (const [x, y, l, w] of [[-4, 14, 17, 3], [2, 17, 28, 3.6], [8, 15, 14, 2.6]]) { const p = [0, .3, .6, .85, 1].map((k, i) => [x + sway * 2.4 * k * k + Math.sin(k * 4 + x) * 1.2, y + l * k]); s.line(p, [w, w * .8, w * .55, w * .5, w * .9], M.eye, {lift: -1.4}); s.line(p.slice(0, 3).map(([a, b]) => [a - .7, b]), .8, M.tongue, {lift: 1.4}); s.dot(p[4][0] - .5, p[4][1] - 1, M.tongue, 2, 1, 1) }
}
// Where the barrel presses into it, its belly gives way: a hollow, and all round it the fur stands on end. What burns in the barrel lights it from below
function dent(s, d) {
  const X = 1.4, Y = 1.6; s.poly(Array.from({length: 14}, (_, i) => { const a = i * Math.PI / 7; return [X + 8 * Math.cos(a), Y + 7.4 * Math.sin(a)] }), M.dark, {flat: true, lift: -3})
  for (const [deg, l, w] of [[166, 13, 3], [204, 16, 3.6], [238, 13.6, 3], [272, 17, 3.6], [308, 14, 3.2], [340, 13.4, 3]]) { const a = deg * R, c = Math.cos(a), k = Math.sin(a), L = l + d * c, at = (u, v) => [X + u * c - v * k, Y + .94 * (u * k + v * c)]; s.poly([at(6, -w), at(5, 0), at(6, w), at(L * .7, w * .5), at(L, -1.6), at(L * .66, -w * .7)], M.bat, {puff: 2, lift: 2.6}); s.line([at(6.4, w - .6), at(L * .7, w * .5 - .4), at(L - 1, -1.4)], .9, M.batRim, {lift: -1}) }
}
// The shot goes up through it, and it folds over the shot: its back is what's furthest away, and all that's loose hasn't come along yet: head and hips hang down on both sides of the barrel, the legs are thrown forward, the wings drag behind. The same outline from the first picture on, so that one never loses it. n: 1 only its shape on the white, 2 to 4 the light goes out in it
export const KICK = 7.4
const LINE = [-.276, -.961]          // which way the barrel points while he fires, see HOLD.aim
function folds(n) {
  const s = new Sheet(160, 132, 58, 60), u = Math.max(0, n - 2), S = [7, -15], W = [37, -31], E = [22, -3], F = [[69, -24], [66, 2], [44, 22]], J = F.map((f, i) => { const m = mix(W, f, .5), o = [[1, -3], [3, -1.5], [2.4, 1]][i]; return [m[0] + o[0], m[1] + o[1]] }), fur = (x, y) => .55 * (grain(x, y >> 1) - .5)
  const wing = (S, E, W, F, J, skin) => { s.poly(skin, M.batSkin, {flat: true}); s.line([S, E], [3.2, 2.2], M.dark); s.line([E, W], [2.2, 1.6], M.dark); F.forEach((f, i) => { s.line([W, J[i], f], [1.4, 1, .8], M.dark); s.dot(J[i][0] - .5, J[i][1] - .5, M.dark, 0, 2, 2) }) }
  // the far one hangs down on the other side of the barrel, and between it and the gun there's light
  { const S = [-9, -10], E = [-14, 5], W = [-28, 10], F = [[-36, 27], [-26, 38], [-14, 33]], J = [[-33, 19], [-27.6, 24], [-20, 22]]; wing(S, E, W, F, J, [[-9, -10], [-18, 5], W, [-33.6, 18], F[0], [-30, 28], F[1], [-20, 29], F[2], [-13.6, 22], [-11, 6]]); s.line([W, [-32, 8.4], [-33.4, 5.6]], [1.6, 1.2, .8], M.dark) }
  wing(S, E, W, F, J, [S, [16, -13], [26, -24], W, [54, -30], F[0], [61, -11], F[1], [52, 6], F[2], [30, 11], [16, 3], [10, -4]]); s.line([W, [37.6, -36], [41, -38]], [1.6, 1.2, .8], M.dark)
  // its legs, thin, thrown out, all toes spread. A moment ago they still held the barrel
  for (const [way, d] of [[[[12, -4], [22, 4], [34, 8]], 12], [[[9, -2], [17, 10], [27, 18]], 40]]) { s.line(way, [4.6, 3, 2], M.bat); const [x, y] = way[2]; for (const o of [-50, -16, 18, 50]) { const a = (d + o) * R, c = Math.cos(a), k = Math.sin(a); s.line([[x, y], [x + 4 * c, y + 4 * k], [x + 7 * c - 1.6 * k, y + 7 * k + 1.6 * c]], [1.6, 1.3, .9], M.bat) } }
  // its body, an arch over the end of the barrel
  s.poly(smooth([[-16, -4], [-15, -13], [-9, -20], [0, -23], [9, -20], [15, -12], [16, -3], [13, 4], [8, 3], [7, -3], [4, -7], [-1, -7.6], [-6, -5], [-9, 0], [-13, 0]], 3), M.bat, {puff: 5, bump: fur})
  // its head: on the side where it was, looking the way it did. It screams, its eye stands open, and its ears stand up
  { const H = [-20, -13], a = 10 * R, c = Math.cos(a), k = Math.sin(a), at = ([x, y]) => [H[0] + c * x - k * y, H[1] + k * x + c * y], ear = (deg, z, X) => { const e = deg * R, C = Math.cos(e) * z, N = Math.sin(e) * z, r = ([x, y]) => at([X + (x - 5) * C - (y + 6) * N, -5 + (x - 5) * N + (y + 6) * C]); s.poly([[1, -6], [4, -15], [11, -22], [13.6, -14], [11, -5], [7, -1]].map(r), M.bat, {puff: 2}); s.poly([[5.4, -8], [7, -14], [10.4, -18], [11, -12], [8.8, -7]].map(r), M.batEar, {flat: true}) }
    ear(-44, .8, -2); const was = [...s.m], [x, y] = s.map(H); s.m = [c, k, -k, c, x - s.ox, y - s.oy]; skull(s, {jaw: 1.24, eye: 1, torn: false, fur, ears: false, plain: n === 1})
    s.poly([[6, 1], [-3, 2.4], [-1.6, 5.4], [1, 7], [7, 7]], M.bat, {flat: true}); s.poly([[-9.4, -1.4], [-7.4, -4.6], [-2.6, -7.6], [-.6, -5], [-2.4, -1.8], [-6, -.4]], M.bat, {flat: true}); s.poly([[-7.6, -2.4], [-5.6, -4.8], [-2.6, -6.2], [-1.8, -4.6], [-3.6, -2.4]], M.eye, {flat: true}); s.m = was; ear(-18, .84, 4) }
  return burns(s, n, u)
}
// What the light does to it. Bones and body stay black; the skin between them glows, and where it lies double it's darker. An edge burns only where it looks at the fire, and even there it's broken. And the shot itself: in at the belly, a bright line through the black, and out of its back with what it took along
function burns(s, n, u) {
  const d = s.data, {w, h} = s, set = (i, m, l) => { d[i] = m; d[i + 1] = d[i + 2] = 128; d[i + 3] = Math.max(1, Math.min(255, 128 + Math.round(16 * l))) }, had = d.slice(), has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && had[(y * w + x) * 4 + 3]
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (!d[i + 3]) continue; const X = x - s.ox, Y = y - s.oy, m = had[i]; if (n === 1) { m === M.throat || m === M.tongue ? d[i + 3] = 0 : m === M.eye ? set(i, M.ember, 1.4) : set(i, M.dark, -7); continue } const v = grain(X >> 1, Y >> 1), far = Math.min(1.4, Math.hypot(X, Y) / 62)
    if (m === M.batSkin) { const f = cloud(X * .13 + 3, Y * .13 + 8, 2); if (u && f > (u === 1 ? .64 : .55) + .1 * far) { set(i, M.dark, -4); continue } const vein = Math.abs(cloud(X * .16 + 40, Y * .09 + 2, 2) - .5) < .022; set(i, M.ember, 2 - 2.6 * far - .7 * (u > 1) - (vein ? 1.6 : 0) - (v > .75 ? .5 : 0)) }
    else if (m === M.batEar) set(i, M.ember, -2.6 - .5 * (u > 1)); else if (m === M.throat || m === M.tongue) set(i, M.ember, (m === M.tongue ? .9 : .5) - .8 * u); else if (m === M.white) set(i, M.ember, 2.6 - .8 * u); else if (m === M.eye) set(i, M.ember, 2.8)
    else { const nx = !has(x + 1, y) - !has(x - 1, y), ny = !has(x, y + 1) - !has(x, y - 1), lx = -X, ly = 6 - Y, l = Math.hypot(lx, ly) || 1, on = (nx * lx + ny * ly) / l; on > .55 && v > .22 ? set(i, M.ember, 1.6 - 1.9 * far - .8 * (u > 1)) : set(i, M.dark, -4) }
  }
  // the way it took: t along it from the mouth of the barrel, q across. Inside it a clean line, behind it a torn cone
  const [a, b] = LINE; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x + .5 - s.ox, Y = y + .5 - s.oy, t = X * a + Y * b, q = X * -b + Y * a, i = (y * w + x) * 4; if (t < -KICK || t > 46) continue; const out = t - 21, far = (t + KICK) / (21 + KICK), e = out > 0 ? 2.8 + out * .34 + 5 * (cloud(t * .1 + 4, q * .5 + 9, 2) - .5) * Math.min(1, out / 8) : 1.5 + 1.5 * far + 1.6 * far * (cloud(t * .16 + 4, q * .5 + 9, 2) - .5), p = Math.abs(q)
    if (n === 1) { if (p < e - .8) out > 0 ? out < 25 && set(i, p < e * .5 ? M.white : M.ember, p < e * .5 ? 3 : 2.4) : set(i, M.white, 3); else if (p < e + 1.3 && (out < 0 || out < 21)) set(i, M.ember, out > 0 ? 1 : 2.4) }
    else if (p < e) { if (out > 22 - 5 * u || d[i + 3] && out > 6) continue; u < 2 ? set(i, p < e * (.8 - .3 * far) && !u ? M.white : M.ember, p < e * .6 ? 3 - .8 * u : 1.6 - 1.4 * u - .03 * Math.max(0, out)) : out < 0 && set(i, M.ember, -1.8) }
    else if (p < e + 1.2 && t > 4 && out < 0) set(i, M.ember, .6 - 1.2 * u)
  }
  // black scraps in it, turning over as they fly
  for (const [t, q, r] of [[25, 2.4, 2.4], [28, -3, 3], [33, 1, 2], [35, 6, 2.6], [37, -6, 2], [41, -1.6, 1.6]]) { const x = t * a - q * b * (1 + .2 * u), y = t * b + q * a - 2 * u; s.poly([[x - r, y + .4], [x + .3 * r, y - r], [x + r, y + .2 * r], [x, y + .8 * r]], M.dark, {flat: true, lift: -5}) }
  return s
}
// Only its shape, black before the fire: what's shut in by it is part of it
function shape(s) {
  const d = s.data, {w, h} = s, set = (i, m, l) => { d[i] = m; d[i + 1] = d[i + 2] = 128; d[i + 3] = 128 + Math.round(16 * l) }, out = new Uint8Array(w * h), todo = [0]; out[0] = 1
  while (todo.length) { const i = todo.pop(), x = i % w, y = (i - x) / w; for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) { const j = b * w + a; if (a >= 0 && b >= 0 && a < w && b < h && !out[j] && !d[j * 4 + 3]) { out[j] = 1; todo.push(j) } } }
  for (let j = 0; j < w * h; j++) if (!out[j]) { const r = Math.hypot(j % w - s.ox - 1, (Math.floor(j / w) - s.oy + 1) * .85) + 4 * (cloud(j % w * .4, Math.floor(j / w) * .4, 2) - .5); r < 3.6 ? set(j * 4, M.white, 3) : r < 5.4 ? set(j * 4, M.ember, 3) : set(j * 4, M.dark, -7) }
}
// Its outline: light only where the light comes from, from below on the side of the fire. All round it would be cut out of paper
function edge(s, n) {
  if (n && n < 5) return s; const {data: d, w, h} = s, has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3], out = []
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4] === M.dark && has(x, y)) { const low = !has(x, y + 1), right = !has(x + 1, y), up = !has(x, y - 1), left = !has(x - 1, y); if (low || right) out.push([x, y, low && right ? .6 : -.6]); else if (up || left) out.push([x, y, -3.4]) }
  for (const [x, y, l] of out) s.put(x, y, M.batRim, 0, 0, l); return s
}
// Its foot holds on to the barrel, before it, as a hand would: the ankle comes from the right, the ball lies on the edge, three toes go across with black between them, and round the other edge their claws. Below it the barrel is free, or nobody sees what it hangs on
export function grips({pull = 0, sag = 0} = {}) {
  const s = new Sheet(44, 48, 14, 6), on = (t, u) => [.28 * t + .96 * u, .96 * t - .28 * u], T = 8.6 + pull; s.turn(0, 0, 14 * sag, 1, 0, 9 * sag)
  s.group(() => { s.line([on(T - 6, 13), on(T - 1, 8.4)], [3, 3.6], M.bat, {lift: 1}); s.poly([on(T - 5, 4.6), on(T - 3, 8.8), on(T + 2, 9), on(T + 5, 4.6), on(T + 3, 2.6), on(T - 3.4, 2.6)], M.batArm, {puff: 3, lift: 2}) }, M.dark, -3)
  for (const o of [-4.2, 0, 4.2]) s.group(() => { s.line([on(T + o * .8, 4), on(T + o * 1.06, .4), on(T + o * 1.1, -3.4)], [2.8, 2.6, 2.2], M.batArm, {lift: 3}); s.line([on(T + o * 1.1, -4), on(T + o * 1.1 + 1.4, -6.6), on(T + o * 1.1 + 3.6, -7)], [2.2, 1.6, .8], M.claw, {lift: 2.4}) }, M.dark, -3)
  return s.straight()
}
// It doesn't want to be a gun. Its skull and its spine come off the barrel in one piece, rear up like a snake and scream into his face; what's left of its flesh holds them and tears them back. 0,0 is the front of the cylinder, drawn towards the left and turned over in the room.
// k: 0 it still lies along the barrel, 1 it's as far as it gets. lean: how the barrel stands, in degrees. shake: -1 to 1
export function rears({k = 1, jaw = 1, lean = 80, shake = 0} = {}) {
  const s = new Sheet(150, 130, 96, 100), c = Math.cos(lean * R), n = Math.sin(lean * R), along = u => [c * u, -n * u], u = shake
  const lies = [0, .2, .4, .6, .8, 1].map(v => along(6 + 56 * v)), out = [[0, -4], [4, -24], [0, -43 + u], [-10 + u, -51], [-21 + 2 * u, -44 - u], [-23 + 2 * u, -20 - u]], bend = lies.map((p, i) => mix(p, out[i], Math.min(1, k * 1.15))), way = smooth(bend, 5, false), head = [mix(along(66), [-35 + 2 * u, -10 - u], k), (90 - lean - 90) * (1 - k) - 6 * u]
  // its flesh, drawn tight between it and the barrel
  for (const [i, v, w] of [[9, .5, 3], [15, .8, 2.4], [20, .3, 3.4], [24, .62, 2]]) { const p = way[Math.min(i, way.length - 1)], b = along(8 + 54 * v), m = mix(p, b, .5); if (k > .15) { s.line([p, [m[0], m[1] + 1.4], b], [w, w * .45, w], M.eye, {lift: -1.2}); s.line([p, [m[0], m[1] + .6]], .8, M.tongue, {lift: .8}) } }
  for (let i = way.length - 2; i > 1; i -= 2) { const [a, b] = [way[i - 1], way[Math.min(way.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = [t[1], -t[0]], p = way[i], w = 5.6 - 1.8 * i / way.length; s.group(() => { s.line([[p[0] + q[0] * 2, p[1] + q[1] * 2], [p[0] + q[0] * (w + 3.4) + t[0] * 2, p[1] + q[1] * (w + 3.4) + t[1] * 2]], [2.4, .9], SILVER, {lift: .2}); s.line([[p[0] - t[0] * 1.5, p[1] - t[1] * 1.5], [p[0] + t[0] * 1.5, p[1] + t[1] * 1.5]], w, SILVER, {lift: -.3}) }, M.dark, -1) }
  for (const v of [.18, .5, .85]) { const p = way[Math.round(v * (way.length - 1))]; s.line([[p[0] + 1, p[1] + 2], [p[0] + 1.4, p[1] + 8 + 4 * v]], [2, 1], M.eye, {lift: -1}) }
  { const a = head[1] * R, z = 1 + .5 * k, [x, y] = s.map(head[0]); s.s = z; s.m = [Math.cos(a) * z, Math.sin(a) * z, -Math.sin(a) * z, Math.cos(a) * z, x - s.ox, y - s.oy]; skull(s, {jaw, eye: 1, torn: true, bare: true, fur: null}) } s.straight()
  return edge(s, 5)
}
