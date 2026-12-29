// Naberius in his real shape, large: three dog heads, a nobleman's coat, a crow's feet, after
// the engraving of 1863 and src/hound.h. Drawn as shapes, so every block has a side the light can hit.
// 0,0 is the ground between his feet, up is minus.
import {MAT as M, Sheet, grain, soft, cloud, smooth} from "/paint.js"

const flip = p => p.map(([x, y]) => [-x, y])
const fur = (k = 1.1, sx = .55, sy = .2) => (x, y) => k * soft(x * sx + 40, y * sy + 9) + k * .5 * soft(x * 1.3 + 7, y * .5)
const cloth = (k, f) => (x, y) => k * Math.sin(f(x, y))
// A jagged edge, as fur has: teeth hang from the line between two points.
const ragged = (a, b, n, deep, lean = 0, seed = 1) => { const out = []; for (let i = 0; i < n; i++) { const t = i / n, u = (i + .55) / n, d = deep * (.6 + .7 * grain(i, seed)); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [a[0] + (b[0] - a[0]) * u + lean, a[1] + (b[1] - a[1]) * u + d]) } out.push(b); return out }

// The head in the middle. look: -1 to 1, jaw: 0 to 1, tip: degrees
export function middle({look = 0, jaw = 0, tip = 0} = {}) {
  const s = new Sheet(60, 84, 30, 72), L = Math.round(look * 2); s.turn(0, 0, tip)
  const j = jaw * 5
  s.group(() => {                                        // ears first: tall, straight outside, slanting inside, as the bat's
    for (const f of [p => p, flip]) {
      s.poly(f([[-19, -36], [-20, -62], [-17, -64], [-14, -61], [-12, -56], [-9, -51], [-6, -45], [-3, -40]]), M.fur, {puff: 3, bump: fur(.8)})
      s.poly(f([[-16, -40], [-17, -57], [-14, -56], [-11, -50], [-8, -43]]), M.ear, {puff: 3, tone: (x, y) => y > -46 ? -1 : 0})
    }
    s.poly([[-19, -38], [-15, -43], [-6, -45], [6, -45], [15, -43], [19, -38], [21, -28], [22, -20], [25, -13], [20, -13], [22, -6], [16, -8], [16, -2], [10, -5], [-10, -5], [-16, -2], [-16, -8], [-22, -6], [-20, -13], [-25, -13], [-22, -20], [-21, -28]], M.fur, {puff: 9, bump: fur(1.5)})
    for (const f of [p => p, flip]) s.poly(f([[-19, -26], [-15, -30], [-13, -20], [-16, -10], [-19, -13], [-21, -18]]), M.mane, {puff: 3, bump: fur(1.6, .9, .25)})      // lighter at the cheeks
  })
  s.group(() => {                                        // brow and the long nose
    s.poly([[-5 + L, -40], [5 + L, -40], [6 + L, -30], [8 + L, -22], [9 + L, -13], [6 + L, -7], [-6 + L, -7], [-9 + L, -13], [-8 + L, -22], [-6 + L, -30]], M.fur, {puff: 6, lift: .35, bump: fur(.7)})
    if (jaw > .05) { s.poly([[-7 + L, -10], [7 + L, -10], [5 + L, -3 + j], [-5 + L, -3 + j]], M.throat, {flat: true, lift: -.6}); s.poly([[-6 + L, -4 + j], [6 + L, -4 + j], [4 + L, 0 + j], [-4 + L, 0 + j]], M.snout, {puff: 2}); for (const x of [-5, 4]) s.dot(x + L, -7 + j, M.bone, 1, 1, 3) }
    else s.poly([[-6 + L, -9], [6 + L, -9], [4 + L, -2], [-4 + L, -2]], M.snout, {puff: 2, lift: -.8})
    s.poly([[-7 + L, -23], [7 + L, -23], [10 + L, -16], [9 + L, -9], [4 + L, -7], [-4 + L, -7], [-9 + L, -9], [-10 + L, -16]], M.snout, {puff: 5, lift: .2})
    s.poly([[-5 + L, -23], [5 + L, -23], [4 + L, -18], [1.5 + L, -16], [-1.5 + L, -16], [-4 + L, -18]], M.nose, {puff: 2}); s.dot(-3 + L, -22, M.white, -1.5, 2, 1)
    s.line([[L, -16], [L, -10]], 1, M.nose)
    for (const x of [-7, 5]) { s.dot(x + L, -9, M.bone, 1.2, 2, 3); s.dot(x + L + (x < 0 ? 0 : 1), -6, M.bone, .6, 1, 2) }
    for (const [x, y] of [[-6, -13], [-4, -11], [5, -13], [3, -11]]) s.dot(x + L, y, M.nose)
  }, M.dark)
  for (const d of [-1, 1]) {                             // slanted eyes under a heavy brow
    const x = d * 12 + L * .6
    s.line([[x + d * 5, -34], [x - d * 5, -29]], 2.4, M.fur, {lift: .5})
    s.poly([[x + d * 4.4, -32], [x - d * 3.4, -27.6], [x - d * 3, -24.6], [x + d * 1, -24.6], [x + d * 4, -27.5]], M.eye, {flat: true, lift: 1})
    s.dot(Math.round(x + L * .5) - (d < 0 ? 1 : 0), -29, M.eye, 3.4, 1, 3)
  }
  return s.straight()
}

