// His gun becomes the glove, on the hand that has just shot, and there it stays. What the glove is made of: the steel of the gun, and the bones and the flesh of the dead bat that went into it (clads.js).
// The ring of the trigger snaps shut round his first finger and the fingers of the dead bat's wing close round his wrist: he can't let go any more. The drum tears open towards his hand like a mouth and takes his fingers; there the picture comes near, and it bites. Stillness: a barrel where his hand should be, and one sees four fingers in it. They push, the bat's head rolls over onto his thumb and bites that too, and they burst the barrel into four strips. The blow throws his arm up, and there the strips slam down on them one by one. Last the bars on his forearm spread, and between them the skin of iron tears out and snaps tight.
// Nothing comes out of thin air. The barrel: the four fingers with their claws. The drum: the plates over his knuckles, for they came through it. The frame: the back of the hand. The grip: the fan on his forearm. The ring of the trigger: the band on his first finger. The bat's head: the thumb, its jaw the claw. The stone: back along the barrel onto the back of the hand, full of his blood.
// Two places to measure from. In dots of the room from the middle of his feet, as everything of him; and from his wrist: a goes out along his hand, b across it to the little finger, in dots of the near picture (NEAR times the room's), whichever of the two pictures it is
// What flies is torn and uneven, without a knob or a curl; what has become a claw is a clean long spike with a needle's point
// n: the picture, 24 a second, 0 is the gun in his hand after the smoke
import {MAT as M, Sheet} from "./paint.js"
import {FIST, parts, shape} from "./smith.js"
import {GUN} from "./wretch.js"
import * as Near from "./near.js"
import {BAT, glove} from "./claws.js"
import {strong} from "./strong.js"
import {relic, piece} from "./remains.js"
import {SITS, holds} from "./clads.js"
const {pen, done, back2, barrel2, mouth2, stone2, skull2} = parts, R = Math.PI / 180
const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k, clamp = k => Math.max(0, Math.min(1, k)), seg = (n, a, b) => clamp((n - a) / (b - a)), soft = k => k * k * (3 - 2 * k), slam = k => 1 - (1 - k) ** 3
const chance = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v) }
const keys = (l, t) => { let i = 0; while (i < l.length - 1 && l[i + 1][0] <= t) i++; if (t <= l[0][0]) return l[0][1]; if (i === l.length - 1) return l[i][1]; return mix(l[i][1], l[i + 1][1], (t - l[i][0]) / (l[i + 1][0] - l[i][0])) }
// when what happens. SNAP: his fingers are in its mouth, and the hard cut to the near picture. SHUT: the bite. TAKES: the thumb is a claw. BARS, SKIN: the fan. LONG to HOME: the pain when his blood runs into it (strong.js). HOME: the hard cut back into the room
export const RING = 5, OPENS = 13, SNAP = 21, SHUT = 25, PUSH = 34, ROLLS = 37, BURST = 44, TAKES = 49, SLAMS = [52, 55, 58, 61], BARS = 64, SKIN = 67, LONG = 72, HOME = 96
// the near picture: so many times the room's, and he stands so much lower. SHIFT: where GLOVE's plates lie, turned over, against their own picture. Until then they're never turned, only moved by whole dots
export const NEAR = {z: 1.667, x: 0, y: 22}, SHIFT = [20, 9], TURN = 20
const CX = 124, GY = 190
export const stage = ([x, y]) => [CX + NEAR.z * x, GY + NEAR.y + NEAR.z * y], home = ([x, y]) => [(x - CX) / NEAR.z, (y - GY - NEAR.y) / NEAR.z]
// ---- his arm. Only his wrist and how the hand points are given, [picture, wrist, aim]; the elbow comes from them, so that upper arm and forearm are 36 and 27 in every picture. BACK: how far the cloth gives way, so one sees his wrist
export const BACK = 7, SHOULDER = [41, -75.6], ON_ = 14, LAST = home([129 + SHIFT[0], 108 + SHIFT[1]])
//   the first is the last of clads.js, so nothing hops: aim GUN.aim - 9, grip GUN.grip + [3, 4]
const FROM_ = (a => [[GUN.grip[0] + 3 + ON_ * Math.cos(a * R) + Math.sin(a * R), GUN.grip[1] + 4 + ON_ * Math.sin(a * R) - Math.cos(a * R)], a])(GUN.aim - 9)
const WAY = [[0, ...FROM_], [RING, [-11, -60], 1], [OPENS, [6, -47], 0], [OPENS + 4, [17.6, -41], 7], [SNAP, [18, -40], 4], [SHUT, [19, -41.6], 3], [SHUT + 2, [16.4, -39], 14], [SHUT + 6, [17.2, -40.4], 12], [PUSH, [17.4, -40.6], 12], [ROLLS + 3, [18, -42], 15], [BURST - 1, [17.6, -41], 11], [BURST + 2, [18, -50], 10], [TAKES, LAST, TURN], [LONG, LAST, TURN]]
export const near = n => n >= SNAP && n < HOME
//   in the strong moment the whole hand jerks, by whole dots
export const sinks = n => strong(n)?.jolt || [0, 0]
export const arm = n => {
  const v = keys(WAY.map(([t, w, a]) => [t, [...w, a]]), n), aim = v[2], down = sinks(n); let w = [v[0] + down[0] / NEAR.z, v[1] + down[1] / NEAR.z]
  let x = w[0] - SHOULDER[0], y = w[1] - SHOULDER[1], d = Math.hypot(x, y); if (d > 62.6) { w = [SHOULDER[0] + x * 62.6 / d, SHOULDER[1] + y * 62.6 / d]; x *= 62.6 / d; y *= 62.6 / d; d = 62.6 }
  const l = (d * d + 36 * 36 - 27 * 27) / (2 * d), h = Math.sqrt(Math.max(0, 36 * 36 - l * l)), e = [SHOULDER[0] + x / d * l + y / d * h, SHOULDER[1] + y / d * l - x / d * h], c = Math.cos(aim * R), s = Math.sin(aim * R)
  return {elbow: e, wrist: w, cuff: mix(w, e, BACK / 27), aim, grip: [w[0] - ON_ * c - s, w[1] - ON_ * s + c]}
}
// ---- his fingers, from the wrist. Each: knuckle, two joints, where the claw begins, its tip. In the fist; pulled straight; in the barrel; and as GLOVE's glove has them
const FISTED = [[[20, -10], [32, -9], [31, -2], [27, 0], [24, 0]], [[22, -3], [30, 1], [29, 5], [25, 5], [22, 5]], [[22, 4], [29, 9], [28, 12], [24, 12], [21, 12]], [[20, 10], [26, 14], [25, 17], [22, 17], [19, 16]]]
const STRAIGHT = [[[20, -12], [30, -18.4], [38, -19.6], [43, -18.6], [52, -14]], [[23, -4], [33, -7.6], [42, -8.4], [47, -8], [57, -5.6]], [[23, 4], [34, 4], [43, 4.6], [48, 5], [58, 6.4]], [[20, 11.2], [29, 13.6], [37, 14], [42, 13.6], [51, 11.6]]]
const INSIDE = [-1.5, -.5, .5, 1.5].map(d => [[21 - Math.abs(d) * 1.6, d * 7.8], [40, d * 5.4], [56, d * 3.4], [66, d * 3], [76, d * 2.6]])
const G = ([x, y]) => { const c = Math.cos(TURN * R), s = Math.sin(TURN * R), u = x - 118, v = y - 108; return [u * c - v * s, u * s + v * c] }
export const GLOVE = [[[152, 77], [159, 71], [169, 62], [178, 54], [203, 50]], [[161, 87], [176, 75], [187, 69], [195, 63], [221, 61]], [[161, 97], [179, 92], [190, 88], [198, 86], [220, 75]], [[163, 108], [176, 109], [187, 110], [196, 109], [214, 99]]].map(f => f.map(G))
const THUMB = {fist: [[6, -8], [12, -15], [19, -17], [23, -16], [28, -15]], straight: [[6, -8], [10, -21], [11, -32], [17, -39], [27, -44]], bitten: [[6, -8], [10, -20], [9.4, -34], [5, -44], [-3, -54]], glove: [[118, 95], [127, 79], [133, 66], [139, 58], [164, 52]].map(G)}
//   the barrel when it's burst: as thick, as straight and as black as before, torn off the drum behind; it hangs down from his hand on a sinew. One long tongue of its side has torn out from the mouth back and stands off, stiff and with a snapped end; where it was one sees the red inside, and two short cracks run in from the mouth. The ring is still on it. lost: so many of its four ridges have already swung up onto his fingers, the first one first, and that's the tongue. pen: the first number goes along it from the torn end to the mouth
const RIDGES = [-4.8, -1.7, 1.7, 4.8], SEAM = 14, MOUTH = 46, GASH = [0, 1.6, .3, 2.2, .8, 1.8, .2]
function hanging(p, lost = 0) {
  const one = Math.max(1, lost), a = RIDGES[one] - 1.8, b = 6.6, xs = [SEAM, 19, 25, 30, 36, 41, MOUTH], up = lost < 2 ? xs.map((x, i) => [x, a - .4 + GASH[i]]) : [[SEAM, a], [MOUTH, a]], q = [[-1.6, lost ? a : -6.6], [SEAM - 3, lost ? a : -6.6], ...up, [MOUTH, b], [1.6, b], [-2.4, b - 4], [2, b - 7]]
  if (!lost) {          // the tongue, first what it has torn away from
    const T = [[SEAM - 3, -4.8], [22, -7.4], [31, -13], [38, -20]]; p.p("K", [[SEAM - 4, -7], [27, -8], [34, -2], [SEAM, 0]]); p.p("B0", [[SEAM - 1, -4.4], [23, -5.6], [29, -3], [SEAM + 2, -2]]); p.l("K", T, 7.4, 6.4); p.l("P2", T, 5, 4); p.l("L", T.map(([x, y]) => [x - .6, y - 1.6]), 1, 1); p.l("B1", T.slice(1).map(([x, y]) => [x + .4, y + 1.8]), 1.2, 1)
    p.p("P2", [[35, -20.6], [38.4, -25.4], [38.6, -21.6], [42, -22], [40.6, -18]]); p.l("G3", [[36, -20.6], [38.4, -24.4]], 1)
  }
  p.l("K", [...q, q[0]], 2); p.p("P0", q)
  for (let i = one; i < 4; i++) {
    const y = RIDGES[i], [body, light, joint] = [["P2", "L", "G3"], ["P2", "L", "PR"], ["P1", "PR", "P3"], ["P1", "P3", "PR"]][i], end = MOUTH - [1, 2, 3, 6][i]; p.l(body, [[2 + i % 2 * 2, y], [end, y]], 2.2, 1.6)
    for (const [f, g] of [[3 + i, 6.4 + i], [13, 21 + i], [30 + i, end - 2]]) p.l(light, [[f, y - .8], [g, y - .8]], 1, 1)
    for (const x of [9 + [0, 2.4, 1.2, -1][i], 25 + [0, 2.4, 1.2, -1][i]]) p.p(joint, [[x - 2.4, y + .4], [x - .8, y - 1.8], [x + 1.4, y - 1.8], [x + 2.4, y + .4]])
  }
  if (lost < 2) { p.l("B1", up.slice(1, 6).map(([x, y]) => [x, y + .4]), 1.4, 1); p.l("K", [[MOUTH, 0], [39, .4], [33, -.2]], 2, 1); p.l("B1", [[MOUTH - 1, 0], [39, .3]], 1, 1) } if (lost < 3) { p.l("K", [[MOUTH, 3.4], [37, 3]], 2, 1); p.l("B2", [[MOUTH - 1, 3.4], [41, 3.2]], 1, 1) }
  if (lost < 3) { const c = lost < 2 ? -7.4 : a - 1.4; p.p("K", [[MOUTH - 2, c - 1], [MOUTH + 6, c], [MOUTH + 6, 8.4], [MOUTH - 2, 9.4]]); p.p("P2", [[MOUTH, c + .6], [MOUTH + 4.6, c + 1.6], [MOUTH + 4.6, 7], [MOUTH, 7.8]]); p.p("A1", [[MOUTH - .8, c], [MOUTH + 1.8, c], [MOUTH + 1.8, 8.4], [MOUTH - .8, 8.4]]); p.p("A3", [[MOUTH - .8, c], [MOUTH + 1.8, c], [MOUTH + 1.8, (c + 8) / 2], [MOUTH - .8, (c + 8) / 2]]); p.p("A4", [[MOUTH - .8, c], [MOUTH + 1.8, c], [MOUTH + 1.8, c + 2.2], [MOUTH - .8, c + 2.2]]) }
}
//   where it hangs: at, how far it points down, and it swings out, less from picture to picture
const HANGS = n => [[53, 19], 86 + (n < BURST + 2 ? -15 * (BURST + 2 - n) : 6 * Math.sin((n - BURST - 2) * .8) * Math.exp(-(n - BURST - 2) / 5))]
const LONG_ = [30, 27, 24, 21, 17]          // how long the five fingers of its wing are
//   the ring snaps shut and its fingers with it: each folds at its joint and digs into his sleeve
const hooks = (i, w) => { const [x, y, d, b, side, front] = SITS["finger" + i]; return [x - 1.4 * w, y, d + [9, 5, 2, -3, -6][i] * w, b + [.2, .24, .22, .2, .16][i] * w, side, front] }
//   the gun doesn't jump from his grip into its new place on his hand: for SINK pictures it sinks there and tips. held: as he holds it; torn: as it lies with its mouth open. [x, y] in the numbers of the gun, back come dots of the room
const SINK = 4, sinksIn = n => soft(seg(n, OPENS - 1, OPENS + SINK)), gapes = n => keys([[OPENS - 1, 0], [OPENS + 2, 1.1], [OPENS + 5, 1], [SHUT - 2, .9], [SHUT, 0]], n)
const lying = n => {
  const a = arm(n), c = Math.cos(a.aim * R), v = Math.sin(a.aim * R), open = gapes(n), k = sinksIn(n), cc = Math.cos(-14 * open * R), ss = Math.sin(-14 * open * R), d0 = shape("slim").drum[0]
  return ([x, y]) => { const held = [a.grip[0] + (x - FIST[0]) * c - (y - FIST[1]) * v, a.grip[1] + (x - FIST[0]) * v + (y - FIST[1]) * c], p = (d0 - x) * NEAR.z, q = (y - 4.5) * NEAR.z, A = 51 + p * cc - q * ss + 21 * open, B = p * ss + q * cc + open; return mix(held, [a.wrist[0] - (A * c + B * v) / NEAR.z, a.wrist[1] - (A * v - B * c) / NEAR.z], k) }
}
//   the same as aim and grip, for what fury.js draws of the old gun: laid over the middle of the barrel
export const drops = n => { if (n < OPENS || n >= OPENS + SINK) return null; const at = lying(n), [x0, y0] = at([2, 4.5]), [x1, y1] = at([22, 4.5]), aim = Math.atan2(y1 - y0, x1 - x0) / R, c = Math.cos(aim * R), v = Math.sin(aim * R), [x, y] = at([12, 4.5]), p = 12 - FIST[0], q = 4.5 - FIST[1]; return {aim, grip: [x - p * c + q * v, y - p * v - q * c]} }
//   and it doesn't turn black at once: out of his fist the black creeps over the steel, over the drum, along the barrel, to its mouth, and behind it the gun is the torn one. TONE, FORM: how far the two have got, 0 at the drum, 1 at the mouth
const TONED = [[OPENS - 5, -1.3], [OPENS + 3, 1.2]], FORMED = [[OPENS - 1, -.4], [OPENS + SINK, 1.25]]
const LUM = (r, g, b) => .3 * r + .59 * g + .11 * b, DARKER = [[170, [101, 93, 118]], [104, [58, 50, 66]], [62, [33, 30, 40]]]
const along = ({aim, grip}) => { const c = Math.cos(aim * R), v = Math.sin(aim * R), d0 = shape("slim").drum[0]; return (x, y) => { const X = x - grip[0], Y = y - grip[1], gy = FIST[1] - X * v + Y * c; return [(d0 - FIST[0] - X * c - Y * v) / d0 + .1 * (chance(Math.round(gy / 2), 5) - .5) + .08 * (chance(x >> 1, y >> 1) - .5), gy] } }
//   one sheet of the old gun, wherever it lies, with the black on it as far as it has got
export const blackens = (part, n, at) => n < OPENS - 4 ? part : ({...part, key: "gloveblack" + n + part.key, make: () => {
  const p = part.make(), far = keys(TONED, n), of = along(at), s = Object.assign(new Sheet(p.w, p.h, p.ox, p.oy), {data: p.data.slice()}), d = s.data, X = Math.round(part.x), Y = Math.round(part.y)
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3] || d[i] !== M.picture) continue; const [r, g, b] = [d[i + 1], d[i + 2], d[i + 3]]; if (b < r) continue; const j = i / 4, [u] = of(j % p.w - p.ox + X, (j / p.w | 0) - p.oy + Y); if (u > far) continue; const l = LUM(r, g, b), to = DARKER.find(([v]) => l > v); if (to) [d[i + 1], d[i + 2], d[i + 3]] = to[1] }
  return s }})
