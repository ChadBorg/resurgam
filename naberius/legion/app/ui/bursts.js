// His everyday staff becomes the grand one. He closes his fist round it, and that's what does it: from his fist a crack runs up and down. The claw at its top cramps round its stone and digs into it, the stone cracks, swells and breaks the fingers off backwards, one after the other.
// The strips with their signs are sewn to its hide, and where they're torn away the hide comes with them. Under his fist the wood splits, and one vertebra after the other is pushed out. Then stillness: in the palm of the claw, where its small face has been all along, something large presses against the skin from inside. And breaks through.
// Last the horn and the wing. What the claw was lies on the floor. He has not looked up.
// n: the picture, 24 a second. 0 is the staff as staff.js draws it, LONG the grand one as grander.js draws it. 0,0 is where its foot stands
import {MAT as M, Sheet, grain, smooth} from "./paint.js"
import {staff, crystal, visage, wood, TWIGS, SLIPS, SIGN, ORB, STANDS, END, LEG} from "./staff.js"
import {set} from "./room-life.js"
import {LIE, UNDER} from "./scene.js"
import {grander, stone, bone, hide, JAGGED, LEAF} from "./grander.js"
const mix = (a, b, k) => a + (b - a) * k, two = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), clamp = k => Math.max(0, Math.min(1, k)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k) }, R = Math.PI / 180
const keys = (l, t) => { let i = 0; while (i < l.length - 1 && l[i + 1][0] <= t) i++; if (t <= l[0][0]) return l[0][1]; if (i === l.length - 1) return l[i][1]; const [a, x] = l[i], [b, y] = l[i + 1], k = (t - a) / (b - a); return Array.isArray(x) ? two(x, y, k) : mix(x, y, k) }
export const LONG = 96
// ---- the old claw: four fingers, each six points: root, two joints, and the talon in three
const chain = (p, bones, d) => { const out = [p]; for (const [a, l] of bones) { const [x, y] = out[out.length - 1]; out.push([x + d * Math.cos(a * R) * l, y - Math.sin(a * R) * l]) } return out }
const REST = {L: chain([-1.6, -101], [...END[0].arm, ...END[0].nail], -1), R: chain([1.6, -101], [...END[1].arm, ...END[1].nail], 1), F: chain([-.2, -101.6], LEG.end[0], -1), B: chain([.2, -101.6], LEG.end[1], 1)}
const CRAMP = {L: [[-1.6, -101], [-11, -107], [-12.6, -118], [-9, -128.6], [-2.4, -131.4], [.8, -126]], R: [[1.6, -101], [10.6, -106], [12, -117], [8.6, -127], [3, -130.4], [-.6, -125.4]], F: [[-.2, -101.6], [-3.4, -107.4], [-3.4, -114], [-2.4, -119], [-1.4, -122], [-1, -124]], B: [[.2, -101.6], [10, -113], [10.6, -126], [4.6, -135], [-3, -135], [-6, -129]]}
// broken backwards: where a finger never goes
const SNAP = {L: [[-1.6, -101], [-12, -105], [-22, -110], [-31.6, -105], [-35.6, -98], [-36, -90]], R: [[1.6, -101], [12, -104], [21, -111], [30.4, -109], [36, -102.6], [37, -95]], F: [[-.2, -101.6], [-5, -106], [-9.6, -102], [-12.6, -97], [-14, -93], [-14, -89]], B: [[.2, -101.6], [9, -112], [16, -123], [26, -130], [33.6, -129], [38, -123.6]]}
const LEAN = STANDS, W = 132, H = 210, RED = [M.ember, l => l + .9]
const lay = (s, p, test, dx = 0, dy = 0, wet = false) => {          // only that part of another sheet; where flesh was cut it's red
  const {w, h, ox, oy, data} = p, has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 0
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!has(x, y) || !test(x - ox, y - oy)) continue; const i = (y * w + x) * 4, X = x - ox + Math.round(dx) + s.ox, Y = y - oy + Math.round(dy) + s.oy; if (X < 0 || Y < 0 || X >= s.w || Y >= s.h) continue
    if (wet && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => has(x + a, y + b) && !test(x + a - ox, y + b - oy))) s.put(X, Y, M.eye, 0, 0, -1); else { s.data.set(data.subarray(i, i + 4), (Y * s.w + X) * 4); if (s.mask) { s.mask[Y * s.w + X] = 1; const b = s.box; b[0] = Math.min(b[0], X); b[1] = Math.min(b[1], Y); b[2] = Math.max(b[2], X); b[3] = Math.max(b[3], Y) } } }
}
// One finger. torn: 0 whole, else how many dots it stands apart at its second joint: bone comes out there, and two sinews still hold
function finger(s, p, {thin = 0, torn = 0, at = 2, lit = 0} = {}) {
  const limb = (a, b) => { for (let i = a + 1; i <= b; i++) s.line([p[i - 1], p[i]], [3.6 - thin * .4, 3], M.pelt, {lift: .2, tone: (x, y, t) => (Math.floor(t * 3) % 2 ? 1.6 : -.4)}) }, knob = ([x, y]) => s.poly([[x - 2.7, y], [x, y - 2.7], [x + 2.7, y], [x, y + 2.7]], M.pelt, {flat: true, lift: 2}), nail = q => s.line(q, [3.2, 2.4, 1.6, .7], M.claw, {tone: (x, y, t) => -2.2 + t * 1.1})
  if (!torn) { s.group(() => { limb(0, 2); knob(p[1]); knob(p[2]); nail(p.slice(2)) }, M.batRim, -.7); return }
  const [a, b] = [p[at - 1], p[at]], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / n, (b[1] - a[1]) / n], end = [b[0] - u[0] * torn, b[1] - u[1] * torn], q = p.slice(at).map(([x, y], i) => [x + u[0] * 1.4, y + u[1] * 1.4 + torn * .4])
  for (const d of [-1.2, 1.4]) s.line([[end[0] - u[1] * d, end[1] + u[0] * d], [(end[0] + q[0][0]) / 2 - u[1] * d * 1.8, (end[1] + q[0][1]) / 2 + 1.4], [q[0][0] - u[1] * d, q[0][1] + u[0] * d]], 1, M.eye, {lift: d < 0 ? .4 : -1})
  s.group(() => { if (at === 2) s.line([q[0], q[1]], [3, 2.6], M.claw, {tone: (x, y, t) => -2 + t}); nail(q) }, M.batRim, -.7)
  s.group(() => { s.line([p[0], ...p.slice(1, at), end], [3.6, 3.4, 3], M.pelt, {lift: .2}); knob(p[1]) }, M.batRim, -.7)
  s.line([[end[0] - u[0] * 2, end[1] - u[1] * 2], end], [3.4, 3], M.eye, {lift: -.6}); s.line([end, [end[0] + u[0] * 4.4 - u[1], end[1] + u[1] * 4.4 + u[0]]], [2.6, .8], M.claw, {lift: 2})          // the splintered end of the bone, out of red flesh
}
// The black wood between two heights, as staff.js draws it. w: how much of its width is left
const shaft = (s, y0, y1, dx = 0) => { for (let y = y0; y < y1; y += .5) { const [cx, w] = wood(y), half = Math.max(.6, w / 2); for (let a = -half; a <= half; a += .5) { const [X, Y] = s.map([cx + a + dx, y]); s.put(Math.floor(X), Math.floor(Y), M.pelt, a / half * .8, 0, a < -half + 1.1 ? 2.2 : grain(Math.floor(cx + a) >> 1, Math.floor(y) >> 2) > .8 ? -1.4 : 0) } } }
const twig = (s, [y, , p]) => { const l = [[wood(y)[0], y], ...p]; for (let i = 1; i < l.length; i++) for (let k = 0; k <= 1; k += .08) { const [x, Y0] = two(l[i - 1], l[i], k), w = 1.1 - .35 * (i - 1 + k); for (let a = -w; a <= w; a += .5) { const [X, Y] = s.map([x + a, Y0]); s.put(Math.floor(X), Math.floor(Y), M.pelt, 0, 0, .6) } } }
const wraps = s => { for (const [x, k] of [[-1.8, .9], [1.6, 1], [.2, .8]]) for (let y = -94; y < -94 + 24 * k; y += .5) { const [X, Y] = s.map([wood(y)[0] + x * (1 - .3 * (y + 94) / 24) + .8 * Math.sin(y * .3 + x), y]); s.put(Math.floor(X), Math.floor(Y), M.coat, 0, 0, x < 0 ? 1 : -.4) } for (let i = 0; i < 6; i++) { const y = -70 + i * 2.4, x = wood(y)[0]; s.line([[x - 2.8, y], [x + 2.8, y - 1.2]], 1.4, M.coat, {lift: i % 2 ? -.6 : .8}) } }
// ---- when what happens
const CRAMPS = {L: 8, R: 9, B: 10, F: 11}, SNAPS = {B: 20, R: 22, L: 25, F: 27}, DROPS = {B: 70, R: 73, F: 77, L: 80}
export const TEARS = 62          // the picture in which the skull breaks through. From here on he has it
const STONE = [[15, .3], [16, .36], [19, .36], [20, .5], [21, .47], [22, .6], [24, .57], [25, .7], [26, .67], [27, .8], [29, .76], [60, .76], [62, .84], [64, 1]]
const FRONT = [[38, -57], [39, -46], [41, -46], [42, -36], [44, -36], [45, -27], [47, -27], [48, -18], [50, -18], [51, -9], [53, -9], [54, 12]]          // how far down the wood has split
const CROWN = [[60, -113], [61, -114], [62, -123], [63, -140], [64, -151], [65, -149], [67, -145], [69, -146]], BIG = [[60, .5], [62, .72], [64, 1.04], [66, 1]], JAW = [[61, 0], [62, 4], [64, 10], [66, 8], [78, 8], [82, 5], [84, 0]]
const HORN = [[70, 0], [71, .34], [74, .3], [75, .62], [78, .58], [79, .9], [81, 1.03], [83, 1]], WING = [[71, 0], [72, .4], [76, .36], [77, .72], [80, .68], [82, 1.03], [84, 1]]
const poseOf = (f, n) => { const c = CRAMPS[f], b = SNAPS[f]; if (n < c) return REST[f]; if (n < b) { const k = ease((n - c + 1) / 2), t = .5 * Math.sin(n * 2.7 + c); return REST[f].map((p, i) => { const q = two(p, CRAMP[f][i], k); return i > 1 ? [q[0] + t * (i > 3 ? 0 : 1), q[1]] : q }) }
  const k = n === b ? .6 : n === b + 1 ? 1.12 : n === b + 2 ? .94 : 1; return CRAMP[f].map((p, i) => two(p, SNAP[f][i], k)) }
