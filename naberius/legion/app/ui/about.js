// What he does when he has read enough: he lays the book down, gets up, takes his staff, and Seere's seal carries him to the shelf. His book has its place there. Then he walks about.
// Whoever sends something meanwhile doesn't wait: called() says so, and the quick way back takes less than a second.
import {P, ease, lerp, clamp} from "./play.js"
import {MAT as M, grain} from "./paint.js"
import {LIE, UNDER, W, H} from "./scene.js"
import {set} from "./room-life.js"
import * as E from "./errand.js"
import {paces, stick, STILL} from "./paces.js"
import {PACE_OUT, K} from "./walker.js"
const PLANT = [-78, 7], LAP = -34, FAR = 27, HOME = {elbow: [60, -55], wrist: [54, -46]}
// The room's shadows: where each one lives, and its way over the floor to a place. They come from wherever it's dark
const PLACES = [[[-52, -24], [-70, -14], [-60, 0]], [[56, -26], [76, -14], [62, 2]], [[-104, -26], [-112, -8], [-84, 8]], [[118, -16], [104, 2], [70, 12]], [[-120, 16], [-86, 20], [-46, 16]], [[112, 22], [70, 22], [34, 17]], [[4, -18], [-8, -10], [6, -4]], [[-113, -168], [-108, -110], [-110, -46], [-92, 4]], [[111, -168], [103, -110], [104, -40], [86, 6]]]
const WIDE = [10, 10, 10, 10, 9, 9, 8, 11, 11], shadows = to => PLACES.map((p, i) => ({way: [...p, [to[0] + (p[p.length - 1][0] < to[0] ? -14 : 14) * (i === 6 ? 0 : 1), to[1] + 5]], k: 0, tail: .55, seed: i + 1, wide: WIDE[i], to}))
// The papers on the staff: thrown up, folded over, back, and still. Each at its own beat
const BEATS = [[[40, 1], [66, 2], [48, 2], [10, 2], [-26, 2], [-12, 2], [18, 3], [6, 3], [-5, 3], [0, 1]], [[-30, 1], [-58, 1], [-72, 2], [-30, 3], [14, 2], [22, 2], [-10, 2], [-14, 3], [5, 3], [0, 1]], [[24, 2], [58, 1], [70, 3], [36, 2], [-8, 3], [-24, 2], [8, 3], [10, 3], [0, 1]], [[-44, 1], [-64, 3], [-40, 1], [12, 2], [26, 3], [2, 2], [-14, 3], [0, 1]]]
export function flaps(me, much = 1) { const f = me.s.staff; f.fly = [...f.fly]; BEATS.forEach((b, i) => { me.stop("paper" + i); me.run((function* () { yield [1, 2, 4, 3][i]; for (const [v, n] of b) { f.fly[i] = v * much; yield n } })(), "paper" + i) }) }
const dust = (me, x, y, n, wide, up = 1) => { const r = me.rand; for (let i = 0; i < n; i++) { const d = r() < .5 ? -1 : 1; me.puff(x + d * wide * r(), y + 2 * r(), {vx: d * (.4 + 1.5 * r()), vy: -(.2 + .9 * r()) * up, g: .03, slow: .9, life: 12 + Math.floor(18 * r()), m: M.bone, lift: -2.4 + 2 * r(), fade: .16}) } }
// Everybody in the room feels it: who hangs, swings; the skull hops
const shakes = (me, x, much = 1) => { const {s} = me; me.run((function* () { for (const [v, n] of [[1, 1], [2, 1], [1, 1], [0, 2], [1, 1], [0, 1]]) { s.hop = much > .6 ? v : v > 1 ? 1 : 0; yield n } })()); for (const o of me.flock) if (o.mode === "hang") { const d = o.r.x < x ? -1 : 1; me.run((function* () { yield 1 + Math.round(Math.abs(o.r.x - x) / 40); o.wake = 1; for (const [v, n] of [[2, 2], [3, 3], [1, 2], [-2, 4], [1, 4], [0, 1]]) { o.push = Math.round(v * d * much); yield n } yield 20; o.wake = .5; yield 8; o.wake = 0 })()) } }
function* waits(n, called) { for (let i = 0; i < n && !called(); i++) yield 1 }
const light = (me, v) => { for (let i = 0; i < 5; i++) me.s.stone["s" + i] = v }
// The crystal is its own again
const rests = me => { me.stop("stone"); light(me, 0); me.run(me.alive(), "stone") }
// ---- up from the chair
// Slowly down to where all of his weight is, a stop, then up: hardly at first, a catch where his arm gives its last push, and then all of him. Everything that isn't body comes after him: the fur, the coat, the papers, the arm with the book, last of all his other two heads
// Beside what the hands do his eyes go along with them; a row of [how long, what then]
const along = (me, list) => me.run((function* () { for (const [n, f] of list) { f(); yield n } })())
export function* rises(me, called = () => false) {
  const {s} = me, {left: l, right: r, mid: m, armL: L, armR: R} = s; me.up = true; yield* E.closes(me); yield* E.lays(me); if (called()) return; me.hush("left", "right", "armR"); const b = s.book; Object.assign(l, {lid: .5, ear: 0, look: 0, tip: -10, y: -4}); Object.assign(r, {lid: 0, ear: 0, look: 0, tip: 8, jaw: 0}); yield* waits(P(34), called); if (called()) return
  // his other hand lets go of the wood and comes over his thigh onto the book. Only when it lies there this one goes, over the other thigh, to the arm of the chair
  const looks = list => along(me, list.map(([n, look, down, y]) => [n, () => Object.assign(m, {look, down, y})])); m.lid = .4
  looks([[2, 0, .35, 0], [2, .5, .7, 1], [8, 1, 1, 2], [4, .5, 1, 2], [5, 0, 1, 2], [4, -.5, 1, 2], [9, -1, 1, 2], [5, -.5, 1, 2], [1, 0, 1, 2]]); along(me, [[3, () => { r.tip = 6 }], [2, () => { r.tip = 4; r.y = 0 }], [12, () => { r.tip = 2; s.fur = 1 }], [4, () => { r.tip = 4 }], [1, () => { r.tip = 8; r.y = -1 }]])
  for (const [e, w, what, o, n] of [[[60, -55], [54, -47], "lie", {wide: 1}, 2], [[60, -57], [54, -52], "lie", {wide: .5}, 1], [[60, -59], [51, -60], "swing", {}, 2], [[59, -59], [46, -67], "swing", {}, 2], [[57, -57], [40, -73], "rests", {loose: 4}, 2], [[56, -55], [33, -73], "rests", {loose: 4}, 2]]) { set(R, e, w, what, o); yield n }
  for (const [i, y] of [[4, -70], [3, -69], [1, -69], [0, -69]]) { set(R, [55, -54], [30, y], "rests", {loose: i}); yield 1 } me.onSound?.("claws"); yield 1
  for (const i of [1, 3]) { L.loose = i; yield 1 } for (const [e, w, what, o, n] of [[[55, -55], [23, -69], "rests", {loose: 4}, 2], [[57, -57], [32, -71], "rests", {loose: 4}, 2], [[59, -59], [42, -67], "swing", {}, 2], [[60, -58], [50, -58], "swing", {}, 2], [[60, -55], [54, -51], "lie", {wide: 1}, 1], [[59, -53], [53, -46], "lie", {wide: 1}, 1]]) { set(L, e, w, what, o); yield n }
  me.onSound?.("claws"); R.wrist = [29, -65]; yield 3; L.wide = 0; yield* waits(P(8), called); if (called()) { lap(s); return }
  // it's heavy: slowly up on its lower edge. What it lay in comes up after it, and behind it the coat falls open down to the belt
  along(me, [[2, () => { s.sag = 1; s.bare = .2 }], ...[.4, .6, .8].map(v => [1, () => { s.sag = 0; s.bare = v }]), [1, () => { s.bare = 1 }]]); along(me, [[8, () => { m.y = 3 }], [1, () => { s.belt = 0 }]])
  m.down = 1; for (const [deg, x, y, e, w, n] of [[28, 0, -68, [55, -54], [29, -65], 3], [40, 1, -69, [55, -55], [29, -66], 3], [56, 3, -68, [55, -55], [30, -65], 2], [72, 7, -67, [55, -55], [33, -64], 2]]) { Object.assign(b, {edge: false, lies: false, lift: deg, x, y, k: 0, lean: 0}); set(R, e, w, "rests"); yield n }
  // then it swings to his side and pulls the arm down. The one who watches goes with it, further than it goes, and is the last to come back
  me.onSound?.("cloth"); along(me, [[2, () => { r.tip = 6 }], [1, () => { r.tip = 2; r.y = 0; r.x = 4 }], [1, () => { r.tip = 0; r.y = 1; s.lowR = 1 }], [2, () => { r.tip = -4; r.y = 2; r.x = 5; m.y = 2; s.lowR = 2 }], [3, () => { r.tip = -6; r.y = 3; s.lowR = 3; s.fur = 2 }], [5, () => { s.lowR = 2; s.fur = 1 }], [3, () => { r.tip = -2; r.y = 2; r.x = 4 }], [2, () => { r.tip = 4; r.y = 0 }], [2, () => { r.tip = 10; r.y = -2 }], [1, () => { r.tip = 8; r.y = -1; r.x = 3 }]])
  for (const [k, x, y, e, w, what, lean, n] of [[.1, 13, -64, [56, -55], [38, -61], "rests", 1, 2], [.3, 23, -59, [58, -55], [46, -56], "rests", 2, 1], [.5, 35, -48, [46, -63], [39, -56], "case", 3, 1], [.8, 42, -41, [49, -58], [43, -49], "case", 3, 1], [.9, 44, -37, [50, -55], [45, -45], "case", 0, 2], [1, 44, -38, [50, -56], [45, -46], "case", -3, 3], [1, 43, -39, [50, -56], [44, -47], "case", 1, 3], [1, 43, -39, [50, -56], [44, -47], "case", 0, 1]]) { Object.assign(b, {lift: 90, k, x, y, lean}); set(R, e, w, what); m.look = k > .2 ? 1 : .5; if (k === .9) s.chest = 1; if (k === 1) s.chest = 0; yield n }
  // his feet come back under him, one after the other; he looks where he puts them
  m.look = .5; along(me, [[3, () => { m.look = 0 }], [5, () => { m.look = -.5 }], [5, () => { m.look = .5 }], [1, () => { m.look = 0; l.lid = 0; l.ear = -.4 }]]); for (const [p, q] of [[.5, 0], [1, 0]]) { s.drawn = [p, q]; yield 2 } me.onSound?.("step"); me.puff(-14, 3, {vx: -.5, vy: -.2, life: 10, m: M.bone, lift: -2, fade: .2}); yield 4; for (const q of [.5, 1]) { s.drawn = [1, q]; yield 2 } me.onSound?.("step"); yield P(6); l.ear = 0
  // forward: slowly, then he falls into it. The heads go out over his feet, the elbow comes up over the hand that will push, and at the end the tails of the coat glide off his thighs, before he himself leaves the seat
  let past = [2, 2, 2]; const heads = my => { past = [my, ...past].slice(0, 4); m.y = Math.round(my); const c = i => clamp((past[i] - 2) / 11, 0, 1); l.y = Math.round(lerp(-4, 9, c(2))); r.y = Math.round(lerp(-1, 10, c(1))); l.tip = Math.round(-10 - 3 * c(2)); r.tip = Math.round(8 + 4 * c(1)) }
  for (let i = 1; i <= 14; i++) { const c = (i / 14) ** 1.5; heads(2 + 11 * c); Object.assign(s, {hunch: c, belt: c, give: c, slide: [.25, .55, .85, 1][i - 11] || 0, hem: [1, 2, 1][i - 11] || 0, fur: i > 11 ? 2 : i > 5 ? 1 : 0}); if (i === 11) me.onSound?.("cloth"); set(L, [59 + 2 * c, -54 - 10 * c], [53, -46], "lie", {wide: i > 7 ? 1 : 0}); yield 1 } s.hem = 0
  heads(14); Object.assign(s, {off: true, up: 1, hunch: 1}); r.tip = 12; set(L, [59.4, -63.4], [53, -45], "press", {wide: 1}); yield 1; s.off = false          // one moment that is neither the one nor the other
  // on his feet, still down. up: how far, my: his heads
  let was = 1; const stand = (up, tails, my, lag, more) => { heads(my); r.tip = 12; Object.assign(s, {up, stands: Math.max(0, (24 - up) / 12), tails, hunch: clamp((my - 2) / 11, 0, 1), slide: 0, lowR: 0, fur: clamp(up - was, -1, 2), ...more}); was = up; const k = clamp((up - 1) / 21, 0, 1), W = [lerp(44, 43, k), Math.round(lerp(-47, -36, k)) + lag]; if (up < 24) set(L, [lerp(61, 55, k), lerp(-66, -51, k)], [53, up - 46], "press", {wide: 1}); set(R, [lerp(50, 47, k), lerp(-56, -50, k)], W, "case"); Object.assign(b, {lift: null, k: 1, x: 43, y: W[1] + 8, lean: s.lean || 0}) }
  for (const [up, my] of [[1, 14], [1, 14], [0, 14], [0, 14], [1, 14], [1, 13], [1, 13]]) { if (!up) s.chest = -1; stand(up, 1, my, up ? 0 : 1); yield 1 }
  // up
  me.onSound?.("cloth"); for (const [up, my, tails, lag] of [[2, 13, 1, 0], [3, 13, 1, 0], [5, 13, 1, 1], [7, 13, 1, 1], [9, 13, .95, 1], [9, 12, .9, 0], [9, 12, .85, 0], [10, 12, .85, 0], [12, 11, .85, 1], [15, 10, .8, 1], [18, 9, .7, 2], [20, 7, .6, 2], [22, 5, .45, 1], [23, 3, .3, 1], [24, 2, .15, 0], [24, 1, 0, 0], [25, 1, -.1, 0], [25, 0, -.15, 0]]) {
    s.lean = up > 11 && up < 24 ? 2 : up > 24 ? -2 : 0; if (up === 9 && my === 12) s.chest = -2; if (up === 15) { s.chest = -1; flaps(me, .18) } if (up === 22) s.chest = 0; if (up === 23) m.down = .7; stand(up, tails, my, lag); if (up === 24) set(L, [57, -52], [57, -30], "hang"); if (up === 25) set(L, [55, -51], [56, -29], "hang"); yield 1 }
  // up. The arm with the book gives a last time, and then the others look up as well
  s.lean = -3; stand(25, -.05, 0, 0); m.down = .35; yield 2; s.lean = -2; stand(24, .1, 0, 1); m.down = 0; yield 2; for (let i = 0; i < 4; i++) { stand(24, i < 2 ? .05 : 0, 0, i < 1 ? 1 : 0); yield 1 }
  l.y = -2; r.y = -1; l.tip = -6; l.lid = .5; Object.assign(s, {drawn: null, bare: 0, belt: null, give: 0, fur: 0}); yield P(14)
}
// Down again: somebody wants something. The book is in his lap before he has quite sat down
function* sits(me) {
  const {s} = me; for (const up of [19, 11, 4]) { Object.assign(s, {up, stands: (24 - up) / 12, tails: 1 - up / 24, chest: 0}); set(s.armL, [58, -56], [54, up - 46], "press", {wide: 1}); s.armR.wrist = [45, -40 - (24 - up) / 3]; Object.assign(s.book, {x: 45, y: s.armR.wrist[1] + 8}); yield 1 } Object.assign(s, {up: 0, stands: null}); lap(s); s.sag = 4; s.lowL = s.lowR = 2; me.onSound?.("cloth"); yield 2; s.sag = 1; s.lowL = s.lowR = 1; yield 2; s.sag = 2; s.lowL = s.lowR = 0; yield 2
}
// As he sits with the shut book in his lap
function lap(s) { Object.assign(s, {bare: 0, belt: null, slide: 0, give: 0, off: false, fur: 0, lowR: 0, drawn: null, hunch: 0, tails: 0, lean: 0, hem: 0}); s.book = {...s.book, none: false, edge: true, lies: true, lean: 0, tip: null, lift: null, x: -1, y: LAP, k: 0, hot: 0, glow: 0, wide: 1, turning: 0}; set(s.armL, [55, -54], [20, -64], "rests"); set(s.armR, LIE.elbow, LIE.wrist, "lie"); Object.assign(s.mid, {read: 0, down: .2, lid: 0, look: 0, y: 0}); Object.assign(s.left, {lid: 0, ear: 0, look: 0, x: 5, y: -4, tip: -8, jaw: 0}); Object.assign(s.right, {lid: 0, ear: 0, look: 0, x: 3, y: -1, tip: 8, jaw: 0}) }
// ---- the hand goes out to the side and closes round it; it stands fast in its crack, then it comes, and the crystal knows who that is
export function* grasps(me) {
  const {s} = me, {left: l, armL: L, staff: f} = s; l.look = -1; l.tip = -6; for (const [e, w, what, n] of [[[57, -53], [60, -33], "hang", 2], [[57, -55], [67, -41], "lift", 2], [[54, -57], [73, -51], "lift", 2], [[50, -57], [76, -62], "lift", 1]]) { set(L, e, w, what); yield n } s.staffX = -85; s.staffY = 4; set(L, [47, -57], [75, -63], "staff"); me.onSound?.("claws"); me.onFeel?.("tap"); yield 3
  me.run((function* () { me.stop("stone"); for (const v of [.3, .7, 1, 1, .7, .4, .5]) { s.stone.s0 = s.stone.s2 = v; yield 3 } })()); yield P(9); f.bend = 1; yield 2; f.bend = 2; yield 2; f.bend = -1; s.staffY = 2; dust(me, -85, 2, 10, 5); me.onSound?.("stone"); yield 1; f.bend = 0
  for (const [x, y, n] of [[-84, -1, 1], [-82, -4, 2], [-80, -4, 2], [-78, 0, 2], [-78, 4, 1]]) { s.staffX = x; s.staffY = y; L.wrist = [-x - 10, -67 + y]; L.elbow = [Math.round(-x * .55), -56 + Math.round(y / 3)]; s.book.lean = y < 0 ? -1 : -2; f.fly = [y < 0 ? 3 : -3, 3, -3, 4]; yield n } s.staffX = -78; s.staffY = 4; L.wrist = [68, -63]; L.elbow = [43, -55]; f.fly = [0, 0, 0, 0]; l.look = 0; l.tip = -4; yield P(12)
}
// ---- through the seal. quick: somebody's waiting
export function* leaves(me, {quick = false} = {}) {
  const {s} = me, {left: l, right: r, mid: m, armL: L, staff: f} = s, at = (y, d = 0) => { s.staffY = y; L.wrist = [68, -67 + y - d]; L.elbow = [44, -57 + Math.round(y / 3)]; s.up = 24 - d; s.stands = Math.max(0, d) / 12 };          // d: how far his knees give
  me.stop("stone"); m.lid = 0; m.down = 0
  // it breathes in: every flame leans to the crystal, the papers begin to shiver
  if (!quick) { for (const [y, n] of [[2, 2], [-3, 2], [-8, 1], [-11, 1]]) { at(y); light(me, (4 - y) / 40); yield n } for (let i = 0; i < 9; i++) if (i !== 4) s.draught[i] = [1, -1, 1, -1, 1, -1, -1, -1, -1][i] * (i % 3 ? 2 : 1); for (let i = 0; i < 9; i++) { f.fly = [i % 2 ? 3 : -2, i % 2 ? -3 : 2, i % 3 ? 4 : -2, i % 2 ? -4 : 1]; if (i === 2) at(-12); yield 1 } }
  // the slam
  me.held = true; at(4, 3); s.book.lean = 2; s.draught = {}; s.hem = 2; s.blow = [-78, 0]; s.wind = 0; s.staffLit = 1; light(me, 1); me.onSound?.("strike"); me.onFeel?.("thud"); Object.assign(l, {lid: 1, ear: .7}); Object.assign(r, {lid: 1, ear: .7}); shakes(me, -78); dust(me, -78, 6, 34, 9, 1.8); flaps(me)
  const seal = {k: .1, foot: PLANT, heat: 1}; s.seals = [seal]; yield 1; for (const [k, low, hem] of [[.24, 2, 1], [.42, 1, -1], [.62, 1, 0], [.8, 0, 1], [1, 0, 0], [1.2, 0, 0]]) { seal.k = k; at(4, low); s.book.lean = [-2, 3, 0][low]; s.hem = hem; yield 1 } l.lid = r.lid = 0; l.ear = r.ear = .2; me.held = false; yield quick ? 1 : 5
  // the room's shadows let go of their places and run to him; where they were it's too bright
  s.runs = shadows([0, 2]); me.onSound?.("dark"); const long = quick ? 14 : 34, runs = s.runs, late = runs.map((_, i) => [3, 5, 1, 4, 2, 0, 6, 0, 2][i] * (quick ? .5 : 1.3)); for (let i = 1; i <= 4; i++) { const b = i; me.run((function* () { yield i; f.fly = [0, 0, 0, 0] })()) }
  for (let t = 0; t <= long; t++) {
    s.pale = 1 + .7 * Math.min(1, t / 8); runs.forEach((o, i) => { o.k = clamp((t - late[i]) / (long * .42), 0, 1); o.tail = o.k < 1 ? .55 : Math.max(.12, .55 - (t - late[i] - long * .42) / long) })
    const g = clamp((t - long * .26) / (long * .74), 0, 1); s.grown = Math.round(24 * g ** .85) / 24; s.flame = t >> 1 & 3; if (t > long * .3) for (const [i, v] of [14, 22, 16, 26].entries()) f.fly[i] = v + (t + i * 2) % 5
    s.hands = [[.42, [[-30, 6], [-50, -24], [-56, -60], [-46, -100], [-34, -134]], 1, 1, 2], [.5, [[34, 6], [52, -20], [58, -46], [54, -84], [36, -132]], -1, 1, 5], [.62, [[8, 8], [4, -12], [10, -34], [15, -84]], -1, .9, 8]].filter(h => t > long * h[0]).map(([from, way, dir, big, seed]) => { const k = clamp((t - long * from) / (long * .4), .3, 1) * (way.length - 1), n = Math.max(1, Math.floor(k)); const p = way.slice(0, n + 1); if (n < way.length - 1) p.push([Math.round(lerp(way[n][0], way[n + 1][0], k - n)), Math.round(lerp(way[n][1], way[n + 1][1], k - n))]); return {way: p, dir, big, seed} }); yield 1 }
  s.grown = 1; if (!quick) { for (const [h, n] of [[l, 4], [r, 5]]) { h.lid = 1; yield n } }          // their eyes go out one after the other, and the last ones look at you
  // gone: down through the ring, and the light with it
  s.hands = null; s.runs = null; s.wind = 0; s.blow = [0, 0]; me.onSound?.("gone"); me.onFeel?.("thud"); for (const k of [2, 5, 8, 11]) { s.poured = k / 12; if (k > 5) s.pale = .8; yield 1 } Object.assign(s, {poured: null, grown: 0, away: 1, up: 0, stands: null, staffX: null, staffLit: 0, pale: .7, gone_staff: true}); light(me, 0); f.fly = [0, 0, 0, 0]; l.ear = r.ear = l.lid = r.lid = 0; s.book = {...s.book, none: true}; set(L, HOME.elbow, HOME.wrist, "lie"); set(s.armR, LIE.elbow, LIE.wrist, "lie")
  const q = me.rand; for (let i = 0; i < 16; i++) me.puff(34 * (q() - .5), -30 - 90 * q(), {vx: .6 * (q() - .5), vy: -.2 * q(), g: .02, slow: .95, floor: 2 + 8 * q(), life: 40 + Math.floor(40 * q()), m: M.dark, lift: 1.6, fade: 0, w: q() < .4 ? 2 : 1}); for (let i = 0; i < 7; i++) me.puff(12 + (i % 3), -58 + (i >> 1), {vx: .12, vy: .1, g: .012, slow: .985, floor: 6 + (i >> 1), life: 90, m: i % 2 ? M.eye : M.wood, lift: i % 2 ? .4 : -.6})          // scraps of black, and a torn-off corner of a paper with its sign
  me.run((function* () { for (let i = 0; i <= 20; i++) { seal.heat = 1 - i / 20; s.pale = Math.min(1, .7 + .3 * i / 16); yield 1 } s.seals = s.seals?.filter(o => o !== seal) })())
}
// Where he stands before his books, and one whole walk from there: before the candles at the other wall
const SHELF = -58, CANDLES = SHELF + 108, large = g => (g.size || K) / K, beside = g => Math.round(-STILL.x * large(g))
// He comes out where he wants to be, in the middle of a step, the staff first. x: where he stops
export function* arrives(me, x = SHELF - 5) {
  const {s} = me, seal = {x: x + 4, y: 6 - FAR, rx: 38, ry: 9, k: .1, heat: 1, inside: true}; s.seals = [...s.seals || [], seal]; for (const k of [.3, .55, .8, 1, 1.2]) { seal.k = k; yield 1 }
  const c = s.column = {x: x + 8, y: 4 - FAR, open: 0, rx: 18, high: 24, seed: 1}; me.onSound?.("dark"); for (const [h, rx, n] of [[60, 22, 1], [120, 27, 1], [134, 30, 2]]) { c.high = h; c.rx = rx; yield n }
  s.gone_staff = false; const g = s.goer = {arm: "tome"}, at = t => { g.t = t; g.x = x + (.5 - t) * PACE_OUT; g.staff = stick(t) }; at(.24); s.grown = 1; light(me, 1); for (const [open, i, grown] of [[.3, 13, 1], [.6, 14, .9], [1, 15, .74]]) { Object.assign(c, {open, seed: i}); at(.24 + (i - 12) * .025); s.grown = grown; yield 1 }
  at(.34); me.onSound?.("staff"); me.onFeel?.("tap"); shakes(me, x - 40, .5); dust(me, x - 46, -22, 12, 5); flaps(me, .5); s.blow = [x - 46, -30]; s.wind = 2
  for (let i = 1; i <= 12; i++) { s.grown = .74 * (1 - i / 12); c.open = 1; c.high = 134 - 9 * i; c.rx = 30 + i * .6; c.seed = 3 + (i >> 1); if (i < 11) at(.34 + .016 * i); for (const j of [0, 1]) light(me, 1 - i / 14); if (i > 9) s.column = null; yield 1 }
  s.column = null; s.grown = 0; s.runs = shadows([x, 6 - FAR]).filter((_, i) => i < 6).map(o => ({...o, way: [...o.way].reverse(), k: .3, tail: .3, to: [x, 0]})); me.run((function* () { for (let i = 1; i <= 14; i++) { for (const o of s.runs) { o.k = .3 + .7 * i / 14; o.wide = Math.max(3, o.wide - .5) } seal.heat = 1 - i / 14; yield 1 } s.runs = null; s.seals = null })()); rests(me); g.t = null; g.staff = {...STILL}; g.x = x; yield* faces(me, [.6, .45]); yield P(14)
}
// How far he's turned, picture by picture. The last one is how he stands by himself
function* faces(me, list, each = 1) { const g = me.s.goer; for (const a of list) { if (hurry(me)) break; g.turn = a; yield each } g.turn = null }
// Somebody has sent something: whatever takes its time here ends at once
const hurry = me => !!me.wanted?.()
// The staff goes by itself: it hops. to: where it stands and waits, or null: into his hand
function* hops(me, to) {
  const {s} = me, g = s.goer, hand = {x: g.x + (g.flip ? 1 : -1) * beside(g), y: g.y ?? -FAR, size: .84 * large(g)}, a = to && !s.waits ? hand : {size: .84, ...s.waits}, b = to || hand, n = Math.max(2, Math.round(Math.abs(b.x - a.x) / 26)); g.staff = null; if (to) me.run((function* () { for (const h of [2, 1]) { g.hold = h; yield 3 } g.hold = 0 })())          // his hand opens and sinks
  for (let h = 0; h < n && !hurry(me); h++) { for (let i = 1; i <= 6 && !hurry(me); i++) { const k = (h + i / 6) / n, up = Math.round(9 * Math.sin(Math.PI * i / 6)); s.waits = {x: Math.round(lerp(a.x, b.x, k)), y: Math.round(lerp(a.y, b.y, k)) - up, size: Math.round(50 * lerp(a.size, b.size, k)) / 50, lean: [4, 8, 4, -2, -5, 0][i - 1] * Math.sign(b.x - a.x || 1)}; if (!to && h === n - 1) g.hold = i > 4 ? 2 : i > 1 ? 1 : 0; yield i === 6 ? 2 : 1 } me.onSound?.("staff"); dust(me, s.waits.x, s.waits.y, 4, 3) }
  if (to) s.waits = {...to}; else { s.waits = null; g.hold = undefined; g.staff = {...STILL} }
}
const WAITS = {x: -24, y: -2, size: .9, lean: -3}
// He turns round where he stands, over the side that looks at us. The staff can't change hands, so it hops round him to the other one
function* round(me) {
  const {s} = me, g = s.goer, flip = !g.flip, look = function* () { yield* faces(me, [.2, .1], 2); g.flip = flip; yield* faces(me, [.1, .2], 2) }; if (!g.staff) return yield* look()
  const to = {x: g.x + (g.flip ? -1 : 1) * beside(g), y: g.y ?? -FAR, size: .84 * large(g), lean: 0}; me.run((function* () { yield 4; yield* look() })()); yield* hops(me, to); if (!hurry(me)) for (const h of [1, 2]) { g.hold = h; yield 2 } g.flip = flip; s.waits = null; g.hold = undefined; g.staff = {...STILL}
}
// Walks to x: first he looks that way, then he goes. staff: he wants it with him
function* goes(me, x, {staff = true, ...o} = {}) {          // x: how far to the side, or a whole place, see paces()
  const {s} = me; if (s.shelf) yield* fromBooks(me); const g = s.goer, to = x.x ?? x; if (Math.abs(to - g.x) < 9 && x.y == null) return; if (to > g.x !== !!g.flip) yield* round(me); if (staff && s.waits) yield* hops(me, null); yield* faces(me, [.42, .56], 2); yield* paces(me, x, {each: 3, ...o}); yield* faces(me, [.56, .42], 2)
}
// How he turns away: his heads go first, one drawing ahead of the body. [body, heads, how long]
const TURNS = [[.36, 1, 2], [.75, 1, 2], [1.1, 2, 2], [1.35, 2, 2]]
// From the room to his books: he turns his back to us, by way of his side. And back again. arm: what he has in his hand
function* toBooks(me, o = {}) {
  const {s} = me, g = s.goer, from = g.x; if (g.flip) yield* round(me); for (const [i, [a, r, n]] of TURNS.entries()) { g.turn = a; g.round = r; g.x = lerp(from, SHELF, (i + 1) / 4); if (!hurry(me)) yield n } s.goer = null; const h = s.shelf = {reach: 0, sniff: 0, look: 0, lid: 0, tilt: 0, breath: 0, book: false, ...o, turn: 1.35, round: 3}; for (const [a, r, n] of [[1.35, 3, 2], [1.1, 3, 2], [.95, 0, 2], [.8, 0, 1]]) { h.turn = a; h.round = r; if (!hurry(me)) yield n } return h
}
function* fromBooks(me, arm = "swing", {to = SHELF - 5, each = 2} = {}) {
  const {s} = me, h = s.shelf; if (hurry(me)) each = 1; for (const [a, r] of [[.8, 3], [1.1, 3], [1.35, 3]]) { h.turn = a; h.round = r; yield each } s.shelf = null; const g = s.goer = {x: SHELF, arm}; for (const [i, [a, r]] of [...TURNS].reverse().entries()) { g.turn = a; g.round = r && r - (i > 1 ? 1 : 0); g.x = lerp(SHELF, to, (i + 1) / 4); yield each } g.turn = null; g.round = 0; return g
}
// ---- his book has its place
export function* shelves(me) {
  const {s} = me; yield* hops(me, WAITS); const h = yield* toBooks(me, {reach: 5}); yield 4; h.tilt = 3; for (const [r, n] of [[6, 2], [7, 2], [8, 5]]) { h.reach = r; yield n } h.tilt = 5; const k = s.kept = {out: 1, lit: 5}; h.reach = 9; yield 3; h.reach = 4; h.sniff = 1; yield P(10)
  for (const [out, press, n] of [[.8, 0, 3], [.6, 0, 2], [.4, 1, 2], [.2, 1, 3], [0, 0, 5]]) { k.out = out; h.press = press; yield n } me.onSound?.("laid"); me.onFeel?.("tap"); dust(me, -96, -80, 7, 5, .3); for (let i = 4; i >= 0; i--) { k.lit = i; yield 3 } for (const r of [1, 0]) { h.reach = r; yield 3 } h.tilt = 0; h.sniff = 0; yield P(16)
}
export function* fetches(me) {
  const {s} = me; if (s.goer) { yield* goes(me, SHELF, {each: 2}); if (s.goer.staff) yield* hops(me, WAITS); yield* toBooks(me) } const h = s.shelf; yield 4; for (const r of [1, 9]) { h.reach = r; yield 3 } h.reach = 4; h.tilt = 5; h.sniff = 1; const k = s.kept = {out: 0, lit: 0}; yield 5; for (const [out, lit, n] of [[.2, 1, 3], [.4, 2, 2], [.6, 3, 2], [.8, 4, 2], [1, 5, 6]]) { k.out = out; k.lit = lit; yield n }
  h.reach = 9; yield 3; s.kept = null; for (const [r, n] of [[8, 4], [7, 2], [6, 2], [5, 3]]) { h.reach = r; yield n } h.tilt = h.sniff = 0; yield* fromBooks(me, "tome"); yield 6; if (s.waits) yield* hops(me, null)
}
// ---- back to his chair, from wherever he is. quick: somebody has sent something; then the book flies to him out of the shelf
export function* back(me, {quick = false} = {}) {
  const {s} = me; if (s.shelf) yield* fromBooks(me, "swing", {each: quick ? 1 : 2}); if (!quick && s.waits) yield* hops(me, null); s.goer ||= {x: SHELF - 5}; const g = s.goer, x = g.x, Y = g.y ?? -FAR, seal = {x, y: 6 + Y, rx: Math.round(38 * large(g)), ry: 9, k: .1, heat: 1, inside: true}; g.t = null; g.hold = undefined; g.turn = null; if (g.arm !== "tome") g.arm = "swing"; s.waits = null; g.staff ||= {...STILL}; s.gap = null
  if (quick && s.kept) { s.kept = null; dust(me, -96, -80, 9, 6); g.arm = "tome" } me.stop("stone"); light(me, 1); if (!quick) { for (const y of [2, 5, 6, 6]) { g.staff = {...STILL, y}; yield 2 } } g.staff = {...STILL}; me.onSound?.("strike"); me.onFeel?.("thud"); shakes(me, x, .6); dust(me, x, Y + 7, 18, 8); flaps(me, .7); s.blow = [x, Y - 3]; s.wind = 2; s.seals = [seal]
  const long = quick ? 9 : 20, runs = s.runs = shadows([x, 6 + Y]).filter((_, i) => i !== 6); for (let t = 0; t <= long; t++) { seal.k = Math.min(1.2, .3 + t * .25); s.pale = 1 + .6 * Math.min(1, t / 5); runs.forEach((o, i) => { o.k = clamp((t - i * .3) / (long * .6), 0, 1); o.tail = o.k < 1 ? .5 : .25 }); s.grown = Math.round(24 * clamp((t - 1) / (long - 2), 0, 1) ** .9) / 24; s.flame = t >> 1 & 3; yield 1 }
  s.grown = 1; yield quick ? 1 : 5; s.runs = null; me.onSound?.("gone"); for (const k of [3, 7, 11]) { s.poured = k / 12; yield 1 }
  // and out of the great seal, into the chair
  Object.assign(s, {goer: null, gone_staff: false, away: 0, poured: 11 / 12, up: 0, stands: null, sag: 2, chest: 0}); lap(s)
  const big = {k: 1.2, heat: 1, inside: true, foot: PLANT}; s.seals = [seal, big]; for (const k of [8, 5, 2]) { s.poured = k / 12; yield 1 } s.poured = null; s.wind = 3; s.blow = [0, 0]; s.sag = 4; const n = quick ? 9 : 16; for (let i = 0; i <= n; i++) { s.grown = Math.round(24 * (1 - i / n)) / 24; s.flame = i >> 1 & 3; if (i === 2) s.sag = 2; big.heat = 1 - i / n; seal.heat = Math.max(0, 1 - i / 6); s.pale = lerp(1.6, 1, i / n); light(me, 1 - i / n); yield 1 }
  Object.assign(s, {seals: null, grown: 0, pale: 1}); rests(me)
}
// One leaf, standing: his free hand comes up, takes it by the corner and carries it over the middle. The rest it does alone
function* turns(me, g) {
  for (const n of [1, 2, 3]) { g.takes = n; yield P(2) } for (const [n, l, k] of [[3, .12, 4], [4, .3, 2], [5, .5, 2]]) { g.takes = n; g.leaf = l; yield k }
  me.onSound?.("page"); g.leaf = .72; yield 1; g.takes = 4; g.leaf = .88; yield 1; g.leaf = 0; g.n = (g.n || 0) + 1; yield 2; for (const n of [3, 2, 1, 0]) { g.takes = n; yield P(2) }
}
// ---- walking about. Every one of them ends at once when he's called
export const DO = {
  // to the candles at the other wall. He looks at one until it stands straight
  *candle(me, called) {
    const {s} = me; yield* goes(me, CANDLES, {on: (g, i) => follows(me, g, i), stop: called}); const g = s.goer; if (!g || called()) return; yield* waits(10, called); g.tip = -4; for (const v of [2, 1, 2, 1]) { s.draught[3] = v; yield* waits(5, called) } g.near = 6; yield* waits(16, called); for (const v of [0, -1, 0]) { s.draught[3] = v; yield* waits(4, called) } g.tip = 0; g.near = 0; yield* waits(40, called) },
  // round his chair to the front, as large as he is when he sits there. In the middle he stops and has a look at you, then he goes out of the picture and comes back at the other end of the cave
  *front(me, called) {
    const {s} = me, o = {on: (g, i) => follows(me, g, i), stop: called}; if (s.goer?.x > 0) yield* goes(me, SHELF, o); if (called()) return; yield* goes(me, {x: -84, y: 0, size: 1}, o); if (called()) return; yield* goes(me, {x: -4, y: 3, size: 1}, o); if (called()) return; yield* DO.you(me, called)
    if (called()) return; yield* goes(me, {x: 168, y: 0, size: 1}, o); if (called()) return; const g = s.goer; yield* waits(me.between(20, 50), called); Object.assign(g, {x: 150, y: undefined, size: undefined, flip: false}); if (called()) return; yield* goes(me, CANDLES, o) },
  // up at the flock. Whoever he looks at pretends to be asleep
  *flock(me, called) { const {s} = me, g = s.goer; if (!g) return; for (const t of [4, 8, 12]) { g.tip = t; yield 2 } const o = me.flock.filter(b => b.mode === "hang").sort((a, b) => Math.abs(a.r.x - g.x) - Math.abs(b.r.x - g.x))[0]; if (o) { o.wake = 1; yield* waits(12, called); o.wake = .5; yield* waits(4, called); o.wake = 0; o.push = 1; yield* waits(3, called); o.push = 0 } yield* waits(34, called); g.jaw = .2; yield* waits(5, called); g.jaw = 0; for (const t of [8, 4, 0]) { g.tip = t; yield 2 } },
  // a book from the shelf, another one each time. He leafs through it standing, and puts it back
*book(me, called) {
    const {s} = me; if (s.goer) { yield* goes(me, SHELF, {staff: !s.waits, on: (g, i) => follows(me, g, i), stop: called}); if (called()) return; if (s.goer.staff) yield* hops(me, WAITS); if (called()) return; yield* toBooks(me) } const h = s.shelf; for (const [x, t, n] of [[-1, 0, 8], [-2, 6, 12], [-1, -4, 14]]) { h.sniff = x; h.tilt = t; yield* waits(n, called) }
    if (called()) return; for (const [q, n] of [[1, 4], [2, 9]]) { h.reach = q; yield n } s.gap = true; h.reach = 3; h.book = true; me.onSound?.("page"); dust(me, -101, -66, 6, 4, .3); yield 8; h.reach = 10; yield 4
    const g = yield* fromBooks(me, "small", {to: -69}); yield* faces(me, [.2, 0], 2); Object.assign(g, {flip: true, turn: 0, arm: "read", up: 0, wide: 0, down: 0}); yield 2; for (const [up, wide, down] of [[.4, .1, .3], [.8, .35, .7], [1, .7, 1], [1, 1, 1]]) { Object.assign(g, {up, wide, down, turn: up * .25}); yield 2 } g.nlid = .4
    for (let i = me.between(2, 4); i > 0 && !called(); i--) { yield* waits(me.between(22, 44), called); yield* turns(me, g); if (i === 2) { g.near = 6; yield* waits(14, called); g.near = 0 } }
    if (called()) return; g.nlid = 0; for (const [up, wide, down] of [[1, .7, .7], [.8, .35, .3], [.4, .1, 0], [0, 0, 0]]) { Object.assign(g, {up, wide, down, turn: up * .25}); yield 2 } Object.assign(g, {flip: false, arm: "small", turn: 0}); yield 2; const o = yield* toBooks(me, {reach: 10, book: true}); yield 3; o.reach = 3; yield 5; o.book = false; s.gap = null; o.reach = 2; me.onSound?.("laid"); yield 4; for (const r of [1, 0]) { o.reach = r; yield 3 } yield* waits(14, called) },
  // he stops, and looks at you. The staff taps twice on the stone
  *you(me, called) { const {s} = me, g = s.goer; if (!g) return; yield* faces(me, [.2, .1], 2); g.turn = .02; g.near = -4; yield* waits(30, called); if (g.staff) for (let i = 0; i < 2 && !called(); i++) { for (const y of [2, 3, 0]) { g.staff = {...STILL, y}; yield y ? 2 : 1 } me.onSound?.("staff"); dust(me, g.x + STILL.x, -26, 3, 3); yield 6 } yield* waits(50, called); g.near = 0; yield* faces(me, [.1, .2], 2) }}
