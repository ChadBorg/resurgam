// The ring's creature in the moment its back is torn out of it: large, close, its face the only thing that has light. First roughs of the one picture, everything in the picture's own dots, 248 by 216
import {MAT as M, Sheet, grain, smooth} from "./paint.js"
const {round, hypot, min, max, PI, sin, cos} = Math, BONE = M.claw, SKIN = M.iron
const arc = (x, y, a, b = a, n = 18, t = 0) => Array.from({length: n}, (_, i) => { const w = i * 2 * PI / n, u = a * cos(w), v = b * sin(w), c = cos(t), s = sin(t); return [x + u * c - v * s, y + u * s + v * c] })
const S = p => smooth(p, 5)
// An eye of horror: white all round, deep in a dark hole, the pupil a point and not in the middle, the brow's shadow across its upper edge
const eye = (s, x, y, r, [px, py], d = 1) => {
  s.poly(S([[x - r * 1.7 * d, y + r * .3], [x - r * 1.1 * d, y - r * 1.2], [x + r * .2 * d, y - r * 1.6], [x + r * 1.4 * d, y - r * 1.05], [x + r * 1.6 * d, y + r * .2], [x + r * .9 * d, y + r * 1.25], [x - r * .4 * d, y + r * 1.4], [x - r * 1.3 * d, y + r * 1.1]]), M.dark, {flat: true})
  s.line([[x - r * 1.2 * d, y + r * .75], [x, y + r * 1.25], [x + r * 1.1 * d, y + r * .8]], 1.6, M.throat, {flat: true, lift: 0})          // the red rim of the lower lid, one sees it when an eye is torn open
  s.poly(arc(x, y, r, r * .96), M.white, {puff: r, lift: 2}); s.line([[x - r * .8, y - r * .7], [x, y - r * .95], [x + r * .8, y - r * .7]], 1.6, M.white, {lift: -6})
  s.poly(arc(x + px, y + py, r * .36), M.throat, {flat: true, lift: -2}); s.dot(round(x + px) - 1, round(y + py) - 1, M.dark, 0, 2, 2)
  for (const [a, l] of [[2.7, .55], [.5, .5], [1.9, .4]]) s.line([[x + r * cos(a), y + r * sin(a)], [x + r * (1 - l) * cos(a + .5), y + r * (1 - l) * sin(a + .5)]], 1, M.throat, {flat: true, lift: 1})
}
// One light, from one side, painted into the drawing: what the candles do doesn't matter to it any more, and he behind it keeps his black. [x, y, z] where it comes from; low, high: the darkest and the lightest step
function baked(s, [lx, ly, lz], {low = .2, high = 6.2, at = null, far = 0} = {}) {
  const l = hypot(lx, ly, lz), d = s.data; for (let y = 0, i = 0; y < s.h; y++) for (let x = 0; x < s.w; x++, i += 4) { const m = d[i]; if (!m || m === M.dark || m === M.eye) continue
    const nx = (d[i + 1] - 127.5) / 127, ny = (d[i + 2] - 127.5) / 127, nz = Math.sqrt(max(0, 1 - nx * nx - ny * ny)), own = d[i + 3] / 16 - 8, k = max(0, (nx * lx + ny * ly + nz * lz) / l), fall = at && far ? 1 / (1 + (hypot(x - at[0], y - at[1]) / far) ** 2) : 1, v = low + (high - low) * k ** 1.35 * fall + own * .5, lev = m === M.throat ? min(v, 4.6) : v
    d[i + 1] = d[i + 2] = 128; d[i + 3] = max(1, min(255, round(128 + 32 * (lev - 2.6)))) }
  return s
}
const tooth = (s, a, b, w = 4) => { s.line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], [w, w * .7, 1], BONE, {lift: 3}) }
// Its back: joint after joint out of the split skull, each with its pair of ribs like a centipede's legs, wet and red between them, the sting at the end
// A lock of fur: from a to its point c over b, broad at the root. It lies flat, only its upper edge has light
const lock = (s, a, b, c, w, l = 0) => { const n = (p, q, k) => { const u = q[0] - p[0], v = q[1] - p[1], h = hypot(u, v) || 1; return [-v / h * k, u / h * k] }, [e, f] = n(a, b, w / 2), [g, h] = n(b, c, w * .34); s.group(() => { s.poly([[a[0] + e, a[1] + f], [b[0] + g, b[1] + h], c, [b[0] - g, b[1] - h], [a[0] - e, a[1] - f]], SKIN, {puff: w * .6, lift: -2.6 + l}) }, M.dark, -1) }
export function spine(s, way, {w = 11, step = 9, sting = 20, ribs = 15} = {}) {
  const p = smooth(way, 14, false), at = []; let left = 0; for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], l = hypot(bx - ax, by - ay); let t = left; while (t < l) { at.push([ax + (bx - ax) * t / l, ay + (by - ay) * t / l, (bx - ax) / l, (by - ay) / l]); t += step } left = t - l }
  const n = at.length, size = i => w * (1 - .42 * i / n)
  s.line(p, 3, M.throat, {lift: 1})
  at.forEach(([x, y, dx, dy], i) => { const k = size(i), l = ribs * (.62 + .5 * sin(PI * min(1, (i + 1) / n * 1.1))) * (i > n - 3 ? .5 : 1); for (const d of [-1, 1]) { const nx = -dy * d, ny = dx * d; s.group(() => s.line([[x + nx * k * .4, y + ny * k * .4], [x + nx * (k * .4 + l * .55) + dx * l * .1, y + ny * (k * .4 + l * .55) + dy * l * .1], [x + nx * (k * .3 + l * .8) + dx * l * .62, y + ny * (k * .3 + l * .8) + dy * l * .62]], [3.4, 2.6, 1], BONE, {lift: d > 0 ? .6 : -1.4}), M.dark, -1) } })
  at.forEach(([x, y, dx, dy], i) => { const k = size(i), h = step * .36, q = (a, b) => [x + dx * a - dy * b, y + dy * a + dx * b]; s.group(() => { s.poly([q(-h, -k * .5), q(-h * .3, -k * .34), q(h, -k * .56), q(h * 1.1, 0), q(h, k * .56), q(-h * .3, k * .34), q(-h, k * .5), q(-h * 1.1, 0)], BONE, {puff: k * .5, lift: .6}) ; s.line([q(-h, 0), q(h * 1.3, 0)], [2.4, 1.4], BONE, {lift: 2.4}) }, M.dark, -1); if (i < n * .55) s.line([q(-h * 1.3, -k * .3), q(-h * 1.3, k * .3)], 2, M.eye, {flat: true, lift: i % 2 ? -1 : 0}) })
  const [x, y] = p.at(-1), [u, v] = p.at(-4), l = hypot(x - u, y - v), dx = (x - u) / l, dy = (y - v) / l; s.group(() => s.poly([[x - dy * w * .3, y + dx * w * .3], [x + dx * sting * .5 - dy * w * .34, y + dy * sting * .5 + dx * w * .34], [x + dx * sting, y + dy * sting], [x + dx * sting * .4 + dy * w * .28, y + dy * sting * .4 - dx * w * .28], [x + dy * w * .3, y - dx * w * .3]], BONE, {puff: 3, lift: 2}), M.dark, -1)
}
// where it comes out: the skull split like a shell, raw inside, the skin turned back over the edge
const split = (s, x, y, r, deg, runs = []) => { s.turn(0, 0, deg, r / 13, x, y); s.group(() => s.poly([[-15, 6], [-12, -4], [-16, -12], [-6, -7], [-3, -13], [2, -7], [8, -14], [10, -5], [17, -9], [14, 5], [9, 10], [6, 17], [3, 12], [0, 24], [-4, 13], [-9, 15]], M.throat, {puff: 5, lift: 2}), M.dark, -1); s.poly([[-9, 2], [-4, -3], [4, -3], [10, 1], [5, 7], [1, 14], [-3, 8]], M.dark, {flat: true})
  for (const [p, q, e] of [[[-13, 3], [-18, -2], [-19, -9]], [[12, 3], [17, -2], [18, -9]], [[-7, -4], [-9, -9], [-7, -14]], [[8, -4], [10, -9], [9, -14]]]) s.group(() => s.poly([[p[0] - 4, p[1]], q, e, [q[0] + 4, q[1] + 2], [p[0] + 4, p[1] + 2]], SKIN, {puff: 3, lift: 1.6}), M.dark, -1)          // the skin bent back over the edge
  s.straight(); for (const way of runs) { s.line(way, [4, 3, 2.4, 3], M.throat, {lift: 0}); s.line(way.map(([a, b]) => [a - 1, b]), 1, M.throat, {lift: 3}); const [a, b] = way.at(-1); s.dot(round(a) - 2, round(b), M.throat, 1, 4, 4) } }          // blood runs out of it, over brow and cheek
