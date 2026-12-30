// When his big scene comes, and what ends it: a bat pesters him, he shoots it, and out of its bones his gun becomes the grand staff. What happens in it is in fury.js (the gun) and in fused.js (the staff).
// About once a day at most (has.js, calendar.js). At the end of a round he sits down with the ring still on his hand and his book shut on his lap, and there it begins. When it's over he opens his book and reads on.
// Both halves have a line of their own that keeps them out (PLAYS). If one of the two is missing the other doesn't come either: a shot without an ending, or a staff out of nothing, is worse than an evening on which he only reads.
import {has} from "./has.js"
import {calendar} from "./calendar.js"
import * as E from "./errand.js"
import {el, slip} from "./dom.js"
import {fills, drops} from "./ahead.js"
import {cloud} from "./paint.js"
import {W, H} from "./scene.js"
import {RATE} from "./play.js"
export const AWAY = 12          // so many it takes until nothing of it is seen any more when somebody wants him: half a second
const NONE = /^(none|over)$/, GLOWS = [0xff1c1674, 0xff265ac0, 0xff48a0ff]          // the last three pictures of a dot that burns away: dark red, ember, flame (ABGR, as in ImageData)
export class Evening {
  // gun, staff: the two halves, for a test. Otherwise they're fetched, and only when he may have what they bring
  constructor(cave, {gun = null, staff = null, what = has, days = calendar} = {}) {
    Object.assign(this, {cave, gun, staff, has: what, days, on: false, over: null}); if (!what.on) return
    if (gun && staff) this.comes(); else Promise.all([import("./fury.js"), import("./fused.js")]).then(([g, s]) => { this.gun = g; this.staff = s; this.comes() }).catch(slip)
  }
  // Everything that takes long in it has to be painted before it begins, while he reads: a shot that stutters is worse than none tonight. wants: what the cave does with it, a bite at a time. made: the stage that has it
  wants(stage) { return this.gun?.paints && this.made !== stage && this.there && this.has.may() && this.days.may("gun") ? this.makes(stage) : null }
  *makes(stage) { if (!(yield* fills(stage, "evening"))) yield* this.gun.paints(stage, l => this.staff.fuses(l, {})); this.made = stage }
  get ready() { return !this.gun?.paints || this.made === this.cave.stage }
  get there() { return !!(this.has.on && this.has.ends.length && this.gun?.PLAYS && this.gun.plays && this.staff?.PLAYS) }
  comes() { if (this.there) this.days.comes("gun") }
  // Asked once, at the end of a round. Only while it costs nobody anything
  may() { const c = this.cave, l = c.life; return this.there && !!l && !!c.stage && this.ready && !this.on && !(document.hidden || c.covered || c.low || c.heat > 1 || l.s.away) && !this.wanted() && this.has.may() && this.days.may("gun") }
  // Somebody wants him: something is copied, another device's screen is opening or on, he's called away, or he was touched
  wanted() { const c = this.cave; return !!(this.hurt || c.asked || c.gone || c.life.called || c.plays?.length || !NONE.test(c.look?.state || "none")) }
  // The whole of it, from the moment he sits there with the ring on until he reads again. It's over in the picture in which somebody wants him, wherever it is just then
  *plays() {
    const c = this.cave, l = c.life, me = this; this.on = true; this.shot = false; this.days.began(); let n = 0
    const o = {called: () => me.wanted(), shot: bat => { if (me.shot) return; me.shot = true; me.has.shot(bat) }}, g = (function* () { if (l.s.grand) yield* me.staff.ends(l, o); yield 20; yield* me.gun.plays(l, o); if (!me.shot) return; yield* me.staff.fuses(l, o); yield 20; yield* E.opens(l); yield* E.resumes(l) })()          // the grand one he has from last time burns away first: its light is the ring the gun is made of
    try {
      for (;;) { if (this.wanted()) return this.breaks(l, g, n); const r = g.next(); if (r.done) break; for (let i = r.value || 1; i > 0; i--) { yield 1; n++; if (!this.on) return; if (this.wanted()) return this.breaks(l, g, n) } }
      if (this.shot) this.days.whole("gun"); else l.sits(); Shell.log?.(`evening whole ${n}`)
    } catch (e) { this.on = false; throw e } finally { this.on = this.hurt = false; this.lets() }
  }
  // What was there for it leaves the store again. It comes once a day at most
  lets() { drops(this.cave.stage, "evening"); this.made = null }
  // It's over at once, and he's free in the same picture: from the shot on with the grand staff beside him, before it as if nothing had been. What was seen a moment ago still lies over it and burns away, but only where it isn't as it is now. So nothing hops, and his cave stays as it is
  breaks(l, g, n) {
    this.on = this.hurt = false; let from = null; const c = this.cave, box = el("canvas", {class: "opening"}); try { box.width = W; box.height = H; for (const k of ["width", "height", "left", "bottom"]) box.style[k] = c.c.style[k]; box.style.pointerEvents = "none"; from = this.seen(box) } catch (e) { slip(e) }
    try { g.return?.() } catch (e) { slip(e) } l.sits(); Shell.log?.(`evening broken off ${n}, ${this.shot ? "after" : "before"} the shot`); if (!from || document.hidden || c.covered) return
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
