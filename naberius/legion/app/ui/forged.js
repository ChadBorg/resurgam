// How the ring becomes his gun: the creature gets out of it, he catches it by the back, and in five blows it's forced into a revolver. First its spine becomes the grip, then its wing is torn straight and nailed to the hinge, the barrel comes out through its palm, the drum bursts its chest open, and last its face comes off its skull.
// forging() draws one moment of it, in the gun's own places (smith.js): in its last one it IS the gun, dot for dot. forges() is what the room does with it.
// Learned: a change hurts when it comes in stages, one part of the body after the other, each with a rest in which one sees it tremble; what is torn open is torn open by something that wants out (reference/revolver/LEARNED.md, "The body that becomes the gun")
import {MAT as M, Sheet, smooth} from "./paint.js"
import {smith, parts, FIST} from "./smith.js"
import {grasp, wristAt, through} from "./grasp.js"
const {R, HINGE, JAW, GEM, pen, done, moved, beside, shaft, knob, meat, sinew, nail, drum, steelBack, steelFore, trigger, grip, skull, heart, RIBS, ribs, plate, blade, upper, forearm, hand, stone, claws, shine, elbow} = parts
const lerp = (a, b, k) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
// ---- its hide: black, a pale line round it, one plane towards the light, ridges only where a bone is under it
const pelt = (p, q, planes = []) => { p.l("PR", [...q, q[0]], 2); p.p("P1", q); for (const [t, v] of planes) p.p(t, v) }
const limb = (p, q, w, end = w, sm = 4) => { p.l("PR", q, w + 2, end + 2, sm); p.l("P1", q, w, end, sm); if (w > 3) p.l("P2", moved(q, -.4, -.7), w * .5, Math.max(1, end * .5), sm) }
//   a wing. S, E, W: shoulder, elbow, wrist. F: its four fingers, each a line of five places. hip: where its skin ends. skin: 1 whole, 0 torn to rags
const web = (p, {S, E, W, F, hip, skin = 1}) => {
  if (skin <= 0) return; const dip = (a, b, k) => [lerp((a[0] + b[0]) / 2, W[0], k), lerp((a[1] + b[1]) / 2, W[1], k)], tips = F.map(f => f.at(-1)), all = [...tips, hip], k = .24 + .5 * (1 - skin)
  for (let i = 0; i < all.length - 1; i++) { const a = all[i], b = all[i + 1], q = [i ? W : W, a, dip(a, b, k * .8), dip(a, b, k), b, ...(i === all.length - 2 ? [S, E] : [])]; p.l("PR", [a, dip(a, b, k * .8), dip(a, b, k), b], 2); p.p("M0", q); p.p("M1", [W, lerp(W, a, .86), dip(lerp(W, a, .8), lerp(W, b, .8), k), lerp(W, b, .2)]) }
}
const fingers = (p, F) => { for (const f of F) { p.l("K", f, 3.4, 2.4, 3); p.l("P3", f, 2, 1, 3) } }
// ---- its head while it still has a face. at the same places as the skull that's under it. jaw: how far it screams, 0 to 1. eye: 0 gone out, 1 afraid, 2 rolled up, 3 pressed shut, for the moments right after a blow
const NECK = [37, -8]
const head = (b, jaw = 1, eye = 1) => {
  const h = b.turned(JAW, 18 * jaw, 1), j = b.turned(JAW, -36 * jaw, 1)
  // the far ear, the throat, the tongue
  pelt(h, [[26, -31], [20, -49], [24, -47], [34, -34]], [["M1", [[27, -33], [22.6, -45], [31, -34]]]])
  b.p("K", [j.at([12, -10]), h.at([12, -18]), h.at([37, -19]), j.at([37, -9])]); b.p("B0", [j.at([19, -11]), h.at([20, -18]), h.at([36, -18]), j.at([35, -10])])
  if (jaw > .3) { const T = [[33, -13], j.at([26, -13.6]), j.at([18, -14]), j.at([11, -18])]; b.l("K", T, 5.4, 3, 4); b.l("B1", T, 4, 1.8, 4); b.l("B2", moved(T, 0, -.9), 1.4, 1, 4) }
  // the lower jaw: long and thin, and at its end the longest tooth
  pelt(j, [[39, -15], [40, -8], [34, -4], [24, -5.6], [12, -6.6], [7.6, -9.6], [9, -12], [20, -10.6], [31, -10.4]], [["P2", [[36, -9.6], [32, -6], [22, -7.6], [10, -8.6], [10, -10.6], [20, -9.6], [31, -9.4]]]]); j.l("B1", [[10, -11.6], [20, -10.8], [32, -10.6]], 1)
  const tooth = (p, x, y, w, l) => { p.p("K", [[x - w / 2 - 1, y], [x - .4, y + l + 1.4 * Math.sign(l)], [x + w / 2 + 1, y]]); p.p("C3", [[x - w / 2, y], [x - .2, y + l], [x + w / 2, y]]) }
  tooth(j, 12, -11, 3, -7.4); for (const x of [16.6, 20, 23.4]) tooth(j, x, -10.6, 2, -2.4); tooth(j, 27.4, -10.4, 2.4, -4)
  // the head: the snout long and pulled up in folds down to the bare gums, a leaf of skin on its nose, a low brow, the skull behind it
  pelt(h, [[8.6, -17.4], [6.4, -21.4], [8.6, -24], [7.4, -30], [12.6, -25.4], [18, -27], [23.6, -31], [30, -35.6], [38, -35], [43.4, -29], [44.6, -19], [40, -12.6], [35.6, -12], [31, -15.6], [22, -16.4], [14, -16.4]], [["P2", [[8, -20.6], [10, -23.6], [14, -24.4], [19, -26], [24, -30], [30, -34], [37, -33.6], [39, -30.4], [33, -29], [26, -25.4], [18, -21.4], [11, -19]]], ["P0", [[37, -30], [42.6, -27], [43, -19], [39, -14], [35.6, -13.4], [36, -21]]]])
  for (const q of [[[11.4, -25], [13.4, -21.6], [12.4, -18]], [[14.8, -25.6], [16.8, -21.6], [16, -18]], [[18.2, -26.6], [20.2, -22], [19.6, -18]]]) { h.l("K", moved(q, 1, 0), 1); h.l("P3", q, 1.2, 1) } h.r("K", 8, -21, 9, -20)
  // the gums, and the teeth that count
  h.l("B1", [[9.6, -17], [20, -16.2], [31, -15.6]], 1.4); tooth(h, 12.6, -16.4, 3.4, 10); for (const x of [17, 20.4]) tooth(h, x, -16, 2, 3); tooth(h, 25, -15.8, 3, 6)
  // its eye, torn open, and what runs out of it
  h.p("K", [[21, -21.4], [24.4, -27], [32, -28.4], [34.4, -23.4], [29, -19]]); h.l("B1", [[22, -22.4], [25, -26.6], [31.6, -27.8]], 1)
  if (eye === 3) { h.p("P1", [[21, -21.4], [24.4, -27], [32, -28.4], [34.4, -23.4], [29, -19]]); h.l("K", [[21.6, -21], [26, -22.4], [33, -26.4]], 2.6, 1.4); for (const d of [3.2, 6]) h.l("K", [[22, -21.6 - d], [26, -22.8 - d], [31.4, -26 - d * .7]], 1); h.l("B2", [[25, -20.4], [23.4, -15.4]], 1.6) }
  else { h.p(eye ? "B2" : "B0", [[23, -21.8], [25.6, -25], [31, -26.6], [32.8, -23.4], [28.6, -20.4]]); if (eye) { const [x, y] = eye > 1.5 ? [29.4, -25] : [27.4, -23]; h.o("K", x, y, .8); h.o("C3", x + 2.4, y - .6, .8) } }
  h.l("P3", [[19.6, -25], [25, -29.6], [33.6, -30.6]], 1.8); h.l("B1", [[25, -19.4], [23.6, -17]], 1.4)
  // the near ear: long, laid back, torn at its edge
  pelt(h, [[33, -32], [40, -50], [45, -57], [46, -49], [48.4, -47], [46, -43], [47.6, -39], [44, -28], [39, -25]], [["P2", [[34, -32], [41, -49], [43.6, -53], [41, -42], [38, -30]]], ["M1", [[38, -32], [42.6, -46], [44.6, -51], [45, -42], [43, -31], [40, -28]]], ["B1", [[40, -32], [43.6, -44], [43.6, -36], [42, -31]]]])
}
// ---- the body as it hangs in his fist: thin, every rib to be seen, a ruff at its neck
const torso = (b, k = 1) => {
  const q = k ? [[45, -14], [34, -13], [23, -7], [15, 0], [11.6, 8], [14, 16], [20, 20], [27, 19], [33, 22], [40, 31], [47, 37], [57, 36], [55.6, 18], [50, 4], [47, -6]] : [[45, -14], [34, -13], [23, -7], [15, 0], [11.6, 8], [14, 16], [20, 20], [27, 19], [32, 21], [34, 16], [38, 18], [40, 12], [44, 13], [46, 6], [49, 5], [47, -6]], rib = [[45, 2], [35, -2.6], [24, -1.6], [15, 4]]
  // the spurs of its spine push through its back
  for (const [x, y] of [[46.6, -7], [49, 0], [51.6, 7], [54, 14.6]].slice(0, k ? 4 : 2)) { b.p("PR", [[x - 3, y - 3], [x + 6.4, y - 3], [x - 1, y + 4]]); b.p("P2", [[x - 3, y - 2], [x + 4.6, y - 2], [x - 1, y + 3]]) }
  pelt(b, q, [["P2", [[34, -12], [23, -6], [15.6, .6], [12.6, 8], [15, 15], [20, 18.6], [22, 10], [24, 2], [30, -5], [37, -9]]], ["P0", k ? [[44, -8], [48.6, 4], [53.6, 18], [55.6, 34], [48, 34], [42, 26], [33, 19.6], [38, 12], [40, 2]] : [[44, -8], [47, 3], [45, 5], [43, 11], [39, 10], [36, 13], [40, 2]]]])
  if (!k) b.l("B1", [[32, 20], [34, 15.4], [38, 17], [40, 11.4], [44, 12.4], [46, 5.4]], 1.6)
  for (const [i, [x, y]] of [[0, 0], [.6, 5.4], [2, 10.6], [5.6, 15]].entries()) { const v = moved(rib, x, y).slice(0, i > 2 ? 3 : 4); b.l("K", moved(v, 0, 1.8), 2.4, 1.4, 4); b.l("P3", v, 1.8, 1, 4) }
  // the ruff
  for (const [x, y, u, v] of [[31, -12, 24, -5], [35, -12, 29, -1], [39, -12, 36, 2], [43, -12, 44, 3], [46, -11, 51, 0]]) { b.p("PR", [[x - 3, y], [u - .6, v + 1.6], [x + 4, y + 1]]); b.p("P2", [[x - 2.4, y], [u, v], [x + 3.4, y + .6]]) }
}
const legs = (b, k) => { if (k <= 0) return; const g = q => q.map(([x, y]) => [lerp(50, x, k), lerp(30, y, k)])
  limb(b, g([[54, 32], [62, 42], [70, 41], [74, 34], [71, 29]]), 3, 1, 5)
  for (const [q, w] of [[[[53, 32], [58, 46], [51, 56]], 4.6], [[[46, 31], [35, 42], [41, 55]], 5.6]]) { const v = g(q), [x, y] = v.at(-1); limb(b, v, w, 3, 0); for (const [u, n] of [[-6, 3], [-3.4, 6], [.6, 6.6]]) { b.l("K", [[x, y], [x + u, y + n]], 3, 2); b.l("C2", [[x, y], [x + u * .9, y + n * .9]], 1.6, 1) } } }
