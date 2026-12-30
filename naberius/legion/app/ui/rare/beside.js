import {MAT as M, Sheet} from "../paint.js"
import {ALWAYS} from "../heard.js"
import {arm} from "../naberius.js"
import {elbow, sleeve} from "../sleeve.js"
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const LONG = 22
// Upper arm and forearm keep their length, whatever he does with them: where the elbow has to go, so that the hand comes to be at w. Outwards, and the higher the hand comes, the more of it a little towards us
export const bends = ([x, y], low = 0) => { const k = 1 - .1 * clamp((-9 - y) / 17), UP = 33 * k, FORE = 40 * k, X = x - 41, Y = y + 75.6 - low, d = Math.min(UP + FORE - .4, Math.hypot(X, Y)), a = (UP * UP - FORE * FORE + d * d) / (2 * d), h = Math.sqrt(Math.max(0, UP * UP - a * a)); return [41 + (X * a - Y * -h) / d, -75.6 + low + (Y * a - X * h) / d] }
// The same arm wherever it goes: from the shoulder to the elbow 32, from there to the wrist 24, four to three, in every picture. The shoulder goes along with a hand that is far out. out: the elbow is on the outer side, as when he reaches down beside the chair; else it hangs below
export const reaches = (W, b = 0, out = false) => { const x = W[0] - 41, y = W[1] + 75.6 + b, d = Math.hypot(x, y) || 1, far = Math.min(9, Math.max(0, d - 53)), S = [41 + x / d * far, -75.6 - b + y / d * far]; return {S, E: elbow(S, W, false, 32, 24, out), W} }
// Where a raised arm leaves the shoulder, the edge on top dips by a dot or two. Here it runs straight across: from hill to hill
const closes = (t, S) => {
  const d = t.data, x0 = Math.round(S[0] - 5 + t.ox), x1 = x0 + 24, tops = [], hill = []; for (let x = x0; x <= x1; x++) { let y = 0; while (y < t.h && !d[(y * t.w + x) * 4 + 3]) y++; if (y < t.h) tops.push([x, y]) }
  for (const p of tops) { while (hill.length > 1) { const [a, b] = hill.slice(-2); if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break; hill.pop() } hill.push(p) }
  for (const [x, y] of tops) { const i = hill.findIndex(p => p[0] >= x), a = hill[Math.max(0, i - 1)], b = hill[i], to = Math.round(b[0] === a[0] ? b[1] : a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); if (y - to < 1 || y - to > 4) continue; const at = v => (v * t.w + x) * 4, edge = d.slice(at(y), at(y) + 4), cloth = d.slice(at(y + 1), at(y + 1) + 4); for (let v = to; v <= y; v++) d.set(v === to ? edge : cloth, at(v)) }
  return t
}
// Bent so far that the forearm lies on the upper arm: from the crook a dark fold runs in between them, towards the elbow and out before it, and the forearm lies in front, one tone nearer to the candles
const parts = (t, S, E, W) => {
  const unit = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l] }, a = unit(S[0] - E[0], S[1] - E[1]), c = unit(W[0] - E[0], W[1] - E[1]), k = a[0] * c[0] + a[1] * c[1]; if (k < .2) return t
  const z = unit(a[0] + c[0], a[1] + c[1]), j = c[0] * z[0] + c[1] * z[1], q = unit(c[0] - j * z[0], c[1] - j * z[1]), far = Math.min(23, 8.8 / Math.sqrt((1 - k) / 2)), d = t.data
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) { const i = (y * t.w + x) * 4; if (d[i] !== M.coat || !d[i + 3]) continue; const X = x - t.ox + .5 - E[0], Y = y - t.oy + .5 - E[1], u = X * z[0] + Y * z[1], v = X * q[0] + Y * q[1], w = u > far - 5 ? 1.1 : u > far - 11 ? .8 : .5; d[i + 3] = Math.max(1, Math.min(255, d[i + 3] + (u > far - 16 && u < far + 4 && Math.abs(v) < w ? -52 : v > 0 && u > 0 ? 14 : v < 0 && v > -4 && u > far - 14 ? -10 : 0))) }
  return t
}
// down: his hand hangs, so his cuff is a level ring, and the sleeve ends in it however it comes
export const sleeved = ({S, E, W}, down = false) => { const t = parts(closes(sleeve(null, S, E, W, false), S), S, E, W); if (down) t.data.fill(0, Math.round(W[1] - 2 + t.oy) * t.w * 4); return t }
// The hand at the end of it, and the forearm once more, before the book and the arm of the chair
export function handed({S, E, W}, o, make = o => arm({...o, way: [W[0] - E[0], W[1] - E[1]]})) {
  const s = new Sheet(200, 190, 60, 160), t = sleeved({S, E, W}, o.what === "case"), d = t.data, l = Math.hypot(W[0] - E[0], W[1] - E[1]), u = [(W[0] - E[0]) / l, (W[1] - E[1]) / l]; for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if ((x - t.ox - E[0]) * u[0] + (y - t.oy - E[1]) * u[1] < -3) d.fill(0, (y * t.w + x) * 4, (y * t.w + x) * 4 + 4)
  s.lay(t, 0, 0); s.lay(make({...o, elbow: E, wrist: W}), 0, 0); return s
}
// So close to the shoulder a place of the hand no longer says where the elbow is: there the two directions are told, of the upper arm and of the forearm, in degrees, downwards from the right
export const told = (up, fore) => { const by = v => [Math.cos(v * Math.PI / 180), Math.sin(v * Math.PI / 180)], [p, q] = [by(up), by(fore)], e = [41 + 32 * p[0], -75.6 + 32 * p[1]]; return [e, [e[0] + 24 * q[0], e[1] + 24 * q[1]]] }
// How loud everything is that's always there in his cave: 1 as ever, 0 nothing. over: how long that takes, in milliseconds. me.still says whether it has to be given back
export const hums = (me, k, over) => { if (me.dry) return; const e = me.c.ear; (e?.loops || []).forEach((id, i) => Shell.tune?.(id, {volume: (ALWAYS[i]?.[1] || 0) * k, over})); if (e?.until) e.until = k < 1 ? {breath: 1e4, drop: 1e4} : {breath: 90, drop: 260}; me.still = k < 1 }
// A breath far larger than his: the same one, slowed down. rate: how much of its pace is left
export const vast = (me, name, v, pan, rate) => { const e = me.c.ear; if (!me.dry && e?.ready && !e.quiet) Shell.sound(name, {volume: v, pan, rate}) }
// The hand goes through a list of places: [elbow, wrist, what, how long, more]. What takes two pictures or longer it doesn't jump to: for one picture it's half way there
export const glides = (set, a) => function* (list) { for (const [e, w, what, n, o] of list) { if (n > 1) { const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; set(a, m(a.elbow, e), m(a.wrist, w), what, o); yield 1 } set(a, e, w, what, o); yield n > 1 ? n - 1 : n } }
