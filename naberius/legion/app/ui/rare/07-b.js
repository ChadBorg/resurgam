// He on strings. Nothing carries him and nothing holds him at the collar: his heads hang by their ears, his hands by the wrists, his legs by the knees, and each of them goes where somebody else wants it.
// Studied from film of a marionette in a long robe: the wrist goes up first and the hand follows, the soles touch the floor without weight, and thrown about, the middle of the body comes first and the arms last.
import {MAT as M, Sheet} from "../paint.js"
import {figure, leg, sleeved} from "../stand.js"
import {middle, side, arm} from "../naberius.js"
import {yoke} from "../body.js"
import {lerp} from "../play.js"
import {Limp, paw} from "./01-a.js"
import {FORE, UPPER, lifts} from "./06-a.js"
const RISE = 9, U = -24 - RISE, R = Math.PI / 180, q = (v, n) => Math.round(v * n) / n, along = (a, k) => [Math.sin(a * R) * k, Math.cos(a * R) * k], S = [41, -75.6]
// A leg that's thrown: a: where the thigh points, 0 down, 90 straight out to the side, b: the same for the shin. The foot is the last thing, and hangs
export const joints = (hx, d, a, b) => { const K = [hx + d * (3 + Math.sin(a * R) * 24), -60 + Math.cos(a * R) * 23 + 7 * Math.sin(Math.max(0, a) * R)], A = [K[0] + d * Math.sin(b * R) * 21, K[1] + Math.cos(b * R) * 20]; return [K, A] }
const OUT = 34          // from here on it comes out between the skirts of his coat and lies over them
function kick(t, hx, d, [a, b], light, dark) {
  const [K, A] = joints(hx, d, a, b), far = a >= OUT, H = [hx, -61 + 8 * Math.sin(a * R)], bone = (P, Q, w, planes) => { const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]), g = Math.atan2(-(Q[0] - P[0]), Q[1] - P[1]) / R; t.turn(P[0], P[1], g); planes(P[0], P[1], l, w); t.straight() }, lit = Math.cos((a > 90 ? 90 : a) * R)
  const c = b * .62, u = [d * Math.sin(c * R), Math.cos(c * R)], v = [u[1], -u[0]], F = [A[0] + u[0] * 14, A[1] + u[1] * 14]
  t.group(() => {
    t.line([[A[0] - u[0] * 3, A[1] - u[1] * 3], [(A[0] + F[0]) / 2, (A[1] + F[1]) / 2], F], [4.6, 3.6, 4.4], M.claw, {lift: dark - .4, tone: (x, y) => ((d > 0 && b > 50 ? x : y) % 3 === 0 ? -1.4 : 0)})
    for (const [o, l, w] of [[-6.6, 6, 2.4], [-2.6, 10, 2.8], [2, 9.4, 2.8], [5.6, 5, 2.2]]) { const e = [F[0] + v[0] * o + u[0] * l, F[1] + v[1] * o + u[1] * l], m = [F[0] + v[0] * o * .7 + u[0] * l * .46, F[1] + v[1] * o * .7 + u[1] * l * .46]; t.line([F, m, e], [3.2, w + .3, w], M.claw, {lift: dark}); t.line([e, [e[0] + u[0] * 4, e[1] + u[1] * 4]], [w * .85, .9], M.nose, {lift: 1.8 + dark}) }
  }, M.rim, -1.2 + dark)
  if (!far) { leg(t, [[hx, -62, 9.6], [(hx + K[0]) / 2, (K[1] - 62) / 2 - .6, 9.6], [K[0], K[1], 8.6], [(K[0] + A[0]) / 2, (K[1] + A[1]) / 2, 7], [A[0], A[1], 6.4]], light, dark); return }
  // thigh and shin are as thick whichever way they point, and lit from above whichever way they point
  const top = d > 0 ? 1 : -1; t.group(() => {
    bone(K, A, 7, (x, y, l, w) => { t.poly([[x - w * 1.1, y - 3], [x + w * 1.1, y - 3], [x + w * .92, y + l * .6], [x + w * .84, y + l], [x + w * .6, y + l + 4], [x + w * .36, y + l + .6], [x + w * .1, y + l + 4.6], [x - w * .2, y + l + .6], [x - w * .5, y + l + 3.6], [x - w * .84, y + l], [x - w * .92, y + l * .6]], M.pelt, {flat: true}); t.poly([[x + top * w * .3, y], [x + top * w * 1.05, y - 2], [x + top * w * .8, y + l], [x + top * w * .3, y + l]], M.pelt, {flat: true, lift: b > 40 ? 1.7 : -1.2}); t.poly([[x - top * w * .5, y + 4], [x - top * w * 1.02, y], [x - top * w * .8, y + l], [x - top * w * .5, y + l]], M.pelt, {flat: true, lift: b > 40 ? -1.4 : .6})
      t.poly([[x - w * 1.02, y + 8], [x, y + 9.6], [x + w * 1.02, y + 7.6], [x + w, y + 10.4], [x, y + 12.4], [x - w, y + 10.8]], M.gold, {flat: true, lift: -.6}) })
    bone(H, K, 9.4, (x, y, l, w) => { t.poly([[x - w, y - 2], [x + w, y - 2], [x + w * 1.04, y + l * .5], [x + w * .92, y + l + 3], [x - w * .92, y + l + 3], [x - w * 1.04, y + l * .5]], M.pelt, {flat: true}); t.poly([[x + top * w * .16, y + 3], [x + top * w * .94, y + 2], [x + top * w * .9, y + l], [x + top * w * .1, y + l - 3]], M.pelt, {flat: true, lift: 1.9 - .8 * lit}); t.poly([[x - top * w * .5, y], [x - top * w, y], [x - top * w * .92, y + l + 2], [x - top * w * .5, y + l]], M.pelt, {flat: true, lift: -1.5}); t.poly([[x - w * .62, y + l - 4], [x + w * .5, y + l - 5], [x + w * .7, y + l], [x, y + l + 4.4], [x - w * .7, y + l]], M.pelt, {flat: true, lift: light}); t.dot(x + top * w * .3, y + l - 3, M.pelt, light + 1.6, 2, 1) })
  }, M.dark, 0)
}
// Upper arm and forearm are one sleeve, as long as ever, whichever way they're thrown: from the shoulder where the angles say
const whole = ([a, e]) => {
  const E = along(a, UPPER).map((v, i) => v + S[i]), W = along(e, FORE).map((v, i) => v + E[i]), s = lifts({elbow: E, wrist: W, S, tuck: a > 60 ? [33, -64] : [35, -58]}), p = (k, w) => { const [x, y] = along(e, k); return [W[0] + x + Math.cos(e * R) * w, W[1] + y - Math.sin(e * R) * w] }
  s.group(() => { s.poly([p(-6, -7.4), p(.4, -7.8), p(.4, 7.8), p(-6, 7.4)], M.coat, {flat: true, lift: 1}); s.line([p(0, -7.4), p(0, 7.4)], 2, M.gold); s.line([p(-5.4, -7), p(-5.4, 7)], 1, M.gold, {lift: -.6}); for (const w of [-4, 0, 4]) { const [x, y] = p(-2.6, w); s.dot(x - 1, y - 1, M.gold, .8, 2, 2) } }); return s
}
const NONE = () => {}, body = ({bow, l, r, hem, tails}) => figure({breath: 0, bend: bow, hem, tails, legs: t => { (l ? kick : NONE)(t, -8, -1, l, 1.5, 0); (r ? kick : NONE)(t, 8, 1, r, 2.6, 0) }})
// at the hip there's no edge: black goes on into black
const thrown = ({d, w}) => { const s = new Sheet(160, 150, 80, 112), D = s.data; kick(s, d * 8, d, w, d > 0 ? 2.2 : 1.5, 0); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (D[i] === M.dark && D[i + 3] && d * (x - 80) < 11 && y - 112 < -38) D.fill(0, i, i + 4) } return s }
export class Puppet extends Limp {
  constructor() { super(); this.kicks = [[0, 0], [0, 0]]; this.shins = [0, 1].map(() => ({a: 0, b: 0, va: 0, vb: 0})); this.high = [0, 0, 0]; this.pricked = [0, 0, 0] }
  step() {
    super.step(); for (const i of [0, 1]) { const s = this.shins[i], [a, b] = this.kicks[i], d = i ? 1 : -1, pull = -d * this.v[2] * 3; s.va += (a - s.a) * .34 - s.va * .42; s.a += s.va; s.vb += (b + pull + (s.a - a) * .3 - s.b) * .24 - s.vb * .32; s.b += s.vb }
    for (const i of [0, 1, 2]) this.high[i] += (this.pricked[i] - this.high[i]) * .4
  }
  // Where the threads are tied: both wrists, both knees, and the tips of his ears
  ties() {
    const y = Math.round(this.y), sh = Math.round(this.x[0]), dy = Math.round(12 * q(this.bowed, 4)), out = {}, at = (i, L) => { const d = i ? 1 : -1; if (!L.loose) return [d * 48 + this.off(-40), U + dy - 37 + y]; const [ex, ey] = along(L.a, UPPER), [wx, wy] = along(L.b, FORE); return [d * S[0] + sh + d * (ex + wx), S[1] + U + dy + ey + wy + y] }
    out.handL = at(0, this.limbs[0]); out.handR = at(1, this.limbs[1]); for (const [i, n] of [[0, "kneeL"], [1, "kneeR"]]) { const d = i ? 1 : -1, [K] = joints(d * 8, d, this.shins[i].a, this.shins[i].b); out[n] = [K[0] + this.off(K[1]), K[1] - RISE + y] }
    const C = Math.round(9 * q(this.bowed, 4)), h = i => Math.round(3 * this.high[i]); out.earL = [-10 + sh, U - 120 + C + y - h(0)]; out.earR = [10 + sh, U - 120 + C + y - h(1)]; out.midL = [-15 + sh, U - 130 + C + y - h(2)]; out.midR = [15 + sh, U - 130 + C + y - h(2)]; return out
  }
  pieces() {
    const out = [], b = q(this.bowed, 4), y = Math.round(this.y), dy = Math.round(12 * b), C = Math.round(9 * b), sh = Math.round(this.x[0]), add = (k, o, make, x, Y, flip, bends) => out.push([k + JSON.stringify(o), () => make(o), x, Y + y, flip, bends]), z = v => q(v / 10, 1) * 10
    const s = this.shins, tails = q(Math.max(0, Math.min(1, this.vy * .16)), 3), hem = Math.max(-4, Math.min(4, Math.round(this.v[2] * -1.2))); const w = s.map(v => [z(v.a), z(v.b)]), far = w.map(v => v[0] >= OUT); add("own7body", {bow: b, l: far[0] ? null : w[0], r: far[1] ? null : w[1], hem, tails}, body, 0, -RISE, false, true); for (const i of [0, 1]) if (far[i]) add("own7leg", {d: i ? 1 : -1, w: w[i]}, thrown, 0, -RISE, false, true)
    const front = []; for (const i of [0, 1]) { const L = this.limbs[i], d = i ? 1 : -1, over = L.a > 128 || L.a < -8, put = (...a) => { add(...a); if (over) front.push(out.pop()) }
      if (!L.loose) { const o = {elbow: [49, -52], wrist: [48, -37]}; add("ownslack", o, o => sleeved({kind: "hangs", b: 1, ...o}), 0, U + dy, d < 0, true); add("ownslackhand", o, o => arm({...o, what: "hang", way: [-1, 15]}), 0, U + dy, d < 0, true); continue }
      const a = z(L.a), e = z(L.b), [ex, ey] = along(a, UPPER), h = q(Math.max(-60, Math.min(80, lerp(e, 0, .8) + L.vb * -2.4)) / 16, 1) * 16, [wx, wy] = along(e, FORE), X = d * S[0] + sh, Y = S[1] + U + dy          // the wrist is what's pulled: the hand hangs from it, whatever the arm does
      put("ownpaw", h, paw, X + d * (ex + wx), Y + ey + wy, d < 0); put("own7sleeve", [a, e], whole, sh, U + dy, d < 0) }
    add("ownyoke", {breath: 1, bare: true, hunch: b}, yoke, sh, U + dy); out.push(...front); const t = v => q(v / 4, 1) * 4, h = i => Math.round(3 * this.high[i])
    for (const i of [0, 1]) add("ownside", {tip: (i ? 4 : -6) + t(this.tipped[i][0]), lid: this.lids[i], ear: 0, jaw: q(this.jaws[i], 6), low: i ? .24 : .1}, side, (i ? 20 : -20) + sh, U - 92 + C - h(i), !!i)
    add("ownmid", {tip: 0, lid: this.lid, look: this.looks || 0, jaw: 0}, middle, sh, U - 84 + C - h(2)); return out
  }
}
