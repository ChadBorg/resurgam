// The gauntlet: what the bone gun leaves on his hand. Two bats are in it, so it is two wings, back to back, and each grows out of its own stone: from the old one on the back of the hand
// the fingers of a wing run to his knuckles, from the new one below the wrist those of the other run back to the rim of the cuff. The bands at the wrist are where they are riveted to each other.
// His hand stays his hand: it is laid over the same lines, a little wider at the knuckles. What makes it large is the cuff.
import {MAT as M, Sheet, smooth} from "./paint.js"
// Black steel is drawn, not lit: which of its eight steps a point has is written down here. 2 its dark side, 3 its light one, 5 an edge, 6 silver
const S = i => (i - 2) * 2 + .1, R = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k, over = (p, q, k) => [mix(p[0], q[0], k), mix(p[1], q[1], k)]
const steel = (s, x, y, i) => s.put(Math.floor(x) + s.ox, Math.floor(y) + s.oy, M.steel, 0, 0, S(i)), step = (s, k) => (s.data[k * 4] === M.steel ? (s.data[k * 4 + 3] - 128) / 32 + 2 : 9)
// Everything is drawn as if the hand pointed up; on his arm the cuff is laid along it: Q says where a point goes
let Q = null; const q = p => (Q ? p.map(Q) : p), laid = (map, draw) => { const was = Q; Q = map; try { return draw() } finally { Q = was } }
const steel0 = steel, poly = (s, p, i) => s.poly(q(p), M.steel, {flat: true, lift: S(i)}), line = (s, p, i, w = 1) => s.line(q(p), w, M.steel, {lift: S(i)}), wine = (s, p, l = 0) => s.poly(q(p), M.lining, {flat: true, lift: l}), glow = (s, x, y, l) => s.put(Math.floor(x) + s.ox, Math.floor(y) + s.oy, M.ember, 0, 0, l)
const arc = (a, b, sag, n = 6) => Array.from({length: n + 1}, (_, i) => { const k = i / n; return [mix(a[0], b[0], k), mix(a[1], b[1], k) + sag * 4 * k * (1 - k)] })
// The edge of steel is no line round it, but its own outermost points: light where they look up or towards the light, dim on the other side. So nothing gets wider, and a thin dark claw stays dark.
// by: how light it is right behind the edge. A crack goes through it, a claw is sharp there
const edge = (lit, by, nail) => (nail ? (lit ? 6 : 2) : by < .6 ? (lit ? 4 : Q ? 4 : 2) : lit ? 5 : Q ? 4 : 3)
export function edged(s, draw, flip = false) {
  s.group(() => {
    draw(); const {w, h, mask} = s, [x0, y0, x1, y1] = s.box, f = flip ? -1 : 1, free = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !mask[y * w + x], todo = []
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = y * w + x; if (!mask[k] || s.data[k * 4] !== M.steel) continue; const l = free(x - f, y), r = free(x + f, y), u = free(x, y - 1), v = free(x, y + 1); if (!(l || r || u || v) || step(s, k) > 4.6) continue
      const lit = l && !r || u && !v && !r || l && r && u, to = lit ? l ? k + f : k + w : r ? k - f : k - w; todo.push([x, y, edge(lit, step(s, to), s.nails?.[to] || s.nails?.[k])]) }
    for (const [x, y, t] of todo) s.put(x, y, M.steel, 0, 0, S(t))
  }, 0)
}

// A finger in steel, along the same way his own finger goes: a straight tube, one pointed cap over the middle joint, which lies over the next tube like a scale, a straight tube, then the claw. One line of light runs down all of it.
// way: knuckle, two bends, where the claw begins, its tip. open: how far the gaps gape, it bends or something pushes from below
const TUBE = [[.2, 3], [.4, 4], [.6, 3], [.8, 2], [2, 1]], CAP = [[3, 4, 4, 3, 2, 1], [4, 5, 5, 3, 2, 1], [4, 6, 5, 3, 2, 1], [4, 5, 4, 3, 2, 1], [4, 5, 4, 2, 1, 1], [5, 5, 4, 2, 1, 1]]
export function scaled(s, way, w, {across = false, open = 0, long = 2, flip = false, claw = true} = {}) {
  if (!claw) way = [...way, way.at(-1)]          // one that is folded away shows no claw
  const A = across ? 0 : 1, C = 1 - A, n = way.length, a0 = Math.round(way[0][A]), a1 = Math.round(way[n - 2][A]), d = Math.sign(a1 - a0) || -1, len = Math.abs(a1 - a0), [b1 = len >> 1] = way.slice(1, n - 2).map(p => Math.abs(Math.round(p[A]) - a0)), nails = s.nails ||= new Uint8Array(s.w * s.h)
  const dot = (a, c, i, nail) => { const [x, y] = across ? [a, c] : [c, a], k = (y + s.oy) * s.w + x + s.ox; nails[k] = nail ? 1 : 0; i === null ? s.put(x + s.ox, y + s.oy, M.lining, 0, 0, 2) : steel(s, x, y, i) }
  const mid = a => { let i = 0; while (i < n - 2 && (a - way[i + 1][A]) * d > 0) i++; const p = way[i], q = way[i + 1], k = (a - p[A]) / (q[A] - p[A] || 1); return p[C] + (q[C] - p[C]) * k }
  const row = (e, W, tone) => { if (e < 0 || e > len) return; const a = a0 + d * e, l = Math.round(mid(a) - W / 2); for (let i = 0; i < W; i++) { const j = flip ? W - 1 - i : i, t = tone((j + .5) / W, j); if (t !== undefined) dot(a, l + i, t) } }
  const tube = u => TUBE.find(([v]) => u < v)[1], hole = open > .5 ? null : 0
  for (let e = 0; e <= len; e++) row(e, w, tube); row(b1 - 3, w, u => (open > .5 ? u > .1 && u < .9 ? null : 0 : u > .5 ? 0 : 1))
  for (let j = 0; j < 5 + w / 2; j++) row(b1 - 2 + j, j ? w + 1 : w, (u, i) => { const off = Math.abs(i - w / 2), to = j < 4 ? 9 : w / 2 + 3 - j; return off <= to ? CAP[Math.min(5, j)][Math.floor(u * 6)] : off <= to + 1 ? hole : undefined })
  if (!claw) return; const tip = way[n - 1], u = [tip[0] - way[n - 2][0], tip[1] - way[n - 2][1]], end = [tip[0] + u[0] / Math.hypot(...u) * long, tip[1] + u[1] / Math.hypot(...u) * long], far = Math.round(Math.abs(end[A] - a1)), root = mid(a1)          // out of the last tube, as wide as it, a point longer than his own: dark steel, and only its cutting edge is light
  for (let j = 1; j <= far; j++) { const c = Math.max(1, Math.round((w - .6) * (1 - (j - 1) / far) ** .9)), m = root + (end[C] - root) * (j / far) ** 1.6, l = Math.round(m - c / 2); for (let i = 0; i < c; i++) { const k = flip ? c - 1 - i : i; dot(a1 + d * j, l + i, j === 1 ? (k === 0 ? 1 : 0) : c === 1 ? 6 : k === 0 ? 3 : k === c - 1 ? 1 : 2, j > 1) } }
}
// A stone: a smooth dome in a collar. Dark at its edge, one spot of light, and at its lower edge a glow that comes from inside. lit: 0 asleep to 1
const DOME = {5: [".111.", "12221", "12221", "12332", ".232."], 6: [".1111.", "122211", "122221", "112332", "113432", ".1222."]}
export function stone(s, x, y, size, {lit = .5} = {}) {
  if (Q) [x, y] = Q([x, y]); const D = DOME[size], X = Math.round(x - size / 2), Y = Math.round(y - size / 2), on = (i, j) => D[j]?.[i] && D[j][i] !== "."
  for (let j = -2; j <= size + 1; j++) for (let i = -2; i <= size + 1; i++) if (!on(i, j)) { const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => on(i + a, j + b)); if (near) steel(s, X + i, Y + j, i + j < size - 1 ? 5 : 3) }
  D.forEach((r, j) => [...r].forEach((c, i) => { if (c !== ".") glow(s, X + i, Y + j, [-3, -2.6, -1.6, .4, 2.4][+c] + (lit - .4) * 3.4) })); glow(s, X + 1, Y + 1, lit > .3 ? 4 : -.6); if (lit <= .3) steel(s, X + 1, Y + 1, 5)
}
// The sign scratched into the cuff: the horns out of the fourth sign on his book, with the short stroke between them. They grow out of the stone and end before the rim, the same on both sides of the arm, so it stays a sign however the arm lies. Dark, hardly a glow in its ground; when the glove digs, it burns
function seal(s, o, end, lit, short) {
  const ink = p => (lit < .3 ? line(s, p, 0) : s.line(q(p), 1, M.ember, {lift: -4.4 + 5 * lit})), a = o[1] + 2, at = k => mix(a, end, k), horn = d => short ? [[d * 2, at(.06)], [d * 5.4, at(.24)], [d * 6.8, at(.52)], [d * 6, at(.86)]] : [[d * 1.6, at(.06)], [d * 4.2, at(.2)], [d * 5.4, at(.42)], [d * 4.8, at(.64)], [d * 2.6, at(.84)]]
  if (!short) line(s, horn(1).map(([x, y]) => [x + 1, y + .6]), 3); for (const d of [-1, 1]) ink(horn(d)); ink([[0, at(short ? .34 : .36)], [0, at(short ? .9 : .66)]])
}
// Bands across the wrist, each a shallow arch, its edge standing out a little over the next one: a light edge, a dark body, and the shadow under it
const bands = (s, list) => { for (const [i, [y, w, sag]] of list.entries()) { const b = arc([-w, y], [w, y], sag, 8), k = d => b.map(([a, c]) => [a, c + d]); if (Q) { line(s, k(1.6), 0, 1.4); line(s, b, 3, 1.6); line(s, b.slice(1, 5), i ? 3 : 4); continue } line(s, k(2), 0); line(s, k(1), 3); line(s, b.slice(4), 4); line(s, b.slice(0, 6), 5); line(s, b.slice(1, 4), 6) } }

