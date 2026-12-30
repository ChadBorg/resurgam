// How it begins: the ring crackles on his finger, brighter and brighter, and he looks at it. It bursts, snakes round his hand and up his arm, and opens its wings and its mouth. He takes it by the neck.
// The coil itself is in coils.js and belongs to everything that comes out of the ring; here it's his: on his feet, his hand out before him, and what he does with the thing in it
import {Hand, splits} from "./change.js"
import {tears} from "./coils.js"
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
// How he stands when it begins: his hand out before him, the ring on it, his book under the other arm
export function stands(me) {
  const {s} = me, H = Hand(me); me.hush("left", "mid", "right", "armR"); Object.assign(H.a, {what: "cramp", how: 0, roll: 0, ...HELD_OUT}); s.stance = null; Object.assign(s, {afore: true, up: 24, stands: 0, tails: 0, sag: 0, breath: 0}); H.put(); s.band = {lit: .15, crack: 3}; s.armR = {what: "case", elbow: [48, -52], wrist: [45, -40], sleeve: "hangs"}; s.book = {...s.book, n: 0, one: true, k: 1, lift: null, lean: -2, x: 45, y: -32, hung: null, turning: 0, glow: 0, edge: false, lies: false, none: false}; return H
}
export function* takes(me) {          // what comes after it is in grows.js, and that takes hold of it
  const H = stands(me); yield* crackles(me, H); scares(me); yield* tears(me, H, {name: "sword"}); return H
}
