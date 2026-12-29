// The Nose looks into the book. Else he looks out into the room; for this he turns his head inwards and leans over, and one sees how much neck there is under his mane.
// All points from the ground between his feet and the height of his shoulders, as the heads have it; the right of the picture is plus.
import {MAT as M, Sheet, grain} from "./paint.js"
import {middle, side} from "./naberius.js"
// at: where his head hangs on the neck, tip: how far his snout points down, leaf: how the leaf lies on it (see bend). front: on the way he looks at us, [where the head is, look]
const REACH = [33, -82.6]
export const DIPS = [
  {at: [30, -88], front: [28, -81, 1]}, {at: [36, -88], front: [31, -80, -1]}, {at: [46, -91], tip: -12}, {at: [55, -87], tip: -28}, {at: [55, -84.6], tip: -34},          // round, and to the edge of the page
  {at: [49, -86], tip: -33, leaf: [[57, 18], [15, 6]]}, {at: [43, -85], tip: -33, leaf: [[57, 13], [15, 9], [57, 2]]}, {at: [38, -84], tip: -33, leaf: [[57, 8], [15, 11], [57, 5]]}, {at: REACH, tip: -33, leaf: [[22, 15], [57, 9]]},          // under it
  {at: [31, -86], tip: -22, leaf: [[10, 12], [28, 12]]}, {at: [34, -91], tip: -8},          // and up with it
  {at: [32, -87], front: [30, -80, 1], tilt: -4}, {at: [32, -85], front: [31, -78, 0], tilt: -14, over: true}, {at: [32, -84], front: [33, -78, 0], tilt: -26, over: true, near: .3}, {at: [32, -83], front: [33, -77, 0], tilt: -28, over: true, near: .3}]          // asleep, and over to the side until he lies on something
export const SNIFF = 4, LIES = 8, TOSS = 9, LEANS = 11
// The neck: it stands on the shoulder and goes with the head, the upper part all the way, the lower one not at all. [x, y, how much]. Its hair hangs from the back of the skull over the coat, in points, row over row
const HAIR = [
  [[22, -99, 1], [36, -97, 1], [41, -94, 1], [44, -90, .9], [50, -87.4, .8], [46, -84, .7], [52, -79, .5], [47, -77.6, .4], [51, -70, .2], [45, -72, .2], [45, -64, 0], [40, -69, 0], [37, -61, 0], [33, -68, 0], [28, -62, 0], [25, -70, 0], [15, -72, 0], [14, -92, .5]],
  [[30, -95, 1], [38, -94, 1], [42, -90, .9], [44.6, -83, .8], [41.4, -84, .7], [43.6, -75, .5], [39, -78.6, .5], [38, -70, .3], [34.4, -76, .4], [30, -70, .3], [27, -78, .5], [22, -84, .7]]]
export function neck({dip = 0, br = 0} = {}) {
  const s = new Sheet(76, 70, 0, 134), [x, y] = DIPS[dip].at, dx = x - REACH[0], dy = y - REACH[1], P = p => p.map(([a, b, k]) => [a + dx * k, b + dy * k - br])
  s.group(() => { s.poly(P(HAIR[0]), M.pelt, {flat: true, lift: -.6}); for (const q of [[[44, -89, .9], [48.6, -86.6, .8], [45, -84.4, .7], [43, -86, .8]], [[45, -83, .7], [50, -78.6, .5], [46, -78, .5]], [[45.6, -77, .4], [49.6, -71, .2], [44.6, -73, .2]]]) s.poly(P(q), M.muzzle, {flat: true, lift: .6}) })
  s.group(() => { s.poly(P(HAIR[1]), M.pelt, {flat: true, lift: 0}); for (const q of [[[38, -93, 1], [41, -90, .9], [43.4, -84, .8], [40, -86, .8]], [[40.6, -84, .7], [42.6, -77, .5], [38, -80.4, .6]]]) s.poly(P(q), M.muzzle, {flat: true, lift: 1}) }, M.rim, -.8)
  return s
}
// His ear, as long as the others', turned about its root and not pressed together. k: 0 pricked, 1 laid back along the neck by the bend
const ears = k => { const a = (71 * k - 13) * Math.PI / 180, u = Math.sin(a), v = -Math.cos(a), at = (t, w) => [10 + 27.5 * t * u - w * v, -11 + 27.5 * t * v + w * u]; return [[at(-.2, -6), at(.1, -7.2), at(.4, -6), at(.7, -3.8), at(.94, -2), at(1.02, .4), at(.96, 2.4), at(.6, 4.6), at(.3, 6), at(-.1, 6.4)], [at(.05, -4), at(.4, -3.4), at(.7, -1.4), at(.86, .6), at(.5, 2.6), at(.05, 3.6)]] }
export const reached = ({dip = 0, ear = 0, ...o} = {}) => side({...o, tip: DIPS[dip].tip, bare: true, ears: ears(ear)})
// The leaf: how it bends, as [degrees from upright, how many of its 24 pieces]
export function bend(dip) { const out = []; for (const [deg, n] of DIPS[dip].leaf) for (let i = 0; i < n; i++) out.push(deg * Math.PI / 180); return out.map((v, i) => (v + (out[i - 1] ?? v) + (out[i + 1] ?? v)) / 3) }
// He looks at us on the way round: the head of the one in the middle, but smaller, with his own fur and shorter ears
const HIS = {[M.fur]: M.pelt, [M.mane]: M.muzzle, [M.snout]: M.muzzle}
export function faces({dip = 0, lid = 0, jaw = 0} = {}) {
  const {front: f, tilt = 0, near = .72} = DIPS[dip], s = middle({look: f[2], lid, jaw, tip: tilt, down: .4, big: .68, short: [near, .72]}); for (let i = 0; i < s.data.length; i += 4) s.data[i] = HIS[s.data[i]] || s.data[i]; return s
}
// The lace of his shirt, which one never sees: pulled out from under the fur when it gets too warm for him. k: 1 a corner of it, 2 both ends hang, 3 he has just pulled, 4 they slip back up
export function lace(k) {
  const s = new Sheet(40, 34, 20, 96), end = (x, y, long, d) => s.group(() => { s.poly([[x - 2, y], [x + 2, y - .6], [x + 2.6 + d, y + long * .6], [x + 3 + d, y + long - 1], [x + 1 + d, y + long + .8], [x - .4 + d, y + long - .6], [x - 2.4 + d, y + long + .6], [x - 2.6 + d * .6, y + long * .5]], M.lace, {flat: true, lift: 1.6}); s.line([[x, y + 1], [x + d * .7, y + long - 2]], 1, M.lace, {lift: -2}) }, M.dark, -1)
  const [a, b, d] = [[], [0, 9, 1], [13, 14, 1], [14, 17, 4], [8, 11, 1]][k]; if (a) end(-12, -85, a, -1); end(-4, -85, b, d); return s
}
