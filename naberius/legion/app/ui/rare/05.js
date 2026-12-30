// Somebody promised something for the day this place freezes over. It has. He doesn't make much of it: he lays the book aside, puts his hands on his back and goes skating.
import {MAT as M, Sheet, grain, soft} from "../paint.js"
import {GROUPS} from "../candles.js"
import {set} from "../room-life.js"
import * as E from "../errand.js"
import {rises, grasps} from "../about.js"
import {becomes, returns} from "../change.js"
import {spot} from "../beast.js"
import {CX, GY, H, LIE, W, draw} from "../scene.js"
import {C, HORIZON, ROWS, frozen, small, snowed, winter, world} from "./05-b.js"
import {skater, skates, worn} from "./05-a.js"
import {carried} from "../tome.js"
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, R = Math.round, q = (v, n) => Math.round(v * n) / n, both = k => (k = clamp(k), k * k * (3 - 2 * k)), out = k => 1 - (1 - clamp(k)) ** 2, into = k => clamp(k) ** 2, dice = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
// first flame stops, the frost sets out, the page breaks, snow, the wall goes, he shuts the book and gets up, it goes onto the seat behind him while the staff becomes his ring, he turns, pushes off; the bat; back; the two claws; the ring is a staff again; the end
const D = 122          // so much later than he stands: the staff has become the ring
export const TIMES = {stops: 22, frost: 54, page: 114, snow: 132, wall: 148, shuts: 168, tucks: 374, turns: 412 + D, off: 421 + D, back: 479 + D, front: 590 + D, sees: 634 + D, goes: 688 + D, sits: 722 + D, snaps: 794 + D, unwinds: 812 + D, end: 932 + D}
const T = TIMES, PAD = 12, TAU = 2 * Math.PI
// When which group of flames stops, and when it burns again: the first to stop is the last to come back
const STOPS = [84, 122, 98, 132, 74, 114, 92, 106, T.stops], BURNS = [60, 20, 72, 36, 52, 6, 44, 28, 82].map(v => T.snaps + v)
const cold = n => both((n - T.frost - 4) / 70) * (1 - both((n - T.snaps - 14) / 74)), lies = n => clamp((n - T.snow - 10) / 60) * (1 - clamp((n - T.snaps - 20) / 60))
// ---- how he stands on the ice. Each: {lean, hip, on, off, tails, wave, tip, jaw}
const POSE = {
  stands: {lean: 0, hip: [3, -62], on: {knee: [1, -39], ankle: [0, -18], aim: 180}, off: {knee: [9, -39], ankle: [11, -18], aim: 180}, tails: .05, tip: 0},
  push: {lean: 15, hip: [6, -55], on: {knee: [-8, -34], ankle: [-2, -18], aim: 180}, off: {knee: [22, -33], ankle: [46, -20], aim: 205}, tails: .6, tip: 0},
  glide: {lean: 30, hip: [4, -61], on: {knee: [-1, -39], ankle: [-4, -18], aim: 180}, off: {knee: [37, -49], ankle: [66, -39], aim: 14}, tails: 1, tip: 0},
  low: {lean: 27, hip: [10, -46], on: {knee: [-16, -36], ankle: [0, -18], aim: 180}, off: {knee: [42, -31], ankle: [74, -23], aim: 6}, tails: .92, tip: 8},
  gathers: {lean: 14, hip: [4, -58], on: {knee: [-4, -37], ankle: [-1, -18], aim: 180}, off: {knee: [14, -38], ankle: [26, -22], aim: 170}, tails: .5, tip: 0},
  brakes: {lean: -9, hip: [9, -52], on: {knee: [-5, -36], ankle: [-9, -18], aim: 180}, off: {knee: [16, -34], ankle: [12, -18], aim: 180}, tails: .1, tip: 4}}
