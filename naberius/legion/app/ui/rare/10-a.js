// The same cave, much later: the roof has come down over it, the moon looks in, moss lies on everything. 384 x 216 points, the whole big screen.
// Worked out without a graphics chip, once for each state it can be in; after that only what moves is lit anew.
import {MAT as M, Sheet, smooth, soft, cloud, grain} from "../paint.js"
import {MATS, palette} from "../light.js"
import {cave, carve} from "../cave.js"
import {chair} from "../chair.js"
import {MARKS} from "../marks.js"
import {moon as disc} from "./02-a.js"
export const UW = 384, UH = 216, UX = 192, UG = 190
const OFF = UX - 124, FLOOR = 158, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, R = Math.round, wob = (x, k, s = 0) => (cloud(x * k + s, s * 3.7 + 1.3) - .5) * 2
const abgr = h => (0xff000000 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0
const MIX = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5)
// By the moon alone: eight steps from "nobody sees it" to "the moon is right on it". What isn't here is as in the pale light below
export const G = {sky: 60, bone: 61, bark: 62, leaf: 63, dust: 64, rag: 65, beard: 66, gem: 67}
const TONES = {
  [G.sky]: "07060c 0b0a12 100f1a 171524 201e31 2c2942 3d3957 57527a", [G.bone]: "0c0a10 1c1a22 322e39 504a57 777080 a59dab d2cbd3 f7f2ec", [G.bark]: "08080c 121118 201e27 34313d 4e4956 6e6776 958d9c c4bbc6",
  [G.leaf]: "050706 0a0e0d 121917 1b2623 293733 3c4d47 57685f 7f8f83", [G.dust]: "0a0910 13111a 1f1c28 2e2a39 413c4f 5a5469 7a7389 a59db2", [G.rag]: "07050a 100a11 1b1019 2a1722 3d202e 56303f 784a57 a5737c",
  [M.rock]: "050409 0a0910 121019 1b1823 28232f 393241 544b5a 7d7282", [M.fossil]: "07060b 0f0d14 1b1821 2c2833 443e4b 645c6b 8f8593 c2b8c2", [M.moss]: "050706 0a0e0d 121917 1c2723 2a3833 3d4e47 58695f 7f8f82", [M.wood]: "050409 0b0910 14111a 211c26 322b37 483f4d 685d6c 948798",
  [M.gold]: "0a0809 171215 2a2324 443a37 645650 8a7a6e b5a493 e0d2bd", [M.mist]: "07060c 0b0a12 110f19 191722 24212f 332f40 484356 676077", [M.dark]: "020204 040306 060509 09080d 0e0c13 15121b 1f1b26 2d2835", [M.groove]: "020204 040306 07060a 0b0a10 121019 1b1824 282434 3b364a",
  [M.rim]: "0a0910 131119 201d28 332e3c 4c4556 6d6478 958b9f c6bcce"}
