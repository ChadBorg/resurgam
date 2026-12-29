// Naberius off his feet: the same body, but nothing carries it from below. All of his weight hangs from the collar, so the coat is pulled up to a point behind his heads, the shoulders come up beside the jaws, and everything else only hangs.
// He's no row of poses here, he has weight: whoever holds him moves one point, and the rest comes after it, shoulders, waist, hem and claws, each a little later than the one above and past the end and back. 0,0 is the ground where he'd stand, TIP is where one holds him.
import {MAT as M, Sheet} from "../paint.js"
import {figure, sleeved, leg} from "../stand.js"
import {middle, side, arm} from "../naberius.js"
import {yoke} from "../body.js"
import {clamp, lerp} from "../play.js"
export const TIP = [2, -170]
const RISE = 9, U = -24 - RISE, R = Math.PI / 180, q = (v, n) => Math.round(v * n) / n
// A leg nobody stands on. up: how far it's drawn up, 0 to 1.3; it goes aside a little then, the shin hangs straight down from the knee, and the toes hang from it in a bundle
function hangs(s, hx, d, up, light, dark) {
  const out = d * (3 + (d < 0 ? 1 : 7) * up), K = [hx + out, -41 - 13 * up], A = [K[0] - out * .25, K[1] + 18], F = [A[0], A[1] + 15]
  s.group(() => {
    s.line([[A[0], A[1] - 3], [A[0] + .4, (A[1] + F[1]) / 2], F], [4.6, 3.6, 4.4], M.claw, {lift: dark - .4, tone: (a, b) => (b % 3 === 0 ? -1.4 : 0)})
    for (const [a, b, w] of [[-6.6, 6, 2.4], [-2.6, 10, 2.8], [2, 9.4, 2.8], [5.6, 5, 2.2]]) { const m = [F[0] + a * .7, F[1] + b * .46], t = [F[0] + a, F[1] + b]; s.line([F, m, t], [3.2, w + .3, w], M.claw, {lift: dark}); s.line([t, [t[0] + a * .06, t[1] + 4]], [w * .85, .9], M.nose, {lift: 1.8 + dark}) }
  }, M.rim, -1.2 + dark)
  leg(s, [[hx, -62, 9.6], [(hx + K[0]) / 2 + out * .12, (K[1] - 62) / 2, 9.4], [K[0], K[1], 8.2], [(K[0] + A[0]) / 2, (K[1] + A[1]) / 2, 6.9], [A[0], A[1] + 1, 6.6]], light, dark)
}
const body = ({bow, l, r}) => figure({breath: 0, bend: bow, legs: t => { hangs(t, -8, -1, l, 1.5, 0); hangs(t, 8, 1, r, 2.6, 0) }})
// The collar, drawn up behind his heads: cloth under a weight, all its folds run to one point. long: how far that point is above where it was
function drawn({long, bow}) {
  const s = new Sheet(90, 110, 45, 190), y0 = 9 * bow, T = [TIP[0], TIP[1] - long], y = v => v - RISE + y0
  s.group(() => {
    s.poly([[-36, y(-106)], [-29, y(-116)], [-19, y(-127)], [-10, lerp(y(-138), T[1], .3)], [T[0] - 5, T[1] + 3], [T[0], T[1] - 1], [T[0] + 5, T[1] + 3], [12, lerp(y(-137), T[1], .3)], [21, y(-126)], [30, y(-115)], [36, y(-106)], [22, y(-96)], [-22, y(-96)]], M.coat, {puff: 5, lift: -.6})
    for (const [x, v, w] of [[-29, -108, 2.2], [-19, -108, 1.8], [-8, -112, 1.6], [6, -112, 1.6], [18, -109, 1.8], [28, -108, 2.2]]) { s.poly([[x - w, y(v)], [T[0] + x * .07, T[1] + 5], [x + w, y(v)]], M.coat, {flat: true, lift: -2}); s.line([[x + w + 1.4, y(v)], [T[0] + x * .1 + 1.4, T[1] + 7]], 1, M.coat, {lift: 1.3}) }
  }); return s
}
// The end of the collar that sticks out of the fist
export const tuft = () => { const s = new Sheet(40, 24, 12, 16); s.group(() => { s.poly([[-5, 2], [-5, -5], [0, -10], [8, -11], [15, -6], [17, 2], [12, -1], [8, -4], [5, 2]], M.coat, {puff: 3, lift: .4}); s.line([[0, -10], [8, -11], [15, -6], [17, 2]], 1.4, M.gold, {lift: .4}); s.line([[-1, -6], [6, -7], [11, -3]], 1, M.coat, {lift: -2}); s.line([[-1, -2], [3, -3]], 1, M.coat, {lift: -2}) }); return s }
// An arm in three pieces, each turned by itself: 0 is straight down, 90 straight out. 0,0 is the joint above
const along = (a, k, w = 0) => [Math.sin(a * R) * k + Math.cos(a * R) * w, Math.cos(a * R) * k - Math.sin(a * R) * w]
export function upper(a) {
  const s = new Sheet(100, 100, 50, 50), p = (k, w) => along(a, k, w), up = clamp((a - 38) / 34, 0, 1), side = y => -3 - Math.max(0, y - 11) * .7
  s.group(() => {
    if (up) s.poly([p(4, -6), p(21, -7), p(15, -11), [lerp(4, 1, up), 13], [side(14 + 13 * up), 14 + 13 * up], [-16, 14], [-14, 2]], M.coat, {puff: 3, lift: -.5})
    s.line([p(-3), p(12), p(30)], [23, 21, 17], M.coat); for (const [k, l] of [[12, -1.8], [14, 1.4], [21, -1.8], [23, 1.4]]) s.line([p(k, 8), p(k + 2), p(k, -3)], [1.6, 2, 1], M.coat, {lift: l})
    if (up) for (const [x, y, k, l] of [[-9, 13, 9, -1.6], [-7, 15, 13, 1.1], [-8, 20, 17, -1.4]]) s.line([[x, y], [(x + p(k, -9)[0]) / 2 - 1, (y + p(k, -9)[1]) / 2 - 1], p(k, -8)], [1, 1.5, 1], M.coat, {lift: l})
  })
  if (up) for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (s.data[i] === M.rim && x - 50 < side(y - 50) + (a > 112 ? 4 : 0)) s.data.fill(0, i, i + 4) }          // lifted, it's one cloth with the coat: no edge where it lies on it, and what hangs under it is pulled along
  return s
}
export function fore(a) { const s = new Sheet(100, 100, 50, 50), p = (k, w) => along(a, k, w); s.group(() => { s.line([p(-1), p(15), p(27)], [17, 15.4, 13.4], M.coat, {lift: .5}); for (const [k, l] of [[4, -1.6], [7, 1.8], [12, -1.4], [14.4, 1.6]]) s.line([p(k, 6), p(k + 2), p(k, -3)], [1.6, 2, 1], M.coat, {lift: l + .5}); s.poly([p(24, -7.6), p(30, -8), p(30, 8), p(24, 7.6)], M.coat, {flat: true, lift: 1}); s.line([p(29.4, -7.6), p(29.4, 7.6)], 2, M.gold); s.line([p(24.4, -7.2), p(24.4, 7.2)], 1, M.gold, {lift: -.6}); for (const w of [-4, 0, 4]) { const [x, y] = p(27, w); s.dot(x - 1, y - 1, M.gold, .8, 2, 2) } }); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const k = (x + .5 - 50) * Math.sin(a * R) + (y + .5 - 50) * Math.cos(a * R); if (k < 0 || k < 4 && s.data[(y * s.w + x) * 4] === M.rim) s.data.fill(0, (y * s.w + x) * 4, (y * s.w + x) * 4 + 4) }          // no edge of its own at the elbow: there the upper arm goes on, and the cloth is pushed together
  for (const d of [-1, 1]) for (const [k, l, n] of [[.8, -2, 1.8], [2.6, 1.3, 1], [5, -1.7, 1.6], [6.6, 1.2, 1]]) s.line([p(k + 1.6, d * 7.4), p(k + .4, d * 4), p(k, d * .6)], [n, n, 1], M.coat, {lift: l + .4}); return s }
