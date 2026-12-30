// His gun becomes the glove, on the hand that has just shot. The end of the grip whips round his wrist, so he can't let go. The gun breaks open at its hinge like a mouth and snaps shut over his fingers: they're in the drum up to the knuckles, and for a moment he has a barrel where his hand should be. Then it swells, and his fingers burst it from the mouth back into four strips, and those slam down on them while he tears his arm up, joint by joint.
// Nothing comes out of thin air: a barrel eight dots thick, cut open and rolled out flat, is four strips six dots wide, as long as his fingers with their claws. The drum is the plate over his knuckles, for they came through its chambers. The frame is the back of the hand, the grip is the cuff, the ring of the trigger the band on his first finger, the bat's head the thumb. The stone is dragged along its sinew to the back of the hand.
// Everything is measured in the gun's own frame (smith.js): the barrel points left, WRIST is what his hand turns about. n: the picture, 24 a second, 0 is the gun in his hand after the shot, LONG the finished glove
import {Sheet} from "./paint.js"
import {FIST, parts} from "./smith.js"
const {pen, done, moved} = parts, R = Math.PI / 180
const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k, clamp = k => Math.max(0, Math.min(1, k)), seg = (n, a, b) => clamp((n - a) / (b - a)), soft = k => k * k * (3 - 2 * k), slam = k => 1 - (1 - k) ** 3
const keys = (l, t) => { let i = 0; while (i < l.length - 1 && l[i + 1][0] <= t) i++; if (t <= l[0][0]) return l[0][1]; if (i === l.length - 1) return l[i][1]; return mix(l[i][1], l[i + 1][1], (t - l[i][0]) / (l[i + 1][0] - l[i][0])) }
const turn = ([x, y], [cx, cy], a) => { const c = Math.cos(a * R), n = Math.sin(a * R), u = x - cx, v = y - cy; return [cx + u * c - v * n, cy + u * n + v * c] }
// when what happens
export const WHIP = 4, OPENS = 12, SNAP = 22, SWELLS = 29, BURST = 39, SLAMS = [48, 51, 54, 57], HEAD = 63, LONG = 74
export const WRIST = [61, 17]
// ---- the gun, as few places as it has. drum: from, to, middle, half its height
const I = {mouth: 5, axis: 1.6, half: 3.8, drum: [33, 41, 2, 5.4], hinge: [30, 10], gem: [24, 1.6], jaw: [48, -2.4], butt: [[46, 28], [56, 28]]}
// ---- his hand. Each finger: knuckle, two joints, where the claw begins, its tip. Round the grip, straight in the drum, and as the glove has them (glove.js: gx = 17 - v, gy = u - 61)
const ROUND = [[[42, 9], [35, 10.6], [35.4, 14], [38, 14.6], [40, 14.4]], [[41, 14], [37, 16], [38, 18], [41, 18], [43, 18]], [[41.4, 19], [38, 21], [39, 23], [42, 23], [44, 23]], [[43, 24], [40, 25.6], [41, 27], [43, 27], [45, 26.6]]], THUMB_ = [[56, 9], [51, 5.6], [46, 5], [43, 5.4], [39.6, 6]]
const DRUM = [-3, -1, 1, 3].map((d, i) => [[42 + i * .4, 8 + i * 5.6], [35, I.axis + d * 1.3 + i * .6], [29, I.axis + d], [24, I.axis + d * .9], [15, I.axis + d * .8]])
const OPEN = [[[41, 8], [32.6, 5], [27, 3.6], [23, 3.4], [15, 2]], [[41, 14], [31.4, 13], [25, 13], [20.6, 13.2], [11, 14]], [[41, 20], [32, 21], [26.4, 22], [22.6, 23], [15, 25.6]], [[41, 26], [34.6, 28.6], [30.6, 30.6], [28, 32], [23.6, 36]]], THUMB = [[53, 8], [47.6, 1.6], [44, -1], [41, -3], [36, -5]]
// ---- where his arm is and how his hand is turned: [picture, elbow, wrist, aim]. As long as there's a barrel, it points past everybody, over his lap; only as claws it goes up
const WAY = [[0, [39, -40], [10, -39], 5], [WHIP + 2, [39.4, -40], [12, -41], 1], [OPENS, [39, -40], [10.4, -39], 6], [SNAP - 2, [39, -40], [11, -38], 9], [SNAP, [41, -40.6], [15, -43], -4], [SNAP + 4, [40, -40], [12, -40], 3], [SWELLS, [40, -40], [12, -40], 3], [BURST - 1, [40.4, -40], [13.4, -40.4], 1], [BURST + 1, [43, -40], [17, -45], -14], [SLAMS[0] - 4, [47, -40.4], [22, -47], -4], [SLAMS[1], [57, -43.4], [37, -61.6], 14], [SLAMS[2], [60.6, -45.6], [47, -69], 30], [SLAMS[3], [62, -46.5], [66, -73], 66], [HEAD - 1, [61.6, -46], [81, -65], 96], [HEAD + 2, [62, -46], [83, -63.6], 108], [LONG, [62, -46.5], [82, -64.5], 102]]
export const way = n => keys(WAY.map(([t, e, w, a]) => [t, [...e, ...w, a]]), n)
const OUT = i => [[OPENS - 1, 0], [SNAP - 3, .8], [SNAP, 1], [BURST - 1, 1], [BURST + 2, 1.6], [SLAMS[i] - 2, 1.8], [SLAMS[i], 1.6], [HEAD + 1, 1.86], [HEAD + 4, 2.06], [LONG - 3, 2]]
const finger = (i, n) => { const k = keys(OUT(i), n); return k <= 1 ? mix(ROUND[i], DRUM[i], k) : mix(DRUM[i], OPEN[i], k - 1) }
export const pose = n => ({n, F: [0, 1, 2, 3].map(i => finger(i, n)), T: mix(THUMB_, THUMB, soft(seg(n, OPENS, HEAD + 2))),
  tips: keys([[OPENS - 1, 0], [OPENS + 3, 40], [SNAP - 3, 34], [SNAP, -3], [SNAP + 2, 0]], n), rams: keys([[SNAP - 3, 0], [SNAP, 9.4], [SNAP + 2, 8]], n), swells: n < BURST ? seg(n, SWELLS, BURST - 1) : 0, whip: soft(seg(n, WHIP, WHIP + 5))})
