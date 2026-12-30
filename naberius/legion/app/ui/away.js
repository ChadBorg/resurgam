// There's only one Naberius. When he's wanted on another device he goes: the book claps shut in his hand, the air behind him tears open from the top to the floor, he goes in, and it closes over him. What he held drops onto the seat.
// Then the chair is empty, and everything else in the room lives on: the flames, the flock, the staff in its crack. He comes back the same way. It takes less than two seconds: he's already sitting over there.
import {P, ease, way} from "./play.js"
import {MAT as M, grain} from "./paint.js"
import {CX, GY, LIE, SEAT} from "./scene.js"
import {set} from "./room-life.js"
import * as E from "./errand.js"
import {low} from "./tome.js"
import {middle} from "./rent.js"
import {ringed, hurries} from "./ringed.js"
const TURN = Math.PI * 2, LAP = -34
const rent = (me, o) => { me.s.rent = {down: 1, open: 1, hang: 0, own: 1, holds: 0, ...me.s.rent, ...o} }
// The threads pull it together, and black scraps of it sink down
const scraps = me => { const r = me.rand; for (let i = 0; i < 34; i++) { const [x, y] = middle(r()); if (y < 4) me.puff(x + 9 * (r() - .5), y, {vx: 1.6 * (r() - .5), vy: -.3 * r(), g: .025, slow: .92, floor: 194 + 12 * r(), life: 18 + Math.floor(30 * r()), m: M.pelt, lift: 1.7, fade: 0, w: r() < .4 ? 2 : 1}) } }
// Every flame leans to where the air goes, and those who hang near it sway
const draught = (me, much) => { const {s} = me; for (let i = 0; i < 9; i++) s.draught[i] = much * [1, -1, 1, -1, 1, -1, -1, -1, 1][i] }
const sways = me => { for (const o of me.flock) if (o.mode === "hang") { const d = o.r.x < 0 ? 1 : -1; me.run((function* () { yield 1 + Math.round(Math.abs(o.r.x) / 40); for (const [v, n] of [[2, 2], [4, 3], [2, 2], [-1, 3], [-2, 4], [1, 4], [0, 1]]) { o.push = v * d; yield n } })()) } }
// As he sits with the shut book in his lap
export function lap(s) {
  Object.assign(s, {away: false, sag: 2, lowL: 0, lowR: 0, chest: 0, hem: 0}); Object.assign(s.book, {none: false, edge: true, lies: true, lean: 0, tip: null, x: -1, y: LAP, k: 0, hot: 0, glow: 0, wide: 1, turning: 0}); set(s.armL, [55, -54], [20, -64], "rests"); set(s.armR, LIE.elbow, LIE.wrist, "lie")
  Object.assign(s.mid, {read: 0, down: .2, lid: .4, look: 0}); Object.assign(s.left, {lid: 0, ear: 0, look: 0, x: 5, y: -4, tip: -8, jaw: 0}); Object.assign(s.right, {lid: 0, ear: 0, look: 0, x: 3, y: -1, tip: 8, jaw: 0})
}
// Nobody in the chair, from the beginning on: somebody opens the page while he's elsewhere
export function empty(me, at) { const {s} = me; me.up = true; s.from = at || s.from; me.hush("mid", "left", "right", "armR"); s.away = true; s.lone = 1; Object.assign(s.book, {none: true, glow: 0}); s.seat = {}; if (s.wears) ringed(s) }
// It has slipped out of his hand: a moment in the air, down onto its end, over by its own weight, and it lies. flat: it lay in his lap
function* drops(me, flat) {
  const {s} = me, S = s.seat; if (flat) { yield 1; for (const y of [-33, SEAT + 1]) { S.y = y; yield 1 } }
  else { yield 1; for (const [y, up] of [[-39, 2], [-36, 3], [SEAT, 4]]) { Object.assign(S, {y, up}); yield 1 } me.onSound?.("claws"); yield 1; for (const [tip, x, n] of [[8, -9, 2], [18, -8, 2], [36, -6, 2], [60, -4, 1], [80, -2, 1]]) { Object.assign(S, {up: 0, tip, x, y: SEAT - low(tip)}); yield n } Object.assign(S, {tip: null, x: -1, y: SEAT + 1}) }
  me.onSound?.("laid"); me.onFeel?.("tap"); const r = me.rand; for (let i = 0; i < 18; i++) { const d = r() < .5 ? -1 : 1; me.puff(-1 + d * 27, SEAT - 1, {vx: d * (.5 + 1.3 * r()), vy: -.3 - .5 * r(), life: 9 + Math.floor(10 * r()), m: M.bone, lift: -2 + 1.6 * r(), fade: .2}) } yield 1; S.y = SEAT - 1; yield 2; S.y = SEAT
}
// at: where to. letter: he had one in his hand
export function* goes(me, at, letter) {
  const {s} = me, {left: l, right: r, mid: m} = s, b = s.book; me.up = true; me.asleep = false; me.hurry = false; while (me.busy.leaf) yield 1; me.hush("mid", "left", "right", "armR"); s.from = at || s.from; b.turning = 0; s.armR.tap = -1; me.run(hurries(me), "iron")          // the glove doesn't go with him, only the ring
  // he's called: the one who watches hears it first
  r.lid = 0; r.look = 2; r.ear = -.6; r.tip = 6; yield 3; m.read = 0; m.lid = 1; l.lid = 0; l.ear = -.6; l.tip = -8; yield 2; m.lid = .4; m.look = 0; m.down = b.edge ? .1 : .5; yield 1; m.down = 0; yield letter ? 1 : 4
  const flat = b.edge; if (!flat) { me.run(E.claps(me)); yield 11 }          // the wind out of the book hasn't settled yet when the air gives way
  l.tip = -8; r.tip = 8; me.onSound?.("tear"); me.onFeel?.("tear"); sways(me)
  for (const [down, open] of [[.36, .04], [.7, .08], [1, .12]]) { rent(me, {down, open}); yield 1 } draught(me, 1); s.hem = 1; Object.assign(l, {ear: .7, lid: 1}); Object.assign(r, {ear: .7, lid: 1})
  for (const [open, hang, n] of [[.3, 1, 1], [.72, 2, 1], [1.05, 2, 2], [.98, -1, 2], [1, 0, 1]]) { rent(me, {open, hang}); yield n } l.lid = r.lid = 0; m.down = .3; yield 3; m.down = 0; yield 2; if (!flat) s.armL.loose = 1; yield 1; if (!flat) s.armL.loose = 3; yield 1; me.held = false          // a nod: he'll be back
  // his claws come off the edge, the hand sinks away from behind the book, and it stays where it is
  if (letter) set(s.armR, [55, -54], [62, -87], "take", {half: .5}); if (!flat) for (const [w, half] of [[[23, -36], .5], [[27, -30], .3]]) { Object.assign(s.armL, {what: "under", loose: 0, half, wrist: w}); yield 1 }
  // it closes over him, like cloth: slowly at first, faster, and then the last threads hold. One eye looks out, shuts, looks again; then it snaps, and the book falls
  s.seat = flat ? {front: 1, x: b.x, y: LAP} : {front: 1, x: b.x, y: b.y, up: 2}; b.none = true; if (!flat) Object.assign(s.armL, {half: .1, wrist: [30, -26]}); draught(me, 2); me.onSound?.("cloth")
  for (const [open, hang, dim, lid] of [[.98, 1, 0], [.92, 1, .5], [.76, 2, 1], [.48, 2, 1], [.25, 3, 1], [.19, 1, 1], [.2, 0, 1], [.2, 0, 1, 1], [.2, -1, 1, 1], [.2, 0, 1], [.2, 0, 1], [.21, 1, 1], [.08, 3, 1]]) { rent(me, {open, hang, dim, holds: 1}); m.lid = lid || .4; yield 1 }
  const dropped = me.run(drops(me, flat)); me.run((function* () { for (let i = 1; i <= 24; i++) { s.lone = i / 24; yield 1 } })()); s.away = true; for (const down of [1, .75, .4]) { rent(me, {open: .06, holds: 0, down}); yield 1 } s.rent = null; scraps(me); draught(me, 0); Object.assign(s, {sag: 0, hem: 0, chest: 0, lowL: 0, lowR: 0}); yield* me.until(dropped); s.seat.front = 0; yield 6
}
// The letter that hung in his hand: it hangs there a moment longer, sinks, and one of them has it before it's down. b is already on its way
export function* catches(me, b, letter) {
  const {s} = me, [x0, y0] = E.IN; yield* me.stirs(b); yield* me.drop(b); let l = {...letter}, caught = false; const at = (x, y) => { s.letter = {...l, x: CX + Math.round(x), y: GY + Math.round(y)} }; let y = y0, x = x0
  const sinks = me.run((function* () { while (!s.rent?.holds && !s.away) yield 1; for (let t = 0; !caught; t++) { y = y0 + Math.min(34, .1 * t * t); x = x0 - 5 * Math.sin(t / 4); at(x, y); yield 1 } })())
  while (!s.rent?.holds && !s.away) { b.phase += TURN / 6; yield 1 } yield* me.fly(b, [[(b.x + x0) / 2 + 12, y0 - 30], [x0 - 2, y0 - 14]], P(13), {last: .8}); for (let i = 0; i < 40 && Math.hypot(b.x - x, b.y + 23 - y) > 4; i++) { b.phase += TURN / 6; b.x += Math.max(-5, Math.min(5, x - b.x)); b.y += Math.max(-7, Math.min(7, y - 23 - b.y)); yield 1 }
  caught = true; me.stopIt(sinks); b.grip = true; const held = () => at(b.x, b.y + 23); held(); me.onSound?.("paper"); yield 1; b.y += 4; held(); yield 1; while (!s.away || s.seat?.front) { b.phase += TURN / 6; b.y += .8 * Math.sin(b.phase); held(); yield 1 } yield* E.lays_down(me, b, held); yield* E.returns(me, b)
}
// ---- and back. letter: {count, from, already}: one that isn't through yet; he takes it into his hand
export function* comes(me, letter) {
  const {s} = me, {left: l, right: r, mid: m} = s; me.onSound?.("tear"); me.onFeel?.("tear"); rent(me, {down: 1, open: .06, hang: 0}); sways(me); draught(me, -1); yield 1; const was = s.seat; lap(s); if (s.wears) ringed(s); if (letter) { E.midway(me, letter.count, letter.from, letter.already); s.letter.within = true } Object.assign(l, {ear: .7}); Object.assign(r, {ear: .7}); m.down = 0
  for (const [open, hang] of [[.14, 1], [.34, 2], [.62, 2], [.88, 2], [1.05, 1]]) { rent(me, {open, hang, holds: 1, dim: 1}); s.lone = Math.max(0, 1 - open); yield 1 } s.lone = 0; if (s.seat === was) s.seat = null; rent(me, {holds: 0}); if (letter) s.letter.within = false; yield 3
  for (const [open, hang, down] of [[.9, -1, 1], [.66, -1, 1], [.4, -2, 1], [.2, -1, 1], [.08, 0, 1], [.05, 0, .66], [.05, 0, .3]]) { rent(me, {open, hang, down}); yield 1 } s.rent = null; scraps(me); draught(me, 0); me.onSound?.("cloth"); s.sag = 4; yield 1; s.sag = 1; yield 2; s.sag = 2; for (const h of [r, l]) { h.ear = -.4; yield 3; h.ear = 0 } m.lid = 1; yield 2; m.lid = .4; yield P(6)
}
// The copy broke off: what lies there falls to pieces
export function* crumbles(me) { const l = me.s.seat?.letter; if (!l) return; me.s.seat.letter = null; E.scraps(me, l.x, l.y); yield 12 }
