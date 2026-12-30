// The wall the names stand on. One course of stone for each row. The middle of it moves with the names, the rest stands. The only light is the candle where
// one is, in the colour of the device whose files these are: the edges catch it, not the faces. What it has passed glows on for a breath and sinks back.
// Points of five by five dots, as below. Everything here is reckoned in points.
import {grain, soft, cloud} from "./paint.js"
export const POINT = 5, ROW = 22, dpr = () => devicePixelRatio || 1, unit = () => POINT / dpr()
const abgr = h => (0xff000000 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0
const JOINT = "040306", FACE = "09070b", WORN = "0f0d12", EDGE = "17141b"
export const LIT = {"": ["17141b", "261a1c", "3d2620", "5f3a28", "8a5736"], box: ["17141b", "28161b", "471a20", "74242a", "aa3b38"], go: ["15151f", "17203a", "1d3160", "28509a", "4a83cc"], thor: ["131a19", "14291f", "18442f", "1f6b46", "35a06a"]}
const INK = Object.fromEntries(Object.entries(LIT).map(([k, v]) => [k, Uint32Array.from([0, ...v].map((h, i) => i ? abgr(h) : 0))]))
const MIX = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5), TILE = 9, FAR = 128, PASS = 620
export const TALL = ROW * TILE
// How much of the light is gone after so many points, in tones: to the right far along the row, up one course, down half a one
const loss = steps => { const t = new Float32Array(FAR); for (let d = 0, i = 0; d < FAR; d++) { while (i + 1 < steps.length - 1 && d > steps[i + 1]) i++; t[d] = i + (d - steps[i]) / (steps[i + 1] - steps[i]) } return t.map(v => v * v) }
const RIGHT = loss([0, 4, 8, 25, 60, 110]), LEFT = loss([0, 3, 5, 9, 16, 28]), UP = loss([0, 4, 7, 12, 18, 27]), DOWN = loss([0, 4, 7, 12, 17, 26])
// Nine courses, then again: blocks of different length, worn, here and there a corner gone. what: 0 face, 1 joint, 2 upper edge, 3 its left, 4 its right, 5 the foot
let tile = null
export const stones = w => {
  if (tile && tile.w >= w) return tile; w = Math.max(w, 390); const n = w * TALL, t = {w, what: new Uint8Array(n), rough: new Float32Array(n), dark: new Uint32Array(n), id: new Uint16Array(n), mid: new Float32Array(TILE * 32)}, tones = [JOINT, FACE, WORN, EDGE].map(abgr)
  for (let r = 0; r < TILE; r++) { const ends = [-Math.round(40 * grain(r, 3))]; while (ends[ends.length - 1] < w) ends.push(ends[ends.length - 1] + 40 + Math.round(52 * grain(ends.length, r + 20)))
    for (let i = 0; i + 1 < ends.length; i++) t.mid[r * 32 + i] = (ends[i] + ends[i + 1]) / 2
    for (let v = 0; v < ROW; v++) for (let x = 0, i = 0; x < w; x++) { while (ends[i + 1] <= x) i++; const a = x - ends[i], b = ends[i + 1] - 1 - x, side = Math.min(a, b), low = ROW - 1 - v, gone = grain(i, r + 50) > .5 ? 2 + 3 * grain(r, i) : 1, top = grain(i, r + 90) > .6 ? 2 + 2 * grain(i, r) : 0
      const joint = low === 0 || a === 0 || low + side < gone || v + b < top, upper = v === 0 || v + b === Math.ceil(top) && top > 0, k = (r * ROW + v) * w + x, worn = cloud(x * .055 + r * 7, v * .1, 2), crumb = soft(x * .5, v * .5 + r * 30)
      t.what[k] = joint ? 1 : upper ? 2 : a === 1 ? 3 : b === 0 ? 4 : low === 1 ? 5 : 0; t.id[k] = r * 32 + i
      t.rough[k] = (grain(i, r + 7) - .5) * .5 + (worn > .62 ? -.45 : worn < .38 ? .4 : 0) + (crumb > .84 ? -.8 : 0) + (soft(x * .27 + 40, v * .33 + r * 11) - .5) * 1.15 + MIX[(v & 3) * 4 + (x & 3)] * .28
      const kept = grain(i, r + 33) < .36, broken = soft(x * .11 + i * 9, r * 5) > .4 && grain(x, r + 5) > .12
      t.dark[k] = joint ? tones[0] : upper && kept && broken ? tones[3] : (worn < .31 && MIX[(v & 3) * 4 + (x & 3)] * .6 + (.31 - worn) * 9 > .1) ? tones[2] : tones[1] } }
  return tile = t
}
export class Wall {
  constructor(canvas) { this.c = canvas; this.g = canvas.getContext("2d", {alpha: false, willReadFrequently: true}); this.lamps = []; this.head = ""; this.top = 0; this.scroll = 0; this.part = null; this.wave = 0; this.spine = null }          // spine: where it hangs down this wall, it paints
  size() { const r = this.c.getBoundingClientRect(), w = Math.ceil(r.width * dpr() / POINT - .35), h = Math.ceil(r.height * dpr() / POINT - .35); if (w < 1 || h < 1 || w === this.w && h === this.h) return; this.c.width = w; this.c.height = h; this.w = w; this.h = h; this.out = this.g.createImageData(w, h); this.pix = new Uint32Array(this.out.data.buffer); this.tone = new Uint8Array(w * h) }
  // top: where a course begins. part: the piece that moves with the names, [left, top, right, bottom]
  lay(top, part = null) { this.top = top; this.part = part }
  // x, y: the heart of the flame, or null for none. low: how much weaker than a candle, in tones. scroll: how far the names have moved
  light(x, y, {scroll = 0, low = 0, head = this.head, keep = true} = {}) {
    if (this.spine?.here) { this.scroll = scroll; this.head = head; this.lamps = x == null ? [] : [{x: Math.round(x), y: Math.round(y), low, head}]; return this.draw() }
    const a = this.lamps[0], moved = scroll - this.scroll; this.scroll = scroll; for (const l of this.lamps) if (l.old && this.part) l.y -= moved
    if (a && !a.old) { if (x == null) this.lamps[0] = {...a, old: performance.now()}; else if (keep && (Math.abs(a.y - moved - y) >= ROW * .7 || Math.abs(a.x - x) > ROW)) this.lamps.splice(0, 1, {...a, y: this.part ? a.y - moved : a.y, old: performance.now()}); else this.lamps.shift(); this.lamps.length = Math.min(this.lamps.length, 8) }
    if (x != null) this.lamps.unshift({x: Math.round(x), y: Math.round(y), low, head}); this.head = head; this.draw(); this.fade()
  }
  // The glow of what was passed sinks back, about 30 times a second and only as long as there's some
  fade() { if (this.due || !this.lamps.some(l => l.old) && !this.run) return; this.due = setTimeout(() => { this.due = 0; const t = performance.now(); this.lamps = this.lamps.filter(l => !l.old || t - l.old < PASS); if (this.run && t - this.run.t0 > this.run.long + 420) this.run = null; this.draw(); this.fade() }, 32) }
  flick(k) { if (this.lamps.length && this.wave !== k) { this.wave = k; this.draw() } }
  // Light runs over the whole wall, stone by stone, from the left to the right
  dawn(head, long = 480) { this.run = {t0: performance.now(), long, head}; this.draw(); this.fade() }
  draw() {          // the page may have got narrower or lower before lay() has told where the names are now: only what's still on it counts
    this.size(); if (!this.w) return; if (this.spine?.here) return this.spine.draws(); const {w, h, pix, tone} = this, T = stones(w), W = T.w, cut = this.part && [Math.max(0, this.part[0]), Math.max(0, this.part[1]), Math.min(w, this.part[2]), Math.min(h, this.part[3])], P = cut && cut[2] > cut[0] && cut[3] > cut[1] ? cut : null, now = performance.now(), at = (y, s) => (((y - this.top + s) % TALL) + TALL) % TALL * W
    for (let y = 0; y < h; y++) { const v = at(y, 0); pix.set(T.dark.subarray(v, v + w), y * w); if (P && y >= P[1] && y < P[3]) { const s = at(y, this.scroll); pix.set(T.dark.subarray(s + P[0], s + P[2]), y * w + P[0]) } }
    if (this.lamps.length || this.run) tone.fill(0)
    for (const l of this.lamps) {
      const old = l.old ? 2 + 4 * (now - l.old) / PASS : 0, full = 6 - (l.low || 0) - old + (l.old ? 0 : this.wave); if (full <= .2) continue
      const C = INK[l.head] || INK[""], x0 = Math.max(0, l.x - 32), x1 = Math.min(w, l.x + 112), y0 = Math.max(0, l.y - 28), y1 = Math.min(h, l.y + 27)
      for (let y = y0; y < y1; y++) { const v0 = at(y, 0), v1 = at(y, this.scroll), inside = P && y >= P[1] && y < P[3], dy = y - l.y, ey = dy < 0 ? UP[-dy] : DOWN[dy]; if (ey > 36) continue
        for (let x = x0; x < x1; x++) { const dx = x - l.x, L = full - Math.sqrt(ey + (dx < 0 ? LEFT[-dx] : RIGHT[dx])); if (L < -.4) { if (dx > 0) break; continue }
          const i = y * w + x, k = (inside && x >= P[0] && x < P[2] ? v1 : v0) + x, q = T.what[k], e = L + T.rough[k] * (L > 3 ? 1.1 : .9)
          const n = q === 1 ? L - 2.6 : q === 2 ? Math.max(e, L * .9) + 1 : q === 3 ? e + (dx > 0 ? 1 : -.5) : q === 4 ? e + (dx < 0 ? 1 : -.5) : q === 5 ? e - .6 : e, c = n >= 5 ? 5 : n | 0
          if (n >= 1 && c > tone[i]) { tone[i] = c; pix[i] = C[c] } else if (q === 1 && !tone[i] && L > .6) pix[i] = INK_DARK } } }
    if (this.run) { const r = this.run, C = INK[r.head] || INK[""], t = now - r.t0, lit = this.lit ||= new Float32Array(TILE * 32); for (let i = 0; i < lit.length; i++) { const a = t - r.long * T.mid[i] / w - 60 * grain(i, 71); lit[i] = a < 0 ? 0 : a < 50 ? 2.9 : 2.9 * (1 - (a - 50) / 330) }
      for (let y = 0, i = 0; y < h; y++) { const v0 = at(y, 0), v1 = at(y, this.scroll), inside = P && y >= P[1] && y < P[3]; for (let x = 0; x < w; x++, i++) { const k = (inside && x >= P[0] && x < P[2] ? v1 : v0) + x, L = lit[T.id[k]]; if (L <= .3) continue; const q = T.what[k], n = q === 1 ? 0 : L + T.rough[k] * .8 + (q === 2 || q === 3 ? 1 : q === 5 ? -.6 : 0), c = n >= 4 ? 4 : n | 0; if (n >= 1 && c > tone[i]) { tone[i] = c; pix[i] = C[c] } } } }
    this.g.putImageData(this.out, 0, 0)
  }
}
const INK_DARK = abgr(JOINT)
