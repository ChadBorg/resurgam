// The cave: he sits inside the ribs of something very old. Drawn in the lower screen's own dots, with a little more round the edge for when the hand tilts it.
import {Art, rgb, mix, clamp, step, blend, cloud, ridge, soft, grain, cells, curve, round, dice} from "./brush.mjs"
import {K, full, box, oval, long, stone, bone, wood, brass, gold, leather, paper, wax, horn, braid} from "./stuff.mjs"
import {MARKS} from "../ui/marks.js"
const W = 1300, H = 1140, O = 30, all = [[-O, -O], [W - O, -O], [W - O, H - O], [-O, H - O]]
export const FLOOR = 776, SEAL = {x: 620, y: 916, a: 512, b: 158}
// How dark it gets away from the middle; the wall behind his heads stays a step lighter
const deep = (x, y) => .34 + .66 * Math.exp(-Math.pow((x - 620) / 470, 2) - Math.pow((y - 470) / 420, 2))
const line = (px, py, l) => { let m = 1e9; for (let i = 1; i < l.length; i++) { const [ax, ay] = l[i - 1], [bx, by] = l[i], dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)); m = Math.min(m, Math.hypot(px - ax - t * dx, py - ay - t * dy)) } return m }
export function wall() {
  const s = new Art(W, H, O, O, 1), r = dice(3)
  // broken faces of rock, big ones and small ones in them, in beds that dip to the left
  const rock = (x, y) => { const u = x + 60 * (cloud(x * .006, y * .006, 3, 60) - .5), v = y + x * .16 + 90 * (cloud(x * .005, y * .007, 3, 61) - .5), [p, q, id] = cells(u * .0066, v * .0115, 62), [p2, q2, id2] = cells(u * .021, v * .034, 63), k = grain(id, 1, 1), k2 = grain(id2, 2, 1); return {h: 30 * (k - .5) + 26 * Math.min(1, (q - p) * 2.2) + (k - .5) * 60 * (p) + 8 * (k2 - .5) + 7 * Math.min(1, (q2 - p2) * 2.6) + 12 * cloud(x * .02, y * .03, 3, 64), edge: Math.min(1, (q - p) * 5), edge2: Math.min(1, (q2 - p2) * 6), k: .5 * k + .5 * k2} }
  s.shape(all, {high: (x, y) => { const arch = Math.hypot((x - 620) / 430, (y - 560) / 520); return rock(x, y).h + stone(x, y, 0, 0).h * .34 + 60 * step(.75, 1.4, arch) }, look: (x, y) => { const q = stone(x, y, .2, 0), r = rock(x, y), d = deep(x, y), soot = step(.45, .75, cloud(x * .008, y * .004, 3, 8)) * step(420, 60, y), rust = step(.55, .8, cloud(x * .009, y * .003, 4, 66)); let c = q.c.map((v, i) => v * (.7 + .8 * r.k) * [1.05, .96, 1.1][i]); c = blend(c, rgb("4d2f26"), .35 * rust); const k = d * (1 - .55 * soot) * (.35 + .65 * r.edge) * (.6 + .4 * r.edge2); return {c: c.map(v => v * k * 1.25), g: Math.min(.5, q.g * .9)} }})
  // stones that hang from above
  for (let i = 0; i < 26; i++) { const x = -20 + 1290 * (i + r() * .8) / 26, far = Math.abs(x - 620) / 640, l = (50 + 150 * r()) * (.35 + .9 * far), w = 12 + 20 * r(), b = 6 * (r() - .5); s.shape(curve([[x - w, -40], [x - w * .72, l * .3], [x - w * .3 + b, l * .7], [x + b * 1.6, l], [x + w * .34 + b, l * .68], [x + w * .76, l * .3], [x + w, -40]], 8, true), {edge: 1.5, high: (X, Y, d) => 60 + round(d, w * .8) * 1.2 + 3 * Math.sin(Y * .16 + 5 * soft(X * .1, Y * .02)) + stone(X, Y, 0, 4).h * .4, look: (X, Y) => { const q = stone(X, Y, .02, 4), k = .5 + .35 * step(l, l * .6, Y); return {c: q.c.map(v => v * k), g: q.g + .15} }}) }
  // thin channels cut into the rock, old copper in them; they come out of the ground and go up behind the ribs
  const run = [[[70, 780], [70, 700], [110, 660], [110, 520]], [[96, 780], [96, 716], [140, 672], [140, 600], [120, 580], [120, 470]], [[1180, 220], [1180, 160], [1140, 120], [1060, 120]], [[430, 780], [430, 560], [404, 534], [404, 330], [440, 294]], [[446, 780], [446, 590], [470, 566], [470, 420]], [[810, 780], [810, 610], [838, 582], [838, 380], [800, 342]], [[794, 780], [794, 650], [772, 628], [772, 480]], [[30, 420], [60, 390], [60, 250], [100, 210]]]
  for (const l of run) { s.stroke(l, 3.4, {add: -7, look: (t, u, x, y) => ({c: blend(rgb("0a0709"), rgb("7a4a28"), step(.75, .1, Math.abs(u)) * (.35 + .5 * cloud(x * .1, y * .1, 2, 3))), g: .55})}); const [x, y] = l[l.length - 1]; s.stroke([...oval(x, y, 9), [x + 9, y]], 2.2, {add: -6, look: () => ({c: rgb("4a2d1a"), g: .5})}) }
  s.hollow([[3, .5], [14, .6], [46, .5]]); return s
}
// Ribs and spine
const RIBS = [[[[640, 96], [520, 92], [420, 150], [352, 300], [334, 500], [352, 700], [372, 800]], 13, 9, .5, -20], [[[620, 40], [500, 14], [330, 40], [214, 176], [168, 380], [176, 590], [222, 770], [250, 822]], 27, 15, .95, 20]]
export function ribs() {
  const s = new Art(W, 900, O, O, 1.5)
  for (const [p, w0, w1, k, z] of RIBS) for (const d of [-1, 1]) { const l = curve(p.map(([x, y], i) => [d < 0 ? x : 1240 - x + 9 * Math.sin(i * 2.1), y + (d > 0 ? 8 * Math.sin(i * 1.7) : 0)]), 16); s.stroke(l, t => mix(w0, w1, t) * (1 + .1 * Math.sin(t * 9 + d) + .12 * step(.08, 0, t)), {set: true, base: z, add: (t, u, x, y) => mix(w0, w1, t) * 1.2 + bone(x * .7, y * .5, 0).h * 3 + 5 * cloud(x * .09, y * .03, 4, 5) - 3.5 * step(.5, .1, Math.abs(u + .25)) * step(.1, .3, t), look: (t, u, x, y) => { const q = bone(x * .6, y * .4, -.2 + .5 * (cloud(x * .11, y * .025, 4, 5) - .5)), moss = step(.55, .8, cloud(x * .02, y * .02, 4, 6)); return {c: blend(q.c, rgb("1b1a22"), .3 + .3 * moss + .25 * step(.7, 1, t)).map(v => v * k * .7), g: .3, t: .05} }})
    // cracks across, and rings of copper wire somebody once bound them with
    for (const t of [.3, .52, .55, .78]) { const i = Math.floor(t * (l.length - 2)), [x, y] = l[i], [X, Y] = l[i + 1], q = Math.hypot(X - x, Y - y) || 1, w = mix(w0, w1, t) * .98; if (w > 14) for (const o of [-5, 0, 5]) { const a = [x + (X - x) / q * o - (Y - y) / q * w, y + (Y - y) / q * o + (X - x) / q * w], b = [x + (X - x) / q * o + (Y - y) / q * w, y + (Y - y) / q * o - (X - x) / q * w], m = [(a[0] + b[0]) / 2 + (X - x) / q * 5, (a[1] + b[1]) / 2 + (Y - y) / q * 5]; braid(s, curve([a, m, b], 8), 1.7, {high: 4, dull: .35}) } } }
  for (const [y, w, k] of [[104, 52, .55], [74, 72, .75], [30, 100, 1]]) {   // the spine, going back into the dark
    for (const d of [-1, 1]) s.stroke(curve([[620, y], [620 + d * w * .7, y - 12 * k], [620 + d * w * 1.35, y + 4 * k]], 10), t => mix(17, 5, t) * k, {set: true, base: 24 * k, add: 18 * k, look: (t, u, x, v) => ({c: bone(x * .7, v * .7, -.15).c.map(q => q * k * .62), g: .3})})
    s.stroke([[620, y], [620, y + 34 * k], [620, y + 58 * k]], t => mix(15, 3, t) * k, {set: true, base: 34 * k, add: 18 * k, look: (t, u, x, v) => ({c: bone(x * .7, v * .7, -.1).c.map(q => q * k * .66), g: .32})})
    s.shape(oval(620, y, w * .46, 27 * k), {high: (x, v, d) => 40 * k + round(d, 20) + bone(x, v, 0).h, look: (x, v) => ({c: bone(x * .8, v * .8, -.08).c.map(q => q * k * .7), g: .32})}); s.shape(oval(620, y - 2, w * .16, 9 * k), {edge: 3, high: (x, v, d) => 52 * k - 16 * Math.min(1, d / 4), look: () => ({c: rgb("060509"), g: .2})}) }
  s.hollow([[2, .5], [9, .5]]); return s
}
// Where a dot of the floor lies in the circle: 0..1 from its middle, and which way
const flat = (x, y) => { const X = (x - SEAL.x) / SEAL.a, Y = (y - SEAL.y) / (SEAL.b * (1 + (y - SEAL.y) * .00062)); return [X, Y, Math.hypot(X, Y), Math.atan2(Y, X)] }
const cut = (() => { const m = MARKS.seere, l = []; for (const p of m.strokes) l.push(p.map(([x, y, w]) => [x * 1.02, y * 1.02 + .03, w * 1.3])); return l })()
// Letters nobody can read, round the ring
const sign = (() => { const r = dice(77), g = Array.from({length: 24}, () => { const n = 2 + Math.floor(r() * 3), l = []; for (let i = 0; i < n; i++) l.push([[r(), r()], [r(), r()], ...(r() < .4 ? [[r(), r()]] : [])]); return l }); return (a, q) => { const n = 24, k = (a / Math.PI / 2 + 1) % 1 * n, i = Math.floor(k), u = (k - i - .16) / .68, v = (q - .795) / .115; if (u < -.1 || u > 1.1 || v < -.1 || v > 1.1) return 9; let m = 9; for (const l of g[i]) m = Math.min(m, line(u, v, l)); return m * .115 } })()
export const groove = (x, y) => { const [X, Y, q, a] = flat(x, y); if (q > 1.05) return 0; let m = Math.min(Math.abs(q - 1) - .008, Math.abs(q - .955) - .003, Math.abs(q - .74) - .006); m = Math.min(m, sign(a, q) - .004); if (q < .74) for (const l of cut) { for (let i = 1; i < l.length; i++) { const [ax, ay, w] = l[i - 1], [bx, by] = l[i], dx = bx - ax, dy = by - ay, t = clamp(((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy || 1)); m = Math.min(m, Math.hypot(X - ax - t * dx, Y - ay - t * dy) - Math.max(.009, w * .34)) } } return step(.011, -.004, m) }
export function floor() {
  const s = new Art(W, H - O - FLOOR + 60, O, 40 - FLOOR + 0, 1.5), top = FLOOR - 24
  const edge = [[-O, H]]; for (let i = 0; i <= 60; i++) { const x = -O + i / 60 * W; edge.push([x, FLOOR - 8 + 12 * cloud(x * .02, 3, 4, 7) + 10 * Math.pow(Math.abs(x - 620) / 640, 2)]) } edge.push([W, H]); void top
  const lift = y => (y - FLOOR) * 1.12, slabs = (x, y) => { const f = 260 / (y - FLOOR + 120); return cells((x - 620) * f * .0105 + 9, Math.log(y - FLOOR + 120) * 5.2, 21) }
  s.shape(edge, {edge: 3, high: (x, y) => { const [p, q, id] = slabs(x, y), [, , R] = flat(x, y), disc = step(1.045, 1.02, R), g = groove(x, y), joint = step(.09, .02, q - p) * (1 - disc), n = stone(x, y * 1.9, 0, 9).h * (.42 - .22 * disc); return lift(y) + n + (id % 5 - 2) * 1.2 * (1 - disc) - 7 * joint + 5 * disc - 10 * g - 4 * step(.03, 0, Math.abs(R - 1.03)) }, look: (x, y) => { const [p, q, id] = slabs(x, y), [, , R] = flat(x, y), disc = step(1.045, 1.02, R), g = groove(x, y), joint = step(.09, .02, q - p) * (1 - disc), n = stone(x, y * 1.9, .06 + (id % 7) * .018 * (1 - disc), 9), far = clamp(1.15 - Math.abs(x - 620) / 900), dust = step(.5, .8, cloud(x * .012, y * .03, 4, 12)); let c = n.c.map((v, i) => v * far * [1.06, 1, 1][i]); c = blend(c, rgb("7b6a5e"), dust * .22); c = blend(c, rgb("08060a"), Math.max(joint * .8, 0)); const red = cloud(x * .03, y * .05, 3, 14); c = blend(c, red > .5 ? rgb("5a0a10") : rgb("15090b"), g * .95); return {c, g: g > .5 ? .7 : n.g + .16 * disc} }})
  s.hollow([[2, .5], [8, .45]]); return s
}
// The same lines once more as pure light, for when the fire runs through them
export function glow() { const s = new Art(1080, 360, 0, 40 - FLOOR, 1.5); s.ox = -80; s.shape([[80, FLOOR], [1160, FLOOR], [1160, 1090], [80, 1090]], {look: (x, y) => { const g = groove(x, y); return g > .02 ? {c: [.9, .9, .9], g: 0, e: 1, a: g} : {c: [.9, .9, .9], a: 0} }}); return s }
// One book on the shelf, seen from its back
const HIDE = ["3a1512", "1c2b33", "24331f", "4a3312", "2b1a30", "12151c", "5a1a1e", "3d2c22", "1a2f2e", "60451f"]
export function spine(s, x, y, w, h, seed, tilt = 0) {
  const r = dice(seed), c0 = rgb(HIDE[Math.floor(r() * HIDE.length)]), bands = 2 + Math.floor(r() * 4), gilt = r() < .6, sag = r() * 3, c = Math.cos(tilt), n = Math.sin(tilt), at = (u, v) => [x + u * c + v * n, y - v * c + u * n * 0], back = [[0, 0], [w, 0], [w, h - sag], [w * .5, h + 1.5], [0, h]].map(([u, v]) => at(u, v))
  s.shape(back, {edge: .8, high: (X, Y, d) => { const v = (y - Y) / h, u = (X - x - (y - Y) * n) / w; return 26 + 9 * Math.sqrt(Math.max(0, 1 - Math.pow(u * 2 - 1, 2))) + 1.4 * step(.8, .95, Math.cos(v * bands * Math.PI * 2)) + leather(X, Y, 0, seed).h * .35 }, look: (X, Y) => { const v = (y - Y) / h, q = leather(X, Y, 0, seed), k = .55 + .7 * cloud(X * .1, Y * .05, 3, seed), band = step(.86, .97, Math.cos(v * bands * Math.PI * 2)), title = gilt && v > .55 && v < .78 && grain(Math.floor(X * .8), Math.floor(Y * .55), seed) > .52; let c = c0.map((v, i) => v * k * (.5 + 9 * q.c[i])); if (gilt) c = blend(c, K.g1, band * .65); if (title) c = blend(c, K.g2, .55); return {c, g: q.g * (gilt && (band > .5 || title) ? 1.4 : .9)} }})
}
export const CASE = {x: 1094, y: 806, w: 236, h: 560}
// The bookcase: tall, carved, old, full. 0,0 is the middle of its foot.
export function shelf() {
  const s = new Art(320, 660, 160, 636, 1.5), w = 118, r = dice(31), rows = [[-28, 104], [-150, 106], [-274, 100], [-392, 92], [-502, 80]]
  s.shape([[-w, 0], [-w, -540], [w, -540], [w, 0]], {high: () => -14, look: (x, y) => { const q = wood(x, y, true, -.35, 4); return {c: q.c.map(v => v * .4), g: .2} }})
  for (const [y, h] of rows) {                              // what stands on each board
    let x = -w + 16; const end = w - 16, lean = []; while (x < end - 8) { const k = r(), left = end - x
      if (k < .8 || left < 34) { const bw = Math.min(left, 9 + 17 * r()), bh = h * (.62 + .3 * r()); if (bw < 7) break; if (r() < .12 && left > 40) { lean.push([x + 6, bw, bh * .95, .2]); x += bw + 22 } else { spine(s, x, y, bw, bh, 100 + Math.floor(r() * 9999)); x += bw + .6 } }
      else if (k < .87) { skull(s, x + 16, y - 15, .36); x += 34 }
      else if (k < .94) { bottle(s, x + 11, y, r); x += 24 }
      else { for (const [a, b] of [[5, 5], [15, 5], [10, 14]]) { s.shape(oval(x + a, y - b, 5.4), {high: (X, Y, d) => 30 + round(d, 5), look: (X, Y) => { const q = paper(X, Y, -.1), R = Math.hypot(X - x - a, Y - y + b); return {c: q.c.map(v => v * (.5 + .4 * Math.sin(R * 3.4))), g: .15} }}) } x += 23 } }
    for (const [a, bw, bh, t] of lean) spine(s, a, y, bw, bh, Math.floor(a + 500 + y), t)
    s.shape([[-w, y], [w, y], [w, y + 13], [-w, y + 13]], {edge: .8, high: (x, v, d) => 34 + round(d, 3) + wood(x, v, false, 0, 6).h, look: (x, v) => wood(x, v, false, .08, 6)}); s.stroke([[-w, y + 6], [w, y + 6]], 1.6, {add: -2.4})
    for (let i = 0; i < 5; i++) { const a = -w + 20 + 190 * r(); s.stroke(curve([[a, y + 12], [a + 14 * r(), y + 20 + 9 * r()], [a + 20 + 24 * r(), y + 12]], 8), .5, {set: true, base: 38, add: .5, look: () => ({c: rgb("6b6670"), g: .2, a: .32})}) }   // cobwebs
  }
  for (const d of [-1, 1]) {                                // the two sides: turned pillars, carved like bone
    s.shape([[d * (w - 6), 4], [d * (w + 22), 4], [d * (w + 22), -552], [d * (w - 6), -552]], {edge: 1, high: (x, y, D) => 40 + round(D, 8) + wood(x, y, true, 0, 8).h, look: (x, y) => wood(x, y, true, .02, 8)})
    const X = d * (w + 8); s.stroke(Array.from({length: 60}, (_, i) => [X, -20 - i * 8.6]), t => 8.5 + 1.8 * Math.sin(t * 60), {set: true, base: 48, add: (t, u, x, y) => 9 + 3 * Math.sin(y * .22 + u * 2.6), look: (t, u, x, y) => { const q = wood(x + 40, y, true, .1, 9); return {c: q.c.map(v => v * (.75 + .35 * Math.sin(y * .22 + u * 2.6))), g: .55} }})
    for (const y of [-14, -168, -292, -410, -540]) s.shape(box(X - 15, y - 8, 30, 15, 4), {high: (x, v, D) => 58 + round(D, 6), look: (x, v) => brass(x, v, -.1)})
  }
  // plinth and crown: horns that curl, and a beast's skull in the middle
  s.shape([[-150, 14], [-146, -22], [146, -22], [150, 14]], {edge: 1, high: (x, y, d) => 52 + round(d, 7) + wood(x, y, false, 0, 11).h, look: (x, y) => wood(x, y, false, .04, 11)}); s.stroke([[-140, -6], [140, -6]], 3, {add: -4})
  s.shape(curve(full([[0, -592], [40, -586], [86, -566], [140, -562], [150, -546], [146, -532], [0, -532]]), 8, true), {edge: 1, high: (x, y, d) => 54 + round(d, 9) + wood(x, y, false, 0, 12).h, look: (x, y) => wood(x, y, false, .06, 12)})
  for (const d of [-1, 1]) { const l = []; for (let i = 0; i < 50; i++) { const t = i / 49, a = 2.6 + t * 7.4, R = 30 * (1 - t * .84); l.push([d * (96 + R * Math.cos(a)), -580 + R * Math.sin(a) * .8]) } s.stroke(l, t => 6.4 * (1 - t * .7), {set: true, base: 62, add: 8, look: (t, u, x, y) => { const q = wood(x, y, false, .16, 13); return {c: q.c, g: .58} }}) }
  skull(s, 0, -584, .8, 66); s.hollow([[2, .5], [8, .55], [22, .5]]); return s
}
// A man's skull: 0,0 lies between the teeth and the nose. k how big.
export function skull(s, x, y, k = 1, z = 30, dim = 1) {
  const P = l => l.map(([a, b]) => [x + a * k, y + b * k]), at = (f) => (X, Y, d) => f((X - x) / k, (Y - y) / k, d / k), look = (X, Y) => { const q = bone(X / k * .8, Y / k * .8, 0); return {...q, c: q.c.map(v => v * dim)} }
  s.shape(P(curve(full([[0, 38], [15, 37], [22, 26], [22, 10], [30, 2], [36, -14], [37, -38], [27, -62], [0, -72]]), 8, true)), {edge: 1, high: at((a, b, d) => z + (34 * Math.sqrt(Math.max(0, 1 - a * a / 1500 - (b + 24) * (b + 24) / 2900)) + bone(a, b).h) * k), look})
  for (const d of [-1, 1]) s.shape(P(curve([[d * 5, -9], [d * 10, -20], [d * 23, -20], [d * 26, -9], [d * 20, 1], [d * 9, 0]], 7, true)), {edge: 3 * k, high: at((a, b, e) => z + (24 - 24 * Math.min(1, e / 6)) * k), look: () => ({c: rgb("060406"), g: .15})})
  s.shape(P(curve(full([[0, -4], [4, 5], [6, 13], [1.5, 12], [0, 9]]), 5, true)), {edge: 1.6 * k, high: at(() => z + 18 * k), look: () => ({c: rgb("080506"), g: .15})})
  for (let i = -4; i <= 4; i++) for (const [b, h] of [[17, 7], [25, 6]]) s.shape(box(x + (i * 4.3 - 2) * k, y + b * k, 3.9 * k, h * k, 1.2 * k), {edge: .6, high: (X, Y, d) => z + 27 * k + round(d, 2) - Math.abs(i) * 1.6 * k, look: (X, Y) => ({c: blend(K.bone1, K.bone2, .5 * soft(X, Y)).map(v => v * dim * (.85 - .05 * Math.abs(i))), g: .5})}); s.stroke(P([[-19, 24.6], [19, 24.6]]), .9 * k, {add: -4, look: () => ({c: rgb("140c0a"), g: .2})})
}
function bottle(s, x, y, r) { const c = [rgb("1c5a40"), rgb("5a1530"), rgb("2a3f73"), rgb("6b5a1c")][Math.floor(r() * 4)], h = 34 + 26 * r(), f = .4 + .4 * r(); s.shape(curve(full([[0, 0], [8, 0], [9, -8], [8.4, -h * .55], [3.4, -h * .74], [3.4, -h * .95], [0, -h]]).map(([a, b]) => [x + a, y + b]), 6, true), {edge: .8, high: (X, Y, d) => 30 + round(d, 8), look: (X, Y) => { const full_ = (y - Y) / h < f; return {c: full_ ? c : c.map(v => v * .25 + .012), g: .95, t: .7, e: full_ ? .035 : 0} }}); s.shape(box(x - 3.6, y - h - 5, 7.2, 8, 1.5), {high: (X, Y, d) => 34 + round(d, 3), look: (X, Y) => wood(X, Y, true, .2, 3)}) }
