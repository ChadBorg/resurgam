// How full a battery is, as a bottle with blood in it (jug.js): small in the list of the devices, large at the foot of the right side. The words come from power() in kinds.js:
// "charging": it moves and bubbles. "resting": it's calm. "still": the number is known, but not whether it charges: calm blood, and it never gets loud. "unknown": grey and empty, nobody lies about blood. "": a device without a battery has no bottle.
// In the large one lies a dead bat (corpse.js). Most of the time it lies still, and only a small bubble comes up from under it. Now and then it twitches, seldomer it tries to heal, and that always fails.
// It has no clock of its own: whoever shows it says when a moment has passed, and it paints only when something has changed since then.
import {canvas} from "./small.js"
import {W, H, jug, phial, seeps} from "./jug.js"
import {clamp, int, lerp, rnd} from "./blood.js"
import {LONG, moves} from "./corpse.js"
export const DEAD = true       // false: nothing lies in the blood, and the bottle is only a bottle
export const LOW = 15          // from here on the sign gets louder, though there's less blood: the number and the outline light up, and the last blood beats. The cord ends that at once
export const loud = (n, word) => n != null && n <= LOW && word === "resting"
// what is drawn for a number and a word. Under LOW the blood is old and dark, and full it stands at the ring with foam on it
export const shape = (n, word) => word === "unknown" || n == null ? {away: true, level: 0} : {level: clamp(n / 100), bubbles: word === "charging" && n < 100, low: n < LOW, foam: n >= 100}
export const EDGE = ["a01c30", "ee4450"], SWAY = 26, BUBBLES = 2, BEAT = 16, REST = {first: [28, 48], calm: [75, 150], fed: [45, 90]}          // in moments of 130 ms: so long it sways after a change, so often it bubbles, so often its light changes while it beats: once in two seconds, never more. REST: how long the bat lies still, at least and at most: after the bottle has come, off the cord, on it
// So long from one small bubble to the next while the bat lies still, 1.5 to 3 seconds and never even; so long each of its three pictures stands, the last one twice as long. Only the patch round it is painted: less than two small patches a second, and none on the cord (there the blood boils) or while the last blood beats
export const SEEP = [12, 23], STEP = 2
const less = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")          // "Remove animations" of Android: then nothing begins by itself
export class Bottle {
  constructor(large) { this.large = large; this.at = large ? canvas(W, H, "jug") : canvas(11, 21, "phial"); this.at.hidden = true; this.n = this.begun = this.till = this.painted = this.patches = this.due = this.nth = this.next = this.bubbles = 0; this.move = this.seep = null }
  // n: 0 to 100, or null. of: whose sign is scratched in it. still: nobody counts moments just now, so it's painted as it will stand
  says(n, word, of, still) {
    const key = `${n} ${word} ${of}`; if (key === this.key) return; const first = this.key === undefined, other = this.of !== of; this.key = key; this.of = of; this.loud = loud(n, word); if (this.at.hidden !== (word === "")) this.at.hidden = word === ""
    this.word = word; if (word === "") { this.lies(); this.s = null; return } const to = shape(n, word), was = this.s; this.s = to; this.from = !first && !other && was && !was.away && !to.away ? this.level : null; this.begun = this.n; this.till = to.away || first || still ? 0 : this.n + SWAY; if (to.away || other || still) this.lies(); if (!this.due) this.waits(REST.first); this.paint()
  }
  // The bat lies still at once: the device has gone, another one is shown, or nobody counts any more. drawn: it's still looked at, so it's painted as it lies
  lies(drawn) { const was = this.move || this.seep; this.move = this.seep = null; this.next = 0; this.due = 0; clearTimeout(this.half); if (was && drawn && this.s) this.paint() }
  waits([a, b]) { this.due = this.n + Math.round(lerp(a, b, rnd(this.nth, 3))) }
  // Does it begin to move now, is it at it, is it over? covered: something lies over the page. What has begun ends, but nothing begins
  acts(covered) {
    if (!DEAD || !this.large || this.s.away) return false; const m = this.move, fed = this.word === "charging"; if (!this.due) this.waits(REST.first)
    if (m) { if (this.n - m.begun < LONG[m.name]) return true; this.move = null; this.waits(fed ? REST.fed : REST.calm); return true }
    if (covered) { this.due = Math.max(this.due, this.n + 12); return false } if (this.n < this.due || this.n < this.till) return false
    const tries = this.s.level > .01 && (fed ? this.nth % 2 : this.nth % 3 === 1); this.nth++; this.move = {name: tries ? fed ? "fed" : "tries" : "twitch", begun: this.n}; return true
  }
  // A moment has passed. Does something move? Only then it's painted. While the bat moves half moments are painted, too, or it would hop
  moment(covered) {
    if (!this.s || this.at.hidden) return false; this.n++; const off = covered || !!less?.matches, acts = this.acts(off), does = acts || this.n <= this.till || this.s.bubbles && !less?.matches && this.n % BUBBLES === 0 || this.loud && this.n % BEAT === 0 || this.breathes(off); if (does && does !== "patch") this.paint()
    if (this.move) { clearTimeout(this.half); this.half = setTimeout(() => { if (this.move && !this.at.hidden && !document.hidden) this.paint(.5) }, 62) } return !!does
  }
  // He lies still, and a small bubble comes up from under him, stands on the blood and is gone. Never right before he moves himself
  breathes(off) {
    const q = this.seep, s = this.s, gap = () => Math.round(lerp(...SEEP, rnd(this.bubbles, 7))); if (!DEAD || !this.large || s.away || s.bubbles || this.loud || s.level < .04) return false
    if (off) { this.next = 0; if (!q) return false; this.seep = null; return this.dabs(q.x, 3) }
    if (q) { const k = (this.n - q.begun) / STEP; if (k % 1 || k === 3) return false; if (k > 3) this.seep = null; return this.dabs(q.x, Math.min(3, k)) }
    if (!this.next) this.next = this.n + gap(); if (this.n < this.next || this.due - this.n < 5 * STEP) return false
    this.bubbles++; this.next = this.n + gap(); this.seep = {x: 28 + Math.floor(rnd(this.bubbles, 5) * 10), begun: this.n}; return this.dabs(this.seep.x, 0)
  }
  // Only the patch round the bubble: what lies there, and the bubble over it
  dabs(x, k) {
    const dots = seeps(this.s.level, x, k); if (!dots) return false; const ys = [0, 1, 2].flatMap(k => seeps(this.s.level, x, k) || []).map(d => d[1]), X = x - 1, Y = Math.min(...ys), w = 4, h = Math.max(...ys) - Y + 1, g = this.at.getContext("2d"), d = g.createImageData(w, h), o = new Uint32Array(d.data.buffer)
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) o[j * w + i] = this.lay[(Y + j) * W + X + i]; for (const [i, j, c] of dots) o[(j - Y) * w + i - X] = int(c); g.putImageData(d, X, Y); this.patches++; return "patch"
  }
  // It's looked at anew: it sways a little, as something does that has just been set down
  stirs() { if (this.s && !this.s.away) { this.lies(); this.waits(REST.first); this.from = null; this.begun = this.n; this.till = this.n + SWAY } }
  paint(half = 0) {
    const s = this.s, i = this.n - this.begun, k = i / SWAY, on = this.n < this.till, level = this.level = on && this.from != null && k < .5 ? lerp(this.from, s.level, 1 - (1 - 2 * k) ** 2) : s.level, beat = this.loud ? (this.n / BEAT | 0) % 2 : 0, o = {...s, level, of: this.of, beat, edge: this.loud ? EDGE[this.large ? beat : 1] : null, rise: s.bubbles ? this.n / BUBBLES : 0}, m = this.move
    const p = this.large ? jug({...o, tilt: -.2 + (on ? 2.4 * (1 - k) ** 2 * Math.sin(i * .62) : 0), t: s.bubbles ? this.n * .16 : 0, corpse: !DEAD || s.away ? null : m ? moves(m.name, this.n - m.begun + half, 25 * level) : {}}) : phial(o), g = this.at.getContext("2d"), d = g.createImageData(p.w, p.h); const all = p.ints(); new Uint32Array(d.data.buffer).set(all); if (this.large) this.lay = all; this.seep = null; g.putImageData(d, 0, 0); this.painted++
  }
}
