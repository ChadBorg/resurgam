// What the glove's sting leaves behind: his sleeve is torn, and under it there's a wound in his arm. It stays with him while he turns the page and reads on, and then his magic crawls out of it and sews it shut, and he doesn't even look. When what happens is in stings.js; here is only how each moment is drawn.
// It's a part of his sleeve and goes with that wherever he holds his arm (gash). Drawn dot by dot for the size of the room: a slit, pointed at both ends, dark inside, its torn edge the lightest part of the cloth, threads that still cross it, a corner that hangs out
import {MAT as M, Sheet, smooth} from "./paint.js"
import {T as IRON, rod, spike, line, dot as iron} from "./worn.js"
export const PLAYS = false
const {round, floor, min, max, abs, hypot, sin, atan2, PI} = Math
// where the middle of the slit is while his hand rests on the arm of the chair, seen from between his feet, as everything on him. And where a drop falls from then
const HOLE = [45, -80]; export const HEM = [50, -60]
const T = {k: [M.dark, -3], f: [M.pelt, -1], g: [M.rim, -1.4], d: [M.gore, -4], m: [M.gore, -.6], r: [M.gore, 2.4], p: [M.gore, 5.2], P: [M.gore, 6.6], w: [M.eye, 1.4], u: [M.eye, -.4], s: [M.gore, -2.6], e: [M.tongue, 6], b: [M.lash, -2.4], B: [M.lash, 0], t: [M.rim, 1.4], c: [M.coat, -3], n: [M.coat, -2], L: [M.tongue, 3], o: [M.tongue, -1]}
//   the slit, column by column from its upper end to its lower one: how far each edge stands from its middle line when it's wide open. Ragged, and it runs out into a point at both ends
const X0 = -10, X1 = 9, UP = [0, 0, 0, 1, 1, 1, 2, 3, 3, 3, 3, 3, 3, 2, 2, 1, 1, 0, 0, 0], DOWN = [0, 0, 1, 1, 2, 3, 4, 5, 6, 6, 6, 6, 6, 5, 4, 3, 2, 1, 0, 0], mid = x => round(x * .52)
//   the wound, open and as it closes: one nearly black hole, dark red flesh round it, and its swollen lower lip is the one bright row in it
const WOUND = [["..mmmm...", ".mmmmmmm.", "mmmkkkmmm", "mmkkkkkmm", ".mmkkkkmm", "..mmmmmm.", "...PPPP.."], [".........", "..mmmm...", ".mmkkmmm.", "..mmkkmm.", "...mmmmm.", "....PPP..", "........."], [".........", ".........", "..mmm....", "..mmkmm..", "....mPPP.", ".........", "........."], [".........", ".........", "..r......", "...rrr...", "......rr.", ".........", "........."]], WX = -4, WY = -2
//   threads that hang into it, [column, how long, tone], and one that still holds and crosses it, [from column, to column, how far it sags]. The corner that hangs out of its lower edge, and how his magic pulls it in. And where the stitches go when it's mended
const HANGS = [[-3, 2, "e"], [3, 2, "e"]], HOLD = [[6, 5, 1]], FLAP = {"-9": 1, "-8": 3, "-7": 6, "-6": 7, "-5": 6, "-4": 4, "-3": 2}, STITCHES = [-8, -3, 2, 7], FUR = [[-6, 1], [-3, 3], [0, 4], [4, 2], [6, 1], [-1, 0], [2, 0]]
// His magic: black, with red in its joints and thorns on its back. It's the sting's own iron, drawn by the same two hands (rod and spike in worn.js), only thinner. way: where it runs, g: how much of it is out yet, 0 to 1. w: how thick. sharp: how thick the thorn at its end is. thorns: how many dots from its root each of them stands, side: 1 or -1, on which side of it. thin: it's taut where it comes from, and thinner there. drinks: how far up the blood is that it drinks, 0 to 1
function vine(s, way, {g = 1, w = 2.4, thorns = [], drinks = -1, tip = 6, sharp = 1.9, side = 1, thin = false, tones = ["k3", "k1", "k1", "k1"]} = {}) {
  const all = smooth(way, 14, false), len = [0]; for (let i = 1; i < all.length; i++) len.push(len[i - 1] + hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]))
  const L = len.at(-1) * g; tip = min(tip, max(3, len.at(-1) * .4)); const at = d => { d = max(0, min(len.at(-1), d)); let i = 1; while (i < all.length - 1 && len[i] < d) i++; const k = (d - len[i - 1]) / (len[i] - len[i - 1] || 1); return [0, 1].map(j => all[i - 1][j] + (all[i][j] - all[i - 1][j]) * k) }, along = d => { const a = at(d - 1), b = at(d + 1), l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }, end = L - tip
  if (end > 2) { const part = (a, b, n = max(2, round((b - a) / 2))) => Array.from({length: n + 1}, (_, i) => at(a + (b - a) * i / n)), cuts = []; for (let d = 5; d < end - 1; d += 5) cuts.push(d)
    if (thin) { rod(s, part(end * .45, end), w, {mid: .4, tones}); rod(s, part(0, end * .5), w - 1, {mid: .4, tones}) } else rod(s, part(0, end), w, {cuts, mid: w > 2.8 ? .8 : .4, tones})
    // it's open on its inner side, away from the light: between two joints one looks into the red. Right behind its thorn it's plain black: a red dot beside something pale is an eye
    for (let d = 1.4; d < end - max(2.4, min(4.4, end * .5)); d += .5) { const c = (d + 4) % 5; if (c < .8 || c > 3.9) continue; const [u, v] = along(d), m = u - v * .3 < 0 ? -1 : 1, o = at(d), e = w / 2 - .5; iron(s, o[0] - v * m * e, o[1] + u * m * e, "red1") }
    for (const d of thorns) if (d < end - 2) { const [u, v] = along(d), o = at(d), q = (e, f) => [o[0] + v * side * (w / 2 + e) + u * f, o[1] - u * side * (w / 2 + e) + v * f], T = [[.4, .6, "k4"], [.4, -.4, "k3"], [1.4, 0, "lip"], [2.4, -.6, "lip"]]          // they stand on the outer side of its bow and lean back
      for (const [e, f] of T) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = q(e, f); under(s, c[0] + x, c[1] + y) } for (const [e, f, tone] of T) iron(s, ...q(e, f), tone) }
    if (drinks >= 0) line(s, [at(end * (1 - drinks)), at(min(end * .7, end * (1 - drinks) + 3))], "drop") }
  spike(s, at(max(0, end)), at((max(0, end) + L) / 2), at(L), sharp, {tones: ["lip", "pale", "pale"]}); if (w > 2.8 && end > 2) line(s, [at(end - .6), at(end + .8)], "k3")
}
const under = (s, x, y) => { const i = ((round(y) + s.oy) * s.w + round(x) + s.ox) * 4; if (!s.data[i + 3] || s.data[i] !== M.steel) iron(s, round(x), round(y), "k0") }
//   the three that mend him: where it comes out of the hole, over which places, and where it bites, all from the middle of the slit. All of them lean over the cloth, where one can see black, and none crosses another. The large one curls like the tail with the sting, the left one takes the corner that hangs out. pulls: where its two ends are when it has pulled tight, when: from when to when it comes
const STAR = ["k4", "k1", "k1", "k1"], VINES = [
  {way: [[5, 3], [9, -3], [15, 1], [14, 9], [8, 9]], pulls: [[7, 2], [8, 11]], w: 3, thorns: [7, 17], when: [0, .6], tones: STAR},
  {way: [[-5, -2], [-10, -6], [-14, 0], [-12, 8], [-7, 6]], pulls: [[-7, -5], [-9, 4]], side: -1, thorns: [8, 14], when: [.3, .8]},
  {way: [[-1, 1], [-1, 6], [-2, 11], [-1, 17]], pulls: [[-1, -1], [-2, 8]], when: [.55, 1]}]
