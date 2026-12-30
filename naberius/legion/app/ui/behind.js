// What stands behind the buttons while another device's screen is looked at: an old brick wall with a few talismans on it. Now and then a draught, a paper that burns and grows back out of blood.
// And somebody is behind it. They strike, lightly here and there, hard every few minutes, and each time the wall has more cracks. After about five minutes an arm breaks through. His ring drags it back, blood closes the hole, and it begins anew.
// The blows are drawn beforehand and lie in punch.bin (see punch.js); draught, fire and papers are made here.
// It lives beside a stream, so it costs nothing while nothing happens: no clock runs, there's only one alarm for whatever comes next. Whatever moves says itself when it wants its next picture, and only the piece it has touched is painted.
import {grain, soft} from "./paint.js"
import {W, H, TONE, BRICKS, GONE, lays} from "./bricks.js"
import {CHARMS, NOTE, charm, palette} from "./charms.js"
import {FROM, UNTIL, opens, lays as laid} from "./punch.js"
import {BLOOD, RED} from "./stone.js"
export const TOP = 30, FOOT = 30, LOW = H - 23          // so many rows at the top and at the foot belong to the buttons: painted once and never again
const S = 1000, EIGHT = 125, TWELVE = 84, FILM = 42, DARK = new Map(TONE.map((c, i) => [c, TONE[Math.max(0, i - 2)]])), darker = c => DARK.get(c) ?? c, tilted = down => Math.min(.09, down * .004)
// The help rolled up. rolled: where its roll begins and how thick it is; it gets thinner the more paper it has given away. roller: one dot of it, a across, j down. The light runs over it once, along it lies the loose edge; at the right one looks into it, and its turns never end flush
const rolled = (q, part) => [Math.round(9 + part * (q.h - 24)), Math.round(4 + .15 * q.h * Math.sqrt(1 - part))], ROUND = [5, 6, 7, 6, 5, 5, 4, 3, 2, 3]
const roller = (a, j, D, x0, x1) => {
  const u = (j + .5) / D, rx = Math.max(1.4, D * .24), e = (a - x1 + rx) / rx, f = 2 * u - 1, d = Math.hypot(e, f); if (d <= 1.04 && D > 5) return d > .78 ? (f < .25 ? 6 : 4) : d > .56 ? 2 : d > .36 ? (f < 0 ? 3 : 5) : 1
  if (e > 0 || a < x0 - (u > .3 && u < .74 ? 2 : u > .12 && u < .9 ? 1 : 0) + (soft(j * .8, D) > .6 ? 1 : 0)) return 0; const edge = Math.round(D * .66 + 1.6 * (soft(a * .16, 7) - .5) + (grain(a >> 2, 9) > .8 ? 1 : 0)); return D > 6 && j === edge ? 1 : Math.max(1, ROUND[Math.floor(u * 10)] - (soft(a * .05 + 5, 3) > .6 && u < .6 ? 1 : 0) - (grain(a >> 1, j + 40) > .95 ? 1 : 0) + (D > 6 && j === edge - 1 ? 1 : 0))
}
// How the wall is shoved by a blow, picture by picture, as in the drawn scenes: the papers on it go along. WILD: each of them swings a little differently
const LIGHT = [[1, 0], [1, 1], [-1, 0], [-1, 0], [0, 0]], BIG = [[4, 2], [4, 1], [-3, -1], [-3, -1], [-2, 0], [2, 1], [2, 0], [1, 0], [-1, 0], [-1, 0], [0, 0]], WILD = CHARMS.map((p, k) => .8 + .4 * grain(k, 3))
export class Behind {
  constructor(root, seed = Date.now() % 1e6) {
    const c = this.canvas = document.createElement("canvas"); c.width = W; c.height = H; c.className = "behind"; c.style.cssText = "position:absolute;image-rendering:pixelated;pointer-events:none"; root.append(c); this.at = c.getContext("2d")
    Object.assign(this, {seed, n: 0, now: 0, acts: [], quiet: false, head: "box", bits: [], scars: [], poses: [], rests: [], dirty: [], struck: null, wounds: 0, arm: Infinity, tells: false, jolt: [0, 0], off: false, old: null, melt: 1, book: null, touch: -1e9, big: "", bare: null, note: null, help: true, paper: NOTE, words: null, rim: null})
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
    if (!this.dirty.length || !this.lay) return; let list = this.dirty.map(d => d.map(Math.round)); this.dirty = []
    if (list.some(d => d[1] <= 0 && d[3] >= H)) { this.part(0, 0, W, H); return this.at.putImageData(this.image, 0, 0) }
    list = list.map(d => [Math.max(0, d[0]), Math.max(TOP + 1, d[1]), Math.min(W, d[2]), Math.min(LOW, d[3])]).filter(d => d[0] < d[2] && d[1] < d[3]); const touch = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], both = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])], out = []
    for (let d of list) { for (let again = true; again;) { again = false; for (let i = out.length - 1; i >= 0; i--) if (touch(d, out[i])) { d = both(d, out[i]); out.splice(i, 1); again = true } } out.push(d) }          // pieces that touch become one
    for (const d of out) { this.part(...d); this.at.putImageData(this.image, 0, 0, d[0], d[1], d[2] - d[0], d[3] - d[1]) }
  }
  part(x0, y0, x1, y1) {
    const {pix, wall: t, struck: B, colours: P} = this, tells = this.tells; for (let y = y0; y < y1; y++) { const h = B && y >= FROM && y < UNTIL ? this.book.hues : null; for (let x = x0, k = y * W + x0; x < x1; x++, k++) pix[k] = h ? h[B[k]] : TONE[t[k]] }
    if (!tells) for (const [i, j, v] of GONE.nail) { const x = GONE.x + i, y = GONE.y + j; if (x >= x0 && x < x1 && y >= y0 && y < y1) pix[y * W + x] = P[v] }
    if (!tells) for (const s of this.scars) for (const [x, y] of s.way) if (x >= x0 && x < x1 && y >= y0 && y < y1) pix[y * W + x] = s.c
    if (!tells) for (let i = 0; i < CHARMS.length; i++) {          // while the arm is there the papers are in the picture already: it tears them
      const p = CHARMS[i]; if (p.x + 32 < x0 || p.x - 32 > x1 || p.y - 18 > y1 || p.y + p.long + 14 < y0) continue; const q = this.drawn(i), X = q.x + this.jolt[0], Y = q.y + this.jolt[1], a0 = Math.max(0, x0 - X), a1 = Math.min(q.w, x1 - X)
      for (let b = Math.max(0, y0 - Y); b < q.h && Y + b < y1; b++) for (let a = a0; a < a1; a++) { const v = q.dots[b * q.w + a]; if (!v) continue; const k = (Y + b) * W + X + a; pix[k] = v === 14 ? darker(pix[k]) : P[v] }
    }
    if (this.note) {          // the help: rolled up it's still a roll. When it falls the air gets under it: one side sinks first and a bend runs through it
      const {q, part, down, short = 0} = this.note, [from, thick] = part < 1 ? rolled(q, part) : [q.h, 0], end = from + thick, tilt = tilted(down) * (part < 1 ? .6 : 1); for (let y = Math.max(y0, q.y + down - 9); y < Math.min(y1, q.y + down + end + 12); y++) for (let x = Math.max(x0, q.x - 5); x < Math.min(x1, q.x + q.w + 5); x++) {
        const a = down ? x - q.x - Math.round((part < 1 ? 0 : Math.min(3, down * .15)) * Math.sin((y - q.y - down) * .11 - down * .09)) : x - q.x, b = down ? y - q.y - down - Math.round((a - q.w / 2) * tilt + (part < 1 ? 0 : 1.5) * Math.sin(a * .06 + down * .1)) : y - q.y + (y - q.y > q.h - 26 ? short : 0); if (a < 0 || a >= q.w || b < 0 || b >= end + (part < 1 ? 4 : 0)) continue; let v = b < from ? q.dots[b * q.w + a] : roller(a, b - from, thick, 14, q.w - 14); if (part < 1 && !v && b > from + 2 && roller(a - 2, b - from - 4, thick, 14, q.w - 14)) v = 14; if (!v) continue; const k = y * W + x; pix[k] = v === 14 ? darker(pix[k]) : P[v]
      }
    }
    if (this.rim) {          // the light of the fire beside it: on what's light more, in the joints none, and gone after eight dots
      const {left, right, heat = 1} = this.rim, R = RED[this.head] || RED.box; for (let y = y0; y < y1; y++) if (left[y] + right[y]) for (const [e, way] of [[W / 2 - left[y], 1], [W / 2 - 1 + right[y], -1]]) for (let q = 0; q < Math.min(8, left[y] + right[y]); q++) { const x = e + way * q; if (x < x0 || x >= x1) continue; const k = y * W + x, c = pix[k], v = Math.round(heat * ((c & 255) * 3 + (c >> 8 & 255) * 6 + (c >> 16 & 255)) / 110 * (1 - q / 8)); if (v > 0) pix[k] = R[Math.min(4, v)] }
    }
    if (!tells) for (const b of this.bits) { const x = Math.round(b.x), y = Math.round(b.y); if (x >= x0 && x < x1 && y >= y0 && y < y1) pix[y * W + x] = b.hot && y < b.end - 7 ? P[b.hot] : b.c }
    if (this.old) for (let y = y0; y < y1; y++) for (let x = x0, k = y * W + x0; x < x1; x++, k++) if (grain(x, y) >= this.melt) pix[k] = this.old[k]          // a scene that was broken off gives way to the calm wall, dot by dot
  }
  // ---- time. Each act is a generator that gives how many ms until its next picture. All of them keep to the same beat of 24 a second, so what moves at the same time is one picture. It stands still while nobody can see it
  act(gen, wait = 0) { const a = {gen, due: Math.ceil((this.now + wait) / FILM) * FILM}; this.acts.push(a); this.goes(); return a }
  to(time) {          // everything that's due until then, in its order
    for (let n = 0; n < 400; n++) { let a = null; for (const b of this.acts) if (b.due <= time && (!a || b.due < a.due)) a = b; if (!a) break; this.now = Math.max(this.now, a.due); const r = a.gen.next(); if (r.done) { const k = this.acts.indexOf(a); if (k >= 0) this.acts.splice(k, 1) } else a.due = FILM * Math.max(Math.floor(a.due / FILM) + 1, Math.round((a.due + r.value) / FILM)) } this.now = Math.max(this.now, time); this.paints()
  }
  goes() {          // whoever has slept or was held up goes on from where they were and doesn't catch up
    clearTimeout(this.timer); this.timer = 0; if (this.film || this.under || !this.lay || document.hidden || !this.acts.length) return; let due = Infinity; for (const a of this.acts) due = Math.min(due, a.due); const now = performance.now(); if (this.began === undefined) this.began = now - this.now
    this.timer = setTimeout(() => { this.timer = 0; if (performance.now() - this.began > due + 2 * S) this.began = performance.now() - due; this.to(performance.now() - this.began); this.goes() }, Math.max(1, due + this.began - now))
  }
  stands() { clearTimeout(this.timer); this.timer = 0; if (this.began !== undefined) this.now = Math.max(this.now, Math.min(performance.now() - this.began, ...this.acts.map(a => a.due))); this.began = undefined }
  // ---- what the others call
  shows({cut = null, head = "box"} = {}) {
    if (!this.lay || this.lives) return; this.lives = true; this.head = head; this.colours = palette(head); this.big = ""; this.last = -1; this.touch = -1e9; if (cut) { this.act(this.heals(cut)); this.act(this.draught(Math.sign(cut[2] - cut[0])), 900) }
    this.bare = null; this.poses.forEach((o, i) => { if (o.bare) this.act(this.grows(i), 20 * S) }); this.act(this.air(), 14 * S); this.act(this.fire(), 45 * S); this.act(this.strikes(), 7 * S)          // the first of each comes sooner than they do later on: whoever has just come should see that it lives
    if (!this.book) (this.opens || opens)().then(b => { if (this.lives) this.book = b }, e => this.fails?.(e))          // without them it's only a wall
  }
  // Somebody plays over there: they strike half as often. A finger on the field: nothing hard happens now
  plays(on) { this.quiet = !!on }
  // Something lies over all of it (the keyboard): nobody looks, so its clock stands still
  sleeps(on) { this.under = !!on; if (on) this.stands(); else this.goes() }
  touched() { this.touch = this.began === undefined ? this.now : performance.now() - this.began }
  // What has hung before the wall burns away from the middle to both sides, and its fire lights the stones along its edge. left, right: how many dots are open already in each row, counted from the middle; heat: how strong. null when it's over. His own sign is the first thing one sees in the gap: it shines while the fire passes, once
  glows(rim) { if (!this.lay) return; for (const o of [this.rim, rim]) if (o) for (let y = TOP; y < LOW; y += 32) for (const [far, way] of [[o.left, -1], [o.right, 1]]) { let a = W, b = 0; for (let k = y; k < Math.min(LOW, y + 32); k++) if (o.left[k] + o.right[k]) { a = Math.min(a, far[k]); b = Math.max(b, far[k]) } if (a <= b) { const x = [W / 2 + way * (a - 9), W / 2 + way * (b + 1)]; this.marks(Math.min(...x), y, Math.max(...x), y + 32) } } this.rim = rim; const i = CHARMS.findIndex(p => p.stays), n = rim ? rim.left[68] + rim.right[68] : 0, lit = n < 4 || n > 150 ? 0 : n < 16 || n > 90 ? .5 : .8; if ((this.poses[i].lit || 0) !== lit) this.hangs(i, {lit}); this.paints() }
  // The paper with the help on it: it unrolls, and when it isn't needed any more it drops off its nail. The arm never lies over words: if it's there just now, it's gone at once. paper: NOTE or LIST from charms.js; if another one hangs there, that one drops first
  helps(on, paper = this.paper) { on = !!on; if (on === this.help && paper === this.paper) return; this.help = on; if (on && this.tells) this.off = true; if (!this.lay) { this.paper = paper; return } this.acts = this.acts.filter(a => a !== this.hangsHelp); this.hangsHelp = this.act(this.changes(on, paper)) }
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
  hush() { if (!this.lay || !this.lives) return; this.lives = this.off = false; this.acts.length = 0; this.stands(); this.act(this.calms()) }
  *calms() {
    this.bits = []; this.sails = false; if (this.struck) { yield* this.melts(); this.scars = []; return } for (let k = 0; k < 4; k++) {
      const end = k === 3; if (end) this.scars = []
      this.poses.forEach((o, i) => { if (o.burn) this.hangs(i, end ? {bare: true} : {...o, burn: Math.min(1, o.burn + .3)}); else if (o.grow !== undefined) { if (end) this.hangs(i, o.grow > .8 ? {} : {bare: true}) } else if (!o.bare) this.hangs(i, end ? {} : {sway: Math.trunc((o.sway || 0) / 2), lift: (o.lift || 0) / 3, fold: o.fold, much: (o.much || 0) / 2}) }); this.marks(0, TOP + 1, W, H - FOOT); yield 42
    }
  }
  hides() { this.stands(); this.book = this.struck = this.old = null; this.wounds = 0; this.arm = Infinity; this.tells = this.off = false; this.jolt = [0, 0]; if (this.words) Object.assign(this.words.style, {visibility: "", clipPath: "", transform: ""}); this.acts.length = 0; this.lives = this.lay = this.sails = false; this.rests = []; this.poses = []; this.dirty = []; this.note = this.rim = this.image = this.pix = this.wall = this.bare = null; this.bits = []; this.scars = []; this.at.clearRect(0, 0, W, H) }
  gone() { this.hides(); document.removeEventListener("visibilitychange", this.seen); this.canvas.remove() }
  // ---- what happens on it. Of the great ones there's never more than one at a time
  // free: nothing hard happens while a finger is on the field, and the arm comes only when no paper with help hangs there and every talisman is in its place
  free(name) { return !this.big && (name !== "big" && name !== "breaks" || this.now - this.touch >= 3 * S) && (name !== "breaks" || !this.note && !this.help && this.bare === null && this.poses.every(p => !p.burn && !p.bare && p.grow === undefined)) }
  *turn(name, play) { while (!this.free(name)) yield this.any(3, 7) * S; this.big = name; yield* play(); this.big = "" }
  *air() { for (;;) { if (!/big|breaks/.test(this.big)) yield* this.draught(this.any() < .5 ? 1 : -1); yield this.any(24, 48) * S } }
  *fire() {
    for (;;) {
      let i = 0; yield* this.turn("fire", () => { const can = CHARMS.map((p, k) => k).filter(k => !CHARMS[k].stays && k !== this.last); i = this.last = can[Math.floor(this.any() * can.length)]; return this.burns(i) }); this.bare = i; for (const till = Math.min(this.now + this.any(60, 170) * S, Math.max(this.now, this.arm - 25 * S)); this.now < till;) yield 5 * S
      yield* this.turn("fire", () => this.grows(i)); this.bare = null; yield this.any(110, 180) * S; while (this.arm - this.now < 60 * S) yield 10 * S          // the arm wants every paper in its place
    }
  }
  // One round: light blows here and there, a hard one after about two minutes and one after about three and a half, and after about five the arm. Then the wall has closed, and it begins anew. While somebody plays all of it takes twice as long
  *strikes() {
    while (!this.book) yield S; for (let n = 0; ; ) {
      const all = this.any(270, 330), marks = [all * this.any(.34, .42), all * this.any(.64, .74), all]; let t = 0, first = !this.struck
      for (const [i, end] of marks.entries()) {
        for (;;) { const left = end - t, wait = Math.max(0, Math.min(left, first ? this.any(1, 6) : this.any(9, 34))); first = false; for (let k = 0; k < wait; k += 5) yield Math.min(5, wait - k) * S * (this.quiet ? 2 : 1); t += wait; this.arm = this.now + (all - t) * S * (this.quiet ? 2 : 1); if (left - wait < 5) break; const v = n++ % 3; yield* this.turn("light", () => this.knocks(`light${this.wounds || 1}${v}`, 1.6 * (1 + v % 2 * .3), 0)); t += 2.2 }
        if (i < 2) { yield* this.turn("big", () => this.knocks("big" + (i + 2), 7 + i, .6 + .2 * i)); t += 4 } else { yield* this.turn("breaks", () => this.breaks()); this.arm = Infinity }
      }
    }
  }
  // Lays one of the drawn scenes down, picture by picture. each: what else happens in a moment
  *plays_(name, each) {
    let t = 0; for (const {stays, touched} of laid(this.book, name, this.struck ||= new Uint8Array(W * H))) { for (const b of touched) this.marks(...b); for (let k = 0; k < stays; k++) { if (this.off) return; each?.(t); this.onStrike?.(name, t / 24, (t + 1) / 24); t++; yield FILM } }
  }
  // A blow from behind: the wall jumps, and the papers swing on long after the stone has come to rest. The ones that burn or are missing stay as they are
  *knocks(name, much, lift) {
    const big = name.startsWith("big"), jolts = big ? BIG : LIGHT, side = name.endsWith("1") && !big ? -1 : 1, was = CHARMS.map(() => ""); this.wounds = +name[big ? 3 : 5]; let old = ""
    yield* this.plays_(name, n => {
      const [x, y] = jolts[Math.min(n, jolts.length - 1)], jolt = `${x},${y}`, T = (n < 10 ? n : n & ~1) / 24; this.jolt = name === "big3" && n < 2 ? [x + 1, y + 1] : [x * side, y]
      CHARMS.forEach((p, i) => { const o = this.poses[i], free = !o.burn && !o.bare && o.grow === undefined; if (!free) { if (jolt !== old) this.hangs(i, o.q ? o : {...o}); return } const sway = Math.round((i % 2 ? -1 : 1) * much * WILD[i] * Math.exp(-1.5 * T) * Math.cos(7.5 * T + i * .6)), up = Math.round(8 * lift * Math.exp(-2.4 * T)) / 8, key = `${sway},${up},${jolt}`; if (key !== was[i]) { was[i] = key; this.hangs(i, {sway, lift: up, held: true}) } }); old = jolt
    }); this.jolt = [0, 0]; CHARMS.forEach((p, i) => { if (this.poses[i].held) this.hangs(i, {}) })
  }
  // The arm. The papers are in these pictures already. When it's broken off the wall is calm again in four pictures
  *breaks() { this.tells = true; this.bits = []; yield* this.plays_("breaks"); if (this.off) { this.off = false; yield* this.melts() } else this.calm(1); this.tells = false; this.marks(0, FROM, W, UNTIL) }
  // The bare wall as it stands after so many hard blows, without papers: those hang there by themselves
  calm(wounds) { this.wounds = wounds; for (const _ of laid(this.book, "rest" + wounds, this.struck)); }
  // Whatever goes on just now gives way to the wall at rest, dot by dot
  *melts() {
    this.old = this.pix.slice(); if (this.tells) this.wounds = 1; this.tells = false; this.jolt = [0, 0]; this.poses.forEach((o, i) => { this.poses[i] = o.bare || o.burn || o.grow < .8 ? {bare: true} : this.rests[i] ||= {} }); if (this.struck && this.wounds) this.calm(this.wounds); for (const k of [.3, .6, .85, 1]) { this.melt = k; if (k === 1) this.old = null; this.marks(0, TOP + 1, W, LOW); yield FILM } this.melt = 1
  }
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
  // The cut they came through closes: blood out of the stone from both ends, it dries, it's gone
  *heals([x0, y0, x1, y1]) {
    const way = [], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const u = i / n, x = Math.round(x0 + (x1 - x0) * u), y = Math.round(y0 + (y1 - y0) * u); if (y > TOP && y < H - FOOT) { way.push([x, y, u]); if (Math.abs(u - .5) < .34 && soft(i * .3, 5) > .35) way.push([x, y + 1, u]) } }
    const black = {way, c: TONE[0]}, red = {way: [], c: BLOOD[1]}, all = () => this.marks(0, TOP + 1, W, H - FOOT); this.scars.push(black, red); all(); yield 1600; for (let k = 1; k <= 20; k++) { red.way = way.filter(p => Math.abs(p[2] - .5) > .5 - k / 40); all(); yield 160 }
    red.c = BLOOD[0]; black.way = []; all(); yield 2400; for (let k = 0; k < 3; k++) { red.way = red.way.filter(p => grain(p[0], p[1] + k * 17) > .45); all(); yield 900 } this.scars = this.scars.filter(s => s !== red && s !== black); all()
  }
  // The way back: somebody comes through from behind, along the line. One yield a moment, 24 a second
  *falls({cut: [x0, y0, x1, y1]}) {
    if (!this.lay) return; this.acts.length = 0; this.stands(); this.lives = false; const n = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / n, uy = (y1 - y0) / n, side = (x, y) => (x - x0) * uy - (y - y0) * ux, along = (x, y) => (x - x0) * ux + (y - y0) * uy, stone = Uint32Array.from(this.wall, (v, k) => (this.struck && k >= FROM * W && k < UNTIL * W ? this.book.hues[this.struck[k]] : TONE[v])), P = this.colours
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
