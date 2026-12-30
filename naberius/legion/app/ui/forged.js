// How the ring becomes his gun: the creature gets out of it, he catches it by the back, and blow by blow it's forced into a revolver. First its spine becomes the grip, then its wing is torn out straight, the barrel comes out through its palm, the drum bursts its chest open, and last its face comes off its skull.
// forging() draws one moment of it, in the gun's own places (smith.js, shape), so it holds for every length: in its last one it IS the gun, dot for dot. forges() is what the room does with it.
// The gun is slim and smaller than the body that goes into it, so nothing of it simply shrinks: the barrel grows inside its arm, snaps a finger on its way out, and strips the flesh back over itself in folds; its neck is pushed together into folds, and its head, whole the longest, is hauled down blow by blow
// Learned: a change hurts when it comes in stages, one part of the body after the other, each with a rest in which one sees it tremble; what is torn open is torn open by something that wants out (the notes on the revolver, "The body that becomes the gun" and "A body forced into something too small for it")
import {MAT as M, Sheet, smooth} from "./paint.js"
import {parts, shape, FIST, TONES} from "./smith.js"
import {GUN, SIZE} from "./wretch.js"
import {grasp, wristAt, cuffAt, bent, through, BACK} from "./grasp.js"
const {R, HINGE, pen, done, moved, shaft, back2, barrel2, mouth2, drum2, stone2, TALONS, claws2, elbow2, skull2} = parts
const lerp = (a, b, k) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const mix = (a, b, k) => Object.fromEntries(Object.keys(a).map(n => [n, lerp(a[n], b[n], k)]))
// ---- its hide: black, a pale line round it, one plane towards the light, ridges only where a bone is under it. Its head is a step lighter than his own fur, or it's lost before his breast. Everything of its body is as large as his hand wants it: the fist is wider than its chest, and only head, wings and feet stand out of it
const pelt = (p, q, planes = [], own = "P1") => { p.l("H1", [...q, q[0]], 2); p.p(own, q); for (const [t, v] of planes) p.p(t, v) }
const limb = (p, q, w, end = w, sm = 4) => { p.l("H1", q, w + 2, end + 2, sm); p.l("P1", q, w, end, sm); if (w > 3) p.l("P2", moved(q, -.4, -.7), w * .5, Math.max(1, end * .5), sm) }
//   taut: stretched so far that the light comes through it
//   a wing. S, E, W: shoulder, elbow, wrist. F: its fingers, each a line of five places. hip: where its skin ends. skin: 1 whole, 0 torn to rags
const web = (p, {S, E, W, F, hip, skin = 1, taut = 0}) => {
  if (skin <= 0) return; const dip = (a, b, k) => [lerp((a[0] + b[0]) / 2, W[0], k), lerp((a[1] + b[1]) / 2, W[1], k)], all = [...F.map(f => f.at(-1)), hip], k = .24 + .5 * (1 - skin)
  for (let i = 0; i < all.length - 1; i++) { const a = all[i], b = all[i + 1]; if (skin < .6) { for (const [u, v, d] of [[a, b, i % 2 ? 1 : .7], [b, a, i % 2 ? .6 : 1]]) { const N = (x, y) => lerp(lerp(W, u, x), lerp(W, v, x), y), q = [N(.2, 0), N(.94, 0), N(.8, .1 * d), N(.86, .3 * d), N(.62, .16 * d), N(.6, .4 * d), N(.4, .2 * d), N(.3, .5)]; p.l("K", [...q, q[0]], 1.6); p.p("M0", q); p.p("M1", [N(.2, 0), N(.9, 0), N(.6, .1 * d), N(.3, .24)]) } continue } p.l("H1", [a, dip(a, b, k * .8), dip(a, b, k), b], 2); p.p(taut ? "M1" : "M0", [W, a, dip(a, b, k * .8), dip(a, b, k), b, ...(i === all.length - 2 ? [S, E] : [])]); p.p(taut ? "M2" : "M1", [W, lerp(W, a, .86), dip(lerp(W, a, .8), lerp(W, b, .8), k), lerp(W, b, .2)]) }
}
//   bare: 1 when the skin is off them, then they're bone, and as bone they stay on the gun
const fingers = (p, F, bare) => { for (const f of F) {
  if (!bare) { p.l("K", f, 3.2, 2.4, 3); p.l("P3", f, 1.6, 1, 3); continue } p.l("K", f, 2.4, 2, 4); p.l("C1", f, 1.2, 1, 4) } }
