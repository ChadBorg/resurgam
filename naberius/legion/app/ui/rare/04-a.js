// His face from very close, as one sees it who sits in the box he's looking into. 384 x 216 points, the whole big screen.
// It's his approved head, point for point (naberius.js, middle and side), only four times as large, with more planes between the old ones, and with a lens in front: what's near gets large, what's far stays behind.
// In each eye there are the two lit screens he's looking at, one above the other: that is where the light on his face comes from.
import {MAT as M, Sheet, smooth} from "../paint.js"
export const FW = 384, FH = 216
// Which way a plane looks: his head as a solid thing, deep(a, b) says how far a point of it stands out towards us, and a plane goes through its own corners. So the light can come from where the box is, below him
const norm = (p, deep) => { let x = 0, y = 0, z = 0; for (let i = 0; i < p.length; i++) { const [a, b] = p[i], [c, d] = p[(i + 1) % p.length], e = deep(a, b), f = deep(c, d); x += (b - d) * (e + f); y += (e - f) * (a + c); z += (a - c) * (b + d) } const l = Math.hypot(x, y, z) || 1, k = z < 0 ? -1 / l : 1 / l; return [x * k, y * k] }
// A plane is filled row by row: his face is large, and dot by dot it would take four times as long
const fills = (s, pts, m, [a, b], lift) => { const p = pts.map(q => s.map(q)), n = p.length; let y0 = 1e9, y1 = -1e9; for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]) } for (let y = Math.max(0, Math.floor(y0)); y < Math.min(s.h, y1 + 1); y++) { const c = y + .5, X = []; for (let i = 0, j = n - 1; i < n; j = i++) { const u = p[i], v = p[j]; if (u[1] > c !== v[1] > c) X.push((v[0] - u[0]) * (c - u[1]) / (v[1] - u[1]) + u[0]) } X.sort((u, v) => u - v); for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.max(0, Math.ceil(X[i] - .5)), e = Math.min(s.w, Math.ceil(X[i + 1] - .5)); x < e; x++) s.put(x, y, m, a, b, lift) } return s }
const looks = (s, deep) => { const poly = s.poly; s.poly = (p, m, o = {}) => { let {tilt} = o; if (!tilt && p.raw) { let [x, y] = norm(p.raw, deep); y += o.down || 0; const l = Math.max(1, Math.hypot(x, y) * 1.04); tilt = [x / l, y / l] } return o.flat && !o.bump && !o.tone ? fills(s, p, m, tilt || [0, 0], o.lift || 0) : poly.call(s, p, m, {...o, tilt}) }; return s }, raw = (p, r) => { p.raw = r; return p }
const hump = (v, a, b) => { const k = (v - a) / (b - a); return k <= 0 || k >= 1 ? 0 : Math.sin(k * Math.PI) }, slope = (v, a, b) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k) }
const FRONT = (a, b) => { const x = Math.abs(a); return 24 * Math.sqrt(Math.max(0, 1 - (x / 29) ** 2 - ((b + 22) / 40) ** 2)) + slope(b, -43, -22) * (1 - slope(x, 3, 11)) * 17 * (1 - .75 * slope(b, -12, -2)) + 5 * hump(b, -40, -28) * slope(x, 2, 8) * (1 - slope(x, 16, 22)) - 4 * hump(b, -31, -19) * slope(x, 4, 8) * (1 - slope(x, 15, 20)) }
const SIDE = (u, v) => { const h = u < -8 ? 7 : u < 16 ? 7 + 9 * (u + 8) / 24 : 34, c = u < 16 ? 1 : 12; return 1.2 * h * Math.sqrt(Math.max(0, 1 - ((v - c) / (h * 1.12)) ** 2)) + (u < -8 ? 0 : 3 * hump(v, -12, -4) - 3 * hump(v, -7, 1) * hump(u, -13, 3)) }
const flat = (lift, more) => ({flat: true, lift, ...more}), mirror = p => p.map(([x, y]) => [-x, y])
// As Sheet.group, only piece by piece, so that it can be drawn between two pictures
function* grouped(s, draws, rim, lift = 0) {
  const {w, h} = s, m = new Uint8Array(w * h); for (const d of draws) { s.mask = m; d(); s.mask = null; yield }
  for (let y = 0; y < h; y++) for (let x = 0, i = y * w; x < w; x++, i++) { if (m[i]) continue; const l = x && m[i - 1], r = x < w - 1 && m[i + 1], u = y && m[i - w], d = y < h - 1 && m[i + w]; if (l || r || u || d) s.put(x, y, rim, (l ? 1 : 0) - (r ? 1 : 0), (u ? 1 : 0) - (d ? 1 : 0), lift) } yield
}
const whole = g => { for (;;) { const r = g.next(); if (r.done) return r.value } }
// The two screens in an eye, only on what is eye: the wide one above, the narrow one below. k: how far the box is open
function screens(S, x, y, k, big = 1) {
  if (k <= 0) return; const dot = (a, b) => { const i = ((b + S.oy) * S.w + a + S.ox) * 4; if (S.data[i] === M.eye) S.dot(a, b, M.white, 3) }, w = Math.round(13 * big), h = Math.round(7 * big), v = Math.round(9 * big), n = Math.max(1, Math.round(h * k)), X = Math.round(x), Y = Math.round(y)
  for (let j = 0; j < n; j++) for (let i = 0; i < w; i++) dot(X - (w >> 1) + i, Y - n + j); for (let j = 0; j < h; j++) for (let i = 0; i < v; i++) dot(X - (v >> 1) + i, Y + 2 + j)
}
// The one in the middle. x, y: where the root of his nose is, z: how large, near: 0 as he's drawn, 1 his nose is at the glass. lid: 0 open, 1 pressed shut. k: how far the box is open, jaw: 0 to 1
export const front = o => whole(fronts(o)), besides = o => whole(aside(o))
export function* fronts({x = 192, y = 92, z = 4.2, near = .12, lid = 0, k = 1, jaw = 0, look = [0, 0], sniff = 0, ear = 0} = {}) {
  const s = looks(new Sheet(FW, FH, 0, 0), FRONT), N = near
  // each part of him by itself: how much larger it gets as he comes near, and where it goes. All of it from the root of his nose, 0,-24
  const part = (big, ax, ay, dx, dy) => p => raw(p.map(([a, b]) => { const X = ax + dx * N, Y = ay + dy * N, m = 1 + (big - 1) * N; return [x + ((a - ax) * m + X) * z, y + ((b - ay) * m + Y + 24) * z] }), p)
  const back = (p, up, k) => p.map(([a, b]) => [a, -24 - up * jaw + (b + 24) * (1 - k * jaw)]), skull0 = part(1.02, 0, -30, 0, 1), ears0 = part(.42, 0, -42, 0, 3), snout0 = part(1.62, 0, -15, 0, 1), nose0 = part(2.05, 0, -19, 0, 2.6), skull = p => skull0(back(p, -1.6, .13)), ears = p => ears0(p.map(([a, b]) => [a * (1 + .1 * jaw * Math.max(0, -b - 40) / 20), b + .3 * jaw * Math.max(0, -b - 40) + 3 * jaw])), cheek = part(1.12, 0, -14, 0, 0), snout = p => snout0(back(p, 9, .22)), nose = p => nose0(back(p, 9.6, .06)), low = p => snout0(p.map(([a, b]) => [a, (b + 8) * (.62 + .38 * jaw) - 8 - 9.5 * (1 - jaw)]))
  const both = (f, p, m, o) => { s.poly(f(p), m, o); s.poly(f(mirror(p)), m, o) }, lines = (f, p, w, m, o) => { s.line(f(p), w, m, o); s.line(f(mirror(p)), w, m, o) }
  yield* grouped(s, [() => {
    for (const d of [1, -1]) { const f = p => ears((d > 0 ? p : mirror(p)).map(([a, b]) => [a + d * ear * Math.max(0, -b - 40) * .4, b])); s.poly(f([[-19, -36], [-21, -62], [-18, -65], [-14, -61], [-11, -55], [-8, -50], [-5, -45], [-3, -40]]), M.pelt, flat(.2)); s.poly(f([[-19, -36], [-21, -62], [-18, -65], [-17.4, -57], [-16.4, -40]]), M.pelt, flat(1.2)); s.poly(f([[-16, -40], [-18, -58], [-14.5, -57], [-11, -50], [-8, -43]]), M.ear, flat(-.4)); s.poly(f([[-12.4, -42], [-13.6, -53], [-11, -50], [-8, -43]]), M.ear, flat(-1.8)) }
  }, () => {
    // the mane behind the jaws, in points
    s.poly(cheek([[-18, -34], [-24, -26], [-22, -23], [-28, -15], [-25, -13], [-31, -3], [-27, -3], [-30, 8], [-25, 7], [-26, 40], [26, 40], [25, 7], [30, 8], [27, -3], [31, -3], [25, -13], [28, -15], [22, -23], [24, -26], [18, -34]]), M.pelt, flat(-1.5, {down: -.95})); for (const p of [[[-24, -14], [-20, -13], [-25, -5]], [[-25, -3], [-20, -3], [-25, 6]], [[-22, 6], [-17, 5], [-21, 18]], [[-15, 10], [-9, 9], [-13, 24]]]) both(cheek, p, M.pelt, flat(-.2, {down: -.6}))
  }, () => {
    // the skull, and its planes
    s.poly(skull([[-18, -39], [-14, -44], [-6, -46], [6, -46], [14, -44], [18, -39], [20, -30], [20.5, -22], [25, -14], [20, -14.5], [22, -6], [16, -8.5], [16, -1.5], [11, -5], [7, 0], [-7, 0], [-11, -5], [-16, -1.5], [-16, -8.5], [-22, -6], [-20, -14.5], [-25, -14], [-20.5, -22], [-20, -30]]), M.pelt, flat(0))
    both(skull, [[-17.4, -39.4], [-13.6, -43], [-6.4, -45], [-5, -40], [-9, -36], [-17.4, -40]], M.pelt, flat(1.3)); both(skull, [[-6.4, -45], [-1, -45.4], [-1, -38], [-5, -40]], M.pelt, flat(.6)); both(skull, [[-19.6, -36], [-17.4, -39.4], [-9, -36], [-12, -33.6]], M.pelt, flat(-.6))
    s.line(skull([[0, -45.4], [0, -36]]), 1.4, M.pelt, {lift: -3}); lines(skull, [[-12, -45], [-6, -46], [0, -46]], 1.4, M.pelt, {lift: 2.4})
  }, () => {
    both(cheek, [[-20, -30], [-14, -26], [-11, -16], [-13, -4], [-16, -2.4], [-16, -8.5], [-21, -7], [-19.4, -14.6], [-23.6, -14.4], [-20.4, -22]], M.pelt, flat(-.7)); for (const p of [[[-19.6, -20], [-14.6, -20.6], [-16.6, -14.8]], [[-17.4, -13.6], [-12.6, -14.6], [-14.6, -8]], [[-21.6, -24.4], [-17, -25], [-19.4, -20.4]]]) both(cheek, p, M.pelt, flat(1.2))
    both(cheek, [[-18, -27], [-12, -24.6], [-8, -21], [-10, -17], [-14, -20.6]], M.pelt, flat(1)); lines(cheek, [[-13, -25], [-10.4, -17], [-12, -7]], 1.6, M.pelt, {lift: -3})
  }], M.rim, -.4)
  // the bridge of his nose: three planes, a hard edge on each side
  s.poly(snout([[-3, -41], [3, -41], [4, -31], [5.6, -21], [-5.6, -21], [-4, -31]]), M.pelt, flat(1.5)); both(snout, [[-3, -41], [-1.2, -41], [-1.6, -30], [-2, -21], [-5.6, -21], [-4, -31]], M.pelt, flat(.5)); lines(snout, [[-4, -38], [-5, -30], [-6.6, -21]], 1.6, M.pelt, {lift: -2.6})
  yield
  // his mouth, and what drops out of the picture when he yawns
  yield* grouped(s, [() => {
    if (jaw > .05) {
      // the lower jaw goes down and stays there, with everything in it: the black of the throat, the palate's arch, the cheeks stretched between the jaws, the teeth, and the tongue, which is narrower and rolls itself up at its tip
      const top = p => snout(p), hole = [...top([[-8.6, -9], [-6, -6.4], [0, -7.4], [6, -6.4], [8.6, -9]]), ...low([[8.2, -7], [6.6, -1], [4, 3], [0, 4], [-4, 3], [-6.6, -1], [-8.2, -7]])]; s.poly(hole, M.dark, flat(-3))
      s.poly(smooth([...low([[-8.8, -8]]), ...low([[-7.8, -.4], [-5, 5], [0, 6.6], [5, 5], [7.8, -.4], [8.8, -8], [6.9, -6.6], [5.7, -.4], [3.3, 2.7], [0, 3.4], [-3.3, 2.7], [-5.7, -.4], [-6.9, -6.6]])], 3), M.muzzle, flat(.1)); s.poly(low([[-3.6, 4.4], [3.6, 4.4], [2.4, 6.2], [-2.4, 6.2]]), M.muzzle, flat(1.3))
      s.poly(top([[-7.4, -7.6], [0, -9.4], [7.4, -7.6], [5, -4.4], [0, -5.4], [-5, -4.4]]), M.throat, flat(-1.4)); for (const v of [-6.6, -5.4]) s.line(top([[-5, v + 1.2], [0, v], [5, v + 1.2]]), 1.4, M.throat, {lift: -2.6}); s.poly(smooth(low([[-3.6, -10], [0, -13], [3.6, -10], [3, -6], [-3, -6]]), 3), M.dark, flat(-4))
      lines(low, [[-7.2, -7.4], [-6.1, -1], [-3.5, 2.4], [0, 3.2]], 2.4, M.dark, {lift: -1})
      for (const [a, b, h] of [[-6.1, -2.6, 2.2], [-6.4, -5, 1.8]]) both(low, [[a - .7, b + .6], [a + 1, b + .9], [a + .5, b - h]], M.bone, flat(-.6))
      // the tongue: from the dark forward, a furrow along the middle, and the tip turned up
      const T = [[-2.2, -10], [2.2, -10], [3.6, -6], [3.8, -1.6], [2.6, 1.6], [0, 2.4], [-2.6, 1.6], [-3.8, -1.6], [-3.6, -6]]; s.poly(smooth(low(T), 4), M.throat, flat(-1.7)); for (const [y, l] of [[-7.6, -.5], [-5, .4], [-2.6, 1]]) s.poly(smooth(low(T.map(([u, v]) => [u, v < y ? y - .5 * Math.max(0, 1 - Math.abs(u) / 2.4) : v])), 4), M.throat, flat(l)); s.line(low([[0, -8.6], [.2, -4.6], [0, -.6]]), 2.2, M.throat, {lift: -1.6})
      s.poly(smooth(low([[-3, .1], [0, -1.1], [3, .1], [2.5, 2], [0, 2.7], [-2.5, 2]]), 4), M.throat, flat(2.1)); s.line(smooth(low([[-2.8, .1], [0, -1], [2.8, .1]]), 4, false), 1.6, M.throat, {lift: -2})
      for (const [a, h] of [[-2.9, 1.8], [-1.7, 1.6], [-.55, 1.5]]) both(low, [[a - .55, 3.5], [a + .55, 3.5], [a, 3.4 - h]], M.bone, flat(.3)); both(low, [[-5.5, 2.4], [-3.7, 3.4], [-4.7, -4.6]], M.bone, flat(1)); lines(low, [[-4.6, 2.4], [-4.7, -2.6]], 1.2, M.bone, {lift: -1.4})
    } else s.poly(snout([[-6, -9], [6, -9], [4.4, -1], [-4.4, -1]]), M.muzzle, flat(-1.6))
  }, () => {
    s.poly(snout([[-6, -24], [6, -24], [9.5, -16], [9.4, -9], [4.4, -6.4], [0, -7.4], [-4.4, -6.4], [-9.4, -9], [-9.5, -16]]), M.muzzle, flat(0)); both(snout, [[-6, -24], [-4, -23], [-6.4, -15], [-9.5, -16]], M.muzzle, flat(-.9)); both(snout, [[-5, -19.6], [-8.6, -15.8], [-7.6, -12.4], [-3, -14.2]], M.muzzle, flat(1.4)); both(snout, [[-9.3, -12], [-7.6, -12], [-6, -7.8], [-9.2, -9]], M.muzzle, flat(.6)); both(snout, [[-3, -14], [-.4, -14], [-.4, -8], [-4, -7.4]], M.muzzle, flat(-.7))
    lines(snout, [[0, -7.4], [-4.4, -6.4], [-9.4, -9]], 2, M.dark, {lift: -2}); s.line(snout([[0, -15], [0, -7.4]]), 2, M.dark, {lift: -2}); for (const [a, b] of [[-4.6, -11.6], [-6.4, -13], [-6.6, -10.4], [-8, -11.6]]) for (const d of [1, -1]) { const [[u, v]] = snout([[d * a, b]]); s.dot(u, v, M.dark, -1, 2, 2) }
    for (const [a, h] of [[-6, 6.2], [-7.6, 2.6], [-4.4, 2], [-3, 1.8], [-1.6, 1.6]]) both(snout, [[a - (h > 4 ? 1.1 : .7), -7.6], [a + (h > 4 ? 1.1 : .7), -7.2], [a, -7.4 + h]], M.bone, flat((h > 4 ? .8 : -.2) + 2.2 * jaw))
  }], M.dark)
  // his nose: the top catches the light, the wings stand out beside two black holes
  const W = 1 + .07 * sniff; const n = p => nose(p.map(([a, b]) => [a * W, b])); yield* grouped(s, [() => { s.poly(n([[-3.6, -24], [3.6, -24], [5.8, -22], [5.6, -19], [4, -17.2], [1.6, -15.6], [-1.6, -15.6], [-4, -17.2], [-5.6, -19], [-5.8, -22]]), M.nose, flat(-.4)); s.poly(n([[-3.6, -24], [3.6, -24], [4.4, -22.4], [1.4, -21.4], [-1.4, -21.4], [-4.4, -22.4]]), M.nose, flat(2.6)); both(n, [[-5.8, -22], [-4.6, -22.2], [-3.4, -20.8], [-5.4, -19.4]], M.nose, flat(1.4)) }], M.dark)
  both(n, [[-4.8, -20], [-3.2, -21], [-1.2, -20], [-1.6, -18.4], [-3, -18.8], [-4, -18]], M.dark, flat(-4)); lines(n, [[-4.8, -20.6], [-3.2, -21.6], [-1.2, -20.6]], 1.4, M.nose, {lift: 4}); s.line(n([[0, -21], [0, -15.8]]), 1.6, M.dark, {lift: -3}); s.line(n([[-2.6, -23.4], [1, -23.4]]), 1.6, M.nose, {lift: 6.6})
  // his eyes, slanted, under a hard brow. The upper line stays straight however wide he opens them
  for (const e of [-1, 1]) {
    yield; const f0 = part(.7, e * 12, -30, e * 1.6, -7), f = p => f0(p.map(([a, b]) => [a, b + 2.4 * jaw])), c = e * 12, open = 1 - lid, q = p => f(p.map(([a, b]) => [c + e * a, b]))
    s.poly(q([[7.4, -36.4], [-6.4, -28.6], [-5.4, -24.6 - 1.6 * lid], [-1, -22.6 - 3.6 * lid], [5, -24 - 4.4 * lid], [8, -30]]), M.dark, flat(-1.4))
    if (lid > .85) { s.line(q([[6, -31.4], [2, -28.6], [-4.6, -26.8]]), 2.4, M.eye, {lift: -2.6}); for (const [a, b] of [[[7.6, -30], [3.6, -28]], [[7.4, -27], [3, -26.8]], [[-6, -28.6], [-4, -24.4]]]) s.line(q([a, b]), 1.6, M.pelt, {lift: -3}) }
    else { s.poly(q([[6.4, -34.4], [-5.2, -27.8], [-3.6, -27 + 2.4 * open], [.6, -27.6 + 3.6 * open], [4.4, -30 + 4.6 * open], [6.6, -33 + 3.4 * open]]), M.eye, flat(1)); const [[u, v]] = q([[.9 + look[0], -27.9 + look[1]]]); screens(s, u, v, k, 1 - .16 * N) }
    s.poly(q([[8, -38.4], [7.4, -34], [-5.4, -27], [-6.8, -29.8], [1, -34.6]].map(([a, b]) => [a, b + 2.4 * lid])), M.pelt, flat(1.8)); s.poly(q([[7.6, -35.4], [7.4, -34], [-5.4, -27], [-6, -28.2]].map(([a, b]) => [a, b + 2.4 * lid])), M.pelt, flat(1.6, {tilt: [0, .8]})); s.poly(q([[-4.4, -23.4], [1, -21.6], [6, -23.2], [3, -19.4], [-3, -20]]), M.pelt, flat(.9, {tilt: [0, .5]}))
  } return s
}
// One of the other two, from the side, out of the same points as his outer heads. d: -1 comes in from the left, 1 from the right. x: how far his neck is in the picture
export function* aside({d = -1, x = 26, y = 128, z = 3.3, lid = 0, k = 1, jaw = 0, tip = 0, near = 0, ear = 0, look = [0, 0]} = {}) {
  const s = looks(new Sheet(FW, FH, 0, 0), SIDE), A = tip * Math.PI / 180, c = Math.cos(A), n = Math.sin(A), X = d < 0 ? x : FW - x, big = u => 1 + .3 * near * Math.max(0, (-u - 8) / 22), at = p => raw(p.map(([a, b]) => { const u = a * c - b * n, v = a * n + b * c, m = big(u); return [X + d * u * z * m, y + v * z * m] }), p)
  const hinge = [1, 8], t = p => p.map(([a, b]) => { const r = -jaw * 24 * Math.PI / 180, u = a - hinge[0], v = b - hinge[1]; return [hinge[0] + u * Math.cos(r) - v * Math.sin(r), hinge[1] + u * Math.sin(r) + v * Math.cos(r)] }), P = (p, m, l) => s.poly(at(p), m, flat(l))
  yield* grouped(s, [() => { P([[2, -8], [14, -14], [60, -20], [60, 60], [10, 50], [12, 40], [6, 34], [9, 27], [3, 22], [6, 17], [0, 13], [1, 7], [-3, 4]], M.pelt, -1); for (const p of [[[4, 6], [14, 2], [20, 10], [12, 22]], [[9, 20], [18, 17], [20, 28], [13, 36]]]) P(p, M.pelt, .5) }], M.rim, -.4)
  if (jaw > .05) { P([[-26, 5], [2, 6], ...t([[2, 10], [-22, 9]])], M.throat, -2.4); s.line(at(t([[-1, 7.4], [-10, 6.6], [-18, 7.2]])), 5, M.throat, {lift: .6}) }
  yield* grouped(s, [() => { s.poly(at(t([[-25, 8], [-14, 8], [0, 7], [6, 9], [0, 14], [-10, 13.5], [-20, 13], [-25, 11]])), M.muzzle, flat(-1)); for (const a of [-23, -19, -15, -11]) s.poly(at(t([[a - .8, 8.4], [a + .8, 8.4], [a, 5.6]])), M.bone, flat(.4)) }], M.dark)
  yield* grouped(s, [() => {
    const E = ear * .5, e = p => p.map(([a, b]) => { const u = a - 9, v = b + 11, k = Math.min(1, Math.max(0, -v / 8)); return [9 + u + (u * (Math.cos(E) - 1) - v * Math.sin(E)) * k, -11 + v + (u * Math.sin(E) + v * (Math.cos(E) - 1)) * k] }); P(e([[3, -10], [1, -34], [4, -36], [7, -33], [10, -26], [14, -20], [17, -10], [14, -3]]), M.pelt, .2); P(e([[6, -12], [4, -29], [7, -27], [10, -21], [13, -12]]), M.ear, -.8); if (z > 4) { P(e([[7.4, -12], [5.6, -24], [7.4, -23], [9.4, -18], [10.6, -12]]), M.ear, -2.4); P(e([[3, -13], [1.6, -31], [3.4, -33], [4, -29], [5.6, -14]]), M.pelt, 1.4); for (const [a, b] of [[5, -13], [7.4, -12.4], [10, -11.6], [12.4, -11]]) s.line(at(e([[a, b + 2], [a - .6, b - 4], [a - 1.6, b - 8.6]])), [4, 3, 1], M.pelt, {lift: .8}) }
  }, () => {
    P([[15, -12], [4, -15], [-3, -13], [-8, -8], [-14, -5], [-24, -4], [-29, -3], [-31, 0], [-30, 5], [-25, 7], [-14, 7], [-4, 9], [2, 13], [6, 9], [9, 14], [12, 7], [17, 9], [17, -2]], M.pelt, 0); P([[-3, -13], [4, -15], [14, -12.4], [13, -9], [3, -11], [-6, -8.4]], M.pelt, 1.4); P([[0, 0], [8, -2], [12, 4], [6, 7], [1, 5]], M.pelt, .9); P([[8, -2], [15, -5], [16, 3], [12, 4]], M.pelt, -.8)
  }, () => {
    P([[-9, -4], [-24, -3.6], [-30, -2], [-30, 5], [-25, 7], [-12, 7], [-7, 3]], M.muzzle, 0); P([[-9, -5.4], [-24, -4], [-29, -3], [-27, -.6], [-14, -1], [-8, -1.6]], M.muzzle, 1.4); P([[-26, 2], [-14, 1], [-10, 5], [-14, 6.6], [-25, 6.6]], M.muzzle, -.8)
  }, () => {
    s.group(() => { P([[-32, -4], [-26.6, -5], [-25, -1], [-26.6, 2.6], [-31, 2.4], [-33, -1]], M.nose, -.4); P([[-32, -4], [-26.6, -5], [-27.4, -3.2], [-31.4, -2.4]], M.nose, 3) }, M.dark); P([[-31, .6], [-29.4, -1], [-28, .4], [-29.4, 1.8]], M.dark, -4)
    s.line(at([[-29, 6.2], [-14, 6.2], [-5, 8.2]]), 2, M.dark, {lift: -2}); for (const [a, h] of [[-27, 5], [-23.6, 2], [-20.6, 2.2], [-17.6, 2], [-14, 3], [-11, 2]]) P([[a - .9, 6], [a + .9, 6], [a, 6 + h]], M.bone, h > 4 ? .8 : 0)
  }], M.rim, -.4)
  P([[-12, -7.6], [1, -10.6], [1, -1.6], [-5, .6], [-10.6, -2]], M.dark, -1.4); if (lid > .85) s.line(at([[-9.5, -4.6], [-5, -3], [-1, -5.4]]), 2.4, M.eye, {lift: -2.4}); else { P([[-10, -5.4 + lid * 2], [-.6, -8.8 + lid * 3.4], [-.8, -3], [-5, -.8], [-8.8, -2.6]], M.eye, 1); const [[u, v]] = at([[-4.8, -3.6 + lid]]); screens(s, u + look[0], v + look[1], k, .77 * z / 3.3) }
  P([[-13, -8.6], [-1, -12.4], [1, -10.4], [-.6, -8 + lid * 3], [-10.4, -5 + lid * 2]], M.pelt, 1.7); s.poly(at([[-11, -6 + lid * 2], [-.4, -9.6 + lid * 3], [-.6, -8 + lid * 3], [-10.4, -5 + lid * 2]]), M.pelt, flat(1.6, {tilt: [0, .8]})); return s
}
// One finger of his, round the left edge of the lower screen, as he holds the box from behind. 0,0 is where it comes over the edge. i: which one, does: 0 it holds, bent, with its tip pressed in; 1 it only rests, flatter; 2 it's turned away
// reach: how far it has come round, out: 1 it's stretched to knock, lift: how high it's off the glass, 0 to 1, pull: how hard he pulls: the knuckle rises, the tip bends in and goes white
const LONG = [41, 47, 44, 31], THICK = [22, 23, 22, 18]
export const FINGERS = [62, 88, 114, 139]
const HOW = [{up: 9, at: 5, claw: [[7, 0], [14, 5], [17, 12], [16, 19]], wide: 11.4}, {up: 4, at: 1, claw: [[9, -1], [18, 1], [26, 5], [31, 10]], wide: 11}, {up: 6, at: -3, claw: [[6, -3], [12, -4], [17, -3], [21, 1]], wide: 9.4}]
export function finger({i = 0, does = 0, reach = 1, out = 0, lift = 0, pull = 0} = {}) {
  const s = new Sheet(116, 92, 4, 54), H = HOW[does], F = HOW[1], m = (p, q) => p + (q - p) * out, w = THICK[i], a = LONG[i] * reach * (1 - out) + 68 * out + 5 * pull, l = 18 * lift, up = m(H.up, 5) + 8 * pull, end = m(H.at, 3) + 3 * pull - l * .95, e = w - 6
  const joint = [a, end], claw = H.claw.map(([x, y], k) => { const [u, v] = F.claw[k], t = (k + 1) / 4; return [m(x, u) - 6 * pull * t * t, m(y, v + 4 * t) + 2 * pull * t + l * .28 * t] })
  // the claw first: it comes out from under the skin, as wide as the finger ends, and is dirty where it begins
  s.group(() => { s.line(smooth([[a - 7, end - .6], [a, end], ...claw.map(([x, y]) => [a + x, end + y])], 5, false), Array.from({length: 26}, (_, k) => 1 + (H.wide - 1) * (1 - Math.max(0, k - 6) / 19) ** .8), M.claw, {tone: (x, y, t) => { const k = Math.min(1, t / 24); return .4 + 2.6 * k + (pull > .4 && k > .72 ? 2 : 0) }})
    s.line(smooth([[a + 3, end - H.wide * .26], ...claw.slice(0, 3).map(([x, y]) => [a + x, end + y - 1.8])], 4, false), 1.2, M.lace, {lift: 1.4}); s.line(smooth([[a + 3, end + H.wide * .36], ...claw.slice(0, 2).map(([x, y]) => [a + x - 2, end + y + 3.4])], 4, false), 1.2, M.claw, {lift: -2.4}) }, M.rim, -1)
  // the finger over it: a knuckle, the last joint, and at its end the fold of skin the claw comes out of
  const way = smooth([[-16, 3], [a * .14, 1 - up * .55 - l * .3], [a * .42, -up - l * .7], [a * .74, (end - up) * .5 - l * .24], joint], 5, false), n = way.length - 1, W = way.map((_, k) => { const t = k / n; return w - 1 + 2.2 * Math.exp(-(((t - .5) / .13) ** 2)) - (w - 1 - e) * t ** 1.6 })
  s.group(() => { s.line(way, W, M.pelt, {tone: (x, y, t) => { const k = t / n; return (y < -up * .5 - l * .5 ? 1.7 : .5) + (k > .4 && k < .6 ? .7 : 0) } }) }, M.rim, -.4)
  const across = (t, h, lift, wide) => { const k = Math.round(t * n), p = way[k], q = way[Math.min(n, k + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d], r = W[k] / 2; s.line(smooth([[p[0] + u[1] * r * .92 - u[0] * h, p[1] - u[0] * r * .92 - u[1] * h], [p[0] + u[0] * h, p[1] + u[1] * h], [p[0] - u[1] * r * .8 - u[0] * h, p[1] + u[0] * r * .8 - u[1] * h]], 4, false), wide, M.pelt, {lift}) }
  for (const [t, h] of pull > .5 ? [[.47, 1]] : [[.4, 1], [.47, 1.4], [.54, 1.4]]) { across(t, h, -3, 1.2); across(t + .03, h, 2.4, 1) }
  across(.9, 2.4, -3.4, 1.6); across(.945, 2.8, 2.8, 1.5)
  return s
}

// The same thing, as small as it is when one holds it in one's hand: two screens, one above the other, and in the lower one candles burn
export function tiny({n = 0} = {}) {
  const s = new Sheet(40, 48, 20, 44); s.group(() => { s.poly([[-11, -40], [11, -40], [10, -24], [-10, -24]], M.dark, {flat: true, lift: 1.6}); s.poly([[-10, -22], [10, -22], [11, -4], [-11, -4]], M.dark, {flat: true, lift: 2.6}); s.line([[-9, -23], [9, -23]], 1.4, M.iron, {lift: -1}); s.line([[-10, -39.4], [10, -39.4]], 1, M.iron, {lift: 1}) }, M.rim, -1.4)
  const c = (x, y, w, h, r, g, b) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) s.data.set([255, r, g, b], ((y + j + s.oy) * s.w + x + i + s.ox) * 4) }
  c(-9, -38, 18, 12, 32, 27, 42); for (const [i, w] of [10, 7, 12, 8].entries()) c(-7, -37 + i * 3, w, 1, i === 1 ? 255 : 176, i === 1 ? 226 : 166, i === 1 ? 180 : 186)
  c(-7, -20, 14, 14, 52, 27, 28); c(-2, -17, 4, 7, 104, 22, 32); c(-2, -16, 1, 1, 255, 70, 80); c(1, -16, 1, 1, 255, 70, 80); for (const [i, x] of [-6, -4, 3, 5, -5, 4].entries()) c(x, -8 - (i > 3 ? 1 : 0) - ((n + i) % 4 === 0 ? 1 : 0), 1, 2, 255, 172, 88); c(-6, -7, 13, 1, 142, 74, 44); return s
}

