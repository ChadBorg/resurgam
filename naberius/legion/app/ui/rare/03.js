// The lower screen does what the upper one does. It isn't the same list: it's his. The upper one only tells how it stands (wants: "list"): which kind a row is, how long its name, and which one is chosen; never a name.
import {MAT as M, Sheet, grain, soft} from "../paint.js"
import {CX, GY, LIE, draw, rest} from "../scene.js"
import {wax as candle} from "../candles.js"
import {burning} from "../flames.js"
import {flyer} from "../bat.js"
import {ease, lerp} from "../play.js"
import {HIM} from "./glass.js"
import {Life, set} from "../room-life.js"
import * as E from "../errand.js"
import {upright, lay, off} from "./him.js"
import * as D from "./03-a.js"
const W = 248, H = 216, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), R = Math.round, home = i => D.ROW * i - 2, q = (v, n) => Math.round(v * n) / n
// When what happens. From hangs to snaps it's the upper one that says what is done here, and he, if it says nothing
export const TIMES = {looks: 10, comes: 26, hangs: 112, bat: 120, snaps: 424, caught: 470, hides: 566, board: 640, near: 690, full: 744, blinks: 772, alive: 806, end: 868}
const T = TIMES, LATE = 7          // so many moments he is behind
const KINDS = ["folder", "folder", "video", "picture", "video", "text", "text", "other"], LENS = [28, 43, 134, 81, 110, 79, 91, 49]
export const SOME = {rows: KINDS.map((k, i) => ({k, l: LENS[i]})), i: 3}
const UP = {elbow: [55, -84], wrist: [60, -108], up: 1}          // his arms, as they hold it
const RAIL = ["", "", "", "", "lens", "box", "text", "box", "wheel"]          // what stands at the side above
const which = o => (o.rail == null ? o.i : o.rail - 1)          // the row that's chosen; the uppermost board is -1
const same = (a, b) => (!a && !b) || !!a && !!b && a.k === b.k && a.l === b.l
const scrawl = (len, k, tall = 4.4) => [`own3t${len},${k},${tall}`, () => D.scrawl(len, k, tall)]
// Arms move in steps of two moments
const slow = function* (a, goal, n) { const from = {elbow: a.elbow, wrist: a.wrist}; for (let i = 1; i <= n; i++) { const k = ease.both(i / n); for (const p in goal) a[p] = goal[p].map((v, j) => R(lerp(from[p][j], v, k))); yield 2 } }
export class Below {
  wants = "list"
  constructor(cave, {seed}) {
    this.c = cave; this.seed = seed; this.n = 0; this.told = []; this.moves = 0; this.now = SOME; this.let = 245; this.sway = 0; this.sel = null; this.bat = null; this.man = null; this.claw = []; this.eyes = null; this.big = {x: 0, y: -84, v: 0}; this.drips = []
    this.B = Array.from({length: 10}, (_, i) => { const y = home(i) - 245; return {i, x: 0, vx: 0, y, tilt: 0, out: 0, turn: 0, has: null, a: {y, v: 0, slip: 0}, b: {y, v: 0, slip: 0}} })
  }
  get l() { return this.c.life }
  // ---- what the upper one says. He sees it a moment later
  hears(list) { if (list?.rows) this.told.push([this.n + LATE, {rows: Array.from({length: 8}, (_, i) => list.rows[i] || null), i: clamp(list.i | 0, 0, 7), rail: list.rail == null ? null : clamp(list.rail | 0, 0, 8)}]) }
  // Everything it will take is drawn beforehand: it's all played through once where nobody sees it, and what is asked for is written down. Only what the upper one does can't be known
  *makes() {
    yield* this.copies(); const st = this.c.stage, asked = new Map(), none = {w: 1, h: 1, ox: 0, oy: 0, u: 0, v: 0}, quiet = {part: (k, make) => { if (!asked.has(k)) asked.set(k, make); return none }, sprite() {}, push() {}, dot() {}}, life = new Life(this.seed, {born: true}); life.acts = []
    const me = new Below({stage: quiet, life, ear: {}}, {seed: this.seed}); me.make = this.make; me.sits = () => { const s = rest(0); return {left: s.left, mid: s.mid, right: s.right} }; const a = life.run(me.play()); for (let n = 1; !a.over && n < 1200; n++) { life.step(); me.step(n); me.front(quiet, {lamps: []}); if (n % 6 === 0) yield }
    for (let len = 12; len <= 90; len += 6) for (let k = 0; k < 5; k++) asked.set(...scrawl(len, 40 + k)); for (let i = 0; i < 12; i++) asked.set(...scrawl(16 + i % 3 * 4, 50 + i % 4, 3.4)); for (const k in D.SIGNS) asked.set("own3s" + k, () => D.sign(k)); for (const [k, make] of asked) { st.part(k, make); yield }
  }
  // How he sits when nothing is going on, and the picture of it he has painted
  sits() { const o = rest(0), s = this.l.state; return {...s, left: {...o.left}, mid: {...o.mid, look: -1}, right: {...o.right}, armR: {...LIE}} }
  look(s) { const st = this.c.stage, g = st.g; let light = null; const fin = st.finish; st.finish = f => { light = {...f, lamps: f.lamps.map(l => ({...l}))}; fin.call(st, f) }; try { this.wall(st, () => draw(st, s)) } finally { off(st, "finish", fin) } const out = new Uint8Array(W * H * 3); if (g.readPixels) { const a = new Uint8Array(W * H * 4); g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, a); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let j = 0; j < 3; j++) out[(y * W + x) * 3 + j] = a[((H - 1 - y) * W + x) * 4 + j] } else out.set(st.out); return [out, light] }
  *copies() {
    let s = this.sits(); const [open, light] = this.look(s); let shut = open; yield; for (const h of ["left", "mid", "right"]) { s = {...s, [h]: {...s[h], lid: 1}}; [shut] = this.look(s); this.c.paint?.(); yield }
    const k = yield* D.steps(light, W, H), a = yield* D.strokes(open, W, H), box = [50, 30, 200, 110], b = yield* D.strokes(shut, W, H, ...box), last = yield* D.last(a, k, W, H), lids = D.shut(a, b, k, W, H, box); this.make = {last: () => last, shut: () => lids}; yield; for (const n in this.make) { this.c.stage.part("own3" + n, this.make[n]); yield }
  }
  // ---- pieces that lie on something that hangs crooked, turns over or falls. A piece is cut where it has to go one point up or down, so that it stays drawn in points
  laid(st, p, b, dx = 0, dy = 0, lift = 0) {
    const a = b.tilt || 0, c = Math.cos(a), s = Math.sin(a), k = b.flat ?? 1, X = R(b.x), Y = R(b.y), up = (dy - p.oy - 10) * k, top = up + 10, high = Math.max(1, R(p.h * k)); if (k < .06) return
    let from = 0; const at = u => R((dx - p.ox + u + .5 - 124) * s); for (let u = 1; u <= p.w; u++) if (u === p.w || at(u) !== at(from)) { const x0 = X + 124 + R((dx - p.ox + from - 124) * c), x1 = X + 124 + R((dx - p.ox + u - 124) * c), y = Y + R(top) + at(from); if (x1 > x0) st.push(x0, y, x1, y + high, p.u + from, p.v, p.u + u, p.v + p.h, [-1, 1, 1, lift]); from = u }
  }
  row(st, b) {
    const {i} = b, back = b.turn > .5 && b.turn < 1.5 && b.bare, flat = b.free ? b.flat ?? 1 : Math.abs(Math.cos(Math.PI * b.turn)), o = {...b, flat, y: b.y + 1.4 * b.out}, lift = 1.3 * b.out - 1.6 * (1 - flat), put = (k, make, x, y, more = 0) => this.laid(st, st.part(k, make), o, x, y, lift + more)
    if (back) return put("own3r" + i, () => D.rear(i), 0, 0); put("own3b" + i, () => D.board(i), 0, 0); if (flat < .2) return
    // the same things in the same places as above, as far as the narrower screen has room for them
    if (i === 0) { put("own3w0", () => D.wax(0), 17, 10); this.word(put, 30, 27, 3, -.6); this.word(put, 67, 60, 1, .8, 6); this.word(put, 202, 26, 5, -1.6); return }
    if (i === 9) { for (let k = 0; k < 5; k++) put("own3k" + k, () => D.key(k), 66 + 38 * k + (k > 3 ? 6 : 0), 9); for (let k = 0; k < 5; k++) this.word(put, 75 + 38 * k + (k > 3 ? 12 : k === 3 ? 4 : 0), 15 + k % 2 * 3, 20 + k, -1.4, 3); return }
    if (i < 3) { put("own3w" + i, () => D.wax(i), 17, 10); this.word(put, 30, 25, 6 + i, -1.4) } else if (i > 3) { put("own3s" + RAIL[i], () => D.sign(RAIL[i]), 17, 10, -1.4); this.word(put, 28, [0, 0, 0, 0, 22, 18, 32, 20, 24][i], 9 + i, -1.6) }
    const h = b.has; if (!h) return; put("own3s" + (D.SIGNS[h.k] ? h.k : "other"), () => D.sign(h.k), 78, 10, b.out ? .4 : -.8); this.word(put, 90, Math.max(12, R(h.l * .62 / 6) * 6), 40 + (h.l * 11 >> 3) % 5, b.out ? 1 : -.7); this.word(put, 212, 16 + (h.l % 3) * 4, 50 + h.l % 4, -1.8, 3.4)
  }
  word(put, x, len, k, lift, tall) { put(...scrawl(len, k, tall), x, 14, lift) }
  // ---- everything in its order: the cave as ever, behind it all; he on his feet; the boards; what holds them, and the bat with the candle
  paint() {
    const st = this.c.stage, me = this, put = st.sprite, fin = st.finish, part = st.part, own = Object.hasOwn(st, "part"); st.part = function (k, make) { const p = part.call(this, k, make); p.key = k; return p }; st.sprite = function (p, x, y, o) { if (me.man && HIM.test(p.key) && !p.key.startsWith("own")) return; put.call(this, p, x, y, o) }
    st.finish = f => { st.sprite = put; me.front(st, f); st.sprite = put; fin.call(st, f) }; try { if (this.away) this.wall(st, () => draw(st, this.l.state)); else draw(st, this.l.state) } finally { off(st, "sprite", put); off(st, "finish", fin); if (own) st.part = part; else delete st.part }
  }
  front(st, f) {
    const n = this.n; if (this.man) { lay(st, this.man, CX, GY); if (this.loose) this.caught(st) }
    const list = this.B.filter(b => !b.gone); if (list.length && this.B[9].y > -24) {
      if (!this.loose) for (const x of [24, 222]) for (const b of list) { const h = 24, y = R(b.y) - 4 + R((x - 124) * Math.sin(b.tilt)); if (b.i && !b.slipped) st.sprite(st.part("own3rope", () => D.rope(h)), x + R(b.x), y) }
      for (const b of this.loose ? list.slice().reverse() : list) { if (this.eyes && b.i === this.eyes.i) this.looks(st, b); this.row(st, b) }
      for (const c of this.claw) if (c.k > 0) { const b = this.B[c.i], o = {bent: q(c.k, 4), n: c.n}; st.sprite(st.part(`own3c${o.bent},${o.n}`, () => D.claws(o)), R(b.x) + c.x, R(b.y) + 1 + R((c.x - 124) * Math.sin(b.tilt)), {flip: c.x > 124}) }
      this.runs(st); this.biter(st); if (this.big.y > -70) this.hangs(st)
    }
    if (this.bat) this.carries(st, f); if (this.last) this.shows(st)
  }
  // What he has in his hand still, and on his nose
  caught(st) { if (this.brush) st.sprite(st.part("own3brush", D.brush), CX + this.brush[0], GY + this.brush[1]); st.sprite(st.part("own3blot", D.blot), CX + 1, GY - 24 - 98); if (this.bead) st.dot(CX + this.bead[0], GY + this.bead[1], M.cwax, 2, 2, 3) }
  // The last board. z: how large; at 1 the painted cave lies exactly over the real one. gone: how far it has come alive already, from his eyes outwards
  shows(st) {
    const {x, y, z, gone, shut} = this.last, p = st.part("own3last", this.make.last), all = p => st.push(R(x + (-p.ox - CX) * z), R(y + (-p.oy - H / 2) * z), R(x + (-p.ox - CX + p.w) * z), R(y + (-p.oy - H / 2 + p.h) * z), p.u, p.v, p.u + p.w, p.v + p.h, [-1, 1, 1, 0]); if (!gone) all(p)
    else for (let b = 0; b < H; b += 4) for (let a = 0; a < W; a += 8) { const d = Math.hypot((a + 4 - CX) * .8, b - 78) + 46 * (soft(a * .05 + 3, b * .07) - .5) + 18 * grain(a, b); if (d > gone) st.push(a, b, a + 8, b + 4, p.u + p.ox + a, p.v + p.oy + b, p.u + p.ox + a + 8, p.v + p.oy + b + 4, [-1, 1, 1, 0]) }
    if (shut) all(st.part("own3shut", this.make.shut))
    if (this.fingers) { const w = [this.fingers.l, this.fingers.r], h = st.part("own3holds", () => D.holds()), l = R(x + (-D.EDGE - CX) * z), r = R(x + (W + D.EDGE - CX) * z), m = y + this.fingers.y; if (w[0]) st.sprite(h, l - R(9 * (1 - w[0])), R(m)); if (w[1]) st.sprite(h, r + R(9 * (1 - w[1])), R(m + 5), {flip: true}) }
  }
  // Paint runs down over all of them, and stays on each when they fall
  runs(st) { for (const [j, d] of this.drips.entries()) for (const b of this.B) { if (!b.i) continue; const h = R(clamp(d.h - (b.i - 1) * 22, 0, 22) / 2) * 2; if (h < 2) continue; const on = h > 21, k = j % 2; this.laid(st, st.part(`own3d${h},${k},${on}`, () => D.runs(h, k, on)), {...b, flat: b.flat ?? 1}, d.x, -1, .4) } }
  // One of them holds on to the edge of a board by its teeth, and hasn't thought about how to go on
  biter(st) { const b = this.bites_; if (!b) return; const o = {phase: b.fold >= 1 ? 0 : q(b.phase / 6.2832 % 1, 8) % 1 * 6.2832, fold: q(b.fold, 2), mouth: b.mouth, blink: b.blink ? 1 : 0, look: b.look || 0, wide: b.wide ? 1 : 0, big: .8, tilt: q(b.tilt / 7, 1) * 7}; st.sprite(st.part("own3f" + JSON.stringify(o), () => flyer(o)), R(b.x), R(b.y)) }
  // Two eyes in the dark between two boards
  looks(st, b) { const y = R(b.y) - 1; for (const d of [-5, 5]) { const x = this.eyes.x + d; st.dot(x - 2, y, M.eye, 1, 4, 1) } }
  // The large picture of him at the side, on its string, as above
  hangs(st) { const b = this.big; st.sprite(st.part("own3p", D.painting), 212 + R(b.x || 0), R(b.y) + 30, {lift: .4}); for (const d of [-1, 1]) for (let k = 0; k < 16; k++) { const u = b.slack || 0; st.dot(212 + R((b.x || 0) * (b.free ? 1 : 1 - k / 16)) + d * k + R(u * 3 * Math.sin(k * .5)), R(b.y) + R(lerp(-10 + k * .9, 5 + 1.4 * Math.sin(k * .7 + d), u)), M.rim, 1, 1, 1) } }
  carries(st, f) {
    const b = this.bat, x = R(b.x), y = R(b.y), o = {phase: q(b.phase / 6.2832 % 1, 8) % 1 * 6.2832, look: b.look || 0, mouth: b.mouth > .5 ? .7 : 0, wide: b.wide ? 1 : 0, grip: 1, big: .72, tilt: clamp(R((b.tilt || 0) / 7), -1, 1) * 7}; st.sprite(st.part("own3f" + JSON.stringify(o), () => flyer(o)), x - 8, y + 1)
    st.sprite(st.part("own3wax", () => candle(13, 6, 5)), x + 2, y + 9); const k = Math.floor(this.n / 2) % 6, a = {size: 2, high: 8 + [0, 1, 0, -1, 1, 0][k], tip: clamp(R(-(b.vx || 0) * .8 + Math.sin(this.n * .5) * .7), -3, 3), lick: [2, 3, 4, -2, -3, 5][k]}; st.sprite(st.part("own3fl" + Object.values(a), () => burning(a)), x + 2, y - 5); f.lamps = [{x: x + 2, y: y - 8, z: 21, r: 34, k: 2.1 * (.95 + .05 * Math.sin(this.n * .9)), own: 0}, ...f.lamps].slice(0, 24)
  }
  // A finger on the wood: it gives, and swings
  touched(e) { const c = this.c.c, r = c?.getBoundingClientRect?.(); if (!r?.width || !e || this.away) return; const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H, b = this.B.find(b => y > b.y - 1 && y < b.y + 21); if (!b || b.free) return; b[x < CX ? "a" : "b"].v += 3.4; b.vx += x < CX ? .5 : -.5; this.says("tap", .5) }
  // ---- the clock. The first thing the upper one says is only how the list stands; after that somebody's at it
  step(n) { this.n = n; while (this.told.length && this.told[0][0] <= n) { if (this.now !== SOME) this.thumbs = true; this.now = this.told.shift()[1]; this.fresh = n; this.moves++ } this.hung(); this.turns(); this.swings(); this.flaps() }
  // The boards hang on two ropes, one under the other. Each end is by itself: it falls, and its rope holds it when it's taut. So they come down as such a thing does, the lowest last to be still, and hang crooked when a rope has slipped
  hung() {
    const B = this.B, g = .55, k = 2.2, N = 10, d = 1 / N, top = home(0) - this.let; if (this.away) return
    for (let j = 0; j < N; j++) {
      for (const side of ["a", "b"]) {
        let up = top - 22, v0 = 0; const F = []; for (const [i, b] of B.entries()) { const e = b[side], len = 22 + e.slip - (10 - i) * g / k, over = e.y - up - len; F.push(e.cut ? 0 : Math.max(0, k * over + (over > 0 ? .3 * (e.v - v0) : 0))); up = e.y; v0 = e.v }
        for (const [i, b] of B.entries()) { const e = b[side]; if (e.lies) continue; e.v += (g - F[i] + (F[i + 1] || 0)) * d; e.v *= .9985; e.y += e.v * d }
      }
      for (const [i, b] of B.entries()) { if (b.free) continue; const T = (10 - i) * g / 22 * .5, U = (9 - i) * g / 22 * .5, l = i ? B[i - 1].x : this.sway || 0, m = i < 9 ? B[i + 1].x : b.x; b.vx += (T * (l - b.x) - U * (b.x - m)) * d; b.vx *= .996; b.x += b.vx * d }
    }
    for (const b of B) { if (b.free) { b.x += b.vx; this.lands(b) } b.y = (b.a.y + b.b.y) / 2; b.tilt = Math.asin(clamp((b.b.y - b.a.y) / 198, -.6, .6)); b.out += ((this.sel === b.i - 1 && !b.free ? 1 : 0) - b.out) * .4 }
  }
  // Down they come, all at once, and arrive one after the other: the lowest at once, the uppermost has the longest way. There they fall over, onto their faces or their backs
  lands(b) {
    for (const [e, d] of [[b.a, -1], [b.b, 1]]) { const to = b.to + d * b.lean * .5; if (!e.lies && e.y >= to) { e.y = to; if (e.v > 2.2) { e.v *= -.26; if (!b.hit) { b.hit = this.n; this.says("tap", clamp(.35 + e.v * -.2, .3, .8)); if (b.i % 3 === 0) this.l.onFeel?.("tap") } } else { e.v = 0; e.lies = true } } }
    if (b.hit) { b.vx *= .7; b.fell = clamp((this.n - b.hit) / 7); const k = ease.in(b.fell); b.flat = lerp(1, .42, k); if (b.bare) b.turn = k > .5 ? 1 : 0 }
  }
  // Another thing is written there now: he turns the board round, for on its back he has painted something, too
  turns() {
    for (const b of this.B) { if (!b.i || b.i > 8 || b.free) continue; const want = this.now.rows[b.i - 1]; if (!b.turning) { if (same(want, b.has)) continue; b.turning = 1; b.next = want; b.t = -R(1.3 * (b.i % 4) + 2 * grain(b.i, this.n)) } b.t++; if (b.t < 0) continue; b.turn = clamp(b.t / 8); if (b.t === 4) { b.has = b.next; this.says("paper", .16) } if (b.t >= 8) { b.turn = 0; b.turning = 0 } }
  }
  swings() { const b = this.big, r = this.now.rows[this.sel ?? -1], on = this.sel != null && this.now.rail == null && r?.k === "picture" && !this.loose, to = on ? 27 : -84; if (b.free) { b.slack = Math.min(1, (b.slack || 0) + (b.lies ? .2 : .03)); if (b.lies) return; b.v += .5; b.y += b.v; b.x += b.vx || 0; if (b.y >= b.floor) { b.y = b.floor; if (b.v > 2) { b.v *= -.24; this.says("tap", .5) } else { b.lies = true } } return } b.v += (to - b.y) * .11; b.v *= .68; b.y += b.v; b.vx = (b.vx || 0) - (b.x || 0) * .09 + (Math.abs(b.v) > 5 ? .5 : 0); b.vx *= .93; b.x = (b.x || 0) + b.vx }
  flaps() {
    const b = this.bat; if (!b) return; const w = this.goal || {x: this.now.rail == null ? 63 : 50, y: this.B[(this.sel ?? 3) + 1].y + 7, k: .1}, fast = Math.hypot(b.vx, b.vy); b.vx += (w.x - b.x) * (w.k || .1); b.vy += (w.y - b.y) * (w.k || .1); b.vx *= .66; b.vy *= .66; b.x += b.vx; b.y += b.vy; b.phase += .55 + Math.min(.7, fast * .12 + (b.vy < -1 ? .2 : 0)); if (!this.goal) b.y += .35 * Math.sin(b.phase - 1); b.tilt = clamp(b.vx * 2, -14, 14); b.tired = Math.max(0, (b.tired || 0) - .008) + fast * .0016; b.mouth = clamp((b.tired - .25) * 3); b.look = fast > 1.4 ? 0 : b.glance || 0
  }
  says(name, v) { this.c.ear?.says?.(name, v) }
  // The claws let go of one board and come over the edge of another
  *grips(i) { for (const c of this.claw) c.goes = true; const old = this.claw; for (const k of [.5, .25, 0]) { for (const c of old) c.k = k; yield 1 } this.sel = i; this.claw = [40, 197].map((x, j) => ({i: i + 1, x: x + R(3 * grain(i, j + 5)), k: 0, n: 4})); yield 3; this.says("claws", .22); for (const k of [.25, .75, 1]) { for (const c of this.claw) c.k = k; yield 1 } }
  // One end of a rope gives. All below hang crooked from then on
  slips(i, side, by) { this.B[i][side].slip += by; this.says("crack", .3); if (this.bat) { this.bat.vy -= 2; this.bat.wide = 1; this.l.later(14, () => { if (this.bat) this.bat.wide = 0 }) } }
  *play() {
    const l = this.l, s = l.s, me = this; for (const b of this.B) if (b.i && b.i < 9) b.has = this.now.rows[b.i - 1]
    // He reads up there. All three do, for once
    l.stop("mid"); l.stop("right"); Object.assign(s.mid, {read: 0, look: 0}); yield T.looks; yield* l.to(s.mid, {down: -.67, lid: .2}, 7); Object.assign(s.right, {look: 1, lid: 0}); yield* l.to(s.right, {tip: -12}, 6)
    // Down it comes, hand over hand
    for (const [far, n, still] of [[44, 9, 7], [50, 9, 6], [46, 9, 6], [52, 9, 5], [44, 9, 1]]) { const from = this.let, r = l.rand() - .5; l.run(l.to(this, {sway: 3 * r}, n)); for (let k = 1; k <= n; k++) { this.let = from - far * ease.both(k / n); yield 1 } this.says("tap", .35); yield still } this.let = 0; this.sway = 0; yield 8
    // And he's gone from his chair
    this.man = upright(0, {armL: {...UP, what: "take"}, armR: {...UP, what: "staff"}, mid: {down: .67, read: 0, lid: 0, look: 0, tip: 0}}); this.says("cloth", .5); this.sway = 2; yield 4; this.sway = -1; yield 5; this.sway = 0; yield 6
    this.bat = {x: -20, y: 60, vx: 3, vy: 0, phase: 0}; this.sel = null; yield 6; yield* this.grips(which(this.now))
    yield* this.follows(); yield* this.falls(); yield* this.hides(); for (const w of ["mid", "left", "right", "armR"]) l.stop(w); l.run(E.resumes(l)); yield 10
  }
  // What is done above is done here. If nothing is, he does it himself, waits, and doesn't understand why nobody goes along
  *follows() {
    const l = this.l; let own = 0, wait = 0, i = 0; const from = this.n, MESS = [[236 - T.hangs, 5, () => this.slips(6, "a", 13)], [286 - T.hangs, 9, () => l.run(this.bites())], [322 - T.hangs, 12, () => { this.slips(3, "b", 11); l.run(this.pours()) }], [362 - T.hangs, 15, () => this.slips(5, "a", 17)], [394 - T.hangs, 17, () => this.slips(7, "b", 9)]]; this.moves = 0; this.fresh = this.n; let act = null
    for (;;) {
      const t = this.n - from + (this.thumbs ? 0 : 30); if (i < MESS.length && (t >= MESS[i][0] || this.moves >= MESS[i][1] && t > 60 + 24 * i)) MESS[i++][2](); if (t >= T.snaps - T.hangs || i === MESS.length && this.moves >= 20 && t > 190) return
      if (which(this.now) !== this.sel && (!act || act.over)) act = this.act = l.run(this.grips(which(this.now)))
      const quiet = this.n - this.fresh; if (quiet > (this.thumbs ? [58, 40, 30, 22, 16, 13, 11, 10] : [58, 40, 24, 18, 14, 12, 11, 10])[Math.min(own, 7)]) { const n = this.now.rows.filter(Boolean).length, to = own < 6 ? (this.now.i + 1) % n : R(l.rand() * (n - 1)); this.now = {...this.now, i: to, rail: null}; this.fresh = this.n; own++; this.moves++; wait = 14 } if (wait && !--wait) l.run(this.peeks())
      yield 1
    }
  }
  // Between two boards somebody looks up: well?
  *peeks() { if (this.eyes) return; this.eyes = {i: this.sel ?? 3, x: 128 + R(20 * this.l.rand())}; yield 16; this.eyes = null }
  *bites() {
    const b = this.bites_ = {x: 262, y: 92, phase: 0, fold: 0, mouth: .3, tilt: -7}, B = this.B[4], at = () => B.y + R((166 - 124) * Math.sin(B.tilt)) + D.BOARD + 3; this.says("wings", .3); for (let k = 1; k <= 14; k++) { b.x = lerp(262, 166, ease.out(k / 14)); b.y = lerp(96, at(), ease.both(k / 14)); b.phase += .9; yield 1 } b.mouth = 1; yield 2; b.mouth = .34; this.says("tap", .3); B.b.v += 2; B.vx += .5; let w = .4
    for (let n = 0; !this.loose; n++) { b.fold = n % 40 < 12 ? .6 : Math.min(1, b.fold + .25); b.tilt = 14 * Math.sin(n * .33) * Math.max(.25, Math.exp(-n / 26)); b.x = 166 + R(B.x) + b.tilt * .18; b.y = at(); b.phase += w; w = n % 40 < 12 ? 1.1 : 0; b.blink = n % 37 > 34; b.look = n > 30 && n % 50 > 30 ? -1 : 0; yield 1 }
    b.mouth = .7; b.wide = 1; b.fold = 0; b.tilt = 7; let vx = 1, vy = 3; for (let n = 0; n < 40 && b.y > -30; n++) { vx += .16; vy -= .34; b.x += vx; b.y += vy; b.phase += 1; if (n === 5) b.mouth = 0; yield 1 } this.bites_ = null
  }
  *pours() { this.drips = [[134, 128, .9], [141, 60, 1.4], [128, 82, 2]].map(([x, to, late]) => ({x, h: 0, to, late: late * 9, v: 0})); for (let n = 0; n < 150; n++) { for (const d of this.drips) { if (n < d.late) continue; d.v = Math.min(1.7, d.v + .06) * (d.h > d.to * .7 ? .97 : 1); d.h = Math.min(d.to, d.h + d.v) } yield 1 } }
  *falls() {
    const l = this.l; if (this.act) l.stopIt(this.act); this.claw = []; this.eyes = null; this.sel = null; this.says("crack", .9); l.onFeel?.("tear"); for (const b of this.B) b.a.cut = true; if (this.bat) this.goal = {x: this.bat.x, y: this.bat.y, k: .1}; yield 3
    this.loose = true; const heap = [-4, 9, -13, 5, 15, -8, 2, -17, 11, -3], lean = [2, -9, 7, -4, 10, -7, 3, 9, -11, 6]; for (const b of this.B) { b.b.cut = true; b.free = true; b.vx = heap[b.i] / 22; b.to = 193 - 4.2 * (9 - b.i) + .5 * Math.abs(lean[b.i]); b.lean = lean[b.i]; b.bare = b.i % 3 === 1 } Object.assign(this.big, {free: true, floor: 122, vx: -.5, v: 0})
    // Behind it he stands, his hands where they were holding it. He has been painting until just now
    this.man = upright(0, {armL: {...UP, what: "take"}, armR: {...UP, what: "staff"}, left: {tip: -6, lid: 0, x: 3, y: -2}, right: {tip: 4, lid: 0, x: 3, y: -2}, mid: {down: 0, read: 0, lid: 0, look: 0, tip: 0}}); this.brush = [66, -138]; yield 30
    // Nobody moves. Then the one looks, then the other, and then the third opens an eye. A drop falls
    const m = this.man; this.goal = {x: 52, y: 92, k: .03}; yield 14; m.left.lid = .5; yield 8; m.mid.lid = 0; m.right.look = 0; yield 6; m.left.lid = 0; m.left.tip = -10; yield 12; const [x, y] = this.brush; this.bead = [x + 3, y - 24]; let v = 0; while (this.bead[1] < -14) { v += .5; this.bead[1] += v; yield 1 } this.bead = null; this.says("drop", .8); yield 12
    m.mid.lid = 1; yield 3; m.mid.lid = 0; yield 14; this.goal = {x: 20, y: -40, k: .02}
  }
  // Slowly, and without taking his eyes off you, he puts one last board in front of himself
  *hides() {
    const l = this.l, m = this.man, me = this, right = m.armR, left = m.armL; l.run((function* () { yield* slow(right, {elbow: [52, -58], wrist: [70, -76]}, 7); me.brush = null })()); l.run((function* () { for (let k = 1; k <= 14; k++) { if (me.brush) me.brush = [lerp(66, 78, k / 14), lerp(-138, -104, ease.both(k / 14))]; yield 1 } })())
    yield* slow(left, {elbow: [58, -62], wrist: [84, -70]}, 8); yield 8
    this.last = {x: -116, y: 156, z: .74}; this.fingers = {y: -16, l: 0, r: 1}; for (const [x, n, still] of [[-40, 10, 5], [44, 11, 5], [CX, 13, 7]]) { const from = this.last.x; this.says("cloth", .3); for (let k = 1; k <= n; k++) { this.last.x = lerp(from, x, ease.both(k / n)); this.last.y = 156 - 2 * Math.sin(k / n * 3.14); yield 1 } this.says("tap", .3); yield still }
    // His eyes over the edge, and now the other hand takes hold as well
    for (const k of [.3, .7, 1]) { this.fingers.l = k; yield 2 } this.says("claws", .25); yield 14; m.right.lid = .5; yield 2; m.right.lid = 0; yield 12; const from = this.last.y; for (let k = 1; k <= 20; k++) { this.last.y = lerp(from, 106, ease.both(k / 20)); yield 1 } this.bat = null; this.goal = null; yield 18
    // A little nearer. And a little nearer
    for (const [z, y, n, still] of [[.83, 107, 7, 9], [.91, 107.6, 7, 9], [1, 108, 8, 1]]) { const a = {...this.last}; for (let k = 1; k <= n; k++) { const e = ease.both(k / n); this.last.z = lerp(a.z, z, e); this.last.y = lerp(a.y, y, e) - (k < n ? Math.sin(e * 3.14) * 1.4 : 0); yield 1 } this.says("tap", .5); l.onFeel?.("tap"); yield still }
    // Now there's nothing but a picture. One could think it's all right again
    this.man = null; this.B.forEach(b => { b.gone = true }); this.big.y = -90; this.drips = []; this.away = true; const o = this.sits(), s = l.s; Object.assign(s.left, o.left); Object.assign(s.mid, o.mid); Object.assign(s.right, o.right); set(s.armR, LIE.elbow, LIE.wrist, "lie")
    for (let k = 3; k >= 0; k--) { this.fingers.l = this.fingers.r = k / 3; yield 2 } this.fingers = null; yield 34; this.last.shut = true; yield 5; this.last.shut = false; yield 24; this.last.shut = true; yield 5; this.last.shut = false; yield 8
    for (let g = 0; g < 230; g += 5.5) { this.last.gone = g + .1; yield 1 } this.last = null
  }
  // It hangs behind everything else that moves in the room
  wall(st, draws) { const start = st.start, me = this; st.start = function () { start.call(this); me.laid(this, this.part("own3small", D.small), {x: 15 - 124, y: 74, tilt: .13, flat: 1}, 124, 10, -.6) }; try { draws() } finally { off(st, "start", start) } }
  // What stays: one of the pictures hangs at the wall beside his books, a little crooked
  leaves() {
    const me = this; return {paint(stage, s) { me.wall(stage, () => draw(stage, s)) }, drops() {}}
  }
}
export default {Below}
