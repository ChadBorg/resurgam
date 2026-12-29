// Naberius in his real shape, large: three dog heads, a nobleman's coat, a crow's feet, after
// the engraving of 1863 and src/hound.h. Drawn as shapes, so every block has a side the light can hit.
// He sits. 0,0 is the ground between his feet, up is minus. The heads have their neck at 0,0.
import {MAT as M, Sheet, grain, soft, cloud, smooth} from "./paint.js"

const K = .8
const flip = p => p.map(([x, y]) => [-x, y])
const fur = (k = 1.1, sx = .55, sy = .2) => (x, y) => k * soft(x * sx + 40, y * sy + 9) + k * .5 * soft(x * 1.3 + 7, y * .5)
const cloth = (k, f) => (x, y) => k * Math.sin(f(x, y))
// A jagged edge, as fur has: teeth hang from the line between two points.
const ragged = (a, b, n, deep, lean = 0, seed = 1) => { const out = []; for (let i = 0; i < n; i++) { const t = i / n, u = (i + .55) / n, d = deep * (.6 + .7 * grain(i, seed)); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [a[0] + (b[0] - a[0]) * u + lean, a[1] + (b[1] - a[1]) * u + d]) } out.push(b); return out }

// The head in the middle. look: -1 to 1, jaw: 0 to 1, tip: degrees
// lid: 0 open, 1 shut. down: 1 reads what lies in front of him
export function middle({look = 0, jaw = 0, tip = 0, lid = 0, down = 0, big = K} = {}) {
  const s = new Sheet(60, 84, 30, 72), L = look * 2.4, D = down * 5; s.turn(0, 0, tip, big)
  const j = jaw * 5, d = p => p.map(([x, y]) => [x, y + D * Math.max(0, Math.min(1, (y + 42) / 20))]), both = [p => p, flip]          // the snout sinks when he reads
  s.group(() => {                                        // ears first: tall, straight outside, slanting inside, as the bat's
    for (const f of both) {
      s.poly(f([[-19, -36], [-21, -62], [-18, -65], [-14, -61], [-11, -55], [-8, -50], [-5, -45], [-3, -40]]), M.fur, {puff: 3})
      s.poly(f([[-16, -40], [-18, -58], [-14.5, -57], [-11, -50], [-8, -43]]), M.ear, {flat: true, lift: -.4, tone: (x, y) => y > -43 ? -1.4 : Math.abs(x) > 14.4 + (y + 57) * -.14 ? 0 : 1})
    }
    s.poly([[-18, -39], [-14, -44], [-6, -46], [6, -46], [14, -44], [18, -39], [20, -30], [20.5, -22], [25, -14], [20, -14.5], [22, -6], [16, -8.5], [16, -1.5], [11, -5], [7, 0], [-7, 0], [-11, -5], [-16, -1.5], [-16, -8.5], [-22, -6], [-20, -14.5], [-25, -14], [-20.5, -22], [-20, -30]], M.fur, {flat: true, lift: 0})
    for (const f of both) {                              // few planes: the cheek with its three points, the temple, the side of the forehead
      s.poly(f([[-20, -30], [-14, -26], [-11, -16], [-13, -4], [-16, -2.4], [-16, -8.5], [-21, -7], [-19.4, -14.6], [-23.6, -14.4], [-20.4, -22]]), M.mane, {flat: true, lift: 0}); for (const q of [[[-19.6, -20], [-14.6, -20.6], [-16.6, -14.8]], [[-17.4, -13.6], [-12.6, -14.6], [-14.6, -8]]]) s.poly(f(q), M.mane, {flat: true, lift: 1.4}); s.line(f([[-13, -27], [-10.4, -17], [-12, -7]]), 1, M.fur, {lift: -2.4})
      s.poly(f([[-17.4, -39.4], [-13.6, -43], [-6.4, -45], [-5, -40], [-9, -36], [-17.4, -40]]), M.fur, {flat: true, lift: 1.3})
    }
    s.line([[-12, -45], [-6, -46], [6, -46], [12, -45]], 1, M.fur, {lift: 2})
  })
  s.poly(d([[-3 + L * .5, -41], [3 + L * .5, -41], [4 + L, -31], [5.4 + L, -22], [-5.4 + L, -22], [-4 + L, -31]]), M.fur, {flat: true, lift: 1.5}); for (const e of [-1, 1]) s.line(d([[e * 4 + L * .6, -38], [e * 5 + L, -30], [e * 6.6 + L, -22]]), 1, M.fur, {lift: -1.6})      // the bridge of his nose
  s.group(() => {
    if (jaw > .05) { s.poly(d([[-7 + L, -10], [7 + L, -10], [5 + L, -3 + j], [-5 + L, -3 + j]]), M.throat, {flat: true, lift: -.6}); s.poly(d([[-6 + L, -4 + j], [6 + L, -4 + j], [4 + L, 0 + j], [-4 + L, 0 + j]]), M.snout, {puff: 2}); for (const x of [-5, 4]) s.dot(x + L, -7 + j + D, M.bone, 1, 1, 3) }
    else s.poly(d([[-6 + L, -9], [6 + L, -9], [4 + L, -1.6], [-4 + L, -1.6]]), M.snout, {flat: true, lift: -1.4})
    s.poly(d([[-6 + L, -24], [6 + L, -24], [9.5 + L, -16], [9 + L, -9], [4 + L, -6.6], [-4 + L, -6.6], [-9 + L, -9], [-9.5 + L, -16]]), M.snout, {flat: true, lift: 0}); for (const e of [-1, 1]) { s.poly(d([[e * 5 + L, -20], [e * 8.4 + L, -16], [e * 7.6 + L, -13], [e * 3 + L, -14.6]]), M.snout, {flat: true, lift: 1.4}); s.line(d([[L + e, -7.6], [e * 4 + L, -6.8], [e * 9 + L, -9.4]]), 1, M.nose) }
  }, M.dark)
  s.poly(d([[-5.4 + L, -23.4], [5.4 + L, -23.4], [4.4 + L, -18], [1.5 + L, -16], [-1.5 + L, -16], [-4.4 + L, -18]]), M.nose, {flat: true, lift: -.6}); s.line(d([[-3.4 + L, -22.8], [1.4 + L, -22.8]]), 1, M.nose, {lift: 5}); s.line(d([[L, -16], [L, -9]]), 1, M.nose)
  for (const e of [-1, 1]) { s.line([[e * 6 + L, -8.4 + D], [e * 6 + L, -3.4 + D]], [2, 1], M.bone, {lift: .6}); s.dot(e * 5 + L - .5, -12 + D, M.nose) }
  for (const e of [-1, 1]) {                             // slanted eyes under a heavy brow
    const x = e * 12 + L * .6, y = D * .5, open = 1 - lid, eye = [[x + e * 5, -33 + y], [x - e * 4, -27.6 + y], [x - e * 3, -27.6 + 3.4 * open + y], [x + e * 1, -28 + 4.4 * open + y], [x + e * 4.4, -31.6 + 4.6 * open + y]]
    if (lid > .9) { s.line([[x + e * 4.6, -29 + y], [x, -26 + y], [x - e * 3.4, -26.4 + y]], 1.2, M.eye, {lift: -2.4}); s.line([[x + e * 5.5, -34 + y], [x - e * 5, -29 + y]], 2.4, M.fur, {lift: 1.4}); continue }
    s.poly(eye.map(([a, b]) => [a + e * .8 * (a > x === e > 0 ? 1 : -1), b + 1.2]), M.dark, {flat: true, lift: -1})
    s.poly(eye, M.eye, {flat: true, lift: 1})
    s.poly([[x + e * 7, -36.6 + y], [x + e * 6, -33.6 + y], [x - e * 5, -27.6 + y], [x - e * 6, -30 + y], [x + e * 1, -33.6 + y]], M.fur, {flat: true, lift: 1.7})
    if (lid < .5) s.dot(x + L * .5 - (e < 0 ? 1 : 0), -29.5 + y + D * .3, M.eye, 3.4, 1, 2)
  }
  return s.straight()
}

