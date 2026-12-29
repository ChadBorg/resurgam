// The land above his cave, at night: hills, a village no longer than a finger's nail, and the moon. 384 x 216 points, the whole big screen.
// Everything in it is lit by the moon, wherever the moon happens to be, and by whatever comes out of the ground: the same way of drawing as below, only worked out without a graphics chip, since it's little.
import {MAT as M, Sheet, smooth, soft, cloud, grain} from "../paint.js"
import {MATS, palette} from "../light.js"
import {arm} from "../naberius.js"
export const NW = 384, NH = 216, HOLE = [264, 181], HANG = [264, 50], R = 13
const lerp_ = (a, b, k) => a + (b - a) * k
const abgr = h => (0xff000000 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0
const MIX = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5)
// Its own materials. Each has eight steps from "nobody sees it" to "the moon is right beside it"
const G = {sky: 60, cloud: 61, far: 62, mid: 63, grass: 64, earth: 65, wall: 66, roof: 67, path: 68, man: 69}
const TONES = {
  [G.sky]: "050409 08070d 0c0b13 12101b 191725 232133 312f45 45435c", [G.cloud]: "08070d 0c0b13 13111c 1d1a29 2b283b 423f56 65617a 9691a6",
  [G.far]: "050409 08070d 0d0b14 14121d 1d1a29 2a2739 3c384f 565069", [G.mid]: "040307 07060b 0b0a11 121019 1b1824 282434 3b364a 585169",
  [G.grass]: "030305 07060a 0c0b10 131119 1e1a26 302b3a 4b4456 716a7e", [G.earth]: "030204 060406 0a0709 100b0d 1a1214 281c1d 3d2c2b 5c4641",
  [G.wall]: "050407 0a080d 131018 201b27 342e3e 524a5f 7d7489 b0a7b8", [G.roof]: "040306 08060b 0f0c14 1a1622 2a2435 423a50 675d76 988ea6",
  [G.path]: "050407 0a080d 131018 211c28 383141 5a5167 887e94 bbb2c4", [G.man]: "040306 060508 0a080d 110e15 1b1721 2c2635 484052 6f6679"}
const INK = new Uint32Array(80 * 8); { const p = palette(), v = new Uint32Array(p.buffer, 0, MATS * 2 * 8); for (let m = 0; m < MATS; m++) for (let i = 0; i < 8; i++) INK[m * 8 + i] = v[(m + MATS) * 8 + i]; for (const [m, t] of Object.entries(TONES)) t.split(" ").forEach((h, i) => { INK[m * 8 + i] = abgr(h) }) }
// By the moon his velvet stays wine, only colder, and his black has an edge
for (const [m, t] of Object.entries({[M.coat]: "0b0409 16070f 280c1b 40142a 5c2039 7d3350 a45571 d391a5", [M.gold]: "17110f 2b2119 4a3a28 6f5a3e 97805a bfa97f e0cfa8 fbf3da", [M.pelt]: "07060a 0b0a0f 121017 1a1721 24202d 322d3d 4a4457 6d667c", [M.claw]: "17131c 2a2432 453d50 6a6078 9187a0 b9b0c4 dcd6e2 f8f6fa", [M.rim]: "100d15 1c1824 2d2738 463e55 645b76 877e9a aba3bc d2cbdc", [M.lace]: "1c1823 332d3e 554d64 7e748e a69cb4 cac2d4 e6e1ec ffffff"})) t.split(" ").forEach((h, i) => { INK[m * 8 + i] = abgr(h) })
const FIRE = ["3a1208", "8a3410", "e0711f", "ffb84a", "ffe9a8"].map(abgr), STAR = ["2a2838", "5c5870", "9c97ac", "e8e4ee"].map(abgr), MOON = ["6d6780", "938ba0", "bdb5bf", "ded7d6", "f6f0e2", "fffdf4"].map(abgr)
const hill = pts => x => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const [a, b] = pts[i], [c, d] = pts[i + 1], k = Math.max(0, Math.min(1, (x - a) / (c - a))), s = k * k * (3 - 2 * k); return b + (d - b) * s }
export const FAR = hill([[0, 139], [40, 132], [92, 141], [150, 129], [214, 143], [270, 134], [330, 142], [384, 131]]), MID = hill([[0, 150], [60, 156], [110, 160], [170, 166], [220, 172], [384, 160]]), NEAR = hill([[96, 214], [130, 204], [176, 190], [222, 180], [HOLE[0], 176], [306, 180], [350, 190], [384, 202]])
// A hill: what lies below its line. rough: how much the ground goes up and down, tuft: how often something grows there
function ridge(s, f, m, {rough = .8, tuft = 0, seed = 1, deep = 1, haze = 0} = {}) {
  for (let x = 0; x < NW; x++) { const y0 = f(x) + rough * (cloud(x * .13 + seed * 9, seed, 2) - .5) * 4, slope = (f(x + 2) - f(x - 2)) / 4, up = tuft && grain(x, seed) < tuft ? 1 + (grain(x, seed + 3) > .6 ? 1 : 0) : 0, Y = Math.round(y0) - up
    for (let y = Y; y < NH; y++) { const d = y - Y, l = Math.hypot(slope, 1), k = Math.max(0, 1 - d / (7 * deep)), clod = soft(x * .16 + seed, y * .34) - .5; s.put(x, y, m, slope / l * k * .5 + clod * .5, -(.96 * k + .1) + clod * .4, (d < 1 ? 1.6 : d < 2 ? .7 : 0) + (haze ? Math.min(haze, d * .1) : -Math.min(2.2, d * .045 / deep)) + (soft(x * .07 + 40 * seed, y * .15) > .6 ? -.6 : 0)) } }
}
const tree = (s, x, y, h, m, bare = 0, seed = 1) => { if (bare) { s.line([[x, y], [x + .4, y - h * .5], [x - .4, y - h]], [1.6, 1.2, 1], m); for (const [k, d, l] of [[.42, 1, .34], [.55, -1, .4], [.7, 1, .26], [.8, -1, .2]]) s.line([[x, y - h * k], [x + d * h * l * .7, y - h * (k + l * .5)], [x + d * h * l * .8, y - h * (k + l)]], 1, m, {lift: -.4}); return }
  s.line([[x, y], [x, y - 3]], 1, m, {lift: -1}); s.poly(smooth([[x - h * .3, y - 2], [x - h * .42, y - h * .42], [x - h * .2, y - h * .8], [x + .4, y - h], [x + h * .26, y - h * .74], [x + h * .4, y - h * .36], [x + h * .26, y - 2]], 3), m, {puff: 3, bump: (a, b) => 1.2 * soft(a * .6 + seed * 7, b * .6)}) }
