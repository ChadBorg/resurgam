// The bat that pesters him: one of his own flock, a small pest. Its face carries all of it, so it's built of a few large flat planes, and nothing on it is round. One knows it again by the piece that's missing from its ear.
// Learned from photographs: a pallid bat screaming in a hand (the thin jaw that drops by seventy degrees, the lip drawn up in folds), the open mouth of another one (the two long teeth in the upper corners, nearly nothing between them), and a skeleton half in its skin (ribs side by side, all bowed one way).
import {MAT as M, Sheet, smooth, grain} from "./paint.js"
const R = Math.PI / 180
// The same drawing in two lights. By candles it has its own colours. While the shot stands there's only fire, so everything on it is one of its five tones, or black
//   K black, F fur from dark to light, S its bare skin, T tongue, W teeth, G gums, B blood, C bones, I and E the eye
export const ROOM = {K: [M.dark, -3], F0: [M.fur, -1], F1: [M.fur, 1.6], F2: [M.fur, 4], F3: [M.iron, 2.4], RIM: [M.batRim, .6], S0: [M.throat, -.6], S1: [M.lining, 2], S2: [M.tongue, 0], S3: [M.lash, 1], TH: [M.throat, -3], T1: [M.tongue, 0], T2: [M.lash, 3], W: [M.white, 5], G: [M.tongue, 0], E: [M.white, 4.4], V: [M.eye, -1], I: [M.dark, -6], B0: [M.eye, -3], B1: [M.eye, -1], B2: [M.eye, 1], C: [M.claw, 2.4], P: [M.tome, 3], Q: [M.ember, .6]}
export const FIRE = {K: [M.dark, -6], F0: [M.dark, -6], F1: [M.bat, -2.4], F2: [M.ember, -2], F3: [M.ember, -1], RIM: [M.ember, 1], S0: [M.ember, -2], S1: [M.ember, -1], S2: [M.ember, 1], S3: [M.ember, 2], TH: [M.dark, -6], T1: [M.ember, 1], T2: [M.ember, 2], W: [M.ember, 4], G: [M.ember, 2], E: [M.ember, 4], V: [M.ember, 1], I: [M.dark, -6], B0: [M.ember, -2], B1: [M.ember, -1], B2: [M.ember, 1], C: [M.ember, 2]}
// A hand that draws: everything in units of its own, laid at a place, so large, so far turned, and turned over
export const hand = (s, col, [x, y] = [0, 0], k = 1, deg = 0, flip = false) => {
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
  const nick = whole ? [[104, 6]] : [[97, 9], [106, 28], [122, 4]], bare = whole ? [[108, 12]] : [[92, 18], [105, 35], [127, 9]]; h.p("F1", E([[58, 36], [74, 22], ...nick, [142, 2], [148, 14], [143, 26], [118, 46], [92, 52]]), 0); h.p("S1", E([[70, 36], [82, 24], ...bare, [136, 8], [138, 22], [112, 40], [94, 44]]), 0);          // the piece that is missing there is its mark
  if (ears < 1) h.p("S2", E([[84, 44], [100, 34], [120, 26], [134, 22], [112, 40], [94, 45]]))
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
    const d1 = Math.max(2.4, 1.1 / k), [ex, ey] = eye === "torn" ? [-.5 * d1, -d1] : fear ? [-d1, .4 * d1] : [0, 0], [x, y] = [52 + ex, 49.4 + ey]; h.p("I", big(.94).map(([a, b]) => [a + ex, b + ey])); if (!fear) h.l("S3", [[41, 58], [50, 61], [62, 57]], 3, 5, 2)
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
// The light behind it all, behind him and the nearest of his heads: what rolls out of the gun, lump beside lump, each dark below and hot towards the middle. What's black stands before it, or nobody finds it. 0,0 is the mouth of the barrel
export function glow() {
  const s = new Sheet(300, 280, 110, 140); for (const [x, y, r, i] of [[34, -44, 40, 1], [64, -30, 34, 2], [-16, 46, 30, 3], [18, 56, 28, 4], [-14, -62, 34, 5], [66, 10, 26, 9]]) fires(s, FIRE, [x, y], r, ["S0", "S1"], i); fires(s, FIRE, [50, -18], 32, ["S1", "S2"], 12); fires(s, FIRE, [6, 4], 50, ["S1", "S2"], 7); return s.straight()
}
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
// What's thrown, as it looks when one stops it: a knotted string with necks and bellies, before it lumps, large and tiny by turns, none of them round. Before the fire it's nearly black, and only its wet upper side shines
const lump = (h, [x, y], r, seed) => { const q = (f, d = 0) => ball(r * f, seed, 1, 14).map(([a, b]) => [x + a * 1.25 + d, y + b + d]); h.p("K", q(1.5), 0); h.p("S0", q(1), 0); h.p("B1", q(.62, -.2 * r), 0); if (r > 1.6) h.l("W", [[x - r * .4, y - r * .5], [x - r * .4 + (r > 3 ? 1.4 : .4), y - r * .5]], 1, 0) }
const flung = (h, [x0, y0], [x1, y1], w, seed) => {
  const l = Math.hypot(x1 - x0, y1 - y0), c = (x1 - x0) / l, n = (y1 - y0) / l, bend = l * (.1 + .16 * grain(seed, 4)) * (seed % 2 ? 1 : -1), N = 20, Q = Array.from({length: N + 1}, (_, i) => { const u = i / N, b = 4 * u * (1 - u) * bend + 1.6 * (grain(i, seed + 8) - .5); return [x0 + (x1 - x0) * u - n * b, y0 + (y1 - y0) * u + c * b] })
  const W = Q.map((_, i) => w * (.34 + .5 * Math.abs(Math.sin(i * .62 + seed)) ** 2 * (.5 + .5 * grain(i, seed)))), string = (what, k, d, up = 0, from = 0, to = N) => { for (let i = from; i < to; i++) h.l(what, [Q[i], Q[i + 1]].map(([x, y]) => [x - up * W[i], y - up * W[i]]), Math.max(.8, W[i] * k + d), 0, Math.max(.8, W[i + 1] * k + d)) }
  string("K", 1, 2.4); string("S0", 1, 0); string("B1", .5, 0, .16); for (let i = 3; i < N; i += 4) if (W[i] > .5 * w) h.l("W", [[Q[i][0] - W[i] * .3, Q[i][1] - W[i] * .3], [Q[i + 1][0] - W[i] * .3, Q[i + 1][1] - W[i] * .3]], 1, 0)
  let g = w; for (const [i, r] of [.62, .2, .46, .16, .3].entries()) { g += w * (.5 + r) + 2.4; lump(h, [x1 + c * g + 3 * (grain(i, seed + 3) - .5) - n * bend * .1 * i, y1 + n * g + 3 * (grain(i, seed + 6) - .5) + c * bend * .1 * i], w * r, seed * 7 + i) }
}
// The body when its hide is already gone: the blood still has its shape, and it bristles all over with tiny points
const brims = (h, [x, y], [a, b], deg, seed) => {
  const c = Math.cos(deg * R), n = Math.sin(deg * R), ring = (f, spike) => Array.from({length: 56}, (_, i) => { const v = i / 56 * 2 * Math.PI, q = f * (1 + .1 * Math.sin(3 * v + seed) + .08 * Math.sin(5 * v + 2 * seed)) + (i % 2 ? spike * (.4 + grain(i, seed)) : -spike * .3), u = a * q * Math.cos(v), w = b * q * Math.sin(v); return [x + u * c - w * n, y + u * n + w * c] })
  h.p("K", ring(1.06, .3), 0); h.p("S0", ring(.93, .16), 0); h.p("B0", ring(.8, .1).map(([u, v]) => [u - 1, v - 1.4]), 0); h.p("B1", ring(.56, .14).map(([u, v]) => [u - .16 * a, v - .18 * b]), 0)
  for (let i = 0; i < 9; i++) { const v = (200 + 14 * i) * R, u = a * .74 * Math.cos(v), w = b * .74 * Math.sin(v), X = x + u * c - w * n, Y = y + u * n + w * c; h.l(i % 3 ? "B2" : "W", [[X, Y], [X + 1.4 + grain(i, seed), Y - .4]], 1, 0) }
}
const ropes = (h, [x, y], list) => { for (const [deg, l, w, bend = 0] of list) { const c = Math.cos(deg * R), n = -Math.sin(deg * R), P = [[x + 6 * c, y + 6 * n], [x + .5 * l * c - bend * n, y + .5 * l * n + bend * c], [x + l * c, y + l * n]]; h.l("K", P, w + 2.4, 6, 1.6); h.l("B1", P, w, 6, .8); h.l("B2", P.map(([a, b]) => [a - .8, b - .8]), w * .4, 6, .6); const [a, b] = [x + (l + 6) * c, y + (l + 6) * n]; h.l("B1", [[a, b], [a + 3 * c, b + 3 * n]], Math.max(1.4, w * .6), 0, 1) } }
// A paper with a sign on it, torn off its thread: a strip that curls, so one half of it stands in the light and the other doesn't. In the fire it's light and the sign is black, by candles it's dark and the sign glows. Its lower edge is torn
export const slip = (s, col, at, deg, i, k = 1, c = 3) => {
  const h = hand(s, col, at, k, deg), fire = col === FIRE, X = y => c * Math.sin(y / 24 * Math.PI) * (i % 2 ? 1 : -1), strip = (a, b, y0 = 0, y1 = 24) => { const L = [], Q = []; for (let y = y0; y <= y1; y += 4) { L.push([X(y) + a, y + (y === 24 ? a * .5 : 0)]); Q.push([X(y) + b, y + (y === 24 ? -b * .6 : 0)]) } return [...L, ...Q.reverse()] }
  h.p("K", strip(-5.4, 5.4).map(([x, y]) => [x, y < 1 ? y - 1.4 : y > 21 ? y + 1.4 : y]), 0); h.p(fire ? "S3" : "P", strip(-4, 4), 0); h.p(fire ? "W" : "P", strip(-4, 4, 4, 16), 0); h.p(fire ? "S2" : "K", strip(2.4, 4, 12, 24), 0)
  const ink = fire ? "K" : "Q", at_ = (x, y) => [X(y) + x, y]; for (const l of [[[[-2, 5], [2, 5]], [[0, 3], [0, 10]], [[-2, 9], [2, 11]]], [[[-2, 3], [2, 7], [-2, 11]], [[2, 3], [2, 11]]], [[[0, 3], [2, 6], [0, 10], [-2, 6], [0, 3]]]][i % 3]) h.l(ink, l.map(q => at_(...q)), 1.4, 0); h.l(ink, [at_(-2, 14), at_(2, 14)], 1.4, 0); h.l(ink, [at_(0, 14), at_(0, 19)], 1.4, 0)
}
//   guts: they hang, one loop long, one short, and at one end they're torn off. Wet: the light lies on their upper side only
const gut = (h, P, w) => { h.l("K", P, w + 2.4, 8, w + 1.4); h.l("S0", P, w, 8, w * .8); h.l("S1", P.map(([x, y]) => [x - w * .16, y - w * .16]), w * .6, 8, w * .4); h.l("S3", P.map(([x, y]) => [x - w * .3, y - w * .34]), .9, 8, .7) }
// The core of it: white for a few dots only, then rags, and one thin torn streak that goes on through the breast and out at the back. at: from a place before the mouth (how far, how much to the side) to one of the sheet
export const core = (h, at) => {
  const torn = (l0, l1, w, seed, m = 9) => { const A = [], B = []; for (let i = 0; i <= m; i++) { const k = i / m, u = w * (k < .3 ? .55 + 1.5 * k : 1 - .82 * (k - .3) / .7), a = i % 2 ? 1.24 : .72; A.push(at(l0 + (l1 - l0) * k + 2 * grain(i, seed), u * (a + .3 * grain(i, seed + 2)))); B.push(at(l0 + (l1 - l0) * k + 2 * grain(i, seed + 4), -u * (1.96 - a + .3 * grain(i, seed + 6)))) } return [...A, ...B.reverse()] }
  h.p("S3", torn(-3, 40, 14, 3), 0); h.p("W", torn(-2, 17, 9, 5, 7), 0); for (const [a, b, q, w] of [[14, 23, .6, 3.4], [25, 32, -.8, 2.4], [35, 46, .4, 1.6]]) h.p("W", [at(a, q - w / 2), at(a + 2, q - w), at(b, q), at(a + 3, q + w * .6)], 0)
}
// ---- the shot. 0,0 is the mouth of the barrel, aim: where it points, nearly level. Everything flies away from one bright hole, and that's where the pest was. As when a thing full of water bursts: the hide has slid back over its shoulders and hangs there as a rag, and its blood still has the shape of its breast. Above the hole its ribs, neck and head, that still scream; below it its hips and its legs, kicking. Between the two halves what won't tear yet, black before the light. The gun stands black before the brightest of it
export function struck({aim = 8} = {}) {
  const s = new Sheet(300, 280, 110, 140), h = hand(s, FIRE), c = Math.cos(aim * R), n = -Math.sin(aim * R), at = (l, q = 0) => [-(l * c) + q * n, l * n - q * -c], SKIN = {...FIRE, S0: FIRE.K, S1: FIRE.S0, S2: [M.ember, -1.4], RIM: FIRE.S2}
  // mist: hair-thin, dead straight, faster than everything
  for (let i = 0; i < 64; i++) { const a = (i + .8 * grain(i, 2)) / 64 * 2 * Math.PI, x = Math.cos(a), y = -Math.sin(a), l = 34 + 34 * grain(i, 9), m = 6 + 16 * grain(i, 5); if (x > .35 && y > -.5) continue; h.l(i % 3 ? "B2" : i % 2 ? "K" : "S3", [[-8 + l * x, l * y], [-8 + (l + m) * x, (l + m) * y]], i % 5 ? .9 : 1.5, 0, .7) }
  wing(s, SKIN, [4, -58], .84, -18); wing(s, SKIN, [-20, -52], .7, -30, true)
  fires(s, FIRE, [-6, 0], 31, ["S2", "S3"], 6); core(h, at)
  // below: its hips, still in their fur, wet where they were torn off, and both legs, kicking
  leg(s, FIRE, [-21, 58], .84, 104, true); leg(s, FIRE, [3, 54], .9, 30)
  h.p("K", [[-30, 40], [-22, 32], [-10, 34], [2, 30], [10, 38], [9, 46], [15, 50], [8, 54], [10, 62], [1, 61], [-2, 70], [-9, 64], [-15, 72], [-18, 63], [-27, 64], [-25, 56], [-33, 52], [-27, 47]], 0); h.p("F1", [[-26, 42], [-14, 40], [4, 38], [6, 46], [9, 50], [4, 52], [5, 58], [-2, 57], [-5, 64], [-10, 59], [-15, 66], [-17, 59], [-23, 60], [-21, 54], [-28, 51], [-23, 47]], 0); h.p("F2", [[-6, 41], [4, 39], [5, 46], [3, 52], [-2, 50]], 0)
  brims(h, [-10, 36], [17, 6.4], -6, 5); h.l("K", [[-9, 36], [-9, 28]], 7, 0, 5); h.l("C", [[-9, 36], [-9.4, 27]], 4, 0, 3); h.l("W", [[-10, 35], [-10.4, 28]], 1.2, 0)
  // above: the breast, the hide that has slid back, the ribs, the neck
  brims(h, [-7, -43], [21, 17], -28, 2)
  h.p("K", [[8, -72], [14, -66], [20, -70], [22, -60], [29, -56], [24, -50], [30, -42], [21, -40], [22, -31], [14, -34], [8, -26], [7, -36], [1, -38], [7, -46], [4, -54], [9, -58]], 0); h.p("F1", [[10, -68], [14, -63], [18, -66], [20, -58], [25, -55], [21, -50], [25, -43], [18, -42], [18, -35], [13, -37], [10, -31], [9, -40], [5, -40], [10, -47], [7, -54], [11, -58]], 0); h.p("S1", [[8, -58], [12, -52], [11, -46], [13, -40], [9, -42], [5, -40], [10, -47], [6, -54]], 0)
  ribs(s, FIRE, [-10, -36], .66, -78)
  // what won't tear: gut and sinews, drawn out thin in the middle, from the one half to the other
  for (const [P, w] of [[[[-20, -27], [-28, -12], [-29, 6], [-21, 28]], 4.4], [[[-10, -24], [-17, -8], [-15, 12], [-10, 28]], 2.6], [[[-24, -30], [-34, -10], [-36, 14], [-24, 36]], 2]]) { const q = smooth(P, 8, false), m = q.length - 1, W = q.map((_, i) => w * (.42 + .75 * Math.abs(i / m * 2 - 1) ** 1.6 + .2 * Math.sin(i * 1.3) ** 2)); for (const [what, k, d, up] of [["K", 1, 2.2, 0], ["S0", 1, 0, 0], ["S1", .5, 0, .2]]) for (let i = 0; i < m; i++) h.l(what, [q[i], q[i + 1]].map(([x, y]) => [x - up * W[i], y - up * W[i]]), Math.max(.8, W[i] * k + d), 0, Math.max(.8, W[i + 1] * k + d)); if (w > 3) for (const i of [2, 6, m - 5, m - 2]) h.l("W", [[q[i][0] - 1.4, q[i][1]], [q[i + 1][0] - 1.4, q[i + 1][1]]], 1, 0) }
  spine(s, FIRE, [[2, -50], [10, -54], [18, -55], [26, -52]], .62, 4, .8, 1)
  head(s, FIRE, {neck: [27, -51], k: .4, deg: -30, flip: true, eye: "torn", jaw: 14, hurt: 1})
  for (const [a, b, w, i] of [[[-18, 50], [-22, 82], 7, 1], [[-20, -52], [-23, -82], 6, 2], [[2, -58], [8, -92], 6, 3], [[4, 50], [20, 72], 5, 4], [[-4, 56], [2, 84], 4, 5]]) flung(h, a, b, w, i)
  return s.straight()
}
// The papers the blast has torn off his gun, before everything. 0,0 is the mouth of the barrel
export function papers() { const s = new Sheet(200, 200, 90, 80); for (const [i, x, y, deg, k, c] of [[1, 112, -58, -34, .72, 4], [5, 34, 88, 30, .62, 4], [2, 78, -84, 52, .56, -3]]) slip(s, FIRE, [x, y], deg, i, k, c); return s.straight() }
// ---- alive and at him: small, quick and shameless. 0,0 is its breast, it looks to the left. up: how far its wings are lifted, in degrees. grab: where its two feet hold on, seen from its breast, or null
export function comes({up = 20, down = -10, jaw = 0, eye = "wild", grab = null, deg = 0} = {}) {
  const s = new Sheet(170, 150, 85, 80), h = hand(s, ROOM), W = {...ROOM, K: [M.dark, -1], S0: [M.batSkin, 0], S1: [M.lining, -.4], S2: [M.lining, 1.4], F1: [M.batArm, 1], F2: [M.batArm, 3], RIM: [M.batArm, 2], W: [M.claw, 2]}; s.group(() => wing(s, W, [4, -3], .47, -up, false, false), M.batRim, -.4)
  s.group(() => { for (const [i, [x, y]] of [[-9, 14], [3, 17]].entries()) { const [a, b] = grab?.[i] || [x, y]; both(h, [[i ? 3 : -4, 6], [(a + (i ? 5 : -5)) / 2 - 2, (b + 6) / 2 + 2], [a, b]], 2.6, 1.8); claw(h, [a, b], [[[a - 2.4, b + 1], [a - 3.6, b + 4]], [[a, b + 2], [a - .6, b + 5]], [[a + 2, b + 1.4], [a + 2.6, b + 4.4]]], 1.4) } }, M.dark, 0)
  s.group(() => { h.p("F0", [[-9, -8], [-2, -13], [7, -11], [12, -4], [10, 3], [12, 8], [6, 9], [4, 15], [-1, 11], [-6, 13], [-7, 7], [-12, 5], [-9, 0]], 0); h.p("F1", [[-7, -7], [-1, -11], [6, -9], [9, -3], [7, 3], [9, 6], [4, 7], [3, 12], [-1, 9], [-4, 10], [-5, 5], [-9, 4], [-7, 0]], 0); h.p("F2", [[-6, -6], [-1, -9], [2, -4], [0, 0], [2, 3], [-1, 6], [-4, 4], [-7, 2], [-5, -1]], 0); h.p("F3", [[-5, -4], [-2, -6], [-1, -2], [-3, 1], [-2, 4], [-5, 2]], 0) }, M.batRim, 0)
  s.group(() => wing(s, W, [-5, -3], .47, down, true, false), M.batRim, .4); s.group(() => head(s, ROOM, {neck: [1, -9], k: .215, deg, eye, jaw}), M.batRim, -.6); return s.straight()
}
// ---- the one that sleeps in his ring, while it's broken into a gun. g: from a place of the gun to one of the sheet, aim: where the gun points, z: how large.
// Its arm is folded once too often: the upper arm becomes the rod, the forearm the barrel, and its HAND is bent back against the wrist, finger after finger, and pressed round into the drum. Three are chambers already. The fourth is just breaking. The fifth holds on to his thumb. What hurts are its fingers; everything else keeps quiet
const WET = {...ROOM, S0: [M.throat, -1.6], S1: [M.lining, -1.4], S2: [M.lining, .4]}
//   a finger with skin on it: joints that stand out, light on its back, and a claw
const digit = (h, P, w, end = w * .7, claws = null) => { h.l("K", P, w + 2.6, 0, end + 2.4); h.l("S2", P, w, 0, end); h.l("S3", P.map(([x, y]) => [x - w * .16, y - w * .24]), w * .4, 0, end * .4); for (const [x, y] of P.slice(1, -1)) { const r = w * .66; h.p("S2", [[x - r, y], [x - r * .7, y - r * .7], [x, y - r], [x + r * .7, y - r * .7], [x + r, y], [x + r * .7, y + r * .7], [x, y + r], [x - r * .7, y + r * .7]], 0); h.p("S3", [[x - r * .7, y - r * .2], [x - r * .2, y - r * .8], [x + r * .4, y - r * .6], [x, y]], 0) } if (claws) { h.l("K", claws, w * .8 + 1.6, 4, 1.4); h.l("W", claws, w * .62, 4, .9) } }
export function behind(s, g, aim, z) {
  const h = hand(s, ROOM), G = l => l.map(g)
  // the skin of its wing hangs from the folded arm, torn, and has already stopped moving
  s.group(() => { h.p("S0", G([[18, 10], [50, 6], [56, 16], [48, 20], [46, 34], [38, 25], [31, 38], [27, 24], [19, 28]]), 0) }, M.batRim, -2.2); h.p("S1", G([[22, 12], [47, 9], [51, 15], [45, 17], [43, 27], [37, 20], [31, 31], [28, 20], [21, 23]]), 0); for (const q of [[45, 32], [31, 36], [20, 27]]) h.l("K", G([[50, 8], q]), 1.6, 0, .8)
}
export function before(s, g, aim, z) {
  const h = hand(s, ROOM), G = l => l.map(g)
  // the upper arm, laid under the forearm: fur is still on it
  h.l("K", G([[15, 12.4], [34, 11.6], [52, 7]]), 7.4 * z, 6, 6 * z); h.l("F1", G([[15, 12.4], [34, 11.6], [52, 7]]), 5.4 * z, 6, 4 * z); h.l("F2", G([[18, 11.4], [34, 10.4], [50, 6]]), 2 * z, 6, 1.4 * z)
  // the forearm: two bones and between them what held them together. From the wrist on it turns black and hard, and the first sign burns in it already
  h.p("K", G([[16, -6], [30, -4.6], [46, -5.4], [55, -5], [58, 1], [55, 8], [46, 6.4], [30, 6.4], [16, 8]]), 0); h.p("S0", G([[18, -4], [30, -3], [48, -3.6], [52, 1], [48, 5], [30, 5], [18, 6]]), 0); for (const y of [0, 2.6]) h.l("S2", G([[26, y], [38, y + .8], [50, y - .6]]), 1, 0)
  for (const [y, w] of [[-2.8, 3.2], [4.4, 2.6]]) { h.l("K", G([[18, y], [36, y + .4], [53, y * .7]]), (w + 1.6) * z, 4); h.l("C", G([[18, y], [36, y + .4], [53, y * .7]]), w * z, 4); h.l("W", G([[24, y - .8], [36, y - .4], [52, y * .7 - .8]]), 1.2, 4) }
  h.p("K", G([[14, -5.6], [30, -5], [27, -2], [32, 0], [28, 3], [31, 6.6], [14, 7.4]]), 0); h.p("F1", G([[15, -4.4], [28, -4], [25.6, -2], [29.4, .2], [26.4, 3], [28.6, 5.6], [15, 6.2]]), 0); h.l("RIM", G([[16, -4.6], [28, -4]]), 1.2, 0); for (const l of [[[19, .8], [25, .8]], [[20, -2], [22, .8], [20, 3.6]], [[25, -1.6], [23.4, .8], [25, 3.2]]]) h.l("Q", G(l), 1.4, 0)
  // its elbow is folded so far that the point of the bone has come through: that's where the muzzle will be. An angle, nothing round
  h.p("K", G([[43, -7], [54, -6.4], [67, 3], [55, 14], [42, 17], [46, 9], [50, 3]]), 0); h.p("F1", G([[45, -5.4], [53, -5], [63, 2.6], [54, 12], [45, 15], [50, 8], [53, 3]]), 0); h.p("F2", G([[47, -4.8], [53, -4], [60, 2], [55, 2]]), 0); h.p("S1", G([[55, -3], [63, 2.8], [55, 10], [57, 3]]), 0); h.p("S3", G([[57, -1], [62, 2.6], [57.6, 6.6], [59, 2.6]]), 0); h.p("W", G([[59, .6], [68, 3.2], [59, 5.4], [61, 3]]), 0); h.l("B1", G([[59, 5.4], [56, 9]]), 1.6, 0)
  // three fingers lie in the drum: black already, but one still counts their joints, and their claws have bitten into the frame
  h.p("K", G([[-1.4, -5.4], [14.6, -5.4], [14.6, 15], [-1.4, 15]]), 0); for (const [i, y] of [11.6, 5, -1.6].entries()) {
    const P = [[15, y], [9.6, y + .5], [4.6, y - .4], [.6, y]]; h.l("F0", G(P), 6 * z, 0, 5 * z); h.l("F1", G(P.map(([x, q]) => [x, q - .5])), 4.6 * z, 0, 3.6 * z); h.l("F2", G(P.map(([x, q]) => [x, q - 1.2])), 1.8 * z, 0); h.l("RIM", G(P.map(([x, q]) => [x, q - 2.3])), 1.3, 0); for (const x of [9.6, 4.8]) { h.l("K", G([[x, y - 2.6], [x + .8, y], [x, y + 2.6]]), 1.6, 0); h.l("F3", G([[x + 1.4, y - 2.2], [x + 2, y - .2]]), 1.4, 0) }
    h.l("Q", G([[[13, y - 1.4], [13, y + 1.4]], [[8.4, y + 1.2], [7.2, y - 1.4], [6, y + 1.2]], [[3.4, y - 1.4], [2, y + .2], [3.4, y + 1.4]]][i === 0 ? 1 : i === 1 ? 2 : 1]), 1.4, 0); h.l("Q", G([[13.2, y - 1.2], [11.2, y + 1.2]]), 1.4, 0); h.l("C", G([[.4, y], [-3, y - .4], [-5, y + 1.6]]), 2.6, 4, 1)
  }
  // the wrist and the tendons: every one is tight, and the knuckles come out on the wrong side
  h.p("K", G([[13, -9], [18, -8], [23, -4.6], [22, 7], [18, 14], [13, 16]]), 0); h.p("S1", G([[14, -7.6], [17.6, -6.6], [21.4, -3.6], [20.4, 6.4], [17, 12.6], [14, 14.6]]), 0); for (const y of [-6, -1.6, 5, 11.6]) { h.l("S3", G([[21, 1 + y * .24], [15, y]]), 1.3, 0); const [x, q] = g([15.2, y]), k = 2.6 * z; h.p("S2", [[x - k, q], [x - k * .6, q - k * .8], [x + k * .4, q - k], [x + k, q], [x + k * .4, q + k * .8], [x - k * .6, q + k * .8]], 3); h.p("S3", [[x - k * .6, q - k * .2], [x, q - k * .8], [x + k * .4, q - k * .2]], 0) }
  // the fourth: it stands up once more, and in the middle it breaks. What still holds the two halves together is a strip of skin
  const A = g([15, -7]), B = g([14.6, -16.6]), C2 = g([8.4, -21.6]), T = g([4, -19.6]), D = g([-1, -13.4]); h.l("K", [C2, g([5.6, -17.6]), T], 4.4, 4); h.l("S3", [C2, g([5.6, -17.6]), T], 1.8, 4)
  digit(h, [A, B, C2], 4.8 * z, 4.6 * z); digit(h, [T, D], 4.4 * z, 3.4 * z, [D, g([-3.6, -10]), g([-2.6, -5.4])]); const stump = (p, a, l) => { const q = hand(s, ROOM, p, 1, a); q.p("K", [[-3, -4.4], [l + 2, -4.2], [l + 4, 0], [l + 1, 4.2], [-3, 4.4]], 0); q.p("W", [[-2, -3], [l, -3], [l - 2, -1], [l + 2.4, .6], [l - 1, 3], [-2, 3]], 0); q.p("B2", [[-3, -3], [-1, -3.4], [0, 0], [-1, 3.4], [-3, 3]], 0) }
  const dir = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / R; stump(C2, dir(B, C2) - 14, 5); stump(T, dir(D, T) + 10, 4.4)
  { const [x, y] = g([6, -19]); for (const [a, b, w] of [[-1, 9, 2.2], [3, 5, 1.6]]) { h.l("B1", [[x + a, y + 3], [x + a, y + 3 + b]], w, 0, 1); h.p("B2", [[x + a - 1, y + b + 5], [x + a + 1, y + b + 5], [x + a + .6, y + b + 8], [x + a - .6, y + b + 8]], 0) } }
}
// What lies before his hand: the finger that holds on to his thumb, and the head, thrown back. Nobody it screams at: its throat is bare, its eye looks round for somebody
export function pleads(s, g, aim, z) {
  const h = hand(s, ROOM), G = l => l.map(g), N = [g([-9, 0]), g([-15, -1]), g([-22, 4])]; digit(h, G([[14, 15.6], [7, 17], [0, 15.6]]), 3.4 * z, 3 * z, G([[0, 15.6], [-5, 14], [-6.6, 18]]))
  // the neck: skin stretched over the windpipe, ring by ring
  h.l("K", N, 11.4 * z, 6, 11 * z); h.l("S1", N, 9 * z, 6, 8.6 * z); h.l("S2", N.map(([x, y]) => [x - 1, y + 2]), 4.4 * z, 6, 4 * z); for (const k of [.2, .42, .64, .86]) { const q = smooth(N, 8, false), [x, y] = q[Math.round(k * (q.length - 1))]; h.l("S3", [[x - 2, y - 1], [x + 1.4, y + 4]], 1.2, 0) }
  s.group(() => head(s, ROOM, {neck: N[2], k: .235 * z, deg: 52, eye: "down", ears: .8, jaw: 22, whole: true}), M.batRim, -.6)
  // its throat, bare and tight: the cords run from the jaw down to where the neck goes in
  { const k = .235 * z, o = hand(s, ROOM, [0, 0], k, 52).at([92, 66]), q = hand(s, ROOM, [N[2][0] - o[0], N[2][1] - o[1]], k, 52); q.p("S0", [[74, 100], [90, 88], [104, 74], [122, 66], [128, 84], [116, 100], [100, 112], [84, 114]]); for (const [P, w] of [[[[80, 106], [98, 94], [124, 72]], 5], [[[84, 111], [104, 101], [126, 82]], 4], [[[78, 101], [92, 89], [112, 72]], 3]]) { q.l("S1", P, w + 2, 6); q.l("S2", P, w * .6, 6) } }
}
// The puddle it's drawn out of, 0,0 is the floor between his feet: low and crowded, as iron stands up under a magnet, and wet
export function puddle() {
  const s = new Sheet(200, 60, 140, 30), h = hand(s, ROOM)
  h.p("K", [[-112, 9], [-96, 3], [-60, 0], [-24, 2], [-4, 8], [-16, 15], [-52, 18], [-94, 16]]); h.p("B0", [[-110, 9], [-94, 4], [-60, 1.4], [-25, 3.4], [-6, 8], [-18, 14], [-52, 16.6], [-93, 15]]); const pool = (x, y, w, H) => { const b = -.16 * H; h.p("K", [[x - w - .8, y + 1], [x - w * .3 + b * .6, y - H * .45], [x + b, y - H - 1.4], [x + w * .5 + b * .6, y - H * .4], [x + w + .8, y + 1]], 0); h.p("B0", [[x - w, y], [x - w * .3 + b * .6, y - H * .4], [x + b, y - H], [x + w * .5 + b * .6, y - H * .35], [x + w, y]], 0); h.p("B1", [[x - w * .8, y], [x - w * .3 + b * .6, y - H * .4], [x + b, y - H], [x - w * .1 + b * .3, y - H * .3]], 0) }
  for (const [j, y] of [4, 7, 10.4, 14].entries()) for (let i = 0; i < 15; i++) { const x = -104 + 6.6 * i + 3.3 * (j % 2) + 2 * grain(i, j), e = 1 - ((x + 58) / 52) ** 2; if (e > .08) { pool(x, y, 3.4, (3 + 6.5 * e) * (.75 + .5 * grain(i, j + 9))); if (grain(i, j + 3) > .5) h.l("B2", [[x - 1.4, y - 2], [x - 1, y - 3.6]], 1, 0) } }
  return s.straight()
}
// ---- how it's called back. 0,0 is the floor between his feet, d and u: which way the barrel and what stands off below it point in the picture, seat: where the empty place in the gun is.
// All of it hangs on one bend from the gun down to the puddle, in the order in which it belongs together, closer and quieter the nearer it is to the gun: first the spine, then its ribs in pairs, the shoulder, and last the head, dragged backwards by its own neck. One hand still holds on to his robe. Its blood hangs below it in threads and is drawn out long. Its breastbone is missing: that's what he shot out, and the ribs close round nothing
const dimmed = (col, n) => Object.fromEntries(Object.entries(col).map(([k, [m, l]]) => [k, [m, l - n]]))
//   one bone of a spine: a block with a thorn at its back. x runs along the spine, y to the thorn
export const JOINT = [[-4.6, -3.4], [4.6, -3.4], [4.6, 2.6], [2, 3.4], [.8, 10], [-1.4, 3.6], [-4.6, 2.6]]
const joint = (s, col, at, k, deg) => { const h = hand(s, col, at, k, deg); h.p("K", [[-6, -4.8], [6, -4.8], [6, 3.6], [3, 4.6], [1.2, 12.4], [-2.4, 4.8], [-6, 3.6]], 0); h.p("C", JOINT, 0); h.p("W", [[-4, -3], [4, -3], [4, -1.2], [-4, -.8]], 0); h.p("K", [[-1, .2], [1.4, .2], [.4, 2.2]], 0) }
export function rises({seat = [-92, -106], aim = 40} = {}) {
  const s = new Sheet(260, 250, 140, 200), d = [-Math.cos(aim * R), -Math.sin(aim * R)], u = [-Math.sin(aim * R), Math.cos(aim * R)], first = [seat[0] + 11 * u[0], seat[1] + 11 * u[1]]
  const way = smooth([first, [first[0] - 8, first[1] + 15], [first[0] - 9, first[1] + 34], [first[0] - 1, first[1] + 54], [first[0] + 16, first[1] + 72], [first[0] + 40, first[1] + 84]], 16, false), L = [0]; for (let i = 1; i < way.length; i++) L.push(L[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]))
  const on = l => { let i = 1; while (i < way.length - 1 && L[i] < l) i++; const k = (l - L[i - 1]) / (L[i] - L[i - 1]), [a, b] = [way[i - 1], way[i]]; return {at: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], deg: Math.atan2(b[1] - a[1], b[0] - a[0]) / R} }, h = hand(s, ROOM), hangs = []
  // a thread of blood: thick where it hangs on the bone, thin as a hair, a small hill where it leaves the puddle, and one bead on its way up
  const thread = ([x, y], X, Y, w = 2, bead = .5) => { const P = [[x, y], [x + .12 * (X - x), y + .35 * (Y - y)], [X - .12 * (X - x), y + .72 * (Y - y)], [X, Y]], q = smooth(P, 10, false), n = q.length - 1, W = q.map((_, i) => .9 + w * (Math.max(0, 1 - i / n * 4) + 1.4 * Math.max(0, i / n * 5 - 4))); s.m = [1, 0, 0, 1, 0, 0]; s.s = 1; s.line(q, W.map(v => v + 1.6), M.dark, {lift: -3}); s.line(q, W, M.eye, {lift: -.6}); const [a, b] = q[Math.round(n * bead)]; h.p("B1", [[a - 1.6, b], [a, b - 2.4], [a + 1.6, b], [a, b + 4]], 0); h.p("B2", [[a - 1, b - .6], [a, b - 1.8], [a + .4, b]], 0) }
  const N = 5, gap = [0, 10.4, 21.4, 33], ribsAt = [46, 57, 68, 79], bow = first[0], turn = (l) => { const o = on(l); const k = Math.min(1, l / 30), a = Math.atan2(-d[1], -d[0]) / R; return {at: o.at, deg: a + ((o.deg - a + 540) % 360 - 180) * k} }
  // from the back to the front: the threads, the arm that trails, the ribs beyond, the spine, the ribs on our side, the arm that holds on, the head
  for (const [i, [l, X, w, b]] of [[10, -103, 1.6, .5], [33, -98, 2, .62], [57, -91, 2.4, .36], [82, -80, 2.4, .7]].entries()) thread(on(l).at, X, 5 + i, w, b)
  const S = on(97), near = dimmed(ROOM, .4), far = dimmed(ROOM, 2.2), [sx, sy] = S.at
  both(hand(s, far), [[sx - 2, sy], [sx - 13, sy + 14], [sx - 6, sy + 30]], 3, 2); hand(s, far).l("C", [[sx - 2, sy], [sx - 13, sy + 14], [sx - 6, sy + 30]], 2, 0, 1.4); for (const [a, b] of [[-6, 9], [-1, 11], [5, 10]]) hand(s, far).l("C", [[sx - 6, sy + 30], [sx - 6 + a, sy + 30 + b]], 1.4, 0, .8)
  // the ribs, in pairs, seen from in front: they close, but where their ends should meet there's nothing. That's its breastbone, and one still sees its shape, as light
  const cages = ribsAt.map(l => { const o = on(l), a = o.deg * R; return {at: o.at, t: [Math.cos(a), Math.sin(a)], n: [Math.sin(a), -Math.cos(a)]} }), put = (o, x, y) => [o.at[0] + o.n[0] * x + o.t[0] * y, o.at[1] + o.n[1] * x + o.t[1] * y]
  for (const [i, l] of [...gap, ...ribsAt, 92].entries()) { const o = turn(l); joint(s, dimmed(ROOM, Math.min(1.2, l / 90)), o.at, l < 1 ? 1 : .88, o.deg) }
  { const [p, , q, z] = cages, bone = f => [put(p, -3 * f, 1), put(p, 0, -2 * f), put(p, 3 * f, 1), put(q, 2.4 * f, 4), put(z, 1.6 * f, 6), put(z, 0, 11 * f), put(z, -1.6 * f, 6), put(q, -2.4 * f, 4)]; h.p("K", bone(1.9), 0); h.p("V", bone(1.4), 0); h.p("S2", bone(.9), 0); h.p("S3", bone(.4), 0) }
  for (const [i, o] of cages.entries()) for (const e of [-1, 1]) { const g = hand(s, dimmed(ROOM, .2 + .25 * i + (e < 0 ? .5 : 0))), w = [12, 14.4, 14, 11][i], P = [[3 * e, -4], [w * .7 * e, -6], [w * e, -1], [w * .92 * e, 5], [w * .5 * e, 7.4]].map(([x, y]) => put(o, x, y)); g.l("K", P, 5, 7, 4); g.l("C", P, 2.8, 7, 1.8); g.l("W", P.slice(0, 4).map(([x, y]) => [x - .4, y - .6]), 1, 7, .7); const [a, b] = P[4]; g.p("B2", [[a - 1, b - 1], [a + 1, b - 1], [a + 1, b + 1], [a - 1, b + 1]], 0) }
  // shreds of what was flesh, still between them
  h.l("S2", [on(33).at, on(42).at], 1.2, 0); h.l("S3", [on(21.4).at, on(33).at], .9, 0); { const [x, y] = on(0).at; for (const e of [-3.4, 3.4]) h.l("S3", [[x + e * d[0], y + e * d[1]], [seat[0] + 5 * u[0] + e * d[0], seat[1] + 5 * u[1] + e * d[1]]], 1, 0) } h.l("S2", [on(0).at, on(10.4).at], 1.2, 0)
  for (const [i, [l, X, w, b]] of [[79, -86, 2.4, .5], [97, -70, 3, .4]].entries()) thread(on(l).at, X, 9 + 3 * i, w, b)
  // the shoulder, and the arm that holds on: it's stretched as far as it goes
  const E = [sx + 21, sy - 9], F = [sx + 42, sy + 8]; h.p("S0", [[sx - 3, sy - 8], [sx + 8, sy - 7], E, [sx + 20, sy - 2], F, [sx + 26, sy + 8], [sx + 14, sy + 4], [sx + 4, sy + 8]], 0); { const g = hand(s, near, [sx, sy], .56, S.deg - 90); g.p("K", [[-12, -10], [10, -12], [14, 0], [2, 16], [-8, 8]], 0); g.p("C", [[-9, -8], [8, -9.4], [11, 0], [2, 12], [-6, 6]], 0); g.p("K", [[-3, -4], [5, -4], [1, 5]], 0) }
  for (const [a, b, w] of [[[sx + 2, sy - 2], E, 3], [E, F, 2.4]]) { h.l("K", [a, b], w + 2.4, 0); h.l("C", [a, b], w, 0, w * .8); h.l("W", [[a[0], a[1] - .7], [b[0], b[1] - .7]], .9, 0) } h.p("C", [[E[0] - 2.4, E[1] - 1], [E[0], E[1] - 2.6], [E[0] + 2.4, E[1]], [E[0], E[1] + 2.4]], 0); claw(h, F, [[[F[0] + 5, F[1] - 3], [F[0] + 10, F[1] + 1]], [[F[0] + 6, F[1] + 1], [F[0] + 9, F[1] + 6]], [[F[0] + 3, F[1] + 5], [F[0] + 5, F[1] + 10]]], 2)
  { const H = on(108).at; s.group(() => head(s, ROOM, {neck: H, k: .3, deg: 12, flip: true, eye: "dead", jaw: 16, hurt: 1}), M.batRim, -1); thread([H[0] + 16, H[1] + 24], -56, 11, 2.4, .5); thread([H[0] + 24, H[1] + 16], -40, 8, 2, .6) }
  return s.straight()
}
