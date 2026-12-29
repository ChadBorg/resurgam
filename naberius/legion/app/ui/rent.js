// The air torn open behind his chair, as high as he is: the way he goes when he's wanted on another device. Cloth of dark like the tears of his bats (tear.js), and behind it the same kind of room.
// In two pieces, so that he can be between them: what's to be seen through it, and its edges. 0,0 is the ground between his feet
import {MAT as M, Sheet, grain} from "./paint.js"
import {flame} from "./candles.js"
const N = 22, TOP = [13, -188], END = [-11, 19], WIDE = 74, LEDGE = [43, -121]
export const middle = t => [TOP[0] + (END[0] - TOP[0]) * t + 5 * Math.sin(t * Math.PI) + (t > 0 && t < 1 ? 6 * (grain(Math.round(t * N), 13) - .5) : 0), TOP[1] + (END[1] - TOP[1]) * t]
// down: how far it has been torn, from the top. open: how far it gapes. hang: the rags swing
const sides = (down, open) => [-1, 1].map(d => { const out = []; for (let i = 0; i <= N; i++) { const t = i / N * down, [x, y] = middle(t), w = open * Math.sin(Math.PI * Math.min(1, i / N)) ** .46 * (WIDE - 6 + 9 * (grain(i, d > 0 ? 17 : 18) - .5) + (i % 2 ? 3.4 : 0)); out.push([x + d * w, y + (i % 2 ? 1 : -1) * open]) } return out })
const sheet = () => new Sheet(196, 232, 98, 200), hole = ([l, r]) => { const s = sheet(), m = s.mask = new Uint8Array(s.w * s.h); s.poly([...l, ...[...r].reverse()], M.rock, {flat: true}); s.mask = null; return {s, m} }
// The other room: stone upon stone, and one candle on a ledge, burning in the colour of that place
export function beyond({down = 1, open = 1, own = 1, beat = 0} = {}) {
  const {s, m} = hole(sides(down, open)), is = (x, y) => x >= 0 && y >= 0 && x < s.w && y < s.h && m[y * s.w + x]
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { if (!is(x, y)) continue
    const X = x - s.ox, Y = y - s.oy, row = Math.floor((Y + 208) / 11), v = (Y + 208) % 11, u = (X + 300 + row * 13 + Math.floor(7 * grain(row, 2))) % 27, near = Math.hypot(X - LEDGE[0], (Y - LEDGE[1] + 8) * .8), joint = v === 0 || u === 0
    if (!is(x, y - 2) || !is(x - 2, y) || !is(x - 1, y - 1)) s.put(x, y, M.dark, 0, 0, -1); else s.put(x, y, M.rock, 0, joint ? .6 : v === 1 ? -.5 : 0, (joint ? -2.2 : v === 1 ? .5 : 0) + Math.max(-3.4, 2 - near * .052) + (grain(x >> 1, y >> 1) > .86 ? -.8 : 0)) }
  const px = (x, y, k, l) => { if (is(x + s.ox, y + s.oy)) s.put(x + s.ox, y + s.oy, k, 0, 0, l) }, [a, b] = LEDGE; for (let x = -9; x < 10; x++) for (const j of [0, 1, 2]) px(a + x, b + j, M.rock, [2.6, 0, -2][j]); for (let y = 1; y < 9; y++) for (let x = -2; x < 2; x++) px(a + x, b - y, M.cwax, x < 0 ? 1.4 : 0)
  const f = flame(1, beat % 4, own); for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const i = (y * f.w + x) * 4; if (f.data[i + 3]) px(a + x - f.ox, b - 9 + y - f.oy, f.data[i], (f.data[i + 3] - 128) / 16) }
  return s
}
// Its edges, rolled back towards us, with the rags that hang from them, and the threads that still hold
export function edges({down = 1, open = 1, hang = 0} = {}) {
  const [L, Q] = sides(down, open), s = sheet()
  const rag = (p, q, d, i) => { const long = (7 + 11 * grain(i, d + 5)) * Math.min(1.2, .35 + open), droop = 2 + 7 * grain(i, d + 9), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = (p[0] + q[0]) / 2 + d * long * Math.abs(q[1] - p[1]) / l + hang * (i % 2 ? 2 : 1), y = (p[1] + q[1]) / 2 - d * long * (q[0] - p[0]) / l * .8 + droop; s.group(() => { s.poly([p, [x * .55 + p[0] * .45 + d, y * .5 + p[1] * .5 - 2], [x, y], [x * .4 + q[0] * .6, y * .4 + q[1] * .6 + 2], q], M.pelt, {flat: true, lift: i % 3 ? 0 : 1.7}); s.line([[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [x * .7 + p[0] * .3, y * .7 + p[1] * .3]], 1, M.pelt, {lift: -5}) }, M.rim, -1.6) }
  if (open > .05) for (const [d, P] of [[-1, L], [1, Q]]) { for (let i = 1; i < N - 1; i++) if (grain(i, d + 30) > .3) rag(P[i], P[i + 1], d, i); s.line(P, 2.2, M.rim, {tone: (x, y, t) => (Math.floor(t * 5) % 4 === 0 ? -2.4 : -.6)}) } else s.line(L, 1.4, M.rim, {lift: -.6})
  for (const [i, k, last] of [[3, 5, .3], [7, 7, .5], [13, 11, .42], [17, 18, .62]]) { const p = L[i], q = Q[k]; if (open < .05) continue; if (open < last) s.line([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 3 + 6 * open], q], 1.4, M.pelt, {lift: -4}); else s.line([q, [q[0] - 3, q[1] + 6], [q[0] - 1 + hang, q[1] + 12]], 1.4, M.pelt, {lift: 0}) }
  return s
}
// What is in there is only to be seen through it, and in its light: darker by dim. s: a sheet with the ground between his feet as its 0,0
export function within(s, {down = 1, open = 1, dim = 1}) { const {s: h, m} = hole(sides(down, open)); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, a = x - s.ox + h.ox, b = y - s.oy + h.oy; if (!s.data[i + 3]) continue; if (a < 0 || b < 0 || a >= h.w || b >= h.h || !m[b * h.w + a]) s.data.fill(0, i, i + 4); else if (s.data[i] !== M.eye) s.data[i + 3] = Math.max(1, s.data[i + 3] - Math.round(16 * dim)) } return s }
