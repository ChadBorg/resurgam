// The gauntlet: what the bone gun leaves on his hand. Two bats are in it, so it is two wings, back to back: from the stone on the back of the hand the fingers of the one run out
// to his knuckles, from the stone below the wrist those of the other run back to the rim of the cuff. The bands at the wrist are where they are riveted to each other.
// His hand stays his hand: it is laid over the same lines, a point wider at the knuckles and nowhere else. What makes it large is the cuff.
import {MAT as M, Sheet, grain, smooth} from "./paint.js"
// Black steel is drawn, not lit: which of its eight steps a point has is written down here. 2 its dark side, 3 its light one, 5 an edge, 6 silver
const S = i => (i - 2) * 2 + .1, R = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k
const steel = (s, x, y, i) => s.put(Math.floor(x) + s.ox, Math.floor(y) + s.oy, M.steel, 0, 0, S(i))
const poly = (s, p, i) => s.poly(p, M.steel, {flat: true, lift: S(i)}), line = (s, p, i, w = 1) => s.line(p, w, M.steel, {lift: S(i)})
const wine = (s, p, l = 0) => s.poly(p, M.lining, {flat: true, lift: l}), glow = (s, x, y, l) => s.put(Math.floor(x) + s.ox, Math.floor(y) + s.oy, M.ember, 0, 0, l)

// The edge of steel: no line drawn round it, but its own outermost points: light where they look up or to the left, dim on the other side. So nothing gets wider, and a thin dark claw stays dark
export const edged = (s, draw) => s.group(() => {
  draw(); const {w, h, data: d, mask} = s, [x0, y0, x1, y1] = s.box, free = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !mask[y * w + x], todo = []
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; if (!mask[i]) continue; const l = free(x - 1, y), r = free(x + 1, y), u = free(x, y - 1), v = free(x, y + 1); if (!(l || r || u || v)) continue
    const m = d[i * 4], had = (d[i * 4 + 3] - 128) / 16; if (m !== M.steel || had >= S(5) - .1) continue; const lit = l && !r || u && !v && !r || l && r && u, a = lit ? l ? 1 : 0 : r ? -1 : 0, b = a ? 0 : u ? 1 : -1, k = ((y + b) * w + x + a) * 4, by = (d[k + 3] - 128) / 16          // what lies behind it: a crack goes through the edge, a lip lights it up
    todo.push([x, y, S(d[k] === M.steel && by < S(1) - .1 ? lit ? 4 : 3 : lit ? by > S(4) ? 6 : 5 : 4)]) }
  for (const [x, y, t] of todo) s.put(x, y, M.steel, 0, 0, t)
}, 0)

