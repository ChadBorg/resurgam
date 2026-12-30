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
import {HANG, pieces, upright} from "./him.js"
import {laid, FOLDED, blind, clasp, crane, cuffed, dusk, fades, gone, hollow, jointed, lifts, lost, opens, plain, plume, robe, shoulder, shy, wide, wine} from "./06-a.js"
import {FREE, HEM, WRIST, bleeds, drop, grabs, high, howls, joins, neck, puddle, soaks, surge, tassel, tugs, wets, within} from "./06-b.js"
import {brisk, down, hum, quick} from "./ways.js"
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, R = Math.round, both = k => (k = clamp(k), k * k * (3 - 2 * k)), out = k => 1 - (1 - clamp(k)) ** 2, into = k => clamp(k) ** 2, U = -24
const mix = (a, b, k) => (typeof a === "number" ? lerp(a, b, k) : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a && typeof a === "object" ? Object.fromEntries(Object.keys(a).map(j => [j, mix(a[j], b[j] ?? a[j], k)])) : a)
// A row of [how long, what] one after the other: how long it is, and what's there at a moment of it
const long = list => list.reduce((a, [n]) => a + n, 0), at = (list, n) => { for (const [d, v] of list) { if (n < d) return v; n -= d } return list.at(-1)[1] }, back = (list, k = 1) => [...list].reverse().map(([n, v]) => [Math.max(1, R(n * k)), v])
const gapes = limp => R(10 * (.5 + .5 * limp)) / 10          // how far his coat falls open once there's nobody in it
// ---- his hands and his heads. {e, w, what}: elbow, wrist and hand; the heads stand where they are measured from his neck
const hand = (e, w, what = "hang") => ({e, w, what}), REST = hand(HANG.elbow, HANG.wrist), bent = (w, what = "swing") => hand(jointed(w).e.map(R), w, what), SWINGS = bent([58, -47]), COMES = bent([62, -56]), RISES = bent([58, -92])          // the last one: on its way up over a head
// The one in the middle with both hands. chin: how high; open: his hands are still that far away from it; dead: how far its eyes have gone out; on: it's still on his neck
const holds = (chin, dead = 0, o = {}) => ({both: true, chin, dead, open: 0, x: 0, ...o})
// He takes hold as one does who knows what he's going to do: one hand over the skull, the other under the jaw. grip: how the two are turned against the head. out: how far its eyes have gone out. only: it hangs from the one over the skull
const TWO = -56, LIFTS = [[2, {arms: SWINGS}], [2, {arms: COMES}], [1, {left: bent([36, -62]), right: RISES, on: true}], [2, holds(-84, 0, {open: 1, on: true, grip: TWO})], [2, holds(-84, 0, {open: .5, on: true, grip: TWO})], [3, holds(-84, 0, {on: true, grip: TWO, look: -1})],
  // it throws itself to and fro, then he turns it, and there's a crack, and nothing moves
  [2, holds(-85, 0, {cry: .4, turn: 9, grip: TWO, look: 1, ear: 1})], [2, holds(-85, 0, {cry: .8, turn: -8, grip: TWO, look: 1, ear: 1})], [2, holds(-86, 0, {cry: 1, turn: 10, grip: TWO, look: 1, ear: 1})], [2, holds(-85, 0, {cry: .7, turn: -8, grip: TWO, look: 1, ear: 1})], [1, holds(-85, 0, {cry: .5, turn: -30, grip: -34, look: 1, ear: 1})], [1, holds(-86, 0, {cry: .2, turn: -62, grip: -6, ear: 1})], [10, holds(-86, 0, {cry: .2, turn: -68, ear: 1})],
  // and now he pulls. What's broken stays broken: it comes up as it lies in his hands, and one looks at where it tears
  [2, holds(-90, 0, {cry: .2, turn: -66, x: -1, ear: 1, torn: {open: 0}})], [2, holds(-98, 0, {cry: .15, turn: -62, x: -3, ear: 1, torn: {open: .15}})], [3, holds(-106, 0, {cry: .2, turn: -66, x: -3, ear: 1, out: [.25, 0], torn: {open: .4}})], [3, holds(-109, 0, {cry: .1, turn: -60, x: -6, ear: 1, out: [.5, 0], torn: {open: .65, gone: 0}})], [3, holds(-112, 0, {cry: .2, turn: -65, x: -6, ear: 1, out: [.75, 0], torn: {open: .85, gone: 1}})], [3, holds(-114, 0, {cry: .1, turn: -60, x: -7, ear: 1, out: [1, .25], torn: {open: 1, gone: 2}})], [3, holds(-115, 0, {cry: .2, turn: -63, x: -5, ear: 1, out: [1, .5], torn: {open: 1, gone: 3}})],
  // off. The hand under it lets go, and it hangs from the other one
  [2, holds(-115, 0, {cry: .8, turn: -66, x: -5, ear: 1, out: [1, .5], rags: .2, stump: 11})], [2, holds(-114, 0, {cry: .6, turn: -54, x: -7, ear: 1, out: [1, .75], rags: .4, only: 1, left: COMES, stump: 7})], [2, holds(-112, 1, {cry: .4, turn: -42, x: -4, ear: 1, rags: .6, only: 1, left: SWINGS, sway: 1, stump: 3})], [8, holds(-111, 1, {cry: .3, turn: -46, x: -4, ear: 1, rags: 1, only: 1})]]
