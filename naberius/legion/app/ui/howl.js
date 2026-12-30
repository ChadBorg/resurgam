// He howls, and it's pain: the head in the middle is thrown back, throat to the ceiling, the one on the left of the picture howls along, the one on the right clenches its teeth. And the faces after it: the last breath, how he glares at us, and how he couldn't care less.
// Learned from: reference/howl. The nose is the highest point, under it a dark hole with four fangs, then the lower jaw, then only throat. The eyes are pressed shut and fall outwards, the ears lie low at the sides, and the ruff stands off.
// Same measure as in naberius.js: the neck at 0,0, up is minus. k: how far he is, 0 as always to 1, drawn for a quarter, a half, three quarters, just before the height and the height. on: 0 to 2, three pictures that go round at the height of it.
import {MAT as M, Sheet} from "./paint.js"
import {middle, side} from "./naberius.js"
import {tooth, apart, gums, lifted, uppers, lowers, LOWER} from "./teeth.js"
const K = .8, both = [p => p, p => p.map(([x, y]) => [-x, y])]
export const STEPS = 5, step = k => [.125, .375, .625, .8, .94].filter(a => k >= a).length          // a quarter, a half, three quarters, just before it, the height

// Where everything in his face is, for each of the five. nose: its middle. lip: the edge of the upper one, low: of the lower one, chin: where that ends. wide: half the mouth. eye: height, and how much further out it falls. ear: its root, its point
const AT = [null,
  {nose: -27, lip: -14, low: -2, chin: 4, wide: 6.6, eye: [-32, 1], ear: [[12, -43], [25, -60]], top: 0},
  {nose: -38, lip: -26.6, low: -7.4, chin: -.4, wide: 7.6, eye: [-39.4, 2.6], ear: [[13.4, -44], [28, -56]], top: .17},
  {nose: -50, lip: -39.4, low: -16, chin: -7, wide: 8.4, eye: [-47, 4], ear: [[16.4, -38.6], [31.4, -51.4]], top: .3},
  {nose: -60, lip: -50.4, low: -26, chin: -15, wide: 8.6, eye: [-55.4, 5], ear: [[16.4, -41.6], [34.6, -44]], top: .64},
  {nose: -69, lip: -60, low: -35, chin: -23, wide: 8.4, eye: [-66, 5.4], ear: [[15.6, -47.4], [37.4, -39.6]], top: 1, far: true}]
// And on the way down, when there's no breath left in him: his jaw hangs a little open, his eyes stay shut, his ears stay back, and his head sinks lower than it ever is
const DOWN = [null,
  {nose: -17, lip: -7, low: -.6, chin: 6, wide: 6.6, eye: [-26.4, 3.4], hangs: [0, 0], top: 0},
  {nose: -35, lip: -25, low: -15, chin: -7, wide: 7, eye: [-38, 3.6], hangs: [.8, -3.4], top: .14},
  {nose: -50, lip: -40.4, low: -25, chin: -16, wide: 7.6, eye: [-48.6, 4], ear: [[16.4, -39], [31, -47]], top: .34},
  {nose: -61, lip: -52, low: -32, chin: -21, wide: 8, eye: [-57, 5], ear: [[16.4, -43], [35, -46]], top: .7},
  {nose: -20, lip: -8.6, low: 1, chin: 6.6, wide: 6.8, eye: [-28, 1.6], ear: [[12.6, -42.6], [28, -58]], top: 0},
  {nose: -18.4, lip: -7.8, low: .2, chin: 6.4, wide: 6.6, eye: [-27.2, 2.6], ear: [[13.6, -41.6], [32, -49.4]], top: 0}]          // the last two: he lifts his head again, his ears come up, and the picture before that one
// The outline of skull and ruff, one side: as he always is, and thrown back
const CALM = [[0, -46], [6, -46], [14, -44], [18, -39], [20, -30], [20.5, -22], [25, -14], [20, -14.5], [22, -6], [16, -8.5], [16, -1.5], [11, -5], [7, 0], [0, 1]]
const BACK = [[0, -73], [4.4, -72.6], [9, -68], [14, -60], [17.4, -49], [18.4, -36], [24, -25.6], [19.4, -25], [23.4, -14], [17.6, -15.4], [19.6, -4], [13, -7], [8.6, 2], [0, 4]]
const mix = (a, b, k) => a.map(([x, y], i) => [x + (b[i][0] - x) * k, y + (b[i][1] - y) * k])

