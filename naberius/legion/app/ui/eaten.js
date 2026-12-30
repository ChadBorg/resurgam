// The screen opens. He has cut it from top to bottom, right down the middle, and what one has seen of his cave was only a skin: its two halves give way, wide above and nearly closed below where the blade stands, black blood wells out between them, catches fire at its edge, and the room is eaten away from the middle to both sides until only what was behind it is there.
// It's painted as plain dots, 248 by 216, out of a picture of the cave: one 32-bit colour for each dot (ABGR, as in ImageData), 0 is see-through. n: the moment, 24 a second, 0 is the one in which his blade is through.
// What real things do that are split, bleed and are eaten away: reference/sword/LEARNED.md, "Fury in a fist ..." 13 to 16, "Something that bleeds and is eaten away" and "How paper burns away"
import {cloud, grain} from "./paint.js"
export const W = 248, H = 216, SEAM = 124, SLIPS = 6, EATS = 11, GONE = 40
const {abs, floor, hypot, max, min, round, sin} = Math, C = h => (0xff000000 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0
const STAIN = "12040a 26060d 3d0b16 5a1020 74162a 8c1a2f a81a31".split(" ").map(C), COAL = "030204 060405 0a0607 120a0a 1a0e10".split(" ").map(C), EMBER = "3d0b16 74201c c05a26 ff9a48".split(" ").map(C), ASH = "3a3242 5a4e66 2a2331".split(" ").map(C), FIRE = "b8302a f27a4c ffb070 ffe9b0".split(" ").map(C), GLOSS = C("f0a0a0"), VOID = C("020103"), FACE = "2a2331 5a4e66 8d7f9c b8adba".split(" ").map(C)
const light = c => ((c & 255) * 3 + (c >> 8 & 255) * 6 + (c >> 16 & 255)) / 10, ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k)
// Where it wells up on the two edges: which side, how far down, when, how fat, how far it runs
const WELLS = [[-1, 17, 0, 3, 46], [1, 31, 1, 2.4, 30], [-1, 74, 2, 2.6, 26], [1, 88, 0, 3.4, 58], [-1, 121, 1, 3, 40], [1, 158, 2, 2, 22], [-1, 170, 3, 2.4, 20]]
// Threads of it that still hold the halves together, and sag: how far down on the left and on the right, how far it sags, when it tears
const HOLDS = [[26, 34, 9, 13], [58, 55, 7, 15], [92, 101, 6, 14], [130, 127, 4, 17]]
// Small fires on the edges themselves, before anything is eaten: side, how far down, when, how tall
const LIPS = [[1, 14, 6, 9], [-1, 40, 7, 10], [1, 61, 8, 12], [-1, 97, 7, 11], [1, 112, 9, 9], [-1, 142, 8, 9], [1, 147, 10, 8], [-1, 62, 10, 7]]
export class Eaten {
  constructor() { this.line = Int16Array.from({length: H + 40}, (_, y) => SEAM + round(3.4 * (cloud(y * .045 + 3, 7, 2) - .5) + 1.2 * (cloud(y * .21, 31, 2) - .5))) }
  // How far apart the halves are at this height, all together; and how far the right one has dropped. end: how far down the blade has come
  apart(n, y, end = H) { const k = n < 0 ? 0 : ease((n - SLIPS + 2) / 4) + .012 * max(0, n - SLIPS), hair = n < 0 ? 5 : 1.4; return max(n < 0 && y > end ? 0 : 1, hair * max(0, 1 - y / end), 17 * k * (1 - .8 * y / H)) }
  drops(n, y = 0, end = H) { return n < 0 ? round(2 * max(0, 1 - y / end)) : round(5 * ease((n - SLIPS + 2) / 5) + .05 * max(0, n - SLIPS)) }
  // When each dot is gone, worked out before he cuts, a few rows at a time, one yield after each. It goes in round bites: each grows by itself, and where two meet a horn is left standing between them
  *ready() {
    if (this.when) return; const S = 15, cols = Math.ceil(W / S) + 2, rows = Math.ceil(H / S) + 2, bites = [], T = new Float32Array(W * H); let last = 0
    for (let j = -1; j < rows - 1; j++) for (let i = -1; i < cols - 1; i++) { const x = (i + .15 + .7 * grain(i, j + 40)) * S, y = (j + .15 + .7 * grain(i + 9, j)) * S, m = abs(x - SEAM) + 5 * sin(y * .05); bites.push([x, y, EATS + 28 * (max(0, m) / 128) ** .85 + 2.4 * (grain(i, j) - .5), 4 + 2.4 * grain(i + 3, j + 5)]) }
    for (let y = 0; y < H; y++) { const J = floor(y / S) + 1; for (let x = 0; x < W; x++) { const I = floor(x / S) + 1; let t = 99; for (let j = J - 1; j <= J + 1; j++) for (let i = I - 1; i <= I + 1; i++) { const p = bites[j * cols + i]; if (!p) continue; const v = p[2] + hypot(x - p[0], y - p[1]) / p[3]; if (v < t) t = v } t += 1.5 * (cloud(x * .16, y * .16, 2) - .5); T[y * W + x] = t; if (t > last) last = t } if (y % 12 === 11) yield }
    const k = (GONE - .5 - EATS) / (last - EATS); for (let i = 0; i < T.length; i++) T[i] = EATS + max(.2, (T[i] - EATS) * k)
    this.fires = []; for (let j = 0; j < H / 13; j++) for (let i = 0; i < W / 11; i++) if (grain(i + 70, j) > .42) { const x = floor((i + grain(i, j + 7)) * 11), y = floor((j + grain(i + 5, j)) * 13); if (x < W && y < H) this.fires.push([x, y, T[y * W + x] - 3.4, .7 + .7 * grain(j, i), grain(i, j + 90)]) }
    this.when = T
  }
  // from: the cave as it is now, to: what is laid over what's behind it. n below 0: the blade is still on its way, end: how far down it has come
  paint(n, from, to, {end = H} = {}) {
    const {when: T, line} = this
    for (let y = 0, o = 0; y < H; y++) {
      const gap = this.apart(n, y, end), a = floor(gap / 2), b = Math.ceil(gap / 2), drop = this.drops(n, y, end), thick = gap > 5 ? min(3, round(gap * .22)) : 0
      for (let x = 0; x < W; x++, o++) {
        let X = x + a, Y = y, side = -1; if (X >= line[y]) { if (X < line[y] + thick && X - a < line[Y]) { const t = T[Y * W + line[y] - 1] - n; to[o] = t < 1 ? 0 : FACE[X === line[y] ? 0 : X === line[y] + 1 ? 2 : 1]; if (cloud(x * .3, y * .09 + 4, 2) > .56) to[o] = STAIN[X === line[y] ? 2 : 4]; continue } X = x - b; Y = y - drop; side = 1; if (Y < 0 || X < 0 || X < line[max(0, Y)] || Y >= H) { if (gap < 1) { to[o] = from[o]; continue } const t = T[y * W + SEAM] - n + 1.6 * (abs(x - SEAM) < gap * .3 ? -1 : 0) + 2.4 * (cloud(x * .2, y * .07 + 60, 2) - .5); to[o] = t < 0 ? 0 : cloud(x * .22, y * .05 + 9, 2) > .6 ? STAIN[0] : VOID; continue } }
        if (X < 0 || X >= W) { to[o] = VOID; continue }
        const i = Y * W + X, c = from[i], t = T[i] - n; if (t <= 0) { to[o] = 0; continue }
        const lip = side > 0 ? X - line[Y] : line[Y] - 1 - X; if (gap >= 1 && lip < 2 && t > 1) { if (gap > 5) to[o] = lip ? STAIN[side > 0 ? 3 : 2] : side > 0 ? FACE[2] : STAIN[1]; else to[o] = lip ? STAIN[4] : STAIN[6]; if (!lip || grain(X, Y) > .35) continue }
        if (t > 5) { to[o] = c; continue }
        const g = grain(X, Y), l = light(c); if (t > 3.2) { const v = 1.2 + l / 26 + (t < 3.7 ? -1.4 : t > 4.6 ? 1 : 0); to[o] = t > 4.6 && g > .55 ? c : STAIN[max(0, min(6, round(v)))]; continue }
        const thread = abs(cloud(X * .13 + 40, Y * .13, 2) - .5) < .016 * min(1, t); if (t < .34) to[o] = g > .8 ? EMBER[2] : ASH[floor(g * 3.7) % 3]; else to[o] = thread ? EMBER[t > 2.4 ? 3 : t > 1.5 ? 2 : t > .8 ? 1 : 0] : COAL[min(4, floor(l / 30 + 1.8 * g))]
      }
    }
    if (n >= 0) { this.holds(n, to); this.bleeds(n, to); this.burns(n, to) }
  }
  // How far it's open in each row, from the middle to the left and to the right
  opens(to) { const left = new Uint8Array(H), right = new Uint8Array(H); for (let y = 0; y < H; y++) { const o = y * W + SEAM; let a = 0, b = 0; while (a < SEAM && !to[o - 1 - a]) a++; while (b < W - SEAM && !to[o + b]) b++; left[y] = a; right[y] = b } return {left, right} }
  dot(to, x, y, c, solid = true) { const i = y * W + x; if (x >= 0 && y >= 0 && x < W && y < H && (!solid || to[i])) to[i] = c }
  // Where the edge of a half is in the picture: side -1 the left one
  lip(n, side, y) { const gap = this.apart(n, y), Y = max(0, min(H - 1, round(y))); return side < 0 ? this.line[Y] - floor(gap / 2) - 1 : this.line[Y] + Math.ceil(gap / 2) }
  holds(n, to) {
    for (const [l, r, sag, until] of HOLDS) { if (n < SLIPS - 2 || n > until) continue; const R = r + this.drops(n), x0 = this.lip(n, -1, l), x1 = this.lip(n, 1, R), k = min(1, (n - SLIPS + 3) / 6), torn = max(0, (n - until + 3) / 3); for (let i = 0, N = 2 * max(1, x1 - x0); i <= N; i++) { const u = i / N; if (abs(u - .5) < torn * .5) continue; const x = round(x0 + (x1 - x0) * u), y = round(l + (R - l) * u + sag * k * 4 * u * (1 - u)), w = 1 + round(1.6 * abs(2 * u - 1)); for (let j = 0; j < w; j++) this.dot(to, x, y + j, STAIN[j ? 2 : 5]) } }
  }
  // It wells out of both edges, first a few fat drops, and then the heaviest ones let go and run down along the edge
  bleeds(n, to) {
    for (const [side, y0, late, fat, runs] of WELLS) { const m = n - late; if (m < 0) continue; const y = y0 + (side > 0 ? this.drops(n) : 0), at = j => this.lip(n, side, y + j) + side * (1 + round(1.6 * cloud(j * .11, y0, 2))), r = fat * min(1, .35 + m * .16), down = m < 4 ? 0 : min(runs, .34 * (m - 4) ** 2 + 1.6 * (m - 4))
      for (let j = 0; j <= down; j++) { const w = down - j < 4 || j < 4 ? 1 : 0, x = at(j); for (let i = -w; i <= 1; i++) this.dot(to, x + i, y + j, STAIN[i < 0 ? 5 : i ? 2 : 4]) }
      const x = at(0); for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) { const q = hypot(i, j); if (q <= r) this.dot(to, x + i, y + j, STAIN[q > r - 1 ? 2 : j < 0 ? 5 : 4]) } if (r > 1.6) this.dot(to, x - 1, y - 1, GLOSS); if (down > 6) { const X = at(down), Y = round(y + down); for (const [i, j, v] of [[-1, 1, 4], [0, 1, 6], [1, 1, 2], [0, 2, 2], [-1, 0, 5], [2, 0, 2]]) this.dot(to, X + i, Y + j, STAIN[v]); this.dot(to, X - 1, Y - 1, GLOSS) } }
  }
  // Small flames on the border between whole and black, with gaps between them, and all of them stand upwards
  burns(n, to) {
    const flame = (x, y, h, turn) => { for (let j = 0; j < h; j++) { const q = j / h, w = q < .16 ? 1 : q < .56 ? (h > 8 ? 2.2 : 1.6) : q < .82 ? .8 : 0, X = x + round(turn * q * q * 2.2); for (let i = -3; i <= 3; i++) if (abs(i) <= w) { const v = q < .34 && abs(i) < 1 ? 3 : q < .6 && abs(i) < 1.4 ? 2 : q < .82 ? 1 : 0; this.dot(to, X + i, y - j, FIRE[v], false) } } }
    for (const [side, y0, late, tall] of LIPS) { const m = n - late, y = y0 + (side > 0 ? this.drops(n) : 0); if (m < 0 || n > this.when[min(H - 1, y0) * W + SEAM] + 2) continue; flame(this.lip(n, side, y) + side, y, round(tall * min(1, .3 + .3 * m) * (.86 + .14 * grain(floor(n / 3), y0))), floor(n / 3) % 2 ? 1 : -1) }
    for (const [x, y, t0, k, g] of this.fires) { const m = n - t0; if (m < 0 || m > 3.4 || g < .3) continue; const side = x < SEAM ? -1 : 1, gap = this.apart(n, y); flame(x + side * round(gap / 2), y + (side > 0 ? this.drops(n) : 0), round([5, 10, 9, 5][floor(m)] * k), floor(m) % 2 ? 1 : -1) }
  }
}
