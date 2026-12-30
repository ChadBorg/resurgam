// The grand staff when he gets up: it doesn't go with him, it stays in its crack. He takes it by the throat and squeezes its light out; that runs down through the crack into his fist and lies round his finger. So he has his ring for the seal, and it hangs there and waits.
// When he sits again he gives the light back. about.js asks for these three instead of becomes(), returns() and snaps() (change.js) as long as s.grand is there
import {P, lerp} from "./play.js"
import {set} from "./room-life.js"
import {Hand, splits, soft, OX} from "./change.js"
import {HOLDS, ONTO, stands} from "./fused.js"
const eighth = v => Math.round(v * 8) / 8, glows = (s, a, b, more) => { s.grand = {a: eighth(a), b: eighth(b), once: true, ...more} }
const RUN = 2.15          // how far the light runs, as great.js counts it: through the stone, then down the face
export function* lends(me) {
  const {s} = me, {left: l, right: r, mid: m} = s, H = Hand(me), {a} = H; me.stop("stone"); s.lent = true; me.held = true; m.look = -1; m.down = .1; l.look = -1; l.tip = -4
  // his hand shuts. Both halves of the stone fill, and what is still alive chokes
  me.onSound?.("gags"); me.onFeel?.("tap"); s.chest = 1; for (let i = 0; i <= 9; i++) { const k = soft(i / 9); glows(s, lerp(.25, 1, k), lerp(.5, 1, k), {face: i < 2 ? "rest" : "scream", ...(i === 1 && {droop: [4, 4]})}); l.ear = r.ear = k * .6; if (i === 5) s.chest = 0; yield 1 }
  me.onSound?.("howls"); for (let i = 1; i <= 14; i++) { const k = i / 14; glows(s, lerp(1, .125, soft(k)), lerp(1, .125, soft(k)), {face: "scream", run: Math.round(RUN * k * 20) / 20}); if (i === 7) me.onFeel?.("tap"); yield 1 }
  // it has him by the finger: that hurts him as well
  me.held = false; me.run(stands(me), "stone"); Object.assign(a, {elbow: [47, -57], wrist: [75, -63], what: "staff", how: 0, out: 0}); s.band = {lit: 1, crack: 1}; me.onSound?.("split"); me.onFeel?.("thud"); H.jerk(1.6); splits(me, OX + 1, -86, 9, .9); Object.assign(l, {jaw: 1, lid: 1, ear: 1, tip: 12}); Object.assign(r, {jaw: .4, lid: 1, ear: 1}); m.lid = .6; H.put(); yield 2
  const from = {elbow: [...a.elbow], wrist: [...a.wrist]}, high = {elbow: [59, -59], wrist: [69, -84]}, mixed = (p, q, k) => p.map((v, i) => lerp(v, q[i], k)); for (let i = 1; i <= 9; i++) { const k = soft(i / 9); if (i === 2) a.what = "cramp"; a.out = i > 1 ? 1 : 0; a.how = 1.15; a.elbow = mixed(from.elbow, high.elbow, k); a.wrist = mixed(from.wrist, high.wrist, k); H.put(); s.band.lit = i < 3 ? 1 : .6; yield 1 }
  for (const [c, much, n] of [[2, 1.2, 7], [3, 1.6, 8]]) { me.onSound?.("split"); me.onFeel?.("tap"); s.band = {lit: 1, crack: c}; H.jerk(much); splits(me, ...H.ring, 3 + 2 * c, 1); Object.assign(l, {jaw: .4 + .2 * c, lid: 1, tip: 4 + 2 * c}); for (let i = 0; i < n; i++) { a.how = 1.15 + (i < 2 ? .15 : 0); H.put(); s.band.lit = i < 3 ? 1 : .6; yield 1 } }
  // the pain goes, his fingers open one after the other, and the head in the middle looks at it: as in change.js
  Object.assign(l, {jaw: .15, lid: .5, ear: .2, tip: -2, x: 0}); Object.assign(r, {jaw: 0, lid: 0, ear: 0}); a.out = 0; m.lid = .2; for (let i = 1; i <= 14; i++) { a.how = lerp(1.15, -1, soft(i / 14)); H.put(); s.band.lit = .6 + .2 * Math.sin(i * .5); yield 1 } l.lid = 0; l.jaw = 0; for (let i = 0; i < P(30); i++) { H.put(); s.band.lit = .6 + .3 * Math.sin(i * .35); yield 1 }
  return H
}
// He sits, his hand on the shut book: it burns, he reaches over, and the light goes back up
export function* repays(me) {
  const {s} = me, {left: l, mid: m, armL: L} = s, ring = v => { s.band = {lit: v, crack: 3} }; me.up = true; me.hush("left", "right", "mid"); s.lent = true
  for (const v of [.3, 1, .4]) { ring(v); yield 2 } ring(1); me.onSound?.("split"); L.loose = 3; Object.assign(l, {look: -1, ear: .6, lid: 0}); m.look = -1; yield 2; L.loose = 4; yield 1
  for (const [e, w, what, n] of [[[57, -57], [33, -71], "rests", 1], [[59, -57], [44, -72], "swing", 2], [[62, -54], [66, -76], "swing", 1]]) { set(L, e, w, what, {loose: 4, roll: 0, how: 0, out: 0}); yield n } me.onSound?.("cloth")
  set(L, HOLDS.elbow, HOLDS.wrist, "staff", {whole: 1, roll: 0, how: 0, out: 0}); me.onSound?.("claws"); me.onFeel?.("tap"); yield 3; me.stop("stone"); s.band = null; splits(me, OX + 1, -62, 6, .9)
  me.onSound?.("coils"); for (let i = 1; i <= 12; i++) { const k = i / 12; glows(s, .125, .125, {face: "beaten", run: Math.round(RUN * (1 - k) * 20) / 20}); yield 1 }
  me.onSound?.("heart"); me.onFeel?.("thud"); s.lent = false; Object.assign(l, {ear: 1, lid: 1}); for (let i = 0; i <= 14; i++) { const k = soft(i / 14); glows(s, lerp(1, .25, k), lerp(1, .5, k), {face: i < 6 ? "scream" : "rest"}); if (i === 4) me.onSound?.("heart2"); if (i === 6) Object.assign(l, {ear: 0, lid: 0}); yield 1 }
  me.run(stands(me), "stone"); for (const [e, w, what, o, n] of ONTO) { set(L, e, w, what, {whole: 0, ...o}); yield n } L.roll = 0; m.look = 0; l.look = 0          // me.up stays: he still has to open his book
}
// Somebody waits: it's off his finger and back in the staff while the rest of him does something else already
export function* drops(me) {
  const {s} = me; me.stop("stone"); if (s.band) { me.onSound?.("snaps"); s.band = {lit: 1, crack: 3}; yield 1; s.band = null } Object.assign(s, {gone_staff: false, lent: false}); me.onSound?.("heart2"); me.onFeel?.("thud")
  for (let i = 0; i <= 7; i++) { const k = i / 7; glows(s, lerp(1, .25, k), lerp(1, .5, k), {face: i < 5 ? "scream" : "rest"}); yield 1 } me.run(stands(me), "stone")
}
