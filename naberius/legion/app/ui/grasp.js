// His hand on the revolver, laid over the finished gun, which doesn't change by one dot. Everything is measured in the gun's own frame (smith.js): the barrel points left, and FIST, the middle of the grip, is where it's held and turned by aim.
// His left hand, seen from its back: 24 dots long and 20 high, as large as his other one. A narrow wrist, the heel, four knuckles, three fingers one above the other that go round the grip away from us, the first finger along the frame into the ring, and his thumb over the hump at the hammer
import {MAT as M, Sheet, smooth} from "./paint.js"
import {solid, MOUTH} from "./naberius.js"
import {FIST} from "./smith.js"
// Where his wrist is, and which way his forearm goes on from there while his wrist is straight
export const WRIST = [56, 16]
//   the same in the room, while the grip is at `grip` and the gun points by `aim`
export const wristAt = ([x, y], aim) => { const a = aim * Math.PI / 180, k = WRIST[0] - FIST[0], h = WRIST[1] - FIST[1]; return [x + k * Math.cos(a) - h * Math.sin(a), y + k * Math.sin(a) + h * Math.cos(a)] }
const lit = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
//   a round limb from joint to joint: each joint a disc, between two of them a plane
const limb = (s, way, w, lift, mat = M.pelt) => { for (let i = 0; i < way.length; i++) { const [x, y] = way[i], r = w[i] / 2; s.poly(Array.from({length: 16}, (_, n) => [x + r * Math.cos(n / 8 * Math.PI), y + r * Math.sin(n / 8 * Math.PI)]), mat, {flat: true, lift}); if (!i) continue; const [u, v] = way[i - 1], q = w[i - 1] / 2, l = Math.hypot(x - u, y - v) || 1, a = -(y - v) / l, b = (x - u) / l; s.poly([[u + a * q, v + b * q], [x + a * r, y + b * r], [x - a * r, y - b * r], [u - a * q, v - b * q]], mat, {flat: true, lift}) } }
const LIGHT = 1, COAT = 0, DARK = 1.6
// His wrist: the arm comes out of the cuff, whose mouth is wider than it, and is at its narrowest just before the heel of the hand. BACK: how far behind the wrist the mouth of the cuff is. u goes from the wrist towards the elbow, w from the side of his thumb to that of his little finger
export const BACK = 7
//   where the sleeve ends, for that wrist and that elbow, and by how much his hand is bent against his forearm while the gun points by aim
//   back: how far, if the cloth has slid further up his arm (forged.js, while his forearm is short before his lap)
export const cuffAt = (w, e, back = BACK) => { const l = Math.hypot(e[0] - w[0], e[1] - w[1]) || 1; return [w[0] + (e[0] - w[0]) * back / l, w[1] + (e[1] - w[1]) * back / l] }
export const bent = (w, e, aim) => Math.atan2(e[1] - w[1], e[0] - w[0]) * 180 / Math.PI - aim
//   ARM: its outline from the little finger's side to the thumb's, with the knob of the bone, and the edge of the cuff that lies over it
const mouth = (w, d = 0) => [BACK + MOUTH[0] * Math.sqrt(1 - (w / MOUTH[1]) ** 2) + d, w]
const near_ = back => [6, 4, 0, -4, -6].map(w => mouth(w, back - BACK - 1)), arm_ = (back, near) => back > BACK ? [[0, 6.2], [2, 6], [back - 5.6, 6], [back - 4.8, 7], [back - 2.8, 7], [back - 2, 6], ...near, [back - 3, -6], [0, -6]] : [[0, 6.2], [2, 6], [2.8, 6.8], [4.6, 6.8], [5.4, 6], ...near, [4, -6], [0, -6]]
//   what one sees through the ring behind the trigger: what lies behind it, but lighter than it is. Never as dark as the finger in it, or there's no ring
const HOLE = [[21, 14], [21, 18.6], [23.6, 21.4], [28.4, 21.4], [31, 18.6], [31, 14], [28, 11.6], [24, 11.6]], MIDDLE = [26, 16.5], HEM = -30.6
export const through = ([, y], aim) => { const a = aim * Math.PI / 180; return y + (MIDDLE[0] - FIST[0]) * Math.sin(a) + (MIDDLE[1] - FIST[1]) * Math.cos(a) < HEM ? "coat" : "dark" }
//   the three round the grip: where each begins at its knuckle, where it turns away from us, and how thick it is
const THREE = [[[41, 16.4], [34.2, 16.2], 4.6], [[41.6, 21], [34.8, 21], 4.6], [[42.8, 25.2], [36.8, 25.4], 4]]
export function grasp({aim = 0, pull = 0, into = 1, hole = "coat", part = "hand", bend = 0, thumb: up = 0, back = BACK} = {}) {          // bend: by how much his forearm goes another way than the hand, in degrees, down is more. thumb: 0 it lies over the hump, 1 it has risen over the hammer to push it down (forged.js). back: how far behind his wrist the cuff is, see cuffAt
  const NEAR = near_(back), ARM = arm_(back, NEAR), more = back - BACK, s = new Sheet(200, 200, 130, 95); s.turn(...FIST, aim, 1, -FIST[0], -FIST[1])
  if (part === "thumb") { if (into > 0) s.poly(HOLE, hole === "coat" ? M.coat : M.wood, {flat: true, lift: hole === "coat" ? COAT : DARK}); return s.straight() }
  const C = Math.cos(bend * Math.PI / 180), S = Math.sin(bend * Math.PI / 180), arm = ([u, w]) => [WRIST[0] + u * C - w * S, WRIST[1] + u * S + w * C]
  const d = 1.2 * pull, first = [[[41, 11.8], [41, 11.8]], [[33, 10.4], [33, 12.4]], [[27, 10.6], [28.6 + d * .4, 14]], [[22.6, 11], [26.4 + d, 16.4]]].map(([a, b]) => lit(a, b, into)), nail = [[[22.6, 11], [26.4 + d, 16.4]], [[19.6, 11.6], [24.6 + d, 17.8]]].map(([a, b]) => lit(a, b, into))          // into: 0 it lies stretched along the body, 1 it's on the trigger
  const black = (p, w = 1) => s.line(p, w, M.pelt, {lift: -9}), pale = (p, l = 4) => s.poly(p, M.pelt, {flat: true, lift: l}), bright = (p, w = 1, l = -.6) => s.line(p, w, M.snout, {lift: l})
  const thumb = [[50.6, 8.6 - 1.5 * up], [46.4 + 2 * up, 5.4 - 7 * up], [41.6 + 1.4 * up, 4.6 - 10.6 * up]]
  solid(s, 1, () => {
    limb(s, thumb, [6.4, 5, 4], 0); for (const [a, b, w] of THREE) limb(s, [a, b], [w, w], 0)
    s.poly([...smooth([[47, 7.4], [42, 9.4], [40.6, 13], [40.6, 18], [41.4, 24], [43.4, 27.4], [48, 27.6], [52.4, 25.6], [54.8, 23]], 3, false), ...ARM.map(arm), [54, 8.4], [52, 6.4]], M.pelt, {flat: true, lift: 0})
  }, {gap: 1})
  // each finger: black between it and the next, light along its upper side, and the bend where it goes round the grip catches the light
  for (const [[a, b], [x, y], w] of THREE) { black([[a + 1.6, b - w / 2 - .2], [x - 1.8, y - w / 2 - .2]], 1.2); pale([[a + 1, b - w / 2 + .8], [x, y - w / 2 + .8], [x - 1.4, y], [x, y + .4], [a + 1, b + .4]]); bright([[x - 1.6, y - 1], [x - 1.6, y + .8]], 1) }
  // the back of his hand: one light plane, four knuckles, and the sinews from the wrist to them
  pale([[45, 11], [50, 10.4], [54, 12.4], [54, 17.4], [50, 21], [45.4, 20]], 2.4); for (const [x, y] of [[42.4, 12], [42.4, 16.4], [43, 21], [44.2, 25]]) s.dot(x - 1, y - 1, M.snout, .4, 2, 2)
  const in_ = (p, w, mat, lift) => s.line(p.map(arm), w, mat, {lift}); bright([arm([5 + more, -2]), arm([0, -2]), [46, 13.6]]); bright([arm([5 + more, 1.6]), arm([0, 1.6]), [47, 19.4]])
  s.poly([[0, 3], [6 + more, 3], [6 + more, 6], [0, 6]].map(arm), M.pelt, {flat: true, lift: -1.4}); s.dot(...arm([2.8 + more, 4.2]), M.snout, .6, 2, 2); in_(NEAR.map(([u, w]) => [u - 1, w * .9]), 1.6, M.pelt, -5); in_(NEAR.map(([u, w]) => [u + .4, w * 1.1]), 1.3, M.dark, -1)
  // his thumb: over the hump from above, its claw forward at the hammer
  if (up < .3) black([[50, 12], [46.6, 8.6], [42, 7.6]], 1.2); pale([[49.4, 6.6 - 2 * up], [46 + 2 * up, 3.8 - 7 * up], [42 + 1.4 * up, 3.4 - 10.6 * up], [42 + 1.4 * up, 5 - 10.6 * up], [46 + 2 * up, 5.8 - 7 * up], [49, 8.4 - 2 * up]]); s.line([[40.6 + 1.4 * up, 4.4 - 10.6 * up], [37.4 + 1.4 * up, 5.2 - 9.4 * up]], [2.4, 1], M.claw, {lift: 1.6})
  // the first finger last: it lies on the frame, bends at its joint and goes into the ring, the tip on the trigger
  const W = [5, 4.8, 4.2, 3.4], by = (x, y) => first.map(([a, b]) => [a + x, b + y]); black([[42.4, 14.6], [33.6, 15.2]], 1.4); limb(s, by(.4, 1), W, -9); limb(s, by(-.5, -.9), W, LIGHT, M.rim); limb(s, first, W, 0)
  pale([lit(first[0], first[1], .05), lit(first[0], first[1], .95), first[2], first[3]].map(([x, y], i) => [x, y - W[i] / 2 + .8]).concat([first[3], first[2], first[1], first[0]])); s.dot(first[1][0] - 1, first[1][1] - 1.6, M.snout, .4, 2, 1)
  s.line(nail, [2.4, 1], M.claw, {lift: 2})
  return s.straight()
}