// ---- where its wings are while it lives, and where the gun wants them
export const ALIVE = {S: [33, 1], E: [13, 23], W: [-5, 1], F: [[[-5, 1], [-10, -9], [-15, -17], [-20, -23], [-25, -28]], [[-5, 1], [-14, -4], [-22, -7], [-30, -8], [-38, -7]], [[-5, 1], [-12, 5], [-19, 10], [-25, 15], [-31, 21]], [[-5, 1], [-6, 10], [-7, 19], [-7, 27], [-6, 34]]], hip: [36, 28]}
const FAR = {S: [45, -3], E: [62, -13], W: [68, -34], F: [[[68, -34], [74, -43], [81, -50], [88, -55], [95, -59]], [[68, -34], [78, -37], [87, -38], [95, -37], [102, -34]], [[68, -34], [76, -28], [83, -21], [88, -14], [92, -6]], [[68, -34], [70, -22], [71, -12], [71, -3], [69, 6]]], hip: [55, 18]}
// ---- the parts in between
//   the barrel on its way out of its palm: what's still inside its arm isn't seen. slide: 1 all in, 0 all out
const TUBE = 41, WRIST = -21
const comes = (s, f, slide, has, o) => {
  const t = new Sheet(s.w, s.h, s.ox, s.oy); t.s = s.s; t.m = s.m; steelFore(pen(t, HINGE, 0).turned([0, 0], 0, 1, [TUBE * slide, 0]), o, has); if (slide > 0) { const [a, b, c, e, x, y] = t.m, det = a * e - b * c, d = new Uint32Array(t.data.buffer); for (let j = 0; j < t.h; j++) for (let i = 0; i < t.w; i++) if (d[j * t.w + i]) { const u = i + .5 - t.ox - x, v = j + .5 - t.oy - y; if ((e * u - c * v) / det > WRIST + 2 * Math.sin(j * 1.7)) d[j * t.w + i] = 0 } } s.lay(t, 0, 0)
}
//   something under its skin. The stone, wandering: it has the corners of what it's going to be, it's dark, and the sinews go over it, lifted. steel: 1 when it's under the barrel already, which rises over it and cracks
const bulge = (b, [x, y], [u, v], steel) => {
  const l = Math.hypot(u, v) || 1, c = u / l, n = v / l, G = q => q.map(([p, s]) => [x + p * c - s * n, y + p * n + s * c]), form = [[-7.6, 0], [-3.6, -4.4], [3.6, -4.8], [7.6, -.6], [3.4, 4.4], [-3.4, 4.2]]; b.p("K", G(form.map(([p, s]) => [p * 1.2, s * 1.26])))
  if (steel) { b.p("G2", G(form)); b.p("G3", G([form[0], form[1], form[2], [2, -1.6], [-3, -1]])); for (const q of [[[-7, .6], [-2, -.6], [2, 1], [7, -.4]], [[-2, -.6], [-3, -4]], [[2, 1], [3, 4.4]]]) b.l("R2", G(q), 1.4, 1); return }
  b.p("R0", G(form)); b.p("R1", G([form[0], form[1], form[2], [3, -1], [-3, .6]])); b.o("R3", ...G([[-1, -2.4]])[0], .8); for (const s of [-2.6, 2.8]) b.l("T1", G([[-10, s * .7], [-3, s * 1.5], [3, s * 1.5], [10, s * .7]]), 1.2, 1.2, 4)
}
//   the stone in its breast while it's still the ring's: long, with hard edges, dull, and two of its own ribs lie across it like the bars of a cage
const jewel = (b, x = 23, y = 7) => {
  const at = q => q.map(([u, v]) => [x + u, y + v]); b.p("K", at([[-10.4, 1.6], [-6, -5.6], [3, -8], [8.6, -3], [6, 5], [-3, 8]])); b.p("R0", at([[-9, 1.4], [-5.4, -4.4], [2.6, -6.6], [7, -2.6], [5, 4], [-2.6, 6.6]])); b.p("R1", at([[-9, 1.4], [-5.4, -4.4], [2.6, -6.6], [4, -2], [-3, 1.4]])); b.p("R2", at([[-6.6, -1.4], [-5, -4], [1.6, -5.8], [2.4, -3.4], [-3, -.4]])); b.l("R0", at([[-6, -2], [-1, -3], [2, -6]]), 1); b.l("B1", at([[-9, 3], [-4, 8.4]]), 1.4, 1)
  // the left one ends in a splinter before it's across, the right one lies flat, darker, and doesn't touch the sinews
  const l = at([[12, -9], [6, -9.4], [.6, -6.4]]); b.l("K", l, 5, 3); b.l("D1", l, 3, 2); b.l("D3", moved(l, -.2, -.7).slice(0, 2), 1.4, 1); b.p("K", at([[3, -10], [-1.4, -4], [-3.8, .6], [-1, -1.6], [2.8, -4]])); b.p("C2", at([[2, -8.6], [-1, -4.4], [-2.6, -1.2], [.6, -3.6], [2.4, -5.4]]))
  const f = at([[13.6, .6], [9.4, -.4], [4.6, 1.6], [.6, 5.4]]); b.l("K", f, 5, 3, 4); b.l("D1", f, 2.8, 1.8, 4); b.l("D2", f.slice(1), 1.4, 1, 3)
}
//   its backbone, bare, where it stands out under his fist: block, disc, block, each with its spur. bent: 1 as it was torn, 0 straight
const backbone = (b, bent) => {
  const P = lerp([[49.4, 15], [50.6, 20], [52, 25], [53.2, 30], [54.4, 35], [55.6, 40], [56.8, 45]], [[49.4, 15], [51, 21], [55, 26.6], [61, 30], [66.4, 34.4], [67, 41], [62.4, 46]], bent); b.l("K", P, 6.4, 3.4); b.l("B1", P, 4, 2)
  for (let i = 1; i < P.length; i++) { const [x, y] = P[i], [u, v] = P[i - 1], a = Math.atan2(y - v, x - u), c = Math.cos(a), n = Math.sin(a), k = 1.1 - .07 * i, G = q => q.map(([p, s]) => [x + k * (p * c + s * n), y + k * (p * n - s * c)]); b.p("K", G([[-2.6, -4], [2.6, -4], [2.8, 3.4], [4.6, 7.4], [-1, 5], [-2.6, 3.4]])); b.p("C1", G([[-1.6, -3], [1.6, -3], [1.8, 3.4], [3.2, 5.8], [-.6, 4], [-1.6, 3]])); b.p("C2", G([[-1.6, -3], [.4, -3], [.4, 3], [-1.6, 3]])) }
  for (const [u, v] of [[-3, 7], [1, 9], [4, 6]]) b.l("B1", [P.at(-1), [P.at(-1)[0] + u, P.at(-1)[1] + v]], 1.6, 1)
}
//   its heart while its chest stands open: long, flat, wet, and half of it under the torn edge above. No ball
const laid = (b, beat) => {
  const z = 1 + .12 * beat, G = q => q.map(([x, y]) => [26 + x * z, 3.4 + y * z]); b.p("M0", [[20, -2], [34, -6], [40, 10], [34, 16], [20, 15]]); b.p("K", G([[-9.4, 1.6], [-6, -2.8], [2, -3.8], [8.6, -2], [7, 3.4], [-1, 5.6], [-7, 5]])); b.p("B0", G([[-8, 1.6], [-5, -1.8], [2, -2.8], [7.2, -1.2], [5.8, 2.6], [-1, 4.4], [-6, 4]]))
  b.p("B1", G([[-7.4, 1.4], [-4.4, -.8], [2, -1.6], [4.6, .4], [-.6, 2.8], [-5, 2.8]])); b.l("E0", G([[-5.6, 1.6], [-1.4, .2], [2.6, -.2]]), 1.8 + beat, 1); b.l("K", G([[4.4, -3], [2.6, .4], [3.6, 3.8]]), 1.2); b.p("K", [[18, -6], [38, -9], [39, -1.4], [31, -1], [25, 1.4], [19, .4]]); b.l("R1", [[20, -1], [26, -.4], [32, -3]], 1.2, 1)
}
//   one band of steel, biting
const clamp1 = b => { b.l("K", [[41, 25], [59, 18]], 5); b.l("G1", [[41, 25], [59, 18]], 3.2); b.l("G3", [[41.4, 24], [59, 17]], 1); b.l("B2", [[43, 27.6], [45, 31]], 1.4, 1); b.l("B1", [[56, 22], [57, 27]], 1.4, 1) }
//   what presses against its ribs from inside, before they give way. k: 0 to 1
const presses = (b, k) => { pelt(b, [[33, -11], [22, -8 - k], [13 - 3 * k, -2], [8 - 5 * k, 6], [10 - 4 * k, 15], [18, 21 + k], [30, 20], [34, 8]], [["P2", [[31, -9], [21, -6], [13 - 3 * k, 0], [10 - 4 * k, 7], [16, 6], [26, -2]]]]); for (const [x, y] of [[0, -1], [-1.4, 5], [.6, 11]]) shaft(b, moved([[36, 2], [27, -3 - k], [16 - 3 * k, -3 - k], [9 - 5 * k, 2]], x, y), 2.6, 1.6, 4, ["D0", "D2"]); b.l("B1", [[7 - 5 * k, 0], [9 - 5 * k, 6], [6 - 5 * k, 12]], 1.4, 1) }
//   its ribs, bent open like the two halves of a gate, two up and out, two down. k: 1 as wide as they go, 0 as they'll lie round the drum
const WIDE = [[[41.6, -1], [33, -7], [19, -10], [4, -17]], [[44, 7], [36, 13], [24, 19], [11, 29]], [[46.4, 13], [41, 18], [34, 27]], [[30, 15], [23, 21], [14, 25]]]
const gate = (b, k) => { for (const [i, q] of RIBS.entries()) { const v = lerp(q, WIDE[i], k), [x, y] = v.at(-1), [u, w] = v.at(-2), l = Math.hypot(x - u, y - w) || 1, c = (x - u) / l, n = (y - w) / l; shaft(b, v, i < 3 ? 3.4 : 2.6, 2.4, 5, ["D1", "D3"]); b.p("K", [[x + 3.6 * n, y - 3.6 * c], [x + 5.4 * c, y + 5.4 * n], [x + 1.6 * c, y + 1.6 * n], [x + 3.6 * c - 3 * n, y + 3.6 * n + 3 * c]]); b.p("C2", [[x + 1.6 * n, y - 1.6 * c], [x + 3.6 * c, y + 3.6 * n], [x - 1.4 * n, y + 1.4 * c]]); b.r("B1", x - 1, y - 1, x - 1, y) } }
//   its chest when the drum has burst it: the hide thrown open to both sides, the edges red, and none of it over the ring with his finger in it. k: how far
const flaps = (b, k) => {
  for (const q of [[[34, -13], [24, -9], [12, -14 - 8 * k], [3, -22 - 10 * k], [9, -10 - 4 * k], [16, -3]], [[7, 14], [4, 19], [-3, 26 + 5 * k], [-13, 31 + 9 * k], [-9, 23 + 4 * k], [-3, 14]], [[37, 18], [39, 27 + 4 * k], [33, 36 + 8 * k], [32.6, 29 + 3 * k], [33, 19]]]) { pelt(b, q); b.l("B1", [q[0], q.at(-1), q.at(-2)], 2.4, 1); b.l("B2", [q[0], q.at(-1)], 1) }
}
//   what flies off when it's torn: rags of hide, each turning. k: 0 just off, 1 gone
const rags = (b, [x, y], k, n, seed, [u, v]) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = seed + i * 2.4, r = (6 + 5 * (i % 3)) * (1 - .5 * k), d = 10 + 34 * k * (.6 + .3 * (i % 3)), X = x + u * d + 9 * Math.sin(a) * (1 + k), Y = y + v * d + 8 * Math.cos(a) * (1 + k) + 26 * k * k, w = a + 5 * k, P = (p, q) => [X + p * Math.cos(w) - q * Math.sin(w), Y + p * Math.sin(w) + q * Math.cos(w)]; pelt(b, [P(-r, 0), P(-r * .2, -r * .4), P(r, -r * .1), P(r * .2, r * .5)]); if (i % 2) b.l("B1", [P(-r * .8, 0), P(r * .6, 0)], 1.4, 1) } }
//   the blood it costs: thrown the way the tear goes, then it falls. t: pictures since the blow
const spurts = (b, [x, y], t, n, seed, [u, v]) => { if (t < 0 || t > 9) return; for (let i = 0; i < n; i++) { const a = Math.sin(seed + i * 3.7), c = Math.cos(seed * 2 + i * 5.1), f = 2.4 + 2.2 * Math.abs(c), X = q => x + (u * f + 1.6 * a) * q, Y = q => y + (v * f + 1.4 * c) * q + .28 * q * q, w = 2.4 - .16 * t; b.l("K", [[X(t), Y(t)], [X(t + 1), Y(t + 1)]], w + 1.6); b.l(i % 3 ? "B1" : "B2", [[X(t), Y(t)], [X(t + 1), Y(t + 1)]], w, 1) } }
//   a blow: where steel goes through it something gives. Short thin splinters, no star
const hit = (b, [x, y], k, turn = 0) => { if (k <= 0) return; for (const [a, d, l] of [[20, 8, 9], [75, 7, 6], [130, 9, 11], [200, 7, 7], [250, 8, 10], [320, 9, 6]]) { const c = Math.cos((a + turn) * R), n = Math.sin((a + turn) * R), e = d * (2 - k); b.l("K", [[x + c * e, y + n * e], [x + c * (e + l * k + 1), y + n * (e + l * k + 1)]], 3, 2); b.l(a % 3 ? "C3" : "B2", [[x + c * e, y + n * e], [x + c * (e + l * k), y + n * (e + l * k)]], 1.4, 1) } }
//   chips of bone that a thing throws off as it breaks out. None is like the other, and none stands upright. t: pictures since then
const chips = (b, [x, y], t) => { if (t < 0 || t > 5) return; for (const [a, l, f] of [[205, 7, 3], [248, 4.4, 4.2], [300, 9, 3.4], [152, 5, 2.6]]) { const c = Math.cos((a + 9 * t) * R), n = Math.sin((a + 9 * t) * R), d = 9 + f * t, X = x + Math.cos(a * R) * d, Y = y + Math.sin(a * R) * d + .4 * t * t, q = [[X - c * l / 2, Y - n * l / 2], [X + c * l / 2, Y + n * l / 2]]; b.l("K", q, 4, 2.4); b.l("C1", q, 2.4, 1) } }
//   what it draws, but only where keep says so
const partly = (s, draw, keep) => { const t = new Sheet(s.w, s.h, s.ox, s.oy); t.s = s.s; t.m = s.m; draw(pen(t, HINGE, 0)); const [a, b, c, e, x, y] = t.m, det = a * e - b * c, d = new Uint32Array(t.data.buffer); for (let j = 0; j < t.h; j++) for (let i = 0; i < t.w; i++) if (d[j * t.w + i]) { const u = i + .5 - t.ox - x, v = j + .5 - t.oy - y; if (!keep((e * u - c * v) / det, (a * v - b * u) / det)) d[j * t.w + i] = 0 } s.lay(t, 0, 0) }
//   its hide halfway off its skull: the back of the head is bare already, over the snout it still sits, and between them it's stretched into strings. k: 0 to 1
const peeled = (s, b, place, jaw, k) => {
  const edge = 32 - 11 * k, back = b.turned(...place), off = b.turned(place[0], place[1], 1 + .06 * k, [place[3][0] - 5 * k, place[3][1] - 3 * k]), inv = -place[1] * R, [cx, cy] = place[0]; skull(back, jaw, 1)
  for (const [y0, y1, w] of [[-33, -29, 3.4], [-17, -16.6, 3], [-8, -7.6, 3]]) { const q = [off.at([edge - 2, y0]), back.at([edge + 3, (y0 + y1) / 2 + 1.4]), back.at([edge + 7 + 3 * k, y1])]; b.l("PR", q, w + 1.6, 2.6); b.l("P1", q, w, 1.2); b.l("B1", moved(q, 0, 1), 1.4, 1) }
  partly(s, p => head(p.turned(place[0], place[1], 1 + .06 * k, [place[3][0] - 5 * k, place[3][1] - 3 * k]), jaw, 0), (x, y) => { const u = x - cx, v = y - cy, X = cx + u * Math.cos(inv) - v * Math.sin(inv), Y = cy + u * Math.sin(inv) + v * Math.cos(inv); return X < edge + 2.4 * Math.sin(y * 1.3) && Y > -36 })
}
// Everything that says how it is in one moment. Its places are the gun's. In parts that have gone through the blow it's drawn as the gun is
//   spine, arm, tube, chest, stone, shut, face: 0 not yet, 1 done. What lies between is told by the numbers after them. bare: its backbone out under his fist, 1 bent to 0 straight, -1 not to be seen
export function forging({aim = 0, size = 1, headDeg = 0, headAt = [0, 0], jaw = 1, eye = 1, wing = ALIVE, far = 1, leg = 1, skin = 1, bare = -1, spine = 0, bands = 3, arm = 0, tube = 0, slide = 1, top = 0, claps = 0, chest = 0, swell = 0, open = 0, wander = null, gem = 0, hole = 0, off = 1, shut = 0, bolted = 0, peel = 0, face = 0, cock = 0, beat = 0, flying = [], blood = [], chip = -1, breaks = 0, load = 6, hits = []} = {}) {
  const s = new Sheet(260, 240, 150, 125); s.turn(...FIST, aim, size, -FIST[0], -FIST[1]); const b = pen(s, HINGE, 0), lit = 1
  if (far > 0) { const g = lerp([[45, -3], [52, -4], [52, -10]], [FAR.S, FAR.E, FAR.W], far), F = FAR.F.map(f => f.map(([x, y]) => [g[2][0] + (x - 68) * far, g[2][1] + (y + 34) * far])), w = {S: g[0], E: g[1], W: g[2], F, hip: lerp([52, 0], FAR.hip, far)}; web(b, w); fingers(b, F); limb(b, [w.S, w.E, w.W], 5, 3, 0) }
  legs(b, leg); if (bare >= 0) { backbone(b, bare); if (bare < 1) clamp1(b) }
  if (!arm) web(b, {...wing, skin})
  if (spine) { steelBack(b, {guard: arm, strap: arm, frame: chest, hump: 1}); if (arm) trigger(b, 0); grip(b, bands) }
  if (chest) shut && !open ? heart(b, beat, lit) : laid(b, beat)
  if (face) skull(b.turned(NECK, headDeg, 1, headAt), cock, lit)
  if (!chest) { spine || bare >= 0 ? torso(b, 0) : torso(b); if (breaks) presses(b, breaks); else if (!wander) jewel(b) } else if (!shut) flaps(b, chest)
  // the arm: first alive, then as it's bolted under the drum
  if (arm) upper(b)
  if (tube || arm) comes(s, b, slide, tube ? {tube: 1, top, step: slide <= 0 ? 1 : 0, drum: shut, hole} : {}, {fire: gem, load})
  if (chest && !shut) drum(b, lerp(7, -2, swell), lerp(12, 18, swell), Math.round(lerp(4, 12, swell)), load); if (chest && open) gate(b, open)
  if (arm) { forearm(b); if (skin > 0) web(b, {...wing, skin}) } else { limb(b, [wing.S, wing.E], 7, 5, 0); limb(b, [wing.E, wing.W], 5.6, 3.6, 0); b.l("K", [wing.W, [wing.W[0] + 2, wing.W[1] - 7]], 3.4, 2); b.l("C2", [wing.W, [wing.W[0] + 2, wing.W[1] - 6.6]], 2, 1) }
  const left = wing.F.slice(claps >= 1 ? 1 : 0).filter(f => f); if (claps >= 1) hand(b); if (hole) { stone(b, {gem, crack: 0}); claws(b, off); shine(b, gem, 0) } else fingers(b, left)
  if (arm) elbow(b, b, 0, 0)
  if (bolted) blade(b)
  if (shut && !open) ribs(b, gem * .6); if (bolted) plate(b)
  if (wander) bulge(b, ...wander)
  if (peel) peeled(s, b, [NECK, headDeg, 1, headAt], jaw, peel); else if (!face) head(b.turned(NECK, headDeg, 1, headAt), jaw, eye); chips(b, GEM, chip)
  for (const o of blood) spurts(b, ...o); for (const [at, k, n, seed, way] of flying) rags(b, at, k, n, seed, way); for (const [at, k, turn] of hits) hit(b, at, k, turn)
  return done(s)
}
// ---- the moments. 24 a second, 0 is the one in which his fist shuts round it
//   its wing drawn in before the pull, then the arm torn straight, its fingers spread before the mouth that comes out between them
const DRAWN = {S: [33, 1], E: [17, 24], W: [6, 8], F: [[[6, 8], [0, 0], [-5, -8], [-9, -15], [-11, -23]], [[6, 8], [-3, 5], [-11, 0], [-18, -6], [-23, -13]], [[6, 8], [-2, 11], [-10, 13], [-18, 13], [-25, 10]], [[6, 8], [2, 17], [0, 25], [2, 33], [6, 40]]], hip: [36, 28]}
const TORN = {S: [33, 11], E: [-9, 16], W: [-23, -3], F: [[[-23, -3], [-29, -15], [-36, -25], [-44, -32], [-53, -36]], [[-23, -3], [-33, -11], [-43, -17], [-54, -20], [-65, -19]], [[-23, -3], [-32, 2], [-42, 6], [-52, 12], [-60, 20]], [[-23, -3], [-27, 7], [-30, 16], [-31, 25], [-29, 34]]], hip: [16, 24]}
//   and where they close round the stone, as claws() has them
const CLAWS = [null, [[-23, -4], [-24, -13], [-31, -17], [-38, -16.4], [-41.6, -11]], [[-23, -4], [-26, -8.6], [-29, -9.6], [-31, -9], [-33, -8.4]], [[-23, -2.4], [-28, .4], [-33, -.4], [-34.4, -2], [-35.4, -4.4]]]
//   the way of the stone through the arm
const PATH = [[23, 7], [14, 14], [2, 16], [-9, 14], [-16, 6], [-23, -3], [-30, -8], GEM]
const along = (P, k) => { const v = clamp(k) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(v)); return lerp(P[i], P[i + 1], v - i) }
export const SPINE_ = 6, PULL = 13, TUBE_ = 22, CLAP = 27, BURST = 35, SHUT = 41, FACE = 46, RIP = 58, DONE = 65, BLOWS = [SPINE_, PULL, TUBE_, CLAP, BURST, SHUT + 1, FACE]
export function moment(t) {
  const seg = (a, b) => clamp((t - a) / (b - a)), o = {}, shake = Math.sin(t * .8), at = (a, list) => list[clamp(t - a, 0, list.length - 1)], last = [0, ...BLOWS].filter(a => t >= a).length - 1, since = t - [0, ...BLOWS][Math.max(0, last)]
  const after = a => t < a ? 0 : Math.exp(-(t - a) / 3), jolt = 1.4 * after(0) + after(SPINE_) + 1.2 * after(PULL) + .7 * after(TUBE_) + .5 * after(CLAP) + 1.2 * after(BURST) + .8 * after(SHUT) + .8 * after(FACE) + after(RIP)          // each blow goes through all of it and dies away
  // each blow throws it to where it stays until the next one. It doesn't shake to and fro: that would flicker
  o.aim = 5; for (const [a, from, to] of LIES) if (t >= a) o.aim = lerp(from, to, 1 - (1 - clamp((t - a + 1) / 4)) ** 3)
  // its face: pressed shut for a moment after each blow, then it looks at what's being done to it. Its head flies the other way each time
  const side = last % 2 ? 1 : -1, thrown = 3.4 * Math.exp(-since / 3.4); o.headAt = [side * thrown, -thrown * .4]; o.headDeg = 14 + 20 * clamp(jolt) + 3 * shake; o.jaw = clamp(.45 + .8 * jolt + .1 * shake, 0, t >= PULL && t < PULL + 4 || t >= BURST && t < BURST + 4 ? 1.24 : 1)
  o.eye = t >= FACE - 2 ? 0 : t >= SPINE_ && since < 3 ? 3 : t > BURST ? 2 : 1
  // one: its back is broken into a grip
  o.bare = at(SPINE_, [1, .75, .3]); if (t < SPINE_ || t > SPINE_ + 2) o.bare = -1; o.spine = t > SPINE_ + 2 ? 1 : 0; o.bands = clamp(t - SPINE_ - 2, 0, 3); o.leg = t < SPINE_ - 1 ? 1 : t < SPINE_ ? .8 : 0; o.far = t < SPINE_ - 1 ? 1 - .12 * Math.sin(t * .7) : clamp(1 - (t - SPINE_ + 2) / 4)
  // two: it draws its wing in, and it's torn out straight, further than it can go, and bolted
  const pulled = seg(SPINE_ + 1, PULL - 1), flaps = Math.sin(t * .7) * (1 - pulled); o.arm = t > PULL ? 1 : 0; o.skin = t < PULL ? 1 : t === PULL ? .7 : t < PULL + 3 ? .4 : 0
  o.wing = t < PULL ? mix(ALIVE, DRAWN, pulled * pulled) : t === PULL ? FAR_OUT : {...TORN, F: TORN.F.map((f, i) => f.map(([x, y], n) => [x + n * .3 * Math.sin(t * .4 + i), y + n * (.5 * Math.sin(t * .45 + i * 2) + (i === 3 ? .5 : 0))]))}
  if (t < PULL && pulled < 1) o.wing = {...o.wing, F: o.wing.F.map((f, i) => f.map(([x, y], n) => [x, y + 1.6 * n * flaps]))}
  // three: the barrel, out through its palm. Its longest finger is nailed along it
  o.tube = t >= TUBE_ ? 1 : 0; o.slide = t < TUBE_ ? 1 : at(TUBE_, [.88, .72, .5, .22, 0]); o.claps = t >= CLAP ? 1 : 0
  // four: the drum wants to where its heart is. It presses, the ribs stand open like a gate, and what was in there goes out through the arm
  o.breaks = t >= BURST - 3 && t < BURST ? at(BURST - 3, [.3, .7, 1]) : 0; o.top = o.chest = t >= BURST ? 1 : 0; o.swell = t < BURST ? 0 : at(BURST, [.6, .9, 1.1, 1]); o.shut = t >= SHUT ? 1 : 0; o.open = t < SHUT ? at(BURST, [.6, 1.1, 1, 1]) : at(SHUT, [.55, .15, 0]); o.load = t < SHUT ? 0 : 6
  if (t >= BURST && t <= SHUT) { const k = (t - BURST + .6) / (SHUT + 1 - BURST), a = along(PATH, k), b = along(PATH, k + .06), c = along(PATH, k - .06); o.wander = [a, [b[0] - c[0], b[1] - c[1]], k > .74 ? 1 : 0] } o.hole = t > SHUT ? 1 : 0; o.gem = o.hole ? .5 : 0; o.off = o.hole ? at(SHUT + 1, [.8, .3, 0]) : 0
  if (t >= BURST && !o.hole) { const k = seg(BURST + 2, SHUT + 1); o.wing = {...o.wing, F: o.wing.F.map((f, i) => i ? lerp(f, moved(CLAWS[i], -7 * Math.sin(k * 3), -9 * Math.sin(k * 3)), k) : f)} }
  // five: plate and clamp, and its face comes off: halfway, and there it hangs for half a second, screaming and stretched, before it gives (RIP)
  o.bolted = t >= SHUT + 2 ? 1 : 0; o.peel = t >= FACE - 1 && t < RIP ? at(FACE - 1, [.4, .62, .7, .73, .75, .77, .79, .81, .83, .85, .88, .92, 1]) : 0; o.face = t >= RIP ? 1 : 0; o.cock = o.face ? at(RIP, [1, 1, 1, .5, 0]) : 0; if (o.face) { o.headDeg = at(RIP, [12, 5, 0]); o.headAt = [0, 0] }
  o.flying = [[[50, 32], seg(SPINE_ - 1, SPINE_ + 6), 4, 5, [.2, .7]], [[-6, 10], seg(PULL, PULL + 7), 4, 1, [-.6, -.3]], [[14, 0], seg(BURST, BURST + 7), 4, 3, [-.5, -.8]], [[50, -22], seg(RIP - 1, DONE), 5, 2, [.8, -.1]]]
  o.blood = t >= DONE ? [] : [[[52, 26], t - SPINE_, 6, 3, [.5, .3]], [HINGE, t - PULL - 1, 7, 1, [-.5, -.7]], [[-22, -6], t - TUBE_, 5, 4, [-.8, -.2]], [[16, 6], t - BURST, 8, 2, [-.6, -.8]], [GEM, t - SHUT - 1, 5, 5, [-.1, -.9]], [[44, -24], t - RIP, 6, 6, [.7, -.5]]]
  o.hits = [[HINGE, t === PULL + 1 ? 1 : t === PULL + 2 ? .5 : 0, 0]]; o.chip = t - SHUT - 1
  return o
}
//   where the barrel points after each blow: from, to
const LIES = [[0, -14, -9], [SPINE_, -9, -13], [PULL, -13, -8], [TUBE_, -8, -10], [BURST, -10, -3], [SHUT, -3, -5], [FACE, -5, -4], [RIP, -4, -2], [DONE - 5, -2, 7], [DONE, 5, 5]]
const mix = (a, b, k) => Object.fromEntries(Object.keys(a).map(n => [n, lerp(a[n], b[n], k)]))
//   the one picture in which its arm is longer than an arm can be
const FAR_OUT = {S: [33, 8], E: [-15, 14], W: [-36, -5], F: [[[-36, -5], [-43, -15], [-51, -24], [-59, -32], [-67, -38]], [[-36, -5], [-46, -11], [-57, -16], [-68, -19], [-79, -19]], [[-36, -5], [-45, 0], [-55, 4], [-65, 10], [-72, 17]], [[-36, -5], [-40, 5], [-43, 14], [-44, 23], [-42, 32]]], hip: [24, 26]}
// ---- in the room. One yield for each picture; what is drawn goes to g (fury.js), and after the last one it is g.show()'s gun, in the same place
//   his right arm: from the shoulder to the elbow and from there to the wrist always the same two lengths
const S = [41, -75.6], U = 36, L = 30, joint = ([x, y]) => { const d = Math.hypot(x - S[0], y - S[1]) || 1, D = clamp(d, U - L + 1, U + L - .5), k = (U * U - L * L + D * D) / (2 * D), h = Math.sqrt(Math.max(0, U * U - k * k)), u = [(x - S[0]) / d, (y - S[1]) / d]; return [S[0] + u[0] * k + u[1] * h, S[1] + u[1] * k - u[0] * h] }
//   where the ring is, where he catches it, where he holds the gun
const RING = [-61, -34], CAUGHT = [8, -48], HELD = [18, -39]
//   OUT: pictures until he has it. LONG: all of them together; the blows fall at OUT + each of BLOWS
export const OUT = 6, LONG = OUT + DONE + 1
//   one moment of it: his arm and what is in his hand. from: where it comes from if it hasn't begun there, {grip, aim, k}, k: 1 still there, 0 not at all any more
const seg = (t, a, b) => clamp((t - a) / (b - a)), soft = k => k * k * (3 - 2 * k)
const happens = (me, g, t, from) => {
  // on the chair his forearm points at us and only gets its length as it turns. His hand is there before the thing is all the way out
  const {s} = me, reach = soft(seg(t, -OUT, 0)), drags = 1 - (1 - seg(t, 1, 5)) ** 3, jolts = [SPINE_, PULL, BURST, RIP].includes(t) ? 1 : 0; let grip = t < 0 ? lerp([38, -47], CAUGHT, reach) : lerp(CAUGHT, HELD, drags); grip[1] -= 4 * Math.sin(Math.PI * (t < 0 ? reach : drags)); if (t === PULL) grip[0] += 4; if (t === PULL + 1) grip[0] += 2; grip[1] += jolts; if (from) grip = lerp(grip, from.grip, from.k)
  const w = [grip[0] + 16, grip[1] + 1], turns = soft(seg(t, -OUT - 1, -OUT + 3)); Object.assign(s.armR, {what: "cramp", free: true, how: t < 0 ? lerp(-.2, .6, reach) : 2, out: 0, loose: 0, tap: -1, roll: Math.round(lerp(-160, -86, turns)), elbow: lerp([60, -55], joint(w), turns), wrist: w}); s.lowR = 0; s.band = t < -OUT + 2 ? {lit: 1, crack: 3} : null; g.forged = t
  // from the moment his fist shuts it's the hand that holds a gun, although there's none yet: his first finger lies along the body, and slips into the ring as soon as there is one
  const shut = t >= 0 && !(from && from.k < .5), aims = shut ? moment(t).aim : 0; if (shut) { const v = wristAt(grip, aims); Object.assign(s.armR, {what: "grasps", elbow: joint(v), wrist: v}) }
  if (t >= -OUT + 2) {
    const k = seg(t, -OUT + 1, 0), o = t < 0 ? {...moment(0), size: lerp(.3, 1, k), aim: lerp(50, -10, k), headDeg: 24} : moment(t), [x, y] = t < 0 ? lerp(RING, CAUGHT, k) : grip, at = t < 0 ? [x, y - 10 * Math.sin(Math.PI * k)] : [x, y]; if (from) o.aim = lerp(o.aim, from.aim, from.k)
    const holds = is => ({aim: o.aim, part: is, into: soft(seg(t, PULL, PULL + 3)), hole: through(grip, o.aim)}); if (shut) g.put(g.back, () => grasp(holds("thumb")), ...at, "forgethumb" + t + (from ? "," + from.k : "")); g.put(g.back, () => forging(o), ...at, "forge" + t + (from ? "," + from.k : "")); if (shut) g.put(g.over, () => grasp(holds("hand")), ...at, "forgehand" + t + (from ? "," + from.k : "")); const fades = 1 - seg(t, RIP, DONE), lies = o.wander?.[0] || (o.hole ? GEM : [23, 7]); g.lamps.push({x: Math.round(at[0] - 20), y: Math.round(at[1] - 24), z: 30, r: 50, k: .7 * fades}, {x: Math.round(at[0] + lies[0] - FIST[0]), y: Math.round(at[1] + lies[1] - FIST[1]), z: 12, r: 24, k: lerp(.25, .4, fades), own: 1})
  }
  return jolts
}
export function* forges(me, g) {
  const {s} = me, {left: l, right: r, mid: m} = s
  for (let t = -OUT; t <= DONE; t++) {
    const jolts = happens(me, g, t); if (t === -OUT) { me.onSound?.("split", 1); me.onFeel?.("tap") } if (t === -OUT + 2) me.onSound?.("wings", 1)
    if (t === 0) { me.onSound?.("claws", 1); me.onSound?.("screech", .8); me.onFeel?.("thud"); s.hop = 1 } if (t === 1) s.hop = 0
    if (t === SPINE_ || t > SPINE_ + 2 && t < SPINE_ + 6) { me.onSound?.(t === SPINE_ ? "crack" : "latch", t === SPINE_ ? 1 : .5); me.onFeel?.("tap") } if (t === PULL) { me.onSound?.("rips", 1); me.onSound?.("screech", .9) } if (t === PULL + 1) { me.onSound?.("latch", 1); me.onFeel?.("thud") }
    if (t === TUBE_) me.onSound?.("coils", .8); if (t === CLAP) { me.onSound?.("latch", .8); me.onSound?.("screech", .5); me.onFeel?.("tap") } if (t === BURST) { me.onSound?.("tear", 1); me.onSound?.("screech", 1); me.onFeel?.("thud") } if (t === SHUT + 1) { me.onSound?.("splinter", 1); me.onFeel?.("tap") } if (t === SHUT + 2) me.onSound?.("latch", 1); if (t === FACE - 1) { me.onSound?.("rips", .6); me.onSound?.("screech", .8); me.onFeel?.("tap") } if (t === RIP) { me.onSound?.("rips", 1); me.onSound?.("wet", 1); me.onFeel?.("thud") } if (t === DONE - 2) { me.onSound?.("click", 1); me.onFeel?.("tap") }
    m.look = -1; m.down = t < 4 ? .8 : .6; m.lid = .3; r.look = -1; l.ear = t < 0 ? 1 : .4; s.chest = jolts
    yield 1
  }
}
// He's called away before the shot: everything he has done to it runs backwards, and it's a ring again. k: how far it is, 0 to 1. Only for those few pictures, from wherever it has got to (g.forged) or from the finished gun, however he holds that (g.made)
export const undoes = (me, g, k) => {
  const u = g.undo ||= {t: g.made ? DONE : g.forged ?? -OUT, grip: [...g.grip], aim: g.aim}, t = Math.round(lerp(u.t, -OUT, soft(k))), was = g.forged; if (k < .2) me.onSound?.("coils", .6); if (t < 0 && was >= 0) me.onSound?.("ring", 1)
  happens(me, g, t, g.made && k < .5 ? {grip: u.grip, aim: u.aim, k: 1 - 2 * k} : null); me.s.act = {right: true, behind: [...g.back, ...g.mid], before: g.over, lamps: g.lamps}; g.back = []; g.mid = []; g.over = []; g.lamps = []
}
