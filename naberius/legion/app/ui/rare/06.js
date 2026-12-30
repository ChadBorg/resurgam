// The flock turns its faces to the wall, the flames draw their heads in, and he gets up and takes his off, one after the other. What was in his coat has only one, on a very long neck, and it dances.
import {Sheet, MAT as M} from "../paint.js"
import {side, middle, arm} from "../naberius.js"
import {figure} from "../stand.js"
import {GROUPS} from "../candles.js"
import {set} from "../room-life.js"
import * as E from "../errand.js"
import {LEAST} from "../flames.js"
import {rises} from "../about.js"
import {CX, GY, H, W, draw} from "../scene.js"
import {carried} from "../tome.js"
import {HANG, elbow as bend, pieces, upright} from "./him.js"
import {laid, FOLDED, blind, clasp, crane, cuffed, dusk, fades, gone, hollow, lifts, lost, plain, plume, robe, wide, wine} from "./06-a.js"
import {brisk, down, hum, quick} from "./ways.js"
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, R = Math.round, both = k => (k = clamp(k), k * k * (3 - 2 * k)), out = k => 1 - (1 - clamp(k)) ** 2, into = k => clamp(k) ** 2, U = -24
const mix = (a, b, k) => (typeof a === "number" ? lerp(a, b, k) : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a && typeof a === "object" ? Object.fromEntries(Object.keys(a).map(j => [j, mix(a[j], b[j] ?? a[j], k)])) : a)
// A row of [how long, what] one after the other: how long it is, and what's there at a moment of it
const long = list => list.reduce((a, [n]) => a + n, 0), at = (list, n) => { for (const [d, v] of list) { if (n < d) return v; n -= d } return list.at(-1)[1] }, back = (list, k = 1) => [...list].reverse().map(([n, v]) => [Math.max(1, R(n * k)), v])
// ---- his hands and his heads. {e, w, what}: elbow, wrist and hand; the heads stand where they are measured from his neck
const hand = (e, w, what = "hang") => ({e, w, what}), REST = hand(HANG.elbow, HANG.wrist), SWINGS = hand([58, -54], [60, -45], "swing"), COMES = hand([65, -57], [56, -66], "swing")
// The one in the middle with both hands. chin: how high; open: his hands are still that far away from it; dead: how far its eyes have gone out; on: it's still on his neck
const ELBOWS = [[-110, 66, -90], [-97, 67, -74], [-84, 63, -56], [-72, 63, -54], [-54, 59, -48]], bends = chin => { let i = 0; while (i < ELBOWS.length - 2 && chin > ELBOWS[i + 1][0]) i++; const [a, b] = [ELBOWS[i], ELBOWS[i + 1]], k = clamp((chin - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)].map(R) }
const holds = (chin, dead = 0, o = {}) => ({both: true, chin, dead, open: 0, x: 0, ...o})
const LIFTS = [[2, {arms: SWINGS}], [2, {arms: COMES}], [2, holds(-84, 0, {open: 1, on: true})], [2, holds(-84, 0, {open: .5, on: true})], [8, holds(-84, 0, {on: true})], [2, holds(-82, 0, {on: true})], [2, holds(-86, .25)], [3, holds(-85, .25)], [2, holds(-90, .5)], [2, holds(-96, .5)], [2, holds(-103, .75)], [2, holds(-108, 1)], [10, holds(-110, 1)]]
const LOWERS = [[2, holds(-105, 1)], [1, holds(-97, 1)], [1, holds(-86, 1)], [1, holds(-75, 1)], [2, holds(-64, 1)], [7, holds(-54, 1)], [2, holds(-53, 1, {x: 9})]]
// The hand under what it carries, palm up, its claws before it: the same one that holds his book. x, y: where the middle of its palm is. Its elbow is where an arm of that length has it
const under = (x, y, half = 0) => { const w = [x + 25, y]; return {e: bend(w, 1).map(R), w, what: "under", half} }
// Then the left one lets go, while the other turns and comes to lie under the jaw; it takes the head out to the side and round behind him
const LAYS = [[2, holds(-54, 1, {x: 4})], [2, {one: 0, dead: 1, chin: -55, x: 6, right: under(8, -44, .4)}], [2, {one: .5, dead: 1, chin: -56, x: 11, right: under(13, -45)}], [2, {left: COMES, right: under(23, -44), head: [21, -55]}], [2, {left: SWINGS, right: under(34, -40), head: [32, -51]}], [2, {right: under(41, -33), head: [39, -44], behind: true}], [2, {right: hand([57, -50], [40, -34], "none"), head: [27, -34], behind: true}], [2, {right: hand([54, -51], [32, -34], "none"), head: [11, -23], behind: true}], [2, {right: hand([55, -51], [45, -33], "none"), behind: true}], [1, {right: hand([54, -51], [51, -34])}]]
// One at the side with the hand on its side, which has it under the throat; for the last bit, down to the arm of the chair, it has it by the neck, from above. high: how far it still is from there
const TAKES = [[2, {arm: SWINGS, on: true}], [2, {arm: COMES, on: true}], [2, {arm: under(36, -67, .6), on: true}], [6, {arm: under(32, -73), on: true}], [2, {arm: under(33, -75), at: [21, -94], dead: 0}], [2, {arm: under(37, -79), at: [25, -98], dead: .5}], [2, {arm: under(44, -80), at: [32, -99], dead: .75}], [2, {arm: under(52, -75), at: [40, -94], dead: 1}], [3, {arm: under(60, -68), at: [48, -87], dead: 1}], [2, {arm: under(63, -58), at: [51, -77], dead: 1}], [2, {arm: under(64, -48), at: [52, -67], dead: 1}], [2, {arm: under(64, -40), at: [52, -59], dead: 1}], [1, {arm: COMES, high: 34, out: 9}], [1, {arm: hand([62, -56], [59, -56], "swing"), high: 24, out: 7}], [1, {arm: hand([61, -55], [59, -50], "swing"), high: 13, out: 4}], [1, {arm: hand([59, -54], [60, -46], "swing"), high: 4, out: 1}], [2, {arm: SWINGS, high: 0}]]
const THRONE = {mid: [-2, -39], side: [42, -47]}          // where they are: the one on his book, the other two lie on their jaws on the arms of his chair
// ---- what was in it. A leg: the heel, the foot, how far it's up, where the feathers end
const L = (heel, foot, up = 0, thigh) => ({heel, foot, up, thigh}), FEET = T => [L([9, Math.max(-38, T + 9)], [21, 0], -1, [3, T]), L([-11, Math.max(-38, T + 9)], [-14, -2], -1, [-8, T])], STILL = [L([1, -50], [7, 0], 0, [2, -72]), L([-8, -48], [-8, -3], 0, [-6, -70])]
const SHUT = {a: [250, 80, 250], l: [15, 17, 13], fan: [262, 266], sec: 266, long: 40}
const POSE = {
  shut: {body: [-5, -96], tilt: 74, neck: [[0, -136], [0, -152], [-5, -169], [0, -182]], legs: FEET(-53), near: SHUT, far: SHUT, plume: 268},
  free: {body: [-12, -98], tilt: 42, neck: [[0, -138], [0, -153], [-5, -170], [0, -183]], legs: FEET(-70), plume: 250},
  stands: {body: [0, -98], tilt: 35, neck: [[24, -136], [27, -155], [19, -172], [23, -186]], legs: STILL},
  steps: {body: [-4, -98], tilt: 37, neck: [[18, -137], [22, -156], [15, -172], [21, -185]], legs: [L([18, -64], [26, -34], .9, [8, -76]), L([-9, -48], [-10, -2], 0, [-7, -70])]},
  strides: {body: [4, -96], tilt: 33, neck: [[29, -133], [31, -152], [22, -169], [25, -183]], legs: [L([13, -47], [24, 0], 0, [8, -69]), L([-9, -48], [-10, -4], .2, [-5, -70])]},
  cloak: {body: [0, -98], tilt: 40, neck: [[21, -137], [25, -156], [18, -172], [23, -186]], legs: STILL, far: {a: [120, 20, 330], l: [22, 30, 17], fan: [312, 268], sec: 262, long: 50}, near: {a: [168, 196, 226], l: [23, 31, 17], fan: [236, 262], sec: 262, long: 54}, plume: 254},
  bow: {body: [-6, -90], tilt: -14, neck: [[38, -100], [56, -88], [61, -66], [55, -44], [52, -32]], head: -70, legs: [L([2, -46], [8, 0], 0, [-1, -64]), L([-14, -44], [-14, -3], 0, [-13, -62])], far: {a: [112, 150, 168], l: [24, 30, 16], fan: [160, 226], sec: 236, long: 44}, near: {a: [140, 168, 184], l: [24, 30, 16], fan: [178, 246], sec: 248, long: 46}, plume: 222, droop: .7},
  crouch: {body: [-8, -66], tilt: 16, neck: [[30, -88], [42, -104], [37, -124], [46, -138]], head: 8, legs: [L([-22, -34], [4, 0], 0, [-14, -46]), L([-34, -32], [-12, -3], 0, [-24, -46])], far: {a: [96, 58, 62], l: [22, 28, 15], fan: [56, 170], sec: 226, long: 44}, near: {a: [124, 100, 108], l: [22, 28, 15], fan: [104, 214], sec: 244, long: 48}},
  leap: {body: [2, -112], tilt: 52, neck: [[26, -146], [35, -158], [31, -172], [40, -180]], head: 14, beak: .5, legs: [L([28, -62], [50, -44], 1, [14, -82]), L([-4, -56], [0, -22], 1, [-5, -80])], far: {a: [40, 36, 22], l: [17, 20, 12], fan: [16, -76], sec: 262, long: 38}, near: {a: [148, 158, 148], l: [22, 32, 18], fan: [146, 236], sec: 262, long: 50}, plume: 262},
  beats: {body: [2, -114], tilt: 50, neck: [[26, -147], [35, -159], [31, -173], [40, -181]], head: 10, beak: .3, legs: [L([24, -64], [45, -43], 1, [12, -84]), L([-6, -58], [-6, -24], 1, [-6, -82])], far: {a: [-4, -24, -44], l: [18, 24, 14], fan: [-50, -98], sec: 262, long: 42}, near: {a: [186, 208, 224], l: [23, 32, 18], fan: [226, 268], sec: 266, long: 50}, plume: 240},
  turn: {body: [0, -96], tilt: 26, neck: [[31, -128], [50, -138], [57, -154], [70, -162]], head: -10, legs: [L([8, -50], [16, 0], 0, [6, -70]), L([-26, -58], [-40, -36], 1, [-12, -70])], far: {a: [80, 46, 30], l: [20, 24, 14], fan: [40, 134], sec: 214, long: 40}, near: {a: [186, 198, 194], l: [23, 29, 16], fan: [190, 262], sec: 264, long: 50}, plume: 236},
  calls: {body: [0, -90], tilt: 46, neck: [[23, -128], [24, -143], [19, -158], [19, -170]], head: 74, beak: .8, legs: [L([1, -46], [7, 0], 0, [2, -68]), L([-7, -44], [-8, -3], 0, [-5, -66])], plume: 258},
  picks: {body: [-10, -92], tilt: 2, neck: [[30, -110], [46, -96], [46, -70], [30, -50]], head: -118, legs: FEET(-68), plume: 232},
  // from the front
  round: {lift: 10, fold: .5, legs: [[-8, 0], [7, 0]], look: 1}, open: {l: [21, 33, 19], long: 45, wrist: 12, hot: .7}, sinks: {lift: -8, y: -88, neck: 5}, flies: {lift: 50, y: -100, dangle: 1, legs: [[-10, 8], [15, 0]], l: [18, 28, 16], long: 40, high: 84}, downs: {lift: -14, y: -98, dangle: 1, legs: [[-7, 10], [18, 3]], l: [20, 30, 17], long: 44, high: 84}, sees: {l: [21, 33, 19], long: 45, wrist: 15, hot: 1, lift: 40, bend: .5, neck: 2, high: 84}, folds: {fold: 1, lift: 0, high: 84}}
