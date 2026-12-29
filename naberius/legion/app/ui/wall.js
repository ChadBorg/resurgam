// The wall behind the names, and the one candle that lights it. The candle stands where the cursor is: what is far from it sinks into the dark.
// The same points as below (five by five dots), the same stone, the same few colours. Into the stone the seal of the device is cut; one sees as much of it as the light finds.
import {grain, soft, cloud} from "./paint.js"
import {MARKS} from "./marks.js"
const STONE = ["09070b", "0b090d", "0f0d12", "17141b", "241a1e", "3a2524", "5a3626", "835334"], CUT = ["070509", "070509", "0a080c", "0d0b10", "150f13", "21161a", "33201d", "4b2f21"], OWN = {box: ["2c0a12", "4a0f1c", "701527"], go: ["0d1636", "152450", "1f3778"], thor: ["0a2418", "0f3825", "165338"]}
const hex = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), MIX = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5)
export const POINT = 5, dpr = () => devicePixelRatio || 1, unit = () => POINT / dpr()
export class Wall {
  constructor(canvas) { this.c = canvas; this.g = canvas.getContext("2d"); this.at = [0, 0]; this.k = 0 }
  // The stone for one device, worked out once
  build(head) {
    const r = this.c.getBoundingClientRect(), w = Math.ceil(r.width * dpr() / POINT), h = Math.ceil(r.height * dpr() / POINT), key = [w, h, head].join(); if (key === this.key || !w) return; this.key = key; this.head = head
    if (this.w !== w || this.h !== h) { this.c.width = w; this.c.height = h; this.w = w; this.h = h; this.out = this.g.createImageData(w, h); this.out.data.fill(255) }
    const lift = this.lift = new Float32Array(w * h), cut = this.cut = new Uint8Array(w * h)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {                                         // long, low blocks of stone, and what broke out of them
      const row = Math.floor((y + 1.6 * soft(x * .06, 3)) / 23), X = x + row * 31 + 2 * soft(y * .2, row), k = Math.floor(X / 58), v = (y + 1.6 * soft(x * .06, 3)) % 23, u = X % 58, joint = v < 1 || u < 1, tone = grain(k, row + 7), worn = cloud(x * .05, y * .07, 2)
      lift[y * w + x] = joint ? -1.5 : (v < 2 ? .45 : 0) + Math.round((tone - .5) * 2) * .35 + (worn > .64 ? -.5 : worn < .34 ? .35 : 0)
    }
    const m = MARKS[head], cx = w * .5, cy = h * .5, R = h * .43, put = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return; cut[y * w + x] = 1; if (y + 1 < h && !cut[(y + 1) * w + x]) lift[(y + 1) * w + x] += .5 }, line = q => { for (let i = 1; i < q.length; i++) { const [a, b] = q[i - 1], [c, d] = q[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) * R)); for (let k = 0; k <= n; k++) put(cx + (a + (c - a) * k / n) * R, cy + (b + (d - b) * k / n) * R) } }
    if (m) { for (const r of m.rings || [1, .8]) { const q = []; for (let i = 0; i <= 160; i++) q.push([r * Math.cos(i / 80 * Math.PI), r * Math.sin(i / 80 * Math.PI)]); line(q) } for (const q of m.strokes) line(q) }
    this.draw(...this.at, this.k)
  }
  // The light at x, y (in the page's units, from the wall's corner); k: how strong. fire: burns in that device's colour
  draw(x, y, k = 1, fire = "") {
    this.at = [x, y]; this.k = k; if (!this.lift) return; const {w, h, lift, cut} = this, d = this.out.data, u = unit(), lx = x / u, ly = y / u, S = this.stone ||= STONE.map(hex), C = this.cutc ||= CUT.map(hex), O = fire ? OWN[fire].map(hex) : null
    for (let j = 0, i = 0; j < h; j++) { const dy = (j - ly) / 15; for (let p = 0; p < w; p++, i++) {
      const dx = (p - lx) / (p < lx ? 24 : 74), v = 5.3 * k / (1 + dx * dx * 1.6 + dy * dy * 1.3), n = Math.max(0, Math.min(7, Math.floor(.55 + v + lift[i] * (.35 + v * .16) + MIX[(j & 3) * 4 + (p & 3)] * .5))), c = cut[i] ? O && n > 1 ? O[Math.min(2, n - 2)] : C[n] : S[n]
      const o = i * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2] } }
    this.g.putImageData(this.out, 0, 0)
  }
}
