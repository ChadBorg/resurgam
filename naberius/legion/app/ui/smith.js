// His gun: a revolver that breaks open at the top, as the old ones of Smith & Wesson do, and a bat that was forced into it alive. Take the bat away and a whole revolver of steel is left; take the steel away and one sees the bat from its hand to its tail.
// Its arm is the hinge: the upper arm is bolted under the drum, the elbow is where the gun breaks, the forearm goes up the step to the barrel, and its hand is nailed to the barrel and holds the stone. Its ribs clutch the drum, between them its heart is squeezed, its spine is the back of the grip, its skull is the hammer: whoever cocks it tears its jaws open.
// Learned from photographs and patents of the No 3 (hinge, latch, star, the hump behind the hammer), from plates of the elbow, the wrist and the spine (a tendon goes over the joint and spreads into the bone like a fan, a strap holds it down), all in the notes; drawn anew
import {MAT as M, Sheet, smooth, grain} from "./paint.js"
const R = Math.PI / 180
//   K black, G steel from dark to light, L the hard light, C bone, T sinew, B flesh and blood, A gold (only the mouth, the butt and the nails), NO air
const TONES = {K: "09070b", G0: "17141d", G1: "2f2939", G2: "51485f", G3: "857a97", L: "c6bbd0", C0: "6e5a5c", C1: "b09c92", C2: "e2d5bc", C3: "f6eedc", B0: "430a16", B1: "8e0f1d", B2: "d3213a", A0: "523818", A1: "85602f", A2: "b08638", A3: "d9ae4f", A4: "f0cb6c", T0: "6a2c30", T1: "b87a70", T2: "eac4b0", R0: "2a0610", R1: "620b1b", R2: "a01528", R3: "e8485c", NO: "000000"}
const KEYS = Object.keys(TONES), RGB = Object.values(TONES).map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))), BASE = 200, NO = BASE + KEYS.indexOf("NO"), A = KEYS.indexOf("A0")
const INK = {...Object.fromEntries(KEYS.map((k, i) => [k, [BASE + i, 0]])), E0: [M.ember, -2.6], E1: [M.ember, 0], E2: [M.ember, 2.4], E3: [M.ember, 4.6]}
// A pen that knows one place the gun turns about
const pen = (s, [cx, cy], deg) => {
  const c = Math.cos(deg * R), n = Math.sin(deg * R), at = ([x, y]) => [cx + (x - cx) * c - (y - cy) * n, cy + (x - cx) * n + (y - cy) * c]
  return {at, s, deg,
    p(what, q, sm = 0) { const [m, lift] = INK[what]; s.poly((sm ? smooth(q, sm) : q).map(at), m, {flat: true, lift}) },
    r(what, x0, y0, x1, y1) { this.p(what, [[x0 - .5, y0 - .5], [x1 + .5, y0 - .5], [x1 + .5, y1 + .5], [x0 - .5, y1 + .5]]) },
    o(what, x, y, rx, ry = rx) { this.p(what, Array.from({length: 28}, (_, i) => [x + rx * Math.cos(i / 14 * Math.PI), y + ry * Math.sin(i / 14 * Math.PI)])) },
    l(what, q, w = 1, end = w, sm = 0) { const [m, lift] = INK[what], v = (sm ? smooth(q, sm, false).concat([q.at(-1)]) : q).map(at).map(([a, b]) => [a + .5, b + .5]); s.line(v, v.map((_, i) => w + (end - w) * i / Math.max(1, v.length - 1)), m, {lift}) }
  }
}
// The numbers become colours; what was cut out is air again. Along the upper edge lies his light, broken here and there, and round all of it one black line
const done = s => {
  const {w, h, data: d} = s, full = i => d[i * 4 + 3] > 0 && d[i * 4] !== NO, put = (i, k) => { d[i * 4] = BASE + KEYS.indexOf(k); d[i * 4 + 1] = d[i * 4 + 2] = 128; d[i * 4 + 3] = 128 }, up = [], round = []
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (full(i)) { const m = d[i * 4] - BASE; const over = d[(i - w) * 4 + 3] ? 1 : 0, below = d[(i + w) * 4] - BASE; if (!full(i - w) && m >= over && m < 5 && !(below >= A && below < A + 5) && grain(x - s.ox + 100 >> 1, 3) < .86) up.push(i) } else if (!d[i * 4 + 3] && (full(i - 1) || full(i + 1) || full(i - w) || full(i + w))) round.push(i) }
  for (const i of up) put(i, "G3"); for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] && d[i * 4] === NO) d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = d[i * 4 + 3] = 0; for (const i of round) put(i, "K")
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] && d[i] >= BASE && d[i] < BASE + KEYS.length) { const c = RGB[d[i] - BASE]; d[i] = M.picture; d[i + 1] = c[0]; d[i + 2] = c[1]; d[i + 3] = Math.max(1, c[2]) }
  return s.straight()
}
const moved = (q, dx, dy) => q.map(([x, y]) => [x + dx, y + dy])
//   the same line, a little to its side
const beside = (q, d) => q.map(([x, y], i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - (b[1] - a[1]) / l * d, y + (b[0] - a[0]) / l * d] })
// ---- what it's made of
//   cut into the steel with a graver: a dark line with a light lower edge
const cutline = (p, q, sm = 4, fire) => { p.l("G3", moved(q, 0, 1), 1, 1, sm); p.l(fire || "K", q, 1, 1, sm) }
const shaft = (p, q, w, end = w, sm = 5) => { p.l("K", q, w + 2, end + 2, sm); p.l("C1", q, w, end, sm); if (w > 1.6) p.l("C2", moved(q, -.2, -.6), w - 1.2, Math.max(1, end - 1.2), sm) }
const knob = (p, x, y, r) => { p.o("K", x, y, r + 1); p.o("C1", x, y, r); p.o("C2", x - .4, y - .6, r - .7) }
//   muscle: dark, and its fibres run its whole length
const meat = (p, q, w, end, sm = 5) => { p.l("K", q, w + 2, end + 2, sm); p.l("B0", q, w, end, sm); p.l("B1", beside(q, w * .1), w * .72, end * .7, sm); for (const k of w > 5 ? [-.26, .1] : [-.1]) p.l("B2", beside(q, w * k), 1, 1, sm); if (w > 5) p.l("B0", beside(q, -w * .08), 1, 1, sm) }
//   sinew: pale, taut, with a dark line under it, and where it holds on it spreads like a fan
const sinew = (p, q, w = 2, sm = 4) => { p.l("K", q, w + 1.6, w + 1.6, sm); p.l("T1", q, w, w, sm); p.l("T2", moved(q, 0, -.5), 1, 1, sm) }
const fan = (p, [x, y], [dx, dy], n = 3) => { for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) * .55; p.l(i % 2 ? "T1" : "T2", [[x, y], [x + dx - dy * k, y + dy + dx * k]], 1) } }
//   a nail through it into the steel, and what runs out under it
const nail = (p, x, y, drip = 4) => { p.o("K", x, y, 2.3); p.o("B1", x, y, 1.7); if (drip) { p.l("B1", [[x + .4, y + 1], [x + .4, y + drip]], 1.4, 1); p.l("B2", [[x + .4, y + drip], [x + .4, y + drip]], 1) } p.r("A3", Math.round(x) - 1, Math.round(y) - 1, Math.round(x), Math.round(y)); p.r("A4", Math.round(x) - 1, Math.round(y) - 1, Math.round(x) - 1, Math.round(y) - 1) }
const butt = (p, x0, x1, y) => { p.r("K", x0 - 1, y - 1, x1 + 1, y + 4); p.r("A1", x0, y, x1, y + 3); p.r("A2", x0, y, x1, y + 1); p.r("A3", x0 + 1, y, x1 - 2, y); p.r("A0", x0, y + 3, x1, y + 3); p.r("A4", x0 + 3, y, x0 + 4, y) }
const band = (f, x0, x1, y0, y1) => { const h = y1 - y0; f.r("K", x0 - 1, y0 - 1, x1 + 1, y1 + 1); f.r("A1", x0, y0, x1, y1); f.r("A2", x0, y0, x1, y0 + (h * .5 | 0)); f.r("A3", x0, y0 + 1, x1, y0 + 2); f.r("A4", x0 + 1, y0 + 2, x1 - 1, y0 + 2); f.r("A0", x0, y1 - 1, x1, y1); f.r("K", x0 + 3, y0, x0 + 3, y1) }
// ---- the places both halves share
const HINGE = [-9, 16], JAW = [34, -15], GEM = [-36, -9]
// ---- the drum: round, so both its ends are bowed and its light lies above the middle. Three hollows, open to the front, and in each one sees what's loaded
const drum = (p, x0, x1, h, load) => {
  const bow = y => Math.round(3 * (y / h) ** 2), mids = [-h + 4, 0, h - 4], W = m => m ? 1 : 2, hollow = y => mids.some(m => Math.abs(y - m) <= W(m)), row = (t, y, a, b) => p.r(t, x0 + bow(y) + a, y, x1 - 3 + bow(y) - b, y)
  p.r("K", x0 + 3, -h - 1, x1, -h - 1); p.r("K", x0 + 3, h + 1, x1, h + 1); for (let y = -h; y <= h; y++) row("K", y, hollow(y) ? 0 : -1, -1)
  for (let y = -h; y <= h; y++) row(y < -h + 1 ? "G2" : y < -1 ? "G3" : y < 3 ? "G2" : y < h - 1 ? "G1" : "G0", y, hollow(y) ? 1 : 0, 0); p.r("L", x0 + 3, -h + 1, x1 - 3, -h + 1); p.r("L", x0 + 2, -3, x1 - 7, -3)
  for (const m of mids) { const l = m ? 8 : 11, w = W(m); for (let y = m - w; y <= m + w; y++) { const a = x0 + bow(y) + 1, b = a + l - 2 * Math.abs(y - m); p.r(y === m + w ? "L" : y === m - w ? "K" : load ? y === m ? "E1" : "E0" : "G0", a, y, b, y) } if (load && !m) p.r("E3", x0 + 2, 0, x0 + 6, 0) }
  for (let y = -h; y <= h; y++) p.r("K", x1 - 7 + bow(y), y, x1 - 7 + bow(y), y); for (const y of [-h + 4, 0, h - 5]) p.r("K", x1 - 4 + bow(y), y, x1 - 4 + bow(y), y + 1)
}
//   its back, when it's open. star: how far that is lifted out of it, and the six with it
const face = (p, x, h, load, star) => {
  const d = Math.round(7 * star), e = 6; p.o("K", x, 0, e + 1, h + 1.6); p.o("G2", x, 0, e, h + .6); p.o("G0", x + .4, 0, e - 1.2, h - 1); if (d > 1) for (const v of [-h + 3, -2, 3, h - 4]) { p.r("K", x, v - 2, x + d, v + 2); p.r(load ? "B1" : "A1", x, v - 1, x + d, v + 1); p.r(load ? "E1" : "A3", x, v - 1, x + d, v - 1) }
  p.o("K", x + d, 0, e + 1, h + .8); p.o("G3", x + d, 0, e, h - .2); p.o("G2", x + d + .6, .6, e - .8, h - 1.2); for (let i = 0; i < 6; i++) { const a = (i + .5) / 3 * Math.PI, u = x + d + 3.3 * Math.cos(a), v = (h - 3.4) * Math.sin(a); p.o("K", u, v, 2, 2.4); if (i < load) { p.o("E1", u, v, 1.2, 1.6); p.r("E3", Math.round(u), Math.round(v), Math.round(u), Math.round(v)) } } p.o("K", x + d, 0, 1.4, 1.6); p.o("G3", x + d, 0, .7, .9)
}
// ---- the steel that stays in his hand: strap, shield, frame, grip, guard, and the hammer under the skull
const HUMP = [[31, 1], [36, 1], [41, 5], [45, 12], [48, 21], [49, 30], [48.5, 35.4], [36.5, 35.4], [37, 28], [34.5, 20], [30, 13], [26, 10]]
const steelBack = b => {
  const y = 18, G = (a, c) => [[4 + a, y - 1], [6 + a, y + 5 - a * .6], [11 + a * .6, y + 9 - a], [19, y + 10 - a], [25 - a * .6, y + 8 - a], [29 - a, y + 3 - a * .6], [30 - a, y - 1]].map(([u, v]) => [u, v + c]); b.p("K", G(-1.2, 0), 4); b.p("G2", G(0, 0), 4); b.p("G1", [[12, y + 8.6], [19, y + 9.6], [25, y + 7.6], [29, y + 2.6], [27, y + 2], [24, y + 6], [19, y + 7.6], [12, y + 7]], 3); b.p("NO", G(2.4, 0), 4)
  b.r("K", -8, 12, 23, 18); b.r("G1", -8, 13, 22, 17); b.r("G3", -2, 13, 20, 13); b.r("G0", -8, 17, 22, 17)
  b.p("K", [[21, 4], [23, -10], [29, -13], [35, -18], [37, -17], [33, -9], [31, 4]]); b.p("G2", [[22, 3], [24, -9.4], [29.6, -12], [35, -16.6], [32, -9], [30, 3]])
  b.p("G1", HUMP, 5); b.p("G0", [[33, 7], [37.6, 6], [42, 12], [45.6, 21], [47, 30.5], [37.6, 30.5], [37.4, 27], [35, 19], [31, 12.4]], 4); butt(b, 35, 51, 32)
  b.p("G1", [[19.5, -10.5], [23.5, -10.5], [24.4, -1], [30, .5], [36, 1], [38, 4], [33, 12], [29, 16.5], [19.5, 17]]); b.p("G2", [[19.5, -10.5], [23.5, -10.5], [24.4, -1], [30, .5], [36, 1], [30, 2.4], [23, 1], [21.4, -6], [19.5, -6]])
}
//   its trigger is a finger bone
const trigger = (b, pull) => { const y = 18, T = [[19, y - 1], [20 - pull, y + 2], [18 - 1.6 * pull, y + 5], [15.4 - 2 * pull, y + 6.4]]; b.l("K", T, 4, 2, 4); b.l("C1", T, 2.6, 1, 4); b.l("C2", moved(T, -.6, 0), 1, 1, 4) }
// ---- its spine is the back of the grip, its flesh is wound round it, and three bands of steel hold it, too tight
const SPINE = [[39.6, -5, -26], [42.4, 1.4, -21], [45, 8, -17], [47.4, 14.8, -13], [49.2, 21.4, -9], [50.2, 27.6, -5]]
const grip = b => {
  b.p("K", [[31, 5], [38, 1], [43, 5], [46.6, 13], [49, 22], [49.6, 31], [35.6, 31], [35.6, 27], [33.4, 20], [29.4, 13]], 4); b.p("B0", [[32, 6], [38, 2], [42.4, 6], [45.6, 13.6], [48, 22], [48.6, 31], [36.6, 31], [36.6, 27], [34.4, 19.4], [30.4, 12.6]], 4)
  const F = [[37, 3], [40.6, 12], [43, 21], [43.6, 31]]; for (const [t, d, w] of [["B1", 3.4, 3.4], ["B1", -1.4, 3], ["B2", 4.2, 1], ["B2", .8, 1], ["B2", -2.4, 1], ["B0", 2, 1]]) b.l(t, beside(F, d), w, w, 4)
  for (const [x, y, d] of SPINE) { const q = pen(b.s, [x, y], d); q.p("K", moved([[-3.4, -3.4], [2, -3.6], [7.2, .8], [6.6, 2.4], [2.4, 2.6], [-3.4, 3]], x, y)); q.p("C1", moved([[-2.4, -2.4], [1.6, -2.6], [5.8, 1], [2, 1.6], [-2.4, 2]], x, y)); q.p("C2", moved([[-2.4, -2.4], [1.6, -2.6], [3.8, -.8], [-2.4, .4]], x, y)) }
  for (const [x0, y0, x1, y1] of [[31, 15, 44.6, 9.6], [34, 22.6, 47.6, 17.4], [35.6, 30, 49, 25]]) { b.l("K", [[x0, y0], [x1, y1]], 4.4); b.l("G1", [[x0, y0], [x1, y1]], 2.6); b.l("G3", [[x0 + .4, y0 - 1], [x1, y1 - 1]], 1) }
}
// ---- its skull is the hammer. The lower jaw is held down by the sinew that goes into the grip; the thumb pulls the rest back
const skull = (b, cock, lit) => {
  const h = pen(b.s, JAW, 26 * cock), j = pen(b.s, JAW, -9 * cock), up = q => moved(q, 0, -2)
  // its neck: two sinews and the windpipe, pulled long
  b.p("K", [[30, -9], [39, -15], [43, -4], [38, 3], [28, 2]]); b.p("B0", [[31, -8], [38, -13], [41.6, -4], [37, 2], [29, 1]]); b.l("B1", [[37, -12], [38, -4], [35, 3]], 2); b.l("B2", [[38.4, -11], [39.4, -4], [37, 2]], 1)
  // the throat behind the jaws, and the tongue
  b.p("K", [j.at([18, -10]), h.at([19, -15]), h.at([34, -16]), [39, -12], [35, -6], j.at([30, -7])]); b.p("B0", [j.at([20, -10]), h.at([21, -15]), h.at([34, -16]), [38, -12], [34, -7]]); if (cock > .3) { const T = [[33, -11], j.at([28, -13]), j.at([23, -13.6]), j.at([20.6, -16.4])]; b.l("K", T, 4.4, 2.6, 4); b.l("B1", T, 3, 1.4, 4); b.l("B2", moved(T, 0, -.8), 1, 1, 4) }
  j.p("K", up([[37.6, -15], [38.4, -8.6], [33, -3.6], [21, -3.4], [16, -6], [16, -9.4], [19, -9], [31, -9.6], [33, -15]])); j.p("C1", up([[36.4, -14], [37, -9], [32.4, -4.6], [21.4, -4.4], [17.2, -6.4], [17.4, -8], [31.6, -8.6], [34, -14]])); j.p("C2", up([[36, -14], [35.6, -9.6], [31.6, -6.6], [17.8, -6.6], [17.8, -8], [31.6, -8.6], [34, -14]]))
  for (const [x, l] of [[17.8, 5.6], [21.4, 3], [24.4, 2.4], [27.4, 2.4]]) { j.p("K", up([[x - 1.6, -7.4], [x - .2, -9 - l], [x + 2.2, -7.4]])); j.p("C3", up([[x - .8, -7.4], [x, -8 - l], [x + 1.4, -7.4]])) }
  h.p("K", up([[24, -10], [17.6, -11], [17.4, -16.6], [21.4, -20.6], [25.4, -22], [29, -27], [31, -34.6], [34.6, -29], [42.4, -32.6], [41, -24], [40, -16.6], [36.6, -11], [32.6, -11]]))
  h.p("G1", up([[29.6, -26], [31.4, -32], [33.6, -28]])); h.p("B1", up([[31, -26], [31.6, -30], [32.6, -27.4]])); h.p("G1", up([[35, -27.6], [41, -31], [39.4, -23]])); h.p("B1", up([[37, -26.6], [40, -29], [38.8, -24]]))
  h.p("C1", up([[18.6, -12.4], [18.6, -16], [22, -19.4], [26, -20.6], [30, -26], [35, -27], [38.6, -23.6], [38.8, -17.4], [35.4, -13], [32, -12], [31, -14.4], [26, -14.4], [24, -12.4]])); h.p("C2", up([[18.6, -14.4], [22, -19.4], [26, -20.6], [30, -26], [35, -27], [37, -24], [36, -20], [32.6, -17], [25, -16], [21, -14]]))
  h.p("K", up([[24.6, -17.6], [27, -20.6], [32.4, -22.6], [32.8, -18.4], [29.6, -16.2]])); h.p(lit ? "E1" : "B0", up([[26, -18], [28, -19.8], [31.6, -21], [31.6, -18.6], [29.2, -17.2]])); if (lit) h.r("E3", 29, -21, 30, -21); h.l("C3", up([[25.6, -21], [29, -24], [33, -24.4]]), 1.4); h.p("K", up([[19.6, -16.6], [21.6, -18], [21.6, -15.8]]))
  // its cheek, torn down to the strings that still hold the jaw
  h.p("B0", up([[33, -16.6], [37.6, -19], [38, -13.6], [34, -11.6]])); h.p("B1", up([[34, -16], [37, -18], [36.8, -14], [34.8, -12.8]]))
  for (const [x, l] of [[18.8, 6.8], [23.2, 3.4], [26.4, 3], [29.4, 2.4]]) { h.p("K", up([[x - 1.4, -13], [x + .8, -12 + l], [x + 2.8, -13]])); h.p("C3", up([[x - .4, -13.4], [x + .8, -13.4 + l], [x + 1.8, -13.4]])) }
  for (const [u, v] of [[[33, -15.6], [32, -10]], [[30.6, -16], [29, -10.6]]]) { b.l("K", [h.at(u), j.at(v)], 2.4); b.l("T1", [h.at(u), j.at(v)], 1.2) }
  // the sinew from the jaw down into the grip: that's what cocking pulls at
  const J = [j.at([34.6, -8]), [35, 3], [34, 12]]; b.l("K", J, 4.4, 4.4); b.l("T1", J, 2.6, 2.6); b.l("T2", moved(J, -.6, 0), 1); fan(b, [34, 11], [1.4, 5])
}
// ---- its heart, squeezed between the ribs, and the ribs round the drum. squeeze: 1 when the stone pulses
const heart = (b, beat, lit) => { const z = 1 + .16 * beat; b.o("K", 26.6, 7, 8, 7.4); b.o("B0", 26.6, 7, 7 * z, 6.4 * z); if (lit) { b.o("E0", 26, 7, 5.6 * z, 5 * z); b.o("E1", 25.6, 6.6, 4.2 * z, 3.8 * z); b.o("E2", 25, 6.2, 2.2 * z, 2 * z) } }
const RIBS = [[[41.4, 0], [35, -2.6], [24, -2], [12, 2]], [[43.6, 6], [36, 3.6], [24, 4.6], [10, 8.4]], [[45, 12], [37, 10], [28, 11.4], [21, 13]]]
const ribs = (b, squeeze = 0, open = 0) => { for (const [i, q] of RIBS.entries()) { const v = q.map(([x, y], n) => [x + (open ? n * n * .6 : 0) - squeeze * n * .4, y - (open ? n * (2 - i) * 1.3 : 0)]); const [x, y] = v[3]
  if (!open) { b.p("K", [[x - 5, y - 3], [x + 2, y - 3], [x + 1, y + 3], [x - 3, y + 2]]); b.p("G3", [[x - 4.6, y - 2.6], [x - 1, y - 2], [x - 1.6, y]]); b.p("L", [[x - 3, y + 2.4], [x - 1.4, y], [x + .6, y + 2]]); b.l("B1", [[x - .4, y + 1], [x - .4, y + 4 + i]], 1.4, 1) }
  shaft(b, v, 3.4, 1.4); b.l("C3", [v[0], [v[1][0] + 1, v[1][1] - .4]], 1) } }
