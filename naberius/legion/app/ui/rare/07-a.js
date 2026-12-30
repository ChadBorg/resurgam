// What is behind the wall of the big screen: a loft, as over every stage, and those who work there. 384 x 216 points, the whole big screen.
// Studied from photographs of puppet players above their stage (five in the dark, only faces, forearms and crosses lit, all of them looking down) and of theatre lofts: beams, blocks, ropes in good order, one bare lamp.
import {MAT as M, Sheet, grain, smooth} from "../paint.js"
import {MATS, palette} from "../light.js"
export const LW = 384, LH = 216
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, mid = (p, q, k = .5, o = 0) => [mix(p[0], q[0], k), mix(p[1], q[1], k) + o]
// ---- the light up here: a lantern on its nail, and what comes up from the candles in the cave. Every sheet keeps how much of each it can get, so both may flicker and swing
export const LAMP = [150, 46, 46], FIRE = [192, 288, 66], MIGHT = [9, 15]
const FAR = [104, 210], INK = new Uint32Array(8 * 256), BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5); let inked = false
const inks = () => { if (inked) return; inked = true; const p = palette(); for (let i = 0; i < 8 * MATS; i++) INK[i] = (0xff000000 | p[i * 4 + 2] << 16 | p[i * 4 + 1] << 8 | p[i * 4]) >>> 0 }
// X, Y: where in the picture it will be. It may go a little way from there, the light stays as it was baked
export function bakes(s, X = 0, Y = 0) {
  inks(); const D = s.data; let x0 = s.w, x1 = -1, y0 = s.h, y1 = -1; for (let y = 0, j = 3; y < s.h; y++) for (let x = 0; x < s.w; x++, j += 4) if (D[j]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } if (x1 < 0) return {x: 0, y: 0, w: 0, h: 0}
  const w = x1 - x0 + 1, h = y1 - y0 + 1, n = w * h, ink = new Uint8Array(n), low = new Int16Array(n), gain = [new Uint8Array(n), new Uint8Array(n)], from = [LAMP, FIRE]
  for (let y = y0, i = 0; y <= y1; y++) for (let x = x0; x <= x1; x++, i++) { const j = (y * s.w + x) * 4; if (!D[j + 3]) continue; const own = (D[j + 3] - 128) / 16, nx = D[j + 1] / 127.5 - 1, ny = D[j + 2] / 127.5 - 1, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); ink[i] = D[j]; if (D[j] === M.eye || D[j] === M.flame) { low[i] = Math.round((4 + own) * 16); continue } low[i] = Math.round((own * .5 + .9 + .3 * nz) * 16)
    const fur = D[j] === M.bat || D[j] === M.batSkin || D[j] === M.batEar ? .5 : 1          // they keep their black, as below: only their edges, their claws and what they hold take the light
    for (let l = 0; l < 2; l++) { const a = from[l][0] - (x - s.ox + X), b = from[l][1] - (y - s.oy + Y), c = from[l][2], d = Math.sqrt(a * a + b * b + c * c); gain[l][i] = Math.min(255, Math.round(Math.max(0, (nx * a + ny * b + nz * c) / d * .86 + .06) / (1 + (d / FAR[l]) ** 2) * MIGHT[l] * fur * 16)) } }
  return {x: x0 - s.ox, y: y0 - s.oy, w, h, ink, low, gain}
}
const EYES = [0xff280b4a, 0xff28148c, 0xff3a20d8, 0xff4f2fff, 0xff8a7aff, 0xffe9e4ff].map(v => v >>> 0), FLAMES = ["7a1d08", "e0581a", "ffa033", "ffd772", "fff8dc"].map(h => (0xff000000 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0)
// Lays one of them into the picture. k: how much there is of the lantern and of the fires, in sixteenths; cut: nothing below this row; flip: mirrored
export function lays(out, p, dx, dy, k, {flip = false, cut = LH, dim = 0} = {}) {
  const {w, h, ink, low, gain: [a, b]} = p, X0 = Math.round(dx) + (flip ? -p.x - w : p.x), Y0 = Math.round(dy) + p.y, l = Math.max(0, -X0), r = Math.min(w, LW - X0), [k0, k1] = k
  for (let y = Math.max(0, -Y0), e = Math.min(h, cut - Y0); y < e; y++) { const row = (y + Y0 & 3) * 4; for (let x = l, o = (y + Y0) * LW + X0 + l; x < r; x++, o++) { const i = y * w + (flip ? w - 1 - x : x), m = ink[i]; if (!m) continue; if (m === M.eye) { out[o] = EYES[clamp(low[i] - dim >> 4, 0, 5)]; continue } if (m === M.flame) { out[o] = FLAMES[clamp(low[i] >> 4, 0, 4)]; continue } const v = (low[i] - dim + (a[i] * k0 + b[i] * k1 >> 4)) / 16 + BAY[row + (x + X0 & 3)] * .6; out[o] = INK[m * 8 + (v < 0 ? 0 : v > 7 ? 7 : v | 0)] } }
}
// ---- those who work here
// A head, 0,0 the middle of its chin. down: 0 it looks at us, 1 it looks down at its work. ears: how long they are, droop: they hang, nick: one has a piece out of it. lid: 0 open, 1 shut. grey: he's old
export function face(s, x, y, {z = 1, tip = 0, down = 0, look = 0, lid = 0, mouth = 0, brow = 0, ear = 0, long = 1, droop = 0, nick = 0, grey = 0, wide = 0, puff = 0} = {}) {
  s.turn(x, y, tip, z, 0, 0); const fy = 3.6 * down, at = ([a, b]) => [x + a, y + b]
  s.group(() => {
    for (const d of [-1, 1]) {
      const c = nick === d ? 4 : 0, e = p => p.map(([a, b]) => { const t = clamp((-b - 14) / 22), up = -14 + (b + 14) * long * (1 - .16 * down) + 2.4 * down, bent = droop * t * t; return at([d * (a + bent * 9 + ear * d * t * 3), up + bent * 20 + (t > .7 ? c : 0)]) })
      s.poly(e([[1.6, -14], [11.4, -13], [12.6, -22], [14, -36], [9.4, -32.4], [5, -25], [2.4, -19]]), M.bat, {flat: true, lift: .2, tilt: [d * .3, -.2]}); s.poly(e([[11.4, -13], [12.6, -22], [14, -36], [11.4, -25]]), M.bat, {flat: true, lift: 1.6, tilt: [d * .8, 0]})
      s.poly(e([[4.4, -17], [9.4, -16], [11.4, -30], [7, -24.6]]), M.batEar, {flat: true, lift: -2.6, tilt: [0, .2]}); s.poly(e([[7.4, -16.4], [9.4, -16], [11.4, -30], [9.2, -24]]), M.batEar, {flat: true, lift: -1, tilt: [0, .3]})
    }
    // fur at the jaws, in points
    for (const d of [-1, 1]) s.poly([[8, -9], [13.6, -8], [12, -5.4], [15, -2], [11.4, -2], [12.4, 2.4], [7, 0]].map(([a, b]) => at([d * a, b])), M.bat, {flat: true, lift: -.8, tilt: [d * .5, .3]})
    s.poly([[-8.4, -20], [8.4, -20], [12, -16], [12.4, -6], [9.4, -.6], [4, 1.4], [-4, 1.4], [-9.4, -.6], [-12.4, -6], [-12, -16]].map(at), M.bat, {puff: 5, lift: .3})
  }, grey ? M.lace : M.batRim, grey ? -1.6 : -.4)
  // the planes of the face: brow, bridge of the nose, cheeks
  s.poly([[-7, -18.6], [7, -18.6], [4, -14 + fy * .5], [-4, -14 + fy * .5]].map(at), M.bat, {flat: true, lift: 1.4, tilt: [0, -.5]})
  s.poly([[-1.8, -13 + fy], [1.8, -13 + fy], [3.6, -6.4 + fy * .8], [-3.6, -6.4 + fy * .8]].map(at), M.bat, {flat: true, lift: 1.8, tilt: [0, .4]})
  for (const d of [-1, 1]) {
    const e = x + look * 2 + d * 5.8, t = y - 13.6 + fy - wide * 1.2, b = y - 7.4 + fy; s.poly([[e - 3.2, t - 1], [e + 3.2, t - 1], [e + 3.2, b + 1], [e - 3.2, b + 1]], M.dark, {flat: true, lift: -1})
    if (lid < 1) { const T = t + (b - t) * lid, f = wide ? 1 : 0; s.poly([[e - d * 1.6, T + 1], [e + d * 2.4, T - .4], [e + d * 2.6, b - 1.6], [e + d * 1, b + .3], [e - d * 1.6, b], [e - d * 2.6, b - 1.8]], M.eye, {flat: true, lift: -2.6}); s.poly([[e - d * 1.2, T + 1.4], [e + d * 1.6, T + .6], [e + d * 1.6, b - 1], [e - d * 1.4, b - .8]], M.eye, {flat: true, lift: -.9 + f * .6}); const px = e + look * 1.4 - .5, py = f ? (T + b) / 2 - 1 : b - 3 + (down ? .6 : -.6); s.dot(px, py, M.dark, -3, 1, f ? 2 : 3); } else s.line([[e - 3, b - 1.6], [e + 3, b - 1.6]], 1.4, M.batArm, {lift: 1})
    if (lid < .6) s.dot(e + look * 1.4 - 1.5, b - 3.2 - (wide ? 1 : 0), M.eye, 1.4, 1, 1)
    if (lid > 0 && lid < 1) s.poly([[e - 3.2, t - 1.4], [e + 3.2, t - 1.4], [e + 3.2, t + (b - t) * lid], [e - 3.2, t + (b - t) * lid]], M.bat, {flat: true, lift: 2.4, tilt: [0, .3]})
    s.line([[x + d * 2, t + 1.4 + brow * 1.6], [x + d * 6, t - .8], [x + d * 10.4, t - .6 - brow * 1.8]], grey ? 2 : 2, grey ? M.lace : M.bat, {lift: grey ? -3 : 2.4})
  }
  const ny = y - 6 + fy * .8; if (mouth > .1) { s.poly([[-5, 0], [5, 0], [4, 1.6 + 6 * mouth], [-4, 1.6 + 6 * mouth]].map(([a, b]) => [x + a, ny + 1 + b]), M.throat, {flat: true, lift: -1}); s.poly([[-2.6, 3 + 3 * mouth], [2.6, 3 + 3 * mouth], [2, 1.6 + 6 * mouth], [-2, 1.6 + 6 * mouth]].map(([a, b]) => [x + a, ny + 1 + b]), M.throat, {flat: true, lift: 1}) }
  for (const d of [-1, 1]) { s.poly([[d * 2.4, 0], [d * 4.6, 0], [d * 3.4, 3.8]].map(([a, b]) => [x + a, ny + 1 + b]), M.white, {flat: true, lift: 1}); s.dot(x + d * 1.4 - .5, ny - 1.4, M.dark, 0, 1, 1) } if (puff) for (const d of [-1, 1]) s.poly(smooth([[d * 5, 0], [d * 9.4, -2], [d * 10, 2], [d * 6, 4]].map(([a, b]) => [x + a, ny + b]), 3), M.bat, {puff: 2, lift: 1.6})
  s.straight()
}
// An arm of a bat is its wing: from the shoulder to the elbow to the wrist, from there the long fingers go back along the forearm with the skin between them, and at the wrist there's a thumb with a claw, that's what it holds with. E, W: elbow and wrist, d: -1 the one on the left
export function wing(s, S, E, W, d, {z = 1, open = 0, holds = true} = {}) {
  const l = Math.hypot(E[0] - W[0], E[1] - W[1]) || 1, u = [(E[0] - W[0]) / l, (E[1] - W[1]) / l], tip = (k, o) => [E[0] + u[0] * k + d * o * .4, E[1] + u[1] * k + o], F = [tip(9 * z, 3 * z), tip(7 * z, 9 * z), tip(1 * z, 13 * z)].map(([x, y], i) => [x + d * open * (10 - i * 4), y - open * (14 - 9 * i)])
  s.group(() => {
    s.poly([S, E, F[0], mid(F[0], F[1], .5, -1), F[1], mid(F[1], F[2], .5, -2), F[2], mid(F[2], W, .5, 1), W, mid(W, S, .5, 4)], M.batSkin, {puff: 4, tilt: [d * .2, .3], lift: -.2}); for (const f of F) s.line([W, mid(W, f, .5, 1), f], [1.6, 1.2, .9], M.batArm, {lift: .4}); s.line([S, mid(S, E, .5, -1), E], [5.4 * z, 4.6 * z, 3.6 * z], M.batArm, {lift: .4}); s.line([E, W], [3.6 * z, 3.2 * z], M.batArm, {lift: 1.4})
    s.poly(smooth([[W[0] - 2.6 * z, W[1] - 2 * z], [W[0] + 2.6 * z, W[1] - 2 * z], [W[0] + 2.4 * z, W[1] + 2.2 * z], [W[0] - 2.4 * z, W[1] + 2.2 * z]], 3), M.batArm, {puff: 2, lift: 1.4})
  }, M.batRim, -.4)
  if (holds) s.line([W, [W[0] - d * 3.4 * z, W[1] - 2.6 * z], [W[0] - d * 5.4 * z, W[1] + 1.4 * z]], [2.4, 2, 1], M.claw, {lift: .4}); else s.line([W, [W[0] - d * 2 * z, W[1] - 4 * z], [W[0] - d * 1 * z, W[1] - 7 * z]], [2.2, 1.8, 1], M.claw, {lift: .4})
}
// What one sees of the body behind the rail: shoulders, and a collar of fur
export function trunk(s, {z = 1, hunch = 0} = {}) {
  s.group(() => { s.poly([[-6, -22 + hunch * 6], [-13, -16 + hunch * 5], [-16, -4], [-15, 12], [15, 12], [16, -4], [13, -16 + hunch * 5], [6, -22 + hunch * 6]].map(([a, b]) => [a * z, b * z]), M.bat, {puff: 6}); for (const [a, b] of [[-8, -8], [-3, -5], [3, -5], [8, -8], [-5, 0], [1, 1], [6, -1]]) s.line([[a * z, b * z], [a * 1.1 * z, (b + 5) * z]], [2.6, .8], M.bat, {lift: 1.6}) }, M.batRim, -.8)
}
// One who stands, seen as far as the rail lets us: longer, and narrow at the hips
export function stands(s, z = 1) { s.group(() => { s.poly([[-6, -20], [-12, -15], [-15, -4], [-14, 12], [-9, 27], [-10, 44], [10, 44], [9, 27], [14, 12], [15, -4], [12, -15], [6, -20]].map(([a, b]) => [a * z, b * z]), M.bat, {puff: 6}); for (const [a, b] of [[-8, -6], [-3, -3], [3, -3], [8, -6], [-5, 3], [1, 4], [6, 2], [-3, 11], [4, 12]]) s.line([[a * z, b * z], [a * 1.05 * z, (b + 5) * z]], [2.6, .8], M.bat, {lift: 1.6}) }, M.batRim, -.8) }
// The cross they hold: a long bar, a short one across it near its end, a shorter one near the other. Two pieces of wood tied together, not a carpenter's work. a: how it's turned, in degrees; near: how much one sees of the bars that point to us
export const PINS = [[-17, 0], [17, 0], [9, 6], [9, -5], [-9, 4]]
const turned = ([x, y], a) => { const r = a * Math.PI / 180; return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)] }
export const pin = (i, a, x = 0, y = 0) => { const [u, v] = turned(PINS[i], a); return [x + u, y + v] }
export function cross({a = 0} = {}) {
  const s = new Sheet(52, 52, 26, 26), p = (x, y) => turned([x, y], a)
  s.group(() => { s.line([p(8, -7), p(10, 8)], [2.8, 3.4], M.wood, {lift: .4}); s.line([p(-10, -4), p(-8.4, 5.4)], [2.4, 3], M.wood, {lift: .2}) }, M.dark, 1); s.group(() => s.line([p(-19, -.6), p(0, 0), p(19, .4)], [3, 3.6, 3.2], M.wood, {lift: 1.4}), M.dark, 1)
  s.line([p(-18, -1.6), p(18, -.8)], .8, M.wood, {lift: 3}); for (const [x, y] of [[8.8, -1], [-9.2, -1]]) { s.line([p(x - 1.6, -2), p(x + 1.6, 2)], 1.2, M.lace, {lift: -2}); s.line([p(x + 1.6, -2), p(x - 1.6, 2)], 1.2, M.lace, {lift: -1.4}) } return s
}
// ---- the loft
export const RAIL = 122, ROWS = [[88, .95], [140, 1.04], [192, 1.12], [244, .98], [296, .8]]          // where the five stand who hold him, and how large each is
const rope = (s, p, w = 1.6, lift = 0) => { s.line(p, w, M.wood, {lift: -.4 + lift, tone: (x, y) => ((x + y) % 3 === 0 ? -1.4 : 0)}) }
// A wooden block with a wheel in it, as they hang under every loft: thick, thin, thick
function block(s, x, y, z = 1) { s.group(() => { s.poly(smooth([[x - 3.4 * z, y - 5 * z], [x + 3.4 * z, y - 5 * z], [x + 4.4 * z, y], [x + 3 * z, y + 5.4 * z], [x - 3 * z, y + 5.4 * z], [x - 4.4 * z, y]], 3), M.wood, {puff: 3}) }, M.dark, 1); s.line([[x - 2.6 * z, y + .4], [x + 2.6 * z, y + .4]], 2 * z, M.iron, {lift: -1}); s.dot(x - .5, y, M.iron, 2, 1, 1) }
// A coil of rope hung over a pin
function coil(s, x, y, l) { s.group(() => { for (const [d, w] of [[-2.6, 2], [0, 2], [2.6, 2]]) s.line(smooth([[x + d * .5, y], [x + d * 1.5, y + l * .4], [x + d * 1.2, y + l * .85], [x, y + l + 1 - Math.abs(d) * .4]], 4, false), w, M.wood, {lift: .8 + (d < 0 ? 1.2 : 0), tone: (a, b) => (b % 3 === 0 ? -1.6 : 0)}); s.line([[x - 4, y + l * .34], [x + 4, y + l * .4]], 2.2, M.wood, {lift: 1.6}) }, M.dark, 0); s.line([[x, y - 6], [x, y + 3]], [1.6, 2.4], M.wood, {lift: 1}) }
// Everything that never moves: the beams, the blocks under them, rope beside rope, painted skies that are hanging there from other evenings, and behind, on a second bridge, a dark row of those who have nothing to do just now, see idle()
export function* loft() {
  const s = new Sheet(LW, LH, 0, 0), beam = (y, h, l, x0 = 0, x1 = LW) => { s.poly([[x0, y], [x1, y], [x1, y + h], [x0, y + h]], M.wood, {flat: true, lift: l, tilt: [0, .2], tone: (x, v) => (grain(x >> 4, v) < .3 ? -.8 : 0) + (v - y < 1.5 ? 1.2 : 0)}); s.line([[x0, y + h - .5], [x1, y + h - .5]], 1, M.wood, {lift: l + 2.2}); s.line([[x0, y + h * .5], [x1, y + h * .5 + 1]], .8, M.wood, {lift: l - 1.6}) }
  // the skies: one behind the other, each on five ropes from one bar. The farthest is almost black
  for (const [y, x0, x1, h, l, seed] of [[30, 60, 330, 30, -2.6, 3], [44, 16, 128, 34, -1.8, 8], [40, 262, 372, 40, -1.6, 5]]) {
    const top = x => y + 6 + 10 * (.5 + .5 * Math.sin(x * .034 + seed)) + 5 * Math.sin(x * .09 + seed * 2); const edge = []; for (let x = x0; x <= x1; x += 6) edge.push([x, y + h - 8 + 6 * Math.sin(x * .05 + seed)]); s.poly([[x0, y], [x1, y], ...edge.reverse()], M.mist, {flat: true, lift: l}); const hill = []; for (let x = x0; x <= x1; x += 4) hill.push([x, top(x)]); s.poly([...hill, ...edge], M.mist, {flat: true, lift: l - 1.4}); 
    // painted hills, one range behind the other, each with a light edge along its ridge, and the seams where one length of canvas is sewn to the next
    const far = x => top(x) + 9 + 4 * Math.sin(x * .07 + seed * 3) + 2 * Math.sin(x * .19 + seed), low = x => y + h - 8 + 6 * Math.sin(x * .05 + seed); s.line(hill, 1, M.mist, {lift: l + 3}); const near = []; for (let x = x0; x <= x1; x += 3) near.push([x, Math.min(low(x) - 1, far(x))]); s.poly([...near, ...edge], M.mist, {flat: true, lift: l - 2.6}); s.line(near, 1, M.mist, {lift: l + 2}); for (let x = x0 + 21; x < x1 - 8; x += 22) for (let v = y + 2; v < low(x) - 1; v += 1) if (grain(x, v) < .72) s.dot(x, v, M.mist, l + (v < top(x) ? -1.2 : -3.2), 1, 1); for (let i = 0; i < 5; i++) { const x = x0 + 6 + (x1 - x0 - 12) * i / 4; rope(s, [[x, 0], [x, y]], 1, -1.4) } s.line([[x0 - 3, y], [x1 + 3, y]], 2, M.wood, {lift: l}); yield
  }
  beam(0, 7, -1.4); beam(16, 5, -2.2); for (const [x, z] of [[24, 1], [40, 1.1], [98, .9], [206, 1], [262, .9], [352, 1]]) { rope(s, [[x, 6], [x, 11]], 1.6); block(s, x, 15, z) } yield
  // the bridge at the back, for those who have nothing to do just now
  beam(92, 7, -3, 44, 344); for (const x of [58, 330]) s.poly([[x - 4, 96], [x + 4, 96], [x + 4, 124], [x - 4, 124]], M.wood, {flat: true, lift: -3})
  // the pins on the left, and what hangs over them
  beam(104, 4, -.4, 0, 62); for (const [x, l] of [[8, 17], [18, 14], [52, 16]]) coil(s, x, 103, l); return s
}
// One of the dark row, i of twelve, as far away and as badly lit as he is. up: he's awake and has pricked his ears
export const IDLE = 12
export function idle(i, up) {
  const x = 66 + i * 21 + 4 * grain(i, 3), z = .48 + .17 * grain(i, 7), y = 89 + 5 * grain(i, 5), s = new Sheet(60, 60, 30, 48), D = s.data; face(s, 0, 0, {z, tip: up ? 10 * grain(i, 9) - 5 : i % 4 === 1 ? 16 : i % 5 === 2 ? -13 : 10 * grain(i, 9) - 5, down: up ? 0 : .8, lid: up ? .1 : i % 4 === 1 ? 1 : .5, long: .8 + .4 * grain(i, 2), droop: i % 5 === 3 ? .6 : 0, look: grain(i, 4) - .5})
  for (let j = 0; j < D.length; j += 4) if (D[j + 3]) { const m = D[j]; if (m === M.eye) D[j + 3] = Math.max(1, D[j + 3] - 30); else { D[j + 1] = D[j + 2] = 128; D[j + 3] = Math.max(1, D[j + 3] - (m === M.white ? 84 : m === M.batRim ? 52 : m === M.batEar ? 60 : 50)) } } return {s, x, y}
}
// The rail they lean on: as thick as one of them, old, worn in five places
export function rail() { const s = new Sheet(LW, 40, 0, 4); s.group(() => { s.poly([[-4, 0], [LW + 4, 0], [LW + 4, 15], [-4, 15]], M.wood, {flat: true, lift: -.4, tilt: [0, .35], tone: (x, y) => (grain(x >> 5, y >> 1) < .26 ? -1 : 0) + (y < 2 ? 1.6 : y > 12 ? .8 : 0) - (ROWS.some(([a]) => Math.abs(x - a) < 9) && y < 3 ? 1.2 : 0)}) }, M.dark, 0); for (const y of [5, 9.4]) for (let x = 0; x < LW; x += 48) s.line([[x + 4, y], [x + 22, y + .8], [x + 42 + 8 * grain(x, y), y - .2]], .8, M.wood, {lift: -2.6}); for (const x of [66, 166, 270, 318]) { s.dot(x, 6, M.iron, 1, 2, 2); s.dot(x, 8, M.dark, -1, 2, 1) } return s }
// The lantern, as they stood in stables: black tin, a wide ring, a pleated hood through which the heat gets out, and panes of horn, brown with soot at the top. The light is inside, so all that's tin stands dark before it. 0,0 is the nail its ring hangs on
export function lantern(n = 0) {
  const s = new Sheet(44, 58, 22, 4), h = [8, 9, 7.4, 8.6][n & 3], t = [0, .8, 0, -.8][n & 3], T = M.iron, foot = 31
  // the panes: brightest around the flame, brown away from it
  for (let y = 17; y < 33; y++) for (let x = -9; x < 9; x++) { const d = Math.hypot((x + .5 - t * .4) * .8, (y - 26) * .8), v = -1.7 - d * .24 - (y < 20 ? .7 : 0); s.dot(x, y, M.flame, Math.max(-4, v + ((x + y & 1) ? .22 : -.22)), 1, 1) }
  s.line([[0, foot + 1], [0, foot - 3]], 3, M.flame, {lift: -1.6}); s.poly(smooth([[-2.6, foot - 3], [-2.7, foot - 6], [t * .6, foot - 4 - h], [2.7, foot - 6], [2.6, foot - 3]], 3), M.flame, {flat: true, lift: -1.4}); s.poly(smooth([[-1.4, foot - 3], [-1.5, foot - 5], [t * .4, foot - 2 - h * .7], [1.5, foot - 5], [1.4, foot - 3]], 3), M.flame, {flat: true, lift: 0})
  for (const x of [-4.4, 4.4]) s.line([[x, 16], [x, foot + 2]], 1, T, {lift: -1.6}); for (const d of [-1, 1]) s.line([[d * 4.4, 23], [d * 9, 23.4]], .9, T, {lift: -1.8})
  s.group(() => {
    const R = []; for (let a = -200; a <= 20; a += 20) R.push([4.6 * Math.cos(a * Math.PI / 180), 3.8 + 4.4 * Math.sin(a * Math.PI / 180)]); s.line(R, 1.3, T, {lift: 1.4})
    s.poly([[-2.6, 7], [2.6, 7], [3.6, 10], [-3.6, 10]], T, {flat: true, lift: .4}); s.poly([[-3.6, 9.6], [3.6, 9.6], [10, 14.8], [8, 14], [6, 15.8], [3, 14], [0, 16], [-3, 14], [-6, 15.8], [-8, 14], [-10, 14.8]], T, {flat: true, lift: 0}); for (const x of [-6, 0, 6]) s.line([[x * .5, 10], [x, 15]], 1, T, {lift: 1.8}); s.poly([[-9.6, 15.8], [9.6, 15.8], [9.6, 17.4], [-9.6, 17.4]], T, {flat: true, lift: .8}); s.poly([[-9.6, foot + 1], [9.6, foot + 1], [10.6, foot + 4], [-10.6, foot + 4]], T, {flat: true, lift: .6})
    for (const x of [-9.2, 9.2]) s.line([[x, 16], [x, foot + 2]], 1.6, T, {lift: -.6})
  }, M.dark, 0); return s
}
// What leans over the rail of each of them: the fur of his breast
export function breast(s, z = 1) { s.group(() => s.poly([[-10, -8], [10, -8], [12, 4], [9.4, 9], [6.6, 7.4], [4.6, 13], [1.4, 9.4], [-1.6, 14], [-4.4, 9], [-7.4, 12], [-9.4, 7], [-12, 4]].map(([a, b]) => [a * z, b * z]), M.bat, {puff: 5, lift: -.2}), M.batRim, -1); for (const [a, b] of [[-6, 1], [-1, 3], [4, 1], [-3, -2], [7, -1]]) s.line([[a * z, b * z], [a * 1.06 * z, (b + 4.6) * z]], [2.2, .8], M.bat, {lift: 1.8}) }
// The bellows for his breath: two boards, joined at the nozzle, leather in folds between them, and a long lever over a post. k: 0 it's shut, 1 it's full. 0,0: the middle of the lower board
export function bellows(k = 0) {
  const s = new Sheet(110, 110, 60, 90), a = (4 + 26 * k) * Math.PI / 180, tip = [-30, -2], up = (l, o = 0) => [tip[0] + Math.cos(a) * l + Math.sin(a) * o, tip[1] - Math.sin(a) * l - Math.cos(a) * o]
  s.group(() => { const F = [[tip[0] + 6, -1]]; for (let i = 1; i <= 5; i++) { const x = 6 + i * 8.6; F.push([tip[0] + x - 3, -1], [tip[0] + x, -1]) } const back = [up(50), up(46), up(38), up(29), up(20), up(10)], L = [[tip[0] + 6, -1], [tip[0] + 50, -1], [tip[0] + 53 + 3 * k, (up(50)[1] - 1) / 2], ...back]; void F; s.poly(L, M.tome, {puff: 5, lift: .6}); for (let i = 1; i < 5; i++) { const x = 6 + i * 9; s.line([[tip[0] + x, -1], [tip[0] + x + 2.4 * k, (up(x)[1]) / 2], up(x)], 1.4, M.tome, {lift: -2.4}); s.line([[tip[0] + x + 1.6, -1], [tip[0] + x + 1.6 + 2.4 * k, (up(x)[1]) / 2], up(x + 1.6)], 1, M.tome, {lift: 2.4}) } }, M.dark, 0)
  s.group(() => { s.poly([[tip[0], -2], [tip[0] + 52, -2.6], [tip[0] + 52, 2], [tip[0], 1.4]], M.wood, {puff: 2, lift: .6}); s.poly([up(0, -1.4), up(52, -2), up(52, 2.4), up(0, 1.6)], M.wood, {puff: 2, lift: 1}); s.line([[tip[0] - 9, 0], [tip[0], -.6]], [2.6, 4.4], M.iron, {lift: -1}) }, M.dark, 1); for (const l of [8, 24, 40]) { const [x, y] = up(l, 1); s.dot(x, y, M.gold, -1, 1, 1) } return s
}
// where its lever is held
export const lever = k => { const a = (4 + 26 * k) * Math.PI / 180; return [-30 + Math.cos(a) * 50, -2 - Math.sin(a) * 50 - 3] }
// The old one's box, on two ropes, and his script. turn: 0 to 1, a page goes over
export function box() { const s = new Sheet(70, 80, 35, 62); for (const d of [-1, 1]) rope(s, [[d * 24, -62], [d * 24, 2]], 1.4, .4); s.group(() => { s.poly([[-28, 0], [28, 0], [28, 7], [-28, 7]], M.wood, {flat: true, lift: .2, tone: (x, y) => (y < 1.4 ? 1.4 : 0)}); s.poly([[-26, 7], [26, 7], [26, 9], [-26, 9]], M.wood, {flat: true, lift: -2}) }, M.dark, 0); for (const d of [-1, 1]) s.line([[d * 21.6, 1], [d * 26.4, 8]], 1.4, M.lace, {lift: -3}); return s }
export function script(turn = 0) {          // it lies open on his knees, wide and flat, much larger than he needs it: one sees it's a book before one sees his face
  const s = new Sheet(60, 44, 30, 30), P = d => [[0, -9], [d * 6, -11.4], [d * 13, -11.6], [d * 20, -9.4], [d * 22, 1.4], [d * 13, -.4], [d * 6, 0], [0, 2.6]]; s.group(() => { s.poly([[-23.6, -8], [-20, -10.6], [0, -8.6], [20, -10.6], [23.6, -8], [25, 3.6], [0, 5.6], [-25, 3.6]], M.tome, {flat: true, lift: .4}); for (const d of [-1, 1]) s.poly(P(d), M.sheet, {flat: true, lift: d < 0 ? -2.6 : -3, tilt: [-d * .3, -.2]}) }, M.dark, 0)
  s.line([[0, -8.6], [0, 2.4]], 1.4, M.sheet, {lift: -5}); for (let j = 0; j < 4; j++) for (const d of [-1, 1]) for (let x = 3; x < 19; x++) if (grain(x * d + 40, j) > .3 && !(j === 3 && x > 11)) s.dot(d * x - .5, -8.6 + j * 2.5 - 1.6 * Math.sin(Math.min(1, x / 13) * Math.PI * .5) + (x > 13 ? (x - 13) * .3 : 0), M.tome, -1.4, 1, 1)
  if (turn > 0 && turn < 1) { const a = Math.PI * turn, x = Math.cos(a) * 19, y = Math.sin(a) * 12; s.group(() => s.poly([[0, 1], [x, -1 - y * .7], [x * .95, -10.4 - y], [0, -9]], M.sheet, {flat: true, lift: -1.4}), M.dark, 0) } return s
}