// ---- a strip with its signs. p: its middle line from where it's fast, w: how wide, sign: which one, glow: how much its signs burn, skin: 0 the paper it was, 1 skin, raw at its edge
function strip(s, p, {w = 5, sign = 0, glow = 0, skin = 0, seed = 0, from = 0} = {}) {
  const at = [0]; for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const long = at[at.length - 1], S = SIGN[sign], done = new Set()
  for (let j = 0; j < long; j += .35) { let i = 1; while (i < at.length - 1 && at[i] < j) i++; const k = (j - at[i - 1]) / (at[i] - at[i - 1] || 1), [x, y] = two(p[i - 1], p[i], k), ux = (p[i][0] - p[i - 1][0]) / (at[i] - at[i - 1] || 1), uy = (p[i][1] - p[i - 1][1]) / (at[i] - at[i - 1] || 1), r = Math.floor(j), end = r - long + 7, wide = w * (end > 0 ? 1 - .09 * end : 1), root = Math.max(0, 1 - j / 5)
    for (let c = -wide / 2 - root * 1.4; c <= wide / 2 + root * 1.4; c += .4) { const C = Math.floor(c + w / 2), out = c < -wide / 2 + 1 || c > wide / 2 - 1, X = Math.floor(s.map([x - uy * c, y + ux * c])[0]), Y = Math.floor(s.map([x - uy * c, y + ux * c])[1]); if (end > 0 && grain(C + seed * 5, 3) * 7 < end - 1) continue; if (skin && out && grain((r >> 1) + seed * 9, C + 2) > .82) continue
      const f = r >= from && c > -1.5 && c < 1.5 && (S[(r - from) % (S.length + 2)] || "")[Math.min(2, Math.max(0, Math.floor(c + 1.5)))] === "#", id = X * 512 + Y; if (f) done.add(id); else if (done.has(id)) continue
      if (f && glow > .1) s.put(X, Y, M.ember, 0, 0, -1.4 + 3 * glow); else if (f) s.put(X, Y, M.eye, 0, 0, -2.4); else if (!skin) s.put(X, Y, M.tome, 0, 0, out ? .6 : -.8); else s.put(X, Y, out ? (c < 0 ? M.lining : M.pelt) : M.lining, 0, 0, out ? (c < 0 ? 3 : 1.4) : -.6 - (grain(r >> 2, C) > .7 ? 1.4 : 0)) } }
}
// the four of them: where they're fast, how they stand while they're torn off, and how they hang afterwards
const PULL = [{t: 28, taut: [[-3, -72], [-14, -84], [-27, -92], [-39, -101]]}, {t: 31, taut: [[4, -68], [15, -77], [27, -81], [41, -90]]}, {t: 33, taut: [[4, -46], [17, -50], [30, -48], [44, -53]]}, {t: 35, taut: [[-3, -38], [-14, -42], [-26, -39], [-37, -43]]}]
const HANG = [[[-4, -54], [-8, -42], [-10, -28], [-13, -12]], [[5, -56], [10, -44], [11, -30], [16, -16]], [[4, -53], [13, -46], [18, -34], [19, -22]], [[-3, -53], [-13, -47], [-19, -38], [-20, -27]]]
const restSlip = p => [[p.x, p.y + p.thread], [p.x + Math.tan((90 - (90 - p.off)) * R) * p.long * .5, p.y + p.thread + p.long * .5], [p.x + Math.tan(p.off * R) * p.long, p.y + p.thread + p.long]]
function strips(s, n) {
  for (const [i, p] of SLIPS.entries()) { const {t, taut} = PULL[i], k = clamp((n - t + 1) / 3), glow = n < 14 ? .25 : clamp(.25 + (n - 14) / 14) * (n > 50 ? .6 : 1)
    if (n < t) { const l = restSlip(p), j = n > t - 6 ? 1.2 * Math.sin(n * 2.4 + i) : 0; s.line([[p.x, p.y], [p.x, p.y + p.thread]], 1, M.tome, {lift: .4}); strip(s, l.map(([x, y], q) => [x + j * q * .7, y]), {w: p.w, sign: p.sign, glow, seed: i, from: 2}); continue }
    const full = smooth(taut, 6, false), free = clamp((n - t - 7) / 5), hang = smooth(HANG[i].map(([x, y], q) => [x + q * 1.6 * Math.sin((n - t) * .32 - q * .7) * Math.exp(-(n - t - 9) / 22), y]), 6, false), path = free ? full.map((v, q) => two(v, hang[q], ease(free))) : full.slice(0, Math.max(3, Math.round(full.length * (.55 + .45 * k)))).map(([x, y], q) => [x, y + .5 * Math.sin(n * 2.9 + q)])
    strip(s, path, {w: p.w + 1.6, sign: p.sign, glow, skin: 1, seed: i, from: 12}) }
}
// ---- the wood that splits under his fist. Two long splinters spring apart where it has just burst; what's above them is spine already
function splinters(s, y, k, seed = 0) {
  for (const d of [-1, 1]) { const x = wood(y)[0], l = (d < 0 ? 25 : 19) * k, o = (d < 0 ? 13 : 15) * k, p = smooth([[x + d * 1.4, y + 7], [x + d * 2.2, y], [x + d * (3 + o * .4), y - l * .55], [x + d * (3 + o), y - l]], 5, false)
    s.group(() => s.line(p, p.map((_, i) => mix(4.4, .9, (i / (p.length - 1)) ** 1.6)), M.pelt, {lift: .6}), M.batRim, -.4); s.line(p.slice(3).map(([a, b]) => [a - d * 1, b + .4]), 1.2, M.stick, {lift: 1.6}); const [a, b] = p[11]; s.line([[a, b], [a + d * 5, b - 1], [a + d * 7.4, b - 4]], [2, .8], M.stick, {lift: .6}) }
}
const chips = (s, n, t, x, y, count, seed, mats = [M.pelt, M.stick]) => { const k = n - t; if (k < 0) return; for (let i = 0; i < count; i++) { const v = 1.6 + 2.6 * grain(i, seed), a = -Math.PI * (.08 + .84 * grain(i, seed + 4)), fl = 3 + 7 * grain(i, seed + 9); let X = x + v * Math.cos(a) * k, Y = y + v * Math.sin(a) * k * 1.1 + .19 * k * k; const lies = Y > fl; if (lies) { const q = Math.sqrt(Math.max(0, (fl - y) / .19)); X = x + v * Math.cos(a) * Math.min(k, q + 6); Y = fl } const r = 1.4 + 1.6 * grain(i, seed + 2), w = lies ? .3 * (i % 3 - 1) : k * .5 + i; s.line([[X - r * Math.cos(w), Y - r * Math.sin(w)], [X + r * Math.cos(w), Y + r * Math.sin(w)]], [1.8, .8], mats[i % mats.length], {lift: i % 2 ? .4 : 1.6}) } }
// ---- the head
const there = (s, x, crown, k, draw) => { s.straight(); s.m = [-1.1 * k, 0, 0, 1.06 * k, x, crown]; s.s = 1.1 * k; draw(); s.straight() }
function head(s, {x = 1, crown = -146, k = 1, jaw = 8, gaze = 0, weeps = 0, heat = .3} = {}) {
  const wild = jaw > 1 ? "scream" : "rest"
  there(s, x, crown, k, () => { s.group(() => hide(s, wild, gaze, weeps), M.batRim, -.4); s.group(() => bone(s, RED, heat, JAGGED, jaw), M.batRim, -.2); s.line(JAGGED.slice(0, 7), 1.4, RED[0], {lift: RED[1](.6)}); s.group(() => s.poly(LEAF, M.pelt, {flat: true, lift: 2}), M.batRim, 0); s.poly([[0, 13.4], [1.8, 17], [1, 20], [-1, 20], [-1.4, 17]], M.pelt, {flat: true, lift: 0}); for (const u of [-2.4, 1.6]) s.dot(u, 22.4, M.dark, 0, 1, 1) })
}
// The skin of the palm. Before it tears: stretched over the head that wants out, so that one sees brow, nose and open jaw through it, hollows dark, bones light. k: how far it bulges
function veiled(s, x, y, k) {
  const at = (u, v) => [x + u * k, y + v * k], P = (p, m, l) => s.poly(p.map(([u, v]) => at(u, v)), m, {flat: true, lift: l})
  s.group(() => { s.poly([[-13, -30], [-7, -36], [1, -38], [9, -35], [14, -28], [14, -18], [10, -8], [8, 4], [4, 10], [-4, 10], [-8, 4], [-11, -8], [-15, -19]].map(([u, v]) => at(u, v)), M.pelt, {puff: 6 * k, lift: 1}) }, M.batRim, -.3)
  for (const d of [-1, 1]) { P([[d * 2.4, -20], [d * 10, -26], [d * 10.6, -21], [d * 6, -17.4]], M.dark, 0); s.line([at(d * 1.6, -21.6), at(d * 6, -26.4), at(d * 11.6, -28)], 1.4, M.pelt, {lift: 4}) } P([[-5.6, -10], [0, -12], [5.6, -10], [5.4, 0], [2, 4], [-2, 4], [-5.4, 0]], M.dark, 0)          // two hollows, and the mouth
  s.line([at(0, -22), at(.6, -16), at(0, -13)], 1.6, M.pelt, {lift: 4}); for (const [u, a, b] of [[-3.4, -10.4, -5], [-1, -11.4, 3.4], [1.6, -11, 2.8], [3.8, -10, -4.6]]) s.line([at(u, a), at(u * 1.2, b)], 1, M.lining, {lift: 1.6})          // skin that's drawn into the open mouth
  for (const [u, v, U, V] of [[-9, -33, -3, -31], [-12, -14, -8, -5], [10, -14, 7, -4], [4, -35, 10, -30]]) s.line([at(u, v), at((u + U) / 2 + .8, (v + V) / 2), at(U, V)], 1, M.eye, {lift: -1})          // where it's about to give
}
// Afterwards it lies torn open round the neck, in rags that stand away from it, the way it burst; threads still hold
function collar(s, n, x = 2, y = -101) {
  const k = n < TEARS + 6 ? 1 : mix(1, .55, clamp((n - TEARS - 6) / 16)), rag = (p, m, l) => s.group(() => s.poly(p, m, {flat: true, lift: l}), M.batRim, -.4)
  for (const [a, long, w] of [[-172, 17, 6], [-146, 15, 6], [-40, 14, 6], [-12, 18, 6.4], [14, 12, 5.6], [166, 12, 5.6]]) { const A = (a + (a < -90 || a > 90 ? -1 : 1) * (1 - k) * 58) * R, u = [Math.cos(A), Math.sin(A)], v = [-u[1], u[0]], b = [x + u[0] * 3, y + u[1] * 3], p = (i, j) => [b[0] + u[0] * i + v[0] * j, b[1] + u[1] * i + v[1] * j + (1 - k) * i * .3]; rag([p(0, -w / 2), p(long * .5, -w * .42), p(long, -.6), p(long * .62, w * .2), p(long * .8, w * .5), p(0, w / 2)], M.pelt, .6); s.line([p(1, 0), p(long * .5, .4), p(long * .8, -.4)], 1.8, M.lining, {lift: 1.8}) }
}
// ---- the light that runs out of his fist: cracks in the wood, up and down
function cracks(s, up, down, hot) { for (const [to, off, d] of [[up, -.8, -1], [up * .8, 1.4, -1], [down, .4, 1]]) for (let i = 0; i < to; i += .5) { const y = -63 + d * i; if (y < -99) break; const x = wood(y)[0] + off + 1.5 * (Math.floor(i / 4) % 2 ? 1 : -1) * (.4 + .6 * grain(Math.floor(i / 4), 3)), [X, Y] = s.map([x, y]); s.put(Math.floor(X), Math.floor(Y), M.ember, 0, 0, i > to - 5 ? 3.4 : hot) } }
// The old claw on the floor: four fingers, broken off, the talons curled like the legs of a dead spider
const FALLS = {B: [30, 6, 1], R: [22, 2, 1], F: [-12, 7, -1], L: [-22, 3, -1]}
const fallen = (f, n) => { const t = n - DROPS[f]; if (t < 0) return null; const p = SNAP[f], [fx, fy, d] = FALLS[f], from = p[2], k = clamp(t / 9), y = mix(from[1], fy, k * k), x = mix(from[0], fx, k), turn = d * (k * 100 + (k >= 1 ? 0 : 0)); return p.slice(1).map(([a, b], i) => { let u = a - from[0], v = b - from[1]; const c = Math.cos(turn * R), q = Math.sin(turn * R); [u, v] = [u * c - v * q, u * q + v * c]; return [x + u * .8, y + v * (k >= 1 ? .34 : 1)] }) }
const seg = (p, l) => p.map(([x, y]) => l(x, y))
export function bursting({n = 0, lit = 1, a = .5, b = .5} = {}) {
  const s = new Sheet(W, H, 40, 194); if (n >= LONG) { s.lay(grander({lit, a, b}), 0, 0); return s }
  const lean = keys([[54, LEAN], [62, 0]], n), old = draw => { s.turn(0, 0, lean); draw(); s.straight() }, front = keys(FRONT, n), burst = n >= TEARS, up = keys([[2, 0], [7, 40], [12, 40]], n), down = keys([[3, 0], [9, 26], [30, 26], [37, 60]], n)
  const size = keys(STONE, n), F = Object.fromEntries(["L", "R", "F", "B"].map(f => [f, burst ? null : poseOf(f, n)])), torn = f => (n < SNAPS[f] ? 0 : 3)
  const new_ = (only, o = {}) => grander({lit, a, b, only, ...o}), crown = keys(CROWN, n), spine = new_(["wood"])
  if (n >= 71) s.lay(new_(["wing"], {wings: keys(WING, n)}), 0, 0)
  if (!burst) old(() => finger(s, F.B, {thin: .4, torn: torn("B")}))
  // under his fist
  if (front > -56) { lay(s, spine, (x, y) => y < front && y > -57); if (front < 8) old(() => shaft(s, front, -2)) } else old(() => shaft(s, -62, -2))
  if (front < 8) old(() => { if (front < -31) twig(s, TWIGS[0]); if (front < -49) twig(s, TWIGS[1]); s.group(() => s.poly([[-2, -3], [2, -3], [.6, 5], [-.6, 5]], M.iron, {puff: 1.6, lift: .6}), M.dark) })
  // above it: the old wood with its sinews, then the raw neck
  if (n < 60) old(() => { s.group(() => { shaft(s, -106, -57); if (n < 30) twig(s, TWIGS[2]); twig(s, TWIGS[3]) }, M.rim, 0); wraps(s) }); else lay(s, spine, (x, y) => y <= -57 && y > crown + 38)
  if (n >= 4 && n < 60) old(() => cracks(s, up, front > -56 ? 0 : down, n < 14 ? 1.6 : .6))
  if (front > -56 && front < 8) old(() => splinters(s, front, 1))
  old(() => strips(s, n))
  if (!burst) old(() => {
    finger(s, F.L, {torn: torn("L")}); finger(s, F.R, {torn: torn("R")})
    if (n < 48) s.group(() => s.poly([[-2.6, -91], [2, -91], [3.6, -97], [5, -102], [2, -106.4], [-3.6, -106], [-5.6, -102], [-4, -97]], M.pelt, {puff: 4, lift: .8}), M.batRim, -.7)
  })
  // the stone
  const [ox, oy] = [mix(4.4, 2, ease((n - 56) / 8)), burst ? crown + 6 - 21 * size - (size < 1 ? 0 : -9) : -105 - 20 * size]
  if (n < 16) old(() => { const c = crystal({k: 1, turn: .4, lit, s0: 1, s1: clamp(n / 10), s2: clamp((n - 4) / 8), s3: clamp((n - 6) / 6), s4: 1}), [X, Y] = s.map(ORB); s.lay(c, Math.round(X) - s.ox, Math.round(Y) - s.oy) })
  else if (!burst) stone(s, 40 + Math.round(ox), 194 + Math.round(oy), {a: 1, b: 1, open: 2.2, red: RED, size})
  if (!burst) old(() => {
    if (n < 48) { const q = keys([[4, 1], [6, .55], [12, .3], [30, .1], [47, 0]], n), big = keys([[4, .76], [12, .84], [47, 1]], n), c = s.m.slice(); s.turn(0, 0, lean, big, -.5 + 92 * Math.sin(lean * R), -92 * Math.cos(lean * R)); s.m[4] = -.5 * 1 + 92 * Math.sin(lean * R); s.m[5] = -92 * Math.cos(lean * R); visage(s, q, {mouth: n < 7 ? 0 : 1, blink: n < 5 ? 1 : 0, nick: 0, wide: n < 5 ? 0 : 1, beat: 1, red: RED}); s.m = c; s.turn(0, 0, lean) }
    else veiled(s, -.5, -92, keys([[48, .62], [52, .8], [54, .76], [58, .95], [59, .92], [61, 1.06]], n))
    finger(s, F.F, {thin: .4, torn: torn("F")})
  })
  if (burst) {
    collar(s, n); for (const f of ["B", "R", "L", "F"]) { const l = fallen(f, n); if (!l) finger(s, seg(SNAP[f], (x, y) => [x + 3 + (x > 0 ? 2 : -3), y + 3 + Math.abs(x) * .16]), {thin: f === "B" || f === "F" ? .4 : 0, torn: 4}); else s.group(() => { s.line(l.slice(0, 2), [3.4, 3], M.pelt, {lift: 1}); s.line(l.slice(1), [3.2, 2.4, 1.6, .7], M.claw, {tone: (x, y, t) => -1.6 + t}) }, M.batRim, -.7) }
    if (n >= 70) lay(s, new_(["bone"], {horn: keys(HORN, n)}), (x, y) => x > 8 || y < -150)
    head(s, {crown, k: keys(BIG, n), jaw: keys(JAW, n), gaze: -1, weeps: clamp((n - 66) / 10)}); s.lay(new_(["stone"]), 0, crown + 146)
  }
  old(() => { chips(s, n, 14, 3, -118, 5, 3, [M.ember, M.eye]); chips(s, n, 20, 6, -126, 6, 11, [M.ember, M.claw]); for (const [i, t] of [38, 41, 44, 47, 50].entries()) chips(s, n, t, 0, -50 + i * 9, 5, 20 + i); chips(s, n, TEARS, 2, -108, 12, 40, [M.pelt, M.lining, M.eye]) })
  return s
}
// ---- what the room does with it: he reads, his hand leaves the book and closes round the staff, and what happens in it happens because he squeezes. His nearest head looks at it once. Then he lets go, takes the book again and turns a page
export const HOLDS = {elbow: [57, -43], wrist: [75, -63]}
const TO = [[[61, -54], [45, -39], "swing", {}, 2], [[61, -56], [63, -36], "swing", {}, 2], [[60, -52], [74, -46], "swing", {}, 1], [[57, -45], [76, -58], "staff", {up: true, whole: 0, own: [19, -13], loose: 2}, 2], [HOLDS.elbow, HOLDS.wrist, "staff", {up: true, whole: 0, own: [17, -11], loose: 1}, 1]]
const OTHER = {elbow: [54, -48], wrist: [30, -50]}, LOW = {x: 7, y: -38}, FIST = {whole: 0, up: true, own: [17, -11], loose: 0}
export function* bursts(me, {called = () => false, on = () => {}, seen = () => {}} = {}) {
  const {s} = me, {left: l, armL: a, armR: r, book: k} = s, B = {x: k.x, y: k.y}, RR = {elbow: [...r.elbow], wrist: [...r.wrist]}
  me.hush("left", "armR"); me.stop("stone"); let i = 0
  for (const [e, w, what, o, long] of TO) { set(a, e, w, what, o); const q = ease(++i / TO.length); set(r, two(RR.elbow, OTHER.elbow, q), two(RR.wrist, OTHER.wrist, q), q > .3 ? "hold" : r.what); Object.assign(k, {x: Math.round(mix(B.x, LOW.x, q)), y: Math.round(mix(B.y, LOW.y, q))}); yield long }
  s.gone_staff = true
  for (let n = 0; n <= LONG; n++) { const jolt = [6, 14, 38, 41, 44, 47, 50, 62].includes(n); set(a, HOLDS.elbow, [HOLDS.wrist[0], HOLDS.wrist[1] + (jolt ? 1 : 0)], "staff", FIST); if (n === TEARS) on(); s.event = {key: "burst" + n, make: () => bursting({n}), x: 40, y: 194, once: true}; seen(n); yield 1 }
}
