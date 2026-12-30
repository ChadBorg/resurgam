// The screen opens. He has cut it from top to bottom, right down the middle, and what one has seen of his cave was only a skin: its two halves give way from edge to edge, black blood wells out between them, catches fire at its edge, and the room is eaten away from the middle to both sides until only what was behind it is there.
// It's painted as plain dots, 248 by 216, out of a picture of the cave: one 32-bit colour for each dot (ABGR, as in ImageData), 0 is see-through. n: the moment, 24 a second, 0 is the one in which his blade is through.
// What real things do that are split, bleed and are eaten away: reference/sword/LEARNED.md, "Fury in a fist ..." 13 to 16, "Something that bleeds and is eaten away" and "How paper burns away"
import {cloud, grain} from "./paint.js"
export const W = 248, H = 216, SEAM = 124, SLIPS = 6, EATS = 13, GONE = 41
const {abs, floor, hypot, max, min, round, sin} = Math, C = h => (0xff000000 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0
const STAIN = "12040a 26060d 3d0b16 5a1020 74162a 8c1a2f a81a31".split(" ").map(C), COAL = "030204 060405 0a0607 120a0a 1a0e10".split(" ").map(C), EMBER = "3d0b16 74201c c05a26 ff9a48".split(" ").map(C), ASH = "3a3242 5a4e66 2a2331".split(" ").map(C), FIRE = "b8302a f27a4c ffb070 ffe9b0".split(" ").map(C), GLOSS = C("f0a0a0"), VOID = C("020103"), BEHIND = (C("140206") & 0xffffff | 0x78000000) >>> 0, FACE = "2a2331 5a4e66 8d7f9c b8adba".split(" ").map(C)
const light = c => ((c & 255) * 3 + (c >> 8 & 255) * 6 + (c >> 16 & 255)) / 10, ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k)
// Where it wells up on the two edges and hangs down from them like a wet cloth, everywhere the same, from the upper edge of the picture to the lower one, for it's the picture that bleeds and not he: which side, how far down, when, how wide, how far it runs
const WELLS = Array.from({length: 26}, (_, i) => [i % 2 ? 1 : -1, round(-4 + i * 8.4 + 5 * grain(i, 61)), 1 + round(1.4 * grain(i, 62)), 5 + round(3 * grain(i, 63)), 24 + round(26 * grain(i, 64))])
// Threads of it that still hold the halves together: how far down on the left and on the right, how far they sag, when they tear
const HOLDS = [[24, 41, 3, 13], [52, 44, 4, 14], [168, 181, 3, 12]]
// His face stays clean: from his ears to his chest nothing burns and nothing bleeds, or one takes it for his wound. It's the picture that's split, and he goes on looking at us
const CLEAN = [70, 140], calm = y => y > CLEAN[0] && y < CLEAN[1]
export class Eaten {
  constructor() { this.line = Int16Array.from({length: H + 40}, (_, y) => SEAM + round(3.4 * (cloud(y * .045 + 3, 7, 2) - .5) + 1.2 * (cloud(y * .21, 31, 2) - .5))) }
  // How far apart the halves are at this height, all together; and how far the right one has dropped. end: how far down the blade has come
  apart(n, y, end = H) { const k = n < 0 ? 0 : ease((n - SLIPS + 2) / 4) + .012 * max(0, n - SLIPS), hair = n < 0 ? 15 : 1.4; return max(n < 0 && y > end ? 0 : 1, hair * max(0, 1 - y / end), 12 * k) }
  drops(n, y = 0, end = H) { return n < 0 ? round(3 * max(0, 1 - y / end)) : round(5 * ease((n - SLIPS + 2) / 5) + .05 * max(0, n - SLIPS)) }
  // When each dot is gone, worked out before he cuts, a few rows at a time, one yield after each. It goes in round bites: each grows by itself, and where two meet a horn is left standing between them
  *ready() {
    if (this.when) return; const S = 15, cols = Math.ceil(W / S) + 2, rows = Math.ceil(H / S) + 2, bites = [], T = new Float32Array(W * H); let last = 0
    for (let j = -1; j < rows - 1; j++) for (let i = -1; i < cols - 1; i++) { const x = (i + .15 + .7 * grain(i, j + 40)) * S, y = (j + .15 + .7 * grain(i + 9, j)) * S, m = abs(x - SEAM) + 5 * sin(y * .05); bites.push([x, y, EATS + 28 * (max(0, m) / 128) ** .85 + 2.4 * (grain(i, j) - .5), 4 + 2.4 * grain(i + 3, j + 5)]) }
    for (let y = 0; y < H; y++) { const J = floor(y / S) + 1; for (let x = 0; x < W; x++) { const I = floor(x / S) + 1; let t = 99; for (let j = J - 1; j <= J + 1; j++) for (let i = I - 1; i <= I + 1; i++) { const p = bites[j * cols + i]; if (!p) continue; const d = hypot(x - p[0], y - p[1]), v = p[2] + d / p[3] + .07 * max(0, d - 8) ** 2; if (v < t) t = v } t += 1.5 * (cloud(x * .16, y * .16, 2) - .5); T[y * W + x] = t; if (t > last) last = t } if (y % 12 === 11) yield }
    const k = (GONE - .5 - EATS) / (last - EATS); for (let i = 0; i < T.length; i++) T[i] = EATS + max(.2, (T[i] - EATS) * k)
    this.fires = []; for (let y = 0; y < H; y += 5) for (let x = round(4 * grain(y, 77)); x < W; x += 5) { const here = cloud(x * .036 + 50, y * .036, 2) - .56; if (here > 0 && grain(x + 70, y) > .42) this.fires.push([x, y, T[y * W + x] - 3.2, .35 + 9 * here + .4 * grain(y, x)]) }          // in patches: where it burns it burns well, and between there's only glow
    this.when = T
  }
  // from: the cave as it is now, to: what is laid over what's behind it. n below 0: the blade is still on its way, end: how far down it has come
  paint(n, from, to, {end = H} = {}) {
    const {when: T, line} = this
    for (let y = 0, o = 0; y < H; y++) {
      const gap = this.apart(n, y, end), a = floor(gap / 2), b = Math.ceil(gap / 2), drop = this.drops(n, y, end), thick = gap > 4 ? 2 : 0
      for (let x = 0; x < W; x++, o++) {
        let X = x + a, Y = y, side = -1; if (X >= line[y]) { if (X < line[y] + thick && X - a < line[Y]) { const t = T[Y * W + line[y] - 1] - n; to[o] = t < 1 ? 0 : FACE[X === line[y] ? 2 : 0]; if (t >= 1 && !calm(y) && cloud(x * .3, y * .09 + 4, 2) > .56) to[o] = STAIN[X === line[y] ? 4 : 2]; continue } X = x - b; Y = y - drop; side = 1; if (Y < 0 || X < 0 || X < line[max(0, Y)] || Y >= H) { if (gap < 1) { to[o] = from[o]; continue } const t = T[y * W + SEAM] - n + 1.6 * (abs(x - SEAM) < gap * .3 ? -1 : 0) + 2.4 * (cloud(x * .2, y * .07 + 60, 2) - .5); to[o] = t < 0 ? 0 : BEHIND; continue } }
        if (X < 0 || X >= W) { to[o] = VOID; continue }
        const i = Y * W + X, c = from[i], t = T[i] - n; if (t <= 0) { to[o] = 0; continue }
        const lip = side > 0 ? X - line[Y] : line[Y] - 1 - X; if (gap >= 1 && lip < 2 && t > 1 && !(gap > 4 && calm(y))) { if (gap > 4) to[o] = lip ? STAIN[side > 0 ? 3 : 2] : side > 0 ? FACE[2] : STAIN[1]; else to[o] = lip ? STAIN[4] : STAIN[6]; if (!lip || grain(X, Y) > .35) continue }
        if (t > 5) { to[o] = c; continue }
        const g = grain(X, Y), l = light(c); if (t > 3.2) { const v = 1.2 + l / 26 + (t < 3.7 ? -1.4 : t > 4.6 ? 1 : 0); to[o] = t > 4.6 && g > .55 ? c : STAIN[max(0, min(6, round(v)))]; continue }
        const thread = abs(cloud(X * .13 + 40, Y * .13, 2) - .5) < .016 * min(1, t); if (t < .34) to[o] = g > .8 ? EMBER[2] : ASH[floor(g * 3.7) % 3]; else to[o] = thread ? EMBER[t > 2.4 ? 3 : t > 1.5 ? 2 : t > .8 ? 1 : 0] : COAL[min(4, floor(l / 30 + 1.8 * g))]
      }
    }
    if (n >= 0) { this.holds(n, to); this.bleeds(n, to); this.burns(n, to) }
  }
  // How far it's open in each row, from the middle to the left and to the right
  opens(to) { const left = new Uint8Array(H), right = new Uint8Array(H); for (let y = 0; y < H; y++) { const o = y * W + SEAM; let a = 0, b = 0; while (a < SEAM && to[o - 1 - a] >>> 24 < 255) a++; while (b < W - SEAM && to[o + b] >>> 24 < 255) b++; left[y] = a; right[y] = b } return {left, right} }
  dot(to, x, y, c, solid = true) { const i = y * W + x; if (x >= 0 && y >= 0 && x < W && y < H && (!solid || to[i])) to[i] = c }
  // Where the edge of a half is in the picture: side -1 the left one
  lip(n, side, y) { const gap = this.apart(n, y), Y = max(0, min(H - 1, round(y))); return side < 0 ? this.line[Y] - floor(gap / 2) - 1 : this.line[Y] + Math.ceil(gap / 2) }
  holds(n, to) {
    for (const [l, r, sag, until] of HOLDS) { if (n < SLIPS - 2 || n > until) continue; const R = r + this.drops(n), x0 = this.lip(n, -1, l), x1 = this.lip(n, 1, R), k = min(1, (n - SLIPS + 3) / 6), torn = max(0, (n - until + 3) / 3); for (let i = 0, N = 2 * max(1, x1 - x0); i <= N; i++) { const u = i / N; if (abs(u - .5) < torn * .5) continue; const x = round(x0 + (x1 - x0) * u), y = round(l + (R - l) * u + sag * k * 4 * u * (1 - u)), w = 1 + round(1.6 * abs(2 * u - 1)); for (let j = 0; j < w; j++) this.dot(to, x, y + j, STAIN[j ? 2 : 5]) } }
  }
  // It wells out of both edges and runs down on them, black where it's thick, red where the light gets through, each run a dot wide and longer or shorter than the one beside it
  bleeds(n, to) {
    for (const [side, y0, late, wide, runs] of WELLS) { const m = n - late; if (m < 0) continue; const come = min(1, .085 * m + .004 * m * m), top = y0 + (side > 0 ? this.drops(n) : 0)
      for (let d = 0; d < wide * min(1, .4 + .15 * m); d++) { const long = runs * come * (1 - (d / wide) ** 1.4) * (.55 + .75 * grain(d, y0)), up = 1.5 * d * d / wide; for (let j = up; j < long; j++) { const y = floor(top + j); if (calm(y)) break; const x = this.lip(n, side, y) + side * (d + (cloud(y * .09, y0 + d * .2, 2) > .56 ? 1 : 0)), end = long - j < 2; this.dot(to, x, y, STAIN[end ? 4 : d === 1 || d === 4 && j > 5 ? 5 : (d + floor(j / 9)) % 3 ? 1 : 0]) } if (long > 9 && !calm(top + long) && !calm(top) && (top > CLEAN[1] || top + long < CLEAN[0]) && grain(d, y0 + 3) > .55) { const y = floor(top + long), x = this.lip(n, side, y) + side * d; for (const [i, j, v] of [[0, 0, 5], [side, 0, 2], [0, 1, 6], [side, 1, 3], [0, 2, 2]]) this.dot(to, x + i, y + j, STAIN[v]) } } }
  }
  // The edges burn: tongues that rise along them, in patches, between them there's only black. And later small flames on the border between whole and black
  burns(n, to) {
    const on = min(1, max(0, (n - 3) / 4)); if (on && n < EATS + 5) for (const side of [-1, 1]) for (let y = 0; y < H; y++) for (let d = 0; d < 12; d++) { const u = y + d * 1.9, where = cloud(u * .034 + side * 9, 3 + n * .03, 2), k = 21 * on * (where - .53) * (.35 + 1.1 * cloud(u * .19 - n * .5, side * 40 + n * .12, 2)); if (d >= k || calm(y + 4) || calm(y - 4)) continue; const q = d / k, y1 = y, x = this.lip(n, side, y1) + side * d; this.dot(to, x, y1, k < 2.2 ? EMBER[2] : FIRE[q < .22 ? 3 : q < .48 ? 2 : q < .78 ? 1 : 0]) }
    const flame = (x, y, h, turn) => { for (let j = -1; j < h; j++) { const q = max(0, j) / h, w = j < 0 ? .4 : (q < .1 ? .9 : q < .5 ? 1.7 : q < .8 ? 1 : .3) * min(1.5, .5 + h / 14), X = x + round(turn * q * q * h * .3); for (let i = -3; i <= 3; i++) if (abs(i) <= w) { const v = q + abs(i) * .16 + (j < 0 ? .5 : 0); this.dot(to, X + i, y - j, FIRE[v < .24 ? 3 : v < .5 ? 2 : v < .8 ? 1 : 0], false) } } }
    for (const [x, y, t0, k] of this.fires) { const m = n - t0; if (m < 0 || m > 3.6) continue; const side = x < SEAM ? -1 : 1, h = round([4, 9, 8, 4][floor(m)] * k); if (h > 3) flame(x + side * round(this.apart(n, y) / 2), y + (side > 0 ? this.drops(n) : 0), min(17, h), (cloud(x * .1, n * .3, 2) - .5) * 4) }
  }
}
