// One hinge between the two screens, and a thousand years. What he does down here has been there up there ever since
import {MAT as M, Sheet, grain, smooth, soft, cloud} from "../paint.js"
import {CX, GY, H, LIE, W, draw} from "../scene.js"
import {set} from "../room-life.js"
import * as E from "../errand.js"
import {rises, grasps} from "../about.js"
import {becomes, snaps} from "../change.js"
import {ring} from "../beast.js"
import {ringAt} from "../naberius.js"
import {walker} from "../walker.js"
import {reads, stone} from "./names.js"
import {DISC, G, INK, UG, UH, UW, UX, bones, grown, inBeam, lay, lifts, lights, old, shines, throne} from "./10-a.js"
import {GREY, SHORT, SITS, sits, walks} from "./10-b.js"
import {back, front} from "./10-t.js"
import {dry, GROWS, looks, pressed, pulled, ramp} from "./10-g.js"
import {bends, hangs, hums, glides} from "./beside.js"
import {brisk, down, quick} from "./ways.js"
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = clamp(k), k * k * (3 - 2 * k)), R = Math.round, dice = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
// One table for both. crumb: the first of it falls on his page, falls: the wall goes, looks: he looks up, cut: his claw is at the pillar, seed: it's in the crack, grown: as wide as it gets, digs: it's out again, shuts: he has seen enough, claps: his book up there falls shut too, dust: nobody has ever died on that chair, comes: a staff, far away, sits: he's there, nods: he, then the other one, back: the years run back
export const T = {crumb: 22, falls: 32, fallen: 78, looks: 52, reach: 82, cut: 97, cuts: 110, seed: 140, grown: 194, digs: 206, gone: 226, shuts: 239, claps: 257, dust: 400, comes: 444, there: 614, sits: 626, sat: 677, sees: 684, nods: 702, too: 736, back: 812, wall: 852, end: 954}
// ---- the scratch: three claws, one pull, downwards along the pillar. The same points down here and up there, counted from the middle and from the ground before the chair. [x, y] of each, from the top to the bottom
export const LINES = [-1.4, 3].map((d, i) => Array.from({length: 36 + [0, 4][i]}, (_, j) => { const y = -92 + [3, 0][i] + j; return [R(86.4 + d + (y + 92) * -.11 + (soft(j * .2, i * 9) - .5) * 1.6), y] }))
const cutAt = n => clamp((n - T.cut) / (T.cuts - T.cut))
// ---- how large the tree is
const treeAt = n => (n < T.seed ? 0 : n < T.digs ? clamp((n - T.seed) / (T.grown - T.seed)) ** 1.15 : 1 - ease((n - T.digs) / (T.gone - T.digs)))
// The years, for the wall: forwards, and at the end back again, quicker
// What one hears from up there: moment, sound, how loud, from which side. A house that's taken down doesn't bang (measured): it swells within ten pictures, stays for fifteen, and trickles on for two seconds. The outer stones go last, so it wanders outwards
const HEARD = [[24, "tap", .35, 0], [32, "crack", .85, 0], [37, "stone", .6, .15], [41, "thud", .55, -.3], [44, "slam", .7, 0], [48, "stone", .8, -.45], [53, "thud", .6, .45], [56, "crack", .6, .5], [60, "stone", .9, -.55], [65, "thud", .7, .6], [69, "stone", .6, .7], [76, "thud", .4, -.75], [82, "tap", .4, -.6], [89, "tap", .25, .5],
  [148, "splinter", .5, 0], [156, "coils", .5, -.3], [166, "crack", .7, 0], [180, "splinter", .7, .1], [186, "coils", .5, .35], [209, "rips", .45, 0], [217, "coils", .45, 0], [819, "stone", .2, .65], [825, "thud", .25, -.6], [831, "stone", .3, -.4], [838, "thud", .3, .35], [844, "stone", .3, .1], [851, "set", .5, 0]]
