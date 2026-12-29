// How things move in the cave: in drawn moments, 24 to the second, in whole points. A movement is a row of poses, and says how many
// moments each one stands. Before anything quick something goes the other way, after it something comes late.
export const RATE = 24
// How long the pauses and the ways are. The one number that makes everything here quicker or slower; what hits, hits as fast as ever
export const PACE = .86, P = n => Math.max(1, Math.round(n * PACE))
export const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const ease = {in: k => k * k, out: k => 1 - (1 - k) * (1 - k), both: k => k * k * (3 - 2 * k), line: k => k}
export const dice = seed => () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
export class Play {
  constructor(seed = 7) { this.n = 0; this.acts = []; this.rand = dice(seed) }
  get time() { return this.n / RATE }
  between(a, b) { return Math.round(a + (b - a) * this.rand()) }
  pick(list) { return list[Math.floor(this.rand() * list.length)] }
  // Starts a movement beside the others. Gives something that says when it's over
  run(g, name = "") { const a = {g, wait: 0, name, over: false}; this.acts.push(a); return a }
  stop(name) { for (const a of this.acts) if (a.name === name) { a.over = true; a.g.return?.() } this.acts = this.acts.filter(a => !a.over) }
  stopIt(a) { a.over = true; a.g.return?.(); this.acts = this.acts.filter(x => x !== a) }
  step() { this.n++; for (const a of [...this.acts]) { if (a.over || --a.wait > 0) continue; const r = this.next(a.g); if (r.done) a.over = true; else a.wait = r.value || 1 } if (this.acts.some(a => a.over)) this.acts = this.acts.filter(a => !a.over) }
  // onSlip: whoever wants everything else to go on when one movement has a mistake in it
  next(g) { if (!this.onSlip) return g.next(); try { return g.next() } catch (e) { this.onSlip(e); return {done: true} } }
  // Does something later, beside everything else. Not while something has just hit: then everybody holds his breath
  later(n, f) { const me = this; return this.run((function* () { yield Math.max(1, n); while (me.held) yield 2; f() })()) }
  *until(...list) { while (list.some(a => !a.over)) yield 1 }
  *all(...gs) { yield* this.until(...gs.map(g => this.run(g))) }
  // Goes there in n moments, in whole points if the thing is drawn on the grid
  *to(o, goal, n, how = ease.both) { const from = {}; for (const k in goal) from[k] = Array.isArray(o[k]) ? [...o[k]] : o[k] ?? 0; for (let i = 1; i <= n; i++) { const k = how(i / n); for (const p in goal) o[p] = Array.isArray(goal[p]) ? goal[p].map((v, j) => lerp(from[p][j], v, k)) : lerp(from[p], goal[p], k); yield 1 } }
}
// A way through the air: through all these points, evenly in time
export const way = p => k => { const n = p.length - 1, at = i => p[clamp(i, 0, n)], u = clamp(k, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)), t = u - i, f = j => { const a = at(i - 1)[j], b = at(i)[j], c = at(i + 1)[j], d = at(i + 2)[j]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t) }; return [f(0), f(1)] }