// ---- the hand from its back, fingers up, as he shows it. 0,0 is his wrist
export const OPEN = [[[10.4, -17.4], [11.8, -27], [12, -32.6], [10.6, -39.4]], [[3.6, -19.6], [4.2, -29.8], [4, -36], [2.4, -43.4]], [[-3.4, -19], [-3.8, -28.8], [-4.4, -34.6], [-6.4, -41.4]], [[-10.2, -15.6], [-11.4, -23.8], [-12.6, -28.4], [-15.2, -34.4]], [[13, -8], [18.6, -15], [21, -19.6], [21.6, -27]]]
const BACK = [[-5.4, 2], [-6.4, -2], [-11, -8.4], [-14, -14.4], [-13.6, -17.8], [-7, -19], [-6.6, -21], [0, -21.8], [.6, -22.4], [7, -22], [7.4, -20], [14, -19.4], [14.4, -13], [11.4, -6], [6.6, -.8], [5.4, 2]]
// Over a knuckle: a cap with two faces, its point lies on the finger
export const capped = (s, [x, y], [a, b], w = 3, flip = false) => { const l = Math.hypot(a, b) || 1, u = [a / l, b / l], f = u[1] < 0 !== flip ? 1 : -1, n = [-u[1] * f, u[0] * f], at = (e, c) => [x + u[0] * e + n[0] * c, y + u[1] * e + n[1] * c], t = at(l, 0), k = flip ? -1 : 1; poly(s, [at(-2, -w * k), at(1.4, -w * k), t, at(1.4, w * k), at(-2, w * k), at(-3, 0)], 4); poly(s, [at(-3, 0), t, at(1.4, w * k), at(-2, w * k)], 2); line(s, [at(-1.6, (.4 - w) * k), at(1.4, (.4 - w) * k), t], 5) }
// A wing: all its bones come out of one point, the stone. The skin between them goes right down to it, sunk and dark red
function wing(s, o, ends, tones, bone) { for (let i = 0; i < ends.length - 1; i++) if (tones[i] !== null) { const c = [(o[0] + ends[i][0] + ends[i + 1][0]) / 3, (o[1] + ends[i][1] + ends[i + 1][1]) / 3]; wine(s, [o, ends[i], ends[i + 1]], tones[i] - 2.4); wine(s, [o, ends[i], ends[i + 1]].map(p => over(p, c, .3)), tones[i]) } ends.forEach((e, i) => line(s, [o, e], bone[i])) }
function back(s, F, lit) {
  s.group(() => {          // the thumb: a broad root out of the wrist, and between it and the plate a round arch, in which one sees his own black
    s.poly([[5, 1], [11, -5], [14, -13], [16, -14], [18, -9], [12, 0]], M.pelt, {flat: true, lift: -2.6}); scaled(s, F[4], 6, {long: 1}); const p = [[5, 2.4], [8.4, -1.6], [11.4, -7.4], [12, -12.4], [16, -14.4], [20, -12], [18.6, -5.6], [13, 1], [7, 3.4]]
    poly(s, p, 2); poly(s, [p[0], p[1], p[2], p[3], p[4], [15.4, -7.6], [9, 1]], 3); line(s, [[8, .6], [12.6, -5], [14.6, -11.4]], 5); line(s, [p[3], p[4], p[5]], 5) }, M.steel, S(0))
  for (const i of [3, 0, 2, 1]) s.group(() => scaled(s, F[i], i === 3 ? 4 : 5, {long: 1.6}), M.steel, S(0))
  const K = F.slice(0, 4).map(f => f[0]), O = [0, -5.4]; poly(s, BACK, 2); poly(s, [[-5.4, 2], [-6.4, -2], [-11, -8.4], [-14, -14.4], [-10, -15], [-2, -5], [-1, 2]], 3); line(s, [[-4, 1.4], [-5, -2.6], [-10, -10.4]], 5); line(s, [[4.4, 1], [5.6, -2], [10, -8]], 1)
  wing(s, O, K.map(([x, y]) => [x * .98, y + 2]), [-2, -1.4, -1.8], [4, 4, 5, 5]); K.forEach(([x, y], i) => capped(s, [Math.round(x), Math.round(y)], [[.6, .2, -.2, -.8][i], -5], 3.2)); stone(s, ...O, 6, {lit})
}
// The new bat straining out: its wing tears itself off the plate, on the side of his thumb, and stands off as far as the skin lets it. The other half stays riveted. out: 0 to 1
function strains(s, O, out, sun) {
  const T = [[0, 36], [8.6, 31.4], [13.6, 26], [12.4, 20]], goal = [[2, 38], [14, 40], [25, 30], [27, 14]], t = T.map((p, i) => over(p, goal[i], out)), bent = t.map((p, i) => { const m = over(O, p, .52), k = [0, -1.5, -3, -4][i] * out; return [m[0] + k * .3, m[1] + k] }), n = sun > 0 ? [3, 4] : [5, 5]
  poly(s, [O, [6.6, 9], [10.6, 18], [12, 25], [8, 30], [1, 33]], 0); s.group(() => {          // under it, where it was, there's only a black hole
    for (let i = 0; i < 3; i++) { const e = arc(t[i], t[i + 1], 0, 6).map(([x, y], j) => { const k = 4 * j / 6 * (1 - j / 6) * (1.8 + 4 * out), d = Math.hypot(x - O[0], y - O[1]); return [x - (x - O[0]) / d * k, y - (y - O[1]) / d * k] }); wine(s, [O, bent[i], ...e, bent[i + 1]], [-1.8, -1, -2][i]); line(s, e, 4) }
    t.forEach((p, i) => { line(s, [O, bent[i], p], n[i % 2], i === 3 ? 1.7 : 1); line(s, [p, over(O, p, 1.07)], 6) })
  }, M.steel, S(0)); const [x, y] = bent[3]; line(s, [[x, y], [x + 1.4, y - 3], [x + 4.4, y - 4.6]], 6)          // the one claw its wing has, at the bend
}
// The cuff. sun: 1 the light comes from the side of negative x, -1 from the other. Its points all look back to the elbow
function cuff(s, lit, sun = 1, out = 0, deep = 0, burn = .14 + .24 * lit, short = false) {
  const O = [.5, 12.4], T = [[-13.6, 26], [-8.6, 31.4], [0, 36], [8.6, 31.4], [13.6, 26]], L = [[-6, 4], [-6.8, 9], [-10, 17], [-12.4, 22]], P = L.map(([x, y]) => [-x, y]), e = [0, 1, 2, 3].map(i => arc(T[i], T[i + 1], -1.8, 6)), f = (p, k) => over(O, p, k), [hi, lo] = sun > 0 ? [L, P] : [P, L], near = i => i < 2 === sun > 0
  poly(s, [...L, ...e.flat(), ...P.slice().reverse()], 2); for (const i of [0, 3]) { const p = [O, f(T[i], .94), ...e[i].map(p => f(p, .88)), f(T[i + 1], .94)]; if (short) poly(s, p, 1); else wine(s, p, (near(i) ? .6 : -.8) - deep) } poly(s, [O, ...e[1].map(p => f(p, .9)), ...(Q ? e[2].map(p => f(p, .9)) : [])], Q ? 2 : 3)
  if (!Q) line(s, [[-3.6 * sun, 5], [-3.8 * sun, 9], [-5.6 * sun, 13]], 5); for (const i of [1, 3]) if (!Q) { const d = sun; line(s, [f([T[i][0] + d, T[i][1]], .16), [T[i][0] + d, T[i][1] - 1]], 0) } for (const i of short ? [0, 4] : [0, 1, 3, 4]) line(s, [O, T[i]], near(i > 2 ? 3 : 0) ? 4 : 3)
  line(s, [...hi, T[sun > 0 ? 0 : 4]], 5); line(s, [...lo, T[sun > 0 ? 4 : 0]], 3); e.forEach((p, i) => line(s, p, near(i) ? 5 : 4)); for (const [i, t] of T.entries()) line(s, [t, i % 4 ? f(t, 1.08) : [t[0], t[1] + 3]], near(i > 2 ? 3 : 0) ? 5 : 4); if (out) laid(Q?.out || Q, () => strains(s, O, out, sun)); else { seal(s, O, short ? 31 : 34, burn, short); if (short) e.forEach(p => line(s, p.map(v => f(v, .92)), 0)) } poly(s, [[-5.4, 6], [-5, -5], [5, -5], [5.4, 6]], 1); bands(s, Q ? [[5.6, 7, 1], [1.8, 6.4, 1]] : [[6, 7, 1], [2.6, 7, 1], [-.8, 6.4, 1]]); stone(s, ...O, 5, {lit})
}
export function shown({lit = .05, lit2 = .75, out = 0, F = OPEN, tendrils = null, sleeve = false} = {}) {
  const s = new Sheet(90, 126, 45, 56), a = [0, -1]; if (sleeve) { s.group(() => s.poly([[-7.6, 22], [7.6, 22], [9.4, 68], [-9.4, 68]], M.coat, {puff: 6, tone: (x, y) => .5 * Math.sin(y * .5 + x * .4)}), M.rim, -.4); if (tendrils !== null) bound(s, [0, 0], a, {dig: tendrils}, "stump", 34) }
  edged(s, () => { cuff(s, lit2, 1, out); back(s, F, lit) }); return s
}

