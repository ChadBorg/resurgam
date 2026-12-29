// His clothes: a marquis' coat of worn wine-red velvet with gold thread that runs like the lines of a circuit board. 0,0 of the body is where the neck begins.
import {Art, rgb, mix, clamp, step, blend, cloud, ridge, soft, grain, cells, curve, round, dice} from "./brush.mjs"
import {K, full, oval, long, velvet, weave, cloth, braid, gold, lace, folds, crease, horn} from "./stuff.mjs"
import {coat as hair} from "./head.mjs"
// Embroidery: lines that run at right angles and end in little rings
export function wires(s, list, w = 1.5) { for (const l of list) { braid(s, l.flatMap((p, i) => i ? Array.from({length: 8}, (_, k) => [mix(l[i - 1][0], p[0], (k + 1) / 8), mix(l[i - 1][1], p[1], (k + 1) / 8)]) : [p]), w, {high: 1.8, twist: 1.3}); const [x, y] = l[l.length - 1]; braid(s, [...oval(x, y, 3.6), [x + 3.6, y]], 1.4, {high: 1.8}) } }
export function button(s, x, y, r = 5, base = 0) { s.shape(oval(x, y, r + 1.4), {high: () => base - 2, look: () => ({c: K.v0, a: .8}), edge: 1.5}); s.shape(oval(x, y, r), {high: (u, v, d) => base + round(d, r) * 1.1 - 1.4 * (Math.abs(Math.hypot(u - x, v - y) - r * .55) < .7), look: (u, v) => gold(u, v, .1), edge: .7}) }
export function torso() {
  const s = new Art(340, 330, 170, 50), body = curve(full([[0, -30], [44, -30], [86, -14], [124, 8], [138, 34], [134, 74], [120, 124], [108, 172], [103, 210], [116, 262], [0, 268]]), 8, true)
  const bulk = (x, y) => 52 * Math.sqrt(Math.max(0, 1 - Math.pow(x / 150, 2))) + 10 * Math.exp(-Math.pow((y - 70) / 60, 2)) - 9 * Math.exp(-Math.pow((y - 196) / 34, 2))
  s.shape(body, {high: (x, y, d) => bulk(x, y) - 10 * Math.pow(1 - Math.min(1, d / 14), 2) + weave(x, y) * .5, look: (x, y) => { const f = step(.55, .8, Math.sin(x * .32) * Math.sin(y * .16 + Math.sin(x * .1))); return {c: blend(cloth(x, y, K.n0, K.n1, 3).c, rgb("4a3a56"), f * .5), g: .36 + .2 * f} }})
  for (let i = 0; i < 6; i++) folds(s, [-1, 1].map(d => [[[d * 2, 62 + i * 27], [d * 24, 58 + i * 28], [d * 50, 66 + i * 26]], 5, -3]))
  braid(s, curve([[1, 20], [1, 130], [1, 262]], 20), 2.2)
  for (const d of [-1, 1]) {                                // the two fronts of the coat
    const m = l => l.map(([x, y]) => [d * x, y])
    s.shape(curve(m([[22, -32], [44, -32], [87, -15], [126, 7], [141, 34], [137, 74], [123, 124], [111, 172], [106, 210], [120, 264], [66, 268], [52, 214], [58, 150], [60, 90], [44, 34], [28, -4]]), 8, true), {high: (x, y, D) => bulk(x, y) + 4 + round(D, 7) - 8 * Math.pow(1 - Math.min(1, D / 10), 2) * step(90, 110, Math.abs(x)) + .55 * crease(x, y, d) + weave(x, y) * .6, look: (x, y) => velvet(x, y, .02)})
    folds(s, [[[[128, 40], [100, 62], [72, 70]], 11, 8], [[[131, 62], [104, 92], [76, 104]], 10, 8], [[[132, 52], [102, 78], [74, 87]], 7, -7], [[[118, 130], [96, 150], [74, 152]], 9, 6], [[[112, 196], [88, 188], [62, 196]], 9, -8], [[[108, 212], [98, 236], [96, 264]], 9, 9], [[[88, 206], [80, 236], [78, 264]], 8, 8], [[[98, 210], [89, 236], [87, 264]], 6, -8], [[[60, 10], [84, 30], [118, 30]], 9, 5]].map(([l, w, h]) => [m(l), w, h]))
    s.shape(curve(m([[24, -30], [46, -22], [72, 2], [92, 30], [72, 40], [76, 54], [60, 88], [44, 34], [28, -4]]), 7, true), {high: (x, y, D) => bulk(x, y) + 12 + round(D, 5) + weave(x, y) * .5, look: (x, y) => ({g: .2, c: velvet(x, y, -.2, 5).c.map((v, i) => v * [.55, .5, .7][i])})})
    braid(s, curve(m([[44, -23], [70, 1], [91, 29], [72, 39], [75, 53], [60, 87]]), 8), 2); braid(s, curve(m([[59, 92], [57, 150], [51, 214], [65, 267]]), 12), 2.6); braid(s, curve(m([[66, 94], [64, 150], [58, 214], [72, 267]]), 12), 1.2)
    wires(s, [[[66, 126], [84, 126], [96, 138], [96, 158]], [[64, 140], [78, 140], [84, 146], [84, 172]], [[60, 226], [70, 226], [78, 234], [78, 252]], [[118, 60], [118, 84], [108, 94], [108, 112]]].map(m))
    for (let i = 0; i < 4; i++) button(s, d * 70, 108 + i * 32, 4.6, bulk(70, 108 + i * 32) + 13)
  }
  for (let i = 0; i < 6; i++) button(s, 12, 70 + i * 27, 4, bulk(12, 80) + 3)
  s.hollow([[2, .5], [8, .55], [26, .4]]); return s
}
// The tall collar that stands up behind the three necks
export function collar() {
  const s = new Art(300, 190, 150, 150), q = (x, y) => Math.sin((x + y) * .16) * Math.sin((x - y) * .16), flare = x => 26 * Math.pow(Math.abs(x) / 128, 2)
  s.shape(curve(full([[0, -86], [34, -92], [74, -112], [112, -140], [128, -136], [126, -96], [118, -50], [104, -8], [84, 18], [0, 26]]), 8, true), {high: (x, y, d) => 6 + flare(x) + round(d, 6) + weave(x, y), look: (x, y) => ({...cloth(x, y, K.n0, K.n1, 8), g: .3})})
  s.shape(curve(full([[0, -78], [34, -84], [76, -104], [110, -128], [118, -124], [117, -94], [109, -50], [96, -10], [0, 20]]), 8, true), {high: (x, y, d) => 2 + flare(x) - 3 * step(0, 9, d) + 2.4 * Math.max(0, q(x, y)) + weave(x, y), look: (x, y) => velvet(x, y, -.04 + .16 * q(x, y), 9)})
  braid(s, curve([[-116, -10], [-124, -50], [-131, -96], [-126, -136], [-112, -140], [-74, -112], [-34, -92], [0, -86], [34, -92], [74, -112], [112, -140], [126, -136], [131, -96], [124, -50], [116, -10]], 9), 2.8); s.hollow([[2, .5], [12, .5]]); return s
}
// Lace at his throat, three falls and a stone in gold
export function jabot() {
  const s = new Art(110, 130, 55, 20); lace(s, curve([[-22, 44], [0, 50], [22, 44]], 10), 40, {wave: 12, seed: 3, base: 8}); lace(s, curve([[-28, 24], [0, 30], [28, 24]], 10), 38, {wave: 13, seed: 2, base: 13}); lace(s, curve([[-30, 0], [0, 8], [30, 0]], 10), 40, {wave: 14, seed: 1, base: 18})
  s.shape(curve(full([[0, -14], [22, -12], [30, 0], [24, 14], [0, 18]]), 7, true), {high: (x, y, d) => 16 + round(d, 10) + 2 * Math.sin(x * .6), look: x => ({c: blend(K.lace, K.lace2, .5 + .4 * Math.sin(x * .6)), g: .2, t: .3})})
  s.shape(oval(0, 6, 9, 11), {high: (x, y, d) => 30 + round(d, 5), look: (x, y) => gold(x, y)}); s.shape(oval(0, 6, 5.6, 7.4), {high: (x, y, d) => 33 + round(d, 6) * .9, look: (x, y) => ({c: blend(rgb("3a0006"), rgb("c0142a"), .5 + .5 * soft(x * .4, y * .4)), g: .97, t: .2, e: .03})}); s.hollow([[2, .5], [7, .45]]); return s
}
// Limbs run down from 0,0 (their joint) to where the next one begins.
export function sleeve() {                                  // shoulder to elbow, 128
  const s = new Art(110, 180, 55, 34), w = y => mix(41, 33, clamp(y / 128)); s.shape(curve([[0, -28], [26, -22], [39, 0], [38, 40], [34, 90], [34, 122], [26, 138], [0, 142], [-26, 138], [-34, 122], [-34, 90], [-38, 40], [-39, 0], [-26, -22]], 8, true), {high: (x, y) => 34 * Math.sqrt(Math.max(0, 1 - Math.pow(x / (w(y) + 3), 2))) - 14 * Math.pow(Math.max(0, -y - 4) / 26, 2) + crease(x, y, 1) + weave(x, y) * .7, look: (x, y) => velvet(x, y, .02, 11)})
  folds(s, [[[[-36, 2], [-12, 24], [6, 60]], [9, 4], 7], [[[36, 20], [18, 44], [-4, 78]], [10, 4], 6], [[[34, 104], [8, 96], [-22, 70]], [10, 4], 9], [[[-34, 118], [-4, 110], [24, 88]], [10, 5], 8], [[[34, 116], [10, 112], [-12, 100]], [6, 3], -8], [[[-30, 128], [2, 126], [28, 118]], 6, 6]]); s.hollow([[2, .45], [8, .55], [20, .3]]); return s
}
export function cuff() {                                    // elbow to wrist, 122, with the big turned-back cuff and lace
  const s = new Art(130, 190, 65, 34); lace(s, curve([[-34, 112], [0, 120], [34, 112]], 12), 26, {wave: 11, seed: 6, base: 14})
  s.shape(curve([[0, -26], [22, -22], [33, -4], [33, 30], [36, 62], [40, 84], [-40, 84], [-36, 62], [-33, 30], [-33, -4], [-22, -22]], 8, true), {high: (x, y) => 33 * Math.sqrt(Math.max(0, 1 - Math.pow(x / 40, 2))) - 10 * Math.pow(Math.max(0, -y) / 26, 2) + crease(x, y, 2) + weave(x, y) * .7, look: (x, y) => velvet(x, y, .02, 17)})
  folds(s, [[[[-32, 0], [-6, 12], [20, 40]], [10, 4], 8], [[[32, 4], [14, 14], [-6, 34]], [8, 3], 7], [[[-33, 18], [-14, 30], [2, 56]], [7, 3], -7], [[[33, 40], [14, 50], [-8, 66]], [8, 4], 6]])
  s.shape(curve([[-39, 58], [0, 66], [39, 58], [50, 90], [47, 118], [0, 128], [-47, 118], [-50, 90]], 8, true), {high: (x, y, d) => 9 + 41 * Math.sqrt(Math.max(0, 1 - Math.pow(x / 56, 2))) + round(d, 5) + weave(x, y) * .6, look: (x, y) => ({g: .2, c: velvet(x, y, -.12, 21).c.map((v, i) => v * [.62, .55, .75][i])})})
  braid(s, curve([[-39, 62], [0, 70], [39, 62]], 14), 2.4); braid(s, curve([[-46, 113], [0, 123], [46, 113]], 14), 2.8); braid(s, curve([[-46, 106], [0, 116], [46, 106]], 14), 1.2)
  wires(s, [[[-30, 73], [-30, 84], [-22, 92], [-22, 102]], [[-10, 76], [-10, 104]], [[12, 76], [12, 88], [20, 96]], [[32, 73], [32, 96]]]); for (const x of [-29, 0, 29]) button(s, x, 88 + 5 * Math.cos(x * .035), 4.6, s.z[s.at(x, 90)] || 40); s.hollow([[2, .45], [8, .55], [20, .3]]); return s
}
// A panel of the coat's skirt: hangs from 0,0 at the hip, its inner edge on the left. Long, heavy, torn at the hem.
export function skirt() {
  const s = new Art(200, 400, 80, 16), hem = [], r = dice(12); for (let i = 0; i <= 26; i++) { const t = i / 26; hem.push([mix(104, -66, t), 340 + 14 * Math.sin(t * 7) + (i % 2 ? 12 * r() : -14 * r())]) }
  const wave = (x, y) => { const k = clamp(y / 340), u = (x + 22 + 44 * k) / (74 + 96 * k); return Math.sin(u * 15 + Math.sin(y * .012 + u * 3) * 1.1) * (3 + 13 * k) + 26 * Math.sin(Math.PI * clamp(u)) }
  s.shape([...curve([[-22, -10], [30, -12], [52, 6], [66, 80], [84, 200], [104, 340]], 10), ...hem, ...curve([[-66, 340], [-54, 200], [-36, 80], [-22, -10]], 10)], {high: (x, y, d) => 12 + wave(x, y) + .35 * crease(y, x, 3) + weave(x, y) * .8 + round(d, 2), look: (x, y) => velvet(x, y, .03 - .1 * step(230, 350, y), 25), edge: .8})
  const edge = curve([[-20, -8], [-34, 80], [-52, 200], [-63, 326]], 14), low = curve([[-62, 312], [-20, 322], [40, 314], [97, 310]], 14); braid(s, edge, 3); braid(s, edge.map(([x, y]) => [x + 9, y]), 1.3); braid(s, low, 2.8); braid(s, low.map(([x, y]) => [x, y - 9]), 1.3)
  wires(s, [[[-46, 230], [-24, 230], [-10, 244], [-10, 288]], [[-42, 206], [-10, 206], [10, 226], [10, 292]], [[-50, 256], [-36, 256], [-30, 262], [-30, 290]], [[34, 312], [34, 250], [48, 236], [48, 206]], [[62, 308], [62, 268], [72, 258]], [[84, 306], [84, 240], [72, 228], [72, 190]], [[-34, 120], [-18, 120], [-6, 132], [-6, 176]], [[-30, 96], [0, 96], [12, 108], [12, 150]]], 1.7); s.hollow([[2, .45], [8, .5], [22, .4]]); return s
}
// The back of the coat, seen between his legs
export function tail() { const s = new Art(240, 330, 120, 16), r = dice(5), hem = []; for (let i = 0; i <= 24; i++) hem.push([mix(104, -104, i / 24), 290 + 10 * Math.sin(i) + (i % 2 ? 14 * r() : -10 * r())]); s.shape([...curve([[-70, -10], [0, -14], [70, -10]], 8), ...curve([[70, -10], [92, 140], [104, 290]], 8), ...hem, ...curve([[-104, 290], [-92, 140], [-70, -10]], 8)], {high: (x, y) => 14 * Math.sin(x * .075 + Math.sin(y * .012)) * (.4 + y / 320) + .4 * crease(y, x, 4) + weave(x, y) * .6, look: (x, y) => ({...velvet(x, y, -.1, 33), g: .34})}); s.hollow([[3, .4], [14, .6]]); return s }
// Knee breeches of dark cloth: hip to knee, 165
export function thigh() { const s = new Art(120, 220, 60, 30); s.shape(curve([[0, -26], [34, -18], [47, 20], [44, 90], [38, 150], [30, 178], [0, 186], [-30, 178], [-38, 150], [-44, 90], [-47, 20], [-34, -18]], 8, true), {high: (x, y) => 42 * Math.sqrt(Math.max(0, 1 - Math.pow(x / 52, 2))) - 16 * Math.pow(Math.max(0, y - 150) / 36, 2) + crease(x, y, 5) + weave(x, y), look: (x, y) => ({...cloth(x, y, K.n1, K.n2, 13), g: .28})}); folds(s, [[[[-42, 10], [-10, 40], [14, 90]], [11, 5], 8], [[[42, 20], [22, 60], [2, 110]], [11, 5], 7], [[[36, 150], [6, 138], [-28, 110]], [10, 5], 9], [[[-34, 160], [0, 154], [30, 136]], [8, 4], 8]]); braid(s, curve([[-31, 172], [0, 181], [31, 172]], 14), 2.6); button(s, 22, 168, 4.6, 34); s.hollow([[2, .45], [9, .5]]); return s }
// A crow's leg: knee to ankle, 165, feathery fur on top, scales below
export function shank() {
  const s = new Art(90, 200, 45, 24), p = curve([[0, -18], [20, -14], [26, 10], [21, 50], [12.5, 92], [11, 140], [14, 166], [0, 174], [-14, 166], [-11, 140], [-12.5, 92], [-21, 50], [-26, 10], [-20, -14]], 8, true), w = y => y < 60 ? mix(26, 20, clamp(y / 60)) : mix(20, 11.5, clamp((y - 60) / 40)), plate = (x, y) => { const row = y / 9.5 + .036 * Math.abs(x); return [row - Math.floor(row), Math.floor(row)] }
  s.shape(p, {high: (x, y) => 20 * Math.sqrt(Math.max(0, 1 - Math.pow(x / (w(y) + 1.5), 2))) + (y > 60 ? 3.2 * Math.sqrt(plate(x, y)[0]) : 0), look: (x, y) => { const [f, n] = plate(x, y), k = grain(n, 3, 5); return {c: blend(blend(K.h0, rgb("3b3338"), .35 + .5 * f + .2 * k), rgb("7d6a5e"), .3 * step(.7, 1, f) + .12 * k), g: .55} }})
  s.fur(s.inside(p), 1500, (x, y) => [x * .022, 1], (x, y, d, q) => y > 78 - 14 * q() ? null : {...hair(q, .8), len: 13 + 13 * q(), w: q() < .3 ? 1.7 : .9, lift: 1.6, bend: (q() - .5) * .3, g: .28}, (x, y) => -y, 3); s.hollow([[1.5, .5], [6, .45]]); return s
}
// Toes, each of three swellings and a claw; used by both feet
export function toe(s, a, b, w, z, claw = 1) {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - w * .35], l = curve([a, m, b], 12), n = long(l), dx = b[0] - m[0], dy = b[1] - m[1], q = Math.hypot(dx, dy) || 1, L = 21 * claw
  s.stroke(l, t => w * (1 - .28 * t) * (1 + .13 * Math.cos(t * 3 * Math.PI * 2)), {set: true, base: z, add: w * 1.05, look: (t, u) => { const f = (t * n / 5.4) % 1; return {c: blend(blend(K.h0, rgb("40363b"), .35 + .55 * f), rgb("8a7566"), .35 * step(.72, 1, f)).map(v => v * (.75 + .25 * Math.cos(u))), g: .55} }})
  s.stroke(curve([b, [b[0] + dx / q * L * .55, b[1] + dy / q * L * .55 - 2.5], [b[0] + dx / q * L, b[1] + dy / q * L + 4]], 8), t => w * .74 * Math.pow(1 - t, .7) + .3, {set: true, base: z + 1, add: w * .9, look: (t, u, x, y) => horn(x, y, t)})
}
const heel = (s, z) => s.shape(oval(0, 0, 14, 13), {high: (x, y, d) => z + round(d, 12), look: (x, y) => { const [p, q] = cells(x * .3, y * .3, 3); return {c: blend(K.h0, rgb("4a3f44"), Math.min(1, (q - p) * 2)), g: .5} }})
export function foot() { const s = new Art(170, 90, 85, 26); toe(s, [0, -2], [16, -14], 6, 4, .6); toe(s, [-3, 2], [-52, 18], 8, 10); toe(s, [3, 2], [50, 20], 8, 10); toe(s, [0, 4], [-20, 40], 8.6, 16); toe(s, [2, 4], [21, 41], 8.6, 15); heel(s, 16); s.hollow([[2, .5], [7, .4]]); return s }
export function footside() { const s = new Art(150, 70, 50, 30); toe(s, [-4, 2], [-26, 16], 6.6, 6, .8); toe(s, [4, 0], [44, 12], 7.4, 8, .9); toe(s, [4, 4], [54, 20], 8.4, 16); toe(s, [0, 6], [38, 27], 8, 22, .9); heel(s, 20); s.hollow([[2, .5], [7, .4]]); return s }
// The hand: its back, with fur and tendons; the inside; fingers are parts of their own, two joints and a long claw.
const hand = [[-15, -8], [15, -8], [23, 10], [27, 38], [22, 53], [0, 58], [-22, 53], [-27, 38], [-23, 10]]
export function palm() { const s = new Art(84, 84, 42, 14), p = curve(hand, 8, true); s.shape(p, {high: (x, y, d) => 4 + round(d, 14) + 3.4 * Math.max(0, Math.cos(x * .5)) * step(6, 40, y), look: (x, y) => { const [a, b] = cells(x * .3, y * .22, 5); return {c: blend(K.h0, rgb("3d3540"), Math.min(1, (b - a) * 2) * .8), g: .42} }}); s.fur(s.inside(p), 900, (x, y) => [x * .012, 1], (x, y, d, r) => r() < step(20, 52, y) * .92 ? null : {...hair(r, .9), len: 9 + 9 * r(), w: r() < .25 ? 1.4 : .8, lift: 1.3, bend: (r() - .5) * .4, g: .3}, (x, y) => -y, 6); s.hollow([[1.5, .5], [6, .4]]); return s }
export function inner() { const s = new Art(84, 84, 42, 14), line = (x, y) => step(.86, .95, ridge(x * .04, y * .05, 3, 4)); s.shape(curve(hand, 8, true), {high: (x, y, d) => 6 + round(d, 12) - 5 * Math.exp(-(x * x / 160 + (y - 30) ** 2 / 200)) - 2 * line(x, y), look: (x, y) => ({c: blend(blend(rgb("2a2026"), rgb("6b5054"), cloud(x * .08, y * .08, 3, 2)), K.h0, line(x, y) * .7), g: .5})}); s.hollow([[1.5, .5], [6, .4]]); return s }
export function finger({tip = false} = {}) {
  const L = tip ? 26 : 34, s = new Art(30, tip ? 84 : 56, 15, 10), w = y => tip ? mix(6.4, 5.2, clamp(y / L)) : 7.4 - 1.1 * Math.sin(Math.PI * clamp(y / L)), near = y => Math.min(Math.abs(y), Math.abs(y - L)), p = curve([[0, -8], [6, -5], [w(L * .5), L * .5], [w(L), L], [0, L + 6], [-w(L), L], [-w(L * .5), L * .5], [-6, -5]], 8, true)
  if (tip) s.stroke(curve([[0, L - 3], [1.5, L + 16], [-1, L + 32], [-6, L + 45]], 8), t => 5 * Math.pow(1 - t, .62) + .3, {set: true, base: 3, add: 5, look: (t, u, x, y) => horn(x, y, t)})
  s.shape(p, {high: (x, y, d) => 4 + round(d, 7) + 1.1 * Math.sin(y * 1.3) * step(9, 0, near(y)), look: (x, y) => ({c: blend(blend(K.h0, rgb("3f3640"), .4 + .4 * cloud(x * .2, y * .2, 3, 7)), rgb("6d5b60"), .4 * step(10, 2, near(y)) * (.5 + .5 * Math.sin(y * 1.3))), g: .5})})
  if (!tip) s.fur(s.inside(p), 130, (x, y) => [x * .02, 1], (x, y, d, r) => y > L * .7 ? null : {...hair(r, .8), len: 6 + 6 * r(), w: .8, lift: 1, g: .3}, (x, y) => -y, 2); s.hollow([[1.5, .5], [5, .35]]); return s
}
// Shoulder piece: brass scales with a fringe, for the arm on our right; 0,0 lies on the shoulder
export function shoulder() {
  const s = new Art(130, 90, 60, 44), r = dice(5), high = (x, y) => 16 * Math.sqrt(Math.max(0, 1 - (x * x) / 3400 - (y * y) / 1500))
  for (let i = 0; i < 46; i++) { const t = i / 45, a = mix(1.9, -.25, t), x = 4 + 44 * Math.cos(a), y = 2 + 22 * Math.sin(a) + 2, k = r(); s.stroke(curve([[x, y], [x + 2 * Math.cos(a), y + 10], [x + (4 + 2 * k) * Math.cos(a), y + 22 + 5 * k]], 6), [1.7, 1.6, 2], {set: true, base: 4 + 6 * k, add: 3, look: (t, u, X, Y) => ({c: blend(K.g0, K.g2, .3 + .3 * k + .35 * (1 - Math.abs(u)) * (.5 + .5 * Math.sin(Y * 1.6))), g: .6}) }) }
  s.shape(curve([[-46, -12], [-24, -26], [10, -27], [38, -14], [50, 4], [42, 20], [14, 27], [-14, 22], [-34, 8]], 8, true), {high: (x, y, d) => 6 + high(x, y) + 3 * round(d, 5) / 5 - 2.6 * step(.8, .97, Math.sin(Math.hypot(x + 46, y * 1.5) * .5)), look: (x, y) => gold(x, y, -.04)}); braid(s, curve([[50, 4], [42, 20], [14, 27], [-14, 22], [-34, 8]], 10), 3); s.shape(oval(-8, -4, 9, 8), {high: (x, y, d) => 24 + round(d, 5), look: (x, y) => gold(x, y, .1)}); s.hollow([[2, .5], [7, .45]]); return s
}
