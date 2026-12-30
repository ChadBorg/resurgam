// His gun becomes the glove, on the hand that has just shot. It breaks open at its hinge like a mouth and pulls his fingers straight; on the bite the picture comes near: they're in the drum up to the knuckles, and the end of the grip shoots back over his forearm in five torn rods and holds on to the sleeve. For a moment he has a barrel where his hand should be. Then his fingers burst it from the mouth back into four strips, the blow throws his arm up, and the strips slam down on them one by one.
// Nothing comes out of thin air. The barrel, cut open and rolled out flat: the four fingers with their claws. The drum: the plate over his knuckles, for they came through its chambers. The frame: the back of the hand. The grip, three bands, spine and strap: the five rods of the fan, its flesh the skin between them. The ring of the trigger: the band on his first finger. The bat's head: the thumb, its jaw the claw. The stone: back along the barrel onto the back of the hand, full of his blood.
// Two places to measure from. In the gun's own frame as smith.js has it, while it's still a gun; and from his wrist: a goes out along his hand, b across it to the little finger, in dots of the near picture (NEAR times the room's), whichever of the two pictures it is
// Everything new that tears is sharp and uneven: no knob, no round bow, no two edges alike
// n: the picture, 24 a second, 0 is the gun in his hand after the smoke, LONG the finished glove (its plates are GLOVE's)
import {Sheet} from "./paint.js"
import {FIST, parts, shape} from "./smith.js"
import {GUN} from "./wretch.js"
const {pen, done, moved, back2, barrel2, mouth2, drum2, stone2, skull2} = parts, R = Math.PI / 180
const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k, clamp = k => Math.max(0, Math.min(1, k)), seg = (n, a, b) => clamp((n - a) / (b - a)), soft = k => k * k * (3 - 2 * k), slam = k => 1 - (1 - k) ** 3
const keys = (l, t) => { let i = 0; while (i < l.length - 1 && l[i + 1][0] <= t) i++; if (t <= l[0][0]) return l[0][1]; if (i === l.length - 1) return l[i][1]; return mix(l[i][1], l[i + 1][1], (t - l[i][0]) / (l[i + 1][0] - l[i][0])) }
// when what happens. SNAP: the bite, and the one hard cut to the near picture
export const WHIP = 6, OPENS = 12, SNAP = 24, SWELLS = 36, BURST = 46, UP = 51, SLAMS = [54, 57, 60, 63], HEAD = 67, LONG = 72
// the near picture: so many times the room's, and he stands so much lower. SHIFT: where GLOVE's plates lie, turned over, against their own picture
export const NEAR = {z: 1.667, x: 0, y: 22}, SHIFT = [26, 9], TURN = 20
const CX = 124, GY = 190, stage = ([x, y]) => [CX + NEAR.z * x, GY + NEAR.y + NEAR.z * y], home = ([x, y]) => [(x - CX) / NEAR.z, (y - GY - NEAR.y) / NEAR.z]
//   how far the cloth gives way, in dots of the room, so one sees his wrist
export const BACK = 7
// where his arm is: [picture, elbow, wrist, aim], in dots of the room, near in dots of the stage. Upper arm 36, forearm 27, all the way. While there's a barrel it points past everybody, over his lap; only claws go up. He begins as he shot (GUN in wretch.js), lets it sink and pulls it to himself
const ON = 14, E1 = [189, 145], LAST = [129 + SHIFT[0], 108 + SHIFT[1]]
const ROOM = [[0, [12, -54], [GUN.grip[0] + ON, GUN.grip[1] + 1], GUN.aim], [WHIP, [22, -47], [-4, -52], 2], [OPENS, [33, -42], [6, -43], 0], [SNAP - 3, [39, -40], [12, -39], 4], [SNAP, [39, -40], [13, -41], 0]]
const WAY = [[SNAP, E1, [150, 134], -4], [SNAP + 3, E1, [144, 147], 6], [SNAP + 6, E1, [144, 144], 3], [SWELLS, E1, [144, 144], 3], [BURST - 1, E1, [145, 142], 1], [BURST + 1, E1, [149, 129], 9], [UP, E1, LAST, TURN], [LONG, E1, LAST, TURN]]
export const near = n => n >= SNAP
export const arm = n => {
  const [ex, ey, wx, wy, aim] = keys((near(n) ? WAY : ROOM).map(([t, e, w, a]) => [t, [...e, ...w, a]]), n), e = near(n) ? home([ex, ey]) : [ex, ey], w = near(n) ? home([wx, wy]) : [wx, wy], l = Math.hypot(e[0] - w[0], e[1] - w[1]), c = Math.cos(aim * R), s = Math.sin(aim * R)
  return {elbow: e, wrist: w, cuff: mix(w, e, BACK / l), aim, grip: [w[0] - ON * c - s, w[1] - ON * s + c]}
}
// ---- his fingers, from the wrist. Each: knuckle, two joints, where the claw begins, its tip. Torn straight between the jaws; in the barrel; and as GLOVE's glove has them
const ROUND = [[[20, -10], [32, -9], [31, -2], [27, 0], [24, 0]], [[22, -3], [30, 1], [29, 5], [25, 5], [22, 5]], [[22, 4], [29, 9], [28, 12], [24, 12], [21, 12]], [[20, 10], [26, 14], [25, 17], [22, 17], [19, 16]]], ROUND_ = [[6, -8], [12, -15], [19, -17], [23, -16], [28, -15]]
const STRAIGHT = [[[20, -14], [32, -20], [41, -22], [48, -23], [56, -22]], [[23, -5], [36, -9], [46, -11], [54, -12], [63, -11]], [[23, 4], [36, 3], [46, 2], [53, 2], [62, 4]], [[21, 13], [31, 14], [39, 15], [45, 16], [53, 18]]]
const DRUM = [-1.5, -.5, .5, 1.5].map(d => [[31 - Math.abs(d), d * 8.6], [44, d * 5], [56, d * 3.4], [66, d * 3], [76, d * 2.6]])
const G = ([x, y]) => { const c = Math.cos(TURN * R), s = Math.sin(TURN * R), u = x - 118, v = y - 108; return [u * c - v * s, u * s + v * c] }
export const GLOVE = [[[152, 77], [159, 71], [169, 62], [178, 54], [203, 50]], [[161, 87], [176, 75], [187, 69], [195, 63], [221, 61]], [[161, 97], [179, 92], [190, 88], [198, 86], [220, 75]], [[163, 108], [176, 109], [187, 110], [196, 109], [214, 99]]].map(f => f.map(G))
const THUMB = {straight: [[6, -8], [14, -21], [20, -31], [24, -37], [30, -43]], glove: [[118, 95], [127, 79], [133, 66], [139, 58], [164, 52]].map(G)}
//   the four strips when the barrel is burst: torn open and bent back at one sharp fold each, no two alike
const PEEL = [[[43, -12], [57, -27], [66, -44], [60, -57], [47, -70]], [[46, -4], [66, -13], [84, -24], [96, -40], [101, -58]], [[46, 5], [64, 9], [83, 20], [92, 36], [106, 45]], [[43, 12], [55, 27], [55, 45], [44, 56], [38, 72]]]
//   the rods: root, joint, tip. Folded along his forearm, struck in; and spread as in the glove
const ROOT = [-3, 0], RODS = [-2, -1, 0, 1, 2].map(i => [[-1, i * 2.6], [[-30, -35, -38, -34, -28][i + 2], i * 5.4 - 1], [[-43, -52, -50, -49, -40][i + 2], [-17, -9, 3, 9, 18][i + 2]]]), FAN = [[[77, 95], [47, 108]], [[65, 113], [43, 127]], [[63, 132], [35, 142]], [[76, 144], [49, 146]], [[98, 149], [66, 160]]].map(q => [ROOT, ...q.map(G)])
//   in flight: they stand up from the wrist like the legs of something that jumps
const LEAP = [[[-1, -5], [-8, -36], [-31, -45]], [[-1, -2], [-21, -31], [-45, -31]], [[-1, 1], [-31, -17], [-54, -10]], [[-1, 4], [-26, 23], [-49, 17]], [[-1, 6], [-12, 31], [-35, 33]]]
export const pose = n => {
  const st = soft(seg(n, OPENS, OPENS + 5)), F = [0, 1, 2, 3].map(i => n < SNAP ? mix(ROUND[i], STRAIGHT[i], st) : n < BURST - 1 ? DRUM[i] : mix(DRUM[i], GLOVE[i], keys([[BURST - 1, 0], [BURST + 2, .7], [SLAMS[i] - 1, .66], [SLAMS[i], 1.06], [SLAMS[i] + 2, 1]], n)))
  return {n, F, T: n < SNAP ? mix(ROUND_, THUMB.straight, st) : mix(THUMB.straight, THUMB.glove, keys([[BURST, 0], [HEAD, 1.05], [HEAD + 2, 1]], n)), tips: keys([[OPENS - 1, 0], [OPENS + 4, 52], [SNAP - 2, 46]], n), swells: n < BURST ? seg(n, SWELLS, BURST - 1) : 0}
}
// which of GLOVE's plates lie on him already
const ROW = ["one", "two", "three", "four"]
export const clad = n => n < UP ? [] : [...(n >= HEAD - 2 ? ["fanRim", ...[1, 2, 3, 4, 5].flatMap(i => [...(i < 5 ? ["fanPanel" + i] : []), "fanRib" + i, "fanJoint" + i, "fanClaw" + i]), "fanBlood", "fanHorn1", "fanHorn2"] : []), ...(n >= SLAMS[1] ? ["back", "tear", "tearSinews", "wrist"] : []), ...ROW.flatMap((f, i) => n < SLAMS[i] ? [] : [f + "Knuckle", f + 1, f + 2, f + 3, f + "Claw", ...(i === 3 ? ["fourSlit", "fourSinew"] : [])]), ...(n >= SLAMS[2] ? ["gemBed", "gemSplinters", "gem"] : []), ...(n >= HEAD ? ["thumb1", "thumb2", "thumb3", "thumbClaw"] : [])]
// a torn piece of iron along a way: from its root to a real point, its edges in teeth of uneven length that lean to the tip. w: how wide at the root and before the point
const BITE = [.2, 1.5, -.7, .6, 2.3, -.4, .3, 1.1, -1, .4, 1.9, -.6]
const torn = (q, w0, w1, seed = 0, rough = 1) => {
  const at = [], L = q.slice(1).map((p, i) => Math.hypot(p[0] - q[i][0], p[1] - q[i][1])), all = L.reduce((a, b) => a + b, 0), N = Math.max(4, Math.round(all / 4)); for (let i = 0; i <= N; i++) { let d = all * i / N, j = 0; while (j < L.length - 1 && d > L[j]) d -= L[j++]; const u = [(q[j + 1][0] - q[j][0]) / (L[j] || 1), (q[j + 1][1] - q[j][1]) / (L[j] || 1)]; at.push([q[j][0] + u[0] * d, q[j][1] + u[1] * d, u, i / N]) }
  const side = m => at.slice(0, -1).map(([x, y, u, t], i) => { const w = (w0 + (w1 - w0) * Math.min(1, t / .72)) / 2 * (t > .72 ? (1 - t) / .28 : 1), b = i && t < .9 ? rough * BITE[(i * 5 + seed * 7 + (m > 0 ? 3 : 0)) % BITE.length] : 0; return [x - u[1] * m * (w + b), y + u[0] * m * (w + b)] }); return [...side(-1), at.at(-1).slice(0, 2), ...side(1).reverse()]
}
// ---- the drawing: one sheet as large as the picture. only: one piece, for looking and for the sheet that says what becomes what: "wrist" "hand" "barrel" "drum" "frame" "grip" "ring" "head" "stone"
export const PIECES = ["wrist", "grip", "hand", "frame", "barrel", "drum", "ring", "head", "stone"]
export function gloved({n = 0, only = null} = {}) {
  const s = new Sheet(248, 216, 0, 0), {F, T, tips, swells} = pose(n), a = arm(n), big = near(n), c = Math.cos(a.aim * R), v = Math.sin(a.aim * R), k = big ? 1 : 1 / NEAR.z, put = p => big ? stage(p) : [CX + p[0], GY + p[1]], W = put(a.wrist), E = put(a.elbow), z = shape("slim")
  const h = pen(s, [0, 0], 0, 1, ([x, y]) => [W[0] + k * (-x * c - y * v), W[1] + k * (-x * v + y * c)]), t = w => Math.max(1, w * k), st = pen(s, [0, 0], 0), on = w => !only || only === w
  const plate = (ink, q, edge = "K") => { h.l(edge, [...q, q[0]], 2); h.p(ink, q) }
  const wrist = () => { const l = Math.hypot(E[0] - W[0], E[1] - W[1]), u = [(E[0] - W[0]) / l, (E[1] - W[1]) / l], q = [h.at([7, 0]), W, [W[0] + u[0] * 18 * k, W[1] + u[1] * 18 * k]]; st.l("PR", q, 18 * k, 17 * k); st.l("P1", q, 16 * k, 15 * k); const b = h.at([-5, 7.8]); st.o("PR", ...b, 3.4 * k); st.o("P2", ...b, 2.4 * k); for (const d of [-2.6, 1.4]) h.l("P3", [[-12, d], [2, d], [14, d * 2.4]], 1) }
  const hand = () => {
    const palm = [[-2, -7.6], [5, -9.6], ...F.map((f, i) => [f[0][0] + 1, f[0][1] + (i === 0 ? -4 : i === 3 ? 4 : 0)]), [8, 11], [-2, 8]], pelt = [T, ...F].map((f, i) => [f.slice(0, 4), i ? 9 : 10, 6])
    for (const [q, w, e] of pelt) h.l("PR", q, t(w) + 2, t(e) + 2); h.l("PR", [...palm, palm[0]], 2); for (const [q, w, e] of pelt) h.l("P1", q, t(w), t(e)); h.p("P1", palm); for (const f of [T, ...F]) { h.l("K", f.slice(3), t(6), 2); h.l("C2", f.slice(3), t(4), 1) }
    for (const f of F.slice(0, 3)) h.l("P3", [mix(f[0], [0, 0], .1), mix(f[0], [0, 0], .84)], 1)          // the sinews on the back of it
  }
  if (!big) {          // in the room: GUN's own pieces, the front ones turned about the hinge
    const g = ([x, y]) => [CX + a.grip[0] + (x - FIST[0]) * c - (y - FIST[1]) * v, GY + a.grip[1] + (x - FIST[0]) * v + (y - FIST[1]) * c], b = pen(s, [0, 0], 0, 1, g), f = pen(s, z.arm[1], -tips, 1, g), w = soft(seg(n, WHIP, WHIP + 5)), out = soft(seg(n, OPENS, OPENS + 5))
    if (on("wrist")) wrist(); if (on("grip")) back2(b, z, {}, {grip: 1, hump: 1})
    if (on("grip") && w > 0) { const L = [[4, 21], [-4, 14], [-8, 6], [-8, -3], [-5, -11], [6, -19]].slice(0, 2 + Math.round(4 * w)), q = torn(L, 8, 4, 2, 1.2); h.l("K", [...q, q[0]], 2); h.p("G2", q) }          // its end whips round his wrist, so he can't let go
    if (on("hand")) hand(); if (on("frame")) back2(b, z, {}, {frame: 1}); if (on("ring")) back2(b, z, {}, {strap: 1})
    if (on("barrel")) { barrel2(f, z); mouth2(f, z) } if (on("drum")) drum2(f, z.drum, 0); if (on("head")) skull2(b, z, 1.2 * out, 1); if (on("stone")) stone2(f, z, {gem: .5}); return done(s, true)
  }
  // near. bites: how far the front of the gun still has to go over his fingers. It comes from above and before them
  const bites = 1 - slam(seg(n, SNAP - 1, SNAP + 3)), tip = 15 * bites, f = q => q.map(([x, y]) => { const e = Math.cos(tip * R), i = Math.sin(tip * R), u = x - 34 + 14 * bites; return [34 + u * e - y * i, u * i + y * e] })
  if (on("wrist")) wrist()
  if (on("grip") && n < HEAD - 2) {
    const go = seg(n, SNAP - 1, SNAP + 4), open = keys([[BURST, 0], [UP, .35], [SLAMS[2], .45], [HEAD - 2, 1]], n)
    for (let i = 0; i < 5; i++) { const q = go < 1 ? mix(LEAP[i], RODS[i], go ** 2) : mix(RODS[i], FAN[i], open), p = torn(q, 5.4, 4, i, .9); h.l("K", [...p, p[0]], 2); h.p("G2", p) }
  }
  if (n < BURST) {
    const w = swells, B = 6.6
    if (on("hand")) hand()
    if (on("frame")) { plate("G1", [[25, -17], [35, -14], [37, 0], [35, 14], [23, 16], [27, 10], [22, 6], [28, 1], [21, -4], [27, -9]]) }          // it has bitten into the back of his hand: its edge is teeth
    if (on("barrel")) {
      const up = [[48, -B], [56, -B - 3 * w], [66, -B - 6 * w], [76, -B - 2 * w], [86, -B - 4.4 * w], [95, -B - w]], low = [[95, B + w], [84, B + 5.4 * w], [74, B + 1.6 * w], [63, B + 5 * w], [55, B + 2.4 * w], [48, B]]; plate("G1", f([...up, ...low])); h.l("G3", f(moved(up, 0, 2.4)), 1)
      if (w > .3) for (const [d, l] of [[-1.5, 15], [-.5, 21], [.5, 18], [1.5, 11]]) { const q = torn(f([[95, d * 3.6], [95 + l * (w - .2), d * 7]]), 5, 3, 1, 0); h.l("K", [...q, q[0]], 2); h.p("C2", q) }
      plate("A2", f([[94, -B - 2 - w], [99, -B - 2 - w], [99, B + 2 + w], [94, B + 2 + w]]))
      if (w > .3) for (const q of [[[99, -1], [90, 3], [84, -2], [77, 1], [71, -3]], [[71, -3], [64, -8], [60, -14]], [[84, -2], [80, -10]], [[77, 1], [72, 12]]]) h.l("K", f(q), 1 + 2.6 * w, 1)
    }
    if (on("drum")) { const q = 1.4 * w; plate("G2", f([[36, -11], [39, -14 - q], [48, -14 - q], [51, -10], [51, 10], [48, 14 + q], [39, 14 + q], [36, 11]])); for (const d of [-7, 0, 7]) h.l("K", f([[40, d], [48, d]]), 2); for (const [d, l] of [[-10, 6], [-4, 9], [3, 7], [9, 8]]) h.p("C2", f([[37, d - 2.4], [37 - l, d], [37, d + 2.4]])) }
    if (on("ring")) { const q = f([[38, 13], [43, 24], [51, 22], [53, 12]]); h.l("K", q, 4.4); h.l("G2", q, 2.6) }
  } else {
    if (on("hand")) hand()
    const go = i => slam(seg(n, SLAMS[i] - 2, SLAMS[i])), out = slam(seg(n, BURST - 1, BURST + 3)), sway = n >= BURST + 3 ? Math.sin((n - BURST) * 1.7) * 1.6 : 0
    if (on("frame") && n < SLAMS[1]) plate("G1", mix([[25, -17], [35, -14], [37, 0], [35, 14], [23, 16], [27, 10], [22, 6], [28, 1], [21, -4], [27, -9]], [[33, -22], [41, -14], [42, 0], [42, 14], [30, 18], [16, 14], [6, 6], [12, 0], [4, -6], [12, -14]], soft(seg(n, BURST, SLAMS[1]))))
    if (on("barrel")) for (const i of [3, 0, 2, 1]) if (n < SLAMS[i]) { const q = torn(mix(mix([44, 56, 68, 80, 95].map(x => [x, (i - 1.5) * 4]), PEEL[i].map(([x, y], j) => [x, y + sway * j / 4 * (i % 2 ? 1 : -1)]), out), GLOVE[i], go(i)), 11, 9, i + 1, 1.1); h.l("K", [...q, q[0]], 2); h.p("G1", q) }
    if (on("drum")) for (let i = 0; i < 4; i++) if (n < SLAMS[i]) { const [x, y] = mix([42, (i - 1.5) * 7], F[i][0], .6); plate("G2", [[x - 7, y - 3], [x + 3, y - 6], [x + 10, y - 1], [x + 4, y + 5], [x - 4, y + 4]]) }
    if (on("ring") && n < SLAMS[0]) { const [x, y] = mix(F[0][0], F[0][1], 1.2); h.l("K", [[x - 1, y - 7], [x + 2, y + 6]], 5); h.l("G2", [[x - 1, y - 7], [x + 2, y + 6]], 3) }
  }
  // the bat's head: it rode on the drum, the burst tears it loose, and it bites the last finger that's still free: its skull becomes the plate, its jaw the claw
  if (on("head") && n < HEAD) {
    const at = keys([[SNAP, [40, -21, 0]], [BURST, [40, -21, 0]], [BURST + 3, [27, -58, -24]], [HEAD - 3, [32, -59, 24]], [HEAD, [30, -36, 40]]], n), open = keys([[BURST, 0], [HEAD - 3, 34], [HEAD - 1, 38], [HEAD, 6]], n), t_ = (q, d) => q.map(([x, y]) => { const e = Math.cos(d * R) * 1.5, i = Math.sin(d * R) * 1.5; return [at[0] + x * e - y * i, at[1] + x * i + y * e] })
    const skull = [[8.4, .8], [7.4, -.8], [8.4, -3], [6.6, -4], [3.4, -4.4], [1, -7], [-1.4, -8.6], [-1.4, -5.6], [-7, -6.4], [-3, -2], [-1.6, .4], [2, 0], [5, -.8], [6.4, 1.6]], jaw = [[-1.6, 0], [0, 2.6], [6, 3], [8.4, -.6], [6, 1], [1, 0]]; plate("C1", t_(jaw, at[2] + open)); plate("C1", t_(skull, at[2] - open / 2)); h.p("E1", t_([[1, -2.6], [3.4, -3.4], [2.6, -1.8]], at[2] - open / 2))
  }
  // the stone: along the barrel back to the back of his hand, on its sinew, and it grows as it drinks
  if (on("stone") && n < SLAMS[2]) { const g = soft(seg(n, BURST, SLAMS[2])), [x, y] = mix(f([[62, 0]])[0], [23.7, 2.2], g), w = mix(4.6, 10, g), e = mix(3.6, 6, g), D = d => [[x - w - d, y], [x - w * .5, y - e - d], [x + w * .5, y - e - d], [x + w + d, y], [x + w * .5, y + e + d], [x - w * .5, y + e + d]]; if (g > 0) { h.l("K", [[2, 1], [x, y]], 3); h.l("T1", [[2, 1], [x, y]], 1.6) } h.p("K", D(2)); h.p("R2", D(0)) }
  return done(s, true)
}
// ---- his faces: he bites it down. All three jaws stay shut; the lips go off the teeth, in the middle one eye is pressed shut, strongest on the bite and in the burst, and between them he looks at the barrel
export const feels = (s, n) => {
  const hurt = n < OPENS ? 0 : n < SNAP ? .4 : keys([[SNAP, 1], [SNAP + 6, 1], [SNAP + 10, .5], [SWELLS + 4, .7], [BURST, 1], [HEAD, 1], [LONG, .5]], n), wild = n >= SNAP && n < SNAP + 6 || n >= BURST && n < HEAD
  return {mid: {...s.mid, jaw: 0, read: 0, lid: 0, sneer: hurt, wince: wild ? 1 : 0, down: hurt > 0 ? 1 : .4, look: wild ? 0 : -1, ear: 1}, left: {...s.left, jaw: 0, lip: hurt, ear: hurt, look: 0}, right: {...s.right, jaw: 0, lip: hurt, ear: hurt, look: 0}}
}
