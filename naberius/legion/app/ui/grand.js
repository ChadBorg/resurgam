// The grand staff: his old one, whole as it was, and what the shot bat has added to it. 0,0 is where its foot stands, as in staff.js
import {MAT as M, Sheet, grain, smooth} from "./paint.js"
import {beast, KEY as POSE, skull as batskull} from "./beast.js"
import {STANDS, crystal, staff, wood} from "./staff.js"
const R = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k, two = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const lean = ([x, y]) => { const c = Math.cos(STANDS * R), n = Math.sin(STANDS * R); return [x * c - y * n, x * n + y * c] }
export const at = y => lean([wood(y)[0], y])          // the middle of the old wood at this height
const inside = (p, x, y) => { let q = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) q = !q; return q }
const near = (p, x, y) => { let m = 1e9; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], dx = p[i][0] - a, dy = p[i][1] - b, t = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1), 0, 1); m = Math.min(m, Math.hypot(x - a - t * dx, y - b - t * dy)) } return m }
// ---- pieces of the new one. It's blacker than the old one, and wet: the old one has long been wood
// A bone: thin in the middle, thick at both ends as bones are, one edge of light, and it ends in a talon if it's told to. w: how thick, tip: the last so much of it is talon
const bone = (s, pts, w, {tip = 0, rim = -.6, n = 6, raw = 0} = {}) => {
  const p = pts.length > 2 ? smooth(pts, n, false) : [pts[0], two(...pts, .33), two(...pts, .66), pts[1]], N = p.length - 1, W = p.map((_, i) => { const k = i / N; return tip && k > 1 - tip ? w * (1 - (k - 1 + tip) / tip * .86) : w * (.86 + .34 * Math.pow(Math.abs(2 * Math.min(1, k / (1 - tip)) - 1), 3)) })
  s.group(() => { s.line(p, W, M.pelt, {lift: .2, tone: (x, y, t) => (Math.floor(t / n * 2.4) % 2 ? .9 : -.5)}); if (tip) { const i = Math.floor(N * (1 - tip)); s.line(p.slice(i), W.slice(i), M.claw, {tone: (x, y, t) => -2.6 + 1.9 * t / (N - i)}) } }, M.batRim, rim)
  if (raw) for (let i = 2; i < N * (1 - tip) - 1; i++) if (grain(i, raw) > .5) s.dot(...p[i], M.eye, -1.8, 1, 1)
}
// Where two bones meet: two knobs beside each other, blood between them
const joint = (s, [x, y], r, deg = 0) => { const c = Math.cos(deg * R) * r * .62, n = Math.sin(deg * R) * r * .62; s.group(() => { for (const d of [-1, 1]) { const X = x + d * c, Y = y + d * n, q = r * .72; s.poly([[X - q, Y], [X - q * .5, Y - q], [X + q * .5, Y - q], [X + q, Y], [X + q * .5, Y + q], [X - q * .5, Y + q]], M.pelt, {puff: 2, lift: 1.4}) } }, M.batRim, -.2); s.dot(x - .5, y - .5, M.eye, -1.4, 1, 1) }
// A tendon, pulled tight from one bone to the next
const tendon = (s, a, b, {lift = .6, w = 1.1} = {}) => s.line([a, two(a, b, .5), b], [w + .7, w, w + .7], M.coat, {lift})
// The spine: one vertebra after the other along a way, a thorn on the outer side of each, blood in the gaps
const spine = (s, way, {step = 5, w = 4, thorn = 4, out = 1, rim = -.4, hot = -1} = {}) => {
  const p = smooth(way, 10, false), len = [0]; for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const all = len[len.length - 1], pos = d => { let i = 1; while (i < len.length - 1 && len[i] < d) i++; const k = clamp((d - len[i - 1]) / (len[i] - len[i - 1] || 1), 0, 1), a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [two(a, b, k), [(b[0] - a[0]) / l, (b[1] - a[1]) / l]] }
  const n = Math.max(1, Math.floor(all / step)), of = (f, k) => (typeof f === "function" ? f(k) : f), list = Array.from({length: n}, (_, i) => pos((i + .5) * all / n))
  s.group(() => { s.line(p, 1.3, M.eye, {lift: hot})
    list.forEach(([[x, y], [vx, vy]], i) => { const k = i / Math.max(1, n - 1), W = of(w, k), T = of(thorn, k) * (i % 2 ? .84 : 1), nx = -vy * out, ny = vx * out, h = all / n / 2 - .55, q = (a, b) => [x + vx * a + nx * b, y + vy * a + ny * b]
      if (T > .5) s.poly([q(-h * .8, W * .3), q(-h * 1.7, W * .5 + T), q(h * .45, W * .4)], M.pelt, {flat: true, lift: 1.2, tone: (X, Y) => .36 * Math.hypot(X - x, Y - y)})
      s.poly([q(-h, -W * .36), q(-h * .3, -W * .5), q(h, -W * .44), q(h, W * .44), q(-h, W * .5)], M.pelt, {puff: 2, lift: i % 2 ? .6 : 1.2}) }) }, M.batRim, rim); return list }
// Its skull from the side: more than half of it is the round brow, the eye sits low in front of it, the face is short, and right at its end stand two fangs that are far too large. It looks to the left at deg 0. jaw: 0 shut, 1 wide open, face -1: the other way
const SKULL = {top: [[7, 1.4], [8.8, -1.6], [8.8, -5.4], [6.6, -8.6], [3, -10], [-.6, -9.2], [-2.8, -6.8], [-3.8, -4.4], [-6, -4.6], [-8.4, -4], [-9, -1.8], [-8, -.2], [-3.4, .6], [1, 1.8], [4.4, 2.6]], low: [[4.2, 1.6], [7, 3.4], [5.6, 7], [1, 7.6], [-5, 6], [-7.8, 4.6], [-7.6, 2.6], [-2, 4.2], [2, 3.6]]}
const skull = (s, [x, y], deg, {big = 1, jaw = .5, eye = 1, face = 1, rim = .2, wound = 0, ears = 0} = {}) => {
  s.turn(0, 0, deg, big, x, y); const f = l => l.map(([a, b]) => [a * face, b]), a = 44 * jaw * R, c = Math.cos(a), n = Math.sin(a), low = l => f(l.map(([X, Y]) => { const u = X - 5, v = Y - 2.6; return [5 + u * c + v * n, 2.6 - u * n + v * c] })), tooth = (p, lift) => s.poly(p, M.claw, {flat: true, lift})
  s.group(() => { s.poly(low(SKULL.low), M.pelt, {puff: 2, lift: .8}) }, M.batRim, rim - .8); tooth(low([[-6.8, 3.6], [-6.4, -.8], [-5.2, 3.6]]), -.8); tooth(low([[-3.6, 4.4], [-3, 2], [-2, 4.8]]), -1.8)
  // the skin of its ears has dried on to the bone. Without them nobody takes it for a bat
  const ear = (p, q) => { s.group(() => s.poly(f(p), M.pelt, {puff: 2, lift: 1}), M.batRim, rim); s.poly(f(q), M.lining, {flat: true, lift: 1}) }
  if (ears) ear([[-1.6, -7.4], [4, -8.4], [4.2, -13], [1, -8.8 - ears], [-2.6, -12]], [[-.4, -9], [2.6, -9.2], [2.8, -12.4], [1, -6.2 - ears], [-1.4, -11.4]])
  s.group(() => { s.poly(f(SKULL.top), M.pelt, {puff: 4, lift: 1}) }, M.batRim, rim); if (ears) ear([[3.6, -7.6], [9.8, -3.6], [13, -8.6], [12.8, -7.4 - ears], [6.4, -12.4]], [[5.4, -8.2], [9.4, -5.4], [11.6, -9], [11.6, -5 - ears], [7, -11.6]]); for (const [p, l] of [[[[-3.8, .2], [-2.8, 4.4], [-1.6, .8]], .6], [[[-7.8, -.6], [-6.6, 6.6], [-5, 0]], 2.2]]) s.group(() => tooth(f(p), l), wound ? M.eye : M.dark, wound)
  s.poly(f([[-3.6, -3.6], [-1.6, -5.4], [1.4, -4.8], [2.2, -2.4], [.4, -.8], [-2.6, -1]]), M.dark, {flat: true}); s.line(f([[-4.2, -.4], [-.6, .4], [3.4, -.8], [5.4, .8]]), 1, M.claw, {lift: -1.4}); s.line(f([[7.2, -5.6], [5.4, -7.8], [2.8, -8.6], [-.4, -7.8], [-2.2, -5.6]]), 1.2, M.claw, {lift: -1.7})
  if (eye > .1) s.dot(...f([[-1, -2.9]])[0], M.eye, eye > .8 ? 2 : -.4, 2, 1); s.poly(f([[-8.4, -3.2], [-6.8, -3.4], [-7.2, -1.6]]), M.dark, {flat: true}); s.straight()
}
// Its ribs, shut round the neck: four of them on each side of the breastbone, arched, and between them one looks into where it's still warm. beat: how warm
const CAGE = [4.6, 6.8, 7.8, 7.6, 6.4]
function basket(s, y, {beat = .4, apart = 0} = {}) {
  const [x] = at(y), X = Math.round(x), Y = Math.round(y) - 7, W = v => { const k = clamp(v / 3.2, 0, 3.99), i = Math.floor(k); return mix(CAGE[i], CAGE[i + 1], k - i) - (Math.abs((v - 4) / 3.1 - Math.round((v - 4) / 3.1)) * 3.1 > .95 ? apart : 0) }; s.group(() => {
    for (let b = 0; b < 14; b++) for (let a = -8; a <= 8; a++) { const w = W(b); if (Math.abs(a) > w) continue; const f = (b - 1.6 - 2.4 * Math.pow(a / w, 2)) / 3.1, near = Math.abs(f - Math.round(f)) * 3.1, d = Math.hypot(a / 7, (b - 6.4) / 7), edge = Math.abs(a) > w - 1.2
      if (a === 0) s.dot(X, Y + b, M.claw, b < 11 ? -1.5 : -2.6); else if (near < .56 && f > -.4 && f < 3.4 || edge) s.dot(X + a, Y + b, a < -4 && !edge ? M.claw : M.pelt, edge ? .6 : a < -4 ? -1.7 : a < 0 ? 2.6 : a < 4 ? 1.6 : .4); else s.dot(X + a, Y + b, d < .82 ? M.eye : M.dark, d < .42 ? -1 + 1.6 * beat : d < .82 ? -2.2 : 0) }
  }, M.batRim, -.3)
}
// The same ribs as slats, nothing round them: narrow at the top, each one arched down and out from the breastbone and thin at its end, and between them it's open. What one sees in there is the heart
function slats(s, y, {beat = .4, tight = 0} = {}) {
  const [x] = at(y), X = Math.round(x), Y = Math.round(y) - 7, HALF = [4.6, 7, 8, 7.4], on = (a, b) => { for (let i = 0; i < 4; i++) { const w = HALF[i] - tight * (i % 2 ? 1.6 : .6); if (Math.abs(a) > w + .3) continue; const c = 1 + i * 3 + 3.2 * Math.pow(Math.abs(a) / w, 2.2); if (b === Math.round(c)) return [i, Math.abs(a) / w] } return null }
  for (let b = -1; b < 15; b++) for (let a = -8; a <= 8; a++) { const r = on(a, b), up = on(a, b - 1), d = Math.hypot(a / 6.4, (b - 6.6) / 6.6)
    if (r) s.dot(X + a, Y + b, M.batRim, a < -5 ? .9 : a < 3 ? .2 : -.8); else if (up && d >= .82) s.dot(X + a, Y + b, M.pelt, .4); else if (d < 1) s.dot(X + a, Y + b, d < .82 ? M.eye : M.dark, d < .42 ? -1 + 1.6 * beat : d < .82 ? -2.2 : 0) }
  for (let b = 0; b < 10; b++) { s.dot(X - 1, Y + b, M.pelt, 1.6, 1, 1); s.dot(X, Y + b, M.batRim, b < 8 ? .6 : -.8, 1, 1) }
}
// ---- the stone. It has burst along its whole height, and the two halves have grown together again beside each other, as a broken bone does: the old one lives in the left one, the new one in the right one, and what glows is the scar between them.
// a, b: how bright the two are, 0 to 1. open: how wide the scar stands open
const RIFT = [[1.4, -14.6], [-1.6, -9.4], [1.8, -5.6], [-2, -.6], [2.2, 3.8], [-.8, 8], [1.2, 13.4]], LEFT = [[1.4, -12.6], [-3, -12.2], [-7.8, -8.4], [-10.6, -2], [-9.4, 5], [-5.6, 10.6], [1.2, 14.6]], RIGHT = [[1.4, -14.6], [3.4, -16.4], [8.2, -10.2], [10.8, -2.6], [9.6, 4.8], [5.6, 10.4], [1.2, 13.4]]
const FACES = [[[[[1.4, -12.6], [-3, -12.2], [-4.4, -6.4], [-1.6, -7.4]], 1.6], [[[-3, -12.2], [-7.8, -8.4], [-6.4, -2], [-4.4, -6.4]], .7], [[[-7.8, -8.4], [-10.6, -2], [-6.4, -2]], 1.2], [[[-10.6, -2], [-9.4, 5], [-5, 3.4], [-6.4, -2]], -.5], [[[-9.4, 5], [-5.6, 10.6], [-5, 3.4]], -1.6], [[[-5.6, 10.6], [1.2, 14.6], [-.8, 8], [-5, 3.4]], -2.6], [[[-4.4, -6.4], [-6.4, -2], [-5, 3.4], [-.8, 8], [2.2, 3.8], [-2, -.6], [1.8, -5.6], [-1.6, -7.4]], -1.9]],
  [[[[1.4, -14.6], [3.4, -16.4], [8.2, -10.2], [5, -6.8], [1.8, -5.6], [-1.6, -9.4]], .2], [[[8.2, -10.2], [10.8, -2.6], [6.8, -1.2], [5, -6.8]], -1.7], [[[10.8, -2.6], [9.6, 4.8], [6.8, -1.2]], -2.9], [[[9.6, 4.8], [5.6, 10.4], [4.4, 5], [6.8, -1.2]], -3.2], [[[5.6, 10.4], [1.2, 13.4], [-.8, 8], [2.2, 3.8], [4.4, 5]], -2.4], [[[1.8, -5.6], [5, -6.8], [6.8, -1.2], [4.4, 5], [2.2, 3.8], [-2, -.6]], -1.1]]]
