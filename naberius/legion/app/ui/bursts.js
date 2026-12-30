// His everyday staff becomes the grand one. He closes his fist round it, and that's what does it: from his fist a crack runs up and down. The claw at its top cramps round its stone and digs into it, the stone cracks, swells and breaks the fingers off backwards, one after the other.
// The strips with their signs are sewn to its hide, and where they're torn away the hide comes with them. Under his fist the wood splits, and one vertebra after the other is pushed out. Then stillness: in the palm of the claw, where its small face has been all along, something large presses against the skin from inside. And breaks through.
// Last the horn and the wing. What the claw was lies on the floor. He has not looked up.
// n: the picture, 24 a second. 0 is the staff as staff.js draws it, LONG the grand one as grander.js draws it. 0,0 is where its foot stands
import {MAT as M, Sheet, grain, smooth} from "./paint.js"
import {staff, crystal, visage, wood, TWIGS, SLIPS, SIGN, ORB, STANDS, END, LEG} from "./staff.js"
import {set} from "./room-life.js"
import {LIE, UNDER} from "./scene.js"
import {grander, stone, LEAF} from "./grander.js"
import {hides, HIDES} from "./hides.js"
const mix = (a, b, k) => a + (b - a) * k, two = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), clamp = k => Math.max(0, Math.min(1, k)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k) }, R = Math.PI / 180
const keys = (l, t) => { let i = 0; while (i < l.length - 1 && l[i + 1][0] <= t) i++; if (t <= l[0][0]) return l[0][1]; if (i === l.length - 1) return l[i][1]; const [a, x] = l[i], [b, y] = l[i + 1], k = (t - a) / (b - a); return Array.isArray(x) ? two(x, y, k) : mix(x, y, k) }
export const LONG = 98
// ---- the old claw: four fingers, each six points: root, two joints, and the talon in three
const chain = (p, bones, d) => { const out = [p]; for (const [a, l] of bones) { const [x, y] = out[out.length - 1]; out.push([x + d * Math.cos(a * R) * l, y - Math.sin(a * R) * l]) } return out }
const REST = {L: chain([-1.6, -101], [...END[0].arm, ...END[0].nail], -1), R: chain([1.6, -101], [...END[1].arm, ...END[1].nail], 1), F: chain([-.2, -101.6], LEG.end[0], -1), B: chain([.2, -101.6], LEG.end[1], 1)}
const CRAMP = {L: [[-1.6, -101], [-10, -105], [-12.6, -114], [-9.6, -123], [-3.6, -125.6], [0, -120.6]], R: [[1.6, -101], [9.8, -104.6], [13, -113], [10.4, -122], [4.6, -126], [1, -121]], F: [[-.2, -101.6], [-3.4, -107.6], [-5, -113], [-3, -118], [-1, -119.4], [.6, -116]], B: [[.2, -101.6], [8.6, -109], [11, -119.6], [6, -129.4], [-2, -130.4], [-6.4, -125]]}
// broken, each in its own way: the long one through the middle of its bone, one hangs straight down by its sinews, one stands off backwards, the short one lies limp before the palm
const SNAP = {B: [[.2, -101.6], [9, -112], [17.6, -121], [24, -125], [31, -121], [33.6, -112]], R: [[1.6, -101], [10.6, -106.4], [16.6, -104], [18.4, -95.6], [17.6, -87.6], [13.4, -82.4]], L: [[-1.6, -101], [-11, -105], [-20, -110], [-28, -112], [-35, -107], [-36, -99]], F: [[-.2, -101.6], [-6, -105.4], [-10.6, -101], [-12, -94.6], [-10, -89], [-6.4, -85.4]]}
// the one that doesn't let go: the stone grows in its grip, and it's forced open with it, its talon still dug in
const CLASP = [[-1.6, -101], [-11.4, -106], [-14.6, -115.4], [-12, -125], [-6.4, -130.6], [-.6, -128]]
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
const CRAMPS = {L: 7, R: 8, B: 9, F: 10}, SNAPS = {B: 18, R: 21, L: 61, F: 24}, DROPS = {B: 23, F: 26, L: 62, R: 53}
export const TEARS = 64          // the picture in which the skull breaks through. From here on he has it
const STONE = [[14, .3], [15, .36], [17, .36], [18, .5], [19, .47], [21, .62], [23, .57], [24, .72], [25, .68], [26, .8], [28, .76], [62, .76], [64, .84], [66, 1]]
const FRONT = [[40, -57], [41, -47], [43, -47], [44, -39], [46, -39], [47, -31], [49, -31], [50, -23], [52, -23], [53, -14], [55, -14], [56, 20]]          // how far down the wood has split: a jerk for every vertebra, and a rest after it
// the head: where its chin sits on the neck, how large it is, how far it's thrown back, how wide its jaw is torn open
const CHIN = [[63, [2, -92]], [64, [1, -95]], [65, [0, -101]], [66, [-1, -107]], [68, [0, -103]], [72, [0, -103]], [86, [1, -102.5]]], BIG = [[63, .74], [64, .86], [66, 1.12], [68, 1.06], [80, 1.03], [86, 1]], BACK = [[63, 0], [64, -2], [66, -9], [68, -6], [71, -6], [75, 1.4], [80, -1.4], [86, 0]], JAW = [[63, 0], [64, 5], [66, 13], [68, 10], [81, 10], [84, 6], [87, 0]]
const HORN = [[72, 0], [73, .34], [76, .3], [77, .62], [80, .58], [81, .92], [83, 1.03], [85, 1]], WING = [[73, 0], [74, .4], [78, .36], [79, .72], [82, .68], [84, 1.03], [86, 1]]
const poseOf = (f, n) => { const c = CRAMPS[f], b = SNAPS[f]; if (n < c) return REST[f]; if (n < b) { const k = ease((n - c + 1) / 2), t = .5 * Math.sin(n * 2.7 + c); const grip = f === "L" ? CRAMP.L.map((p, i) => two(p, CLASP[i], ease((keys(STONE, n) - .36) / .4))) : CRAMP[f]; return REST[f].map((p, i) => { const q = two(p, grip[i], k); return i > 1 ? [q[0] + t * (i > 3 ? 0 : 1), q[1]] : q }) }
  const k = n === b ? .6 : n === b + 1 ? 1.12 : n === b + 2 ? .94 : 1; return (f === "L" ? CLASP : CRAMP[f]).map((p, i) => two(p, SNAP[f][i], k)) }
