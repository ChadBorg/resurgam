// What he does in his chair when nobody asks anything of him. The three of them are somebody: on the left the Old One, who reads along and nods off; in the middle the Marquis, who reads and notices nothing, on principle;
// on the right the Nose, awake, greedy, the first to look at you. Each piece ends at once when called() says so: within half a second he sits there as if nothing had been.
import {P} from "./play.js"
import {Life, set} from "./room-life.js"
import {CX, GY, LIE, draw} from "./scene.js"
import {closes, opens, shuts} from "./errand.js"
import {page as writes} from "./book.js"
import {MAT as M} from "./paint.js"
import {HABITS, SOON} from "./pace.js"
import {stung, clad, PLAYS as STINGS} from "./stings.js"
// His free hand on its way up from the chair to the ear behind which it itches
const UP = [[LIE.elbow, LIE.wrist, "lie"], [[61, -56], [54, -47.6], "lie", 1], [[61, -58], [52, -53], "lie", 1], [[60, -57], [46, -60], "swing"], [[59, -56], [42, -65], "swing"], [[58, -56], [39, -69], "turn"], [[57, -56], [28, -72], "scratch"], [[57, -56], [24, -75.4], "scratch"]]
// Where his head is while the hand is there: it comes to meet it, out and down
const MEETS = {4: [3, -1], 5: [5, 1], 6: [7, 3], 7: [9, 4]}, meets = (me, i) => { if (MEETS[i]) [me.s.right.x, me.s.right.y] = MEETS[i] }
const hand = (me, i) => { const [e, w, what, wide = 0] = UP[i]; set(me.s.armR, e, w, what, {wide}); me.raised = i }
// Runs a piece until it's over or somebody calls. ends: how he gets out of it from wherever he is. For that half second the other two hold their breath with him: one thing after the other, nothing at once
function* until(me, piece, called, ends) {
  const out = function* () { me.hush("left"); me.stop("mid"); me.held = true; try { yield* ends() } finally { me.held = false; me.busy.left = false; me.run(me.dozing(), "left"); me.run(me.reading(), "mid") } }
  for (;;) { if (called()) return yield* out(); const r = piece.next(); if (r.done) return; for (let i = r.value || 1; i > 0; i--) { yield 1; if (called()) return yield* out() } }
}
const HEAD = {tip: 8, x: 3, y: -1, lid: 0, look: 0, ear: 0, jaw: 0}
// 1. The itch. It itches behind the Nose's ear, and the hand goes up and scratches it. That wakes something under the coat that a marquis hasn't got: a hind leg
export function* itch(me, {called = () => false} = {}) {
  const {s} = me, n = s.right, m = s.mid, rand = me.rand, foot = {on: false, up: 0}; while (me.busy.leaf) yield 1; me.hush("right", "armR"); Object.assign(n, HEAD); me.raised = 0
  // the foot: quick up, quicker down. The higher it goes, the longer it takes, none shorter than five pictures. It comes in bursts: a few beats that grow and get tired, then it stops, or hangs there trembling and waits
  const BEAT = {25: [.25, .25, .25], 50: [.25, .5, .25], 75: [.5, .75, .75, .25], 100: [.5, 1, 1, 1, .5], 125: [.5, 1, 1.25, 1.25, 1, .5]}
  const lands = k => { me.onSound?.("step", .2 + .45 * k); me.air.blows({x: CX + 30, y: GY, k: .25 + .4 * k, long: 2, fast: 9, far: 62}); for (let i = 0; i < 1 + Math.round(3 * k); i++) me.puff(27 + 20 * (rand() - .5), 5, {vx: 1.1 * (rand() - .5), vy: -.3 - .5 * rand(), g: .05, floor: 197, life: 9 + Math.floor(8 * rand()), m: M.bone, lift: -2, fade: .2}) }
  const beat = function* (k) { for (const v of BEAT[k]) { s.kick = v; yield 1 } s.kick = 0; lands(k / 100); yield 2 }
  const kicks = list => me.run((function* () { for (const k of list) if (k > 0) yield* beat(k); else if (k === "waits") { s.kick = .25; yield 1; for (const v of [.5, .75, .5, .75, .5]) { s.kick = v; yield 2 } s.kick = .25; yield 1; s.kick = 0; lands(.2); yield 2 } else yield -k })(), "kick")
  // one stroke: the claws lie at the root of his ear, pull, and take the ear along; then they go back up, and it springs back
  const rubs = function* (times, how) { for (let i = 0; i < times; i++) { s.armR.half = .5; n.ear = .33; n.tip = how.tip; yield 1; s.armR.half = 1; n.tip = how.tip + 2; n.ear = 1; yield 2; s.armR.half = .5; n.ear = .33; yield 1; s.armR.half = 0; n.tip = how.tip; n.ear = i % 2 ? -.33 : 0; yield 2 + (i % 3 === 2 ? 1 : 0) } }
  const piece = (function* () {
    // it begins small: an ear, and again, and he shakes his head
    for (const [e, k] of [[-.6, 3], [0, 14], [-.6, 2], [0, 2], [-.6, 3], [0, 9]]) { n.ear = e; yield k } for (const [t, x] of [[4, 2], [10, 4], [4, 2], [10, 4], [8, 3]]) { n.tip = t; n.x = x; n.ear = t < 8 ? .6 : -.6; yield 2 } n.ear = 0; n.look = -1; yield 9
    for (let i = 1; i < UP.length; i++) { hand(me, i); yield i < 3 ? P(3) : 1; if (i > 2) { meets(me, i); yield 1 } } n.look = 0; yield 2
    n.lid = .5; kicks([-4, 25, 50, 100, 75, 50, "waits"]); yield* rubs(4, {tip: 8})          // the first few. The foot begins before anybody has asked it to
    n.ear = 0; yield 15; n.lid = 0; n.look = -1; yield 13; n.tip = 12; yield 3; n.lid = .5; n.look = 0          // the hand has stopped. The foot goes on, and then it hangs there trembling: is that all? He leans into it
    n.jaw = .2; kicks([50, 100, 75, 125, 100, 125, 50, -9, 50, 125, 75, 100, -11, 75, 125, 100, 100, 100]); for (const [t, jaw, lid, k] of [[12, .2, .5, 3], [14, .4, 1, 4], [16, .6, 1, 5]]) { n.jaw = jaw; n.lid = lid; yield* rubs(k, {tip: t}) } n.ear = 0
    // the Marquis has read the same line three times. He looks up, across at the Nose: what is that? Then down, at a foot that is his. The hand has long stopped
    me.hush("mid"); Object.assign(m, {read: 0, look: 1, lid: 0}); for (const d of [.66, .33, 0]) { m.down = d; yield 2 } yield 17; m.lid = .4; for (const [d, t] of [[.33, 2], [.66, 4], [1, 6]]) { m.down = d; m.tip = t; yield 2 } yield 2; while (!(s.kick >= .5)) yield 1; me.stop("kick"); s.kick = Math.min(1, s.kick); n.lid = 0; n.look = -1; yield 30
    n.jaw = .2; yield 2; n.jaw = 0; yield 5; for (const v of [.5, .25]) { s.kick = v; yield 5 } s.kick = 0; yield 9; n.tip = 12; yield 2; n.tip = 8; yield 2          // it's put down again, very slowly, without a sound
    for (let i = UP.length - 2; i >= 0; i--) { hand(me, i); yield [2, 2, 3, 2, 1, 1, 2][i]; if (i > 3) { meets(me, i); yield [1, 2, 2][i - 4] } } n.look = 2; yield 10; for (const t of [4, 2, 0]) { m.tip = t; yield 2 } m.look = -1; m.read = 1; yield 2; me.busy.mid = false; me.run(me.reading(), "mid"); yield 52; n.look = 0; yield 20
    yield* beat(50); me.stop("mid"); m.lid = 1; yield 18; m.lid = .4          // one more. He shuts his eyes for a moment
  })()
  // called away: the hand back to the chair the way it came, and in between, one after the other, the foot down, a head as always, and the other one
  const ends = function* () {
    me.stop("kick"); s.armR.half = 0; for (let k = 0; ; k++) {
      const nose = n.tip !== 8 || n.jaw > 0 || s.kick > 0 || n.x !== 3 || n.y > -1, mid = m.tip > 0 || m.down < 1; if (!me.raised && !nose && !mid) return
      if (me.raised && (k % 2 === 0 || !nose && !mid)) hand(me, me.raised === 2 ? 0 : me.raised - 1)
      else { if (nose) { n.tip += Math.sign(8 - n.tip) * Math.min(4, Math.abs(8 - n.tip)); n.jaw = n.jaw > .3 ? .2 : 0; s.kick = s.kick > .5 ? .5 : 0; Object.assign(n, {ear: 0, x: n.x > 3 ? Math.max(3, n.x - 2) : 3, y: Math.max(-1, n.y - 2)}) }
        if (mid) { m.tip = Math.max(0, (m.tip || 0) - 2); m.down = m.down > .6 ? 1 : m.down + .34 } } yield 1 }
  }
  try { yield* until(me, piece, called, ends) } finally { me.stop("kick"); s.kick = 0; hand(me, 0); Object.assign(n, HEAD); Object.assign(m, {read: 1, down: 1, lid: .4, tip: 0}); rests(me) }
}
// 2. The page. The Nose can't read, but he can turn over. His snout goes under the leaf, and the leaf lies on it; the Marquis growls and doesn't look up; the leaf sinks, and nobody was there. Next line: over it goes
// The way of his head from where it always is to under the leaf, and what his ear does there
const INTO = [null, 0, 1, 2, 3, 4, 5, 6, 7, 8], EARS = [0, 0, 0, 0, 0, 0, .33, .33, .66, 1], TOSSED = [[9, .3], [10, .55], [10, .72], [10, .88], [2, 0]]
const dips = (me, i) => { const n = me.s.right; me.dipped = i; n.dip = INTO[i]; n.ear = EARS[i]; n.lid = i === 1 ? 1 : 0 }
// The hand that turns it back: over the book to the other side, it takes the leaf along, lets it fall where it belongs, and goes home
const BACK = [[LIE.elbow, LIE.wrist, "lie"], [[61, -56], [54, -47.6], "lie", 1], [[61, -58], [52, -53], "lie", 1], [[60, -56], [47, -58], "swing"], [[59, -55], [42, -66], "turn"], [[58, -55], [32, -72], "slide"], [[57, -55], [22, -76], "slide"],
  [[57, -55], [22, -76], "slide", 0, .88], [[57, -55], [25, -75], "slide", 0, .72], [[58, -55], [32, -75], "turn", 0, .6], [[58, -55], [22, -73], "pinch", 0, .5], [[58, -54], [31, -65], "pinch", 0, .3], [[58, -54], [34, -64], "pinch", 0, .12], [[58, -54], [34, -65], "pinch", 0, 0],
  [[59, -55], [40, -62], "swing"], [[60, -56], [47, -58], "swing"], [[61, -58], [52, -53], "lie", 1], [[61, -56], [54, -47.6], "lie", 1], [LIE.elbow, LIE.wrist, "lie"]], TAKES = 7
