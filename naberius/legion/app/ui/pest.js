// The bat that pesters him, close to: the one creature in here one sees suffer. Its face carries all of it, so it's built of a few large flat planes, and nothing on it is round.
// Learned from photographs: a pallid bat screaming in a hand (the thin jaw that drops by seventy degrees, the lip drawn up in folds), the open mouth of another one (the two long teeth in the upper corners, nearly nothing between them), and a skeleton half in its skin (ribs side by side, all bowed one way).
import {MAT as M, Sheet, smooth, grain} from "./paint.js"
const R = Math.PI / 180
// The same drawing in two lights. By candles it has its own colours. While the shot stands there's only fire, so everything on it is one of its five tones, or black
//   K black, F fur from dark to light, S its bare skin, T tongue, W teeth, G gums, B blood, C bones, I and E the eye
const ROOM = {K: [M.dark, -3], F0: [M.fur, -1], F1: [M.fur, 1.6], F2: [M.fur, 4], F3: [M.iron, 2.4], RIM: [M.batRim, .6], S0: [M.throat, -.6], S1: [M.lining, 2], S2: [M.tongue, 0], S3: [M.lash, 1], TH: [M.throat, -3], T1: [M.tongue, 0], T2: [M.lash, 3], W: [M.white, 5], G: [M.tongue, 0], E: [M.white, 4.4], V: [M.eye, -1], I: [M.dark, -6], B0: [M.eye, -3], B1: [M.eye, -1], B2: [M.eye, 1], C: [M.claw, 3.6]}
const FIRE = {K: [M.dark, -6], F0: [M.dark, -6], F1: [M.bat, -2.4], F2: [M.ember, -2], F3: [M.ember, -1], RIM: [M.ember, 1], S0: [M.ember, -2], S1: [M.ember, -1], S2: [M.ember, 1], S3: [M.ember, 2], TH: [M.dark, -6], T1: [M.ember, 1], T2: [M.ember, 2], W: [M.ember, 4], G: [M.ember, 2], E: [M.ember, 4], V: [M.ember, 1], I: [M.dark, -6], B0: [M.ember, -2], B1: [M.ember, -1], B2: [M.ember, 1], C: [M.ember, 2]}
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
export function head(s, col, {neck, k, deg = 0, flip = false, eye = "wild", ears = 1, jaw = 0, hurt = 0}) {
  const N = hand(s, col, [0, 0], k, deg, flip).at([92, 66]), h = hand(s, col, [neck[0] - N[0], neck[1] - N[1]], k, deg, flip), a = -jaw * R, J = l => l.map(([x, y]) => [64 + (x - 64) * Math.cos(a) - (y - 82) * Math.sin(a), 82 + (x - 64) * Math.sin(a) + (y - 82) * Math.cos(a)])
  const E = l => l.map(([x, y]) => [82 + (x - 82) * ears, 34 + (y - 34) * ears])
  if (ears === 1) { h.p("F0", [[50, 30], [70, 6], [104, -14], [124, -10], [110, 8], [84, 30]]); h.p("S0", [[60, 24], [76, 6], [104, -9], [114, -6], [102, 8], [82, 24]]) }
  h.p("F1", E([[58, 36], [74, 22], [104, 6], [142, 2], [148, 14], [139, 17], [143, 26], [118, 46], [92, 52]])); h.p("S1", E([[70, 36], [82, 24], [108, 12], [136, 8], [133, 16], [134, 22], [112, 40], [94, 44]])); if (ears < 1) h.p("S2", E([[84, 44], [100, 34], [120, 26], [134, 22], [112, 40], [94, 45]]))
  for (const q of [[[88, 24], [90, 32], [98, 40]], [[102, 16], [104, 26], [112, 36]], [[117, 12], [119, 20], [124, 28]]]) h.l("S0", E(q), 2.4); h.l("RIM", E([[92, 52], [118, 46], [143, 26]]), 1.8, 5, 1.3); h.l("RIM", E([[74, 22], [104, 6], [142, 2]]), 1.2)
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
  // its eye: a large black bead with one hard light. In terror the white shows as a sickle at one edge, with a vein or two in it. Never a white ball
  if (eye === "dead") { h.p("S0", [[38, 51], [45, 44], [56, 42], [64, 48], [56, 55], [46, 56]]); h.p("G", [[43, 51], [48, 48], [56, 47], [60, 49], [55, 52], [48, 53]]); h.l("F1", [[39, 49], [50, 44.6], [64, 48]], 3.4) } else {
    const [x, y] = {wild: [49, 48], down: [49.6, 50], torn: [52, 46.4]}[eye], ring = (r, dx = 0, dy = 0) => Array.from({length: 9}, (_, i) => [x + dx + r * Math.cos(i * .7), y + dy + r * .94 * Math.sin(i * .7)]); h.p("K", ring(9.4, .6, .4))
    if (eye !== "wild") { const [dx, dy] = eye === "torn" ? [.6, 2.6] : [2, -.4]; h.p("E", ring(7.4, dx, dy)); h.p("I", ring(eye === "torn" ? 6.6 : 7.2, eye === "torn" ? -.6 : -1, eye === "torn" ? -1.4 : .6)); for (const q of eye === "torn" ? [[[x - 3, y + 9], [x - 2, y + 5]], [[x + 4, y + 8.4], [x + 3, y + 5]]] : [[[x + 9, y - 3], [x + 5.6, y - 1.4]]]) h.l("V", q, 1.2, 0) }
    h.p("W", [[x - 4.4, y - 4.4], [x - .8, y - 5], [x - .8, y - 1.6], [x - 4, y - 1.4]], 0)
    h.p("F0", [[30, 47], [39, 36], [52, 29], [70, 33], [75, 45], [64, 43], [54, 39.6], [45, 41], [38, 50]], 0); h.l("F2", [[37, 41], [51, 33], [67, 36]], 2.4, 5, 1.2); h.l("S3", [[41, 57], [49, 59], [59, 56], [64, 50]], 1.4)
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
// ---- the blow. 0,0 is the mouth of the barrel. Everything it has swings forward round it: legs, wing, and the hand that held on to him has let go. Its head is flung back
export function struck({n = 1} = {}) {
  const s = new Sheet(250, 190, 100, 90), h = hand(s, FIRE), C = [0, -25]
  // the far wing is thrown forward, its skin hangs between the fingers
  h.p("S0", [[-16, -44], [-30, -36], [-46, -20], [-50, 8], [-40, 0], [-36, 22], [-28, 4], [-20, 14], [-14, -6]], 0); h.p("S1", [[-20, -38], [-32, -30], [-42, -16], [-45, 0], [-38, -6], [-34, 12], [-27, -2], [-21, 6], [-17, -10]], 0); for (const q of [[-50, 8], [-36, 22], [-20, 14]]) { h.l("K", [[-34, -30], [(-34 + q[0]) / 2 - 2, (-30 + q[1]) / 2], q], 2.6, 5, 1.2) } both(h, [[-14, -42], [-24, -46], [-34, -30]], 5, 3.4)
  // legs, kicked forward
  both(h, [[-14, -6], [-26, 0], [-24, 14]], 5.4, 4); claw(h, [-24, 14], [[[-29, 20], [-36, 22]], [[-25, 22], [-27, 30]], [[-19, 20], [-15, 27]]], 2.8); both(h, [[14, -8], [28, -2], [30, 12]], 5.4, 4); claw(h, [30, 12], [[[26, 19], [24, 26]], [[32, 20], [34, 27]], [[37, 16], [44, 18]]], 2.8)
  breast(s, FIRE, C, .74, 6, 1)
  // the fire at the mouth: it touches the breast, and it goes in there
  fires(s, FIRE, [0, -5], 19, ["S2", "S3", "W"], 11)
  // its near arm, and the skin of the wing on it
  h.p("S0", [[26, -24], [44, 0], [54, 18], [46, 24], [40, 44], [34, 26], [28, 38], [25, 14], [20, 2]], 0); h.p("S1", [[27, -18], [41, 2], [49, 18], [43, 22], [39, 36], [34, 20], [29, 28], [27, 8]], 0); for (const q of [[[37, 2], [34, 18], [32, 30]], [[45, 14], [41, 26], [40, 38]]]) h.l("K", q, 2, 5, 1); both(h, [[24, -22], [40, 2], [50, 20]], 6.4, 5)
  claw(h, [50, 20], [[[56, 10], [66, 9]], [[62, 16], [70, 23]], [[60, 26], [62, 36]], [[51, 30], [45, 37]]], 3.6)
  head(s, FIRE, {neck: [44, -14], k: .62, deg: -36, flip: true, eye: "torn", ears: .42, jaw: 16, hurt: 1})
  // what flies out of its back: tufts, strings, drops, all one way
  for (let i = 0; i < 26; i++) { const a = (84 + 90 * grain(i, 2)) * R, l = 40 + 26 * grain(i, 9), x = l * Math.cos(a) * .9, y = -25 - l * Math.sin(a) * .84, w = 1 + 2.2 * grain(i, 4); h.l(i % 4 ? "K" : "B2", [[x, y], [x + 6 * Math.cos(a), y - 6 * Math.sin(a)]], w, 0, .8) }
  return s.straight()
}
// ---- before that, by candles. 0,0 is the mouth of the barrel again, pressed into its fur. pulls: -1 to 1, how it strains away from it and comes back. jaw: 0 it screams, below 0 its teeth come together. free: what the claw at the left tears at
export function held({pulls = 0, jaw = 0, eye = "down", free = 0} = {}) {
  const s = new Sheet(250, 200, 100, 100), h = hand(s, ROOM), d = 3 * pulls
  // the other wing behind it, half folded
  h.p("S0", [[-6, -36], [-24, -30], [-40, -58], [-38, -22], [-32, 6], [-22, -2], [-16, 12], [-6, -6]], 0); h.p("S1", [[-8, -33], [-24, -27], [-34, -48], [-32, -24], [-27, -6], [-20, -12], [-14, 0], [-6, -12]], 0); for (const q of [[-37, -22], [-30, 6], [-15, 12]]) h.l("K", [[-30, -56], [(-30 + q[0]) / 2 - 2, (-56 + q[1]) / 2], q], 2.6, 5, 1.2); both(h, [[-6, -36], [-24, -28], [-31, -58]], 5, 3.4)
  both(h, [[-10, 0], [-21, 12], [-20 + 4 * free, 25 - 3 * free]], 5, 3.6); claw(h, [-20 + 4 * free, 25 - 3 * free], [[[-24, 31 - 3 * free], [-23 - 5 * free, 37 - 4 * free]], [[-16 + 5 * free, 32], [-13 + 8 * free, 38 - 4 * free]], [[-12 + 5 * free, 28 - 3 * free], [-7 + 8 * free, 32 - 8 * free]]], 2.8)
  breast(s, ROOM, [2 + d, -17 - d], .86, 5)
  // where the barrel goes in, the fur is pushed aside
  h.p("K", [[-7, 6], [-7, -1], [-3, -5], [3, -6], [8, -2], [8, 5], [3, 10], [-4, 9]], 3); for (const [a, b] of [[[-11, -4], [-15, -9]], [[-5, -10], [-7, -17]], [[3, -12], [4, -20]], [[11, -8], [15, -15]]]) h.l("F3", [a, b], 1.8, 0, .6)
  // the arm it holds on to him with, and the skin of the wing in folds under it
  h.p("S0", [[24, -18], [42, 14], [58, 36], [48, 46], [40, 62], [36, 44], [28, 56], [26, 32], [18, 20]], 0); h.p("S1", [[24, -12], [38, 14], [52, 36], [44, 42], [39, 54], [35, 38], [28, 46], [25, 26]], 0); for (const q of [[[34, 10], [30, 28], [28, 50]], [[44, 24], [38, 40], [39, 58]]]) { h.l("K", q, 2, 5, 1); h.l("RIM", q.map(([x, y]) => [x + 1.4, y]), 1) }
  both(h, [[22 + d, -20 - d], [40, 12], [62, 40]], 7, 5.4); claw(h, [62, 40], [[[70, 36], [76, 43]], [[71, 41], [75, 51]], [[67, 45], [69, 56]], [[59, 46], [58, 55]]], 4)
  head(s, ROOM, {neck: [35 + 2 * d, -16 - d], k: .64, deg: 2 - 3 * pulls, flip: true, eye, jaw})
  return s.straight()
}
// ---- far off, screaming, on its way down at him. 0,0 is its breast. beat: 0 the wings are up, 1 they're down
export function comes({beat = 0, jaw = 0, eye = "wild", k = 1} = {}) {
  const s = new Sheet(190, 160, 95, 80), h = hand(s, ROOM, [0, 0], k), low = ([x, y], f) => [x, y + f * 26 * beat]
  for (const [d, sh, el, wr, tips, into] of [[-1, [-3, -6], [-17, -18], [-37, -28], [[-53, -6], [-43, 2], [-29, 6]], [-9, 6]], [1, [5, -8], [19, -22], [41, -34], [[63, -20], [53, -8], [35, 0]], [9, 2]]]) {
    const E1 = low(el, .5), W1 = low(wr, 1), T = tips.map(q => low(q, 1.1)), way = [sh, E1, W1, T[0]]; for (const [i, a] of T.entries()) { const b = T[i + 1] || into, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; way.push([mx + (W1[0] - mx) * .2, my + (W1[1] - my) * .2], b) }
    h.p("S0", way, 0); h.p("S1", way.map(([x, y], i) => (i < 3 ? [x, y] : [x + (W1[0] - x) * .3, y + (W1[1] - y) * .3])), 0); for (const q of T) { h.l("K", [W1, q], 2, 0, 1); h.l("RIM", [[W1[0], W1[1] + 1], q], 1, 0) } both(h, [sh, E1, W1], 3.4, 2.4)
  }
  breast(s, ROOM, [0, 0], .42 * k); both(h, [[-7, 14], [-13, 23]], 2.6, 1.8); both(h, [[4, 15], [6, 25]], 2.6, 1.8); head(s, ROOM, {neck: [-1 * k, -4 * k], k: .36 * k, deg: 8, flip: true, eye, jaw})
  return s.straight()
}
// ---- what's left of it, at his feet. 0,0 is on the floor under its breast. The tear goes from the throat to the belly, slanting, skin hangs over it in rags, and the ribs are broken off, all of them on one side
export function dead({pool = 1} = {}) {
  const s = new Sheet(190, 90, 100, 66), h = hand(s, ROOM); if (pool > 0) { const P = l => l.map(([x, y]) => [x * pool, y]); h.p("B0", P([[-80, 13], [-50, 4], [-10, 8], [24, 4], [44, 12], [30, 19], [0, 23], [-40, 22], [-66, 20]])); h.l("B1", P([[-58, 19], [-34, 20.6], [-4, 21], [22, 18]]), 1.4, 5, 1) }
  // one wing lies there broken
  both(h, [[14, -8], [34, -22], [58, -8]], 5, 3.4); h.p("S0", [[18, -8], [36, -20], [58, -8], [82, 2], [64, 7], [52, 2], [40, 11], [28, 4], [14, 8]], 0); h.p("S1", [[24, -6], [37, -16], [55, -6], [70, 1], [60, 4], [51, -2], [40, 6], [29, 0]], 0); h.l("K", [[58, -8], [52, 2]], 2, 0, 1); h.l("K", [[58, -8], [40, 11]], 2, 0, 1); h.l("RIM", [[58, -8], [82, 2]], 1.2, 0); h.l("RIM", [[36, -19], [28, 4]], 1, 0)
  breast(s, ROOM, [0, -6], .64, -84); const t = hand(s, ROOM, [0, -6], .66, -84), T = [[-7, -40], [3, -35], [2, -27], [11, -22], [8, -12], [17, -3], [9, 3], [12, 14], [3, 17], [1, 33], [-6, 24], [-7, 13], [-15, 8], [-8, -1], [-13, -13], [-6, -20]]
  t.p("B0", T.map(([x, y]) => [x * 1.35, y * 1.1]), 0); t.p("B1", T, 0); t.p("K", [[-5, -32], [3, -20], [4, -9], [10, -2], [4, 5], [5, 15], [-1, 26], [-4, 12], [-9, 6], [-4, -4], [-8, -14]], 0); for (const [y, a, b] of [[-17, -6, 5], [-5, -6, 9], [9, -7, 6]]) { t.l("B0", [[a, y + 1.6], [(a + b) / 2, y - 2.4], [b, y]], 2.6); t.l("B2", [[a, y], [(a + b) / 2, y - 4], [b, y - 1.6]], 1) } t.l("B2", [[3, -34], [10, -22], [9, -12], [16, -3]], 1, 0)
  for (const [q, w] of [[[[6, -17], [19, -22], [28, -32]], 5.4], [[[9, -4], [24, -8], [36, -19]], 6], [[[8, 10], [18, 7], [24, 1]], 5], [[[-8, -3], [-18, -6], [-25, -13]], 4.4]]) { t.l("K", q, w + 3, 5, w * .8 + 2.4); t.l("C", q, w, 5, w * .7); t.l("W", q.map(([x, y]) => [x + .8, y - .8]), w * .35); const [[x0, y0], [x, y]] = q.slice(1), l = Math.hypot(x - x0, y - y0), u = (x - x0) / l, v = (y - y0) / l; t.p("C", [[x - v * 2.2, y + u * 2.2], [x + u * 6 - v * 1.6, y + v * 6 + u * 1.6], [x + u * 1.5, y + v * 1.5], [x + u * 2 + v * 2, y + v * 2 - u * 2], [x + v * 2.2, y - u * 2.2]], 0) }
  t.l("K", [[-9, 18], [0, 8], [12, 9]], 4.6, 5, 2); t.l("S1", [[-9, 18], [0, 8], [12, 9]], 3, 5, 1); t.l("S2", [[-9, 17.4], [0, 7.4], [12, 8.6]], 1)
  both(h, [[14, 10], [30, 16], [26, 8]], 4, 2.8); claw(h, [26, 8], [[[30, 4], [33, 7]], [[26, 3], [28, 1]]], 2.2)
  head(s, ROOM, {neck: [-32, -4], k: .52, deg: -7, eye: "dead", jaw: 10, hurt: 1}); h.p("T1", [[-70, 12], [-60, 9], [-56, 14], [-64, 20], [-75, 20]]); h.l("T2", [[-72, 18], [-62, 12]], 2)
  return s.straight()
}