// An outer head, looking left. jaw 0 to 1, tip in degrees around the neck, ear: how far it is laid back
export function side({jaw = 0, tip = 0, look = 0, lid = 0, ear = 0, low = 0, big = K} = {}) {
  const s = new Sheet(84, 90, 58, 56); s.turn(10, 10, tip, big, -10, -10)
  s.group(() => {                                        // the neck, with the mane hanging from it in three rows of points
    s.poly([[2, -8], [14, -14], [19, 0], [19, 22], [15, 24], [13, 19], [10, 24], [7, 17], [4, 19], [3, 13], [-1, 13], [1, 7], [-3, 4]], M.pelt, {flat: true, lift: -.4})
    for (const [q, l] of [[[[4, 4], [14, 2], [18, 6], [16, 14], [13, 9], [10, 16], [8, 9], [5, 13]], .9], [[[9, 13], [17, 11], [18, 20], [15, 17], [12, 21]], .5]]) s.poly(q, M.muzzle, {flat: true, lift: l})
  })
  const a = -jaw * 24, hinge = [1, 8], t = p => p.map(([x, y]) => { const r = a * Math.PI / 180, X = x - hinge[0], Y = y - hinge[1]; return [hinge[0] + X * Math.cos(r) - Y * Math.sin(r), hinge[1] + X * Math.sin(r) + Y * Math.cos(r)] })
  if (jaw > .05) { s.poly([[-26, 5], [2, 6], ...t([[2, 10], [-22, 9]])], M.throat, {flat: true, lift: -2.4}); s.line(t([[-1, 7.4], [-10, 6.6], [-18, 7.2]]), 2, M.throat, {lift: .6}) }
  s.group(() => {
    s.poly(t([[-25, 8], [-14, 8], [0, 7], [6, 9], [0, 14], [-10, 13.5], [-20, 13], [-25, 11]]), M.muzzle, {flat: true, lift: -1}); s.line(t([[-24, 8.6], [-12, 8.6], [-2, 8]]), 1, M.muzzle, {lift: .8})
    for (const x of [-23, -16, -11]) { const [q] = t([[x, 6.5]]); s.dot(q[0], q[1], M.bone, .8, 1, 2) }
  })
  s.group(() => {
    const lay = p => p.map(([x, y]) => [x + ear * Math.max(0, -8 - y) * .5, y + (ear * .22 + low) * Math.max(0, -8 - y)])          // low: how much shorter the ear is
    s.poly(lay([[3, -10], [1, -34], [4, -36], [7, -33], [10, -26], [14, -20], [17, -10], [14, -3]]), M.pelt, {puff: 3})      // the ear
    s.poly(lay([[6, -12], [4, -29], [7, -27], [10, -21], [13, -12]]), M.ear, {flat: true, lift: -.8, tone: (x, y) => y > -14 ? -1 : 0})
    s.poly([[15, -12], [4, -15], [-3, -13], [-8, -8], [-14, -5], [-24, -4], [-29, -3], [-31, 0], [-30, 5], [-25, 7], [-14, 7], [-4, 9], [2, 13], [6, 9], [9, 14], [12, 7], [17, 9], [17, -2]], M.pelt, {flat: true, lift: 0})
    s.poly([[-3, -13], [4, -15], [14, -12.4], [13, -9], [3, -11], [-6, -8.4]], M.pelt, {flat: true, lift: 1.4})           // the light on his crown
    s.poly([[-9, -4], [-24, -3.6], [-30, -2], [-30, 5], [-25, 7], [-12, 7], [-7, 3]], M.muzzle, {flat: true, lift: 0}); s.poly([[-9, -5.4], [-24, -4], [-29, -3], [-27, -.6], [-14, -1], [-8, -1.6]], M.muzzle, {flat: true, lift: 1.4})
    s.poly([[-31, -3], [-26, -4], [-25, 0], [-28, 2.4], [-31, 1]], M.nose, {flat: true, lift: -.4}); s.dot(-29, -3, M.white, -1.5, 2, 1)
    s.line([[-29, 6], [-14, 6], [-5, 8]], 1, M.nose)
    for (const [x, h] of [[-27, 4], [-23, 2], [-19, 2], [-14, 3], [-10, 2]]) s.dot(x, 6, M.bone, 1, h > 3 ? 2 : 1, h)
    if (lid > .9) s.line([[-9.5, -4.6], [-5, -3], [-1, -5.4]], 1.2, M.eye, {lift: -2.4})
    else { s.poly([[-10.4, -5.6 + lid * 2], [-.4, -8.6 + lid * 3], [-.6, -3], [-5, -1.4]], M.dark, {flat: true, lift: -1}); s.poly([[-9.5, -6 + lid * 2], [-1, -8.6 + lid * 3], [-1.2, -4], [-5, -2.4]], M.eye, {flat: true, lift: 1}); if (lid < .5) s.dot(-5 + look, -6, M.eye, 3.4, 1, 2) }
    s.line([[-11, -8], [-1, -10.6]], 2, M.pelt, {lift: 1.4})
    s.poly([[3, -3], [11, -6], [15, 2], [12, 5], [9.4, 1.6], [7.6, 8], [5.4, 2.4]], M.muzzle, {flat: true, lift: .9})                   // the cheek
  })
  return s.straight()
}

