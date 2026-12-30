// What's left on his shoulders, and what it was hanging on by.
// Studied from the necks of lambs at a butcher's, from a hide that is pulled off a rabbit, and from Gericault's heads: the hide draws back and leaves a pale wet edge, the flesh lies in three or four big parts with dark gaps, and in the middle stands the bone, the only pale thing in it.
// His coat is as red as it is. So the flesh has the red of his own eyes, which is the same in every light, and only one or two dots of it shine.
import {MAT as M, Sheet} from "../paint.js"
import {between} from "./06-a.js"
const lerp = (a, b, k) => a + (b - a) * k, clamp = v => Math.max(0, Math.min(1, v)), WET = 1, RAW = 0, DEEP = -2
const turned = (deg, X = 0, Y = 0) => { const a = deg * Math.PI / 180, c = Math.cos(a), z = Math.sin(a); return ([x, y]) => [X + x * c - y * z, Y + x * z + y * c] }
// 0,0: the middle of the cut. tilt: how it leans, w: half as wide as it is, sunk: how far it has gone down into his coat, in dots, old: 0 it's wet, 1 it isn't any more
// No two of them have broken off alike: the middle one is the widest, and its bone is long; the left one has only a jagged ring; the right one is bent outwards, and its bone points away from him
export const SHAPES = {0: {tilt: -5, w: 12, seed: 0, bone: "long"}, [-1]: {tilt: -20, w: 10, seed: 2, bone: "ring"}, 1: {tilt: -62, w: 9.4, seed: 4, bone: "side"}}
export function stump({tilt = 0, bone = "long", w = 11, sunk = 0, old = 0, seed = 0, over = false, held = false} = {}) {          // held: something still pulls at it, and one doesn't see the bone yet
           // over: it hangs out over the collar, as his mane does; else it goes down between the two sides of it
  const s = new Sheet(64, 64, 32, 30), g = turned(tilt), P = L => L.map(([x, y]) => g([x, y])), h = w * .6, ring = (v, u, j = 0, n = 22) => Array.from({length: n}, (_, i) => { const a = i / n * 2 * Math.PI; return g([Math.cos(a) * w * v * (1 + j * Math.sin(i * 2.6 + seed)), Math.sin(a) * h * u * (1 + j * Math.sin(i * 1.9 + seed))]) }), flat = (L, m, lift) => s.poly(P(L.map(([x, y]) => [x * w, y * h])), m, {flat: true, lift})
  s.group(() => {
    s.poly(P(over ? [[-w, -1], [w, -1], [w + 2.4, 8], [w * .7, 7], [w * .56, 14], [w * .2, 9.6], [-w * .12, 16], [-w * .36, 10], [-w * .66, 13], [-w * .8, 7], [-w - 2.6, 9]] : [[-w, 0], [w, 0], [w * .92, 7], [w * .74, 15], [w * .5, 21], [-w * .5, 21], [-w * .74, 15], [-w * .92, 7]]), M.pelt, {puff: 6, lift: .4})
    // the hide, in rags that have drawn back and stand off, with the fur outside
    for (const [a, l, b] of [[2.95, 6, 3], [2.45, 5, 5.4], [1.3, 4, 6.4], [.75, 4, 5], [.2, 6.4, 3.4], [-.35, 4, -2.6], [3.5, 4.6, -2.4]]) { const [x, y] = [Math.cos(a) * w, Math.sin(a) * h], q = .5 + .5 * Math.sin(a * 5 + seed); s.poly(P([[x - 2.8, y - 1], [x + 2.8, y - 1], [x + Math.cos(a) * l * (.6 + .5 * q), y + b * (.7 + .5 * q)]]), M.pelt, {flat: true, lift: 1.6}) }
  }, M.rim, -1)
  s.poly(ring(1, 1, .05), M.lash, {flat: true}); s.poly(ring(.88, .84, .05), M.eye, {flat: true, lift: DEEP})
  // four parts of flesh, none like the other, and the dark between them; behind the bone it lies in the shade of it
  flat([[-.8, .1], [-.66, -.42], [-.34, -.62], [-.3, -.1], [-.44, .3]], M.eye, RAW); flat([[-.6, .44], [-.24, .3], [.02, .44], [-.02, .8], [-.36, .72]], M.eye, RAW); flat([[.14, .46], [.46, .24], [.68, .36], [.42, .7], [.14, .8]], M.eye, RAW); flat([[.42, -.5], [.68, -.38], [.82, .1], [.52, .06], [.38, -.12]], M.eye, RAW)
  // the bone: a stub that has broken off aslant, and one looks into the marrow
  if (!held && bone === "ring") {          // broken off short, a few points of it look out at the back, and a rag of the hide has fallen over the half of it
    s.poly(P([[-2, 1], [-1.4, -3], [5.6, -4], [6, 1], [3, 3.4], [0, 3]]), M.eye, {flat: true, lift: DEEP}); s.poly(P([[-.8, 1], [-1.6, -5], [.4, -1.8], [1.6, -8], [2.8, -2.4], [4.8, -6], [5, 1], [2.4, 2.4]]), M.bone, {flat: true, lift: 1.4}); s.poly(P([[2.4, 2.4], [2.8, -2.4], [4.8, -6], [5, 1]]), M.bone, {flat: true, lift: -1.6})
    s.poly(P([[-w - 2.6, -1], [-w * .7, -h - 2.4], [-1.6, -h - 1.6], [-2.4, -1], [-3, 5.4], [-5, 2], [-6.4, 7], [-8.4, 2.4], [-w - .6, 4.4]]), M.lash, {flat: true}); s.poly(P([[-w - 2, -1.6], [-w * .7, -h - 1.4], [-2.6, -h - .6], [-3.4, -1.4], [-3.6, 2.8], [-5.2, .6], [-6.4, 4.6], [-8, 1], [-w - .2, 2.6]]), M.pelt, {puff: 3, lift: 1.2})
  } else if (!held) {
    const L = bone === "side" ? [[-3, 1.6], [-3.2, -4], [-2, -9], [-.4, -7.6], [1, -11], [2.4, -7], [3, -3], [2.8, 1.6], [0, 2.6]] : [[-4, 1.6], [-4.2, -4], [-1.4, -7], [2.2, -11.6], [3.8, -12.6], [4.4, -6], [4, 1.6], [1, 3], [-1.4, 3]]
    s.poly(P([[-5, 2], [-5, -2.4], [5, -4], [5, 2], [2, 4], [-2, 4]]), M.eye, {flat: true, lift: DEEP}); s.poly(P(L), M.bone, {flat: true, lift: 1.4}); s.poly(P(bone === "side" ? [[.8, 2], [1, -6], [2.4, -7], [3, -3], [2.8, 1.6]] : [[1.8, 2.6], [2, -3], [4.4, -6], [4, 1.6]]), M.bone, {flat: true, lift: -1.6}); s.line(P(bone === "side" ? [[-1.6, -7], [.4, -8.4]] : [[-2.2, -4.2], [.8, -6.8], [2.4, -9]]), 1.8, M.eye, {lift: DEEP})
  }
  if (old < 1) for (const [x, y, n] of [[-.56, -.3, 2], [-.3, .62, 3], [.58, .3, 2]]) { const [X, Y] = g([x * w, y * h]); s.dot(Math.round(X), Math.round(Y), M.eye, WET, n, 1) }
  const d = s.data, low = 19 - sunk; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, v = y - s.oy - low; if (!d[i + 3]) continue; if (v > 0) { d[i + 3] = 0; continue } if (over && !sunk) continue; const u = v + 8; if (u > 0) { if (d[i] === M.rim) d[i + 3] = 0; else if (d[i] === M.pelt) d[i + 3] = Math.max(1, d[i + 3] - 9 * u); else if (u > 4) { d[i] = M.dark; d[i + 3] = 100 - 6 * u } else if (u > 1 && d[i] !== M.eye) { d[i] = M.eye; d[i + 3] = 128 + 16 * DEEP } } }          // it goes down into the dark
  return s
}
// All three, while he goes down inside his coat: they go under behind its edges. g: how far that stands open
export const sinking = (sunk, old, g) => { const s = new Sheet(110, 110, 55, 128), k = Math.min(1, sunk / 10); for (const d of [-1, 1]) { const t = stump({...SHAPES[d], sunk, old, over: true}); s.lay(d < 0 ? t : flipped(t), d * (20 - 3 * k), (d < 0 ? -98 : -100) + 1.4 * sunk) } s.lay(stump({...SHAPES[0], sunk, old}), 0, -98 + sunk); return between(s, g, Math.round(24 * Math.max(0, 1 - sunk / 6))) }
const flipped = s => { const t = new Sheet(s.w, s.h, s.w - 1 - s.ox, s.oy); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, j = (y * s.w + s.w - 1 - x) * 4; t.data.set(s.data.subarray(i, i + 4), j); if (s.data[i + 3]) t.data[j + 1] = 256 - Math.max(1, s.data[i + 1]) } return t }
// What still holds: flat bands, thin in the middle and wide like a fan where they hold on, pale at the edge because they're stretched. from: along the cut, to: along the neck of the head, both from one side to the other. gone: how many have snapped: a short end springs back, the long one hangs from the head and swings
export function strands({from: [a, b], to: [c, d], gone = 0, sag = 0}) {
  const s = new Sheet(190, 190, 95, 175), mid = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)], fans = (p, q, w, l) => { const n = [-(q[1] - p[1]), q[0] - p[0]], L = Math.hypot(...n) || 1, e = mid(p, q, .36); s.poly([[p[0] + n[0] / L * w, p[1] + n[1] / L * w], [e[0] + n[0] / L * .8, e[1] + n[1] / L * .8], [e[0] - n[0] / L * .8, e[1] - n[1] / L * .8], [p[0] - n[0] / L * w, p[1] - n[1] / L * w]], M.eye, {flat: true, lift: l}) }
  for (const [i, [k, K, o]] of [[.6, .58, -.6], [.26, .24, 1.6], [.94, .96, -2], [.02, .02, 2.6]].entries()) {
    const p = mid(a, b, k), q = mid(c, d, K), bow = v => { const m = mid(p, q, v); return [m[0], m[1] + (sag + o) * 4 * v * (1 - v)] }
    if (i >= 4 - gone) {          // the outer ones go first. A short end springs back, the long one hangs from the head
      const e = bow(.2), n = 9 + 3 * (i % 2), f = bow(.78); s.line([p, e, [e[0] - 2, e[1] - 3]], [2.4, 1.6, 1], M.eye, {lift: RAW}); s.line([q, f, [f[0] + 1, f[1] + n * .5], [f[0], f[1] + n]], [3, 2, 1.6, 1.4], M.eye, {lift: RAW}); s.dot(Math.round(f[0]), Math.round(f[1] + n), M.eye, WET, 1, 2); continue }
    const V = [0, .25, .5, .75, 1].map(bow); fans(p, V[2], 2, RAW); fans(q, V[2], 2.6, RAW); s.line(V, 1.8, M.eye, {lift: RAW}); s.line(V.slice(1, 4).map(([x, y]) => [x, y - 1]), 1, M.lash)
  }
  return s
}
// Out of each it wells up and runs over the edge of the collar: one thick run that takes its time, and beside it a thin one that has already stopped. where: -1 and 1, measured on the left one. k: how far it has come, 0 to 1, old: 0 to 1 how dry it is
const PATHS = {
  [-1]: [[1, 4.2, [[-26, -96], [-28.6, -90], [-27.6, -84], [-30, -78], [-29, -72], [-30.6, -66], [-29.6, -60], [-31, -55]]], [.5, 2, [[-33, -93], [-35, -88], [-34.2, -83], [-35.4, -79]]]],
  1: [[.8, 3.8, [[-24, -96], [-25.6, -90], [-28, -85], [-27, -79], [-29, -73], [-28, -68]]]]}
