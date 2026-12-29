// What he does in his chair when nobody asks anything of him. The three of them are somebody: on the left the Old One, who reads along and nods off; in the middle the Marquis, who reads and notices nothing, on principle;
// on the right the Nose, awake, greedy, the first to look at you. Each piece ends at once when called() says so: within half a second he sits there as if nothing had been.
import {P} from "./play.js"
import {set} from "./room-life.js"
import {CX, GY, LIE} from "./scene.js"
import {MAT as M} from "./paint.js"
// His free hand on its way up from the chair to the ear behind which it itches
const UP = [[LIE.elbow, LIE.wrist, "lie"], [[61, -56], [54, -47.6], "lie", 1], [[61, -58], [52, -53], "lie", 1], [[60, -57], [46, -60], "swing"], [[59, -56], [38, -67], "swing"], [[58, -55], [31, -71], "scratch"], [[58, -55], [30, -73], "scratch"]]
const hand = (me, i) => { const [e, w, what, wide = 0] = UP[i]; set(me.s.armR, e, w, what, {wide}); me.raised = i }
// Runs a piece until it's over or somebody calls. ends: how he gets out of it from wherever he is. For that half second the other two hold their breath with him: one thing after the other, nothing at once
function* until(me, piece, called, ends) {
  const out = function* () { me.hush("left"); me.stop("mid"); me.held = true; try { yield* ends() } finally { me.held = false; me.busy.left = false; me.run(me.dozing(), "left") } }
  for (;;) { if (called()) return yield* out(); const r = piece.next(); if (r.done) return; for (let i = r.value || 1; i > 0; i--) { yield 1; if (called()) return yield* out() } }
}
const HEAD = {tip: 8, x: 3, y: -1, lid: 0, look: 0, ear: 0, jaw: 0}
// 1. The itch. It itches behind the Nose's ear, and the hand goes up and scratches it. That wakes something under the coat that a marquis hasn't got: a hind leg
export function* itch(me, {called = () => false} = {}) {
  const {s} = me, n = s.right, m = s.mid, rand = me.rand, foot = {on: false, up: 0}; while (me.busy.leaf) yield 1; me.hush("right", "armR"); Object.assign(n, HEAD); me.raised = 0
  // the foot: quick up, quicker down, never two beats alike. Each beat is five to seven pictures long, about four in a second
  const lands = k => { me.onSound?.("step", .25 + .5 * k); me.air.blows({x: CX + 30, y: GY, k: .3 + .4 * k, long: 2, fast: 9, far: 62}); for (let i = 0; i < 1 + Math.round(3 * k); i++) me.puff(27 + 20 * (rand() - .5), 5, {vx: 1.1 * (rand() - .5), vy: -.3 - .5 * rand(), g: .05, floor: 197, life: 9 + Math.floor(8 * rand()), m: M.bone, lift: -2, fade: .2}) }
  const beat = function* (k, long) { const top = Math.max(.25, k); for (const v of [.5 * top, top, ...Array(Math.max(0, long - 5)).fill(top), .5 * top]) { s.kick = v; yield 1 } s.kick = 0; lands(k); yield 2 }
  const kicks = beats => me.run((function* () { for (const [k, long] of beats) yield* beat(k, long) })(), "kick"), rubs = function* (times, how) { for (let i = 0; i < times; i++) { s.armR.half = 1; n.tip = how.tip + 2; n.ear = -.6; yield 3; s.armR.half = .5; yield 1; s.armR.half = 0; n.tip = how.tip; n.ear = -.3; yield 2 + (i % 3 === 2 ? 1 : 0) } }
  const piece = (function* () {
    // it begins small: an ear, and again, and he shakes his head
    for (const [e, k] of [[-.6, 3], [0, 14], [-.6, 2], [0, 2], [-.6, 3], [0, 9]]) { n.ear = e; yield k } for (const [t, x] of [[4, 2], [10, 4], [4, 2], [10, 4], [8, 3]]) { n.tip = t; n.x = x; n.ear = t < 8 ? .6 : -.6; yield 2 } n.ear = 0; n.look = -1; yield 9
    for (let i = 1; i < UP.length; i++) { hand(me, i); yield i < 3 ? P(3) : 2 } n.look = 0; yield 2
    n.lid = .5; kicks([[0, 6], [.25, 7], [.5, 6], [.75, 6], [.5, 6], [.25, 7]].slice(1)); yield* rubs(4, {tip: 8})          // the first few. The foot begins before anybody has asked it to
    yield 13; n.lid = 0; n.look = -1; yield 9; n.tip = 12; n.x = 2; yield 3; n.lid = .5; n.look = 0          // the hand has stopped. The foot hasn't, not at once. Is that all? He leans into it
    n.jaw = .2; kicks([[.5, 6], [.75, 5], [1, 6], [1, 5], [.75, 5], [1, 6], [1, 5], [1, 6], [.75, 5], [1, 5], [1, 6], [1, 5], [1, 6], [1, 5], [.75, 5], [1, 6], [1, 5], [1, 6], [.75, 5], [1, 5], [1, 6], [1, 5], [.75, 6], [1, 5], [1, 5], [.75, 6], [1, 5], [1, 6], [1, 5]]); for (const [t, jaw, lid, k] of [[12, .2, .5, 3], [14, .4, 1, 4], [16, .6, 1, 5]]) { n.jaw = jaw; n.lid = lid; yield* rubs(k, {tip: t}) }
    // the Marquis has read the same line three times. He looks up, across at the Nose: what is that? Then down, at a foot that is his
    me.hush("mid"); Object.assign(m, {read: 0, look: 1, lid: 0}); for (const d of [.66, .33, 0]) { m.down = d; yield 2 } yield 17; m.lid = .4; for (const [d, t] of [[.33, 2], [.66, 4], [1, 6]]) { m.down = d; m.tip = t; yield 2 } yield 2; me.stop("kick"); s.kick = Math.max(.5, s.kick || 0); s.armR.half = 0; n.lid = 0; n.look = -1; yield 30
    n.jaw = .2; yield 2; n.jaw = 0; yield 5; for (const v of [.5, .25]) { s.kick = v; yield 5 } s.kick = 0; yield 9; n.tip = 12; n.x = 3; yield 2; n.tip = 8; n.ear = 0; yield 2          // it's put down again, very slowly, without a sound
    for (let i = UP.length - 2; i >= 0; i--) { hand(me, i); yield 3 } n.look = 2; yield 10; for (const t of [4, 2, 0]) { m.tip = t; yield 2 } m.look = -1; m.read = 1; yield 2; me.busy.mid = false; me.run(me.reading(), "mid"); yield 52; n.look = 0; yield 20
    yield* beat(.5, 6); me.stop("mid"); m.lid = 1; yield 18; m.lid = .4          // one more. He shuts his eyes for a moment
  })()
  // called away: the hand back to the chair the way it came, and in between, one after the other, the foot down, a head as always, and the other one
  const ends = function* () {
    me.stop("kick"); s.armR.half = 0; for (let k = 0; ; k++) {
      const nose = n.tip !== 8 || n.jaw > 0 || s.kick > 0, mid = m.tip > 0 || m.down < 1; if (!me.raised && !nose && !mid) return
      if (me.raised && k % 2 === 0) hand(me, me.raised - 1)
      else if (nose) { n.tip += Math.sign(8 - n.tip) * Math.min(4, Math.abs(8 - n.tip)); n.jaw = n.jaw > .3 ? .2 : 0; s.kick = s.kick > .5 ? .5 : 0; Object.assign(n, {x: 3, ear: 0}) }
      else if (mid) { m.tip = Math.max(0, (m.tip || 0) - 2); m.down = m.down > .6 ? 1 : m.down + .34 } yield 1 }
  }
  try { yield* until(me, piece, called, ends) } finally { me.stop("kick"); s.kick = 0; hand(me, 0); Object.assign(n, HEAD); Object.assign(m, {read: 1, down: 1, lid: .4, tip: 0}); me.busy = {}; me.stop("mid"); me.run(me.reading(), "mid"); me.over = me.n; me.run(me.watching(), "right"); me.run(me.drumming(), "armR") }
}
export const plays = {itch: (l, o) => l.run(itch(l, o), "show")}
