// The grand staff, grander: the same creature, one step further. A draft that nothing loads yet; today's is great.js. 0,0 is where its foot stands. Drawn the way it stands beside him: the wing on the left, away from him
// Its head begins above both places where his fist closes round it: -82 to -54 when he sits, about 21 to 25 higher when he stands
import {MAT as M, Sheet, smooth} from "./paint.js"
const mix = (a, b, k) => a + (b - a) * k
const sheet = () => { const s = new Sheet(118, 200, 68, 190); s.turn(0, 0, 0); return s }
const curve = (p, n = 8) => smooth(p, n, false)
const AXIS = [[0, 8], [0, 0], [1.2, -14], [2.6, -32], [3, -50], [2.6, -66], [1.6, -84], [.4, -108], [0, -130]], way = y => { let i = 1; while (i < AXIS.length - 1 && AXIS[i][1] > y) i++; const [a, p] = AXIS[i - 1], [b, q] = AXIS[i]; return mix(a, b, Math.max(0, Math.min(1, (y - p) / (q - p)))) }
const P = (s, p, m, l = 0) => s.poly(p, m, {flat: true, lift: l}), from = (x, y, p, k = 1) => p.map(([a, b]) => [x + a * k, y + b * k])
const wide = (c, w) => c.map((_, i) => { const k = i / (c.length - 1); let j = 1; while (j < w.length - 1 && w[j][0] < k) j++; return mix(w[j - 1][1], w[j][1], Math.max(0, Math.min(1, (k - w[j - 1][0]) / (w[j][0] - w[j - 1][0])))) })
// a thorn on a curve: side 1 or -1, how long, how broad at its foot, how far it leans towards the end of the curve
const thorn = (s, c, i, side, long, w, lean = .5, m = M.claw) => { const [x, y] = c[i], [a, b] = c[Math.max(0, i - 2)], [p, q] = c[Math.min(c.length - 1, i + 2)], l = Math.hypot(p - a, q - b) || 1, ux = (p - a) / l, uy = (q - b) / l, nx = -uy * side, ny = ux * side; P(s, [[x - ux * w, y - uy * w], [x + nx * long * .55 + ux * long * lean * .3, y + ny * long * .55 + uy * long * lean * .3], [x + nx * long + ux * long * lean, y + ny * long + uy * long * lean], [x + ux * w, y + uy * w]], m) }
const SKULL = [[-11, -13], [-9.4, -17.6], [-4, -20], [4, -20], [9.4, -17.6], [11, -13], [10.4, -9.4], [7.6, -7.6], [7, -2], [4.6, 0], [-4.6, 0], [-7, -2], [-7.6, -7.6], [-10.4, -9.4]]
const EARS = [[[-4, -19], [-10.6, -13], [-15.6, -17.6], [-19.6, -28.6], [-11.4, -23.4]], [[4, -19], [10.6, -13], [15, -15.6], [13.4, -18], [17, -21.6], [13, -21.6], [12, -24]]]
const skull = (s, y) => { const x = way(y); for (const e of EARS) P(s, from(x, y, e), M.pelt); P(s, from(x, y, SKULL), M.claw) }
// a tall block, driven into the crown with its lower end. A crack runs through it from top to tip. open: how far its two halves stand apart
const RIFT = [[-1, -23], [3.4, -12.4], [-2.4, -4], [2.4, 4.6], [-.6, 11], [0, 20]], ONE = [[-8, -18], [-13, -5], [-7.6, 8]], OTHER = [[2.6, -28], [10.4, -16], [13.4, -4], [7, 9]]
const block = (s, x, y, open = 0) => { const half = (p, d) => p.map(([a, b]) => [x + a + d * open * (20 - b) / 30, y + b + (d < 0 ? open * .5 : 0)]); P(s, half([RIFT[0], ...ONE, ...RIFT.slice().reverse().slice(0, 5)], -1), M.eye); P(s, half([RIFT[0], ...OTHER, ...RIFT.slice().reverse().slice(0, 5)], 1), M.eye) }
const foot = s => P(s, [[-2.4, -7], [2.6, -7], [1.6, 0], [0, 8], [-1.2, 1]], M.claw)
const K = -102
// the collar, and below it the grip: long enough for both places
const hilt = s => { P(s, from(way(K), K, [[-5, -3], [5, -3], [9.4, -.6], [9.4, 1.6], [5, 4], [-5, 4], [-9.4, 1.6], [-9.4, -.6]]), M.steel); const c = []; for (let y = -108; y <= -56; y += 2) c.push([way(y), y]); s.line(c, c.map((_, i) => (i < 4 ? 7 : mix(9, 8, i / c.length))), M.claw); s.line([[way(-56) - 5.6, -56], [way(-56) + 5.6, -56]], 3.6, M.steel) }

