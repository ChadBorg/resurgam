// Under his room is a room. He goes down now and then, he doesn't make much of it, and he reads on the way.
import {MAT as M, Sheet, grain, smooth} from "../paint.js"
import {GROUPS} from "../candles.js"
import {ROOST, CX, GY, H, LIE, draw} from "../scene.js"
import {set} from "../room-life.js"
import * as E from "../errand.js"
import {letter} from "../letter.js"
import {ALWAYS} from "../heard.js"
import {middle} from "../naberius.js"
import {elbow} from "./him.js"
import {LONG, bends, glides, handed, reaches, sleeved, told, vast} from "./beside.js"
import {C, FLOORS, HOR, House, LOW, ramp, words} from "./09-a.js"
import {EYE, GATE, GILLS, HIDE, POT} from "./09-b.js"
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, R = Math.round, both = k => (k = clamp(k), k * k * (3 - 2 * k)), dice = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
// the hand goes down, has it, pulls it up, pushes; one point; and off. The page, the hand on the hide; nothing; he looks up; it stops. The letter; it's taken; the answer; the lever again, up, there
export const TIMES = {reach: 10, grip: 24, pull: 32, push: 52, sinks: 60, second: 82, goes: 96, page: 206, pat: 380, dark: 468, sees: 500, stops: 588, coat: 640, lays: 676, taken: 726, answer: 752, takes: 780, lever: 832, up: 844, there: 900, ends: 944}
const T = TIMES
// Where the answer stands in the end: against the front leg of his chair, beside the lever's crack
const REST = {x: 49, y: 1}
// How deep he is: [moment, depth, how fast it goes there]. SILL: how high the door stands
const SILL = 2480, STOP = SILL + 50
const DEEP = [[T.goes, 2, 0], [132, 34, 1.7], [172, 132, 2.8], [290, 455, 2.7], [326, 566, 3.8], [356, 724, 6], [T.pat, 859, 4.3], [T.pat + 16, 928, 4.6], [T.pat + 36, 1036, 6.6], [T.dark, 1440, 8], [T.stops - 62, 2284, 8], [T.stops, STOP, 0], [T.up, STOP, 0], [T.up + 6, STOP - 12, -7], [T.up + 14, STOP - 190, -46], [T.up + 28, STOP - 1250, -78], [T.up + 38, 480, -58], [T.up + 45, 160, -28], [T.up + 51, 34, -12], [T.there - 1, -2, 0]]
export const deep = n => {
  if (n < T.sinks) return 0; if (n < T.second) return 1; if (n < T.goes) return 2; if (n >= T.there - 1) return [-2, -2, -1, -1][n - T.there + 1] || 0; let i = 0; while (i < DEEP.length - 2 && n >= DEEP[i + 1][0]) i++
  const [a, p, u] = DEEP[i], [b, q, v] = DEEP[i + 1], d = b - a, k = clamp((n - a) / d), k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * p + (k3 - 2 * k2 + k) * d * u + (3 * k2 - 2 * k3) * q + (k3 - k2) * d * v
}
const SIDE = 56, side = n => SIDE * both((n - 100) / 74) * (1 - both((n - T.up - 4) / 40))          // the eye goes a little to the right with it, so there's room to see where he is
const near = (d, r) => d * r
// The lever: how far it's out of its crack, 0 to 1, and how it leans, in points at its top. It's iron, and shines only where hands have been
const lever = (out, tilt) => { const s = new Sheet(60, 60, 30, 52), L = LONG * out, top = [tilt, -L + Math.abs(tilt) * .16]; s.group(() => { s.line([[0, 3], top], 2.6, M.iron, {lift: .8}); if (L > 9) s.line([[tilt * .4, top[1] * .4 - 1.4], [tilt * .4, top[1] * .4 + 1]], 4.6, M.iron, {lift: -2.6}); s.line([[top[0] - 7, top[1] - .6 + tilt * .07], [top[0] + 7, top[1] - .6 - tilt * .07]], [3.6, 4.6, 3.6], M.iron, {lift: -1}) }, M.dark, 0); for (const x of [-4, 0, 3]) s.dot(top[0] + x, top[1] - 1.8, M.iron, 2.6); for (let y = 2; y < 8; y++) for (let x = -8; x < 9; x++) { const i = ((y + s.oy) * s.w + x + s.ox) * 4; s.data.fill(0, i, i + 4) } for (let x = -5; x < 6; x++) { s.put(x + s.ox, 1 + s.oy, M.dark, 0, 0, -1); if (Math.abs(x) < 4) s.put(x + s.ox, 2 + s.oy, M.dark, 0, 0, -1) } return s }
const SLOT = [69, 4], knob = (out, tilt) => [SLOT[0] + tilt, SLOT[1] - LONG * out + Math.abs(tilt) * .16 - 1]
// Black wax shines where red wax only gets lighter
const inked = l => C.black[l > 1.4 ? 3 : l > .5 ? 2 : l > -.6 ? 1 : 0]
// On its way down to the floor the letter gets smaller, for it goes away from us: one line of plain paper after the other is left out, and never one of its folds. k: 1 to 11, one for each picture. In the last five the candles' light leaves it, in the last two it touches the floor: what has run out of the seal goes behind the paper, and it leans
const COLS = [5, 32, 8, 29, 3, 34, 6, 31], ROWS = [4, 24, 7], LESS = [0, 1, 1, 2, 3, 3, 4, 5, 6, 7, 8, 8]
const away = (dots, k) => {
  const c = COLS.slice(0, LESS[k]), q = ROWS.slice(0, R(LESS[k] * 3 / 8)), dim = clamp((k - 6) / 5), tip = clamp((k - 9) / 2), run = [9.4, 8.2, 6.7][Math.max(0, k - 9)], L = []; for (let [x, y, m, l, nx, ny] of dots) {
    x = R(x); y = R(y); if (c.includes(x) || q.includes(y)) continue; if (m !== M.sheet && Math.hypot(x - 19, y - 17) > run) { m = M.sheet; l = -.2; nx = ny = 0 } if (m === M.sheet) { const f = y - 1.5 - 15.5 * (1 - Math.abs(x + .5 - 19) / 19); l = y < 1 ? lerp(l, 1.4, dim) : Math.abs(f) < .8 ? lerp(l, f < 0 ? 1.2 : -3.6, dim) : l * (1 - .7 * dim) - (y > 25 ? 2.8 : 1.7) * dim; nx = lerp(nx, .2, dim); ny = lerp(ny, -.12, dim) }
    let X = x - 19 + (x < 19 ? c.filter(v => v > x && v < 19).length : -c.filter(v => v < x && v > 19).length), Y = y - 27 + q.filter(v => v > y).length; X += R(tip * (1 + Y / 8)); Y += R(tip * (1.2 - (X + 15) / 12.5)); L.push([X, Y, m, l, nx, ny])
  } return L
}
const rimmed = s => { const {w, h, data: d} = s, L = []; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!d[i * 4 + 3] && [i - 1, i + 1, i - w, i + w].some(j => d[j * 4 + 3])) L.push([x, y]) } for (const [x, y] of L) s.put(x, y, M.dark, 0, 0, 0) }
// A letter that tips over: high is how much of its height one still sees, down to where it lies flat. seal: its wax. gone: how much of it has gone under the door
export function lying({high = 27, seal = M.wax, gone = 0, lean = 0, near = 0, k: far = 0} = {}) {          // near: he has it over his own candles, and they light it from below
  const p = letter(1), s = new Sheet(60, 40, 30, 32), k = high / 27, W = 34, z = W / 38; if (high > 22) { const on = new Set(p.dots.filter(d => d[2] === M.wax).map(([x, y]) => R(x) + "," + R(y))), black = p.dots.map(([x, y, m, l, nx, ny]) => [x, y, m === M.wax && seal !== M.wax ? (y < 22 || on.has(R(x) - 1 + "," + R(y)) ? inked(l) : C.black[3]) : m, l, nx, ny]); for (const [x, y, m, l, nx, ny] of far ? away(black, far) : black.map(([x, y, ...o]) => [x - 19, y - 27, ...o])) s.put(R(x + 30), R(y + 32), m, nx, ny, l); if (far > 9) rimmed(s); return s }          // black before black: the ribbon has one light edge
  const up = near ? .35 : -.9 * (1 - k) - .1, cut = R(gone * high); for (let y = cut; y < high; y++) for (let x = 0; x < W; x++) { const u = (y + .5) / high, X = R(x - W / 2 + (1 - u) * lean), edge = y === high - 1 ? -2.2 : y === 0 || x === 0 || x === W - 1 ? -1.2 : 0, flap = 1 - Math.abs(x + .5 - W / 2) / (W / 2), line = Math.abs(u - .06 - flap * .56) * high < .7; s.put(X + 30, y - high + 32, M.sheet, near ? .25 : 0, up, (near ? .5 : 0) + edge + (line ? -2 : 0) + .6 * (grain(x >> 1, y + 5) - .5)) }
  // The seal, and under it the two ends of its ribbon, which hang over the front edge as long as any of it is there: without them a red oval on white is a mouth
  const h = Math.max(3, 9 * k + 1.2), cy = (.56 * high), low = [seal === M.wax ? seal : inked(-1), -1.4], into = v => [seal === M.wax ? seal : inked(v + .4), v]; for (const d of [-1, 1]) for (let y = Math.max(cut, R(cy)); y < high + 2 + (d > 0); y++) { const x = R(d * (1.4 + .5 * Math.min(3, Math.max(0, y - cy - 1)))) - (d < 0); for (const j of [0, 1]) if (y < high + 1 + (d > 0) || j === (d > 0 ? 1 : 0)) s.put(x + j + 30, y - high + 32, low[0], 0, 0, y < high ? low[1] : low[1] - .9) }
  for (let y = Math.max(cut, Math.floor(cy - h / 2)); y < cy + h / 2; y++) for (let x = -4; x <= 4; x++) { const d = Math.hypot(x / 4.6, (y + .5 - cy) / (h / 2 + .3)); if (d < 1) { const l = x === -2 && y === Math.floor(cy - h / 2) + 1 ? 2.6 : d > .8 && y > cy ? -1.2 : Math.abs(x) < 2 && Math.abs(y + .5 - cy) < 1.1 ? -.8 : .6; s.put(x + 30, y - high + 32, ...(([m, v]) => [m, 0, up, v])(into(l))) } } return s
}
// And as it stays: on its lower edge, leaning against the front leg of his chair, four corners, the flap shut, its black seal whole. up: 1 it has just been let go and still stands upright, 0 it leans
const laid = (up = 0) => {
  const s = new Sheet(50, 44, 24, 34), A = [-15 - up, -18.4 - 3 * up], B = [12.6 - up, -20.6 - 3 * up], K = [15, -1], D = [-13, 1.4], S = [-.6 - up * .5, -9.6 - 1.4 * up]; s.group(() => s.poly([A, B, K, D], M.sheet, {flat: true, tilt: [.2, -.12], lift: -1.7, tone: (x, y) => (x + y * .3 < -8 ? -.7 : 0) + .5 * (grain(x >> 1, y >> 1) - .5)}), M.dark, 0)
  s.line([D, K], 1, M.sheet, {flat: true, lift: -2.8}); s.line([[B[0] - .6, B[1] + 1], [K[0] - .6, K[1] - 1]], 1, M.sheet, {flat: true, lift: 1.2}); s.line([A, B], 1, M.sheet, {flat: true, lift: 1.4}); for (const q of [A, B]) { s.line([[q[0], q[1] + 1], [S[0], S[1] + 1]], 1, M.sheet, {flat: true, lift: 1.2}); s.line([q, S], 1.2, M.sheet, {flat: true, lift: -3.6}) } for (const q of [K, D]) s.line([q, [lerp(q[0], S[0], .8), lerp(q[1], S[1], .7)]], 1, M.sheet, {flat: true, lift: -1.7})
  for (let y = -5; y < 6; y++) for (let x = -5; x <= 5; x++) { const d = Math.hypot(x / 5.2, y / 4.9) + .14 * (grain(x + 3, y) - .5); if (d < 1) { const rim = d > .62 && d < .86 && x + y < 1, sign = Math.abs(x) + Math.abs(y) === 2; s.put(R(S[0]) + x + s.ox, R(S[1]) + y + s.oy, rim || sign ? M.nose : M.dark, 0, 0, rim ? (x < 1 ? 2.2 : 1) : sign ? .8 : -.4) } }          // out of what his cave has: it still stands there when the house is long gone
  if (!up) for (let x = -15; x < 15; x++) { const y = R(lerp(D[1], K[1], (x - D[0]) / (K[0] - D[0]))) + 2; for (const [q, on] of [[y, x < 13], [y + 1, x % 2 && x < 9]]) { const i = ((q + s.oy) * s.w + x + s.ox) * 4; if (on && !s.data[i + 3]) s.put(x + s.ox, q + s.oy, M.dark, 0, 0, -1) } }          // it stands: its shadow begins at its foot, away from the candles
  return s
}
// What's in his coat of the hand can't be seen: the edge of the lapel cuts it off
const LAPEL = [[-88, 29], [-67, 26], [-64, 21], [-43, 10]], under = (s, dx = 0, dy = 0) => { for (let y = 0; y < s.h; y++) { const Y = (y - s.oy) / s.z + dy, i = Y < -67 ? 0 : Y < -64 ? 1 : 2, [p, a] = LAPEL[i], [q, b] = LAPEL[i + 1], edge = a + (b - a) * (Y - p) / (q - p) - dx; for (let x = 0; x < s.w && (x - s.ox) / s.z < edge; x++) s.data.fill(0, (y * s.w + x) * 4, (y * s.w + x) * 4 + 4) } return s }
export class Below {
  constructor(cave, {seed}) { this.c = cave; this.seed = seed; this.n = 0; this.pull = 0; this.tilt = 0; this.air = []; this.motes = this.dust(dice(seed + 41)); this.cooks = this.crew(dice(seed + 7)); this.r = dice(seed + 99); this.walk = {x: -9, at: 0, dir: 1, k: 1}; this.light = 1 }
  get l() { return this.c.life }
  says(name, v, side) { if (!this.dry) this.c.ear?.says?.(name, v, side) }
  *makes() {
    const st = this.c.stage, g = st.g, gl = this.gl = !!g?.createTexture, L = st.layers; this.was = {rock: L.rock, mid: L.mid, near: L.near, ramp: st.ramp}; const w = gl ? st.wide : L.rock.w, reads = t => { if (!gl) return new Uint8Array(t.data); const d = new Uint8Array(w * H * 4), f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.readPixels(0, 0, w, H, g.RGBA, g.UNSIGNED_BYTE, d); g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(f); return d }
    const own = {}; for (const k of ["rock", "mid", "near"]) { own[k] = reads(L[k]); yield } const h = this.h = new House(w, own); yield* h.makes(); const d = ramp(); this.ramp = gl ? st.texture(8, d.length / 32, d) : d; this.tex = {}; for (const k of ["rock", "mid", "near"]) { this.tex[k] = gl ? st.texture(w, H, null) : {w, h: H, data: null}; yield } yield* this.rehearses()
  }
  // The rest is found by playing it where nobody sees it
  *rehearses() {
    const st = this.c.stage, asked = new Set(), todo = [], none = () => ({w: 1, h: 1, ox: 0, oy: 0, u: 0, v: 0, more: {heart: [0, 0]}}), quiet = {part: (k, make) => { if (!asked.has(k)) { asked.add(k); if (!/^(staff|stone|fl|spark)/.test(k)) todo.push([k, make]) } return none() }, sprite() {}, push() {}, dot() {}, start() {}, finish() {}, layers: {}, raw: null}, Life = this.l.constructor, life = new Life(this.seed, {born: true}); life.s.from = this.l.s.from
    const me = Object.assign(Object.create(Below.prototype), this, {c: {stage: quiet, life, ear: {}}, air: [], walk: {...this.walk}, dry: true, r: dice(this.seed + 99)}); life.run(me.play()); for (let n = 1; n < T.ends + 12; n++) { life.step(); me.step(n); me.paint(); while (todo.length) { st.part(...todo.shift()); yield } if (n % 6 === 0) yield }
    // his book lies in his hand in eight ways, and which of them comes at the very end nobody knows beforehand
    const b = life.s.book; for (let k = 0; k < 8; k++) { Object.assign(b, {n: k % 4, lean: k & 4 ? 2 : 0}); me.paint(); while (todo.length) { st.part(...todo.shift()); yield } yield }
  }
  // ---- who works in the kitchen: on the rim, on the shelves, at the spoon
  // far: on the other side of the pot, odd: 1 we see it from the side, 2 from behind, hangs: from the rim or from a handle. Each does what it does in its own time: it crawls along on its thumbs, it bends down and tastes, it looks round
  crew(r) { const L = [[-23, -5, 1], [3, -7, 1], [-33, 5, 0], [-9, 8.6, 0, 2], [29, 6.4, 0, 1], [49.6, 17.6, 2], [-49.6, 17.6, 2]].map(([x, y, far, odd = 0]) => ({x, y: POT.rim + y, odd, far: far === 1, hangs: far === 2, at: Math.floor(130 * r()), every: 84 + Math.floor(50 * r()), way: r() < .5 ? 1 : -1})); return L }
  does(c, n) { const u = (n + c.at) % c.every, go = (v, d) => [1 + (v >> 2) % 2, d * (v >> 2)]; if (c.hangs) return [u < 6 ? 1 : u < 12 ? 2 : u > 40 && u < 74 ? 3 : 0, 0]; if (u < 20) return go(u, c.way); if (u < 34) return [0, c.way * 5]; if (u < 46) return [u > 41 ? 4 : 3, c.way * 5]; if (u < 54) return [c.way > 0 ? 5 : 6, c.way * 5]; if (u >= c.every - 22 && u < c.every - 2) { const [a, d] = go(u - c.every + 22, -1); return [a, c.way * (5 + d)] } return [u % 37 > 34 ? 7 : 0, u < c.every - 22 ? c.way * 5 : 0] }
  dust(r) { return Array.from({length: 26}, () => ({x: 250 * r(), y: H + 300 * r(), d: .6 + .9 * r()})) }
  things(n, kx) {
    const b = this.h.b, L = [], P = FLOORS[1], X = 143, Y = P.foot - 6, d = .8, put = (f, s, x, y, d, flip) => L.push({f, s, x, y, d, flip}), at = (x, y) => [X + x / d, Y + y / d], i = R(n / 6) % 6, turn = Math.floor(n / 4) % 12, S = b.spoon[turn]
    if (this.e < 560) {
      put(1, b.glow[(i + 2) % 6], X, Y + 2, d - .02); const sits = c => { const [i, dx] = this.does(c, n); if (!c.odd) return put(1, (c.hangs ? b.hung : b.cooks)[i], ...at(c.x + dx, c.y), d); const back = c.odd === 2; put(1, b.odd[+back][back ? [0, 0, 0, 1, 1, 2, 3, 0][i] : [0, 1, 0, 2, 2, 0, 0, 0][i]], ...at(c.x + (back ? 0 : dx), c.y), d, !back && (c.way > 0) !== (i > 0 && (n + c.at) % c.every > 60)) }; for (const c of this.cooks) if (c.far) sits(c)
      put(1, b.pot[Math.floor(n / 7) % 3], X, Y, d); put(1, S.s, X, Y, d); for (const [k, u] of [.64, 1.16].entries()) { const [x, y] = S.on(u); put(1, b.wings[(Math.floor(n / 2) + k * 2) % 6], ...at(x + (k % 2 ? 3 : -3), y - 7 + Math.sin(n * .9 + k) * 1.2), d, k % 2 === 1) }
      for (const c of this.cooks) if (!c.far) sits(c); put(1, b.fire[i], X, Y + 1, d)
    }
    if (this.e > 380 && this.e < 1700) { const top = FLOORS[2].water + 66, q = .9, k = this.breath(n), t = this.twitch(n), X = SIDE + (84 - 72) / q + t; put(2, b.hide, X, top, q); put(2, b.gills[k], X + GILLS.x / q, top + GILLS.y / q, q); const [z, g] = this.watches(n); put(2, b.eyes[z][g], X + EYE.x / q, top + EYE.y / q, q) }
    this.h.things = L
  }
  // It comes by, sees him, and doesn't let him out of it. And when the hand comes it shuts, as slowly as something shuts that nobody has ever done any harm to
  watches(n) { const u = n - T.pat; return [u < 3 ? (n > 352 && n < 355 ? 2 : 0) : u < 7 ? 1 : u < 11 ? 2 : u < 15 ? 3 : 4, u < -14 ? 0 : u < -12 ? 1 : u < -5 ? 2 : u < 4 ? 3 : 4] }
  // He breathes, slowly: his gills go wide once while one goes by. And when the hand comes, a shiver runs down his side
  breath(n) { const u = (n - T.pat - 18) / 38; return u < 0 || u > 1 ? 0 : R(3 * Math.sin(Math.PI * u) ** .8) }
  twitch(n) { const u = n - T.pat - 26; return u < 0 || u > 26 ? 0 : [0, 1, 3, 4, 3, 1, 0, 2, 3, 2, 1, 0, 1, 2, 1, 0, 0, 1, 1, 0][u >> 0] || 0 }
  // ---- the clock
  step(n) {
    this.n = n; const e = this.p = deep(n); this.kx = side(n); this.e = n < T.goes ? 0 : n > T.there - 2 ? 0 : e - 2 * (1 - both((n - T.goes) / 40)); this.v = deep(n + 1) - e; if (n >= T.sinks) this.things(n, this.kx)
    if (n > T.up + 8 && n < T.there && n % 2 === 0) for (let i = 0; i < 9; i++) this.l.s.draught[i] = n % 4 ? 1 : -1; if (n === T.there + 3) this.l.s.draught = {}; this.air = this.air.filter(b => { b.x += b.vx; b.y += b.vy - this.v * b.d; b.vx *= .97; return --b.life > 0 && b.y > -10 && b.y < H + 8 }); this.sounds(n); const l = this.l
    if (n === T.sinks || n === T.second) this.jolt(n === T.sinks ? 1 : .7); if (n >= T.goes && n < 170 && n % 3 === 0 || n === T.there - 1) for (let i = 0; i < (n === T.there - 1 ? 40 : 3); i++) { const a = Math.PI * (1.08 + .84 * this.r()), c = Math.cos(a), q = Math.sin(a); l.puff(104 * c, -3 + 22 * q, {vx: .3 * (this.r() - .5), vy: -.5 - 1.2 * this.r(), g: .02, slow: .94, life: 12 + 14 * this.r() | 0, m: M.rim, lift: -2.4 + 1.2 * this.r(), fade: .14}) }
    if (n >= T.there - 1 && n < T.there + 6 && this.post?.rests) this.post.hop = [1, 3, 3, 2, 0, 1, 0][n - T.there + 1]
    // somebody walks about in there, and stands still when it stops
    const w = this.walk; if (n < T.stops + 40) { if (n % 9 === 0) { w.at = 1 - w.at; if (n > T.stops - 40 && n < T.stops + 34) this.says("step", .22 + (n > T.stops ? .1 : 0), .55) } w.x += w.dir * .55; if (Math.abs(w.x) > 11) w.dir *= -1 } else if (n < T.taken - 14) { if (n % 12 === 0 && Math.abs(w.x - 1) > 1.5) { w.at = 1 - w.at; w.x += Math.sign(1 - w.x) * 4 } }
    if (e > FLOORS[2].water + 60 && e < 1300 && n % 2 === 0 && this.breath(n) > 1) for (let i = 0; i < 2; i++) { const [x, y] = this.h.at ? [CX + (SIDE + 13 + GILLS.x / .9 + 24 - this.kx) * .9 + 34 * (this.r() - .5), HOR + (FLOORS[2].water + 66 + (GILLS.y + 30) / .9 - (e - LOW)) * .9 + 24 * (this.r() - .5)] : [0, 0]; this.air.push({x, y, vx: -.8 * this.r(), vy: -1.6 - this.r(), d: .9, w: this.r() < .35 ? 2 : 1, life: 60, m: C.water[4 + (this.r() < .4 ? 1 : 0)]}) }
  }
  jolt(k) { const l = this.l, s = l.s; l.onFeel?.("thud"); this.jolts = this.n; l.run((function* () { for (const v of [k > .8 ? 2 : 1, 1, 0]) { s.hop = v; yield 1 } })()); for (const o of l.flock) if (o.r.on && o.mode === "hang") l.run((function* () { yield 1; for (const [v, n] of [[2, 2], [3, 2], [-2, 4], [1, 4], [0, 1]]) { o.push = R(v * k * (o.r.x < 0 ? -1 : 1)); yield n } })()); s.draught = {}; l.run((function* () { for (const v of [1, -1, 1, 0]) { for (const i of [0, 1, 6, 7, 8]) s.draught[i] = v; yield 3 } })()) }
  // What's always to be heard in his cave: the two fires and the air. k: how much of it
  hum(k, over) { if (this.dry) return; const e = this.c.ear; (e?.loops || []).forEach((id, i) => Shell.tune?.(id, {volume: (ALWAYS[i]?.[1] || 0) * k, over})); if (e?.until) e.until = k < 1 ? {breath: 1e4, drop: 1e4} : {breath: 90, drop: 260}; this.still = k < 1 }
  sounds(n) {
    if (n === T.goes + 34) this.hum(.4, 2600); if (n === T.pat - 66) vast(this, "breath1", .85, .45, .6); if (n === T.sees - 4) this.hum(.04, 600); if (n === T.stops - 44) this.hum(.5, 1800); if (n === T.up + 4) this.hum(1, 900)          // in the nothing even that stops
    const at = {[T.grip]: ["claws", .6], [T.pull]: ["stone", .3], [T.pull + 6]: ["stone", .3], [T.pull + 12]: ["set", .4], [T.push + 5]: ["set", 1], [T.sinks]: ["thud", 1], [T.second]: ["thud", .8], [T.goes + 2]: ["stone", .7], [T.goes + 24]: ["stone", .5], [T.dark]: ["breath", .7], [T.stops - 2]: ["set", .7], [T.stops]: ["thud", .8], [T.there - 1]: ["thud", 1], [T.there + 3]: ["set", .4], [T.there + 12]: ["set", .5]}[n]; if (at) this.says(...at)
    if (n > T.goes + 30 && n < T.dark - 20 && n % 34 === 0) this.says("stone", .16); if (n > T.up && n < T.there - 8 && n % 11 === 0) this.says("stone", .4)
  }
  // ---- what he does
  *play() {
    const l = this.l, s = l.s, me = this, wait = function* (n) { while (me.n < n - 1) yield 1 }, a = s.armR, {left: x, mid: m, right: y} = s, go = glides(set, a)
    const comes = (list, first = 0) => l.run((function* () { yield first; for (const v of list) { me.pull = v; yield 2 } })(), "pull"); yield* wait(T.reach - 4); comes([.12, .26, .4, .52, .62, .7]); this.says("stone", .3, .3)          // what he wants sets off before he does
    yield* wait(T.reach); while (l.busy.leaf) yield 1; l.hush("armR", "right"); a.tap = -1; y.look = 0; Object.assign(y, {tip: 8, lid: 0, ear: 0, jaw: 0})
    // Without looking: over the arm of the chair, down beside it, the hand open on the way, the shoulder after it; and what he wants comes up out of the floor to meet it, for his arm is only as long as it is
    this.outer = true;
    const sinks = (k, n = 2) => l.run((function* () { const a = s.lowR || 0; for (let i = 1; i <= n; i++) { s.lowR = lerp(a, k, i / n); yield 1 } })(), "lowR")
    yield* go([[[61, -56], [55, -48], "lie", 1, {wide: 1}]]); sinks(4, 8); yield* go([[[62, -57], [58, -46], "case", 1, {loose: 3}], [[63, -57], [62, -43], "case", 1, {loose: 3}], [[64, -56], [66, -40], "case", 1, {loose: 3}], [[65, -56], [69, -37], "case", 1, {loose: 3}], [[66, -54], [71, -35], "case", 1, {loose: 3}], [[66, -53], [71, -33], "case", 2, {loose: 3}], [[66, -51], [71, -31], "case", 3, {loose: 3}]]); y.look = 2; y.ear = -.6
    yield* wait(T.grip); for (const [v, z, n] of [[-29.6, 3, 2], [-28, 3, 2], [-26.6, 2, 1], [-25.6, 1, 1], [-24.8, 0, 1]]) { set(a, bends([70, v], s.lowR), [70, v], "case", {loose: z}); yield n } y.ear = 0
    const hold = () => { const [X, Y] = knob(me.pull, me.tilt), w = [X, Y - 12.4]; s.lowR = 4 - 2.4 * clamp((-10 - w[1]) / LONG) + clamp(-me.tilt / 8, 0, 2); set(a, bends(w, s.lowR), w, "case") }
    yield* wait(T.pull); for (const [v, n] of [[.74, 1], [.78, 1], [.8, 4], [.85, 1], [.9, 1], [.91, 4], [.96, 1], [1, 1], [1.03, 2], [1, 3]]) { me.pull = v; hold(); yield n }
    yield* wait(T.push - 4); for (const [v, n] of [[2, 4], [2, 0], [-2, 1], [-6, 1], [-9, 1], [-8, 2], [-8, 1]]) { me.tilt = v; hold(); if (n) yield n }
    yield* wait(T.sinks + 9); y.look = 0; a.loose = 2; yield 1; a.loose = 3; yield 1; sinks(0, 7); yield* go([[[70, -58], [62, -29], "case", 1, {loose: 3}], [[68, -58], [62, -34], "case", 1, {loose: 3}], [[66, -57], [62, -38], "case", 1, {loose: 3}], [[64, -57], [61, -42], "case", 1, {loose: 3}], [[62, -57], [58, -46], "case", 1, {loose: 3}], [[61, -57], [55, -49], "lie", 2, {wide: 1}]]); set(a, LIE.elbow, LIE.wrist, "lie")
    // The one on this side looks at everything that comes by. The one in the middle reads. The third one sleeps
    this.outer = false; yield* wait(112); y.tip = 4; y.look = 0; y.y = -2; yield* wait(150); y.look = 2; y.tip = 8; yield* wait(178); for (const [q, n] of [[-2, 3], [-1, 3], [-2, 3], [-1, 3], [-2, 3], [-1, 8]]) { y.y = q; yield n } y.tip = 12; y.jaw = .2; y.x = 5
    yield* wait(T.page); l.busy.armR = false; l.stop("mid"); m.look = 1; yield* l.leaf(); l.busy.armR = true; m.look = -1; yield 6; l.run(l.reading(), "mid"); yield* wait(256); y.look = -1; y.tip = 4; yield 20; y.jaw = 0; y.x = 3; y.look = 0; y.tip = 8
    yield* wait(336); y.tip = 0; y.look = 2; yield* wait(362); y.ear = .6; y.x = 1; y.tip = 4
    // And that one wants to be stroked when he comes by. UP: from the arm of the chair out in front of him, the elbow goes round under the hand and is seen on its way
    yield* wait(T.pat - 12); const P = (w, what, n, o) => [elbow(w, 1), w, what, n, o], UP = [[[62, -58], [64, -56], "lift", 1], [[58, -54], [67, -57], "perch", 1], [[52, -48], [71, -59], "perch", 1]]; yield* go([[[61, -57], [56, -50], "lie", 2, {wide: 1}], ...UP, P([74, -60], "perch", 1), P([80, -61], "push", 2), P([85, -61], "push", 2)]); this.says("cloth", .4, .4)
// Flat on its cheek; the cheek goes up and takes the hand along a little, again and again. Then there's the collar, and he knows without looking where it is: the hand lifts, lets it by, and strokes on behind it
    for (const [w, n, o, what] of [[[88, -57], 1, 0], [[89, -58], 3, .8], [[89, -60], 3, .8], [[89, -62], 3, .8], [[89, -64], 3, .8], [[88, -66], 2, .4], [[83, -68], 2, 0], [[78, -67], 3, 0, "perch"], [[77, -64], 7, 0, "perch"], [[82, -60], 2, 0], [[87, -57], 1, 0], [[89, -58], 2, .8], [[89, -60], 2, .8], [[89, -62], 2, .8], [[89, -64], 3, .8], [[88, -67], 2, .4]]) { set(a, elbow(w, 1), w, what || "push", {loose: o}); yield n } y.ear = 0; yield* go([P([82, -66], "push", 2), P([74, -62], "perch", 1), ...[...UP].reverse(), [[61, -57], [55, -50], "lie", 2, {wide: 1}]]); set(a, LIE.elbow, LIE.wrist, "lie")
    // Then there's nothing. It goes on for a while. The candles notice it first: three of them, one after the other, make themselves small. And then he's not reading any more, he's listening: the ears go up, one head after the other comes away from the book, and the book sinks by itself
    yield* wait(T.dark + 8); y.look = 0; y.tip = 8; yield* wait(T.sees - 6); l.run((function* () { for (const [k, n] of [["1,2", 7], ["7,0", 6], ["1,1", 1]]) { s.wicks = me.small = {...me.small, [k]: "low"}; yield n } })(), "low")
    yield* wait(T.sees); while (l.busy.leaf) yield 1; l.stop("mid"); l.stop("left"); l.busy.mid = l.busy.left = true; Object.assign(y, {ear: -.6, tip: 2, y: -2}); yield 2; y.y = -3; yield 4; m.ear = .5; me.hark = .3; yield 1; m.ear = .9; me.hark = .6; yield 1; me.hark = .85; yield 1; me.hark = 1; yield 2; m.ear = .5; yield 1; m.ear = 0; Object.assign(m, {read: 0, lid: .4, down: .5, look: 1.5}); yield 3; Object.assign(m, {down: .25, y: -1, look: 2}); yield 4; Object.assign(m, {down: 0, y: -2, look: 3}); yield 3          // he's still reading, and his ears are already up; after them the head, and then nothing of him moves any more: as a dog does it, ears first, in the same order and as long
    for (const v of [1, 2, 3]) { s.book.y = -49 + v; s.armL.wrist[1] += 1; yield 2 } Object.assign(x, {lid: .5, tip: -4, ear: -.6, y: -5}); yield 4; x.lid = 0; x.tip = 0; yield 3; x.look = 1
    // Then there was something, very far away, and the head goes over to that side, slowly, because it can't make it out. And it's still nothing, for a long time
    yield* wait(T.sees + 40); this.says("step", .2, .9); yield 4; m.look = 4; y.look = 2; y.ear = 0; for (const v of [2, 4, 6, 8]) { m.tip = v; if (v === 6) { m.x = 1; y.x = 5; y.tip = 4 } yield v === 2 ? 4 : 5 } x.ear = 0; yield* wait(T.stops - 14); m.lid = .3; for (const [v, n] of [[6, 3], [4, 3], [2, 2], [0, 1]]) { m.tip = v; if (v === 4) { m.x = 0; m.look = 3.5 } yield n } m.look = 2
    yield* wait(T.stops + 1); m.y = -1; for (const v of [.5, 0]) { me.hark = v; yield 1 } m.y = 0; y.y = -1; l.run((function* () { yield 24; for (const k of ["1,1", "7,0", "1,2"]) { delete me.small[k]; yield 9 } s.wicks = null })(), "low"); yield* E.closes(l); m.look = 1.5; for (let v = 0; v < 3; v++) { s.armL.wrist[1] -= 1; yield 1 } m.down = 0; m.read = 0; m.lid = .4; m.look = 3; yield* wait(T.stops + 34); y.ear = -.6; y.x = 5; yield 6; x.ear = -.6; m.tip = 6; yield* wait(T.coat - 4)
    // The letter was in his coat all the time: the hand goes in under the lapel, looks for it, and has it between two claws. He holds it as one holds what isn't one's own
    const at = (w, what, dx, dy, n, o) => { set(a, elbow(w, 1), w, what, o); if (this.post) Object.assign(this.post, {x: w[0] + dx, y: w[1] + dy, ...(o?.high && {high: o.high})}); return n }
    yield* go([[[61, -57], [56, -51], "lie", 2, {wide: 1}]]); this.told = true; this.clip = true; this.says("cloth", .4, .2); const inside = (up, fore, n, what = "slide") => { const [e, w] = told(up, fore); set(a, e, w, what); if (this.post) Object.assign(this.post, {x: w[0] - 36, y: w[1] + 12}); return n }; for (const v of [[21, 132, 1, "lift"], [7, 124, 2, "lift"], [3, 138, 1], [10, 155, 1], [20, 176, 1], [34, 196, 1], [46, 209, 2], [54, 216, 5], [49, 211, 2], [55, 218, 5]]) yield inside(...v)
    this.post = {high: 27, tuck: 1}; this.says("paper", .8, .2); for (const v of [[53, 238, 1], [51, 258, 1], [48, 275, 1], [44, 289, 1]]) yield inside(...v); this.clip = this.told = false; this.post.tuck = null
    yield at([74, -80], "swing", -20, 41, 2); yield at([71, -80], "swing", -12, 41, 1); yield at([68, -80], "lift", 10, 38, 1); yield at([74, -80], "lift", 14, 38, 2); y.x = 6; y.tip = 12; yield at([79, -79], "perch", 20, 39, 8); m.tip = 0; y.x = 5
    yield* wait(T.lays - 12); for (const [w, n] of [[[78, -80], 3], [[80, -78], 3]]) yield at(w, "perch", 20, 38, n); y.tip = 4
    for (const [w, what, hi, dx, dy, n] of [[[83, -73], "perch", 25, 21, 33, 1], [[85, -66], "perch", 17, 24, 26, 1], [[84, -59], "push", 11, 32, 19, 2], [[86, -55], "push", 8, 40, 15, 2]]) yield at(w, what, dx, dy, n, {high: hi})
    this.says("paper", .4, .5); Object.assign(this.post, {lies: 1, high: 7}); for (const [k, n] of [[0, 8], [.16, 2], [.3, 2], [.44, 3]]) { this.post.gone = k; const w = [86, -54 - 3 * k]; set(a, elbow(w, 1), w, "push"); yield n } yield 6; yield* go([P([84, -55], "push", 2), P([80, -57], "push", 3)])
    // Nobody moves. Then it's taken
    yield* wait(T.taken); this.says("paper", 1, .6); this.post.gone = .7; yield 1; this.post = null; l.onFeel?.("tap"); y.ear = .9; y.x = 1; y.tip = 8; x.ear = .8; m.lid = 0; set(a, elbow([74, -61], 1), [74, -61], "perch"); yield 1; yield* go([...UP].reverse()); yield 3; y.ear = 0
    // So soon nobody can have read it
    yield* wait(T.answer); this.says("paper", .7, .6); for (const [k, n] of [[.8, 2], [.6, 2], [.42, 2], [.2, 2], [0, 1]]) { this.post = {x: 121, y: -49, high: 7, lies: 1, gone: k, black: 1}; yield n } y.ear = -.6; y.x = 3; yield 16; y.look = 2; x.look = 1; yield* wait(T.takes)
    // He holds it up as he held the other one, by one corner, and has a look at it: the same letter, only its seal is black. And that's as far as he goes. It isn't opened, it's laid down, under his own hand
    yield* go([...UP.slice(1), P([74, -60], "perch", 1), P([82, -56], "push", 2), P([86, -54], "push", 2)]); this.post.lies = 0; for (const [w, what, hi, dx, dy, n] of [[[86, -55], "push", 8, 40, 15, 2], [[84, -59], "push", 11, 32, 19, 1], [[85, -66], "perch", 17, 24, 26, 1], [[83, -73], "perch", 25, 21, 33, 1], [[80, -78], "perch", 27, 20, 38, 2], [[74, -79], "perch", 27, 20, 39, 1]]) yield at(w, what, dx, dy, n, {high: hi})
    this.says("paper", .5, .4); y.x = 6; y.tip = 12; yield at([72, -79], "perch", 20, 39, 3); m.tip = 6; m.lid = .5; yield 10; m.tip = 0; m.lid = .4; y.x = 5; y.tip = 4; for (const [w, n] of [[[73, -76], 1], [[77, -71], 1], [[79, -65], 1], [[79, -58], 1]]) { yield at(w, "perch", 20, 38, n); this.post.k = (this.post.k || 0) + 1 }
    // Down beside the chair with it, on its edge against the leg, and there it stands. The hand doesn't come back: where it is now, the lever is too
    const down = (E, w, n, o = 0, dx = -2, dy = 39) => { set(a, E, w, "case", {loose: o}); Object.assign(this.post, {x: w[0] + dx, y: w[1] + dy, high: 27}); this.post.k++; return n }; const turns = (E, w, dx) => { set(a, E, w, "perch"); Object.assign(this.post, {x: w[0] + dx, y: w[1] + 38, high: 27}); if (dx < 17) this.post.k++; return 1 }; yield turns([54, -47], [84, -52], 17); yield turns([60, -52], [87, -45], 12); this.outer = true; sinks(3, 7); yield down([67, -57], [80, -39], 1, 0, 8, 38); yield down([68, -56], [72, -36], 1, 0, 3, 38); yield down([69, -57], [64, -34], 1, 0, -4, 36); yield down([69, -57], [58, -33], 1, 0, -7, 35); yield down([69, -57], [56, -32], 1, 0, -7, 33); yield down([69, -57], [56, -32], 1, 0, -7, 34)
    this.says("paper", .4, .3); this.post = {rests: 1, up: 1}; a.loose = 1; yield 1; a.loose = 3; yield 1; this.post.up = 0; this.says("tap", .22, .3); yield 2
    // Up. He doesn't need to be told
    const over = (w, n, z) => { set(a, bends(w, s.lowR), w, "case", {loose: z}); return n }; set(a, [70, -63], [57, -34], "case", {loose: 3}); yield 1; yield over([57, -36], 1, 3); yield over([60, -35], 2, 3); yield over([61, -31], 1, 3); yield* wait(T.lever - 3); hold(); a.loose = 3; yield 1; a.loose = 1; yield 1; a.loose = 0; yield 2; for (const [v, n] of [[-9, 2], [-5, 1], [0, 1], [6, 1], [11, 1], [10, 2]]) { me.tilt = v; hold(); if (v === 6) this.says("set", 1, .3); yield n }
    yield* wait(T.up + 12); x.ear = y.ear = .8; m.ear = 1; yield* wait(T.there - 6); for (const v of [6, 2, 0]) { me.tilt = v; hold(); yield 1 } yield* wait(T.there + 2); x.ear = y.ear = m.ear = 0; yield* wait(T.there + 4); for (const [v, n] of [[.95, 1], [.88, 2], [.8, 1], [.74, 2], [.7, 2]]) { me.pull = v; hold(); yield n } comes([.6, .45, .3, .15, 0], 3); this.says("stone", .25, .3); sinks(0, 9); yield* go([[[66, -50], [70, -28], "case", 1, {loose: 2}], [[66, -53], [71, -31], "case", 1, {loose: 3}], [[66, -54], [71, -35], "case", 1, {loose: 3}], [[65, -56], [69, -37], "case", 1, {loose: 3}], [[64, -56], [66, -40], "case", 1, {loose: 3}], [[63, -57], [62, -43], "case", 1, {loose: 3}], [[62, -57], [58, -46], "case", 1, {loose: 3}], [[61, -56], [55, -48], "lie", 2, {wide: 1}]]); set(a, LIE.elbow, LIE.wrist, "lie")
    // He clears his throats
    m.look = 0; m.lid = 0; x.look = 0; y.look = 0; yield 2; for (const h of [x, m, y]) { h.jaw = .4; h.tip = (h.tip || 0) + (h === m ? 0 : h === x ? 4 : -4); this.says("tap", .3); yield 3; h.jaw = 0; yield 3 }
    yield* E.unfolds(l); yield* wait(T.ends - 1); yield* E.resumes(l); yield 2
  }
  // ---- the picture
  paint() {
    const st = this.c.stage, n = this.n, on = n >= T.sinks && n < T.there + 28
    if (on && !this.dry && this.tex) {
      const h = this.h; h.eye = this.e - LOW; h.paint(this.e, this.kx, n, {px: -R(this.kx), py: R(this.p - this.e), v: this.v}); this.gate(h); const put = (k, data) => { if (!this.gl) { this.tex[k] = {w: h.w, h: H, data}; return } const g = st.g; g.bindTexture(g.TEXTURE_2D, this.tex[k]); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, h.w, H, g.RGBA, g.UNSIGNED_BYTE, data) }
      put("rock", h.out); if (this.e < 460 || !this.blank) { put("mid", h.aside("mid", Math.max(0, this.e), this.kx, .5)); put("near", h.aside("near", Math.max(0, this.e), this.kx, 1.5)); this.blank = this.e >= 460 } Object.assign(st.layers, this.tex); st.ramp = this.ramp
    }
    try { this.draws(st, this.l.state, n) } finally { if (on && !this.dry) { for (const k of ["rock", "mid", "near"]) st.layers[k] = this.was[k]; st.ramp = this.was.ramp } }
  }
  // The door, and the light under it: whoever is behind it stands in it with two feet
  gate(h) {
    const [x, y] = h.at(126, SILL, 1.15), {w, px} = h, X = R(x), Y = R(y); this.door = null; if (Y > H + 110 || Y < -20) return; const s = h.b.gate, D = words(s); this.door = [X, Y]
    for (let b = 0; b < s.h; b++) { const v = Y + b - s.oy; if (v < 0 || v >= H) continue; for (let a = 0; a < s.w; a++) { const u = X + a - s.ox + 12, c = D[b * s.w + a]; if (c && u >= 0 && u < w) px[v * w + u] = c } }
    const {x: f, at, k} = this.walk, feet = [f - 4.5 + (at ? 0 : 2), f + 4.5 + (at ? 2 : 0)]; for (let b = -4; b < 0; b++) for (let a = -GATE.w + 1; a < GATE.w; a++) { const v = Y + b, u = X + a + 12; if (v < 0 || v >= H || u < 0 || u >= w) continue; const dark = k > 0 && feet.some(q => Math.abs(a - q) < (b === -1 ? 3.4 : 2.6)); px[v * w + u] = dark || !this.light ? (M.dark | 128 << 8 | 128 << 16 | 128 << 24) >>> 0 : (M.flame | 128 << 8 | 128 << 16 | R(128 + 16 * (b === -4 ? -.6 : b === -1 ? 1.8 : 3.6)) << 24) >>> 0 }
  }
  draws(st, s, n) {
    const {start, part, sprite, dot, finish} = st, had = ["start", "part", "sprite", "dot", "finish"].map(j => [j, Object.hasOwn(st, j), st[j]]), me = this, kx = this.kx || 0, e = n >= T.sinks ? this.e : 0, dx = -R(kx), dy = n >= T.sinks ? R(this.p - e) : 0; let g = -1, own = false, wet = null, away = false; const roof = new Set(ROOST.filter(b => !b.on).map((b, i) => CX + b.x)), wall = [R(-kx * .667), R(-e * .667)], ground = [R(-kx * .713), R(-e * .713)]
    const off = i => (i === 2 || i === 3 ? wall : i === 4 || i === 5 ? ground : [dx, dy])
    // (when his arm hangs down beside the chair, its sleeve is one of the folded ones: the approved one that hangs is made for his feet)
    const low = s.armR, b = R(s.breath) - R(s.lowR || 0), q = v => R(v * 2) / 2
    st.start = function (...o) { g = -1; own = false; away = false; return start.apply(this, o) }          // the store ran full in the middle of it: the same picture once more, from the beginning
    const tag = low && `elbow${R(low.elbow[0])}_${R(low.elbow[1])},wrist${R(low.wrist[0])}_${R(low.wrist[1])}`, works = low && low.what !== "lie" && (me.told ? {S: [41, -75.6 - b], E: [low.elbow[0], low.elbow[1] - b], W: [low.wrist[0], low.wrist[1] - b]} : reaches(low.wrist.map(q), b, me.outer))
    st.part = function (key, make, ...o) { if (works && key.includes(tag)) { if (key.startsWith("sleeve")) { const down = low.what === "case"; key = "own9sleeve" + JSON.stringify(works) + down; make = () => sleeved(works, down) } else if (key.startsWith("arm")) { const e = {what: low.what, tap: low.tap ?? -1, wide: low.wide || 0, loose: low.loose || 0}; key = "arm9" + JSON.stringify([works, e]); make = () => handed(works, e) } } if (me.hark && key.startsWith("mid")) { const h = s.mid, o = {tip: h.tip || 0, lid: h.lid || 0, look: h.look || 0, down: h.down || 0, short: 1 + .17 * me.hark, ear: h.ear || 0, read: h.read ? 1 : 0}; key = "own9mid" + JSON.stringify(o); make = () => middle(o) } if (me.clip && key.startsWith("arm") && low?.what === "slide") { const was = make; key += "in"; make = () => under(was()) } const p = part.call(this, key, make, ...o); p.key = key; return p }
    st.sprite = function (p, x, y, o) {
      const key = p.key || ""; if (own) return sprite.call(this, p, x, y, o); wet = null; away = false; if (key.startsWith("wax")) wet = off(g = Math.floor(key.split(",")[2] / 7)); let [a, b] = [dx, dy]; if (/^(wax|fl(?!y)|spark)/.test(key)) [a, b] = off(g); else if (/^(hang|toes)/.test(key) && roof.has(x)) [a, b] = wall; if (y + b < -40) { away = !!wet; return }
      if (key.startsWith("arm") && !o?.flip) { own = true; me.before(this, dx, dy); own = false }
      sprite.call(this, p, x + a, y + b, o); if (me.post?.rests && key.startsWith("lap")) { own = true; me.mail(this, dx, dy); own = false }          // it stands before his chair and his coat, and behind the lever and his hand
    }
    // What comes right after a group of candles is the wax that runs over it, see drip.js: it stays on its candle, and goes out of the picture with it
    st.dot = function (x, y, ...o) { if (away && !own && o[0] === M.cwax) return; const [a, b] = own ? [0, 0] : wet || [dx, dy]; return dot.call(this, x + a, y + b, ...o) }
    st.finish = f => { own = true; me.floats(st, n); own = false; finish.call(st, me.lamps(f, off, n)) }
    try { draw(st, s) } finally { for (const [j, mine, v] of had) if (mine) st[j] = v; else delete st[j] }
  }
  before(st, dx, dy) {
    if (this.pull > 0) { const o = [Math.round(this.pull * 20) / 20, this.tilt]; st.sprite(st.part("own9lever" + o, () => lever(...o)), CX + SLOT[0] + dx, GY + SLOT[1] + dy) }
    if (this.post && !this.post.rests) this.mail(st, dx, dy)
  }
  // (under the door it moves as far as it disappears)
  mail(st, dx, dy) { if (this.post.rests) return st.sprite(st.part("own9laid" + (this.post.up || 0), () => laid(this.post.up || 0)), CX + REST.x + dx, GY + REST.y + dy - (this.post.hop || 0)); const p = this.post, o = {high: p.high, seal: p.black ? M.dark : M.wax, gone: Math.round((p.gone || 0) * 8) / 8, ...(p.near && {near: 1}), ...(p.k && {k: p.k})}; let x = CX + p.x + dx, y = GY + p.y + dy; if (p.lies && this.door) { x = this.door[0] - 3; y = this.door[1] + 7 - R(o.gone * p.high) } if (p.tuck) o.in = [p.x, p.y]; st.sprite(st.part("own9letter" + JSON.stringify(o), () => (o.in ? under(lying(o), ...o.in) : lying(o))), x, y) }
  floats(st, n) { for (const b of this.air) st.dot(b.x, b.y, b.m, 0, b.w, b.w); const on = this.blown !== n; this.blown = n; if (this.p > 1500) for (const m of this.motes) { const v = this.v * m.d * .8, long = 1 + R(Math.abs(v) * .7 * clamp((Math.abs(v) - 9) / 14)); if (on) m.y -= v + (n % 9 ? 0 : 1); if (v > 1 && m.y < -4) { m.y += H + 8 + 20 * m.d; m.x = (m.x * 7.3 + 41) % 250 } else if (v < -1 && m.y > H + 4) { m.y -= H + 8 + long; m.x = (m.x * 7.3 + 41) % 250 } st.dot(m.x, m.y - (v < 0 ? long : 0), C.deep[m.d > 1 ? 5 : 4], 0, 1, long) } }
  lamps(f, off, n) {
    const P = GROUPS(CX, GY), [dx, dy] = off(0), L = []; for (const l of f.lamps) { const i = P.findIndex(g => Math.abs(g.x - l.x) < 7 && Math.abs(g.y - 20 - l.y) < 5), [a, b] = i < 0 ? [dx, dy] : off(i); if (l.y + b > -50 && l.x + a > -60) L.push({...l, x: l.x + a, y: l.y + b}) }
    if (n >= T.sinks && this.h) { const h = this.h, at = (X, Y, d) => [CX + (X - this.kx) * d, HOR + (Y - this.e + LOW) * d]; if (this.e < 600) { const [x, y] = at(143, FLOORS[1].foot - 8, .8), f = .16 * Math.sin(n * .9) * Math.sin(n * .37); const c = clamp((y + 80) / 70) * clamp((H + 70 - y) / 70) * (1 - .75 * clamp((Math.abs(this.v) - 8) / 40)); if (c > 0) L.push({x: x - 24, y, z: 9, r: 33, k: (1.7 + f) * c}, {x: x + 24, y, z: 9, r: 33, k: (1.7 - f) * c}, {x, y: y - 54, z: 12, r: 26, k: .7 * c}) }          // it comes and goes with the kitchen, and it's a dull one while he rushes past
      const u = clamp((this.e - 480) / 120) * clamp((1240 - this.e) / 120); if (u > 0) L.push({x: CX + 78 + dx, y: GY - 34 + dy, z: 24, r: 62, k: .8 * u})
      { const [x, y] = at(SIDE + (84 - 72 + EYE.x) / .9, FLOORS[2].water + 66 + EYE.y / .9, .9), k = clamp((y + 10) / 30) * clamp((H + 6 - y) / 30); if (k > 0) L.push({x: x - 20, y: y + 9, z: 20, r: 38, k: .85 * k}) }          // what gets to its eye of his candles
      if (this.door) { const [x, y] = this.door; if (y < H + 40) L.unshift({x: x + 8, y: y + 1, z: 7, r: 13, k: 1.8 * this.light}, {x: x - 10, y: y + 1, z: 7, r: 13, k: 1.5 * this.light}) } }
    const shift = p => (p ? [p[0] + dx, p[1] + dy, ...p.slice(2)] : p), low = clamp((this.e - 200) / 300) * (1 - clamp((n - T.up - 34) / 14)); return {...f, lamps: L.slice(0, 24), book: shift(f.book), fire: shift(f.fire), blaze: shift(f.blaze), pale: f.pale * (1 - .55 * low), from: n >= T.sinks && n < T.there + 28 ? "box" : f.from}
  }
  // The answer stands against his chair, and he hasn't opened it. By the next time it's gone
  leaves() { return {paint: (st, s) => { const {start, sprite, part} = st, had = ["start", "part", "sprite"].map(j => [j, Object.hasOwn(st, j), st[j]]); let on = false; st.start = function (...o) { on = false; return start.apply(this, o) }; st.part = function (k, m, ...o) { const p = part.call(this, k, m, ...o); p.key = k; return p }; st.sprite = function (p, x, y, o) { sprite.call(this, p, x, y, o); if (!on && (p.key || "").startsWith(s.away || s.stands != null ? "chair" : "lap")) { on = true; sprite.call(this, part.call(this, "own9laid0", () => laid(0)), CX + REST.x, GY + REST.y) } }; try { draw(st, s) } finally { for (const [j, mine, v] of had) if (mine) st[j] = v; else delete st[j] } }, drops() {}} }
  drops() { const st = this.c.stage; if (this.still) this.hum(1, 500); if (this.small && this.l.s.wicks === this.small) this.l.s.wicks = null; if (this.gl && st) for (const t of [...Object.values(this.tex || {}), this.ramp]) if (t) st.g.deleteTexture(t); this.tex = this.ramp = this.h = null }
}
export default {Below}
