// Red wax candles, all over the cave: different heights, grown together, wax run down the rock. And their flames.
import {MAT as M, Sheet, grain, soft, smooth} from "./paint.js"
// x and y: where it stands (screen blocks, the foot). h and w: how big, and 1 behind it: this one burnt out long ago. z: how near. One light for each group.
// The first two stand on the lower step of the slab, and 4 and 5 beside the arms of the chair: so there's room for him to walk, between the first two and the chair and behind it, see floor.js
export const GROUPS = (cx, gy) => [
  {x: cx - 90, y: gy + 13, z: 30, k: 2.1, r: 30, list: [[-19, -3, 15, 5, 1], [-10, -3, 25, 6], [-5, 0, 17, 6], [15, 6, 10, 5], [-17, 1, 8, 5]]},
  {x: cx + 86, y: gy + 14, z: 30, k: 2.1, r: 30, list: [[-12, 5, 11, 5], [-4, 2, 22, 6], [4, -1, 28, 6], [11, -3, 15, 5], [1, 3, 8, 6, 1]]},
  {x: cx - 108, y: 129, z: 16, k: 1.9, r: 24, list: [[-3, 0, 13, 5], [4, 0, 8, 4]]},
  {x: cx + 112, y: 117, z: 16, k: 1.9, r: 24, list: [[-4, 0, 9, 4], [2, 0, 15, 5]]},
  {x: cx - 84, y: gy - 20, z: 10, k: 1.6, r: 24, list: [[-6, 0, 16, 5], [0, 2, 9, 5], [6, 1, 12, 4]]},
  {x: cx + 75, y: gy - 19, z: 10, k: 1.6, r: 24, list: [[-5, 1, 10, 4], [1, 0, 18, 5], [7, 2, 8, 5]]},
  {x: cx - 38, y: gy + 17, z: 40, k: 1.5, r: 27, list: [[-4, 0, 8, 6], [4, 2, 5, 6]]},
  {x: cx + 50, y: gy + 19, z: 40, k: 1.5, r: 27, list: [[0, 0, 10, 6], [-8, 2, 5, 5]]},
  {x: cx - 66, y: gy - 14, z: 26, k: 1.3, r: 20, list: [[0, 0, 8, 5]]}]