// ---- what comes out from under the rim and goes up his arm, one thick, thorned like blackthorn, and one thin. They wind up his arm like bindweed, both the same way, go across in front and vanish behind him; the thick one ends in a hook.
// Points: across the arm, -9 and 9 are its edges, and how far up it. turns: where the thick one goes round an edge, and which. stump: an arm for looking at, fore: from the rim to his elbow, upper: from there to the shoulder
const RUNS = {
  stump: {thick: [[[-2, -3], [0, 1.6], [4, 6.4], [9.4, 9.4]], [[-9.4, 16], [-3, 19.6], [3, 24], [6, 28], [4.4, 31.4], [1.4, 31]]], thin: [[-9.4, 6.4], [-3, 10.4], [3, 15], [9.4, 18]], turns: [[9.4, 1], [16, -1]]},
  fore: {thick: [[[-2, -3], [0, 1.6], [4, 6.4], [9.4, 9.4]]], turns: [[9.4, 1]]},
  upper: {thick: [[[9.4, -2], [3, 2], [-3, 7], [-9.4, 10]], [[9.4, 16], [3, 20.6], [-1, 25.4], [-4, 30], [-2.6, 33.6], [.4, 33]]], thin: [[9.4, 7], [3, 11.4], [-3, 16.4], [-9.4, 19.4]], turns: [[-2, 1], [10, -1], [16, 1]]},
  bent: {thick: [[[-9.4, 8], [-4, 8.6], [3, 11], [9.4, 15]]], thin: [[-9.4, 15], [-4, 16], [3, 19], [9.4, 23]], turns: [[8, -1], [15, 1]]}}          // bent: his hand is raised, and at the elbow the two halves of his arm lie against each other. It goes round further up, clear of the fold, and the lower half stays free, or one couldn't tell them from each other
