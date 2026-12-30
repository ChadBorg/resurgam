// How full the Thor is, where there's no room for a bottle: over the open keyboard, in the strip nine dots high. A stone gutter with blood in it. It says "Thor", or it would be taken for the battery of the device one is looking at.
// Charging it bubbles over the edge. From 15 % down it gets louder like the bottles: the number and the edge light up and the last blood beats. If nobody knows it's grey and has no number.
import {el, fill} from "./dom.js"
import {power} from "./kinds.js"
import {LOW, loud} from "./bottle.js"
import {int} from "./blood.js"
export const W = 23, H = 7, TICK = 2080          // the light changes once in two seconds while it beats, never more often
const inks = l => l.split(" ").map(int), EDGE = inks("dcd2d6 a0909a 5c434a"), LIT = [inks("ffe0d0 f0a094 b04a50"), inks("fff3dc ffc4b4 ee6a60")], GONE = inks("6b6260 3a3634 120d0d 4a4342"), DRY = inks("2b151c 1c0c11"), FULL = inks("ee4450 98102a"), LAST = inks("8a1423 5e0e17"), [FROTH, RISES] = inks("e08a96 c41a36")
// level: 0 to 1, or null when nobody knows. fed: it charges. beat: 0 or 1 while it's loud, else null. Every fifth dot of the edge is a mark
export function gutter(level, fed = false, beat = null) {
  const d = new Uint32Array(W * H), put = (x, y, c) => { d[y * W + x] = c }, end = level === null ? -1 : 1 + Math.round(20 * level), ink = beat === 1 ? FULL : !fed && level * 100 < LOW ? LAST : FULL, rim = beat === null ? EDGE : LIT[beat]
  for (let x = 1; x < W - 1; x++) { const mark = x % 5 === 1, gap = x < 11 && [2, 3, 7, 8, 9].includes(x); if (level === null) { put(x, 2, GONE[0]); for (const y of [3, 4]) put(x, y, GONE[gap ? 2 : 1]); put(x, 5, GONE[3]); continue } put(x, 2, rim[mark ? 0 : 1]); put(x, 3, x <= end ? ink[0] : DRY[0]); put(x, 4, x <= end ? ink[1] : DRY[1]); put(x, 5, rim[mark ? 1 : 2]) }
  if (fed) for (const x of [3, 7, 10, 14, 18]) if (x < end) { put(x, 1, FROTH); put(x, 2, RISES) } return d
}
export class Bar {
  constructor() { this.canvas = el("canvas", {width: W, height: H, "aria-hidden": "true"}); this.name = el("b", {}, "Thor"); this.says = el("span"); this.el = el("span", {class: "blood-bar"}, this.name, this.says, this.canvas); this.beat = 0; this.on = false; this.feels({}) }
  // What the Thor says of itself (Shell.onSense). It paints only when the number or the cord has changed
  feels(s) {
    const n = s?.battery == null ? null : Math.max(0, Math.min(100, s.battery)), word = n === null ? "unknown" : power(s), key = `${n} ${word}`; if (key === this.key) return; this.key = key; this.n = n; this.word = word; this.loud = loud(n, word); this.beat = 0
    this.el.classList.toggle("loud", this.loud); this.el.classList.toggle("off", n === null); fill(this.says, n === null ? "" : `${n} %`); this.el.setAttribute("aria-label", n === null ? "Thor" : `Thor ${n} %${word === "charging" ? ", charging" : ""}`); this.paint(); this.clock()
  }
  // Whether it's to be seen at all: nothing beats behind a closed keyboard. calm: a picture runs on the same screen, and then nothing beats either
  shown(on, calm = false) { this.on = !!on; this.calm = !!calm; this.clock() }
  clock() { const run = this.on && !this.calm && this.loud; if (!run) { clearInterval(this.timer); this.timer = 0; if (this.beat) { this.beat = 0; this.paint() } } else if (!this.timer) this.timer = setInterval(() => { if (document.hidden) return; this.beat ^= 1; this.paint() }, TICK) }
  paint() { const d = gutter(this.n === null ? null : this.n / 100, this.word === "charging", this.loud ? this.beat : null); this.canvas.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(d.buffer), W, H), 0, 0) }
}