// He brings it down before him and round behind his back, always by the skull
const HANGS = {cry: .3, ear: 1, rags: 1, only: 1}, LOWERS = [[2, holds(-108, 1, {...HANGS, turn: -45, grip: -4, x: 1, sway: -1})], [1, holds(-102, 1, {...HANGS, turn: -43, grip: -12, x: 8, sway: -1})], [1, holds(-93, 1, {...HANGS, turn: -41, grip: -22, x: 15, sway: -1})], [1, holds(-82, 1, {...HANGS, turn: -38, grip: -34, x: 22})], [1, holds(-72, 1, {...HANGS, turn: -35, grip: -46, x: 28})], [1, holds(-63, 1, {...HANGS, turn: -31, grip: -56, x: 34, sway: 1})], [2, holds(-56, 1, {...HANGS, turn: -28, grip: -64, x: 38, sway: 1})]]
const LAYS = [[2, holds(-48, 1, {...HANGS, turn: -24, grip: -72, x: 41, behind: true})], [2, holds(-29, 1, {...HANGS, turn: -16, grip: -84, x: 37, behind: true})], [2, {right: bent([24, -44], "none"), head: [24, -34], behind: true}], [2, {right: bent([20, -42], "none"), head: [11, -26], behind: true}], [2, {right: bent([26, -40], "none"), behind: true}], [1, {right: bent([44, -36], "hang")}]]
// And the way back: he sets it down where it was, and it wakes with a gasp, as one does who has dreamt that he was falling
const WAKES = [[2, holds(-110, 1, {...HANGS, turn: -30, x: 5})], [1, holds(-103, 1, {cry: .2, grip: TWO, turn: -18, x: 3, rags: 1})], [1, holds(-96, 1, {cry: .2, grip: TWO, turn: -8, x: 1, rags: 1})], [1, holds(-90, 1, {cry: .2, grip: TWO, rags: .6})], [3, holds(-84, 1, {cry: .1, grip: TWO})], [1, holds(-85, .5, {cry: .2, grip: TWO})], [2, holds(-87, 0, {cry: .8, turn: -5, grip: TWO, look: 1})], [2, holds(-86, 0, {cry: .6, turn: 3, grip: TWO, look: 1})], [2, holds(-85, 0, {cry: .3, grip: TWO})], [2, holds(-84, 0, {on: true, grip: TWO})], [1, holds(-84, 0, {open: .5, on: true, grip: TWO})], [1, holds(-84, 0, {open: 1, on: true, grip: TWO})], [1, {left: bent([36, -62]), right: RISES, on: true}], [1, {arms: SWINGS}]]
// One at the side has the hand on it from above, the wrist higher than its crown, the claws in its mane: as Hercules has the three-headed dog. X, Y: where the head is, outwards from the middle. Measured on the left one, and the other way round for the other
const has = (X, Y, tip = 0, open = 0) => { const deg = R(tip * .8), a = deg * Math.PI / 180, c = Math.cos(a), z = Math.sin(a), [u, v] = [WRIST[0], WRIST[1] - 4 * open - 4 * Math.min(1, open) - high(deg)], w = [R(X - (u * c - v * z)), R(Y + u * z + v * c)]; return {e: jointed(w).e.map(R), w, what: "over", at: [X, Y], deg, open} }
// As far as his arm reaches, and not one dot further: what it holds comes nearer instead
const reach = (X, Y, tip) => { for (let i = 0; i < 40; i++) { const {w} = has(X, Y, tip), {s, far} = jointed(w); if (far <= 54) break; const l = Math.hypot(w[0] - s[0], w[1] - s[1]); X -= (w[0] - s[0]) / l; Y -= (w[1] - s[1]) / l } return [R(X), R(Y)] }
// While it's still on its neck, x and y: how far it leans away from where it sits
const sits = (x, y, pose, open = 0) => ({arm: has(18 + x, -92 + y - (pose.lid < 0 ? 4 : 0), (pose.tip || 0) - 22 * open, open), on: true, pose: {x, y, ...pose, ...(open < .5 && {ear: 2})}}), pulls = (X, Y, tip, o = {}, more = {}) => ({arm: has(...reach(X, Y, tip), tip), at: reach(X, Y, tip), tip, ear: 1, free: true, ...o, ...more})
// ---- the two others see it, and they know that they're next. turn: 0 outwards as always, 1 it has its face to us on the way round, 2 it looks in. X, Y as above
const looks = (X, Y, tip = 0, o = {}) => ({at: [X, Y], tip, turn: 2, lid: -.4, ear: 2, back: true, ...o}), turns = (X, Y, o = {}) => ({at: [X, Y], tip: 0, turn: 1, lid: 0, ear: 1, back: true, ...o}), flees = (X, Y, tip, o = {}) => ({at: [X, Y], tip, lid: -.4, ear: 2, jaw: .16, back: true, torn: {open: 0}, ...o}), shiver = (n, f) => Array.from({length: n}, (_, i) => [2, f(i % 2)])
// Down to the arm of the chair: the hand has it by the neck. high: how far it still is from there
const G = {jaw: .3, dead: 1, rags: 1, lid: .4}, DOWN = [[2, pulls(46, -92, -22, G)], [1, pulls(49, -85, -20, G)], [1, pulls(51, -77, -17, G)], [1, pulls(51, -68, -12, G)], [1, pulls(50, -60, -7, G)], [1, pulls(47, -53, -3, G)], [1, {arm: has(45, -51, 0, .7), high: 2, out: 1}], [1, {arm: bent([60, -60]), high: 0}], [1, {arm: SWINGS, high: 0}]]
// The last one is turned round on the way: it's laid down with its face to the chair, and what one sees of it beside the coat is what it was torn off with
const ROUND = [...DOWN.slice(0, 5), [1, {arm: has(45, -56, 0), ...turns(44, -54, {dead: 1, lid: 0, back: false})}], ...DOWN.slice(6)]
// Past its muzzle, from outside: a hand on its way from down there to above its crown
const PASSES = has(47, -84, -40, 1)
// Calmly, as on the way back
const TAKES = [[2, {arm: SWINGS, on: true}], [1, {arm: COMES, on: true}], [1, {arm: PASSES, on: true}], [2, sits(3, -2, {tip: 4}, 1)], [2, sits(3, -2, {tip: 4}, .4)], [2, sits(3, -2, {tip: 4})], [2, pulls(23, -97, -10, {dead: .25})], [2, pulls(31, -101, -16, {dead: .5})], [2, pulls(38, -104, -20, {dead: .75, rags: 1})], [2, pulls(43, -100, -22, {dead: 1, rags: 1})], ...DOWN]
const HEARS = [[9, {on: true, pose: {ear: .8, lid: 0}}], [2, turns(24, -93)]]
const LEFTSEES = [...HEARS, [8, looks(44, -93, 6)], [2, looks(47, -92, 2)], [1, looks(52, -90, -4)], [10, looks(51, -91, -2)], [2, looks(49, -95, 6)], [2, turns(46, -98, {lid: -.2})], [2, flees(46, -102, 10)], ...shiver(7, i => flees(54 - i, -106 + i, 20 - 3 * i)), [3, flees(48, -100, 10)], [2, turns(40, -95, {lid: -.2})], [40, looks(40, -92, 4)]]
const RIGHTSEES = [...HEARS, [8, looks(44, -93, 6)], [2, looks(47, -92, 2)], [1, looks(52, -90, -4)], [10, looks(51, -91, -2)], [4, looks(48, -92, 8)], [6, looks(47, -92, 16)], ...shiver(5, i => looks(48 + i, -91, 24)), [8, looks(50, -90, 20)], [2, turns(38, -88)], [8, {on: true, pose: {x: 18, y: 8, tip: 14, ear: 1, lid: .5}}], [2, turns(34, -91)], [60, looks(36, -92, 0)]]
// The one on his left has seen it. It snaps at the hand and has it by the cuff, and doesn't let go. It hangs on to it with everything it has, and that's no use: the hand closes over its skull with the cloth still between its teeth
const bites = (X, Y, tip, arm, jaw, o = {}) => ({arm, at: [X, Y], tip, lid: 0, ear: 2, jaw, torn: {open: 0}, cloth: true, ...o}), rips = (X, Y, tip, jaw, torn, o = {}) => pulls(X, Y, tip, {jaw, torn: {wide: 1, ...torn}, cloth: true, ...o})
const BITES = [[2, {arm: SWINGS, ...turns(34, -94)}], [1, {arm: COMES, on: true, pose: {tip: 6, lid: 0, ear: 1.6, jaw: .3, x: 6}}], [1, {arm: RISES, on: true, pose: {tip: 14, lid: 0, ear: 2, jaw: .8, x: 9}}], [1, flees(32, -95, 16, {arm: has(43, -80, -44, 1), jaw: 1})], [2, bites(50, -97, 4, PASSES, .5)],
  // it shakes its head as a dog does that has hold of something, and the arm waits
  ...[[52, -98, 14], [50, -95, -8], [53, -98, 12], [50, -94, -10], [52, -97, 10]].map(([X, Y, tip], i) => [2, bites(X, Y, tip, has(49 - i % 2, -84, -42 + 3 * (i % 2), 1), .34)]), [2, bites(51, -95, 2, has(49, -84, -42, 1), .3)],
  [2, bites(46, -95, -2, has(45, -94, -16, .9), .3)], [2, bites(42, -95, -4, has(41, -94, -4, .5), .3)], [3, bites(40, -93, -6, has(40, -93, -6), .3)],
  [2, rips(43, -98, -10, .34, {open: .15})], [3, rips(46, -103, -8, .3, {open: .4})], [3, rips(49, -106, -13, .34, {open: .65})], [4, rips(51, -108, -9, .3, {open: .85, gone: 1})], [3, rips(53, -109, -14, .34, {open: 1, gone: 2}, {dead: .25})], [3, rips(54, -110, -11, .3, {open: 1, gone: 3}, {dead: .25})],
  [2, pulls(56, -110, -18, {jaw: .5, dead: .5, rags: .2, stump: 1})], [2, pulls(56, -109, -21, {jaw: .5, dead: .75, rags: .5, stump: 2})], [7, pulls(55, -107, -20, {jaw: .4, dead: 1, rags: .9})], [1, pulls(52, -101, -21, G)], ...DOWN.slice(1)]
