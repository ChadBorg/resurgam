// The bat that pesters him: one of his own flock, a small pest. Its face carries all of it, so it's built of a few large flat planes, and nothing on it is round. One knows it again by the piece that's missing from its ear.
// Learned from photographs: a pallid bat screaming in a hand (the thin jaw that drops by seventy degrees, the lip drawn up in folds), the open mouth of another one (the two long teeth in the upper corners, nearly nothing between them), and a skeleton half in its skin (ribs side by side, all bowed one way).
import {MAT as M, Sheet, smooth, grain} from "./paint.js"
const R = Math.PI / 180
// The same drawing in two lights. By candles it has its own colours. While the shot stands there's only fire, so everything on it is one of its five tones, or black
//   K black, F fur from dark to light, S its bare skin, T tongue, W teeth, G gums, B blood, C bones, I and E the eye
export const ROOM = {K: [M.dark, -3], F0: [M.fur, -1], F1: [M.fur, 1.6], F2: [M.fur, 4], F3: [M.iron, 2.4], RIM: [M.batRim, .6], S0: [M.throat, -.6], S1: [M.lining, 2], S2: [M.tongue, 0], S3: [M.lash, 1], TH: [M.throat, -3], T1: [M.tongue, 0], T2: [M.lash, 3], W: [M.white, 5], G: [M.tongue, 0], E: [M.white, 4.4], V: [M.eye, -1], I: [M.dark, -6], B0: [M.eye, -3], B1: [M.eye, -1], B2: [M.eye, 1], C: [M.claw, 2.4], P: [M.tome, 3], Q: [M.ember, .6]}
export const FIRE = {K: [M.dark, -6], F0: [M.dark, -6], F1: [M.bat, -2.4], F2: [M.ember, -2], F3: [M.ember, -1], RIM: [M.ember, 1], S0: [M.ember, -2], S1: [M.ember, -1], S2: [M.ember, 1], S3: [M.ember, 2], TH: [M.dark, -6], T1: [M.ember, 1], T2: [M.ember, 2], W: [M.ember, 4], G: [M.ember, 2], E: [M.ember, 4], V: [M.ember, 1], I: [M.dark, -6], B0: [M.ember, -2], B1: [M.ember, -1], B2: [M.ember, 1], C: [M.ember, 2]}
// A hand that draws: everything in units of its own, laid at a place, so large, so far turned, and turned over
const hand = (s, col, [x, y] = [0, 0], k = 1, deg = 0, flip = false) => {
  const c = Math.cos(deg * R) * k, n = Math.sin(deg * R) * k, f = flip ? -1 : 1, set = () => { s.m = [f * c, f * n, -n, c, x, y]; s.s = k }
  return {
    at: ([a, b]) => [x + f * c * a - n * b, y + f * n * a + c * b],
    // a flat plane; sm: how smooth its edge is, 0 leaves it broken
    p(what, pts, sm = 5) { set(); const [m, lift] = col[what]; s.poly(sm ? smooth(pts, sm) : pts, m, {flat: true, lift}) },
    // a stroke that may run thin towards its end
    l(what, pts, w = 1, sm = 5, end = w) { set(); const [m, lift] = col[what], q = sm ? smooth(pts, sm, false) : pts; s.line(q, q.map((_, i) => (w + (end - w) * i / Math.max(1, q.length - 1))), m, {lift}) }
  }
}
const both = (h, pts, w, end) => { h.l("K", pts, w + 2, 4, end + 2); h.l("F1", pts, w, 4, end); h.l("F2", pts.map(([x, y]) => [x - .2 * w, y - .2 * w]), w * .45, 4, end * .4); h.l("RIM", pts.map(([x, y]) => [x + w * .42, y + w * .42]), 1, 4) }
// Fingers with claws out of one joint. Each: over which point, and where it ends
const claw = (h, a, tips, w = 3.4) => { for (const [mid, q] of tips) { h.l("K", [a, mid, q], w + 1.8, 4, 2.4); h.l("S2", [a, mid, q], w, 4, 1.6); h.l("W", [[(mid[0] + 2 * q[0]) / 3, (mid[1] + 2 * q[1]) / 3], q], 1.8, 0, 1) } }
// ---- its head from three quarters, looking to the left in its own frame. neck: where that is in the picture; it turns on it. jaw: by how many degrees the lower one hangs further than when it screams
//   eye: "wild" at whom it screams, "down" at what's at its breast, "torn" the blow, "dead". ears: 1 they lie back, long, less: flat against its skull. hurt: how far the blood has got
export function head(s, col, {neck, k, deg = 0, flip = false, eye = "wild", ears = 1, jaw = 0, hurt = 0, whole = false}) {
  const N = hand(s, col, [0, 0], k, deg, flip).at([92, 66]), h = hand(s, col, [neck[0] - N[0], neck[1] - N[1]], k, deg, flip), a = -jaw * R, J = l => l.map(([x, y]) => [64 + (x - 64) * Math.cos(a) - (y - 82) * Math.sin(a), 82 + (x - 64) * Math.sin(a) + (y - 82) * Math.cos(a)])
  const E = l => l.map(([x, y]) => [82 + (x - 82) * ears, 34 + (y - 34) * ears])
  if (ears === 1) { h.p("F0", [[50, 30], [70, 6], [104, -14], [124, -10], [110, 8], [84, 30]]); h.p("S0", [[60, 24], [76, 6], [104, -9], [114, -6], [102, 8], [82, 24]]) }
  const nick = whole ? [[104, 6]] : [[97, 9], [106, 28], [122, 4]], bare = whole ? [[108, 12]] : [[92, 18], [105, 35], [127, 9]]; h.p("F1", E([[58, 36], [74, 22], ...nick, [142, 2], [148, 14], [143, 26], [118, 46], [92, 52]]), 0); h.p("S1", E([[70, 36], [82, 24], ...bare, [136, 8], [138, 22], [112, 40], [94, 44]]), 0);          // the piece that is missing there is its mark if (ears < 1) h.p("S2", E([[84, 44], [100, 34], [120, 26], [134, 22], [112, 40], [94, 45]]))
  for (const q of [[[88, 24], [90, 32], [98, 40]], [[122, 24], [122, 28], [124, 32]]]) h.l("S0", E(q), 2.4); h.l("RIM", E([[92, 52], [118, 46], [143, 26]]), 1.8, 5, 1.3); h.l("RIM", E([[74, 22], [97, 9], ...(whole ? [] : [[106, 28]])]), 1.2, 0); h.l("RIM", E([...(whole ? [[97, 9]] : [[106, 28]]), [122, 4], [142, 2]]), 1.2, 0)
  // fur in tufts that all point back
  h.p("F0", [[34, 40], [46, 26], [66, 22], [88, 30], [104, 46], [114, 60], [106, 64], [116, 78], [105, 80], [112, 96], [98, 95], [100, 110], [86, 106], [78, 118], [68, 108], [54, 92]], 0)
  h.p("F1", [[38, 42], [48, 30], [66, 27], [84, 34], [98, 50], [103, 62], [97, 64], [105, 77], [96, 79], [101, 93], [90, 91], [90, 104], [78, 101], [72, 110], [60, 92]], 0); h.p("F2", [[48, 34], [62, 30], [78, 34], [88, 44], [78, 42], [80, 50], [68, 46], [66, 54], [58, 48]], 0)
  h.p("F2", [[62, 74], [76, 64], [92, 68], [86, 74], [98, 82], [88, 83], [93, 93], [84, 91], [82, 103], [74, 99], [68, 107], [64, 96]], 0); h.p("F3", [[68, 88], [80, 80], [77, 87], [90, 87], [80, 93], [80, 101], [72, 97], [68, 105], [64, 96]], 0)
  for (const q of [[[114, 60], [106, 64]], [[116, 78], [105, 80]], [[112, 96], [98, 95]]]) h.l("RIM", q, 1.4, 0)
  // its snout: bare skin, short, drawn up in folds, and on it the leaf that makes a bat of it
  h.p("S1", [[10, 58], [12, 48], [22, 40], [38, 34], [54, 37], [63, 52], [65, 72], [54, 64], [40, 58], [26, 59], [13, 66]]); h.p("S2", [[11, 59], [18, 52], [32, 48], [46, 49], [58, 57], [65, 73], [52, 64], [40, 58.6], [26, 59.6], [13, 66]]); h.l("K", [[13, 67], [26, 61], [40, 59.4], [53, 65], [65, 77]], 2.6)
  for (const q of [[[20, 60], [24, 55], [23, 49]], [[30, 58], [33, 53], [31, 47]], [[41, 57.4], [45, 52], [43, 45]], [[52, 61], [56, 56], [55, 50]]]) { h.l("S0", q, 1.8); h.l("S3", q.map(([x, y]) => [x + 2, y]), 1.2) }
  for (const q of [[[32, 40], [38, 45], [37, 52]], [[40, 37], [47, 42], [47, 50]], [[48, 36], [55, 42], [57, 51]]]) h.l("S0", q, 2)
  h.p("S0", [[11, 58], [12, 49], [17, 41], [25, 32], [31, 41], [32, 49], [29, 56], [20, 59]]); h.p("S2", [[14, 55], [16, 47], [24, 35], [28, 43], [28, 51], [20, 56]]); h.p("S3", [[15, 54], [17.6, 46], [23.6, 37], [23, 46], [20, 55]]); h.p("K", [[14, 56], [17, 53], [18, 57], [15, 59]], 0); h.p("K", [[23, 55], [27, 52], [27, 56]], 0)
  // its mouth: black, and the tongue lies in it like a spoon, lighter than all else
  const [c0, c1, c2, c3, c4] = J([[58, 100], [46, 112], [35, 120], [29, 112], [25, 94]]); h.p("K", [[14, 68], [27, 62], [40, 60], [54, 66], [66, 77], [68, 88], c0, c1, c2, c3, [(25 + c4[0]) / 2, (94 + c4[1]) / 2], [19, 80]]); h.p("G", [[16, 68], [27, 62.6], [40, 61], [52, 66], [62, 75], [60, 77], [50, 70], [40, 66], [28, 67], [18, 72]], 0); h.p("TH", [[48, 74], [60, 78], [65, 86], [58, 96], [46, 96], [42, 84]])
  h.p("T1", J([[35, 116], [32, 102], [36, 90], [45, 84], [52, 88], [59, 90], [56, 102], [47, 112], [39, 118]])); h.p("T2", J([[36, 112], [35, 100], [39, 91], [45, 88], [45, 98], [42, 107]])); h.l("S1", J([[41, 111], [46, 103], [50, 92]]), 1.6)
  // the lower jaw is thin and has fur right up to its teeth. No lips
  h.p("F1", J([[64, 80], [72, 90], [68, 108], [55, 124], [40, 132], [30, 129], [27, 119], [31, 115], [36, 121], [48, 112], [60, 98]])); h.p("F2", J([[70, 98], [66, 110], [54, 123], [41, 131], [33, 128], [41, 125], [52, 116], [62, 104]])); h.l("S0", J([[61, 92], [58, 101], [48, 113], [37, 121.6], [31, 116]]), 3); h.l("G", J([[56, 100], [47, 110], [38, 118]]), 1.4); h.l("RIM", J([[69, 106], [56, 125], [41, 132.4]]), 1.2)
  h.p("W", [[20, 68], [29.6, 65], [27, 91]], 0); h.p("W", [[13.6, 69], [18, 68], [16, 80]], 0); for (const [x, y, d] of [[38, 66, 7], [46, 68.6, 8], [54, 73, 7]]) h.p("W", [[x - 3, y - 1.6], [x + 3, y + .8], [x - .6, y + d]], 0)
  h.p("W", J([[28, 119], [36, 117], [30, 97]]), 0); for (const [x, y] of [[43, 113], [50, 107], [57, 100]]) h.p("W", J([[x - 2.6, y + 2], [x + 2.6, y - 2.4], [x - 1.6, y - 7]]), 0)
  // its eye, the same as every bat's in the big scenes: a slanting almond, dark round its edge, in it a black bead with one hard light. Attacking there's no white at all, and the brow cuts it off towards the nose. Only in fear the bead slides aside and leaves one sliver of white, and the lids are swollen red
  if (eye === "dead") { h.p("S0", [[38, 51], [45, 44], [56, 42], [64, 48], [56, 55], [46, 56]]); h.p("G", [[43, 51], [48, 48], [56, 47], [60, 49], [55, 52], [48, 53]]); h.l("F1", [[39, 49], [50, 44.6], [64, 48]], 3.4) } else {
    const fear = eye === "torn" || eye === "down", O = [[38, 52], [44, 44.6], [53, 41], [62, 43], [66, 49], [60, 55], [50, 57.4], [42, 56]], big = f => O.map(([x, y]) => [52 + (x - 52) * f, 49.4 + (y - 49.4) * f]); if (fear) h.p("S1", big(1.34)); h.p("K", big(1.12)); if (fear) h.p("E", big(.94))
    const [x, y] = eye === "torn" ? [50, 46.4] : fear ? [48.4, 50.6] : [52, 49.4]; h.p("I", fear ? Array.from({length: 9}, (_, i) => [x + 8.2 * Math.cos(i * .7), y + 6.8 * Math.sin(i * .7)]) : big(.96)); if (!fear) h.l("S3", [[41, 58], [50, 61], [62, 57]], 3, 5, 2)
    const d = Math.max(4.6, 1.5 / k); h.p("W", [[x - 5, y - 4.8], [x - 5 + d, y - 4.8], [x - 5 + d, y - 4.8 + d], [x - 5, y - 4.8 + d]], 0)
    if (fear) { h.p("F0", [[33, 40], [42, 33], [54, 32], [70, 38], [73, 48], [64, 42], [54, 38], [44, 40], [37, 46]], 0); h.l("F3", [[37, 39], [46, 34.4], [58, 34.6], [68, 39]], 2.2, 5, 1) } else { h.p("F0", [[33, 56], [37, 46], [50, 38], [70, 33], [77, 44], [66, 42], [55, 44], [46, 50]], 0); h.l("F3", [[38, 48], [50, 40.4], [67, 35.6]], 2.2, 5, 1) }
  }
  if (hurt) for (const [q, w] of [[[[45, 58], [43, 68], [45, 80], [42, 90]], 3.4], [[[58, 56], [62, 66], [60, 72]], 2.6], [[[24, 58], [23, 64], [21, 67]], 2.4], [[[110, 44], [114, 56], [112, 70]], 3]].slice(0, Math.ceil(4 * hurt))) { h.l("B1", q, w + 1, 5, 1); h.l("B2", q, w * .5, 5, 1) }
}
// ---- its breast from in front, closed all round, with bristling edges; 0,0 is where it's hit
const HIDE = [[-12, -46], [0, -44], [8, -50], [16, -43], [27, -44], [30, -33], [40, -28], [36, -18], [44, -8], [36, -3], [40, 9], [31, 12], [31, 24], [21, 24], [17, 36], [8, 33], [1, 44], [-6, 34], [-15, 37], [-19, 26], [-30, 25], [-31, 13], [-41, 9], [-36, -2], [-44, -10], [-36, -18], [-39, -30], [-29, -33], [-26, -44]], inner = d => HIDE.map(([x, y], i) => [x * (i % 2 ? d : d - .1), -4 + (y + 4) * (i % 2 ? d : d - .1)])
export function breast(s, col, at, k, deg = 0, open = 0) {
  const h = hand(s, col, at, k, deg); h.p("F0", HIDE, 0); h.p("F1", inner(.93), 0)
  for (let y = -40, j = 0; y < 34; y += 8, j++) for (let x = -34; x < 36; x += 8) { const a = grain(x + 40, y + 60), b = grain(y + 9, x + 77), X = x + 4 * a - 2 + 4 * (j % 2), Y = y + 4 * b - 2; if (Math.hypot(X / 35, (Y + 4) / 36) < 1 && (!open || Math.abs(X) > 20)) h.p(b < .74 || X > 14 ? "F2" : "F3", [[X - 2.6, Y - 4], [X + 2.6, Y - 4], [X + a, Y + 5.4]], 0) }
  for (const [i, j] of [[9, 12], [13, 16], [17, 19], [20, 22], [4, 7]]) h.l("RIM", HIDE.slice(i, j + 1), 1.2, 0)
  if (open) cage(h)
}
// Torn open lengthwise from inside, and the light stands in it. The ribs are bent outwards like the two wings of a door, side by side, no two as long, and round them there's still fur
function cage(h) {
  const side = (w, d, y0, y1, j, q) => { const l = []; for (let i = 0, y = y0; y <= y1; y += 4, i++) l.push([d * (w * Math.sin(Math.PI * Math.min(1, Math.max(0, (y - y0) / (y1 - y0)))) ** .6 + (i % 2 ? 1 + (j - 1) * grain(q + i, 3) : -j * .4 * grain(q + i, 5))), y]); return l }
  for (const [c, w, y0, y1, j, q] of [["B0", 19, -40, 30, 5, 1], ["B1", 14.6, -37, 27, 4, 20], ["B2", 11, -34, 24, 2.4, 40]]) h.p(c, [...side(w, -1, y0, y1, j, q), ...side(w, 1, y0, y1, j, q + 9).reverse()], 0)
  h.p("W", [...side(7.6, -1, -31, 21, 1.6, 60), ...side(7.6, 1, -31, 21, 1.6, 70).reverse()], 0)
  for (const [i, y] of [-26, -17, -8, 1, 10, 19].entries()) for (const d of [-1, 1]) {
    const n = d < 0 ? [13, 17, 19, 11, 16, 11][i] : [15, 11, 18, 18, 14, 8][i], P = [[d * 8, y + 1], [d * (8 + n * .4), y - 3.4], [d * (8 + n * .8), y - 3], [d * (8 + n), y + 2.4]], [ex, ey] = P[3]; h.l("K", P, 7, 5, 5.4); h.l("C", P, 4.4, 5, 3.2); h.l("W", P.map(([x, u]) => [x, u - 1]), 1.5, 5)
    h.p("W", [[ex - d, ey - 2.6], [ex + d * 4, ey + 1.6], [ex + d, ey + .4], [ex + d * 2.4, ey + 3.4], [ex - d, ey + 2]], 0); h.l("B1", [P[0], P[1]], 2, 0, .6)
  }
}
// ---- fire that's torn, as a camera catches it: no star, a ball with rags, further up than down. seed: another one
const ball = (r, seed, up = 1.25, n = 40) => Array.from({length: n}, (_, i) => { const a = i / n * 2 * Math.PI, v = grain(i + seed * 50, seed) * .5 + .5 * grain((i >> 2) + seed * 31, seed + 7), lick = i % 7 === seed % 7 ? .34 : 0, q = r * (.62 + .46 * v + lick), y = -Math.sin(a) * q; return [Math.cos(a) * q, y < 0 ? y * up : y] })
export function fires(s, col, [x, y], r, tones, seed = 1) { const h = hand(s, col, [x, y]); tones.forEach((t, i) => { const q = r * (1 - i / (tones.length + .6)); h.p(t, ball(q, seed + i, 1.3).map(([a, b]) => [a, b - .16 * (r - q)]), 2) }) }
// The light behind it all, behind his gun, his fist and the nearest of his heads: smoke, lit from inside. What's black stands before it, or nobody finds it
export function glow() { const s = new Sheet(230, 230, 110, 120); fires(s, FIRE, [4, -8], 78, ["S0", "S1"], 3); fires(s, FIRE, [2, 12], 58, ["S1", "S2"], 5); return s.straight() }
// ---- what it's made of, each piece by itself, as it flies, lies there and is dragged up again. All of them: s, colours, where, how large, how far turned, turned over
//   half its breast: a slab of hide out of which the ribs stand, side by side, all bowed one way
export function ribs(s, col, at, k, deg, flip, n = 5) {
  const h = hand(s, col, at, k, deg, flip); h.p("K", [[2, -34], [14, -38], [21, -31], [30, -27], [28, -15], [36, -8], [29, 1], [33, 12], [24, 16], [23, 27], [12, 28], [4, 35]], 0); h.p("F1", [[7, -30], [14, -33], [19, -27], [26, -23], [23, -12], [30, -7], [24, 1], [27, 10], [19, 13], [18, 23], [9, 26]], 0); h.p("F2", [[12, -28], [18, -24], [20, -12], [24, -6], [18, 0], [19, 9], [13, 14], [14, -4]], 0)
  h.p("B0", [[2, -34], [8, -24], [3, -14], [10, -4], [4, 8], [9, 18], [4, 35], [12, 22], [15, 4], [14, -12], [12, -26]], 0); h.l("RIM", [[14, -38], [21, -31], [30, -27], [28, -15], [36, -8], [29, 1], [33, 12], [24, 16]], 2, 0)
  for (let i = 0; i < n; i++) { const y = -24 + 11 * i, b = [17, 25, 28, 23, 15][i], P = [[13, y + 4], [2, y - 4], [13 - b * .8, y - 4], [13 - b, y + 5]]; h.l("K", P, 8.6, 5, 6.4); h.l("C", P, 5, 5, 3.2); h.l("W", P.map(([x, u]) => [x, u - 1.4]), 1.8, 5, 1) }
}
//   a wing, torn off at the shoulder: the arm, its fingers, and between them the skin in holes
export function wing(s, col, at, k, deg, flip, torn = true) {
  const h = hand(s, col, at, k, deg, flip), T = [[66, -36], [72, -2], [54, 24], [28, 32]], W = [36, -28]; h.p("S0", [[4, 4], [16, -18], W, T[0], [60, -18], T[1], [56, 8], T[2], [40, 18], T[3], [20, 16]], 0); h.p("S1", [[10, 2], [19, -12], [36, -22], [56, -28], [54, -15], [62, -4], [51, 5], [49, 17], [37, 13], [28, 24], [20, 11]], 0); h.p("S2", [[22, -8], [36, -18], [46, -18], [44, -8], [32, 2], [24, 4]], 0)
  if (torn) for (const q of [[[46, -8], [54, -12], [52, -1], [45, 0]], [[30, 8], [39, 6], [35, 16]]]) h.p("K", q, 0); for (const q of T) { h.l("K", [W, q], 4, 0, 2); h.l("RIM", [[W[0] + 1.6, W[1] + 1.6], q], 1.6, 0) } both(h, [[0, 6], [16, -18], W], 7, 4.6); h.l("W", [W, [39, -36], [36, -42]], 3, 4, 1.4); if (torn) { h.p("B1", [[-6, 2], [2, 0], [7, 6], [3, 13], [-3, 15], [-1, 8], [-8, 8]], 0); h.l("C", [[-7, 7], [2, 6]], 4, 0, 2.6) }
}
//   a string of its spine: so many joints, bent like a whip
export function spine(s, col, P, k, n = 6, from = 1, to = .7) { const q = smooth(P, 8, false), h = hand(s, col); h.l("B0", P, 5 * k * from, 6, 4 * k * to); h.l("B1", P, 2 * k, 6, 2 * k * to); for (let i = 0; i < n; i++) { const j = Math.min(q.length - 2, Math.round(i * (q.length - 1) / Math.max(1, n - 1))), [x, y] = q[j], [u, v] = q[Math.max(0, j - 1)], [a, b] = q[j + 1], z = k * (from + (to - from) * i / n), g = hand(s, col, [x, y], z, Math.atan2(b - v, a - u) / R - 90); g.p("K", [[-14, 5], [-6, -5], [6, -5], [14, 5], [6, 5.6], [-6, 5.6]], 0); g.p("C", [[-12, 4], [-5, -2.6], [-3, -4], [3, -4], [5, -2.6], [12, 4], [4, 2.4], [3, 4.4], [-3, 4.4], [-4, 2.4]], 0); g.p("W", [[-8, .6], [-3, -3.6], [2, -3.6], [1, -.6], [-3, 0]], 0); g.p("K", [[-1, .6], [2, .6], [1, 3]], 0) } }
//   a leg with its claw
export function leg(s, col, at, k, deg, flip) { const h = hand(s, col, at, k, deg, flip); both(h, [[0, 0], [16, -7], [27, 6]], 7, 5); h.p("B1", [[-5, -4], [3, -4], [4, 4], [-4, 5]], 0); claw(h, [27, 6], [[[35, 3], [43, 7]], [[34, 11], [39, 19]], [[27, 15], [26, 24]]], 4.4) }
// Blood goes in ropes: thick where it comes from, thinner, bent, and at the end a drop that has torn off. Each: which way, how far, how thick, how much it's bent
const ropes = (h, [x, y], list) => { for (const [deg, l, w, bend = 0] of list) { const c = Math.cos(deg * R), n = -Math.sin(deg * R), P = [[x + 6 * c, y + 6 * n], [x + .5 * l * c - bend * n, y + .5 * l * n + bend * c], [x + l * c, y + l * n]]; h.l("K", P, w + 2.4, 6, 1.6); h.l("B1", P, w, 6, .8); h.l("B2", P.map(([a, b]) => [a - .8, b - .8]), w * .4, 6, .6); const [a, b] = [x + (l + 6) * c, y + (l + 6) * n]; h.l("B1", [[a, b], [a + 3 * c, b + 3 * n]], Math.max(1.4, w * .6), 0, 1) } }
// A paper with a sign on it, torn off its thread: a strip that curls, so one half of it stands in the light and the other doesn't. In the fire it's light and the sign is black, by candles it's dark and the sign glows. Its lower edge is torn
export const slip = (s, col, at, deg, i, k = 1, c = 3) => {
  const h = hand(s, col, at, k, deg), fire = col === FIRE, X = y => c * Math.sin(y / 24 * Math.PI) * (i % 2 ? 1 : -1), strip = (a, b, y0 = 0, y1 = 24) => { const L = [], Q = []; for (let y = y0; y <= y1; y += 4) { L.push([X(y) + a, y + (y === 24 ? a * .5 : 0)]); Q.push([X(y) + b, y + (y === 24 ? -b * .6 : 0)]) } return [...L, ...Q.reverse()] }
  h.p("K", strip(-5.4, 5.4).map(([x, y]) => [x, y < 1 ? y - 1.4 : y > 21 ? y + 1.4 : y]), 0); h.p(fire ? "S3" : "P", strip(-4, 4), 0); h.p(fire ? "W" : "P", strip(-4, 4, 4, 16), 0); h.p(fire ? "S2" : "K", strip(2.4, 4, 12, 24), 0)
  const ink = fire ? "K" : "Q", at_ = (x, y) => [X(y) + x, y]; for (const l of [[[[-2, 5], [2, 5]], [[0, 3], [0, 10]], [[-2, 9], [2, 11]]], [[[-2, 3], [2, 7], [-2, 11]], [[2, 3], [2, 11]]], [[[0, 3], [2, 6], [0, 10], [-2, 6], [0, 3]]]][i % 3]) h.l(ink, l.map(q => at_(...q)), 1.4, 0); h.l(ink, [at_(-2, 14), at_(2, 14)], 1.4, 0); h.l(ink, [at_(0, 14), at_(0, 19)], 1.4, 0)
}
//   a loop of its guts
const gut = (h, P, w) => { h.l("K", P, w + 2.6, 7, w * .6 + 2); h.l("S1", P, w, 7, w * .6); h.l("S3", P.map(([x, y]) => [x - w * .22, y - w * .25]), w * .3, 7, w * .2) }
// ---- the shot. 0,0 is the mouth of the barrel. It bursts from the breast: the ribs go apart in two halves, the wings are off, the head flies and still screams and drags its spine behind it, and in the middle of all that stands the fire. One still sees what it was, because every piece flies out from where it sat
export function struck() {
  const s = new Sheet(290, 220, 110, 110), h = hand(s, FIRE), C = [-3, -19], SKIN = {...FIRE, S0: FIRE.K, S1: FIRE.S0, S2: [M.ember, -1.4], RIM: FIRE.S2}
  wing(s, SKIN, [10, -44], .8, -36); wing(s, SKIN, [26, 2], .74, 4)
  ropes(h, C, [[2, 70, 6, 9], [50, 44, 6, 4], [84, 40, 6, -5], [112, 42, 5, 5], [166, 36, 6, -5], [198, 36, 6, 6], [-34, 50, 6, 7], [-52, 40, 4, -5]])
  fires(s, FIRE, [-3, -19], 28, ["S1", "S2", "S3", "W"], 11)
  leg(s, FIRE, [-17, 10], .7, 100, true)
  ribs(s, FIRE, [-21, -26], .52, 12, true); ribs(s, FIRE, [15, -38], .52, -56)
  gut(h, [[13, -14], [21, -9], [16, 0], [22, 8], [30, 3], [25, -5], [33, -9], [37, 1]], 3.4)
  spine(s, FIRE, [[12, -18], [22, -14], [34, -14], [46, -18], [54, -25]], .62, 6, .7, 1)
  head(s, FIRE, {neck: [56, -26], k: .31, deg: -20, flip: true, eye: "torn", jaw: 12, hurt: 1})
  for (let i = 0; i < 44; i++) { const a = grain(i, 2) * 2 * Math.PI, l = 26 + 46 * grain(i, 9), x = C[0] + l * Math.cos(a) * 1.2, y = C[1] - l * Math.sin(a) * .9; h.l(i % 3 ? "B2" : i % 2 ? "K" : "C", [[x, y], [x + 4 * Math.cos(a), y - 4 * Math.sin(a)]], 1 + 2.4 * grain(i, 4), 0, .8) }
  return s.straight()
}
// The papers the blast has torn off his gun, before everything. 0,0 is the mouth of the barrel
export function papers() { const s = new Sheet(200, 200, 90, 80); for (const [i, x, y, deg, k, c] of [[0, -16, 26, 58, .86, 4], [1, 34, 38, -64, 1, 4], [2, -26, 64, 14, .8, -3], [5, 40, 68, -24, .9, 4]]) slip(s, FIRE, [x, y], deg, i, k, c); return s.straight() }
// ---- the one that sleeps in his ring, while it's torn into a gun. g: from a place of the gun to one of the sheet, aim: where the gun points. Behind the gun its wings, before it what isn't gun yet
const WET = {...ROOM, S0: [M.throat, -1], S1: [M.lining, 0], S2: [M.lining, 2], F1: [M.batArm, 0], F2: [M.batArm, 2]}
export function behind(s, g, aim) { s.group(() => wing(s, WET, g([6, -4]), .72, -aim + 158, true), M.batRim, -.8); s.group(() => wing(s, WET, g([18, 8]), .62, -aim + 74), M.batRim, -.4) }
export function before(s, g, aim) {
  const h = hand(s, ROOM), G = l => l.map(g), string = (P, w = 1.6) => { h.l("K", G(P), w + 1.8, 4); h.l("S2", G(P), w, 4); h.l("S3", G(P).map(([x, y]) => [x - .4, y - .5]), .8, 4) }
  // the front of the barrel is still flesh, burst open like a flower: four raw bones stand out of it that are to be one, and tendons already pull them together
  for (const [q, m] of [[[[42, -5], [53, -17], [52, -11], [55, -8], [61, -7], [50, -3]], [[45, -5], [51, -12], [51, -9], [54, -6], [49, -4]]], [[[44, 0], [60, -5], [55, 0], [60, 7], [48, 4]], [[47, 0], [55, -2], [52, 1], [55, 4], [48, 3]]], [[[42, 5], [58, 6], [53, 9], [51, 17], [45, 8]], [[45, 6], [53, 7], [50, 9], [49, 12], [46, 8]]]]) { h.p("S0", G(q), 0); h.p("S1", G(m), 0) }          // and between them the skin tears
  h.p("K", G([[37, -5], [46, -9], [53, -11], [50, -4], [60, -1], [51, 3], [55, 11], [46, 9], [37, 7]]), 0); h.p("S1", G([[38, -3], [46, -6], [50, -7], [48, -2], [55, 0], [48, 3], [51, 8], [45, 7], [38, 5]]), 0); h.p("S2", G([[39, 0], [45, -2], [50, 1], [45, 4], [39, 3]]), 0); h.p("B0", G([[43, -1], [49, 0], [46, 3], [42, 2]]), 0)
  for (const [P, w] of [[[[36, -2], [45, -6], [52, -13], [54, -21]], 3], [[[36, 4], [45, 7], [51, 13], [51, 20]], 3], [[[38, 0], [48, -3], [58, -4], [66, -10]], 3], [[[38, 2], [48, 5], [58, 5], [65, 10]], 2.6]]) { h.l("K", G(P), w + 2.4, 5, 2); h.l("C", G(P), w, 5, .8); h.l("W", G(P.slice(0, 3)).map(([x, y]) => [x - .5, y - .6]), .8, 5, .7) }
  // its ribs close round the drum like fingers, from both sides, and between them it burns
  for (const [x, a, b] of [[12.4, -7, 5], [7, -8, 6], [1.6, -8, 5], [9.8, 16, 7.4], [4.4, 17, 8]]) { const m = (a + b) / 2, P = [[x - 1, a], [x + 2.6, (a + m) / 2 - 1], [x + 2.2, m], [x, b]]; h.l("K", G(P), 4.4, 5, 2.4); h.l("C", G(P), 2.6, 5, 1); if (a < -7.5 || b > 7.9) h.l("W", G(P).map(([u, v]) => [u - .3, v - .6]), .9, 5, .7) }
  // its head tears itself away from where the hammer is to be, on what's left of its neck, and three tendons hold it
  const N = g([-24, -26]), [a, b, c] = [g([-9, -1]), g([-13, -12]), N]; for (const [u, v] of [[[-3, -5], [-8, -24]], [[-12, 5], [-31, -18]]]) string([u, [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], v], 1.4); h.l("K", [a, b, c], 10, 6, 9); h.l("S0", [a, b, c], 7.6, 6, 7); h.l("S2", [a, b, c].map(([x, y]) => [x - 1.6, y - 1]), 2.4, 6, 2); spine(s, ROOM, [a, b, c], .42, 4, .8, 1)
  s.group(() => head(s, ROOM, {neck: N, k: .27, deg: 18, eye: "torn", jaw: 14, hurt: 1, whole: true}), M.batRim, -.6)
  for (const [x, y, l] of [[52, 18, 6], [47, 8, 9], [-22, -20, 6], [6, 19, 7]]) { const [u, v] = g([x, y]); h.l("B1", [[u, v], [u, v + l]], 2, 0, 1); h.l("B2", [[u, v + l + 3], [u, v + l + 5]], 2, 0, 2) }
}
// ---- alive and at him: small, quick and shameless. 0,0 is its breast, it looks to the left. up: how far its wings are lifted, in degrees. grab: where its two feet hold on, seen from its breast, or null
export function comes({up = 20, down = -10, jaw = 0, eye = "wild", grab = null, deg = 0} = {}) {
  const s = new Sheet(170, 150, 85, 80), h = hand(s, ROOM), W = {...ROOM, K: [M.dark, -1], S0: [M.batSkin, 0], S1: [M.lining, -.4], S2: [M.lining, 1.4], F1: [M.batArm, 1], F2: [M.batArm, 3], RIM: [M.batArm, 2], W: [M.claw, 2]}; s.group(() => wing(s, W, [4, -3], .47, -up, false, false), M.batRim, -.4)
  s.group(() => { for (const [i, [x, y]] of [[-9, 14], [3, 17]].entries()) { const [a, b] = grab?.[i] || [x, y]; both(h, [[i ? 3 : -4, 6], [(a + (i ? 5 : -5)) / 2 - 2, (b + 6) / 2 + 2], [a, b]], 2.6, 1.8); claw(h, [a, b], [[[a - 2.4, b + 1], [a - 3.6, b + 4]], [[a, b + 2], [a - .6, b + 5]], [[a + 2, b + 1.4], [a + 2.6, b + 4.4]]], 1.4) } }, M.dark, 0)
  s.group(() => { h.p("F0", [[-9, -8], [-2, -13], [7, -11], [12, -4], [10, 3], [12, 8], [6, 9], [4, 15], [-1, 11], [-6, 13], [-7, 7], [-12, 5], [-9, 0]], 0); h.p("F1", [[-7, -7], [-1, -11], [6, -9], [9, -3], [7, 3], [9, 6], [4, 7], [3, 12], [-1, 9], [-4, 10], [-5, 5], [-9, 4], [-7, 0]], 0); h.p("F2", [[-6, -6], [-1, -9], [2, -4], [0, 0], [2, 3], [-1, 6], [-4, 4], [-7, 2], [-5, -1]], 0); h.p("F3", [[-5, -4], [-2, -6], [-1, -2], [-3, 1], [-2, 4], [-5, 2]], 0) }, M.batRim, 0)
  s.group(() => wing(s, W, [-5, -3], .47, down, true, false), M.batRim, .4); s.group(() => head(s, ROOM, {neck: [1, -9], k: .215, deg, eye, jaw}), M.batRim, -.6); return s.straight()
}
// ---- what's left of it, at his feet, and how it's called back: 0,0 is the floor between his feet. That it RISES is said by all of it at once: the puddle stands up in spikes that point at the gun, as iron does under a magnet; the drops have their tails below; and the bones tumble near the floor, but the nearer they get, the more each hangs where it belongs, until they close. on: places on the barrel, from the front to the back
export function rises({on = [[-84, -118], [-79, -110], [-74, -102]]} = {}) {
  const s = new Sheet(260, 240, 140, 190), h = hand(s, ROOM), [a, b, c] = on, to = (x, y, k) => [x + (c[0] - x) * k, y + (c[1] - y) * k]
  h.p("B0", [[-66, 10], [-40, 3], [-6, 5], [30, 2], [58, 6], [66, 12], [44, 17], [12, 20], [-20, 19], [-50, 17]]); h.p("B1", [[-44, 9], [-14, 7], [14, 8], [34, 7], [44, 11], [20, 15], [-12, 15]]); h.l("B2", [[-30, 9], [-10, 8.4], [8, 9.4]], 1.2, 5, 1)
  // a spike: broad on the puddle, hollow at its flanks, and its tip runs out into a thread
  const spike = (x, y, w, l, bend = 6) => { const [u, v] = to(x, y, l), at = (k, d) => { const q = w * (1 - k) ** 2.6 + .6 * (1 - k), X = x + (u - x) * k ** 1.5 + bend * Math.sin(Math.PI * k), Y = y + (v - y) * k; return [X + d * q, Y] }, L = [0, .12, .25, .4, .6, .8, 1]; h.p("K", [...L.map(k => at(k, -1)).map(([p, q]) => [p - 1.2, q]), ...L.map(k => at(k, 1)).reverse().map(([p, q]) => [p + 1.2, q])], 0); h.p("B1", [...L.map(k => at(k, -1)), ...L.map(k => at(k, 1)).reverse()], 0); h.l("B2", L.slice(0, 6).map(k => at(k, -.35)), 1.4, 0, .7); return [u, v] }
  // a tendon is thick where it's grown on and thin in the middle, and it has threads that have already torn
  const tendon = l => { const q = smooth(l, 8, false), n = q.length - 1, w = q.map((_, i) => 1.2 + 2.6 * Math.abs(i / n - .5) ** 1.4 * 2); s.m = [1, 0, 0, 1, 0, 0]; s.s = 1; s.line(q, w.map(v => v + 2.2), M.dark, {lift: -3}); s.line(q, w, M.eye, {lift: -2}); s.line(q.map(([x, y]) => [x - .5, y - .4]), w.map(v => v * .45), M.lash, {lift: 0}); for (const [i, d] of [[.3, 1], [.55, -1], [.74, 1]]) { const [x, y] = q[Math.round(i * n)], [u, v] = q[Math.round(i * n) + 3]; h.l("B1", [[x, y], [(x + u) / 2 + 2.4 * d, (y + v) / 2 + 2], [u + 4 * d, v + 5]], 1, 4) } }
  wing(s, ROOM, [40, 5], .62, 12); leg(s, ROOM, [-52, 15], .46, 170, true)
  // half of its breast is up already and hangs from a tight tendon; the other half is just being pulled off the floor
  const HUNG = [-14, -30]; for (const [x, w, l, v] of [[-22, 5, .22, 3], [-6, 6, .2, -3], [8, 4, .1, 3]]) spike(x, 9, w, l, v)
  tendon([[30, -8], [14, -18], [-6, -40]]); ribs(s, ROOM, [36, 2], .52, -80); tendon([[HUNG[0] - 2, HUNG[1] - 8], [-36, -46], [-58, -80], c]); ribs(s, ROOM, HUNG, .56, 24, true)
  // its spine, one bone after the other
  const way = smooth([[2, 14], [-26, 14], [-56, 8], [-86, -6], [-106, -32], [-109, -62], [-101, -88], a], 14, false), n = 24; for (let i = 0; i < n; i++) {
    const u = i / (n - 1), f = (1 - (1 - u) ** 1) ** .94 * (way.length - 2), q = Math.floor(f), [x0, y0] = way[q], [x1, y1] = way[q + 1], loose = (1 - u) ** 1.5, x = x0 + (x1 - x0) * (f - q) + 7 * loose * (grain(i, 3) - .5), y = y0 + (y1 - y0) * (f - q) + 9 * loose * (grain(i, 7) - .5), g = hand(s, ROOM, [x, y], .74 - .06 * u, Math.atan2(y1 - y0, x1 - x0) / R - 90 + 230 * loose * (grain(i, 11) - .5))
    g.p("K", [[-14, 5], [-6, -5], [6, -5], [14, 5], [6, 5.6], [-6, 5.6]], 0); g.p("C", [[-12, 4], [-5, -2.6], [-3, -4], [3, -4], [5, -2.6], [12, 4], [4, 2.4], [3, 4.4], [-3, 4.4], [-4, 2.4]], 0); g.p("W", [[-8, .6], [-3, -3.6], [2, -3.6], [1, -.6], [-3, 0]], 0); g.p("K", [[-1, .6], [2, .6], [1, 3]], 0)
  }
  // out of the puddle, on spikes: a rib, a claw and a splinter, each on the tip of one
  for (const [x, y, w, l, v, what] of [[-52, 10, 7, .34, -9, 0], [-38, 13, 7, .42, 6, 1], [-68, 11, 5, .3, -5, 2]]) { const p = spike(x, y, w, l, v), g = hand(s, ROOM, p, .5, 30 * what - 40); if (what === 1) leg(s, ROOM, p, .42, -120); else { const P = what ? [[0, 6], [2, -6], [-3, -20]] : [[2, 6], [-7, -4], [-5, -16], [6, -24]]; g.l("K", P, 8, 5, 5); g.l("C", P, 5, 5, 2.4); g.l("W", P, 1.6, 5, 1) } }
  s.group(() => head(s, ROOM, {neck: [24, 3], k: .31, deg: -12, eye: "dead", jaw: 4, hurt: 1}), M.batRim, -1.4)
  // drops the wrong way round: thick above, the tail below
  for (let i = 0; i < 20; i++) { const u = .08 + .9 * grain(i, 3), [x, y] = to(-34 + 60 * (grain(i, 5) - .5) * (1 - u), 4, u), k = 1 + .9 * grain(i, 8), d = 3.4 * k, e = (c[0] - x) / Math.max(20, y - c[1]) * d; if (Math.hypot(x - c[0], y - c[1]) < 14) continue; h.p("K", [[x - 1.6 * k, y], [x, y - 2.6 * k], [x + 2 * k, y], [x - e * 1.4, y + d * 1.6]], 0); h.p("B2", [[x - k * .8, y], [x, y - 1.6 * k], [x + 1.2 * k, y], [x - e, y + d]], 0) }
  return s.straight()
}
// The first ones are already closed round the barrel, before it, and a tendon draws the next one tight. aim: where it points
export function locked({on, aim = 57}) { const s = new Sheet(260, 240, 140, 190), h = hand(s, ROOM), [x, y] = on[0]; h.l("K", [[x - 8, y + 6], on[1]], 3.4, 0); h.l("S2", [[x - 8, y + 6], on[1]], 1.8, 0); h.l("S3", [[x - 8, y + 5], [on[1][0], on[1][1] - 1]], .8, 0); for (const [i, at] of on.slice(1).entries()) { const g = hand(s, ROOM, at, .52 - .04 * i, aim - 90); g.p("K", [[-16, -3], [-9, -6], [0, -4], [9, -6], [16, -3], [13, 5], [6, 5], [0, 7], [-6, 5], [-13, 5]], 0); g.p("C", [[-14, -2], [-8, -4], [0, -2], [8, -4], [14, -2], [11, 3], [5, 3], [0, 5], [-5, 3], [-11, 3]], 0); g.l("W", [[-12, -1.6], [-7, -2.6], [-1, -.8]], 1.8, 0); g.p("B0", [[-2, 0], [2, 0], [0, 3]], 0) } return s.straight() }
