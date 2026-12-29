// Somebody wants him in the middle of it: a letter, or another device calls. Then his bats come over the picture, from one side to the other and more than one can count, and tear it down on their way.
// Behind them he sits in his chair and reads. Both screens have it, each for itself. It takes less than a second.
import {flyer} from "../bat.js"
import {MAT as M, zoomed} from "../paint.js"
import {MATS, palette} from "../light.js"
import {Reel} from "./reel.js"
export const LONG = 15, PACE = 13          // moments until it's over, and how many of them a bat needs from one side to the other
const BEATS = 6, SIZES = [2.5, 1.7], MANY = 30, h1 = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v) }
let flock = null
// A bat in the colours of the cave where no candle is near
function shaded(s, pal) {
  const c = document.createElement("canvas"); c.width = s.w; c.height = s.h; const g = c.getContext("2d"), img = g.createImageData(s.w, s.h), d = s.data, o = img.data
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const t = Math.max(0, Math.min(7, Math.round(2.2 + d[i + 3] / 16 - 8 + (127 - d[i + 2]) / 60 + (d[i + 1] - 127) / 110))), p = ((d[i] % MATS) * 8 + t) * 4, eye = d[i] === M.eye; o[i] = eye ? 255 : pal[p]; o[i + 1] = eye ? 47 : pal[p + 1]; o[i + 2] = eye ? 73 : pal[p + 2]; o[i + 3] = 255 } g.putImageData(img, 0, 0); return {c, x: s.ox, y: s.oy}
}
// They're drawn before anything begins, one after the other
export function* bats() { if (flock) return; const pal = palette(), all = []; for (const z of SIZES) for (let k = 0; k < BEATS; k++) { const s = zoomed(z, () => flyer({phase: k / BEATS * 2 * Math.PI, mouth: k % 3 ? 0 : .6, look: -1, tilt: -10, room: 3})).trimmed(); yield; all.push(shaded(s, pal)); yield } flock = all }
// from: the canvas whose last picture is torn down. on: where the new one hangs until it's over
export class Swarm {
  constructor(from, on) {
    const w = this.w = from.width, h = this.h = from.height, fresh = () => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c }, s = getComputedStyle(from); this.old = fresh(); this.c = fresh(); Object.assign(this.c.style, {position: "absolute", left: s.left, top: s.top, width: s.width, height: s.height, imageRendering: "pixelated", pointerEvents: "none", zIndex: 4, background: "transparent"}); this.c.className = "swarm"
    this.g = this.c.getContext("2d"); this.o = this.old.getContext("2d"); this.o.globalAlpha = +s.opacity; this.o.drawImage(from, 0, 0); this.o.globalAlpha = 1; this.o.globalCompositeOperation = "destination-out"; const big = this.big = h / 216, out = 110 * big, way = w + 2 * out, rows = Math.ceil(MANY / 3)
    // three deep, and no two at the same height, so there's no gap from top to bottom
    this.all = Array.from({length: rows * 3}, (_, i) => { const deep = i % 3; return {x: w + out + deep * 34 * big + 44 * big * h1(i), y: h * (Math.floor(i / 3) + .33 * deep + .3 * h1(i + 90)) / rows, v: way / PACE * (1 + .16 * h1(i + 40)), beat: Math.floor(BEATS * h1(i + 7)), size: h1(i + 21) < .72 ? 0 : 1, sway: 5 * h1(i + 60)} })
    this.back = w + out + 150 * big; this.pace = way / (PACE - 1); this.paint(0); on.append(this.c); this.reel = new Reel(Shell.clock(), n => this.step(n), n => { if (!this.over) this.paint(n) })
  }
  step(n) {
    if (n >= LONG) return this.ends(); for (const b of this.all) { const was = b.x; b.x -= b.v; b.y += 2.2 * this.big * Math.sin(n * .7 + b.sway); for (const k of [.33, .66, 1]) this.puts(this.o, b, was + (b.x - was) * k, n) } this.back -= this.pace; this.o.fillRect(Math.round(this.back), 0, this.w * 2, this.h)
  }
  puts(g, b, x, n) { const p = flock?.[b.size * BEATS + (b.beat + n) % BEATS]; if (p) g.drawImage(p.c, Math.round(x - p.x), Math.round(b.y - p.y)) }
  paint(n) { const g = this.g; g.clearRect(0, 0, this.w, this.h); g.drawImage(this.old, 0, 0); for (const b of this.all) this.puts(g, b, b.x, n) }
  ends() { if (this.over) return; this.over = true; this.reel?.ends(); this.c.remove() }
}
