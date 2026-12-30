// What he has: his old staff, the grand staff or the gauntlet, and which one of the flock gave itself for it. This is the ONE place that says so: everybody asks it, each time anew, and nobody keeps a copy.
// Chance decides, about once a day (next), and what it brings him STAYS until it's thrown again: he shoots, and has the glove. Or his staff tears itself open, and he has the grand one. Or neither, and he has his old staff again, unseen, between two openings.
// Only the picture that decides changes it, the shot or the skull that breaks through, and it writes one record, whole. Before it nothing has happened; from that moment on it's his, also when the scene is broken off or the app ends. No record: the old staff, and the flock is whole.
// All devices tell each other their records (/has, see Has in legion.py), and of two the later one counts. So those that were apart end up with the same one, and because a record names one bat only one is ever missing.
// GUN and STAFF: each of these two lines keeps one of his big scenes out, the gun, the bat and the glove (evening.js, fury.js, glove.js), and the staff that becomes the grand one (evening.js, clenches.js). With false nothing of it is fetched, painted, heard, written, told or asked, and chance only knows the other one. With both off he has his old staff whatever is kept.
// The other two big scenes have a line like it: PLAYS in opening.js (he splits the screen) and PLAYS in walled.js (the wall behind the buttons). Each works without the others (scenes.mjs, a test, sees to that)
export const GUN = false
export const STAFF = false
export const BEGUN = GUN || STAFF
export const KINDS = ["staff", "grand", "gauntlet"], DAY = 20 * 3600e3, WAIT = 60e3          // DAY: from one shot to the next, on whatever device. WAIT: so long a PC that answered and didn't take it is left alone
// What chance can bring him besides his old staff
export const ENDS = [...(STAFF ? ["grand"] : []), ...(GUN ? ["gauntlet"] : [])]
export const NOBODY = 63          // in the place of the bat: none of them gave itself. All devices have always taken this number
// {n: how often it has been thrown, what, run: how often the same in a row, bat: its place in ROOST (scene.js) or NOBODY, at: when, id: 16 letters of chance}. A word for what that isn't known here is passed on all the same: it comes from a newer version
const count = (v, from, to) => Number.isSafeInteger(v) && v >= from && v <= to
export const right = r => (r && typeof r === "object" && count(r.n, 1, 1e9) && /^[a-z]{1,16}$/.test(r.what) && count(r.run, 1, 1e9) && count(r.bat, 0, 63) && count(r.at, 0, 1e14) && /^[0-9a-f]{16}$/.test(r.id) ? {n: r.n, what: r.what, run: r.run, bat: r.bat, at: r.at, id: r.id} : null)
export const later = (a, b) => { if (!a || !b) return a || b || null; for (const k of ["n", "at", "id"]) if (a[k] !== b[k]) return a[k] > b[k] ? a : b; return a }          // the same as in legion.py. Which one is named first makes no difference
const same = (a, b) => a?.id === b?.id && a?.n === b?.n, reads = k => () => JSON.parse(localStorage.getItem(k)), keeps = k => v => localStorage.setItem(k, JSON.stringify(v)), kept = {load: reads("has"), save: keeps("has"), cast: reads("cast"), casts: keeps("cast")}
export class Has {
  // cast, casts: what has been thrown and hasn't come yet. knows: which of the scenes really are there, evening.js says so when it has their files; null: nobody knows yet, so nothing is thrown
  constructor({load, save, cast = () => null, casts = () => {}, begun = BEGUN, ends = ENDS, now = Date.now, rand = Math.random} = kept) { Object.assign(this, {load, save, cast, casts, begun, ends, now, rand, mem: null, late: null, asked: 0, play: null, shell: null, thrown: null, knows: () => true}) }
  get on() { return this.begun || !!this.play }
  get record() { if (this.play) return this.play.r; if (!this.begun) return null; let r = null; try { r = right(this.load()) } catch { /* then only as long as the page lives */ } return this.mem = later(r, this.mem) }          // both screens read the same memory
  get what() { const w = this.record?.what; return this.ends.includes(w) || this.play && KINDS.includes(w) ? w : "staff" }
  get bat() { const b = this.what === "gauntlet" ? this.record.bat : NOBODY; return b === NOBODY ? -1 : b }          // which one is missing, or -1
  // What chance has for him today: "gauntlet", "grand" or "staff". null: he had his today, or none of it is there. It's thrown once and then stays until it has come, so that whoever opens the app ten times a day has no better chance than others.
  // Never the same more than twice in a row, and the very first is never his old staff. Another record than the one it was thrown for: it's thrown anew
  get next() {
    if (!this.on || !this.knows) return null; const r = this.play ? this.play.r : later(this.record, this.late), t = this.now(), at = r?.at || 0; if (at <= t && t - at < DAY) return null
    const there = this.ends.filter(w => this.knows(w)); if (!there.length) return null; const id = r?.id || "", may = w => (w === "staff" ? !!r : there.includes(w)) && !(r?.what === w && r.run > 1)
    let c = this.play ? this.play.cast : this.thrown; if (!this.play) try { c = this.cast() || c } catch { /* the same */ } if (c && c.id === id && may(c.what)) return c.what
    const of = ["staff", ...there].filter(may); c = {id, what: of[Math.min(of.length - 1, Math.floor(this.rand() * of.length))]}; if (this.play) this.play.cast = c; else { this.thrown = c; try { this.casts(c) } catch { /* the same */ } } return c.what
  }
  // Which scene may come: "gauntlet", "grand" or null. The grand staff doesn't grow out of the grand staff. Beside this the calendar is asked, which only knows this device
  get may() { const w = this.next; return w === "gauntlet" || w === "grand" && this.what !== "grand" ? w : null }
  // In the very picture that decides, and nowhere else. bat: whom the shot hits. From here on it's his
  gets(what, bat = NOBODY) {
    if (!this.on || what !== "staff" && !this.ends.includes(what)) return this.what; const was = this.play ? this.play.r : later(this.record, this.late)
    this.keeps({n: (was?.n || 0) + 1, what, run: was?.what === what ? was.run + 1 : 1, bat, at: this.now(), id: Array.from({length: 16}, () => Math.floor(this.rand() * 16).toString(16)).join("")}); this.late = null; this.tells(); return what
  }
  // The page's own memory reaches the disk seconds later. The shell writes it at once
  keeps(r) { if (this.play) { this.play.r = r; return } this.mem = r; try { this.save(r) } catch { /* the same */ } this.shell?.has?.(r) }
  // Before the first picture. now: what Shell.ready has brought
  begins(now, shell) { if (!this.begun) return; this.shell = shell; let r = null; try { r = right(JSON.parse(now.has)) } catch { /* nothing yet, or damaged */ } if (now.has && !r) shell.log?.("what he has: this device's note about it was damaged, so he has his old staff until another device says it again"); const all = later(r, this.record); if (all && !(same(all, r) && same(all, this.record))) this.keeps(all) }
  // What the PC says. Nothing changes in his hand while somebody looks: a later record from elsewhere waits for settles()
  heard(news) {
    if (!this.begun || this.play || !("has" in news)) return; const r = right(news.has), mine = later(this.record, this.late), all = later(r, mine)
    if (all && !same(all, mine)) this.late = all; if (all && !same(all, r) && this.now() - this.asked >= WAIT) this.tells()
  }
  // Nobody sees him just now: the page is hidden, or hasn't drawn anything yet
  // Then comes what needs no scene as well: chance has said his old staff, or the grand one and he has that already. It counts as the one of this day. Not at the start of the page: there nobody has heard yet what he got on another device in the meantime
  settles() { if (this.play) return; const r = this.late; if (r) { this.late = null; this.keeps(later(r, this.record)) } const w = this.next; if (w && !this.may) this.gets(w) }
  tells() { if (this.play || !this.shell) return; this.asked = this.now(); this.shell.call?.("POST", "/has", {has: later(this.record, this.late)})?.then?.(a => { if (!a?.status) this.asked = 0; const r = a?.status === 200 && right(a.has); if (r && !same(later(r, this.record), this.record)) this.late = later(r, this.late) }) }
  // The switch for tests and stills: he has this until pretend() is called without a word. Nothing of it is kept or told
  pretend(what, bat = 2) { this.play = what == null ? null : {r: what === "staff" ? null : {n: 1, what, run: 1, bat: what === "gauntlet" ? bat : NOBODY, at: 0, id: "0".repeat(16)}} }
}
export const has = new Has()
