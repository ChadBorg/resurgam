// His teeth: a hound's, in one place for all of his heads.
// Four fangs rule: the lower one stands before the upper one, and they cross. In front of both only tiny ones, behind them a gap, then a few low triangles, each larger than the one before, the last one half under the lip.
// With his mouth shut, and at a word, one sees no more than the points of the upper fangs.
import {MAT as M} from "./paint.js"
const {abs, ceil, floor, max, min, round, sign} = Math
// One tooth, set row by row from its root to its point: thickest where it grows, one dot at the end, its steps even. at: the middle of its root. to: which way it points, how long. wide: at the root, both in the head's own measure
// It leans less than his head does: five dots that lean too far are a twig and no tooth.
// back: which edge runs straight on, so which way it bends: 1 the one behind, -1 the one in front, 0 neither (a triangle). dim: how much darker it is. clear: what lies on each side of it, one dot, so that it stands free of the lip it hangs over. slim: it runs out into a long point. even: a cone, bone all through, no side in shadow
export function tooth(s, at, to, wide, {back = 0, dim = 0, clear = 0, slim = false, even = false} = {}) {
  const P = s.map(at), Q = s.map([at[0] + to[0], at[1] + to[1]]), A = abs(Q[1] - P[1]) * 1.8 >= abs(Q[0] - P[0]) ? 1 : 0, B = 1 - A, d = sign(Q[A] - P[A]) || 1
  const n = max(1, round(Math.hypot(Q[0] - P[0], Q[1] - P[1]))), w = max(1, round(wide * s.s)), steep = (Q[B] - P[B]) / (abs(Q[A] - P[A]) || 1), lean = sign(steep) * min(abs(steep), max(.3, abs(steep) * .6)), first = floor(P[A]), left = floor(P[B] - w / 2 + .5), dots = []
  for (let j = 0; j < n; j++) {
    const c = back ? max(1, even ? ceil(w * (1 - (j / n) ** 1.5) - .05) : slim ? round(w * (1 - j / n) + .3) : ceil(w * (1 - j / n) - .05)) : n < 2 ? w : max(1, round(w + (1 - w) * j / (n - 1))), a = left + round(lean * j) + (back > 0 ? w - c : back < 0 ? 0 : w - c >> 1)
    for (let i = -1; i <= c; i++) dots.push([A ? a + i : first + d * j, A ? first + d * j : a + i, i < 0 || i === c ? 0 : c > 1 && i === c - 1 ? c : 1, j])
  }
  if (clear) for (const [x, y, k] of dots) if (!k && s.has(x, y) && s.data[(y * s.w + x) * 4] !== M.bone) s.put(x, y, clear, 0, 0, -2)
  for (const [x, y, k, j] of dots) if (k) s.put(x, y, M.bone, 0, 0, even ? 1.4 : (k > 2 ? -1.4 : k > 1 ? -.2 : 1.4) - dim - (j ? 0 : n > 2 ? 1.2 : .8))          // the root, at the gum, is a little darker
  return dots.findLast(d => d[2])          // its point
}
// Where an upper fang ends beside a lower one: one dark dot between the two, or they are one crooked tooth with a foot. way: on which side the lower one stands, 1 or -1
export function apart(s, [x, y], way) {
  for (const [i, j] of [[x + way, y + 1], [x + way, y], [x, y + 1]]) if (s.has(i, j) && (i !== x && j > y || s.data[(j * s.w + i) * 4] === M.bone)) s.put(i, j, M.dark, 0, 0, -2)
}
// At a word his lips part by one dot, dark behind it, and no more
export const parts = (s, line) => s.line(line, 1, M.throat, {flat: true, lift: -1})
// The fang one sees while his mouth is shut, the same on every head: bone all through, over the lower lip and down to its edge. The pale line of the lips would close a ring round it, so within reach of it only the outline of his head stays pale, and that not under its point
export function peeks(s, at, long = 7.4) {
  const [x, y] = s.map(at).map(floor), q = s.s, [tx, ty] = tooth(s, at, [.3, long], 3.8, {back: 1, clear: M.dark, even: true}), calm = []
  for (let j = y - 1; j <= ty + 1; j++) for (let i = x - round(7 * q); i <= x + round(3.4 * q); i++) if (s.has(i, j) && s.data[(j * s.w + i) * 4] === M.rim && (abs(i - tx) < 2 && j > ty - 1 || j > y + 1 && s.has(i - 1, j) && s.has(i + 1, j) && s.has(i, j - 1) && s.has(i, j + 1))) calm.push([i, j])
  for (const [i, j] of calm) s.put(i, j, M.muzzle, 0, 0, -1)
}
// From the side, looking left. up(x) and low(x): where the edge of the lip is there. turn: takes a point of the lower jaw along when it opens. at: where the lower fang stands. end: the corner of his mouth. wide: a grin, there is room for one more
export const UPPER = -20.2, LOWER = -24.2          // where the two fangs stand
export const WORD = .3          // how far his jaw drops for a word. Up to there his lip hangs and nothing stirs but the lower jaw; beyond it he shows his teeth
export function uppers(s, up, {fang = 6.2, end = -6, wide = false} = {}) {
  for (const x of [-28.6, -26.4]) tooth(s, [x, up(x)], [0, 1.2], 1.2, {dim: 1.6})
  const from = UPPER + 6.4, long = end - from, q = wide ? min(1, long / 16) : 1; for (const [k, l, w] of wide ? [[0, 2.4, 2.4], [.42, 2.6, 3.6], [.9, 3.6, 4]] : [[.05, 2.4, 2.4], [.86, 2.6, 3.8]]) tooth(s, [from + long * k, up(from + long * k)], [0, l * q], w * q, {dim: 1.8})
  tooth(s, [UPPER, up(UPPER)], [.6, fang], 3.8, {back: 1, clear: M.dark})
}
export function lowers(s, low, {at = LOWER, fang = 5, end = -6, wide = false, turn = p => p} = {}) {
  const stand = (x, l, w, o) => { const a = turn([x, low(x)]), b = turn([x, low(x) - l]); tooth(s, a, [(b[0] - a[0]) * .5, b[1] - a[1]], w, o) }
  if (wide) stand(UPPER + (end - UPPER) * .56, 2.4, 2.5, {dim: 2.2}); stand(at, fang, 2.5, {back: -1})
}
// The lip drawn up over his fangs, h high: the gum they grow out of
export const lifted = h => x => 6 - h * (x < -19 ? 1 : max(0, (-7 - x) / 12))
export function gums(s, h, open = false) { const y = lifted(h); s.poly([[-28.6, 7], [-28.4, y(-28)], [-25, y(-25) - .6], [-19, y(-19) - .6], [-13, y(-13)], [-8, 6], [-10, 8], [-26, 8]], M.throat, {flat: true, lift: -1.4}); if (open) s.line([[-26.6, 7.8], [-11, 7.8]], 1.3, M.throat, {flat: true, lift: -2}); s.line([[-27, y(-27) + .4], [-19, y(-19)], [-12, y(-12) + .4]], 1, M.throat, {flat: true, lift: .8}) }
