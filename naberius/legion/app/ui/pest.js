// The bat that pesters him: one of his own flock, a small pest. Its face carries all of it, so it's built of a few large flat planes, and nothing on it is round. One knows it again by the piece that's missing from its ear.
// Learned from photographs: a pallid bat screaming in a hand (the thin jaw that drops by seventy degrees, the lip drawn up in folds), the open mouth of another one (the two long teeth in the upper corners, nearly nothing between them), and a skeleton half in its skin (ribs side by side, all bowed one way).
import {MAT as M, Sheet, smooth, grain} from "./paint.js"
const R = Math.PI / 180
// The same drawing in two lights. By candles it has its own colours. While the shot stands there's only fire, so everything on it is one of its five tones, or black
//   K black, F fur from dark to light, S its bare skin, T tongue, W teeth, G gums, B blood, C bones, I and E the eye
export const ROOM = {K: [M.dark, -3], F0: [M.fur, -1], F1: [M.fur, 1.6], F2: [M.fur, 4], F3: [M.iron, 2.4], RIM: [M.batRim, .6], S0: [M.throat, -.6], S1: [M.lining, 2], S2: [M.tongue, 0], S3: [M.lash, 1], TH: [M.throat, -3], T1: [M.tongue, 0], T2: [M.lash, 3], W: [M.white, 5], G: [M.tongue, 0], E: [M.white, 4.4], V: [M.eye, -1], I: [M.dark, -6], B0: [M.eye, -3], B1: [M.eye, -1], B2: [M.eye, 1], C: [M.claw, 2.4], P: [M.tome, 3], Q: [M.ember, .6]}
export const FIRE = {K: [M.dark, -6], F0: [M.dark, -6], F1: [M.bat, -2.4], F2: [M.ember, -2], F3: [M.ember, -1], RIM: [M.ember, 1], S0: [M.ember, -2], S1: [M.ember, -1], S2: [M.ember, 1], S3: [M.ember, 2], TH: [M.dark, -6], T1: [M.ember, 1], T2: [M.ember, 2], W: [M.ember, 4], G: [M.ember, 2], E: [M.ember, 4], V: [M.ember, 1], I: [M.dark, -6], B0: [M.ember, -2], B1: [M.ember, -1], B2: [M.ember, 1], C: [M.ember, 2]}
// The moment of the shot. If all of it is red, nothing is: so its fur is grey, its bones and its small hand are pale, and red is only what is fire, blood and heart. These dots carry their colour themselves (MAT.picture), the light only makes them brighter or darker. While it's being drawn each has a number, inked() turns them into colours
const INK = {K: "060408", F0: "151019", F1: "282129", F2: "443944", F3: "766876", RIM: "b8a9b6", S0: "33222c", S1: "5e4650", S2: "88707a", S3: "bda5aa", TH: "1c0508", T1: "a81e2a", T2: "e2525a", W: "f8f2f4", G: "6e1420", E: "f4ecee", V: "c4213b", I: "040205", B0: "4e0912", B1: "9c1220", B2: "e02c38", C: "d8ccd0", CB: "85758a", WG: "241019", WH: "3c1a26", H0: "1a0508", H1: "4a0d14", H2: "7e1820", H3: "b8242c", H4: "e2443f", H5: "ff8f78", H6: "ffe6da", FA: "a8733c", FB: "e8bc78", SK: "a8949c", SL: "e8dcde", Y1: "47180f", Y2: "a33a18", Y3: "ea7a2c", Y4: "ffc564", Y5: "fff8e6"}, INKS = Object.keys(INK)
export const SHOT = {...Object.fromEntries(INKS.map((k, i) => [k, [200 + i, 0]])), EM: [M.ember, 1], EL: [M.ember, 5]}
const SMALL = .77          // how large it is in both moments: a pest: a quarter smaller than he is, its head no higher than his ears
const RGB = INKS.map(k => [0, 2, 4].map(i => parseInt(INK[k].slice(i, i + 2), 16)))
export const inked = s => { const d = s.data; for (let i = 0; i < d.length; i += 4) if (d[i] >= 200 && d[i] < 200 + INKS.length && d[i + 3]) { const c = RGB[d[i] - 200]; d[i] = M.picture; d[i + 1] = c[0]; d[i + 2] = c[1]; d[i + 3] = Math.max(1, c[2]) } return s.straight() }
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
export function head(s, col, {neck, k, deg = 0, flip = false, eye = "wild", ears = 1, jaw = 0, hurt = 0, whole = false, at = [46, 53]}) {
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
  if (eye === "sees") {          // it understands: torn open, the white all round, a small bead that looks at one thing only, the lids swollen, the brow drawn up in the middle. Nothing in it shines
    const O = (a, b, x = 53, y = 49, w = -14) => Array.from({length: 12}, (_, i) => { const v = i * Math.PI / 6, u = a * Math.cos(v), q = b * Math.sin(v) * (Math.sin(v) < 0 ? 1.15 : .85), c = Math.cos(w * R), n = Math.sin(w * R); return [x + u * c - q * n, y + u * n + q * c] }); h.p("B0", O(21, 17)); h.p("B1", O(18.4, 14.6)); h.p("K", O(15.6, 12.4)); h.p("E", O(13, 10)); h.p("I", O(5.6, 5.4, ...at)); h.l("B2", [[62, 45], [58, 48], [56, 46]], 1.2, 0); h.l("B0", [[40, 63], [50, 66], [62, 63]], 3, 5, 1.4)
    h.p("F0", [[30, 40], [36, 28], [48, 24], [64, 29], [76, 41], [66, 36], [54, 32], [44, 33], [36, 39]], 0); h.l("F3", [[34, 34], [44, 27.4], [56, 27.6], [70, 34]], 2.6, 5, 1); h.l("S3", [[34, 41], [37, 35], [42, 32]], 2, 4, 1)
  } else if (eye === "dead") { h.p("S0", [[38, 51], [45, 44], [56, 42], [64, 48], [56, 55], [46, 56]]); h.p("G", [[43, 51], [48, 48], [56, 47], [60, 49], [55, 52], [48, 53]]); h.l("F1", [[39, 49], [50, 44.6], [64, 48]], 3.4) } else {
    const fear = eye === "torn" || eye === "down", O = [[38, 52], [44, 44.6], [53, 41], [62, 43], [66, 49], [60, 55], [50, 57.4], [42, 56]], big = f => O.map(([x, y]) => [52 + (x - 52) * f, 49.4 + (y - 49.4) * f]); if (fear) h.p("S1", big(1.34)); h.p("K", big(1.12)); if (fear) h.p("E", big(.94))
    const d1 = Math.max(2.4, 1.1 / k), [ex, ey] = eye === "torn" ? [-.5 * d1, -d1] : fear ? [-d1, .4 * d1] : [0, 0], [x, y] = [52 + ex, 49.4 + ey]; h.p("I", big(.94).map(([a, b]) => [a + ex, b + ey])); if (!fear) h.l("S3", [[41, 58], [50, 61], [62, 57]], 3, 5, 2)
    const d = Math.max(4.6, 1.5 / k); if (eye !== "sees") h.p("W", [[x - 5, y - 4.8], [x - 5 + d, y - 4.8], [x - 5 + d, y - 4.8 + d], [x - 5, y - 4.8 + d]], 0)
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
// Smoke that rolls away from a fire: lump upon lump like a cauliflower at its rim, and inside it's ONE light, brighter and brighter towards [cx, cy], in which nothing draws the eye away from there. list: the lumps of the rim. sizes: how far each brighter tone reaches
const lobes = (x, y, r, seed, n = 5) => smooth(Array.from({length: 36}, (_, i) => { const a = i / 18 * Math.PI, q = r * (1 + .07 * Math.sin(3 * a + seed) + .07 * Math.sin(n * a + 2.3 * seed) + .06 * Math.sin((n + 4) * a + seed)); return [x + q * Math.cos(a) * 1.04, y + q * Math.sin(a)] }), 3)
export const rolls = (h, list, [cx, cy], sizes, tones = ["S0", "S1", "S2", "S3"]) => { for (const [x, y, r, seed] of list) h.p(tones[0], lobes(x, y, r, seed), 0); for (const [i, r] of sizes.entries()) if (r) h.p(tones[i + 1], lobes(cx, cy, r, 3 + 5 * i, 7), 0) }
// The light behind it all, behind him and the nearest of his heads. 0,0 is the mouth of the barrel
export function glow() {
  const s = new Sheet(300, 280, 110, 140), h = hand(s, SHOT), star = (r, spikes, seed) => Array.from({length: 48}, (_, i) => { const v = i / 24 * Math.PI, e = i % 4 === 0 ? spikes * (.4 + grain(i, seed)) : i % 2 ? 0 : spikes * .16, q = r * (.86 + .2 * grain(i >> 2, seed + 3)) + e; const c = Math.cos(v); return [1 + q * (c < 0 ? .46 : 1.3) * c, 6 + q * .86 * Math.sin(v)] })
  h.p("Y2", star(15, 6, 5), 0); h.p("Y3", star(12.4, 6, 7), 0); h.p("Y4", star(9.4, 5, 9), 0); h.p("Y5", star(6, 5, 11), 0); return inked(s)
}
// ---- what it's made of, each piece by itself, as it flies, lies there and is dragged up again. All of them: s, colours, where, how large, how far turned, turned over
//   half its breast: a slab of hide out of which the ribs stand, side by side, all bowed one way
export function ribs(s, col, at, k, deg, flip, n = 5) {
  const h = hand(s, col, at, k, deg, flip); h.p("K", [[2, -34], [14, -38], [21, -31], [30, -27], [28, -15], [36, -8], [29, 1], [33, 12], [24, 16], [23, 27], [12, 28], [4, 35]], 0); h.p("F1", [[7, -30], [14, -33], [19, -27], [26, -23], [23, -12], [30, -7], [24, 1], [27, 10], [19, 13], [18, 23], [9, 26]], 0); h.p("F2", [[12, -28], [18, -24], [20, -12], [24, -6], [18, 0], [19, 9], [13, 14], [14, -4]], 0)
  h.p("B0", [[2, -34], [8, -24], [3, -14], [10, -4], [4, 8], [9, 18], [4, 35], [12, 22], [15, 4], [14, -12], [12, -26]], 0); h.l("RIM", [[14, -38], [21, -31], [30, -27], [28, -15], [36, -8], [29, 1], [33, 12], [24, 16]], 2, 0)
  for (let i = 0; i < n; i++) {
    const y = -25 + 10.6 * i, b = [15, 27, 31, 20, 24][i], w = [-9, 3, -3, 12, 5][i] * R, c = Math.cos(w), d = Math.sin(w), P = [[13, y + 5], [5, y - 3], [13 - b * .5, y - 7], [13 - b * .86, y - 4], [13 - b, y + 3], [13 - b * .97, y + 7]].slice(0, i === 3 ? 4 : 6).map(([x, u]) => [13 + (x - 13) * c - (u - y) * d, y + (x - 13) * d + (u - y) * c]), z = [.9, 1, 1.1, 1.06, .84][i]
    h.l("K", P, 8.6 * z, 5, 5.6 * z); h.l("C", P, 5.2 * z, 5, 2.6 * z); h.l("W", P.map(([x, u]) => [x, u - 1.4]), 1.8, 5, 1); if (i === 3) { const [x, u] = P[3]; h.p("K", [[x + 5, u - 6], [x - 3, u - 8], [x - 13, u - 2], [x - 6, u + 1], [x - 9, u + 7], [x + 4, u + 6]], 0); h.p("C", [[x + 4, u - 3.6], [x - 2, u - 5.4], [x - 9.6, u - 1.8], [x - 3, u - .6], [x - 5.6, u + 4], [x + 3, u + 3.6]], 0); h.p("W", [[x + 2, u - 3], [x - 2, u - 4], [x - 7, u - 1.8], [x + 1, u - .6]], 0); h.p("K", [[x - 1, u + .4], [x + 2, u], [x + 1.6, u + 2]], 0) }
  }
}
//   a wing, torn off at the shoulder: the arm, its fingers, and between them the skin in holes
export function wing(s, col, at, k, deg, flip, torn = true) {
  const h = hand(s, col, at, k, deg, flip), T = [[66, -36], [72, -2], [54, 24], [28, 32]], W = [36, -28], J = [[50, -39], [57, -17], [50, -3], [34, 2]]
  if (!torn) { h.p("S0", [[4, 4], [16, -18], W, T[0], [60, -18], T[1], [56, 8], T[2], [40, 18], T[3], [20, 16]], 0); h.p("S1", [[10, 2], [19, -12], [36, -22], [56, -28], [54, -15], [62, -4], [51, 5], [49, 17], [37, 13], [28, 24], [20, 11]], 0); h.p("S2", [[22, -8], [36, -18], [46, -18], [44, -8], [32, 2], [24, 4]], 0); for (const q of T) { h.l("K", [W, q], 4, 0, 2); h.l("RIM", [[W[0] + 1.6, W[1] + 1.6], q], 1.6, 0) } both(h, [[0, 6], [16, -18], W], 7, 4.6); h.l("W", [W, [39, -36], [36, -42]], 3, 4, 1.4); return }
  // torn off: only between two of its fingers the skin still hangs, in rags, the others are bare, and every one has its joints
  h.p("S0", [[4, 4], [16, -18], W, J[1], T[1], [64, 4], [61, -3], [57, 10], [53, 2], T[2], [47, 14], [43, 20], [38, 6], [30, 14], [24, 2], [17, 12], [14, 4]], 0); h.p("S1", [[11, 1], [19, -12], [36, -22], [54, -14], [64, -3], [56, -2], [51, 6], [46, 0], [40, 8], [33, -2], [25, 4], [18, -2]], 0); h.p("S2", [[24, -10], [36, -18], [48, -13], [46, -7], [38, -8], [32, -5]], 0); h.p("K", [[44, -10], [51, -11], [49, -4], [44, -4]], 0)
  h.l("S0", [[58, -30], [54, -22], [56, -16]], 2, 4, .8); for (const [i, q] of T.entries()) { const P = [W, J[i], q]; h.l("K", P, 4.4, 0, 2.4); h.l("RIM", P.map(([x, y]) => [x + .8, y + .8]), 1.7, 0, 1); const [x, y] = J[i]; h.p("RIM", [[x - 2, y - 1], [x, y - 2.4], [x + 2.4, y - .6], [x + 1, y + 2.2], [x - 1.4, y + 1.6]], 0) }
  both(h, [[0, 6], [16, -18], W], 7, 4.6); h.l("C", [W, [38, -33], [36, -36]], 2.4, 4, 1); h.p("B1", [[-6, 2], [2, 0], [7, 6], [3, 13], [-3, 15], [-1, 8], [-8, 8]], 0); h.l("C", [[-7, 7], [2, 6]], 4, 0, 2.6)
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
const brims = (h, [x, y], [a, b], deg, seed, burns = 0) => {          // burns: 1 its lower edge faces the flash, -1 its upper one
  const c = Math.cos(deg * R), n = Math.sin(deg * R), ring = (f, spike) => Array.from({length: 56}, (_, i) => { const v = i / 56 * 2 * Math.PI, q = f * (1 + .1 * Math.sin(3 * v + seed) + .08 * Math.sin(5 * v + 2 * seed)) + (i % 2 ? spike * (.4 + grain(i, seed)) : -spike * .3), u = a * q * Math.cos(v), w = b * q * Math.sin(v); return [x + u * c - w * n, y + u * n + w * c] })
  h.p("K", ring(1.06, .3), 0); h.p("S0", ring(.93, .16), 0); h.p("B0", ring(.8, .1).map(([u, v]) => [u - 1, v - 1.4]), 0); h.p("B1", ring(.56, .14).map(([u, v]) => [u - .16 * a, v - .18 * b]), 0)
  if (burns) { const edge = (f, g) => { const A = ring(f, .3).slice(0, 56), cut = A.map((p, i) => [p, i]).filter(([p, i]) => { const v = i / 56 * 2 * Math.PI - Math.PI / 2 * burns + deg * R, w = Math.atan2(Math.sin(v), Math.cos(v)); return Math.abs(w) < g }); const s0 = cut.findIndex(([, i], j) => j && i !== cut[j - 1][1] + 1); return (s0 > 0 ? [...cut.slice(s0), ...cut.slice(0, s0)] : cut).map(([p]) => p) }; h.l("S2", edge(1, 1.35), 4.4, 0, 1.6); h.l("S3", edge(1, 1.1), 2.8, 0, 1); h.l("W", edge(1.01, .8), 1.4, 0, .8) }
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
// The jet out of the barrel: white at the hole, then torn, and it ends in what it hits. at: from a place before the mouth (how far, how much to the side) to one of the sheet. l: how far
export const core = (h, at, l = 11) => {
  const torn = (l0, l1, w, seed, m = 7) => { const A = [], B = []; for (let i = 0; i <= m; i++) { const k = i / m, u = w * (.5 + .8 * Math.sin(Math.PI * Math.min(1, k * .9))), a = i % 2 ? 1.2 : .74; A.push(at(l0 + (l1 - l0) * k + 1.6 * grain(i, seed), u * (a + .3 * grain(i, seed + 2)))); B.push(at(l0 + (l1 - l0) * k + 1.6 * grain(i, seed + 4), -u * (1.94 - a + .3 * grain(i, seed + 6)))) } return [...A, ...B.reverse()] }
  h.p("Y3", torn(-3, l + 1, 9.6, 7), 0); h.p("Y4", torn(-3, l, 7.6, 3), 0); h.p("Y5", torn(-2, l, 4.6, 5), 0)
}
// Its breastbone, whole: a broad handle above, a long blade below, and at both sides the notches where its ribs sat
export const sternum = (h, x, y, k, deg) => {
  const c = Math.cos(deg * R) * k, n = Math.sin(deg * R) * k, G = l => l.map(([a, b]) => [x + a * c - b * n, y + a * n + b * c])
  for (const [a, b, u, v] of [[-5, -6, -10, -5], [5, -6, 12, -8], [-3, 1, -9, 4], [3, 1, 8, 2], [-3, 7, -7, 11], [3, 7, 9, 12]]) { h.l("K", G([[a, b], [u, v]]), 5 * k, 0); h.l("S3", G([[a, b], [u, v]]), 2.8 * k, 0, 2 * k); const [p, q] = G([[u, v]])[0]; h.l("S0", [[p, q], [p + .6, q]], 1.2, 0) }
  h.p("K", G([[-7, -11], [0, -9.6], [7, -11], [8.4, -5], [5.6, -2], [6, 8], [3, 16], [-1, 19], [-4, 15], [-6, 8], [-5.6, -2], [-8.4, -5]]), 0); h.p("C", G([[-5.6, -9.4], [0, -8], [5.6, -9.4], [6.6, -5.4], [4, -2.6], [4.4, 7.6], [1.8, 14.6], [-.8, 17], [-2.6, 14.4], [-4.4, 7.6], [-4, -2.6], [-6.6, -5.4]]), 0); h.p("W", G([[-5, -8.6], [0, -7], [3, -7.8], [1, -3], [1.4, 6], [-.6, 13], [-2.6, 7], [-2.4, -2.6], [-5.4, -5.6]]), 0)
  h.l("S0", G([[-3.6, -2.4], [3.6, -2.4]]), 1, 0); h.l("S1", G([[-3.4, 3], [2.8, 3.2]]), 1, 0); h.l("S1", G([[-3, 8], [2.6, 8.4]]), 1, 0)
}
// Its heart, the same one that turns to stone in the staff (swallow.js): a blunt cone that leans, broad and lumpy above, its tip down to one side; the thick pipe comes out on top, bends over and goes down behind; one vein runs slanting down the front in yellow fat and forks. beat: 0 to 1, how full it is
export const heart = (h, [x, y], k0, beat = 0) => {
  const k = k0 * (1 + .12 * beat), G = q => q.map(([a, b]) => [x + a * k, y + b * k]), L = (what, q, w, end = w, sm = 5) => h.l(what, G(q), Math.max(1, w * k), sm, Math.max(1, end * k))
  for (const [q, w] of [[[[-8, -9], [-10.4, -15], [-9.6, -24]], 4.4], [[[-1.4, -9], [-2.6, -16], [2.6, -19.6], [9.4, -17.4], [11.4, -9]], 6.6]]) { L("H0", q, w + 2.4); L("H1", q, w); L("H2", q.map(([a, b]) => [a - w * .16, b - .8]), w * .5); L("H4", q.map(([a, b]) => [a - w * .24, b - 1.4]), 1) }
  const HO = [[-13, -7], [-10, -13], [-4, -11], [1, -14], [8, -12], [12.4, -5], [13, 3], [11, 11], [7.4, 17.4], [3, 16], [-4, 11], [-10, 5]]; h.p("H0", G(HO.map(([a, b]) => [a * 1.12, b * 1.1]))); h.p("H2", G(HO)); h.p("H3", G([[-12, -6], [-9, -11.6], [-4, -9.6], [1, -12], [6, -10], [8, -3], [6, 7], [2, 11], [-7, 5]])); h.p("H4", G([[-11, -6], [-9, -10.4], [-4, -8.4], [-1.6, -4], [-4, 2], [-8.6, 1]]))
  for (let i = 0; i < 8; i++) L(i % 2 ? "H1" : "H4", [[-11 + i * 2.6, 1 + i * 1.6], [-6 + i * 2.2, -4 + i * 2.4], [i * 1.6, -8 + i * 3]], 1)          // muscle runs round it in a slant
  h.p("H5", G([[-10, -6.4], [-8.4, -9], [-5, -8], [-5.6, -5], [-8.8, -4]])); h.p("H6", G([[-9.6, -8.4], [-6, -8.6], [-6.4, -6.8], [-8.4, -5.4], [-9.8, -6]]), 0)
  const V = [[1.4, -11], [2.6, -5], [1.6, 0], [4, 7], [6, 13]]; L("H0", V, 5.4, 2); L("FA", V.map(([a, b]) => [a - 1, b]), 2.4, 1); for (const [a, b] of [[-.6, -9], [1, -5], [.2, -1], [1.6, 4]]) L("FB", [[a, b], [a + .8, b + 1]], 1.4, 1, 0); L("H4", V.map(([a, b]) => [a + 1.4, b]), 1.6, 1); for (const q of [[[2.4, -5], [-2, -3], [-5.6, 1.6], [-7, 5]], [[1.6, 0], [-2, 3], [-2.4, 8]], [[2.6, -5.4], [7, -5.4], [10.6, -2]]]) L("H1", q, 1)
}
// ---- the shot. 0,0 is the mouth of the barrel, aim: where it points, nearly level. ONE body, in the very moment in which it understands: hit in the breast, and everything that hangs on it is still flying on. Its breastbone has gone out at the back, whole, and behind it, in the open hollow between the broken ends of its ribs, hangs its heart, bare. Its head hangs over it and looks at it, and with one small hand it holds it. All of it can be counted: two ears, one wing up and one down, two arms, two legs
const within = (q, x, y) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [a, b] = q[i], [u, v] = q[j]; if (b > y !== v > y && x < (u - a) * (y - b) / (v - b) + a) c = !c } return c }
// Fur along an edge: every other point stands out, and all of them hang a little
const shag = (pts, much, seed, [cx, cy] = [0, 0]) => smooth(pts, 4).map(([x, y], i) => { const l = Math.hypot(x - cx, y - cy) || 1, u = i % 2 ? much * (.5 + grain(i, seed)) : 0; return [x + u * (x - cx) / l, y + u * (y - cy) / l + .5 * u] })
const limbs = (h, pts, P) => {
  // a limb in fur: thick where the muscle is, its lit side to the fire
  const limb = (l, w, seed) => { const q = pts(l); h.l("K", q, w[0] + 2.6, 5, w[1] + 2.4); h.l("F1", q, w[0], 5, w[1]); h.l("F2", q.map(([x, y]) => [x + w[0] * .16, y - .4]), w[0] * .56, 5, w[1] * .5); h.l("F3", q.map(([x, y]) => [x + w[0] * .34, y - .6]), 1.6, 5, 1); for (let i = 0; i < 7; i++) { const [a, b] = q[Math.min(q.length - 1, i * q.length / 7 | 0)], [c, d] = q[Math.min(q.length - 1, 1 + (i * q.length / 7 | 0))], u = grain(i, seed), x = a + (c - a) * u, y = b + (d - b) * u; h.l(i % 2 ? "F0" : "F3", [[x - w[0] * .2 * (i % 3 - 1), y], [x - w[0] * .2 * (i % 3 - 1) + .4, y + 2.6]], 1, 0) } }
  // bare fingers and toes: pale, thin, with joints
  const thin = (q, w = 2.6) => { h.l("K", q, w + 2.2, 0, w + .8); h.l("SK", q, w, 0, w * .7); h.l("SL", q.map(([x, y]) => [x + .3, y - .6]), 1, 0); const [x, y] = q[1]; h.p("SL", [[x - 1.4, y - 1.4], [x + 1.4, y - 1.4], [x + 1.4, y + .6], [x - 1.4, y + .6]], 0) }
  const foot = ([x, y], toes) => { for (const [a, b, c, d] of toes) thin([[x, y], [x + a, y + b], [x + c, y + d]], 2.2); h.p("K", [[x - 2.6, y - 4], [x + 2.6, y - 4], [x + 3.4, y + .6], [x, y + 2.6], [x - 3.4, y + .6]], 4); h.p("S1", [[x - 1.6, y - 3], [x + 1.8, y - 3], [x + 2.2, y + .4], [x, y + 1.4], [x - 2.2, y + .4]], 4); h.l("SK", [[x + .6, y - 2], [x + 1, y + .6]], 1, 0) }
  return {limb, thin, foot}
}
// One drop of blood, as large as q, somewhere in the air. Only the large ones have a dark rim and a light
const drop = (h, [x, y], q, n) => { if (q < .8) return h.l(n % 3 ? "B1" : "B2", [[x, y], [x + .1, y]], 1.2, 0); const tilt = 3 * grain(n, 71), long = 1 + .34 * grain(n, 72), D = f => Array.from({length: 16}, (_, i) => { const v = i / 8 * Math.PI, u = q * f * long * Math.cos(v), w = q * f / long ** .5 * Math.sin(v) * (1 - .22 * Math.cos(v)); return [x + u * Math.cos(tilt) - w * Math.sin(tilt), y + u * Math.sin(tilt) + w * Math.cos(tilt)] }); h.p("K", D(1 + 1.3 / q), 0); h.p("B1", D(1), 0); if (q > 1.2) h.l("B2", [[x - q * .4, y - q * .5], [x + q * .1, y - q * .6]], 1.2, 0); if (q > 2) h.l("H5", [[x - q * .4, y - q * .4], [x - q * .4 + .5, y - q * .4]], 1.2, 0) }
// What the shot throws out, learned from photographs of splashes: first a thin dark sheet with a thick light rim that hangs in scallops from one horn to the next. Each horn draws out into a rope with necks and bellies, and it bends at its end, because its tip is already slower. At the ends single lumps have come off. It all falls a little, the more the further it is. horns: [which way in degrees, how far, how thick], in order
const burst = (h, [cx, cy], R0, horns, seed) => {
  const at = (deg, d, side = 0) => { const v = deg * R; return [cx + Math.cos(v) * d + Math.sin(v) * side, cy - Math.sin(v) * d + Math.cos(v) * side + .0018 * d * d] }, n = horns.length, ring = []
  for (let i = 0; i < n - 1; i++) { const [a, l] = horns[i], [b, m] = horns[i + 1], ra = l * .56, rb = m * .56, low = R0 * (.86 + .26 * grain(i, seed)); for (let u = 0; u < 1; u += .1) ring.push(at(a + (b - a) * u, low + ((u < .5 ? ra : rb) - low) * Math.abs(2 * u - 1) ** 1.8)) } ring.push(at(horns[n - 1][0], horns[n - 1][1] * .56), [cx, cy])
  h.p("K", ring.map(([x, y]) => { const l = Math.hypot(x - cx, y - cy) || 1; return [x + 2 * (x - cx) / l, y + 2 * (y - cy) / l] }), 0); h.p("B1", ring, 0); const rim = ring.slice(0, -1), inner = f => ring.map(([x, y]) => [cx + (x - cx) * f, cy + (y - cy) * f]); h.p("B0", inner(.74), 0)
  h.l("B2", rim.filter((_, i) => i % 5 !== 3).map(([x, y]) => [x - .4, y - .7]), 1.2, 0)
  for (const [i, [a, l, w]] of horns.entries()) {
    const bend = (grain(i, seed + 3) < .5 ? -1 : 1) * (11 + 12 * grain(i, seed + 5)), A = u => a + bend * Math.max(0, u - .45) ** 2 * 3, S = [[.44, 1], [.54, .62], [.62, .34], [.72, .74], [.8, .3], [.89, .62], [1, .3]].map(([u, k]) => [u, w * .5 * k * (.8 + .45 * grain(i * 7 + Math.round(u * 20), seed + 4))]), side = (e, more) => S.map(([u, k]) => at(A(u), l * u, e * (k + more))), shape = more => smooth([...side(1, more), at(A(1), l + 1 + more), ...side(-1, more).reverse()], 4)
    h.p("K", shape(1.5), 0); h.p("B1", shape(0), 0); h.l("B2", S.map(([u, k]) => at(A(u), l * u, -k * .4)), Math.max(1.2, w * .2), 5, 1.2)
    let g = l + 3; for (const [j, z] of [.4, .15, .28].entries()) { const q = Math.max(.6, w * z * (.7 + .7 * grain(i * 5 + j, seed + 8))); drop(h, at(A(1) + bend * .3 * j, g + q), q, i * 9 + j); g += 2 * q + 2.4 + 6 * grain(i + j, seed + 9) }
  }
}
// Flesh that hangs out: wet, one loop, torn off at the end
const loops = (h, P, w) => { h.l("K", P, w + 2.4, 6, w + 1.4); h.l("H2", P, w, 6, w * .8); h.l("H4", P.map(([x, y]) => [x + w * .14, y - w * .1]), w * .5, 6, w * .36); h.l("H5", P.map(([x, y]) => [x + w * .3, y - w * .26]).slice(1, 4), 1.2, 6); const [x, y] = P[P.length - 1]; h.p("H0", ball(w * .3, 3, 1, 8).map(([a, b]) => [x + a, y + b]), 0) }
// One of the six: thick, drawn out along its way, one end heavier, behind it a neck that has just torn, and a last small drop
const glob = (h, [x, y], q, deg) => { const c = Math.cos(deg * R), n = Math.sin(deg * R), G = l => l.map(([a, b]) => [x + a * q * c - b * q * n, y + a * q * n + b * q * c]), form = f => G([[1.5, .1], [1.15, .66], [.5, .86], [-.2, .7], [-.8, .34], [-1.5, .3], [-2.1, .16], [-2.1, -.1], [-1.4, -.16], [-.7, -.42], [0, -.72], [.7, -.82], [1.3, -.5]].map(([a, b]) => [a * f + (f > 1 ? .04 : 0), b * f + Math.sign(b) * (f > 1 ? .12 : 0)])); h.p("K", form(1.16), 4); h.p("B0", form(1), 4); h.p("B1", form(.84), 4); h.l("B2", G([[-.5, -.2], [.2, -.46], [.9, -.42]]), .34 * q, 5, 1.2); h.l("W", G([[.5, -.42], [.86, -.34]]), 1.3, 0); const [u, v] = G([[-2.9, .1]])[0]; drop(h, [u, v], .26 * q, 3) }
// Six drops for six chambers, thicker than all the others. They're flung out of its back, up and over it, and there they hang: from the mouth of the barrel, how thick, and which way they fly
export const SIX = [[-67, -42, 4, -94], [-62, -66, 4.6, -66], [-47, -87, 4, -44], [-25, -96, 4.8, -18], [0, -99, 4.2, 8], [24, -90, 4.6, 30]]
// Cold: the heart has no blood in it any more. Still flesh, dark and dull, and no light on it but a dry one
const COLD = {...SHOT, H0: SHOT.K, H1: SHOT.H0, H2: SHOT.H1, H3: SHOT.B0, H4: SHOT.H2, H5: SHOT.S2, H6: SHOT.S3, FA: SHOT.S1, FB: SHOT.S1}
// ---- the drum is loaded. What lies there after the shot: on its side on the floor, emptied, its head back, the hole open. Its blood gets up out of it again. 0,0 the middle of its breast
export function lies() {
  const s = new Sheet(240, 200, 120, 130), far = .6, h = hand(s, SHOT, [0, 0], far, -82), pts = l => l, P = (x, y) => [x, y], {tufts, trunk} = bulk(h, pts, 0, 0, 10), {limb, foot} = limbs(h, pts, P)
  limb([[-8, 40], [-20, 48], [-17, 60], [-22, 70]], [11, 4], 5); foot([-23, 72], [[-6, 1, -10, 4], [-3, 5, -5, 10], [2, 5, 2, 10]]); limb([[7, 40], [2, 54], [-8, 62], [-10, 74]], [11, 4], 3); foot([-11, 76], [[-5, 3, -9, 6], [0, 6, 0, 11], [5, 3, 8, 7]])
  trunk(); const S = [[-4, -23], [5, -22], [13, -17], [17, -7], [16.4, 5], [14, 14], [8, 20], [0, 22], [-8, 19], [-14, 13], [-16.6, 3], [-16, -9], [-12, -18]].flatMap(([x, y], i, l) => { const [a, b] = l[(i + 1) % l.length], u = 1.06 + .22 * grain(i, 21); return [[x * (.92 + .1 * grain(i, 3)), y * (.92 + .1 * grain(i, 3))], [(x + a) / 2 * u, (y + b) / 2 * u]] }), at = (k, x = 0, y = 0) => S.map(([a, b]) => [a * k + x, b * k + y])
  h.p("K", at(1.3), 0); h.p("SK", at(1.23, -1.2), 0); h.p("H2", at(1.17, .6), 0); h.p("H1", at(1.08, .8), 0); h.p("H0", at(.94, 1), 0)
  for (const [a, b, l, e] of [[-19, -12, 6, 1], [-20, -2, 10, 1], [-19, 9, 6, 1], [18, -10, 7, -1], [19, 2, 9, -1]]) { const q = [[a, b], [a + e * l * .55, b + .6], [a + e * l, b + 2.6]], [u, v] = q[2]; h.l("K", q, 6.6, 4, 6); h.l("CB", q, 4, 4, 3.8); h.l("C", q.map(([x, y]) => [x - .8, y]), 1.8, 4, 1.8); h.p("H1", ball(1.6, 3, 1, 9).map(([x, y]) => [u + x, v + y]), 0) }
  // its heart is still where it held it, grey, and it has slipped out of its hand by half. The hand lies open beside it
  const G = hand(s, COLD), [hx, hy] = h.at([-2, 9]); G.p("K", [[-17, -7], [-14, -18], [-15, -27], [-7, -28], [-3, -23], [6, -24], [14, -18], [17, -6], [17, 6], [14, 15], [8, 21], [1, 20], [-7, 14], [-14, 7]].map(([a, b]) => [hx + a * .56, hy + b * .56])); heart(G, [hx, hy], .56)
  // one arm stretched out over the floor, its small hand open
  limb([[-17, -22], [-30, -30], [-34, -46]], [9, 4], 9); foot([-35, -49], [[-6, -2, -9, -6], [-3, -6, -4, -11], [2, -7, 3, -12], [6, -3, 10, -6]])
  const N = [4, -46]; h.l("K", [[0, -28], N], 20, 0, 18); h.l("F1", [[0, -28], N], 17, 0, 15); tufts([[-10, -32], [-8, -52], [14, -52], [12, -28]], 24, 77); head(s, SHOT, {neck: h.at(N), k: .4 * far, deg: -64, flip: true, eye: "dead", jaw: 22, hurt: 1})
  return inked(s)
}
// One bullet, as thick as the chambers are wide: a short iron tube, a blunt nose, a rim behind. deg: where its nose points, soft: how much of it is still blood, from behind
const shell = (h, [x, y], deg, soft = 0) => {
  const c = Math.cos(deg * R), n = Math.sin(deg * R), G = l => l.map(([a, b]) => [x + a * c - b * n, y + a * n + b * c]), u = c < 0 ? -1 : 1, X = -6 + 11 * soft
  h.p("K", G([[-7.6, -4.4], [-5, -4.4], [-5, -4], [2.4, -4], [5.6, -2.8], [6.8, 0], [5.6, 2.8], [2.4, 4], [-5, 4], [-5, 4.4], [-7.6, 4.4]]), 0); h.p("F2", G([[-6, -2.8], [2, -2.8], [4.4, -2], [5.5, 0], [4.4, 2], [2, 2.8], [-6, 2.8]]), 0); h.p("F1", G([[-6, .6 * u], [5.2, .6 * u], [4.4, 2 * u], [2, 2.8 * u], [-6, 2.8 * u]]), 0); h.l("F3", G([[-5.4, -1.2 * u], [4.2, -1 * u]]), 2, 0); h.l("RIM", G([[-5, -1.9 * u], [2.8, -1.9 * u]]), 1.2, 0); h.l("SL", G([[-1, -1.9 * u], [2, -1.9 * u]]), 1.1, 0)
  if (soft < .2) { h.l("F3", G([[-6.4, -3.4], [-6.4, 3.4]]), 1.7, 0); h.l("RIM", G([[-6.4, -3.2 * u], [-6.4, -.6 * u]]), 1.1, 0) } else {          // where it's setting the blood reaches along the iron in fingers, behind it's a drop and runs out
    const W = [[-10.4, .4], [-9, -2.4], [-7, -3.4], [X, -3.2], [X + 1.8, -2.6], [X - .4, -1.2], [X + 1, 0], [X - 1, 1.2], [X + 2, 2.6], [X, 3.2], [-7, 3.4], [-9, 2.6]]; h.p("K", G(W.map(([a, b]) => [a, b * 1.36])), 0); h.p("B0", G(W), 0); h.p("B1", G(W.map(([a, b]) => [a + .6, b * .76 - .3 * u])), 0); h.l("B2", G([[-8, -1.5 * u], [X - 1, -1.7 * u]]), 1.3, 0); h.l("W", G([[-7, -1.8 * u], [-5.4, -1.8 * u]]), 1.4, 0)
    const Z = [[X + 1, -3.2], [X + 3.4, -2.4], [X + .2, -1.2], [X + 2, 0], [X - .4, 1.2], [X + 3.2, 2.4], [X + 1, 3.2]]; h.l("Y4", G([[X + 1.6, -.4 * u], [X + 2.2, -.4 * u]]), 1.2, 0) }
}
// The blood stays where it went: over the shelf behind it, on his face, on his fist. It only runs on. 0,0 the mouth of the barrel in the shot. he: how far his face has moved since
const wet = (h, [x0, y0], [u, v]) => {
  for (const [q, w] of [["H0", 0], ["H1", 1], ["B0", 2]]) h.p(q, shag([[-54, -11], [-49, -19], [-43, -15], [-40, -8], [-43, 0], [-49, 3], [-55, -1]].map(([x, y]) => [-48 + (x + 48) * (1 - .22 * w), -7 + (y + 7) * (1 - .22 * w)]), 5 - 1.4 * w, 9, [-48, -7]).map(([x, y]) => [x0 + x, y0 + y]), 0)
  for (const [x, y, l, w] of [[-53, 0, 16, 1.8], [-49, 3, 24, 2.4], [-45, -1, 11, 1.6]]) { h.l("H1", [[x0 + x, y0 + y - 4], [x0 + x, y0 + y + l]], w, 0, w * .8); h.l("B1", [[x0 + x, y0 + y + l - 3], [x0 + x, y0 + y + l]], w * .8, 0, w * .8) }
  for (const [x, y, q, l] of [[32, -12, 1.7, 7], [38, -10, .9, 3], [42, -15, 1.2, 5]]) { const [a, b] = [x0 + x + u, y0 + y + v]; h.p("B1", ball(q, x + 40, 1, 10).map(([c, d]) => [a + c, b + d]), 0); h.l("B1", [[a, b], [a + .3, b + l]], 1.3, 0, 1); h.l("B2", [[a - .5, b - .5], [a, b - .5]], 1, 0) }
  for (const [x, y, q, l] of [[45, 29, 1.7, 7], [51, 35, 1, 4]]) { const [a, b] = [x0 + x, y0 + y]; h.p("B1", ball(q, x + 40, 1, 10).map(([c, d]) => [a + c, b + d]), 0); h.l("B1", [[a, b], [a + .3, b + l]], 1.3, 0, 1); h.l("B2", [[a - .5, b - .5], [a, b - .5]], 1, 0) }
}
// The drum, no wider than the frame it has swung out of, on the short arm it hangs on, and empty: one looks into its six chambers from behind. Before it float six. 0,0 is the middle of that face, fx, fy: where the arm sits in the frame, wound: where the dead one's hole is
export function loads({fx = 6, fy = -20, wound = [-18, 30], wetAt = null, face = [0, 0]} = {}) {
  const s = new Sheet(260, 260, 130, 130), g = hand(s, SHOT); if (wetAt) wet(g, wetAt, face)
  { const h = hand(s, SHOT, [0, 0], .8), D = [-13, -7.4], oval = (r, [x, y], sq = 1) => Array.from({length: 28}, (_, i) => { const v = i / 14 * Math.PI; return [x + r * .9 * Math.cos(v), y + r * sq * Math.sin(v)] }), F = [fx / .8, fy / .8]
    h.l("K", [F, [F[0] - 1, F[1] * .45], [D[0] * .4, D[1] * .6]], 9, 0, 8); h.l("F2", [F, [F[0] - 1, F[1] * .45], [D[0] * .4, D[1] * .6]], 5.6, 0, 5); h.l("RIM", [[F[0] - 2, F[1] + 1], [F[0] - 3, F[1] * .45 - 1]], 1.6, 0)
    h.p("K", oval(14.8, D), 0); h.p("K", [[D[0] - 6.6, D[1] - 13], [-6.6, -13], [6.6, 13], [D[0] + 5, D[1] + 13.8], [D[0] - 9, D[1] + 11.4]], 0); h.p("F1", oval(12.8, D), 0); h.p("F1", [[D[0] - 4, D[1] - 12], [-4, -12], [6, 11.6], [D[0] + 5, D[1] + 12], [D[0] - 8, D[1] + 9]], 0)
    for (const [a, w, l] of [[-128, "RIM", 2.6], [-112, "F3", 3], [164, "K", 3.4], [150, "F3", 2], [118, "K", 3.2], [104, "F2", 2], [-156, "F2", 3]]) { const p = [12.4 * .9 * Math.cos(a * R), 12.4 * Math.sin(a * R)]; h.l(w, [p, [p[0] + D[0] * .84, p[1] + D[1] * .84]], l, 0) }
    h.p("K", oval(15, [0, 0]), 0); h.p("RIM", oval(13.6, [0, 0]), 0); h.p("F3", oval(12.2, [.6, .6]), 0); h.p("F1", oval(11, [.8, .8]), 0)
    for (let i = 0; i < 6; i++) { const v = (i * 60 - 90) * R, x = 7.7 * .9 * Math.cos(v), y = 7.7 * Math.sin(v); h.p("F3", oval(3.9, [x, y]), 0); h.p("K", oval(3.1, [x + .3, y + .3]), 0); h.l("F2", oval(2.6, [x + .3, y + .3]).slice(3, 9), 1.2, 0) } h.p("RIM", oval(1.7, [0, 0]), 0); h.p("F2", oval(1, [.5, .5]), 0) }
  // Six, side by side, each in line with its own chamber, the ring a little wider than the drum, because they're nearer to us: as if a hand that isn't there pushed them in. One stream of drops runs out of the wound round behind them, and from it each has its own few, longer and shorter, all bent the same way
  const [wx, wy] = wound, C = [21, 12.4], way = smooth([[wx, wy], [wx + 14, wy + 1], [C[0] - 6, C[1] + 25], [C[0] + 12, C[1] + 24], [C[0] + 25, C[1] + 16]], 8, false); for (let i = 1, d = 0, n = 0; i < way.length; i++) { d += Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]); if (d > 5.4) { d = 0; n++; drop(g, way[i], n % 3 === 1 ? 2.1 : n % 3 ? 1.3 : 1.7, 4) } }
  for (const i of [5, 0, 4, 1, 3, 2]) { const v = (i * 60 - 90) * R, x = C[0] + 15.4 * Math.cos(v), y = C[1] + 15.4 * Math.sin(v); for (const [l, b, q] of [[11, .6, 1.5], [15.6, 2, 1.1], [19.4, 4, .8]].slice(0, 2 + (i % 2))) drop(g, [x + l * .87 - b * .5, y + l * .5 + b * .87], q, 4); shell(hand(s, SHOT, [x, y], .94), [0, 0], 210, .21) }
  return inked(s)
}
// ---- its bones mount the gun. The gun hauls its skeleton out of its own coat, backbone first: the ribs close round the barrel, the neck is bent back over the muzzle, and it's still screaming; what's left of it inside the coat follows like a chain. With one hand it holds on to its own skin. 0,0 is the muzzle
//   a backbone along P: one block after the other, a dark slit between them, a thorn on each that leans back. side: on which side the thorns stand
const chain = (h, P, w, side = 1, to = 1) => {
  const q = smooth(P, 10, false), at = []; let d = 0; const step = i => w * (1 + (to - 1) * i / 14) + 1.1
  for (let i = 1; i < q.length; i++) { let [x, y] = q[i - 1]; const [X, Y] = q[i]; let l = Math.hypot(X - x, Y - y); while (l > 0 && d + l >= step(at.length)) { const u = (step(at.length) - d) / l; x += (X - x) * u; y += (Y - y) * u; at.push([x, y, Math.atan2(Y - y, X - x)]); l = Math.hypot(X - x, Y - y); d = 0 } d += l }
  h.l("K", P, w + 1.6, 8, w * to + 1.6); h.l("B0", P, w * .5, 8, w * to * .5)
  at.forEach(([x, y, a], i) => { const k = w * (1 + (to - 1) * i / at.length) / 2, c = Math.cos(a), n = Math.sin(a), G = l => l.map(([u, v]) => [x + k * (u * c - v * side * n), y + k * (u * n + v * side * c)])
    h.p("K", G([[-1.1, -1.2], [.1, -3.4], [1.3, -3], [1.2, -1.2]]), 0); h.p("CB", G([[-.7, -1], [.3, -2.8], [.9, -2.5], [.7, -1]]), 0); h.p("CB", G([[-.86, -1.1], [.86, -1.1], [.7, 0], [.86, 1.1], [-.86, 1.1], [-.7, 0]]), 0); h.p("SL", G([[-.8, -1.1], [.6, -1.1], [.4, .1], [-.6, .1]]), 0) })
  return at
}
//   one rib round the barrel: thin, bent hardest after a quarter, wider where it hangs. x: where it starts at the backbone, open: how far it still stands off
const OPEN = [0, 0, .1, .9, 1.25], rib = (h, x, y, l, open, far, iron) => { const q = [[x, y], [x - 3.4 - 3 * open, y + l * .16], [x - 4.4 - 6 * open, y + l * .5], [x - 1.4 - 9 * open, y + l * .86], [x + 3 - 9 * open, y + l * (1 + .16 * open)]]; if (far) { h.l("K", q.map(([a, b]) => [a + 2, b + 1]), 3.6, 6, 3); h.l("B0", q.map(([a, b]) => [a + 2, b + 1]), 1.8, 6, 1.4); return } h.l("K", q, 4.2, 6, 3.6); h.l(iron ? "F2" : "CB", q, 2.6, 6, 1.9); h.l(iron ? "F3" : "SL", q.map(([a, b]) => [a - .5, b - .3]), 1.3, 6, 1) }
const bone = (h, a, b, w) => { const d = Math.atan2(b[1] - a[1], b[0] - a[0]), m = [(a[0] + b[0]) / 2 + 1.4 * Math.sin(d), (a[1] + b[1]) / 2 - 1.4 * Math.cos(d)], q = [a, m, b], knob = ([x, y], k) => [[-1, .7], [.8, -.8]].map(([u, v]) => ball(k, 3, 1, 9).map(([p, o]) => [x + p * .8 + u * k * .5 * Math.sin(d) , y + o * .8 - v * k * .5 * Math.cos(d)])); h.l("K", q, w + 2, 5); for (const e of [a, b]) for (const z of knob(e, w * .8 + 1.1)) h.p("K", z, 0); h.l("CB", q, w, 5); for (const e of [a, b]) for (const z of knob(e, w * .8)) h.p("CB", z, 0); h.l("SL", q.map(([x, y]) => [x - .4, y - .5]), w * .5, 5) }
//   what's behind the gun: the empty coat on the floor, the arm that holds on to it, the far ribs
export function mounts() {
  const s = new Sheet(260, 260, 130, 130), h = hand(s, SHOT), id = l => l, {limb, thin, foot} = limbs(h, id, (x, y) => [x, y]), {tufts} = bulk(h, () => [[0, 0], [0, 0], [0, 0]], 0, 0, 0, true)
  limb([[10, 60], [20, 66], [24, 72], [30, 73]], [7, 3], 5); foot([32, 73], [[2, -3, 6, -4], [4, 0, 8, 0], [3, 3, 7, 4]]); limb([[-4, 64], [2, 72], [8, 76]], [7, 3], 3); foot([10, 77], [[1, 4, 2, 7], [4, 2, 7, 4], [4, -1, 8, -1]])
  // the wing without its bones lies behind it
  { const w = [[-40, 62], [-52, 44], [-62, 22], [-57, 24], [-50, 30], [-52, 18], [-44, 26], [-38, 40], [-34, 56]]; h.p("K", w, 0); h.p("WG", w.map(([x, y]) => [-46 + (x + 46) * .86, 42 + (y - 42) * .92]), 0); for (const q of [[[-41, 58], [-51, 42], [-61, 23]], [[-41, 58], [-46, 38], [-51.6, 19.6]]]) { h.l("K", q, 3.4, 4, 2); h.l("CB", q, 1.5, 4, 1) } }
  // the coat: no body in it any more, it has sunk in on itself, and where the hand holds it, it's pulled up into a point
  const C = [[-46, 70], [-44, 58], [-38, 50], [-32, 37], [-28, 36], [-25, 46], [-20, 48], [-14, 43], [-4, 42], [4, 46], [8, 54], [16, 58], [18, 66], [10, 71], [0, 70], [-12, 74], [-28, 72], [-38, 75]]
  h.p("K", shag(C, 3, 7, [-14, 58]), 0); h.p("F1", shag(C.map(([x, y]) => [-14 + (x + 14) * .93, 59 + (y - 59) * .9]), 2, 7, [-14, 58]), 0); h.p("F2", [[-30, 40], [-24, 50], [-14, 54], [2, 50], [12, 60], [2, 64], [-14, 62], [-28, 58], [-34, 50]], 4)
  for (const q of [[[-29, 40], [-30, 50], [-36, 62]], [[-28, 40], [-25, 52], [-26, 66]], [[-27, 42], [-18, 54], [-8, 60], [2, 68]], [[4, 50], [8, 58], [16, 64]]]) { h.l("K", q, 2.4, 6, 1); h.l("F3", q.map(([x, y]) => [x - 1.8, y - .4]), 1.4, 6, .8) } tufts([[-40, 54], [-26, 46], [6, 50], [14, 64], [-30, 70]], 80, 41)
  // the hole it's hauled out of is torn, skin, raw, then dark, and shreds of the skin come along
  const O = (k, x = 0) => [[-18, 48], [-20, 43], [-15.6, 44.6], [-14.6, 36], [-12, 43], [-8, 41.6], [-3.6, 42.6], [-2.4, 33], [.4, 42.4], [4.6, 40], [4, 45], [8.4, 47.4], [4, 50], [2, 54.6], [-2, 52.4], [-6, 56], [-9, 52.6], [-14, 54], [-15, 50.6]].map(([a, b]) => [-6 + (a + 6) * k + x, 47.6 + (b - 47.6) * k]); for (const [k, x, c] of [[1.2, 0, "K"], [1.1, 0, "SK"], [.98, .4, "H3"], [.86, .6, "H1"], [.7, .6, "H0"]]) h.p(c, O(k, x), 0)
  chain(h, [[26, 17], [34, 12], [38, 4], [36, -6], [28, -9]], 4.6, -1, 1)          // where it winds round the frame it's behind it, so that the drum and its signs stay free
  OPEN.forEach((o, i) => rib(h, 30 - 5.4 * i, -8.6, 21, o, true))
  // its arm, bones only, stretched out straight, and its hand dug into its own fur
  bone(h, [4, -15], [-32, -11], 3.6); bone(h, [-32, -11], [-32, 31], 3); const H = [-31, 33]; for (const [a, b, c, d] of [[-5, 4, -6, 10], [-1.6, 6, -2, 12], [2, 6, 2.4, 12], [5, 3, 7, 9]]) thin([H, [H[0] + a, H[1] + b], [H[0] + c, H[1] + d]], 2.2)
  return inked(s)
}
//   what lies over the gun: backbone, near ribs, neck, head, and the rest that's still coming
export function locks() {
  const s = new Sheet(260, 260, 130, 130), h = hand(s, SHOT); wet(h, [5, -5], [-1, -2])
  // sinews, taut, from the hole up to the ribs
  for (const [a, b, w] of [[[-12, 47], [1, 14], 1.6], [[-3, 47], [14, 15], 2], [[1, 48], [25, 14], 1.5]]) { const m = [(a[0] + b[0]) / 2 + 1.6, (a[1] + b[1]) / 2 + 1]; h.l("K", [a, m, b], w + 1.8, 5); h.l("H3", [a, m, b], w, 5); h.l("H5", [[m[0] - 2, m[1] + 4], m], 1, 0) }
  chain(h, [[-7, 48], [-8, 38], [0, 28], [12, 23], [22, 19], [28, 14]], 5, -1, .92)
  // the barrel has grown out in front of the ribs: a long one of iron, eight-sided, a thick ring at its mouth. It falls a little towards his fist
  { const B = l => l.map(([x, y]) => [x, y + .11 * x]); h.p("K", B([[-20, -8.4], [-13, -8.4], [-13, -7], [26.6, -7.4], [26.6, 7.4], [-13, 7], [-13, 8.4], [-20, 8.4]]), 0); h.p("F1", B([[-12, -5.6], [26.6, -6], [26.6, 6], [-12, 5.6]]), 0); h.p("F2", B([[-12, -5.6], [26.6, -6], [26.6, -1], [-12, -1]]), 0); h.p("F3", B([[-12, -5.4], [26.6, -5.8], [26.6, -3], [-12, -2.8]]), 0); h.l("RIM", B([[-12, -5], [26.6, -5.4]]), 1.2, 0); h.l("K", B([[-12, 2.6], [26.6, 2.8]]), 1, 0)
    h.p("F2", B([[-18.8, -7], [-14, -7], [-14, 7], [-18.8, 7]]), 0); h.p("F3", B([[-18.8, -7], [-14, -7], [-14, 0], [-18.8, 0]]), 0); h.p("RIM", B([[-19, -6.4], [-17.4, -7], [-14, -7], [-14, -5.4], [-19, -5.4]]), 0); h.p("RIM", Array.from({length: 16}, (_, i) => [-18.6 + 2.9 * Math.cos(i * Math.PI / 8), -2 + 5.6 * Math.sin(i * Math.PI / 8)]), 0); h.p("K", Array.from({length: 16}, (_, i) => [-18.8 + 2 * Math.cos(i * Math.PI / 8), -2 + 4.3 * Math.sin(i * Math.PI / 8)]), 0)
    for (const [x, q] of [[-9, [[0, -3], [0, 3]]], [-9, [[-2, -1], [2, 0]]], [-3, [[-1, -3], [1, 0], [-1, 3]]]]) h.l("EM", B(q.map(([a, b]) => [x + a, b])), 1.4, 0) }
  // its heart is in there, in the gap between the ribs, and has begun to beat again
  { const a = 10.4, b = 1; h.p("K", [[-17, -7], [-14, -18], [-15, -27], [-7, -28], [-3, -23], [6, -24], [14, -18], [17, -6], [17, 6], [14, 15], [8, 21], [1, 20], [-7, 14], [-14, 7]].map(([x, y]) => [a + x * .56, b + y * .56])) }
  // the signs burn through between the ribs
  h.p("B0", [[4, -7], [18, -7], [19, 6], [12, 11], [5, 9]], 4); heart(h, [10.4, 1], .56); for (const x of [21.6, 27]) { h.l("EM", [[x, -5], [x - 1, 0], [x - .6, 6]], 2.6, 5); h.l("EL", [[x - .4, -3], [x - 1, 0], [x - .8, 4]], 1.3, 5) }
  // the ones that have closed have turned to iron already, the next is just closing, the first two still stand off like fingers
  OPEN.forEach((o, i) => rib(h, 30 - 5.4 * i, -8.6, 21, o, false, i < 2))
  h.l("K", [[31, 12.8], [15, 12.4]], 5, 0, 4); h.l("CB", [[31, 12.6], [15, 12.2]], 3, 0, 2.2); h.l("SL", [[30, 12], [16, 11.6]], 1.2, 0)
  chain(h, [[33, -8.6], [21, -10.6], [10, -12], [0, -13.4], [-11, -17], [-18, -25], [-19, -30]], 4.8, 1, .84)
  const N = [-19, -33], U = l => l.map(([x, y]) => [x - 2, y - 7]); h.p("K", shag(U([[-26, -28], [-18, -34], [-8, -30], [-8, -20], [-16, -17], [-25, -19]]), 3, 5, [-19, -32]), 0); h.p("F1", shag(U([[-25, -28], [-18, -33], [-9, -29], [-9, -21], [-16, -18.6], [-24, -20]]), 2, 5, [-19, -32]), 0); h.l("H3", U([[-24, -20], [-17, -17.6], [-10, -20]]), 2, 5); h.l("SK", U([[-24, -21.6], [-17, -19.4], [-10, -21.6]]), 1, 5)
  head(s, SHOT, {neck: N, k: .4 * SMALL, deg: -14, flip: true, eye: "torn", jaw: 16, hurt: .6})
  return inked(s)
}
// The leg that kicks: it's before the smoke of the gun, so it's a picture of its own
export function kick() { const s = new Sheet(300, 280, 110, 140), h = hand(s, SHOT, [0, 0], SMALL), P = (x, y) => [x - 27, y + 5], {limb, foot} = limbs(h, l => l.map(([x, y]) => P(x, y)), P)
  const pts = l => l.map(([x, y]) => P(x, y)), {tufts} = bulk(h, () => [[0, 0], [0, 0], [0, 0]], 0, 0, 0, true)
  // the neck and the head are those of the moment before, on the same side. Only the snout has sunk, the jaw hangs, and the eye stares down into the hole
  const N = P(15, -49); h.l("K", [P(0, -28), N], 21, 0, 20); h.l("F1", [P(0, -28), N], 18, 0, 17); h.l("F2", [P(4, -28), P(19, -42)], 7, 0, 6); tufts(pts([[-8, -33], [6, -56], [26, -50], [18, -27]]), 36, 77); for (const q of [[[-6, -30], [4, -44], [12, -54]], [[5, -25], [14, -35], [21, -42]]]) h.l("RIM", pts(q), 1.3, 5, 1)
  head(s, SHOT, {neck: N.map(v => v * SMALL), k: .4 * SMALL, deg: 24, flip: true, eye: "sees", at: [55, 56], jaw: 20, hurt: .5})
  limb([[6, 46], [17, 43], [26, 41], [32, 48], [37, 55]], [11, 4], 3); foot(P(39, 57), [[5, -4, 9, -9], [7, 0, 13, -1], [6, 5, 10, 9], [0, 7, 1, 13]])
  limb([[15, -19], [25, -15], [34, -6]], [9, 4.4], 9); foot(P(36, -4), [[5, -5, 10, -8], [7, -1, 13, -1], [6, 4, 11, 7], [1, 6, 2, 11]])
  for (const [x, y, q] of [[42, -16, 2.2], [49, -13, 1.2], [55, -19, 1.6], [58, 38, 2.2], [66, 45, 1.3]]) { h.p("B0", ball(q + .8, x + 40, 1, 10).map(([a, b]) => [x + a, y + b]), 0); h.p("B1", ball(q, x + 40, 1, 10).map(([a, b]) => [x + a, y + b]), 0); if (q > 1.5) { h.l("B1", [[x, y], [x + .3, y + 2.8 * q]], 1.6, 0, 1.2); h.l("B2", [[x - .6, y - .7], [x, y - .7]], 1.2, 0) } }          // what has hit him runs down
SIX.forEach(([x, y, q, deg]) => glob(h, [x, y], q, deg))
  for (const [i, [x, y]] of [[-58, -26], [-60, -52], [-47, -70], [-33, -86], [-12, -88], [8, -92], [24, -74], [-66, -40]].entries()) drop(h, [x, y], i % 3 ? .7 : 1.3, i)
  return inked(s) }