// Coat, waistcoat, lace, legs and feet of the seated body.
export function body({breath = 0} = {}) {
  const s = new Sheet(130, 118, 65, 106), B = -breath
  // the coat's tails hang over the seat on both sides; between the legs one sees its lining
  s.poly([[-20, -44], [20, -44], [17, -14], [9, -9], [0, -15], [-9, -9], [-17, -14]], M.lining, {puff: 6, bump: cloth(1.5, x => x * .9), lift: -1})
  for (const d of [-1, 1]) {
    const f = d < 0 ? p => p : flip, hem = ragged([-47, -7], [-22, -10], 5, 4.6, .4, 5 + d)
    s.group(() => {
      s.poly(f([[-14, -62], [-28, -60], [-37, -52], [-42, -38], [-45, -22], ...hem, [-19, -24], [-14, -44]]), M.coat, {puff: 7, bump: (x, y) => 2.4 * Math.sin((x * -d + (y + 60) * .28) * .55 + 1) + .4 * soft(x * .5, y * .5)})
      s.line(f([[-22, -10], [-19, -24], [-16, -38]]), 1.6, M.gold, {tone: (x, y) => (y % 4 === 0 ? -1.2 : 0)})
      const low = f(ragged([-46.4, -9.5], [-22.6, -12], 5, 0, .4, 5 + d)); s.line(low, 1, M.gold, {lift: -.5})
      // the trim is a circuit: it ends in the same small rings as the lines of the seals
      for (const p of [[[-41, -14], [-41, -24], [-37, -28], [-37, -37]], [[-35, -14], [-35, -20], [-31, -24], [-31, -31]], [[-28, -14], [-28, -18], [-25, -21]]]) { s.line(f(p), 1, M.gold, {lift: -.3}); const q = f([p[p.length - 1]])[0]; for (const [a, b] of [[0, -2], [-1, -1], [1, -1], [0, 0]]) s.dot(Math.round(q[0]) + a - (d > 0 ? 1 : 0), Math.round(q[1]) + b, M.gold, .6) }
    })
    // the leg: a thigh that comes towards us, a black shin, the leg and the claws of a crow
    const x = d * 19
    s.group(() => {
      s.poly(f([[-25, -36], [-13, -36], [-13, -27], [-16, -19], [-18, -14], [-21.5, -14], [-24, -20], [-26, -28]]), M.pelt, {puff: 5, bump: fur(1.6, .8, .2)})
      s.line([[x, -17], [x - d * .4, -10], [x, -5]], [3.6, 3, 3.6], M.claw, {tone: (a, b) => (b % 3 === 0 ? -1 : 0)})
    })
    s.group(() => {
      for (const [a, b, m] of [[-11.5, 1, -7], [-4.5, 4, -3], [4.5, 4, 3], [10.5, 1, 6]]) { s.line([[x, -5], [x + m, -3], [x + a, b - 2]], [3.6, 3.2, 2.2], M.claw, {tone: (p, q) => ((p + q) % 4 === 0 ? -.8 : 0)}); s.line([[x + a, b - 2], [x + a + Math.sign(a) * 2.4, b + 1]], [2.2, 1], M.nose, {lift: 1.8}) }
      s.poly([[x - 3.4, -8], [x + 3.4, -8], [x + 3.6, -2.4], [x - 3.6, -2.4]], M.claw, {puff: 3})
    })
    s.group(() => {
      s.poly(smooth(f([[-9, -50], [-18, -56], [-28, -52], [-31, -42], [-28, -33], [-20, -30], [-12, -32], [-7, -40]]), 3), M.pelt, {puff: 8, bump: fur(1), lift: .1})
      s.line(f([[-28.6, -34.4], [-20, -31.6], [-12, -33.4]]), 1.6, M.gold, {lift: -.2}); s.poly(f([[-22, -35], [-18, -35], [-18, -30.6], [-22, -30.6]]), M.gold, {puff: 1.6, lift: .8})
    })
  }
  // waistcoat and lace
  s.group(() => {
    s.poly([[-12, -84 + B], [12, -84 + B], [12, -58], [10, -46], [-10, -46], [-12, -58]], M.pelt, {puff: 6, lift: -.2})
    for (let y = -66; y < -46; y += 6) s.dot(-1, y, M.gold, .8, 2, 2)
    for (const x of [-7, 6]) s.line([[x, -68], [x * .95, -46]], 1, M.gold, {lift: -1.4})
    const falls = (x, y) => { const v = ((Math.floor(x) + 41) % 4 + 4) % 4; return (v === 0 ? -1.8 : v === 2 ? 1 : 0) - (y < -78 + B ? 2.4 : y < -75 + B ? 1.4 : .5) }          // his chin throws its shadow on it; for (const [p, l] of [[[[-6, -70 + B], [6, -70 + B], [5, -65 + B], [2.4, -64 + B], [0, -60 + B], [-2.4, -64 + B], [-5, -65 + B]], -.4], [[[-7, -83 + B], [7, -83 + B], [9, -76 + B], [7, -71.6 + B], [4, -70 + B], [1.4, -71.6 + B], [-1.4, -70 + B], [-4, -71.6 + B], [-7, -70.6 + B], [-9, -76 + B]], .3]]) { s.poly(p.map(([x, y]) => [x, y + 1]), M.lace, {flat: true, lift: -3.4}); s.poly(p, M.lace, {flat: true, lift: l, tone: falls}) }
  }, 0)
  for (const d of [-1, 1]) {
    const f = d < 0 ? p => p : flip
    s.group(() => {
      s.poly(f([[-8, -84 + B], [-20, -82 + B], [-28, -74 + B], [-29, -62], [-23, -50], [-11, -46], [-12, -60], [-10, -74 + B]]), M.coat, {puff: 8, bump: (x, y) => .6 * soft(x * .5, y * .5)})
      s.poly(f([[-8, -84 + B], [-14, -83 + B], [-20, -72 + B], [-16.5, -69 + B], [-17, -64], [-12.5, -54], [-11, -66], [-10, -76 + B]]), M.lining, {puff: 3, lift: .6, tilt: [d * .2, -.1]})
      s.line(f([[-8, -84 + B], [-10, -76 + B], [-11, -66], [-12.5, -54], [-11, -46]]), 1.8, M.gold, {tone: (x, y) => (y % 4 === 0 ? -1.2 : 0)})
    })
  }
  // a short cape over the shoulders, torn at the edge, held by a chain
  s.group(() => {
    for (const d of [-1, 1]) {
      const f = d < 0 ? p => p : flip, e = ragged([-35, -66 + B], [-13, -64 + B], 4, 5, -1, 11 + d)
      s.poly(f([[-6, -89 + B], [-16, -89 + B], [-28, -84 + B], [-36, -74 + B], ...e, [-13, -74 + B], [-9, -82 + B]]), M.coat, {puff: 7, lift: .3, bump: (x, y) => 1.6 * Math.sin(Math.abs(x) * .75 + y * .22)})
      s.line(f(ragged([-35, -68 + B], [-13, -66 + B], 4, 0, 0, 1)), 1, M.gold, {lift: -.7})
    }
  })
  s.line([[-13, -76 + B], [-7, -72.6 + B], [0, -71.6 + B], [7, -72.6 + B], [13, -76 + B]], 1.4, M.gold, {tone: x => (x % 2 ? .5 : -.8) - (Math.abs(x) < 9 ? 2.6 : 0)})
  for (const x of [-14, 13]) s.poly([[x - 2.6, -79 + B], [x + 3, -79 + B], [x + 3, -74 + B], [x - 2.6, -74 + B]], M.gold, {puff: 2, lift: .6})
  return s
}

