// The neck the Nose has under his mane, and which nobody has seen: long enough to reach the book. All points from the ground between his feet and the height of his shoulders, as the heads have it; the right of the picture is plus.
import {MAT as M, Sheet, smooth} from "./paint.js"
import {side} from "./naberius.js"
// at: where his head hangs on it, tip: how far his snout points down, way: the middle of the neck from under the other one's mane to the back of his skull, leaf: how the leaf lies (see bend)
export const DIPS = [
  {at: [33, -82.6], tip: -33, way: [[17, -90], [24, -102], [34, -107], [43, -101], [43, -92], [35, -87]], leaf: [[22, 15], [57, 9]]}]
// The neck: a tube with a crest. Its hair grows from the head down to the shoulders, so on the bend it stands off
export function neck({dip = 0, br = 0} = {}) {
  const s = new Sheet(60, 60, -4, 126), p = smooth(DIPS[dip].way.map(([x, y]) => [x, y - br]), 6, false), n = p.length - 1, at = i => p[Math.max(0, Math.min(n, i))], across = i => { const [a, b] = [at(i - 1), at(i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] }, wide = i => 7.6 - 1.8 * i / n
  const edge = (i, k) => { const [x, y] = at(i), [u, v] = across(i), w = wide(i) * k; return [x + u * w, y + v * w] }
  s.group(() => {
    const out = [], inn = []; for (let i = 0; i <= n; i++) { inn.push(edge(i, 1)); out.push(edge(i, i % 5 === 2 ? -1.42 : -1)) } s.poly([...out, ...inn.reverse()], M.pelt, {flat: true, lift: -.4})
    for (let i = 2; i < n - 2; i += 5) { const a = edge(i + 5, -.8), b = edge(i + 5, .1), c = edge(i, -.5); s.poly([a, b, c], M.muzzle, {flat: true, lift: .9}); if (i + 3 < n) s.poly([edge(i + 6, .1), edge(i + 6, .75), edge(i + 2, .4)], M.muzzle, {flat: true, lift: .4}) }
  })
  return s
}
export const reached = ({dip = 0, ...o} = {}) => side({...o, tip: DIPS[dip].tip, low: .24, bare: true})
// The leaf: how it bends, as [degrees from upright, how many of its 24 pieces]
export function bend(dip) { const out = []; for (const [deg, n] of DIPS[dip].leaf) for (let i = 0; i < n; i++) out.push(deg * Math.PI / 180); return out.map((v, i) => (v + (out[i - 1] ?? v) + (out[i + 1] ?? v)) / 3) }
