// Someone holds the box they both live in. Claws come round the lower screen's edges, above the wall goes up like a lid, and he looks in, knocks, listens whether anything rattles, is bored, and shuts it.
// Both screens play by one table of times: the claw that touches the glass below, and the eyes above that follow it.
import {MAT as M, Sheet, grain} from "../paint.js"
import {CX, GY, LIE, UNDER, ROOST, draw} from "../scene.js"
import {GROUPS, shadows} from "../candles.js"
import {ease, lerp} from "../play.js"
import {Life, set} from "../room-life.js"
import * as E from "../errand.js"
import * as A from "../away.js"
import {reads, stone} from "./names.js"
import {stone as slab} from "./ways.js"
import {FH, FINGERS, FW, aside, finger, fronts, lights, shine, tiny} from "./04-a.js"
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), R = Math.round, q = (v, n) => Math.round(v * n) / n, W = 248, H = 216, out = k => 1 - (1 - clamp(k)) ** 2, into = k => clamp(k) ** 2, both = k => ease.both(clamp(k)), line = k => clamp(k), dice = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
export const TIMES = {goes: 6, left: 112, right: 126, lift: 144, slip: 156, crack: 172, up: 216, open: 246, knocks: [304, 326, 333, 360], takes: 384, ear: 400, back: 512, sees: 526, bored: 646, shut: 668, over: 681, thud: 690, peek: 724, shuts: 776, dark: 783, opens: 812, turns: 822, flat: 837, taps: [874, 914], end: 942}
const T = TIMES, SHAKES = [[410, 446, 1.4], [468, 504, 2.3]], BEAT = 12
// How hard the box is shaken at this moment, and where it is just then
export const jolt = n => { for (const [a, b, k] of SHAKES) if (n >= a && n < b) return k * Math.sin((n - a) / BEAT * 2 * Math.PI); return n >= T.takes && n < T.takes + 10 ? .5 : n >= T.back && n < T.back + 10 ? -.5 : 0 }
const where = n => (SHAKES.some(([a, b]) => n >= a && n < b) ? -3.7 * jolt(n) : 0)
// A table: [moment, values..., how it goes there]
const at = (L, n) => { if (n <= L[0][0]) return L[0].slice(1); let i = 0; while (i < L.length - 1 && n >= L[i + 1][0]) i++; const a = L[i], b = L[i + 1]; if (!b) return a.slice(1); const how = typeof b.at(-1) === "function" ? b.at(-1) : both, k = how((n - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => (typeof v === "number" ? lerp(v, b[j + 1], k) : v)) }

// --- the big screen
// How far the lid is up, in degrees; how far the box is folded, 90 is flat on its edge; and how wide the slit is he peeps through
const LID = [[T.crack, 0], [T.crack + 3, 21, out], [T.crack + 6, 16], [T.crack + 9, 18], [T.up, 18], [T.up + 4, 14], [T.open - 4, 84, both], [T.open, 100, line]]
const FOLD = [[T.shut, 0], [T.shut + 3, 4], [T.over, 90, into]], FLAT = [[T.turns, 90], [T.flat - 3, 3, out], [T.flat, 0]], SLIT = [[T.peek, 0], [T.peek + 3, 12, out], [T.peek + 9, 12], [T.peek + 15, 46, both], [T.shuts, 46], [T.shuts + 4, 50], [T.dark, 0, into]]
// The one in the middle: where he is, how near, his lids, his jaw, where he looks. First only his nose is there, going along the slit
const MID = [[T.crack, -170, 104, 1, 0, 0, 0, 0], [182, -104, 94, 1, 0, 0, 0, 0, out], [185, -104, 86, 1, 0, 0, 0, 0], [188, -100, 92, 1, 0, 0, 0, 0], [191, -98, 86, 1, 0, 0, 0, 0], [198, -20, 94, 1, 0, 0, 0, 0], [201, -20, 86, 1, 0, 0, 0, 0], [204, -16, 92, 1, 0, 0, 0, 0], [207, -14, 85, 1, 0, 0, 0, 0], [213, 34, 92, 1, 0, 0, 0, 0], [217, 30, 86, 1, 0, 0, 0, 0], [226, 14, 60, 1, 0, 0, 0, 0, into], [244, 0, 4, .1, 0, 0, 0, 0, out], [248, 0, 0, .12, 0, 0, 0, 0],
  [256, 0, 0, .12, 0, 0, 0, 0], [259, 0, 0, .12, 0, 0, -3, 1], [270, 0, 0, .12, 0, 0, -3, 1], [273, 0, 0, .12, 0, 0, 3, 1], [282, 0, 0, .12, 0, 0, 3, 1], [292, 0, 2, .5, 0, 0, 3, 2], [T.knocks[3] - 2, 0, 2, .5, 0, 0, 3, 2], [T.knocks[3] + 2, 0, -5, .4, 0, 0, 2, 2, out], [T.knocks[3] + 12, 0, 0, .5, .2, 0, 0, 1], [T.takes, 0, 0, .5, .2, 0, 0, 1], [T.ear, 330, 0, .12, .2, 0, 0, 0], [T.back, 330, 0, .12, .2, 0, 0, 0], [T.sees, 0, 0, .3, .3, 0, 0, 0], [536, 0, 4, .6, .3, 0, 0, 1], [548, 0, 4, .6, .5, 0, 0, 1], [562, 0, 2, .12, .5, 0, 0, 0], [568, 0, 3, .12, 1, 0, 0, 0], [572, 0, 0, .12, 1, .12, 0, 0], [583, 0, -20, .12, 1, .9, 0, 0], [595, 0, -26, .12, 1, 1, 0, 0], [600, 0, 5, .12, 1, 0, 0, 0, into], [603, 0, 0, .12, 1, .1, 0, 0], [608, 0, 0, .12, .5, 0, 0, 0], [640, 0, 2, .12, .5, 0, 0, 0], [T.bored, 0, 2, .12, .5, 0, -3, 0], [656, 0, 2, .12, .5, 0, -3, 0], [660, 0, 4, .12, .6, 0, 0, 1], [1e4, 0, 4, .12, .6, 0, 0, 1]]
// The other two: how far they've come in, how high, how much of him is ear, his lids, his jaw, how he holds his head, how near, where he looks
const LEFT = [[230, -150, 26, 0, .5, 0, 0, 0, 0], [250, 0, 0, 0, .5, 0, 0, 0, 0, out], [270, 0, 0, 0, .5, 0, 0, 0, 0], [T.knocks[0], 0, 0, 0, .5, 0, 0, 0, 0], [T.knocks[0] + 2, 0, -3, 0, 0, 0, -4, 0, 0, out], [T.takes, 0, 0, 0, 0, 0, -4, 0, 0], [T.ear, 0, 0, 1, .5, 0, 0, 0, 0], [T.back, 0, 0, 1, .5, 0, 0, 0, 0], [T.sees, 0, 0, 0, .5, 0, 0, 0, 0], [530, 0, 0, 0, .5, 0, 0, 0, 0], [536, 0, -2, 0, 1, .12, -4, 0, 0], [548, 0, -8, 0, 1, .9, -14, 0, 0], [560, 0, -9, 0, 1, 1, -16, 0, 0], [565, 0, 2, 0, 1, 0, 0, 0, 0, into], [569, 0, 0, 0, 1, .15, 0, 0, 0], [574, 0, 0, 0, .75, 0, 0, 0, 0], [1e4, 0, 3, 0, .75, 0, 4, 0, 0]]
const RIGHT = [[234, -150, 26, 0, 0, 0, 0, 0, 0], [253, 0, 0, 0, 0, 0, 0, 0, 0, out], [262, 0, 0, 0, 0, 0, 0, .6, 0], [T.knocks[0], 6, 2, 0, 0, 0, 4, 1, 2], [T.takes, 6, 2, 0, 0, 0, 4, 1, 2], [T.ear, -330, 0, 0, 0, 0, 0, 0, 0], [T.back, -330, 0, 0, 0, 0, 0, 0, 0], [T.sees, 0, 0, 0, 0, 0, 0, 0, 0], [596, 0, 0, 0, .25, 0, 0, 0, 0], [603, 0, -2, 0, 1, .12, -4, 0, 0], [615, 0, -8, 0, 1, .9, -14, 0, 0], [627, 0, -9, 0, 1, 1, -16, 0, 0], [632, 0, 2, 0, 1, 0, 0, 0, 0, into], [636, 0, 0, 0, 1, .15, 0, 0, 0], [642, 0, 0, 0, .5, 0, 0, 0, 0], [1e4, 0, 2, 0, .5, 0, 2, 0, 0]]
const STARTLES = T.knocks[3] - 4, BLINKS = 372
const shuts = (n, when) => when.some(t => n >= t && n < t + 3)          // a blink
const ears = n => { for (const k of T.knocks) if (n >= k && n < k + 7) return n < k + 2 ? 1 : n < k + 5 ? .5 : 0; return 0 }
// His own three, at the slit: x, where each looks from when on, when it blinks
const PEEPS = [[80, [[734, -2], [748, 2], [764, 0]], 755], [304, [[737, 2], [750, -2], [766, 0]], 742], [192, [[738, -3], [753, 3], [765, 0]], 769]]
export class Above {
  constructor(main, over, {seed}) { this.m = main; this.lid = over; this.r = dice(seed); this.kept = new Map(); this.n = 0 }
  *makes() {
    const c = this.c = document.createElement("canvas"); c.width = FW; c.height = FH; Object.assign(c.style, {position: "absolute", inset: "0", width: "100%", height: "100%", imageRendering: "pixelated", opacity: 0}); this.g = c.getContext("2d", {alpha: false}); this.img = this.g.createImageData(FW, FH); this.pix = new Uint32Array(this.img.data.buffer); this.all = new Uint32Array(FW * FH); this.src = new Uint32Array(FW * FH)
    yield* this.page(); yield; for (let n = T.crack; n < T.dark; n++) for (const [k, make, , , light] of this.heads(n)) if (!this.kept.has(k)) { const s = yield* make(); yield; this.kept.set(k, lights(s, light)); yield }
  }
  // What stands on the wall now, letter by letter, and the bare wall. Each letter hangs there by itself, and lets go sooner or later
  *page() { const p = this.m ? yield* reads(this.m.top) : {things: []}; this.wall = this.m ? stone(this.m) : null; this.takes(p.things) }
  takes(things) {
    const r = this.r; this.names = things.map(t => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of t.dots) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } const x = x0 + x1 + 1 >> 1, y = y0 + y1 + 1 >> 1
      return {dots: t.dots.map(([a, b, c, d, e]) => [a - x, b - y, (0xff000000 | e << 16 | d << 8 | c) >>> 0]), x, y, X: x, Y: y, w: x1 - x0 + 1, h: y1 - y0 + 1, vx: 0, vy: 0, o: 0, off: false, late: r() < .1 ? T.crack + 2 + 6 * r() : T.up + 3 + 16 * (1 - y / FH) + 9 * r()} })
  }
  // Which heads there are at this moment, from the back to the front: [name, how it's drawn, x, y, where its light comes from]
  heads(n) {
    const list = []
    if (n >= T.peek - 1) { for (const [x, looks, blink] of PEEPS) { let l = 0; for (const [t, v] of looks) if (n >= t) l = v; const o = {x, y: 214, z: 3, near: .1, lid: shuts(n, [blink]) ? 1 : x === 192 ? .3 : 0, k: .6, look: [l, 0]}; list.push(["p" + JSON.stringify(o), () => fronts(o), 0, R(16 * (1 - out((n - T.peek - 3) / 12)))]) } return list }
    const breath = v => R(1.2 * Math.sin(n * .12 + v)), k = n < T.up + 6 ? .5 : 1
    for (const [d, L, v] of [[-1, LEFT, 0], [1, RIGHT, 2]]) { const [dx, dy, e, lid, jaw, tip, near, look] = at(L, n); if (Math.abs(dx) > 149 || n < 230) continue; const g = q(e, 8), o = {d, x: R(lerp(26, 225, g)), y: R(lerp(128, 252, g)), z: q(lerp(3.3, 6.4, g), 10), lid: shuts(n, d < 0 ? [290, 380] : [262, 284, 318, 346, 552]) ? 1 : q(lid, 4), jaw: q(jaw, 8), tip: R(tip / 2) * 2, near: q(near, 4), k, ear: g > .9 ? this.pricks(n) : ears(n - (d > 0 ? 1 : 2)) * -.6, look: [-R(look), look > 1 ? 1 : 0]}; list.push([(d < 0 ? "l" : "r") + JSON.stringify(o), () => aside(o), d < 0 ? dx + where(n) * g : -dx, dy + breath(v), g ? {y: lerp(FH + 50, 96, g), x: 190, z: lerp(96, 120, g)} : undefined]) }
    const [dx, dy, near, lid, jaw, lx, ly] = this.mid(n); if (dx < 250) { const o = {near: q(near, 10), lid: shuts(n, [266, 300, BLINKS, 540, 652]) ? 1 : q(lid, 5), jaw: q(jaw, 10), k, look: this.shines(n, lx, ly), sniff: n < T.up && [185, 191, 201, 207, 217].some(t => n >= t - 1 && n < t + 2) ? 1 : 0, ear: ears(n)}, slit = n < T.up + 2, m = [(slit ? "s" : "m") + JSON.stringify(o), () => fronts(o), dx, dy + breath(1), slit ? {y: 190, z: 46, far: 90} : undefined]; if (n > T.takes - 1 && n < T.sees) list.unshift(m); else list.push(m) }
    return list
  }
  mid(n) { return at(MID, n) }
  // What shines in his eyes is the two screens, and they stay where they are while his head jerks back from the glass: from there to the blink the light doesn't go with it. And so nothing bright comes and goes too often in one place
  shines(n, lx, ly) { if (n <= STARTLES || n >= BLINKS) return [R(lx), R(ly)]; const high = m => at(MID, m)[1] + R(1.2 * Math.sin(m * .12 + 1)), [, , , , , x, y] = at(MID, STARTLES); return [R(x), q(R(y) - (high(n) - high(STARTLES)) / 4.2, 8)] }
  // His ear at the glass: whenever something rattles in there it gives a jerk
  pricks(n) { const [a, b] = SHAKES; return n >= a[0] && n < a[1] || n >= b[0] && n < b[1] ? [0, .4, .8, .4, 0, -.3][Math.floor(n / 2) % 6] : n > a[1] + 4 && n < a[1] + 8 ? .8 : n > a[1] + 14 && n < a[1] + 17 ? -.4 : 0 }
  step(n) { this.n = n; if (n >= T.crack && n < T.shut) this.falls(n); return n >= T.end }
  // Letters are small things, too. They fall from the wall when it goes up, lie in a heap where the box ends, and slide with it
  falls(n) {
    const a = jolt(n), top = this.top ||= new Float32Array(97), list = this.names; for (const l of list) if (!l.off && n >= l.late) { l.off = true; const [x, y] = this.onLid(l.X, l.Y, at(LID, n)[0]); l.x = x; l.y = y; l.vx = (x - FW / 2) * .008 + (grain(l.X, l.Y) - .5) * 1.4; l.vy = -.4 }
    top.fill(FH + 3); if (n > T.up) list.sort((p, q) => q.y - p.y)
    for (const l of list) {
      if (!l.off) continue; const w = l.o & 1 ? l.h : l.w, h = l.o & 1 ? l.w : l.h; l.vy = Math.min(9, l.vy + .62); l.vx += l.lies ? a * .92 : a * .5; l.x += l.vx; l.y += l.vy; if (l.x < w / 2 || l.x > FW - w / 2) { l.x = clamp(l.x, w / 2, FW - w / 2); if (Math.abs(l.vx) > 3) { l.vy -= 1.2 + 2.4 * grain(l.X, n); l.o = l.o + 1 & 3 } l.vx *= -.34 }
      const c0 = Math.max(0, l.x - w / 2 >> 2), c1 = Math.min(96, l.x + w / 2 >> 2); let rest = 1e9; for (let c = c0; c <= c1; c++) rest = Math.min(rest, top[c]); const foot = rest - h / 2; l.lies = l.y >= foot - .5 && l.vy < 4; if (l.y > foot) { l.y = foot; if (l.vy > 3) { l.vy *= -.28; l.vx += (grain(l.X, n) - .5) * 2.6; l.o = l.o + (grain(n, l.Y) < .5 ? 1 : 3) & 3 } else { l.vy = 0; const u = (top[Math.max(0, c0 - 2)] + top[Math.max(0, c0 - 1)]) / 2 - rest, v = (top[Math.min(96, c1 + 2)] + top[Math.min(96, c1 + 1)]) / 2 - rest; if (Math.max(u, v) > 4) l.vx += u > v && c0 > 1 ? -1.5 : c1 < 95 ? 1.5 : 0 } l.vx *= Math.abs(a) > .3 ? .9 : .6 }
      if (l.lies) for (let c = c0; c <= c1; c++) top[c] = Math.min(top[c], l.y - h * .12)
    }
  }
  drops() { this.c?.remove() }
  leaves() { this.c?.remove() }
  paint(n) { const e = n < T.crack ? Math.ceil((n - T.crack + 8) / 2) / 4 : n > T.end - 10 ? Math.ceil((T.end - n) / 2) / 5 : 1; if (e <= 0) return; if (!this.c.parentNode) this.lid.e.append(this.c); this.c.style.opacity = Math.min(1, e); this.pix.set(this.picture(n)); this.g.putImageData(this.img, 0, 0) }
  picture(n) {
    const o = this.all; if (n < T.crack) { this.lays(o, true); return o }
    if (n < T.shut) return this.looks(o, n); if (n < T.over) { this.looks(this.src, n); this.folds(o, this.src, at(FOLD, n)[0]); return o }
    if (n < T.turns) { o.fill(0xff050304); const h = R(at(SLIT, n)[0]); if (h > 0 && n < T.dark) { o.fill(0xff0a0609, (FH - h) * FW); for (const [k, , x, y] of this.heads(n)) shine(o, this.kept.get(k), x, y, .8, FH - h); this.edge(o, FH - h - 2, 0, FW, 1) } return o }
    const f = at(FLAT, n)[0]; if (f <= .5) { this.lays(o, true); return o } this.lays(this.src, true); this.folds(o, this.src, f); return o
  }
  // He, looking in, what has fallen, and the lid on its way up
  looks(o, n) {
    const a = at(LID, n)[0], k = n < T.up + 2 ? 1.7 : n < T.open ? lerp(2, 1, (n - T.up) / (T.open - T.up)) : clamp(.9 + .1 * a / 80) * (n > T.shut ? 1 - .6 * (n - T.shut) / (T.over - T.shut) : 1); const ear = at(LEFT, n)[2]; o.fill(0xff0a0609); for (const [key, , x, y] of this.heads(n)) shine(o, this.kept.get(key), x, y, key[0] === "l" && ear > 0 ? k * (1 - .45 * ear) : k)
    if (a < 96) { const s = o === this.src ? this.all : this.src; this.lays(s, false); this.lifts(o, s, a) } for (const l of this.names) if (l.off) this.letter(o, l, l.x, l.y, l.o); return o
  }
  letter(o, l, x, y, t) { x = R(x); y = R(y); for (const [a, b, c] of l.dots) { const X = x + (t === 0 ? a : t === 1 ? -b : t === 2 ? -a : b), Y = y + (t === 0 ? b : t === 1 ? a : t === 2 ? -b : -a); if (X >= 0 && Y >= 0 && X < FW && Y < FH) o[Y * FW + X] = c } }
  // The wall with what still hangs on it
  lays(o, all) { if (this.wall) o.set(this.wall); else o.fill(0xff0b0709); for (const l of this.names) if (all || !l.off) this.letter(o, l, l.X, l.Y, 0) }
  // Its lower edge goes away from us, and upwards: it hangs by its upper one
  onLid(x, y, a) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), m = 420 / (420 + y * s); return [FW / 2 + (x - FW / 2) * m, y * c * m] }
  lifts(o, from, a) {
    const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), dim = .75 * s; let y = 0; for (; y < FH; y++) { const v = y * 420 / (c * 420 - y * s); if (!(v >= 0 && v < FH)) break; o.fill(0xff050304, y * FW, y * FW + FW); const m = 420 / (420 + v * s), V = Math.floor(v) * FW, x0 = Math.max(0, Math.ceil(FW / 2 - FW / 2 * m)), x1 = Math.min(FW, FW - x0); for (let x = x0; x < x1; x++) { const p = from[V + Math.floor(FW / 2 + (x + .5 - FW / 2) / m)]; o[y * FW + x] = DOTS[(y & 3) * 4 + (x & 3)] < dim ? (p >>> 1 & 0x7f7f7f | 0xff000000) >>> 0 : p } }
    const m = 420 / (420 + FH * s), w = FW / 2 * m; this.edge(o, y, Math.ceil(FW / 2 - w), Math.floor(FW / 2 + w), 1 + R(3 * s))
  }
  // Where a thing of stone ends and the light comes from below
  edge(o, y, x0, x1, h) { for (let j = 0; j < h + 1; j++) { const Y = y + j; if (Y < 0 || Y >= FH) continue; for (let x = Math.max(0, x0); x < Math.min(FW, x1); x++) o[Y * FW + x] = j === h ? 0xff1d1716 : grain(x >> 1, 7) > .22 ? 0xff5c4c58 : 0xff3a2f38 } }
  // The whole picture comes down towards us, over the hinge at its foot
  folds(o, from, a) {
    const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), D = 560, dim = .9 * s; o.fill(0xff050304); for (let t = .5; t < FH; t++) { const v = t * D / (c * D + t * s); if (v >= FH || v < 0) break; const m = D / (D - v * s), y = FH - 1 - Math.floor(t), V = (FH - 1 - Math.floor(v)) * FW; for (let x = 0; x < FW; x++) { const p = from[V + Math.floor(FW / 2 + (x + .5 - FW / 2) / m)]; o[y * FW + x] = DOTS[(y & 3) * 4 + (x & 3)] < dim ? (p >>> 1 & 0x7f7f7f | 0xff000000) >>> 0 : p } }
  }
}
const DOTS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16)

