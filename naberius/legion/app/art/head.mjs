// The head in the middle, seen from the front: ears, neck, jaw, mouth, skull, eyes and lids as parts of their own, so all of it can move.
// 0,0 is where the neck begins; the nose is at about -84. Measured in dots of the lower screen.
import {Art, rgb, mix, clamp, step, blend, cloud, ridge, soft, grain, cells, curve, clay, flows, round, dice} from "./brush.mjs"
const both = l => l.flatMap(e => e[0] === 0 ? [e] : [e, [-e[0], ...e.slice(1).map((v, i) => i === e.length - 2 && e.length === 7 ? -v : v)]]), arrows = l => l.flatMap(([x, y, a, b]) => x === 0 ? [[x, y, a, b]] : [[x, y, a, b], [-x, y, -a, b]])
const full = half => [...half, ...half.slice().reverse().filter(p => p[0] !== 0).map(([x, y]) => [-x, y])]
export const C = {night: rgb("07060b"), root: rgb("0d0a13"), dark: rgb("1d1826"), mid: rgb("332b40"), light: rgb("554763"), pale: rgb("7f6d8c"), warm: rgb("4a3436"), skin: rgb("3a2a33"), pink: rgb("7a4a52"), red: rgb("a3162c"), deep: rgb("3d0912"), gum: rgb("5a1822"), tooth: rgb("eadfc4"), root2: rgb("a07a48"), horn: rgb("1a151c"), nose: rgb("121015")}
// One hair's colour: mostly dark, some lighter, a few pale. k: how light it is around here
export const coat = (r, k = 1, warm = 0) => { const v = r(), t = v < .55 ? blend(C.dark, C.mid, r()) : v < .9 ? blend(C.mid, C.light, r() * k) : blend(C.light, C.pale, r() * k); return {root: blend(C.root, C.dark, r() * .6), tip: warm ? blend(t, C.warm, warm * r()) : t} }
// A fang: ivory, yellow at the root, a fine crack. From a to b, bent by bend.
export function fang(s, a, b, w, bend = 2, {z = 0, chip = 0} = {}) { const m = [(a[0] + b[0]) / 2 + bend, (a[1] + b[1]) / 2], l = curve([a, m, b], 14); s.stroke(l, t => w * Math.pow(1 - t * (1 - chip * .3), .62) + .15, {set: true, base: z, add: w * 1.1, look: (t, u, x, y) => ({c: blend(blend(C.root2, C.tooth, step(.02, .5, t + .1 * soft(x, y * .4))), [1, .97, .9], .25 * step(.5, 1, t) + .1 * soft(x * 2, y * .3)).map(v => v * (.8 + .2 * step(.0, .16, t)) * (ridge(x * .5, y * .12, 2, 5) > .93 ? .72 : 1)), g: .72, t: .12, e: 0}) }) }