const backs = (me, i) => { const [e, w, what, wide = 0, leaf] = BACK[i], b = me.s.book; set(me.s.armR, e, w, what, {wide}); if (i === TAKES) b.n--; if (leaf != null) b.turning = leaf; if (leaf === .5) me.onSound?.("page", .8); me.back = i }
export function* page(me, {called = () => false} = {}) {
  const {s} = me, n = s.right, m = s.mid, b = s.book; while (me.busy.leaf) yield 1; me.hush("right", "armR", "mid"); Object.assign(n, HEAD); me.dipped = me.back = me.tossed = 0
  const lines = () => me.run((function* () { for (;;) yield* me.line() })(), "mid"), up = function* (list) { for (const [t, k] of list) { n.tip = t; yield k } }, goes = function* (list) { for (const [i, k] of list) { dips(me, i); yield k } }
  const flips = i => { const [d, leaf] = TOSSED[i]; n.dip = d; n.ear = 0; if (leaf) b.turning = leaf; else { b.turning = 0; b.n++; me.dipped = 3 } me.tossed = leaf ? i + 1 : 0; if (i === 1) me.onSound?.("page") }
  const piece = (function* () {
    lines(); yield 12; for (const [e, k] of [[-.6, 3], [0, 3]]) { n.ear = e; yield k } n.look = 2; yield 20; for (const y of [-2, -1, -2, -1, -2, -1]) { n.y = y; yield 3 } yield 8          // what's in there? One can smell it
    n.look = 0; yield* goes([[1, 2], [2, 3], [3, 2], [4, 3], [5, 4], [4, 2], [5, 3], [4, 2], [5, 3], [4, 2], [5, 9]]); me.onSound?.("paper", .5); yield* goes([[6, 3], [7, 3], [8, 3], [9, 2]]); yield 16; n.look = 1; yield 14          // it lies on his nose
    me.stop("mid"); m.lid = .4; m.jaw = .2; me.onSound?.("breath", 2); yield 9; n.look = -1; yield 13; yield* goes([[8, 4], [7, 4]]); m.jaw = 0; yield* goes([[6, 4], [5, 5], [4, 2], [3, 2], [2, 2], [1, 2]]); dips(me, 0); lines(); yield 2
    n.look = -1; n.ear = .66; yield* up([[12, 2], [18, 2], [22, 30]]); n.look = 1; yield 22; n.look = -1; yield 10; for (const e of [0, .66]) { n.ear = e; yield 3 } yield 16; n.ear = 0; yield* up([[18, 2], [12, 2], [8, 7]])          // a beautiful ceiling
    yield* goes([[1, 1], [2, 2], [3, 1], [4, 2], [5, 2], [6, 1], [7, 1], [8, 1], [9, 4]]); for (const [i, k] of [[0, 2], [1, 1], [2, 1], [3, 1], [4, 2]]) { flips(i); yield k } yield* goes([[2, 2], [1, 1]]); dips(me, 0); n.look = -1; n.ear = .66; yield* up([[12, 1], [18, 2], [22, 4]])
    // the Marquis reads on. A whole line, and half of the next
    me.stop("mid"); m.lid = .4; for (const [l, k] of [[-1, 14], [0, 10], [1, 12], [-1, 12], [0, 9]]) { m.look = l; yield k }
    me.held = true; yield 13; Object.assign(m, {read: 0, lid: 0, y: -2}); n.ear = 1; n.look = 1; yield 10; me.held = false; m.look = 1; yield 2; m.look = -1; yield 5; Object.assign(m, {read: 1, lid: .4, y: 0})          // he stops, and all of him with him. What? His eyes go back to where it began
    for (let i = 1; i < BACK.length; i++) { backs(me, i); yield i < 3 ? P(3) : i === 6 ? 7 : i < TAKES ? 2 : i < 9 ? 3 : i < 11 ? 2 : i < 13 ? 3 : i === 13 ? 4 : 2 } me.back = 0          // he turns it back. It hasn't happened
    n.look = -1; yield 8; Object.assign(m, {read: 0, look: 1, lid: .4}); for (const d of [.66, .33]) { m.down = d; yield 2 } yield 26; n.ear = .66; for (const d of [.66, 1]) { m.down = d; yield 2 } m.read = 1; m.look = -1; yield 2; lines(); yield 46          // one look from the side is enough
    n.look = 1; yield 14; yield* up([[18, 2], [12, 14]]); me.stop("mid"); m.lid = .4; m.jaw = .2; me.onSound?.("breath", 1.6); yield 5; n.look = -1; yield* up([[18, 1], [22, 12]]); m.jaw = 0; yield 2; lines(); yield 40; n.look = 0; n.ear = 0; yield* up([[18, 2], [12, 2], [8, 10]])
  })()
  const ends = function* () {
    m.jaw = 0; for (;;) { if (me.back >= BACK.length - 1) me.back = 0; const nose = n.tip !== 8 || n.y !== -1, mid = m.down < 1 || m.y; if (!me.tossed && !me.dipped && !me.back && !nose && !mid) return
      if (me.tossed) flips(me.tossed); else if (me.dipped) dips(me, me.dipped - 1)
      else if (me.back && me.back < TAKES) backs(me, me.back - 1)
      else { const late = me.back; if (late) { backs(me, late + (late === 11 ? 2 : 1)) } if (late && late < 13) { yield 1; continue } if (nose) { n.tip += Math.sign(8 - n.tip) * Math.min(6, Math.abs(8 - n.tip)); n.y = -1; n.ear = 0 } else if (mid) { m.down = m.down > .6 ? 1 : m.down + .34; Object.assign(m, {y: 0, lid: .4, read: 1}) } } yield 1 }
  }
  try { yield* until(me, piece, called, ends) } finally { n.dip = null; Object.assign(n, HEAD); b.turning = 0; set(s.armR, LIE.elbow, LIE.wrist, "lie"); Object.assign(m, {read: 1, down: 1, lid: .4, jaw: 0, y: 0}); me.held = false; rests(me) }
}
// 8. The shoulder. The Old One nods off, deeper each time, until his head has nowhere to go but the shoulder beside it. The Marquis says nothing. He reads on with his head bent aside, for as long as it takes; and when the other one starts up, his stays bent a moment longer
// SINKS: where the Old One's head is. The first four as he always nods; then on, inwards and down, in front of the Marquis and the corner of the book, until his cheek lies on something
const SINKS = [{tip: -10, y: -4, lid: .5}, {tip: -12, y: -4, lid: .5}, {tip: -12, y: -3, lid: 1}, {tip: -14, y: -2, lid: 1}, {tip: -22, y: -1, x: 3, lid: 1}, {tip: -30, y: 0, x: 0, lid: 2, over: true}, {tip: -40, y: 1, x: -3, lid: 2, over: true}, {tip: -42, y: 2, x: -4, lid: 2, over: true}], TOUCH = 6
const sinks = (me, i, o = {}) => { Object.assign(me.s.left, {over: false, x: 5, tip: -14, y: -2, lid: 1, jaw: 0, ear: 0, look: 0}, SINKS[i], o); me.sunk = i }
// he starts up: wide awake, and has been the whole time
function* starts(me, from) { const o = me.s.left; for (const [i, k, x] of [...from, [3, 1, {lid: 0}]]) { sinks(me, i, x); yield k } Object.assign(o, {tip: -6, y: -5, ear: -.6}); yield 5; o.ear = 0; o.y = -4; yield 8; sinks(me, 0); yield 1 }
export function* shoulder(me, {called = () => false} = {}) {
  const {s} = me, o = s.left, m = s.mid, n = s.right, lines = () => me.run((function* () { for (;;) yield* me.line() })(), "mid"); while (me.busy.leaf) yield 1; me.hush("left", "right", "mid"); Object.assign(n, HEAD); sinks(me, 0)
  const goes = function* (list) { for (const [i, k, x] of list) { sinks(me, i, x); yield k } }, bends = function* (list) { for (const [t, x, k] of list) { m.tip = t; m.x = x; yield k } }
  const piece = (function* () {
    lines(); yield 20; yield* goes([[1, 18], [2, 20], [3, 30]]); yield* starts(me, []); yield 26          // once, as so often
    yield* goes([[1, 12], [2, 14], [3, 12], [4, 7], [5, 24]]); n.look = -1; yield 10; yield* starts(me, [[4, 2, {lid: .5}]]); yield 34; n.look = 0          // twice, and further
    yield* goes([[1, 10], [2, 12], [3, 10], [4, 7], [5, 9]]); me.stop("mid"); m.lid = .4; sinks(me, TOUCH); m.tip = 2; yield 3; m.look = 0; n.look = -1; n.ear = .66; yield 26          // and there he lies. The Marquis's eyes have stopped in the middle of the line. He knows. He says nothing
    yield* bends([[4, 1, 4], [6, 1, 4], [8, 2, 4]]); sinks(me, 7); yield 12; lines(); yield 40; n.ear = 0; yield 20; n.look = 0          // he makes room, and reads on
    for (let i = 0; i < 5; i++) { sinks(me, 7, {jaw: .2}); yield 30; sinks(me, 7); yield 34; if (i === 2) { n.look = -1; yield 30; n.look = 1; yield 20; n.look = 0 } }
    yield* starts(me, [[6, 2, {lid: 0}], [5, 1, {lid: 0}], [4, 1, {lid: 0}]]); o.look = 2; yield 14; o.look = 0; yield 20          // was something? Nothing was. Only the other one's head is still where it was, and there's nobody lying there any more
    me.stop("mid"); m.lid = .4; m.look = -1; yield 12; yield* bends([[6, 2, 4], [4, 1, 4], [2, 1, 4], [0, 0, 6]]); lines(); yield 50
  })()
  const ends = function* () {
    m.lid = .4; for (let k = 0; ; k++) { const mid = m.tip || m.x; if (!me.sunk && !mid && o.tip === -10) return
      if (me.sunk && (k % 2 === 0 || !mid)) sinks(me, me.sunk === 3 ? 0 : me.sunk > 3 ? me.sunk - 1 : 0); else if (mid) { m.tip = Math.max(0, m.tip - 2); m.x = m.tip > 6 ? 2 : m.tip > 2 ? 1 : 0 } else sinks(me, 0)
      yield 1 }
  }
  try { yield* until(me, piece, called, ends) } finally { sinks(me, 0); Object.assign(n, HEAD); Object.assign(m, {read: 1, down: 1, lid: .4, tip: 0, x: 0}); me.stop("left"); me.busy.left = false; me.run(me.dozing(), "left"); rests(me) }
}
// 4. He eats a page. Is the Old One asleep? Is the Nose looking elsewhere? Then he tears a corner off, very quietly, and eats it, reading. And looks up, and there you are. He stops chewing. Over his head nine bats look somewhere else, one after the other
// The way of his hand from the chair to the corner of the page, a dot at a time: [the drawing, how far it's turned at the wrist, elbow and wrist from and to, how far its fingers are spread]
const NIPS = [], last = what => NIPS.findLastIndex(n => n[2] === what && !n[3].roll)
for (const [what, roll, [e, w], [f, x], wide = [0, 0]] of [["lie", 0, [LIE.elbow, LIE.wrist], [[61, -58], [52, -53]], [0, 1]], ["swing", -30, [[61, -58], [51, -56]], [[60, -57], [49, -58]]], ["swing", 0, [[60, -56], [47, -59]], [[59, -55], [45, -62]]], ["swing", 22, [[59, -55], [44, -64]], [[59, -55], [43, -65]]],
  ["turn", 0, [[59, -55], [42, -66]], [[58, -55], [40, -69]]], ["turn", 28, [[58, -55], [40, -70]], [[58, -55], [39, -72]]], ["pinch", 0, [[58, -55], [38, -73]], [[58, -55], [38, -73]]]]) {
  const n = Math.max(1, Math.round(Math.max(Math.abs(x[0] - w[0]), Math.abs(x[1] - w[1])))), at = (a, b, i) => a.map((v, k) => Math.round(v + (b[k] - v) * i / n)); for (let i = 0; i <= (what === "pinch" ? 0 : n); i++) NIPS.push([at(e, f, i), at(w, x, i), what, {wide: Math.round(2 * (wide[0] + (wide[1] - wide[0]) * i / n)) / 2, roll, holds: what === "pinch" ? 1 : 0}])
}
const WAITS = last("swing"), HAS = NIPS.length - 1, PULLS = HAS + 1          // here it stands still in the air; here it has the corner; and from here on it pulls: twice, then the corner is off, and the hand takes it to his mouth. PULLS itself: it has let go
for (const [x, y, holds] of [[38, -73, 0], [39, -73, 2], [40, -74, 2], [41, -74, 3], [42, -75, 3], [45, -76, 3], [46, -76, 3], [45, -78, 4], [43, -79, 5], [42, -78, 6], [41, -76, 7], [40, -73, 8]]) NIPS.push([[58, -55], [x, y], "pinch", {holds}])
const nips = (me, i) => { const [e, w, what, more] = NIPS[i]; set(me.s.armR, e, w, what, {holds: 0, roll: 0, ...more}); me.nipped = i }
// All nine have woken and watch him eat. Then they look somewhere else, the one next to his head first, then to both sides outwards, and last of all the little one, who hasn't understood yet that one has to
const SHY = [3, 4, 2, 5, 8, 1, 7, 0, 6], hung = me => SHY.map(i => me.flock[i]).filter(b => b.mode === "hang")
const stares = me => me.run((function* () { try { for (const b of [...hung(me)].reverse()) { const big = b.r.kind === "tiny"; b.wake = big ? 2 : .5; yield 4; if (!big) b.wake = 1; yield 3 } yield 9999 } finally { for (const b of hung(me)) if (b.turns == null) b.wake = 0 } })(), "shy")
const shies = b => { b.wake = 0; b.turns = (b.r.x < 0 ? -1 : 1) * (b.r.flip ? -1 : 1) * 3 }
const unshy = me => { me.stop("shy"); SHY.forEach((i, k) => { const b = me.flock[i]; if (b.turns != null) me.run((function* () { yield 1 + 2 * k; b.turns = null })()) }) }
export function* eats(me, {called = () => false} = {}) {
  const {s} = me, o = s.left, m = s.mid, n = s.right, b = s.book, lines = () => me.run((function* () { for (;;) yield* me.line() })(), "mid"); while (me.busy.leaf) yield 1; me.hush("left", "right", "armR", "mid"); Object.assign(n, HEAD); sinks(me, 0); me.nipped = 0
  const looks = function* (list) { for (const [l, k] of list) { m.look = l; yield k } }
  const chews = () => me.run((function* () { for (;;) for (const [j, y, k] of [[.2, 0, 2], [.6, 0, 3], [.4, 0, 2], [.2, 1, 3], [0, 1, 2]]) { m.jaw = j; m.y = y; yield k } })(), "chew")          // his whole head goes with it
  const piece = (function* () {
    lines(); for (const [i, k] of [[1, 12], [2, 14], [3, 8]]) { sinks(me, i); yield k } n.look = 2; yield 16; me.stop("mid"); m.lid = .4; m.look = 0; yield 14          // he has stopped reading
    Object.assign(m, {read: 0, down: .66}); yield* looks([[-1, 20], [0, 2], [1, 20], [0, 2]]); Object.assign(m, {read: 1, down: 1}); yield 14          // asleep. And that one is counting candles. Nobody has seen anything
    for (let i = 1; i <= WAITS; i++) { nips(me, i); yield 2 } n.ear = -.6; m.look = 1; yield 3; n.ear = 0; yield 16; m.look = 0; for (let i = WAITS + 1; i <= HAS; i++) { nips(me, i); yield 2 } yield 6          // the hand goes up by itself, as it were. An ear moved: it stands still, in the middle of the air
    // It pulls, and the book gives a little; again; and then it's off, and the hand flies back with it. Has anybody heard?
    b.bitten = b.n; b.bite = .5; nips(me, PULLS + 1); me.onSound?.("paper", .25); yield 2; nips(me, PULLS + 2); b.x = -8; yield 4; m.look = -1; yield 9; nips(me, PULLS + 1); b.x = -9; yield 4; m.look = 0; yield 2; nips(me, PULLS + 2); yield 1; b.bite = .95; b.x = -8; nips(me, PULLS + 3); me.onSound?.("paper", .25); yield 2; nips(me, PULLS + 4); yield 5
    b.bite = 1; me.onSound?.("paper", .4); nips(me, PULLS + 5); b.x = -10; yield 1; nips(me, PULLS + 6); yield 1; b.x = -9; yield 6; m.look = 1; yield 9; m.look = 0; yield 4
    nips(me, PULLS + 7); yield 2; m.jaw = .2; nips(me, PULLS + 8); yield 2; m.look = 1; m.jaw = .4; m.x = 1; nips(me, PULLS + 9); yield 2; m.jaw = .6; m.x = 2; nips(me, PULLS + 10); yield 2; nips(me, PULLS + 11); yield 3; m.paper = 3; m.jaw = .2; nips(me, PULLS); yield 4; m.x = 1; m.look = -1; for (let i = HAS - 4; i > 0; i -= 4) { nips(me, i); if (i < 9) m.x = 0; yield 2 } nips(me, 0); m.x = 0; yield 6
    chews(); stares(me); m.look = 0; yield 24; m.look = 1; yield 14; m.look = -1; yield 22          // and reads on, more or less
    Object.assign(m, {read: 0, look: 0}); for (const d of [.66, .33, 0]) { m.down = d; yield 2 } yield 13; me.stop("chew"); Object.assign(m, {lid: 0, jaw: .2, y: 0}); yield 20          // there's somebody
    for (const b of hung(me)) { if (b.r.kind === "tiny") yield 16; shies(b); yield 6 } yield 20; n.look = -1; yield 16
    for (const p of [2, 1, 0]) { m.jaw = p ? .2 : 0; m.paper = p; yield p ? 3 : 8 } m.y = -1; yield 4; m.y = 1; yield 3; m.y = 0; yield 14; m.lid = .4; for (const d of [.33, .66, 1]) { m.down = d; yield 3 } m.read = 1; lines(); yield 34          // down it goes, and it hasn't happened
    n.look = 0; unshy(me); for (const y of [-2, -1, -2, -1, -2, -1]) { n.y = y; yield 3 } n.look = -1; yield 20; n.look = 0; yield* starts(me, []); yield 20          // what smells of paper here?
  })()
  const ends = function* () {
    me.stop("chew"); unshy(me); b.x = -9; if (b.bitten === b.n && b.bite < 1) b.bitten = null
    for (let k = 0; ; k++) { const head = m.down < 1 || m.x || m.y || m.paper || m.jaw; if (!me.nipped && !me.sunk && !head) return
      if (me.nipped && (k % 2 === 0 || !head && !me.sunk)) nips(me, me.nipped > HAS && b.bitten === b.n ? HAS - 1 : me.nipped > HAS ? HAS : Math.max(0, me.nipped - 5))
      else if (m.paper || m.jaw) Object.assign(m, {paper: 0, jaw: 0, lid: .4}); else if (head) Object.assign(m, {down: m.down > .6 ? 1 : m.down + .34, read: 1, x: 0, y: 0, lid: .4, look: 0}); else sinks(me, 0)
      yield 1 }
  }
  try { yield* until(me, piece, called, ends) } finally { me.stop("chew"); unshy(me); if (b.bite < 1) b.bitten = null; b.x = -9; set(s.armR, LIE.elbow, LIE.wrist, "lie", {holds: 0, roll: 0}); me.nipped = 0; sinks(me, 0); Object.assign(n, HEAD); Object.assign(m, {read: 1, down: 1, lid: .4, jaw: 0, paper: 0, x: 0, y: 0}); me.stop("left"); me.busy.left = false; me.run(me.dozing(), "left"); rests(me) }
}
// 5. He has lost his place. Somebody touched him and he looked up; down again, and where was he? The Nose, who can't read, knows it. He looks at where the snout is pointing, and reads on somewhere else, out of pride
export function* lost(me, {called = () => false, sure = false} = {}) {
  const {s} = me, m = s.mid, n = s.right; me.hush("right", "mid"); Object.assign(n, HEAD); me.dipped = 0; Object.assign(m, {read: 1, down: 1, lid: .4, look: 0})
  const looks = function* (list) { for (const [l, k] of list) { m.look = l; yield k } }, goes = function* (list) { for (const [i, k] of list) { dips(me, i); yield k } }
  const piece = (function* () {
    yield 5; m.y = -1; yield 2; for (const [a, z] of [[4, 2], [2, 0]]) { for (let i = -2; i < 2; i++) { m.y = i; m.look = -1; yield a; if (z) { m.look = 0; yield z } m.look = 1; yield a } if (z) { m.look = 0; m.y = -1; yield 1 } }          // down the page, line by line, with a jerk back up, and once more at twice the speed
    m.look = 0; m.y = 2; yield 2; m.y = 3; yield 3; m.ear = .5; yield 1; m.ear = 1; yield 13          // he bends down to it: it was here somewhere
    if (sure || me.rand() < .7) {
      yield* goes([[1, 2], [2, 2]]); m.ear = .5; yield* goes([[3, 2]]); m.ear = 0; yield* goes([[4, 4], [3, 3], [4, 12]]); m.look = 1; yield 13; for (const y of [2, 1]) { m.y = y; yield 1 } m.y = 0; m.look = 0; yield 3; m.look = -1; yield 3; m.tip = -2; yield 24          // there. No, thank you
      yield* goes([[3, 3], [2, 2], [1, 2]]); dips(me, 0); n.ear = .33; n.tip = 12; yield 14; n.ear = 0; n.tip = 8; m.tip = 0
    } else { m.ear = 0; yield* looks([[1, 9], [0, 2]]); m.y = 1; yield* looks([[-1, 4]]); m.y = 0; yield 6 }          // or he pretends to have found it by himself
    me.run((function* () { for (;;) yield* me.line() })(), "mid"); yield 24
  })()
  const ends = function* () { for (;;) { const nose = n.tip !== 8, mid = m.y || m.tip || m.ear; if (!me.dipped && !nose && !mid) return; if (me.dipped) dips(me, me.dipped - 1); else if (nose) { n.tip = 8; n.ear = 0 } else Object.assign(m, {y: m.y - Math.sign(m.y), tip: 0, ear: 0}); yield 1 } }
  try { yield* until(me, piece, called, ends) } finally { n.dip = null; Object.assign(n, HEAD); Object.assign(m, {read: 1, down: 1, lid: .4, y: 0, tip: 0, ear: 0}); rests(me) }
}
// 6. They pant. Not a scene but how it is while the Thor is really hot (me.hot, as the system counts it: from 2 on the Nose, from 3 on the Old One as well, asleep). Hot means that only every fourth moment is painted;
// so nothing here stands shorter than four, and it looks the same whether four, twelve or twenty-four pictures are drawn in a second. Nothing is drawn more often for it
export function* pants(me, who) {
  const h = me.s[who], old = who === "left", need = old ? 3 : 2, hot = () => me.hot >= need && !me.asleep, was = {tip: h.tip, y: h.y}, base = old ? -2 : h.y; let snap = false
  const stays = function* (n) { for (; n > 0; n--) { if (!hot()) return true; yield 1 } return !hot() }, at = function* (tongue, jaw, n, nod = 0) { h.tongue = tongue; h.jaw = jaw; h.y = base + nod; return yield* stays(n) }
  try {
    if (old) { Object.assign(h, {tip: -14, y: -2, lid: 1}); if (yield* stays(24)) return } else { h.lid = 0; h.ear = .33 }
    if (yield* at(0, .2, 8)) return; if (yield* at(1, .4, 8)) return; snap = true
    for (;;) {
      for (let i = me.between(8, 14); i > 0; i--) for (const [t, j, nod, n] of old ? [[2, .4, 0, 4], [2, .4, -1, 12], [3, .6, 0, 4], [3, .6, 1, 12]] : [[1, .4, -1, 4], [2, .6, 0, 4], [3, .8, 1, 4], [2, .6, 0, 4]]) if (yield* at(t, j, n, nod)) return          // and his whole head nods with it
      if (old) continue; if (yield* at(1, .4, 4, -1)) return; if (yield* at(0, 0, 16)) return; h.look = me.pick([2, -1, 0]); if (yield* at(0, .2, 4)) return          // he swallows, and has to begin again at once
    }
  } finally { h.tongue = 0; h.jaw = 0; Object.assign(h, was, {ear: 0, look: 0, lid: old ? .5 : 0}); me.cooled = snap }
}
// It has cooled down: snap, all shut at the same moment, and nobody did anything. The Nose looks at the ceiling
export function* innocent(me) { const n = me.s.right; n.ear = -.6; yield 8; n.ear = 0; n.look = -1; for (const [t, k] of [[14, 4], [22, 44]]) { n.tip = t; yield k } n.look = 1; yield 16; n.look = 0; for (const [t, k] of [[14, 4], [8, 8]]) { n.tip = t; yield k } }
// And the Marquis doesn't pant. He only pulls at his lace, with one claw, and goes on reading. It hangs out until it's cooler
const AIR = [[LIE.elbow, LIE.wrist, "lie"], [[61, -58], [52, -53], "lie", 1], [[60, -57], [46, -60], "swing"], [[59, -56], [38, -66], "turn"], [[58, -55], [19, -67], "pinch"], [[58, -55], [22, -64], "pinch"]]
export function* airs(me, {called = () => false} = {}) {
  const {s} = me; while (me.busy.leaf) yield 1; me.hush("armR"); me.airing = 0; const goes = i => { const [e, w, what, wide = 0] = AIR[i]; set(s.armR, e, w, what, {wide}); me.airing = i }
  const piece = (function* () { for (let i = 1; i < 5; i++) { goes(i); yield 4 } yield 4; for (const [i, k, n] of [[5, 1, 8], [4, 1, 8], [5, 3, 8], [4, 2, 4], [5, 3, 4], [4, 2, 12]]) { goes(i); s.lace = k; if (k > 2) me.onSound?.("cloth", .4); yield n } for (const i of [3, 2, 1, 0]) { goes(i); yield 4 } })()
  const ends = function* () { if (me.airing === 5) goes(4); while (me.airing) { yield 1; goes(me.airing - 1) } }
  try { yield* until(me, piece, called, ends) } finally { set(s.armR, LIE.elbow, LIE.wrist, "lie"); s.lace = me.hot > 1 ? 2 : 0; me.busy.armR = false; me.over = me.n; me.run(me.drumming(), "armR") }
}
// As always: each of them goes on with his own
function rests(me) { me.busy = {}; me.stop("mid"); me.run(me.reading(), "mid"); me.over = me.n; me.run(me.watching(), "right"); if (!me.acts.some(a => a.name === "armR" && !a.over)) me.run(me.drumming(), "armR") }
// Which ones there are. Each is in here once it's finished
export const QUIRKS = {itch, page, shoulder, eats}, WHEN = {airs, lost}          // the second ones don't take turns: they have a reason of their own
// And one he only has as long as the glove his gun has become is on his hand
export const WORN = STINGS ? {stung: (l, o) => stung(l, o)} : {}
// Goes through a piece once where nobody sees it, and draws what's new in it, one part at each step: then nothing is drawn for the first time while he moves
const HIS = /^(mid|side|sleeve|arm|front|lap|neck|reached|faces|vee|edge|yoke|lace|torn)/
export function* rehearses(stage, piece) {
  const l = new Life(7, {born: true}), act = l.run(piece(l, {sure: true})), todo = [], seen = new Set(), none = {w: 1, h: 1, ox: 0, oy: 0, data: new Uint8Array(4), more: {heart: [0, 0]}}, part = (key, make) => { if (HIS.test(key) && !seen.has(key) && !stage.needs(key)) todo.push([key, make]); seen.add(key); return none }, dry = {part, drawn: part, start() {}, dot() {}, sprite() {}, finish() {}}
  for (let i = 0; i < 8; i++) { writes(i); yield 0 }          // what's written on the pages
  // Each moment breathed in and breathed out, for nobody knows which it will be. And what's new of the book on each of its four pages, straight as at first and leaning as he picks it up again: it may be any of them by then
  const {s} = l, b = s.book; for (let i = 0; !act.over && i < 2000; i++) {
    l.step(); const {breath} = s, {n, bitten, lean} = b, was = seen.size; for (s.breath of new Set([0, 1, breath])) { draw(dry, l.state); yield 0; while (todo.length) { stage.drawn(...todo.shift()); yield 1 } } s.breath = breath
    if (seen.size > was && [...seen].slice(was).some(k => k.startsWith("vee"))) { for (let k = 1; k < 8; k++) { b.lean = k & 4 ? 2 : 0; b.n = n + k % 4; if (bitten != null) b.bitten = bitten + k % 4; draw(dry, l.state); yield 0; while (todo.length) { stage.drawn(...todo.shift()); yield 1 } } Object.assign(b, {n, bitten, lean}) }
  }
}
// Turning a page as he always does: a page that's painted for the first time while it turns holds up the picture
const turns = gone => function* (me) { const b = me.s.book; me.stop("mid"); me.busy.leaf = true; if (gone) { b.bitten = b.n; b.bite = 1 } for (let i = 0; i <= gone; i++) { yield 2; yield* me.turnsLeaf(me.s.armR, b); yield 2 } me.busy.leaf = false; if (!gone) { yield* closes(me); yield* opens(me); yield 2; yield* shuts(me) } }          // and shutting the book, opening it, and shutting it with a slam because a letter comes: he may be at any page then. gone: the corner is, and it goes with its page and is missing from the next one's back
// When one of them has its turn (how often: pace.js), never the same twice in a row, and rather one that hasn't been for long. Whether he may at all, the cave says (idle, free in below.js).
// While the Thor is hot there's none of them, only the lace, once
export class Whims {
  constructor(cave, all = QUIRKS) { this.cave = cave; this.life = cave.life; this.own = all; this.past = []; this.had = false; try { const was = JSON.parse(sessionStorage.getItem("quirks")); if (Array.isArray(was)) this.past = was.filter(n => Object.hasOwn({...all, ...WORN}, n)) } catch { /* then he has no memory of it */ } this.waits(SOON) }
  get all() { return clad(this.life.s) ? {...this.own, ...WORN} : this.own }          // with the glove on there's one more
  waits(w = HABITS) { this.left = 24 * this.life.between(...w); this.next = this.picks(); this.made = null }
  picks() {
    const names = Object.keys(this.all), late = names.map(n => this.past.lastIndexOf(n)), fresh = names.find(n => WORN[n] && this.past.length && !this.past.includes(n)); if (fresh) return fresh          // he has had others by now, but never that one with the glove: then it's its turn
    const list = names.filter((n, i) => late[i] < 0 || this.past.length - late[i] > names.length / 2); return this.life.pick(list.length ? list : names.filter(n => n !== this.past.at(-1)))
  }
  // The first thing of all that's painted beforehand is his book: he turns a page after a quarter of a minute already, and a round takes a slow device longer than that. book: the stage that has it
  *books(stage) { try { yield* rehearses(stage, turns(0)) } finally { this.book = stage } }
  // What the next one needs, what he needs for turning a page, and when somebody touches him: the cave has it drawn while he reads. stage: another one than last time, and everything is new
  *makes(stage) { const next = this.next; try { for (const p of [turns(0), lost, this.all[next], ...(next === "eats" ? [turns(1)] : [])]) yield* rehearses(stage, p) } finally { if (next === this.next) this.made = stage } }
  // Once in every moment. Gives the name of the one whose turn it is
  moment() {
    const c = this.cave, l = this.life, {s} = l, lately = l.lost != null && l.n - l.lost < 3; l.lost = null; if (!c.idle(true) || s.right.up || [s.left, s.mid, s.right].some(h => h.poked)) return null
    if (l.hot > 1) { if (this.aired || !s.right.tongue) return null; this.aired = true; return "airs" } this.aired = false; if (!c.idle()) return null; if (lately) return "lost"
    if (this.left > 0) this.left--; if (this.left > 0 || this.made !== c.stage || !c.free()) return null
    if (!this.all[this.next]) { this.next = this.picks(); this.made = null; return null }          // the glove is gone, or just the ring
    const name = this.next, names = Object.keys(this.all); this.past = [...this.past, name].slice(-2 * names.length); try { sessionStorage.setItem("quirks", JSON.stringify(this.past)) } catch { /* as above */ } return name
  }
  // called: somebody wants something of him. had: he has had one since the cave was opened, so from now on he may get up (reads in below.js)
  *plays(name, called) { const l = this.life; l.quirk = name; try { yield* (WHEN[name] || this.all[name])(l, {called}) } finally { l.quirk = null; this.had = true; this.waits() } }
}
export const plays = {itch: (l, o) => l.run(itch(l, o), "show"), page: (l, o) => l.run(page(l, o), "show"), shoulder: (l, o) => l.run(shoulder(l, o), "show"), eats: (l, o) => l.run(eats(l, o), "show"), lost: (l, o) => { l.run(l.looksUp()); l.later(47, () => l.run(lost(l, o), "show")) },
  airs: (l, o) => { l.hot = 2; return l.run(airs(l, o), "show") },
  heat: l => l.run((function* () { l.hot = 2; yield 60; yield* airs(l); yield 150; l.hot = 3; yield 330; l.hot = 1 })(), "show")}
