// His arm when it only carries: the elbow stands on the arm of the chair and the hand holds the book from below. Upper arm to forearm four to three, as when he's on his feet.
// The sleeve is a drawing of its own here, with its weight at the shoulder, one dent above the elbow, and a forearm that gets slimmer and rises towards the hand. Measured as in body.js: the arm on the right of the picture, x outwards, 0,0 on the floor between his feet
import {MAT as M, Sheet} from "./paint.js"
export const RESTING = {on: true}                           // off: everything is drawn as it was before
const {hypot, acos, atan2, cos, sin, max, min, PI} = Math, S = [41, -75.6], UPPER = 36, FORE = 27
const unit = (x, y) => { const l = hypot(x, y) || 1; return [x / l, y / l] }, go = (p, d, k, e = [0, 0], j = 0) => [p[0] + d[0] * k + e[0] * j, p[1] + d[1] * k + e[1] * j]
// Where everything is, for one elbow and one wrist
function shape([ex, ey], [wx, wy], b = 0) {
  const s = [S[0], S[1] - b], E = [ex, ey], W = [wx, wy], u = unit(E[0] - s[0], E[1] - s[1]), n = [u[1], -u[0]], f = unit(W[0] - E[0], W[1] - E[1]), m = [f[1], -f[0]]          // n: outwards from the upper arm. m: downwards from the forearm
  return {s, E, W, u, n, f, m}
}
export function sleeve({elbow, wrist, b = 0, gives = b, wood = false}) {          // gives: how far his breath lifts the shoulder, and with it the dent above the elbow opens and closes
  const t = new Sheet(84, 84, -14, 102), {s: A, E, W, u, n, f, m} = shape(elbow, wrist, b), long = hypot(W[0] - E[0], W[1] - E[1]), high = hypot(E[0] - A[0], E[1] - A[1]), shut = max(0, min(1, (-u[0] * f[0] - u[1] * f[1] - .25) / .4)), z = 1 - .2 * shut          // shut: the arm is bent far more than a right angle. Then the elbow is a point under tight cloth
  const cap = [[25, -87.4 - b], [31, -88 - b], [38, -87.2 - b], [44.6, -85 - b], [50, -81 - b]]
  const outer = [go(A, n, 12.2 - shut, u, high * .16), go(A, n, 12.8 - 1.4 * shut, u, high * .32), go(A, n, 11.8 - 1.2 * shut, u, high * .48), go(E, n, 8.4, u, -12), go(E, n, 6.3 + 1.2 * shut + .8 * max(-1, min(1, gives - 1)), u, -9), go(E, n, 7.4, u, -5.6), go(E, n, 7.9 * z, u, -1.5)]
  const round = [[.35, 8], [.6, 8.4], [.85, 8.9]].map(([k, r]) => go(E, unit(n[0] * (1 - k) + m[0] * k, n[1] * (1 - k) + m[1] * k), r * z))
  const below = [go(E, m, 9.3 * z, f, 1.5), go(E, m, 9.2 * z, f, long * .2), go(E, m, 8 * z, f, long * .42), go(E, m, 6.5, f, long * .62), go(W, m, 5.2, f, -4), go(W, m, 5)], above = [go(W, m, -6), go(W, m, -6.4, f, -7)]
  const crook = go(go(E, n, -8.4), u, -9), inner = [go(crook, f, 4, u, .6), go(crook, f, 1.2, u, -1), go(crook, u, -4.4), go(A, n, -8.6, u, 11)]
  if (wood) t.poly([go(E, n, 10.4, u, 0), go(E, n, 9, u, 6), go(E, m, 11.4, n, 3), go(E, m, 11.4, f, 7), go(E, m, 6, f, 7), go(E, n, 6)], M.wood, {flat: true, lift: -4})
  t.poly([go(crook, u, -11), go(crook, f, 13), go(W, m, -4), go(E, n, -4)], M.coat, {flat: true, lift: -5})          // the hollow of the arm is dark
  t.group(() => {
    t.poly([...cap, ...outer, ...round, ...below, ...above, ...inner, [30, -65 - b], [25, -74 - b]], M.coat, {puff: 8})
    const fold = (a, c, w, bow = 0) => { const l = hypot(c[0] - a[0], c[1] - a[1]), v = unit(c[0] - a[0], c[1] - a[1]), o = v[0] < 0 ? [-v[1], v[0]] : [v[1], -v[0]], at = (k, j) => go(a, v, l * k, o, j + bow * 4 * k * (1 - k)); t.poly([at(.22, 1.1 * w), at(.6, 1.9 * w), at(1, .5), at(.6, .2)], M.coat, {flat: true, lift: .7}); t.poly([at(0, -w), at(0, .9 * w), at(.5, .7 * w), at(1, .3), at(1, -.3), at(.5, -.6 * w)], M.coat, {flat: true, lift: -2}) }          // a dark wedge, and above it the edge of the cloth that catches the light
    fold([31, -68 - b], go(A, n, 5, u, -1), 1, .6); fold([32, -66 - b], go(A, n, 5.6, u, 7), 1, .3)          // it pulls at the armpit
    fold(go(crook, u, -2), go(crook, n, 8, u, -12), 1.1, -.6); fold(crook, go(crook, n, 12.4, u, 3.4), 1.5, .8); fold(go(crook, f, 1, u, 1), go(crook, n, 5.6, u, 11.6), 1.2, .8)          // pushed together in the crook, and from there it fans out round the elbow
    if (!shut) fold(go(E, n, 8, u, -9.6), go(E, n, 3.4, u, -10.6), .9)          // the dent
    t.line([[30, -88 - b], [32.6, -81 - b], [31.6, -73 - b], [30, -65 - b]], 1, M.coat, {lift: -2})
  })
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) { const i = (y * t.w + x) * 4; if (t.data[i] !== M.rim || !t.data[i + 3]) continue; const X = (x - t.ox + .5) / t.z, Y = (y - t.oy + .5) / t.z; if (X < 33 && Y < -66 - b) t.data.fill(0, i, i + 4); else if (Y > -68 - b && Y < E[1] && X < crook[0] + 1 && X > crook[0] - 13) t.put(x, y, M.coat, 0, 0, -5) }          // no edge where it grows out of the coat, and a dark one inside
  return t
}
// From the elbow on, once more, for what lies over his lap
export function onward(o) {
  const t = sleeve({...o, wood: false}), {E, u, n} = shape(o.elbow, o.wrist, o.b || 0), c = go(E, n, -8.4, u, -19), d = go(E, n, 9, u, -4)
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) { const X = (x - t.ox + .5) / t.z, Y = (y - t.oy + .5) / t.z; if ((d[0] - c[0]) * (Y - c[1]) - (d[1] - c[1]) * (X - c[0]) < 0) t.data.fill(0, (y * t.w + x) * 4, (y * t.w + x) * 4 + 4) }
  return t
}
// The elbow for a wrist: where it has to be with those two lengths, the outer one of the two places
const bent = W => { const x = W[0] - S[0], y = W[1] - S[1], d = max(UPPER - FORE + 4, min(UPPER + FORE - .5, hypot(x, y))), w = atan2(y, x), a = acos((UPPER ** 2 + d * d - FORE ** 2) / (2 * UPPER * d)); return [S[0] + UPPER * cos(w - a), S[1] + UPPER * sin(w - a)] }
// leads: he's on his way to the book or away from it, drawn as always, only his elbow is already going where it will be
const leads = a => a.what === "swing" && a.wrist[0] < 47 || a.what === "cramp" && a.wrist[0] < 57, mine = a => ["under", "grasp", "rests", "slide"].includes(a.what), FAST = 4
// On the shut book the hand lies higher up and the elbow hangs at his side, just inside the wood. As the hand slides along the front of the book the elbow gives way outwards, over the arm of the chair, so that there is always a forearm between elbow and cuff
const GIVES = [[23, 41, -40], [32, 47, -42], [42, 57, -45], [48, 63, -47]]          // where the hand is, and where the elbow is then
function place(a) {
  const [x, y] = a.wrist; if (a.what === "slide") return [63, -47]; if (leads(a)) return y > -60 ? [57, -47] : [46, -43]; if (a.what !== "rests") { const [u, v] = bent(a.wrist); return [min(62, u), v] } if (x < 24 && y > -66) return [37, -38]
  const i = max(0, GIVES.findLastIndex(g => g[0] <= x)), p = GIVES[i], q = GIVES[i + 1] || p, k = max(0, min(1, (x - p[0]) / (q[0] - p[0] || 1))); return [p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]
}
// The whole dot nearest to where it's going that isn't further than FAST from where it is
const nearer = ([x, y], [u, v]) => { let best = [x, y], far = 1e9; for (let i = -FAST; i <= FAST; i++) for (let j = -FAST; j <= FAST; j++) if (i * i + j * j <= FAST * FAST) { const d = hypot(x + i - u, y + j - v); if (d < far - 1e-6) { far = d; best = [x + i, y + j] } } return best }
// Once a picture: the hand is quick, the elbow comes after it, never more than a few dots at a time. When he does something else with the hand it goes on until it has caught up, and then it's as it always was
export function follows(s) {
  const a = s.armL; if (!RESTING.on || !a || s.away || s.stands != null) { s.elbow = null; return }
  if (a.quick) { s.elbow = {at: a.elbow.map(Math.round), late: false}; return }          // a blow: the elbow goes as fast as the hand, or the forearm would be twice as long for a moment
  const own = mine(a) || leads(a), to = (own ? place(a) : a.elbow).map(Math.round), e = s.elbow; if (!e || !e.late && !own) { s.elbow = {at: to, late: own}; return }
  const at = nearer(e.at, to); s.elbow = {at, late: own || at[0] !== to[0] || at[1] !== to[1]}
}
export function rests(s) {
  const a = s.armL; if (!RESTING.on || !a || s.away || s.stands != null || !mine(a) && !s.elbow?.late) return s
  return {...s, armL: {...a, elbow: s.elbow?.at || place(a).map(Math.round), ...(mine(a) && {own: a.what === "rests" || a.what === "slide" ? [a.wrist[0] - a.elbow[0], a.wrist[1] - a.elbow[1]].map(Math.round) : [-.985, .174]})}}
}