//   and when steel has gone through its hand: three large bones, the middle one snapped, and behind them one red surface. Nothing small. k: 1 they stand out, 0 they lie round the stone
const shard = (p, [x, y], [u, v], w) => { const l = Math.hypot(u - x, v - y) || 1, e = (u - x) / l, n = (v - y) / l, G = q => q.map(([d, h]) => [x + e * d - n * h, y + n * d + e * h]); p.p("K", G([[-2, -w - 1.6], [3, -w - 2.4], [4.6, -w * .7 - 1], [l + 2.4, -1], [l + 2.4, 1], [2, w + 1.6], [-2, w + 1.2]])); p.p("C1", G([[-1, -w], [2.4, -w - 1.2], [3.8, -w * .7], [l + .6, -.6], [l + .6, .4], [1.4, w], [-1, w * .6]])); p.p("C2", G([[-1, -w], [2.4, -w - 1.2], [3.8, -w * .7], [l * .4, -.6], [0, 0]])) }
//   its hand is a third smaller than his and thin, and the pull has skinned it: red flesh, sinews and claws. His are black, so nobody can take it for one of his
const digits = (p, G) => {
  for (const {q, tip} of G) { p.l("H1", q, 5, 4.4); p.l("H1", [q[2], tip], 4, 2.4) } for (const {q, tip} of G) { p.l("K", q, 3.8, 3.2); p.l("K", [q[2], tip], 3.2, 2) }
  for (const {q, tip} of G) { p.l("M1", q, 2.4, 1.8); p.l("M2", moved(q, -.4, 0), 1.2, 1); p.l("C1", [q[2], tip], 1.8, 1) }
}
const back_ = (p, palm, light, G) => { p.l("H1", [...palm, palm[0]], 3); digits(p, G); p.l("K", [...palm, palm[0]], 1.6); p.p("M1", palm); p.p("M2", light); for (const {q} of G) p.l("T1", [lerp(q[0], light[0], .7), q[0], lerp(q[0], q[1], .6)], 1) }
//   the hand itself, in the moment the barrel goes through its palm: it hangs on the steel like a glove on a stick, the back of it towards us, its fingers straight down side by side. n: 0 spread as it was, 1 broken. sway: they swing
const broken = (p, [x, y], n, sway = 0) => {
  const at = ([u, v]) => [x - 1 + u, y + v]
  const G = [[[3.6, 4.4], [5.8, 9], [6.4, 13.4], [6, 1]], [[1.2, 5.4], [1.8, 11], [2, 16.6], [-2, 3]], [[-1.6, 5.4], [-2.4, 10.6], [-2.6, 15], [-6, -4]], [[-3.8, 3.4], [-7, 6.2], [-7.4, 11.4], [-5, -13]]].map(([a, b, c, far]) => { const e = [lerp(c[0] + far[0], c[0], n) + .7 * sway * n, lerp(c[1] + far[1], c[1], n)], m = lerp(lerp(a, e, .5), b, n), l = Math.hypot(e[0] - m[0], e[1] - m[1]) || 1; return {q: [a, m, e].map(at), tip: at([e[0] + 3.4 * (e[0] - m[0]) / l, e[1] + 3.4 * (e[1] - m[1]) / l])} })
  back_(p, [[-3, -6], [2.6, -6.2], [4.6, -3.6], [4.8, 2.6], [3.6, 5.4], [-3, 5.6], [-4.4, 2]].map(at), [[1.4, -5], [3.6, -3], [3.6, 0], [1.6, 1]].map(at), G)
  p.p("K", [[-4.6, -5], [-1, -5], [.4, -2], [.4, 2.4], [-1, 4.6], [-4.8, 4.6]].map(at)); p.l("B2", [[-1, -5], [.4, -2], [.4, 2.4], [-1, 4.6]].map(at), 1)
}
//   the same hand while its arm is torn out: stretched as far as it goes, its four fingers spread with their claws, every one of them taut. F: the three fingers of the wing it was, the fourth lies between the last two
const splayed = (p, [x, y], [f, g, h]) => {
  const at = ([u, v]) => [x + u, y + v], near = ([u, v]) => [x + .8 * (u - x), y + .8 * (v - y)]
  const G = [[[-3, -3], f.at(-1)], [[-5, -1], g.at(-1)], [[-4.4, 1.6], [lerp(g.at(-1)[0], h.at(-1)[0], .45) - 2, lerp(g.at(-1)[1], h.at(-1)[1], .56)]], [[-2, 3.6], h.at(-1)]].map(([a, far]) => { const A = at(a), e = near(far), l = Math.hypot(e[0] - A[0], e[1] - A[1]) || 1, u = [(e[0] - A[0]) / l, (e[1] - A[1]) / l], d = e[1] < A[1] ? 1.2 : -1.2; return {q: [A, [lerp(A[0], e[0], .5) + d * u[1], lerp(A[1], e[1], .5) - d * u[0]], e], tip: [e[0] + 3.4 * u[0], e[1] + 3.4 * u[1]]} })
  back_(p, [[2.4, -3], [-1, -4.2], [-4.4, -3.4], [-5.8, -.6], [-5, 2.6], [-2, 4.4], [2, 3.6]].map(at), [[1, -2], [-1, -3.2], [-3.8, -2.6], [-3.4, .4]].map(at), G)
}
//   flesh: how much of it still sits on them, 1 to the claws, 0 nothing
const bones = (p, F, k, snap, flesh = 0) => {
  const [up, mid, low] = F, [x, y] = up[0], far = f => lerp(f[4], lerp(f[2], f[3], .3), k), A = far(up), B = far(low), M = lerp([x, y], A, .7), N = lerp([x, y], B, .7), C = [x - 4.6 * k - 1, y + 1]
  const q = [[x + 3, y - 3 - 2 * k], M, [M[0] + 1, M[1] + 3 * k], C, [N[0], N[1] - 3 * k], N, [x + 3, y + 3 + 2 * k]]; p.l("K", [...q, q[0]], 2.4); p.p("M1", q); p.p("M2", [q[0], lerp(q[0], M, .8), lerp(q[2], C, .3), [x + 1, y + 1]])
  shard(p, [x, y - 1], A, 1.5); shard(p, [x, y + 1], B, 1.5); if (flesh > 0) for (const e of [A, B]) { const m = lerp([x, y], e, .8 * flesh); p.l("K", [[x, y], m], 4.4, 3); p.l("M1", [[x, y], m], 3.4, 2); p.l("M2", [[x, y - .6], [m[0], m[1] - .4]], 1.4, 1) } if (snap && mid) { const [, a, c, , e] = mid; shard(p, [x, y], lerp(a, c, .4), 1.4); shard(p, [c[0] - .6, c[1] + 2.4], lerp(c, e, .95), 1.2) }
}
// ---- its head while it still has a face: few planes, one great mouth, one eye, the long ear. 0, 0 is the joint of the jaw, it looks to the left
//   b: a pen that has its place, its size and its tilt already. flat: one that has nothing of its own, for what lies between the two jaws
//   jaw: how far it screams, 0 to 1. eye: 0 gone out, 1 afraid, 2 rolled up, 3 pressed shut, for the moments right after a blow
const head = (b, flat, jaw = 1, eye = 1) => {
  const h = b.turned([0, 0], 20 * jaw, 1), j = b.turned([0, 0], -32 * jaw, 1), tooth = (p, x, y, w, l) => { p.p("K", [[x - w / 2 - 1, y], [x - .2, y + l + 1.2 * Math.sign(l)], [x + w / 2 + 1, y]]); p.p("C3", [[x - w / 2, y], [x - .2, y + l], [x + w / 2, y]]) }
  // the far ear, the throat, the tongue
  pelt(h, [[-7, -12], [-9.4, -22.6], [-6, -21], [0, -14]], [["M1", [[-6, -13], [-7.6, -20], [-2, -14.4]]]], "P2")
  flat.p("K", [j.at([-16, .4]), h.at([-16, -3]), h.at([1, -4]), j.at([2, 2])]); flat.p("B0", [j.at([-12, .6]), h.at([-11, -3]), h.at([0, -3]), j.at([0, 2])]); if (jaw > .3) { const T = [h.at([-1, 0]), j.at([-6, -1.4]), j.at([-11, -2]), j.at([-14.4, -4.4])]; flat.l("K", T, 4, 2.4, 4); flat.l("B1", T, 2.6, 1.2, 4) }
  // the lower jaw, long and thin, and at its end the longest tooth
  pelt(j, [[2, -1.4], [3.4, 2.6], [-1, 5.6], [-8, 5], [-15, 3.6], [-17.4, 1.6], [-16.4, -.4], [-9, .8], [-3, .8]], [["P3", [[0, 1], [-2, 3.6], [-9, 3.2], [-15.4, 1.8], [-9, 1.6], [-3, 1.8]]]], "P2"); tooth(j, -14.6, 0, 2.6, -5.4); tooth(j, -10.4, .6, 1.6, -2); tooth(j, -6.8, .8, 1.8, -2.8)
  // the head: the snout pulled up in two folds, a leaf of skin on the nose, the low brow, the round of the skull
  pelt(h, [[-17.6, -3], [-19.4, -5.6], [-17.6, -8], [-18.6, -12.4], [-14.4, -9.4], [-10, -10.4], [-6, -13.6], [0, -15.4], [5.6, -12.4], [7.4, -5.4], [4.6, 0], [0, 1.2], [-3, -2], [-9, -2.6]], [["P3", [[-18, -5.4], [-16.4, -7.8], [-10, -9], [-5.4, -12.4], [0, -14], [2.4, -12], [-2, -10.4], [-8, -6.6], [-14, -4.4]]]], "P2")
  for (const x of [-14.6, -11.4]) h.l("K", [[x, -8.8], [x + 1.2, -6], [x + .6, -3.4]], 1); h.r("K", -18, -7, -17, -6)
  h.l("B1", [[-16.6, -2.8], [-9, -2.2], [-3.4, -1.6]], 1.2); tooth(h, -14.8, -2.6, 2.8, 7); tooth(h, -11, -2.4, 1.6, 2); tooth(h, -7.4, -2, 2.2, 3.6)
  // its eye, torn open, and what runs out of it
  h.p("K", [[-9.4, -5], [-6.4, -9.4], [-.4, -10], [1.6, -6.4], [-2.4, -3.8]]); if (eye === 3) { h.p("P1", [[-9, -5.4], [-6.4, -9], [-.4, -9.6], [1.2, -6.4], [-2.4, -4.2]]); h.l("K", [[-8.8, -4.6], [-4.6, -5.8], [.8, -8.8]], 2, 1.2); h.l("K", [[-7.6, -8], [-3, -9.2]], 1) }
  else { h.p(eye ? "B2" : "B0", [[-8, -5.6], [-5.8, -8.2], [-1, -8.8], [.2, -6.4], [-2.8, -4.8]]); if (eye) { const [x, y] = eye > 1.5 ? [-2.6, -7.8] : [-4.6, -6.2]; h.r("K", x, y, x, y); h.r("C3", x + 1.6, y - .6, x + 1.6, y - .6) } }
  h.l("H1", [[-9.6, -8], [-5.6, -10.8], [.6, -11.6]], 1.4); h.l("B1", [[-6, -4], [-7, -1.6]], 1.2, 1)
  // the near ear: long, laid back, torn at its edge
  pelt(h, [[-.4, -13], [4, -23], [8.6, -29], [9, -23], [11, -21], [9.4, -17], [10.4, -13], [7.6, -7.4], [4.6, -7]], [["M1", [[2.6, -12.4], [5.6, -21.4], [7.4, -25], [7.4, -18], [8.4, -13], [6.4, -9]]], ["B1", [[4, -12], [6.4, -19.6], [6.6, -14], [6, -10.4]]]], "P2")
}
// ---- the body as it hangs in his fist: thin, every rib to be seen, a ruff at its neck. k: 0 broken off below his hand
const torso = (b, k = 1) => {
  pelt(b, k ? [[40, -8], [32, -7], [26, -2], [23.4, 4], [24.4, 10], [29, 14], [34, 15], [38, 24], [44, 34], [54, 34], [54, 18], [50, 2], [46, -5]] : [[40, -8], [32, -7], [26, -2], [23.4, 4], [24.4, 10], [29, 14], [33, 15.4], [36, 12], [39, 14], [42, 9], [46, 10], [47, -2]], [["P2", [[33, -6], [26.6, -1.4], [24.4, 4], [25.4, 9.4], [28.6, 12.6], [29, 5], [31.4, 0], [36, -4]]]])
  if (!k) b.l("B1", [[32.6, 14.8], [36, 11.4], [39, 13.2], [42, 8.4], [46, 9.4]], 1.4)
  for (const [x, y] of [[0, 0], [.4, 4.6], [1.8, 9]]) { const v = moved([[40, -1], [32, -3], [26, 1.6]], x, y); b.l("K", moved(v, 0, 1.5), 2, 1.2, 4); b.l("P3", v, 1.4, 1, 4) }
  for (const [x, y, u, v] of [[31, -8, 26, -2.4], [35, -9, 30.6, .4], [39, -9, 37, 1.6], [43, -8, 44, 1.4]]) { b.p("H1", [[x - 2.6, y], [u - .4, v + 1.4], [x + 3.4, y + 1]]); b.p("P2", [[x - 2, y], [u, v], [x + 2.8, y + .6]]) }
}
//   its legs kick apart, one drawn up and one stretched, and the tail hangs open between them: nothing of it may close to a circle, there is only one ring here
const legs = (b, k) => { if (k <= 0) return; const g = q => q.map(([x, y]) => [lerp(49, x, k), lerp(30, y, k)])
  limb(b, g([[49, 33], [51, 41], [49, 49], [51, 56], [55, 60]]), 2.4, 1, 5); for (const q of [[[52, 32], [60, 38], [62, 48]], [[46, 32], [36, 35], [33, 43]]]) { const v = g(q), [x, y] = v.at(-1); limb(b, v, 3.6, 2.4, 0); for (const [u, n] of [[-4, 2], [-1.6, 4.4], [1.4, 4]]) { b.l("K", [[x, y], [x + u, y + n]], 2.6, 1.6); b.l("C2", [[x, y], [x + u * .9, y + n * .9]], 1.2, 1) } } }
