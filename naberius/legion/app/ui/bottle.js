// How full a battery is, as a bottle with blood in it (jug.js): small in the list of the devices, large at the foot of the right side. The words come from power() in kinds.js:
// "charging": it moves and bubbles. "resting": it's calm. "unknown": grey, nobody lies about blood. "": a device without a battery has no bottle.
// It has no clock of its own: whoever shows it says when a moment has passed, and it paints only when something has changed since then.
import {canvas} from "./small.js"
import {W, H, jug, phial} from "./jug.js"
import {clamp, lerp} from "./blood.js"
export const LOW = 15          // from here on the sign gets louder, though there's less blood: the number and the outline light up, and the last blood beats. The cord ends that at once
export const loud = (n, word) => n != null && n <= LOW && word === "resting"
// what is drawn for a number and a word. Under LOW the blood is old and dark, and full it stands at the ring with foam on it
export const shape = (n, word) => word === "unknown" || n == null ? {away: true, level: 0} : {level: clamp(n / 100), bubbles: word === "charging" && n < 100, low: n < LOW, foam: n >= 100}
export const EDGE = ["a01c30", "ee4450"], SWAY = 26, BUBBLES = 2, BEAT = 16          // in moments of 130 ms: so long it sways after a change, so often it bubbles, so often its light changes while it beats: once in two seconds, never more
export class Bottle {
  constructor(large) { this.large = large; this.at = large ? canvas(W, H, "jug") : canvas(13, 21, "phial"); this.at.hidden = true; this.n = this.begun = this.till = this.painted = 0 }
  // n: 0 to 100, or null. of: whose sign is scratched in it. still: nobody counts moments just now, so it's painted as it will stand
  says(n, word, of, still) {
    const key = `${n} ${word} ${of}`; if (key === this.key) return; const first = this.key === undefined, other = this.of !== of; this.key = key; this.of = of; this.loud = loud(n, word); if (this.at.hidden !== (word === "")) this.at.hidden = word === ""
    if (word === "") { this.s = null; return } const to = shape(n, word), was = this.s; this.s = to; this.from = !first && !other && was && !was.away && !to.away ? this.level : null; this.begun = this.n; this.till = to.away || first || still ? 0 : this.n + SWAY; this.paint()
  }
  // A moment has passed. Does something move? Only then it's painted
  moment() { if (!this.s || this.at.hidden) return false; this.n++; const moves = this.n <= this.till || this.s.bubbles && this.n % BUBBLES === 0 || this.loud && this.n % BEAT === 0; if (moves) this.paint(); return !!moves }
  // It's looked at anew: it sways a little, as something does that has just been set down
  stirs() { if (this.s && !this.s.away) { this.from = null; this.begun = this.n; this.till = this.n + SWAY } }
  paint() {
    const s = this.s, i = this.n - this.begun, k = i / SWAY, on = this.n < this.till, level = this.level = on && this.from != null && k < .5 ? lerp(this.from, s.level, 1 - (1 - 2 * k) ** 2) : s.level, beat = this.loud ? (this.n / BEAT | 0) % 2 : 0, o = {...s, level, of: this.of, beat, edge: this.loud ? EDGE[beat] : null, rise: s.bubbles ? this.n / BUBBLES : 0}
    const p = this.large ? jug({...o, tilt: -.2 + (on ? 2.4 * (1 - k) ** 2 * Math.sin(i * .62) : 0), t: s.bubbles ? this.n * .16 : 0}) : phial(o), g = this.at.getContext("2d"), d = g.createImageData(p.w, p.h); new Uint32Array(d.data.buffer).set(p.ints()); g.putImageData(d, 0, 0); this.painted++
  }
}
