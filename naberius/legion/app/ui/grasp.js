// His hand on the revolver, laid over the finished gun, which doesn't change by one dot. Everything is measured in the gun's own frame (smith.js): the barrel points left, and FIST, the middle of the grip, is where it's held and turned by aim.
// His left hand, seen from outside: its back, four knuckles, the first finger along the frame and into the ring, the three others round the grip away from us. part "thumb" lies under the gun: his thumb goes over the hump beside the hammer to the far side, and one only sees its root
import {MAT as M, Sheet, smooth} from "./paint.js"
import {solid} from "./naberius.js"
import {FIST} from "./smith.js"
// Where his wrist is, and which way his forearm goes on from there while his wrist is straight
export const WRIST = [61, 17]
//   the same in the room, while the grip is at `grip` and the gun points by `aim`
export const wristAt = ([x, y], aim) => { const a = aim * Math.PI / 180, k = WRIST[0] - FIST[0]; return [x + k * Math.cos(a), y + k * Math.sin(a)] }
const lit = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
//   a round limb from joint to joint: each joint a disc, between two of them a plane
const limb = (s, way, w, lift, mat = M.pelt) => { for (let i = 0; i < way.length; i++) { const [x, y] = way[i], r = w[i] / 2; s.poly(Array.from({length: 16}, (_, n) => [x + r * Math.cos(n / 8 * Math.PI), y + r * Math.sin(n / 8 * Math.PI)]), mat, {flat: true, lift}); if (!i) continue; const [u, v] = way[i - 1], q = w[i - 1] / 2, l = Math.hypot(x - u, y - v) || 1, a = -(y - v) / l, b = (x - u) / l; s.poly([[u + a * q, v + b * q], [x + a * r, y + b * r], [x - a * r, y - b * r], [u - a * q, v - b * q]], mat, {flat: true, lift}) } }
//   the three round the grip: knuckle, and the joint at which they turn away from us, each a step further back than the one above it
const THREE = [[[46.4, 17], [32.8, 22.4], 6, 5.8], [[48.4, 22.8], [35.4, 28], 5.8, 5.4], [[49.8, 28], [38.6, 33], 5, 4.6]]
//   the root of his thumb: over the hump of the grip, right behind the hammer, and gone on the far side
const ROOT = [[61.2, 9.6], [58, 7], [54.6, 3.4], [51.4, .4], [48, -1.6], [45, -1], [45.4, 3], [44.6, 7]]
const LIGHT = 1, COAT = 0, DARK = 1.6
//   his fur over the edge of the cuff, in tufts and never in one line
const FUR = [[61, 25], [62.6, 24.6], [61.6, 22.4], [63.6, 20.6], [62, 18.8], [62.6, 16.4], [61, 14.8], [63, 12.4], [61.2, 9.6]]
//   what one sees through the ring behind the trigger: the dark red board of the box in his lap and the hem of his coat below it, both lighter than they are ("coat"), and further down the dark under the hem. Never as dark as the finger in it, or there's no ring
const HOLE = [[7, 16], [8.4, 21], [12, 24.4], [18.6, 25.4], [24, 23.8], [27, 20], [28, 16]], MIDDLE = [17, 21], HEM = -30.6
export const through = ([, y], aim) => { const a = aim * Math.PI / 180; return y + (MIDDLE[0] - FIST[0]) * Math.sin(a) + (MIDDLE[1] - FIST[1]) * Math.cos(a) < HEM ? "coat" : "dark" }
export function grasp({aim = 0, pull = 0, into = 1, hole = "coat", part = "hand"} = {}) {
  const s = new Sheet(200, 200, 130, 95); s.turn(...FIST, aim, 1, -FIST[0], -FIST[1])
  if (part === "thumb") { if (into > 0) s.poly(HOLE, hole === "coat" ? M.coat : M.wood, {flat: true, lift: hole === "coat" ? COAT : DARK}); solid(s, 1, () => { limb(s, [[54, 11], [48.4, 2], [42, -5]], [9, 7.4, 6.4], 0) }, {gap: 1}); return s.straight() }
  const d = 1.6 * pull, first = [[[44.6, 10.6], [44.6, 10.6]], [[31, 9.4], [30.4, 11.4]], [[23, 10], [23 + d * .4, 15.4]], [[16.4, 11.6], [18.6 + d, 20.4]]].map(([a, b]) => lit(a, b, into)), nail = [[[15.4, 12], [19 + d, 19.6]], [[12.4, 13], [17 + d, 21.4]], [[9.6, 14.6], [15 + d, 23.4]]].map(([a, b]) => lit(a, b, into))          // into: 0 it lies stretched along the body, 1 it's on the trigger
  const black = (p, w = 1) => s.line(p, w, M.pelt, {lift: -9}), pale = p => s.poly(p, M.pelt, {flat: true, lift: 4})
  // as on his paw on the book: one dark body with one edge round all of it, black between two fingers, one lighter plane on each, and nothing else
  solid(s, 1, () => {
    for (const [a, b, w, e] of THREE) limb(s, [a, b], [w, e], -1)
    s.poly(smooth([...ROOT, [43, 11], [44, 17], [46, 24], [48.6, 30.4], [52.6, 30.8], [57, 27.6], [61, 25]], 3).concat(FUR), M.pelt, {flat: true, lift: -1})
  }, {gap: 1})
  for (const [i, [a, b, w, e]] of THREE.entries()) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = (k, v) => [lit(a, b, k)[0] - u[1] * v, lit(a, b, k)[1] + u[0] * v]
    if (i < 2) { black([q(-.12, -w / 2 - .1), q(1.02, -e / 2 - .3)], 1.5); black([q(1, -e / 2 - .3), q(1.3, -e / 2 - .3)], 2) }
    pale([q(.2, w * .24), q(.98, e * .26), q(1.12, 0), q(1, -e * .16), q(.2, -w * .12)])
  }
  pale(smooth([[51.4, 11.4], [55, 11], [59.4, 12.6], [59, 18.6], [55.6, 23.4], [53, 21], [51.6, 16]], 3)); black([[46.4, 7.4], [51, 7.4], [55.6, 9.4]], 1.3); pale([[47, .4], [50, 1.4], [54.6, 5.6], [53.4, 6.4], [49.4, 4.6], [47, 3.4]])
  // the first finger last: it lies on the frame, bends at its joint and goes into the ring, the tip on the trigger
  const W = [6.4, 6.2, 5.2, 4.4], by = (x, y) => first.map(([a, b]) => [a + x, b + y]); black([[47, 13.6], [36.6, 16.6]], 2); limb(s, by(.6, 1.2), W, -9); limb(s, by(-.7, -1), W, LIGHT, M.rim); limb(s, first, W, -1)
  pale([[42, 8], [31.6, 7.4], [28.6, 9.4], [29.6, 11.6], [32, 10.4], [42, 10.6]]); pale([[27.6, 10.4], [22.4, 14.4], [18.4, 19.4], [20.4, 20], [24, 16.4], [28.6, 12.6]])
  s.line(nail, [2.6, 2, 1], M.claw, {lift: 2})
  return s.straight()
}
