// What becomes of the bat that didn't stop: the flash, the light that goes through it, the blood. Its bones are in long.js, for they are what the gun grows by. Every drawing has its own middle at 0,0.
// Blood is dark red with every fire, and only the flash has the colour of the fire.
import {MAT as M, Sheet, grain, cloud} from "./paint.js"
import {flyer} from "./bat.js"
const R = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k
// The bat while the shot goes through it. n: 1 only its shape, black before the fire, its eyes are out from here on. 2 to 4 the light stands behind it: its skin glows, the bones of its wings and its body stay black (so it is with a real one before the sun), and the skin tears open from the hole outwards
export function struck(o, n) {
  const s = flyer(o), d = s.data, cx = 0, cy = 2; if (n > 1) drops(s, 2 * n - 1, n)
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const i = (y * s.w + x) * 4; if (!d[i + 3]) continue; const X = x - s.ox, Y = y - s.oy, r = Math.hypot(X - cx, (Y - cy) * .8) + (n > 1 ? 5 : 2.4) * (cloud(X * .5 + 11, Y * .5 + 6, 2) - .5), v = grain(X >> 1, Y >> 1), put = (m, l) => { d[i] = m; d[i + 1] = d[i + 2] = 128; d[i + 3] = 128 + Math.round(16 * l) }, skin = d[i] === M.batSkin, edge = d[i] === M.batRim
    if (n === 1) { r < 2.4 ? put(M.white, 3) : r < 3.8 ? put(M.ember, 3) : put(M.dark, -7); continue }
    const hole = 1.4 + n * .5; if (r < hole) { d[i + 3] = 0; continue }          // one sees the room through it
    if (skin) { const f = cloud(X * .2 + 3, Y * .2 + 8, 2), far = Math.abs(X) / 30; if (n > 2 && f > (n === 3 ? .62 : .54) + .16 * far) { d[i + 3] = 0; continue } const vein = Math.abs(cloud(X * .3 + 40, Y * .16 + 2, 2) - .5) < .035; put(M.ember, (n === 4 ? -.4 : 1.6) - 2.6 * far - (vein ? 1.8 : 0) - (v > .7 ? .5 : 0)) }
    else { const crack = Math.abs(cloud(X * .22 + 9, Y * .22 + 4, 2) - .5) < .02 + .012 * n; r < hole + .9 && v > .3 ? put(M.white, 2.4) : r < hole + 2.8 || crack && r < 5 + 3 * n ? put(M.ember, 2.4 - .1 * r) : edge ? put(M.eye, 1 - .06 * r) : put(M.dark, -4) }
  }
  return s
}
// Its head falls on its chest, by so much, and to the side
function drops(s, by, aside) { const d = s.data, was = d.slice(), at = (x, y) => (y * s.w + x) * 4; for (let y = 0; y < s.oy - 8; y++) for (let x = s.ox - 9; x <= s.ox + 9; x++) d[at(x, y) + 3] = 0; for (let y = 0; y < s.oy - 8; y++) for (let x = s.ox - 9; x <= s.ox + 9; x++) { const i = at(x, y); if (was[i + 3]) for (let q = 0; q < 4; q++) d[at(x + aside, y + by) + q] = was[i + q] } }
// Blood on the slab, w wide
export function pool(w) { const s = new Sheet(44, 10, 22, 5); for (let y = -2; y <= 2; y++) for (let x = -w / 2; x <= w / 2; x++) { const e = (x / (w / 2 + .5)) ** 2 + (y / 2.6) ** 2; if (e < 1 + .2 * (grain(Math.round(x), y) - .5)) s.dot(x, y, M.eye, y < -.5 && e < .8 && grain(Math.round(x) >> 1, 7) > .5 ? -1 : -2.6) } return s }
// The flash, out of the mouth and out of the gap before the cylinder. It lies along the barrel, 0,0 is the mouth. n: 0 the first picture, 1 the second, when it's already torn
export function flash(n = 0, aim = 65, big = 1) {          // big: something is before it, and it comes out round that
  const s = new Sheet(140 * big, 140 * big, 70 * big, 70 * big); s.turn(0, 0, -aim, big); const star = (k, m, l) => s.poly([[-2, -3 * k], [6 * k, -5 * k], [9 * k, -14 * k], [14 * k, -6 * k], [25 * k, -9 * k], [21 * k, -2 * k], [34 * k, 0], [21 * k, 3 * k], [24 * k, 10 * k], [13 * k, 6 * k], [8 * k, 13 * k], [6 * k, 5 * k], [-2, 3 * k]], m, {flat: true, lift: l})
  if (!n) { star(1.3, M.ember, .6); star(1, M.ember, 2.6); star(.62, M.white, 3) } else if (n === 1) { star(2, M.ember, .2); star(1.62, M.ember, 2.2); star(1.2, M.white, 3) }
  else for (const [x, y, l, d] of [[24, 0, 22, 0], [19, -13, 15, -34], [18, 12, 14, 32], [9, -19, 9, -66], [8, 17, 8, 62], [39, -8, 8, -12], [36, 9, 9, 14]]) { const c = Math.cos(d * R), q = Math.sin(d * R), at = (u, v) => [x + u * c - v * q, y + u * q + v * c]; s.poly([at(-l * .3, 0), at(0, -l * .2), at(l, 0), at(0, l * .2)], M.ember, {flat: true, lift: .2}); s.poly([at(-l * .1, 0), at(l * .1, -l * .1), at(l * .6, 0), at(l * .1, l * .1)], M.ember, {flat: true, lift: 2.6}) }
  return s.straight()
}
// The same light with something large before it: it stands all round that, from one end to the other, torn at its edge. 0,0 is the mouth of the barrel. dies: what's left of it one moment later, dark red smoke with the last fire in it
export function glare(dies) {          // it reaches down behind his fist: a revolver black on white, side-on, is something everybody knows
  const s = new Sheet(230, 190, 90, 80); for (let y = -80; y < 110; y++) for (let x = -90; x < 140; x++) {
    const n = (X, Y) => { const a = Math.atan2(Y, X); return Math.hypot(X, Y) + .34 * (cloud(9 + 2.2 * Math.cos(a), 9 + 2.2 * Math.sin(a), 3) - .5) + .16 * (cloud(x * .11 + 5, y * .11 + 5, 2) - .5) - .1 * Math.max(0, Math.cos(a * 9 + 1)) ** 6 }, r = Math.min(n((x - 16) / 84, (y + 14) / 54), n((x + 2) / 58, (y - 42) / 62)), v = grain(x >> 1, y >> 1); if (r > 1.02) continue
    if (dies) { const q = r + .2 * (cloud(x * .06 + 2, y * .06 + 9, 3) - .5), l = q < .5 ? -.9 : q < .68 ? -1.7 : q < .84 ? -2.6 : v > .5 ? -3.2 : 0; if (l) s.dot(x, y, M.ember, l); continue }
    r < .66 ? s.dot(x, y, M.ember, 7.9) : r < .74 ? s.dot(x, y, M.ember, 3) : r < .86 ? s.dot(x, y, M.ember, 1.6) : r < .94 ? s.dot(x, y, M.ember, v > .5 ? .2 : -.8) : v > .55 && s.dot(x, y, M.ember, -1.8)
  } return s
}
// Smoke out of the barrel: one thread that curls, wider and thinner the higher it gets. t: how far up it is, bend: how far it's blown to the side, step: where its curls are
export function smoke(t = 1, bend = 0, step = 0) {
  const s = new Sheet(100, 80, 50, 72), n = Math.round(46 * t); for (let i = 0; i < n; i++) { const u = i / 46, w = 1 + 3.4 * u, x = 5 * u * Math.sin(u * 9 - step * .7) + bend * 38 * u ** 1.4, y = -i * (1 - .6 * Math.abs(bend) * u); for (let j = -w; j <= w; j++) if (grain(Math.round(j) + 9, i + step * 3) > .15 + .75 * u * u) s.dot(x + j, y, M.breath, 2.4 - 4 * u - Math.abs(j) * .3) } return s
}

