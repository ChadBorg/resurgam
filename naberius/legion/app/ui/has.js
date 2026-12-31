// What he has: his old staff, the grand staff or the gauntlet, and which one of the flock gave itself for it. This is the ONE place that says so: everybody asks it, each time anew, and nobody keeps a copy.
// Whenever the app is opened he sits there with his old staff. A few minutes later a coin is thrown (next): either nothing, and it's thrown again some minutes later, or one of the two: he shoots, and has the glove, or his staff tears itself open, and he has the grand one.
// That he KEEPS until the app is closed. Opened again he has his old staff, and so on. The owner's own words: "a chance after a few minutes where it's either one or the other ... it'll then stay it until I close the app and then reopen it."
// Only the picture that decides changes it, the shot or the skull that breaks through. Before it nothing has happened; from that moment on it's his, also when the scene is broken off. It's written down for the page on the other screen, which takes over his cave when the screens change places, and counts for nobody who was opened later.
// So nobody else has a say in it: not the PC, not another device, not an evening before this one. (Up to 2.0.1 he kept it for a day, and all devices told each other.)
// GUN and STAFF: each of these two lines keeps one of his big scenes out, the gun, the bat and the glove (evening.js, fury.js, glove.js), and the staff that becomes the grand one (evening.js, clenches.js). With false nothing of it is fetched, painted, heard, written, told or asked, and chance only knows the other one. With both off he has his old staff whatever is kept.
// The other two big scenes have a line like it: PLAYS in opening.js (he splits the screen) and PLAYS in walled.js (the wall behind the buttons). Each works without the others (scenes.mjs, a test, sees to that)
export const GUN = true
export const STAFF = true
export const BEGUN = GUN || STAFF
export const KINDS = ["staff", "grand", "gauntlet"], FEW = [120e3, 240e3]          // so long until the coin is thrown, after the opening and after each time it said no
// What chance can bring him besides his old staff
export const ENDS = [...(STAFF ? ["grand"] : []), ...(GUN ? ["gauntlet"] : [])]
export const NOBODY = 63          // in the place of the bat: none of them gave itself
const count = (v, from, to) => Number.isSafeInteger(v) && v >= from && v <= to, CLOCK = 60e3          // CLOCK: so far a clock may have been put right in between
// On its first evening (2.0.0, 30 December) a switch in the settings made both screens black, and the first scene went by in there unseen. That one is still owed, until he has got something else. DARK: from when that version was out until the mended one was on
const DARK = [1798676580e3, 1798677960e3]
const reads = k => () => JSON.parse(localStorage.getItem(k)), keeps = k => v => localStorage.setItem(k, JSON.stringify(v)), kept = {load: reads("has"), save: keeps("has"), cast: reads("cast"), casts: keeps("cast")}
export class Has {
  // load, save: {what, bat: its place in ROOST (scene.js) or NOBODY, at: when}. cast, casts: {last, run: which scene he had last and how often in a row}. since: when this page was opened. knows: which of the scenes really are there, evening.js says so when it has their files; null: nobody knows yet, so nothing is thrown
  constructor({load, save, cast = () => null, casts = () => {}, begun = BEGUN, ends = ENDS, now = Date.now, rand = Math.random, since = globalThis.performance?.timeOrigin || 0} = kept) { Object.assign(this, {load, save, cast, casts, begun, ends, now, rand, since, mem: null, play: null, comes: null, coin: 0, knows: () => true}) }
  get on() { return this.begun || !!this.play }
  // The last one that was written down, whenever that was
  get note() { let r = null; try { r = this.load() } catch { /* then only as long as the page lives */ } return r && KINDS.includes(r.what) && count(r.bat, 0, NOBODY) && count(r.at, 0, 1e14) ? r : null }
  get record() { if (this.play) return this.play.r; if (!this.begun || this.mem) return this.mem; const r = this.note; return r && r.at >= this.since && r.at <= this.now() + CLOCK ? r : null }
  get what() { const w = this.record?.what; return this.ends.includes(w) || this.play && KINDS.includes(w) ? w : "staff" }
  get bat() { const b = this.what === "gauntlet" ? this.record.bat : NOBODY; return b === NOBODY ? -1 : b }          // which one is missing, or -1
  // Which scene may come now: "gauntlet", "grand" or null: not yet, or he has had his. What the coin has said stays until it has come. Never the same more than twice in a row. A clock that was put back holds nobody up. Beside this the calendar is asked, which knows the other big scenes
  get may() {
    if (!this.on || !this.knows || this.what !== "staff") return null; const there = this.ends.filter(w => this.knows(w)); if (!there.length) return null
    const v = this.play || this, t = this.now(), few = () => t + FEW[0] + this.rand() * (FEW[1] - FEW[0]); if (there.includes(v.comes)) return v.comes; v.comes = null; if (!v.coin || v.coin - t > FEW[1]) v.coin = few(); if (t < v.coin) return null
    v.coin = few(); const {owed} = this; if (there.includes(owed)) return v.comes = owed; if (this.rand() < .5) return null
    const {last, run} = this.past, can = there.filter(w => there.length < 2 || !(w === last && run > 1)); return v.comes = can[Math.min(can.length - 1, Math.floor(this.rand() * can.length))]
  }
  get owed() { const r = this.play ? null : this.note; return r?.n === 1 && r.what !== "staff" && r.at > DARK[0] && r.at < DARK[1] ? r.what : null }
  get past() { let c = null; if (!this.play) try { c = this.cast() } catch { /* nothing yet */ } return {last: c?.last, run: count(c?.run, 1, 1e9) ? c.run : 0} }
  // In the very picture that decides, and nowhere else. bat: whom the shot hits. From here on it's his
  gets(what, bat = NOBODY) {
    if (!this.on || !this.ends.includes(what)) return this.what; const r = {what, bat, at: this.now()}, {last, run} = this.past; if (this.play) { this.play.r = r; this.play.comes = null; return what }
    this.mem = r; this.comes = null; try { this.save(r); this.casts({last: what, run: last === what ? run + 1 : 1}) } catch { /* the same */ } return what
  }
  // The switch for tests and stills: he has this until pretend() is called without a word. Nothing of it is kept
  pretend(what, bat = 2) { this.play = what == null ? null : {r: what === "staff" ? null : {what, bat: what === "gauntlet" ? bat : NOBODY, at: 0}} }
}
export const has = new Has()
