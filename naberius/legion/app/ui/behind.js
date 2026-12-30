// What stands behind the buttons while another device's screen is looked at: an old brick wall with a few talismans on it. Nearly always it's only a dark wall. Now and then a draught, a light in a joint, a paper that burns and grows back out of blood.
// And somebody is behind it. They strike where nothing hangs. The seals hold, blood runs into the cracks and closes them.
// It lives beside a stream, so it costs nothing while nothing happens: no clock runs, there's only one alarm for whatever comes next. Whatever moves says itself when it wants its next picture, and only the piece it has touched is painted.
import {grain, soft} from "./paint.js"
import {W, H, TONE, BRICKS, JOINTS, FISTS, WIDE, GONE, lays} from "./bricks.js"
import {CHARMS, NOTE, charm, palette} from "./charms.js"
import {blow, strike, slit, gleam, pull} from "./blow.js"
import {BLOOD, RED} from "./stone.js"
export const TOP = 30, FOOT = 30, LOW = H - 23          // so many rows at the top and at the foot belong to the buttons: painted once and never again
const S = 1000, EIGHT = 125, TWELVE = 84, FILM = 42, DARK = new Map(TONE.map((c, i) => [c, TONE[Math.max(0, i - 2)]])), darker = c => DARK.get(c) ?? c, tilted = down => Math.min(.09, down * .004)
// The help rolled up. rolled: where its roll begins and how thick it is; it gets thinner the more paper it has given away. roller: one dot of it, a across, j down. The light runs over it once, along it lies the loose edge; at the right one looks into it, and its turns never end flush
const rolled = (q, part) => [Math.round(9 + part * (q.h - 24)), Math.round(4 + .15 * q.h * Math.sqrt(1 - part))], ROUND = [5, 6, 7, 6, 5, 5, 4, 3, 2, 3]
const roller = (a, j, D, x0, x1) => {
  const u = (j + .5) / D, rx = Math.max(1.4, D * .24), e = (a - x1 + rx) / rx, f = 2 * u - 1, d = Math.hypot(e, f); if (d <= 1.04 && D > 5) return d > .78 ? (f < .25 ? 6 : 4) : d > .56 ? 2 : d > .36 ? (f < 0 ? 3 : 5) : 1
  if (e > 0 || a < x0 - (u > .3 && u < .74 ? 2 : u > .12 && u < .9 ? 1 : 0) + (soft(j * .8, D) > .6 ? 1 : 0)) return 0; const edge = Math.round(D * .66 + 1.6 * (soft(a * .16, 7) - .5) + (grain(a >> 2, 9) > .8 ? 1 : 0)); return D > 6 && j === edge ? 1 : Math.max(1, ROUND[Math.floor(u * 10)] - (soft(a * .05 + 5, 3) > .6 && u < .6 ? 1 : 0) - (grain(a >> 1, j + 40) > .95 ? 1 : 0) + (D > 6 && j === edge - 1 ? 1 : 0))
}
export class Behind {
  constructor(root, seed = Date.now() % 1e6) {
    const c = this.canvas = document.createElement("canvas"); c.width = W; c.height = H; c.className = "behind"; c.style.cssText = "position:absolute;image-rendering:pixelated;pointer-events:none"; root.append(c); this.at = c.getContext("2d")
    Object.assign(this, {seed, n: 0, now: 0, acts: [], quiet: false, head: "box", bits: [], scars: [], poses: [], rests: [], dirty: [], hit: null, loose: 0, shake: [0, 0], shook: [0, 0], touch: -1e9, big: "", bare: null, note: null, help: true, paper: NOTE, words: null, rim: null})
    this.seen = () => { if (document.hidden) this.stands(); else this.goes() }; document.addEventListener("visibilitychange", this.seen)
  }
  any(a = 0, b = 1) { return a + (b - a) * .999 * grain(this.n++ % 9973, this.seed) }
  // Paints the wall as it hangs there with nothing going on. In bites, one yield after each
  *ready() {
    if (this.lay) return; const t = new Uint8Array(W * H); yield* lays(t, {top: TOP, foot: FOOT}); this.wall = t; this.image = new ImageData(W, H); this.pix = new Uint32Array(this.image.data.buffer); this.colours = palette(this.head); this.poses = CHARMS.map(() => ({})); yield
    for (let i = 0; i < CHARMS.length; i++) { this.drawn(i); yield } const help = () => { this.note = this.help ? {p: this.paper, q: charm(this.paper), part: 1, down: 0} : null }; help(); yield
    for (let y = 0; y < H; y += 36) { this.part(0, y, W, Math.min(H, y + 36)); yield } if ((this.note?.p || null) !== (this.help ? this.paper : null)) { help(); this.part(0, 0, W, H) }          // somebody may have changed their mind about the help meanwhile
    this.lay = true; this.says(this.note); this.at.putImageData(this.image, 0, 0)
  }
  // ---- painting: only what has been marked, each piece by itself
  marks(x0, y0, x1, y1) { this.dirty.push([x0, y0, x1, y1]) }
  drawn(i) { const o = this.poses[i]; return o.q ||= charm(CHARMS[i], o) }
  // A talisman in a pose. The one at rest is drawn once and stays
  hangs(i, pose) { const none = Object.values(pose).every(v => !v); this.poses[i] = none ? this.rests[i] ||= {} : pose; const p = CHARMS[i], r = Math.ceil(p.w / 2) + 14; this.marks(p.x - r, p.y - (pose.burn || pose.bare ? 18 : 6), p.x + r + 1, p.y + p.long + 12) }
  paints() {
    if (!this.dirty.length || !this.lay) return; const [dx, dy] = this.shake, all = this.shook[0] !== dx || this.shook[1] !== dy, B = this.hit; this.shook = [dx, dy]; let list = this.dirty.map(d => d.map(Math.round)); this.dirty = []
    if (list.some(d => d[1] <= 0 && d[3] >= H)) { this.part(0, 0, W, H); return this.at.putImageData(this.image, 0, 0) }
    list = list.map(d => [Math.max(0, d[0]), Math.max(TOP + 1, d[1]), Math.min(W, d[2]), Math.min(LOW, d[3])]).filter(d => d[0] < d[2] && d[1] < d[3]); const touch = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], both = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])], out = []
    for (let d of list) { for (let again = true; again;) { again = false; if (B && touch(d, [B.x0, B.y0, B.x1, B.y1]) && !(d[0] <= B.x0 && d[1] <= B.y0 && d[2] >= B.x1 && d[3] >= B.y1)) { d = both(d, [B.x0, B.y0, B.x1, B.y1]); again = true } for (let i = out.length - 1; i >= 0; i--) if (touch(d, out[i])) { d = both(d, out[i]); out.splice(i, 1); again = true } } out.push(d) }          // pieces that touch become one; what's struck is always painted as a whole
    for (const d of out) { this.part(...d); if (!all) this.at.putImageData(this.image, 0, 0, d[0], d[1], d[2] - d[0], d[3] - d[1]) }
    if (all && out.length) { const y0 = Math.max(TOP + 1, TOP + 1 - dy), y1 = Math.min(H - FOOT, H - FOOT - dy); this.at.putImageData(this.image, dx, dy, 0, y0, W, y1 - y0) }          // a jolt moves the wall, never what lies behind the buttons
  }
  part(x0, y0, x1, y1) {
    const {pix, wall: t, hit: B, colours: P} = this; for (let y = y0; y < y1; y++) for (let x = x0, k = y * W + x0; x < x1; x++, k++) pix[k] = TONE[t[k]]
    for (const [i, j, v] of GONE.nail) { const x = GONE.x + i, y = GONE.y + j + this.loose; if (x >= x0 && x < x1 && y >= y0 && y < y1) pix[y * W + x] = P[v] }
    if (B && B.x0 < x1 && B.x1 > x0 && B.y0 < y1 && B.y1 > y0) (B.gleam ? gleam : strike)(t, pix, B, B.s)
    for (const s of this.scars) for (const [x, y] of s.way) if (x >= x0 && x < x1 && y >= y0 && y < y1) pix[y * W + x] = s.c
    for (let i = 0; i < CHARMS.length; i++) {
      const p = CHARMS[i]; if (p.x + 32 < x0 || p.x - 32 > x1 || p.y - 18 > y1 || p.y + p.long + 14 < y0) continue; const q = this.drawn(i), a0 = Math.max(0, x0 - q.x), a1 = Math.min(q.w, x1 - q.x), Y = q.y - (B?.outs?.fist && this.poses[i].bare && Math.abs(p.y - JOINTS[B.r - 1]) < 3 && Math.abs(p.x - B.x) < WIDE / 2 ? Math.round(6 * B.s.push) : 0)          // a nail without a paper sits in the joint above the knuckles, so they take it along
      for (let b = Math.max(0, y0 - Y); b < q.h && Y + b < y1; b++) for (let a = a0; a < a1; a++) { const v = q.dots[b * q.w + a]; if (!v) continue; const k = (Y + b) * W + q.x + a; pix[k] = v === 14 ? darker(pix[k]) : P[v] }
    }
    if (this.note) {          // the help: rolled up it's still a roll. When it falls the air gets under it: one side sinks first and a bend runs through it
      const {q, part, down, short = 0} = this.note, [from, thick] = part < 1 ? rolled(q, part) : [q.h, 0], end = from + thick, tilt = tilted(down) * (part < 1 ? .6 : 1); for (let y = Math.max(y0, q.y + down - 9); y < Math.min(y1, q.y + down + end + 12); y++) for (let x = Math.max(x0, q.x - 5); x < Math.min(x1, q.x + q.w + 5); x++) {
        const a = down ? x - q.x - Math.round((part < 1 ? 0 : Math.min(3, down * .15)) * Math.sin((y - q.y - down) * .11 - down * .09)) : x - q.x, b = down ? y - q.y - down - Math.round((a - q.w / 2) * tilt + (part < 1 ? 0 : 1.5) * Math.sin(a * .06 + down * .1)) : y - q.y + (y - q.y > q.h - 26 ? short : 0); if (a < 0 || a >= q.w || b < 0 || b >= end + (part < 1 ? 4 : 0)) continue; let v = b < from ? q.dots[b * q.w + a] : roller(a, b - from, thick, 14, q.w - 14); if (part < 1 && !v && b > from + 2 && roller(a - 2, b - from - 4, thick, 14, q.w - 14)) v = 14; if (!v) continue; const k = y * W + x; pix[k] = v === 14 ? darker(pix[k]) : P[v]
      }
    }
    if (this.rim) {          // the light of the fire beside it: on what's light more, in the joints none, and gone after eight dots
      const {left, right, heat = 1} = this.rim, R = RED[this.head] || RED.box; for (let y = y0; y < y1; y++) if (left[y] + right[y]) for (const [e, way] of [[W / 2 - left[y], 1], [W / 2 - 1 + right[y], -1]]) for (let q = 0; q < Math.min(8, left[y] + right[y]); q++) { const x = e + way * q; if (x < x0 || x >= x1) continue; const k = y * W + x, c = pix[k], v = Math.round(heat * ((c & 255) * 3 + (c >> 8 & 255) * 6 + (c >> 16 & 255)) / 110 * (1 - q / 8)); if (v > 0) pix[k] = R[Math.min(4, v)] }
    }
    for (const b of this.bits) { const x = Math.round(b.x), y = Math.round(b.y); if (x >= x0 && x < x1 && y >= y0 && y < y1) pix[y * W + x] = b.hot && y < b.end - 7 ? P[b.hot] : b.c }
  }
  // ---- time. Each act is a generator that gives how many ms until its next picture. All of them keep to the same beat of 24 a second, so what moves at the same time is one picture. It stands still while nobody can see it
  act(gen, wait = 0) { const a = {gen, due: Math.ceil((this.now + wait) / FILM) * FILM}; this.acts.push(a); this.goes(); return a }
  to(time) {          // everything that's due until then, in its order
    for (let n = 0; n < 400; n++) { let a = null; for (const b of this.acts) if (b.due <= time && (!a || b.due < a.due)) a = b; if (!a) break; this.now = Math.max(this.now, a.due); const r = a.gen.next(); if (r.done) { const k = this.acts.indexOf(a); if (k >= 0) this.acts.splice(k, 1) } else a.due = FILM * Math.max(Math.floor(a.due / FILM) + 1, Math.round((a.due + r.value) / FILM)) } this.now = Math.max(this.now, time); this.paints()
  }
  goes() {          // whoever has slept or was held up goes on from where they were and doesn't catch up
    clearTimeout(this.timer); this.timer = 0; if (this.film || !this.lay || document.hidden || !this.acts.length) return; let due = Infinity; for (const a of this.acts) due = Math.min(due, a.due); const now = performance.now(); if (this.began === undefined) this.began = now - this.now
    this.timer = setTimeout(() => { this.timer = 0; if (performance.now() - this.began > due + 2 * S) this.began = performance.now() - due; this.to(performance.now() - this.began); this.goes() }, Math.max(1, due + this.began - now))
  }
  stands() { clearTimeout(this.timer); this.timer = 0; if (this.began !== undefined) this.now = Math.max(this.now, Math.min(performance.now() - this.began, ...this.acts.map(a => a.due))); this.began = undefined }
  // ---- what the others call
  shows({cut = null, head = "box"} = {}) {
    if (!this.lay || this.lives) return; this.lives = true; this.head = head; this.colours = palette(head); this.big = ""; this.last = -1; this.touch = -1e9; if (cut) { this.act(this.heals(cut)); this.act(this.draught(Math.sign(cut[2] - cut[0])), 900) }
    this.act(this.air(), 14 * S); this.act(this.light(), 24 * S); this.act(this.fire(), 45 * S); this.act(this.fists(), 100 * S)          // the first of each comes sooner than they do later on: whoever has just come should see that it lives
  }
  // Somebody plays over there: they strike half as often, with half the light. A finger on the field: nobody strikes now
  plays(on) { this.quiet = !!on }
  touched() { this.touch = this.began === undefined ? this.now : performance.now() - this.began }
  // What has hung before the wall burns away from the middle to both sides, and its fire lights the stones along its edge. left, right: how many dots are open already in each row, counted from the middle; heat: how strong. null when it's over. His own sign is the first thing one sees in the gap: it shines while the fire passes, once
  glows(rim) { for (const o of [this.rim, rim]) if (o) for (let y = TOP; y < LOW; y += 32) for (const [far, way] of [[o.left, -1], [o.right, 1]]) { let a = W, b = 0; for (let k = y; k < Math.min(LOW, y + 32); k++) if (o.left[k] + o.right[k]) { a = Math.min(a, far[k]); b = Math.max(b, far[k]) } if (a <= b) { const x = [W / 2 + way * (a - 9), W / 2 + way * (b + 1)]; this.marks(Math.min(...x), y, Math.max(...x), y + 32) } } this.rim = rim; const i = CHARMS.findIndex(p => p.stays), n = rim ? rim.left[68] + rim.right[68] : 0, lit = n < 4 || n > 150 ? 0 : n < 16 || n > 90 ? .5 : .8; if ((this.poses[i].lit || 0) !== lit) this.hangs(i, {lit}); this.paints() }
  // The paper with the help on it: it unrolls, and when it isn't needed any more it drops off its nail. paper: NOTE or LIST from charms.js; if another one hangs there, that one drops first
  helps(on, paper = this.paper) { on = !!on; if (on === this.help && paper === this.paper) return; this.help = on; if (!this.lay) { this.paper = paper; return } this.acts = this.acts.filter(a => a !== this.hangsHelp); this.hangsHelp = this.act(this.changes(on, paper)) }
  noted(n) { for (const p of [n?.p, this.note?.p]) if (p) this.marks(p.x - p.w / 2 - 20, p.y - 6, p.x + p.w / 2 + 22, n?.down || this.note?.down ? LOW : H - FOOT); this.note = n; this.says(n) }
  // words: the element of the page that holds what stands on that paper. It unrolls, bends and falls with it. What's cut off is cut where the paper ends: at the upper edge of the roll, at the edge of the buttons, and level, however much it leans
  says(n) {
    const e = this.words; if (!e) return; if (!n) { e.style.visibility = "hidden"; return } const k = this.canvas.clientHeight / H || 1, w = e.offsetWidth || 1, high = e.offsetHeight || 1, from = this.canvas.getBoundingClientRect?.().top || 0, top = (e.offsetParent?.getBoundingClientRect().top || 0) + e.offsetTop - from, lean = n.down ? Math.tan(tilted(n.down)) : 0, moved = Math.round((n.down || 0) * k), end = (n.part < 1 ? n.q.y + rolled(n.q, n.part)[0] : n.down ? LOW : 999) * k - top - moved, at = x => Math.max(0, Math.min(high, end - lean * (x - w / 2))).toFixed(1)
    Object.assign(e.style, {visibility: "", clipPath: end < high + Math.abs(lean) * w / 2 ? `polygon(0 -4px, 100% -4px, 100% ${at(w)}px, 0 ${at(0)}px)` : "", transform: n.down ? `translateY(${moved}px) skewY(${tilted(n.down)}rad)` : ""})
  }
  *changes(on, p) {
    const n = this.note; if (n && (!on || n.p !== p || n.down)) for (let k = 1; k < 16; k++) { const down = n.down + Math.round(.42 * k * k); if (n.p.y + down > LOW + 6) break; this.noted({...n, part: 1, down}); yield FILM } this.paper = p; if (!on) return this.noted(null)
    const q = charm(p); for (const k of [.9, .56, .26, .05, -.045, .012, 0, 0]) { this.noted({p, q, part: 0, down: Math.round(k * (LOW - p.y))}); yield FILM }          // it comes from where the last one fell: up from behind the buttons, rolled up, catches on its nail, hangs there for a moment
    for (let k = 1; k <= 8; k++) { this.noted({p, q, part: (k / 8) ** 1.3, down: 0}); yield FILM } for (const short of [2, 3, 2, 0, 1, 1, 0]) { this.noted({p, q, part: 1, down: 0, short}); yield FILM }          // it was rolled up for long, so its lower edge springs back twice
  }
  // All goes still, in four pictures. What is missing stays missing: nothing jumps into its place
  hush() { if (!this.lay || !this.lives) return; this.lives = false; this.acts.length = 0; this.stands(); this.act(this.calms()) }
  *calms() {
    this.shake = [0, 0]; this.bits = []; this.sails = false; this.loose = 0; for (let k = 0; k < 4; k++) {
      const end = k === 3; if (this.hit) { const s = this.hit.s; this.hit.s = {...s, push: s.push * .45, glow: s.glow * .4, gape: s.gape * .5}; if (end) this.hit = null } if (end) this.scars = []
      this.poses.forEach((o, i) => { if (o.burn) this.hangs(i, end ? {bare: true} : {...o, burn: Math.min(1, o.burn + .3)}); else if (o.grow !== undefined) { if (end) this.hangs(i, o.grow > .8 ? {} : {bare: true}) } else if (!o.bare) this.hangs(i, end ? {} : {sway: Math.trunc((o.sway || 0) / 2), lift: (o.lift || 0) / 3, fold: o.fold, much: (o.much || 0) / 2}) }); this.marks(0, TOP + 1, W, H - FOOT); yield 42
    }
  }
  hides() { this.stands(); if (this.words) Object.assign(this.words.style, {visibility: "", clipPath: "", transform: ""}); this.acts.length = 0; this.lives = this.lay = this.sails = false; this.rests = []; this.poses = []; this.dirty = []; this.loose = 0; this.note = this.rim = this.hit = this.image = this.pix = this.wall = this.bare = null; this.bits = []; this.scars = []; this.shake = [0, 0]; this.shook = [0, 0]; this.at.clearRect(0, 0, W, H) }
  gone() { this.hides(); document.removeEventListener("visibilitychange", this.seen); this.canvas.remove() }
  // ---- what happens on it. Of the great ones there's never more than one at a time
  *turn(name, play) { while (this.big || name === "fists" && (this.note || this.now - this.touch < 3 * S)) yield this.any(3, 7) * S; this.big = name; yield* play(); this.big = "" }
  *air() { for (;;) { if (this.big !== "fists") yield* this.draught(this.any() < .5 ? 1 : -1); yield this.any(24, 48) * S } }
  *light() { for (let n = 0; ; n++) { yield* this.turn("light", () => (n % 3 === 1 ? this.passes() : n % 7 === 5 && !this.note ? this.feels() : this.pulse())); yield this.any(38, 75) * S } }
  *fire() {
    for (;;) {
      let i = 0; yield* this.turn("fire", () => { const can = CHARMS.map((p, k) => k).filter(k => !CHARMS[k].stays && k !== this.last); i = this.last = can[Math.floor(this.any() * can.length)]; return this.burns(i) }); this.bare = i; yield this.any(60, 170) * S
      yield* this.turn("fire", () => this.grows(i)); this.bare = null; yield this.any(110, 180) * S
    }
  }
  *fists() { for (;;) { yield* this.turn("fists", () => this.blows()); yield this.any(180, 300) * S * (this.quiet ? 2 : 1) } }
  // A draught, from one side across. Paper on one nail doesn't swing: a fold runs down through it, in less than a second, and flicks its free end; then the next one, weaker, and it hangs still again. Each paper has its own time
  *draught(way = 1, hard = 1) {
    const from = this.now, last = [1, .6, .3, 0, 0], all = CHARMS.map((p, i) => ({i, dir: way || (p.x < W / 2 ? -1 : 1), at: (way > 0 ? p.x : way ? W - p.x : Math.abs(p.x - W / 2)) * 4.2 + 260 * this.any(), beat: 600 + 190 * this.any(), much: (.74 + .26 * this.any()) * hard * (p.long < 40 ? .85 : 1), was: ""}))
    for (;;) {
      const t = this.now - from; let busy = false; for (const o of all) {
        const u = t - o.at, p = this.poses[o.i], n = Math.max(0, Math.floor(u / o.beat)), k = u / o.beat - n; if (n < 4) busy = true; if (u < 0 || n > 4 || p.bare || p.burn || p.held || p.grow !== undefined) continue
        const a = o.much * last[n], before = n ? o.much * last[n - 1] : 0, end = Math.max(a * Math.max(0, (k - .72) / .28) ** 1.5, before * Math.max(0, 1 - k * 2.1) ** 1.4), fold = Math.round(k * (CHARMS[o.i].long + 9)) - 4, pose = {fold: a > .1 ? fold : 0, much: a > .1 ? a : 0, sway: Math.round(o.dir * 3.6 * end), lift: Math.round(4 * end) / 8, flip: o.dir * Math.round(8 * Math.max(0, end - .3))}, key = Object.values(pose).join(); if (key !== o.was) { o.was = key; this.hangs(o.i, n > 3 ? {} : pose) }
      } if (!busy) return; yield FILM
    }
  }
  // Where they strike: in the large bare place, never twice in the same spot, and best of all where a talisman is missing
  open() { const free = FISTS.filter(f => f.under === undefined && f !== this.struck), f = this.struck = this.bare != null && FISTS.find(f => f.under === this.bare) || free[Math.floor(this.any() * free.length)]; return [f.a + WIDE / 2, JOINTS[f.r]] }
  sees(B, s) { this.hit = B; if (s) B.s = s; this.marks(B.x0, B.y0, B.x1, B.y1) }
  lets(B) { if (this.hit === B) this.hit = null; this.marks(B.x0, B.y0, B.x1, B.y1) }
  // A light in a joint, on the other side: it comes, lies there dully, goes
  *pulse() { const [x, y] = this.open(), B = blow(x, y, 20 + Math.floor(this.any() * 60), 1, TOP, FOOT, false); yield 40; for (let t = 0; t <= 2100; t += TWELVE) { const k = Math.sin(Math.PI * t / 2100); this.sees(B, {head: this.head, crack: .62, glow: .95 * k * k, dim: true}); yield TWELVE } this.lets(B) }
  // A long joint begins to glow and glows, quite still, like the gap under a door. Then somebody is behind it: a dark piece that comes nearer, goes along to the middle, stands there, goes on, and is further away again. The light on both sides of it never changes
  *passes() {
    const x = 150 + Math.round(8 * this.any()), y = this.note ? JOINTS[14] : JOINTS[11], long = 58, B = slit(x, y, long), way = this.any() < .5 ? 1 : -1, ease = u => u * u * (3 - 2 * u), walk = u => (u <= 0 ? 0 : u >= 1 ? 1 : (Math.floor(u * 3) + ease(u * 3 % 1)) / 3), s = {head: this.head}; yield 40; let was = ""
    for (let t = 0; t <= 9550; t += TWELVE) {          // 0.8 s it comes up, 1 s still, 0.7 s somebody comes near, 1.5 s three steps, 1.25 s they stand, 1.5 s three steps, 0.7 s away, 1.2 s still, 0.9 s out
      const glow = Math.min(1, t / 800, (9550 - t) / 900), dark = Math.min(1, Math.max(0, Math.min((t - 1800) / 700, (7450 - t) / 700))), at = -.5 + .5 * walk((t - 2500) / 1500) + .5 * walk((t - 5250) / 1500), by = dark ? [Math.round(x + way * at * (long - 6)), 17, dark] : null, key = [Math.round(glow * 12), by && by[0], Math.round(dark * 8)].join(); if (key !== was) { was = key; this.sees(B, {...s, glow: glow * .96, by}) } yield TWELVE
    } this.lets(B)
  }
  // It isn't always the fist. Now and then something feels its way along one course, slowly, as if there were a door somewhere: one stone after the other gives a little and goes back, the ones above and below only by a hair and later. Once it stops, for a second, as if it had heard something. It ends at the talisman on the left: its lower edge comes off the wall and falls back
  *feels() {
    const end = CHARMS.length - 1, paper = !this.poses[end].bare && !this.poses[end].burn && this.poses[end].grow === undefined, [x, y] = paper ? [88, JOINTS[12]] : this.open(), way = paper || this.any() < .5 ? -1 : 1, B = blow(x, y - 4, 1, way, TOP, FOOT, "hand"), five = B.outs.filter(o => !o.late), more = B.outs.filter(o => o.late), s = {head: this.head, push: 1, crack: -1, light: .8}, k = u => (u <= 0 || u >= 1 ? 0 : Math.min(1, u * 4, (1 - u) * 2.6) ** .8); if (way < 0) five.reverse(); let was = "", up = 0
    for (let t = 0; t < 9300; t += TWELVE) {
      const w = t < 2900 ? t : t < 3950 ? 2900 : t - 1050; five.forEach((o, i) => { o.k = Math.round(12 * k((w - i * (690 + 60 * (i & 1))) / (2800 + 260 * (i % 3)))) / 12 }); more.forEach((o, i) => { o.k = Math.round(3 * k((w - 1750 - i * 900) / 2300)) / 3 })
      if (Math.abs(t - 4030) < 42) this.crumbs(3, x, B.y, 40); const key = B.outs.map(o => o.k).join(); if (key !== was) { was = key; this.sees(B, s) }
      const lift = !paper || t < 5300 || t > 7300 ? 0 : t < 6100 ? Math.round((t - 5300) / 800 * 4) / 8 : t < 6900 ? .5 : 0; if (lift !== up) { up = lift; this.hangs(end, lift ? {lift, held: true} : {sway: 1}); if (!lift) this.crumbs(2, CHARMS[end].x + 8, CHARMS[end].y + CHARMS[end].long - 4, 14) } else if (t > 7300 && this.poses[end].sway) this.hangs(end, {}); yield TWELVE
    } this.lets(B)
  }
  // One catches fire at a corner. For a while it's only a small flame that seems to go out; then it has caught, and the line runs up, faster and faster. Ash comes off it and falls, the nail stays
  *burns(i) {
    const p = CHARMS[i], small = 4200, long = small + 3600 + p.long * 30, edge = burn => { for (let k = 0; k < 9; k++) { const c = Math.floor(this.any() * p.w), r = p.long - 1 + (p.x < 120 ? c : p.w - 1 - c) * .5 - burn * (p.long + p.w * .5 + 9) + 3; if (r > 0 && r < p.long) return [p.x + c - p.w / 2 + p.lean * r / p.long, p.y - 3 + r] } return null }; let n = 0          // edge: some place on the line that glows
    for (let t = 0; t < long; t += TWELVE, n++) { const k = (t - small) / (long - small), burn = k < 0 ? Math.min(.06, .012 + .048 * t / 900) + .07 * (t / small) ** 1.5 : .13 + .87 * k ** 1.4; this.hangs(i, {burn, t: n}); const hot = burn > .66 && n % 2 === 0, at = (hot || n > 9 && this.any() < (k < 0 ? .1 : .4)) && edge(burn); if (at) this.crumbs(1, at[0], at[1] + 1, 0, hot ? 24 + n % 3 % 2 : 0); yield TWELVE }          // when only a scrap is left, bits of it break off and fall, still glowing
    this.hangs(i, {bare: true}); yield 16
  }
  // Out of the hole of its nail comes blood, it writes the sign, dries, and it's a talisman again
  *grows(i) { const long = 11 * S; for (let t = 0; t < long * .95; t += TWELVE) { this.hangs(i, {grow: .01 + .99 * t / long}); yield TWELVE } this.hangs(i, {}); yield 16 }
  // Ash sails down, dust and crumbs out of a joint drop. All of it is gone before it gets to the buttons. One act for all. far: so wide they come out of a joint; hot: a colour of the fire, until it has gone out
  crumbs(n, x, y, far = 0, hot = 0) {
    for (let i = 0; i < n && this.bits.length < 60; i++) this.bits.push(far ? {x: x + (this.any() - .5) * far, y: y + this.any() * 5, g: .3 + this.any(), w: (this.any() - .5) * .5, c: TONE[4 + Math.floor(this.any() * 3)], end: Math.min(H - FOOT - 3, y + 16 + 34 * this.any())} : {x, y, hot, v: hot ? .5 + this.any() : .33 + .33 * this.any(), k: this.any() * 6, c: TONE[4 + Math.floor(this.any() * 2.4)], end: Math.min(H - FOOT - 3, y + 18 + 50 * this.any())}); if (!this.sails) { this.sails = true; this.act(this.sail(), TWELVE) }
  }
  *sail() { while (this.bits.length) { for (const b of this.bits) { this.marks(b.x - 2, b.y - 2, b.x + 3, b.y + 3); if (b.g) { b.g += .34; b.y += b.g; b.x += b.w } else { b.y += b.v; b.x += .45 * Math.sin(b.y * .22 + b.k); if (b.y > b.end - 7) b.c = TONE[3] } this.marks(b.x - 2, b.y - 2, b.x + 3, b.y + 3) } this.bits = this.bits.filter(b => b.y < b.end); yield TWELVE } this.sails = false }
  // The blows. A dull one, one that lifts the stones, one that nearly gets through and then pushes. In the same picture every nail in the wall jumps by a dot and dust comes out of the joints: that's how one hears it. For that moment the light falls on what comes out, and the seals are dark. Then they hold
  *blows(many = 0) {
    const [x, y] = this.open(), one = this.any(); many ||= one < .2 ? 1 : one < .42 ? 2 : 3; const dim = this.quiet, part = dim ? .5 : 1, B = blow(x, y, 1 + Math.floor(this.any() * 90), 1, TOP, FOOT), s = {head: this.head, push: 0, light: 0, each: [0, 0, 0, 0], crack: 0, gape: 0, glow: 0, blood: 0, dry: 0, dim}
    const near = CHARMS.map((p, i) => [i, Math.hypot(p.x - x, p.y + p.long / 2 - y)]).filter(([i]) => !this.poses[i].bare).sort((a, b) => a[1] - b[1]).map(a => a[0]), shine = CHARMS.map(() => 0), me = this; let nail = 0          // each blow drives the nail of the nearest one out by a dot, and the blood draws it back in
    const shows = () => { this.sees(B, s); for (const i of near) { const lift = Math.round(8 * pull(CHARMS[i], {x, y, push: s.push})) / 8, lit = shine[i] > .3 ? Math.ceil(shine[i] * 2 * part) / 2 : 0, was = this.poses[i], n = (i === near[0] ? Math.round(nail) : 0) + this.loose; if ((was.lift || 0) !== lift || (was.lit || 0) !== lit || (was.nail || 0) !== n) this.hangs(i, {lift, lit, nail: n, held: true}) } }
    const jumps = n => { this.loose = n; this.marks(GONE.x - 2, GONE.y - 2, GONE.x + 3, GONE.y + 4) }
    const knock = (push, light, crack, gape, glow, jolt) => { jumps(1); nail = Math.min(3, nail + (jolt > 1 || !nail ? 1 : 0)); s.push = push; s.light = light * part; s.crack = Math.max(s.crack, crack); s.gape = Math.max(s.gape, gape); s.glow = glow * part; this.shake = [0, jolt]; this.crumbs(Math.round(3 + push * 8), x, B.y - 33, 50 + 40 * push); this.crumbs(Math.round(2 + push * 7), x, B.y + 2, 40 + 40 * push); shows() }
    const ebbs = function* (to, n) { const from = s.push, g = s.glow; s.light *= .3; for (let k = 1; k <= n; k++) { me.shake = [0, k === 1 ? -1 : 0]; if (k === 1) jumps(0); if (k > 1) s.light = 0; s.push = to + (from - to) * (1 - k / n) ** 1.7; s.glow = g * (1 - .75 * k / n); shows(); yield TWELVE } }
    for (const i of near) this.hangs(i, {held: true}); yield 700          // nothing moves any more, no paper, no light. That comes first
    knock(.4, .45, .16, .1, .3, 1); yield 2 * TWELVE; yield* ebbs(.03, 6); yield this.any(620, 1150)
    if (many > 1) { knock(.62, .7, .45, .4, .6, 1); yield TWELVE; knock(.82, .85, .62, .6, .8, 2); yield 2 * TWELVE; yield* ebbs(.2, 7); yield this.any(280, 900) }
    if (many > 2) {
      knock(.85, 1, .72, .8, .9, 1); yield FILM; knock(1, 1, .85, 1, 1, 2); yield TWELVE; this.shake = [0, -1]; shows(); yield TWELVE; this.shake = [0, 0]; jumps(0); shows(); yield 290
      const seals = near.filter(i => CHARMS[i].seal || CHARMS[i].signs); for (let k = 1; k < 6; k++) { s.light = k < 2 ? .4 : 0; s.push = 1 - .34 * (k / 5) ** .7; s.glow = part * (1 - .1 * k); shows(); yield TWELVE } yield 260
      for (let k = 0; k < 36; k++) {          // now it pushes: three times it leans into it, each time it gets further and slips back a little, and each knuckle trembles for itself. One seal after the other lights up, the nearest first
        const n = Math.floor(k / 12), u = k % 12 / 12, much = Math.min(1, u * 1.6) - Math.max(0, u - .8) * 1.4; s.push = .66 + n * .13 + .17 * much; s.each = [0, 1, 2, 3].map(i => (.02 + .035 * s.push * much) * Math.sin(k * 2.1 + i * 1.9)); s.crack = .85 + .15 * k / 36; s.gape = 1 + .12 * n; s.light = part * (.2 + .16 * n + .1 * much); s.glow = part * (.62 + .16 * n + .2 * much)
        seals.forEach((i, n) => { shine[i] = k > 11 + n * 5 ? 1 : 0 }); if (k % 5 === 2) this.crumbs(2, x, k % 2 ? B.y + 3 : B.y - 33, 80); shows(); yield TWELVE
      }
      seals.forEach(i => { shine[i] = 1 }); s.each = [0, 0, 0, 0]; for (const [push, jolt] of [[.8, 1], [.84, 0], [.56, 1], [.6, 0], [.38, 0]]) { this.shake = [0, jolt]; s.push = push; s.light *= .6; s.glow *= .85; shows(); yield 1.5 * TWELVE } this.shake = [0, 0]          // and they press it back, in jerks
    }
    s.light = 0; const from = s.push, open = s.gape, g = s.glow, far = nail; for (let k = 1; k <= 33; k++) { const u = k / 33; nail = far * (1 - u); s.blood = Math.min(1, u * 1.15); s.push = Math.max(0, from * (1 - Math.max(0, u - .25) / .6)); s.gape = open * (1 - u * .9); s.glow = g * Math.max(0, 1 - u * 1.4); near.forEach((i, n) => { if (u > .55 + n * .05) shine[i] = 0 }); shows(); yield TWELVE }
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
    const papers = CHARMS.map((p, i) => ({p, q: this.drawn(i), at: Math.abs(side(p.x, p.y))})).concat(this.note ? [{p: this.note.p, q: this.note.q, at: 0}] : []), cell = new Uint8Array(W * H).fill(255); for (const b of BRICKS) for (let y = Math.max(0, b.y - 1); y < Math.min(H, b.y + b.h + 2); y++) for (let x = Math.max(0, b.x - 1); x < Math.min(W, b.x + b.w + 2); x++) if (cell[y * W + x] === 255 || y >= b.y && x >= b.x) cell[y * W + x] = b.id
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
