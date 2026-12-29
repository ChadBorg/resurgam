// Naberius in his real shape, large: three dog heads, a nobleman's coat, a crow's feet, after
// the engraving of 1863 and src/hound.h. Drawn as shapes, so every block has a side the light can hit.
// He sits. 0,0 is the ground between his feet, up is minus. The heads have their neck at 0,0.
import {MAT as M, F, Sheet, grain, soft, smooth, lock, locks, woven} from "./paint.js"

const K = .8
const flip = p => p.map(([x, y]) => [-x, y])
const fur = (k = 1.1, sx = .55, sy = .2) => (x, y) => k * soft(x * sx + 40, y * sy + 9) + k * .5 * soft(x * 1.3 + 7, y * .5)
const cloth = (k, f) => (x, y) => k * Math.sin(f(x, y))
// A jagged edge, as fur has: teeth hang from the line between two points.
const ragged = (a, b, n, deep, lean = 0, seed = 1) => { const out = []; for (let i = 0; i < n; i++) { const t = i / n, u = (i + .55) / n, d = deep * (.6 + .7 * grain(i, seed)); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [a[0] + (b[0] - a[0]) * u + lean, a[1] + (b[1] - a[1]) * u + d]) } out.push(b); return out }

// Teeth and claws: a curved point, light on one side
const fang = (s, x, y, w, h, lean = 0, lift = .6, mat = M.bone) => { s.poly([[x - w / 2, y], [x + w / 2, y], [x + w * .34 + lean * .5, y + h * .55], [x + lean, y + h], [x - w * .3 + lean * .3, y + h * .55]], mat, {flat: true, lift}); s.line([[x + w * .28, y + h * .1], [x + w * .2 + lean * .5, y + h * .6]], .4, mat, {lift: lift - 1.6}) }
const both = [p => p, flip]

