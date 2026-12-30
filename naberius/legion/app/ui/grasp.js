// His hand on the revolver, laid over the finished gun, which doesn't change by one dot. Everything is measured in the gun's own frame (smith.js): the barrel points left, and FIST, the middle of the grip, is where it's held and turned by aim.
// view "back": his left hand, seen from outside: its back, four knuckles, the first finger along the frame and into the ring, the three others round the grip away from us. part "thumb" lies under the gun: his thumb goes over the hump beside the hammer to the far side, and one only sees its root
import {MAT as M, Sheet, smooth} from "./paint.js"
import {solid} from "./naberius.js"
import {FIST} from "./smith.js"
// Where his wrist is, and which way his forearm goes on from there while his wrist is straight
export const WRIST = [61, 17]
//   the same in the room, while the grip is at `grip` and the gun points by `aim`
export const wristAt = ([x, y], aim) => { const a = aim * Math.PI / 180, k = WRIST[0] - FIST[0]; return [x + k * Math.cos(a), y + k * Math.sin(a)] }
const lit = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
//   a round limb from joint to joint: each joint a disc, between two of them a plane
const limb = (s, way, w, lift) => { for (let i = 0; i < way.length; i++) { const [x, y] = way[i], r = w[i] / 2; s.poly(Array.from({length: 16}, (_, n) => [x + r * Math.cos(n / 8 * Math.PI), y + r * Math.sin(n / 8 * Math.PI)]), M.pelt, {flat: true, lift}); if (!i) continue; const [u, v] = way[i - 1], q = w[i - 1] / 2, l = Math.hypot(x - u, y - v) || 1, a = -(y - v) / l, b = (x - u) / l; s.poly([[u + a * q, v + b * q], [x + a * r, y + b * r], [x - a * r, y - b * r], [u - a * q, v - b * q]], M.pelt, {flat: true, lift}) } }
//   the three round the grip: knuckle, and the joint at which they turn away from us, each a step further back than the one above it
const THREE = [[[46.4, 17], [32.6, 22.6], 6, 5.8], [[48.4, 22.8], [35.4, 28.2], 5.8, 5.4], [[49.8, 28], [38.6, 33], 5, 4.6]]
export function grasp({aim = 0, pull = 0, into = 1, view = "back", part = "hand"} = {}) {
  const s = new Sheet(200, 200, 130, 95); s.turn(...FIST, aim, 1, -FIST[0], -FIST[1])
  if (part === "thumb") { solid(s, 1, () => { limb(s, [[54, 13], [48.4, 4], [42, -3]], [9, 7.4, 6.4], 0); s.line([[51.6, 5.4], [46.6, -1]], 1.4, M.pelt, {lift: 3}) }, {gap: 1}); return s.straight() }
  const d = 1.6 * pull, first = [[[44.6, 10.8], [44.6, 10.8]], [[31, 9.6], [29.8, 12.8]], [[23, 10], [22.6 + d * .4, 16.4]], [[16.4, 11.6], [18 + d, 20.6]]].map(([a, b]) => lit(a, b, into)), nail = [[[15.4, 12], [18.4 + d, 21.4]], [[12.4, 13], [16.2 + d, 23.4]], [[9.6, 14.6], [14.4 + d, 25]]].map(([a, b]) => lit(a, b, into))          // into: 0 it lies stretched along the body, 1 it's on the trigger
  // one hand and not four sausages: the edge runs round all of it, inside there are only dark lines and the light on what stands out
  solid(s, 1, () => {
    for (const [a, b, w, e] of THREE) limb(s, [a, b], [w, e], 0)
    s.poly(smooth([[44, 8], [49, 6.4], [55, 8.2], [62, 9.6], [62, 24.4], [57, 27.6], [52.6, 30.8], [48.6, 30.4], [46, 24], [44, 15]], 3), M.pelt, {flat: true, lift: 0})
  }, {gap: 1})
  for (const [i, [a, b, w, e]] of THREE.entries()) {
    const q = (u, v) => [lit(a, b, u)[0], lit(a, b, u)[1] + v]
    if (i < 2) { s.line([q(.06, w / 2 + .2), q(1.1, e / 2 + .5)], 1, M.pelt, {lift: -7}); s.dot(...q(1.2, e / 2 + .5), M.dark, -4, 2, 1) }
    s.line([q(.22, -w * .2), q(.8, -e * .24)], i < 2 ? 2 : 1.4, M.pelt, {lift: 3}); s.line([q(.9, -e * .34), q(1.1, -.4)], 1.8, M.snout, {lift: 2.6})          // its back, and the joint it's bent at
  }
  s.poly(smooth([[49.4, 10], [53, 10.4], [58, 13], [57, 19], [53.6, 25.4], [51.4, 22], [50, 15]], 3), M.pelt, {flat: true, lift: 2.4})
  for (const [a, b] of [[[50.4, 13.8], [58, 14.6]], [[51.8, 19.4], [58, 17.6]], [[52.8, 24.8], [58.4, 20.8]]]) s.line([a, b], 1, M.pelt, {lift: -7})          // between the sinews
  for (const [x, y] of [[48, 10.4], [48.4, 16.4], [49.8, 22], [51, 27]]) { s.dot(x - 1, y - 1, M.snout, 2, 2, 1); s.dot(x - 2, y, M.snout, .6, 3, 1); s.dot(x + 1, y + 1, M.pelt, -5, 1, 1) }          // four knuckles
  // the first finger last: it lies on the frame, bends at its joint and goes into the ring, the tip on the trigger
  const was = s.data.slice(); solid(s, 1, () => { limb(s, first, [6, 5.8, 5, 4.2], 1); s.line(nail, [2.6, 2, 1], M.claw, {lift: 1.4}) }, {gap: 1})
  // where it grows out of the hand it has no edge, and below it only a dark line
  { const d4 = s.data; for (let i = 0; i < d4.length; i += 4) if (d4[i] === M.rim && was[i] && (d4[i] !== was[i] || d4[i + 3] !== was[i + 3])) { const x = (i / 4) % s.w - s.ox, y = ((i / 4) / s.w | 0) - s.oy; if (x > 0 || was[i] === M.rim) for (let j = 0; j < 4; j++) d4[i + j] = was[i] === M.rim ? [M.pelt, 128, 128, 128][j] : was[i + j]; else { d4[i] = M.pelt; d4[i + 1] = d4[i + 2] = 128; d4[i + 3] = 16 } } }
  const on = ([x, y], a, b) => [x + a, y + b]; s.line([[42, 9.6], on(first[1], 2.2, -1.6)], 1.4, M.snout, {lift: 2}); s.line([on(first[1], -.8, -.4), on(first[2], .8, -.8), on(first[3], 2, -2)], 1.6, M.snout, {lift: 2.8}); s.line([on(first[1], 1.2, -.4), on(first[1], 1.8, 2.4)], 1, M.pelt, {lift: -7})
  return s.straight()
}