// ---- where its wings are while it lives
const ALIVE = {S: [31, 2], E: [20, 16], W: [8, 3], F: [[[8, 3], [5, -4], [1, -9], [-4, -13], [-8, -16]], [[8, 3], [2, 0], [-4, -2], [-10, -3], [-15, -2]], [[8, 3], [3, 6], [-1, 9], [-6, 12], [-10, 17]], [[8, 3], [7, 9], [6, 15], [6, 20], [7, 26]]], hip: [36, 21]}
const FAR = {S: [44, 0], E: [54, -7], W: [58, -20], F: [[[58, -20], [62, -26], [66, -30], [70, -33], [74, -35]], [[58, -20], [64, -22], [69, -23], [74, -22], [78, -20]], [[58, -20], [62, -16], [66, -11], [69, -6], [71, -1]], [[58, -20], [59, -13], [60, -7], [60, -2], [59, 4]]], hip: [51, 12]}, SHUT_ = {S: [44, 0], E: [47, -2], W: [48, -5], F: FAR.F.map(f => f.map(([x, y]) => [48 + (x - 58) * .1, -5 + (y + 20) * .1])), hip: [48, 4]}
//   drawn in before the pull, and the one picture in which its arm is longer than an arm can be
const DRAWN = {S: [31, 2], E: [23, 16], W: [15, 6], F: [[[15, 6], [11, 0], [8, -5], [6, -10], [5, -15]], [[15, 6], [9, 4], [4, 1], [-1, -3], [-4, -8]], [[15, 6], [10, 9], [5, 11], [0, 11], [-5, 9]], [[15, 6], [13, 12], [11, 18], [12, 23], [14, 28]]], hip: [36, 21]}
const LONGEST = {S: [31, 6], E: [9, 8], W: [-9, 2], F: [[[-9, 2], [-14, -4], [-19, -9], [-24, -13], [-28, -15]], [[-9, 2], [-16, -1], [-22, -2], [-28, -2], [-34, 0]], [[-9, 2], [-15, 5], [-21, 8], [-26, 12], [-30, 17]], [[-9, 2], [-12, 9], [-14, 15], [-14, 21], [-12, 27]]], hip: [30, 18]}
//   torn out: its fingers as seen from the wrist, three of them; the fourth has gone with the pull
const TORN = [[[0, 0], [-3, -6], [-7, -10], [-11, -12.6], [-15, -13]], [[0, 0], [-6, -2], [-11, -2.6], [-16, -1.4], [-20, 1]], [[0, 0], [-4, 6], [-8, 10], [-11, 15], [-12, 20]]]
// ---- how large it is, and what hangs on the gun. small: its body against the drawings above, about the middle of the grip, which stays where it is (at). head: where the joint of its jaw is while its neck is whole
//   claws: how its fingers lie when they've closed round the stone. taut: where its wrist is while the arm is pulled out along what's going to be the barrel. path: the way of the stone from its breast through the arm into the steel
const known = new Map(), small = .78, at = q => Array.isArray(q[0]) ? q.map(at) : [FIST[0] + small * (q[0] - FIST[0]), FIST[1] + small * (q[1] - FIST[1])], HEAD = at([33, -8]), fits = z => {
  if (known.has(z)) return known.get(z); const [S, E, W] = z.arm, gem = z.gem.slice(0, 2), [low, up] = TALONS(z), axis = (z.top + z.low) / 2, five = q => Array.from({length: 5}, (_, i) => { const v = i / 4 * (q.length - 1), n = Math.min(q.length - 2, Math.floor(v)); return lerp(q[n], q[n + 1], v - n) }), wing = w => ({S: at(w.S), E: at(w.E), W: at(w.W), F: w.F.map(at), hip: at(w.hip)})
  const o = {S, E, W, gem, axis, taut: [z.m + 11, axis], alive: wing(ALIVE), drawn: wing(DRAWN), longest: wing(LONGEST), claws: [five(up), null, five(low)], path: [at([27.4, 5]), [E[0] - 1, E[1] - 1], [W[0] + 1, W[1] - .6], [gem[0] + 2, gem[1] + 2], gem]}; known.set(z, o); return o
}
// ---- the parts in between
//   the barrel on its way out of its palm. out: by how many dots its mouth still lies back, upTo: where the flesh begins that still covers the rest of it
const comes = (s, z, out, upTo, has, fire) => {
  const t = new Sheet(s.w, s.h, s.ox, s.oy); t.s = s.s; t.m = s.m; const p = pen(t, HINGE, 0).turned([0, 0], 0, 1, [out, 0]); barrel2(p, z, {fire}, has); if (has.tube) mouth2(p, z); if (upTo < 99) { const [a, b, c, e, x, y] = t.m, det = a * e - b * c, d = new Uint32Array(t.data.buffer); for (let j = 0; j < t.h; j++) for (let i = 0; i < t.w; i++) if (d[j * t.w + i]) { const u = i + .5 - t.ox - x, v = j + .5 - t.oy - y; if ((e * u - c * v) / det > upTo + 1) d[j * t.w + i] = 0 } } s.lay(t, 0, 0)
}
//   its arm, pulled out straight along what's going to be the barrel: two bones and the sinews over them, the hide in shreds. thick: 0 as thin as an arm, 1 the barrel is in it, and the skin over it is ready to burst. back: how much of it has been stripped back, then it lies in folds, one behind the other
const sleeve = (b, z, {axis}, x0, thick, back) => {
  const x1 = z.drum[0] + 5, h = lerp(2.4, (z.low - z.top) / 2 + 1.6, thick), y = axis, l = x1 - x0, n = 3 + Math.round(2 * back), edge = d => Array.from({length: n * 2 + 1}, (_, i) => [x0 + l * i / n / 2, y + d * (h + (i % 2 ? 1.6 : 0) * back + (i ? 0 : .6))])
  const top = edge(-1), low = edge(1); pelt(b, [...top, ...[...low].reverse()], [["P2", [...top.map(([x, v]) => [x, v + .8]), ...[...top].reverse().map(([x, v]) => [x, v + 2.4])]]])
  // stripped back it lies in rolls, one before the other, each with its light and with red in the gap; as long as it's stretched there are only the sinews
  if (back > .3) { const H = h + 1.8 * back, q = [[-2.6, -1.16], [3, -.7], [-4, -.36], [2.4, -.06], [-3, .34], [3, .62], [-1.6, 1.2]].map(([u, v]) => [x0 + u, y + v * H]); b.p("K", [...q.map(([u, v]) => [u - 1.6, v]), [x1, y + H + 1], [x1, y - H - 1]]); b.p("M2", [...q, [x1, y + H], [x1, y - H]])
    for (const [u, v, e, f] of [[2, -.8, 9, -.5], [0, -.3, 7, -.1], [3, .2, 10, .3], [0, .5, 6, .8]]) b.l("K", [[x0 + u, y + v * H], [x0 + e, y + f * H]], 1.2, 1); for (const [u, v, e, f] of [[-1, -.94, 5, -.76], [-2, -.36, 4, -.24], [-1, .34, 5, .46], [5, -.4, 9, -.2]]) b.l("B2", [[x0 + u, y + v * H], [x0 + e, y + f * H]], 1.2, 1)
    const Q = [[1.4, -1.3], [-1.6, -.7], [1.2, -.4], [-2.6, .1], [.8, .4], [-1.8, .9], [1, 1.3]].map(([u, v]) => [lerp(x0, x1, .72) + u, y + v * H]); b.p("P2", [...Q, [x1 + 1, y + H + .6], [x1 + 1, y - H - .6]]); b.l("H1", Q, 1) }
  if (back < .3) { b.l("K", [[x0, y + 1], [x1, y + 1.6]], 2.4); b.l("D1", [[x0, y], [x1, y + .8]], 1.6); b.l("T1", [[x0, y - 1.6], [lerp(x0, x1, .5), y - 1], [x1, y - 1.4]], 1); if (thick) b.l("B1", [[x0 + 1, y + h * .5], [lerp(x0, x1, .7), y + h * .6]], 1.4, 1) }
  // where the steel comes out of it, it's torn, and it's red
  b.l("K", [[x0 - .6, y - h - .4], [x0 - 1.4, y], [x0 - .6, y + h + .4]], 2.6); b.l("B1", [[x0 + .2, y - h], [x0 - .6, y], [x0 + .2, y + h]], 1.6); b.l("B2", [[x0, y - h + 1], [x0 - .6, y - 1]], 1); if (thick) b.l("B1", [[x0 + 1, y + h], [x0 + 1, y + h + 4]], 1.4, 1)
}
//   something under its skin. The stone, wandering: it has the corners of what it's going to be, it's dark, and the sinews go over it, lifted. steel: 1 when it's under the barrel already, which rises over it and cracks. k: how large it is
const bulge = (b, k, [x, y], [u, v], steel) => {
  const l = Math.hypot(u, v) || 1, c = u / l, n = v / l, G = q => q.map(([p, s]) => [x + k * (p * c - s * n), y + k * (p * n + s * c)]), form = [[-7.6, 0], [-3.6, -4.4], [3.6, -4.8], [7.6, -.6], [3.4, 4.4], [-3.4, 4.2]]; b.p("K", G(form.map(([p, s]) => [p * 1.26, s * 1.36])))
  if (steel) { b.p("G2", G(form)); b.p("G3", G([form[0], form[1], form[2], [2, -1.6], [-3, -1]])); b.l("R2", G([[-7, .6], [-2, -.6], [2, 1], [7, -.4]]), 1); return }
  b.p("R0", G(form)); b.p("R1", G([form[0], form[1], form[2], [3, -1], [-3, .6]])); b.r("R3", ...G([[-1, -2.4]])[0], ...G([[-1, -2.4]])[0]); for (const s of [-2.6, 2.8]) b.l("T1", G([[-10, s * .7], [-3, s * 1.5], [3, s * 1.5], [10, s * .7]]), 1, 1, 4)
}
//   the stone in its breast while it's still the ring's: long, with hard edges, dull, and one of its own ribs lies across it
const jewel = b => {
  const at = q => moved(q, 27.4, 4.6); b.p("K", at([[-7, 1], [-4, -4], [2, -5.4], [6, -2], [4, 3.6], [-2, 5.4]])); b.p("R0", at([[-5.8, .8], [-3.4, -3], [1.6, -4.2], [4.8, -1.6], [3.2, 2.8], [-1.6, 4.2]])); b.p("R1", at([[-5.8, .8], [-3.4, -3], [1.6, -4.2], [2.8, -1.4], [-2, 1]])); b.p("R2", at([[-4, -1], [-3, -2.6], [1, -3.6], [1.4, -2.2], [-2, -.2]])); b.l("B1", at([[-5.4, 2.6], [-3, 5.4]]), 1.2, 1); shaft(b, at([[9, -2.6], [4, -3], [.4, -.4], [-1, 3.4]]), 1.8, 1.2, 4, ["D1", "D3"])
}
//   its backbone, bare, where it stands out under his fist: block, disc, block, each with its spur. bent: 1 as it was torn, 0 straight
const backbone = (b, bent) => {
  const P = lerp([[43.4, 13], [43.6, 16.6], [43.6, 20.2], [43.4, 23.6], [43.2, 27], [43, 30]], [[43.4, 13], [44.6, 18], [47.6, 22.6], [51.6, 25.6], [54.6, 30], [53.6, 35]], bent); b.l("K", P, 5, 3); b.l("B1", P, 3, 1.6)
  for (let i = 1; i < P.length; i++) { const [x, y] = P[i], [u, v] = P[i - 1], a = Math.atan2(y - v, x - u), c = Math.cos(a), n = Math.sin(a), k = .78 - .05 * i, G = q => q.map(([p, s]) => [x + k * (p * c + s * n), y + k * (p * n - s * c)]); b.p("K", G([[-2.6, -4], [2.6, -4], [2.8, 3.4], [4.6, 7.4], [-1, 5], [-2.6, 3.4]])); b.p("C1", G([[-1.6, -3], [1.6, -3], [1.8, 3.4], [3.2, 5.8], [-.6, 4], [-1.6, 3]])); b.p("C2", G([[-1.6, -3], [.4, -3], [.4, 3], [-1.6, 3]])) }
  for (const [u, v] of [[-2, 3.4], [.6, 5], [2.4, 3]]) b.l("B1", [P.at(-1), [P.at(-1)[0] + u, P.at(-1)[1] + v]], 1.4, 1)
}
//   one band of steel, biting
const clamp1 = b => { b.l("K", [[37.4, 28], [48, 24.6]], 4.4); b.l("G1", [[37.4, 28], [48, 24.6]], 2.6); b.l("G3", [[38, 27], [48, 23.8]], 1); b.l("B2", [[40, 29.6], [41, 32]], 1.2, 1) }
//   its heart while its chest stands open: long, flat, wet, and half of it under the torn edge above. No ball
const laid = (b, beat) => {
  const z = .74 + .1 * beat, G = q => q.map(([x, y]) => [30.4 + x * z, 5 + y * z]); b.p("M0", [[25, 0], [35, -3], [40, 8], [35, 13], [25, 12]]); b.p("K", G([[-9.4, 1.6], [-6, -2.8], [2, -3.8], [8.6, -2], [7, 3.4], [-1, 5.6], [-7, 5]])); b.p("B0", G([[-8, 1.6], [-5, -1.8], [2, -2.8], [7.2, -1.2], [5.8, 2.6], [-1, 4.4], [-6, 4]])); b.p("B1", G([[-7.4, 1.4], [-4.4, -.8], [2, -1.6], [4.6, .4], [-.6, 2.8], [-5, 2.8]])); b.l("E0", G([[-5.6, 1.6], [-1.4, .2], [2.6, -.2]]), 1.4 + beat, 1); b.p("K", [[24, -3], [38, -6], [38, 0], [32, .6], [28, 2], [24, 1]])
}
//   what presses against its ribs from inside, before they give way. k: 0 to 1
const presses = (b, k) => { pelt(b, [[33, -7], [26, -5 - k], [21 - 3 * k, 0], [18 - 4 * k, 6], [20 - 3 * k, 12], [26, 16], [33, 14], [36, 6]], [["P2", [[32, -5], [26, -3], [21 - 3 * k, 2], [19 - 3 * k, 6.6], [25, 5], [31, 0]]]]); for (const y of [0, 4.6, 9]) shaft(b, moved([[38, .6], [30, -2.4 - k], [23 - 3 * k, -1.4 - k], [18.4 - 4 * k, 2.4]], y * .1, y), 1.8, 1.2, 4, ["D0", "D2"]); b.l("B1", [[17 - 4 * k, 3], [18 - 4 * k, 7], [16.6 - 4 * k, 11]], 1.2, 1) }
//   its ribs, bent open like the fingers of a hand, up and over the barrel; below, where his finger lies in the ring, there's only one, and it's short. When they slam shut they break on the drum. k: 1 as wide as they go, 0 round the drum
const GATE = [[[[39, 9], [36, 10], [32, 10.6], [28, 10.4]], [[39, 9], [36.4, 12], [32.4, 14], [27, 13.6]]], [[[40, 6], [36, 5], [32, 5], [27.6, 6.4]], [[40, 6], [35, 2.4], [28, .6], [18, 1.4]]], [[[40, 3], [36, 1.4], [32, 1], [28, 2.6]], [[40, 3], [36, -3], [30, -6.4], [21, -6]]]]
const gate = (b, k) => { for (const [q, open] of k > .3 ? GATE.slice(1) : GATE) {
  const v = lerp(q, open, k), [x, y] = v.at(-1), [u, w] = v.at(-2), l = Math.hypot(x - u, y - w) || 1, e = (x - u) / l, n = (y - w) / l; shaft(b, v, 2, 1.4, 0, ["D1", "D3"]); b.p("K", [[x + 2.4 * n, y - 2.4 * e], [x + 3.6 * e, y + 3.6 * n], [x - 2 * n, y + 2 * e]]); b.p("C2", [[x + 1.2 * n, y - 1.2 * e], [x + 2.6 * e, y + 2.6 * n], [x - n, y + e]]); b.l("B1", [[x - 2 * e, y - 2 * n], [x, y]], 1.2, 1) } }