// from: the first column of the slit there is yet, it rips on from where the sting is. open: how wide it stands. flesh: 0 the wound is open, up to 3 it closes, 4 it's gone. flap: how far the corner hangs out, 0 to 3. blood: how far it has run
// out: how far his magic has come out of it, 0 to 1, or one, two, three: how far each of the three has by itself, taut: how far it has pulled tight, 0 to 1, drinks: which joint the blood is at that it drinks. sewn: how many stitches there are, needle: how far the next one is, 0 to 1, up to 2 its thorn goes in, and pull: how tight it's being pulled. sinks: how far it has gone into the cloth, 0 to 4
export function rips({from = X0, open = 1, flesh = 0, flap = 3, blood = 1, out = 0, taut = 0, drinks = -1, sewn = -1, needle = 0, pull = 0, sinks = 0, ...left} = {}) {
  const each = [left.one, left.two, left.three], s = new Sheet(60, 52, 26, 22), dot = (x, y, t) => T[t] && s.put(x + s.ox, y + s.oy, T[t][0], 0, 0, T[t][1]), sews = sewn >= 0, done = sews ? STITCHES[sewn - 1] + 1 || X0 : X0
  const edge = x => { if (x < from || x > X1 || x < done) return null; const y = mid(x), i = x - X0, end = from > X0 ? min(1, (x - from + 1) / 3) : 1, k = open * end * (sews ? min(1, .3 + (x - done) / 4) : 1); return [y - round(UP[i] * k), y + round(DOWN[i] * k)] }, low = x => (edge(x) || [0, mid(x)])[1], wide = open > .5 && from < -3
  // what has soaked into the cloth below it, and what runs down: never two of the same length. bends: where it comes to a fold it goes a dot aside
  if (blood > 0) for (const [x, n, thick, bends] of [[2, 14, true, 6], [6, 7, false, 3], [-1, 4, false, 9]]) { const l = round(n * blood), y = low(x) + 1; for (let i = 0; i < l; i++) { const a = x + (i > bends ? 1 : 0) + (i > 10 ? 1 : 0); if (thick) dot(a - 1, y + i, i > l - 3 ? "" : "s"); dot(a, y + i, i > l - 3 ? "w" : "u"); if (thick && i < l - 1) dot(a + 1, y + i, i > l - 4 ? "u" : "m") } }
  // in it: shadow under the upper edge, below that his fur, lighter where it comes out towards us
  for (let x = from; x <= X1; x++) { const e = edge(x); if (e && e[1] > e[0]) for (let y = e[0]; y <= e[1]; y++) dot(x, y, y - e[0] < 2 ? "k" : "f") } if (wide) for (const [x, d] of FUR) for (const i of [0, 1]) { const e = edge(x + i), y = mid(x) + d + i; if (e && y > e[0] + 1 && y <= e[1]) dot(x + i, y, "g") }
  if (flesh < 4 && open > .3 && from < -3) WOUND[flesh].forEach((l, j) => [...l].forEach((c, i) => { const x = WX + i, e = edge(x), y = WY + j + mid(x); if (c !== "." && e && y > e[0] && y <= e[1]) dot(x, y, c) }))
  // the torn edge: the lower one curls out and catches the lamp, the upper one is dark
  for (let x = from; x <= X1; x++) { const e = edge(x); if (!e) continue; if (e[1] > e[0]) { dot(x, e[0] - 1, "n"); dot(x, e[1] + 1, sews ? "e" : "b") } else dot(x, e[0], "c") }
  if (wide && !sews) { for (const [x, to, sag] of HOLD) { const p = edge(x), q = edge(to); if (!p || !q) continue; const n = q[1] - p[0]; for (let i = 0; i <= n; i++) dot(x + round((to - x) * i / n + sag * sin(PI * i / n)), p[0] + i, "t") } for (const [x, n, t] of HANGS) { const e = edge(x); if (e) for (let i = 0; i < n; i++) dot(x + (i > 1 ? 1 : 0), e[0] + i, t) } }
  if (wide && !sews && from === X0 && flap) for (const [k, n] of Object.entries(FLAP)) { const x = +k, l = round(n * flap / 3), y = low(x) + 1; for (let i = 0; i <= l; i++) dot(x, y + i, i === l ? "c" : i === l - 1 || x === -9 ? "B" : i ? "L" : "o"); if (x === -3) for (let i = 1; i <= round(flap * 1.3); i++) dot(x, y + i, "c") }
  s.cloth = s.data.slice()          // up to here it's all cloth, flesh and blood. What comes now is his magic, and that stands off the arm
  // his magic comes out of the hole, bites into the cloth beyond the edge, and pulls: the bows it stands in get flat, and what it holds comes along
  if (out && !sews) for (const [i, v] of VINES.entries()) { const g = each[i] ?? min(1, max(0, (out - v.when[0]) / (v.when[1] - v.when[0]))); if (g < .2) continue; const to = (a, b) => [a[0] + (b[0] - a[0]) * taut, a[1] + (b[1] - a[1]) * taut], n = v.way.length - 1, a = to(v.way[0], v.pulls[0]), e = to(v.way[n], v.pulls[1])
    if (g === 1) for (const [p, q, t] of [[-1, 0, "c"], [1, 0, "c"], [0, 1, "k"], [-2, -1, "c"], [2, -1, "c"], [0, 2, "c"]]) dot(round(e[0]) + p, round(e[1]) + q, t)          // where it has bitten in, the cloth goes in with it
    vine(s, [a, ...v.way.slice(1, -1).map((m, i) => to(m, [a[0] + (e[0] - a[0]) * (i + 1) / n + (i ? 0 : 1), a[1] + (e[1] - a[1]) * (i + 1) / n])), e], {g, w: v.w, thorns: taut > .4 ? [] : v.thorns, drinks, tones: v.tones, tip: v.tip, side: v.side}) }
  // sewn: behind the needle the edges lie on each other, and across them stand its loops, a thorn at the end of each
  if (sews) { for (let x = X0; x < min(done, X1 + 1); x++) if (sinks < 4 || x & 1) dot(x, mid(x), sinks > 2 ? "c" : "k")
    if (sinks < 4) for (let i = 0; i < min(sewn, STITCHES.length); i++) stitch(s, STITCHES[i], mid(STITCHES[i]), sinks)
    if (sewn < STITCHES.length && needle) { const x = STITCHES[sewn], was = sewn ? STITCHES[sewn - 1] : X0, y = mid(x), a = [was - 1, mid(was) + 3], X = min(x + 4, X1), q = [x + 1, min(y + 13, 15)]          // out of the last stitch comes a taut thread, at its end hangs a crooked thorn, up to the edge of the tear. Then that is in, and only the thread is still to be seen
      if (pull) { const m = [(a[0] + x) / 2, (a[1] + y) / 2 + 3]; rod(s, [a, [q[0] + (m[0] - q[0]) * pull, q[1] + (m[1] - q[1]) * pull], [x, y + 2]], 1.5, {mid: .4, tones: STAR}) }
      else { const half = k => [a[0] + (q[0] - a[0]) * k, a[1] + (q[1] - a[1]) * k], n = needle > 1 ? new Sheet(s.w, s.h, s.ox, s.oy) : s, end = low(X) + 2; vine(n, [a, half(.35), half(.7), q, [min(x + 7, 13), q[1] - 3], [X, end], ...(needle > 1 ? [[X - 1, end - 6 * (needle - 1)]] : [])], {g: min(1, needle), w: 2.4, tip: 10, sharp: 3, thin: true, tones: STAR})
        if (n !== s) for (let k = 0; k < n.data.length; k += 4) if (n.data[k + 3] && ((k / 4 / s.w | 0) - s.oy >= end - 1 || k / 4 % s.w - s.ox <= x)) for (let c = 0; c < 4; c++) s.data[k + c] = n.data[k + c] } } }          // needle above 1: that much of the thorn is in the cloth already
  return s
}
// Where all that is on the CLOTH. Drawn is how it looks while his hand rests on the arm of the chair. Every dot has its place on the sleeve: how far down the arm from the shoulder A to the elbow E, and how far from its outer edge. So when his arm swings before his chest it turns with it, and where the sleeve is narrower it's narrower too
//   u: down the arm, n: outwards from it, WIDE: how wide the sleeve is outwards from there while the hand rests, from 12 dots above the shoulder to 27 below it. How wide it is just now is read off the sleeve itself
const REST = [.678, .735], WIDE = [4, 5, 6, 7, 7, 8, 8.5, 8.5, 10, 10, 10.5, 10, 10, 10, 10.5, 11, 11, 10.5, 10.5, 10, 10.5, 9.5, 10, 10, 9.5, 10, 9, 9.5, 9.5, 9, 8.5, 8.5, 9, 8, 8.5, 8, 8, 7.5, 7.5, 8], clamp = (v, a, b) => max(a, min(b, v)), wideAt = (l, a) => { const i = clamp(a + 12, 1, 38), j = floor(i), f = i - j, w = q => (l[q - 1] + l[q] + l[min(39, q + 1)]) / 3; return w(j) * (1 - f) + w(min(39, j + 1)) * f }
//   from: which dot of the drawing lies here. to: where a dot of the drawing lies. slack: how far from there the arm hangs, 0 to 1: then the slit closes a little. While his hand rests that's simply where it's drawn
function lies(s, {A, u, n}) {
  const N = [REST[1], -REST[0]], X0 = HOLE[0] - 41, Y0 = HOLE[1] + 75.6, wide = [], has = (x, y) => { const X = floor(x) + s.ox, Y = floor(y) + s.oy; return X >= 0 && Y >= 0 && X < s.w && Y < s.h && s.mask[Y * s.w + X] }
  if (abs(u[0] * REST[1] - u[1] * REST[0]) < .07) return {rests: true, from: (x, y) => [x - A[0] - X0, y - A[1] - Y0], to: (x, y) => [x + A[0] + X0, y + A[1] + Y0]}
  for (let a = -12; a < 28; a++) { let k = 1; while (k < 17 && has(A[0] + u[0] * a + n[0] * k, A[1] + u[1] * a + n[1] * k)) k += .5; wide.push(max(4, k)) }
  const turns = (k, a, l, m) => { const w = wideAt(l, a), v = wideAt(m, a); return k > w ? v + k - w : v - (w - k) * (v + 8.6) / (w + 8.6) }
  return {slack: min(1, abs(atan2(u[1], u[0]) - atan2(REST[1], REST[0])) / .9), from: (x, y) => { x -= A[0]; y -= A[1]; const a = x * u[0] + y * u[1], k = turns(x * n[0] + y * n[1], a, wide, WIDE); return [REST[0] * a + N[0] * k - X0, REST[1] * a + N[1] * k - Y0] },
    to: (x, y) => { x += X0; y += Y0; const a = x * REST[0] + y * REST[1], k = turns(x * N[0] + y * N[1], a, WIDE, wide); return [A[0] + u[0] * a + n[0] * k, A[1] + u[1] * a + n[1] * k] }}
}
// The drawing twice as fine, its slanted edges filled in, so that no line of it breaks when it's turned
function finer(l, w, h) {
  const o = new Uint32Array(4 * w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, e = l[i], b = y ? l[i - w] : e, d = x ? l[i - 1] : e, f = x < w - 1 ? l[i + 1] : e, g = y < h - 1 ? l[i + w] : e, q = 2 * (2 * y * w + x), on = b !== g && d !== f; o[q] = on && d === b ? d : e; o[q + 1] = on && b === f ? f : e; o[q + 2 * w] = on && d === g ? d : e; o[q + 2 * w + 1] = on && g === f ? f : e }
  return o
}
// It's laid into his sleeve while that is being drawn, before it gets its outline (body.js, under.js): folds run to it, and where the hole comes to the edge of the sleeve the edge is torn too. Nothing of it lies beyond that edge but his magic, which stands off the arm. fold: the hand that draws the folds of that sleeve
export function gash(s, arm, torn, fold) {
  const {from, to, rests, slack = 0} = lies(s, arm), d = rips({...torn, ...(slack && {open: (torn.open ?? 1) * (1 - .3 * slack)})}), Z = rests ? 1 : 4, {sewn = -1, sinks = 0, open = 1, taut = 0, from: ripped = X0} = torn, own = s.mask.slice(), lay = new Uint8Array(s.data.length), over = new Uint8Array(own.length)
  let fine = new Uint32Array(d.data.slice().buffer); if (!rests) fine = finer(finer(fine, d.w, d.h), 2 * d.w, 2 * d.h); const dots = new Uint32Array(lay.buffer), plain = new Uint32Array(d.data.slice().buffer), cloth = new Uint32Array(d.cloth.buffer)
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = y * s.w + x, q = from(x - s.ox + .5, y - s.oy + .5); const X = q[0] + d.ox, Y = q[1] + d.oy; if (X < 0 || Y < 0 || X >= d.w || Y >= d.h) continue
    const j = floor(Y) * d.w + floor(X), dot = fine[floor(Y * Z) * d.w * Z + floor(X * Z)]; if (!dot) continue; const magic = plain[j] !== cloth[j] && d.data[j * 4] !== M.coat; if (own[i] || magic) { dots[i] = dot; over[i] = magic ? 1 : 0 } }
  // from each end of it a fold runs into the sleeve: its upper edge catches the light, below that it's dark. They get tight while his magic pulls, and go as it sinks in
  const pulls = (sewn < 0 ? .6 + .4 * open + .3 * taut : .8 - .06 * sewn - .14 * sinks) * (ripped > X0 ? .5 : 1), way = (a, m, b) => { const l = [0, .2, .4, .6, .8, 1].map(k => to(...[0, 1].map(i => a[i] * (1 - k) ** 2 + 2 * m[i] * k * (1 - k) + b[i] * k * k))); fold(l[0], l[5], 1.2 * pulls, 0); s.line(l.slice(0, 5).map(([x, y]) => [x, y - 1.6]), 1, M.coat, {lift: 2.6 * pulls}); s.line(l, 1.3, M.coat, {lift: -4 * pulls}) }
  if (pulls > .1) { way([X1 + 1, 6.5], [8, 13], [-1, 19]); if (ripped === X0) way([X0, -3], [-14, 1], [-17, 10]) }
  for (let i = 0; i < own.length; i++) if (s.mask[i] && !own[i]) { s.mask[i] = 0; s.data.fill(0, i * 4, i * 4 + 4) }
  // it runs out to the edge: that has a notch there, and the corner of the cloth beside it stands off
  const deep = sewn < 0 ? clamp((open - .5) * 2.5, 0, 1) : 0; if (deep) { const o = Object.assign(new Sheet(1, 1), {w: s.w, h: s.h, ox: s.ox, oy: s.oy, data: new Uint8Array(s.data.length)}); o.poly([to(X1 - 3.4, 4.4), to(X1 + 3, 4.4 - 1.6 * deep), to(X1 + 4, 4.4 + 4.2 * deep)], M.coat, {flat: true})
    for (let i = 0; i < own.length; i++) if (o.data[i * 4 + 3] && s.mask[i]) { s.mask[i] = 0; s.data.fill(0, i * 4, i * 4 + 4); lay.fill(0, i * 4, i * 4 + 4) }
    s.poly([to(X1 - 4, .4), to(X1 - .8, 3.6), to(X1 - .5 + 2.4 * deep, 2.6 - .6 * deep)], M.coat, {flat: true, lift: 1}) }
  return {lay, over}
}
//   and once the outline is there it's all put in its place
export function magic(s, {lay, over}) { for (let i = 0; i < over.length; i++) if (lay[i * 4 + 3] && (over[i] || s.data[i * 4 + 3])) for (let c = 0; c < 4; c++) s.data[i * 4 + c] = lay[i * 4 + c] }
//   one stitch: a short black loop across the seam, light on its back, red in its middle, and its thorn is through the cloth below it
const LOOP = [[1, -4, "k4"], [1, -3, "k3"], [0, -2, "k1"], [1, -2, "k3"], [0, -1, "k1"], [0, 0, "red1"], [0, 1, "k1"], [-1, 2, "k3"], [-1, 3, "lip"]]
function stitch(s, x, y, sinks) {
  const l = LOOP.slice(sinks, LOOP.length - sinks), dot = (a, b, t) => s.put(x + a + s.ox, y + b + s.oy, IRON[t][0], 0, 0, IRON[t][1])
  if (sinks < 2) for (const [a, b] of l) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(a + c, b + d, "k0"); for (const [a, b, t] of l) dot(a, b, sinks > 1 && t !== "red1" ? "k0" : t)
}
// How it comes about, by how far the sting is in (dig in stings.js): it goes in, and as it's pulled out it tears the cloth open away from where it was
export const TEARS = {1: {from: 2, open: .7, flesh: 4, blood: .15}, 1.04: {from: 1, open: .8, flesh: 4, blood: .2}, 1.12: {from: -4, open: .9, blood: .25}, 1.25: {blood: .35}, 1.5: {blood: .5}, 1.62: {blood: .6}, 1.86: {blood: .75}, 2.3: {blood: .85}, 2.55: {blood: .95}, 2.8: {}}
//   and how it's mended, about three seconds: [what is to be seen, for how many pictures, what one hears]. A tendril rears up out of the hole and strikes, two more creep after it. In three heaves they pull the wound shut and drink the blood back. Then one of them sews: up, over and through, four times, pulls it tight, and all of it sinks into the cloth
const come = (one, two = 0, three = 0) => ({out: 1, one, two, three}), heave = (taut, open, flesh, flap, blood, drinks) => ({out: 1, taut, open, flesh, flap, blood, drinks}), shut = {open: .65, flesh: 4, flap: 0, blood: 0}, at = (sewn, needle, pull = 0) => ({...shut, sewn, needle, pull})
const MENDS = [
  ...[.2, .32, .42, .5].map(one => [come(one), 1]), [come(.54), 2], [come(.57), 2], [come(.76), 1], [come(1), 3, "stitch"], [come(1, .34), 1], [come(1, .7), 1], [come(1, 1), 2, "stitch"], [come(1, 1, .4), 1], [come(1, 1, .7), 1], [{out: 1}, 2, "stitch"],
  [heave(.18, .96, 0, 3, .95, .1), 1, "heaves"], [heave(.3, .9, 0, 2, .85, .25), 2], [heave(.46, .82, 1, 2, .7, .4), 1, "heaves"], [heave(.6, .74, 1, 1, .55, .55), 2], [heave(.74, .66, 2, 1, .4, .7), 1, "heaves"], [heave(.84, .6, 2, 0, .25, .85), 2], [heave(.94, .55, 3, 0, .1, 1), 2], ...[[.85, .8, .75], [.65, .55, .5], [.45, .35, .3], [.25, 0, 0]].map(([one, two, three]) => [{...shut, out: 1, taut: 1, one, two, three}, 1]),
  [at(0, .24), 1], [at(0, .45), 1], [at(0, .66), 1], [at(0, .85), 2], [at(0, 1.6), 2, "stitch"], [at(0, 1, .3), 1], [at(0, 1, .6), 1], [at(0, 1, .9), 1], [at(1, .55), 1], [at(1, .85), 2], [at(1, 1.6), 1, "stitch"], [at(1, 1, .45), 1], [at(1, 1, .85), 1],
  [at(2, .55), 1], [at(2, .85), 1], [at(2, 1.6), 1, "stitch"], [at(2, 1, .45), 1], [at(2, 1, .85), 1], [at(3, .45), 1], [at(3, .7), 1], [at(3, 1.6), 2, "stitch"], [at(3, 1, .3), 1], [at(3, 1, .6), 1], [at(3, 1, .9), 1],
  [{...shut, open: 0, sewn: 4}, 4, "tight"], [{...shut, open: 0, sewn: 4, sinks: 1}, 2], [{...shut, open: 0, sewn: 4, sinks: 2}, 2], [{...shut, open: 0, sewn: 4, sinks: 3}, 2], [{...shut, open: 0, sewn: 4, sinks: 4}, 2]]
