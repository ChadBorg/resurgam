// Red wax candles, all over the cave: different heights, grown together, wax run down the rock. And their flames.
import {MAT as M, Sheet, grain} from "./paint.js"
// x and y: where it stands (screen blocks, the foot). h and w: how big. z: how near. One light for each group.
// The first two stand on the lower step of the slab, and 4 and 5 beside the arms of the chair: so there's room for him to walk, between the first two and the chair and behind it, see floor.js
export const GROUPS = (cx, gy) => [
  {x: cx - 90, y: gy + 13, z: 30, k: 2.1, r: 30, list: [[-19, -3, 15, 5], [-10, -3, 25, 6], [-5, 0, 17, 6], [15, 6, 7, 5], [-17, 1, 8, 5]]},
  {x: cx + 86, y: gy + 14, z: 30, k: 2.1, r: 30, list: [[-12, 5, 11, 5], [-4, 2, 22, 6], [4, -1, 28, 6], [11, -3, 15, 5], [1, 3, 6, 6]]},
  {x: cx - 108, y: 129, z: 16, k: 1.9, r: 24, list: [[-3, 0, 13, 5], [4, 0, 8, 4]]},
  {x: cx + 112, y: 117, z: 16, k: 1.9, r: 24, list: [[-4, 0, 9, 4], [2, 0, 15, 5]]},
  {x: cx - 84, y: gy - 20, z: 10, k: 1.6, r: 24, list: [[-6, 0, 16, 5], [0, 2, 9, 5], [6, 1, 12, 4]]},
  {x: cx + 75, y: gy - 19, z: 10, k: 1.6, r: 24, list: [[-5, 1, 10, 4], [1, 0, 18, 5], [7, 2, 8, 5]]},
  {x: cx - 38, y: gy + 17, z: 40, k: 1.5, r: 27, list: [[-4, 0, 8, 6], [4, 2, 5, 6]]},
  {x: cx + 50, y: gy + 19, z: 40, k: 1.5, r: 27, list: [[0, 0, 10, 6], [-8, 2, 5, 5]]},
  {x: cx - 66, y: gy - 18, z: 26, k: 1.3, r: 20, list: [[0, 0, 8, 5]]}]
// How it's painted, and why: reference/candles/LEARNED.md. Wax glows only round its own flame: pale at the wick, full red a fifth of the way down, dark red from the middle, nearly black at the foot.
// Everything here is thought of in the eight steps of the wax (see light.js), and put down as what's missing from the light that falls there anyway. So it still goes dark when the flames do
const glow = (d, w) => { const t = d * 5.5 / w, a = [7, 6.4, 6, 5.5, 5, 4.6, 4.2, 3.8, 3.4, 3.2, 3, 2.8, 2.6, 2.4, 2.2, 2.1, 2, 1.9, 1.8, 1.7, 1.6], i = Math.min(a.length - 1, Math.floor(t)); return a[i] }
// What has to be added to the light there, so that a point of wax comes out in step v. y: how high it lies, from the foot of its group
const lifted = ([foot, top], y, v) => (v + .3 - foot - (top - foot) * Math.max(0, Math.min(1, -y / 20))) * 2
const RUNS = [
  ".66.. .66.. .65.. .65.. .55.. .65.. .65.. .55.. .55.. .554. 5554. 55543 56543 55543 45443 .443. .54.. .554. 4543. 4443. .433. .43.. .33.. .443. .433. .32..",
  "..66. ..66. ..65. ..55. ..55. .555. 55554 55643 45543 44.43 44.33 43.3. 33... 32...",
  "..66. ..66. ..65. ..65. ...5. ..65. ..65. ..55. ..55. ...5. ..55. ..55. .5554 55554 55643 45543 .4443 .443. ..43. ..43. .4543 .4443 .443. ..33. ..33. ..43. ..32.",
  "66... 66... 65... 55... 55... 55... 555.. 55554 55543 5643. 4543. 443.. 33...",
  "5554 4543 .33."].map(r => r.split(" "))