// The village: a church and eight houses, close together as people are who live on such a hill. LIT: its windows, [x, y, w, h], the first three are lit when it begins
export const VILLAGE = 116
export const HOUSES = [[-46, 1, 9, 5, 0], [-35, 0, 8, 6, 1], [-25, 1, 10, 5, 0], [-11, 0, 0, 0, 2], [3, 1, 9, 6, 1], [14, 2, 11, 5, 0], [26, 2, 8, 6, 1], [37, 4, 10, 5, 0]], WINDOWS = [], DOORS = []
for (const [i, [x, y, w, h, k]] of HOUSES.entries()) { const X = VILLAGE + x, Y = Math.round(MID(X + w / 2)) + y; if (k === 2) { WINDOWS.push([X + 2, Y - 13, 1, 3], [X + 9, Y - 5, 1, 3], [X + 13, Y - 5, 1, 3]); continue } WINDOWS.push([X + 2, Y - h + 1, 2, 2]); if (w > 8) WINDOWS.push([X + w - 3, Y - h + 1, 2, 2]); if (k === 1) WINDOWS.push([X + (w >> 1), Y - h - 3, 1, 2]); DOORS.push([X + (w >> 1), Y]) }
function village(s) {
  for (const [i, [x, y, w, h, k]] of HOUSES.entries()) { const X = VILLAGE + x, Y = Math.round(MID(X + w / 2)) + y
    if (k === 2) {                                         // the church: a tower, a pointed roof as high again, and the long house behind it
      s.poly([[X + 5, Y + 3], [X + 5, Y - 7], [X + 18, Y - 7], [X + 18, Y + 3]], G.wall, {flat: true, lift: -.4}); s.poly([[X + 4, Y - 7], [X + 7, Y - 13], [X + 16, Y - 13], [X + 19, Y - 7]], G.roof, {flat: true, tilt: [0, -.7]}); s.poly([[X, Y + 3], [X, Y - 17], [X + 6, Y - 17], [X + 6, Y + 3]], G.wall, {flat: true, tilt: [.4, -.1], lift: .3}); s.poly([[X - 1, Y - 17], [X + 3, Y - 32], [X + 7, Y - 17]], G.roof, {flat: true, tilt: [.45, -.5], lift: .4}); s.poly([[X - 1, Y - 17], [X + 3, Y - 32], [X + 3, Y - 17]], G.roof, {flat: true, tilt: [-.5, -.3], lift: -.6}); s.line([[X + 3, Y - 35], [X + 3, Y - 31]], 1, G.roof, {lift: 1}); s.dot(X + 2, Y - 34, G.roof, 1, 3, 1); continue }
    s.poly([[X, Y + 3], [X, Y - h], [X + w, Y - h], [X + w, Y + 3]], G.wall, {flat: true, tilt: [.25, -.1], lift: -.2 - .5 * grain(i, 3)}); if (k === 1) { s.poly([[X - 1, Y - h], [X + w / 2, Y - h - 6], [X + w + 1, Y - h]], G.wall, {flat: true, tilt: [.25, -.2], lift: 0}); s.line([[X - 1, Y - h], [X + w / 2, Y - h - 6], [X + w + 1, Y - h]], 1.4, G.roof, {lift: 1}) } else { s.poly([[X - 1, Y - h], [X + 1.6, Y - h - 5], [X + w - 1.6, Y - h - 5], [X + w + 1, Y - h]], G.roof, {flat: true, tilt: [.1, -.75], lift: .2 * (i % 3)}); s.dot(X + (i % 2 ? 2 : w - 3), Y - h - 7, G.wall, -.4, 2, 3) }
    s.dot(X + (w >> 1), Y - 2, G.man, -2, 2, 3) }
}
// The way from the village to the hill that has him in it
export const PATH = smooth([[VILLAGE - 4, 163], [VILLAGE + 24, 167], [VILLAGE + 50, 173], [VILLAGE + 70, 183], [VILLAGE + 92, 187], [HOLE[0] - 34, 185]], 10, false)
const along = (list, k) => { const n = (list.length - 1) * Math.max(0, Math.min(1, k)), i = Math.min(list.length - 2, Math.floor(n)); return [list[i][0] + (list[i + 1][0] - list[i][0]) * (n - i), list[i][1] + (list[i + 1][1] - list[i][1]) * (n - i)] }
export const way = k => along(PATH, k)
// The lid: a round piece of the hill with a small tree on it. deg: how far it stands open, it turns about its right end. bent: how far the tree leans
export const LID = [HOLE[0] + 25, 180]
export function lid({deg = 0, bent = 0} = {}) {
  const s = new Sheet(120, 90, 80, 76).turn(0, 0, deg); if (deg) {          // shut, one sees nothing of it but the tree
  s.poly(smooth([[-52, 1], [-44, -3], [-26, -5], [-8, -3.4], [1, 1], [-2, 3], [-12, 5], [-26, 6], [-42, 5], [-50, 3]], 4), G.earth, {puff: 3, lift: 1}); s.poly(smooth([[-52, 1], [-44, -3], [-26, -5], [-8, -3.4], [1, 1], [-8, 2.4], [-26, 1.6], [-44, 2.6]], 4), G.grass, {flat: true, tilt: [0, -.9], lift: 1.6}); for (const [x, h] of [[-47, 2], [-40, 3], [-31, 2], [-14, 3], [-6, 2]]) s.line([[x, -2.6], [x + .6, -4 - h]], 1, G.grass, {lift: .8})
  if (deg) for (const [x, l] of [[-44, 5], [-36, 8], [-27, 6], [-17, 9], [-9, 5]]) s.line([[x, 6.4], [x + 1, 7 + l * .6], [x - .6, 7 + l]], 1, G.earth, {lift: .8}) }          // roots
  s.turn(-19, -4, deg + bent); s.line([[-19, -4], [-18.6, -10], [-19.4, -15]], [2, 1.6, 1], G.earth, {lift: 1}); s.poly(smooth([[-23, -11], [-27, -16], [-24, -22], [-19, -25], [-14, -22], [-12, -16], [-16, -11]], 4), G.grass, {puff: 5, bump: (a, b) => 1.6 * soft(a * .5, b * .5), lift: .6}); return s
}
// The hole itself, the part of its edge that lies behind the arm, and the one before it
export const hole = () => { const s = new Sheet(80, 30, 40, 12); s.poly(smooth([[-27, 0], [-20, -4.6], [0, -6], [20, -4.6], [27, 0], [20, 6], [0, 8], [-20, 6]], 5), M.dark, {flat: true, lift: -4}); s.line(smooth([[-27, 0], [-20, -4.6], [0, -6], [20, -4.6], [27, 0]], 5, false), 1.6, G.earth, {lift: .6}); return s }
// Where the hill in front of the hole begins, for what stands in it
export const FRONT = x => { const k = (x - HOLE[0]) / 27; return Math.abs(k) >= 1 ? HOLE[1] - 2 : HOLE[1] + 1 + 7 * Math.sqrt(1 - k * k) }
// The moon as it is: the seas on the left and the right above, the bright south with one crater whose rays go everywhere. turn: how crooked it hangs
const SEAS = [[[-.86, -.06], [-.8, -.42], [-.52, -.74], [-.14, -.86], [.2, -.76], [.28, -.56], [.06, -.42], [-.1, -.3], [-.06, -.04], [-.16, .3], [-.5, .34], [-.66, .12]], [[.28, -.5], [.54, -.58], [.68, -.26], [.78, .06], [.86, .3], [.6, .36], [.44, .12], [.34, -.12]], [[.84, -.24], [.96, -.12], [.92, .08], [.82, 0]]]
const within = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c } return c }
export function moon(turn = 0, r = R) {          // tones 0 to 5, 255 is nothing
  const n = Math.ceil(r) * 2 + 1, o = new Uint8Array(n * n).fill(255), a = -turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), m = (n - 1) / 2
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i - m) / r, y = (j - m) / r, d = Math.hypot(x, y); if (d > 1.02) continue; const u = x * c - y * s, v = x * s + y * c, sea = SEAS.some(p => within(p, u, v)), t = Math.hypot(u + .24, v - .6), ray = t < .1 || Math.abs(Math.sin(Math.atan2(v - .6, u + .24) * 3.5)) < .16 && t < .62; o[j * n + i] = sea ? (soft(u * 5 + 9, v * 5) > .56 ? 2 : 1) : ray ? 5 : d > .9 ? 3 : 4 }
  return {n, m, o}
}
// The whole picture. All that moves is asked for in every moment, the hills are only reckoned anew when the light has changed
export class Night {
  constructor() { this.out = new Uint32Array(NW * NH); this.lit = new Uint32Array(NW * NH); this.moons = new Map(); this.parts = new Map() }
  *makes() {
    const g = this.ground = new Sheet(NW, NH, 0, 0), sky = this.sky = new Float32Array(NW * NH), veil = this.veil = new Float32Array(NW * NH)
    for (let y = 0; y < NH; y++) { for (let x = 0; x < NW; x++) { const i = y * NW + x, c = cloud(x * .012 + 3, y * .062 + 1.4, 4), b = Math.max(0, c - .53) * 9 * Math.min(1, Math.max(0, (y - 14) / 30)); sky[i] = .55 + 1.5 * Math.pow(Math.max(0, y / 150), 2.2); veil[i] = Math.min(1.6, b) } if (y % 24 === 0) yield }
    ridge(g, FAR, G.far, {rough: 1.4, tuft: .2, seed: 4, deep: 1.6, haze: 2.2}); yield; ridge(g, MID, G.mid, {rough: .8, tuft: .1, seed: 7, deep: 1.4, haze: .4}); yield; for (const [x, h, b, k] of [[14, 15, 0, 1], [26, 11, 0, 2], [44, 13, 1, 3], [186, 12, 0, 5], [196, 8, 0, 6], [340, 14, 0, 8], [352, 10, 0, 9]]) tree(g, x, MID(x) + 2, h, G.mid, b, k); yield; village(g); yield
    ridge(g, NEAR, G.grass, {rough: .6, tuft: .16, seed: 11, deep: 2.4}); yield; for (const [i, p] of PATH.entries()) if (i + 1 < PATH.length) { const w = i / PATH.length > .45 ? 2 : 1, [a, b] = PATH[i + 1], n = Math.ceil(Math.abs(a - p[0]) + Math.abs(b - p[1])); for (let k = 0; k < n; k++) for (let j = 0; j < w; j++) { const x = Math.round(p[0] + (a - p[0]) * k / n), y = Math.round(p[1] + (b - p[1]) * k / n) + j; g.put(x, y, G.path, 0, -.5, .6 - 1.2 * grain(x >> 1, y)) } } tree(g, 344, NEAR(344) + 2, 30, G.grass, 1, 3); this.old = null; yield
  }
  part(k, make) { if (!this.parts.has(k)) this.parts.set(k, make()); return this.parts.get(k) }
  // How light it is at a point that looks this way: the moon, what shines out of the hole, and the night itself
  level(x, y, nx, ny, lift) {
    const L = this.L; let v = .13; if (L.moon > 0) { const dx = L.mx - x, dy = L.my - y, d = Math.sqrt(dx * dx + dy * dy + 900), nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny))); v += L.moon * Math.max(0, (nx * dx + ny * dy + nz * 30) / d + .06) * (.66 + 1.2 / (1 + d * d / 3600)) }
    if (L.hole > 0) { const dx = HOLE[0] - x, dy = HOLE[1] + 3 - y, d = Math.sqrt(dx * dx + dy * dy + 60); v += L.hole * (1.3 * Math.max(0, (nx * dx + ny * dy) / d + .25) / (1 + d * d / 500) + .5 * this.beam(x, y)) }
    return v * 7.2 + lift * .5 + MIX[(y & 3) * 4 + (x & 3)] * .5
  }
  // s: {moon: {x, y, turn, k}, hole, day, stars, windows, men, pieces: [[sheet, x, y, flip, from, to]]}
  paint(s) {
    const o = this.out, m = s.moon, L = this.L = {mx: m.x, my: m.y, moon: m.k, hole: s.hole || 0}, key = [Math.round(m.x), Math.round(m.y), Math.round(m.k * 24), Math.round(L.hole * 24)].join(); if (key !== this.old) { this.old = key; this.lights() } o.set(this.lit)
    for (const [x, y, k] of s.stars || []) { const X = Math.round(x), Y = Math.round(y); if (X < 0 || Y < 0 || X >= NW || Y >= NH || this.ground.data[(Y * NW + X) * 4 + 3]) continue; const far = Math.hypot(X - m.x, Y - m.y); if (m.k > .1 && far < 20) continue; const v = Math.min(3, Math.floor(k - this.veil[Y * NW + X] - (m.k > .1 && far < 46 ? 1 : 0))); if (v >= 0) o[Y * NW + X] = STAR[v] }
    if (!m.held && m.k > .02) this.disc(m, m.k)
    for (const i of s.windows || []) { const [x, y, w, h] = WINDOWS[i]; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) o[(y + b) * NW + x + a] = FIRE[a || b ? 2 : 3] }
    for (const p of s.pieces || []) if (p.moon) this.disc(m, m.full ?? m.k); else if (p.man) this.man(...p.man); else if (p.well) this.well(); else this.lay(...p)
    return o
  }
  // What shines up out of the ground stands over it, as light does where there's mist
  beam(x, y) { const h = HOLE[1] - y; if (h < -2) return 0; const w = 25 + h * .16, d = Math.abs(x - HOLE[0]) / w; return d > 1 ? 0 : (1 - d * d) * (1 - .3 * d) / (1 + h / 34) }
  lights() {
    const {lit, sky, veil, ground: {data}, L} = this; for (let y = 0, i = 0; y < NH; y++) for (let x = 0; x < NW; x++, i++) { const j = i * 4; if (data[j + 3]) { const v = this.level(x, y, data[j + 1] / 127.5 - 1, data[j + 2] / 127.5 - 1, (data[j + 3] - 128) / 16); lit[i] = INK[data[j] * 8 + Math.max(0, Math.min(7, v | 0))]; continue }
      const dx = x - L.mx, dy = y - L.my, d = Math.sqrt(dx * dx + dy * dy), g = L.moon * (3.4 / (1 + d * d / 700) + 1.1 / (1 + d * d / 9000)), c = veil[i], b = MIX[(y & 3) * 4 + (x & 3)], v = sky[i] + g + (L.hole > 0 ? 3.6 * L.hole * this.beam(x, y) : 0) + b * .8; if (c > .1) { const e = v + c * (.5 + L.moon * 3.2 / (1 + d * d / 5200)); lit[i] = INK[(c + b * .5 > .5 ? G.cloud : G.sky) * 8 + Math.max(0, Math.min(7, e | 0))] } else lit[i] = INK[G.sky * 8 + Math.max(0, Math.min(7, v | 0))] }
  }
  // The inside of the hole: black, or as bright as what's down there
  well() { const o = this.out, k = this.L.hole; for (let y = -7; y <= 9; y++) for (let x = -27; x <= 27; x++) { const e = (x / 27) ** 2 + ((y - 1) / 7) ** 2; if (e > 1) continue; const X = HOLE[0] + x, Y = HOLE[1] + y, v = k * (3.2 + 3.4 * (1 - e) + .22 * y) + MIX[(Y & 3) * 4 + (X & 3)] - 1; o[Y * NW + X] = v < 0 ? 0xff060304 : MOON[Math.min(5, v | 0)] } }
  disc(m, k = 1) { const t = Math.round((m.turn || 0) / 3) * 3, key = t; let p = this.moons.get(key); if (!p) this.moons.set(key, p = moon(t)); const X = Math.round(m.x - p.m), Y = Math.round(m.y - p.m); for (let j = 0; j < p.n; j++) for (let i = 0; i < p.n; i++) { const v = p.o[j * p.n + i]; if (v === 255) continue; const x = X + i, y = Y + j; if (x < 0 || y < 0 || x >= NW || y >= NH || m.under && y >= FRONT(x)) continue; const e = Math.round(v + (k - 1) * 5 + MIX[(y & 3) * 4 + (x & 3)] * (k < 1 ? 1 : 0)); if (e >= 0) this.out[y * NW + x] = MOON[Math.min(5, e)] } }
  // One piece, lit as it stands there. bend: how far each line is pushed to the side, under: from which line on there's ground before it
  lay(p, X, Y, {flip = false, under = null, bend = null, dim = 0} = {}) {
    const o = this.out, d = p.data; X = Math.round(X); Y = Math.round(Y); for (let b = 0; b < p.h; b++) { const y = Y + b - p.oy; if (y < 0 || y >= NH) continue; const off = bend ? Math.round(bend(y)) : 0; for (let a = 0; a < p.w; a++) { const i = (b * p.w + a) * 4; if (!d[i + 3]) continue; const x = X + off + (flip ? p.ox - a - 1 : a - p.ox); if (x < 0 || x >= NW || under && y >= under(x)) continue; const m = d[i], li = (d[i + 3] - 128) / 16 - dim; let v = this.level(x, y, (d[i + 1] / 127.5 - 1) * (flip ? -1 : 1), d[i + 2] / 127.5 - 1, li); if (m === M.pelt) v = Math.min(v, 1.7 + Math.max(-.7, Math.min(1.1, (v - li * .5 - 2.2) * .4)) + li * .5); else if (m === M.coat) v = v > 3 ? 3 + (v - 3) * .55 : v; o[y * NW + x] = INK[m * 8 + Math.max(0, Math.min(7, v | 0))] } }
  }
  // Somebody from the village, seven points high, and the lantern before them. d: which way they look, step: which leg is before the other, look: 1 they bend over and look down, black: we see them from behind, against the light
  man(x, y, {d = 1, step = 0, look = 0, lamp = 1, up = 0, black = 0, tall = 0} = {}) {
    const o = this.out, X = Math.round(x), Y = Math.round(y) - up, put = (a, b, c) => { a = X + a * d; b += Y; if (a >= 0 && b >= 0 && a < NW && b < NH) o[b * NW + a] = c }, t = v => INK[G.man * 8 + v], lit = black ? 0 : Math.min(3, Math.floor(this.L.hole * 4 * Math.max(0, 1 - Math.abs(X - HOLE[0]) / 62))), side = black ? 1 : 3 + lit
    put(-1, 0, t(black ? 0 : 1 + (lit >> 1))); put(step ? 1 + step : 1, 0, t(black ? 0 : 2 + (lit >> 1))); if (step > 0) put(-2, 0, t(1)); for (const b of [-1, -2, -3]) { put(-1, b, t(black ? 0 : 1 + (lit >> 1))); put(0, b, t(black ? 0 : 2 + (lit >> 1))); put(1, b, t(side)) }
    const h = look ? 1 : 0; for (const b of tall ? [-5, -6] : [-4, -5]) { put(h, b, t(black ? 0 : 2 + (lit >> 1))); put(h + 1, b, t(side + (lamp && b === -4 ? 1 : 0))) } if (tall) { put(h, -4, t(black ? 0 : 2)); put(h + 1, -4, t(side)) }
    if (lamp) { const a = 3, b = look ? -1 : -2; put(2, b - 1, t(3)); put(a, b, FIRE[4]); put(a, b + 1, FIRE[3]); put(a, b - 1, FIRE[1]); put(a + 1, b, FIRE[1]); put(a + 1, b + 1, FIRE[0]); put(a, b + 2, FIRE[0]) }
  }
}
// His arm, as long as it has to be. The sleeve is one long piece, from the cuff down: its folds go up and down with it
export const long = () => { const s = new Sheet(44, 232, 22, 4); s.group(() => { s.line([[0, 2], [0, 40], [0, 226]], [14.6, 17.6, 21], M.coat, {lift: .6}); for (let y = 10, i = 0; y < 224; y += 13 + 7 * grain(i, 5), i++) { const d = i % 2 ? 1 : -1, w = 7 + y / 60; for (const [k, l] of [[0, -1.9], [2.2, .5]]) s.line([[d * w, y + k - 2], [d * w * .2, y + k + 1.6], [-d * w * .5, y + k + 1]], [1.6, 1.8, 1], M.coat, {lift: .6 + l}) } }); return s }
// The same hands as below, on an arm that stands upright. 0,0 is the end of the cuff. Gives what lies behind the moon and what lies before it
const E0 = [60, -40], W0 = [60, -75]
export const hand = what => { const a = arm({elbow: E0, wrist: W0, ...(what === "open" ? {what: "take", half: 0} : what === "half" ? {what: "take", half: .5} : what === "shut" ? {what: "grip"} : what === "down" ? {what: "perch"} : {what: "edge"})}); for (const p of [a, a.front]) if (p) { p.ox += W0[0]; p.oy += W0[1] } return [a, a.front] }
// The same arm once it bends over the edge: the elbow is the highest point, from there the forearm goes to the left and down, and the hand lies in the grass. 0,0 is the middle of the hole.
// e: his elbow, a: where the forearm points (degrees, 0 up, 90 to the left), h: how far the hand is turned up (90 upright, 0 it lies), flat: how much weight is on it, feels: where it is in feeling about, 0 to 1, open: 1 the fingers are spread. w: its wrist
export const FORE = 44, wristOf = ([x, y], a) => [x - FORE * Math.sin(a * Math.PI / 180), y - FORE * Math.cos(a * Math.PI / 180)]
const FINGERS = [[[-13, -3.6], [-20, -8], [-27.6, -3.6], [-35, 3.4]], [[-14, -.4], [-22, -4], [-30, 1], [-37, 7.4]], [[-12.6, 3], [-19.6, .4], [-27, 6], [-33, 12]], [[-9, 6], [-14, 4.8], [-20, 10], [-25, 15]]], THUMB = [[-3, 4], [-3.4, 9.6], [-7, 14], [-11.4, 17.4]]
const SPREAD = [[[-8, -6.4], [-12, -11], [-17, -15], [-21.6, -17.4]], [[-10, -3.6], [-15, -7], [-20, -9.6], [-25, -10.6]], [[-10, 0], [-16, -1], [-21, -1.6], [-27, -2]], [[-9, 3], [-15, 3.6], [-20, 4], [-25, 4.4]], [[-3, 4], [-8, 8], [-13, 11.6], [-18, 13]]]
export function bent({e, a, h = 0, flat = 0, feels = null, grass = 0, open = 0} = {}) {
  const s = new Sheet(132, 190, 92, 112), w = wristOf(e, a), r = a * Math.PI / 180, d = [-Math.sin(r), -Math.cos(r)], n = [-d[1], d[0]], at = (k, v) => [e[0] + d[0] * k + n[0] * v, e[1] + d[1] * k + n[1] * v], foot = [-1, 70], over = Math.min(1, a / 70)
  const T = ([x, y]) => { const t = h * Math.PI / 180, c = Math.cos(t), z = Math.sin(t); return [w[0] + d[0] * 2.4 + x * c - y * z, w[1] + d[1] * 2.4 + x * z + y * c] }, way = (f, i) => { const p = feels == null ? 0 : Math.sin(2 * Math.PI * (feels - i * .19)), up = feels == null ? 0 : Math.max(0, Math.cos(2 * Math.PI * (feels - i * .19))); return f.map((q, k) => { const g = SPREAD[i === 1.6 ? 4 : i][k]; return [lerp_(q[0], g[0], open), lerp_(q[1], g[1], open)] }).map(([x, y], k) => [x + [0, 1, 2.4, 3][k] * p - k * flat * .8, y - [0, 1.4, 2.2, 3][k] * up + [0, 2.6, 1.4, 0][k] * flat]).map(T) }
  if (grass) s.poly([[-34, 2], [-22, -1], [-4, 1], [6, 6], [-2, 11], [-24, 12], [-36, 8]].map(([x, y]) => [w[0] + x, w[1] + 5 + y]), G.grass, {flat: true, lift: -3.4})          // its shadow
  s.group(() => {                                          // one sleeve from the hole to the cuff: the cloth goes on round the elbow, and is pushed together where it bends
    s.line([foot, [lerp_(foot[0], e[0], .6), lerp_(foot[1], e[1], .6)], [e[0] + 1, e[1] + 3]], [21, 19, 18], M.coat, {lift: .3}); s.line([e, at(FORE * .5, 0), at(FORE - 4, 0)], [17.6, 16, 13.4], M.coat, {lift: .5})
    if (over > .3) s.poly([at(-7.6, 7.4), at(-9.4, 0), at(-6, -8.6), at(8, -8), at(10, 6)], M.coat, {puff: 6, lift: .5})
    for (let y = e[1] + 22, i = 0; y < 60; y += 13, i++) { const q = i % 2 ? 1 : -1, x = lerp_(e[0], foot[0], (y - e[1]) / (foot[1] - e[1])); for (const [k, l] of [[0, -1.9], [2.2, .5]]) s.line([[x + q * 8, y + k - 2], [x + q * 1.6, y + k + 1.6], [x - q * 4, y + k + 1]], [1.6, 1.8, 1], M.coat, {lift: .4 + l}) }
    const crook = at(7, 8.4), out = [[-8.6, -3], [-3, -8.4], [5, -8.6], [13, -8]]; if (over > .3) for (const [i, [k, v]] of out.entries()) { const p = at(k, v), m = [(crook[0] + p[0]) / 2 + n[0] * -1.4, (crook[1] + p[1]) / 2 + n[1] * -1.4]; s.line([crook, m, [lerp_(m[0], p[0], .8), lerp_(m[1], p[1], .8)]], [2.2, 1.8, 1], M.coat, {lift: i % 2 ? -1.5 : -2.1}); s.line([[crook[0] + d[0] * 2, crook[1] + d[1] * 2], [m[0] + d[0] * 2, m[1] + d[1] * 2]], [1, 1.4], M.coat, {lift: 1.5}) }
    for (const [k, l] of [[19, -1.7], [21, 1.2], [29, -1.5], [31, 1.2]]) s.line([at(k, 7.4), at(k + 1.6, 1), at(k - .6, -4)], [1.6, 1.8, 1], M.coat, {lift: .5 + l})
  })
  { const c = arm({elbow: E0, wrist: W0, what: "none", way: d}); for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const i = (y * c.w + x) * 4; if (c.data[i + 3]) s.data.set(c.data.subarray(i, i + 4), ((Math.round(w[1]) + y - c.oy - W0[1] + s.oy) * s.w + Math.round(w[0]) + x - c.ox - W0[0] + s.ox) * 4) } }
  const finger = (f, i, z = 5) => { const L = way(f, i); s.line(L.slice(0, 3), [z + .2, z, z - 1], M.pelt); const up = T([0, -z / 2 + .6]), o = T([0, 0]); s.line(L.slice(0, 3).map(([x, y]) => [x + up[0] - o[0], y + up[1] - o[1]]), 1, M.rim, {lift: i ? -2.4 : -1}); s.dot(L[1][0] - 1, L[1][1] - 1, M.pelt, 2.8, 2, 2); s.line([L[2], [lerp_(L[2][0], L[3][0], .55), lerp_(L[2][1], L[3][1], .4)], L[3]], [3.2, 2.4, .8], M.claw, {lift: 1.2}) }
  s.group(() => {
    finger(FINGERS[0], 0); finger(FINGERS[1], 1); s.poly([[2, -5.4], [-4, -7], [-11, -6.6], [-16, -3], [-16.4, 1.6], [-13.4, 5.4], [-7, 8], [-1, 7], [2.4, 4.6]].map(T), M.pelt, {flat: true, lift: .2}); s.poly([[0, -4.6], [-5, -5.8], [-11, -5.2], [-14.6, -2], [-9, .4], [-2, 0]].map(T), M.pelt, {flat: true, lift: 1.9}); s.poly([[2.4, 3], [-5, 4.4], [-13, 3.4], [-13.4, 5.4], [-7, 8], [-1, 7], [2.4, 4.6]].map(T), M.pelt, {flat: true, lift: -1.4})
    finger(FINGERS[2], 2); finger(FINGERS[3], 3, 4.4); finger(THUMB, 1.6, 4.6)
  }, M.rim, -1.2)
  if (grass) for (const [i, f] of [...FINGERS, THUMB].entries()) { const p = way(f, i === 4 ? 1.6 : i)[3]; for (const [x, l] of [[-3, 2], [-.6, 3.4], [2.6, 3]]) s.line([[p[0] + x, p[1] + 2.4], [p[0] + x - .8 + .6 * (i % 3), p[1] + 2 - l]], 1, G.grass, {lift: 4.4 - .7 * (i % 3)}) }          // the blades close over his claws
  return s
}
