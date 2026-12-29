// What holds his heads and his hands together: three necks, shoulders, a chest, two arms, a lap and two legs under one coat.
// He sits. 0,0 is the ground between his feet, up is minus. A sleeve is always worked out for the arm on the right of the picture.
import {MAT as M, Sheet, grain} from "./paint.js"
const flip = p => p.map(([x, y]) => [-x, y])
const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c } return c }
const ragged = (a, b, n, deep, lean = 0, seed = 1) => { const out = []; for (let i = 0; i < n; i++) { const t = i / n, u = (i + .55) / n, d = deep * (.6 + .7 * grain(i, seed)); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [a[0] + (b[0] - a[0]) * u + lean, a[1] + (b[1] - a[1]) * u + d]) } out.push(b); return out }
// A fold: a dark wedge that runs out into a point, and the lit edge of the cloth above it
const fold = (s, a, b, deep = 1, bow = 0) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = u[0] < 0 ? [-u[1], u[0]] : [u[1], -u[0]], at = (t, k) => [a[0] + (b[0] - a[0]) * t + n[0] * (k + bow * 4 * t * (1 - t)), a[1] + (b[1] - a[1]) * t + n[1] * (k + bow * 4 * t * (1 - t))]          // n points up
  s.poly([at(.22, 1.1 * deep), at(.6, 1.9 * deep), at(1, .5), at(.6, .2)], M.coat, {flat: true, lift: .7}); s.poly([at(0, -deep), at(0, deep * .9), at(.5, .7 * deep), at(1, .3), at(1, -.3), at(.5, -.6 * deep)], M.coat, {flat: true, lift: -1.7})
}

export const SHOULDER = [41, -75.6]
// The corners of a sleeve. The upper arm hangs from the shoulder, at the elbow it goes on to the wrist; the outside of the elbow is a corner, the inside a crease.
function corners([ex, ey], [wx, wy], b) {
  const S = [SHOULDER[0], SHOULDER[1] - b], norm = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l, l] }, u = norm(ex - S[0], ey - S[1]), n = [u[1], -u[0]], f = norm(wx - ex, wy - ey), a = [-u[0], -u[1]]
  const c = norm(-(a[0] + f[0]), -(a[1] + f[1])), half = Math.sqrt(Math.max(.02, (1 - a[0] * f[0] - a[1] * f[1]) / 2)), m = -f[1] * c[0] + f[0] * c[1] > 0 ? [-f[1], f[0]] : [f[1], -f[0]], at = (p, d, k, e = [0, 0], j = 0) => [p[0] + d[0] * k + e[0] * j, p[1] + d[1] * k + e[1] * j], E = [ex, ey], W = [wx, wy]
  const tip = at(E, c, Math.min(8 / half > u[2] * .8 ? 9.6 : 12, 8.4 / half)), crease = at(E, c, -Math.min(f[2] * .7, 13, 8 / half)), top = [[25, -87.4 - b], [31, -88 - b], [38, -87.2 - b], [45, -85 - b], [50, -81 - b]], arm = [29, -65 - b], low = Math.min(11, u[2] * .4 - 1), out = c[0] * n[0] + c[1] * n[1] >= 0
  const tight = out && 8 / half > u[2] * .8           // bent so far that the forearm lies before the upper arm
  const all = tight ? [...top, at(S, n, 10.8, u, 3), at(E, n, 8.8, u, -3), tip, at(E, m, 7.8, f, 5), at(W, m, 6.4), at(W, m, -6.4), [25, -74 - b]] : out ? [...top, at(S, n, 10.8, u, 3), at(E, n, 8.8, u, -3), tip, at(E, m, 7.8, f, 5), at(W, m, 6.4), at(W, m, -6.4), crease, at(S, n, -9, u, low), arm, [25, -74 - b]] : [...top, at(S, n, 10.8, u, 3), crease, at(W, m, -6.4), at(W, m, 6.4), at(E, m, 7.8, f, 5), tip, at(E, n, -8.6, u, -2), at(S, n, -9.4, u, low), arm, [25, -74 - b]]
  return {all, tight, S, E, W, u, n, f, c, m, tip, crease, arm, at, len: f[2], fore: [at(E, m, 10, f, -3), at(W, m, 9, f, 2), at(W, m, -9, f, 2), at(E, m, -10, f, 1), at(E, c, -14)]}
}
// One sleeve, from the neck to the cuff in one piece. front: only the part from the elbow on, point for point the same, for what lies in front of the book
export function sleeve(s, elbow, wrist, {b = 0, front = false, towards = false} = {}) {
  const k = corners(elbow, wrist, b), {S, E, u, n, f, c, m, tip, crease, arm, at} = k
  s.group(() => {
    s.poly(k.all, M.coat, {puff: 9})
    fold(s, [arm[0] + 1, arm[1] - 3], at(S, n, 5, u, -1), 1, .6); fold(s, [arm[0] + 2, arm[1] - 1], at(S, n, 5.6, u, 6), 1, .3); fold(s, [arm[0] + 3.4, arm[1] + 1.4], at(S, n, 3.4, u, 13), .9, -.2)       // it pulls at the armpit
    if (k.tight) { fold(s, at(k.W, m, -6, f, -1), at(E, c, -.6), 1.5, .4); fold(s, at(k.W, m, -5, f, -6), at(E, c, 2, f, 5), .8) } else if (!towards) { const q = at(crease, c, 1); fold(s, q, at(E, c, 3, u, -5), .9); fold(s, q, at(E, c, 5), 1); fold(s, q, at(E, c, 2, f, 6), .8) }                                                                     // and it's pushed together inside the elbow
    s.dot(...at(tip, c, -3.6), M.coat, 2.2, 2, 2); s.line([[30, -88 - b], [32.6, -81 - b], [31.6, -73 - b], arm], 1, M.coat, {lift: -2})
  })
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const X = x - s.ox + .5, Y = y - s.oy + .5, i = (y * s.w + x) * 4; if (front ? !inside(k.fore, X, Y) : s.data[i] === M.rim && X < 33 && Y < -64 - b) s.data.fill(0, i, i + 4) }
  return k
}
export function back({elbow, wrist, b = 0, towards = false}) { const s = new Sheet(84, 84, -14, 102); sleeve(s, elbow, wrist, {b, towards}); return s }