class Lump {
  constructor(x0, y0, w, h) { this.x0 = x0; this.y0 = y0; this.w = w; this.h = h; this.d = new Float32Array(w * h).fill(-1); this.old = new Uint8Array(w * h); this.black = [] }
  at(x, y) { x -= this.x0; y -= this.y0; return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.d[y * this.w + x] }
  put(x, y, v, old = 0) { if (this.keep && !this.keep(x, y)) return; x -= this.x0; y -= this.y0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) { this.d[y * this.w + x] = Math.max(0, Math.min(7.4, v)); this.old[y * this.w + x] = old } }
  dims(x, y, k) { if (this.keep && !this.whole && !this.keep(x, y)) return; const v = this.at(x, y); if (v >= 0) this.put(x, y, v - k, this.old[(y - this.y0) * this.w + x - this.x0]) }
  // A tongue of set wax lying on the stone, thick and round at its end: light on top where it looks up to the flames, dark at its lower edge, and it darkens what it lies on
  tongue([x, y, a, b = 1, v = 3]) {
    for (let j = -b; j <= b + 1; j++) for (let i = -Math.ceil(a) - 1; i <= Math.ceil(a) + 1; i++) {
      const d = Math.hypot(i / (a + .35), j / (b + .45)); if (d > 1) { if (j > 0 && Math.abs(i) <= a) this.dims(Math.round(x) + i, Math.round(y) + j, 1.1); continue }
      this.put(Math.round(x) + i, Math.round(y) + j, v - (b ? j / b : 0) * .8 + (j === -b && Math.abs(i + .3) < a * .55 ? .9 : 0) - (Math.abs(i) > a - .6 ? .5 : 0)) }
  }
  // Wax that has come to rest on flat stone: a round lump, one beside and on the other, each of another height, so there's a dent between two and nowhere a straight edge. It looks up to the flames, so its top is lighter
  // than the foot of any candle, and only where it turns under is it dark. What it has run over lies in its shadow. b may be a half: then it's an even number of rows. shine: where on it a flame is mirrored, counted from its middle.
  // Below 4 it's old: it has lain there for hours, dull and grey, and no flame is mirrored on it. Only what has just run down is fresh
  pool([x, y, a, b = 1, v = 4.4, shine]) {
    const f = b % 1, old = +(v < 4), within = (i, j) => Math.hypot(i / (a + .4), j / (b + .5)) <= 1
    for (let j = -b; j <= b + 1; j++) for (let i = -a; i <= a; i++) { const X = x + i, Y = y + j + f; if (!within(i, j)) { if (within(i, j - 1)) this.dims(X, Y, 1.3); continue }
      this.put(X, Y, (!within(i, j + 1) && b ? v - 1.8 : v - 1.1 * j / (b + .5) - .9 * (i / a) ** 2) + .7 * old, old) }
    if (shine != null) this.put(x + shine, y - (b > 1.5 ? 1 : 0), 6.5)
  }
  // Fresh wax comes from the flame. One single run, from the rim down its candle, over the old lump, over the lip of the stone, and there it hangs as a strand: lump under lump, no two alike, widest where it leaves the stone,
  // darker the further it is from its flame, round at its end and still holding on. Blood would run in threads and drops. Drawn by hand, in the eight steps
  run([x, y, which]) { RUNS[which].forEach((r, j) => { for (const i of [r.search(/\d/) - 1, r.search(/\d\.*$/) + 1]) { const v = this.at(x + i, y + j); if (v >= 0) this.put(x + i, y + j, Math.max(3.1, v - 1), this.old[(y + j - this.y0) * this.w + x + i - this.x0]) }          // a shade beside it, but the run glows a little on what's next to it, so never black
      [...r].forEach((v, i) => { if (v !== ".") this.put(x + i, y + j, +v + .2) }) }) }
  // The end of a tongue that has stopped on its way. d: to which side it's thick
  bead(x, y, d = 1) { this.put(x, y, 5.8); this.put(x + d, y, 3.9); this.put(x, y + 1, 3.2); this.put(x + d, y + 1, 2.4) }
  // A cord that has run down and stopped: n long, round and thick at its end. v: how bright at the top
  cord([x, y, n, v = 4, fat = 0]) { for (let k = 0; k < n; k++) this.put(x, y + k, Math.max(2.2, v - k * .4)); this.put(x, y + n, Math.max(2.8, v - n * .4 + .9)); if (fat) { this.put(x + fat, y + n, Math.max(2, v - n * .4)); this.put(x + fat, y + n - 1, Math.max(2.2, v - n * .4)) } }
  // One candle. horn: how high the rim still stands on the left and on the right (below 0: it has broken through there). runs: [column, how far down, how thick at the end], column 0 is its left edge, -1 and w stand out beside it.
  // near: the side a neighbour's flame shines on. stem: on this side (-1, 1) a crooked pillar of wax stands.
  candle({x, y, h, w, horn = [1, 0], runs = [], near = 0, stem = 0}) {
    const l = x - Math.floor(w / 2), r = l + w - 1, p = y - h + 1, mid = x + (w % 2 ? 0 : -1), g = d => { const v = d < 0 ? 6.4 + d * .5 : glow(d, w); return this.heat ? this.heat(d + p, v) : v }
    for (let c = l; c <= r; c++) { const e = c === l ? horn[0] : c === r ? horn[1] : w > 5 && c === l + 1 && horn[0] < -1 ? horn[0] >> 1 : w > 5 && c === r - 1 && horn[1] < -1 ? horn[1] >> 1 : 0, top = p - e, side = c === l ? -1 : c === r ? 1 : 0
      for (let j = top; j <= y; j++) { const d = j - p, foot = y - j; let v = g(d); if (side) v += side === near ? .7 : -.8; else if (c === (near < 0 ? r - 1 : near > 0 ? l + 1 : r - 1) && d > 1) v -= .35; if (foot < 2) v -= foot ? .3 : .7; this.put(c, j, v) } }
    for (let j = p + 3; j < y; j++) for (const s of [l - 1, r + 1]) this.dims(s, j, 1.4)          // what stands right behind it is dark there, so one sees two candles and not one mass
    for (const [c, n, fat = 0] of runs) { const X = l + c, from = p + (c < 0 || c >= w ? 1 : 0), shade = X + (c < w / 2 ? 1 : -1); for (let k = 0; k <= n; k++) { const d = from + k - p, end = k >= n - 1, old = n > 7 && k === Math.round(n * .55); this.put(X, from + k, Math.min(6.6, g(d) + (end || old ? 1.5 : .8))); if (old) this.put(2 * X - shade, from + k, g(d) + .6); if (c >= 0 && c < w && k > 1 && !end) this.dims(shade, from + k, .9) } if (fat) { this.put(X + fat, from + n - 1, g(n) + .3); this.put(X + fat, from + n, g(n) + .6) } this.dims(X, from + n + 1, 1.2) }
    // So much ran out at one place that it stands out beside its candle by itself: [side, how far down]. 1: a crooked pillar down to the ground, less: a thick tongue that has stopped on its way, with a bead at its end
    if (stem) { const [d, until = 1] = stem, side = d < 0 ? l : r, from = p + Math.max(1, -horn[d < 0 ? 0 : 1]), end = Math.round(from + (y + 1 - from) * until); for (let j = from; j <= end; j++) { const k = (j - from) / (y - from), X = side + d * (k < .1 ? 1 : k < .86 ? k < .22 ? 1 : 2 : 3), v = g((j - p) * (until < 1 ? .5 : .8)); this.put(X, j, v + 1); if (k > .5 || until < 1) this.put(X + (until < 1 ? -d : d), j, v + (k > .8 ? .6 : 0)); if (k > .86) this.put(X - d, j, v) } if (until < 1) { this.bead(side + d * 2, end, d); this.put(side + d * 2, end - 1, 5) } }
    if (!this.keep || this.keep(mid, p - 1)) this.black.push([mid, p - 1])
  }
  // lit: how bright the light is there anyway, at the foot and at the top
  sheet(lit) { const s = new Sheet(this.w, this.h, -this.x0, -this.y0); for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) { const v = this.d[j * this.w + i]; if (v >= 0) s.put(i, j, [M.cwax, M.stale, M.bone][this.old[j * this.w + i]], 0, 0, lifted(lit, j + this.y0, v)) } for (const [x, y] of this.black) s.put(x + s.ox, y + s.oy, M.char, 0, 0, (4.9 - lit[1]) * 2); return s }
}
// One candle by itself, in his hand or wherever else somebody needs one: h high, w wide
export function wax(h, w, seed = 1) {
  const r = n => grain(seed, n * 7 + 3), a = new Lump(-15, -h - 6, 30, h + 14), broke = r(1) < .5 ? 0 : 1, runs = [[broke ? w : -1, Math.round(h * (.3 + .3 * r(2)))], [broke ? w - 1 : 0, Math.round(h * (.45 + .4 * r(3)))]]; if (w > 4) runs.push([broke ? w - 3 : 2, Math.round(h * .3 * r(4)) + 2])
  const m = Math.floor(w / 2) + 1; a.pool([broke ? 1 : -1, 0, m, 1, 4.2]); a.candle({x: 0, y: 0, h, w, horn: broke ? [1, 0] : [0, 1], runs}); a.pool([broke ? 2 : -2, 1, 2, 1, 4.5]); return a.sheet([5, 6])
}
// The groups. All candles of one stand in the same old lumps. lit: how bright it is there anyway, at the foot and twenty points higher. how: for each candle of the list its rim and its runs. pool: the lumps behind the candles,
// over: those before them, the old ones first. runs: what runs from the rim over the edge of the two ledges on the wall, and once over the step
const LUMPS = [
  {lit: [4.7, 5.8], how: [{horn: [1, 0], near: 1, runs: [[-1, 5], [0, 9], [3, 4]]}, {horn: [-4, 2], near: 1, stem: [-1, .36], runs: [[5, 14], [3, 5]]}, {horn: [0, 1], near: -1, runs: [[0, 10], [2, 5]]}, {horn: [0, 1], runs: [[-1, 4], [1, 6]]}, {horn: [1, 0], near: 1, runs: [[5, 3], [3, 5]]}],
    pool: [[-17, -1, 4, 1.5, 3.8], [4, 2, 2, 1, 3.8], [1, 1, 4, 1.5, 3.9], [-10, -1, 4, 2], [-5, 1, 4, 2], [15, 7, 4, 1.5]],
    over: [[-20, 2, 2, 1, 3.8], [-15, 3, 3, 1.5, 3.9], [-5, 4, 2, 1, 3.7], [0, 2, 3, 1, 3.9], [-9, 2, 3, 1.5, 4.6, 0], [12, 8, 2, 1, 3.7], [18, 8, 3, 1.5, 3.9]]},
  {lit: [4.8, 6], how: [{horn: [1, 0], near: 1, runs: [[5, 5], [3, 7]]}, {horn: [-1, 1], near: 1, runs: [[-1, 6, 1], [0, 12], [2, 5]]}, {horn: [2, 0], near: -1, runs: [[6, 8], [5, 17], [3, 7]]}, {horn: [1, -1], near: -1, stem: [1], runs: [[1, 6], [3, 4]]}, {horn: [2, 1], near: -1, runs: [[5, 4], [2, 2]]}],
    pool: [[-12, 6, 4, 1.5, 3.9], [11, -2, 4, 1.5], [4, 0, 4, 2], [-4, 3, 4, 2], [1, 4, 4, 1.5, 3.9]],
    over: [[15, -1, 2, 1, 3.7], [6, 3, 3, 1.5, 3.9], [-7, 5, 3, 1.5, 3.9], [-12, 7, 3, 1, 3.7], [-16, 6, 2, 1, 3.7], [3, 6, 2, 1, 3.7], [9, 0, 3, 1.5, 4.6, 0], [-1, 5, 3, 1.5, 4.6, 1]]},
  {lit: [4.6, 5.8], how: [{horn: [1, -1], near: 1, runs: [[5, 5], [4, 8]]}, {horn: [0, 1], near: -1, runs: [[0, 4]]}],
    pool: [[-4, 1, 4, 1, 3.9], [3, 1, 3, 1, 3.8]],
    over: [[-1, 1, 2, 1, 3.9], [6, 1, 1, 1, 3.8]], runs: [[-7, -11, 0], [1, -6, 1]]},
  {lit: [4.4, 5.8], how: [{horn: [0, 1], near: 1, runs: [[1, 4]]}, {horn: [-1, 1], near: -1, runs: [[-1, 6], [0, 10], [2, 4]]}],
    pool: [[-4, 1, 3, 1, 3.8], [3, 1, 4, 1, 3.9]],
    over: [[0, 1, 2, 1, 3.9], [-7, 1, 1, 1, 3.8]], runs: [[-7, -7, 3], [2, -13, 2]]},
  {lit: [6, 6.3], how: [{horn: [1, 0], near: 1, runs: [[5, 6], [4, 10], [1, 4]]}, {horn: [0, 1], near: -1, runs: [[1, 5]]}, {horn: [-1, 1], near: -1, runs: [[-1, 4], [0, 7]]}],
    pool: [[-6, 1, 3, 1.5], [0, 2, 4, 1.5], [6, 1, 3, 1.5]],
    over: [[-9, 2, 2, 1, 3.8], [2, 4, 3, 1, 3.8], [8, 2, 2, 1, 3.8], [-4, 3, 2, 1, 4.6, 0]]},
  {lit: [5.8, 6.2], how: [{horn: [0, 1], near: 1, runs: [[-1, 4], [1, 6]]}, {horn: [2, -3], near: -1, stem: [1, .4], runs: [[1, 7], [3, 4]]}, {horn: [1, 0], near: -1, runs: [[3, 4]]}],
    pool: [[-5, 1, 3, 1.5], [1, 1, 3, 1.5], [7, 2, 3, 1.5]],
    over: [[-7, 3, 2, 1, 3.8], [9, 4, 3, 1, 3.8], [-2, 2, 2, 1, 3.9], [3, 3, 3, 1, 4.6, 0]]},
  {lit: [4.3, 5.2], how: [{horn: [1, 0], near: 1, runs: [[6, 3], [4, 5]]}, {horn: [0, 1], near: -1, runs: [[1, 3]]}],
    pool: [[4, 3, 4, 1.5, 3.9], [-4, 0, 4, 1.5]],
    over: [[-7, 2, 2, 1, 3.8], [6, 4, 3, 1, 3.7], [1, 3, 2, 1, 3.9], [-2, 2, 3, 1.5, 4.6, 0]], runs: [[-6, 3, 4]]},
  {lit: [4.3, 5.2], how: [{horn: [0, 1], near: -1, runs: [[-1, 4], [1, 6]]}, {horn: [1, 0], near: 1, runs: [[3, 3]]}],
    pool: [[-8, 3, 3, 1.5, 3.9], [0, 1, 4, 1.5]],
    over: [[3, 2, 2, 1, 3.8], [-11, 3, 2, 1, 3.7], [-5, 3, 1, 1, 3.8], [-2, 3, 3, 1.5, 4.6, 0]]},
  {lit: [5.5, 6], how: [{horn: [1, 0], runs: [[-1, 4], [4, 4]]}], cords: [[-3, 1, 2, 4.4], [-1, 1, 8, 5], [1, 1, 2, 4.4], [3, 1, 5, 4.6], [4, 1, 3, 3.7]], over: [[0, 1, 3, 1, 3.9], [-2, 1, 1.4, 0, 4.4], [4, 1, 1, 0, 3.2]]}]