// A finger in plates, along the same way his own finger goes: knuckle, two bends, where the claw begins, its tip. Three or four large ones, as on a real glove: the one nearer to the hand lies over the next,
// so each begins in the dark and ends in a light lip. Down its light side runs one streak, as on anything round and polished. open: how far the cracks gape, it bends or something pushes from below
const across_ = [[.17, 3], [.36, 5], [.5, 3], [.67, 2], [.86, 1], [2, 2]], SHADE = {top: [2, 4, 2, 1, 0, 1], mid: [3, 5, 3, 2, 1, 2], low: [4, 6, 4, 3, 2, 3], lip: [5, 6, 5, 4, 3, 3], crack: [0, 1, 0, 0, 0, 0]}
const shade = (row, i, n) => SHADE[row][across_.findIndex(([u]) => (i + .5) / n < u)]
export function scaled(s, way, w, {across = false, open = 0, long = 2, flip = false} = {}) {
  const A = across ? 0 : 1, C = 1 - A, n = way.length, a0 = Math.round(way[0][A]), a1 = Math.round(way[n - 2][A]), d = Math.sign(a1 - a0) || -1, len = Math.abs(a1 - a0), [b1 = len >> 1] = way.slice(1, n - 2).map(p => Math.abs(Math.round(p[A]) - a0))
  const dot = (a, c, i) => { const [x, y] = across ? [a, c] : [c, a]; steel(s, x, y, i) }, raw = (a, c) => { const [x, y] = across ? [a, c] : [c, a]; s.put(x + s.ox, y + s.oy, M.lining, 0, 0, 2) }
  const mid = a => { let i = 0; while (i < n - 2 && (a - way[i + 1][A]) * d > 0) i++; const p = way[i], q = way[i + 1], k = (a - p[A]) / (q[A] - p[A] || 1); return p[C] + (q[C] - p[C]) * k }
  const row = (e, kind, W) => { if (e < 0 || e > len) return; const a = a0 + d * e, l = Math.round(mid(a) - W / 2); for (let i = 0; i < W; i++) { const j = flip ? W - 1 - i : i; if (kind === "crack" && open > .5 && j && j < W - 1) raw(a, l + i); else dot(a, l + i, shade(kind, j, W)) } }
  const plate = (p, q, W) => { for (let e = p; e <= q; e++) row(e, e === q ? "lip" : e === p && p > 0 ? "top" : e === q - 1 ? "low" : "mid", W); row(q + 1, "crack", w - 1) }
  if (b1 > 11) { plate(0, b1 - 9, w); plate(b1 - 7, b1 - 4, w) } else plate(0, b1 - 4, w); plate(b1 - 2, b1 + 2, w + 1); if (len - b1 > 5) plate(b1 + 4, len, w); else for (let e = b1 + 4; e <= len; e++) row(e, e === len ? "lip" : "mid", w)
  // the claw: out of the last plate and as wide as it, longer than his own; dark steel, and only one edge of it is light
  const tip = way[n - 1], u = [tip[0] - way[n - 2][0], tip[1] - way[n - 2][1]], end = [tip[0] + u[0] / Math.hypot(...u) * long, tip[1] + u[1] / Math.hypot(...u) * long], far = Math.round(Math.abs(end[A] - a1)), root = mid(a1)
  for (let j = 1; j <= far; j++) { const c = Math.max(1, Math.round((w - .6) * (1 - (j - 1) / far) ** .9)), m = root + (end[C] - root) * (j / far) ** 1.6, l = Math.round(m - c / 2); for (let i = 0; i < c; i++) { const q = flip ? c - 1 - i : i; dot(a1 + d * j, l + i, j === 1 ? 0 : c === 1 ? 6 : q === 0 ? 4 : q === c - 1 ? 1 : 2) } }
}
// A stone: a smooth dome in a collar. Dark at its edge, one spot of light, and at its lower edge a glow that comes from inside. lit: 0 asleep to 1. crack: how much of it is split
const DOME = {3: ["0110", "1221", "1231", "0110"], 5: [".111.", "12221", "12232", "13322", ".121."], 6: [".1111.", "122211", "122221", "112332", "113432", ".1222."], 7: ["..111..", ".12211.", "1222111", "1221122", "1112332", ".113432", "..1222."]}
export function stone(s, x, y, size, {lit = .5, collar = 5} = {}) {
  const D = DOME[size], X = Math.round(x - size / 2), Y = Math.round(y - size / 2)
  s.group(() => { for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) if (D[j][i] !== "." && D[j][i]) steel(s, X + i, Y + j, 0) }, 0)
  for (let j = -1; j <= size; j++) for (let i = -1; i <= size; i++) { const on = D[j]?.[i] && D[j][i] !== "."; if (on) continue; const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => D[j + b]?.[i + a] && D[j + b][i + a] !== "."); if (near) steel(s, X + i, Y + j, i + j < size - 1 ? collar : 3) }
  D.forEach((r, j) => [...r].forEach((c, i) => { if (c === ".") return; glow(s, X + i, Y + j, [-3, -2.4, -.8, .8, 2][+c] + (lit - .5) * 3) })); glow(s, X + 1, Y + 1, 4)
}
// Signs cut into the metal, one stroke leading into the next, as on his seal: the ground of the cut glows, its upper edge throws a shadow into the steel and its lower one catches light.
// flow: how far the light has run along them from the stone, 0 to 1
const SIGNS = {
  A: ["....#....", "....#....", ".#..#..#.", "..#.#.#..", "...###...", "....#....", ".######..", ".#..#..#.", "....#..#.", "...#.#...", "...#.#...", "....#...."],
  L: ["..#..", "..#..", "#.#.#", ".###.", "..#..", "####.", "#.#.#", ".#.#.", "..#.."], R: [".##..", "#..#.", ".###.", "...#.", ".####", "#..#.", ".#.#.", "..##.", "...#."], S: ["..#..", "#.#..", ".##.#", "..##.", "..#..", ".####", "#.#..", "..#..", ".#.#.", "..#.."]}
