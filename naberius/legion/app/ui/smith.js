// His gun: a revolver that breaks open at the top, as the old ones of Smith & Wesson do, and a bat that was forced into it alive. Take the bat away and a whole revolver of steel is left; take the steel away and one sees the bat from its hand to its tail.
// Its arm is the hinge: the upper arm is bolted under the drum, the elbow is where the gun breaks, the forearm goes up the step to the barrel, and its hand is nailed to the barrel and holds the stone. Its ribs clutch the drum, between them its heart is squeezed, its spine is the back of the grip, its skull is the hammer: whoever cocks it tears its jaws open.
// Learned from photographs and patents of the No 3 (hinge, latch, star, the hump behind the hammer), from plates of the elbow, the wrist and the spine (a tendon goes over the joint and spreads into the bone like a fan, a strap holds it down), all in the notes; drawn anew
import {MAT as M, Sheet, smooth, grain} from "./paint.js"
const R = Math.PI / 180
//   K black, G steel from dark to light, L the hard light, C bone, T sinew, B flesh and blood, A gold (only the mouth, the butt and the nails), NO air, P its hide while it still has one, in the black of the bats up there, and PR the pale line round that
export const TONES = {K: "09070b", G0: "17141d", G1: "2f2939", G2: "51485f", G3: "857a97", L: "c6bbd0", C0: "6e5a5c", C1: "b09c92", C2: "e2d5bc", C3: "f6eedc", B0: "430a16", B1: "8e0f1d", B2: "d3213a", A0: "523818", A1: "85602f", A2: "b08638", A3: "d9ae4f", A4: "f0cb6c", T0: "6a2c30", T1: "8c4650", T2: "cf9a92", D0: "3a2e39", D1: "66545f", D2: "8f7c84", D3: "b5a3a2", M0: "340a12", M1: "6a0f1c", M2: "9a2430", H0: "121017", H1: "262230", S0: "2c0a14", S1: "54182a", S2: "8c3044", S3: "cc6272", S4: "ffb4a8", R0: "3c0716", R1: "7c0a26", R2: "c8143c", R3: "ff6a80", NO: "000000", P0: "0f0d12", P1: "17141b", P2: "211e28", P3: "3a3242", PR: "655d76"}
const KEYS = Object.keys(TONES), RGB = Object.values(TONES).map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))), BASE = 200, NO = BASE + KEYS.indexOf("NO"), PELT = BASE + KEYS.indexOf("P0"), A = KEYS.indexOf("A0")
const INK = {...Object.fromEntries(KEYS.map((k, i) => [k, [BASE + i, 0]])), E0: [M.ember, -2.6], E1: [M.ember, 0], E2: [M.ember, 2.4], E3: [M.ember, 4.6]}
// A pen that knows one place the gun turns about. turned: the same pen, and what it draws also turns about a place of its own
const pen = (s, [cx, cy], deg, size = 1, on) => {
  const c = Math.cos(deg * R) * size, n = Math.sin(deg * R) * size, own = ([x, y]) => [cx + (x - cx) * c - (y - cy) * n, cy + (x - cx) * n + (y - cy) * c], at = on ? q => on(own(q)) : own
  return {at, s, deg, turned: (place, deg, size, [dx, dy] = [0, 0]) => pen(s, place, deg, size, ([x, y]) => at([x + dx, y + dy])),
    p(what, q, sm = 0) { const [m, lift] = INK[what]; s.poly((sm ? smooth(q, sm) : q).map(at), m, {flat: true, lift}) },
    r(what, x0, y0, x1, y1) { this.p(what, [[x0 - .5, y0 - .5], [x1 + .5, y0 - .5], [x1 + .5, y1 + .5], [x0 - .5, y1 + .5]]) },
    o(what, x, y, rx, ry = rx) { this.p(what, Array.from({length: 28}, (_, i) => [x + rx * Math.cos(i / 14 * Math.PI), y + ry * Math.sin(i / 14 * Math.PI)])) },
    l(what, q, w = 1, end = w, sm = 0) { const [m, lift] = INK[what], v = (sm ? smooth(q, sm, false).concat([q.at(-1)]) : q).map(at).map(([a, b]) => [a + .5, b + .5]); s.line(v, v.map((_, i) => w + (end - w) * i / Math.max(1, v.length - 1)), m, {lift}) }
  }
}
// The numbers become colours; what was cut out is air again. Along the upper edge lies his light, broken here and there, and round all of it one black line; only light has none
const done = s => {
  const {w, h, data: d} = s, full = i => d[i * 4 + 3] > 0 && d[i * 4] !== NO, hard = i => full(i) && d[i * 4] >= BASE, put = (i, k) => { d[i * 4] = BASE + KEYS.indexOf(k); d[i * 4 + 1] = d[i * 4 + 2] = 128; d[i * 4 + 3] = 128 }, up = [], round = []
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (full(i)) { const m = d[i * 4] - BASE; const over = d[(i - w) * 4 + 3] ? 1 : 0, below = d[(i + w) * 4] - BASE; if (!full(i - w) && m >= over && m < 5 && !(below >= A && below < A + 5) && grain(x - s.ox + 100 >> 1, 3) < .86) up.push(i) } else if (!d[i * 4 + 3] && (hard(i - 1) || hard(i + 1) || hard(i - w) || hard(i + w))) round.push(i) }
  for (const i of up) put(i, "G3"); for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] && d[i * 4] === NO) d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = d[i * 4 + 3] = 0; for (const i of round) { const n = [i - 1, i + 1, i - w, i + w].filter(hard).map(j => d[j * 4]).filter(m => m < BASE + KEYS.length), pale = n.filter(m => m === PELT + 4); if (!pale.length) put(i, n.some(m => m >= PELT) ? "PR" : "K") }
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] && d[i] >= BASE && d[i] < BASE + KEYS.length) { const c = RGB[d[i] - BASE]; d[i] = M.picture; d[i + 1] = c[0]; d[i + 2] = c[1]; d[i + 3] = Math.max(1, c[2]) }
  return s.straight()
}
const moved = (q, dx, dy) => q.map(([x, y]) => [x + dx, y + dy])
//   the same line, a little to its side
const beside = (q, d) => q.map(([x, y], i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - (b[1] - a[1]) / l * d, y + (b[0] - a[0]) / l * d] })
// ---- what it's made of
//   cut into the steel with a graver: a dark line with a light lower edge
const cutline = (p, q, sm = 4, fire) => { p.l("G3", moved(q, 0, 1), 1, 1, sm); p.l(fire || "K", q, 1, 1, sm) }
const shaft = (p, q, w, end = w, sm = 5, [low, high] = ["C1", "C2"]) => { p.l("K", q, w + 2, end + 2, sm); p.l(low, q, w, end, sm); if (w > 1.6) p.l(high, moved(q, -.2, -.6), w - 1.2, Math.max(1, end - 1.2), sm) }
const knob = (p, x, y, r, [low, high] = ["C1", "C2"]) => { p.o("K", x, y, r + 1); p.o(low, x, y, r); p.o(high, x - .4, y - .6, r - .7) }
//   muscle: dark, and its fibres run its whole length
const meat = (p, q, w, end, sm = 5) => { p.l("K", q, w + 2, end + 2, sm); p.l("M0", q, w, end, sm); p.l("M1", beside(q, w * .12), w * .74, end * .7, sm); for (const k of w > 5 ? [.34, .06] : [.2]) p.l("M2", beside(q, w * k), 1, 1, sm); if (w > 5) p.l("M0", beside(q, w * .2), 1, 1, sm) }
//   sinew: pale, taut, with a dark line under it, and where it holds on it spreads like a fan
const sinew = (p, q, w = 2, sm = 4) => { p.l("K", q, w + 1.6, w + 1.6, sm); p.l("T1", q, w, w, sm); p.l("T2", moved(q, 0, -.5), 1, 1, sm) }
const fan = (p, [x, y], [dx, dy], n = 3) => { for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) * .55; p.l(i % 2 ? "T1" : "T2", [[x, y], [x + dx - dy * k, y + dy + dx * k]], 1) } }
//   a nail through it into the steel, and what runs out under it
const nail = (p, x, y, drip = 4) => { for (const [a, c] of [[-4, -1.6], [3.6, -2], [4, 1.6], [-3.4, 2]]) p.l("K", [[x, y], [x + a, y + c]], 1); p.r("K", x - 2, y - 2, x + 1, y + 1); if (drip) { p.l("B1", [[x, y + 2], [x, y + drip]], 1.6, 1); p.r("B2", x, y + drip, x, y + drip) } p.r("A1", x - 1, y - 1, x + 1, y + 1); p.r("A3", x - 1, y - 1, x, y); p.r("A4", x - 1, y - 1, x - 1, y - 1) }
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
  const d = Math.round(3 * star), e = 7.6; p.o("K", x, 0, e + 1, h + 1.6); p.o("G2", x, 0, e, h + .6); p.o("K", x + d, 0, e + 1, h + .8); p.o("G3", x + d, 0, e, h - .2); p.o("G1", x + d + .6, .6, e - .8, h - 1.2)
  // six bullets of blood stand a little out of it, the far ones first. What isn't loaded is a round hole of its own, with a rim of lighter steel, so one sees what is missing
  const six = Array.from({length: 6}, (_, i) => { const a = (i + .5) / 3 * Math.PI; return [x + d + 4.4 * Math.cos(a), (h - 3.8) * Math.sin(a), i] }).sort((a, b) => a[0] - b[0]), out = 2 * star, none = six.filter(q => q[2] >= load)
  for (const [u, v] of none) p.o("G2", u, v, 2.7, 3); for (const [u, v] of none) { p.o("K", u, v, 1.7, 2.1); p.r("L", Math.round(u) + 1, Math.round(v) + 2, Math.round(u) + 1, Math.round(v) + 2) }
  for (const [u, v, i] of six) { if (i >= load) continue; p.o("K", u, v, 2.6, 3); p.l("K", [[u, v], [u + out, v]], 6); p.o("B1", u + out - 1, v, 1.8, 2.2); p.o("E1", u + out, v, 1.8, 2.2); p.r("E3", Math.round(u + out) - 1, Math.round(v) - 1, Math.round(u + out) - 1, Math.round(v) - 1) }
}
// ---- the steel that stays in his hand: strap, shield, frame, grip, guard, and the hammer under the skull
const HUMP = [[31, 0], [36, 0], [41, 3], [46, 9.6], [50, 18], [52.6, 27], [54, 35], [54, 40.4], [41, 40.4], [40.6, 33], [37.6, 23.6], [32.6, 15], [26, 11]]
//   has: only while it's being made, then its pieces come one after the other
const WHOLE = {guard: 1, strap: 1, frame: 1, hump: 1}
const steelBack = (b, has = WHOLE) => {
  const y = 18, G = (a, c) => [[4 + a, y - 1], [6 + a, y + 5 - a * .6], [11 + a * .6, y + 9 - a], [19, y + 10 - a], [25 - a * .6, y + 8 - a], [29 - a, y + 3 - a * .6], [30 - a, y - 1]].map(([u, v]) => [u, v + c]); if (has.guard) { b.p("K", G(-1.2, 0), 4); b.p("G2", G(0, 0), 4); b.p("G1", [[12, y + 8.6], [19, y + 9.6], [25, y + 7.6], [29, y + 2.6], [27, y + 2], [24, y + 6], [19, y + 7.6], [12, y + 7]], 3); b.p("NO", G(2.4, 0), 4) }
  if (has.strap) { b.r("K", -8, 12, 23, 18); b.r("G1", -8, 13, 22, 17); b.r("G3", -2, 13, 20, 13); b.r("G0", -8, 17, 22, 17) }
  if (has.frame) { b.p("K", [[21, 4], [23, -10], [29, -13], [35, -18], [37, -17], [33, -9], [31, 4]]); b.p("G2", [[22, 3], [24, -9.4], [29.6, -12], [35, -16.6], [32, -9], [30, 3]]) }
  if (has.hump) { b.p("G1", HUMP, 5); b.p("G0", [[34, 7], [38.6, 5.6], [43, 11], [47.4, 19], [50.4, 29], [51.4, 36], [42.4, 36], [42, 32], [38.6, 22], [32.6, 13]], 4); butt(b, 40, 57, 37) }
  if (has.frame) { b.p("G1", [[19.5, -10.5], [23.5, -10.5], [24.4, -1], [30, .5], [36, 1], [38, 4], [33, 12], [29, 16.5], [19.5, 17]]); b.p("G2", [[19.5, -10.5], [23.5, -10.5], [24.4, -1], [30, .5], [36, 1], [30, 2.4], [23, 1], [21.4, -6], [19.5, -6]]) }
}
//   its trigger is a finger bone
const trigger = (b, pull) => { const y = 18, T = [[19, y - 1], [20 - pull, y + 2], [18 - 1.6 * pull, y + 5], [15.4 - 2 * pull, y + 6.4]]; b.l("K", T, 4, 2, 4); b.l("C1", T, 2.6, 1, 4); b.l("C2", moved(T, -.6, 0), 1, 1, 4) }
//   his own first finger on it: it comes from the fist, which the room draws, so where it leaves that it has no edge. It lies before his hand, and stays when the gun is broken open
const finger = (b, pull) => {
  const d = 2 * pull, Q = [[33.4, 10.6], [27.6, 9.8], [23.4 + d * .6, 12.6], [20.4 + d, 17]]; b.r("NO", 30, 2, 40, 18); b.l("PR", Q.slice(1), 6.4, 5); b.l("P1", Q, 5.4, 3.6); b.l("P2", moved(Q, -.4, -.8), 2.6, 1.6); b.l("K", [[25.4 + d * .6, 10], [27, 13]], 1)
  b.l("K", [[20.2 + d, 17.4], [18.6 + d, 20.4], [15.8 + d, 23]], 3.6, 2); b.l("C2", [[20.2 + d, 17.4], [18.6 + d, 20.4], [16.2 + d, 22.6]], 2.2, 1); b.l("C3", [[19.4 + d, 17.6], [18 + d, 20]], 1)
}
// ---- its spine is the back of the grip, its flesh is wound round it, and three bands of steel hold it, too tight
const SPINE = [[39.6, -7], [42.6, 0], [46, 7], [49, 14], [51.2, 21], [52.8, 28]]
const grip = (b, bands = 3, e = 0) => {
  b.p("K", [[31, 6], [38, 0], [44, 4], [48.6, 11.4], [52.6, 21], [54.6, 31], [55, 36], [40.6, 36], [40.4, 32], [37, 23], [31.4, 15]], 4); b.p("B0", [[32, 7], [38, 1], [43.4, 5], [47.6, 12], [51.4, 21], [53.4, 31], [53.6, 36], [41.8, 36], [41.6, 31.6], [38, 22.4], [32.4, 14.4]], 4)
  const F = [[37, 3], [42, 12], [45.6, 22], [47.6, 36]]; for (const [t, d, w] of [["B1", 3.4, 3.4], ["B1", -1.4, 3], ["B2", 4.2, 1], ["B2", .8, 1], ["B2", -2.4, 1], ["B0", 2, 1]]) b.l(t, beside(F, d), w, w, 4)
  // each joint a block with a short spur, a disc of flesh between one and the next
  for (const [x, y] of SPINE) { b.p("K", moved([[-3.6, -3.4], [2.6, -3.4], [8 + e, 1.6], [7.4 + e, 3.4], [2.6, 3.4], [-3.6, 3.4]], x, y)); b.p("D2", moved([[-2.6, -2.4], [2, -2.4], [6.8 + e, 2], [6 + e, 2.4], [-2.6, 2.4]], x, y)); b.p("D3", moved([[-2.6, -2.4], [2, -2.4], [4, -.6], [-2.6, -.6]], x, y)); b.p("D1", moved([[-2.6, 1], [5.6 + e, 1], [6.6 + e, 2.4], [-2.6, 2.4]], x, y)); b.r("B1", x - 2, y + 3, x + 1, y + 4) }
  for (const [x0, y0, x1, y1] of [[32, 17, 47, 10], [36.6, 25, 51, 18.6], [39.6, 33, 53.6, 27]].slice(3 - bands)) { b.l("K", [[x0, y0], [x1, y1]], 4.8); b.l("G1", [[x0, y0], [x1, y1]], 3); b.l("G3", [[x0 + .4, y0 - 1], [x1, y1 - 1]], 1); b.l("L", [[x0 + 3, y0 - 2.4], [x0 + 7, y0 - 4.2]], 1) }
}
// ---- its skull is the hammer. The lower jaw is held down by the sinew that goes into the grip; the thumb pulls the rest back
const skull = (b, cock, lit) => {
  const h = b.turned(JAW, 25 * cock, .92), j = b.turned(JAW, -9 * cock, .92), up = q => moved(q, 0, -2)
  // its neck: two sinews and the windpipe, pulled long
  b.p("K", [[30, -9], [39, -15], [43, -4], [38, 3], [28, 2]]); b.p("B0", [[31, -8], [38, -13], [41.6, -4], [37, 2], [29, 1]]); b.l("B1", [[37, -12], [38, -4], [35, 3]], 2); b.l("B2", [[38.4, -11], [39.4, -4], [37, 2]], 1)
  // the throat behind the jaws, and the tongue
  b.p("K", [j.at([18, -10]), h.at([19, -15]), h.at([34, -16]), [39, -12], [35, -6], j.at([30, -7])]); b.p("B0", [j.at([20, -10]), h.at([21, -15]), h.at([34, -16]), [38, -12], [34, -7]]); if (cock > .3) { const T = [[33, -11], j.at([28, -13]), j.at([23, -13.6]), j.at([20.6, -16.4])]; b.l("K", T, 4.4, 2.6, 4); b.l("B1", T, 3, 1.4, 4); b.l("B2", moved(T, 0, -.8), 1, 1, 4) }
  j.p("K", up([[37.6, -15], [38.4, -8.6], [33, -3.6], [21, -3.4], [16, -6], [16, -9.4], [19, -9], [31, -9.6], [33, -15]])); j.p("C1", up([[36.4, -14], [37, -9], [32.4, -4.6], [21.4, -4.4], [17.2, -6.4], [17.4, -8], [31.6, -8.6], [34, -14]])); j.p("C2", up([[36, -14], [35.6, -9.6], [31.6, -6.6], [17.8, -6.6], [17.8, -8], [31.6, -8.6], [34, -14]]))
  const tooth = (p, x, y, w, l, K) => { if (K) p.p("K", up([[x - w / 2 - 1, y], [x - .4, y + l + 1.4 * Math.sign(l)], [x + w / 2 + 1, y]])); p.p(K ? "C3" : "C1", up([[x - w / 2, y], [x - .2, y + l], [x + w / 2, y]])) }
  for (const x of [21.4, 24, 26.6]) tooth(j, x, -7.4, 2.6, -2.4); tooth(j, 27, -7, 2.8, -4.4, 1)
  h.p("K", up([[24, -10], [17.6, -11], [17.4, -16.6], [21.4, -20.6], [25.4, -22], [29, -27], [31, -34.6], [34.6, -29], [42.4, -32.6], [41, -24], [40, -16.6], [36.6, -11], [32.6, -11]]))
  h.p("G1", up([[29.6, -26], [31.4, -32], [33.6, -28]])); h.p("B1", up([[31, -26], [31.6, -30], [32.6, -27.4]])); h.p("G1", up([[35, -27.6], [41, -31], [39.4, -23]])); h.p("B1", up([[37, -26.6], [40, -29], [38.8, -24]]))
  h.p("C1", up([[18.6, -12.4], [18.6, -16], [22, -19.4], [26, -20.6], [30, -26], [35, -27], [38.6, -23.6], [38.8, -17.4], [35.4, -13], [32, -12], [31, -14.4], [26, -14.4], [24, -12.4]])); h.p("C2", up([[18.6, -14.4], [22, -19.4], [26, -20.6], [30, -26], [35, -27], [37, -24], [36, -20], [32.6, -17], [25, -16], [21, -14]]))
  h.p("K", up([[24.6, -17.6], [27, -20.6], [32.4, -22.6], [32.8, -18.4], [29.6, -16.2]])); h.p(lit ? "E1" : "B0", up([[26, -18], [28, -19.8], [31.6, -21], [31.6, -18.6], [29.2, -17.2]])); if (lit) h.r("E3", 29, -21, 30, -21); h.l("C3", up([[25.6, -21], [29, -24], [33, -24.4]]), 1.4); h.p("K", up([[19.6, -16.6], [21.6, -18], [21.6, -15.8]]))
  // its cheek, torn down to the strings that still hold the jaw
  h.p("B0", up([[33, -16.6], [37.6, -19], [38, -13.6], [34, -11.6]])); h.p("B1", up([[34, -16], [37, -18], [36.8, -14], [34.8, -12.8]]))
  for (const x of [23.4, 26]) tooth(h, x, -14.6, 2.6, 3.4); tooth(h, 20.2, -14, 3.2, 8.4, 1); tooth(h, 29.6, -15, 3, 6.4, 1); tooth(j, 17.9, -6.6, 3.2, -7.6, 1)
  for (const [u, v] of [[[33, -15.6], [32, -10]], [[30.6, -16], [29, -10.6]]]) { b.l("K", [h.at(u), j.at(v)], 2.4); b.l("T1", [h.at(u), j.at(v)], 1.2) }
  // the sinew from the jaw down into the grip: that's what cocking pulls at
  const J = [j.at([34.6, -8]), [35, 3], [34, 12]]; b.l("K", J, 4.4, 4.4); b.l("T1", J, 2.6, 2.6); b.l("T2", moved(J, -.6, 0), 1); fan(b, [34, 11], [1.4, 5])
}
// ---- its heart, squeezed between the ribs, and the ribs round the drum. squeeze: 1 when the stone pulses
const heart = (b, beat, lit) => { const z = 1 + .16 * beat; b.p("K", [[19, -2], [34, -6], [40, 10], [34, 16], [20, 15]]); b.p("M0", [[20, -1], [33, -5], [39, 9], [34, 15], [21, 14]]); for (const [x0, y0, x1, y1] of [[35, -1, 32, 4], [32, 8, 29, 11], [36, 8, 33, 11], [28, 9, 26, 12]]) b.l("M2", [[x0, y0], [x1, y1]], 1); b.p("K", [[18.6, 1], [22, -4], [27, -3.6], [32.6, -4.4], [33.4, 2], [28, 8], [21, 7]], 3); b.p("B1", [[19.8, 1], [22.4, -3], [27, -2.6], [31.6, -3.4], [32.2, 1.6], [27.6, 6.8], [21.8, 6]], 3); if (lit) { b.o("E0", 25.8, 1.4, 5.6 * z, 4.2 * z); b.o("E1", 25.2, 1, 4 * z, 3 * z); b.o("E2", 24.4, .4, 2 * z, 1.4 * z) } }
const RIBS = [[[41.6, -1], [35, -3.4], [24, -3], [14, .8]], [[44, 7], [36, 5.4], [24, 6.4], [13, 10]], [[46.4, 13], [39, 11], [33, 11.8]], [[30, 13.4], [25, 13.8], [18, 15.4]]]
const ribs = (b, squeeze = 0, open = 0) => { for (const [i, q] of RIBS.entries()) { const v = q.map(([x, y], n) => [x + open * n * n * .6 - squeeze * n * .4, y - open * n * (2 - i) * 1.3]), [x, y] = v.at(-1)
  shaft(b, v, i < 3 ? 3.4 : 2.6, i === 2 ? 3 : 1.6, 5, ["D1", "D3"])
  // where the drum turns it has worn a notch into them
  if (!open && i < 2) { b.p("K", [[17, y - 5.4], [19.4, y - 5.4], [18.4, y - 2.6]]); b.p("C2", [[x + .4, y - 1.2], [x - 2.6, y + 1], [x + .4, y + 1]]) }
  // the lowest one has given way: splinters, and the marrow in between
  if (i > 1) { const [u, w, d] = i === 2 ? [x, y, -1] : [v[0][0], v[0][1], 1]; b.p("K", [[u, w - 3], [u + 3.6 * d, w - 1.6], [u + 1.4 * d, w + .6], [u, w + 3]]); b.p("C2", [[u - d, w - 1.6], [u + 2.6 * d, w - 1.4], [u + .4 * d, w + .4], [u - d, w + 1.4]]) } } }