// The other cracks. 1: before everything, black with light on its lower lip, 0: in the middle, red as the soul beside it, -1: far behind, dull, seen through the stone
const CRACK = [[[[-10, -1], [-7.4, .6], [-6.6, 3], [-3.6, 3.8], [-2.4, 6.6]], 1], [[[-6.6, -9.6], [-6, -6.8], [-7.4, -4.4], [-5.4, -2.6]], 0], [[[8.6, -8], [6.4, -6.6], [6.2, -3.6], [3.4, -2], [2.6, .6]], 1], [[[9.8, 2.6], [7.2, 2.8], [5.6, 5.4], [3.4, 6]], 0], [[[-8, 6], [-4, 1], [0, 2], [5, -3]], -1], [[[4.6, -13.6], [3.4, -10.4], [5, -8.8]], 0]]
export function stone(s, X, Y, {size = 1, open = .5, a = .5, b = .5, lit = 0} = {}) {
  const [mat, l] = lit > .1 ? [M.ember, v => v + .3 + .9 * lit] : [M.eye, v => v], W = 20, gap = .45 + 1.1 * open, SOUL = [[-4, 2.4, a], [4.6, -3.8, b]], both = Math.min(a, b), put = (x, y, m, v) => s.put(Math.round(X) + x + s.ox, Math.round(Y) + y + s.oy, m, 0, 0, v), was = new Map(), red = v => (v > 2.6 ? [M.white, .6] : v > -3 ? [mat, l(v > 1.7 ? 2.7 : v > .9 ? 1 : v > -.4 ? -.4 : -2)] : v > -4.1 ? [M.lining, -.2] : v > -5 ? [M.lining, -2] : [M.pelt, 0])
  for (let y = -W; y <= W; y++) for (let x = -W; x <= W; x++) { const u = (x + .5) / size, v = (y + .5) / size, side = inside([...LEFT, ...RIFT.slice().reverse()], u + gap * .4, v) ? 0 : inside([...RIGHT, ...RIFT.slice().reverse()], u - gap * .4, v) ? 1 : -1, d = near(RIFT, u, v); if (side >= 0 || d < gap * .75 && v > -13.6 && v < 13) was.set(x + y * 64, [side, u, v, d]) }
  for (const [id, [side, u, v, d]] of was) { const x = ((id + 32) % 64 + 64) % 64 - 32, y = (id - x) / 64, glow = SOUL.reduce((n, [p, q, k], i) => Math.max(n, (side === 1 - i ? .55 : 1) * k * clamp(1.3 - Math.hypot(u - p, v - q) / 8.5, 0, 1)), 0)
    if (side < 0 || d < gap * .8) { put(x, y, ...red(d < gap * .4 ? .3 + 2.6 * Math.max(both * .9, glow) : -.6 + 1.6 * glow)); continue }
    const U = u + (side ? -1 : 1) * gap * .4, f = FACES[side].find(([p]) => inside(p, U, v)), out = [1, -1, 64, -64].some(e => !was.has(id + e)), t0 = f ? f[1] : -2; let t = -3.7 + t0 * .72 + 3.7 * glow * (t0 > -2.2 ? 1 : .8) + (d < gap + 1.3 ? .9 * Math.max(both, .3) : 0)
    if (out) t = Math.max(t, x + y < -9 ? .4 : x + y < 2 ? -1 : -2.7); let m = red(t)
    for (const [p, z] of CRACK) { const e = near(p, u, v); if (z < 0 && e < .55) m = red(Math.max(t, -2.6)); if (z === 0 && e < .5) m = red(Math.min(2.4, -.6 + 2.6 * glow)); if (z > 0) { if (e < .6) m = [M.dark, 0]; else if (near(p.map(([i, j]) => [i, j + 1.1]), u, v) < .5) m = red(Math.min(1.5, t + 1.5)) } }
    put(x, y, ...m) }
}
// One dot of dark round the stone, so that it stays round before the claw
function halo(s, X, Y, size) { const out = [...LEFT.slice(1), ...RIGHT.slice(1, -1).reverse()].map(([x, y]) => [X + (x + Math.sign(x) * 1.9) * size, Y + (y + Math.sign(y) * .9) * size]); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (s.data[i] && inside(out, x - s.ox + .5, y - s.oy + .5)) s.data.fill(0, i, i + 4) } }
// ---- what all three stand on: the old staff as he knows it, silver above and below his hand, the red thread between
const cut = (from, to, keep) => { for (let y = 0; y < from.h; y++) for (let x = 0; x < from.w; x++) { const i = (y * from.w + x) * 4; if (from.data[i + 3] && keep(x - from.ox, y - from.oy)) { const X = x - from.ox + to.ox, Y = y - from.oy + to.oy, o = (Y * to.w + X) * 4; if (X >= 0 && Y >= 0 && X < to.w && Y < to.h) to.data.set(from.data.subarray(i, i + 4), o) } } }
const collar = (s, y, w) => { const [x] = at(y); s.group(() => { s.poly([[x - w, y - 1.4], [x + w, y - 1.4], [x + w, y + 1.4], [x - w, y + 1.4]], M.iron, {flat: true, lift: .6, tone: (a, b) => (b < y - .4 ? 1 : -1.2) + (a < x - w * .3 ? .6 : a > x + w * .4 ? -1.6 : 0)}) }, M.dark, 0); s.dot(x - 1, y - .9, M.batRim, 3, 2, 1) }
const sheet = () => new Sheet(124, 190, 62, 170), old = () => staff({down: 1, up: 1})
function hold(s) { for (let i = 0; i < 9; i++) { const y = -76.6 + i * 2.6, [x] = at(y); s.line([[x - 3.4, y + .8], [x + 3.4, y - .8]], 1.5, M.coat, {lift: i % 2 ? -.8 : .8}) } collar(s, -80, 4.2); collar(s, -53, 3.8) }
// The old claw's short finger, before the stone again
const short = s => bone(s, [[1.4, -100], [-.4, -104], [-1, -109], [1.4, -113.4]], 4.4, {tip: .5})
// Its two thigh bones, one on each side of the wood and not at the same height, tied on
const THIGH = [".oo.##.", "ooo####", ".oo###.", "..o##..", "..o#...", "..o#...", "..o#...", "..o#...", "..o#...", "..o#...", "..o#...", "..o#...", "..o##..", ".oo###.", "ooo####", "oo#.###", ".o...#."]
const KEY = {"#": [M.pelt, .2], o: [M.pelt, 2.6], d: [M.dark, 0], w: [M.claw, 1]}
const thigh = (s, x, y, flip) => s.group(() => s.rows(THIGH, Math.round(x), y, KEY, {flip}), M.batRim, -.6)
// Its two thigh bones, tied to the foot of the wood on both sides, as one splints a break
function splint(s) {
  thigh(s, at(-18)[0] + .8, -31, false); thigh(s, at(-14)[0] - 6.8, -25, true)
  for (const y of [-21.4, -19, -14.6]) { const q = at(y)[0]; tendon(s, [q - 5.2, y + .8], [q + 5.4, y - .8], {w: 1, lift: y < -20 ? -1 : -2}) }
}
// Its skin, torn, stretched between bones: dark red, lit through where it's thin, in folds that run from bone to bone. folds: those lines, holes: where one sees through
const web = (s, edge, folds, holes, {hot = [2, -112]} = {}) => { s.group(() => { s.poly(edge, M.lining, {flat: true, tone: (x, y) => { const d = Math.min(...folds.map(b => near(b, x, y))); return (d < .7 ? -2.6 : d < 1.7 ? 1.7 : .2) - .05 * Math.max(0, Math.hypot(x - hot[0], y - hot[1]) - 12) }}); for (const h of holes) s.poly(h, M.dark, {flat: true}) }, M.batRim, -1.8) }
// ---- A, the two hands. The old one holds the stone from below; the new one's arm has come up beside it and laid its long wing fingers over it from above. Neither gives it to the other
export function fist({a = .5, b = .45, open = .5, lit = 0} = {}) {
  const s = sheet(), C = [2, -120], W = [-15.4, -133]
  cut(old(), s, () => true); stone(s, ...C, {a, b, open, lit, size: 1}); short(s)
  bone(s, [[13, -139.4], [18, -131], [14, -116]], 2.3, {tip: .55}); bone(s, [W, [-2, -141.4], [13, -139.6]], 2.5)
  bone(s, [[5.6, -136], [10.6, -127], [6.8, -112]], 2.3, {tip: .55}); bone(s, [W, [-5, -138.4], [5.8, -136.2]], 2.5)
  bone(s, [[-5.4, -131.4], [-2.6, -124], [-6, -113]], 2.3, {tip: .55}); bone(s, [W, [-10, -134.4], [-5.4, -131.6]], 2.5)
  bone(s, [[-1, -91], [-11, -94], [-21, -101]], 4.8); bone(s, [[-21, -101], [-25.6, -117], W], 4.2); bone(s, [W, [-20.4, -137], [-22.6, -143]], 2.8, {tip: .75}); bone(s, [[-21, -101], [-26, -102.6], [-28, -107]], 2.6, {tip: .7})
  joint(s, W, 3, 60); joint(s, [-21, -101.4], 3.2, 50); tendon(s, [-19, -104], [-6, -96]); tendon(s, [-23, -110], [-8.6, -103])
  skull(s, [15.4, -89], -4, {big: .84, jaw: 1, eye: 1, face: -1}); basket(s, -86); hold(s); splint(s); s.more = {heart: C}; return s
}
// ---- B, the crook. The new one's spine winds up the wood, bends over the claw and bites the stone out of the old one's fingers. Both of them hold on to it, and neither lets go
export function crook({a = .5, b = .45, open = .5, eye = 1, lit = 0, jaw = 1.16, turn = [1.8, -133.4, 20]} = {}) {
  const s = sheet(), C = [1.6, -115], S = [[1, -83], [-8, -88], [-17, -94], [-22.4, -103], [-23.2, -116], [-20, -128.6], [-13.4, -136.6], [-7, -138]]
  bone(s, [[6, -92], [16.6, -97], [22.8, -106]], 3.2); bone(s, [[22.8, -106], [23.8, -118], [19.6, -129]], 2.8, {tip: .5})
  web(s, [[-2, -90], [-9, -91], [-17, -96], [-21.6, -104], [-22.6, -116], [-19, -111.4], [-17.8, -113], [-15.4, -107.4], [-12.6, -109], [-10.4, -103.4], [-7, -104.4], [-2, -98]], [[[-3, -92], [-12, -96.6], [-19, -104], [-22.6, -114]], [[-3, -95], [-11, -101], [-18, -110]], [[-3, -91], [-12, -93], [-19, -98]]], [[[-17.4, -104.6], [-15.6, -106], [-15.4, -102.4]], [[-9.4, -97.4], [-7.6, -98.6], [-7.8, -95.6]]])
  cut(old(), s, () => true); stone(s, ...C, {a, b, open, lit, size: .96}); short(s)
  spine(s, S, {out: -1, step: 5.6, w: k => 5 - .8 * k, thorn: k => 2.6 + 1.1 * Math.sin(Math.PI * k), rim: -1})
  skull(s, [turn[0], turn[1]], turn[2], {big: 1, jaw, eye, face: -1, wound: .9}); basket(s, -86); hold(s); splint(s); s.more = {heart: C}; return s
}
// A wing standing up behind the claw, half shut. d: which side. The skin is torn and dark red, the bones black
function wing(s, d, root, wrist, tips, foot, thumb) {
  const dip = (a, b, k) => two(two(a, b, .5), wrist, k), edge = [wrist]; tips.forEach((t, i) => { if (i) edge.push(two(tips[i - 1], dip(tips[i - 1], t, .34), .6), dip(tips[i - 1], t, .3)); edge.push(t) }); edge.push(dip(tips[tips.length - 1], foot, .3), foot, root)
  s.group(() => { s.poly(edge, M.lining, {flat: true, tone: (x, y) => { const e = near([wrist, ...tips.slice(1, 2)], x, y); return .8 - .05 * Math.hypot(x - wrist[0], y - wrist[1]) + (e < 1.6 ? -1 : 0) + (grain(Math.floor(x / 2) + 9, Math.floor(y / 3)) > .74 ? -1 : 0) }}) }, M.batRim, -1.2)
  for (const t of tips) s.line([wrist, two(two(wrist, t, .5), [wrist[0] + d * 6, wrist[1]], .12), t], [1.9, 1.4, .8], M.pelt, {lift: 2.4}); bone(s, [root, two(two(root, wrist, .5), [root[0] + d * 12, root[1]], .2), wrist], 3.4); bone(s, [wrist, two(wrist, thumb, .6), thumb], 2.2, {tip: .7}); joint(s, wrist, 2.6, d * 50)
}
// ---- C, the wing. It has clung to the staff with all it had left: one wing thrown up beside the claw like the blade of an axe, its thumb hooked over the stone, its head at the neck, beside the old one's face, and it screams
export function wings({a = .5, b = .45, open = .5, lit = 0, eye = 1} = {}) {
  const s = sheet(), C = [2, -120], W = [-12, -134]
  wing(s, -1, [-2, -93], W, [[-25, -144], [-28.4, -129], [-28, -112], [-20, -98]], [-9, -95], [-6, -143.4])
  cut(old(), s, () => true); stone(s, ...C, {a, b, open, lit, size: 1}); short(s)
  skull(s, [-11.6, -90], 4, {big: .92, jaw: 1, eye}); basket(s, -86); hold(s); splint(s); s.more = {heart: C}; return s
}
// ==== The crook, second round
// The old claw as it stands in the dark behind the new one: every dot where it was, only less light. far: how much less
const behind = (from, to, y0, far, off, dark = -136) => { if (off) for (let y = 0; y < from.h; y++) { for (let x = 0; x < from.w; x++) { const i = (y * from.w + x) * 4, [u, v] = off(y - from.oy, x - from.ox), X = x + u - from.ox + to.ox, Y = y + v - from.oy + to.oy; if (from.data[i + 3] && X >= 0 && Y >= 0 && X < to.w && Y < to.h) to.data.set(from.data.subarray(i, i + 4), (Y * to.w + X) * 4) } } else cut(from, to, () => true); for (let y = 0; y < to.h; y++) if (y - to.oy < y0) for (let x = 0; x < to.w; x++) { const i = (y * to.w + x) * 4, X = x - to.ox, Y = y - to.oy; if (to.data[i + 3]) to.data[i + 3] = Math.max(1, to.data[i + 3] - Math.round(16 * (far + (Y < dark && X > -4 && X < 10 ? 3 : 0)))) } }
// Its neck, bent over: seven vertebrae, each with a low knob on its back, blood in the gaps
const neck = (s, way, {n = 7, w = [6.4, 3.6], knob = 1.5, gap = 1.2, less = .72, hot = -.8, rim = -.6, twist = 0, phase = 0} = {}) => {
  const p = smooth(way, 12, false), len = [0]; for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const all = len[len.length - 1], pos = d => { let i = 1; while (i < len.length - 1 && len[i] < d) i++; const k = clamp((d - len[i - 1]) / (len[i] - len[i - 1] || 1), 0, 1), a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [two(a, b, k), [(b[0] - a[0]) / l, (b[1] - a[1]) / l]] }
  s.group(() => { s.line(p, 1.5, M.eye, {lift: hot}); for (let i = 0; i < n; i++) { const k = i / (n - 1), W = mix(w[0], w[1], Math.pow(k, .8)) / 2, one = q => mix(1, less, q / (n - 1)), sum = q => { let t = 0; for (let j = 0; j < q; j++) t += one(j); return t }, S = all / sum(n), h = one(i) * S / 2 - gap, T = twist * Math.sin(i * 2.3 + phase), at = (a, b) => { const [[x, y], [u, v]] = pos((sum(i) + one(i) / 2) * S + a), c = b + T * 1.5 + a * T * .34; return [x + v * c, y - u * c] }
    s.poly([at(-h, -W * .9), at(-h * .5, -W * .4), at(h * .5, -W * .4), at(h, -W * .9), at(h, W * .8), at(h * .62, W * .5), at(h * .3, W * .6), at(-h * .1, W + knob), at(-h * .5, W * .6), at(-h, W * .8)], M.pelt, {puff: 2, lift: .8}); for (const e of [-1, 1]) s.dot(...at(e * h * .76, W * .3), M.claw, -1.2, 1, 1); s.dot(...at(-h * .1, W + knob * .3), M.claw, -1, 1, 1) } }, M.batRim, rim)
}
// Its head, turned half to us, bent down over the stone: ears up, both eyes on it, the stone's tip between its fangs
const FACE = [
  "r......................",
  "rr..................rr.",
  "ror................rpr.",
  "rodpr.............rPdr.",
  "ro#dPr...........rPd#r.",
  "ro#ddPr.........rPdd#r.",
  "ro##ddPr.......rPdd##r.",
  ".ro#d##Pr.....rP##d#r..",
  ".ro####oPonnnooPo###r..",
  "..ro#QQo#Qn#Q#oQQo#r...",
  "..#o###QQ##Qo#QQ###r...",
  "..#o#eeoo#Qoo#oooeer...",
  "..####eEe##Qo##eEe#r...",
  "...o###eo#n#n#oe##r....",
  "...ro##Q##nRRn##Q#r....",
  "....rrBBRddddRBBrr.....",
  "......BBn.dddnBB.......",
  "......bB...dd.B........",
  ".......B.....BB........",
  ".......B.....b.........",
  ".......b..............."]
