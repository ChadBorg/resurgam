// The keyboard on the lower screen while the controller is a mouse over there: a piece of his wall. Each key is one stone, its letter cut into it and filled with bone.
// Pressed, the stone goes into the wall and what burns behind it shines through the joint; the letter itself comes up large above the thumb, where one can see it.
// How it's built follows Android's own keyboard (LatinIME, Apache License 2.0, The Android Open Source Project): how wide which key is, that what counts for the finger is the whole cell without a gap
// and larger than the stone one sees, that a finger keeps its key until it's clearly over the next one, and how large and how long what is pressed is shown.
// It only shows, and says which key a finger means. What a key does and sends is in typing.js. Nothing here remembers or writes down what is typed.
import {el} from "./dom.js"
import {stone, TONE, GLOW, RED, abgr, mortar} from "./stone.js"
import {soft} from "./paint.js"
import {paint as sign} from "./bones.js"
import {watch, on, pressed, let_go, burns} from "./key.js"
export const ROOM = 30, W = 248          // dots across, five by five each, as everywhere. ROOM: so many above the board, where what is pressed in the topmost row comes up
const CODE = {esc: 1, back: 14, tab: 15, enter: 28, ctrl: 29, shift: 42, alt: 56, space: 57, win: 125, ",": 51, ".": 52}
"1234567890".split("").forEach((k, i) => (CODE[k] = 2 + i)); [["qwertyuiop", 16], ["asdfghjkl", 30], ["zxcvbnm", 44]].forEach(([r, n]) => r.split("").forEach((k, i) => (CODE[k] = n + i))); for (let i = 1; i < 13; i++) CODE["f" + i] = i < 11 ? 58 + i : 76 + i
// A special character goes over as text. With Ctrl, Alt or Windows on it's a key, the one it has on a US keyboard: [code, with Shift]
const SIGN = Object.fromEntries("!2 @3 #4 $5 %6 ^7 &8 *9 (10 )11 _12 +13 {26 }27 :39 \"40 ~41 |43 <51 >52 ?53".split(" ").map(q => [q[0], [+q.slice(1), true]]).concat("-12 =13 [26 ]27 ;39 '40 `41 \\43 /53".split(" ").map(q => [q[0], [+q.slice(1), false]])))
const HOLD = ["shift", "ctrl", "alt", "win"], PLAIN = {esc: "ESC", tab: "TAB", ctrl: "CTRL", alt: "ALT", signs: "@#?", abc: "ABC"}
const kind = id => (HOLD.includes(id) ? "hold" : id === "signs" || id === "abc" ? "page" : id === "android" || id === "away" ? "own" : CODE[id] ? "key" : "sign")
// Rows from the top: how high, then its keys with their widths. A number alone is left free, and the key beside it takes it over for the finger
const even = (s, w) => s.split("").map(k => [k, w]), F = (a, b, w) => Array.from({length: b - a + 1}, (_, i) => ["f" + (a + i), w])
const P = 24.8, Q = 248 / 11, TOPS = [[22, [["esc", 23], ...F(1, 4, 18.6), 1, ...F(5, 8, 18.6), 1, ...F(9, 12, 18.6)]], [25, even("1234567890", P)]]
const TOP11 = [[22, [...F(1, 4, 20.3), 2.2, ...F(5, 8, 20.3), 2.2, ...F(9, 12, 20.3)]], [25, [["esc", Q], ...even("1234567890", Q)]]], LAST = page => [[page, 27], ["ctrl", 29], ["win", 22], ["alt", 25], ["space", 77], ["tab", 25], ["android", 21], ["away", 22]]
export const PLANS = {
  // ten across: Android's own, with the digits and the F keys on top of it
  ten: {signs: [...TOPS, [29, even("@#$%&-+()/", P)], [29, even("*\"':;!?=_\\", P)], [29, [...even("[]{}<>^~`|", 21.1), ["back", 37]]], [30, [["abc", 26], ["ctrl", 25], ["win", 21], ["alt", 22], [",", 18], ["space", 36], ["android", 22], [".", 18], ["tab", 23], ["enter", 37]]]],
    abc: [...TOPS, [29, even("qwertyuiop", P)], [29, [P / 2, ...even("asdfghjkl", P), P / 2]], [29, [["shift", 37.2], ...even("zxcvbnm", P), ["back", 37.2]]], [30, [["signs", 26], ["ctrl", 25], ["win", 21], ["alt", 22], [",", 18], ["space", 58], [".", 18], ["tab", 23], ["enter", 37]]]]},
  // eleven across: Enter at the end of its row and Backspace above it, as on the PC's own, comma and point beside the M, a longer space
  eleven: {abc: [...TOP11, [29, [...even("qwertyuiop", Q), ["back", Q]]], [29, [Q / 2, ...even("asdfghjkl", Q), ["enter", Q * 1.5]]], [29, [["shift", Q * 1.5], ...even("zxcvbnm", Q), [",", Q * 1.25], [".", Q * 1.25]]], [30, LAST("signs")]], signs: [...TOP11, [29, [...even("@#$%&-+()/", Q), ["back", Q]]], [29, [...even("*\"':;!?=_\\", 21.4), ["enter", 34]]], [29, even("[]{}<>^~`|,.", 248 / 12)], [30, LAST("abc")]]},
  // five rows: the digits are held on the upper letters, and a strip for the finger stays above them
  five: {strip: 30, abc: [[21, [["esc", 23], ...F(1, 4, 18.6), 1, ...F(5, 8, 18.6), 1, ...F(9, 12, 18.6)]], [29, even("qwertyuiop", P)], [28, [P / 2, ...even("asdfghjkl", P), P / 2]], [28, [["shift", 37.2], ...even("zxcvbnm", P), ["back", 37.2]]], [28, [["signs", 26], ["ctrl", 25], ["win", 21], ["alt", 22], [",", 18], ["space", 58], [".", 18], ["tab", 23], ["enter", 37]]]]}}
