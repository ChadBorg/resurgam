// The spell book in ONE hand. Open it stands like a V, its spine deep in his palm, and the red light comes out of it; shut it shows the long side of its
// pages: cracked like old bone, with signs of their own cut across all of them. They only join up when it's shut, and then they can burn.
import {MAT as M, Sheet, grain, soft, cloud} from "./paint.js"
import {page, PW, PH} from "./book.js"
const T = 6.4, DEEP = 19                                       // how thick one half is, and how far the book reaches back towards him
// plain: any other book out of the shelf, with light old paper, and nothing in it glows
// 0,0 is the back of the book in his hand. wide: 1 stands open to read, 0 is shut. turning: a leaf on its way from one half to the other
// own: a leaf that somebody else has lifted, 24 angles from the spine to its edge. part: 1 the book without it, 2 only the leaf, so that a snout fits between them. bite: a corner is being torn off the page on the right (or off this leaf when it's on its way), up to 1: then it's gone. 2: it's the page on the left by now
export function vee({n = 0, wide = 1, turning = 0, lean = 0, own = null, part = 0, bite = 0, plain = false} = {}) {
  const s = new Sheet(110, 90, 55, 78), phi = d => (4 + 53 * wide + d * lean) * Math.PI / 180, R = 36
  const P = (d, u, v, up = 0) => { const a = phi(d), r = R * u, hump = 4.6 * Math.sin(Math.PI * Math.min(1, u * 1.1) * .9) * (.35 + .65 * wide); return [d * (Math.sin(a) * r * (1 - .08 * (1 - v)) - Math.cos(a) * (hump + up) * .8), -Math.cos(a) * r - (1 - v) * DEEP * (.55 + .45 * wide) - Math.sin(a) * (hump + up)] }
  const lay = (d, m, f, more = 0, torn = 0) => {                                    // the writing, seen from the other side, bent with the paper. f is straight along v, so two points of every column are enough.
    // torn: the corner at its upper end. The tear runs from the outer edge inwards, and what still hangs on has come up a little. -1: nothing but that corner, of the page under it
    const a = page(m % 8), {w, h, z, ox, oy} = s, I = PW * 5, J = PH * 4, cell = new Int32Array(w * h), col = new Float64Array(I * 4), X = [], Y = [], L = [], N = []; for (let i = 0; i < I; i++) { const u = (i + .5) / PW / 5, [x0, y0] = f(u, 0), [x1, y1] = f(u, 1); col.set([x0, x1 - x0, y0, y1 - y0], i * 4) }
    for (let j = 0; j < J; j++) { const v = (j + .5) / PH / 4, py = Math.floor((1 - v) * PH), low = Math.min(PH - 1, py) * PW; for (let i = 0; i < I; i++) {
      const u = (i + .5) / PW / 5, far = (1 - u) * 1.1 + v; if (torn < 0 && far > .64) continue; const px = Math.floor((d > 0 ? 1 - u : u) * PW); let e = Math.min(PW - 1 - Math.floor(u * PW), py, PH - 1 - py); if (e < 1 && grain(px + m * 3, py) > .7) continue
      if (torn > 0 && far < .62) { const r = far + .1 * (soft(u * 40, v * 26) - .5); if (torn >= 1 && r < .5) continue; if (r < .56 && r > (torn < 1 ? .46 : 0) && v > .53 - .56 * torn) e = -9; else if (r < .5) e = 3 }
      const q = i * 4, x = Math.floor((col[q] + col[q + 1] * v) * z + ox), y = Math.floor((col[q + 2] + col[q + 3] * v) * z + oy); if (x < 0 || y < 0 || x >= w || y >= h) continue
      let c = cell[x + y * w]; if (!c) { c = cell[x + y * w] = X.length + 1; X.push(x); Y.push(y); L.push((u < .1 ? -1.6 : u < .2 ? -.8 : 0) + 1.4 * (cloud(u * 5 + m, v * 5, 2) - .5) - (e < -5 ? torn < 1 ? 4 : -2 : e < 1 ? .8 : 0)); N.push(0, 0, 0, 0) } N[c * 4 - 4 + a[low + Math.min(PW - 1, px)]]++ } }
    for (let c = 0; c < X.length; c++) { const x = X[c], y = Y[c], l = L[c], [none, black, red, lit] = N.slice(c * 4, c * 4 + 4), all = none + black + red + lit; if (plain) s.put(x, y, M.sheet, 0, -.5, l + more - 1.2 - (black + red + lit > all * .5 ? 2 : 0)); else if (lit > all * .26) s.put(x, y, M.glyph, 0, 0, 1.6); else if (red + lit > all * .3) s.put(x, y, M.glyph, 0, 0, -.6); else s.put(x, y, M.page, 0, -.5, l + more - (black > all * .45 ? 2.4 : 0)) }
  }
  // The edge of the tear, light as torn paper is: k says how far it has got
  const rip = (f, k, lift) => { const p = []; for (let i = 8 - Math.round(8 * Math.min(1, k)); i <= 8; i++) { const v = .53 * i / 8, e = .07 * (grain(i, 5) - .5); p.push(f(1 - (.53 - v) / 1.1 + (i && i < 8 ? e : 0), v + (i && i < 8 ? e : 0))) } s.line(p.map(([x, y]) => [x, y + 1]), 1, M.dark, {lift: -1}); s.line(p, 1, M.sheet, {lift}) }
  if (part < 2) s.group(() => {
    for (const d of [-1, 1]) {
      const a = phi(d), nx = d * Math.cos(a), ny = Math.sin(a), e = [d * Math.sin(a) * R, -Math.cos(a) * R], q = (x, y, k) => [x + nx * k, y + ny * k]
      s.poly([q(0, 0, T), q(...e, T), q(...e, T + 3), q(d * .5, 1, T + 3.4)], M.tome, {flat: true, lift: 1}); s.line([q(0, 1, T + 3), q(...e, T + 3)], 1, M.tome, {lift: -1.4})                    // the cover, edge on
      for (let j = 0; j <= 60; j++) for (let k = 0; k <= 14; k++) { const u = j / 60, c = k / 14, [x, y] = P(d, u, 1), w = Math.floor(c * 5.99); s.dot(x * (1 - c) + (e[0] * u + nx * T) * c, y * (1 - c) + (e[1] * u + ny * T) * c, M.page, (w % 2 ? -1.8 : 1.2) + (grain(j >> 3, w + d * 9) > .8 ? -2 : 0)) }          // the heads of all the pages, layer on layer
      s.poly([q(e[0] - d * Math.sin(a) * 5, e[1] + Math.cos(a) * 5, T - .4), q(...e, T - .4), q(...e, T + 3.4), q(e[0] - d * Math.sin(a) * 7, e[1] + Math.cos(a) * 7, T + 3.4)], M.gold, {flat: true, lift: -1})          // worn metal at the corners
    }
    s.poly([[-T - 2, 1], [-3, T + 2], [3, T + 2], [T + 2, 1], [2, 3], [-2, 3]], M.tome, {flat: true, lift: .4})                                               // its back
  })
  const torn = d => (d > 0 ? (turning > 0 || part || bite > 1 ? 0 : bite) : bite > 1 ? 1 : 0)
  if (part < 2 && wide > .12) for (const d of [-1, 1]) { const m = d > 0 ? 2 * n + (turning > 0 || part ? 2 : 0) : 2 * n + 1, f = (u, v) => P(d, u, v), t = torn(d); if (t >= 1) lay(d, d > 0 ? m + 2 : m + 6, f, -2.6, -1); lay(d, m, f, 0, t) }          // under a leaf that's lifted lies the next one already
  // Paper and covers catch the light of the writing where they end; that's what makes them leaves and not a hole
  if (part < 2 && wide > .12) for (const d of [-1, 1]) {
    s.line([.12, .4, .7, 1].map(u => P(d, u, 0)), 1, M.sheet, {lift: -4.2}); s.line([0, .5, 1].map(v => P(d, 1, v)), 1, M.sheet, {lift: -4}); if (!torn(d)) continue
    if (torn(d) >= 1) { s.line([.56, .8, 1].map(u => P(d, u, 0)), 1, M.sheet, {lift: -7}); s.line([0, .24, .46].map(v => P(d, 1, v)), 1, M.sheet, {lift: -7}) } rip((u, v) => P(d, u, v), torn(d), -1.4)
  }
  if (part !== 1 && (own || turning > 0 && turning < 1)) {                             // one leaf on its way: his claw has it by the corner, so the rest hangs back
    const b = -phi(-1) + (phi(1) + phi(-1)) * (1 - turning), late = 1.25 * Math.sin(Math.min(1, turning * 1.35) * Math.PI), bend = [[0, 0]]; for (let i = 0; i < 24; i++) { const c = own ? own[i] : b + late * (i / 24), [x, y] = bend[i]; bend.push([x + Math.sin(c) * R * .97 / 24, y - Math.cos(c) * R * .97 / 24]) }
    const rise = own ? 4 : 3.4 * Math.sin(turning * Math.PI), f = (u, v) => { const k = Math.min(23.999, u * 24), i = Math.floor(k), w = k - i, [x, y] = bend[i], [X, Y] = bend[i + 1]; return [x + (X - x) * w, y + (Y - y) * w - (1 - v) * DEEP - rise] }
    s.group(() => lay(turning < .5 ? 1 : -1, turning < .5 ? 2 * n : 2 * n + 3, f, 1.4, bite > 1 ? 0 : bite), M.dark, -1); const off = bite === 1; s.line((off ? [.53, .7, 1] : [0, .3, .6, 1]).map(v => f(1, v)), 1, M.sheet, {lift: -.4}); s.line([.15, .3, .45, .6, .75, .9, 1].map(u => f(u, 1)), 1, M.sheet, {lift: -1.4}); s.line((off ? [.15, .3, .45, .518] : [.15, .3, .45, .6, .75, .9, 1]).map(u => f(u, 0)), 1, M.sheet, {lift: -2}); if (off) rip(f, 1, -.6); s.more = {corner: f(1, .4)}
  }
  return s
}
// Shut, the long side of its pages to us. 0,0 is the middle of its lower end. k: how many of the six signs burn (3.4: the fourth is catching). hot: 0 asleep, 1 burns, 2 flares
const lerp = (a, b, k) => a + (b - a) * k
export const SIGNS = 5
const CUT = [`
#....#....#
.#..###..#.
..##.#.##..
.....#.....
..##.#.##..
.#..###..#.
#....#....#`, `
.....#.....
....#.#....
...#...#...
..#..#..#..
.#..###..#.
#....#....#
###########`, `
....###....
..##...##..
.#...#...#.
#...###...#
.#...#...#.
..##...##..
....###....`, `
#.........#
##.......##
.##..#..##.
..#######..
.....#.....
...#####...
.....#.....`, `
#....#....#
#....#....#
.#...#...#.
..#######..
.....#.....
...##.##...
...#####...`].map(t => t.trim().split("\n"))
// lies: on its side in his lap, the leaves along it. The same book, turned: what was below is on the left now
export function edge({k = 0, hot = 0, lean = 5, flick = 0, lies = false} = {}) {
  const s = new Sheet(80, 84, 40, 70); if (lies && s.z > 1) return lap(s)
  const H = 55, half = 9, B = half + 3, dx = y => Math.round(lean * -y / H), at = (x, y, m, l, nx = 0) => (lies ? s.put(-y - 28 + s.ox, x - B + s.oy, m, 0, nx, l) : s.put(x + dx(y) + s.ox, y + s.oy, m, nx, 0, l))
  if (lies) s.group(() => {                                    // the upper cover, going back towards him, and the clasp that hangs over
    for (let j = 1; j <= 11; j++) for (let x = -27 + (j >> 2); x < 27 - (j >> 2); x++) { const e = Math.min(x + 27 - (j >> 2), 26 - (j >> 2) - x), r = Math.hypot(x / 2.5, (j - 6) * 1.05); s.put(x + s.ox, s.oy - 2 * B - j, e < 5 && (j < 4 || j > 8) ? M.gold : Math.abs(r - 4.2) < .55 ? M.gold : M.tome, 0, -.6, e < 5 && (j < 4 || j > 8) ? -1.4 : Math.abs(r - 4.2) < .55 ? -2.6 : (grain(x >> 1, j) > .8 ? -.8 : .4)) } })
  if (lies) for (let x = -25; x < 26; x++) for (let j = 0; j < (Math.abs(x) < 22 ? 3 : 2); j++) s.put(x + s.ox, s.oy + j, M.dark, 0, 0, 0)          // it lies heavy: its shadow on the cloth
  // Two boards, and between them the leaves, two or three points shorter: at both ends it's open. Each leaf is as long as it is: broken off, sunk in, standing out
  const high = (x, y) => { const seg = Math.floor((y + 60 + 9 * grain(x, 4)) / (6 + 11 * grain(x, 9))), g = grain(x * 7 + seg, seg + 3); return g > .9 ? -3 : g > .7 ? -1 : g > .3 ? 0 : g > .1 ? 1 : 2 }
  const crack = (x, y) => [[-6, .5], [-17, -.6], [-27, .45], [-38, -.5], [-48, .6]].some(([c, a]) => Math.abs(y - c - a * x - 3.4 * (soft(x * .5, c) - .5)) < .7)
  const ends = x => { const g = x >> 1; return [-H + 3 + Math.floor(2.4 * grain(g, 3)) - (g === -2 ? 6 : 0) + (g === 3 ? 4 : 0), -4 - Math.floor(2.2 * grain(g, 8)) - (g === 1 ? 3 : 0)] }          // one hangs out, one is torn
  for (let y = -H; y < 0; y++) for (let x = -half; x < half; x++) at(x, y, M.dark, -1)
  s.group(() => { for (const d of [-1, 1]) for (let y = -H; y < 0; y++) for (let i = 0; i < 3; i++) { if (i === 2 && (y === -H || y === -1)) continue; const g = y < -H + 5 || y > -6; at(d > 0 ? half + i : -half - 1 - i, y, g ? M.gold : M.tome, (i === 2 ? .8 : i === 1 ? .2 : -1.6) - (g ? .8 : grain(y >> 1, i + d) > .85 ? 1 : 0), d * (i - .6) * .5) } })
  for (let x = -half; x < half; x++) { const [a, b] = ends(x); for (let y = a; y <= b; y++) { const h = high(x, y), over = high(x, y - 1) !== h; if (h === -3) at(x, y, M.dark, 0); else at(x, y, M.stick, -2.3 + h * .6 + (x & 1 ? .5 : -.5) + (over ? .6 : 0) - (x < 2 - half || x > half - 3 ? 1.2 : 0)) } }
  if (lies) for (let j = -2; j < 13; j++) for (const i of [0, 1]) if (!(j > 11 && i)) s.put(28 + i + Math.round(1.1 * Math.sin(j * .4)) + s.ox, s.oy - 8 + j, M.coat, 0, 0, i ? -.4 : 1)          // the ribbon
  const on = i => hot > .1 && i < k
  for (let y = -H + 4; y < -3; y++) for (let x = -half; x < half; x++) if (crack(x, y) && y > ends(x)[0] && y < ends(x)[1]) { const i = (-y - 8) / 10, fire = hot > .1 && i < k - .4; at(x, y, fire ? M.ember : grain(x, y) > .8 ? M.eye : M.dark, fire ? -1.6 + hot + (flick && grain(x + flick, y) > .5 ? -1 : 0) : -2) }
  for (let i = 0; i < SIGNS; i++) { const y0 = -13 - i * 10, part = Math.max(0, Math.min(1, k - i)); CUT[i].forEach((r, j) => [...r].forEach((c, x) => { if (c !== "#") return; const X = x - 6 + (x > 5 ? 1 : 0), Y = y0 + j, burn = on(i) && grain(x + i * 9, j) < part * 1.3; if (x === 5) at(X + 1, Y, burn ? M.ember : M.eye, burn ? (hot > 1.5 ? 4 : 2.4) : -2); at(X, Y, burn ? M.ember : M.eye, burn ? (hot > 1.5 ? 4 : part < 1 ? 1 : 2.6) : grain(x + i, j) > .84 ? 0 : -1.4); if (grain(x, j + i * 3) > .8 && !burn) at(X, Y, M.eye, -2) })) }
  s.more = {at: i => (lies ? [i * 10 - 19, -B] : [dx(-9 - i * 10), -9 - i * 10])}; return s
}
// The same book on its side in his lap, when he himself is seen from near (gloved.js): as much larger as he is, drawn anew, a line stays one dot. Nothing in it burns there
function lap(s) {
  const z = s.z, n = v => Math.round(v * z), W = n(27), top = n(24), board = n(3), put = (x, y, m, l, ny = 0) => s.put(x + s.ox, y + s.oy, m, 0, ny, l), half = 9
  s.group(() => { for (let j = 1; j <= n(11); j++) { const J = j / z, a = W - Math.round(J / 4 * z), gold = J < 4 || J > 8; for (let x = -a; x < a; x++) { const e = Math.min(x + a, a - 1 - x) / z, X = x / z, r = Math.hypot(X / 2.5, (J - 6) * 1.05), ring = Math.abs(r - 4.2) < .42; put(x, -top - j, e < 5 && gold || ring ? M.gold : M.tome, e < 5 && gold ? -1.4 : ring ? -2.6 : grain(x >> 1, j) > .8 ? -.8 : .4, -.6) } } })
  for (let x = -W + 3; x < W - 1; x++) for (let j = 0; j < (Math.abs(x) < n(22) ? 5 : 3); j++) put(x, j, M.dark, 0)          // its shadow on the cloth
  //   leaf over leaf, each as long as it is: broken off, sunk in, standing out. x: which leaf, from the top; y: how far along, as in edge()
  const rows = top - 2 * board, high = (x, y) => { const g = grain(x * 7 + Math.floor((y + 60 + 9 * grain(x, 4)) / (6 + 11 * grain(x, 9))), x + 3); return g > .9 ? -3 : g > .7 ? -1 : g > .3 ? 0 : g > .1 ? 1 : 2 }
  const crack = (x, y) => [[-6, .5], [-17, -.6], [-27, .45], [-38, -.5], [-48, .6]].some(([c, a]) => Math.abs(y - c - a * x - 3.4 * (soft(x * .5, c) - .5)) < .48)
  s.group(() => {
    for (let y = 0; y < top; y++) for (let x = -W; x < W; x++) { const i = y < board ? board - 1 - y : y >= top - board ? y - top + board : -1; if (i < 0) { put(x, y - top, M.dark, -1); continue } const e = W - 1 - Math.max(x, -1 - x); if (i === board - 1 && e < 2) continue; const d = y < board ? -1 : 1, g = e < n(5), k = i / z; put(x, y - top, g ? M.gold : M.tome, (k >= 1.8 ? .8 : k >= .9 ? .2 : -1.6) - (g ? .8 : grain(x >> 1, i + d) > .85 ? 1 : 0), d * (k - .6) * .5) }
  })
  for (let r = 0; r < rows; r++) {
    const x = (r + .5) / rows * 2 * half - half, g = r >> 1, a = -W + n(4) + Math.floor(3.6 * grain(g, 8)) + (g === 7 ? 5 : 0), b = W - n(3) - Math.floor(4 * grain(g, 3)) + (g === 5 ? 7 : 0) - (g === 11 ? 6 : 0)          // one hangs out, one is torn
    for (let X = a; X < Math.min(b, W + 1); X++) { const y = -X / z - 28, h = high(r, y); if (h === -3) { put(X, r + board - top, M.dark, 0); continue } put(X, r + board - top, M.stick, -2.3 + h * .6 + (r & 1 ? .5 : -.5) + (high(r - 1, y) !== h ? .6 : 0) - (r < 3 || r > rows - 5 ? 1.2 : 0)); if (crack(x, y)) put(X, r + board - top, grain(X, r) > .8 ? M.eye : M.dark, -2) }
  }
  //   the signs: strokes from point to point, as wide as he is near, not enlarged dots
  for (let i = 0; i < SIGNS; i++) {
    const on = new Set(), rows_ = CUT[i], cell = (c, j) => rows_[j]?.[c] === "#", at = (c, j) => [-(-13 - i * 10 + j) - 28, c - 6 + (c > 5 ? 1 : 0) - .5 + (c === 5 ? .5 : 0) - half - 3], dot = (c, j) => { const [X, Y] = at(c, j); return [X * z, Y * z + .5] }
    const stroke = ([x0, y0], [x1, y1]) => { const l = Math.max(1, Math.ceil(2 * Math.hypot(x1 - x0, y1 - y0))); for (let q = 0; q <= l; q++) { const x = x0 + (x1 - x0) * q / l, y = y0 + (y1 - y0) * q / l; for (const [u, v] of [[0, 0], [.9, 0], [0, .9], [.9, .9]]) on.add(Math.floor(x + u - .45) + "," + Math.floor(y + v - .45)) } }
    for (let j = 0; j < rows_.length; j++) for (let c = 0; c < 11; c++) if (cell(c, j)) { stroke(dot(c, j), dot(c, j)); for (const [u, v] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) if (cell(c + u, j + v) && !(u && v && (cell(c + u, j) || cell(c, j + v)))) stroke(dot(c, j), dot(c + u, j + v)) }
    for (const q of on) { const [x, y] = q.split(",").map(Number); put(x, y, M.eye, grain(x >> 1, y >> 1) > .84 ? 0 : grain(x + 9, y + i * 3) > .86 ? -2 : -1.4) }
  }
  for (let j = n(-2); j < n(13); j++) for (const i of [0, 1, 2]) if (!(j > n(11) && i)) put(n(28) + i + Math.round(1.8 * Math.sin(j * .24)), j - n(8), M.coat, i > 1 ? -.4 : i ? .4 : 1)          // the ribbon
  s.more = {at: i => [(i * 10 - 19) * z, -(half + 3) * z]}; return s
}
// The shut book hanging by its back: the cover to us, and beside it, on the outer side, the leaves. 0,0 is the top of the back where he has it.
// k: 1 at his side, 0 seen straight from the front, as it comes out of his lap. lean: how far its lower end swings aside
const LEAF = 1
export function carried({k = 1, lean = -2, under = true} = {}) {
  const s = new Sheet(84, 60, 42, 10), z = s.z, H = Math.round(37 * z), TOP = Math.round(4 * z), w = Math.round(lerp(50, 28, k) * z), leaves = Math.round(6 * k * z), all = w + leaves + (k > .4 ? 2 : 0), L = -Math.round(all / 2) + Math.round(k), dx = y => Math.round(lean * y / H), at = (x, y, m, l, nx = 0, ny = 0) => s.put(L + x + dx(y) + s.ox, y + s.oy, m, nx, ny, l)
  s.group(() => {
  // the back: round, on top, two ribs across it
  for (let y = 0; y < TOP; y++) for (let x = [2, 1, 0, 0][y]; x < w - [2, 1, 0, 0][y]; x++) { const rib = x > 3 && x < 6 || x > w - 5 && x < w - 2; at(x, y, rib ? M.gold : M.tome, [1.6, 1, 0, -2][y] - (rib ? 1 : 0), 0, -.6) }
  for (let y = 2; y < TOP; y++) for (let x = w; x < all - 1; x++) at(x, y, M.tome, y === 2 ? .4 : -1.6, .3, -.4)          // the back goes on round the corner
  // the cover: leather, a gold line all round it, gold corners, one sign
  const cx = w / 2 - .5, cy = z < 1 ? 19.5 : 23.5, foot = H - 1
  for (let y = TOP; y < H; y++) for (let x = 0; x < w; x++) {
    const e = Math.min(x, w - 1 - x), f = foot - y, corner = e + f < 7, line = e === 3 && f >= 3 && y > TOP + 2 || f === 3 && e >= 3 || y === TOP + 3 && e >= 3, worn = grain(x >> 1, y) > .86 ? -.7 : grain(x, y >> 1) > .9 ? .6 : 0
    at(x, y, corner || line ? M.gold : M.tome, corner ? (e + f === 6 ? -2 : e === 0 || f === 0 ? -.2 : -1) : line ? -1.8 - (grain(x, y) > .8 ? 1 : 0) : 1.1 + worn + (e === 0 && x === 0 ? 1 : 0) - (f === 0 ? 1.4 : 0) - (y === TOP ? 1 : 0), x < 2 ? -.4 : 0, 0) }
  CUT[2].forEach((r, j) => [...r].forEach((c, x) => { if (c === "#") at(Math.round(cx - 5 + x), Math.round(cy - 3 + j), M.eye, grain(x + 6, j) > .75 ? -2.2 : -1.4) }))
  // the leaves, between the two boards and a little shorter
  if (leaves) for (let y = TOP; y < H; y++) { for (let i = 0; i < leaves; i++) { const x = w + i, end = H - 4 - (grain(i, 5) > .6 ? 1 : 0); if (y > end || y === TOP) { at(x, y, M.dark, 0); continue } const g = grain(i * 7 + (y + 9 * grain(i, 2) >> 3), i + 3); at(x, y, M.stick, LEAF + [-2.2, .5, -1.3, .7, -.9, .2][i % 6] + (g > .8 ? -1.6 : g < .15 ? .7 : 0) - (y < TOP + 3 ? 1.4 : 0)) }
    if (k > .4) at(all - 2, y, y > H - 6 ? M.gold : M.tome, y > H - 6 ? -.6 : 1.6, .5), y > TOP && y < H - 1 && at(all - 1, y, y > H - 6 ? M.gold : M.tome, y > H - 6 ? -1.4 : .2, .6) }
  })
  // below only the dark underside of the boards, and under that a little shadow on his coat and on the leg of the chair, none on the floor
  for (let x = -1; x <= all; x++) { const X = L + x + dx(H) + s.ox; for (const y of [H, H - 1, H + 1]) if (s.data[((y + s.oy) * s.w + X) * 4] === M.rim && x >= 0 && x < all) s.put(X, y + s.oy, M.dark, 0, 0, 0) }
  if (under) for (let x = 0; x < all; x++) { const X = L + x + dx(H); if (X > -13 && X < 14 && grain(X + 20, 3) > .4) s.put(X + s.ox, H + 1 + s.oy, M.dark, 0, 0, 0) }
  return s
}
// Out of his lap: he has it by the back and it swings up on its lower edge. deg: 20 as it lies, 90 hanging. The cover opens up towards us, the leaves turn away under it
export function lifted(deg) {
  const s = new Sheet(84, 76, 42, 10), a = deg * Math.PI / 180, c = carried({k: 0, lean: 0, under: false}), e = edge({lies: true}), up = Math.max(4, Math.round(37 * Math.sin(a))), low = Math.round(24 * Math.cos(a))
  const row = (from, y0, to, Y) => { for (let x = 0; x < s.w; x++) { const X = x - s.ox + from.ox; if (X < 0 || X >= from.w || y0 < 0 || y0 >= from.h) continue; const i = (y0 * from.w + X) * 4; if (from.data[i + 3]) s.data.set(from.data.subarray(i, i + 4), ((Y + s.oy) * s.w + x) * 4) } }
  for (let y = 0; y < low; y++) row(e, Math.floor((y + .5) / low * 24) + e.oy - 24, s, up + y)
  for (let y = -1; y < up; y++) row(c, y < 4 ? y + c.oy : Math.floor(4 + (y - 3.5) / (up - 4) * 33) + c.oy, s, y)
  return s
}
// The shut book on its way from his hand into his lap: a drawing for each angle, 0 upright, 90 on its side. 0,0 is its middle. Its upper cover comes into sight the further it goes over
export const HALF = 27.5, SIDE = 12, low = deg => { const a = deg * Math.PI / 180; return HALF * Math.cos(a) + SIDE * Math.sin(a) }          // how far its lowest corner is under its middle
export function tipped(deg, top = 11) {          // top: how much of the upper cover we see when it lies, less when he holds it higher
  const e = edge({lean: 0}), s = new Sheet(96, 96, 48, 48), a = deg * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), deep = top * n * n
  const back = (X, Y) => { const x = X * c + Y * n, y = -X * n + Y * c; return [Math.floor(x + e.ox), Math.floor(y - HALF + e.oy)] }
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const X = x - s.ox + .5, Y = y - s.oy + .5, [u, v] = back(X, Y); if (e.has(u, v)) { const i = (v * e.w + u) * 4, j = (y * s.w + x) * 4; s.data.set(e.data.subarray(i, i + 4), j); continue }
    let k = 0; for (let d = 1; d <= deep; d++) { const [p, q] = back(X, Y + d); if (e.has(p, q)) { k = d; break } } if (!k) continue; const w = Math.abs(X * c - 0) / HALF
    s.put(x, y, k > deep - 1 || w > .82 && (k < 4 || k > 8) ? M.gold : M.tome, 0, -.6, k > deep - 1 ? -1.4 : w > .82 ? -1.4 : grain(x >> 1, y) > .8 ? -.8 : .4) }
  return s
}