// The trunk: the coat's sides, and between its lapels a black chest
export function trunk({breath: b = 0} = {}) {
  const s = new Sheet(80, 60, 40, 98)
  for (const d of [-1, 1]) { const g = d < 0 ? flip : p => p; s.poly(g([[8, -84 - b], [28, -82 - b], [33, -70 - b], [31, -58], [27, -40], [7, -40]]), M.coat, {puff: 9, lift: -1.4}) }
  s.poly([[-15, -86 - b], [15, -86 - b], [13, -64 - b], [8, -40], [-8, -40], [-13, -64 - b]], M.pelt, {flat: true, lift: -1.4})
  s.poly([[-13, -82 - b], [-1, -80 - b], [-1, -69 - b], [-5, -65 - b], [-10, -66 - b], [-13, -72 - b]], M.pelt, {flat: true, lift: 1.7}); s.poly([[1, -80 - b], [13, -82 - b], [13, -72 - b], [10, -66 - b], [5, -65 - b], [1, -69 - b]], M.pelt, {flat: true, lift: 0})
  s.poly([[-8, -62 - b], [-1, -63 - b], [-1, -52], [-6, -52]], M.pelt, {flat: true, lift: 0}); s.line([[0, -82 - b], [0, -44]], 1, M.pelt, {lift: -5})
  return s
}
// What lies over the shoulders: the lapels with their gold edge, the necks, and the mane they come out of
export function yoke({breath: b = 0} = {}) {
  const s = new Sheet(80, 74, 40, 112)
  for (const d of [-1, 1]) {
    const g = d < 0 ? flip : p => p, B = p => g(p.map(([x, y]) => [x, y - b])), notch = d < 0 ? -66 : -67.5
    s.line(B([[29.4, -83], [27, notch + 1], [22, notch + 3], [23, notch + 6], [11.6, -43]]), 1.4, M.coat, {lift: -3})
    s.poly(B([[13, -88], [24, -88], [28.6, -84], [26, notch], [20.6, notch + 2.4], [22, notch + 5], [10, -43], [7, -43], [11, -62], [14, -74]]), M.lining, {puff: 5, lift: 1, tilt: [d * .1, -.1]})
    s.line(B([[28.6, -84], [26, notch], [20.6, notch + 2.4], [22, notch + 5], [10, -43]]), 1.4, M.gold, {tone: (x, y) => (y % 5 === 0 ? -1.2 : 0)}); s.line(B([[13.6, -80], [11, -62], [7, -43]]), 1, M.lining, {lift: -2.4})
  }
  for (const d of [-1, 1]) {                                // the outer necks bend outwards from the middle one's; 13 thick, all in shadow
    const g = d < 0 ? flip : p => p
    s.group(() => { s.poly(g([[9, -80 - b], [25, -81 - b], [30, -90 - b], [36, -98 - b], [30, -108 - b], [17, -104 - b], [13, -92 - b]]), M.pelt, {flat: true, lift: -1.2}); s.line(g([[27, -84 - b], [32, -94 - b]]), 1.6, M.pelt, {lift: 1}); s.line(g([[18, -82 - b], [22, -93 - b]]), 2, M.pelt, {lift: 0}) }, M.pelt, -5)
  }
  s.group(() => {                                          // the mane, in locks that point away from the middle
    for (const d of [-1, 1]) { const g = d < 0 ? flip : p => p, e = ragged([29, -85 - b], [0, -80 - b], 6, 6.4, 1.4, 21 + d); s.poly(g([[0, -92 - b], [16, -92 - b], [26, -90 - b], ...e]), M.pelt, {flat: true, lift: 0}); for (const [x, y] of [[24, -86], [18, -85], [11, -83], [5, -81]]) s.line(g([[x, y - b - 2], [x + 1.6, y - b + 2]]), 1.4, M.pelt, {lift: 1.7}) }
    s.poly([[-9, -104 - b], [9, -104 - b], [10, -90 - b], [8, -80 - b], [0, -76 - b], [-8, -80 - b], [-10, -90 - b]], M.pelt, {flat: true, lift: -1.4})
  }, M.pelt, -5)
  s.line([[-20, -72 - b], [-13, -67.6 - b], [-5, -65.4 - b], [4, -65.4 - b], [12, -67.4 - b], [20, -73 - b]], 1.4, M.gold, {tone: x => (x % 2 ? .5 : -1)})
  for (const [x, y] of [[-21, -73], [20, -74]]) s.poly([[x - 2.6, y - 2.6 - b], [x + 2.6, y - 2.6 - b], [x + 2.6, y + 2.6 - b], [x - 2.6, y + 2.6 - b]], M.gold, {puff: 2, lift: .6})
  return s
}