// His hand: black fingers with talons, coming out of lace and a cuff with braid.
function sleeve(s, from, elbow, wrist, d, what) {
  s.group(() => {
    const way = smooth([from, [from[0] * .5 + elbow[0] * .5 + 1, from[1] * .5 + elbow[1] * .5], elbow, wrist], 5, false), n = way.length; s.line(way, way.map((_, i) => 14.4 - 4.8 * i / (n - 1)), M.coat, {})
    const [ex, ey] = elbow, ux = (from[0] + wrist[0]) / 2 - ex, uy = (from[1] + wrist[1]) / 2 - ey, ul = Math.hypot(ux, uy) || 1, I = [ex + ux / ul * 5, ey + uy / ul * 5], to = (p, k, o) => [I[0] + (p[0] - I[0]) * k + o * ux / ul, I[1] + (p[1] - I[1]) * k + o * uy / ul]
    for (const p of what === "perch" ? [[I, to(from, .26, -5)], [I, to(wrist, .3, -4)]] : [[I, [ex - ux / ul * 1.6, ey - uy / ul * 1.6]]]) s.line(p, 1, M.coat, {lift: -2})
    if (what === "perch") for (const o of [-5, 0, 5]) s.line([[wrist[0] - 8 + o, wrist[1] - 3.4], [wrist[0] - 7.4 + o * .7, wrist[1] - .6]], 1, M.coat, {lift: -2})      // his weight on i) }, M.rim, -1.6)(what === "perch") for (const o of [-5, 0, 5]) s.line([[wrist[0] - 8 + o, wrist[1] - 3.4], [wrist[0] - 7.4 + o * .7, wrist[1] - .6]], 1, M.coat, {lift: -2})      // his weight on it
  })
  const v = [wrist[0] - elbow[0], wrist[1] - elbow[1]], l = Math.hypot(...v), a = [v[0] / l, v[1] / l], n = [-a[1], a[0]], at = (u, w) => [wrist[0] + a[0] * u + n[0] * w, wrist[1] + a[1] * u + n[1] * w]
  s.group(() => {                                        // the lace first, then the cuff turned back over it
    s.poly([at(0, -6), at(4.6, -7), at(4, -4.4), at(6.6, -3.4), at(4.6, -1), at(7, 1), at(4.6, 2.6), at(5.6, 5), at(3, 5), at(0, 6)], M.lace, {flat: true, lift: 0})
    s.poly([at(-8, -7.4), at(1, -7), at(1.4, 7), at(-8, 7.8)], M.coat, {puff: 5, lift: .4})
    s.line([at(1, -7), at(1.4, 7)], 1.8, M.gold); s.line([at(-7.6, -7.4), at(-7.6, 7.4)], 1, M.gold, {lift: -.8})
    for (const w of [-4, 0, 4]) s.dot(...at(-4, w), M.gold, .8, 2, 2)
  })
  return at
}

