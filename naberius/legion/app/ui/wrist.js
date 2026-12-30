// His wrist: the arm comes out of the sleeve, and the hand grows out of the arm. One place for all of his hands.
// Learned from: reference/wrist (Dürer's hands in turned-back cuffs: the opening is wider than the arm, dark all round it. Menzel: the wrist is the narrowest place, and it bends. Barocci: on the thumb's side the heel of the hand widens early, on the other one there's the knob of bone).
// Hand, elbow and shoulder stay where they are. What gives way is the cloth: the sleeve ends BACK dots before the wrist, and the cuff with it.
import {MAT as M} from "./paint.js"
export const WRIST = {on: true, back: 9}          // back: how far the cloth gives way, if the hand has no number of its own
const {hypot, min, max, cos, sin, PI} = Math
// Where the sleeve ends. An arm that points at us looks shorter, so there it's less
export function ends([ex, ey], [wx, wy], back = WRIST.back) { const x = wx - ex, y = wy - ey, l = hypot(x, y) || 1, k = WRIST.on ? back * min(1, l / 24) / l : 0; return [wx - x * k, wy - y * k] }
export const cloth = (a, wrist = a.wrist) => WRIST.on && a.what in HANDS ? ends(a.elbow, wrist, HANDS[a.what][4]) : wrist          // a: an arm as it stands in the state
// Which way a hand goes on from the wrist, on which side its little finger is, how far the wrist goes to that side and to the thumb's, how far in the hand begins, and how far the cloth gives way there
export const HANDS = {push: [[1, .06], [0, 1], [5, 4.8], 2.4, 11], scratch: [[-.1, -1], [1, 0], [5, 4.8]], staff: [[1, 0], [0, 1], [6.2, 5.8], 2, 12.6], case: [[0, 1], [1, 0], [6.8, 6.2], 2], hang: [[0, 1], [1, 0], [5, 4.6]],
  swing: [[-.98, .2], [.2, .98], [5.2, 5]], lift: [[.8, .6], [.6, -.8], [5, 4.8], 1], edge: [[.15, -.99], [.99, .15], [5.8, 4.4]], pinch: [[-.35, -.94], [.94, -.35], [5.2, 4.8]], cramp: [[0, -1], [-1, 0], [6.2, 5.8], 1], under: [[-1, .1], [0, 1], [4.8, 4.4], 4]}
export const gape = what => max(8.2, max(...HANDS[what][2]) + 2.8)          // how wide the cuff is at its mouth, to each side: always wider than the arm in it
// The cuff's mouth: seen a little from the front, so one looks into it. c: its middle, a: the way the arm goes, n: across. half: how wide, deep: how far one sees in
export function mouth(s, what, [cx, cy], a, n, [wx, wy], half = 8, deep = 2.6) {
  const at = (u, w) => [cx + a[0] * u + n[0] * w, cy + a[1] * u + n[1] * w], arc = (r, d, from, to, k = 12) => Array.from({length: k + 1}, (_, i) => { const t = from + (to - from) * i / k; return at(d * cos(t), r * sin(t)) })
  s.poly(arc(half, deep, 0, 2 * PI, 24), M.dark, {flat: true, lift: -1}); s.line(arc(half - .6, deep, -PI / 2, PI / 2), 1, M.gold, {lift: -1.6}); s.line(arc(half - 1.8, deep - 1, -PI / 2, PI / 2), 1, M.lining, {lift: -1.6})          // the far edge, and the cloth inside it in the shadow
  const [h, l, [A, B], in_ = 0] = HANDS[what] || HANDS.push, W = (u, w) => [wx + h[0] * (u + in_) + l[0] * w, wy + h[1] * (u + in_) + l[1] * w], side = n[0] * l[0] + n[1] * l[1] >= 0 ? 1 : -1, e = (u, w) => at(u, w * side)          // w: to the little finger's side
  s.stem = {
    draw() {
      const out = v => max(4, v) + .4, ring = (d, from, to) => Array.from({length: 7}, (_, i) => { const t = from + (to - from) * i / 6, w = sin(t); return at(d * cos(t), w * (w * side > 0 ? out(A) : out(B))) }), near = ring(deep, 1.5 * PI, .5 * PI), one = side > 0 ? near.reverse() : near          // the near end of it lies along the near edge, then both sides run on alike as far as the hand
      const low = [e(-1, out(A)), e(2, out(A) - .2), W(-5, A), W(-4.2, A + 1.2), W(-2.6, A + 1.2), W(-1.8, A), W(1.5, A)], high = [W(1.5, -B), W(-3, -B), e(2, .2 - out(B)), e(-1, -out(B))]          // the knob of bone stands out on the little finger's side
      const between = k => [0, 1, 3].map(i => { const p = [...high].reverse()[i], q = [low[0], low[1], 0, W(1.5, A)][i]; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k] })
      s.poly([...one, ...low, ...high], M.pelt, {flat: true, lift: 0})
      s.poly([...between(.12), ...between(.6).reverse()], M.pelt, {flat: true, lift: 2}); s.poly([...between(.76), ...between(1).reverse()], M.pelt, {flat: true, lift: -1.4})          // light on the back of it, dark underneath, as on his hands
      s.line(ring(deep - 1.2, PI / 2, 1.5 * PI), 1.4, M.pelt, {lift: -5})          // the shadow of the cuff
      s.sinews = [[between(.36)[1], W(-2, -B * .28), W(6, -B * .5)], [between(.62)[1], W(-2, A * .24), W(2.4, A * .3)]]
    },
    after() {
      for (const p of s.sinews) s.line(p, 1, M.snout, {lift: -.6}); const b = W(-3.4, A - .4); s.dot(b[0] - 1, b[1] - 1, M.snout, .6, 2, 2)          // two sinews run on into the back of the hand, and the knob catches the light
      s.line(arc(half - .2, deep, PI / 2, 1.5 * PI), 1.6, M.gold)
    }
  }
}
