// His gun becomes the glove, on the hand that has just shot, and the glove becomes the ring again.
// The ring of the trigger snaps shut round his first finger and the grip hooks two prongs over his wrist: he can't let go any more. The drum tears open towards his hand like a mouth and takes his fingers; there the picture comes near, and it bites. Stillness: a barrel where his hand should be, and one sees four fingers in it. They push, the bat's head rolls over onto his thumb and bites that too, and they burst the barrel into four strips. The blow throws his arm up, and there the strips slam down on them one by one. Last the bars on his forearm spread, and between them the skin of iron tears out and snaps tight.
// Nothing comes out of thin air. The barrel: the four fingers with their claws. The drum: the plates over his knuckles, for they came through it. The frame: the back of the hand. The grip: the fan on his forearm. The ring of the trigger: the band on his first finger. The bat's head: the thumb, its jaw the claw. The stone: back along the barrel onto the back of the hand, full of his blood.
// Two places to measure from. In dots of the room from the middle of his feet, as everything of him; and from his wrist: a goes out along his hand, b across it to the little finger, in dots of the near picture (NEAR times the room's), whichever of the two pictures it is
// What flies is torn and uneven, without a knob or a curl; what has become a claw is a clean long spike with a needle's point
// n: the picture, 24 a second, 0 is the gun in his hand after the smoke
import {Sheet} from "./paint.js"
import {FIST, parts, shape} from "./smith.js"
import {GUN} from "./wretch.js"
import * as Near from "./near.js"
import {glove} from "./claws.js"
const {pen, done, back2, barrel2, mouth2, stone2, skull2} = parts, R = Math.PI / 180
const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k, clamp = k => Math.max(0, Math.min(1, k)), seg = (n, a, b) => clamp((n - a) / (b - a)), soft = k => k * k * (3 - 2 * k), slam = k => 1 - (1 - k) ** 3
const keys = (l, t) => { let i = 0; while (i < l.length - 1 && l[i + 1][0] <= t) i++; if (t <= l[0][0]) return l[0][1]; if (i === l.length - 1) return l[i][1]; return mix(l[i][1], l[i + 1][1], (t - l[i][0]) / (l[i + 1][0] - l[i][0])) }
// when what happens. SNAP: his fingers are in its mouth, and the one hard cut to the near picture. SHUT: the bite. TAKES: the thumb is a claw. BARS, SKIN: the fan. SINKS: his hands meet on the book. LETS: it lets go. ON: the ring is on the other hand
export const RING = 5, OPENS = 13, SNAP = 21, SHUT = 25, PUSH = 34, ROLLS = 37, BURST = 44, TAKES = 49, SLAMS = [52, 55, 58, 61], BARS = 64, SKIN = 67, LONG = 72, SINKS = 96, LETS = 103, ON = 122
// the near picture: so many times the room's, and he stands so much lower. SHIFT: where GLOVE's plates lie, turned over, against their own picture. Until then they're never turned, only moved by whole dots
export const NEAR = {z: 1.667, x: 0, y: 22}, SHIFT = [20, 9], TURN = 20
const CX = 124, GY = 190
export const stage = ([x, y]) => [CX + NEAR.z * x, GY + NEAR.y + NEAR.z * y], home = ([x, y]) => [(x - CX) / NEAR.z, (y - GY - NEAR.y) / NEAR.z]
// ---- his arm. Only his wrist and how the hand points are given, [picture, wrist, aim]; the elbow comes from them, so that upper arm and forearm are 36 and 27 in every picture. BACK: how far the cloth gives way, so one sees his wrist
export const BACK = 7, SHOULDER = [41, -75.6], ON_ = 14, LAST = home([129 + SHIFT[0], 108 + SHIFT[1]])
const WAY = [[0, [GUN.grip[0] + ON_, GUN.grip[1] + 1], GUN.aim], [RING, [-11, -60], 1], [OPENS, [3, -47], 0], [OPENS + 4, [13, -41], 7], [SNAP, [13, -40], 4], [SHUT, [17, -46], -4], [SHUT + 3, [12, -39], 6], [SHUT + 6, [12.4, -40.6], 3], [PUSH, [12.4, -40.6], 3], [BURST - 1, [13, -41.4], 0], [BURST + 2, [16, -50], 10], [TAKES, LAST, TURN], [LONG, LAST, TURN]]
//   the place of the ring on the other hand while that rests on the book, in dots of the near picture (ringAt in naberius.js)
export const RINGS = [116.7, 114.3]
export const near = n => n >= SNAP && n < ON
//   at the end his hand sinks on the book, the glove with it, by whole dots
export const sinks = n => { const k = soft(seg(n, SINKS, LETS)); return [Math.round(33 * k), Math.round(19 * k)] }
export const arm = n => {
  const v = keys(WAY.map(([t, w, a]) => [t, [...w, a]]), n), aim = v[2], down = sinks(n); let w = [v[0] + down[0] / NEAR.z, v[1] + down[1] / NEAR.z]
  let x = w[0] - SHOULDER[0], y = w[1] - SHOULDER[1], d = Math.hypot(x, y); if (d > 62.6) { w = [SHOULDER[0] + x * 62.6 / d, SHOULDER[1] + y * 62.6 / d]; x *= 62.6 / d; y *= 62.6 / d; d = 62.6 }
  const l = (d * d + 36 * 36 - 27 * 27) / (2 * d), h = Math.sqrt(Math.max(0, 36 * 36 - l * l)), e = [SHOULDER[0] + x / d * l + y / d * h, SHOULDER[1] + y / d * l - x / d * h], c = Math.cos(aim * R), s = Math.sin(aim * R)
  return {elbow: e, wrist: w, cuff: mix(w, e, BACK / 27), aim, grip: [w[0] - ON_ * c - s, w[1] - ON_ * s + c]}
}
// ---- his fingers, from the wrist. Each: knuckle, two joints, where the claw begins, its tip. In the fist; pulled straight; in the barrel; and as GLOVE's glove has them
const FISTED = [[[20, -10], [32, -9], [31, -2], [27, 0], [24, 0]], [[22, -3], [30, 1], [29, 5], [25, 5], [22, 5]], [[22, 4], [29, 9], [28, 12], [24, 12], [21, 12]], [[20, 10], [26, 14], [25, 17], [22, 17], [19, 16]]]
const STRAIGHT = [[[20, -12], [32, -19], [43, -20], [50, -19], [61, -15]], [[23, -4], [37, -8], [49, -8], [57, -8], [68, -6]], [[23, 4], [38, 4], [50, 5], [58, 5], [69, 5]], [[20, 11], [32, 15], [42, 17], [49, 17], [60, 14]]]
const INSIDE = [-1.5, -.5, .5, 1.5].map(d => [[31 - Math.abs(d), d * 8.6], [44, d * 5], [56, d * 3.4], [66, d * 3], [76, d * 2.6]])
const G = ([x, y]) => { const c = Math.cos(TURN * R), s = Math.sin(TURN * R), u = x - 118, v = y - 108; return [u * c - v * s, u * s + v * c] }
export const GLOVE = [[[152, 77], [159, 71], [169, 62], [178, 54], [203, 50]], [[161, 87], [176, 75], [187, 69], [195, 63], [221, 61]], [[161, 97], [179, 92], [190, 88], [198, 86], [220, 75]], [[163, 108], [176, 109], [187, 110], [196, 109], [214, 99]]].map(f => f.map(G))
//   on the book, tired, when the iron has let go of them
const RESTS = [[[27, -13], [37, -17], [45, -15], [49, -11], [54, -5]], [[29, -4], [41, -7], [50, -5], [54, -1], [59, 5]], [[29, 5], [41, 3], [49, 5], [53, 9], [57, 15]], [[26, 13], [36, 13], [43, 15], [46, 19], [49, 24]]]
const THUMB = {rests: [[6, -8], [17, -18], [27, -22], [33, -21], [41, -17]], fist: [[6, -8], [12, -15], [19, -17], [23, -16], [28, -15]], straight: [[6, -8], [14, -21], [20, -31], [24, -37], [30, -43]], glove: [[118, 95], [127, 79], [133, 66], [139, 58], [164, 52]].map(G)}
//   the four strips when the barrel is burst: straight, each along its finger but further out, snapped at the joints
const FLARE = [[[43, -12], [56, -24], [70, -31], [82, -42], [101, -50]], [[46, -4], [62, -13], [78, -17], [91, -27], [110, -32]], [[46, 5], [62, 8], [78, 16], [91, 18], [111, 27]], [[43, 12], [54, 24], [67, 33], [77, 46], [90, 58]]]
//   the bars on his forearm: two go past the wrist, one on each side, and beyond the cuff each is two, all of another length. In flight; struck into the sleeve; and spread as in the glove
const BARS_ = {leap: [[[-3, -12], [-8, -36], [-27, -47]], [[-6, -11], [-27, -30], [-52, -27]], [[-6, 11], [-30, 26], [-54, 17]], [[-3, 12], [-10, 34], [-30, 40]]], bite: [[[-10, -13], [-24, -20], [-33, -13]], [[-10, -11], [-34, -11], [-54, -4]], [[-10, 12], [-30, 10], [-44, 4]], [[-10, 13], [-24, 21], [-39, 25]]], fan: [[[77, 95], [47, 108]], [[65, 113], [43, 127]], [[76, 144], [49, 146]], [[98, 149], [66, 160]]].map(q => [[-3, 0], ...q.map(G)])}
//   what is left of a finger when its iron is gone: the claws were longer than he is
const bare = f => f.map(p => mix(f[0], p, .62))
//   when the iron runs off which finger, the thumb last in the row
const GONE = [LETS + 11, LETS + 9, LETS + 6, LETS + 4, LETS + 7]
export const pose = n => {
  if (n >= LETS) { const at = i => soft(seg(n, GONE[i], GONE[i] + 4)); return {n, F: GLOVE.map((f, i) => mix(bare(f), RESTS[i], at(i))), T: mix(bare(THUMB.glove), THUMB.rests, at(4)), open: 0, push: 0} }
  const st = slam(seg(n, OPENS + 1, OPENS + 5)), into = slam(seg(n, SHUT - 3, SHUT)), F = [0, 1, 2, 3].map(i => n < SHUT ? mix(mix(FISTED[i], STRAIGHT[i], st), INSIDE[i], into) : n < BURST - 1 ? INSIDE[i] : mix(INSIDE[i], GLOVE[i], keys([[BURST - 1, 0], [BURST + 2, .72], [SLAMS[i] - 1, .68], [SLAMS[i], 1.06], [SLAMS[i] + 2, 1]], n)))
  return {n, F, T: n < SNAP ? mix(THUMB.fist, THUMB.straight, st) : mix(THUMB.straight, THUMB.glove, keys([[ROLLS + 3, 0], [BURST, .2], [TAKES, 1.05], [TAKES + 2, 1]], n)), open: keys([[OPENS - 1, 0], [OPENS + 2, 1.1], [OPENS + 5, 1], [SHUT - 2, .9], [SHUT, 0]], n), push: seg(n, PUSH, BURST - 1)}
}
// which of GLOVE's plates lie on him already, and which are gone again
const ROW = ["one", "two", "three", "four"], FAN = [1, 2, 3, 4, 5].flatMap(i => ["fanRib" + i, "fanJoint" + i, "fanClaw" + i]).concat("fanRim", "fanBlood", "fanHorn1", "fanHorn2"), SKINS = [1, 2, 3, 4].map(i => "fanPanel" + i), THUMBS = ["thumb1", "thumb2", "thumb3", "thumbClaw"], BACK_ = ["back", "tear", "tearSinews", "wrist"], GEM = ["gemBed", "gemSplinters", "gem"], ofFinger = i => [ROW[i] + "Knuckle", ROW[i] + 1, ROW[i] + 2, ROW[i] + 3, ROW[i] + "Claw", ...(i === 3 ? ["fourSlit", "fourSinew"] : [])]
const GOES = [[LETS + 1, [...FAN, ...SKINS]], [GONE[3], ofFinger(3)], [GONE[2], ofFinger(2)], [GONE[4], THUMBS], [LETS + 3, GEM], [GONE[1], ofFinger(1)], [GONE[0], ofFinger(0)], [LETS + 13, BACK_]]
export const clad = n => { const l = [...(n >= BARS ? FAN : []), ...(n >= BARS ? SKINS : []), ...(n >= SLAMS[1] ? BACK_ : []), ...[0, 1, 2, 3].flatMap(i => n >= SLAMS[i] ? ofFinger(i) : []), ...(n >= SLAMS[2] ? GEM : []), ...(n >= TAKES ? THUMBS : [])], gone = new Set(GOES.flatMap(([t, q]) => n >= t ? q : [])); return l.filter(q => !gone.has(q)) }
//   how far the skin between the bars is torn out: from the wrist and from the claws, and in the middle a gap with a ragged edge
export const skin = n => n < BARS || n >= SKIN ? 1 : .1 + .2 * (n - BARS)
const chance = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v) }
//   GLOVE's plates that lie on him in picture n, as one sheet, and where it's laid
export const plates = n => {
  const l = clad(n), [dx, dy] = sinks(n), whole = n >= LONG && n < LETS + 2, out = skin(n)
  return l.length && {x: SHIFT[0] + dx - CX, y: SHIFT[1] + dy - GY, make: () => {
    if (whole) return glove({flip: true}); const s = glove({flip: true, only: n >= BARS && n < LETS ? [...l, "sleeve"] : l}); if (out >= 1) return s
    const b = glove({flip: true, only: [...l.filter(q => !SKINS.includes(q)), "sleeve"]})
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const u = 247 - (x - s.ox) - 112, v = y - s.oy - 107, d = Math.hypot(u, v) / 46, w = .16 * (chance(Math.round(Math.atan2(v, u) * 14), 3) - .5) + .1 * (chance(x >> 1, y >> 1) - .5); if (d > out + w && d < 1.06 - out * .8 + w) for (let i = (y * s.w + x) * 4, j = 0; j < 4; j++) s.data[i + j] = b.data[i + j] } return s }}
}
// a torn piece of iron along a way: from its root to a real point, its edges in teeth of uneven length that lean to the tip. w: how wide at the root and before the point
const BITE = [.2, 1.5, -.7, .6, 2.3, -.4, .3, 1.1, -1, .4, 1.9, -.6]
const torn = (q, w0, w1, seed = 0, rough = 1) => {
  const at = [], L = q.slice(1).map((p, i) => Math.hypot(p[0] - q[i][0], p[1] - q[i][1])), all = L.reduce((a, b) => a + b, 0), N = Math.max(4, Math.round(all / 4)); for (let i = 0; i <= N; i++) { let d = all * i / N, j = 0; while (j < L.length - 1 && d > L[j]) d -= L[j++]; const u = [(q[j + 1][0] - q[j][0]) / (L[j] || 1), (q[j + 1][1] - q[j][1]) / (L[j] || 1)]; at.push([q[j][0] + u[0] * d, q[j][1] + u[1] * d, u, i / N]) }
  const side = m => at.slice(0, -1).map(([x, y, u, t], i) => { const w = (w0 + (w1 - w0) * Math.min(1, t / .72)) / 2 * (t > .72 ? (1 - t) / .28 : 1), b = i && t < .9 ? rough * BITE[(i * 5 + seed * 7 + (m > 0 ? 3 : 0)) % BITE.length] : 0; return [x - u[1] * m * (w + b), y + u[0] * m * (w + b)] }); return [...side(-1), at.at(-1).slice(0, 2), ...side(1).reverse()]
}
//   a clean long spike along a way: round in its bend, a needle at its end. w: how wide at the root
const spike = (p, q, w, bright = .45, ink = "P1", light = "PR") => {
  const N = 14, at = Array.from({length: N + 1}, (_, i) => { const t = i / N; return mix(mix(q[0], q[1], t), mix(q[1], q[2], t), t) }), wide = i => w / 2 * (1 - (i / N) ** 1.6), side = m => at.map(([x, y], i) => { const a = at[Math.max(0, i - 1)], b = at[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - (b[1] - a[1]) / l * m * wide(i), y + (b[0] - a[0]) / l * m * wide(i)] }), A = side(-1), B = side(1), k = Math.round(N * bright), all = [...A, ...B.slice(0, -1).reverse()]
  p.l("K", [...all, all[0]], 2); p.p(ink, all); p.l(light, at.slice(0, k + 1).map(([x, y]) => [x, y - w * .2]), 1); p.p("C1", [...A.slice(k), ...B.slice(k, -1).reverse()]); const top = A[k][1] < B[k][1] ? A : B; p.p("C2", [...top.slice(k), ...at.slice(k, -1).reverse()])
}
const iron = (p, q, ink = "P1", light = "P3") => { p.l("K", [...q, q[0]], 2); p.p(ink, q); p.l(light, q.slice(1, Math.max(3, q.length >> 2)), 1) }
// ---- the pieces, each on a pen that lies in the frame of his wrist
//   his hand, his own black with the pale line round it, lighter planes on the back and on each finger, sinews; k: how large a dot of the frame is. hurt: where teeth and iron have been
function hand(h, k, {F, T}, hurt = 0) {
  const t = w => Math.max(1, w * k), palm = [[-2, -8], [4, -8.4], [7, -12], ...F.map((f, i) => [f[0][0] + 1, f[0][1] + (i === 0 ? -4 : i === 3 ? 4 : 0)]), [7, 13], [4, 8.6], [-2, 8.4]], all = [T, ...F], flesh = all.map((f, i) => [f.slice(0, 4), i ? 9 : 10, 6])
  for (const [q, w, e] of flesh) h.l("PR", q, t(w) + 2, t(e) + 2); h.l("PR", [...palm, palm[0]], 2); for (const [q, w, e] of flesh) h.l("P1", q, t(w), t(e)); h.p("P2", palm)
  for (const [i, f] of all.entries()) { const up = f.slice(0, 4).map(([x, y]) => [x, y - 1.4]); h.l(k === 1 ? "P2" : "P3", up.slice(i ? 0 : 1), t(4.4), t(2.6)); if (k === 1) h.l("P3", up.slice(i ? 0 : 1).map(([x, y]) => [x, y - 1]), 2.4, 1.4); if (k === 1) for (const j of [1, 2]) h.l("PR", [mix(f[j], f[j - 1], .12), mix(f[j], f[j + 1], .12)].map(([x, y]) => [x, y - 2.4]), 1.6, 1.4) }          // each finger has its light on the upper side, brightest on the joints
  h.p("P3", [[10, -8], [F[0][0][0] - 3, F[0][0][1]], [F[1][0][0] - 2, F[1][0][1]], [F[2][0][0] - 4, F[2][0][1]], [18, 6], [9, 3]]); for (const f of F.slice(0, 3)) { const a = mix(f[0], [0, 0], .12), b = mix(f[0], [0, 0], .8); h.l("K", [[a[0], a[1] + 1.4], [b[0], b[1] + 1]], 1); h.l("PR", [a, b], 1) }
  for (const f of all) { h.l("K", f.slice(3), t(6.4), 2); h.l("C1", f.slice(3), t(4.6), 1); h.l("C2", f.slice(3).map(([x, y]) => [x, y - .8]), t(2), 1) }
  if (hurt) for (const [i, f] of F.entries()) for (const [j, l] of [[0, 9], [1, 5]]) { const [x, y] = mix(f[j], f[j + 1], .3); h.l("B1", [[x, y - 2], [x + 1, y + 2]], 2.4, 1.4); if ((i + j) % 2) h.l("B1", [[x, y + 2], [x - 1, y + l]], 1.4, 1); h.l("B2", [[x, y - 1], [x, y + 1]], 1) }
}
function wrist(h, st, k, W, E) {          // it comes out of the dark of the cuff. Narrower than the hand, a knob of bone on the little finger's side, two sinews that run on into the back of his hand
  const l = Math.hypot(E[0] - W[0], E[1] - W[1]), u = [(E[0] - W[0]) / l, (E[1] - W[1]) / l], at = (d, w) => [W[0] + (u[0] * d - u[1] * w) * k, W[1] + (u[1] * d + u[0] * w) * k], up = [h.at([6, -8]), at(2, 8), at(10, 7.4), at(13, 5.6)], low = [at(14, 2), at(14, -2), at(13, -5.6), at(10, -7.4), at(8, -7.6), at(6, -9.8), at(3, -9.6), at(1, -8), h.at([6, 8])]
  st.l("K", [...up, ...low, up[0]], 3); st.l("PR", [low[3], low[4], low[5], low[6], low[7], low[8]], 2); st.l("PR", up.slice(0, 3), 2); st.p("P2", [...up, ...low]); st.p("P3", [h.at([6, -5]), at(2, 5), at(9, 5), at(9, 1), at(2, 0), h.at([6, 0])]); st.l("PR", [at(5.4, -7.6), at(3.4, -7.4)], 2 * k)
  for (const d of [3, -1.6]) { st.l("K", [at(9, d - 1), at(0, d - 1), h.at([10, -d * 2 + 1])], 1); st.l("PR", [at(9, d), at(0, d), h.at([10, -d * 2])], 1) } st.l("P0", [at(12, 6.4), at(11, 0), at(12, -6.4)], 3.4 * k)
}
// ---- what flies and what stays: drops of blood, splinters of iron, a piece of the golden mouth. [picture, from (frame of his wrist), how fast, "drop" | "iron" | "gold", how large]. They fall on the book and the floor, and there they lie
const BITS = [[SHUT, [30, -12], [2, -3], "drop", 2.4], [SHUT, [31, 14], [1.4, -1], "drop", 2.6], [SHUT + 1, [28, 4], [2.4, -2.6], "drop", 2], [SHUT + 1, [30, 16], [.4, 0], "drop", 3], [SHUT + 4, [30, 15], [0, 0], "drop", 2.4], [SHUT + 9, [29, 14], [0, 0], "drop", 2], [BURST, [60, 0], [-4.6, -4], "iron", 5], [BURST, [90, 4], [-3, -2.4], "gold", 6], [BURST, [70, -6], [1, -5], "iron", 4], [BURST, [62, 6], [-2, -1], "drop", 3], [BURST, [66, 0], [-5, -3], "drop", 2.6], [BURST + 1, [50, 8], [2, -3.4], "drop", 2.6], [BURST + 1, [48, -8], [-1, -5.4], "drop", 2.4], [BURST + 1, [58, 10], [-.6, -1], "iron", 6], ...SLAMS.map((t, i) => [t, GLOVE[i][1], [-1.6 + i, -1.6], "drop", 2.4])]
// ---- the drawing: sheets as large as the picture, laid one over the other: "under", which begins with his wrist, so that it lies on the dark of the cuff, GLOVE's plates, "over". only: one piece alone, for the sheet that says what becomes what
export const PIECES = ["wrist", "spray", "grip", "gullet", "behind", "hand", "frame", "barrel", "drum", "ring", "head", "stone", "flow", "bits"], LAYER = {under: ["wrist", "spray", "grip", "gullet", "behind", "hand", "frame"], over: ["barrel", "drum", "ring", "head", "stone", "flow", "bits"]}
export function gloved({n = 0, only = null} = {}) {
  const s = new Sheet(248, 216, 0, 0), o = pose(n), {F, T, open, push} = o, a = arm(n), big = near(n), c = Math.cos(a.aim * R), v = Math.sin(a.aim * R), k = big ? 1 : 1 / NEAR.z, put = p => big ? stage(p) : [CX + p[0], GY + p[1]], W = put(a.wrist), E = put(a.elbow), z = shape("slim")
  const h = pen(s, [0, 0], 0, 1, ([x, y]) => [W[0] + k * (-x * c - y * v), W[1] + k * (-x * v + y * c)]), st = pen(s, [0, 0], 0), on = w => !only || (LAYER[only] ? LAYER[only].includes(w) : only === w)
  if (on("wrist")) wrist(h, st, k, W, E)
  if (!big) {
    // in the room: his fist and the gun as WAX and GUN have them (the caller lays them); here only what is new. First the ring shuts and two prongs hook over his wrist, then its mouth opens
    const g = ([x, y]) => [CX + a.grip[0] + (x - FIST[0]) * c - (y - FIST[1]) * v, GY + a.grip[1] + (x - FIST[0]) * v + (y - FIST[1]) * c], b = pen(s, [0, 0], 0, 1, g), w = slam(seg(n, RING, RING + 4)), wide = open > .02
    //   two hooks out of the grip, one from below and one from above, each with one bend; their needles sit in the wrist, and there it bleeds
    const prong = (q, drip) => { spike(b, q, 5.4, .55, "G1", "G3"); if (w === 1 && drip) b.l("B2", [q[2], [q[2][0] + .6, q[2][1] + drip * seg(n, RING + 4, OPENS)]], 1.4, 1) }
    if (on("grip") && w > 0) { prong(mix([[43, 27], [45, 28], [47, 27]], [[43, 28], [61, 33], [57, 16]], w), 5); prong(mix([[45, 5], [47, 4], [49, 4]], [[45, 4], [62, -1], [59, 13]], w), 0) }
    if (!wide) {          // the ring of the trigger draws together round his first finger like a snare, on one side first
      if (on("ring") && w > 0) { const [x, y] = z.ring, e = mix(5.6, 3.8, w), q = [[x - e, y - 5], [x - e + .4, y + e * .5], [x + .6, y + e], [x + e, y + 1], [x + e, y - 5]]; b.l("K", q, 3.6); b.l("G3", q, 1.8); b.l("L", q.slice(0, 2), 1); b.l("B2", [[x + 1, y + e + 1], [x + 1, y + e + 1 + 9 * seg(n, RING + 3, OPENS)]], 1.6, 1) }
      return done(s, true) }
    const f = h.turned([51, 0], -14 * open, 1, [21 * open, open]), body = pen(s, [0, 0], 0, 1, ([x, y]) => f.at([51 + (z.drum[0] - x) * NEAR.z, (y - 4.5) * NEAR.z]))
    if (on("gullet")) Near.smalljaws(body, {open: clamp(open), part: "back"}); if (on("hand")) hand(h, k, o); if (on("frame")) back2(b, z, {}, {frame: 1}); if (on("ring")) { const [x, y] = mix(F[0][0], F[0][1], .7); h.l("K", [[x, y - 6], [x, y + 6]], 4); h.l("G3", [[x, y - 6], [x, y + 6]], 2) }
    if (on("barrel")) { barrel2(body, z); mouth2(body, z) } if (on("stone")) stone2(body, z, {gem: .5}); if (on("drum")) Near.smalljaws(body, {open: clamp(open), part: "front"}); if (on("head")) { const [x0, y0] = body.at([z.jaw[0], z.jaw[1] - Near.SMALL.lift * open]); skull2(pen(s, [0, 0], 0, 1, ([x, y]) => [x0 + x - z.jaw[0], y0 + y - z.jaw[1]]), z, .4, 1) }
    return done(s, true)
  }
  const shut = n >= SHUT, far = 1 - slam(seg(n, SNAP - 1, SHUT)), f = h.turned([51, 0], -10 * far, 1, [17 * far, 2 * far])
  // the burst throws blood out behind his fingers, in long ragged tongues, no two alike; it falls and is gone in half a second
  if (on("spray") && n >= BURST && n < BURST + 8) { const u = n - BURST, big_ = slam(seg(u, -1, 3)), thin = 1 - seg(u, 3, 9), L = [[-158, 26], [-128, 40], [-98, 58], [-74, 44], [-50, 66], [-30, 52], [-8, 72], [12, 56], [34, 70], [56, 44], [80, 56], [106, 34], [140, 28]]; for (const [ink, m] of [["B0", 1], ["B1", .72], ["B2", .4]]) for (const [i, [d, l]] of L.entries()) { const a = d * R, e = l * big_ * m, w = 13 * m * thin + .4, fall = .22 * u * u, c = [58, 0]; if (thin <= 0) continue; h.p(ink, [[c[0] - Math.sin(a) * w, c[1] + Math.cos(a) * w], [c[0] + Math.cos(a) * e * .5 - Math.sin(a) * w * .5, c[1] + Math.sin(a) * e * .5 + Math.cos(a) * w * .5 + fall * .4], [c[0] + Math.cos(a) * e, c[1] + Math.sin(a) * e + fall], [c[0] + Math.cos(a) * e * .46 + Math.sin(a) * w * .6, c[1] + Math.sin(a) * e * .46 - Math.cos(a) * w * .6 + fall * .4], [c[0] + Math.sin(a) * w, c[1] - Math.cos(a) * w]]) } }
  // the bars of the grip. After the bars have spread they're GLOVE's
  if (on("grip") && n < BARS) {
    const go = seg(n, SNAP, SHUT + 1), wide = keys([[BURST, 0], [TAKES, .3], [SLAMS[3], .4], [BARS, 1]], n), root = keys([[BURST, 0], [SLAMS[1], .5], [BARS, 1]], n)
    for (const e of [-1, 1]) iron(h, torn([mix([24, e * 14], [6, e * 5], root), mix([6, e * 11.6], [0, e * 4], root), mix([-17, e * 12], [-12, e * 5], root)], 5, 4, 3 + e, .5), "P2", "PR")
    for (let i = 0; i < 4; i++) spike(h, go < 1 ? mix(BARS_.leap[i], BARS_.bite[i], go ** 2) : mix(BARS_.bite[i], BARS_.fan[i], wide), 7)
  }
  if (!shut && on("gullet")) Near.jaws(f, {open, part: "back"})
  const go = i => slam(seg(n, SLAMS[i] - 2, SLAMS[i])), out = slam(seg(n, BURST - 1, BURST + 2)), sway = n >= BURST + 2 ? Math.sin((n - BURST) * 1.7) * 1.4 : 0, burst = n >= BURST, peel = (i, is) => { if (burst && on(is) && n < SLAMS[i]) Near.strip(h, mix(mix([44, 56, 68, 80, 95].map(x => [x, (i - 1.5) * 4]), FLARE[i].map(([x, y], j) => [x, y + sway * j / 4 * (i % 2 ? 1 : -1)]), out), GLOVE[i], go(i)), i, {inside: i === 1 || i === 2 ? 1 - go(i) : 0}) }
  for (const i of [2, 1]) if (n < SLAMS[i] - 1) peel(i, "behind"); if (on("hand")) hand(h, 1, o, shut ? 1 : 0)
  if (on("frame") && n >= SNAP && n < SLAMS[1]) { const q = soft(seg(n, BURST, SLAMS[1])); Near.frame(h.turned([0, 0], 0, 1, [mix(shut ? 0 : 5 * far, 4, q), 0])) }
  for (const i of [2, 1]) if (n >= SLAMS[i] - 1) peel(i, "barrel"); peel(3, "barrel"); peel(0, "barrel")
  if (!burst) {
    if (on("barrel")) { Near.barrel(f, {push, fire: push}); Near.mouth(f, {push}) }
    if (on("drum")) Near.jaws(f, {open, part: "front", skull: false, push})
  } else if (on("drum")) for (let i = 0; i < 4; i++) if (n < SLAMS[i]) { const [x, y] = mix([42, (i - 1.5) * 7], F[i][0], .6), q = [[x - 7, y - 3], [x + 3, y - 6], [x + 10, y - 1], [x + 4, y + 5], [x - 4, y + 4]]; iron(h, q, "G1", "G3") }
  if (on("ring") && burst && n < SLAMS[0]) { const [x, y] = mix(F[0][0], F[0][1], 1.1); h.l("K", [[x - 1, y - 6], [x + 2, y + 5]], 5); h.l("G2", [[x - 1, y - 6], [x + 2, y + 5]], 3); h.l("L", [[x - 1, y - 6], [x, y - 3]], 1) }
  // the bat's head: on the upper jaw, then on the drum; it rolls over onto his thumb and bites its tip, and in the burst it pushes itself down over it. A short thick shred of iron still holds it
  if (on("head") && n < TAKES) {
    const tip = mix(T[2], T[3], .6), d = Math.atan2(T[3][1] - T[1][1], T[3][0] - T[1][0]) / R, r = soft(seg(n, ROLLS, ROLLS + 3)), down = seg(n, BURST - 1, TAKES - 1), on_ = [40 - 4 * open + 17 * far, -21 - 9.6 * open + 2 * far], at = mix(on_, mix(tip, T[1], down * .8), r), deg = mix(24 * open - 10 * far, d + 6, r), jaw = keys([[SNAP, 16], [SHUT, 4], [ROLLS, 10], [ROLLS + 1, 46], [ROLLS + 3, 14], [BURST, 26], [TAKES, 6]], n)
    if (r > 0) iron(h, torn([[41, -13], mix([41, -13], at, .55).map((x, i) => x + (i ? 2 : 3)), at], 8, 6, 5, 1), "P2", "PR"); if (r > 0) h.l("B2", [[tip[0], tip[1]], [tip[0] - 3, tip[1] + 9]], 2, 1); Near.head(h.turned([0, 0], deg, mix(.84, 1, r), at), {free: true, jaw})
  }
  // the stone: along the barrel back to the back of his hand, on its sinew, and it grows as it drinks
  if (on("stone") && n < SLAMS[2]) { if (!burst) Near.stone(f, {gem: .5 + .4 * push}); else { const g = soft(seg(n, BURST, SLAMS[2])), [x, y] = mix([62, 0], [23.7, 2.2], g), w = mix(6, 10, g), e = mix(4, 6, g), D = d => [[x - w - d, y], [x - w * .4, y - e - d], [x + w * .5, y - e - d], [x + w + d, y], [x + w * .4, y + e + d], [x - w * .5, y + e + d]], q = D(0); h.l("K", [[2, 1], [x, y]], 4); h.l("T1", [[2, 1], [x, y]], 2.4); h.l("T2", [[2, 0], [x, y - 1]], 1); h.p("K", D(2)); h.p("R1", q); h.p("R2", [q[0], q[1], q[2], q[3], [x + 2, y + 1]]); h.p("R3", [q[1], q[2], [x + 1, y - .4], [x - w * .5, y]]); h.r("E3", x + 1, y - e + 2, x + 2, y - e + 2) } }
  if (on("flow") && n > LETS) {          // all of it runs over the book to the finger the ring came from, the stone rides in front; there it winds itself round and gets tight
    const B = h.at([24, 0]), M = [(B[0] + RINGS[0]) / 2 + 2, Math.min(B[1], RINGS[1]) - 17], way = k => mix(mix(B, M, k), mix(M, RINGS, k), k), t1 = slam(seg(n, LETS, LETS + 7)), t0 = soft(seg(n, LETS + 10, ON - 2)), much = 1 - .55 * t0, N = 16
    if (t0 < 1) {
      const q = Array.from({length: N + 1}, (_, i) => way(mix(t0, t1, i / N))), w = i => (6.6 * (1 - .62 * i / N) * much + 1.2) * (i ? 1 : .4), S = m => q.map(([x, y], i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = w(i) + (i % 3 === (m > 0 ? 1 : 2) ? 1.6 : 0); return [x - (b[1] - a[1]) / l * m * e, y + (b[0] - a[0]) / l * m * e] }), A = S(-1), all = [...A, ...S(1).reverse()]
      st.l("K", [...all, all[0]], 3); st.p("P1", all); st.l("PR", A.slice(0, -1), 1); st.l("P3", q.map(([x, y], i) => [x, y - w(i) * .3]), 2, 1); st.l("B1", q.map(([x, y], i) => [x + 1, y + w(i) * .35 + (i % 2)]), 1.6, 1); st.l("B2", q.slice(3, 11).map(([x, y], i) => [x + 1, y + 1 + (i % 2)]), 1)
      const [x, y] = way(t1); st.p("K", [[x - 7, y], [x - 2, y - 6], [x + 4, y - 5], [x + 7, y], [x + 2, y + 6], [x - 4, y + 5]]); st.p("R2", [[x - 5, y], [x - 1, y - 4], [x + 3, y - 3.4], [x + 5, y], [x + 1, y + 4], [x - 3, y + 3.4]]); st.p("R3", [[x - 4, y - .4], [x - 1, y - 3.4], [x + 2, y - 3], [x, y]])
    }
    const wind = seg(n, LETS + 6, ON - 2); if (wind > 0 && n < ON - 2) { const [x, y] = RINGS; for (const [i, r] of [[0, 6.4], [1, 8], [2, 9.4]]) { const z_ = clamp(wind * 3 - i); if (z_ <= 0) continue; const e = r - 2.4 * t0, q = [[x - e, y + 3 - i * 3], [x - e * .4, y + 6 - i * 3.4], [x + e * .5, y + 5 - i * 3.6], [x + e, y + 1 - i * 3]]; st.l("K", q, 4.4, 3); st.l("G1", q, 2.6, 1.4); st.l("G3", q.map(([u, w_]) => [u, w_ - .8]), 1, 1) } }
  }
  if (on("bits")) for (const [t, from, [vx, vy], kind, size] of BITS) { const u = n - t; if (u < 0) continue; const w0 = stage(arm(t).wrist), q0 = arm(t).aim * R, x0 = w0[0] - from[0] * Math.cos(q0) - from[1] * Math.sin(q0), y0 = w0[1] - from[0] * Math.sin(q0) + from[1] * Math.cos(q0), y = y0 + vy * u + .42 * u * u, x = x0 + vx * u; if (y > 205) continue; const j = vy + .84 * u; if (kind === "drop") { st.l("B0", [[x - vx * .7, y - j * .7], [x, y]], 1, size); st.o("B2", x, y, size * .5, size * .62) } else { const d = u * 40 * R + t, q = [[-1, -.5], [.2, -.7], [1.2, 0], [.1, .3], [-.5, .8]].map(([p, r]) => [x + size * (p * Math.cos(d) - r * Math.sin(d)), y + size * (p * Math.sin(d) + r * Math.cos(d))]); st.l("K", [...q, q[0]], 2); st.p(kind === "gold" ? "A3" : "P3", q) } }
  return done(s, true)
}
// ---- his faces: he bites it down. All three jaws stay shut; the lips go off the teeth, the ears lie back, in the middle one eye is pressed shut on the bite and in the burst. Between them he looks at the barrel. When the glove sits, his lip stays up on one side, and that is a grin
export const feels = (s, n) => {
  const wild = n >= SNAP && n < SHUT + 6 || n >= BURST - 2 && n < SLAMS[3], hurt = n < RING ? 0 : n < OPENS ? .4 : n < SNAP ? .7 : wild ? 1 : n < BURST ? .6 : n < LONG ? .8 : n < LETS ? .5 : n < ON ? .6 : 0, grin = n >= SKIN + 3 && n < ON + 10
  return {mid: {...s.mid, jaw: 0, read: 0, lid: grin ? .3 : 0, sneer: grin ? .7 : hurt, wince: wild ? 1 : 0, down: n < RING ? 0 : wild ? 1 : .6, look: wild ? 0 : 1, ear: hurt > .5 ? 1 : 0}, left: {...s.left, jaw: 0, lid: wild ? .5 : 0, lip: hurt, ear: hurt, tip: wild ? 4 : 0, look: 0}, right: {...s.right, jaw: 0, lid: 0, lip: hurt, ear: hurt, tip: wild ? -4 : 0, look: 0}}
}
