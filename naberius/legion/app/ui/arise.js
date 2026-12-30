// The gun becomes the grand staff. The stone on its barrel breaks, and the bat that was forced into the steel tears its head off the hammer and climbs up the barrel, away from it, in three heaves. But its back is fast in the grip: with every heave more of its backbone is dragged out of it, down through his fist, until the tail strikes the floor.
// Its flesh closes over the steel behind it. Then it's up, everything holds still for one breath, and the two halves of the stone drive down into its skull. One half of it dies to bone, that bone grows on over the stone, piece by piece, and what's left alive is grown fast for good.
// n: the picture, 24 a second. 0 is the gun's last picture (smith.js, crack 1), LONG the staff as great.js draws it at rest. X, Y: where its foot will stand
import {MAT as M, Sheet, grain} from "./paint.js"
import {great, rests, wakes} from "./great.js"
import {smith, FIST} from "./smith.js"
const mix = (a, b, k) => a + (b - a) * k, clamp = k => Math.max(0, Math.min(1, k)), R = Math.PI / 180
const keys = (l, t) => { let i = 0; while (i < l.length - 1 && l[i + 1][0] <= t) i++; if (t <= l[0][0]) return l[0][1]; if (i === l.length - 1) return l[i][1]; const [a, x] = l[i], [b, y] = l[i + 1], k = (t - a) / (b - a); return Array.isArray(x) ? x.map((v, j) => mix(v, y[j], k)) : mix(x, y, k) }
export const LONG = 150, AIM = 76, HOLD = [0, -63]          // AIM: how he holds the gun, its mouth straight over his fist. HOLD: where on the staff his fist is
// when what happens
const HEAVES = [16, 32, 48], UP = 62, BLOW = 78, GROWS = 86, CLAMP = [122, 128]
// where its head is, seen from its place on the staff: beside the drum, then up along the barrel, each heave slipping back a little
const HEAD = [[8, [33, 32]], [13, [29, 31]], [16, [35, 36]], [18, [24, 20]], [20, [26, 23]], [27, [27, 26]], [31, [29, 28]], [32, [28, 28]], [34, [12, 8]], [36, [15, 12]], [47, [16, 14]], [48, [16, 14]], [50, [1, -3]], [53, [3, 2]], [58, [0, 0]], [61, [0, 0]], [62, [0, 2]], [65, [0, 1]], [69, [0, 1]], [70, [0, 4]], [73, [0, 3]], [77, [0, 3]], [78, [0, 5]], [80, [0, 4]], [84, [0, 0]]]
// how much of its back has come out under his fist, of 63
const OUT = [[13, 0], [17, 19], [21, 16], [31, 16], [34, 41], [38, 37], [47, 37], [50, 63]]
// how high its flesh has closed over the steel, as a height on the staff
const FLESH = [[13, -56], [18, -70], [30, -72], [35, -86], [46, -88], [51, -106], [58, -112]]
// how far the flesh has grown back over one half of its skull: from the chin up, the eye last
const HIDE = [[18, 44], [22, 34], [30, 33], [35, 22], [46, 20], [51, 6], [58, -12], [62, -24]]
// and the barrel is dragged down into its throat
const SINKS = [[50, 0], [53, 15], [55, 17], [58, 48], [61, 66]]
const GRIP = [[5, 76], [7, 62], [9, 64], [11, 44], [13, 21]], SHARDS = [[3, 0], [4, 1], [8, 1], [16, 2], [32, 3.4], [48, 5]], WING = [[31, -1], [35, 1], [39, .1], [43, .5], [47, 0], [51, 1.2], [56, .6], [62, .7], [65, .7], [68, 1.05], [72, .3], [75, .45], [77, .4], [79, -.6], [84, -1], [100, -.7], [124, 0]]
// The two halves of the stone burn down, and then each beats once for itself, as they will from now on. The last number is where the staff begins to rest
const ONE = [[112, 1], [130, .25], [136, .25], [138, .75], [141, .4], [146, .25]], OTHER = [[112, 1], [133, .25], [139, .25], [141, .875], [145, .5]], heart = (l, n) => Math.round(keys(l, n) * 8) / 8
// What is heard of it, by picture, names as in heard.js
export const CHANGE = [[0, "crack"], [3, "splinter"], [6, "tugs"], [8, "tugs"], [11, "tugs"], [13, "rips"], [14, "howls"], [16, "heave1"], [17, "squelch"], [30, "ring"], [32, "heave2"], [33, "squelch"], [34, "howls"], [48, "heave3"], [49, "squelch"], [50, "strike"], [51, "coils"], [62, "heart"], [62, "splinter", .6], [70, "splinter", .8], [71, "heart2"], [78, "slam"], [78, "crack", .45], [78, "squelch", .5], [88, "sets"], [91, "sets"], [94, "sets"], [97, "sets"], [100, "sets"], [103, "sets"], [106, "sets"], [109, "sets"], [112, "sets"], [115, "hooks"], [126, "gags"], [138, "heart"], [141, "heart2"]]
// Before the blow it hangs there and knows what's coming: it looks up at the stone, over to the heads that won't help it, and up again
const GAZE = [[53, 0], [55, -1], [62, -1], [65, 1], [69, 1], [71, -1]]
// The lightning strikes anew with every heave, and when the gun is gone twice more, each time on another way, and each time the halves of the stone jerk closer. The third time is the blow
const STROKES = [4, 16, 32, 48, 62, 70], CLOSER = [[60, 1], [61, 1], [62, .56], [64, .64], [69, .64], [70, .22], [72, .32]]
const bolts = n => { const i = Math.max(0, STROKES.findLastIndex(v => n >= v)), t = Math.floor(n - STROKES[i]); return [i + 1, t < 2 ? 3 : t < 3 ? 2 : n < 58 || t < 5 ? 1 : 0] }
// The face that comes out of it is bare bone at first, as the hammer was. Then its grey skin creeps down over it from the crown, with a wet edge
const SKIN = [[14, -16], [16, -4], [22, 47]], skinned = (n, p) => {
  if (n >= 22) return p; const edge = keys(SKIN, n); for (let y = 0, i = 0; y < p.h; y++) for (let x = 0; x < p.w; x++, i += 4) { if (p.data[i] !== M.claw || !p.data[i + 3]) continue; const d = y - p.oy + 131 - edge - 2.2 * Math.sin((x - p.ox) * .7) - 1.2 * Math.sin((x - p.ox) * 1.9); if (d < 0) continue; if (d < 1.2) { p.data[i] = M.eye; p.data[i + 3] = 120 } else { p.data[i] = M.bone; p.data[i + 3] = Math.max(1, p.data[i + 3] - 42) } }
  return p
}
// The hammer's skull bursts: the crack, from when on something pushes out of it, and when its two halves are off. SPLIT: where the crack runs, seen from the staff's foot
const CRACK = 10, BURST = 13, OFF = 17, SPLIT = y => 33.5 - .2 * (y + 82) + [0, 2, .6, -1.6, .4, 1.8, -.8][Math.floor((y + 98) / 3.4) % 7 | 0]
const beat = n => HEAVES.some(h => n >= h && n < h + 2)
// Only that part of one sheet, laid into another. Where flesh was cut it's red
const part = (to, from, X, Y, test, dx = 0, dy = 0, wet = false) => {
  const {w, h, ox, oy, data} = from, has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 0
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!has(x, y) || !test(x - ox, y - oy)) continue; const tx = Math.round(X + dx) + x - ox + to.ox, ty = Math.round(Y + dy) + y - oy + to.oy; if (tx < 0 || ty < 0 || tx >= to.w || ty >= to.h) continue; const i = (y * w + x) * 4, k = (ty * to.w + tx) * 4
    if (wet && (wet === true || wet(x - ox, y - oy)) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => has(x + a, y + b) && !test(x + a - ox, y + b - oy))) { to.data[k] = M.eye; to.data[k + 1] = to.data[k + 2] = 128; to.data[k + 3] = 112 } else to.data.set(data.subarray(i, i + 4), k) }
}
const turned = ([u, v], a) => [u * Math.cos(a * R) - v * Math.sin(a * R), u * Math.sin(a * R) + v * Math.cos(a * R)], back = ([x, y], a) => turned([x, y], -a)
// The gun, turned to aim about his fist, and of it only the places test says yes to: u, v are its own dots, lying level
const steel = (s, X, Y, aim, o, test, dx = 0, dy = 0, wet = false) => { const [fx, fy] = turned(FIST, aim); part(s, smith("three", {aim, lit: 1, ...o}), X + HOLD[0] - fx, Y + HOLD[1] - fy, (x, y) => test(...back([x + .5, y + .5], aim), x - fx + HOLD[0], y - fy + HOLD[1]), dx, dy, wet && ((x, y) => wet(x - fx + HOLD[0], y - fy + HOLD[1]))) }
const sinew = (s, a, b, slack = 2, w = 2) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); for (let i = 0; i <= n; i++) { const k = i / n, x = mix(a[0], b[0], k), y = mix(a[1], b[1], k) + slack * Math.sin(Math.PI * k), t = Math.abs(k - .5) > .32 ? w : 1; for (let j = 0; j < t; j++) s.dot(x + j, y, M.eye, k < .2 || k > .85 ? .4 : -1) } }
const isSkull = (u, v) => u > 15 && v < -6.5 && (u > 19 || v < -9) || u > 30 && v < 3 && u < 44, isGrip = (u, v) => u > 30.5 && !isSkull(u, v)
export function arise({n = 0, X = 40, Y = 194, lit = 1, front = 0} = {}) {
  const s = new Sheet(132, 200, 0, 0); if (front) return s; if (n >= LONG) { s.lay(great({lit, ...rests(0)}), X, Y); return s }
  const o = {lit, a: heart(ONE, n), b: heart(OTHER, n), ...(n < BLOW ? {face: "scream"} : n < 126 ? {face: "beaten"} : wakes(n - 126))}, late = clamp((n - UP) / (BLOW - UP)), bit = (only, more = {}) => great({...o, ...more, only}), strains = n > 20 && n < 32 || n > 36 && n < 48, [hx, hy] = keys(HEAD, n).map((v, i) => v + (strains ? .9 * Math.sin(n * .35 + i) : 0)), high = keys(FLESH, n), out = keys(OUT, n), ragged = (x, h) => h + 3 * Math.sin(x * .9 + h) + 2 * Math.sin(x * 2.3), jolt = n >= BLOW && n < BLOW + 6 ? [2, -2, 1, -1, 1, 0][Math.floor(n - BLOW)] : 0, still = n >= UP && n < BLOW
  const pulls = [0, 1, 2, 3, 4, 5, 6, 7].map(i => n >= BLOW ? keys([[BLOW + i * .5, 0], [BLOW + 1 + i * .5, -1.2], [BLOW + 4 + i * .5, .5], [BLOW + 8 + i * .5, 0]], n) : Math.max(...HEAVES.map(h => keys([[h - 1, 0], [h + 2, 1], [h + 9, .25], [h + 14, .2]], n - i * .4))) * (still ? .2 + 1.6 * late * late : 1))
  // its wing: it tries to fly
  if (n > 31) part(s, bit(["wing"], {wide: keys(WING, n)}), X, Y, () => true, hx, hy)
  // the bone of the dead half, from its shoulder on, piece by piece over the stone; each comes out of the one before and clicks into it
  if (n > GROWS) { const bone = bit(["bone"]), turn = (x, y) => (Math.atan2(-(y + 146), x) / Math.PI * 180 + 450) % 360; for (let i = 0; i < 10; i++) { const k = (n - GROWS - 3 * i) / 3; if (k <= 0) continue; const d = 10 * (1 - clamp(k)), a = (i * 28 - 76) * R; part(s, bone, X, Y, (x, y) => { const t = turn(x, y); return t >= i * 28 - .01 && (i === 9 || t < i * 28 + 28) }, Math.sin(a) * d, Math.cos(a) * d, k < 1) } }
  const neck = [X + hx, Y - 99 + hy]; if (n >= 11 && n < 50) { const down = clamp((n - 16) / 34), foot = [mix(X + 8, X - 1, down), mix(Y - 88, Y - 60, down)], half = [mix(foot[0], neck[0], .5) + 3, mix(foot[1], neck[1], .5) + 2], l = [foot, half, neck]
    s.group(() => { s.line(l, [10, 9, 11], M.lining, {lift: .6}); s.line(l.map(([x, y]) => [x + 3, y]), [4, 4, 5], M.pelt, {lift: 0}) }, M.batRim, -.4); for (const d of [-3.6, -1]) s.line(l.map(([x, y], i) => [x + d + (i === 1 ? .6 : 0), y]), 1, M.lining, {lift: d < -2 ? 3 : -1.6}) }
  // the steel that flesh hasn't closed over yet, and the grip that is wrenched straight
  const gun = {gem: 1, crack: n < 0 ? Math.max(0, 1 + n / 4) : 1, cock: 1}; const sinks = keys(SINKS, n); if (n < 61) steel(s, X, Y, AIM, gun, (u, v, x, y) => !isGrip(u, v) && (n < 8 || !isSkull(u, v)) && y + sinks < ragged(x, high) && !(n >= 8 && u > 24), 0, sinks)
  if (n < 16) steel(s, X, Y, keys(GRIP, n), gun, (u, v) => isGrip(u, v))
  if (n >= 15 && n < 34) { const t = n - 15; steel(s, X, Y, 21 + 9 * t, gun, (u, v) => v > 31.4 && u > 38, -8 - t * .9, .34 * t * t) }          // the golden butt bursts off, turning, when the tail comes out of it
  // its back, out of the grip and down through his fist, the tail first; above his fist its neck
  const wood = bit(["wood"], {pulls, sway: jolt}); if (out > 0) part(s, wood, X, Y, (x, y) => y + out - 63 > -60, 0, out - 63)
  if (n >= 50) part(s, wood, X, Y, (x, y) => y <= -58 && y > Math.max(-106, high - 4) || y <= -58 && n >= 58, jolt * .5, 0)
  // the stone: its halves grow out of the broken one plane by plane, over barrel and hand
  const shards = keys(SHARDS, n); if (n < BLOW) { if (shards >= 1) part(s, bit(["halves"], {tear: n < 60 ? mix(.55, 1, clamp((n - 6) / 50)) : keys(CLOSER, n), grown: Math.floor(shards), shoot: clamp((n - 3) / 5), bolt: bolts(n)}), X, Y, () => true, 0, still ? -4 : n >= BLOW - 1 ? -1 : -3) } else part(s, bit(["stone"], {hot: 1}), X, Y, () => true, 0, keys([[BLOW, 5], [BLOW + 2, 3], [BLOW + 6, 0]], n))
  // its head
  // the hammer's skull shakes, a crack runs through it, something grey pushes its jaw out from under it, then its eyes; the two halves of bone are forced apart and drop
  const shell = (side, dx, dy) => steel(s, X, Y, AIM, gun, (u, v, x, y) => isSkull(u, v) && (side > 0 ? x >= SPLIT(y) : x < SPLIT(y)), dx, dy, (x, y) => Math.abs(x - SPLIT(y)) < 2.2), shakes = [[0, 0], [1, 0], [1, 0], [2, 1], [3, 1]][Math.min(4, n - 8 | 0)] || [0, 0]
  if (n >= 8 && n < CRACK) steel(s, X, Y, AIM, gun, (u, v) => isSkull(u, v), ...shakes)
  if (n >= CRACK && n < BURST) { const w = n - CRACK; for (let y = -93; y < -73; y++) for (let j = 0; j < w; j++) s.dot(X + shakes[0] + SPLIT(y) + j - 1, Y + shakes[1] + y, M.dark, 0); shell(-1, shakes[0] - Math.floor(w / 2), shakes[1]); shell(1, shakes[0] + Math.ceil(w / 2), shakes[1]) }
  if (n >= BURST && n < BLOW) { const free = n - BURST | 0, gap = [5, 9, 13][free]; part(s, skinned(n, bit(["skull"], {size: keys([[13, .6], [16, .76], [18, .82], [34, .9], [50, 1]], n), jaw: still ? 3 : keys([[13, 9], [16, 2], [18, 10], [25, 6], [30, 2], [32, 2], [34, 10], [41, 6], [46, 2], [48, 2], [50, 10], [60, 3]], n), hot: beat(n) ? .8 : still ? .2 + Math.round(late * 6) / 10 : .2})), X, Y, gap ? (x, y) => Math.abs(x + hx - 3 - SPLIT(y + hy)) < gap && y + hy > [-84, -92, -99][free] : () => true, hx, hy, !!gap); const edge = keys(HIDE, n); if (n >= 18) part(s, bit(["live"], {gaze: keys(GAZE, n), weeps: Math.round(clamp((n - 60) / 15) * 13) / 13}), X, Y, (x, y) => y + 131 > edge + 2.4 * Math.sin(x * .8 + edge), hx, hy, true) }
  if (n >= BLOW) { const hot = keys([[BLOW, 1], [110, .3], [130, 0]], n); part(s, bit(["live", "dead"], {hot}), X, Y, () => true, hx + jolt * .5, hy) }          // both in one go: the bone lies between two layers of the living one
  if (n >= BURST && n < BURST + 13) { const off = Math.max(0, n - OFF + 1), w = Math.min(4, n - BURST + 1); shell(-1, 3 - 1.6 * w - off * 1.5, 1 + .5 * w + .5 * off * off); shell(1, 3 + 2.2 * w + off * 1.7, 1 + .3 * w + .5 * off * off) }          // the two halves of the bone: pressed apart, and then they fall
  // what holds it back, and tears
  if (n >= 13 && n < 50) for (const [i, [a, b]] of [[[70, 116], [-6, -70]], [[74, 108], [6, -74]], [[66, 122], [2, -66]]].entries()) if (n < HEAVES[i] + 4) sinew(s, [a - (n - 13) * .3, b[1] + Y + 8], [neck[0] + b[0] + 6, neck[1] + 6], 3, 2)
  // blood
  for (const [h, x0, y0, m] of [[13, 70, Y - 86, 12], [32, X + 14, Y - 70, 12], [48, X, Y - 58, 12], [BLOW, X, Y - 128, 26]]) { const t = (n - h) / 14; if (t <= 0 || t > 1.3) continue; for (let i = 0; i < m; i++) { const v = 12 + 34 * grain(i, h), w = -2.8 + 2.6 * grain(i, 8), x = x0 + v * Math.sqrt(t) * Math.cos(w), y = y0 + v * Math.sqrt(t) * Math.sin(w) + 54 * t * t; s.dot(x, y, M.eye, 0, i % 3 ? 1 : 2, i % 3 && t < .6 ? 2 : 1) } }
  return s
}
