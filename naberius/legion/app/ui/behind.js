// What stands behind the buttons while another device's screen is looked at: an old brick wall with a few talismans on it. Nearly always it's only a dark wall. Now and then a draught, a light in a joint, a paper that burns and grows back out of blood.
// And somebody is behind it. They strike where nothing hangs. The seals hold, blood runs into the cracks and closes them.
// It lives beside a stream, so it costs nothing while nothing happens: no clock runs, there's only one alarm for whatever comes next. Whatever moves says itself when it wants its next picture, and only the piece it has touched is painted.
import {grain, soft} from "./paint.js"
import {W, H, TONE, BRICKS, lays} from "./bricks.js"
import {CHARMS, NOTE, charm, palette} from "./charms.js"
import {blow, strike, pull} from "./blow.js"
import {BLOOD} from "./stone.js"
export const TOP = 30, FOOT = 30          // so many rows at the top and at the foot belong to the buttons: painted once and never again
const S = 1000, EIGHT = 125, TWELVE = 84, KINDS = 9, DARK = new Map(TONE.map((c, i) => [c, TONE[Math.max(0, i - 2)]])), darker = c => DARK.get(c) ?? c
export class Behind {
  constructor(root, seed = Date.now() % 1e6) {
    const c = this.canvas = document.createElement("canvas"); c.width = W; c.height = H; c.className = "behind"; c.style.cssText = "position:absolute;image-rendering:pixelated;pointer-events:none"; root.append(c); this.at = c.getContext("2d")
    Object.assign(this, {seed, n: 0, now: 0, acts: [], quiet: false, head: "box", bits: [], scars: [], poses: [], kept: new Map(), hit: null, shake: [0, 0], shook: [0, 0], touch: -1e9, big: "", bare: null, note: null, help: true})
    this.seen = () => { if (document.hidden) this.stands(); else this.goes() }; document.addEventListener("visibilitychange", this.seen)
  }
  any(a = 0, b = 1) { return a + (b - a) * grain(this.n++ % 9973, this.seed) }
  // Paints the wall as it hangs there with nothing going on. In bites, one yield after each
  *ready() {
    if (this.lay) return; const t = new Uint8Array(W * H); yield* lays(t, {top: TOP, foot: FOOT}); this.wall = t; this.image = new ImageData(W, H); this.pix = new Uint32Array(this.image.data.buffer); this.colours = palette(this.head); this.poses = CHARMS.map(() => ({})); yield
    for (let i = 0; i < CHARMS.length; i++) { this.drawn(i); yield } if (this.help) this.note = {q: charm(NOTE), part: 1, down: 0}; this.lay = true; this.marks(0, 0, W, H); this.paints()
  }
  // ---- painting: only what has been marked
  marks(x0, y0, x1, y1) { const d = this.dirty; this.dirty = d ? [Math.min(d[0], x0), Math.min(d[1], y0), Math.max(d[2], x1), Math.max(d[3], y1)] : [x0, y0, x1, y1] }
  // A talisman in its pose. Those of the draught come again and again, so they stay; the ones that burn or grow don't
  drawn(i) {
    const o = this.poses[i]; if (o.burn || o.grow !== undefined) return charm(CHARMS[i], o); const e = v => Math.round((v || 0) * 8), sway = o.sway | 0, key = [i, sway, e(o.lift), e(o.lit), o.bare ? 1 : 0, o.nail | 0].join(); let q = this.kept.get(key); if (q) return q
    q = charm(CHARMS[i], {sway, lift: e(o.lift) / 8, lit: e(o.lit) / 8, bare: o.bare, nail: o.nail | 0}); this.kept.set(key, q); if (this.kept.size > CHARMS.length * KINDS) this.kept.delete(this.kept.keys().next().value); return q
  }
  hangs(i, pose) { this.poses[i] = pose; const p = CHARMS[i], r = Math.ceil(p.w / 2) + 14; this.marks(p.x - r, p.y - (pose.burn || pose.bare ? 18 : 6), p.x + r + 1, p.y + p.long + 12) }
  paints() {
    if (!this.dirty || !this.lay) return; const [dx, dy] = this.shake, all = this.shook[0] !== dx || this.shook[1] !== dy; this.shook = [dx, dy]; const {pix, wall: t, hit: B, colours: P} = this; let [x0, y0, x1, y1] = this.dirty.map(Math.round); this.dirty = null; const whole = y0 <= 0 && y1 >= H
    if (B) { x0 = Math.min(x0, B.x0); x1 = Math.max(x1, B.x1); y0 = Math.min(y0, B.y0); y1 = Math.max(y1, B.y1) } x0 = Math.max(0, x0); x1 = Math.min(W, x1); if (!whole) { y0 = Math.max(TOP + 1, y0); y1 = Math.min(H - FOOT, y1) } if (x0 >= x1 || y0 >= y1) return
    for (let y = y0; y < y1; y++) for (let x = x0, k = y * W + x0; x < x1; x++, k++) pix[k] = TONE[t[k]]
    if (B) strike(t, pix, B, B.s)
    for (const s of this.scars) for (const [x, y] of s.way) if (x >= x0 && x < x1 && y >= y0 && y < y1) pix[y * W + x] = s.c
    for (let i = 0; i < CHARMS.length; i++) {
      const p = CHARMS[i]; if (p.x + 32 < x0 || p.x - 32 > x1 || p.y - 18 > y1 || p.y + p.long + 14 < y0) continue; const q = this.drawn(i), a0 = Math.max(0, x0 - q.x), a1 = Math.min(q.w, x1 - q.x)
      for (let b = Math.max(0, y0 - q.y); b < q.h && q.y + b < y1; b++) for (let a = a0; a < a1; a++) { const v = q.dots[b * q.w + a]; if (!v) continue; const k = (q.y + b) * W + q.x + a; pix[k] = v === 14 ? darker(pix[k]) : P[v] }
    }
    if (this.note) { const {q, part, down} = this.note, end = Math.round(6 + part * (q.h - 6)), x1n = Math.min(q.w, x1 - q.x); for (let b = 0; b < end + (part < 1 ? 3 : 0); b++) { const y = q.y + b + down; if (y < y0 || y >= y1) continue; for (let a = Math.max(0, x0 - q.x); a < x1n; a++) { let v = q.dots[Math.min(b, end - 1) * q.w + a]; if (!v) continue; const k = y * W + q.x + a; if (part < 1 && b > end - 3) v = v === 14 ? 14 : [6, 5, 3, 2, 1, 1][b - end + 2]; pix[k] = v === 14 ? darker(pix[k]) : P[v] } } }          // the help: rolled up it's still a roll, and it falls as a whole
    for (const b of this.bits) { const x = Math.round(b.x), y = Math.round(b.y); if (x >= x0 && x < x1 && y >= y0 && y < y1) pix[y * W + x] = b.c }
    if (whole) return this.at.putImageData(this.image, 0, 0); if (all) { x0 = 0; x1 = W; y0 = TOP + 1; y1 = H - FOOT } y0 = Math.max(y0, TOP + 1 - dy); y1 = Math.min(y1, H - FOOT - dy); this.at.putImageData(this.image, dx, dy, x0, y0, x1 - x0, y1 - y0)          // a jolt moves the wall, never what lies behind the buttons
  }
  // ---- time. Each act is a generator that gives how many ms until its next picture. It stands still while nobody can see it
  act(gen, wait = 0) { const a = {gen, due: this.now + wait}; this.acts.push(a); this.goes(); return a }
  to(time) {          // everything that's due until then, in its order
    for (let n = 0; n < 400; n++) { let a = null; for (const b of this.acts) if (b.due <= time && (!a || b.due < a.due)) a = b; if (!a) break; this.now = Math.max(this.now, a.due); const r = a.gen.next(); if (r.done) { const k = this.acts.indexOf(a); if (k >= 0) this.acts.splice(k, 1) } else a.due += Math.max(16, r.value) } this.now = Math.max(this.now, time); this.paints()
  }
  goes() {          // whoever has slept or was held up goes on from where they were and doesn't catch up
    clearTimeout(this.timer); this.timer = 0; if (this.film || !this.lay || document.hidden || !this.acts.length) return; let due = Infinity; for (const a of this.acts) due = Math.min(due, a.due); const now = performance.now(); if (this.began === undefined) this.began = now - this.now
    this.timer = setTimeout(() => { this.timer = 0; if (performance.now() - this.began > due + 2 * S) this.began = performance.now() - due; this.to(performance.now() - this.began); this.goes() }, Math.max(1, due + this.began - now))
  }
  stands() { clearTimeout(this.timer); this.timer = 0; if (this.began !== undefined) this.now = Math.max(this.now, Math.min(performance.now() - this.began, ...this.acts.map(a => a.due))); this.began = undefined }
  // ---- what the others call
  shows({cut = null, head = "box"} = {}) {
    if (!this.lay || this.lives) return; this.lives = true; this.head = head; this.colours = palette(head); this.big = ""; this.last = -1; this.touch = -1e9; if (cut) { this.act(this.heals(cut)); this.act(this.draught(cut[0] < cut[2] ? 1 : -1), 900) }
    this.act(this.air(), 14 * S); this.act(this.light(), 24 * S); this.act(this.fire(), 45 * S); this.act(this.fists(), 100 * S)          // the first of each comes sooner than they do later on: whoever has just come should see that it lives
  }
  // Somebody plays over there: they strike half as often, with half the light. A finger on the field: nobody strikes now
  plays(on) { this.quiet = !!on }
  touched() { this.touch = this.began === undefined ? this.now : performance.now() - this.began }
  // The paper with the help on it: it unrolls, and when it isn't needed any more it drops off its nail
  helps(on) { if (!!on === this.help) return; this.help = !!on; if (!this.lay) return; this.acts = this.acts.filter(a => a !== this.hangsHelp); this.hangsHelp = this.act(on ? this.unrolls() : this.drops()) }
  noted(n) { this.note = n; this.marks(NOTE.x - NOTE.w / 2 - 14, NOTE.y - 6, NOTE.x + NOTE.w / 2 + 16, n ? NOTE.y + NOTE.long + 12 + n.down : H - FOOT) }
  *unrolls() { const q = charm(NOTE); for (let k = 0; k <= 6; k++) { this.noted({q, part: (k / 6) ** .8, down: 0}); yield 42 } }
  *drops() { const n = this.note; for (let k = 1; n && k < 13; k++) { const down = Math.round(.75 * k * k); if (NOTE.y + down > H - FOOT + 4) break; this.noted({...n, part: 1, down}); yield 42 } this.noted(null) }
  // All goes still, in four pictures. What is missing stays missing: nothing jumps into its place
  hush() { if (!this.lay || !this.lives) return; this.lives = false; this.acts.length = 0; this.stands(); this.act(this.calms()) }
  *calms() {
    this.shake = [0, 0]; this.bits = []; this.sails = false; for (let k = 0; k < 4; k++) {
      const end = k === 3; if (this.hit) { const s = this.hit.s; this.hit.s = {...s, push: s.push * .45, glow: s.glow * .4, gape: s.gape * .5}; if (end) this.hit = null } if (end) this.scars = []
      this.poses.forEach((o, i) => { if (o.burn) this.hangs(i, end ? {bare: true} : {...o, burn: Math.min(1, o.burn + .3)}); else if (o.grow !== undefined) { if (end) this.hangs(i, o.grow > .8 ? {} : {bare: true}) } else if (!o.bare) this.hangs(i, end ? {} : {sway: Math.trunc((o.sway || 0) / 2), lift: (o.lift || 0) / 3, lit: (o.lit || 0) / 3}) }); this.marks(0, TOP + 1, W, H - FOOT); yield 42
    }
  }
  hides() { this.stands(); this.acts.length = 0; this.lives = this.lay = this.sails = false; this.kept.clear(); this.note = this.hit = this.image = this.pix = this.wall = this.dirty = this.bare = null; this.bits = []; this.scars = []; this.shake = [0, 0]; this.shook = [0, 0]; this.at.clearRect(0, 0, W, H) }
  gone() { this.hides(); document.removeEventListener("visibilitychange", this.seen); this.canvas.remove() }
  // ---- what happens on it. Of the great ones there's never more than one at a time
  *turn(name, play) { while (this.big || name === "fists" && this.now - this.touch < 3 * S) yield this.any(3, 7) * S; this.big = name; yield* play(); this.big = "" }
  *air() { for (;;) { if (this.big !== "fists") yield* this.draught(this.any() < .5 ? 1 : -1); yield this.any(10, 21) * S } }
  *light() { for (let n = 0; ; n++) { yield* this.turn("light", () => (n % 3 === 1 ? this.passes() : n % 7 === 5 ? this.feels() : this.pulse())); yield this.any(28, 55) * S } }
  *fire() {
    for (;;) {
      let i = 0; yield* this.turn("fire", () => { const can = CHARMS.map((p, k) => k).filter(k => !CHARMS[k].stays && k !== this.last); i = this.last = can[Math.floor(this.any() * can.length)]; return this.burns(i) }); this.bare = i; yield this.any(60, 170) * S
      yield* this.turn("fire", () => this.grows(i)); this.bare = null; yield this.any(110, 180) * S
    }
  }
  *fists() { for (;;) { yield* this.turn("fists", () => this.blows()); yield this.any(180, 300) * S * (this.quiet ? 2 : 1) } }
  // A draught, from one side across: each paper a moment after its neighbour, the lower end goes furthest, and then it hangs still again
  *draught(way = 1, hard = 1) {
    const from = this.now, all = CHARMS.map((p, i) => ({i, at: (way > 0 ? p.x : W - p.x) * 5.5 + 260 * this.any(), much: (2.6 + 1.7 * this.any()) * hard * (p.w < 20 ? .8 : 1), beat: .0052 - p.long * .000034, was: "0,0"}))
    for (;;) {
      const t = this.now - from; let busy = false; for (const o of all) {
        const u = t - o.at, p = this.poses[o.i]; if (u < 5200) busy = true; if (u < 0 || p.bare || p.burn || p.held || p.grow !== undefined) continue; const k = u > 5000 ? 0 : Math.min(1, u / 260) * Math.exp(-u / 1300), swing = Math.sin(u * o.beat), sway = Math.round(way * o.much * k * (.75 + 1.4 * swing)), lift = Math.round(3.4 * hard * k * Math.max(0, .3 + Math.sin(u * o.beat + .9))) / 8, key = sway + "," + lift; if (key !== o.was) { o.was = key; this.hangs(o.i, {sway, lift}) }
      } if (!busy) return; yield EIGHT
    }
  }
  // In the large bare place, and best of all where something is missing: that's where they strike
  open() { if (this.bare != null) { const p = CHARMS[this.bare]; return [Math.max(46, Math.min(W - 46, p.x)), p.y > 100 ? 140 : 75] } const all = [[104, 140], [150, 140], [198, 140]].filter(p => p + "" !== this.struck + ""); return this.struck = all[Math.floor(this.any() * all.length)] }
  sees(B, s) { this.hit = B; if (s) B.s = s; this.marks(B.x0, B.y0, B.x1, B.y1) }
  lets(B) { if (this.hit === B) this.hit = null; this.marks(B.x0, B.y0, B.x1, B.y1) }
  // A light in a joint, on the other side: it comes, lies there dully, goes
  *pulse() { const [x, y] = this.open(), B = blow(x, y, 20 + Math.floor(this.any() * 60), 1, TOP, FOOT, false); yield 40; for (let t = 0; t <= 2100; t += EIGHT) { const k = Math.sin(Math.PI * t / 2100); this.sees(B, {head: this.head, crack: .62, glow: .95 * k * k, dim: true}); yield EIGHT } this.lets(B) }
  // The same light stays, and something goes past it, slowly. In the middle it stops for a moment. Then on
  *passes() {
    const [x, y] = this.open(), B = blow(x, y, 20 + Math.floor(this.any() * 60), 1, TOP, FOOT, false), way = this.any() < .5 ? 1 : -1; yield 40
    for (let t = 0; t <= 6200; t += EIGHT) { const k = Math.min(1, t / 900, (6200 - t) / 900), u = t < 2500 ? (t - 900) / 1600 * .5 : t < 3700 ? .5 : .5 + (t - 3700) / 1500 * .6; this.sees(B, {head: this.head, crack: .8, glow: .9 * k, dim: true, by: [x + way * (u * 2 - 1) * 62, 17]}); yield EIGHT } this.lets(B)
  }
  // It isn't always the fist. Now and then a hand feels its way along one course, slowly, as if there were a door somewhere: one stone after the other gives a little and goes back
  *feels() {
    const [x, y] = this.open(), way = this.any() < .5 ? 1 : -1, B = blow(x, y, 1, way, TOP, FOOT, "hand"), five = way > 0 ? B.outs : [...B.outs].reverse(), s = {head: this.head, push: 1, crack: -1}; for (const o of five) o.k = 0
    for (let t = 0; t < 8200; t += EIGHT) { five.forEach((o, i) => { const u = (t - i * 720) / 3000; o.k = u <= 0 || u >= 1 ? 0 : Math.min(1, u * 4, (1 - u) * 2.6) ** .8 }); if (t === 3000) this.crumbs(3, x, B.y, 40); this.sees(B, s); yield EIGHT } this.lets(B)
  }
  // One catches fire at a corner. The line creeps up, ash comes off it and falls, the nail stays
  *burns(i) {
    const p = CHARMS[i], long = 5200 + p.long * 46; let n = 0; for (let t = 0; t < long; t += EIGHT, n++) { const k = t / long, burn = Math.max(.012, k < .1 ? k * .45 : .045 + (k - .1) / .9 * .955); this.hangs(i, {burn, t: n}); if (n > 5 && this.any() < .34) this.crumbs(1, p.x + (this.any() - .5) * p.w * .8, p.y + p.long * (1 - burn) + 2); yield EIGHT }
    this.hangs(i, {bare: true}); yield 16
  }
  // Out of the hole of its nail comes blood, and it's a talisman again
  *grows(i) { const long = 11 * S; for (let t = 0; t < long; t += 200) { this.hangs(i, {grow: .02 + .98 * t / long}); yield 200 } this.hangs(i, {}); yield 16 }
  // Ash sails down, dust and crumbs out of a joint drop. All of it is gone before it gets to the buttons. One act for all
  crumbs(n, x, y, far = 0) { for (let i = 0; i < n && this.bits.length < 40; i++) this.bits.push(far ? {x: x + (this.any() - .5) * far, y: y + this.any() * 4, g: .5 + this.any(), w: (this.any() - .5) * .8, c: TONE[4 + Math.floor(this.any() * 3)], end: Math.min(H - FOOT - 3, y + 16 + 34 * this.any())} : {x, y, v: .5 + .5 * this.any(), k: this.any() * 6, c: TONE[4 + Math.floor(this.any() * 2.4)], end: Math.min(H - FOOT - 3, y + 18 + 50 * this.any())}); if (!this.sails) { this.sails = true; this.act(this.sail(), far ? 60 : EIGHT) } }
  *sail() { while (this.bits.length) { for (const b of this.bits) { this.marks(b.x - 2, b.y - 2, b.x + 3, b.y + 3); if (b.g) { b.g += .5; b.y += b.g; b.x += b.w } else { b.y += b.v; b.x += .7 * Math.sin(b.y * .22 + b.k); if (b.y > b.end - 7) b.c = TONE[3] } this.marks(b.x - 2, b.y - 2, b.x + 3, b.y + 3) } this.bits = this.bits.filter(b => b.y < b.end); yield EIGHT } this.sails = false }
  // The blows. A fist: a dull one, one that lifts the stones, one that nearly gets through and then pushes. The seals hold
  *blows(many = 0) {
    const [x, y] = this.open(), one = this.any(); many ||= one < .2 ? 1 : one < .42 ? 2 : 3; const dim = this.quiet, light = dim ? .5 : 1, B = blow(x, y, 1 + Math.floor(this.any() * 90), this.any() < .5 ? 1 : -1, TOP, FOOT), s = {head: this.head, push: 0, crack: 0, gape: 0, glow: 0, blood: 0, dry: 0, dim}
    const near = CHARMS.map((p, i) => [i, Math.hypot(p.x - x, p.y + p.long / 2 - y)]).filter(([i]) => !this.poses[i].bare).sort((a, b) => a[1] - b[1]).map(a => a[0]), shine = CHARMS.map(() => 0), me = this; let nail = 0          // each blow drives the nail of the nearest one out by a dot, and the blood draws it back in
    const shows = () => { this.sees(B, s); for (const i of near) { const lift = Math.round(8 * pull(CHARMS[i], {x, y, push: s.push})) / 8, lit = Math.round(8 * shine[i] * light) / 8, was = this.poses[i], n = i === near[0] ? Math.round(nail) : 0; if ((was.lift || 0) !== lift || (was.lit || 0) !== lit || (was.nail || 0) !== n) this.hangs(i, {lift, lit, nail: n, held: true}) } }
    const knock = (push, crack, gape, glow, jolt) => { nail = Math.min(3, nail + (jolt > 1 || !nail ? 1 : 0)); s.push = push; s.crack = Math.max(s.crack, crack); s.gape = Math.max(s.gape, gape); s.glow = glow * light; this.shake = [0, jolt]; this.crumbs(Math.round(4 + push * 9), x, B.y + 2, 30 + 40 * push); shows() }
    const ebbs = function* (to, n) { const from = s.push, g = s.glow; for (let k = 1; k <= n; k++) { me.shake = [0, k === 1 ? -1 : 0]; s.push = to + (from - to) * (1 - k / n) ** 1.7; s.glow = g * (1 - .75 * k / n); shows(); yield TWELVE } }
    for (const i of near) this.hangs(i, {held: true}); yield 700          // nothing moves any more, no paper, no light. That comes first
    knock(.34, .16, .1, .3, 1); yield TWELVE; yield* ebbs(.03, 7); yield this.any(620, 1150)
    if (many > 1) { knock(.55, .45, .4, .6, 1); yield TWELVE; knock(.78, .62, .6, .8, 2); yield TWELVE; yield* ebbs(.22, 8); yield this.any(280, 900) }
    if (many > 2) {
      knock(.8, .8, .8, .9, 1); yield TWELVE; knock(1, 1, 1, 1, 2); yield TWELVE; this.shake = [0, -1]; shows(); yield TWELVE; this.shake = [0, 0]; shows(); yield 260
      for (let k = 0; k < 25; k++) { s.push = .9 + .13 * k / 25 + .035 * (k % 3 === 0) + .02 * Math.sin(k * 2.3); s.glow = light * (.8 + .2 * soft(k * .4, x)); near.forEach((i, n) => { shine[i] = Math.max(0, Math.min(1, (k - 7 - n * 2.2) / 4)) }); if (k % 7 === 3) this.crumbs(2, x, B.y + 3, 60); shows(); yield TWELVE }          // now it pushes. One seal after the other begins to shine, the nearest first
      for (const [push, jolt] of [[.7, 1], [.74, 0], [.5, 0], [.55, 0], [.38, 0]]) { this.shake = [0, jolt]; s.push = push; near.forEach(i => { shine[i] = 1 }); s.glow *= .85; shows(); yield 1.5 * TWELVE }          // and they press it back, in jerks
    }
    const from = s.push, open = s.gape, g = s.glow, far = nail; for (let k = 1; k <= 22; k++) { const u = k / 22; nail = far * (1 - u); s.blood = Math.min(1, u * 1.15); s.push = Math.max(0, from * (1 - Math.max(0, u - .25) / .6)); s.gape = open * (1 - u * .9); s.glow = g * Math.max(0, 1 - u * 1.4); near.forEach((i, n) => { shine[i] = Math.max(0, Math.min(shine[i], 1.7 - u * 1.8 - n * .02)) }); shows(); yield EIGHT }
    s.push = s.gape = s.glow = 0; s.blood = 1; for (const dry of [.2, .4, .75]) { s.dry = dry; shows(); yield 900 }
    const scar = {way: B.way.filter(w => w[2] <= s.crack), c: BLOOD[0]}; this.scars.push(scar); near.forEach(i => this.hangs(i, {})); this.lets(B); this.act(this.fades(scar), 50 * S)
  }
  // A scar stays for a minute, thin as a hair, and then it isn't there any more
  *fades(scar) { const w = scar.way, xs = w.map(p => p[0]), ys = w.map(p => p[1]), all = () => { if (w.length) this.marks(Math.min(...xs), Math.min(...ys), Math.max(...xs) + 1, Math.max(...ys) + 1) }; for (let k = 0; k < 4; k++) { scar.way = scar.way.filter(p => grain(p[0], p[1] + k * 31) > .4); all(); yield 1500 } this.scars = this.scars.filter(s => s !== scar); all() }
  // The cut they came through closes: blood out of the stone from both ends, it dries, it's gone
  *heals([x0, y0, x1, y1]) {
    const way = [], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const u = i / n, x = Math.round(x0 + (x1 - x0) * u), y = Math.round(y0 + (y1 - y0) * u); if (y > TOP && y < H - FOOT) { way.push([x, y, u]); if (Math.abs(u - .5) < .34 && soft(i * .3, 5) > .35) way.push([x, y + 1, u]) } }
    const black = {way, c: TONE[0]}, red = {way: [], c: BLOOD[1]}, all = () => this.marks(0, TOP + 1, W, H - FOOT); this.scars.push(black, red); all(); yield 1600; for (let k = 1; k <= 20; k++) { red.way = way.filter(p => Math.abs(p[2] - .5) > .5 - k / 40); all(); yield 160 }
    red.c = BLOOD[0]; black.way = []; all(); yield 2400; for (let k = 0; k < 3; k++) { red.way = red.way.filter(p => grain(p[0], p[1] + k * 17) > .45); all(); yield 900 } this.scars = this.scars.filter(s => s !== red && s !== black); all()
  }
  // The way back: somebody comes through from behind, along the line. One yield a moment, 24 a second
  *falls({cut: [x0, y0, x1, y1]}) {
    if (!this.lay) return; this.acts.length = 0; this.stands(); this.lives = false; const n = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / n, uy = (y1 - y0) / n, side = (x, y) => (x - x0) * uy - (y - y0) * ux, along = (x, y) => (x - x0) * ux + (y - y0) * uy, stone = Uint32Array.from(this.wall, v => TONE[v]), P = this.colours
    const papers = CHARMS.map((p, i) => ({p, q: this.drawn(i), at: Math.abs(side(p.x, p.y))})).concat(this.note ? [{p: NOTE, q: this.note.q, at: 0}] : []), cell = new Uint8Array(W * H).fill(255); for (const b of BRICKS) for (let y = Math.max(0, b.y - 1); y < Math.min(H, b.y + b.h + 2); y++) for (let x = Math.max(0, b.x - 1); x < Math.min(W, b.x + b.w + 2); x++) if (cell[y * W + x] === 255 || y >= b.y && x >= b.x) cell[y * W + x] = b.id
    const when = BRICKS.map(b => 6 + Math.abs(side(b.x + b.w / 2, b.y + b.h / 2)) * .085 + 4 * grain(b.id, 77)), image = new ImageData(W, H), out = new Uint32Array(image.data.buffer), put = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) out[y * W + x] = c }
    for (let m = 0; m < 29; m++) {
      out.fill(0); const run = Math.min(1, (m + 1) / 3) * n, gap = m < 3 ? 0 : Math.min(3, m - 2), half = gap * .5, slip = s => { const k = s > 0 ? 1 : -1; return [Math.round(k * (half * uy - half * ux)), Math.round(k * (-half * ux - half * uy))] }          // the halves stand off from each other and have slid along the cut
      for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k++) { const id = cell[k]; if (m >= (id === 255 ? 8 : when[id])) continue; const s = side(x, y), a = along(x, y); if (Math.abs(s) < (m < 3 ? 1 : 1.6) && a < run) continue; const [dx, dy] = slip(s); put(x + dx, y + dy, m && a < run && Math.abs(s) < 46 ? darker(stone[k]) : stone[k]) }
      for (const b of BRICKS) { const u = m - when[b.id]; if (u < 0 || u > 13) continue; const dy = Math.round(.55 * u * u + .4 * u), dx = Math.round((side(b.x + b.w / 2, b.y + b.h / 2) > 0 ? .5 : -.5) * u * grain(b.id, 5)); for (let y = Math.max(0, b.y); y < b.y + b.h && y < H; y++) for (let x = Math.max(0, b.x); x < b.x + b.w && x < W; x++) if (cell[y * W + x] === b.id && Math.abs(side(x, y)) > 1.6) put(x + dx, y + dy, darker(stone[y * W + x])) }
      for (const {p, q, at} of papers) { const u = Math.max(0, m - 7 - at * .07), [sx, sy] = slip(side(p.x, p.y)), dy = Math.round(.3 * u * u), dx = Math.round(2.4 * (Math.sin(u * .5 + p.x) - Math.sin(p.x)) * Math.min(1, u)); for (let b = 0; b < q.h; b++) for (let a = 0; a < q.w; a++) { const v = q.dots[b * q.w + a], x = q.x + a, y = q.y + b; if (!v || v === 14 || Math.abs(side(x, y)) < 1.6 && along(x, y) < run) continue; put(x + dx + sx, y + dy + sy, P[v]) } }
      this.at.putImageData(image, 0, 0); yield
    }
    this.hides()
  }
}