const STAR = ["2a2838", "5c5870", "9c97ac", "e8e4ee"].map(abgr), MOON = ["6d6780", "938ba0", "bdb5bf", "ded7d6", "f6f0e2", "fffdf4"].map(abgr)
export const inks = more => { const o = new Uint32Array(80 * 8), p = palette(), v = new Uint32Array(p.buffer, 0, MATS * 2 * 8); for (let m = 0; m < MATS; m++) for (let i = 0; i < 8; i++) o[m * 8 + i] = v[(m + MATS) * 8 + i]; for (const t of [TONES, more || {}]) for (const [m, l] of Object.entries(t)) l.split(" ").forEach((h, i) => { o[m * 8 + i] = abgr(h) }); return o }
export const INK = inks()
// ---- what the light does. The moon stands over the hole in the roof and its light falls to the right and down onto the chair
export const DISC = [103, 17, 13], FROM = [140, -26], ONTO = [UX + 10, 190]
const ray = (x, y, x0, y0, x1, y1, w0, w1, soft_) => { const k = clamp((y - y0) / (y1 - y0), 0, 1.3), u = (x - lerp(x0, x1, k)) / lerp(w0, w1, k), d = Math.abs(u); if (d >= 1 + soft_) return 0; const e = clamp((1 + soft_ - d) / (2 * soft_)); return e * e * (3 - 2 * e) }
export const beam = (x, y) => { const k = clamp((y + 20) / 210), u = (x - lerp(FROM[0] + 4, ONTO[0], k)) / lerp(46, 78, k), b = ray(x, y, FROM[0] + 4, -20, ONTO[0], 190, 46, 78, .26) * (.86 + .3 * (soft(u * 3.2 + 20, 3) - .5) + .12 * (soft(u * 9 + 50, 7) - .5)); return Math.max(b, .95 * ray(x, y, 214, -10, 279, 118, 3, 13, .5) * clamp((168 - y) / 40)) }          // a broad one, and a thin one through a crack
// Worked out once for every point, piece by piece
let B = null
export function* shines() { if (B) return; const b = new Float32Array(UW * UH); for (let y = 0, i = 0; y < UH; y++) { for (let x = 0; x < UW; x++, i++) b[i] = beam(x, y); if (y % 16 === 15) yield } B = b }
const shine = (x, y) => (B ? B[y * UW + x] : beam(x, y))
export const inBeam = shine
const level = (x, y, nx, ny, lift, air, carve = .5) => {
  const b = shine(x, y), dx = FROM[0] - 26 - x, dy = FROM[1] - 60 - y, d = Math.sqrt(dx * dx + dy * dy + 9000), nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny))), n = Math.max(0, (nx * dx + ny * dy + nz * 95) / d)
  return (.19 + .08 * nz + b * (.2 + .86 * n) + .1 * n) * 7 + (air || 0) * b * lerp(1, .5, clamp(y / 200)) + lift * carve + MIX[(y & 3) * 4 + (x & 3)] * .5
}
// ---- moss: where something faces up and has stood long enough. It hangs a little over the edge
function mossy(s, much, seed, from = 0, not = null) {
  const {w, h, data} = s, at = (x, y) => (y * w + x) * 4; for (let x = 0; x < w; x++) for (let y = h - 1; y >= 0; y--) { const i = at(x, y); if (!data[i + 3] || data[i] === M.dark || data[i] === M.moss) continue; if (not && not(x - s.ox, y - s.oy)) continue; const up = 1 - data[i + 2] / 127.5, open = !y || !data[at(x, y - 1) + 3], X = x - s.ox + from, t = cloud(X * .075 + seed, (y - s.oy) * .1 + seed * 2, 3); if (up * .5 + (open ? .28 : 0) + (t - .5) * 1.5 < 1 - much) continue
    const long = open ? 1 + Math.floor(3.4 * grain(x + seed, y >> 2) * much + 2 * (t > .6)) : 1; for (let k = 0; k < long && y + k < h; k++) { const j = at(x, y + k); if (!data[j + 3]) break; if (data[j] === M.dark) break; data[j] = M.moss; data[j + 1] = clamp(data[j + 1] + 40 * (grain(x, y + k) - .5), 0, 255); data[j + 2] = Math.min(data[j + 2], 92 + 22 * k); data[j + 3] = clamp(128 + 16 * ((k ? -.4 * k : .5) + 1.3 * (grain(x + 3, y + k) - .5)), 1, 255) } } return s
}
// A block of the old roof on the floor. 0,0 is the middle of where it lies
function block(s, x, y, w, h, seed) {
  const g = i => grain(i, seed), p = [[-w * (.5 + .08 * g(1)), 0], [-w * (.46 - .1 * g(2)), -h * (.5 + .2 * g(3))], [-w * (.2 + .1 * g(4)), -h * (.92 + .1 * g(5))], [w * (.12 + .16 * g(6)), -h], [w * (.4 + .08 * g(7)), -h * (.6 + .2 * g(8))], [w * (.52 + .06 * g(9)), 0], [w * .3, h * .12], [-w * .3, h * .14]].map(([a, b]) => [x + a, y + b])
  s.group(() => { s.poly(p, M.rock, {flat: true, tilt: [.35, .2], lift: -.6}); const c = [x + w * (.05 + .1 * g(10)), y - h * (.5 + .16 * g(11))]; s.poly([p[1], p[2], p[3], c], M.rock, {flat: true, tilt: [-.25, -.85], lift: .5}); s.poly([p[0], p[1], c, p[7]], M.rock, {flat: true, tilt: [-.7, -.1], lift: .1}); s.poly([p[3], p[4], c], M.rock, {flat: true, tilt: [.55, -.5], lift: .1}); s.line([p[1], c, p[4]], 1, M.rock, {lift: -1.8}) }, M.dark, -2)
}
// The edge of what's left of the roof, seen from below: from here up it's gone
const gap = x => { const u = (x - 158) / 88; if (Math.abs(u) >= 1) return -9; return 40 * Math.pow(1 - u * u, .6) + 5 * wob(x, .11, 3) + 2.5 * wob(x, .45, 5) }
// The far side of the hole, over which one sees the sky
const brink = x => 25 + 5 * wob(x, .05, 21) + 3 * wob(x, .23, 22) + Math.exp(-(((x - 106) / 26) ** 4)) * (3.4 - .3 * (x - 94) + 2.4 * wob(x, .42, 26) - (x > 95 && x < 124 ? [0, 1, 3, 1, 0, 0, 2, 0, 0, 0, 1, 2, 4, 2, 1, 0, 0, 0, 1, 0, 1, 3, 5, 3, 1, 0, 0, 1, 2][R(x) - 95] || 0 : 0))
// ---- everything that never moves, in five layers laid into one
export function* old() {
  const all = new Sheet(UW, UH), c = cave(248, UH, {cx: 124, floorY: FLOOR, groundY: UG}); carve(c.rock, c.slab, MARKS.seere.strokes); yield
  const D = all.data, put = (i, d, j) => { D[i] = d[j]; D[i + 1] = d[j + 1]; D[i + 2] = d[j + 2]; D[i + 3] = d[j + 3] }, over = (p, keep) => { for (let y = 0; y < UH; y++) for (let X = 0; X < p.w; X++) { const x = X - p.ox + OFF, j = (y * p.w + X) * 4; if (x < 0 || x >= UW || !p.data[j + 3] || keep && !keep(x, y, p.data[j])) continue; put((y * UW + x) * 4, p.data, j) } }
  const depth = new Uint8Array(UW * UH), mark = (v, f) => { const was = new Uint8Array(D); f(); for (let i = 0; i < depth.length; i++) { const j = i * 4; if (D[j] !== was[j] || D[j + 1] !== was[j + 1] || D[j + 2] !== was[j + 2] || D[j + 3] !== was[j + 3]) depth[i] = v } }
  mark(1, () => over(c.far, (x, y) => y > brink(x))); mark(2, () => over(c.mid, (x, y, m) => y > brink(x) + 2 || m === M.fossil)); yield
  mark(3, () => over(c.rock, (x, y, m) => y > gap(x) || m === M.fossil)); yield
  // beyond the walls he had there's only more rock, and it's dark
  const stone = (x, y, size, seed) => { const gx = Math.floor(x / size), gy = Math.floor(y / size); let a = 1e9, b = 1e9, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const u = gx + i, v = gy + j, d = Math.hypot(x - (u + .15 + .7 * grain(u + seed, v)) * size, (y - (v + .15 + .7 * grain(v, u + seed + 31)) * size) * 1.15); if (d < a) { b = a; a = d; id = u * 57 + v * 131 + seed } else if (d < b) b = d } return [b - a, grain(id, 3) - .5, grain(id, 8) - .5, grain(id, 5)] }
  const rock = (x, y, nx, ny, lift, size = 13, seed = 21) => { const [cr, a, b, t] = stone(x + 3 * soft(x * .2, y * .2), y, size, seed); all.put(x, y, M.rock, nx + a, ny + b * .8 - (cr < 1 ? .3 : 0), lift + (t - .5) * .9 + (cr < 1 ? -1.4 : cr < 2 ? .3 : 0)) }
  mark(3, () => { for (let y = 0; y < UH; y++) for (let x = 0; x < UW; x++) { const side = x < UX ? 1 : -1, e = side > 0 ? 62 + 5 * wob(y, .06, 4) : 322 + 5 * wob(y, .06, 5), out = side > 0 ? e - x : x - e; if (out > 0 && y > gap(x)) rock(x, y, side * clamp(1 - out / 10) * .8, 0, -.3 - .3 * clamp(out / 30)) }
    for (let x = 0; x < UW; x++) { const y0 = FLOOR + 6 + 2 * wob(x, .07, 14), side = x < 74 || x > 310; if (side) for (let y = R(y0 + 6 * clamp(1 - Math.abs(x < UX ? x - 74 : x - 310) / 40)); y < UH; y++) { const [cr, a, b, t] = stone(x * .8, y * 2.4, 13, 41); all.put(x, y, M.rock, a * .8, -.62 + b * .5, (cr < 1.4 ? -1.3 : 0) - .2 + (t - .5) * .8) } } }); yield
  // what fell: blocks of the roof, and one of the ribs' own ends
  mark(4, () => { for (const [x, y, w, h, k] of [[74, 172, 40, 26, 3], [108, 170, 22, 13, 8], [48, 182, 38, 24, 5], [92, 186, 30, 17, 12], [306, 172, 26, 15, 6], [334, 182, 44, 27, 9], [298, 190, 17, 9, 15], [118, 200, 15, 8, 20]]) block(all, x, y, w, h, k)
    all.group(() => { const p = smooth([[36, 196], [58, 176], [84, 168], [112, 172], [130, 182]], 6, false); all.line(p, p.map((_, i) => 9 - i * .14), M.fossil, {tone: (x, y, t) => (soft(x * .2, y * .2) > .64 ? -.8 : 0)}); all.poly([[126, 178], [135, 181], [131, 184], [136, 187], [128, 187]], M.fossil, {puff: 3, lift: -.4}) }, M.dark, -2) }); yield
  mossy(all, .5, 7, 0, (x, y) => depth[y * UW + x] < 2 || Math.hypot((x - UX) / 46, (y - 190) / 13) < 1 || depth[y * UW + x] === 2 && y < 60); yield
  // roots and creepers that hang in from above
  mark(4, () => { for (const [x, l, k] of [[72, 46, 1], [80, 30, 2], [88, 18, 3], [226, 34, 4], [233, 58, 5], [240, 40, 6], [247, 66, 7], [255, 28, 8], [136, 14, 9], [262, 44, 10]]) { const y = Math.max(0, gap(x) - 3), p = []; for (let i = 0; i <= 6; i++) p.push([x + 2.4 * wob(i, .7, k) + (i > 4 ? .8 * wob(i, 1, k + 3) : 0), y + l * i / 6]); all.line(smooth(p, 4, false), [2, 1.6, 1.4, 1, 1], G.bark, {lift: -.4}); for (let i = 1; i < 6; i++) if (grain(i, k) > .35) { const [a, b] = p[i], d = grain(i, k + 9) > .5 ? 1 : -1; all.line([[a, b], [a + d * 3, b + 1], [a + d * 4.4, b + 3]], [1, 1.6, 1], G.leaf, {lift: .6}) } } }); yield
  // and quite near, black: the stones one looks past, with grass on them
  mark(5, () => { for (let x = 0; x < UW; x++) { const d = Math.abs(x - UX) / UX, e = UH - 1 - 44 * Math.pow(clamp((d - .52) / .48), 1.4) - 5 * wob(x, .09, 17) * clamp((d - .4) * 3) - 2 * wob(x, .35, 18); for (let y = Math.max(0, R(e)); y < UH; y++) { const [cr, a, b] = stone(x, y, 11, 61); all.put(x, y, M.dark, a, -.6 * clamp(1 - (y - e) / 3) + b * .4, -1 + 2.2 * clamp(1 - (y - e) / 2) - (cr < 1 ? 1 : 0)) } if (d > .5 && grain(x, 4) > .45) { const h = 3 + 7 * grain(x, 6); all.line([[x, e + 1], [x + 2 * (grain(x, 7) - .5), e - h * .6], [x + 5 * (grain(x, 8) - .5), e - h]], 1, G.leaf, {lift: -1.6}) } }
    for (const side of [-1, 1]) for (let y = 0; y < UH; y++) { const e = 20 + 26 * Math.pow(Math.abs(y - 120) / 120, 1.7) + 4 * wob(y, .07, 30 + side) + 2 * wob(y, .3, 33 + side); for (let i = 0; i < e; i++) { const x = side < 0 ? i : UW - 1 - i, [cr, a, b] = stone(x, y, 12, 71); all.put(x, y, M.dark, -side * .6 * clamp(1 - (e - i) / 4) + a * .5, b * .5, -.8 + 2 * clamp(1 - (e - i) / 2) - (cr < 1 ? 1 : 0)) } } }); yield
  return {all, depth, rows: c}
}
export const grown = (s, much, seed, not) => mossy(s, much, seed, 0, not)
// The whole of it, lit, row by row. what: sheets that stand in it, each [sheet, x, y, {flip, air}]
export function* lights(base, stars = true) {
  const o = new Uint32Array(UW * UH), {all: {data: d}, depth} = base; for (let y = 0, i = 0; y < UH; y++) { for (let x = 0; x < UW; x++, i++) { const j = i * 4; if (d[j + 3]) { const f = depth[i], v = f === 1 ? (d[j + 3] - 128) / 16 * .7 + 1.2 + 3.4 * shine(x, y) * lerp(1, .45, y / UH) + MIX[(y & 3) * 4 + (x & 3)] * .5 : level(x, y, d[j + 1] / 127.5 - 1, d[j + 2] / 127.5 - 1, (d[j + 3] - 128) / 16, f === 2 ? 3 : f === 3 ? 2 : f === 5 ? -.4 : .4); o[i] = INK[d[j] * 8 + clamp(v | 0, 0, 7)]; continue }
    const r = Math.hypot(x - DISC[0], y - DISC[1]), v = 1.6 + 3.6 / (1 + r * r / 900) + 1.2 * cloud(x * .03, y * .09, 3) - .5 + MIX[(y & 3) * 4 + (x & 3)] * .8; o[i] = INK[G.sky * 8 + clamp(v | 0, 0, 7)]; if (stars && r > 24 && grain(x * 3 + 7, y * 5) > .985) o[i] = STAR[1 + Math.floor(2.99 * grain(x, y))] } if (y % 24 === 23) yield }
  for (let y = 0; y < DISC[1] + 32; y++) for (let x = DISC[0] - 42; x < DISC[0] + 43; x++) { const k = y * UW + x, u = Math.hypot(x - DISC[0], y - DISC[1]) - DISC[2]; if (d[k * 4 + 3] || u < -1) continue; const v = 7.1 - .62 * Math.max(0, u) ** .62 + MIX[(y & 3) * 4 + (x & 3)] * .9; if (v > 3) o[k] = INK[G.sky * 8 + clamp(v | 0, 0, 6)] }          // its light in the air close round it
  { const p = disc(-14, DISC[2]); for (let j = 0; j < p.n; j++) for (let i = 0; i < p.n; i++) { const v = p.o[j * p.n + i], x = DISC[0] + i - p.m, y = DISC[1] + j - p.m, k = y * UW + x; if (v !== 255 && y >= 0 && !d[k * 4 + 3]) o[k] = MOON[v] } } return o
}
export const lit = (base, what = [], stars = true) => { const g = lights(base, stars); let r = g.next(); while (!r.done) r = g.next(); for (const w of what) lay(r.value, ...w); return r.value }
// One piece laid in, lit as it stands there. dim: so much darker, eyes: how far they glow, whatever the light does, carve: how deep what is drawn in goes, a fold or the gap between two fingers
export function lay(o, p, X, Y, {flip = false, ink = INK, air = 0, dim = 0, mask = null, under = null, k = 9, eyes = 5, carve = .5} = {}) {
  const d = p.data, born = p.born; X = R(X); Y = R(Y); for (let b = 0; b < p.h; b++) { const y = Y + b - p.oy; if (y < 0 || y >= UH) continue; for (let a = 0; a < p.w; a++) { const i = (b * p.w + a) * 4; if (!d[i + 3] || born && born[i >> 2] > k) continue; const x = X + (flip ? p.ox - a - 1 : a - p.ox); if (x < 0 || x >= UW || under && !under(x, y)) continue; const v = level(x, y, (d[i + 1] / 127.5 - 1) * (flip ? -1 : 1), d[i + 2] / 127.5 - 1, (d[i + 3] - 128) / 16, air, carve) - dim, m = d[i]; o[y * UW + x] = ink[m * 8 + (m === M.eye ? eyes : clamp(v | 0, 0, 7))]; if (mask) mask[y * UW + x] = 1 } } return o
}
// ---- his bones. 0,0 is the ground between his feet, as in all drawings of him
const turned = (deg, x, y, d = 1) => { const a = deg * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); return p => p.map(([u, v]) => [x + d * (u * c - v * n), y + u * n + v * c]) }
// From the front, the snout towards us and down: the brow, two arches at the sides with the eyes' holes behind them, the long nose, and at its end the hole of it, the two long teeth and the small ones between
export function front(s, x, y, deg = 0) {
  const t = turned(deg, x, y), B = G.bone; s.group(() => {
    for (const d of [-1, 1]) s.line(t(smooth([[d * 8.4, -12], [d * 13, -10.4], [d * 14.4, -6], [d * 12, -1], [d * 7, 3.4]], 4, false)), [2.4, 2.8, 2.8, 2.4], B, {lift: -.2})          // the arch of the cheek
    s.poly(t(smooth([[-9, -12], [-8.6, -17], [-6, -21.6], [0, -23.4], [6, -21.6], [8.6, -17], [9, -12], [7.6, -4], [6.8, 3], [6.8, 10], [5.8, 14.6], [0, 16.4], [-5.8, 14.6], [-6.8, 10], [-6.8, 3], [-7.6, -4]], 3)), B, {puff: 7, lift: .3})
  }, M.dark, -2)
  for (const d of [-1, 1]) { s.poly(t(smooth([[d * 4.4, -10], [d * 8.6, -12.4], [d * 11.6, -9.4], [d * 10, -4.4], [d * 6, -4.4]], 3)), M.dark, {flat: true, lift: -2}); s.line(t([[d * 3.4, -11.6], [d * 9, -14.2]]), 1.4, B, {lift: 1.6}); s.dot(...t([[d * 5, 5]])[0], M.dark, 0) }
  s.poly(t(smooth([[-3, 9], [0, 7.4], [3, 9], [2.6, 13], [0, 14.4], [-2.6, 13]], 3)), M.dark, {flat: true, lift: -2}); s.line(t([[0, 9], [0, 13]]), 1, B, {lift: -2.4}); s.line(t([[0, -24], [0, -13], [.4, 3]]), 1, B, {lift: -1.5})          // the seam over the head
  for (const d of [-1, 1]) s.line(t([[d * 5.4, 13], [d * 6.2, 17.6], [d * 5.4, 22]]), [2.8, 2.4, 1], B, {lift: 1.4}); for (const a of [-3, -1, 1, 3]) s.line(t([[a, 17], [a, 19.4]]), 1, B, {lift: a % 3 ? .8 : 0})
}
// From the side, it looks to the left: the crest behind, the eye's hole, the arch under it, the long upper jaw. The lower one hangs, or it's gone. d: -1 to the right
export function profile(s, x, y, deg, d = 1, jaw = 16) {
  const t = turned(deg, x, y, d), B = G.bone, j = p => t(p.map(([a, b]) => { const c = Math.cos(jaw * Math.PI / 180), n = Math.sin(-jaw * Math.PI / 180), u = a - 3, v = b - 4; return [3 + u * c - v * n, 4 + u * n + v * c] }))
  if (jaw) s.group(() => { s.line(j([[4, 1], [3, 6], [-3, 8], [-14, 8.4], [-24, 6.6]]), [3, 4, 4, 3.4, 2.4], B, {lift: -.8}); s.line(j([[-23, 6], [-24, 1.4]]), [2, 1], B, {lift: 1}); for (const a of [-19, -16, -13, -10]) s.line(j([[a, 6.6], [a - .4, 4.6]]), 1, B, {lift: .4}) }, M.dark, -2)
  s.group(() => {
    s.poly(t(smooth([[8, 1], [11.6, -4], [12.4, -11], [8, -14.4], [1, -15.4], [-5, -14], [-10, -10.6], [-17, -8.4], [-24, -6], [-26.4, -2.4], [-25.4, 1], [-18, 2.4], [-8, 3], [0, 3.4]], 3)), B, {puff: 6, lift: .2}); s.line(t([[-2, -3.4], [4, -1.6], [9, -4]]), [2.6, 2.8, 2.4], B, {lift: 1})
  }, M.dark, -2)
  s.poly(t(smooth([[-5.6, -9.4], [-2, -11.6], [1.8, -9.8], [1.4, -5.8], [-2.4, -4.6], [-5.2, -5.8]], 3)), M.dark, {flat: true, lift: -2}); s.poly(t(smooth([[1.2, -10.4], [6, -11.4], [10, -9], [9.4, -5.6], [4.4, -4.2], [.6, -5]], 3)), B, {flat: true, lift: -3.4}); s.poly(t([[.4, -8.6], [4.6, -6], [4.4, -4.4], [0, -5]]), M.dark, {flat: true, lift: -1.8}); s.poly(t([[-24.6, -5], [-21, -6.2], [-20.6, -3.4], [-24, -2]]), M.dark, {flat: true, lift: -2}); s.dot(...t([[-13, -3]])[0], M.dark, 0)
  s.line(t([[-22, 1], [-22.8, 4.4], [-21.6, 7.4]]), [2.6, 2, 1], B, {lift: 1.4}); for (const [a, h] of [[-25, 2], [-18, 1.8], [-15, 2.4], [-11.6, 3], [-8, 2.2], [-5, 1.6]]) s.line(t([[a, 2], [a, 2 + h]]), 1.2, B, {lift: .8})
}
const rags = (a, b, n, deep, seed) => { const out = [a]; for (let i = 0; i < n; i++) { const t = (i + .5) / n, u = (i + 1) / n, l = deep * (.35 + .9 * grain(i, seed)); out.push([lerp(a[0], b[0], t) + 2 * (grain(i, seed + 4) - .5), lerp(a[1], b[1], t) + l], [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + (i < n - 1 ? l * .2 : 0)]) } return out }
export function bones(deg = 0, book = 0) {
  const s = new Sheet(180, 170, 90, 160).turn(0, -80, deg), B = G.bone, C = G.rag, cloth = (p, o = {}) => s.group(() => s.poly(p, C, {puff: 5, bump: (x, y) => 1.5 * Math.sin(x * .55 + y * .12), ...o}), M.dark, -2)
  // what's left of the coat behind him, and the spine
  cloth([[-30, -90], [-20, -96], [20, -96], [30, -90], [32, -60], [26, -44], [-26, -44], [-32, -60]], {lift: -1.9}); s.group(() => { for (let y = -96; y < -46; y += 4.4) s.line([[-1.8, y], [1.8, y]], 3.4, B, {lift: -1.6}) }, M.dark, -2)
  // seven ribs on each side, from behind round to the breastbone
  s.group(() => { for (let i = 0; i < 7; i++) for (const d of [-1, 1]) { const y = -92 + i * 5.2, w = [13, 16.6, 18.6, 19.6, 19.4, 18, 15.6][i], broken = d > 0 && i === 4; s.line(smooth([[d * 2, y - 1], [d * w * .62, y - 2.6], [d * w, y + 1.6], ...(broken ? [] : [[d * w * .8, y + 6.4], [d * 3.4, y + 8 - i * .5]])], 5, false), broken ? 1.8 : [2, 2.2, 2.2, 2, 1.6], B, {lift: -.2 - .12 * i}) } s.line([[0, -88], [.4, -74], [0, -60]], [3, 3.4, 2], B, {lift: .3}) }, M.dark, -2)
  // legs: the thighs come towards us, so one sees the knees, and from there the shins down to the same feet as ever
  for (const d of [-1, 1]) { s.group(() => { s.line([[d * 12, -49], [d * 26, -47]], [6, 7], B, {lift: -.6}); s.line([[d * 27, -45], [d * 27.6, -30], [d * 27, -17]], [6, 4, 4.6], B); s.line([[d * 31, -42], [d * 30.4, -20]], [2, 1.6], B, {lift: -1}); s.poly(smooth([[d * 22, -48], [d * 27, -52], [d * 32, -48], [d * 30, -42], [d * 24, -42]], 3), B, {puff: 4, lift: .8}) }, M.dark, -2)
    s.group(() => { s.line([[d * 27, -18], [d * 26, -8], [d * 26, -3]], [4.6, 3.8, 4.6], M.claw, {lift: -.2}); for (const [a, b] of [[-9, 2], [-3, 5], [4, 4.6], [10, 1]]) s.line([[d * 26, -4], [d * 26 + a * .6, -2 + b * .4], [d * 26 + a, b]], [3, 2.4, 1.4], M.claw, {lift: .3}) }, M.dark, -2) }
  // his arms still lie where they always lay
  for (const d of [-1, 1]) { s.group(() => { s.poly([[d * 20, -95], [d * 33, -93], [d * 35, -86], [d * 27, -74], [d * 22, -80]], B, {puff: 4, lift: -.6}); s.line([[d * 33, -88], [d * 41, -74], [d * 49, -60]], [5.4, 3.8, 5.6], B); s.line([[d * 50, -59], [d * 53, -53], [d * 55, -48]], [4.4, 3.4, 3.8], B, {lift: .4}); s.line([[d * 47, -58], [d * 51, -49]], [2.4, 2], B, {lift: -.6}) }, M.dark, -2)
    s.group(() => { for (const [a, l] of [[-6, 7], [-2.4, 10], [1.2, 11], [4.8, 8]]) { s.line([[d * 55, -47], [d * (55 + a * .8), -43], [d * (55 + a), -46 + l]], [2.4, 2, 1.8], B, {lift: .3}); s.line([[d * (55 + a), -46 + l], [d * (55 + a * 1.06), -41 + l]], [1.8, 1], M.claw, {lift: 1}) } }, M.dark, -2) }
  // the coat: a collar, both shoulders, a sleeve in strips, and what hangs from his belt
  for (const d of [-1, 1]) { cloth([[d * 13, -98], [d * 24, -99], [d * 38, -93], [d * 43, -84], ...rags([d * 43, -84], [d * 24, -84], d > 0 ? 4 : 5, d > 0 ? 15 : 11, 7 + d), [d * 17, -88]], {lift: .1}); s.line([[d * 13, -98], [d * 18, -88], [d * 16, -78]], 1.4, M.gold, {lift: -.6}); cloth([[d * 38, -80], [d * 45, -74], [d * 52, -62], ...rags([d * 52, -62], [d * 40, -66], 3, 13, 12 + d)], {lift: -.3}) }
  cloth([[-20, -50], [-8, -53], [9, -53], [21, -50], ...rags([21, -50], [-20, -50], 7, 27, 31)], {lift: -.2}); for (const [x, l] of [[-40, 30], [-34, 18], [39, 24], [44, 34]]) cloth([[x - 4, -52], [x + 4, -52], ...rags([x + 4, -52], [x - 4, -52], 2, l, x + 90)], {lift: -.5})
  // the book, where it sank: open, face up, and swollen
  if (!book) s.group(() => { s.poly([[-27, -58], [-24, -64], [-2, -59], [0, -57], [2, -59], [25, -63], [28, -57], [24, -52], [2, -49], [0, -48], [-2, -49], [-24, -52]], M.tome, {puff: 4, lift: .2}); for (const d of [-1, 1]) { s.poly([[d * 1, -58], [d * 11, -63.4], [d * 23, -64], [d * 25, -58.6], [d * 12, -57], [d * 1, -52.6]], M.sheet, {puff: 5, lift: -2.2}); for (const y of [0, 2.4]) s.line([[d * 4, -57.6 + y], [d * 12, -60.6 + y], [d * 20, -61 + y]], 1, M.sheet, {lift: -4.4}) } }, M.dark, -2)
  else s.group(() => {
    if (book === 1) { s.poly([[-27, -58], [-24, -64], [-2, -59], [0, -57], [1, -50], [0, -48], [-2, -49], [-24, -52]], M.tome, {puff: 4, lift: .2}); s.poly([[-1, -58], [-11, -63.4], [-23, -64], [-25, -58.6], [-12, -57], [-1, -52.6]], M.sheet, {puff: 5, lift: -2.2}); s.poly([[0, -50], [2, -72], [9, -80], [12, -76], [6, -56]], M.tome, {puff: 3, lift: .6}); s.poly([[0, -53], [1, -71], [6, -77], [3, -58]], M.sheet, {flat: true, tilt: [-.5, -.4], lift: -1.4}) }
    if (book === 2) { s.poly([[-27, -58], [-24, -64], [-2, -59], [0, -57], [1, -50], [0, -48], [-2, -49], [-24, -52]], M.tome, {puff: 4, lift: .2}); s.poly([[-1, -58], [-11, -63.4], [-23, -63], [-24, -57.6], [-12, -56], [-1, -52.6]], M.sheet, {puff: 5, lift: -2.8}); s.poly([[1, -51], [-4, -66], [-19, -75], [-24, -73], [-10, -60], [-2, -50]], M.tome, {puff: 3, lift: .8}) }
    if (book === 3) { const back = [[-23, -66], [3, -63.6]], front = [[-28, -59.4], [0, -56]]          // shut: a board above, a board below, the leaves between them, its back to the right
      s.poly([[-26, -58.6], [0, -55.4], [0, -50], [-13, -50.6], [-26, -53]], M.sheet, {flat: true, tilt: [-.1, .5], lift: -1.8}); for (const [y, l] of [[1.6, -4.4], [3.2, -3], [4.8, -5]]) s.line([[-25, -58 + y], [-13, -56.8 + y * .98], [-1, -55 + y * .9]], 1, M.sheet, {lift: l}); s.poly([[-28, -53.4], [-13, -51], [1, -50], [1, -48], [-13, -48.8], [-28, -51.2]], M.tome, {flat: true, tilt: [0, .3], lift: .4})
      s.poly([[0, -57], [3, -63.6], [5.4, -60], [4.6, -52], [1.4, -48], [-.4, -49.6]], M.tome, {puff: 3, lift: -.6}); for (const y of [0, 4]) s.line([[1, -56 + y], [4.8, -59 + y]], 1, M.tome, {lift: 2.4})
      s.poly([back[0], back[1], front[1], front[0]], M.tome, {flat: true, tilt: [-.1, -.7], lift: 1}); s.line([front[0], front[1]], 1.8, M.tome, {lift: 3}); s.poly([[-20, -65], [-1, -62.8], [-3.4, -58], [-23, -60.2]], M.tome, {flat: true, tilt: [0, -.4], lift: -2.2}); s.poly([[-18.4, -63.4], [-3.4, -61.8], [-5, -59.4], [-20.4, -61.2]], M.tome, {flat: true, tilt: [-.1, -.7], lift: .4}); s.poly([[-13, -63], [-9.4, -62.6], [-10.6, -59.8], [-14.6, -60.4]], M.gold, {flat: true, lift: -1.8})
      for (const p of [[[-28, -59.4], [-23.6, -58.8], [-26.2, -62]], [[-23, -66], [-19, -65.6], [-24.6, -63.6]], [[0, -56], [-4.6, -56.6], [1, -58.6]]]) s.poly(p, M.gold, {flat: true, lift: .2}) }
  }, M.dark, -2)
  // three necks, and what they held up
  const neck = (p, z = 2.4) => s.group(() => { const c = smooth(p, 4, false); c.forEach(([x, y], i) => { if (i % 2) return; const [u, v] = c[Math.min(c.length - 1, i + 1)], [a, b] = c[Math.max(0, i - 1)], l = Math.hypot(u - a, v - b) || 1; s.line([[x - (v - b) / l * z, y + (u - a) / l * z], [x + (v - b) / l * z * .6, y - (u - a) / l * z * .6]], 2.6, B, {lift: -.5 - .7 * (i % 4 / 2)}) }) }, M.dark, -2)
  neck([[-6, -96], [-16, -104], [-25, -106], [-34, -100]]); neck([[6, -96], [16, -103], [25, -104], [33, -97]]); s.poly([[-10, -92], [10, -92], [8, -68], [0, -64], [-8, -68]], M.dark, {flat: true, lift: -2})
  profile(s, -42, -91, -34, 1, 20); profile(s, 40, -88, -42, -1, 0); front(s, 0, -93, 5); return s
}
// The chair, after all that time: one horn of it broken off, the velvet in shreds, the stone in its crown gone
export function throne(deg = 0) {
  const s = askew(deg, 0, -80, () => chair("")), w = s.w, d = s.data, A = -deg * Math.PI / 180, co = Math.cos(A), si = Math.sin(A); for (let y = 0; y < s.h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, U = x - s.ox, V = y - s.oy + 80, X = U * co - V * si, Y = U * si + V * co - 80; if (!d[i + 3]) continue; if (d[i] === M.eye) { d[i] = M.dark; d[i + 3] = 90 } if (X > 38 + 3 * wob(Y, .4, 3) && Y < -150) { d.fill(0, i, i + 4); continue }
    if (d[i] === M.lining || d[i] === M.gold && Math.abs(X) < 28 && Y > -134 && Y < -44) { const hole = cloud(X * .11 + 4, Y * .05 + 9, 3) + .1 * Math.sin(X * .9) > .52; d[i] = hole ? M.dark : G.rag; if (hole) d[i + 3] = 104; else d[i + 3] = clamp(d[i + 3] + 10 * Math.sin(X * 1.1), 1, 255) } else if (d[i] === M.wood && grain(R(X) >> 1, R(Y)) > .93) d[i + 3] = Math.max(1, d[i + 3] - 26) } return s
}
// ---- a tree that has had all that time. Everything it's made of grows by itself: [way, thick at its beginning, thick at its end, from when, till when, how much light]. k: 0 there's a seed, 1 it holds up what it found here
const limb = (p, a, b, from, to, lift = 0) => ({p: smooth(p, 5, false), a, b, from, to, lift})
const CROWN = (() => {
  const L = [], r = i => grain(i, 911); let id = 0
  const goes = (x, y, dir, long, w, from, deep, lift) => { const p = [[x, y]]; let a = dir; const n = 4; for (let i = 0; i < n; i++) { a += (r(++id) - .5) * .8 - (deep ? .1 * Math.sin(a + Math.PI / 2) : 0); x += Math.cos(a) * long / n; y += Math.sin(a) * long / n * .8; p.push([x, y]) } const to = from + .16 + .1 * r(++id); L.push(limb(p, w, Math.max(1, w * .45), from, to, lift)); if (deep >= 3) { L.at(-1).twig = true; return }
    for (let i = 1; i <= n; i++) { if (deep === 0 && i === 1) continue; const s = (i + id) % 2 ? 1 : -1; goes(...p[i], a + s * (.5 + .5 * r(++id)), long * (.42 + .2 * r(++id)), w * .5, lerp(from, to, i / n), deep + 1, lift - .2) } }
  for (const [x, y, d, l, w] of [[186, 58, Math.PI + .28, 120, 15], [206, 54, -.24, 124, 15], [190, 40, Math.PI + .75, 96, 11], [204, 38, -.8, 92, 11], [184, 74, Math.PI + .05, 86, 9], [212, 72, .02, 90, 9], [196, 30, -1.5, 50, 10]]) goes(x, y, d, l, w, .46 + .05 * r(++id), 0, 0)
  return L
})()
const FEET = [[-172, 207, 7, 3], [-134, 192, 9, 6], [-108, 205, 10, 1], [-80, 186, 10, 8], [-58, 201, 9, 5], [60, 202, 9, 2], [82, 186, 10, 9], [106, 205, 10, 4], [138, 193, 9, 7], [176, 208, 7, 10]].map(([x, y, w, g], i) => { const v = (k, a) => a * (grain(i * 7 + k, g) - .5); return limb([[UX + 4 + x * .1, 26], [UX + 4 + x * .17 + v(1, 6), 66], [UX + 4 + x * .27 + v(2, 9), 104], [UX + x * .42 + v(3, 12), 138], [UX + x * .56 + v(4, 9), 162 + v(5, 8)], [UX + x * .7, y - 12 + v(6, 8)], [UX + x * .82, y - 2 + v(7, 7)], [UX + x * .93, y + v(8, 6)], [UX + x * 1.04, y + 8]], 21, w, .04 + .03 * (i % 4), .5 + .04 * (i % 3), .5 + (i % 3 - 1) * .5) })
// What all of them come together to, behind the chair
const BODY = [[-34, 0], [-31, 40], [-37, 84], [-50, 118], [-70, 148], [-92, 172], [-60, 180], [0, 176], [62, 180], [96, 172], [72, 146], [53, 116], [42, 82], [37, 40], [41, 0]]
// The roots that hold the chair: over its arms, round its legs, one along its back
const HOLD = [[[[238, 84], [245, 112], [247, 132], [240, 146], [248, 160], [246, 178], [256, 192], [268, 198]], 11, 6, .4], [[[146, 88], [139, 118], [138, 136], [146, 148], [137, 160], [140, 178], [128, 192], [112, 198]], 11, 6, .44], [[[240, 128], [228, 143], [214, 146], [206, 156], [210, 170], [204, 184], [212, 198]], 5, 3.6, .5], [[[146, 134], [156, 146], [168, 148], [172, 160], [166, 174], [172, 188], [164, 200]], 5, 3, .54], [[[172, 34], [160, 48], [150, 52], [146, 66], [150, 84]], 6, 4, .46], [[[216, 30], [226, 44], [236, 50], [238, 66], [234, 90]], 6, 4, .48]].map(([p, a, b, t]) => limb(p, a, b, t, t + .3, .8))
function grows(s, l, k, m = G.bark) {
  const u = clamp((k - l.from) / (l.to - l.from)); if (u <= 0) return; const n = Math.max(2, Math.ceil(u * (l.p.length - 1)) + 1), p = l.p.slice(0, n), old = .35 + .65 * clamp((k - l.from) / .55), w = p.map((_, i) => Math.max(1, (l.a + (l.b - l.a) * i / (l.p.length - 1)) * old * (i === n - 1 && u < 1 ? .4 : 1))); s.line(p, w, m, {lift: l.lift + .9, tone: (x, y, t) => (w[0] > 4 && Math.sin(t * 2.3 + 3 * soft(x * .3, y * .12)) > .8 ? -.8 : 0) + (w[0] > 6 && soft(x * .5, y * .07) > .7 ? -.7 : 0)})
}
export function trunk(k) { const s = new Sheet(UW, UH), wide = clamp((k - .1) / .7), top = 180 * (1 - clamp((k - .06) / .36)); if (wide > 0) s.group(() => { s.poly(BODY.map(([x, y]) => [UX + 4 + x * (.14 + .86 * wide), Math.max(top, y)]), G.bark, {puff: 16, lift: -.5, tone: (x, y) => { const v = Math.sin((x - UX) * .3 + 3.4 * soft(x * .06, y * .022) + 2 * soft(x * .02, y * .05)); return v > .72 ? -1.5 : v < -.7 ? .6 : 0 }}) }, M.dark, -2); s.group(() => { for (const l of CROWN) if (!l.twig) grows(s, l, k) }, M.dark, -2); for (const l of CROWN) if (l.twig) grows(s, l, k); for (const [i, l] of CROWN.entries()) if (l.a < 5 && k > l.to) { const u = clamp((k - l.to) / .12); for (let j = 0; j < 9 * u; j++) { const [x, y] = l.p[Math.floor(l.p.length * (.3 + .69 * grain(i, j)))], a = R(x + 9 * (grain(j, i + 3) - .5)), b = R(y + 7 * (grain(j, i + 7) - .35)); s.dot(a, b, G.leaf, 1.6 * grain(i, j + 11) - .2, 2, 1); if (j % 3 === 0) s.dot(a, b + 1, G.leaf, -.6) } }
  for (const i of [0, 9, 1, 8, 2, 7, 3, 6, 4, 5]) s.group(() => grows(s, FEET[i], k), M.dark, -2); return s }
export function holds(k) { const s = new Sheet(UW, UH); for (const l of HOLD) s.group(() => grows(s, l, k), M.dark, -2); return s }
// How far it has lifted the chair, and how askew that is by now
export const lifts = k => { const u = clamp((k - .2) / .74), e = u * u * (3 - 2 * u); return {up: R(13 * e), deg: R(7 * e)} }
// Everything drawn inside is turned round a point of its own
export const askew = (deg, x, y, make) => { if (!deg) return make(); const was = Sheet.prototype.straight; Sheet.prototype.straight = function () { was.call(this); return this.turn(x, y, deg) }; try { return make() } finally { Sheet.prototype.straight = was } }
export default {render: which => { const g = old(); let r = g.next(); while (!r.done) r = g.next(); return lit(r.value, []) }}
