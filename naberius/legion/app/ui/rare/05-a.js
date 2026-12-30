// Naberius on the ice. The same body as on his feet, bent forward from the hip, on one leg. After the skating minister (Raeburn): the leg he stands on is nearly straight and leans the way he goes,
// the other one is far behind him, the coat flies, and nothing about him shows that it takes any trouble. He goes to the left; 0,0 is where his blade touches the ice.
import {MAT as M, Sheet, smooth} from "../paint.js"
import {side, middle, arm} from "../naberius.js"
import {figure, leg} from "../stand.js"
import {yoke} from "../body.js"
import {into} from "../walker.js"
import {snowed} from "./05-b.js"
const mix = (a, b, k) => a + (b - a) * k
// One leg down to its claws. The foot is a blade: the toes together, and the long one in the middle runs on along the ice. aim: where the toes point, in degrees, 180 to the left
function skate(s, H, K, A, aim, dark) {
  const c = Math.cos(aim * Math.PI / 180), n = -Math.sin(aim * Math.PI / 180), p = (u, v) => [A[0] + c * u + n * v, A[1] + n * u - c * v], d = c < 0 ? -1 : 1
  s.group(() => { s.line([A, p(1, 9 * d * -1), p(3, 14 * -d)], [5, 3.8, 5], M.claw, {lift: dark - .4, tone: (a, b) => (b % 3 === 0 ? -1.4 : 0)}); for (const [a, b, w] of [[-8, 1, 2], [9, 0, 2.6], [15, .6, 3]]) { const q = p(3, 14 * -d); s.line([q, [q[0] + c * a * .5 + n * 1, q[1] + n * a * .5 - 1.4], [q[0] + c * a, q[1] + n * a + b]], [3.6, w + .6, w], M.claw, {lift: dark}) }
    const q = p(3, 14 * -d); s.line([[q[0] - c * 10, q[1] - n * 10 + 1.6], [q[0], q[1] + 2.6], [q[0] + c * 16, q[1] + n * 16 + 1.8], [q[0] + c * 21, q[1] + n * 21 - 1.6]], [1.4, 2, 1.8, 1], M.lace, {lift: 2 + dark}) }, M.rim, -1.2 + dark)
  // a leg is drawn as it stands; one that's in the air is turned about the hip
  const x = A[0] - H[0], y = A[1] - H[1], deg = Math.abs(x) < 24 ? 0 : Math.atan2(-x, y), C = Math.cos(deg), Z = Math.sin(deg), at = ([u, v]) => [H[0] + C * (u - H[0]) + Z * (v - H[1]), H[1] - Z * (u - H[0]) + C * (v - H[1])], k = at(K), e = at(A); if (deg) s.turn(H[0], H[1], deg * 180 / Math.PI)
  leg(s, [[...H, 10.4], [mix(H[0], k[0], .55), mix(H[1], k[1], .55), 10], [...k, 8.2], [mix(k[0], e[0], .5), mix(k[1], e[1], .5), 7], [...e, 6.6]], 2 + dark * .3, dark); s.straight(); return p(3, 14 * -d)
}
// lean: how far he bends forward, in points at the height of his shoulders. hip: how high it is. on: {knee, foot} he stands on, off: the free leg {knee, foot, aim}. tails: how far the coat flies, wave: 0 to 1 how it beats. back: his hands lie on his back
export function* skates({lean = 26, hip = [6, -60], on = {knee: [-6, -37], ankle: [-3, -18], aim: 180}, off = {knee: [37, -49], ankle: [66, -39], aim: 14}, tails = 1, wave = 0, hands = "back", tip = 0, near = 0, far = 0, lid = 1, look = 0, jaw = 0, size = 1, turn = 1.15, breath = 0, mid = 0, snow = 0} = {}) {
  const s = new Sheet(250, 230, 125, 205), U = -24, a = turn, S = Math.sin(a), at = (p, x, y, flip) => into(s, p, Math.round(x + hip[0] - lean * Math.min(1.35, Math.max(0, (-40 - y) / 66))), Math.round(y + hip[1] + 62), flip), W = Math.sin(wave * Math.PI * 2)
  // the coat from the belt down: the wind lays it on his thigh and carries it off behind him. near: the half on our side
  const fly = (d, long, near, high) => {
    const y = hip[1], x = hip[0], t = tails, w = near ? 17 : 13, tx = x + mix(17, long + 14, t), ty = y + mix(43, high + 5 * W, t), m = (k, up) => [mix(x + 9, tx, k), mix(y + up, ty, k) - (4 + 2 * W) * t * Math.sin(Math.PI * k)]
    s.group(() => { s.poly(smooth([[x - 12, y + 1.6], [x + 2, y + 1.6], [x + 14, y - 1], m(.35, -5), m(.72, -5), [tx, ty - w * .5], [tx + 3, ty + w * .1], [tx - 4, ty + 1], [tx - 2, ty + w * .6], [tx - 9, ty + w * .3], [tx - 11, ty + w * .85], m(.62, 14), m(.34, 17), [x + 4 - 3 * t, y + mix(26, 16, t)], [x - 9, y + mix(22, 9, t)], [x - 14, y + 3]], 3), M.coat, {puff: 7, lift: d})
      for (const [k0, k1, u0, u1] of [[.12, .8, 1, -2], [.05, .7, 8, 4]]) s.line(smooth([m(k0, u0), m((k0 + k1) / 2, (u0 + u1) / 2), m(k1, u1)], 5, false), 1.2, M.coat, {lift: d - 2}); s.line(smooth([[x - 13, y + mix(20, 6, t)], [x - 3, y + mix(25, 14, t)], m(.34, 15.6), m(.62, 12.6), [tx - 11, ty + w * .7]], 6, false), 1.6, M.gold, {lift: d + .8}) })
  }
  if (off) { fly(-1.4, 40, false, -31); skate(s, [hip[0] + 4, hip[1]], off.knee, off.ankle, off.aim, -1.4) }
  yield; skate(s, [hip[0] - 8, hip[1] - 1], on.knee, on.ankle, on.aim, 0); yield
  const body = figure({breath, turn: a, lean, stir: [0, 0, 0], legs: () => {}}), cut = -60; for (let y = 0, first = null; y < body.h; y++) { const r = y - body.oy; if (r > cut) { body.data.fill(0, y * body.w * 4, (y + 1) * body.w * 4); continue } if (r < -70) continue; if (first === null) { first = 0; while (first < body.w && !body.data[(y * body.w + first) * 4 + 3]) first++ } body.data.fill(0, y * body.w * 4, (y * body.w + Math.min(body.w, first + Math.round((r + 70) * 1.3))) * 4) } into(s, body, Math.round(hip[0]), Math.round(hip[1] + 62), false); yield; fly(.4, 52, true, -15); yield
  const neck = yoke({breath: 0, bare: true}), edge = Math.round(neck.ox + 1); for (let y = 0; y < neck.h; y++) neck.data.fill(0, (y * neck.w + edge) * 4, (y + 1) * neck.w * 4); at(neck, -7 * S, U)
  // his back, from the collar down to the belt
  { const c = u => hip[0] - lean * Math.min(1.35, u), y = v => hip[1] + v; s.group(() => { s.poly(smooth([[c(.98) + 2, y(-44)], [c(.98) + 13, y(-45)], [c(.8) + 16, y(-38)], [c(.45) + 14, y(-22)], [c(.12) + 13, y(-6)], [c(0) + 2, y(0)], [c(.5) + 4, y(-26)]], 3), M.coat, {puff: 8, lift: .2}); s.line(smooth([[c(.9) + 13, y(-41)], [c(.5) + 14, y(-24)], [c(.15) + 9, y(-11)]], 5, false), 1.2, M.coat, {lift: -1.8}) }) }
  yield; if (hands === "back") {
    const w = [hip[0] + 17, hip[1] - 7], sh = [hip[0] - lean * .84 + 10, hip[1] - 39], n = Math.hypot(w[0] - sh[0], w[1] - sh[1]) || 1, u = [(w[1] - sh[1]) / n, (sh[0] - w[0]) / n], h = Math.sqrt(Math.max(100, 33 * 33 - n * n / 4)), e = [mix(sh[0], w[0], .5) + u[0] * h, mix(sh[1], w[1], .5) + u[1] * h]
    s.group(() => { s.line([e, [mix(e[0], w[0], .5), mix(e[1], w[1], .5)], w], [9, 9.4, 9.4], M.coat, {lift: .4}) }); s.group(() => { s.line([[w[0] + 3, w[1] - 5], [w[0] + 1, w[1] + 5]], 4, M.coat, {lift: 1}); s.line([[w[0], w[1] - 5], [w[0] - 2, w[1] + 5]], 1.6, M.gold, {lift: 2}) }); s.group(() => { s.poly([[w[0] - 3, w[1] - 5], [w[0] - 11, w[1] - 4], [w[0] - 13, w[1] + 2], [w[0] - 5, w[1] + 5]], M.pelt, {puff: 3, lift: 2.2}); for (const y of [-3, 0, 3]) s.line([[w[0] - 10, w[1] + y], [w[0] - 15, w[1] + y + 1.4]], [2.6, 1], M.claw, {lift: 2.6}) })
    // his other hand has it by the wrist: it comes from behind him, over the top, and on one of its fingers is the ring
    for (const [i, long] of [[0, 6], [1, 7.6], [2, 6.4]]) s.group(() => { const x = w[0] - 10.6 + i * 3.1; s.line([[x - 1.4, w[1] - 7], [x, w[1] - 5], [x + .4, w[1] + long - 6]], [3, 3.2, 2.8], M.pelt, {lift: 3}); s.line([[x + .4, w[1] + long - 6], [x + .2, w[1] + long - 3]], [2.2, 1], M.claw, {lift: 3}) }, M.rim, -1.4); { const [x, y] = worn({hip}); s.dot(x - 1, y, M.eye, 1, 3, 1); s.dot(x, y - 1, M.eye, 2, 1, 1) }
    s.group(() => { s.line([sh, [mix(sh[0], e[0], .5), mix(sh[1], e[1], .5)], e], [18, 13, 10], M.coat, {lift: 1.6}); s.poly([[e[0] - 6, e[1] - 5], [e[0] + 3, e[1] - 4], [e[0] + 7, e[1] + 1], [e[0] + 1, e[1] + 5], [e[0] - 6, e[1] + 4]], M.coat, {puff: 4, lift: 1.4}); for (const k of [.45, .62, .8]) { const p = [mix(sh[0], e[0], k), mix(sh[1], e[1], k)]; s.line([[p[0] - 3, p[1] + 4], [p[0] + 1, p[1] - 1], [p[0] + 1, p[1] - 5]], 1.1, M.coat, {lift: -1} ) } })
  }
  yield; const H = 0; at(side({tip: Math.round(tip), look, jaw, lid: 0, ear: .35}), -17 - 11 * S, U - 91 + H, false); const old = side({tip: Math.round(4 + far), look: 0, lid, low: .24}); at(old, 17 - 13 * S, U - 93 + H, true); if (snow) at(snowed(old, 2, 3), 17 - 13 * S, U - 93 + H, true); at(middle({tip: near, lid: mid ? 0 : .5, down: 0, look: mid}), -6 * S, U - 84 + H, false); yield; return plug(s)
}
// Where the ring is: on the middle one of the fingers that hold his wrist
export const worn = ({hip}) => [Math.round(hip[0] + 9.6), Math.round(hip[1] - 9)]
export const skater = o => { const g = skates(o); for (let r; ;) if ((r = g.next()).done) return r.value }
// Small holes between arm and back are cloth in the shade, not a view through him
function plug(s, most = 12) {
  const {w, h} = s, D = new Uint32Array(s.data.buffer, s.data.byteOffset, w * h), seen = new Uint8Array(w * h), all = new Int32Array(w * h), to = j => { if (!seen[j] && !D[j]) { seen[j] = 1; all[n++] = j } }; let n = 0
  for (let i = 0; i < seen.length; i++) { if (seen[i] || D[i]) continue; n = 0; to(i); for (let k = 0; k < n; k++) { const j = all[k], x = j % w; if (x < w - 1) to(j + 1); if (x) to(j - 1); if (j + w < seen.length) to(j + w); if (j >= w) to(j - w) } if (n <= most) for (let k = 0; k < n; k++) s.put(all[k] % w, all[k] / w | 0, M.coat, 0, 0, -3) } return s
}