// The arm as it lies on the sheet: o its lower end, a which way the hand is, u0 how far above o it begins. Its edges are measured, so whatever goes round it lies close, however thick the cloth is there
function limb(s, o, [ax, ay], u0) {
  const from = s.data.slice(), get = (t, v) => { const x = Math.floor(o[0] - ax * (u0 + t) - ay * v) + s.ox, y = Math.floor(o[1] - ay * (u0 + t) + ax * v) + s.oy; return x < 0 || y < 0 || x >= s.w || y >= s.h ? -1 : (y * s.w + x) * 4 }, much = new Map()
  const edge = (t, d) => { const k = Math.round(t * 2) * 2 + (d > 0 ? 1 : 0); if (!much.has(k)) { let v = 0; for (; v < 16; v += .5) { const p = get(Math.round(t * 2) / 2, d * (v + .5)); if (p < 0 || !from[p + 3]) break } much.set(k, v) } return much.get(k) }
  return {from, get, edge, u0, o, a: [ax, ay], at: ([v, t], real) => { const w = real ? v : v / 9 * Math.min(12, edge(t, Math.sign(v) || 1) || 9); return [o[0] - ax * (u0 + t) - ay * w, o[1] - ay * (u0 + t) + ax * w] }}
}
// dig: 0 they lie loose and the thorns stand off, up to 1: they have pulled tight. The outline tells it: under each turn the sleeve goes in, between them it swells, folds run there like rays, and the thorns are gone
function bitten(s, {from, get, edge, u0, o, a: [ax, ay], at}, turns, dig, top) {
  const ends = t => Math.max(0, Math.min(1, (t + 5) / 5, (top + 4 - t) / 4)), goes = (t, d) => ends(t) * turns.reduce((v, [y, side]) => { const g = (t - y) / 1.9; return v - (side === d ? 6.4 : 4) * Math.exp(-g * g) }, 2.4)          // above and below it runs out, without a step
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const X = x - s.ox + .5 - o[0], Y = y - s.oy + .5 - o[1], t = -(X * ax + Y * ay) - u0, v = -X * ay + Y * ax; if (t < -5 || t > top + 4 || Math.abs(v) > 16) continue; const d = v < 0 ? -1 : 1, e = edge(t, d), g = goes(t, d) * dig, k = (y * s.w + x) * 4; if (!e || e > 13) continue
    const w = Math.abs(v) * e / Math.max(2, e + g), i = w < e ? get(t, d * w) : -1; for (let n = 0; n < 4; n++) s.data[k + n] = i < 0 ? 0 : from[i + n]; if (i >= 0 && s.data[k] !== M.coat && w < e - 1.6) { s.data[k] = M.coat; s.data[k + 3] = 128 } }
  const W = s.w, has = (x, y) => s.data[(y * W + x) * 4 + 3] > 0, rim = []; for (let y = 1; y < s.h - 1; y++) for (let x = 1; x < W - 1; x++) { const X = x - s.ox + .5 - o[0], Y = y - s.oy + .5 - o[1], t = -(X * ax + Y * ay) - u0, k = (y * W + x) * 4; if (t < -4 || t > top + 3 || s.data[k] !== M.coat || Math.abs(-X * ay + Y * ax) > 16) continue; const l = has(x - 1, y), r = has(x + 1, y), u = has(x, y - 1), v = has(x, y + 1); if (l && r && u && v) continue; const w = -X * ay + Y * ax, d = w < 0 ? -1 : 1, e = get(t, d * (edge(t, d) - .5)); if (e >= 0 && from[e] === M.rim) rim.push([x, y, l - r, u - v]) }
  for (const [x, y, a, b] of rim) s.put(x, y, M.rim, a, b, -.4)          // where it had an outline that goes along with it, without a gap
  for (const [y, side] of turns) for (const [v, h, k] of [[6.4, -4, 1], [3, -5, .5], [6, 4.4, 1.2], [2.4, 5.4, .3], [-2, -3.6, -.4], [-2.4, 4, -.6]]) s.line([at([side * v, y + Math.sign(h) * 1.6]), at([side * (v - k), y + h * (.5 + .5 * dig)])], 1, M.coat, {lift: -2.6})
}
// It drinks: ONE line of what it takes from him runs down inside it to the stone, bright in front, and it's gone behind the rim. n: how many dots from the rim, sap: 0 it comes out of the hook at his shoulder, 1 the stone has it
const SIP = 22, WHOLE = 92, drop = (s, x, y, n, sap) => { const g = n - WHOLE * (1 - sap) + SIP * sap; if (g >= 0 && g < SIP) s.put(Math.floor(x) + s.ox, Math.floor(y) + s.oy, M.ember, 0, 0, 1.4 - 4.4 * g / SIP) }
// Where it comes round the edge it begins on the cloth, nothing of it hangs in the air
function runner(s, pts, map, {dig, sap, thick, ends, bare, far0 = 0}) {
  const from = s.data.slice(), on = ([x, y]) => from[((Math.floor(y) + s.oy) * s.w + Math.floor(x) + s.ox) * 4 + 3] > 0, p = smooth(pts, 9, false).map(v => map(v)).filter(([x, y]) => on([x, y]) || on([x + 1, y]) || on([x - 1, y])), n = p.length; if (n < 6) return
  const off = i => { const a = p[Math.max(0, i - 2)], b = p[Math.min(n - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }, up = i => { const [u, v] = off(i); return u > 0 ? [v, -u] : [-v, u] }, w = i => (thick && !(ends && i > n * .7) ? 1 : 0), cloth = (x, y, l) => on([x, y]) && s.put(Math.floor(x) + s.ox, Math.floor(y) + s.oy, M.coat, 0, 0, l)
  p.forEach(([x, y], i) => { const [a, b] = up(i); cloth(x - a * 2, y - b * 2, dig > .3 ? -4 : -2.4); if (dig > .3) cloth(x + a * 2, y + b * 2, thick && i % 5 < 3 ? 1.6 : -4) })          // it holds on with a row of suckers, like dodder: the cloth stands up between them
  const lies = (i, x, y) => i > 9 || i > 2 && on([x, y]); p.forEach(([x, y], i) => { const [a, b] = up(i); if (lies(i, x, y)) steel(s, x, y, 1); if (w(i)) { if (lies(i, x - a, y - b)) steel(s, x - a, y - b, 0); if (lies(i, x + a, y + b)) steel(s, x + a, y + b, 1) } }); p.forEach(([x, y], i) => { const [a, b] = up(i), k = w(i); if (lies(i, x + a * k, y + b * k)) steel(s, x + a * k, y + b * k, thick && (i + 3) % 13 < 5 ? (dig > .3 ? 4 : 5) : 3) })          // light lies on it only here and there: a line all along would be taken for a seam of the sleeve
  if (thick && sap !== undefined) p.forEach(([x, y], i) => { if (w(i) && i > 1) drop(s, x, y, far0 + i, sap) })
  if (thick && dig < .7 && !bare) for (let i = 7, k = 0; i < n - 5; i += 13, k++) thorn(s, p[i], up(i), off(i), k % 2 ? -1 : 1, 3 - Math.round(dig * 3), w(i))
}
// A thorn: broad where it grows out, 3 points long, its point the lightest. h: which side it stands on, l: how much of it is still outside
const thorn = (s, [x, y], [a, b], [u, v], h, l, w) => { for (let j = 0; j <= l; j++) { const d = (j + w) * h; steel(s, x + a * d + u * j * .5, y + b * d + v * j * .5, j === l ? 6 : 5); if (j < 2) steel(s, x + a * d + u * (j * .5 - 1), y + b * d + v * (j * .5 - 1), 2) } }
export function bound(s, o, a, {dig = 0, sap}, part, u0 = 0) {
  const {thick, thin, turns} = RUNS[part], arm = limb(s, o, a, u0), {at, edge} = arm; if (dig) bitten(s, arm, turns, dig, {stump: 30, fore: 10, upper: 28, bent: 20}[part])
  s.group(() => { if (thin) runner(s, thin, at, {dig, ends: true}); thick.forEach((p, i) => runner(s, p, at, {dig, sap, thick: part !== "fore" || dig > .3, bare: part === "fore", far0: part === "fore" ? 0 : part === "bent" ? 34 : 20 + 34 * i})) }, 0)
  if (dig < .7 && part !== "fore") for (const [y, side] of turns.filter(([y, d]) => y > 0 && (part !== "bent" || d > 0))) for (const [e, h] of [[-1, 1], [2.4, .7]]) { const v = edge(y + e, side); if (!v || v > 13) continue; const n = Math.round((3 - dig * 3) * h); for (let j = -1; j < n; j++) { steel(s, ...at([side * (v + j), y + e + j * .5], true), j === n - 1 ? 6 : 5); if (j < 1) steel(s, ...at([side * (v + j), y + e + j * .5 + 1], true), 2) } }          // where it goes round the edge, thorns stand off from him
}
// In the crook of a bent arm a thick sleeve bunches up: cloth lies there in shadow, and the vine goes across it, not through the air
function crook(s, p, q, elbow) {
  const cut = (a, b, x, y) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]), d = Math.sign(cut(p, q, ...elbow)), l = Math.hypot(q[0] - p[0], q[1] - p[1]), W = s.w, mine = new Set()
  for (let y = 0; y < s.h; y++) for (let x = 0; x < W; x++) { const X = x - s.ox + .5, Y = y - s.oy + .5, deep = cut(p, q, X, Y) * d / l; if (s.data[(y * W + x) * 4 + 3] || deep < 2 || cut(q, elbow, X, Y) * d < 0 || cut(elbow, p, X, Y) * d < 0) continue; mine.add(y * W + x); s.put(x, y, M.coat, 0, 0, deep < 5 ? -3 : -4.4) }
  for (const k of mine) for (const n of [k - 1, k + 1, k - W, k + W]) if (s.data[n * 4] === M.rim) s.put(n % W, Math.floor(n / W), M.coat, 0, 0, -1.8)          // where the two halves of the sleeve had their outlines there's now a fold
}
// ROUGH: it sews. Three moments: 1 it has reared up and the thorn goes in, 2 the point comes out again further up, 3 three stitches, pulled taut
function threads(s, at) {
  const W = s.w, from = s.data.slice(), full = (x, y) => from[((Math.floor(y) + s.oy) * W + Math.floor(x) + s.ox) * 4 + 3] > 0
  const put = (x, y, m, l) => s.put(Math.floor(x) + s.ox, Math.floor(y) + s.oy, m, 0, 0, l), wet = (x, y, l) => put(x, y, M.tongue, l), dots = (r, f) => { for (let b = -Math.ceil(r); b <= r; b++) for (let a = -Math.ceil(r); a <= r; a++) if (a * a + b * b <= r * r + .4) f(a, b) }
  // the vine as a body: thick, black, one pale edge towards the light (in the picture up left), its rings. lump: where on it, how thick
  const vine = (pts, {w = 1.7, tip = 0, behind = false, lump = null, taper = 0, bone = 0} = {}) => { const steel = (s, x, y, i) => bone > 0 && i > 0 ? s.put(Math.floor(x) + s.ox, Math.floor(y) + s.oy, M.bone, 0, 0, [-9, -7, -5, -3, -1.6, 0, 1.6][i] - 5 * (1 - bone)) : steel0(s, x, y, i); const p = smooth(pts.map(at), 9, false), n = p.length, R = i => { let r = w - taper * Math.max(0, i / n - .5) * 2; if (tip && i > n - tip) r = Math.max(.2, w * (n - i) / tip); if (lump !== null) { const g = (i / n - lump) * n / 7; r += 2 * Math.exp(-g * g) } return r }
    const draw = f => p.forEach((q, i) => { if (!behind || !full(...q)) f(q, R(i), i) }); draw(([x, y], r) => dots(r + 1, (a, b) => steel(s, x + a, y + b, 0))); draw(([x, y], r) => dots(r, (a, b) => steel(s, x + a, y + b, a - b * .6 > r * .3 ? 3 : 1)))
    draw(([x, y], r, i) => { if (i % 2 === 0 && r > .6) steel(s, x + r * .7, y - r * .7, i % 14 < 9 ? 5 : 4) }); if (tip) p.slice(-tip).forEach(([x, y], i) => steel(s, x + .4, y - .4, i > tip * .4 ? 6 : 5)); return p }
  // a spine: joint after joint, each with a spur on its back, dark gaps between them, and at its end a sting as long as a finger. side: on which side its back is. iron: 0 bone, 1 it has turned to metal
  const spine = (pts, {w = 2, sting = true, side = 1, iron = 0, taper = 0} = {}) => {
    const p = smooth(pts.map(at), 12, false), n = p.length, len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const all = len[n - 1], S0 = sting ? all - 15 : all
    const col = (x, y, i) => (iron > .5 || i <= 0 ? steel(s, x, y, i) : put(x, y, M.bone, [-9, -8, -6, -4, -2, -.4, 1.2][i])), dir = i => { const a = p[Math.max(0, i - 3)], b = p[Math.min(n - 1, i + 3)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }, light = (a, b) => a * .6 - b * .8
    p.forEach(([x, y], i) => { if (len[i] <= S0) dots(w + 1.2, (a, b) => steel(s, x + a, y + b, 0)) })
    for (let i = 0; i < n; i++) { const [x, y] = p[i], [u, v] = dir(i), N = [-v * side, u * side], k = Math.floor(len[i] / 4.6), c = len[i] - k * 4.6; if (len[i] > S0) break; const W = (w - taper * len[i] / all) * (c < 1 || c > 2.9 ? 1 : .62); if (c > 3.5) continue
      for (let q = -W; q <= W; q += .5) col(x + N[0] * q, y + N[1] * q, light(N[0], N[1]) * q > W * .25 ? 5 : light(N[0], N[1]) * q > -W * .4 ? 4 : 2); if (c > .8 && c < 1.9) for (let q = W; q < W + 3.4; q += .5) { col(x + N[0] * q - u * (q - W) * .5, y + N[1] * q - v * (q - W) * .5, q > W + 2.2 ? 6 : 4) } }
    if (sting) for (let i = 0; i < n; i++) if (len[i] > S0 - 1) { const g = (len[i] - S0) / (all - S0), W = g < .22 ? 2 + 4 * g : 3 * (1 - g) ** .9, [x, y] = p[i], [u, v] = dir(i), N = [-v, u]; for (let q = -W - 1; q <= W + 1; q += .5) if (!(g > .9)) steel(s, x + N[0] * q, y + N[1] * q, 0) }
    if (sting) for (let i = 0; i < n; i++) if (len[i] > S0 - 1) { const g = (len[i] - S0) / (all - S0), W = g < .22 ? 2 + 4 * g : 3 * (1 - g) ** .9, [x, y] = p[i], [u, v] = dir(i), N = [-v, u]; for (let q = -W; q <= W; q += .5) col(x + N[0] * q, y + N[1] * q, light(N[0], N[1]) * q > W * .1 ? 6 : light(N[0], N[1]) * q > -W * .5 ? 4 : 2) }
    return p.filter((_, i) => len[i] > S0) }
  // a hole: black, torn cloth standing up round it in points, and what runs out of it, wet
  const run = (v, t, n, w = 2) => { const [x, y] = at([v, t]); for (let i = 0; i < n; i++) { const X = x + Math.round(Math.sin(i * .5) * .8), Y = y + i, W2 = i > n - 4 ? w - 1 : w; for (let k = 0; k < W2; k++) if (full(X + k, Y)) wet(X + k, Y, k === 0 ? -5 : i % 5 === 1 ? 5 : -2) ; if (i === n - 1 && full(X, Y)) { wet(X, Y, 5); wet(X, Y + 1, 1) } } }
  const hole = (v, t, r, out, n = 9) => { const [x, y] = at([v, t]), [X, Y] = at([v + out[0], t + out[1]]), g = Math.hypot(X - x, Y - y), a = [(X - x) / g, (Y - y) / g], b = [-a[1], a[0]]; run(v + .5, t, n, 3); dots(r + 1, (p, q) => full(x + p, y + q) && wet(x + p, y + q, -4))
    for (const [k, l] of [[-r - 1, 4], [-r * .3, 3], [r * .5, 3.4], [r + 1.4, 4.4]]) for (let d = 0; d < l; d++) { const px = x + b[0] * k + a[0] * (d + 1), py = y + b[1] * k + a[1] * (d + 1); put(px, py, M.coat, d > l - 2 ? 4 : 1.6); if (d < l - 2) put(px + b[0] * .8, py + b[1] * .8, M.coat, -2) } dots(Math.max(1, r - .6), (p, q) => steel(s, x + p, y + q, 0)) }
  const lifts = (a, b, h0 = 1) => { const p = smooth([a, b].map(at), 14, false); p.forEach(([x, y], i) => { const h = h0 * Math.sin(Math.PI * i / p.length); for (let k = -4; k <= 4; k++) { const X = x + k * .7, Y = y - k * .7; if (full(X, Y) && h > .25) put(X, Y, M.coat, k > 1 ? 4 * h : k > -1 ? 2 * h : -4.4 * h) } }) }          // it moves on under the sleeve: a lump
  const spill = l => { for (const [v, t, k] of l) { const [x, y] = at([v, t]); wet(x, y, 5); if (k) { wet(x, y + 1, 5); if (k > 1) { wet(x + 1, y, 4); wet(x + 1, y + 1, 1) } } } }
  const point = p => p.slice(-15).forEach(([x, y], i) => { if (i > 1 && i < 13 && i % 5 !== 3) wet(x, y + 1, i % 4 ? 4 : 5) })          // its thorn is wet
  // the thing itself: black, thicker where it grows out of the glove, its rings uneven like a worm's, ONE long wet light on it, and an iron thorn at its end like those of the case, the brightest thing there. straight: it's pulled tight
  const snake = (pts, {sting = 0, root = 0, straight = false, thin = 1, sunk = 0} = {}) => {
    const p = straight ? pts.map(at).slice(0, -1).flatMap((a, i) => { const b = at(pts[i + 1]), n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); return Array.from({length: n}, (_, j) => over(a, b, j / n)) }) : smooth(pts.map(at), 14, false), n = p.length, len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const all = len[n - 1], body = all - sting, dir = i => { const a = p[Math.max(0, i - 4)], b = p[Math.min(n - 1, i + 4)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
    const R = d => (straight ? 1.5 : root ? 1.9 : mix(2.9, 1.6, d / body)) * thin, rings = []; for (let d = 2, i = 0; d < body; i++) { rings.push(d); d += [5, 3, 6.4, 4, 3.4, 7][(i + root) % 6] }
    p.forEach(([x, y], i) => { if (len[i] <= body) dots(R(len[i]) + 1, (a, b) => steel(s, x + a, y + b, 0)) })
    p.forEach(([x, y], i) => { if (len[i] > body) return; const swell = Math.min(...rings.map(r => Math.abs(r - len[i]))), r = R(len[i]) - (swell < .9 && !straight ? .7 : 0), [u, v] = dir(i), N = [v, -u], f = N[1] > 0 ? -1 : 1; for (let q = -r; q <= r; q += .5) steel(s, x + N[0] * f * q, y + N[1] * f * q, swell < .7 && !straight ? 0 : q > r * .3 ? 3 : q > -r * .4 ? 2 : 1); const k = len[i] / body; if (straight ? k > .15 && k < .85 : k > .3 && k < .74) steel(s, x + N[0] * f * r * .7, y + N[1] * f * r * .7, k > .42 && k < .62 ? 6 : 5) })
    if (sting) for (const pass of [0, 1]) for (let i = 0; i < n; i++) if (len[i] > body - 1 && len[i] < all - sunk) { const g = (len[i] - body) / sting, W = g < .2 ? 1.6 + 5 * g : 2.6 * (1 - g) ** .8, [x, y] = p[i], [u, v] = dir(i), N = [v, -u], f = N[1] > 0 ? -1 : 1; if (!pass) { if (g < .92) for (let q = -W - 1; q <= W + 1; q += .5) steel(s, x + N[0] * f * q, y + N[1] * f * q, 0) } else for (let q = -W; q <= W; q += .5) steel(s, x + N[0] * f * q, y + N[1] * f * q, q > W * .1 ? 6 : q > -W * .5 ? 4 : 1) } }
  // the cloth gives way before it tears: pressed in, folds running to the point, a black slit in the middle
  const dent = (c, r, folds) => { const [x, y] = at(c); for (let b = -r * 2; b <= r * 2; b++) for (let a = -r * 2; a <= r * 2; a++) { const d = Math.hypot(a, b) / r; if (d < 2 && full(x + a, y + b)) put(x + a, y + b, M.coat, d < 1 ? -5 : d < 1.4 ? (a * -.6 + b < 0 ? -3.4 : 3) : 0) } for (let i = 0; i < folds; i++) { const g = i / folds * 2 * Math.PI + .3; for (let d = r; d < r * 2.6; d += .5) { const X = x + Math.cos(g) * d, Y = y + Math.sin(g) * d; if (full(X, Y)) put(X, Y, M.coat, i % 2 ? -3 : 2.6) } } for (let k = -2; k <= 2; k++) steel(s, x + k * .8, y + k * .5, 0); wet(x, y + 2, -5); wet(x, y + 3, 5); wet(x + 1, y + 3, 1) }
  // pulled out into a point by what goes through it. to: from its point back into his arm
  const tent = (c, [bx, by]) => { const [x, y] = at(c), [X, Y] = at([c[0] + bx, c[1] + by]), n = [-(Y - y), X - x], l = Math.hypot(...n), m = [n[0] / l * 5.4, n[1] / l * 5.4], h = over([x, y], [X, Y], .45); s.group(() => { s.poly([[x, y], [h[0] + m[0] * .36, h[1] + m[1] * .36], [X + m[0], Y + m[1]], [X - m[0], Y - m[1]], [h[0] - m[0] * .36, h[1] - m[1] * .36]], M.coat, {flat: true, lift: 1.6}) }, M.coat, -6); const low = m[1] > 0 ? 1 : -1; s.poly([[x, y], [h[0] + m[0] * .33 * low, h[1] + m[1] * .33 * low], [X + m[0] * low, Y + m[1] * low], [X, Y]], M.coat, {flat: true, lift: -3}) }
  return {snake, dent, tent, vine, spine, hole, lifts, spill, point, dots, wet, put, full, run}
}
// His arm held away from him: here one sees all of it. In dots of the room
function speared(s, on, front) {
  const at = ([x, y]) => [124 - x, y - 190], {spine, hole, lifts, point, wet, dots, run} = threads(s, at), tail = [[46, 112], [48, 102], [50, 91], [55, 81], [62, 78], [69, 82]], gore = l => { for (const [x, y, k] of l) { const [X, Y] = at([x, y]); for (let b = 0; b < k; b++) for (let a = 0; a < Math.min(k, 3); a++) wet(X - a, Y + b, a === 0 && b < 2 ? 6 : 4) } }
  if (on.sew === 1) { if (!front) hole(73, 111, 2, [-1, -4], 9); else { spine([[46, 112], [47, 101], [49, 90], [54, 80], [62, 76], [70, 80], [74, 90], [73, 107]], {}); gore([[69, 104, 1], [78, 105, 2], [80, 101, 1], [67, 107, 1]]) } }
  if (on.sew === 2) { if (!front) { hole(74, 110, 2.4, [0, -4], 12); lifts([74, 111], [77, 128], 1); hole(77, 128, 2.6, [1, 4], 2) } else { spine([...tail, [73, 92], [74, 108]], {sting: false}); const p = spine([[77, 126], [79, 133], [80, 141], [77, 150], [70, 155]], {}); p.forEach(([x, y], i) => i % 3 && i < p.length * .8 && wet(x - 1, y + 1, i % 2 ? 5 : 3)); gore([[72, 134, 2], [84, 136, 3], [70, 140, 1], [83, 146, 3], [74, 160, 3], [79, 163, 2], [66, 160, 2], [72, 170, 3], [86, 154, 2], [65, 147, 1]]) } }
  if (on.sew === 3) { const y = x => 117 - (x - 58) * .5; if (!front) { for (const x of [64, 73, 82]) hole(x + 2, y(x) + 4, 1.6, [0, -4], 12) } else { for (const x of [62, 71, 80]) spine([[x + 4, y(x + 3) - 3], [x + 2.4, y(x) + 6], [x, y(x) + 17], [x - 2, y(x) + 21]], {w: 1.6, sting: false, iron: on.iron ? 1 : 0}); spine([[46, 112], [52, 107], [59, 107], [65, 111]], {w: 1.6, sting: false, side: 1, iron: on.iron ? 1 : 0}); for (const x of [60, 69, 78]) gore([[x, y(x) + 24, 3], [x - 1, y(x) + 31, 2]]) } }
}
// THE CASE. What's left of the gun round his wrist opens like an iron maiden: a back behind his hand, a door on each side, thorns inside, all of them pointing at the hand. door: 0 shut, 178 wide open (degrees).
// It's built as a body, so that every angle in between is right: up is t (0 at the ring, 1 at the point), round is f (0 at the hinge, a quarter turn is the middle of the front, below 0 the back). near: what stands before his hand
const caseWide = t => { const k = [[0, 9], [.1, 12.4], [.3, 17], [.5, 18.4], [.68, 17.6], [.82, 13.6], [.92, 8], [1, 0]]; let i = 1; while (i < k.length - 1 && k[i][0] < t) i++; const [a, b] = [k[i - 1], k[i]], u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); return mix(a[1], b[1], i === k.length - 1 ? u ** 1.5 : u) }
const CASE = 52, HINGE = 17.6, THORNS = [[.2, .5, 12, 2], [.44, .6, 13, -1], [.7, .5, 14, -2]], SPIKES = [[.8, .22, 11, 1]]
export function maiden(s, [wx, wy], {door = 178, near = false, tight = 1, tall = 1, wet = 0, lit = .7, lit2 = .1, other = door, cut = [1, 1, 1, 1], through = 0, taut = null, up = 0, ring = true, hood = true, hot = 0} = {}) {
  const z = new Float32Array(s.w * s.h).fill(-1e9), ink = new Map(), put = (x, y, d, m, l) => { const X = Math.floor(x + wx) + s.ox, Y = Math.floor(y + wy) + s.oy, k = Y * s.w + X; if (X < 0 || Y < 0 || X >= s.w || Y >= s.h || d < z[k]) return; z[k] = d; ink.set(k, [m, l]) }, iron = (x, y, d, i) => put(x, y, d, M.steel, S(i))
  const out = (t, f, side, turn) => { const w = caseWide(t) * tight, x = w * Math.cos(f), d = w * .8 * Math.sin(f), h = HINGE * tight, rx = x - h, c = Math.cos(turn), n = Math.sin(turn); return [side * (h + rx * c + d * n), -5 - t * CASE * tall, -rx * n + d * c] }, seen = ([x, y, d]) => [x, y + d * .16, d]
  // a shell: from a to b round, in strips; which side of it one sees decides between black iron outside and dark red inside
  const shell = (a, b, side, turn, strips) => { const N = 64, K = 200; for (let i = 0; i <= K; i++) { const t = i / K; for (let j = 0; j <= N; j++) { if (turn === 0 && a === 0 && b > 0) { const g = cut[side > 0 ? j / N < .5 ? 0 : 1 : j / N < .5 ? 3 : 2], jag = (j * 7 % 5) * .008; if (t > g + jag) continue } const f = mix(a, b, j / N), [x, y, d] = seen(out(t, f, side, turn)), [x2] = seen(out(t, f + .02 * Math.sign(b - a), side, turn)), away = (x2 - x) * side * Math.sign(b - a) > 0 === f >= 0, u = j / N * strips, e = Math.min(u % 1, 1 - u % 1) / strips * Math.abs(b - a) * caseWide(t), inside = f < 0 || away
    if (inside) { const far = Math.hypot(x / 18, (y + 26) / 27) / Math.max(.01, Math.min(1.15, hot + .3)), warm = f < 0 && hot && far < 1; if (warm) { put(x, y, d, M.ember, (far < .42 ? 3 : far < .7 ? .5 : far < .9 ? -2.5 : -5) - (hot < 1 ? 4.5 * (1 - hot) : 0)); continue } const deep = f < 0 ? Math.abs(f / 1.57) : j / N, seam = e < .5 && j > 3 && j < N - 3; put(x, y, d, M.lining, seam ? -5 : Math.abs(t - .3) < .008 || Math.abs(t - .63) < .008 ? -4.6 : f < 0 ? (deep > .4 ? .5 : -1.6) : deep < .5 ? -2 : -.4) } else { const v = side > 0 ? 1 - u % 1 : u % 1; if (hot && turn === 0 && (j === N || e < .5) && Math.abs(t - .45) < hot * .5) { put(x, y, d + 2, M.ember, j === N ? 4 - Math.abs(t - .45) * 14 : -1 - Math.abs(t - .45) * 10); continue } iron(x, y, d, e < .5 ? 0 : Math.abs(t - .3) < .014 || Math.abs(t - .63) < .014 ? 4 : Math.abs(t - .324) < .01 || Math.abs(t - .654) < .01 ? 0 : v < .2 ? 4 : v < .5 ? 2 : 1) }
    if ((j === N && f >= 0 && !(hot && turn === 0)) || t > .985) iron(x, y, d + .4, side * (door > 60 ? 1 : -1) > 0 ? 6 : 5) } } }
  // four edges, thick at its foot, one side bright, one in shadow; pointing at the middle of the case
  const thorn = (t, f, L, side, turn, dy) => { const A = seen(out(t, f, side, turn)), w = caseWide(t) * tight, at0 = out(t, f, side, turn), mid = (() => { const h = HINGE * tight, c = Math.cos(turn), n = Math.sin(turn); return [side * (h - h * c), at0[1], h * n] })(), l = Math.hypot(mid[0] - at0[0], mid[2] - at0[2]) || 1, B = seen([at0[0] + (mid[0] - at0[0]) / l * L, at0[1] + dy, at0[2] + (mid[2] - at0[2]) / l * L]); const flat = Math.hypot(B[0] - A[0], B[1] - A[1]); for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) iron(A[0] + a, A[1] + b, A[2] + .5, 0)
    const D = Math.max(A[2], B[2]), len = Math.max(3, flat); for (const core of [0, 1]) for (let q = 0; q <= 1; q += .02) { const r = 2.7 * (1 - q), [x, y] = over3(A, B, q); for (let k = -r - 1; k <= r + 1; k += .4) { if (core ? Math.abs(k) > r : Math.abs(k) <= r) continue; for (const m of flat < 5 ? [-r * .8, 0, r * .8] : [0]) iron(x + m, y + k, D + (core ? 2 + q : 1), !core ? 0 : k < .3 ? (q * len > 2 ? 6 : 4) : q * len > 3 ? 3 : 2) } } }
  let lock = null; const T = door / 180 * Math.PI, O = other / 180 * Math.PI, behind = T > 1.9
  if (!near && hood) { shell(0, -Math.PI / 2, 1, 0, 2); shell(0, -Math.PI / 2, -1, 0, 2); for (const side of [1, -1]) for (const [t, f, L, dy] of SPIKES) thorn(t + (side > 0 ? 0 : .04), -f, L, side, 0, dy) }
  if (near !== behind) for (const [side, turn] of [[1, T], [-1, O]]) { shell(0, Math.PI / 2, side, turn, 2); if (door > 8) for (const [t, f, L, dy] of THORNS) thorn(t + (side > 0 ? 0 : .07), f, L, side, turn, dy)
    for (const t0 of [.29, .64]) for (let t = t0; t < t0 + .07; t += .004) for (let f = Math.PI / 2 - .25; f < Math.PI / 2 + .3; f += .02) { if (side > 0 && t < cut[1]) { const [x, y, d] = seen(out(t, f, side, turn)); iron(x, y, d + .8, t < t0 + .012 ? 6 : t > t0 + .058 || f > Math.PI / 2 + .28 ? 0 : f > Math.PI / 2 + .1 && f < Math.PI / 2 + .2 && t > t0 + .025 && t < t0 + .05 ? 0 : 3) } } if (side < 0 && cut[2] > .5) { const [x, y] = seen(out(.47, Math.PI / 2, side, turn)); lock = [x, y] } }
  // shut: what went in on one side comes out on the other, wet
  if (near && through) for (const [x, t, a, b, l] of [...(cut[0] < 1 ? [[14, .16, 1, .25, 11]] : [[17, .62, 1, -.35, 12], [16, .34, 1, .12, 10]]), [-16, .3, -1, .15, 11], [-17, .52, -1, -.1, 14], [-14, .78, -1, -.5, 10]]) { const L = l * through, X = x * tight, Y = -5 - t * CASE * tall, n = Math.hypot(a, b); for (let q = 0; q <= 1; q += .02) { const w = 2.4 * (1 - q); for (let k = -w - .8; k <= w + .8; k += .4) { const px = X + a / n * L * q - b / n * k, py = Y + b / n * L * q + Math.abs(a) / n * k; if (Math.abs(k) > w) iron(px, py, 60 + q, 0); else if (q < .3 || q < .62 && k > .2) put(px, py, 61 + q, M.tongue, k < 0 ? 5 : 2); else iron(px, py, 61 + q, k < .2 ? 6 : 3) } } for (let i = 0; i < 4 + (l * 7 + t * 40) % 6; i++) for (let c = 0; c < 2; c++) put(X + c - 1, Y + 2 + i, 62, M.tongue, i > 7 ? 6 : c ? 1 : 4) }
  s.group(() => { for (const [k, [m, l]] of ink) s.put(k % s.w, Math.floor(k / s.w), m, 0, 0, l) }, M.rim, -.6)
  if (lock) stone(s, wx + Math.round(lock[0]), wy + Math.round(lock[1]), 5, {lit: lit2})
  // what holds it open: a sinew on each side, from the ring to the foot of the door, dead straight as long as it holds. Then it tears, and that's what lets go
  if (near && taut !== null) for (const [side, turn] of [[1, T], [-1, O]]) { const [x, y] = seen(out(.06, Math.PI / 2 - .1, side, turn)), A = [wx + side * 10, wy - 1], B = [wx + x, wy + y], red = (p, i, n) => { for (let k = 0; k < 4; k++) s.put(Math.floor(p[0]) + s.ox, Math.floor(p[1]) + k - 1 + s.oy, k === 0 || k === 3 ? M.steel : M.tongue, 0, 0, k === 0 || k === 3 ? S(0) : k === 1 ? (Math.abs(i / n - .45) < .16 ? 7 : 4) : 1) }
    if (taut > 0) for (let i = 0; i <= 60; i++) red(over(A, B, i / 60), i, 60); else for (const [P, d, l] of [[A, 1, 13], [B, -1, 11]]) { let q = P, a = side * d > 0 ? -.7 : Math.PI + .7; for (let i = 0; i < l * 2; i++) { red(q, i, l * 2); a += side * d * .13; q = [q[0] + Math.cos(a) * .5, q[1] + Math.sin(a) * .5] } } }
  // hinges: three short barrels each, where the door hangs
  if (near && ring) for (const side of [1, -1]) for (const t of [.26, .47, .66]) for (let b = 0; b < 5; b++) for (let a = -1; a <= 1; a++) steel(s, wx + side * HINGE * tight + a, wy - 5 - t * CASE * tall + b, b === 0 || b === 4 ? 0 : a * side > 0 ? 5 : a ? 1 : 3)
  // the ring round his wrist: the eye of the spring. The old stone is the catch
  if (near && ring) { s.group(() => { for (let x = -11; x <= 11; x++) for (let y = 0; y < 6; y++) { const Y = 3 * Math.sqrt(1 - (x / 11.4) ** 2) + y - 5 - up; steel(s, x + wx, Y + wy, y === 0 ? 6 : y === 5 ? 0 : x % 4 === 0 ? 0 : y === 1 ? 3 : 1) } }, 0); stone(s, wx, wy - up, 6, {lit}) }
}
// One thorn of the back has gone through the middle of his hand: iron out of the black palm, wet at its foot, the skin torn up round it. One, so that the hand stays a hand. n: 0 to 1, how far they're out
export function pierced(s, [wx, wy], n) {
  const {wet} = threads(s, ([x, y]) => [x + wx, y + wy]), X = x => x + wx, Y = y => y + wy, foot = [2, -17], tip = [mix(2, -5, n), mix(-17, 1, n)], len = Math.hypot(tip[0] - foot[0], tip[1] - foot[1]) || 1, d = [(tip[0] - foot[0]) / len, (tip[1] - foot[1]) / len], N = [-d[1], d[0]]
  for (const [x, y, l] of [[-4, -19, 2], [-3, -20, 5], [-1, -21, 6], [1, -21, 5], [3, -21, 4], [5, -20, 2], [6, -18, 1], [6, -16, 1], [-5, -17, 1], [5, -15, 2]]) wet(X(x), Y(y), l)          // the skin stands up round it
  for (const pass of [0, 1]) for (let q = 0; q <= 1; q += .01) { const r = 3.7 * (1 - q) ** .75, p = [foot[0] + d[0] * len * q, foot[1] + d[1] * len * q]; for (let k = -r - 1.2; k <= r + 1.2; k += .35) { if (pass !== (Math.abs(k) <= r ? 1 : 0)) continue; const x = X(p[0] + N[0] * k), y = Y(p[1] + N[1] * k); !pass ? steel(s, x, y, 0) : q < .16 + .1 * Math.sin(k * 2) ? wet(x, y, k > 0 ? 5 : 2) : k > r * .1 ? steel(s, x, y, 6) : k > -r * .35 ? steel(s, x, y, 4) : q < .7 && k < -r * .5 ? wet(x, y, 4) : steel(s, x, y, 2) } }
  for (let i = 0; i < 13 * n; i++) { wet(X(6 - (i > 4) - (i > 9)), Y(-15 + i), i % 5 === 1 ? 6 : 4); if (i < 7) wet(X(5 - (i > 4)), Y(-15 + i), 1) } for (let i = 0; i < 7 * n; i++) wet(X(-5), Y(-17 + i), 3) }
