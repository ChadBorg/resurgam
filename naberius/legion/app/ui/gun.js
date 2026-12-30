// What the ring turns into when somebody has been a nuisance for too long: the bat once more, but this time it ends as a revolver, and a heavy one.
// Nothing of it is new: the tail stays wound round his arm, the wings are folded into hammer and grip, the ribs have closed to a cylinder, the neck is the barrel, and it shoots out of its own mouth.
// Everything here is measured from the middle of his fist, the barrel to the right and level, up is minus; then it's turned to where he points it. The whole arm is drawn turned over in the picture, as in naberius.js.
import {MAT as M, Sheet, grain} from "./paint.js"
import {arm, hand} from "./naberius.js"
import {SIGN} from "./staff.js"
import {winds} from "./winds.js"
const R = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k, two = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const WRIST = [-14, 3], MOUTH = [41, -11], DISC = [11, 9.4]          // where his wrist is, where the shot comes out, the middle of the cylinder when it's out
export const turned = ([x, y], aim) => { const a = -aim * R, c = Math.cos(a), n = Math.sin(a); return [x * c - y * n, x * n + y * c] }
export const fist = ([x, y], aim) => { const [a, b] = turned(WRIST, aim); return [Math.round(x - a), Math.round(y - b)] }          // the middle of his fist, from his wrist
// How it stands when it's done, and how it stands before: neck: how much of the barrel is out, bent: how it still writhes, ribs, wings, jaw: how far they're open, tail: how many turns are on his arm
export const DONE = {neck: 1, bent: 0, ribs: 0, wings: 0, jaw: 0, tail: 3}
export function armed({elbow, wrist, aim = 65, cock = 0, spin = 0, lit = 0, blow = 0, stir = 0, open = 0, load = 0, hole = 0, press = 0, neck = 1, bent = 0, ribs = 0, wings = 0, jaw = 0, tail = 3, hurt = 0} = {}) {
  const s = arm({elbow, wrist, what: "gun"}), [X, Y] = fist(wrist, aim), h = hand(s, X, Y, false, -aim), hot = Math.max(lit, hurt), red = hot > .1 ? M.ember : M.eye, glow = hot > .1 ? -.6 + 2.4 * clamp(hot, 0, 1) : -1.6, out = open >= 1
  const at = f => { s.turn(0, 0, -aim, 1, X, Y); try { f() } finally { s.straight() } }
  if (wings > .05) at(() => wing(s, -1, wings))          // the one beyond, which ends as the hammer
  // ---- the hand behind it: wrist, heel, the back of the hand, and the finger that goes into the guard from behind
  s.group(() => { h.plane([[-18, -1], [-14, -4], [-10, -9], [-5, -9], [2, -4], [5, 2], [3.4, 8], [1, 14], [-4, 16.6], [-9, 15], [-13, 10], [-18, 7]]); h.plane([[-15, -1], [-10, -6.4], [-7, -5], [-9, 3], [-14, 4]], 2); h.plane([[-18, 5], [-13, 8], [-9, 13], [-4, 16.6], [-9, 15], [-13, 10], [-18, 7]], -1.4); const [x, y] = wrist; s.poly(Array.from({length: 12}, (_, i) => [x + 5 * Math.cos(i * Math.PI / 6), y + 5 * Math.sin(i * Math.PI / 6)]), M.pelt, {flat: true}) }, M.rim, -1.8)
  winds(s, elbow, wrist, tail)
  // Its neck: bone after bone, from the ribs to the skull. As long as it writhes it isn't straight
  const L = 20 * neck, way = Array.from({length: 11}, (_, i) => { const u = i / 10; return [14 + L * u * (1 - .1 * Math.abs(bent)), -11 + bent * 7 * Math.sin(Math.PI * u * 1.15) * u] }), end = way[10], dir = Math.atan2(end[1] - way[8][1], end[0] - way[8][0])
  const on = (u, v) => { const f = clamp(u, 0, 1) * 10, i = Math.min(9, Math.floor(f)), [x, y] = two(way[i], way[i + 1], f - i), a = Math.atan2(way[i + 1][1] - way[i][1], way[i + 1][0] - way[i][0]); return [x - Math.sin(a) * v, y + Math.cos(a) * v] }
  at(() => {
    // ---- the grip: two wings folded over one another, wound round tight, a claw at its lower end
    s.group(() => { s.poly([[-6, -6], [2, -6], [2.4, 4], [-.6, 13], [-2, 19], [-10, 18.4], [-9.4, 11], [-6.6, 3]], M.lining, {puff: 3, lift: 1}); for (const y of [-1, 4, 9, 14]) s.line([[-9 + (14 - y) * .16, y + 2], [1, y - 1]], 1, M.batArm, {lift: 1}); s.poly([[-11, 16.6], [-1.6, 17], [-1, 20], [-5, 21.6], [-12, 20.6]], M.claw, {puff: 2, lift: .6}) }, M.rim, -1)
    if (!out && wings < .6) s.group(() => s.line([[1.6, -1], [2.6, 4.4], [6, 7.4], [10.6, 6.4], [13, 2], [13.4, -2]], 1.8, M.claw, {lift: .4}), M.rim, -1)          // the guard
  })
  if (!out) h.finger([[1, 2.4], [4.4, 1], [7.6, 2.4], [9.4, 4.6]], 4, {across: true}); else h.finger([[-2, .6], [4, -.6], [9, -.4], [14, 1]], 4, {across: true})
  at(() => {
    if (!out) s.line([[6.6, -2], [6.4, 1], [7.6, 3]], 1.4, M.claw, {lift: 1.4})
    const c = 34 * cock * R, k = p => p.map(([x, y]) => { const a = x + 3, b = y + 9; return [-3 + a * Math.cos(-c) - b * Math.sin(-c), -9 + a * Math.sin(-c) + b * Math.cos(-c)] }), body = -11
    s.group(() => {
      // the hammer: the claw at a wing's wrist. The frame behind the ribs, and the strap over them
      s.poly(k([[-5, -8], [-1, -8], [-1, -15], [-3, -18], [-9.4, -21.6], [-6.8, -16]]), M.claw, {puff: 2, lift: 1})
      s.poly([[-5, -15], [0, -16.4], [1.4, -15], [1.4, -2], [13, -2], [13.6, -4], [14.6, -4], [15, -1], [0, .6], [-4, -1], [-6, -7]], M.claw, {puff: 2.4, lift: 0}); if (open) s.poly([[0, -16.6], [15, -16], [15, -13.4], [0, -14]], M.claw, {puff: 1.6, lift: .8}); s.poly([[12.8, -16], [15.6, -15], [15.6, -2], [12.8, -2]], M.claw, {puff: 2, lift: .4})
      if (neck > .1) { s.poly([[14, -8.6], [14 + 19 * neck, -8.6], [14 + 17 * neck, -5.4], [14, -5]], M.claw, {puff: 1.6, lift: -1.8}); s.poly([...Array.from({length: 9}, (_, i) => on(i / 8, -3 + .4 * (i % 2))), ...Array.from({length: 9}, (_, i) => on(1 - i / 8, 3 - .4 * (i % 2)))], M.claw, {puff: 3, lift: .4}); for (const u of [.12, .36, .6]) s.poly([on(u, -2.6), on(u + .08, -4.6), on(u + .2, -2.6)], M.claw, {flat: true, lift: 1.4}) }
    }, M.rim, -.8)
    if (neck > .1) for (const u of [.2, .44, .68, .9]) s.line([on(u, -2.6), on(u - .03, 2.6)], 1, red, {lift: glow})
    if (!open) {          // ---- the cylinder: his ribs, closed round what's in there
      s.group(() => { s.poly([[2.6, -17.6], [11.4, -17.6], [13, -15], [13, -4.4], [11.4, -1.8], [2.6, -1.8], [1.2, -4.4], [1.2, -15]], M.claw, {puff: 6, lift: 1.2}) }, M.dark, 0)
      for (let i = 0; i < 6; i++) { const a = (i * 60 + spin * 60 + 90) * R, y = -9.7 - 7.4 * Math.cos(a), f = Math.sin(a); if (f < .3) continue; s.line([[2.6, y - 2.6 * f], [12.4, y - 2.6 * f]], 1, M.claw, {lift: -3.4}); carved(s, i, [7, y], f, red, glow) }
      if (ribs > .05) for (const d of [-1, 1]) for (const [i, x] of [3, 7, 11].entries()) { const r = ribs * (1 - .12 * i), y0 = -9.7 + d * 7; s.group(() => s.line([[x, y0], [x + 5 * r, y0 + d * 6 * r], [x + 12 * r, y0 + d * 7 * r], [x + 16 * r, y0 + d * 3 * r]], [2.4, 2, 1.6, 1], M.claw, {lift: 1.6}), M.dark, 0) }
    }
    // ---- the head at the end of it: brow, eye, ears laid back, and the mouth open round the hole
    if (neck > .1) skull(s, end, dir, jaw, lit)
  })
  if (wings > .05) at(() => wing(s, 1, wings))
  // ---- and in front of it: three claws round the grip, the thumb along the frame under the hammer
  // hurt: they're thrown open and stiff as long as it breaks out of there
  const pain = clamp(hurt, 0, 1), F = [[[[3, 3], [-1.4, 1.6], [-5.6, 2.4], [-10, 5.4]], [[-2, 4], [6, 8], [12, 11], [19, 12]]], [[[2, 8.4], [-2.6, 7.2], [-6.8, 8], [-11, 10.8]], [[-4, 8], [2, 14], [6, 19], [11, 24]]], [[[.6, 13.4], [-3.4, 12.4], [-7, 13], [-10.8, 15.4]], [[-7, 10], [-5, 17], [-4, 22], [-2, 28]]]].map(([a, b]) => (pain > .5 ? b : a))
  s.group(() => { for (const [i, f] of F.entries()) h.finger(f, i > 1 ? 4 : 5, {across: pain <= .5 || i === 0}) }, pain > .5 ? M.rim : M.pelt, pain > .5 ? -1.8 : -5)
  s.group(() => { h.finger(pain > .5 ? [[-13, -3], [-12, -9], [-10, -14], [-5, -19]] : [[-13, -2], [-8, -6.4], [-3, -7], [2.4, -5]], 5, {across: pain <= .5}); h.knuckle(-8, -6.4) }, pain > .5 ? M.rim : M.pelt, pain > .5 ? -1.8 : -5)
  if (open) at(() => cylinder(s, open, spin, load, lit))
  if (!wings) for (const [i, w] of WISPS.entries()) wisp(s, turned(w.at, aim).map((v, k) => v + [X, Y][k]), w, i, blow, stir, lit)
  return s
}
// What's carved into it, along the barrel and as deep as the light: a cylinder has room for three signs on the side that one sees. f: how much it looks at us
const CARVED = [[[[-3.4, 0], [3.4, 0]], [[0, -2.4], [0, 2.4]]], [[[-3, 2.2], [0, -2.4], [3, 2.2], [-3, 2.2]]], [[[-3.4, -2.2], [-.6, 0], [-3.4, 2.2]], [[-.6, 0], [3.6, 0]]], [[[-3.4, 0], [3.4, 0]], [[-1.6, -2.2], [-1.6, 2.2]], [[1.8, -2.2], [1.8, 2.2]]], [[[-3, -2.2], [3, 2.2]], [[-3, 2.2], [3, -2.2]]], [[[-3.4, 2], [-1.2, -2.2], [1.2, 2], [3.4, -2.2]]]]
function carved(s, i, [x, y], f, m, l) { if (f < .75) { s.line([[x - 2.6, y], [x + 2.6, y]], 1, m, {lift: l - 1}); return } for (const p of CARVED[i % 6]) s.line(p.map(([a, b]) => [x + a, y + b]), 1, m, {lift: l}) }
// The papers have come along from the staff. They hang from the butt, and hang down however he holds it. blow: how far they stream away from him, stir: the draught in them
const WISPS = [{at: [-10.6, 19.6], thread: 3, long: 15, sign: 0, off: -9}, {at: [-5.6, 21.4], thread: 5, long: 12, sign: 2, off: 6}]
function wisp(s, [x, y], {thread, long, sign, off}, i, blow, stir, lit) {
  let a = (90 - off - blow * (78 - 26 * i) + 7 * Math.sin(stir * Math.PI / 2 + i * 2)) * R; for (let j = 0; j < thread; j++) { s.dot(x, y, M.stick, .4); x += Math.cos(a); y += Math.sin(a) }
  s.group(() => { for (let j = 0; j < long; j += .45) { const nx = -Math.sin(a), ny = Math.cos(a); for (let c = 0; c < 5; c += .45) { const C = Math.floor(c), r = Math.floor(j), edge = C === 0 || C === 4; if (r > long - 3 && grain(C + 5 * i, 3) * 3 < r - long + 3) continue; const f = (SIGN[sign][r - 2] || "")[C - 1] === "#"; s.put(Math.floor(x + nx * (c - 2)) + s.ox, Math.floor(y + ny * (c - 2)) + s.oy, f ? M.eye : M.tome, 0, 0, f ? -1 + 2.4 * lit : edge ? 1.6 : .4) } x += Math.cos(a) * .45; y += Math.sin(a) * .45; a += (i ? -1 : 1) * .02 * Math.sin(j * .5 + stir * Math.PI / 2) * (1 + 3 * blow) } }, M.rim, -2)
}
// The head of it, from the side. p: where it sits on the neck, a: which way that goes there, jaw: 0 shut round the hole, 1 screaming
function skull(s, [x, y], a, jaw, lit) {
  const c = Math.cos(a), n = Math.sin(a), P = l => l.map(([u, v]) => [x + u * c - v * n, y + u * n + v * c]), j = 34 * jaw * R, low = l => P(l.map(([u, v]) => { const U = u + 3, V = v - 1; return [-3 + U * Math.cos(j) - V * Math.sin(j), 1 + U * Math.sin(j) + V * Math.cos(j)] }))
  if (jaw > .1) s.poly([...P([[-2, 0], [5, -1]]), ...low([[6, 2], [-1, 2]])], M.throat, {flat: true, lift: -1})
  s.group(() => { s.poly(P([[-1.6, -4.6], [-7.6, -8], [-7, -5], [-3, -2]]), M.claw, {puff: 2, lift: .4}); s.poly(low([[-3.4, 1], [7.4, 1], [7, 3.8], [1, 4.8], [-3.4, 3.8]]), M.bone, {puff: 2, lift: -3}); s.poly(P([[-4, -3], [-1.6, -5.8], [2, -5.2], [4.6, -4], [7.6, -3.6], [7.8, -.6], [-4, 1]]), M.bone, {puff: 2, lift: -1.8}) }, M.rim, -1)
  s.poly(P([[2.4, -.8], [8, -.8], [8, 1.2], [2.4, 1.2]]), M.dark, {flat: true}); s.dot(...P([[-.4, -3.4]])[0], M.eye, 1 + lit, 2, 2); for (const u of [6.4, 3.4]) s.dot(...P([[u, -.8]])[0], M.white, 1, 1, 2)
}
// A wing that isn't folded yet, in the way a bat has them: out from the shoulder, forward to the claw, and from there three fingers back with the skin between them.
// d: -1 the one that ends as the hammer, 1 the one that ends as the grip. k: 1 thrown open, 0 folded in
function wing(s, d, k) {
  const big = d < 0 ? .8 : 1, g = k * big, S = [0, d < 0 ? -13 : 3], P = (x, y) => [S[0] + x * g, S[1] + d * y * g], E = P(-5, 11), H = P(7, 21), T = [P(-3, 37), P(-15, 31), P(-20, 18)], root = [S[0] - 9 * g, S[1] + d * 5 * g], dip = (a, b) => two(two(a, b, .5), H, .3)
  s.group(() => { s.poly([S, E, H, T[0], dip(T[0], T[1]), T[1], dip(T[1], T[2]), T[2], two(two(T[2], root, .5), E, .4), root], M.lining, {puff: 3, lift: .6, tone: (x, y) => (grain(x >> 1, y >> 1) > .88 ? -2 : 0)}); for (const t of T) s.line([H, t], [2, 1], M.claw, {lift: -.8}); s.line([S, E], 4, M.claw, {lift: .2}); s.line([E, H], 3, M.claw, {lift: .6}); s.line([H, P(13, 23)], [2.6, 1], M.claw, {lift: 1.4}) }, M.rim, -.6)
}
// Swung out, and tipped so far that its back looks at us: six holes in a disc. open: 0 to 1 on its way out, load: how many are in
export const HOLES = (spin = 0) => Array.from({length: 6}, (_, i) => { const a = (i * 60 + spin * 60 - 90) * R; return [4.6 * Math.cos(a), 4.6 * Math.sin(a)] })
function cylinder(s, open, spin, load, lit) {
  const [x, y] = two([7, -9.6], DISC, clamp(open, 0, 1)), r = 7.4, ring = (cx, cy, r) => Array.from({length: 20}, (_, i) => [cx + r * Math.cos(i * Math.PI / 10), cy + r * Math.sin(i * Math.PI / 10)])
  s.group(() => { s.line([[14, -4], [x + 7, y - 4], [x + 4, y]], 2.4, M.claw, {lift: -.6}); s.poly(ring(x + 6, y - .6, r - .6), M.claw, {puff: 3, lift: -1.4}); s.poly([[x, y - r], [x + 6, y - r], [x + 6, y + r - 1], [x, y + r]], M.claw, {puff: 4, lift: -.6}) }, M.rim, -1)
  s.group(() => s.poly(ring(x, y, r), M.claw, {flat: true, lift: 1.6}), M.dark, 0)
  for (const [i, [a, b]] of HOLES(spin).entries()) { const [u, v] = s.map([x + a, y + b]), U = Math.round(u) - 1, V = Math.round(v) - 1; for (let p = 0; p < 3; p++) for (let q = 0; q < 3; q++) if (i < load) s.put(U + p, V + q, p === 1 && q === 1 ? M.ember : M.eye, 0, 0, p === 1 && q === 1 ? 2 : -1.6); else s.put(U + p, V + q, M.dark, 0, 0, 0) }
  s.dot(x, y, M.dark, 1, 1, 1)
}