// Three quarters from the side, its snout to the right. 0,0: between eye and ear
export function side3(s, x, y, deg = 0, k = 1) {
  s.turn(0, 0, deg, k, x, y)
  s.group(() => { s.poly(S([[6, -28], [6, -48], [18, -66], [28, -64], [30, -46], [22, -26]]), SKIN, {puff: 6, lift: -2.6}); s.poly(S([[11, -30], [12, -46], [20, -58], [24, -50], [22, -36], [18, -27]]), M.throat, {puff: 4, lift: -1.4}) }, M.dark, -1)          // the far ear
  s.group(() => { s.poly(S([[-36, -2], [-32, -20], [-18, -32], [2, -34], [17, -27], [25, -14], [24, 0], [14, 12], [6, 20], [0, 34], [-14, 44], [-30, 38], [-38, 18]]), SKIN, {puff: 24, lift: -.6}) }, M.dark, -1)
  s.group(() => { s.poly(S([[-20, -12], [-40, -24], [-62, -44], [-70, -60], [-58, -64], [-38, -58], [-18, -46], [-6, -28]]), SKIN, {puff: 6, lift: 0}); s.poly(S([[-20, -18], [-38, -30], [-56, -48], [-58, -56], [-40, -50], [-22, -40], [-12, -28]]), M.throat, {puff: 5, lift: .6}); for (const t of [0, 1, 2, 3, 4]) s.line([[-26 - 7 * t, -20 - 6.4 * t], [-22 - 7.4 * t, -38 - 4.4 * t]], 1, M.throat, {lift: -2.2}) }, M.dark, -1)          // the near one, laid back
  // the mouth: the upper jaw stays, the lower one drops
  s.group(() => { s.poly(S([[-2, 10], [2, 28], [12, 46], [24, 58], [34, 60], [41, 54], [40, 46], [32, 20], [14, 8]]), SKIN, {puff: 6, lift: -.4}); s.poly(S([[3, 14], [16, 11], [30, 9], [40, 9], [41, 24], [38, 44], [33, 51], [25, 49], [14, 38], [5, 24]]), M.dark, {flat: true, lift: 0}); s.poly(S([[8, 20], [15, 16], [23, 20], [30, 32], [36, 44], [33, 50], [25, 48], [15, 37]]), M.throat, {puff: 8, lift: 2.4}); s.line([[14, 20], [22, 30], [31, 45]], 1, M.throat, {lift: -2}) }, M.dark, -1)
  s.poly([[2, 13], [10, 11], [9, 18], [6, 24]], M.throat, {flat: true, lift: 0}); s.poly([[4, 14], [8, 17], [6, 27], [3, 21]], M.throat, {flat: true, lift: 3})          // the corner of the mouth, stretched skin
  s.group(() => { s.poly(S([[4, -14], [20, -20], [34, -17], [45, -10], [49, -2], [47, 6], [38, 9], [26, 10], [14, 13], [4, 12], [-2, 2]]), SKIN, {puff: 11, lift: .6}) }, M.dark, -1)
  s.group(() => s.poly(S([[40, -13], [48, -9], [52, -2], [49, 4], [42, 3], [38, -4]]), SKIN, {puff: 5, lift: 1.4}), M.dark, -1); s.poly(arc(47, -2, 1.8, 2.4), M.dark, {flat: true}); s.poly(arc(42, -4, 1.4, 2), M.dark, {flat: true}); s.group(() => s.poly(S([[33, -13], [33, -21], [37, -27], [42, -30], [43, -22], [45, -17], [44, -10]]), SKIN, {puff: 4, lift: .6}), M.dark, -1); s.line([[38, -13], [39, -20], [41, -26]], 1, SKIN, {lift: -4})          // nose and the leaf on it
  for (const [a, b, c] of [[[22, -17], [28, -10], [27, -2]], [[28, -17], [34, -10], [33, -1]], [[18, -13], [22, -5], [20, 4]]]) s.line([a, b, c], 1.4, SKIN, {lift: -4})          // the skin pushed up in folds against the nose
  s.line([[4, 13], [14, 13.6], [26, 10.6], [38, 9.6], [46, 7]], 2, M.throat, {lift: 2})          // its gum
  tooth(s, [42, 8], [42, 22], 5); tooth(s, [30, 10], [30, 20], 4); for (const a of [35, 38.6, 25.6, 21.6, 17.6]) tooth(s, [a, 11], [a - .4, 15], 2.4); tooth(s, [37, 50], [40, 37], 4.4); tooth(s, [28, 51], [29, 42], 3.4); for (const [a, b] of [[23, 47], [19, 43], [15.4, 38.6], [12, 33]]) tooth(s, [a, b], [a + 2, b - 5], 2.4)
  s.line([[41, 22], [40, 30], [41, 37]], 1, M.white, {lift: -1}); s.line([[31, 20], [32, 32], [31, 42]], 1, M.white, {lift: -2})          // spit, drawn out to threads
  eye(s, 12, -5, 5.8, [2, -2]); s.line([[0, -11], [7, -16], [17, -15.6], [23, -9]], [2, 5, 3], SKIN, {lift: 1.4})
  for (const [i, [a, b, c]] of [[[-6, 26], [-2, 38], [4, 50]], [[-14, 34], [-12, 46], [-10, 58]], [[-22, 34], [-24, 46], [-26, 57]], [[-30, 28], [-37, 38], [-43, 50]], [[-34, 16], [-45, 24], [-55, 36]], [[-36, 2], [-48, 7], [-60, 17]], [[-16, 14], [-19, 26], [-18, 37]], [[-25, 10], [-32, 20], [-36, 31]], [[-8, 12], [-9, 22], [-6, 32]], [[-28, -6], [-38, 0], [-45, 10]], [[-18, -4], [-25, 4], [-28, 15]]].entries()) lock(s, a, b, c, 12 - (i > 5 ? 2 : 0), i > 5 ? 1.4 : 0)          // its fur stands up in locks
  s.straight(); return ([a, b]) => { const w = deg * PI / 180; return [x + k * (a * cos(w) - b * sin(w)), y + k * (a * sin(w) + b * cos(w))] }
}
// From the front, thrown at us
export function front(s, x, y, deg = 0, k = 1) {
  s.turn(0, 0, deg, k, x, y); const both = f => { f(1); f(-1) }, X = (p, d) => p.map(([a, b]) => [a * d, b])
  both(d => s.group(() => { s.poly(S(X([[14, -24], [30, -44], [54, -58], [72, -58], [70, -40], [56, -18], [36, -4], [24, -4]], d)), SKIN, {puff: 7, lift: 0}); s.poly(S(X([[24, -24], [38, -42], [56, -50], [64, -48], [58, -32], [44, -16], [30, -10]], d)), M.throat, {puff: 6, lift: .4}); for (const t of [0, 1, 2, 3, 4]) s.line(X([[32 + 6 * t, -34 - 3.4 * t], [36 + 6 * t, -14 - 6 * t]], d), 1, M.throat, {lift: -2.4}) }, M.dark, -1))
  both(d => { for (const [a, b, c] of [[[30, -6], [42, 0], [53, 11]], [[30, 6], [42, 14], [51, 27]], [[27, 20], [38, 30], [44, 44]], [[22, 36], [32, 47], [35, 61]], [[14, 48], [21, 60], [21, 74]], [[5, 54], [8, 66], [5, 78]]]) lock(s, [a[0] * d, a[1]], [b[0] * d, b[1]], [c[0] * d, c[1]], 14) })
  s.group(() => s.poly(S([[0, -40], [18, -36], [31, -22], [35, -4], [32, 14], [27, 34], [20, 52], [10, 60], [0, 62], [-10, 60], [-20, 52], [-27, 34], [-32, 14], [-35, -4], [-31, -22], [-18, -36]]), SKIN, {puff: 24, lift: -.4}), M.dark, -1)
  s.poly(S([[0, 8], [14, 7], [22, 14], [23, 28], [18, 44], [10, 53], [0, 55], [-10, 53], [-18, 44], [-23, 28], [-22, 14], [-14, 7]]), M.dark, {flat: true}); s.poly(S([[-2, 21], [7, 23], [12, 32], [12, 43], [6, 51], [-1, 53], [-7, 49], [-11, 40], [-10, 28]]), M.throat, {puff: 8, lift: 2.4}); s.line([[-1, 24], [1.6, 32], [1, 41], [2, 51]], 1.4, M.throat, {lift: -2.4})
  both(d => { s.poly(X([[21, 12], [25, 18], [25, 30], [20, 42], [21, 28]], d), M.throat, {flat: true, lift: 2}); s.line(X([[27, 4], [30, 16], [27, 30]], d), 1.6, SKIN, {lift: -4}) })
  s.group(() => s.poly(S([[0, -14], [10, -12], [20, -2], [24, 9], [19, 15], [10, 11], [0, 9], [-10, 11], [-19, 15], [-24, 9], [-20, -2], [-10, -12]]), SKIN, {puff: 9, lift: .8}), M.dark, -1)          // the upper lip, drawn up
  both(d => { for (const p of [[[7, -10], [12, -3], [11, 6]], [[13, -9], [19, 0], [18, 9]]]) s.line(X(p, d), 1.4, SKIN, {lift: -4}); s.line(X([[0, 9.6], [10, 11.6], [19, 15]], d), 2, M.throat, {lift: 2}); tooth(s, [15 * d, 13], [14 * d, 30], 5.4); for (const a of [2, 5.6, 9.2]) tooth(s, [a * d, 11], [a * d, 16], 2.6); tooth(s, [12 * d, 52], [13.4 * d, 38], 4.4); for (const a of [2, 5, 8]) tooth(s, [a * d, 55], [a * d, 50], 2.4); s.line(X([[14, 30], [14.6, 35], [13.6, 40]], d), 1, M.white, {lift: -1}) })
  s.group(() => { s.poly(S([[0, -30], [5, -20], [9, -8], [6, 0], [0, 2], [-6, 0], [-9, -8], [-5, -20]]), SKIN, {puff: 5, lift: 1.4}) }, M.dark, -1); both(d => s.poly(arc(4 * d, -4, 1.8, 2.6), M.dark, {flat: true}))
  both(d => { eye(s, 18.6 * d, -13, 6.4, [d > 0 ? -1 : -2, -2.4], d); s.line(X([[7, -21], [13, -25], [24, -22], [30, -14]], d), [2, 5, 3], SKIN, {lift: 1.4}) })
  s.straight(); return ([a, b]) => { const w = deg * PI / 180; return [x + k * (a * cos(w) - b * sin(w)), y + k * (a * sin(w) + b * cos(w))] }
}
export function victim({view = 1} = {}) {
  const s = new Sheet(248, 216, 0, 0), run = (at, ...ways) => ways.map(w => S === 0 ? w : smooth(w, 5, false).filter((_, i) => i % 3 === 0).map(at))
  if (view === 1) { const at = side3(s, 44, 108, -14), [a, b] = at([-8, -30]); split(s, a, b, 15, -24, run(at, [[-2, -26], [2, -20], [-1, -10], [0, 2], [-4, 14]], [[-12, -24], [-16, -12], [-14, 0]])); spine(s, [[a, b + 2], [24, 54], [22, 32], [38, 13], [62, 11], [76, 27]], {w: 12}); return baked(s, [.55, -.75, .5]) }
  if (view === 2) { const at = front(s, 78, 118, 4, .98), [a, b] = at([0, -34]); split(s, a, b, 16, 4, run(at, [[4, -22], [8, -18], [7, -10], [10, 0], [9, 8]], [[-6, -24], [-8, -16], [-26, -4], [-28, 12], [-25, 24]])); spine(s, [[a, b], [58, 64], [28, 52], [16, 30], [34, 10], [66, 7], [92, 18], [102, 34]], {w: 12}); return baked(s, [-.7, -.6, .5]) }
  if (view === 3) { const o = new Sheet(248, 216, 0, 0), at = side3(o, 248 - 66, 130, -34, 1), [a, b] = at([-14, -28]); s.lay(o, 247, 0, true); const x = 247 - a; split(s, x, b, 15, 60, run(p => { const [u, v] = at(p); return [247 - u, v] }, [[-8, -20], [-2, -12], [-4, 0], [-2, 12]])); for (const [p, q] of [[-9, -7], [0, 8], [8, -3], [4, 3]]) s.line([[x + q * .5, b + p], [x + 14, b + p * .8 - 5], [x + 27, b + p * .5 - 9]], [2.4, 1, 1], M.throat, {lift: 1}); spine(s, [[x + 8, b - 3], [112, 104], [146, 97], [178, 89], [204, 80], [224, 62], [230, 38]], {step: 10, w: 12}); return baked(s, [-.3, -.8, .5]) }
  return s
}
