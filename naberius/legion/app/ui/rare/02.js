// Someone in the land above looks up too late: an arm in wine red velvet comes out of the hill and takes the moon.
// Down here he needs it to read. Both screens play by one table of times, so the hand that leaves the one is in the other in the same moment.
import {MAT as M, Sheet, grain, smooth, soft} from "../paint.js"
import {FORE, FRONT, HANG as UP, HOLE, LID, NH, NW, Night, WINDOWS, DOORS, bent, hand, hole, lid, long, moon as disc, way} from "./02-a.js"
import {reads, stone} from "./names.js"
import {MATS, palette} from "../light.js"
import {arm} from "../naberius.js"
import {set} from "../room-life.js"
import * as E from "../errand.js"
import {CX, GY, H, LIE, draw} from "../scene.js"
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = clamp(k), k * k * (3 - 2 * k)), out = k => 1 - (1 - clamp(k)) ** 2, into = k => clamp(k) ** 2, dice = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
// The hand holds the moon with its middle here, from the end of the cuff
export const HELD = [8, -22]
// Where the end of his cuff is, in points of the big screen; below 216 it's on the other one. [moment, x, y, the hand, how it goes there]
const P = UP[0] - HELD[0], Q = UP[1] - HELD[1]
export const TIMES = {night: 12, moon: 34, crack: 122, open: 142, pats: [170, 186], miss: 234, takes: 262, off: 272, gone: 322, wakes: [336, 424], walk: 350, again: 688, hung: 742, looks: 778, right: 818, shut: 870, dark: 874, day: 900, end: 946}
export const ARM = [[0, 258, 262, "side"], [118, 258, 262, "side"], [126, 256, 212, "side", out], [140, 256, 209, "side"], [212, 257, 149, "half"], [218, 254, 133, "open", into], [230, 224, 74, "open", out], [234, 226, 72, "shut", ease], [240, 226, 73, "shut"], [245, 226, 74, "open", ease], [257, P, Q + 7, "open", ease], [262, P, Q, "half", ease], [265, P, Q, "shut"], [268, P, Q + 4, "shut", out], [271, P, Q + 1, "shut", ease], [274, P + 1, Q + 9, "shut", into], [298, 257, 176, "shut", ease], [320, 257, 250, "shut"], [332, 256, 300, "shut"],
  [688, 256, 300, "shut"], [702, 256, 236, "shut", into], [720, 256, 170, "shut"], [738, P + 3, Q + 9, "shut", ease], [742, P + 3, Q + 6, "half", ease], [747, P + 1, Q + 13, "open", ease], [770, 256, 134, "side", ease], [778, 256, 130, "side", ease], [792, 256, 131, "side"], [806, 250, 95, "side", ease], [812, 251, 91, "side", ease], [818, 255, 88, "side", ease], [826, 256, 91, "side"], [832, 252, 97, "side", ease], [860, 258, 214, "side", ease], [868, 258, 222, "side"], [874, 258, 262, "side", into], [2000, 258, 262, "side"]]