// The head in the middle. look: -1 to 1, jaw: 0 to 1, tip: degrees
// lid: 0 open, 1 shut. down: 1 reads what lies in front of him
export function middle({look = 0, jaw = 0, tip = 0, lid = 0, down = 0, big = K} = {}) {
  const s = new Sheet(66, 86, 33, 72), L = look * 2.4, D = down * 5; s.turn(0, 0, tip, big)
  const j = jaw * 5, sink = y => D * Math.max(0, Math.min(1, (y + 42) / 20)), d = p => p.map(([x, y]) => [x, y + sink(y)])          // the snout sinks when he reads
  s.group(() => {
    for (const f of both) {                              // the ruff behind his cheeks, from the outside in
      locks(s, f([[17, -31], [19, -22], [17, -13], [11, -7], [5, -4]]), 8, 4.6, M.fur, (i, t) => { const a = .15 + 1.25 * t, r = 8.2 - 2.4 * t; return [(f === flip ? -1 : 1) * r * Math.cos(a) * .82, r * Math.sin(a) + 1.4] }, {lift: -.6, bend: f === flip ? .9 : -.9, light: 1.6})
      s.poly(f([[-19, -36], [-21, -62], [-18.6, -65.5], [-14, -61], [-11, -55], [-8, -50], [-5, -45], [-3, -40]]), M.fur, {puff: 2.4, lift: .3})      // the ears: tall, straight outside, slanting inside
      s.poly(f([[-16, -38], [-18.4, -59], [-14.8, -57.6], [-11, -50.6], [-7.6, -42]]), M.ear, {flat: true, lift: -1, tone: (x, y) => (y > -42 ? -1 : 0) + (Math.abs(Math.abs(x) - 16.6) < .9 ? .1 : Math.abs(x) > 12.4 + (y + 58) * -.12 ? 1 : 0)})
      s.line(f([[-15.4, -40], [-16.8, -55]]), .4, M.ear, {lift: 1.6}); s.line(f([[-13, -42], [-15.4, -51]]), .4, M.ear, {lift: -1.8})
      locks(s, f([[-16, -37], [-7, -39]]), 4, 2.6, M.fur, (i, t) => [(f === flip ? -1 : 1) * (.4 - 1.6 * t), -8 + 2 * t], {lift: .5, light: 1, dark: 0})        // hair in the ear
      s.line(f([[-19.7, -40], [-21, -60], [-18.8, -64.4]]), .5, M.fur, {lift: 2.2})
    }
    s.poly([[-18, -39], [-14, -44], [-6, -46.6], [6, -46.6], [14, -44], [18, -39], [20, -30], [20, -20], [15, -9], [8, -2], [-8, -2], [-15, -9], [-20, -20], [-20, -30]], M.fur, {puff: 9, lift: .2})
  })
  // the forehead: hair that runs back from the nose, a furrow in the middle
  for (const f of both) { const e = f === flip ? 1 : -1
    locks(s, f([[-3, -41], [-9, -40], [-15, -36.4]]), 4, 3.6, M.fur, (i, t) => [e * (1.6 + 4 * t), -5 + 1.4 * t], {lift: .5, bend: e * .5, dark: -1.6})
    locks(s, f([[-2.4, -35], [-6.4, -34.4]]), 2, 3, M.fur, (i, t) => [e * (1.8 + 2 * t), -6], {lift: .9, dark: -1.4})
    // the cheeks, in two rows, the lighter mane over the dark
    locks(s, f([[-18, -24], [-17, -17], [-12, -11]]), 5, 4, M.mane, (i, t) => [e * (4 - 3.4 * t), 6 + 1.6 * t], {lift: -.2, bend: e * .8, light: 1.4})
    locks(s, f([[-15, -23.6], [-13, -18], [-10.6, -13]]), 4, 3.4, M.fur, (i, t) => [e * (3.6 - 2.6 * t), 5.6 + t], {lift: .7, bend: e * .6, light: 1.2, dark: -2.4}) }
  s.line([[0, -43], [0, -38]], .4, M.fur, {lift: -1.4})
  // the nose from between the eyes to its tip: three planes, the upper one takes the light
  s.poly(d([[-3 + L * .4, -37], [3 + L * .4, -37], [5 + L * .8, -30], [6.4 + L, -21], [-6.4 + L, -21], [-5 + L * .8, -30]]), M.snout, {flat: true, lift: -.7}); s.poly(d([[-1.6 + L * .4, -39], [1.6 + L * .4, -39], [2.8 + L * .8, -30], [3.8 + L, -21], [-3.8 + L, -21], [-2.8 + L * .8, -30]]), M.snout, {flat: true, lift: .5}); for (const y of [-31.4, -29, -26.4]) s.line(d([[-2.6 + L * .8, y - .4], [L * .8, y + .5], [2.6 + L * .8, y - .4]]), .4, M.snout, {lift: -1.4})
  s.group(() => {
    if (jaw > .05) { s.poly(d([[-7 + L, -11], [7 + L, -11], [5.4 + L, -2 + j], [-5.4 + L, -2 + j]]), M.throat, {flat: true, lift: -2}); s.poly(smooth(d([[-3.4 + L, -5 + j * .5], [L, -6.4 + j * .5], [3.4 + L, -5 + j * .5], [3 + L, -2.4 + j], [-3 + L, -2.4 + j]]), 3), M.throat, {puff: 1.4, lift: 1}); s.line(d([[L, -5.4 + j * .5], [L, -3 + j]]), .4, M.throat, {lift: -1}) }
    s.poly(d([[-6.6 + L, -8 + j], [6.6 + L, -8 + j], [5.4 + L, -2 + j], [2.4 + L, .4 + j], [-2.4 + L, .4 + j], [-5.4 + L, -2 + j]]), M.snout, {puff: 2.4, lift: -.9})
    for (const x of [-4.6, -2.4, 2.4, 4.6]) fang(s, x + L, -6.6 + j + sink(-7), 1.2, -1.8 - (Math.abs(x) > 4 ? 1.4 : 0), 0, -.2); locks(s, d([[-3.4 + L, -1.4 + j], [3.4 + L, -1.4 + j]]), 4, 2, M.snout, (i, t) => [(t - .5) * 1.6, 3], {lift: -.7, light: .9, dark: 0})
    for (const e of [-1, 1]) {                           // the upper lip: two full halves with a slit between them
      s.poly(smooth(d([[L, -17], [e * 5 + L, -20.6], [e * 9 + L, -16.4], [e * 9.4 + L, -11], [e * 7 + L, -7.4], [e * 3 + L, -7.4], [L + e * .4, -9.6]]), 4), M.snout, {puff: 4.4, lift: .5})
      s.line(d([[L + e * .5, -9.8], [e * 3 + L, -7.5], [e * 7 + L, -7.5], [e * 9.2 + L, -10.6]]), .6, M.nose, {lift: -.4}); s.line(d([[e * 3.4 + L, -8.5], [e * 6.8 + L, -8.5]]), .4, M.snout, {lift: 1.8})
      for (const [x, y] of [[4, -13], [6.4, -14.2], [5.6, -11], [7.8, -12]]) s.dot(e * x + L - .2, y + sink(y), M.nose, 0, .7, .7)
    }
  }, M.dark, 0)
  for (const e of [-1, 1]) { fang(s, e * 6 + L, -8.4 + sink(-8), 2.4, 5.8, -e * .5, 1.4); fang(s, e * 3.2 + L, -8 + sink(-8), 1.2, 1.8, 0, .6) }
  s.poly(smooth(d([[-5.6 + L, -22], [-4 + L, -24.4], [4 + L, -24.4], [5.6 + L, -22], [4.4 + L, -18.4], [1.6 + L, -16.2], [-1.6 + L, -16.2], [-4.4 + L, -18.4]]), 4), M.nose, {puff: 2.4, lift: .3}); s.line(d([[L, -17], [L, -10]]), .8, M.nose, {lift: -.4})
  for (const e of [-1, 1]) s.poly(smooth(d([[e * 1.6 + L, -20], [e * 3.6 + L, -21.2], [e * 4.4 + L, -19.4], [e * 2.4 + L, -18.4]]), 3), M.dark, {flat: true, lift: -2}); s.poly(d([[-3.6 + L, -23.6], [1.2 + L, -23.6], [.6 + L, -22.4], [-3 + L, -22.4]]), M.nose, {flat: true, lift: 4.6}); s.dot(2.2 + L, -23.4 + sink(-23), M.nose, 3.4, .9, .5)
  for (const e of [-1, 1]) {                             // slanted eyes under a heavy brow
    const x = e * 12 + L * .6, y = D * .5, open = 1 - lid, P = (a, b) => [x + e * a, b + y], low = [P(-3.6, -28 + 3.2 * open), P(-.4, -28.4 + 4.8 * open), P(3, -30.4 + 5 * open), P(5.4, -33 + 4 * open)], up = [P(6, -34), P(1.2, -30.6), P(-4.6, -27.8)]
    const o = 2 * (1 - open); s.poly([P(7.4, -35.6), P(-5.8, -28), P(-4.6, -23.6 - o), P(0, -21.8 - o * 1.3), P(4.6, -24 - o), P(7.2, -29)], M.fur, {flat: true, lift: -2.6})
    s.poly([P(7.2, -35), P(-5.6, -27.8), P(-4, -24.2 - o), P(.2, -22.9 - o * 1.3), P(4, -24.9 - o), P(6.8, -29.4)], M.dark, {flat: true, lift: -1})
    if (lid > .9) { s.line([P(5.4, -29.4), P(1, -25.8), P(-3.8, -26)], 1, M.eye, {lift: -2.4}); for (const a of [4, 1.4, -1.6]) s.line([P(a, -26.4), P(a + .8, -24.6)], .5, M.dark) }
    else {
      const E = [...up, ...low]; s.poly(E, M.eye, {flat: true, lift: 1}); s.poly([up[0], up[1], up[2], P(-3.8, -26.8), P(1.4, -29.2), P(5.8, -32.4)], M.eye, {flat: true, lift: -1}); if (lid < .3) { s.line([P(-2, -24.6), P(.4, -24.4), P(3, -26)], .8, M.eye, {lift: 2}); s.line([P(-.2 + L * e * .5, -28.4), P(.2 + L * e * .5, -24.8)], .8, M.dark, {lift: -1}) } if (lid < .6) { s.dot(...P(e > 0 ? .8 : 2.2, -28.6), M.white, 4, 1.4, 1.4) }
      s.line([P(-4.4, -23.6 - o), P(.2, -22 - o * 1.3), P(4.4, -24 - o)], .5, M.eye, {lift: -2})      // their glow on the fur below
    }
    s.poly([P(8.6, -38.6), P(9, -35.4), P(1.6, -31.2), P(-5.4, -27), P(-7.4, -28.8), P(-5, -32), P(1.4, -35.4)], M.fur, {puff: 2, lift: 1.1}); s.line([P(7.8, -38), P(1.2, -34.6), P(-5, -31.2)], .5, M.fur, {lift: 2.6}); s.line([P(8, -35.4), P(1.4, -31.2), P(-5, -27.4)], .5, M.dark, {lift: -1})
    for (const [a, b] of [[7, -37], [3.4, -35.4]]) lock(s, P(a, b), P(a + 3.4, b - 3.6), 2.2, M.fur, {lift: 1.1, dark: -1})
  }
  return s.straight()
}