// How it's painted, and why: reference/candles/LEARNED.md. Wax glows only round its own flame: pale at the wick, full red a fifth of the way down, dark red from the middle, nearly black at the foot.
// Everything here is thought of in the eight steps of the wax (see light.js), and put down as what's missing from the light that falls there anyway. So it still goes dark when the flames do
const glow = (d, w) => { const t = d * 5.5 / w, a = [7, 6.4, 6, 5.5, 5, 4.6, 4.2, 3.8, 3.4, 3.2, 3, 2.8, 2.6, 2.4, 2.2, 2.1, 2, 1.9, 1.8, 1.7, 1.6], i = Math.min(a.length - 1, Math.floor(t)); return a[i] }
class Lump {
  constructor(x0, y0, w, h) { this.x0 = x0; this.y0 = y0; this.w = w; this.h = h; this.d = new Float32Array(w * h).fill(-1); this.black = [] }
  at(x, y) { x -= this.x0; y -= this.y0; return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.d[y * this.w + x] }
  put(x, y, v) { x -= this.x0; y -= this.y0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = Math.max(0, Math.min(7.4, v)) }
  dims(x, y, k) { const v = this.at(x, y); if (v >= 0) this.put(x, y, v - k) }
  // A tongue of set wax lying on the stone, thick and round at its end: light on top where it looks up to the flames, dark at its lower edge, and it darkens what it lies on
  tongue([x, y, a, b = 1, v = 3]) {
    for (let j = -b; j <= b + 1; j++) for (let i = -Math.ceil(a) - 1; i <= Math.ceil(a) + 1; i++) {
      const d = Math.hypot(i / (a + .35), j / (b + .45)); if (d > 1) { if (j > 0 && Math.abs(i) <= a) this.dims(Math.round(x) + i, Math.round(y) + j, 1.1); continue }
      this.put(Math.round(x) + i, Math.round(y) + j, v - (b ? j / b : 0) * .8 + (j === -b && Math.abs(i + .3) < a * .55 ? .9 : 0) - (Math.abs(i) > a - .6 ? .5 : 0)) }
  }
  // What has run together under a whole group. pts: [x, back edge, front edge] from left to right; at its front it ends in tongues of all sizes. falls: where the stone ends there it hangs over the edge, so far at most:
  // at the edge it's one curtain, further down it parts into cords, each narrower than above and with a drop at its end, and the stone looks out between them (0: it lies on flat ground)
  bed(pts, seed, falls = 0) {
    const r = n => grain(seed * 31 + 5, n), n = pts.length, at = (x, k) => { let i = 0; while (i < n - 2 && x > pts[i + 1][0]) i++; const [p, q] = [pts[i], pts[i + 1]], t = Math.max(0, Math.min(1, (x - p[0]) / (q[0] - p[0]))); return p[k] + (q[k] - p[k]) * t }, x0 = pts[0][0], x1 = pts[n - 1][0]
    const ends = x => Math.round(at(x, 2) + 1.5 * (soft(x * .37 + 7, seed * 3.1) - .5))
    for (let x = x0; x <= x1; x++) { const top = Math.round(at(x, 1)), end = ends(x); for (let y = top; y <= end; y++) this.put(x, y, 2.6 - (y === end && !falls ? .8 : 0) + .7 * (soft(x * .45 + seed * 9, y * .9) - .5)) }
    if (falls) {
      const long = [], cords = []; for (let x = x0; x <= x1; x++) long[x - x0] = Math.max(0, 3 * soft(x * .5 + 3, seed * 7.3) - .8) * Math.min(1, falls / 5)
      for (let x = x0 + 1, i = 0; x < x1; i++) { const k = 1 + falls * Math.min(1, .2 + 1.5 * r(i) * r(i + 50)); cords.push([x, k]); x += 3 + Math.floor(3.4 * r(i + 40)) }
      for (const [x, k] of cords) for (const [d, f] of [[0, 1], [-1, .3 + .3 * r(x + 260)], [1, .2 + .4 * r(x + 300)]]) if (long[x + d - x0] != null) long[x + d - x0] = Math.max(long[x + d - x0], k * f)
      for (let x = x0; x <= x1; x++) { const k = Math.round(long[x - x0]), y = ends(x), mine = cords.find(c => c[0] === x); for (let j = 1; j <= k; j++) this.put(x, y + j, Math.max(1.4, (mine ? 4 : 2.8) - j * .32)); if (mine && k > 1) { this.put(x, y + k, Math.max(2.8, 4.8 - k * .32)); if (k > 3 && r(x + 90) > .45) { const d = r(x + 91) > .5 ? 1 : -1; this.put(x + d, y + k, 2.2); this.put(x + d, y + k - 1, 2.6) } } }
    }
    for (let x = x0, i = 0; x <= x1; i++) { const a = .8 + 1.9 * r(i + 110); this.tongue([x + a, ends(Math.min(x1, x + a)) - (falls ? 1 : .3) + (falls ? 0 : 1.2 * r(i + 130)), a, r(i + 150) > .4 ? 1 : 0, 3 + .9 * r(i + 170)]); x += Math.round(a * 1.5 + 1 + 1.8 * r(i + 190)) }
  }
  // A finger of wax that ran out over flat stone: from x, y on to a, b, and round at its end
  finger([x, y, a, b, v = 3]) { const n = Math.max(Math.abs(a - x), Math.abs(b - y) * 2); for (let i = 0; i <= n; i++) { const t = i / n, X = Math.round(x + (a - x) * t), Y = Math.round(y + (b - y) * t); this.put(X, Y, v + .2); this.put(X, Y + 1, v - .9) } this.tongue([a, b + .4, 1.6, 1, v + .5]) }
  // A cord that has run down and stopped: n long, round and thick at its end. v: how bright at the top
  cord([x, y, n, v = 4, fat = 0]) { for (let k = 0; k < n; k++) this.put(x, y + k, Math.max(2.2, v - k * .4)); this.put(x, y + n, Math.max(2.8, v - n * .4 + .9)); if (fat) { this.put(x + fat, y + n, Math.max(2, v - n * .4)); this.put(x + fat, y + n - 1, Math.max(2.2, v - n * .4)) } }
  // One candle. horn: how high the rim still stands on the left and on the right (below 0: it has broken through there). runs: [column, how far down, how thick at the end], column 0 is its left edge, -1 and w stand out beside it.
  // near: the side a neighbour's flame shines on. stem: on this side (-1, 1) a crooked pillar of wax stands. out: it burnt out long ago
  candle({x, y, h, w, horn = [1, 0], runs = [], near = 0, out = false, stem = 0}) {
    const l = x - Math.floor(w / 2), r = l + w - 1, p = y - h + 1, mid = x + (w % 2 ? 0 : -1), g = d => out ? Math.max(1.6, 4.3 - d * .3) : glow(d, w)          // one that's out only gets what the higher flames beside it send down on its dull top
    for (let c = l; c <= r; c++) { const e = c === l ? horn[0] : c === r ? horn[1] : 0, top = p - e, side = c === l ? -1 : c === r ? 1 : 0
      for (let j = top; j <= y; j++) { const d = j - p, foot = y - j; let v = g(Math.max(0, d)); if (d < 0) v = out ? 4.4 : 6.4 + d * .5; if (side) v += side === near ? (out ? 1.2 : .7) : -.8; else if (c === (near < 0 ? r - 1 : near > 0 ? l + 1 : r - 1) && d > 1) v -= .35; if (foot < 2) v -= foot ? .3 : .7; this.put(c, j, v) } }
    for (const [c, n, fat = 0] of runs) { const X = l + c, from = p + (c < 0 || c >= w ? 1 : 0), shade = X + (c < w / 2 ? 1 : -1); for (let k = 0; k <= n; k++) { const d = from + k - p, end = k >= n - 1, old = n > 7 && k === Math.round(n * .55); this.put(X, from + k, Math.min(out ? 4.6 : 6.6, g(d) + (end || old ? 1.5 : .8))); if (old) this.put(2 * X - shade, from + k, g(d) + .6); if (c >= 0 && c < w && k > 1 && !end) this.dims(shade, from + k, .9) } if (fat) { this.put(X + fat, from + n - 1, g(n) + .3); this.put(X + fat, from + n, g(n) + .6) } this.dims(X, from + n + 1, 1.2) }
    if (stem) { const side = stem < 0 ? l : r, d = Math.sign(stem); for (let j = p + 1; j <= y + 1; j++) { const k = (j - p) / (y - p), X = side + d * (k < .22 ? 1 : k < .5 ? 2 : k < .86 ? 2 : 3), v = g((j - p) * .8); this.put(X, j, v + 1); if (k > .5) this.put(X + d, j, v + (k > .8 ? .6 : 0)); if (k > .86) this.put(X - d, j, v) } }          // so much ran out at one place that it stands beside its candle by itself
    this.black.push([mid, p - 1]); if (out) this.black.push([mid, p - 2])
  }
  // lit: how bright the light is there anyway, at the foot and at the top
  sheet([foot, top]) { const s = new Sheet(this.w, this.h, -this.x0, -this.y0); for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) { const v = this.d[j * this.w + i]; if (v >= 0) s.put(i, j, M.cwax, 0, 0, (v + .3 - foot - (top - foot) * Math.max(0, Math.min(1, -(j + this.y0) / 20))) * 2) } for (const [x, y] of this.black) s.put(x + s.ox, y + s.oy, M.nose, 0, 0, -2); return s }
}
// One candle by itself, in his hand or wherever else somebody needs one: h high, w wide
export function wax(h, w, seed = 1) {
  const r = n => grain(seed, n * 7 + 3), a = new Lump(-15, -h - 6, 30, h + 14), broke = r(1) < .5 ? 0 : 1, runs = [[broke ? w : -1, Math.round(h * (.3 + .3 * r(2)))], [broke ? w - 1 : 0, Math.round(h * (.45 + .4 * r(3)))]]; if (w > 4) runs.push([broke ? w - 3 : 2, Math.round(h * .3 * r(4)) + 2])
  const m = Math.floor(w / 2) + 1; a.bed([[-m - 1, 0, 0], [-m + 1, -1, 1], [m - 1, -1, 1], [m, 0, 1]], seed + 40); a.candle({x: 0, y: 0, h, w, horn: broke ? [1, 0] : [0, 1], runs}); a.tongue([broke ? 2 : -3, 1, 1.6, 1, 3.4]); return a.sheet([5, 6])
}
// The groups. All candles of one stand in the same old lump, and it hangs over the edge of whatever they stand on: 0 and 1 over the lower step, 6 and 7 over the upper one, 2 and 3 over their ledges.
// lit: how bright it is there anyway, at the foot and twenty points higher. how: for each candle of the list its rim and its runs. bed, falls: see there. bits: single tongues, over: those before the candles
const LUMPS = [
  {lit: [4.7, 5.8], how: [{horn: [1, 0], near: 1, runs: [[-1, 5], [0, 9], [3, 4]]}, {horn: [2, -1], near: 1, runs: [[6, 7, -1], [5, 14], [3, 5]]}, {horn: [0, 1], near: -1, runs: [[0, 10], [2, 5]]}, {horn: [0, 1], runs: [[-1, 4], [1, 6]]}, {horn: [1, 0], near: 1, runs: [[5, 3], [3, 5]]}],
    bed: [[-23, -3, 1], [-18, -3, 1], [-11, -3, 2], [-5, -2, 4], [1, 1, 5]], falls: 5, more: [[10, 6, 9], [14, 5, 10], [20, 6, 10]], drops: 3, over: [[-20, 1, 2, 1, 3], [-13, -1, 1.6, 1, 3.3], [-8, 1, 2.4, 1, 3.4], [-3, 2, 2, 0, 3.4], [12, 7, 2, 1, 3.4], [17, 7, 1.4, 0, 3]]},
  {lit: [4.8, 6], how: [{horn: [1, 0], near: 1, runs: [[5, 5], [3, 7]]}, {horn: [-1, 1], near: 1, runs: [[-1, 6, 1], [0, 12], [2, 5]]}, {horn: [2, 0], near: -1, runs: [[6, 8], [5, 17], [3, 7]]}, {horn: [1, -1], near: -1, stem: 1, runs: [[1, 6], [3, 4]]}, {horn: [1, 0], near: -1, runs: [[5, 3], [3, 4]]}],
    bed: [[-17, 3, 8], [-12, 3, 8], [-7, 0, 7], [0, -2, 5], [7, -4, 3], [12, -4, 1], [16, -4, 0]], falls: 6, over: [[-14, 6, 2, 1, 3.2], [-9, 6, 1.4, 0, 3], [-5, 3, 2.2, 1, 3.4], [2, 4, 2.6, 1, 3.4], [6, 1, 1.6, 1, 3], [12, -2, 2.2, 1, 3]]},
  {lit: [4.6, 5.8], how: [{horn: [1, -1], near: 1, runs: [[5, 5], [4, 8]]}, {horn: [0, 1], near: -1, runs: [[0, 4]]}],
    bed: [[-8, 1, 1], [-6, 0, 1], [-3, -1, 2], [2, -1, 1], [5, 0, 1], [7, 1, 1]], falls: 9, over: [[-5, 0, 1.6, 1, 3.4], [2, 1, 1.4, 0, 3.8]]},
  {lit: [4.4, 5.8], how: [{horn: [0, 1], near: 1, runs: [[1, 4]]}, {horn: [-1, 1], near: -1, runs: [[-1, 6], [0, 10], [2, 4]]}],
    bed: [[-7, 1, 1], [-5, 0, 1], [0, -1, 1], [4, -1, 2], [7, 1, 1]], falls: 9, over: [[-3, 1, 1.4, 0, 3.8], [4, 0, 1.6, 1, 3.4]]},
  {lit: [6, 6.3], how: [{horn: [1, 0], near: 1, runs: [[5, 6], [4, 10], [1, 4]]}, {horn: [0, 1], near: -1, runs: [[1, 5]]}, {horn: [-1, 1], near: -1, runs: [[-1, 4], [0, 7]]}],
    bed: [[-9, 1, 1], [-7, 0, 1], [-3, 0, 2], [1, 0, 3], [5, 0, 2], [8, 1, 1]], fingers: [[-7, 1, -12, 3, 2.8], [-3, 2, -5, 5, 3.2], [3, 3, 5, 5, 3]], over: [[-8, 1, 1.6, 0, 3], [0, 3, 2, 1, 3.4], [6, 2, 1.6, 1, 3]], bits: [[-15, 5], [-9, 6], [1, 7]]},
  {lit: [5.8, 6.2], how: [{horn: [0, 1], near: 1, runs: [[-1, 4], [1, 6]]}, {horn: [1, -1], near: -1, runs: [[5, 8], [4, 12], [1, 5]]}, {horn: [1, 0], near: -1, runs: [[3, 4]]}],
    bed: [[-8, 2, 2], [-6, 1, 2], [-2, 0, 2], [2, 0, 2], [6, 1, 3], [10, 2, 3]], fingers: [[9, 3, 14, 5, 2.8], [-1, 2, -3, 5, 3.2], [4, 3, 6, 6, 3]], over: [[-6, 2, 1.8, 0, 3.2], [1, 2, 2, 1, 3.4], [8, 3, 1.8, 1, 3]], bits: [[-8, 5], [11, 7], [1, 7], [17, 4]]},
  {lit: [4.3, 5.2], how: [{horn: [1, 0], near: 1, runs: [[6, 3], [4, 5]]}, {horn: [0, 1], near: -1, runs: [[1, 3]]}],
    bed: [[-9, 1, 1], [-6, -1, 2], [-1, 0, 2], [4, 1, 3], [8, 3, 3]], falls: 5, seed: 23, over: [[-6, 1, 1.8, 1, 3.4], [1, 2, 1.6, 0, 3.6], [6, 3, 1.4, 0, 3.4]]},
  {lit: [4.3, 5.2], how: [{horn: [0, 1], near: -1, runs: [[-1, 4], [1, 6]]}, {horn: [1, 0], near: 1, runs: [[3, 3]]}],
    bed: [[-12, 2, 3], [-7, 0, 3], [0, -1, 2], [6, 0, 1]], falls: 4, over: [[-1, 1, 2.2, 1, 3.4], [-8, 3, 2, 0, 3.2]]},
  {lit: [5.5, 6], how: [{horn: [1, 0], runs: [[-1, 4], [4, 4]]}], cords: [[-3, 1, 2, 4.4], [-1, 1, 8, 5], [1, 1, 2, 4.4], [3, 1, 5, 4.6], [4, 1, 3, 3.4]], over: [[0, 1, 3, 1, 3.6], [-2, 1, 1.4, 0, 4.4], [4, 1, 1, 0, 3.2]]}]