const FRONT = {y: -94, lift: 20, neck: 0, head: 0, beak: 0, legs: [[-4, 2], [20, -2]], dangle: 0, long: 46, l: [22, 34, 19], look: 1, fold: 0, high: 88, bend: 0, wrist: 0, hot: 0}, SIDE = {head: 0, beak: 0, near: FOLDED, far: FOLDED, plume: 250, droop: 1}, FROM = new Set(["round", "open", "sinks", "flies", "downs", "sees", "folds"])
for (const k in POSE) POSE[k] = {...(FROM.has(k) ? FRONT : SIDE), ...POSE[k]}
// Its way through the dance: [how long, into which pose, x, y, how, flip]. x and y: from the ground before the chair, and always so that the foot it stands on stays where it is
const WAY = [[5, "free", 0, 0], [6, "steps", -3, 1, both], [6, "strides", -3, 4, both], [14, "stands", 13, 9, both], [30, "cloak", 13, 9, both], [10, "cloak", 13, 9], [20, "bow", 12, 10, both], [11, "bow", 12, 10], [11, "crouch", 16, 10, both], [4, "crouch", 16, 10], [5, "leap", 15, 4, out], [6, "beats", 12, 1, both], [5, "leap", 9, 3, both], [4, "crouch", 8, 9, into], [4, "crouch", 8, 12, out], [12, "turn", -4, 10, both], [4, "turn", -4, 10], [7, "cloak", 5, 10, both, false, {sq: [1, .5]}], [9, "round", 5, 10, null, false, {round: true}], [14, "turn", 13, 10, both, true, {from: ["cloak", 4], sq: [.5, 1]}], [2, "turn", 13, 10, null, true], [12, "calls", 4, 10, both, true], [12, "calls", 4, 10, null, true], [12, "crouch", 1, 10, both, true], [3, "crouch", 1, 10, null, true], [5, "leap", -3, 4, out, true, {sq: [1, .56], over: 5}], [6, "flies", 0, 6, out, false, {whips: true}], [5, "downs", 0, 6, both], [4, "sinks", 0, 9, into], [10, "open", 0, 9, both]]
// It goes round towards us and on to the other side: its wings half closed, both feet where they are, and the head goes ahead of the body
const ROUND = u => { const k = Math.min(u, 8 - u), h = 4 - u; return {sq: [.56, .75, .94, 1, 1][k], turns: [.22, .4, .65, .85, 1][Math.abs(h)], neck: 2.2 * h, look: h >= 0 ? 1 : -1} }
// The same in the air: the wings throw it round, and the head whips after them
const WHIPS = u => ({sq: [.6, .78, .94, 1, 1, 1][u], turns: [.7, .4, .22, .22, .45, .75][u], look: u < 3 ? -1 : 1, neck: [-4, -2, -1, 1, 1, 0][u]})
// One foot stands under its body and carries it, the other is set forward and out. Before it goes round to the side it puts the one in place, then draws the other in
const CLOSER = u => { const a = clamp(u / 4), b = clamp((u - 4) / 4), up = k => (k > 0 && k < 1 ? R(4 * Math.sin(Math.PI * k)) : 0); return [[lerp(-4, -8, both(a)), lerp(2, 0, both(a)) + up(a) * .6], [lerp(20, 9, both(b)), lerp(-2, 2, both(b)) + up(b)]] }
// It steps out of the coat as one steps out of a tub: a foot comes up inside, hangs over the belt for a moment and goes down before it; then the other. And back the same way. [when, the foot x, y, its heel x, y, how far its toes hang], from the ground before the chair
const OUTR = [[4, 21, 0, 9, -38, -1], [5, 20, -4, 10, -43, -1], [6, 17, -13, 12, -53, .8], [7, 12, -25, 14, -62, 1], [8, 6, -35, 15, -67, 1], [9, 4, -39, 16, -68, 1], [10, 6, -40, 17, -67, 1], [11, 14, -36, 18, -64, 1], [12, 20, -29, 20, -58, 1], [13, 24, -19, 20, -52, .8], [14, 24, -8, 19, -46, .5], [15, 22, 3, 17, -42, .2], [16, 20, 8, 15, -41, 0], [17, 20, 9, 14, -41, 0]]
const OUTL = [[18, -14, -2, -11, -38, -1], [19, -14, -6, -13, -42, -1], [20, -14, -15, -15, -51, .8], [21, -13, -27, -17, -59, 1], [22, -12, -36, -18, -63, 1], [23, -11, -40, -18, -64, 1], [24, -8, -40, -16, -62, 1], [25, -4, -34, -12, -57, 1], [26, 0, -24, -7, -51, .9], [27, 3, -12, -1, -46, .6], [28, 5, -1, 3, -43, .3], [29, 5, 5, 5, -40, .1], [30, 5, 6, 5, -39, 0]]
const INL = [[16, -8, 5, -8, -40, 0], [17, -8, 3, -9, -42, .2], [18, -9, -7, -11, -48, .7], [19, -10, -21, -14, -56, 1], [20, -11, -34, -17, -62, 1], [21, -12, -40, -18, -64, 1], [22, -13, -38, -18, -63, 1], [23, -14, -27, -16, -56, 1], [24, -14, -13, -13, -46, .4], [25, -14, -2, -11, -38, -1]]
const INR = [[23, 7, 8, 1, -42, 0], [24, 8, 6, 4, -43, .2], [25, 10, -5, 8, -50, .7], [26, 13, -20, 11, -58, 1], [27, 16, -33, 14, -64, 1], [28, 18, -39, 16, -66, 1], [29, 19, -38, 17, -65, 1], [30, 20, -28, 15, -57, 1], [31, 21, -14, 12, -47, .4], [32, 21, 0, 9, -38, -1]]
// How long the dark in the collar takes to go down past its breast once it's up, and to come up again before it goes
const DUSK = 8
const LEAVES = 31, ENTERS = [16, 33], goes = (list, u) => list[clamp(u - list[0][0], 0, list.length - 1)], feet = (n, X, Y) => { const u = n - T.dance, v = n - T.folds, w = v >= ENTERS[0] ? [goes(INR, v), goes(INL, v)] : [goes(OUTR, u), goes(OUTL, u)]; return w.map(([, x, y, a, b, up], i) => ({foot: [x - X, y - Y], heel: [a - X, b - Y], up, full: i ? clamp(up) : 0})) }
// Which of its feet are out of the coat: the near one, the far one
const outside = n => [n >= T.dance + 10 && n < T.folds + 29, n >= T.dance + 24 && n < T.folds + 22]
const AIR = new Set(["leap", "beats", "flies", "downs"]), HELD = 62, SEES = 25, AWAY = [[14, "folds", 0, 9, both], [8, "stands", 0, 8], [8, "free", 0, 0, both], [12, "picks", 0, 0, both], [4, "picks", 0, 0], [26, "shut", 0, 0]]
// How long there's only an eye down there, and the beak that comes to the edge after it
const EYE = 15, DEEP = EYE + 6
const DANCE = long(WAY), GOES = LIFTS.concat(LOWERS), OFF = GOES.concat(LAYS), T = {hush: 0, stops: 20, rises: 27, tucks: 0}
T.tucks = T.rises + 134; T.away = T.tucks + 19; T.lifts = T.away + 2; T.left = T.lifts + long(OFF) - 5; T.right = T.left + 15; T.none = T.right + long(TAKES); T.empty = T.none + 19; T.neck = T.empty + 21; T.slides = T.neck + DEEP + 25; T.lies = T.slides + 30; T.dance = T.lies; T.round = T.dance + DANCE; T.sees = T.round + HELD; T.folds = T.sees + SEES; T.picks = T.folds + 30; T.wears = T.picks + 16; T.sinks = T.wears + 26; T.nobody = T.sinks + 21; T.hands = T.nobody + 6
const ON = [...back(LAYS, .5), ...back(LOWERS, .6), ...back(LIFTS, .45)], PUTS = back(TAKES, .7), FETCHES = [[2, PUTS[0][1]], ...PUTS.slice(1)], lets = list => long(list.filter(([, v]) => v.high != null)), SETS = [[2, {arms: SWINGS}], [2, {arms: COMES}], [2, {open: 1, tip: 6}], [3, {tip: 6}], [2, {tip: 3}], [3, {tip: 0}], [1, {open: .35, tip: 0}], [1, {open: .7, tip: 0}], [2, {open: 1.2, tip: 0}], [2, {arms: COMES}], [2, {arms: SWINGS}]]
T.on = T.hands + 11; T.onLeft = T.on + long(ON) - 1; T.onRight = T.onLeft + 11; T.sets = T.onRight + long(PUTS) - 2; T.back = T.sets + long(SETS) + 1; T.end = T.back + 14 + 50 + 38 + 12
export const TIMES = T
// ---- the feathers: when it comes off and where, where it touches the slab (in halves of the slab, from its middle), and when
const S = {x: CX, y: GY - 3, rx: 95 * .93, ry: 23 * .93}, moment = i => T.dance + long(WAY.slice(0, i)), CALLS = T.dance + long(WAY.slice(0, WAY.findIndex(w => w[1] === "calls")))
const FEATHERS = [[moment(4) + 24, -34, -120, -.62, .42], [moment(6) + 12, -46, -150, .34, .88], [moment(10) + 3, 74, -140, .78, .3], [moment(12), -50, -160, -.88, .24], [moment(15) + 6, -40, -120, -.36, .86], [moment(19) + 4, 84, -128, .9, -.2], [moment(25) + 3, -60, -150, -.5, -.6], [moment(28), 90, -132, .6, -.52], [moment(28) + 1, -92, -130, -.74, .56]].map(([n, x, y, u, v], i) => ({n, x, y, u, v, to: n + 50 + i * 7 % 11, sway: 11 + i * 5 % 7, pace: .125 + .01 * (i % 3), d: i % 2 ? 1 : -1}))
const FIRST = FEATHERS[0].to, FULL = T.round + 44, RUN = .017, NEAR = .5
// When the fire reaches a place in a groove: it runs out from where a feather lay, and only at the end from there all the way round
export const reaches = (u, v) => { let t = FULL; for (const f of FEATHERS) { const d = Math.hypot(u - f.u, (v - f.v) * .8); t = Math.min(t, f.to + 5 + Math.min(d, NEAR) / RUN + (d > NEAR ? Math.max(0, T.round + 4 - f.to - NEAR / RUN) + (d - NEAR) / .03 : 0)) } return t }
// The silence it calls out can be seen: the room ducks with it. 0 to 1
const ducks = n => R(16 * (n < CALLS ? both((n - CALLS + 6) / 7) : 1 - both((n - CALLS - 24) / 14))) / 16
// Once it has stepped out of the collar, nothing holds that any more: it tips over, over the mark and back. The beak takes it up again
const tips = n => { const u = n - T.dance - 10; return R(8 * (n < T.wears ? both(u / 11) + (u > 11 && u < 19 ? .13 * Math.sin((u - 11) / 8 * Math.PI) : 0) : 1 - both((n - T.wears) / 9))) / 8 }
const LAST = {n: T.back + 6, to: T.end - 9, x: 82, y: 120, a: 156, bow: -1}          // the one that comes last lands in his book
// How it comes down: rocking, slow at each end, and what it swings to it doesn't reach in the end
const floats = (f, n) => { const u = f.to - n, all = f.to - f.n, a = clamp((n - f.n) / 16), X = S.x + f.u * S.rx, Y = S.y + f.v * S.ry, k = Math.min(1, u / 14), x = X + f.d * f.sway * Math.sin(u * f.pace) * k, y = Y - u * (Y - 62) / all - 3 * Math.abs(Math.sin(u * f.pace)) * k; return {x: lerp(CX + f.x, x, both(a)), y: lerp(GY + f.y, y, both(a)), a: R(f.d * 42 * Math.cos(u * f.pace) * k / 14) * 14} }
const DIM = GROUPS(0, 0).map((g, i) => g.list.map((_, k) => [i + "," + k, 8 + (i * 7 + k * 3) % 26])).flat(), TURNS = [20, 52, 34, 8, 14, 40, 62, 46, 58], ROOSTS = ["aside", "short", "slack", "front", "cloak", "short", "tiny", "front", "cling"]
// One of the flock from behind: no face, no ears from inside
const deaf = s => { const e = new Sheet(s.w, s.h, s.ox, s.oy); e.data.set(s.data); const d = e.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] && (d[i] === M.batEar || d[i] === M.white || d[i] === M.throat || d[i] === M.eye)) d[i] = M.batSkin; return e }
export class Below {
  constructor(cave) { this.c = cave; this.n = 0 }
  get l() { return this.c.life }
  says(name, v, side) { this.c.ear?.says?.(name, v, side) }
  // ---- everything that's drawn is drawn beforehand
  *makes() {
    page = null; const st = this.c.stage, g = st.g, rock = st.layers.rock, gl = !!g?.createTexture; this.gl = gl; this.was = rock; let data, w, h = H
    if (gl) { w = st.wide; data = new Uint8Array(w * h * 4); const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, rock, 0); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, data); g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(f) } else { w = rock.w; data = new Uint8Array(rock.data) }
    yield; const pad = (w - W) >> 1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (data[i] === M.groove) data[i + 1] = R(255 * clamp((reaches((x - pad + .5 - S.x) / S.rx, (y + .5 - S.y) / S.ry) - FIRST) / (FULL - FIRST)) * .985) }
    this.layer = gl ? st.texture(w, h, data) : {w, h, data}; yield
    const had = new Set(); for (let n = T.away; n < T.back; n++) for (const [k, make] of this.him(n)) if (!had.has(k)) { had.add(k); st.part(k, make); yield } yield* this.rehearses()
  }
  // What the scene itself needs is found by playing it where nobody sees it
  *rehearses() {
    const st = this.c.stage, asked = new Set(), todo = [], none = () => ({w: 1, h: 1, ox: 0, oy: 0, u: 0, v: 0, more: {heart: [0, 0]}}), quiet = {part: (k, make) => { if (!asked.has(k)) { asked.add(k); if (!/^(staff|stone|fl|spark)/.test(k)) todo.push([k, make]) } return none() }, sprite() {}, push() {}, dot() {}, start() {}, finish() {}, layers: {}, raw: null}, Life = this.l.constructor, life = new Life(0, {born: true}); life.s.from = this.l.s.from
    const me = Object.assign(Object.create(Below.prototype), this, {c: {stage: quiet, life, ear: {}}, dry: true}); life.run(me.play()); for (let n = 1; n < T.end + 6; n++) { life.step(); me.step(n); if (n < T.away || n > T.back || n % 6 === 0) me.paint(n); while (todo.length) { st.part(...todo.shift()); yield } yield }
  }
  // ---- he, and what was in him: what's drawn when, from the back to the front: [name, how, x, y, flip]
  him(n) {
    const [near, far] = outside(n); if (near && far) return [...this.throne(n), ...this.heap(1, 0, 1, null, tips(n)), ...this.bird(n)]
    if (n >= T.dance && n < T.folds + ENTERS[1]) return [...this.throne(n), ...this.heap(1, 0, 1, this.bird(n), tips(n)), ...(near ? this.bird(n, true) : [])]
    if (n < T.empty + 14 || n >= T.nobody + 2) return this.wears(n)
    let k = 0, limp = 1, shut = 1; if (n < T.neck) limp = both((n - T.empty - 14) / 8)
    if (n >= T.slides) { const u = clamp((n - T.slides) / (T.lies - T.slides - 4)); k = Math.min(1, u < .5 ? 1.7 * u * u : u < .86 ? .425 + 1.7 * (u - .5) : 1); shut = 1 - both((u - .46) / .3) }
    if (n >= T.picks - 8) { k = 1; shut = 0 } if (n >= T.wears) { const u = (n - T.wears) / 26; k = 1 - both(u); shut = both((u - .3) / .3) } if (n >= T.nobody - 6) limp = 1 - both((n - T.nobody + 6) / 8)
    return [...this.throne(n), ...this.heap(k < .17 ? R(k * 48) / 48 : R(k * 24) / 24, R(shut * 8) / 8, R(limp * 5) / 5, this.bird(n), tips(n))]
  }
  heap(k, shut, limp, inside, tip = 0) { const o = {k, shut, limp, void: k === 0, tip}, j = JSON.stringify(o), low = clamp((k - .5) * 2); return [["own6back" + j, () => wine(robe(o), low), 0, 0], ...(inside || []), ["own6front" + j, () => wine(robe({...o, front: true}), low), 0, 0]] }
  // The three on the throne. They're only things now, and while somebody else dances they step back: edge and teeth go down. The one on the left goes on sinking for a while once he has let go of it, until its snout hangs over the edge
  throne(n) {
    const O = [], m = n >= T.left + 2 && n < T.on + 2, l = n >= T.left + long(TAKES) - lets(TAKES) && n < T.onLeft + lets(FETCHES), r = n >= T.right + long(TAKES) - lets(TAKES) && n < T.onRight + lets(PUTS), [x, y] = THRONE.mid, [a, b] = THRONE.side, h = this.does(n)
    const far = R(4 * both(clamp((n - T.slides) / 12)) * (1 - both(clamp((n - T.sinks) / 10)))) / 4; if (m) O.push(["own6m1,0" + (far ? "," + far : ""), () => fades(blind(middle({down: 0, lid: 0})), far, 120), x, y]); const sunk = R(3 * both((n - T.left - long(TAKES)) / 10) * (1 - both((n - T.onLeft + 1) / 5))), tip = -14 - 4 * sunk; const off = 1.6 * far; if (l) O.push(["own6laidl" + tip + "," + off + (h.l.high ? "air" : ""), () => fades(laid({air: !!h.l.high, tip: -8 * sunk, ear: .36 * sunk, sag: R(4 * sunk / 3) / 4}), off), -a - (h.l.out || 0), b - 2 * sunk - (h.l.high || 0)]); if (r) O.push(["own6laidr" + off + (h.r.high ? "air" : ""), () => fades(laid({air: !!h.r.high, tip: 4, low: .24, jaw: .16}), off), a + (h.r.out || 0), b - (h.r.high || 0), true]); return O
  }
  // What each hand and each head does at a moment, while there's somebody in the coat
  does(n) {
    const IN = {on: true}, NO = {}, run = (list, u, before, after) => (u < 0 ? before : u >= long(list) ? after : at(list, u)); if (n < T.empty) return {m: run(OFF, n - T.lifts, IN, NO), l: run(TAKES, n - T.left, IN, NO), r: run(TAKES, n - T.right, IN, NO), tip: 0}
    const d = n - T.sets; let m = run(ON, n - T.on, NO, IN), tip = 6; if (d >= 0) { const v = d < long(SETS) ? at(SETS, d) : {arms: REST, tip: 0}; tip = v.tip ?? (d < 4 ? 6 : 0); m = v.arms ? {arms: v.arms, on: true} : holds(-84, 0, {open: v.open || 0, on: true}) } return {m, l: run(FETCHES, n - T.onLeft, NO, IN), r: run(PUTS, n - T.onRight, NO, IN), tip}
  }
  wears(n) {
    const {m, l, r, tip} = this.does(n), O = [], j = JSON.stringify, q4 = v => R((v || 0) * 4) / 4, two = m.both && {e: bends(m.chin), w: [31 + 8 * m.open, m.chin + 9 + 2 * m.open]}, one = m.one != null && {e: bends(m.chin), w: [31 + 8 * m.one, m.chin + 9 + 2 * m.one]}, left = l.arm || one || m.left || m.arms || REST, right = r.arm || m.right || m.arms || REST, whose = [[left, -1], [right, 1]]
    const up = a => a.w[1] < a.e[1] - 6 && a.what !== "hang", spec = a => ({elbow: a.e, wrist: a.w, what: a.what, half: a.half || 0}), way = a => ({elbow: a.e, wrist: a.w, way: [a.w[0] - a.e[0], a.w[1] - a.e[1]]}), on = m.on || m.arms && !m.head && !m.behind, head = (dead, t) => ["own6m" + q4(dead) + "," + t, () => blind(middle({down: 0, lid: dead ? 0 : .4, tip: t}), q4(dead))]
    const worn = a => (two || a === one || up(a) ? null : a.what === "under" ? {...spec(a), what: "none"} : spec(a)), P = pieces(upright(0, {armL: worn(left), armR: worn(right), collar: on ? undefined : {}, mid: null, left: l.on ? {tip: -6, lid: .5, x: 3, y: -2} : null, right: r.on ? {tip: 4, lid: 0, x: 3, y: -2, look: two || one || m.right || m.head ? -1 : 0} : null})).map(p => (p[0].startsWith("owncollar") ? ["own6" + p[0], () => hollow(p[1]()), ...p.slice(2)] : p))
    if (n >= T.empty && n < T.on) {          // his hands go back up their sleeves, or come out of them; and his coat falls shut over his legs, or opens
      const v = n < T.neck ? both((n - T.empty) / 13) : 1 - both((n - T.nobody - 2) / 14), shut = R(v * 8) / 8, d = R(v * 15) * 2, q = {...HANG, way: [-1, 15], d}; O.push(["own6fig" + shut, () => figure({breath: 1, shut, sinks: shut}), 0, 0], ...P.slice(1).filter(p => !p[0].includes("whathang"))); for (const f of [true, false]) O.push(["own6gone" + d, () => gone(q), 0, U, f], ["own6cuff", () => cuffed(q), 0, U, f]); return [...this.throne(n), ...O]
    }
    const rolled = (a, d) => { const q = way(a); O.push(["own6lifts" + j(q), () => lifts(q), 0, U, d < 0]) }, palm = (a, d) => { const q = {...spec(a), ...way(a)}; O.push(["own6palm" + j(q), () => arm(q).front, 0, U, d < 0]) }, cuffs = (a, d) => { const q = {...spec(a), ...way(a)}; O.push(["own6hand" + j(q), () => plain(arm(q)), 0, U, d < 0]) }, mine = p => /^ownsleeve/.test(p[0]) && !p[4]
    // What he does behind his back is done behind his back: the arm as well
    if (m.behind) { if (up(right)) rolled(right, 1); O.push(...P.filter(mine)); if (right.what === "under") cuffs(right, 1); if (m.head) O.push([...head(1, 0), m.head[0], U + m.head[1]]); if (right.what === "under") palm(right, 1) }
    O.push(P[0]); for (const [a, d] of two ? [[two, -1], [two, 1]] : whose) if ((two || a === one || up(a)) && !(m.behind && d > 0)) rolled(a, d); O.push(...P.slice(1).filter(p => !(m.behind && mine(p))))
    if (two) O.push([...head(m.dead, m.on ? tip : 0), m.x, U + m.chin - (m.on ? 1 : 0)]); else if (on) O.push([...head(0, tip), 0, U - 85])
    for (const [h, a, d, t, low, lid, k] of [[l, left, -1, -6, 0, .5, "l"], [r, right, 1, 4, .24, 0, "r"]]) {
      if (two || one && d < 0 || m.behind && d > 0) continue; if (up(a) || a.what === "under") cuffs(a, d); if (h.at) O.push(["own6" + k + q4(h.dead), () => blind(side({tip: t, lid: h.dead ? 0 : lid, low}), q4(h.dead)), d * h.at[0], U + h.at[1], d > 0])
      if (d > 0 && (one || m.head)) O.push([...head(1, 0), m.head ? m.head[0] : m.x, U + (m.head ? m.head[1] : m.chin)]); if (a.what === "under") palm(a, d)
    }
    if (two || one) { const a = two || one, q = way(a), x = m.x || 0, open = two ? m.open : m.one; for (const f of two ? [true, false] : [true]) O.push(["own6cuffed" + j(q), () => cuffed(q), x, U, f]); O.push(["own6clasp" + open + (one ? "l" : ""), () => clasp({open, only: one ? -1 : 0}), x, U + m.chin]) } return [...this.throne(n), ...O]
  }
  // The bird
  bird(n, out) {          // out: only what lies in front of the coat, while one foot is out and the other isn't
    const lay = (a, b, k, x, y, flip, {fine = 8, ...more} = {}) => { if (n >= T.dance && n < T.dance + LEAVES || n >= T.folds + ENTERS[0] && n < T.folds + ENTERS[1]) more.feet = feet(n, R(x), R(y)); if (out) more.out = true; k = R(k * fine) / fine; if (a === b || FROM.has(a) !== FROM.has(b)) { a = b; k = 1 } const A = POSE[a], B = POSE[b], n5 = (p, o) => (p.neck?.length < o.neck?.length ? {...p, neck: [p.neck[0], p.neck[0].map((v, i) => (v + p.neck[1][i]) / 2), ...p.neck.slice(1)]} : p), p = {...(k === 1 ? B : mix(n5(A, B), n5(B, A), k)), ...more}; if (more.feet) p.legs = p.legs.map((l, i) => ({...l, ...more.feet[i]})); return [["own6b" + (k === 1 ? b : a + ">" + b + k) + JSON.stringify(more), () => (FROM.has(b) ? wide(p) : more.dark ? dusk(crane(p), {y0: more.dark, y1: more.dark - 13, end: 99, to: -34}) : crane(p)), R(x), R(y), flip]] }
    if (n < T.slides || n >= T.sinks) {          // only its neck. First there's an eye, deep down in the black, that looks one way and then the other; then the tip of the beak stands at the edge of the collar; then it comes up. And back the same way: the eye goes last
      const v = n - T.neck, w = n - T.sinks, inn = n < T.slides, p = POSE.shut, g = R(16 * (inn ? both((v - DEEP) / (T.slides - T.neck - DEEP - 3)) : 1 - both((w + 1) / 13))) / 16, tip = R(4 * (inn ? clamp((v - EYE + 1) / 5) : 1 - clamp((w - 11) / 4))) / 4, eye = inn ? (v < 1 || v === 8 || v === 9 ? 0 : v < 2 ? .3 : v < 4 ? .65 : 1) : w > 19 ? 0 : w > 18 ? .4 : w > 16 ? .7 : 1, x = inn && v < 9 ? 4 : 0, D = 82 * (1 - g), feet = ["own6feet", () => crane({...p, body: [-5, -44], legs: FEET(-30), only: true}), 0, 0]
      if (eye <= 0 && !tip) return [feet]; return [feet, [`own6n${g},${tip},${eye}`, () => dusk(crane({...p, body: [-5, -96 + D], head: lerp(84, 0, both((g - .55) / .45)), neck: p.neck.map(([x, y]) => [x * g, y + D]), only: null}), {only: !tip, y0: -112 - 12 * (1 - tip), eye}), x, 0]]
    }
    if (n < T.lies) { const u = (n - T.slides) / 26; return lay("shut", "free", both((u - .3) / .5), 0, 0, false, u < .95 ? {...(n < T.slides + DUSK && {dark: -108 + 8 * (n - T.slides)}), legs: FEET(R(lerp(-30, -70, both((u - .56) / .34)) / 3) * 3)} : {}) }
    if (n >= T.folds) { let u = n - T.folds, from = "sees", Y = 9; for (const [d, to, x, y, how, flip] of AWAY) { if (u < d) return lay(from, to, to === "shut" ? both((u - 6) / 18) : how ? how((u + 1) / d) : 1, x, how ? lerp(Y, y, how((u + 1) / d)) : y, flip, to === "shut" && u > 2 ? {...(n >= T.sinks - DUSK && {dark: -108 + 8 * (T.sinks - 1 - n)}), legs: FEET(R(lerp(-68, -30, both((u - 2) / 8)) / 3) * 3)} : to === "folds" ? {legs: CLOSER(u), ...(u > 8 && {sq: [.94, .86, .76, .66, .56][u - 9], neck: 2 * (u - 8)})} : to === "stands" && u < 5 ? {sq: [.56, .68, .8, .9, .96][u]} : {}); u -= d; from = to; Y = y } return lay("shut", "shut", 1, 0, 0) }
    if (n >= T.sees) return lay("open", "sees", both((n - T.sees) / 8), 0, 9, false, n - T.sees > 7 ? {eye: 2} : {})
    if (n >= T.round) return lay("open", "sees", .6 * (.5 - .5 * Math.cos((n - T.round) * .17)), 0, 9)
    // The foot it stands on is nailed down: where it is goes along with how it stands, step by step
    let u = n - T.dance, from = "free", X = 0, Y = 0; for (const [d, to, x, y, how, flip, o] of WAY) { if (u < d) { if (o?.from) [from, X] = o.from; const g = (u + 1) / d, fine = d > 19 ? 16 : 8, slow = d > 8 ? (u - u % 2 + 2) / d : g, k = !how || FROM.has(from) !== FROM.has(to) && !AIR.has(to) ? 1 : AIR.has(to) || AIR.has(from) ? how(g) : R(how(slow) * fine) / fine; return lay(from, to, how ? how(slow) : 1, lerp(X, x, k), lerp(Y, y, k), flip, n > CALLS - 6 && n < CALLS + 38 ? {edge: R(ducks(n) * 4) * 1.3} : o?.round ? ROUND(u) : o?.whips ? WHIPS(u) : {fine, ...(o?.sq && {sq: R(16 * lerp(...o.sq, both((u + 1) / (o.over || 8)))) / 16})}) } u -= d; from = to; X = x; Y = y } return lay("open", "open", 1, 0, 9)
  }
  // ---- the clock
  step(n) {
    this.n = n; const a = this.l.air; if (n < T.end - 20) a.next = a.n + 200
    const blow = (i, k, x = 0, y = -60) => { if (n === moment(i)) { a.blows({x: CX + x, y: GY + y, dir: 0, k, long: 9, fast: 13, far: 240}); this.says("wings", .5, x / 60) } }
    blow(4, .6, 14); blow(6, .5, 14); blow(10, 1.35, 16); blow(14, .9, 30, -20); blow(15, .5, 28); blow(19, .5, 14); blow(25, 1.2, 8); blow(28, 1.4, 0, -40); if (n === T.folds) { a.blows({x: CX, y: GY - 60, dir: 0, k: .7, long: 8, fast: 9, far: 240}); this.says("wings", .35, 0) }
    for (const f of FEATHERS) if (n === f.to) this.says("whisper", .22, f.u)
    for (const [at, what, v, side_] of [[T.lifts + 10, "claws", .5, 0], [T.lifts + 29, "tear", .2, 0], [T.left + 5, "set", .4, -.4], [T.left + 13, "claws", .4, -.5], [T.right + 16, "set", .3, -.5], [T.right + 13, "claws", .4, .5], [T.none - 2, "set", .3, .5], [T.empty + 14, "cloth", .3], [T.neck + 2, "breath", .5], [T.slides + 2, "cloth", .9], [T.lies - 6, "laid", .25], [moment(3), "step", .3, .1], [T.dance + 29, "step", .2, 0], [T.folds + 25, "step", .2, -.1], [T.folds + 32, "step", .25, .1], [moment(14) + 1, "step", .4, .15], [moment(29), "step", .5, 0], [T.round + 2, "breath", .6], [T.wears, "cloth", .6], [T.nobody + 10, "claws", .3, 0], [T.on + 20, "claws", .3, 0], [T.sets + 6, "claws", .5, 0]]) if (n === at) this.says(what, v, side_); if (n === moment(14) + 1 || n === moment(29)) this.l.onFeel?.("tap")
    // It throws up its head and opens its beak, and what comes out is silence: the fires and the room are gone as long as it lasts. One feather that comes down is all there is to hear
    if (n === CALLS - 5) this.hum(0, 220); if (n === CALLS + 25) this.hum(1, 600)
  }
  hum(k, over) { if (this.dry) return; hum(this.c.ear, k, over); this.still = k < 1 }
  // ---- what he does himself
  *play() {
    const l = this.l, s = l.s, me = this, wait = function* (n) { while (me.n < n - 1) yield 1 }, a = s.armR, {left: x, mid: m, right: y, armL: A, book: b} = s; s.wicks ||= {}
    // It gets quiet: one after the other they turn to the wall, one flame after the other draws in its head
    for (const [k, at] of DIM) l.run((function* () { yield at; s.wicks[k] = "low" })()); for (const [i, at] of TURNS.entries()) { const o = l.flock[i], most = /aside|cling/.test(ROOSTS[i]) ? 2 : 3; l.run((function* () { yield at; l.stop("bat" + i); Object.assign(o, {push: 0, nod: 0, yawn: 0, ear: 0, wake: 0, shiver: 0}); for (let v = 1; v <= most; v++) { o.turn = v; yield 2 } })()) }
    l.run((function* () { yield 40; for (let k = 9; k >= 0; k--) { l.stop("stone"); for (const j of [0, 1, 2, 3, 4]) s.stone["s" + j] = Math.min(s.stone["s" + j] || 0, k / 10); yield 3 } })())
    yield* wait(T.stops); while (l.busy.leaf) yield 1; l.stop("mid"); l.busy.mid = true; Object.assign(m, {read: 0, down: .5, lid: .4, look: 0}); yield 2; m.down = 0; yield* wait(T.rises)
    yield* quick(brisk(rises(l)), 1.54); yield* wait(T.tucks); const SWINGS_OUT = [[[50, -51], [50, -37], 49, -29], [[52, -53], [57, -39], 56, -31]], HIDES = [[[52, -53], [54, -40], 52, -32], [[51, -52], [45, -39], 40, -33], [[51, -52], [37, -39], 27, -34], [[52, -53], [33, -39], 14, -35]]
    for (const [e, w, u, v] of SWINGS_OUT) { Object.assign(b, {x: u, y: v}); set(a, e, w, "case"); yield 2 } b.none = true; for (const [i, [e, w, u, v]] of HIDES.entries()) { me.tome = {x: u, y: v, lean: -2 - i}; set(a, e, w, "hang"); yield 2 } b.one = false; me.tome = null; for (const [e, w] of [[[54, -51], [51, -31]], [[52, -52], [49, -35]]]) { set(a, e, w, "hang"); yield 2 } set(a, HANG.elbow, HANG.wrist, "hang"); set(A, [52, -52], [51, -34], "hang"); yield 1; set(A, HANG.elbow, HANG.wrist, "hang"); Object.assign(x, {tip: -6, lid: .5, x: 3, y: -2, ear: 0, look: 0}); Object.assign(y, {tip: 4, lid: 0, x: 3, y: -2, ear: 0, look: 0, jaw: 0}); Object.assign(m, {look: 0, down: 0, lid: .4, read: 0, y: 0})
    yield* wait(T.away); Object.assign(s, {away: true, seat: {}, stands: null, up: 0, tails: 0, hunch: 0})
    yield* wait(T.back); Object.assign(s, {away: false, seat: null, up: 24, stands: 0, tails: 0, hunch: 0, lean: 0}); Object.assign(x, {tip: -6, lid: .5, x: 3, y: -2}); Object.assign(y, {tip: 4, lid: 0, x: 3, y: -2}); Object.assign(m, {read: 0, down: 0, lid: .4, look: 0, tip: 0, y: 0}); set(A, HANG.elbow, HANG.wrist, "hang"); set(a, [51, -52], [48, -34], "hang"); yield 2; set(a, [52, -53], [41, -37], "hang"); yield 1
    // The fire in the floor has gone out, and nobody has seen anything. The flames come up again, and the flock turns round
    for (const [k, at] of DIM) l.run((function* () { yield at * 1.5; delete s.wicks[k] })()); for (const [i, at] of TURNS.entries()) { const o = l.flock[i]; l.run((function* () { yield 20 + at; for (let v = o.turn - 1; v >= 0; v--) { o.turn = v; yield 2 } l.run(l.hanging(o), "bat" + i) })()) } l.run((function* () { for (let k = 1; k <= 6; k++) { s.stone.s0 = s.stone.s2 = k / 12; yield 5 } })())
    b.one = true; for (const [i, [e, w, u, v]] of [...HIDES].reverse().entries()) { me.tome = {x: u, y: v, lean: -5 + i}; set(a, e, w, "hang"); yield 2 } me.tome = null; for (const [e, w, u, v] of [...SWINGS_OUT].reverse()) { Object.assign(b, {none: false, one: true, k: 1, lift: null, x: u, y: v, lean: -2}); set(a, e, w, "case"); if (u < 50) set(A, [52, -52], [52, -33], "hang"); yield 2 } Object.assign(b, {x: 43, y: -28}); set(a, [47, -50], [43, -36], "case"); set(A, [55, -51], [56, -29], "hang"); yield 2; b.lean = 0; yield 3; yield* down(l); l.held = false
    yield* quick(E.opens(l), 1.2); yield* wait(T.end - 8); m.look = 0; yield 4; yield* E.resumes(l); yield 2
  }
  // ---- the picture
  paint(n = this.n) {
    const st = this.c.stage, s = this.l.state, lit = n >= FIRST && n < T.nobody; if (!this.dry && lit) st.layers.rock = this.layer; try { this.draws(st, s, n, lit) } finally { if (!this.dry) st.layers.rock = this.was }
  }
  draws(st, s, n, lit) {          // red: and once the floor burns, the feet of the chair don't glow with it like something of flesh. away: while it stands there, the chair behind it steps back into the dark a little, so that its head stands before something quiet
    const {part, sprite, dot, finish} = st, h = ducks(n), away = 1.5 * both((n - T.neck - 8) / 40) * (1 - both((n - T.wears) / 26)), red = away * 2 * both((n - FIRST) / 50) * (1 - both((n - T.folds) / 40)), flames = s.flames, had = ["part", "sprite", "dot", "finish"].map(j => [j, Object.hasOwn(st, j), st[j]]), me = this, mine = n >= T.away && n < T.back; let g = -1, front = false, own = false, wet = false; const later = [], put = (k, make, x, y, flip) => { const p = part.call(st, k, make); p.key = k; st.sprite(p, x, y, {flip}) }
    const last = () => { if (front || !mine) return; front = true; own = true; me.feathers(put, n, true); for (const [k, make, x, y, flip] of me.him(n)) put(k, make, CX + x, GY + y, flip); me.feathers(put, n, false); own = false; for (const a of later) (a[0] >= 0 ? dot : sprite).call(st, ...a) }
    // The wax that runs over a group just now comes in dots right after its picture (drip.js): it waits with it, and ducks with it
    st.dot = function (x, y, m, lift = 0, ...o) { if (!wet || own) return dot.call(this, x, y, m, lift, ...o); const a = [x, y, m, lift - 3.8 * h, ...o]; if (mine && g < 2 && !front) later.push(a); else dot.apply(this, a) }
    st.part = function (key, make, once) { const gone_ = /^hang(aside|cling)/.test(key) ? /turn2/.test(key) : /^hang/.test(key) && /turn3/.test(key), p = gone_ ? part.call(this, "own6" + key, () => deaf(make()), once) : part.call(this, key, make, once); p.key = key; return p }
    st.sprite = function (p, x, y, o) {
      const key = p.key || ""; if (h && !/^own6(b(?!ack)|f(?!ront|ig))/.test(key)) o = {...o, lift: (o?.lift || 0) - (/^(fl(?!y)|spark)/.test(key) ? 2.4 : 3.8) * h}; if (away && /^(chair|hang|column|edge)/.test(key)) o = {...o, lift: (o?.lift || 0) - away - (/^(chair|edge)/.test(key) ? red : 0)}; if (own) return sprite.call(this, p, x, y, o); wet = key.startsWith("wax"); if (key === "feet") return
      if (me.tome && key.startsWith("figure")) { const t = me.tome; sprite.call(this, part.call(this, "own6tome" + t.lean, () => carried({k: 1, lean: t.lean})), CX + t.x, GY + t.y - (s.up || 0)) }
      if (key.startsWith("wax")) { g = Math.floor(key.split(",")[2] / 7); if (g > 5 && g < 8) last() }
      if (mine && g >= 0 && g < 2 && !front && /^(wax|fl(?!y)|spark)/.test(key)) return later.push([p, x, y, o]); if (n >= LAST.to && key.startsWith("vee")) return marked(this, sprite, s, p, x, y, o); sprite.call(this, p, x, y, o)
    }
    st.finish = f => { wet = false; last(); own = true; me.lands(put, n); own = false; f = me.below(f, n); const up = 1 + (.55 - .4 * both((n - FIRST) / (T.round - FIRST)) * (1 - both((n - T.folds) / 40))) * both((n - 8) / 40) * (1 - both((n - T.back - 6) / 40)); f = {...f, lamps: f.lamps.map(p => (p.own ? p : {...p, k: p.k * up * (1 - .82 * h)}))}; f.pale *= 1 - .62 * h; f = me.under(f, n); finish.call(st, lit ? me.light(f, n) : f) }
    if (h && flames) s.flames = flames.map(g => g.map(f => ({...f, high: Math.max(LEAST, R(lerp(f.high, LEAST, h))), torn: 0, lick: 0}))); try { draw(st, s) } finally { s.flames = flames; for (const [j, was, v] of had) if (was) st[j] = v; else delete st[j] }
  }
  // In the air, and as it burns away where it touched the ground. What comes down behind the coat is behind it all the way
  feathers(put, n, back) { for (const f of FEATHERS) { if (n < f.n || n > f.to + 9 || f.v < 0 !== back) continue; if (n < f.to) { const p = floats(f, n); put("own6f" + p.a + "," + f.d, () => plume({a: p.a, bow: f.d}), R(p.x), R(p.y)); continue } const u = n - f.to, hot = u < 3 ? 0 : u < 6 ? 1 : 2; put("own6fl" + hot + f.d, () => plume({a: 10 * f.d, bow: f.d, flat: true, hot}), R(S.x + f.u * S.rx), R(S.y + f.v * S.ry)) } }
  lands(put, n) { const f = LAST; if (n < f.n || n >= f.to) return; const u = f.to - n, all = f.to - f.n, k = Math.min(1, u / 12), a = f.a + R(40 * Math.cos(u * .12) * k / 14) * 14, x = f.x + (17 * Math.sin(u * .12) + 14) * k, y = lerp(f.y, -14, u / all) - 3 * Math.abs(Math.sin(u * .12)) * k; put("own6g" + a, () => lost({a: a - f.a}), R(x), R(y)) }
  // Where he sat in the way before, the small candles in front now reach further in: it has its light from below, on its legs, its belly and the tips of its wings
  below(f, n) { const k = both((n - T.slides) / 24) * (1 - both((n - T.wears) / 26)); return k > 0 ? {...f, lamps: [{x: CX, y: GY + 10, z: 46, r: 74, k: .62 * k * (1 - .9 * ducks(n)) * (1 - .45 * both((n - FIRST - 40) / (FULL - FIRST)) * (1 - both((n - T.folds) / 40))), own: 0}, ...f.lamps].slice(0, 24)} : f }
  // The head that's lifted off gets the candles from below, where otherwise his chest is
  under(f, n) { const m = n < T.right || n > T.on - 2 && n < T.sets ? this.does(n).m : {}, k = m.both && !m.on ? R(6 * clamp((-80 - m.chin) / 22)) / 6 : 0; return k ? {...f, lamps: [{x: CX + m.x, y: GY + U + m.chin + 3, z: 14, r: 27, k: .5 * k, own: 0}, ...f.lamps]} : f }
  // The fire in the grooves, how far it has got, and what it gives to the cave
  light(f, n) {
    const far = n < T.folds - 4 ? clamp((n - FIRST) / (FULL - FIRST)) : 1 - both((n - T.folds + 4) / (T.wears - T.folds)), heat = n < T.folds ? .84 + .08 * Math.sin(n * .21) + .3 * both((n - T.round) / 40) : .9 * (1 - both((n - T.wears + 16) / 16)), low = 1 - .8 * ducks(n); if (far <= 0 || heat <= 0) return f; const lamps = [...f.lamps]
    for (const [u, v] of [[-.72, .35], [.72, .35], [0, .85], [-.62, -.5], [.62, -.5]]) { const k = clamp((n - reaches(u, v)) / 26) * (n < T.folds ? 1 : far * heat); if (k > .02) lamps.push({x: S.x + u * S.rx, y: S.y + v * S.ry - 2, z: 26, r: 36, k: .4 * k * low * (.95 + .05 * Math.sin(n * .3 + 5 * u)), own: 1}) }
    return {...f, lamps: lamps.slice(0, 24), ring: [far * .99, heat * low, 0]}
  }
  // What's left of it lies in his book from now on
  leaves() { this.frees(); return {paint: (st, s) => { const {part, sprite} = st, had = ["part", "sprite"].map(j => [j, Object.hasOwn(st, j), st[j]]); st.part = function (key, ...a) { const p = part.call(this, key, ...a); p.key = key; return p }; st.sprite = function (p, x, y, o) { if ((p.key || "").startsWith("vee")) return marked(this, sprite, s, p, x, y, o); sprite.call(this, p, x, y, o) }; try { draw(st, s) } finally { for (const [j, was, v] of had) if (was) st[j] = v; else delete st[j] } }, drops() {}} }
  drops() { const l = this.l; if (this.still) this.hum(1, 300); if (l) { l.air.next = Math.min(l.air.next, l.air.n + 150); if (l.s.wicks) for (const [k] of DIM) delete l.s.wicks[k] } this.frees() }
  frees() { const st = this.c.stage; if (this.gl && st && this.layer) st.g.deleteTexture(this.layer); this.layer = null }
}
// The page it fell on. When he turns one, that lies on top of it, and only the end looks out at the side
let page = null
const marked = (st, sprite, s, p, x, y, o) => { const b = s.book; page ??= b.n; const lies = () => sprite.call(st, st.part("own6g" + LAST.a, () => lost({})), x + LAST.x - CX + 9, y + LAST.y - GY + 49), on = b.n === page && !(b.turning > .55); if (!on) lies(); sprite.call(st, p, x, y, o); if (on) lies() }
export default {Below}
