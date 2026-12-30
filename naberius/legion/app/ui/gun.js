// What the ring turns into when somebody has been a nuisance for too long: the bat once more, but this time it ends as a revolver, and a heavy one.
// Nothing of it is new: the tail stays wound round his arm, the wings are folded into hammer and grip, the ribs have closed to a cylinder, the spine is the barrel, and the skull lies flat on the end of that, one jaw above and one below.
// Everything here is measured from the middle of his fist, the barrel to the right and level, up is minus; then it's turned to where he points it. The whole arm is drawn turned over in the picture, as in naberius.js.
import {MAT as M, Sheet, grain} from "./paint.js"
import {arm, hand, solid} from "./naberius.js"
import {SIGN} from "./staff.js"
import {winds} from "./winds.js"
const R = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k, two = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const WRIST = [-14, 3], MOUTH = [42, -12], DISC = [11, 9.4], AIM = 63.4          // where his wrist is, where the shot comes out, the middle of the cylinder when it's out. AIM: two up and one across, so the edges have even steps
export const turned = ([x, y], aim) => { const a = -aim * R, c = Math.cos(a), n = Math.sin(a); return [x * c - y * n, x * n + y * c] }
export const fist = ([x, y], aim) => { const [a, b] = turned(WRIST, aim); return [Math.round(x - a), Math.round(y - b)] }          // the middle of his fist, from his wrist
// How it stands. neck: how much of the barrel is out, bent: how it still writhes (above 0 like a hook, backwards), skin: how much of it is still black, from the ribs to the snout. ribs, wings, jaw: how far they're open, tail: how many turns are on his arm, hurt: his claws are thrown open
export function armed({elbow, wrist, aim = AIM, cock = 0, spin = 0, lit = 0, blow = 0, stir = 0, open = 0, load = 0, neck = 1, bent = 0, skin = 0, ribs = 0, wings = 0, jaw = 0, tail = 3, hurt = 0} = {}) {
  const s = arm({elbow, wrist, what: "gun"}), [X, Y] = fist(wrist, aim), h = hand(s, X, Y, false, -aim), hot = Math.max(lit, hurt), red = hot > .1 ? M.ember : M.eye, glow = hot > .1 ? -.6 + 2.4 * clamp(hot, 0, 1) : -1.6, out = open >= 1, pain = hurt > .5
  const at = f => { s.turn(0, 0, -aim, 1, X, Y); try { f() } finally { s.straight() } }
  winds(s, elbow, wrist, tail)
  if (wings > .05) at(() => wing(s, -1, wings))          // the one beyond, which ends as the hammer
  // Its spine: bone after bone, from the ribs to the skull. As long as it writhes it isn't straight
  const L = 27 * neck, way = Array.from({length: 13}, (_, i) => { const u = i / 12, b = bent * 1.5 * u; return [14 + L * (Math.abs(b) < .01 ? u : Math.sin(b) / b * u), -12 - (Math.abs(b) < .01 ? 0 : (1 - Math.cos(b)) / b * L * u)] })
  const on = (u, v) => { const f = clamp(u, 0, 1) * 12, i = Math.min(11, Math.floor(f)), [x, y] = two(way[i], way[i + 1], f - i), a = Math.atan2(way[i + 1][1] - way[i][1], way[i + 1][0] - way[i][0]); return [x - Math.sin(a) * v, y + Math.cos(a) * v] }
  at(() => {
    // ---- the grip: the other wing, folded and wound round tight. Dark red skin, its bones in it, and at the lower end the claw
    s.group(() => { s.poly([[-7, -8], [3, -8], [3.8, 2], [1.8, 13], [.2, 22], [-10.6, 21.4], [-9.6, 12], [-7, 2]], M.lining, {puff: 3, lift: 1.6}); for (const p of [[[-1, -4], [-1.6, 9], [-4, 20]], [[2, -4], [1.6, 7], [-1.4, 20]]]) s.line(p, 1, M.batArm, {lift: .4}); s.poly([[-11.4, 20], [-.4, 20.6], [.2, 23], [-4.6, 25], [-12.4, 23.8]], M.claw, {puff: 2, lift: -1}) }, M.rim, -1)
    if (!out && wings < .4) s.group(() => s.line([[1.6, 0], [2.6, 5.4], [6, 8.6], [11, 7.6], [13.6, 3], [14, -1]], 1.8, M.claw, {lift: 0}), M.rim, -1)          // the guard
  })
  if (!pain) { if (!out) h.finger([[1, 3.4], [4.4, 1.8], [7.6, 3.2], [9.6, 5.4]], 4, {across: true}); else h.finger([[-2, .6], [4, -.6], [9, -.4], [14, 1]], 4, {across: true}) }
  at(() => {
    if (!out && wings < .4) s.line([[7, -1], [6.8, 2], [8, 4]], 1.4, M.claw, {lift: 1.4})
    const c = 34 * cock * R, k = p => p.map(([x, y]) => { const a = x + 3, b = y + 9; return [-3 + a * Math.cos(-c) - b * Math.sin(-c), -9 + a * Math.sin(-c) + b * Math.cos(-c)] })
    s.group(() => {
      // the hammer: the claw at a wing's wrist. The frame behind the ribs
      if (wings < .6) s.poly(k([[-4.4, -8], [-1, -8], [-.6, -14], [-2.4, -17], [-5, -19.4], [-9, -20.4], [-6.4, -17.4], [-5, -13]]), M.claw, {puff: 2, lift: 1})
      s.poly([[-5, -15], [-1, -16.4], [1.4, -16.4], [1.4, -1], [13, -1], [13.6, -3], [14.6, -3], [15, 0], [0, 1.4], [-4, 0], [-6, -7]], M.claw, {puff: 2.4, lift: 0}); s.poly([[12.8, -16.4], [16, -16.4], [16, -2], [12.8, -1]], M.claw, {puff: 2, lift: .4})
      if (neck > .1) s.poly([...way.map((_, i) => on(i / 12, -4.2)), ...way.map((_, i) => on(1 - i / 12, 3.2))], M.claw, {puff: 2.6, lift: .2})
    }, M.rim, -.8)
    // the barrel: as thick at the frame as at its mouth. Above it runs a lighter edge, below it's dark, and between two bones there's a red seam, and one sign in each
    if (neck > .1) { s.line(way.map((_, i) => on(i / 12, -3.4)), 1, M.claw, {lift: 1.6}); s.line(way.map((_, i) => on(i / 12, 2.6)), 1, M.claw, {lift: -2.4}); for (const u of [.06, .27, .48]) { s.line([on(u, -3), on(u, 2.4)], 1, M.claw, {lift: -3.6}); s.line([on(u + .045, -3), on(u + .045, 2)], 1, M.claw, {lift: 1.8}) } if (neck > .8) for (const [j, u] of [.165, .375].entries()) for (const p of SEAMS[j]) s.line(p.map(([a, b]) => on(u + a / 27, b - .4)), 1, red, {lift: glow}) }
    if (!open) {          // ---- the cylinder: his ribs, closed round what's in there. It comes out below, never above the strap
      s.group(() => { s.poly([[2.6, -15], [11.4, -15], [13, -13], [13, -2.6], [11.4, -.2], [2.6, -.2], [1.2, -2.6], [1.2, -13]], M.claw, {puff: 6, lift: 1.2}) }, M.dark, 0)
      for (let i = 0; i < 6; i++) { const a = (i * 60 + spin * 60 + 90) * R, y = -7.8 - 6.8 * Math.cos(a), f = Math.sin(a); if (f < .3) continue; s.line([[2.6, y - 2.6 * f], [12.4, y - 2.6 * f]], 1, M.claw, {lift: -3.4}); carved(s, i, [7, y], f, red, glow) }
      if (ribs > .05) for (const d of [-1, 1]) for (const [i, x] of [3, 7, 11].entries()) { const r = ribs * (1 - .12 * i), y0 = -8 + d * 7; s.group(() => s.line([[x, y0], [x + 5 * r, y0 + d * 6 * r], [x + 11 * r, y0 + d * 6 * r], [x + 15 * r, y0 + d * 2 * r]], [2.6, 2.2, 1.6, 1], M.claw, {lift: .8}), M.dark, 0) }
    }
    s.poly([[-1, -16.4], [15, -16.4], [15, -14.2], [0, -14.2]], M.claw, {puff: 1.6, lift: 1.4})          // the strap, in one line with the barrel
    // what's still black of it tears open from the snout back to the ribs, and hangs in rags where it stops
    if (skin > .05 && neck > .1) { s.group(() => s.poly([...way.map((_, i) => on(i / 12 * skin, -4.6 - (i % 3 === 1 ? .8 : 0))), ...way.map((_, i) => on((1 - i / 12) * skin, 4 + (i % 3 === 1 ? .8 : 0)))], M.bat, {puff: 3, lift: .4}), M.batRim, -.6); if (skin < .95) s.line([on(skin, -5), on(skin + .06, -2.4), on(skin - .04, 0), on(skin + .05, 2.4), on(skin, 4.6)], 1.8, M.tongue, {lift: 1.4}) }
    if (neck > .1) skull(s, on, jaw, red, glow, skin > .9, clamp(hurt, 0, 1))
  })
  if (wings > .05) at(() => wing(s, 1, wings))
  // ---- his hand. It's one mass: the root of the thumb covers the back of the grip and goes over into the wrist, the thumb grows out of it and lies along the frame, and the other three come round from behind, their claws in the red skin
  if (pain) solid(s, 1, () => { palm(h); for (const [i, f] of [[[-1, 2], [6, 3], [12, 1], [19, -1]], [[-3, 7], [5, 11], [11, 14], [17, 19]], [[-6, 12], [-2, 18], [1, 23], [3, 30]]].entries()) h.finger(f, i > 1 ? 4 : 5, {across: i < 2}); h.finger([[-8, -5], [-9, -11], [-8, -16], [-3, -21]], 5) }, {gap: 2})
  else {
    const F = [[9, 5.4], [8.2, 11], [6.6, 16.4]]; solid(s, 1, () => { for (const [x, y] of F) h.finger([[x, y], [x - 4, y - .6], [x - 9.4, y + .4]], 4, {across: true, claw: false}) }, {gap: 5, up: true})
    at(() => { for (const [x, y] of F) { s.poly([[x - 9, y - 1.8], [x - 11, y - 1.4], [x - 13.4, y + 1.4], [x - 10.6, y + 1.8], [x - 9, y + 1.8]], M.claw, {puff: 1.4, lift: 1.6}); s.line([[x - 9, y + 2.6], [x - 12.6, y + 2.4]], 1, M.dark, {flat: true, lift: 0}) } })          // each claw at the end of its own finger
    solid(s, 1, () => { palm(h); h.finger([[-10, -4.4], [-1, -4.8], [5.6, -2.6], [10.4, 2.8]], 6, {across: true}); h.knuckle(-1, -5) }, {gap: 1, open: 2}); h.seam([[2, .4], [-3, .2], [-5.8, 2.4], [-6.4, 6], [-7.6, 11], [-9.6, 14.6]])
  }
  if (open) at(() => cylinder(s, open, spin, load, red, glow))
  if (!wings) for (const [i, w] of WISPS.entries()) wisp(s, turned(w.at, aim).map((v, k) => v + [X, Y][k]), w, i, blow, stir, lit)
  return s
}
const palm = h => { h.plane([[-20, -2.4], [-15, -5.6], [-10, -9], [-4, -9.8], [0, -7], [-1.4, -3], [-5, -.6], [-6.8, 5], [-8, 11], [-10.4, 14.6], [-14.6, 13], [-20, 9]]); h.plane([[-15, -4], [-9.6, -7.6], [-4, -8], [-5, -3.4], [-8.6, 1], [-13, 3]], 2); h.plane([[-20, 6], [-14, 8], [-10.6, 8], [-8, 9], [-10.4, 14.6], [-14.6, 13], [-20, 9]], -1.4); h.seam([[-9.4, 1.4], [-11.4, 5], [-11.6, 9]]); h.seam([[-16.6, -1], [-17, 5]]) }
// The skull on the end of the barrel. The barrel goes on through it nearly to the teeth, with the hole at its end, so also with its jaw down it stays a barrel: the upper jaw lies on it in one line and never moves, only the lower one drops.
// jaw: 0 shut to 1 down. wild: as long as it's still the animal, it tears open both. black: its skin is still on it, and its ears
function skull(s, on, jaw, red, glow, black, wild) {
  const hinge = [30.4, -12], put = (deg, l) => l.map(([x, y]) => { const c = Math.cos(deg * R), n = Math.sin(deg * R), a = x - hinge[0], b = y - hinge[1], X = hinge[0] + a * c - b * n, Y = hinge[1] + a * n + b * c, u = (X - 14) / 27, v = Y + 12; if (u <= 1) return on(u, v); const [e, f] = on(1, v), [g, h] = on(.96, v), m = Math.hypot(e - g, f - h) || 1; return [e + (e - g) / m * (X - 41), f + (f - h) / m * (X - 41)] }), up = -26 * jaw * wild, low = (24 + 8 * wild) * jaw, of = black ? M.bat : M.bone, dim = black ? .4 : -1.6
  const sinks = p => p.map(([x, y]) => [x, y + 2.8 * jaw * (1 - wild)]), under = () => { s.group(() => s.poly(put(low, sinks([[28.6, -11.4], [33, -11.6], [42.6, -11.6], [42.6, -8.4], [35, -7], [29, -7.6]])), of, {puff: 2, lift: dim - .8}), M.rim, -1); for (const x of jaw > .3 ? [41.4, 37.6, 33.8] : []) s.line(put(low, sinks([[x, -11.8], [x, -13.6]])), 1, M.white, {flat: true, lift: .6}) }
  if (jaw > .15) { s.poly([...put(up, [[29, -12.6], [42, -12.6]]), ...put(low, sinks([[41, -10.4], [29, -10.4]]))], M.throat, {flat: true, lift: -2.4}); under() }
  if (wild < .6) { const q = 40.4 - 7 * clamp(wild * 2, 0, 1); s.poly(put(0, [[28, -14.4], [q, -14.4], [q, -8.6], [28, -8.6]]), M.claw, {flat: true, lift: 1}); s.line(put(0, [[29, -9.2], [q - .4, -9.2]]), 1, M.claw, {lift: -2.6}); s.poly(put(0, [[q - 2, -12.8], [q + .2, -12.8], [q + .2, -9.8], [q - 2, -9.8]]), M.dark, {flat: true, lift: -2}); s.line(put(0, [[q + .8, -13.4], [q + .8, -9]]), 1, M.claw, {lift: 1.8}) }
  if (jaw <= .15) under()
  s.group(() => {
    if (black) for (const x of [0, 4]) { s.poly(put(up, [[26 + x, -14], [20 + x, -24], [19 + x, -30], [26 + x, -26], [32 + x, -16]]), M.bat, {puff: 2, lift: .6}); s.poly(put(up, [[26.6 + x, -16], [21.6 + x, -24], [21 + x, -27], [25.6 + x, -24], [29.6 + x, -17]]), M.batEar, {flat: true}) } else s.poly(put(up, [[28, -15], [25, -20], [31.6, -16.8]]), M.claw, {puff: 2, lift: .6})          // one ear is the sight
    s.poly(put(up, [[27.4, -12.4 - low / 24 * (1 - wild)], [28, -15.4], [31.6, -17.4], [36, -17], [42.6, -16.4], [42.6, -12.4 - low / 24 * (1 - wild)]]), of, {puff: 2, lift: dim})
  }, M.rim, -1)
  // where they meet, and the teeth right across it: shut it's one block, however he holds it
  if (jaw <= .15) s.line(put(0, [[31, -12], [42, -12]]), 1, M.dark, {flat: true, lift: 0}); for (const x of jaw <= .15 || wild > .5 ? [41.4, 38.4, 35.4] : []) s.line(put(up, [[x, -13], [x - .4, jaw > .15 ? -11.4 : -10.6]]), 1.2, M.white, {flat: true, lift: .4})
  s.dot(...put(up, [[31.4, -15.2]])[0], black ? M.eye : red, black ? 1 : glow + .8, 2, 2); s.dot(...put(up, [[40.4, -15.2]])[0], M.dark, 0, 1, 1)
}
// What's carved into it, along the barrel and as deep as the light: a cylinder has room for three signs on the side that one sees. f: how much it looks at us
const SEAMS = [[[[-1.6, -1.6], [1.6, 1.6]], [[1.6, -1.6], [-1.6, 1.6]]], [[[0, -2], [0, 2]], [[-1.8, 0], [1.8, 0]]]]
const CARVED = [[[[-3.4, 0], [3.4, 0]], [[0, -2.4], [0, 2.4]]], [[[-3, 2.2], [0, -2.4], [3, 2.2], [-3, 2.2]]], [[[-3.4, -2.2], [-.6, 0], [-3.4, 2.2]], [[-.6, 0], [3.6, 0]]], [[[-3.4, 0], [3.4, 0]], [[-1.6, -2.2], [-1.6, 2.2]], [[1.8, -2.2], [1.8, 2.2]]], [[[-3, -2.2], [3, 2.2]], [[-3, 2.2], [3, -2.2]]], [[[-3.4, 2], [-1.2, -2.2], [1.2, 2], [3.4, -2.2]]]]
function carved(s, i, [x, y], f, m, l) { if (f < .75) { s.line([[x - 2.6, y], [x + 2.6, y]], 1, m, {lift: l - 1}); return } for (const p of CARVED[i % 6]) s.line(p.map(([a, b]) => [x + a, y + b]), 1, m, {lift: l}) }
// The papers have come along from the staff. They hang from the butt, and hang down however he holds it. blow: how far they stream away from him, stir: the draught in them
const WISPS = [{at: [-10.6, 22.6], thread: 3, long: 15, sign: 0, off: -9}, {at: [-5.6, 24.4], thread: 5, long: 12, sign: 2, off: 6}]
function wisp(s, [x, y], {thread, long, sign, off}, i, blow, stir, lit) {
  let a = (90 - off - blow * (78 - 26 * i) + 7 * Math.sin(stir * Math.PI / 2 + i * 2)) * R; for (let j = 0; j < thread; j++) { s.dot(x, y, M.stick, .4); x += Math.cos(a); y += Math.sin(a) }
  s.group(() => { for (let j = 0; j < long; j += .45) { const nx = -Math.sin(a), ny = Math.cos(a); for (let c = 0; c < 5; c += .45) { const C = Math.floor(c), r = Math.floor(j), edge = C === 0 || C === 4; if (r > long - 3 && grain(C + 5 * i, 3) * 3 < r - long + 3) continue; const f = (SIGN[sign][r - 2] || "")[C - 1] === "#"; s.put(Math.floor(x + nx * (c - 2)) + s.ox, Math.floor(y + ny * (c - 2)) + s.oy, f ? M.eye : M.tome, 0, 0, f ? -1 + 2.4 * lit : edge ? 1.6 : .4) } x += Math.cos(a) * .45; y += Math.sin(a) * .45; a += (i ? -1 : 1) * .02 * Math.sin(j * .5 + stir * Math.PI / 2) * (1 + 3 * blow) } }, M.rim, -2)
}
// A wing that isn't folded yet: bent at its elbow and laid back along his wrist, three fingers with the skin between them. d: -1 the one that ends as the hammer, 1 the one that ends as the grip. k: 1 half open, 0 folded in
function wing(s, d, k) {
  const g = k * (d < 0 ? .85 : 1), S = [-1, d < 0 ? -13 : 3], P = (x, y) => [S[0] + x * g, S[1] + d * y * g], E = P(7, 11), H = P(-3, 19), T = [P(-19, 24), P(-24, 14), P(-20, 4)], dip = (a, b) => two(two(a, b, .5), H, .3)
  s.group(() => { s.poly([S, E, H, T[0], dip(T[0], T[1]), T[1], dip(T[1], T[2]), T[2], two(two(T[2], S, .5), E, .3)], M.lining, {puff: 3, lift: .8, tone: (x, y) => (grain(x >> 1, y >> 1) > .88 ? -2 : 0)}); for (const t of T) s.line([H, t], [2, 1], M.batArm, {lift: .4}); s.line([S, E], 4, M.batArm, {lift: .8}); s.line([E, H], 3.4, M.batArm, {lift: 1}); s.line([H, P(1, 25)], [2.6, 1], M.claw, {lift: .6}) }, M.batRim, -.4)
}
// Swung out, and tipped so far that its back looks at us: six holes in a disc. open: 0 to 1 on its way out, load: how many are in
export const HOLES = (spin = 0) => Array.from({length: 6}, (_, i) => { const a = (i * 60 + spin * 60 - 90) * R; return [4.6 * Math.cos(a), 4.6 * Math.sin(a)] })
function cylinder(s, open, spin, load, red, glow) {
  const [x, y] = two([7, -8], DISC, clamp(open, 0, 1)), r = 7.4, ring = (cx, cy, r) => Array.from({length: 20}, (_, i) => [cx + r * Math.cos(i * Math.PI / 10), cy + r * Math.sin(i * Math.PI / 10)])
  s.group(() => { s.line([[14, -4], [x + 7, y - 4], [x + 4, y]], 2.4, M.claw, {lift: -.6}); s.poly(ring(x + 6, y - .6, r - .6), M.claw, {puff: 3, lift: -1.4}); s.poly([[x, y - r], [x + 6, y - r], [x + 6, y + r - 1], [x, y + r]], M.claw, {puff: 4, lift: -.6}) }, M.rim, -1)
  s.group(() => s.poly(ring(x, y, r), M.claw, {flat: true, lift: 1.6}), M.dark, 0)
  for (const [i, [a, b]] of HOLES(spin).entries()) { const [u, v] = s.map([x + a, y + b]), U = Math.round(u) - 1, V = Math.round(v) - 1; for (let p = 0; p < 3; p++) for (let q = 0; q < 3; q++) if (i < load) s.put(U + p, V + q, p === 1 && q === 1 ? M.ember : M.eye, 0, 0, p === 1 && q === 1 ? 2 : -1.6); else s.put(U + p, V + q, M.dark, 0, 0, 0) }
  s.dot(x, y, M.dark, 1, 1, 1)
}
