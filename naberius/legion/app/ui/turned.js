// Where his arms are when he stands turned to the side, at the candles and at his books. Seen from there an arm isn't the one from the front any more: the elbow goes back behind his side, the forearm comes ahead. So shoulder and hand are given, and the elbow is worked out: upper arm and forearm are always as long, four to three.
// All in the picture's dots, 0 the middle of him, up is minus, 24 higher than the ground says; he looks to the left. The sleeve itself is drawn in sleeve.js, in one piece
import {MAT as M} from "./paint.js"
import {sleeve, AT} from "./sleeve.js"
export const LONG = [26.6, 20]
const {hypot, sqrt, cos, sin, min, max, round} = Math, mix = (a, b, k) => a + (b - a) * k
// The elbow between a shoulder and a wrist: behind him and down, never ahead
export function bends(S, W) {
  const [U, F] = LONG, x = W[0] - S[0], y = W[1] - S[1], d = max(U - F + 1, min(U + F - .2, hypot(x, y))), u = [x / d, y / d], t = (U * U + d * d - F * F) / (2 * d), r = sqrt(max(0, U * U - t * t)), g = u[1] * .6 - u[0] * .8 < 0 ? -1 : 1          // of the two places the one that lies more to the right and down
  return [S[0] + u[0] * t + u[1] * r * g, S[1] + u[1] * t - u[0] * r * g]
}
// An arm that only hangs: from the front its hand comes towards us, so the forearm looks short. Turned, that is a hand ahead of him, and the elbow stays behind. The one ahead of him swings out a little further, so that all of it is seen beside his chest and not only its end. k: how much of that there is already. near: the arm on our side. carries: he has a book in that hand
function hanging([x, y], a, near, k, carries) {
  if (near) { const o = carries ? 6 : 7; return [[x, y], [x + mix(o, 7.2, k), y + 25.6], [x + mix(o - (carries ? 4 : 2), -4.8, k), y + (carries ? 39.6 : 41.6)]] }
  const s = x - 8 * min(1, max(0, a - .7) / .4) - 4 * max(0, min(1, (a - 1.1) / .25)), e = mix(x - 7, s - 1.5, k), h = sqrt(LONG[0] ** 2 - (e - s) ** 2); return [[s, y], [e, y + h], [e + mix(2, -9.5, k), y + h + mix(16, 17.6, k)]]
}
// Both arms at the candles or on the way to his books: [shoulder, elbow, wrist] of the one ahead of him, and of the one on our side. does, also: a hand's place, as in TENDS (walker.js), from the front
export function arms({a, b = 0, does = null, also = null, carries = false}) {
  const k = max(0, min(1, (a - .7) / .2)), c = 39 * (1 - cos(a)), y = AT[1] - b, far = [c - AT[0], y], near = [AT[0] - c - 2.4 * sin(a) - (a > 1.2 ? 9 : 0), y + (a > .5 ? 1.4 : 0)]
  let out, on          // his shoulder goes along with a hand that reaches out
  if (does) { const W = [2.4 + c / 2 - does[0], does[1]], S = [far[0] - 6 * k, y]; out = [S, bends(S, W), W] } else out = hanging(far, a, false, k)
  if (also) { const W = [41 - also[0], also[1] + 1.4], S = [near[0] - 8 * min(1, (near[0] - W[0]) / 46), near[1]]; on = [S, bends(S, W), W] } else on = hanging(near, a, true, k, carries)
  return [out, on]
}
// The arm at his books, he stands with his back to us: the shoulder is where it is, his hand where the book is. x: how far that arm has come round
export function atBooks({a, x, b = 0, wrist, hangs = false}) {
  const S = [x - AT[0], AT[1] - b], W = [x - wrist[0] - (hangs ? 1.6 * sin(a) : 0), wrist[1]]
  return [S, hangs ? [S[0] + 7.2 * (sin(a) - cos(a)), S[1] + 25.6] : bends(S, W), W]
}
// Lays one of his sleeves on him. y: how far down his whole upper body is. Along his side the coat is behind the sleeve: red before red has no light edge, only a dark line. The elbow and the forearm keep theirs, on a hanging arm from halfway down to the elbow: without it one sees only a hand and a cuff. Where it lies before his coat, it throws a shadow on it, two dots wide, to both sides and down
export function sleeves(to, size, y, [S, E, W], left, {across = false, behind = false} = {}) {
  const d = left ? -1 : 1, own = ([p, q]) => [AT[0] + d * (p - S[0]), AT[1] + q - S[1]], e = own(E), w = own(W), l = hypot(e[0] - AT[0], e[1] - AT[1]), u = [(e[0] - AT[0]) / l, (e[1] - AT[1]) / l], hangs = w[1] - e[1] > 13 && !(behind && Math.abs(e[0] - AT[0]) > 12)
  sleeve({lay(s, X, Y, flip) {
    const {w: wide, h: high, data} = s, x0 = round(X * size) + to.ox + (flip ? s.ox - wide : -s.ox), y0 = round((Y + y) * size) + to.oy - s.oy, on = (a, b) => a >= 0 && b >= 0 && a < wide && b < high && data[(b * wide + (flip ? wide - 1 - a : a)) * 4 + 3]
    for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) { if (data[(j * wide + i) * 4] !== M.rim) continue; const p = (i - s.ox + .5) / s.z - AT[0], q = (j - s.oy + .5) / s.z - AT[1]; if (p * u[1] - q * u[0] < 0 && p * u[0] + q * u[1] < l * (hangs ? .45 : behind && j % 6 ? .2 : .6)) s.put(i, j, M.coat, 0, 0, -3) }
    if (behind && !hangs) { const add = []; for (let j = 1; j < high - 1; j++) for (let i = 1; i < wide - 1; i++) { const has = (a, b) => { const n = ((j + b) * wide + i + a) * 4; return data[n + 3] && data[n] === M.coat ? 1 : 0 }; if (data[(j * wide + i) * 4 + 3]) continue; const x = has(-1, 0) - has(1, 0), z = has(0, -1) - has(0, 1); if (!x && !z) continue; const p = (i - s.ox + .5) / s.z - AT[0], q = (j - s.oy + .5) / s.z - AT[1], o = p * u[0] + q * u[1]; if (p * u[1] - q * u[0] < 0 && o > l * .2 && o < l * 1.2 && j % 6) add.push([i, j, x, z]) } for (const [i, j, x, z] of add) s.put(i, j, M.rim, x, z, -.6) }
    if (across) { const g = [w[0] - e[0], w[1] - e[1]], m = hypot(...g), v = [u[0] + g[0] / m, u[1] + g[1] / m]; for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) { const n = (j * wide + i) * 4; if (data[n] !== M.coat || !data[n + 3]) continue; const o = ((i - s.ox + .5) / s.z - e[0]) * v[0] + ((j - s.oy + .5) / s.z - e[1]) * v[1]; if (o > 0) data[n + 3] = min(255, data[n + 3] + 18); else if (o > -9) data[n + 3] = max(1, data[n + 3] - 10) } }
    for (let b = s.oy + round((AT[1] + (behind ? 7 : 12)) * size); b < high + 2; b++) for (let a = -2; a < wide + 2; a++) { const i = ((y0 + b) * to.w + x0 + a) * 4, m = to.data[i]; if (m !== M.coat && m !== M.lining || !to.data[i + 3] || x0 + a < 0 || x0 + a >= to.w || on(a, b)) continue; const k = on(a - 1, b) || on(a + 1, b) || on(a, b - 1) ? 40 : on(a - 2, b) || on(a + 2, b) || on(a, b - 2) || on(a - 1, b - 1) || on(a + 1, b - 1) ? 24 : 0; if (k) to.data[i + 3] = max(1, to.data[i + 3] - k) }
    to.lay(s, round(X * size), round((Y + y) * size), flip) }}, S, E, W, left, 12, across)
}
// While his arm on our side is up over the flame, the other one hangs behind it: what of its sleeve lies right under the raised one is in its shadow, first a dark edge, then a tone darker, and only below that as red as ever. Its own light edge stays, so one sees where it goes on. Without it the two look like one arm with two hands. to: the sheet with nothing on it yet but that sleeve
export function shaded(to, size, y, [, E, W]) {
  const l = hypot(W[0] - E[0], W[1] - E[1]) || 1, u = [(W[0] - E[0]) / l, (W[1] - E[1]) / l], n = u[0] < 0 ? [u[1], -u[0]] : [-u[1], u[0]], half = 8.2          // n: down from that forearm. half: how thick it is on that side
  for (let j = 0; j < to.h; j++) for (let i = 0; i < to.w; i++) { const at = (j * to.w + i) * 4, m = to.data[at]; if (!to.data[at + 3] || m !== M.coat && m !== M.rim) continue; const p = (i - to.ox + .5) / size - E[0], q = (j - to.oy + .5) / size - y - E[1], far = p * n[0] + q * n[1], d = (far - half) * size, k = far < -half ? 0 : d < 2 ? 80 : d < 8 ? 18 : 0; if (!k || p * u[0] + q * u[1] < -4) continue; if (m === M.rim) { if (d < 2) to.data[at] = M.coat; else continue } to.data[at + 3] = max(1, to.data[at + 3] - k) }
}