// ---- the steel that goes THROUGH the body: the plate over its back, through whose slots the ribs come out, and the blade in its forearm. hole: only what's left of the body where they were
const swell = (p, x, y) => { p.o("K", x, y, 3, 3.4); p.o("B1", x, y, 2.2, 2.8); p.l("B2", [[x - 1, y - 2], [x + 1, y - 2.4]], 1); p.p("L", [[x + 1.4, y - 3.4], [x - 1.6, y - 4.4], [x + 1, y - 2]]); p.p("G3", [[x + 1.4, y + 3.4], [x - 1.4, y + 4], [x + 1, y + 2]]) }
const plate = (b, hole) => {
  const O = [[33.4, -4], [38, -3], [42, 6], [44.4, 13], [39.4, 16.4], [36, 8]]; if (hole) return b.p("NO", O, 3)
  for (const [x, y] of [[34, -2], [37, 4], [39.4, 10.4]]) swell(b, x, y); b.p("K", [[32.4, -5.4], [38.6, -4.4], [43, 5.4], [45.6, 13.4], [39.4, 17.8], [35, 9]], 3); b.p("G1", O, 3); b.p("G2", [[33.8, -3.6], [37, -3], [40.6, 6], [42.4, 12], [40, 13], [36.8, 6.6]], 3); b.l("L", [[34.6, -2.6], [37.4, 4.6], [39.6, 10]], 1); for (const [x, y] of [[36.6, -1.6], [42, 12.6]]) { b.r("K", x - 1, y - 1, x + 1, y + 1); b.r("A3", x - 1, y - 1, x, y) }
}
const blade = (f, hole) => {
  const O = [[-26, 8], [-23.6, 11.6], [-10.6, 4.4], [-13, .8]]; if (hole) return f.p("NO", O)
  f.p("K", [[-27.6, 7.8], [-23.8, 13], [-9.2, 4.8], [-12.8, -.6]]); f.p("G1", O); f.p("G3", [[-25.4, 7.8], [-13, .8], [-12.2, 2.2], [-24.6, 9]]); f.l("L", [[-23, 6.8], [-17, 3.4]], 1); for (const [x, y] of [[-21, 11.4], [-16.6, 9]]) { f.l("B1", [[x, y], [x, y + 5]], 1.4, 1); f.r("B2", x, y + 5, x, y + 5) }
}
// ---- its upper arm, bolted under the drum
const upper = b => {
  shaft(b, [[14, 15], [4, 15.4], [-5, 16]], 4, 4.4, 3, ["D1", "D3"]); meat(b, [[32, 11], [25, 13], [16, 15], [7, 15.6], [1, 15]], 9, 3.4, 3); nail(b, 0, 16, 7)
  // a rest of its hide on the shoulder, the edge turned up
  b.p("K", [[38, 6.6], [31, 8], [26, 12], [24.6, 17], [33, 18], [39, 17]]); b.p("H1", [[37, 8], [31.4, 9.4], [27, 13], [26, 16], [32, 16.6], [38, 16]]); b.p("H0", [[37, 10], [32, 11.4], [29, 15.8], [32, 16.6], [38, 16]]); b.l("G3", [[36, 8], [31.4, 9.4], [27, 13]], 1); b.l("M2", [[36, 7], [31, 8.2], [26, 12.4]], 1)
}
// ---- the steel that tips: rib, barrel, step, strap
//   has: as above. all: the rib and the barrel, the strap over the drum, the step, the drum, and the hole with the stone's veins
const ALL = {tube: 1, top: 1, step: 1, drum: 1, hole: 1}
const steelFore = (f, {fire, load}, has = ALL) => {
  if (has.tube) { f.r("K", -60, -18, -5, -14); f.r("G1", -59, -17, -5, -14); f.r("G2", -59, -17, -5, -16); } if (has.top) { f.p("K", [[-11, -18.5], [-7, -21], [17, -21], [21.5, -18], [21.5, -11], [-11, -13]]); f.p("G1", [[-10, -17.5], [-6.6, -20], [16.6, -20], [20.5, -17.4], [20.5, -14], [-10, -14]]); f.p("G2", [[-10, -17.5], [-6.6, -20], [16.6, -20], [20.5, -17.4], [18, -17], [-8, -17]]); f.l("L", [[-4, -19], [8, -19]], 1) }
  if (has.tube) { f.r("K", -61, -15, -6, -3); f.r("G1", -60, -14, -7, -4); f.r("G2", -60, -14, -7, -9); f.r("L", -56, -13, -9, -13); f.r("G0", -60, -5, -7, -4); band(f, -64, -59, -16, -3) }
  if (has.step) { f.p("K", [[-40, -3.5], [-32, .5], [-26, 6.5], [-19, 12], [-15, 18], [-6.5, 18], [-6.5, -3.5]]); f.p("G1", [[-37, -3.5], [-31, -.5], [-25, 5.5], [-18, 11], [-14.4, 17], [-7.5, 17], [-7.5, -3.5]]); f.p("G2", [[-20, -3.5], [-7.5, -3.5], [-7.5, 9.5], [-12, 9.5]]) }
  if (has.drum) { f.r("NO", -7, -13, 18, 11); f.r("K", -7, -1, 19, 1); f.r("G2", -7, 0, 19, 0); drum(f, -2, 18, 12, load) }
  if (has.tube) { f.p("K", [[-57, -17], [-56, -21.5], [-51, -21.5], [-46, -17]]); f.p("G2", [[-56, -17], [-55, -20.5], [-52, -20.5], [-48.6, -17]]) } if (!has.hole) return
  // the hole the stone sits in, torn into the barrel, its edges bent up, and the ones for the bolts
  { const at = q => q.map(([a, b]) => [GEM[0] + a, GEM[1] + b]); f.p("K", at([[-13, .6], [-10, -5], [-6, -6.6], [6, -6.6], [11, 0], [6, 6.6], [-5, 6.6], [-9, 4.4]])); f.p("G3", at([[-13.6, 0], [-9.6, -5.6], [-10, -2]])); f.p("G3", at([[-6, 7.4], [-11.4, 3.4], [-8, 3.4]])); f.p("L", at([[8, -4.6], [13, -4], [10, -1.6]])); for (const x of [-47, -33]) f.r("K", x - 1, -18, x + 1, -16) }
  // the engraving runs out of the stone like veins, forwards to the mouth and back to the drum. When the stone pulses, its fire goes through them
  const E = fire > .8 ? "E2" : fire > .5 ? "E1" : fire > .2 ? "E0" : null
  for (const q of [[[-46, -9], [-50, -10.4], [-58, -10]], [[-49, -9.6], [-52, -6.4], [-57, -6]], [[-21, -10], [-15, -10.6], [-8, -9.6]], [[-17, -10.4], [-14, -7], [-8, -6.4]], [[-14, -7], [-12, -2], [-13, 2], [-10, 8]]]) cutline(f, q, 3, E)
}
// ---- its forearm on the step: two bones, the flesh of it torn back to the elbow, the sinews to its fingers still taut
const forearm = f => {
  // the hide of it hangs down in rags
  f.p("K", [[-25, -1], [-28, 5], [-26, 9.6], [-24, 8], [-22.6, 15.6], [-19.6, 12.6], [-17, 21], [-14, 17], [-12, 23], [-9, 18], [-14, 6]]); f.p("H1", [[-24.6, 1], [-26.8, 5], [-25.6, 7], [-23.2, 6], [-22, 12.6], [-19.4, 10.6], [-16.8, 18], [-14, 14.6], [-12, 19.8], [-10, 16], [-15, 6]]); f.l("B1", [[-24.6, 2], [-20, 9], [-14, 15]], 1)
  shaft(f, [[-12, 17], [-17, 9.4], [-23, -1.6]], 3, 2.6, 3, ["D1", "D3"]); meat(f, [[-12.6, 14], [-17, 7], [-22, -2]], 8, 3.6, 3)
}
//   the long finger along the top and the one along the bottom, both hooked over the mouth
const hand = f => {
  // the longest finger, along the whole rib, bolted down at each joint, and its claw in the gold of the mouth
  shaft(f, [[-23, -3], [-22, -13], [-27, -19], [-42, -19.6], [-57, -19.4]], 3, 2.6, 4); shaft(f, [[-56, -19.6], [-61, -18], [-62, -13], [-60.6, -8]], 3, 1, 4); knob(f, -26, -18, 2.4); knob(f, -58, -19, 2); f.l("B1", [[-60.6, -8], [-60.6, -3]], 1.4, 1); nail(f, -47, -19, 9); nail(f, -33, -19, 0)
}
const stone = (f, {gem, crack, gulp = 0}) => {
  const [x, y] = GEM, z = 1 + .14 * gulp, step = gem > .85 ? 3 : gem > .4 ? 2 : gem > .15 ? 1 : 0, at = (q, d = 0) => q.map(([a, b]) => [x + a * z, y + b * z + d])
  // the flesh in the hole: torn and dull, so that the stone is all that shines
  f.p("M0", at([[-11.4, 0], [-8, -4.6], [-4, -5.8], [5.6, -5.8], [10, 0], [5.6, 5.8], [-4.4, 5.8], [-8.6, 3]])); f.l("M1", at([[-10, 1.6], [-7, 4], [-4, 5.4]]), 1)
  // the stone: a point at either end, three hard faces, one white dot. With each step the light grows from its middle: only a glint, a glow, a core, all of it
  const [top, edge, side, low] = [["R1", "R2", "R0", "R0"], ["R2", "R3", "R1", "R0"], ["R3", "S4", "R2", "R1"], ["E2", "E3", "E1", "R2"]][step]
  if (!crack) {
    f.p("K", at([[-10, 0], [-5, -5.2], [4.6, -5.2], [9.6, 0], [4.6, 5.2], [-5, 5.2]])); f.p(side, at([[-8.8, 0], [-4.4, -4.2], [4, -4.2], [8.6, 0], [4, 4.2], [-4.4, 4.2]])); f.p(top, at([[-8.8, 0], [-4.4, -4.2], [4, -4.2], [6, -2], [-5.4, .6]])); f.p(low, at([[-8.8, 0], [-5.4, .6], [3, 1.8], [8.6, 0], [4, 4.2], [-4.4, 4.2]])); f.p(side, at([[-5.4, .6], [6, -2], [8.6, 0], [3, 2.4]])); f.l(edge, at([[-8, -.6], [-4.4, -4], [3, -4]]), 1)
    if (step > 1) f.p("E3", at(step > 2 ? [[-4.6, -.4], [-1, -2.6], [3.4, -1.6], [4.6, .4], [.4, 2], [-3, 1.4]] : [[-2.6, 0], [-.6, -1.6], [2.4, -.6], [.4, .8]])); f.r("E3", x - 5, y - 3, x - 4, y - 3); return
  }
  // it breaks lengthwise, slanting: the upper piece is pushed up, the lower one down, only the two broken edges are white-hot, and the crack runs on into the steel both ways
  const U = 2 * crack, D = 1.2 * crack, C = [[-9, 2.4], [-5, 1.8], [-2.4, .2], [1.4, .4], [4, -1.6], [9, -2.4]], over = at([[-9.4, .6], [-4.8, -4.6], [4.4, -4.6], [8.8, -2.6], ...[...C].reverse().slice(1, 5)], -U), under = at([...C.slice(1), [8.6, .6], [4.4, 4.6], [-4.6, 4.6], [-8, 2.8]], D)
  f.p("K", at([[-11, .6], [-5.4, -6.4 - U / 2], [5, -6.4 - U / 2], [10.6, -1], [5, 6.2 + D / 2], [-5, 6.2 + D / 2]])); f.p("E1", at([[-10, 1.6], [-4, -1.6], [4, -4], [10, -3], [5, 1], [-3, 3]])); f.p("R2", over); f.p("R1", at([[-9.4, .6], [-4.8, -4.6], [-2, -4.6], [-5, 0]], -U)); f.l("R3", at([[-4.6, -4.2], [4, -4.2]], -U), 1); f.p("R2", under); f.p("R1", at([[-6, 3], [3, 3], [7, 1.4], [4.4, 4.6], [-4.6, 4.6]], D)); f.l("E3", at(C, -U), 1.4); f.l("E3", at(C, D), 1.4)
  if (crack > .5) for (const q of [[[-10, 2], [-13, 3], [-15, .4], [-18, 1.4], [-21, -.6]], [[10, -2.8], [13, -1], [16, -3.4], [20, -1.6]]]) { f.l("K", at(q), 3.4, 2); f.l("E2", at(q), 1.4, 1) }
}
const claws = (f, off = 0) => {
  // three talons round the stone, as round something alive: none of them closes the circle, all of them press in. off: it bursts them open
  const k = (q, dx, dy) => q.map(([x, y], i) => [x + dx * off * (i / (q.length - 1)) ** 2, y + dy * off * (i / (q.length - 1)) ** 2])
  f.p("K", [[-31, -5], [-27, -11], [-21, -9], [-21, 0], [-28, 0]]); f.p("M1", [[-29.6, -4.6], [-26.4, -9.6], [-22, -8], [-22, -1], [-27.4, -1]]); f.l("M2", [[-23, -4], [-28, -5]], 1)
  shaft(f, k([[-23, -2.4], [-28, .4], [-33, -.4], [-35.4, -4.4]], -4, 3.6), 3, 1, 4); knob(f, -29.4, 0, 1.8)
  shaft(f, k([[-23, -4], [-24, -13], [-31, -17], [-38, -16.4], [-41.6, -11]], -4, -4), 3, 1, 4); knob(f, -31, -16.6, 2)
  shaft(f, k([[-23, -4], [-26, -8.6], [-29, -9.6], [-33, -8.4]], 4, -1), 3, 1, 4); knob(f, -26.6, -9, 1.6); knob(f, -23, -4, 3)
}
// ---- the light of the stone on what's round it: flat, with a hard edge, wider along the barrel than across
const LIT = {G0: "S0", G1: "S1", G2: "S2", G3: "S3", L: "S4", M1: "B1", M2: "B2"}, DARK = {C1: "S0", C2: "S1", C3: "S2"}
const shine = (f, gem, crack) => {
  const reach = crack > .5 ? 24 : gem > .85 ? 18 : gem > .4 ? 11 : 0, {s} = f, d = s.data, [X, Y] = s.map(f.at(GEM)), m = s.m; if (!reach) return
  const a = Math.atan2(f.at([1, 0])[1] - f.at([0, 0])[1], f.at([1, 0])[0] - f.at([0, 0])[0]) + Math.atan2(m[1], m[0]), c = Math.cos(a), n = Math.sin(a), of = o => Object.fromEntries(Object.entries(o).map(([u, v]) => [BASE + KEYS.indexOf(u), BASE + KEYS.indexOf(v)])), lit = of(LIT), dark = of(DARK)
  // the steel round it takes its light, the talons before it stand black against it
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, k = d[i]; if (!d[i + 3] || !lit[k] && !dark[k]) continue; const u = x + .5 - X, v = y + .5 - Y, p = Math.abs(u * c + v * n), q = Math.abs(v * c - u * n), e = p / 1.6 + q * .9; if (lit[k] ? e < reach : gem > .85 && e < 8.4) d[i] = lit[k] || dark[k] }
}
//   when it breaks, splinters fly
const burst = f => { for (const [u, v, k] of [[-15, -14, 1], [9, -15, 1.1], [5, 14, .9]]) { const [x, y] = GEM, l = Math.hypot(u, v), c = u / l * k, n = v / l * k, P = (a, e) => [x + u + a * c - e * n, y + v + a * n + e * c]; f.p("R1", [P(-3, 0), P(0, 2), P(4, 0), P(0, -2)]); f.p("R3", [P(-3, 0), P(0, -2), P(4, 0), P(0, -.6)]) }
}
//   the blood it draws out of the open chest, thread by thread, into the chambers
const strings = (b, f, k) => { for (const [u, v, low] of [[[20, -1], [20.6, 11.4], 3], [[21, 3], [18, 13], 4], [[19, 7], [14, 13], 3]]) { const w = f.at(v), q = [u, [(u[0] + w[0]) / 2, (u[1] + w[1]) / 2 + low], w]; b.l("K", q, 3, 2.4, 6); b.l("B1", q, 2, 1, 6); b.l("B2", moved(q, 0, -.5), 1, 1, 6) } }
// ---- the elbow: the round end of one bone in the hollow of the other, its point standing out below, and the sinews over it. tear: up to a half they only stretch, then the threads part one after the other
const elbow = (b, f, tear, open) => {
  // the hinge of the gun was driven right through its joint: a block of steel with a pin of gold. Both bones run into it and have splintered on it, and it has cracked itself
  const [x, y] = HINGE, S = ["D1", "D3"]; shaft(f, [[-20, 2], [-13.6, 11.6]], 3.4, 4, 0, S); shaft(b, [[3.4, 15.8], [-2.6, 16]], 4.4, 5, 0, S); b.p("M2", [[5.6, 13], [1.6, 13.6], [4, 15.4], [1, 17], [5.6, 18.4]])
  for (const [p, q] of [[f, [[-15.4, 9], [-14.6, 13], [-12.4, 11]]], [f, [[-13, 8.4], [-10.6, 11.6], [-11.6, 8]]], [b, [[-1, 13.4], [-4.6, 12.6], [-1.4, 15]]], [b, [[-1, 18.8], [-5, 20], [-1.6, 17]]]]) p.p("C2", q)
  const oct = r => Array.from({length: 8}, (_, i) => [x + r * Math.cos((i + .5) / 4 * Math.PI), y + r * Math.sin((i + .5) / 4 * Math.PI)]); f.p("K", oct(6.6)); f.p("G1", oct(5.4)); f.p("G2", [...oct(5.4).slice(3, 7), [x, y]]); f.l("G3", oct(4.8).slice(3, 6), 1)
  f.l("K", [[x - 4, y + 4.6], [x - 1.6, y + 2], [x + 1, y - 1], [x + 3.4, y - 4]], 1.6); f.l("B2", [[x - 4, y + 4.6], [x - 1.6, y + 2], [x + 1, y - 1], [x + 3.4, y - 4]], 1); f.r("K", x - 1, y - 1, x + 1, y + 1); f.r("A1", x - 1, y - 1, x, y); f.r("A3", x - 1, y - 1, x - 1, y)
  // two sinews, tight as strings, one over the bend and one round under it, with a corner where the hinge pushes them out. tear: they stretch, then one after the other parts, and the ends curl up
  const V = f.at([-22.6, -4]), inner = [[17, 12], [-4.6, 9.4], f.at([-13, 6.6]), V], outer = [[15, 18.6], [-6.4, 22.8], [-10.4, 22.6], f.at([-15.6, 17]), f.at([-20.6, 8]), f.at([-24.4, -1])]
  for (const [q, gone] of [[outer, .78], [inner, .94]]) {
    if (tear < gone) sinew(b, q, 2.2 - (tear > .5 ? 1 : 0), 0)
    else for (const e of [q.slice(0, 2), q.slice(-2).reverse()]) { const [a, z] = e, dx = z[0] - a[0], dy = z[1] - a[1], w = [z[0] + dx * .3, z[1] + dy * .3]; sinew(b, [a, z, [w[0], w[1] - 2], [w[0] - dx * .3, w[1] - 5]], 1.6, 4) }
  }
  // what it's still bleeding from
  b.l("B1", [[-9, 24], [-9, 27]], 1.4, 1); b.r("B2", -9, 28, -9, 28)
}
// What it's made of, for the moment in which it's made: forged.js
export const parts = {R, HINGE, JAW, GEM, SPINE, pen, done, moved, beside, shaft, knob, meat, sinew, fan, nail, swell, drum, steelBack, steelFore, trigger, grip, skull, heart, RIBS, ribs, plate, blade, upper, forearm, hand, stone, claws, shine, elbow}
// ---- the same gun at HIS size. Grip, ring and trigger are as before, because they were made for his hand; barrel, drum, stone, arm and skull are drawn anew, and what would be too fine is one clear shape
//   Its length is ONE number: how many dots from the mouth to the last spur, hammer cocked. Everything else follows from it, between these three
//   m: its mouth, drum: [from, to, middle, half its height], gem: the stone's middle and how long and high it is, hinge: where it breaks, head: how large the skull is, spur: how long the spurs of the grip are
const LENGTHS = [[94, {m: -29, drum: [11, 22, 5, 8], gem: [2, 4.6, 3.1], hinge: [4, 14], jaw: 36.6, head: .84, spur: 8}], [79, {m: -14, drum: [15, 25, 6, 7], gem: [7.4, 3.9, 2.8], hinge: [8.4, 14.2], jaw: 36.4, head: .78, spur: 8}], [60, {m: 2, drum: [18, 27, 6, 6], gem: [12.4, 3.2, 2.5], hinge: [12, 14.2], jaw: 37, head: .7, spur: 5}]]
export const SIZES = {middle: 94, small: 79, tiny: 60}
//   the size he carries when nobody says one: the only place where it's chosen
export const SIZE = "today"
const shapes = {}, mix = (a, c, k) => Array.isArray(a) ? a.map((v, i) => mix(v, c[i], k)) : c + (a - c) * k
//   size: a name out of SIZES or a length of 56 to 95. top and low: the barrel, always a little thinner than the drum; the strap lies on the drum
export const shape = (size = SIZE) => {
  const L = SIZES[size] || +size; if (!L) return null; if (shapes[L]) return shapes[L]
  const [p, q] = L > 79 ? [LENGTHS[0], LENGTHS[1]] : [LENGTHS[1], LENGTHS[2]], k = (Math.max(56, Math.min(95, L)) - q[0]) / (p[0] - q[0]), z = Object.fromEntries(Object.keys(p[1]).map(n => [n, mix(p[1][n], q[1][n], k)])); z.m = Math.round(z.m); z.drum = z.drum.map(Math.round)
  const [, , y, h] = z.drum; z.top = y - h - 1; z.low = z.top + h - 2; z.gem = [z.gem[0], (z.top + z.low) / 2 + .6, z.gem[1], z.gem[2]]; z.jaw = [z.jaw, z.top + 2.8]; z.L = L; return shapes[L] = z
}
//   has: only while it's being made, then its pieces come one after the other: the barrel, the strap over the drum, the step
const FORE2 = {tube: 1, top: 1, step: 1}
const barrel2 = (b, z, {fire = 0} = {}, has = FORE2) => {
  const {m, top, low, drum: [d0, d1], hinge: [hx, hy]} = z, E = fire > .8 ? "E2" : fire > .5 ? "E1" : fire > .2 ? "E0" : "G0"
  // the step from the barrel down to the hinge
  if (has.step) { b.p("K", [[hx - 6, low], [hx - 5, hy - 2], [hx - 4.6, hy + 5], [d0 + 1, hy + 5], [d0 + 1, low]]); b.p("G1", [[hx - 5, low], [hx - 4, hy - 2], [hx - 3.4, hy + 4], [d0, hy + 4], [d0, low]]); b.p("G2", [[hx - 1, low], [d0, low], [d0, hy - 5], [hx + 1, hy - 5]]) }
  // the strap over the drum, one long line with the rib along the barrel
  if (has.top) { b.p("K", [[d0 - 5, top - 1], [d0 - 2, top - 3], [d1 + 1, top - 3], [d1 + 5, top], [d1 + 5, top + 3], [d0 - 5, top + 3]]); b.p("G1", [[d0 - 4, top], [d0 - 1.6, top - 2], [d1 + .6, top - 2], [d1 + 4, top + .4], [d1 + 4, top + 1.6], [d0 - 4, top + 1.6]]); b.p("G2", [[d0 - 4, top], [d0 - 1.6, top - 2], [d1 + .6, top - 2], [d1 + 3, top], [d0 - 3, top]]); b.l("L", [[d0 + 1, top - 1.4], [d1 - 3, top - 1.4]], 1) }
  // the tube: bare steel, its light above the middle, and the sight at the front
  if (has.tube) { b.r("K", m + 2, top - 1, d0 - 1, low + 1); b.r("G1", m + 3, top, d0 - 2, low); b.r("G2", m + 3, top, d0 - 2, low - 2); b.r("G3", m + 3, top + 1, d0 - 3, top + 1); b.r("L", m + 6, top + 1, Math.max(m + 7, Math.round(z.gem[0] - z.gem[2] * 1.5) - 3), top + 1); b.r("G0", m + 3, low, d0 - 2, low); b.p("K", [[m + 4, top - .4], [m + 6, top - 3], [m + 8, top - 3], [m + 9, top - .4]]); b.r("G2", m + 6, top - 2, m + 7, top) }
  // veins of the stone in the steel: one forward to the mouth, one back to the drum
  if (has.tube && has.step) { const [gx, gy, gw] = z.gem; b.l(E, [[gx - gw, gy + 1], [m + 6, low - 1]], 1); b.l(E, [[gx + gw, gy + 1], [d0 - 2, gy + 1]], 1) }
}
//   its mouth: a closed ring of gold, higher than the barrel, and in it the black hole
const mouth2 = (b, {m, top, low}) => { b.r("K", m, top - 2, m + 5, low + 2); b.r("K", m - 1, top - 1, m, low + 1); b.r("A1", m + 1, top - 1, m + 4, low + 1); b.r("A2", m + 1, top - 1, m + 4, top + 1); b.r("A3", m, top, m, low); b.r("A2", m, low - 1, m, low); b.r("A4", m + 1, top - 1, m + 3, top - 1); b.r("A0", m + 2, low + 1, m + 4, low + 1); b.r("K", m + 1, top, m + 2, low); b.r("A0", m + 4, top, m + 4, low) }
const drum2 = (b, [x0, x1, y0, h], load) => {
  const bow = y => Math.round(2 * (y / h) ** 2), row = (t, y, a, c) => b.r(t, x0 + bow(y) + a, y0 + y, x1 - 2 + bow(y) - c, y0 + y), mids = h > 7 ? [-5, 0, 5] : [-4, 1]
  for (let y = -h - 1; y <= h + 1; y++) row("K", y, -1, -1); for (let y = -h; y <= h; y++) row(y < -h + 1 ? "G2" : y < -1 ? "G3" : y < 3 ? "G2" : "G1", y, 0, 0); b.r("L", x0 + 2, y0 - h + 1, x1 - 5, y0 - h + 1)
  for (const m of mids) { const l = Math.min(x1 - x0 - 5, m === 0 || h < 8 && m === 1 ? 7 : 5), a = x0 + bow(m) + 1; b.r("K", a, y0 + m - 1, a + l, y0 + m - 1); b.r(load ? "E1" : "G0", a, y0 + m, a + l, y0 + m); if (load && m >= 0 && m < 2) b.r("E3", a + 1, y0 + m, a + 3, y0 + m); b.r("L", a, y0 + m + 1, a + l - 1, y0 + m + 1) }
  for (let y = -h; y <= h; y++) b.r("K", x1 - 5 + bow(y), y0 + y, x1 - 5 + bow(y), y0 + y)
}
//   its back, when it's open: the six in a round, close together. star: how far they're lifted out of it
const ROUND2 = h => [.46 * h, .64 * h]
const face2 = (p, [, x1, y0, h], load, star) => {
  const x = x1 - 1, d = Math.round(2 * star), out = 1.6 * star, e = h * .74, [rx, ry] = ROUND2(h); p.o("K", x, y0, e + 1, h + 1.4); p.o("G2", x, y0, e, h + .4); if (d) { p.o("K", x + d, y0, e + 1, h + .8); p.o("G3", x + d, y0, e, h - .2) } p.o("G1", x + d + .5, y0 + .5, e - .8, h - 1)
  const six = Array.from({length: 6}, (_, i) => { const a = (i + .5) / 3 * Math.PI; return [x + d + rx * Math.cos(a), y0 + ry * Math.sin(a), i] }).sort((a, b) => a[0] - b[0])
  for (const [u, v, i] of six) { const X = Math.round(u + (i < load ? out : 0)), Y = Math.round(v); if (i < load) { p.l("K", [[u, v], [X, Y]], 4.4); p.o("K", X, Y, 2.1, 2.3); p.r("E1", X - 1, Y - 1, X, Y + 1); p.r("B2", X + 1, Y, X + 1, Y); p.r("E3", X - 1, Y - 1, X - 1, Y - 1) } else { p.r("K", X - 1, Y - 1, X, Y + 1); p.r("L", X, Y + 1, X, Y + 1) } }
}
//   gulp: a dot thicker when it has swallowed
const stone2 = (b, z, {gem = 0, crack = 0, gulp = 0} = {}) => {
  const [x, y, w, h] = z.gem.map((v, i) => i > 1 ? v * (1 + .2 * gulp) : v), step = gem > .85 ? 3 : gem > .4 ? 2 : gem > .15 ? 1 : 0, at = q => q.map(([a, c]) => [x + a * w, y + c * h]), [top, side, low] = [["R1", "R0", "R0"], ["R2", "R1", "R0"], ["R3", "R2", "R1"], ["E2", "E1", "R2"]][step]
  b.p("K", at([[-1.5, 0], [-.7, -1.6], [.7, -1.6], [1.4, 0], [.7, 1.6], [-.7, 1.6]])); b.p("M1", at([[-1.36, 0], [-.66, -1.36], [.6, -1.36], [1.2, 0], [.6, 1.36], [-.66, 1.36]])); b.p("K", at([[-1.18, 0], [-.56, -1.16], [.56, -1.16], [1.12, 0], [.56, 1.16], [-.56, 1.16]]))
  b.p(side, at([[-1, 0], [-.5, -.95], [.5, -.95], [1, 0], [.5, .95], [-.5, .95]])); b.p(top, at([[-1, 0], [-.5, -.95], [.5, -.95], [.7, -.4], [-.6, .16]])); b.p(low, at([[-1, 0], [-.6, .16], [.4, .5], [1, 0], [.5, .95], [-.5, .95]]))
  if (crack) { b.l("K", at([[-1.2, .5], [-.3, 0], [.2, .1], [1.2, -.6]]), 3); b.l("E3", at([[-1.2, .5], [-.3, 0], [.2, .1], [1.2, -.6]]), 1.4); return } if (step > 1) b.p("E3", at(step > 2 ? [[-.56, -.1], [-.1, -.62], [.44, -.4], [.5, .1], [0, .5], [-.4, .36]] : [[-.3, 0], [0, -.4], [.3, -.1], [0, .24]])); b.r("E3", Math.round(x - w * .5), Math.round(y - h * .6), Math.round(x - w * .5) + 1, Math.round(y - h * .6))
}
//   its hand holds the stone and nothing else, the steel before it stays bare: one talon round the front, one over the top, and a nail through the back of the hand. off: the stone bursts them open
const wrist2 = z => [z.gem[0] + z.gem[2] + 2.4, z.gem[1] + 1.4]
const TALONS = (z, off = 0) => { const [x, y, w, h] = z.gem, W = wrist2(z), open = (q, n) => q.map(([u, v], i) => [u, v + n * off * (i / 3) ** 2]); return [open([W, [x + w * .5, y + h + 1.6], [x - w * .4, y + h + 1.4], [x - w * 1.1, y + h * .3]], 4), open([W, [x + w + .6, y - h + .4], [x + w * .3, y - h - 1.2], [x - w * .5, y - h - .8]], -5)] }
const claws2 = (b, z, off = 0) => { for (const q of TALONS(z, off)) shaft(b, q, 1.8, 1, 4, ["C1", "C2"]) }
const hand2 = (b, z) => { const [x, y] = wrist2(z); knob(b, x, y, 1.8); if (z.L > 70) { b.r("K", x - 1, y - 1, x + 1, y + 1); b.r("A3", x - 1, y - 1, x, y) } }
//   its forearm on the step and its elbow with the bolt of the hinge in it, one sinew over the bend, one round below. f: the pen of what tips. tear: the sinews stretch, then one after the other parts, and the ends curl up
const elbow2 = (b, z, f = b, tear = 0) => {
  const {hinge: [x, y]} = z, S = ["D1", "D3"], W = wrist2(z); f.p("H1", [[W[0] - 1, W[1] + 3], [x - 3, y - 3], [x - 5, y + 2], [x - 3, y + 1], [x - 2, y + 5], [x, y + 1]]); shaft(f, [[x + .4, y - 1], [(x + W[0]) / 2, (y + W[1]) / 2 - .6], W], 3, 2.4, 3, S); shaft(b, [[x + 1, y + 1], [x + 8, y + 1.6], [Math.max(x + 9, 18), y + 1]], 3.2, 3, 3, S); b.l("B1", [[x + 5, y + 3.6], [Math.max(x + 9, 19), y + 2.6]], 1.6)
  b.o("K", x, y, 4.6); b.o("G1", x, y, 3.6); b.p("G3", [[x - 3, y - 1], [x - 1, y - 3], [x + 1.4, y - 3], [x, y - 1]]); b.r("K", x - 1, y - 1, x + 1, y + 1); b.r("A3", x - 1, y - 1, x, y)
  for (const [q, gone] of [[[[x + 8, y - .6], f.at([x + 5, y - 3]), f.at([W[0] + 1.6, W[1] + 2])], .94], [[[Math.max(x + 9, 16), y + 4.4], [x + 1, y + 5.6], f.at([x - 4.6, y + 2]), f.at([Math.min(x - 2, W[0] - 3), W[1] + 4])], .78]]) {
    if (tear < gone) sinew(b, q, tear > .5 ? 1 : 1.4, 3); else for (const [a, c] of [q.slice(0, 2), q.slice(-2).reverse()]) { const u = [a[0] + (c[0] - a[0]) * .6, a[1] + (c[1] - a[1]) * .6]; sinew(b, [a, u, [u[0] + 1, u[1] - 2], [u[0] - 1, u[1] - 3.4]], 1.2, 4) }
  }
}
//   blood that it draws out of the open chest into the six
const strings2 = (b, f, z, k) => { const [, x1, y0, h] = z.drum; for (const [u, v, low] of [[[x1 + 4, 1], [x1 + 1, y0 - h * .5], 2], [[x1 + 5, 6], [x1 + 1, y0], 4], [[x1 + 4, 11], [x1 + 1, y0 + h * .5], 3]]) { const w = f.at(v), q = [u, [(u[0] + w[0]) / 2, (u[1] + w[1]) / 2 + low * k], w]; b.l("K", q, 2.8, 2.2, 6); b.l("B1", q, 1.6, 1, 6); b.l("B2", moved(q, 0, -.4), 1, 1, 6) } }
//   deg: by how much the whole head is turned, while it's being made
//   its skull is the hammer: long and flat, the snout far out over the jaw, the brow low over the eye, both ears laid back in points like the spur a thumb pulls at. Its place is the joint of the jaw
const skull2 = (b, z, cock, lit, deg = 0) => {
  const [X, Y] = z.jaw, k = z.head, u = b.turned([0, 0], 22 * cock + deg, k, [X, Y]), l = b.turned([0, 0], 4 - 16 * cock + deg, k, [X, Y]), big = q => { const c = q.reduce(([a, d], [x, y]) => [a + x / q.length, d + y / q.length], [0, 0]); return q.map(([x, y]) => { const e = Math.hypot(x - c[0], y - c[1]) || 1; return [x + (x - c[0]) / e * 1.7, y + (y - c[1]) / e * 1.7] }) }
  // the throat
  b.p("K", [u.at([-12, -2]), u.at([1, -5]), u.at([3, 2]), l.at([1, 5]), l.at([-11, 4.4])]); b.p("B0", [u.at([-10, -1.4]), u.at([0, -4]), l.at([0, 4]), l.at([-9, 3.6])]); b.l("B2", [l.at([-1, 1.4]), l.at([-7, 1.4])], 1.6, 1)
  // the jaw, shorter than the snout
  l.p("K", [[3, -2], [3.6, 2.6], [-1, 6.4], [-11, 5.8], [-13.4, 3.2], [-12.8, -2.4], [-10.4, 1.2], [-3, 1.4]]); l.p("C1", [[1.8, -1], [2.2, 2], [-1.6, 5.2], [-10.6, 4.6], [-12.2, 2.8], [-12, -.6], [-10.4, 2.2], [-3, 2.4]]); l.p("C2", [[1, -.4], [1, 1.6], [-2.4, 3.6], [-11.2, 3.4], [-11.4, 2.4], [-3, 2.2]]); l.p("C3", [[-12.2, 2.2], [-11.8, -2], [-10.2, 2.2]])
  // the two ears, hide still on them
  for (const q of [[[-1, -9.4], [9.6, -17.6], [4.4, -8]], [[3.4, -8.4], [15, -12.4], [6.6, -3.6]]]) { u.p("K", big(q)); u.p("G1", q); u.p("B1", [[(q[0][0] * 2 + q[2][0]) / 3, (q[0][1] * 2 + q[2][1]) / 3], [(q[1][0] * 2 + q[0][0]) / 3, (q[1][1] * 2 + q[0][1]) / 3 + 1], q[2]]) }
  // the upper skull: nose, the long bridge, the brow, the round of the head
  u.p("K", [[-19.6, -2.4], [-19.4, -6.4], [-16.4, -8.4], [-9, -9], [-5.6, -11.8], [.6, -12.2], [5.8, -9.6], [7.4, -4], [4.6, .8], [-.6, .6], [-3, -1.6], [-15, -.8]]); u.p("C1", [[-18.2, -3], [-18, -5.6], [-15.8, -7.2], [-8.6, -7.8], [-5, -10.6], [.4, -10.9], [4.8, -8.8], [6, -4.2], [3.8, -.6], [-.2, -.8], [-2.4, -2.8], [-14.6, -2.2]]); u.p("C2", [[-18, -4.4], [-17.8, -5.8], [-15.6, -7.2], [-8.6, -7.8], [-5, -10.6], [.4, -10.9], [4, -9.2], [2.8, -6.2], [-1.4, -4], [-13, -3.8]]); u.l("C3", [[-15.2, -6.6], [-8.6, -7.2], [-4.6, -9.8], [0, -10]], 1.2); u.r("K", -17, -5, -16, -5)
  // the eye under the brow, narrow and slanting
  u.p("K", [[-8.6, -4.6], [-6.4, -7.4], [.6, -8.4], [1.4, -5.6], [-2, -3.4]]); u.p(lit ? "E1" : "B0", [[-7, -5], [-5.4, -6.2], [0, -6.8], [-.2, -5.4], [-2.6, -4.2]]); if (lit) u.r("E3", -4, -6, -3, -6)
  // the long fang and two behind it; its cheek is torn down to the string that still holds the jaw
  for (const [x, w, h] of [[-15.4, 3, 7.4], [-10.4, 2.2, 3], [-6.8, 2, 2.4]]) { u.p("K", [[x - w / 2 - 1, -3], [x + .4, h - 1], [x + w / 2 + 1, -3]]); u.p("C3", [[x - w / 2, -3], [x + .4, h - 2.6], [x + w / 2, -3]]) } b.l("T1", [u.at([1, -2]), l.at([0, 2])], 1.6)
}
//   the steel that stays in his hand, with the grip. has: as above, its strap with the ring, its frame, its hump with the butt. bands: how many of them are shut
const BACK2 = {strap: 1, frame: 1, hump: 1, grip: 1}
const back2 = (b, z, {pull = 0, bands = 3} = {}, has = BACK2) => {
  const h = Math.min(4, z.hinge[0]); steelBack(b, {guard: has.strap, hump: has.hump}); if (has.strap) { b.r("K", h, 12, 23, 18); b.r("G1", h, 13, 22, 17); b.r("G3", h + 4, 13, 20, 13); b.r("G0", h, 17, 22, 17); trigger(b, pull) }
  // the frame behind the drum, lower than it was
  const x = z.drum[1], y = z.top; if (has.frame) { b.p("K", [[x, y - 2], [x + 5, y - 2], [x + 10, y + 7], [44, 6], [38, 16], [31, 18], [x, 18]]); b.p("G1", [[x + 1, y - 1], [x + 4, y - 1], [x + 9, y + 8], [42, 7], [37, 14], [30, 17], [x + 1, 17]]); b.p("G2", [[x + 1, y - 1], [x + 4, y - 1], [x + 7, y + 5], [x + 3, y + 6]]) }
  // the front corner of the butt is rounded off, or it stands alone below his hand as a pale dot
  if (has.hump) { b.p("NO", [[37, 43], [42.6, 43], [37, 38.4]]); b.l("K", [[38.6, 38.4], [42.4, 41.4]], 1) } if (has.grip) grip2(b, z, bands)
}
const heart2 = (b, z, beat, lit) => heart(b.turned([27, 2], 0, z.head - .1, [1, 3.4]), beat, lit)
//   the two ribs that lie across the drum
//   open: torn from the drum they're short and stand apart, and the heart lies bare
const RIBS2 = (z, open = 0) => { const x = z.drum[1]; return open ? [[[41, 3], [37, 1.6], [33.6, 2.4], [31.6, 4.6]], [[43, 9.6], [38, 9.4], [34, 10.8], [32, 13.4]]] : [[[41, 3], [34, 1], [27.6, 1.6], [x - 2, 4]], [[43, 9.6], [35, 8.4], [28, 9], [x - 3, 11]]] }
const small = (s, z, {open, star, cock, pull, load, lit, beat, gem, crack, tear, bleed, chew, gulp, part}) => {
  const b = pen(s, HINGE, 0), f = pen(s, z.hinge, -open), is = (p, draw) => { if (!part || part === p) draw() }, ribs = k => { for (const q of RIBS2(z, k)) shaft(b, q, 2.6, 1.4, 4, ["D1", "D3"]) }
  is("back", () => { back2(b, z, {pull}); heart2(b, z, beat, lit); skull2(b, z, cock, lit); if (open) { ribs(1); plate2(b) } })
  is("fore", () => { barrel2(f, z, {fire: gem}); mouth2(f, z); drum2(f, z.drum, load); if (open > 14) face2(f, z.drum, load, star); stone2(f, z, {gem, crack, gulp}); claws2(f, z, Math.max(crack, chew)); hand2(f, z); if (crack > .5) burst(f.turned(GEM, 0, .5, [z.gem[0] - GEM[0], z.gem[1] - GEM[1]])) })
  is("sinew", () => { elbow2(b, z, f, tear); if (open > 14 && bleed) strings2(b, f, z, bleed) }); is("over", () => { if (open) return; ribs(0); plate2(b) })
}
const grip2 = (b, z, bands = 3) => { const was = SPINE.splice(0, 2); grip(b, bands, z.spur - 8); SPINE.unshift(...was) }
const plate2 = b => { b.p("K", [[34.4, 2.4], [38.4, 2.4], [43.4, 10.6], [44.4, 15], [39.6, 17], [36, 10.4]]); b.p("G1", [[35.4, 3.4], [37.8, 3.4], [42.4, 11], [43, 14], [39.8, 15.6], [37, 10]]); b.l("L", [[36.8, 5], [40, 11.4]], 1); for (const [x, y] of [[37, 4.6], [41.6, 13.4]]) { b.r("A3", x - 1, y - 1, x, y) } }
Object.assign(parts, {back2, heart2, barrel2, mouth2, drum2, face2, stone2, hand2, TALONS, claws2, wrist2, elbow2, skull2, RIBS2, strings2, grip2, plate2})
// which: only for the old calls. aim: where it points, 0 level and to the left. open: by how many degrees it's broken open. star: how far the six stand out. cock, pull: hammer and trigger. load: how many are in it. lit: the fire. beat: 0 to 1, how full its heart is
// gem: how bright the stone is, 0 dark, 1 brightest. crack: 0 whole, 1 split along the barrel with the light standing in it. tear: 0 to 1, the sinew over the hinge
// bleed: 0 to 1, the blood it draws out of the open chest into the six chambers
// chew: 0 to 1, its talons spread while something goes in between them, gulp: 1 when it has swallowed, then the stone is a dot thicker. air: 1 when it turns all the way round, then its sheet has room on every side (both crosses.js)
// part, from behind to the front: "back" what stays in his hand, "fore" what tips, "sinew" over the joint, "over" the ribs round the drum, and "finger", his own on the trigger, which is never in the whole; without it all of it, and closed it's only then the gun of the sheet, dot for dot. only: "steel" or "body", for looking. from: which place of the gun lies at 0, 0; without it that's the front of the drum on its axle
export const smith = (which, {aim = 0, open = 0, star = 0, cock = 0, pull = 0, load = 6, lit = 1, beat = 0, gem = 0, crack = 0, tear = 0, bleed = 0, chew = 0, gulp = 0, air = 0, part, only, from = [0, 0], size = SIZE} = {}) => {
  const z = shape(size); if (z && part !== "finger") { const s = air ? new Sheet(240, 240, 120, 120) : new Sheet(200, 200, 130, 95); s.turn(...from, aim, 1, -from[0], -from[1]); small(s, z, {open, star, cock, pull, load, lit, beat, gem, crack, tear, bleed, chew, gulp, part}); return done(s) }
  const s = air ? new Sheet(240, 240, 120, 120) : new Sheet(200, 200, 130, 95); s.turn(...from, aim, 1, -from[0], -from[1]); const b = pen(s, HINGE, 0), f = pen(s, HINGE, -open), is = (p, k, draw) => { if ((!part || part === p) && (!only || only === k)) draw() }
  if (part === "finger") { finger(b, pull); return done(s) }
  is("back", "steel", () => steelBack(b)); is("back", "body", () => { trigger(b, pull); grip(b); heart(b, beat, lit); skull(b, cock, lit); upper(b); if (open) ribs(b, 0, 1) })
  is("fore", "steel", () => steelFore(f, {fire: gem, load})); if (open > 14) is("fore", "steel", () => face(f, 17, 11, load, star)); is("fore", "body", () => { forearm(f); hand(f); stone(f, {gem, crack, gulp}); claws(f, Math.max(crack, chew)) }); if (!only) { shine(f, gem, crack); if (crack > .5) burst(f) }
  is("sinew", "body", () => { elbow(b, f, tear, open); if (open > 14 && bleed) strings(b, f, bleed) }); is("sinew", "steel", () => blade(f)); if (!open) is("over", "body", () => ribs(b, gem * .6)); if (!part || part === (open ? "back" : "over")) plate(b, only === "body"); if (only === "body") blade(f, true); return done(s)
}
// Where he holds it, and from there, without its tilt: its mouth, the hinge, the middle of the drum and its back, the stone, and where the elbow bleeds. tips: by how many degrees it breaks open
export const FIST = [42, 17], TIPS = 36
//   size: as in smith(). wound: where the elbow bleeds, slit: the gap before the drum, heart, barrel: its axis from the drum to the mouth and half its thickness, chamber: how far the six stand from the middle of its back, across and high, star: how far they come out of it
//   stone: half its length and height. jaw: what the skull turns about, head: how large the skull is, hammer: where the thumb lies on it, uncocked and cocked, wrist: the bat's, hump: where barrel and grip part
//   the same at every size, made for his hand. grip: its middle, where his fist lies, ring: the trigger's bow (middle, half its width and height), trigger: the tip of the claw, butt: the middle of its gold end
export const places = (size = SIZE) => {
  const at = ([x, y]) => [x - FIST[0], y - FIST[1]], z = shape(size), same = {grip: at([44, 22]), ring: [...at([17, 21]), 12, 7], trigger: at([15.4, 24.4]), butt: at([48.5, 38.6])}, back = (J, deg, k, [x, y]) => { const c = Math.cos(deg * R) * k, n = Math.sin(deg * R) * k; return at([J[0] + x * c - y * n, J[1] + x * n + y * c]) }
  if (!z) return {mouth: at([-65, -9.5]), hinge: at(HINGE), wound: at([-8, 12]), drum: at([8, 0]), face: at([17, 0]), gem: at(GEM), stone: [10, 5.6], slit: at([-3, 0]), heart: at([25, 2]), barrel: [at([-5, -9.5]), at([-65, -9.5]), 5.5], chamber: [4.4, 7.2], star: 5, hump: at([33, 4]), jaw: at(JAW), head: 1.3, hammer: [0, 25].map(d => back(JAW, d, .92, [5, -14])), wrist: at([-22.6, -4]), tips: TIPS, ...same}
  const [d0, d1, y, h] = z.drum, axis = (z.top + z.low) / 2; return {mouth: at([z.m, axis]), hinge: at(z.hinge), wound: at([z.hinge[0] + 1, z.hinge[1] - 4]), drum: at([(d0 + d1) / 2 - 1, y]), face: at([d1 - 1, y]), gem: at(z.gem.slice(0, 2)), stone: z.gem.slice(2), slit: at([d0 - 2, y]), heart: at([26.4, 5.4]), barrel: [at([d0 - 2, axis]), at([z.m, axis]), (z.low - z.top) / 2], chamber: ROUND2(h), star: 3.6, hump: at([33, 5]), jaw: at(z.jaw), head: z.head, hammer: [0, 22].map(d => back(z.jaw, d, z.head, [6, -12])), wrist: at(wrist2(z)), tips: 52, ...same}
}
// How the stone beats in his hand. t: pictures since the last beat (24 a second), n: how many shots there have been, 0 to 6. The next beat comes after PAUSE[n] pictures: with every shot sooner, but never so soon that it changes between light and dark more than three times in one second
//   its heart beats first, the stone two pictures later. It glows most of the time and only fades for a moment before the next beat; not before the last two shots does the white core stand in it. Broken it is only when it breaks: crack
export const PAUSE = [40, 34, 29, 25, 21, 18, 16]
export const pulse = (t, n = 0) => { const last = n > 4, long = PAUSE[Math.min(6, n)] * (last ? .5 : .74), u = t - 2; return {beat: t < 3 ? (t + 1) / 3 : Math.max(0, 1 - (t - 3) / 9), gem: u < 0 || u >= long ? last ? .5 : .1 : u < 1 && !last ? .3 : last ? 1 : .5} }