//   its chest when the drum has burst it: the hide thrown open upwards, its edge red. k: how far
const flaps = (b, z, k) => { for (const q of [[[38, -1], [34, -3 * k], [31, 0], [27, -1 - 4 * k], [26, 0], [20, -3 - 4 * k], [23, 1 - k], [30, 4]]]) { pelt(b, q); b.l("B1", [q[0], q.at(-1), q.at(-2)], 1.8, 1); b.l("B2", [q[0], q.at(-1)], 1) } }
//   its neck, pushed together between jaw and steel: folds across it, and a sinew that still pulls. k: how much of its length is gone
const folds = (b, [x, y], k) => { if (k < 0) { b.l("H1", [[x + 3, y + 1], [43, 8]], 6.4); b.l("P1", [[x + 3, y + 1], [43, 8]], 4.4); for (const d of [-1.4, 1.2]) { b.l("K", [[x + 3 + d, y + 1], [43 + d, 8]], 1.4); b.l("T1", [[x + 2.4 + d, y + 1], [42.4 + d, 8]], 1) } return } const A = [x + 2, y + 1], B = [43, 9], w = 5 + 2 * k; b.l("H1", [A, B], w + 2); b.l("P1", [A, B], w); for (let i = 0; i < 2; i++) { const v = (i + .7) / 2.4, X = lerp(A[0], B[0], v), Y = lerp(A[1], B[1], v); b.l("K", [[X - w / 2, Y + 1], [X, Y + 2], [X + w / 2, Y - .4]], 1.6); b.l("P3", [[X - w / 2, Y - .4], [X, Y + .6], [X + w / 2 - 1, Y - 1.6]], 1) } b.l("T1", [[x, y + 1], [38, 8]], 1.2) }
//   what flies off when it's torn: rags of hide, each turning. k: 0 just off, 1 gone
const rags = (b, [x, y], k, n, seed, [u, v]) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = seed + i * 2.4, r = (3.4 + 2.2 * (i % 3)) * (1 - .4 * k), d = 7 + 26 * k * (.6 + .3 * (i % 3)), X = x + u * d + 6 * Math.sin(a) * (1 + k), Y = y + v * d + 5 * Math.cos(a) * (1 + k) + 22 * k * k, w = a + 5 * k, P = (p, q) => [X + p * Math.cos(w) - q * Math.sin(w), Y + p * Math.sin(w) + q * Math.cos(w)]; const q = [P(-r, 0), P(-r * .2, -r * .5), P(r, -r * .1), P(r * .5, r * .3), P(r * .1, r * .2), P(-r * .3, r * .6)]; b.l("K", [...q, q[0]], 2); b.p("M0", q); b.l("M2", [P(-r * .8, 0), P(-r * .2, -r * .3), P(r * .8, -r * .1)], 1) } }
//   the blood it costs: thrown the way the tear goes, then it falls. t: pictures since the blow
const spurts = (b, [x, y], t, n, seed, [u, v]) => { if (t < 0 || t > 9) return; for (let i = 0; i < n; i++) { const a = Math.sin(seed + i * 3.7), c = Math.cos(seed * 2 + i * 5.1), f = 1.8 + 1.8 * Math.abs(c), X = q => x + (u * f + 1.6 * a) * q, Y = q => y + (v * f + 1.4 * c) * q + .28 * q * q, w = i % 3 ? 1.4 : 2; b.l("K", [[X(t), Y(t)], [X(t + .8), Y(t + .8)]], w + 1.2, 1.4); b.l(i % 3 ? "B1" : "B2", [[X(t), Y(t)], [X(t + .8), Y(t + .8)]], w, 1) } }
//   a blow: where steel goes through it something gives. Short thin splinters, no star
const hit = (b, [x, y], k, turn = 0) => { if (k <= 0) return; for (const [a, d, l] of [[130, 6, 7], [250, 6, 7], [320, 6, 5]]) { const c = Math.cos((a + turn) * R), n = Math.sin((a + turn) * R), e = d * (2 - k); b.l("K", [[x + c * e, y + n * e], [x + c * (e + l * k + 1), y + n * (e + l * k + 1)]], 3, 2); b.l("C2", [[x + c * e, y + n * e], [x + c * (e + l * k), y + n * (e + l * k)]], 1.4, 1) } }
//   chips of bone that a thing throws off as it breaks out. None is like the other, and none stands upright. t: pictures since then
const chips = (b, [x, y], t) => { if (t < 0 || t > 5) return; for (const [a, l, f] of [[248, 5, 3.4], [300, 6, 2.8]]) { const c = Math.cos((a + 9 * t) * R), n = Math.sin((a + 9 * t) * R), d = 6 + f * t, X = x + Math.cos(a * R) * d, Y = y + Math.sin(a * R) * d + .4 * t * t, q = [[X - c * l / 2, Y - n * l / 2], [X + c * l / 2, Y + n * l / 2]]; b.l("K", q, 3, 2); b.l("C1", q, 1.6, 1) } }
//   its face as nothing but hide: holes where eye and mouth were, the long ear, and torn where it sat on its head. c: how flat it has fallen, 1 not at all
const hide = (p, c = 1) => {
  const q = v => v.map(([x, y]) => [x, y * c])
  pelt(p, q([[-18, -3], [-19.4, -7], [-18, -12], [-14, -9.6], [-9, -11.4], [-4, -15], [-2, -21], [1.6, -28], [3.6, -19], [8, -25], [8, -15], [5, -9], [8.4, -4], [4, 0], [6.4, 5], [0, 5], [-5, 9], [-15, 8], [-18, 4]]), [["P3", q([[-18, -5], [-17, -9.6], [-13.6, -8], [-9, -9.6], [-3.4, -13], [2, -14], [-3, -10.4], [-11, -6]])]], "P2")
  p.p("K", q([[-16.4, -2.4], [-8, -4], [-.6, -1.4], [-2, 4], [-7, 6.4], [-14.6, 5.6]])); p.p("B0", q([[-15, -1.2], [-8, -2.8], [-2, -.8], [-3.2, 3.2], [-7.4, 5], [-13.6, 4.4]])); p.p("K", q([[-9, -7], [-5, -11.4], [.6, -9.6], [-2, -5.6]])); p.p("B0", q([[-7.4, -7.4], [-4.6, -10], [-1, -9], [-2.8, -6.6]]))
  p.l("B2", q([[8, -15], [5, -9], [8.4, -4], [4, 0], [6.4, 5]]), 2)
}
//   its hide being pulled off its skull, forwards: the skull is bare and red, the face hangs before it, still screaming, and three strings hold it. k: 0 to 1
const peeled = (b, z, {at, deg, size}, jaw, k) => {
  const o = [at[0] - 7 - 15 * k, at[1] - 5 - 3 * k], p = b.turned([0, 0], deg - 12 * k, size, o), back = b.turned([0, 0], deg, z.head, at); skull2(b, {...z, jaw: at}, jaw * .7, 1, deg); b.l("B1", [back.at([2.4, -4.6]), back.at([3.4, -1.6]), back.at([1, 1.6])], 2, 1)
  for (const [a, c, tone] of [[[6, -13], [-1, -5.6], "B2"], [[7, -3], [-3, -1.4], "T1"], [[5, 4.4], [-1, 1.6], "B1"]]) { const u = p.at(a), v = back.at(c), q = [u, [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2 + 1 - k], v]; b.l(tone, q, 1.6, 1) }
  hide(p)
}
//   and when it's off it hangs over the barrel like a wet rag: folded over the top, both ears down, two empty eyes, the mouth at the bottom, and one drop out of it. k: how far it has sunk, 0 to 1. x: its middle on the barrel, turn: how it swings
const limp = (b, z, x, k, turn = 0) => {
  const y = z.top - 1, p = b.turned([0, 0], turn, 1, [x, y]), D = v => v.map(([u, w]) => [u * (1.1 - .1 * k), w * (.55 + .45 * k)])
  pelt(p, D([[-8.6, 1.4], [-6, -1.6], [0, -2.4], [6, -1.8], [8.4, 1], [8, 6], [9.6, 11], [10.4, 19], [6.4, 12.6], [4.4, 12], [3.4, 17], [1, 20], [-2, 19.6], [-4, 16], [-4.6, 12], [-7, 12.8], [-10.6, 18], [-9.6, 10.6], [-8, 6]]), [["P3", D([[-8, 1.4], [-6, -1], [0, -1.6], [6, -1], [7.6, 1], [0, .6]])], ["P1", D([[-8, 7], [-6.4, 11], [-10, 16.6], [-9, 10.6]])], ["P1", D([[7.4, 6.6], [9, 11], [9.8, 17], [6.4, 11.4]])]], "P2")
  for (const e of [-1, 1]) { p.p("K", D([[e * 1.4, 7.6], [e * 5.6, 4.4], [e * 6.4, 7], [e * 3, 9.4]])); p.p("B0", D([[e * 2.4, 7.6], [e * 5, 5.4], [e * 5.4, 7], [e * 3, 8.4]])) }
  p.p("K", D([[-2.6, 11], [2.4, 10.8], [2.8, 15.4], [.6, 18.8], [-1.8, 18.4], [-3.2, 14.6]])); p.p("B0", D([[-1.6, 12], [1.6, 11.8], [1.8, 15], [.2, 17.6], [-1, 17.4], [-2.2, 14.6]])); p.l("B2", D([[-8.4, 1.6], [-6, -1.4], [-1, -2.2]]), 1.4)
  if (k > .5) { const [u, v] = p.at(D([[-.4, 18]])[0]), l = 9 * (k - .5) * 2; b.l("K", [[u, v], [u, v + l]], 2.6); b.l("B2", [[u, v - 1], [u, v + l]], 1); b.r("B2", u, v + l, u + 1, v + l + 1) }
}
//   and then: it turns over, curls up and is gone. k: 0 to 1
const empty = (b, at, k) => { if (k < 1) hide(b.turned([0, 0], -20 - 150 * k, small * .86 * (1 - .5 * k), at), 1 - .5 * k) }
//   its pale line is one dot wide as his own is: done() draws the one round all of it, so here only that stays which lies inside, between two parts of it. While it's drawn that line has a tone of its own (H1)
const LINE = 200 + Object.keys(TONES).indexOf("H1"), EDGE = 200 + Object.keys(TONES).indexOf("PR"), thin = s => { const {w, data: d} = s, off = []; for (let i = w; i < w * (s.h - 1); i++) if (d[i * 4 + 3] && d[i * 4] === LINE) { if ([i - 1, i + 1, i - w, i + w].some(j => !d[j * 4 + 3])) off.push(i); else d[i * 4] = EDGE } for (const i of off) d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = d[i * 4 + 3] = 0; return s }
//   what its bare skull still stands on: two sinews and raw flesh. k: how long
const stump = (b, [x, y], k) => { const q = [[x - 2, y], [x + 3.6, y - 1], [42, 6], [44, 9], [37, 9], [36, 6]]; b.l("K", [...q, q[0]], 2); b.p("M1", q); b.l("K", [[x + 1, y + 1], [39.6, 8]], 1); if (k > .4) b.l("T1", [[x + 2.4, y], [42, 8]], 1.2) }
// Everything that says how it is in one moment. Its places are the gun's (z: smith.js, shape). In parts that have gone through the blow it's drawn as the gun is
//   spine, arm, tube, chest, stone, shut, bald: 0 not yet, 1 done. What lies between is told by the numbers after them. bare: its backbone out under his fist, 1 bent to 0 straight, -1 not to be seen. neck: null whole, -1 pulled long, then how much of it is pushed together
//   arm: 1 while it's pulled out straight (sleeve), 2 when only bone and sinew are left of it. out: how far the mouth of the barrel still lies back
//   jawAt, deg, crush: where the joint of its jaw is, how its head is tilted, and how much of it is left
export function forging({z = shape(SIZE), aim = 0, size = 1, jawAt = HEAD, deg = 14, crush = 1, neck = null, jaw = 1, eye = 1, wing, far = 1, leg = 1, skin = 1, bare = -1, spine = 0, bands = 3, arm = 0, thick = 0, back = 0, tube = 0, out = 0, top = 0, snap = 0, chest = 0, swell = 0, open = 0, wander = null, gem = 0, hole = 0, off = 1, shut = 0, peel = 0, bald = 0, cock = 0, flying = [], blood = [], chip = -1, breaks = 0, load = 6, hits = [], husk = null, rag = null, broke = null, root = null, left = null, flesh = 0, taut = 0, bony = 1, skull = 1, raw = 0} = {}) {
  const s = new Sheet(260, 240, 150, 125); s.turn(...FIST, aim, size, -FIST[0], -FIST[1]); const b = pen(s, HINGE, 0), body = b.turned(FIST, 0, small), P = fits(z), lit = 1; wing ||= P.alive
  if (far > 0) { const w = mix(SHUT_, FAR, far); web(body, {...w, F: w.F}); fingers(body, w.F); limb(body, [w.S, w.E, w.W], 3.4, 2.4, 0) }
  //   what still holds it to the ring: thin as a thread where it comes out of the stone, and wide only where it's its body
  if (root) { const a = at([47, 20]), k = 1 / size, r = [FIST[0] + root[0], FIST[1] + root[1]], P = smooth([r, [lerp(r[0], a[0], .22) + 4 * k * root[2], lerp(r[1], a[1], .22) + 4 * k * root[3]], [lerp(r[0], a[0], .58) + 5 * k * root[2], lerp(r[1], a[1], .58) + 5 * k * root[3]], a], 8, false), n = P.length - 1, w = i => lerp(1.8 * k, 8.4, clamp(i / n * 1.25 - .25) ** 1.7); for (const [t, d] of [["H1", 2], ["P1", 0]]) for (let i = 0; i < n; i++) b.l(t, [P[i], P[i + 1]], w(i) + d, w(i + 1) + d); for (let i = Math.floor(n * .3); i < n; i++) b.l("P2", moved([P[i], P[i + 1]], -.2 * w(i), -.2 * w(i)), w(i) * .4) }
  legs(body, leg); if (bare >= 0) { backbone(b, bare); if (bare < 1) clamp1(b) }
  if (!arm) web(b, {...wing, skin, taut})
  if (spine) back2(b, z, {bands}, {strap: arm, frame: chest, hump: 1, grip: 1})
  if (chest && !shut) laid(body, 0); if (neck !== null) folds(b, jawAt, neck)
  if (raw) stump(b, jawAt, raw); if (bald) skull2(b, {...z, jaw: jawAt, head: z.head * skull}, cock, lit, deg)
  if (!chest) { spine || bare >= 0 ? torso(body, 0) : torso(body); if (breaks) presses(body, breaks); else if (!wander) jewel(body) } else if (!shut) flaps(b, z, chest)
  // the arm: first alive, then pulled out straight with the barrel growing in it, at last only bone and sinew
  if (arm === 1 && skin >= .5) web(b, {...wing, skin, taut}); if (tube) comes(s, z, out, arm === 1 ? wing.W[0] : 99, {tube, top, step: top}, gem); if (arm === 1) sleeve(b, z, P, wing.W[0], thick, back)
  if (chest) { const [d0, d1, y, h] = z.drum, m = (d0 + d1) / 2, l = Math.min(1.2, swell); drum2(b, shut ? z.drum : [Math.round(lerp(m - 1, d0, l)), Math.round(lerp(m + 1, d1, l)), y, Math.round(lerp(1, h, l))], load); if (open) gate(b, open) }
  if (hole) stone2(b, z, {gem}); if (arm === 2) elbow2(b, z)
  if (!arm) { limb(b, [wing.S, wing.E], 4.6, 3.4, 0); limb(b, [wing.E, wing.W], 3.6, 2.4, 0); b.l("K", [wing.W, [wing.W[0] + 1, wing.W[1] - 4.4]], 2.8, 2); b.l("C2", [wing.W, [wing.W[0] + 1, wing.W[1] - 4]], 1.4, 1) }
  if (hole) claws2(b, z, off); else if (broke !== null) broken(b, wing.W, ...broke); else if (arm && skin <= 0) bones(b, wing.F, bony, snap, flesh); else if (arm && skin < .5) splayed(b, wing.W, wing.F); else fingers(b, wing.F)
  if (wander) bulge(b, z.gem[2] / 6, ...wander)
  if (peel) peeled(b, {...z, head: z.head * skull}, {at: jawAt, deg, size: small * crush}, jaw, peel); else if (!bald) head(b.turned([0, 0], deg, small * crush, jawAt), b, jaw, eye); chips(b, P.gem, chip); if (husk) empty(b, ...husk); if (rag) limp(b, z, ...rag)
  for (const [i, [q, ...o]] of blood.entries()) spurts(b, left && i === blood.length - 1 ? [q[0] + left[0], q[1] + left[1]] : q, ...o); for (const [at, k, n, seed, way] of flying) rags(b, at, k, n, seed, way); for (const [at, k, turn] of hits) hit(b, at, k, turn)
  return done(thin(s), true)
}
// ---- the moments. 24 a second, 0 is the one in which his fist shuts round it. The blows: its spine, the pull, the barrel, the flesh stripped back, the drum, the stone, its face; then the hide comes off (RIP), and his thumb pushes the bare skull into the steel (PRESS)
export const SPINE_ = 6, PULL = 12, TUBE_ = 17, CLAP = 22, BURST = 28, SHUT = 33, FACE = 37, RIP = 46, PRESS = 53, DONE = 63, BLOWS = [SPINE_, PULL, TUBE_, CLAP, BURST, SHUT + 1, FACE, PRESS]
const along = (P, k) => { const v = clamp(k) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(v)); return lerp(P[i], P[i + 1], v - i) }
//   where the barrel points after each blow: from, to
const LIES = [[0, -14, -9], [SPINE_, -9, -13], [PULL, -13, -8], [TUBE_, -8, -10], [BURST, -10, -3], [SHUT, -3, -5], [FACE, -5, -4], [RIP, -4, -2], [PRESS, -2, -7], [PRESS + 3, -7, 7], [DONE, GUN.aim, GUN.aim]]
export function moment(t, z = shape(SIZE)) {
  const P = fits(z), seg = (a, b) => clamp((t - a) / (b - a)), o = {z}, shake = Math.sin(t * .8), step = (a, list) => list[clamp(t - a, 0, list.length - 1)], last = [0, ...BLOWS].filter(a => t >= a).length - 1, since = t - [0, ...BLOWS][Math.max(0, last)]
  const after = a => t < a ? 0 : Math.exp(-(t - a) / 3), jolt = 1.4 * after(0) + after(SPINE_) + 1.2 * after(PULL) + .7 * after(TUBE_) + .5 * after(CLAP) + 1.2 * after(BURST) + .8 * after(SHUT) + .8 * after(FACE) + after(RIP) + after(PRESS)          // each blow goes through all of it and dies away
  // each blow throws it to where it stays until the next one. It doesn't shake to and fro: that would flicker
  o.aim = GUN.aim; for (const [a, from, to] of LIES) if (t >= a) o.aim = lerp(from, to, 1 - (1 - clamp((t - a + 1) / 4)) ** 3)
  // its head: with each of the last blows it's hauled down a piece further, from where its neck held it to where the hammer sits, and there's less of it. Between them it flies the other way each time, and it looks at what's being done to it
  const side = last % 2 ? 1 : -1, thrown = 1.6 * Math.exp(-since / 3.4), sunk = t < BURST ? 0 : t < SHUT ? .3 : t < FACE ? step(SHUT, [.6, .7]) : step(FACE, [.86, 1]); o.crush = 1 - .15 * sunk; o.neck = t < BURST || t >= RIP ? null : t < SHUT ? -1 : sunk; o.jawAt = lerp(HEAD, z.jaw, sunk); if (t < FACE) o.jawAt = [o.jawAt[0] + side * thrown, o.jawAt[1] - thrown * .4]; if (t >= BURST && t < SHUT) { const n = step(BURST, [.6, 1, .94, .9, .84]); o.jawAt = lerp(HEAD, [z.jaw[0] + 2, HEAD[1] - 6], n) }          // the drum throws it up as far as its neck goes, and then it's hauled down
  o.deg = 14 + 18 * clamp(jolt) + 3 * shake; o.jaw = clamp(.55 + .8 * jolt + .1 * shake, 0, t >= PULL && t < PULL + 4 || t >= BURST && t < BURST + 4 ? 1.2 : 1); o.eye = t >= FACE - 1 ? 0 : t >= SPINE_ && since < 3 ? 3 : t > BURST ? 2 : 1
  // one: its back is broken into a grip
  o.bare = step(SPINE_, [1, .75, .3]); if (t < SPINE_ || t > SPINE_ + 2) o.bare = -1; o.spine = t > SPINE_ + 2 ? 1 : 0; o.bands = clamp(t - SPINE_ - 2, 0, 3); o.leg = t < SPINE_ - 1 ? 1 : t < SPINE_ ? .8 : 0; o.far = t < SPINE_ - 1 ? 1 - .12 * Math.sin(t * .7) : clamp(1 - (t - SPINE_ + 2) / 4)
  // two: it draws its wing in, and it's torn out straight, further than it can go. There it stays, taut and trembling
  const pulled = seg(SPINE_ + 1, PULL - 1), beats = Math.sin(t * .7) * (1 - pulled); o.arm = t < PULL ? 0 : t < BURST ? 1 : 2; o.skin = t < PULL ? 1 : t < TUBE_ ? step(PULL, [.8, .34, .2, .14, .1]) : 0
  if (t < PULL) { const w = mix(P.alive, P.drawn, .35 * pulled * pulled); o.wing = pulled < 1 ? {...w, F: w.F.map(f => f.map(([x, y], n) => [x, y + .4 * n * beats]))} : w }
  // three: the barrel grows in its arm and comes out through its palm. The finger in its way snaps, and what's behind the break only hangs. Then the flesh is stripped back over the steel, fold behind fold, as far as the stone will be
  o.tube = t >= TUBE_ ? 1 : 0; o.out = t < TUBE_ ? 9 : step(TUBE_, [5, 2, -1, 0]); o.thick = t < TUBE_ - 2 ? 0 : step(TUBE_ - 2, [.35, .7, 1]); o.back = t < CLAP ? 0 : step(CLAP, [.4, .75, 1]); o.snap = t > TUBE_ && t < CLAP + 5 ? 1 : 0
  if (t === PULL) { o.wing = P.longest; o.taut = 1 } if (t > PULL) {
    const W = lerp(P.taut, P.W, t < CLAP ? 0 : step(CLAP, [.3, .66, .9, 1])), grips = 1 - .25 * o.back; o.wing = {S: P.S, E: P.E, W, hip: [P.S[0] - 4, P.S[1] + 6], F: TORN.map((f, i) => f.map(([x, y], n) => [W[0] + small * grips * x + n * .24 * Math.sin(t * .24 + i), W[1] + (o.tube ? [-2.4, 0, 2.4][i] * Math.min(1, n) : 0) + small * grips * y + n * .4 * Math.sin(t * .26 + i * 2)]))}
    if (o.snap) { const F = o.wing.F, [w, a, c] = F[1], n = Math.sin(clamp((t - TUBE_) / 3) * 1.4), gone = t < CLAP ? 0 : 1.6 * (t - CLAP + 1) ** 2; F[1] = [w, a, c, [c[0] + .8 - 3 * (1 - n), c[1] + 5 * n], [c[0] + 2 - 6 * (1 - n), c[1] + 9 * n]]; if (gone) F[1] = F[1].map(([x, y], i) => i < 2 ? [x, y] : [x - gone * .3, y + gone]) }
  }
  o.broke = t >= TUBE_ && t < BURST ? [step(TUBE_, [.2, .7, 1]), 1.2 * Math.sin(t * .5)] : null
  // four: the drum wants to where its heart is. It presses, the ribs stand open like a gate, and what was in there goes out through the arm
  o.breaks = t >= BURST - 3 && t < BURST ? step(BURST - 3, [.3, .7, 1]) : 0; o.top = o.chest = t >= BURST ? 1 : 0; o.flesh = t < BURST ? 0 : step(BURST, [1, .8, .5, .2, 0]); o.swell = t < BURST ? 0 : step(BURST, [.6, .9, 1.1, 1]); o.shut = t >= SHUT ? 1 : 0; o.open = t < SHUT ? step(BURST, [.6, 1.1, 1, 1]) : step(SHUT, [.5, .1, 0]); o.load = t < SHUT ? 0 : 6
  if (t >= BURST && t <= SHUT) { const k = (t - BURST + .6) / (SHUT + 1 - BURST), a = along(P.path, k), b = along(P.path, k + .06), c = along(P.path, k - .06); o.wander = [a, [b[0] - c[0], b[1] - c[1]], k > .84 ? 1 : 0] } o.hole = t > SHUT ? 1 : 0; o.gem = o.hole ? .5 : 0; o.off = o.hole ? step(SHUT + 1, [.8, .3, 0]) : 0
  if (t >= BURST && !o.hole) { const k = seg(BURST + 2, SHUT + 1); o.bony = 1 - k; o.wing = {...o.wing, F: o.wing.F.map((f, i) => P.claws[i] ? lerp(f, moved(P.claws[i], -5 * Math.sin(k * 3), -6 * Math.sin(k * 3)), k) : f)} }
  // five: its face comes off: halfway, and there it hangs, screaming and stretched, before it gives (RIP)
  o.peel = t >= FACE && t < RIP ? step(FACE, [.4, .66, .73, .77, .8, .84, .88, .93, 1]) : 0; o.bald = t >= RIP ? 1 : 0; const stands = t < FACE ? 0 : t < PRESS ? 1 : step(PRESS, [.45, 0]); o.skull = 1 + .4 * stands; o.raw = stands; if (t >= FACE) o.jawAt = [z.jaw[0], z.jaw[1] - 4 * stands]; o.cock = o.bald ? t < PRESS ? .8 + .1 * Math.sin(t * .8) : step(PRESS, [1, .4, 0]) : 0; if (o.bald) o.deg = t < PRESS ? step(RIP, [14, 9, 8]) : step(PRESS, [3, 0]); o.thumb = t < RIP + 2 || t > PRESS ? 0 : t === PRESS ? .45 : step(RIP + 2, [.4, .8, 1, 1.06, 1.06])
  o.flying = [[at([49, 31]), seg(SPINE_ - 1, SPINE_ + 6), 3, 5, [.2, .7]], [[P.W[0] - 2, P.axis + 8], seg(BURST, BURST + 6), 1, 3, [-.3, -1.1]]]; if (t === RIP) o.husk = [[z.jaw[0] - 22, z.jaw[1] - 6], 0]; if (t > RIP && t < PRESS - 1) { const n = t - RIP - 1; o.rag = [n > 3 ? 4 - 1.6 * (n - 3) : 4, [.2, .75, 1][n] ?? 1, [-8, 5, -3][n] ?? 0] } if (t >= PRESS - 1 && t < PRESS + 5) { const n = t - PRESS + 1; o.husk = [[-2 - 2 * n, 14 + 3 * n + 1.6 * n * n], .3 + .12 * n] }
  o.blood = t >= DONE ? [] : [[at([50, 26]), t - SPINE_, 4, 3, [.5, .3]], [[P.S[0] - 4, P.axis - 4], t - PULL - 1, 2, 1, [-.2, -.9]], [P.taut, t - TUBE_, 1, 4, [-.7, -1]], [[z.drum[0], P.axis - 4], t - BURST, 2, 2, [-.7, -.7]], [P.gem, t - SHUT - 1, 1, 5, [-.1, -.9]], [z.jaw, t - PRESS, 3, 6, [.7, -.5]]]
  o.hits = [[P.S, t === PULL + 1 ? 1 : t === PULL + 2 ? .5 : 0, 0]]; o.chip = t - SHUT - 1; return o
}
// ---- in the room. One yield for each picture; what is drawn goes to g (fury.js), and after the last one it is g.show()'s gun, in the same place
//   his right arm: from the shoulder to the elbow and from there to the wrist always the same two lengths
const S = [41, -75.6], U = 36, L = 27, joint = ([x, y]) => { const d = Math.hypot(x - S[0], y - S[1]) || 1, D = clamp(d, U - L + 1, U + L - .5), k = (U * U - L * L + D * D) / (2 * D), h = Math.sqrt(Math.max(0, U * U - k * k)), u = [(x - S[0]) / d, (y - S[1]) / d]; return [S[0] + u[0] * k + u[1] * h, S[1] + u[1] * k - u[0] * h] }
//   where the ring is, where he catches it, where he holds it while it's being done. At the end he stretches his arm, and it's where the gun is (wretch.js)
const RING = [-61, -36], RISES = [-56, -52], CAUGHT = [8, -52], HELD = [10, -46]
//   its first three pictures: how large it is and where. It has to squeeze through a crack in a stone
const OUTS = [[.16, [-59, -42]], [.29, [-56, -49]], [.45, [-51, -56]]]
//   OUT: pictures until he has it. LONG: all of them together; the blows fall at OUT + each of BLOWS
export const OUT = 8, LONG = OUT + DONE + 1
const seg = (t, a, b) => clamp((t - a) / (b - a)), soft = k => k * k * (3 - 2 * k)
//   the ring (beast.js, STONE) in the moments something gets out of it, as it sits on his finger: the stone cracks down its middle, its halves are pushed apart and the points that hold it are bent open, and between them it's black. In the last one the stone has gone with what came out
const SPLIT = [[".bBB.BBb.", "bBpKKKpBb", ".prKKKrp.", "prrOKorrp", "rOoKKKorr", "prOoKrOrp", ".prKKKrp.", "..p...p.."], ["bB.......Bb", ".bBp...pBb.", ".prKKKKKrp.", "prrKKKKKrrp", "rOoKKKKKorr", "pOrKKKKKrOp", ".prrKKKrrp.", "..pp...pp.."], ["bB.......Bb", ".bB.....Bb.", "..pKKKKKp..", "...KKKKK...", "...KKKKK...", "..pKKKKKp..", ".p.......p."]]
const burst = n => { const s = new Sheet(16, 16, 8, 8), rows = SPLIT[n]; rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === ".") return; const [m, v] = {p: [M.claw, 2.4], b: [M.claw, -1], B: [M.claw, 1.6], r: [M.eye, 0], o: [M.eye, 1.6], O: [M.eye, 3], K: [M.dark, -3]}[c]; s.put(8 + i - (r.length >> 1), 4 + j, m, 0, 0, v) })); return s }
//   before that: the stone beats twice, and the second time his fist stands in its light. t: from -WAKES to -1, the pictures before forges() begins
export const WAKES = 24
export const wakes = (me, g, t) => { const lit = Math.max(.35 * soft(seg(t, -WAKES, -20)) * (1 - .5 * soft(seg(t, -18, -11))), soft(seg(t, -10, -4))); if (t === -21 || t === -8) { me.onSound?.("beat", t < -9 ? .35 : .55); me.onFeel?.("tap", t < -9 ? .4 : .8) } g.lamps.push({x: RING[0], y: RING[1] - 4, z: 14, r: 16 + 12 * lit, k: 1.1 * lit, own: 1}) }
//   one moment of it: his arm and what is in his hand.
const happens = (me, g, t) => {
  // on the chair his forearm points at us and only gets its length as it turns. His hand is there before the thing is all the way out
  const {s} = me, reach = soft(seg(t, -OUT, 0)), drags = 1 - (1 - seg(t, 1, 5)) ** 3, jolts = [SPINE_, PULL, BURST, RIP, PRESS].includes(t) ? 1 : 0; let grip = t < 0 ? lerp([38, -47], CAUGHT, reach) : lerp(lerp(CAUGHT, HELD, drags), GUN.grip, soft(seg(t, PRESS + 3, DONE))); grip[1] -= 4 * Math.sin(Math.PI * (t < 0 ? reach : drags)); if (t === PULL) grip[0] += 4; if (t === PULL + 1) grip[0] += 2; grip[1] += jolts
  const w = [grip[0] + 16, grip[1] + 1], turns = soft(seg(t, -OUT - 1, -OUT + 3)); Object.assign(s.armR, {what: "cramp", free: true, how: t < 0 ? lerp(-.2, .6, reach) : 2, out: 0, loose: 0, tap: -1, roll: Math.round(lerp(-160, -86, turns)), elbow: lerp([60, -55], joint(w), turns), wrist: w}); s.lowR = 0; s.band = null; if (t < -1) { const n = [0, 1, 1, 1, 1, 2, 2][t + OUT]; g.put(g.back, () => burst(n), RING[0], RING[1] + 1, "forge-ring" + n); g.lamps.push({x: RING[0], y: RING[1] - 3, z: 10, r: 18, k: [.9, 1, 1, .9, .7, .5, .3][t + OUT], own: 1}) }          // the ring stays on his finger, burst open, until the thing has let go of it
  // from the moment his fist shuts it's the hand that holds a gun, although there's none yet: his first finger lies along the body, and slips into the ring as soon as there is one. His wrist comes out of the cuff as with the finished gun (fury.js, show)
  const shut = t >= 0, o = t < 0 ? {...moment(0), far: seg(t, -3, 0), leg: seg(t, -3, 0), crush: lerp(1.5, 1, seg(t, -OUT + 1, 0)), jaw: 1, eye: 1, size: OUTS[t + OUT - 1]?.[0] ?? lerp(.3, 1, seg(t, -OUT + 1, 0)), aim: lerp(50, -10, seg(t, -OUT + 1, 0)), deg: 24} : moment(t), name = t; let bend = 0
  if (t > PRESS) { const a = -o.aim * Math.PI / 180, [u, v] = [HELD[0] - grip[0], HELD[1] - grip[1] + jolts]; o.left = [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)].map(Math.round) }          // the blood of the last blow has left it: it flies its own way while he raises the gun
  // his forearm lies short before his lap: the sleeve has slid up it, and one sees where the arm is narrow. When he stretches it, it slides down to where it is with the finished gun
  const back = Math.round(lerp(12, BACK, soft(seg(t, PRESS + 3, DONE))))
  if (shut) { const v = wristAt(grip, o.aim), e = joint(v); bend = Math.round(bent(v, e, o.aim) / 3) * 3; Object.assign(s.armR, {what: "grasps", elbow: e, wrist: cuffAt(v, e, back)}) }
  if (t >= -OUT + 1) {
    const k = seg(t, -OUT + 1, 0), [x, y] = t < 0 ? lerp(RISES, CAUGHT, k * k) : grip, at = OUTS[t + OUT - 1]?.[1] || [x, t < 0 ? y - 6 * Math.sin(Math.PI * k) : y], holds = is => ({aim: o.aim, part: is, into: soft(seg(t, PULL, PULL + 3)), hole: through(grip, o.aim), bend, thumb: o.thumb, back})
    //   as long as it isn't all the way out, its body has no legs and runs out thin, towards the ring
    if (t < -1) { const a = -o.aim * Math.PI / 180, u = (RING[0] - at[0]) / o.size, v = (RING[1] - at[1]) / o.size; o.root = [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a), -Math.sin(a), Math.cos(a)] }
    if (shut) g.put(g.back, () => grasp(holds("thumb")), ...at, "forgethumb" + name); g.put(g.back, () => forging(o), ...at, "forge" + name); if (shut) g.put(g.over, () => grasp(holds("hand")), ...at, "forgehand" + name)
    const fades = 1 - seg(t, RIP, DONE), lies = o.wander?.[0] || (o.hole ? o.z.gem : [30, 7]); g.lamps.push({x: Math.round(at[0] - 16), y: Math.round(at[1] - 20), z: 30, r: 44, k: .7 * fades}, {x: Math.round(at[0] + lies[0] - FIST[0]), y: Math.round(at[1] + lies[1] - FIST[1]), z: 12, r: 20, k: lerp(.25, .4, fades), own: 1})
  }
  return jolts
}
//   what his heads make of it: all three look down at what he's doing. With each blow the middle one bares its teeth, and at the last one, under his thumb, all of them do. Then they look at the animal again
const looks = ({left: l, right: r, mid: m}, t) => {
  const on = soft(seg(t, -2, 3)) * (1 - soft(seg(t, PRESS + 4, DONE))), since = t - Math.max(-99, ...BLOWS.filter(a => t >= a)), grin = t >= PRESS - 1 ? 1 : since < 4 ? .7 : 0
  const now = (...l) => l.some(([a, n]) => t >= a && t < a + n)          // an ear, a lid, a lip, at uneven times and never two heads at once
  m.look = on > .5 ? 0 : -1; m.down = lerp(.6, 1, on) * (t > PRESS + 4 ? on : 1); m.lid = now([7, 2], [41, 2], [47, 2]) ? .8 : .3; m.sneer = grin * Math.min(1, 1.4 * on); l.look = on > .5 ? t < FACE ? 1 : 3 : 0; l.lip = t >= PRESS ? Math.min(1, 1.4 * on) : 0; l.tip = Math.round(8 * on); l.ear = t < 0 ? 1 : .4; l.jaw = t >= PRESS - 1 ? .4 * on : 0; r.look = -1; r.ear = t >= 31 && t < 34 || t >= 39 && t < 42 ? -.3 : .6; r.lid = t >= 35 && t < 37 ? 1 : now([5, 2], [13, 2], [46, 1]) ? .7 : 0; r.tip = Math.round(8 * on); r.jaw = t >= PRESS - 1 ? .4 * on : t >= 22 && t < 27 ? .25 : 0
  if (now([17, 2])) l.lid = .6; if (now([9, 2], [20, 2], [37, 2], [50, 2])) l.ear = .9; if (now([44, 2])) { l.lip = .7; l.tip += 2 }
  //   the beast lunges right at it: it bares its teeth and draws back
  if (now([27, 4])) { const k = t < 30 ? 1 : .5; l.lip = k; l.jaw = .45 * k; l.ear = 1; l.tip += Math.round(7 * k); l.lid = .5 }
}
//   what is cut off, each by its name
const QUIET = [{snd: "wings"}, {snd: "screech"}, {snd: "rips"}, {snd: "coils"}, {snd: "tear"}, {snd: "splinter"}, {snd: "latch"}, {snd: "wet"}]
export function* forges(me, g) {
  const {s} = me
  for (let t = -OUT; t <= DONE; t++) {
    const jolts = happens(me, g, t); if (t === -OUT) { me.onSound?.("split", .5); me.onFeel?.("tap") } if (t === -OUT + 2) me.onSound?.("wings", .6)
    // its scream is one voice: each new one cuts the last one off, or they pile up and drown the blows. It's gone with its face, and from there it's quiet until his thumb comes down; that crunch stands alone, nothing rings on behind it
    const screams = v => { me.onSound?.("screech", 0); if (v) me.onSound?.("screech", v) }, ends = (...l) => { for (const e of QUIET) if (l.includes(e.snd)) me.onSound?.(e.snd, 0) }
    if (t === 0) { me.onSound?.("claws", .62); screams(.5); me.onFeel?.("thud"); s.hop = 1 } if (t === 1) s.hop = 0
    if (t === SPINE_) { ends("screech"); me.onSound?.("crack", .62); me.onFeel?.("thud") } if (t === SPINE_ + 2) screams(.31); if (t > SPINE_ + 2 && t < SPINE_ + 6) { me.onSound?.("latch", .31); me.onFeel?.("tap") }
    if (t === PULL) { ends("wings"); screams(0); me.onSound?.("rips", .62); me.onSound?.("crack", .56); me.onFeel?.("thud") } if (t === PULL + 1) { me.onSound?.("latch", .62); screams(.5) }
    if (t === TUBE_) { ends("rips"); me.onSound?.("coils", .5); me.onSound?.("crack", .43); me.onFeel?.("tap") } if (t === CLAP) { me.onSound?.("tear", .37); screams(.31); me.onFeel?.("tap") }
    if (t === BURST) { ends("coils", "tear", "screech"); me.onSound?.("tear", .62); me.onSound?.("crack", .62); me.onFeel?.("thud") } if (t === BURST + 1) screams(.5); if (t === SHUT + 1) { me.onSound?.("splinter", .56); me.onFeel?.("tap") } if (t === SHUT + 2) me.onSound?.("latch", .62)
    if (t === FACE - 1) { ends("tear"); me.onSound?.("rips", .43); screams(.56); me.onFeel?.("tap") } if (t === RIP) { ends("screech", "rips", "splinter", "latch"); me.onSound?.("tear", .56); me.onSound?.("wet", .5); me.onFeel?.("thud") } if (t === RIP + 3) ends("tear"); if (t === RIP + 4) ends("wet")
    if (t === PRESS) { me.onSound?.("splinter", 1); me.onSound?.("crack", 1); me.onFeel?.("thud") } if (t === PRESS + 1) me.onSound?.("latch", 1); if (t === PRESS + 9) ends("splinter")          // its recording splinters once more later: that isn't wanted here
    s.still = t > FACE + 1 && t < PRESS + 6 ? 1 : .5          // the fires go down while he forges it, and before his thumb comes down the cave is silent
    looks(s, t); s.chest = jolts
    yield 1
  }
}
