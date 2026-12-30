// How it begins: the ring crackles on his finger, brighter and brighter, and he looks at it. It bursts, snakes round his hand and up his arm, and opens its wings and its mouth. He takes it by the neck.
// The coil itself is in coils.js and belongs to everything that comes out of the ring; here it's his: on his feet, his hand out before him, and what he does with the thing in it
import {Hand, splits} from "./change.js"
import {tears} from "./coils.js"
import {wrings} from "./wring.js"
import {scares} from "./cut.js"
import {lerp} from "./play.js"
export const HELD_OUT = {elbow: [47, -50], wrist: [68, -40]}          // where his arm is while it winds itself round it
// It crackles. Three steps and none back: bright, brighter, too bright to look at. He looks all the same. No flicker: nothing here goes on and off
export function* crackles(me, H) {
  const {s} = me, {left: l, mid: m, right: r} = s; let lit = .15
  for (const [to, n, much] of [[.4, 6, .35], [.7, 5, .6], [1, 5, 1]]) {
    me.onSound?.("split"); me.onFeel?.("tap"); H.jerk(much); splits(me, ...H.ring, 2 + 5 * much, 1)
    for (let i = 0; i < n; i++) { lit = Math.min(to, lit + .12); s.band = {lit, crack: 3}; H.a.how = lerp(H.a.how, .1 + .5 * much, .4); m.look = -1; m.down = lerp(m.down || 0, 1, .35); m.lid = .15; l.tip = lerp(l.tip || 0, -6, .3); l.lid = .3 * much; r.ear = much; H.put(); yield 1 }
  }
}
// His hand shuts round its neck and takes it down and away from him. The turns of its tail stay on his arm. F: where the fist is, aim: where it points, k: how far he has gone down with it, in twenty-fourths
const SNATCH = [{F: [57, 113], aim: 104, elbow: [79, 122], k: 0, scream: .4, wings: [1.3, 1.3]}, {F: [54, 122], aim: 98, elbow: [82, 128], k: 6, scream: .7, wings: [2, 2]}, {F: [57, 142], aim: 86, elbow: [90, 133], k: 14, scream: 1, wings: [2, 2]}, {F: [64, 160], aim: 76, elbow: [100, 137], k: 21, scream: 1, wings: [2, 2]}, {F: [67, 166], aim: 71, elbow: [105, 140], k: 24, scream: 1, wings: [2, 2]}, {F: [66, 163], aim: 73, elbow: [104, 138], k: 24, scream: .75, wings: [2, 2]}]
export function* snatches(me) {
  const {s} = me; s.beast = null; me.onSound?.("claws"); me.onFeel?.("thud")
  for (const [i, {k, ...o}] of SNATCH.entries()) {
    const {base, book, ...p} = wrings({...o, bones: 0, loose: null, other: null, tail: 3, stance: k ? k === 24 ? "wrings" : `still>wrings:${k},${k},${k}` : null}); Object.assign(s, p, {sag: 0, tails: 0, breath: 0, chest: 0}); s.book = {...s.book, turning: 0, glow: 0, edge: false, lies: false, none: false, ...book}
    s.left.jaw = [.8, .5, .2, 0, 0, 0][i]; s.left.lid = [.6, .4, .3, .3, .3, .3][i]; s.left.x = lerp(s.left.x || 0, 5, .4); s.left.y = lerp(s.left.y || 0, -8, .4); s.mid.lid = .2; s.mid.look = -1; s.mid.down = 1; s.right.jaw = 0; s.right.lid = 0
    if (!i) splits(me, o.F[0] - 124, o.F[1] - 200, 8, .8); yield 1
  }
}
// How he stands when it begins: his hand out before him, the ring on it, his book under the other arm
export function stands(me) {
  const {s} = me, H = Hand(me); me.hush("left", "mid", "right", "armR"); Object.assign(H.a, {what: "cramp", how: 0, roll: 0, ...HELD_OUT}); s.stance = null; Object.assign(s, {up: 24, stands: 0, tails: 0, sag: 0, breath: 0}); H.put(); s.band = {lit: .15, crack: 3}; s.armR = {what: "case", elbow: [48, -52], wrist: [45, -40], sleeve: "hangs"}; s.book = {...s.book, n: 0, one: true, k: 1, lift: null, lean: -2, x: 45, y: -32, hung: null, turning: 0, glow: 0, edge: false, lies: false, none: false}; return H
}
export function* takes(me, grown) {          // grown: what comes after it is in grows.js, and that takes hold of it too
  const H = stands(me); yield* crackles(me, H); scares(me); yield* tears(me, H, {name: "sword"}); if (!grown) yield* snatches(me); return H
}