const over3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]
// The same under the book, he's reading: 1 it goes in, 2 it comes out again further up, 3 the left head has bitten into it and pulls. In dots of the room
function sewn(s, on, front) {
  const at = ([x, y]) => [124 - x, y - 190], {snake, hole, lifts, wet, dots, put, full, dent, tent} = threads(s, at), root = [[80, 137], [72, 137], [62, 135], [53, 131]], gore = l => { for (const [x, y, k] of l) { const [X, Y] = at([x, y]); for (let b = 0; b < k; b++) for (let a = 0; a < Math.min(k, 3); a++) wet(X - a, Y + b, a === 0 && b < 2 ? 6 : 4) } }
  if (on.sew === 1) { if (!front) dent([73, 116], 4.6, 7); else snake([...root, [47, 122], [46, 111], [51, 102], [59, 101], [67, 107], [74, 117]], {sting: 15, sunk: 4.5}) }
  if (on.sew === 2) { if (!front) { dent([64, 121], 2.4, 4); lifts([66, 120], [75, 110], 1.1); hole(75, 109, 3, [-3, -4], 12) } else { snake([...root, [48, 125], [48, 118], [54, 115], [60, 118], [64.6, 121.6]], {}); snake([[75, 108.6], [72.6, 102], [66, 96.6], [57, 94]], {sting: 15, root: 1}); gore([[63, 101, 2], [59, 106, 1], [79, 100, 2], [55, 101, 2], [69, 104, 3], [52, 109, 1], [61, 111, 2]]) } }
  if (on.sew === 3) { const A = [53, 131], B = [73.4, 101.4], L = k => [mix(A[0], B[0], k), mix(A[1], B[1], k)]; if (!front) { for (const k of [.3, .56, .82]) tent(L(k), [15, 5]) } else { snake([[80, 137], [66.5, 134], A], {straight: true, thin: .8}); snake([A, L(.5), B], {straight: true, thin: .8}); for (const k of [.3, .56, .82]) { const [x, y] = at(L(k)); dots(1.6, (a, b) => wet(x + a - 1.4, y + b, -5)) } for (const [x, y, h] of [[71, 98, 5], [74, 98, 4]]) { const [X, Y] = at([x, y]); for (let b = 0; b < h; b++) { put(X, Y + b, M.bone, 2 - b * .5); if (b < h - 2) put(X - 1, Y + b, M.bone, -2) } } gore([[58, 125, 2], [58, 130, 1], [62, 117, 2], [66, 108, 2], [66, 113, 1]]) } }
}
// From under the rim through the air to his upper arm, when he has raised his hand: loose it sags a little, digging in it's taut
function leash(s, p, q, dig, sap) {
  const m = over(p, q, .5), l = smooth([p, [m[0], m[1] + 3.6 * (1 - dig)], q], 9, false); s.group(() => l.forEach(([x, y], i) => { steel(s, x, y + 1, 0); steel(s, x, y, 1); steel(s, x, y - 1, i % 9 < 4 ? 5 : 3); if (sap !== undefined) drop(s, x, y, i, sap) }), 0); if (dig < .7) thorn(s, l[7], [0, 1], [1, 0], 1, 3 - Math.round(dig * 3), 1)
}
// How long the cuff is on this arm: two thirds of the way to his elbow. The bands and the points of the rim stay as they are, what lies between them gives way
const reach = (e, w) => Math.max(.2, Math.min(.8, (Math.hypot(e[0] - w[0], e[1] - w[1]) * .66 - 19) / 17)), far = (long, tip = 1, joint = 1) => y => (y <= 9 ? y * joint : (y <= 26 ? 9 * joint + (y - 9) * (long + 9 * (1 - joint) / 17) : 9 + 17 * long + (y - 26) * tip)), way = (e, w) => { const l = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1; return [(w[0] - e[0]) / l, (w[1] - e[1]) / l] }
// On his arm the rim goes nearly straight across it, like the hem of his sleeve: with long points it would look level on a slanting arm, as if a cup hung there. A bat that strains out has all its room
const rims = (e, w, b, tip = .32) => far((b < -.6 && tip < 1 ? .3 : reach(e, w)) + .2 * (1 - tip) / .68, tip, b < -.6 ? .7 : 1)
export function sleeved(s, elbow, wrist, on, u, comes, up) {          // u: his upper arm is there, too, and goes this way
  const w = way(elbow, wrist), part = Math.acos(Math.max(-1, Math.min(1, -u?.[0] * w[0] - u?.[1] * w[1]))), bent = !comes && w[1] < -.6
  if (on.sew !== undefined && bent) return speared(s, on, !u)
  if (on.sew !== undefined && !comes) { sewn(s, on, !u); return }
  if (!comes && !bent) bound(s, wrist, w, on, "fore", far(reach(elbow, wrist))(34)); if (u && !bent) bound(s, elbow, u, on, "upper")
  if (!u && bent) for (let k = 0; k < s.w * s.h; k++) if (s.data[k * 4] === M.rim) { const x = k % s.w, y = Math.floor(k / s.w), X = x - s.ox + .5 - wrist[0], Y = y - s.oy + .5 - wrist[1]; if ((X * w[1] - Y * w[0]) * Math.sign(-w[1]) > 0) s.put(x, y, M.coat, 0, 0, -1.8) }          // the lower half once more, before the book: its inner edge lies in that fold, too
  if (u && bent) { const u0 = 9 / Math.tan(part / 2), n = [-w[1], w[0]], side = n[0] * u[0] + n[1] * u[1] < 0 ? 1 : -1, y = far(reach(elbow, wrist))(21); const p = [wrist[0] - w[0] * y + n[0] * side * 9, wrist[1] - w[1] * y + n[1] * side * 9], t = limb(s, elbow, u, u0).at([-8.4, 8.2]); crook(s, p, t, elbow); leash(s, p, t, on.dig || 0, on.sap); bound(s, elbow, u, on, "bent", u0) }
}