// Where each key lies: x, y, w, h is what counts for the finger (no gaps, to the edge), and in it stands the stone
export function lay(plan, page = "abc") {
  const p = PLANS[plan], out = []; let y = ROOM + (p.strip || 0) + 1
  for (const [h, row] of p[page]) { let x = 0; const keys = []; for (const k of row) { if (typeof k === "number") { x += k; continue } const a = Math.round(x), b = Math.round(x += k[1]); keys.push({id: k[0], kind: kind(k[0]), code: CODE[k[0]] ?? SIGN[k[0]]?.[0], shift: !!SIGN[k[0]]?.[1], text: SIGN[k[0]] ? k[0] : "", again: !!CODE[k[0]] && !HOLD.includes(k[0]), sx: a, sy: y, sw: b - a, sh: h}) }
    keys.forEach((k, i) => { const l = i ? Math.round((keys[i - 1].sx + keys[i - 1].sw + k.sx) / 2) : 0, r = i + 1 < keys.length ? Math.round((k.sx + k.sw + keys[i + 1].sx) / 2) : W; Object.assign(k, {x: l, y, w: r - l, h, n: out.length}); out.push(k) }); y += h }
  return {keys: out, w: W, h: y + 1, top: ROOM + (p.strip || 0)}
}
// Which key a point means, in dots. had: the one this finger is on already, it keeps it until it's two dots and a half over the edge (8 dp, as in LatinIME)
export const at = (l, x, y, had) => { if (had) { const k = l.keys.find(q => q.id === had), m = 3.7; if (k && x > k.x - m && x < k.x + k.w + m && y > k.y - m && y < k.y + k.h + m) return k.id } if (y < l.top) return null; let best = null, far = 1e9; for (const k of l.keys) { const dx = Math.max(k.x - x, 0, x - k.x - k.w), dy = Math.max(k.y - y, 0, y - k.y - k.h), d = dx * dx + dy * dy; if (d < far) { far = d; best = k.id } } return best }
// ---- what it looks like
const SIDE = 3, TYPES = k => k.id === "space" || k.id.length === 1          // what types something is a warm stone, what does something a cold one
// Which stone of the many: a calm one, so none looks as if it were meant. Only here and there a corner is gone, and never where the letter is. No hollow in its face either: beside a letter that's a point, and on an empty stone it's dirt
const chosen = new Map(), calm = (w, h, seed, base) => { const name = [w, h, seed, base].join(); if (chosen.has(name)) return chosen.get(name); let id = seed; for (let n = 0; n < 90; n++) { id = seed + n * 41; const s = stone(w, h, id, {base}), more = s.reduce((a, v, i) => a + (i > 2 * w && i % w > 1 && i % w < w - 2 && i < s.length - w && v >= 0 && v !== Math.round(base)), 0) / s.length, gone = s.reduce((a, v) => a + (v < 0), 0); if (more < .004 && gone < (seed % 6 ? 9 : 15) && !s.some((v, i) => v >= 0 && v < base - 1.5 && i % w > 2 && i % w < w - 3 && i > 2 * w && i < s.length - 2 * w)) break } chosen.set(name, id); return id }
export class Picture {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); this.is = new Uint8Array(w * h) }          // is: 0 joint, 1 face, 2 letter, 3 the edge of a stone
  put(x, y, c, is = 1) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) { this.d[y * this.w + x] = c; this.is[y * this.w + x] = is } }
  // a picture of dots laid over this one
  // (q.d is made anew each time it's asked for: once is enough)
  lay(q, x, y) { const d = q.d; for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const c = d[j * q.w + i]; if (c) this.put(x + i, y + j, c, 2) } }
}
// One key: the stone, and on it the sign out of bone as key.js has just painted it: {w, h, d, s: how many dots deep, heat: 0 to 1}. The stone goes as deep as its letter
const place = (k, q) => [k.sx + Math.floor((k.sw - 1 - q.w) / 2), k.sy + Math.round((k.sh - 1 - SIDE - q.h) / 2)]
function key(p, k, q) {
  const deep = Math.min(SIDE, q?.s || 0), w = k.sw - 1, h = k.sh - 1 - SIDE, x = k.sx, y = k.sy + deep, base = k.base || (TYPES(k) ? 4.7 : 3.9), id = calm(w, h, k.n * 7 + k.id.charCodeAt(0), base)
  for (let j = 0; j < k.sh - 1; j++) for (let i = 0; i < w; i++) if (j < deep) p.put(x + i, k.sy + j, TONE[0], 0); else if (j >= h + deep - 2) p.put(x + i, k.sy + j, TONE[i === 0 || i === w - 1 || j === k.sh - 2 ? 1 : i < w * .4 && j === h ? 4 : 3], 3)          // its side, seen from above
  stone(w, h, id, {base: base - (deep ? .8 : 0)}).forEach((v, n) => { const i = n % w, j = (n - i) / w; if (v < 0) { if (j < h / 2) p.put(x + i, y + j, TONE[0], 0) } else p.put(x + i, y + j, TONE[v], v > base ? 3 : 1) }); if (q?.d) p.lay(q, ...place(k, q))
}
// Fire behind a wall, as in the real one (reference/top, lava and embers): brightest deep in the gap, never one line of one colour, and it swims. It comes from below and from inside, so the sides of
// the stones above, which look down, take most of it, those left and right only their edge, and what looks up stays dark. A finger's width away it's gone
// heat, 0 to 1, comes from the clock of the signs (key.js): that one sees to it that quick presses don't flash, so nothing here goes on or off by itself
// Two that burn side by side have one joint between them: there the brighter one is seen, or the darker would put it out and it would flicker
const light = c => .3 * (c & 255) + .59 * (c >> 8 & 255) + .11 * (c >> 16 & 255), burning = {}
function shine(p, k, head, heat) {
  if (heat < .04) return
  const glowing = burning[head] ||= new Set([...GLOW[head], ...RED[head]]), glows = c => glowing.has(c), G = GLOW[head], R = RED[head], x0 = k.sx - 1, x1 = k.sx + k.sw - 1, y0 = k.sy - 1, y1 = k.sy + k.sh - 1, deep = 2, set = (x, y, c, only) => { const i = y * p.w + x; if (x >= 0 && y >= 0 && x < p.w && y < p.h && (only == null || p.is[i] === only) && p.is[i] !== 2 && !(glows(p.d[i]) && light(p.d[i]) > light(c))) p.d[i] = c }
  const glow = (x, y) => (soft(x * .23 + k.n * 9, y * .23 + 4) * .75 + soft(x * .6, y * .6 + k.n) * .4) * (.35 + .65 * heat) - .22 * (1 - heat), fire = v => (v > .82 ? G[3] : v > .6 ? G[2] : v > .4 ? G[1] : v > .12 ? G[0] : TONE[0])
  for (let x = x0; x <= x1; x++) { const u = glow(x, y0), mid = 1 - Math.abs((x - (x0 + x1) / 2) / (x1 - x0)) * .7
    for (let j = 0; j < deep; j++) set(x, y0 + 1 + j, j ? (u > .7 ? G[2] : u > .4 ? G[1] : u > .1 ? G[0] : TONE[0]) : fire(u + .22 * mid), null); set(x, y0, u > .42 ? G[2] : u > .16 ? G[1] : R[1]); for (let j = 1; j <= SIDE + 2; j++) set(x, y0 - j, R[Math.max(0, Math.min(4, Math.round((3.9 * mid + u - .4) * (.3 + .7 * heat) - j * .8)))], 3) }
  for (let y = y0; y <= y1; y++) for (const [x, way] of [[x0, -1], [x1, 1]]) { const u = (y - y0) / (y1 - y0), v = glow(x + 70 * way, y) * (1.15 - 1.5 * u) + (u > .9 ? .25 * heat : 0); if (v > .12) set(x, y, fire(v)); if (v > .3) set(x + way, y, R[v > .6 ? 3 : 2]); if (v > .55) set(x + 2 * way, y, R[2]); if (v > .3) set(x - way, y, R[v > .6 ? 3 : 2]) }
}
// Twice as large and still in the same small dots: a corner is filled where two sides meet (Scale2x, an old rule for drawings out of points)
export const twice = q => { const at = (x, y) => (x < 0 || y < 0 || x >= q.w || y >= q.h ? 0 : q.d[y * q.w + x]), w = q.w * 2, d = new Uint32Array(w * q.h * 2); for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const e = at(x, y), u = at(x, y - 1), n = at(x, y + 1), l = at(x - 1, y), r = at(x + 1, y), i = 2 * y * w + 2 * x, f = (a, b, c, g) => (a === b && a !== c && b !== g ? a : e); d[i] = f(l, u, n, r); d[i + 1] = f(u, r, l, n); d[i + w] = f(n, l, r, u); d[i + w + 1] = f(r, n, u, l) } return {w, h: q.h * 2, d} }
// What is pressed, twice as large, on a stone that has come out of the wall above the thumb. Only for what isn't wider than a thumb anyway
const LARGE = k => k.id.length === 1 || /^f\d/.test(k.id)
// It's there to be read, so it isn't the burning one but clean bone, lighter than on its key: what burns is the key below. Trimmed to its dots, without the dark round them
const bright = new Map(), LIGHT = ["fff8e6", "f1e0c4", "c4ad90"].map(abgr)
const trimmed = id => {
  const q = sign("k:" + id), of = q.d, on = []; let x0 = 99, y0 = 99, x1 = 0, y1 = 0
  for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const c = of[y * q.w + x], l = .3 * (c & 255) + .59 * (c >> 8 & 255) + .11 * (c >> 16 & 255); if (l < 40) continue; on.push([x, y, LIGHT[l > 165 ? 0 : l > 105 ? 1 : 2]]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint32Array(w * h); for (const [x, y, c] of on) d[(y - y0) * w + x - x0] = c; return {w, h, d}
}
// F and its number: out of the large letters side by side, for the small ones don't get better by being doubled
const beside = q => { const w = q.reduce((a, o) => a + o.w + 2, -2), h = Math.max(...q.map(o => o.h)), d = new Uint32Array(w * h); let x = 0; for (const o of q) { for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) d[j * w + x + i] = o.d[j * o.w + i]; x += o.w + 2 } return {w, h, d} }
const read = id => { if (!bright.has(id)) bright.set(id, id.length > 1 ? beside([...id].map(trimmed)) : twice(trimmed(id))); return bright.get(id) }
// Where it lies. Three dots stay free below it, there the fire is seen and the thumb's tip doesn't reach the letter
const plate = k => { const r = read(k.id), w = Math.max(k.sw + 5, r.w + 8), h = Math.max(24, r.h + 9); return {r, w, h, x: Math.max(1, Math.min(W - w - 1, Math.round(k.sx + k.sw / 2 - w / 2))), y: k.sy - h - 2} }
function shows(p, k, q, head) {
  const {r, w, h, x, y} = plate(k)
  for (let j = -2; j < h + 1; j++) for (let i = -2; i < w + 2; i++) p.put(x + i, y + j, TONE[0], 0)
  stone(w, h - 3, calm(w, h - 3, 900 + k.n, 5), {base: 5, out: 1}).forEach((v, n) => { const i = n % w, j = (n - i) / w; if (v >= 0) p.put(x + i, y + j, TONE[Math.min(6, v)], 1) })
  for (let i = 1; i < w - 1; i++) { const v = (soft((x + i) * .25, k.n * 5) + .5 * (1 - Math.abs(i / w - .5) * 2)) * (.4 + .6 * q.heat); for (let j = 0; j < 3; j++) p.put(x + i, y + h - 3 + j, RED[head][Math.max(0, Math.min(4, Math.round(v * 2.4 + j * .9)))], 1) }
  const X = x + Math.round((w - r.w) / 2), Y = y + Math.round((h - 3 - r.h) / 2); for (const pass of [0, 1]) for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) { const c = r.d[j * r.w + i]; if (!c) continue; if (pass) p.put(X + i, Y + j, c, 2); else for (const [a, e] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, 2]]) p.put(X + i + a, Y + j + e, TONE[0], 2) }
}
// One large stone over so many whole rows of letters, from the first one down. A sentence stands on it
const slabOf = (l, n) => { const r = [...new Set(l.keys.map(k => k.sy))], a = l.keys.find(k => k.sy === r[2]), b = l.keys.find(k => k.sy === r[1 + n]); return {x: 0, y: a.sy, w: W, h: b.sy + b.sh - a.sy} }
function covers(p, l, n) {
  const s = slabOf(l, n), w = s.w - 1, h = s.h - 1 - SIDE; for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) p.put(i, s.y + j, TONE[j > h - 3 && j < s.h - 1 && i < w ? (i && i < w - 1 && j < s.h - 2 ? 3 : 1) : 0], j > h - 3 ? 3 : 0)
  stone(w, h, calm(w, h, 77, 4.7), {base: 4.7}).forEach((v, i) => { if (v >= 0) p.put(i % w, s.y + (i - i % w) / w, TONE[v], 1) })
}
// The wall behind the stones, and all of them as they are. signs: {id: a picture of its sign}, what's missing is at rest. large: the ids that are shown above the thumb
const at_rest = (k, head) => sign("k:" + k.id, {fire: head})
export function picture({plan = "eleven", page = "abc", head = "box", signs = {}, large = [], slab = 0} = {}) {
  const l = lay(plan, page), p = new Picture(l.w, l.h); for (let y = l.top - 1; y < l.h; y++) for (let x = 0; x < l.w; x++) p.put(x, y, TONE[mortar(x, y)], 0)
  // where a row begins further in, half a brick of the wall fills it, in the dark. A finger there means the key beside it
  for (const k of l.keys) if (k.x === 0 && k.sx > 6) key(p, {id: "wall", n: k.n, sx: 0, sy: k.sy, sw: k.sx, sh: k.sh, base: 2.9})
  for (const k of l.keys) key(p, k, signs[k.id] || at_rest(k, head)); for (const k of l.keys) if (signs[k.id]) shine(p, k, head, signs[k.id].heat); for (const id of large) { const k = l.keys.find(q => q.id === id); if (LARGE(k)) shows(p, k, signs[id], head) } if (slab) covers(p, l, slab); return p
}
// ---- the lid on all light. Nothing bright may flash more than three times a second in one place, that can hurt people (tests/legion-app.d/board-light.mjs counts it the same way). A flash is once up and once down by more than a tenth of white,
// in any window of 5 by 5 dots. So before a picture is shown it's looked at: would a seventh change come within a second in one of its windows, then that piece stays as it is a moment longer. It's rare, but it holds whatever is typed
const LIN = Float32Array.from({length: 256}, (_, v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), CHANGES = 6, SECOND = 1040
class Lid {
  // far: how bright each window was at its farthest, way: whether it went up or down last, at: when its last six changes were
  constructor(w, h) { this.w = w; this.h = h; this.far = new Float32Array(w * h).fill(-1); this.way = new Int8Array(w * h); this.at = new Float64Array(w * h * CHANGES).fill(-1e9); this.next = new Uint8Array(w * h) }
  // d: the picture as it would be, [x0, y0, x1, y1]: the piece of it that's new. free: it's shown in any case and only written down. Gives whether it's shown
  lets([x0, y0, x1, y1], d, t, free) {
    x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(this.w, x1 + 4); y1 = Math.min(this.h, y1 + 4); const {far, way, at, next} = this, w = x1 - x0 + 1, S = new Float32Array(w * (y1 - y0 + 1)), new_ = []
    for (let y = y0; y < y1; y++) for (let x = x0, r = 0, i = (y - y0 + 1) * w + 1; x < x1; x++, i++) { const c = d[y * this.w + x]; r += .2126 * LIN[c & 255] + .7152 * LIN[c >> 8 & 255] + .0722 * LIN[c >> 16 & 255]; S[i] = S[i - w] + r }
    for (let y = y0; y < y1 - 4; y++) for (let x = x0; x < x1 - 4; x++) {
      const i = y * this.w + x, a = (y - y0) * w + x - x0, b = a + 5 * w, q = (S[b + 5] - S[a + 5] - S[b] + S[a]) / 25; if (far[i] < 0 || (way[i] < 0 ? q < far[i] : q > far[i])) new_.push(i, q, 0)
      else if (Math.abs(q - far[i]) > .1) { if (!free && t - at[i * CHANGES + next[i]] < SECOND) return false; new_.push(i, q, 1) }
    }
    for (let n = 0; n < new_.length; n += 3) { const i = new_[n], q = new_[n + 1]; if (new_[n + 2]) { way[i] = q > far[i] ? 1 : -1; at[i * CHANGES + next[i]] = t; next[i] = (next[i] + 1) % CHANGES } far[i] = q } return true
  }
}
// ---- the board in the page. It's told what is pressed, the signs' own clock (key.js) says how each looks just now, and only those pieces of the canvas are written again
const name = id => "k:" + id
export class Board {
  constructor(host, {plan = "eleven", head = "box"} = {}) { this.plan = plan; this.head = head; this.now = new Set(); this.on = {}; this.signs = new Map(); this.up_ = new Set(); this.lit = []; this.left = {}; this.gone = false; this.c = el("canvas", {class: "pt"}); this.box = el("div", {class: "board"}, this.c); host.append(this.box); this.unwatch = watch(all => this.steps(all)); burns(head); this.page("abc") }
  // Nobody needs it any more: it lets go of everything and hears of nothing from then on
  ends() { this.clear(); this.unwatch(); clearTimeout(this.again); this.box.remove() }
  // The key at this point, in CSS pixels of the page. had: the one this finger is on already
  at(x, y, had) { const r = this.box.getBoundingClientRect(), u = r.width / W; return at(this.l, (x - r.left) / u, (y - r.bottom) / u + this.l.h, had) }
  key(id) { return this.l.keys.find(k => k.id === id) }
  down(id) { if (this.gone || this.now.has(id)) return; this.now.add(id); pressed(name(id), true, 0, this.raises(id)) }
  // The large letter above the thumb. The next key takes away those that no finger is on any more, or they'd hide just the keys one wants next; the newest lies on top.
  // Nothing bright may flash more than three times a second in one place (tests/legion-app.d/board-light.mjs counts), and neighbours typed quickly put theirs into the same one. A key that's pressed flashes twice by itself,
  // a large letter over it once more. So for every key it would cover it's counted what was there within the last second, and if it's too much there's none, only the key burns. Nor is there for whoever types more than six a second: nobody looks at it then.
  // Gives whether the key had better burn evenly this time, without flaring up and going out: it does when a large letter has just lain over it
  raises(id) {
    const t = performance.now(), k = this.key(id), had = this.up_.has(id); this.lit = this.lit.filter(q => t - q.t < 1200); const even = this.lit.some(q => q.under?.includes(id)); for (const n of [...this.up_]) if (!this.now.has(n)) this.up_.delete(n)
    if (LARGE(k)) { const {x, y, w, h} = plate(k), under = this.l.keys.filter(q => q.sy < y + h && y < q.sy + q.sh && q.sx + 5 < x + w && x < q.sx + q.sw - 5).map(q => q.id), been = n => this.lit.reduce((a, q) => a + (q.id === n ? 2 : q.under?.includes(n) ? 1 : 0), 0)
      this.up_.delete(id); if (had || under.every(n => been(n) < 2) && this.lit.filter(q => q.id && t - q.t < 1000).length < 6) { this.up_.add(id); if (!had) this.lit.push({t, under}) } }
    this.lit.push({t, id}); return even
  }
  up(id) { if (this.now.delete(id)) { this.left[id] = performance.now(); let_go(name(id)) } }
  // {shift, ctrl, alt, win}: "" off, "once", "held", "stays"
  holds(h) { for (const [id, how] of Object.entries(h)) if ((this.on[id] || "") !== how) { this.on[id] = how; on(name(id), how) } }
  page(n) { for (const id of [...this.now]) this.up(id); this.is = n; this.l = lay(this.plan, n); this.fresh() }
  // A sentence is to be read over the keys: one stone lies over the row of Q, or over that of A as well, n rows. 0 takes it away. Gives where it lies, in CSS pixels from the board's upper edge
  slab(n) { if ((this.over || 0) !== n) { this.over = n; this.fresh() } const s = slabOf(this.l, n || 1), u = this.box.getBoundingClientRect().width / W; return {top: (s.y - this.l.top) * u, height: (s.h - SIDE) * u} }
  fresh() { this.rest = picture({plan: this.plan, page: this.is, head: this.head, slab: this.over}); this.c.width = this.rest.w; this.c.height = this.rest.h; this.g = this.c.getContext("2d"); this.img = new ImageData(this.rest.w, this.rest.h); this.p = new Picture(this.rest.w, this.rest.h); this.was = [[0, 0, this.rest.w, this.rest.h]]; if (this.lid?.h !== this.rest.h) this.lid = new Lid(this.rest.w, this.rest.h); this.paint(true) }
  // The line broke: dull, and nothing burns
  dead(yes) { if (this.gone === yes) return; this.clear(); this.gone = yes; this.box.classList.toggle("dead", yes) }
  clear() { for (const id of [...this.now]) this.up(id); this.holds({shift: "", ctrl: "", alt: "", win: ""}) }
  burns(head) { burns(head); if (head !== this.head) { this.head = head; this.fresh() } }
  steps(all) { let mine = false; for (const [n, q] of all) if (n.startsWith("k:")) { const id = n.slice(2); mine = true; if (q.rest) this.signs.delete(id); else this.signs.set(id, q) } if (mine) this.paint() }
  // What is pressed is shown above the thumb for as long as it's down, and then until it has cooled, for half a second at most, or the next key comes: put away with the finger it would flash with every quick press
  // free: the page is another one, that's shown in any case
  paint(free) {
    const {p, rest, l, signs} = this, hot = this.over ? [] : l.keys.filter(k => signs.has(k.id)), box = k => [Math.max(0, k.sx - 14), Math.max(0, k.sy - 41), Math.min(p.w, k.sx + k.sw + 14), Math.min(p.h, k.sy + k.sh + 4)], next = hot.map(box), all = [...this.was, ...next], out = new Uint32Array(this.img.data.buffer); this.was = next
    for (const [x0, y0, x1, y1] of all) for (let y = y0; y < y1; y++) { const i = y * p.w; p.d.set(rest.d.subarray(i + x0, i + x1), i + x0); p.is.set(rest.is.subarray(i + x0, i + x1), i + x0) }
    for (const id of [...this.up_]) if (!this.now.has(id) && !(signs.get(id)?.heat > .35 && performance.now() - this.left[id] < 450)) this.up_.delete(id)
    for (const k of hot) key(p, k, signs.get(k.id)); for (const k of hot) shine(p, k, this.head, signs.get(k.id).heat); for (const id of this.up_) { const k = hot.find(q => q.id === id); if (k) shows(p, k, signs.get(id), this.head) }
    // pieces that lie so close that one window sees both are one piece
    const parts = []; for (let b of all) { for (let i; (i = parts.findIndex(q => q[0] < b[2] + 5 && b[0] < q[2] + 5 && q[1] < b[3] + 5 && b[1] < q[3] + 5)) >= 0;) { const [q] = parts.splice(i, 1); b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] } parts.push(b) }
    clearTimeout(this.again); let held = false
    for (const b of parts) { const [x0, y0, x1, y1] = b, shown = this.lid.lets(b, p.d, performance.now(), free === true), from = shown ? p.d : out, to = shown ? out : p.d; for (let y = y0; y < y1; y++) { const i = y * p.w; to.set(from.subarray(i + x0, i + x1), i + x0) } if (shown) this.g.putImageData(this.img, 0, 0, x0, y0, x1 - x0, y1 - y0); else { held = true; this.was.push(b) } }
    if (held) this.again = setTimeout(() => this.paint(), 40)
  }
}
