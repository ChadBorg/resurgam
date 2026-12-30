// The grand staff when he gets up: it doesn't go with him, it stays in its crack. He takes it by the throat and squeezes its light out; that runs down through the crack into his fist and lies round his finger. So he has his ring for the seal, and it hangs there and waits.
// When he sits again he gives the light back. about.js asks for these three instead of becomes(), returns() and snaps() (change.js) as long as s.grand is there
import {P, lerp} from "./play.js"
import {MAT as M} from "./paint.js"
import {set} from "./room-life.js"
import {Hand, splits, soft, OX} from "./change.js"
import {HOLDS, ONTO, UP, stands} from "./fused.js"
// Whether he gets up with it at all. false: before he does, it burns back into the old one, and that one goes with him as ever. Then the grand one is only there from the scene with the gun until he gets up or the app starts anew
export const LENDS = true
const eighth = v => Math.round(v * 8) / 8, glows = (s, a, b, more) => {          // while it screams its jaw is torn open and shakes (cries: since how many pictures), and afterwards it falls shut in two pictures, not in one
  const was = s.grand || {}, cries = more.face === "scream" ? (was.cries || 0) + 1 : 0, shuts = more.face === "rest" && !more.droop ? (was.cries ? 9 : was.droop?.[0] === 9 ? 3 : 0) : 0
  s.grand = {a: eighth(a), b: eighth(b), once: true, ...more, ...(cries && {cries, jaw: [.4, .8, 1][cries - 1] ?? Math.round(19 * (.82 + .09 * Math.sin(cries * .8))) / 19}), ...(shuts && {droop: [shuts, shuts]})}
}
const RUN = 2.15          // how far the light runs, as great.js counts it: through the stone, then down the face
export function* lends(me) {
  const {s} = me, {left: l, right: r, mid: m} = s, H = Hand(me), {a} = H; me.stop("stone"); s.lent = true; me.held = true; m.look = -1; m.down = .1; l.look = -1; l.tip = -4
  // his hand shuts. Both halves of the stone fill, and what is still alive chokes
  me.onSound?.("gags"); me.onFeel?.("tap"); s.chest = 1; for (let i = 0; i <= 9; i++) { const k = soft(i / 9); glows(s, lerp(.25, 1, k), lerp(.5, 1, k), {face: i < 2 ? "rest" : "scream", ...(i === 1 && {droop: [4, 4]})}); l.ear = r.ear = k * .6; if (i === 5) s.chest = 0; yield 1 }
  me.onSound?.("howls"); for (let i = 1; i <= 14; i++) { const k = i / 14; glows(s, lerp(1, .125, soft(k)), lerp(1, .125, soft(k)), {face: "scream", run: Math.round(RUN * k * 20) / 20, hot: k > .3 ? .6 : 0}); if (i === 7) me.onFeel?.("tap"); yield 1 }
  // it has him by the finger: that hurts him as well
  me.held = false; me.run(stands(me), "stone"); Object.assign(a, {elbow: [...HOLDS.elbow], wrist: [...HOLDS.wrist], what: "staff", how: 0, out: 0}); s.armL.fist = true; s.band = {lit: 1, crack: 1}; me.onSound?.("split"); me.onFeel?.("thud"); H.jerk(1.6); splits(me, OX + 1, -86, 9, .9); Object.assign(l, {jaw: 1, lid: 1, ear: 1, tip: 12}); Object.assign(r, {jaw: .4, lid: 1, ear: 1}); m.lid = .6; H.put(); yield 2
  const from = {elbow: [...a.elbow], wrist: [...a.wrist]}, before = {elbow: [57, -56], wrist: [66, -56]}, mixed = (p, q, k) => p.map((v, i) => lerp(v, q[i], k)); for (let i = 1; i <= 9; i++) { const k = soft(i / 9); if (i === 2) { a.what = "cramp"; s.armL.fist = false } a.out = i > 1 ? 1 : 0; a.how = 1.15; a.elbow = mixed(from.elbow, before.elbow, k); a.wrist = mixed(from.wrist, before.wrist, k); H.put(); s.band.lit = i < 3 ? 1 : .6; yield 1 }
  for (const [c, much, n] of [[2, .8, 17], [3, 1.2, 12]]) { me.onSound?.("split"); me.onFeel?.("tap"); s.band = {lit: 1, crack: c}; H.jerk(much); splits(me, ...H.ring, 3 + 2 * c, 1); Object.assign(l, {jaw: .4 + .2 * c, lid: 1, tip: 4 + 2 * c}); for (let i = 0; i < n; i++) { a.how = 1.15 + (i < 2 ? .15 : 0); H.put(); s.band.lit = 1 - .4 * Math.min(1, i / 6); yield 1 } }
  // the pain goes, his fingers open one after the other, and the head in the middle looks at it: as in change.js
  Object.assign(l, {jaw: .15, lid: .5, ear: .2, tip: -2, x: 0}); Object.assign(r, {jaw: 0, lid: 0, ear: 0}); a.out = 0; m.lid = .2; for (let i = 1; i <= 14; i++) { a.how = lerp(1.15, -1, soft(i / 14)); H.put(); s.band.lit = .6 + .2 * Math.sin(i * .5); yield 1 } l.lid = 0; l.jaw = 0; const low = [...a.wrist]; for (let i = 0; i < P(30); i++) { a.wrist = mixed(low, [80, -82], soft(Math.min(1, i / 24))); H.put(); s.band.lit = .6 + .3 * Math.sin(i * .35); yield 1 }          // he lifts it before his eyes, and from there he strikes
  return H
}
// He sits, his hand on the shut book: it burns, he reaches over, and the light goes back up
export function* repays(me) {
  const {s} = me, {left: l, mid: m, armL: L} = s, ring = v => { s.band = {lit: v, crack: 3} }; me.up = true; me.hush("left", "right", "mid"); s.lent = true
  for (const v of [.3, 1, .4]) { ring(v); yield 2 } ring(1); me.onSound?.("split"); L.loose = 3; Object.assign(l, {look: -1, ear: .6, lid: 0}); m.look = -1; yield 2; L.loose = 4; yield 1
  for (const [e, w, what, o] of ONTO.slice(1, 8).reverse()) { set(L, e, w, what, {roll: 0, how: 0, out: 0, whole: 0, fist: true, turns: 1, ...o}); yield 1 } me.onSound?.("cloth")          // the way on which he lets go of it, backwards
  set(L, HOLDS.elbow, HOLDS.wrist, "staff", {...UP, roll: 0, how: 0, out: 0, fist: true, turns: 0}); me.onSound?.("claws"); me.onFeel?.("tap"); yield 3; me.stop("stone"); s.band = null; splits(me, OX + 1, -62, 6, .9)
  me.onSound?.("coils"); for (let i = 1; i <= 12; i++) { const k = i / 12; glows(s, .125, .125, {face: "beaten", run: Math.round(RUN * (1 - k) * 20) / 20, hot: k < .7 ? .6 : 0}); yield 1 }
  me.onSound?.("heart"); me.onFeel?.("thud"); s.lent = false; Object.assign(l, {ear: 1, lid: 1}); for (let i = 0; i <= 14; i++) { const k = soft(i / 14); glows(s, lerp(1, .25, k), lerp(1, .5, k), {face: i < 6 ? "scream" : "rest"}); if (i === 4) me.onSound?.("heart2"); if (i === 6) Object.assign(l, {ear: 0, lid: 0}); yield 1 }
  me.run(stands(me), "stone"); for (const [e, w, what, o, n] of ONTO) { set(L, e, w, what, o); yield n } L.roll = 0; m.look = 0; l.look = 0          // me.up stays: he still has to open his book
}
// The way back to the old one: it burns away from the ground up, and the old one comes to light under it and carries what is still there. called: somebody wants him, then it's over in half a second
export function* burns(me, {called = () => false} = {}) {
  const {s} = me; if (!s.grand) return; me.stop("stone"); const {a, b} = s.grand, long = 46; me.onSound?.("gags"); Object.assign(s.stone, {s0: 0, s1: 0, s2: 0, s3: 0, s4: 0})
  try {
    for (let i = 0; i <= long; i += called() ? 5 : 1) {
      const k = Math.round(200 * i / long) / 200, q = Math.min(1, i / 8); glows(s, lerp(a, .125, q), lerp(b, .125, q), {face: i < 3 ? "rest" : i < 30 ? "scream" : "beaten", burnt: k, back: true}); if (i === 6) me.onSound?.("howls"); if (i === 40) me.onSound?.("gone"); smokes(me, 4 - 170 * k, 30); yield 1 }
  } finally { s.grand = null; s.lent = false; me.run(me.alive(), "stone") }
}
const smokes = (me, y, wide) => { for (let j = 0; j < 2; j++) me.puff(OX + 1 + wide * (me.rand() - .5), y, {vx: .3 * (me.rand() - .5), vy: -.3 - .4 * me.rand(), g: -.004, slow: .97, life: 14 + Math.floor(16 * me.rand()), m: me.rand() < .4 ? M.ember : M.dark, lift: 0, fade: .06}) }
// When he has got the glove instead of it (evening.js): without its light it can't hold itself up any more. One bone gives, then the next, then it comes down with its whole weight, into the fire that eats it at the ground. The head that sits next to it looks on until it's gone; the one in the middle reads. alone: his heads are at something else just then, and stay with that
const FALLS = [[12, 0], [15, 13], [17, 11], [25, 12], [28, 34], [30, 31], [38, 33], [40, 42], [42, 68], [44, 110], [46, 164], [47, 192]], fell = i => { let n = 0; while (n < FALLS.length - 1 && FALLS[n + 1][0] <= i) n++; const [p, x] = FALLS[n], [q, y] = FALLS[n + 1] || [p + 1, x]; return Math.round(i <= p ? x : lerp(x, y, (i - p) / (q - p))) }
export function* falls(me, alone = false) {
  const {s} = me, l = alone ? {} : s.left; if (!s.grand) return; me.stop("stone"); if (!alone) me.hush("left"); const {a, b} = s.grand, was = {look: l.look, lid: l.lid}
  try {
    for (let i = 0; i < 50; i++) {
      const q = Math.min(1, i / 8); glows(s, lerp(a, .125, q), lerp(b, .125, q), {face: i < 13 ? "beaten" : i < 38 ? "scream" : "beaten", sunk: fell(i), t: i >> 1, fire: Math.round(8 * Math.min(1, i / 13)) / 8, black: Math.max(0, Math.min(1, (i - 4) / 34))}); if (i === 4) Object.assign(l, {look: -1, lid: .2}); if (i === 13) { me.onSound?.("heave1"); me.onFeel?.("tap"); l.lid = 0 } if (i === 26) { me.onSound?.("heave2"); me.onSound?.("gags"); me.onFeel?.("tap") } if (i === 38) me.onSound?.("heave3"); if (i === 47) { me.onSound?.("thud"); me.onFeel?.("thud"); s.hop = 1 } if (i === 48) s.hop = 0; if (i > 11) smokes(me, 0, 22); yield 1 }
  } finally { s.grand = null; s.lent = false; s.gone_staff = true; s.hop = 0; Object.assign(l, was); if (!alone && !me.asleep) { me.busy.left = false; me.run(me.dozing(), "left") } }
}
// Somebody waits: it's off his finger and back in the staff while the rest of him does something else already
export function* drops(me) {
  const {s} = me; me.stop("stone"); if (s.band) { me.onSound?.("snaps"); s.band = {lit: 1, crack: 3}; yield 1; s.band = null } Object.assign(s, {gone_staff: false, lent: false}); me.onSound?.("heart2"); me.onFeel?.("thud")
  for (let i = 0; i <= 7; i++) { const k = i / 7; glows(s, lerp(1, .25, k), lerp(1, .5, k), {face: i < 5 ? "scream" : "rest"}); yield 1 } me.run(stands(me), "stone")
}
