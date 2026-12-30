// His everyday staff becomes the grand one (bursts.js draws it), and this is what the room does with it: he reads, his hand leaves the book and closes round the staff, and what happens in it happens because he squeezes. His nearest head looks at it. Then he lets go, takes the book again and reads on
// It is only begun by whoever throws the dice for what he gets (has.js)
import {set} from "./room-life.js"
import {UNDER} from "./scene.js"
import {bursting, glows, LONG, TEARS} from "./bursts.js"
import {rests} from "./great.js"
import {REST} from "./hides.js"
import {stands} from "./fused.js"
const mix = (a, b, k) => a + (b - a) * k, two = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), clamp = k => Math.max(0, Math.min(1, k)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k) }
const keys = (l, t) => { let i = 0; while (i < l.length - 1 && l[i + 1][0] <= t) i++; if (t <= l[0][0]) return l[0][1]; if (i === l.length - 1) return l[i][1]; const [a, x] = l[i], [b, y] = l[i + 1]; return mix(x, y, (t - a) / (b - a)) }
// Whether all of this is there at all. false: nothing begins it, and none of its sounds is loaded
export const PLAYS = false
export const HOLDS = {elbow: [57, -43], wrist: [75, -63]}
// The way of his hand from the book to the staff, picture by picture: down off the book, out, up to it, his fingers open round it, and shut
const TO = [[[60, -53], [33, -41], "under", {}], [[61, -54], [45, -39], "swing", {}], [[61, -55], [54, -37], "swing", {}], [[61, -56], [63, -37], "swing", {}], [[60, -54], [69, -41], "staff", {up: true, whole: 0, own: [8, 16], loose: 4}], [[59, -52], [74, -46], "staff", {up: true, whole: 0, own: [16, 6], loose: 4}], [[58, -48], [76, -53], "staff", {up: true, whole: 0, own: [18, -7], loose: 3}], [[57, -45], [76, -58], "staff", {up: true, whole: 0, own: [19, -13], loose: 2}], [[57, -44], [76, -61], "staff", {up: true, whole: 0, own: [18, -12], loose: 2}], [HOLDS.elbow, HOLDS.wrist, "staff", {up: true, whole: 0, own: [17, -11], loose: 1}]]
const OTHER = {elbow: [54, -48], wrist: [30, -50]}, LOW = {x: 7, y: -38}, OPEN = {whole: 0, up: false, own: null, fist: false}, FIST = {whole: 0, up: true, own: [17, -11], loose: 0}
// The way back: he lets go, his hand comes down and under the book. The number: how far his other hand and the book are back
const HOMEWARD = [[HOLDS.elbow, HOLDS.wrist, "staff", 0, {...FIST, loose: 1}], [HOLDS.elbow, [75, -62], "staff", 0, {...FIST, loose: 2}], [[57, -45], [76, -59], "staff", 0, {...FIST, own: [19, -13], loose: 2}], [[58, -48], [77, -53], "staff", 0, {...FIST, own: [18, -7], loose: 3}], [[59, -53], [77, -47], "staff", 0, {...FIST, own: [16, 6], loose: 4}], [[60, -55], [74, -42], "staff", 0, {...FIST, own: [8, 16], loose: 4}], [[61, -56], [69, -38], "swing", 0], [[61, -56], [63, -36], "swing", 0], [[61, -55], [56, -36], "swing", 0], [[61, -54], [49, -38], "swing", 0], [[61, -54], [43, -40], "swing", 0], [[60, -53], [37, -42], "under", 0], [[60, -53], [32, -42], "under", .05], ...[.15, .3, .46, .62, .77, .89, .97, 1].map((q, i) => [UNDER.elbow, [Math.max(UNDER.wrist[0], 28 - 3 * i), UNDER.wrist[1]], "under", q])]
// What is heard, by picture: name as in heard.js, how loud next to how loud it is by itself, 0: it breaks off. A recording that swells is begun earlier, so that its loudest place sits on the picture
// Before the skull breaks out there's nothing but one heart. Then it screams with two voices, the living one's and a deeper one, louder than anything before and after; its own jaw bites the scream off when it falls shut, and it's still
export const SOUNDS = [[1, "claws", .6], [6, "coils", .5], [9, "claws", .45], [13, "crack", .6], [18, "split", .7], [21, "split", .8], [23, "splinter", .25], [24, "split", .6], [25, "rips", .45], [31, "snaps", .5], [32, "bone", .8], [35, "bone", .6], [37, "gags", .4], [41, "sets", .5], [44, "sets", .5], [47, "sets", .5], [50, "sets", .55], [53, "heave2", .45], [57, "heart", .55], [61, "crack", .4], [64, "howls", 2.38], [64, "howls2", 2.38], [64, "slam", .42], [64, "squelch", .7], [69, "bone", .5], [72, "pried", .7], [80, "pried", .6], [84, "snaps", .6], [86, "howls", 0], [86, "howls2", 0], [86, "hooks", .5], [90, "heart", .5], [95, "heart2", .45]]
const FEELS = {13: "tap", 21: "tap", 41: "tap", 47: "tap", 53: "tap", 64: "thud", 86: "tap"}, BLOWS = [13, 18, 21, 24, 41, 44, 47, 50, 53, 64, 65, 86]          // in these pictures it jerks in his fist
// His nearest head: how far its lid is down, how it's tilted, how far its ear lies back. It looks up when it hears it, and at the scream it only narrows its eye
const LID = [[4, .5], [9, 0], [40, 0], [44, .2], [63, .2], [64, .75], [72, .6], [86, .3], [104, .5]], TIP = [[5, -4], [12, -13], [60, -15], [63, -15], [65, -9], [74, -11], [98, -12]], EAR = [[12, 0], [15, .3], [22, 0], [40, .2], [61, .3], [64, 1], [74, .7], [88, 0]]
// me: the life of the cave. called: somebody wants him: it's over in that picture, and what then stands beside him is what he has. on: said once, in the picture in which the skull breaks out. From there on he has the grand one, whatever comes. seen: which picture it is, for those who film it
const has = me => { const {s} = me; s.event = null; s.gone_staff = false; s.grand = rests(0); s.hung = s.time - REST; s.litter = {k: 0}; me.stop("stone"); me.run(stands(me), "stone"); me.run(tidies(me), "litter") }
// What the claw was lies there for a while, then it turns to embers and is gone; at once when he gets up
function* tidies(me) { const {s} = me; for (let i = 0; i < 500 && !me.up; i += 5) yield 5; for (let k = .02; k < .3; k += .02) { s.litter = {k: Math.round(k * 50) / 50}; yield 3 } s.litter = null }
export function* bursts(me, {called = () => false, on = () => {}, seen = () => {}} = {}) {
  const {s} = me, {left: l, armL: a, armR: r, book: k} = s, B = {x: k.x, y: k.y}, RR = {elbow: [...r.elbow], wrist: [...r.wrist], what: r.what}, was = {lid: l.lid, tip: l.tip, ear: l.ear}, stay = {elbow: [...a.elbow], wrist: [...a.wrist], what: a.what}; let i = 0, n = -1
  const lies = q => { set(r, two(RR.elbow, OTHER.elbow, q), two(RR.wrist, OTHER.wrist, q), q > .3 ? "hold" : RR.what); Object.assign(k, {x: Math.round(mix(B.x, LOW.x, q)), y: Math.round(mix(B.y, LOW.y, q))}) }
  me.hush("left", "armR", "litter"); me.stop("stone"); s.litter = null
  try {
    for (const [e, w, what, o] of TO) { if (called()) return; set(a, e, w, what, o); lies(ease(++i / TO.length)); yield 1 }
    s.gone_staff = true
    for (n = 0; n < LONG; n++) {
      if (called()) return; const u = n; set(a, HOLDS.elbow, [HOLDS.wrist[0], HOLDS.wrist[1] + (BLOWS.includes(u) ? 1 : 0)], "staff", FIST); if (u === TEARS) on(); s.event = {key: "burst" + u, make: () => bursting({n: u}), x: 40, y: 194, once: true, lamps: glows(u)}
      l.lid = keys(LID, u); l.tip = Math.round(keys(TIP, u)); l.ear = keys(EAR, u); s.hop = u === 64 || u === 65 ? 1 : 0; s.hem = s.hop * 2; for (const [at, w, v] of SOUNDS) if (at === u) me.onSound?.(w, v); if (FEELS[u]) me.onFeel?.(FEELS[u]); seen(u); yield 1
    }
    has(me); me.onSound?.("claws", .4); for (const [e, w, what, q, o = OPEN] of HOMEWARD) { if (called()) return; set(a, e, w, what, o); lies(1 - q); yield 1 }
  } finally {
    s.event = null; s.gone_staff = false; s.hop = s.hem = 0; if (n >= TEARS && n < LONG) for (const w of ["howls", "howls2"]) me.onSound?.(w, 0); if (n >= TEARS && !s.grand) has(me); if (n < 0) set(a, stay.elbow, stay.wrist, stay.what, OPEN); else set(a, UNDER.elbow, UNDER.wrist, "under", {...OPEN, how: 0, out: 0}); lies(0); Object.assign(l, was); me.busy.left = me.busy.armR = false; me.run(me.dozing(), "left"); me.run(me.drumming(), "armR"); if (!s.grand) me.run(me.alive(), "stone")
  }
}