// The same head when it pulls: mouth torn open, the lower jaw hanging, and when it has been torn back: ears flat, eyes shut to slits, teeth deeper in the stone
const CRY = [
  "rr.....................",
  "ror.................rr.",
  "rodpr..............rpr.",
  "ro#dPr............rPd#r",
  ".ro#dPr..........rPd#r.",
  ".ro#ddPr........rPd##r.",
  "..ro#ddPr......rPd##r..",
  "..ro##d#Ponnoo#P#d##r..",
  "...ro#QQo#Qn#QoQQ##r...",
  "..#o#eeoQ##Qo#QooeEr...",
  "..#o##eEEe#Qo#eEEe#r...",
  "..######ee#n#n#ee##r...",
  "...o##BBr#n##n#rBBr....",
  "...o##BBddddddddBbr....",
  "....r#bBdddddddd.b#....",
  "....ro.Bddddddddd#r....",
  "....r#W.ddRRRRdd.Wr....",
  ".....roW.dRRRRd.Wr.....",
  ".....r#W..RRRR.#Wr.....",
  "......ro#.....##r......",
  ".......rro###orr.......",
  ".........rrrrr........."]
const TORN = [
  "rrr.................rrr",
  "rodPrr...........rrPdor",
  "r##dddPrr.....rrPddd##r",
  ".rr##ddd#Qnn#Q#ddd##rr.",
  "...rro##QQQo#QQQ##rr...",
  "...roQ####Qo#o###Qr....",
  "..#oQQ##eQ#Qo#Qe#QQr...",
  "..#o##eee##Qo##eee#r...",
  "..#o#ee#oo#n#n#oo#mr...",
  "...o##QQ##n#n##QQ#r....",
  "...ro#BBr#dnnd#BBr.....",
  "....rrBBdddddddBBr.....",
  "......BBB.dddd.BB......",
  "......bBB..dd.BB.......",
  ".......BB.....B........",
  "........B.....b........",
  "........b.............."]
const CALM = FACE.map((r, i) => ({11: "..#o#mmoo#Qoo#ooommr...", 12: "..####mmm##Qo##mmm#r...", 13: "...o###oo#n#n#oo##r...."})[i] || r), WIDE = FACE.map((r, i) => ({10: "..#oee#QQ##Qo#QQoeer...", 11: "..#oeEEoo#Qoo#oooEEr...", 12: "..###eEEe##Qo##eEEer...", 13: "...o###ee#n#n#ee##r...."})[i] || r), HURT = FACE.map((r, i) => ({0: ".......................", 1: ".......................", 2: ".......................", 3: "rrr.................rrr", 4: "rodPrr...........rrPdor", 5: ".ro#dPr.........rPd##r.", 6: ".ro##ddPr......rPdd##r.", 7: "..ro##ddPr....rPd###r..", 8: "..ro##Q#PonnooP#Q##r...", 9: "..ro#QQo#Qn#Q#oQQo#r...", 10: "..#oQQ###e#Qo#e##QQr...", 11: "..#o##eee##Qo##eee#r...", 12: "..###ee#oo#Qo#oo#e#r..."})[i] || r)
const LOOK = {B: [M.bone, 1.6], b: [M.bone, -.2], Q: [M.batRim, -2], m: [M.eye, -.5], R: [M.eye, -2], T: [M.dark, 0], s: [M.eye, 1], w: [M.white, .4], "#": [M.pelt, .4], o: [M.pelt, 2.4], r: [M.batRim, .4], p: [M.batEar, .4], P: [M.batEar, -1.4], e: [M.eye, 1], E: [M.eye, 3], n: [M.dark, 0], d: [M.dark, 0], W: [M.white, 1.6]}
// Its wing, hung up in the bend by the claw of its thumb, the lit stone behind it. As with a real one before a lamp: the light sits in the skin where the lamp is nearest and dies away to the edge, the finger bones
// come out of one point, thin and dark, and between their tips the edge hangs in. The digits are how much light comes through (glow moves them all), k and K its bones, c the claws. It never covers a dot of the old claw
const WING = [
  "..........233333",
  ".........2333333",
  "........23333333",
  ".......223333333",
  ".......233333334",
  "......2233333344",
  ".....2233333k344",
  ".....2233333k444",
  ".....223333kk444",
  "....223333k3k444",
  "....22333k3k4445",
  "....2233k33k4455",
  "...2223k333k4455",
  "...222k333k44555",
  "...22k3333k44555",
  "...22k3333k44555",
  "...2k33333k44555",
  "...2k3.333k44555",
  "...k3...33k44.55",
  "...k.....3k4...5",
  "...c.....3k4...5",
  "..........k4....",
  "..........k.....",
  "..........c....."]