export function howling({k = STEPS, on = 0, over = false, big = K} = {}) {
  const A = (over ? DOWN : AT)[k], s = new Sheet(72, 92, 36, 78), t = A.top, W = A.wide, n = A.nose, u = A.lip, l = A.low + (on === 1 ? 1.2 : 0), c = A.chin + (on === 1 ? 1.2 : 0), [ey, fall] = A.eye; s.turn(0, 0, 0, big)
  const hull = mix(CALM, BACK, t).map(([x, y], i) => A.hangs && i === 2 ? [11.6, y + 1.6] : [x, y]), quake = on === 2 ? -1 : 0
  s.group(() => {
    if (A.hangs) for (const f of both) { const at = q => f(q.map(([x, y]) => [x + A.hangs[0], y + A.hangs[1]])); s.poly(at([[10, -42], [13.4, -47.6], [17.4, -48.4], [21.4, -46], [28, -41], [34.4, -35.4], [26, -36.6], [17, -33]]), M.fur, {flat: true, lift: .6}); s.poly(at([[17, -42.6], [21, -42.4], [30, -37.4], [23, -38.4], [18, -37.4]]), M.ear, {flat: true, lift: -.8}) }          // no strength in them: a hump where they grow, and the tip hangs below it
    else for (const f of both) { const [[rx, ry], [px, py]] = A.ear, dx = px - rx, dy = py - ry, L = Math.hypot(dx, dy), a = [dx / L, dy / L], m = [-a[1], a[0]], at = (q, w) => [rx + a[0] * q * L + m[0] * w, ry + a[1] * q * L + m[1] * w + quake * q]          // laid back: narrow, seen from its edge, a streak of its inside below
      s.poly(f([at(-.3, -5.4), at(.3, -4.6), at(.8, -2.2), at(1.04, 0), at(.7, 3), at(.2, 5), at(-.3, 5)]), M.fur, {puff: 3}); s.poly(f([at(.1, 1.4), at(.5, .6), at(.86, .2), at(.6, 2.2), at(.2, 3.4)]), M.ear, {flat: true, lift: -.8}) }
    s.poly([...hull, ...both[1](hull).reverse()], M.fur, {flat: true, lift: 0})
    if (over && k < 3) { const h = hull[0][1]; for (const q of [[[-9, h + 2.4], [-6.6, h - 1.8], [-3.4, h - .6], [-1.6, h - 3], [1.4, h + .6], [-3, h + 4]], [[4, h + 1], [7.6, h - 1.4], [9.6, h + 2.6], [6, h + 4]]]) s.poly(q, M.fur, {flat: true, lift: .8}) }          // the hair on his crown lies in tufts, wet and uneven
    if (!over && k > 3) for (const f of both) for (const [x, y, a] of k > 4 ? [[12.6, -62, 1], [15.4, -55, 1.2], [17, -36.6, 1.3], [18, -30, 1]] : [[15.4, -52, 1], [17.4, -34, 1.2]]) s.poly(f([[x - 4, y - 5], [x + .4, y - 2], [x + 3.4 * a, y + 4.4 * a], [x - .2, y + 2.8], [x - 4, y + 5]]), M.fur, {flat: true, lift: .7})          // the hair at his throat stands off in tufts, as on a wet collar
    for (const f of both) {                              // the ruff: three points that stand off, and the cheek above them
      const H = hull, p = (i, x, y) => [H[i][0] + x, H[i][1] + y]
      s.poly(f([p(4, 0, 0), p(4, -5, 3), p(5, -9, 5), p(8, -12, 6), p(10, -5, 1), p(9, 0, 0), p(8, -1, -.6), p(7, 0, 0), p(6, -1.4, -.4), p(5, 0, 0)]), M.mane, {flat: true, lift: 0})
      for (const [i, a, b, e] of [[6, [-5.4, -5], [-9.6, -2], [-6, 3]], [8, [-5, -6], [-9.4, -3], [-6, 3.4]]]) s.poly(f([p(i, -1, 0), p(i, ...a), p(i, ...b), p(i, ...e)]), M.mane, {flat: true, lift: 1.4})
      s.poly(f([p(2, -.6, .8), p(3, -.6, .6), p(4, -1, 0), [W + 2.4, ey + 9], [W + 1.6, ey + 3]]), M.fur, {flat: true, lift: 1.3})
    }
    if (t > .5) s.line([hull[1], hull[0], [-hull[1][0], hull[1][1]]], 1, M.fur, {lift: 2})
  })
  // the throat: two thin cords stand out on it from the jaw to the chest, each with its shadow on the outside
  if (over ? k > 2 : k > 1) for (const e of [-1, 1]) { s.line([[e * (W - 2), c + 1], [e * 5, c * .5 + 1], [e * 3.6, 0]], 1, M.pelt, {lift: 2.4}); s.line([[e * (W - .8), c + 1], [e * 6.2, c * .5 + 1], [e * 4.8, -1]], 1, M.pelt, {lift: -2.2}) }
  const J = over && k < 4 ? 1.5 : 0, skew = q => q.map(([x, y]) => [x + J, y])
  s.group(() => {                                        // the lower jaw, dropped as far as it goes. When it's over it hangs a little crooked
    s.poly(skew([[-W, l - 4], [W, l - 4], [W - .6, l + 2], [W - 3, c - 1], [2.6, c], [-2.6, c], [-W + 3, c - 1], [-W + .6, l + 2]]), M.snout, {flat: true, lift: 0}); s.poly(skew([[-W + 1.6, l + 1.6], [W - 1.6, l + 1.6], [W - 4, c - 2.4], [-W + 4, c - 2.4]]), M.snout, {flat: true, lift: 1.3})
  }, M.dark)
  const long = l - u, hole = [[W - 3.8, u + .4], [W - 1.4, u + long * .22], [W, u + long * .58], [W - .6, l - 3], [W - 2, l]], round = p => [...p, ...both[1](p).reverse()]
  s.group(() => {                                        // the upper one from below: it goes round the hole like a gate
    const gate = [[4, n - 3], [W - 1.6, u - 2.6], [W + 1.6, u + long * .24], [W + 3, u + long * .6], [W + 1.6, l - 2.4]]; s.poly(round([...gate, ...hole.slice(0, 4).reverse()]), M.snout, {flat: true, lift: 0}); s.poly(round([[3, n - 3], [W - 1.8, u - 2.4], [W - 3.8, u + .6]]), M.snout, {flat: true, lift: 0})
    for (const f of both) { s.poly(f([[3.4, n + 2], [W - 1.6, u - 2], [W + 1.4, u + long * .26], [W + .2, u + long * .34], [W - 2.4, u + 1], [2.6, u - 1]]), M.snout, {flat: true, lift: 1.4}); s.line(f([[W + 1.8, u + long * .34], [W + 2, l - 4]]), 1, M.nose, {lift: 1}) }
  }, M.dark)
  // the hole. Behind his teeth it's black, the gum and the tongue have the last light
  s.poly(round(hole), M.throat, {flat: true, lift: -1}); s.poly(round(hole.map(([x, y], i) => [x - 1, y + [2.6, 1, 0, -1, -4][i]])), M.dark, {flat: true, lift: -2})
  const tip = l - long * (over ? .3 : on === 1 ? .56 : .48); s.poly(skew([[-3.8, l - .6], [-4.2, l - 4], [-3, tip + 1.4], [0, tip], [3, tip + 1.4], [4.2, l - 4], [3.8, l - .6]]), M.tongue, {flat: true, lift: .2}); s.line(skew([[0, tip + 2], [0, l - 1]]), 1, M.tongue, {lift: -2}); s.line(skew([[-2.4, tip + 2.4], [-3, l - 4]]), 1, M.tongue, {lift: 1.8})
  s.line(skew([[-W + 2.2, l + .2], [W - 2.2, l + .2]]), 1, M.throat, {lift: 1.2})
  // his teeth: the upper fangs hang at the edge, the lower ones stand further in
  for (const x of [-2.9, -.7, 1.5, 3.4]) tooth(s, [x - .3, u + .6], [0, 1.3], 1.2, {dim: 1.4}); for (const x of [-1.7, .3, 2.1]) tooth(s, [x - .3 + J, l], [0, -1.3], 1.2, {dim: 1.8})
  const reach = Math.min(8.6, 4.4 + long * .2); for (const e of [-1, 1]) { tooth(s, [e * (W - 3.1) + J, l + .8], [e * .3, -Math.min(6.6, 3 + long * .16)], 2.7, {back: e, dim: .2}); const p = tooth(s, [e * (W - 2.7), u + .6], [e * .5, reach], 3.8, {back: -e, clear: M.dark}); if (k < 3) apart(s, p, -e) }
  // the nose, seen from below: two holes, and the light on its upper edge
  s.poly([[-3.4, n - 4], [3.4, n - 4], [5.4, n - 1.6], [4.6, n + 1.6], [1.8, n + 3.6], [-1.8, n + 3.6], [-4.6, n + 1.6], [-5.4, n - 1.6]], M.nose, {flat: true, lift: 1}); for (const e of [-1, 1]) { s.dot(e * 2.8 - 1.2, n - .6, M.dark, -2, 2, 2); s.dot(e * 2.6 - .6, n - 3, M.nose, 5) } s.line([[0, n + 3], [0, u]], 1, M.nose)
  if (over && (k < 3 || k > 4)) { for (const e of [-1, 1]) { s.line([[e * 2.2, ey - 7], [e * 3, ey + 2]], 1.4, M.fur, {lift: 2.6}); s.line([[e * 8, ey - 8.4], [e * 13.4, ey - 5.4]], 1.4, M.fur, {lift: 2.4}); s.line([[e * 7, ey - 6.6], [e * 13, ey - 3.6]], 1, M.dark, {lift: 0}) } s.line([[0, ey - 6], [0, ey + 2]], 1, M.dark, {lift: 0})          // the pain is still in his forehead: folds between his brows and over them
    const d = c + (k > 4 ? 3 : [4, 7, 5.4][on]); s.line([[-W + 2.4, l + 1], [-W + 2, l + 4], [-W + 2.2, d]], 1, M.white, {lift: -3.4}); s.dot(-W + 1.6, d, M.white, -1, 1, on === 1 ? 3 : 2) }          // a thread of spit
  if (k > 2) for (const f of both) { s.line(f([[0, u - 1.2], [W - 4, u - 1], [W - .8, u + long * .16], [W + 1, u + long * .4]]), 1, M.snout, {lift: 3.4}); s.line(f([[6, n - 2.4], [6.2, n + 1], [3.4, n + 4.2], [1, n + 4.8]]), 1, M.snout, {lift: 2.6}) }          // the edge of the upper lip, and the nose set off from the snout
  // pressed shut: folds above and below, and what's left of the red is a wedge between them that falls outwards. Thrown back all the way, there's no more of it than a fold
  for (const e of [-1, 1]) {
    const x = A.far ? 9.4 : 11.6 - t * .6, y = ey, p = (a, b) => [e * (x + a), y + b + (a + 4) / 9 * fall], ln = (q, w, m, lift) => s.line(q.map(([a, b]) => p(a, b)), w, m, {lift})
    if (A.far) { ln([[-4, -1.6], [0, -1.4], [3.6, -2]], 2, M.fur, 2); ln([[-3.4, .5], [2.6, .7]], 1, M.dark, -1); continue }
    s.poly([[-4.6, -2.4], [4.6, -2], [5, 2.4], [-3.6, 2.4]].map(([a, b]) => p(a, b)), M.dark, {flat: true, lift: -1}); ln([[-5, -2.8], [0, -2.4], [5, -3]], 2.4, M.fur, 2.2); ln([[-3.4, 3], [0, 2.8], [4.4, 3]], 1.8, M.fur, 1.5)
    ln([[-4, .2], [0, .4], [4.4, .2]], 1, M.eye, 1); ln([[-2, 1.2], [1.6, 1.2]], 1, M.eye, -2); for (const q of [[[5.8, -1.4], [7.6, -2.4]], [[5.8, 1.6], [7.4, 2.6]]]) ln(q, 1, M.fur, -2.6)
    ln([[-6, -1.6], [-6.6, 1.6]], 1, M.dark, -1)          // the skin is pushed together towards his nose
  }
  return s.straight()
}

