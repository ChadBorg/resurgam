// What he has: his old staff, the grand staff or the gauntlet, and which one of the flock gave itself for it. This is the ONE place that says so: everybody asks it, each time anew, and nobody keeps a copy.
// Only the shot changes it, and it writes one record, whole. From that moment on the bat is gone and what chance chose is his, also when the scene is broken off or the app ends. No record: the old staff, and the flock is whole.
// All devices tell each other their records (/has, see Has in legion.py), and of two the later one counts. So those that were apart end up with the same one, and because a record names one bat only one is ever missing.
// BEGUN: this one line keeps his whole big scene out, the gun, the bat and the glove (evening.js, fury.js, glove.js). With false nothing of it is fetched, painted, heard, written, told or asked, and he has his old staff whatever is kept.
// The other two big scenes have a line like it: PLAYS in opening.js (he splits the screen) and PLAYS in walled.js (the wall behind the buttons). Each works without the others (scenes.mjs, a test, sees to that)
export const BEGUN = false
export const KINDS = ["staff", "grand", "gauntlet"], DAY = 20 * 3600e3, WAIT = 60e3          // DAY: from one shot to the next, on whatever device. WAIT: so long a PC that answered and didn't take it is left alone
// Which of them the shot can bring. For now none: when it is over he has his old staff, and the flock is whole. The record then only says when the last shot was, on all devices, so that it stays at one a day
export const ENDS = ["staff"]
// {n: how many shots there have been, what, run: how often the same in a row, bat: its place in ROOST (scene.js), at: when, id: 16 letters of chance}. A word for what that isn't known here is passed on all the same: it comes from a newer version
const count = (v, from, to) => Number.isSafeInteger(v) && v >= from && v <= to
export const right = r => (r && typeof r === "object" && count(r.n, 1, 1e9) && /^[a-z]{1,16}$/.test(r.what) && count(r.run, 1, 1e9) && count(r.bat, 0, 63) && count(r.at, 0, 1e14) && /^[0-9a-f]{16}$/.test(r.id) ? {n: r.n, what: r.what, run: r.run, bat: r.bat, at: r.at, id: r.id} : null)
export const later = (a, b) => { if (!a || !b) return a || b || null; for (const k of ["n", "at", "id"]) if (a[k] !== b[k]) return a[k] > b[k] ? a : b; return a }          // the same as in legion.py. Which one is named first makes no difference
const same = (a, b) => a?.id === b?.id && a?.n === b?.n, KEY = "has", kept = {load: () => JSON.parse(localStorage.getItem(KEY)), save: r => localStorage.setItem(KEY, JSON.stringify(r))}
export class Has {
  constructor({load, save, begun = BEGUN, ends = ENDS, now = Date.now, rand = Math.random} = kept) { Object.assign(this, {load, save, begun, ends, now, rand, mem: null, late: null, asked: 0, play: null, shell: null}) }
  get on() { return this.begun || !!this.play }
  get record() { if (this.play) return this.play.r; if (!this.begun) return null; let r = null; try { r = right(this.load()) } catch { /* then only as long as the page lives */ } return this.mem = later(r, this.mem) }          // both screens read the same memory
  get what() { const w = this.record?.what; return this.ends.includes(w) || this.play && KINDS.includes(w) ? w : "staff" }
  get bat() { return this.what === "staff" ? -1 : this.record.bat }          // which one is missing, or -1
  // May the scene come? Beside this the calendar is asked, which only knows this device
  may() { const at = later(this.record, this.play ? null : this.late)?.at || 0, t = this.now(); return this.on && this.ends.length > 0 && !(at <= t && t - at < DAY) }
  // In the very picture in which the gun goes off, and nowhere else. bat: whom it hits. Says what he gets: "grand" or "gauntlet", never the same three times in a row, as long as both are drawn
  shot(bat) {
    if (!this.on || !this.ends.length) return this.what; const was = this.play ? this.play.r : later(this.record, this.late), of = this.ends; let what = of[Math.min(of.length - 1, Math.floor(this.rand() * of.length))]; if (was?.what === what && was.run > 1) what = of.find(w => w !== what) || what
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
  settles() { const r = this.late; if (!r || this.play) return; this.late = null; this.keeps(later(r, this.record)) }
  tells() { if (this.play || !this.shell) return; this.asked = this.now(); this.shell.call?.("POST", "/has", {has: later(this.record, this.late)})?.then?.(a => { if (!a?.status) this.asked = 0; const r = a?.status === 200 && right(a.has); if (r && !same(later(r, this.record), this.record)) this.late = later(r, this.late) }) }
  // The switch for tests and stills: he has this until pretend() is called without a word. Nothing of it is kept or told
  pretend(what, bat = 2) { this.play = what == null ? null : {r: what === "staff" ? null : {n: 1, what, run: 1, bat, at: 0, id: "0".repeat(16)}} }
}
export const has = new Has()