export function runs({where = 0, k = 1, old = 0} = {}) {
  const s = new Sheet(110, 110, 55, 118), l = -2.4 * old
  for (const [to, w, path] of PATHS[where]) {
    const g = clamp(k / to), L = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1])); let left = g * L.reduce((a, b) => a + b, 0); const l_ = [path[0]]; for (let i = 0; i < L.length && left > 0; i++) { const v = Math.min(1, left / L[i]); l_.push([lerp(path[i][0], path[i + 1][0], v), lerp(path[i][1], path[i + 1][1], v)]); left -= L[i] } if (l_.length < 2) continue
    const W = l_.map((_, i) => (i === l_.length - 1 ? w * .9 : w * [1.3, .8, 1, .7][i % 4])); s.line(l_, W.map(v => v + 1.6), M.eye, {lift: DEEP}); if (old < 1) s.line(l_, W, M.eye, {lift: old > .5 ? DEEP : RAW}); if (old) continue
    const [x, y] = l_.at(-1); s.dot(Math.round(x - w * .4), Math.round(y), M.eye, WET, Math.max(1, Math.round(w * .5)), 1); if (w > 3) for (let i = 1; i < l_.length - 1; i += 3) s.dot(Math.round(l_[i][0] - 1), Math.round(l_[i][1]), M.eye, WET, 1, 3)
  }
  return s
}
// What it comes up through: the lining of his coat has grown on to it like a skin. It hangs between its neck and the edges of the collar in bands with thin torn webs between them, and from the hook of its neck it drips. N: its neck, from below. k: 1 it still holds, less: it has let go, and what's left hangs down from the neck and gets shorter
export function caul(s, N, k = 1) {
  const [a, b, c, d] = N, mid = (p, q, v) => [lerp(p[0], q[0], v), lerp(p[1], q[1], v)], dots = s.data
  // where the edge of the neck is at a height: nothing begins in the air
  const edge = (y, e) => { const Y = Math.round(y) + s.oy; let x = Math.round(lerp(a[0], b[0], clamp((y - a[1]) / (b[1] - a[1])))) + s.ox; if (Y < 0 || Y >= s.h) return x - s.ox; while (x > 1 && x < s.w - 2 && dots[(Y * s.w + x + e) * 4 + 3]) x += e; return x - s.ox - e }
  if (k > .9) for (const [e, L] of [[-1, [[-150, -26, -121, 6], [-138, -25, -113, 5], [-128, -22, -104, 3]]], [1, [[-146, 26, -120, 7], [-134, 25, -110, 4], [-126, 21, -102, 2]]]]) {
    const C = L.map(([y, X, Y, sag]) => { const p = [edge(y, e), y], q = [X, Y]; return [0, .25, .5, .75, 1].map(v => { const m = mid(p, q, v); return [m[0] - e * sag * v * (1 - v), m[1] + sag * 4 * v * (1 - v)] }) })
    // the webs: every other dot, and in the middle each is torn in, like cloth that rots
    for (let i = 0; i < 2; i++) for (let v = 0; v <= 1; v += .04) for (let u = 0; u <= 1; u += .06) { if (Math.abs(u - .5) < .5 * Math.sin(Math.PI * v) * (i ? .5 : .8)) continue; const t = v * 4, n = Math.min(3, Math.floor(t)), p = mid(C[i][n], C[i][n + 1], t - n), q = mid(C[i + 1][n], C[i + 1][n + 1], t - n), [x, y] = mid(p, q, u).map(Math.round); if ((x + y) % 2 === 0 && !dots[((y + s.oy) * s.w + x + s.ox) * 4 + 3]) s.dot(x, y, M.eye, DEEP, 1, 1) }
    for (const [i, l] of C.entries()) { s.line(l, [4.4, 2.2, 1.4, 2, 4], M.eye, {lift: i === 1 ? RAW : DEEP}); s.line(l.slice(1, 4).map(([x, y]) => [x, y - 1]), 1, i === 1 ? M.lash : M.eye, {lift: RAW}) }
  }
  else for (const [e, L] of [[-1, [[-146, 15], [-136, 19], [-127, 9]]], [1, [[-142, 17], [-132, 21], [-125, 11]]]]) for (const [i, [y, l]] of L.entries()) { const n = l * k, x = edge(y, e); if (n > 3) { s.line([[x - e, y], [x + e, y + n * .5], [x - e * .4, y + n]], [4 * k + 1, 2.2, 1.2], M.eye, {lift: i === 1 ? RAW : DEEP}); s.dot(Math.round(x - e * .4), Math.round(y + n), M.eye, WET, 1, 1) } }
  // and strings of it hang from under its neck, each with a drop at its end
  for (const [p, l, w] of [[mid(b, c, .85), 13, 2], [mid(c, d, .35), 22, 1.6], [mid(c, d, .8), 9, 1.4], [mid(a, b, .8), 10, 2.4]]) { const n = l * (k > .9 ? 1 : k); if (n < 3) continue; const x = Math.round(p[0]) - 2, y = Math.round(p[1]) + 1; s.line([[x, y], [x + .6, y + n * .5], [x, y + n]], [w + .8, w * .7, 1], M.eye, {lift: RAW}); s.dot(x, Math.round(y + n), M.eye, WET, 1, 2) }
  return s
}
// The very end of a beak in the dark: two dots of light, and nobody knows yet of what
export const point = () => { const s = new Sheet(8, 8, 4, 4); for (const [y, l, w] of [[-1, 4, 1], [0, 3, 2], [1, .8, 2], [2, -.6, 2], [3, -1.8, 2]]) s.dot(0, y, M.claw, l, w, 1); return s }