//   the old gun and the torn one in one sheet: this side of the border the new one, beyond it the old one
export const turns = (n, old, now, at) => { const s = new Sheet(248, 216, 0, 0), b = new Sheet(248, 216, 0, 0), far = keys(FORMED, n), of = along(at); for (const p of old) b.lay(p.make(), CX + p.x, GY + p.y); for (const p of now) s.lay(p.make(), CX + p.x, GY + p.y)
  for (let y = 0; y < 216; y++) for (let x = 0; x < 248; x++) { const i = (y * 248 + x) * 4; if (of(x - CX, y - GY)[0] <= far) continue; for (let j = 0; j < 4; j++) s.data[i + j] = b.data[i + j] } return s }
//   everything of the dead bat that's on the gun as long as nothing has torn open, as clads.js leaves it: finished sheets, each with its place, {back, over}. From RING on its fingers are mine
const FIVE = LONG_.map((_, i) => "finger" + i)
export const rests = (n, a = arm(n)) => {
  const g = {back: [], over: []}; if (n >= OPENS + SINK) return g; const c = Math.cos(a.aim * R), s = Math.sin(a.aim * R), whole = (v, k) => Math.round(v * k) / k, mine = n > RING
  Object.assign(g, {aim: a.aim, grip: a.grip, at: ([u, v]) => [a.grip[0] + u * c - v * s, a.grip[1] + u * s + v * c], put: (list, make, x, y, key) => list.push({key: key || "holds" + n + "," + g.over.length, make, x, y})})
  holds(g, undefined, {off: n >= OPENS ? [...FIVE, "jaw", "skin", "knot"] : mine ? FIVE : []}); if (!mine || n >= OPENS) return g; const five = []          // the skin is stretched behind the fingers and the knot, so mine go where clads.js lays its own: right after the knot
  for (const [i, name] of FIVE.entries()) { const [x, y, d, b, side, front] = hooks(i, slam(seg(n, RING, RING + 4))), deg = whole(d + a.aim, 2), bend = whole(b, 20); g.put(front ? five : g.back, () => piece(name, {deg, bend, side, wet: 0}), ...g.at([x - FIST[0], y - FIST[1]]), `rests${name},${deg},${bend}`) }
  g.over.splice(g.over.findIndex(q => q.key.startsWith("cladknot")) + 1, 0, ...five); return g
}
//   its wing, five fingers with a joint in each, out of one knot at his wrist: [root, joint, where the claw begins, needle], from his wrist. hook: dug into his sleeve; leap: it opens and strikes; bite: clapped down on his sleeve; fan: where GLOVE's glove has the same five
const WING = {hook: LONG_.map((l, i) => { const [x, y, d, b, side] = hooks(i, 1), P = [[x, y]], go = (deg, far) => { const [u, v] = P.at(-1); P.push([u + far * Math.cos(deg * R), v + far * Math.sin(deg * R)]) }; go(d - side * 7, l * .44); go(d + side * (7 + 75 * b), l * .3); go(d + side * (7 + 150 * b), l * .28); return P.map(([u, v]) => [-(u - 56) * NEAR.z, (v - 16) * NEAR.z]) }),
  leap: [[[2, -11], [-4, -30], [-14, -42], [-27, -49]], [[-2, -8], [-20, -28], [-36, -33], [-55, -30]], [[-4, 0], [-28, -5], [-44, -1], [-63, 5]], [[-2, 8], [-22, 24], [-38, 27], [-56, 20]], [[2, 11], [-6, 30], [-16, 38], [-31, 43]]].map(q => q.map(([x, y]) => [x - 7, y])),
  bite: [[[2, -11], [-14, -21], [-25, -20], [-34, -13]], [[-2, -8], [-26, -15], [-39, -13], [-53, -7]], [[-4, 0], [-28, -3], [-43, -1], [-60, 3]], [[-2, 8], [-24, 10], [-36, 12], [-47, 14]], [[2, 11], [-14, 21], [-26, 24], [-37, 25]]].map(q => q.map(([x, y]) => [x - 7, y])),          // on the hem of his sleeve; between it and the hand one sees his wrist
  fan: BAT.fingers.map(q => [q[0], q[2], q[3], q[5]].map(G))}