// ---- its upper arm, bolted under the drum
const upper = b => { shaft(b, [[24, 14.6], [12, 15.4], [0, 15.6], [-9, 16]], 4, 4.4, 3); meat(b, [[30, 13], [24, 14], [16, 15], [9, 15.4]], 8, 3, 3); nail(b, 1, 15.6, 7) }
// ---- the steel that tips: rib, barrel, step, strap
const steelFore = (f, {fire, load}) => {
  f.r("K", -60, -18, 21, -14); f.r("G1", -59, -17, 20, -14); f.r("G2", -59, -17, 20, -16)
  f.r("K", -61, -15, -4, -3); f.r("G1", -60, -14, -4, -4); f.r("G2", -60, -14, -4, -9); f.r("L", -54, -12, -6, -12); f.r("G0", -60, -5, -4, -4); band(f, -64, -59, -16, -3)
  f.p("K", [[-40, -3.5], [-32, .5], [-26, 6.5], [-19, 12], [-15, 18], [-3.5, 18], [-3.5, -3.5]]); f.p("G1", [[-37, -3.5], [-31, -.5], [-25, 5.5], [-18, 11], [-14.4, 17], [-4.5, 17], [-4.5, -3.5]]); f.p("G2", [[-20, -3.5], [-4.5, -3.5], [-4.5, 9.5], [-12, 9.5]])
  f.r("NO", -4, -12, 18, 11); f.r("K", -4, -1, 19, 1); f.r("G2", -4, 0, 19, 0); drum(f, -2, 18, 11, load); f.r("K", 14, -13, 19, -10); f.r("G2", 15, -14, 18, -11); f.r("K", 19, -18, 19, -10)
  f.p("K", [[-57, -17], [-56, -21.5], [-51, -21.5], [-46, -17]]); f.p("G2", [[-56, -17], [-55, -20.5], [-52, -20.5], [-48.6, -17]])
  // the engraving: one long shoot along the barrel that comes out of the stone, with its curls. It burns when the stone does
  const E = fire > .66 ? "E1" : fire > .3 ? "E0" : null; for (const q of [[[-46, -9], [-50, -7.4], [-54, -9.4], [-57, -8]], [[-50, -7.4], [-52, -10], [-55, -10.4]]]) cutline(f, q, 4, E)
  for (const q of [[[-31, -9], [-26, -7], [-20, -9.4], [-14, -7], [-8, -8.6]], [[-26, -7], [-24, -4.6], [-20, -4.6]], [[-20, -9.4], [-17, -10.6], [-15, -9]], [[-14, -7], [-11, -4.4], [-8, -5]]]) cutline(f, q, 4, E); cutline(f, [[-8, -1], [-12, 0], [-13, 4], [-9, 6], [-7, 3], [-9.4, 2]], 4, fire > .66 ? "E0" : null)
}
// ---- its forearm on the step: two bones, the flesh of it torn back to the elbow, the sinews to its fingers still taut
const forearm = f => {
  shaft(f, [[-14, 17], [-19, 9], [-24, -1]], 2.4, 2.4, 3); shaft(f, [[-10, 13], [-15, 6], [-21, -3]], 3, 2.8, 3); meat(f, [[-8, 11], [-11.6, 6], [-16, .6]], 6, 3, 3); nail(f, -18, 6, 6)
}
//   the long finger along the top and the one along the bottom, both hooked over the mouth
const hand = f => {
  // the longest finger, along the whole rib, and its claw into the gold of the mouth
  shaft(f, [[-23, -3], [-22, -13], [-27, -19], [-42, -19.6], [-57, -19.4]], 3, 2.4, 4); shaft(f, [[-56, -19.6], [-61, -18], [-62, -13], [-60.6, -8]], 3, 1, 4); knob(f, -26, -18, 2.4); knob(f, -42, -19.6, 2); knob(f, -58, -19, 2); f.l("B1", [[-60.6, -8], [-60.6, -3]], 1.4, 1)
}
const stone = (f, {gem}) => {
  const [x, y] = GEM, W = ["R0", "R1", "R2", "R3", "E2", "E3"], up = Math.round(gem * 3), t = n => W[Math.min(5, n + up)], at = q => q.map(([a, b]) => [x + a, y + b])
  // the hole it sits in: torn, the steel bent up at its edge
  f.p("K", at([[-13, .6], [-10, -5], [-6, -6.6], [6, -6.6], [11, 0], [6, 6.6], [-5, 6.6], [-9, 4.4]])); f.p("G3", at([[-13.6, 0], [-9.6, -5.6], [-10, -2]])); f.p("G3", at([[-6, 7.4], [-11.4, 3.4], [-8, 3.4]])); f.p("B1", at([[-11.4, 0], [-8, -4.6], [-4, -5.8], [5.6, -5.8], [10, 0], [5.6, 5.8], [-4.4, 5.8], [-8.6, 3]]))
  f.p("K", at([[-9.8, 0], [-4.6, -5], [4.6, -5], [9.6, 0], [4.6, 5], [-4.6, 5]])); f.p(t(0), at([[-8.8, 0], [-4, -4.2], [4, -4.2], [8.6, 0], [4, 4.2], [-4, 4.2]])); f.p(t(2), at([[-8.8, 0], [-4, -4.2], [4, -4.2], [2.6, -1.4], [-3.6, -1.4]])); f.p(t(1), at([[-8.8, 0], [-3.6, -1.4], [2.6, -1.4], [3.6, .4], [2, 2], [-3.6, 2]])); f.p(t(3), at([[-8, -.4], [-4, -4.2], [-1, -4.2], [-4, -1.4]])); f.r(gem > .3 ? "E3" : "R3", x - 5, y - 3, x - 4, y - 3)
}
const claws = f => {
  // three talons round the stone, as round something alive: none of them closes the circle, all of them press in
  shaft(f, [[-23, -2.4], [-28, .4], [-33, -.4], [-35.4, -4.4]], 3, 1, 4); knob(f, -29.4, 0, 1.8)
  shaft(f, [[-23, -4], [-24, -13], [-31, -17], [-38, -16.4], [-41.6, -11]], 3, 1, 4); knob(f, -31, -16.6, 2)
  shaft(f, [[-23, -4], [-26, -8.6], [-29, -9.6], [-33, -8.4]], 3, 1, 4); knob(f, -26.6, -9, 1.6); knob(f, -23, -4, 3)
}
// ---- the elbow: the round end of one bone in the hollow of the other, its point standing out below, and the sinews over it. tear: up to a half they only stretch, then the threads part one after the other
const elbow = (b, f, tear) => {
  // what's left of the skin of its wing, between upper arm and forearm
  const u = [12, 13.4], v = f.at([-19, -1]), m = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; b.p("K", [u, v, f.at([-17, 6]), [-9, 13], [2, 14]]); b.p("B0", [[u[0] - 2, u[1]], [v[0] + 1, v[1] + 1.4], f.at([-15.6, 6]), [-8, 13], [2, 13.6]]); for (const k of [.3, .62]) b.l("B1", [[u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k + 1], [-6 - 5 * k, 13 - 3 * k]], 1.4, 1)
  // a round end in a hook of bone, whose point stands out below
  const K = [[-17, 11], [-17, 17], [-13.4, 22], [-7, 24], [-1, 26.6], [-3, 21], [-8, 20.4], [-12, 17], [-13, 11]]; f.p("K", K.map(([x, y]) => [HINGE[0] + (x - HINGE[0]) * 1.14, HINGE[1] + (y - HINGE[1]) * 1.14]), 3); f.p("C1", K, 3); f.p("C2", [[-16.6, 11], [-16.4, 16.6], [-13, 21], [-8, 22.4], [-11, 19.6], [-13.4, 16], [-14, 11]], 3); knob(b, ...HINGE, 4.4); b.o("C3", -10.4, 14.4, 1.2)
  b.l("K", [u, v], 5); b.l("T1", [u, v], 3); b.l("T2", moved([u, v], 0, -.7), 1.2); const l = Math.hypot(v[0] - u[0], v[1] - u[1]), d = [(u[0] - v[0]) / l * 5, (u[1] - v[1]) / l * 5]; fan(b, u, d); fan(b, v, [-d[0], -d[1]])
}
// which: only for the old calls. aim: where it points, 0 level and to the left. open: by how many degrees it's broken open. star: how far the six stand out. cock, pull: hammer and trigger. load: how many are in it. lit: the fire. beat: 0 to 1, how full its heart is
// gem: how bright the stone is, 0 dark, 1 brightest. crack: 0 whole, 1 split along the barrel with the light standing in it. tear: 0 to 1, the sinew over the hinge
// part: "back" what stays in his hand, "sinew" over the joint, "fore" what tips, "over" the ribs round the drum; without it all of it. only: "steel" or "body", for looking. from: which place of the gun lies at 0, 0; without it that's the front of the drum on its axle
export const smith = (which, {aim = 0, open = 0, star = 0, cock = 0, pull = 0, load = 6, lit = 1, beat = 0, gem = 0, crack = 0, tear = 0, part, only, from = [0, 0]} = {}) => {
  const s = new Sheet(200, 200, 130, 95); s.turn(...from, aim, 1, -from[0], -from[1]); const b = pen(s, HINGE, 0), f = pen(s, HINGE, -open), is = (p, k, draw) => { if ((!part || part === p) && (!only || only === k)) draw() }
  is("back", "steel", () => steelBack(b)); is("back", "body", () => { trigger(b, pull); grip(b); heart(b, beat, lit); skull(b, cock, lit); upper(b); if (open) ribs(b, 0, 1) })
  is("fore", "steel", () => steelFore(f, {fire: gem, load})); if (open > 14) is("fore", "steel", () => face(f, 17, 10, load, star)); is("fore", "body", () => { forearm(f); hand(f); stone(f, {gem, crack}); claws(f) })
  is("sinew", "body", () => elbow(b, f, tear)); if (!open) is("over", "body", () => ribs(b, gem * .6)); return done(s)
}
// Where he holds it, and from there, without its tilt: its mouth, the hinge, the middle of the drum and its back, the stone, and where the elbow bleeds. tips: by how many degrees it breaks open
export const FIST = [42, 17], TIPS = 36
export const places = () => { const at = ([x, y]) => [x - FIST[0], y - FIST[1]]; return {mouth: at([-65, -9.5]), hinge: at(HINGE), wound: at([-8, 12]), drum: at([8, 0]), face: at([17, 0]), gem: at(GEM), tips: TIPS} }
