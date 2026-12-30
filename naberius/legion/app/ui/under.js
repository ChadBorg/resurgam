// His arm when it only carries: the elbow stands on the arm of the chair and the hand holds the book from below. Upper arm to forearm four to three, as when he's on his feet.
// The sleeve is a drawing of its own here, with its weight at the shoulder, one dent above the elbow, and a forearm that gets slimmer and rises towards the hand. Measured as in body.js: the arm on the right of the picture, x outwards, 0,0 on the floor between his feet
import {MAT as M, Sheet} from "./paint.js"
import {elbow as solved} from "./sleeve.js"
import {WRIST} from "./wrist.js"
import {gash, magic} from "./tears.js"
export const RESTING = {on: true}                           // off: everything is drawn as it was before
const {hypot, acos, atan2, cos, sin, max, min, PI} = Math, S = [41, -75.6], UPPER = 36, FORE = 27
const unit = (x, y) => { const l = hypot(x, y) || 1; return [x / l, y / l] }, go = (p, d, k, e = [0, 0], j = 0) => [p[0] + d[0] * k + e[0] * j, p[1] + d[1] * k + e[1] * j]
// Where everything is, for one elbow and one wrist
function shape([ex, ey], [wx, wy], b = 0) {
  const s = [S[0], S[1] - b], E = [ex, ey], W = [wx, wy], u = unit(E[0] - s[0], E[1] - s[1]), n = [u[1], -u[0]], f = unit(W[0] - E[0], W[1] - E[1]), m = [f[1], -f[0]]          // n: outwards from the upper arm. m: downwards from the forearm
  return {s, E, W, u, n, f, m}
}
// Where a forearm lies before its own upper arm it has an edge of its own, from the cuff to just before the elbow, and behind it its shadow lies on the sleeve. side: 1 the shadow lies to the left of the way from top to low, -1 to the right
function before(t, top, low, side, short = false) {          // short: so little of the forearm looks out below the cuff that its light edge would only be a tick. Then the shadow does it
  const way = unit(low[0] - top[0], low[1] - top[1]), out = [-way[1] * side, way[0] * side], far = hypot(low[0] - top[0], low[1] - top[1]) * t.z, seen = new Set()
  for (const [from, m, lift, end] of [[3, M.coat, -3.4, .55], [2, M.coat, -4, .8], [1, M.coat, -4.4, .94], ...(short ? [[0, M.coat, -4.4, 1]] : [[0, M.rim, 0, 1]])]) for (let k = 0; k <= far * 2 * end; k++) { const v = k / far / 2, [x, y] = go(top, way, v * far / t.z, out, from / t.z), X = Math.floor(x * t.z + t.ox), Y = Math.floor(y * t.z + t.oy), id = `${from} ${X} ${Y}`; if (seen.has(id) || !t.has(X, Y) || side < 0 && m === M.coat && t.data[(Y * t.w + X) * 4] === M.rim) continue; seen.add(id); t.put(X, Y, m, m === M.rim ? out[0] : 0, m === M.rim ? out[1] : 0, lift) }
}
// Round the elbow, from the outside of the upper arm to the underside of the forearm, in even steps. Bent as far as it goes the two are nearly opposite, and halving between them would cut the elbow off square
const turning = (n, m) => { const from = atan2(n[1], n[0]), by = ((atan2(m[1], m[0]) - from) % (2 * PI) + 2 * PI) % (2 * PI); return [.12, .28, .44, .6, .76, .9].map(k => [cos(from + by * k), sin(from + by * k)]) }
export function sleeve({elbow, wrist, b = 0, gives = b, wood = false, edge = false, cut = 0, shade = false, torn = null}) {          // torn: the hole the sting of his glove has left in that sleeve, tears.js. shade: the cuff's shadow lies on the sleeve below it. cut: how many dots before the wrist it ends, see wrist.js. gives: how far his breath lifts the shoulder, and with it the dent above the elbow opens and closes
  const t = new Sheet(84, 84, -14, 102), {s: A, E, W, u, n, f, m} = shape(elbow, wrist, b), long = hypot(W[0] - E[0], W[1] - E[1]), high = hypot(E[0] - A[0], E[1] - A[1]), shut = max(0, min(1, (-u[0] * f[0] - u[1] * f[1] - .25) / .4)), z = 1 - .2 * shut          // shut: the arm is bent far more than a right angle. Then the elbow is a point under tight cloth
  const cap = [[25, -87.4 - b], [31, -88 - b], [38, -87.2 - b], [44.6, -85 - b], [50, -81 - b]]
  const tip = cut ? go(W, f, cut) : W, whole = edge && tip[1] < E[1] - 25.5 && (tip[0] - E[0]) * n[0] + (tip[1] - E[1]) * n[1] > -6, full = whole ? some((E[0] - 50) / 5, 0, 2.6) : 0          // full: folded that far and held outwards, the upper arm swells beside the forearm
  const outer = [go(A, n, 12.2 - shut + full * .6, u, high * .16), go(A, n, 12.8 - 1.4 * shut + full, u, high * .32), go(A, n, 11.8 - 1.2 * shut + full, u, high * .48), go(E, n, 8.4 + full, u, -12), go(E, n, 6.3 + full * .7 + 1.2 * shut + .8 * max(-1, min(1, gives - 1)), u, -9), go(E, n, 7.4, u, -5.6), go(E, n, 7.9 * z, u, -1.5)]
  const round = edge ? turning(n, m).map((v, i) => go(E, v, (8 + i * .15) * z)) : [[.35, 8], [.6, 8.4], [.85, 8.9]].map(([k, r]) => go(E, unit(n[0] * (1 - k) + m[0] * k, n[1] * (1 - k) + m[1] * k), r * z))
  const below = [go(E, m, 9.3 * z, f, 1.5), go(E, m, 9.2 * z, f, long * .2), go(E, m, 8 * z, f, long * .42), go(E, m, 6.5, f, long * .62), go(W, m, 5.2, f, -4), go(W, m, 5)], above = [go(W, m, -6), go(W, m, -6.4, f, -7)]
  const crook = go(go(E, n, -8.4), u, -9), inner = [go(crook, f, 4, u, .6), go(crook, f, 1.2, u, -1), go(crook, u, -4.4), go(A, n, -8.6, u, 11)]
  if (wood) t.poly([go(E, n, 10.4, u, 0), go(E, n, 9, u, 6), go(E, m, 11.4, n, 3), go(E, m, 11.4, f, 7), go(E, m, 6, f, 7), go(E, n, 6)], M.wood, {flat: true, lift: -4})
  t.poly([go(crook, u, -11), go(crook, f, 13), go(W, m, -4), go(E, n, -4)], M.coat, {flat: true, lift: -5})          // the hollow of the arm is dark
  let tear; t.group(() => {
    t.poly([...cap, ...outer, ...round, ...below, ...above, ...inner, [30, -65 - b], [25, -74 - b]], M.coat, {puff: 8})
    if (whole) t.poly([go(E, m, 8 * z), go(E, m, 8.4 * z, f, long * .2), go(E, m, 7.6, f, long * .5), go(W, m, 7, f, -4), go(W, m, 7), go(W, m, -7), go(W, m, -7, f, -5), go(E, m, -6.6, f, long * .4), go(E, m, -5, f, 1)], M.coat, {puff: 8})          // the hand is as high as his shoulder: the forearm stands before the whole upper arm
    const fold = (a, c, w, bow = 0) => { const l = hypot(c[0] - a[0], c[1] - a[1]), v = unit(c[0] - a[0], c[1] - a[1]), o = v[0] < 0 ? [-v[1], v[0]] : [v[1], -v[0]], at = (k, j) => go(a, v, l * k, o, j + bow * 4 * k * (1 - k)); t.poly([at(.22, 1.1 * w), at(.6, 1.9 * w), at(1, .5), at(.6, .2)], M.coat, {flat: true, lift: .7}); t.poly([at(0, -w), at(0, .9 * w), at(.5, .7 * w), at(1, .3), at(1, -.3), at(.5, -.6 * w)], M.coat, {flat: true, lift: -2}) }          // a dark wedge, and above it the edge of the cloth that catches the light
    fold([31, -68 - b], go(A, n, 5, u, -1), 1, .6); fold([32, -66 - b], go(A, n, 5.6, u, 7), 1, .3)          // it pulls at the armpit
    fold(go(crook, u, -2), go(crook, n, 8, u, -12), 1.1, -.6); fold(crook, whole ? go(crook, n, 7.5, u, 6) : go(crook, n, 12.4, u, 3.4), 1.5, .8); fold(go(crook, f, 1, u, 1), go(crook, n, 5.6, u, 11.6), 1.2, .8)          // pushed together in the crook, and from there it fans out round the elbow
    if (!shut) fold(go(E, n, 8, u, -9.6), go(E, n, 3.4, u, -10.6), .9)          // the dent
    t.line([[30, -88 - b], [32.6, -81 - b], [31.6, -73 - b], [30, -65 - b]], 1, M.coat, {lift: -2}); if (torn) tear = gash(t, {A, u, n, E, f}, torn, fold)
  })
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) { const i = (y * t.w + x) * 4; if (t.data[i] !== M.rim || !t.data[i + 3]) continue; const X = (x - t.ox + .5) / t.z, Y = (y - t.oy + .5) / t.z; if (X < 33 && Y < -66 - b) t.data.fill(0, i, i + 4); else if (Y > -68 - b && Y < E[1] && X < crook[0] + (whole ? 4 : 1) && X > crook[0] - 13) t.put(x, y, M.coat, 0, 0, -5) }          // no edge where it grows out of the coat, and a dark one inside
  if (shade) for (const [u, w, lift] of [[-9.4, 8, -4.4], [-10.4, 7.4, -3.4]]) for (let k = -w; k <= w; k += .5) { const [x, y] = go(W, m, k, f, u), X = Math.floor(x * t.z + t.ox), Y = Math.floor(y * t.z + t.oy); if (t.has(X, Y) && t.data[(Y * t.w + X) * 4] === M.coat) t.put(X, Y, M.coat, 0, 0, lift) }
  if (edge) before(t, go(W, m, -7, f, -4), go(E, m, -3.6, f, long * .16), -1, WRIST.on && long < 26)
  if (tear) magic(t, tear)
  return t
}
// From the elbow on, once more, for what lies over his lap
export function onward(o) {
  const t = sleeve({...o, wood: false}), {E, u, n} = shape(o.elbow, o.wrist, o.b || 0), c = go(E, n, -8.4, u, -19), d = go(E, n, 9, u, -4)
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) { const X = (x - t.ox + .5) / t.z, Y = (y - t.oy + .5) / t.z; if ((d[0] - c[0]) * (Y - c[1]) - (d[1] - c[1]) * (X - c[0]) < 0) t.data.fill(0, (y * t.w + x) * 4, (y * t.w + x) * 4 + 4) }
  return t
}
// The elbow for a wrist: where it has to be with those two lengths, the outer one of the two places
const bent = W => { const x = W[0] - S[0], y = W[1] - S[1], d = max(UPPER - FORE + 4, min(UPPER + FORE - .5, hypot(x, y))), w = atan2(y, x), a = acos((UPPER ** 2 + d * d - FORE ** 2) / (2 * UPPER * d)); return [S[0] + UPPER * cos(w - a), S[1] + UPPER * sin(w - a)] }
// leads: he's on his way to the book or away from it, drawn as always, only his elbow is already going where it will be
const leads = a => a.what === "swing" && a.wrist[0] < 47 || a.what === "cramp" && a.wrist[0] < 57, mine = a => ["under", "grasp", "rests", "slide"].includes(a.what), FAST = 4
// On the shut book the hand lies higher up and the elbow hangs at his side, just inside the wood. As the hand slides along the front of the book the elbow gives way outwards, over the arm of the chair, so that there is always a forearm between elbow and cuff
const GIVES = [[23, 41, -40], [32, 47, -42], [42, 57, -45], [48, 63, -47]]          // where the hand is, and where the elbow is then
function place(a) {
  const [x, y] = a.wrist; if (a.what === "slide") return [63, -47]; if (leads(a)) return y > -60 ? [57, -47] : [46, -43]; if (a.what !== "rests") { const [u, v] = bent(a.wrist); return [min(62, u), v] } if (x < 24 && y > -66) return [37, -38]
  const i = max(0, GIVES.findLastIndex(g => g[0] <= x)), p = GIVES[i], q = GIVES[i + 1] || p, k = max(0, min(1, (x - p[0]) / (q[0] - p[0] || 1))); return [p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]
}
// ---- the hand up: at the staff, before his eyes, under the bat, with the letter. Then the elbow hangs down and outwards from the shoulder, and the forearm stands on it
const some = (k, a, b) => a + (b - a) * max(0, min(1, k)), CHAIR = {perch: [31, 23], edge: [32, 25], take: [31, 27], grip: [31, 27]}
function high(a, stands) {
  const [x, y] = a.wrist, at = (up, fore) => solved(S, a.wrist, false, up, fore)
  if (!stands) { const l = CHAIR[a.what]; if (!l) return null; const [u, v] = at(...l); return [u, min(v, -52)] }          // the arm of the chair is there
  if (a.what === "staff") return at(some((-63 - y) / 15, UPPER, 31), FORE)          // the higher he holds it, the more his upper arm points at us
  if (a.what === "lift") return x < 62 ? null : y > -56 ? [57, y > -45 ? -49 : -46] : at(UPPER, FORE)
  if (a.what !== "cramp" && a.what !== "edge" || y > -50) return null; const k = (x - 74) / 8; return at(some(k, UPPER, 28), some(k, FORE, 21))          // when he strikes, his arm goes out nearly straight, and it comes down as it always did
}
// Where the elbow of this arm belongs, and which drawing it gets: own, the one that carries; up, the one with the hand up; neither, he's only on his way there. null: it stays where the move has put it
// The right hand close before him: behind an ear, between his teeth, over a page. The elbow hangs in front of his side then and the forearm stands up from it
const close = a => /^(scratch|pinch|slide|turn)$/.test(a.what) && a.wrist[0] < (a.what === "pinch" ? 50 : 40)
const near = a => /^(swing|turn)$/.test(a.what) && a.wrist[0] < 50 && a.wrist[0] > 33
function wish(a, s, left, way = 0) {          // way: -1 his hand is on its way in to him, 1 out again
  if (!RESTING.on || !a || s.away) return null;
  if (left ? mine(a) : a.what === "rests") { if (s.stands == null) return {to: place(a), own: true} } else if (left && s.stands == null && leads(a)) return {to: place(a)}
  if (!left && s.stands == null && (close(a) || near(a) && s.armL?.what !== "rests")) return {to: near(a) ? a.what === "turn" ? [46, -45] : way < 0 ? [56, -45] : [60, -51] : a.what === "pinch" && a.wrist[0] > 32 ? [some((a.wrist[0] - 40) / 4, 50, 56), -47] : solved(S, a.wrist, false, 29, FORE), own: true, close: true}          // on the way in the elbow sets out before the hand gets there, and on the way out it goes home. With the hand at his mouth it goes outwards, or the upper arm would be hidden behind the forearm. Onto the shut book it goes the way it always went
  const to = s.stands != null && !left ? null : high(a, s.stands != null); return to && {to, up: true}
}
// The whole dot nearest to where it's going that isn't further than FAST from where it is
const nearer = ([x, y], [u, v], fast) => { let best = [x, y], far = 1e9; const n = Math.ceil(fast); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (i * i + j * j <= fast * fast) { const d = hypot(x + i - u, y + j - v); if (d < far - 1e-6) { far = d; best = [x + i, y + j] } } return best }
// Once a picture: the hand is quick, the elbow comes after it, never more than a few dots at a time. When he does something else with the hand it goes on until it has caught up, and then it's as it always was. Only in a blow (quick, set by the move that strikes) the elbow is as quick as the hand, never quicker, until the hand stands
const BOTH = [["armL", "elbow"], ["armR", "elbowR"]]
export function follows(s) {
  for (const [arm, key] of BOTH) {
    const a = s[arm]; if (!RESTING.on || !a || s.away || s.stands != null && !a.elbow) { s[key] = null; continue }
    if (a.quick && s.stands == null) { s[key] = {at: a.elbow.map(Math.round), late: false, hand: [...a.wrist], feet: false, way: 0}; continue }          // he swats at something from his chair: there the move itself says where the elbow is
    const e = s[key], hand = [...a.wrist], out = e ? hand[0] - e.hand[0] : 0, way = Math.abs(out) >= 1 ? Math.sign(out) : e?.way || 0, w = wish(a, s, arm === "armL", way), to = (w ? w.to : a.elbow).map(Math.round), feet = s.stands != null, went = e ? hypot(hand[0] - e.hand[0], hand[1] - e.hand[1]) : 0; if (a.quick && went <= FAST) a.quick = false          // the blow is over
    if (!e || !e.late && !w || e.feet !== feet && !w) { s[key] = {at: to, late: !!w, hand, feet, way}; continue }
    const at = nearer(e.at, to, a.quick ? max(FAST, went) : FAST); s[key] = {at, late: !!w || at[0] !== to[0] || at[1] !== to[1], hand, feet, way}
  }
}
// Over a page the hand lies level and the forearm stands: the cuff lies between the two, or the wrist would be bent at a right angle
const slant = (w, e) => { const f = unit(w[0] - e[0], w[1] - e[1]); return unit(f[0] - 1, f[1]).map(v => Math.round(v * 20)) }
export function rests(s) {
  let o = s; for (const [arm, key] of BOTH) {
    if (s[arm]?.what === "grasps") { o = {...o, [arm]: {...s[arm], own: unit(s[arm].wrist[0] - s[arm].elbow[0], s[arm].wrist[1] - s[arm].elbow[1]).map(v => Math.round(v * 20) / 20)}}; continue }          // with the gun across his lap it's the same sleeve as when it carries the book, and the move itself says where the elbow is
    const a = s[arm], w = wish(a, s, arm === "armL", s[key]?.way); if (!a || !RESTING.on || s.away || !w && !s[key]?.late) continue
    const e = s[key]?.at || (w ? w.to.map(Math.round) : a.elbow), more = {}
    if (w?.close) Object.assign(more, {close: true, own: a.what === "slide" ? slant(a.wrist, e) : [a.wrist[0] - e[0], a.wrist[1] - e[1]]})
    else if (w?.own) more.own = a.what === "rests" || a.what === "slide" ? [a.wrist[0] - a.elbow[0], a.wrist[1] - a.elbow[1]].map(Math.round) : [-.985, .174]
    if (w?.up) { const p = unit(a.wrist[0] - a.elbow[0], a.wrist[1] - a.elbow[1]), q = unit(a.wrist[0] - e[0], a.wrist[1] - e[1]); more.up = true; more.own = unit(p[0] + q[0], p[1] + q[1]).map(v => Math.round(v * 20)) }          // the hand stays as it is, so the cuff goes half way between it and the new forearm
    o = {...o, [arm]: {...a, elbow: e, ...more}}
  }
  return o
}
// The same arm with the hand up: the forearm goes outwards or upwards from the elbow, so the crook is on the side away from his body. l: that side of the forearm that looks away from the crook
export function raised({elbow, wrist, b = 0, edge = false, torn = null}) {
  let tear; const t = new Sheet(110, 100, -14, 130), A = [S[0], S[1] - b], E = elbow, W = wrist, u = unit(E[0] - A[0], E[1] - A[1]), n = [u[1], -u[0]], f = unit(W[0] - E[0], W[1] - E[1]), l = [-f[1], f[0]], high = hypot(E[0] - A[0], E[1] - A[1]), long = hypot(W[0] - E[0], W[1] - E[1])
  const HU = 8.6, HF = 7.6, d = u[0] * f[1] - u[1] * f[0], meet = go(E, n, HU), k = ((E[0] - l[0] * HF - meet[0]) * f[1] - (E[1] - l[1] * HF - meet[1]) * f[0]) / (d || 1e-6), crook = go(meet, u, max(-min(16, high * .55), min(0, k)))          // where the two edges cross
  const cap = [[25, -87.4 - b], [31, -88 - b], [38, -87.2 - b], [44.6, -85 - b], [49, -81.4 - b]]
  const over = [[.2, 11.6], [.36, 11.4], [.5, 10.4]].map(([v, w]) => go(A, n, w, u, high * v)).filter(p => (p[0] - crook[0]) * u[0] + (p[1] - crook[1]) * u[1] < -4)
  const inside = [go(W, l, -6.6, f, -min(10, long * .4)), go(W, l, -6)], outside = [go(W, l, 5.4), go(W, l, 5.8, f, -4), go(E, l, 7.6, f, long * .5), go(E, l, 8.8, f, long * .25), go(E, l, 9, f, 1)]
  const turn = [.25, .5, .75].map(v => go(E, unit(l[0] * (1 - v) - n[0] * v, l[1] * (1 - v) - n[1] * v), 8.6)), beneath = [go(E, n, -8.6, u, -1), go(E, n, -8.8, u, -high * .3), go(A, n, -9, u, high * .4), go(A, n, -8.6, u, 11)]
  t.group(() => {
    t.poly([...cap, ...over, crook, ...inside, ...outside, ...turn, ...beneath, [30, -65 - b], [25, -74 - b]], M.coat, {puff: 8})
    const fold = (a, c, w, bow = 0) => { const L = hypot(c[0] - a[0], c[1] - a[1]), v = unit(c[0] - a[0], c[1] - a[1]), o = v[0] < 0 ? [-v[1], v[0]] : [v[1], -v[0]], at = (k, j) => go(a, v, L * k, o, j + bow * 4 * k * (1 - k)); t.poly([at(.22, 1.1 * w), at(.6, 1.9 * w), at(1, .5), at(.6, .2)], M.coat, {flat: true, lift: .7}); t.poly([at(0, -w), at(0, .9 * w), at(.5, .7 * w), at(1, .3), at(1, -.3), at(.5, -.6 * w)], M.coat, {flat: true, lift: -2}) }
    fold([31, -68 - b], go(A, n, 5, u, -1), 1, .6); fold([32, -66 - b], go(A, n, 3.6, u, 8), 1, .3)          // it pulls at the armpit
    const tip = go(E, unit(l[0] - n[0], l[1] - n[1]), 4), way = unit(tip[0] - crook[0], tip[1] - crook[1]), side = [-way[1], way[0]], far = hypot(tip[0] - crook[0], tip[1] - crook[1])
    if (u[0] * f[0] + u[1] * f[1] > -.25) for (const [v, j, w] of [[.62, -5.4, 1.2], [.72, .6, 1.4], [.56, 5.6, 1.1]]) fold(crook, go(crook, way, far * v, side, j), w, .6)          // pushed together in the crook, and from there it fans out round the elbow
    else if (edge) fold(go(E, l, -1.5, f, -1), go(E, l, 5.6, f, 2), 1, .5)
    else {          // bent that far the forearm lies before the upper arm: one sees its edge, and its shadow on the sleeve behind it
      const top = go(W, l, -6.4, f, -8), low = go(E, l, -5, f, long * .16), deep = go(E, l, -1.5, f, -1); t.poly([top, low, deep, go(low, l, -4.6), go(top, l, -5.4, f, -3)], M.coat, {flat: true, lift: -1.5}); t.line([top, low, deep], [2, 2, 1.2], M.coat, {lift: -3.2}); t.line([go(top, l, 1.8), go(low, l, 1.8)], 1.2, M.coat, {lift: 1.3})
      fold(go(low, l, -1), go(E, n, -6, u, -8), 1.1, .5); fold(deep, go(E, l, 5.6, f, 2), 1, .5)
    }
    t.line([[30, -88 - b], [32.6, -81 - b], [31.6, -73 - b], [30, -65 - b]], 1, M.coat, {lift: -2}); if (torn) tear = gash(t, {A, u, n, E, f}, torn, fold)
  })
  if (edge && u[0] * f[0] + u[1] * f[1] <= -.25) before(t, go(W, l, -7.6, f, -4), go(E, l, -3.4, f, long * .14), 1, WRIST.on && long < 26)          // a hand held out from close to his shoulder, as for a letter: the cuff lies on the upper arm
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) { const i = (y * t.w + x) * 4; if (t.data[i] !== M.rim || !t.data[i + 3]) continue; const X = (x - t.ox + .5) / t.z, Y = (y - t.oy + .5) / t.z; if (X < 33 && Y < -66 - b) t.data.fill(0, i, i + 4) }          // no edge where it grows out of the coat
  if (tear) magic(t, tear)
  return t
}