// ---- the pieces
const strip = (p, q, w) => { p.l("K", q.slice(0, 4), w + 2, w * .9 + 2); p.l("G1", q.slice(0, 4), w, w * .9); p.l("G3", moved(q.slice(0, 4), 0, -w * .28), 1); const c = [q[3], mix(q[3], q[4], .5), q[4]]; p.l("K", c, w * .9 + 2, 2); p.l("C2", c, w * .8, 1) }
const hand = (p, F, T) => {
  const palm = [[62, 11], [57, 8.6], [49, 6], ...F.map(f => f[0]), [50, 28], [57, 26], [62, 23]], pelt = [...F].reverse().map(f => [f.slice(0, 4), 5.4, 4.2]).concat([[T.slice(0, 4), 6, 4.6]])
  for (const [q, w, e] of pelt) p.l("PR", q, w + 2, e + 2); p.l("PR", [...palm, palm[0]], 2); for (const [q, w, e] of pelt) p.l("P1", q, w, e); p.p("P1", palm); for (const f of [...F, T]) { p.l("K", f.slice(3), 4, 2); p.l("C2", f.slice(3), 2.6, 1) }
  p.l("PR", [[72, 17], [60, 17]], 14, 15); p.l("P1", [[72, 17], [60, 17]], 12, 13)          // his wrist: it comes out of the cuff and is narrower than the hand
}
const shut = (p, ink, q) => { p.l("K", [...q, q[0]], 2); p.p(ink, q) }
export function gloved({n = 0, aim = 0, only = null} = {}) {
  const s = new Sheet(200, 200, 130, 95), o = pose(n), {F, T} = o; s.turn(...FIST, aim, 1, -FIST[0], -FIST[1]); const p = pen(s, WRIST, 0), has = w => !only || only === w, burst = n >= BURST
  //   the front of the gun turns about the hinge while it's open, and is rammed back over his hand
  const at = q => q.map(v => { const [x, y] = turn(v, I.hinge, -o.tips); return [x + o.rams, y + o.rams * .7] }), [d0, d1, dy, dh] = I.drum
  if (has("hand")) hand(p, F, T); if (!has("gun")) return done(s)
  //   the grip: its end stands out below his hand, then it whips round the wrist and is the cuff
  { const k = o.whip, a = mix([[45, 26], [57, 25.6], [57, 32], [46, 32]], [[60, 6.6], [66, 7.4], [66, 26.6], [60, 27.4]], k), tail = mix([[51, 31], [51, 31], [51, 31]], [[69, 8.6], [70.4, 17], [69, 25.6]], k); if (k > 0) { p.l("K", tail, 5); p.l("B1", tail, 3) } shut(p, k < .5 ? "B0" : "G1", a); if (k < .5) p.l("A2", a.slice(2), 2); else p.l("G3", [[62, 7.6], [62, 26]], 1) }
  //   the frame between hand and drum, then the plate on the back of the hand
  { const k = soft(seg(n, SNAP, SLAMS[1])), q = mix([[40, -3.6], [46, -3.6], [51, 2], [53, 8], [45, 9.6], [30, 12], [30, 7]], [[43.4, 6.6], [49, 7], [56, 9], [58.4, 13], [58.4, 22], [52, 26], [43.4, 25]], k); shut(p, "G1", q); p.p("G2", [q[0], q[1], q[2], mix(q[0], q[6], .5)]) }
  //   the ring of the trigger, then the band on his first finger
  { const k = soft(seg(n, OPENS, SNAP)), c = mix([36, 11.6], mix(F[0][0], F[0][1], .62), k), r = mix([4.6, 3.6], [1.4, 3.6], k), C = Array.from({length: 13}, (_, i) => [c[0] + r[0] * Math.cos(i / 6 * Math.PI), c[1] + r[1] * Math.sin(i / 6 * Math.PI)]); if (n < BURST) { p.l("K", C, 3); p.l("G2", C, 1.4) } }
  if (!burst) {
    const w = I.half + 2.2 * o.swells, z = o.swells, up = [[I.mouth, I.axis - I.half], [11, I.axis - I.half - .4 * z], [17, I.axis - w], [25, I.axis - w - .6 * z], [d0, I.axis - I.half]], low = [[d0, I.axis + I.half], [25, I.axis + w + z], [17, I.axis + w], [11, I.axis + I.half + .6 * z], [I.mouth, I.axis + I.half]]; shut(p, "G1", at([...up, ...low])); p.l("G3", at(moved(up.slice(0, 4), 0, 1.6)), 1)
    shut(p, "A2", at([[I.mouth - 1, I.axis - I.half - .6], [I.mouth + 2, I.axis - I.half - .6], [I.mouth + 2, I.axis + I.half + .6], [I.mouth - 1, I.axis + I.half + .6]])); if (z > .4) for (const d of [-2.4, -.8, .8, 2.4]) { const c = at([[I.mouth, I.axis + d], [I.mouth - 6 * (z - .4), I.axis + d * 1.7]]); p.l("K", c, 3, 2); p.l("C2", c, 1.6, 1) }
    shut(p, "G2", at([[d0, dy - dh], [d1, dy - dh], [d1, dy + dh], [d0, dy + dh]]))
  } else {
    //   the plate over his knuckles, and the four strips: from the barrel, blown apart, onto his fingers. When they're blown apart they still hang on the drum
    const K = F.map(f => f[0]), B = [-2.8, -1, 1, 2.8].map((d, i) => [33, 26, 19, 12, 5].map((x, j) => [x + o.rams, I.axis + d * (1 - j * .06) + 5.6 + (i - 1.5) * (4 - j) * .5])), W = [[[41, 7], [36, .6], [29.4, -3.6], [22, -4], [15, -.4]], [[41, 13], [33.4, 9.6], [25.4, 9.4], [17.6, 11.6], [11, 16.4]], [[41, 19], [34, 22.6], [27.6, 27.6], [22, 33.6], [19.6, 41]], [[41.6, 25], [38, 32], [36.6, 40], [38.4, 47.4], [43, 53]]]
    for (const i of [3, 2, 1, 0]) strip(p, mix(mix(B[i], W[i], slam(seg(n, BURST - 1, BURST + 3))), F[i], slam(seg(n, SLAMS[i] - 2, SLAMS[i] + 1))), mix(4.4, 5.6, seg(n, SLAMS[i] - 2, SLAMS[i])))
    const q = [[K[0][0] - 3, K[0][1] - 3], [K[0][0] + 4, K[0][1] - 3.4], [K[3][0] + 4, K[3][1] + 3], [K[3][0] - 2, K[3][1] + 3.4], [K[2][0] - 4, K[2][1]], [K[1][0] - 4, K[1][1]]]; shut(p, "G2", q)
  }
  //   the bat's head: at the hump, then over the thumb, its jaw is the claw
  { const k = slam(seg(n, HEAD - 3, HEAD + 1)), J = mix([mix(I.jaw, [52, 3], soft(seg(n, SNAP, BURST)))], [T[1]], k)[0]; if (k < 1) shut(p, "C1", [[-5, 1], [-5.4, -2.4], [-1, -5], [3.4, -4.4], [4, 0], [1, 2.4]].map(([a, b]) => [J[0] + a, J[1] + b])); if (k > 0) strip(p, mix(T.map(() => J), T, k), 5.4) }
  //   the stone
  { const k = soft(seg(n, SNAP + 2, SLAMS[2])), g = mix(at([I.gem])[0], [49, 16.6], k), z = mix(3, 3.6, k); p.o("K", ...g, z + 1.4, z + .8); p.o("R2", ...g, z, z * .8); p.o("E2", g[0] - 1, g[1] - .6, z * .4) }
  return done(s)
}