// And the last one has seen both. It doesn't fight any more: it looks up at the hand, trembles, and shuts its eyes. Then it waits
const WAITS = {lid: 1, ear: 2, jaw: 0}, GIVES = [[2, {arm: SWINGS, ...turns(32, -92)}], [1, {arm: COMES, on: true, pose: {tip: 4, lid: -.4, ear: 2, x: 2}}], [1, {arm: RISES, on: true, pose: {tip: 12, lid: -.4, ear: 2, x: 1}}], [1, {arm: PASSES, on: true, pose: {tip: 20, lid: -.4, ear: 2, x: 0}}],
  ...shiver(6, i => ({arm: has(25, -92, -24, 1.2), on: true, pose: {tip: 26 + 2 * i, lid: -.4, ear: 2, jaw: .1, x: -i}})), [3, {arm: has(25, -92, -24, 1.2), on: true, pose: {tip: 14, lid: .5, ear: 2, x: 0}}], ...shiver(3, i => ({arm: has(24, -92, 6 * i - 22, 1.1 - .15 * i), on: true, pose: {...WAITS, tip: -4 - 2 * i, x: -i, y: 2}})),
  [3, {arm: has(20, -94, -4, .6), on: true, pose: {...WAITS, tip: -8, y: 3}}], ...shiver(4, i => ({...sits(1, 3, {...WAITS, tip: -10 + 2 * i}), pose: {...WAITS, tip: -10 + 2 * i, x: 1, y: 3}})),
  [2, pulls(26, -98, -12, {jaw: 0, lid: 1, torn: {open: .2}})], [2, pulls(34, -103, -15, {jaw: .1, lid: 1, torn: {open: .6, gone: 1}})], [3, pulls(41, -106, -18, {jaw: .1, lid: 1, torn: {open: 1, gone: 3}})], [2, pulls(45, -106, -22, {jaw: .2, lid: 1, dead: 1, rags: .4, stump: 1})], [4, pulls(46, -102, -24, {jaw: .3, lid: 1, dead: 1, rags: .8})], ...ROUND]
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
const WAY = [[5, "free", 0, 0], [6, "steps", -3, 1, both], [6, "strides", -3, 4, both], [14, "stands", 13, 9, both], [26, "cloak", 13, 9, both], [5, "cloak", 13, 9], [20, "bow", 12, 10, both], [8, "bow", 12, 10], [11, "crouch", 16, 10, both], [2, "crouch", 16, 10], [5, "leap", 15, 4, out], [6, "beats", 12, 1, both], [5, "leap", 9, 3, both], [4, "crouch", 8, 9, into], [4, "crouch", 8, 12, out], [12, "turn", -4, 10, both], [2, "turn", -4, 10], [12, "calls", 4, 10, both], [8, "calls", 4, 10], [10, "crouch", 1, 10, both], [3, "crouch", 1, 10], [5, "leap", -3, 4, out, false, {sq: [1, .56], over: 5}], [6, "flies", 0, 6, out, false, {whips: true}], [5, "downs", 0, 6, both], [4, "sinks", 0, 9, into], [10, "open", 0, 9, both]]
// In the air its wings throw it round, and the head whips after them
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
const DROPS = [0, 13, 23, 36, 45, 58], AIR = new Set(["leap", "beats", "flies", "downs"]), HELD = 34, SEES = 25, AWAY = [[14, "folds", 0, 9, both], [8, "stands", 0, 8], [8, "free", 0, 0, both], [12, "picks", 0, 0, both], [4, "picks", 0, 0], [26, "shut", 0, 0]]
// How long there's only an eye down there, and the beak that comes to the edge after it
const EYE = 15, DEEP = EYE + 6
const DANCE = long(WAY), GOES = LIFTS.concat(LOWERS), OFF = GOES.concat(LAYS), T = {hush: 0, stops: 20, rises: 27, tucks: 0}
T.tucks = T.rises + 112; T.away = T.tucks + 19; T.lifts = T.away + 2; T.left = T.lifts + long(OFF) - 5; T.right = T.left + long(BITES) - 8; T.none = T.right + long(GIVES); T.empty = T.none + 19; T.neck = T.empty + 62; T.slides = T.neck + DEEP + 25; T.lies = T.slides + 30; T.dance = T.lies; T.round = T.dance + DANCE; T.sees = T.round + HELD; T.folds = T.sees + SEES; T.picks = T.folds + 30; T.wears = T.picks + 16; T.sinks = T.wears + 26; T.nobody = T.sinks + 21; T.hands = T.nobody + 6
const ON = [...back(LAYS, .5), ...back(LOWERS, .6), ...WAKES], LIFTED = back(TAKES, .7), FETCHES = [[2, LIFTED[0][1]], ...LIFTED.slice(1)], PUTS = back([...TAKES.slice(0, -DOWN.length), ...ROUND], .7), lets = list => long(list.filter(([, v]) => v.high != null)), SETS = [[2, {arms: SWINGS}], [2, {arms: COMES}], [2, {open: 1, tip: 6}], [3, {tip: 6}], [2, {tip: 3}], [3, {tip: 0}], [1, {open: .35, tip: 0}], [1, {open: .7, tip: 0}], [2, {open: 1.2, tip: 0}], [2, {arms: COMES}], [2, {arms: SWINGS}]]
T.on = T.hands + 7; T.onLeft = T.on + long(ON) - 1; T.onRight = T.onLeft + 11; T.sets = T.onRight + long(PUTS) - 2; T.back = T.sets + long(SETS) + 1; T.end = T.back + 14 + 50 + 38 + 12
// What one hears while they come off, each where it happens in its row. First it breaks, and the fires hold their breath with everybody else; then it's cloth and wet, no louder than it has to be. The last one makes no sound at all until it's off
const from = (list, i) => long(list.slice(0, i)), first = (list, f) => from(list, list.findIndex(([, v]) => f(v))), torn = list => list.findIndex(([, v]) => v.torn), BREAKS = T.lifts + first(LIFTS, v => v.turn < -60), GROUND = list => first(list, v => v.high === 0)
// When each of them is off
const OFFS = [T.lifts + first(LIFTS, v => v.stump), T.left + first(BITES, v => v.stump), T.right + first(GIVES, v => v.stump)]
const PULLED = [[T.lifts + first(LIFTS, v => v.both && !v.open), "claws", .5, 0], [T.lifts + first(LIFTS, v => v.cry > .7), "cloth", .5, 0], [T.lifts + first(LIFTS, v => v.cry === 1), "claws", .35, 0], [BREAKS, "crack", .9, 0], [T.lifts + from(LIFTS, torn(LIFTS) + 1), "rips", .28, 0], [T.lifts + first(LIFTS, v => v.torn?.gone === 1), "split", .4, 0], [T.lifts + first(LIFTS, v => v.torn?.gone === 2), "split", .5, .1], [T.lifts + first(LIFTS, v => v.torn?.gone === 3), "split", .6, 0], [T.lifts + first(LIFTS, v => v.stump), "rips", .5, 0],
  [T.left + first(BITES, v => v.cloth), "tap", .8, -.4], [T.left + first(BITES, v => v.cloth) + 3, "cloth", .5, -.4], [T.left + first(BITES, v => v.cloth && v.arm.open === 0), "claws", .45, -.4], [T.left + from(BITES, BITES.findIndex(([, v]) => v.torn?.open === .4)), "rips", .3, -.35], [T.left + first(BITES, v => v.torn?.gone === 1), "split", .4, -.35], [T.left + first(BITES, v => v.torn?.gone === 2), "split", .5, -.35], [T.left + first(BITES, v => v.torn?.gone === 3), "split", .5, -.35], [T.left + first(BITES, v => v.rags), "rips", .4, -.4], [T.left + GROUND(BITES), "laid", .3, -.5],
  [T.right + first(GIVES, v => v.arm.open === 0), "claws", .25, .4], [T.right + first(GIVES, v => v.rags), "rips", .4, .4], [T.right + GROUND(GIVES), "laid", .3, .5], ...DROPS.slice(0, 5).map(d => [T.lifts + 158 + d + 14, "drop", .3, -.1])]
