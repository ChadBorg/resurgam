// The one that didn't stop, close to us, with the barrel in its chest. 0,0 is where the mouth of the barrel lies.
// It's held, not hanging there: one wing is pulled open, the other lies at its side, its head is thrown back and one sees its throat. The arm of the wing goes down to the elbow and far up to the wrist, and from there the fingers fan out, as with a real one.
import {MAT as M, Sheet, smooth, grain, cloud} from "./paint.js"
import {SILVER} from "./revolver.js"
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), R = Math.PI / 180
// n: 0 alive, 1 only its shape before the fire, 2 to 4 the light goes through it, 5 what's left of it. pull: how it strains, -1 to 1. jaw: how far its mouth is open. eye: it sees. sag: 1 all its weight hangs. beat: what still beats in there. sway: how what hangs from it hangs
export function prey({n = 0, pull = 0, jaw = 1, eye = 1, sag = 0, beat = 0, sway = 0} = {}) {
  const s = new Sheet(140, 124, 46, 56), torn = n === 5, d = pull, drop = 9 * sag, tilt = 14 * sag, S = [8, -11], W = [40 + 2 * d, -25 - 3 * d + 12 * sag], E = [22, 5 + 3 * sag], F = [[70 + 2 * d, -13 - 2 * d + 22 * sag], [65 + d, 12 + 20 * sag], [45, 25 + 13 * sag]], J = F.map((f, i) => { const m = mix(W, f, .52), o = [[1.5, -2.5], [2.5, -1], [1.5, 0]][i]; return [m[0] + o[0], m[1] + o[1]] }), hip = [11, 15]
  s.turn(0, 0, tilt, 1, -6 * sag, drop)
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
    for (const [x, f] of [[3, 0], [11, 1]]) s.line([[x + 1, 15], [x + 2 + f, 21], [x + 1 + 2 * f, 26]], [4, 2.6, 2], M.bat, {lift: .2})
    s.poly(body, M.bat, {puff: 6, bump: fur, lift: torn ? 0 : .7}); if (!torn) { s.poly([[-6, -12], [0, -15], [6, -10], [8, -2], [6, 3], [7.6, 10], [4, 14], [0, 8], [-4, 1]], M.batArm, {puff: 5, lift: .3, bump: (x, y) => 1.1 * (grain(x, y >> 2) - .5)}); for (const [x, y] of [[-4, -6], [-3.4, -2.4], [-2, 1.2]]) s.line([[x - 2, y + 1], [x + 2, y - .6], [x + 6, y + 1], [x + 10, y - .4]], 1, M.batArm, {lift: -1.8}) }
  }, M.dark, -1)
  if (torn) opened(s, beat, sway)
  // ---- its head, thrown back: or fallen on its shoulder
  const [hx, hy, hd] = torn ? [-7 + 1 * sag, -20 + 5 * sag, 50 - 128 * sag] : [-5, -22 - .6 * d, 34 + 7 * d]
  const was = [...s.m]; { const c = Math.cos((hd + tilt) * R), k = Math.sin((hd + tilt) * R), [a, b] = s.map([hx, hy]); s.m = [c, k, -k, c, a - s.ox, b - s.oy] }
  skull(s, {jaw, eye, torn, fur}); s.m = was
  // its mane, over the seam of head and body, or it would be a ball on an egg
  if (!torn) s.group(() => { for (const [x, y, a, l] of [[-9, -13, 150, 7], [-6, -16, 128, 8], [-2.4, -17.4, 100, 8], [1.4, -17, 76, 8], [5, -15, 52, 8], [8, -12, 30, 7]]) { const c = Math.cos(a * R), k = Math.sin(a * R); s.poly([[x - 2.6 * k, y - 3 + 2.6 * c], [x + 2.6 * k, y - 3 - 2.6 * c], [x + l * c, y - 3 + l * k]], M.bat, {puff: 2, lift: .9}) } }, M.dark, -1)
  s.straight(); if (n && n < 5) through(s, n)
  return edge(s, n)
}
// Its head from the side, its snout to the left: a high brow, a short face, the leaf on its nose, ears as wide as the brow
function skull(s, {jaw, eye, torn, bare, fur}) {
  const J = jaw * 42 * R, low = ([x, y]) => { const a = x + 1, b = y - 4, c = Math.cos(-J), k = Math.sin(-J); return [-1 + a * c - b * k, 4 + a * k + b * c] }
  s.group(() => { s.poly([[1, -6], [4, -15], [11, -22], [13.6, -14], [11, -5], [7, -1]], M.bat, {puff: 3}); s.poly([[4, -7], [6.4, -14], [10.4, -18.4], [11, -12], [8.6, -5]], M.batEar, {puff: 3, lift: -.8}) }, M.dark, -1)
  s.group(() => { s.poly([[-1, 1], [-3, 8], [3, 10], [7, 4]], M.throat, {puff: 3, lift: -1}); s.poly([[4, 3], [-4, 4.6], [-11.6, 3.4], [-12.4, 5.4], [-9, 8], [-2, 9], [5, 7]].map(low), torn ? SILVER : M.bat, {puff: 3, lift: torn ? -.4 : .2}); s.poly([[0, 4.4], [-10, 4], [-9.6, 5.6], [-1, 6.4]].map(low), M.tongue, {flat: true, lift: -.2}) }, M.dark, -1)
  for (const [x, l] of [[-11, 3.4], [-8, 1.8], [-5.6, 1.6]]) s.line([low([x, 4]), low([x - .4, 4 - l])], [1.6, .8], M.white, {lift: .4})
  s.group(() => {
    s.poly(smooth([[-6, -6], [-2, -9], [4, -9], [9.4, -5], [10, 1], [6, 4.6], [0, 4.4], [-6, 3.4], [-12, 3.4], [-14.6, 1.4], [-14, -1.6], [-10, -3]], 3), torn ? SILVER : M.bat, {puff: 5, bump: torn ? null : fur, lift: torn ? -.6 : .3})
    if (torn && !bare) { s.poly([[1, -9.6], [6, -8.4], [9, -2], [7, 4], [3, 4.6], [4, -1], [1.6, -4]], M.bat, {puff: 3, bump: fur}); s.line([[1, -9], [3.6, -4], [3, 1], [4.4, 4.6]], 1.2, M.tongue, {lift: -.6}) }
    s.poly([[-13.4, -1.4], [-16, -7], [-10.6, -3]], torn ? M.dark : M.snout, {puff: 1.6, lift: torn ? 0 : .6}) }, M.dark, -1)
  for (const [x, l] of [[-12, 5.4], [-8.4, 2.2], [-5.6, 1.6]]) s.line([[x, 3], [x - .3, 3 + l]], [1.8, .8], M.white, {lift: .8})
  if (torn || !eye) { s.poly([[-5.4, -4.4], [-1.6, -5], [-.6, -1.6], [-3.4, 0], [-5.8, -1.4]], M.dark, {flat: true, lift: -2}); if (bare) { s.poly([[-7.6, -2.4], [-3.4, -4.8], [1.4, -6.6], [1.2, -3], [-2, -.6], [-6.4, -.4]], M.dark, {flat: true, lift: -3}); s.line([[-8.6, -3], [-3.6, -5.8], [2, -7.8]], 1.7, SILVER, {lift: .6}); s.poly([[2.8, -4.4], [5.4, -6], [8, -4.4], [6.8, -1.4], [4.4, -.6]], M.dark, {flat: true, lift: -.6}); s.line([[-7.4, 1.4], [-2, 2.2], [3, 1.6], [9, -1.4]], 1.2, SILVER, {lift: .7}); s.line([[2.6, -8.8], [1.4, -6.4], [2.6, -4.6]], .7, M.dark, {lift: -1}); s.line([[-12.4, 0], [-10, -.8], [-9, .8]], 1.2, M.dark, {lift: -2}); s.dot(-4.4, -2.6, M.ember, 1.4, 3, 1); s.dot(-3.6, -2.8, M.ember, 2.8, 2, 2) } } else { s.dot(-5.8, -4, M.dark, -2, 6, 4); s.dot(-5.4, -4, M.eye, .4, 4, 2); s.dot(-4, -3, M.eye, -.8, 2, 1) }
}
// Its chest, open like a gate: the ribs broken outwards, dark behind them, and in the dark the one thing that hasn't understood yet
function opened(s, beat, sway) {
  s.group(() => s.poly([[-8, -10], [-2, -14], [5, -12], [10, -4], [11, 6], [7, 14], [1, 14], [-5, 7], [-9, -2]], M.eye, {puff: 3, lift: -1.6, bump: (x, y) => .5 * (grain(x >> 1, y >> 1) - .5)}), M.tongue, -1)
  s.poly([[-5, -8], [0, -10], [5, -7], [8, 0], [8, 7], [4, 11], [0, 9], [-4, 2]], M.dark, {flat: true, lift: -3})
  s.line([[-1, -10], [1.6, -3], [3, 4], [4.6, 11]], 2.2, SILVER, {lift: -2, tone: (x, y) => (y % 3 ? 0 : -1.6)})
  // no heart as on a playing card: a fist of meat that leans to one side, two thick pipes out of it, and the fire only in its seams
  { const g = beat, w = 1 + .16 * g, h = p => p.map(([x, y]) => [x * w - .6, -2 + (y + 2) * w]); s.group(() => { s.line(h([[1.4, -7], [2.4, -11], [5.6, -13.4]]), [3.4, 2.8, 2.6], M.tongue, {lift: -1.2}); s.line(h([[-1.6, -7], [-3, -10.6]]), [2.6, 2.2], M.tongue, {lift: -.8}); s.poly(smooth(h([[-4, -6.4], [-.6, -8], [3.6, -7], [5.4, -2.6], [4.2, 1.8], [1, 5], [-2.6, 4.4], [-5, .8], [-5.6, -3.4]]), 3), M.tongue, {puff: 5, lift: -.9 + .9 * g}) }, M.dark, -2)
    for (const [way, l, n] of [[[[-3.6, -4.6], [-1, -3.4], [.2, -.6], [-1, 2.6]], 2, 1.2], [[[.2, -.6], [2.8, .4], [3.6, 2]], 1, .9], [[[-1, -3.4], [1.8, -5]], 0, .8]]) s.line(h(way), n, M.ember, {lift: l - 2.4 + 2.6 * g}) }
  for (const [d, list] of [[-1, [[-7, -9, 7], [-7.4, -4, 9], [-6, 1, 9], [-3.6, 6, 8]]], [1, [[6, -10, 7], [9, -5, 9], [10, 1, 9], [9, 7, 7]]]]) for (const [x, y, l] of list) s.group(() => s.line([[x, y], [x + d * l * .55, y - l * .42], [x + d * l, y + l * .1]], [2, 1.7, 1], SILVER, {lift: .4}), M.dark, -1)
  // blood close by is no spray: a few thick ribbons with one hard light on them
  for (const [x, y, l, w] of [[-5, 8, 20, 3], [0, 13, 30, 3.6], [7, 12, 17, 2.6]]) { const p = [0, .3, .6, .85, 1].map((k, i) => [x + sway * 2.4 * k * k + Math.sin(k * 4 + x) * 1.2, y + l * k]); s.line(p, [w, w * .8, w * .55, w * .5, w * .9], M.eye, {lift: -1.4}); s.line(p.slice(0, 3).map(([a, b]) => [a - .7, b]), .8, M.tongue, {lift: 1.4}); s.dot(p[4][0] - .5, p[4][1] - 1, M.tongue, 2, 1, 1) }
}
// The shot goes through it: bones and body stay black, the skin between them glows, brightest near the hole
function through(s, n) {
  const d = s.data, hole = 2.4 + 1.1 * n; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const i = (y * s.w + x) * 4; if (!d[i + 3]) continue; const X = x - s.ox, Y = y - s.oy, r = Math.hypot(X - 1, (Y + 1) * .85) + 5 * (cloud(X * .4 + 11, Y * .4 + 6, 2) - .5), v = grain(X >> 1, Y >> 1), put = (m, l) => { d[i] = m; d[i + 1] = d[i + 2] = 128; d[i + 3] = 128 + Math.round(16 * l) }
    if (n === 1) { r < 4.4 ? put(M.white, 3) : r < 6.4 ? put(M.ember, 3) : put(M.dark, -7); continue }
    if (r < hole) { d[i + 3] = 0; continue }
    if (d[i] === M.batSkin) { const far = Math.min(1.4, Math.hypot(X, Y) / 62), f = cloud(X * .13 + 3, Y * .13 + 8, 2); if (n > 2 && f > (n === 3 ? .64 : .55) + .1 * far) { d[i + 3] = 0; continue } const vein = Math.abs(cloud(X * .16 + 40, Y * .09 + 2, 2) - .5) < .022; put(M.ember, 2.2 - 3.4 * far - .7 * (n === 4) - (vein ? 1.8 : 0) - (v > .75 ? .5 : 0)) }
    else r < hole + 1.6 && v > .25 ? put(M.white, 2.4) : r < hole + 3.4 || Math.abs(cloud(X * .2 + 9, Y * .2 + 4, 2) - .5) < .02 && r < 6 + 5 * n ? put(M.ember, 2.4 - .08 * r) : put(M.dark, -4)
  }
}
// Its outline: light only where the light comes from, from below on the side of the fire. All round it would be cut out of paper
function edge(s, n) {
  if (n && n < 5) return s; const {data: d, w, h} = s, has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3], out = []
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4] === M.dark && has(x, y)) { const low = !has(x, y + 1), right = !has(x + 1, y), up = !has(x, y - 1), left = !has(x - 1, y); if (low || right) out.push([x, y, low && right ? .6 : -.6]); else if (up || left) out.push([x, y, -3.4]) }
  for (const [x, y, l] of out) s.put(x, y, M.batRim, 0, 0, l); return s
}
// Its feet hold on to the barrel, before it
export function grips({pull = 0, sag = 0} = {}) { const s = new Sheet(40, 40, 12, 4); s.turn(0, 0, 14 * sag, 1, 0, 9 * sag); const on = (t, u) => [.44 * t + .9 * u, .9 * t - .44 * u]; for (const [t, a] of [[25, -7], [17, 7]]) for (const o of [-3.4, 0, 3.4]) s.group(() => { const e = -Math.sign(a); s.line([on(t + pull * .4, a), on(t + o * .7, a * .3), on(t + o, e * 4)], [2.6, 2.2, 1.8], M.bat, {lift: 1}); s.line([on(t + o, e * 4), on(t + o * 1.1 + 1.4, e * 6.4), on(t + o * 1.1 + 3.4, e * 6.6)], [1.6, 1.2, .8], M.claw, {lift: -.4}) }, M.dark, -1); return s.straight() }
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
