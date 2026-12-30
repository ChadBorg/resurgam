// They don't want to come off. The one in the middle fights, the one on his left has seen it and bites, and the last one has seen both.
// Studied from a hide that is pulled off a rabbit and a goat (between the hide and what is under it hangs one flat tight band, narrow in the middle and wide like a fan where it holds on), a dog that threatens, and two painters who had a head taken off
// at the moment when it isn't off yet: the hands are calm and straight, and everything else throws itself the other way.
import {MAT as M, Sheet, grain, smooth} from "../paint.js"
import {middle, side} from "../naberius.js"
const lerp = (a, b, k) => a + (b - a) * k, clamp = v => Math.max(0, Math.min(1, v)), mid = (p, q, k = .5) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)]
// Its mouth torn open: the upper lip drawn up in folds beside the nose, a long lower jaw that hangs far down, all four long teeth. wide: how far, 0 to 1
export function howls({wide = 1, tip = 0, lid = 0, look = 0, ear = 0, rags = 0} = {}) {          // rags: it's off, and what held it hangs out of it
  const h = middle({jaw: 0, tip, lid, look, ear}), s = new Sheet(140, 140, 70, 90); s.turn(0, 0, tip, BIG); if (rags) hangs(s); s.lay(h, 0, 0); const j = 15 * wide, L = look * 2.4
  s.group(() => {          // the lower jaw first, and the throat between it and the snout. Its corners are the widest place, halfway down; towards the chin it gets narrow
    const wide_ = 9.4 + 1.2 * wide, c = -5 + j * .42
    s.poly([[-6.8 + L, -10], [6.8 + L, -10], [wide_ + L, c], [7.6 + L, c + j * .34], [4.4 + L, -1.4 + j], [-4.4 + L, -1.4 + j], [-7.6 + L, c + j * .34], [-wide_ + L, c]], M.throat, {flat: true, lift: -2.6})
    s.poly([[-wide_ - 1 + L, c - 2.4], [-wide_ + .8 + L, c], [-7 + L, c + j * .36], [-4 + L, -2.4 + j], [4 + L, -2.4 + j], [7 + L, c + j * .36], [wide_ - .8 + L, c], [wide_ + 1 + L, c - 2.4], [9.4 + L, c + j * .42], [6 + L, 2.4 + j], [2 + L, 5 + j], [-2 + L, 5 + j], [-6 + L, 2.4 + j], [-9.4 + L, c + j * .42]], M.snout, {puff: 2, lift: -.4})
    s.poly([[-2.8 + L, -2.6 + j], [-3.4 + L, -5.4 + j * .8], [-1.6 + L, -8 + j * .68], [1.6 + L, -8 + j * .68], [3.4 + L, -5.4 + j * .8], [2.8 + L, -2.6 + j]], M.tongue, {flat: true, lift: .6}); s.line([[L, -7 + j * .72], [L, -3 + j]], 1, M.tongue, {lift: -1.4})
  }, M.dark)
  for (const e of [-1, 1]) {
    const w = 9.4 + 1.2 * wide, c = -5 + j * .42; s.line([[e * 6.2 + L, -9], [e * 6 + L, -6.4 + 1.4 * wide], [e * 5.4 + L, -5 + 3.4 * wide]], [2.6, 1.8, .8], M.bone, {lift: 1}); s.line([[e * 3.8 + L, -2 + j], [e * 4.4 + L, -3.6 - 1.4 * wide + j], [e * 5 + L, -4 - 3 * wide + j]], [2.2, 1.6, .8], M.bone, {lift: .5})
    for (const x of [1.2, 3.2]) s.dot(e * x + L, -7.6, M.bone, -.6)
    // behind the long ones a row of small ones above and below, as far back as the corner of the mouth, and always darker
    if (wide > .3) for (const [x, y, l] of [[7.8, lerp(-8, c, .45), -1], [w - 1.6, lerp(-8, c, .8), -1.8], [w - 2, c + j * .14, -1.8], [6.6, c + j * .3, -1]]) s.dot(e * x + L, y, M.bone, l)
    // the lip, drawn up beside the nose in three folds, each with a light and a dark side
    for (const q of [0, 1, 2]) { const f = [[e * (4.4 + q * 1.7) + L, -21 + q * 2.6], [e * (7 + q * 1.1) + L, -19.6 + q * 2.6], [e * (9.4 + q * .5) + L, -16.4 + q * 2.4]]; s.line(f, 1, M.nose, {lift: -1.4}); s.line(f.map(([x, y]) => [x, y - 1.2]), 1, M.snout, {lift: 2.2}) }
  }
  return s
}
const BIG = 1
// What hangs out of it once it's off: the hide in points, and between them what held longest, thin, each with a drop at its end
const hangs = s => s.group(() => {          // one torn hem of hide all round, and what was inside it looks out under it in one piece. No strings: two thin ones side by side are the laces of a hood
  s.poly([[-13, -8], [13, -8], [12, 8], [9.4, 15], [7, 11], [3.6, 21], [.4, 14], [-3, 17], [-6, 11.6], [-9.6, 16], [-12, 7]], M.throat, {puff: 5, lift: -.4})
  s.line([[4, 2], [2.6, 10], [3.8, 19]], [4, 3, 1.4], M.lash, {lift: .6}); s.line([[-5, 4], [-7, 9], [-8.6, 13.6]], [3, 2.4, 1.2], M.lash, {lift: -.6}); s.dot(4, 22, M.throat, 1.6, 2, 2)
  s.poly([[-15, -10], [-15.6, 4], [-14, 13], [-11.4, 18], [-9.8, 9], [-7, 12], [-4.6, 7], [-1, 10.4], [1.4, 6.4], [5.4, 11], [8, 7], [11, 14.6], [13.4, 20], [15.6, 6], [15, -10]], M.pelt, {puff: 3, lift: 2.6})
}, M.rim, -1)
// One from the side, once it's off: the hide hangs in points under its mane, and between them what held longest
export function shreds(q) {
  const h = side(q), s = new Sheet(110, 120, 70, 66); s.turn(0, 0, (q.tip || 0) * .5, BIG)
  s.group(() => {
    s.poly([[-9, 0], [7, -2], [7, 10], [4, 16], [1, 11], [-3, 15], [-7, 9]], M.throat, {flat: true, lift: -2.4})
    for (const [x, l, m, w, sway] of [[-6, 17, M.throat, 3, -2], [-2, 25, M.lash, 2.6, -3], [2, 20, M.throat, 3, 1], [5, 28, M.lash, 2.4, 3]]) { const d = l - 6; s.line([[x, 6], [x + sway * .7, 6 + d * .35], [x + sway * .3, 6 + d * .7], [x + sway, l]], [w, w * .7, w * .45, .9], m, {lift: 1.4}) }
    s.dot(8, 29, M.throat, 3, 2, 2)
  }, M.rim, -1)
  s.turn(0, 0, 0, BIG); s.lay(h, 0, 0); return s
}
// Where the neck goes into one from the side: the back of its mane, wherever that is when its head is thrown back. X, Y: where the head is
const R = Math.round
export const joins = ([X, Y], tip = 0) => { const a = tip * Math.PI / 180, c = Math.cos(a), z = Math.sin(a), at = (x, y) => [R(-X + x * c - y * z), R(Y + x * z + y * c)]; return {a: [-6, -99], b: [-4, -79], c: at(3, 10), d: at(5, -11)} }
// What is between his collar and it, while it's being pulled: a, b: where the neck comes out of the collar, left and right; c, d: where it goes into the head, right and left. It has been turned once round, so everything in it runs slantwise from one side to the other, as in a cloth that's wrung out.
// open: how far the hide has torn, from the right. gone: how many of the bands under it have snapped
export function neck({a, b, c, d, open = 1, gone = 0, seed = 3, alone = false}) {          // alone: it doesn't come out of the front of the collar
  const s = new Sheet(150, 160, 75, 150), slim = v => 1 - (.24 + .3 * open) * 4 * v * (1 - v), P = (u, v) => { const L = mid(a, d, v), R = mid(b, c, v), m = mid(L, R), w = slim(v); return [lerp(m[0], u < 0 ? L[0] : R[0], Math.abs(u) * w), lerp(m[1], u < 0 ? L[1] : R[1], Math.abs(u) * w)] }          // u: -1 to 1 across, v: 0 at the collar, 1 at the head
  const edge = (u, n = 10) => Array.from({length: n + 1}, (_, i) => P(u, i / n)), t = lerp(1.02, -.62, open), rip = v => clamp((Math.min(v, 1 - v) - .06) / .16)          // t: how far across the hide still reaches in the middle; at both ends it still goes all the way round
  if (!alone) s.poly([[a[0] - 1, a[1] - 1], [b[0] + 1, b[1] - 1], [b[0] + 3, b[1] - 18], [a[0] - 3, a[1] - 18]], M.dark, {flat: true, lift: -3})          // behind it, down in the collar, there's nothing but dark
  s.group(() => {
    s.poly([...edge(-1), ...edge(1).reverse()], M.throat, {flat: true, lift: -3})
    // the bands: three run up to the right, three before them up to the left
    const N = 6; for (let i = 0; i < N; i++) { const up = i % 2 ? 1 : -1, u = v => up * lerp(-.86, .86, v) + (i - 2.5) * .12, w = [4.4, 2, 1.4, 2, 4.4], m = i % 2 ? M.lash : M.throat, l = i % 2 ? 1.6 : .6; if (i < N - gone) { s.line([0, .26, .5, .74, 1].map(v => P(Math.max(-.92, Math.min(.92, u(v))), v)), w, m, {lift: l}); continue }
      for (const [v, k] of [[0, .3], [1, .66]]) { const p = P(u(v), v), q = P(u(k), k); s.line([p, mid(p, q, .6), [q[0] + (i % 3 - 1) * 2.4, q[1] + 3]], [4, 2, .8], m, {lift: l}) } }
    // the hide, wrung in long folds; where it tears its edge rolls back, pale inside
    if (open < 1.2) { const far = Array.from({length: 17}, (_, i) => { const v = i / 16; return P(lerp(1, t + (i % 2 ? .18 : -.06) * open, open ? rip(v) : 0), v) }); s.poly([...edge(-1, 16), ...[...far].reverse()], M.pelt, {puff: 6, lift: .3})
      for (let i = -1; i < 5; i++) { const l = Array.from({length: 7}, (_, k) => { const g = k / 6; return [lerp(-.98, .98, g), (i + g * 1.5) / 5] }).filter(([u, v]) => v > 0 && v < 1 && u < lerp(1, t, rip(v)) - .06).map(([u, v]) => P(u, v)); if (l.length > 1) { s.line(l, 1.6, M.pelt, {lift: -2.8}); s.line(l.map(([x, y]) => [x, y + 1.8]), 1, M.pelt, {lift: 2.6}) } }
      if (open > .05) s.line(far.filter((_, i) => rip(i / 16) > .1), 1.4, M.lash, {lift: .4}) }
  }, M.rim, -1)
  // it grows out of his chest between the two sides of the collar, so it has no edge down there
  if (!alone) { const z = s.data, Y = s.oy + Math.round(Math.max(a[1], b[1])); for (let y = Y - 3; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (z[i] === M.rim) z[i + 3] = 0 } s.poly([[a[0], a[1] - .6], [b[0], b[1] - .6], [b[0] - 2.4, b[1] + 7], [b[0] - 6, b[1] + 17], [a[0] + 6, a[1] + 17], [a[0] + 2.4, a[1] + 7]], M.pelt, {puff: 5, lift: -.8}); for (const [x, y, l] of [[-6, 0, 8], [-1, 2, 9], [4, -1, 8]]) s.line([[x, a[1] + y - 2], [x * .8 + .6, a[1] + y + l]], 1, M.pelt, {lift: -3}) }
  // the one at the side is pulled out over the edge of the collar: where it comes from there's nothing but dark
  if (alone) { const z = s.data; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, u = x - s.ox; if (!z[i + 3] || u < -17) continue; const k = clamp((u + 17) / 9); if (k > .3 && (z[i] === M.rim || z[i] === M.lash) || k >= 1) { z[i] = M.dark; z[i + 3] = 100 } else z[i + 3] = Math.max(1, z[i + 3] - Math.round(46 * k)) } }
  return s
}