const SKIN = [[M.lining, -1.6], [M.lining, -.6], [M.lining, 2.2], [M.eye, -2], [M.eye, -1.8], [M.eye, -.5], [M.eye, .8]], CLAW = {k: [M.pelt, -.4], K: [M.pelt, 1.4], c: [M.batRim, -.6], C: [M.batRim, 1]}
const pane = (s, X, Y, glow = .5, rows = WING) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = r[i], x = Math.round(X) + i + s.ox, y = Math.round(Y) + j + s.oy; if (c === "." || s.data[(y * s.w + x) * 4] && !(j < 3)) continue; const [m, l] = CLAW[c] || SKIN[clamp(Math.round(+c + (glow - .5) * 5), 0, 6)]; s.put(x, y, m, 0, 0, l) } })
// A thigh bone from one point to another, two knobs at each end
const femur = (s, a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], v = [-u[1], u[0]]; s.group(() => { s.line([a, two(a, b, .5), b], [2.6, 2, 2.6], M.pelt, {lift: 1}); for (const [p, e] of [[a, -1], [b, 1]]) for (const d of [-1, 1]) { const x = p[0] + v[0] * d * 1.3 + u[0] * e * .5, y = p[1] + v[1] * d * 1.3 + u[1] * e * .5, r = 1.35; s.poly([[x - r, y - r * .4], [x - r * .4, y - r], [x + r * .4, y - r], [x + r, y - r * .4], [x + r, y + r * .4], [x + r * .4, y + r], [x - r * .4, y + r], [x - r, y + r * .4]], M.pelt, {puff: 1.6, lift: 1.4}) } }, M.batRim, -.6) }
// One thigh bone tied to the foot of the wood, as one splints a break
function splinted(s) { thigh(s, at(-22)[0] + 1.2, -33, false); for (const [y, l] of [[-28.2, -.6], [-25.8, -1.6], [-22.2, -.8], [-19.8, -2]]) { const q = at(y)[0]; tendon(s, [q - 3.4, y + .8], [q + 7.4, y - .7], {w: 1, lift: l}) } }
// Where the neck ends one sees what holds it: two sinews, dark red, into the skull behind the ear
function sinews(s) { for (const [a, b, l] of [[[-13.4, -138.6], [-4.4, -139.2], .4], [[-12.4, -136.4], [-3.4, -136.6], -.6]]) s.line([a, b], 1, M.coat, {lift: l}) }
// It wrinkles as if somebody wrung it like a wet cloth: the wood bends, everything round the stone turns a little about it, and the ridges run ACROSS all of it at a slant, side by side. The mass stays dark, only the ridges glow. k: how much, phase: how far round
const bow = (y, k) => y > -8 || y < -48 ? 0 : Math.round(k * Math.sin((-8 - y) / 40 * 3.14))
const wring = (k, phase) => y => y > -8 || y < -48 && y > -94 ? [0, 0] : y >= -48 ? [Math.round(k * 4.4 * Math.sin((-8 - y) / 40 * 6.28 + phase * .5) * Math.sin((-8 - y) / 40 * 3.14)), 0] : [Math.round(k * 2.6 * Math.sin((-94 - y) / 9 + phase)), 0]
function folds(s, k, phase, C) {
  const on = (x, y, l) => { const X = Math.floor(x) + s.ox, Y = Math.floor(y) + s.oy, i = (Y * s.w + X) * 4; if (X >= 0 && Y >= 0 && X < s.w && Y < s.h && (s.data[i] === M.pelt || s.data[i] === M.dark) && x > -17) s.put(X, Y, M.eye, 0, 0, l) }
  const w = wring(k, phase), way = y => at(y)[0] + 4.4 * k * Math.sin((-8 - y) / 40 * 6.28 + phase * .5) * Math.sin((-8 - y) / 40 * 3.14), bend = y => way(y - 4) + way(y + 4) - 2 * way(y), mid = y => at(y)[0] + w(y, 0)[0]
  const skin = (x, y, m, l) => { const X = Math.floor(x) + s.ox, Y = Math.floor(y) + s.oy, i = (Y * s.w + X) * 4; if (s.data[i] === M.pelt || s.data[i] === M.dark) s.put(X, Y, m, 0, 0, l) }
  for (let n = 0, y0 = -10; y0 > -47; n++) { const c = bend(y0), side = Math.sign(c), far = Math.min(6, 8 * (Math.abs(c) - .28)) * (.6 + .6 * grain(n, 31)); for (let j = 0; j < far; j += .5) { const y = y0 - j * (.25 + .4 * grain(n, 33)); skin(mid(y0) + side * (4.4 - j), y, j < 3.4 ? M.batRim : M.pelt, j < 2.4 ? -.6 : j < 3.4 ? -2.2 : 2.8); skin(mid(y0) + side * (4.4 - j), y + 1, M.dark, 0) } if (Math.abs(c) > .8) { const Y = Math.floor(y0) + s.oy; let X = Math.floor(mid(y0) + side * 8) + s.ox; for (let j = 0; j < 7 && !(s.data[(Y * s.w + X) * 4 + 3]); j++) X -= side; if (s.data[(Y * s.w + X) * 4] === M.batRim) { s.put(X + side, Y, M.batRim, 0, 0, -.6); s.put(X, Y, M.pelt, 0, 0, 1.4) } } y0 -= Math.abs(c) > .5 ? 3 : 4 + 2 * grain(n, 37) }          // on the inner side of a bend the skin lies in folds, each a little proud of the edge, as on an elephant's trunk
  for (let y = -12; y > -46; y--) { const c = Math.abs(bend(y)); if (c < .5 || c < Math.abs(bend(y - 1)) || c < Math.abs(bend(y + 1))) continue; const side = -Math.sign(bend(y)); for (const [d, len, l] of [[-2.4, 3, -.5], [0, 5, .8], [2, 2.5, -.5]]) for (let j = 0; j < len; j += .5) on(mid(y + d) + side * (3.4 - j), y + d + j * .3, j > len - 1 ? -2 : l) }          // on the outer side it tears
  for (let n = 0; n < 15; n++) { const a0 = n * .419 + phase * .3; for (let r = 13; r < 30; r += .5) { const a = a0 + (r - 13) * .035, x = C[0] + Math.cos(a) * r * .9, y = C[1] + Math.sin(a) * (r + 1); if (y < -125 && Math.abs(x - C[0]) < 15) continue; on(x, y, r > 18 && r < 23 && grain(n, 11) < k * .4 ? -.4 : -2) } }
}
// The stone's light on the bone around it: the edges that face it turn red, nearest first
function cast(s, k, C, size) { if (k < .05) return; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (s.data[i] !== M.batRim) continue; const u = x - s.ox + .5 - C[0], v = y - s.oy + .5 - C[1], d = Math.hypot(u / (11 * size), v / (15 * size)); if (d > 1 + 1.1 * k) continue; const ex = Math.sign(Math.round(u / 6)), ey = Math.sign(Math.round(v / 6)), j = ((y - ey) * s.w + x - ex) * 4, m = s.data[j]; if (m && m !== M.eye && m !== M.lining) continue; s.put(x, y, M.eye, 0, 0, d < 1 + .45 * k ? -.5 : -2) } }
// Its wing, put round the stone, as a flying fox puts it round itself when it hangs asleep: a short arm comes out from behind the ear, the wrist is the corner furthest out, at the height of the head, and there the claw of the thumb stands free. From the wrist
// the longest finger runs in a long line down to the feet, here to the wood, thinner and thinner; the other two come out of the same wrist, the skin is stretched between them, and where a finger ends its edge has a point. At rest, when it pushes itself off, and torn back
const ARM = {hurt: [[-1, -132], [-19.4, -134], [-28, -125], [-25.4, -112], [-15.4, -105.4]], rest: [[0, -133.6], [-21.4, -139.2], [-27.4, -122.4], [-26.4, -110], [-22, -99]], away: [[1, -144.6], [-19.6, -155.4], [-27.4, -141], [-27.6, -127], [-24, -114]], back: [[-1, -130.6], [-23.4, -127], [-27.4, -113], [-24.6, -102], [-18, -93]]}
const TIPS = {hurt: [[-15.4, -121], [-14, -113]], rest: [[-14.4, -124.6], [-15.6, -106.4]], away: [[-11, -137.4], [-15.6, -121]], back: [[-15, -115.6], [-15.4, -100.4]]}
const OTHER = [[14, -130], [19, -124], [23, -114], [21, -106], [16, -103], [18.6, -110], [18, -120]]
const LATE = [0, 0, .35, .75, 1]
const lies = (P, wing, late, torn, fold = 0) => P.rest.map((p, i) => two(two(two(p, P.hurt[i], fold), P.away[i], P === TIPS ? late : mix(wing, late, LATE[i])), P.back[i], torn))          // the wrist goes first, the finger tips come after it
const long = ([, W, a, b, T]) => [W, two(W, a, .5).map((v, i) => v - (i ? 0 : .3)), a, two(a, b, .5), b, two(b, T, .5).map((v, i) => v + (i ? .5 : -.3)), T]
function wingskin(s, arm, tips, C, glow, crease = 0) {
  const [S, W] = arm, first = long(arm), T = first[6], [t5, t4] = tips, quad = (a, b, c) => Array.from({length: 9}, (_, j) => { const t = j / 8; return [0, 1].map(i => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * c[i] + t * t * b[i]) }), bow = (a, b, to, k) => quad(a, b, two(two(a, b, .5), to, k))
  const edge = [...first, ...bow(T, t4, W, .54), ...bow(t4, t5, W, .7), ...bow(t5, two(S, W, .4), W, .6), W], fan = [[t4, 1.6], [t5, -.8]].map(([t, off]) => { const m = two(W, t, .5), l = Math.hypot(t[0] - W[0], t[1] - W[1]) || 1; return quad(W, t, [m[0] - (t[1] - W[1]) / l * off * 2, m[1] + (t[0] - W[0]) / l * off * 2]) })
  const pleats = crease > .15 ? [[two(T, t4, .5), 2.2, .5], [two(t4, t5, .5), 0, .3], [two(T, t4, .16), 3, .7]].map(([t, off, from]) => { const m = two(W, t, .5), l = Math.hypot(t[0] - W[0], t[1] - W[1]) || 1; return quad(W, t, [m[0] - (t[1] - W[1]) / l * off * 2, m[1] + (t[0] - W[0]) / l * off * 2]).slice(Math.round(3 * from)) }) : []
  const mine = new Set(); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (s.data[i]) continue; const X = x - s.ox + .5, Y = y - s.oy + .5; const bone = fan.some(f => near(f, X, Y) < .6); if (!inside(edge, X, Y) && !(bone && [[0, -1], [-1, 0], [-1, -1], [0, -2]].some(([u, v]) => inside(edge, X + u, Y + v)))) continue; mine.add(i); const d = Math.hypot((X - C[0] + 11) * 1.1, (Y - C[1]) * .62), v = clamp(Math.round((d < 4 ? 5 : d < 8 ? 4 : d < 15.4 ? 3 : 2) + (glow - .5) * (7.6 - d * .24)), 0, 6)
    if (bone) s.put(x, y, M.pelt, 0, 0, v > 2 ? -.4 : 3); else if (pleats.some(f => near(f, X, Y) < .4)) s.put(x, y, M.eye, 0, 0, crease > .6 ? -.5 : -2); else s.put(x, y, SKIN[v][0], 0, 0, SKIN[v][1]) }
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (s.data[i] || !inside(OTHER, x - s.ox + .5, y - s.oy + .5)) continue; mine.add(i); const v = clamp(Math.round(3 + (glow - .5) * 5), 0, 5); s.put(x, y, SKIN[v][0], 0, 0, SKIN[v][1]) }          // the other wing is folded: a little of its skin shows between the bones
  const on = i => mine.has(i) && s.data[i] !== M.pelt, seen = new Set(); for (let i = 0; i < s.data.length; i += 4) { if (!on(i) || seen.has(i)) continue; const bit = [i]; seen.add(i); for (const j of bit) for (const d of [-4, 4, -s.w * 4, s.w * 4]) if (on(j + d) && !seen.has(j + d)) { seen.add(j + d); bit.push(j + d) } if (bit.length < 6) for (const j of bit) s.data.fill(0, j, j + 4) }          // no crumbs of skin
}
function wingarm(s, arm, {hot = 0} = {}) {
  const [S, W] = arm, first = long(arm), shade = (x, y, k) => (k > .3 && k < .7 ? 1.4 : .4)
  s.group(() => { s.line([S, two(S, W, .42).map((v, i) => v + (i ? 2.7 : 0)), two(S, W, .74).map((v, i) => v + (i ? 2 : 0)), W], [4.4, 3.8, 2.4, 2], M.pelt, {lift: .6}); s.line(first, [2.4, 1.7, 1.2, 1, .9, .7, .5], M.pelt, {lift: .8, tone: shade})
    s.poly([[W[0] - 2.4, W[1] + 1.4], [W[0] - 2, W[1] - 2], [W[0] + .8, W[1] - 2.4], [W[0] + 2.4, W[1] - .6], [W[0] + 1.6, W[1] + 2.2], [W[0] - 1, W[1] + 2.6]], M.pelt, {puff: 2, lift: 1.4}) }, M.batRim, -.4)
  const skin = i => s.data[i] === M.lining || s.data[i] === M.eye, in_ = []; for (let y = 1; y < s.h - 1; y++) for (let x = 1; x < s.w - 2; x++) { const i = (y * s.w + x) * 4; if (s.data[i] === M.batRim && x - s.ox < -8 && ([4, s.w * 4, s.w * 4 + 4].some(d => skin(i + d)) || y - s.oy > arm[3][1] && s.data[i - 4] === M.pelt)) in_.push([x, y]) } for (const [x, y] of in_) s.put(x, y, M.pelt, 0, 0, .2)          // the skin grows out of the arm: there's an edge of light outside only
  if (hot > .05) for (let i = 0; i < 24; i++) if (grain(i, 41) < hot) { const p = two(first[Math.floor(i / 4)], first[Math.floor(i / 4) + 1], i % 4 / 4); s.dot(p[0] - .5, p[1] - .5, M.eye, grain(i, 43) > .5 ? -.5 : -2, 1, 1) }
  for (const [x, y, l] of [[-2.6, -3, -.6], [-3.6, -3, .4], [-3.6, -2, -.6], [-4.6, -3, 1.2], [-4.6, -4, 1.8], [-5.6, -4, 1.4], [-5.6, -5, 2.4]]) s.dot(W[0] + x, W[1] + y, M.white, l, 1, 1)          // the claw of the thumb
}
// The other wing. At rest it's folded away behind the old claw and nothing of it shows but a little skin between the bones. When it wants to get out, it comes up behind the claw as well, smaller, for it's further away and still caught
const HID = [[9, -132], [15, -131], [19, -120], [18, -112]], UP = [[8, -141], [27, -153.4], [33, -140], [29.6, -125.6]], TIP = [[15, -124], [20.4, -130]]
function otherwing(s, k, late, glow) {
  if (k < .06) return; const [S, W, a, T] = HID.map((p, i) => two(p, UP[i], mix(k, late, [0, 0, .5, 1][i]))), t4 = two(TIP[0], TIP[1], late), t = sheet(), v = clamp(Math.round(2.4 + (glow - .5) * 4), 0, 5), arc = (p, q) => { const m = two(two(p, q, .5), W, .34); return Array.from({length: 7}, (_, j) => { const u = j / 6; return [0, 1].map(i => (1 - u) ** 2 * p[i] + 2 * u * (1 - u) * (2 * m[i] - (p[i] + q[i]) / 2) + u * u * q[i]) }) }, edge = [S, W, a, ...arc(T, t4), ...arc(t4, S)]
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) { const X = x - t.ox + .5, Y = y - t.oy + .5; if (inside(edge, X, Y)) near([W, t4], X, Y) < .55 ? t.put(x, y, M.pelt, 0, 0, -.4) : t.put(x, y, SKIN[v][0], 0, 0, SKIN[v][1]) }
  t.group(() => { t.line([S, two(S, W, .5).map((v, i) => v + (i ? 1.4 : 0)), W], [3.4, 2.4, 1.8], M.pelt, {lift: .3}); t.line([W, a, T], [1.8, 1.1, .5], M.pelt, {lift: .3}) }, M.batRim, -1.4)
  for (const [x, y, l] of [[0, -1, .4], [0, -2, .6], [1, -3, 1], [2, -4, 1.8]]) t.dot(Math.round(W[0]) + x, Math.round(W[1]) + y, M.white, l, 1, 1)
  for (let i = 0; i < t.data.length; i += 4) if (t.data[i] && !s.data[i]) { s.data.set(t.data.subarray(i, i + 4), i); if (s.data[i + 3] > 40) s.data[i + 3] -= 20 }          // behind everything, and a little darker
}
const REST = [[-1.6, -138]], AWAY = [[1, -149.6]], BACK = [[-1.6, -134.6]]
// pull: how far it has got away, torn: how hard it has been torn back, fold and phase: how much it wrinkles and where, pulse: the light on what is around the stone, beat: the heart in the ribs
export function crook2({a = .5, b = .45, open = .5, lit = 0, far = 1.7, size = .9, C = [1.4, -116.4], glow = .5, head = [-6.6, -146], skin = 1, foot = 0, cage = 1, pull = 0, torn = 0, fold = 0, phase = 0, pulse = 0, beat = .4, wing = pull, late = wing} = {}) {
  const s = sheet(), grip = (y, x) => { const k = torn * clamp((-100 - y) / 26, 0, 1); return [Math.round((x < 1 ? 3 : x < 13 ? -2 : -1) * k) + bow(y, -3 * torn), Math.round(4 * k)] }, arm = lies(ARM, wing, late, torn, fold), end = two(two(REST[0], AWAY[0], pull), BACK[0], torn), H = [Math.round(end[0] + head[0] + 1.6 - 2 * fold), Math.round(end[1] + head[1] + 138 + 3 * torn + 1.4 * fold)]; behind(old(), s, -94, far, torn > .1 ? grip : pull > .3 ? (y, x) => [Math.round((x < 1 ? -2 : x > 13 ? 1 : 2) * pull * clamp((-104 - y) / 18, 0, 1)) + bow(y, 2.4 * pull), 0] : fold > .1 && wring(fold, phase), torn > .5 ? -150 : -136)
  if (pull < .3 || torn > .5) for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const X = x - s.ox, Y = y - s.oy; if (Y < H[1] + 12 && X > H[0] && X < H[0] + 21 || X === -15 && Y === -112) s.data.fill(0, (y * s.w + x) * 4, (y * s.w + x) * 4 + 4) }          // the old claw ends behind its head
  if (skin) wingskin(s, arm, lies(TIPS, wing, late, torn, fold), C, glow, fold)
  if (pull > .05) otherwing(s, wing, late, glow)
  halo(s, ...C, size); stone(s, ...C, {a, b, open, lit, size})
  if (pull > .3) for (const [x, y, u, v, w] of [[5.4, 15, -5.6, -9.6, .9], [9.6, 18.4, -1, -13.4, 1.3], [13.4, 18.4, 2.6, -13.4, .9], [17.4, 15, 7, -10.4, 1.1]]) { const p = [H[0] + x, H[1] + y], q = [C[0] + u, C[1] + v]; s.line([q, two(q, p, .3), two(q, p, .7), p], [w + 1, w * .7, .6, .8], M.eye, {lift: -.6}) }          // what still holds it: thick where it grows out of the stone, thin at the end
  wingarm(s, arm)
  s.rows(torn > .5 ? TORN : pull > .5 ? CRY : fold > .4 ? HURT : pulse > .7 ? WIDE : pulse > .25 ? FACE : CALM, ...H, LOOK); if (cage) slats(s, -86, {beat, tight: Math.max(fold * .8, torn)}); else basket(s, -86); if (torn > .5) { const o = old(); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const i = (y * o.w + x) * 4, X = x - o.ox, Y = y - o.oy; if (!o.data[i + 3] || Y > (X < 2 ? -139 : -136) || X < -3 || X > 9) continue; const [u, v] = grip(Y, X); s.data.set(o.data.subarray(i, i + 4), ((Y + v + s.oy) * s.w + X + u + s.ox) * 4) } }          // the old claw reaches over its skull and presses it down
  hold(s); if (foot) splinted(s)
  if (fold) folds(s, fold, phase, C); cast(s, pulse, C, size)
  if (torn > .5) { for (const [x, y, h, l] of [[10, 5, 3, -.5], [10, 8, 2, -2], [13, 5, 5, -.5], [13, 10, 3, -2], [13, 13, 2, -2], [11, 5, 1, 1.2], [12, 5, 1, 1.2]]) s.dot(H[0] + x, H[1] + y, M.eye, l, 1, h); for (const [x, y, l] of [[10, 3, .2], [11, 4, 1.2], [12, 4, 2], [13, 3, .6]]) s.dot(H[0] + x, H[1] + y, M.white, l, 1, 1) }          // the claw has gone into its skull: it bleeds from there, down over the brow
  s.more = {heart: C}; return s
}
// One of the two wants to get out, t in seconds, a second and a half in all: it draws in, bursts up (as a real flying fox opens its wing: slow at first, fastest in the middle, a soft end, the fingers after the wrist), beats twice, and is torn back in three pictures.
// Then it bleeds, the wood still writhes once, and it's quiet
export function struggle({t = 0} = {}) {
  const go = (a, b, u = t) => { const k = clamp((u - a) / (b - a), 0, 1); return k * k * (3 - 2 * k) }, hill = (a, b, u = t) => Math.sin(clamp((u - a) / (b - a), 0, 1) * 3.14159) ** 2, snap = clamp((t - .83) / .125, 0, 1) ** 1.6, up = u => go(.14, .4, u) * (1 - .6 * hill(.42, .62, u) - .5 * hill(.62, .82, u))
  const wince = go(0, .1) * (1 - go(.12, .24)), pull = go(.14, .36) * (1 - .1 * hill(.4, .6) - .08 * hill(.6, .8)) * (1 - snap), torn = snap * (1 - go(1.02, 1.34)), after = .55 * hill(1.08, 1.5)
  return crook2({pull, wing: up(t) * (1 - snap), late: up(t - .07) * (1 - snap), torn, fold: Math.max(.6 * wince, after), phase: 2 + t * 5, a: .5 + .5 * torn - .2 * pull, b: .45 + .55 * pull - .25 * torn, open: .5 + .5 * pull, glow: .5 + .25 * pull - .2 * torn - .1 * after, pulse: .45 * torn, beat: .4 + .5 * pull - .4 * torn})
}
// It writhes, t in seconds, a second and a quarter: seized quickly, the bend runs up the wood and through the bones round the stone, and it only lets go slowly
export function writhe({t = 0} = {}) { const go = (a, b) => { const k = clamp((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k) }, k = go(0, .16) * (1 - go(.62, 1.2)) * (.86 + .14 * Math.sin(t * 26)); return crook2({fold: k, phase: 2 + t * 6.5, a: .5 - .25 * k, b: .45 - .2 * k, open: .5 + .1 * k, glow: .5 - .15 * k, beat: .4 - .3 * k}) }
// It beats, twice close together as a heart does and not equally hard, one soul after the other: the left one first, the right one answers. The light runs outwards, scar, stone, edges, skin, and dies away slowly; at each beat the wing draws in a little, it guards it. Between two
// beats it breathes. t in seconds, one round is a second and a half
export function pulses({t = 0} = {}) {
  const hit = u => (u < 0 ? 0 : u < .1 ? Math.sin(u / .1 * 1.571) : Math.exp(-(u - .1) * 5)), at_ = (u, d) => Math.max(hit(u - .04 - d), .85 * hit(u - .36 - d), hit(u + 1.46 - d)), u = t % 1.5, k = at_(u, 0), skin = at_(u, .07)
  return crook2({a: .5 + .5 * Math.max(hit(u - .04), hit(u + 1.46), .4 * hit(u - .36)), b: .45 + .55 * Math.max(hit(u - .36), .4 * hit(u - .04)), open: .5 + .35 * k, glow: .5 + .36 * skin, pulse: .9 * k, beat: .4 + .6 * k, wing: .06 + .06 * Math.sin(t * 4.19 - 1) - .14 * k, late: .05 + .07 * Math.sin(t * 4.19 - 1.5) - .1 * skin})
}
// ---- the bat it turns into on its way to his finger: the two of them in one skin. The body, the wings and the head that looks to the side are the old one's, as he knows them (beast.js). The other one's head sits beside it on a bare neck and pulls the other
// way, about forty degrees apart and behind, as with everything that's born with two heads. Between the ribs lies the burst stone. at: where its head is, from the palm, cry: it screams
export function twin({pose = "flies", at: to = [19, -31], a = .6, b = .6, open = .5, lit = 0, face = -1, t = 0, cry = 1} = {}) {
  const o = typeof pose === "string" ? POSE[pose] : pose, one = beast(o, {face, t, seeps: [0, 0, 0, 0, 0]}), s = new Sheet(one.w, one.h, one.ox, one.oy), [px, py] = one.more.palm, d = -face, H = [Math.round(px + d * to[0]), Math.round(py + to[1])]
  neck(s, [[px + d * 2, py + 3], [px + d * mix(3, to[0], .3), py + to[1] * .3], [px + d * mix(3, to[0], .8), py + to[1] * .55], [H[0], H[1] + 6]], {n: 5, w: [6.4, 4], knob: 1.4, gap: 1.1})
  s.rows(cry ? CRY : FACE, H[0] - 11, H[1] - 11, LOOK, {flip: d < 0}); s.lay(one, 0, 0)
  const [hx, hy] = one.more.heart; stone(s, hx, hy, {size: .62 * o.gem / .68 * (o.size || 1), a, b, open, lit}); s.more = one.more; return s
}
// ---- the ring, when there are two in it: the same band and the same points that hold the stone (beast.js), but the stone is half as large again and burst from top to bottom, and the two upper points have become fangs that bite into it on both sides of the scar, as on the staff.
// lit: how much light comes out of the scar, 0 to 4, crack: how far it's open, 0 to 3
// The large ring is the grand staff once more, a finger's breadth high: the same claw, bowed over the same stone, and on the other side two small thorns
const GEM = ["....pppp...", "..ppBbbbp..", ".pBb.rr1rp.", ".pb.O11drbp", "pb.lo1rrrbp", "p..ll22rrbp", "...llr2ddbp", "..lrrr223bp", "p..rrrd3rbp", "pp..rr3dbp.", ".Bp..rrbBp.", "..pBbbbBp.."]
export function band({deg = 0, lit = 0, crack = 3} = {}) {
  const s = new Sheet(32, 32, 16, 16), slope = Math.tan(deg * R), side = Math.abs(slope) > 2.4, tones = [[M.eye, -2.4], [M.eye, -1], [M.eye, 1], [M.eye, 3], [M.eye, 4]], flip = Math.abs(((deg % 360) + 360) % 360 - 180) < 90 ? -1 : 1
  GEM.forEach((row, j) => { for (let i = 0; i < 11; i++) { const c = row[i]; if (c === ".") continue; const y = (j - 6) * flip, x = i - 5 + (side ? 0 : Math.round(-slope * y)), n = +c, v = n ? (n > crack ? [M.eye, -.4] : tones[Math.min(4, lit + 1)]) : {p: [M.claw, 2.4], P: [M.batEar, .4], b: [M.claw, -1], B: [M.claw, 1.6], r: [M.eye, lit > 3 ? -.4 : -2], l: [M.eye, lit > 0 ? -.4 : -2], d: lit > 2 ? [M.eye, -2] : [M.lining, -.6], o: [M.eye, lit > 1 ? .7 : -.6], O: [M.eye, 1.4]}[c]; s.put(16 + x, 16 + y, v[0], 0, 0, v[1]) } })
  return s
}
// ==== rough ideas, thrown away afterwards
const under = s => { hold(s); splinted(s) }, hook = (s, pts, w) => bone(s, pts, w, {tip: .5, rim: .2}), mir = l => l.map(([x, y]) => [2 - x, y]), vein = (s, pts, l = 3, w = 1) => s.line(pts, w, M.eye, {lift: l})
const fang = (s, a, b, w = 3.4) => s.group(() => s.poly([[a[0] - w / 2, a[1]], [a[0] + w / 2, a[1]], [b[0] + .6, b[1]], [b[0] - .4, b[1]]], M.bone, {flat: true, lift: 1.6, tone: (x) => (x > a[0] + .4 ? -1.6 : .4)}), M.dark, 0)
// 1: the maw. The claw has driven its two fingers into the corners of its mouth and holds it open round the stone; it bites all the same, and the stone bursts
export function rough1({a = .82, b = .78} = {}) {
  const s = sheet(), C = [1.2, -113]; behind(old(), s, -94, 2.4)
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (y - s.oy < -97 && Math.abs(x - s.ox - 1) < 26) s.data.fill(0, (y * s.w + x) * 4, (y * s.w + x) * 4 + 4)
  const ear = [[-9, -140], [-17, -129], [-23, -136], [-24, -141], [-26.4, -142], [-29, -156], [-20, -150], [-18.6, -147], [-15.6, -146.4]], inner = [[-13, -139.4], [-17.4, -132.4], [-22.4, -140.4], [-26.4, -152], [-19, -146]]
  for (const f of [l => l, mir]) { s.group(() => s.poly(f(ear), M.pelt, {puff: 2, lift: 1}), M.batRim, 0); s.poly(f(inner), M.lining, {flat: true, lift: .4}) }
  s.poly([[-13, -128], [15, -128], [15, -101], [8, -95], [-6, -95], [-13, -101]], M.dark, {flat: true}); for (let k = 0; k < 6; k++) vein(s, [[-9 + k * 4, -126], [-10 + k * 4.4, -100]], -2.2, 1)
  s.group(() => s.poly([[-15, -119], [-15.6, -106], [-9, -96], [1, -91.6], [11, -96], [17.6, -106], [17, -119], [12.6, -113], [11.6, -104.6], [6, -100], [1, -98.6], [-4, -100], [-9.6, -104.6], [-10.6, -113]], M.pelt, {puff: 3, lift: 1}), M.batRim, .1)
  halo(s, ...C, 1.02); stone(s, ...C, {a, b, open: 1.3, size: .98})
  s.group(() => s.poly([[-14, -121], [-17.4, -130], [-15, -139], [-8, -144], [1, -145.4], [10, -144], [17, -139], [19.4, -130], [16, -121], [11.6, -125.4], [6, -128], [1, -128.8], [-4, -128], [-9.6, -125.4]], M.pelt, {puff: 4, lift: 1}), M.batRim, .3)
  for (const f of [l => l, mir]) { s.poly(f([[-13.6, -138.4], [-3, -133], [-4.4, -129.6], [-10, -130.2], [-13.6, -134]]), M.dark, {flat: true}); s.poly(f([[-12, -136], [-4.4, -132.4], [-5.6, -130.8], [-10, -131.6]]), M.eye, {flat: true, lift: 1.4}); s.poly(f([[-10, -134], [-6, -132.4], [-8, -131.8]]), M.eye, {flat: true, lift: 4}); s.line(f([[-14.6, -139.6], [-8, -136.4], [-2.4, -133.6]]), 1.3, M.batRim, {lift: -1.4})
    s.line(f([[-2, -134], [-1.4, -131], [-3.4, -128.6]]), 1, M.batRim, {lift: -2});  fang(s, f([[-7.8, -127]])[0], f([[-5.8, -114]])[0], 4); fang(s, f([[-6.4, -99.6]])[0], f([[-5.4, -108.6]])[0], 3.4); fang(s, f([[-3, -128.6]])[0], f([[-2.6, -124.6]])[0], 2); fang(s, f([[-11, -124.6]])[0], f([[-10.6, -119.6]])[0], 2.4); fang(s, f([[-10, -104]])[0], f([[-10.4, -109]])[0], 2.2)
    for (const [p, q] of [[[-13.6, -122], [-14, -116]], [[-11.6, -121], [-12, -113]]]) s.line(f([p, q]), 1, M.eye, {lift: -.6}); hook(s, f([[-9, -92], [-22, -99], [-26.4, -112], [-20, -121], [-12.6, -118.6]]), 4.4) }
  s.poly([[-1.6, -132], [.6, -133.4], [.2, -129.4], [-1.6, -129]], M.dark, {flat: true}); s.poly([[2.4, -133.4], [4.4, -132], [4.4, -129], [2.8, -129.4]], M.dark, {flat: true})
  s.line([[2, -146], [-.6, -142.6], [3, -139.6], [.4, -136], [1.6, -133.4]], 2.2, M.dark, {}); vein(s, [[2, -146], [-.6, -142.6], [3, -139.6], [.4, -136], [1.6, -133.4]], 2, 1.1); vein(s, [[3, -139.6], [7.6, -141.4], [9, -143.8]], -.2, 1); vein(s, [[-.6, -142.6], [-5, -141.4], [-7, -138]], -.2, 1); for (const [x, y, d] of [[-12, -141, 2], [13, -141.4, -2], [-6, -143.6, 2], [9, -142.6, 2]]) s.line([[x, y], [x + d * 2, y + 1.6]], 1, M.batRim, {lift: -2})
  vein(s, [[-4.8, -114.4], [-2, -111], [-4, -107], [-1, -103]], 3); vein(s, [[7, -114.4], [4, -111.6], [6, -107.6]], 3); vein(s, [[-4.8, -114.4], [-7, -111.6]], 1.4); vein(s, [[7, -114.4], [9, -112]], 1.4); for (const x of [-5, 6]) s.dot(x, -115, M.white, .8, 2, 1)
  basket(s, -84, {beat: 1}); under(s); s.more = {heart: C}; return s
}
// 2: nailed. The claw has gone through both of its wings, its chest is torn open and the stone burns in it, where the heart was; it screams and pulls
export function rough2({a = .82, b = .78} = {}) {
  const s = sheet(), C = [1.2, -112]; behind(old(), s, -94, 2.4)
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (y - s.oy < -97) s.data.fill(0, (y * s.w + x) * 4, (y * s.w + x) * 4 + 4)
  const W = [-23, -141], tips = [[-29, -124], [-26, -106], [-17, -96]], root = [-5, -124]
  for (const f of [l => l, mir]) {
    s.group(() => s.poly(f([root, [-13, -127], W, tips[0], [-24.6, -118], tips[1], [-19.6, -108], tips[2], [-13, -108], [-6, -106]]), M.lining, {flat: true, lift: .9, tone: (x, y) => 1.6 - .09 * Math.hypot(x - 1, y + 112)}), M.batRim, -1)
    for (const t of tips) s.line(f([W, two(two(W, t, .5), [-1, -120], .1), t]), [2, 1.5, .9], M.pelt, {lift: 2.2}); bone(s, f([root, [-13, -125], W]), 4); hook(s, f([W, [-22, -146], [-18, -149]]), 2.4)
  }
  spine(s, [[1, -90], [0, -100], [2, -112], [1, -126], [1, -134]], {out: -1, step: 5, w: 5, thorn: 0})
  s.poly([[-9, -124], [11, -124], [13, -112], [9, -100], [1, -95], [-7, -100], [-11, -112]], M.eye, {flat: true, lift: -2.4}); halo(s, ...C, .84); stone(s, ...C, {a, b, open: 1.2, size: .8})
  for (const f of [l => l, mir]) { [[-121, -10, -128, -15, -139], [-116.6, -13, -121, -20.6, -130], [-110, -14, -111, -22, -116], [-104.6, -12, -102, -18, -99]].forEach(([y, mx, my, tx, ty]) => bone(s, f([[-3.4, y], [mx, my], [tx, ty]]), 3, {tip: .5, rim: .6})); for (const [x0, y0, x1, y1] of [[-12, -127, -6, -119], [-14, -119, -8, -114], [-14, -110, -8, -107]]) vein(s, f([[x0, y0], [x1, y1]]), -.4, 1)
    hook(s, f([[-6, -92], [-20, -92], [-30, -104], [-28, -120], [-19, -127]]), 4.2); vein(s, f([[-19, -126], [-19.6, -119], [-19, -114]]), -.2, 1.4); vein(s, f([[-20, -127], [-17, -127]]), 2, 1) }
  s.rows(CRY, -10, -153, LOOK); basket(s, -84, {beat: 1}); under(s); s.more = {heart: C}; return s
}
// 3: two heads, one stone. Each has its teeth in its half and tears; the wood splits down from it
export function rough3({a = .8, b = .8} = {}) {
  const s = sheet(), C = [1.2, -113]; behind(old(), s, -94, 2.4)
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (y - s.oy < -97) s.data.fill(0, (y * s.w + x) * 4, (y * s.w + x) * 4 + 4)
  spine(s, [[0, -86], [-10, -92], [-21, -101], [-26, -114], [-24, -127], [-16, -134]], {out: -1, step: 5.4, w: k => 7 - 2 * k, thorn: k => 3 + 3 * Math.sin(Math.PI * k), rim: .2}); spine(s, [[2, -86], [12, -92], [23, -101], [28, -114], [26, -127], [18, -134]], {out: 1, step: 5.4, w: k => 7 - 2 * k, thorn: k => 3 + 3 * Math.sin(Math.PI * k), rim: -.4})
  stone(s, ...C, {a, b, open: 5.6, size: .84}); for (const [y, u] of [[-120, 1], [-115, -1], [-109, 2], [-104, 0]]) vein(s, [[-6, y], [1 + u, y + 1.4], [8, y - .6]], 3, 1)
  for (const f of [l => l, mir]) { s.group(() => { s.poly(f([[-19, -135], [-26, -131], [-31, -148], [-23, -145]]), M.pelt, {puff: 2, lift: 1}); s.poly(f([[-14, -137], [-20, -134], [-22, -151], [-15, -145]]), M.pelt, {puff: 2, lift: 1.4}) }, M.batRim, .2); s.poly(f([[-16, -138.4], [-19, -137], [-20.6, -147.4]]), M.lining, {flat: true, lift: .6}) }
  skull(s, [-12.6, -127], 16, {big: 1.3, jaw: .8, eye: 1, face: -1, wound: .9}); skull(s, [15, -127], -16, {big: 1.3, jaw: .8, eye: 1, wound: .9})
  basket(s, -84, {beat: 1, apart: 1}); under(s); s.more = {heart: C}; return s
}
// 4: the claw was a wing, and it's fusing. The staff climbs up the bat: the grain of the pole parts round the stone like wood round a knot, runs up its back, over the nape and into the skull,
// and in front it lets go of the wood and creeps into the fur as roots, thick behind and thin at the end. The left wing is still skin and beats, the right one is the claw, with the rags of its skin
const tufts = (s, pts, l) => { for (const [x, y, u, v] of pts) s.poly([[x - v * .3, y + u * .3], [x + u, y + v], [x + v * .3, y - u * .3]], M.pelt, {flat: true, lift: l}) }
// The strands of the wood, from the pole upwards: its way, how thick in the middle and at the end, after how much of the whole growth it sets out, and how far it has always been there
const STRANDS = [
  {n: "thigh", p: [[-2, -66], [-2.8, -76], [-2.6, -86], [-6, -92.6], [-12, -94.6]], w: [2.4, 1], from: .3, was: .4},
  {n: "belly", p: [[.6, -58], [.2, -76], [1.6, -88], [-2, -95.6], [-8.6, -98.6], [-12.6, -104]], w: [2.8, 1], from: 0, was: .4},
  {n: "chest", p: [[2.8, -64], [3.4, -78], [7.4, -91], [11.4, -101], [12.2, -111], [9.6, -118.6], [4, -123], [-3, -123.4], [-9, -120], [-12, -114]], w: [3, 1], from: 0, was: .45},
  {n: "jaw", p: [[5, -56], [6, -76], [10, -91], [13.6, -102], [13.6, -112], [10.4, -121], [6, -128], [3, -134.6], [-1, -138.8], [-7, -139]], w: [3, 1], from: .1, was: .5},
  {n: "skull", p: [[6.8, -66], [8.6, -78], [12.4, -91], [15.4, -102], [15, -113], [12.4, -122], [8.6, -130], [5.8, -137], [3.6, -144], [-.4, -149.4], [-5.4, -151]], w: [3, 1], from: .2, was: .5}]
  .map(o => ({...o, p: smooth(o.p, 8, false)}))
const grown = (o, far) => o.was + (1 - o.was) * clamp((far - o.from) / (1 - o.from), 0, 1)
// one strand: dark where it lies on, horn, and a light edge that never breaks off. Low on the pole it goes back into the black of the wood
const strand = (s, o, far, {tip = 1, foot = -92} = {}) => {
  const N = Math.max(3, Math.round((o.p.length - 1) * grown(o, far))), p = o.p.slice(0, N + 1), W = p.map((_, i) => { const k = i / N; return mix(o.w[0], o.w[1], Math.pow(k, 1.6)) * Math.min(1, .45 + k * 6) }), side = p.map((v, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(N, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [v[0] + (b[1] - a[1]) / d * W[i] * .34, v[1] - (b[0] - a[0]) / d * W[i] * .34] })
  const low = y => clamp((y - foot) / 22, 0, 1), i0 = p.findIndex(v => v[1] < foot + 8), cutAt = i0 < 0 ? N : i0
  s.line(p, W.map(v => v + 1.6), M.dark, {lift: 0}); if (cutAt > 0) s.line(p.slice(0, cutAt + 1), W, M.pelt, {lift: 1.6}); if (cutAt < N) s.line(p.slice(cutAt), W.slice(cutAt), M.claw, {lift: -1.8})
  s.line(side.slice(1), 1, M.batRim, {tone: (x, y) => -.5 - 2.2 * low(y)}); if (tip) s.dot(p[N][0] - .5, p[N][1] - .5, M.eye, -.6); return p[N] }
// Its head as it suffers. The skull is the approved one (beast.js), but it doesn't bite, it screams: the lower jaw drops as steeply as it can, the tongue stands in the hole, the fangs are small beside it.
// And the eye is torn open: white on every side, the pupil small and rolled back to what is in its skull. look: where to, in dots. wide: how far it's open, 0 to 1
const cries = (s, {jaw = 1.5, ear = .64, look = [1, 0], wide = 1} = {}) => {
  const a = 40 * jaw * R, c = Math.cos(a), n = Math.sin(a), low = l => l.map(([x, y]) => { const X = x + 1, Y = y - 1; return [-1 + X * c + Y * n, 1 - X * n + Y * c] }), lies = (l, by) => { const w = 62 * ear * R, C = Math.cos(w), N = Math.sin(w), [ox, oy] = [2.4 + by, -5]; return l.map(([x, y]) => { const X = x + by - ox, Y = y - oy; return [ox + X * C - Y * N, oy + X * N + Y * C] }) }
  s.group(() => {
    s.poly(lies([[-2, -5], [-1.6, -13], [1.6, -22], [5, -15], [6, -7]], -4), M.pelt, {flat: true, lift: 1}); s.poly(low([[1.6, 0], [-1.6, 3.6], [-6, 4.4], [-11.4, 3], [-12.4, .8], [-10, 1.4], [-6, 1.8], [-3, .4]]), M.pelt, {flat: true, lift: 1.8})
    s.poly([[4.6, 1.6], [6, -3], [4, -7.4], [-1, -9], [-5, -7.4], [-7.6, -5], [-9.6, -5.6], [-11, -9.4], [-13, -6.4], [-13.6, -2.8], [-12.6, -.8], [-9, -.8], [-5, -.6], [-1, .4], [0, 3]], M.pelt, {flat: true, lift: 1})
    s.poly(lies([[-1, -4], [-1, -13], [3, -24], [7.4, -16], [8.6, -5]], 0), M.pelt, {flat: true, lift: 1.4})
    s.poly([[1.8, 1], [-5, -.8], [-12.6, -1], ...low([[-12, 2], [-6, 2.2], [0, 1.6]])], M.dark, {flat: true, lift: 0})
  }, M.batRim, .4)
  s.poly(lies([[1, -6.4], [.8, -13], [3.2, -20.6], [5.8, -14.6], [6.4, -7]], 0), M.batEar, {flat: true, lift: -1.4}); s.poly(lies([[-.4, -8], [0, -13], [1.8, -18.6], [3, -13]], -4), M.batEar, {flat: true, lift: -2.4})
  s.poly(low([[-2, 1.6], [-4.4, -.6], [-7.6, -1.6], [-10, -1], [-10, .6], [-6, 2]]), M.eye, {flat: true, lift: -2.4}); s.line(low([[-4.6, -.2], [-7.4, -1], [-9.4, -.6]]), 1, M.eye, {lift: -.8})
  s.poly([[1.2, 1.2], [-3, .4], [-4.6, 1.4], ...low([[-3.4, .6], [-.6, 1.4]])], M.throat, {flat: true, lift: 1.6})
  s.line([[-11, -8], [-11.8, -5.4], [-10.8, -3.6]], 1, M.pelt, {lift: 4}); s.dot(-12.4, -4, M.dark, 0, 1, 1)
  s.line(low([[-12.6, 1], [-9.6, 2.2], [-5, 2.6], [-1, 1.8]]), 1, M.batRim, {lift: 1}); s.line(low([[-11.6, 3.4], [-6, 4.8], [-1.4, 4], [2, 1]]), 1, M.batRim, {lift: 1})
  const at = (q, mat, l, w = 1, h = 1) => { const [x, y] = s.map(q); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) s.put(Math.floor(x) + i, Math.floor(y) + j, mat, 0, 0, l) }
  at([-11.6, -1], M.bone, 2.4, 1, 3); at([-9, -.8], M.bone, .6, 1, 2); at([-6.4, -.6], M.bone, -.6, 1, 1); for (const [x, h] of [[-11, 2], [-8.4, 1], [-6, 1], [-3.8, 1]]) { const [q] = low([[x, 1.4]]); at(q, M.bone, x < -10 ? 1.6 : -.4, 1, h) }
  // the eye: rolled back as far as it goes, the lid cuts it off above, white is only in front. What's left of the pupil looks at the claw. wide: 1 torn open, below .5 it's going out
  const [ex, ey] = s.map([-3.4, -4.6]).map(Math.floor), key = {k: [M.dark, 0], L: [M.batRim, .8], l: [M.bone, -1.6], w: [M.bone, 2.4], r: [M.eye, -2.4], R: [M.eye, 1.6]}, rows = wide > .5 ? [".kkkk...", "kLLLLk..", "kkwwLLk.", "klwwRLLk", ".klwRRk.", "..krrk.."] : ["........", ".kkkkk..", "kLLLLkk.", "kklwLLk.", ".kkRRk..", "..kkk..."]
  rows.forEach((row, j) => { const q = look[0] < 0 ? [...row].reverse() : [...row]; q.forEach((c, i) => { if (key[c]) s.put(ex - 4 + i, ey - 3 + j, key[c][0], 0, 0, key[c][1]) }) })
}
const WOUND = [
  "......L........", ".....Ll........", "....Lll.L......", "...Llkkl.L.l...", "....lkrkFlrlkF.", "..L.krFFLrfLfff", "..lkrFffLrflrff", ".LlrrFffLrfLrff", "...krrkFlrflfff", "..Ll.kRrrLrlkFF",
  "....LlRRkl.L...", ".....LlRl......", "......LR.......", ".......R.r.....", ".......R.R.....", "......rR.......", ".......r.......", "...............", ".......R......."]
// The claw that runs it through, all in one piece: out of the wood, up its back in one great bow, over the nape and into the skull. in: 0 its point still stands over the nape, 1 it's in. pull: how far the foot bends it away
const TALON = {out: [[5.6, -58], [8, -70], [13.6, -84], [19, -98], [21.4, -111], [21.4, -123], [19.8, -134], [16, -142.4], [11, -147], [6, -150]], bowed: [[5.6, -58], [8, -70], [13.6, -84], [18.6, -98], [20.6, -110], [20.2, -123], [17.4, -132], [12.6, -138.8], [6.4, -142.6], [0, -144]], in: [[5.6, -58], [8, -70], [13.6, -84], [18.6, -98], [20.4, -110], [20.4, -122], [18.6, -132], [14.4, -138.8], [7.6, -141.8], [-.4, -143.4]]}
const talon = (s, k, pull, down = 0) => {
  const q = smooth(TALON.in.map((v, i) => { const p = two(two(TALON.out[i], v, k), TALON.bowed[i], down), h = pull * Math.exp(-Math.pow((i - 5.4) / 1.4, 2)); return [p[0] + 1.6 * h, p[1] - .4 * h] }), 8, false), N = q.length - 1, w = q.map((_, i) => { const t = i / N; return 5.8 - 1.8 * t - 3.4 * Math.pow(Math.max(0, (t - .8) / .2), 2) * (1 - .55 * k) }), d = s.data.slice()
  s.group(() => s.line(q, w, M.claw, {tone: (x, y, t) => -2.9 + 1.9 * t / N}), M.batRim, -.8)
  const mine = new Uint8Array(s.w * s.h); for (let i = 0; i < mine.length; i++) for (let j = 0; j < 4; j++) if (s.data[i * 4 + j] !== d[i * 4 + j]) mine[i] = 1
  return {q, w, mine, N}
}
// Its other wing, torn. It has got it up behind its own neck, and the hand at the bend has hold of the claw: three fingers over it, each with a hook. Behind the hand stand the broken fingers of the wing, with rags of skin.
// reach: 0 it hangs, 1 the hand has hold. jerk: how hard it pulls just now, in dots
const elbowed = ({reach = 1, jerk = 0} = {}) => { const m = (a, b) => two(a, b, reach).map((v, i) => v + jerk * (i ? .3 : 1)); return {jerk, wrist: m([27, -117], [20.6, -144.6]), elbow: m([25.4, -131], [25.6, -129.6]), shoulder: [20.6, -119], ends: [m([28, -103], [24.4, -158]), m([31, -109], [32, -150.4]), m([30, -106], [34, -134.6])]} }
const arm = (s, {wrist: w, elbow: e, shoulder: o, ends: [a, b, c]}, reach) => {
  const q = (p, r, k, v) => { const c = two(p, r, k); return two(c, w, v) }, red = {flat: true, lift: -2.4}          // the edge of the skin hangs in between two bones
  // the skin runs out to the edge on every side, torn: from finger to finger, and from the last one down to the body
  s.poly([w, a, q(a, b, .3, .34), q(a, b, .6, .4), b, q(b, c, .3, .2), q(b, c, .6, .24), c, [c[0] - 3.4, c[1] + 3.4], [c[0] - 2.6, c[1] + 10], [c[0] - 6, c[1] + 9.4], [c[0] - 7.4, c[1] + 19], [c[0] - 10, c[1] + 17], o], M.eye, red)
  for (const f of [a, b, c]) s.group(() => s.line([w, two(two(w, f, .5), e, -.06), f], [2.2, 1.6, .8], M.pelt, {lift: 1}), M.batRim, f === c ? -1.6 : .8)
  s.poly([o, e, w, [w[0] - 1, w[1] + 5], [o[0] - 1, o[1] - 8]], M.pelt, {flat: true, lift: .6})          // upper and lower arm lie against each other: one mass of flesh, no gap
  s.group(() => { s.line([o, e], [4, 2.6], M.pelt, {lift: 1}); s.line([e, two(e, w, .4), w], [2.6, 3, 2.4], M.pelt, {lift: 1.4}) }, M.batRim, -.4)
  if (reach <= .9) for (const k of [-1.6, 0, 1.6]) s.line([w, [w[0] - 3 + k, w[1] + 2.4 + Math.abs(k) * .4]], 1, M.claw, {lift: 3})
}
const hand = (s, {jerk}) => {
  const x = Math.round(jerk), y = Math.round(.3 * jerk), at = ([a, b]) => [a + x, b + y]; s.group(() => s.poly([[11.6, -145.4], [15.4, -148.4], [21, -147.6], [24.4, -142], [24, -136.4], [21.6, -136.4], [19.4, -141], [15, -144]].map(at), M.pelt, {flat: true, lift: 1.4}), M.batRim, .8)
  for (const [a, b, h] of [[12, -145, 8], [16, -143, 9], [20, -139, 9]]) { s.dot(...at([a, b]), M.pelt, .6, 2, h); s.dot(...at([a + 1, b + 1]), M.pelt, 3, 1, h - 3); s.dot(...at([a, b + h]), M.claw, 6, 1, 1); s.dot(...at([a - 1, b + h]), M.claw, 6, 1, 2) }
}
// One outline instead of forty: light only where it ends against the dark, round its head (face) and, half as bright, along the claw (spear). Everything inside, the grain and the roots, is two steps darker,
// and near the stone it has the stone's light. free: what stays as it is
const quieten = (s, C, {spear, free, face, wound} = {}) => {
  const d = s.data.slice(), full = (x, y) => x >= 0 && y >= 0 && x < s.w && y < s.h && d[(y * s.w + x) * 4]
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const n = y * s.w + x, i = n * 4, m = d[i], X = x - s.ox + .5, Y = y - s.oy + .5, edge = !(full(x - 1, y) && full(x + 1, y) && full(x, y - 1) && full(x, y + 1)), l = (d[i + 3] - 128) / 16, far = Math.hypot(X - C[0], Y - C[1]) - 10, nx = d[i + 1] / 127.5 - 1, ny = d[i + 2] / 127.5 - 1
    if (!m || free?.[n]) continue; if (spear?.[n] && m !== M.eye) { if (m === M.batRim) s.put(x, y, m, 0, 0, edge ? 2.2 : -.6); continue }
    if (m !== M.batRim && m !== M.claw || Y > -46 || wound && Y < -138 && X > -9 && X < 10) continue
    if (m === M.batRim && (edge || face?.[n])) s.put(x, y, m, nx, ny, Math.max(l, Y > -92 ? .4 : 2.6)); else if (far < 15 && m === M.batRim) s.put(x, y, M.eye, 0, 0, -2.2 - .06 * far); else s.put(x, y, m, nx, ny, l - (m === M.batRim ? Y > -92 ? 6.4 : 3.4 : Y > -92 ? 4.4 : 1.8))
  }
}
export function fused({deg = 9, jaw = 1.6, ear = .64, hx = -9, hy = -141.6, size = 1.2, turn = .4, lit = 0, far = 1, plan = 0, s0 = .5, s1 = .5, s2 = .45, s3 = .45, s4 = .45, beat = 0, fold = [0, 0, 0], bow: down = 0, bite = 1, set = 0, then = {}, cry = 1, look = [1, 0], wide = 1, quiet = 1, grip = 1, pull = 1, jerk = 0} = {}) {
  // beat: the wing against it, -1 to 1. fold: how far the staff has forced each finger shut. down: how far it has dragged neck and stone into the crook. bite: the claw's finger in its skull, 0 not yet, 1 in. set: how much of it has set hard, from the pole up
  const s = sheet(), o = old(), C = two([.4, -112], [3, -117.6], down), claw = keep => cut(o, s, keep), K = [-9, -98]
  // the wing that is still a wing, wide open
  const shut = [[K, [-15, -112], [-21, -127], [-16, -146]], [K, [-19, -104], [-28, -120], [-25, -150]], [K, [-19, -103], [-28, -114], [-27, -136]]], F = [[K, [-17, -115], [-23.4, -133], [-26.6, -156]], [K, [-23, -110], [-31.6, -123], [-33.8, -141]], [K, [-20, -101], [-30, -106], [-33.4, -119]]].map((f, i) => f.map((v, j) => { const q = two(v, shut[i][j], fold[i]), a = beat * j * j * .02 * (1 + .3 * i), X = q[0] - K[0], Y = q[1] - K[1]; return j ? [K[0] + X * Math.cos(a) - Y * Math.sin(a), K[1] + X * Math.sin(a) + Y * Math.cos(a)] : q })), tip = F.map(f => f[3]), bow = F.map(f => smooth(f, 8, false))
  const hang = (a, b, deep) => [.2, .4, .6, .8].map(k => two(two(a, b, k), K, deep * Math.sin(k * 3.14)))
  s.group(() => s.poly([K, [-6, -122], [-6, -140], [-16, -145], [-22, -148], bow[0][21], ...hang(tip[0], tip[1], .3), tip[1], ...hang(tip[1], tip[2], .16), tip[2], ...bow[2].slice(6).reverse()], M.lining, {flat: true, lift: .6}), M.batRim, -1.4)
  const glowing = (keep, a = 21, b = 33) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (s.data[i] !== M.lining) continue; const X = x - s.ox + .5, Y = y - s.oy + .5; if (!keep(X, Y)) continue; const d = Math.hypot(X - 1, (Y + 112) * .8) + 1.6 * grain(x >> 1, y >> 2); d < a ? s.put(x, y, M.eye, 0, 0, -1) : d < b ? s.put(x, y, M.eye, 0, 0, -2.4) : s.put(x, y, M.lining, 0, 0, 1.2) } }
  glowing(x => x < 0)
  // the skin has given way in two places, a few threads still hold
  s.poly([[-17, -138], [-15.4, -134], [-15.6, -131], [-13.4, -127], [-13.6, -123], [-12, -118.6], [-15.4, -122], [-15.6, -125.6], [-18, -129], [-17.4, -132], [-19, -136]], M.dark, {flat: true}); for (const l of [[[-19, -133.6], [-14.6, -132]], [[-17, -127.6], [-12.6, -126.6]], [[-16, -122.6], [-12.6, -122.6]]]) s.line(l, 1, M.eye, {lift: -1})
  s.poly([[-26.4, -135], [-24.6, -130], [-23.4, -124], [-22, -118], [-24, -119.6], [-25.4, -123], [-27, -126], [-26.4, -130]], M.dark, {flat: true}); for (const l of [[[-28, -129], [-23, -131]], [[-27, -123.6], [-22, -124.6]]]) s.line(l, 1, M.eye, {lift: -2.4})
  for (const f of F) bone(s, f, 2, {tip: .4, n: 8, rim: -1.4})
  // the rags of the other wing: they hang from the claw's fingers and are torn at the foot
  for (const p of [[[5, -139.6], [10, -138], [15, -132.6], [18, -126], [17, -119.6], [15.6, -123], [14.6, -115.6], [13, -122], [11.6, -118.6], [10.8, -127], [8.4, -124.6], [8.6, -132], [6, -133]], [[18.6, -121], [22, -114], [22.6, -104], [20.4, -99], [19, -104], [17.4, -96.4], [16, -103.6], [14, -100], [15, -108], [17, -112]]]) s.poly(p, M.lining, {flat: true, lift: 1.2})
  glowing(x => x > 0, 17, 30)
  claw((x, y) => y > -80); const mark = () => s.data.slice(), foot = new Uint8Array(s.w * s.h), marked = was => { for (let i = 0; i < foot.length; i++) for (let j = 0; j < 4; j++) if (s.data[i * 4 + j] !== was[i * 4 + j]) foot[i] = 1 }
  const limb = elbowed({reach: grip, jerk}); arm(s, limb, grip); const spear = talon(s, bite, grip * pull, down)
  // body and neck, stretched by its own pull: fur, without a line round it
  s.poly([[9.6, -100], [4, -92], [0, -84], [-5, -86], [-9, -93], [-13, -100], [-14.4, -108], [-13.8, -114], [-11.6, -119], [-8.6, -124.6], [-8, -131], [-11, -139], [-9, -145], [-3, -146], [2, -142], [4, -134], [8, -125], [12.4, -115], [12, -107]], M.pelt, {puff: 3, lift: .5})
  tufts(s, [[-12.4, -101, -4, 2.4], [-13.4, -107, -4, 2], [-13, -113, -3.6, 2.4], [-12, -118, -3.6, 2.6], [-11, -95, -3.6, 2]], .6)
  // the leg: thigh, knee, shin, and the foot that holds on to the pole. Its toes run on as roots
  // a bat has skin between its legs: it's stretched from the thigh to the pole and torn
  s.poly([[-16.6, -92], [-6, -92], [-1, -90], [-1.6, -80], [-6, -80.6], [-9, -81.4], [-12.6, -86]], M.lining, {flat: true, lift: 1}); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (s.data[i] === M.lining && x - s.ox > -18 && x - s.ox < 0 && y - s.oy > -93) (x - s.ox) * .5 + (y - s.oy) < -92 + 1.6 * grain(x, 3) && s.put(x, y, M.eye, 0, 0, -2.4) }
  s.poly([[-9.6, -89.4], [-8, -87], [-7.4, -83.4], [-9, -85]], M.dark, {flat: true}); s.line([[-10, -86.4], [-6.6, -87]], 1, M.eye, {lift: -2.4})
  s.group(() => { s.line([[-5, -94], [-12, -95], [-18.6, -93]], [6.4, 5, 3.4], M.pelt, {lift: 1}); s.line([[-18.6, -93], [-14.6, -86], [-8, -79.6]], [3.6, 2.6, 2.4], M.pelt, {lift: .6}) }, M.batRim, -.8); s.line([[-9, -96.4], [-17, -95]], 1, M.pelt, {lift: 3.6})
  const ways = STRANDS.map(v => (down ? {...v, p: v.p.map((q, i) => two(q, HARD[v.n][i], down))} : v)); for (const n of ["skull", "jaw", "chest", "belly", "thigh"]) strand(s, ways.find(v => v.n === n), n === "skull" || n === "jaw" ? 0 : far)
  for (const p of [[[-8.6, -80.6], [-4, -83.6], [1, -82.6], [5.4, -78], [7, -71]], [[-8.6, -79.6], [-4, -80.4], [.4, -77.6], [2.6, -71], [3.4, -63]], [[-8.6, -78.8], [-5.4, -76], [-3.6, -71], [-3, -64]]]) { const q = smooth(p, 5, false), w = q.map((_, i) => 2.4 - 1.5 * i / (q.length - 1)); s.line(q, w.map(v => v + 1.4), M.dark, {}); s.line(q, w, M.claw, {tone: (x, y) => -1.2 - 1.6 * clamp((y + 80) / 12, 0, 1)}) }
  // down there they go under the binding and burst it
  claw((x, y) => y > -67 - 2.4 * ((x + 40) % 3) + (x > 1 ? 2 : 0))
  // finer roots, sideways into the fur
  for (const l of [[[-2, -123.6], [-5.6, -127]], [[-3, -96.6], [-7, -93.4], [-9.4, -94]], [[1, -90], [-2, -88], [-2.6, -84]], [[-9.4, -99.4], [-13.4, -99]]]) s.line(l, 1, M.batRim, {lift: -1.7})
  // the neck's cords, tight from the jaw down to the breast
  for (const l of [[[-9, -138], [-7.6, -131.6], [-3.6, -126.6], [2, -124.4]], [[-5, -138.6], [-3.4, -133.4], [.4, -129.4], [6, -126]]]) s.line(smooth(l, 5, false), 1, M.pelt, {lift: 4.4}); tufts(s, [[-8.4, -126, -3, 2], [-8.4, -133, -3, 1.6]], .8)
  const before = s.data.slice(), face = new Uint8Array(s.w * s.h); s.turn(0, 0, deg, 1, hx, hy); if (cry) cries(s, {jaw, ear, look, wide}); else batskull(s, -1, {jaw, ear, lid: 0, q: 1}); s.straight()
  for (let i = 0; i < face.length; i++) for (let j = 0; j < 4; j++) if (s.data[i * 4 + j] !== before[i * 4 + j]) face[i] = 1
  // the back of the skull and its ear are wood already
  const wooden = []; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, m = s.data[i], X = x - s.ox + .5, Y = y - s.oy + .5; if (Y > -138) continue; const g = (Y + .5 * X + 300) % 3; if (m === M.batEar) s.put(x, y, X > -1 ? M.claw : M.dark, 0, 0, X > -1 ? (g < 1 ? -2 : -3.4) : .8); else if (m === M.pelt && X > -1 && Y < -142) s.put(x, y, M.claw, 0, 0, g < 1 ? -.6 : -2.2) }
  for (const n of ["skull", "jaw"]) { const o = ways.find(v => v.n === n); strand(s, {...o, p: o.p.slice(Math.round(o.p.length * .42))}, far) }
  // the claw's longest finger has gone into its skull from behind. As with the tree round the iron: the bone has been pushed up round it in a torn lip, and it bleeds
  { const {q, w, N} = spear, a = Math.round(N * .72); s.group(() => s.line(q.slice(a), w.slice(a), M.claw, {tone: (x, y, t) => -1.5 + .8 * t / (N - a)}), M.batRim, -.2) }
  if (grip > .9) { const m = mark(); hand(s, limb); marked(m) }
  if (bite >= 1) { s.rows(WOUND, -9 + Math.round(4 * down), -151 + Math.round(2 * down), {L: [M.batRim, 1.4], l: [M.claw, .4], k: M.dark, r: [M.eye, -2.4], R: [M.eye, 1], f: [M.claw, -.9], F: [M.batRim, .2]}) }
  if (bite >= 1 && grip > .9) for (const [l, v] of [[[[4, -146], [8.4, -144.6]], .4], [[[4, -143], [8, -142.6]], -1.6], [[[4, -140.4], [8, -140.8]], .4]]) s.line(l, 1, v > 0 ? M.batRim : M.eye, {lift: v > 0 ? 2 : -2.4})          // it pulls, and the skin at the wound comes along
  // the stone breaks out: the fur is torn round it, horn grows over its edge
  s.poly([[-9.6, -118], [-5, -121.6], [2, -122.6], [8.6, -119.6], [11, -112], [9, -104], [3, -99.6], [-4, -100.6], [-9, -104.6], [-11, -111]], M.dark, {flat: true}); s.lay(crystal({size, turn, lit, k: 1, s0, s1, s2, s3, s4}), Math.round(C[0]), C[1]); s.straight()
  tufts(s, [[-9.6, -115, 3.4, 1], [-10.4, -108.6, 3.4, -1], [-7, -103, 2.4, -2.6], [-6, -120, 2, 3]], .8)
  for (const p of [[[12, -116], [9.6, -117], [6, -115]], [[12.6, -108], [10, -107], [7, -108.6]], [[8.6, -98.6], [7, -101.6], [4, -102.6]]]) { const q = smooth(p, 4, false), w = q.map((_, i) => 2.6 - 1.7 * i / (q.length - 1)); s.line(q, w.map(v => v + 1.4), M.dark, {}); s.line(q, w, M.claw, {lift: -.9}) }
  if (plan) for (let i = 0; i < s.data.length; i += 4) { const m = s.data[i]; if (!m) continue; const t = m === M.pelt || m === M.dark || m === M.batEar ? [M.pelt, 1] : m === M.claw || m === M.batRim ? [M.claw, -1] : m === M.bone ? [M.bone, 0] : m === M.eye && s.data[i + 3] > 110 ? [M.eye, 0] : [M.lining, 1.2]; s.data[i] = t[0]; s.data[i + 1] = s.data[i + 2] = 128; s.data[i + 3] = 128 + 16 * t[1] }
  // One outline instead of forty: light only where it ends against the dark, and round its head. Everything inside, the grain and the roots, is two steps darker, and near the stone it has the stone's light
  if (quiet) quieten(s, C, {spear: spear.mine, free: foot, face, wound: true})
  if (set > 0) { const b = bound(then); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, X = x - s.ox, Y = y - s.oy, u = Math.atan2(-114 - Y, X - 2) / Math.PI, q = (Y > -114 ? .5 * (-58 - Y) / 56 : .5 + .5 * clamp(u, 0, 1)) + .13 * (grain(Y > -114 ? Math.floor(X / 3) : Math.floor(Math.hypot(X - 2, Y + 114) / 3), 5) - .5), k = set * 1.2 - .08 - q; if (k < 0) continue; const was = s.data[i], is = b.data[i]; if (k < .02 && set < .98 && was) { s.put(x, y, M.eye, 0, 0, k < .008 ? .4 : -2.4); continue } s.data.set(b.data.subarray(i, i + 4), i) } }          // the border that creeps: over it wood, before it still the animal
  s.more = {heart: C}; return s
}
// What becomes of it: everything set hard. The neck is the crook now and bows over the stone. There is no head any more, only grain that parts round a knot and once more in front, and whoever looks a second time sees a shut eye and a mouth
const SET = {thigh: [[-2, -66], [-2.8, -76], [-3, -86], [-6, -95], [-10, -104]], belly: [[.6, -58], [.2, -76], [-.6, -90], [-5, -100], [-8.6, -110], [-9.6, -120]], chest: [[2.8, -64], [3.4, -78], [6, -90], [11, -99], [14.4, -109], [13.6, -119], [10.6, -126], [4, -129.6], [-3, -128], [-6.6, -123]],
  jaw: [[5, -56], [6, -76], [9, -90], [14, -100], [16.6, -111], [16, -122], [12.6, -130], [6, -134.6], [0, -135.6], [-7, -132.6]], skull: [[6.8, -66], [8.6, -78], [12, -90], [18, -103], [19, -117], [16, -130], [10, -140], [3, -145.4], [-4, -146.6], [-11, -143], [-14.6, -135.6]], brow: [[17.4, -116], [16.4, -124], [12, -134], [7, -139.6], [1, -141.8], [-3, -139.4], [-7.6, -138.6], [-12, -136.4]]}
