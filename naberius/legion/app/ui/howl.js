// He howls, and it's pain: the head in the middle is thrown back, throat to the ceiling, the one on the left of the picture howls along, the one on the right clenches its teeth. And the face he makes when it's over and he couldn't care less.
// Learned from: reference/howl. The nose is the highest point, under it a dark hole with four fangs, then the lower jaw, then only throat. The eyes are pressed shut and fall outwards, the ears lie low at the sides, and the ruff stands off.
// Same measure as in naberius.js: the neck at 0,0, up is minus. k: how far he is, 0 as always to 1, drawn for a quarter, a half, three quarters and the whole. on: 0 to 2, three pictures that go round at the height of it.
import {MAT as M, Sheet} from "./paint.js"
import {middle, side} from "./naberius.js"
import {tooth, apart, gums, lifted, uppers, lowers, LOWER} from "./teeth.js"
const K = .8, both = [p => p, p => p.map(([x, y]) => [-x, y])]
export const STEPS = 4, step = k => Math.round(Math.max(0, Math.min(1, k)) * STEPS)

// Where everything in his face is, for each of the four. nose: its middle. lip: the edge of the upper one, low: of the lower one, chin: where that ends. wide: half the mouth. eye: height, and how much further out it falls. ear: its root, its point
const AT = [null,
  {nose: -27, lip: -14, low: -2, chin: 4, wide: 6.6, eye: [-32, 1], ear: [[12, -43], [25, -60]], top: 0},
  {nose: -37, lip: -25.6, low: -7, chin: 0, wide: 7.6, eye: [-38.6, 2.6], ear: [[14, -43], [30, -51]], top: .4},
  {nose: -47, lip: -37, low: -14.6, chin: -6, wide: 8.2, eye: [-44, 3.8], ear: [[15, -42], [31, -41]], top: .75},
  {nose: -55, lip: -46, low: -21, chin: -11.6, wide: 8.4, eye: [-47.6, 4.6], ear: [[15.4, -41], [30, -33]], top: 1}]
// The outline of skull and ruff, one side: as he always is, and thrown back
const CALM = [[0, -46], [6, -46], [14, -44], [18, -39], [20, -30], [20.5, -22], [25, -14], [20, -14.5], [22, -6], [16, -8.5], [16, -1.5], [11, -5], [7, 0], [0, 1]]
const BACK = [[0, -58], [6, -57.6], [10.4, -53], [14.6, -48], [17.4, -40], [19, -31], [25, -23.6], [20, -23], [23.6, -13], [17.6, -14.4], [19.6, -4], [13, -7], [8.6, 2], [0, 4]]
const mix = (a, b, k) => a.map(([x, y], i) => [x + (b[i][0] - x) * k, y + (b[i][1] - y) * k])

