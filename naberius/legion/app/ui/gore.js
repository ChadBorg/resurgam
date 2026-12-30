// What becomes of the bat that didn't stop: the flash, the pieces, the blood, and the bullets the blood turns into. Every drawing has its own middle at 0,0.
// Blood is dark red with every fire, and only the flash has the colour of the fire.
import {MAT as M, Sheet, grain} from "./paint.js"
import {head} from "./bat.js"
const R = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k
const PIECES = {
  // a wing, torn off at the shoulder: the edge that tore is raw
  wing(s, d) { s.group(() => { s.poly([[-9, -2], [2, -9], [17, 1], [11, 0], [9.6, 9], [5.6, 4.6], [-1, 11], [-3, 6], [-9, 6]].map(([x, y]) => [d * x, y]), M.batSkin, {puff: 3, lift: .4}); for (const p of [[[-9, -1], [2, -8.4]], [[2, -8.4], [17, 1]], [[2, -8.4], [9.6, 9]], [[2, -8.4], [-1, 11]]]) s.line(p.map(([x, y]) => [d * x, y]), [2, 1], M.batArm, {lift: .6}) }, M.batRim); raw(s, [[-9, -3], [-8, 0], [-10, 3], [-8, 6]].map(([x, y]) => [d * x, y])) },
  // his head, which hasn't noticed yet
  head(s) { head(s, 0, 7, {wide: .8, mouth: .7, ear: .4}); raw(s, [[-4, 7], [-2, 9], [0, 7.4], [2, 10], [4, 7.4]]) },
  // half of his ribs, and what still hangs on them
  ribs(s) { s.group(() => { s.poly([[-5, -6], [3, -7], [7, -1], [5, 5], [-3, 7], [-7, 2]], M.tongue, {puff: 3, lift: -1.4}); s.line([[-6, -6], [-3, 0], [-5, 7]], 2, M.bone, {lift: -1.4}); for (const y of [-4.6, -.6, 3.4]) s.line([[-4, y], [2, y - 2], [7, y + 1]], [1.6, 1.4, 1], M.bone, {lift: -1.6}) }, M.dark, 0); raw(s, [[5, -2], [7.4, 1], [5, 4]]) },
  // a rope of gut
  gut(s) { s.group(() => { const p = Array.from({length: 26}, (_, i) => [-11 + i * .88, 4.4 * Math.sin(i * .62)]); s.line(p, [2, 3, 3, 2], M.tongue, {lift: 1, tone: (x, y, t) => (Math.floor(t * 26) % 5 ? 0 : -2)}) }, M.dark, 0); raw(s, [[-12, -1], [-11, 1]]) }
}
function raw(s, p) { s.line(p, 2.4, M.tongue, {lift: 1.6}); for (const [i, [x, y]] of p.entries()) if (i % 2) s.dot(x, y, M.eye, -1.6, 1, 1) }
export const KINDS = Object.keys(PIECES)
// cut: how much of it, from below, has gone soft and run away already
export function piece(kind, deg = 0, d = 1, cut = 0) { const s = new Sheet(56, 56, 28, 28); s.turn(0, 0, deg, .92); PIECES[kind](s, d); s.straight(); if (!cut) return s; let low = 0; for (let y = 55; y > 0 && !low; y--) for (let x = 0; x < 56; x++) if (s.data[(y * 56 + x) * 4 + 3]) { low = y; break } const o = new Sheet(56, 56, 28, 28); for (let y = 0; y + cut * 2 <= low; y++) o.data.set(s.data.subarray(y * 224, y * 224 + 224), (y + cut * 2) * 224); return o }
// Blood on the slab, w wide
export function pool(w) { const s = new Sheet(44, 10, 22, 5); for (let y = -2; y <= 2; y++) for (let x = -w / 2; x <= w / 2; x++) { const e = (x / (w / 2 + .5)) ** 2 + (y / 2.6) ** 2; if (e < 1 + .2 * (grain(Math.round(x), y) - .5)) s.dot(x, y, M.eye, y < -.5 && e < .8 && grain(Math.round(x) >> 1, 7) > .5 ? -1 : -2.6) } return s }
// A drop that becomes a bullet. k: 0 a drop, .5 it has stretched, from there on it hardens from its point down, 1 done. deg: where its point looks, 0 up
// short: it points away from us, 0 to 1
export function bullet(k = 1, deg = 0, short = 0) {
  const s = new Sheet(24, 24, 12, 12), a = deg * R, c = Math.cos(a), n = Math.sin(a), long = (1.6 + 3 * Math.min(1, k * 2)) * (1 - .6 * short), hard = Math.max(0, k * 2 - 1), w = mix(2.2, 1.7, Math.min(1, k * 2))
  for (let y = -12; y < 12; y++) for (let x = -12; x < 12; x++) { const X = x + .5, Y = y + .5, u = X * c + Y * n, v = -X * n + Y * c, t = (v + long) / (2 * long); if (t < 0 || t > 1) continue; const half = w * (t < .42 ? Math.sqrt(Math.max(.12, t / .42)) : hard ? 1 : Math.sqrt(Math.max(.2, 1 - (t - .42) ** 2 * 1.6))); if (Math.abs(u) > half) continue
    const done = t < hard * 1.05, ring = done && t > .78 && t < .9; s.put(x + 12, y + 12, done ? (ring ? M.dark : u < -half + 1 || t < .16 ? M.ember : M.tongue) : M.eye, 0, 0, done ? (ring ? 0 : u < -half + 1 || t < .16 ? (t < .4 ? 3 : 1) : t < .4 ? 1 : -.6) : u < -.3 ? -1 : -2.4) }          // nearly black, and one edge that glows
  return s
}
// The flash, out of the mouth and out of the gap before the cylinder. It lies along the barrel, 0,0 is the mouth. n: 0 the first picture, 1 the second, when it's already torn
export function flash(n = 0, aim = 65) {
  const s = new Sheet(104, 104, 52, 52); s.turn(0, 0, -aim); const big = n ? .8 : 1, star = (k, m, l) => s.poly([[-2, -3 * k], [6 * k, -5 * k], [9 * k, -14 * k], [14 * k, -6 * k], [25 * k, -9 * k], [21 * k, -2 * k], [34 * k, 0], [21 * k, 3 * k], [24 * k, 10 * k], [13 * k, 6 * k], [8 * k, 13 * k], [6 * k, 5 * k], [-2, 3 * k]], m, {flat: true, lift: l})
  if (!n) { star(big, M.ember, 1); star(.72, M.ember, 3); star(.42, M.white, 3) } else { star(big, M.ember, -1); star(.56, M.ember, 1.4) }
  return s.straight()
}
// Smoke out of the barrel: one thread that curls, wider and thinner the higher it gets. t: how far up it is, bend: how far it's blown to the side, step: where its curls are
export function smoke(t = 1, bend = 0, step = 0) {
  const s = new Sheet(100, 80, 50, 72), n = Math.round(46 * t); for (let i = 0; i < n; i++) { const u = i / 46, w = 1 + 3.4 * u, x = 5 * u * Math.sin(u * 9 - step * .7) + bend * 38 * u ** 1.4, y = -i * (1 - .6 * Math.abs(bend) * u); for (let j = -w; j <= w; j++) if (grain(Math.round(j) + 9, i + step * 3) > .15 + .75 * u * u) s.dot(x + j, y, M.breath, 2.4 - 4 * u - Math.abs(j) * .3) } return s
}
