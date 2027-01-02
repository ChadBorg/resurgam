// THE SAME BAT, ALIVE: how it breathes, how its blood goes with every breath, and how it gives way when the keyboard comes up under it and lies pressed flat below the upper edge of the screen.
// It's drawn by the same hand as at rest (carcass.js: lies, hollow), only the places of things are others. Drawn beforehand like everything of it, bake.mjs paints them all.
import {Big, face2, hand, lies, bump, soft, clamp, lerp, shapeOf, pick, CE, ZL, along, CREST, OVER, REST, HEAD, sheared, rnd, lights, boiling, ROUND, change, boils, LAST} from "./carcass.js"
const mix = (a, b, k) => (k === 0 ? a : typeof a === "number" ? a + (b - a) * k : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a && typeof a === "object" ? Object.fromEntries(Object.keys(a).map(n => [n, mix(a[n], b[n], k)])) : a)
// ---- PRESSED FLAT. The screen ends 49 rows above the edge it lies on, and all of that is his. What touches the top runs along it: both ears are bent over, the arm of the other wing, its fingers lie along the back like a shut umbrella, the hip, the knee. The head has ducked down and forward, the chin lies on his own arm. The ribs stand out sideways, for upwards there's no room
export const TOP = CE - 49
const T = TOP + 1
export const LOW = {z0: 68, top: 117, rags: 0, slant: 9, skirt: 1, back: [[40, 109], [66, 107], [96, 108], [130, 112], [158, 113], [182, 109], [198, 107]], spine: [[54, 108], [196, 108]], bows: [10, 11, 0, 9], snapped: [[15, 124], [12, 131], [3, CE - 4]], long: [[10, 115, 0, 0], [16, 124, 0, 0], [13, 133, 0, 0], [3, CE - 3, 0, 0]],
  rump: [[186, T + 11, 10, 193, T + 11, 10], [193, T + 14, 10, 217, T + 29.4, 7.2]], hip: [217, T + 29], knee: [226, T + 42], paw: [238, T + 41], toes: [[6, -9], [8.4, -3.4], [8, 2.6]], shank: [6, 3.6, 2.2], fur: [176, TOP - 2, 236, CE + 2], drops: 0, wet: 50,
  breast: {base: -1, caps: [[28, 134, 8, 50, 131, 12], [30, 121, 10, 46, 119, 11], [48, 115, 8, 60, 109, 9]], from: [34, 120], neck: [22, 117], neckR: [11, 11], sh: [34, 127], arm: [22, 134], armR: [7, 5], humps: [[34, 122, 5, 4]], folds: [[[14, 118], [34, 132], -3], [[16, 126], [32, 138], 3], [[22, 112], [44, 128], 3], [[38, 124], [37, 138], 3], [[41, 122], [57, 122], 3], [[42, 126], [57, 125], -3], [[42, 130], [57, 129], 3], [[42, 134], [57, 134], -3]]}, claw: [[9, 136.4], [42, 137], [56, 132], [[[58, 127], [62, 118], [66, 117], [69, 121]], [[60, 131], [65, 125], [68, 127], [69, 132]], [[60, 135], [65, 133], [68, 136], [68, 140]]]], upper: [[32, 128], [9, 136.4]],
  neck: [22, 117], sunk: [22, 117]}
