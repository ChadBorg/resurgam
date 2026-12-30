// When one of his two big scenes comes, and what ends it. THE GUN: a bat pesters him, his ring becomes a gun, he shoots it, and the gun becomes a glove, which stays on his hand. What happens in it is in fury.js (the gun) and in glove.js. THE STAFF: his staff tears itself open in his fist and becomes the grand one, which stays beside his chair (clenches.js).
// Which one, or neither, chance says about once a day (has.js), and when it's quiet enough for it the calendar (calendar.js). When it may come it is what he does instead of his walk, as soon as it's painted and he has read for a little (below.js, reads).
// For the gun he shuts his book, makes the ring out of what he has, goes into the dark with it and is back in his chair a second later (about.js, takes). There it begins. At its end he has his book open in one hand and the glove on the other. The staff begins while he sits there and reads, and he reads on afterwards.
// Has he the glove, it becomes his ring as soon as he shuts his book (ringed.js), and for the staff that ring becomes his old staff first, as after every round. Has he the grand staff, it stands there without its light while he shoots, and burns to the ground when the glove is on his hand.
// Everything in it has a line of its own that keeps it out (PLAYS). If one half of the gun is missing the other doesn't come either: a shot without an ending is worse than an evening on which he only reads. Then chance only knows the other scene.
import {has} from "./has.js"
import {calendar} from "./calendar.js"
import * as E from "./errand.js"
import {el, slip} from "./dom.js"
import {fills, drops} from "./ahead.js"
import {makes} from "./about.js"
import {returns} from "./change.js"
import {cloud} from "./paint.js"
import {ends as falls} from "./fused.js"
import {W, H} from "./scene.js"
import {RATE} from "./play.js"
export const AWAY = 12          // so many it takes until nothing of it is seen any more when somebody wants him: half a second
const NONE = /^(none|over)$/, GLOWS = [0xff1c1674, 0xff265ac0, 0xff48a0ff]          // the last three pictures of a dot that burns away: dark red, ember, flame (ABGR, as in ImageData)
// What had to be painted here for it, by name and packed (stage.js): nearly nothing with the file, up to 16 MB without. It outlives a page nobody looks at and a cave that was taken away, until the scene has come or Android wants its memory back. Without this he'd have to begin anew after every minute in which nobody looked
let kept = null          // {of: which scene, all: name to sheet}
// Whose sheets lie in the store, from the first of them on, also when they aren't all there yet: {of, keys: what was painted here for it}. Never those of both at once, together they'd leave no room for his round
let laid = null
// With the glove on his hand he shuts his book first: that becomes his ring, the ring becomes his old staff as after every round, and he takes the book up again
export function* unrings(l) { l.up = true; yield* E.closes(l); yield* E.lays(l); l.s.wears = false; yield 8; yield* returns(l); yield 20; yield* E.opens(l) }
const FILE = {gauntlet: "evening", grand: "grown"}          // what came along with the app for each of them (ahead.js, make.mjs)
export class Evening {
  // gun, glove, staff: the parts, for a test. Otherwise they're fetched, and only when he may have what they bring. Until all have come, or won't come any more, chance isn't asked: it would only know half of what there is
  constructor(cave, {gun = null, glove = null, staff = null, what = has, days = calendar} = {}) {
    Object.assign(this, {cave, gun, glove, staff, has: what, days, on: false, over: null}); if (!what.on) return; const {ends} = what
    if (gun && glove || staff) return this.comes(); what.knows = null; const gets = (w, name, f) => (ends.includes(w) ? f().then(m => { this[name] = m }).catch(slip) : null)
    Promise.all([gets("gauntlet", "gun", () => import("./fury.js")), gets("gauntlet", "glove", () => import("./glove.js")), gets("grand", "staff", () => import("./clenches.js"))]).then(() => this.comes())
  }
  // Which one may come today, or null? Asked in every moment, and both answers lie on the disk: so it's looked up once a second
  // Another device had one of them in the meantime, and chance says something else now: then what lies there for the first leaves the store before anything else goes in. When it only has to wait, for a stream or because it's hot, it stays
  get due() { const t = Shell.clock(); if (!(Math.abs(t - this.looked) < 1000)) { this.looked = t; if (laid && !this.cave.busy && this.has.knows && this.has.may !== laid.of) this.forgets(); this.yes = this.has.on && this.days.may("gun") && this.has.may || null } return this.yes }
  // Everything that takes long in it has to be painted before it begins, while he reads: a shot that stutters is worse than none tonight. wants: what the cave does with it, a bite at a time. made: the stage that has it, and of: for which of the two
  // First what was kept, then the file that came along with the app (ahead.js), then whatever is still missing, and his way to the ring. A mistake in it: then it doesn't come, and he gets up as on every other day
  part(w) { return w === "gauntlet" ? this.gun : this.staff }
  wants(stage) { const w = this.due; return w && this.part(w)?.paints && !this.painted(w, stage) ? this.makes(stage, w) : null }
  painted(w, stage) { return this.made === stage && (this.of ?? w) === w }
  *makes(stage, w) {
    try {
      laid ||= {of: w, keys: new Set()}; const mine = laid.keys, eye = Object.assign(Object.create(stage), {drawn(key, ...a) { mine.add(key); return stage.drawn(key, ...a) }}); let n = 0
      if (kept) for (const [key, p] of kept.all) { stage.takes(key, p); stage.needs(key); if (++n % 40 === 0) yield }
      if (!(yield* fills(stage, FILE[w]))) yield* w === "gauntlet" ? this.gun.paints(eye, this.glove.wears) : this.staff.paints(eye); if (w === "gauntlet") yield* makes(eye, this.cave.life, true); else if (this.cave.life.s.wears) yield* makes(eye, this.cave.life, true, unrings)
      if (mine.size) kept = {of: w, all: new Map([...kept?.all || [], ...[...mine].map(k => [k, stage.kept.get(k)]).filter(([, p]) => p)])}; this.made = stage; this.of = w
    } catch (e) { this[w === "gauntlet" ? "gun" : "staff"] = null; this.looked = null; throw e }
  }
  get ready() { return this.prepared(this.due) }
  prepared(w) { return !this.part(w)?.paints || this.painted(w, this.cave.stage) }
  // Is all of it there? Chance asks this as well (has.js, knows). STANDIN: a file that only stands in for the real one, so that others can go on with their work. With one of those it never comes
  there(w) { return !!(w === "gauntlet" ? this.gun?.PLAYS && this.gun.plays && this.glove?.PLAYS && this.glove.wears && !this.glove.STANDIN : w === "grand" && this.staff?.PLAYS && this.staff.bursts && !this.staff.STANDIN) }
  comes() { this.has.knows = w => this.there(w); this.looked = null; if (this.has.ends.some(w => this.there(w))) this.days.comes("gun") }
  // Asked before he gets up for it, and once more when he sits there with the ring. Only while it costs nobody anything. w: which one it is
  may(w) { const c = this.cave, l = c.life, is = this.has.on && !!this.has.knows && this.has.may; return !!is && (w ?? is) === is && this.there(is) && !!l && !!c.stage && this.prepared(is) && !c.ear?.waits && !this.on && !(document.hidden || c.covered || c.low || c.heat > 1 || l.s.away) && !this.wanted() && this.days.may("gun") }
  // Somebody wants him: something is copied, another device's screen is opening or on, he's called away, or he was touched
  wanted() { const c = this.cave; return !!(this.hurt || c.asked || c.gone || c.life.called || c.plays?.length || !NONE.test(c.look?.state || "none")) }
  // The shot, or the skull that breaks through: in this picture it's his, and it's written down (has.js). bat: whom he has shot
  gives(w, bat) { if (this.shot) return; this.shot = true; this.has.gets(w, bat); if (bat != null) this.cave.life.gave.push(bat) }
  // The gun, from the moment he sits there with the ring on until he reads again. The glove leaves him with the open book, and has turned the first page of it already
  *shoots(l) {
    l.s.wears = false; yield 20; yield* this.gun.plays(l, {called: () => this.wanted(), shot: bat => this.gives("gauntlet", bat ?? undefined), next: this.glove.wears}); if (this.shot) yield* E.resumes(l)
  }
  // The staff, from his open book back to it
  *grows(l) {
    if (l.s.wears) { yield* unrings(l); yield* E.resumes(l); yield 60 }
    yield* this.staff.bursts(l, {called: () => this.wanted(), on: () => this.gives("grand")})
  }
  // One of the two, w, to its end. It's over in the picture in which somebody wants him, wherever it is just then
  *plays(w = "gauntlet") {
    const c = this.cave, l = c.life; this.on = true; this.shot = false; this.days.began(); let n = 0; const g = w === "gauntlet" ? this.shoots(l) : this.grows(l)
    try {
      for (;;) { if (this.wanted()) return this.breaks(l, g, n); const r = g.next(); if (r.done) break; for (let i = r.value || 1; i > 0; i--) { this.keeps(l, w); yield 1; n++; if (!this.on) return; if (this.wanted()) return this.breaks(l, g, n) } }
      if (this.shot) this.days.whole("gun"); else l.sits(); Shell.log?.(`${FILE[w]} whole ${n}`)
    } catch (e) { this.on = false; throw e } finally { this.on = this.hurt = false; this.looked = null; if (this.shot) this.forgets() }
  }
  // The glove is on his hand, as small as he wears it from now on. If the grand staff still stands beside him it has had its time
  keeps(l, w) { const {s} = l; if (w !== "gauntlet" || !this.shot || s.wears || !s.iron || s.iron.crush || s.near) return; s.wears = true; if (s.grand) l.run(falls(l, true), "falls"); else s.gone_staff = true }
  // It has come, or won't come today after all, or Android wants its memory: what was painted for it leaves the store again
  forgets() { const s = this.cave.stage, mine = [...laid?.keys || [], ...kept?.all.keys() || []]; if (mine.length) s?.drops(mine); for (const f of Object.values(FILE)) drops(s, f); kept = laid = this.made = this.of = null }
  // It's over at once, and he's free in the same picture, with what he has now, and that's what he had before unless it was decided already (ringed.js, matches). What was seen a moment ago still lies over it and burns away, but only where it isn't as it is now. So nothing hops, and his cave stays as it is
  breaks(l, g, n) {
    this.on = this.hurt = false; let from = null; const c = this.cave, box = el("canvas", {class: "opening"}); try { box.width = W; box.height = H; for (const k of ["width", "height", "left", "bottom"]) box.style[k] = c.c.style[k]; box.style.pointerEvents = "none"; from = this.seen(box) } catch (e) { slip(e) }
    try { g.return?.() } catch (e) { slip(e) } l.sits(); Shell.log?.(`big scene broken off ${n}, ${this.shot ? "and it is his" : "nothing has happened"}`); if (!from || document.hidden || c.covered) return
    try { c.paint(); const now = this.seen(box), image = new ImageData(W, H), to = new Uint32Array(image.data.buffer), when = new Uint8Array(W * H); for (let i = 0; i < when.length; i++) if (from[i] !== now[i]) when[i] = 1 + Math.floor((AWAY - 1) * Math.min(.999, Math.max(0, 1.7 * cloud(i % W * .09, Math.floor(i / W) * .09) - .35))); this.over = {box, n: 0, from, to, image, when, due: performance.now(), g: box.getContext("2d")}; this.lays(); c.root.append(box); this.beats() } catch (e) { slip(e); this.gone() }
  }
  seen(box) { const g = box.getContext("2d", {willReadFrequently: true}); g.drawImage(this.cave.c, 0, 0); return new Uint32Array(g.getImageData(0, 0, W, H).data.buffer.slice(0)) }
  lays() { const {n, from, to, when, image, g} = this.over; for (let i = 0; i < to.length; i++) { const left = when[i] - n; to[i] = left <= 0 ? 0 : left < 4 && n ? GLOWS[left - 1] : from[i] } g.putImageData(image, 0, 0) }
  beats() { const o = this.over; o.due += 1000 / RATE; this.timer = setTimeout(() => { if (this.over !== o) return; const late = Math.max(0, Math.floor((performance.now() - o.due) * RATE / 1000)); o.due += late * 1000 / RATE; o.n += 1 + late; if (o.n >= AWAY) return this.gone(); this.lays(); this.beats() }, Math.max(1, o.due - performance.now())) }
  gone() { clearTimeout(this.timer); const o = this.over; this.over = null; o?.box.remove() }
  // A touch while he's at it: it was meant for him, and it's over
  touched() { if (!this.on) return false; if (!this.hurt) Shell.feel?.("tap"); this.hurt = true; return true }
  // Nobody looks, or the files take this page: nothing of it stays
  ends() { const was = this.on; this.on = this.hurt = false; this.gone(); if (was) this.cave.life?.sits() }
}