// An outer head, looking left. jaw 0 to 1, tip in degrees around the neck
export function side({jaw = 0, tip = 0, look = 0} = {}) {
  const s = new Sheet(76, 76, 54, 50); s.turn(8, 8, tip)
  s.group(() => {                                        // the neck, with the mane hanging from it
    s.poly([[2, -8], [14, -14], [19, 0], [19, 22], [6, 24], [3, 16], [-1, 13], [1, 7], [-3, 4]], M.fur, {puff: 7, bump: fur(1.8, .3, .6)})
    s.poly([[2, 8], [10, 4], [15, 12], [14, 22], [8, 20], [6, 15], [3, 15]], M.mane, {puff: 4, bump: fur(2, .5, .5)})
  })
  const a = -jaw * 24, hinge = [1, 8], t = p => p.map(([x, y]) => { const r = a * Math.PI / 180, X = x - hinge[0], Y = y - hinge[1]; return [hinge[0] + X * Math.cos(r) - Y * Math.sin(r), hinge[1] + X * Math.sin(r) + Y * Math.cos(r)] })
  if (jaw > .05) s.poly([[-26, 5], [2, 6], ...t([[2, 10], [-22, 9]])], M.throat, {flat: true, lift: -.4})
  s.group(() => {
    s.poly(t([[-25, 8], [-14, 8], [0, 7], [6, 9], [0, 14], [-10, 13.5], [-20, 13], [-25, 11]]), M.snout, {puff: 3, lift: -.5})
    for (const x of [-23, -16, -11]) { const [q] = t([[x, 6.5]]); s.dot(q[0], q[1], M.bone, .8, 1, 2) }
  })
  s.group(() => {
    s.poly([[3, -10], [1, -34], [4, -36], [7, -33], [10, -26], [14, -20], [17, -10], [14, -3]], M.fur, {puff: 3, bump: fur(.8)})      // the ear
    s.poly([[6, -12], [4, -29], [7, -27], [10, -21], [13, -12]], M.ear, {puff: 3, tone: (x, y) => y > -17 ? -1 : 0})
    s.poly([[15, -12], [4, -15], [-3, -13], [-8, -8], [-14, -5], [-24, -4], [-29, -3], [-31, 0], [-30, 5], [-25, 7], [-14, 7], [-4, 9], [2, 13], [6, 9], [9, 14], [12, 7], [17, 9], [17, -2]], M.fur, {puff: 8, bump: fur(1.2, .25, .6)})
    s.poly([[-9, -4], [-24, -3.6], [-30, -2], [-30, 5], [-25, 7], [-12, 7], [-7, 3]], M.snout, {puff: 5, lift: .1})
    s.poly([[-31, -3], [-26, -4], [-25, 0], [-28, 2.4], [-31, 1]], M.nose, {puff: 2}); s.dot(-29, -3, M.white, -1.5, 2, 1)
    s.line([[-29, 6], [-14, 6], [-5, 8]], 1, M.nose)
    for (const [x, h] of [[-27, 4], [-23, 2], [-19, 2], [-14, 3], [-10, 2]]) s.dot(x, 6, M.bone, 1, h > 3 ? 2 : 1, h)
    s.line([[-11, -8], [-1, -10]], 2, M.fur, {lift: .5})
    s.poly([[-9.5, -6], [-1, -8.6], [-1.5, -4], [-5, -2.6]], M.eye, {flat: true, lift: 1}); s.dot(-5 + look, -6, M.eye, 3.4, 1, 3)
    s.poly([[4, -2], [11, -5], [15, 3], [10, 6], [7, 4], [4, 6]], M.mane, {puff: 3, bump: fur(1.4, .4, .5)})
  })
  return s.straight()
}

