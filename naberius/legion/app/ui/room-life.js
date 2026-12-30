// What lives in the cave when nothing is asked of it: he, his three heads, his hands, the flock. Each movement is written down as poses.
// Sides: a head or an arm on the right of the picture is "right". Arms count outwards on both sides.
// How the staff comes to be is in birth.js, what they do with a letter in errand.js.
import {Play, P, ease, way, lerp, clamp, dice} from "./play.js"
import {pushes} from "./hides.js"
import {MAT as M, grain} from "./paint.js"
import {CX, GY, ROOST, LIE, UNDER} from "./scene.js"
import {follows} from "./under.js"
import {seen} from "./staff.js"
import {GROUPS} from "./candles.js"
import {Air} from "./flames.js"
import {Drips} from "./drip.js"
import {lives} from "./roost.js"
import {pants, innocent} from "./quirks.js"
import {tries} from "./dom.js"
import {matches} from "./ringed.js"
import {stings, PLAYS as STINGS} from "./stings.js"
import {has} from "./has.js"
const TURN = Math.PI * 2, BOOK = {one: true, none: false, edge: false, lies: false, tip: null, n: 0, wide: 1, turning: 0, x: -9, y: -49, k: 0, hot: 0, glow: 1}
export const SIT = [63, -76]                                    // where a bat sits on his arm, from the ground between his feet
export const GROWN = {down: 1, up: 1, bat: true, hit: 1, sag: 1, m: 1, blink: 1}                    // the staff as it is in the end
export const set = (a, elbow, wrist, what = a.what, more) => Object.assign(a, {elbow: [...elbow], wrist: [...wrist], what, tap: -1, wide: 0, half: 0, loose: 0, up: false, own: null, fist: false}, more)
export class Life extends Play {
  constructor(seed, {born = false} = {}) {
    super(seed); this.hot = 0; this.bits = []; this.air = new Air(CX, GY, dice(seed + 4711)); this.drips = new Drips(dice(seed + 815)); this.begins(born)          // hot: how warm the Thor says it is, 0 to 5
  }
  begins(born) {
    this.busy = {}; this.held = false
    this.s = {time: 0, breath: 1, lowL: 0, lowR: 0, chest: 0, sag: 0, hem: 0, left: {tip: -10, lid: .5, x: 5, y: -4, br: 1}, mid: {down: 1, read: 1, lid: .4, look: 0, br: 1}, right: {tip: 8, x: 3, y: -1, lid: 0, look: 0, br: 1}, armL: set({}, UNDER.elbow, UNDER.wrist, "under"), armR: set({}, LIE.elbow, LIE.wrist, "lie"),
      book: {...BOOK}, bats: [], bits: this.bits, wind: -1, draught: {}, spring: "", staff: {down: 0, up: 0, bat: false, hit: 0, sag: 0, m: 0, stir: 0, fly: [0, 0, 0, 0], close: 0, one: -1, drop: -1, mouth: 0, blink: 0, bend: 0}, stone: {k: 0, turn: .3, up: 0, s0: 0, s1: 0, s2: 0, s3: 0, s4: 0}, tint: [], own: i => this.s.tint[i] || 0}
    this.s.flames = this.air.flames; this.s.glow = this.air.glow; this.s.drips = this.drips; this.flock = ROOST.map((r, i) => ({i, r, mode: i === has.bat ? "given" : "hang", sway: 0, push: 0, nod: 0, wake: 0})); this.gave = [has.bat]          // one of them has given itself for what he has
    this.run(this.breathing()); this.run(this.dozing(), "left"); this.run(this.reading(), "mid"); this.run(this.watching(), "right"); this.run(this.drumming(), "armR"); for (const b of this.flock) this.run(this.hanging(b), "bat" + b.i)
    this.run(this.draught(), "draught"); if (born) { Object.assign(this.s.staff, GROWN); this.s.stone.k = 1; this.run(this.alive(), "stone"); matches(this) }
  }
  // Back in his chair at once, whatever was going on, as if he had been reading all along. Only what the cave itself plays goes on
  sits() { for (const a of this.acts) if (a.name !== "show") { a.over = true; tries(() => a.g.return?.()) } this.acts = this.acts.filter(a => !a.over); this.bits.length = 0; this.up = this.calm = this.seen = this.flies = this.asleep = this.dozes = false; this.quirk = this.lost = null; this.raised = this.sunk = this.nipped = this.dipped = this.tossed = this.airing = 0; this.begins(true) }
  // What the picture needs to know about this moment
  get state() {
    const s = this.s; s.time = this.time; s.bats = this.flock.filter(b => b.mode !== "given").map(b => {
      const r = b.r; if (b.mode === "hang") return {...r, x: CX + r.x + (b.aside || 0), y: r.y + (b.climb || 0) + (b.drop || 0), sway: b.sway + b.push, nod: b.nod, wake: b.wake, breath: b.breath, turn: b.turn, ear: b.ear, shiver: b.shiver, yawn: b.yawn, loose: b.loose, back: true}
      return {...b, x: CX + b.x, y: GY + b.y, sits: b.mode === "sit" || undefined, nick: r.nick || 0} }).filter(b => !b.away); return s
  }
  step() {
    if (this.still > 0) { this.still--; return }          // the world stands still for so many pictures: not a flame, not a drop
    super.step(); follows(this.s); if (this.s.lace && this.hot < 2 && !this.busy.armR && this.n % 4 === 0) this.s.lace = [0, 0, 4, 2, 1][this.s.lace]; if (this.s.wind >= 0 && ++this.s.wind > 60) this.s.wind = -1; if (!this.calms) this.air.step(this); this.drips.step(this)
    const b = this.bits; for (let i = b.length - 1; i >= 0; i--) { const p = b[i]; p.vy += p.g; p.vx *= p.slow; p.vy *= p.slow; p.x += p.vx; p.y += p.vy; if (p.floor && p.y > p.floor) { p.y = p.floor; p.vx = p.vy = p.g = 0 } if (p.fade) p.lift -= p.fade; if (--p.life < 1) b.splice(i, 1) }
  }
  puff(x, y, o) { this.bits.push({x: CX + x, y: GY + y, vx: 0, vy: 0, g: .04, slow: .86, life: 16, m: M.rim, lift: 0, w: 1, h: 1, ...o}) }
  // --- being looked at, being touched
  *glances(at) { const h = this.s.right; if (this.busy.right || h.up) return; h.up = true; h.tip = 2; h.y = -2; h.look = at > .5 ? 2 : 0; yield 40; h.tip = 6; yield 4; h.tip = 8; h.y = -1; h.look = 0; h.up = false }
  glance(at) { if (!this.asleep && this.time - (this.glanced || -99) > 12) { this.glanced = this.time; this.run(this.glances(at)) } }
  *noticed(b) { if (b.awake || b.mode !== "hang") return; b.awake = true; b.wake = .5; b.push = 2; yield 3; b.push = -2; b.wake = 1; yield 4; b.push = 1; b.nod = 1; yield 4; b.push = 0; b.nod = 0; yield 30; b.wake = 0; yield 2; b.wake = 1; yield 20; b.wake = .5; yield 8; b.wake = 0; b.awake = false }
  // While he's up and about: was it on him? about.js puts its own in here
  touched() { return false }
  // where: in points, from the ground between his feet
  poked(x, y) {
    const {s} = this, near = (h, d) => Math.abs(x - d * 34) < 24 && Math.abs(y + 98) < 16, flick = h => this.run((function* () { if (h.poked) return; h.poked = true; const {lid, look} = h; h.ear = .9; h.lid = 1; yield 3; h.lid = 0; h.look = 2; h.ear = -.6; yield 5; h.ear = 0; yield 26; h.look = look; h.lid = lid; h.poked = false })())
    const sits = !s.away && s.stands == null; if (sits && near(s.left, -1)) flick(s.left); else if (sits && near(s.right, 1)) flick(s.right)
    else if (sits && Math.abs(x) < 17 && y < -84 && y > -140) this.run(this.looksUp())
    else { const g = GROUPS(0, 0).findIndex(g => Math.hypot(g.x - x, (g.y > 60 ? g.y - GY : g.y) - 14 - y) < 18); if (g >= 0) this.run((function* () { for (const [l, n] of [[2, 4], [1, 3], [-1, 4], [1, 3], [0, 1]]) { s.draught[g] = l * (g % 2 ? 1 : -1); yield n } })()) }          // a flame leans away from a finger
  }
  // He looks up, and that's all. But he was reading, and where was he? (lost, in quirks.js)
  *looksUp() {
    const m = this.s.mid; if (m.poked) return; m.poked = true; const {read, down} = m, stops = read && !this.busy.mid && !this.busy.leaf && !this.asleep; if (stops) { this.stop("mid"); m.look = 0 }
    m.read = 0; m.down = .5; yield 3; m.down = 0; yield 40; const on = stops && !this.busy.mid; if (on) { m.down = .5; yield 2 } m.down = down; m.read = read; m.poked = false; if (on) { this.run(this.reading(), "mid"); this.lost = this.n }
  }
  *unless(hot, n) { for (; n > 0 && this.hot < hot; n--) yield 1; yield 1 }          // waits, unless it gets too warm for him
  hush(...who) { for (const w of who) { this.stop(w); this.busy[w] = true } }
  // --- at rest: nobody keeps the same beat as another
  *breathing() {                                            // chest and shoulders by one point, and the heads follow, each a little later than the one before. If he holds the grand staff, its strips feel it. When he breathes out, the skull's flame leans away
    const {s} = this; for (;;) for (const [v, n] of [[0, 62], [1, 46]]) {
      while (this.held) yield 2; s.breath = v; if (s.grand && s.armL?.what === "staff") pushes(s, v ? 5 : -3); for (const [h, late] of [["mid", 5], ["left", 9], ["right", 13]]) this.run((function* (me) { yield late; while (me.held) { while (me.held) yield 1; yield late - 4 } s[h].br = v })(this))          // if all held their breath meanwhile, they don't breathe on at the same moment either
      if (!v) this.run((function* () { yield 14; for (const [l, k] of [[-1, 9], [0, 2], [-1, 4], [0, 1]]) { s.draught[8] = l; yield k } })())
      yield n + this.between(-7, 9) }
  }
  hanging(b) { return lives(this, b) }                        // each its own way: roost.js
  *dozing() {                                               // the left one means to read along and falls asleep over it
    const h = this.s.left
    for (;;) {
      yield* this.unless(3, this.between(40, 110)); if (this.hot > 2) { yield* pants(this, "left"); continue } for (const lid of [1, .5]) { h.lid = lid; yield 3 } yield this.between(20, 60)
      for (const [tip, y, n] of [[-12, -4, 16], [-12, -3, 20], [-14, -3, 26]]) { h.tip = tip; h.y = y; h.lid = y > -4 ? 1 : .5; yield n }
      for (let i = this.between(2, 5); i > 0; i--) { h.y = -2; yield 26; h.y = -3; yield 22 }                                     // asleep: he breathes through his nose
      h.y = -2; h.tip = -16; yield 5; h.y = -5; h.tip = -6; h.lid = 0; h.ear = -.6; yield 5; h.ear = 0; h.y = -4; h.look = 2; yield 12; h.look = 0; h.tip = -10; yield 16; h.lid = .5
    }
  }
  *watching() {                                             // the right one watches the room, and you
    const h = this.s.right, acts = [
      function* () { for (const e of [-.6, 0, -.6, 0]) { h.ear = e; yield 3 } },
      function* () { h.look = 2; yield 34; h.look = 0; yield 8; h.look = -1; yield 26; h.look = 0 },
      function* () { h.tip = 6; h.y = -2; yield 3; h.tip = 2; h.y = -3; yield 46; h.tip = 6; h.y = -2; yield 3; h.tip = 8; h.y = -1 },
      function* () { for (let i = 0; i < 3; i++) { h.y = -2; yield 3; h.y = -1; yield 3 } },
      function* () { h.tip = 6; yield 6; h.lid = .5; for (const j of [.2, .4, .8, 1]) { h.jaw = j; yield 3 } h.lid = 1; h.ear = .6; yield 15; for (const j of [.6, .2, 0]) { h.jaw = j; yield 2 } h.ear = 0; yield 2; h.lid = 0; h.tip = 8 }]
    for (;;) { yield* this.unless(2, this.between(50, 150)); if (this.hot > 1) { yield* pants(this, "right"); if (this.cooled) yield* innocent(this); continue } h.lid = 1; yield 3; h.lid = 0; yield 10; yield* acts[this.rand() < .1 ? 4 : Math.floor(this.rand() * 4)]() }
  }
  *drumming() {                                             // four claws on old wood, always from the little one inwards, always one time too often
    const a = this.s.armR; for (;;) { yield this.between(160, 420); if (a.what !== "lie") continue; for (let i = this.between(2, 3); i > 0; i--) { for (const f of [3, 2, 1, 0]) { if (a.what !== "lie") break; a.tap = f; yield 2 } a.tap = -1; this.onSound?.("tap", this.s.still ? .5 : 1); yield 5 } a.tap = -1 }
  }
  *reading() {                                              // the one in the middle reads: line by line, then the page
    const h = this.s.mid
    for (;;) {
      for (let line = this.between(5, 9); line > 0; line--) yield* this.line()
      yield* this.leaf(); h.look = -1; yield 6
    }
  }
  *line() { const h = this.s.mid; h.look = -1; yield this.between(12, 20); h.look = 0; yield this.between(9, 16); h.look = 1; yield this.between(10, 18); if (this.rand() < .3) { h.lid = 1; yield 3; h.lid = .4 } }
  // Turning a page: his hand comes up from the chair, takes the leaf by its corner, carries it to the middle and lets go. It falls by itself, and its tip comes last
  *leaf() {
    const a = this.s.armR, b = this.s.book; if (this.busy.armR || b.none || b.edge || b.tip != null || a.what !== "lie") return; this.busy.leaf = true; try { yield* this.turnsLeaf(a, b) } finally { this.busy.leaf = false }          // who wants the book meanwhile waits until the leaf has fallen
  }
  // near: his hand is at the page already
  *turnsLeaf(a, b, near = false) {
    // in the glove his claws are so long that one sees how the wrist turns on the way from the chair to the page, and back
    const iron = () => this.s.iron, sets = (e, w, what, wide) => { const deg = iron() && {53: -80, 52: -62, 47: -34, 40: -10}[w[0]]; if (deg) set(a, e, w, "swing", {roll: deg}); else set(a, e, w, what, {wide: wide || 0, ...(iron() && what === "lie" && {roll: 0})}) }, turns = [[61, -57], [53, -50], "swing", 1]
    // the elbow first, then the forearm swings, the hand comes last and opens on the way
    for (const [e, w, what, n, wide] of [[[61, -56], [54, -47.6], "lie", 2, 1], ...(iron() ? [turns] : []), [[61, -58], [52, -53], "lie", iron() ? 1 : 2, 1], [[60, -56], [47, -58], "swing", 2], [[59, -55], [40, -62], "swing", 2], [[58, -54], [35, -63], "pinch", 3]].slice(near ? -2 : 0)) { sets(e, w, what, wide); yield P(n) }
    const stung = this.s.iron && !near && (this.sting || STINGS && this.rand() < .3); this.sting = false
    for (const [t, e, w, n] of [[.12, [58, -54], [34, -64], 4], [.3, [58, -54], [31, -65], 2], [.5, [58, -55], [22, -73], 2]]) { b.turning = t; set(a, e, w, "pinch"); yield n; if (stung && t < .2) yield* stings(this) }
    this.onSound?.("page"); b.turning = .72; set(a, [58, -55], [24, -71], "pinch"); yield 1; b.turning = .88; yield 1; b.turning = 0; b.n++
    yield 3; for (const [e, w, what, n, wide] of [[[58, -54], [34, -65], "pinch", 2], [[59, -55], [40, -62], "swing", 2], [[60, -56], [47, -58], "swing", 2], [[61, -58], [52, -53], "lie", iron() ? 1 : 2, 1], ...(iron() ? [turns] : []), [[61, -56], [54, -47.6], "lie", 2, 1]]) { sets(e, w, what, wide); yield P(n) } sets(LIE.elbow, LIE.wrist, "lie")
  }
  // --- the staff, when it's alive: the stone hovers and turns, a finger moves, a drop climbs. And now and then the light comes out of it, never after the same time, never for the same time
  *draught() { const f = this.s.staff; for (;;) { for (const v of [.4, 1, .6, 0, -.5, -1, -.4, 0]) { f.stir = v; yield 5 + this.between(0, 3) } yield this.between(20, 90) } }
  *hovers() { const c = this.s.stone; for (;;) { c.up = 1; yield 30 + this.between(0, 8); c.up = 0; yield 26 + this.between(0, 8) } }
  *turns() { const c = this.s.stone; for (;;) { c.turn = (c.turn + .035) % TURN; yield 5 } }
  *alive(first = 0) {
    const {staff: f, stone: c} = this.s; this.run(this.hovers(), "stone"); this.run(this.turns(), "stone"); let last = -1; if (first) { yield first; yield* this.wells(1); last = 1 }
    for (;;) {
      const rest = this.hurry ? this.between(14, 40) : this.rand() < .45 ? this.between(50, 84) : this.between(120, 230); this.run((function* (me) { yield Math.floor(rest * .3); if (me.rand() < .6) { f.one = me.between(0, 3); for (const v of [.5, 1, .6, 0]) { f.close = v; yield 3 } f.one = -1 } else { for (let i = 0; i <= 30; i++) { f.drop = i / 30; yield 2 } f.drop = -1 } })(this), "stone")
      yield rest; let n = this.rand() < .28 ? 5 : this.between(1, 3); if (n === last) n = n > 1 ? 1 : 2; last = n; yield* this.wells(n)
    }
  }
  // Light in n of the cracks, those that look at us first: what nobody sees is no light
  *wells(n) { const v = seen(this.s.stone.turn), all = [0, 1, 2, 3, 4].sort((a, b) => v[b] - v[a]); yield* this.bleed(all.slice(0, n), this.between(8, 13), this.between(7, 16), this.between(14, 24)) }
  *bleed(which, up, stay, down) {
    const c = this.s.stone, from = which.map(i => c["s" + i]), late = which.map(() => this.between(0, 4)); for (let i = 1; i <= up + 4; i++) { which.forEach((w, j) => { c["s" + w] = Math.max(from[j], ease.out(clamp((i - late[j]) / up, 0, 1))) }); yield 1 }
    for (let i = 0; i < stay; i++) { for (const w of which) c["s" + w] = i % 5 > 2 ? .84 : 1; yield 1 } for (let i = 1; i <= down + 6; i++) { which.forEach((w, j) => { c["s" + w] = 1 - ease.both(clamp((i - late[j] * 1.5) / down, 0, 1)) }); yield 1 }
  }
  // --- how one of them lets go, and what that does to the chair it hung on
  *stirs(b) { b.sway = 0; b.wake = .5; yield P(5); b.wake = 1; b.nod = 1; yield P(4); b.nod = 0; yield P(5); b.wake = 0; yield 2; b.wake = 1; yield P(3) }
  // It falls the length of its body, head first, faster every moment, then the wings catch it
  *drop(b) {
    const r = b.r, on = r.on, h = r.deep || 4; b.loose = true; b.wake = 1; b.push = 0; if (on) this.run(this.springs(on)); for (const d of [1, 3, 7, 13]) { b.drop = d; yield 1 }
    Object.assign(b, {mode: "fly", loose: false, drop: 0, x: r.x + (b.aside || 0), y: r.y + (b.climb || 0) + h + 34 - GY, aside: 0, climb: 0, fold: 1, near: 0, big: .68, lift: -2.6, phase: 1.6, down: true, tilt: 0, look: 0, back: false, grip: false, wide: false, mouth: 0, blink: 0, ear: 0}); yield 1; b.y += 11; b.big = .8; b.lift = -1.4; yield 1
    b.y += 9; b.big = .92; b.lift = 0; b.down = false; b.tilt = r.x > 40 ? -98 : 98; b.fold = .75; yield 1; b.y += 6; b.tilt *= .5; b.fold = .25; yield 1; b.y += 3; b.tilt *= .4; b.fold = 0; b.phase = 1.2; yield 2
  }
  *springs(on) { const s = this.s; s.spring += on.toUpperCase(); yield 3; s.spring = s.spring.replace(on.toUpperCase(), ""); yield 2 }
  // Along these points in n moments. o: how it holds itself on the way
  *fly(b, points, n, {how = ease.line, bob = 1.4, bank = 5, last = .8, look = 0} = {}) {
    const go = way([[b.x, b.y], ...points]); for (let i = 1; i <= n; i++) { const k = how(i / n), [x, y] = go(k), dx = x - (b.at ?? b.x); b.at = x; b.phase += TURN / (k > last ? 5 : 7); b.x = x; b.y = y - (k < last ? bob * Math.sin(b.phase) : 0); b.tilt = k > last ? b.tilt * .5 : clamp(dx * bank, -32, 32); b.look = look; yield 1 } b.at = undefined; b.tilt = 0; [b.x, b.y] = points[points.length - 1]
  }
}
