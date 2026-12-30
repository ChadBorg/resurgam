// What they do with a letter. He shuts the book with one hand and lays it down, calls one of the flock, tells it where to go; it tears the air open and brings the letter; he burns it, as far as the copy is.
// Every piece can be played by itself, so that nothing that's being copied ever waits for him.
import {P, ease, way, lerp, clamp} from "./play.js"
import {MAT as M, grain} from "./paint.js"
import {CX, GY, LIE, UNDER} from "./scene.js"
import {set, SIT} from "./room-life.js"
import {low} from "./tome.js"
import {claws} from "./tear.js"
import {slips, bites, ringed} from "./ringed.js"
const TURN = Math.PI * 2, LAP = -34, ELBOW = [55, -54]
export const TEAR = [66, -124], IN = [71, -117]          // where the air is torn, and where a letter hangs over his hand
// ---- the book
export function* shuts(me) {
  const {s} = me, b = s.book, L = s.armL, m = s.mid; while (me.busy.leaf) yield 1; me.hush("mid", "left", "right", "armR"); b.turning = 0
  m.look = 0; m.lid = 1; yield 2; m.read = 0; m.down = .7; m.lid = .4; yield 2; m.down = .35; yield 1; m.down = 0; yield P(12)          // he looks up. Everything waits
  yield* claps(me)
}
export function* claps(me) {
  const {s} = me, b = s.book, L = s.armL; me.held = true; b.wide = 1.06; yield 2; b.wide = 1.12; b.y = -48; Object.assign(L, {half: -.12, wrist: [22, -39]}); yield 3                               // first the other way
  me.onSound?.("slam"); b.y = -49; b.wide = .66; Object.assign(L, {half: .34, wrist: [22, -40]}); yield 1; b.wide = .33; L.half = .66; yield 1
  const down = y => { b.y = y; L.wrist = [22, y] }; Object.assign(b, {edge: true, lean: 2, glow: 0}); L.what = "grasp"; L.half = 0; down(-40); s.wind = 0; s.lowL = 1; blast(me); me.onFeel?.("pulse"); yield 1
  down(-38); yield 3; down(-39); yield 2; down(-40); yield 4; s.lowL = 0
}
// What the wind out of the book gets hold of besides the flames: dust, the hem of his coat, ears, and those who sleep up there
function blast(me) {
  const {s} = me, r = me.rand, {left: l, right: q} = s
  for (let i = 0; i < 54; i++) { const d = r() < .5 ? -1 : 1, top = r() < .4; me.puff(-9 + d * (12 + 2 * r()), top ? -94 + 4 * r() : -88 + 46 * r(), {vx: d * (1.2 + 3.4 * r()), vy: (top ? -1 : -.1) - .7 * r(), g: .035, slow: .87, life: 12 + Math.floor(20 * r()), m: M.bone, lift: -2 + 2.6 * r(), fade: .2}) }
  me.run((function* () { yield 4; for (let i = 0; i < 30; i++) { const d = i % 2 ? 1 : -1; me.puff(-9 + d * (16 + 50 * r()), 3 + 14 * r(), {vx: d * (1 + 1.8 * r()), vy: -.25 - .5 * r(), g: .03, slow: .9, life: 12 + Math.floor(18 * r()), m: M.bone, lift: -2.6 + 2 * r(), fade: .16}) } })())          // and off the slab
  me.run((function* () { yield 3; for (const [v, n] of [[1, 5], [0, 3], [-1, 2], [0, 3], [1, 2], [0, 1]]) { s.hem = v; yield n } })())
  me.run((function* () {                                     // the outer two pull in their necks; the one in the middle doesn't move a hair
    yield 1; Object.assign(l, {lid: 1, ear: .9, x: 3, y: -2, tip: -8, look: 0, jaw: 0}); yield 1; Object.assign(q, {lid: 1, ear: .9, x: 1, y: 1, tip: 8, look: 0, jaw: 0}); yield 9
    l.lid = 0; l.ear = .3; l.x = 4; l.y = -4; yield 3; q.lid = 0; q.ear = .3; q.x = 2; q.y = -1; yield 5; l.ear = 0; l.x = 5; l.tip = -6; yield 4; q.ear = 0; q.x = 3 })())
  for (const o of me.flock) if (o.mode === "hang") { const d = o.r.x < 0 ? -1 : 1, late = 2 + Math.round(Math.abs(o.r.x) / 24); me.run((function* () { yield late; for (const [v, n] of [[2, 2], [5, 4], [3, 2], [-1, 3], [-3, 4], [-1, 3], [2, 4], [1, 3], [-1, 4], [0, 1]]) { o.push = v * d; if (v === 5) o.nod = d; if (v === -1) o.nod = 0; yield n } })()) }
}
// Into his lap: it sinks, the claws let go one after the other, it tips over by its own weight, and his hand comes to lie on it
export function* lays(me) {
  const {s} = me, b = s.book, L = s.armL, at = (x, y) => { b.y = y; L.wrist = [x, y] }; me.held = false; yield P(4); s.mid.down = .2
  for (const [y, n] of [[-39, 2], [-37, 2], [-34, 2], [-31, 1]]) { at(22, y); yield n } at(22, -30); s.sag = 1; me.onSound?.("cloth"); yield 2; s.sag = 2; yield P(4)
  for (const i of [1, 2, 3]) { L.loose = i; yield P(3) }
  L.what = "under"; L.loose = 0; Object.assign(b, {edge: false}); for (const [tip, x, half, w, n] of [[8, -9, .5, [23, -29], 3], [18, -8, .4, [25, -29], 2], [36, -6, .2, [29, -30], 2], [60, -4, 0, [33, -32], 1], [80, -2, 0, [37, -36], 1]]) { Object.assign(b, {tip, x, y: LAP - low(tip)}); L.half = half; L.wrist = w; yield n }
  Object.assign(b, {tip: null, edge: true, lies: true, lean: 0, x: -1, y: LAP}); set(L, [60, -53], [47, -38], "slide"); s.sag = 4; me.onSound?.("laid"); const r = me.rand; for (let i = 0; i < 16; i++) { const d = r() < .5 ? -1 : 1; me.puff(-1 + d * 27, LAP - 1, {vx: d * (.5 + 1.3 * r()), vy: -.3 - .5 * r(), life: 9 + Math.floor(10 * r()), m: M.bone, lift: -2 + 1.6 * r(), fade: .2}) }
  yield 1; set(L, [59, -53], [50, -44], "slide"); s.sag = 3; yield 2; set(L, [59, -54], [48, -52], "rests", {loose: 4}); s.sag = 1; yield 2; s.sag = 2; for (const [e, w, n] of [[[58, -54], [42, -61], 2], [[56, -54], [31, -68], 2], [[55, -54], [21, -68], 3]]) { set(L, e, w, "rests", {loose: 4}); yield P(n) }
  L.wrist = [20, -64]; yield 2; for (const i of [3, 2, 1, 0]) { L.loose = i; yield i > 2 ? 2 : 1 } me.onSound?.("claws"); yield* slips(me)          // with the glove on his hand: that becomes his ring
}
// And up again: round its end, on its foot, and it springs open in his hand
export function* opens(me) {
  yield* bites(me); const {s} = me, b = s.book, L = s.armL; for (const i of [1, 2, 4]) { L.loose = i; yield 1 } for (const [e, w, n] of [[[55, -54], [21, -68], 2], [[56, -54], [31, -68], 2], [[58, -54], [44, -58], 2], [[59, -53], [50, -44], 1], [[60, -53], [47, -38], 1]]) { set(L, e, w, n > 1 ? "rests" : "slide", {loose: 4}); yield P(n) }
  Object.assign(b, {edge: false, lies: false, hot: 0, k: 0}); set(L, UNDER.elbow, [36, -34], "under"); s.mid.down = .5; for (const [tip, x, half, w, sag, n] of [[80, -2, 0, [36, -34], 3, 2], [60, -4, .1, [32, -32], 2, 2], [36, -6, .3, [28, -30], 2, 2], [16, -8, .5, [24, -29], 1, 2]]) { Object.assign(b, {tip, x, y: LAP - low(tip)}); L.half = half; L.wrist = w; s.sag = sag; yield n }
  Object.assign(b, {tip: null, edge: true, lean: 2, x: -9}); L.what = "grasp"; L.half = 0; const at = y => { b.y = y; L.wrist = [22, y] }; at(-30); yield 2; s.sag = 0; for (const y of [-33, -37, -40, -41]) { at(y); yield 2 } at(-40); yield P(5); yield* unfolds(me); me.up = false
}
// It wants to be open: a jerk, a little too far, and still
export function* unfolds(me) {
  const {s} = me, b = s.book, L = s.armL
  Object.assign(b, {edge: false, y: -49, wide: .33, glow: .4}); L.what = "under"; L.half = .66; me.onSound?.("page"); yield 1; b.wide = .8; b.glow = .8; L.half = .2; s.mid.down = 1; yield 1; b.wide = 1.12; L.half = -.12; b.glow = 1.3; yield 3; b.wide = .95; L.half = .05; b.glow = 1; yield 2; b.wide = 1; L.half = 0; yield P(6); s.mid.read = 1; s.mid.lid = .4
}
// ---- one of them comes
export function* reaches(me) {
  const {s} = me, R = s.armR; me.busy.armR = true; set(R, LIE.elbow, [54, -48], "lie", {wide: 1}); yield P(3)
  for (const [e, w, what, n] of [[[60, -54], [59, -56], "lift", 2], [[58, -54], [63, -63], "lift", 1], [[57, -54], [68, -68], "perch", 1]]) { set(R, e, w, what); yield n } s.chest = 1; for (const [w, n] of [[[73, -74], 3], [[72, -72], 1]]) { set(R, ELBOW, w, "perch"); yield P(n) }
}
// It lands: feet first, wings wide. The arm gives, comes up again, lies still. Then it folds its wings, the one by his head first
function* lands(me, b) {
  const R = me.s.armR, down = d => { R.wrist = [72, -72 + d]; b.y = SIT[1] - 11 + d }; Object.assign(b, {x: SIT[0], tilt: 0, fold: 0, look: 0, grip: true, phase: 1.2}); down(0); me.onSound?.("claws"); me.s.lowR = 1; yield 1
  b.phase = 2.2; down(3); yield 1; b.phase = 1.8; down(4); yield 2; b.near = .5; b.phase = 1.4; down(2); yield 2; b.near = 1; b.fold = .3; down(-1); me.s.lowR = 0; yield 2; down(0); b.fold = .75; b.near = .25; yield 2
  Object.assign(b, {mode: "sit", y: SIT[1], hunch: .8, look: 0, ear: 0, fold: 0, near: 0, grip: false}); yield 2; b.hunch = .33; yield 3; b.hunch = 0; me.run((function* () { yield 2; b.blink = 1; yield 3; b.blink = 0 })())
}
export function* comes(me, b, fell) {
  const {s} = me, [x, y] = SIT; me.stop("bat" + b.i); if (fell) { while (b.y > -60 || !b.phase) yield 1; me.stop("circles"); b.under = false } me.run((function* () { yield fell ? 1 : P(16); s.right.look = 2; s.mid.look = .5; yield* reaches(me) })())
  if (!fell) { yield* me.stirs(b); yield* me.drop(b) }
  // it comes round from the side, before the post, not past his heads
  const n = Math.round(17 + Math.abs(b.x - x - 40) / 11), out = b.x > 70 ? [] : [[lerp(b.x, x + 40, .4), b.y + 9], [lerp(b.x, x + 40, .8), b.y + 2]]; yield* me.fly(b, [...out, [x + 46, y - 50], [x + 34, y - 27], [x + 12, y - 19], [x, y - 11]], n, {how: k => (k < .75 ? k * 1.08 : .81 + (k - .75) * .76), last: .9, look: -1})
  s.mid.look = 0; yield* lands(me, b)
}
// The right head tells it something. The middle one goes on looking at you, the left one steals a glance. Then it does something with what it heard
export function* tells(me, b) {
  const {right: r, left: l, mid: m} = me.s, say = [[.4, 3], [.2, 2], [.6, 4], [.2, 2], [0, 5], [.4, 3], [0, 2], [.4, 2], [.6, 3], [.2, 3], [0, 9], [.2, 3], [.4, 4], [0, 4]]
  r.lid = 0; r.look = 1; r.tip = 10; r.x = 4; r.y = 0; yield 3; b.look = -1; yield 2; b.ear = -1; yield 3; me.onSound?.("whisper"); me.run((function* () { yield 14; l.look = -2; l.lid = 0; m.look = .5; yield 28; l.look = 0; l.lid = .5; m.look = 0 })())
  for (const [j, n] of say) { r.jaw = j; r.tip = j > .5 ? 8 : 10; b.nod = j === 0 && n > 7 ? 1 : 0; yield P(n) } b.nod = 1; yield 2; b.nod = 0; r.jaw = 0; r.tip = 8; r.x = 3; r.y = -1; r.look = 0; b.ear = 0
  const o = me.flock.filter(o => o !== b && o.mode === "hang").sort((p, q) => Math.abs(p.r.x - 60) - Math.abs(q.r.x - 60))[me.between(0, 2)]; if (o) me.run((function* () { yield 4; o.wake = .5; yield 26; o.wake = 0 })())          // and one of the others opens an eye: it wasn't he who got the job
  const did = me.between(0, 2); if (did === 0) for (let i = 0; i < 6; i++) { b.x = SIT[0] + (i % 2 ? 1 : -1); b.ear = i % 2 ? 1 : -1; b.blink = 1; yield 1 }                                  // it shakes itself
  else if (did === 1) { b.look = 0; b.blink = 0; yield 5; b.blink = 1; yield 2; b.blink = 0 }                                                                         // it looks at you
  else for (const d of [1, 0, -1]) { b.x = SIT[0] + d; b.nod = d ? 1 : 0; yield 2 }                                                                                                 // it shuffles its feet
  Object.assign(b, {x: SIT[0], ear: 0, blink: 0, look: 0, nod: 0})
}
// ---- through the air
const rip = (me, o) => { me.s.tear = {x: TEAR[0], y: TEAR[1], down: 1, open: 1, hang: 0, own: 0, ...me.s.tear, ...o} }, at = k => { const [x, y] = claws(k); return [TEAR[0] + x, TEAR[1] + y] }
function* heals(me) { for (const [v, h, n] of [[1.05, 1, 2], [.6, -1, 2], [.3, -1, 2], [.1, 0, 2]]) { rip(me, {open: v, hang: h}); yield n } me.s.tear = null; const r = me.rand; for (let i = 0; i < 16; i++) { const [x, y] = at(r()); me.puff(x + 6 * (r() - .5), y, {vx: 1.2 * (r() - .5), vy: -.3 * r(), g: .025, slow: .92, life: 16 + Math.floor(22 * r()), m: M.pelt, lift: 1.7, fade: 0, w: r() < .4 ? 2 : 1}) } }          // the threads pull it together, and black scraps of it sink down
// alone: he isn't here, so it starts from where it flies
export function* leaves(me, b, alone) {
  const {s} = me, R = s.armR, h = s.right; if (!alone) { b.hunch = .7; yield 2; Object.assign(b, {mode: "fly", y: SIT[1] - 13, hunch: 0, phase: 1.5, fold: 0, near: 0, tilt: 0, grip: false}); R.wrist = [72, -75]; yield 1; R.wrist = [72, -73] }
  const [x1, y1] = at(0); h.look = 2; s.mid.look = .5; me.onSound?.("wings"); yield* me.fly(b, [alone ? [lerp(b.x, x1 + 14, .6), Math.max(b.y, y1) + 14] : [SIT[0] + 30, SIT[1] - 34], [x1 + 14, y1 + 6], [x1 + 1, y1 - 6]], alone ? P(14 + Math.abs(b.x - x1) / 12) : P(14), {last: .95}); if (!alone) R.wrist = [72, -72]; b.wide = true; b.mouth = 1; b.phase = 1.4; yield P(5)          // up to where it wants to begin, wings high
  me.onSound?.("tear"); me.onFeel?.("tear"); b.grip = true; for (const [k, open] of [[.22, .15], [.55, .3], [1, .42]]) { const [x, y] = at(k); b.x = x + 4; b.y = y - 9; b.phase = 0; b.tilt = -28; rip(me, {down: k, open}); for (let i = 0; i < 4; i++) me.puff(x + 6 * (me.rand() - .5), y, {vx: 2.4 * (me.rand() - .5), vy: me.rand(), life: 12, m: M.pelt, lift: 1.7}); yield 1 }          // and down, with its whole weight in its claws
  Object.assign(h, {x: 1, ear: .6, lid: 1}); b.mouth = 0; b.wide = b.grip = false; b.tilt = 0; for (const [v, w] of [[.75, 1], [1.12, 1], [1.05, -1], [.96, 0], [1, 0]]) { rip(me, {open: v, hang: w}); b.phase += 1.1; b.x += 3; b.y -= 1; yield 2 } Object.assign(h, {x: 3, ear: 0, lid: 0}); yield P(2)
  yield* me.fly(b, [[88, -104], [96, -122], [84, -134], [76, -130]], 11, {last: 1}); b.away = true; for (const [x, y, big, gone, phase] of [[7, -4, .92, .3, 1], [4, -3, .84, .6, 0], [2, -2, .7, 1, 5.4], [1, -4, .56, 1, 1.2], [0, -8, .4, 1, 0]]) { rip(me, {bat: {x, y, big, gone, phase, nick: b.r.nick || 0}}); yield 1 } rip(me, {bat: null}); yield P(5); yield* heals(me); h.look = 0; s.mid.look = 0
}
// It comes back with the letter in its claws, and it's heavy. Behind it now is the place the letter comes from
// alone: nobody holds out a hand, so it carries the letter to the seat of the chair, lays it down on the book and leaves it there
export function* brings(me, b, count = 1, from = "box", already = 0, alone) {
  const {s} = me, R = s.armR; s.from = from; s.right.ear = -.6; s.right.look = 2; s.mid.look = .6; me.onSound?.("tear"); for (const [v, w, n] of [[.1, 0, 2], [.3, 0, 2], [.24, 0, 2], [.8, 1, 2], [1.12, 1, 2], [1, -1, 2]]) { rip(me, {open: v, hang: w, own: 1}); yield n } rip(me, {hang: 0}); s.right.ear = 0; yield P(3)
  const held = () => { s.letter = {x: CX + Math.round(b.x), y: GY + Math.round(b.y) + 23, count, burnt: already} }; if (!alone) me.run((function* () { for (const [e, w, what, half, n] of [[ELBOW, [73, -75], "perch", 0, 1], [[56, -54], [69, -78], "edge", 0, 2], [ELBOW, [66, -80], "take", .4, 1], [ELBOW, [66, -79], "take", 0, 12], [ELBOW, [64, -83], "take", 0, 2], [ELBOW, [62, -87], "take", 0, 1]]) { set(R, e, w, what, {half}); yield n } })())
  for (const [x, y, big, gone, phase] of [[0, -8, .4, 1, 0], [1, -5, .56, 1, 1.2], [2, -3, .7, 1, 2.4], [4, -4, .84, .6, 0], [7, -6, .92, .3, 1.2]]) { rip(me, {bat: {x, y, big, gone, phase, grip: 1, count, nick: b.r.nick || 0}}); yield 1 }
  rip(me, {bat: null}); Object.assign(b, {away: false, x: TEAR[0] + 9, y: TEAR[1] - 8, big: .92, fold: 0, look: 0, phase: 2.2, grip: true, tilt: 0}); held(); yield 1; me.run((function* () { yield 6; yield* heals(me) })())
  me.onSound?.("wings"); if (alone) return yield* lays_down(me, b, held); const go = way([[b.x, b.y], [87, -146], [80, -152], [IN[0], IN[1] - 26]]); for (let i = 1; i <= 17; i++) { const [x, y] = go(ease.both(i / 17)); b.phase += TURN / 5; b.x = x; b.y = y - 2.4 * Math.sin(b.phase); held(); yield 1 }
  b.grip = false; for (const d of [0, 1, 2, 3]) { s.letter.x = CX + IN[0]; s.letter.y = GY + IN[1] - 3 + d; b.y -= 1; b.phase += TURN / 6; yield 1 } set(R, ELBOW, [62, -87], "take", {half: .5}); me.onSound?.("paper"); yield 1; set(R, ELBOW, [62, -88], "grip"); yield 1; s.letter.y = GY + IN[1]; R.wrist = [62, -89]; s.mid.look = .5; s.right.look = 0
}
export const ON = [2, -71]          // where the middle of a letter is that lies on the shut book on the seat
export function* lays_down(me, b, held) {
  const {s} = me, go = way([[b.x, b.y], [70, -146], [34, -132], [ON[0] + 5, ON[1] - 44], [ON[0], ON[1] - 27]]); for (let i = 1; i <= 26; i++) { const [x, y] = go(ease.both(i / 26)); b.phase += TURN / (i > 18 ? 5 : 6); b.x = x; b.y = y - 2.2 * Math.sin(b.phase); held(); yield 1 }
  const l = s.letter, x = ON[0]; b.grip = false; for (const y of [-3, -1, 0]) { s.letter = {...l, x: CX + x, y: GY + ON[1] + y}; b.y -= 1; b.phase += TURN / 6; yield 1 } me.onSound?.("paper"); s.letter = null; s.seat = {...s.seat, letter: {...l, x, y: ON[1]}}; yield 1; b.y -= 2; b.phase += TURN / 6; yield 1
}
// ---- the fire. how() says how far the copy is, 0 to 1, and is asked in every moment: the letter and the signs on the book read the same number. It never runs ahead of the copy, and it takes its time
// when a small one is long done. When nothing comes any more the flame sinks and waits. null: the copy broke off; then it goes out, and what's left of the letter is left
export function* burns(me, from, how) {
  const {s} = me, b = s.book, l = s.letter; s.from = from; me.hurry = true; s.right.lid = .5; me.onSound?.("lit"); me.onFeel?.("crackle"); for (const v of [.3, .1, .6, .4, 1.2, 1]) { s.fire = v; yield 1 }
  const takes = i => (function* () { yield 4 + Math.round(12 * grain(i, 3)); for (const [v, n] of [[1, 1], [0, 2], [1, 2], [0, 1], [1, 1]]) { s.tint[i] = v; yield n } })(); for (let i = 0; i < 9; i++) me.run(takes(i)); s.ring = [0, 0, 0]; let k = l.burnt, still = 0
  for (let t = 0; k < 1; t++) {
    const v = how(); if (me.called) return "called"; if (v == null) return yield* breaks(me, l); const to = Math.min(clamp(v, 0, 1), k + (k < .95 ? 1 / 44 : 1 / 150)); still = to > k ? 0 : still + 1; k = Math.max(k, to); s.fire = still > 60 ? Math.max(.45, s.fire - .02) : Math.min(1, s.fire + .05)
    l.burnt = k; b.k = k * 5; b.hot = k > .001 ? 1 : 0; s.ring = [k, Math.min(1, t / 8), 0]; if (t % (still > 60 ? 11 : 5) === 0) flake(me, l); yield 1 }
  // done: only half of the seal is left. It breaks, all five signs flare, and the fire sinks into them
  s.letter = {...l, burnt: 1, broke: true}; const r = me.rand; for (let i = 0; i < 22; i++) { const a = TURN * i / 22, v = 1.1 + 2.1 * r(); me.puff(l.x - CX + 4 * Math.cos(a), l.y - GY + 2 + 4 * Math.sin(a), {vx: v * Math.cos(a), vy: v * Math.sin(a) - .9, g: .12, slow: .95, floor: 194 + 12 * r(), life: 26 + Math.floor(26 * r()), m: M.wax, lift: -1 + 2.4 * r(), fade: .02, w: i % 3 ? 1 : 2, h: i % 3 === 1 ? 1 : 2}) }
  b.hot = 2; b.k = 5; s.ring = [1, 1, 0]; me.onSound?.("done"); me.onFeel?.("pulse"); for (const v of [1.4, 1.25, 1, .8, .55, .4, .22, .1]) { s.fire = v; flake(me, l); yield 2 } s.fire = 0; s.letter = null; b.hot = 1; me.hurry = false; s.right.lid = 0
  for (let i = 0; i < 16; i++) flake(me, l)
}
// Somebody opens the app while a copy is under way: then he's been at it for a while. The book lies in his lap, the letter burns, and it has burnt as far as the copy is. With the glove: it has long been his ring, his bare fingers hold the letter
export function midway(me, count, from, already) {
  const {s} = me; me.hush("mid", "left", "right", "armR"); Object.assign(s.book, {edge: true, lies: true, lean: 0, x: -1, y: LAP, glow: 0, k: already * 5}); set(s.armL, [55, -54], [20, -64], "rests"); set(s.armR, ELBOW, [62, -89], "grip"); Object.assign(s.mid, {down: .2, read: 0, lid: .4, look: .5})
  s.sag = 2; s.chest = 1; s.from = from; s.letter = {x: CX + IN[0], y: GY + IN[1], count, burnt: already}; if (s.wears) ringed(s)
}
// The fire chokes. He looks at what's left, and lets it fall to pieces
function* breaks(me, l) {
  const {s} = me, b = s.book, r = me.rand; for (const [v, n] of [[.5, 2], [.8, 1], [.3, 3], [.45, 2], [.12, 3]]) { s.fire = v; s.ring = [l.burnt, v, 0]; b.hot = v > .4 ? 1 : 0; yield n } s.fire = 0; b.hot = 0; b.k = 0; s.ring = null; me.hurry = false; s.right.lid = 0; s.right.look = 1; s.mid.look = 1; yield P(34)
  set(s.armR, ELBOW, [62, -88], "take"); yield 2; s.letter = null; scraps(me, ...IN); s.right.look = 0; yield P(10)
}
export function scraps(me, x, y) {
  const r = me.rand; for (let i = 0; i < 46; i++) me.puff(x + 34 * (r() - .5), y + 18 * (r() - .5), {vx: .8 * (r() - .5), vy: .2 * r(), g: .03, slow: .97, floor: 192 + 12 * r(), life: 50 + Math.floor(50 * r()), m: r() < .4 ? M.sheet : M.char, lift: r() < .5 ? -1.6 : 1.4, fade: .01, w: r() < .3 ? 2 : 1})
}
const flake = (me, l) => { const r = me.rand; me.puff(l.x - CX + 30 * (r() - .5), l.y - GY + 8 * (r() - .5), {vx: .5 * (r() - .5), vy: -.5 - .6 * r(), g: .018, slow: .97, floor: 196 + 10 * r(), life: 40 + Math.floor(50 * r()), m: r() < .3 ? M.ember : M.char, lift: r() < .3 ? .6 : 1.6, fade: .02}) }
// Everything goes back to where it was: the glow leaves the book from the last sign to the first, the candles find their own colour one after the other
export function* cools(me) {
  const {s} = me; fades(me)
  const R = s.armR; yield P(7); set(R, ELBOW, [62, -88], "take", {half: .5}); yield 1; R.half = 0; yield P(7); for (const [e, w, what, n] of [[[56, -54], [68, -80], "edge", 2], [[57, -54], [69, -69], "perch", 1], [[58, -54], [63, -62], "lift", 2], [[60, -54], [59, -56], "lift", 1], [LIE.elbow, [54, -48], "lie", 3]]) { set(R, e, w, what, what === "lie" ? {wide: 1} : {}); if (what === "perch") s.chest = 0; yield what === "lie" ? P(n) : n } set(R, LIE.elbow, LIE.wrist, "lie"); me.busy.armR = false; s.mid.look = 0
}
export function fades(me, far = 1) {          // far: how far it had burnt
  const {s} = me, b = s.book; me.run((function* () { for (const v of [.8, .6, .3, 0]) { s.ring = [far, v, 0]; yield 6 } s.ring = null })()); me.run((function* () { yield 10; for (let i = 0; i <= 26; i++) { b.k = 5 * far * (1 - i / 26); yield 2 } b.hot = 0; b.k = 0 })())
  for (let i = 0; i < 9; i++) me.run((function* () { yield 66 + Math.round(44 * grain(i, 8)); for (const [v, n] of [[0, 1], [1, 3], [0, 2], [1, 1], [0, 1]]) { s.tint[i] = v; yield n } })())
}
// It flies home, up and before the post, on the side where the letter isn't; turns over in the air, gets hold of its place with its feet and shuts its eyes. He waits for that before he lights anything
export function* returns(me, b) {
  if (b.r.top) { yield* me.fly(b, [[lerp(b.x, b.r.x, .5), b.y - 14], [b.r.x, -GY - 30]], 22, {last: 1}); me.flock.splice(me.flock.indexOf(b), 1); me.onGone?.(b.r.x); return }          // back up to where it came from
  const r = b.r, h = r.deep || 4, y = r.y + h - GY, x = r.x, side = x < IN[0] ? -1 : 1, near = Math.abs(x - IN[0]) < 40, {right: q} = me.s; q.look = 2; me.onSound?.("wings", .7)
  yield* me.fly(b, near ? [[lerp(b.x, x + 14 * side, .55), b.y - 9], [x + 15 * side, y + 14], [x + 9 * side, y + 27], [x, y + 30]] : [[lerp(b.x, x, .35), b.y - 8], [lerp(b.x, x, .8), y + 36], [x, y + 30]], Math.round(14 + Math.abs(b.x - x) / 10), {last: .92})
  const d = x > 0 ? 1 : -1; for (const [t, dy, fold] of [[40 * d, 24, 0], [98 * d, 19, .3]]) { b.tilt = t; b.y = y + dy; b.fold = fold; yield 1 } Object.assign(b, {down: true, tilt: 0, fold: .8, y: y + 17}); yield 1; b.fold = 1; yield 1; me.onSound?.("claws")
  Object.assign(b, {mode: "hang", down: false, sway: 4 * d, push: 0, nod: 0, wake: 1, loose: false, drop: 0, fold: 0}); if (r.on) me.run(me.springs(r.on)); for (const [v, wake] of [[4, 1], [1, 1], [-3, .5], [-4, .5], [-1, 0]]) { b.sway = v * d; b.wake = wake; yield 2 } q.look = 0; me.run((function* () { for (const v of [2, 2, 0, -1, 0]) { b.sway = v * d; yield 3 } yield* me.hanging(b) })(), "bat" + b.i)
}
export function* resumes(me) { const {s} = me; me.busy = {}; Object.assign(s.left, {lid: .5, ear: 0, look: 0, x: 5, y: -4, tip: -10}); Object.assign(s.right, {lid: 0, ear: 0, look: 0, x: 3, y: -1, tip: 8, jaw: 0}); me.run(me.reading(), "mid"); me.run(me.dozing(), "left"); me.run(me.watching(), "right"); me.run(me.drumming(), "armR") }
// ---- a bat out of the other screen: it let go up there and falls in here, at the same place, as fast as it was. It circles round the old post until he has a hand free
export function stranger(me, {x, n = 0}) {
  const r = {kind: "short", x: clamp(x, -112, 112), y: -40, top: true}, b = {i: me.flock.length, r, mode: "fly", sway: 0, push: 0, nod: 0, wake: 1, x: r.x, y: -GY - 24, fold: 1, near: 0, big: .92, phase: 1.6, down: true, tilt: 0, look: 0}; me.flock.push(b)
  for (let i = 0; i < Math.min(6, n * 2); i++) me.puff(r.x + 9 * (me.rand() - .5), -GY - 4 * i, {vy: 4 + 2 * me.rand(), vx: 0, g: .3, slow: .99, floor: 186 + 18 * me.rand(), life: 70, m: M.cwax, lift: 1, w: 1, h: 2}); return b          // the drops of wax that came with it
}
export function* circles(me, b) {
  for (const d of [15, 17]) { b.y += d; yield 1 } b.down = false; b.tilt = b.x > 40 ? -98 : 98; b.fold = .75; b.y += 14; yield 1; b.tilt *= .5; b.fold = .25; b.y += 9; yield 1; b.tilt *= .4; b.fold = 0; b.phase = 1.2; b.y += 4; yield 2; yield* me.fly(b, [[lerp(b.x, 96, .5), b.y + 12], [104, -118]], 14)
  for (let a = 0; ; a += Math.PI * 2 / 46) { const x = 82 + 24 * Math.cos(a), y = -116 - 15 * Math.sin(a) - 5 * Math.sin(a * 2.3), dx = x - b.x; b.phase += TURN / 7; b.x = x; b.y = y - 1.4 * Math.sin(b.phase); b.tilt = clamp(dx * 7, -32, 32); b.under = Math.sin(a) > .25; b.look = -1; yield 1 }
}
// ---- when nothing is asked of him: he lays the book down, puts his arms on the chair, and looks at you
// He shuts it without a sound
export function* closes(me) {
  const {s} = me, b = s.book, L = s.armL, m = s.mid; while (me.busy.leaf) yield 1; me.hush("mid", "armR"); b.turning = 0; set(s.armR, LIE.elbow, LIE.wrist, "lie"); m.look = 0; m.lid = 1; yield 3; m.lid = .4; for (const [w, h] of [[.8, .2], [.55, .45], [.33, .66]]) { b.wide = w; b.glow = w; L.half = h; yield 3 } Object.assign(b, {edge: true, lean: 2, glow: 0, y: -40}); L.what = "grasp"; L.half = 0; yield P(8)
}
export function* idles(me) {
  const {s} = me, L = s.armL, m = s.mid; yield* closes(me); yield* lays(me)
  yield P(14); for (const i of [1, 2, 4]) { L.loose = i; yield 2 } for (const [e, w, n] of [[[55, -54], [22, -68], 3], [[57, -54], [36, -66], 3], [[59, -55], [46, -61], 2]]) { set(L, e, w, n > 2 ? "rests" : "swing", {loose: 4}); yield n } set(L, [60, -56], [53, -52], "lie", {wide: 1}); yield 2; set(L, [59, -54.4], [52.4, -46.6], "lie", {wide: 1}); yield 3; L.wrist = [52.4, -45.6]; m.read = 0; m.down = 0; m.lid = 0
}
// called: somebody wants him after all. He nods no further, and is only asleep if a head has sunk already
export function* sleeps(me, called = () => false) {
  const {s} = me, still = function* (n) { while (n-- > 0 && !called()) yield 1; return called() }; me.dozes = true
  try {
    if (!s.book.edge) yield* idles(me); me.hush("left", "right", "armR", "mid"); if (yield* still(P(60))) return
    me.asleep = true; for (const [d, l] of [[.3, .5], [.6, .5], [1, 1]]) { s.mid.down = d; s.mid.lid = l; if (yield* still(14)) return } for (const [h, tip] of [[s.right, 12], [s.left, -14]]) { h.lid = .5; if (yield* still(10)) return; h.tip = tip; h.y = h === s.left ? -3 : 0; h.lid = 1; if (yield* still(16)) return }
  } finally { me.dozes = false }
}
// somebody wants him: the Nose's ear is up at once, whatever his hands are still at
export function* pricks(me) { const h = me.s.right, n = me.dozes ? 2 : 1; h.lid = 0; h.ear = -.6; yield 6 * n; yield* sinks(h, n) }          // while he dozes and is wanted two moments go into one picture
const sinks = function* (h, n = 1) { for (const e of [-.36, -.14]) { h.ear = e; yield n } h.ear = 0 }          // up in a fright, down like an ear
export function* lifts(me) { const {s} = me; me.asleep = false; me.hush("left", "right", "mid"); s.right.lid = 0; s.right.ear = -.6; s.right.tip = 6; yield 5; yield* sinks(s.right); s.mid.lid = .4; s.mid.down = .5; yield 4; s.left.lid = .5; s.left.tip = -10; s.left.y = -4; s.mid.down = 0; s.mid.lid = 0 }
export function* wakes(me) { yield* lifts(me); yield P(26); yield* takesUp(me); yield* resumes(me) }
// From the arm of the chair back to the book
export function* takesUp(me) { const L = me.s.armL; if (L.what === "lie") for (const [e, w, what, n] of [[[60, -56], [53, -52], "lie", 2], [[59, -55], [46, -61], "swing", 2], [[57, -54], [36, -66], "rests", 3], [[55, -54], [22, -67], "rests", 3]]) { set(L, e, w, what, what === "lie" ? {wide: 1} : {loose: 4}); yield P(n) } yield* opens(me) }
// ---- one after the other, to look at
function* send(me, {from = "box", who = 5, long = 110} = {}) {
  const b = me.flock[who]; yield* shuts(me); yield* lays(me); yield P(3); yield* comes(me, b); yield* tells(me, b); yield* leaves(me, b); yield P(26); yield* brings(me, b, 1, from); yield* returns(me, b); yield 4
  let t = 0; const how = () => { t++; const k = t / long; return k < .35 ? k * .8 : k < .6 ? .28 + (k - .35) * 1.6 : .68 + (k - .6) * .8 }; yield* burns(me, from, how); yield* cools(me); yield P(8); yield* opens(me); yield* resumes(me)
}
export const plays = {
  first: l => l.run((function* () { l.stop("mid"); yield* l.line(); yield* l.line(); yield* l.leaf(); l.s.mid.look = -1; yield 14; l.s.mid.look = 0; yield 10; yield* send(l); yield 60 })(), "show"),
  slam: l => l.run((function* () { yield 6; yield* shuts(l); yield* lays(l); yield 20; yield* opens(l); yield 10 })(), "show"),
  bat: l => l.run((function* () { l.s.mid.read = 0; l.s.mid.down = 0; yield* comes(l, l.flock[5]); yield* tells(l, l.flock[5]); yield* leaves(l, l.flock[5]); yield 10; yield* brings(l, l.flock[5]); yield* returns(l, l.flock[5]) })(), "show")}
