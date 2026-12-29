// The Nose looks into the book. Else he looks out into the room; for this he turns his head inwards and leans over, and one sees how much neck there is under his mane.
// All points from the ground between his feet and the height of his shoulders, as the heads have it; the right of the picture is plus.
import {MAT as M, Sheet, grain} from "./paint.js"
import {side} from "./naberius.js"
// at: where his head hangs on the neck, tip: how far his snout points down, leaf: how the leaf lies on it (see bend)
const REACH = [33, -82.6]
export const DIPS = [
  {at: REACH, tip: -33, leaf: [[22, 15], [57, 9]]}]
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
export const reached = ({dip = 0, ...o} = {}) => side({...o, tip: DIPS[dip].tip, low: .24, bare: true})
// The leaf: how it bends, as [degrees from upright, how many of its 24 pieces]
export function bend(dip) { const out = []; for (const [deg, n] of DIPS[dip].leaf) for (let i = 0; i < n; i++) out.push(deg * Math.PI / 180); return out.map((v, i) => (v + (out[i - 1] ?? v) + (out[i + 1] ?? v)) / 3) }
