// He on his feet, put together from the approved drawings. The scene knows him only in his chair, so whoever needs him elsewhere in one of the rare ones lays him there with this.
// 0,0 is the ground between his feet. s: breath, bend (1 the knees still bent, 0 upright), hunch, tails, hem, armL, armR {elbow, wrist, what}, left, right, mid as in the scene. A head that is null isn't there.
import {MAT as M, Sheet, smooth} from "../paint.js"
import {side, middle, arm} from "../naberius.js"
import {yoke} from "../body.js"
import {figure, sleeved} from "../stand.js"
import {walker} from "../walker.js"
const q = (v, n) => Math.round(v * n) / n, key = o => Object.entries(o).map(([k, v]) => k + (Array.isArray(v) ? v.map(n => q(n, 2)).join("_") : typeof v === "number" ? q(v, 100) : typeof v === "object" ? JSON.stringify(v) : v)).join(",")
// Where the elbow is when the wrist is at w: both halves of an arm are as long as they are. way: 1 it hangs, -1 it stands up
export const elbow = ([x, y], way) => { const dx = x - 41, dy = y + 75.6, d = Math.max(1, Math.hypot(dx, dy)), h = Math.sqrt(Math.max(9, 33 * 33 - d * d / 4)), n = [-dy / d, dx / d], up = way * n[1] + .6 * n[0] > 0 ? 1 : -1; return [41 + dx / 2 + up * h * n[0], -75.6 + dy / 2 + up * h * n[1]] }
export const HANG = {elbow: [49, -52], wrist: [48, -37], what: "hang"}
export const upright = (bend = 0, o = {}) => ({breath: 1, bend, hunch: bend, armL: {...HANG}, armR: {...HANG}, left: {tip: -6, lid: 1, x: 3, y: -2}, right: {tip: 4, lid: 0, x: 3, y: -2}, mid: {down: 0, read: 0, lid: .4, look: 0, tip: 0}, ...o})
// The collar with nobody in it: it stands by itself, and inside it's black. l, r: that head is still there, on its own side
export function collar({breath: b = 0, l = 0, r = 0} = {}) {
  const s = new Sheet(100, 60, 50, 120), up = p => p.map(([x, y]) => [x, y - b])
  s.group(() => {
    s.poly(up([[-13, -88], [-15, -99], [0, -103], [15, -99], [13, -88], [0, -78]]), M.dark, {flat: true, lift: -3})          // where he was
    for (const d of [-1, 1]) { const p = q => up(q.map(([x, y]) => [d * x, y])); s.poly(p([[13, -101], [20, -107], [24, -100], [33, -92], [41, -84], [40, -74], [28, -70], [14, -62], [6, -70], [11, -84]]), M.coat, {puff: 6}); s.line(p([[13, -101], [11, -86], [6, -71]]), 1.6, M.gold, {lift: .6}); s.line(p([[20, -106], [23, -98], [30, -91]]), 1, M.coat, {lift: 2}) }
    s.line(up([[-12, -100], [-6, -97], [0, -96], [6, -97], [12, -100]]), 1.4, M.lining, {lift: .4})
  }); void l; void r; return s
}
// A sleeve whose arm goes up, or is folded: two parts, and at the elbow the cloth is pushed together
export function raised({elbow: e, wrist: w, b = 0}) {
  const s = new Sheet(150, 160, 20, 150), S = [38, -73 - b], u = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], n = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, d = [(w[0] - e[0]) / n, (w[1] - e[1]) / n], cut = [w[0] - d[0] * 4, w[1] - d[1] * 4], m = Math.hypot(e[0] - S[0], e[1] - S[1]) || 1, f = [(e[0] - S[0]) / m, (e[1] - S[1]) / m]
  const fold = (p, q, k, wide, lift) => { const c = u(p, q, k), t = p === S ? f : d; s.line([[c[0] - t[1] * wide, c[1] + t[0] * wide], [c[0] + t[0] * 2, c[1] + t[1] * 2], [c[0] + t[1] * wide * .3, c[1] - t[0] * wide * .3]], [1.6, 2, 1], M.coat, {lift}) }
  s.group(() => { s.line([S, u(S, e, .4), e], [22, 21, 17], M.coat); for (const [k, l] of [[.34, -1.8], [.4, 1.4], [.62, -1.8], [.68, 1.4]]) fold(S, e, k, 8, l) }); s.group(() => { s.line([e, u(e, cut, .5), cut], [17, 15.4, 13], M.coat, {lift: .5}); for (const [k, l] of [[.14, -1.6], [.22, 1.8], [.4, -1.4], [.47, 1.6]]) fold(e, cut, k, 6, l + .5) }); return s
}
// The coat when nobody's left in it. k: 0 it has just lost what held it up, 1 it lies there
export function heap(k = 1) {
  const s = new Sheet(180, 120, 90, 100), t = (a, b) => a + (b - a) * k, H = t(-82, -23), W = t(34, 60), shape = smooth([[-W - 4, 1], [-W, -8], [-W * .8, H * .42], [-W * .44, H * .8], [-13, H], [0, H * .84], [12, H * 1.02], [W * .4, H * .76], [W * .74, H * .46], [W, -9], [W + 5, 0], [W * .5, 5], [0, 7], [-W * .5, 6]], 4)
  s.group(() => {
    s.poly(shape, M.coat, {puff: 9, bump: (x, y) => 2.2 * Math.sin(x * .34 + y * .16) + 1.4 * Math.sin(x * .13 - y * .3)}); s.poly(smooth([[-12, H + 1], [0, H * .82], [11, H + 1], [8, H * .55], [0, H * .42], [-8, H * .55]], 3), M.lining, {flat: true, lift: -2.4})
    s.line(smooth([[-12, H + 2], [-9, H * .56], [-22, H * .2], [-16, 4]], 6, false), 1.6, M.gold, {lift: .8}); s.line(smooth([[11, H + 2], [9, H * .56], [26, H * .26], [34, 4]], 6, false), 1.6, M.gold, {lift: .8})
    for (const [d, x] of [[-1, t(38, 66)], [1, t(37, 62)]]) { s.line(smooth([[d * W * .5, H * .7], [d * (x - 6), t(H * .4, -12)], [d * x, t(-18, -2)], [d * (x + t(0, 9)), t(-4, 3)]], 4, false), Array.from({length: 13}, (_, i) => 15 - i * .3), M.coat, {lift: 1}); s.line([[d * (x + t(-6, 6)), t(-5, -3)], [d * (x + t(6, 13)), t(-4, 7)]], 3, M.gold, {lift: 1.4}) }
  }); return s
}
// All of him, piece by piece: [key, make, x, y, flip], from the back to the front
export function pieces(s) {
  const U = -24 + Math.round(12 * (s.bend || 0)), br = Math.round(s.breath ?? 1), out = [], add = (k, o, make, x, y, flip) => out.push([k + key(o), () => make(o), x, y, flip]), v = p => p.map(n => q(n, 1))
  add("ownfigure", {breath: br, hem: Math.round(s.hem || 0), drop: 0, bend: q(s.bend || 0, 8), sway: 0, tails: q(s.tails || 0, 8), ...(s.legs && {legs: s.legs})}, figure, 0, 0)
  const sleeves = [[s.armL, -1], [s.armR, 1]].filter(a => a[0]); for (const [a, d] of sleeves) { const o = {elbow: v(a.elbow), wrist: v(a.wrist), b: br}; a.up ? add("ownraised", o, raised, 0, U, d < 0) : add("ownsleeve", {kind: a.wrist[1] - a.elbow[1] > 8 ? "leans" : "reach", ...o}, sleeved, 0, U, d < 0) }
  if (s.collar) add("owncollar", {breath: br, ...s.collar}, collar, 0, U); else add("ownyoke", {breath: br, bare: true, hunch: q(s.hunch || 0, 4)}, yoke, 0, U)
  const arms = back => { for (const [a, d] of sleeves) if (!!a.back === back && a.what !== "none") { const o = {elbow: v(a.elbow), wrist: v(a.wrist), what: a.what, half: q(a.half || 0, 50), loose: a.loose || 0, way: [a.wrist[0] - a.elbow[0], a.wrist[1] - a.elbow[1]]}; add("ownarm", o, arm, 0, U, d < 0); if (/^(take|grip|under|grasp|keep)$/.test(a.what)) add("ownfront", o, o => arm(o).front, 0, U, d < 0) } }; arms(true)
  for (const [h, d] of [[s.left, -1], [s.right, 1]]) if (h) add("ownside", {jaw: q(h.jaw || 0, 5), tip: q((h.tip || 0) / 2, 1) * 2, lid: q(h.lid || 0, 2), look: h.look || 0, ear: q(h.ear || 0, 3), low: d > 0 ? .24 : 0}, side, d * (17 + (h.x || 0)), U - 92 - br + (h.y || 0), d > 0)
  if (s.mid) { const h = s.mid; add("ownmid", {jaw: q(h.jaw || 0, 5), tip: q((h.tip || 0) / 2, 1) * 2, lid: q(h.lid || 0, 2), look: q(h.look || 0, 2), down: q(h.down || 0, 3), read: h.read ? 1 : 0}, middle, h.x || 0, U - 84 - br + (h.y || 0)) }
  arms(false); return out
}
// What was hung into the stage comes off again: if it was the stage's own before, nothing of ours stays
export const off = (stage, k, was) => { if (Object.getPrototypeOf(stage)[k] === was) delete stage[k]; else stage[k] = was }
export const lay = (stage, s, X, Y) => { for (const [k, make, x, y, flip] of pieces(s)) stage.sprite(stage.part(k, make), X + x, Y + y, {flip}) }
// On his way, seen from the side. t: where in the step, flip: to the right
export const goes = (stage, {t, flip, ...o}, X, Y) => { const p = {t: Math.round(t * 22) / 22, breath: 1, size: 1, ...o}; stage.sprite(stage.part("owngoer" + key(p), () => walker(p)), X, Y, {flip}) }