// An outer head, looking left. jaw 0 to 1, tip in degrees around the neck, ear: how far it is laid back. who: 0 the old fighter with the scar, 1 the one who whispers, with the ring in his ear
export function side({jaw = 0, tip = 0, look = 0, lid = 0, ear = 0, who = 0, big = K} = {}) {
  const s = new Sheet(92, 96, 62, 58); s.turn(10, 10, tip, big, -10, -10)
  s.group(() => {                                        // the neck, with the mane hanging from it
    s.poly([[2, -8], [14, -14], [19, 0], [19, 20], [8, 21], [4, 14], [0, 11], [1, 7], [-3, 4]], M.fur, {puff: 7, lift: -.4})
    for (const [y, n, l] of [[14, 5, -.8], [8, 5, -.2], [1, 4, .3]]) locks(s, [[0 + (14 - y) * .1, y - 1], [9, y - 3], [19, y - 1]], n, 5, M.fur, (i, t) => [-2 - 1.4 * (1 - t), 8.4], {lift: l, bend: 1, light: 1.5, seed: y})
    locks(s, [[2, 4], [8, 2], [14, 5]], 4, 4.4, M.mane, (i, t) => [-2.4, 7], {lift: 0, bend: .8, light: 1.4})
  })
  const a = -jaw * 24, hinge = [1, 8], t = p => p.map(([x, y]) => { const r = a * Math.PI / 180, X = x - hinge[0], Y = y - hinge[1]; return [hinge[0] + X * Math.cos(r) - Y * Math.sin(r), hinge[1] + X * Math.sin(r) + Y * Math.cos(r)] }), at = (x, y) => t([[x, y]])[0]
  if (jaw > .05) {
    s.poly([[-26, 5], [2, 6], ...t([[2, 10], [-22, 9]])], M.throat, {flat: true, lift: -2.4}); s.poly(smooth([...t([[-1, 8.4], [-12, 7.4], [-19.6, 8]]), [at(-21.6, 7)[0] - .6, at(-21.6, 6)[1] - 1.6], ...t([[-18, 5.4], [-9, 4.4], [0, 5]])], 4), M.throat, {puff: 2, lift: 1.4}); s.line(t([[-19, 6.4], [-9, 6], [-1, 6.6]]), .4, M.throat, {lift: -.6})
    for (const x of [-20, -15.6, -11.6, -7.8]) { const p = at(x, 8.8), q = at(x + .3, x < -19 ? 4 : 6.4); lock(s, p, q, x < -19 ? 2 : 1.6, M.bone, {lift: .3, light: 0, dark: 0}) }
  }
  s.group(() => {                                        // the lower jaw
    s.poly(t([[-25, 8], [-14, 8], [0, 7], [6, 9], [0, 14], [-10, 13.8], [-20, 12.8], [-24.6, 11]]), M.snout, {puff: 2.6, lift: -.8}); s.line(t([[-24, 8.6], [-12, 8.8], [-2, 8.2]]), .5, M.snout, {lift: 1.2})
    for (const [x, l] of [[-18, 2.4], [-13, 2.8], [-7, 3.4], [-1, 4]]) lock(s, at(x, 12), at(x + 2, 12 + l), 2.6, M.snout, {lift: -1, light: .8, dark: 0})
  })
  s.group(() => {
    const lay = p => p.map(([x, y]) => [x + ear * Math.max(0, -8 - y) * .5, y + ear * Math.max(0, -8 - y) * .22])
    s.poly(lay(who ? [[3, -10], [1, -34], [4, -36], [7, -33], [8.4, -29.4], [7.4, -27.6], [10, -26], [14, -20], [17, -10], [14, -3]] : [[3, -10], [1, -34], [4, -36], [7, -33], [10, -26], [14, -20], [17, -10], [14, -3]]), M.fur, {puff: 2.4, lift: .3})      // the ear
    s.poly(lay([[6, -11], [4, -30], [6.6, -28], [9.6, -21], [13, -11]]), M.ear, {flat: true, lift: -.8, tone: (x, y) => (y > -14 ? -1 : 0) + (x > 5 + (y + 30) * .28 ? 0 : 1)}); s.line(lay([[2.4, -14], [1.4, -33], [3.8, -35]]), .5, M.fur, {lift: 2.2}); locks(s, lay([[5, -10], [13, -9]]), 4, 2.4, M.fur, (i, k) => [-1 + 1 * k, -8 + 2 * k], {lift: .5, light: 1, dark: 0})
    s.poly([[15, -12], [4, -15], [-3, -13], [-8, -8], [-14, -5], [-24, -4], [-29, -3], [-31, 0], [-30, 5], [-25, 7], [-14, 7], [-4, 9], [2, 13], [6, 9], [9, 14], [12, 7], [17, 9], [17, -2]], M.fur, {puff: 8, lift: .2})
    locks(s, [[2, -13], [8, -13], [14, -10]], 3, 3.6, M.fur, () => [6, 1.4], {lift: .6, bend: -.6}); locks(s, [[-5, -9], [1, -10.6]], 2, 3, M.fur, () => [6, -.4], {lift: 1, bend: -.4, dark: -1.4})      // the crown, combed back
    s.poly([[-8, -5.4], [-15, -4.6], [-24, -3.8], [-30, -2.4], [-31, 1], [-30, 5], [-25, 7], [-14, 6.8], [-7, 5.4], [-5, 1]], M.snout, {puff: 4.4, lift: .2})
    s.poly([[-7, -6.8], [-15, -5], [-25, -4.2], [-25, -2.4], [-15, -2.8], [-7, -3.4]], M.snout, {flat: true, lift: 1.1}); for (const [x, y] of [[-12, -2.2], [-14.6, -1.8], [-17, -1.4]]) s.line([[x, y], [x - 1.8, y + 2.6]], .4, M.snout, {lift: -1.4})      // the bridge of his nose, and it is wrinkled: he shows his teeth
    s.poly(smooth([[-31.6, -2.6], [-29, -4.6], [-25.4, -4], [-25, -1], [-27.4, 1.8], [-31, 1.4]], 4), M.nose, {puff: 2, lift: .3}); s.poly([[-29.6, -1.2], [-27.6, -1.6], [-27.2, -.2], [-29, .4]], M.dark, {flat: true, lift: -2}); s.poly([[-30, -4], [-27, -4.4], [-27.4, -3.4], [-29.8, -3]], M.nose, {flat: true, lift: 4.6})
    s.line([[-29.6, 4.6], [-25, 5.4], [-19, 4.6], [-12, 5.2], [-6, 6.8], [-2, 9.4]], 1.4, M.throat, {lift: -2}); s.line([[-29.6, 3.8], [-25, 4.6], [-19, 3.8], [-12, 4.4], [-6, 5.8]], .5, M.snout, {lift: 1.8})      // the lip, drawn up over dark gums
    for (const [x, w, h] of [[-28.6, 1.4, 2], [-25.6, 2.6, 5.4], [-22.2, 1.3, 1.8], [-19.6, 1.5, 2.2], [-16.6, 1.8, 2.8], [-13.4, 1.7, 2.4], [-10.4, 1.4, 1.8]]) fang(s, x, 5, w, h, w > 2 ? .8 : .2, 1.2)
    for (const [x, y] of [[-23, .6], [-20.4, 1.4], [-22, 2.6]]) s.dot(x, y, M.nose, 0, .7, .7)
    // the eye under its brow
    s.poly([[-11.4, -7.8], [.6, -11], [.8, -3.4], [-5, -1.2], [-9.6, -3]], M.dark, {flat: true, lift: -1})
    if (lid > .9) { s.line([[-9.4, -4.4], [-5, -2.8], [-.8, -5]], 1, M.eye, {lift: -2.4}); for (const x of [-7.4, -4.6, -2]) s.line([[x, -3.4], [x - .6, -1.8]], .5, M.dark) }
    else { const o = lid * 2.4; s.poly([[-9.8, -6.6 + o], [-.8, -9 + o], [-.8, -4.4], [-5, -2.4], [-8.4, -3.8]], M.eye, {flat: true, lift: 1}); s.line([[-9.4, -6.2 + o], [-1, -8.4 + o]], .9, M.eye, {lift: -1}); s.line([[-7.6, -3.8], [-5, -2.9], [-1.6, -4.4]], .7, M.eye, {lift: 2}); if (lid < .5) { s.line([[-5 + look, -7], [-4.8 + look, -3.6]], .8, M.dark, {lift: -1}); s.dot(-3.8 + look, -7, M.white, 4, 1.2, 1.2) } }
    s.line([[-8.6, -2], [-5, -.6], [-.4, -2.6]], .5, M.eye, {lift: -2})
    s.poly([[-12.6, -8], [-9, -10.4], [1.4, -13], [2, -10], [-3, -8.6], [-11, -6.2]], M.fur, {puff: 1.6, lift: 1.1}); s.line([[-11.6, -8.4], [-8.6, -10], [1, -12.4]], .5, M.fur, {lift: 2.6}); lock(s, [0, -11.6], [5, -14.4], 2.4, M.fur, {lift: 1, dark: -1})
    if (!who) for (const p of [[[-8.4, -13.4], [-6.6, -10.4], [-6, -8.6]], [[-4.6, -.4], [-3, 2.6], [-2.6, 5]]]) { s.line(p.map(([x, y]) => [x + .6, y]), .5, M.dark, {lift: 0}); s.line(p, .6, M.snout, {lift: 2.2}) }
    // the cheek, in two rows
    locks(s, [[2, 0], [7, 2], [12, 3]], 4, 4.2, M.mane, (i, k) => [3.4 - k, 7.4], {lift: 0, bend: .8, light: 1.4}); locks(s, [[3.4, -5.4], [8, -4], [12, -5]], 4, 3.8, M.fur, (i, k) => [4, 6], {lift: .7, bend: .8, light: 1.2, dark: -2.4})
    if (who) { const ring = []; for (let i = 0; i <= 16; i++) ring.push([9.6 + ear * 6 + 2 * Math.cos(i / 8 * Math.PI), -23 + ear * 2 + 2.4 * Math.sin(i / 8 * Math.PI)]); s.line(ring, .7, M.gold, {lift: .6}) }
  })
  return s.straight()
}

