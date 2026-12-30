// The signs of the row on the left answer: when the candle gets to one, when it's pressed, and a little by themselves. The drawings are in moves.js, the still ones in his.js: every move begins and ends on those.
// What happens by itself hangs on the beat of the candle's flame (main.js), like the letters of the spells: with nobody there, the screen off or something before the page there's no beat, and nothing is painted.
// The signs beside the lines of a list do the same (lights), and a switch goes over from one of its states into the other (flips). Their drawings are in moves-notes.js.
import {HIS} from "./his.js"
import {SIGN} from "./kinds.js"
import {MOVES as SIDE} from "./moves.js"
import {NOTED} from "./moves-notes.js"
import {SETTINGS} from "./moves-settings.js"
import {shine, tinted, turned, large, safely} from "./small.js"
export const MOVES = {...SIDE, ...NOTED, ...SETTINGS}
// false: they stand still, and one changes at once when the candle gets to it, like every other sign
export const MOVING = true
// However fast somebody goes to and fro, a sign gets light and dark three times a second at most. So it may turn towards the light twice in a second and no more; being struck counts as once, for it's a little darker meanwhile
const TWICE = 1000, soon = (w, now, more = 1) => { w.ups = w.ups.filter(t => now - t < TWICE); const over = w.ups.length + more - 2; return over > 0 ? w.ups[over - 1] + TWICE - now : 0 }
const LIVES = [2600, 3600], STIRS = [8000, 12000], FIRST = [1500, 2000], CALM = 1000          // how long the lit one is still between two small moves; how long until one of the others does something; how long after somebody has come; and so long nothing small begins after anything at all
const HOLD = 45, FADE = [.55, .3].map(warm => [HOLD, 0, {}, warm])          // how a sign beside a line gets dark once the candle has gone on, unless it says so itself (gone): as it is at rest, less warm each time. HOLD: so many ms that it's seen in two pictures at least
const FAST = 18                                             // ms for a drawing of a sign that is pressed before it's lit
const less = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)"), quiet = () => !MOVING || !!less?.matches          // "Remove animations" of Android
let seed = 11; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647, between = ([a, b]) => a + random() * (b - a), other = (n, not) => { const i = Math.floor(random() * (n - (not >= 0 && n > 1 ? 1 : 0))); return not >= 0 && n > 1 && i >= not ? i + 1 : i }
const moves = c => MOVES[c.dataset?.sign], open = l => l === 2 || l === 3, state = n => n.replace(/-$/, "")
// The rows of one drawing, and it painted: how warm, from the light at rest to the one it goes to. A drawing that would be lighter or darker than its neighbours says itself how warm it is, for a sign gets light once while it wakes, not twice. A sign without a drawing of its own for the light has the same in both. While a switch goes over, base says which of its two states a drawing is made from: 0 the one it leaves, 1 the one it goes to
const drawn = (c, [, base, own]) => { const w = c.wakes, n = w.left && !base ? w.left : c.dataset.sign, r = base && HIS[n + "+"] || HIS[n] || SIGN[n]; return r ? r.map((r, y) => own[y] ?? r) : own }          // what's laid of bones has no rows: there it says itself what it is, and tinted() knows it
const paint = (c, which, d, warm, top) => { warm = d[3] ?? warm; c.lit = null; tinted(c, `${which} ${warm.toFixed(2)} ${top}`, () => drawn(c, d), warm, top, which === "gone") }
const still = (c, l) => { if (c.lit !== l) shine(c, l) }
// Brings a sign to where it has to be: 1 at rest, 0 at rest and far from the candle, 2 the candle stands on it, 3 its page is open. Whoever comes in the middle of a move goes on from there
export function wake(c, l) {
  const m = moves(c), w = c.wakes ||= {at: 0, goal: -1, up: false, ups: [], struck: -1, t: 0}; if (w.goal === l) return c; const was = w.goal; w.goal = l; if (small?.c === c) { if (w.line && !open(l)) small = null; else ends() }
  if (!m || quiet() || was < 0 || !c.isConnected || !open(l) && !w.at && !w.t && w.struck < 0) { stops(c); w.up = open(l); w.at = w.up ? 1e9 : 0; still(c, l); return c }
  if (w.struck < 0 && !w.t) w.t = setTimeout(goes, w.line && !open(l) ? Math.max(0, HOLD - performance.now() + (w.since ?? -1e9)) : 0, c); return c          // beside a line lit is there for two pictures, too
}
// Pressed: it answers in the next picture, also when the candle wasn't on it, for a finger comes from nowhere. Pressed again right away it's still at it, and the press counts all the same
export function strike(c, calm = false) { const w = c?.wakes, m = w && moves(c); if (m && small?.c === c) ends(); if (m?.struck && !quiet() && w.struck < 0 && !soon(w, performance.now())) hits(c, m.struck, calm) }
const hits = (c, list, calm) => { const w = c.wakes; w.ups.push(performance.now()); clearTimeout(w.t); w.t = 0; w.struck = 0; w.hit = list; w.calm = calm; goes(c) }
const stops = c => { const w = c.wakes; clearTimeout(w.t); w.t = 0; w.struck = -1; w.left = ""; w.fade = 0 }
// --- beside the lines of a list
// l: how near the candle is, as in shine(). One that comes into sight with the candle on it already wakes all the same. A row with several things in it says itself what gets light (goes)
export const lights = safely((c, l) => { if (c.goes) return c.goes(l); if (!c.wakes && !moves(c)) return shine(c, l); if (open(l) && !(c.wakes?.goal >= 0)) wake(c, 0); wake(c, l); c.wakes.line = true; return c })
// Its row is out of sight: it does nothing any more, and whoever sees it again sees it from the beginning
export const rests = c => { c = c?.s || c; if (!c?.wakes) return; if (small?.c === c) small = null; stops(c); if (c.late) { clearTimeout(c.late); c.late = 0; c.dataset.sign = c.goal } c.wakes.goal = -1; c.wakes.at = 0; c.lit = null }
// A switch has been pressed, name is the state it's in now. The sign goes over in the next picture, and off is on backwards unless it has drawings of its own. However fast somebody presses, it goes over twice a second at most and ends where the switch is
export const flips = safely((c, name) => { if (!c.wakes) return turned(c, name); if (!large(name)) return; c.goal = name; if (!c.late) flip(c) })          // whatever wakes is painted only here: nobody else may paint it in between
function flip(c) {
  c.late = 0; const to = c.goal, from = c.dataset.sign, w = c.wakes, m = MOVES[state(to)]; if (to === from) return
  const ms = w.struck >= 0 ? 40 : soon(w, performance.now()); if (ms) { c.late = setTimeout(flip, ms, c); return } if (small?.c === c) ends()
  if (w.goal !== 2 || !m?.on || quiet() || !c.isConnected) { stops(c); w.ups.push(performance.now()); w.at = open(w.goal) ? 1e9 : 0; c.dataset.sign = to; c.lit = null; still(c, Math.max(0, w.goal)); return }          // the candle isn't there, or nothing may move: it's simply the other one
  stops(c); c.dataset.sign = to; w.left = from; w.at = 1e9; w.up = true; hits(c, to === state(to) ? m.on : m.off || [...m.on].reverse().map(([ms, base, ...own]) => [ms, 1 - base, ...own]))
}
// One after the other they answer, from the first to the last, and lie down again
export const greets = l => l.forEach((c, i) => setTimeout(() => { if (c.isConnected) strike(c, true) }, i * 110))
// One drawing further. at: how many of "comes" it stands above rest; from their number on it's lit
function goes(c) {
  const w = c.wakes, m = moves(c), n = m?.comes?.length || 0, now = performance.now(), next = ms => { w.t = setTimeout(goes, ms, c) }; w.t = 0; w.at = Math.min(w.at, n + 1); if (!c.isConnected) { stops(c); w.at = open(w.goal) ? n + 1 : 0; return still(c, w.goal) }
  let up = w.struck >= 0 || open(w.goal); if (up && !w.up && w.at <= n) { const ms = w.struck < 0 ? soon(w, now) : 0; if (ms) { if (!w.at && !w.fade) return next(ms); up = false } else w.ups.push(now) } w.up = up
  const top = w.struck >= 0 || w.goal === 2 ? 2 : 3
  if (up) w.fade = 0; if (w.line && w.struck >= 0) w.at = Math.max(w.at, w.calm ? 0 : n + 1)          // pressed before it's lit: lit at once, for no drawing is there for one picture only
  if (up && w.at <= n) {
    if (++w.at <= n) { const d = m.comes[w.at - 1]; paint(c, "comes" + w.at, d, w.at / (n + 1), top); return next(w.struck >= 0 && !w.calm ? FAST : d[0]) }
  }
  if (w.struck >= 0) { const d = w.hit[w.struck]; if (d) { paint(c, (w.left ? "over" : "struck") + w.struck, d, 1, 2); w.struck++; return next(d[0]) } w.struck = -1; w.left = ""; if (!open(w.goal)) { still(c, 2); return next(w.line ? HOLD : 30) } }
  // The candle has gone on. Beside a line the sign only gets darker now, in its place, as it is at rest, and broken off early it's there at once: what the candle did to it doesn't run backwards, or two would move at once and the one just left would be the lighter one
  if (!up && w.line && (w.at || w.fade)) { const l = m.gone || FADE, now = w.fade || w.at > n ? 1 : w.at / (n + 1) * .6, d = l.find((d, i) => i >= w.fade && d[3] < now); w.at = 0; if (d) { w.fade = l.indexOf(d) + 1; paint(c, "gone", d, 1, 2); return next(d[0]) } w.fade = 0 }
  if (!up && w.at) { if (--w.at) { const d = m.comes[w.at - 1]; paint(c, "comes" + w.at, d, w.at / (n + 1), 2); return next(Math.round(d[0] * .7)) } }
  if (!w.at && open(w.goal)) { still(c, 1); return next(soon(w, now)) }          // wanted again too soon: it waits at rest
  still(c, w.goal); busy = w.since = now; if (w.goal === 2) live = now + between(FIRST)          // whoever has just got there sees it stand first
}
// --- by themselves
let small = null, busy = 0, live = 0, stir = 0, stirred = -1e9, last = null, lastOne = new Map()
const ends = () => { const s = small; small = null; if (s) still(s.c, s.c.wakes.goal) }
// With every beat of the flame. on: somebody is there and looks at this page. row: the signs on the left one can see just now. here: the one of the list that is awake, if there is one
export function lives(on, row, here) {
  const now = performance.now(); if (!on || quiet()) { ends(); live = stir = 0; return }
  if (small) { const s = small, d = s.of[s.i]; if (!d) { ends(); if (s.lit) live = now + between(LIVES); else { stirred = now; stir = now + between(STIRS) } busy = now; return } if (!s.n) paint(s.c, s.what + s.i, d, s.lit ? 1 : 0, s.c.wakes.goal === 2 ? 2 : 3); if (++s.n >= d[0]) { s.n = 0; s.i++ } return }
  const all = [...row, here].filter(c => c?.wakes && moves(c)); if (all.some(c => c.wakes.t || c.wakes.struck >= 0)) busy = now; live ||= now + between(FIRST); stir ||= Math.max(now + between(FIRST), stirred + STIRS[0]); if (now - busy < CALM) return
  const on_ = all.find(c => moves(c).lives && open(c.wakes.goal) && (c === here || c.wakes.goal === 2)), begins = (c, what) => { const l = moves(c)[what], i = other(l.length, lastOne.get(c) ?? -1); lastOne.set(c, i); small = {c, what: what + i + ".", of: l[i], i: 0, n: 0, lit: what === "lives"}; lives(on, row, here) }
  if (on_ && now >= live) return begins(on_, "lives")
  if (now >= stir) { const l = all.filter(c => c !== on_ && c !== last && moves(c).stirs); if (!l.length) return; last = l[Math.floor(random() * l.length)]; begins(last, last.wakes.goal === 3 ? "lives" : "stirs") }
}