// ---- the papers, and what they become. They're sewn to its hide: when they're torn away, the hide comes with them in long strips, written on as hides.js draws them. t: when. from: which paper. side: to which side it flies
const RIPS = {broad: {t: 27, from: [0], side: -1}, short: {t: 31, from: [1, 2], side: 1}, low: {t: 33, from: [3], side: -1}, long: {t: 28, from: [], side: -1}}
const flat = {}, texture = h => flat[h.key] ||= (() => { const s = new Sheet(24, h.long + 4, 12, 0), was = {...h}; s.m = [1, 0, 0, 1, -(h.x + h.fall[0]), -(h.y + h.fall[1]) + 1]; hides(s, {only: [h.key], back: !h.front, still: true}); return s })()
// First it's bent off the shaft like a bow, its lower end still fast; in the fourth picture that tears too, and it flies: how far it stands off from hanging, in degrees, u pictures after it began. It goes out, over the top and down, and swings out
const FAR = {broad: .4, long: .34, low: .6, short: .8, narrow: .9}          // the long ones don't fly as far, the room ends there
const FLUNG = [[4, 24], [5, 86], [6, 118], [8, 112], [10, 80], [13, 34], [16, -10], [19, -20], [23, 9], [27, -5], [32, 2], [37, 0]], FAST = {broad: -34, short: -34, low: -12, long: -34}
// the blows under his fist throw them out again, and so does the last one
const BLOWN = [[40, 0], [41, 14], [43, 9], [44, 24], [46, 20], [47, 32], [49, 28], [50, 34], [53, 30], [57, 12], [61, -6], [64, 2], [66, 16], [70, 6], [75, -5], [80, 2], [85, 0]]
export function strip(s, h, u, side, n, {X = h.x + h.fall[0], Y = h.y + h.fall[1], tied = true, signs = 99} = {}) {          // tied: whether its tendon holds it, signs: down to which row they have burnt into it
  const tex = texture(h), path = [], bow = u < 4; let x = X, y = Y
  if (bow) { const [bx] = wood(FAST[h.key]), end = [bx + side * 3, Math.min(FAST[h.key], Y + h.long - 6)], out = side * [9, 19, 27, 31][Math.floor(u)], a = [X - side * 5, Y]; let at = 0, was = a; for (let k = 0; k <= 1; k += .004) { const p = [(1 - k) ** 2 * a[0] + 2 * k * (1 - k) * (a[0] + out) + k * k * end[0], (1 - k) ** 2 * a[1] + 2 * k * (1 - k) * ((a[1] + end[1]) / 2 - 6) + k * k * end[1]], d = Math.hypot(p[0] - was[0], p[1] - was[1]); at += d; path.push([p[0], p[1], at, (p[0] - was[0]) / (d || 1), (p[1] - was[1]) / (d || 1)]); was = p } }
  else for (let j = 0; j < h.long + 1; j += .25) { const q = j / h.long, a = side * (keys(FLUNG, Math.max(4, u - 3.6 * q)) * FAR[h.key] + keys(BLOWN, n - 2.6 * q) * (.4 + .6 * q) * (h.long > 40 ? .6 : 1)) * R, dx = Math.sin(a), dy = Math.cos(a); x += dx * .25; y += dy * .25; path.push([x, y, j, dx, dy]) }
  const [X0, Y0] = path[0]; if (tied) s.line([[h.x, h.y], [(h.x + X0) / 2 - side, (h.y + Y0) / 2 + 1], [X0, Y0 + 1]], [2.6, 1.8, 1.6], M.lining, {lift: 2.4})
  const best = new Map(); for (const [px, py, j, dx, dy] of path) for (let c = -7; c <= 7; c += .25) { const i = ((Math.floor(j) + 1) * tex.w + Math.floor(c + 12.5)) * 4; if (!tex.data[i + 3]) continue; const [A, B] = s.map([px + c * dy, py - c * dx]), a = Math.floor(A), b = Math.floor(B), far = Math.abs(A - a - .5) + Math.abs(B - b - .5), id = a + b * 1024, was = best.get(id); if (!was || far < was[0]) best.set(id, [far, i]) }
  for (const [id, [, i]] of best) { const m = tex.data[i], blank = (m === M.ember || m === M.eye) && Math.floor(i / 4 / tex.w) > signs; s.put(id & 1023, id >> 10, blank ? M.pelt : m, 0, 0, blank ? 0 : (tex.data[i + 3] - 128) / 16) }
  if (u < 6) for (let k = 0; k < 4; k++) { const [a, b, , dx, dy] = path[Math.floor(path.length * (.2 + k * .2))], yy = Y + 4 + k * 9, [wx] = wood(yy), from = [wx + side * 1.6, yy], to = [a + dy * side * -2.6, b - dx * side * -2.6]; if (u > 1.4 + (k * 3) % 4 * .9) { s.line([from, [from[0] + side * 3, yy + 3.4]], 1, M.eye, {lift: -.4}); continue } s.line([from, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + (bow ? 0 : 2)], to], [2, 1, 1.6], M.lining, {lift: k % 2 ? 2 : .6}) }          // threads that still hold it, one after the other they snap
}
const slips = (s, n) => { const P = paper(); for (const [i, p] of SLIPS.entries()) { const t = Object.values(RIPS).find(r => r.from.includes(i)).t; if (n >= t) continue; const j = n > t - 8 ? Math.round(1.4 * Math.sin(n * 2.4 + i)) : 0; lay(s, P, (x, y) => { const X = p.x + 4.4 - .045 * y; return Math.abs(x + .5 - (p.x - y * .045 - (y - p.y - p.thread) * -Math.tan(p.off * R) * 1)) < 5.4 && y > p.y - 1 && y < p.y + p.thread + p.long + 3 && isPaper(P, x, y) }, j, 0) } }
let sheetP; const paper = () => sheetP ||= staff({down: 1, up: 1, bat: true, hit: 1, sag: 1, m: 1, blink: 1, lit: 1}), isPaper = (p, x, y) => { const m = p.data[((y + p.oy) * p.w + x + p.ox) * 4]; return m === M.tome || m === M.ember || m === M.eye || m === M.dark }
// where its hide is gone it's raw, and threads still hold what has just been torn away
const flayed = (s, n, front) => { for (const [key, a, b, d] of [["broad", -92, -62, -1], ["short", -86, -60, 1], ["short", -60, -34, 1], ["low", -48, -22, -1]]) { const u = n - RIPS[key].t; if (u < 0) continue; for (let y = a; y < b; y += .5) { if (y > -57 && y < front) continue; const [cx, w] = wood(y), r = 1 + 1.3 * Math.sin(y * .8 + a), half = w / 2; for (let e = 0; e < half + r * .5; e += .5) { const [X, Y] = s.map([cx + d * (half - e), y]); s.put(Math.floor(X), Math.floor(Y), e > half - .8 ? M.eye : M.lining, 0, 0, e > half - .8 ? -1.6 : e < 1 ? 3 : grain(Math.floor(y), 5) > .7 ? .2 : 1.4) } } }
}
// ---- the wood that splits under his fist: it peels away from the backbone to both sides, black outside, pale and torn inside, each strip of it rooted in what is still whole below. y: how far down it has split, k: how far the two stand off
function splinters(s, y, k) {
  for (const [d, long, w] of [[-1, 23, 5.4], [1, 19, 5]]) { const x = wood(y)[0], p = smooth([[x + d * .8, y + 10], [x + d * 2, y + 2], [x + d * (2 + 6 * k), y - 5 * k - 2], [x + d * (2 + long * .72 * k), y - 6 * k - long * .4 * (1 - k)], [x + d * (3 + long * k), y + 1 - long * (1 - k)]], 6, false), n = p.length - 1
    s.group(() => s.line(p, p.map((_, i) => mix(w, .8, (i / n) ** 1.9)), M.pelt, {lift: 1}), M.batRim, 0); s.line(p.slice(3, n - 2).map(([a, b], i) => [a - d * .6 * Math.max(0, 1 - i / 9), b - 1.4]), [2.2, 2, 1.6, 1.4, 1], M.stick, {lift: 3.4})
    for (const [q, l, e] of [[.42, 7, -.5], [.6, 5.4, .1], [.76, 4, .5]]) { const [a, b] = p[Math.floor(n * q)]; s.poly([[a - d * 1.6, b - 1], [a + d * l * (.4 + e * .4), b - l], [a + d * 1.4, b - .4]], M.stick, {flat: true, lift: 2.4}) } }          // fibres that tore out of it
  s.line([[wood(y)[0], y + 1], [wood(y + 7)[0] + .8, y + 5], [wood(y + 13)[0] - .4, y + 12]], [2, 1, .6], M.stick, {lift: 1.6})          // and it goes on splitting
}
const chips = (s, n, t, x, y, count, seed, mats = [M.pelt, M.stick]) => { const k = n - t; if (k < 0) return; for (let i = 0; i < count; i++) { const v = 1.6 + 2.6 * grain(i, seed), a = -Math.PI * (.08 + .84 * grain(i, seed + 4)), fl = 3 + 7 * grain(i, seed + 9); let X = x + v * Math.cos(a) * k, Y = y + v * Math.sin(a) * k * 1.1 + .19 * k * k; const lies = Y > fl; if (lies) { const q = Math.sqrt(Math.max(0, (fl - y) / .19)); X = x + v * Math.cos(a) * Math.min(k, q + 6); Y = fl } const r = 1.4 + 1.6 * grain(i, seed + 2), w = lies ? .3 * (i % 3 - 1) : k * .5 + i; s.line([[X - r * Math.cos(w), Y - r * Math.sin(w)], [X + r * Math.cos(w), Y + r * Math.sin(w)]], [1.8, .8], mats[i % mats.length], {lift: i % 2 ? .4 : 1.6}) } }
// ---- the head while it breaks out and screams: grander.js draws it at rest, this is the same skull with its jaw torn open. The skin tears down the middle: on the left it stays and is its hide, on the right it's pulled off the bare bone. 0,0 is the middle of its crown. wide: how far the jaw is down, 1 as far as it goes
// The eyes aren't wide open, that's a toy: they're squeezed, their inner corners drawn up. The living one is wet, the other a hollow with a last bit of fire on its floor
function scream(s, {wide = 1, weeps = 0} = {}) {
  const P = (p, m, l) => s.poly(p, m, {flat: true, lift: l}), L = (p, w, m, l) => s.line(p, w, m, {lift: l}), fire = [RED[0], RED[1]], low = (x, y) => [x * (1 - .06 * wide), 24 + (y - 24) * (.42 + .58 * wide)], jaw = l => l.map(([x, y]) => low(x, y)), flip = l => l.map(([x, y]) => [-x, y])
  const SKULL = [[0, -2], [7, -1.4], [13, 2], [16, 6.4], [18.6, 11], [19.4, 15.4], [17.4, 19.6], [17.6, 22.4], [12.8, 23.6], [10.6, 26], [9, 30], [0, 28.6]], RAMUS = [[12.4, 25], [14.6, 23], [16.4, 25.4], [15.4, 31], [16.2, 37], [16.6, 41.4], [13, 46.4], [9, 52.4], [6.6, 57.6], [2.4, 59.6], [0, 59.6], [0, 54.4], [3.4, 52.8], [6.6, 47.6], [9.6, 41.6], [11, 36], [11.4, 30]]
  for (const [d, m, l] of [[-1, M.pelt, 1.2], [1, M.claw, .6]]) for (const [a, b, c] of [[[4, 1], [8.4, -11], [10.6, 4]], [[9.6, 4], [15, -4.6], [14.6, 9]]]) s.group(() => P([a, b, c].map(([x, y]) => [d * x, y]), m, l), d < 0 ? M.batRim : M.dark, 0)          // the crown burst open round the stone
  P(jaw([[-9.4, 25], [9.4, 25], [13, 33], [11, 42], [7.4, 50], [3.4, 55], [-3.4, 55], [-7.4, 50], [-11, 42], [-13, 33]]), M.dark, 0); P(jaw([[-3, 45], [2.8, 44.4], [4, 48.4], [2.2, 53], [-2.2, 53], [-4, 48.8]]), M.lining, -2.6)
  // the lower jaw hangs from its hinges, flesh is stretched between the two, and threads of skin across the mouth
  for (const d of [-1, 1]) for (const [x, y, q] of [[10.4, 24.6, 1.6], [9, 27, -.6]]) L([[d * x, y], low(d * (x + 2.4), y + 9)], 1, M.lining, q - (d > 0 ? .4 : 0))
  s.group(() => P(jaw(flip(RAMUS)), M.pelt, .4), M.batRim, -.3); s.group(() => P(jaw(RAMUS), M.claw, -.4), M.batRim, -.2); L(jaw([[14.6, 25], [14, 31], [14.8, 37.6], [15.2, 41]]), 1.2, M.claw, 2.6); L(jaw([[14.6, 43], [10.4, 47.4], [7.4, 53]]), 1.2, M.claw, 1.6); P(jaw([[12.6, 33], [14, 38], [12.6, 42.4], [9.4, 47], [10.6, 40]]), M.claw, -2.8); L(jaw([[7, 55.4], [4, 58], [1, 58.6]]), 1, M.claw, -2.8); L(jaw([[-15.4, 25], [-14.6, 33], [-12, 42]]), 1, M.pelt, 2.6); L(jaw([[0, 55], [-.7, 57], [0, 59]]), 1, fire[0], fire[1](.4))
  for (const [x, y, n, w] of [[-6.8, 50.4, -13, 1.8], [-2.8, 54, -5, 1.3], [2.6, 54, -4.4, 1.3], [6.8, 50, -14, 1.9]]) P(jaw([[x - w, y], [x + w, y]]).concat([[low(x, y)[0] + Math.sign(x) * .8, low(x, y)[1] + n * (.6 + .4 * wide)]]), M.claw, x < 0 ? 2.8 : 1.8)
  // the skull itself, its two halves
  s.group(() => { P(flip(SKULL), M.pelt, 0); P([[-18.4, 15], [-16, 19], [-16.6, 21.4], [-12.4, 22.6], [-10.8, 25], [-13.4, 20.4], [-15, 17]], M.pelt, 2) }, M.batRim, -.3); s.group(() => P(SKULL, M.claw, .2), M.batRim, -.2); L([[10.6, 3.4], [13.4, 8], [12.6, 9.4]], 1, M.claw, -3)
  // two black sockets under slanting brows, as it has them for good, and squeezed; far back in each a little fire
  for (const [d, m] of [[-1, M.pelt], [1, M.claw]]) { const Q = (p, m, l) => P(p.map(([x, y]) => [d * x, y]), m, l), Z = (p, w, m, l) => L(p.map(([x, y]) => [d * x, y]), w, m, l)
    Q([[2.4, 17.4], [4.4, 12.6], [15, 6.4], [17, 10.4], [15.4, 15.6], [11, 19], [5.6, 19.6]], M.dark, -6); Q([[5, 16.6], [12.6, 11.8], [13.4, 13], [8.6, 16.8]], M.eye, -1.6); Q([[7, 15.8], [10.6, 13.4], [10.8, 14.8], [8.4, 16.2]], fire[0], fire[1](.2))
    Z([[1.4, 14], [4, 10.6], [9.6, 6.8], [17, 2.8]], [3, 3.2, 2.6, 1.6], m, d < 0 ? 3.4 : 3.2); Z([[5.6, 20.4], [11, 19.8], [15.6, 16]], 1.2, m, d < 0 ? 2.2 : 3) }
  P([[10.6, 24.6], [16, 23.4], [20, 18.6], [18.8, 22.6], [15.8, 26], [12, 27]], M.dark, -6); L([[8.8, 22.4], [14, 22], [18, 18.4], [19.6, 14.6]], [1.4, 2.2, 2, 1], M.claw, 3.2)
  for (const [x, y, n, w] of [[-7, 26, 14, 1.9], [-3.4, 27.4, 5.6, 1.4], [3.2, 27.4, 5, 1.4], [7, 26, 16, 2]]) P([[x - w, y], [x + w, y], [x + Math.sign(x) * .8, y + n]], M.claw, x < 0 ? 3.4 : 2.2); L([[-9, 25.4], [-5.6, 26.6], [-1, 28]], 1, M.eye, -.4)
  for (const [x, a, X, b, q] of [[-4.6, 27, -4.8, 44, -.8], [.8, 28, 1.4, 52, -1.6]]) L([[x, a], [(x + X) / 2 + 1, (a + b) / 2], low(X, b)], 1, M.eye, q)
  s.group(() => s.poly(LEAF, M.pelt, {flat: true, lift: 2}), M.batRim, 0); s.poly([[0, 13.4], [1.8, 17], [1, 20], [-1, 20], [-1.4, 17]], M.pelt, {flat: true, lift: 0}); for (const u of [-2.4, 1.6]) s.dot(u, 22.4, M.dark, 0, 1, 1); L([[3.2, 13], [4.4, 17], [3.4, 21], [5, 24.6], [3.6, 28]], 1, M.eye, .6)          // the wet edge where the skin gave way
  if (weeps) for (const [x, y, n, l] of [[-14, 17.6, 13, .8], [-11, 18, 7, -.6]]) for (let i = 0; i < n * weeps; i++) s.dot(x + (i > 5 ? .8 : 0), y + i, M.eye, i > n * weeps - 2 ? 1.6 : l, 1, 1)          // blood wells over its lid and runs down the cheek
}
// The skin of the other half. It's pulled off the bone in one long piece, eye and mouth still in it; it's flung out, its own weight draws it longer and narrower until the holes are slits and close, then it slides from the jaw, its tendon catches it, and it hangs there as the last of the strips. The signs burn into it at last.
// The way of its middle, from the corner of the jaw where it's held, and how wide it is
const OFF = [[63, [[0, 0], [3, -4], [6, -8], [9, -12], [12, -15], [14, -16], [15, -15]]], [65, [[0, 0], [4, -8], [7.6, -16], [11.4, -23], [16, -29], [21, -31], [24.6, -27]]], [66, [[0, 0], [4, -10], [7.6, -20], [11.4, -30], [16.4, -39], [22.6, -44], [27, -41]]], [67, [[0, 0], [5, -8], [10, -15], [15, -20], [20, -21], [23, -17], [23.6, -10]]], [68, [[0, 0], [4, -5], [8, -8], [12, -9], [16, -6], [17, 0], [16, 6]]], [70, [[0, 0], [3, 0], [6, 3], [8, 8], [8, 14], [7, 20], [5, 26]]], [73, [[0, 0], [1, 5], [1, 11], [0, 18], [-2, 25], [-4, 31], [-6, 36]]], [76, [[0, 0], [1, 6], [2, 13], [3, 20], [3, 27], [3, 34], [2, 41]]], [80, [[0, 0], [.6, 8], [.8, 17], [1, 26], [1, 35], [.8, 44], [.6, 53]]]]
const WIDTH = [[63, [10, 10, 10, 9, 8, 6, 2]], [66, [12, 14, 14.6, 14, 12.4, 9, 3]], [70, [8, 11, 11.4, 11, 9.6, 7, 3]], [76, [6, 8, 8, 7.6, 7, 6, 3]], [80, [5, 5.8, 5.8, 5.4, 5, 5, 3]]], TURNS = [[63, .8], [66, .64], [68, .54], [70, .5], [73, .5], [77, .5], [80, 0]], SLIT = [[64, 1], [70, .9], [78, .3], [81, 0]]
const rows = (l, n) => { let i = 0; while (i < l.length - 1 && l[i + 1][0] <= n) i++; const [a, p] = l[i], [b, q] = l[Math.min(l.length - 1, i + 1)], k = clamp((n - a) / (b - a || 1)); return p.map((v, j) => (Array.isArray(v) ? two(v, q[j], k) : mix(v, q[j], k))) }
function skin(s, n, [x0, y0]) {
  const way = smooth(rows(OFF, n), 6, false), w = rows(WIDTH, n), turn = keys(TURNS, n), slit = keys(SLIT, n), len = [0]; for (let i = 1; i < way.length; i++) len.push(len[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1])); const all = len[len.length - 1]
  const wide = q => { const i = Math.min(5, Math.floor(q * 6)); return mix(w[i], w[i + 1], q * 6 - i) * (turn > .02 ? .6 + .4 * Math.min(1, Math.abs(q - turn) / .1) : 1) }
  const find = (x, y) => { let best = [1e9]; for (let i = 1; i < way.length; i++) { const [a, b] = way[i - 1], dx = way[i][0] - a, dy = way[i][1] - b, l = Math.hypot(dx, dy) || 1, t = clamp(((x - a) * dx + (y - b) * dy) / l / l), u = x - a - t * dx, v = y - b - t * dy, d = Math.hypot(u, v); if (d < best[0]) best = [d, (len[i - 1] + t * l) / all, (u * dy - v * dx) / l] } return best }          // how far along it, how far beside its middle
  const xs = way.map(p => p[0]), ys = way.map(p => p[1]), hole = (q, c, h) => [[.2, .08, .12, .08, 5], [.44, .11, .115, .02, 3]].some(([at, long, broad, off, lean]) => { const L = long * (1.4 - .4 * slit), B = broad * h * 2 * slit; return B > .5 && Math.abs((q - at) / L) ** 1.3 + Math.abs((c - off * h - lean * (q - at)) / B) ** 1.5 < 1 })          // an eye like its own, and half a mouth: both long, pointed and pulled out of shape
  s.group(() => { for (let y = Math.floor(Math.min(...ys)) - 8; y < Math.max(...ys) + 8; y++) for (let x = Math.floor(Math.min(...xs)) - 8; x < Math.max(...xs) + 8; x++) {
    const [d, q, c] = find(x + .5, y + .5), h = wide(q) / 2 + (turn > .1 ? .7 * Math.sin(q * 15 + 1) + (c < 0 ? .9 * Math.sin(q * 26) - .4 : 0) : .4 * Math.sin(q * 17 + 1)); if (d > h) continue; if (hole(q, c, h)) continue
    const raw = q < turn, edge = h - Math.abs(c), left = c > 0, lip = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const e = find(x + .5 + a, y + .5 + b); return hole(e[1], e[2], h) }), folds = [[.5, .3, 6], [-.35, .26, 5]].map(([o, w, f]) => c - h * (o + w * Math.sin(q * f + .6))), light = folds.some(v => v > -.2 && v < .9), deep = folds.some(v => v <= -.2 && v > -1.3)
    const X = Math.floor(x0 + x + s.ox), Y = Math.floor(y0 + y + s.oy); if (lip) s.put(X, Y, raw ? M.eye : M.tongue, 0, 0, raw ? -.8 : 0); else if (edge < 1) s.put(X, Y, left || raw ? M.batRim : M.tongue, 0, 0, left ? 1 : raw ? .2 : -1.2); else if (raw) s.put(X, Y, M.tongue, 0, 0, light ? 4 : deep ? -2.6 : c < -h * .4 ? -1 : 1); else s.put(X, Y, M.pelt, 0, 0, light ? 2.6 : c < 0 ? -.6 : .4)
  } }, M.dark, 0)
}
// Then it falls the length of the neck and is caught: where its upper end is, by picture. The last thing that comes are the signs, from the top down
const NARROW = HIDES.find(h => h.key === "narrow"), HOME = [NARROW.x + NARROW.fall[0], NARROW.y + NARROW.fall[1]], SLIDES = [[80, 0], [82, .1], [84, .45], [86, 1.06], [88, .96], [90, 1]], BURNS = [[86, 0], [97, 60]], RESTS = 87          // from this picture on it hangs, stands and looks as grander.js draws it
// chin: where it sits on the neck, back: how far it's thrown back
const there = (s, [x, y], k, back, draw) => { const c = Math.cos(back * R), q = Math.sin(back * R); s.straight(); s.m = [k * c, k * q, -k * q, k * c, x + 43.5 * k * q, y - 43.5 * k * c]; s.s = k; draw(); s.straight() }
// The skin of the palm. Before it tears: stretched over the grand head that wants out, and one knows it already: its slanting brows, its fangs, the roots of horn and wing. No holes, the skin is still whole; only behind its eyes something glows. k: how far it bulges, seam: how far it has begun to split, 0 to 1
function veiled(s, x, y, k, seam = 0) {
  const at = (u, v) => [x + u * k, y + v * k], P = (p, m, l) => s.poly(p.map(([u, v]) => at(u, v)), m, {flat: true, lift: l}), L = (p, w, l, m = M.pelt) => s.line(p.map(([u, v]) => at(u, v)), w, m, {lift: l})
  s.group(() => { s.poly([[-7.6, -34.6], [-10.6, -31.4], [-14.6, -31.6], [-18.6, -30], [-20.2, -26], [-18.8, -21.6], [-17.6, -17.6], [-14, -11.6], [-13, -4], [-8.6, 3.6], [-3, 7.4], [3, 7.4], [8.6, 3.6], [13, -4], [14, -11.6], [17.6, -17.6], [18.2, -25], [20, -31], [20.4, -37], [18.4, -41], [15, -42.4], [12, -40.4], [10.4, -36], [8, -34.4], [6, -36.6], [3.6, -34.4], [1.4, -36.8], [-1, -34], [-3.4, -36.4], [-5.4, -34]].map(([u, v]) => at(u, v)), M.pelt, {puff: 5 * k, lift: .2}) }, M.batRim, -.2)
  for (const d of [-1, 1]) {
    P([[d * 2.4, -16.4], [d * 6, -19.6], [d * 14.4, -26], [d * 15, -20.4], [d * 10.6, -14.6], [d * 5, -13.2]], M.pelt, -2.4); P([[d * 4.6, -16], [d * 7.4, -18.4], [d * 12.6, -21.8], [d * 11.8, -18.6], [d * 8, -15.4]], M.lining, -1.2)          // no eye yet: a hollow under the brow, and a dull light in it
    L([[d * 1.4, -18], [d * 6.4, -21.4], [d * 14.4, -28.4]], [2.6, 3, 1.8], 4.6); L([[d * 16.4, -18.6], [d * 12, -11.6], [d * 9.6, -10.4]], [2.2, 1.6, 1], 3.6)          // brow and cheekbone press through
  }
  L([[16.4, -38.6], [14.6, -33], [10, -28.4], [4.6, -26.6], [1.4, -27]], [6, 5, 2.6, 1.6, 1], 2.8); L([[14.4, -40], [12.4, -35], [8.4, -31]], 1.4, 5); L([[18.8, -36], [17, -30.6], [13.6, -27]], 1.4, -2)          // on this side the thick round root of a horn lifts it like the pole of a tent
  L([[-18, -26.4], [-14.6, -29], [-10.4, -29]], [2.4, 3, 1.8], 2.8); L([[-10.6, -29.4], [-6, -28.6], [-1, -28.4]], 1.2, 2.8); L([[-18, -23], [-11.6, -25], [-5, -24.4]], 1, 2.4)          // on that one the knuckle of a wing, low and wide. The folds run from both to the place where it will tear
  L([[-9, -32.4], [-7.4, -34], [-5.4, -33.4], [-3.4, -35.6], [-1, -33.4], [1.4, -36], [3.6, -33.8], [6, -36], [8, -33.8]], 1, .4, M.eye)          // the stone has gone through it already
  P([[-10.6, -8.6], [-4, -9.6], [4, -9.6], [10.6, -8.6], [11.4, -3.6], [7.6, 2.4], [-7.6, 2.4], [-11.4, -3.6]], M.pelt, -2.8); L([[-1, -19], [.2, -14], [0, -11.6]], [2, 1.8, 2.6], 3.4)
  for (const [u, n, w] of [[-7.8, 10.6, 2.1], [-4.4, 4.8, 1.5], [-1.5, 4.2, 1.3], [1.5, 4.2, 1.3], [4.4, 4.8, 1.5], [7.8, 11.2, 2.1]]) P([[u - w, -9.4], [u + w, -9.4], [u + Math.sign(u) * .5, -9.4 + n]], M.pelt, 5); for (const u of [-5, -1.8, 1.8, 5]) P([[u - 1.3, 3], [u + 1.3, 3], [u, -1.4]], M.pelt, 3.6)          // its teeth stand out under the skin like knuckles under a glove
  L([[-6, 4.6], [0, 6], [6, 4.6]], 1.4, 2.6)
  if (seam) { const l = [[1, -32], [3, -28.4], [-.8, -25], [1.8, -21], [-1.6, -17], [.8, -13], [-1, -9], [1.2, -4], [-.6, 1], [.6, 6]], n = Math.max(2, Math.ceil(l.length * seam)); L(l.slice(0, n), 1.8, -1, M.eye); L(l.slice(0, n), 1, 1.4, M.ember) }
}
// Under the jaw the rest of it lies in folds round the neck, torn at its edge, and dries up
function collar(s, n, x = 1, y = -96) {
  const k = mix(1, 0, ease((n - TEARS - 10) / 10)); if (k < .08) return; const p = [[-9, -9], [-12, -3], [-9.4, 1], [-11, 8], [-6, 5], [-4, 14], [-.6, 6], [3, 11], [4.6, 4], [9, 6], [7.6, 0], [9.4, -6], [4, -10]].map(([u, v]) => [x + u * (.5 + .5 * k), y + v * k])
  s.group(() => s.poly(p, M.pelt, {flat: true, lift: .8}), M.batRim, -.3); for (const [a, b, c] of [[[-8, -5], [-1, -1], [7, -5]], [[-7, 0], [0, 3.4], [6, 0]]]) s.line([a, b, c].map(([u, v]) => [x + u * k, y + v * k]), 1, M.pelt, {lift: 2.8}); s.line([p[3], p[4], p[5], p[6], p[7], p[8]], 1, M.eye, {lift: -.8})
}
// ---- the light that runs out of his fist: cracks in the wood, up and down
function cracks(s, up, down, hot) { for (const [to, off, d] of [[up, -.8, -1], [up * .8, 1.4, -1], [down, .4, 1]]) for (let i = 0; i < to; i += .5) { const y = -63 + d * i; if (y < -99) break; const x = wood(y)[0] + off + 1.5 * (Math.floor(i / 4) % 2 ? 1 : -1) * (.4 + .6 * grain(Math.floor(i / 4), 3)), [X, Y] = s.map([x, y]); s.put(Math.floor(X), Math.floor(Y), M.ember, 0, 0, i > to - 5 ? 3.4 : hot) } }
// The old claw on the floor: four fingers, broken off, the talons curled like the legs of a dead spider
const FALLS = {B: [39, 5, 1], R: [47, 13, 1], F: [-13, 9, -1], L: [-25, 12, -1]}
const fallen = (f, n) => { const t = n - DROPS[f]; if (t < 0) return null; const p = SNAP[f], [fx, fy, d] = FALLS[f], from = p[2], k = clamp(t / (f === "L" ? 7 : 9)), y = mix(from[1], fy, k * k), x = mix(from[0], fx, k), turn = d * k * (f === "L" ? 190 : 100); return p.slice(1).map(([a, b]) => { let u = a - from[0], v = b - from[1]; const c = Math.cos(turn * R), q = Math.sin(turn * R); [u, v] = [u * c - v * q, u * q + v * c]; return [x + u * .8, y + v * (k >= 1 ? .34 : 1)] }) }
const seg = (p, l) => p.map(([x, y]) => l(x, y))
// What stays on the floor: the four fingers of the old claw, curled up, and splinters
const remains = (s, n) => {
  for (const f of ["B", "F", "R", "L"]) { const l = fallen(f, n); if (l) s.group(() => { s.line(l.slice(0, 2), [3.4, 3], M.pelt, {lift: 1}); s.line(l.slice(1), [3.2, 2.4, 1.6, .7], M.claw, {tone: (x, y, t) => -1.6 + t}) }, M.batRim, -.7) }
}
export function bursting({n = 0, lit = 1, a = .5, b = .5} = {}) {
  const s = new Sheet(W, H, 40, 194); if (n >= LONG) { s.lay(grander({lit, a, b}), 0, 0); remains(s, n); return s }
  const lean = keys([[56, LEAN], [64, 0]], n), old = draw => { s.turn(0, 0, lean); draw(); s.straight() }, front = keys(FRONT, n), burst = n >= TEARS, up = keys([[1, 0], [6, 40], [12, 40]], n), down = keys([[2, 0], [8, 26], [32, 26], [39, 60]], n)
  const size = keys(STONE, n), torn = f => (n < SNAPS[f] ? 0 : f === "B" ? 4 : 3), claw = f => { if (n >= DROPS[f]) return; finger(s, poseOf(f, n), {thin: f === "B" || f === "F" ? .4 : 0, torn: torn(f)}) }
  const new_ = (only, o = {}) => grander({lit, a, b, only, skins: false, ...o}), chin = keys(CHIN, n), back = keys(BACK, n), big = keys(BIG, n), spine = new_(["wood"]), hang = k => { const h = HIDES.find(o => o.key === k), u = n - RIPS[k].t; if (u >= 0) strip(s, h, u, RIPS[k].side, n, {signs: 2.4 * (u - 12)}) }
  const kc = big * Math.cos(back * R), kq = big * Math.sin(back * R), slid = keys(SLIDES, n), cheek = [kc * 15.6 - kq * (39 - 43.5) + chin[0], kq * 15.6 + kc * (39 - 43.5) + chin[1]]          // where the skin is held: at the corner of its jaw
  const top = ([x, y], up, k = 1) => [x + up * k * Math.sin(back * R), y - up * k * Math.cos(back * R)]
  if (n >= RESTS) { s.lay(grander({lit, a, b, more: {upto: {narrow: Math.round(keys(BURNS, n))}}}), 0, 0); remains(s, n); return s }
  if (n >= 57) hides(s, {back: true, only: []}); if (n >= 80) strip(s, NARROW, 40, 1, n, {X: mix(cheek[0], HOME[0], clamp(slid * 1.2)), Y: mix(cheek[1], HOME[1], slid), tied: n >= 85, signs: Math.round(keys(BURNS, n))})
  if (n >= 73) s.lay(new_(["wing"], {wings: keys(WING, n)}), 0, 0)
  for (const k of ["long", "low"]) hang(k)
  if (!burst) old(() => claw("B"))
  // under his fist
  if (front > -56) { lay(s, spine, (x, y) => y < front && y > -57); if (front < 8) old(() => shaft(s, front, -2)) } else old(() => shaft(s, -62, -2))
  if (front < 8) old(() => { if (front < -31) twig(s, TWIGS[0]); if (front < -49) twig(s, TWIGS[1]); s.group(() => s.poly([[-2, -3], [2, -3], [.6, 5], [-.6, 5]], M.iron, {puff: 1.6, lift: .6}), M.dark) })
  // above it: the old wood with its sinews, then the raw neck
  if (n < 62) old(() => { s.group(() => { shaft(s, -106, -57); if (n < 27) twig(s, TWIGS[2]); twig(s, TWIGS[3]) }, M.rim, 0); wraps(s) }); else lay(s, spine, (x, y) => y <= -57 && y > chin[1] - 4)
  if (n < 58) old(() => flayed(s, n, front))
  if (n >= 3 && n < 62) old(() => cracks(s, up, front > -56 ? 0 : down, n < 14 ? 1.6 : .6))
  if (front > -56 && front < 8) old(() => splinters(s, front, keys([[0, .55], [1, 1.06], [2, 1]], n - [41, 44, 47, 50, 53].findLast(v => v <= n))))
  slips(s, n); for (const k of ["short", "broad"]) hang(k)
  if (!burst) old(() => {
    if (n < 14) claw("L"); claw("R"); if (n < 50) s.group(() => s.poly([[-2.6, -91], [2, -91], [3.6, -97], [5, -102], [2, -106.4], [-3.6, -106], [-5.6, -102], [-4, -97]], M.pelt, {puff: 4, lift: .8}), M.batRim, -.7)
  })
  // the stone
  if (n < 15) old(() => { const c = crystal({k: 1, turn: .4, lit, s0: 1, s1: clamp(n / 10), s2: clamp((n - 4) / 8), s3: clamp((n - 6) / 6), s4: 1}), [X, Y] = s.map([ORB[0], ORB[1] + 6 * ease((n - 7) / 3)]); s.lay(c, Math.round(X) - s.ox, Math.round(Y) - s.oy) })
  else if (!burst) stone(s, 40 + 4, 194 + Math.round(-105 - 20 * size), {a: 1, b: 1, open: 2.2, red: RED, big: size})
  if (!burst) old(() => {
    if (n >= 14) claw("L")          // the stone has grown in its grip: it lies over its edge now
    if (n < 50) { const q = keys([[4, 1], [6, .55], [12, .3], [30, .1], [49, 0]], n), wide = keys([[4, .76], [12, .84], [49, 1]], n), c = Math.cos(lean * R), v = Math.sin(lean * R); s.turn(0, 0, lean, wide, -.5 * c + 92 * v, -.5 * v - 92 * c); visage(s, q, {mouth: n < 7 ? 0 : 1, blink: n < 5 ? 1 : 0, nick: 0, wide: n < 5 ? 0 : 1, beat: 1, red: RED}); s.turn(0, 0, lean) }
    else veiled(s, -.5, -92, keys([[50, .6], [54, .78], [56, .74], [60, .93], [62, .95], [63, 1.04]], n), clamp((n - 57) / 6))
    claw("F")
  })
  remains(s, n)
  if (burst) {
    collar(s, n); if (n >= 72) lay(s, new_(["bone"], {horn: keys(HORN, n)}), (x, y) => x > 8 || y < -150); const wide = keys(JAW, n) / 11
    if (n < 80) skin(s, n, cheek); if (wide > .1) there(s, chin, big, back, () => { scream(s, {wide, weeps: clamp((n - 67) / 8)}) }); else s.lay(new_(["live", "dead"]), 0, 0); const [X, Y] = top(chin, n > 80 ? 49.5 : 48.5, 1); stone(s, 40 + Math.round(X + 1), 194 + Math.round(Y), {a, b, open: 2.2, red: RED, big: size, turn: back})
  }
  old(() => { chips(s, n, 13, 3, -118, 5, 3, [M.ember, M.eye]); chips(s, n, 18, 6, -126, 6, 11, [M.ember, M.claw]); for (const [i, t] of [41, 44, 47, 50, 53].entries()) chips(s, n, t, 0, -50 + i * 9, 5, 20 + i); chips(s, n, TEARS, 2, -108, 12, 40, [M.pelt, M.lining, M.eye]) })
  return s
}
// ---- what the room does with it: he reads, his hand leaves the book and closes round the staff, and what happens in it happens because he squeezes. His nearest head looks at it once. Then he lets go, takes the book again and turns a page
// The light its stone throws: a little more with every crack, most when the skull breaks out. It swells and sinks slowly, never on and off
const SHINE = [[0, .36], [8, .55], [18, .9], [24, 1.05], [30, .9], [50, .8], [61, .55], [65, 1.35], [70, 1.2], [84, .8], [98, .55]]
export const glows = n => { const k = keys(SHINE, n), up = keys([[14, 123], [26, 122], [62, 120], [66, 152], [98, 152]], n); return [{x: 43, y: 194 - up, z: 14 + 6 * k, r: 10 + 18 * k, k, own: 1}] }
export const HOLDS = {elbow: [57, -43], wrist: [75, -63]}
const TO = [[[61, -54], [45, -39], "swing", {}, 2], [[61, -56], [63, -36], "swing", {}, 2], [[60, -52], [74, -46], "swing", {}, 1], [[57, -45], [76, -58], "staff", {up: true, whole: 0, own: [19, -13], loose: 2}, 2], [HOLDS.elbow, HOLDS.wrist, "staff", {up: true, whole: 0, own: [17, -11], loose: 1}, 1]]
const OTHER = {elbow: [54, -48], wrist: [30, -50]}, LOW = {x: 7, y: -38}, FIST = {whole: 0, up: true, own: [17, -11], loose: 0}
export function* bursts(me, {called = () => false, on = () => {}, seen = () => {}} = {}) {
  const {s} = me, {left: l, armL: a, armR: r, book: k} = s, B = {x: k.x, y: k.y}, RR = {elbow: [...r.elbow], wrist: [...r.wrist]}
  me.hush("left", "armR"); me.stop("stone"); let i = 0
  for (const [e, w, what, o, long] of TO) { set(a, e, w, what, o); const q = ease(++i / TO.length); set(r, two(RR.elbow, OTHER.elbow, q), two(RR.wrist, OTHER.wrist, q), q > .3 ? "hold" : r.what); Object.assign(k, {x: Math.round(mix(B.x, LOW.x, q)), y: Math.round(mix(B.y, LOW.y, q))}); yield long }
  s.gone_staff = true
  for (let n = 0; n <= LONG; n++) { const jolt = [5, 13, 41, 44, 47, 50, 53, 64].includes(n); set(a, HOLDS.elbow, [HOLDS.wrist[0], HOLDS.wrist[1] + (jolt ? 1 : 0)], "staff", FIST); if (n === TEARS) on(); s.event = {key: "burst" + n, make: () => bursting({n}), x: 40, y: 194, once: true, lamps: glows(n)}; seen(n); yield 1 }
}
