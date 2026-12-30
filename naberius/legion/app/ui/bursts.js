// His everyday staff becomes the grand one. He closes his fist round it, and that's what does it: from his fist a crack runs up and down. The claw at its top cramps round its stone and digs into it, the stone cracks, swells and breaks the fingers off backwards, one after the other.
// The strips with their signs are sewn to its hide, and where they're torn away the hide comes with them. Under his fist the wood splits, and one vertebra after the other is pushed out. Then stillness: in the palm of the claw, where its small face has been all along, something large presses against the skin from inside. And breaks through.
// Last the horn and the wing. What the claw was lies on the floor. He has not looked up.
// n: the picture, 24 a second. 0 is the staff as staff.js draws it, LONG the grand one as grander.js draws it. 0,0 is where its foot stands
import {MAT as M, Sheet, grain, smooth} from "./paint.js"
import {staff, crystal, visage, wood, TWIGS, SLIPS, SIGN, ORB, STANDS, END, LEG} from "./staff.js"
import {set} from "./room-life.js"
import {LIE, UNDER} from "./scene.js"
import {grander, stone, bone, hide, JAGGED, LEAF} from "./grander.js"
import {hides, HIDES} from "./hides.js"
const mix = (a, b, k) => a + (b - a) * k, two = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), clamp = k => Math.max(0, Math.min(1, k)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k) }, R = Math.PI / 180
const keys = (l, t) => { let i = 0; while (i < l.length - 1 && l[i + 1][0] <= t) i++; if (t <= l[0][0]) return l[0][1]; if (i === l.length - 1) return l[i][1]; const [a, x] = l[i], [b, y] = l[i + 1], k = (t - a) / (b - a); return Array.isArray(x) ? two(x, y, k) : mix(x, y, k) }
export const LONG = 98
// ---- the old claw: four fingers, each six points: root, two joints, and the talon in three
const chain = (p, bones, d) => { const out = [p]; for (const [a, l] of bones) { const [x, y] = out[out.length - 1]; out.push([x + d * Math.cos(a * R) * l, y - Math.sin(a * R) * l]) } return out }
const REST = {L: chain([-1.6, -101], [...END[0].arm, ...END[0].nail], -1), R: chain([1.6, -101], [...END[1].arm, ...END[1].nail], 1), F: chain([-.2, -101.6], LEG.end[0], -1), B: chain([.2, -101.6], LEG.end[1], 1)}
const CRAMP = {L: [[-1.6, -101], [-10, -105], [-12.6, -114], [-9.6, -123], [-3.6, -125.6], [0, -120.6]], R: [[1.6, -101], [9.8, -104.6], [13, -113], [10.4, -122], [4.6, -126], [1, -121]], F: [[-.2, -101.6], [-3.4, -107.6], [-5, -113], [-3, -118], [-1, -119.4], [.6, -116]], B: [[.2, -101.6], [8.6, -109], [11, -119.6], [6, -129.4], [-2, -130.4], [-6.4, -125]]}
// broken, each in its own way: the long one through the middle of its bone, one hangs straight down by its sinews, one stands off backwards, the short one lies limp before the palm
const SNAP = {B: [[.2, -101.6], [9, -112], [17.6, -121], [24, -125], [31, -121], [33.6, -112]], R: [[1.6, -101], [11, -107], [17.4, -111], [21.6, -103.6], [22, -95], [18, -88]], L: [[-1.6, -101], [-11, -106], [-18, -114.6], [-26, -119.6], [-34, -118], [-38, -111]], F: [[-.2, -101.6], [-6, -105.4], [-10.6, -101], [-12, -94.6], [-10, -89], [-6.4, -85.4]]}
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
const CRAMPS = {L: 7, R: 8, B: 9, F: 10}, SNAPS = {B: 18, R: 21, L: 24, F: 26}, DROPS = {B: 29, F: 33, L: 64, R: 64}
export const TEARS = 64          // the picture in which the skull breaks through. From here on he has it
const STONE = [[14, .3], [15, .36], [17, .36], [18, .5], [19, .47], [21, .62], [23, .57], [24, .72], [25, .68], [26, .8], [28, .76], [62, .76], [64, .84], [66, 1]]
const FRONT = [[40, -57], [41, -47], [43, -47], [44, -39], [46, -39], [47, -31], [49, -31], [50, -23], [52, -23], [53, -14], [55, -14], [56, 20]]          // how far down the wood has split: a jerk for every vertebra, and a rest after it
// the head: where its chin sits on the neck, how large it is, how far it's thrown back, how wide its jaw is torn open
const CHIN = [[63, [2, -92]], [64, [1, -95]], [65, [0, -101]], [66, [-1, -107]], [68, [0, -103]], [72, [0, -103]], [86, [1, -102.5]]], BIG = [[63, .7], [64, .8], [66, 1.05], [68, 1]], BACK = [[63, 0], [64, -4], [66, -17], [68, -13], [72, -13], [73, 5], [75, 1], [77, -8], [79, -4], [81, 5], [83, 2], [86, 0]], JAW = [[63, 0], [64, 5], [66, 13], [68, 10], [81, 10], [84, 6], [87, 0]]
const HORN = [[72, 0], [73, .34], [76, .3], [77, .62], [80, .58], [81, .92], [83, 1.03], [85, 1]], WING = [[73, 0], [74, .4], [78, .36], [79, .72], [82, .68], [84, 1.03], [86, 1]]
const poseOf = (f, n) => { const c = CRAMPS[f], b = SNAPS[f]; if (n < c) return REST[f]; if (n < b) { const k = ease((n - c + 1) / 2), t = .5 * Math.sin(n * 2.7 + c); return REST[f].map((p, i) => { const q = two(p, CRAMP[f][i], k); return i > 1 ? [q[0] + t * (i > 3 ? 0 : 1), q[1]] : q }) }
  const k = n === b ? .6 : n === b + 1 ? 1.12 : n === b + 2 ? .94 : 1; return CRAMP[f].map((p, i) => two(p, SNAP[f][i], k)) }