// --- the lower screen
// What only stands there. Shaken, it slides, each thing as easily as it's light, and strikes against what is beside it; when somebody knocks it hops. Nine groups of candles (the last one is on the skull), the throne, the book. [how far to the left, to the right, how it sticks, how high it hops]
const THINGS = [[-16, 40, 1.2, 1], [-42, 14, 1.2, 1], [-3, 6, .7, .8], [-6, 3, .7, .8], [-12, 12, .6, .8], [-12, 12, .6, .8], [-30, 34, .7, 1.1], [-34, 26, .7, 1.1], [-30, 34, .4, .9], [-9, 9, 1.15, .5], [-15, 15, .5, .9]], CHAIR = 9, BOOK = 10
export class Loose {
  constructor() { this.o = THINGS.map(() => ({x: 0, v: 0, y: 0, w: 0})) }
  hops(k) { for (const [i, o] of this.o.entries()) if (o.y > -1) o.w = -1.9 * k * THINGS[i][3] * (.85 + .3 * grain(i, 5)) }
  // a: how hard it's pushed. hit: told when something strikes
  step(a, hit) { for (const [i, o] of this.o.entries()) { const [l, r, stick] = THINGS[i]; o.w += .62; o.y += o.w; if (o.y >= 0) { o.y = 0; o.w = o.w > 2.4 ? o.w * -.3 : 0 } const f = o.y < 0 ? 0 : stick; o.v += a; o.v = Math.abs(o.v) <= f ? 0 : o.v - Math.sign(o.v) * f; o.v *= .97; o.x += o.v; if (o.x < l || o.x > r) { o.x = clamp(o.x, l, r); if (Math.abs(o.v) > 1.6) { hit?.(i, Math.abs(o.v)); o.w = Math.min(o.w, -.24 * Math.abs(o.v)) } o.v *= -.3 } } }
  rests() { for (const o of this.o) o.x = o.v = o.y = o.w = 0 }
  // Lays it all as far away from its place as it has slid
  under(st, draws, more = {}) {
    const {part, sprite, dot, finish} = st, was = ["part", "sprite", "dot", "finish"].map(k => [k, Object.hasOwn(st, k), st[k]]), O = this.o, on = ROOST.filter(r => r.on).map(r => CX + r.x), places = GROUPS(CX, GY); let g = 0, wet = null          // wet: how far the group has slid whose wax is running just now: that comes in dots, right after its picture (drip.js)
    st.part = function (k, make) { const p = part.call(this, k, make); p.key = k; return p }
    st.sprite = function (p, x, y, o) {
      const k = p.key || ""; let i = -1; if (k.startsWith("wax")) i = g = Math.floor(k.split(",")[2] / 7); else if (/^(fl(?!y)|spark)/.test(k)) i = g; else if (k.startsWith("chair")) i = CHAIR; else if (k.startsWith("skull")) i = 8; else if (/^(hang|toes)/.test(k) && on.includes(x)) i = CHAIR; else if (/^(edge|tipped)/.test(k) && more.book) i = BOOK; wet = k.startsWith("wax") ? O[i] : null
      if (more.sprite?.(this, sprite, p, x, y, o)) return; if (i < 0) return sprite.call(this, p, x, y, o); const m = O[i], c = i === BOOK && !more.fell ? O[CHAIR] : null; sprite.call(this, p, x + R(m.x + (c?.x || 0)), y + R(m.y + (c?.y || 0)), i === 8 && m.back && k.startsWith("skull") ? {...o, flip: true} : o)
    }
    st.dot = function (x, y, ...o) { return dot.call(this, x + R(wet?.x || 0), y + R(wet?.y || 0), ...o) }
    st.finish = f => { st.sprite = sprite; wet = null; const g = {...f, lamps: f.lamps.map(l => { let b = -1, d = 12; places.forEach((p, i) => { const e = Math.abs(p.x - l.x) + Math.abs(p.y - 20 - l.y); if (e < d) { d = e; b = i } }); return b < 0 ? l : {...l, x: l.x + O[b].x, y: l.y + O[b].y} })}; more.front?.(st, g); finish.call(st, more.light ? more.light(g) : g) }
    try { draws() } finally { for (const [k, own, v] of was) if (own) st[k] = v; else delete st[k] }
  }
}
// The dark round their feet lies in the stone itself. As long as they're somewhere else it has to go along with them: the stone without it, and which bit of it belongs to whom. How dark it is, candles.js says
class Shade {
  constructor(st) {
    this.st = st; const r = this.r = slab(st), {w, h, data} = r, all = {w, h, ox: (w - W) >> 1, oy: 0, data: data.slice()}, P = GROUPS(CX, GY), pad = all.ox; for (let i = 3; i < all.data.length; i += 4) if (all.data[i]) all.data[i] = 255; shadows(all, CX, GY); P[8] = {...P[8], x: CX - 66, y: GY + 3}
    this.L = []; for (let i = 0; i < w * h; i++) { const k = data[i * 4 + 3] ? 255 - all.data[i * 4 + 3] : 0; if (k <= 0) continue; const x = i % w - pad, y = Math.floor(i / w); let b = 0, d = 1e9; P.forEach((p, j) => { const e = Math.hypot(x - p.x, (y - p.y) * 2.2) - (j < 2 ? 16 : 0); if (e < d) { d = e; b = j } }); data[i * 4 + 3] = Math.min(255, data[i * 4 + 3] + k); this.L.push(i, b, k) }
    this.bare = data; this.now = data.slice(); this.at = ""; this.layer = r.gl ? st.texture(w, h, this.now) : {w, h, data: this.now}
  }
  // Where each of them stands now, in whole points
  lies(O) {
    const dx = O.slice(0, 9).map(o => R(o.x)), is = dx.join(); if (is === this.at) return this.layer; this.at = is; const {L, now, bare, r: {w, h, gl}} = this; now.set(bare)
    for (let j = 0; j < L.length; j += 3) { const i = L[j], x = i % w + dx[L[j + 1]]; if (x < 0 || x >= w) continue; const a = (i - i % w + x) * 4 + 3; if (now[a]) now[a] = Math.max(1, now[a] - L[j + 2]) } if (gl) { const g = this.st.g; g.bindTexture(g.TEXTURE_2D, this.layer); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, now) } return this.layer
  }
  drops() { if (this.r.gl) this.st.g.deleteTexture(this.layer) }
}
const waits = function* (me, n) { while (me.n < n - 1) yield 1 }
// The finger that knocks: how far it's stretched, how high it's off the glass
const K = T.knocks, OUT = [[288, 0], [298, 1], [374, 1], [384, 0]], LIFT = [[288, 0], [297, .9], [302, 1], [K[0], 0, into], [K[0] + 3, 0], [314, .6], [321, .6], [324, .85], [K[1], 0, into], [K[1] + 2, 0], [K[2] - 2, .6, out], [K[2], 0, into], [K[2] + 3, 0], [346, .6], [354, .9], [K[3] - 3, 1.25], [K[3], 0, into], [K[3] + 6, 0], [374, .3], [384, 0]]
// He pulls, slips, takes hold again, and pulls once more: the second time it gives
const PULL = [[T.lift, 0], [T.lift + 6, .75, both], [T.slip - 2, 1, both], [T.slip, .2, into], [T.slip + 4, .2], [T.crack - 4, 1.1, both], [T.crack, 1.2], [T.crack + 3, .5, out], [T.crack + 20, .3]], pulls = n => { const k = at(PULL, n)[0]; return k + (k > .7 && k < 1.2 ? .05 * (n % 2 ? 1 : -1) : 0) }
const COVER = [[T.over, 0], [T.thud, H, into], [T.opens, H], [T.turns, 0, out]], CHINK = [[T.peek, 0], [T.peek + 3, 7, out], [T.peek + 9, 7], [T.peek + 15, 27, both], [T.shuts, 27], [T.dark, 0, into]]
export class Below {
  constructor(cave, {seed}) { this.c = cave; this.seed = seed; this.n = 0; this.loose = new Loose(); this.bats = []; this.own = false; this.fell = false }
  get l() { return this.c.life }
  says(name, v) { this.c.ear?.says?.(name, v) }
  // It's all played through once where nobody sees it, and what that asks for is drawn beforehand
  *makes() {
    if (this.c.stage.layers?.rock) this.shade = new Shade(this.c.stage); yield; const st = this.c.stage, asked = new Set(), none = () => ({w: 1, h: 1, ox: 0, oy: 0, u: 0, v: 0, more: {heart: [0, 0]}}), life = new Life(this.seed, {born: true}), todo = [], quiet = {part: (k, make) => { if (!asked.has(k)) { asked.add(k); if (/^(seam|in)/.test(k)) { const s = make(); make = () => s } if (!/^(staff|stone)/.test(k)) todo.push([k, make]) } return none() }, drawn: (...a) => st.drawn(...a), sprite() {}, push() {}, dot() {}, start() {}, finish() {}, raw: null}; life.s.from = this.l.s.from
    const me = new Below({stage: quiet, life, ear: {}}, {seed: this.seed}); life.run(me.play()); for (let n = 1; n < T.end; n++) { life.step(); me.step(n); me.paint(); while (todo.length) { st.part(...todo.shift()); yield } if (n < T.left || n % 4 === 0) yield }          // each part before he moves on, for it's drawn as he stands just then. What is in the tear is put together out of what else is there, so that has to be drawn at once
  }
  step(n) {
    this.n = n; const l = this.l, i = T.knocks.indexOf(n), t = T.taps.indexOf(n); if (i >= 0) this.knocks([1, .8, .85, 1.8][i], i === 3); if (t >= 0) this.knocks([1.25, .7][t]); if (n === T.lift + 6) this.says("cloth", .25); if (n === T.slip) { this.loose.hops(.75); this.jars = {n, k: 1}; this.says("claws", .5); this.says("thud", .35); l.onFeel?.("tap") } if (n === T.crack) { this.loose.hops(1); this.jars = {n, k: 1.6}; this.says("thud", .5); l.onFeel?.("tap") } if (n > T.lift && n < T.crack && pulls(n) > .8 && n % 3 === 0) this.loose.hops(.3); if (n > T.lift && n < T.crack + 4) for (let j = 0; j < 9; j++) l.s.draught[j] = n >= T.crack + 3 ? 0 : pulls(n) > .7 ? (n % 4 < 2 ? 1 : -1) : 0
    const a = n < T.thud ? jolt(n) : 0; this.loose.step(a, (i, v) => { if (i === 8) this.loose.o[8].back = !this.loose.o[8].back; if (this.rang === n || n >= T.thud) return; this.rang = n; this.says(i === CHAIR ? "thud" : "tap", clamp(v / 9, .2, .8)); if (v > 4.6 && n - (this.felt || 0) > 4) { this.felt = n; l.onFeel?.("tap") } })
    // the flames lean, and those who hang from the roof swing
    if (n > T.takes && n < T.thud) { for (let j = 0; j < 9; j++) l.s.draught[j] = clamp(R(-a * 1.1), -2, 2); for (const [j, b] of l.flock.entries()) { const w = this.bats[j] ||= {p: 0, v: 0}; w.v += a * (.9 + .3 * grain(j, 2)) - .17 * w.p; w.v *= .93; w.p += w.v; b.push = clamp(R(w.p), -5, 5) } }
    if (n === SHAKES[1][0] + 17 && l.s.seat) l.run(this.tumbles()); if (n === T.over - 2) this.says("cloth", .6); if (n === T.thud) { this.says("slam", 1); l.onFeel?.("thud") } if (n === T.dark) { this.says("laid", .6); l.onFeel?.("tap") } if (n === T.peek || n === T.crack) this.says("crack", .5); if (n === T.opens) this.says("cloth", .5)
    if (n === T.thud + 6) { this.puts(); this.drops() }
  }
  drops() { this.shade?.drops(); this.shade = null }
  // Somebody knocks at the glass: whatever isn't rock hops, crumbs come down from the roof, and those who sleep up there don't sleep any more
  knocks(k, hard) {
    const l = this.l, r = l.rand; this.loose.hops(k); this.says("tap", clamp(.6 * k, .3, 1)); if (hard) this.says("thud", .8); l.onFeel?.(hard ? "thud" : "tap"); this.jars = {n: this.n, k}; for (let i = 0; i < 12 * k; i++) l.puff(-112 + 224 * r(), -184 + 14 * r(), {vx: .4 * (r() - .5), vy: .3 * r(), g: .11, slow: .985, floor: -20 + 34 * r(), life: 40 + Math.floor(30 * r()), m: M.rock, lift: 1 + 2 * r(), fade: 0, w: r() < .25 ? 2 : 1})
    for (const b of l.flock) if (r() < .45 * k) l.run(l.noticed(b))
  }
  // The book goes over the edge of the seat
  *tumbles() { const S = this.l.s.seat, x = S.x; S.front = 1; for (const [y, up] of [[-33, 1], [-30, 2], [-22, 3], [-10, 4]]) { Object.assign(S, {x: x + 3, y, up}); yield 1 } this.says("thud", .8); this.l.onFeel?.("tap"); this.fell = true; const r = this.l.rand; for (let i = 0; i < 12; i++) this.l.puff(x + 3 + (r() < .5 ? -1 : 1) * 24, 4, {vx: 2 * (r() - .5), vy: -.5 * r(), life: 12, m: M.bone, lift: -1.4, fade: .2}); Object.assign(S, {up: 0, tip: 60, y: 0}); yield 1; Object.assign(S, {tip: null, y: 4}) }
  // While it's dark everything is put back in its place, and he's in his chair
  puts() {
    const l = this.l, s = l.s; this.loose.rests(); this.loose.o[8].back = false; this.fell = false; this.bats = []; for (const b of l.flock) { b.push = 0; b.nod = 0 } for (let i = 0; i < 9; i++) s.draught[i] = 0; l.bits.length = 0; Object.assign(s, {away: false, seat: null, lone: 0, rent: null, sag: 0, hem: 0, chest: 0, lowL: 0, lowR: 0}); l.held = false
    Object.assign(s.book, {none: false, one: true, edge: false, lies: false, tip: null, lean: 0, wide: 1, turning: 0, x: -9, y: -49, k: 0, hot: 0, glow: 1}); set(s.armL, UNDER.elbow, UNDER.wrist, "under", {half: 0, loose: 0}); set(s.armR, LIE.elbow, LIE.wrist, "lie"); s.armR.tap = -1
    Object.assign(s.mid, {read: 1, down: 1, lid: .4, look: 0, jaw: 0, tip: 0}); Object.assign(s.left, {lid: 0, ear: 0, look: -1, x: 6, y: -2, tip: -14, jaw: 0}); Object.assign(s.right, {lid: 0, ear: 0, look: -1, x: 5, y: 0, tip: 12, jaw: 0}); this.own = true
  }
  *play() {
    const l = this.l, s = l.s, me = this; yield* waits(this, T.goes); yield* A.goes(l, s.from); yield* waits(this, T.opens + 34)
    // It's a small one, and he has it in his hand. A claw on its glass
    const a = s.armR, taps = function* (n) { yield* waits(me, n - 4); set(a, [58, -54], [31, -78], "pinch"); yield 3; set(a, [58, -54], [25, -70], "pinch"); yield 4; set(a, [58, -54], [31, -75], "pinch") }
    for (const [e, w, what, t] of [[[61, -58], [52, -53], "lie", 2], [[60, -56], [47, -58], "swing", 3], [[59, -55], [38, -63], "swing", 3], [[58, -54], [31, -75], "pinch", 3]]) { set(a, e, w, what); yield t }
    yield* taps(T.taps[0]); const {left: x, mid: m, right: y} = s; Object.assign(y, {ear: .8, lid: 1}); x.ear = .8; yield 3; y.lid = 0; yield 4; Object.assign(y, {look: 2, tip: 2, ear: 0}); yield 4; Object.assign(x, {tip: -4, look: 2, ear: 0}); yield 3; m.read = 0; m.down = .67; yield 2; m.down = .33; yield 1; m.down = 0; m.lid = 0; yield 12
    // Is it that? He does it once more, quite softly
    m.down = .67; yield 1; m.down = 1; m.read = 1; yield 2; y.look = -1; y.tip = 10; x.look = -1; x.tip = -12; yield* taps(T.taps[1]); y.ear = x.ear = .8; yield 5; y.ear = x.ear = 0
    for (const [e, w, what, t] of [[[59, -55], [40, -62], "swing", 2], [[60, -56], [47, -58], "swing", 2], [[61, -58], [52, -53], "lie", 2]]) { set(a, e, w, what); yield t } set(a, LIE.elbow, LIE.wrist, "lie"); yield* waits(this, T.end - 1); l.up = false; l.run(E.resumes(l)); yield 2          // he went, and nobody but him says that he sits again
  }
  // His claws, from behind round both edges. Two of each hand hold, one rests and moves now and then, the lowest is turned away
  hands() {
    const n = this.n, list = []; if (n < T.left || n >= T.thud) return list
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) {
      const t = n - (d < 0 ? T.left : T.right) - [0, 3, 5, 9][i]; if (t <= 0) continue; const does = i === 3 ? 2 : (d < 0 ? i % 2 === 0 : i > 0) ? 0 : 1, rest = does ? .9 : 1, drum = does === 1 && n > T.open && n < T.takes && (n + i * 5 + (d > 0 ? 26 : 0)) % 74 < 6 ? .1 : 0, tight = n >= T.takes && n < T.sees || n > T.shut - 8, knock = d > 0 && i === 0
      const o = {i, does, reach: q(clamp(out(t / 5) * rest * 1.1 - .1 * rest * both((t - 5) / 5) - drum, 0, 1.2), 12), out: knock ? q(at(OUT, n)[0], 8) : 0, lift: knock ? q(at(LIFT, n)[0], 10) : 0, pull: q(clamp((n < T.up ? pulls(n - (d > 0 ? 1 : 0) - i % 2) : tight ? .6 : 0) * (does === 0 ? 1 : .7), 0, 1.2), 5)}; if (o.reach > 0) list.push([o, d, FINGERS[i] + (d > 0 ? 6 : 0) + (n >= T.lift && n < T.up ? -R(6 * pulls(n - i % 2)) + (n >= T.slip && n < T.slip + 9 ? [2, 5, 4, 4, 3, 2, 2, 1, 1][n - T.slip] : 0) : 0)])
    } return list
  }
  paint() { const st = this.c.stage, me = this, n = this.n, j = this.jars, was = this.shade && !this.own && this.loose.o.some(o => R(o.x)) ? st.layers.rock : null, t = j ? n - j.n : 9, s = this.l.state; s.shift = t < 4 ? [0, [2, -2, 1, 0][t] * (j.k > 1.5 ? 2 : 1)] : null; if (was) st.layers.rock = this.shade.lies(this.loose.o); try { this.loose.under(st, () => draw(st, s), {book: s.away, fell: this.fell, sprite: this.own ? (st, put, p, x, y, o) => holds(st, put, p, x, y, o, n) : null, front: st => me.front(st), light: f => me.light(this.own ? glows(f) : f)}) } finally { s.shift = null; if (was) st.layers.rock = was } }
  front(st) {
    const n = this.n, p = n < T.up ? pulls(n) : 0
    // the edges give, where he has hold of them
    if (n > T.lift && p > .15 && n < T.up) for (let y = 0; y < H; y += 3) { const b = R(7.5 * p * Math.exp(-(((y - 98) / 66) ** 2)) + .8 * grain(y, 3) * p); if (b < 1) continue; for (const x of [0, W - b]) st.dot(x, y, M.dark, -7, b, 3); st.dot(b, y, M.rim, .6, 1, 3); st.dot(W - b - 1, y, M.rim, .6, 1, 3) }
    for (const [o, d, y] of this.hands()) st.sprite(st.part("own4f" + Object.values(o), () => finger(o)), d < 0 ? 0 : W, y, {flip: d > 0, lift: 1})
    const c = R(at(COVER, n)[0]), k = n >= T.peek && n < T.dark ? R(at(CHINK, n)[0]) : 0; if (k > 0) { st.dot(0, k + 1, M.dark, -7, W, H - k - 1); st.dot(0, k, M.rock, 2.6, W, 1); return } if (c <= 0) return
    // its back, coming down on us: dark, and only where it ends it catches the light from under it
    st.dot(0, 0, M.dark, -7, W, c); if (c < H - 1) { st.dot(0, c - 1, M.rock, 1, W, 1); st.dot(0, c, M.rock, 3.4, W, 1); st.dot(0, c + 1, M.dark, -4, W, 1) }
  }
  light(f) { const n = this.n, c = at(COVER, n)[0] / H; if (n >= T.peek && n < T.dark) return {...f, pale: f.pale * .8}; return c > 0 ? {...f, pale: f.pale * (1 - .7 * c), lamps: f.lamps.map(l => ({...l, k: l.k * (1 - .45 * c)}))} : f }
  // What stays: he goes on with it. When he taps on it, it can be seen in here; when somebody touches anything or wants him, and before he does anything else, it goes under his coat and the book comes up
  leaves() {
    const l = this.l, c = this.c, loose = new Loose(); let n = c.n, was = 0, away = null, off = false; return {
      paint(stage, s) { const b = s.book; if (!away && (s.away || !b.one || b.edge || b.tip != null || b.none)) off = true; if (off) return draw(stage, s); const t = b.turning || 0; if (was > .8 && !t) loose.hops(.8); was = t; for (; n < c.n; n++) loose.step(0); loose.under(stage, () => draw(stage, s), {sprite: (st, put, p, x, y, o) => holds(st, put, p, x, y, o, c.n, away), light: f => glows(f, away)}) },
      *clears() { if (off || away) return; away = {k: 0}; if (!l.s.away) yield* hides(l, away); off = true }, touched() { if (!off && !away) c.act?.(function* () {}) }, drops() { off = true }
    }
  }
}
// It lies in his left hand, where else the book is, and its light is on the three who look into it
function holds(st, put, p, x, y, o, n, away) {
  if (!(p.key || "").startsWith("vee") || away?.book) return false; const d = away?.k || 0; if (d < 1) { const a = {n: Math.floor(n / 9) % 4, on: 1}; put.call(st, st.part("own4t" + Object.values(a), () => tiny(a)), x + 1 - R(16 * d), y + 1 + R(18 * d), o) } return true
}
const glows = (f, away) => { if (away?.book) return f; const k = 1 - (away?.k || 0); return {...f, book: [f.book[0], f.book[1], 0], lamps: [{x: CX - 8, y: GY - 74, z: 20, r: 26, k: 1.5 * k, own: 0}, ...f.lamps].slice(0, 24)} }
// Quick, as if nothing had been: into the coat with it, and the book comes up from below
function* hides(l, away) {
  const {s} = l; while (l.busy.leaf) yield 1; l.hush("mid", "left", "right", "armR"); Object.assign(s.right, {ear: .8, look: 2, lid: 0}); s.left.ear = .8; s.left.lid = 0; yield 2; s.mid.read = 0; s.mid.down = .33; yield 1; s.mid.down = 0; yield 2; for (const k of [.15, .5, .85, 1]) { away.k = k; set(s.armL, UNDER.elbow, [UNDER.wrist[0] + 14 * k, UNDER.wrist[1] + 6 * k], "under"); yield 1 }
  yield 5; Object.assign(s.book, {edge: true, lies: false, lean: 2, glow: 0, y: -30, x: -9}); away.book = true; for (const y of [-30, -33, -37, -40]) { s.book.y = y; set(s.armL, UNDER.elbow, [22, y], "grasp"); yield 1 } s.right.ear = s.left.ear = 0; yield 3; yield* E.unfolds(l); s.right.look = 0; yield 8; yield* E.resumes(l)
}
export default {Above, Below}