// Coat, waistcoat, lace, legs and feet. sway moves the tails of the coat.
export function trunk({sway = 0, breath = 0} = {}) {
  const s = new Sheet(110, 118, 55, 112), B = -breath, w = (x, y) => [x + sway * Math.max(0, (y + 60) / 40) * 3, y]
  const T = p => p.map(([x, y]) => w(x, y))
  // legs of a crow
  for (const [x, d, f] of [[-13, -1, -2], [12, 1, 1]]) {
    s.group(() => {
      s.poly([[x - 7, -46], [x + 7, -46], [x + 5, -30], [x + 1, -22], [x - 2, -22], [x - 6, -31]], M.fur, {puff: 5, bump: fur(1.6, .8, .2)})
      s.line([[x, -26], [x + d, -15], [x, f - 4]], [4, 3.4, 4], M.claw, {tone: (a, b) => (b % 3 === 0 ? -1 : 0)})
    })
    s.group(() => {
      for (const [a, b, m] of [[-13, 3, -8], [-5, 5, -3], [5, 5, 3], [12, 2, 7]]) { s.line([[x, f - 5], [x + m, f - 3], [x + a, f + b - 2]], [4, 3.6, 2.4], M.claw, {tone: (p, q) => ((p + q) % 4 === 0 ? -.8 : 0)}); s.line([[x + a, f + b - 2], [x + a + Math.sign(a) * 2.6, f + b + 1]], [2.4, 1], M.nose, {lift: 1.6}) }
      s.poly([[x - 4, f - 8], [x + 4, f - 8], [x + 4, f - 2], [x - 4, f - 2]], M.claw, {puff: 3})
    })
  }
  // the inside of the coat, seen between the tails
  s.poly(T([[-16, -70], [16, -70], [24, -30], [12, -26], [0, -34], [-12, -26], [-25, -30]]), M.lining, {puff: 6, bump: cloth(1.4, (x, y) => x * .8), lift: -.7})
  // waistcoat and lace
  s.group(() => {
    s.poly([[-11, -102 + B], [11, -102 + B], [10, -60], [6, -50], [0, -46], [-6, -50], [-10, -60]], M.fur, {puff: 6, lift: -.2})
    for (let y = -84; y < -52; y += 7) { s.dot(-1, y, M.gold, .8, 2, 2) }
    for (const x of [-7, 6]) s.line([[x, -84], [x * .9, -56]], 1, M.gold, {lift: -1.4})
    s.poly([[-7, -103 + B], [7, -103 + B], [9, -96 + B], [6, -93 + B], [7, -87 + B], [3, -83 + B], [0, -78 + B], [-3, -83 + B], [-7, -87 + B], [-6, -93 + B], [-9, -96 + B]], M.lace, {puff: 4, bump: (x, y) => 1.5 * Math.sin(x * 1.5 + y * .4)})
  }, 0)
  // the two halves of the coat
  for (const d of [-1, 1]) {
    const f = d < 0 ? p => p : flip, o = d < 0 ? 0 : 1.7
    const hem = ragged([-34, -23], [-8, -20], 6, 4.5, 0, 3 + d)
    s.group(() => {
      s.poly(T(f([[-9, -101 + B], [-20, -99 + B], [-29, -93 + B], [-31, -84 + B], [-26, -76], [-20, -64], [-21, -52], [-27, -38], ...hem, [-7, -40], [-9, -58], [-13, -74], [-11, -90 + B]])), M.coat, {puff: 9, bump: (x, y) => { const k = Math.max(0, Math.min(1, (y + 66) / 34)); return 2.6 * k * Math.sin((x - (y + 60) * .22 * d) * .62 + o) + .5 * soft(x * .5, y * .5) }})
      // the lapel, turned back, and the braid along the edge
      s.poly(T(f([[-8, -102 + B], [-15, -100 + B], [-21, -88 + B], [-17, -84 + B], [-18, -78], [-12, -66], [-10, -80], [-10, -92 + B]])), M.lining, {puff: 3, lift: .5, tilt: [d * .2, -.1]})
      const edge = T(f([[-8, -102 + B], [-10, -92 + B], [-10, -80], [-11, -66], [-9, -56], [-7, -40], [-9, -21]]))
      s.line(edge, 2.2, M.gold, {tone: (x, y) => (y % 4 === 0 ? -1.2 : 0)})
      s.line(T(f([[-9, -21], [-20, -19.5], [-33, -23]])), 1, M.gold, {lift: -.6})
      // the trim is a circuit: it ends in the same small rings as the lines of the seals
      const path = [[-14, -38], [-14, -46], [-18, -50], [-18, -58]], twig = [[-18, -34], [-23, -39], [-23, -45]], low = [[-13, -28], [-20, -28], [-25, -33]]
      for (const p of [path, twig, low]) { s.line(T(f(p)), 1, M.gold, {lift: -.3}); const q = T(f([p[p.length - 1]]))[0]; for (const [a, b] of [[0, -2], [-1, -1], [1, -1], [0, 0]]) s.dot(Math.round(q[0]) + a - (d > 0 ? 1 : 0), Math.round(q[1]) + b, a || b === -2 || b === 0 ? M.gold : M.coat, .6) }
    })
  }
  // a short cape over the shoulders, torn at the edge, held by a chain
  s.group(() => {
    for (const f of [p => p, flip]) {
      const e = ragged([-33, -82 + B], [-12, -80 + B], 4, 5, -1, 11)
      s.poly(f([[-6, -106 + B], [-16, -106 + B], [-27, -100 + B], [-34, -90 + B], ...e, [-12, -90 + B], [-9, -98 + B]]), M.coat, {puff: 7, lift: .25, bump: (x, y) => 1.6 * Math.sin(Math.abs(x) * .75 + y * .22)})
      s.line(f([[-34, -90 + B], [-33, -83 + B]]), 1, M.gold, {lift: -.6})
    }
  })
  s.line([[-12, -92 + B], [-6, -88 + B], [0, -87 + B], [6, -88 + B], [12, -92 + B]], 1.4, M.gold, {tone: x => (x % 2 ? .5 : -.8)})
  for (const x of [-13, 12]) s.poly([[x - 2.6, -95 + B], [x + 3, -95 + B], [x + 3, -90 + B], [x - 2.6, -90 + B]], M.gold, {puff: 2, lift: .6})
  return s
}

