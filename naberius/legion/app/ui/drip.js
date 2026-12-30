// Wax that runs. One bead at a time, rarely, and never where the last one was. It fills at the rim where a run already begins, for seconds, hangs, lets go, takes the track of that run, quick at first and slower with every row,
// stops, gets broader, and goes from pale to dull before one's eyes, from its neck down. And there it stays: the next one in that track gets a little further. So after an evening the candles aren't quite the same any more.
// How real wax does it: reference/candles/LEARNED.md, B1 to B4
import {MAT as M} from "./paint.js"
import {GROUPS, over, wet, sliced, leaning, cooled} from "./candles.js"
// i, k: which candle of which group. c: in which column of it, side: to which side the head is thicker. ends: how many rows below its rim the first one stops, the second one, and so on. The last one is as far as it ever gets
const TRACKS = [
  {i: 1, k: 1, c: 2, side: 1, ends: [13, 16, 19]}, {i: 0, k: 1, c: 3, side: -1, ends: [13, 17, 20]}, {i: 5, k: 1, c: 3, side: -1, ends: [10, 14]}, {i: 1, k: 2, c: 3, side: 1, ends: [15, 19, 23]}, {i: 4, k: 0, c: 1, side: 1, ends: [9, 12]}, {i: 7, k: 0, c: 1, side: 1, ends: [7]},
  {i: 0, k: 2, c: 2, side: 1, ends: [11, 14]}, {i: 3, k: 1, c: 2, side: 1, ends: [9, 12]}, {i: 0, k: 0, c: 3, side: -1, ends: [7, 9]}, {i: 6, k: 0, c: 4, side: -1, ends: [6]}, {i: 1, k: 0, c: 3, side: -1, ends: [8]}, {i: 2, k: 0, c: 1, side: 1, ends: [8, 10]}]
  .map(t => { const [x, y, h, w] = GROUPS(0, 0)[t.i].list[t.k], X = x - Math.floor(w / 2) + t.c, p = y - h + 1; return {...t, path: Array.from({length: Math.max(...t.ends) + 1}, (_, j) => [X, p + j]), done: 0} })