export const TIMES = T
// Where the neck goes in: at the collar, and behind the jaw. It has been turned round, so its neck comes out beside its mouth, not under it: under an open mouth it would be its tongue
const roots = m => { const a = (m.turn || 0) * .25 * Math.PI / 180, c = Math.cos(a), z = Math.sin(a), at = (x, y) => [m.x + x * c - y * z, m.chin + x * z + y * c]; return {a: [-11.6, -84], b: [11.6, -84], c: at(24, -9), d: at(-3, -5)} }
// The hand under the jaw: as long as the head is upright it reaches further in, to hook its claws in; when he pulls it goes back under the skull, so that one sees where it tears
// touch: where the head lies on it, measured from the chin; deg: how it's turned. From under the chin it goes along the cheek that's below, and in the end it's under the skull
const PALM = m => { const t = clamp(-(m.turn || 0) / 66), up = m.torn ? clamp((-m.chin - 88) / 16) : 0, [x, y] = mix(mix([-4, 2], [-22, 12], t), [-34, 9], up), deg = R(mix(mix(-108, -100, t), -122, up)), a = deg * Math.PI / 180, c = Math.cos(a), z = Math.sin(a), o = [R(x - (-21 * c + 10 * z) - 9 * (m.open || 0)), R(y - (-21 * z - 10 * c) + 6 * (m.open || 0))]; return {o, deg, w: [R(o[0] - 31 * c + 33 * z), R(o[1] - 31 * z - 33 * c)]} }
// Where the tassel hangs from: the middle of its neck, wherever that is now
const hung = m => { const {c, d} = roots(m); return [R((c[0] + d[0]) / 2), R((c[1] + d[1]) / 2)] }
// ---- the feathers: when it comes off and where, where it touches the slab (in halves of the slab, from its middle), and when
const S = {x: CX, y: GY - 3, rx: 95 * .93, ry: 23 * .93}, moment = i => T.dance + long(WAY.slice(0, i)), CALLS = T.dance + long(WAY.slice(0, WAY.findIndex(w => w[1] === "calls")))
const FEATHERS = [[moment(4) + 24, -34, -120, -.62, .42], [moment(6) + 12, -46, -150, .34, .88], [moment(10) + 3, 74, -140, .78, .3], [moment(12), -50, -160, -.88, .24], [moment(15) + 6, -40, -120, -.36, .86], [moment(16) + 2, 78, -122, .9, -.2], [moment(21) + 3, -60, -150, -.5, -.6], [moment(24), 90, -132, .6, -.52], [moment(24) + 1, -92, -130, -.74, .56]].map(([n, x, y, u, v], i) => ({n, x, y, u, v, to: n + 50 + i * 7 % 11, sway: 11 + i * 5 % 7, pace: .125 + .01 * (i % 3), d: i % 2 ? 1 : -1}))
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
const innards = n => (n < OFFS[0] + 4 || n >= T.wears ? 0 : R(5 * both((n - OFFS[0] - 4) / 24)) / 5)          // how wet the inside of the collar is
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
  him(n) { return n < T.slides + 6 && n > T.lifts + 48 ? [...this.blood(n), ...this.himself(n)] : this.himself(n) }
  himself(n) {
    const [near, far] = outside(n); if (near && far) return [...this.throne(n), ...this.heap(1, 0, 1, null, tips(n), n), ...this.bird(n)]
    if (n >= T.dance && n < T.folds + ENTERS[1]) return [...this.throne(n), ...this.heap(1, 0, 1, this.bird(n), tips(n), n), ...(near ? this.bird(n, true) : [])]
    if (n < T.empty + 14 || n >= T.nobody + 2) return this.wears(n)
    let k = 0, limp = 1, shut = 1; if (n < T.neck) limp = both((n - T.empty - 14) / 8)
    if (n >= T.slides) { const u = clamp((n - T.slides) / (T.lies - T.slides - 4)); k = Math.min(1, u < .5 ? 1.7 * u * u : u < .86 ? .425 + 1.7 * (u - .5) : 1); shut = 1 - both((u - .46) / .3) }
    if (n >= T.picks - 8) { k = 1; shut = 0 } if (n >= T.wears) { const u = (n - T.wears) / 26; k = 1 - both(u); shut = both((u - .3) / .3) } if (n >= T.nobody - 6) limp = 1 - both((n - T.nobody + 6) / 8)
    const low = k < .17 ? R(k * 48) / 48 : R(k * 24) / 24; return [...this.throne(n), ...this.heap(low, R(shut * 8) / 8, R(limp * 5) / 5, this.bird(n), tips(n), n), ...(low ? [] : this.blood(n, true, gapes(limp)).filter(p => /^own6surge.*false/.test(p[0])))]          // what ran down the edges lies inside now
  }
  heap(k, shut, limp, inside, tip = 0, n = this.n) {
    const o = {k, shut, limp, gape: gapes(limp), tip}, low = clamp((k - .5) * 2), wet = n < T.slides || n >= T.wears ? 0 : R(6 * (1 - both((n - T.lies - 20) / (T.round - T.lies - 40)))) / 6, q = {k: wet, inn: k < .5 ? innards(n) : 0, cx: R(17 * tip * clamp((k - .4) * 2)), deep: R(mix(40, 13, both((k - .3) / .7)))}, j = JSON.stringify([o, wet && q, q.inn])
    return [["own6back" + j, () => within(soaks(wine(robe(o), low), q), {k: q.inn, top: -127, half: 24}), 0, 0], ...(inside || []), ["own6front" + j, () => soaks(wine(robe({...o, front: true}), low), q), 0, 0]]
  }
  // The three on the throne. They're only things now, and while somebody else dances they step back: edge and teeth go down. The one on the left goes on sinking for a while once he has let go of it, until its snout hangs over the edge
  throne(n) {
    const O = [], m = n >= T.left + 2 && n < T.on + 2, l = n >= T.left + long(BITES) - lets(TAKES) && n < T.onLeft + lets(FETCHES), r = n >= T.right + long(GIVES) - lets(TAKES) && n < T.onRight + lets(PUTS), [x, y] = THRONE.mid, [a, b] = THRONE.side, h = this.does(n)
    const far = R(4 * both(clamp((n - T.slides) / 12)) * (1 - both(clamp((n - T.sinks) / 10)))) / 4; if (m) O.push(["own6m1,0" + (far ? "," + far : ""), () => fades(blind(middle({down: 0, lid: 0})), far, 120), x, y]); const sunk = R(3 * both((n - T.left - long(BITES)) / 10) * (1 - both((n - T.onLeft + 1) / 5))), tip = -14 - 4 * sunk; const off = 1.6 * far; if (l) O.push(["own6laidl" + tip + "," + off + (h.l.high ? "air" : ""), () => fades(laid({air: !!h.l.high, tip: -10 - 14 * sunk, jaw: .3 + .4 * sunk, tongue: sunk > .6 ? 2 : 0, ear: .5 + .5 * sunk, sag: R(4 * sunk / 3) / 4}), off), -a - (h.l.out || 0), b - 2 * sunk - (h.l.high || 0)]); if (r) O.push(["own6laidr" + off + (h.r.high ? "air" : ""), () => fades(laid({air: !!h.r.high, tip: 6, ear: .8, jaw: .1}), off), a + 6 + (h.r.out || 0), b - 2 - (h.r.high || 0)]); return O
  }
  // What each hand and each head does at a moment, while there's somebody in the coat. shy: the two on the sides shrink away from it as far as their necks let them
  does(n) {
    const IN = {on: true}, NO = {}, sees = list => (n < T.lifts ? IN : at(list, n - T.lifts)), run = (list, u, before, after) => (u < 0 ? before : u >= long(list) ? after : at(list, u)); if (n < T.empty) return {m: run(OFF, n - T.lifts, IN, NO), l: run(BITES, n - T.left, sees(LEFTSEES), NO), r: run(GIVES, n - T.right, sees(RIGHTSEES), NO), tip: 0}
    const d = n - T.sets; let m = run(ON, n - T.on, NO, IN), tip = 6; if (d >= 0) { const v = d < long(SETS) ? at(SETS, d) : {arms: REST, tip: 0}; tip = v.tip ?? (d < 4 ? 6 : 0); m = v.arms ? {arms: v.arms, on: true} : holds(-84, 0, {open: v.open || 0, on: true, grip: TWO}) } return {m, l: run(FETCHES, n - T.onLeft, NO, IN), r: run(PUTS, n - T.onRight, NO, IN), tip}
  }
  // What runs out of the collar once the first one is off, until his coat has fallen shut. After that there's not a drop more, and what's on the gold dries. on: what's on his coat; else what's in the air and on the floor
  blood(n, on, gape = 0) {
    const u = n - T.lifts - 49, O = []; if (u < 0 || n >= T.slides + 6) return O; const k = R(36 * Math.min(1, u / 118)) / 36, shut = n >= T.empty + 14 ? 2 : n >= T.empty + 4 ? 1 : 0, soak = R(4 * both((n - T.empty - 4) / 40)) / 8
    if (on) {
      for (const [at, d] of [[OFFS[0], 0], [OFFS[1], -1], [OFFS[2], 1]]) { const v = R(12 * out((n - at) / 11)) / 12, q = {k: v, mid: !d, soak}; const g = gape && d ? gape + "," + d : ""; if (v > 0) O.push(["own6surge" + v + !d + soak + g, () => (g ? shy(surge(q), d, gape) : surge(q)), 0, U, d > 0]) }
      O.push(["own6blood" + k + "," + shut + soak, () => bleeds({k, shut, soak}), 0, U]); return O }
    const fall = (at, x, y, to) => { const t = n - at, d = y + .55 * t * t; if (t >= 0 && d < to) O.push(["own6drop", drop, x, R(d)]) }
    for (const [at, x] of [[T.lifts + 56, 4], [T.lifts + 63, 6]]) fall(at, x, U - 78, U - 66)
    const first = T.lifts + 49 + 109; for (let i = 0; i < 6; i++) { const at = first + DROPS[i]; if (at < T.empty + 8) fall(at, HEM[0], U + HEM[1], 0) } const p = clamp((n - first - 4) / 70) * (n < T.neck + 60 ? 1 : 0); if (p > 0) O.push(["own6puddle" + R(p * 8) / 8, () => puddle(R(p * 8) / 8), HEM[0], 1]); return O
  }
  wears(n) {
    const {m, l, r, tip} = this.does(n), O = [], j = JSON.stringify, q4 = v => R((v || 0) * 4) / 4, two = m.both, A = (m.turn || 0) + (m.grip || 0)
    // Where the hand on the middle one is, which turns with what it holds; and its elbow goes along a part of the way
    const seat = d => { if (d < 0) { const [x, y] = PALM(m).w, w = [R(-x - m.x), R(m.chin + y)]; return {e: jointed(w).e.map(R), w, what: "over"} } const a = A * Math.PI / 180, c = Math.cos(a), z = Math.sin(a), k = m.open || 0, u = d * (31 + 8 * k), v = 9 + 2 * k, x = u * c - v * z, y = u * z + v * c, w = [R(d * (x + m.x)), R(m.chin + y)]; return {e: jointed(w).e.map(R), w, what: "over"} }
    const left = l.arm || two && !m.only && seat(-1) || m.left || m.arms || REST, right = r.arm || two && seat(1) || m.right || m.arms || REST, whose = [[left, -1], [right, 1]]
    const over = a => a.what === "over", up = a => over(a) || a.what === "none" || a.w[1] < a.e[1] - 6 && a.what !== "hang", spec = a => ({elbow: a.e, wrist: a.w, what: a.what, half: a.half || 0}), way = a => ({elbow: a.e, wrist: a.w, way: [a.w[0] - a.e[0], a.w[1] - a.e[1]]}), on = m.on || m.arms && !m.head && !m.behind, head = (dead, t) => ["own6m" + q4(dead) + "," + t, () => blind(middle({down: 0, lid: dead ? 0 : .4, tip: t, look: m.look || 0}), q4(dead))]
    const inn = innards(n), empty = n >= T.empty && n < T.on, loose = empty ? R(8 * (n < T.neck ? both((n - T.empty) / 13) : 1 - both((n - T.nobody - 2) / 11))) / 8 : 0, worn = a => (up(a) ? null : spec(a)), P = pieces(upright(0, {armL: worn(left), armR: worn(right), collar: on ? undefined : {}, mid: null, left: l.on ? {tip: -6, lid: .5, x: 3, y: -2, ...l.pose} : null, right: r.on ? {tip: 4, lid: 0, x: 3, y: -2, ...r.pose, look: two || m.right || m.head ? -1 : 0} : null})).map(p => (p[0].startsWith("owncollar") ? ["own6" + p[0] + "," + inn + "," + loose, () => within(hollow(loose ? opens(p[1](), .5 * loose, 24) : p[1]()), {k: inn}), ...p.slice(2)] : p))
    if (empty) {          // his hands go back up their sleeves, or come out of them; and his coat falls shut over his legs, or opens
      const v = n < T.neck ? both((n - T.empty) / 13) : 1 - both((n - T.nobody - 2) / 14), shut = R(v * 8) / 8, d = R(v * 15) * 2, q = {...HANG, way: [-1, 15], d}; O.push(["own6fig" + shut, () => figure({breath: 1, shut, sinks: shut}), 0, 0], ...P.slice(1).filter(p => !p[0].includes("whathang")), ...this.blood(n, true)); for (const f of [true, false]) O.push(["own6gone" + d, () => gone(q), 0, U, f], ["own6cuff", () => cuffed(q), 0, U, f]); return [...this.throne(n), ...O]
    }
    const rolled = (a, d) => { const q = {...way(a), S: shoulder(a.w).map(R)}; O.push(["own6lifts" + j(q), () => lifts(q), 0, U, d < 0]) }, cuffs = (a, d) => { const q = {...spec(a), ...way(a)}, bare = over(a); O.push([(bare ? "own6cuffed" : "own6hand") + j(q), () => (bare ? cuffed(way(a)) : plain(arm(q))), 0, U, d < 0]) }, mine = p => /^ownsleeve/.test(p[0]) && !p[4]
    // The middle one, with everything that belongs to it: what holds it, itself, and his hands on it
    const mid = () => {
      if (two && m.torn) { const q = {...roots(m), ...m.torn}; O.push(["own6neck" + j(q), () => neck(q), 0, U]) }
      if (m.stump) { const h = m.stump, q = {a: [-9.4, -78], b: [9.4, -78], c: [8, -80 - h], d: [-8, -83 - h], open: 1, gone: 4, rest: true}; O.push(["own6neck" + j(q), () => neck(q), 0, U]) }          // what's left of it springs back into the collar
      if (two && m.rags) { const [x, y] = hung(m), q = {k: q4(m.rags), sway: m.sway || 0}; O.push(["own6tassel" + j(q), () => tassel(q), x, U + y]) }
      if (two && m.cry != null) { const q = {wide: m.cry, tip: m.turn || 0, look: m.look || 0, ear: m.ear || 0, out: (m.out || [m.dead, m.dead]).map(q4)}; O.push(["own6cry" + j(q), () => howls(q), m.x, U + m.chin]) } else if (two) O.push([...head(m.dead, m.on ? tip : 0), m.x, U + m.chin - (m.on ? 1 : 0)]); else if (on) O.push([...head(0, tip), 0, U - 85])
    }, hands = () => { for (const [a, d] of [[left, -1], [right, 1]]) if (d > 0 || !m.only) cuffs(a, d); for (const d of m.only ? [1] : [-1, 1]) { const p = d < 0 && PALM(m), o = p ? p.o : [0, 0], t = p ? p.deg : A; O.push(["own6clasp" + (m.open || 0) + "," + t + "," + d, () => clasp({open: p ? 0 : m.open || 0, only: d, tip: t, under: !!p}), m.x + o[0], U + m.chin + o[1]]) } }
    // What he does behind his back is done behind his back: the arm as well
    if (m.behind) { if (up(right)) rolled(right, 1); O.push(...P.filter(mine)); if (two) { mid(); hands() } if (m.head) O.push([...head(1, 0), m.head[0], U + m.head[1]]) }
    const one = (h, d, t, low, lid, k) => {
      if (h.torn) { const q = {...joins(h.at, h.tip), alone: true, ...h.torn}; O.push(["own6neck" + j(q), () => neck(q), 0, U, d > 0]) }
      if (h.rags) { const q = {k: q4(h.rags), wide: .8}; O.push(["own6tassel" + j(q), () => tassel(q), d * (h.at[0] - 1), U + h.at[1] + 6, d > 0]) }
      if (h.at) { const q = {tip: h.tip ?? t, lid: h.lid ?? (h.dead ? 0 : lid), low: h.ear ? 0 : low, jaw: h.jaw || 0, ear: h.ear || 0, ears: h.free ? FREE : null}; if (h.turn === 1) O.push(["own6f" + j(q) + q4(h.dead), () => blind(middle({lid: q.lid, ear: q.ear, look: 0, tip: q.tip}), q4(h.dead)), d * h.at[0], U + h.at[1] + 8, d > 0]); else O.push(["own6" + k + j(q) + q4(h.dead), () => blind(side(q), q4(h.dead)), d * h.at[0], U + h.at[1], (d > 0) !== (h.turn === 2)]) }
    }, SIDES = [[l, left, -1, -6, 0, .5, "l"], [r, right, 1, 4, .24, 0, "r"]]
    const under = m.on && !two && n > T.on; if (under) for (const [a, d] of whose) if (over(a)) rolled(a, d)          // his mane is there again and no collar lies over his shoulders: so the arm comes out from under the coat
    O.push(P[0]); for (const [a, d] of whose) if (up(a) && !(m.behind && d > 0) && !(under && over(a))) rolled(a, d); O.push(...P.slice(1).filter(p => !(m.behind && mine(p))), ...this.blood(n, true)); for (const [h, , ...o] of SIDES) if (h.back) one(h, ...o); if (!m.behind) mid()
    for (const [h, a, d, t, low, lid, k] of SIDES) {
      if (two && (d > 0 || !m.only) || m.behind && d > 0) continue; if (up(a) && h.cloth) cuffs(a, d); if (!h.back) one(h, d, t, low, lid, k)
      if (h.cloth) { const q = {tip: h.tip, jaw: h.jaw, through: a.open < .8}; O.push(["own6cloth" + j(q), () => tugs(q), d * h.at[0], U + h.at[1], d > 0]) }
      if (up(a) && !h.cloth) cuffs(a, d); if (over(a)) O.push(["own6grabs" + a.open + "," + a.deg, () => grabs({open: a.open, tip: a.deg}), d * a.at[0], U + a.at[1], d > 0])
    }
    if (two && !m.behind) hands(); return [...this.throne(n), ...O]
  }
  // The bird
  bird(n, out) {          // out: only what lies in front of the coat, while one foot is out and the other isn't
    const lay = (a, b, k, x, y, flip, {fine = 8, ...more} = {}) => { if (n >= T.dance && n < T.dance + LEAVES || n >= T.folds + ENTERS[0] && n < T.folds + ENTERS[1]) more.feet = feet(n, R(x), R(y)); if (out) more.out = true; const wet = n < T.slides + 4 || n >= T.folds ? +(n < T.folds) : n < T.lies + 60 ? R(10 * (1 - clamp((n - T.lies + 8) / 64))) / 10 : 0; if (wet > 0) more.wet = wet; k = R(k * fine) / fine; if (a === b || FROM.has(a) !== FROM.has(b)) { a = b; k = 1 } const A = POSE[a], B = POSE[b], n5 = (p, o) => (p.neck?.length < o.neck?.length ? {...p, neck: [p.neck[0], p.neck[0].map((v, i) => (v + p.neck[1][i]) / 2), ...p.neck.slice(1)]} : p), p = {...(k === 1 ? B : mix(n5(A, B), n5(B, A), k)), ...more}; if (more.feet) p.legs = p.legs.map((l, i) => ({...l, ...more.feet[i]})); return [["own6b" + (k === 1 ? b : a + ">" + b + k) + JSON.stringify(more), () => (FROM.has(b) ? wide(p) : more.dark ? dusk(wets(crane(p), more.wet), {y0: more.dark, y1: more.dark - 18, end: 99, to: -34}) : wets(crane(p), more.wet || 0)), R(x), R(y), flip]] }
    if (n < T.slides || n >= T.sinks) {          // only its neck. First there's an eye, deep down in the black, that looks one way and then the other; then the tip of the beak stands at the edge of the collar; then it comes up. And back the same way: the eye goes last
      const v = n - T.neck, w = n - T.sinks, inn = n < T.slides, p = POSE.shut, g = R(16 * (inn ? both((v - DEEP) / (T.slides - T.neck - DEEP - 3)) : 1 - both((w + 1) / 13))) / 16, tip = R(4 * (inn ? clamp((v - EYE + 1) / 5) : 1 - clamp((w - 11) / 4))) / 4, eye = inn ? (v < 1 || v === 8 || v === 9 ? 0 : v < 2 ? .3 : v < 4 ? .65 : 1) : w > 19 ? 0 : w > 18 ? .4 : w > 16 ? .7 : 1, x = inn && v < 9 ? 4 : 0, D = 102 * (1 - g), feet = ["own6feet", () => crane({...p, body: [-5, -44], legs: FEET(-30), only: true}), 0, 0]
      if (eye <= 0 && !tip) return [feet]; return [feet, [`own6n${g},${tip},${eye}` + inn, () => dusk(wets(crane({...p, body: [-5, -96 + D], head: lerp(84, 0, both((g - .55) / .45)), neck: p.neck.map(([x, y]) => [x * g, y + D])}), +inn, -176 + D), {only: !tip, y0: -86, y1: -104, eye}), x, 0]]
    }
    if (n < T.lies) { const u = (n - T.slides) / 26; return lay("shut", "free", both((u - .3) / .5), 0, 0, false, u < .95 ? {...(n < T.slides + DUSK && {dark: -86 + 8 * (n - T.slides)}), legs: FEET(R(lerp(-30, -70, both((u - .56) / .34)) / 3) * 3)} : {}) }
    if (n >= T.folds) { let u = n - T.folds, from = "sees", Y = 9; for (const [d, to, x, y, how, flip] of AWAY) { if (u < d) return lay(from, to, to === "shut" ? both((u - 6) / 18) : how ? how((u + 1) / d) : 1, x, how ? lerp(Y, y, how((u + 1) / d)) : y, flip, to === "shut" && u > 2 ? {...(n >= T.sinks - DUSK && {dark: -86 + 8 * (T.sinks - 1 - n)}), legs: FEET(R(lerp(-68, -30, both((u - 2) / 8)) / 3) * 3)} : to === "folds" ? {legs: CLOSER(u), ...(u > 8 && {sq: [.94, .86, .76, .66, .56][u - 9], neck: 2 * (u - 8)})} : to === "stands" && u < 5 ? {sq: [.56, .68, .8, .9, .96][u]} : {}); u -= d; from = to; Y = y } return lay("shut", "shut", 1, 0, 0) }
    if (n >= T.sees) return lay("open", "sees", both((n - T.sees) / 8), 0, 9, false, n - T.sees > 7 ? {eye: 2} : {})
    if (n >= T.round) return lay("open", "sees", .6 * (.5 - .5 * Math.cos((n - T.round) * .17)), 0, 9)
    // The foot it stands on is nailed down: where it is goes along with how it stands, step by step
    let u = n - T.dance, from = "free", X = 0, Y = 0; for (const [d, to, x, y, how, flip, o] of WAY) { if (u < d) { if (o?.from) [from, X] = o.from; const g = (u + 1) / d, fine = d > 19 ? 16 : 8, slow = d > 8 ? (u - u % 2 + 2) / d : g, k = !how || FROM.has(from) !== FROM.has(to) && !AIR.has(to) ? 1 : AIR.has(to) || AIR.has(from) ? how(g) : R(how(slow) * fine) / fine; return lay(from, to, how ? how(slow) : 1, lerp(X, x, k), lerp(Y, y, k), flip, n > CALLS - 6 && n < CALLS + 38 ? {edge: R(ducks(n) * 4) * 1.3} : o?.whips ? WHIPS(u) : {fine, ...(o?.sq && {sq: R(16 * lerp(...o.sq, both((u + 1) / (o.over || 8)))) / 16})}) } u -= d; from = to; X = x; Y = y } return lay("open", "open", 1, 0, 9)
  }
  // ---- the clock
  step(n) {
    this.n = n; const a = this.l.air; if (n < T.end - 20) a.next = a.n + 200
    const blow = (i, k, x = 0, y = -60) => { if (n === moment(i)) { a.blows({x: CX + x, y: GY + y, dir: 0, k, long: 9, fast: 13, far: 240}); this.says("wings", .5, x / 60) } }
    blow(4, .6, 14); blow(6, .5, 14); blow(10, 1.35, 16); blow(14, .9, 30, -20); blow(15, .5, 28); blow(21, 1.2, 8); blow(24, 1.4, 0, -40); if (n === T.folds) { a.blows({x: CX, y: GY - 60, dir: 0, k: .7, long: 8, fast: 9, far: 240}); this.says("wings", .35, 0) }
    for (const f of FEATHERS) if (n === f.to) this.says("whisper", .22, f.u)
    for (const [at, what, v, side_] of [...PULLED, [T.empty + 14, "cloth", .3], [T.neck + 2, "breath", .5], [T.slides + 2, "cloth", .9], [T.lies - 6, "laid", .25], [moment(3), "step", .3, .1], [T.dance + 29, "step", .2, 0], [T.folds + 25, "step", .2, -.1], [T.folds + 32, "step", .25, .1], [moment(14) + 1, "step", .4, .15], [moment(25), "step", .5, 0], [T.round + 2, "breath", .6], [T.wears, "cloth", .6], [T.nobody + 10, "claws", .3, 0], [T.on + 20, "claws", .3, 0], [T.sets + 6, "claws", .5, 0]]) if (n === at) this.says(what, v, side_); if (n === moment(14) + 1 || n === moment(25)) this.l.onFeel?.("tap"); if (n === BREAKS) this.l.onFeel?.("thud"); if (n === BREAKS - 9) this.hum(.25, 260); if (n === BREAKS + 11) this.hum(1, 900)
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
    yield* quick(brisk(rises(l)), 1.84); yield* wait(T.tucks); const SWINGS_OUT = [[[50, -51], [50, -37], 49, -29], [[52, -53], [57, -39], 56, -31]], HIDES = [[[52, -53], [54, -40], 52, -32], [[51, -52], [45, -39], 40, -33], [[51, -52], [37, -39], 27, -34], [[52, -53], [33, -39], 14, -35]]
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
  under(f, n) { const m = n < T.right || n > T.on - 2 && n < T.sets ? this.does(n).m : {}; const g = m.torn || m.rags ? R(6 * clamp((-m.chin - 86) / 16)) / 6 : 0; if (g) f = {...f, lamps: [{x: CX, y: GY + U - 92, z: 16, r: 44, k: (m.rags ? .24 : .3) * g, own: 0}, ...f.lamps]}; const k = m.both && !m.on ? R(6 * clamp((-80 - m.chin) / 22)) / 6 : 0; return k ? {...f, lamps: [{x: CX + m.x, y: GY + U + m.chin + 3, z: 14, r: 27, k: .5 * k, own: 0}, ...f.lamps]} : f }
  // The fire in the grooves, how far it has got, and what it gives to the cave
  light(f, n) {
    const far = n < T.folds - 4 ? clamp((n - FIRST) / (FULL - FIRST)) : 1 - both((n - T.folds + 4) / (T.wears - T.folds)), heat = n < T.folds ? .84 + .08 * Math.sin(n * .21) + .3 * both((n - T.round) / 40) : .9 * (1 - both((n - T.wears + 16) / 16)), low = 1 - .8 * ducks(n); if (far <= 0 || heat <= 0) return f; const lamps = [...f.lamps]
    for (const [u, v] of [[-.72, .35], [.72, .35], [0, .85], [-.62, -.5], [.62, -.5]]) { const k = clamp((n - reaches(u, v)) / 26) * (n < T.folds ? 1 : far * heat); if (k > .02) lamps.push({x: S.x + u * S.rx, y: S.y + v * S.ry - 2, z: 26, r: 36, k: .4 * k * low * (.95 + .05 * Math.sin(n * .3 + 5 * u)), own: 1}) }
    // The fire in the floor lights up what is behind it, not it: it stands there black, with its wings before the glow
    const glow = both((n - T.round + 12) / 30) * (1 - both((n - T.folds) / 30)); if (glow > .02) for (const [x, y, r, k] of [[-62, -74, 64, .7], [62, -74, 64, .7], [-44, -138, 62, .85], [44, -138, 62, .85]]) lamps.unshift({x: CX + x, y: GY + y, z: 20, r, k: k * glow * (.96 + .04 * Math.sin(n * .23 + x)), own: 1})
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