const WING = {crest: [[40, T + 1], [70, T + .4], [106, T], [146, T + .6], [194, T + 2.4]], x0: 72, x1: 194, wrist: [102, T], tips: [[82, T + 15], [118, T + 18.6], [158, T + 20], [189, T + 14]], arm: [[59, 107, 4.4, 75, T + 1, 3.2], [74, T + .6, 2.8, 104, T, 2.2]], holes: [[134, T + 9, 4, 3, .3]], tornAt: [[140, 3, 5], [180, 3, 5]], bow: 3.4, n: 110}
// its ears in the picture, near one and far one: bent over where they meet the top
const EARS = {near: [[24, T + 12], [22, T + 5], [19.6, T + .5], [13, T + .5], [7, T + .5], [4, T + 4.6], [.6, T + 16], [6, T + 12], [9.6, T + 9.6], [13, T + 23]], nearIn: [[19, T + 15], [18.6, T + 8], [17.4, T + 3], [13.4, T + 2.4], [10.4, T + 2.4], [10.4, T + 5], [11, T + 8], [12.4, T + 11], [15, T + 16]], far: [[22, 106], [22, T + 5], [26, T + .6], [36, T + .5], [38, T + 2], [32, 104]], farIn: [[24, T + 9], [25, T + 4.4], [28, T + 2.2], [34, T + 1.8], [34, T + 3.4], [30, T + 9]]}
const EAR = {near: [[58, 36], [74, 22], [97, 9], [106, 28], [122, 4], [142, 2], [148, 14], [143, 26], [118, 46], [92, 52]], nearIn: [[70, 36], [82, 24], [92, 18], [105, 35], [127, 9], [136, 8], [138, 22], [112, 40], [94, 44]], far: [[50, 30], [70, 6], [104, -14], [124, -10], [110, 8], [84, 30]], farIn: [[60, 24], [76, 6], [104, -9], [114, -6], [102, 8], [82, 24]]}
const eared = k => (s, C, h) => { const o = hand(s, C), at = n => EAR[n].map((q, i) => mix(h.at(q), EARS[n][i], k)), N = at("near"); o.p("F0", at("far")); o.p("S0", at("farIn")); o.p("F1", N, 0); o.p("S1", at("nearIn"), 0); o.l("RIM", [N[9], N[8], N[7]], .63, 5, .5); o.l("RIM", [N[1], N[2], N[3]], .5, 0); o.l("RIM", [N[3], N[4], N[5]], .5, 0); if (k > .6) o.l("F0", [N[4], N[8]], 1.3, 0) }
// How it lies when it's k of the way down. Every part has its own way: how far the head, the wing, the back with the blood under it, the arm, the leg have got
export function pose({head = 0, wing = head, back = head, arm = head, leg = back}) {
  const g = {}, of = {head: ["neck", "sunk"], back: ["z0", "top", "rags", "slant", "skirt", "back", "spine", "bows", "snapped", "long"], arm: ["breast", "claw", "upper", "wet"], leg: ["rump", "hip", "knee", "paw", "toes", "shank", "fur", "drops"]}, k = {head, back, arm, leg}; for (const [n, l] of Object.entries(of)) for (const q of l) g[q] = mix(REST[q], LOW[q], k[n])
  const over = {...mix({...OVER, crest: CREST}, WING, wing)}; return {...g, tear: 53 + 4 * arm, over: {...over, crest: along(over.crest)}}
}
// its face, k of the way down. At rest each mood holds its head another way, pressed flat they nearly agree
const MOOD = {burns: [-53, 13], dim: [-30, -8], dead: [-42, 4], lies: [-48, 4]}, FLAT = {burns: [-18, 0], dim: [-14, -14], dead: [-16, -12], lies: [-18, -6]}, moodOf = s => (s.away ? "dead" : s.bubbles ? "burns" : s.low ? "dim" : "lies")
const face = (s, k) => { const m = moodOf(s), [deg, jaw] = mix(MOOD[m], FLAT[m], k); return {deg, jaw, ears: k ? eared(k) : null, rim: k > .35} }
// ---- IT BREATHES. Not by drawing it anew: fur drawn anew at another place shimmers. What lies still stays one layer (own in carcass.js), and its columns rise and fall by whole dots. Only bones, blood and the face are drawn for each picture
// b: {chest: how far it's filled (0: as it lies there), wing, rump, head: the same, but each comes a little later; deg, jaw: how much further its head is thrown back and its mouth open}
const picked = p => { const o = new Big(p.w, p.h); for (let i = 0; i < p.c.length; i++) if (p.his[i]) o.c[i] = p.c[i]; return o }
const still = new Map(), layers = (s, k) => { const id = `${JSON.stringify(k)}${moodOf(s)}${s.low ? 1 : 0}`; if (!still.has(id)) { const o = {}; lies({...s, level: .5, bubbles: null, g: {...pose(k), face: face(s, k.head || 0)}, own: (n, draw, p) => { if (n === "head") return; if (n === "breast") { draw(); o[n] = new Big(p.w, p.h); o[n].c = p.c.slice(); return } p.his.fill(0); p.hand = 1; draw(); o[n] = picked(p); p.hand = 0 }}); still.set(id, o) } return still.get(id) }
// moved: every dot asks where it came from. f gives whole dots, to the right and down
const moved = (q, f) => { const o = new Big(q.w, q.h); for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const [a, b] = f(x, y), c = q.at(x - a, y - b); if (c) o.c[y * q.w + x] = c } return o }
const laid = (p, q) => { for (let i = 0; i < q.c.length; i++) if (q.c[i]) p.c[i] = q.c[i] }
export function living(s, k = {head: 0}, b = {}) {
  const {chest = 0, belly = chest, wing = chest, rump = 0, head = chest, deg = 0, jaw = 0, spread = chest} = b, L = layers(s, k), g = pose(k), A = along(g.back), f = k.head || 0, high = lerp(3.4, 1.5, f), free = 1 - f, mid = lerp(88, 110, f)
  // the chest first, then the belly behind it: the breath goes through it as one long wave
  const up = x => Math.max(chest * bump(x - mid, x < mid ? 62 : 50), .74 * belly * bump(x - mid - 62, 44)) + Math.min(0, chest * bump(x - mid, x < mid ? 62 : 50), .74 * belly * bump(x - mid - 62, 44)), rises = x => Math.round(high * up(x)), lifts = x => Math.round(free * high * wing * bump(x - mid, x < mid ? 62 : 50)), F = face(s, f)
  const sway = ([x, y]) => { const u = clamp((CE - 3 - y) / (CE - 3 - A(x))); return [x + lerp(2.6, 4, f) * spread * Math.sin(u * Math.PI) * bump(x - 110, 70), y - high * up(x) * u] }
  const own = (n, draw, p) => { if (n === "back") laid(p, sheared(L.back, x => -rises(x))); else if (n === "wing") laid(p, sheared(L.wing, x => -lifts(x))); else if (n === "rump") laid(p, moved(L.rump, (x, y) => [Math.round(1.3 * f * rump * clamp((CE - 14 - y) / 20)), y > CE - 6 ? 0 : -Math.round(free * rump)]))
    else if (n === "breast") laid(p, moved(L.breast, (x, y) => { const u = clamp((CE - 4 - y) / 26); return [-Math.round(1.4 * chest * clamp((44 - x) / 20) * Math.sin(clamp((CE - y) / 40) * Math.PI)), -Math.round(high * .9 * chest * u * u * (3 - 2 * u))] }))
    else draw() }
  const at = l => [l[0] + Math.round(lerp(-.8, .9, f) * head), l[1] - Math.round(free * high * .9 * head)]; return lies({...s, own, g: {...g, rises, sway, neck: at(g.neck), sunk: at(g.sunk), face: {...F, deg: F.deg - deg * lerp(1, .4, f), jaw: F.jaw + jaw * lerp(1, .8, f)}}})
}
// ---- HOW IT BREATHES, by how full it is. A heavy animal with a hole in it: the air comes in with an effort and catches once on the way, stands for a moment, and falls out all at once, lower than it lay before. Then it waits
// Each track: [where in the breath, how much]. The head is a little ahead of the chest, the wing that lies on it a little behind, the hip last
const track = l => v => { v -= Math.floor(v); let i = 0; while (i < l.length - 2 && v > l[i + 1][0]) i++; const [a, b] = [l[i], l[i + 1]], k = clamp((v - a[0]) / (b[0] - a[0])); return lerp(a[1], b[1], k * k * (3 - 2 * k)) }
export const DEEP = {chest: track([[0, 0], [.05, 0], [.2, .62], [.25, .55], [.4, 1], [.47, .96], [.6, -.3], [.66, -.26], [.8, 0], [1, 0]]), jaw: track([[0, 0], [.1, 2], [.36, 10], [.46, 10], [.55, -7], [.68, -4], [.84, 0], [1, 0]]), deg: track([[0, 0], [.38, 5], [.46, 5], [.57, -4], [.74, -1], [.84, 0], [1, 0]])}
// It pants: in and out without a rest between
const PANT = {chest: track([[0, 0], [.34, 1], [.44, .94], [.76, -.25], [1, 0]]), jaw: track([[0, 0], [.34, 7], [.7, -6], [1, 0]]), deg: track([[0, 0], [.36, 3], [.74, -2], [1, 0]])}
// full, half, thin, last: how many pictures one breath has (eight a second), how many breaths are in a loop, how deep they are; big: which of them is a gulp for air, and how much deeper. wave: how high the blood goes, runs: how often a long and a short wave go through it in a loop. push: how far a breath drives it against its edge, tilt: how far it leans, drift: how far its mass goes along
export const WAYS = {
  full: {long: 31, breaths: 2, deep: 1.5, as: DEEP, big: [1], more: .12, mid: .8, wave: 1.5, runs: [2, 2], push: 2.2, tilt: 1.9, drift: 5},
  half: {long: 22, breaths: 3, deep: 1.2, as: DEEP, big: [2], more: .2, mid: .45, wave: 1.25, runs: [4, 5], push: 3.4, tilt: 2.6, drift: 6},
  thin: {long: 12, breaths: 5, deep: .85, as: PANT, big: [3], more: .35, mid: .22, wave: 1, runs: [9, 11], push: 2, tilt: 1.4, drift: 3},
  // on the cord it breathes the same under the boiling (embers: with the last of its blood), and when nobody knows how full it is there's only a little air left going through it
  burns: {long: 21, breaths: 3, deep: 1.25, as: DEEP, big: [0], more: .2, push: 2.4, tilt: 1.8, drift: 4, mid: .5}, embers: {long: 21, breaths: 3, deep: 1.05, as: DEEP, big: [0], more: .3, push: 1, tilt: .6, drift: 1.5, mid: .05}, none: {long: 34, breaths: 1, deep: .7, as: DEEP, big: [], more: 0, wave: 1, runs: [0, 0], push: 0, tilt: 0, drift: 0, mid: .5},
  last: {long: 6, breaths: 10, deep: .8, as: PANT, big: [3, 7], more: .6, mid: .07, wave: .7, runs: [10, 13], push: 1.2, tilt: .6, drift: 1.5}}