// The hand: nobody does anything with it. The back of it towards us, four fingers and a thumb that fall wherever the arm throws them
export function paw(a) {
  const s = new Sheet(90, 90, 45, 45), p = (k, w) => along(a, k, w), finger = (w, l, bend, wide) => { const P = [p(8, w), p(8 + l * .5, w * 1.35 + bend * .4), p(8 + l, w * 1.5 + bend)], T = p(15 + l, w * 1.45 + bend * 1.7); s.line(P, [wide + .8, wide, wide - .8], M.pelt, {lift: .3}); s.dot(P[1][0] - 1, P[1][1] - 1, M.pelt, 2.2, 2, 2); s.line([P[2], T], [3, 1], M.claw, {lift: 1.6}) }
  s.group(() => { s.line([p(2, -6), p(8, -10), p(14, -10.5)], [4.4, 4, 3], M.pelt); s.line([p(14, -10.5), p(20, -8.5)], [2.6, 1], M.claw, {lift: 1.4}) }, M.rim, -.6)
  s.group(() => { for (const [w, l, b, z] of [[6, 10, 1.4, 4], [2.2, 13, .6, 4.6], [-2, 13.4, -.4, 4.6], [-5.6, 11, -1.6, 4.4]]) finger(w, l, b, z); s.poly([p(-1, -5), p(3, -7.6), p(9, -8), p(12, -4), p(12, 4.6), p(9, 8), p(3, 7), p(-1, 5)], M.pelt, {puff: 4}) }, M.rim, -.4); return s
}
const S = [41, -75.6]
// All of him in motion. at: where the hand is that holds him, to the right and up from TIP. The rest are goals: up: how far the legs are drawn up, bow, arms: "hangs", or [upper, fore] in degrees, tips: how far his outer heads tip
export class Limp {
  constructor() { this.at = [0, 0]; this.x = [0, 0, 0, 0]; this.v = [0, 0, 0, 0]; this.y = 0; this.vy = 0; this.bow = this.bowed = 0; this.up = [0, 0]; this.legs = [[0, 0], [0, 0]]; this.arms = ["hangs", "hangs"]; this.limbs = [0, 1].map(() => ({a: 0, b: 0, va: 0, vb: 0, loose: false})); this.tips = [0, 0]; this.tipped = [[0, 0], [0, 0]]; this.lids = [1, 0]; this.jaws = [0, 0]; this.lid = 0; this.ear = .9; this.nod = 0 }
  step() {
    const near = (p, to, k, c) => { p[1] += (to - p[0]) * k - p[1] * c; p[0] += p[1] }, was = [...this.x], [hx, hy] = this.at
    let over = hx; for (const [i, [k, c]] of [[.5, .5], [.3, .3], [.24, .24], [.24, .2]].entries()) { this.v[i] += (over - this.x[i]) * k - this.v[i] * c; this.x[i] += this.v[i]; over = i ? this.x[i] : this.x[0] } this.vy += (hy - this.y) * .5 - this.vy * .45; this.y += this.vy; void was
    this.bowed += (this.bow - this.bowed) * .36; for (const i of [0, 1]) {
      near(this.legs[i], this.up[i], .3, .42); near(this.tipped[i], this.tips[i] + this.vy * 1.6, .3, .4); const L = this.limbs[i], g = this.arms[i], d = i ? 1 : -1, [A, B] = g === "hangs" ? [0, 0] : g, pull = -d * this.v[1] * 5 + this.vy * -4          // what the arms feel when he's jerked: they fly the other way
      L.va += (A + pull - L.a) * .26 - L.va * .36; L.a += L.va; L.vb += (B + L.a - A + pull - L.b) * .2 - L.vb * .28; L.b += L.vb; if (g !== "hangs") L.loose = true; else if (L.loose && Math.abs(L.a) < 7 && Math.abs(L.b) < 9 && Math.abs(L.vb) < 3) L.loose = false
    }
  }
  // How far each height of him is to the side of where it hangs when nothing moves. y: from the ground
  off(y) { const P = [[-170, this.at[0]], [-116, this.x[0]], [-72, this.x[1]], [-18, this.x[2]], [12, this.x[3]]]; if (y <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (y <= P[i][0]) { const k = (y - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return lerp(P[i - 1][1], P[i][1], k) } return P[4][1] }
  // His pieces from the back to the front: [key, make, x, y, flip, whether it bends with him]
  pieces() {
    const out = [], b = q(this.bowed, 4), y = Math.round(this.y), dy = Math.round(12 * b), C = Math.round(9 * b), sh = Math.round(this.x[0]), ear = this.ear, add = (k, o, make, x, Y, flip, bends) => out.push([k + JSON.stringify(o), () => make(o), x, Y + y, flip, bends])
    add("ownpulled", {long: clamp(Math.round(y - this.at[1]), -3, 5), bow: b}, drawn, 0, 0, false, true); const u = v => clamp(Math.round(v * 3), 0, 4) / 3; add("ownhangs", {bow: b, l: u(this.legs[0][0]), r: u(this.legs[1][0])}, body, 0, -RISE, false, true)
    const front = []; for (const i of [0, 1]) { const L = this.limbs[i], d = i ? 1 : -1, to = Math.round(L.a) < -8 ? front : null, put = (...a) => { if (to) { add(...a); to.push(out.pop()) } else add(...a) }
      if (!L.loose) { const o = {elbow: [49, -52], wrist: [48, -37]}; add("ownslack", o, o => sleeved({kind: "hangs", b: 1, ...o}), 0, U + dy, d < 0, true); add("ownslackhand", o, o => arm({...o, what: "hang", way: [-1, 15]}), 0, U + dy, d < 0, true); continue }
      const a = q(L.a / 8, 1) * 8, e = q(L.b / 8, 1) * 8, [ex, ey] = along(L.a, 30), h = q(clamp(e + (L.vb > 6 ? -16 : L.vb < -6 ? 16 : 0), -170, 190) / 16, 1) * 16, [wx, wy] = along(L.b, 28), X = d * S[0] + sh, Y = S[1] + U + dy
      put("ownpaw", h, paw, X + d * (ex + wx), Y + ey + wy, d < 0); put("ownupper", a, upper, X, Y, d < 0); put("ownfore", e, fore, X + d * ex, Y + ey, d < 0) }
    add("ownyoke", {breath: 1, bare: true, hunch: b}, yoke, sh, U + dy); out.push(...front); const t = v => q(v / 4, 1) * 4, low = 7
    for (const i of [0, 1]) add("ownside", {tip: (i ? 10 : -14) + t(this.tipped[i][0]), lid: this.lids[i], ear, jaw: q(this.jaws[i], 6), low: i ? .24 : .1}, side, (i ? 16 : -16) + sh, U - 81 + low + C + (this.lift && !i ? this.lift : 0), !!i)
    add("ownmid", {tip: 0, lid: this.lid, look: 0, jaw: 0}, middle, sh, U - 72 + low + C); return out
  }
  // Lays him there. A piece that bends is cut into rows, and each row goes as far aside as that height of him does
  lay(stage, X, Y) {
    for (const [k, make, x, y, flip, bends] of this.pieces()) {
      const p = stage.part(k, make); if (!bends) { stage.sprite(p, X + x, Y + y, {flip}); continue }
      const x0 = X + x - (flip ? p.w - p.ox : p.ox), y0 = Y + y - p.oy, b = [-1, flip ? -1 : 1, 1, 0]; let from = 0, was = null; for (let r = 0; r <= p.h; r++) { const o = r < p.h ? Math.round(this.off(y - p.oy + r - Math.round(this.y))) : null; if (o === was) continue; if (was !== null) stage.push(x0 + was, y0 + from, x0 + was + p.w, y0 + r, flip ? p.u + p.w : p.u, p.v + from, flip ? p.u : p.u + p.w, p.v + r, b); from = r; was = o }
    }
  }
}
