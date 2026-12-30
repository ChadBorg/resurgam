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
const GEM = ["..pp...pp..", ".pplllrrpp.", ".lplO1drpr.", "llpl1odrprr", "lOl1lorrdrr", "pllo1rdrrop", "plllo2rrdrp", ".lrrrr2rdr.", ".prrr3rddp.", "bBprr3drpBb", ".bBBpdpBBb.", "...bBBBb..."]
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
// 4: the claw was a wing, and it's fusing. Both wings grow out of the same place, each finger with the same bend. The left one is still skin and beats, the right one is horn, curled up, a few rags of its skin still hang in the corners.
// The horn grows into the fur in thick tongues and the fur holds against it between them, like two pieces that are pressed into each other. It only glows where a tongue is eating its way on just now
const tufts = (s, pts, l) => { for (const [x, y, u, v] of pts) s.poly([[x - v * .3, y + u * .3], [x + u, y + v], [x + v * .3, y - u * .3]], M.pelt, {flat: true, lift: l}) }
// from where on it's horn, before the tongues: x at a height
const LINE = [[1, -165], [1, -142], [2, -134], [6, -126], [8, -118], [8, -106], [4, -98], [1.4, -92], [-1, -87], [-3, -80], [-9, -73]]
// each tongue: where it starts (x, y), where its tip is, how thick
const TONGUES = [[5, -148, -7, -143, 3.4], [4, -138, -12, -130, 4.2], [8, -125, -12, -121.6, 3.6], [8, -101, -12.4, -101, 4.8]]
const across = (p, y) => { for (let i = 1; i < p.length; i++) if (y <= p[i][1] && y >= p[i - 1][1]) return mix(p[i - 1][0], p[i][0], (y - p[i - 1][1]) / (p[i][1] - p[i - 1][1] || 1)); return y < p[0][1] ? p[0][0] : p[p.length - 1][0] }
const hornAt = (x, y, far = 1) => { if (x > across(LINE, y)) return 1; for (const [a, b, c, d, h] of TONGUES) { const tx = mix(a, c, far), k = (x - tx) / (a - tx); if (k < 0 || k > 1.05) continue; const m = mix(d, b, k) - 2.2 * Math.sin(k * 3.1), t = h * Math.pow(k, .55); if (Math.abs(y - m) < t) return 2 } return 0 }
export function rough8({deg = 14, jaw = 1, ear = .72, hx = -8, hy = -137.6, size = 1.2, turn = .4, lit = 0, far = 1} = {}) {
  const s = sheet(), o = old(), C = [.4, -112], claw = keep => cut(o, s, keep), K = [-9, -98]
  const F = [[K, [-21, -112], [-29, -132], [-24.6, -152]], [K, [-25, -107], [-34.4, -121], [-35, -139]], [K, [-21, -96.6], [-33, -99], [-38, -112]]], tip = F.map(f => f[3]), dip = (a, b, k) => two(two(a, b, .5), K, k), bow = F.map(f => smooth(f, 8, false))
  s.group(() => s.poly([K, [-12, -126], [-17, -138], [-22, -141], ...bow[0].slice(18), dip(tip[0], tip[1], .16), tip[1], [-34.6, -126], dip(tip[1], tip[2], .1), tip[2], ...bow[2].slice(6).reverse()], M.lining, {flat: true, lift: .6}), M.batRim, -1.4)
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (s.data[i] !== M.lining) continue; const X = x - s.ox, Y = y - s.oy, d = Math.hypot(X - 1, Y + 112) + 3 * grain(x >> 1, y >> 2); d < 24 ? s.put(x, y, M.eye, 0, 0, -1) : d < 37 ? s.put(x, y, M.eye, 0, 0, -2.4) : s.put(x, y, M.lining, 0, 0, 1.2) }
  // the rags on the claw, behind its fingers: what is left of the same skin
  for (const p of [[[9, -101], [15, -107], [17.6, -116], [18.6, -124], [21, -118], [22.6, -108], [22, -99], [19, -103.6], [17, -99], [13, -102]], [[14, -132], [10, -138.4], [6, -140], [7.4, -136], [9, -136.6], [10, -131], [12, -133.4], [13, -127]]]) { s.poly(p, M.lining, {flat: true, lift: 1.2}); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, X = x - s.ox, Y = y - s.oy; if (s.data[i] === M.lining && X > 5 && Math.hypot(X - 1, Y + 112) < 19) s.put(x, y, M.eye, 0, 0, -2.4) } }
  for (const f of F) bone(s, f, 2, {tip: .4, n: 8, rim: -1.4})
  claw((x, y) => x > 5 || y > -100)
  s.group(() => s.poly([[-8, -99], [-9, -91], [-7, -84], [-6, -77], [-5.4, -70], [-4, -64], [-3, -69], [-1.6, -61], [-.2, -53], [1, -62], [2, -72], [3.6, -66], [4.6, -73], [5.4, -80], [8.4, -87], [12, -93], [13, -98], [4, -102]], M.pelt, {puff: 3, lift: 1, tone: (x, y) => ((x + 1.6 * Math.sin(y * .16) + 40) % 3 < 1 ? 3 : 0)}), M.batRim, -.6)
  // the leg it braces itself with
  s.group(() => { s.poly([[-3, -97], [-9, -97], [-15, -92.4], [-17.4, -87], [-15.6, -84], [-10, -87.6], [-3, -90]], M.pelt, {puff: 3, lift: 1}); s.poly([[-17.4, -87], [-15, -88.6], [-9.6, -84], [-3.6, -81.6], [-3.6, -78.6], [-10, -80.4], [-16, -83.6]], M.pelt, {puff: 2, lift: .6}); tufts(s, [[-14, -93, -3.4, 1.6], [-17, -86.6, -3, 2]], 1) }, M.batRim, -.4); for (const p of [[[-5, -80.6], [-1, -82.4], [2, -80.4]], [[-5, -79.4], [-1, -78.4], [1.6, -75.6]]]) hook(s, p, 2)
  // body, neck and head in one line, all of it fur at first
  const body = [[9.6, -100], [3, -94], [-4, -89], [-9, -92], [-12.6, -100], [-14, -110], [-13.6, -118], [-15, -125], [-17, -131], [-14, -138], [-6, -141], [-2, -135], [4, -129], [10, -123], [12.4, -115], [12, -107]]
  s.group(() => { s.poly(body, M.pelt, {puff: 3, lift: .5}); tufts(s, [[-12.4, -101, -4, 2.4], [-13.6, -107, -4, 2], [-13.6, -114, -3.6, 2.4], [-14.4, -121, -3.6, 2.6], [-9, -92, -3.4, 3], [-15.6, -127, -3, 3]], .6) }, M.batRim, -.4)
  for (const [x, y, l] of [[-9, -136, 4], [-12, -131, 4], [-11.6, -119, 4], [-7, -119, 3], [-10.6, -100, 4], [-6, -92, 3], [-12, -112, 3]]) s.line([[x, y], [x - 1.4, y + l]], 1, M.pelt, {lift: 3.4})
  s.turn(0, 0, deg, 1, hx, hy); batskull(s, -1, {jaw, ear, lid: 0, q: 1}); s.straight()
  // the horn that grows into it
  const is = (x, y) => { const X = x - s.ox + .5, Y = y - s.oy + .5; return Y < -56 && Y > -166 && X < 16 && X > -20 ? hornAt(X, Y, far) : 0 }, skin = m => m === M.pelt || m === M.batEar, todo = []
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, m = s.data[i]; if (!skin(m) || !is(x, y)) continue; const X = x - s.ox, Y = y - s.oy; if (X > 11 && Y > -128 && Y < -100) continue; const edge = [[-1, 0], [0, -1], [0, 1]].some(([a, b]) => skin(s.data[((y + b) * s.w + x + a) * 4]) && !is(x + a, y + b)), up = !is(x, y - 1); todo.push([x, y, edge, up, m === M.batEar, X, Y]) }
  for (const [x, y, edge, up, e, X, Y] of todo) { const near_ = Math.min(...TONGUES.map(([a, b, c, d]) => Math.hypot((X - mix(a, c, far)) * .8, Y - d))); if (edge && near_ < 4.4) s.put(x, y, M.eye, 0, 0, near_ < 2.4 ? 1.6 : -.6); else if (edge) up ? s.put(x, y, M.batRim, 0, 0, .8) : s.put(x, y, M.dark, 0, 0, 0); else if (Y > -92 + 2 * grain(x, 3)) { const g = (X + 1.6 * Math.sin(Y * .16) + 40) % 3; s.put(x, y, g < 1 ? M.batRim : M.pelt, 0, 0, g < 1 ? -3 : g < 2 ? 2.6 : .4) } else s.put(x, y, M.claw, 0, 0, (Y > -98 ? -3 : e ? -2.4 : up ? .2 : -1) - ((Y > -98 ? (X + 1.6 * Math.sin(Y * .16) + 40) % 3 : (Y + X * .3 + 200) % 4) < 1 ? 1.2 : 0)) }
  // the stone, the ribs bent open round it, on the right they're prongs
  s.poly([[-9, -119], [0, -124.6], [9, -119], [11, -111], [8, -103], [0, -99.6], [-8, -103], [-10.4, -111]], M.dark, {flat: true}); s.lay(crystal({size, turn, lit, k: 1}), Math.round(C[0]), C[1]); s.straight()
  for (const [p, q, r] of [[[-4, -121], [-9.6, -121.4], [-13, -124]], [[-7.6, -113], [-12, -113.6], [-15.4, -111.6]], [[-5.6, -104.6], [-10, -103.4], [-12.6, -99.6]]]) { s.group(() => s.line(smooth([p, q, r], 4, false), [2.6, 2.6, 2.4, 2.4, 2, 2, 1.6, 1.4, 1], M.claw, {lift: 1}), M.dark, 0); s.dot(...p, M.eye, 1, 1, 1) }
  for (const p of [[[10, -122], [9, -118], [4.6, -116.6]], [[12.4, -111], [10, -109.6], [6, -110.4]], [[9, -101.6], [7.4, -103.4], [4, -105]]]) hook(s, p, 2.6)
  claw((x, y) => x > 3 && y < -128)
  s.line([[1, -121], [2, -117], [-1, -113.4], [0, -108], [-2, -104]], 1, M.eye, {lift: 2.4}); s.dot(2, -118, M.eye, 3.6, 1, 2); s.dot(-1, -113, M.eye, 3.6, 1, 2)
  s.more = {heart: C}; return s
}
