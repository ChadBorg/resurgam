// The glove his gun has become stays on him (has.js), on the hand that turns the pages. But only while he sits there with his book open: as soon as he shuts it, for a letter, for his walk, for his sleep, it creeps off his hand and becomes the ring on a finger of the other one, and when he opens it again it creeps back and bites into his arm. A second each.
// So no other scene has to know of the glove: whoever begins with the shut book on his lap finds him with the ring, as if he had made it out of his staff. How each picture of the two ways is drawn is in creeps.js and worn.js; here is only what happens when.
//   s.wears: the glove is his. Then either s.iron is there, the glove on his hand, or s.band, the ring. And the place of his staff is empty (s.gone_staff)
import {has} from "./has.js"
import {set} from "./room-life.js"
import {LIE} from "./scene.js"
import {Hand, soft} from "./change.js"
import {his, stands} from "./fused.js"
import {rests} from "./great.js"
import {ringAt} from "./naberius.js"
const lerp = (a, b, k) => a + (b - a) * k
// So long is the way, as creeps.js counts it: from this picture on it's the ring alone
export const OFF = 24, RING = 21, LIT = .6
const iron = o => ({lit: LIT, ...o}), ringing = n => (n < RING + 1 ? {lit: .4, crack: 3} : n < RING + 2 ? {lit: .3, crack: 2} : {lit: .2, crack: 0})
// Picture n of the way off his hand. at: where the ring sits on his other one, from the middle of him
const shows = (s, n, at) => { if (n < RING) { s.iron = iron({off: n, to: at, ...(n > 0 && n < 3 && {open: n / 2})}); s.band = null } else { s.iron = null; s.band = ringing(n) } }
const place = s => { const r = ringAt(s.armL); return [-Math.abs(r.x), r.y] }
// He has it as the ring at once: nobody sees him just now
export const ringed = s => { s.iron = null; s.band = ringing(OFF); s.gone_staff = true }
// His hand comes up from the arm of the chair to the other one, which lies on the shut book, and goes back
const NEAR = [[[60, -57], [49, -54], "lift", 0, 2], [[57, -53], [40, -60], "swing", 6, 2], [[53, -49], [31, -62], "swing", 9, 1], [[50, -47], [25, -60], "swing", 10, 1]], AT = [-4.4, -58.6]
// In the glove he turns his wrist on the way, as he does for a page (turnsLeaf in room-life.js). Never "lift" there: that's how he folds his fingers in, and that's only for the one time
const CLAD = [[[61, -57], [53, -50], "swing", -80, 1], [[61, -58], [52, -53], "swing", -62, 1], [[60, -56], [47, -58], "swing", -34, 1], [[57, -53], [40, -60], "swing", 6, 1], ...NEAR.slice(2)]
const holds = (R, [e, w, what, roll]) => set(R, e, w, what, {roll}), lies = R => set(R, LIE.elbow, LIE.wrist, "lie", {roll: 0})
// Off his hand, into the ring: with the shut book on his lap (errand.js, lays). Whoever touches him meanwhile doesn't end it
export function* slips(me) {
  const {s} = me; if (!s.wears || !s.iron) return; const R = s.armR; me.hush("armR"); for (const w of CLAD) { holds(R, w); yield w[4] }
  for (let n = 1; n <= OFF; n++) { shows(s, n, AT); if (n === 3) me.onSound?.("claws", .5); if (n === 8) me.onSound?.("coils", .4); if (n === RING) { me.onSound?.("ring", .4); me.onFeel?.("tap") } if (n > RING) holds(R, NEAR[OFF - n]); yield 1 }
  lies(R); yield 1
}
// And out of it again, before he takes the book up (errand.js, opens). At the end the claws at its cuff shoot out and bite: it hurts him each time, and he has got used to it
export function* bites(me) {
  const {s} = me; if (!s.wears || s.iron) return; const {left: l, right: r, mid: m, armL: L, armR: R} = s, was = {tip: m.tip || 0, jaw: m.jaw || 0}, ears = [l.ear || 0, r.ear || 0]; me.hush("armR"); if (L.wrist[0] !== 20 || L.wrist[1] !== -64) { set(L, [55, -54], [20, -64], "rests", {loose: 2}); yield 2; L.loose = 0; yield 1 } for (const w of NEAR) { holds(R, w); yield w[4] }
  me.onSound?.("coils", .4); for (let n = OFF - 1; n > 2; n--) { shows(s, n, AT); if (n === 12) me.onSound?.("claws", .4); yield 1 }
  for (const open of [.8, 1.6]) { s.iron = iron({open}); yield open > 1 ? 3 : 1 }
  s.iron = iron({lit: 1, bite: 1}); Object.assign(m, {wince: 1, tip: -2, jaw: .2}); l.ear = r.ear = 1; me.onSound?.("hooked", .6); me.onFeel?.("tap"); yield 5
  for (const [lit, ear] of [[.9, .7], [.8, .4], [.7, .2]]) { s.iron = iron({lit}); l.ear = ear; r.ear = ear; m.jaw = 0; yield 2 } s.iron = iron(); Object.assign(m, was); delete m.wince; [l.ear, r.ear] = ears
  for (const w of [...CLAD].reverse().slice(1)) { holds(R, w); yield 1 } lies(R)
}
// He is wanted, now: three pictures in one, wherever his hands are just then, while the rest of him does something else already
export function* hurries(me) { const {s} = me; if (!s.wears || !s.iron) return; me.onSound?.("ring", .4); for (let n = 3; n <= OFF; n += 3) { shows(s, n, place(s)); yield 1 } }
// He gets up for his ring and has it on already: he only lifts his hand from the arm of the chair before his eyes, as at the end of becomes() in change.js
export function* raises(me) {
  const {s} = me, {left: l, mid: m} = s, H = Hand(me), {a} = H, low = {elbow: [57, -56], wrist: [66, -56]}, high = {elbow: [57, -56], wrist: [80, -82]}; m.look = -1; m.down = .1; l.look = -1; l.tip = -2; me.onSound?.("cloth", .6)
  for (const [e, w, what, n] of [[[59, -54], [58, -48], "lift", 2], [[58, -55], [63, -53], "lift", 1]]) { set(s.armL, e, w, what); yield n }
  Object.assign(a, {elbow: [...low.elbow], wrist: [...low.wrist], what: "cramp", how: .6, out: 0, roll: 0}); for (let i = 1; i <= 26; i++) { const k = soft(Math.min(1, i / 20)); a.how = lerp(.6, -1, soft(Math.min(1, i / 12))); a.wrist = low.wrist.map((v, j) => lerp(v, high.wrist[j], k)); H.put(); s.band.lit = lerp(.2, .8, k) + .1 * Math.sin(i * .5); yield 1 }
  l.look = 0; return H
}
// ---- what he sits there with is what he has (has.js): at the start, when something puts him back into his chair, and when another device has said so, or chance, while nobody looked. Never in the middle of something
const now = s => (s.grand ? "grand" : s.wears ? "gauntlet" : "staff"), should = () => (has.what === "gauntlet" || his() ? has.what : "staff")
export function matches(me) {
  const {s} = me, w = should(), shut = s.away || s.book.none || s.book.edge || s.book.lies; if (me.up && !s.away || s.event || s.act || s.beast || s.lent || s.staffX != null || s.band && !s.wears) return
  // the one that gave itself for the glove is missing, and those that did so before are back again
  for (const b of me.flock) if (b.i === has.bat && b.mode === "hang") { me.stop("bat" + b.i); b.mode = "given" } else if (b.i !== has.bat && b.mode === "given" && me.gave.includes(b.i)) { b.mode = "hang"; me.run(me.hanging(b), "bat" + b.i) } me.gave = [has.bat]
  if (w === now(s)) return; me.stop("stone"); if (s.wears) Object.assign(s, {wears: false, iron: null, band: null, gone_staff: false}); s.grand = null
  if (w === "grand") { s.grand = rests(0); me.run(stands(me), "stone") } else if (w === "gauntlet") { s.wears = true; if (shut) ringed(s); else { s.iron = iron(); s.gone_staff = true } } else me.run(me.alive(), "stone")
}
export const plays = {slips: l => { Object.assign(l.s, {wears: true, iron: iron(), gone_staff: true}) }}
