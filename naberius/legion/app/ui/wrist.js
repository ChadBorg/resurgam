// His wrist: the arm comes out of the sleeve, and the hand grows out of the arm. One place for all of his hands.
// Learned from: reference/wrist (Dürer's hands in turned-back cuffs: the opening is wider than the arm, dark all round it. Menzel: the wrist is the narrowest place, and it bends. Barocci: on the thumb's side the heel of the hand widens early, on the other one there's the knob of bone).
// Hand, elbow and shoulder stay where they are. What gives way is the cloth: the sleeve ends BACK dots before the wrist, and the cuff with it.
import {MAT as M} from "./paint.js"
export const WRIST = {on: true, back: 9}          // back: how far the cloth gives way, if the hand has no number of its own
const {hypot, min, max, cos, sin, PI} = Math
// Where the sleeve ends. An arm that points at us looks shorter, so there it's less
export function ends([ex, ey], [wx, wy], back = WRIST.back) { const x = wx - ex, y = wy - ey, l = hypot(x, y) || 1, k = WRIST.on ? back * min(1, l / 24) / l : 0; return [wx - x * k, wy - y * k] }
export const drawn = ([ex, ey], [wx, wy], more = 0) => [wx, wy - (WRIST.on ? (HANDS.lie[4] + more) * min(1, hypot(wx - ex, wy - ey) / 7) : 0)]          // on the arm of his chair the forearm points at us: there the cloth goes up on the picture
export const comes = (what, [ex, ey], [wx, wy]) => WRIST.on && what in HANDS && (what !== "lift" || hypot(wx - ex, wy - ey) > 12)          // does his arm come out of the cuff there? Lifted straight at us the hand covers both
export const cloth = (a, wrist = a.wrist) => !comes(a.what, a.elbow, wrist) ? wrist : a.what === "lie" ? drawn(a.elbow, wrist) : ends(a.elbow, wrist, HANDS[a.what][4])          // a: an arm as it stands in the state
export const gone = a => { const [x, y] = cloth(a); return Math.round(hypot(a.wrist[0] - x, a.wrist[1] - y)) }          // how much of the sleeve that is
// Lifted straight at us (three pictures, off the arm of his chair and back): where the ring of his cuff has stayed on the sleeve, which way the arm goes there, and what's across
export const atUs = (what, elbow, wrist) => WRIST.on && what === "lift" && !comes(what, elbow, wrist)
export function hoop([wx, wy]) { const x = wx - 45.2, y = wy + 74.4, k = hypot(x, y), a = [x / k, y / k]; return {c: [wx - 4.2 - a[0] * 5, wy - 1.2 - a[1] * 5], a, n: [-a[1], a[0]]} }
// The sleeve ends in that ring: what of its cloth would hang out under the bare wrist goes away
export function hemmed(s, wrist) {
  const {c, a, n} = hoop(wrist), {w: W, h: H, data} = s, out = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!data[i * 4 + 3]) continue; const X = (x - s.ox + .5) / s.z - c[0], Y = (y - s.oy + .5) / s.z - c[1], u = X * a[0] + Y * a[1], v = X * n[0] + Y * n[1]; if (u > -1 || v > 0 && v > 8.4 - (u + 3) * .7) out[i] = 1 }
  const gone = out.slice(); for (let i = W; i < out.length - W; i++) if (out[i]) { const l = [1, -1, W, -W].filter(d => !out[i + d] && data[(i + d) * 4] === M.coat); if (l.length) gone[i] = 2 }
  for (let i = 0; i < gone.length; i++) if (gone[i] === 1) data.fill(0, i * 4, i * 4 + 4); else if (gone[i]) s.put(i % W, (i - i % W) / W, M.rim, 0, 0, -1.6)
}
// Which way a hand goes on from the wrist, on which side its little finger is, how far the wrist goes to that side and to the thumb's, how far in the hand begins, and how far the cloth gives way there
export const HANDS = {push: [[1, .06], [0, 1], [5, 4.8], 2.4, 11], scratch: [[-.1, -1], [1, 0], [5, 4.8]], staff: [[1, 0], [0, 1], [6.2, 5.8], 2, 12.6], case: [[0, 1], [1, 0], [6.8, 6.2], 2], hang: [[0, 1], [1, 0], [5, 4.6]],
  swing: [[-.98, .2], [.2, .98], [5.2, 5]], lift: [[.8, .6], [.6, -.8], [5, 4.8], 1], edge: [[.15, -.99], [.99, .15], [5.8, 4.4]], pinch: [[-.35, -.94], [.94, -.35], [5.2, 4.8]], cramp: [[0, -1], [-1, 0], [6.2, 5.8], 1], under: [[-1, .1], [0, 1], [4.8, 4.4], 4]}
