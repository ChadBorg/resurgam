// The head of the bat that carries the blood while a game is streamed: the animal of the revolver scene, and of its drawing only what this one needs. Made out of the roughs, not by hand.
import {MAT as M, Sheet, smooth, grain} from "../app/ui/paint.js"
export const TONES = {
  [M.fur]: "09070b 110e15 1b171f 292330 3d3443 6d4b4e b06a50 f0b080", [M.mane]: "0e0b12 1b171f 2b2531 3a3242 554657 85605f c98563 f8c894",
  [M.coat]: "12050b 220912 420e1f 641830 862036 b0343a de6238 ffa65c", [M.lining]: "0c0408 1c060f 330b19 4a1022 6b1a30 8f2438 b84a3c e58a4c",
  [M.gold]: "2a1810 4a3118 7c5824 a67c35 d9ae4f f0cb6c ffe59a fff8d8", [M.lace]: "332b3a 5a4e64 8a7e9a c4b8cc ece4ea fff2e2 ffe9c8 ffffff",
  [M.claw]: "1d1722 352c3d 5a4e66 8d7f9c a999b2 cdb0a8 efc79c ffe6bd", [M.bone]: "6b5f58 9a8b7d c9b99c e2d5bc f1e8d5 fff4e0 ffffff ffffff",
  [M.nose]: "040306 07050a 0b080d 141018 2b2531 5a4350 a87a6a f0c8a0", [M.ear]: "2a0810 4f0d1c 8e1f33 c4213b dc3548 f2584f ff8a62 ffc08a",
  [M.throat]: "26060d 3d0b16 5a1020 8c1a2f b81a33 d8403c f27a4c ffb070", [M.wood]: "090608 120d10 1f151a 312026 4b2f2e 74463a a86848 dc9a68",
  [M.iron]: "120f16 231d29 3a3242 5a4e66 857892 b9a5ac e8c9a4 fff0d0", [M.sheet]: "3a2c2a 6e5647 a88a6c d8c09a efe6d4 f8edd2 ffedc0 fff8e0",
  [M.rock]: "070509 0c090f 130f17 1c1620 2b2028 4a302e 7d4a34 b87044", [M.moss]: "050407 08060b 0d0a11 141019 1f1822 33252a 5c3830 96603d",
  [M.rim]: "1a151f 2a2331 453b50 6d6079 8d7f9c b08e90 dba582 ffd09a", [M.snout]: "0c090f 18131c 28212f 373041 51465c 86666b c88a68 f6c08a",
  [M.bat]: "0c090e 141018 1b171f 211b27 2f2736 5a4450 a06a58 e0a070", [M.batSkin]: "15101a 211b27 2e2736 3b3345 4d4256 7d5b62 b67a60 eeb07c",
  [M.batArm]: "231c2a 362d40 4c4257 5c5069 76678a 97757a cf966f f8c48a", [M.batRim]: "332a3c 4d4259 6d6079 7d6f8b 9685a5 b99a9d e0ae88 ffd8a4",
  [M.batEar]: "5a0f1e 8e1f33 c4213b d12c45 e4404f f56555 ff9468 ffc490", [M.char]: "050304 0a0607 120a0a 1e100e 3a1a12 74301a c05a26 ff9a48",
  [M.dark]: "030204 050307 08060a 0c0910 141019 211820 38242a 5a3c30", [M.ink]: "120a10 1d0f16 2c141d 4a1c26 6e2730 8f3138 b8443c e27a4c",
  [M.water]: "0c1418 14262b 24444a 3f7174 6fb0ae 8fe3e0 c6f6f2 ffffff", [M.white]: "241f2a 3c3545 6d6079 a99cb4 d8cede f6f2f8 ffffff ffffff",
  [M.page]: "080405 0e0707 170c0b 22120f 341c16 50301f 7d5134 b98455", [M.tome]: "070406 10070b 1d0b12 2e1119 471a21 6b2d28 98492f cf7c48",
  [M.cwax]: "1c040a 3a0813 5e0d1d 8a1428 b51d30 d6382f f26a3c ffa75e", [M.fossil]: "0b090b 191416 2b2325 433739 5f4f4b 8a6c50 bd9264 e8c28c",
  [M.mist]: "0a070c 110d15 1a141f 251d2b 33293b 47394e 60506a 83728a", [M.breath]: "1a1620 2a2431 3d3546 574d62 7a6e86 a297ab c9c0cf ece6ef",
  [M.groove]: "040305 070508 0a080c 0f0c13 171219 2a1b1e 45291f 6b4028", [M.gloss]: "1a0a08 38140f 6a2a18 a8522a e08a42 ffbf6a ffe2a0 fff6dc",
  [M.lash]: "4a1420 6e2030 94384a c4586a c4586a c4586a d66a70 ee8a80",
  [M.tongue]: "2a0a14 4a1322 5e1a2c 7a2439 7a2439 7a2439 8f3045 a23a4c",
  [M.stick]: "0e0b0b 1e1817 332a27 4c4039 685a4d 85745f a98f70 d6b68c",
  [M.relic]: "0c080a 1c1212 38251d 5e4230 8c6845 b89260 dabd88 f2deae",
  [M.stale]: "0c0508 1d0d11 351a1e 50292d 6e3b3d 8a514e b36d5b dd9c7b"}          // bone that has lain by candles for a hundred years (48 is steel, see the glove)
