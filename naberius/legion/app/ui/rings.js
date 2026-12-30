// The rings of light round the Thor's sticks burn with the cave: this says, for each picture, how much light there is beside the left stick and beside the right one.
// It's read off the very picture that is drawn: the candles that stand at the two edges, next to the sticks, and every other lamp in it. So whoever puts a lamp into the scene has it in the rings, too, and needs nothing from here.
// What the rings make of it (Fire.java) knows the rules: never a flash, still over a game, the owner's own colour back when Legion is left.
import {CX} from "./scene.js"
const NEXT = [0, 1], WAX = 52, FINE = 50          // the two groups of candles beside the sticks (candles.js); how much light one of them gives, as the lamps count; and in how fine steps it's told
const fine = v => Math.round(v * FINE) / FINE, mean = (a, f) => a.reduce((n, x) => n + f(x), 0) / (a.length || 1)
// lamps, fire: what stage.js was given for this picture. s: how the cave stands (Life.state)
export function seen(lamps, fire, s) {
  const more = [0, 0], theirs = [0, 0], add = (x, much, own) => { const right = Math.max(0, Math.min(1, .5 + (x - CX) / 120)); for (const [i, k] of [[0, 1 - right], [1, right]]) { more[i] += k * much / WAX; if (own) theirs[i] += k * much / WAX } }
  for (const l of lamps) if (!l.wax) add(l.x, l.k * Math.abs(l.r), l.own)
  if (fire) add(fire[0], fire[3] * fire[2], true)
  // How high the flames stand and what light falls from them, both together: a ring is one light. 1 is a candle that nobody moves
  const [l, r] = NEXT.map(g => { const f = (s.flames || [])[g], k = s.glow?.[g]?.k ?? 1; return fine(f ? (mean(f, x => x.h / (x.own || 1)) + k) / 2 : k) })
  const own = [0, 1].map(i => { const wax = mean((s.glow || []).map((_, g) => g).filter(g => g % 2 === i || g === 8 && !i), g => s.own?.(g) > .5 ? 1 : 0); return fine((wax + theirs[i]) / (1 + more[i])) }), burns = s.fire > 0 && s.letter
  return {l, r, more: more.map(fine), own: own.map(v => Math.min(1, v)), of: s.from || "box", full: burns ? fine(s.letter.burnt || 0) : -1}
}
export class Rings {
  constructor() { this.was = ""; this.up = false }
  // After each picture. Nothing is said twice
  says(stage, life) {
    if (!Shell.glows || !Shell.state?.().can?.fire) return; const s = life.state, now = {...seen(stage.lamps || [], stage.fire, s), asleep: !!life.asleep && !s.away}, words = JSON.stringify(now); if (words !== this.was) { this.was = words; Shell.glows(now) }
    const up = !!life.up && !s.away; if (up && !this.up) Shell.flare("rises"); this.up = up
  }
  // The cave goes: a candle that nobody moves is left
  stop() { if (this.was) Shell.glows?.({}); this.was = "" }
}
