// His wrist: the arm comes out of the sleeve, and the hand grows out of the arm. One place for all of his hands.
// Learned from: reference/wrist (Dürer's hands in turned-back cuffs: the opening is wider than the arm, dark all round it. Menzel: the wrist is the narrowest place, and it bends. Barocci: on the thumb's side the heel of the hand widens early, on the other one there's the knob of bone).
// Hand, elbow and shoulder stay where they are. What gives way is the cloth: the sleeve ends BACK dots before the wrist, and the cuff with it.
import {MAT as M} from "./paint.js"
export const WRIST = {on: true, back: 9}          // back: how far the cloth gives way, if the hand has no number of its own
const {hypot, min, cos, sin, PI} = Math
// Where the sleeve ends. An arm that points at us looks shorter, so there it's less
export function ends([ex, ey], [wx, wy], back = WRIST.back) { const x = wx - ex, y = wy - ey, l = hypot(x, y) || 1, k = WRIST.on ? back * min(1, l / 24) / l : 0; return [wx - x * k, wy - y * k] }
export const cloth = (a, wrist = a.wrist) => WRIST.on && a.what in HANDS ? ends(a.elbow, wrist, HANDS[a.what][4]) : wrist          // a: an arm as it stands in the state
// Which way a hand goes on from the wrist, on which side its little finger is, how wide its heel is, how far in it begins, and how far the cloth gives way there
export const HANDS = {push: [[1, .06], [0, 1], 3.7, 0, 9.6], scratch: [[-.1, -1], [1, 0], 4], staff: [[1, 0], [0, 1], 4.6, -2, 13], case: [[0, 1], [1, 0], 4.6, 2], hang: [[0, 1], [1, 0], 5]}
// The cuff's mouth: seen a little from the front, so one looks into it. c: its middle, a: the way the arm goes, n: across. half: how wide, deep: how far one sees in
export function mouth(s, what, [cx, cy], a, n, [wx, wy], half = 8, deep = 2.6) {
  const at = (u, w) => [cx + a[0] * u + n[0] * w, cy + a[1] * u + n[1] * w], arc = (r, d, from, to, k = 12) => Array.from({length: k + 1}, (_, i) => { const t = from + (to - from) * i / k; return at(d * cos(t), r * sin(t)) })
  s.poly(arc(half, deep, 0, 2 * PI, 24), M.dark, {flat: true, lift: -1}); s.line(arc(half - .6, deep, -PI / 2, PI / 2), 1, M.gold, {lift: -1.6}); s.line(arc(half - 1.8, deep - 1, -PI / 2, PI / 2), 1, M.lining, {lift: -1.6})          // the far edge, and the cloth inside it in the shadow
  const [h, l, heel, in_ = 0] = HANDS[what] || HANDS.push, W = (u, w) => [wx + h[0] * (u + in_) + l[0] * w, wy + h[1] * (u + in_) + l[1] * w], side = n[0] * l[0] + n[1] * l[1] >= 0 ? 1 : -1, e = (u, w) => at(u, w * side)          // w: to the little finger's side
  s.stem = {
    draw() {
      const near = arc(4.6, deep, 1.5 * PI, .5 * PI, 6), one = side > 0 ? near.reverse() : near, thin = min(3.8, heel - .5)          // the near end of it lies along the near edge
      const low = [e(-1, 4.6), e(2, 4.4), W(-4.6, thin + .4), W(-3.9, thin + 1.3), W(-2.4, thin + 1.2), W(-1.4, thin), W(1, heel)], high = [W(1, -heel), W(-3, -thin), e(3, -4.2), e(-1, -4.4)], in2 = (p, q, k) => p.map((v, i) => v.map((x, j) => x + (q[i][j] - x) * k)), top = [...high].reverse(), under = [low[0], low[1], W(-3, thin), low[6]]          // the knob of bone stands out on the little finger's side
      s.poly([...one, ...low, ...high], M.pelt, {flat: true, lift: 0})
      s.poly([...in2(top, under, .14), ...in2(top, under, .62).reverse()], M.pelt, {flat: true, lift: 2}); s.poly([...low, ...in2(under, top, .26).reverse()], M.pelt, {flat: true, lift: -1.4})          // light on the back of it, dark underneath, as on his hands
      for (const k of [.34, .56]) s.line(in2(top, under, k).slice(1), 1, M.pelt, {lift: k < .5 ? 3.4 : -.6})          // two sinews, they run on into the back of the hand
      const b = W(-3, thin - .5); s.dot(b[0] - 1, b[1] - 1, M.pelt, 3.4, 2, 2)          // and catches the light
      s.line(arc(4.6, deep - 1.2, PI / 2, 1.5 * PI), 1.4, M.pelt, {lift: -5})          // the shadow of the cuff
    },
    after() { s.line(arc(half - .2, deep, PI / 2, 1.5 * PI), 1.6, M.gold) }
  }
}