// ---- on his own hand. The hand of naberius.js asks for a plane, a finger, a knuckle, and gets them in steel. on: {lit, lit2: how bright the stones are, dig, open: [per finger how far its gaps gape], flip: his arm is drawn turned over, the light comes from the other side}
// WIDER: steel takes room. Across his knuckles the hand is a tenth wider than without it, measured from this line, where he shows all four side by side
const WIDER = {cramp: [0, 1.15], under: [28, 1.12], grasp: [28, 1.04], lie: [2, 1.1], hang: [2, 1.1], press: [2, 1.1], rests: [22, 1.05], case: [1, 1.1]}
export function iron(s, X, Y, turned, roll, on) {
  const [c0, by] = WIDER[on.what] || [0, 1], C = Math.cos(roll * R), N = Math.sin(roll * R), z = s.z, turn = ([x0, y]) => ((x => (roll ? [x * C - y * N, x * N + y * C] : [x, y]))(c0 + (x0 - c0) * by)), T = p => p.map(v => { const [x, y] = turn(v); return [turned ? X - x : X + x, Y + y] }), Z = p => T(p).map(([x, y]) => [x * z, y * z]); let nth = 0
  return {
    spot: (u, v, m, l) => { const [[x, y]] = Z([[u, v]]); s.put(Math.round(x) + s.ox, Math.round(y) + s.oy, m, 0, 0, l) },
    plane: (p, lift = 0) => poly(s, T(p), lift > 3 ? 5 : lift > 1 ? 3 : lift < -1 ? 1 : 2), knuckle: () => {}, seam: p => line(s, T(p), 0),
    finger(way, w, {across = false, claw = true} = {}) { const p = Z(way), [x, y] = p[0], [u, v] = p.at(-1); if (roll) across = Math.abs(u - x) > Math.abs(v - y); const i = nth++; apart(s, () => scaled(s, p, Math.max(2, Math.round(w * z)), {across, claw, flip: on.flip, long: 1, open: on.open?.[i] || 0})) },
    lames(l) { for (const p of l) { const [a, b] = T(p), d = on.flip === turned ? 1 : -1; line(s, [[a[0] + d, a[1]], [b[0] + d, b[1]]], 0); line(s, [a, b], 4) } },          // across the wrist, where the hand grows out of the cuff: each lies over the next one
    wing(o, F, {size = 6, caps = true, skin = true, w = 3, cap = 4, tones = [-2, -1.4, -1.8]} = {}) {          // F: per finger its knuckle, and where it goes from there. On the armrest it lies right beside the candles, which would turn the skin orange
      const w8 = on.shift || 0, [c] = T([o]), to = T(F.map(f => f[1])), k = T(F.map(f => f[0])).map(([x, y], i) => [x + [1.6, -2, 2.2, -1.4][i % 4] * w8, y + [-1.4, 1.4, -2, 1.6][i % 4] * w8]); if (w8) k.forEach((p, i) => wine(s, [over(c, p, .3), [p[0] - 2.6, p[1] + 2], [p[0] + 2.6, p[1] + 2]], 2)); if (skin || w8) wing(s, c, k.map(p => over(c, p, .94)), w8 ? [1.4, 2, 1.4] : on.what === "lie" || on.what === "press" ? [-1.6, -1.6, -2.6] : tones, on.flip ? [5, 5, 4, 4] : [4, 4, 5, 5]); if (caps) k.forEach((p, i) => { const [a, b] = [to[i][0] - p[0], to[i][1] - p[1]], l = Math.hypot(a, b) || 1; capped(s, p, [a / l * cap, b / l * cap], w, on.flip) }); stone(s, c[0] * z, c[1] * z, size, {lit: on.lit ?? .05})
    }}
}
// A finger before others: only where it lies over steel is there a black line beside it
function apart(s, draw) {
  const was = s.mask, box = s.box, mine = s.mask = new Uint8Array(s.w * s.h), W = s.w; draw(); s.mask = null; s.box = null
  for (let k = W; k < mine.length - W; k++) if (!mine[k] && was?.[k] && (mine[k - 1] || mine[k + 1] || mine[k - W] || mine[k + W])) s.put(k % W, Math.floor(k / W), M.steel, 0, 0, S(0))
  if (was) for (let i = 0; i < mine.length; i++) if (mine[i]) was[i] = 1
  s.mask = was; s.box = box
}
// The outermost points of a hand in steel, one by one: what solid() in naberius.js asks for. k: which point lies behind this one. All the way round him the line doesn't break off, only where the hand grows out of the cuff there is none
export const rimmed = (s, x, y, lit, k) => s.put(x, y, M.steel, 0, 0, S(s.data[(2 * (y * s.w + x) - k) * 4] === M.steel ? 1 : s.nails?.[k] ? edge(lit, 2, 1) : lit ? 5 : 4)), gap = (s, x, y) => s.put(x, y, M.steel, 0, 0, S(0))
// The sleeve comes out of the dark inside the cuff: right under the rim the cloth is black, a dot further in shadow
export function shaded(s, elbow, [wx, wy]) {
  const [a, b] = way(elbow, [wx, wy]), to = rims(elbow, [wx, wy], b)(33) + .4
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const X = x - s.ox + .5 - wx, Y = y - s.oy + .5 - wy, t = -(X * a + Y * b), k = (y * s.w + x) * 4; if (t < 6 || t > to + 3.4 || Math.abs(-X * b + Y * a) > 14 || s.data[k] !== M.coat && s.data[k] !== M.rim) continue; s.data[k] = M.coat; s.data[k + 3] = Math.round((t > to + 1.8 ? -4 : -7.4) * 16 + 128) }
}
// It lies on his lap, with the book in it: right under it there's a shadow, two points deep, and his own outline doesn't run along beside it
export function weighs(s) {
  for (let x = 0; x < s.w; x++) for (let y = s.h - 4; y > 0; y--) if (s.data[(y * s.w + x) * 4 + 3]) { if (s.data[(y * s.w + x) * 4] === M.steel) for (const d of [1, 2]) s.put(x, y + d, M.steel, 0, 0, S(0)); break }
}
// The cuff on his forearm. thumb: on which side of the arm his thumb is
// comes: his forearm comes straight at us, so we look over the back of the hand at a short cuff, and its rim stands up behind it
export function cuffed(s, elbow, wrist, on, {thumb = 1, comes = false} = {}) {
  if (comes) elbow = [wrist[0], wrist[1] - 9]; const [a, b] = way(elbow, wrist), long = reach(elbow, wrist), n = [-b * thumb, a * thumb], sun = n[0] * (on.flip ? -1 : 1) + n[1] > 0 ? 1 : -1, U = comes ? y => y * (y < 9 ? .55 : .5) + 2 : rims(elbow, wrist, b), k = comes ? 0 : Math.min(1, (17 * long + 7) / 13)
  const slim = y => 1 - (comes || on.out ? 0 : .11 * Math.max(0, Math.min(1, (y - 12) / 14))), at = ([x0, y]) => { const x = x0 * slim(y); return [wrist[0] - a * U(y) + n[0] * x, wrist[1] - b * U(y) + n[1] * x] }          // laid on his arm the rim is one and a half times the wrist, as on people who wear one
  if (!comes) shaded(s, elbow, wrist); if (on.out) { const V = rims(elbow, wrist, b, 1); at.out = ([x, y]) => [wrist[0] - a * V(y) + n[0] * x, wrist[1] - b * V(y) + n[1] * x] } laid(at, () => edged(s, () => cuff(s, on.lit2 ?? .75, sun, on.out || 0, b < -.6 ? 4 : long < .7 ? 2.4 : 0, .14 + .24 * (on.lit2 ?? .75) + .5 * (on.dig || 0), long < .7), on.flip))
}