// His hand: black fingers with talons, coming out of lace and a cuff with braid.
function sleeve(s, from, elbow, wrist, d) {
  s.group(() => {
    s.line([from, elbow, wrist], [16, 13, 11], M.coat, {tone: (x, y) => 1.1 * Math.sin((x + y) * .55)})
  })
  const v = [wrist[0] - elbow[0], wrist[1] - elbow[1]], l = Math.hypot(...v), a = [v[0] / l, v[1] / l], n = [-a[1], a[0]], at = (u, w) => [wrist[0] + a[0] * u + n[0] * w, wrist[1] + a[1] * u + n[1] * w]
  s.group(() => {                                        // the lace first, then the cuff turned back over it
    s.poly([at(0, -7), at(5, -8), at(4, -5), at(7, -4), at(5, -1), at(7.5, 1), at(5, 3), at(6, 6), at(3, 6), at(0, 7)], M.lace, {puff: 3, bump: (x, y) => 1.4 * Math.sin((x * n[0] + y * n[1]) * 1.7)})
    s.poly([at(-9, -8.5), at(1, -8), at(1.5, 8), at(-9, 9)], M.coat, {puff: 5, lift: .4})
    s.line([at(1, -8), at(1.5, 8)], 2, M.gold); s.line([at(-8.5, -8.5), at(-8.5, 8.5)], 1, M.gold, {lift: -.8})
    for (const w of [-4.5, 0, 4.5]) s.dot(...at(-4, w), M.gold, .8, 2, 2)
  })
  return at
}

