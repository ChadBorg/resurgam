// The picture is split like a log. Not he: what he cuts is the picture of his cave, down its middle, and its two halves lean apart round the place where the blade is. Behind them, as at the bottom of a shaft, lies the page with the buttons. He stands before it, whole.
// Plain dots, 248 by 216, one 32-bit colour each (ABGR, as in ImageData), 0 is see-through. What real things do that are cut and split: reference/sword/LEARNED.md, "Fury in a fist ..." 13 to 16 and "A blade that comes through the picture, at us"
import {grain} from "./paint.js"
export const W = 248, H = 216, SEAM = 124
const {abs, floor, max, min, round, sin, cos, PI} = Math, C = h => (0xff000000 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0
const BLOOD = "140206 34040a 54070d 760a12 98101a c42832 e88278".split(" ").map(C), CRUST = "3c2e32 705c5c a48e8a".split(" ").map(C), dims = (c, k) => ((c & 255) * k | ((c >> 8 & 255) * k) << 8 | ((c >> 16 & 255) * k) << 16 | 0xff000000) >>> 0
// A torn edge: bites of different length and depth, with a hook at the end of each
const torn = (seed, long, deep) => { const out = []; for (let i = 0; out.length < 330; i++) { const n = long[floor(grain(i, seed) * long.length * .999)], d = deep[floor(grain(i, seed + 7) * deep.length * .999)]; for (let j = 0; j < n; j++) out.push(max(0, d - (j < 2 ? 1 : 0) + (j === n - 1 ? 1 : 0))) } return Uint8Array.from(out) }
// Where it runs down out of the edges, straight over what's painted there: which side (0 left, 1 right), how far down it begins, how far it runs, how thick, how far from the edge
const RUNS = [[0, 2, 40, 3, 1], [0, 22, 66, 4, 2], [0, 50, 44, 3, 1], [0, 70, 84, 4, 2], [0, 96, 40, 3, 2], [0, 118, 72, 4, 1], [0, 146, 46, 3, 2], [0, 168, 42, 4, 1], [1, 3, 40, 3, 1], [1, 20, 58, 4, 2], [1, 46, 40, 3, 1], [1, 92, 50, 3, 2], [1, 150, 44, 3, 1]], WAY = [0, 0, 1, 1, 2, 1, 1, 0, -1, -1, 0, 1], THICK = [1, 2, 2, 3, 3, 2, 1, 0, 0, 1, 2, 3, 4, 3, 1, 0]
export class Gape {
  constructor() { this.rag = [torn(4, [3, 5, 7, 10, 14], [0, 1, 2, 2, 4, 5]), torn(9, [3, 5, 7, 10, 14], [0, 1, 2, 2, 4, 5])]; this.crust = [torn(31, [4, 6, 9, 13], [0, 1, 1, 2, 3]), torn(17, [4, 6, 9, 13], [0, 1, 1, 2, 3])]; this.edge = [new Int16Array(H), new Int16Array(H)]; this.his = new Uint8Array(W * H) }
  // Which dots are his: where the picture with him differs from the one without him. Black on black it doesn't, so what lies between his dots is his as well
  finds(room, him) {
    const m = this.his; let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if ((m[i] = room[i] === him[i] ? 0 : 1)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
    for (let k = 0; k < 4; k++) { const more = []; for (let y = max(1, y0); y < min(H - 1, y1 + 1); y++) for (let x = max(1, x0), i = y * W + x; x < min(W - 1, x1 + 1); x++, i++) if (!m[i] && m[i - 1] + m[i + 1] + m[i - W] + m[i + W] + m[i - W - 1] + m[i - W + 1] + m[i + W - 1] + m[i + W + 1] > 4) more.push(i); for (const i of more) m[i] = 1 }
    return m
  }
  // room: the cave without him, him: the same with him, to: what is laid over the page. deg: how far each half leans, foot: how far down the blade has come, that's what they lean round; beyond the lower edge the picture is open from top to bottom. runs: how far the blood has run, 0 to 1
  paint(room, him, to, {deg = 7, foot = 212, runs = 1} = {}) {
    const his = this.finds(room, him), a = deg * PI / 180, c = cos(a), n = sin(a), [l, r] = this.edge; l.fill(-1); r.fill(W)
    for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o++) {
      const dx = x + .5 - SEAM, dy = y + .5 - foot; to[o] = 0
      for (let j = 0; j < 2; j++) {
        const u = dx * c + (j ? 1 : -1) * dy * n, v = dy * c - (j ? 1 : -1) * dx * n, X = floor(SEAM + u), Y = floor(foot + v), near = min(1, max(0, foot - Y) / 60), row = min(329, max(0, Y + 40)), far = (j ? X - SEAM : SEAM - 1 - X) - round(this.rag[j][row] * near); if (far < 0) continue
        const lit = near > .3 ? 1 + (this.crust[j][row] >> 1) : 1, from = room[min(H - 1, max(0, Y)) * W + min(W - 1, max(0, X))]
        to[o] = far < lit ? CRUST[far ? far < lit - 1 ? 1 : 0 : 2] : far < lit + 2 && near > .2 ? dims(from, .45) : from; if (!far) { if (j) { if (x < r[y]) r[y] = x } else if (x > l[y]) l[y] = x } break
      }
    }
    // it wells up along both edges, here more, there less, and runs down from them
    const dot = (x, y, col) => { if (x >= 0 && x < W && y >= 0 && y < H) to[y * W + x] = col }
    for (let y = 0; y < min(H, floor(foot)); y++) for (let j = 0; j < 2; j++) { const x = j ? r[y] : l[y], d = j ? 1 : -1; if (x < 0 || x >= W) continue; const t = round((THICK[(y >> 2) + (j ? 5 : 0) & 15] + (y > 150 ? 1 : 0) + (y % 23 > 8 ? 1 : 0)) * min(1, .4 + runs)); for (let k = 0; k < t; k++) dot(x - d * k, y, BLOOD[k === t - 1 ? t > 2 && y % 9 < 2 ? 5 : 4 : k ? 3 : 2]) }
    for (const [j, y0, all, w, inn] of RUNS) { const e = this.edge[j][y0], d = j ? 1 : -1, long = floor(all * min(1, max(0, runs * 1.5 - y0 / 500))); if (e < 0 || e >= W || y0 > foot - 8 || long < 3) continue; let x = 0
      for (let i = 0; i < long; i++) { const t = i > long - 5 ? w : max(1, w - 1 - ((floor(i / 5) + w) % 3 ? 0 : 1)); x = e + d * inn + WAY[((i >> 2) + y0) % WAY.length]; for (let k = 0; k < t; k++) dot(x + d * k, y0 + i, BLOOD[k === 0 === !j && i % 7 < 5 ? 4 : k < t - 1 ? 3 : 1]) }          // no straight line longer than four dots: it finds its way
      for (let k = 0; k <= w; k++) { dot(x + d * k, y0 + long, BLOOD[3]); dot(x + d * k, y0 + long + 1, BLOOD[2]) } dot(x, y0 + long - 2, BLOOD[6]) }
    // the shaft: the torn edges throw their shadow on what lies behind
    for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o++) { if (his[o]) to[o] = him[o]; else if (!to[o]) { const deep = min(x - l[y], r[y] - x, y + 6); to[o] = (round(255 * (1 - .68 * (.35 + .65 * min(1, deep / 11)))) << 24 | 0x020103) >>> 0 } }
    return to
  }
}
