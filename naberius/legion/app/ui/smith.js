// His gun: a revolver that breaks open at the top, as the old ones of Smith & Wesson do. Barrel, drum and the strap over it tip down as one piece round the hinge at the lower front; the grip, the hammer and the guard stay in his hand.
// Learned from photographs and patents of the No 3 (hinge, latch, star, the hump behind the hammer) and of a gun that fires its lowest chamber (the hammer turns low, only its spur stands on top).
import {MAT as M, Sheet, smooth, grain} from "./paint.js"
const R = Math.PI / 180
// The same few tones as he has: black, three of steel and one hard light, three of bone, his red, and his gold in three places: the ring, the band at the muzzle, the butt
//   K black, G steel from dark to light, L the hard light, C bone, B blood, A gold, NO air
const TONES = {K: "09070b", G0: "1f1b26", G1: "4c4459", G2: "857a97", G3: "b3a5bd", L: "d3c9dc", C0: "6e5a5c", C1: "b09c92", C2: "e2d5bc", C3: "f2e8d2", B0: "4f0d1c", B1: "9a0f1e", B2: "e0243c", A0: "523818", A1: "85602f", A2: "b08638", A3: "d9ae4f", A4: "f0cb6c", P0: "3a2b2c", P1: "6b5648", NO: "000000"}
//   bright as nickel, and nearly black
const STEEL = {one: {G0: "3b3446", G1: "6a6180", G2: "a194ad", G3: "cbbfd3", L: "e3dbe9"}, three: {G0: "15121a", G1: "2d2736", G2: "4c4459", G3: "857a97", L: "a999b2"}}
const KEYS = Object.keys(TONES), rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), BASE = 200, NO = BASE + KEYS.indexOf("NO"), A = KEYS.indexOf("A0")
const INK = {...Object.fromEntries(KEYS.map((k, i) => [k, [BASE + i, 0]])), E0: [M.ember, -2.6], E1: [M.ember, 0], E2: [M.ember, 2.4], E3: [M.ember, 4.6]}
// A pen that knows one place the gun turns about
const pen = (s, [cx, cy], deg) => {
  const c = Math.cos(deg * R), n = Math.sin(deg * R), at = ([x, y]) => [cx + (x - cx) * c - (y - cy) * n, cy + (x - cx) * n + (y - cy) * c]
  return {at, s, deg,
    p(what, q, sm = 0) { const [m, lift] = INK[what]; s.poly((sm ? smooth(q, sm) : q).map(at), m, {flat: true, lift}) },
    r(what, x0, y0, x1, y1) { this.p(what, [[x0 - .5, y0 - .5], [x1 + .5, y0 - .5], [x1 + .5, y1 + .5], [x0 - .5, y1 + .5]]) },
    o(what, x, y, rx, ry = rx) { this.p(what, Array.from({length: 28}, (_, i) => [x + rx * Math.cos(i / 14 * Math.PI), y + ry * Math.sin(i / 14 * Math.PI)])) },
    l(what, q, w = 1, end = w, sm = 0) { const [m, lift] = INK[what], v = (sm ? smooth(q, sm, false) : q).map(at).map(([a, b]) => [a + .5, b + .5]); s.line(v, v.map((_, i) => w + (end - w) * i / Math.max(1, v.length - 1)), m, {lift}) }
  }
}
// The numbers become colours; what was cut out is air again. Along the upper edge of the steel lies his light, broken here and there, and round all of it one black line
const done = (s, which) => {
  const {w, h, data: d} = s, RGB = KEYS.map(k => rgb(STEEL[which]?.[k] || TONES[k])), full = i => d[i * 4 + 3] > 0 && d[i * 4] !== NO, put = (i, k) => { d[i * 4] = BASE + KEYS.indexOf(k); d[i * 4 + 1] = d[i * 4 + 2] = 128; d[i * 4 + 3] = 128 }, up = [], round = []
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (full(i)) { const m = d[i * 4] - BASE; const over = d[(i - w) * 4 + 3] ? 1 : 0, below = d[(i + w) * 4] - BASE; if (!full(i - w) && m >= over && m < 5 && !(below >= A && below < A + 5) && grain(x - s.ox + 100 >> 1, 3) < .86) up.push(i) } else if (!d[i * 4 + 3] && (full(i - 1) || full(i + 1) || full(i - w) || full(i + w))) round.push(i) }
  for (const i of up) put(i, "G3"); for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] && d[i * 4] === NO) d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = d[i * 4 + 3] = 0; for (const i of round) put(i, "K")
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] && d[i] >= BASE && d[i] < BASE + KEYS.length) { const c = RGB[d[i] - BASE]; d[i] = M.picture; d[i + 1] = c[0]; d[i + 2] = c[1]; d[i + 3] = Math.max(1, c[2]) }
  return s.straight()
}
// Seals out of the Lesser Key, as few strokes as they still are themselves with. In dots, from their middle
const loop4 = (x, y) => [[x, y - 1], [x - 1, y], [x, y + 1], [x + 1, y], [x, y - 1]]
const SIGNS = {
  seere: [[[-10, 6], [-5, 5], [-2, 1], [-1, -4], [3, -8]], [[-2, 1], [3, 1], [6, -2], [4, -5]], [[-2, -1], [-6, -4], [-8, -2]], [[-5, 5], [0, 5], [4, 7], [8, 5]]],          // one of his wings, without its ring: thorns that grow out of each other
  buer: [[[-4, -5], [-1, -5], [1, -3], [1, -1], [-1, 1], [-4, 1], [-5, -1], [-5, -3], [-4, -5]], [[1, -2], [4, -2], [6, -4], [5, -6], [4, -5]], [[-2, 1], [-1, 5], [2, 6]], [[-2, -2], [-3, -2]]],          // his wheel and the hook on its arm
  whip: [[[-10, 5], [-6, 6], [-3, 3], [-4, -1], [-2, -5], [2, -6], [4, -3], [2, -1]], [[0, 3], [4, 2], [8, -1]], [[4, 2], [5, 6], [8, 7]]]          // Beleth's: it comes when he's called with it, and it's angry
}
//   cut into the steel with a graver: a dark line with a light lower edge, open at its ends, over the edge of the plate it's on. lit 2, when he means it: fire runs through all of it
const seal = (p, name, x, y, lit) => { for (const [d, t] of [[1, "G3"], [0, lit > 1 ? "E1" : "K"]]) for (const l of p.deg ? SIGNS[name].slice(0, 2) : SIGNS[name]) p.l(t, l.map(([a, b]) => [x + a, y + b + d]), 1) }
const cutline = (p, q, sm = 4) => { for (const [t, d] of [["G3", 1], ["K", 0]]) p.l(t, q.map(([a, b]) => [a, b + d]), 1, 1, sm) }
// ---- gold: the cap of the butt, the band at the mouth of the barrel, the ring that is the hinge, with the stone in it. The stone has a slit like an eye: it's alive
const butt = (p, x0, x1, y) => { p.r("K", x0 - 1, y - 1, x1 + 1, y + 4); p.r("A1", x0, y, x1, y + 3); p.r("A2", x0, y, x1, y + 1); p.r("A3", x0 + 1, y, x1 - 2, y); p.r("A0", x0, y + 3, x1, y + 3); p.r("A4", x0 + 3, y, x0 + 4, y) }
const band = (f, x0, x1, y0, y1) => { const h = y1 - y0; f.r("K", x0 - 1, y0 - 1, x1 + 1, y1 + 1); f.r("A1", x0, y0, x1, y1); f.r("A2", x0, y0, x1, y0 + (h * .5 | 0)); f.r("A3", x0, y0 + 1, x1, y0 + 2); f.r("A4", x0 + 1, y0 + 2, x1 - 1, y0 + 2); f.r("A0", x0, y1 - 1, x1, y1); f.r("K", x0 + 3, y0, x0 + 3, y1) }
const hoop = (p, x, y, r) => { p.o("K", x, y, r + 1.2); p.o("A1", x, y, r); p.o("A0", x + .8, y + 1, r - .4); p.o("A2", x - .3, y - .4, r - .8); p.l("A3", [[x - r + 1, y], [x - r + 2, y - 3], [x - 3, y - r + 2], [x + 1, y - r + 1]], 1, 1, 3); p.r("A4", x - 4, y - 3, x - 4, y - 3) }
const stone = (p, x, y, r, lit) => { p.o("K", x, y, r + 1); p.o(lit ? "E0" : "B0", x, y, r); p.o(lit ? "E1" : "B1", x - .4, y - .4, r - 1); if (r > 3) p.r("K", x, y - r + 1, x, y + r - 1); p.r(lit ? "E3" : "B2", x - 2, y - 1, x - 2, y - (r > 3 ? 2 : 1)) }
const ring = (p, [x, y], lit) => { hoop(p, x, y, 6.4); stone(p, x, y, 3.6, lit) }
const open_ring = (p, [x, y], lit) => { hoop(p, x, y, 7.4); p.o("K", x, y, 5); p.o("NO", x, y, 4); stone(p, x, y + 6, 2.6, lit) }
// ---- the grip of the No 3, with the hump behind the hammer and the butt cut off flat: bone and wound three times, or black and wound close
const HUMP = [[31, 1], [36, 1], [41, 5], [45, 12], [48, 21], [49, 30], [48.5, 35.4], [36.5, 35.4], [37, 28], [34.5, 20], [30, 13], [26, 10]]
const bone = p => {
  p.p("G1", HUMP, 5); const O = [[36, 5], [39, 6], [43, 13], [46, 22], [47, 31.5], [38.4, 31.5], [38.8, 27], [36.4, 19], [32.4, 12.6]]; p.p("K", O.map(([x, y]) => [x + .4, y - .8]), 4); p.p("C1", O, 4); p.p("C2", [[36.6, 5.4], [39, 7], [42.6, 14], [45.4, 23], [46, 31], [42.6, 31], [41.4, 22], [37.6, 13]], 4); p.p("C0", [[33, 12], [36.4, 19], [38.8, 27], [38.4, 31.5], [40, 31.5], [40.2, 26], [38, 18], [34.6, 11.4]], 3)
}
const wound = (p, list) => { for (const [x0, y0, x1, y1] of list) { p.l("K", [[x0, y0 + 1], [x1, y1 + 1]], 1); p.l("B1", [[x0, y0], [x1, y1]], 1.2); p.l("B2", [[x0 + 5, y0 - 1.8], [x1 - 2, y1 + .6]], 1) } }
const pale = p => { bone(p); for (const [a, b, c, d] of [[33.6, 14, 44, 10.4], [34.6, 16.4, 45, 12.8], [36.6, 22.6, 47, 19], [37.4, 25, 47.6, 21.4]]) { p.l("K", [[a, b + 1], [c, d + 1]], 1); p.l("B0", [[a, b], [c, d]], 1) } butt(p, 36, 49, 32) }
const plate = p => { bone(p); p.o("K", 39, 9.4, 2.4); p.o("A2", 39, 9.4, 1.5); p.r("A4", 38, 9, 38, 9); butt(p, 36, 49, 32) }
const dark = p => { p.p("G1", HUMP.map(([x, y], i) => [x + (i > 3 && i < 7 ? 1.4 : 0) - (i > 6 ? 1.4 : 0), y]), 5); p.p("G0", [[33, 7], [37.6, 6], [42, 12], [45.6, 21], [47, 30.5], [37.6, 30.5], [37.4, 27], [35, 19], [31, 12.4]], 4); wound(p, [[32, 12.6, 42, 8.6], [34, 17, 44.4, 13], [35.8, 21.6, 46.2, 17.6], [37, 26.2, 47.4, 22.2], [37.6, 30.4, 48, 26.6]]); butt(p, 35, 50, 32) }
// ---- the hammer: a talon of bone, or the bat's skull, its ears the spur and its fangs what strikes
const talon = h => { h.p("K", [[20, -5], [21, -11], [25, -10], [28.6, -12.6], [31.4, -17], [35, -18], [33, -11], [29, -5], [29, 4], [21, 4]]); h.p("C1", [[21, -5], [22, -10], [25.6, -9], [29, -11.4], [33, -16.6], [32, -11.4], [28, -5.4], [28, 3], [22, 3]]); h.p("C2", [[22, -9.6], [26, -8.4], [29.6, -10.8], [33, -16.4], [30.4, -8.6], [27, -5.6]]) }
const skull = (h, lit) => {
  h.p("K", [[20.6, 4], [24, -9], [17.6, -10], [17.4, -15.6], [21.4, -19.6], [25.4, -21], [29, -26], [31, -33.6], [34.6, -28], [42.4, -31.6], [41, -23], [40, -15.6], [36, -11], [32.6, -10], [31, 4]])
  h.p("G1", [[22, 3], [25.4, -10], [31.4, -10], [29.8, 3]]); h.p("G2", [[24.4, -8], [25.6, -10], [28, -10], [25.6, 0]]); h.p("G1", [[29.6, -25], [31.4, -31], [33.6, -27]]); h.p("G2", [[30.4, -25], [31.4, -30], [32, -26.4]]); h.p("G1", [[35, -26.6], [41, -30], [39.4, -22]]); h.p("G2", [[36, -26.6], [40.6, -29.4], [38, -25]])
  h.p("C1", [[18.6, -11.4], [18.6, -15], [22, -18.4], [26, -19.6], [30, -25], [35, -26], [38.6, -22.6], [38.8, -16.4], [35.4, -12], [32, -11], [31, -13.4], [26, -13.4], [24, -11.4]]); h.p("C2", [[18.6, -13.4], [22, -18.4], [26, -19.6], [30, -25], [35, -26], [37, -23], [36, -19], [32.6, -16], [25, -15], [21, -13]])
  h.p("K", [[24.6, -16.6], [27, -19.6], [32.4, -21.6], [32.6, -17.6], [29.6, -15.4]]); h.p(lit ? "E1" : "NO", [[26, -17], [28, -18.8], [31.4, -20], [31.4, -17.8], [29.2, -16.4]]); if (lit) h.r("E3", 29, -18, 30, -18); h.l("C3", [[25.6, -20], [29, -23], [33, -23.4]], 1.4); h.p("K", [[19.6, -15.6], [21.6, -17], [21.6, -14.8]])
  h.p("C3", [[19, -12], [22.4, -12], [20, -4.6]]); h.p("C2", [[24, -12], [26, -12], [24.8, -8.4]]); h.l("C0", [[33, -13], [36, -15], [37.4, -19]], 1)
}
// ---- what stays in his hand: the lower strap, the shield behind the drum, the frame, the hammer and the guard. low: how deep the strap lies
const back = (b, {cock = 0, pull = 0, lit = 1}, {hammer, grip, low, scroll}) => {
  const d = low - 11, y = low + 5; const G = (a, c) => [[4 + a, y - 1], [6 + a, y + 5 - a * .6], [11 + a * .6, y + 9 - a], [19, y + 10 - a], [25 - a * .6, y + 8 - a], [29 - a, y + 3 - a * .6], [30 - a, y - 1]].map(([u, v]) => [u, v + c]); b.p("K", G(-1.2, 0), 4); b.p("G2", G(0, 0), 4); b.p("G1", [[12, y + 8.6], [19, y + 9.6], [25, y + 7.6], [29, y + 2.6], [27, y + 2], [24, y + 6], [19, y + 7.6], [12, y + 7]], 3); b.p("NO", G(2.4, 0), 4)
  const T = [[19, y - 1], [20 - pull, y + 2], [18 - 1.6 * pull, y + 5], [15.4 - 2 * pull, y + 6.4]]; b.l("K", T, 4, 2, 4); b.l("C1", T, 2.6, 1, 4); b.l("C2", T.map(([x, y]) => [x - .6, y]), 1, 1, 4)
  b.r("K", -8, low, 23, low + 5); b.r("G1", -8, low + 1, 22, low + 4); b.r("G3", -2, low + 1, 20, low + 1); b.r("G0", -8, low + 4, 22, low + 4); hammer(pen(b.s, [25, 6], 24 * cock), lit); grip(b)
  b.p("G1", [[19.5, -9.5 - d], [23.5, -9.5 - d], [24.4, -1], [30, .5], [36, 1], [38, 4], [33, 11 + d], [29, 15.5 + d], [19.5, 16 + d]]); b.p("G2", [[19.5, -9.5 - d], [23.5, -9.5 - d], [24.4, -1], [30, .5], [36, 1], [30, 2.4], [23, 1], [21.4, -6], [19.5, -6]])
  cutline(b, [[21, 4], [27, 4], [32, 5], [32, 9], [28, 14 + d]]); if (scroll) { cutline(b, [[22, 12 + d], [25, 13 + d], [28, 10 + d], [27, 7 + d], [24, 8 + d]]); } b.o("K", 34, 5, 1.6); b.r("G3", 34, 5, 34, 5)
}
//   the latch at the end of the strap, with its two ears: his thumb pulls it up
const latch = (f, y) => { f.p("K", [[14.5, y - 13.5], [15.5, y - 20.5], [19.5, y - 20.5], [20.5, y - 18.5], [24.5, y - 18.5], [24.5, y - 11.5], [21, y - 10.5], [14.5, y - 10.5]]); f.p("G2", [[15.5, y - 13.5], [16.5, y - 19.5], [18.6, y - 19.5], [20, y - 17.5], [23.5, y - 17.5], [23.5, y - 12.5], [16, y - 12.5]]); f.r("G0", 20, y - 14, 23, y - 13) }
const sight = (f, x, y) => { f.p("K", [[x - 5, y], [x - 4, y - 4.5], [x + 1, y - 4.5], [x + 7, y]]); f.p("G2", [[x - 4, y], [x - 3, y - 3.5], [x, y - 3.5], [x + 4, y]]) }
// ---- the drum: round, so both its ends are bowed and its light lies above the middle. h: from its axle to its edge. Three hollows, open to the front, and in each one sees what's loaded; or it's smooth, and each shot has its sign
const drum = (p, x0, x1, h, load, sign, lit) => {
  const bow = y => Math.round(3 * (y / h) ** 2), mids = sign ? [] : [-h + 4, 0, h - 4], W = m => m ? 1 : 2, hollow = y => mids.some(m => Math.abs(y - m) <= W(m)), row = (t, y, a, b) => p.r(t, x0 + bow(y) + a, y, x1 - 3 + bow(y) - b, y)
  p.r("K", x0 + 3, -h - 1, x1, -h - 1); p.r("K", x0 + 3, h + 1, x1, h + 1); for (let y = -h; y <= h; y++) row("K", y, hollow(y) ? 0 : -1, -1)
  for (let y = -h; y <= h; y++) row(y < -h + 1 ? "G2" : y < -1 ? "G3" : y < 3 ? "G2" : y < h - 1 ? "G1" : "G0", y, hollow(y) ? 1 : 0, 0); p.r("L", x0 + 3, -h + 1, x1 - 3, -h + 1); if (!sign) p.r("L", x0 + 2, -3, x1 - 7, -3)
  if (sign) seal(p, sign, x0 + 6, 0, lit)
  for (const m of mids) { const l = m ? 8 : 11, w = W(m); for (let y = m - w; y <= m + w; y++) { const a = x0 + bow(y) + 1, b = a + l - 2 * Math.abs(y - m); p.r(y === m + w ? "L" : y === m - w ? "K" : load ? y === m ? "E1" : "E0" : "G0", a, y, b, y) } if (load && !m) p.r("E3", x0 + 2, 0, x0 + 6, 0) }
  for (let y = -h; y <= h; y++) p.r("K", x1 - 7 + bow(y), y, x1 - 7 + bow(y), y); for (const y of [-h + 4, 0, h - 5]) p.r("K", x1 - 4 + bow(y), y, x1 - 4 + bow(y), y + 1)
}
//   its back, when it's open. star: how far that is lifted out of it, and the six with it
const face = (p, x, h, load, star) => {
  const d = Math.round(7 * star), e = 6; p.o("K", x, 0, e + 1, h + 1.6); p.o("G2", x, 0, e, h + .6); p.o("G0", x + .4, 0, e - 1.2, h - 1); if (d > 1) for (const v of [-h + 3, -2, 3, h - 4]) { p.r("K", x, v - 2, x + d, v + 2); p.r(load ? "B1" : "A1", x, v - 1, x + d, v + 1); p.r(load ? "E1" : "A3", x, v - 1, x + d, v - 1) }
  p.o("K", x + d, 0, e + 1, h + .8); p.o("G3", x + d, 0, e, h - .2); p.o("G2", x + d + .6, .6, e - .8, h - 1.2); for (let i = 0; i < 6; i++) { const a = (i + .5) / 3 * Math.PI, u = x + d + 3.3 * Math.cos(a), v = (h - 3.4) * Math.sin(a); p.o("K", u, v, 2, 2.4); if (i < load) { p.o("E1", u, v, 1.2, 1.6); p.r("E3", Math.round(u), Math.round(v), Math.round(u), Math.round(v)) } } p.o("K", x + d, 0, 1.4, 1.6); p.o("G3", x + d, 0, .7, .9)
}
//   the window it stands in: air, and the axle it turns on
const seat = (f, h, up, low) => { f.r("NO", -4, up, 18, low); f.r("K", -4, -1, 19, 1); f.r("G2", -4, 0, 19, 0) }
// A small fire in a slim window: it burns upwards, however the gun is held, and none is like the other
const FLAMES = [[.8, .94, .9], [.9, 1.5, .4], [.78, 1.04, -1]]
const flame = (s, at, i, t) => { const m = s.m, [X, Y] = s.map(at), x = X - s.ox, y = Y - s.oy; s.straight(); const [k0, high0, lean0] = FLAMES[i], w = (a, b) => (t ? grain(t + a * i, b) : 0), k = k0 * (1 + .1 * w(1, 2)), high = high0 * (1 + .16 * w(7, 5)), lean = lean0 + .9 * w(3, 9), p = pen(s, [0, 0], 0), q = l => l.map(([a, b]) => [x + a * k + lean * b * b / 40, y + b * high]); p.p("E1", q([[-2.6, 0], [-2.9, -2.2], [-1.4, -4.4], [-.4, -8], [1.2, -4.8], [2.8, -3], [2.4, 0]])); p.p("E2", q([[-1.4, 0], [-1.5, -2], [-.1, -5], [1.4, -2.4], [1.3, 0]])); p.p("E3", q([[-.7, 0], [-.6, -1.4], [.1, -2.6], [.7, 0]])); s.m = m }
// A paper with a sign on it that comes off the gun and streams away behind it: dark, curled once, torn at its end, and the sign on it burns
const paper = (p, [x, y], deg, i) => {
  const [u, w] = p.at([x, y]), q = pen(p.s, [u, w], deg), X = v => 2.2 * Math.sin(v / 5.4 + i * 2.6), V = [0, 3, 6, 9, 12, 15], Q = (a, b, e) => [...V.map(v => [u + X(v) + a, w + v]), ...e.map(([a, v]) => [u + X(16) + a, w + v]), ...[...V].reverse().map(v => [u + X(v) + b, w + v])]
  q.p("K", Q(-5, 5, [[-3, 19.6], [0, 17.4], [3, 20]])); q.p("P0", Q(-4, 4, [[-3, 18], [0, 15.8], [2.6, 18.4]])); q.p("P1", Q(-4, i % 2 ? -1 : 1.6, [[-3, 18], [-.6, 16]])); for (const l of [[[-2, 4.6], [0, 2.6], [2, 4.6], [0, 6.6], [-2, 4.6]], [[0, 7], [0, 10], [-2, 12]], [[0, 10], [2, 12]]]) q.l("E1", l.map(([a, b]) => [u + X(b) + a, w + b]), 1)
}
// ---- ONE: long and lean, the barrel at the uppermost chamber, and cut into its whole length a line of signs that burns. His ring is the hinge, and one can see through it
const vein = (f, lit) => {
  const V = [[-4, -6], [-9, -3.4], [-15, -7], [-22, -4.4], [-29, -7], [-36, -5], [-43, -6.4]], C = [[[-9, -3.4], [-12, -6], [-11.4, -9], [-8, -9], [-7.6, -7]], [[-15, -7], [-19, -6], [-20, -3], [-17, -2.4], [-16.4, -4.4]], [[-22, -4.4], [-25.4, -6], [-25, -9], [-21.6, -9]], [[-29, -7], [-32.4, -5.4], [-32, -2.8], [-29.6, -3]], [[-36, -5], [-38.4, -7], [-37, -9]]]
  for (const q of C) f.l("G3", q.map(([x, y]) => [x, y + 1]), 1, 1, 4); f.l("G3", V.map(([x, y]) => [x, y + 1.4]), 2, 1, 5); for (const q of C) f.l("K", q, 1.4, 1, 4); f.l("K", V, 2.8, 1, 5); if (lit) f.l("E1", V.slice(0, lit > 1 ? 7 : 4), 1.2, .6, 5)
}
const GUNS = {
  one: {papers: [[-44, 8, -46], [31, -24, -118]], hinge: [-10, 13], hold: {hammer: talon, grip: plate, low: 10, scroll: true}, ring: open_ring, fore(f, {load, lit, t, beat}) {
    f.r("K", -54, -15, 21, -11); f.r("G1", -53, -14, 20, -12); f.r("G2", -53, -14, 20, -13); f.r("L", -36, -14, -8, -14)
    f.r("K", -54, -12, -4, -1); f.r("G1", -53, -11, -4, -2); f.r("G2", -53, -11, -4, -10); vein(f, lit)
    band(f, -57, -53, -15, -1)
    f.p("K", [[-37, -1.5], [-33, 3.5], [-27, 3.5], [-23, 8.5], [-17, 12], [-4, 12], [-4, -1.5]]); f.p("G1", [[-34, -.5], [-32, 2.4], [-26.4, 2.4], [-22.4, 7.4], [-16, 11], [-5, 11], [-5, -.5]]); f.p("G2", [[-34, -.5], [-32.6, 1], [-25.6, 1], [-21.4, 6], [-16, 9], [-22, 3], [-25, -.5]]); cutline(f, [[-20, 1], [-15, 4], [-9, 3], [-9, 0], [-13, 1]])
    seat(f, 9, -10, 9); drum(f, -2, 18, 9, load, "buer", lit); latch(f, 1); sight(f, -46, -14)
  }},
  // ---- TWO: the barrel lies low, at the lowest chamber, and between it and the rib stand three slim windows, the middle one higher, with a small fire in each
  two: {papers: [[-44, 15, -46], [31, -26, -118]], hinge: [-9, 14], hold: {hammer: talon, grip: pale, low: 11}, ring, fore(f, {load, lit, t, beat}) {
    f.r("K", -51, -17, 21, -12); f.r("K", -51, -12, -4, 10); f.r("G1", -50, -13, -4, 9); f.r("G2", -50, -16, 20, -14); f.r("L", -38, -16, -8, -16); f.r("G1", -50, -13, 20, -13)
    for (const [i, x] of [-48, -38, -28].entries()) {
      const top = i === 1 ? -14 : -9, W = d => [[x - .5 - d, 1 + d], [x - .5 - d, top + 5], [x + .8 - d, top + 2 - d], [x + 2.5, top - .5 - 1.4 * d], [x + 4.2 + d, top + 2 - d], [x + 5.5 + d, top + 5], [x + 5.5 + d, 1 + d]].map(tilt), tilt = ([a, b]) => [a + (1 - i) * .22 * (1 - b), b]; f.p("K", W(1)); f.l("G3", [[x - 2, 0], [x - 2, top + 4], [x, top], [x + 2.5, top - 2]].map(tilt), 1); f.l("G0", [[x + 4, top], [x + 6, top + 2], [x + 7, top + 5], [x + 7, 0]].map(tilt), 1); f.p("NO", W(0)); if (lit) flame(f.s, f.at([x + 2.6, 1]), i, t)
    }
    f.r("K", -55, 1, -22, 11); f.r("G1", -54, 2, -22, 10); f.r("G2", -54, 3, -22, 6); f.r("L", -50, 4, -26, 4); f.r("G0", -54, 9, -22, 10); if (lit) for (const x of [-48, -38, -28]) { f.r("E0", x, 2, x + 5, 2); f.r("E0", x + 1, 3, x + 4, 3) }
    band(f, -57, -52, 1, 10); f.r("K", -20, 10, -4, 16); f.r("G1", -19, 10, -5, 15)
    f.r("G2", -20, -12, -4, 9); f.r("G3", -20, -12, -4, -12); f.r("G1", -20, 7, -4, 10); f.r("K", -21, -12, -21, 0); seal(f, "seere", -12, -2, lit)
    seat(f, 10, -11, 10); drum(f, -2, 18, 11, load); latch(f, 0); sight(f, -44, -16)
  }},
  // ---- THREE: the heaviest. The bat holds it: its ribs clutch the barrel from below, its skull is the hammer
  three: {papers: [[-42, 19, -46], [-16, -27, -112]], hinge: [-9, 16], hold: {hammer: skull, grip: dark, low: 12}, ring, fore(f, {load, lit, t, beat}) {
    f.r("K", -50, -18, 18, -12); f.r("K", -50, -18, -4, 12); f.r("G2", -49, -17, 17, -14); f.r("G1", -49, -13, 17, -13); f.r("G1", -49, -13, -4, -8); f.r("G0", -49, -8, -4, 11); f.r("G2", -20, -13, -4, 4)
    // behind them it beats
    f.p("K", [[-48, -5], [-22, -5], [-22, 11], [-48, 11]]); if (lit) { const z = 1 + .22 * beat; f.o("B0", -34.6, 1.4, 8 * z, 6 * z); f.o("E0", -35, 1, 6.4 * z, 5 * z); f.o("E1", -35.4, .4, 4.6 * z, 3.6 * z); f.o("E2", -35.8, 0, 2.6 * z, 2 * z); f.r("E3", -37, -1, -36, -1) }
    // the barrel: round, on top, and the gold only round its mouth. Under it hang three ribs, each a claw, laced to the lug with one sinew that has torn at its end
    f.r("K", -54, -18, -21, -7); f.r("G1", -53, -17, -21, -8); f.r("G2", -53, -17, -21, -14); f.r("L", -44, -15, -24, -15); f.r("G0", -53, -9, -21, -8); band(f, -57, -52, -18, -7)
    f.r("K", -50, 9, -22, 13); f.r("C1", -49, 10, -23, 12); f.r("C2", -49, 10, -23, 10); for (const x of [-46, -37, -28]) { const q = [[x + 2, 12], [x + 6, 6], [x + 5, 0], [x - 1, -6]]; f.l("K", q, 6, 2.4, 5); f.l("C1", q, 3.2, 1, 5); f.l("C2", [[x + 2, 9], [x + 5.4, 5], [x + 4.6, 0], [x - 1, -6]], 1.4, 1, 5) }
    const S = [[-22, 8], [-26, 12], [-30, 8], [-35, 12.4], [-39, 8.4], [-44, 12.4], [-48, 9], [-50, 13]]; f.l("K", S, 3, 2, 4); f.l("B1", S, 1.8, 1.4, 4); f.l("B2", S.map(([x, y]) => [x - .4, y - .6]), 1, 1, 4); { const w = pen(f.s, f.at([-50, 13]), 0), [x, y] = f.at([-50, 13]); w.l("B1", [[x, y], [x - 1, y + 4], [x + .6, y + 8], [x - .4, y + 11]], 1.6, 1, 4); w.r("B2", Math.round(x) - 1, Math.round(y) + 12, Math.round(x), Math.round(y) + 13) }
    f.r("K", -20, 10, -4, 18); f.r("G1", -19, 10, -5, 17); f.r("G2", -20, -13, -4, 9); f.r("G3", -20, -13, -4, -13); f.r("G1", -20, 8, -4, 10); f.r("K", -21, -12, -21, 9); seal(f, "whip", -12, -2, lit)
    seat(f, 11, -12, 11); drum(f, -2, 18, 12, load); f.r("K", 14, -13, 19, -10); f.r("G2", 15, -14, 18, -11); f.r("K", 19, -18, 19, -10)
  }}
}
// which: one of the three. aim: where it points, 0 level and to the left. open: by how many degrees it's broken open. star: how far the six stand out. cock, pull: hammer and trigger. load: how many are in it. lit: the fire. papers: how many stream off it. t: another moment of its fires, whole numbers. beat: 0 to 1, how full the heart behind the ribs is
// part: "back" what stays in his hand, "fore" what tips; without it all of it. from: which place of the gun lies at 0, 0; without it that's the front of the drum on its axle
export const smith = (which, {aim = 0, open = 0, star = 0, load = 6, lit = 1, papers = 0, part, from = [0, 0], t = 0, beat = 0, ...o} = {}) => {
  const g = GUNS[which], s = new Sheet(200, 200, 130, 95); s.turn(...from, aim, 1, -from[0], -from[1]); const b = pen(s, g.hinge, 0), f = pen(s, g.hinge, -open), of = {load, lit, t, beat}
  if (papers) for (const [i, [x, y, deg]] of g.papers.entries()) if (i < papers) paper(y < 0 ? f : b, [x, y], deg, i)
  if (part !== "fore") back(b, {...o, lit}, g.hold); if (part !== "back") { g.fore(f, of); if (open > 20) face(f, 17, {one: 9, two: 10, three: 11}[which], load, star) } g.ring(b, g.hinge, lit); return done(s, which)
}
// Where he holds it, and from there, without its tilt: its mouth, the hinge, the middle of the drum and its back. tips: by how many degrees it breaks open
export const FIST = [42, 17], TIPS = 46
export const places = which => { const at = ([x, y]) => [x - FIST[0], y - FIST[1]]; return {mouth: at([-58, {one: -6, two: 5.5, three: -12.5}[which]]), hinge: at(GUNS[which].hinge), drum: at([8, 0]), face: at([17, 0]), tips: TIPS} }
