// The same hand as in grasp.js from its other side: his right one, held up, and we see its palm, the ends of its three fingers, its first finger on the trigger and its thumb.
// Measured like grasp.js in the gun's own frame (smith.js): the barrel points left, FIST is where it's held and turned by aim, and the finished gun doesn't change by one dot.
// Learned from photographs of revolvers held muzzle up: the first finger goes round behind the bow of the guard and comes into the ring from the far side, the three others come round the front of the grip and end on the side that looks at us, the root of the thumb closes it from behind, and the butt sticks out below the little finger.
// part, from behind to the front: "palm" lies under the gun, "hand" over it
import {MAT as M, Sheet, smooth} from "./paint.js"
import {solid} from "./naberius.js"
import {FIST} from "./smith.js"
// Where the end of his cuff is in that frame, and in the room, while the grip is at `grip` and the hand points by `aim`
export const WRIST = [59, 17]
export const gripAt = ([x, y], aim) => { const a = aim * Math.PI / 180, k = WRIST[0] - FIST[0]; return [x - k * Math.cos(a), y - k * Math.sin(a)] }
const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k), along = (list, k) => { const i = Math.min(list.length - 2, Math.floor(k)); return mix(list[i], list[i + 1], k - i) }
//   a round limb from joint to joint: each joint a disc, between two of them a plane
const limb = (s, way, w, lift, mat = M.pelt) => { for (let i = 0; i < way.length; i++) { const [x, y] = way[i], r = w[i] / 2; s.poly(Array.from({length: 16}, (_, n) => [x + r * Math.cos(n / 8 * Math.PI), y + r * Math.sin(n / 8 * Math.PI)]), mat, {flat: true, lift}); if (!i) continue; const [u, v] = way[i - 1], q = w[i - 1] / 2, l = Math.hypot(x - u, y - v) || 1, a = -(y - v) / l, b = (x - u) / l; s.poly([[u + a * q, v + b * q], [x + a * r, y + b * r], [x - a * r, y - b * r], [u - a * q, v - b * q]], mat, {flat: true, lift}) } }
//   the three round the grip: where they come round its front, the last joint, where the claw begins, its tip on the ball of the thumb. First round the gun's grip, then round the staff (grips() in naberius.js)
const THREE = [[[32.6, 20.8], [39.4, 18.2], [45.6, 16.4], [51.6, 16.8]], [[35.4, 26.8], [42, 24.4], [48.2, 22.8], [53.8, 23.6]], [[38.6, 32.2], [44.4, 30.2], [50, 28.8], [55, 29.4]]], WIDE = [[5.8, 5.8, 5], [5.4, 5.4, 4.6], [4.6, 4.6, 4]]
const ROUND = [[[38, 17.2], [43.4, 16.2], [49.4, 17.2], [55, 20.4]], [[38.6, 22.8], [44, 22], [49.4, 22.8], [54.4, 26]], [[41, 27.8], [45.4, 27.2], [50, 27.8], [54, 30.6]]]
//   the thumb: over the hump beside the hammer, lifted off it, closing the ring round the staff from above
const THUMB = [[[54.6, 8], [50, 1.4], [43.6, -1.6], [36, -3.8]], [[55, 8], [52, .4], [48, -5], [42.4, -8.4]], [[58, 11], [54, 6], [49, 4], [42.4, 4.6]]]
//   the first finger once it's out of the ring: stretched, half round, round, and as it holds the staff
const FIRST = [[[35, 17], [28.6, 11.4], [23, 6.4], [17.4, 2.4]], [[33.6, 14.6], [30.6, 8.4], [33.4, 2.6], [38.6, .2]], [[34.6, 13.6], [38.4, 9], [44.4, 7.6], [50, 9.4]], [[39, 11.6], [44, 10.4], [49.6, 11.4], [55, 14.8]]]
// first: 0 it's on the trigger, 1 out of the ring and stretched, 2 on its way round, 3 round, 4 as it holds the staff. thumb: 0 beside the hammer, 1 off it, 2 round. round: how far the three have gone from the grip to the staff
export function grip({aim = 0, pull = 0, first = 0, thumb = 0, round = 0, part = "hand"} = {}) {
  const s = new Sheet(200, 200, 130, 95), d = 1.6 * pull; s.turn(...FIST, aim, 1, -FIST[0], -FIST[1])
  const black = (p, w = 1) => s.line(p, w, M.pelt, {lift: -9}), pale = (p, lift = 4) => s.poly(p, M.pelt, {flat: true, lift})
  //   one lighter plane along a finger, from its first to its third joint, a little above its middle, and its claw
  const plane = (q, w, lift = 4) => { const n = q.slice(0, 3).map(([x, y], i) => { const a = q[Math.max(0, i - 1)], b = q[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x, y, (b[1] - a[1]) / l, -(b[0] - a[0]) / l, w[i]] }); pale([...n.map(([x, y, a, b, w]) => [x + a * w * .3, y + b * w * .3]), ...n.reverse().map(([x, y, a, b, w]) => [x - a * w * .16, y - b * w * .16])], lift) }
  const claw = q => { const [c, e] = q.slice(2), m = [(c[0] + e[0]) / 2, (c[1] + e[1]) / 2 - .4]; s.line([c, m, e], [5, 4.4, 3], M.pelt, {lift: -9}); s.line([mix(c, e, .1), m, e], [3, 2.4, 1], M.claw, {lift: 2}) }
  // the first finger comes from the far side, round behind the bow of the guard and up into the ring. The same thickness as in grasp.js
  const HOOK = [[37, 21], [28.6, 32], [20.6, 28.6], [14 + d, 21]], W = [6.4, 6.2, 5.6, 4.4], on = first < 1
  if (part === "palm") {
    solid(s, 1, () => { s.poly(smooth(mix([[46, -1], [52, 1], [57, 6], [59.6, 10], [59.6, 24.4], [58.6, 30], [55, 34], [48, 35], [40, 28], [36, 14]], [[48, 8], [53, 8], [57, 9.4], [59.6, 11.4], [59.6, 23], [57, 28], [53, 30], [47, 30], [41, 27], [39, 13]], round), 3), M.pelt, {flat: true, lift: -1}); if (on) limb(s, HOOK, W, -1) }, {gap: 1})
    if (on) pale([[33.6, 27.6], [29.4, 33], [27.6, 33.4], [20.4, 30.2], [18, 28], [21, 27], [28, 30.4], [31.6, 25.4]], 5); return s.straight()
  }
  // the ball of the thumb, and the thumb with an edge of light of its own
  const T = along(THUMB, thumb), Q = [8.6, 7.2, 6], three = THREE.map((q, i) => mix(q, ROUND[i], round)), wide = WIDE.map((q, i) => mix(q, i < 2 ? [5, 5, 5] : [4.4, 4.4, 4], round))
  solid(s, 1, () => { s.poly(smooth(mix([[59.8, 10], [57, 6.4], [52, 3], [49.4, 7], [49, 13], [49.4, 20], [51.4, 27], [54.6, 31.6], [58, 30], [59.8, 24]], [[59.8, 11], [57, 8], [54, 7.6], [52.6, 10], [52.4, 14], [52.6, 20], [53.4, 25], [55.4, 28], [58, 26.6], [59.8, 23]], round), 3), M.pelt, {flat: true, lift: -1}); limb(s, T.slice(0, 3), Q, -1) }, {gap: 1})
  pale(smooth(mix([[58, 11.6], [55, 9], [52.6, 10], [53.4, 14.6], [57, 18.6], [58.4, 17]], [[58.4, 13], [56, 11.4], [54.4, 12], [54.6, 17], [57, 20], [58.6, 18]], round), 3)); plane(T, Q, 5)
  { const [c, e] = T.slice(2), m = [(c[0] + e[0]) / 2, (c[1] + e[1]) / 2 - .6]; s.line([c, m, e], [4.6, 4, 2.6], M.pelt, {lift: -9}); s.line([mix(c, e, .08), m, e], [2.8, 2, 1], M.claw, {lift: 2}) }
  // the ends of the three, their claws on the ball of the thumb, and the first finger once it's one of them
  const F = first > 1 ? [along(FIRST, first - 1), ...three] : three, V = first > 1 ? [[6, 5.4, 4.8], ...wide] : wide
  solid(s, 1, () => { for (const [i, q] of F.entries()) limb(s, q.slice(0, 3), V[i], -1) }, {gap: 1})
  for (const [i, q] of F.entries()) { const [a, b, c] = q, w = V[i]; if (i && (F.length < 4 || i > 1 || first > 2.4)) black([[a[0] - 2, a[1] - w[0] / 2 - .2], [b[0], b[1] - w[1] / 2 - .4], [c[0] + 1, c[1] - w[2] / 2 - .4]], 1.5); plane(q, w); claw(q) }
  if (first === 1) { const q = FIRST[0], w = [6.4, 5.8, 5]; solid(s, 1, () => limb(s, q.slice(0, 3), w, -1), {gap: 1}); plane(q, w, 5); claw(q); return s.straight() } if (!on) return s.straight()
  // the last joints of the first finger: out of the ring towards us, its pad on the trigger, its claw hooked round it. The bow of the guard stays before it
  const TIP = [[19.6 + d * .5, 23.2], [15.6 + d, 22.6], [12.8 + d, 20]], K = [4.4, 5, 5]; limb(s, TIP.map(([x, y]) => [x + .6, y - .6]), K.map(v => v + .8), -9); limb(s, TIP.map(([x, y]) => [x - .7, y + .5]), K, 1, M.rim); limb(s, TIP, K, -1); s.poly([[18.6 + d, 22], [15.6 + d, 20.8], [13 + d, 18.4], [11.6 + d, 19.6], [14.4 + d, 23.4], [18 + d, 24]], M.snout, {flat: true, lift: 1})
  s.line([[14 + d, 18.4], [17.4 + d, 18], [20.4 + d, 20]], [4.4, 3.8, 3], M.pelt, {lift: -9}); s.line([[13.8 + d, 18.4], [17 + d, 18], [19.8 + d, 20]], [2.8, 2.2, 1], M.claw, {lift: 2})
  return s.straight()
}