// Fingers: a list of lines out of the palm, each ending in a talon.
// His hands. Each one is built the same way: a wrist narrower than the hand, one palm, four knuckles in a row, a thumb that goes its own way and four fingers with two bends,
// none as long as the next. A finger is five points thick, the little one four, and the claw is what it ends in. Everything is measured from the end of the cuff, right and down.
// over: this arm is drawn turned over, so the hand has to be as well.
function hand(s, X, Y, over) {
  const T = p => p.map(([x, y]) => [over ? X - x : X + x, Y + y]), put = (x, y, m, l) => s.put((over ? X - x - 1 : X + x) + s.ox, Y + y + s.oy, m, 0, 0, l)
  return {plane: (p, lift = 0) => s.poly(T(p), M.pelt, {flat: true, lift}), knuckle: (x, y) => { for (let i = 0; i < 6; i++) put(Math.round(x) - 2 + i % 3, Math.round(y) + (i > 2 ? 1 : 0), M.pelt, 2) }, seam: p => s.line(T(p), 1, M.pelt, {lift: -5}),
    // way: knuckle, bends, the last one is where the claw begins, then its tip. Set row by row (or across: column by column), so that it keeps its thickness
    finger(way, w, {across = false, claw = true} = {}) {
      const A = across ? 0 : 1, C = 1 - A, n = way.length, a0 = way[0][A], a1 = way[claw ? n - 2 : n - 1][A], d = Math.sign(a1 - a0) || -1, dot = (a, c, m, l) => (across ? put(a, c, m, l) : put(c, a, m, l)), bends = way.slice(1, claw ? n - 2 : n - 1).map(p => Math.round(p[A]))
      const mid = a => { let i = 0; while (i < n - 2 && (a - way[i + 1][A]) * d > 0) i++; const p = way[i], q = way[i + 1], k = (a - p[A]) / (q[A] - p[A] || 1); return p[C] + (q[C] - p[C]) * k }, len = Math.abs(a1 - a0)
      for (let e = 0; e <= len; e++) { const a = Math.round(a0 + d * e), left = len - e, thin = w > 5 && left < 5 ? 1 : 0, l = Math.round(mid(a) - w / 2) + (w > 5 && left < 2 ? 1 : 0), cut = claw ? 0 : left < 1 ? 1 : 0; for (let i = cut; i < w - thin - cut; i++) dot(a, l + i, M.pelt, i === 0 && e > 1 && !bends.includes(a) ? 2 : i === w - 1 ? -1.4 : 0) }
      if (!claw) return; const tip = way[n - 1], root = mid(a1), long = Math.abs(tip[A] - a1); for (let j = 1; j <= long; j++) { const c = [3, 3, 2, 2, 1, 1][Math.min(5, Math.floor((j - 1) * 6 / long))], l = Math.round(root + (tip[C] - root) * (j / long) ** 1.5 - c / 2); for (let i = 0; i < c; i++) dot(Math.round(a1 + d * j), l + i, M.claw, i === c - 1 && c > 1 ? -1 : j === 1 ? -.6 : 1) }
    }}
}
// Under the book. The heel stands up on one side, the knuckles on the other, and in the hollow between them its back lies two points deep. shut: the same hand, closed round it
function carries(s, shut, [x, y]) {
  const h = hand(s, Math.round(x) + 3, Math.round(y) + 1, true), wrist = [[1, -3.4], [4.4, -3.6], [6, -7], [10, -7.4], [12, -5], [15, -4], [18, -4.6]], under = [[34, 11.6], [25, 11.4], [16, 9], [9, 5.6], [5.4, 1.6], [1, 1.6]], dark = [[1, .4], [5.6, .4], [9.6, 3.8], [16.6, 7], [25, 9.4], [33, 9.6]]
  solid(s, 0, () => {
    if (shut) {
      h.plane([...wrist, [22, -4.4], [27, -5], [30.4, -9], [31, -27], [37, -27], [40.4, -23], [42, -14], [42, -5], [39.6, 5], ...under]); h.plane([...dark, [39, 3], [41.4, -4], [39.6, 5], ...under], -1.4); h.plane([[5, -1.6], [7, -5], [10, -5], [12, -2.4], [9, 1], [5.6, .6]], 2)
      for (const [K, Y] of [[37, -25], [39, -19], [39, -13], [37, -7]]) h.finger([[K, Y + 1], [K - 3, Y], [32, Y], [26, Y + 1.4]], Y < -8 ? 5 : 4, {across: true}); for (const Y of [-22, -16, -10]) h.seam([[31, Y + .5], [39, Y + .8]]); for (const p of [[38, -25], [40, -19], [40, -13], [38, -7]]) h.knuckle(...p)
      h.finger([[9, 0], [3.4, -7], [1.6, -12], [3.6, -18]], 6)
    } else {
      const F = [[[20, 0], [20.8, -6], [22.8, -12], [21, -18]], [[26, 2], [28.4, -6], [31.4, -14], [29.4, -20]], [[31.8, 4], [35.4, -4], [38.4, -10], [36, -16.6]], [[36.8, 7], [41, 0], [43, -7], [40.4, -13.4]]]
      h.plane([...wrist, [19, -2], [23, .4], [29, 2.4], [34, 5], [38.4, 6], [38, 9], ...under]); h.plane([...dark, [38.4, 6.8], [38, 9], ...under], -1.4); h.plane([[5, -1.6], [7, -5], [10, -5], [12, -2.4], [9, 1], [5.6, .6]], 2)
      F.forEach((f, i) => h.finger(f, i === 3 ? 4 : 5)); for (const [[u, v]] of F) h.knuckle(u, v + 1); h.finger([[9, 0], [3.8, -7], [2.6, -13], [4.8, -20]], 6)
    }
  }, {floor: shut ? 1e9 : Math.round(y) - 4 + s.oy, up: shut, hard: shut})
}
// The other hand on a leaf: thumb and first finger have it from the side, in front of its glow, the other three are folded away
function pinches(s, [x, y]) {
  const h = hand(s, Math.round(x), Math.round(y), false)
  solid(s, 1, () => {
    h.plane([[2.6, -3.4], [-2.6, 2.6], [-7, 0], [-9, -6], [-9.6, -13], [-7, -18.4], [0, -21], [5, -18.6], [7, -12.6], [4, -7]]); h.plane([[2.6, -3.4], [-2.6, 2.6], [-4, 1.4], [1, -5], [4.4, -12.6], [7, -12.6], [4, -7]], -1.4)
    for (const [f, w] of [[[[4, -13], [5.6, -17], [6, -20]], 4], [[[-.4, -16], [.4, -21], [.4, -24]], 5], [[[-5.8, -16], [-5.6, -22], [-5.8, -25]], 5]]) h.finger(f, w, {claw: false}); h.seam([[-3, -24], [-2.6, -17]]); h.seam([[3, -23], [3, -16]])
    for (const p of [[-5.4, -23], [.6, -22], [5.6, -18]]) h.knuckle(...p); h.finger([[-7, -14], [-12, -18.6], [-16, -19.6], [-21, -17]], 5, {across: true}); h.finger([[-4, -4], [-10, -8.4], [-15, -9.6], [-21, -11]], 6, {across: true}); h.knuckle(-8, -15)
  }, {rim: -1, up: true})
}
// Flat on the shut book in his lap, the knuckles at the edge of the cover. His claws come down between the signs: he's holding them shut
function rests(s, [x, y]) {
  const h = hand(s, Math.round(x), Math.round(y), true)
  solid(s, 0, () => {
    h.finger([[23, 1], [29, 3], [33, 5], [38, 9]], 5, {across: true})
    h.plane([[0, -4], [6, -5.4], [15, -5.4], [22, -2], [26.6, 3], [27.6, 9], [22, 11], [12, 11.6], [2, 11.4], [-6.4, 9.6], [-6, 5], [-3, 3], [0, 2.6]]); h.plane([[4, -3], [13, -3.6], [19, -1], [17, 2.4], [8, 2]], 2)
    const F = [[[-3, 8], [-4.6, 12], [-5, 15], [-4.4, 21]], [[5, 9], [4.8, 13], [5, 17], [5.4, 23]], [[14, 9], [15, 13], [15, 17], [15, 23]], [[22.6, 8], [24.8, 12], [25, 16], [24.4, 22]]]
    F.forEach((f, i) => h.finger(f, i ? 5 : 4)); for (const [[u, v]] of F) h.knuckle(u, v - 1); for (const p of [[[1, 11.4], [1, 5]], [[9.6, 11.4], [9, 5]], [[18.4, 11], [17, 5]]]) h.seam(p)
  })
}
// Under the fire: the same bowl, turned up. k: 0 closed round a letter, 1 open and waiting for it
function cups(s, [x, y], k) {
  const h = hand(s, Math.round(x), Math.round(y), false), o = ([a, b], i) => [a + (a - 6) * .1 * i * k, b + .5 * i * k], F = [[[0, -6], [-.6, -13], [0, -19], [1.6, -25]], [[6, -5], [6.8, -13], [7.8, -20], [8, -26.6]], [[12, -6], [14.2, -13], [15.4, -19.6], [14, -26]], [[17.6, -8], [21, -14], [22.4, -19], [20, -25]]]
  solid(s, 1, () => {
    h.finger([[-4, -5], [-9.4, -12], [-10.6, -17], [-7.6, -24]].map(o), 6)
    h.plane([[-4, 1], [-4.6, -3], [-9, -8], [-7, -11], [-3, -8], [2, -7], [9, -7], [15, -9.6], [19.6, -12], [22, -9.6], [20, -5], [14, 0], [6, 2.4]]); h.plane([[-1, 1.4], [6, .4], [13, -2], [19, -6.6], [21.4, -10], [22, -9.6], [20, -5], [14, 0], [6, 2.4]], -1.4)
    F.forEach((f, i) => h.finger(f.map(o), i === 3 ? 4 : 5)); for (const [[u, v]] of F) h.knuckle(u, v + 1)
  }, {floor: Math.round(y) - 12 + s.oy})
}
// A hand in one piece, with a thin light line around it. Between two fingers there's no such line, only the deepest black, as far down as the knuckles. up: also between fingers that lie one over the other
function solid(s, right, draw, {rim = -1.8, floor = 1e9, up = false, hard = false} = {}) {
  const was = s.mask, mine = s.mask = new Uint8Array(s.w * s.h), W = s.w; draw(); s.mask = null
  for (let y = 4; y < s.h - 4; y++) for (let x = 2; x < W - 2; x++) { const k = y * W + x, near = mine[k - 1] || mine[k + 1] || mine[k - W] || mine[k + W]; if (mine[k] || y <= floor && !near) continue
    let l = 0, r = 0; for (let i = 1; i < 8; i++) { l = l || mine[k - i]; r = r || mine[k + i] } const over = up && (mine[k - W] || mine[k - 2 * W]) && (mine[k + W] || mine[k + 2 * W])
    if (over || l && r) { if (over || mine[k + (right ? -1 : 1)] || mine[k - 1] && mine[k + 1] || y > floor) s.put(x, y, M.pelt, 0, 0, -5); else continue } else if (!near) continue; else if (hard && [1, -1, W, -W].some(d => mine[k + d] && s.data[(k + d) * 4] === M.claw)) s.put(x, y, M.dark, 0, 0, 0); else s.put(x, y, M.rim, (mine[k - 1] ? 1 : 0) - (mine[k + 1] ? 1 : 0), (mine[k - W] ? 1 : 0) - (mine[k + W] ? 1 : 0), rim); if (was) was[k] = 1 }
  if (was) for (let i = 0; i < mine.length; i++) if (mine[i]) was[i] = 1
  s.mask = was
}

