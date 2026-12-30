// The picture is split like a log. Not he: what he cuts is the picture of his cave, down its middle, and its two halves lean apart round the place where the blade is. Behind them, as at the bottom of a shaft, lies the page with the buttons. He stands before it, whole.
// Plain dots, 248 by 216, one 32-bit colour each (ABGR, as in ImageData), 0 is see-through. What real things do that are cut and split: reference/sword/LEARNED.md, "Fury in a fist ..." 13 to 16 and "A blade that comes through the picture, at us"
import {grain, cloud} from "./paint.js"
export const W = 248, H = 216, SEAM = 124
const {abs, floor, max, min, round, sin, cos, PI} = Math, C = h => (0xff000000 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0
const BLOOD = "140206 34040a 54070d 760a12 98101a c42832 e88278".split(" ").map(C), FAT = "4e3e4c 7a6674 a08c98".split(" ").map(C), MEAT = "24060c 420a14 660e1a 8c1624 ae2832".split(" ").map(C), CRUST = "3c2e32 705c5c a48e8a".split(" ").map(C), dims = (c, k) => ((c & 255) * k | ((c >> 8 & 255) * k) << 8 | ((c >> 16 & 255) * k) << 16 | 0xff000000) >>> 0
// A torn edge: bites of different length and depth, with a hook at the end of each
const torn = (seed, long, deep) => { const out = []; for (let i = 0; out.length < 330; i++) { const n = long[floor(grain(i, seed) * long.length * .999)], d = deep[floor(grain(i, seed + 7) * deep.length * .999)]; for (let j = 0; j < n; j++) out.push(max(0, d - (j < 2 ? 1 : 0) + (j === n - 1 ? 1 : 0))) } return Uint8Array.from(out) }
// Where it runs down out of the edges, straight over what's painted there: which side (0 left, 1 right), how far down it begins, how far it runs, how thick, how far from the edge
const RUNS = [[0, 6, 34, 3, 2], [0, 58, 46, 4, 3], [0, 112, 52, 4, 2], [0, 150, 40, 3, 2], [1, 14, 38, 4, 2], [1, 60, 30, 3, 2]], WAY = [0, 0, 1, 1, 2, 1, 1, 0, -1, -1, 0, 1], THICK = [1, 2, 2, 3, 3, 2, 1, 0, 0, 1, 2, 3, 4, 3, 1, 0]
export class Gape {
  constructor() { this.rag = [torn(4, [3, 5, 7, 10, 14], [0, 1, 2, 2, 4, 5]), torn(9, [3, 5, 7, 10, 14], [0, 1, 2, 2, 4, 5])]; this.crust = [torn(31, [4, 6, 9, 13], [0, 1, 1, 2, 3]), torn(17, [4, 6, 9, 13], [0, 1, 1, 2, 3])]; this.edge = [new Int16Array(H), new Int16Array(H)]; this.his = new Uint8Array(W * H) }
  // Which dots are his: where the picture with him differs from the one without him. Black on black it doesn't, so what lies between his dots is his as well
  finds(room, him) {
    const m = this.his; let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if ((m[i] = room[i] === him[i] ? 0 : 1)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
    for (let k = 0; k < 4; k++) { const more = []; for (let y = max(1, y0); y < min(H - 1, y1 + 1); y++) for (let x = max(1, x0), i = y * W + x; x < min(W - 1, x1 + 1); x++, i++) if (!m[i] && m[i - 1] + m[i + 1] + m[i - W] + m[i + W] + m[i - W - 1] + m[i - W + 1] + m[i + W - 1] + m[i + W + 1] > 4) more.push(i); for (const i of more) m[i] = 1 }
    return m
  }
  // What the picture is made of, where it's cut through: a thick slab of something that lives. d: how deep below its skin, all: how thick it is here. Skin, a broad pale band, then dark meat and pale by turns, wavy, the lowest the darkest and wettest
  inside(d, all, Y, j) {
    const e = 1.3 * abs(sin(Y * .21 + j * 2 + 1.7 * cloud(Y * .06, j * 5, 2))), q = (d + e) / (all + 1) + .16 * (cloud(Y * .045 + j * 31, 4, 2) - .5), long = cloud(Y * .055 + j * 17, d * .62, 2), shine = (Y + 9 * j) % 19 < 4
    if (d === 0) return CRUST[Y % 13 < 9 ? 2 : 1]; if (q < .3) return FAT[q < .13 ? 1 : long > .52 ? 2 : long > .36 ? 1 : 0]; if (q < .37) return MEAT[0]
    if (q < .62) return shine && q > .46 && q < .54 ? BLOOD[5] : MEAT[long > .55 ? 4 : long > .4 ? 3 : 2]; if (q < .69) return FAT[long > .5 ? 1 : 0]; return MEAT[q > .88 ? 0 : long > .52 ? 2 : 1]
  }
  // room: the cave without him, him: the same with him, to: what is laid over the page. foot: how far down the blade has come, that's what the halves lean round; beyond the lower edge the picture is open from top to bottom. left, right: how far each half leans, in degrees, and how far it has slipped, to the side and down. thick: how thick the slab is, 0 as long as it's only a slit. runs: how far the blood has run, 0 to 1
  paint(room, him, to, {foot = 212, left = {}, right = {}, deg = 7, thick = 0, runs = 1} = {}) {
    this.foot = foot; const his = this.finds(room, him), HALF = [left, right].map(({deg: g = deg, x = 0, y = 0}) => ({c: cos(g * PI / 180), n: sin(g * PI / 180), x, y, slips: x || y})), [l, r] = this.edge; l.fill(-1); r.fill(W); this.face ||= [new Uint8Array(330), new Uint8Array(330)]
    for (let j = 0; j < 2; j++) for (let i = 0; i < 330; i++) this.face[j][i] = max(0, round(thick * (j ? .7 : 1) * (.62 + .9 * cloud(i * .05, j * 9 + 2, 2)) * min(1, max(0, foot - i + 40) / 70)))
    for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o++) {
      to[o] = 0; let under = 0
      for (let j = 0; j < 2; j++) {
        const {c, n, x: sx, y: sy, slips} = HALF[j], dx = x + .5 - SEAM - sx, dy = y + .5 - foot - sy, u = dx * c + (j ? 1 : -1) * dy * n, v = dy * c - (j ? 1 : -1) * dx * n, X = floor(SEAM + u), Y = floor(foot + v), near = min(1, max(0, foot - Y) / 60), row = min(329, max(0, Y + 40)), far = (j ? X - SEAM : SEAM - 1 - X) - round(this.rag[j][row] * near)
        if (slips && Y < 0) { if (Y === -1 && far >= 0) under = CRUST[0]; continue }
        if (far < 0) { const all = this.face[j][row], d = -far - 1; if (d < all && y < foot - 3) under = this.inside(d, all, Y, j); continue }
        const lit = y > foot - 3 ? 0 : near > .3 ? 1 + (this.crust[j][row] >> 1) : near > 0 ? 1 : 0, from = room[min(H - 1, max(0, Y)) * W + min(W - 1, max(0, X))]
        to[o] = far < lit ? CRUST[far ? far < lit - 1 ? 1 : 0 : 2] : far < lit + 2 && near > .2 && lit ? dims(from, .45) : from; if (!far) { if (j) { if (x < r[y]) r[y] = x } else if (x > l[y]) l[y] = x } break
      }
      if (!to[o] && under) to[o] = under
    }
    const dot = (x, y, col) => { if (x >= 0 && x < W && y >= 0 && y < H) to[y * W + x] = col }
    if (thick) this.holds(dot, runs)
    // it wells up along both edges, here more, there less, and runs down from them
    for (let y = 0; y < min(H, floor(foot)); y++) for (let j = 0; j < 2; j++) { const x = j ? r[y] : l[y], d = j ? 1 : -1; if (x < 0 || x >= W) continue; const t = round((THICK[(y >> 2) + (j ? 5 : 0) & 15] + (y > 150 ? 1 : 0) + (y % 23 > 8 ? 1 : 0)) * min(1, .4 + runs)); for (let k = 0; k < t; k++) dot(x - d * k, y, BLOOD[k === t - 1 ? t > 2 && y % 9 < 2 ? 5 : 4 : k ? 3 : 2]) }
    for (const [j, y0, all, w0, inn] of RUNS) { const w = w0 + (thick ? 1 : 0), e = this.edge[j][y0], d = j ? 1 : -1, long = floor(all * min(1, max(0, runs * 1.5 - y0 / 500))); if (e < 0 || e >= W || y0 > foot - 8 || long < 3) continue; let x = 0
      for (let i = 0; i < long; i++) { const t = i > long - 6 ? w : max(1, round((w - 1) * (.45 + .55 * i / long)) - ((floor(i / 5) + w) % 3 ? 0 : 1)); x = e + d * inn + WAY[((i >> 2) + y0) % WAY.length]; for (let k = 0; k < t; k++) dot(x + d * k, y0 + i, BLOOD[k === 0 === !j && i % 7 < 5 ? 4 : k < t - 1 ? 3 : 1]) }          // no straight line longer than four dots: it finds its way
      for (let i = 0; i < 4; i++) { const t = w + [1, 1, 0, -2][i]; for (let k = 0; k < t; k++) dot(x + d * (k - (i < 2 ? 0 : i - 2)) , y0 + long + i - 2, BLOOD[k === t - 1 || i === 3 ? 2 : 3]) } dot(x + d, y0 + long - 2, BLOOD[6]) }          // and hangs there in a drop
    if (thick) this.gushes(dot, runs)
    // the shaft: the torn edges throw their shadow on what lies behind
    for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o++) { if (his[o]) to[o] = him[o]; else if (!to[o]) { const deep = min(x - l[y], r[y] - x, y + 6); to[o] = (round(255 * (1 - (thick ? .92 : .68) * (.35 + .65 * min(1, max(0, deep) / (thick ? 20 : 11))))) << 24 | 0x020103) >>> 0 } }
    return to
  }
  // Cords of it still hold the halves together, stretched thin in the middle; some have snapped and hang: how far down on the left, on the right, how far it sags, how thick, 1: snapped
  holds(dot, runs) {
    const [l, r] = this.edge; for (const [a, b, sag, w, gone] of [[62, 40, 15, 11, 0], [98, 88, 8, 8, 1], [140, 122, 12, 13, 0]]) { const x0 = l[a] + (this.face[0][a + 40] >> 1), x1 = r[b] - (this.face[1][b + 40] >> 1), N = 2 * max(1, x1 - x0)
      for (let i = 0; i <= N; i++) { const u = i / N; if (gone && abs(u - .5) < .2) continue; const e = gone ? min(u, 1 - u) / .3 : 0, x = round(x0 + (x1 - x0) * u), y = a + (b - a) * u + sag * 4 * u * (1 - u) + 22 * e * e, t = gone ? w * (1 - .8 * e + (e > .84 ? .3 : 0)) : max(1.6, w * abs(2 * u - 1) ** 2.4); for (let k = 0; k < t; k++) { const q = k / t; dot(x, round(y - t / 2 + k), q < .2 ? FAT[2] : q < .45 ? FAT[1] : q < .7 ? MEAT[3] : MEAT[1]) } } }
  }
  // Where the blade has just been it comes out in a gush, down over both cut sides, and gathers below
  gushes(dot, runs) {
    const [l, r] = this.edge; for (const [j, y0, y1, w, inn] of [[0, 128, 216, 7, -5], [0, 160, 216, 9, -11], [1, 120, 216, 5, -4], [1, 166, 216, 7, -7]]) { const e = this.edge[j][y0], d = j ? 1 : -1; if (e < 0 || e >= W) continue; for (let y = y0; y < min(y1, y0 + 96 * runs) && this.edge[j][y] >= 0 && this.edge[j][y] < W; y++) { const t = (y - y0) / (y1 - y0), wide = w * (.35 + .75 * t) + 1.6 * sin(y * .23 + j), x = e + d * inn + 3 * (cloud(y * .05, w, 2) - .5) * 6; for (let k = 0; k < wide; k++) { const q = k / wide; dot(round(x) + d * k * -1, y, BLOOD[q < .14 ? 2 : q < .3 ? 5 - (y >> 2) % 2 : q < .75 ? 3 : 2]) } if (y % 13 < 3) dot(round(x) - d * 2, y, BLOOD[6]) } }
    if (this.foot >= H) for (let x = 0; x < W; x++) { const h = 5 + 4 * cloud(x * .06, 3, 2) - abs(x - 116) * .13; for (let k = 0; k < h * runs; k++) dot(x, H - 1 - k, BLOOD[k > h - 2 ? 4 : k > h - 3 ? 3 : 2]) }
  }
}