//   a piece of the bat (remains.js) laid into a picture of mine: at, deg: in dots of the picture; z: how large. Its own inks as the nearest of the gun's, so it hangs in the same light as the iron round it
const TONE = {K: "K", F0: "P0", W: "C3", H0: "S0", F1: "P1", F2: "H1", F3: "G2", RIM: "L", CB: "G3", SL: "L", WG: "P0", WH: "S0", B0: "B0", B1: "B1", B2: "B2", H1: "B0", H2: "B1", H3: "B2", S2: "S2"}
const remain = (st, name, at, deg, z, o = {}, thick = z) => { const q = st.turned([0, 0], deg, 1, at), G = l => l.map(([x, y]) => [x * z, y * z]); relic(name, {p: (k, l, sm = 5) => { let P = G(l); if (l.length === 10 && thick < z) { const [x, y] = P.reduce(([a, b], [u, v]) => [a + u / 10, b + v / 10], [0, 0]), f = thick / z; P = P.map(([u, v]) => [x + (u - x) * f, y + (v - y) * f]) } q.p(TONE[k] || "P2", P, sm) }, l: (k, l, w = 1, sm = 5, end = w) => q.l(TONE[k] || "P2", G(l), Math.max(1, w * thick), Math.max(1, end * thick), sm)}, {deg, ...o}) }
//   one of its wing's fingers, wherever root, joint and needle are just then
const wingbone = (h, st, [a, b, , d], i) => { [a, b, d] = [a, b, d].map(h.at); const w = ([x, y], [u, v]) => Math.atan2(v - y, u - x) / R, turn = (w(b, d) - w(a, b) + 540) % 360 - 180, side = turn < 0 ? -1 : 1, z = Math.hypot(b[0] - a[0], b[1] - a[1]) / (LONG_[i] * .44); remain(st, "finger" + i, a, w(a, b) + side * 7, z, {side, bend: Math.max(0, Math.abs(turn) - 14) / 150, wet: 1}, Math.min(z, h.deep || 1.5)) }
//   the skin between two of them, torn off at its free edge, with a hole: what's left of a wing
const RAGS = [[.8, .52, .74, .5, .66, .84], [.7, .56, .8, .6, .72, .6], [.62, .8, .58, .76, .5, .7], [.72, .5, .66, .46, .7, .8]]
const web = (p, a, b, i, much = 1) => {
  if (much <= .05) return; const way = (q, t) => { const [x, y, z, w] = q, L = [x, y, z, w].slice(1).map((v, j) => Math.hypot(v[0] - q[j][0], v[1] - q[j][1])), all = L[0] + L[1] + L[2]; let d = all * t, j = 0; while (j < 2 && d > L[j]) d -= L[j++]; return mix(q[j], q[j + 1], d / (L[j] || 1)) }, E = RAGS[i].map((k, j) => { const s = j / 5; return mix(way(a, (k * (1 - s) + .78 * s * k) * much), way(b, k * much), s) })
  const q = [a[0], way(a, .3 * much), ...E, way(b, .3 * much), b[0]]; p.l("K", E, 2); p.p("B0", q); p.p("K", [mix(way(a, .3 * much), way(b, .3 * much), .4), mix(way(a, .46 * much), way(b, .4 * much), .5), mix(way(a, .4 * much), way(b, .44 * much), .66), mix(way(a, .3 * much), way(b, .32 * much), .6)])
  for (const k of [.3, .68]) p.l("B1", [mix(a[0], b[0], k), mix(way(a, .5 * much), way(b, .5 * much), k)], 1, 1)
}
const wing = (h, st, Q, much = 1, those = [0, 1, 2, 3, 4]) => { for (const i of [0, 1, 2, 3]) if (those.includes(i) && those.includes(i + 1)) web(h, Q[i], Q[i + 1], i, much); for (const i of [3, 4, 0, 1, 2]) if (those.includes(i)) wingbone(h, st, Q[i], i) }
//   its flesh, wound round his fingers like a wet rag, out to the claws: on each finger other pieces, wide ones and mere strings, and from finger to finger it draws threads. [where it begins, how far it runs along, how wide, which way round]. g: how far it has got
const RAG = [[[.04, .2, 5, 1], [.32, .05, 1.8, -1], [.5, .13, 3.2, 1]], [[.1, .08, 2.4, -1], [.24, .22, 5.4, 1], [.68, .05, 1.6, 1]], [[.03, .07, 2, 1], [.18, .15, 4.6, -1], [.5, .2, 3.4, 1]], [[.1, .24, 5, 1], [.48, .06, 2, -1]]]
const onto = (q, v) => { const k = clamp(v, 0, .999) * 3, j = Math.floor(k), a = q[j], b = q[j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [mix(a, b, k - j), [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]] }
const flesh = (p, q, i, g) => { for (const [t, s, w, e] of RAG[i]) { if (g < t + .08) continue; const [a, n] = onto(q, t), [m] = onto(q, t + s * .5), [b] = onto(q, t + s), h = 5.6 - 2.6 * t, l = [[a[0] - e * n[0] * h, a[1] - e * n[1] * h], m, [b[0] + e * n[0] * h, b[1] + e * n[1] * h]]; p.l("K", l, w + 1.8, w + .4); p.l("B0", l, w, w * .6); p.l("B1", l.map(([x, y]) => [x + .3, y - w * .14]), w * .62, 1); if (w > 3) p.l("B2", [mix(l[0], l[1], .4), l[1]], 1, 1) } }
const threads = (p, a, b, i, g) => { if (g < .5) return; const [x] = onto(a, .3 + .06 * i), [y] = onto(b, .46 - .05 * i), m = mix(x, y, .5), l = [x, [m[0] - 2.4, m[1] + 1], y]; p.l("K", l, 3, 2.4); p.l("B1", l, 1.4, 1) }
//   set by hand, dot by dot: what is turned while it's this small loses its teeth. 0 to 3 bone from dark to light, k black, r and e the glow deep in its socket, b raw flesh. All round it one black dot. x, y: where the first sign goes
const DOTS = {0: "C0", 1: "C1", 2: "C2", 3: "C3", k: "K", r: "E1", e: "E2", b: "B0"}, COOL = {0: "G2", 1: "G3", 2: "L", 3: "C3"}          // COOL: the pale lilac its loose bones have everywhere (remain)
const stamp = (st, rows, x, y, inks = DOTS) => { for (const ink of [false, true]) rows.forEach((row, j) => { for (let i = 0, e; i < row.length; i = e + 1) { e = i; if (row[i] === ".") continue; while (row[e + 1] && row[e + 1] !== "." && (!ink || row[e + 1] === row[i])) e++; if (ink) st.r(inks[row[i]], x + i, y + j, x + e, y + j); else { st.r("K", x + i - 1, y + j, x + e + 1, y + j); st.r("K", x + i, y + j - 1, x + e, y + j + 1) } } }) }
//   its lower jaw while the gun's mouth stands open in the room: a straight fang whose tip stands free, a gap, two points
const CHIN = [
  ".22.............",
  "122.............",
  "112..3..........",
  "0112.3..........",
  ".011231.....3...",
  "..0112..3...3...",
  "...0112.3...3...",
  "....011231..31..",
  ".....0112...31..",
  "......0112..32..",
  ".......0112.32..",
  "........011232..",
  ".........01121..",
  "..........0010.."]
//   its skull on the shut mouth, the same that bites his thumb later, turned to the other side: the snout shut, the nose a hole, the glow deep in the socket
const SKULL = [
  "............222202....",
  "...........3333320221.",
  "..........331kkk10111.",
  ".......2231kkkkkk0111.",
  "..23333311kkrerkk10110",
  "333kk21121kkkrkk221k20",
  "211kk111221111122kk22.",
  "200000000k21122k33300.",
  ".k211kk21kk1kk2222....",
  ".3211kk21kk1kk2210....",
  ".321kkkkkkkkkk2210....",
  ".k31k222222222210.....",
  "..3k12211111110.......",
  "...k00000000000......."]
//   and the scream before it lets go of the gun and goes for his thumb
const SCREAMS = [
  "............222202....",
  "...........3333320221.",
  "..........331kkk10111.",
  ".......2231kkkkkk0111.",
  "..23333311kkrerkk10110",
  "333kk21121kkkrkk221k20",
  "211kk111221111122kk22.",
  "200000000k21122k33300.",
  ".k211kk21kk1kk2222....",
  ".3211kk21kk1kk2210....",
  ".321kkkkkkkkkkk2210...",
  "..31kkkkbbbbkkk2210...",
  "..3kk1kkbbbbbk2210....",
  "...k31kk1kbbk22210....",
  "...k31k21k222221100...",
  "...k222222222110......",
  "...k122111110000......",
  "....00000000.........."]
//   the other pieces once the gun is torn open. near: in the frame of his wrist; small: in the numbers of the gun. The jaw holds the drum from below, its heel in front, its fangs up into his palm, and it swings down with the drum's lower half; the backbone lies on the barrel; its claws hold the mouth
const PLACE = {near: {jaw: [[[53, 13], [20, 14]], [[50, 8], [20, 10]]], spine: [[93, -8], [40, -8.6]], clawF: [[87, 5], [110, 9]], clawN: [[87, -5], [110, -9]]}, small: {jaw: [[[17, 10.5], [27, 9.8]], [[25, 12.4], [34.2, 16.6]]], clawF: [[1, 8.5], [-8.8, 10.2]], clawN: [[1, .5], [-8.8, -1.2]]}}
const worn = (f, st, z, part, open = 0) => { const P = PLACE[z > 1 ? "near" : "small"], lies = (name, a, b, o, by = 1) => { const [p, q] = [a, b].map(f.at); remain(st, name, p, Math.atan2(q[1] - p[1], q[0] - p[0]) / R, z * by, o) }
  const small = z === 1, bare = small ? {wet: 0} : {}
  if (part === "jaw") lies("jaw", mix(P.jaw[0][0], P.jaw[1][0], open), mix(P.jaw[0][1], P.jaw[1][1], open), {bend: (small ? .35 : .8) * open}); if (part === "claws") { lies("clawF", ...P.clawF, {side: -1, bend: .6, ...bare}, small ? .6 : 1); lies("clawN", ...P.clawN, {bend: .6, ...bare}, small ? .6 : 1) }
  if (part === "spine") { if (!small) lies("spine", ...P.spine); else for (const x of [4, 8.4, 12.8, 17, 21]) { f.l("K", [[x, -.4], [x + .9, -2]], 2.6, 1.8); f.l("G3", [[x, -.2], [x + .9, -1.8]], 1.3, 1) } } }          // in the room its backbone lies flat on the barrel as soon as the drum tears open: a row of low thorns. Only one mouth, and no second head with teeth beside it
export const pose = n => {
  const st = slam(seg(n, OPENS + 1, OPENS + 5)), into = slam(seg(n, SHUT - 3, SHUT)), F = [0, 1, 2, 3].map(i => n < SHUT ? mix(mix(FISTED[i], STRAIGHT[i], st), INSIDE[i], into) : n < BURST - 1 ? INSIDE[i] : mix(INSIDE[i], GLOVE[i], keys([[BURST - 1, 0], [BURST + 2, .72], [SLAMS[i] - 1, .68], [SLAMS[i], 1.06], [SLAMS[i] + 2, 1]], n)))
  return {n, F, T: n < SNAP ? mix(THUMB.fist, THUMB.straight, st) : mix(mix(THUMB.straight, THUMB.bitten, soft(seg(n, ROLLS + 1, ROLLS + 4))), THUMB.glove, keys([[ROLLS + 3, 0], [BURST, .2], [TAKES, 1.05], [TAKES + 2, 1]], n)), open: gapes(n), push: seg(n, PUSH, BURST - 1)}
}
// which of GLOVE's plates lie on him already
const ROW = ["one", "two", "three", "four"], FAN = [1, 2, 3, 4, 5].flatMap(i => ["fanRib" + i, "fanJoint" + i, "fanClaw" + i]).concat("fanRim", "fanBlood", "fanHorn1", "fanHorn2"), SKINS = [1, 2, 3, 4].map(i => "fanPanel" + i), THUMBS = ["thumb1", "thumb2", "thumb3", "thumbClaw"], BACK_ = ["back", "tear", "tearSinews", "wrist"], GEM = ["gemBed", "gemSplinters", "gem"], ofFinger = i => [ROW[i] + "Knuckle", ROW[i] + 1, ROW[i] + 2, ROW[i] + 3, ROW[i] + "Claw", ...(i === 3 ? ["fourSlit", "fourSinew"] : [])]
export const clad = n => [...(n >= BARS - 1 ? FAN : []), ...(n >= BARS ? SKINS : []), ...(n >= SLAMS[1] ? BACK_ : []), ...[0, 1, 2, 3].flatMap(i => n >= SLAMS[i] ? ofFinger(i) : []), ...(n >= SLAMS[2] ? GEM : []), ...(n >= TAKES ? THUMBS : [])]
//   his sleeve under the fan: his elbow swings in from the right before the bars spread, and then it's where GLOVE's glove has it. How far it still is from there, or null
export const swings = n => n < BARS - 7 || n >= SKIN ? null : [Math.round(46 * (1 - slam(seg(n, BARS - 8, BARS - 1)))), Math.round(16 * (1 - slam(seg(n, BARS - 8, BARS - 1))))]
export const sleeve = n => { const by = swings(n), [dx, dy] = sinks(n); return by && {x: SHIFT[0] + dx + by[0] - CX, y: SHIFT[1] + dy + by[1] - GY, make: () => glove({flip: true, same: true, only: ["sleeve"]})} }
//   the iron runs over the five bones from the wrist to their needles: so far it has got, in dots of the near picture. A ragged border, on each bone another
export const RUNS = [[BARS - 2, 0], [BARS - 1, 15], [BARS, 30], [BARS + 1, 50], [BARS + 2, 76], [SKIN, 200]]
const runs = n => n < BARS - 1 ? 0 : keys(RUNS, n), beyond = (n, u, v) => { const a = Math.atan2(v, u); return Math.hypot(u, v) > runs(n) + 9 * (chance(Math.round(a * 9), 7) - .5) + 4 * (chance(u >> 1, v >> 1) - .5) }
//   how far the skin between the bars is torn out: from the wrist and from the claws, and in the middle a gap with a ragged edge
export const skin = n => n < BARS || n >= SKIN ? 1 : .1 + .2 * (n - BARS)
//   GLOVE's plates that lie on him in picture n, as one sheet, and where it's laid
export const plates = n => {
  const l = clad(n), [dx, dy] = sinks(n), whole = n >= LONG, out = skin(n)
  return l.length && {x: SHIFT[0] + dx - CX, y: SHIFT[1] + dy - GY, make: () => {
    if (whole) return glove({flip: true, same: true, ...strong(n)?.glove}); const s = glove({flip: true, same: true, only: n >= SKIN ? [...l, "sleeve"] : l}); if (n >= SKIN) return s; const p = n < BARS - 1 ? s : glove({flip: true, same: true, only: l.filter(q => !FAN.includes(q) && !SKINS.includes(q))}), from = (x, y) => [247 - (x - s.ox) - 112, y - s.oy - 107]
    if (n >= BARS - 1) for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const [u, v] = from(x, y); if (u <= 0 && beyond(n, u, v)) for (let i = (y * s.w + x) * 4, j = 0; j < 4; j++) s.data[i + j] = p.data[i + j] } if (out >= 1) return s
    const b = glove({flip: true, same: true, only: l.filter(q => !SKINS.includes(q))})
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
  p.l("K", [...all, all[0]], 2); p.p(ink, all); p.l(light, at.slice(0, k + 1).map(([x, y]) => [x, y - w * .2]), 1); p.p("G3", [...A.slice(k), ...B.slice(k, -1).reverse()]); const top = A[k][1] < B[k][1] ? A : B; p.p("L", [...top.slice(k), ...at.slice(k, -1).reverse()])
}
const iron = (p, q, ink = "P1", light = "P3") => { p.l("K", [...q, q[0]], 2); p.p(ink, q); p.l(light, q.slice(1, Math.max(3, q.length >> 2)), 1) }
// ---- the pieces, each on a pen that lies in the frame of his wrist
//   his hand, his own black with the pale line round it, lighter planes on the back and on each finger, sinews; k: how large a dot of the frame is. hurt: where teeth and iron have been
//   his hand while it's in the mouth of the gun, and one can count it: four sinews, four knuckles, four fingers side by side with black air between them, a thumb with two joints and folds in its skin. k: 1 near, less in the room
function counted(h, k, {F, T}) {
  const w = v => Math.max(1, v * k), near = k === 1, up = (l, d) => l.map(([x, y]) => [x, y - d])
  h.l("PR", [[-2, -8], [5, -9], [12, -13], [F[0][0][0], F[0][0][1] - 5]], w(3)); h.l("PR", [[-2, 8.4], [5, 9.6], [12, 14], [F[3][0][0], F[3][0][1] + 5]], w(3)); h.p("P0", [[-2, -8], [5, -9], [12, -13], [F[0][0][0] + 1, F[0][0][1] - 4], ...F.map(f => [f[0][0] + 2, f[0][1]]), [F[3][0][0] + 1, F[3][0][1] + 4], [12, 14], [5, 9.6], [-2, 8.4]])
  for (const [i, f] of F.entries()) { const foot = [5, (i - 1.5) * 4.2], l = [foot, mix(foot, f[0], .55), f[0]]; h.l("P2", l, w(near ? 3.4 : 4), w(near ? 5.4 : 5)); h.l("P3", up(l, near ? .8 : .6), w(2.2), w(near ? 3.8 : 3.4)); if (!near) h.l("PR", up([mix(foot, f[0], .4), f[0]], 1.6), 1, 1) }
  for (const i of [0, 1, 2]) { const m = mix(F[i][0], F[i + 1][0], .5), foot = [7, (i - 1) * 4.2]; h.l("K", [foot, m, [m[0] + 6, m[1]]], near ? 1.2 : 1, near ? 2.4 : 1) }          // black between them, from the wrist to the gap between two knuckles
  for (const f of F) { const l = [f[0], f[1], f[2]]; h.l("K", l, near ? 8.6 : 5, near ? 6 : 4.4); h.l("P2", l, near ? 6 : 3, near ? 4.4 : 2.4); if (near) h.l("P3", up(l, 1), 3.6, 2.4); if (!near) { h.l("PR", up([mix(f[0], f[1], .16), f[1], mix(f[1], f[2], .7)], 1.6), 1, 1); const [x, y] = f[1]; h.l("K", [[x + 1.4, y - 2.4], [x + 1.8, y + 2.4]], 1) } }
  //   the knuckles as in his other hand: flat, only a step in the skin. No balls, and near no dot of light on each: one long light line runs along the whole finger, from its sinew over the knuckle into the mouth
  for (const f of F) { const [x, y] = f[0], q = near ? [[x - 5, y + 1.8], [x - 3.6, y - 1.6], [x + .6, y - 2.8], [x + 4.2, y - 1.2], [x + 4.6, y + 1.8]] : [[x - 4, y + 1], [x - 2.4, y - 1.8], [x + 2.4, y - 1.8], [x + 3.4, y + 1]]; h.p("P3", q); if (!near) h.l("PR", q.slice(1, 4), 1, 1) }
  if (near) for (const [i, f] of F.entries()) { const foot = [5, (i - 1.5) * 4.2]; h.l("PR", [...up([mix(foot, f[0], .3), mix(foot, f[0], .7)], 2.2), ...up([f[0]], 3), ...up([mix(f[0], f[1], .5), f[1]], 2.4)], 1, 1) }
  //   the thumb: one long flat finger that gets thinner, with a slight bend at each joint, a light edge on its outer side and a fold in the skin on the inner one. Its claw grows out of it in one line
  const [a, b, c, d, e] = T, W = [5.4, 4.9, 4, 3.1, .4].map(v => near ? v : v * .9), P = [mix(a, b, .3), b, c, d, e], out = [], inn = []
  for (const [i, [x, y]] of P.entries()) { const [px, py] = P[Math.max(0, i - 1)], [qx, qy] = P[Math.min(4, i + 1)], l = Math.hypot(qx - px, qy - py) || 1, u = -(qy - py) / l, v = (qx - px) / l; out.push([x + u * W[i], y + v * W[i]]); inn.push([x - u * W[i], y - v * W[i]]) }
  const rim = l => [mix(l[0], l[1], .4), ...l.slice(1)], inside = k => out.map((p, i) => mix(p, inn[i], k)); h.l("K", rim(out), w(3), 1.6); h.l("K", rim(inn), w(3), 1.6); h.p("P1", [...out.slice(0, 4), ...inn.slice(0, 4).reverse()]); h.l("P2", inside(.6).slice(1, 4), w(4), w(3)); h.l("P3", inside(.8).slice(1, 4), w(2), w(1.6)); h.l("PR", rim(inn).slice(0, 4), 1, 1); h.l("P3", rim(out).slice(0, 4), 1, 1)
  for (const i of [1, 2]) { const p = mix(out[i], inn[i], .5), q = mix(out[i], inn[i], .06), m = mix(P[i], P[i - 1], .14), z = [m[0] - P[i][0], m[1] - P[i][1]]; h.l("K", [p, q], 1, 1); if (near) h.l("K", [mix(p, q, .4), q].map(([x, y]) => [x + z[0], y + z[1]]), 1, 1) }
  h.p("G3", [mix(out[3], out[2], .1), out[4], inn[4], mix(inn[3], inn[2], .3)]); h.l("L", [mix(inn[3], inn[2], .24), mix(inn[3], inn[4], .5), inn[4]].map(([x, y]) => [x + .4, y + .6]), w(2), 1)
}
function hand(h, k, {F, T}, hurt = 0, calm = false, count = false) {          // calm: few lines, so that one sees the hand and not its parts
  const small = k < 1; if (count) counted(h, k, {F, T}); const t = w => Math.max(1, w * k), palm = [[-2, -8], [4, -8.4], [7, -12], ...F.map((f, i) => [f[0][0] + 1, f[0][1] + (i === 0 ? -4 : i === 3 ? 4 : 0)]), [7, 13], [4, 8.6], [-2, 8.4]], all = [T, ...F], flesh = all.map((f, i) => [f.slice(0, 4), i ? (small ? 6.6 : 9) : 10, small ? 5 : 6])
  if (!count) { for (const [q, w, e] of flesh) h.l(small ? "K" : "PR", q, t(w) + 2, t(e) + 2); h.l("PR", [...palm, palm[0]], 2); if (small) h.l("PR", flesh[0][0], t(10) + 2, t(5) + 2); for (const [q, w, e] of flesh) h.l(small ? "P2" : "P1", q, t(w), t(e)); h.p("P2", palm)
  for (const [i, f] of all.entries()) { if (small || calm && i) break; const up = f.slice(0, 4).map(([x, y]) => [x, y - 1.4]); h.l(k === 1 ? "P2" : "P3", up.slice(i ? 0 : 1), t(4.4), t(2.6)); if (k === 1) h.l("P3", up.slice(i ? 0 : 1).map(([x, y]) => [x, y - 1]), 2.4, 1.4); if (k === 1) for (const j of [1, 2]) h.l("PR", [mix(f[j], f[j - 1], .12), mix(f[j], f[j + 1], .12)].map(([x, y]) => [x, y - 2.4]), 1.6, 1.4) }          // each finger has its light on the upper side, brightest on the joints
  if (small) {          // in the room his hand is calm and black, so that the jaw is what one reads: the outline, black air between the fingers, one crease in each, one sinew
    for (const [i, f] of F.entries()) { h.l("P3", f.slice(0, 4).map(([x, y]) => [x, y - .4]), t([6, 6.4, 6, 5][i]), t(4)); const [x, y] = f[1]; h.l("K", [[x + 1.6, y - 6], [x + 2.4, y + 6]], 1) }
    const a = mix(F[1][0], [0, 0], .1), b = mix(F[1][0], [0, 0], .74); h.l("P3", [a, b], 1.4)
  } else if (calm) for (const [i, f] of F.entries()) { h.l("P2", f.slice(0, 4).map(([x, y]) => [x, y - 1.2]), 5, 3); for (const j of [1, 2]) { const [x, y] = f[j]; h.l("K", [[x + 2, y - 4], [x + 2.6, y + 4]], 1) } if (i < 2) h.l("P3", f.slice(0, 3).map(([x, y]) => [x, y - 2.6]), 1) } else { h.p("P3", [[10, -8], [F[0][0][0] - 3, F[0][0][1]], [F[1][0][0] - 2, F[1][0][1]], [F[2][0][0] - 4, F[2][0][1]], [18, 6], [9, 3]]); for (const f of F.slice(0, 3)) { const a = mix(f[0], [0, 0], .12), b = mix(f[0], [0, 0], .8); h.l("K", [[a[0], a[1] + 1.4], [b[0], b[1] + 1]], 1); h.l("PR", [a, b], 1) } }
  }
  for (const f of count ? F : all) { h.l("K", f.slice(3), t(6.4), 2); h.l("G3", f.slice(3), t(4.6), 1); h.l("L", f.slice(3).map(([x, y]) => [x, y - .8]), t(2), 1) }
  if (hurt) for (const [i, f] of F.entries()) for (const [j, l] of [[0, 9], [1, 5]]) { const [x, y] = mix(f[j], f[j + 1], j ? .1 : .7); h.l("B1", [[x, y - 2], [x + 1, y + 2]], 2.4, 1.4); if ((i + j) % 2) h.l("B1", [[x, y + 2], [x - 1, y + l]], 1.4, 1); h.l("B2", [[x, y - 1], [x, y + 1]], 1) }
}
function wrist(h, st, k, W, E) {          // it comes out of the dark of the cuff. Narrower than the hand, a knob of bone on the little finger's side, two sinews that run on into the back of his hand
  const l = Math.hypot(E[0] - W[0], E[1] - W[1]), u = [(E[0] - W[0]) / l, (E[1] - W[1]) / l], at = (d, w) => [W[0] + (u[0] * d - u[1] * w) * k, W[1] + (u[1] * d + u[0] * w) * k], up = [h.at([6, -8]), at(2, 8), at(10, 7.4), at(13, 5.6)], low = [at(14, 2), at(14, -2), at(13, -5.6), at(10, -7.4), at(8, -7.6), at(6, -9.8), at(3, -9.6), at(1, -8), h.at([6, 8])]
  st.l("K", [...up, ...low, up[0]], 3); st.l("PR", [low[3], low[4], low[5], low[6], low[7], low[8]], 2); st.l("PR", up.slice(0, 3), 2); st.p("P2", [...up, ...low]); st.p("P3", [h.at([6, -5]), at(2, 5), at(9, 5), at(9, 1), at(2, 0), h.at([6, 0])]); st.l("PR", [at(5.4, -7.6), at(3.4, -7.4)], 2 * k)
  for (const d of [3, -1.6]) { st.l("K", [at(9, d - 1), at(0, d - 1), h.at([10, -d * 2 + 1])], 1); st.l("PR", [at(9, d), at(0, d), h.at([10, -d * 2])], 1) } st.l("P0", [at(12, 6.4), at(11, 0), at(12, -6.4)], 3.4 * k)
}
// How the bat's skull has his thumb: two pens, for the skull and for its lower jaw, whose 0, 0 is the joint of the jaw, the snout across the thumb to the inside of his hand. It comes from its place on the drum in three pictures, wide open, and shuts
const bites = (h, T, n) => {
  const m = n < BURST ? mix(T[1], T[2], .16) : mix(T[0], T[1], .92), d = Math.atan2(-11, 1), k = soft(seg(n, ROLLS, ROLLS + 3)), gape = keys([[ROLLS, 30], [ROLLS + 1, 36], [ROLLS + 2, 44], [ROLLS + 3, 6], [ROLLS + 5, 12], [ROLLS + 6, 4], [BURST, 4], [BURST + 1, 14], [TAKES - 1, 2]], n) * R / 2
  const turn = mix(.5, 0, k), c = Math.cos, v = Math.sin, along = d - Math.PI / 2 + turn, J0 = [40, -21], J1 = [m[0] - c(along) * 12, m[1] - v(along) * 12], J = mix(J0, J1, k), z = .88
  const one = g => pen(h.s, [0, 0], 0, 1, ([x, y]) => { const a = along + g, X = x * z, Y = y * z; return h.at([J[0] + X * c(a) + Y * v(a), J[1] + X * v(a) - Y * c(a)]) })
  return {high: one(gape), low: one(-gape)}
}
// The thumb grows into its claw and bursts that skull in two from inside. The two halves are shoved off to both sides; the snout goes under his iron with its teeth, the back of the head turns over and falls. u: pictures since then. For the first two they lie on the thumb's plate, then under everything
const HALVES = [[[-4, 1, -10], [5, 0, 12]], [[-10, 3, -28], [11, 2, 38]], [[-13, 10, -52], [16, 11, 68]], [[-12, 19, -70], [19, 26, 100]], [[-9, 27, -80], [21, 47, 134]], [null, [22, 74, 168]], [null, [23, 108, 200]]], ON_TOP = 2
const breaks = (s, h, T, n) => {
  const u = n - TAKES; if (u < 0 || u >= HALVES.length) return; const q = new Sheet(248, 216, 0, 0), B = bites(pen(q, [0, 0], 0, 1, h.at), T, TAKES - 1), d = q.data; Near.jawbone(B.low); Near.skull(B.high); let x0 = 248, x1 = 0, y0 = 216, y1 = 0
  for (let y = 0; y < 216; y++) for (let x = 0; x < 248; x++) if (d[(y * 248 + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, split = y => mx + [1, 2, 0, -1, 1, -2, 0, 2][Math.max(0, Math.round(y - y0)) >> 1 & 7]
  for (const [i, at] of HALVES[u].entries()) { if (!at) continue; const [dx, dy, deg] = at, c = Math.cos(deg * R), v = Math.sin(deg * R), cx = mx + (i ? 1 : -1) * (x1 - x0) / 4
    for (let y = 0; y < 216; y++) for (let x = 0; x < 248; x++) { const X = x - cx - dx, Y = y - my - dy; if (Math.hypot(X, Y) > 24) continue; const a = Math.round(cx + X * c + Y * v), b = Math.round(my - X * v + Y * c); if (a < 0 || b < 0 || a > 247 || b > 215 || (a > split(b)) !== !!i) continue; const k = (b * 248 + a) * 4; if (d[k + 3]) for (let j = 0; j < 4; j++) s.data[(y * 248 + x) * 4 + j] = d[k + j] }
    if (u < 3) { const st = pen(s, [0, 0], 0); for (const [e, l] of [[-3, 3], [2, 5]]) st.l("B2", [[cx + dx + (i ? -5 : 5), my + dy + e], [cx + dx + (i ? -5 : 5) - (i ? 1 : -1) * u, my + dy + e + l]], 1.6, 1) } }          // where it's torn open it's wet
}
// ---- what flies and what stays: drops of blood, splinters of iron, a piece of the golden mouth. [picture, from (frame of his wrist), how fast, "drop" | "iron" | "gold" | "bone", a vertebra of the bat with its thorn, how large]. They fall on the book and the floor, and there they lie
const BITS = [[SHUT, [30, -12], [2, -3], "drop", 2.4], [SHUT, [31, 14], [1.4, -1], "drop", 2.6], [SHUT + 1, [28, 4], [2.4, -2.6], "drop", 2], [SHUT + 1, [30, 16], [.4, 0], "drop", 3], [SHUT + 4, [30, 15], [0, 0], "drop", 2.4], [SHUT + 9, [29, 14], [0, 0], "drop", 2], [BURST, [60, 0], [-1.4, -4.4], "iron", 2.6], [BURST, [90, 4], [-3, -2.4], "gold", 4], [BURST, [70, -6], [2.2, -5], "iron", 2.6], [BURST, [88, -9], [-13, -6], "bone", 3.4], [BURST, [74, -9], [-10, -12], "bone", 3.8], [BURST, [54, -9], [7, -11], "bone", 3.2], [BURST, [62, 6], [-2, -1], "drop", 3], [BURST, [66, 0], [-5, -3], "drop", 2.6], [BURST + 1, [50, 8], [2, -3.4], "drop", 2.6], [BURST + 1, [48, -8], [-1, -5.4], "drop", 2.4], [BURST + 1, [58, 10], [-.6, -1], "iron", 3.4], ...SLAMS.map((t, i) => [t, GLOVE[i][1], [-1.6 + i, -1.6], "drop", 2.4])]
const SPRAY = [[-158, 30, 1.8], [-128, 34, 2.4], [-104, 40, 1.6], [-34, 34, 1.8], [-6, 78, 2], [12, 70, 2.6], [30, 78, 1.8], [62, 60, 2.6], [84, 56, 1.8], [108, 46, 2.4], [136, 38, 1.6]]          // [which way, how far, how large]
//   what becomes of its jaw when he bursts the gun: it doesn't let go, it hangs with its fangs in the edge of his hand, and the last plate drives it in. Its backbone lay on the barrel and flies apart with it (BITS)
//   what held the bat on the gun (clads.js: the muscle under the barrel, the sinew over the back of his hand) doesn't vanish when it tears open, it tears: the muscle stays on the barrel in two strands, one of them loose at its end, and the sinew hangs in two ends, one from the knot of the wing over his hand, one from the backbone. p: the numbers of the gun, h: from his wrist
const meat = (p, l, w, e = w * .5) => { p.l("K", l, w + 1.6, e + 1.4); p.l("B0", l, w, e); p.l("B1", l.map(([x, y]) => [x, y - w * .16]), w * .55, 1); p.l("B2", [mix(l[0], l[1], .2), mix(l[0], l[1], .8)], 1, 1) }
const torn_ = (p, h, n, k) => {
  const s = Math.sin(n * .9), c = Math.sin(n * .7 + 1), near = k === 1, fall = seg(n, OPENS, OPENS + 4)
  if (p) { meat(p, [[1.6, 9.2], [8, 10.6], [15, 10.4]], 2.6, 2); meat(p, [[5, 10.4], [9, 12.4 + fall], [11.6 + .8 * s, 14 + 3.4 * fall]], 2, 1); meat(p, [[25, -1.4], [27.6, 1 + fall], [28.4 + .6 * c, 3.4 + 2.4 * fall]], 2, 1) }
  if (h) meat(h, [[-3, -6], [6, -10.4 + 1.4 * fall], [12 - 1.6 * fall, -8.4 + 4 * fall], [14 - 3 * fall + .8 * s, -5 + 7 * fall]], near ? 3.4 : 4, near ? 1.6 : 2)
}
const left_ = (h, st, n) => { const lies = (name, a, b, o) => { const [p, q] = [a, b].map(h.at); remain(st, name, p, Math.atan2(q[1] - p[1], q[0] - p[0]) / R, NEAR.z, o) }, go = slam(seg(n, BURST - 1, BURST + 3)), into = slam(seg(n, SLAMS[3] - 2, SLAMS[3])), sway = 5 * Math.sin((n - BURST) * 1.2) * Math.exp(-(n - BURST) / 5)
  if (n < SLAMS[3]) { const a = mix(mix([53, 13], [37, 19], go), [32, 8], into), b = mix(mix([20, 14], [8, 15], go), [4, 5], into); lies("jaw", [a[0], a[1] + sway], b, {bend: .25 * go * (1 - into)}) } }
// ---- the drawing: sheets as large as the picture, laid one over the other: "under", which begins with his wrist, so that it lies on the dark of the cuff, GLOVE's plates, "over". only: one piece alone, for the sheet that says what becomes what
export const PIECES = ["wrist", "spray", "grip", "gullet", "behind", "lumps", "jaw", "hand", "frame", "barrel", "drum", "ring", "head", "stone", "bits"], LAYER = {under: ["wrist", "spray", "grip", "gullet", "behind", "lumps", "jaw", "hand", "frame"], over: ["barrel", "drum", "ring", "head", "stone", "bits"]}
export function gloved({n = 0, only = null} = {}) {
  const s = new Sheet(248, 216, 0, 0), o = pose(n), {F, T, open, push} = o, a = arm(n), big = near(n), c = Math.cos(a.aim * R), v = Math.sin(a.aim * R), k = big ? 1 : 1 / NEAR.z, put = p => big ? stage(p) : [CX + p[0], GY + p[1]], W = put(a.wrist), E = put(a.elbow), z = shape("slim")
  const h = pen(s, [0, 0], 0, 1, ([x, y]) => [W[0] + k * (-x * c - y * v), W[1] + k * (-x * v + y * c)]), st = pen(s, [0, 0], 0), on = w => !only || (LAYER[only] ? LAYER[only].includes(w) : only === w)
  if (on("wrist")) wrist(h, st, k, W, E)
  if (!big) {
    // in the room: his fist and the gun as WAX and GUN have them (the caller lays them); here only what is new. First the ring shuts and the wing's fingers close round his wrist, then its mouth opens
    const g = ([x, y]) => [CX + a.grip[0] + (x - FIST[0]) * c - (y - FIST[1]) * v, GY + a.grip[1] + (x - FIST[0]) * v + (y - FIST[1]) * c], b = pen(s, [0, 0], 0, 1, g), w = slam(seg(n, RING, RING + 4)), wide = open > .02
    //   the fingers of its wing lie on his sleeve (rests); where they dig in it bleeds. When the mouth opens they let go of the cloth and rear up
    if (on("grip") && wide) { const q = WING.hook; h.deep = 1; const up = soft(seg(n, OPENS, OPENS + 5)); wing(h, st, q.map((v, i) => mix(v, WING.leap[i], .55 * up)), .8 * up) }
    if (on("bits") && !wide && w === 1) for (const [i, l] of [[0, 5], [1, 7], [2, 4]]) { const [x, y] = WING.hook[i][3]; h.l("B2", [[x, y], [x, y + l * seg(n, RING + 4, OPENS)]], 1.4, 1) }
    if (on("grip") && !wide && n > 0) b.l("K", [[1, 10.6], [8, 11.8], [15.4, 11.6]], 3, 2.6)          // black under the barrel, so it comes off his red sleeve. Not in the first picture: that is still the last one of the shot
    if (!wide) {          // the ring of the trigger draws together round his first finger like a snare, on one side first
      if (on("ring") && w > 0) { const [x, y] = z.ring, e = mix(5.6, 3.8, w), q = [[x - e, y - 5], [x - e + .4, y + e * .5], [x + .6, y + e], [x + e, y + 1], [x + e, y - 5]]; const dark = n - OPENS + 4; b.l("K", q, 3.6); b.l(["G3", "G2", "PR", "P3"][Math.max(0, dark)], q, 1.8); b.l(["L", "G3", "G3", "PR"][Math.max(0, dark)], q.slice(0, 2), 1); b.l("B2", [[x + 1, y + e + 1], [x + 1, y + e + 1 + 9 * seg(n, RING + 3, OPENS)]], 1.6, 1) }
      return done(s, true) }
    const f = h.turned([51, 0], -14 * open, 1, [21 * open, open]), sunk = lying(n), body = pen(s, [0, 0], 0, 1, n < OPENS + SINK ? p => { const [x, y] = sunk(p); return [CX + x, GY + y] } : ([x, y]) => f.at([51 + (z.drum[0] - x) * NEAR.z, (y - 4.5) * NEAR.z]))
    if (on("gullet")) Near.smalljaws(body, {open: clamp(open), part: "back"}); if (on("hand")) { hand(h, k, o, 0, false, true); torn_(null, h, n, k) } if (on("frame")) back2(b, z, {}, {frame: 1}); if (on("ring")) { const [x, y] = mix(F[0][0], F[0][1], .7); h.l("K", [[x, y - 4.6], [x, y + 4.6]], 4); h.l("P3", [[x, y - 4.4], [x, y + 4.4]], 2) }
    if (on("barrel")) { worn(body, st, 1, "claws"); barrel2(body, z); mouth2(body, z); body.l("L", [[3, 1.4], [21, 1.4]], 1); worn(body, st, 1, "spine") } if (on("stone")) stone2(body, z, {gem: 0}); if (on("drum")) { Near.smalljaws(body, {open: clamp(open), part: "front", chin: false}); torn_(body, null, n, k); if (open < .6) worn(body, st, 1, "jaw", clamp(open)); else { const [x, y] = body.at([34.2, 16.6]); stamp(st, CHIN, Math.round(x) - 9, Math.round(y) - 10, COOL) } const pull = seg(n, OPENS, OPENS + 5); if (pull < 1) for (const [x, up, low, late] of [[27, 0, 11, 1], [31, -3, 13, .7], [34, -5, 14, .45]]) if (pull < late) { const l = [[x, up], [x - 1.6 + 2 * pull, (up + low) / 2], [x + 1, low]]; body.l("K", l, 3.4 - 1.6 * pull, 2.6 - pull); body.l("B1", l, 1.9 - .9 * pull, 1) } } if (on("head")) { const [x0, y0] = body.at([z.jaw[0], z.jaw[1] - Near.SMALL.lift * open]); skull2(pen(s, [0, 0], 0, 1, ([x, y]) => [x0 + x - z.jaw[0], y0 + y - z.jaw[1]]), z, .4, 1) }
    return done(s, true)
  }
  const shut = n >= SHUT, far = 1 - slam(seg(n, SNAP - 1, SHUT)), f = h.turned([51, 0], -10 * far, 1, [17 * far, 2 * far])
  // the burst throws blood out behind his fingers: heavy drops, each with a short thread behind it. No tongues, they'd be points among the points
  if (on("spray") && n >= BURST && n < BURST + 8) { const u = n - BURST, go = slam(seg(u, -1, 4)), less = 1 - seg(u, 3, 8); for (const [i, [d, l, r]] of SPRAY.entries()) { const a = d * R, e = l * go, w = r * (.5 + .5 * less), fall = .2 * u * u, x = 50 + Math.cos(a) * e, y = Math.sin(a) * e + fall; if (w < .7) continue; const c_ = Math.cos(a), v_ = Math.sin(a), long = w * (1 + 1.1 * less), q = [[-1, 0], [-.4, -.8], [.5, -.9], [1, 0], [.5, .9], [-.4, .8]].map(([p, r]) => [x + p * long * c_ - r * w * .8 * v_, y + p * long * v_ + r * w * .8 * c_]); h.p(i % 3 ? "B1" : "B2", q); if (w > 1.8) h.r("B2", x, y - 1, x + 1, y - 1) } }
  if (n >= TAKES + ON_TOP && on("jaw")) breaks(s, h, T, n)
  // the bars of the grip. After the bars have spread they're GLOVE's
  if (on("grip") && n < SKIN) {
    // while the iron runs over the bones they lie on a sheet of their own, and only what it hasn't reached yet is laid down
    const part = n >= BARS - 1, own = part ? new Sheet(248, 216, 0, 0) : s, b = part ? pen(own, [0, 0], 0, 1, h.at) : h, q = part ? pen(own, [0, 0], 0) : st
    const go = seg(n, SNAP, SHUT + 1), wide = keys([[BURST, 0], [TAKES, .3], [SLAMS[3], .4], [BARS, 1]], n), root = keys([[BURST, 0], [SLAMS[1], .5], [BARS, 1]], n)
    for (const e of [-1, 1]) iron(b, torn([mix([24, e * 14], [6, e * 5], root), mix([6, e * 11.6], [0, e * 4], root), mix([-17, e * 12], [-12, e * 5], root)], 5, 4, 3 + e, .5), "P2", "PR")
    wing(b, q, WING.leap.map((q, i) => go < 1 ? mix(q, WING.bite[i], go ** 4) : mix(WING.bite[i], WING.fan[i], wide)), 1 - .12 * go)
    if (part) { const d = own.data, [X, Y] = [155 + sinks(n)[0], 116 + sinks(n)[1]]; for (let y = 0; y < 216; y++) for (let x = 0; x < 248; x++) if (x > X && d[(y * 248 + x) * 4 + 3] && beyond(n, X - x, y - Y)) for (let i = (y * 248 + x) * 4, j = 0; j < 4; j++) s.data[i + j] = d[i + j] }
  }
  if (!shut && on("gullet")) Near.jaws(f, {open, part: "back"})
  const go = i => slam(seg(n, SLAMS[i] - 2, SLAMS[i])), out = slam(seg(n, BURST - 1, BURST + 2)), burst = n >= BURST, [hook, down] = HANGS(n), tube = h.turned([0, 0], down, 1, hook), left = SLAMS.filter(t => n >= t - 2).length, peel = (i, is) => { if (burst && on(is) && n >= SLAMS[i] - 2 && n < SLAMS[i]) Near.strip(h, mix(mix([44, 56, 68, 80, 95].map(x => [x, (i - 1.5) * 4]), [1, 11, 22, 33, 43].map(x => tube.at([x, RIDGES[i]])), out), GLOVE[i], go(i)), i, {inside: 1 - go(i), calm: .6 + .4 * go(i), claw: n < SLAMS[i] - 1 ? 0 : 1}) }
  for (const i of [3, 0, 2, 1]) if (n < SLAMS[i] - 1) peel(i, "behind"); const B = bites(h, T, n)
  if (burst && left < 4 && on("behind")) { const q = [h.at([30, 8]), h.at([44, 15]), tube.at([4, 0])]; st.l("K", q, 5, 4); st.l("S1", q, 3, 2); st.l("S2", q.map(([x, y]) => [x, y - 1]), 1); hanging(tube, left) }
  if (burst && on("lumps")) for (const [i, e] of [[0, -1], [3, 1]]) if (n < SLAMS[i]) { const g = 1 - go(i), [x, y] = mix(F[i][0], F[i][1], .2 + .4 * g * out), w = e * (4 + 7 * out) * g, q = [[x - 9, y + w - 4], [x + 2, y + w - 7], [x + 11, y + w - 2], [x + 6, y + w + 5], [x - 6, y + w + 5]]; iron(h, q, "P1", "P3") }          // the drum in two pieces, outside his fingers
  if (on("jaw") && n >= ROLLS && n < TAKES) Near.jawbone(B.low); if (on("hand") && n < LONG) { hand(h, 1, o, shut && !burst ? 1 : 0, burst && n < SLAMS[1], !burst); if (!burst) torn_(null, h, n, 1); if (burst) { const g = seg(n, BURST - 1, BURST + 7); for (const i of [2, 1, 0]) if (n < SLAMS[i] && n < SLAMS[i + 1]) threads(h, F[i], F[i + 1], i, g); for (const i of [3, 2, 1, 0]) if (n < SLAMS[i]) flesh(h, F[i], i, g); left_(h, st, n) } }
  if (on("frame") && n >= SNAP && n < SLAMS[1]) { const q = soft(seg(n, BURST, SLAMS[1])); Near.frame(h.turned([0, 0], 0, 1, [mix(shut ? 0 : 5 * far, 4, q), 0])) }
  for (const i of [2, 1, 3, 0]) if (n >= SLAMS[i] - 1) peel(i, "barrel")
  if (!burst) {
    if (on("barrel")) { worn(f, st, NEAR.z, "claws"); Near.barrel(f, {push, fire: push}); Near.mouth(f, {push}); worn(f, st, NEAR.z, "spine") }
    if (on("drum")) { Near.jaws(f, {open, part: "front", skull: false, push, chin: false}); worn(f, st, NEAR.z, "jaw", open) }
  }
  if (on("ring") && burst && n < SLAMS[0]) { const [x, y] = mix(F[0][0], F[0][1], 1.1); h.l("K", [[x - 1, y - 6], [x + 2, y + 5]], 5); h.l("G2", [[x - 1, y - 6], [x + 2, y + 5]], 3); h.l("L", [[x - 1, y - 6], [x, y - 3]], 1) }
  // the bat's head: on the upper jaw, then on the drum. There it wheels round like a chained dog and bites his thumb, straight across it, low down: the lower jaw is behind the thumb, the skull before it, and the claw stands out above. In the burst it hangs on by its teeth
  if (on("head") && n < TAKES) {
    if (n < ROLLS) { const at = [40 - 4 * open + 17 * far, -19 - 9.6 * open + 2 * far]; for (const [a_, b_, c_, m_] of [[-7, -2, 0, "S1"], [3, 1, 2, "S2"], [-2, 0, -2, "P3"]]) { const q = [[at[0] + a_ * .7, -11 - 9 * open], [at[0] + a_ * .5 + c_, (at[1] - 11 - 9 * open) / 2], [at[0] - 2 + b_, at[1] + 1]]; h.l("K", q, 4.4, 4); h.l(m_, q, 2.4, 1.8) } if (n > SHUT) { const [x, y] = h.at(at); Near.ears(h.turned([0, 0], -arm(n).aim, .84, at)); stamp(st, n > PUSH ? SCREAMS : SKULL, Math.round(x) - 12, Math.round(y) - (n > PUSH ? 13 : 11)) } else Near.head(h.turned([0, 0], 24 * open - 10 * far, .84, at), {free: true, lit: .6, jaw: keys([[SNAP, 16], [SHUT, 0]], n)}) } else {
      const J = B.high.at([-7, -4]), root = h.at(n < BURST ? [43, -14] : [40, -13]), q = [root, mix(root, J, .5), J]; st.l("K", [q[0], [q[1][0], q[1][1] - 1.6], q[2]], 9, 7); st.l("P2", [q[0], [q[1][0], q[1][1] - 1.6], q[2]], 6.6, 5); st.l("PR", [q[0], [q[1][0], q[1][1] - 1.6], q[2]].map(([x, y]) => [x, y - 2]), 1); for (const k_ of [.3, .7]) { const [x, y] = mix(root, J, k_); st.l("K", [[x - 1, y - 4], [x + 1, y + 3]], 1.4) }
      Near.skull(B.high); const wet = seg(n, ROLLS + 3, BURST); if (n >= ROLLS + 3 && n < BURST) { const [p_, q_] = [mix(T[0], T[1], .3), mix(T[0], T[1], .8)], [r_, s_] = [mix(T[1], T[2], .9), mix(T[2], T[3], .7)]; h.l("PR", [[p_[0] + 4.8, p_[1]], [q_[0] + 4.6, q_[1]]], 1, 1); h.l("P3", [p_, q_], 5, 4); h.l("P3", [r_, s_], 3.4, 2.4); st.l("P3", [B.high.at([12.7, -1.4]), B.high.at([12.9, 3.4])], 1.6) }          // his thumb goes on below the bite, and where the fang has gone in it bleeds
      for (const [x, y, l] of [[15.2, 5.4, 11], [10, 1.6, 6]]) { const [a_, b_] = B.high.at([x, y]); if (n < ROLLS + 3) continue; st.o("B1", a_, b_, 1.6 + wet * .6, 1); st.l("B2", [[a_, b_], [a_, b_ + 2 + l * wet]], x > 12 ? 2 : 1, 1) }
    }
  }
  if (n < TAKES + ON_TOP && on("head")) breaks(s, h, T, n)
  // the stone: along the barrel back to the back of his hand, on its sinew, and it grows as it drinks
  if (on("stone") && n < SLAMS[2]) { if (!burst) Near.stone(f, {gem: .5 + .4 * push}); else { const g = soft(seg(n, BURST, SLAMS[2])), [x, y] = mix([62, 0], [23.7, 2.2], g), w = mix(6, 10, g), e = mix(4, 6, g), D = d => [[x - w - d, y], [x - w * .4, y - e - d], [x + w * .5, y - e - d], [x + w + d, y], [x + w * .4, y + e + d], [x - w * .5, y + e + d]], q = D(0); const sag = 9 * (1 - g) + 2, A_ = [[1, 3], [x * .35, y * .4 + sag], [x * .7, y * .8 + sag * .8], [x, y + 1]], B_ = [[1, -1], [x * .3, y * .3 + sag * .2], [x * .66, y * .7 + sag * .9], [x, y]]; for (const [q_, m_] of [[A_, "S1"], [B_, "S2"]]) { h.l("K", q_, 3.4, 3, 4); h.l(m_, q_, 1.6, 1, 4) } h.p("K", D(2)); h.p("R1", q); h.p("R2", [q[0], q[1], q[2], q[3], [x + 2, y + 1]]); h.p("R3", [q[1], q[2], [x + 1, y - .4], [x - w * .5, y]]); h.r("E3", x + 1, y - e + 2, x + 2, y - e + 2) } }
  if (on("bits")) for (const [t, from, [vx, vy], kind, size] of BITS) { const u = n - t; if (u < 0) continue; const w0 = stage(arm(t).wrist), q0 = arm(t).aim * R, x0 = w0[0] - from[0] * Math.cos(q0) - from[1] * Math.sin(q0), y0 = w0[1] - from[0] * Math.sin(q0) + from[1] * Math.cos(q0), y = y0 + vy * u + (kind === "bone" ? 1 : .42) * u * u, x = x0 + vx * u; if (y > 205) continue; const j = vy + .84 * u; if (kind === "drop") { st.l("B0", [[x - vx * .7, y - j * .7], [x, y]], 1, size); st.o("B2", x, y, size * .5, size * .62) } else if (kind === "bone") { const d = (u * (26 + 9 * vx) + 20 * vx) * R, V = l => l.map(([p, r]) => [x + size * (p * Math.cos(d) - r * Math.sin(d)), y + size * (p * Math.sin(d) + r * Math.cos(d))]), q = V([[-1, -.7], [-.4, -.8], [.3, -2.1], [.8, -.8], [1, .7], [.3, .9], [-.2, 1.7], [-.6, .9], [-1, .7]]); st.l("K", [...q, q[0]], 2); st.p("G2", q); st.p("L", V([[-.4, -.7], [.3, -2.1], [.6, -.7], [.5, 0], [-.7, 0]])) } else { const d = u * 40 * R + t, q = [[-1, -.5], [.2, -.7], [1.2, 0], [.1, .3], [-.5, .8]].map(([p, r]) => [x + size * (p * Math.cos(d) - r * Math.sin(d)), y + size * (p * Math.sin(d) + r * Math.cos(d))]); st.l("K", [...q, q[0]], 2); st.p(kind === "gold" ? "A3" : "P3", q) } }
  return done(s, true)
}
// ---- his faces: he bites it down. All three jaws stay shut; the lips go off the teeth, the ears lie back, in the middle one eye is pressed shut on the bite and in the burst. Between them he looks at the barrel. When the glove sits, the lips close; then the heads come down to it, one after the other, tired rather than angry, and the one in the middle lets one breath go
//   none of the three is ever a statue: each breathes in its own time, through its teeth and faster the more it hurts, an ear or a lid twitches, and every blow on his hand goes through all three, the middle one ducks, the outer ones jerk away from it. Whole dots
const BLOWS = [[SHUT, 2], [ROLLS + 3, 1], [BURST, 2], [TAKES, 1], ...SLAMS.map((t, i) => [t, i > 2 ? 2 : 1]), [BARS, 1], [SKIN, 1]]
const jerk = n => BLOWS.reduce((v, [t, k]) => n < t || n > t + 3 ? v : Math.max(v, k * [1, 1, .5, .5][n - t]), 0)
const pants = (n, each, late) => Math.round(.95 * Math.sin((n - RING) / each * 2 * Math.PI + late) * seg(n, RING, RING + 3)), twitches = (n, each, late) => (n + late) % each < 2 ? 1 : 0
export const feels = (s, n) => {
  const now = strong(n); if (now) return now.heads(s)
  if (n < RING) return {mid: {...s.mid, read: 0}, left: {...s.left}, right: {...s.right}, chest: 0}          // as it was left
  const wild = n >= SNAP && n < SHUT + 6 || n >= BURST - 2 && n < SLAMS[3], hurt = n < OPENS ? .4 : n < SNAP ? .7 : wild ? 1 : n < BURST ? .6 : .8
  const j = Math.round(jerk(n)), each = wild ? 8 : 11; return {mid: {...s.mid, jaw: 0, read: 0, lid: 0, sneer: hurt, wince: wild ? 1 : 0, down: wild ? 1 : .6, look: wild ? 0 : n < SNAP ? mix([s.mid.look || 0], [0], seg(n, RING, OPENS))[0] : 1, ear: hurt > .5 ? 1 - .5 * twitches(n, 13, 4) : .4 * twitches(n, 11, 2), y: (s.mid.y || 0) + j + pants(n, each, 0), ...(n >= TAKES && {hides: 2})}, left: {...s.left, jaw: 0, lid: wild ? .5 : .5 * twitches(n, 17, 3), lip: hurt, ear: hurt * (1 - .6 * twitches(n, 9, 0)), tip: (wild ? 4 : 0) + 2 * j, look: 0, y: (s.left.y || 0) - j + pants(n, each + 1, 2)}, right: {...s.right, jaw: 0, lid: .5 * twitches(n, 19, 8), lip: hurt, ear: hurt * (1 - .6 * twitches(n, 10, 5)), tip: (wild ? -4 : 0) - 2 * j, look: 0, y: (s.right.y || 0) - j + pants(n, each - 1, 4)}, chest: 0}
}
