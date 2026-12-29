// Everything that lives in the cave: he, his three heads, the book, the flock. Each movement is written down as poses.
// Sides: a head or an arm on the right of the picture is "right". Arms count outwards on both sides.
import {Play, ease, way, lerp, clamp} from "./play.js"
import {MAT as M, grain} from "./paint.js"
import {CX, GY, ROOST} from "./scene.js"
const HOLD = {elbow: [51, -58], wrist: [49, -45], what: "hold"}, LIE = {elbow: [45, -73], wrist: [54, -66], what: "lie"}, FLAT = {elbow: [40, -60], wrist: [22, -56], what: "shut"}, OUT = {elbow: [43, -64], wrist: [72, -72], what: "perch"}
const arm = a => ({elbow: [...a.elbow], wrist: [...a.wrist], what: a.what}), TURN = Math.PI * 2
export const SIT = [63, -76]                                    // where a bat sits on his arm, from the ground between his feet
export class Life extends Play {
  constructor(seed) {
    super(seed); this.busy = {}; this.bits = []
    this.s = {time: 0, breath: 1, left: {tip: -8, lid: .5, x: 5, y: -4}, mid: {down: 1, lid: .4, look: 0}, right: {tip: 8, x: 3, y: -1, lid: 0, look: 0}, armL: arm(HOLD), armR: arm(LIE), book: {n: 0, turning: 0}, bats: [], bits: this.bits, duck: 0, spring: ""}
    this.flock = ROOST.map((r, i) => ({i, r, mode: "hang", sway: 0, nod: 0, wake: 0}))
    this.run(this.breathing()); this.run(this.dozing(), "left"); this.run(this.reading(), "mid"); this.run(this.watching(), "right"); this.run(this.drumming(), "armR"); for (const b of this.flock) this.run(this.hanging(b), "bat" + b.i)
  }
  // What the picture needs to know about this moment
  get state() {
    const s = this.s; s.time = this.time; s.bats = this.flock.map(b => {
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