// Red velvet with a pattern woven into it. bend moves the pattern along with the folds.
const brocade = (bend = () => 0, k = 1.7) => (x, y) => k * woven(x * F + bend(x, y) * F, y * F)
const ring = (s, x, y, r, w, mat, o) => { const p = []; for (let i = 0; i <= 20; i++) p.push([x + r * Math.cos(i / 10 * Math.PI), y + r * Math.sin(i / 10 * Math.PI)]); s.line(p, w, mat, o) }
const braid = (x, y, t = 0) => (Math.floor(t * 3) % 2 ? .8 : -.7)
// A fold: a dark line with a light one beside it
const fold = (s, p, w, mat, side = 1, k = 1) => { s.line(p, w.map ? w : [w * .4, w, w * .3], mat, {lift: -1.9 * k}); s.line(p.map(([x, y]) => [x + .55 * side, y - .25]), .4, mat, {lift: 1.5 * k}) }

// Coat, waistcoat, lace, legs and feet of the seated body.
export function body({breath = 0} = {}) {
  const s = new Sheet(130, 118, 65, 106), B = -breath
  // the coat's tails hang over the seat on both sides; between the legs one sees its lining
  s.poly([[-20, -44], [20, -44], [17, -14], [12, -10], [9, -9], [4, -12.6], [0, -15], [-4, -12.6], [-9, -9], [-12, -10], [-17, -14]], M.lining, {puff: 6, bump: cloth(1.5, x => x * .9), lift: -.6, tone: (x, y) => .8 * woven(x * F, y * F)}); for (const x of [-7.6, -2.6, 2.6, 7.6]) fold(s, [[x * .9, -30], [x, -20], [x * 1.05, -13.4]], .8, M.lining, x < 0 ? -1 : 1, .8)
  s.line([[-17, -14], [-9, -9], [0, -15], [9, -9], [17, -14]], .6, M.gold, {lift: -1.8, tone: braid})
  for (const d of [-1, 1]) {
    const f = d < 0 ? p => p : flip, hem = ragged([-47, -7], [-22, -10], 7, 3.8, .4, 5 + d), wave = (x, y) => (x * -d + (y + 60) * .28) * .55 + 1
    s.group(() => {
      s.poly(f([[-14, -62], [-28, -60], [-37, -52], [-42, -38], [-45, -22], ...hem, [-19, -24], [-14, -44]]), M.coat, {puff: 7, lift: .2, bump: (x, y) => 2.4 * Math.sin(wave(x, y)), tone: brocade((x, y) => 1.2 * Math.cos(wave(x, y)))})
      for (const [a, b, c] of [[-40, -43.6, -45], [-34.6, -38.6, -40], [-29, -33, -34], [-24, -27.4, -28]]) fold(s, f([[a + 3, -46], [a, -34], [b, -20], [c, -9.6]]), .9, M.coat, -d, .9)
      for (let i = 0; i < 6; i++) { const [x, y] = f([[-45 + i * 4, -6 - i * .4]])[0]; s.line([[x, y], [x, y + 2.4]], .4, M.coat, {lift: -1.6}) }      // loose threads
      s.line(f([[-22, -10], [-19, -24], [-16, -38]]), 1.6, M.gold, {tone: braid})
      s.line(f([[-46.4, -9.5], [-34, -10.6], [-22.6, -12]]), 1.3, M.gold, {tone: braid, lift: -.2}); s.line(f([[-46, -11.6], [-34, -12.8], [-22.4, -14.2]]), .5, M.gold, {lift: -1.4})
      // the trim is a circuit: it ends in the same small rings as the lines of the seals
      for (const [w, p] of [[.9, [[-41, -13], [-41, -24], [-37, -28], [-37, -36.4]]], [.9, [[-35, -13.4], [-35, -20], [-31, -24], [-31, -30.4]]], [.9, [[-28, -14], [-28, -18], [-25, -21], [-25, -23]]], [.5, [[-41, -21], [-43.4, -24], [-42.6, -30]]], [.5, [[-37, -31], [-34.6, -33.4], [-34.6, -40]]], [.5, [[-35, -17], [-38, -20], [-38, -23]]], [.5, [[-31, -26], [-28, -29]]]]) { const q = f(p); s.line(q.map(([x, y]) => [x, y + .5]), w, M.coat, {lift: -2.4}); s.line(q, w, M.gold, {lift: .2}); const [x, y] = q[q.length - 1]; if (w > .6) { s.dot(x - .4, y - 1.8, M.coat, -2.4, .9, .9); ring(s, x, y - 1.4, 1.5, .7, M.gold, {lift: .8}) } else s.dot(x - .4, y - .4, M.gold, .8, .9, .9) }
    })
    // the leg: a thigh that comes towards us, a black shin, the leg and the claws of a crow
    const x = d * 19
    s.group(() => {
      s.poly(f([[-25, -36], [-13, -36], [-13, -27], [-16, -19], [-18, -14], [-21.5, -14], [-24, -20], [-26, -28]]), M.fur, {puff: 5, lift: .1})
      for (const [y, n, l] of [[-19, 2, 0], [-24, 3, .3], [-29, 3, .5], [-34, 3, .5]]) locks(s, [[x - 4.4 + (y + 30) * .05, y], [x + 4.4 - (y + 30) * .05, y]], n, 3.4, M.fur, (i, t) => [(t - .5) * -1.6 - d * .6, 6], {lift: l, bend: d * .6, light: 1.5, seed: y})
      s.line([[x, -17], [x - d * .4, -10], [x, -5]], [3.6, 3, 3.6], M.claw, {tone: (a, b) => { const k = Math.floor((b + 40) * F) % 5; return k === 0 ? -1.9 : k === 1 ? 1 : 0 }})
      locks(s, [[x - 3.4, -17.6], [x + 3.4, -17.6]], 4, 2.4, M.fur, () => [0, 4.4], {lift: .2, light: 1.2})
    })
    s.group(() => {                                      // four toes, scale by scale, and black claws that shine
      const scales = (p, q, t) => { const k = Math.floor(t * 4) % 2; return Math.abs(t * 4 % 1) < .18 ? -1.6 : k ? .5 : 0 }
      for (const [a, b, m] of [[-11.5, 1, -7], [10.5, 1, 6], [-4.5, 4, -3], [4.5, 4, 3]]) { s.line([[x, -5], [x + m * .6, -4.4], [x + m, -3], [x + (m + a) / 2, (b - 5) / 2 + .2], [x + a, b - 2]], [3.6, 3.4, 3, 2.7, 2.4], M.claw, {tone: scales, lift: .7}); s.dot(x + m - .6, -4.4, M.claw, 1.6, 1.2, .5); lock(s, [x + a - Math.sign(a) * .6, b - 2.6], [x + a + Math.sign(a) * 2.6, b + 1.4], 2.2, M.nose, {lift: 1.4, light: 3, dark: 0, bend: a < 0 ? .5 : -.5}) }
      s.poly([[x - 3.4, -8], [x + 3.4, -8], [x + 3.6, -2.4], [x - 3.6, -2.4]], M.claw, {puff: 2.4, lift: .6}); for (const y of [-7, -5.4, -3.8]) s.line([[x - 2.6, y], [x, y + .6], [x + 2.6, y]], .4, M.claw, {lift: -1.6})
    })
    s.group(() => {
      s.poly(smooth(f([[-9, -50], [-18, -56], [-28, -52], [-31, -42], [-28, -33], [-20, -30], [-12, -32], [-7, -40]]), 3), M.fur, {puff: 8, lift: .3})
      locks(s, f([[-30, -47], [-24, -51]]), 3, 3.6, M.fur, (i, t) => [-d * -1.4, 7.4], {lift: .4, light: 1.4, bend: d}); locks(s, f([[-30, -41], [-23, -43]]), 3, 3.6, M.fur, () => [d * 1.4, 6.6], {lift: .6, light: 1.4, bend: d})
      s.line(f([[-28.6, -34.4], [-20, -31.6], [-12, -33.4]]), 1.9, M.gold, {lift: -.2, tone: braid}); s.poly(f([[-22, -35.4], [-18, -35.4], [-17.4, -33], [-20, -29.4], [-22.6, -33]]), M.gold, {puff: 1.6, lift: .8}); s.dot(d * 20 - .6, -33.6, M.eye, 1, 1.2, 1.2)
    })
  }
  // waistcoat and lace
  s.group(() => {
    s.poly([[-12, -84 + B], [12, -84 + B], [12, -58], [10, -46], [-10, -46], [-12, -58]], M.iron, {puff: 6, lift: -2.2, tone: (x, y) => .9 * woven(x * F + 4, y * F, 1)})
    for (let y = -66; y < -46; y += 6) { ring(s, 0, y + 1, 1.3, 1, M.gold, {lift: .6}); s.dot(-.4, y + .6, M.gold, 2, .8, .8) }
    for (const x of [-7, 7]) s.line([[x, -68], [x * .95, -46]], 1, M.gold, {lift: -1, tone: braid})
    for (const [y, w, n, l] of [[-64, 5.4, 4, 0], [-70, 8, 5, .2], [-76.4, 8.6, 5, .4]]) {                     // the lace falls in three tiers, each with a hem of small bows
      const top = y - 7 + B, low = y + 2 + B, p = [[-w * .62, top], [w * .62, top]]; for (let i = 0; i < n; i++) { const a = w - (i + .08) * 2 * w / n, b = w - (i + .92) * 2 * w / n, m = (a + b) / 2, dip = 2.4 * (1 - Math.pow(m / w, 2)); p.push([a, low + dip - .6], [m + w / n * .5, low + dip + 1.2], [m - w / n * .5, low + dip + 1.2], [b, low + dip - .6]) }
      s.poly(p.map(([a, b]) => [a, b + .8]), M.lace, {flat: true, lift: -3}); s.poly(p, M.lace, {flat: true, lift: l - .6, tone: (a, b) => { const v = Math.abs(((a / w * n / 2 + .5) % 1 + 1) % 1 - .5) * 2, e = (b - top) / (low - top); return (v > .74 ? -1.3 : v < .3 ? .9 : 0) + (e > .84 && (Math.floor(a * F) + Math.floor(b * F)) % 3 === 0 ? -1.6 : 0) }})
    }
    ring(s, 0, -81.4 + B, 2.4, 1.2, M.gold, {lift: .6}); s.poly(smooth([[-1.7, -81.4 + B], [0, -83.2 + B], [1.7, -81.4 + B], [0, -79.6 + B]], 4), M.eye, {flat: true, lift: 0}); s.dot(-1, -82.4 + B, M.eye, 3.4, .8, .8)      // the stone at his throat
  }, 0)
  for (const d of [-1, 1]) {
    const f = d < 0 ? p => p : flip
    s.group(() => {
      s.poly(f([[-8, -84 + B], [-20, -82 + B], [-28, -74 + B], [-29, -62], [-23, -50], [-11, -46], [-12, -60], [-10, -74 + B]]), M.coat, {puff: 8, tone: brocade()}); fold(s, f([[-24, -72], [-20, -62], [-15, -52]]), .9, M.coat, -d); fold(s, f([[-27, -66], [-23, -58], [-17, -49]]), .8, M.coat, -d)
      s.poly(f([[-8, -84 + B], [-14, -83 + B], [-20, -72 + B], [-16.5, -69 + B], [-17, -64], [-12.5, -54], [-11, -66], [-10, -76 + B]]), M.lining, {puff: 3, lift: .9, tilt: [d * .2, -.1], tone: (x, y) => .7 * woven(x * F, y * F)}); s.line(f([[-14, -83 + B], [-20, -72 + B], [-16.5, -69 + B], [-17, -64], [-12.5, -54]]), .5, M.gold, {lift: -.8, tone: braid})
      s.line(f([[-8, -84 + B], [-10, -76 + B], [-11, -66], [-12.5, -54], [-11, -46]]), 1.8, M.gold, {tone: braid})
      for (const y of [-60, -54]) { ring(s, d * 14.6 * (y + 160) / 102, y, 1.1, .9, M.gold, {lift: .6}); s.line(f([[-14, y], [-19, y + .6], [-21, y - .6]]), .5, M.gold, {lift: -.4}) }      // buttonholes, sewn with gold
    })
  }
  s.line([[-13, -76 + B], [-7, -72 + B], [0, -70.6 + B], [7, -72 + B], [13, -76 + B]], 1.6, M.gold, {tone: (x, y, t) => [.9, 1.4, -1.6][Math.floor(t * 9) % 3]})      // a chain
  for (const x of [-14, 14]) s.group(() => { s.poly([[x - 3.2, -79.4 + B], [x + 3.2, -79.4 + B], [x + 3.2, -73.6 + B], [x - 3.2, -73.6 + B]], M.gold, {puff: 1.6, lift: .3}); s.poly([[x - 1.6, -76.5 + B], [x, -78.3 + B], [x + 1.6, -76.5 + B], [x, -74.7 + B]], M.gold, {flat: true, lift: -2.4}); s.dot(x - .4, -76.9 + B, M.eye, 1, .9, .9) }, M.gold, -5)
  return s
}