const HARD = Object.fromEntries(Object.entries(SET).map(([n, p]) => [n, smooth(p, 8, false)]))
// Second go at what is left: one outline as well, and the claw that ran it through is the crook. It has grown round the head, and what was the head is a swelling in the horn with a crack in it: a shut eye
const BOW = [[5.6, -58], [8, -70], [13.6, -84], [18.6, -98], [20.6, -110], [20.2, -123], [16.4, -134], [9, -141.4], [0, -144], [-8, -141.8], [-13.6, -135.4], [-15.4, -127], [-13.4, -119.6]]
export function bound({size = 1.3, turn = .4, lit = 0, eye = 0, glow = 0, cx = 3, cy = -117.6, s0 = .4, s1 = .4, s2 = .4, s3 = .4, s4 = .4} = {}) {
  const s = sheet(), o = old(), C = [cx, cy], claw = keep => cut(o, s, keep), K = [-7, -97]
  const F = [[K, [-17, -108], [-24, -122], [-19.6, -141]], [K, [-20, -101], [-31.4, -115], [-28.6, -152]]], tip = F.map(f => f[3]), bow = F.map(f => smooth(f, 8, false)), hang = (a, b, deep) => [.25, .5, .75].map(k => two(two(a, b, k), K, deep * Math.sin(k * 3.14)))
  s.poly([K, [-12, -112], [-15.6, -124], bow[0][19], ...hang(bow[0][19], bow[1][20], .3), ...bow[1].slice(4, 21).reverse()], M.eye, {flat: true, lift: -2.4})
  for (const f of F) { const q = smooth(f, 8, false), N = q.length - 1, w = q.map((_, i) => 5.4 - 4.6 * Math.pow(i / N, 1.5)); s.group(() => { s.line(q, w, M.pelt, {lift: 1}); s.line(q.slice(12), w.slice(12), M.claw, {tone: (x, y, t) => -2.8 + 2 * t / (N - 12)}) }, M.batRim, -.6) }
  // what was its elbow, and its two ears: thorns
  for (const [p, b] of [[[[18, -120], [24, -130], [25, -143]], 5.4], [[[-2, -143], [5, -149], [15, -149.6]], 5.6], [[[-7, -142], [-3, -150], [6, -155.6]], 5]]) { const q = smooth(p, 6, false), N = q.length - 1; s.group(() => s.line(q, q.map((_, i) => b - (b - .8) * Math.pow(i / N, .8)), M.claw, {tone: (x, y, t) => -2.6 + 1.6 * t / N}), M.batRim, -.7) }
  claw((x, y) => y > -80)
  s.poly([[-3, -72], [-4, -86], [-9, -98], [-6, -104], [12, -104], [17, -98], [10, -84], [7.6, -72]], M.pelt, {puff: 3, lift: .4})
  // dark between the bow and the stone, and in it the rest of the skin
  s.poly([[-13, -128], [-8, -138], [2, -141], [12, -136], [17, -124], [17, -108], [10, -98], [-6, -98], [-10, -110]], M.dark, {flat: true})
  const first = () => claw((x, y) => y > -104 && y < -91 && Math.abs(x - 4) < 8.4 - (y + 104) * .36)
  for (const n of ["chest", "belly", "thigh"]) strand(s, {...STRANDS.find(v => v.n === n), p: smooth(SET[n], 8, false)}, 1, {tip: 0})
  const was = s.data.slice(), q = smooth(BOW, 8, false), N = q.length - 1, w = q.map((_, i) => { const k = i / N; return 5.8 - .8 * k + 3 * Math.exp(-Math.pow((k - .7) / .1, 2)) - 4.6 * Math.pow(Math.max(0, (k - .78) / .22), 1.1) }), spear = new Uint8Array(s.w * s.h)
  s.group(() => s.line(q, w, M.claw, {tone: (x, y, t) => -3 + 2.4 * t / N}), M.batRim, -.8)
  for (let i = 0; i < spear.length; i++) for (let j = 0; j < 4; j++) if (s.data[i * 4 + j] !== was[i * 4 + j]) spear[i] = 1
  // the grain runs along it and parts round the crack, as wood does round a knot
  const side = (i, v) => { const a = q[Math.max(0, i - 1)], c = q[Math.min(N, i + 1)], d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [q[i][0] + (c[1] - a[1]) / d * v, q[i][1] - (c[0] - a[0]) / d * v] }, knot = i => 2.3 * Math.exp(-Math.pow((i / N - .7) / .055, 2))
  for (const [v, a, b, l] of [[.5, .5, .84, -3.6], [-.5, .16, .9, -3.6]]) { const g = []; for (let i = Math.round(a * N); i <= b * N; i++) if ((i * 7 + (v > 0 ? 3 : 0)) % 23 > 2) g.push(side(i, v * (1 - .5 * Math.max(0, i / N - .75) / .25) + Math.sign(v) * knot(i))); s.line(g, 1, M.claw, {lift: l}) }
  // the crack: a shut eye. And before the point another one, with what is left of its teeth
  const e = side(Math.round(.7 * N), 0), W = [[-4.6, 1.6], [-1.6, -1.2], [2.4, -1.8], [5, -.6], [1.6, 1], [-2, 2.4]].map(([x, y]) => [e[0] + x, e[1] + y]); s.poly(W, M.dark, {flat: true}); if (eye > .1) { s.poly([[-3, 1], [-.6, -1], [2.8, -1], [.6, 1]].map(([x, y]) => [e[0] + x, e[1] + y]), M.eye, {flat: true, lift: -1 + 2.4 * eye}); s.dot(e[0] - .6, e[1] - .5, M.eye, 3 * eye) }
  { const m = [.83, .86, .89, .92].map(k => side(Math.round(k * N), -.4)); s.line(m, 1, M.dark, {}); for (const k of [.84, .88]) { const p = side(Math.round(k * N), -1.4); s.dot(p[0] - .5, p[1] - .5, M.claw, 5) } }
  claw((x, y) => y > -67 - 2.4 * ((x + 40) % 3) + (x > 1 ? 2 : 0))
  s.poly([0, 1, 2, 3, 4, 5, 6, 7].map(i => [C[0] + 11.4 * Math.cos(i * .785), C[1] + 11.4 * Math.sin(i * .785)]), M.dark, {flat: true}); s.lay(crystal({size, turn, lit, k: 1, s0, s1, s2, s3, s4}), Math.round(C[0]), C[1]); s.straight()
  for (const p of [[[15.6, -112], [13, -111], [10, -112.6]], [[10, -103], [8.6, -106.6], [5.6, -108]], [[-8.6, -108], [-6, -109.6], [-4, -112]], [[-5, -101], [-3, -105], [-.6, -107]]]) { const q = smooth(p, 4, false), w = q.map((_, i) => 2.6 - 1.7 * i / (q.length - 1)); s.line(q, w.map(v => v + 1.4), M.dark, {}); s.line(q, w, M.claw, {lift: -.9}) }
  first(); quieten(s, C, {spear})
  if (glow > .02) for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, m = s.data[i], d = Math.hypot(x - s.ox + .5 - C[0], y - s.oy + .5 - C[1]) - 11, far = 26 * glow; if (m === M.batRim && d > 0 && d < far) s.put(x, y, M.eye, 0, 0, -2.6 + 3 * glow * (1 - d / far)) }
  s.more = {heart: C}; return s
}
// The two in one, when the staff flies. The first is the approved bat, dot by dot. Out of its breast, through its back, comes the claw, and on the claw hangs the second one: horn like the claw, screaming, and it pulls away from the first
export function twins({pose = "flies", t = 0, face = -1, at: to = [21, -35], deg = 14, jaw = 1.5, ear = .7, big = 1, lit = 0, look = [1, 0], wide = 1} = {}) {
  const o = typeof pose === "string" ? POSE[pose] : pose, one = beast(o, {face, t, seeps: [lit, lit, lit, lit, lit]}), s = new Sheet(one.w, one.h, one.ox, one.oy), [px, py] = one.more.palm, d = -face, k = (o.size || 1) * big, at = (x, y) => [px + d * x * k, py + y * k], [X, Y] = to
  const horn = (l, a, b) => { const q = smooth(l.map(v => at(...v)), 8, false), N = q.length - 1; s.group(() => s.line(q, q.map((_, i) => (a - (a - b) * i / N) * k), M.claw, {tone: (x, y, u) => -2.8 + 2 * u / N}), M.batRim, -.4) }
  // rags of skin between the claw and the back, then the claw
  s.poly([[3, -2], [9, -13], [13, -22], [13.4, -14], [17, -16], [16, -8], [20, -7], [13, -2]].map(v => at(...v)), M.lining, {flat: true, lift: 1})
  horn([[0, 12], [11, 4], [18, -9], [21, -22], [X - .6, Y + 2]], 5.6, 3.4)
  // its head, looking the other way: horn, only eye and mouth are still alive
  const h = new Sheet(72, 72, 36, 36); h.turn(0, 0, deg, k, 0, 0); cries(h, {jaw, ear, look, wide}); h.straight()
  for (let y = 0, i = 0; y < h.h; y++) for (let x = 0; x < h.w; x++, i += 4) { const m = h.data[i]; if (m !== M.pelt && m !== M.batEar) continue; const g = ((y - 36) * .9 + .5 * (x - 36) + 400) % 3; h.put(x, y, M.claw, 0, 0, (m === M.batEar ? -1.8 : 0) + (g < 1 ? -.8 : -2.4)) }
  s.lay(h, Math.round(at(X, Y)[0]), Math.round(at(X, Y)[1]), d > 0); { const [x, y] = at(X - 1, Y + 3); s.dot(x, y, M.eye, 1, 2, 1); s.dot(x + d, y + 1, M.eye, 1, 1, 4); s.dot(x + d, y + 7, M.eye, 1) }
  s.lay(one, 0, 0)
  // where the claw goes in: a hook over the shoulder, and the breast is torn
  horn([[12, 3], [9, -4], [2, -7], [-5, -3]], 3.4, 1); horn([[10, 6], [8, 13], [1, 15]], 3, 1)
  s.more = one.more; return s
}
// ---- how it gets there. t in seconds
const go = (t, a, b) => { const k = clamp((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k) }, hits = (t, a, up = .05, down = .5) => (t < a ? 0 : t < a + up ? (t - a) / up : Math.exp(-(t - a - up) / down * 3)), shakes = (t, f, p = 0) => Math.sin(t * f * 6.283 + p)
// Burst, strain, burst, and then for a breath nothing at all, before the claw goes in. One finger after the other is broken shut, it's dragged down, the border runs over it. Dark. Then the stone catches fire, and at the very end the knot opens once
export function course({t = 0} = {}) {
  const a = t < .52 ? 1 : 0, strain = go(t, .5, .62) * (1 - go(t, .92, .98)), b = go(t, .94, .98) * (1 - go(t, 1.24, 1.32)), stab = t < 1.66 ? 0 : t < 1.8 ? 1 : Math.exp(-(t - 1.8) * 2.4), weak = go(t, 1.9, 2.1) * (1 - go(t, 2.76, 2.9))
  const snap = [hits(t, 2.68, .05, .22), hits(t, 2.46, .05, .22), hits(t, 2.26, .05, .22)], fold = [go(t, 2.66, 2.76), go(t, 2.44, 2.54), go(t, 2.24, 2.34)], down = Math.pow(clamp((t - 2.92) / .34, 0, 1), 2), set = clamp((t - 3.22) / .78, 0, 1), fire = t < 4.2 ? 0 : t < 4.28 ? (t - 4.2) / .08 : Math.exp(-(t - 4.28) * 1.5), dark = go(t, 3.7, 4) * (t < 4.2 ? 1 : 0), eye = go(t, 5.32, 5.42) * (1 - go(t, 5.62, 5.7))
  const flap = a * Math.sin(t * 24) + b * 1.1 * Math.sin((t - .94) * 23) + weak * .35 * Math.sin(t * 15), hurt = Math.max(stab, .55 * snap[2], .55 * snap[1], .8 * snap[0]), pull = a * Math.max(0, Math.sin(t * 6)) + strain, live = 1 - go(t, 2.9, 3.2)
  const wood = {s0: .4, s1: .4, s2: .4, s3: .4, s4: .4, glow: .9 * fire, eye}; for (const n of ["s0", "s1", "s2", "s3", "s4"]) wood[n] = dark ? .4 * (1 - dark) : t < 4.2 ? .4 : .4 + .62 * fire
  const tug = (at, n) => { const d = t - at; return d < 0 ? 0 : d < .06 ? d / .06 : Math.exp(-(d - .06) * n) }, jerk = 2 * tug(2.0, 7) + 2.6 * tug(2.34, 6) + 1.4 * tug(2.62, 8), torn = go(t, 2.86, 3.02), reach = t < 1.7 ? clamp(.12 + .16 * a * Math.sin(t * 20) + .1 * b * Math.sin(t * 22), 0, .4) : (.12 + .88 * go(t, 1.72, 1.9)) * (1 - torn) + .3 * torn
  return fused({far: .3 * go(t, .55, .95) + .26 * go(t, 1, 1.24) + .1 * go(t, 1.3, 1.64) + .34 * go(t, 1.68, 2.1), grip: reach, jerk, pull: 1 + .5 * jerk, beat: .8 * flap + .5 * strain + .55 * go(t, 1.28, 1.4) * (t < 1.66 ? 1 : 0) - 1.1 * stab * live, fold, down, bow: down, bite: t < 1.3 ? .1 * Math.sin(t * 9) * a : t < 1.625 ? -.16 * go(t, 1.3, 1.5) : t < 1.66 ? .55 : 1, set, then: wood,
    deg: 9 - 7 * pull + b * 7 * Math.sin((t - .94) * 14) + 17 * hurt * live + 3.4 * jerk * reach - 32 * down, hx: -9 - 1.8 * pull + 2 * hurt * live + .9 * jerk * reach + 4.6 * down + (strain > .5 ? .5 * Math.sign(Math.sin(t * 75)) : 0), hy: -141.6 + a * 1.2 * Math.sin(t * 12) - 2 * hurt * live + 3.4 * down, cry: t < 1.66 ? 0 : 1, wide: t > 3.2 ? .4 : 1, look: t < 2.2 ? [1, 0] : t < 2.9 ? [-1, 1] : [0, 1], jaw: t >= 1.66 ? clamp(1.05 + .6 * hurt + .1 * Math.sin(t * 40) * live - .5 * down, .3, 1.7) : clamp(.7 + .35 * hurt + .25 * a * Math.sin(t * 17) - .35 * strain + .2 * b - .28 * go(t, 1.3, 1.45) * (t < 1.66 ? 1 : 0) - .4 * down, .22, 1.1), ear: clamp(.64 + .25 * hurt - .2 * go(t, 1.3, 1.45) * (t < 1.66 ? 1 : 0), .4, .92),
    s0: .3 + .5 * stab, s1: .3 + .5 * stab, s2: .3, s3: .3, s4: .3, size: 1.2 + .1 * down})
}
// only the pole with its papers, for roughs
export function pole() { const s = sheet(), o = old(); cut(o, s, (x, y) => y > -68); s.more = {heart: [0, -112]}; return s }