export const wayOf = (level, on) => (level === null ? "none" : on ? (level < .15 ? "embers" : "burns") : level < .15 ? "last" : level < .3 ? "thin" : level < .6 ? "half" : "full"), loopOf = w => WAYS[w].long * WAYS[w].breaths, LOOPS = loopOf
// Picture i of a loop: what the body does, and what the blood does
function moment(w, i) {
  const W = WAYS[w], all = W.long * W.breaths, v = (i % all) / W.long, n = Math.floor(v), of = (f, late) => { const u = v - late, m = ((Math.floor(u) % W.breaths) + W.breaths) % W.breaths; return f(u) * (1 + (W.big.includes(m) ? W.more : 0)) }, {chest, jaw, deg} = W.as, D = W.deep
  const c = of(chest, 0) * D, back = of(chest, .16) * D; return {n, v: v - n, big: W.big.includes(n), b: {chest: c, spread: of(chest, .03) * D, belly: of(chest, .1) * D, wing: of(chest, .07) * D, head: of(chest, -.03) * D, rump: of(chest, .2) * 1.1 * D, jaw: of(jaw, -.02), deg: of(deg, -.02)}, u: (i % all) / all, c, back}
}
// How much air is in it at picture i. 0: as it lies there, the page needs that to know what can be knocked out of it
export const air = (w, i) => moment(w, i).b.chest
// The blood at that moment. At the first picture of a loop it stands exactly as it was approved. But for its edge nothing of it depends on how full it is, so one picture of it is enough for many percents (bake.mjs)
function blood(w, i, s, g) {
  if (w === "none") return {}; if (w === "burns" || w === "embers") { const W = WAYS[w], {c, back} = moment(w, i), t = 1 + ROUND * ((i % LOOPS(w)) || (i ? 0 : LOOPS(w))) / LOOPS(w), lag = back - c, slosh = W.tilt * lag / W.deep * (g.top > 114 ? .6 : 1), at = g.z0 + 120 * W.mid; return {t, loops: true, wave: 1 + .5 * Math.sin((t - 1) / 4) ** 2, bubbles: boiling(s.level, t, true), drift: W.drift * lag / W.deep, heave: {y: x => .8 * c - slosh * (x - at) / 30, x: y => (W.push * lag / W.deep) * (.55 + .45 * clamp((y - 116) / 18))}} }
  const W = WAYS[w], {u, v, c, back} = moment(w, i), Z = g.z0, a = 2 * Math.PI * u, [m, n] = W.runs, lag = back - c, wob = Math.sin(a * 2), slosh = W.tilt * lag / W.deep * (g.top > 114 ? .6 : 1), at = Z + 120 * W.mid, k = lerp(1, W.wave, Math.sin(a / 2) ** 2)
  return {beats: w !== "last" ? 0 : v > .1 && v < .25 || v > .6 && v < .75 ? .5 : v > .1 && v < .75 ? 1 : 0, drift: W.drift * lag / W.deep, flows: v => v * (1 + 2 * Math.sin(a) + wob), surface: (x, f) => g.top + .8 * c - slosh * (x - at) / 30 + k * (1.4 * Math.sin((x - Z) * .055 - 1 - a * m) + .9 * Math.sin((x - Z + 62) * .13 + .7 + a * n)) + 2 * (soft(x * .16, .2 * (1 + 2 * Math.sin(a) + wob)) - .5) + 3.4 * clamp((x - f + 7) / 7) ** 2 - .9 * Math.max(0, slosh) * bump(x - f + 14, 12) + 1.6 * Math.max(0, slosh) * clamp((x - f + 6) / 6),
    shore: (y, f) => f + (W.push * lag / W.deep) * (.55 + .45 * clamp((y - 116) / 18)) + (k - 1) * Math.sin(a * n + y * .2) * .8 + 3.4 * (soft(y * .22 + f * .1, 3) - .5) + 1.6 * Math.sin((y - 116) * .3) * (y > 116 ? 1 : 0) + 2.6 * clamp((y - 128) / 7) - 1.4 * clamp((120 - y) / 6)}
}
// What comes out of its mouth when it huffs: warm breath in a cold cave. It leaves the throat in one thick push, opens, slows down and tears apart. k: how far that has got, 0 to 1. Not part of its body, so it throws no dark round itself (bake.mjs)
const MIST = "2a2431 3d3546 574d62 756a7e 948a9c".split(" "), PUFFS = [[25, 0, 6], [22, -3.4, 5], [20, 4, 5.4], [17, -1.4, 4.6], [13.6, 3.4, 4.2], [11, -3, 3.8], [7, 1, 3]], B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
function huff(at, [dx, dy], k, size = 1) {
  const t = k * 26, all = PUFFS.map(([far, side, big], i) => { const a = t - i * .9, d = far * size * (1 - Math.exp(-a / 3.4)), o = side * size * Math.min(1, a / 8); return a <= 0 ? null : [at[0] + dx * d - dy * o, at[1] + dy * d + dx * o - .1 * Math.max(0, a - 5) ** 1.3, (1 + big * (1 - Math.exp(-a / 6))) * size, 1 - a / (27 - i * 1.6)] }).filter(v => v && v[3] > 0), l = []
  for (let y = 0; y < CE; y++) for (let x = 0; x < 150; x++) { let f = 0, up = 0; for (const [a, b, r, much] of all) { const q = 1 - ((x - a) ** 2 + (y - b) ** 2) / r / r; if (q > 0) { f += much * q * .9; up += much * q * ((b - y) * .8 + (a - x) * .4) / r } } if (f < .05) continue; f += (B4[(y & 3) * 4 + (x & 3)] / 16 - .5) * (.16 + .5 * k); if (f > .2) l.push([x, y, pick(MIST, .2 + 2.9 * Math.min(1, f) + 1.9 * up)]) } return l
}
const mouth = (neck, deg) => { const N = hand(null, null, [0, 0], HEAD, deg, true).at([92, 66]), h = hand(null, null, [neck[0] - N[0], neck[1] - N[1]], HEAD, deg, true), a = h.at([42, 82]), b = h.at([8, 92]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]] }
// What it is for the drawing: level null, nobody knows how full it is. on: it hangs on the cord. bare: without its blood, all: with blood from one end to the other, no edge to be seen (bake.mjs)
const state = (w, level, {bare, all, foam} = {}) => ({level: bare || level === null ? 0 : all ? 1 : level, t: 1, low: w === "last" || w === "embers", away: w === "none", foam: !!foam})
// i: which picture. level: how full. k: how far down it is pressed, {head: 0} or {head: 1}
export function alive(i, level, k = {head: 0}, {on = false, ...o} = {}) {
  // every loop begins with the very picture of it that was approved
  if (i === 0 && !k.head && !o.bare && !o.all) return on ? boils(0, level) : change(LAST, {level: level || 0, away: level === null, foam: !!o.foam})
  const w = wayOf(level, on), W = WAYS[w], s = state(w, level, o), g = pose(k), f = k.head || 0, m = moment(w, i), p = living({...s, ...blood(w, i, s, g)}, k, m.b)
  // the cloud of a big breath: it goes on hanging there while the next ones come
  const out = W.as === DEEP ? .5 : .48, all = loopOf(w); for (const n of W.big) { const e = ((i - (n + out) * W.long) % all + all) % all; if (e >= 11) continue; const F = face(on ? {...s, bubbles: true} : s, f), [at, to] = mouth(s.low ? g.sunk : g.neck, F.deg); p.mist = huff(at, to, (e + .5) / 11.5, lerp(1, .7, f) * (s.low ? .8 : 1)) }
  return f === 1 ? flat(p) : p
}
// Pressed flat the keyboard lies in front of it: nothing of it hangs over the edge
const flat = p => { p.c.fill(null, CE * p.w); return p }
// ---- HOW IT GOES DOWN, ten pictures, 24 a second; backwards it's how it gets up again. First it hears it and tears its eye open, then the board takes it up from below: its weight presses it onto the edge, the blood stays behind, and before the upper edge comes it has ducked. At the last the air is pressed out of it, with that its first breath begins down there
// BOARD: how far the keyboard is up. Its edge comes from row 216 of the screen up to row 50. The bat lies on row 179 until the edge gets there, from then on it lies on the edge
export const FOLD = 10, BOARD = [0, .045, .15, .3, .475, .64, .775, .88, .95, .988, 1], edge = i => Math.round(216 - 166 * BOARD[i]), ground = i => Math.min(179, edge(i))
export const DOWN = {head: [0, 0, -.02, .04, .15, .32, .53, .75, .92, .99, 1], wing: [0, 0, 0, .03, .14, .33, .57, .8, .95, 1, 1], back: [0, 0, 0, .06, .2, .4, .62, .82, .95, 1, 1], arm: [0, 0, .02, .1, .25, .45, .66, .84, .96, 1, 1], leg: [0, 0, .04, .02, .08, .24, .46, .7, .9, 1, 1]}
// its weight (chest), how far the head goes back or down ahead of that, the mouth, how the blood leans and how far it has been left behind
const WEIGHT = [0, .1, .25, -.45, -.8, -.6, -.2, .2, .5, .3, 0], NOD = [0, 3, 7, 1, -4, -4, -2, 0, 0, 0, 0], GAPE = [0, 4, 10, 8, 2, -2, 0, 4, 8, 6, 0], LEAN = [0, 0, -.3, -1, -1.5, -1.2, -.2, 1, 1.5, 1, 0], SINKS = [0, 0, 0, 1.6, 2.6, 2, .6, -1.2, -2.2, -1.2, 0]
// where in its loop it goes on, pressed flat: just when the air is pressed out
export const ENDS = {full: 46, half: 55, thin: 42, last: 22, burns: 14, embers: 14, none: 21}
export function folds(i, level, {on = false, ...o} = {}) {
  const w = wayOf(level, on), e = clamp((i - 6) / 4), end = moment(w, ENDS[w]).b, k = Object.fromEntries(Object.entries(DOWN).map(([n, l]) => [n, l[i]])), g = pose(k), s = {...state(w, level, o), dripped: i > 2}, b = Object.fromEntries(Object.keys(end).map(n => [n, end[n] * e])), V = WEIGHT[i], L = LEAN[i], at = g.z0 + 120 * WAYS[w].mid
  b.chest += V; b.belly += V; b.spread += V; b.wing += V; b.head += V * .8; b.rump += V; b.deg += NOD[i]; b.jaw += GAPE[i]; const B = blood(w, 0, s, g), E = blood(w, ENDS[w], s, g), heaves = {y: x => SINKS[i] - L * (x - at) / 24, x: () => 2 * L}
  const now = B.surface ? {drift: lerp(0, E.drift, e) + 3 * L, surface: (x, f) => lerp(B.surface(x, f), E.surface(x, f), e), shore: (y, f) => lerp(B.shore(y, f), E.shore(y, f), e), heave: heaves} : B.heave ? (q => ({...q, drift: q.drift + 3 * L, heave: {y: x => q.heave.y(x) * e + heaves.y(x), x: y => q.heave.x(y) * e + heaves.x(y)}}))(blood(w, Math.round(ENDS[w] * i / FOLD), s, g)) : {}
  const p = living({...s, ...now}, k, b); return i === FOLD ? flat(p) : p
}
export const low = s => lies({...s, g: {...pose({head: 1}), face: {...face(s, 1), ...s.head}}})