export function cut(s, n, x, y, lit = .5, flow = 1) {
  const G = SIGNS[n], on = (i, j) => G[j]?.[i] === "#"; G.forEach((r, j) => [...r].forEach((c, i) => { if (c === "#") return; if (on(i, j + 1)) steel(s, x + i, y + j, 0); else if (on(i, j - 1)) steel(s, x + i, y + j, 4) }))
  G.forEach((r, j) => [...r].forEach((c, i) => { if (c === "#") glow(s, x + i, y + j, -2.6 + 3.4 * lit + (flow < 1 ? Math.max(-1.4, 1.2 - Math.abs(j / G.length - flow) * 6) : 0)) }))
}
// ---- the hand from its back, fingers up, as he shows it. 0,0 is his wrist. The ways of the fingers are those of his own hand (naberius.js, WAYS)
export const OPEN = [[[9.2, -16], [12.2, -25], [13.2, -31], [12.4, -38]], [[2.8, -18], [3.6, -28], [3.4, -35], [1.4, -42]], [[-3.4, -17.4], [-4.8, -27], [-6.4, -33], [-9.4, -39.6]], [[-8.8, -14], [-11.8, -22], [-14, -27], [-17.6, -32.4]], [[9, -5], [15.6, -12.6], [19.6, -18.4], [21.6, -26]]]
const arc = (a, b, sag, n = 6) => Array.from({length: n + 1}, (_, i) => { const k = i / n; return [mix(a[0], b[0], k), mix(a[1], b[1], k) + sag * 4 * k * (1 - k)] })
// Bands across the wrist, each a shallow arch, its edge standing out a little over the next one: a light edge, a dark body, and the shadow under it
const bands = (s, list) => { for (const [y, w, sag] of list) for (let x = -w; x <= w; x++) { const k = x / w, v = y + sag * (1 - k * k); steel(s, x, v, k < -.2 ? 6 : k < .35 ? 5 : 3); steel(s, x, v + 1, k < 0 ? 3 : 2); if (Math.abs(x) < w) steel(s, x, v + 2, 0) } }
const seam = (s, p, l = 1) => s.line(p, 1, M.lining, {lift: l})

