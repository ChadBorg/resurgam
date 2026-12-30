// "All the text": while it's switched on, everything on the big screen is in his writing, and not only the names on the left and in the settings (spell.js).
// The pages know nothing of it. They write their words as always, and here what they have just written is turned into spells: a row of the list, the head, the right side, the words beside the buttons.
// Always to be read: the names of the devices, "See its screen", questions and what is said (they lie over the page and never come here), what didn't work, the batteries, what somebody types, where something is just being sent to,
// and whatever is marked "keep".
import {el} from "./dom.js"
import {spell, spells} from "./spell.js"
const KEEP = new Set(["Mother Box", "Legion Go", "Thor", "See its screen", "Its screen", "Show this screen"]), SKIP = "[data-spell], h1, .keep, .bad, .loud, .wax, .much, .todo, .view, .key, .icon, .bat, pre, canvas, input, textarea, button.btn"
export const stays = w => KEEP.has(w) || /^“/.test(w)          // in these marks stands what somebody has typed
const LONG = 80, PIECE = 12          // letters: more of a name nobody sees in one line; and where lines break, a word that long comes in pieces, or it would stick out
// host: what has just been written. how(e, n): what kind of spell the text in e is, the n-th one of its host. many: lines may break there, so each word is one of its own.
// The same words as before keep their spell, or all its signs would begin anew whenever a page writes itself again. Gives all those that stand there now
export const casts = (host, how = () => ({}), many = false) => {
  const old = host.casts || [], open = old.some(s => s.lit && s.known), had = new Map(old.map(s => [s.word, s])), now = []
  const one = (w, e) => { let s = had.get(w); if (s) had.delete(w); else { s = spell(w, {deep: true, ...how(e, now.length)}); if (open) { s.lit = true; s.settles(true) } } now.push(s); return s.e }
  const walk = e => { for (const n of [...e.childNodes]) if (n.nodeType === 1) { if (n.spell?.deep) { had.delete(n.spell.word); now.push(n.spell) } else if (!n.matches(SKIP)) walk(n) } else if (n.nodeType === 3 && n.data.trim() && !stays(n.data.trim())) {
    if (!many) { n.replaceWith(one([...n.data].slice(0, LONG).join(""), e)); continue }
    n.replaceWith(...n.data.split(/(\s+)/).filter(Boolean).flatMap(w => /^\s/.test(w) ? w : ([...w].length > PIECE + 6 ? w.match(new RegExp(`[^]{1,${PIECE}}`, "gu")) : [w]).flatMap((p, i) => [i > 0 && el("wbr"), one(p, e)]).filter(Boolean)))
  } }
  walk(host); return host.casts = now
}
// What belongs to the line one is on: the words beside the buttons and the right side. When the light moves on they close, and a moment after the line itself one can read them
const AFTER = 230
export class Follows {
  // here: is somebody on a line at all, and is what stands at the right about it?
  constructor(here) { this.here = here; this.caps = new Map(); this.side = null; this.told = false; this.at = "" }
  // The word beside a button. Its spell is kept, for the row is laid several times until it fits
  cap(w) { if (stays(w)) return w; let s = this.caps.get(w); if (!s) { this.caps.set(w, s = spell(w, {deep: true})); if (this.told) this.shows(s) } return s.e }
  shuts(s) { s.lit = false; s.settles() }
  shows(s) { s.lit = true; s.settles(true) }
  // at: where one stands. Somewhere else than before: everything closes, and opens again
  moves(at, hurry) {
    if (at === this.at) return; this.at = at; this.told = false; clearTimeout(this.t)
    for (const s of this.caps.values()) if (s.e.isConnected) s.light(false, hurry); else this.shuts(s)
    for (const s of this.side?.casts || []) this.shuts(s)
    this.t = setTimeout(() => { this.told = true; for (const s of this.caps.values()) if (s.e.isConnected) s.light(true); this.opens() }, AFTER)
  }
  opens() { if (this.told && this.side && this.here()) for (const s of this.side.casts || []) s.light(true); else for (const s of this.side?.casts || []) s.light(false) }
  // The right side has been written. The name there turns like the line itself, the lines below it are simply there, one word after the other: that many reels at once would only be restless, and dear
  wrote(side) { this.side = side; let n = 0; casts(side, e => e.closest("h2") ? {} : {snap: true, quiet: true, late: 16 * n++}, true); if (this.told && this.here()) for (const s of side.casts) s.light(true) }
}