// ---- the papers, and what they become. They're sewn to its hide: when they're torn away, the hide comes with them in long strips, written on as hides.js draws them. t: when. from: which paper. side: to which side it flies
const RIPS = {left: {t: 27, from: 0, side: -1}, right: {t: 29, from: 2, side: 1}, narrow: {t: 31, from: 1, side: 1}, low: {t: 32, from: 3, side: -1}, behind: {t: 28, from: -1, side: -1}}
const flat = {}, texture = h => flat[h.key] ||= (() => { const s = new Sheet(24, h.long + 4, 12, 0), was = {...h}; s.m = [1, 0, 0, 1, -(h.x + h.fall[0]), -(h.y + h.fall[1]) + 1]; hides(s, {only: [h.key], back: !h.front, still: true}); return s })()
// First it's bent off the shaft like a bow, its lower end still fast; in the fourth picture that tears too, and it flies: how far it stands off from hanging, in degrees, u pictures after it began. It goes out, over the top and down, and swings out
const FLUNG = [[4, 24], [5, 86], [6, 118], [8, 112], [10, 80], [13, 34], [16, -10], [19, -20], [23, 9], [27, -5], [32, 2], [37, 0]], FAST = {left: -34, right: -30, narrow: -40, low: -12, behind: -34}
// the blows under his fist throw them out again, and so does the last one
const BLOWN = [[40, 0], [41, 14], [43, 9], [44, 24], [46, 20], [47, 32], [49, 28], [50, 34], [53, 30], [57, 12], [61, -6], [64, 2], [66, 16], [70, 6], [75, -5], [80, 2], [85, 0]]
export function strip(s, h, u, side, n, X = h.x + h.fall[0], Y = h.y + h.fall[1]) {
  const tex = texture(h), path = [], bow = u < 4; let x = X, y = Y
  if (bow) { const [bx] = wood(FAST[h.key]), end = [bx + side * 3, Math.min(FAST[h.key], Y + h.long - 6)], out = side * [9, 19, 27, 31][Math.floor(u)], a = [X - side * 5, Y]; let at = 0, was = a; for (let k = 0; k <= 1; k += .004) { const p = [(1 - k) ** 2 * a[0] + 2 * k * (1 - k) * (a[0] + out) + k * k * end[0], (1 - k) ** 2 * a[1] + 2 * k * (1 - k) * ((a[1] + end[1]) / 2 - 6) + k * k * end[1]], d = Math.hypot(p[0] - was[0], p[1] - was[1]); at += d; path.push([p[0], p[1], at, (p[0] - was[0]) / (d || 1), (p[1] - was[1]) / (d || 1)]); was = p } }
  else for (let j = 0; j < h.long + 1; j += .25) { const q = j / h.long, a = side * (keys(FLUNG, Math.max(4, u - 3.6 * q)) + keys(BLOWN, n - 2.6 * q) * (.5 + .5 * q)) * R, dx = Math.sin(a), dy = Math.cos(a); x += dx * .25; y += dy * .25; path.push([x, y, j, dx, dy]) }
  const [X0, Y0] = path[0]; s.line([[h.x, h.y], [(h.x + X0) / 2 - side, (h.y + Y0) / 2 + 1], [X0, Y0 + 1]], [2.6, 1.8, 1.6], M.lining, {lift: 2.4})
  const best = new Map(); for (const [px, py, j, dx, dy] of path) for (let c = -7; c <= 7; c += .25) { const i = ((Math.floor(j) + 1) * tex.w + Math.floor(c + 12.5)) * 4; if (!tex.data[i + 3]) continue; const [A, B] = s.map([px + c * dy, py - c * dx]), a = Math.floor(A), b = Math.floor(B), far = Math.abs(A - a - .5) + Math.abs(B - b - .5), id = a + b * 1024, was = best.get(id); if (!was || far < was[0]) best.set(id, [far, i]) }
  for (const [id, [, i]] of best) s.put(id & 1023, id >> 10, tex.data[i], 0, 0, (tex.data[i + 3] - 128) / 16)
  if (u < 6) for (let k = 0; k < 4; k++) { const [a, b, , dx, dy] = path[Math.floor(path.length * (.2 + k * .2))], yy = Y + 4 + k * 9, [wx] = wood(yy), from = [wx + side * 1.6, yy], to = [a + dy * side * -2.6, b - dx * side * -2.6]; if (u > 1.4 + (k * 3) % 4 * .9) { s.line([from, [from[0] + side * 3, yy + 3.4]], 1, M.eye, {lift: -.4}); continue } s.line([from, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + (bow ? 0 : 2)], to], [2, 1, 1.6], M.lining, {lift: k % 2 ? 2 : .6}) }          // threads that still hold it, one after the other they snap
}
const slips = (s, n) => { const P = paper(); for (const [i, p] of SLIPS.entries()) { const t = Object.values(RIPS).find(r => r.from === i).t; if (n >= t) continue; const j = n > t - 8 ? Math.round(1.4 * Math.sin(n * 2.4 + i)) : 0; lay(s, P, (x, y) => { const X = p.x + 4.4 - .045 * y; return Math.abs(x + .5 - (p.x - y * .045 - (y - p.y - p.thread) * -Math.tan(p.off * R) * 1)) < 5.4 && y > p.y - 1 && y < p.y + p.thread + p.long + 3 && isPaper(P, x, y) }, j, 0) } }
let sheetP; const paper = () => sheetP ||= staff({down: 1, up: 1, bat: true, hit: 1, sag: 1, m: 1, blink: 1, lit: 1}), isPaper = (p, x, y) => { const m = p.data[((y + p.oy) * p.w + x + p.ox) * 4]; return m === M.tome || m === M.ember || m === M.eye || m === M.dark }
// where its hide is gone it's raw, and threads still hold what has just been torn away
const flayed = (s, n) => { for (const [key, a, b, d] of [["left", -92, -62, -1], ["narrow", -86, -60, 1], ["right", -60, -34, 1], ["low", -48, -22, -1]]) { const u = n - RIPS[key].t; if (u < 0) continue; for (let y = a; y < b; y += .5) { const [cx, w] = wood(y), r = 1.1 * Math.sin(y * .8 + a), half = w / 2; for (let e = 0; e < half + r * .4; e += .5) { const [X, Y] = s.map([cx + d * (half - e), y]); s.put(Math.floor(X), Math.floor(Y), e > half - .8 ? M.eye : M.lining, 0, 0, e > half - .8 ? -1.6 : e < 1 ? 3 : grain(Math.floor(y), 5) > .7 ? .2 : 1.4) } } }
}
// ---- the wood that splits under his fist. Two long splinters spring apart where it has just burst; what's above them is spine already
function splinters(s, y, k) {
  for (const d of [-1, 1]) { const x = wood(y)[0], l = (d < 0 ? 24 : 19) * k, o = (d < 0 ? 14 : 16) * k, p = smooth([[x + d * 1.6, y + 9], [x + d * 2.6, y], [x + d * (4 + o * .3), y - l * .5], [x + d * (4 + o), y - l]], 6, false), n = p.length - 1
    s.group(() => s.line(p, p.map((_, i) => mix(4.6, .8, (i / n) ** 1.8)), M.pelt, {lift: 1}), M.batRim, -.4); s.line(p.slice(4, n - 1).map(([a, b]) => [a - d * 1.2, b + .4]), 1.4, M.stick, {lift: 2}); const [a, b] = p[Math.floor(n * .62)]; s.group(() => s.poly([[a - d, b + 2], [a + d * 8, b - 7], [a + d * 1.4, b - 3]], M.stick, {flat: true, lift: 1}), M.dark, 0) }
}
const chips = (s, n, t, x, y, count, seed, mats = [M.pelt, M.stick]) => { const k = n - t; if (k < 0) return; for (let i = 0; i < count; i++) { const v = 1.6 + 2.6 * grain(i, seed), a = -Math.PI * (.08 + .84 * grain(i, seed + 4)), fl = 3 + 7 * grain(i, seed + 9); let X = x + v * Math.cos(a) * k, Y = y + v * Math.sin(a) * k * 1.1 + .19 * k * k; const lies = Y > fl; if (lies) { const q = Math.sqrt(Math.max(0, (fl - y) / .19)); X = x + v * Math.cos(a) * Math.min(k, q + 6); Y = fl } const r = 1.4 + 1.6 * grain(i, seed + 2), w = lies ? .3 * (i % 3 - 1) : k * .5 + i; s.line([[X - r * Math.cos(w), Y - r * Math.sin(w)], [X + r * Math.cos(w), Y + r * Math.sin(w)]], [1.8, .8], mats[i % mats.length], {lift: i % 2 ? .4 : 1.6}) } }
// Its eyes while it screams: not wide open, that's a toy, but squeezed, their inner corners drawn up. The living one wet, the other a hollow with a last bit of fire on its floor
const agony = s => { const P = (p, m, l) => s.poly(p, m, {flat: true, lift: l})
  P([[2, 5], [8, 3], [13, 6], [15.4, 12], [13.8, 17.2], [10, 19.6], [3, 19.4]], M.pelt, 0); P([[2.6, 8], [6, 7.4], [14.8, 13.2], [14.4, 17], [9, 17.8], [3.4, 13.6]], M.dark, 0); P([[3.6, 9.4], [6.2, 9], [13.6, 14.4], [12.6, 16.4], [8, 15.8], [4.2, 12.8]], M.eye, .8); P([[4.2, 12], [8, 14.6], [13, 15], [12.4, 16.4], [8, 15.8], [4.2, 12.8]], M.eye, -1.4); s.dot(5, 10.6, M.white, 1); s.line([[2, 6.8], [6.2, 5.6], [11, 8.4], [15.6, 12]], 1.6, M.pelt, {lift: 3.4}); s.line([[8, 3], [9, 5]], 1, M.dark, {lift: 0})
  P([[-2, 5], [-8, 3], [-13, 6], [-15.4, 12], [-13.8, 18], [-10, 20.4], [-3, 19.4]], M.claw, -.4); P([[-2.4, 8.4], [-6.4, 7.2], [-15, 13.2], [-14.6, 18], [-9.4, 19.2], [-3.4, 14.8]], M.dark, 0); s.line([[-5.6, 15], [-9.4, 17.6], [-13, 17]], 1, RED[0], {lift: RED[1](.4)}); s.line([[-1.6, 7.2], [-6.4, 5.4], [-11, 8], [-15.8, 12.2]], 1.8, M.claw, {lift: 3.2}) }