const mix = (a, b, k) => (typeof a === "number" ? lerp(a, b, k) : Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : Object.fromEntries(Object.keys(a).map(j => [j, mix(a[j], b[j], k)])))
const along = (L, n) => { let i = 0; while (i < L.length - 2 && n >= L[i + 1][0]) i++; const a = L[i], b = L[i + 1]; return [a, b, clamp((n - a[0]) / (b[0] - a[0]))] }
// Which pose he comes into when: off to the left, back out on the lake, and in from the right
const DOES = [[T.turns, "stands"], [T.off, "stands"], [T.off + 7, "push"], [T.off + 13, "push"], [T.off + 22, "glide"], [T.back - 4, "glide"], [T.back + 2, "gathers"], [T.back + 8, "push"], [T.back + 18, "glide"], [T.back + 40, "glide"], [T.back + 50, "low"], [T.back + 84, "low"], [T.back + 92, "gathers"], [T.front - 1, "low"], [T.front + 14, "low"], [T.front + 24, "glide"], [T.sees - 9, "glide"], [T.sees - 4, "brakes"], [T.sees + 6, "brakes"], [T.sees + 14, "stands"], [1e4, "stands"]]
// Where he is: [moment, x, y, how]. y says how far away as well. Between front and back he's out of the picture
const WAY = [[T.off, 124, 190], [T.off + 8, 119, 193, into], [T.off + 14, 100, 194], [T.back - 5, -92, 194], [T.back, -30, 146], [T.back + 18, 40, 134, out], [T.back + 34, 118, 122], [T.back + 47, 184, 115], [T.back + 57, 212, 116, out], [T.back + 67, 201, 121, both], [T.back + 77, 188, 126, both], [T.back + 87, 202, 132, both], [T.back + 103, 290, 152, into], [T.front, 330, 194], [T.sees - 6, 184, 194], [T.sees + 4, 162, 194, out], [T.goes, 162, 194], [T.sits - 6, 124, 191, both], [1e4, 124, 191]]
const place = n => { const [a, b, k] = along(WAY, n), e = b[3] || (v => v), y = lerp(a[2], b[2], b[3] === into || b[3] === out ? k : e(k)); return {x: lerp(a[1], b[1], e(k)), y, z: y > 180 ? 1 : (y - HORIZON + 6) / 108} }
const away = n => n >= T.back && n < T.front          // he's out there on the lake
const round = n => n >= T.back - 6 && n <= T.back || n >= T.back + 101 && n <= T.front          // on his way from before to behind, or back, he goes round outside the picture, and nothing of him looks in
const heads = {snaps: [[T.front + 21, 1], [T.front + 32, 1]]}
// What the picture of him depends on, in steps: so few drawings that they can all be made beforehand
export function poses(n) {
  if (away(n)) n -= n % 2          // so small, out there: a new drawing every second moment
  const [a, b, k] = along(DOES, n), p = mix(POSE[a[1]], POSE[b[1]], both(k)), o = {lean: R(p.lean), hip: p.hip.map(R), on: {knee: p.on.knee.map(R), ankle: p.on.ankle.map(R), aim: R(p.on.aim / 5) * 5}, off: {knee: p.off.knee.map(R), ankle: p.off.ankle.map(R), aim: R(p.off.aim / 5) * 5}, tails: q(p.tails, 10), wave: p.tails > .4 ? (R(n / 3) % 8) / 8 : 0, tip: R(p.tip / 2) * 2}
  for (const [at] of heads.snaps) { const u = n - at; if (u > -7 && u < 6) { o.tip = u < 1 ? 10 : 4; o.jaw = u < -3 ? .4 : u < 1 ? 1 : u < 2 ? .4 : 0 } }
  if (n >= T.sees && n < T.goes + 4) { const u = n - T.sees; o.tip = u < 4 ? 4 : u < 6 ? 12 : u < 8 ? 20 : 26; o.look = 0; o.mid = u > 11 ? -1 : 0; if (n > T.goes) { o.tip = 14; o.mid = 0 } } o.snow = n > T.back + 50 ? 1 : 0; return o
}
const turned = n => (n < T.turns + 3 || n >= T.sits - 3 ? .45 : n < T.turns + 6 || n >= T.sits - 6 ? .85 : 0)
// Out here it shakes its head one time less before it bites: nothing bright may come and go more than three times a second in one place, and those are teeth. What comes next begins with the pose it has just then
const FROM = 44, LAST_SHAKE = 9, calms = function* (l, g) { let kept = null; for (;;) { const r = g.next(); if (r.done) return r.value; const b = l.s.beast, i = b ? b.t - FROM : -1; if (i === LAST_SHAKE) kept = b.pose; if (i > LAST_SHAKE && i < 17) { b.pose = kept; continue } yield r.value } }
export class Below {
  constructor(cave, {seed}) { this.c = cave; this.seed = seed; this.n = 0; this.held = []; this.air = []; this.cut = []; this.told = new Set(); this.mirror = new Map(); this.flakes = this.snow(dice(seed + 77)) }
  get l() { return this.c.life }
  says(name, v) { this.c.ear?.says?.(name, v) }
  // ---- everything that's drawn is drawn beforehand
  *makes() {
    const st = this.c.stage, g = st.g, L = st.layers.rock, gl = !!g?.createTexture; this.gl = gl; let rock, w, h = H; this.was = {rock: L, ramp: st.ramp}
    if (gl) { w = st.wide; rock = new Uint8Array(w * h * 4); const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, L, 0); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, rock); g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(f) } else { w = L.w; rock = new Uint8Array(L.data) }
    this.w = w; yield; const {ice, when, back, stands} = yield* world(rock, w, h, PAD, {frost: [T.frost, .42], wall: [T.wall, 58, 20], thaw: [T.snaps, 52, 18]}); this.rock = rock; this.ice = ice; this.stands = stands; this.now = new Uint8Array(rock); yield
    this.comes = order(when); yield; this.leaves_ = order(back); yield; const d = winter(); this.ramp = gl ? st.texture(8, ROWS, d) : d; this.layer = gl ? st.texture(w, h, this.now) : {w, h, data: this.now}; yield
    st.part("own5frame", () => this.frame()); yield; const base = new Map()
    for (let n = T.turns; n < T.sits; n++) { const p = place(n); if (n >= T.off + 2 && (p.x < -80 || p.x > 330 || round(n))) continue; const o = this.pose(n), k = JSON.stringify(o); if (away(n)) { const z = size(p.z), key = "own5s" + k + z; if (this.told.has(key)) continue; this.told.add(key); let s = base.get(k); if (!s) { base.set(k, s = yield* skates(o)); yield } const t = small(s, z); this.mirror.set(key, rows(t)); st.part(key, () => t); yield } else if (!this.told.has(k)) { this.told.add(k); const s = base.get(k) || (yield* skates(o)); base.set(k, s); yield; st.part("own5s" + k, () => s); yield } }
    base.clear(); yield* this.rehearses()
  }
  // The rest is found by playing it where nobody sees it
  *rehearses() {
    const st = this.c.stage, asked = new Set(), todo = [], none = () => ({w: 1, h: 1, ox: 0, oy: 0, u: 0, v: 0, more: {heart: [0, 0]}}), quiet = {part: (k, make) => { if (!asked.has(k)) { asked.add(k); if (!/^(staff|stone|fl|spark)/.test(k)) todo.push([k, make]) } return none() }, sprite() {}, push() {}, dot() {}, start() {}, finish() {}, layers: {}, raw: null}, Life = this.l.constructor, life = new Life(this.seed, {born: true}); life.s.from = this.l.s.from
    const me = Object.assign(Object.create(Below.prototype), this, {c: {stage: quiet, life, ear: {}}, held: [], air: [], cut: [], dry: true}); life.run(me.play()); for (let n = 1; n < T.end + 6; n++) { life.step(); me.step(n); if (n < T.off || n > T.goes || n % 4 === 0) me.paint(); while (todo.length) { st.part(...todo.shift()); yield } yield }          // each part before he moves on, for it's drawn as he stands just then. While he's out there only the bats and the flames move
  }
  pose(n) { const o = poses(n), t = turned(n); if (t) o.turn = t; return o }
  // What stands between us and the lake: the bones, the edge of the cave, the stone he sits on
  frame() { const s = new Sheet(W, H), {ice, stands, w} = this; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * w + x + PAD; if (stands[i]) s.data.set(ice.subarray(i * 4, i * 4 + 4), (y * W + x) * 4) } return s }
  // ---- the clock
  step(n) {
    this.n = n; const l = this.l, s = l.s, {comes, leaves_: goes} = this; let new_ = false
    if (!this.dry) { const go = (o, from) => { while (o.i < o.list.length && o.t[o.i] <= n) { const i = o.list[o.i++] * 4; this.now[i] = from[i]; this.now[i + 1] = from[i + 1]; this.now[i + 2] = from[i + 2]; this.now[i + 3] = from[i + 3]; new_ = true } }; go(comes, this.ice); if (n > T.snaps) go(goes, this.rock); if (this.cuts(n)) new_ = true; this.fresh = this.fresh || new_ }
    for (let i = 0; i < 9; i++) if (n === STOPS[i]) this.held[i] = {f: s.flames[i].map(f => ({...f, spark: false, high: Math.max(f.high, f.size > 1 ? 5 : 3)})), g: {...s.glow[i]}}; else if (n === BURNS[i]) this.wakes(i)
    this.air = this.air.filter(b => { if (b.age >= 0) { b.x += b.vx; b.y += b.vy } if (b.age >= 0) { b.vx *= .93; b.vy = b.vy * .95 - .012 } return ++b.age < b.life }); this.sounds(n)
    if (n === T.sees - 5 || n === T.sees - 3) this.sprays()
    // breath: each of them by itself, as long as it's cold
    if (n > T.stops + 26 && n < T.shuts + 110 || n >= T.sits + 46 && n < T.snaps + 40) for (const [i, late, x, y, d] of [[0, 0, 0, -84, 0], [1, 17, -54, -93, -1], [2, 31, 54, -91, 1]]) if ((n - late) % 62 === 0) { this.breath(x, y - (s.up || 0), d); void i }
    if (n > T.sees + 8 && n < T.goes && (n - T.sees) % 30 === 0) { const p = place(n); this.breath(p.x - CX - 40, p.y - GY - 112, -1) }
  }
  breath(x, y, d) { const r = this.l.rand; for (const e of d ? [d] : [-1, 1]) for (let i = 0; i < 6; i++) this.air.push({x: CX + x + (d ? 0 : e * 2 + 3 * (r() - .5)), y: GY + y, seed: 40 * r(), vx: e * (d ? .5 + .13 * i : .1 + .09 * i) + .12 * (r() - .5), vy: d ? -.05 - .06 * i * r() : .5 - .06 * i, age: -Math.floor(i * 1.6), life: 26 + 3 * i, big: 1.2 + .38 * i}) }
  sounds(n) {
    if (n === T.stops) this.says("tap", .22); if (n === T.stops + 18) this.says("crack", .3); if (STOPS.indexOf(n) >= 0 && n > T.stops) this.says("tap", .12); if (n === T.frost + 6) this.says("whisper", .4); if (n === T.wall) this.says("breath", .5)
    for (const at of [T.off + 5, T.front + 1]) if (n === at) this.says("cloth", .45); for (const at of [T.back + 8, T.back + 50]) if (n === at) this.says("cloth", .14); for (const [at] of heads.snaps) if (n === at + 1) this.says("claws", .35); if (n === T.sees - 5) this.says("tear", .3)
  }
  // One of them has burnt through its ice: a crack, drops, a spark, and there it is
  wakes(i) { const g = GROUPS(0, 0)[i], y0 = g.y > 60 ? g.y - GY : g.y, r = this.l.rand; this.says("crack", .22); this.held[i] = null; for (const [dx, dy, h] of g.list) for (let k = 0; k < 3; k++) this.l.puff(g.x + dx + 3 * (r() - .5), y0 + dy - h - 3 - 4 * r(), {vx: .5 * (r() - .5), vy: -.3 * r(), g: .09, slow: .97, life: 13 + Math.floor(9 * r()), m: C.glass[2 + Math.floor(2 * r())], fade: 0}) }
  // The snow it stood in for so long falls off the staff
  frees() { const r = this.l.rand; this.says("crack", .4); for (let i = 0; i < 40; i++) this.l.puff(-85 + 22 * (r() - .5), -4 - 128 * r(), {vx: 1.2 * (r() - .5), vy: .3 * r() - .3, g: .09, slow: .97, floor: 190 + 8 * r(), life: 26 + Math.floor(26 * r()), m: C.snow[1 + Math.floor(3 * r())], fade: 0, w: r() < .3 ? 2 : 1, h: 1}) }
  sprays() { const p = place(this.n), r = this.l.rand; for (let i = 0; i < 46; i++) this.l.puff(p.x - CX - 14 + 12 * r(), p.y - GY + 3 * r(), {vx: -1.2 - 4.2 * r(), vy: -.6 - 3.2 * r() ** 1.5, g: .19, slow: .95, floor: p.y - GY + 2 + 7 * r() + GY, life: 14 + Math.floor(22 * r()), m: C.snow[1 + Math.floor(3 * r())], fade: 0, w: r() < .2 ? 2 : 1, h: 1}) }
  // The line his blade leaves
  cuts(n) {
    if (n < T.off + 9 || n > T.sees + 3) return false; const a = place(n - 1), b = place(n), far = away(n), {w, now, stands, ice} = this; if (far !== away(n - 1) || Math.abs(a.x - b.x) > 40) return false; const m = Math.max(1, Math.ceil(Math.abs(b.x - a.x))); let did = false
    for (let k = 0; k < m; k++) { const x = R(lerp(a.x, b.x, k / m)), y = R(lerp(a.y, b.y, k / m) + (far ? 0 : 1.5 * Math.sin(x * .021 + (n > T.front ? 2 : 0)))); if (x < 0 || x >= W || y >= H - 1) continue; const i = y * w + x + PAD; if (far === !!stands[i]) continue; if (!far && Math.hypot((x - CX) / 95, (y - 187) / 23) > 1) continue; this.now.set([far ? C.ice[1] : C.snow[3], 128, 128, 128], i * 4); if (!far) this.now.set([C.ice[1], 128, 128, 128], (i + w) * 4); did = true; void ice } void now; return did
  }
  // Flakes: where each one is follows from the moment alone
  snow(r) { return Array.from({length: 180}, (_, i) => ({x: 270 * r(), v: i < 104 ? .55 + .3 * r() : .95 + .5 * r(), d: .25 + .35 * r(), p: 6.3 * r(), from: T.snow + 110 * (i % 104) / 104 * r() + 4 * (i % 9), far: i < 104, w: i % 9 === 0 && i >= 104 ? 2 : 1})) }
  falls(st, far) { const n = this.n, stop = T.snaps + 12; if (n < T.snow) return; for (const f of this.flakes) { if (f.far !== far) continue; const u = (n - f.from) * f.v; if (u < 0) continue; const lap = Math.floor(u / 230); if (f.from + lap * 230 / f.v > stop) continue; const y = u % 230 - 6, x = ((f.x + 97 * lap - n * f.d + 5 * Math.sin(n * .05 + f.p)) % 270 + 270) % 270 - 10; st.dot(x, y, C.snow[far ? 1 : 3], 0, f.w, f.w) } }
  // ---- what he does
  *play() {
    const l = this.l, s = l.s, me = this, wait = function* (n) { while (me.n < n - 1) yield 1 }, a = s.armR, {left: x, mid: m, right: y} = s; yield* wait(T.stops); while (l.busy.leaf) yield 1; l.hush("left", "right", "armR"); l.stop("stone"); a.tap = -1; set(a, LIE.elbow, LIE.wrist, "lie")
    l.run((function* () { const c = s.stone, way = TAU - c.turn; for (let i = 1; i <= 120; i++) { c.turn = i < 120 ? c.turn + way / 120 : 0; yield 1 } })()); l.run((function* () { for (let k = 9; k >= 0; k--) { for (const j of [0, 1, 2, 3, 4]) s.stone["s" + j] = Math.min(s.stone["s" + j], k / 10); yield 3 } })())
    // The one who watches sees it first, then the one who was asleep
    yield 9; Object.assign(y, {ear: -.6, look: -1, lid: 0, jaw: 0}); yield 4; y.ear = 0; y.tip = 4; yield 12; Object.assign(x, {lid: 0, ear: -.6, look: 0, tip: -8, y: -4, jaw: 0}); yield 4; x.ear = 0; x.look = -1; yield 30; x.look = 0; y.look = 0; y.tip = 8
    // He wants to turn the page
    yield* wait(T.page - 14); l.stop("mid"); l.busy.mid = true; Object.assign(m, {read: 1, down: 1, lid: .4, look: 1}); for (const [e, w, what, n, wide] of [[[61, -56], [54, -47.6], "lie", 2, 1], [[61, -58], [52, -53], "lie", 2, 1], [[60, -56], [47, -58], "swing", 2], [[59, -55], [40, -62], "swing", 2], [[58, -54], [35, -63], "pinch", 3]]) { set(a, e, w, what, {wide: wide || 0}); yield n }
    const tome = s.book; for (const [t, e, w, n] of [[.12, [58, -54], [34, -64], 5], [.2, [58, -54], [33, -65], 4]]) { tome.turning = t; set(a, e, w, "pinch"); yield n } tome.turning = 0; this.says("crack", .6); l.onFeel?.("tap"); this.leaf = {x: 21, y: -76, k: 0}; m.look = 0; for (let i = 0; i < 7; i++) l.puff(16 + 9 * l.rand(), -62 - 12 * l.rand(), {vx: .8 * (l.rand() - .5), vy: -.4, g: .1, slow: .96, life: 14, m: M.sheet, lift: 1})
    set(a, [58, -55], [37, -67], "pinch"); this.leaf = {x: 24, y: -78}; yield 2; set(a, [59, -56], [42, -68], "pinch"); this.leaf = {x: 29, y: -79}; yield 5; m.read = 0; m.down = .5; m.look = 1; yield 4; m.lid = 0; y.look = -1; y.tip = 6; yield 8; m.lid = 1; yield 3; m.lid = .4; yield 3
    // and lets it go
    set(a, [59, -56], [42, -70], "swing"); const f = this.leaf; f.v = 0; l.run((function* () { while (f.y < 6) { f.v += .55; f.y += f.v; f.k += .2; yield 1 } me.leaf = null; me.says("set", .5); const r = l.rand; for (let i = 0; i < 16; i++) l.puff(f.x + 8 * (r() - .5), 5, {vx: 2.4 * (r() - .5), vy: -.6 - .9 * r(), g: .12, slow: .95, floor: GY + 6 + 8 * r(), life: 30 + Math.floor(30 * r()), m: r() < .5 ? M.sheet : C.snow[2], lift: 0, w: r() < .4 ? 2 : 1, h: 1}) })()); yield 3
    for (const [e, w, what, n] of [[[60, -56], [47, -58], "swing", 2], [[61, -58], [52, -53], "lie", 2]]) { set(a, e, w, what); yield n } set(a, LIE.elbow, LIE.wrist, "lie"); m.look = 0; m.down = 0; m.lid = .4; yield 5; y.look = 1; y.tip = 0; yield 4; x.tip = -14; x.look = 1; yield 5; m.lid = 0
    // It's snowing, and there's no wall any more. He shuts the book, lays it down and gets up as he always does, only without thinking so long about it
    yield* wait(T.shuts); yield* brisk(rises(l)); yield* wait(T.tucks); const L = s.armL, b = s.book, hides = [[[48, -51], [44, -38], 40, -31], [[50, -51], [40, -38], 34, -32], [[51, -52], [36, -39], 25, -34], [[52, -53], [33, -39], 14, -35]]
    // Where to with it? Onto the seat behind him, without looking. A gust comes across, and when it's past he stands turned to the side, his hands on his back
    b.none = true; l.run((function* () { for (const [i, [e, w, x, y]] of hides.entries()) { me.tome = {x, y, lean: -2 - i}; set(a, e, w, "hang"); yield 3 } yield 3; b.one = false; for (const [e, w] of [[[54, -51], [51, -31]], [[55, -51], [55, -30]], [[55, -51], [56, -29]]]) { set(a, e, w, "hang"); yield 2 } })())
    // What goes with him is no staff: it breaks out of the ice, and out of itself, and round his finger. The same as ever, only it's too cold to take long over it
    yield* quick(grasps(l), 1.5); this.frees(); const H = yield* quick(calms(l, becomes(l)), at => (at > 77 && at <= 105 ? 1 : at > 104 && at < 146 ? 1.3 : 2.2)); m.look = 0; m.down = 0; Object.assign(x, {jaw: 0, lid: 0, ear: 0, look: 0, tip: -4, x: 5}); void H; for (const [e, w, what, n, roll = 0] of [[[60, -59], [71, -79], "cramp", 2], [[60, -58], [72, -69], "cramp", 2], [[60, -57], [72, -61], "cramp", 2, 76], [[58, -55], [66, -56], "lift", 2], [[56, -52], [61, -40], "hang", 2], [[55, -51], [56, -29], "hang", 1]]) { set(L, e, w, what, {how: 0, out: 0, roll}); yield n }
    yield* wait(T.turns); this.tome = null; Object.assign(s, {away: true, seat: {}, stands: null, up: 0}); this.skates = true
    // One of them isn't asleep
    yield* wait(T.sees - 14); const o = l.flock[3]; l.stop("bat3"); Object.assign(o, {sway: 0, push: 0, nod: 0, turn: 0, yawn: 0, ear: 0, shiver: 0}); o.wake = .5; yield 5; o.wake = 1; yield* wait(T.sees + 22); o.wake = 0; yield 3; o.wake = 1; yield 14; o.nod = 1; yield 6; o.nod = 0
    // Nothing has happened. Back he goes, backwards, another gust, and he has the book at his side again and sits down
    yield* wait(T.sits); this.skates = false; Object.assign(s, {away: false, seat: null, up: 24, stands: 0, tails: 0, hunch: 0, lean: 0, breath: 1}); Object.assign(x, {tip: -6, lid: .5, look: 0, ear: 0, x: 5, y: -2, jaw: 0}); Object.assign(y, {tip: 8, lid: 0, look: 0, ear: 0, x: 3, y: -1, jaw: 0}); Object.assign(m, {read: 0, down: 0, lid: .4, look: 0, y: 0}); set(L, [55, -51], [56, -29], "hang")
    b.one = true; for (const [i, [e, w, x, y]] of [...hides].reverse().entries()) { this.tome = {x, y, lean: -5 + i}; set(a, e, w, "hang"); yield 3 } this.tome = null; Object.assign(b, {none: false, one: true, k: 1, lift: null, x: 43, y: -28, lean: -2}); set(a, [47, -50], [43, -36], "case"); yield 2; b.lean = 0; yield 5; yield* down(l); l.held = false; yield 4
    // Two claws, once
    yield* wait(T.snaps - 8); for (const [e, w, what, n] of [[[60, -56], [52, -58], "swing", 2], [[58, -55], [47, -78], "pinch", 5]]) { set(a, e, w, what); yield n } set(a, [58, -55], [48, -74], "swing"); this.says("claws", .8); l.onFeel?.("tap"); l.puff(44, -84, {life: 5, m: M.flame, lift: 3, g: 0}); yield 5; for (const [e, w, what, n] of [[[60, -56], [52, -58], "swing", 3], [[61, -58], [52, -53], "lie", 2]]) { set(a, e, w, what); yield n } set(a, LIE.elbow, LIE.wrist, "lie")
    // Where it's getting warm, it wants off his finger. Then it stands where it always stands
    yield* wait(T.unwinds); yield* quick(returns(l), 1.5)
    // He looks at that bat, and it's asleep
    yield 4; m.look = -1; m.lid = 0; yield 8; o.wake = .5; yield 2; o.wake = 0; yield 10; m.look = 0; m.lid = .4; l.run(l.hanging(o), "bat3"); yield 4; yield* E.opens(l); yield* wait(T.end - 1); yield* E.resumes(l); yield 2
  }
  // ---- the picture
  paint() {
    const st = this.c.stage, n = this.n, s = this.l.state, k = cold(n); if (!this.dry && this.now) { if (this.gl && this.fresh) { const g = st.g; g.bindTexture(g.TEXTURE_2D, this.layer); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, this.w, H, g.RGBA, g.UNSIGNED_BYTE, this.now) } this.fresh = false; st.layers.rock = this.layer; if (n >= T.frost && n < T.end - 12) st.ramp = this.ramp }
    try { this.draws(st, s, n, k) } finally { if (!this.dry) { st.layers.rock = this.was.rock; st.ramp = this.was.ramp } }
  }
  draws(st, s, n, k) {
    const {part, sprite, dot, finish, start} = st, had = ["part", "sprite", "dot", "finish", "start"].map(j => [j, Object.hasOwn(st, j), st[j]]), me = this, makes = new Map(), snow = R(3 * lies(n)); let g = -1, front = false, own = false, wet = false, cap = null; const later = []          // wet: the wax that runs over a group just now comes in dots right after its picture (drip.js) and waits with it. cap: the snow on it comes after that
    const flames = s.flames, glow = s.glow, F = s.flames.map((f, i) => this.held[i]?.f || f), G = s.glow.map((f, i) => this.held[i]?.g || f)
    const last = () => { if (front) return; front = true; own = true; if (!away(n)) me.him(st, n); own = false; for (const a of later) (a[0] >= 0 ? dot : sprite).call(st, ...a) }, caps = () => { const c = cap; cap = null; c?.() }
    const thick = lies(n) > .1; st.part = function (key, make, once) { const line = thick && !own && /^(beast|ring)/.test(key), p = line ? part.call(this, "own5o" + key, () => lined(make()), once) : part.call(this, key, make, once); p.key = key; makes.set(key, make); return p }
    st.start = function () { start.call(this); if (n >= T.snow) { me.falls(st, true); own = true; if (away(n) && me.skates) me.him(st, n); own = false } }
    st.dot = function (...a) { return wet && !own && g >= 0 && g < 2 && !front ? later.push(a) : dot.apply(this, a) }
    st.sprite = function (p, x, y, o) {
      const key = p.key || ""; if (own) return sprite.call(this, p, x, y, o); caps(); wet = key.startsWith("wax")
      const put = (...a) => (g >= 0 && g < 2 && !front && /^(wax|fl(?!y)|spark)/.test(key) ? later.push(a) : sprite.call(this, ...a))          // the two large groups in front stand before him, those on the ledges behind
      if (me.leaf && key.startsWith("arm") && !o?.flip) { const j = R((me.leaf.k || 0) * 4) % 4; sprite.call(this, part.call(this, "own5leaf" + j, () => leaf(j)), CX + me.leaf.x, GY + me.leaf.y) }
      if (me.tome && key.startsWith("figure")) { const b = me.tome; sprite.call(this, part.call(this, "own5tome" + b.lean, () => carried({k: 1, lean: b.lean})), CX + b.x, GY - 24 + b.y - (s.up || 0) + 24) }
      if (key === "feet") return          // the frost has filled them
      if (key.startsWith("wax")) { g = Math.floor(key.split(",")[2] / 7); if (g > 5 && g < 8) last() }
      if (/^(fl(?!y)|spark)/.test(key) && me.held[g]) { const t = clamp((n - STOPS[g] - 12) / 12); if (t > 0) { const j = R(t * 4) / 4; if (j) return put(part.call(this, "own5f" + j + key, () => frozen(makes.get(key)(), j)), x, y, o) } }
      put(p, x, y, o); if (snow && /^(wax|chair|skull|staff|edge)/.test(key) && !(key.startsWith("edge") && !s.away)) { const make = makes.get(key), c = part.call(this, "own5w" + snow + key, () => snowed(make(), snow, key.length)); if (wet) cap = () => put(c, x, y, o); else put(c, x, y, o) }
    }
    st.finish = f => { caps(); wet = false; last(); own = true; me.gust(st, n); me.breathes(st); me.falls(st, false); own = false; finish.call(st, me.light(f, k)) }
    try { s.flames = F; s.glow = G; draw(st, s) } finally { s.flames = flames; s.glow = glow; for (const [j, mine, v] of had) if (mine) st[j] = v; else delete st[j] }
  }
  him(st, n) {
    if (round(n)) return
    if (!this.skates) return
    const p = place(n), o = this.pose(n), key = "own5s" + JSON.stringify(o), x = R(p.x), y = R(p.y)
    if (!away(n)) { for (let i = -20; i < 24; i++) if ((i + y) % 2 && Math.abs(i) < 24 - Math.abs(i % 5)) st.dot(x + i, y + 1, C.ice[1], 0, 1, 1); st.sprite(st.part(key, () => skater(o)), x, y); const [u, v] = worn(o), k = R(1.5 + 1.5 * Math.sin(n * .3)) / 3; return st.sprite(st.part("own5ring" + k, () => spot(k)), x + u, y + v) }
    const z = size(p.z), s = st.part(key + z, () => small(skater(o), z)), back = n >= T.back + 57 && n < T.back + 77, runs = this.mirror.get(key + z), {ice, w} = this, on = (a, b) => a >= 0 && a < W && b >= HORIZON && b < H && C.ice.includes(ice[(b * w + a + PAD) * 4])
    // what the ice gives back of him: dark streaks right below him, thinner and paler the further down. Snow gives back nothing
    if (runs) for (const [j, from, to] of runs) { const v = y + 1 + j, far = j / (120 * z); if (far > .85 || (far > .25 && j % 2) || (far > .55 && j % 4)) continue; const d = R(1.4 * (soft(j * .6, n * .11) - .5) * 2), [f, t] = back ? [from, to] : [-to, -from]; let a = null; for (let u = x + f + d; u <= x + t + d + 1; u++) { const is = u <= x + t + d && on(u, v); if (is && a === null) a = u; if (!is && a !== null) { if (u - a > 1) st.dot(a, v, C.ice[far < .4 ? 1 : 2], 0, u - a, 1); a = null } } }
    st.sprite(s, x, y, {flip: !back}); st.dot(x - R(9 * z), y + 1, C.ice[0], 0, R(18 * z), 1); st.sprite(st.part("own5frame", () => this.frame()), 0, 0)
  }
  // The wind has all this snow to play with. Twice it goes across before him, and nobody sees how he turns
  gust(st, n) { for (const at of [T.turns, T.sits]) { const u = (n - at + 8) / 16; if (u > 0 && u < 1) st.sprite(st.part("own5gust" + n % 3, () => gusts(n % 3)), Math.round(lerp(W + 150, -150, u)), 0) } }
  breathes(st) { const seen = new Set(); for (const b of this.air) { if (b.age < 0) continue; const v = b.age / b.life, w = b.big * (1 + 1.7 * v), h = b.big * (.8 + 1.1 * v); for (let y = R(b.y - h); y <= b.y + h; y++) for (let x = R(b.x - w); x <= b.x + w; x++) { if (((x - b.x) / w) ** 2 + ((y - b.y) / h) ** 2 > .45 + 1.1 * soft((x - b.x) * .45 + b.seed, (y - b.y) * .6 + b.seed) || (v < .45 ? false : v < .75 ? x + y & 1 : (x & 1) || (y & 1)) || seen.has(x * 999 + y)) continue; seen.add(x * 999 + y); st.dot(x, y, (v < .25 ? C.snow[1] : C.breath[v < .5 ? 2 : v < .8 ? 1 : 0])) } } }
  // The lamps: a flame that has stopped gives a little cold light, and over it all there's what comes from the lake
  light(f, k) {
    const n = this.n, P = GROUPS(CX, GY); if (n < T.stops) return f; const lamps = f.lamps.map(l => { const i = P.findIndex(g => Math.abs(g.x - l.x) < 7 && Math.abs(g.y - 20 - l.y) < 5); if (i < 0 || !this.held[i]) return l; const t = clamp((n - STOPS[i] - 10) / 16); return t < .5 ? {...l, k: l.k * (1 - 1.7 * t)} : {...l, own: n >= T.frost ? 1 : 0, k: n >= T.frost ? .3 * l.k : .12 * l.k} })
    if (k > .02) lamps.unshift({x: 156, y: -46, z: 130, r: 250, k: 1.05 * k, own: 1}); return {...f, lamps: lamps.slice(0, 24), pale: f.pale * (1 - .4 * k), from: n >= T.frost && n < T.end - 12 ? "box" : f.from}
  }
  // The line he cut stays in the stone, until the app is opened the next time
  leaves() { this.drops(); return {paint: (st, s) => { const {start} = st, own = Object.hasOwn(st, "start"); st.start = function () { start.call(this); this.sprite(this.part("own5line", line), CX, GY) }; try { draw(st, s) } finally { if (own) st.start = start; else delete st.start } }, drops() {}} }
  drops() { const st = this.c.stage; if (!this.gl || !st) return; for (const t of [this.layer, this.ramp]) if (t) st.g.deleteTexture(t); this.layer = this.ramp = null; this.now = null }
}
// The same drawing with the black of the cave round it: before snow and sky his bones would be lost
function lined(s) { const d = s.data, e = new Sheet(s.w + 4, s.h + 4, s.ox + 2, s.oy + 2), at = (x, y) => x >= 0 && y >= 0 && x < s.w && y < s.h && d[(y * s.w + x) * 4 + 3]; for (let y = -1; y <= s.h; y++) for (let x = -1; x <= s.w; x++) { if (at(x, y)) { const i = (y * s.w + x) * 4; e.data.set(d.subarray(i, i + 4), ((y + 2) * e.w + x + 2) * 4) } else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) e.put(x + 2, y + 2, M.dark, 0, 0, -3) } e.more = s.more; return e }
// Heights in steps of about two blocks
const size = z => Math.max(.14, R(z * 60) / 60)
// Row by row from his feet upwards: from where to where there's something of him
const rows = s => { const L = []; for (let j = 0; j < s.oy; j++) { const y = s.oy - 1 - j; let a = null; for (let x = 0; x <= s.w; x++) { const is = x < s.w && s.has(x, y); if (is && a === null) a = x; if (!is && a !== null) { if (x - a > 1) L.push([j, a - s.ox, x - 1 - s.ox]); a = null } } } return L }
const order = when => { const list = [], max = 1200, n = new Uint32Array(max + 1); for (const t of when) n[Math.min(max, t)]++; let a = 0; for (let i = 0; i <= max; i++) { const v = n[i]; n[i] = a; a += v } const l = new Uint32Array(when.length), t = new Uint16Array(when.length); for (let i = 0; i < when.length; i++) { const at = n[Math.min(max, when[i])]++; l[at] = i; t[at] = when[i] } void list; return {list: l, t, i: 0} }
// A page that broke off, stiff as a board
const leaf = k => { const s = new Sheet(40, 40, 20, 20); s.turn(0, 0, k * 32 - 14, 1); s.group(() => { s.poly([[-8, -11], [7, -12], [8, 9], [2, 11], [-1, 8], [-4, 11], [-8, 8]], M.sheet, {flat: true, lift: -.6}); for (let y = -8; y < 7; y += 3) s.line([[-5, y], [4 - (y & 1) * 3, y - .3]], 1, M.ink, {lift: 1}) }, C.glass[2]); return s }
// What the wind takes along: flakes and streaks, in the middle so many that nothing can be seen through them. 0 is its middle
const gusts = i => { const s = new Sheet(300, H, 150, 0); for (let y = 10; y < H - 2; y++) for (let x = 0; x < 300; x++) { const u = Math.abs(x - 150 + .3 * (y - 110) + 30 * (soft(y * .045, i * 5) - .5)), k = 1.12 - Math.max(0, u - 58) / 72 - Math.max(0, 52 - y) / 44 - Math.max(0, y - 190) / 30, v = .5 * soft(x * .09 + i * 9.7, y * .34 + x * .05) + .55 * grain(x + (y & 1) >> 1, y + i * 77); if (v < k) s.put(x, y, C.snow[v > .86 ? 3 : v > .62 ? 2 : v > .2 ? 1 : 0], 0, 0, 0) } return s }
// Down the same way he got up, only quicker: he sits, the book beside him. It swings up, tips over into his lap, and his hands come to lie where they lay before
function* down(l) {
  const s = l.s, {left: x, mid: m, right: y, armL: L, armR: a, book: b} = s, heads = k => { m.y = R(lerp(2, 14, k)); x.y = R(lerp(-4, 9, k)); y.y = R(lerp(-1, 10, k)); x.tip = R(-10 - 3 * k); y.tip = R(8 + 4 * k) }, beside = (k, x, y, lean = 0) => Object.assign(b, {lift: 90, k, x, y, lean}); l.onSound?.("cloth")
  for (const up of [23, 20, 16, 11, 7, 4, 2]) { const k = (up - 1) / 23, w = [lerp(44, 43, k), R(lerp(-47, -36, k))]; heads(1 - k); Object.assign(s, {up, stands: (24 - up) / 12, tails: 1 - k, hunch: 1 - k}); m.down = .2 * (1 - k); set(L, [lerp(61, 55, k), lerp(-66, -51, k)], [53, up - 46], "press", {wide: 1}); set(a, [lerp(50, 47, k), lerp(-56, -50, k)], w, "case"); Object.assign(b, {lift: null, k: 1, x: 43, y: w[1] + 8, lean: 0}); yield 1 }
  Object.assign(s, {up: 0, stands: null, tails: 0, bare: 1, drawn: [1, 1], sag: 3}); for (const c of [1, .85, .6, .35, .15, 0]) { heads(c); Object.assign(s, {hunch: c, belt: c, give: c, slide: c === 1 ? .85 : c === .85 ? .4 : 0, sag: c > .7 ? 3 : c > .2 ? 1 : 0}); set(L, [59 + 2 * c, -54 - 10 * c], [53, -46], "lie", {wide: c > .4 ? 1 : 0}); set(a, [50, -56], [44, -47], "case"); beside(1, 43, -39); yield 1 }
  for (const [p, r] of [[1, .5], [1, 0], [.5, 0]]) { s.drawn = [p, r]; yield 1 } s.drawn = null; l.onSound?.("cloth"); m.look = 1; m.down = .5
  for (const [k, u, v, e, w, what, lean, n] of [[.9, 44, -37, [50, -55], [45, -45], "case", 2, 1], [.8, 42, -41, [49, -58], [43, -49], "case", -2, 1], [.5, 35, -48, [46, -63], [39, -56], "case", -3, 1], [.3, 23, -59, [58, -55], [46, -56], "rests", -2, 1], [.1, 13, -64, [56, -55], [38, -61], "rests", -1, 2]]) { beside(k, u, v, lean); set(a, e, w, what); yield n } m.look = 0; m.down = 1
  for (const [deg, u, v, w, bare] of [[72, 7, -67, [33, -64], 1], [56, 3, -68, [30, -65], .8], [40, 1, -69, [29, -66], .6], [28, 0, -68, [29, -65], .4]]) { Object.assign(b, {lift: deg, x: u, y: v, k: 0, lean: 0}); s.bare = bare; set(a, [55, -55], w, "rests"); yield 1 }
  Object.assign(b, {lift: null, tip: null, edge: true, lies: true, x: -1, y: -34, k: 0, lean: 0}); Object.assign(s, {bare: 0, belt: null, sag: 2}); set(a, [55, -54], [30, -68], "rests"); l.onSound?.("laid"); yield 2; s.sag = 0; m.down = .2; yield 4
  for (const [e, w, what, o, n] of [[[60, -55], [54, -51], "lie", {wide: 1}, 1], [[60, -58], [50, -58], "swing", {}, 2], [[59, -59], [42, -67], "swing", {}, 2], [[57, -57], [32, -71], "rests", {loose: 4}, 2], [[55, -55], [23, -69], "rests", {loose: 4}, 1], [[55, -54], [20, -64], "rests", {loose: 2}, 1]]) { set(L, e, w, what, o); yield n } L.loose = 0
  for (const [e, w, what, o, n] of [[[56, -55], [33, -73], "rests", {loose: 4}, 2], [[57, -57], [40, -73], "rests", {loose: 4}, 2], [[59, -59], [46, -67], "swing", {}, 2], [[60, -59], [51, -60], "swing", {}, 1], [[60, -57], [54, -52], "lie", {wide: .5}, 1]]) { set(a, e, w, what, o); yield n } set(a, LIE.elbow, LIE.wrist, "lie"); m.y = 0; m.lid = .4
}
// Everything in it goes so many times as fast. k: a number, or what it is after so many of its own moments
function* quick(g, k) { let t = 0, all = 0; for (;;) { const r = g.next(); if (r.done) return r.value; const v = r.value || 1; all += v; t += v / (k.call ? k(all) : k); const n = Math.floor(t); if (n) { t -= n; yield n } } }
// Without the long pauses
function* brisk(g, most = 6) { for (let r; !(r = g.next()).done;) yield Math.min(most, r.value || 1) }
const line = () => { const s = new Sheet(200, 40, 100, 8); for (let x = -88; x < 88; x++) { const y = R(4 + 1.5 * Math.sin((x + CX) * .021 + 1)); if (Math.hypot(x / 94, (y + 3) / 22.4) > 1) continue; s.put(x + 100, y + 8, M.rock, 0, -.7, 3.2); s.put(x + 100, y + 9, M.dark, 0, 0, -1) } return s }
export default {Below}