const fingers = (s, list, w = 3.4) => { for (const p of list) s.group(() => { const n = p.length; s.line(p.slice(0, n - 1), [w, w, w * .85], M.pelt, {lift: .9}); for (const [x, y] of p.slice(1, n - 1)) s.dot(x - .5, y - .5, M.pelt, 2.6); s.line(p.slice(n - 2), [w * .66, .8], M.claw, {lift: 1.6}) }, M.dark, -1) }

// One arm, sleeve and hand, for one moment. d: 1 is the arm on the right of the picture, -1 the other one.
// what: "hold" the edge of the book, "page" a claw over the page, "lid" the cover going over, "rests" flat on the closed book,
// "perch" held out for the bat, "take" and "give" the open hand, "grip" closed around the letter from below.
export function arm({from = [27, -76], elbow, wrist, what = "hold", tap = -1} = {}) {
  const s = new Sheet(150, 150, 30, 135), front = new Sheet(150, 150, 30, 135), at = sleeve(s, from, elbow, wrist, 1, what)
  const F = (...p) => p.map(([u, w]) => at(u, w))
  if (what === "hold") {                                     // the book lies in his hand: the thumb with its claw on the page, the fingers come round the cover from below
    const H = p => p.map(([x, y]) => [wrist[0] + x, wrist[1] + y])
    s.group(() => { fingers(s, [H([[1, 8], [-4, 13.6], [-9, 14.4], [-11.6, 11.6]]), H([[-2, 8], [-8, 12.6], [-14, 13.8], [-17, 10.6]]), H([[-4, 7], [-12, 11], [-19, 12.6], [-22, 9.4]])], 3) }, M.rim, -1.6)
    s.group(() => { s.poly(H([[4, -3], [-3, -4], [-8, -1], [-8.6, 4], [-6, 8.6], [-1, 11], [4, 8], [6, 2]]), M.pelt, {flat: true, lift: 0}); s.poly(H([[2, -1], [-4, -2], [-6.4, 2], [-4, 6], [0, 3]]), M.pelt, {flat: true, lift: 1.6}); fingers(s, [H([[-4, 0], [-9, -3], [-13.6, -4.4], [-18.6, -3.4]])], 3.4) }, M.rim, -1.6)
  }
  if (what === "under" || what === "grasp") { carries(front, what === "grasp", wrist); s.front = front }          // the book in one hand: the whole hand stands before it, see below
  if (what === "lie") {                                      // on the arm of his chair, the claws hang over its edge. tap: the finger that is up just now
    const H = p => p.map(([x, y]) => [wrist[0] + x, wrist[1] + y]), up = i => (i === tap ? 3 : 0)
    s.group(() => { fingers(s, [[[-5, 3], [-6, 8], [-6.4, 12], [-5.4, 16.4]], [[-1, 4], [-1.4, 10], [-1.6, 14], [-.8, 19]], [[3, 4], [3.6, 10], [3.8, 14], [4.4, 18]], [[6.4, 2], [8.4, 7], [9, 10], [9.4, 14]]].map((p, i) => H(p.map(([x, y], k) => [x + (k > 1 && up(i) ? .6 : 0), y - up(i) * k * .5]))), 3); s.poly(H([[-6, -3], [4, -4.4], [8, -1], [8, 4], [3, 6], [-5, 5], [-7.4, 1]]), M.pelt, {flat: true, lift: 0}); s.poly(H([[-3, -2], [3, -3], [6, 0], [2, 3], [-3, 2]]), M.pelt, {flat: true, lift: 1.6}) }, M.rim, -1.6)
  }
  if (what === "page") s.group(() => { s.poly(F([3, -5], [8, -5.6], [12, -3], [12, 3], [8, 5], [3, 5]), M.pelt, {puff: 4}); fingers(s, [F([10, -3], [17, -5], [22, -4], [27, -1]), F([10, 0], [15, 0], [17, 3], [16, 6]), F([10, 3], [14, 4], [15, 7], [13, 9])]) }, M.rim, -1.6)
  if (what === "pinch") pinches(s, wrist)
  if (what === "rests") rests(s, wrist)
  if (what === "perch") s.group(() => { s.poly(F([3, -5], [8, -6], [12.6, -4], [13, 3], [9, 5.6], [3, 5]), M.pelt, {puff: 4}); fingers(s, [F([9, 4.4], [12, 9], [13, 13], [11.6, 17.6]), F([12, 2.4], [18.4, 4.4], [22.4, 8], [23, 12.6]), F([12.6, -1], [20, -1], [25, 1.6], [27.4, 6]), F([11.6, -4.4], [18, -6.8], [23.6, -6.2], [27.6, -2.6])], 3.4) })
  if (what === "grip" || what === "take") { cups(front, wrist, what === "take" ? 1 : 0); s.front = front }
  s.more = {wrist, hand: at(10, 0), up: at(0, 0)}; return s
}
