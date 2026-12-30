// His arm when it's worked out and not posed: from the shoulder to the cuff ONE shape. The elbow is where it has to be if the upper arm is always as long as before and the forearm too, four to three. It's bent and not broken: outside a small bow that touches both lines, no spike and no bulb; the cloth has folds only at the armpit and in the crook, everywhere else it's quiet.
// Learned from: reference/arms/README.md (Moses: the arm hangs from the shoulder and turns in only at the elbow). Measured as in stand.js: the arm on the right of the picture, x outwards, his shoulder at 41, -75.6
import {MAT as M, Sheet} from "./paint.js"
const {hypot, acos, atan2, cos, sin, max, min, round, PI} = Math
export const UPPER = 32, FORE = 24, AT = [41, -75.6]
const unit = (x, y) => { const l = hypot(x, y) || 1; return [x / l, y / l] }, crossing = (p, a, q, c) => { const d = a[0] * c[1] - a[1] * c[0], t = ((q[0] - p[0]) * c[1] - (q[1] - p[1]) * c[0]) / (d || 1e-6); return [p[0] + a[0] * t, p[1] + a[1] * t] }, go = (p, d, k, e = [0, 0], j = 0) => [p[0] + d[0] * k + e[0] * j, p[1] + d[1] * k + e[1] * j]
// Where his elbow is, if the shoulder is at S and the wrist at W: the lower one of the two places, or with high the upper one. up, fore: how long upper arm and forearm are
export function elbow(S, W, left, up = UPPER, fore = FORE, high = false) {
  const x = W[0] - S[0], y = W[1] - S[1], d = max(up - fore + 4, min(up + fore - .5, hypot(x, y))), w = atan2(y, x), a = acos((up ** 2 + d * d - fore ** 2) / (2 * up * d)), two = [w - a, w + a].map(v => [S[0] + up * cos(v), S[1] + up * sin(v)]); return two[0][1] > two[1][1] !== high ? two[0] : two[1]
}
// The sleeve itself, laid on t; without a t the sheet with it comes back as it is, drawn for the arm on the right, 0,0 between his feet. All three places in the picture's dots
export function sleeve(t, S, E, W, left, most = 13.5, taut = false) {          // most: how far the bow may stand out from the elbow itself, so an arm that is bent sharply gets a wider one. taut: for an arm that reaches across his chest, outside it's one straight line from the shoulder to a small elbow. 2: the same with a round shoulder
  const d = left ? -1 : 1, X = round(S[0] - d * AT[0]), Y = round(S[1] - AT[1]), own = ([x, y]) => [d * (x - X), y - Y], s = new Sheet(170, 150, 50, 110), e = own(E), w = own(W), u = unit(e[0] - AT[0], e[1] - AT[1]), n = [u[1], -u[0]], f = unit(w[0] - e[0], w[1] - e[1]), out = f[0] * n[0] + f[1] * n[1] >= 0 ? 1 : -1, m = [-f[1] * out, f[0] * out], q = m[0] * u[0] + m[1] * u[1] > 0 ? m : m.map(v => -v)          // out: the forearm goes outwards, so the crook is on that side. q: square to the forearm, away from the crook
  const HU = 9, HF = 8.6, HW = 7.8, crook = crossing(go(e, n, HU * out), u, go(e, q, -HF), f), half = Math.sqrt(max(.01, (1 + u[0] * f[0] + u[1] * f[1]) / 2)), R = min(HU, max((taut ? 5 : 6) + 10 * max(0, half - .7), (HU / half - most) / max(.001, 1 / half - 1))), mid = go(e, unit(q[0] - n[0] * out, q[1] - n[1] * out), (HU - R) / half), bow = (r, list = [0, .25, .5, .75, 1]) => list.map(k => go(mid, unit(q[0] * k - n[0] * out * (1 - k), q[1] * k - n[1] * out * (1 - k)), r)), [tip] = bow(R, [.5]), sharp = hypot(crook[0] - e[0], crook[1] - e[1]) > 21 ? go(e, unit(crook[0] - e[0], crook[1] - e[1]), 21) : crook
  const cap = [[25, -87.4], [31, -88], [38, -87.2], [44.6, -84.6], [49, -80]], pit = [[31, -66], [27, -74]], elbows = bow(R), hand = [go(w, q, HW), go(w, q, -HW)]
  const outer = out > 0 ? [go(AT, n, 10, u, 6), sharp, hand[1], hand[0], ...elbows.reverse(), go(AT, n, -7.4, u, 12)] : [...(taut === 2 ? [go(AT, n, 10.6, u, 1), go(AT, n, 10.8, u, 8), go(AT, n, 10, u, 16)] : taut ? [] : [go(AT, n, 10, u, 6)]), ...elbows, hand[0], hand[1], sharp, go(AT, n, -7.4, u, 12)]
  const wedge = (a, b, k, l = -1.8) => { const v = unit(b[0] - a[0], b[1] - a[1]); s.poly([[a[0] - v[1] * k, a[1] + v[0] * k], b, [a[0] + v[1] * k, a[1] - v[0] * k]], M.coat, {flat: true, lift: l}) }, toTip = unit(tip[0] - sharp[0], tip[1] - sharp[1]), side = [-toTip[1], toTip[0]]
  s.group(() => {
    s.poly([...cap, ...outer, ...pit], M.coat, {puff: 8})
    for (const [p, k] of [[[43, -80], 1.1], [[46, -73], 1.1], [[45, -66], 1]]) wedge([31, -69], taut ? [(p[0] + 31) / 2, (p[1] - 71) / 2] : p, k)          // it hangs from the shoulder and pulls under the arm
    for (const [k, j] of [[11, -5], [12.5, 0], [10, 5]]) wedge(sharp, go(sharp, toTip, k, side, j), 1.1)          // pushed together in the crook
    s.line(bow(R - 1.5), 1.4, M.coat, {lift: 1})          // and drawn tight over the elbow
    for (const [i, j] of [[-5, -1], [4, 5]]) wedge(go(w, q, i, f, -5), go(w, q, j, f, -12), 1, -1.5)
    s.line([[30, -86], [32.6, -81], [31.6, -74], [31, -67]], 1, M.coat, {lift: -2})
  })
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (s.data[i] !== M.rim || !s.data[i + 3]) continue; const a = (x - s.ox + .5) / s.z, b = (y - s.oy + .5) / s.z; if (a < 33 && b < -66) s.data.fill(0, i, i + 4) }          // up there it grows out of the coat: no edge
  return t ? t.lay(s, X, Y, left) : s
}