// What comes out from under the rim and goes up his arm: thin runners with thorns, one here and one there, as on blackthorn: each grows out of a small thickening and leans forward.
// They go across in front and vanish behind him. dig: 0 they lie loose, 1 they have pulled tight: the cloth is pressed in under them and swells beside them, the thorns are in, and there it glows
const RUNS = [[[3, 30], [0, 35], [-5, 38.6], [-9, 40]], [[9, 43], [4, 47.6], [-3, 50.6], [-9, 54]], [[-6, 29], [-4.4, 38], [0, 44.4], [5, 50], [5.4, 57], [1.6, 62.6]]]
export const PRESS = [[-9, 40], [9, 43], [-9, 54]]          // where they go round the edge of the arm
export function runner(s, pts, {dig = 0, ends = false, seed = 1} = {}) {
  const p = smooth(pts, 7, false), n = p.length, cloth = (x, y, l) => s.put(Math.floor(x) + s.ox, Math.floor(y) + s.oy, M.coat, 0, 0, l), thin = i => ends && i > n * .72 || Math.abs(p[i][0]) > 8.6
  for (const [x, y] of p) { cloth(x, y + 2, dig > .3 ? -4 : -2.4); if (dig > .3) { cloth(x, y + 3, -2); cloth(x, y - 2, 1.4) } }
  p.forEach(([x, y], i) => { if (!thin(i)) steel(s, x, y + 1, 0); steel(s, x, y, thin(i) ? 3 : 2) }); p.forEach(([x, y], i) => { if (!thin(i)) steel(s, x, y - 1, i % 9 < 5 ? 5 : 3) })
  for (let i = 3 + seed * 2 % 5, k = 0; i < n - 3; i += 7 + (k * 3 + seed) % 4, k++) { const [x, y] = p[i], [u, v] = p[Math.min(n - 1, i + 2)], l = Math.hypot(u - x, v - y) || 1, a = [(u - x) / l, (v - y) / l], up = (k + seed) % 2 ? -1 : 1, N = [-a[1] * up, a[0] * up], h = up > 0 ? 1 : 0, at = q => [x + N[0] * (q + h) + a[0] * q * .7, y + N[1] * (q + h) + a[1] * q * .7]
    steel(s, x + N[0] * (1 + h) - a[0], y + N[1] * (1 + h) - a[1], 3); if (dig < .5) for (const q of [1, 2, 3]) steel(s, ...at(q), q === 3 ? 6 : 5); else { steel(s, ...at(1), 5); for (const q of [2, 3]) glow(s, ...at(q), q === 2 ? 1.6 * dig : -.8); glow(s, at(2)[0] + 1, at(2)[1], -1.6); glow(s, at(2)[0] - 1, at(2)[1], -1.6) } }
}
// A: two wings. B: the knight of 1570. C: the talon
export function shown(kind, {lit = .5, lit2 = .5, F = OPEN, tendrils = null, sleeve = false} = {}) {
  const s = new Sheet(90, 126, 45, 56); if (sleeve) s.group(() => arm(s, tendrils), M.rim, -.4); s.group(() => {
    if (tendrils !== null) RUNS.forEach((p, i) => runner(s, tendrils > .3 ? p : p.map(([x, y], k) => [x * (k && Math.abs(x) > 6 ? 1.16 : 1), y + (k % 2 ? 1 : 0)]), {dig: tendrils, ends: i === 2, seed: i + 1}))
  }, 0); edged(s, () => { CUFF[kind](s, lit, lit2); HAND[kind](s, F, lit, lit2) }); return s
}
const arm = (s, dig) => { const e = y => 7.6 + (y - 24) * .05 + (dig > .3 ? PRESS.reduce((v, [, q]) => v - 1.7 * Math.exp(-((y - q) ** 2) / 1.6), 0) + .8 : 0), L = [], Q = []; for (let y = 22; y <= 68; y++) { L.push([-e(y), y]); Q.push([e(y), y]) } s.poly([...L, ...Q.reverse()], M.coat, {puff: 6, tone: (x, y) => (dig > .3 ? .9 * Math.sin(y * 1.5 + x * .3) : .5 * Math.sin(y * .5 + x * .4))}) }
const PALM = [[-5, 2], [-5.6, -2], [-9.4, -7.6], [-12, -13], [-11.4, -16.4], [-6.4, -17.4], [-6, -19.6], [-.6, -20.4], [0, -21], [5.6, -20.8], [6.2, -18.6], [11.8, -18.4], [12.4, -12], [10, -5.4], [6, -.6], [5, 2]]
const leaf = s => { const p = [[5.4, .6], [6.6, -5], [10, -11], [13.6, -13], [17, -11.4], [15, -5.6], [9.6, 0]]; s.group(() => { poly(s, p, 2); poly(s, [p[0], p[1], p[2], p[3], [13, -8], [8.4, -1]], 3); line(s, [[8, -2.6], [11, -7.4], [13.4, -11.4]], 5); line(s, [p[3], p[4]], 6); line(s, [p[0], p[1], p[2], p[3]], 5) }, M.steel, S(0)) }          // the plate over the root of his thumb, on a hinge of its own
const all = (s, F, long = 1.6) => { s.group(() => { scaled(s, F[4], 6, {long: 1}); leaf(s) }, M.steel, S(0)); for (const i of [3, 0, 2, 1]) s.group(() => scaled(s, F[i], i === 3 ? 4 : 5, {long}), M.steel, S(0)) }
// Over a knuckle: a cap of its own with two faces, its point lies on the finger
const cap = (s, x, y, lean, up = 5, w = 3) => { const X = Math.round(x), Y = Math.round(y), t = [X + lean, Y - up]; poly(s, [[X - w, Y + 2], [X - w, Y - 1.4], t, [X + w, Y - 1.4], [X + w, Y + 2], [X, Y + 3]], 4); poly(s, [[X, Y + 3], t, [X + w, Y - 1.4], [X + w, Y + 2]], 2); line(s, [[X - w + .4, Y + 1.6], [X - w + .4, Y - 1.4], t], 6) }
const HAND = {
  A(s, F, lit) {
    all(s, F); const K = F.slice(0, 4).map(f => f[0]); poly(s, PALM, 2); poly(s, [[-5, 2], [-5.6, -2], [-9.4, -7.6], [-12, -13], [-8, -13], [-2, -3], [-1, 2]], 3); line(s, [[-3.4, 1], [-4, -3], [-8, -9.4]], 5); line(s, [[4, 1], [5, -2], [8.6, -7]], 1)
    // the wing: from the stone at its root to every knuckle a bone, light on one side, and the skin between them sunk and dark red
    const O = [0, -4]; for (let i = 0; i < 3; i++) { const a = K[i], b = K[i + 1]; wine(s, [O, [a[0] - .8, a[1] + 2.6], [b[0] + .8, b[1] + 2.6]], -.6) }
    for (const [i, [x, y]] of K.entries()) { line(s, [O, [x + .9, y + 2]], 0); line(s, [O, [x, y + 2]], i < 2 ? 4 : 5) }
    for (const [i, [x, y]] of K.entries()) cap(s, x, y, [1, 0, 0, -1][i])
    stone(s, 0, -6, 6, {lit})
  },
  B(s, F, lit) {
    all(s, F); poly(s, PALM, 3); poly(s, [[0, 2], [.6, -20], [5.6, -20.8], [6.2, -18.6], [11.8, -18.4], [12.4, -12], [10, -5.4], [6, -.6], [5, 2]], 2); line(s, [[-3.4, 1], [-4, -3], [-8.6, -10.4]], 5); line(s, [[-2.4, 1], [-3, -3], [-7.6, -10.4]], 4); line(s, [[4, 1], [5, -2], [9.6, -8]], 1, 2)
    // one twisted ridge over all four knuckles, and before it the edge of the plate, a shallow arch over every finger
    const K = F.slice(0, 4).map(f => f[0]), way = [[-11.6, -13.4], [-7, -15.4], [-1, -16.6], [5, -16], [11.8, -14]]
    for (const [x, y] of K) { poly(s, [[x - 2.6, y - 1], [x - 2, y - 3.6], [x + 2, y - 3.6], [x + 2.8, y - 1]], 4); line(s, [[x - 2, y - 3.6], [x + 2, y - 3.6]], 6) }
    for (let x = -12; x <= 12; x++) { let j = 0; while (j < 3 && x > way[j + 1][0]) j++; const p = way[j], q = way[j + 1], y = Math.round(mix(p[1], q[1], (x - p[0]) / (q[0] - p[0]))); for (let e = 0; e < 4; e++) steel(s, x, y - 2 + e, e === 3 ? 0 : (x + e + 40) % 4 === 0 ? 1 : [6, 4, 2][e]) }
    line(s, [[0, 0], [0, -13]], 5); stone(s, .5, -7, 5, {lit})
  },
  C(s, F, lit) {
    all(s, F, 4); const K = F.slice(0, 4).map(f => f[0]); poly(s, PALM, 2)
    // three plates, one shoved under the other, all pointing to the fingers; what shows between them is raw
    for (const [y, l] of [[-1, 9], [-6, 11]]) { poly(s, [[-l * .62, y + 3], [-l, y - 6], [-3, y - 7], [1, y - 11], [4, y - 7], [l, y - 6], [l * .6, y + 3]], 2); poly(s, [[-l * .62, y + 3], [-l, y - 6], [-3, y - 7], [1, y - 11], [0, y + 3]], 3); line(s, [[-l, y - 6], [-3, y - 7], [1, y - 11]], 6); line(s, [[1, y - 11], [4, y - 7], [l, y - 6]], 4); seam(s, [[-l, y - 7], [-3, y - 8], [1, y - 12], [4, y - 8], [l, y - 7]], 1) }
    for (const [i, [x, y]] of K.entries()) cap(s, x, y, [1.6, .6, -.6, -1.6][i], 7, 2.4)
    stone(s, 1, -5, 6, {lit})
  }
}
const CUFF = {
  A(s, lit, lit2) {
    const O = [0, 10], T = [[-14, 24], [-9.4, 30.4], [0, 36], [9.4, 30.4], [14, 24]], L = [[-5.4, 4], [-6.2, 9], [-9, 16]], e = [0, 1, 2, 3].map(i => arc(T[i], T[i + 1], -1.7, 6)), f = (p, k) => [mix(O[0], p[0], k), mix(O[1], p[1], k)]
    poly(s, [...L, ...e.flat(), ...L.map(([x, y]) => [-x, y]).reverse()], 2)
    for (const i of [0, 3]) wine(s, [f(e[i][0], .3), ...e[i].map(q => f(q, .88)), f(e[i].at(-1), .3)], i ? -1.4 : .4); poly(s, [O, ...e[1].map(q => f(q, .9))], 3)          // outside the skin between the bones, sunk and dark red; along the ridge it is steel, and there the signs are
    for (const i of [1, 3]) { line(s, [f([T[i][0] + 1, T[i][1]], .2), [T[i][0] + 1, T[i][1] - 1]], 0); line(s, [f(T[i], .2), T[i]], i < 2 ? 4 : 3) } line(s, [[-3.4, 5], [-3.6, 9], [-4.4, 13]], 5); line(s, [[-2.4, 5], [-2.4, 9]], 3); line(s, [f(T[2], .84), T[2]], 6); poly(s, [O, f(e[2][0], .9), f(e[2][3], .9), f(e[2].at(-1), .9)], 2)
    line(s, [...L, T[0]], 5); line(s, [...L.map(([x, y]) => [-x, y]), T[4]], 3); e.forEach((p, i) => line(s, p, i < 2 ? 6 : 5)); for (const t of T) line(s, [t, f(t, 1.09)], 6)
    cut(s, "A", -4, 18, lit2)
    bands(s, [[6, 7, 1], [3.4, 7, 1], [.8, 6, 1], [-1.8, 6, 1]]); stone(s, .5, 14, 5, {lit: lit2})
  },
  B(s, lit, lit2) {
    const a = [-12.6, 27], m = [-1, 35], b = [12.6, 27], L = [[-5.6, 6], [-6.4, 11], [-9.4, 19]], lo = arc(a, m, 1.2, 5), hi = arc(m, b, 1.2, 5)
    poly(s, [...L, ...lo, ...hi, ...L.map(([x, y]) => [-x, y]).reverse()], 3); poly(s, [[0, 6], m, ...hi, ...L.map(([x, y]) => [-x, y]).reverse()], 2)
    line(s, [[-3.4, 6], [-3.8, 11], [-5.4, 16]], 5); line(s, [[-2.4, 6], [-2.8, 12], [-4, 17]], 4); line(s, [[4, 6], [4.6, 11], [6.4, 17]], 1, 2); line(s, [[0, 8], [-.6, 16]], 6); line(s, [[1, 8], [.6, 16]], 0); line(s, [[-.6, 29], [-1, 32]], 6); line(s, [...L, a], 5)
    for (const [e, i] of [[lo, 5], [hi, 4]]) { line(s, e.map(([x, y]) => [x, y - 3]), 1); line(s, e, i, 1.6) } const e = [...lo, ...hi.slice(1)]; for (let i = 0; i < 26; i++) { const k = i / 25 * (e.length - 1.001), j = Math.floor(k), u = k - j; steel(s, mix(e[j][0], e[j + 1][0], u), mix(e[j][1], e[j + 1][1], u), i % 3 === 2 ? 2 : 6) }
    cut(s, "A", -5, 17, lit2)
    bands(s, [[6, 7, 1], [3.4, 7, 1], [.8, 6, 1], [-1.8, 6, 1]])
  },
  C(s, lit, lit2) {
    // three points one behind the other, all of them back towards the elbow, as feathers lie
    for (const [y, w, t] of [[19, 11, 19], [11, 9.4, 15], [5, 7.4, 12]]) { const p = [[-w * .7, y - 3], [-w, y + 5], [-w - 2.4, y + 9], [-w * .5, y + 7.6], [0, y + t], [w * .5, y + 7.6], [w + 2.4, y + 9], [w, y + 5], [w * .7, y - 3]]; seam(s, p.slice(2, 7).map(([a, b]) => [a * .96, b + 1]), 1.4); poly(s, p, 2); poly(s, [p[0], p[1], p[2], p[3], p[4], [0, y - 3]], 3); line(s, [p[0], p[1], p[2]], 5); line(s, [p[2], p[3], p[4]], 6); line(s, [p[4], p[5], p[6]], 4); line(s, [[0, y - 2], p[4]], 5) }
    cut(s, "S", -8, 20, lit2); cut(s, "S", 4, 20, lit2); bands(s, [[4, 7, 1], [1.4, 7, 1], [-1.2, 6, 1]]); stone(s, .5, 20, 5, {lit: lit2})
  }
}
// ---- from the side, the thumb towards us, his palm to the left. The hand is thin; between thumb and first finger the plate is cut out in an arch, and in it one sees his own black
const EDGE = [[[2, -15], [3, -23], [.6, -30], [-4.6, -37]], [[4.6, -16], [7, -26], [5.4, -34], [.6, -41.4]], [[-3, -5], [-9, -11], [-11.4, -17], [-10.4, -24]]]
export function beside(kind, {lit = .5, lit2 = .5, F = EDGE, sleeve = false, long = kind === "C" ? 4 : 1.6} = {}) {
  const s = new Sheet(90, 110, 45, 56), fur = (p, l = 0) => s.poly(p, M.pelt, {flat: true, lift: l}); if (sleeve) s.group(() => s.poly([[-6, 20], [9, 24], [10, 50], [-6, 50]], M.coat, {puff: 5}), M.rim, -.4); edged(s, () => {
    SIDE[kind](s, lit, lit2)
    s.group(() => scaled(s, F[1], 5, {long}), M.steel, S(0)); fur([[-4, 1], [-5, -5], [-4, -11], [0, -16], [6, -17], [6, -4], [4, 2]]); fur([[-4, -4], [-1, -10], [2, -13], [2, -4]], -3); s.group(() => scaled(s, F[0], 5, {long}), M.steel, S(0))
    // the plate over his back, one stiff piece, seen on edge
    const back = [[-4.6, 2], [-4.8, -2.4], [-1.6, -4.4], [1, -8], [1.2, -13], [-.6, -16.4], [2, -19.4], [7.4, -20], [9.6, -16], [9.6, -9], [7.4, -3], [5.4, 2]]; poly(s, back, 3); poly(s, [[5.4, 2], [7.4, -3], [9.6, -9], [9.6, -16], [7.4, -20], [6, -12], [3, -4], [2, 2]], 2)
    line(s, [[-4.4, -2.4], [-1.6, -4.4], [1, -8], [1.2, -13], [-.4, -16.4]], 6); line(s, [[-.4, -16.6], [2, -19.4], [7.4, -20]], 6); if (kind !== "B") { poly(s, [[1, -16], [2, -20], [5, -25], [6.4, -20], [6, -15]], 4); poly(s, [[4, -15], [5, -25], [6.4, -20], [6, -15]], 2); line(s, [[1, -16], [2, -20], [4.6, -24.6]], 6) } else for (let i = 0; i < 9; i++) steel(s, i, -17.4 - i * .3 + (i % 3 ? 0 : .8), i % 3 ? 6 : 2)
    if (kind === "A") { line(s, [[4.4, -3], [4, -15]], 5); line(s, [[5.4, -3], [5, -15]], 0) }
    s.group(() => { scaled(s, F[2], 6, {long: 1}); poly(s, [[-1, 2], [-5.4, -1], [-9, -6.6], [-10.4, -12], [-6, -9.6], [-1.6, -5]], 3); poly(s, [[-1, 2], [-1.6, -5], [-6, -9.6], [-5, -4]], 2); line(s, [[-1.6, 1.4], [-5.4, -1], [-9, -6.6], [-10.4, -11.6]], 6) }, M.steel, S(0))
    bands(s, [[5.6, 6.6, .6], [3, 6.4, .6], [.4, 5.4, .6]]); poly(s, [[6, -14], [9.6, -13], [11, -10], [11, -5], [8.6, -2], [5, -1]], 2); stone(s, 6.6, -7.4, kind === "B" ? 5 : 6, {lit})
  }); return s
}
const SIDE = {
  A(s, lit, lit2) {
    const O = [6, 7], T = [[-9, 20], [-3, 26.6], [5, 31], [14, 35]], L = [[-5, 5], [-6, 10], [-7.6, 15]], B = [[6, 5], [8, 13], [11, 24]], e = [0, 1, 2].map(i => arc(T[i], T[i + 1], -1.5, 6)), f = (p, k) => [mix(O[0], p[0], k), mix(O[1], p[1], k)]
    poly(s, [...L, ...e.flat(), ...B.slice().reverse()], 2); for (const i of [0, 2]) wine(s, [f(e[i][0], .34), ...e[i].map(q => f(q, .88)), f(e[i].at(-1), .3)], i ? -.8 : .4); poly(s, [f(T[1], .3), ...e[1].map(q => f(q, .9)), f(T[2], .3)], 3); for (const i of [1, 2]) { line(s, [f(T[i], .2), T[i]], 4) }
    line(s, [...L, T[0]], 5); line(s, [...B, T[3]], 6); e.forEach((p, i) => line(s, p, 6)); for (const t of T) line(s, [t, f(t, 1.08)], 6); cut(s, "S", 0, 18, lit2); poly(s, [[7, 6], [10, 9], [11, 15], [11, 20], [7, 18]], 2); stone(s, 6.6, 12, 5, {lit: lit2})
  },
  B(s, lit, lit2) {
    const a = [-9, 24], b = [12, 33], L = [[-5, 5], [-5.6, 10], [-7.4, 18]], B = [[6, 5], [6.6, 12], [9.4, 22]], e = arc(a, b, 1.4, 8); poly(s, [...L, ...e, ...B.slice().reverse()], 3); poly(s, [[1, 6], [2.4, 16], [3, 29], ...e.slice(5), ...B.slice().reverse()], 2); line(s, [...L, a], 5); line(s, [[1, 7], [2, 16], [3, 27]], 5)
    line(s, e.map(([x, y]) => [x, y - 3]), 1); line(s, e, 5, 1.6); for (let i = 0; i < 22; i++) { const k = i / 21 * 7.999, j = Math.floor(k), u = k - j; steel(s, mix(e[j][0], e[j + 1][0], u), mix(e[j][1], e[j + 1][1], u), i % 3 === 2 ? 2 : 6) }
    cut(s, "L", -5, 17, lit2); cut(s, "R", 4, 18, lit2); stone(s, -3.4, 11.6, 5, {lit: lit2})
  },
  C(s, lit, lit2) {
    for (const [y, a, b, t] of [[17, -7.4, 11, 18], [10, -6.4, 9, 15], [4, -5.4, 7, 12]]) { const p = [[a * .7, y - 3], [a, y + 4], [a - 2.6, y + 8], [a + 5, y + 7], [b + 3, y + t], [b, y + 4], [b * .8, y - 3]]; seam(s, p.slice(2, 5).map(([u, v]) => [u, v + 1]), 1.4); poly(s, p, 2); poly(s, [p[0], p[1], p[2], p[3], [2, y - 3]], 3); line(s, p.slice(0, 3), 5); line(s, p.slice(2, 5), 6); line(s, p.slice(4), 4) }
    cut(s, "S", -4, 16, lit2); stone(s, 7, 18, 5, {lit: lit2})
  }
}
