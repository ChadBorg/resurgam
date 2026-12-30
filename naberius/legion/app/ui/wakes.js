// The signs of the row on the left answer: when the candle gets to one, when it's pressed, and a little by themselves. The drawings are in moves.js, the still ones in his.js: every move begins and ends on those.
// What happens by itself hangs on the beat of the candle's flame (main.js), like the letters of the spells: with nobody there, the screen off or something before the page there's no beat, and nothing is painted.
import {HIS} from "./his.js"
import {MOVES} from "./moves.js"
import {shine, tinted} from "./small.js"
// false: they stand still, and one changes at once when the candle gets to it, like every other sign
export const MOVING = true
// However fast somebody goes to and fro, a sign gets light and dark three times a second at most. So it may turn towards the light twice in a second and no more; being struck counts as once, for it's a little darker meanwhile
const TWICE = 1000, soon = (w, now, more = 1) => { w.ups = w.ups.filter(t => now - t < TWICE); const over = w.ups.length + more - 2; return over > 0 ? w.ups[over - 1] + TWICE - now : 0 }
const LIVES = [2600, 3600], STIRS = [8000, 12000], FIRST = [1500, 2000], CALM = 1000          // how long the lit one is still between two small moves; how long until one of the others does something; how long after somebody has come; and so long nothing small begins after anything at all
const FAST = 18                                             // ms for a drawing of a sign that is pressed before it's lit
const less = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)"), quiet = () => !MOVING || !!less?.matches          // "Remove animations" of Android
let seed = 11; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647, between = ([a, b]) => a + random() * (b - a), other = (n, not) => { const i = Math.floor(random() * (n - (not >= 0 && n > 1 ? 1 : 0))); return not >= 0 && n > 1 && i >= not ? i + 1 : i }
const moves = c => MOVES[c.dataset.sign], open = l => l === 2 || l === 3
// The rows of one drawing, and it painted: how warm, from the light at rest to the one it goes to
const drawn = (c, [, base, own]) => (HIS[c.dataset.sign + (base ? "+" : "")]).map((r, y) => own[y] ?? r)
const paint = (c, which, d, warm, top) => { c.lit = null; tinted(c, `${which} ${warm.toFixed(2)} ${top}`, () => drawn(c, d), warm, top) }
const still = (c, l) => { if (c.lit !== l) shine(c, l) }
// Brings a sign to where it has to be: 1 at rest, 2 the candle stands on it, 3 its page is open. Whoever comes in the middle of a move goes on from there
export function wake(c, l) {
  const m = moves(c), w = c.wakes ||= {at: 0, goal: 0, up: false, ups: [], struck: -1, t: 0}; if (w.goal === l) return c; const was = w.goal; w.goal = l; if (small?.c === c) ends()
  if (!m || quiet() || !was || !c.isConnected) { stops(c); w.up = open(l); w.at = w.up ? 1e9 : 0; still(c, l); return c }
  if (w.struck < 0 && !w.t) w.t = setTimeout(goes, 0, c); return c
}
// Pressed: it answers in the next picture, also when the candle wasn't on it, for a finger comes from nowhere. Pressed again right away it's still at it, and the press counts all the same
export function strike(c) { const w = c.wakes, now = performance.now(); if (small?.c === c) ends(); if (!moves(c) || !w || quiet() || w.struck >= 0 || soon(w, now)) return; w.ups.push(now); clearTimeout(w.t); w.t = 0; w.struck = 0; goes(c) }
const stops = c => { clearTimeout(c.wakes.t); c.wakes.t = 0; c.wakes.struck = -1 }
// One drawing further. at: how many of "comes" it stands above rest; from their number on it's lit
function goes(c) {
  const w = c.wakes, m = moves(c), n = m.comes.length, now = performance.now(), next = ms => { w.t = setTimeout(goes, ms, c) }; w.t = 0; w.at = Math.min(w.at, n + 1); if (!c.isConnected) { stops(c); w.at = open(w.goal) ? n + 1 : 0; return still(c, w.goal) }
  let up = w.struck >= 0 || open(w.goal); if (up && !w.up && w.at <= n) { const ms = w.struck < 0 ? soon(w, now) : 0; if (ms) { if (!w.at) return next(ms); up = false } else w.ups.push(now) } w.up = up
  const top = w.struck >= 0 || w.goal === 2 ? 2 : 3
  if (up && w.at <= n) {
    if (++w.at <= n) { const d = m.comes[w.at - 1]; paint(c, "comes" + w.at, d, w.at / (n + 1), top); return next(w.struck >= 0 ? FAST : d[0]) }
  }
  if (w.struck >= 0) { const d = m.struck[w.struck]; if (d) { paint(c, "struck" + w.struck, d, 1, 2); w.struck++; return next(d[0]) } w.struck = -1; if (!open(w.goal)) { still(c, 2); return next(30) } }
  if (!up && w.at) { if (--w.at) { const d = m.comes[w.at - 1]; paint(c, "comes" + w.at, d, w.at / (n + 1), 2); return next(Math.round(d[0] * .7)) } }
  if (!w.at && open(w.goal)) { still(c, 1); return next(soon(w, now)) }          // wanted again too soon: it waits at rest
  still(c, w.goal); busy = now; if (w.goal === 2) live = now + between(FIRST)          // whoever has just got there sees it stand first
}
// --- by themselves
let small = null, busy = 0, live = 0, stir = 0, stirred = -1e9, last = null, lastOne = new Map()
const ends = () => { const s = small; small = null; if (s) still(s.c, s.c.wakes.goal) }
// With every beat of the flame. on: somebody is there and looks at this page. row: the signs one can see just now
export function lives(on, row) {
  const now = performance.now(); if (!on || quiet()) { ends(); live = stir = 0; return }
  if (small) { const s = small, d = s.of[s.i]; if (!d) { ends(); if (s.lit) live = now + between(LIVES); else { stirred = now; stir = now + between(STIRS) } busy = now; return } if (!s.n) paint(s.c, s.what + s.i, d, s.lit ? 1 : 0, s.c.wakes.goal === 2 ? 2 : 3); if (++s.n >= d[0]) { s.n = 0; s.i++ } return }
  const all = row.filter(c => c.wakes && moves(c)); if (all.some(c => c.wakes.t || c.wakes.struck >= 0)) busy = now; live ||= now + between(FIRST); stir ||= Math.max(now + between(FIRST), stirred + STIRS[0]); if (now - busy < CALM) return
  const on_ = all.find(c => c.wakes.goal === 2), begins = (c, what) => { const l = moves(c)[what], i = other(l.length, lastOne.get(c) ?? -1); lastOne.set(c, i); small = {c, what: what + i + ".", of: l[i], i: 0, n: 0, lit: what === "lives"}; lives(on, row) }
  if (on_ && now >= live) return begins(on_, "lives")
  if (now >= stir) { const l = all.filter(c => c !== on_ && c !== last); if (!l.length) return; last = l[Math.floor(random() * l.length)]; begins(last, last.wakes.goal === 3 ? "lives" : "stirs") }
}