export function howling({k = STEPS, on = 0, big = K} = {}) {
  const A = AT[k], s = new Sheet(72, 92, 36, 78), t = A.top, W = A.wide, n = A.nose, u = A.lip, l = A.low + (on === 1 ? 1.2 : 0), c = A.chin + (on === 1 ? 1.2 : 0), [ey, fall] = A.eye; s.turn(0, 0, 0, big)
  const hull = mix(CALM, BACK, t), quake = on === 2 ? -1 : 0
  s.group(() => {
    for (const f of both) { const [[rx, ry], [px, py]] = A.ear, dx = px - rx, dy = py - ry, L = Math.hypot(dx, dy), a = [dx / L, dy / L], m = [-a[1], a[0]], at = (q, w) => [rx + a[0] * q * L + m[0] * w, ry + a[1] * q * L + m[1] * w + quake * q]          // laid back: narrow, seen from its edge, a streak of its inside below
      s.poly(f([at(-.3, -5.4), at(.3, -4.6), at(.8, -2.2), at(1.04, 0), at(.7, 3), at(.2, 5), at(-.3, 5)]), M.fur, {puff: 3}); s.poly(f([at(.1, 1.4), at(.5, .6), at(.86, .2), at(.6, 2.2), at(.2, 3.4)]), M.ear, {flat: true, lift: -.8}) }
    s.poly([...hull, ...both[1](hull).reverse()], M.fur, {flat: true, lift: 0})
    for (const f of both) {                              // the ruff: three points that stand off, and the cheek above them
      const H = hull, p = (i, x, y) => [H[i][0] + x, H[i][1] + y]
      s.poly(f([p(4, 0, 0), p(4, -5, 3), p(5, -9, 5), p(8, -12, 6), p(10, -5, 1), p(9, 0, 0), p(8, -1, -.6), p(7, 0, 0), p(6, -1.4, -.4), p(5, 0, 0)]), M.mane, {flat: true, lift: 0})
      for (const [i, a, b, e] of [[6, [-5.4, -5], [-9.6, -2], [-6, 3]], [8, [-5, -6], [-9.4, -3], [-6, 3.4]]]) s.poly(f([p(i, -1, 0), p(i, ...a), p(i, ...b), p(i, ...e)]), M.mane, {flat: true, lift: 1.4})
      s.poly(f([p(2, -.6, .8), p(3, -.6, .6), p(4, -1, 0), [W + 2.4, ey + 9], [W + 1.6, ey + 3]]), M.fur, {flat: true, lift: 1.3})
    }
    if (t > .5) s.line([hull[1], hull[0], [-hull[1][0], hull[1][1]]], 1, M.fur, {lift: 2})
  })
  // the throat: two cords stand out on it from the jaw to the chest, a hollow between them
  if (t > .3) { s.poly([[-W + 1.4, c - 1], [W - 1.4, c - 1], [5.6, 2], [-5.6, 2]], M.pelt, {flat: true, lift: .3}); for (const e of [-1, 1]) { s.line([[e * (W - 1.6), c + 1], [e * 4.6, c * .5 + 1], [e * 3, 3]], 1.4, M.pelt, {lift: 2.2}); s.line([[e * (W - 3.6), c + 1.4], [e * 2.8, c * .5 + 1], [e * 1.4, 2.4]], 1, M.pelt, {lift: -3}) } }
  s.group(() => {                                        // the lower jaw, dropped as far as it goes
    s.poly([[-W, l - 4], [W, l - 4], [W - .6, l + 2], [W - 3, c - 1], [2.6, c], [-2.6, c], [-W + 3, c - 1], [-W + .6, l + 2]], M.snout, {flat: true, lift: 0}); s.poly([[-W + 1.6, l + 1.6], [W - 1.6, l + 1.6], [W - 4, c - 2.4], [-W + 4, c - 2.4]], M.snout, {flat: true, lift: 1.3})
  }, M.dark)
  s.group(() => {                                        // the upper one from below: it goes round the hole like a gate
    const r = u + 6; s.poly([[-5.6, n - 3.6], [5.6, n - 3.6], [W + .6, u - 2], [W + 2.8, r], [W + 2.4, l - 5], [W, l - 1], [W - 1.6, l - 4], [W - .8, r], [W - 3, u], [-W + 3, u], [-W + .8, r], [-W + 1.6, l - 4], [-W, l - 1], [-W - 2.4, l - 5], [-W - 2.8, r], [-W - .6, u - 2]], M.snout, {flat: true, lift: 0})
    for (const e of [-1, 1]) { s.poly([[e * 4, n + 2], [e * (W + .2), u - 1.6], [e * (W + 2.2), r], [e * (W + .6), r + 1], [e * (W - 1.6), u + .4], [e * 3, u - .8]], M.snout, {flat: true, lift: 1.4}); s.line([[e * (W + 1.8), r + 2], [e * (W + 1.6), l - 5]], 1, M.nose, {lift: 1}) }
  }, M.dark)
  // the hole. Behind his teeth it's black, the gum and the tongue have the last light
  s.poly([[-W + 2.4, u + .4], [W - 2.4, u + .4], [W - .6, u + 6], [W - .6, l - 5], [W - 1.4, l], [-W + 1.4, l], [-W + .6, l - 5], [-W + .6, u + 6]], M.throat, {flat: true, lift: -1}); s.poly([[-W + 3.4, u + 3.4], [W - 3.4, u + 3.4], [W - 2.2, u + 8], [W - 2.4, l - 4], [-W + 2.4, l - 4], [-W + 2.2, u + 8]], M.dark, {flat: true, lift: -2})
  const long = l - u, tip = l - long * (on === 1 ? .56 : .48); s.poly([[-3.8, l - .6], [-4.2, l - 4], [-3, tip + 1.4], [0, tip], [3, tip + 1.4], [4.2, l - 4], [3.8, l - .6]], M.tongue, {flat: true, lift: .2}); s.line([[0, tip + 2], [0, l - 1]], 1, M.tongue, {lift: -2}); s.line([[-2.4, tip + 2.4], [-3, l - 4]], 1, M.tongue, {lift: 1.8})
  s.line([[-W + 1.6, l + .2], [W - 1.6, l + .2]], 1, M.throat, {lift: 1.2})
  // his teeth: the upper fangs hang at the edge, the lower ones stand further in
  for (const x of [-2.9, -.7, 1.5, 3.4]) tooth(s, [x - .3, u + .6], [0, 1.3], 1.2, {dim: 1.4}); for (const x of [-1.7, .3, 2.1]) tooth(s, [x - .3, l], [0, -1.3], 1.2, {dim: 1.8})
  const reach = Math.min(8.6, 4.4 + long * .2); for (const e of [-1, 1]) { tooth(s, [e * (W - 2.9), l + .8], [e * .3, -Math.min(6.6, 3 + long * .16)], 2.7, {back: e, dim: .2}); const p = tooth(s, [e * (W - 1.6), u + .6], [-e * .3, reach], 3.8, {back: -e, clear: M.dark}); if (k < 3) apart(s, p, -e) }
  // the nose, seen from below: two holes, and the light on its upper edge
  s.poly([[-5.2, n - 3.4], [5.2, n - 3.4], [5.4, n], [2.6, n + 3.4], [-2.6, n + 3.4], [-5.4, n]], M.nose, {flat: true, lift: -.4}); s.line([[-3.6, n - 3], [3.4, n - 3]], 1, M.nose, {lift: 5}); for (const e of [-1, 1]) s.dot(e * 3 - (e > 0 ? 1.2 : 1.2), n - .4, M.dark, -2, 2, 2); s.line([[0, n + 2], [0, u]], 1, M.nose)
  // pressed shut: folds above and below, and what's left of the red is a wedge between them that falls outwards
  for (const e of [-1, 1]) {
    const x = 11.6 - t * .6, y = ey, p = (a, b) => [e * (x + a), y + b + (a + 4) / 9 * fall], ln = (q, w, m, lift) => s.line(q.map(([a, b]) => p(a, b)), w, m, {lift})
    s.poly([[-4.6, -2.4], [4.6, -2], [5, 2.4], [-3.6, 2.4]].map(([a, b]) => p(a, b)), M.dark, {flat: true, lift: -1}); ln([[-5, -2.8], [0, -2.4], [5, -3]], 2.4, M.fur, 2.2); ln([[-3.4, 3], [0, 2.8], [4.4, 3]], 1.8, M.fur, 1.5)
    ln([[-4, .2], [0, .4], [4.4, .2]], 1, M.eye, 1); ln([[-2, 1.2], [1.6, 1.2]], 1, M.eye, -2); for (const q of [[[5.8, -1.4], [7.6, -2.4]], [[5.8, 1.6], [7.4, 2.6]]]) ln(q, 1, M.fur, -2.6)
    ln([[-6, -1.6], [-6.6, 1.6]], 1, M.dark, -1)          // the skin is pushed together towards his nose
  }
  return s.straight()
}