// What can't get out in front bursts out behind the teeth, to both sides and backwards, and for a moment it has the shape of what was locked up in there: two wings, their skin all fire, their bones black before it. 0,0 is the middle of the barrel, the gun as in revolver.js. n: 0 they stand open, 1 they're already rags
const ARM = [[1, 1], [-7, 14], [14, 25]], TIPS = [[12, 50], [-8, 47], [-23, 34]], HOLLOW = [[1, 41], [-13, 35], [-15, 17]], mix2 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
export function soul({n = 0, aim = 76} = {}) {
  const s = new Sheet(150, 150, 75, 75), d = s.data; s.turn(0, 0, -aim)
  for (const [z, w] of [[-1, 1.12], [1, 1.02]]) {
    const at = ([x, y]) => [x * w, z * y * w], knee = (a, b) => { const m = mix2(a, b, .5); return [m[0] + 2.6, m[1] + 1] }
    s.poly([[2, 0], [1, 12], ARM[2], mix2(ARM[2], TIPS[0], .5).map((v, i) => v + (i ? 0 : 2)), TIPS[0], HOLLOW[0], TIPS[1], HOLLOW[1], TIPS[2], HOLLOW[2], [-13, 0]].map(at), M.ember, {flat: true})
    s.line([ARM[0], ARM[1]].map(at), [3.6, 2.6], M.dark, {flat: true}); s.line([ARM[1], ARM[2]].map(at), [2.6, 2], M.dark, {flat: true}); s.line([ARM[2], [19, 25], [21, 22]].map(at), [2, 1.4, .8], M.dark, {flat: true}); for (const f of TIPS) s.line([ARM[2], knee(ARM[2], f), f].map(at), [1.7, 1.2, .8], M.dark, {flat: true})
  }
  s.straight(); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const i = (y * s.w + x) * 4; if (!d[i + 3]) continue; const X = x - s.ox, Y = y - s.oy, r = Math.hypot(X, Y) / 54, f = cloud(X * .13 + 7, Y * .13 + 3, 3), g = grain(X >> 1, Y >> 1), v = 1.24 - r - .5 * n + 1.3 * (f - .5) + .14 * (g - .5)
    if (d[i] === M.dark) { if (n && f < .42) d[i + 3] = 0; else d[i + 3] = 64; continue } if (n && v < .3) { d[i + 3] = 0; continue }
    const [m, l] = v > 1.16 ? [M.white, 3] : v > .92 ? [M.ember, 3] : v > .56 ? [M.ember, 1.4] : v > .34 ? [M.ember, -.4] : [M.ember, -2]; d[i] = m; d[i + 1] = d[i + 2] = 128; d[i + 3] = 128 + 16 * l
  }
  return s
}
