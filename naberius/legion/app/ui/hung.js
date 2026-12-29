// One of his bats sleeps up here, at the foot of the right side: the very drawing from below (flock.js, bat.js), in the three darkest tones one can still see.
// When something is sent it lets go and falls out of the lower edge, and the drops of wax go with it.
import {MAT as M} from "./paint.js"
import {hang, toes} from "./flock.js"
import {flyer} from "./bat.js"
import {canvas} from "./small.js"
const DARK = "#17141b", DIM = "#211e28", RIM = "#322c3a", kept = new Map()
const TONE = {[M.batRim]: () => RIM, [M.batArm]: l => l > 1.6 ? RIM : DIM, [M.batSkin]: l => l < -1 ? "#0c0a0f" : l > 2 ? DIM : DARK, [M.bat]: l => l > 3 ? DIM : DARK, [M.batEar]: l => l < -1 ? "#1f0f16" : "#2c131b", [M.white]: () => "#5a5060", [M.claw]: l => l < 0 ? DIM : "#4a4152", [M.dark]: () => "#040306", [M.eye]: () => "#ff2f49", [M.throat]: () => "#4a0f1c"}
function drawn(key, make) { let c = kept.get(key); if (c) return c; const s = make(); c = document.createElement("canvas"); c.width = s.w; c.height = s.h; c.ox = s.ox; c.oy = s.oy; const g = c.getContext("2d"), d = s.data; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (!d[i + 3]) continue; g.fillStyle = (TONE[d[i]] || (() => DARK))((d[i + 3] - 128) / 16); g.fillRect(x, y, 1, 1) } kept.set(key, c); return c }
const KIND = "front", NOD = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, -1, -1, 0, 0, 0]
export class Sleeper {
  constructor() { this.at = canvas(40, 44, "bat"); this.at.hidden = true; this.sky = canvas(10, 10, "sky"); this.sky.hidden = true; this.gone = false; this.nod = 0 }
  // free: is there room for him just now. x, y: the joint he holds on to
  hang(free, x, y, u) { const show = free && !this.gone; this.free = free; if (!this.falling && this.at.hidden === show) this.at.hidden = !show; const w = `translate(${(x - 20) * u}px, ${(y - 6) * u}px)`; if (this.where !== w) { this.where = w; this.at.style.transform = w } this.x = x; this.y = y; if (show && !this.drawn) this.draw() }
  draw(nod = 0, wake = 0) { this.drawn = true; const g = this.at.getContext("2d"), b = drawn(`h${nod},${wake}`, () => hang(KIND, {deep: 3, nod, wake})), t = drawn("t", () => toes(KIND)); g.clearRect(0, 0, 40, 44); g.drawImage(b, 20 - b.ox, 6 - b.oy); g.drawImage(t, 20 - t.ox, 6 - t.oy) }
  breathe(n) { if (this.at.hidden || this.falling) return; const k = NOD[n % NOD.length]; if (k !== this.nod) { this.nod = k; this.draw(k) } }
  // Light goes over him: he blinks at it and sleeps on
  blink() { if (this.at.hidden || this.falling) return; this.draw(0, .5); setTimeout(() => { if (!this.falling) this.draw(0, 1) }, 90); setTimeout(() => { if (!this.falling) this.draw(0) }, 420) }
  // The copies are done: some time later he hangs there again
  home() { clearTimeout(this.t); this.t = setTimeout(() => { this.gone = false; if (this.free) { this.at.hidden = false; this.draw() } }, 9000) }
  // drops: where the wax sits, in points. below(at): he's out at the lower edge
  fall(G, u, drops, colour, below) {
    const here = !this.at.hidden && !this.gone; if (!here && !drops.length) return; if (here) { this.gone = true; this.draw(0, 1) } clearTimeout(this.t); this.t = setTimeout(() => { if (!this.falling) this.home() }, 20000)
    const c = this.sky, g = c.getContext("2d"), t0 = performance.now(), X = here ? this.x : G.W - 34, wax = drops.map(([x, y], i) => ({x, y, wait: 40 + 34 * i % 260 + 20 * i, side: Math.sign(X - x)})); c.width = G.W; c.height = G.H; c.style.width = G.W * u + "px"; c.style.height = G.H * u + "px"; c.hidden = false; this.falling = true; let told = false
    const step = () => {
      const t = performance.now() - t0; g.clearRect(0, 0, c.width, c.height); let busy = false
      if (here) { const s = (t - 190) / 1000; if (s < 0) busy = true; else { if (!this.at.hidden) this.at.hidden = true; const y = this.y + 14 + 420 * s * s, open = Math.min(1, s / .34), o = open < 1 ? {fold: 1 - Math.round(open * 4) / 4, phase: 1.2, tilt: 180 - 45 * Math.round(open * 4), ear: 1} : {phase: 1.6, tilt: 0, fold: 0}, b = drawn("f" + JSON.stringify(o), () => flyer(o)); if (y < G.H + 30) { busy = true; g.drawImage(b, Math.round(X) - b.ox, Math.round(y) - b.oy) } } }
      for (const w of wax) { const s = (t - 150 - w.wait) / 1000, y = w.y + 480 * Math.max(0, s) ** 2, x = w.x + Math.round(w.side * Math.min(14, 40 * Math.max(0, s))); if (y > G.H + 4) continue; busy = true; const p = Math.round(y), long = s > .25 ? 3 : s > .1 ? 1 : 0; g.fillStyle = colour; g.fillRect(x + 1, p - long, 2, 5 + long); g.fillRect(x, p + 1, 4, 3); g.fillStyle = "#ffe9e4"; g.fillRect(x + 1, p + 1, long ? 1 : 2, 1); g.fillRect(x + 1, p + 2, 1, 1) }
      if (!told && (here ? t > 190 + 1000 * Math.sqrt((G.H - this.y - 14) / 420) : t > 500)) { told = true; below?.(X / G.W, 2 * Math.sqrt(420 * (G.H - this.y - 14))) }
      if (busy || !told) requestAnimationFrame(step); else { c.hidden = true; c.width = c.height = 1; this.falling = false }
    }; requestAnimationFrame(step)
  }
}
