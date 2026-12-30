// The screen opens. He has cut it from corner to corner, and what one has seen of his cave was only a skin: it bleeds along the cut, slips, and is eaten away from both ends of it, stained red first, then black, small fires on the border, until only what was behind it is there.
// It's painted as plain dots, 248 by 216, out of a picture of the cave: one 32-bit colour for each dot (ABGR, as in ImageData), 0 is see-through. n: the moment, 24 a second, 0 is the one in which his blade is through.
// What real things do that bleed and are eaten away: reference/sword/LEARNED.md, "Something that bleeds and is eaten away" and "How paper burns away"
import {cloud, grain} from "./paint.js"
export const W = 248, H = 216, LINE = [6, 14, 242, 198], SLIPS = 8, EATS = 10, GONE = 38
const {abs, floor, hypot, max, min, round, sin, sqrt} = Math, C = h => (0xff000000 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0
const STAIN = "12040a 26060d 3d0b16 5a1020 74162a 8c1a2f a81a31".split(" ").map(C), COAL = "030204 060405 0a0607 120a0a 1a0e10".split(" ").map(C), EMBER = "3d0b16 74201c c05a26 ff9a48".split(" ").map(C), ASH = "3a3242 5a4e66 2a2331".split(" ").map(C), FIRE = "b8302a f27a4c ffb070 ffe9b0".split(" ").map(C), GLOSS = C("f0a0a0"), CUT = C("030204")
const light = c => ((c & 255) * 3 + (c >> 8 & 255) * 6 + (c >> 16 & 255)) / 10
// Where it wells up along the cut, as parts of its length: when, how fat, how far it runs down
const WELLS = [[.09, 0, 2.2, 13], [.235, 2, 3, 38], [.41, 1, 2, 9], [.545, 3, 3.4, 52], [.7, 2, 2.4, 20], [.88, 1, 3, 12]]
export class Eaten {
  constructor(line = LINE) { this.line = line; const [x0, y0, x1, y1] = line, l = this.long = hypot(x1 - x0, y1 - y0); this.d = [(x1 - x0) / l, (y1 - y0) / l]; this.side = this.d[0] < 0 ? -1 : 1 }
  // How far along the cut, and how far below it
  lies(x, y) { const [x0, y0] = this.line, [a, b] = this.d; return [(x - x0) * a + (y - y0) * b, ((y - y0) * a - (x - x0) * b) * this.side] }
  // When each dot is gone, worked out before he cuts, a few rows at a time, one yield after each. It goes in round bites: each grows by itself, and where two meet a horn is left standing between them
  *ready() {
    if (this.when) return; const {long} = this, S = 15, cols = Math.ceil(W / S) + 2, rows = Math.ceil(H / S) + 2, bites = [], T = new Float32Array(W * H); let last = 0
    for (let j = -1; j < rows - 1; j++) for (let i = -1; i < cols - 1; i++) { const x = (i + .15 + .7 * grain(i, j + 40)) * S, y = (j + .15 + .7 * grain(i + 9, j)) * S, [a, b] = this.lies(x, y), m = hypot(max(0, min(a, long - a)) / 1.6, b); bites.push([x, y, EATS + 26 * (m / 160) ** .8 + 1.6 * (grain(i, j) - .5), 4 + 2.4 * grain(i + 3, j + 5)]) }
    for (let y = 0; y < H; y++) { const J = floor(y / S) + 1; for (let x = 0; x < W; x++) { const I = floor(x / S) + 1; let t = 99; for (let j = J - 1; j <= J + 1; j++) for (let i = I - 1; i <= I + 1; i++) { const p = bites[j * cols + i]; if (!p) continue; const v = p[2] + hypot(x - p[0], y - p[1]) / p[3]; if (v < t) t = v } t += 1.5 * (cloud(x * .16, y * .16, 2) - .5); T[y * W + x] = t; if (t > last) last = t } if (y % 12 === 11) yield }
    const k = (GONE - .5 - EATS) / (last - EATS); for (let i = 0; i < T.length; i++) T[i] = EATS + max(.2, (T[i] - EATS) * k)
    this.fires = []; for (let j = 0; j < H / 13; j++) for (let i = 0; i < W / 11; i++) if (grain(i + 70, j) > .42) { const x = floor((i + grain(i, j + 7)) * 11), y = floor((j + grain(i + 5, j)) * 13); if (x < W && y < H) this.fires.push([x, y, T[y * W + x] - 3.4, .7 + .7 * grain(j, i), grain(i, j + 90)]) }
    this.when = T
  }
  // from: the cave as it is now, to: what is laid over what's behind it
  paint(n, from, to) {
    const {when: T, d: [a, b], line: [x0, y0], side} = this, k = n < SLIPS ? 0 : n < SLIPS + 1 ? .5 : 1, sx = round((3 * a - 2 * b * side) * k), sy = round((3 * b + 2 * a * side) * k), below = (x, y) => ((y - y0) * a - (x - x0) * b) * side
    for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o++) {
      let X = x - sx, Y = y - sy, e = below(X, Y); if (e < 0) { e = below(x, y); if (e >= 0) { to[o] = k && X >= 0 ? 0 : CUT; continue } X = x; Y = y } if (X < 0 || Y < 0 || X >= W || Y >= H) { to[o] = 0; continue }
      const i = Y * W + X, c = from[i], t = T[i] - n; if (t <= 0) { to[o] = 0; continue }
      if (n >= 0 && e < 1.5 && e > -1.2) { to[o] = e < .5 ? CUT : STAIN[e < 1 ? 4 : 2]; if (t > 3.2) continue }
      if (t > 5) { to[o] = c; continue }
      const g = grain(X, Y), l = light(c); if (t > 3.2) { const v = 1.2 + l / 26 + (t < 3.7 ? -1.4 : t > 4.6 ? 1 : 0); to[o] = t > 4.6 && g > .55 ? c : STAIN[max(0, min(6, round(v)))]; continue }
      const thread = abs(cloud(X * .13 + 40, Y * .13, 2) - .5) < .022 * min(1, t); if (t < .34) to[o] = g > .8 ? EMBER[2] : ASH[floor(g * 3.7) % 3]; else to[o] = thread ? EMBER[t > 2.4 ? 3 : t > 1.5 ? 2 : t > .8 ? 1 : 0] : COAL[min(4, floor(l / 30 + 1.8 * g))]
    }
    this.bleeds(n, to, sx, sy); this.burns(n, to)
  }
  dot(to, x, y, c) { const i = y * W + x; if (x >= 0 && y >= 0 && x < W && y < H && to[i]) to[i] = c }
  // Fat drops on the cut, first a few, and then the heaviest ones let go and run straight down
  bleeds(n, to, sx, sy) {
    const [x0, y0, x1, y1] = this.line; for (const [u, late, fat, runs] of WELLS) { const m = n - late; if (m < 0) continue; const x = round(x0 + (x1 - x0) * u) + sx, y = round(y0 + (y1 - y0) * u) + sy + 1, r = fat * min(1, .35 + m * .16), down = m < 5 ? 0 : min(runs, .32 * (m - 5) ** 2 + .8 * (m - 5))
      for (let j = 0; j <= down; j++) { const w = j < 3 || down - j < 3 ? 1 : 0, X = x + (soft3(j, u) ? 1 : 0); for (let i = -w; i <= 1; i++) this.dot(to, X + i, y + j, STAIN[i < 1 ? 5 : 3]) }
      for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) { const q = hypot(i, j * 1.15); if (q <= r) this.dot(to, x + i, y + j + 1, STAIN[q > r - 1 ? 3 : j < 0 ? 6 : 5]) } if (r > 1.6) this.dot(to, x - 1, y, GLOSS); if (down > 6) { const X = x + (soft3(down, u) ? 1 : 0), Y = round(y + down); for (const [i, j, v] of [[-1, 1, 5], [0, 1, 6], [1, 1, 3], [0, 2, 3], [-1, 0, 6], [2, 0, 3]]) this.dot(to, X + i, Y + j, STAIN[v]); this.dot(to, X - 1, Y - 1, GLOSS) } }
  }
  // Small flames on the border between whole and black, with gaps between them, and all of them stand upwards
  burns(n, to) {
    for (const [x, y, t0, k, g] of this.fires) { const m = n - t0; if (m < 0 || m > 3.4) continue; const h = round([4, 8, 7, 4][floor(m)] * k), bend = floor(m) % 2 ? 1 : -1; for (let j = 0; j < h; j++) { const q = j / h, w = q < .2 ? 1 : q < .62 ? 1.6 : q < .85 ? .6 : 0, X = x + round(bend * q * q * 1.6); for (let i = -2; i <= 2; i++) if (abs(i) <= w) { const v = q < .3 && !i ? 3 : q < .6 && abs(i) < 1 ? 2 : q < .85 ? 1 : 0, Y = y - j, o = Y * W + X + i; if (X + i >= 0 && X + i < W && Y >= 0) to[o] = FIRE[v] } } }
  }
}
const soft3 = (j, u) => grain(floor(j / 5), round(u * 100)) > .6
