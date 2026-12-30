// What becomes of the bat that didn't stop: the flash, the light that goes through it, the blood. Its bones are in long.js, for they are what the gun grows by. Every drawing has its own middle at 0,0.
// Blood is dark red with every fire, and only the flash has the colour of the fire.
import {MAT as M, Sheet, grain, cloud} from "./paint.js"
import {flyer} from "./bat.js"
const R = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k
// The bat while the shot goes through it. n: 1 only its shape, black before the fire, its eyes are out from here on, 2 it glows from inside, 3 the light breaks out of it in cracks and holes
export function struck(o, n) {
  const s = flyer(o), d = s.data, cx = 0, cy = 2; if (n > 1) drops(s, 2 * n - 1, n)
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (!d[i + 3]) continue; const X = x - s.ox, Y = y - s.oy, r = Math.hypot((X - cx) / 1.5, Y - cy), v = grain(X >> 1, Y >> 1), put = (m, l) => { d[i] = m; d[i + 1] = d[i + 2] = 128; d[i + 3] = 128 + 16 * l }
    if (n === 1) { if (r < 2.6) put(M.white, 3); else if (r < 4) put(M.ember, 3); else put(M.dark, -7) } else if (n === 2) { const l = 3.6 - r * .3 - (v > .55 ? 1.6 : 0); l > -1.6 ? put(l > 2.8 ? M.white : M.ember, Math.min(3, l)) : put(M.dark, 0) } else { const vein = Math.abs(cloud(X * .24 + 9, Y * .24 + 4, 2) - .5) < .05 + .9 / (r + 4); vein ? put(r < 6 ? M.white : M.ember, 3 - r * .09) : put(M.eye, -2.4 - .06 * r) } }
  return s
}
// Its head falls on its chest, by so much, and to the side
function drops(s, by, aside) { const d = s.data, was = d.slice(), at = (x, y) => (y * s.w + x) * 4; for (let y = 0; y < s.oy - 8; y++) for (let x = s.ox - 9; x <= s.ox + 9; x++) d[at(x, y) + 3] = 0; for (let y = 0; y < s.oy - 8; y++) for (let x = s.ox - 9; x <= s.ox + 9; x++) { const i = at(x, y); if (was[i + 3]) for (let q = 0; q < 4; q++) d[at(x + aside, y + by) + q] = was[i + q] } }
// Blood on the slab, w wide
export function pool(w) { const s = new Sheet(44, 10, 22, 5); for (let y = -2; y <= 2; y++) for (let x = -w / 2; x <= w / 2; x++) { const e = (x / (w / 2 + .5)) ** 2 + (y / 2.6) ** 2; if (e < 1 + .2 * (grain(Math.round(x), y) - .5)) s.dot(x, y, M.eye, y < -.5 && e < .8 && grain(Math.round(x) >> 1, 7) > .5 ? -1 : -2.6) } return s }
// The flash, out of the mouth and out of the gap before the cylinder. It lies along the barrel, 0,0 is the mouth. n: 0 the first picture, 1 the second, when it's already torn
export function flash(n = 0, aim = 65) {
  const s = new Sheet(140, 140, 70, 70); s.turn(0, 0, -aim); const star = (k, m, l) => s.poly([[-2, -3 * k], [6 * k, -5 * k], [9 * k, -14 * k], [14 * k, -6 * k], [25 * k, -9 * k], [21 * k, -2 * k], [34 * k, 0], [21 * k, 3 * k], [24 * k, 10 * k], [13 * k, 6 * k], [8 * k, 13 * k], [6 * k, 5 * k], [-2, 3 * k]], m, {flat: true, lift: l})
  if (!n) { star(1.3, M.ember, .6); star(1, M.ember, 2.6); star(.62, M.white, 3) } else if (n === 1) { star(2, M.ember, .2); star(1.62, M.ember, 2.2); star(1.2, M.white, 3) }
  else for (const [x, y, l, d] of [[24, 0, 22, 0], [19, -13, 15, -34], [18, 12, 14, 32], [9, -19, 9, -66], [8, 17, 8, 62], [39, -8, 8, -12], [36, 9, 9, 14]]) { const c = Math.cos(d * R), q = Math.sin(d * R), at = (u, v) => [x + u * c - v * q, y + u * q + v * c]; s.poly([at(-l * .3, 0), at(0, -l * .2), at(l, 0), at(0, l * .2)], M.ember, {flat: true, lift: .2}); s.poly([at(-l * .1, 0), at(l * .1, -l * .1), at(l * .6, 0), at(l * .1, l * .1)], M.ember, {flat: true, lift: 2.6}) }
  return s.straight()
}
// Smoke out of the barrel: one thread that curls, wider and thinner the higher it gets. t: how far up it is, bend: how far it's blown to the side, step: where its curls are
export function smoke(t = 1, bend = 0, step = 0) {
  const s = new Sheet(100, 80, 50, 72), n = Math.round(46 * t); for (let i = 0; i < n; i++) { const u = i / 46, w = 1 + 3.4 * u, x = 5 * u * Math.sin(u * 9 - step * .7) + bend * 38 * u ** 1.4, y = -i * (1 - .6 * Math.abs(bend) * u); for (let j = -w; j <= w; j++) if (grain(Math.round(j) + 9, i + step * 3) > .15 + .75 * u * u) s.dot(x + j, y, M.breath, 2.4 - 4 * u - Math.abs(j) * .3) } return s
}
