// What he has made for it, all by himself: boards, paint, wax. Never a letter of what stands above: only how long a thing is and what kind it is.
import {MAT as M, Sheet, smooth, grain, soft} from "../paint.js"
export const ROW = 22, BOARD = 20, ROWS = 8, LEFT = 4, RIGHT = 243          // as high as a course of the wall above, so everything stands where it stands there
const r = (a, b) => 2 * grain(a * 7 + 3, b * 13 + 5) - 1
// A board, 0,0 is its upper left corner. The night of the wall is painted on it, with a wide brush; at both ends it wasn't enough
export function board(i) {
  const s = new Sheet(256, 34, 4, 6), a = LEFT + 2 + 2.4 * r(i, 1), b = RIGHT - 2 + 2.6 * r(i, 2), t = .7 * r(i, 3), u = .7 * r(i, 4), H = BOARD
  s.group(() => s.poly([[a, 1 + t], [a + 60, .6], [a + 150, .4 + u], [b, 1 + u], [b + 1, 6], [b - 1.4, 11], [b + .6, H - 1], [b - 70, H], [a + 90, H - .4 + t], [a, H - .6], [a - 1.2, 13], [a + .8, 7]], M.wood, {puff: 2.4, lift: 1.2, bump: (x, y) => 1.1 * Math.sin(y * 1.7 + 5 * soft(x * .035 + i * 9, y * .16)), tone: (x, y) => (soft(x * .05 + i * 5, y * .8) > .66 ? -1.2 : 0)}))
  const from = y => a + 7 + 7 * soft(y * .9, i * 3.1) + 3 * grain(y, i), to = y => b - 8 - 9 * soft(y * .8 + 40, i * 2.3) - 3 * grain(y + 9, i)
  for (let y = 2; y < H - 1; y++) for (let x = Math.ceil(from(y)); x < to(y); x++) { const dry = soft(x * .045 + 3 * i, y * 1.35), end = Math.min(x - from(y), to(y) - x); if (dry > .8 && end < 60 || y > H - 3 && dry > .55) continue; s.put(x + 4, y + 6, M.pelt, 0, -.15, -1.9 + 2.2 * soft(x * .03 + 7 * i, y * .9 + 5)) }
  // the joints, drawn with a finger
  for (const x of [58 + 40 * (i % 3) + 9 * r(i, 6), 150 + 22 * (i % 4) + 8 * r(i, 7)]) for (let y = 3; y < H - 2; y++) s.dot(Math.round(x + .8 * Math.sin(y * .7 + i)), y, M.dark, -1, 1 + (grain(y, i) > .7), 1)
  for (const [x, y] of [[a + 4, 5], [a + 4.6, H - 6], [b - 5, 5], [b - 4.4, H - 5]]) { s.dot(x, y, M.iron, 1.6, 2, 2, -.3, -.5); s.dot(x, y + 2, M.dark, -1, 2, 1) }
  return s
}
// The back of it, as it lies or falls: bare wood and two battens
export function rear(i) {
  const s = new Sheet(256, 34, 4, 6), a = LEFT + 2 + 2.4 * r(i, 1), b = RIGHT - 2 + 2.6 * r(i, 2), H = BOARD; s.group(() => s.poly([[a, 1], [b, .6], [b + 1, 8], [b - .6, H - 1], [a + 80, H], [a, H - .6], [a - 1, 9]], M.wood, {puff: 2.4, lift: 1.4, bump: (x, y) => 1.3 * Math.sin(y * 1.5 + 6 * soft(x * .03 + i * 4, y * .2)), tone: (x, y) => (soft(x * .06 + i * 3, y * .7) > .7 ? -1.6 : 0)}))
  for (const x of [38, 208]) { s.poly([[x, -1], [x + 9, -1.4], [x + 9.4, H + 1], [x + .4, H + 1.4]], M.wood, {puff: 2, lift: 2.2}); s.dot(x + 4, 4, M.iron, 1.6, 2, 2); s.dot(x + 4, H - 6, M.iron, 1.6, 2, 2) } return s
}
// Writing by somebody who has seen writing. len: how long, tall: how high the loops go, k: which one of them
export function scrawl(len, k = 0, tall = 4.4, lift = 1.5, w = 1.5) {
  const s = new Sheet(len + 14, 24, 3, 14), P = []; let x = 0, n = 0; const line = () => { if (P.length > 2) s.line(smooth(P, 4, false), w, M.lace, {lift, tone: (a, b) => (soft(a * .4 + k, b * .9) > .72 ? -1.6 : 0)}); P.length = 0 }
  while (x < len) { const g = grain(n, k + 31), up = g > .78 ? tall * 1.7 : tall * (.62 + .5 * grain(n, k + 7)), wide = 2.1 + 1.7 * grain(n, k + 3), low = g < .12 ? 3.4 : 0; if (grain(n, k + 60) < .15 && P.length > 5) { line(); x += 4.4; n++; continue } P.push([x, .6 * r(n, k)], [x + wide * .7, -up * .55], [x + wide * .55, -up], [x + wide * .1, -up * .62], [x + wide * .6, low + .4 * r(n, k + 1)]); x += wide * 1.25; n++ } line()
  if (k % 3 === 1) s.line([[len * .4, 1], [len * .4 + .4, 5.4]], 1, M.lace, {lift: lift - 1})          // too much paint on the brush
  return s
}
const ink = (s, p, w = 1.5, m = M.lace, lift = 1) => s.line(p, w, m, {lift})
// The signs, as he sees them. 0,0 is their middle, they're 13 wide or so
export const SIGNS = {
  folder(s) { ink(s, [[-6, -3], [-5.4, -6], [-1, -5.4], [0, -3.4], [6, -3.6], [6.4, 5.4], [-5.6, 6], [-6, -3], [5.8, -1.4]]); s.dot(-1, 1, M.cwax, 1.4, 2, 2) },
  video(s) { ink(s, [[-6, -6], [6.6, -5.4], [6, 6], [-6.4, 5.4], [-6, -6]]); for (const y of [-3.4, 2.6]) for (const x of [-4, 3]) s.dot(x, y, M.lace, 0, 1, 1); s.poly([[-2, -3.4], [3.4, .4], [-2.4, 3.6]], M.cwax, {flat: true, lift: 1}) },
  text(s) { ink(s, [[-4.6, -6.4], [3, -6.6], [5, -4], [4.8, 6.4], [-5, 6], [-4.6, -6.4]]); for (const y of [-3, 0, 3]) ink(s, [[-2.6, y], [0, y + .7], [2.4, y - .3]], 1, M.lace, -.4) },
  picture(s) { portrait(s, .27) },
  box(s) { ink(s, [[-6, -3], [6, -3.6], [6.4, 5.6], [-6, 6], [-6, -3], [-3.6, -6], [4, -6.4], [6, -3.6]]); s.dot(-1, 0, M.gold, .5, 3, 3) },
  lens(s) { ink(s, smooth([[-1, -6.6], [3, -3], [0, 1.4], [-5, .6], [-6, -4]], 3).concat([[-1, -6.6]])); ink(s, [[1.6, 1], [6, 6.4]], 2.2); s.dot(-2, -3, M.gold, .4, 1, 2) },
  wheel(s) { ink(s, smooth([[0, -4.6], [4.4, -1], [3, 4], [-3, 4.4], [-4.8, 0]], 3).concat([[0, -4.6]])); for (const [x, y] of [[0, -7], [6, -4.4], [6.6, 3], [1, 7], [-6, 5], [-7, -2]]) ink(s, [[x * .7, y * .7], [x, y]], 1.6); s.dot(-1, 0, M.gold, .4, 2, 2) },
  other(s) { ink(s, smooth([[0, -6.4], [5, -3], [4.4, 3], [0, 6.4], [-5, 3], [-4.6, -3]], 3).concat([[0, -6.4]])); s.dot(-1, -2, M.lace, .4, 2, 3); s.dot(0, 3, M.cwax, 1.4, 1, 1) }
}
export const sign = k => { const s = new Sheet(24, 24, 12, 12); (SIGNS[k] || SIGNS.other)(s); return s }
// He, by himself. z: 1 as large as the picture at the side, .27 as in the row
export function portrait(s, z = 1) {
  const big = z > .5, p = q => q.map(([x, y]) => [x * z, y * z]); s.group(() => s.poly(p([[-25, -23], [24, -24.4], [25.4, 23], [-24, 24.4]]), M.wood, {puff: big ? 3 : 1, lift: 1.4})); s.poly(p([[-21, -19.4], [20.4, -20.4], [21, 19.4], [-20.4, 20]]), M.page, {flat: true, lift: 4.6, tone: (x, y) => (soft(x * .1 + 4, y * .9) > .6 ? -.8 : 0)})
  if (!big) { s.poly(p([[-13, 19], [-10, 4], [11, 4], [14, 19]]), M.cwax, {flat: true, lift: -.4}); for (const [x, y] of [[-3.2, -.6], [0, -2], [2.6, -.6]]) { s.dot(x - .6, y - .4, M.dark, 0, 2, 3); s.dot(x - .6, y - 1.6, M.dark, 0, 1, 1) } s.dot(-.6, -1.6, M.eye, .8, 1, 1); s.dot(.8, -1.4, M.eye, .8, 1, 1); return s }
  s.poly(smooth([[-17, 19.4], [-15, 6], [-8, 1], [8, 0], [15, 5], [18, 19]], 3), M.cwax, {flat: true, lift: .4, tone: (x, y) => (soft(x * .5, y * .12) > .6 ? -1 : 0)}); for (const x of [-4, 0, 4]) s.dot(x, 8 + x * x * .1, M.gold, 1, 2, 2)          // buttons he hasn't got
  const face = (x, y, w, d) => { s.poly(smooth([[x - w, y - 2], [x - w * .4, y - 6], [x + w * .5, y - 6], [x + w, y - 1], [x + w * .8, y + 5], [x, y + 7], [x - w * .8, y + 5]], 3), M.dark, {flat: true, lift: 2}); for (const e of [-1, 1]) s.poly([[x + e * w * .9, y - 2], [x + e * w * .8 + d, y - 13], [x + e * w * .1, y - 5]], M.dark, {flat: true, lift: 2}) }
  face(-12, -4, 6, -1); face(12, -3, 6, 1); face(0, -6, 7.4, 0)
  for (const [x, y, a] of [[-14.6, -5, 1], [-10, -5.6, 2], [-3.6, -8, 2], [2.4, -7, 3], [10, -4, 2], [14, -5.4, 1]]) s.dot(x, y, M.eye, 1, a, a)          // one is larger than the other
  for (const [x, y, n] of [[-15, 0, 3], [-4.6, -1.4, 5], [9, 1, 3]]) for (let i = 0; i < n; i++) s.line([[x + i * 2, y], [x + i * 2 + 1, y + 2.4]], 1, M.bone, {lift: 1}); s.poly([[-6, -15], [-5, -20], [-2.4, -16.4], [0, -21], [2.6, -16.4], [5.4, -20], [6, -15]], M.gold, {flat: true, lift: 1})          // and a crown he hasn't got either
  s.line(smooth([[8, 15.4], [10, 12.6], [11, 16], [13, 13], [14, 16], [17, 14]], 3, false), 1, M.dark); return s
}
export const painting = () => { const s = new Sheet(60, 60, 30, 30); return portrait(s, 1) }
export const small = () => { const s = new Sheet(30, 30, 15, 15); return portrait(s, .36) }
// Wax, pressed on: what stands for a device. k: which one
export function wax(k) {
  const s = new Sheet(26, 26, 13, 13), p = []; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, d = 7.4 + 1.8 * r(i, k + 4); p.push([d * Math.cos(a), d * .96 * Math.sin(a)]) } p[2 + k][1] += 3.4; s.group(() => s.poly(smooth(p, 4), k ? M.iron : M.cwax, {puff: 3, lift: k ? -.4 : 1})); const m = k ? M.iron : M.cwax, L = {lift: k ? -2.8 : -1.4}
  if (k === 0) { s.line([[-4, -4], [4, -4], [2.4, 2], [-2.4, 2], [-4, -4]], 1.2, m, L); s.line([[-3, 4.4], [3, 4.4]], 1.2, m, L) } else if (k === 1) for (let i = -1; i < 2; i++) { s.line([[-4.4, i * 3.2], [4.4, i * 3.2 - .5]], 1, m, L); s.line([[i * 3, -4.4], [i * 3 + .4, 4.4]], 1, m, L) } else { s.line([[0, -5], [4.4, 3], [-4.4, 3], [0, -5]], 1.2, m, L); s.line([[-4.4, -2], [4.4, -2], [0, 5], [-4.4, -2]], 1.2, m, L) } return s
}
// The keys at the bottom, five little boxes
export function key(k) { const s = new Sheet(26, 16, 13, 8), w = k === 3 ? 9 : 5; ink(s, [[-w, -5], [w, -5.4], [w + .4, 4.6], [-w - .4, 5], [-w, -5]], 1.2, M.lace, -.6); ink(s, smooth([[-w + 2.4, .4], [-w + 3.6, -1.6 + k % 2], [-w + 5, .8], [w - 3.4, -1.2], [w - 2, .6]], 3, false), 1.2, M.lace, .6); return s }
// Fingers over the edge of a board, from behind. 0,0 is the edge, in the middle of them. n: how many, bent: 0 they only just come, 1 they hold
export function claws({n = 4, bent = 1, k = 0} = {}) {
  const s = new Sheet(40, 26, 20, 12), W = 5.2; for (const i of [3, 0, 2, 1].filter(i => i < n)) { const x = (i - (n - 1) / 2) * W, d = 2 + (6.4 + 1.4 * Math.sin(i * 1.4 + .5) + .6 * r(i, k)) * bent; s.group(() => { s.line([[x - .4, -4], [x, -1], [x + .3, d * .55]], [5, 5.6, 4.8], M.pelt, {lift: 1.6}); s.line([[x + .3, d * .5], [x + .5, d * .84], [x + .2, d + 2.6]], [3.6, 2.8, .8], M.claw, {lift: 1}) }) } return s
}
// Paint that runs down. h: how far
export function runs(h, k = 0, on = false) { const s = new Sheet(14, h + 12, 7, 2); s.group(() => { s.line([[0, 0], [.4 * r(k, 1), h * .5], [0, h]], [3.2 + (k % 2), 2.4, 3.4], M.cwax, {lift: .8}); if (!on) s.line([[0, h - 2], [0, h + 1.4]], [3.6, 3], M.cwax, {lift: 1.8}) }, null); return s }
// The rope, from one board to the next
export const rope = h => { const s = new Sheet(6, h + 2, 3, 0); for (let y = 0; y < h; y++) { s.put(2 + (y % 4 > 1), y, M.stick, -.3, 0, 1.4); s.put(3 + (y % 4 > 1), y, M.stick, .5, 0, y % 4 ? -.6 : .6) } return s }
// His brush, 0,0 is where he holds it, the hair is up
export function brush() { const s = new Sheet(20, 56, 10, 40); s.group(() => { s.line([[0, 12], [.6, -8], [0, -20]], [2, 3, 3.4], M.wood, {lift: 2}); s.line([[0, -19], [0, -24]], [5, 6], M.iron, {lift: .6}); s.poly([[-3.4, -24], [3.4, -24], [4.4, -30], [2, -35], [.6, -33], [-1, -37], [-4, -31]], M.cwax, {puff: 2, lift: 1}) }); return s }
// Fingers round the side of the board he holds before him. They come from the left, 0,0 is the edge
export function holds(k = 0) { const s = new Sheet(34, 40, 12, 20); for (const i of [3, 0, 1, 2]) { const y = (i - 1.5) * 5.4, d = 6.6 + 1.6 * Math.sin(i * 1.3 + .6) + .5 * r(i, k + 9); s.group(() => { s.line([[-5, y - .6], [-1, y], [d * .5, y + .3]], [5, 5.6, 4.8], M.pelt, {lift: 1.6}); s.line([[d * .46, y + .3], [d * .84, y + .6], [d + 3, y + .8]], [3.6, 2.8, .8], M.claw, {lift: 1}) }) } return s }
// What he paints with on the end of his nose, and the drop that falls from the brush
export function blot() { const s = new Sheet(16, 14, 8, 6); s.group(() => s.poly(smooth([[-4, -2], [-1, -4], [3, -3], [5, 0], [2, 2.6], [1, 5], [-.6, 2.6], [-4, 2]], 3), M.cwax, {puff: 2, lift: 1.4}), null); return s }
// ---- the last board: a cave is painted on it, with him in his chair. Quite well, really.
// It's the picture of the cave itself, gone over with a brush: every point takes the colour of the calmest of the four corners round it, and there are fewer colours than there were
export const EDGE = 9
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export function* strokes(px, w, h, x0 = 0, y0 = 0, x1 = w, y1 = h) {
  const out = new Uint8Array(px), at = (x, y) => (clamp(y, 0, h - 1) * w + clamp(x, 0, w - 1)) * 3; for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) { let best = 1e9, c = null; for (const [a, b] of [[-3, -1], [0, -1], [-3, 0], [0, 0]]) { let R = 0, G = 0, B = 0, q = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const o = at(x + a + i, y + b + j), u = px[o], v = px[o + 1], z = px[o + 2], l = u + v + z; R += u; G += v; B += z; q += l * l } const m = (R + G + B) / 8, d = q / 8 - m * m; if (d < best) { best = d; c = [R / 8, G / 8, B / 8] } } const o = at(x, y), g = 1 + .16 * (soft(x * .13, y * 1.1) - .5); for (let i = 0; i < 3; i++) out[o + i] = clamp(Math.round(c[i] * g / 17) * 17, 0, 255) } if (y % 3 === 2) yield
  } return out
}
// How bright a flat piece is at a point of the picture, in the steps of light.js: so that a painted colour comes out as it was
export function* steps(f, w, h) {
  const out = new Float32Array(w * h), book = f.book || [0, 0, 0]; for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) { const X = x + .5, Y = y + .5; let hot = 0, other = 0; for (const l of f.lamps) { const a = l.x - X, b = l.y - Y, c = l.z - 8, d = Math.sqrt(a * a + b * b + c * c), e = 1 + d * d / (l.r * l.r), k = l.k * Math.max(0, c / d * .82 + .18) / (e * Math.sqrt(e)), o = l.own || 0; hot += k * (1 - o); other += k * o } const a = book[0] - X, b = book[1] - Y, d = Math.sqrt(a * a + b * b + 324), red = book[2] * .62 * (18 / d * .95 + .05) / (1 + d * d / 800); hot = (1 - Math.exp(-hot * 1.15)) * .74; other = (1 - Math.exp(-other * .95)) * .84; out[y * w + x] = .42 + .13 * clamp(Math.floor((.22 + hot + other + red + .099 * (f.pale ?? 1)) * 7.2), 0, 7) } if (y % 3 === 2) yield
  } return out
}
// The board with the picture, and raw wood round it. light: steps()
export function* last(px, light, w, h) {
  const E = EDGE, s = new Sheet(w + 2 * E + 4, h + 2 * E + 4, E + 2, E + 2), D = s.data, grained = up => ({puff: 3, lift: 1.4, bump: (x, y) => 1.1 * Math.sin((up ? x : y) * 1.4 + 5 * soft((up ? y : x) * .03, (up ? x : y) * .14))})
  for (const [up, ...p] of [[1, [-E, -E], [4, -E + 1], [4, h * .5], [3.4, h + E], [-E, h + E], [-E + 1, h * .6]], [1, [w - 4, -E], [w + E, -E + 1], [w + E - 1, h * .5], [w + E, h + E], [w - 4, h + E]], [0, [-E + 1, -E + 1], [w * .5, -E], [w + E - 1, -E + 1], [w + E - 1, 4], [-E + 1, 4]], [0, [-E + 1, h - 4], [w + E - 1, h - 4], [w + E - 1, h + E], [w * .4, h + E - 1], [-E + 1, h + E]]]) { s.group(() => s.poly(p, M.wood, grained(up))); yield }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) { const near = Math.min(x, y, w - 1 - x, h - 1 - y); if (near < 3 && soft(x * .3 + 5, y * .3) * 3.4 > near + 1.4) continue; const o = (y * w + x) * 3, k = 1 / light[y * w + x], i = ((y + s.oy) * s.w + x + s.ox) * 4; D[i] = 255; for (let j = 0; j < 3; j++) D[i + 1 + j] = Math.max(j === 2 ? 1 : 0, Math.min(255, px[o + j] * k)) } if (y % 40 === 39) yield }
  return s
}
// Only what is different when all of them have their eyes shut. It's looked for only where the second picture was gone over with the brush as well: everywhere else it's the cave itself, sharp, and has no business on a painting
export function shut(px, other, light, w, h, [x0, y0, x1, y1]) { const s = new Sheet(w, h, 0, 0); for (let i = 0; i < w * h; i++) { const o = i * 3, x = i % w, y = Math.floor(i / w); if (x < x0 || x >= x1 || y < y0 || y >= y1 || Math.abs(px[o] - other[o]) + Math.abs(px[o + 1] - other[o + 1]) + Math.abs(px[o + 2] - other[o + 2]) < 30) continue; const k = 1 / light[i]; s.data[i * 4] = 255; for (let j = 0; j < 3; j++) s.data[i * 4 + 1 + j] = Math.max(j === 2 ? 1 : 0, Math.min(255, other[o + j] * k)) } return s }