// His sleeve: full at the shoulder, bent at the elbow, creased where it bends. Then lace and a cuff turned back with braid.
function sleeve(s, from, elbow, wrist, d, what) {
  const way = smooth([from, [from[0] * .45 + elbow[0] * .55 + 1.2, from[1] * .45 + elbow[1] * .55], elbow, [(elbow[0] + wrist[0]) / 2, (elbow[1] + wrist[1]) / 2 + (what === "perch" ? 1 : .4)], wrist], 6, false), n0 = way.length, W = i => { const t = i / (n0 - 1); return t < .5 ? 16 - 5 * t : 13.4 - 6 * (t - .5) }
  s.group(() => {
    s.line(way, way.map((_, i) => W(i)), M.coat, {tone: (x, y, t) => 1.7 * woven(t * 7, ((x - way[Math.min(n0 - 1, Math.floor(t))][0]) + (y - way[Math.min(n0 - 1, Math.floor(t))][1])) * F * .8)})
    const side = (i, o) => { i = Math.max(1, Math.min(n0 - 2, i)); const a = way[i - 1], b = way[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = W(i) / 2; return [way[i][0] - (b[1] - a[1]) / l * w * o, way[i][1] + (b[0] - a[0]) / l * w * o] }, m = Math.floor(n0 / 2)
    // where he bends it the cloth runs together: folds that start inside the elbow and fan out
    const inner = (from[0] - elbow[0]) * (wrist[1] - elbow[1]) - (from[1] - elbow[1]) * (wrist[0] - elbow[0]) > 0 ? -1 : 1
    for (const [i, a, b, o] of [[-1, -6, -2.5, .5], [0, -3, -1, .75], [1, 1, .6, .86], [2, 5, 2.6, .7], [3, 8, 5, .45]]) fold(s, [side(m + i, inner * .92), side(m + Math.round((a + i) / 2), inner * .3), side(m + a, -inner * o)], .9, M.coat, 1)
    fold(s, [side(3, .8), side(5, .2), side(6, -.5)], .8, M.coat, 1, .8); fold(s, [side(n0 - 6, inner * .85), side(n0 - 5, 0), side(n0 - 5, -inner * .6)], .8, M.coat, 1, .9)
    if (what === "perch") for (const x of [-7, -4.4, -1.6, 1.6, 4.4, 7]) { const p = [wrist[0] - 9 + x, wrist[1] - 5.2 + Math.abs(x) * -.1]; fold(s, [p, [p[0] + x * .22, p[1] + 3.4], [p[0] + x * .5, p[1] + 6.4 - Math.abs(x) * .3]], .8, M.coat, 1, 1.1) }      // his weight on it
  })
  s.group(() => {                                        // the epaulette: a board of gold and its fringe
    const [x, y] = from, up = [x - 1, y - 7.6]; for (let i = 0; i < 9; i++) { const a = -8 + i * 2, h = 4.6 - Math.abs(i - 4.6) * .3, q = [x + a, y - 5.8 + a * a * .05 + a * .16]; s.line([q, [q[0] + a * .07 + .3, q[1] + h]], 1, M.gold, {lift: i % 2 ? -.7 : -.1}); s.dot(q[0] + a * .07 - .2, q[1] + h - .6, M.gold, 1.2, .8, .6) }
    s.poly(smooth([[x - 9.4, y - 5.4], [x - 5, y - 8.8], [up[0] + 1.6, y - 9.4], [x + 6, y - 7.6], [x + 9.4, y - 2.8], [x + 5, y - 5], [x, y - 6], [x - 5, y - 5.6]], 4), M.gold, {puff: 1.8, lift: .3}); s.line(smooth([[x - 7, y - 6], [x - 2, y - 7.6], [x + 3, y - 7.4], [x + 7, y - 5]], 4, false), .5, M.gold, {lift: -2.2}); ring(s, x + .4, y - 7.4, 1.2, .7, M.gold, {lift: 1.6})
  }, M.gold, -6)
  const v = [wrist[0] - elbow[0], wrist[1] - elbow[1]], l = Math.hypot(...v), a = [v[0] / l, v[1] / l], n = [-a[1], a[0]], at = (u, w) => [wrist[0] + a[0] * u + n[0] * w, wrist[1] + a[1] * u + n[1] * w], cross = (x, y) => ((x - wrist[0]) * n[0] + (y - wrist[1]) * n[1])
  s.group(() => {                                        // the lace first, then the cuff turned back over it
    const e = [at(0, -6.6)]; for (let i = 0; i < 6; i++) { const w = -6.8 + i * 2.3; e.push(at(4.2, w), at(6.2 + (i % 2) * .8, w + .6), at(6.2 + (i % 2) * .8, w + 1.6)) } e.push(at(4, 6.6), at(0, 6.4)); s.poly(e, M.lace, {flat: true, lift: -.2, tone: (x, y) => { const c = Math.abs(((cross(x, y) / 2.3) % 1 + 1) % 1 - .5); return c > .36 ? -1.8 : c < .14 ? .9 : 0 }})
    s.poly([at(-8, -7.6), at(-3, -8), at(1, -7.4), at(1.4, 7.4), at(-3, 8.2), at(-8, 8)], M.coat, {puff: 4, lift: .5, tone: brocade()})
    s.line([at(.8, -7.2), at(1.4, 0), at(1.2, 7.2)], 1.5, M.gold, {tone: braid}); s.line([at(-7.6, -7.4), at(-7, 0), at(-7.6, 7.4)], 1.1, M.gold, {lift: -.4, tone: braid}); s.line([at(-1.2, -7.2), at(-.6, 0), at(-1, 7.2)], .4, M.gold, {lift: -1.2})
    for (const w of [-4.4, 0, 4.4]) { const p = at(-4, w); s.dot(p[0] - .5, p[1] - .1, M.coat, -3, 2.4, 2.4); ring(s, p[0], p[1], 1.1, 1.1, M.gold, {lift: .4}); s.dot(p[0] - .8, p[1] - .8, M.gold, 2.6, .8, .8) }
  })
  return at
}

// Fingers: a list of lines out of the palm, each with its knuckles, each ending in a talon.
const fingers = (s, list, w = 3.6) => { for (const p of list) s.group(() => { const n = p.length, q = p.slice(0, n - 1); s.line(q, [w, w * .94, w * .82], M.fur, {lift: .7}); for (const [x, y] of q.slice(1)) { s.dot(x - .9, y - 1.1, M.fur, 2.4, 1.6, .7); s.dot(x - .7, y + .5, M.fur, -1.2, 1.4, .4) } lock(s, p[n - 2], p[n - 1], w * .84, M.claw, {lift: 1, light: 2.6, dark: 0}) }, M.rim, -4) }
const palm = (s, pts, hair) => { s.poly(pts, M.fur, {puff: 4, lift: .5}); if (hair) hair() }

// One arm, sleeve and hand, for one moment. d: 1 is the arm on the right of the picture, -1 the other one.
// what: "hold" the edge of the book, "page" a claw over the page, "lid" the cover going over, "shut" flat on the closed book,
// "perch" held out for the bat, "take" and "give" the open hand, "grip" closed around the letter from below.
export function arm({from = [27, -76], elbow, wrist, what = "hold"} = {}) {
  const s = new Sheet(150, 150, 30, 135), front = new Sheet(150, 150, 30, 135); let at
  const P = (...p) => p.map(([u, w]) => at(u, w)), hand = o => { at = sleeve(s, from, elbow, wrist, 1, what); s.group(o) }, back = () => { for (const w of [-3, 0, 3]) lock(s, at(4.4, w), at(9.4, w * 1.05), 2.6, M.fur, {lift: .7, light: 1.4}) }
  if (what === "hold") hand(() => { palm(s, P([3, -5], [8, -5.6], [12, -3], [12, 3], [8, 5], [3, 5]), back); fingers(s, [P([10, -4], [15, -5.4], [19, -4.6], [22, -3]), P([11, -1], [17, -1.6], [21, -.6], [24, .8]), P([11, 2], [16, 2.4], [20, 3], [23, 4.2]), P([9, 4.4], [13, 6], [16, 7], [18, 8.4])]) })
  if (what === "page") hand(() => { palm(s, P([3, -5], [8, -5.6], [12, -3], [12, 3], [8, 5], [3, 5]), back); fingers(s, [P([10, -3], [17, -5], [22, -4], [27, -1]), P([10, 0], [15, 0], [17, 3], [16, 6]), P([10, 3], [14, 4], [15, 7], [13, 9])]) })
  if (what === "shut") hand(() => { palm(s, P([3, -5.6], [9, -7], [13, -5], [13, 5], [9, 7], [3, 5.6]), back); fingers(s, [P([5, -6], [7, -11], [10, -14], [13, -16]), P([11, -5.4], [17, -9], [22, -11], [27, -11.8]), P([13, -2], [20, -3.6], [25, -4], [30.4, -3.4]), P([13, 1.6], [20, 2], [25, 2.6], [30, 4]), P([12, 5], [17, 7.6], [21, 9], [25.6, 11])]) })
  if (what === "perch") hand(() => { palm(s, P([3, -5], [8, -6], [12.6, -4], [13, 3], [9, 5.6], [3, 5]), back); fingers(s, [P([9, 4], [12, 8], [13, 12], [12, 17]), P([12, 2], [17, 3], [21, 5.6], [23, 10.4]), P([12, -1], [19, -1.6], [24, .4], [27, 5]), P([11, -4], [17, -6], [22, -5], [26.4, -1])], 3.5) })
  if (what === "grip" || what === "take") {                   // the hand opens upwards: palm and thumb here, the fingers in front come later
    at = sleeve(s, from, elbow, wrist, 1, what); const u = wrist, k = what === "take" ? 1 : 0; s.group(() => { s.poly([[-6, 1], [6, 1], [9.4, -5], [8.6, -10], [2, -11.6], [-6.6, -10.4], [-8.6, -4.4]].map(([x, y]) => [u[0] + x, u[1] + y - 2]), M.fur, {puff: 5}); fingers(s, [[[-7, -8], [-11.4 - 2 * k, -14], [-11 - 3 * k, -19], [-8.4 - 4 * k, -23]], [[7, -8], [12.6 + 2 * k, -14], [12.6 + 3 * k, -19], [10 + 4 * k, -23]]].map(p => p.map(([x, y]) => [u[0] + x, u[1] + y]))) })
    front.group(() => fingers(front, [-6.4, -1.8, 3, 7.4].map((x, i) => { const lean = (x - .6) * (.18 + .2 * k), y = [1, -1.4, -1.4, 1][i] + 3 * k; return [[x, -4], [x + lean, y - 10], [x + lean * 1.5, y - 14], [x + lean * 1.1 - .4, y - 18.6]].map(([a, b]) => [u[0] + a, u[1] + b]) }), 4))
    s.front = front
  }
  s.more = {wrist, hand: at(10, 0), up: at(0, 0)}; return s
}
// The staff alone: a crescent over a ring that holds an eye. It stands in an iron foot beside the chair, and he can take it in his hand.
export function staff(lean = 0, long = 150) {
  const s = new Sheet(120, 200, 60, 190); s.turn(0, 0, lean, 1)
  const o = -long + 22, c = o - 11, R = 12.6, pt = (a, r) => [r * Math.cos(a), c + r * Math.sin(a)]
  s.group(() => {
    s.line([[0, 2], [0, -long + 20]], 3.4, M.wood, {lift: .3, tone: (x, y) => { const v = soft(x * 1.6 + .6 * Math.sin(y * .1), y * .07); return v > .66 ? -1.4 : v < .3 ? .9 : 0 }})
    for (let y = -46; y > -74; y -= 2.6) { s.line([[-2, y + 1.6], [2, y]], 1.1, M.tome, {lift: .8}); s.line([[-2, y + 2.4], [2, y + .8]], .4, M.dark, {lift: -1}) }      // leather wound round it where he holds it
    for (const y of [-4, -40, -44, -78, -long + 26]) { s.line([[-2.8, y], [2.8, y]], 2.6, M.gold); s.line([[-2.4, y + .9], [2.4, y + .9]], .4, M.gold, {lift: -2.4}); s.line([[-2.2, y - .7], [.6, y - .7]], .4, M.gold, {lift: 2.4}) }
    s.poly([[-2.6, 0], [2.6, 0], [0, 7]], M.iron, {puff: 2, lift: 1})
  })
  s.group(() => {
    s.poly(smooth([[-11, o - 41], [-12.6, o - 32], [-8, o - 26], [0, o - 23.6], [8, o - 26], [12.6, o - 32], [11, o - 41], [9.2, o - 33.6], [5.4, o - 30], [0, o - 28.4], [-5.4, o - 30], [-9.2, o - 33.6]], 4), M.gold, {puff: 2}); s.line(smooth([[-10.8, o - 35], [-9.6, o - 30], [-5.6, o - 27], [0, o - 25.6], [5.6, o - 27], [9.6, o - 30], [10.8, o - 35]], 4, false), .4, M.gold, {lift: -2.2}); for (const x of [-6.6, -3.4, 0, 3.4, 6.6]) s.dot(x - .4, o - 27.2 - Math.abs(x) * Math.abs(x) * .045, M.gold, 2.4, .8, .8)
    const q = []; for (let i = 0; i <= 40; i++) q.push(pt(i / 20 * Math.PI, R)); s.line(q, 3.2, M.gold, {tone: (x, y, t) => (Math.floor(t * 1.5) % 3 === 0 ? -1 : 0)}); s.line(q.map(([x, y]) => [x * .94, c + (y - c) * .94]), .4, M.gold, {lift: 2.2}); for (let i = 0; i < 12; i++) { const [x, y] = pt(i / 6 * Math.PI, R + .2); s.dot(x - .5, y - .5, M.gold, i % 3 ? -3 : 2.8, 1, 1) }
    s.poly([[-2.8, o + 1.6], [2.8, o + 1.6], [4, o + 7], [-4, o + 7]], M.gold, {puff: 1.6}); s.line([[-3, o + 4], [3, o + 4]], .4, M.gold, {lift: -2.4})
  })
  const lid = smooth([[-11, c], [-5, c - 5.6], [0, c - 7], [5, c - 5.6], [11, c], [5, c + 5.6], [0, c + 7], [-5, c + 5.6]], 4)
  s.group(() => { s.poly(lid, M.dark, {flat: true, lift: 1.6}); s.line(lid.concat([lid[0]]), 1.2, M.gold, {lift: .6}); for (const x of [-6, -3, 0, 3, 6]) for (const d of [-1, 1]) s.line([[x, c + d * (6.8 - x * x * .06)], [x * 1.16, c + d * (9.2 - x * x * .06)]], .5, M.gold, {lift: -.6}) }, 0)      // an eye with lashes of gold
  s.poly(smooth([[-4.8, c], [0, c - 5], [4.8, c], [0, c + 5]], 5), M.eye, {flat: true, lift: -.8}); s.poly(smooth([[-3.6, c + .2], [0, c - 3.6], [3.6, c + .2], [0, c + 4]], 5), M.eye, {flat: true, lift: 1}); for (const a of [.5, 1.2, 1.9, 2.6]) s.line([[2 * Math.cos(a), c + 2 * Math.sin(a)], [4 * Math.cos(a), c + 4 * Math.sin(a)]], .4, M.eye, {lift: 2}); s.poly([[-1.1, c], [0, c - 4.4], [1.1, c], [0, c + 4.4]], M.dark, {flat: true, lift: -2}); s.dot(-3, c - 3, M.eye, 3.4, 1.4, 1.2)
  s.straight(); return s
}
// Its foot: three iron claws round a ring. 0,0 is where the staff stands. front: what lies before the staff
export function stand(front) {
  const s = new Sheet(40, 50, 20, 42), hoop = (y, r, w, mat) => { const p = []; for (let i = 0; i <= 14; i++) { const a = (front ? 0 : Math.PI) + i / 14 * Math.PI; p.push([1.4 + r * Math.cos(a), y + r * .3 * Math.sin(a)]) } s.line(p, w, mat, {lift: front ? .6 : -1}) }
  s.group(() => {
    for (const [x, y] of front ? [[-9, 1], [10, 2]] : [[2, -5]]) { s.line(smooth([[1.4 + x * .42, -23], [x * .5, -14], [x * .75, -6], [x, y]], 4, false), [1.6, 1.4, 1.4, 1.6], M.iron, {lift: .4}); s.line([[x - 1.6, y + .4], [x + 1.6, y + .4]], 1.8, M.iron, {lift: 1}) }
    hoop(-23, 4.6, 1.8, M.gold); hoop(-9, 6.4, 1, M.iron)
  }); return s
}
