// They don't want to come off. The one in the middle fights, the one on his left has seen it and bites, and the last one has seen both.
// Studied from a hide that is pulled off a rabbit and a goat (between the hide and what is under it hangs one flat tight band, narrow in the middle and wide like a fan where it holds on), a dog that threatens, and two painters who had a head taken off
// at the moment when it isn't off yet: the hands are calm and straight, and everything else throws itself the other way.
import {MAT as M, Sheet, grain, smooth} from "../paint.js"
import {middle, side} from "../naberius.js"
import {clasp} from "./06-a.js"
const lerp = (a, b, k) => a + (b - a) * k, clamp = v => Math.max(0, Math.min(1, v)), mid = (p, q, k = .5) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)]
// Its mouth torn open: the upper lip drawn up in folds beside the nose, a long lower jaw that hangs far down, all four long teeth. wide: how far, 0 to 1
export function howls({wide = 1, tip = 0, lid = 0, look = 0, ear = 0, out = [0, 0]} = {}) {          // out: how far each of its eyes has gone out, the one on the left of its face first
  const h = middle({jaw: 0, tip, lid, look, ear}), s = new Sheet(140, 140, 70, 90); s.turn(0, 0, tip, BIG); s.lay(h, 0, 0); const j = 15 * wide, L = look * 2.4
  s.group(() => {          // the lower jaw first, and the throat between it and the snout. Its corners are the widest place, halfway down; towards the chin it gets narrow
    const wide_ = 9.4 + 1.2 * wide, c = -5 + j * .42
    s.poly([[-6.8 + L, -10], [6.8 + L, -10], [wide_ + L, c], [7.6 + L, c + j * .34], [4.4 + L, -1.4 + j], [-4.4 + L, -1.4 + j], [-7.6 + L, c + j * .34], [-wide_ + L, c]], M.throat, {flat: true, lift: -2.6})
    s.poly([[-wide_ - 1 + L, c - 2.4], [-wide_ + .8 + L, c], [-7 + L, c + j * .36], [-4 + L, -2.4 + j], [4 + L, -2.4 + j], [7 + L, c + j * .36], [wide_ - .8 + L, c], [wide_ + 1 + L, c - 2.4], [9.4 + L, c + j * .42], [6 + L, 2.4 + j], [2 + L, 5 + j], [-2 + L, 5 + j], [-6 + L, 2.4 + j], [-9.4 + L, c + j * .42]], M.snout, {puff: 2, lift: -.4})
    s.poly([[-2.8 + L, -2.6 + j], [-3.4 + L, -5.4 + j * .8], [-1.6 + L, -8 + j * .68], [1.6 + L, -8 + j * .68], [3.4 + L, -5.4 + j * .8], [2.8 + L, -2.6 + j]], M.tongue, {flat: true, lift: .6}); s.line([[L, -7 + j * .72], [L, -3 + j]], 1, M.tongue, {lift: -1.4})
  }, M.dark)
  for (const e of [-1, 1]) {
    const w = 9.4 + 1.2 * wide, c = -5 + j * .42; s.line([[e * 6.2 + L, -9], [e * 6 + L, -6.4 + 1.4 * wide], [e * 5.4 + L, -5 + 3.4 * wide]], [2.6, 1.8, .8], M.bone, {lift: -.2}); s.line([[e * 3.8 + L, -2 + j], [e * 4.4 + L, -3.6 - 1.4 * wide + j], [e * 5 + L, -4 - 3 * wide + j]], [2.2, 1.6, .8], M.bone, {lift: -2.4})
    for (const x of [1.2, 3.2]) s.dot(e * x + L, -7.6, M.bone, -.6)
    // behind the long ones a row of small ones above and below, as far back as the corner of the mouth, and always darker
    if (wide > .3) for (const [x, y, l] of [[7.8, lerp(-8, c, .45), -1.8], [w - 1.6, lerp(-8, c, .8), -2.6], [w - 2, c + j * .14, -3], [6.6, c + j * .3, -3]]) s.dot(e * x + L, y, M.bone, l)
    // the lip, drawn up beside the nose in three folds, each with a light and a dark side
    for (const q of [0, 1, 2]) { const f = [[e * (4.4 + q * 1.7) + L, -21 + q * 2.6], [e * (7 + q * 1.1) + L, -19.6 + q * 2.6], [e * (9.4 + q * .5) + L, -16.4 + q * 2.4]]; s.line(f, 1, M.nose, {lift: -1.4}); s.line(f.map(([x, y]) => [x, y - 1.2]), 1, M.snout, {lift: 2.2}) }
  }
  const z = s.data, A = tip * Math.PI / 180, ca = Math.cos(A), sa = Math.sin(A); if (out[0] || out[1]) for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (z[i] !== M.eye) continue; const k = out[(x - s.ox) * ca + (y - s.oy) * sa < 0 ? 0 : 1]; if (k >= 1) { z[i] = M.dark; z[i + 3] = 100 } else if (k) z[i + 3] = Math.max(1, z[i + 3] - Math.round(44 * k)) }
  return s
}
const BIG = 1
// What hangs out of one of them once it's off: one tassel, as wide as the neck where it comes out and running into a point, and it hangs straight down however the head is held. k: how much it has run out already, 0 to 1
export function tassel({k = 1, sway = 0, wide = 1} = {}) {
  const s = new Sheet(70, 80, 35, 14), w = 12.4 * wide, L = 20 + 24 * k, at = (u, v) => [u * w * (1 - v) ** 1.1 + sway * v * v * 6 + 3 * Math.sin(v * 7 + .6) * v * (1.2 - v), v * L - 4]
  s.group(() => {
    s.poly([[-1, 0], [-.94, .16], [-.86, .36], [-.7, .5], [-1, .62], [-.5, .6], [-.5, .8], [.1, 1], [.5, .82], [.3, .62], [.8, .5], [1.1, .44], [.8, .28], [.96, .14], [1, 0]].map(([u, v]) => at(u, v)), M.throat, {puff: 4, lift: -1})
    for (const [u, end, m, l] of [[-.66, .56, M.throat, 1.6], [-.2, .74, M.lash, -1], [.24, .9, M.throat, 2], [.66, .4, M.lash, -1.4]]) s.line([0, .2, .4, .6, .8, 1].map((v, i) => at(u + (m === M.lash ? (i % 2 ? .22 : -.12) : 0), v * end)), [3, 2.6, 2.2, 1.6, 1.2, .8], m, {lift: l})
    for (const [u, l] of [[-1.05, 9], [-.55, 6], [.1, 5], [.62, 7], [1.08, 11]]) s.poly([[u * w - 2.6, -6], [u * w + 2.6, -6], [u * w * .92 + (u > 0 ? .8 : -.8), l - 4]], M.pelt, {flat: true, lift: 1.4})          // the hide round it, with the fur outside
  }, M.rim, -1); return s
}
// His hand on one from the side: the same one that has the skull of the middle one. It comes over the crown from outside, the thumb lies on the brow beside the eye, the fingers go in behind it, before the ear, and the fur is bunched up into the hand between them. The ear stands free: so one sees whose head it is.
// The arm stands free beside the head, with its elbow out. Measured on the one that looks to the left; 0,0 is where the head is. open: how far it still is from closing
export const WRIST = [-27.6, -33], GRIP = [-6, -33.4], LIES = 90, FREE = [[[9, -11], [19, -20], [30, -25.6], [40, -26], [36, -18], [28, -9.6], [18, -2]], [[15, -11], [21, -17.6], [30, -22.6], [37, -24], [32, -17], [25, -10]]]          // FREE: that ear, laid back
// On a head that is held level the brow stands higher, and his thumb would lie on its eye
export const high = tip => 4.4 * Math.max(0, Math.min(1, 1 + tip / 10))
export function grabs({tip = 0, open = 0} = {}) {
  const s = new Sheet(120, 120, 60, 80), a = tip * Math.PI / 180, [u, v] = [GRIP[0], GRIP[1] - 4 * open - high(tip)], x = u * Math.cos(a) - v * Math.sin(a), y = u * Math.sin(a) + v * Math.cos(a)
  if (open < .3) { s.turn(0, 0, tip); s.group(() => s.poly([[-18, -15], [-15, -22], [-12, -30], [-4, -33], [2, -28], [5, -19], [3, -13], [-8, -14]].map(([x, y]) => [x, y - high(tip)]), M.pelt, {puff: 3, lift: .4}), M.dark, -2); for (const [p, q] of [[-14, -11.4], [-9.6, -8.4], [-5, -5], [-.6, -2]]) s.line([[p, -15], [(p + q) / 2 + .8, -20], [q, -27]].map(([x, y]) => [x, y - high(tip)]), 1, M.dark, {lift: -1.4}) }
  clasp({open: Math.min(1, open), only: -1, on: s.turn(-29, -12, tip + LIES, 1, x + 29, y + 12)}); return s
}
// Where the neck goes into one from the side: the back of its mane, wherever that is when its head is thrown back. X, Y: where the head is
const R = Math.round
export const joins = ([X, Y], tip = 0) => { const a = tip * Math.PI / 180, c = Math.cos(a), z = Math.sin(a), at = (x, y) => [R(-X + x * c - y * z), R(Y + x * z + y * c)]; return {a: [-6, -99], b: [-4, -79], c: at(3, 10), d: at(5, -11)} }
// What is between his collar and it, while it's being pulled: a, b: where the neck comes out of the collar, left and right; c, d: where it goes into the head, right and left. It has been wrung, so everything in it runs slantwise, and it's narrow in the middle and wide where it holds on.
// open: how far the hide has torn, from the right. gone: how many of the bands under it have let go
// Studied from skin-1 and -2: a band isn't a thread, it's flat, dark in itself, and only its edge is pale and wet; at both ends it goes out into the flesh like a fan
export function neck({a, b, c, d, open = 1, gone = 0, alone = false, rest = false, wide = 0}) {          // wide: all four bands, thick, also when alone. alone: it doesn't come out of the front of the collar. rest: only what's left of it, down in the collar
  const s = new Sheet(170, 170, 85, 160), slim = v => 1 - (.16 + .3 * open) * 4 * v * (1 - v), P = (u, v) => { const L = mid(a, d, v), R = mid(b, c, v), m = mid(L, R), w = slim(v); return [lerp(m[0], u < 0 ? L[0] : R[0], Math.abs(u) * w), lerp(m[1], u < 0 ? L[1] : R[1], Math.abs(u) * w)] }          // u: -1 to 1 across, v: 0 at the collar, 1 at the head
  const edge = (u, n = 10) => Array.from({length: n + 1}, (_, i) => P(u, i / n)), t = lerp(1.02, -.5, open), rip = v => clamp((Math.min(v, 1 - v) - .04) / .14)          // t: how far across the hide still reaches in the middle; at both ends it still goes all the way round
  if (!alone && !rest) s.poly([[a[0] - 1, a[1] - 1], [b[0] + 1, b[1] - 1], [b[0] + 3, b[1] - 18], [a[0] - 3, a[1] - 18]], M.dark, {flat: true, lift: -3})          // behind it, down in the collar, there's nothing but dark
  s.group(() => {
    s.poly([...edge(-1), ...edge(1).reverse()], M.throat, {flat: true, lift: -5})
    // the windpipe, ring upon ring
    if (open > .2 && !alone) { const w = 5.4, pipe = v => P(.02 + .1 * Math.sin(v * 5), v); s.line([0, .25, .5, .75, 1].map(pipe), [w + 1.4, w, w, w, w + 1.4], M.throat, {lift: -3}); const N = Math.max(4, Math.round(Math.hypot(d[0] - a[0], d[1] - a[1], c[0] - b[0], c[1] - b[1]) / 4.8))
      for (let i = 1; i < N; i++) { const v = (i + .22 * Math.sin(i * 2.7)) / N, p = pipe(v), q = pipe(v + .4 / N), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, t = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = [-t[1], t[0]], e = .22 * Math.sin(i * 1.9), at = (x, y) => [p[0] + n[0] * x * w + t[0] * (y + e * x * w), p[1] + n[1] * x * w + t[1] * (y + e * x * w)], ring = (P, lift) => s.line(P.map(([x, y]) => at(x, y)), 1.4, M.lash, {lift})
        if (i % 3 === 2 && open > .5) { ring([[-.56, -.6], [-.3, .9], [-.1, 1.4]], -1.2); ring([[.5, -1.6], [.42, .2]], -1.6) } else ring([[-.56, -.8], [-.3, .7], [0, 1.3], [.3, .7], [.56, -.8]], -1) } }          // bent as rings are that one looks at from below, none quite like the next, and every third one is torn open
    // four bands, from both sides, none like the other
    for (const [i, [u0, u1, w, m]] of [[.96, .5, 1.5, 0], [.5, .98, 1.1, 1], [-.12, .62, 1.3, 0], [-.7, -.24, 1.4, 1]].entries()) {
      if (alone && !wide && i === 1) continue
      const at = v => P(lerp(u0, u1, v) + .1 * Math.sin(v * 6 + i * 2), v), fan = [6, 2.6, 1.6, 2.6, 6].map(x => x * w * (wide ? 1.05 : .8))
      if (i >= gone) { s.line([0, .24, .5, .76, 1].map(at), fan, M.throat, {lift: .2 + .9 * m}); s.line((alone ? wide ? [.3, .46, .62, .8, .92] : [.34, .5, .7] : [.06, .3, .5, .7, .94]).map(v => { const [x, y] = at(v); return [x - w * .9, y] }), 1, M.lash, {lift: .8}); continue }
      for (const [v, k] of [[0, .24 + .05 * i], [1, .66 - .06 * i]]) { const p = at(v), q = at(k), drop = v ? 5 + 2 * i : 1.6; s.line([p, mid(p, q, .6), [q[0] + (i % 2 ? 2.4 : -2), q[1] + drop]], [fan[0], 2.8, 1], M.throat, {lift: 1.8}); s.line([mid(p, q, .4), [q[0] + (i % 2 ? 1.6 : -2.6), q[1] + drop - 1]], 1, M.lash, {lift: .4}) }          // it has let go: a short end springs back into the collar, a longer one hangs from above
    }
    // the hide, wrung in long folds; where it tears it hangs in rags, with the fur outside
    if (open < 1.2) { const far = Array.from({length: 17}, (_, i) => { const v = i / 16; return P(lerp(1, t + (i % 2 ? .3 : -.1) * open, open ? rip(v) : 0), v + (i % 2 ? .02 : -.02) * open) }); s.poly([...edge(-1, 16), ...[...far].reverse()], M.pelt, {puff: 6, lift: .5})
      for (let i = -1; i < 5; i++) { const l = Array.from({length: 7}, (_, k) => { const g = k / 6; return [lerp(-.98, .98, g), (i + g * 1.5) / 5] }).filter(([u, v]) => v > 0 && v < 1 && u < lerp(1, t, rip(v)) - .06).map(([u, v]) => P(u, v)); if (l.length > 1) { s.line(l, 1.6, M.pelt, {lift: -2.8}); s.line(l.map(([x, y]) => [x, y + 1.8]), 1, M.pelt, {lift: 2.6}) } }
      if (open > .15) { for (const [u, h] of [[.3, .16], [.66, .24], [.98, .14]]) if (u > t + .2) for (const v of [0, 1]) { const p = P(u - .24, v), q = P(u + .22, v), e = P(u - .06, v ? 1 - h * open : h * .8 * open); s.poly([p, q, e], M.pelt, {flat: true, lift: 1.6}) }
        s.line(far.filter((_, i) => rip(i / 16) > .2 && i % 2 === 0), 1, M.throat, {lift: 3}) } }
  }, M.rim, -1)
  // it grows out of his chest between the two sides of the collar, so it has no edge down there
  if (rest) { const z = s.data; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, v = y - s.oy + 84; if (!z[i + 3] || v < 0) continue; if (z[i] === M.rim || v > 5) z[i + 3] = 0; else z[i + 3] = Math.max(1, z[i + 3] - 12 * v) } return s }
  if (!alone) { const z = s.data, Y = s.oy + Math.round(Math.max(a[1], b[1])); for (let y = Y - 3; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (z[i] === M.rim) z[i + 3] = 0 } s.poly([[a[0], a[1] - .6], [b[0], b[1] - .6], [b[0] - 2.4, b[1] + 7], [b[0] - 6, b[1] + 17], [a[0] + 6, a[1] + 17], [a[0] + 2.4, a[1] + 7]], M.pelt, {puff: 5, lift: -.8}); for (const [x, y, l] of [[-6, 0, 8], [-1, 2, 9], [4, -1, 8]]) s.line([[x, a[1] + y - 2], [x * .8 + .6, a[1] + y + l]], 1, M.pelt, {lift: -3}) }
  // the one at the side is pulled out over the edge of the collar: where it comes from there's nothing but dark
  if (alone) { const z = s.data, Y = (a[1] + b[1]) / 2, H = Math.max(6, Math.abs(b[1] - a[1]) / 2); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, v = y - s.oy, e = clamp(Math.abs(v - Y) / H, 0, 1.6), u = x - s.ox + 2.6 * e * e + 1.3 * Math.sin(v * .9) + .8 * Math.sin(v * 2.3); if (!z[i + 3] || u < -20) continue; const k = clamp((u + 20) / 11); if (k >= 1) z[i + 3] = 0; else if (k > .3 && (z[i] === M.rim || z[i] === M.lash) || k > .8) { z[i] = M.dark; z[i + 3] = 84 } else z[i + 3] = Math.max(1, z[i + 3] - Math.round(56 * k)) } }
  return s
}
// What comes after it: it wells up over the edge of the collar, runs along the gold and down his shirt, stops at the belt until there's enough of it, goes on along the edge of the coat and hangs from the hem in drops. Dark, slow, and never straight.
// k: how far it has come, 0 to 1. soak: how dry it is, 0 to 1. shut: 1 the coat has fallen shut over the lower half of it, 2 there's no shirt any more either, only what's on the collar
// The cloth of his sleeve between its teeth: the folds run together there, and the long teeth stand in it
export function tugs({tip = 0, jaw = .3, through = false} = {}) {          // through: his arm goes through its mouth, from below up behind the snout
  const s = new Sheet(100, 100, 66, 60); s.turn(10, 10, tip, .8, -10, -10); const y = 6 + 14 * jaw
  if (through) {
    s.group(() => s.poly([[-25, 3], [-16, 4.6], [-5, 6.4], [-3, 13], [1, 24], [-3, 30], [-14, 27], [-19, 18], [-24, 10]], M.coat, {puff: 5, lift: .4}), M.rim, -2)
    for (const l of [[[-22, 6], [-16, 14], [-12, 25]], [[-15, 6.4], [-11, 13], [-6, 26]], [[-9, 7], [-6, 13], [-1, 22]]]) { s.line(l, 1.4, M.coat, {lift: -3}); s.line(l.map(([x, v]) => [x - 1.6, v]), 1, M.coat, {lift: 2.2}) }
    for (const [x, h] of [[-27, 7], [-22.4, 4.4], [-18, 4], [-13.6, 5.4], [-9.6, 3.6]]) s.line([[x, 2.8], [x + .6, 4 + h * .5], [x + 1.2, 4 + h]], [2.6, 2, .8], M.bone, {lift: .6}); return s
  }
  s.group(() => { s.poly([[-44, -7], [-36, -1], [-29, 3], [-20, 5.4], [-11, 6.6], [-16, y * .7 + 3], [-24, y + 1], [-32, y + 4], [-43, y + 8]], M.coat, {puff: 3, lift: .6}) }, M.rim, -2)
  for (const [a, b, c] of [[[-42, -2], [-32, 3], [-15, 6.4]], [[-43, 5], [-31, 6.6], [-16, 7]], [[-42, y + 3], [-30, y], [-17, y * .6 + 3.4]]]) { s.line([a, b, c], 1.2, M.coat, {lift: -3}); s.line([a, b, c].map(([x, v]) => [x, v - 1.6]), 1, M.coat, {lift: 2.4}) }
  for (const [x, h] of [[-28, 6], [-23.4, 3.6], [-19, 3], [-14.6, 4.4]]) s.line([[x, 2.6], [x + .6, 4 + h * .5], [x + 1.2, 4 + h]], [2.4, 1.8, .8], M.bone, {lift: .6}); for (const [x, h] of [[-25.6, 4.4], [-20.6, 3]]) s.line([[x, y + 1], [x + .4, y + 1 - h]], [2, .8], M.bone, {lift: -.8})
  return s
}
const RUNS = [[0, .92, [[-11.6, -97], [-10.6, -91], [-11.4, -87], [-8.8, -82], [-8, -77], [-5.6, -73], [-4.6, -68], [-2.8, -64], [-3.4, -59], [-1.8, -54], [-2.6, -50], [-4.4, -48.6], [-7.4, -48], [-8.6, -44], [-8.4, -39], [-11, -34], [-10.6, -28], [-13.6, -22], [-14, -15], [-17.4, -9], [-17.8, -2], [-21, 4], [-21.4, 9], [-23, 12]]], [.12, .5, [[10.4, -92], [10.8, -88], [8.2, -83], [8.4, -79], [6, -74], [4.6, -71], [5, -66], [3.2, -62], [3.8, -57]]], [.3, .7, [[-4.6, -68], [-5.6, -63], [-4.8, -59], [-6, -55]]]]
// What comes after it when one of them is off: one thick dark surge that wells up out of the collar, goes over its edge and stays. k: how far it has come, 0 to 1. mid: out of the middle, over both edges; else over the left shoulder, and the other way round over the right
// Few and thick, for his coat is as red as it is: so it's nearly black in itself, and what one sees is that it's wet: its thick lower edge has the light on it, and there's one streak on each. soak: it dries into the cloth
const OVER = {edge: [[-18.4, -111], [-22, -107], [-28, -101], [-34, -95.4], [-39.4, -90]], ends: [[-37.6, -73, 5.6], [-28, -57, 8], [-18.6, -70, 6]]}, INNER = {edge: [[-13.8, -109], [-12.4, -101], [-11.6, -93], [-10.6, -86]], ends: [[-13.4, -69, 6.4]]}
export function surge({k = 1, mid: both_ = false, soak = 0} = {}) {
  const s = new Sheet(110, 90, 55, 118), {edge, ends} = both_ ? INNER : OVER, dry = Math.min(1, 2 * soak), sides = both_ ? [p => p, ([x, y]) => [-x * .96, y + 4 + .1 * x]] : [p => p]
  for (const g of sides) {
    const n = ends.length, low = ends.map(([x, y, w], i) => { const e = both_ ? edge[2] : edge[edge.length - 1 - Math.round((i + .3) * 1.4)], q = clamp(k * (1.15 - .12 * ((i + 1) % 2))); return [lerp(e[0], x, q), lerp(e[1] + 2, y, q), w] })
    const L = []; for (const [i, [x, y, w]] of low.entries()) { const h = w * .5, up = y - w * 1.5; L.push([x - h, up], [x - h * 1.1, y - h], [x - h * .5, y], [x + h * .5, y], [x + h * 1.1, y - h], [x + h, up]); if (i < n - 1) { const [u, v] = low[i + 1]; L.push([(x + h + u - low[i + 1][2] * .5) / 2, Math.min(y, v) - w * 1.9 * k - 1]) } }
    const all = (both_ ? [...edge, ...[...L].reverse()] : [...edge, ...L]).map(g), l = -4.6 + 1.6 * dry
    s.poly(all, M.throat, {flat: true, lift: l})
    if (dry < 1) for (const [i, [x, y, w]] of low.entries()) { const h = w * .5; s.line([[x - h * .9, y - h * 1.4], [x - h * .5, y - 1], [x + h * .5, y - 1], [x + h * .9, y - h * 1.4]].map(g), 1.8, M.throat, {lift: 1.6 - 5 * dry}); s.line([[x - h * .8, y - h * 1.1], [x - h * .3, y - 1.4], [x + h * .4, y - 1.4]].map(g), 1, M.lash, {lift: .6 - 6 * dry}); s.line([[x - h * .3, y - w], [x - h * .2, lerp(y - w, edge.at(-1)[1], .45)], [x + h * .3, lerp(y - w, edge.at(-1)[1], .8)]].map(g), 1, M.throat, {lift: (i % 2 ? 2.4 : .6) - 6 * dry}) }
    if (dry < 1) s.line(edge.slice(1, -1).map(([x, y]) => [x, y + 1.4]).map(g), 1, M.throat, {lift: 1.4 - 5 * dry})          // where it goes over the edge
  }
  return s
}
// It comes up out of all that, so it's covered in it, as a bird is that comes out of oil: no fluff any more, the feathers stuck together in long heavy strands that lie the way feathers lie, one dark skin over neck and back, and below it ends in a few thick tongues.
// Then it runs off, the head first. Near the candles it would glow like fire, so it's darker there. k: 0 to 1, it dries. from: where it begins
export function wets(s, k = 1, from = -176) {
  const d = s.data, rnd = n => Math.abs(Math.sin(n * 12.9 + 4.1) * 43.7) % 1, W = 6, top = from + 150 * (1 - k); if (k > 0) for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const i = (y * s.w + x) * 4, v = y - s.oy, u = x - s.ox; if (!d[i + 3] || d[i] !== M.pelt && d[i] !== M.rim && d[i] !== M.muzzle && d[i] !== M.fur) continue
    const l0 = u + .42 * Math.max(0, v + 128) + 1.8 * Math.sin(v * .07 + 1), lie = l0 + 4.6 * Math.sin(l0 * .31 + 2) + 2 * Math.sin(l0 * .83), n = Math.floor(lie / W), g = lie / W - n - .5, r = rnd(n), end = from + 84 + 62 * r + 60 * (1 - k), begin = top - 9 + (20 + 30 * (1 - k)) * rnd(n + 7), half = .5, tail = end - v; if (v < begin || tail < 0 || Math.abs(g) > half * Math.min(1, Math.sqrt((tail + 1) / 9) + (tail > 9 ? 1 : 0)) || v - begin < 7 && Math.abs(g) > .5 * Math.sqrt((v - begin + 1) / 8)) continue
    const low = clamp((v + 124) / 50), rim = d[i] === M.rim, at = (v + 31 * r) % 17, gloss = g < -.12 && g > -.36 && at < 3.4 + 2 * r && !rim, seam = g > .33 && !rim && (v + 40 * r) % 37 < 12 + 20 * rnd(n + 3); d[i + 3] = Math.max(1, Math.min(255, rim ? d[i + 3] - 10 - 40 * low : 58 + .55 * (d[i + 3] - 128) + (gloss ? 62 : seam ? -24 : tail < 3 ? 34 : 0) - 46 * low)); d[i] = M.throat
  }
  return s
}
export const HEM = [-23, 13]
export function bleeds({k = 1, soak = 0, shut = 0} = {}) {
  const s = new Sheet(60, 130, 30, 105), dry = 1.1 - 3 * soak
  const pool = Math.min(1, k * 7); if (pool > .1) for (const [e, w] of [[-1, 1], [1, .7]]) s.poly([[e * 13, -99], [e * (13 - 2 * pool), -92], [e * (10.6 - 2.4 * pool * w), -84], [e * 7.4, -77], [e * 9.6, -84], [e * 12, -92]], M.throat, {flat: true, lift: .4})
  for (const [from, to, path] of RUNS) { const g = clamp((k - from) / (to - from)); if (g <= 0) continue; const L = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1])), all = L.reduce((a, b) => a + b, 0); let left = g * all, l = [path[0]]; for (let i = 0; i < L.length && left > 0; i++) { l.push(left >= L[i] ? path[i + 1] : mid(path[i], path[i + 1], left / L[i])); left -= L[i] } if (shut) l = l.filter(([, y]) => y < (shut > 1 ? -72 : -48)); if (l.length < 2) continue
    const w = l.map((_, i) => (i === l.length - 1 ? 2.6 : i % 3 === 1 ? 3.2 : 2)); s.line(l, w.map(v => v + 1.8), M.throat, {lift: -3}); s.line(l, w, M.throat, {lift: dry}); if (soak) continue
    const [x, y] = l.at(-1); s.dot(Math.round(x) - 1, Math.round(y) - 1, M.throat, 2, 3, 4); s.dot(Math.round(x) - 1, Math.round(y), M.lash, 2, 1, 1)          // the drop that goes ahead has the light on it
    for (let i = 3; i < l.length - 1; i += 5) s.dot(Math.round(l[i][0]) - 1, Math.round(l[i][1]), M.throat, 3, 1, 2) }
  if (k > .24 && !soak && !shut) s.poly([[-7, -50], [-3, -51.6], [1, -50.6], [2.4, -49], [-1, -48.2], [-6.6, -48.2]], M.throat, {flat: true, lift: 1.4})          // where it has collected on the belt
  return s
}
// The coat falls down with it: what has run over the collar goes on being in the cloth, thick at the collar and with a few heavy tongues below, and then the cloth drinks it. k: how much is still wet, cx: where the collar is, deep: how far down it goes
export function soaks(s, {k = 1, cx = 0, deep = 40} = {}) {
  if (k <= 0) return s
  const d = s.data, w = s.w, cloth = i => d[i + 3] && (d[i] === M.coat || d[i] === M.gold || d[i] === M.rim), half = 44 * Math.min(1, .4 + .6 * k), lit = Math.max(0, 40 - deep), tops = Array.from({length: w}, (_, X) => { let y = 0; while (y < s.h && !cloth((y * w + X) * 4)) y++; return y }), high = Math.min(...tops.filter((_, X) => Math.abs(X - s.ox - cx) <= half))
  for (let X = 0; X < w; X++) {
    const x = X - s.ox - cx, a = Math.abs(x); if (a > half) continue
    const top = tops[X]; if (top >= s.h || top > high + .95 * deep) continue          // what's under the opening, belt and buckle, stays clean
    const side = x < 0 ? 0 : 1.7, lobe = Math.pow(Math.abs(Math.sin(a * .155 + side)), 1.6), end = Math.round(deep * k * (.52 + .48 * lobe) * Math.pow(1 - Math.pow(a / half, 3), .6))
    for (let v = 0; v < end && top + v < s.h; v++) { const i = ((top + v) * w + X) * 4; if (!cloth(i)) continue; const gold = d[i] === M.gold, rim = d[i] === M.rim, low = end - v; d[i] = M.throat; d[i + 3] = Math.max(1, Math.min(255, (rim ? 104 : gold ? 112 : low < 3 && lobe > .7 ? 116 : 56 + .22 * (d[i + 3] - 128)) - 1.5 * lit)) }
  }
  return s
}
// And inside it's no clean black hole: from the edge at the back it runs down into the dark, in five thick runs, until one can't see it any more. off: where the collar ends above, in dots over the floor
export function within(s, {k = 1, top = -103} = {}) {
  if (k <= 0) return s
  const d = s.data, w = s.w
  for (let u = -14; u <= 14; u++) {
    const X = u + s.ox, lobe = Math.pow(Math.abs(Math.sin(u * .52 + .7)), .8) * (.62 + .38 * Math.sin(u * 1.9 + 2)), len = Math.round(k * (9 + 27 * lobe)); if (X < 0 || X >= w) continue; let v = top; while (v < top + 14) { const i = ((v + s.oy) * w + X) * 4; if (d[i + 3] && (d[i] === M.lining || d[i] === M.dark)) break; v++ }
    for (let q = 2; q < len; q++) { const i = ((v + q + s.oy) * w + X) * 4; if (!(d[i + 3] && (d[i] === M.lining || d[i] === M.dark))) continue; const wall = lobe < .34; d[i] = M.throat; d[i + 1] = d[i + 2] = 128; d[i + 3] = Math.max(1, Math.round((wall ? 58 : 92) - 1.7 * q + (len - q < 3 && !wall ? 34 : 0))) }
  }
  return s
}
// Where the front stands open, both edges are wet, and from the two corners in the middle it hangs down into the dark, thick, one longer than the other
export function hangs(s, {k = 1, down = 0} = {}) {
  if (k <= 0) return s
  const d = s.data; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, v = y - s.oy + down; if (d[i + 3] && Math.abs(x - s.ox) < 17 && v < -72 && v > -126 && (d[i] === M.rim || d[i] === M.gold)) { d[i] = M.throat; d[i + 3] = 92 } }
  for (const [l, w, e] of [[[[-9.4, -101], [-8.6, -95], [-7.6, -90], [-7.8, -101 + 19 * k]], [4, 3.4, 2, 3.4], -7.8], [[[8.6, -101], [8.4, -96], [7.6, -92], [7.4, -101 + 13 * k]], [3.6, 3, 2, 3], 7.4]]) { const L = l.map(([x, y]) => [x, y - down]); s.line(L, w, M.throat, {lift: -1.8}); s.line(L.slice(0, 3).map(([x, y]) => [x - .8, y]), 1, M.throat, {lift: .8}); const [x, y] = L[3]; s.dot(Math.round(x) - 1, Math.round(y) + 1, M.lash, 0, 2, 1) }
  return s
}
// Where it falls it stays, a dark puddle with one light on it
export const puddle = k => { const s = new Sheet(40, 16, 20, 9), w = 3 + 11 * k; s.poly([[-w, .4], [-w * .6, -1.6 - k], [w * .2, -2 - k * .8], [w * .9, -.8], [w * .7, 1.2 + k], [-w * .3, 1.6 + k * 1.4]], M.throat, {flat: true, lift: -3.4}); s.line([[-w * .7, .9], [-w * .1, 1.6 + k * .8], [w * .5, 1 + k * .6]], 1, M.throat, {lift: -.6}); s.line([[-w * .4, -.6], [w * .1, -1]], 1, M.throat, {lift: 1}); return s }
export const drop = () => { const s = new Sheet(8, 10, 4, 5); s.poly([[0, -3.4], [1.6, .4], [0, 2.4], [-1.6, .4]], M.throat, {flat: true, lift: 1.6}); s.dot(-1, 0, M.lash, 2, 1, 1); return s }