// ---- the one breath he lets go of when he has seen what's on his hand. Out of the nose at the origin, to the left. t: moments since it began, 0 to 30
// It leaves fast and narrow, a little downwards, stops after a hand's breadth, billows into round heads, and then it only rises and thins out, from its edges inwards
const PUFFS = [[18, 0, 4.6], [16, -2.6, 3.8], [14.6, 2.8, 4], [12.4, -1, 3.4], [10, 2.2, 3], [8, -2, 2.6], [5.4, .6, 2.2]], B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
export function huff(t) {
  const s = new Sheet(48, 48, 40, 32), all = PUFFS.map(([far, side, big], i) => { const a = t - i * .8, k = 1 - Math.exp(-a / 3.6), d = far * .84 * k, o = side * Math.min(1, a / 9); return a <= 0 ? null : [-d * .95 + o * .3, d * .3 + o * .95 - .1 * Math.max(0, a - 5) ** 1.25, .8 + big * (1 - Math.exp(-a / 7)), 1 - a / (28 - i * 1.7)] }).filter(v => v && v[3] > 0)
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const u = x - s.ox + .5, v = y - s.oy + .5; let f = 0, up = 0; for (const [a, b, r, much] of all) { const q = 1 - ((u - a) ** 2 + (v - b) ** 2) / r / r; if (q > 0) { f += much * q * .9; up += much * q * (b - v) / r } }
    f += (B4[(y & 3) * 4 + (x & 3)] / 16 - .5) * .16; if (f > .16) s.put(x, y, M.breath, 0, 0, Math.min(4.4, -1.6 + 4.8 * Math.min(1, f) + 2.8 * up))
  }
  return s
}