const skullPath = curve(full([[0, -197], [24, -196], [46, -188], [61, -172], [67, -150], [69, -128], [65, -108], [56, -92], [49, -76], [45, -62], [36, -51], [23, -46], [10, -49], [0, -54]]), 8, true)
const skullClay = clay(both([[0, -156, 0, 63, 45, 50], [22, -165, 10, 34, 32, 44], [38, -152, 36, 29, 11, 22, -20], [50, -120, 10, 23, 30, 36], [0, -124, 48, 27, 30, 42], [0, -100, 82, 26, 26, 38], [0, -82, 108, 27, 22, 34], [21, -66, 88, 24, 21, 36, 12], [30, -84, 62, 16, 20, 30]]), 12)
const skullFlow = flows(arrows([[0, -112, 0, -1], [0, -150, 0, -1], [0, -190, .01, -1], [14, -126, .25, -1], [26, -176, .45, -1], [54, -172, .9, -.7], [40, -150, .75, -.75], [66, -140, 1, -.25], [66, -112, .95, .4], [52, -92, .85, .65], [36, -98, .95, .1], [42, -70, .9, .45], [22, -64, .8, .5], [26, -118, .8, -.5], [10, -70, .6, .5]]))
export const EYE = {x: 36, y: -138, turn: -20}
export function skull() {
  const s = new Art(210, 240, 105, 215), lid = (x, y) => { const a = EYE.turn * Math.PI / 180, X = Math.abs(x) - EYE.x, Y = y - EYE.y; return [X * Math.cos(a) + Y * Math.sin(a), -X * Math.sin(a) + Y * Math.cos(a)] }
  const high = (x, y, d) => {                             // the bone and flesh under the hair
    let z = skullClay(x, y); const X = Math.abs(x), [u, v] = lid(x, y), hole = Math.hypot(u / 20, v / 11); z -= 20 * Math.exp(-Math.pow(hole, 4) * .7)
    z += 5 * Math.exp(-Math.pow((v + 13 + u * u * .012) / 4.5, 2)) * step(30, 12, Math.abs(u)); z += 3 * Math.exp(-Math.pow((v - 11 - u * .1) / 3, 2)) * step(24, 10, Math.abs(u))          // brow and lower lid stand out
    z -= 7 * Math.exp(-(x * x) / 14) * step(-138, -168, y); z -= 4 * Math.exp(-Math.pow((X - 9 - (-150 - y) * .22) / 2.6, 2)) * step(-136, -146, y) * step(-182, -166, y)                 // furrows on the forehead: he's a thinker
    for (const k of [0, 1, 2]) z -= 2.6 * Math.exp(-Math.pow((y + 104 + k * 9 - X * .55) / 2, 2)) * step(4, 10, X) * step(30, 20, X)                                                       // wrinkles over the nose
    z -= 5 * Math.exp(-(x * x) / 5) * step(-68, -60, y); return z - 26 * Math.pow(1 - Math.min(1, d / 26), 2) }
  const path = s.inside(skullPath); s.shape(path, {high, look: (x, y) => ({c: blend(C.root, C.skin, step(60, 20, Math.hypot(x, (y + 84) * 1.2)) * .5), g: .25})})
  const scars = [[[-30, -101], [-14, -96], [4, -101], [16, -111]], [[44, -170], [40, -155], [43, -148]], [[-20, -92], [-8, -86], [2, -88]]].map(p => curve(p, 8)), near = (x, y) => { let m = 99; for (const l of scars) for (const [a, b] of l) m = Math.min(m, Math.hypot(x - a, y - b)); return m }
  s.fur(path, 15500, skullFlow, (x, y, d, r) => {
    const n = Math.hypot(x, (y + 86) * .9), X = Math.abs(x), [u, v] = lid(x, y); if (Math.hypot(u / 17.5, v / 8.5) < 1) return null; if (X < 23 && y > -98 && y < -69) return null; if (near(x, y) < 1.4 + .8 * r()) return null
    const eye = Math.hypot(u / 17.5, v / 8.5), short = step(20, 95, n), len = (4 + 15 * short + 13 * step(44, 66, X) * step(-176, -120, y) + 5 * step(-170, -192, y)) * (.7 + .6 * r()) * (eye < 1.6 ? .55 : 1), bridge = step(16, 6, X) * step(-92, -110, y) * step(-190, -150, y)
    const o = coat(r, .5 + .5 * short + (X > 50 ? .3 : 0), n < 50 ? .5 : .15); return {...o, tip: blend(o.tip, C.light, .3 * bridge * r() + (n < 60 ? .22 * r() : 0) + (v < -9 && v > -19 && Math.abs(u) < 20 ? .4 * r() : 0)), len, w: (r() < .16 ? 1.5 : .75) * (.75 + .5 * short), lift: .6 + 1.4 * short, bend: (r() - .5) * .36, g: r() < .12 ? .5 : .22, stiff: .8}
  }, (x, y) => -Math.hypot(x, y + 84) * 1.1, 3)
  for (const l of scars) s.stroke(l, t => 1.5 * Math.sin(Math.PI * Math.min(1, t + .08)) + .4, {add: -1.4, look: (t, u, x, y) => ({c: blend(C.pink, C.skin, .4 + .5 * soft(x * .8, y * .8)), g: .5, a: .85})})
  // the rims of his eyes: wet, dark, a little red inside
  for (const d of [-1, 1]) { const p = [], a = EYE.turn * Math.PI / 180; for (let i = 0; i <= 40; i++) { const t = i / 20 * Math.PI, u = 17 * Math.cos(t), v = (Math.sin(t) < 0 ? 8.4 : 7) * Math.sin(t) * (1 - .25 * Math.cos(t)); p.push([d * (EYE.x + u * Math.cos(a) - v * Math.sin(a)), EYE.y + u * Math.sin(a) + v * Math.cos(a)]) } s.shape(p, {look: () => ({c: rgb("0a0306"), g: .5}), edge: .8}); s.stroke(p, 1.7, {add: 2.4, look: (t, u, x, y) => ({c: blend(rgb("150b10"), C.gum, .35 + .4 * u), g: .85})}) }
  // the nose: leather with pores, wet
  const nose = curve(full([[0, -99], [9, -100], [18, -96], [24, -88], [22, -79], [14, -74], [7, -69], [0, -67]]), 7, true)
  s.shape(nose, {edge: 1.2, high: (x, y, d) => { const [p, q] = cells(x * .42, y * .42, 4); return 138 + round(d, 12) * .9 - 7 * Math.exp(-(x * x) / 6) * step(-90, -78, y) + .9 * Math.min(1, (q - p) * 3) }, look: (x, y) => { const [p, q] = cells(x * .42, y * .42, 4); return {c: blend(rgb("060508"), rgb("2a2229"), Math.min(1, (q - p) * 1.6) * (.6 + .4 * soft(x * .2, y * .2))), g: .9} }})
  for (const d of [-1, 1]) { const hole = curve([[5, -83], [11, -87], [18, -85.6], [21, -80], [17, -79.6], [13, -81], [8, -78.4]].map(([x, y]) => [d * x, y]), 6, true); s.shape(hole, {edge: 2.2, high: (x, y, d) => 142 - 9 * Math.min(1, d / 2.2), look: () => ({c: rgb("020103"), g: .35})}) }
  s.stroke([[0, -73], [0, -66], [0, -58]], 1.5, {add: -4, look: () => ({c: rgb("060308"), g: .4})})
  // lips: a dark wet edge, then the fangs that hang over them
  for (const d of [-1, 1]) {
    const lip = curve([[0, -57], [7, -51], [18, -47.6], [31, -50], [41, -59], [47, -71]].map(([x, y]) => [d * x, y]), 9); s.stroke(lip, [2.4, 3, 3.2, 3, 2.2, 1.2], {add: 3.4, look: (t, u, x, y) => ({c: blend(rgb("0b070b"), C.gum, .16 + .25 * soft(x * .4, y * .4)), g: .72})})
    fang(s, [d * 20.4, -51], [d * 17.6, -24], 4.1, d * 1.5, {z: 98, chip: d > 0 ? 1 : 0}); for (const [x, l] of [[10.6, 6], [6, 4.4], [2, 4]]) fang(s, [d * x, -52.4 + (x < 4 ? -2 : 0)], [d * x * .98, -52 + l], 1.7, 0, {z: 100}); fang(s, [d * 31, -52], [d * 30, -43], 2.4, 0, {z: 78}); fang(s, [d * 37, -56], [d * 36.4, -49], 2, 0, {z: 66})
    const r = dice(9 + d); s.zero = Float32Array.from(s.z, (z, i) => s.a[i] > .3 ? z : -1e9); for (let i = 0; i < 26; i++) s.hair(d * (20.4 + 5 * (r() - .5)), -54 + 2 * r(), () => [d * .15, 1], {len: 3 + 3 * r(), w: .7, lift: 1, ...coat(r, .6)})          // gums hide under a few hairs
    for (let i = 0; i < 11; i++) { const x = d * (12 + 15 * r()), y = -73 + 14 * r(), n = s.at(x, y); if (n >= 0) s.stroke([[x, y], [x + .1, y]], .9, {add: -1, look: () => ({c: rgb("050407"), g: .4})}); s.hair(x, y, a => [d, -.1 + .02 * (Math.abs(a) - 20) + .3 * (i % 3 - 1)], {len: 38 + 34 * r(), w: .42, lift: 7, stiff: .97, root: C.mid, tip: C.pale, g: .6, drop: .2}) }        // whiskers
  }
  s.hollow([[1.5, .55], [6, .45], [20, .35]]); return s
}
// An ear. notch: something has bitten a piece out of it. 0,0 is its root.
export function ear({notch = 0, seed = 1} = {}) {
  const s = new Art(80, 124, 38, 110), hem = [[-17, 6], [-23, -22], [-23, -52], [-17, -78], [-8, -97], [-3, -101], [5, -90], ...(notch ? [[9, -80], [4, -74], [9, -69], [14, -64]] : [[12, -72]]), [18, -52], [23, -28], [24, 4]], p = curve(hem, 8, true), f = s.inside(p)
  s.shape(f, {high: (x, y, d) => round(d, 9) - 5 * step(4, 14, d), look: () => ({c: C.root, g: .3, t: .2})})
  const inner = curve([[-10, 4], [-15, -24], [-15, -52], [-10, -74], [-4, -88], [1, -78], [8, -58], [13, -32], [14, 4]], 8, true)
  const vein = (x, y) => Math.pow(ridge(x * .06 + .02 * y, y * .035, 3, seed), 9)
  s.shape(inner, {edge: 5, high: (x, y, d) => 4 - 9 * step(0, 14, d) + 2 * vein(x, y) + .8 * soft(x * .3, y * .1), look: (x, y, d) => ({c: blend(blend(C.red, C.deep, .15 + .75 * step(-50, 0, y) + .3 * (cloud(x * .08, y * .05, 3, seed) - .5)), rgb("d2584f"), .5 * vein(x, y)), g: .42, t: .85})})
  const out = (x, y) => [x * .012 + (x > 0 ? .25 : -.25), -1 + .3 * step(-60, -96, y)], skin = s.inside(inner)
  s.fur(f, 2600, out, (x, y, d, r) => { const i = Math.floor((x + s.ox) * s.S) - skin.x0, j = Math.floor((y + s.oy) * s.S) - skin.y0, deep = i >= 0 && j >= 0 && i < skin.w && j < skin.h ? skin.d[j * skin.w + i] / s.S : 0; if (deep > 1.5 + 2 * r()) return null; return {...coat(r, .8), len: 9 + 9 * r(), w: r() < .2 ? 1.3 : .7, lift: 1.2, bend: (r() - .5) * .4, g: .25, t: .1} }, (x, y) => y * -.2, seed)
  // long soft hairs growing out of the inside
  s.zero = Float32Array.from(s.z, (z, i) => s.a[i] > .3 ? z : -1e9); const r = dice(seed + 5); for (let i = 0; i < 150; i++) { const side = r() < .5 ? -1 : 1, y = -4 - 50 * r() * r(); s.hair((side < 0 ? -14 : 13) + 5 * (r() - .5), y, () => [-side * (.5 + .3 * r()), -1], {len: 16 + 16 * r(), w: .65, lift: 4, stiff: .95, root: C.dark, tip: blend(C.light, C.pale, r()), g: .4, t: .3, a: .9}) }
  s.hollow([[2, .5], [9, .5]]); return s
}
// The inside of his mouth, and the lower jaw in front of it.
export function mouth() { const s = new Art(90, 84, 45, 66); s.shape(curve(full([[0, -62], [30, -60], [38, -44], [30, -14], [14, -2], [0, 0]]), 8, true), {edge: 2, high: (x, y, d) => 20 - round(d, 16), look: (x, y) => ({c: blend(rgb("120206"), C.gum, step(-10, -60, y) * .5 + .3 * soft(x * .1, y * .3)), g: .6})}); const tongue = curve(full([[0, -46], [13, -44], [17, -26], [13, -10], [0, -5]]), 8, true); s.shape(tongue, {edge: 1.5, high: (x, y, d) => 30 + round(d, 12) - 4 * Math.exp(-x * x / 5) + .8 * soft(x * .9, y * .9), look: (x, y) => ({c: blend(rgb("7c1f2c"), rgb("b4474f"), soft(x * .5, y * .5) * .6), g: .78, t: .3})}); s.hollow(); return s }
export function jaw() {
  const s = new Art(110, 80, 55, 72), p = curve(full([[0, -55], [22, -55], [34, -60], [37, -48], [29, -33], [16, -23], [0, -20]]), 8, true), f = s.inside(p)
  s.shape(f, {high: (x, y, d) => 52 + round(d, 14) * 1.6 - Math.abs(x) * .3, look: () => ({c: C.root, g: .3})})
  s.fur(f, 2300, (x, y) => [x * .035, 1], (x, y, d, r) => y < -50 ? null : {...coat(r, .7, .3), len: 6 + 9 * r() + 5 * step(-34, -24, y), w: r() < .2 ? 1.4 : .75, lift: 1.4, bend: (r() - .5) * .6, g: .35}, (x, y) => -y, 5)
  s.stroke(curve([[-35, -58], [-22, -54], [0, -53], [22, -54], [35, -58]], 8), 2.6, {add: 3, look: (t, u, x, y) => ({c: blend(rgb("0c0609"), C.gum, .3 + .3 * soft(x * .4, y)), g: .75})})
  for (const d of [-1, 1]) { fang(s, [d * 13.4, -53], [d * 14.6, -71], 3, d * 1, {z: 74}); for (const x of [3, 7.4]) fang(s, [d * x, -54], [d * x, -60], 1.6, 0, {z: 76}) }
  s.hollow([[1.5, .5], [7, .45]]); return s
}
// The eye: a wet ball, dark red with a slit, hot at the rim. And the lid that shuts over it.
const almond = (a, b, c) => { const p = []; for (let i = 0; i < 40; i++) { const t = i / 20 * Math.PI; p.push([a * Math.cos(t), (Math.sin(t) < 0 ? b : c) * Math.sin(t) * (1 - .25 * Math.cos(t))]) } return p }
export function eye() {
  const s = new Art(40, 26, 20, 13)
  s.shape(almond(17, 8.4, 7), {edge: .8, high: (x, y) => 14 * Math.sqrt(Math.max(0, 1 - (x * x) / 420 - (y * y) / 300)), look: (x, y, d) => { const R = Math.hypot(x + 1, y), a = Math.atan2(y, x + 1), ray = soft(a * 9 + 40, R * .25, 2), iris = step(12.4, 11.2, R), rim = Math.exp(-Math.pow((R - 9.6) / 1.9, 2)), pupil = step(1.2, .2, Math.abs(x + 1) - 2.1 * Math.sqrt(Math.max(0, 1 - y * y / 64))); let c = blend(rgb("2a0207"), rgb("e0182c"), iris * (.25 + .5 * ray + .5 * rim)); c = blend(c, rgb("ff8a5c"), iris * rim * .55 * ray); c = blend(c, rgb("030002"), pupil * iris); if (!iris) c = rgb("1c0409"); return {c: c.map(v => v * (.35 + .65 * step(0, 3, d)) * (y < -4.6 ? .55 : 1)), g: .97, e: iris * (1 - pupil) * (.32 + .5 * rim) * step(0, 2.4, d)} }})
  return s
}
export function lid() {
  const s = new Art(48, 30, 24, 15), f = s.inside(almond(18.4, 9.6, 7.4))
  s.shape(f, {high: (x, y) => 14 * Math.sqrt(Math.max(0, 1 - (x * x) / 460 - (y * y) / 340)) + 2, look: () => ({c: C.dark, g: .35})}); s.fur(f, 420, () => [.25, -1], (x, y, d, r) => y > 4.6 ? null : {...coat(r, .6), len: 3 + 3 * r(), w: .7, lift: .8, g: .35}, (x, y) => y, 4)
  s.stroke(curve([[-18, 1], [-9, 6], [2, 7], [12, 4.6], [18, 0]], 8), 1.5, {add: 1.5, look: () => ({c: rgb("0a0508"), g: .6})}); s.hollow([[1.5, .5]]); return s
}
// Neck and mane: long hair that stands up and splits into wet points.
export function mane() {
  const s = new Art(280, 230, 140, 160), f = s.inside(curve(full([[0, -128], [40, -132], [70, -120], [86, -92], [96, -62], [104, -30], [100, 0], [84, 24], [56, 40], [26, 48], [0, 50]]), 8, true))
  s.shape(f, {high: (x, y, d) => round(d, 60) * .7 + 10 * cloud(x * .03, y * .03, 3), look: () => ({c: C.root, g: .25})})
  const flow = flows(arrows([[0, -100, 0, 1], [0, 30, 0, 1], [30, -60, .3, 1], [60, -100, .95, .25], [84, -70, 1, .45], [92, -20, .75, .8], [60, 10, .45, 1], [40, -110, .8, .1], [30, 30, .2, 1]])), lock = (x, y) => cells(x * .06, y * .045, 7)
  s.fur(f, 9500, (x, y) => { const [u, v] = flow(x, y), l = Math.hypot(u, v), w = (lock(x, y)[2] % 7 - 3) * .09; return [u / l - v / l * w, v / l + u / l * w] }, (x, y, d, r) => { const [p, q, id] = lock(x, y), edge = q - p; if (edge < .05 && r() < .6) return null; const o = coat(r, .5 + .8 * ((id >>> 0) % 5) / 5 + .5 * Math.min(1, edge)); return {...o, tip: blend(o.tip, C.pale, .35 * Math.min(1, edge * 1.4) * r()), len: 20 + 22 * r() + (d < 16 ? 10 : 0), w: r() < .25 ? 2 : r() < .5 ? 1.1 : .7, lift: 1.4 + 5 * Math.min(1, edge * 1.6), bend: (r() - .5) * .22, g: r() < .15 ? .55 : .24, stiff: .9} }, (x, y) => -y - Math.abs(x) * .35, 8)
  s.hollow([[2, .5], [10, .5], [30, .35]]); return s
}