// ---- the head. chin: where it sits on the neck, back: how far it's thrown back
const there = (s, [x, y], k, back, draw) => { const c = Math.cos(back * R), q = Math.sin(back * R), a = 1.1 * k, b = 1.06 * k; s.straight(); s.m = [-a * c, -a * q, -b * q, b * c, x + 41 * b * q, y - 41 * b * c]; s.s = a; draw(); s.straight() }
function head(s, {chin = [1, -102.5], k = 1, back = 0, jaw = 8, gaze = 0, weeps = 0, heat = .3} = {}) {
  const wild = jaw > 1 ? "scream" : "rest"
  there(s, chin, k, back, () => { s.group(() => hide(s, wild, gaze, weeps), M.batRim, -.4); s.group(() => bone(s, RED, heat, JAGGED, jaw), M.batRim, -.2); if (wild === "scream") agony(s); s.line(JAGGED.slice(0, 7), 1.4, RED[0], {lift: RED[1](.6)}); s.group(() => s.poly(LEAF, M.pelt, {flat: true, lift: 2}), M.batRim, 0); s.poly([[0, 13.4], [1.8, 17], [1, 20], [-1, 20], [-1.4, 17]], M.pelt, {flat: true, lift: 0}); for (const u of [-2.4, 1.6]) s.dot(u, 22.4, M.dark, 0, 1, 1) })
}
// The skin of the palm. Before it tears: stretched over the head that wants out, so that one sees brow, nose and open jaw through it, hollows dark, bones light. k: how far it bulges
function veiled(s, x, y, k) {
  const at = (u, v) => [x + u * k, y + v * k], P = (p, m, l) => s.poly(p.map(([u, v]) => at(u, v)), m, {flat: true, lift: l})
  s.group(() => { s.poly([[-13, -30], [-7, -36], [1, -38], [9, -35], [14, -28], [14, -18], [10, -8], [8, 4], [4, 10], [-4, 10], [-8, 4], [-11, -8], [-15, -19]].map(([u, v]) => at(u, v)), M.pelt, {puff: 6 * k, lift: 1}) }, M.batRim, -.3)
  for (const d of [-1, 1]) { P([[d * 2.2, -25], [d * 5.4, -26], [d * 11, -20], [d * 10.6, -16.4], [d * 6, -16], [d * 2.6, -20]], M.dark, 0); s.line([at(d * 1.4, -26.4), at(d * 5.4, -28), at(d * 11.8, -21.6)], 1.6, M.pelt, {lift: 4}); s.line([at(d * 12, -17), at(d * 8.4, -8), at(d * 7.6, 1)], 1.2, M.pelt, {lift: 3}) } P([[-4, -11.4], [0, -13], [4, -11.4], [5.8, -5], [5, 2.6], [1.8, 5.4], [-1.8, 5.4], [-5, 2.6], [-5.8, -5]], M.dark, 0)          // two hollows, and the mouth torn open
  s.line([at(0, -22), at(.6, -16), at(0, -13)], 1.6, M.pelt, {lift: 4}); for (const [u, a, b] of [[-3, -11.4, -6], [-.8, -12.4, 4.6], [1.8, -12, -3], [3.6, -10.4, 1.6]]) s.line([at(u, a), at(u * 1.2, b)], 1, M.lining, {lift: 1.6})          // skin that's drawn into the open mouth
  for (const [u, v, U, V] of [[-9, -33, -3, -31], [-12, -14, -8, -5], [10, -14, 7, -4], [4, -35, 10, -30]]) s.line([at(u, v), at((u + U) / 2 + .8, (v + V) / 2), at(U, V)], 1, M.eye, {lift: -1})          // where it's about to give
}
// Afterwards it lies torn open round the neck, in rags: flung up beside its jaws when it bursts, then they fall and hang. fall: 0 to 1. Threads of it still hold on to the skull
function collar(s, n, x = 2, y = -99) {
  const fall = ease((n - TEARS - 5) / 9), out = ease((n - TEARS + 1.4) / 2.4)
  for (const [up, down, long, w] of [[-152, 128, 23, 8], [-122, 112, 17, 7], [-60, 66, 18, 7], [-30, 48, 25, 8], [4, 40, 15, 6], [178, 146, 16, 6]]) { const A = mix(up, down < 90 ? down : down - (up < -90 ? 360 : 0), fall) * R, l = long * out * mix(1, .8, fall), u = [Math.cos(A), Math.sin(A)], v = [-u[1], u[0]], p = (i, j) => [x + u[0] * (3 + i) + v[0] * j, y + u[1] * (3 + i) * .9 + v[1] * j]
    s.group(() => s.poly([p(-2, -w / 2), p(l * .45, -w * .5), p(l * .7, -w * .24), p(l, -w * .1), p(l * .72, w * .2), p(l * .86, w * .46), p(l * .4, w * .46), p(-2, w / 2)], M.pelt, {flat: true, lift: 1}), M.batRim, -.3); s.poly([p(0, -w * .24), p(l * .5, -w * .28), p(l * .82, -w * .08), p(l * .5, w * .2), p(0, w * .26)], M.lining, {flat: true, lift: 1.6}); s.line([p(0, 0), p(l * .6, -w * .04)], 1, M.eye, {lift: -1}) }
}
// ---- the light that runs out of his fist: cracks in the wood, up and down
function cracks(s, up, down, hot) { for (const [to, off, d] of [[up, -.8, -1], [up * .8, 1.4, -1], [down, .4, 1]]) for (let i = 0; i < to; i += .5) { const y = -63 + d * i; if (y < -99) break; const x = wood(y)[0] + off + 1.5 * (Math.floor(i / 4) % 2 ? 1 : -1) * (.4 + .6 * grain(Math.floor(i / 4), 3)), [X, Y] = s.map([x, y]); s.put(Math.floor(X), Math.floor(Y), M.ember, 0, 0, i > to - 5 ? 3.4 : hot) } }
// The old claw on the floor: four fingers, broken off, the talons curled like the legs of a dead spider
const FALLS = {B: [25, 8, 1], R: [37, 11, 1], F: [3, 12, -1], L: [14, 11, -1]}
const fallen = (f, n) => { const t = n - DROPS[f]; if (t < 0) return null; const p = SNAP[f], [fx, fy, d] = FALLS[f], from = p[2], k = clamp(t / (f === "L" || f === "R" ? 13 : 9)), flies = burstOff(f) * 4 * k * (1 - k), y = mix(from[1], fy, k * k) - flies, x = mix(from[0], fx, k) + (f === "L" ? -30 * k * (1 - k) : 0), turn = d * k * (f === "L" || f === "R" ? 250 : 100); return p.slice(1).map(([a, b]) => { let u = a - from[0], v = b - from[1]; const c = Math.cos(turn * R), q = Math.sin(turn * R); [u, v] = [u * c - v * q, u * q + v * c]; return [x + u * .8, y + v * (k >= 1 ? .34 : 1)] }) }
const burstOff = f => (f === "L" || f === "R" ? 14 : 0)
const seg = (p, l) => p.map(([x, y]) => l(x, y))
export function bursting({n = 0, lit = 1, a = .5, b = .5} = {}) {
  const s = new Sheet(W, H, 40, 194); if (n >= LONG) { s.lay(grander({lit, a, b}), 0, 0); return s }
  const lean = keys([[56, LEAN], [64, 0]], n), old = draw => { s.turn(0, 0, lean); draw(); s.straight() }, front = keys(FRONT, n), burst = n >= TEARS, up = keys([[1, 0], [6, 40], [12, 40]], n), down = keys([[2, 0], [8, 26], [32, 26], [39, 60]], n)
  const size = keys(STONE, n), torn = f => (n < SNAPS[f] ? 0 : f === "B" ? 4 : 3), claw = f => { if (n >= DROPS[f]) return; finger(s, poseOf(f, n), {thin: f === "B" || f === "F" ? .4 : 0, torn: torn(f)}) }
  const new_ = (only, o = {}) => grander({lit, a, b, only, skins: false, ...o}), chin = keys(CHIN, n), back = keys(BACK, n) + (n > 66 && n < 73 ? 1.2 * Math.sin(n * 2.6) : 0), big = keys(BIG, n), spine = new_(["wood"]), hang = k => { const h = HIDES.find(o => o.key === k), u = n - RIPS[k].t; if (u >= 0) strip(s, h, u, RIPS[k].side, n) }
  const top = ([x, y], up, k = 1) => [x + up * k * Math.sin(back * R), y - up * k * Math.cos(back * R)]
  if (n >= 73) s.lay(new_(["wing"], {wings: keys(WING, n)}), 0, 0)
  for (const k of ["behind", "low", "narrow"]) hang(k)
  if (!burst) old(() => claw("B"))
  // under his fist
  if (front > -56) { lay(s, spine, (x, y) => y < front && y > -57); if (front < 8) old(() => shaft(s, front, -2)) } else old(() => shaft(s, -62, -2))
  if (front < 8) old(() => { if (front < -31) twig(s, TWIGS[0]); if (front < -49) twig(s, TWIGS[1]); s.group(() => s.poly([[-2, -3], [2, -3], [.6, 5], [-.6, 5]], M.iron, {puff: 1.6, lift: .6}), M.dark) })
  // above it: the old wood with its sinews, then the raw neck
  if (n < 62) old(() => { s.group(() => { shaft(s, -106, -57); if (n < 27) twig(s, TWIGS[2]); twig(s, TWIGS[3]) }, M.rim, 0); wraps(s) }); else lay(s, spine, (x, y) => y <= -57 && y > chin[1] - 4)
  if (n < 58) old(() => flayed(s, n))
  if (n >= 3 && n < 62) old(() => cracks(s, up, front > -56 ? 0 : down, n < 14 ? 1.6 : .6))
  if (front > -56 && front < 8) old(() => splinters(s, front, 1))
  slips(s, n); for (const k of ["left", "right"]) hang(k)
  if (!burst) old(() => {
    claw("L"); claw("R"); if (n < 50) s.group(() => s.poly([[-2.6, -91], [2, -91], [3.6, -97], [5, -102], [2, -106.4], [-3.6, -106], [-5.6, -102], [-4, -97]], M.pelt, {puff: 4, lift: .8}), M.batRim, -.7)
  })
  // the stone
  if (n < 15) old(() => { const c = crystal({k: 1, turn: .4, lit, s0: 1, s1: clamp(n / 10), s2: clamp((n - 4) / 8), s3: clamp((n - 6) / 6), s4: 1}), [X, Y] = s.map([ORB[0], ORB[1] + 6 * ease((n - 7) / 3)]); s.lay(c, Math.round(X) - s.ox, Math.round(Y) - s.oy) })
  else if (!burst) stone(s, 40 + 4, 194 + Math.round(-105 - 20 * size), {a: 1, b: 1, open: 2.2, red: RED, big: size})
  if (!burst) old(() => {
    if (n < 50) { const q = keys([[4, 1], [6, .55], [12, .3], [30, .1], [49, 0]], n), wide = keys([[4, .76], [12, .84], [49, 1]], n), c = Math.cos(lean * R), v = Math.sin(lean * R); s.turn(0, 0, lean, wide, -.5 * c + 92 * v, -.5 * v - 92 * c); visage(s, q, {mouth: n < 7 ? 0 : 1, blink: n < 5 ? 1 : 0, nick: 0, wide: n < 5 ? 0 : 1, beat: 1, red: RED}); s.turn(0, 0, lean) }
    else veiled(s, -.5, -92, keys([[50, .62], [54, .8], [56, .76], [60, .95], [61, .92], [63, 1.06]], n))
    claw("F")
  })
  for (const f of ["B", "F", "R", "L"]) { const l = fallen(f, n); if (l) s.group(() => { s.line(l.slice(0, 2), [3.4, 3], M.pelt, {lift: 1}); s.line(l.slice(1), [3.2, 2.4, 1.6, .7], M.claw, {tone: (x, y, t) => -1.6 + t}) }, M.batRim, -.7) }
  if (burst) {
    collar(s, n); if (n >= 72) lay(s, new_(["bone"], {horn: keys(HORN, n)}), (x, y) => x > 8 || y < -150)
    head(s, {chin, k: big, back, jaw: keys(JAW, n), gaze: -1, weeps: clamp((n - 68) / 10)}); const [X, Y] = top(chin, 49.5, big); stone(s, 40 + Math.round(X + 1), 194 + Math.round(Y), {a, b, open: 2.2, red: RED, big: size, turn: back})
  }
  old(() => { chips(s, n, 13, 3, -118, 5, 3, [M.ember, M.eye]); chips(s, n, 18, 6, -126, 6, 11, [M.ember, M.claw]); for (const [i, t] of [41, 44, 47, 50, 53].entries()) chips(s, n, t, 0, -50 + i * 9, 5, 20 + i); chips(s, n, TEARS, 2, -108, 12, 40, [M.pelt, M.lining, M.eye]) })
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
  for (let n = 0; n <= LONG; n++) { const jolt = [5, 13, 41, 44, 47, 50, 53, 64].includes(n); set(a, HOLDS.elbow, [HOLDS.wrist[0], HOLDS.wrist[1] + (jolt ? 1 : 0)], "staff", FIST); if (n === TEARS) on(); s.event = {key: "burst" + n, make: () => bursting({n}), x: 40, y: 194, once: true}; seen(n); yield 1 }
}
