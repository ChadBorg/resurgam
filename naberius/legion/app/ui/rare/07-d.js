// The big screen of it: the wall goes up like a painted sky, and there they are. Everything goes by the table in 07-c.js.
import {MAT as M, Sheet, grain} from "../paint.js"
import * as A from "./07-a.js"
import {HOLDS, Show, T, sags} from "./07-c.js"
const {LW, LH, RAIL, ROWS} = A, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, both = k => (k = clamp(k), k * k * (3 - 2 * k)), out = k => 1 - (1 - clamp(k)) ** 2, into = k => clamp(k) ** 2, R = Math.round, q = (v, n) => Math.round(v / n) * n
const NIGHT = 0xff050304
// How each of the nine is known: its size, its ears, what's missing from them. Their order: the five with the crosses from the left to the right, then the one at the rope, the two at the bellows, the old one
const LOOKS = [{}, {nick: 1, brow: .6}, {long: 1.1}, {droop: .5}, {wide: .4, brow: -.6, long: 1.2}, {nick: -1}, {}, {droop: .3}, {grey: 1, long: .85, droop: .35}], SIZE = [...ROWS.map(r => r[1]), .88, .8, .84, .74]
// The rope of the wall runs over a block up there and down to his hands
const ROPE = 48
// How far the wall is up, in rows: in three pulls, hand over hand, and it sinks back a little before the next one. And down again: first it slips, then it falls
export const wall = n => { if (n < T.hoist) return 0; if (n >= T.falls + 14) { const u = n - T.falls - 14, slip = 5 * out(u / 5) + 7 * out((u - 22) / 5); if (n < T.drops) return LH + 20 - slip; const d = (n - T.drops) / 9; return d < 1 ? (LH + 8) * (1 - into(d)) : [5, 7, 6, 3, 0, 1, 0][n - T.drops - 9] || 0 } const k = (n - T.hoist) / (T.up - T.hoist) * 3, i = Math.floor(k), f = k - i; if (i >= 3) return LH + 20; const S = [0, 62, 140, LH + 20]; return lerp(S[i], S[i + 1] + 5, both(f / .66)) - 5 * both((f - .7) / .3) }
const hauls = n => { if (n < T.hoist || n >= T.up) return n >= T.up && n < T.snap ? .12 : 0; const f = (n - T.hoist) / (T.up - T.hoist) * 3 % 1; return f < .66 ? both(f / .66) : 1 - both((f - .66) / .34) }
export class Loft {
  constructor() { this.kept = new Map(); this.back = new Uint32Array(LW * LH); this.lit = ""; this.row = [] }
  part(key, make, x = 0, y = 0) { let p = this.kept.get(key); if (!p) this.kept.set(key, p = A.bakes(make(), x, y)); return p }
  *makes() { { const g = A.loft(); let r; while (!(r = g.next()).done) yield; this.part("loft", () => r.value); yield } for (let i = 0; i < A.IDLE; i++) for (const up of [0, 1]) { const {s, x, y} = A.idle(i, up); this.part("idle" + i + up, () => s, x, y); this.row[i] = [x, y]; yield } const s = new Show(); for (let n = 1; n < T.end; n++) { s.step(n); if (n < T.hoist || n >= T.drops + 10) continue; for (const [k, make, x, y] of this.crew(n, s)) if (!this.kept.has(k)) { this.part(k, make, x, y); yield } } }
  // Where the face of each of them is, how it looks, and whether one sees it at all: [x, y, options, how far it has gone down behind the rail]
  faces(n, s) {
    const list = [], hush = n >= T.ducks - 8, peek = n >= T.faces, tremble = n >= T.looks && n < T.gathers ? (n >> 1) % 2 : 0
    for (let i = 0; i < 5; i++) {
      const [x, z] = ROWS[i], c = s.c[i], o = {...LOOKS[i], z, down: 1, lid: .5}; let dx = q(clamp((c.x - x) * .3, -6, 6), 2), dy = 0; const blink = (n + i * 37) % 97 < 3; o.tip = q(clamp(c.a * .16, -8, 8), 4)
      if (n < T.pulled) {
        if (i === 4) { const u = n - T.itches, v = n - T.sneeze; if (u >= 0 && v < 0) { o.puff = u % 9 < 5 ? 1 : 0; o.brow = -1; if (v > -16) { o.mouth = q(clamp((v + 16) / 13) * .7, .1); o.lid = v > -8 ? 1 : .6; o.down = .5; o.puff = 0; dy = -q(5 * both((v + 16) / 14), 1); o.wide = 0 } } else if (v >= 0) { o.lid = v < 9 ? 1 : 0; o.mouth = v < 4 ? 1 : v < 9 ? .4 : 0; o.down = v < 9 ? 1 : .6; dy = v < 3 ? 6 : v < 9 ? 3 : 0; o.wide = v < 9 ? 0 : 1; o.look = v > 12 ? -.8 : 0; if (v < 3) o.tip = -8 } }
        else if (n >= T.box + 5) { o.look = .9; o.down = .5; o.lid = 0; o.brow = i === 3 ? 1 : .8 - .3 * i; o.tip = 4 } }          // and they all look at who that was
      else if (n < T.snap) { o.brow = 1; o.lid = n >= T.tight ? .55 : .42; o.down = 1; o.mouth = n >= T.tight || (n + i * 5) % 26 < 9 ? .3 : 0; if (n >= T.tight) dy = -3 + (n % 4 < 2 ? 1 : 0) }
      else if (n < T.ducks) { const v = n - T.snap; if (i === 4) { dy = -q(clamp(v * 3, 0, 14), 2) + (v > 9 ? 40 * into((v - 9) / 6) : 0); dx = q(v * 1.6, 2); o.tip = q(v * 3, 4); o.mouth = .8; o.wide = 1; o.lid = 0; o.down = 0 } else { o.lid = 0; o.wide = 1; o.brow = -1; o.down = v < 5 ? 1 : .8 } }
      let sinks = 0; if (hush && n < T.pulls) { const v = n - T.ducks + 8 - i % 3 * 2, w = n - T.faces - [6, 0, 14, 3, 22][i]; sinks = v <= 0 ? 0 : w < 0 ? 46 * into(v / 8) : 46 - 40 * out(w / 9); if (peek && w >= 0) { dx = 0; Object.assign(o, {down: .5, wide: 1, brow: -1, mouth: 0, look: 0, tip: 0, lid: w < 3 ? .5 : 0, puff: 0}); if (n >= T.wakes) sinks += 2 * both((n - T.wakes) / 5); if (n >= T.looks) sinks += 2 + tremble; if (n >= T.gathers) o.look = q(.8 * Math.sin((n - T.gathers) * .22 + i), .4) } sinks = R(sinks) }
      if (blink && !o.lid && n < T.snap) o.lid = 1; list.push([i, x + dx, RAIL - 4 + R(dy), o, sinks])
    } return list
  }
  // The five and all that belongs to them, from the back to the front: [key, how it's drawn, x, y, how it's laid]
  crew(n, s) {
    const J = JSON.stringify, L = [], falls = n - T.pulls, add = (k, make, x, y, how = {}) => L.push([k, make, R(x), R(y), how])
    // the old one on his box: he reads along, turns his page when the one below turns his, and looks up only when something goes wrong
    { const t = n - T.turns, sway = R(1.4 * Math.sin(n * .05)), v = falls - 6, gone = v > 0, up = n >= T.box + 3 && n < T.pulled + 40 || n >= T.snap && n < T.pulls, turn = t >= 0 && t < 12 ? q(t / 12, 1 / 6) : n >= T.itches - 60 && n < T.itches - 48 ? q((n - T.itches + 60) / 12, 1 / 6) : 0, o = {...LOOKS[8], z: SIZE[8], down: up ? .5 : 1, lid: up ? .1 : .6, brow: up ? 1 : 0, look: 0, mouth: n >= T.box + 8 && n < T.pulled && n % 8 < 5 ? .5 : 0}; if (n >= T.snap && n < T.pulls) Object.assign(o, {lid: n < T.faces ? 1 : 0, wide: n < T.faces ? 0 : 1, brow: -1, down: 1}); const X = 206 + sway
      add("box", A.box, X, 62); if (!gone) { const [a, b] = [X, 0]; add("trunk8", () => { const g = new Sheet(80, 90, 40, 60); A.trunk(g, {z: SIZE[8], hunch: 1}); return g }, a, 60 + b); add("face8" + J(o), () => this.head(o), a, 47 + b); add("script" + turn, () => A.script(turn), X, 65); add("arms8", () => { const h = new Sheet(110, 130, 55, 70); A.wing(h, [-8, -10], [-24, -6], [-21, 3], -1, {z: .7}); A.wing(h, [8, -10], [24, -6], [21, 3], 1, {z: .7}); return h }, a, 58 + b) } }
    const F = this.faces(n, s); if (falls < 1) for (const [i, x, y, , sinks] of F) if (sinks < 40) add("trunk" + i, () => this.chest(SIZE[i]), x - (x - ROWS[i][0]) * .5, y + 4 + sinks, {cut: RAIL + 1})
    add("rail", A.rail, 0, RAIL); if (falls > 6) this.tumbles(n, 8, falls - 6, add); this.puller(n, add, falls); this.blowers(n, add, falls)
    for (const [i, x, y, o, sinks] of F) {
      const c = s.c[i], z = SIZE[i], X = x, holds = n < T.snap || i === 4 && n < T.snap + 2; if (falls >= 1) { this.tumbles(n, i, falls - [2, 0, 1, 3, 5][i], add); continue }
      if (sinks) { if (sinks < 42) { add("face" + i + J(o), () => this.head(o), x, y + sinks, {cut: RAIL}); if (n >= T.faces && sinks < 24) for (const d of [-1, 1]) add("grip" + d + z, () => this.grip(d, z), x + d * 15 * z, RAIL) } if (n < T.pulls) this.cross(c, add); continue }
      if (!holds) { add("breast" + i, () => this.breast(z), x, y); add("face" + i + J(o), () => this.head(o), x, y); this.cross(c, add); continue }
      this.cross(c, add); const u = [Math.cos(c.a * Math.PI / 180), Math.sin(c.a * Math.PI / 180)], W = d => [q(c.x + u[0] * 9 * d - X, 2), q(c.y - 2 + u[1] * 9 * d - y, 2)], [wl, wr] = [W(-1), W(1)], key = "arms" + i + [...wl, ...wr], E = (w, d) => { const S = [d * 11 * z, -12 * z], far = Math.hypot(w[0] - S[0], w[1] - S[1]), bend = Math.sqrt(Math.max(9, 324 * z * z - far * far / 4)), m = [(S[0] + w[0]) / 2, (S[1] + w[1]) / 2]; return [m[0] + d * bend * .9, m[1] - bend * .1] }
      add(key, () => { const g = new Sheet(130, 150, 65, 80); A.breast(g, z); A.wing(g, [-11 * z, -12 * z], E(wl, -1), wl, -1, {z}); A.wing(g, [11 * z, -12 * z], E(wr, 1), wr, 1, {z}); return g }, X, y); add("face" + i + J(o), () => this.head(o), X, y)
    } return L
  }
  head(o) { const s = new Sheet(110, 130, 55, 70); A.face(s, 0, 0, o); return s }
  chest(z, hunch = 0) { const s = new Sheet(80, 80, 40, 50); A.trunk(s, {z, hunch}); return s }
  whole(z) { const s = new Sheet(80, 100, 40, 40); A.stands(s, z); return s }
  breast(z) { const s = new Sheet(80, 80, 40, 40); A.breast(s, z); return s }
  // Claws over the edge of the rail: three of them, that's all one sees of a hand
  grip(d, z) { const s = new Sheet(24, 24, 12, 10); s.group(() => { for (const u of [-3, 0, 3]) s.line([[u * z, -3 * z], [u * z * 1.1, 0], [u * z * 1.1, 3.4 * z]], [2.4, 2.4, 1.2], M.batArm, {lift: .8}) }, M.batRim, -1); for (const u of [-3, 0, 3]) s.line([[u * z * 1.1, 3 * z], [u * z * 1.1 - d * .4, 5.4 * z]], [1.6, .8], M.claw, {lift: .6}); return s }
  cross(c, add) { const a = q(c.a, 4); add("cross" + a, () => A.cross({a}), c.x, c.y) }
  // The one at the rope of the wall: when he pulls, the near arm goes from high up to his hip, and he goes down with it; then the other one takes over
  puller(n, add, falls) {
    const v = falls - 8, k = q(hauls(n), .2), down = R(9 * k), i = 5, z = SIZE[i], calm = n >= T.up; let y = 100 + down, x = 30, o = {...LOOKS[i], z, tip: 8 - 4 * Math.round(2 * k), look: .5, down: 0, lid: .15, brow: k > .1 && !calm ? 1 : 0, mouth: k > .5 && !calm ? .4 : 0}; if (calm) Object.assign(o, {down: .6, look: .9, tip: 4}); if (n >= T.box + 5 && n < T.snap) Object.assign(o, {lid: 0, wide: 1}); if (n >= T.snap) Object.assign(o, {lid: n < T.faces ? 1 : 0, wide: 1, brow: -1, look: n < T.faces ? 0 : .9})
    if (v > 0) { this.tumbles(n, i, v, add); return } const hi = [18, R(-34 + 24 * k)], lo = [17, R(-2 - 8 * (1 - k))]; add("body" + z, () => this.whole(z), x, y + 4, {cut: RAIL}); add("face5" + JSON.stringify(o), () => this.head(o), x, y)
    add("pulls" + hi + lo, () => { const g = new Sheet(110, 150, 55, 90); A.wing(g, [-9, -8], [-4, 8], lo, -1, {z: .6}); A.wing(g, [9, -10], [25, (hi[1] - 6) / 2], hi, 1, {z: .64}); return g }, x, y)
  }
  // The two at the bellows, one behind the other: both lean on the upper board
  blowers(n, add, falls) {
    const v = falls - 4, B = (n - T.up) / 84 * 2 * Math.PI, k = n < T.snap ? q(.5 - .42 * Math.cos(B), .125) : .08, X = 340, Y = 119, a = (4 + 26 * k) * Math.PI / 180, on = l => [-30 + Math.cos(a) * l, -2 - Math.sin(a) * l - 3], press = R(3 * (1 - k)), scared = n >= T.snap
    add("bellows" + k, () => A.bellows(k), X, Y, {cut: RAIL}); for (const i of [6, 7]) { if (v > 0) { this.tumbles(n, i, v + i - 6, add); continue } const z = SIZE[i], rides = i === 7, [bx, by] = on(rides ? 24 : 50), sq = rides ? R(2 * (1 - k)) : R(3 * k), o = {...LOOKS[i], z, down: scared ? .3 : .8, look: scared ? (n < T.faces ? 0 : -.9) : rides ? .3 : -.7, lid: scared ? (n < T.faces ? 1 : 0) : rides && k < .3 ? .7 : .4, tip: rides ? R(10 * (k - .5)) : -6, wide: scared && n >= T.faces ? 1 : 0, brow: scared ? -1 : rides ? 0 : k > .5 ? 1 : 0}, x = rides ? X + R(bx) : 371, y = rides ? Y + R(by) - 21 + sq : 93 + R(4 * (1 - k))
      if (rides) add("stands" + i + sq, () => { const g = new Sheet(110, 110, 55, 60); for (const d of [-1, 1]) { g.line([[d * 5, 8], [d * 6, 17 - sq]], [6, 3], M.bat, {lift: -.6}); g.line([[d * 6 - 3, 18 - sq], [d * 6 + 3, 18 - sq]], 1.6, M.claw, {lift: -.4}) } g.group(() => g.poly([[-7, -8], [7, -8], [10, 2], [8, 11 - sq], [3, 14 - sq], [-3, 14 - sq], [-8, 11 - sq], [-10, 2]].map(([a, b]) => [a * z * 1.12, b]), M.bat, {puff: 5}), M.dark, 0); for (const [a, b] of [[-6, -2], [-2, 1], [3, 0], [6, -3], [-4, 6], [1, 7], [5, 5]]) g.line([[a, b], [a * 1.06, b + 4]], [2.4, .8], M.bat, {lift: 2}); const up = R(8 * (1 - k)); for (const d of [-1, 1]) A.wing(g, [d * 8 * z, -8], [d * 17 * z, -3 - up * .5], [d * 25 * z, -9 - up * 1.4], d, {z: .8, open: .5, holds: false}); return g }, x, y)
      else { add("body" + z, () => this.whole(z), x, y + 5, {cut: RAIL}); const w = [R(X + bx - x), R(Y + by - y)]; add("press" + w, () => { const g = new Sheet(110, 130, 55, 70); A.wing(g, [-9 * z, -8], [-19 * z, 1], [w[0] - 3, w[1]], -1, {z: .62}); A.wing(g, [9 * z, -8], [14 * z, 9], [w[0] + 6, w[1] + 2], 1, {z: .62}); return g }, x, y) }
      add("face" + i + JSON.stringify(o), () => this.head(o), x, y) }
    void 0
  }
  // Pulled over the edge: head first, wings anywhere, and gone
  tumbles(n, i, v, add) {
    const [x0, y0] = i < 5 ? [ROWS[i][0], RAIL - 14] : [[30, 100], [330, 100], [364, 98], [206, 50]][i - 5]; if (v <= 0) { if (i < 5) { const o = {...LOOKS[i], z: SIZE[i], down: 1, wide: 1, lid: 0, brow: -1}; add("face" + i + JSON.stringify(o), () => this.head(o), x0, RAIL + 10, {cut: RAIL}) } return }
    const y = y0 - 12 * Math.sin(Math.min(1, v / 3) * Math.PI) + 3 * v + .95 * v * v, a = q((i % 2 ? 1 : -1) * (40 + v * 19), 20), x = x0 + (192 - x0) * .035 * v; if (y > LH + 60) return; const z = SIZE[i], w = v % 4 < 2 ? 1 : 0; add("tumbles" + [i, a, w], () => { const s = new Sheet(150, 150, 75, 75); s.turn(0, 0, a, 1, 0, 0); void s; const P = p => { const r = a * Math.PI / 180, [u, b] = p; return [u * Math.cos(r) - b * Math.sin(r), u * Math.sin(r) + b * Math.cos(r)] }; s.straight(); for (const d of [-1, 1]) A.wing(s, P([d * 9 * z, -2]), P([d * 27 * z, (w ? -16 : 4)]), P([d * 34 * z, (w ? -30 : 20)]), d, {z, open: 1, holds: false}); s.group(() => s.line([P([0, 4]), P([0, 18 * z]), P([0, 26 * z])], [19 * z, 17 * z, 8 * z], M.bat, {lift: .4}), M.batRim, -.8); const [hx, hy] = P([0, -2]); A.face(s, hx, hy, {...LOOKS[i], z, tip: a, wide: 1, mouth: .8, brow: -1}); return s }, x, y)
  }
  // The whole picture without the wall. K: how bright the lantern and the fires are, in sixteenths
  paint(o, n, s) {
    const K = [15 + (grain(n >> 2, 3) < .3 ? 1 : 0) + (n >= T.snap && n < T.faces ? (n % 14 < 7 ? 1 : 0) : 0), 13 + R(2 * grain(n >> 2, 9))], wakes = i => n >= T.faces + 8 + 26 * grain(i, 12) && n < T.falls + 8 + 30 * grain(i, 5), eyes = Array.from({length: A.IDLE}, (_, i) => (wakes(i) ? 1 : 0)).join(""), key = K + eyes
    if (key !== this.lit) { this.lit = key; this.back.fill(NIGHT); A.lays(this.back, this.kept.get("loft"), 0, 0, K); for (let i = 0; i < A.IDLE; i++) { const [x, y] = this.row[i]; A.lays(this.back, this.kept.get("idle" + i + eyes[i]), x, y, K, {cut: 92}) } } o.set(this.back); const swing = 2.4 * Math.sin(n * .055) + (n >= T.pulls ? 7 * Math.exp((T.pulls - n) / 60) * Math.sin((n - T.pulls) * .16) : 0); A.lays(o, this.part("lamp" + (n >> 2) % 4, () => A.lantern((n >> 2) % 4), -330, 60), 150 + swing, 19, K)
    const L = this.crew(n, s), T0 = s.threads(), i0 = L.findIndex(p => p[0].startsWith("arms") && !p[0].startsWith("arms8") || p[0].startsWith("cross")); for (const [j, [k, make, x, y, how]] of L.entries()) { if (j === i0) this.threads(o, T0, n); A.lays(o, this.part(k, make, x, y), x, y, K, how) } if (i0 < 0) this.threads(o, T0, n)
    this.rope(o, n)
  }
  threads(o, L, n) {
    for (const t of L) { const [x0, y0] = t.a, [x1, y1] = t.torn ? [t.a[0] + 5 + 3 * Math.sin(n * .13), t.a[1] + 27] : t.b, e = Math.min(LH, y1), pull = n >= T.pulled && n < T.snap || n >= T.pulls; if (y0 >= LH) continue; for (let y = Math.ceil(y0); y < e; y++) { const k = (y - y0) / (y1 - y0 || 1), x = R(lerp(x0, x1, k) + sags(t, k)); if (x < 0 || x >= LW || y < 0) continue; const near = clamp(1 - (y - y0) / 46), v = near * .7 + (pull ? .5 : .28) - .12 * ((y + t.seed * 5) % 7 === 0); o[y * LW + x] = SILK[clamp(R(v * 5), 0, 5)] } }
  }
  // The rope that holds the wall: from the block above him down through his hands, and then in a slack bow to its pin
  rope(o, n) { const runs = n >= T.falls + 14, f = n >= T.drops ? 3 : 0; for (let y = 20; y < (runs ? 96 : 106); y++) { const x = ROPE + (runs ? R(2 * Math.sin(y * .2 + n * 1.3) * (n < T.drops + 9 ? 1 : 0)) : 0); o[y * LW + x] = (y + n * f) % 3 ? 0xff2c3f5e : 0xff15202f; o[y * LW + x + 1] = (y + n * f) % 3 === 1 ? 0xff3d5a86 : 0xff1c2a3f } }
}
const SILK = [0xff231c22, 0xff352b34, 0xff54474f, 0xff7f7079, 0xffb3a4ac, 0xffe4dade].map(v => v >>> 0)
void HOLDS