// ---- the light on it. It comes up out of the box: warm, from the cave down there, and a little of the white of the names. x, y: where the box is, k: how far it's open; it's black where it can't reach
const hex = l => l.split(" ").map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))), INKS = {}, BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5)
for (const [m, l] of [[M.pelt, "050409 0a080e 110d15 1a151c 2a1f21 3f2c28 5c3f33 84593f"], [M.muzzle, "060509 0d0a10 15121a 221b21 35282a 4f3932 745240 a37552"], [M.nose, "030305 060508 0b090d 141116 241c1e 45332d 7d5b47 d0a37c"], [M.ear, "0c0408 1a070d 2c0b14 45121c 641c24 8a2c2c b1483a d47350"], [M.throat, "080205 16040a 2a0810 420c17 5e121d 7c1b25 9c2c2e bd473c"], [M.bone, "191519 2f282a 4d4340 736558 9c8a70 c2ad88 dfcda5 f4e8c6"], [M.dark, "020103 030205 050308 07050a 0a070c 100b0f 181014 221619"], [M.rim, "0a0810 15111b 231c2a 382d3a 54424a 7c5f58 a98063 d8ad7e"], [M.claw, "121014 252026 3f373d 60555a 85756f ab9784 cdb898 ecdab6"], [M.lace, "1a171c 332d34 544b52 7a6e70 a09186 c4b49c e2d3b5 f8ecd0"]]) INKS[m] = hex(l)
const EYE = hex("4a0b18 8c1428 d8203a ff2f49"), rgba = ([r, g, b]) => (0xff000000 | b << 16 | g << 8 | r) >>> 0
// A sheet in this light, once and for all, and only the part of it where something is: which colours each dot has, what is seen of it without any light (low), and how much the open box adds (gain), in sixteenths of a step
const SETS = [M.pelt, M.muzzle, M.nose, M.ear, M.throat, M.bone, M.dark, M.rim, M.claw, M.lace], SHADE = Uint32Array.from(SETS.flatMap(m => INKS[m].map(rgba))), OWN = [rgba(EYE[1]), rgba(EYE[2]), rgba(EYE[3]), 0xffe6f6ff], WHICH = new Uint8Array(256).fill(1); SETS.forEach((m, i) => { WHICH[m] = i + 1 })
export function lights(s, {x = FW / 2, y = FH + 50, z = 96, far = 190} = {}) {
  const D = s.data; let x0 = s.w, x1 = -1, y0 = s.h, y1 = -1; for (let Y = 0, j = 3; Y < s.h; Y++) for (let X = 0; X < s.w; X++, j += 4) if (D[j]) { if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y } if (x1 < 0) return {x: 0, y: 0, w: 0, h: 0}
  const w = x1 - x0 + 1, h = y1 - y0 + 1, n = w * h, ink = new Uint8Array(n), low = new Int16Array(n), gain = new Uint8Array(n)
  for (let Y = y0, i = 0; Y <= y1; Y++) for (let X = x0; X <= x1; X++, i++) { const j = (Y * s.w + X) * 4; if (!D[j + 3]) continue; const m = D[j], own = (D[j + 3] - 128) / 16; if (m === M.eye) { ink[i] = own > .5 ? 102 : own > -1.5 ? 101 : 100; continue } if (m === M.white) { ink[i] = 103; continue } const nx = D[j + 1] / 127.5 - 1, ny = D[j + 2] / 127.5 - 1, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), a = x - X, b = y - Y, d = Math.sqrt(a * a + b * b + z * z), e = Math.max(0, (nx * a + ny * b + nz * z) / d * .84 + .06); ink[i] = WHICH[m]; low[i] = Math.round((own * .34 + .8 + .7 * Math.max(0, -ny * .6 + nz * .3)) * 16); gain[i] = Math.min(255, Math.round(e / (1 + (d / far) ** 2) * 11 * 16)) }
  return {x: x0, y: y0, w, h, ink, low, gain}
}
// Lays one of them into the picture. k: how much light there is; only between these two rows
export function shine(out, p, dx, dy, k, top = 0, foot = FH) {
  const {w, h, ink, low, gain} = p, X0 = Math.round(dx) + p.x, Y0 = Math.round(dy) + p.y, a = Math.max(0, -X0), b = Math.min(w, FW - X0); for (let y = Math.max(0, top - Y0); y < Math.min(h, foot - Y0); y++) for (let x = a, i = y * w + a, o = (y + Y0) * FW + X0 + a, r = (y + Y0 & 3) * 4; x < b; x++, i++, o++) { const m = ink[i]; if (!m) continue; if (m > 99) { out[o] = OWN[m - 100]; continue } const v = (low[i] + gain[i] * k) / 16 + BAY[r + (x + X0 & 3)] * .7; out[o] = SHADE[(m - 1) * 8 + (v < 0 ? 0 : v > 7 ? 7 : v | 0)] }
}
