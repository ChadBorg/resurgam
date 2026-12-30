// The screen is cleft. He has brought the sword down through it from the upper edge to the lower one, and what one has seen of his cave was only a skin: its two halves give way with all their weight, one slips down, is caught by what still holds it and tears loose, it bleeds out of both cut faces, and fire eats the room from the middle to both sides. He goes last. Behind it stands the wall.
// It's painted as plain dots, 248 by 216, out of a picture of the cave: one 32-bit colour for each dot (ABGR, as in ImageData), 0 is see-through. n: the moment, 24 a second, 0 is the one in which his blade is through; below 0 it's still on its way: -2 at the upper edge, -1 halfway (WAY says how far down).
// Drawn as he is: three tones a thing, flat, with hard edges. The fire has the colours of his candles.
// What real things do that are split, bleed and are eaten away: reference/sword/LEARNED.md, 13 to 16, "Something that bleeds and is eaten away" and "How paper burns away"
import {cloud, grain} from "./paint.js"
export const W = 248, H = 216, SEAM = 124, EATS = 10, GONE = 50, CAUGHT = 7, TEARS = 20          // CAUGHT: the half that slips is stopped with a jerk, TEARS: what held it breaks
const {abs, floor, hypot, max, min, round, sin, exp, sign} = Math, C = h => (0xff000000 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0, tones = t => t.split(" ").map(C)
const BLOOD = tones("1c0206 570710 9a0f1e e86a62"), COAL = tones("040306 0f0a0c 1a0e10"), FIRE = tones("7a1d08 e0581a ffa033 ffd772 fff8dc"), SKIN = tones("453b50 8d7f9c b8adba"), MEAT = tones("9a0f1e 570710 26030a"), VOID = C("020103"), SHADE = (C("0a0206") & 0xffffff | 0x96000000) >>> 0
const light = c => ((c & 255) * 3 + (c >> 8 & 255) * 6 + (c >> 16 & 255)) / 10, ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), at = (list, n) => { if (n <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (n < list[i][0]) { const [a, u] = list[i - 1], [b, v] = list[i]; return u + (v - u) * (n - a) / (b - a) } return list.at(-1)[1] }
// How they move, moment by moment. The left half falls as things fall, faster and faster, is caught with a jerk, sinks a little on, and falls once more when the last strand is through
const FALLS = [[1, 0], [2, 1], [3, 3], [4, 7], [5, 12], [6, 18], [CAUGHT, 23], [8, 20], [9, 22], [10, 21], [TEARS, 24], [TEARS + 1, 26], [TEARS + 2, 31], [TEARS + 3, 39], [TEARS + 4, 45], [TEARS + 5, 43], [TEARS + 6, 44], [GONE, 47]]
const GIVES = [[1, 0], [3, 2], [5, 5], [CAUGHT, 7], [9, 6], [TEARS, 7], [TEARS + 3, 11], [GONE, 14]]          // the other half only sinks a little, and leans to its own side
const WAY = {[-2]: 22, [-1]: 95}
const JOLTS = [[0, 3], [1, -2], [2, 1], [3, 0], [CAUGHT - 1, 0], [CAUGHT, 3], [8, -1], [9, 1], [10, 0], [TEARS, 0], [TEARS + 1, -2], [TEARS + 2, 1], [TEARS + 3, 0]]          // what's left of the picture takes the blow, too, and the jerk
const TOP = [[0, 15], [1, 19], [3, 24], [CAUGHT, 32], [9, 30], [TEARS, 34], [TEARS + 4, 46], [GONE, 50]], FOOT = [[0, 1], [1, 4], [3, 7], [CAUGHT, 11], [TEARS, 14], [TEARS + 4, 24], [GONE, 27]], LEANS = [[1, 0], [CAUGHT, 9], [8, 7], [TEARS, 9], [TEARS + 4, 17], [GONE, 19]]
// Where it wells out: how far down, how wide, how soon, how fast. Broad sheets beside each other, no string of beads
const WELLS = Array.from({length: 15}, (_, i) => ({side: i % 2 ? 1 : -1, y: round(-10 + i * 14.6 + 8 * grain(i, 61)), wide: 7 + round(8 * grain(i, 63)), late: 1 + round(4 * grain(i, 62)), runs: 1.5 + 2.2 * grain(i, 64)}))
// Strands that still hold the halves together: from where on the left one to where on the right one, how thick, when they break
const HOLDS = [[66, 52, 17, TEARS], [150, 128, 13, TEARS - 5]]
// What the blow throws out: from how far down, how fast to the side and upwards, how large
const FLUNG = Array.from({length: 18}, (_, i) => ({y: 12 + i * 11 + 6 * grain(i, 81), vx: (i % 2 ? 1 : -1) * (3 + 6.5 * grain(i, 82)), vy: -2.5 - 4.5 * grain(i, 83), big: 1.4 + 2.6 * grain(i, 84) ** 2}))
export class Eaten {
  // him: where he stands in the picture, [x, y, half as wide, half as high]. The fire gets there last
  constructor() { this.him = [182, 118, 44, 92]; this.line = Int16Array.from({length: H + 60}, (_, y) => SEAM + round(5 * (cloud(floor(y / 3) * .13 + 3, 7, 2) - .5) + 2.4 * (cloud(floor(y / 2) * .5, 31, 2) - .5))) }
  get rough() { return this.rows ||= [y => cloud(floor(y / 4) * .7, -20, 1), y => cloud(floor(y / 4) * .7, 20, 1), y => cloud(y * .16, 40, 1), y => cloud(y * .15, 12, 1)].map(f => Float32Array.from({length: H}, (_, y) => f(y))) }          // how ragged the cut is in each row
  moment(n) { if (this.n !== n) { this.n = n; const j = at(JOLTS, n); this.m = n < 0 ? {top: 0, foot: 0, fall: 0, lean: 0, gives: 0, end: WAY[n] ?? H} : {top: at(TOP, n), foot: at(FOOT, n), fall: at(FALLS, n) + (n < 4 ? j : 0), lean: at(LEANS, n), gives: at(GIVES, n), jolt: j, end: H} } return this.m }
  // How far apart the halves are at this height, all together
  apart(n, y) { const m = this.moment(n), k = max(0, 1 - y / m.end); return n < 0 ? (y > m.end ? 0 : 1 + 14 * k * (m.end / H) ** .5) : m.foot + (m.top - m.foot) * k }
  // How far a dot of a half has come down. The left one falls; and it leans outwards while it does
  drops(n, side, x) { const m = this.moment(n); return n < 0 ? 0 : side < 0 ? round(m.fall + m.lean * max(0, SEAM - x) / SEAM) : round(m.jolt + m.gives * (.55 + .45 * max(0, x - SEAM) / SEAM)) }
  // When each dot is gone, worked out before he cuts, a few rows at a time, one yield after each. It goes in round bites: each grows by itself, and where two meet a horn is left standing between them
  *ready() {
    if (this.when) return; const S = 23, cols = Math.ceil(W / S) + 2, rows = Math.ceil(H / S) + 2, bites = [], T = new Float32Array(W * H), [hx, hy, hw, hh] = this.him; let last = 0
    for (let j = -1; j < rows - 1; j++) for (let i = -1; i < cols - 1; i++) { const x = (i + .1 + .8 * grain(i, j + 40)) * S, y = (j + .1 + .8 * grain(i + 9, j)) * S, m = abs(x - SEAM), his = exp(-1.4 * (((x - hx) / hw) ** 4 + ((y - hy) / hh) ** 4)); bites.push([x, y, 30 * (m / 124) ** .8 + 4 * (grain(i, j) - .5) + 13 * his, 3.6 + 2.6 * grain(i + 3, j + 5)]) }
    for (let y = 0; y < H; y++) { const J = floor(y / S) + 1; for (let x = 0; x < W; x++) { const I = floor(x / S) + 1; let t = 99; for (let j = J - 1; j <= J + 1; j++) for (let i = I - 1; i <= I + 1; i++) { const p = bites[j * cols + i]; if (!p) continue; const d = hypot(x - p[0], y - p[1]), v = p[2] + d / p[3] + .03 * max(0, d - 12) ** 2; if (v < t) t = v } t += 1.2 * (cloud(floor(x / 2) * .2, floor(y / 2) * .2, 2) - .5); T[y * W + x] = t; if (t > last) last = t } if (y % 12 === 11) yield }
    const k = (GONE - 4 - EATS) / last; for (let i = 0; i < T.length; i++) T[i] = EATS + max(0, T[i]) * k
    // where it burns: in patches, tongues of all sizes, between them there's only glow
    this.fires = []; for (let y = 2; y < H; y += 8) for (let x = round(7 * grain(y, 77)); x < W; x += 8) { const here = cloud(x * .03 + 50, y * .03, 2) - .47; if (here > 0 && grain(x + 70, y) > .3) this.fires.push({x, y, t0: T[y * W + x] - 2.6, big: min(1.5, .55 + 5 * here) * (.7 + .5 * grain(y, x)), sways: 6 * grain(x, y + 9)}) }
    this.when = T
  }
  // What the fire makes of a dot, t moments before it's gone: soaked with red, then coal with veins that glow, then the bright edge
  eats(c, t, X, Y, n) {
    if (t > 6.5) return c; if (t > 3.4) { const l = light(c) + (t - 5) * 14; return BLOOD[l > 74 ? 2 : l > 22 ? 1 : 0] } if (t < .55) return FIRE[cloud(X * .2, Y * .2 + n * .2, 1) > .5 ? 3 : 2]; if (t < 1.1) return FIRE[1]
    return t < 2.9 && abs(cloud(X * .09 + 40, Y * .09, 1) - .5) < .02 + .016 * (3.4 - t) ? FIRE[t < 2 ? 1 : 0] : COAL[t > 2.6 ? 2 : light(c) > 60 ? 1 : 0]
  }
  // from: the cave as it is now, to: what is laid over what's behind it, over: his sword, which lies before the skin and isn't cut, but goes with the half he stands on
  paint(n, from, to, over = null) {
    const {when: T, line} = this, L = new Int16Array(W), R = new Int16Array(W), ox = n < 0 ? 0 : Math.ceil(this.apart(n, 170) / 2), oy = this.drops(n, 1, 160); for (let X = 0; X < W; X++) { L[X] = this.drops(n, -1, X); R[X] = this.drops(n, 1, X) }
    for (let y = 0, o = 0; y < H; y++) {
      const gap = this.apart(n, y), a = floor(gap / 2), b = Math.ceil(gap / 2), wide = min(1, gap / 14)
      for (let x = 0; x < W; x++, o++) {
        if (over) { const X = x - ox, Y = y - oy; if (X >= 0 && Y >= 0) { const i = Y * W + X, c = over[i], t = T[i] - n; if (c >>> 24 && t > 0) { to[o] = this.eats(c, t, X, Y, n); continue } } }
        let side = -1, X = x + a, Y = y - (X < W ? L[X] : 0), lip = line[Y > 0 ? Y : 0] - 1 - X; if (lip < 0) { const X2 = x - b, Y2 = y - (X2 >= 0 ? R[X2] : R[0]), l2 = X2 - line[Y2 > 0 ? min(H - 1, Y2) : 0]; if (l2 >= 0 || lip < l2) { side = 1; X = X2; Y = Y2; lip = l2 } }
        // over the upper edge of a half that has come down there's only what is behind
        if (Y < 0) { to[o] = 0; continue } if (X < 0 || X >= W || Y >= H) { to[o] = VOID; continue }
        if (lip < 0) {          // the face of the cut: it's thick, skin outside, meat inside, and goes down into the dark
          if (T[Y * W + line[Y] - (side < 0 ? 1 : 0)] <= n) { to[o] = 0; continue } const d = -lip, thick = gap < 3 ? 1 : round((side < 0 ? 7 : 5) * wide * (.7 + .6 * this.rough[side < 0 ? 0 : 1][Y]))
          to[o] = d > thick + 5 ? 0 : d > thick ? SHADE : d === thick ? BLOOD[0] : d === 1 && side < 0 && this.rough[2][Y] > .3 ? MEAT[0] : MEAT[d < thick * .5 ? 1 : 2]; continue }
        const i = Y * W + X, t = T[i] - n; if (t <= 0) { to[o] = 0; continue }
        to[o] = lip === 0 && gap >= 1 && t > 3.4 ? SKIN[side > 0 ? (this.rough[3][Y] > .35 ? 2 : 1) : this.rough[2][Y] > .55 ? 1 : 0] : t > 6.5 ? from[i] : this.eats(from[i], t, X, Y, n)
      }
    }
    this.holds(n, to); this.bleeds(n, to); this.burns(n, to); this.flies(n, to)
  }
  dot(to, x, y, c, solid = true) { const i = y * W + x; if (x >= 0 && y >= 0 && x < W && y < H && (!solid || to[i])) to[i] = c }
  // Where the edge of a half stands in the picture, for a place of its own that lies so far down
  lip(n, side, Y) { const y = max(0, min(H + 40, Y + this.drops(n, side, SEAM))), gap = this.apart(n, min(H, y)), l = this.line[max(0, min(H - 1, round(Y)))]; return [side < 0 ? l - floor(gap / 2) - 1 : l + Math.ceil(gap / 2), y] }
  burnt(n, Y) { return this.when[max(0, min(H - 1, round(Y))) * W + SEAM] - n < 1.5 }
  holds(n, to) {
    for (const [l, r, w, until] of HOLDS) { if (n < 2 || n > until + 6 || this.when[l * W + SEAM - 5] - n < 1 && this.when[r * W + SEAM + 5] - n < 1) continue; const [x0, y0] = this.lip(n, -1, l), [x1, y1] = this.lip(n, 1, r), torn = n <= until ? 0 : (n - until) / 6, span = x1 - x0, waist = w * (n < CAUGHT ? .5 : .46 - .3 * min(1, (n - CAUGHT) / (until - CAUGHT)))
      for (let x = x0 - 4; x <= x1 + 4; x++) { const u = max(0, min(1, (x - x0) / max(1, span))), off = abs(2 * u - 1), half = u < .5 ? 0 : 1; if (torn && off < .1 + torn * .75 + .16 * grain(x, l)) continue; if (this.when[(half ? r : l) * W + SEAM + (half ? 5 : -5)] - n < 1) continue; const hangs = torn ? 14 * torn * (1 - off) : 5 * (1 - off * off), h = waist + (w - waist) * off ** 2.2, y = y0 + (y1 - y0) * ease(u) + hangs + 1.6 * (cloud(x * .3, l, 1) - .5), end = torn && off < .22 + torn * .75
        for (let j = 0; j < h; j++) { const v = j / h; this.dot(to, x, round(y - h / 2 + j), v < .1 ? MEAT[0] : v > .84 || end ? BLOOD[0] : v < .5 && (x + half) % 5 !== 0 ? BLOOD[2] : BLOOD[1], false) } } }
  }
  // It wells out of both faces and comes down over them in broad sheets, thick below, with one hard light on the thickest place
  bleeds(n, to) {
    for (const w of WELLS) { const m = n - w.late; if (m < 0 || this.burnt(n, w.y + 10)) continue; const {side, wide} = w, long = w.runs * m + .11 * m * m
      for (let d = 0; d < wide; d++) { const u = d / (wide - 1), round_ = max(0, 1 - (2 * u - 1) ** 2) ** .5, run = long * (.72 + .28 * (1 - abs(2 * u - .8) ** 2)) + (round_ - 1) * wide * .55, x1 = side < 0 ? 6 - d : d - 6; for (let j = floor((1 - round_) * wide * .9); j < run; j++) { const Y = w.y + j; if (Y >= H || Y < 0) continue; const [x0, y] = this.lip(n, side, Y), x = x0 + x1, foot = run - j; if (this.burnt(n, Y)) break; this.dot(to, x, round(y), foot < 1.5 || d === wide - 1 ? BLOOD[0] : u > .22 && u < .56 && foot > 3 && (foot < 13 || (u > .3 && u < .42)) ? BLOOD[2] : BLOOD[1], false) } }
      const Y = w.y + long - 3; if (Y < H - 4 && Y > 4 && !this.burnt(n, Y)) { const [x0, y] = this.lip(n, side, Y), x = x0 + (side < 0 ? 6 - round(wide * .4) : round(wide * .4) - 6); this.dot(to, x, round(y), BLOOD[3], false); this.dot(to, x, round(y) + 1, BLOOD[3], false) } }
  }
  // The blow throws it out to both sides: few drops, large ones, drawn out the way they fly
  flies(n, to) {
    for (const {y, vx, vy, big} of FLUNG) { const m = n - .3; if (m < 0 || m > 15) continue; const X = SEAM + sign(vx) * 6 + vx * m * (1 - .012 * m), Y = y + vy * m + .42 * m * m, u = vx, v = vy + .84 * m, l = hypot(u, v), long = big * (1 + .16 * l); for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const p = (i * u + j * v) / l, q = abs(-i * v + j * u) / l, w = p > 0 ? big * max(0, 1 - (p / big) ** 2) ** .5 : big * max(0, 1 + p / (long * 1.6)); if (q <= w) this.dot(to, round(X) + i, round(Y) + j, big > 2 && q < w * .4 && p > -big ? BLOOD[2] : BLOOD[1], false) } }
  }
  // Tongues that stand up from the border between whole and gone, whichever way it runs: the colours of his candles, pale at the foot, red at the point
  burns(n, to) {
    const F = []; for (const f of this.fires) { const m = n - f.t0; if (m < 0 || m > 6) continue; const side = f.x < SEAM ? -1 : 1; F.push({x0: f.x + side * this.apart(n, f.y) / 2, y0: f.y + this.drops(n, side, f.x), h: at([[0, 5], [1, 13], [2.5, 24], [4, 17], [6, 3]], m) * f.big, turn: 4 * sin(n * .9 + f.sways)}) }
    for (const [c, tall, wide] of [[0, 1, 1], [1, .9, .8], [2, .66, .62], [3, .42, .42], [4, .24, .22]]) for (const {x0, y0, h, turn} of F) { if (h < 5) continue; const H1 = h * tall, w = min(7, 2 + h * .26) * wide; for (let j = -3; j < H1; j++) { const q = max(0, j) / h, k = max(0, j) / H1, half = w * (j < 0 ? 1 + j * .24 : k < .2 ? 1 : (1 - (k - .2) / .8) ** .75), mid = x0 + turn * q * q; for (let x = Math.ceil(mid - half); x <= mid + half; x++) this.dot(to, x, round(y0 - j), FIRE[c], false) } }
  }
}