const R = Math.PI / 180
// The moment of the shot. If all of it is red, nothing is: so its fur is grey, its bones and its small hand are pale, and red is only what is fire, blood and heart. These dots carry their colour themselves (MAT.picture), the light only makes them brighter or darker. While it's being drawn each has a number, inked() turns them into colours
const INK = {K: "060408", F0: "151019", F1: "282129", F2: "443944", F3: "766876", RIM: "b8a9b6", S0: "33222c", S1: "5e4650", S2: "88707a", S3: "bda5aa", TH: "1c0508", T1: "a81e2a", T2: "e2525a", W: "f8f2f4", G: "6e1420", E: "f4ecee", V: "c4213b", I: "040205", B0: "4e0912", B1: "9c1220", B2: "e02c38", C: "d8ccd0", CB: "85758a", WG: "241019", WH: "3c1a26", H0: "1a0508", H1: "4a0d14", H2: "7e1820", H3: "b8242c", H4: "e2443f", H5: "ff8f78", H6: "ffe6da", FA: "a8733c", FB: "e8bc78", SK: "a8949c", SL: "e8dcde", Y1: "47180f", Y2: "a33a18", Y3: "ea7a2c", Y4: "ffc564", Y5: "fff8e6"}
const INKS = Object.keys(INK)
const SHOT = {...Object.fromEntries(INKS.map((k, i) => [k, [200 + i, 0]])), EM: [M.ember, 1], EL: [M.ember, 5]}
const rgb = own => INKS.map(k => [0, 2, 4].map(i => parseInt((own[k] || INK[k]).slice(i, i + 2), 16)))
const INKED = rgb({})
const inked = (s, other) => { const d = s.data, RGB = other || INKED; for (let i = 0; i < d.length; i += 4) if (d[i] >= 200 && d[i] < 200 + INKS.length && d[i + 3]) { const c = RGB[d[i] - 200]; d[i] = M.picture; d[i + 1] = c[0]; d[i + 2] = c[1]; d[i + 3] = Math.max(1, c[2]) } return s.straight() }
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
// ---- its head from three quarters, looking to the left in its own frame. neck: where that is in the picture; it turns on it. jaw: by how many degrees the lower one hangs further than when it screams
//   eye: "wild" at whom it screams, "down" at what's at its breast, "torn" the blow, "dead". ears: 1 they lie back, long, less: flat against its skull. hurt: how far the blood has got
function head(s, col, {neck, k, deg = 0, flip = false, eye = "wild", ears = 1, jaw = 0, hurt = 0, whole = false, at = [46, 53]}) {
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
  if (eye === "burst") {          // it has burst: the lid torn open towards the ear, dark and raw above, and in the lower corner what's left of the white, crooked, its pupil turned up. What runs out runs back over the fur, never into the mouth: then it had no eye at all, only a mouth up to its forehead
    const [px, py] = h.at([60, 50]), o = hand(s, col, [0, 0], k, -10, flip).at([60, 50]), on = (v, f) => Math.round(v - f) + f, face = h
    { const h = hand(s, col, [on(px, .8505) - o[0], on(py, .4354) - o[1]], k, -10, flip)          // however its head is turned, this eye lies flat and rolls up: slanting it looked like a tooth
    h.p("K", [[34, 47], [40, 38], [51, 32], [64, 32], [75, 36], [82, 42], [74, 50], [63, 56], [48, 56.6], [39, 53]], 0); h.p("B0", [[39, 47], [44, 40], [52, 36], [63, 35.4], [74, 39], [77, 42], [66, 46], [54, 43], [46, 46], [42, 51]], 0); h.l("B1", [[38.4, 50], [42, 42], [52, 35.4], [61, 35]], 3, 0, 3); h.l("H1", [[55, 41], [66, 41], [72, 41]], 3, 0, 2)
    face.l("B1", [[71, 45], [78, 50], [82, 59], [81, 71]], 3.2, 4, 2.4); face.l("B0", [[76, 42], [87, 47], [92, 56]], 3, 4, 2); face.p("E", [[77, 48], [80.4, 48], [81.6, 54], [78.4, 54]], 0); face.p("B1", [[79, 76], [83, 76], [83, 80], [79, 80]], 0)
    h.p("H1", [[44, 48], [52, 40], [66, 39], [76, 44], [70, 50], [56, 50]], 0); h.p("K", [[45, 54], [47, 47], [53, 41], [58, 41], [70, 42], [72, 51], [65, 58.6], [51, 59.6]], 0); h.p("E", [[49.4, 55], [50, 48], [55, 44], [61, 42.6], [64, 46], [68.6, 47], [66, 53], [60, 56], [54, 57]], 0); h.l("S3", [[52, 55.4], [59, 54.6], [66, 50.6]], 2.6, 0); h.p("I", [[57, 39], [62, 39], [62, 48.4], [57, 48.4]], 0); h.l("B1", [[66, 42], [66.4, 45]], 2.4, 0)
    h.p("F0", [[30, 40], [36, 28], [48, 24], [64, 29], [76, 41], [66, 36], [54, 32], [44, 33], [36, 39]], 0); h.l("F3", [[34, 34], [44, 27.4], [56, 27.6], [70, 34]], 2.6, 5, 1); h.l("S3", [[34, 41], [37, 35], [42, 32]], 2, 4, 1)
    }
  } else if (eye === "sees") {          // it understands: torn open, the white all round, a small bead that looks at one thing only, the lids swollen, the brow drawn up in the middle. Nothing in it shines
    const O = (a, b, x = 53, y = 49, w = -14) => Array.from({length: 12}, (_, i) => { const v = i * Math.PI / 6, u = a * Math.cos(v), q = b * Math.sin(v) * (Math.sin(v) < 0 ? 1.15 : .85), c = Math.cos(w * R), n = Math.sin(w * R); return [x + u * c - q * n, y + u * n + q * c] }); h.p("B0", O(21, 17)); h.p("B1", O(18.4, 14.6)); h.p("K", O(15.6, 12.4)); h.p("E", O(13, 10)); h.p("I", O(5.6, 5.4, ...at)); h.l("B2", [[62, 45], [58, 48], [56, 46]], 1.2, 0); h.l("B0", [[40, 63], [50, 66], [62, 63]], 3, 5, 1.4)
    h.p("F0", [[30, 40], [36, 28], [48, 24], [64, 29], [76, 41], [66, 36], [54, 32], [44, 33], [36, 39]], 0); h.l("F3", [[34, 34], [44, 27.4], [56, 27.6], [70, 34]], 2.6, 5, 1); h.l("S3", [[34, 41], [37, 35], [42, 32]], 2, 4, 1)
  } else if (eye === "dead") { h.p("S0", [[38, 51], [45, 44], [56, 42], [64, 48], [56, 55], [46, 56]]); h.p("G", [[43, 51], [48, 48], [56, 47], [60, 49], [55, 52], [48, 53]]); h.l("F1", [[39, 49], [50, 44.6], [64, 48]], 3.4) } else {
    const fear = eye === "torn" || eye === "down", O = [[38, 52], [44, 44.6], [53, 41], [62, 43], [66, 49], [60, 55], [50, 57.4], [42, 56]], big = f => O.map(([x, y]) => [52 + (x - 52) * f, 49.4 + (y - 49.4) * f]); if (fear) h.p("S1", big(1.34)); h.p("K", big(1.12)); if (fear) h.p("E", big(.94))
    const d1 = Math.max(2.4, 1.1 / k), [ex, ey] = eye === "torn" ? [-.5 * d1, -d1] : fear ? [-d1, .4 * d1] : [0, 0], [x, y] = [52 + ex, 49.4 + ey]; h.p("I", big(.94).map(([a, b]) => [a + ex, b + ey])); if (!fear) h.l("S3", [[41, 58], [50, 61], [62, 57]], 3, 5, 2)
    const d = Math.max(4.6, 1.5 / k); if (eye !== "sees" && eye !== "burst") h.p("W", [[x - 5, y - 4.8], [x - 5 + d, y - 4.8], [x - 5 + d, y - 4.8 + d], [x - 5, y - 4.8 + d]], 0)
    if (fear) { h.p("F0", [[33, 40], [42, 33], [54, 32], [70, 38], [73, 48], [64, 42], [54, 38], [44, 40], [37, 46]], 0); h.l("F3", [[37, 39], [46, 34.4], [58, 34.6], [68, 39]], 2.2, 5, 1) } else { h.p("F0", [[33, 56], [37, 46], [50, 38], [70, 33], [77, 44], [66, 42], [55, 44], [46, 50]], 0); h.l("F3", [[38, 48], [50, 40.4], [67, 35.6]], 2.2, 5, 1) }
  }
  if (hurt) for (const [q, w] of [[[[45, 58], [43, 68], [45, 80], [42, 90]], 3.4], [[[58, 56], [62, 66], [60, 72]], 2.6], [[[24, 58], [23, 64], [21, 67]], 2.4], [[[110, 44], [114, 56], [112, 70]], 3]].slice(eye === "burst" ? 2 : 0, eye === "burst" ? 4 : Math.ceil(4 * hurt))) { h.l("B1", q, w + 1, 5, 1); h.l("B2", q, w * .5, 5, 1) }
}
export {SHOT, inked, hand, head as headOf}