// The one over the skull: from the rim over the cap and the brow into the near eye. There it hangs, the only light in that hole, until it's too heavy, and runs over the lower lid.
// Each has a way of its own, or in the end there'd be one straight line down the skull, as if it were split: the first sets on the cheekbone, the next stays in the hollow of the eye and lies there, only the third gets to the teeth.
// Those after that make thicker what is there and no longer: on the brow, and under the eye, like a tear that has stopped. ways: [which way from the brow down, to which side it's thick, in which rows more than a thread stays behind it, how much stays behind it: less with every one, so it's thin and dark between two lumps, how much duller its lump is than the first one]
// On bone a thread would be blood, wax hangs together as lump under lump. hole: from where to where it's in the hollow of the eye: there it stays dark, or it would be no hole any more
const BROW = Array.from({length: 14}, (_, j) => [-1, j - 7]), EYE = [...BROW, [-1, 7], [-1, 8], [-1, 9]], CHEEK = [...EYE, [-1, 10], [-1, 11], [-1, 12], [-1, 13], [-1, 14]]
const SKULL = {i: 8, k: 0, side: 1, rests: 16, hole: [14, 17], after: 3, ways: [[CHEEK, 1, [18, 20], .9], [[...EYE, [0, 10], [0, 11]], 1, [], .9, 1.7], [[...CHEEK, [0, 15], [0, 16]], 1, [], -1.8, .7], [BROW, 1, [11], -.4, .9], [CHEEK, -1, [], -1.6, 1.3], [[...EYE, [0, 10], [0, 11]], 1, [], .9, 1.7]]}
const mix = (a, b, k) => a + (b - a) * k
export class Drips {
  constructor(rand) { this.rand = rand; this.n = 0; this.dots = GROUPS(0, 0).map(() => new Map()); this.head = null; this.tracks = [...TRACKS, SKULL].map(t => ({...t, done: 0})); this.last = []; this.count = 0; this.wait = this.between(5, 11) * 24; this.g = null }
  between(a, b) { return a + (b - a) * this.rand() }
  step(life) {
    this.n++; const cut = life.s.cut, gone = t => !!cut && (cut.i ?? 1) === t.i && cut.only.includes(t.k); this.free = t => !gone(t); if (this.g && gone(this.last[0])) { this.g = this.head = null; this.wait = 24 * 11 }          // a candle that's cut through: nothing runs on it any more
    if (life.held || --this.wait > 0) return; this.g ||= this.runs(this.next(), life); const r = this.g.next(); if (r.done) { this.g = null; this.wait = Math.round(24 * this.between(11, 38)) } else this.wait = Math.round(r.value)
  }
  // The skull is the third or fourth, and then every seventh or eighth: often enough that somebody sees it some day, too seldom to wait for it
  next() {
    const skull = this.tracks.at(-1), free = this.tracks.filter(t => t !== skull && this.free(t) && !this.last.includes(t) && t.i !== this.last[0]?.i), t = ++this.count >= (this.turn ??= 3 + Math.round(this.rand())) ? skull : free[Math.floor(this.rand() * free.length)]
    if (t === skull) this.turn = this.count + 7 + Math.round(this.rand()); this.last = [t, ...this.last].slice(0, 5); return t
  }
  // A point of wax: to: the step it has when it's cold, hot: the one it has now, slow: how many moments it takes to get there. Where wax has set before it only gets thicker, never thinner
  wets(i, x, y, to, hot, slow) { const key = x + "," + y, was = this.dots[i].get(key); this.dots[i].set(key, {x, y, c: this.head?.k ?? was?.c ?? this.last[0]?.k, to: was && !was.dark ? Math.max(was.to, to) : to, hot, at: this.n, slow}) }
  // It lies on what's under it: there it's darker by a step
  shades(i, x, y) { const v = over(i, x, y), was = this.dots[i].get(x + "," + y); if (v >= 0 && !was) this.dots[i].set(x + "," + y, {x, y, c: this.last[0]?.k, to: Math.max(.8, v - 1.1), hot: v, at: this.n, slow: 30, dark: true}) }
  cold(i, x, y, more) { const v = over(i, x, y); return v < 0 ? 3.2 + .8 * more : Math.min(6.6, v + more) }
  *runs(t, life) {
    const {i} = t, [path, side, wide, stays = .9, dull = 0] = t.ways ? t.ways[t.done < t.ways.length ? t.done : t.after + (t.done - t.after) % (t.ways.length - t.after)] : [t.path, t.side], end = t.ways ? path.length - 1 : t.ends[Math.min(t.done, t.ends.length - 1)], h = this.head = {i, k: t.k, side, at: 0, fill: 0, x: path[0][0], y: path[0][1]}, f = life.air.flames[i][t.k]
    for (let k = 1; k <= 5; k++) { h.fill = k; yield this.between(13, 26) }          // the rim gets lighter, then there's a little hill on it, and it grows
    yield this.between(16, 34); f.vH += .05; f.vLean -= side * .04          // so much has gone at once: the flame feels it
    h.fill = 6; for (let j = 1; j <= end; j++) {
      const [x, y] = path[j], [px, py] = path[j - 1], left = end - j; const deep = t.hole && j > t.hole[0] && j <= t.hole[1] + 1; this.wets(i, px, py, deep ? 1.7 : this.cold(i, px, py, stays), 6.2, 90); if (wide?.includes(j - 1)) this.wets(i, px + side, py, this.cold(i, px + side, py, -1.2), 5.2, 70); if (j > 1) { const [qx, qy] = path[j - 2]; this.wets(i, qx, qy, 0, 5.4, 80) }
      h.at = j; h.x = x; h.y = y; if (j === t.rests) { h.hangs = true; yield this.between(30, 46); h.hangs = false; yield 5 } else yield j < 4 ? 6 - j : left > 4 ? (j % 3 ? 2 : 3) : [16, 11, 7, 5, 3][left]
    }
    // it has stopped, gets broader and sets: the neck first, its lower end last
    const {x, y} = h; for (const [dx, dy, more, hot, slow] of [[0, -2, 1, 5.6, 70], [0, -1, 2.3, 6.6, 120], [0, 0, 1.6, 7.2, 190], [side, 0, .5, 6, 170]]) this.wets(i, x + dx, y + dy, this.cold(i, x + dx, y + dy, more - dull), hot, slow); this.head = null; this.shades(i, x, y + 1); this.shades(i, x + side, y + 1)
    yield 9; this.wets(i, x + side, y - 1, this.cold(i, x + side, y - 1, 1.2 - dull), 5.8, 130); t.done++
    if (!t.ways && this.rand() < .25) {          // its skin holds, but inside it's still running: a small one breaks out beside it
      yield this.between(30, 80); for (let j = 0; j < 4; j++) { const X = x + side, Y = y - 1 + j; if (j > 1 && over(i, X, Y) < 0) break; if (j) this.wets(i, X, Y - 1, this.cold(i, X, Y - 1, .6), 5.4, 80); this.wets(i, X, Y, this.cold(i, X, Y, 1.2), 6.6, 130); yield 4 + 4 * j }
    }
    yield 1
  }
  // What's to be seen of it on this group just now: [x, y, step], from its place on the ground
  *of(i) {
    for (const d of this.dots[i].values()) { const k = Math.min(1, (this.n - d.at) / d.slow); yield [d.x, d.y, mix(d.hot, d.to, k * (2 - k)), d.c] }
    const h = this.head; if (!h || h.i !== i) return; const {x, y, side, fill} = h, was = (a, b) => Math.max(0, over(i, a, b))
    if (fill < 6) { yield [x, y, mix(was(x, y), 7.3, Math.min(1, fill / 3))]; if (fill > 1) yield [x, y + 1, mix(was(x, y + 1), 6.9, (fill - 1) / 4)]; if (fill > 3) yield [x + side, y + 1, mix(was(x + side, y + 1), 6, (fill - 3) / 2)]; if (fill > 4) yield [x, y + 2, 6.2]; return }
    if (h.at > 1) yield [x, y - 2, 5.6]; yield [x, y - 1, 6.6]; yield [x, y, 7.3]; yield [x + side, y, 6]; if (h.hangs) yield [x, y + 1, 6.4]
  }
}
// Laid onto the picture of its group, point by point. On a candle that's cut through it goes along with the piece it has set on, and once that's gone only what is below the cut is left
export const wetted = (stage, drips, i, x, y, cut) => {
  const cuts = {}; for (const [a, b, v, k = drips.head?.k] of drips.of(i)) { const c = cut ? cuts[k] ??= sliced(i, k, cut) || 0 : 0, up = c && b < c.low(a); if (up && !c.top) continue
    const [p, q] = up ? leaning(c)(a, b) : [a, b], [dx, dy] = up ? c.top : [0, 0]; stage.dot(x + p + dx, y + q + dy, M.cwax, wet(i, b, c ? cooled(c, b, v) : v)) }
}
