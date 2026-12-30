import {MAT as M, Sheet} from "../paint.js"
import {ALWAYS} from "../heard.js"
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const LONG = 17
// His arm beside the chair. It falls from the shoulder, only a little outwards, over the outside of the arm of the chair; at the elbow it bends a little, and the forearm goes on down to the hand, as long as the upper one
// Upper arm and forearm keep their length, whatever he does with them: where the elbow has to go, so that the hand comes to be at w. Outwards, and the higher the hand comes, the more of it a little towards us
export const bends = ([x, y], low = 0) => { const k = 1 - .1 * clamp((-9 - y) / LONG), UP = 33 * k, FORE = 40 * k, X = x - 41, Y = y + 75.6 - low, d = Math.min(UP + FORE - .4, Math.hypot(X, Y)), a = (UP * UP - FORE * FORE + d * d) / (2 * d), h = Math.sqrt(Math.max(0, UP * UP - a * a)); return [41 + (X * a - Y * -h) / d, -75.6 + low + (Y * a - X * h) / d] }
const unit = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l, l] }
export function hangs({elbow: E, wrist: W, b = 0}) {
  const s = new Sheet(150, 160, 20, 150), S = [41, -75.6 - b], u = unit(S, E), f = unit(E, W), n = [-u[1], u[0]], m = [-f[1], f[0]], at = (p, d, k, e, j = 0) => [p[0] + d[0] * k + (e ? e[0] * j : 0), p[1] + d[1] * k + (e ? e[1] * j : 0)], o = n[0] > 0 ? 1 : -1, q = m[0] > 0 ? 1 : -1, c = unit([0, 0], [n[0] * o + m[0] * q, n[1] * o + m[1] * q]), cut = at(W, f, -4), top = [[25, -87.4], [31, -88], [38, -87.2], [45, -85], [50, -81]].map(([x, y]) => [x, y - b]), crease = at(E, c, -7.4)
  const fold = (p, z, w, lift) => { const d = unit(p, z), t = [-d[1], d[0]]; s.poly([[p[0] + t[0] * w, p[1] + t[1] * w], z, [p[0] - t[0] * w, p[1] - t[1] * w]], M.coat, {flat: true, lift}) }
  s.group(() => {
    s.poly([...top, at(S, n, o * 10.8, u, 4), at(E, n, o * 8, u, -5), at(E, c, 8.9, u, -1.4), at(E, c, 8.7, f, 1.6), at(E, m, q * 8, f, 7), at(cut, m, q * 6.6), at(cut, m, -q * 6.6), at(E, m, -q * 7.6, f, 9), crease, at(S, n, -o * 8.6, u, 11), [31, -66 - b], [25, -74 - b]], M.coat, {puff: 8})
    for (const [k, l, w] of [[5, -1, 1.2], [5.6, 6, 1.1], [3.4, 13, 1]]) fold([32, -68 - b], at(S, n, o * k, u, l), w, -1.8)          // it hangs from the shoulder and pulls under the arm
    for (const [a, l, w] of [[-.7, 7, 1.3], [.1, 8, 1.4], [.8, 6.6, 1.1]]) { const v = [c[0] * Math.cos(a) - c[1] * Math.sin(a), c[1] * Math.cos(a) + c[0] * Math.sin(a)]; fold(crease, at(crease, v, l), w, -1.9) }          // and inside the elbow it's pushed together
    s.line([at(E, n, o * 6.4, u, -6), at(E, c, 7.4), at(E, m, q * 6.2, f, 7)], 1.4, M.coat, {lift: 1.7}); if (f[2] > 16) for (const [k, a, z] of [[-6, 5, -3], [-10, 4, -5]]) fold(at(cut, m, q * a, f, k), at(cut, m, q * z, f, k + 2.4), 1, -1.5)
  }); return s
}
// How loud everything is that's always there in his cave: 1 as ever, 0 nothing. over: how long that takes, in milliseconds. me.still says whether it has to be given back
export const hums = (me, k, over) => { if (me.dry) return; const e = me.c.ear; (e?.loops || []).forEach((id, i) => Shell.tune?.(id, {volume: (ALWAYS[i]?.[1] || 0) * k, over})); if (e?.until) e.until = k < 1 ? {breath: 1e4, drop: 1e4} : {breath: 90, drop: 260}; me.still = k < 1 }
// The hand goes through a list of places: [elbow, wrist, what, how long, more]. What takes two pictures or longer it doesn't jump to: for one picture it's half way there
export const glides = (set, a) => function* (list) { for (const [e, w, what, n, o] of list) { if (n > 1) { const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; set(a, m(a.elbow, e), m(a.wrist, w), what, o); yield 1 } set(a, e, w, what, o); yield n > 1 ? n - 1 : n } }