// The flock's heads go with him where he walks, also when the chair hides him; the flames bow a little
function follows(me, g, i) { const {s} = me; if (i === 0) flaps(me, .12); for (const o of me.flock) if (o.mode === "hang" && Math.abs(o.r.x - g.x) < 22 && !o.awake) me.run((function* () { o.awake = true; o.wake = .5; o.nod = g.flip ? 1 : -1; yield 14; o.nod = 0; yield 10; o.wake = 0; o.awake = false })()); const at = {4: -71, 5: 72, 2: -108, 3: 112}; for (const k in at) if (Math.abs(at[k] - g.x) < 16) me.run((function* () { for (const [v, n] of [[g.flip ? 1 : -1, 5], [0, 4], [g.flip ? -1 : 1, 3], [0, 1]]) { s.draught[k] = v; yield n } })()) }
// The whole of it. rounds: how many things he does before he takes his book again
export function* about(me, {called = () => false, rounds = 0} = {}) {
  const {s} = me; me.wanted = called; yield* rises(me, called); if (called()) { if (s.up) yield* sits(me); return } yield* grasps(me); yield* leaves(me); yield 8; yield* arrives(me); if (!called()) yield* shelves(me); let last = ""
  for (let n = rounds || me.between(3, 6); n > 0 && !called(); n--) {
    let what; do what = me.pick(["candle", "book", "front", "front", "flock", "you"]); while (what === last); last = what
    if (s.shelf && what !== "book") { yield* fromBooks(me); yield* hops(me, null) } yield* DO[what](me, called); yield* waits(me.between(20, 70), called)
  }
  if (!called()) { yield* fetches(me); yield 6 } yield* back(me, {quick: called()}); if (!called()) { yield P(20); yield* E.opens(me); yield* E.resumes(me) }
}
export const plays = {about: l => l.run((function* () { yield 20; yield* about(l, {rounds: 2}); yield 40 })(), "show"), teleport: l => l.run((function* () { yield* rises(l); yield* grasps(l); yield* leaves(l); yield 8; yield* arrives(l); yield* shelves(l); yield 30 })(), "show"), called: l => l.run((function* () { yield* rises(l); yield* grasps(l); yield* leaves(l); yield 8; yield* arrives(l); yield* back(l, {quick: true}); yield 40 })(), "show")}