// The arm that carries the staff. The staff stands in the hand: the thumb and the palm behind it, the fingers around it.
export function staffArm() {
  const s = new Sheet(110, 212, 90, 200), X = -52
  const shaft = () => {
    s.group(() => {
      s.line([[X, 8], [X, -150]], 3.6, M.wood, {tone: (x, y) => (soft(x * .7, y * .16) > .62 ? -.8 : 0) + (x === X - 2 ? .5 : 0)})
      for (const y of [4, -30, -96, -140]) { s.poly([[X - 3, y - 3], [X + 3, y - 3], [X + 3, y + 1], [X - 3, y + 1]], M.gold, {puff: 2}) }
      s.poly([[X - 3, 5], [X + 3, 5], [X, 12]], M.iron, {puff: 2, lift: 1})
    })
  }
  const palm = [X + 1, -73]
  s.group(() => { s.poly([[palm[0] - 6, -79], [palm[0] + 7, -80], [palm[0] + 9, -72], [palm[0] + 6, -66], [palm[0] - 5, -67]], M.fur, {puff: 4}) })
  shaft()
  const at = sleeve(s, [-24, -90], [-36, -62], [-46, -70], -1)
  s.group(() => { for (let i = 0; i < 4; i++) { const y = -80 + i * 4.2; s.line([[X + 6, y + 1], [X - 1, y - .5], [X - 5.4, y + 1.4]], [4, 4, 3], M.fur, {lift: .5}); s.line([[X - 5, y + 1.5], [X - 4, y + 4]], [2.2, 1], M.claw, {lift: 1}) } }, M.rim)
  return s
}

// The arm he raises. up: 0 hangs at his side, 1 holds the hand high, palm upwards.
export function handArm({up = 1, close = 0} = {}) {
  const s = new Sheet(110, 130, 6, 122), e = up * up * (3 - 2 * up)
  const mix = (a, b) => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e], swing = 6 * Math.sin(e * Math.PI)
  const from = [25, -90], elbow = mix([36, -66], [45, -72]), wrist = mix([37, -46], [58, -86]); elbow[0] += swing * .6; wrist[0] += swing * 1.6
  const at = sleeve(s, from, elbow, wrist, 1); s.wrist = wrist
  s.at = at; s.up = e
  return s
}
// Palm and fingers are two pictures: the file lies between them.
export function hand({close = 1} = {}) {
  const back = new Sheet(44, 40, 20, 26), front = new Sheet(44, 40, 20, 26)
  back.group(() => {
    back.poly([[-6, 6], [6, 6], [10, -1], [9, -6], [2, -7], [-7, -6], [-9, 0]], M.fur, {puff: 5, bump: fur(.8)})
    for (const [x, y, u, v] of [[-7, -4, -11, -12], [8, -4, 13, -11]]) { back.line([[x, y], [u, v]], [4.4, 3.4], M.fur); back.line([[u, v], [u + (u < 0 ? 2 : -2.4), v - 6]], [3, 1], M.claw, {lift: 1}) }
  })
  front.group(() => { for (const [i, x] of [-7, -2, 3.4, 8.6].entries()) {
    const lean = (x - 1) * .22, k = close, y = [1, -1, -1, 1][i]
    front.line([[x, 5], [x + lean, y - 4 * k], [x + lean * 1.6, y - 9 * k]], [4.6, 4.2, 3.4], M.fur, {lift: .4})
    front.line([[x + lean * 1.6, y - 9 * k], [x + lean * 1.2 - .4, y - 15 * k]], [2.8, 1], M.claw, {lift: 1.4})
  } })
  return {back, front}
}

// The head of his staff: a ring with Seere's sign, a crescent on it, after the staffs on the last plate of the same book.
export function staffHead(marks) {
  const s = new Sheet(56, 72, 28, 60), R = 15
  s.group(() => {
    s.poly(smooth([[-13, -45], [-14.5, -36], [-9, -29], [0, -26.5], [9, -29], [14.5, -36], [13, -45], [10.5, -37], [6, -33], [0, -31.5], [-6, -33], [-10.5, -37]], 4), M.gold, {puff: 2.5})
    const ring = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 2 * Math.PI; ring.push([R * Math.cos(a), -11 + R * Math.sin(a)]) }
    s.line(ring, 3.4, M.gold, {tone: (x, y) => ((x * 3 + y) % 7 === 0 ? -1 : 0)})
    s.poly([[-3, 4], [3, 4], [4, 9], [-4, 9]], M.gold, {puff: 2})
  })
  for (const q of marks) s.line(q.map(([x, y]) => [x * 17.4, -11 + y * 17.4]), 1, M.iron, {lift: 2.2})
  return s
}