export function waxes(i) {
  const u = LUMPS[i], list = GROUPS(0, 0)[i].list, a = new Lump(-34, -36, 68, 56); if (u.bed) a.bed(u.bed, u.seed || i + 1, u.falls); if (u.more) a.bed(u.more, i + 20, u.drops)
  list.map((c, k) => [...c, k]).sort((p, q) => p[1] - q[1]).forEach(([x, y, h, w, ...e]) => a.candle({x, y, h, w, out: e.length > 1, ...u.how[e[e.length - 1]]})); for (const f of u.fingers || []) a.finger(f); for (const c of u.cords || []) a.cord(c); for (const t of u.over) a.tongue(t); for (const [x, y] of u.bits || []) { a.put(x, y, 3.6); a.put(x + 1, y, 2.4) } return a.sheet(u.lit)
}
// What the candles do to the stone they stand on, put down once when the cave is built: each stands in its own light, so there's a dark ring round its foot, and every flame beside it throws its shadow, away from that flame.
// Darker by so many steps of the light, whatever the stone is made of
export function shadows(rock, cx, gy) {
  const dark = new Float32Array(rock.w * rock.h), falls = (x, y, k) => { x += rock.ox; if (x < 0 || y < 0 || x >= rock.w || y >= rock.h) return; const i = y * rock.w + x; dark[i] = Math.max(dark[i], k) }
  GROUPS(cx, gy).forEach((g, i) => { if (i === 8 || i === 2 || i === 3) return; for (const [dx, dy, h, w] of g.list) {
    const X = g.x + dx, Y = g.y + dy + 1; for (let y = -5; y <= 6; y++) for (let x = -14; x <= 14; x++) { const d = Math.hypot(x / (w * .5 + 5.5), y / 3.4); if (d < 1.25) falls(X + x, Y + y, 2.6 * Math.min(1, 1.9 - 1.5 * d)) }
    for (const [ex, ey, eh] of g.list) { if (ex === dx && ey === dy) continue; const a = dx - ex, b = (dy - ey) * 2.6, far = Math.hypot(a, b), long = eh + 5 > h ? Math.min(26, far * h / (eh + 5 - h) + 4) : 26; for (let t = 0; t < long; t += .5) for (let u = -w / 2; u <= w / 2; u += .5) falls(Math.round(X + (a * t - b * u) / far), Math.round(Y + (b * t + a * u) / far / 2.6), 1.8 * (1 - t / long) + .4) }
  } })
  for (let y = -3; y <= 4; y++) for (let x = -10; x <= 13; x++) { const d = Math.hypot((x - 1.5) / 11, (y - .4) / 3.4); if (d < 1) falls(cx - 66 + x, gy + 3 + y, 3 * Math.min(1, 1.7 - 1.4 * d)) }          // and the skull lies in its own shadow
  for (const [i, y] of [[2, 130], [3, 118]]) { const X = GROUPS(cx, gy)[i].x; for (let v = y; v < y + 9; v++) for (let x = -20; x <= 20; x++) { const k = 2.2 - Math.abs(x) * .09 - (v - y) * .28; if (k > 0 && X + x + rock.ox >= 0 && X + x + rock.ox < rock.w) { const j = v * rock.w + X + x + rock.ox; if (rock.data[j * 4] === M.rock) dark[j] = -k } } }          // the two ledges get light from what burns on them
  for (let i = 0; i < dark.length; i++) if (Math.abs(dark[i]) > .05 && rock.data[i * 4 + 3]) rock.data[i * 4 + 3] = Math.max(1, Math.min(255, rock.data[i * 4 + 3] - Math.round(dark[i] * 32)))
}
// The flame in eight pictures; mat says whether it is an ordinary one or burns in the letter's colour. big: 0 to 2
const SHAPES = [["..1..", "..2..", ".232.", ".242.", ".131."], ["...1.", "..2..", ".232.", ".243.", ".131."], ["..1..", "..2..", ".22..", ".342.", ".131."], [".1...", ".12..", ".232.", ".242.", "..31."]]
const TALL = [["...1...", "...1...", "..12...", "..22...", "..232..", ".2333..", ".23432.", ".13431.", "..131.."], ["....1..", "...12..", "...22..", "..221..", "..232..", ".2343..", ".23432.", ".13431.", "..131.."], ["..1....", "..11...", "..22...", "..232..", ".1332..", ".2343..", ".23432.", ".13431.", "..131.."]]
const LOW = [[".....", "..1..", ".232.", ".131."], [".....", ".1...", ".232.", ".132."]]
const VALUE = {1: -1, 2: .8, 3: 2, 4: 4}
export function flame(size, i, own) {
  const rows = (size > 1 ? TALL : size > 0 ? SHAPES : LOW)[i % (size > 1 ? 3 : size > 0 ? 4 : 2)], s = new Sheet(9, 11, 4, 10), x = Math.floor(rows[0].length / 2), m = own ? M.ember : M.flame
  rows.forEach((r, j) => [...r].forEach((c, k) => { if (c !== ".") s.put(k - x + 4, 10 - rows.length + j, m, 0, 0, VALUE[c]) })); return s
}
// The wind out of the book when he shuts it. It runs outwards like a ring: the near ones feel it first, those on the wall three to five moments later. The flame lies down flat, away from him,
// whips back, leans once or twice more, less each time, and stands again after about a second and a half. A few almost go out: only a spark is left on the wick, and then it comes up again.
// age: moments since he shut it, dx and dy: from the book to this flame, seed: which candle. Gives how it leans (-2 to 2), how much light it has, and whether it's a spark
export function gust(age, dx, dy, seed) {
  const far = Math.hypot(dx, dy * 1.2), a = age - 1 - Math.round(Math.max(0, far - 40) / 22), away = Math.abs(dx) < 6 ? (seed % 2 ? 1 : -1) : Math.sign(dx), r = grain(seed, 31), force = Math.max(.35, 1.2 - far / 190), flat = Math.round(4 + 4 * force + 3 * r)
  if (a < 0) return null; const nearly = grain(seed, 77) > (force > .7 ? .72 : .9), dark = nearly ? flat + 6 + Math.round(7 * grain(seed, 5)) : flat
  if (a < flat) return {lean: away * (a < 1 ? 1 : 2), light: a < 1 ? .7 : .46, spark: nearly && a > 3}
  if (a < dark) return {lean: 0, light: a % 5 === 4 ? .22 : .12, spark: true}
  let b = a - dark; const swing = [[-1, 4], [1, 3 + Math.round(2 * r)], [0, 3], [-1, r > .4 ? 3 : 0], [0, 2], [1, r > .7 ? 2 : 0]]; for (const [l, n] of swing) { if (b < n) return {lean: l * away, light: nearly && a - dark < 5 ? .5 : .8 + .08 * (b % 3), low: nearly && a - dark < 6}; b -= n }
  return null
}
// The thread of smoke over one that has gone out: straight up at first, then it swings over, comes back and curls, wider and paler the higher it is. k: 0 to 5, how it stands just now
const THREAD = [[0, 0], [0, -4], [.6, -8], [0, -12], [-2.4, -15.4], [-5.6, -17], [-8.4, -19.4], [-8.6, -23], [-5.4, -25.4], [-2, -25], [-1, -22.6], [-2.6, -21]]
export function smoke(k = 0) {
  const s = new Sheet(24, 34, 15, 31), p = smooth(THREAD.map(([x, y]) => [x + .8 * Math.sin(y * .3 + k * 1.05) * Math.min(1, -y / 9), y]), 5, false), n = p.length; let was = ""
  p.forEach(([x, y], i) => { const u = i / n, at = Math.round(x) + "," + Math.round(y); if (at === was) return; was = at; if (u > .62 && grain(i, k + 3) < (u - .5) * .9) return; const v = -2.6 - u * 3.2; s.put(15 + Math.round(x), 31 + Math.round(y), M.breath, 0, 0, v); if (u > .3 && u < .8 && i % 3) s.put(15 + Math.round(x), 32 + Math.round(y), M.breath, 0, 0, v - 1.8) })
  return s
}
export function spark(i, own) { const s = new Sheet(9, 14, 4, 13), m = own ? M.ember : M.flame; s.put(4, 12, m, 0, 0, i % 3 ? 1.6 : .4); if (i % 2) s.put(4, 11, m, 0, 0, -1); for (let j = 2; j < 8; j++) if (grain(i, j) > .45) s.put(4 + Math.round(1.3 * Math.sin(j * .8 + i)), 11 - j, M.mist, 0, 0, j < 5 ? 0 : -1); return s }