const years = n => (n < T.back ? n : lerp(T.fallen + 14, 6, clamp((n - T.back) / (T.wall - T.back)) ** .9))
// ---- the old one: from the dark on the right to his chair. First the staff, then one foot, then the other comes up to it, then a breath
const ROUND = 34, STEP = 54 / .82 * SHORT, WALKS = Math.floor((T.there - T.comes) / ROUND)
const paceAt = p => (p < 8 ? 0 : p < 19 ? .5 * ease((p - 8) / 11) : p < 21 ? .5 : p < 31 ? .5 + .5 * ease((p - 21) / 10) : 1)
const onWay = p => { const t = paceAt(p), k = clamp(p / 8), s = p < 8 ? ease(k) : 1; return {t: (t + .5) % 1, gone: t, reach: 52 + STEP * s - STEP * t, lift: p < 8 ? R(5 * Math.sin(Math.PI * k)) : 0, sway: R(3 * Math.sin((p - 11) / ROUND * 2 * Math.PI))} }
// How he sits down: slowly, as far as his knees hold him, then they don't. [how long, how far he's up, more]
const DOWN = [[7, 24], [4, 23], [4, 22], [4, 20], [4, 19], [3, 18], [3, 17], [4, 16], [6, 15], [3, 14], [2, 13], [1, 11], [1, 7], [1, 3]]
const NOD = 13, nodAt = (n, at) => { const u = n - at; return NOD * (u < 0 ? 0 : u < 10 ? ease(u / 10) : u < 17 ? 1 : u < 31 ? 1 - ease((u - 17) / 14) : 0) }          // deep enough to be seen from across a room
const oldAt = n => {
  if (n < T.comes || n > T.wall + 4) return null; const u = n - T.comes, r = Math.floor(u / ROUND)
  if (r < WALKS) { const p = u % ROUND >> 1 << 1, w = onWay(p); return {k: "w" + p, x: UX + 4 + STEP * (WALKS - r - w.gone), y: 200 - R(9 * (r + w.gone) / WALKS)} }
  if (n < T.sits) { const i = Math.min(3, ((n - T.comes - WALKS * ROUND) / 3) | 0); return {k: "t" + i, x: UX + 4 - i, y: UG + (i < 2 ? 1 : 0)} }
  let at = T.sits; for (const [i, [l]] of DOWN.entries()) { if (n < at + l) return {k: "d" + i, x: UX, y: UG}; at += l }
  const v = n - at; if (v < 7) return {k: "s" + [0, 0, 1, 1, 2, 2, 2][v], x: UX, y: UG}; const nod = n < T.sees ? 7 : n < T.nods ? 7 - 5 * ease((n - T.sees) / 9) : 2 + nodAt(n, T.nods), lag = n < T.nods ? 0 : .7 * (nodAt(n - 4, T.nods) - nodAt(n, T.nods)); const b = n - T.nods - 44, sunk = b < 0 ? 0 : b < 3 ? 1 : b < 31 ? 2 : b < 34 ? 1 : 0; return {k: "n" + R(nod) + "," + R(-lag / 2) + "," + sunk, x: UX, y: UG}          // sunk: he breathes out once, the shoulders first, then the heads
}
const DRY = ["1c2018", "3a432e", "5f6a45", "878f5c", "adae78", "d2cd9c"].map(h => (0xff000000 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0)          // what's left of green
// From swing to swing: [x, y] where it turns, counted from the middle and the ground before the chair
const SWINGS = [[-17, -48], [-47, -37], [-25, -24], [-49, -10], [-41, 3]], SWING = 25, OUT = 12, LOW = .68
const sailsAt = u => {
  const wind = u + T.claps + 3 - T.dust - 5, [ex, ey] = SWINGS[4]; if (wind > 0) return {x: UX + ex + 1.1 * wind + .075 * wind * wind, y: UG + ey - 5 * Math.abs(Math.sin(wind * .3)) - .05 * wind, deg: -24 * wind}
  if (u < OUT) return {x: UX - 17, y: UG - 60 + 12 * (u / OUT) ** 1.5, deg: 0, slot: UG - 55}          // it slips out from between the leaves
  const i = Math.floor((u - OUT) / SWING), f = (u - OUT) / SWING - i, a = SWINGS[i], b = SWINGS[i + 1]; if (!b) return {x: UX + ex, y: UG + ey, deg: 0, lies: 1}
  // Along a bowl: down over its edge, flat at the lowest place, up again a little, and there it stands. It always lies in its own way
  const last = i === 3, up = last ? 0 : 4, low = f < LOW, y = low ? (b[1] - a[1] + up) * Math.sin(Math.PI / 2 * f / LOW) : b[1] - a[1] + up * (.5 + .5 * Math.cos(Math.PI * (f - LOW) / (1 - LOW))), tip = low ? 72 * (1 - (f / LOW) ** .9) * (i ? 1 : ease(f / .16)) : last ? 0 : -72 * ((f - LOW) / (1 - LOW)) ** 1.3
  return {x: UX + lerp(a[0], b[0], .5 - .5 * Math.cos(Math.PI * f)), y: UG + a[1] + y, deg: Math.sign(b[0] - a[0]) * tip, lies: last && !low ? 1 : 0}
}
const olds = function* () {
  for (let p = 0; p < ROUND; p += 2) { const w = onWay(p); yield ["w" + p, () => walks({t: w.t, reach: w.reach, lift: w.lift, sway: w.sway})] }
  for (const [i, a] of [.36, .22, .1, 0].entries()) yield ["t" + i, () => walks({still: true, turn: a || .001, reach: 58 + 6 * i, h: {nod: 1}})]
  for (const [i, [, up]] of DOWN.entries()) { const k = (up - 1) / 23, low = up < 14 ? 1 : 0; yield ["d" + i, () => sits({armL: {elbow: [52, -55 + up * .8], wrist: [68, -58 + up], what: "staff"}, armR: up > 22 ? {elbow: [56, -51], wrist: [56, up - 53], what: "hang"} : {elbow: [lerp(61, 55, k), lerp(-66, -51, k)], wrist: [53, up - 46], what: "press", wide: 1}, up, stands: (24 - up) / 12, tails: 1 - k, hunch: 1}, {nod: 2 + 3 * (1 - k) + 2 * low, sway: low ? -2 : 0})] }
  for (const [i, [sag, nod, sway]] of [[4, 9, 3], [2, 8, 1], [1, 7, 0]].entries()) yield ["s" + i, () => sits({...SITS, sag}, {nod, sway})]
  const seen = new Set(); for (let n = T.sat - 4; n < T.wall; n++) { const o = oldAt(n); if (!o || o.k[0] !== "n" || seen.has(o.k)) continue; seen.add(o.k); const [nod, sway, sunk] = o.k.slice(1).split(",").map(Number); yield [o.k, () => sits({...SITS, sag: nod > 11 || sunk ? 1 : 0}, {nod: nod + (sunk > 1 ? 1 : 0), sway, lid: nod > 11 ? 1 : nod > 8 ? .7 : .2})] }
}
// Nobody's wall, for when the true one can't be had
const plain = () => { const o = new Uint32Array(UW * UH); for (let y = 0; y < UH; y++) for (let x = 0; x < UW; x++) o[y * UW + x] = INK[M.rock * 8 + clamp(2.2 + 2.4 * (cloud(x * .06, y * .09) - .5) + (grain(x, y) - .5), 1, 5) | 0]; return o }
const AIR = INK[G.dust * 8 + 5], mix = (c, d, k) => (0xff000000 | R(lerp(c >> 16 & 255, d >> 16 & 255, k)) << 16 | R(lerp(c >> 8 & 255, d >> 8 & 255, k)) << 8 | R(lerp(c & 255, d & 255, k))) >>> 0
const dim = (c, k) => (0xff000000 | R(Math.min(255, (c >> 16 & 255) * k)) << 16 | R(Math.min(255, (c >> 8 & 255) * k)) << 8 | R(Math.min(255, (c & 255) * k))) >>> 0, bright = c => ((c & 255) * 3 + (c >> 8 & 255) * 6 + (c >> 16 & 255)) / 10
export class Above {
  constructor(main, over, {seed}) { this.m = main; this.lid = over; this.r = dice(seed); this.n = 0 }
  *makes() {
    const page = this.m ? yield* reads(this.m.top) : {things: this.fake || []}, w = this.m ? stone(this.m) : null; this.wall = w?.length === UW * UH ? w : plain(); yield
    this.front = Uint32Array.from(this.wall); for (const t of page.things) for (const [x, y, a, b, c] of t.dots) if (x >= 0 && y >= 0 && x < UW && y < UH) this.front[y * UW + x] = (0xff000000 | c << 16 | b << 8 | a) >>> 0
    yield; yield* this.breaks(); yield* shines(); const b = this.b = yield* old(); yield; this.base = yield* lights(b); this.cuts = yield* this.scratched()
    const near = {under: (x, y) => b.depth[y * UW + x] !== 5}; this.near = near; this.parts = {}
    for (const d of [0, 2, 4, 6]) { this.parts["throne" + d] = this.keeps(grown(throne(d), .55, 3), UX, 186); yield; this.parts["bones" + d] = this.keeps(bones(d), UX, UG); yield }
    for (const k of [1, 2, 3]) { this.parts["book" + k] = this.keeps(bones(0, k), UX, UG); yield }
    { const s = yield* back(); this.parts.tb = this.keeps(s, 0, 0); this.parts.tb.born = s.born; yield; const f = yield* front(); this.parts.tf = this.keeps(f, 0, 0); this.parts.tf.born = f.born; yield }
    this.olds = new Map(); for (const [k, make] of olds()) { this.olds.set(k, make().trimmed()); yield }
    this.pix = new Uint32Array(UW * UH); if (!this.lid) return; const c = this.c = document.createElement("canvas"); c.width = UW; c.height = UH; Object.assign(c.style, {position: "absolute", inset: "0", width: "100%", height: "100%", imageRendering: "pixelated", opacity: 0}); this.g = c.getContext("2d", {alpha: false}); this.img = this.g.createImageData(UW, UH); this.pix = new Uint32Array(this.img.data.buffer)
  }
  // Lit once, where it stands
  keeps(p, X, Y, o = {}) { const all = new Uint32Array(UW * UH); lay(all, p, X, Y, {...this.near, ...o}); const x0 = clamp(X - p.ox, 0, UW), y0 = clamp(Y - p.oy, 0, UH), w = Math.min(UW, X - p.ox + p.w) - x0, h = Math.min(UH, Y - p.oy + p.h) - y0, q = new Uint32Array(w * h); for (let y = 0; y < h; y++) q.set(all.subarray((y + y0) * UW + x0, (y + y0) * UW + x0 + w), y * w); return {x: x0, y: y0, w, h, q} }
  // The wall in its stones: every point belongs to one, and each one knows when it goes. Those at the edge stay, and go dark: they're what one looks past
  *breaks() {
    const S = 27, cols = Math.ceil(UW / S) + 1, rows = Math.ceil(UH / S) + 1, r = this.r, seeds = [], ids = this.ids = new Uint8Array(UW * UH), worn = this.worn = new Uint32Array(UW * UH), edge = new Uint8Array(UW * UH); for (let j = -1; j < rows; j++) for (let i = -1; i < cols; i++) seeds.push([(i + .5 + .7 * (r() - .5)) * S, (j + .5 + .7 * (r() - .5)) * S * .86, i, j])
    for (let y = 0; y < UH; y++) { const j0 = Math.floor(y / S / .86); for (let x = 0; x < UW; x++) { const i0 = Math.floor(x / S); let a = 1e9, b = 1e9, id = 0; for (let j = Math.max(-1, j0 - 1); j <= Math.min(rows - 1, j0 + 1); j++) for (let i = Math.max(-1, i0 - 1); i <= Math.min(cols - 1, i0 + 1); i++) { const k = (j + 1) * (cols + 1) + i + 1, s = seeds[k]; if (!s) continue; const d = Math.hypot(x + 2.4 * soft(x * .16, y * .16) - s[0], (y + 2.4 * soft(y * .16, x * .16) - s[1]) * 1.1); if (d < a) { b = a; a = d; id = k } else if (d < b) b = d } const n = y * UW + x; ids[n] = id; edge[n] = b - a < 1.1 ? 1 : b - a < 2.4 ? 2 : 0 } if (y % 24 === 23) yield }
    // what the years do to it: joints as deep as a finger, edges worn round, damp running down.
    for (let y = 0, n = 0; y < UH; y++) { for (let x = 0; x < UW; x++, n++) { const c = this.wall[n], e = edge[n], up = n >= 2 * UW && (edge[n - UW] === 1 || edge[n - 2 * UW] === 1), low = n < UW * (UH - 2) && (edge[n + UW] === 1 || edge[n + 2 * UW] === 1); worn[n] = dim(c, (e === 1 ? .3 : up ? 1.5 : low ? .55 : e === 2 ? 1.05 : .86) - .2 * soft(x * .5, y * .04)) } if (y % 48 === 47) yield }
    // Moss: it fills the joints first, where it's wet. Out of them it grows in cushions, one heaped on the other, thick in the middle of the wet place and thinner and thinner to its edge. Upright joints hold only a little of it
    const wet = (x, y) => clamp((cloud(x * .02 + 3, y * .03 + 9, 3) + .1 * soft(x * .16, y * .16) - .5) * 5.6), heaps = []
    for (let y = 1, n = UW; y < UH - 1; y++) { for (let x = 0; x < UW; x++, n++) { if (edge[n] !== 1) continue; const k = wet(x, y); if (k < .05) continue; if (grain(x, y) < .25 + k) worn[n] = INK[G.leaf * 8 + (grain(y, x) > .7 ? 2 : 1)]; const steep = edge[n - UW] === 1 && edge[n + UW] === 1 && (y < 3 || y > UH - 4 || edge[n - 3 * UW] === 1 && edge[n + 3 * UW] === 1); if (grain(x * 3 + 1, y * 5 + 2) < (steep ? .07 : .2) * (.4 + k)) heaps.push([x, y, (steep ? .5 : 1) * k * (1.7 + 4.6 * grain(y * 3, x) ** 1.6)]) } if (y % 48 === 47) yield }
    for (const [i, [x, y, r]] of heaps.entries()) { if (r < .9) continue; const w = r * 1.35, h = r * .95, Y = y + h * .45, dry = grain(i, 77) > .9; for (let b = -Math.ceil(h); b <= h; b++) for (let a = -Math.ceil(w); a <= w; a++) { const X = x + a, V = R(Y + b), d = (a / w) ** 2 + (b / h) ** 2 + .5 * (grain(X, V) - .5); if (d > 1 || X < 0 || V < 0 || X >= UW || V >= UH) continue; const v = 2.7 - 2.5 * b / h - .7 * a / w + 1.5 * (grain(X + 5, V) - .5) + .22 * r - (d > .7 && b > 0 ? 1.4 : 0); worn[V * UW + X] = INK[G.leaf * 8 + clamp(R(v - (dry ? 1.9 : 0)), 0, 6)] } if (i % 200 === 199) yield }
    this.stones = seeds.map(([x, y], k) => { const d = Math.hypot((x - UX) / 1.25, (y - 78) * (y < 78 ? .75 : 1)), stays = Math.abs(x - UX) > 150 + 10 * r() || y > 203; return {k, x, y, stays, go: T.falls + (stays ? 26 : 30 * clamp(d / 140) ** .8) + 5 * r(), vx: (x - UX) * .004 + .5 * (r() - .5), spin: .02 * (r() - .5) * 2, any: false, x0: 999, x1: -1, y0: 999, y1: -1} })
    for (let y = 0, n = 0; y < UH; y++) for (let x = 0; x < UW; x++, n++) { const s = this.stones[ids[n]]; s.any = true; if (x < s.x0) s.x0 = x; if (x > s.x1) s.x1 = x; if (y < s.y0) s.y0 = y; if (y > s.y1) s.y1 = y } yield
  }
  // The scratch as it has always been there: soft edges, grey, moss at its end. On his pillar, and on the wall, which was built of the same stone. Gives {at, one[], two[]}, in the order it was pulled
  *scratched() {
    const pillar = [], wall = new Map(), put = (x, y, k, m, j) => { const X = UX + x - 2, Y = UG + y, n = Y * UW + X; if (X < 0 || Y < 0 || X >= UW || Y >= UH) return; pillar.push([n, m ? INK[G.leaf * 8 + m] : dim(this.base[n], k), j]); wall.set(n, m ? INK[G.leaf * 8 + clamp(m - 1, 1, 5)] : dim(this.wall[n], k)) }
LINES.forEach((l, i) => l.forEach(([x, y], j) => { const t = j / l.length, end = j < 2 || j > l.length - 5, moss = grain(i, y >> 1) > .6 || j > l.length - 9; put(x - 1, y, .55, 0, t); if (!end) put(x + 2, y, 1.35, 0, t); put(x, y, .22, moss ? 2 + (j % 3 > 0) : 0, t); if (!end) put(x + 1, y, .3, moss && j % 2 ? 4 : 0, t) })); this.on = wall; yield; return pillar
  }
  step(n) { this.n = n; return n >= T.end }
  paint(n) { if (!this.c.parentNode) this.lid.e.append(this.c); this.c.style.opacity = n < 10 ? Math.ceil(n / 2) / 5 : n > T.end - 10 ? Math.ceil((T.end - n) / 2) / 5 : 1; this.picture(n); this.g.putImageData(this.img, 0, 0) }
  puts(p, dx = 0, dy = 0, k = 9) { if (!p) return; const o = this.pix, {q, w, h, born} = p, dep = this.b.depth; for (let b = 0, i = 0; b < h; b++) { const Y = p.y + b + dy; if (Y < 0 || Y >= UH) { i += w; continue } for (let a = 0, n = Y * UW + p.x + dx; a < w; a++, i++, n++) if (q[i] && !(born && born[i] > k) && !((dx || dy) && dep[n] === 5)) o[n] = q[i] } }
  picture(n) {
    const o = this.pix, y = years(n), k = treeAt(n), open = y > T.falls; if (!open) { this.walls(y, n); return o }
    o.set(this.base); const cut = cutAt(n); if (cut > 0) for (const [i, c, t] of this.cuts) if (t < cut) o[i] = c
    if (k > 0) this.puts(this.parts.tb, 0, 0, k); const {up, deg} = lifts(k), d = Math.min(6, R(deg / 2) * 2); this.puts(this.parts["throne" + d], 0, -up); if (n < T.dust) this.puts(this.parts[n < T.claps - 6 ? "bones" + d : "book" + (n < T.claps - 2 ? 1 : n < T.claps ? 2 : 3)], 0, -up); else if (n < T.dust + 74) this.blows(n - T.dust)
    // The old one: first his staff is heard, then six eyes open in the dark, and then the moon finds him
    const w = oldAt(n); if (w) { const p = this.olds.get(w.k); const u = n - T.comes; if (p) lay(o, p, R(w.x), w.y, {...(u < 5 ? {under: (x, y) => this.near.under(x, y) && grain(x, y) < (u + 1) / 6} : this.near), ink: GREY, carve: .9, dim: 6.5 * (1 - ease((u - 26) / 60)), eyes: clamp((u - 10) >> 1, 0, 5)}) } if (k > 0) this.puts(this.parts.tf, 0, 0, k); this.airs(n, y); if (n >= T.claps && n < T.back) { this.claps(n - T.claps); this.sails(n - T.claps - 3) } if (y < T.fallen + 14) this.walls(y, n); return o
  }
  // Bones that have forgotten that they were ever there: the wind takes them, from the side where the moon is
  blows(u) {
    const o = this.pix, {q, x: X, y: Y, w, h} = this.parts.book3, dep = this.b.depth; for (let b = 0, i = 0; b < h; b++) for (let a = 0; a < w; a++, i++) { if (!q[i]) continue; const g = grain(a, b), t = u - 46 * clamp(a / w * .75 + .5 * (soft(a * .12, b * .12) - .25)) - 6 * g; if (t < 0) { o[(Y + b) * UW + X + a] = q[i]; continue } if (t > 17 || g > 1 - t / 20 || (a + b) % 2 && t > 5) continue; const e = R(X + a + t * (1 + 1.3 * g) + .07 * t * t), f = R(Y + b - .5 * t * soft(a * .1, b * .1) + 2.4 * Math.sin(t * .4 + b * .2)); if (e >= 0 && f >= 0 && e < UW && f < UH && dep[f * UW + e] !== 5) o[f * UW + e] = INK[G.dust * 8 + clamp(R(6 - t * .3), 2, 6)] }
  }
  // A thousand years of dust between two covers: it's pressed out at the three open edges, quick and flat, stops in the air, and hangs there
  claps(u) {
    if (u > 64) return; const o = this.pix, dep = this.b.depth, far = 1 - Math.exp(-u / 7), A = 17 + 30 * far, B = 4 + 11 * far, thick = Math.min(1, (u + 1) / 3) * (1 - u / 64) ** 1.3; for (let y = UG - 90; y < UG - 24; y++) for (let x = UX - 66; x < UX + 50; x++) { const a = (x - UX + 9 - .1 * u) / A, b = (y - UG + 53 + 7 * far + .06 * u) / B, d = a * a + b * b; if (d > 1.6) continue; const v = 1.25 * thick * (1 - d / 1.6) * (.3 + 1.2 * soft(x * .11 - u * .03, y * .16 + u * .05)), k = Math.floor(v * 6 + ((x * 5 + y * 11 + (x * y) % 7) % 16) / 16) / 6, n = y * UW + x; if (k > 0 && dep[n] !== 5) o[n] = mix(o[n], AIR, Math.min(.8, k)) }
    for (let i = 0; i < 110; i++) { const a = grain(i, 31), b = grain(i, 32), c = grain(i, 33), life = 20 + 44 * c; if (u > life) continue; const d = i % 3 ? -1 : 1, front = i % 5 === 0, x = R(UX + (front ? 26 * (a * 2 - 1) - 8 : d * ((d < 0 ? 24 : 3) + 9 * grain(i, 34))) + d * (front ? 3 : 5 + 19 * a) * far + .05 * u), y = R(UG - 56 + (front ? 6 : 11) * b - (front ? -7 * a : 4 * (b - .3)) * far - (1.5 + 5 * a) * (1 - Math.exp(-u / 22)) + .0016 * u * u); if (x < 0 || y < 0 || x >= UW || y >= UH || dep[y * UW + x] === 5 || u > life * .6 && (x + y) % 2) continue; o[y * UW + x] = INK[G.dust * 8 + clamp(R(5.4 + 2.6 * inBeam(x, y) - 3 * u / life), 3, 7)] }
  }
  // What he had laid between its pages. It sails down as flat things do: from side to side in bowls, quick through the bottom of each, and where it turns it stands on its edge for a moment and even lifts a little. Later the wind takes it along with the rest
  sails(u) {
    if (u < 0) return; const {x, y, deg, lies, slot = 0} = sailsAt(u), o = this.pix, dep = this.b.depth, X0 = R(x), Y0 = R(y), at = (a, b) => { const X = X0 + a, Y = Y0 + b; return X >= 0 && Y > slot && X < UW && Y < UH && dep[Y * UW + X] !== 5 ? Y * UW + X : -1 }
    if (lies) dry(deg, (a, b) => { const n = at(a, b + 1); if (n >= 0) o[n] = (0xff000000 | o[n] >>> 1 & 0x7f7f7f) >>> 0 })          // where it lies it has a shadow
    dry(deg, (a, b, l) => { const n = at(a, b); if (n >= 0) o[n] = DRY[clamp(R(1.5 + 2.4 * inBeam(X0 + a, Y0 + b) + l), 0, 5)] })
  }
  // Dust in the light: thick when the wall has come down, then only what always hangs there. When the years run back it rises
  airs(n, y) {
    const o = this.pix, t = (n < T.back ? n : 2 * T.back - n * 2.4) / 24, thick = clamp(1 - (n - T.fallen + 8) / 90) * clamp((n - T.falls) / 16) + .8 * clamp((n - T.back) / 10), dep = this.b.depth
    if (thick > .02) for (let Y = 0, i = 0; Y < UH; Y++) for (let x = 0; x < UW; x++, i++) { const b = inBeam(x, Y); if (b < .06) continue; const v = b * thick * (.25 + 1.3 * soft(x * .03 - t * .5, Y * .034 + t * 1.1) * soft(x * .09 + t * .3, Y * .1 + t * .9)), q = Math.floor(v * 7 + ((x * 5 + Y * 11 + (x * Y) % 7) % 16) / 16) / 7; if (q > 0) o[i] = mix(o[i], AIR, Math.min(.72, q * .9)) }
    for (let i = 0; i < 70; i++) { const a = grain(i, 1), b = grain(i, 2), v = 3 + 7 * grain(i, 3), x = R(60 + 260 * a + 9 * Math.sin(t * .4 + i)), Y = R((((b * UH + t * v) % UH) + UH) % UH), q = inBeam(clamp(x, 0, UW - 1), Y); if (q > .25 && dep[Y * UW + x] !== 5) o[Y * UW + x] = INK[G.dust * 8 + clamp(R(3 + 4 * q * (.6 + .4 * Math.sin(t * 2 + i))), 3, 7)] } void y
  }
  walls(y, n) {
    const o = this.pix, {ids, front, worn, stones} = this, late = n >= T.back, scr = late ? this.on : null, age = i => { const g = grain(i % UW, 40 + (i / UW | 0)); return y > 8 + 22 * g ? worn[i] : front[i] }
    for (let i = 0; i < o.length; i++) { const s = stones[ids[i]]; if (y < s.go) o[i] = scr?.has(i) && front[i] === this.wall[i] ? scr.get(i) : age(i); else if (s.stays) { const g = grain(i % UW * 3, (i / UW | 0) * 5), k = (y - s.go) / 20; if (g > k) o[i] = dim(worn[i], 1 - .8 * k) } }
    for (const s of stones) { if (!s.any || s.stays || y < s.go) continue; const t = y - s.go, dy = .24 * t * t, dx = s.vx * t, a = s.spin * t; if (s.y0 + dy > UH) continue; const c = Math.cos(a), q = Math.sin(a), m = 6; for (let Y = Math.max(0, R(s.y0 + dy) - m); Y < Math.min(UH, s.y1 + dy + m); Y++) for (let X = Math.max(0, R(s.x0 + dx) - m); X < Math.min(UW, s.x1 + dx + m); X++) { const u = X - dx - s.x, v = Y - dy - s.y, e = R(s.x + u * c + v * q), f = R(s.y - u * q + v * c); if (e < 0 || f < 0 || e >= UW || f >= UH) continue; const i = f * UW + e; if (ids[i] === s.k) o[Y * UW + X] = worn[i] } }
  }
  // What stays: the scratch in the wall, behind the names, until the big screen is opened anew
  leaves() { this.c?.remove(); const at = this.m?.wallC; if (!at?.parentNode || !this.on) return; document.getElementById("own10")?.remove(); const c = document.createElement("canvas"), g = c.getContext("2d"), d = g.createImageData(c.width = UW, c.height = UH), p = new Uint32Array(d.data.buffer); for (const [i, v] of this.on) p[i] = v; g.putImageData(d, 0, 0); c.id = "own10"; c.style.cssText = at.style.cssText; c.className = at.className; Object.assign(c.style, {position: "absolute", inset: "0", width: "100%", height: "100%", imageRendering: "pixelated", pointerEvents: "none"}); at.after(c) }
  drops() { this.c?.remove() }
}
// ---- down here
// The scratch while it's new: dark in the middle, a pale rough edge. k: how far it has come, old: it has been there for a while
const cutsOf = k => { const s = new Sheet(60, 60, -60, 120); for (const l of LINES) for (let j = 0; j < Math.round(l.length * k); j++) { const [x, y] = l[j], end = j < 2 || j > l.length - 4; s.put(x - 1 + s.ox, y + s.oy, M.dark, 0, 0, -2); s.put(x + s.ox, y + s.oy, M.fossil, .5, -.3, 2.8 + 1.4 * grain(x, y)); if (!end) s.put(x + 1 + s.ox, y + s.oy, M.fossil, .5, -.3, 1 + 1.4 * grain(y, x)); if (!end && grain(j, x) > .4) s.put(x + 2 + s.ox, y + s.oy, M.fossil, .6, 0, .6) } return s }
// The crack in the slab, and what's in it
const crack = () => { const s = new Sheet(30, 14, 15, 7); s.line([[-9, -2], [-4, 0], [-1, -1], [3, 1], [8, 0], [11, 2]], [1, 1, 2, 2, 1, 1], M.dark, {flat: true, lift: -2}); s.line([[-4, 1.4], [-1, .6], [3, 2.4], [8, 1.4]], 1, M.rock, {flat: true, lift: 2.4}); return s }
// When which picture of it stands there: [moment, picture]. And where the points of his claws are, from his wrist
const TIPS = {pinch: [-14, -13], case: [-3, 19], swing: [-20, 5]}
// Its roots: they come through the hinge, that's all one sees of it down here. Each: where it comes in, how long, how thick
const ROOTS = [[-106, 66, 7], [-93, 42, 4], [-80, 58, 5.4], [-62, 32, 3.4], [-34, 40, 3.6], [-6, 24, 3], [28, 34, 3.2], [56, 60, 4.6], [73, 84, 6.4], [90, 48, 4], [107, 74, 7]]
const roots = k => { const s = new Sheet(W, 124, CX, 0); for (const [i, [x, l, w]] of ROOTS.entries()) { const u = clamp((k - .5 - .02 * (i * 3 % 7)) / .4); if (u <= 0) continue; const p = [], n = 8, d = x < 0 ? 1 : -1; for (let j = 0; j <= n * u; j++) p.push([x + d * (7 * Math.sin(j * .9 + i) * j / n + 5 * (j / n) ** 2), l * j / n - 2]); if (p.length < 2) p.push([x, 3]); s.group(() => { s.line(smooth(p, 4, false), p.map((_, j) => Math.max(1, w * (1 - .8 * j / n) * (.5 + .5 * u))), M.stick, {lift: 1.5, tone: (a, b) => (Math.sin(b * .9 + i) > .7 ? -.8 : 0)}); if (u > .5) for (const j of [2, 4, 5]) if (p[j]) { const q = grain(i, j) > .5 ? 1 : -1; s.line([p[j], [p[j][0] + q * 5, p[j][1] + 6], [p[j][0] + q * 6, p[j][1] + 12 * u]], [2, 1.5, 1], M.stick, {lift: 1.2}) } }, M.dark, -1) } return s }
// Where he goes to: aside and a little towards us, round the foot of his chair and what lies beside it, so that nobody can say he's still sitting there
const PAGE = [16, -20], ASIDE = -30, NEARER = 11, SIDE = -ASIDE / 65.85, NEAR = 1.2 * NEARER / 65.85, HIS = /^(figure|sleeved|yoke|arm|side|mid|carried|front|ring|spark|neck|faces)/
export class Below {
  constructor(cave, {seed}) { this.c = cave; this.seed = seed; this.n = 0; this.r = dice(seed + 9); this.dx = 0 }
  get l() { return this.c.life }
  says(name, v, side) { if (!this.dry) this.c.ear?.says?.(name, v, side) }
  *makes() { const st = this.c.stage; st.part("own10crack", crack); for (let k = 0; k < GROWS.length; k++) st.part("own10looks" + k, () => looks(k)); for (const w of ["down", "side"]) st.part("own10pulled" + w, () => pulled(w)); this.gl = !!st.g?.createTexture; { const d = ramp(); this.ramp = this.gl ? st.texture(8, d.length / 32, d) : d } yield; for (let i = 1; i <= 14; i++) { st.part("own10cut" + i, () => cutsOf(i / 14)); yield } for (let i = 1; i <= 24; i++) { st.part("own10roots" + i, () => roots(i / 24)); yield } yield* this.rehearses() }
  // The rest is found by playing it where nobody sees it
  *rehearses() {
    const st = this.c.stage, asked = new Set(), todo = [], none = () => ({w: 1, h: 1, ox: 0, oy: 0, u: 0, v: 0, more: {heart: [0, 0], ahead: [0, 0]}}), quiet = {part: (k, make) => { if (!asked.has(k)) { asked.add(k); if (!/^(staff|stone|fl|spark)/.test(k)) todo.push([k, make]) } return none() }, drawn: (k, make) => st.drawn(k, make), sprite() {}, push() {}, dot() {}, start() {}, finish() {}, layers: {}, raw: null}, Life = this.l.constructor, life = new Life(this.seed, {born: true}); life.s.from = this.l.s.from
    const me = Object.assign(Object.create(Below.prototype), this, {c: {stage: quiet, life, ear: {}}, dry: true, r: dice(this.seed + 99)}); life.run(me.play()); for (let n = 1; n < T.end + 4; n++) { life.step(); me.step(n); me.paint(); while (todo.length) { st.drawn(...todo.shift()); yield } if (n % 6 === 0) yield }
  }
  step(n) { this.n = n }
  crumbs(m, x, wide, big = 0) { const l = this.l, r = l.rand; for (let i = 0; i < m; i++) l.puff(x + wide * (r() - .5) * 2, -188 + 4 * r(), {vx: .3 * (r() - .5), vy: .3 * r(), g: .13, slow: .985, floor: GY - 190 + 2 + 10 * r(), life: 50 + Math.floor(26 * r()), m: r() < .25 ? M.moss : M.rock, lift: 2.2, w: r() < big ? 2 : 1, h: r() < big ? 2 : 1}) }
  *play() {
    const l = this.l, s = l.s, me = this, wait = function* (n) { while (me.n < n - 1) yield 1 }, a = s.armR, L = s.armL, {left: x, mid: m, right: y} = s, go = glides(set, a), both = (o, p = o) => { Object.assign(x, o); Object.assign(y, p) }
    // Something falls on his page. Then more. The one who watches sees it first, then the one who was asleep, and then he himself
    l.run((function* () { for (const [n, what, v, side] of HEARD) { yield* wait(n); if (n === 32) l.onFeel?.("thud"); me.says(what, v, side) } })()); yield* wait(T.crumb); this.crumbs(4, 6, 8); while (l.busy.leaf) yield 1; l.hush("left", "right", "armR"); a.tap = -1; set(a, LIE.elbow, LIE.wrist, "lie"); l.run((function* () { for (const [n, k, w] of [[30, 5, 60], [40, 14, 90], [48, 22, 110], [56, 26, 110], [64, 26, 110], [74, 12, 90]]) { yield* wait(n); me.crumbs(k, 0, w, .3) } })())
    yield 8; y.ear = -.6; y.look = -1; yield 4; y.ear = 0; yield 4; for (const [t, v] of [[10, -2], [16, -3], [22, -3]]) { y.tip = t; y.y = v; yield 3 } yield 2; Object.assign(x, {lid: 0, ear: -.6}); yield 3; x.ear = 0; for (const t of [-4, 6, 14, 20]) { x.tip = t; yield 3 }
    yield* wait(T.looks); l.stop("mid"); l.busy.mid = true; m.lid = 1; yield 2; Object.assign(m, {read: 0, down: .33, lid: .4}); yield 3; for (const [d, v, n] of [[0, 0, 3], [-.33, -1, 3], [-.67, -2, 2]]) { m.down = d; m.y = v; yield n } m.lid = 0
    // A claw to the pillar, without taking his eyes off what's above. And one pull
    // One of his hangs just there. It wakes, leans out of the way as long as the claw is at its pillar, and shakes itself when it's gone
    l.run((function* () { const b = l.flock.find(b => b.mode === "hang" && b.r.kind === "cling"); if (!b || b.awake) return; b.awake = true; yield* wait(T.reach + 5); b.wake = .5; b.push = -2; yield 1; b.wake = 1; b.push = -5; yield 1; b.push = -8; yield 2; b.push = -10; for (const [n, v] of [[T.cut, -11], [T.cut + 4, -9], [T.cut + 7, -6], [T.cut + 9, -3], [T.cuts, 1], [T.cuts + 3, 3], [T.cuts + 6, 0], [T.cuts + 9, -2], [T.cuts + 12, 0]]) { yield* wait(n); b.push = v } for (const v of [2, -2, 2, -1, 0]) { b.shiver = v; yield 2 } yield 20; b.wake = .5; yield 8; b.wake = 0; b.awake = false })())
    yield* wait(T.reach); this.says("cloth", .5, .4); yield* go([[[61, -57], [56, -51], "lie", 2, {wide: 1}], [[61, -62], [62, -62], "lift", 2], [[63, -72], [66, -78], "lift", 2], [[63, -80], [68, -92], "perch", 2], [[62, -86], [69, -106], "perch", 2]]); set(a, [61, -90], [69, -113], "perch"); m.look = 1; y.look = 1; yield* wait(T.cut); this.says("claws", 1, .5)
    for (; this.n < T.cuts;) { const k = cutAt(this.n), Y = -113 + 40 * k; set(a, [lerp(61, 64, k), lerp(-90, -66, k)], [lerp(69, 61, k), Y], "perch"); const r = l.rand; if (this.n & 1) l.puff(84 + 6 * (r() - .5), Y + 22, {vx: .8 * (r() - .5), vy: -.2, g: .14, slow: .97, floor: 8 * r(), life: 24, m: M.fossil, lift: 1.4}); yield 1 }
    m.look = 0; y.look = -1; yield 2; yield* go([[[64, -64], [64, -68], "perch", 3], [[63, -61], [63, -64], "lift", 3], [[62, -59], [60, -60], "lift", 4]])
    // Something out of his coat, between two claws; down beside his chair with it, and into the crack
    yield* go([[[60, -56], [48, -62], "swing", 2], [[59, -55], [41, -64], "swing", 3], [[59, -55], [40, -66], "pinch", 1]]); this.holds = "seed"; yield 2; m.down = -.33; yield* go([[[60, -56], [46, -62], "pinch", 1], [[60, -57], [50, -57], "swing", 1], [[61, -57], [54, -51], "swing", 1], [[62, -57], [59, -47], "case", 1, {loose: 1}]]); const sinks = (k, n) => l.run((function* () { const v = s.lowR || 0; for (let i = 1; i <= n; i++) { s.lowR = lerp(v, k, i / n); yield 1 } })(), "lowR"); sinks(4, 6)
    yield* go([[[64, -56], [64, -38], "case", 1, {loose: 1}], [[65, -56], [68, -32], "case", 1, {loose: 1}], [[66, -54], [70, -25], "case", 1, {loose: 1}], [[66, -52], [70, -18], "case", 1, {loose: 1}]]); set(a, bends([70, -14], 4), [70, -14], "case", {loose: 0}); yield* wait(T.seed); this.holds = null; this.sown = true; this.says("tap", .8, .4); yield 2; for (const [u, v] of [[72, -19], [74, -26], [76, -31]]) { set(a, bends([u, v], 4), [u, v], "case", {loose: 2}); yield 2 }
    // Up there it isn't a seed. He looks, and forgets the hand down there
    Object.assign(m, {down: -.67, look: 0}); both({tip: 22}, {tip: 24}); l.run((function* () { yield* wait(T.seed + 26); l.onFeel?.("thud"); me.crumbs(18, 0, 110, .4); yield* wait(T.seed + 35); l.puff(68, -7, {vx: .7, vy: -.5, g: .12, slow: .97, floor: 7, life: 40, m: M.bone, lift: -1, w: 2, h: 2}); yield* wait(T.seed + 40); me.crumbs(16, 0, 110, .4) })()); yield 26; both({ear: .8}, {ear: .8}); m.ear = 1; yield* wait(T.grown + 3); m.lid = 1; yield 3; m.lid = 0
    // Then perhaps not
    yield* wait(T.digs - 5); this.near = true; m.down = 0; m.ear = 0; both({ear: 0}, {ear: 0}); for (const [u, v, z] of [[74, -26, 2], [72, -20, 2], [70, -17, 1], [69, -16, 0]]) { set(a, bends([u, v], 4), [u, v], "case", {loose: z}); yield 1 } yield* wait(T.digs); this.sown = false; this.holds = "plant"; for (let i = 0; i < 5; i++) l.puff(64 + i, 3, {vx: .5 * (l.rand() - .5), vy: -.9 * l.rand(), g: .12, slow: .97, floor: 5 + 3 * l.rand(), life: 24, m: M.wood, lift: 1.6}); this.says("tap", .7, .4); yield 2; sinks(0, 7); yield* go([[[66, -54], [70, -25], "case", 1, {loose: 0}], [[65, -56], [68, -33], "case", 1, {loose: 0}], [[64, -56], [63, -40], "case", 1, {loose: 0}], [[62, -57], [57, -46], "case", 1, {loose: 0}]]);
    // It goes between the pages, as others do with a flower. He holds it down for a moment, and that was that
    this.says("paper", .5, .1); yield* go([[[61, -57], [53, -51], "swing", 1], [[60, -56], [46, -57], "swing", 1], [[59, -55], [39, -60], "swing", 1], [[58, -54], [33, -61], "pinch", 1], [[57, -54], [26, -60], "pinch", 2], [[55, -53], [21, -59], "pinch", 4]]); this.holds = null; this.laid = true; yield 2; yield* go([[[57, -54], [29, -62], "pinch", 1], [[59, -55], [41, -61], "swing", 2], [[60, -56], [48, -57], "swing", 1], [[61, -57], [55, -49], "lie", 2, {wide: 1}]]); set(a, LIE.elbow, LIE.wrist, "lie")
    both({tip: 10, y: -4}, {tip: 14, y: -1}); m.down = -.33; yield* wait(T.shuts); m.y = 0; m.down = .33; both({tip: -10, look: 0}, {tip: 8, look: 0})
    // So he gets up, and there's nobody on that chair who could turn to bones on it. The staff goes along on his finger
    // Up there it gets quiet. Then a staff, on stone, far away. It isn't his: his is on his finger
    l.run((function* () { yield* wait(T.dust); me.says("whisper", .5); yield* wait(T.dust + 40); hums(me, .25, 1500); for (let r = 0; r < WALKS; r++) { const side = .7 - .15 * r, v = .4 + .13 * r; yield* wait(T.comes + r * ROUND + 8); me.says("set", v, side); yield* wait(T.comes + r * ROUND + 19); me.says("step", v * .45, side); yield* wait(T.comes + r * ROUND + 31); me.says("step", v * .4, side) } yield* wait(T.sits + 4); me.says("cloth", .6); yield* wait(T.sat - 4); me.says("thud", .35); yield* wait(T.sat + 5); me.says("breath", .7); hums(me, .004, 700); yield* wait(T.back + 1); hums(me, 1, 1200) })(), "far")
    yield* brisk(rises(l)); yield* quick(grasps(l), 1.5); yield* quick(becomes(l), at => (at > 77 && at <= 101 ? 1 : at > 104 && at < 146 ? 1.3 : 2.2)); Object.assign(m, {look: 0, down: 0}); Object.assign(x, {jaw: 0, lid: 0, ear: 0, look: 0, tip: -4, x: 5}); for (const [e, w, what, n, roll = 0] of [[[60, -59], [71, -79], "cramp", 2], [[60, -58], [72, -69], "cramp", 2], [[60, -57], [72, -61], "cramp", 2, 76], [[58, -55], [66, -56], "lift", 1], [[56, -52], [61, -40], "hang", 1], [[55, -51], [56, -29], "hang", 1]]) { set(L, e, w, what, {how: 0, out: 0, roll}); yield n }
    yield* this.steps(1); yield 4
    both({ear: -.6, tip: 6, lid: 0}, {ear: -.6, tip: 8}); yield 3; both({ear: 0, tip: 18, y: -3}, {ear: 0, tip: 22, y: -2}); yield 3; for (const [d, v] of [[-.33, -1], [-.67, -2]]) { m.down = d; m.y = v; yield 3 } m.lid = 0; yield* wait(T.sat - 6); both({ear: .8}, {ear: .8}); yield* wait(T.sees + 6); both({ear: 0}, {ear: 0})
    // The other one nods. He too. And then nobody does anything for a long time
    yield* wait(T.too); s.hunch = .25; for (let u = 0; u < 34; u++) { const k = nodAt(T.too + u, T.too) / NOD; m.down = lerp(-.67, 1, k); m.y = R(lerp(-2, 7, k)); m.lid = k > .82 ? 1 : k > .5 ? .5 : 0; const q = nodAt(T.too + u - 2, T.too) / NOD; both({tip: R(lerp(18, -10, q)), y: R(lerp(-3, 2, q)), lid: q > .8 ? .5 : 0}, {tip: R(lerp(22, 0, q)), y: R(lerp(-2, 3, q))}); s.hunch = .25 * k; s.chest = 0; yield 1 } s.hunch = 0
    yield* wait(T.back + 2); this.says("dark", .6); l.onFeel?.("thud"); this.crumbs(10, 0, 100, .3); yield* wait(T.back + 3); m.down = -.33; yield 1; m.lid = 1; yield 2; m.lid = .4; both({tip: -6, y: -2}, {tip: 6, y: -1}); m.down = 0; m.y = 0
    // Back to his chair, backwards, and down. Beside it the ring winds itself off his finger and is his staff
    yield* this.steps(-1); yield* down(l); l.run(snaps(l), "snaps"); yield 3; yield* E.opens(l); yield* wait(T.end - 1); yield* E.resumes(l); yield 2
  }
  // Two steps aside, one of each foot; or the same two back again. way: 1 away from the chair, -1 to it
  // Towards us first and only then to the side: the skull with the candle stands there, and his coat has to be before it, not in it
  *steps(way) {
    const s = this.l.s, L = s.armL, {left: x, mid: m, right: y} = s, at = u => ({x: ASIDE * u, y: NEARER * clamp(u * 1.2)}), stands = u => { this.goes = null; Object.assign(this, {dx: at(u).x, dy: at(u).y}); Object.assign(s, {away: false, stands: 0, up: 24}) }, turned = (turn, u) => { Object.assign(s, {away: true}); this.goes = {t: null, turn, ...at(u)} }
    // Nobody walks off in one moment: the arm comes to the body, the heads go down a little and the weight goes over, and only then the first foot leaves the ground. And the same backwards when he stands still. While he watches, the arm stays half way in: further out his ring would be in the candle
    const arm = k => { set(L, [lerp(56, 48, k), lerp(-52, -50.4, k)], [lerp(56, 47, k), lerp(-29, -33, k)], "hang", {how: 0, out: 0, roll: 0}); for (const h of [x, m, y]) h.y = R(k); x.x = R(lerp(5, 1, k)) }, from = way > 0 ? 0 : 1
    for (const k of [way > 0 ? .5 : .75, 1]) { stands(from); arm(k); yield 1 } for (const t of [.2, .4]) { turned(t, from); yield 1 }
    s.away = true; for (let k = 1; k <= 16; k++) { const u = way > 0 ? k / 16 : 1 - k / 16; this.goes = {t: ((8 + u * 16) % 16) / 16, ...at(u)}; if (k % 8 === 0) this.l.onSound?.("step"); yield way < 0 && k > 14 ? 1 : 2 }
    for (const t of [.4, .2]) { turned(t, 1 - from); yield 1 } for (const k of [1, way > 0 ? .75 : .5]) { stands(1 - from); arm(k); yield 1 } arm(way > 0 ? .5 : 0); stands(1 - from)
  }
  plant(st, sprite, part) { let k = 0; GROWS.forEach((u, i) => { if (this.n >= T.seed + u) k = i }); sprite.call(st, part.call(st, "own10looks" + k, () => looks(k)), CX + 66, GY + 5) }          // near: his hand is behind it
  paint() {
    const st = this.c.stage, s = this.l.state, n = this.n, me = this, {start, sprite, part, finish} = st, had = ["start", "part", "sprite", "finish"].map(j => [j, Object.hasOwn(st, j), st[j]]); let own = false, gone = false
    const cut = R(14 * cutAt(n)), k = R(24 * treeAt(n)), low = s.armR, b = R(s.breath) - R(s.lowR || 0), q = v => R(v * 2) / 2, walk = () => { if (gone || !me.goes) return; gone = own = true; const g = me.goes, o = g.t == null ? {turn: g.turn, breath: g.turn > .3 ? -1 : 0, size: 1, arm: "tome"} : {t: R(g.t * 16) / 16, breath: 1, size: 1, sx: SIDE, sy: NEAR, arm: "tome"}, key = "own10goer" + (o.t ?? "s" + o.turn), p = part.call(st, key, () => walker(o)); sprite.call(st, p, CX + g.x, GY + R(g.y)); const at = p.more?.ahead; if (at) { const e = {deg: 174, lit: R(4 * (s.band?.lit || 0)), crack: s.band?.crack ?? 3}; me.glow = {x: CX + g.x + at[0], y: GY + R(g.y) + at[1], l: e.lit / 4 * e.crack / 3}; sprite.call(st, part.call(st, "own10ring" + JSON.stringify(e), () => ring(e)), me.glow.x, me.glow.y) } own = false }          // the same ring on the same hand, and it burns on
    st.start = function (...o) { gone = false; me.glow = null; his.length = far.length = near.length = 0; last = null; start.apply(this, o); own = true; if (cut) sprite.call(this, part.call(this, "own10cut" + cut, () => cutsOf(cut / 14)), CX, GY); if (n > T.reach) { sprite.call(this, part.call(this, "own10crack", crack), CX + 65, GY + 5); if (me.sown && !me.near) me.plant(this, sprite, part) } if (k) sprite.call(this, part.call(this, "own10roots" + k, () => roots(k / 24)), CX, 0); own = false }
    st.part = function (key, make, ...o) { if (key.startsWith("sleeved") && low?.what === "case" && s.stands == null && !s.away) { const v = {elbow: low.elbow.map(q), wrist: low.wrist.map(q), b}; key = "own9sleeve" + JSON.stringify(v); make = () => hangs(v) } const p = part.call(this, key, make, ...o); p.key = key; return p }
    // While he's beside his chair, he stands before the lights on the wall and behind those on the floor: so these wait until he's there
    const aside = me.dx || me.goes, his = [], far = [], near = []; let last = null
    st.sprite = function (p, x, y, o) { const key = p.key || ""; if (own) return sprite.call(this, p, x, y, o); if (!aside) { sprite.call(this, p, x, y, o); if (me.holds && key.startsWith("arm") && !o?.flip && TIPS[low.what]) { const [a, b] = TIPS[low.what], seed = me.holds === "seed"; own = true; sprite.call(this, part.call(this, seed ? "own10looks0" : "own10pulled" + (low.what === "case" ? "down" : "side"), seed ? () => looks(0) : () => pulled(low.what === "case" ? "down" : "side")), CX + R(low.wrist[0]) + a, GY + R(low.wrist[1]) + b + (seed ? (low.what === "pinch" ? -1 : 1) : 4)); own = false } if (me.near && me.sown && key.startsWith("arm") && !o?.flip) { own = true; me.plant(this, sprite, part); own = false } if (me.laid && key.startsWith("vee")) { const w = R(10 * (+key.split(",")[1] || 0)) / 10; own = true; sprite.call(this, part.call(this, "own10pressed" + w, () => pressed(w)), x + R(PAGE[0] - 9 * (1 - w)), y + PAGE[1]);  own = false } return } if (HIS.test(key)) return void his.push([p, x + me.dx, y + me.dy, o]); if (key.startsWith("wax") && (y > GY || last)) last = y > GY ? near : far; if (last && /^(wax|fl(?!y)|spark)/.test(key)) return void last.push([p, x, y, o]); sprite.call(this, p, x, y, o) }
    st.finish = f => { own = true; for (const q of far) sprite.call(st, ...q); for (const q of his) sprite.call(st, ...q); walk(); for (const q of near) sprite.call(st, ...q); own = false; if (me.glow?.l > 0) f = {...f, lamps: [...f.lamps, {x: me.glow.x, y: me.glow.y, z: 9, r: 8 + 8 * me.glow.l, k: .9 * me.glow.l, own: 1}]}; finish.call(st, me.dx ? {...f, book: [0, 0, 0], lamps: f.lamps.map(l => (l.own && l.r < 20 && Math.abs(l.x - CX) < 70 && l.z < 12 ? {...l, x: l.x + me.dx, y: l.y + me.dy} : l))} : f) }
    const green = !this.dry && this.ramp, was = st.ramp; if (green) st.ramp = green; try { draw(st, s) } finally { st.ramp = was; for (const [j, mine, v] of had) if (mine) st[j] = v; else delete st[j] }
  }
  clears() { if (this.gl && this.ramp) this.c.stage.g.deleteTexture(this.ramp); this.ramp = null; if (this.still) hums(this, 1, 500) }
  leaves() { this.clears(); const at = [["own10cut14", () => cutsOf(1), CX, GY], ["own10crack", crack, CX + 65, GY + 5]]; return {paint: (st, s) => { const {start} = st, mine = Object.hasOwn(st, "start"); st.start = function (...o) { start.apply(this, o); for (const [k, m, x, y] of at) this.sprite(this.part(k, m), x, y) }; try { draw(st, s) } finally { if (mine) st.start = start; else delete st.start } }, drops() {}} }
  drops() { this.clears() }
}
export default {Above, Below}
