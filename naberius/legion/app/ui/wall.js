// The wall the names stand on. One course of stone for each row, and it moves with them. The only light is the candle where one is, and it burns in the
// colour of the device whose files these are. What it passes glows on for a breath and sinks back. Points of five by five dots, as below.
import {grain, soft, cloud} from "./paint.js"
export const POINT = 5, ROW = 23, dpr = () => devicePixelRatio || 1, unit = () => POINT / dpr()
const hex = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), DARK = ["070509", "09070b", "0c0a0f", "0f0d12"]
const LIT = {"": ["17141b", "261a1c", "3d2620", "5f3a28", "8a5736"], box: ["17141b", "28161b", "471a20", "74242a", "aa3b38"], go: ["15151f", "17203a", "1d3160", "28509a", "4a83cc"], thor: ["131a19", "14291f", "18442f", "1f6b46", "35a06a"]}
const TONES = Object.fromEntries(Object.entries(LIT).map(([k, v]) => [k, [...DARK, ...v].map(hex)])), MIX = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5), TILE = 9
let tile = null, tileW = 0
const stone = w => {                                         // nine courses, then again: blocks of different length, worn, here and there a corner gone
  if (tileW >= w) return tile; const t = new Float32Array(w * ROW * TILE)
  for (let r = 0; r < TILE; r++) { const ends = [-Math.round(40 * grain(r, 3))]; while (ends[ends.length - 1] < w) ends.push(ends[ends.length - 1] + 44 + Math.round(58 * grain(ends.length, r + 20)))
    for (let v = 0; v < ROW; v++) for (let x = 0; x < w; x++) { let i = 0; while (ends[i + 1] <= x) i++; const a = x - ends[i], b = ends[i + 1] - 1 - x, edge = Math.min(a, b), chip = grain(i, r + 50) > .55 ? 3 + 4 * grain(r, i) : 1, low = ROW - 1 - v
      const joint = low === 0 || a === 0 || low + edge < chip - 1, worn = cloud(x * .055 + r * 7, v * .1, 2); t[(r * ROW + v) * w + x] = joint ? -2.4 : (v === 0 ? .9 : low === 1 ? -.7 : 0) + (b === 0 ? -.6 : a === 1 ? .5 : 0) + (grain(i, r + 7) - .5) * .7 + (worn > .63 ? -.8 : worn < .36 ? .5 : 0) + (soft(x * .5, v * .5 + r * 30) > .86 ? -.6 : 0) } }
  tile = t; tileW = w; return t
}
export class Wall {
  constructor(canvas) { this.c = canvas; this.g = canvas.getContext("2d", {alpha: false}); this.lamps = []; this.head = "" }
  size() { const r = this.c.getBoundingClientRect(), w = Math.ceil(r.width * dpr() / POINT), h = Math.ceil(r.height * dpr() / POINT); if (!w || w === this.w && h === this.h) return; this.c.width = w; this.c.height = h; this.w = w; this.h = h; this.out = this.g.createImageData(w, h); this.pix = new Uint32Array(this.out.data.buffer); this.wide = Math.max(w, tileW) }
  // x, y: where the candle is, in the page's units from the wall's corner. top: where the first course begins, scroll: how far the names have moved
  light(x, y, {k = 1, top = 0, scroll = 0, long = 1} = {}) { const u = unit(), a = this.lamps[0], X = x / u, Y = y / u, moved = Math.round(scroll / u) - (this.scroll || 0); this.scroll = Math.round(scroll / u); this.top = Math.round(top / u); for (const l of this.lamps) l.y -= moved; if (a && Math.hypot(a.x - X, a.y - Y) > 3) this.lamps.splice(1, 3, {...a, old: performance.now()}, ...this.lamps.slice(1, 3)); this.lamps[0] = {x: X, y: Y, k, long}; this.draw(); this.fade() }
  fade() { if (this.lamps.length < 2 || this.due) return; this.due = setTimeout(() => { this.due = 0; const t = performance.now(); this.lamps = this.lamps.filter((l, i) => !i || t - l.old < 620); this.draw(); this.fade() }, 40) }
  flick(k) { if (this.lamps[0]) { this.wave = k; this.draw() } }
  draw() {
    this.size(); if (!this.w) return; const {w, h, pix} = this, T = stone(w), W = tileW, TH = ROW * TILE, now = performance.now(), C = (TONES[this.head] || TONES[""]).map(([r, g, b]) => 0xff000000 | b << 16 | g << 8 | r)
    const L = this.lamps.map((l, i) => ({...l, k: 6.2 * l.k * (i ? Math.max(0, 1 - (now - l.old) / 620) * .62 : this.wave || 1), a: l.long > 1 ? 1 / 30 : 1 / 26, b: 1 / (l.long > 1 ? 34 : 118 * l.long), c: 1 / (l.long > 1 ? 26 : 15)}))
    for (let y = 0, i = 0; y < h; y++) {
      const v = (((y - this.top + this.scroll) % TH) + TH) % TH * W, near = L.map(l => { const d = (y - l.y) * l.c; return 1 + d * d * 1.5 }), m = (y & 3) * 4
      for (let x = 0; x < w; x++, i++) { let e = 0; for (let q = 0; q < L.length; q++) { const l = L[q], d = x - l.x, s = d < 0 ? d * l.a : d * l.b; e += l.k / (near[q] + s * s * 2.2) } const f = T[v + x], n = 1.35 + e + f * (.4 + e * .2) + MIX[m + (x & 3)] * .7; pix[i] = C[n < 0 ? 0 : n > 8 ? 8 : n | 0] }
    }
    this.g.putImageData(this.out, 0, 0)
  }
}
