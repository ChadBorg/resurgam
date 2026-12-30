// His gun becomes the grand staff (arise.js draws it), and what that staff does afterwards beside his chair: two hearts that don't beat together, and rarely, about once an evening, the living half tries to get away and is ripped back (great.js, life).
import {set} from "./room-life.js"
import {LIE, UNDER} from "./scene.js"
import {life, rests, SOUNDS} from "./great.js"
import {arise, CHANGE, LONG} from "./arise.js"
import {has} from "./has.js"
import {LENDS, falls} from "./lends.js"
import {PLAYS as BURSTS} from "./clenches.js"
// Whether all of this is there at all. false: the change never begins, the old staff stays, and none of its sounds is loaded
export const PLAYS = false
const lerp = (a, b, k) => a + (b - a) * k, mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), clamp = k => Math.max(0, Math.min(1, k)), soft = k => k * k * (3 - 2 * k)
const ramp = (l, n) => { let i = 0; while (i < l.length - 1 && l[i + 1][0] <= n) i++; if (n <= l[0][0]) return l[0][1]; if (i === l.length - 1) return l[i][1]; const [a, x] = l[i], [b, y] = l[i + 1]; return lerp(x, y, (n - a) / (b - a)) }
// Its sounds by name: heard.js knows how each is played
const SAYS = {crack: (m, v) => m.onSound?.("crack", v), splinter: (m, v) => m.onSound?.("splinter", v), rips: (m, v) => m.onSound?.("rips", v), ring: (m, v) => m.onSound?.("ring", v), coils: (m, v) => m.onSound?.("coils", v), strike: (m, v) => m.onSound?.("strike", v), slam: (m, v) => m.onSound?.("slam", v), tap: (m, v) => m.onSound?.("tap", v),
  heave1: (m, v) => m.onSound?.("heave1", v), heave2: (m, v) => m.onSound?.("heave2", v), heave3: (m, v) => m.onSound?.("heave3", v), heart: (m, v) => m.onSound?.("heart", v), heart2: (m, v) => m.onSound?.("heart2", v), tugs: (m, v) => m.onSound?.("tugs", v), snaps: (m, v) => m.onSound?.("snaps", v), howls: (m, v) => m.onSound?.("howls", v), hooks: (m, v) => m.onSound?.("hooks", v),
  gags: (m, v) => m.onSound?.("gags", v), squelch: (m, v) => m.onSound?.("squelch", v), sets: (m, v) => m.onSound?.("sets", v)}
const says = (me, list, n) => { for (const [i, w, v] of list) if (i === n) SAYS[w](me, v) }          // v: softer than usual, when several fall into one picture
// How he holds it, and the book meanwhile in his other hand, a little lower, so that one sees his arm
export const HOLDS = {elbow: [57, -43], wrist: [75, -63]}, UP = {whole: 0, up: true, own: [17, -11]}, DOWN = {whole: 0, up: false, own: null, fist: false}, OTHER = {elbow: [54, -48], wrist: [30, -50]}, LOW = {x: 7, y: -38}
const FEELS = {16: "tap", 32: "tap", 48: "thud", 78: "thud"}, HOME = [[[60, -56], [76, -43], "swing", 0], [[61, -56], [63, -36], "swing", 0], [[61, -54], [45, -39], "swing", 0], [[60, -53], [37, -42], "under", 0], [UNDER.elbow, UNDER.wrist, "under", .3], [UNDER.elbow, UNDER.wrist, "under", .7], [UNDER.elbow, UNDER.wrist, "under", 1]]          // the number: how far his other hand and the book are back. It lets go only when this one is under it
//   and when the book lies shut in his lap, as after the scene with the gun, his hand comes to lie on it: the way it takes in fury.js as well
//   First his fingers open on the staff, then the hand comes down and over, and only then up onto the book
const over = (elbow, wrist, what, o) => [elbow, wrist, what, {...UP, own: [wrist[0] - elbow[0], wrist[1] - elbow[1]], how: 0, out: 0, ...o}]
export const ONTO = [[HOLDS.elbow, HOLDS.wrist, "staff", {...UP, loose: 1}, 1], [HOLDS.elbow, [75, -62], "staff", {...UP, loose: 2}, 2], [...over([53, -42], [72, -57], "staff", {loose: 2, own: [18, -9]}), 1], [...over([49, -41], [65, -54], "swing", {roll: 6}), 1], [...over([45, -40], [57, -55], "swing", {roll: 10}), 1],
  [[53, -42], [49, -58], "swing", {...DOWN, roll: 14}, 1], [[52, -42], [41, -62], "swing", {roll: 16}, 1], [[50, -42], [33, -66], "swing", {roll: 16}, 1], [[55, -54], [25, -67], "rests", {roll: 0, loose: 3}, 2], [[55, -54], [20, -65], "rests", {loose: 1}, 1], [[55, -54], [20, -64], "rests", {loose: 0}, 1]]
