// He goes to his bookcase. He doesn't walk round the chair like somebody who's looking for the light switch: he gets up, the dark climbs up him, only the eyes are left, and they shut.
// Then two of them open again between the post and the shelf. His staff stands before the empty chair meanwhile and keeps an eye on you.
import {P} from "./play.js"
import {LIE} from "./scene.js"
import {set} from "./room-life.js"
import {closes, unfolds, resumes} from "./errand.js"
const INK = 9, THIN = 6
function* black(s, n = 2) { for (let i = 1; i <= INK; i++) { s.ink = i / INK; yield n } }
function* coloured(s, n = 2) { for (let i = INK - 1; i >= 0; i--) { s.ink = i / INK; yield n } }
function* thins(s, n = 2) { for (let i = 1; i <= THIN; i++) { s.thin = i / THIN; yield n } }
function* thickens(s, n = 2) { for (let i = THIN - 1; i >= 0; i--) { s.thin = i / THIN; yield n } }
// A draught goes from one flame to the next, the way he goes and nobody sees him. d: which way
function draught(me, groups, d) { groups.forEach((g, i) => me.run((function* () { yield 1 + i * 5; for (const [l, n] of [[2, 4], [1, 3], [-1, 3], [0, 1]]) { me.s.draught[g] = l * d; yield n } })())) }
export function* walks(me, called = () => false) {
  const {s} = me, {left: l, right: r, mid: m, armR: R} = s; yield* closes(me); me.hush("left", "right"); Object.assign(l, {lid: .5, ear: 0, look: 0, tip: -10, y: -4}); Object.assign(r, {lid: 0, ear: 0, look: 0, tip: 8, jaw: 0}); m.read = 0; m.down = .3; yield 3; m.down = 0
  // up: first a little down, then his weight goes over his feet
  s.sag = 1; s.lowL = s.lowR = 1; yield 3; s.sag = 0; set(R, [58, -53], [55, -36], "hang"); for (const [up, half, n] of [[5, 1, 2], [12, 1, 2], [19, .5, 2], [25, 0, 2], [24, 0, 1]]) { s.up = up; s.stands = half; yield n } s.lowL = s.lowR = 0; yield P(16)
  yield* black(s); yield 6; m.lid = 1; yield 3; m.lid = .4; yield P(10); yield* thins(s); yield P(10); l.lid = 1; yield 5; r.lid = 1; yield 7; m.lid = 1; yield 4; s.lids = 1; yield 1
  Object.assign(s, {away: 1, up: 0, stands: null}); s.book = {...s.book, y: -40}; set(R, LIE.elbow, LIE.wrist, "lie"); draught(me, [8, 4, 2], -1); yield P(20)
  // and there he is
  const h = s.shelf = {reach: 0, sniff: 0, look: 0, lid: 0, tilt: 0, breath: 0, book: false}; s.staffX = 1; s.lids = 0; yield P(14); yield* thickens(s); yield 4; yield* coloured(s)
  const breath = me.run((function* () { for (;;) { yield 46; h.breath = 1; yield 58; h.breath = 0 } })()), looks = me.run((function* () { for (;;) { yield me.between(30, 80); h.look = me.pick([0, 2, 2, -1]); if (me.rand() < .5) { h.lid = 1; yield 3; h.lid = 0 } } })())
  for (const [x, t, n] of [[-1, 0, 10], [-2, 6, 14], [-2, 0, 8], [-1, -4, 16], [0, 0, 8]]) { if (called()) break; h.sniff = x; h.tilt = t; yield n }          // along the backs of the books
  if (!called()) { for (const [q, n] of [[1, 4], [2, 9]]) { h.reach = q; yield n } s.gap = !s.gap; h.reach = 3; h.book = true; me.onSound?.("page"); yield 8; for (let i = 0; i < 5; i++) me.puff(-101 + 5 * me.rand(), -122 + 6 * me.rand(), {vx: .5 * (me.rand() - .5), vy: -.1, g: .02, life: 26, lift: -2, fade: .06}); yield 10; h.reach = 1; h.book = false; yield 3; h.reach = 0
    for (let i = 0; i < 150 && !called(); i++) { if (i === 60) h.tilt = 6; if (i === 90) h.tilt = 0; yield 1 } }          // he reads a little, standing
  me.stopIt(breath); me.stopIt(looks); h.look = 0; h.lid = 0
  const n = called() ? 1 : 2; yield* black(s, n); yield 6; yield* thins(s, n); yield P(8); h.lid = 1; yield 4; s.lids = 1; s.shelf = null; s.staffX = null; draught(me, [2, 4, 8], 1); yield P(16)
  Object.assign(s, {away: 0, lids: 0}); s.book.n++; l.lid = r.lid = 1; m.lid = 1; yield 1; m.lid = .4; yield 6; r.lid = 0; yield 4; l.lid = .5; yield P(6); yield* thickens(s, n); yield 3; yield* coloured(s, n); s.ink = s.thin = 0; yield P(8); m.down = .5; yield 2; yield* unfolds(me); yield* resumes(me)
}