export const LASTS = MENDS.reduce((n, m) => n + m[1], 0)
//   when somebody wants him it's done at once, in a few pictures, but it's still done and not just gone
const QUICK = [[heave(.6, .74, 1, 1, .55, .5), 1], [heave(.94, .55, 3, 0, .1, 1), 1], [at(1, .85), 1, "stitch"], [at(3, .7), 1], [{...shut, open: 0, sewn: 4}, 2, "tight"], [{...shut, open: 0, sewn: 4, sinks: 2}, 1], [{...shut, open: 0, sewn: 4, sinks: 3}, 1]]
const SAYS = {stitch: me => me.onSound?.("stitch", .7), heaves: me => me.onSound?.("heaves", .7), tight: me => me.onSound?.("tight", 1)}
//   how far along the mending is. Called in the middle of it he goes on from there, with those of the quick ones that are still to come
const far = t => t.sinks ? 10 + t.sinks : t.open === 0 ? 10 : t.sewn !== undefined ? 3 + t.sewn + (t.needle ?? 0) / 4 : t.taut ?? 0
export function* mends(me, called = () => false) {
  const {s} = me; if (!s.torn) return; let was = -1; const quick = called(), shows = function* (all, until) { for (const [t, n, says] of all) { if (until()) return; was = far(t); s.torn = t; if (says) SAYS[says](me); yield n } }; me.onSound?.("mends", quick ? .5 : .8)
  try { if (!quick) yield* shows(MENDS, called); if (called()) yield* shows(QUICK.filter(([t]) => far(t) > was), () => false) } finally { s.torn = null; me.onSound?.("mends", 0) }
}
// A drop from the hem of his sleeve: it falls onto the band of the glove and runs on over the iron, slower and slower, into a gap. s.bleeds: how far below the hem it is
export function* drips(me) { const {s} = me; try { for (const y of [0, 1, 3, 6]) { s.bleeds = y; yield 1 } for (let y = 9; y < 16; y++) { s.bleeds = y; yield 2 + (y > 12 ? 2 : 0) } } finally { s.bleeds = null } }
export const drop = () => { const s = new Sheet(2, 3, 0, 0); for (const [y, t] of [[0, "u"], [1, "w"], [2, "w"]]) s.put(0, y, T[t][0], 0, 0, T[t][1]); return s }
// He reads: line after line, for n pictures, or until somebody wants him
export function* reads(me, n, called, each) { for (let i = 0; i < n;) for (const l = me.line(); ;) { const r = l.next(); if (r.done) break; for (let j = r.value; j > 0; j--) { if (called() || i >= n) return; each?.(i); i++; yield 1 } } }