// ---- one careful step: the same parts in a new order of size. The hook opens to a tall crook, the stone fills it, the face gives way to it
export function careful() {
  const s = sheet(), S = [-6, K + 1], E = [-19, -115], W = [-25.6, -147], T = [[-33, -131], [-31.6, -112], [-21, -93]]
  P(s, [S, E, W, [-31, -140], T[0], [-29, -124], T[1], [-24.6, -106], T[2], [-16, -99.6], [-7, -97]], M.lining)
  for (const t of T) s.line([W, [mix(W[0], t[0], .5) - 1.4, mix(W[1], t[1], .5) - 1], t, [t[0] - .4, t[1] + 3]], [2.4, 2, 1.4, .8], M.pelt)
  s.line([S, E, W], [5, 4, 3.4], M.pelt); const t = curve([W, [-27, -156], [-23.6, -164]], 5); s.line(t, wide(t, [[0, 3.4], [1, .8]]), M.claw)
  const C = curve([[6, K + 1], [17, -107.6], [23.4, -123], [24.6, -144], [19.6, -164], [7, -176.6], [-7, -177], [-16.6, -170], [-18, -161], [-13.4, -155.6]])
  s.line(C, wide(C, [[0, 5.6], [.2, 7.4], [.5, 6.6], [.7, 5.4], [.9, 3], [1, .8]]), M.pelt); for (const [i, l] of [[20, 6], [28, 8], [36, 9.4], [45, 8]]) thorn(s, C, i, 1, l, 3.6, .8)
  block(s, 2, -144.6); skull(s, -107.6); hilt(s)
  for (let i = 0; i < 7; i++) { const y = -49.4 + i * 6.5, w = mix(4.4, 2.4, i / 6), x = way(y); P(s, [[x - w, y - 2.4], [x + w, y - 2.4], [x + w * .8, y + 2], [x - w * .8, y + 2]], M.claw); P(s, [[x + w * .2, y - 2.2], [x + w + 1, y - 1.4], [x + w + mix(5, 2.4, i / 6), y + 3.4], [x + w * .3, y + 1.6]], M.claw); s.line([[x, y], [x, y + 6.6]], mix(2.6, 1.8, i / 6), M.eye) }
  foot(s); const x = way(-54); P(s, [[x - 5, -56], [x - 8, -47], [x - 7, -40], [x - 9.6, -27], [x - 5, -39], [x - 3.4, -46], [x, -56]], M.pelt)
  return s
}

// ---- the bold step: two beings, two sides. The live wing on the left and the dead one's bone on the right rise from the collar round face and stone, a pointed arch, and cross their claws above it; two strands wind down to the foot
export function bolder() {
  const s = sheet(), side = d => curve([[d * 6, K + 1], [d * 17, -108], [d * 22.4, -121], [d * 22.4, -141], [d * 17.6, -158.6], [d * 9, -170.6], [-d * .6, -179.6], [-d * 8, -189]]), A = side(-1), B = side(1), W = A[32]
  const T = [[-28, -169], [-32.6, -146], [-32, -120], [-22, -94]]
  P(s, [...A.slice(6, 36), [-20, -162], T[0], [-26.6, -157], T[1], [-28, -132], T[2], [-24.6, -106.6], T[3], [-13, -100]], M.lining)
  for (const t of T) s.line([W, [mix(W[0], t[0], .5) - 1.6, mix(W[1], t[1], .5) - 1.4], t, [t[0] - 1, t[1] + 3.6]], [2.8, 2.2, 1.6, .8], M.pelt)
  // the dead one's: three spurs of bare bone where the other one has the fingers of its wing
  for (const f of [[[19, -154], [25.4, -158], [27.6, -168], [27, -178]], [[22, -140], [28, -143], [30.4, -151], [30.6, -160]], [[22, -126], [27, -127.6], [29, -133], [29.4, -140]]]) { const c = curve(f, 6); s.line(c, wide(c, [[0, 6], [.3, 4.4], [.7, 2.8], [1, .8]]), M.claw) }
  s.line(B, wide(B, [[0, 5], [.3, 5.8], [.6, 5.2], [.86, 4.6], [1, 1.2]]), M.claw); s.line(A, wide(A, [[0, 5], [.3, 5.8], [.6, 5.2], [.86, 4.6], [1, 1.2]]), M.pelt)
  block(s, 0, -146, 1.5); skull(s, -107.6); hilt(s)
  for (const d of [1, -1]) { const c = []; for (let y = -55; y <= -5; y += 1) { const k = (y + 55) / 50; c.push([way(y) + d * mix(5.6, 1.4, k) * Math.cos(k * Math.PI * 2.5 + .3), y]) } s.line(c, c.map((_, i) => mix(4.6, 2.4, i / c.length)), d < 0 ? M.pelt : M.claw) }
  foot(s)
  return s
}
