// When something rare comes. Only chance with a memory, no page and no drawing: so ten thousand openings can be tried in a second.
// Set "a" takes both screens, set "b" only the lower one. Each has its own pile: what was seen goes to the bottom, and any other comes first.
// Nobody sees two in a day, none in the first days, and a long dry spell ends.
const OUT = ["09", "10"]          // whatever is named in here stays away, and nothing else changes: ["06"], for example
const some = names => names.filter(n => !OUT.includes(n))
export const SETS = {a: {names: some(["02", "04", "10"]), one: 60}, b: {names: some(["01", "03", "05", "06", "09"]), one: 30}}
const DAY = 864e5, FIRST = 4, LEAST = 8, LONG = 21, MONTH = 30, ONCE_MORE = 2.5, REST = 5          // days without any, openings without any; from when on the days themselves help, and when they make sure. When everything there is was seen: how much rarer they get, and how many days lie between two at least
const clean = s => { const o = s && typeof s === "object" ? s : {}, n = (v, d) => (Number.isFinite(v) ? v : d), of = (k, d) => ({a: n(o[k]?.a, d), b: n(o[k]?.b, d)}); return {first: n(o.first, 0), opened: n(o.opened, 0), last: n(o.last, 0), dry: of("dry", 0), pile: {a: [].concat(o.pile?.a || []), b: [].concat(o.pile?.b || [])}, had: {a: [].concat(o.had?.a || []), b: [].concat(o.had?.b || [])}, due: o.due && o.due.set in SETS && typeof o.due.name === "string" ? {set: o.due.set, name: o.due.name} : null, on: !!o.on} }
export class Dice {
  constructor({load, save, rand = Math.random, now = Date.now, sets = SETS}) { this.sets = sets; this.rand = rand; this.now = now; this.save = save; this.s = clean(load()); for (const k of ["a", "b"]) this.sorts(k); const d = this.s.due; if (d && (!sets[d.set].names.includes(d.name) || this.s.had[d.set].includes(d.name) && (this.fresh("a") || this.fresh("b")))) this.s.due = null }          // what was due before there were new ones lets them go first
  keeps() { this.save(this.s) }
  // New ones go on top of the pile, those that are gone leave it
  sorts(k) { const S = this.sets[k], p = this.s.pile[k].filter(n => S.names.includes(n)), more = S.names.filter(n => !p.includes(n)); for (let i = more.length - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [more[i], more[j]] = [more[j], more[i]] } this.s.pile[k] = [...more, ...p] }
  // How likely the n-th opening since the last one is: level at first, then more and more, so that it's one in so many on the average
  odds(k, n) { const m = this.one(k); return Math.min(1, (1 / (1.33 * m)) * (1 + Math.max(0, n - .8 * m) / (.35 * m))) }
  // One in how many. A set that has new ones while the other has none takes the other's turns as well; and once everything was seen, they get rarer
  one(k) { const o = k === "a" ? "b" : "a", S = this.sets[k]; if (this.fresh(k)) return this.any(o) && !this.fresh(o) ? Math.min(S.one, this.sets[o].one) : S.one; return S.one * ONCE_MORE }
  // Is there one in this set nobody has seen yet? The new ones lie on top. As long as there is, in either set, nothing comes a second time
  fresh(k) { const n = this.s.pile[k][0]; return !!n && !this.s.had[k].includes(n) }
  waits(k) { return !this.fresh(k) && this.fresh(k === "a" ? "b" : "a") }
  // Each time the app is opened. Says what has its moment in this one, or null
  opened() {
    const s = this.s, t = this.now(); s.first ||= t; s.opened++; s.on = false; if (s.last > t) s.last = t; if (s.first > t) s.first = t          // the clock was put back
    if (t - s.first < FIRST * DAY || s.opened <= LEAST) { this.keeps(); return null }
    for (const k of ["a", "b"]) s.dry[k]++
    if (!s.due) {
      const days = (t - Math.max(s.last, s.first + FIRST * DAY)) / DAY, long = days > LONG ? (days - LONG) / (MONTH - LONG - 2) : 0; for (const k of ["a", "b"]) { if (s.due || !this.any(k) || this.waits(k) || !this.fresh(k) && days < REST) continue; if (this.rand() < Math.max(this.odds(k, s.dry[k]), k === "b" || !this.any("b") || this.waits("b") ? long : 0)) s.due = {set: k, name: s.pile[k][0]} }
    }
    this.keeps(); return this.may() ? s.due : null
  }
  // The files are back on this page: nothing has been opened, what's due stays due
  again() { return this.may() ? this.s.due : null }
  any(k) { return this.sets[k].names.length > 0 }
  // Never two in a day
  may() { return !!this.s.due && this.now() - this.s.last >= DAY }
  begins() { this.s.last = this.now(); this.s.on = true; this.keeps() }
  // Only what went to its end was seen. Anything else stays where it was in the pile, and waits for another day
  ends(whole) {
    const s = this.s, d = s.due; s.on = false; if (whole && d) { const k = d.set; s.due = null; s.dry[k] = 0; if (!s.had[k].includes(d.name)) s.had[k].push(d.name); s.pile[k] = [...s.pile[k].filter(n => n !== d.name), d.name] } this.keeps()
  }
}
