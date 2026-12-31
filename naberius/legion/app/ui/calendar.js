// One calendar for all his big scenes, so that they don't crowd each other. Whoever has one asks may() right before it begins, writes it in with began(), and with whole() once it was played to its end.
// Only names and times, no page and no drawing. Both screens read the same one, and it's still there when the app was closed.
export const REST = 30 * 60e3, SOON = 5 * 60e3, STREAM = 10 * 60e3, FIRST = 3 * 864e5          // between the beginnings of two; the gun and the staff, which have a coin of their own (has.js), only wait SOON; from the end of a stream to the next of the gun; and so long at most the others wait for the first showing of a new one
const KEY = "big", kept = {load: () => JSON.parse(localStorage.getItem(KEY)), save: s => localStorage.setItem(KEY, JSON.stringify(s))}
export class Calendar {
  constructor({load, save, now = Date.now} = kept) { this.load = load; this.save = save; this.now = now; this.mem = null }
  // Read anew each time, for the other screen writes in it as well. last: when one began, off: when a stream ended, seen: who was played to its end, new: {who, at}, somebody whose first showing is still to come
  get s() { let s = this.mem; try { s = this.load() ?? s } catch { /* then only as long as the page lives */ } s = s && typeof s === "object" ? s : {}; const t = this.now(), at = v => (v > 0 && v <= t ? v : 0); return {last: at(s.last), off: at(s.off), seen: Array.isArray(s.seen) ? s.seen : [], new: typeof s.new?.who === "string" ? {who: s.new.who, at: at(s.new.at)} : null} }          // a time that's still to come: the clock was put back, and it counts as long ago
  keeps(more) { this.mem = {...this.s, ...more}; try { this.save(this.mem) } catch { /* the same */ } }
  // May it begin now? who: "gun", "rare". The one at the start of a stream never asks
  may(who) { const s = this.s, t = this.now(); return t - s.last >= (who === "gun" ? SOON : REST) && !(who === "gun" && t - s.off < STREAM) && !(s.new && s.new.who !== who && t - s.new.at < FIRST) }
  began() { this.keeps({last: this.now()}) }
  whole(who) { const s = this.s; this.keeps({seen: s.seen.includes(who) ? s.seen : [...s.seen, who], new: s.new?.who === who ? null : s.new}) }
  // Said each time the app opens by somebody who is new: until it was seen once, it goes before the others
  comes(who) { const s = this.s; if (!s.new && !s.seen.includes(who)) this.keeps({new: {who, at: this.now()}}) }
  streamed() { this.keeps({off: this.now()}) }
}
export const calendar = new Calendar()