// Its wing thrown up behind it, then the body it has in both moments. trunk() draws that, when the leg behind it is there
const bulk = (h, pts, X, Y, off = 0, bare = false) => {
  // the wings: dark skin, and in it the pale fingers. One is thrown up behind its head, the other hangs, broken in the middle
  const wing_ = (skin, bones, arm) => { h.p("K", skin.map(([x, y]) => [x, y]), 0); h.p("WG", skin.map(([x, y]) => { const [a, b] = arm[1]; return [x + (a - x) * .07, y + (b - y) * .07] }), 0); for (const q of bones) { h.l("K", q, 3.6, 4, 2); h.l("CB", q, 1.6, 4, 1); h.l("RIM", q.slice(0, 2), 1, 4) } h.l("K", arm, 7, 4, 4.6); h.l("F2", arm, 4.6, 4, 2.6); h.l("RIM", arm.map(([x, y]) => [x + 1, y - .4]), 1.2, 4) }
  const up = l => pts(l.map(([x, y]) => [x + off * Math.min(1, (y + 28) / -30), y]))
  if (!bare) wing_(up([[16, -30], [2, -64], [-24, -86], [-20, -72], [-8, -76], [-8, -98], [2, -82], [18, -100], [22, -80], [44, -88], [38, -66], [46, -54], [32, -40]]), [up([[2, -64], [-12, -72], [-24, -86]]), up([[2, -64], [-2, -80], [-8, -98]]), up([[2, -64], [12, -82], [18, -100]]), up([[2, -64], [26, -74], [44, -88]])], up([[16, -28], [6, -46], [2, -64]]))
  const tufts = (q, n, seed, skip) => { const x0 = Math.min(...q.map(v => v[0])), x1 = Math.max(...q.map(v => v[0])), y0 = Math.min(...q.map(v => v[1])), y1 = Math.max(...q.map(v => v[1])); for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * grain(i, seed), y = y0 + (y1 - y0) * grain(i, seed + 5), l = 2.4 + 2.4 * grain(i, seed + 9), k = (x - x0) / (x1 - x0) + .5 * (grain(i, seed + 13) - .5); if (!within(q, x, y) || !within(q, x + .3, y + l) || skip?.(x, y)) continue; h.l(k > .82 ? "RIM" : k > .56 ? "F3" : k > .3 ? "F2" : "F0", [[x, y], [x + .1 * (x - X), y + l]], 1, 0) } }
  const trunk = () => {
  // its body: shoulders, breast, waist, hips. The fur stands off its edge, on the right the fire lies in it
  const trunk_ = [[-6, -34], [14, -36], [23, -25], [26, -8], [24, 10], [18, 25], [18, 38], [10, 48], [0, 50], [-12, 47], [-16, 36], [-18, 24], [-25, 10], [-27, -8], [-22, -26]], T = pts(shag(trunk_, 3.4, 7)), T1 = pts(shag(trunk_, 2.4, 7)).map(([x, y]) => [X + (x - X) * .93, Y + 6 + (y - Y - 6) * .95]); h.p("K", T, 0); h.p("F1", T1, 0)
  h.p("F2", pts([[4, -34], [14, -34], [21, -24], [24, -8], [22, 10], [16, 24], [16, 38], [9, 46], [3, 44], [8, 30], [12, 10], [14, -10], [10, -26]]), 4); tufts(T1, 190, 41) }
  return {tufts, trunk}
}
// The moment before. It's whole: it sits in the air before him and screams into his face, one small hand has hold of his nose, and it hasn't noticed yet what is pressed into the fur of its breast. 0,0 as in struck(), so that it stays where it is
export function dares({deg = 6} = {}) {
  const s = new Sheet(300, 280, 110, 140), h = hand(s, SHOT, [0, 0], SMALL), X = -27, Y = 5, P = (x, y) => [X + x, Y + y], pts = l => l.map(([x, y]) => P(x, y)), {tufts, trunk} = bulk(h, pts, X, Y, -22), {limb, foot, thin} = limbs(h, pts, P)
  limb([[-19, -20], [-30, -8], [-32, 8], [-27, 20]], [10, 4.4], 9); foot(P(-26, 22), [[-4, 3, -5, 8], [0, 5, 0, 10], [4, 4, 6, 9], [5, 0, 8, 2]])
  limb([[-8, 38], [-17, 42], [-18, 50], [-11, 54]], [11, 4], 5); foot(P(-9, 55), [[-5, 3, -8, 7], [-1, 5, -3, 10], [3, 5, 4, 10], [6, 2, 10, 5]])
  limb([[7, 38], [19, 34], [30, 35], [38, 38]], [11, 4], 3); foot(P(41, 38), [[-1, 5, -3, 10], [3, 4, 3, 10], [7, 3, 9, 8], [9, 0, 14, 4]])          // one claw has hold of his armrest
  trunk()
  // the neck, short: it has thrust its head forward
  const N = P(17, -44); h.l("K", [P(0, -27), N], 21, 0, 20); h.l("F1", [P(0, -27), N], 18, 0, 17); h.l("F2", [P(4, -26), P(19, -40)], 7, 0, 6); tufts(pts([[-8, -32], [6, -54], [26, -48], [18, -25]]), 36, 77)
  head(s, SHOT, {neck: N.map(v => v * SMALL), k: .4 * SMALL, deg, flip: true, eye: "wild", jaw: 6})
  // and it has him by the nose
  limb([[17, -20], [25, -8], [35, -10]], [8.4, 4], 4); { const C = P(38, -11); for (const [a, b, c, d] of [[1, -6, 4, -9], [5, -4, 10, -5], [6, 0, 12, 1], [4, 5, 8, 7]]) thin([C, [C[0] + a, C[1] + b], [C[0] + c, C[1] + d]], 2.4); h.p("K", [[C[0] - 4, C[1] - 3], [C[0] + 2, C[1] - 4.6], [C[0] + 4.6, C[1]], [C[0] + 2, C[1] + 4], [C[0] - 4, C[1] + 3.6]], 4); h.p("S2", [[C[0] - 3, C[1] - 1.8], [C[0] + 1.6, C[1] - 3.2], [C[0] + 3.2, C[1]], [C[0] + 1.4, C[1] + 2.6], [C[0] - 3, C[1] + 2.4]], 4) }
  return inked(s)
}
// Out of a picture with whatever is in it: what's behind it shows through
const pierce = (s, q) => { const l = q.map(([x, y]) => [x + s.ox, y + s.oy]), X = l.map(v => v[0]), Y = l.map(v => v[1]); for (let y = Math.floor(Math.min(...Y)); y <= Math.max(...Y); y++) for (let x = Math.floor(Math.min(...X)); x <= Math.max(...X); x++) if (x >= 0 && y >= 0 && x < s.w && y < s.h && within(l, x + .5, y + .5)) s.data.fill(0, (y * s.w + x) * 4, (y * s.w + x) * 4 + 4) }
// The shot: the SAME animal as in dares(), in the same place, bent round what has gone through it. One great ragged hole goes right through its breast, the wall shows in it, and its heart hangs in there on its vessels. What was in it goes out behind, in one cone. Its neck, head and the leg that kicks are in kick()
export function struck() {
  const s = new Sheet(300, 280, 110, 140), h = hand(s, SHOT, [0, 0], SMALL), X = -27, Y = 5, C = y => 2 - 4 * Math.exp(-(((y - 4) / 24) ** 2)), P = (x, y) => [X + 1.06 * x + C(y), Y + y], pts = l => l.map(([x, y]) => P(x, y))
  const {tufts, trunk} = bulk(h, pts, X, Y, -22), {limb, foot} = limbs(h, pts, P)
  // the others flee: black against the vault, seen from behind and from the side
  { const g = hand(s, SHOT); for (const [x, y, k, deg, flip, q] of [[108, 22, 1, -18, false, 0], [164, 12, .82, 14, true, 0], [203, 36, 1.1, 24, false, 1], [240, 20, 1.3, -10, true, 1]]) { const f = hand(s, SHOT, [x - 64, y - 99], k, deg, flip), W = q ? [[0, -3], [6, -10], [15, -13], [13, -8], [16, -4], [10, -4], [10, 1], [5, -1], [2, 5], [-1, 6], [-3, 1], [-8, 3], [-9, -1], [-15, 0], [-12, -5], [-6, -6], [-2, -4]] : [[-1, -5], [1, -5], [2, -2], [8, -7], [17, -5], [15, -1], [17, 4], [11, 2], [8, 6], [4, 2], [1, 7], [-1, 7], [-4, 2], [-9, 8], [-10, 3], [-17, 6], [-14, 0], [-15, -4], [-7, -5], [-2, -2]]; f.p("F3", W.map(([a, b]) => [a, b - 1]), 0); f.p("F1", W, 0); f.p("F0", W.map(([a, b]) => [a * .86, b * .7 + 1.4]), 0); f.p("F1", [[-1.6, -4], [1.6, -4], [1.8, 2], [0, 6], [-1.6, 2]], 0); for (const q of [[[-1, -2], [-13, -3]], [[1, -2], [13, -3]], [[-1, -1], [-9, 4]], [[1, -1], [9, 3]]]) f.l("F2", q, 1, 0) } }
  // what goes out of its back. Blood that's thrown goes as torn sheets first, thin and dark, with a thick light rim that hangs in scallops; then as ropes that bend and break into drops; in front of it the lumps, behind it dust, and nothing at even distances. In places of the picture, the mouth of the barrel is 64, 99
  { const g = hand(s, SHOT), S = l => l.map(([x, y]) => [x - 64, y - 99]), sheet = (q, rim, w = 2) => { g.p("K", S(q).map(([x, y]) => [x - .8, y]), 3); g.p("B0", S(q), 3); { const c = S(q), mx = c.reduce((a, v) => a + v[0], 0) / c.length, my = c.reduce((a, v) => a + v[1], 0) / c.length; g.p("B1", c.map(([x, y]) => [mx + (x - mx) * .72, my + (y - my) * .72]), 3); g.p("B0", c.map(([x, y]) => [mx + (x - mx) * .36 + 2, my + (y - my) * .4]), 3) } g.l("B1", S(rim), w, 3); for (let i = 0; i < rim.length; i += 2) { const [x, y] = S([rim[i]])[0]; g.p("B1", ball(w * .8, i + 3, 1, 8).map(([a, b]) => [x + a, y + b]), 0); g.l("B2", [[x - .6, y - .7], [x + .3, y - .7]], 1, 0) } }
    const rope = (q, w) => { g.l("K", S(q), w + 2, 4, w * .4 + 1.6); g.l("B1", S(q), w, 4, w * .4); g.l("B2", S(q).map(([x, y]) => [x - .4, y - .5]).slice(0, 3), 1, 4) }, bit = (x, y, q, n) => drop(g, S([[x, y]])[0], q, n)
    sheet([[28, 84], [20, 78], [16, 70], [11, 66], [8, 56], [4, 58], [5, 67], [-3, 71], [-3, 80], [6, 85], [10, 91], [2, 94], [-3, 92], [-3, 101], [8, 103], [16, 102], [28, 106]], [[18, 76], [15, 70], [10, 66], [7, 56], [4, 59], [4, 67], [-2, 72]], 2.2)
    sheet([[28, 100], [18, 104], [10, 108], [3, 118], [-3, 121], [-3, 130], [4, 127], [9, 133], [13, 122], [19, 116], [28, 114]], [[-2, 130], [4, 127], [9, 134], [13, 122], [18, 117]], 2)
    for (const q of [[[9, 73], [13, 75], [14, 80], [10, 79], [8, 76]], [[2, 75], [5, 77], [4, 81], [0, 80]], [[13, 86], [16, 88], [15, 92], [12, 90]], [[8, 113], [12, 112], [11, 117], [7, 118]], [[1, 123], [4, 121], [5, 124], [2, 126]]]) { g.p("K", S(q).map(([x, y], i, l) => { const mx = l.reduce((a, v) => a + v[0], 0) / l.length, my = l.reduce((a, v) => a + v[1], 0) / l.length; return [mx + (x - mx) * 1.5, my + (y - my) * 1.5] }), 0); pierce(s, S(q)) }
    rope([[15, 74], [11, 63], [13, 54], [10, 48]], 2.4); for (const [x, y, q, n] of [[9, 43, 1.6, 1], [11, 38, .9, 2], [5, 50, 1.1, 3], [2, 45, .7, 4], [6, 140, 1.5, 5], [2, 146, .9, 6], [9, 146, 1.1, 7], [1, 137, 1, 8], [4, 153, .8, 9]]) bit(x, y, q, n)
    for (const [a, b, c, d] of [[6, 77, -1, 73], [3, 112, -3, 109]]) { const [p, q] = S([[a, b], [c, d]]); g.l("K", [p, q], 4, 0, 3.2); g.l("CB", [p, q], 2.2, 0, 1.6); g.l("C", [[p[0], p[1] - .5], [q[0], q[1] - .5]], 1, 0) } }
  limb([[-8, 38], [-17, 42], [-18, 50], [-11, 54]], [11, 4], 5); foot(P(-9, 55), [[-5, 3, -8, 7], [-1, 5, -3, 10], [3, 5, 4, 10], [6, 2, 10, 5]])
  limb([[8, 20], [24, 27], [37, 25]], [10, 4.4], 9); foot(P(39, 25), [[4, -5, 8, -9], [7, -1, 13, -3], [7, 3, 13, 5], [3, 5, 6, 10]])
  trunk()
  // where it went out: its back has burst open, the skin stands off in flaps and out of it hangs gut, by its own weight
  { const g = hand(s, SHOT), S = l => l.map(([x, y]) => [x - 64, y - 99]); g.p("K", S([[14, 84], [22, 85], [26, 92], [27, 100], [25, 108], [18, 116], [13, 113], [17, 108], [11, 105], [16, 100], [10, 95], [16, 92]]), 0); g.p("SK", S([[16, 86], [22, 87], [25, 93], [26, 100], [24, 107], [18, 113], [15, 112], [19, 107], [13, 104.6], [18, 100], [12, 95.6], [18, 92]]), 0); g.p("H2", S([[19, 88], [22, 89], [24, 95], [24, 104], [20, 109], [20, 105], [16, 104], [20, 100], [15, 96], [20, 93]]), 0); g.p("H0", S([[21, 91], [23, 96], [23, 102], [21, 105], [20, 98]]), 0)
    loops(g, S([[21, 103], [15, 107], [13, 114], [17, 121], [14, 129], [8, 131], [7, 138]]), 3.8) }
  // the hole. The fur stands off its edge in shreds, then skin, then raw flesh; on the side it went out one sees the wall of the hole, as thick as it was, and in it the short ends of its ribs
  const E = [[-5, -20], [0, -17], [4, -21], [8, -16], [14, -15], [14, -9], [19, -5], [15, 0], [18, 7], [13, 10], [14, 17], [7, 15], [3, 21], [-2, 15], [-8, 18], [-10, 11], [-16, 10], [-13, 4], [-18, -2], [-13, -6], [-14, -14], [-8, -13]], at = (k, x = 0, y = 0) => pts(E.map(([a, b]) => [-.5 + a * k + x, 8 + b * k * 1.05 + y]))
  h.p("K", at(.96), 0); h.p("SK", at(.9), 0); h.p("H2", at(.85), 0); h.p("H1", at(.79), 0); h.p("H0", at(.74, .8, -.6), 0)
  for (const [a, b, l] of [[-13, 5, 4], [-12, 13, 4]]) { const q = pts([[a, b], [a + l, b + 1.4]]), [u, v] = q[1]; h.l("K", q, 5.6, 0, 5.2); h.l("CB", q, 3.6, 0, 3.4); h.p("H1", ball(1, 3, 1, 9).map(([x, y]) => [u + x, v + y]), 0) }
  pierce(s, at(.7, 1.6, -.4).map(p => h.at(p)))
  // its heart, alone in there, on what it hangs by
  for (const [q, w] of [[[[3, -5], [2.4, -1], [2, 3]], 2.8], [[[-3, -4], [-3, -1], [0, 4]], 1.6]]) { h.l("K", pts(q), w + 2.4, 5); h.l("H1", pts(q), w, 5); h.l("H4", pts(q).map(([x, y]) => [x - .6, y]), 1.2, 5) }
  h.p("K", [[-17, -7], [-14, -15], [-6, -17], [6, -18], [14, -15], [17, -6], [17, 6], [14, 15], [8, 21], [1, 20], [-7, 14], [-14, 7]].map(([a, b]) => { const [x, y] = P(1.4, 8.6); return [x + a * .46, y + b * .46] })); heart(hand(s, {...SHOT, FA: SHOT.H1, FB: SHOT.H2, H6: SHOT.H5}, [0, 0], SMALL), P(1.4, 8.6), .45)
  // the light of the shot on the edge it went in by, and what runs out over the lower one
  for (const q of [[[10, 14], [12, 17], [8, 21]]]) { h.l("Y3", pts(q), 2, 0); h.l("Y5", pts(q), 1, 0) }
  for (const [x, y, l, w] of [[-5, 23, 13, 2.6], [0, 23, 22, 3], [5, 23, 9, 2]]) { h.l("B0", pts([[x, y - 2], [x + .4, y + l]]), w + 1, 0, w * .7); h.l("B1", pts([[x, y - 2], [x + .4, y + l - 1]]), w * .7, 0, w * .5); h.l("B2", pts([[x - .4, y], [x - .2, y + l * .5]]), 1, 0) }
  return inked(s)
}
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
// The puddle it's drawn out of, 0,0 is the floor between his feet: thick and dark, and everywhere it stands up in swells, as iron does under a magnet, the higher the nearer to the gun
export function puddle() {
  const s = new Sheet(200, 60, 140, 30), h = hand(s, ROOM)
  h.p("K", [[-118, 16], [-100, 10], [-66, 8], [-34, 9], [-10, 14], [-14, 20], [-50, 24], [-98, 23]]); h.p("B0", [[-116, 16], [-99, 11], [-66, 9.4], [-35, 10.4], [-13, 14.4], [-17, 19], [-50, 22.6], [-97, 21.6]]); for (const [x, y, l] of [[-96, 17, 16], [-60, 19, 22], [-30, 15, 12], [-78, 10, 9]]) h.l("B1", [[x, y], [x + l, y + .4]], 1.2, 0)
  const swell = (x, y, w, H) => { const b = .2 * H * Math.sign(-74 - x) * Math.min(1, Math.abs(-74 - x) / 30), side = (k, e) => [[x - k * w, y], [x - k * w * .5 + b * .1, y - H * .16], [x - k * w * .22 + b * .4, y - H * .5], [x + b, y - H * e], [x + k * w * .22 + b * .4, y - H * .5], [x + k * w * .5 + b * .1, y - H * .16], [x + k * w, y]]; h.p("K", side(1.25, 1.12), 3); h.p("B0", side(1, 1), 3); h.p("B1", [[x - w * .7, y], [x - w * .3, y - H * .2], [x - w * .12 + b * .4, y - H * .5], [x + b, y - H * .9], [x + b * .4, y - H * .4], [x - w * .1, y - H * .1]], 0); if (H > 6) h.l("B2", [[x - w * .34, y - H * .16], [x - w * .16 + b * .3, y - H * .44]], 1, 0) }
  for (const [j, y] of [12, 16, 19].entries()) for (let i = 0; i < 9; i++) { const x = -110 + 11 * i + 5.5 * (j % 2) + 3 * grain(i, j), e = 1 - ((x + 68) / 48) ** 2; if (e > .1) swell(x, y, 4.6 + 2 * grain(i, j + 4), (4 + 9 * e) * (.6 + .7 * grain(i, j + 9))) }
  return s.straight()
}
// ---- how it's called back. 0,0 is the floor between his feet, seat: where the empty place in the gun is, aim: where that points.
// All of it hangs on one bend from below the gun, in the order in which it belongs together, closer and quieter the nearer it is to the gun: first the spine, joint after joint, then the breast, the shoulder, and last the head, dragged backwards by its own neck, its jaw torn open by its own weight. One hand still holds on to his robe. What's soft hangs down behind each piece. The blood stands up out of the puddle, thick below, as thin as a hair where it reaches the bone. Its breastbone is missing: one looks through between the ends of its ribs
const dimmed = (col, n) => Object.fromEntries(Object.entries(col).map(([k, [m, l]]) => [k, [m, l - n]]))
//   one bone of a spine: a block with a thorn at its back. x runs along the spine, y to the thorn
export const JOINT = [[-4.6, -3.4], [4.6, -3.4], [4.6, 2.6], [2, 3.4], [.8, 10], [-1.4, 3.6], [-4.6, 2.6]]
const joint = (s, col, at, k, deg) => { const h = hand(s, col, at, k, deg); h.p("K", [[-6, -4.8], [6, -4.8], [6, 3.6], [3, 4.6], [1.2, 12.4], [-2.4, 4.8], [-6, 3.6]], 0); h.p("C", JOINT, 0); h.p("W", [[-4, -3], [4, -3], [4, -1.2], [-4, -.8]], 0); h.p("K", [[-1, .2], [1.4, .2], [.4, 2.2]], 0) }
export function rises({seat = [-73, -74], aim = 8} = {}) {
  const s = new Sheet(260, 250, 140, 200), u = [-Math.sin(aim * R), Math.cos(aim * R)], h = hand(s, ROOM), [gx, gy] = seat, first = [gx + 10.5 * u[0], gy + 10.5 * u[1]], O = (x, y) => [gx + x, gy + y]
  const way = smooth([first, O(-11, 15), O(-22, 23), O(-27, 31)], 12, false), L = [0]; for (let i = 1; i < way.length; i++) L.push(L[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]))
  const on = l => { let i = 1; while (i < way.length - 1 && L[i] < l) i++; const k = (l - L[i - 1]) / (L[i] - L[i - 1]), [a, b] = [way[i - 1], way[i]]; return {at: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], deg: Math.atan2(b[1] - a[1], b[0] - a[0]) / R} }
  const near = dimmed(ROOM, .3), far = dimmed(ROOM, 2), SOFT = {...ROOM, S0: [M.throat, -1.6], S1: [M.eye, -2.4]}
  // blood that's drawn up: a wide swell in the puddle, then thinner and thinner, and where it takes hold of the bone it's a hair
  const drawn = ([X, Y], [x, y], w, sway = 0) => { const N = 18, q = Array.from({length: N + 1}, (_, i) => { const v = i / N; return [X + (x - X) * v ** 1.5 + sway * Math.sin(v * Math.PI), Y + (y - Y) * v] }), W = q.map((_, i) => { const v = i / N; return .8 + w * (Math.exp(-v * 9) * 1.5 + .34 * (1 - v) ** 1.4) }), edge = d => [...q.map(([a, b], i) => [a - W[i] / 2 - d, b]), ...q.map(([a, b], i) => [a + W[i] / 2 + d, b]).reverse()]; h.p("K", edge(.8), 0); h.p("B0", edge(0), 0); h.p("B1", [...q.map(([a, b], i) => [a - W[i] / 2, b]), ...q.map(([a, b], i) => [a + W[i] * .1, b]).reverse()], 0); for (let i = 1; i < 9; i += 1 + (i & 1)) if (W[i] > 1.8) h.l("B2", [[q[i][0] - W[i] * .24, q[i][1]], [q[i + 1][0] - W[i + 1] * .24, q[i + 1][1]]], 1, 0) }
  // what's soft and trails: torn skin and sinews, they point down, away from the gun
  const rag = ([x, y], l, w, bend = 0) => { const P = [[x - w, y - 1], [x + w, y - 1], [x + w * .5 + bend * .5, y + l * .5], [x + w * .9 + bend, y + l * .8], [x + bend * 1.2, y + l], [x - w * .3 + bend, y + l * .7], [x - w * .7 + bend * .4, y + l * .86], [x - w * .6, y + l * .4]]; h.p("K", P.map(([a, b]) => [a + Math.sign(a - x - bend * .5) * .9, b + (b > y ? .9 : -.6)]), 0); h.p("S0", P, 0); h.l("S1", [[x - w * .5, y], [x - w * .3 + bend * .6, y + l * .66]], 1, 0) }
  const B = O(-29, 44), top = 12, C = (x, y) => [B[0] + x + .1 * y, B[1] + y]          // the middle of its breast. It hangs upright, x across, y down to the shoulders
  for (const [X, Y, p, w, k] of [[-106, 16, C(-9, 13), 13, -3], [-76, 17, C(10, 12), 13, 2], [-91, 21, C(1, 16), 16, 1], [-54, 17, C(40, 12), 12, 2], [-64, 20, C(29, 15), 10, -2]]) drawn([X, Y], p, w, k)
  // the arm that trails, beyond
  { const a = C(-12, 14), b = C(-18, 26), c = C(-10, 38); hand(s, far).l("K", [a, b, c], 4.4, 0, 3); hand(s, far).l("C", [a, b, c], 2.4, 0, 1.6); for (const [x, y] of [[-5, 7], [0, 9], [5, 8]]) hand(s, far).l("C", [c, [c[0] + x, c[1] + y]], 1.4, 0, .8) }
  // the spine: joint after joint, the first one just before its place
  for (const [i, l] of [0, 10, 19.6, 28.6].entries()) { const o = on(l), a = Math.atan2(-d_(aim)[1], -d_(aim)[0]) / R, k = Math.min(1, l / 26); if (i) rag([o.at[0] + 1, o.at[1] + 3], 5 + 2 * i, 1.6, .6 * i); joint(s, dimmed(ROOM, .25 * i), o.at, i ? .92 : 1, a + ((o.deg - a + 540) % 360 - 180) * k) }
  h.l("S2", [on(1).at, on(10).at], 1.2, 0); h.l("S3", [on(10).at, on(19).at], .9, 0); { const [x, y] = on(0).at; for (const e of [-3.2, 3.2]) h.l("S3", [[x + e, y - 2], [gx + e, gy + 4]], 1, 0) }
  // the breast from in front. Every rib a bow, open in front, all bent the same way, the longest by the shoulders. Their ends stand on both sides of a slot and are wet, and in the slot there's nothing: one looks through to the room
  for (const e of [-1, 1]) rag(C(12.6 * e, 10), 13, 3, 2 * e); for (let i = 0; i < 5; i++) for (const e of [-1, 1]) {
    const y = -top + 5.6 * i, w = [8.6, 11, 13, 14.4, 14.8][i], g = hand(s, dimmed(ROOM, e < 0 ? .1 : .9)), P = [[3.4 * e, y + 3], [w * .6 * e, y + 3.8], [w * .94 * e, y + 1.2], [w * e, y - 3.4], [w * .8 * e, y - 6.6]].map(([a, b]) => C(a, b)); g.l("K", P, 4.6, 7, 3.4); g.l("C", P, 2.8, 7, 1.4); g.l("W", P.slice(0, 4).map(([a, b]) => [a, b - .7]), 1, 7, .7); const [a, b] = P[0]; g.p("K", [[a - e * 2.2, b - 2], [a + e, b - 2], [a + e, b + 2], [a - e * 2.2, b + 2]], 0); g.p("B2", [[a - e * 1.4, b - 1.2], [a + e, b - 1.4], [a + e, b + 1.4], [a - e * .6, b + 1.2]], 0) }
  // the shoulders, the neck, and the head after them
  const N = C(23, 12), H = C(32, 4); { const g = hand(s, near, C(8, 16), .5, 24); g.p("K", [[-30, -7], [-6, -9], [22, -8], [30, 2], [12, 10], [-10, 8], [-32, 4]], 0); g.p("C", [[-27, -4], [-6, -6], [20, -5], [26, 1], [10, 6], [-10, 4.6], [-28, 1.4]], 0); g.p("W", [[-24, -3], [-6, -5], [16, -4], [4, -1.6], [-12, -1.4]], 0) }
  // the arm that holds on, as far stretched as it goes, up over its own head to the seam of his robe
  const S = C(14, 12), E = C(30, -17), F = O(29, 26); h.p("S0", [S, [S[0] + 7, S[1] - 2], [E[0] + 1, E[1] + 5], [E[0], E[1] + 9], [S[0] + 8, S[1] + 7]], 0); for (const [a, b, w] of [[S, E, 3], [E, F, 2.6]]) { h.l("K", [a, b], w + 2.4, 0); h.l("C", [a, b], w, 0, w * .8); h.l("W", [[a[0], a[1] - .7], [b[0], b[1] - .7]], 1, 0) } h.p("C", [[E[0] - 2.6, E[1]], [E[0], E[1] - 2.6], [E[0] + 2.6, E[1]], [E[0], E[1] + 2.6]], 0)
  h.p("K", [[F[0] - 3, F[1] - 3], [F[0] + 4, F[1] - 4], [F[0] + 6, F[1] + 2], [F[0] + 1, F[1] + 4.6], [F[0] - 3, F[1] + 2]], 0); for (const [a, b, c, e] of [[4, -3, 9, 1], [5, 0, 9, 5], [3, 3, 6, 8]]) { h.l("K", [F, [F[0] + a, F[1] + b], [F[0] + c, F[1] + e]], 3.6, 0, 2); h.l("C", [F, [F[0] + a, F[1] + b], [F[0] + c, F[1] + e]], 2, 0, 1); h.p("W", [[F[0] + a - 1, F[1] + b - 1], [F[0] + a + 1, F[1] + b - 1], [F[0] + a + 1, F[1] + b + .4], [F[0] + a - 1, F[1] + b + .4]], 0) }
  spine(s, near, [C(12, 16), N, H], .42, 4, 1, 1); rag([N[0], N[1] + 2], 10, 2.4, 2)
  s.group(() => head(s, ROOM, {neck: H, k: .27, deg: 22, flip: true, eye: "dead", jaw: 22, hurt: 1}), M.batRim, -1)
  return s.straight()
}
const d_ = aim => [-Math.cos(aim * R), -Math.sin(aim * R)]