// What the scene with the gun leaves on him, and nobody after it asks for
const clean = (s, a) => { for (const k of ["gun", "free", "lit", "turns", "roll", "how", "out"]) delete a[k]; s.act = null; s.band = null; s.lowL = s.lowR = s.chest = s.hem = s.hop = 0; s.left.jaw = 0; s.mid.x = 0 }
// From the gun's last picture on (its stone broken, held upright, aim 76) until the staff stands beside his chair and he reads as before. called: somebody wants him, then it goes six times as fast and he's free within a second or so
export function* fuses(me, {called = () => false} = {}) {
  if (!PLAYS) return; const {s} = me, {left: l, armL: a, armR: r, book: b} = s, was = {lid: l.lid, tip: l.tip}, reads = !b.none && !b.lies, shut = !b.none && b.lies, dark = s.hush || 0, B = {x: b.x, y: b.y}, R = {elbow: [...r.elbow], wrist: [...r.wrist]}; let n = 0, leap = 0
  me.hush("left", "armR"); me.stop("stone"); s.grand = null; s.gone_staff = true; clean(s, a); set(a, HOLDS.elbow, HOLDS.wrist, "staff", UP)
  try {
    while (n < LONG) {
      if (dark) s.hush = dark * (1 - clamp((n - 96) / 48))          // the cave gets its light back while the bone grows shut
      const m = n, k = soft(clamp((m + 1) / 8)); s.event = {key: "fused" + m, make: () => arise({n: m}), once: true}; if (reads) { set(r, mix(R.elbow, OTHER.elbow, k), mix(R.wrist, OTHER.wrist, k), k > .3 ? "hold" : r.what); Object.assign(b, {x: Math.round(lerp(B.x, LOW.x, k)), y: Math.round(lerp(B.y, LOW.y, k))}) }
      // the head that sits next to it looks once, and shuts its eyes at the blow; the one in the middle reads on
      l.lid = ramp([[8, .5], [14, 0], [64, 0], [67, .5], [76, .5], [77, 0], [78, 1], [83, 1], [92, .3], [130, .5]], m); l.tip = Math.round(ramp([[8, -12], [16, -15], [77, -15], [79, -8], [90, -12]], m)); s.hop = m === 78 || m === 79 ? 1 : 0; s.hem = 2 * s.hop; a.wrist = [HOLDS.wrist[0], HOLDS.wrist[1] + (m >= 69 && m < 78 ? 1 : 0)]; s.chest = m >= 71 && m < 78 ? 1 : 0          // it looks to the head beside it, and that only narrows its eye. He breathes in and takes a firmer grip
      const fast = called(); if (!fast) { says(me, CHANGE, m); if (FEELS[m]) me.onFeel?.(FEELS[m]) } if (fast) leap ||= Math.ceil((LONG - m) / 7); yield 1; n += fast ? leap : 1
    }
    // he lets go of it, his arm swings down about its elbow and in under the book, and he takes that in both hands again
    s.event = null; s.gone_staff = false; s.grand = rests(0); if (shut) for (const [i, [e, w, what, o, long]] of ONTO.entries()) { if (called() && i % 4) continue; set(a, e, w, what, o); yield called() ? 1 : long } else for (const [i, [e, w, what, k]] of HOME.entries()) { if (called() && i % 2) continue; set(a, e, w, what, DOWN); if (reads) { set(r, mix(OTHER.elbow, LIE.elbow, k), mix(OTHER.wrist, LIE.wrist, k), k < .5 ? "hold" : "lie"); Object.assign(b, {x: Math.round(lerp(LOW.x, B.x, k)), y: Math.round(lerp(LOW.y, B.y, k))}) } yield called() ? 1 : 2 }
  } finally {
    s.event = null; s.gone_staff = false; s.hop = s.hem = 0; s.grand = rests(0); s.hush = 0; if (shut) set(a, ONTO.at(-1)[0], ONTO.at(-1)[1], "rests", {...DOWN, loose: 0, roll: 0, how: 0, out: 0}); else set(a, UNDER.elbow, UNDER.wrist, "under", {...DOWN, how: 0, out: 0}); if (reads) { set(r, LIE.elbow, LIE.wrist, "lie"); Object.assign(b, B) } Object.assign(l, was)
    // with the book shut whoever began this opens it again (evening.js), as after his walk, and only then his heads and his other hand go on by themselves
    if (!shut) { me.busy.left = me.busy.armR = false; me.run(me.dozing(), "left"); me.run(me.drumming(), "armR") } me.run(stands(me), "stone")
  }
}
// Each time it tugs, and hardest when it's ripped back, the strips on the staff are thrown out and swing on (hides.js)
const jolts = (s, i) => { const hard = i === 124 ? 4 : SOUNDS.some(([at, w]) => at === i && w === "tugs") ? 1 : 0, now = s.time - (s.hung || 0); if (hard) s.jolts = [...(s.jolts || []).filter(([at]) => now - at < 6), [now, hard]] }
// Beside his chair. Its struggle comes about once an evening, only while he sits there and reads, and never while the Thor is hot: seconds between two of them
export const RARE = [1500, 3300]
export function* stands(me, first = me.between(...RARE)) {
  const {s} = me; let n = 0, left = 24 * first; const free = () => !me.up && !me.called && !me.quirk && !me.asleep && !me.dozes && !s.away && s.staffX == null && !(me.hot > 1), calm = rests(0), near = g => Math.abs(g.a - calm.a) + Math.abs(g.b - calm.b) < .3
  while (s.grand) {
    if (s.lent) { s.grand = {a: .125, b: .125, face: "beaten"}; yield 6; continue }          // its light is on his finger (lends.js): it hangs there and waits
    const g = s.grand = rests(n / 24); if (left <= 0 && free() && near(g)) { for (let i = 0; i < 192; i++) { s.grand = {...life(i / 24), once: i > 40 && i < 184}; says(me, SOUNDS, i); jolts(s, i); if (i === 124) me.onFeel?.("tap"); yield 1 } n = 0; left = 24 * me.between(...RARE); continue }
    n += 2; left -= 2; yield 2
  }
}
// What stands beside his chair is what he has (has.js): at the start, when something puts him back into his chair, and when another device has said so while nobody looked. Never in the middle of something
export const his = () => (PLAYS || BURSTS) && LENDS && has.what === "grand"
export function matches(me) { const {s} = me; if (his() === !!s.grand || me.up || s.event || s.staffX != null || s.band || s.beast) return; me.stop("stone"); if (his()) { s.grand = rests(0); me.run(stands(me), "stone") } else { s.grand = null; me.run(me.alive(), "stone") } }
// The one he has already comes down, while his light is on his finger and before the gun becomes the next one (evening.js)
export const ends = me => falls(me)
export const plays = {fuses: (l, o) => l.run(fuses(l, o), "show"), fights: l => { l.stop("stone"); l.s.grand = rests(0); return l.run(stands(l, 0), "stone") }}
