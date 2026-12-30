// Words that are spells. Every letter has a sign in his own writing (spell/signs.mjs), always the same one and exactly as wide as the letter. When the candle stands on such a word, its signs turn
// like the reels of a slot machine and stop at the letters, from the left to the right; when the candle leaves, they turn back.
// The word is text and stays text for whoever has it read aloud, and at first the signs over it are text too, in a font of their own. Only where something moves there's a canvas over it.
// Where the candle isn't, the signs change by themselves: now this one, now that one, each at its own time and in its own place, and only into one that may stand there (beside.js).
// Never a spell: names of files and devices, what one writes, words beside buttons, numbers and states, whatever asks before something is lost, errors, linking, and the way out: the switch itself.
import {el} from "./dom.js"
import {fine, fits, WIDER} from "./beside.js"
const reads = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, keeps = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }
const REST = 50                                             // ms: the candle stands still that long before anything turns
const FIRST = [130, 180, 235], KNOCK = 130, BACK = 220, RATE = 12 / 1000     // when the first three stop, counted from the moment the candle stands; how long one swings when it's caught, a little past its place and back; the way back; signs for each ms
const FLAT = Math.PI / 3                                    // how far one sign is from the next on the drum
// How long a closed letter's sign stays on average until it becomes another: the only number there is for it. Each has dice of its own, and never less than LEAST lies between two turns of the same one:
// then it gets light and dark three times a second at most. FLIPS: how far it has turned in each picture until it stands. One, so that it snaps.
// BEAT: they all have the same one, three to every two of his flame (main.js), not quite twelve a second. What a picture costs hardly depends on how much of it is new (measured without a graphics chip): so there are few, and in each many turn at once
const PACES = {slow: 4000, steady: 2000, fast: 1000, rapid: 600}, LEAST = 350, FLIPS = [.46], BEAT = 260 / 3, known = v => Object.hasOwn(PACES, v) ? v : "fast"
let on = reads("spells") ?? true, whole = reads("whole") === true, pace = known(reads("pace")), open = false, long = 450, there = false, seed = 7
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647, eachOf = f => { for (const e of document.querySelectorAll("[data-spell]")) f(e.spell) }
// The font has to be there first; without it the words stay words
export const ready = Promise.all([500, 600].map(async w => document.fonts.load(`${w} 20px Spell`))).then(f => { there = f.every(x => x.length); shows(); eachOf(s => s.settles()) }).catch(() => {})
// The switch. all(true): a button is held, and every word can be read as long as it is. last(ms): how long the last letter takes
export const spells = {
  get on() { return on && there }, set on(v) { on = !!v; keeps("spells", on); shows(); eachOf(s => s.settles()) },
  // All the text of the big screen, and not only the names on the left and in the settings (whole.js). Off until somebody switches it on. deep: it's switched on, and words are spells at all
  get whole() { return whole }, set whole(v) { whole = !!v; keeps("whole", whole); shows(); eachOf(s => s.settles()) }, get deep() { return whole && spells.on },
  // How often they change by themselves, by its name. It's to be seen at once
  paces: Object.keys(PACES), get pace() { return pace }, set pace(v) { pace = known(v); keeps("pace", pace); for (const s of near) s.wakes() },
  all(v) { if (open === !!v) return; open = !!v; eachOf(s => s.goes(true)) }, last(ms) { long = ms },
  // Do they change by themselves? Only while somebody is there and looks at this page: main.js says so with every beat of the candle's flame, and in the picture of every other one they change, too.
  // Without the flame there's no beat: with nobody there, the screen off, something else before it or a question over it nothing is painted
  lives(v) { lively = !!v; if (v && flame++ % 2) return; later.forEach(clearTimeout); later = []; if (!v) { flame = 0; return stands() } beats(); later = [BEAT, 2 * BEAT].map(ms => setTimeout(beats, ms)) }, get lively() { return lively },
}
// While words are spells, a word between them isn't darker than the signs are (app.css)
const shows = () => { const c = document.documentElement.classList; c.toggle("spells", on && there); c.toggle("deep", spells.deep) }
const ABC = [..."abcdefghijklmnopqrstuvwxyz"], base = c => { const n = c.charCodeAt(0) - 0xE020; return n >= 0 && n < 26 ? ABC[n] : c.toLowerCase() }          // which letter a sign belongs to
// The word in signs. A letter that comes twice in a row isn't written quite alike
const signs = w => [...w].map((c, i) => /[a-z]/.test(c) && w[i - 1] === c && w[i - 2] !== c ? String.fromCharCode(0xE020 + c.charCodeAt(0) - 97) : c).join("")
// Any text at all, not only our own names. What isn't a letter of ours, a number for example or a letter with an accent, is written with one of his signs that is about as wide; a full stop or a dash stays what it is.
// And nobody has looked at such a row before: where two signs may not stand side by side, the later one becomes another (beside.js)
const parts = globalThis.Intl?.Segmenter && new Intl.Segmenter("en", {granularity: "grapheme"}), cuts = w => /^[\x20-\x7e]*$/.test(w) || !parts ? [...w] : [...parts.segment(w)].map(p => p.segment)
const EVEN = "aubnhkdgerysoxqvz", NONE = /^[\s\p{P}\p{S}]*$/u, LOOSE = /^[%&@#$€£]$/
const written = chars => { const done = []; return chars.map((c, i) => { const l = c.normalize("NFD")[0].toLowerCase(), n = c.codePointAt(0); if (!/[a-z]/.test(l) && NONE.test(c) && !LOOSE.test(c)) { done[i] = ""; return c } let to = /[a-z]/.test(l) ? l : EVEN[n % EVEN.length]; done[i] = to; for (let k = 0; k < EVEN.length && !fine(done, i); k++) to = done[i] = EVEN[(n + 7 * i + k) % EVEN.length]; return to === c.toLowerCase() ? c : to }) }
// These are written in one stroke or from the right: letter by letter they would be torn apart, so the word is there in one go
const JOINED = /[\u0590-\u08ff\u0900-\u109f\u1780-\u17ff\ufb1d-\ufdff\ufe70-\ufeff\p{Extended_Pictographic}]/u
const turning = new Set(), near = new Set(); let beat = 0, flame = 0, later = [], lively = false
// Which words can be seen at all: only those change
const eye = globalThis.IntersectionObserver && new IntersectionObserver(l => { for (const {target: {spell: s}, isIntersecting: v} of l) if (v) { near.add(s); s.wakes() } else { near.delete(s); s.bare() } })
// One beat: whoever is due begins, and whatever turns is painted, nothing else
const beats = () => { const now = performance.now(), go = lively && spells.on && !document.hidden; if (spells.deep) return shares(now, go); for (const s of near) { if (go && s.on && !s.known && !s.run && !s.waits) s.changes(now); if (s.flips.size) s.turnsOn() } }
// With all the text in signs there are three times as many words. So that it costs no more than the settings always did, only MOST of them are painted in one beat, and no more than NEW get their canvas;
// whoever was passed over comes first the next time
const MOST = 14, NEW = 2; let turn = 0
const shares = (now, go) => {
  const l = [...near], n = l.length; let left = MOST, anew = NEW, last = 0; for (const s of l) if (s.flips.size) { s.turnsOn(); left-- } else if (s.stale && s.face) { s.tints(); left-- }
  for (let i = 0; go && i < n && left > 0; i++) { const s = l[(turn + i) % n]; if (s.known || s.run || s.waits || s.quiet || s.flips.size || s.due() > now && s.when) continue; if (!s.face && anew-- < 1) continue; s.changes(now); if (s.flips.size) s.turnsOn(); left--; last = i + 1 } turn = n ? (turn + last) % n : 0
}
// Nobody is there any more: what was just turning stands, and that's the last picture
const stands = () => { for (const s of near) if (s.flips.size) s.turnsOn(true) }
// Many may begin in the same moment ("Read all"), and a word's first picture is its dearest. So four begin with each picture, the others with the next ones; how far their reels are only depends on the time.
// First they look where they are, and only then something is put into the page: the other way round it would be laid out anew for each word
const go = t => { beat = 0; let four = 4; for (const s of turning) if (s.run?.fresh && four-- > 0) s.looks(); for (const s of [...turning]) s.draws(t); if (turning.size) beat = requestAnimationFrame(go) }
const middle = new Map(), widths = new Map(), places = new Map(), tones = new Map()          // where the line lies, how wide the letters are, and where each letter of a word stands: for each size once
export class Spell {
  // word: what it says. e: the element for the page. deep: it's only a spell while all the text is one. late: ms it waits for the line it belongs to. snap: it's there in one go. quiet: its signs don't change by themselves
  constructor(word, {deep = false, late = 0, snap = false, quiet = false} = {}) { this.word = word; this.deep = deep; this.late = late; this.snap = snap || deep && JOINED.test(word); this.quiet = quiet; this.e = el("span", {"data-spell": true}, word); this.e.spell = this; this.lit = this.known = false; this.chars = deep ? cuts(word) : [...word]; this.own = deep ? written(this.chars) : [...signs(word)]; this.row = [...this.own]; this.flips = new Map(); this.settles(); eye?.observe(this.e) }
  // The candle stands on it, or no longer. hurry: somebody runs through the list. Then nothing turns, the word is simply there.
  // It turns back only when everything of this moment is done: a press in the rail takes the candle away and opens the page, and on the page one is on the word stays
  // tone: how near the candle is, for its signs are a little lighter beside it
  light(v, hurry, tone) { v = !!v; if (tone != null && tone !== this.tone) { this.tone = tone; if (this.face) if (this.deep) this.stale = true; else this.tints() } if (this.lit === v) return this; this.lit = v; this.goes(false, hurry); return this }
  get on() { return this.deep ? spells.deep : spells.on }
  goes(quick, hurry) { clearTimeout(this.waits); this.waits = 0; const to = this.lit || open || !!this.held; if (to === this.known) return; if (hurry && !(to && this.late) || !this.on || !this.e.isConnected || this.snap && !to) return this.settles(); if (to) this.waits = setTimeout(() => { this.waits = 0; if (this.snap) this.settles(true); else this.turns(true, quick) }, REST + (quick ? 0 : this.late)); else this.waits = setTimeout(() => { this.waits = 0; this.turns(false) }) }
  // It stands there as a word until then, and only then it closes
  until(t) { clearTimeout(this.held); this.held = setTimeout(() => { this.held = 0; this.goes() }, t - performance.now()); this.settles() }
  // Can one read it? From the moment its last letter stands, and not a moment later
  get told() { return !this.on || this.known && performance.now() >= (this.run?.told || 0) }
  // A press while it still turns: there's the word, at once, and the press counts all the same. Whoever goes down and presses in one go means the line they go to; a press that does nothing is a lost one
  press() { if (!this.told) this.settles(true) }
  // Drawn again: while it was out of sight the switch may have been turned
  again() { if (this.e.classList.contains("spell") !== this.on) this.settles(); return this }
  // As it is when nothing turns
  settles(told) { clearTimeout(this.waits); this.waits = 0; turning.delete(this); this.known = told || this.lit || open || !!this.held; const e = this.e, hid = this.on && !this.known, r = this.run; this.run = null
    if (hid && r?.xs && !r.to && e.isConnected) { this.face = r; this.row = [...this.own]; this.wakes(); this.paints() } else if (r || !hid) { r?.c.remove(); this.bare() }          // it has turned back: the canvas stays, its signs will change again
    e.classList.toggle("spell", this.on); e.classList.toggle("hid", hid); if (this.on) e.dataset.signs ||= this.own.join(""); else delete e.dataset.signs }
  // --- closed, and left to itself
  // The signs as text again, those of the word
  bare() { this.flips.clear(); if (this.face) { this.face.c.remove(); this.face = null } if (!this.run) this.e.classList.remove("turns"); this.row = [...this.own] }
  // When each of them changes: every one has a time of its own
  wakes() { const now = performance.now(); this.when = this.own.map(c => c === " " || this.deep && !ABC.includes(base(c)) ? Infinity : now + this.stays()) }
  stays() { return LEAST + random() * 2 * (PACES[pace] - LEAST - BEAT / 2) }          // half a beat goes by on average until it's its turn
  due() { return this.when ? Math.min(...this.when) : Infinity }
  // Those whose time has come become others. A new one has to fit into the place of its letter, and nothing may come of it that could be taken for something: neither with what stands beside it
  // nor with what's just going there, for as long as a sign turns one sees the old one and the new one. Never more than half of a word at once
  changes(now) {
    const e = this.e; if (this.due() > now) return; if (this.face && Math.abs(e.offsetWidth - this.face.w) > .5) this.bare(); if (!e.offsetWidth) { this.when = null; return }
    if (!this.face) { const r = this.lays(); this.face = r; this.looks(r); this.paints(); e.classList.add("turns"); e.append(r.c) }
    for (const [i, t] of this.when.entries()) {
      if (t > now) continue; if (this.flips.size * 2 >= this.when.length) break; const was = this.row[i], l = this.beside(i), may = o => o !== base(was) && l.every(row => { row[i] = o; return fine(row, i) }), to = this.deals(i, o => o !== this.left?.[i] && may(o)) || this.deals(i, may); if (!to) { this.when[i] = now + 100; continue }
      this.when[i] = now + this.stays(); (this.left ||= [])[i] = base(was); this.row[i] = to; this.flips.set(i, {was, n: -1})
    }
  }
  // Every row one can see around place i in this moment
  beside(i) { let l = [this.row.map(base)]; for (const [k, {was}] of this.flips) if (k !== i && Math.abs(k - i) < 4) l = l.flatMap(row => { const o = [...row]; o[k] = base(was); return [row, o] }); return l }
  // Any sign that fits into the place of letter i and that ok says yes to
  deals(i, ok) { const r = this.run || this.face, W = r.wide, w = W[this.chars[i]], em = r.px * devicePixelRatio, l = (r.fits ||= [])[i] ||= ABC.filter(o => fits(w / em, W[o] / em)); for (let n = l.length; n; n--) { const k = Math.floor(random() * n), o = l[k]; if (ok(o)) return o; l[k] = l[n - 1]; l[n - 1] = o } return "" }
  // Where the sign c stands in place i, and how much wider it's drawn: a narrow one stretches a little in a wide place. Its drum is a small one, so it stays within its line
  sits(r, c, i) { const w = r.wide[this.chars[i]], own = r.wide[c] || w, k = c === this.own[i] && (!this.deep || c === this.chars[i]) ? 1 : Math.min(WIDER, Math.max(this.deep ? .6 : 1, w / own)); return [r.xs[i] + (w - own * k) / 2, k] }
  sign(r, c, i, a = 0) { const flat = Math.cos(a), [x, k] = this.sits(r, c, i); r.g.setTransform(k, 0, 0, flat, x, r.up + Math.sin(a) * r.R * .1); r.g.fillText(c, 0, r.drop) }
  tints() { this.face.sign = tones.get(this.tone) || getComputedStyle(this.e).getPropertyValue("--sign").trim(); tones.set(this.tone, this.face.sign); this.stale = false; this.paints() }
  // All of them, as they stand
  paints() { const g = this.pen(); g.clearRect(0, 0, g.canvas.width, g.canvas.height); this.row.forEach((c, i) => { if (c !== " ") this.place(i) }) }
  pen() { const r = this.face, g = r.g; g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = "transparent"; g.globalAlpha = 1; g.font = r.F[1]; g.fillStyle = r.sign; g.textBaseline = "alphabetic"; return g }
  // One place, as it is now. Turning it's like a flap on the board of a station: an edge falls, above it stands the new sign, below it what's left of the old one. Both are solid the whole time,
  // so no spot gets light and dark again and again
  place(i) {
    const r = this.face, g = r.g, p = FLIPS[this.flips.get(i)?.n], c = this.row[i]; if (p == null) return this.sign(r, c, i); const [x, w] = this.slot(i), edge = Math.round(r.up + (p - .5) * 1.5 * r.px * r.d)
    for (const [y, h, s, a] of [[0, edge, c, (p - 1) * FLAT], [edge, r.c.height - edge, this.flips.get(i).was, p * FLAT]]) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x, y, w, h); g.clip(); this.sign(r, s, i, a); g.restore() }
  }
  // Whole dots, from this letter to the next and a little beyond: some signs reach past their place
  slot(i) { const r = this.face, more = Math.ceil(r.px * r.d * .08), x = Math.floor(r.xs[i]) - more; return [x, Math.ceil(r.xs[i] + r.wide[this.chars[i]]) + more - x] }
  // The next picture of those that turn. Nothing but their places is touched, and what of the neighbours reaches into them
  turnsOn(last) {
    const g = this.pen(), h = g.canvas.height; for (const f of this.flips.values()) f.n = last ? FLIPS.length : f.n + 1
    for (const i of this.flips.keys()) { const [x, w] = this.slot(i); g.save(); g.beginPath(); g.rect(x, 0, w, h); g.clip(); g.clearRect(x, 0, w, h); for (const k of [i - 1, i, i + 1]) if (this.row[k] && this.row[k] !== " ") this.place(k); g.restore() }
    for (const [i, f] of this.flips) if (f.n >= FLIPS.length) this.flips.delete(i)
  }
  turns(to, quick) {
    if (!this.e.isConnected || !this.on || document.hidden) return this.settles(); const now = performance.now(), old = this.run, w = this.chars, at = w.map((c, i) => i).filter(i => w[i] !== " "), n = at.length, face = this.face && Math.abs(this.e.offsetWidth - this.face.w) <= .5 ? this.face : null, row = this.row
    if (this.face && !face) this.bare(); this.face = null; this.flips.clear(); const r = this.run = old || face || this.lays(); this.known = to; r.to = to; r.fresh = true; r.seen = false; let last = 0, caught = 0; const end = Math.max(FIRST[2], quick ? 350 : long)
    r.reels = w.map((c, i) => {
      const k = at.indexOf(i), was = old?.reels[i], p = was ? was.pos(now) : to ? 0 : 1, own = [(to ? row : this.own)[i], 1], word = [c, 0]; if (k < 0) return null
      if (!to) { const a = Math.floor(p), list = a > 0 && was ? [own, was.list[a], was.list[a + 1]] : [own, was ? was.list[1] : word], from = a > 0 && was ? 1 + p - a : p, late = (n - 1 - k) / Math.max(1, n - 1) * BACK * .5, takes = BACK * .5; last = Math.max(last, late + takes); return {list, goal: 0, calm: t => Math.max(0, 1 - Math.max(0, t - now - late) / takes), pos: t => { const v = Math.max(0, Math.min(1, (t - now - late) / takes)); return from * (1 - v * v * (3 - 2 * v)) }} }
      const stop = (k < 3 ? FIRST[k] : FIRST[2] + (end - FIRST[2]) * (k - 2) / (n - 3)) - REST, lastOne = k === n - 1, a = Math.floor(p), list = was ? was.list.slice(0, a + 2).filter(Boolean) : [own]
      if (list[list.length - 1][1]) { for (let more = Math.round(RATE * stop - (list.length - p)); more > 0; more--) list.push(["", 1]); list.push(word) } const goal = list.length - 1, much = lastOne ? .19 : .12, knock = lastOne ? KNOCK * 1.3 : KNOCK; last = Math.max(last, stop + knock); caught = Math.max(caught, stop)
      return {list, goal, calm: t => Math.max(0, Math.min(1, 1 - (t - now - stop) / knock)), pos: t => { const d = t - now; if (d < stop) return p + (goal - p) * Math.max(0, d) / stop; return d < stop + knock ? goal + much * Math.sin(2 * Math.PI * (d - stop) / knock) * (1 - (d - stop) / knock) : goal }}
    }); this.fills(r.reels); if (to) r.told = now + caught; r.end = now + last; turning.add(this); beat ||= requestAnimationFrame(go)
  }
  // What runs past on the reels. Signs only: nobody shall read a letter there that isn't in the word. And beside what stands to its left on its way it's one that may stand there.
  // Where none may, a row is dealt again, and if that doesn't help either the place stays blank for that moment
  fills(reels) {
    const most = Math.max(...reels.map(q => q?.list.length || 0)), at = (i, k) => { const s = reels[i]?.list[k]; return s?.[1] ? base(s[0]) : "" }
    for (let k = 0; k < most; k++) { const mine = [...reels.keys()].filter(i => reels[i]?.list[k]?.[1] && !reels[i].list[k][0]); for (let n = 0, blank = 1; blank && n < 5; n++) { blank = 0; for (const i of mine) { const was = at(i, k - 1), may = ds => this.deals(i, o => o !== was && ds.every(d => fine([4, 3, 2, 1].map(n => at(i - n, k + d)).concat(o), 4))); if (!(reels[i].list[k][0] = ABC.includes(base(this.own[i])) ? may([0, -1, 1]) || may([0]) : this.own[i])) blank++ } } }
  }
  // The writing of this word: both fonts, and how wide each letter is. (k by hand: the browser says nothing for "font" when letters aren't kerned, and then every size would have the widths of the first)
  lays() {
    const st = getComputedStyle(this.e), d = devicePixelRatio, px = parseFloat(st.fontSize), k = [st.fontWeight, st.fontSize, st.lineHeight].join(), F = [`${st.fontWeight} ${px * d}px Chakra`, `${st.fontWeight} ${px * d}px Spell, Chakra`], key = k + d; let wide = widths.get(key); if (!wide) widths.set(key, wide = {})
    const c = el("canvas"), g = c.getContext("2d"); g.fontKerning = "none"; g.font = F[0]; for (const l of [...ABC, ...this.chars]) wide[l] ??= g.measureText(l).width; return {c, g, F, wide, px, k, d, R: px * .98 * d}
  }
  // Where it stands and in which colours. Only looks, changes nothing in the page
  looks(r = this.run) {
    if (!this.e.offsetWidth) return this.settles()          // out of sight, as in the rail of a narrow page: what is measured there would be wrong for later
    r.seen = true; const e = this.e, {c, px, k, d} = r, st = getComputedStyle(e.parentElement), s = /^(rgba?\(.*?\)) (\S+)px (\S+)px/.exec(st.textShadow); r.sign = getComputedStyle(e).getPropertyValue("--sign").trim() || "#b3a5ae"; r.ink = st.color; r.under = s && r.to ? [s[1], s[3] * d] : null; r.w = e.offsetWidth; if (r.xs) return
    const box = e.getBoundingClientRect(), pad = Math.ceil(px * .4 * d), up = r.up = Math.ceil(px * 1.2 * d); let base = middle.get(k)
    if (base == null) { const i = el("span", {style: "display: inline-block; width: 0; height: 0"}); e.append(i); base = i.getBoundingClientRect().bottom - box.top; i.remove(); middle.set(k, base) }
    const X = Math.round(box.left * d), mid = Math.round((box.top + base - px * .351) * d); c.width = Math.ceil(box.width * d) + 2 * pad; c.height = 2 * up; c.style.cssText = `left: ${(X - pad) / d - box.left}px; top: ${(mid - up) / d - box.top}px; width: ${c.width / d}px; height: ${c.height / d}px`
    const own = k + d + this.word, T = e.firstChild; let xs = !this.deep && places.get(own)          // asked of the page itself and not reckoned: a browser that sets letters only at whole dots would have the word elsewhere at the end
    if (!xs) { const one = document.createRange(); let n = 0; xs = this.chars.map(c => { one.setStart(T, n); one.setEnd(T, n += c.length); return (one.getBoundingClientRect().left - box.left) * d }); if (!this.deep) places.set(own, xs) }
    r.g.fontKerning = "none"; r.xs = xs.map(v => v + pad + box.left * d - X); r.drop = (box.top + base) * d - mid
  }
  draws(t) {
    const r = this.run; if (!r) return
    // What belongs to a line opens again soon after it has closed, and the light may be on it before the last reel of the way back stands. Then it still closes first, and what it waits for goes on
    if (this.deep && t >= r.end && !r.to && this.lit && this.waits) { const w = this.waits; this.waits = 0; this.lit = false; this.settles(); this.lit = true; this.waits = w; return }
    if (!this.e.isConnected || t >= r.end) return this.settles(); if (r.fresh && !r.seen) return; const {g, c, F, xs, up, R, drop} = r, W = this.chars
    if (r.fresh) { r.fresh = false; const e = this.e; e.classList.add("hid", "turns"); if (c.parentNode !== e) e.append(c) }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.textBaseline = "alphabetic"
    for (let i = 0; i < W.length; i++) {
      const q = r.reels[i]; if (!q) continue; const list = q.list, p = q.pos(t), calm = q.calm(t)
      for (let k = Math.max(0, Math.floor(p) - 1); k <= Math.floor(p) + 2 && k < list.length; k++) {
        const s = list[k], a = (p - k) * FLAT; if (!s || Math.abs(a) > 1.45) continue; const flat = Math.cos(a), y = Math.sin(a) * R, still = !s[1] && Math.abs(a) < .25, [x, wider] = s[1] ? this.sits(r, s[0], i) : [xs[i], 1]
        g.font = F[s[1]]; g.fillStyle = s[1] ? r.sign : r.ink; g.globalAlpha = still || k === q.goal && calm < 1 ? flat : .9 * flat ** 1.6 * calm; if (g.globalAlpha < .02) continue; if (r.under && !s[1]) { g.shadowColor = r.under[0]; g.shadowOffsetY = r.under[1] } else g.shadowColor = "transparent"; g.setTransform(wider, 0, 0, flat, x, up + y); g.fillText(s[0], 0, drop)
      }
    }
  }
}
export const spell = (word, how) => new Spell(word, how)
document.addEventListener("visibilitychange", () => { if (document.hidden) spells.all(false) })          // the button is let go somewhere else
// A title: it's read by itself as soon as it stands there, and then it stays
export const title = (word, how) => { const s = spell(word, how); queueMicrotask(() => s.light(true)); return s }