// An outer head, looking left as side() does. Its eye pressed shut: the brow comes down on it, the cheek goes up, and what's left of the red is a line between them
function shut(s, tip, big, hard = 1) {
  s.turn(10, 10, tip, big, -10, -10); s.poly([[-11.4, -6.6], [0, -10], [.4, -2], [-5, -.4], [-10.6, -1.4]], M.dark, {flat: true, lift: -1}); s.line([[-12, -6.6], [-5, -8], [1, -10.4]], 2.6, M.pelt, {lift: 1.6}); s.line([[-10.6, -.8], [-5, -.6], [.4, -3]], 2, M.pelt, {lift: 1})
  s.line([[-9.6, -3.4], [-5, -3.6], [-.4, -6]], 1, M.eye, {lift: 1}); s.line([[-6.4, -2.4], [-2, -3.6]], 1, M.eye, {lift: -2}); if (hard) for (const q of [[[1.6, -6.6], [4.4, -7.6]], [[1.6, -4], [4, -3]], [[-12.4, -4], [-14.4, -2.4]]]) s.line(q, 1, M.pelt, {lift: -2.6}); return s.straight()
}
// Howls along: snout up, the lower jaw far down
const ALONG = [null, {tip: 10, jaw: .7, ear: .4}, {tip: 24, jaw: 1.3, ear: .7}, {tip: 38, jaw: 1.8, ear: 1}, {tip: 48, jaw: 2.1, ear: 1}]
export function along({k = STEPS, on = 0, big = K} = {}) { const A = ALONG[k]; return shut(side({jaw: A.jaw + (on === 1 ? .12 : 0), tip: A.tip + (on === 2 ? 2 : 0), ear: A.ear, lid: .95, big}), A.tip + (on === 2 ? 2 : 0), big) }
// Clenches its teeth: snout down, the lip drawn up as far as it goes, all of them on edge
const GRIT = [null, {tip: -2, lip: .5, ear: .4}, {tip: -5, lip: .8, ear: .7}, {tip: -8, lip: 1, ear: 1}, {tip: -10, lip: 1.15, ear: 1}]
export function clenched({k = STEPS, on = 0, big = K} = {}) { const A = GRIT[k], tip = A.tip + (on === 1 ? -1 : 0); return shut(side({jaw: .04, lip: A.lip, tip, ear: A.ear, lid: .95, low: .24, big}), tip, big) }