// A lid that lies level on his eye and leaves the lower part of it free. rest: how much, 0 to 1. aside: where he looks.
function heavy(s, e, x, y, rest, aside = 0) {
  const p = q => q.map(([a, b]) => [e * x + e * a, y + b]), high = -1.6 + 2 * (1 - rest)
  s.poly(p([[-5.4, -4.6], [5.8, -5.4], [6, 1.4], [3, 4], [-3, 4], [-5.4, 1.6]]), M.dark, {flat: true, lift: -1}); s.poly(p([[-4.6, high], [5.2, high - .4], [4.6, 1.4], [2, 2.9], [-2.4, 2.9], [-4.6, 1.2]]), M.eye, {flat: true, lift: 1})
  s.poly(p([[-5.8, -5.4], [6, -6.2], [6.4, high - .6], [-5.6, high - .2]]), M.fur, {flat: true, lift: 1.7}); s.line(p([[-5, -2.8], [5.4, -3.4]]), 1, M.fur, {lift: -2.2}); if (aside) s.dot(e * x + aside - 1, y + high + .4, M.eye, 3.4, 2, 2)
}
// An outer head, looking left as side() does. Its eye pressed shut: the brow comes down on it, the cheek goes up, and what's left of the red is a line between them
function shut(s, tip, big, hard = 1) {
  s.turn(10, 10, tip, big, -10, -10); s.poly([[-11.4, -6.6], [0, -10], [.4, -2], [-5, -.4], [-10.6, -1.4]], M.dark, {flat: true, lift: -1}); s.line([[-12, -6.6], [-5, -8], [1, -10.4]], 2.6, M.pelt, {lift: 1.6}); s.line([[-10.6, -.8], [-5, -.6], [.4, -3]], 2, M.pelt, {lift: 1})
  s.line([[-9.6, -3.4], [-5, -3.6], [-.4, -6]], 1, M.eye, {lift: 1}); s.line([[-6.4, -2.4], [-2, -3.6]], 1, M.eye, {lift: -2}); if (hard) for (const q of [[[1.6, -6.6], [4.4, -7.6]], [[1.6, -4], [4, -3]], [[-12.4, -4], [-14.4, -2.4]]]) s.line(q, 1, M.pelt, {lift: -2.6}); return s.straight()
}
// Howls along: snout up, the lower jaw far down
const ALONG = [null, {tip: 10, jaw: .7, ear: .4}, {tip: 24, jaw: 1.3, ear: .7}, {tip: 40, jaw: 1.72, ear: 1}, {tip: 48, jaw: 1.9, ear: 1}, {tip: 54, jaw: 2.02, ear: 1}]
export function along({k = STEPS, on = 0, big = K} = {}) {
  const A = ALONG[k], tip = A.tip + (on === 2 ? 2 : 0), jaw = A.jaw + (on === 1 ? .12 : 0), own = k > 1, s = side({jaw, tip, ear: A.ear, lid: .95, big, bare: own}); if (!own) return shut(s, tip, big)
  const all = new Sheet(s.w, s.h, s.ox, s.oy), r = -jaw * 24 * Math.PI / 180, t = p => p.map(([x, y]) => { const X = x - 1, Y = y - 8; return [1 + X * Math.cos(r) - Y * Math.sin(r), 8 + X * Math.sin(r) + Y * Math.cos(r)] })
  all.turn(0, 0, 0, big); all.group(() => {                                     // its neck is bent back: in front the throat runs taut from the jaw to the chest, and it ends in the mane of the one in the middle
    all.poly([[-1, 6], [6, -2], [15, -5], [21, 0], [22, 9], [20, 13], [16, 10.6], [13, 15.6], [9.4, 11.6], [6, 15], [4, 11.4], [1, 13]], M.pelt, {flat: true, lift: -.4})
    all.poly([[5, 4], [15, 1], [18, 5], [15.6, 9], [12.6, 12.6], [9.4, 9], [6, 11.6]], M.muzzle, {flat: true, lift: .9})
  })
  all.lay(s, 0, 0); all.turn(10, 10, tip, big, -10, -10)
  all.group(() => all.poly(t([[-24.6, 7.2], [-20, 8.8], [-6, 9], [3, 8], [5, 13], [0, 16.6], [-8, 14.2], [-15, 13], [-20, 14.6], [-23.6, 13.6], [-25.6, 10.4]]), M.muzzle, {flat: true, lift: -.8})); all.line(t([[-24, 8.6], [-20, 9.8], [-4, 10]]), 1, M.muzzle, {lift: 1.2}); all.poly(t([[-24.4, 9.4], [-20.6, 10.4], [-19.6, 13], [-23, 12.8]]), M.muzzle, {flat: true, lift: .9}); all.line(t([[-18, 11.8], [-14, 11.6], [-6, 12.8]]), 1, M.muzzle, {lift: -2})          // the lower jaw: thin in the middle, a chin in front, a deep corner behind
  all.poly([[-3, 5], [4, -1], [13, 3], [12, 11], [6, 15], ...t([[2, 16], [-3, 14.4], [-3, 9.4]])], M.pelt, {flat: true, lift: 0}); all.poly([[1, 4], [8, 1], [11, 6], [7, 11], [3, 10]], M.muzzle, {flat: true, lift: .9})          // the cheek is stretched from the one to the other
  all.poly([[-20, 6.6], [0, 7], ...t([[-3, 8.4], [-13, 7.6]])], M.dark, {flat: true, lift: -2}); all.line([[-3, 6.4], [-.4, 7.8], ...t([[-3, 9]])], 1, M.throat, {lift: .4}); all.poly(t([[-3, 8.8], [-6, 5], [-13, 4], [-19.6, 6], [-20.4, 8.6]]), M.tongue, {flat: true, lift: .4}); all.line(t([[-5, 7.6], [-12, 6.2], [-18.6, 7.4]]), 1, M.tongue, {lift: -1.8})
  gums(all, 1.8); lowers(all, () => 8.6, {at: LOWER + 1.6, turn: p => t([p])[0]}); uppers(all, lifted(1.8)); return shut(all, tip, big)
}
// Clenches its teeth: snout down, the lip drawn up as far as it goes, all of them on edge
const GRIT = [null, {tip: -2, lip: .5, ear: .4}, {tip: -5, lip: .8, ear: .7}, {tip: -8, lip: 1, ear: 1}, {tip: -9, lip: 1.1, ear: 1}, {tip: -10, lip: 1.15, ear: 1}]
export function clenched({k = STEPS, on = 0, big = K} = {}) { const A = GRIT[k], tip = A.tip + (on === 1 ? -1 : 0); return shut(side({jaw: .04, lip: A.lip, tip, ear: A.ear, lid: .95, low: .24, big}), tip, big) }
// The hair in his neck stands up: one ragged ruff behind his heads. x, height, how far each point leans outwards
const BRISTLES = [[27, 31.6, 2], [31.6, 28.4, 3], [36, 24, 3], [40, 18, 3]]
export function hackles({k = STEPS, on = 0} = {}) {
  const s = new Sheet(124, 76, 62, 66), up = .5 + .5 * k / STEPS; s.group(() => { for (const f of both) { s.poly(f([[0, -14], [22, -19 * up], ...BRISTLES.flatMap(([x, high, lean], i) => { const h = high * up + (on === i % 3 ? 1 : 0); return [[x - 3.6, -h + 4.6], [x + lean, -h - 1], [x + 2.6, -h + 4]] }), [38, -10], [0, -10]]), M.mane, {flat: true, lift: -1.4}); for (const [x, high, lean] of BRISTLES) s.line(f([[x - 2, -high * up + 9], [x + lean - 1, -high * up + 2]]), 1, M.mane, {lift: 1}) } }); return s
}
// It's over: they hang there. The one on the left has no breath left, the one on the right still has its teeth on each other, but no strength behind them
export function spent({far = true, on = 0, k = 1, big = K} = {}) { const tip = far ? [0, -14, -4, 14, 32, -9, 1][k] : [0, -17, -14, -12, -10, -15, -7][k], ear = k > 5 ? .5 : 1; return shut(far ? side({jaw: [0, .34, .5, .8, 1.3, .42, .36][k] + (on === 1 ? .08 : 0), tip, ear, low: k < 3 || k > 4 && k < 6 ? .4 : 0, lid: .95, big}) : side({jaw: .04, lip: [0, .5, .7, .9, 1, .6, .4][k], tip: tip + (on === 1 ? 1 : 0), ear, lid: .95, low: k < 2 || k > 4 && k < 6 ? .5 : .24, big}), far ? tip : tip + (on === 1 ? 1 : 0), big) }
// And then he couldn't care less: ears up, his lids half down and level, his mouth shut. half: just before it, his eyes close for a moment and his ears come up
export function bored({half = false, big = K} = {}) { const s = middle({lid: half ? .95 : .5, short: half ? .72 : 1, big}); if (!half) { s.turn(0, 0, 0, big); heavy(s, -1, 12, -28.4, .5, -2); heavy(s, 1, 12, -28.4, .5, -2) } return s.straight() }
export function yawns({far = true, half = false, big = K} = {}) { return side({lid: half ? .95 : .5, tip: far ? -4 : -2, ear: half ? .5 : far ? 0 : .3, low: far ? 0 : .24, big}) }
// He's mad at us. The one in the middle stares out of the picture: brows down to the nose, the skin between them in folds, his lip up on one side. The one on the left bares its teeth and grins, the one on the right huffs. half: on the way there
export function glares({half = false, on = 0, big = K} = {}) {
  const s = middle({lid: .2, sneer: half && on ? .5 : 0, jaw: half ? .2 : on ? .52 : .44, short: half ? .86 : 1, big}), u = half ? 0 : on ? 1.4 : 0; s.turn(0, 0, 0, big)
  // the lip on the left is drawn up as far as the nose lets it: gum, the fang from its root on, the small ones beside it, the corner of his mouth pulled out into the cheek
  if (!half) { s.poly([[-1.6, -8.4], [-4, -12.6 - u], [-7.4, -15.4 - u], [-10.4, -14 - u], [-11.4, -9.6], [-9.6, -4.6], [-5, -5.6]], M.throat, {flat: true, lift: -.8}); s.poly([[-10.4, -9.6], [-9.4, -4.4], [-5, -5], [-3, -7]], M.dark, {flat: true, lift: -2}); s.line([[-1, -9.6], [-3.6, -13.8 - u], [-7.4, -16.8 - u], [-11, -15 - u], [-12.4 - u * .4, -9.6]], 1.6, M.snout, {lift: 2.2})
    for (const [x, y] of [[-1.4, -8.4], [-3.4, -10]]) tooth(s, [x, y], [0, 1.8], 1.3, {dim: .8}); tooth(s, [-9.8, -10.4], [0, 2.6], 1.6, {dim: 1.4}); const q = tooth(s, [-6.6, -12.6 - u], [-.3, 8.6 + u], 3.8, {back: 1, clear: M.dark}); apart(s, q, 1) }
  for (const e of [-1, 1]) {
    const p = q => q.map(([a, b]) => [e * (12 + a), -29 + b]), low = half ? -.8 : 0
    s.poly(p([[-6, -2], [6.4, -6], [6.4, 2.6], [1, 4.4], [-5, 3.4]]), M.dark, {flat: true, lift: -1}); s.poly(p([[-4.6, 1.4 + low], [5.4, -3.2 + low], [5.4, -.4], [1.4, 2.8], [-3.4, 3]]), M.eye, {flat: true, lift: 1})          // cut off by the brow, straight below
    s.poly(p([[-8.4, -1.4], [-6, -5], [0, -7.4], [7.4, -11.4], [7.4, -4.4 + low], [0, -.8 + low], [-6.4, 2.4 + low]]), M.fur, {flat: true, lift: 1.4}); s.line(p([[-7.4, -.6], [0, -3.4], [7, -7.2]]), 1.8, M.fur, {lift: 3.4}); s.line(p([[-6.6, 2 + low], [0, -1 + low], [6.4, -4 + low]]), 1, M.dark, {lift: 0}); s.line(p([[-3.6, 4.6], [1.4, 4.8], [5.6, 2]]), 1.4, M.fur, {lift: 2})
    s.dot(e * 13.3 - .8, -28.8, M.eye, 4.4, 2, 2)          // both look the same way: at whoever looks at him
    s.line([[e * 1.9, -36], [e * 2.8, -28.6]], 1.4, M.fur, {lift: 2.8}); s.line([[e * .7, -35], [e * 1.2, -27.6]], 1, M.dark, {lift: -1}); for (const y of half ? [-22] : [-25, -22, -19]) { s.line([[e * 5.2, y], [e * 9.4, y - 2.8]], 1, M.dark, {lift: 0}); s.line([[e * 5.4, y + 1.2], [e * 9.6, y - 1.6]], 1, M.snout, {lift: 2}) }
  }
  return s.straight()
}
export function grins({half = false, on = 0, big = K} = {}) {
  const tip = on === 1 ? 6 : 4, s = side({jaw: .1, lip: half ? .6 : 1.1, lid: .3, tip, look: 1, big}); s.turn(10, 10, tip, big, -10, -10); if (!half) { s.line([[-9, 7.4], [-5, 5.4], [-2.4, 1.6]], 1.4, M.throat, {flat: true, lift: -1}); s.line([[-6.4, 1.6], [-3, -.6], [.6, -1]], 1.4, M.pelt, {lift: 1.8}); s.line([[-1, 5.4], [.6, 2]], 1, M.pelt, {lift: -2.4}) } return s.straight()          // the corner of its mouth goes up into the cheek
}
export function snorts({half = false, on = 0, big = K} = {}) { const tip = half ? on * 3 : on === 1 ? 10 : 7, s = side({lid: .55, tip, ear: half ? .5 : .7, low: .24, big}); s.turn(10, 10, tip, big, -10, -10); if (!half) { s.line([[-25, -5], [-28, -5.4]], 1.4, M.muzzle, {lift: 2}); s.dot(-29.4, -.8, M.dark, -2, 2, 2); s.line([[-22, -3], [-20.6, .6]], 1, M.nose, {lift: .8}) } return s.straight() }          // the nostril wide open
// For scene.js: what stands there instead of his three heads, from the back to the front: name, drawing, place beside the middle of his neck and above his shoulders, how.
// s.howl: {k, on, shake, over}, over: on the way down, in four pictures: .87, three quarters, a half, a quarter. s.mad: 0 to 1: at .125 and .25 he lifts his head, at .375 the outer ones follow, at .5 he begins to glare, s.madOn: 0 or 1, his heads jerk. s.bored: 0 to 1. The last of them wins
const OUT = [0, [0, 0], [-1, -1], [-4, -2], [-6, -3], [-7, -3]]
//   s.nods: [left, right, left, right, middle]: by how many dots each of the outer heads sinks as it breathes, whether it has its eyes shut for a moment, and how far the one in the middle sinks
export function cries(s) {
  const [a = 0, b = 0, shutL = 0, shutR = 0, c = 0] = s.nods || []
  if (s.bored > .25) { const half = s.bored < .75, n = half ? "half" : "", l = half || !!shutL, r = half || !!shutR; return [["boredL" + (l ? "half" : ""), () => yawns({half: l}), -17, -92 + a], ["boredR" + (r ? "half" : ""), () => yawns({far: false, half: r}), 17, -92 + b, {flip: true, lift: .9}], ["bored" + n, () => bored({half}), 0, -84 + c]] }
  if (s.mad > .06) {          // up out of the last breath, then the glare
    const sides = (n, k, y) => [["risesL" + n, () => spent({k}), -17, y], ["risesR" + n, () => spent({far: false, k}), 17, y, {flip: true, lift: .9}]], o = {half: s.mad < .75, on: Math.round(s.madOn || 0) % 2}, n = (o.half ? "half" : "") + o.on, he = ["glares" + n, () => glares(o), 0, o.half ? -83 : -81]
    if (s.mad < .19) return [...sides(1, 5, -88), ["rises1", () => howling({k: 6, over: true}), 0, -80]]
    if (s.mad < .31) return [...sides(2, 2, -92), ["rises2", () => howling({k: 5, over: true}), 0, -82]]
    if (s.mad < .44) return [...sides(3, 6, -92), he]
    return [["hackles" + n, () => hackles({k: 2, on: o.on}), 0, -84], ["grins" + n, () => grins(o), -18, -92 + a], ["snorts" + n, () => snorts(o), 18, -92 + b, {flip: true, lift: .9}], he]
  }
  let k = s.howl ? step(s.howl.k) : 0; if (!k) return null
  const on = Math.round(s.howl.on || 0) % 3, shake = Math.round(s.howl.shake || 0), over = !!s.howl.over; if (over) { k = Math.min(4, k); const o = {k, on, over}, low = [0, 6, 2, 0, 0][k], hang = [0, 8, 3, 0, 0][k]; return [[`spentL${on},${k}`, () => spent({on, k}), -17, -92 + hang + a], [`spentR${on},${k}`, () => spent({far: false, on, k}), 17, -92 + hang + b, {flip: true, lift: .9}], [`spent${k},${on}`, () => howling(o), 0, -84 + low + c]] }
  const o = {k, on}, n = `${k},${on}`, [x, y] = OUT[k]
  return [["hackles" + n, () => hackles(o), 0, -84], ["along" + n, () => along(o), x - 17 - shake, y - 92], ["clenched" + n, () => clenched(o), 17 + shake, -92, {flip: true, lift: .9}], ["howling" + n, () => howling(o), shake, -84]]
}