// The book at his belt, as monks carried theirs: its leather is longer than the book. It's gathered above it and laid over the belt as a flat, broad flap, sewn down below. 0,0 is the middle of the belt's lower edge, long: how far down the book's back is, x: how far aside it swings
export function girdled({long = 13, x = 0} = {}) {
  const s = new Sheet(64, 50, 32, 16), at = (d, k) => [x * (.4 + .6 * k) * k + d * (.5 + .5 * k), long * k + 2 * k]; s.group(() => { s.poly([[-4.4, -1], [4.4, -1], at(12, .45), at(12, 1), at(-12, 1), at(-12, .45)], M.tome, {flat: true, lift: 2.4})
    s.poly([[1, -1], [4.4, -1], at(12, .45), at(12, 1), at(4, 1), at(4, .45)], M.tome, {flat: true, lift: .2}); s.line([[1, 0], at(4, .45), at(3.4, 1)], 1, M.tome, {lift: -3})          // one broad fold, its far side in shadow
    s.poly([[-4.4, -6.4], [4.4, -6.4], [4.4, 1], [-4.4, 1]], M.tome, {flat: true, lift: 3}) })
  s.line([[-4, -6], [4, -6]], 1, M.tome, {lift: 4.6}); s.line([[-4, 1], [4, 1]], 1, M.tome, {lift: -3.4}); return s
}
// Its shadow on him: two dots along its own edge, on the side away from the candles and below, and only where his coat or his leg is behind it: the same cloth, darker. on: he himself; dx, dy: where the book's 0,0 lies on his sheet
export function shaded(o, on, dx, dy) {
  const b = carried(o), s = new Sheet(b.w, b.h, b.ox, b.oy), X = dx + on.ox - b.ox, Y = dy + on.oy - b.oy
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const p = x + X, q = y + Y; if (b.has(x, y) || p < 0 || q < 0 || p >= on.w || q >= on.h) continue; const near = b.has(x + 1, y) || b.has(x + 1, y - 1), k = (q * on.w + p) * 4; if (!on.data[k + 3] || !near && !b.has(x + 2, y - 1)) continue; const i = (y * s.w + x) * 4; s.data.set(on.data.subarray(k, k + 4), i); if (s.data[i] === M.rim) s.data[i] = M.dark; s.data[i + 3] = Math.max(1, s.data[i + 3] - (near ? 56 : 36)) }
  return s
}
// The same book in the teeth of the third head: its lip and four teeth over the book's back. 0,0 is the corner of the mouth
export function bitten() {
  const s = new Sheet(40, 16, 20, 6); s.group(() => s.poly([[-12, -3], [12, -3.4], [15, -1], [12, 1.4], [-10, 1.6]], M.pelt, {puff: 2, lift: -1})); for (const [x, l] of [[-7, 3], [-2, 3], [4, 3], [10, 5]]) s.line([[x, 1], [x + .4, 1 + l]], [2, 1], M.claw, {lift: 2}); return s
}
