// When another device's screen opens above, he opens it: when that scene begins and what ends it. What he does in it is in cleaves.js, and that is only fetched when it's wanted.
// The screen above never waits for it. It's another page, and from here nothing is asked of the shell but sounds and the knock in the hand (opening.mjs, a test, sees to that).
// PLAYS: this one line keeps the whole scene out. With false nothing of it is fetched, painted or heard, and the hands are there at once
export const PLAYS = true
import * as eaten from "./eaten.js"
import {RATE} from "./play.js"
import {el, slip} from "./dom.js"
import {fills, WAIT, SHIPS, SWORD} from "./ahead.js"
import {KEEP, SPARE} from "./stage.js"
const {Eaten, W, H, GONE, BARE} = eaten
export const AGAIN = 600e3          // so long after a look he only does the short one
export const AWAY = 12          // so many pictures it takes when somebody touches him: half a second
const ASKS = /^(calling|waking|asking|digits)$/, YES = /^(opening|on)$/, THROUGH = /^(on|again)$/, PATIENCE = 36          // so many moments he has to be in his chair, if he was up
export class Opening {
  constructor(cave, {plays = PLAYS, moves = null, splits = eaten.splits, ships = SHIPS} = {}) { this.cave = cave; this.splits = splits; this.ships = ships; this.laid = new Set(); this.lost = !ships.length; this.asked = []; this.plays = plays; this.moves = moves; this.was = "none"; this.eaten = new Eaten(); this.made = null; if (plays && !moves) import("./cleaves.js").then(m => { this.moves = m }).catch(slip) }
  // Each news of the look comes here first. true: he's at it, and the hands wait until he's nearly through
  sees(s) {
    const before = this.was; this.was = s.state; if (THROUGH.test(before) && !THROUGH.test(s.state)) this.looked(); if (!this.plays) return false
    if (this.on) { if (YES.test(s.state) && !s.asks) { this.louder(s); return !this.over } this.quits(s.state === "again" ? s.words || "The line broke. Trying once more ..." : ""); return false }
    if (ASKS.test(s.state)) this.cave.wakes()          // somebody is asked over there: he's awake by the time they say yes
    if (!ASKS.test(before) || !YES.test(s.state) || s.asks || !this.may()) return false; this.begins(s); return true
  }
  // Only when he sits there or can be back in his chair at once, and only while it costs nobody anything. And only when all of it is there, the file and the recordings: somebody opens another screen the moment the app has started, and then this look goes without him. Half a scene, or a silent one, is worse than none. The same while another big scene lies ready (stage.js, holds), and in the first second after the start, until its file is in: all of it would have to be painted in front of everybody, a quarter of it too late
  may() { const c = this.cave, l = c.life; return !!(this.moves && l && c.stage) && (c.stage.who || "sword") === "sword" && (this.lost || this.painted(c.stage)) && !c.ear?.waits && !(document.hidden || c.covered || c.gone || c.asked || c.low || c.heat > 2 || l.called) }
  // What is remembered of the last look, by the shell's clock: when it ended
  looked() { try { sessionStorage.setItem("looked", Shell.clock()) } catch { /* then it's always the first time */ } }
  get short() { let at = null; try { at = sessionStorage.getItem("looked") } catch { /* as above */ } return at != null && Shell.clock() - at < AGAIN }
  louder(s) { const e = this.cave.ear; e.much = THROUGH.test(s.state) && s.sound !== false ? .6 : 1; e.fires = this.held ? 0 : .55 * e.much }          // the fires go down while he does it, and before the blow the cave holds its breath. And when the one above has a sound of its own, everything of his stays under it
  begins(s) {
    const c = this.cave, l = c.life, me = this, piece = this.short ? this.moves.short : this.moves.whole; this.on = true; this.held = false; this.louder(s); this.waited = 0; this.ready = this.eaten.ready()
    c.act(function* () {
      if (!me.on) return; me.waited = -1; const g = me.g = piece(l); for (;;) { if (l.called) return me.quits(); me.ready?.next().done && (me.ready = null); me.inside = true; let r; try { r = g.next() } finally { me.inside = false } if (!me.on) return; if (r.done) break; for (let i = r.value || 1; i > 0; i--) { yield 1; if (!me.on) return } } me.opens(1)
    })
  }
  // Once in every moment of the cave. He was somewhere else and isn't back yet: then the hands don't wait any longer.
  // Before the blow he holds still (s.split, cleaves.js): in that time the wall and the hands are put up behind the picture, and nobody sees it. From then on he's on a sheet of its own before them, and that is what he splits.
  // s.split counts to the moment in which it opens, s.cut from the blow: in between he glows, and goes with the shadows, and the cut stands over the living picture
  moment() {
    if (!this.on) return; if (this.waited >= 0) { if (++this.waited > PATIENCE) { this.stops(); this.cave.sights() } return }
    const c = this.cave, {split: n, cut: m, holds, sounds} = c.life.s; if (holds && !this.held) { this.held = true; c.ear.fires = 0 } if (n == null) return; if (n >= 0) return this.opens(1)
    try {
      const o = this.over || this.lays(); if (!o.behind) { o.behind = true; o.loud = c.ear.much; for (; !(this.ready ||= this.eaten.ready()).next().done;) { /* what isn't worked out yet */ } c.sights(); c.root.append(o.box) }
      c.paint(true); o.g.drawImage(c.c, 0, 0); if (m >= 0) { const now = o.g.getImageData(0, 0, W, H); this.eaten.cut(m, new Uint32Array(now.data.buffer)); o.g.putImageData(now, 0, 0) } if (m === -1) this.sounds(o.loud, 1, m - n, sounds)
    } catch (e) { slip(e); this.stops(); this.gone(); c.life.sits(); c.sights() }
  }
  // A touch, or a button: it's over within half a second. true: it was meant for him
  touched() { if (this.on) { this.quits(); return true } if (this.over && !this.quick) { this.quick = true; this.hurries(); return true } return false }
  // What there is to be said is there at once, over everything
  quits(words = "") { if (!this.on) return; if (this.waited >= 0) { this.stops(); return this.cave.sights() } this.opens((GONE + 1) / AWAY, words) }
  stops() { const g = this.g; this.on = this.held = false; this.g = null; this.ready = null; this.cave.ear.much = this.cave.ear.fires = 1; if (g && !this.inside) try { g.return?.() } catch (e) { slip(e) } }
  // The sheet before everything. It lies exactly on the cave, dot on dot
  lays() {
    const c = this.cave, o = this.over = {n: 0, each: 1, words: ""}, box = o.box = el("canvas", {class: "opening"}); box.width = W; box.height = H; for (const k of ["width", "height", "left", "bottom"]) box.style[k] = c.c.style[k]
    o.g = box.getContext("2d", {willReadFrequently: true}); o.image = new ImageData(W, H); o.to = new Uint32Array(o.image.data.buffer); box.addEventListener("pointerdown", e => { if (this.touched()) e.stopPropagation() }); return o
  }
  // The cave as it is just now, dot by dot
  takes(o) { const c = this.cave; c.paint(true); o.g.drawImage(c.c, 0, 0); o.from = new Uint32Array(o.g.getImageData(0, 0, W, H).data.buffer.slice(0)) }
  // The picture as it is just now is split, bleeds and burns away from the middle, and behind it everything is as it will be: he sits in his chair and reads, and the hands are there. each: so many moments of it with every picture. When the wall or the keyboard covers him by then he goes back to his book at once and unseen, and only then does his clock stop
  opens(each, words = "") {
    const c = this.cave; for (const r = this.ready || this.eaten.ready(); !r.next().done;) { /* what isn't worked out yet */ } this.quick = each > 1
    try {
      const o = this.over || this.lays(), loud = o.loud ?? c.ear.much; Object.assign(o, {n: 0, each, words}); this.takes(o); this.stops(); const cut = c.life.s.left?.notch; c.life.sits(); if (cut && this.moves?.heals) c.life.run(this.moves.heals(c.life)); if (!this.quick && !this.asked.length) this.sounds(loud, 0, 0); if (!o.behind) c.sights(); this.paints(); c.root.append(o.box); if (words) c.root.append(o.says = el("p", {class: "slab dark opening-says"}, words))
    } catch (e) { slip(e); this.stops(); this.gone(); c.life.sits(); return c.sights() }
    if (this.quick) this.hurries(); c.paint(); if (c.covered) setTimeout(() => { if (c.covered) { c.passes(); c.rests() } }, 0); this.over.due = performance.now(); this.beats()
  }
  // As soon as the other screen is there his cave is silent (sights in below.js). So whatever is heard of the splitting is asked for all at once, each with its moment, and as loud as he was while he did it. ahead: so many moments before the blow. opens: so many after it the picture opens. his: what is heard of him in between (cleaves.js). splits (eaten.js): {n: in which moment after the blow, snd: its name in heard.js, v: how loud, side}
  sounds(much, ahead = 0, opens, his = []) { const e = this.cave.ear, was = [e.much, e.quiet], at = n => Shell.clock() + (n + ahead) * 1000 / RATE; e.much = much; e.quiet = false; try { this.asked = [...his, ...(typeof this.splits === "function" ? this.splits(opens) : this.splits)].map(({n, snd, v = 1, side}) => { const t = at(n); return [t, e.says(snd, v, side, t)] }) } finally { [e.much, e.quiet] = was } }
  // Touched, or it's over: what hasn't been heard yet stays unheard
  hushes() { const now = Shell.clock(); for (const [at, id] of this.asked) if (id != null && at > now) Shell.hush(id, 60); this.asked = [] }
  hurries() { this.hushes(); const o = this.over; if (!o) return; o.each = Math.max(o.each, (GONE + 1 - o.n) / AWAY); if (o.box) o.box.style.pointerEvents = "none" }
  // It has a clock of its own: under the keyboard the cave's stands still
  beats() { const o = this.over; if (!o) return; o.due += 1000 / RATE; this.timer = setTimeout(() => { if (this.over !== o) return; const late = Math.floor((performance.now() - o.due) * RATE / 1000); if (late > 0) { o.due += late * 1000 / RATE } o.n += o.each * (1 + Math.max(0, late)); if (o.n > GONE) return this.gone(); this.paints(); this.beats() }, Math.max(1, o.due - performance.now())) }
  // The fire at the edge lights the wall behind it (walled.js)
  paints() { const o = this.over; this.eaten.paint(o.n, o.from, o.to); o.g.putImageData(o.image, 0, 0); if (o.n >= 0) this.cave.walled?.glows(this.eaten.opens()); this.veils(o.n < BARE && !this.quick) }
  veils(on) { const b = this.cave.hands?.box; if (b) Object.assign(b.style, {transition: on || this.quick ? "" : "opacity .2s linear", opacity: on ? 0 : 1}) }
  gone() { this.hushes(); clearTimeout(this.timer); const o = this.over; this.over = null; this.quick = false; if (o) { this.veils(false); o.box?.remove(); this.cave.walled?.lets([W / 2, 0, W / 2, H]) } const w = o?.says; if (w) setTimeout(() => w.remove(), 1500) }
  // Nobody looks, or the files take this page: nothing of it stays
  ends() { const was = this.on; this.stops(); this.gone(); if (was) { this.cave.life?.sits(); this.cave.sights() } }
  // The look has begun, or is about to: nothing is painted for later now
  get near() { return this.plays && !/^(none|over)$/.test(this.was) }
  // What it needs: its file, which came along with the app, a bite at a time while he reads (ahead.js). When there's nothing to fetch, null. laid: which of the two lie in the store, the short one or the whole one
  // Room is made before it's fetched, so there's never more in the memory than there may be while he reads. lost: a file didn't come, or it's broken. From then on everything is painted here as ever, after what he reads in (below.js, reads), and only what takes long; nobody waits for that, so if a screen is opened before the end of it he does it all the same
  get file() { return this.short ? "sword-short" : "sword" }
  painted(stage) { return this.made === stage && this.laid.has(this.file) }
  wants(stage) { return this.plays && (this.moves || !this.lost) && !this.painted(stage) && !stage.leaving ? this.makes(stage) : null }
  *makes(stage) {
    const {file, short} = this, pins = stage.holds?.("sword") || stage, has = () => { if (this.made !== stage) this.laid = new Set(); this.made = stage; this.laid.add(file) }
    if (!this.lost) { while (stage.tidies?.(KEEP - SPARE - SWORD)) yield WAIT; if (yield* fills(pins, file, this.ships)) { has(); yield* this.eaten.ready() } else this.lost = true; return }
    try { yield* this.eaten.ready(); yield* this.moves.paints(pins, short) } finally { has() }
  }
  // Another big scene gets ready, and there are never the drawings of two at the same time (stage.js, holds): his are painted again when that one is over. If a screen is opened before that he stays in his chair this once (may), and the other scene comes afterwards
  gives() { this.made = null }
}