export const known = what => (Array.isArray(what) ? what : HANDS[what])          // a hand that lies otherwise in every picture brings its own numbers, in the same order (clutch in sword.js)
export const gape = what => max(8.2, max(...known(what)[2]) + 2.8)          // how wide the cuff is at its mouth, to each side: always wider than the arm in it
// His hands while he sits
Object.assign(HANDS, {
  slide: [[-1, .05], [.05, 1], [5, 5], 1], turn: [[-1, .05], [.05, 1], [5, 5], 1], grasp: [[-1, .08], [.08, 1], [4.2, 4.2], 1, 8], rests: [[-1, 0], [0, 1], [5.8, 5.4], 1, 13],
  perch: [[1, .1], [-.1, 1], [4.6, 4.4], 2], take: [[.2, -.98], [.98, .2], [5.6, 5.6], 1], grip: [[.2, -.98], [.98, .2], [5.6, 5.6], 1],
  lie: [[0, 1], [1, 0], [7, 7], 0, 5], press: [[0, 1], [1, 0], [6.4, 6.2], 1]
})
export const square = what => !/^(push|scratch|staff|case|hang|cramp)$/.test(what)          // the cuff sits square on the end of the sleeve, whichever way the hand goes. The others have their cuff's way from the move
// The cuff's mouth: seen a little from the front, so one looks into it. c: its middle, a: the way the arm goes, n: across. half: how wide, deep: how far one sees in
export function mouth(s, what, [cx, cy], a, n, [wx, wy], half = 8, deep = 2.6, {roll = 0, to = s} = {}) {          // roll: how far the hand is turned at the wrist. to: the sheet the hand is on, if it's another one than the sleeve's
  const at = (u, w) => [cx + a[0] * u + n[0] * w, cy + a[1] * u + n[1] * w], arc = (r, d, from, to, k = 12) => Array.from({length: k + 1}, (_, i) => { const t = from + (to - from) * i / k; return at(d * cos(t), r * sin(t)) })
  s.poly(arc(half, deep, 0, 2 * PI, 24), M.dark, {flat: true, lift: -1}); s.line(arc(half - .6, deep, -PI / 2, PI / 2), 1, M.gold, {lift: -1.6}); s.line(arc(half - 1.8, deep - 1, -PI / 2, PI / 2), 1, M.lining, {lift: -1.6})          // the far edge, and the cloth inside it in the shadow
  const [h0, l0, [A, B], in_ = 0, , skin = M.pelt, light = 0, waist = 0] = known(what) || HANDS.push, rc = cos(roll * PI / 180), rs = sin(roll * PI / 180), [h, l] = roll ? [h0, l0].map(([x, y]) => [x * rc - y * rs, x * rs + y * rc]) : [h0, l0], W = (u, w) => [wx + h[0] * (u + in_) + l[0] * w, wy + h[1] * (u + in_) + l[1] * w], own = Array.isArray(what), side = (own ? h[0] * l[1] - h[1] * l[0] : n[0] * l[0] + n[1] * l[1]) >= 0 ? 1 : -1, e = (u, w) => at(u, w * side)          // w: to the little finger's side
  to.stem = {
    draw() {
      const bent = h[0] * a[0] + h[1] * a[1] < .75, under = own && bent && (h[0] * n[0] + h[1] * n[1]) * side > 0, slim = own && bent ? waist : 0, inA = under ? 0 : slim, inB = under ? slim : 0          // under: which side is the outer one of the bend. slim: how far that one goes in again between the heel of his hand and the cuff
      const out = v => max(4, v) + .4, ring = (d, from, to) => Array.from({length: 7}, (_, i) => { const t = from + (to - from) * i / 6, w = sin(t); return at(d * cos(t), w * (w * side > 0 ? out(A) - inA : out(B) - inB)) }), near = ring(deep, 1.5 * PI, .5 * PI), one = side > 0 ? near.reverse() : near          // the near end of it lies along the near edge, then both sides run on alike as far as the hand
      const low = [e(-1, out(A) - inA), e(2, out(A) - .2 - inA), W(-5, A), W(-4.2, A + 1.2), W(-2.6, A + 1.2), W(-1.8, A), W(1.5, A)], high = [W(1.5, -B), W(-3, -B), e(2, .2 - out(B) + inB), e(-1, inB - out(B))]          // the knob of bone stands out on the little finger's side
      if (square(what) && h[0] * a[0] + h[1] * a[1] < .75) { if ((h[0] * n[0] + h[1] * n[1]) * side > 0) low.splice(2, 4); else high.splice(1, 1) }          // bent sharply: on the inner side of the bend skin lies on skin, there's no corner and no bone
      const sharp = own && bent          // his fists round something, the hand across the arm (reference/wrist, Menzel): on the outer side ONE curve from the cuff into the hand, as thick as the wrist all the way
      if (sharp) { const P = under ? e(2, .2 - out(B)) : e(2, out(A) - .2), Q = under ? W(1.5, -B) : W(1.5, A), k = ((Q[0] - P[0]) * h[1] - (Q[1] - P[1]) * h[0]) / (a[0] * h[1] - a[1] * h[0]), C = [P[0] + a[0] * k, P[1] + a[1] * k], bow = [.25, .5, .75].map(v => [0, 1].map(i => (1 - v) ** 2 * P[i] + 2 * v * (1 - v) * C[i] + v * v * Q[i])); if (slim) bow.splice(0, 3, ...[[5, 1], [6.6, .8], [8, .68], [9.4, .74]].map(([u, k]) => e(u, under ? k * slim - out(B) : out(A) - k * slim))); if (under) high.splice(1, high.length - 3, ...bow.reverse()); else low.splice(2, low.length - 3, ...bow) }
      const between = k => [0, 1, 2].map(i => { const p = [e(-1, inB - out(B)), e(2, .2 - out(B) + inB), W(1.5, -B)][i], q = [e(-1, out(A) - inA), e(2, out(A) - .2 - inA), W(1.5, A)][i]; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k] })
      to.poly([...one, ...low, ...high], skin, {flat: true, lift: light})
      to.poly([...between(.12), ...between(.6).reverse()], skin, {flat: true, lift: light + (skin === M.pelt ? 2 : 1)}); to.poly([...between(.76), ...between(1).reverse()], skin, {flat: true, lift: light - 1.4})          // light on the back of it, dark underneath, as on his hands
      to.line(ring(deep - 1.2, PI / 2, 1.5 * PI), 1.4, skin, {lift: -5})          // the shadow of the cuff
      to.sinews = [[between(.36)[1], W(-2, -B * .28), W(6, -B * .5)], [between(.62)[1], W(-2, A * .24), W(2.4, A * .3)]]
    },
    after(own) {          // own: the dots of the hand without its wrist
      for (const p of to.sinews) to.line(p, 1, M.snout, {lift: -.6}); const b = W(-3.4, A - .4); to.dot(b[0] - 1, b[1] - 1, M.snout, .6, 2, 2)          // two sinews run on into the back of the hand, and the knob catches the light
      const {put} = to, W_ = to.w; to.put = (x, y, ...m) => { const k = y * W_ + x; if (!(own[k] || own[k - 1] || own[k + 1] || own[k - W_] || own[k + W_])) put.call(to, x, y, ...m) }; to.line(arc(half - .2, deep, PI / 2, 1.5 * PI), 1.6, M.gold); delete to.put          // the cuff's near edge, but never across the hand, where that folds back over it
    }
  }
}
