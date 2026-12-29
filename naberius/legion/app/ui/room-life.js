// Everything that lives in the cave: he, his three heads, the book, the flock. Each movement is written down as poses.
// Sides: a head or an arm on the right of the picture is "right". Arms count outwards on both sides.
import {Play, ease, way, lerp, clamp} from "./play.js"
import {MAT as M, grain} from "./paint.js"
import {CX, GY, ROOST} from "./scene.js"
const HOLD = {elbow: [51, -58], wrist: [49, -45], what: "hold"}, LIE = {elbow: [45, -73], wrist: [54, -66], what: "lie"}, FLAT = {elbow: [40, -60], wrist: [22, -56], what: "shut"}, OUT = {elbow: [43, -64], wrist: [72, -72], what: "perch"}
const GROWN = {down: 1, up: 1, bat: true, hit: 1, sag: 1, m: 1, blink: 1}, SPIKE = [-80, -99]          // the staff as it is in the end; and where a bat's body sits when the point has gone through it
const arm = a => ({elbow: [...a.elbow], wrist: [...a.wrist], what: a.what}), TURN = Math.PI * 2
export const SIT = [63, -76]                                    // where a bat sits on his arm, from the ground between his feet
export class Life extends Play {
  constructor(seed, {born = false} = {}) {
    super(seed); this.busy = {}; this.bits = []
    this.s = {time: 0, breath: 1, left: {tip: -8, lid: .5, x: 5, y: -4}, mid: {down: 1, lid: .4, look: 0}, right: {tip: 8, x: 3, y: -1, lid: 0, look: 0}, armL: arm(HOLD), armR: arm(LIE), book: {n: 0, turning: 0}, bats: [], bits: this.bits, duck: 0, spring: "", staff: {down: 0, up: 0, bat: false, hit: 0, sag: 0, m: 0, stir: 0, fly: 0, close: 0, one: -1, drop: -1, mouth: 0, blink: 0}, stone: {k: 0, turn: .3, s0: 0, s1: 0, s2: 0, s3: 0, s4: 0}}
    this.flock = ROOST.map((r, i) => ({i, r, mode: "hang", sway: 0, nod: 0, wake: 0}))
    this.run(this.breathing()); this.run(this.dozing(), "left"); this.run(this.reading(), "mid"); this.run(this.watching(), "right"); this.run(this.drumming(), "armR"); for (const b of this.flock) this.run(this.hanging(b), "bat" + b.i)
    this.run(this.draught(), "draught"); if (born) { Object.assign(this.s.staff, GROWN); this.s.stone.k = 1; this.run(this.alive(), "stone") }
  }
  // What the picture needs to know about this moment
  get state() {
    const s = this.s; s.time = this.time; s.bats = this.flock.filter(b => b.mode !== "given").map(b => {
      const r = b.r; if (b.mode === "hang") return {...r, x: CX + r.x, y: r.y + (b.drop || 0), sway: b.sway, nod: b.nod, wake: b.wake, loose: b.loose, back: true}
      return {...b, x: CX + b.x, y: GY + b.y, sits: b.mode === "sit" || undefined, nick: r.nick || 0} }); return s
  }
  step() { super.step(); const b = this.bits; for (let i = b.length - 1; i >= 0; i--) { const p = b[i]; p.vy += p.g; p.vx *= p.slow; p.vy *= p.slow; p.x += p.vx; p.y += p.vy; if (p.floor && p.y > p.floor) { p.y = p.floor; p.vx = p.vy = p.g = 0 } if (p.fade) p.lift -= p.fade; if (--p.life < 1) b.splice(i, 1) } }
  puff(x, y, o) { this.bits.push({x: CX + x, y: GY + y, vx: 0, vy: 0, g: .04, slow: .86, life: 16, m: M.rim, lift: 0, w: 1, h: 1, ...o}) }
  // --- at rest: nobody keeps the same beat as another
  *breathing() { for (;;) { for (const [v, n] of [[1, 10], [2, 30], [1, 12], [0, 44]]) { this.s.breath = v; yield n + this.between(-3, 6) } } }
  *hanging(b) {                                             // each like a weight on a hook, its own weight: slow swinging, now and then a dream
    const r = this.rand, beat = 30 + 26 * r(), far = b.r.pair ? 1 : b.r.kind === "tiny" ? 2 : 1 + r(); let t = r() * 99
    for (;;) { for (let i = this.between(50, 190); i > 0; i -= 2) { t += 2; b.sway = Math.round(far * Math.sin(t / beat * TURN * .5) * (.4 + .6 * grain(Math.floor(t / 80), b.i))); yield 2 }
      if (r() < .6) for (const n of [1, 0, -1, 0, 1, 0]) { b.nod = n; yield 3 } else { b.sway += r() < .5 ? 2 : -2; yield 3; b.sway *= .5; yield 3; b.nod = r() < .5 ? 1 : -1; yield 4; b.nod = 0 } }
  }
  *dozing() {                                               // the left one means to read along and falls asleep over it
    const h = this.s.left
    for (;;) {
      yield this.between(40, 110); for (const lid of [1, .5]) { h.lid = lid; yield 3 } yield this.between(20, 60)
      for (const [tip, y, n] of [[-10, -4, 16], [-12, -3, 20], [-14, -3, 26]]) { h.tip = tip; h.y = y; h.lid = tip < -10 ? 1 : .5; yield n }
      for (let i = this.between(2, 5); i > 0; i--) { h.y = -2; yield 26; h.y = -3; yield 22 }                                     // asleep: he breathes through his nose
      h.y = -2; h.tip = -16; yield 5; h.y = -5; h.tip = -6; h.lid = 0; h.ear = -.6; yield 5; h.ear = 0; h.y = -4; h.look = 2; yield 12; h.look = 0; h.tip = -8; yield 16; h.lid = .5
    }
  }
  *watching() {                                             // the right one watches the room, and you
    const h = this.s.right, acts = [
      function* () { for (const e of [-.6, 0, -.6, 0]) { h.ear = e; yield 3 } },
      function* () { h.look = 2; yield 34; h.look = 0; yield 8; h.look = -1; yield 26; h.look = 0 },
      function* () { h.tip = 6; h.y = -2; yield 3; h.tip = 2; h.y = -3; yield 46; h.tip = 6; h.y = -2; yield 3; h.tip = 8; h.y = -1 },
      function* () { for (let i = 0; i < 3; i++) { h.y = -2; yield 3; h.y = -1; yield 3 } },
      function* () { h.tip = 6; yield 6; h.lid = .5; for (const j of [.2, .4, .8, 1]) { h.jaw = j; yield 3 } h.lid = 1; h.ear = .6; yield 15; for (const j of [.6, .2, 0]) { h.jaw = j; yield 2 } h.ear = 0; yield 2; h.lid = 0; h.tip = 8 }]
    for (;;) { yield this.between(50, 150); h.lid = 1; yield 3; h.lid = 0; yield 10; yield* acts[this.rand() < .1 ? 4 : Math.floor(this.rand() * 4)]() }
  }
  *drumming() {                                             // four claws on old wood, always from the little one inwards, always one time too often
    const a = this.s.armR; for (;;) { yield this.between(160, 420); if (a.what !== "lie") continue; for (let i = this.between(2, 3); i > 0; i--) { for (const f of [3, 2, 1, 0]) { if (a.what !== "lie") break; a.tap = f; yield 2 } a.tap = -1; this.onSound?.("tap"); yield 5 } a.tap = -1 }
  }
  *reading() {                                              // the one in the middle reads: line by line, then the page
    const h = this.s.mid
    for (;;) {
      for (let line = this.between(5, 9); line > 0; line--) { h.look = -1; yield this.between(12, 20); h.look = 0; yield this.between(9, 16); h.look = 1; yield this.between(10, 18); if (this.rand() < .3) { h.lid = 1; yield 3; h.lid = .4 } }
      yield* this.leaf()
    }
  }
  *leaf() {                                                 // the claw of his thumb gets under the page, carries it over the middle, and lets it fall
    const a = this.s.armR, b = this.s.book; if (this.busy.armR) return
    a.tap = -1; for (const [elbow, wrist, n, what] of [[[47, -70], [55, -61], 2, "page"], [[50, -62], [52, -52], 2, "page"], [[49, -59], [46, -48], 4, "page"]]) { a.elbow = elbow; a.wrist = wrist; a.what = what; yield n }
    for (const [t, elbow, wrist] of [[.06, [48, -60], [43, -52]], [.14, [47, -61], [40, -58]], [.24, [46, -62], [34, -64]], [.36, [45, -63], [27, -69]], [.5, [44, -64], [19, -70]], [.64, [44, -64], [15, -69]], [.8, [45, -63], [18, -66]]]) { b.turning = t; a.elbow = elbow; a.wrist = wrist; yield 2 }
    b.turning = .93; a.elbow = [46, -62]; a.wrist = [26, -61]; yield 2; b.turning = 0; b.n++; for (const [e, w, n] of [[[48, -60], [36, -54], 3], [[50, -61], [48, -54], 2], [[48, -68], [54, -62], 2]]) { a.elbow = e; a.wrist = w; yield n } Object.assign(a, arm(LIE))
  }
  // --- the staff. On every fresh start it's an old stick, and one of them gives itself for it
  *draught() { const f = this.s.staff; for (;;) { for (const v of [.4, 1, .6, 0, -.5, -1, -.4, 0]) { f.stir = v; yield 5 + this.between(0, 3) } yield this.between(20, 90) } }
  *born(b) {
    const {s} = this, f = s.staff, c = s.stone, l = s.left, m = s.mid, r = this.rand, [X, Y] = SPIKE; this.stop("bat" + b.i); this.stop("left"); Object.assign(l, {lid: .5, x: 5, y: -4, tip: -10, ear: 0, look: 0})
    b.sway = 0; b.wake = .5; yield 5; b.wake = 1; b.nod = 1; yield 4; b.nod = 0; yield 5; b.wake = 0; yield 2; b.wake = 1; yield 3
    yield* this.drop(b)
    // one turn round the stick, close by, looking at it; behind it once, then up over the point
    const x0 = b.x, y0 = b.y, go = way([[x0, y0], ...(x0 > -20 ? [[lerp(x0, X, .34), Y - 58], [lerp(x0, X, .7), Y - 52]] : []), [X + (x0 > X ? 21 : -4), Y - 10], [X + 3, Y + 20], [X - 24, Y + 6], [X - 13, Y - 18], [X + 15, Y - 28], [X + 9, Y - 44], [X, Y - 48]]), n = 40 + Math.round(Math.abs(x0 - X) / 12)
    this.run((function* () { yield Math.round(n * .12); l.lid = 0; l.look = -2; l.ear = .7; l.x = 3; yield 7; l.ear = -.6; l.x = 5; yield 9; l.ear = 0; l.tip = -14 })())
    for (let i = 1; i <= n; i++) { const k = ease.both(i / n) * .35 + i / n * .65, [a, e] = go(k), dx = a - b.x; b.phase += TURN / (k > .84 ? 5 : 7); b.x = a; b.y = e; b.under = k > .52 && k < .76; b.tilt = k > .88 ? 0 : clamp(dx * 5, -32, 32); b.look = k > .3 && k < .8 ? Math.sign(X - a) : 0; yield 1 }
    b.under = false; b.x = X; b.tilt = 0; b.look = 0; b.phase = 0; for (const [y, p] of [[-49, 5.6], [-50, 5.1], [-51, 4.7]]) { b.y = Y + y; b.phase = p; yield 2 }          // it stops in the air. Wings down
    b.y = Y - 50; b.phase = 0; b.wide = true; yield 1; for (const y of [-47, -42, -34, -23, -9]) { b.y = Y + y; b.phase = y < -40 ? .8 : 1.5; b.fold = y < -40 ? 0 : .14; yield 1 }
    // the hit. After it nothing moves at all
    b.mode = "given"; Object.assign(f, {bat: true, hit: .4, sag: 0, m: 0, down: .015, blink: 0, mouth: .5, nick: 0, fly: .5, stir: 0}); this.stop("draught"); this.onSound?.("thud"); s.duck = .35; for (let i = 0; i < 9; i++) this.puff(X + 6 * (r() - .5), Y - 6, {vx: 1.8 * (r() - .5), vy: -.8 * r(), life: 10 + Math.floor(8 * r()), m: M.bone, lift: -2, fade: .2}); yield 1
    f.hit = 1; f.fly = 1; l.ear = .9; this.s.right.ear = .9; yield 2; s.duck = 0; f.fly = .94; yield 13
    this.run((function* (me) { const seen = me.flock.filter(o => o !== b && o.mode === "hang").sort(() => r() - .5).slice(0, 4); for (const o of seen) { me.run((function* () { o.nod = 1; yield 3; o.nod = 0; o.wake = .5; yield 5; o.wake = 1; yield me.between(40, 90); o.wake = .5; yield 6; o.wake = 0 })()); yield me.between(4, 14) } })(this))          // the others have seen it
    // the wings sink, the papers fall back and swing out, the blood finds its way
    this.run((function* () { for (const v of [.86, .6, .28, .08, -.05, -.02, .02]) { f.fly = Math.max(0, v); f.stir = v < .1 ? v * -14 : 0; yield v > .5 ? 2 : 3 } f.stir = 0 })())
    this.run((function* () { for (const [v, n] of [[.08, 2], [.24, 2], [.5, 2], [.78, 2], [1, 2], [1.05, 3], [.98, 3], [1, 1]]) { f.sag = Math.min(1, v); f.blink = v > .3 ? 1 : .6; f.mouth = Math.max(0, .5 - v); yield n } l.ear = 0 })())
    for (let i = 1; i <= 46; i++) { f.down = .02 + .98 * (i / 46) ** 1.15; if (i === 22) this.run(this.grows(), "grows"); yield 1 }
    f.down = 1; while (f.m < .56) yield 1
    this.s.right.ear = 0; m.look = -1; for (let i = 1; i <= 34; i++) { f.up = i / 34; if (i === 22) this.run(this.sets(), "sets"); yield 1 }
    yield* this.until(...this.acts.filter(a => a.name === "grows" || a.name === "sets"))
    l.look = 0; l.lid = .5; l.tip = -8; m.look = 0; this.run(this.dozing(), "left"); this.run(this.draught(), "draught"); this.run(this.alive(), "stone")
  }
  // The body changes. Never evenly: it draws together, gives, holds, and gives again
  *grows() { const f = this.s.staff; for (const [to, n, rest] of [[.13, 7, 0], [.24, 4, 2], [.37, 5, 0], [.48, 3, 3], [.6, 5, 0], [.7, 3, 2], [.84, 5, 0], [.93, 4, 1], [1, 4, 0]]) { const from = f.m; for (let i = 1; i <= n; i++) { f.m = lerp(from, to, ease.out(i / n)); yield 1 } if (rest) { this.onSound?.("crack"); yield rest } } }
  // Drops in the air, one body, then hard at one blow, and with it the cracks. The first light bleeds out of them
  *sets() {
    const {staff: f, stone: c} = this.s; for (let i = 1; i <= 20; i++) { c.k = .54 * i / 20; c.turn += .02; yield 1 } yield* this.until(...this.acts.filter(a => a.name === "grows")); for (let i = 0; i < 5; i++) { c.k = .55; c.turn += .02; yield 1 }
    for (const k of [.72, .88]) { c.k = k; yield 1 } c.k = 1; f.close = 1; this.onSound?.("set"); this.s.left.ear = .8; this.s.left.x = 4; this.run((function* (h) { yield 6; h.ear = 0; h.x = 5 })(this.s.left)); for (const i of [0, 1, 2, 3, 4]) c["s" + i] = .34; yield 2; f.close = .5; yield 2; f.close = .8; yield 3
    yield* this.bleed([0, 1, 2, 3, 4], 9, 10, 18); f.close = 0
  }
  *bleed(which, up, stay, down) {
    const c = this.s.stone, f = this.s.staff, from = which.map(i => c["s" + i]), late = which.map(() => this.between(0, 4)); for (let i = 1; i <= up + 4; i++) { which.forEach((w, j) => { c["s" + w] = Math.max(from[j], ease.out(clamp((i - late[j]) / up, 0, 1))) }); yield 1 }
    for (let i = 0; i < stay; i++) { for (const w of which) c["s" + w] = i % 5 > 2 ? .84 : 1; yield 1 } for (let i = 1; i <= down + 6; i++) { which.forEach((w, j) => { c["s" + w] = 1 - ease.both(clamp((i - late[j] * 1.5) / down, 0, 1)) }); yield 1 }
  }
  // Alive: the stone turns, a finger moves, a drop climbs. And now and then the light comes out of it, never after the same time, never for the same time
  *alive() {
    const {staff: f, stone: c} = this.s, turning = this.run((function* () { for (;;) { c.turn += .035; yield 5 } })(), "stone")
    for (;;) {
      const rest = this.between(96, 216); this.run((function* (me) { yield Math.floor(rest * .3); if (me.rand() < .6) { f.one = me.between(0, 3); for (const v of [.5, 1, .6, 0]) { f.close = v; yield 3 } f.one = -1 } else { for (let i = 0; i <= 30; i++) { f.drop = i / 30; yield 2 } f.drop = -1 } })(this), "stone")
      yield rest; const all = this.rand() < .28, which = all ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4].filter(() => this.rand() < .4); if (!which.length) which.push(this.between(0, 4)); yield* this.bleed(which, this.between(8, 13), this.between(6, 16), this.between(14, 24))
    }
  }
  hush(...who) { for (const w of who) { this.stop(w); this.busy[w] = true } }
  // --- the book is slammed shut, with one hand
  *slam() {
    const {s} = this, b = s.book, L = s.armL, R = s.armR; this.hush("mid", "left", "right", "armR"); b.turning = 0; Object.assign(R, arm(LIE)); R.tap = -1
    s.mid.down = 0; s.mid.look = 0; s.mid.lid = .4; yield 7        // he looks up. The right hand stays where it lies: it does nothing here
    b.y = 1; L.wrist = [49, -44]; yield 3                                             // down first
    b.y = 0; for (const [k, elbow, wrist, n] of [[.1, [53, -58], [47, -53], 2], [.2, [54, -60], [42, -62], 2], [.31, [54, -62], [34, -70], 3], [.35, [54, -63], [31, -72], 4]]) { b.k = k; L.elbow = elbow; L.wrist = wrist; yield n }
    b.k = .33; yield 2                                                               // a breath too long
    b.k = .56; b.x = -7; L.elbow = [48, -68]; L.wrist = [10, -76]; yield 1; b.k = .82; b.x = -14; L.elbow = [43, -64]; L.wrist = [12, -66]; L.what = "shut"; yield 1
    b.k = 0; b.x = 0; b.y = 2; b.shut = true; Object.assign(L, arm(FLAT)); L.wrist = [22, -54]; s.duck = 1; this.dust(); this.run(this.wince()); this.onSound?.("slam"); yield 2
    b.y = 1; L.wrist = [22, -55]; yield 2; b.y = 0; L.wrist = [22, -56]; yield 2; s.duck = .6; yield 3; s.duck = .3; yield 4; s.duck = 0
  }
  dust() { const r = this.rand; for (let i = 0; i < 46; i++) { const d = r() < .5 ? -1 : 1, top = r() < .3; this.puff(d * (top ? 25 : 14 + 12 * r()), top ? -62 : -31 - 2 * r(), {vx: d * (.8 + 2.6 * r()), vy: -.3 - (top ? .9 : 1.2) * r(), g: .03, slow: .88, life: 12 + Math.floor(18 * r()), m: M.bone, lift: -2 + 3 * r(), fade: .22}) } }
  *wince() {                                                // the outer two pull in their necks; the one in the middle doesn't move a hair
    const {left: l, right: r} = this.s; yield 1; Object.assign(l, {lid: 1, ear: .9, x: 3, y: -2, tip: -8, look: 0}); yield 1; Object.assign(r, {lid: 1, ear: .9, x: 1, y: 1, tip: 8, look: 0}); yield 9
    l.lid = 0; l.ear = .3; l.x = 4; l.y = -4; yield 3; r.lid = 0; r.ear = .3; r.x = 2; r.y = -1; yield 5; l.ear = 0; l.x = 5; l.tip = -4; yield 4; r.ear = 0; r.x = 3
  }
  // --- one of them wakes, lets go, falls, opens its wings and comes to his arm
  *call(b) {
    const {s} = this, R = s.armR; this.stop("bat" + b.i); this.stop("armR")
    this.run(this.reach()); this.run((function* () { b.sway = 0; b.nod = 1; yield 3; b.nod = -1; yield 3; b.nod = 0; b.wake = .5; yield 5; b.wake = 1; yield 7; b.wake = 0; yield 2; b.wake = 1 })()); yield 19
    yield* this.drop(b); const [x, y] = SIT, x0 = b.x, y0 = b.y, far = Math.abs(x0 - x), n = Math.round(15 + far / 11), side = x0 > x + 14 ? 1 : -1
    const go = way([[x0, y0], [lerp(x0, x, .3), y0 + 7], [lerp(x0, x, .72) + side * 4, Math.min(y0, y - 20) + 2], [x + side * 3, y - 22], [x, y - 13]]); b.phase = 1.6
    for (let i = 1; i <= n; i++) { const k = i / n, [a, c] = go(k), dx = a - b.x; b.phase += TURN / (k > .7 ? 5 : 7); b.x = a; b.y = c - 1.6 * Math.sin(b.phase) * (k > .8 ? 1 : 1); b.tilt = k > .72 ? 0 : clamp(dx * 4, -28, 28); b.grip = k > .7; b.look = Math.sign(x - a) * (k < .7 ? 1 : 0); yield 1 }
    yield* this.land(b)
  }
  *reach() { const R = this.s.armR; this.busy.armR = true; R.tap = -1; for (const [elbow, wrist, what, n] of [[[45, -73], [54, -65], "lie", 3], [[45, -70], [59, -69], "perch", 2], [[44, -66], [67, -73], "perch", 2], [[43, -64], [73, -74], "perch", 3], [[43, -64], [72, -72], "perch", 1]]) { R.elbow = elbow; R.wrist = wrist; R.what = what; yield n } }
  // Lets go: falls the length of its body, head first, then the wings
  *drop(b) {
    const r = b.r, on = r.on, h = r.deep || 4; b.loose = true; b.wake = 1; if (on) this.run(this.springs(on)); for (const d of [1, 3, 7, 12]) { b.drop = d; yield 1 }
    Object.assign(b, {mode: "fly", loose: false, drop: 0, x: r.x, y: r.y + h + 12 + 18 - GY, fold: 1, phase: 1.6, down: true, tilt: 0, look: 0, back: false}); yield 1; b.y += 7; yield 1
    b.y += 7; b.down = false; b.tilt = r.x > 40 ? -98 : 98; b.fold = .75; yield 1; b.y += 5; b.tilt *= .5; b.fold = .25; yield 1; b.y += 3; b.tilt *= .4; b.fold = 0; b.phase = 1.2; yield 2
  }
  *springs(on) { const s = this.s; s.spring += on.toUpperCase(); yield 3; s.spring = s.spring.replace(on.toUpperCase(), ""); yield 2 }
  *land(b) {                                                // feet first, wings wide. The arm gives, comes up again, lies still. Only then it folds its wings
    const R = this.s.armR, arm0 = {e: [43, -64], w: [72, -72]}, down = d => { R.elbow = [arm0.e[0], arm0.e[1] + d * .5]; R.wrist = [arm0.w[0], arm0.w[1] + d]; b.y = SIT[1] - 11 + d }
    Object.assign(b, {x: SIT[0], tilt: 0, fold: 0, look: 0, grip: true}); b.phase = 1.2; down(0); this.onSound?.("claws"); yield 1; b.phase = 2.2; down(2); yield 1; b.phase = 1.7; down(3); yield 2; b.phase = 1.2; down(1); yield 2; b.phase = 1.6; down(-1); yield 2; down(0); yield 3
    b.fold = .5; yield 2; Object.assign(b, {mode: "sit", y: SIT[1], hunch: .7, look: 0, ear: 0, fold: 0, grip: false}); yield 3; b.hunch = .33; yield 3; b.hunch = 0; yield 6; b.blink = 1; yield 3; b.blink = 0
  }
  // --- the right head tells it something. The middle one goes on looking at you, the left one steals a glance
  *whisper(b) {
    const {right: r, left: l, mid: m} = this.s, say = [[.4, 3], [.2, 2], [.6, 4], [.2, 2], [0, 5], [.4, 3], [0, 2], [.4, 2], [.6, 3], [.2, 3], [0, 9], [.2, 3], [.4, 4], [0, 4]]
    r.lid = 0; r.look = 1; r.tip = 10; r.x = 4; r.y = 0; yield 5; b.look = -1; yield 2; b.ear = -1; yield 5; this.run((function* () { yield 14; l.look = -2; l.lid = 0; m.look = .5; yield 32; l.look = 0; l.lid = .5; m.look = 0 })())
    for (const [j, n] of say) { r.jaw = j; r.tip = j > .5 ? 8 : 10; if (j === 0 && n > 7) b.nod = 1; else b.nod = 0; yield n } b.nod = 1; yield 3; b.nod = 0; yield 4; r.tip = 8; r.x = 3; r.y = -1; r.look = 0; b.ear = 0; b.look = 0; yield 3
  }
}