// The lap. Two thighs that come towards us, so that one sees their thickness and not their length; the coat over them, red cloth sagging between them, the shins going back under him.
// He doesn't sit straight: one foot is turned out, the other drawn back, with only its claws on the floor. sag: how far the cloth gives way under a weight. tap: a claw that is up
export function lap({sag = 0, tap = -1} = {}) {
  const s = new Sheet(120, 72, 60, 56)
  const leg = (x0, x1, y0, y1) => s.group(() => {                                                                                     // the shin of a crow, out of a tuft of black fur
    s.line([[x0, y0], [x1, y1 - 5], [x1, y1]], [4.4, 3.6, 4.6], M.claw, {lift: -.4, tone: (a, b) => (b % 3 === 0 ? -1.4 : 0)}); s.poly([[x0 - 6, y0 - 2], [x0 + 6, y0 - 2], [x0 + 4.6, y0 + 3.4], [x0 + 3, y0 + 1.6], [x0 + 1.6, y0 + 6], [x0 - .6, y0 + 2.6], [x0 - 2.6, y0 + 5], [x0 - 3.6, y0 + 1.6], [x0 - 5.4, y0 + 3]], M.pelt, {flat: true, lift: 0})
  })
  const foot = (x, y, toes) => s.group(() => {
    toes.forEach(([a, b, m], i) => { const u = i === tap && y < 0 ? 1.6 : 0; s.line([[x, y - 5], [x + m, y - 3 - u], [x + a, y + b - 2 - u * 2]], [3.4, 2.8, 2], M.claw, {tone: (p, q) => ((p + q) % 4 === 0 ? -.8 : 0)}); s.line([[x + a, y + b - 2 - u * 2], [x + a + Math.sign(a) * 2.4, y + b + 1 - u * 2]], [2.2, 1], M.nose, {lift: 1.8}) })
    s.poly([[x - 3.4, y - 8], [x + 3.4, y - 8], [x + 3.6, y - 2.4], [x - 3.6, y - 2.4]], M.claw, {puff: 3})
  })
  // his right foot (left in the picture) is drawn back, the heel up, the claws spread on the floor; the left one stands further out, turned away from him
  leg(-21, -17, -20, -9); foot(-17, -3, [[-11, .6, -7], [-5, 3.6, -3.4], [2.6, 4, 1.6], [9, 1, 5.6]])
  leg(26.6, 27, -19, -5); foot(27, 1, [[-10, 2.6, -6], [-2, 5, -1.6], [6, 4.6, 4], [12, .6, 7]])
  // the cloth between the knees: that's where things lie in his lap. One corner of it hangs over the edge of the seat
  s.group(() => { s.poly([[1, -30], [12, -30], ...ragged([13, -13], [3, -10.6], 3, 3.4, 0, 5)], M.lining, {puff: 4, lift: -.6, bump: x => 1.2 * Math.sin(x * 1.1)}); s.line([[3, -13.6], [12.6, -15.6]], 1, M.gold, {lift: -1}) }, M.dark, 0)
  s.group(() => { s.poly([[-20, -46], [24, -46], [18, -35], [12, -30 + sag], [4, -27.4 + sag], [-3, -27.4 + sag], [-10, -31 + sag], [-15, -36]], M.lining, {puff: 7, lift: 0}); for (const [y, d] of [[-41, 2], [-37, 3.6], [-33, 4]]) s.line([[-14 + (y + 41) * .4, y - 1], [-5, y + d + sag * .6], [5, y + d + sag * .6], [17 - (y + 41) * .4, y - 1]], 1, M.lining, {lift: -2}) }, M.dark, 0)
  // the thighs, foreshortened: a lit upper side that comes from under the coat, the hard edge of the knee, and the front below it. A gold band where the breeches end
  const thigh = (x, y, w, h, t) => s.group(() => {                     // x, y: the middle of the knee's edge; t: which way the front leans
    const P = (a, c) => [x + a * w + t * Math.max(0, c), y + c]
    s.poly([[x - w * .84 + t * 3, y - 10], [x + w * .8 + t * 3, y - 10], P(.97, -3), P(1, 2), P(.9, h * .5), P(.72, h), P(-.74, h), P(-.92, h * .5), P(-1, 2), P(-.98, -3)], M.pelt, {flat: true, lift: 0})
    s.poly([[x - w * .66 + t * 3, y - 10], [x + w * .6 + t * 3, y - 10], P(.78, -3), P(.6, .4), P(-.1, 1.4), P(-.66, .6), P(-.82, -3)], M.pelt, {flat: true, lift: 1.7})
    s.poly([P(1, 2), P(.9, h * .5), P(.72, h), P(.2, h), P(.44, h * .55), P(.62, 3)], M.pelt, {flat: true, lift: -1.4}); s.poly([P(-.62, 4), P(-.1, 4.6), P(-.2, h * .6), P(-.5, h * .72)], M.pelt, {flat: true, lift: 1.7})
    for (const p of [[P(-.94, 1.6), P(-.5, 3), P(.1, 3.4), P(.6, 2.2)], [P(-.86, h * .52), P(-.5, h * .8)], [P(.02, h * .5), P(.3, h * .92)], [P(.84, h * .4), P(.4, h * .62)]]) s.line(p, 1, M.pelt, {lift: -5})
    s.poly([P(-.8, h - 1), P(.78, h - 1), P(.74, h + 1.4), P(-.74, h + 1.4)], M.gold, {flat: true, lift: -.6, tone: (u, v) => (u % 5 === 0 ? -1 : 0)}); s.poly([P(-.16, h - 1.6), P(.2, h - 1.6), P(.2, h + 2), P(-.16, h + 2)], M.gold, {puff: 1.4, lift: .6})
  }, M.rim, -1.4)
  thigh(-22, -36, 11, 14, .06); thigh(27, -34.6, 11.6, 14, -.02)
  // the coat: over the thighs, and down outside the knees, with its gold lines
  for (const d of [-1, 1]) {
    const L = d < 0, hem = L ? ragged([-48, -8], [-31, -9], 4, 4.4, .4, 4) : ragged([49, -7], [35, -9], 4, 4.6, -.4, 6)
    s.group(() => {
      s.poly(L ? [[-16, -48], [-25, -47], [-36, -43], [-43, -34], [-46, -20], ...hem, [-32.4, -20], [-32, -30], [-28, -37], [-20, -41]] : [[18, -48], [28, -47], [40, -42], [46.6, -33], [48, -20], ...hem, [37, -19], [38, -29], [35, -36], [25, -40.6]], M.coat, {puff: 6, bump: (x, y) => 1.4 * Math.sin((x * -d + (y + 50) * .24) * .62 + 1) * Math.min(1, Math.max(0, (y + 40) / 14))})
      const f = L ? [[[-30, -41], [-37, -36]], [[-33, -36], [-40, -27]], [[-34, -31], [-39, -18]]] : [[[36, -40], [42, -34]], [[38, -35], [44, -25]], [[39.6, -29], [42, -16]]]; for (const [a, c] of f) fold(s, a, c, .8)
      s.line(L ? [[-20, -41], [-28, -37], [-32, -30], [-32.4, -20], [-31, -9]] : [[25, -40.6], [35, -36], [38, -29], [37, -19], [35, -9]], 1.5, M.gold, {tone: (x, y) => (y % 4 === 0 ? -1.2 : 0)})
      s.line(L ? ragged([-47.4, -10.5], [-32, -11.4], 4, 0) : ragged([48.4, -9.6], [36, -11.4], 4, 0), 1, M.gold, {lift: -.5})
      for (const p of L ? [[[-43, -14], [-43, -21], [-40, -25], [-40, -31]], [[-37.4, -14], [-37.4, -18], [-35.4, -20], [-35.4, -25]]] : [[[44.6, -13], [44.6, -22], [41.6, -25], [41.6, -32]], [[40, -14], [40, -19]]]) { s.line(p, 1, M.gold, {lift: -.3}); const q = p[p.length - 1]; for (const [a, c] of [[0, -2], [-1, -1], [1, -1], [0, 0]]) s.dot(Math.round(q[0]) + a, Math.round(q[1]) + c, M.gold, .6) }
    })
  }
  return s
}
