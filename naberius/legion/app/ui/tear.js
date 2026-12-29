// The air, torn open by a bat's claws. The dark here is cloth: it gapes, its edges roll back towards us and hang down in rags, threads stretch across and snap.
// And behind it isn't light but another room: the wall of the place it leads to, stone upon stone, with one candle on a ledge, burning in the colour of that place.
import {MAT as M, Sheet, grain} from "./paint.js"
import {flyer} from "./bat.js"
import {flame} from "./candles.js"
import {letter} from "./letter.js"
export const TALL = 74, TOP = [17, -37], END = [-15, 37]          // from its upper end to its lower one, seen from its middle
const N = 12, mid = t => [TOP[0] + (END[0] - TOP[0]) * t + 3.4 * Math.sin(t * Math.PI) + (t > 0 && t < 1 ? 5 * (grain(Math.round(t * N), 3) - .5) : 0), TOP[1] + (END[1] - TOP[1]) * t]
// where the claws are when it's torn down to k
export const claws = k => mid(k)
// down: how far it has been torn, from the top. open: how far it gapes. hang: the rags swing. own: a coloured fire burns over there. bat: one who is on his way through, drawn cut off where he's already gone
export function tear({down = 1, open = 1, hang = 0, own = 0, beat = 0, bat = null} = {}) {
  const s = new Sheet(120, 112, 60, 54), side = d => { const out = []; for (let i = 0; i <= N; i++) { const t = i / N * down, [x, y] = mid(t), w = open * Math.sin(Math.PI * Math.min(1, i / N)) ** .62 * (11 + 6 * (grain(i, d > 0 ? 7 : 8) - .5) + (i % 2 ? 2.6 : 0)); out.push([x + d * w, y + (i % 2 ? 1 : -1) * open]) } return out }
  const L = side(-1), Q = side(1), hole = [...L, ...[...Q].reverse()], room = s.mask = new Uint8Array(s.w * s.h); s.poly(hole, M.rock, {flat: true}); s.mask = null
  // the other room
  const at = [1, 17]; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { if (!room[y * s.w + x]) continue
    const X = x - s.ox, Y = y - s.oy, row = Math.floor((Y + 71) / 8), v = (Y + 71) % 8, u = (X + 200 + row * 9 + Math.floor(5 * grain(row, 2))) % 19, near = Math.hypot(X - at[0], (Y - at[1] + 8) * .8), joint = v === 0 || u === 0
    const deep = !room[(y - 2) * s.w + x] || !room[y * s.w + x - 2] || !room[(y - 1) * s.w + x - 1]; if (deep) s.put(x, y, M.dark, 0, 0, -1); else s.put(x, y, M.rock, 0, joint ? .6 : v === 1 ? -.5 : 0, (joint ? -2.2 : v === 1 ? .5 : 0) + 2.4 - near * .085 + (grain(x >> 1, y >> 1) > .86 ? -.8 : 0)) }
  if (open > .4 && down > .8) { const px = (x, y, m, l) => { if (room[(y + s.oy) * s.w + x + s.ox]) s.put(x + s.ox, y + s.oy, m, 0, 0, l) }; for (let x = -12; x < 14; x++) for (const j of [0, 1]) px(at[0] + x, at[1] + j, M.rock, j ? -2 : 2.6)                             // the ledge, and the candle on it
    for (let y = 1; y < 8; y++) for (let x = -2; x < 2; x++) px(at[0] + x, at[1] - y, M.cwax, x < 0 ? 1.4 : 0); const f = flame(1, beat % 4, own); for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const i = (y * f.w + x) * 4; if (f.data[i + 3]) px(at[0] + x - f.ox, at[1] - 8 + y - f.oy, f.data[i], (f.data[i + 3] - 128) / 16) } }
  // whoever goes through: what's in there already is only to be seen through the hole, and in its light
  if (bat && bat.count) for (const [x, y, m, l] of letter(bat.count).dots) { const k = (bat.big || .92) / .92, a = Math.round((x - 19) * k + (bat.x || 0)) + s.ox, b = Math.round((y - 13) * k + (bat.y || 0) + 23 * k) + s.oy; if (a >= 0 && b >= 0 && a < s.w && b < s.h && (room[b * s.w + a] || bat.gone < .5)) s.put(a, b, m, 0, 0, l - .8) }
  if (bat) { const {x: bx = 0, y: by = 0, gone = 0, count, ...o} = bat, p = flyer(o); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const i = (y * p.w + x) * 4; if (!p.data[i + 3]) continue; const X = x - p.ox + bx, Y = y - p.oy + by, a = X + s.ox, b = Y + s.oy, inside = gone >= 1 || -X * .6 - Y < (gone * 2 - 1) * 26; if (a < 0 || b < 0 || a >= s.w || b >= s.h || inside && !room[b * s.w + a]) continue; s.put(a, b, p.data[i], p.data[i + 1] / 127.5 - 1, p.data[i + 2] / 127.5 - 1, (p.data[i + 3] - 128) / 16 - (inside ? 1.4 : 0)) } }
  // its edges: thick, rolled back, the light of the other room lies on the roll; and the rags that hang from them
  const rag = (p, q, d, i) => { const long = (5 + 7 * grain(i, d + 5)) * Math.min(1.2, open), droop = 3 + 5 * grain(i, d + 9), tipx = (p[0] + q[0]) / 2 + d * long + hang * (i % 2 ? 1.6 : 1), tipy = (p[1] + q[1]) / 2 + droop; s.group(() => { s.poly([p, [tipx * .55 + p[0] * .45 + d, tipy * .5 + p[1] * .5 - 1.6], [tipx, tipy], [tipx * .4 + q[0] * .6, tipy * .4 + q[1] * .6 + 1.4], q], M.pelt, {flat: true, lift: i % 3 ? 0 : 1.7}); s.line([[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [tipx * .7 + p[0] * .3, tipy * .7 + p[1] * .3]], 1, M.pelt, {lift: -5}) }, M.rim, -1.6) }
  if (open > .12) for (const [d, P] of [[-1, L], [1, Q]]) { for (let i = 1; i < N - 1; i++) if (grain(i, d + 30) > .34) rag(P[i], P[i + 1], d, i); s.line(P, 1.6, M.rim, {tone: (x, y, t) => (Math.floor(t * 3) % 4 === 0 ? -2.4 : -.6)}) } else s.line(L, 1, M.rim, {lift: -.6})
  // threads that still hold, sagging; when it gapes they snap and hang down on one side
  for (const [i, k, last] of [[3, 4, .5], [5, 5, .95], [8, 7, .8], [9, 10, 1.3]]) { const p = L[i], q = Q[k]; if (open < .12) continue; if (open < last) s.line([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 2 + 2 * open], q], 1, M.pelt, {lift: -4}); else s.line([q, [q[0] - 2, q[1] + 4], [q[0] - 1 + hang, q[1] + 8]], 1, M.pelt, {lift: 0}) }
  // two of his other claws have only scratched it
  for (const [o, a, b] of [[-17, .3, .62], [18, .16, .44]]) { const e = Math.min(b, down); if (e <= a) continue; const c = [0, .34, .7, 1].map(v => { const [x, y] = mid(a + (e - a) * v); return [x + o + (v === .34 ? 1.4 : 0), y] }); s.line(c, [1, 2.4 * Math.min(1, open * 1.6), 1.6, 1], M.dark, {lift: -2}); s.line(c.map(([x, y]) => [x + 1.4, y + .6]), 1, M.rim, {lift: -1.6}) }
  return s
}