// Between the two it bends over the edge of the hole and feels about in the grass for where it is. [moment, elbow x, y, where the forearm points, how far the hand is turned up, the weight on it, the walk of the fingers, how far they're spread, how]
const BENT = [[140, -5, 72, 0, 90, 0, 0, 0], [150, -4, 17, 2, 88, 0, 0, 0, ease], [156, -3, -6, 18, 84, 0, 0, 0, into], [161, -2, -28, 60, 64, 0, 0, 0], [165, -2, -45, 100, 44, 0, 0, 0], [168, -3, -50, 116, 30, 0, 0, 0, out], [170, -3, -47, 124, 8, 0, 0, 0, into], [171, -3, -42, 131, -6, 1, 0, 0], [174, -3, -42, 131, -6, 1, 0, 0], [181, -6, -42, 131, -6, .5, 1.1, 0, ease], [184, -7, -47, 118, 24, 0, 1.1, 0, out], [186, -9, -44, 127, 4, 0, 1.1, 0, into], [187, -9, -42, 131, -6, 1, 1.1, 0], [189, -9, -42, 131, -6, 1, 1.1, 0], [198, -4, -42, 131, -6, .5, 2.4, 0, ease], [202, -4, -43, 106, 42, 0, 2.4, 0, ease], [206, -3, -28, 60, 68, 0, 2.4, 0], [209, -3, -8, 22, 84, 0, 2.4, 0], [212, -4, 12, 4, 88, 0, 2.4, 1, out]]
const step_ = (v, k) => Math.round(v / k) * k
export const bentAt = n => { if (n < BENT[0][0] || n >= BENT.at(-1)[0]) return null; let i = 0; while (n >= BENT[i + 1][0]) i++; const a = BENT[i], b = BENT[i + 1], k = (b[8] || (v => v))((n - a[0]) / (b[0] - a[0])), v = j => lerp(a[j], b[j], k), down = v(4) < 1; return {e: [Math.round(v(1)), Math.round(v(2))], a: step_(v(3), 2), h: step_(v(4), 2), flat: step_(v(5), .25), feels: down ? step_(v(6) % 1, .125) : null, grass: down ? 1 : 0, open: step_(v(7), .25)} }
export const armAt = n => { const g = bentAt(n); if (g) return {x: 258, y: HOLE[1] + g.e[1] - FORE, what: "side", bent: g}; let i = 0; while (i < ARM.length - 2 && n >= ARM[i + 1][0]) i++; const a = ARM[i], b = ARM[i + 1], k = (b[4] || (v => v))((n - a[0]) / (b[0] - a[0])); return {x: lerp(a[1], b[1], k), y: lerp(a[2], b[2], k), what: k < .5 ? a[3] : b[3]} }
// The moon: in its place, in his hand, or hanging there crooked and too low, and swinging until it's still
const LOW = 6
const T = TIMES, R0 = T.right - 6, set_ = n => 1 - (n < R0 ? 0 : ease((n - R0) / 8))
const crooked = n => (n < T.hung ? 30 : n < R0 ? 34 + 20 * Math.exp(-(n - T.hung) / 14) * Math.sin((n - T.hung) * .42) : n < R0 + 6 ? lerp(34, -16, ease((n - R0) / 6)) : n < R0 + 30 ? -16 * Math.cos((n - R0 - 6) * .5) * Math.exp((R0 + 6 - n) / 7) : 0)
export const moonAt = n => { if (n < 266) return {x: UP[0], y: UP[1], turn: 0}; if (n < T.hung) { const a = armAt(n); return {x: a.x + HELD[0], y: a.y + HELD[1], turn: n < 400 ? -10 * ease((n - 274) / 20) : 30, held: true} } const t = crooked(n), nail = n < R0 ? 0 : 12 * ease((n - R0) / 6) * Math.sin(t * Math.PI / 180); return {x: UP[0] + 3 * set_(n) - .06 * (t - 34) * (n < R0 ? 1 : 0) - nail, y: UP[1] + LOW * set_(n), turn: t} }          // pushed, it swings about the nail it hangs on
const bump = n => { for (const p of [...T.pats, T.shut + 2]) if (n >= p && n < p + 5) return [1, 2, 1, 1, 0][n - p]; return 0 }
export class Above {
  constructor(main, over, {seed}) { this.m = main; this.lid = over; this.r = dice(seed); this.N = new Night() }
  *makes() {
    yield* this.N.makes(); for (const k of ["open", "half", "shut", "down", "side"]) { this.N.part(k, () => hand(k)); yield } this.N.part("long", long); this.N.part("hole", hole); yield; for (let n = BENT[0][0]; n < BENT.at(-1)[0]; n++) { this.bends(bentAt(n)); yield } for (let d = 0; d <= 72; d += 6) { this.N.part("lid" + d, () => lid({deg: d})); yield } for (const b of [-12, -6, 6, 12]) { this.N.part("tree" + b, () => lid({bent: b})); yield }
    const r = this.r, page = this.m ? yield* reads(this.m.top) : {w: NW, h: NH, things: []}; this.wall = this.m ? stone(this.m) : null; this.names = this.stars(page.things); yield
    const c = this.c = document.createElement("canvas"); c.width = NW; c.height = NH; Object.assign(c.style, {position: "absolute", inset: "0", width: "100%", height: "100%", imageRendering: "pixelated", opacity: 0}); this.g = c.getContext("2d", {alpha: false}); this.img = this.g.createImageData(NW, NH); this.pix = new Uint32Array(this.img.data.buffer); void r
  }
  bends(g) { return this.N.part("bent" + JSON.stringify(g), () => bent(g)) }
  // Each letter becomes a star, as many as the sky holds, the others go out. What isn't a letter goes out as well
  stars(things) {
    const r = this.r, letters = things.filter(t => t.kind === "letter"), most = 150, step = Math.max(1, letters.length / most), kept = new Set(); for (let i = 0; i < letters.length; i += step) kept.add(letters[Math.floor(i)])
    const list = things.map(t => { let cx = 0, cy = 0; for (const [x, y] of t.dots) { cx += x; cy += y } cx /= t.dots.length; cy /= t.dots.length; const far = t.dots.map(([x, y]) => Math.hypot(x - cx, y - cy)), big = Math.max(...far, 1); return {dots: t.dots.map(([x, y, a, b, c], i) => [x, y, (0xff000000 | c << 16 | b << 8 | a) >>> 0, far[i] / big]), cx, cy, late: r(), star: kept.has(t) ? [clamp(cx + 26 * r() - 13, 1, NW - 2), 4 + 126 * (cy / NH) + 18 * r() - 6, .7 + 3.6 * r() * r(), 6.3 * r()] : null} })
    for (let i = [...kept].length; i < 90; i++) list.push({dots: [], cx: 0, cy: 0, late: r(), star: [NW * r(), 4 + 136 * r() ** 1.2, .6 + 3 * r() * r(), 6.3 * r()]}); return list
  }
  step(n) { this.n = n; return n >= T.end }
  drops() { this.c?.remove() }
  leaves() { this.c?.remove() }
  paint(n) {
    if (!this.c.parentNode) this.lid.e.append(this.c); this.c.style.opacity = n < 10 ? Math.ceil(n / 2) / 5 : n > T.end - 10 ? Math.ceil((T.end - n) / 2) / 5 : 1; this.pix.set(this.picture(n)); this.g.putImageData(this.img, 0, 0)
  }
  picture(n) {
    const N = this.N, a = armAt(n), m = moonAt(n), back = ease((n - T.day) / 34), k = ease((n - T.moon) / 46) * (1 - back), under = m.held && m.y > 150, sunk = m.held ? ease((m.y - 160) / 52) : 0, deep = n < 500 ? ease((n - 298) / 30) : 1 - ease((n - 704) / 20), turn = clamp((n - T.crack) / 6) * 5 + (n > T.open ? 61 * out((n - T.open) / 12) : 0), deg = n < T.shut - 6 ? turn : lerp(66, 0, into((n - T.shut + 6) / 8)), jump = bump(n)
    // the windows: three are lit from the first, each blow of his hand wakes one more, and then they all want to know who has put out the moon
    const wins = [], order = this.order ||= WINDOWS.map((_, i) => i).sort((p, q) => grain(p, 9) - grain(q, 9)); if (n > 50 && back < .5) order.forEach((w, i) => { const on = i < 3 ? 50 : i < 5 ? T.pats[i - 3] + 6 : lerp(T.wakes[0], T.wakes[1], (i - 5) / (order.length - 6)), off = T.dark - 8 + i * 1.6; if (n >= on && n < off) wins.push(w) })
    const pieces = [], open = n >= T.crack && n < T.shut + 2; if (open) pieces.push([N.part("hole", hole), ...HOLE], {well: true})
    const men = this.men(n, jump), arm = open && a.y < 236; for (const p of men) if (p[1] < HOLE[1] - 1 || p[0] < HOLE[0] - 40) pieces.push({man: p})
    const d = Math.round(clamp(deg, 0, 72) / 6) * 6; if (n > 40) pieces.push([N.part(!d && jump ? "tree" + (n % 2 ? 6 : -6) : "lid" + d, () => lid({deg: d})), LID[0], LID[1] - jump])
    if (arm && a.bent) pieces.push([this.bends(a.bent), ...HOLE, {under: x => (x < HOLE[0] - 29 ? NH : FRONT(x))}])
    else if (arm) {
      const [be, fr] = N.part(a.what, () => hand(a.what)), mx = clamp((216 - a.y) / 150), bend = y => (HOLE[0] - 4 - a.x) * ease((y - a.y) / Math.max(24, 205 - a.y)) + 3 * mx * Math.sin((y - a.y) / 34), o = {under: FRONT}, f = a.what === "down"
      pieces.push([N.part("long", long), a.x, a.y + 8, {...o, bend}], [be, a.x, a.y, {...o, flip: f}]); if (m.held) pieces.push({moon: true}); if (fr) pieces.push([fr, a.x, a.y, {...o, flip: f}])
    }
    for (const p of men) if (!(p[1] < HOLE[1] - 1 || p[0] < HOLE[0] - 40)) pieces.push({man: p})
    const stars = [], t = n / 24, moving = []; for (const s of this.names) { const go = ease((n - T.night - 26 * s.late) / 44) * (1 - ease((n - T.day - 14 * s.late) / 24)); if (s.star && go >= .999) stars.push([s.star[0], s.star[1], s.star[2] + .45 * Math.sin(t * 1.7 + s.star[3])]); else if (go < .999) moving.push([s, go]) }
    const o = N.paint({moon: {...m, k: k * (1 - sunk), full: k, held: m.held, under: open}, hole: deep * (open ? 1 : 0), windows: wins, pieces, stars})
    this.stones(o, 1 - ease((n - T.night) / 30) + ease((n - T.end + 34) / 24)); for (const [s, go] of moving) this.letter(o, s, go); return o
  }
  // Everybody in the village with a lantern: out of the door, along the way to the hole, round its edge, and there they stand and look. When his hand comes up again they step back, and once it's quiet they put out their lanterns
  men(n, jump) {
    if (n < T.walk || n > T.day) return []; const all = this.folk ||= Array.from({length: 20}, (_, i) => { const g = Math.PI * (1.06 + (i % 2 ? 1 : -1) * (.05 + .9 * (i >> 1) / 9.4)), at = [HOLE[0] + 34 * Math.cos(g), HOLE[1] + 1.5 + 9 * Math.sin(g)], door = DOORS[(i * 3) % DOORS.length]; return {at, door, begin: T.walk + 3.4 * i + 6 * grain(i, 2), tall: grain(i, 8) > .45, out: T.dark + 20 * grain(i, 4)} }).map(p => { const way_ = [p.door, [p.door[0] + 3, p.door[1] + 2]]; for (let k = 0; k <= 12; k++) { const q = way(.16 + .84 * k / 12); if (q[0] > p.door[0] + 6) way_.push(q) } const [x, y] = p.at, low = y > HOLE[1] + 1; for (const k of [.3, .6, .85]) { const g = Math.atan2((y - HOLE[1] - 1.5) / 9, (x - HOLE[0]) / 34), to = Math.PI + (low ? -(Math.PI - g) : g < 0 ? Math.PI + g : 0) * k; if (Math.abs(x - HOLE[0] + 34) > 6) way_.push([HOLE[0] + 37 * Math.cos(to), HOLE[1] + 1.5 + 10.5 * Math.sin(to)]) } way_.push(p.at); let l = 0; const len = [0]; for (let i = 1; i < way_.length; i++) len.push(l += Math.hypot(way_[i][0] - way_[i - 1][0], way_[i][1] - way_[i - 1][1])); return {...p, way: way_, len, l} })
    const list = []; for (const p of all) { const go = (n - p.begin) * 1.24; if (go < 0) continue; const back = ease((n - T.again + 2) / 10) * (1 - .4 * ease((n - T.hung - 24) / 30)); if (go < p.l) { let i = 1; while (p.len[i] < go) i++; const k = (go - p.len[i - 1]) / (p.len[i] - p.len[i - 1] || 1), a = p.way[i - 1], b = p.way[i]; list.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k), {d: b[0] < a[0] ? -1 : 1, step: Math.floor(go / 2.2) % 2, tall: p.tall}]) } else { const [x, y] = p.at, dx = x - HOLE[0], low = y > HOLE[1] + 2; list.push([x + Math.sign(dx) * 7 * back, y + (low ? 4 : -2) * back, {d: dx > 0 ? -1 : 1, look: go > p.l + 8 && back < .1 ? 1 : 0, lamp: n < p.out ? 1 : 0, black: low && this.lit(n) ? 1 : 0, tall: p.tall, up: jump ? 1 : 0}]) } if (n > p.out + 8) list.pop() }
    return list.sort((a, b) => a[1] - b[1])
  }
  lit(n) { return n > T.gone && n < 718 }
  // The wall as it was, block by block, in the first and the last moments. k: how much of it is there
  stones(o, k) { if (k <= 0 || !this.wall) return; const w = this.wall; for (let y = 0, i = 0; y < NH; y++) for (let x = 0; x < NW; x++, i++) if (((x * 7 + y * 13 + (x * y) % 5) % 16 + .5) / 16 < k) o[i] = w[i] }
  // go: 0 it's a letter, 1 it's a star
  letter(o, s, go) { for (const [x, y, c, far] of s.dots) { if (far > 1.02 - 1.25 * go && far > 0 || !s.star && go > .8 - .6 * far) continue; const X = Math.round(s.star ? lerp(x, s.star[0] + (x - s.cx) * (1 - go), go) : x), Y = Math.round(s.star ? lerp(y, s.star[1] + (y - s.cy) * (1 - go), go) : y); if (X >= 0 && Y >= 0 && X < NW && Y < NH) o[Y * NW + X] = c } }
}
// --- the lower screen
const q2 = v => Math.round(v / 2) * 2
// His other arm, from the chair up through the roof, and with what he brings down. [moment, elbow, wrist, the hand, how]
const LAID = T.shut + 25
const LOWER = [[60, LIE.elbow, LIE.wrist, "lie"], [65, [62, -58], [54, -56], "lie", ease], [73, [66, -61], [60, -82], "side", ease], [86, [70, -68], [67, -112], "side", ease], [98, [70, -70], [66, -118], "side"], [118, [70, -78], [66, -144], "side", ease]]
const HOLDS = [[332, [70, -61], [64, -106], "shut"], [349, [67, -54], [60, -81], "shut", ease], [624, [67, -54], [60, -81], "shut"], [636, [61, -54], [29, -61], "shut", ease], [652, [61, -54], [28, -60], "shut"], [656, [60, -54], [25, -55], "shut", ease], [659, [59, -51], [29, -46], "shut", ease], [662, [60, -54], [25, -56], "shut", ease], [665, [59, -51], [29, -45], "shut", ease], [668, [60, -54], [25, -56], "shut", ease], [671, [59, -51], [28, -47], "shut", ease], [680, [67, -54], [58, -86], "shut", ease], [684, [67, -54], [58, -86], "shut"], [688, [70, -61], [64, -106], "shut", ease]]
const LAYS = [[T.shut + 4, [70, -78], [66, -144], "side"], [T.shut + 14, [70, -64], [62, -94], "side", ease], [T.shut + 21, [63, -58], [54, -56], "lie", ease], [LAID, LIE.elbow, LIE.wrist, "lie", ease]]
const inTable = (L, n) => { let i = 0; while (i < L.length - 2 && n >= L[i + 1][0]) i++; const a = L[i], b = L[i + 1], k = (b[4] || (v => v))((n - a[0]) / (b[0] - a[0])), m = (p, q) => p.map((v, j) => lerp(v, q[j], k)); return {elbow: m(a[1], b[1]), wrist: m(a[2], b[2]), what: k < .5 ? a[3] : b[3]} }
export const lowAt = n => { if (n < 60 || n >= LAID) return null; if (n < 118) return inTable(LOWER, n); if (n >= 332 && n < 688) return inTable(HOLDS, n); if (n >= T.shut + 4) return inTable(LAYS, n); const a = armAt(n), y = a.y - 406; return {elbow: [70, lerp(-60, -96, clamp((-100 - y) / 90))], wrist: [a.x - 192, y], what: a.what} }
const S0 = [38, -73], folds = (s, p, q, list, wide) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; for (const [k, b] of list) { const c = [p[0] + d[0] * l * k, p[1] + d[1] * l * k]; s.line([[c[0] - d[1] * wide, c[1] + d[0] * wide], [c[0] + d[0] * 2, c[1] + d[1] * 2], [c[0] + d[1] * wide * .3, c[1] - d[0] * wide * .3]], [1.6, 2, 1], M.coat, {lift: b}) } }
const upperArm = ([x, y]) => { const s = new Sheet(90, 90, 0, 120); s.group(() => { s.line([S0, [lerp(S0[0], x, .4), lerp(S0[1], y, .4)], [x, y]], [22, 21, 17.6], M.coat); folds(s, S0, [x, y], [[.34, -1.8], [.42, 1.2], [.66, -1.8], [.74, 1.2]], 8) }); return s }
const foreArm = (e, w) => {
  const s = new Sheet(170, 220, 40, 205), n = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, d = [(w[0] - e[0]) / n, (w[1] - e[1]) / n], c = [w[0] - d[0] * 4, w[1] - d[1] * 4], v = [S0[0] - e[0], S0[1] - e[1]], m = Math.hypot(...v), u = [v[0] / m, v[1] / m], h = [d[0] + u[0], d[1] + u[1]], q = Math.hypot(...h) || 1, bent = m > 1 && q > .5
  s.group(() => {
    s.line([e, [lerp(e[0], c[0], .5), lerp(e[1], c[1], .5)], c], [17.6, 15.6, 13], M.coat, {lift: .3})
    folds(s, e, c, n > 60 ? [[.34, -1.5], [.4, 1.3], [.6, -1.4], [.65, 1.3]] : [[.46, -1.4], [.54, 1.4]], 6)
    if (bent) {                                            // from the crook of his arm the folds run out to the point of the elbow
      const k = [h[0] / q, h[1] / q], p = [-k[1], k[0]], at = (a, b) => [e[0] + k[0] * a + p[0] * b, e[1] + k[1] * a + p[1] * b], crook = at(7.4, 0)
      s.poly([at(3, -9), at(-5, -8.4), at(-10.4, -1.4), at(-9.4, 2.6), at(-4, 8.6), at(4, 9)], M.coat, {puff: 7, lift: -.2}); for (const [i, b] of [-7.4, -3, 1.4, 6].entries()) { s.line([crook, at(0, b * .5), at(-6 + Math.abs(b) * .5, b)], [2.2, 1.8, 1], M.coat, {lift: -2.2}); s.line([at(5, b * .3 + 1.4), at(-2, b * .7 + 1.8), at(-6 + Math.abs(b) * .5, b + 2)], [1, 1.4, 1], M.coat, {lift: i % 2 ? 1 : 1.5}) }
    }
  }); return s
}
const WHAT = {side: {what: "edge"}, shut: {what: "grip"}, half: {what: "take", half: .5}, open: {what: "take", half: 0}, down: {what: "perch"}, lie: {what: "hang"}}
// The moon in his hand: a picture of its own, for nothing down here is made of what it's made of
const MOONS = ["6d6780", "938ba0", "bdb5bf", "ded7d6", "f6f0e2", "fffdf4"].map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)))
// fog: 0 to 1, how much of it he has breathed on, from the side his mouth is on
const ball = (turn, fog = 0) => { const p = disc(turn), s = new Sheet(p.n, p.n, p.m, p.m); for (let i = 0; i < p.o.length; i++) if (p.o[i] !== 255) { const x = i % p.n - p.m, y = Math.floor(i / p.n) - p.m, dim = fog && (x + y * .3) / 26 + .5 + .3 * (soft(x * .4 + 9, y * .4) - .5) < fog * 1.2, c = MOONS[Math.max(0, p.o[i] - (dim ? 3 : 0))]; s.data.set([255, ...c], i * 4) } return s }
const FIRST = [.4, .8, 1.2, 1.7, 2.1, 2.5, 2.9, 3.2, 3.5, 3.8, 4, 4, 4.5, 5, 5.4, 5.8, 6, 6.5], THEN = [.4, .8, 1.2, 1.6, 2, 2.2, 2.4, 2.6, 2.8, 3, 3.2, 3.4, 3.6, 3.8, 4, 4, 4, 4.4, 4.8, 5.2, 5.6, 6, 6, 6.5]
// A tongue from the side, broad and flat, with a furrow, thin where it ends. It begins in his mouth and has an edge only where it's outside. wet: how much of it, from its tip on, has the moon on it. lip: from where to where his upper lip lies over it
const TONGUE = [4, 5.4, 6.2, 6.6, 6.2, 4.6]
const ribbon = (p, wet, lip) => {
  const s = new Sheet(110, 100, 0, 150), c = smooth(p, 6, false), n = c.length - 1, w = i => { const k = i / n * (p.length - 1), a = Math.floor(k); return lerp(TONGUE[a], TONGUE[Math.min(p.length - 1, a + 1)], k - a) / 2 }, nor = i => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }
  const edge = (i, d) => { const [a, b] = nor(i), v = w(i) * d; return [c[i][0] + a * v, c[i][1] + b * v] }, out = i => i / n > .3, body = from => { const l = [], r = []; for (let i = from; i <= n; i++) { l.push(edge(i, 1)); r.unshift(edge(i, -1)) } const t = nor(n), f = [t[1], -t[0]], e = c[n]; return [...l, [e[0] + f[0] * 1.4 + t[0] * w(n) * .55, e[1] + f[1] * 1.4 + t[1] * w(n) * .55], [e[0] + f[0] * 1.4 - t[0] * w(n) * .55, e[1] + f[1] * 1.4 - t[1] * w(n) * .55], ...r] }
  const first = Math.ceil(n * .34); s.group(() => s.poly(body(first), M.tongue, {flat: true, lift: 1}), M.dark, 0); s.poly(body(0), M.tongue, {flat: true, lift: 1}); s.line(c.slice(Math.floor(n * .2), Math.floor(n * .9)), 1, M.tongue, {lift: -5}); s.line(c.slice(first, n).map((_, i) => { const [a, b] = nor(first + i), v = w(first + i) - .7; return [c[first + i][0] + a * v, c[first + i][1] + b * v] }), 1, M.tongue, {lift: -3.4})          // the side away from us
  const far = (x, y) => { let m = 1e9, at = 0; c.forEach(([a, b], i) => { const d = Math.hypot(a - x, b - y); if (d < m) { m = d; at = i } }); return at / n }
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, X = x + .5 - s.ox, Y = y + .5 - s.oy; if (!s.data[i + 3]) continue; if (X < lip[0][0] && Y < lerp(lip[1][1], lip[0][1], (X - lip[1][0]) / (lip[0][0] - lip[1][0]))) { s.data.fill(0, i, i + 4); continue } if (s.data[i] === M.tongue && wet && far(X, Y) > 1.02 - wet) shines(s.data, i) }
  return s
}
// He looks up, to the right, and only with his eyes: they open as far as they go, and the light in them goes where he looks
const upwards = s => { const d = s.data, W = s.w * 4, own = []; for (let i = 0; i < d.length; i += 4) if (d[i] === M.eye) { d[i + 3] = 144; own.push(i) } const is = new Set(own); for (const i of own) if (!is.has(i - W)) { d.copyWithin(i - W, i, i + 4); is.add(i - W) } for (const side of [0, 1]) { const mine = [...is].filter(i => (i / 4 % s.w >= s.ox) === !!side); let best = null; for (const i of mine) if (is.has(i + 4) && is.has(i + W) && is.has(i + W + 4)) { const v = i / 4 % s.w * (side ? .9 : 1.7) - Math.floor(i / W); if (!best || v > best[1]) best = [i, v] } if (best) for (const k of [0, 4, W, W + 4]) d[best[0] + k + 3] = 184 } return s }
// The moon has come off on it
const shines = (d, i) => (d[i + 3] < 128 ? d.set([255, 150, 140, 172], i) : d.set([M.echo, 128, 128, 160], i))
// Its lower end is round: a white thing with corners would be a label
const shining = s => {
  const T = [], at = (x, y) => (y * s.w + x) * 4; for (let y = s.h - 1; y >= 0 && T.length < 2; y--) { const r = []; for (let x = 0; x < s.w; x++) if (s.data[at(x, y)] === M.tongue && s.data[at(x, y) + 3]) r.push(x); if (r.length) T.push([y, r]) }
  for (const [i, [y, r]] of T.entries()) { const cut = i ? 1 : Math.min(2, r.length - 3 >> 1); for (const x of cut > 0 ? [...r.slice(0, cut), ...r.slice(-cut)] : []) s.data.set([M.dark, 128, 128, 128], at(x, y)) } for (let i = 0; i < s.data.length; i += 4) if (s.data[i] === M.tongue && s.data[i + 3]) shines(s.data, i); return s
}
// The hole from below: a piece of night, with the edge of the hill round it
const above = k => { const s = new Sheet(76, 20, 38, 2); const w = 28, h = 9 * k; for (let y = 0; y < 18; y++) for (let x = -34; x <= 34; x++) { const e = ((x / w) ** 2 + (y / Math.max(.5, h)) ** 2) * (.88 + .3 * soft(x * .24 + 5, 2)), r = 1.4 + .3 * grain(x, 3); if (e <= 1) { const star = grain(x, y + 90) > .975; s.data.set(star ? [255, 214, 208, 228] : [255, 40 + 4 * y, 37 + 4 * y, 66 + 5 * y], ((y + 2) * 76 + x + 38) * 4) } else if (e < r) s.put(x + 38, y + 2, M.rock, -x / w * .6, -.8, e < 1.14 ? 3.4 : 1.2) } return s }
// The light he has brought is white and cold. Row by row what the letters' fire uses is taken for it as long as this lasts
const ROUGH = new Set([M.rock, M.moss, M.fossil, M.wood, M.iron, M.stick, M.groove])
const BLACK = new Set([M.fur, M.mane, M.snout, M.pelt, M.muzzle, M.nose, M.throat])          // his black stays black, only its edge gets white
const cold = () => { const d = palette(), L = MATS * 3 * 32; for (let m = 0; m < MATS; m++) for (let i = 0; i < 8; i++) { const a = (m * 8 + (m === M.throat ? Math.min(i, 3) : i)) * 4, g = (d[a] * .3 + d[a + 1] * .5 + d[a + 2] * .2) / 255, v = ROUGH.has(m) ? [.02, .05, .11, .2, .33, .5, .7, .88][i]  : BLACK.has(m) ? Math.min(.36, Math.pow(g, .72) * 1.22) : Math.min(1, Math.pow(g, .72) * 1.22), own = m === M.tongue || m === M.throat ? .96 : m === M.coat || m === M.lining || m === M.gold || m === M.cwax || m === M.ear || m === M.batEar ? .5 : .14; for (let l = 0; l < 3; l++) { const b = L + l * MATS * 32 + (m * 8 + i) * 4; d.set([[.74, 1], [.76, .99], [.92, .95]].map(([p, q], j) => Math.min(255, 255 * v * lerp(p, q, v) * (1 - own) + d[a + j] * own * 1.1)), b) } } return d }
export class Below {
  constructor(cave, {seed}) { this.c = cave; this.l = cave.life; this.seed = seed; this.n = 0; this.k = 0; this.lick = 0; this.wet = 0; this.glow = 0; this.fog = 0; this.roll = 0; this.up = 0; this.air = []; this.wings = [] }
  *makes() {
    const st = this.c.stage; this.was = st.ramp; const d = cold(); this.ramp = st.g.createTexture ? st.texture(8, MATS * 6, d) : d; yield; const seen = new Set()
    for (let n = 60; n < LAID; n++) for (const [k, make] of this.pieces(n)) if (make && !seen.has(k)) { seen.add(k); st.part(k, make); yield }
  }
  says(name, k) { this.c.ear?.says?.(name, k) }
  // What there is of his arm at that moment: behind his heads and before them
  pieces(n) {
    const a = lowAt(n), out = []; if (!a) return out; const r = v => v.map(x => Math.round(x)), e = r(a.elbow), w = r(a.wrist), back = (k, make, x, y, more) => out.push([k, make, x, y, more, false]), fr = (k, make, x, y, more) => out.push([k, make, x, y, more, true]); back("mooned" + e, () => upperArm(e), 0, 0)
    if (w[1] < -146) back("moonlong", long, 68, w[1] + 8, {to: e[1] + 3}); else { const q = [e, w].flat(); (n >= 624 && n < 676 ? fr : back)("moonfore" + q, () => foreArm(e, w), 0, 0) }
    if (w[1] < -96 && w[1] > -230) { const p = k => () => hand(a.what)[k]; fr("moonhand" + a.what, p(0), ...w); if (a.what === "shut" || a.what === "half") { fr("moon", null, w[0] + HELD[0], w[1] + HELD[1]); fr("moonclaws" + a.what, p(1), ...w) } }
    else if (w[1] >= -96) { const o = {elbow: e, wrist: w, ...WHAT[a.what]}, k = JSON.stringify(o); fr("moonhand" + k, () => arm(o), 0, 0); if (o.what === "grip" || o.what === "take") { fr("moon", null, w[0] + HELD[0], w[1] + HELD[1]); fr("moonclaws" + k, () => arm(o).front, 0, 0) } }
    return out
  }
  step(n) { this.n = n; this.air = this.air.filter(b => { b.x += b.vx; b.y += b.vy; b.vx *= .93; return ++b.age < b.life }); const a = lowAt(n), m = this.moon = n > 274 && n < T.hung && a ? [a.wrist[0] + HELD[0], a.wrist[1] + HELD[1]] : null; this.k = m ? ease((n - 298) / 34) * (1 - ease((n - 696) / 28)) * (1 - .3 * this.fog) : 0 }
  paint() { const st = this.c.stage, s = this.l.state; if (this.k > .01) st.ramp = this.ramp; try { this.draws(st, s) } finally { st.ramp = this.was } }
  draws(stage, s) {
    const put = stage.sprite, fin = stage.finish, start = stage.start, part = stage.part, me = this, n = this.n, P = this.pieces(n); let own = false
    const lay = front => { own = true; for (const [k, make, x, y, more, f] of P) { if (f !== front) continue; if (k === "moon") { if (me.moon) { const t = Math.round((n < 400 ? -9 : 30 + me.roll) / 3) * 3, f = Math.round(me.fog * 5) / 5; put.call(stage, stage.part("ball" + t + "," + f, () => ball(t, f)), CX + x, GY + y) } continue } let p = stage.part(k, make); if (more?.to != null) { const h = Math.round(GY + more.to - (GY + y - p.oy)); if (h <= 0) continue; p = {...p, h: Math.min(p.h, h)} } put.call(stage, p, CX + x, GY + y) } own = false }
    me.lights(stage, part, s.right); stage.start = function () { start.call(this); const k = n < T.crack ? 0 : n < T.open ? .12 : n < T.shut - 4 ? clamp((n - T.open) / 9) * .88 + .12 : clamp((T.shut + 2 - n) / 6); if (k > 0) { const q = Math.round(k * 8) / 8; if (q) put.call(this, this.part("moonabove" + q, () => above(q)), CX + 72, 0) } }
    stage.sprite = function (p, x, y, o) { if (own || !P.length) return put.call(this, p, x, y, o); const k = p.key || ""; if (!o?.flip && /^(sleeve|arm|front)/.test(k)) { if (k.startsWith("sleeve")) lay(false); return } put.call(this, p, x, y, o); if (k.startsWith("hang")) { const i = s.bats.findIndex(b => b.x === x && b.y === y && k.startsWith("hang" + b.kind)); if (i >= 0 && me.wings[i]) { own = true; me.shade(this, s.bats[i], me.wings[i]); own = false } } }
    stage.finish = f => { stage.sprite = put; lay(true); me.tongue(stage); me.lanterns(stage); me.breathes(stage); const bow = P.length && lowAt(n)?.elbow, g = bow ? {...f, lamps: f.lamps.map(l => (l.x > CX + 20 && l.y - GY > bow[1] ? {...l, r: -l.r} : l))} : f; fin.call(stage, me.k > .01 && me.moon ? {...g, floorY: H, fire: [CX + me.moon[0], GY + me.moon[1], 34 - 10 * clamp((me.moon[1] + 95) / 14), 4.6 * me.k], pale: f.pale * (1 + .3 * me.k)} : g) }          // the candles before his elbow run up its folds and print no lamp on it; and what he holds and what he is throws its shadow on the floor, too
    try { draw(stage, s) } finally { for (const k of ["start", "part", "sprite", "finish"]) delete stage[k] }
  }
  // Where a point of the right head is, from the ground between his feet. p: as it's drawn, looking left (naberius.js, side), low: it belongs to the lower jaw
  mouth([x, y], low) { const h = this.l.s.right, s = this.map ||= new Sheet(1, 1), a = low ? -Math.round((h.jaw || 0) * 5) / 5 * 24 * Math.PI / 180 : 0, X = x - 1, Y = y - 8; s.turn(10, 10, q2(h.tip || 0), .8, -10, -10); const [u, v] = s.map([1 + X * Math.cos(a) - Y * Math.sin(a), 8 + X * Math.sin(a) + Y * Math.cos(a)]); return [17 + (h.x || 0) - u, -Math.round(this.l.s.up || 0) - 92 - Math.round(h.br ?? this.l.s.breath) + (h.y || 0) + v] }
  // Once the moon is on his tongue, his heads are taken with that one. Each piece gets its name, so that one knows it when it's laid
  lights(stage, part, R) { const me = this; stage.part = function (k, make) { const p = me.glow > 1 && R.tongue && k.startsWith("side") ? part.call(this, k + "lit", () => shining(make())) : me.up && k.startsWith("mid") ? part.call(this, k + "up", () => upwards(make())) : part.call(this, k, make); p.key = k; return p } }
  // One stroke: the whole head goes with it, first down, then up over the top
  *strokes(R, list, takes) { const go = (k, L) => { const i = Math.min(L.length - 2, Math.floor(k)); return lerp(L[i], L[i + 1], ease(k - i)) }; R.jaw = .2; yield 2; for (const k of list) { this.lick = k; if (takes) this.wet = Math.round(clamp((k - 2.2) / 1.8) * 10) / 10; R.jaw = .4; R.tip = go(k, [8, 0, -2, 4, 12, 14, 10, 8]); R.y = Math.round(go(k, [-1, 2, 2, 0, -3, -4, -2, -1])); R.x = Math.round(go(k, [0, 2, 4, 4, 3, 1, 0, 0])); yield 1 } this.lick = 0; Object.assign(R, {x: 0, tip: 8, y: -1, jaw: .2}); if (!takes) yield 2 }
  // His tongue on its way over the moon. k: 0 to 7, from one of these to the next: in his mouth, over his lip, at the moon from below, on it, up to its top, off it, over his own nose, in
  licks(k) {
    const J = (x, y) => this.mouth([x, y], true), H = (x, y) => this.mouth([x, y]), [mx, my] = this.moon, on = (deg, r = 10) => [mx - r * Math.cos(deg * Math.PI / 180), my - r * Math.sin(deg * Math.PI / 180)], root = [J(-5, 7), J(-13, 7.4)]
    const all = [[J(-17, 7.6), J(-18.4, 8), J(-19.6, 8.4), J(-20.6, 8.6)], [J(-20, 8.4), J(-24, 12), J(-29, 14), J(-34, 13)], [J(-21, 9), J(-27, 11), on(-34, 17), on(-10, 11.6)], [J(-22, 9), on(-22, 19), on(4, 13), on(36, 9)], [J(-23, 8.6), on(-4, 18), on(32, 12), on(84, 9.6)], [J(-22, 9), J(-30.4, 9), H(-39.6, 1), H(-40, -10)], [J(-21, 9), J(-27.6, 10.4), H(-35.4, 4.6), H(-32.6, -4)], [J(-17, 7.6), J(-18.4, 8), J(-19.6, 8.4), J(-20.6, 8.6)]]
    const i = Math.min(6, Math.floor(k)), f = k - i, way = all[i].map((p, j) => p.map((v, a) => lerp(v, all[i + 1][j][a], f))); return [...root, ...way].map(p => p.map(v => Math.round(v * 2) / 2))
  }
  tongue(stage) {
    if (this.lick > 0 && this.moon) { const p = this.licks(this.lick), wet = this.wet, nose = [this.mouth([-29.5, 6.4]), this.mouth([-6, 7])]; stage.sprite(stage.part("lick" + p + "," + wet, () => ribbon(p, wet, nose)), CX, GY) }
    else if (this.glow > .3 && !this.l.s.right.tongue) for (const x of [-24.6, -21.6, -20.4, -17.4, -16.4, -12.8]) { const [a, b] = this.mouth([x, 6.6]); stage.dot(CX + a, GY + b, M.echo, 2) }
  }
  // Seen from below: who stands round the hole and looks in, small and black against the night, each with a point of light. And once a crumb falls
  lanterns(stage) {
    const n = this.n, back = ease((n - T.again + 4) / 8) * (1 - ease((n - T.hung - 12) / 12)); if (n < 470 || n > T.shut - 2 || back > .9) return; const nods = this.up ? 1 : 0
    for (let i = 0; i < 9; i++) if (n >= 476 + 8 * ((i * 5) % 9)) { const g = Math.PI * (.14 + .72 * (i + .5) / 9), x = CX + 72 + (21 + 4 * back) * Math.cos(g), y = (4.4 + 3 * back) * Math.sin(g); stage.dot(x - 1, y - 1, M.dark, -2, 2, 2); stage.dot(x + (x > CX + 72 ? -1 : 1), y - 1, M.flame, 1, 1, 1) }
    for (let i = 0; i < 11; i++) { if (n < 470 + 9 * ((i * 7) % 11)) continue; const g = Math.PI * (.08 + .84 * i / 10), x = CX + 72 + (24 + 5 * back) * Math.cos(g), y = (7.6 + 4 * back) * Math.sin(g) + nods, d = x > CX + 72 ? -1 : 1; stage.dot(x - 1, y - 1, M.dark, -2, 3, 3); stage.dot(x - .5, y - 2, M.dark, -2, 2, 1); stage.dot(x + 2 * d, y - 1, M.flame, 2, 1, 1); stage.dot(x + 2 * d, y, M.flame, 1, 1, 1) }
  }
  // His breath, before everything else: from his mouth to what he's holding there
  breathes(stage) { const seen = new Set(); for (const b of this.air) { const v = b.age / b.life, w = 1 + 3 * v, h = 1 + 2 * v, c = v < .35 ? [158, 150, 180] : v < .7 ? [120, 112, 140] : [88, 82, 106]; for (let y = Math.round(b.y - h); y <= b.y + h; y++) for (let x = Math.round(b.x - w); x <= b.x + w; x++) { if (((x - b.x) / w) ** 2 + ((y - b.y) / h) ** 2 > 1 || (v < .7 ? x + y & 1 : (x & 1) || (y & 1)) || seen.has(x * 999 + y)) continue; seen.add(x * 999 + y); stage.dot(CX + x, GY + y, 255, (c[2] - 128) / 16, 1, 1, c[0] / 127.5 - 1, c[1] / 127.5 - 1) } } }
  crumbs(m, from = -18, to = 22) { const l = this.l, r = l.rand; for (let i = 0; i < m; i++) l.puff(72 + from + (to - from) * r(), -188 + 4 * r(), {vx: .5 * (r() - .5), vy: .4 * r(), g: .16, slow: .985, floor: GY - 4 + 8 * r(), life: 46 + Math.floor(20 * r()), m: r() < .3 ? M.moss : M.rock, lift: 2.4, w: r() < .3 ? 2 : 1, h: r() < .3 ? 2 : 1}) }
  // The bats put a wing before their eyes. k: 0 to 3
  shade(stage, b, k) { const h = FACE[b.kind]; if (!h || !k) return; const d = b.deep || 4, x = b.x + (b.flip ? -h[0] : h[0]) + Math.round((b.sway || 0) / 28 * (h[1] + d)), y = b.y + h[1] + d + Math.abs(b.nod || 0); stage.sprite(stage.part("moonwing" + k + h[2], () => wing(k, h[2])), x, y, {flip: !!b.flip !== (b.kind === "slack")}) }
  *play() {
    const l = this.l, s = l.s, me = this, R = s.right, L = s.left, C = s.mid, at = function* (n) { while (me.n < n - 1) yield 1 }, go = g => l.run(g), says = (n, w, k) => go((function* () { yield* at(n); me.says(w, k) })()); l.busy.rare = true
    yield* at(40); l.stop("armR"); while (l.busy.leaf) yield 1; l.busy.armR = true; l.stop("right"); l.busy.right = true; Object.assign(R, {tip: 8, y: -1, look: 0, jaw: 0, lid: 0, ear: 0})
    for (const [n, w, k] of [[60, "cloth", .6], [T.crack, "set", .5], [T.open, "laid", .6], [T.pats[0], "thud", .3], [T.pats[1], "thud", .3], [T.takes, "tap", .7], [T.off, "tap", .4], [280, "cloth", .5], [336, "claws", .5], [369, "paper", .5], [427, "paper", .5], [578, "tap", .3], [642, "breath", 1], [656, "cloth", .7], [662, "cloth", .7], [668, "cloth", .7], [692, "cloth", .5], [T.hung, "tap", .6], [T.right, "tap", .7], [T.shut, "thud", .5], [LAID - 4, "laid", .5]]) says(n, w, k)
    go((function* () { for (const [n, m] of [[T.crack, 5], [T.open, 14], [T.pats[0] + 1, 8], [T.pats[1] + 1, 8], [T.shut + 1, 12]]) { yield* at(n); me.crumbs(m); if (n !== T.crack) { s.draught[4] = 1; s.draught[5] = -1; yield 4; s.draught[4] = s.draught[5] = 0 } } })())
    // the bats: those near the hole wake first. By the white light each puts a wing before its eyes, one after the other
    go((function* () { yield* at(308); for (let i = 0; i < 9; i++) { const b = l.flock[i]; go((function* () { yield 1 + Math.floor(Math.abs(b.r.x - 72) / 7); if (b.mode !== "hang") return; b.awake = true; b.wake = 1; yield 9; for (const k of [1, 2, 3]) { me.wings[i] = k; yield 2 } b.wake = 0; yield* at(718 + 5 * i); for (const k of [2, 1, 0]) { me.wings[i] = k; yield 3 } b.wake = 1; yield 20 + 6 * i; b.wake = .5; yield 8; b.wake = 0; b.awake = false })()) } })())
    // the Old One sleeps, and it gets light: he turns his head away and presses his eyes shut. Later he's the first to look up
    go((function* () { yield* at(312); l.stop("left"); l.busy.left = true; Object.assign(L, {lid: 1, tip: -12, y: -3, ear: 0, look: 0}); yield 10; L.ear = .6; L.lid = .5; yield 5; L.lid = 1; L.tip = -14; yield 3; L.tip = -16; L.y = -2; L.ear = .9; yield* at(702); L.ear = 0; L.lid = .5; L.tip = -10; L.y = -4; yield 20; L.busy = 0 })())
    // the Nose goes along with everything: up with the hand, down with the moon, and then it has to try it. Twice
    go((function* () {
      yield* at(62); R.look = 2; yield 10; R.tip = 4; R.y = -2; yield 14; R.tip = 0; R.y = -3; yield* at(T.pats[0]); for (const _ of [0, 1]) { R.ear = -.6; R.lid = 1; yield 3; R.lid = 0; R.ear = 0; yield 9 } yield* at(262); R.ear = -.6; yield 4; R.ear = 0; yield* at(306); R.tip = 2; yield 10; R.tip = 6; R.y = -2; yield 10; R.tip = 8; R.y = -1; yield 14
      for (let i = 0; i < 3; i++) { R.y = -2; yield 3; R.y = -1; yield 3 } yield 6; yield* me.strokes(R, FIRST, false); R.jaw = 0; R.lid = 1; R.ear = .6; yield 14; R.lid = 0; R.ear = -.6; yield 9; R.ear = 0
      yield* at(420); yield* me.strokes(R, THEN, true); me.glow = 1.1; R.tongue = 1; R.jaw = .2; yield 2; R.tongue = 2; R.jaw = .4; yield 16; R.look = -1; yield 14; C.look = 1; l.stop("mid"); l.busy.mid = true; yield 7; R.tongue = 1; R.jaw = .2; yield 2; R.tongue = 0; R.jaw = 0; R.look = 2; yield 5; R.lid = 1; yield 3; R.lid = 0; yield 8; C.look = 0; yield 5; C.look = -1; l.run(l.reading(), "mid"); R.look = 0
      yield* at(628); R.look = 0; yield 6; R.tip = 4; R.y = 0; R.look = -1; yield* at(676); R.tip = 8; R.y = -1; R.look = 2; yield* at(692); yield 10; R.tip = -2; yield* at(T.hung + 8); R.tip = 4; R.y = -2; yield 6; R.tip = 8; R.y = -1; R.look = 0; yield* at(T.looks); R.look = -1; yield 16; R.look = 2; yield* at(T.right + 8); R.look = 0
    })())
    // and he reads. Until something falls on his page. He stops, his eyes go up, then his head, only a little. Twenty lights look back
    yield* at(576); this.crumbs(3, -66, -60); yield 12; l.stop("mid"); Object.assign(C, {look: 0, y: 0}); yield* at(594); Object.assign(C, {read: 0, down: .33, lid: .5}); yield 2; Object.assign(C, {down: 0, lid: 0}); this.up = 1; yield 8; C.y = -1; C.tip = 2; C.down = -.33; yield 2; C.y = -2; C.tip = 4; C.down = -.67; yield* at(638)
    // He has understood. He breathes on it, and rubs it on the breast of his coat
    this.up = 0; Object.assign(C, {lid: .5, down: 0, y: -1}); yield 2; Object.assign(C, {lid: 0, look: 1, tip: 2, y: 0}); yield* at(640); C.jaw = .4; yield 2; C.jaw = .8; for (let i = 0; i < 11; i++) { for (let j = 0; j < 3; j++) { const r = l.rand; this.air.push({x: 5 + 3 * r(), y: -91 + 3 * r(), vx: 1.6 + 1.1 * r(), vy: 1.1 * r() - .4, age: 0, life: 9 + Math.floor(6 * r())}) } if (i > 3) this.fog = Math.min(1, (i - 3) / 6); if (i === 8) C.jaw = .4; yield 1 } C.jaw = 0
    yield* at(656); C.lid = .5; for (const [a, f] of [[9, .8], [-9, .6], [9, .4], [-9, .2], [6, 0]]) { for (let k = 0; k < 3; k++) { this.roll += (a - this.roll) * .5; yield 1 } this.fog = f } this.roll = 0; yield* at(674); C.lid = 0; C.look = 1; yield* at(692); C.look = 0; C.down = .5; yield 4; Object.assign(C, {down: 1, read: 1}); l.run(l.reading(), "mid")
    // it hangs crooked. He knows it without looking
    yield* at(T.looks); l.stop("mid"); C.look = 0; C.lid = 1; yield 5; C.lid = .4; C.look = 1; yield 14; C.look = -1; l.run(l.reading(), "mid"); yield* at(LAID); l.busy.armR = false; set(s.armR, LIE.elbow, LIE.wrist, "lie"); for (const w of ["mid", "left", "right", "armR"]) l.stop(w); l.run(E.resumes(l)); yield* at(T.end)
  }
  // What stays: the Nose has a tongue that glows, and hides it. When nobody looks it hangs it out a little
  leaves() {
    const me = this, from = this.l.n; this.lick = 0; this.glow = 1.1; this.l.s.right.tongue = 0
    return {paint(stage, s) { if (me.l.up || s.away) return draw(stage, s); const n = (me.l.n - from) % 640, R = s.right, k = n > 30 && n < 98 && !R.jaw && !s.letter && !me.l.quirk ? (n < 33 || n > 95 ? 1 : 2) : 0, was = [R.tongue, R.jaw], fin = stage.finish, part = stage.part; if (k) { R.tongue = k; R.jaw = .2 * k } me.lights(stage, part, R); stage.finish = f => { me.tongue(stage); fin.call(stage, f) }; try { draw(stage, s) } finally { delete stage.finish; delete stage.part; [R.tongue, R.jaw] = was } }, drops() { me.drops() }}
  }
  drops() { const st = this.c.stage; if (this.was) st.ramp = this.was; if (st.g.deleteTexture && this.ramp) st.g.deleteTexture(this.ramp); this.ramp = null }
}
// A wing before a face: the arm comes up from the side and the skin hangs from it. small: for the small ones
const FACE = {front: [0, 11, 0], short: [0, 8, 1], aside: [-3, 11, 0], slack: [-1, 11, 1], cling: [-3, 11, 0]}
const wing = (k, small) => {
  const s = new Sheet(44, 40, 22, 14), z = small ? .82 : 1, u = [0, .4, .8, 1][k], p = ([x, y]) => [x * z, y * z + 11 * (1 - u)], W = [8, -3], tips = [[-8, 1], [-7.4, 6.4], [-3, 9.6], [2.6, 10.6], [8, 9]], web = [W]; tips.forEach((q, i) => { web.push(q); if (i < 4) { const n = tips[i + 1]; web.push([(q[0] + n[0]) / 2 * .8 + W[0] * .2, (q[1] + n[1]) / 2 * .78 + W[1] * .22]) } })
  s.group(() => { s.poly(web.map(p), M.batSkin, {flat: true, lift: .2}); for (const q of tips) s.line([p(W), p([(W[0] + q[0]) / 2 - .6, (W[1] + q[1]) / 2 - 1]), p(q)], 1, M.batRim, {lift: -.6}); s.line([p([11, 6]), p([10.4, 0]), p(W)], [2.4, 2.2, 2], M.batArm, {lift: .8}); s.line([p(W), p([6.6, -6])], 1, M.claw, {lift: 1}) }, M.batRim, -.2); return s
}
export default {Above, Below}