// The wax of a group as numbers, kept: whatever runs down over it later wants to know what it runs over, see drip.js
const lumps = [], lump = i => lumps[i] ||= heaped(i)
export const waxes = (i, cut) => (cut ? heaped(i, cut) : lump(i)).sheet(LUMPS[i].lit), over = (i, x, y) => lump(i).at(x, y), wet = (i, y, v) => lifted(LUMPS[i].lit, y, v)
function heaped(i, cut) {
  const u = LUMPS[i], list = GROUPS(0, 0)[i].list, a = new Lump(-34, -36, 68, 56); for (const p of u.pool || []) a.pool(p)
  list.map((c, k) => [...c, k]).sort((p, q) => p[1] - q[1]).forEach(([x, y, h, w, k]) => { const c = sliced(i, k, cut), o = {x, y, h, w, ...u.how[k]}; if (c) stump(a, o, c); else a.candle(o) }); for (const c of u.cords || []) a.cord(c); for (const t of u.over) u.pool ? a.pool(t) : a.tongue(t); for (const b of u.runs || []) a.run(b); return a
}
// A blade has gone through some of them. cut, one field of the room (s.cut): {i: which group, line: [x, y, fall, face], only: [which candles], tops: {k: [dx, dy, lean]}, warm: {k: 0 to 1}}
// line: the blade goes through x, y, counted from the middle of the group, and falls by fall a point to the right; the faces are steeper than its way, they fall by face. tops: where each piece that's cut off is now, counted from
// its old place, and how far it leans, in points on ten: as long as it's there it takes its flame along. Not in there any more: it has gone, and its flame is on the stump. warm: how much the wax glows from its flame.
// Gives for one candle: low, the first row below the cut in each column, l and r, its edges, mid, where its wick is, and sunk, how much lower the flame is on the stump than it was on the candle
export function sliced(i, k, cut) {
  if (!cut || (cut.i ?? 1) !== i || !cut.only.includes(k)) return null
  const [x, y, h, w] = GROUPS(0, 0)[i].list[k], [x0, y0, fall = 0, face = .5] = cut.line, l = x - Math.floor(w / 2), r = l + w - 1, c = (l + r) / 2, low = X => Math.round(y0 + (c - x0) * fall) + Math.floor((Math.max(l, Math.min(r, X)) - l) * face) - 1, mid = x + (w % 2 ? 0 : -1), top = cut.tops?.[k]
  return {k, l, r, w, mid, y, p: y - h + 1, low, top, home: !!top && !top[0] && !top[1] && !top[2], warm: cut.warm?.[k] ?? 1, sunk: low(mid) - 1 - (y - h + 1)}
}
// Without a flame wax only has the light of the others: dark at the foot, a little lighter above. The glow goes and comes between that and what it was
export const cooled = (c, j, v) => { const dull = 1.7 + .08 * Math.min(14, c.y - j); return dull + c.warm * (v - dull) }
const FACE = [4.5, 1.1, .7]          // how pale the inside is, how much less so in the glow of its own flame, and on the low side
// What stands: its old runs as far as they are below the cut, a face that falls, pale inside and red only as a skin (reference/candles, C1 to C3), and in the middle of it the wick. While the piece stands on it one sees nothing of all that
function stump(a, o, c) {
  const base = c.p + c.sunk; Object.assign(a, {keep: (X, j) => j >= c.low(X), whole: c.home, heat: (j, v) => cooled(c, j, c.top ? v : j < base ? 6.4 + (j - base) * .5 : glow(j - base, c.w))}); a.candle(o); a.keep = a.heat = null; a.whole = false
  for (let X = c.l; X <= c.r; X++) a.put(X, c.low(X) - 1, 5.9 + .9 * c.warm - (X - c.l) * .14, 0)
  if (!c.top) a.black.push([c.mid, base - 1])
}
// Where a point of a piece goes when it leans
export const leaning = c => { const lean = (c.top?.[2] || 0) / 10, foot = c.low(c.mid); return (X, j) => [X + Math.round(lean * (foot - j)), j - Math.round(lean * (X - c.mid))] }
// One piece that's cut off, to be laid at the group's place, moved by its own dx, dy. It leans round the middle of its cut: its rows go aside, and its columns up and down
export function piece(i, k, cut) {
  const c = sliced(i, k, cut), [x, y, h, w] = GROUPS(0, 0)[i].list[k], a = new Lump(-34, -36, 68, 56); Object.assign(a, {keep: (X, j) => j < c.low(X), heat: (j, v) => cooled(c, j, v)}); a.candle({x, y, h, w, ...LUMPS[i].how[k]}); a.keep = a.heat = null; if (!c.top?.[2]) return a.sheet(LUMPS[i].lit)
  const b = new Lump(-34, -36, 68, 56), goes = leaning(c); for (let j = -36; j < 20; j++) for (let X = -34; X < 34; X++) { const v = a.at(X, j); if (v >= 0) b.put(...goes(X, j), v) } b.black = a.black.map(q => goes(...q)); return b.sheet(LUMPS[i].lit)
}
// The same piece on its way down and on the ground: turned round its own middle, by so many degrees, and laid where that middle is. The light comes from above and the face where it was cut is paler than its skin
export function tumbled(i, k, cut, turn) {
  const c = sliced(i, k, cut), [x, y, h, w] = GROUPS(0, 0)[i].list[k], a = new Lump(-34, -36, 68, 56), b = new Lump(-16, -16, 32, 32), r = turn * Math.PI / 180, cos = Math.cos(r), sin = Math.sin(r), foot = c.low(c.mid), my = (c.p + foot) / 2 - .5, mx = (c.l + c.r) / 2
  Object.assign(a, {keep: (X, j) => j < foot, heat: (j, v) => cooled(c, j, v)}); a.candle({x, y, h, w, ...LUMPS[i].how[k]}); a.keep = a.heat = null
  for (let j = -16; j < 16; j++) for (let X = -16; X < 16; X++) { const u = X * cos + j * sin, d = -X * sin + j * cos, px = Math.round(mx + u), py = Math.round(my + d), v = a.at(px, py); if (v < 0) continue; const face = py === foot - 1; b.put(X, j, face ? 6.2 : v * .45 + 2.1 - 1.3 * u * sin / (w / 2), 0) }
  const at = [c.mid - mx, c.p - 1 - my], wick = [Math.round(at[0] * cos - at[1] * sin), Math.round(at[0] * sin + at[1] * cos)]; b.black.push(wick); return Object.assign(b.sheet(LUMPS[i].lit), {wick})
}
// How far the flame on a cut candle has gone from its old place: with the piece, or down to the stump
export const strayed = c => !c ? [0, 0] : c.top ? [c.top[0] + Math.round((c.top[2] || 0) / 10 * (c.low(c.mid) - c.p + 1)), c.top[1]] : [0, c.sunk]
// What the candles do to the stone they stand on, put down once when the cave is built: each stands in its own light, so there's a dark ring round its foot, and every flame beside it throws its shadow, away from that flame.
// Darker by so many steps of the light, whatever the stone is made of
export function shadows(rock, cx, gy) {
  const dark = new Float32Array(rock.w * rock.h), falls = (x, y, k) => { x += rock.ox; if (x < 0 || y < 0 || x >= rock.w || y >= rock.h) return; const i = y * rock.w + x; dark[i] = Math.max(dark[i], k) }
  GROUPS(cx, gy).forEach((g, i) => { if (i === 8 || i === 2 || i === 3) return; for (const [dx, dy, h, w] of g.list) {
    const X = g.x + dx, Y = g.y + dy + 1; for (let y = -5; y <= 6; y++) for (let x = -14; x <= 14; x++) { const d = Math.hypot(x / (w * .5 + 5.5), y / 3.4); if (d < 1.25) falls(X + x, Y + y, 2.6 * Math.min(1, 1.9 - 1.5 * d)) }
    for (const [ex, ey, eh] of g.list) { if (ex === dx && ey === dy) continue; const a = dx - ex, b = (dy - ey) * 2.6, far = Math.hypot(a, b), long = eh + 5 > h ? Math.min(26, far * h / (eh + 5 - h) + 4) : 26; for (let t = 0; t < long; t += .5) for (let u = -w / 2; u <= w / 2; u += .5) falls(Math.round(X + (a * t - b * u) / far), Math.round(Y + (b * t + a * u) / far / 2.6), 1.8 * (1 - t / long) + .4) }
  } })
  for (let y = -3; y <= 4; y++) for (let x = -10; x <= 13; x++) { const d = Math.hypot((x - 1.5) / 11, (y - .4) / 3.4); if (d < 1) falls(cx - 66 + x, gy + 2 + y, 3 * Math.min(1, 1.7 - 1.4 * d)) }          // and the skull lies in its own shadow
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
export function spark(i, own) { const s = new Sheet(9, 14, 4, 13), m = own ? M.ember : M.flame; s.put(4, 12, m, 0, 0, i % 3 ? 1.6 : .4); if (i % 2) s.put(4, 11, m, 0, 0, -1); for (let j = 2; j < 8; j++) if (grain(i, j) > .45) s.put(4 + Math.round(1.3 * Math.sin(j * .8 + i)), 11 - j, M.mist, 0, 0, j < 5 ? 0 : -1); return s }
