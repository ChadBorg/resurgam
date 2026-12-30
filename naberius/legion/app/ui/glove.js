// What his gun becomes when it has shot (fury.js): it snaps shut on the hand that holds it, he bursts it from inside, and its pieces slam down on his fingers, one after the other. That's his glove, and it stays on him.
// How each picture is drawn: gloved.js and near.js, the glove itself: claws.js, in the size of the room: worn.js. Here is only what happens when, from the first picture after the smoke until he has turned a page with it.
//   What it finds: him in his chair, the gun in his hand, the shut book on his knees. What it leaves: the glove on him (s.iron), the book open in his other hand, his arm on the chair. Whoever goes on calls resumes() (errand.js), and he reads
import {lerp, ease, P} from "./play.js"
import {CX, GY, LIE, UNDER} from "./scene.js"
import {set} from "./room-life.js"
import {low} from "./tome.js"
import {unfolds} from "./errand.js"
import {KNEES} from "./fury.js"
import {strong, SAYS as PAINS} from "./strong.js"
import {arm, near, feels, gloved, plates, rests, NEAR, RING, OPENS, SHUT, PUSH, ROLLS, BURST, TAKES, SLAMS, BARS, SKIN, HOME} from "./gloved.js"
// One word that keeps it out: with false the gun is all there is
export const PLAYS = true
// The glove as he wears it from then on, see worn.js
export const IRON = {lit: .6}
// What one hears and what the hand that holds the device feels. t: the picture, snd: the sound, v: how loud. The shot stays the loudest thing in the whole scene (-12 dB), nothing here goes over -14
export const SAYS = [{t: RING, snd: "click", v: .8, feel: "tap"}, {t: RING + 3, snd: "hooked", v: .7}, {t: RING + 5, snd: "wet", v: .4}, {t: OPENS - 1, snd: "rips", v: .9}, {t: OPENS + 1, snd: "pried", v: .8, feel: "tap"}, {t: SHUT, snd: "gnaws", v: .44, feel: "thud"}, {t: SHUT + 1, snd: "wet", v: .5}, {t: SHUT + 7, snd: "breath", v: 1}, {t: PUSH, snd: "split", v: .5}, {t: ROLLS, snd: "click", v: .7}, {t: ROLLS + 3, snd: "gnaws", v: .46, feel: "tap"}, {t: BURST - 4, snd: "split", v: .8}, {t: BURST, snd: "splinter", v: .8, feel: "pulse"}, {t: BURST, snd: "crack", v: .8}, {t: BURST + 2, snd: "wet", v: .8}, {t: TAKES, snd: "locks", v: .8, feel: "tap"}, {t: SLAMS[0], snd: "plate1", v: .8, feel: "tap"}, {t: SLAMS[1], snd: "plate2", v: .66, feel: "tap"}, {t: SLAMS[2], snd: "plate3", v: .62, feel: "tap"}, {t: SLAMS[3], snd: "plate4", v: .54, feel: "thud"}, {t: BARS, snd: "hooked", v: .8}, {t: SKIN, snd: "rips", v: .24}, ...PAINS.map(([t, snd, v]) => ({t, snd, v: v * .5, feel: snd === "claws" ? "pulse" : snd === "beat" ? "tap" : undefined}))]
const LAP = -34, WHOLE = ["x", "y", "tip"]
//   from one way of holding his heads to another, over n pictures; what it isn't told stays
const turnsTo = (me, parts, n) => { const from = Object.fromEntries(Object.keys(parts).map(k => [k, {...me.s[k]}])); me.run((function* () { for (let i = 1; i <= n; i++) { for (const [w, o] of Object.entries(parts)) for (const a in o) { const v = lerp(from[w][a] || 0, o[a], ease.both(i / n)); me.s[w][a] = WHOLE.includes(a) ? Math.round(v) : v } yield 1 } })()) }
export function* wears(me, g) {
  if (!PLAYS) return; const {s} = me, was = {mid: {...s.mid}, left: {...s.left}, right: {...s.right}, chest: s.chest}, put = (key, make) => ({key: "glove" + key, make, x: -CX, y: -GY, once: true})
  const dims = n => g.glow(-40 + 3 * Math.max(0, n - OPENS), -76 + 3 * Math.max(0, n - OPENS), 60, n < RING ? 1.1 : 0)          // the light clads.js had on it goes with his hand and dies down as the ring shuts, so that it's dark by the time the picture comes near
  me.up = true; s.band = null; s.lowR = 0
  for (let n = 0; n < HOME; n++) {
    me.t = 2000 + n; s.still = .5; const a = arm(n); Object.assign(s, feels(was, n));          // the fires stay at half, as in clads.js
    s.near = near(n) ? {...NEAR} : null
    for (const e of SAYS) if (e.t === n) { me.onSound?.(e.snd, e.v); if (e.feel) me.onFeel?.(e.feel) }
    if (n === BURST) me.air.blows({x: CX, y: GY - 60, k: .8, long: 7, fast: 9, far: 170});
    if (n < OPENS) { g.aim = a.aim; g.grip = a.grip; g.cock = g.pull = g.squeeze = g.raise = 0; const lays = only => g.put(g.over, () => gloved({n, only}), -CX, -GY, "glove" + only + n); const bat = rests(n); lays("under"); for (const [list, of] of [[g.back, bat.back], [g.over, bat.over]]) for (const r of of) g.put(list, r.make, r.x, r.y, r.key); lays("over"); dims(n); g.show() } else {
      if (!s.near) dims(n)
      const plate = plates(n); Object.assign(s.armR, {what: "grasps", free: true, how: 2, out: 0, loose: 0, tap: -1, elbow: a.elbow, wrist: a.cuff})
      s.act = {right: true, behind: [], before: [put("under" + n, () => gloved({n, only: "under"})), ...(plate ? [{once: true, ...plate, key: "gloveplates" + (plate.key ?? n)}] : []), put("over" + n, () => gloved({n, only: "over"}))], lamps: [...g.lamps, ...(strong(n)?.lamps || [])]}; g.lamps = []
    }
    yield 1
  }
  yield* reads(me)
}
// Back in the room. For a moment nobody moves; then he takes the book as if nothing had been: his other hand lifts it, the claws take its cover and throw it open, and then they turn the first page
export function* reads(me) {
  const {s} = me, b = s.book, L = s.armL, R = s.armR, m = s.mid; delete s.huff; s.act = s.near = null; s.hush = 0; s.chest = 0; s.iron = {...IRON}
  const claws = (e, w, what, more) => set(R, e, w, what, {free: false, how: 0, roll: 0, ...more}); claws([37, -50], [10.8, -46], "swing", {roll: 20}); set(L, LIE.elbow, LIE.wrist, "lie", {free: false, roll: 0}); yield P(14)
  turnsTo(me, {left: {lid: .5, ear: 0, look: 0, x: 5, y: -4, tip: -10, jaw: 0, lip: 0}, right: {lid: 0, ear: 0, look: 0, x: 3, y: -1, tip: 8, jaw: 0, lip: 0}, mid: {down: .5, lid: .4, look: 0, y: 0, x: 0, sneer: 0, wince: 0, jaw: 0, ear: 0}}, 20)
  // the book comes up from his knees: his other hand goes under it, the claws let it go by
  for (const [e, w, what, r, n] of [[[59, -53], [50, -44], "slide", [[53, -47], [20, -52], 16], 2], [[60, -53], [47, -34], "slide", [[55, -49], [30, -58], 12], 2]]) { set(L, e, w, what, {loose: 4}); claws(r[0], r[1], "swing", {roll: r[2]}); yield n }
  Object.assign(b, {edge: false, lies: false, hot: 0, k: 0}); set(L, UNDER.elbow, [36, -34], "under")
  for (const [tip, x, half, w, sag, down, r, n] of [[80, -2, 0, [36, -34], 3, .8, [36, -62], 2], [60, -4, .1, [32, -32], 2, .5, [40, -63], 2], [36, -6, .3, [28, -30], 2, .24, [42, -64], 2], [16, -8, .5, [24, -29], 1, .06, [42, -64], 2]]) { const d = Math.round(KNEES * down); Object.assign(b, {tip, x, y: LAP - low(tip) + d}); L.half = half; L.wrist = [w[0], w[1] + d]; s.sag = sag; claws([58, -53], r, "swing", {roll: 8}); yield n }
  Object.assign(b, {tip: null, edge: true, lean: 2, x: -9}); L.what = "grasp"; L.half = 0; const at = y => { b.y = y; L.wrist = [22, y] }; at(-30); yield 2; s.sag = 0
  for (const [y, r] of [[-33, [40, -64]], [-37, [36, -65]], [-40, [31, -65]], [-41, [27, -66]]]) { at(y); claws([58, -54], r, "swing", {roll: 6}); yield 2 } at(-40); claws([58, -54], [25, -66], "pinch"); yield P(5)
  // the cover: hooked and thrown
  me.run((function* () { for (const [w, n] of [[[30, -67], 1], [[37, -66], 1], [[44, -62], 2], [[42, -62], 3]]) { claws([59, -55], w, "swing", {roll: 6}); yield n } })()); yield* unfolds(me); m.read = 0
  // and the first page
  yield P(8); me.busy.leaf = true; try { yield* me.turnsLeaf(R, b) } finally { me.busy.leaf = false } m.read = 1; me.up = false; yield P(6)
}
