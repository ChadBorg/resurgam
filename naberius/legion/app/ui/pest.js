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
  if (eye === "sees") {          // it understands: torn open, the white all round, a small bead that looks at one thing only, the lids swollen, the brow drawn up in the middle. Nothing in it shines
    const O = (a, b, x = 53, y = 49, w = -14) => Array.from({length: 12}, (_, i) => { const v = i * Math.PI / 6, u = a * Math.cos(v), q = b * Math.sin(v) * (Math.sin(v) < 0 ? 1.15 : .85), c = Math.cos(w * R), n = Math.sin(w * R); return [x + u * c - q * n, y + u * n + q * c] }); h.p("S0", O(21, 17)); h.p("S1", O(18.4, 14.6)); h.p("K", O(15.6, 12.4)); h.p("E", O(13, 10)); h.p("I", O(5.6, 5.4, 46, 53)); h.l("B2", [[62, 45], [58, 48], [56, 46]], 1.2, 0); h.l("S0", [[40, 63], [50, 66], [62, 63]], 3, 5, 1.4); h.l("S0", [[42, 68], [52, 70.6], [60, 68]], 2, 5, 1)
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
export const rolls = (h, list, [cx, cy], sizes) => { for (const [x, y, r, seed] of list) h.p("S0", lobes(x, y, r, seed), 0); for (const [i, r] of sizes.entries()) if (r) h.p(["S1", "S2", "S3"][i], lobes(cx, cy, r, 3 + 5 * i, 7), 0) }
// The light behind it all, behind him and the nearest of his heads. 0,0 is the mouth of the barrel
export function glow() {
  const s = new Sheet(300, 280, 110, 140), h = hand(s, FIRE); rolls(h, [[84, -50, 20, 1], [66, -74, 22, 2], [40, -88, 20, 3], [92, -22, 16, 4], [62, -48, 24, 5], [34, -62, 24, 6], [76, -12, 18, 7], [50, -30, 25, 8], [66, 10, 20, 9], [26, -38, 24, 10], [46, -8, 24, 11], [40, 24, 22, 12], [24, -12, 24, 13], [14, 14, 22, 14]], [26, -14], [58, 40]); return s.straight()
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
  h.p("S3", torn(-3, l, 8, 3), 0); h.p("W", torn(-2, l, 4.4, 5), 0)
}
// Its breastbone, whole: a broad handle above, a long blade below, and at both sides the notches where its ribs sat
export const sternum = (h, x, y, k, deg) => {
  const c = Math.cos(deg * R) * k, n = Math.sin(deg * R) * k, G = l => l.map(([a, b]) => [x + a * c - b * n, y + a * n + b * c])
  for (const [a, b, u, v] of [[-5, -6, -10, -5], [5, -6, 12, -8], [-3, 1, -9, 4], [3, 1, 8, 2], [-3, 7, -7, 11], [3, 7, 9, 12]]) { h.l("K", G([[a, b], [u, v]]), 5 * k, 0); h.l("S3", G([[a, b], [u, v]]), 2.8 * k, 0, 2 * k); const [p, q] = G([[u, v]])[0]; h.l("S0", [[p, q], [p + .6, q]], 1.2, 0) }
  h.p("K", G([[-7, -11], [0, -9.6], [7, -11], [8.4, -5], [5.6, -2], [6, 8], [3, 16], [-1, 19], [-4, 15], [-6, 8], [-5.6, -2], [-8.4, -5]]), 0); h.p("C", G([[-5.6, -9.4], [0, -8], [5.6, -9.4], [6.6, -5.4], [4, -2.6], [4.4, 7.6], [1.8, 14.6], [-.8, 17], [-2.6, 14.4], [-4.4, 7.6], [-4, -2.6], [-6.6, -5.4]]), 0); h.p("W", G([[-5, -8.6], [0, -7], [3, -7.8], [1, -3], [1.4, 6], [-.6, 13], [-2.6, 7], [-2.4, -2.6], [-5.4, -5.6]]), 0)
  h.l("S0", G([[-3.6, -2.4], [3.6, -2.4]]), 1, 0); h.l("S1", G([[-3.4, 3], [2.8, 3.2]]), 1, 0); h.l("S1", G([[-3, 8], [2.6, 8.4]]), 1, 0)
}
// Its heart, bare and wet. No valentine: a blunt cone of muscle whose tip leans to one side, at the top two dark flaps like wet rags, between them and the muscle a pale band of fat, from it a groove slants down, and out of the top come two thick pale pipes, torn off. The light lies on it in long wet streaks. beat: 0 to 1, how full it is
export const heart = (h, [x, y], k, beat = 0) => {
  const z = k * (1 + .14 * beat), G = l => l.map(([a, b]) => [x + a * z, y + b * z])
  for (const [P, w] of [[[[-2, -6], [-3, -11], [-8, -13]], 3.6], [[[3, -6], [3, -12], [7, -16]], 4.6]]) { h.l("K", G(P), (w + 2.2) * z, 4); h.l("S2", G(P), w * z, 4); h.l("S3", G(P.map(([a, b]) => [a - .8, b - .2])), w * .5 * z, 4); const [u, v] = P[P.length - 1]; h.p("K", G([[u - 1.6, v - 1.4], [u + 1.2, v - 1.6], [u + 1.6, v + 1], [u - 1, v + 1.4]]), 0) }
  h.p("K", G([[-9, -7], [0, -8.6], [9.4, -7], [11.4, -1], [10.8, 5], [8.4, 11], [4.6, 15.4], [1, 14.8], [-5, 10], [-9.4, 4], [-10.6, -2]]), 0)
  h.p("S0", G([[-7.8, -6], [0, -7], [8.4, -6], [10, -1], [9.4, 4.6], [7.2, 10], [4.4, 13.8], [1.6, 13.2], [-4, 9], [-8, 3.4], [-9.2, -2]]), 0); h.p("S1", G([[-7.6, -5], [0, -6], [8, -5], [9.2, 0], [8.2, 5], [6.4, 9.8], [4.2, 12.8], [1.6, 12], [-3.6, 8], [-7.4, 3], [-8.6, -2]]), 0); h.p("S2", G([[-7.2, -4], [-1, -5], [3, -2], [4, 4], [4, 11.4], [1.4, 11], [-3, 7], [-6.6, 2.4], [-7.8, -1.4]]), 0); h.p("S2", G([[6.4, -3], [7.8, 0], [7, 4], [5.8, 2]]), 0)
  for (const f of [-1, 1]) { h.p("K", G([[4 * f, -8.6], [9 * f, -10.4], [13 * f, -7], [12.4 * f, -2.6], [9.6 * f, -3.6], [7.6 * f, -1.8], [5 * f, -4]]), 0); h.p("S0", G([[5 * f, -7.6], [9 * f, -9], [11.6 * f, -6.6], [11.2 * f, -4], [9 * f, -5], [7.4 * f, -3.4]]), 0); h.l("S1", G([[6.4 * f, -7.6], [9 * f, -8]]), 1.1, 0) }
  h.l("C", G([[-7.4, -3.4], [-4.4, -5.6], [-1.4, -3.6], [1.6, -5.6], [4.6, -3.4], [7.4, -4.6]]), 1.7 * z, 0); h.l("C", G([[4, -3], [5, 1], [4.6, 5.6]]), 1.5 * z, 0, .8); h.l("K", G([[5.8, -1.6], [6, 2.4], [5.2, 7], [4.8, 10]]), 1, 0); h.l("S0", G([[5.6, 1], [8, 3.4]]), 1, 0); h.l("S0", G([[2.6, 5], [-1, 6]]), 1, 0)
  h.l("W", G([[-5.4, -2.4], [-4.8, .4]]), 2.2, 0, 1.6); h.l("W", G([[-4, 3], [-2.6, 5]]), 1.4, 0, .8); h.l("S3", G([[-3, -2], [-2, 2.6]]), 1, 0)
}
// ---- the shot. 0,0 is the mouth of the barrel, aim: where it points, nearly level. ONE body, in the very moment in which it understands: hit in the breast it's bent round the hole like a bow. Its breastbone has gone out at the back, whole, the ribs stand open like two doors kicked in from inside, and between them, bare, in the brightest light of the picture, hangs its heart. Its head hangs over it and looks at it, and with one small hand it tries to hold it in. Everything else is dark and quiet
export function struck({aim = 12} = {}) {
  const s = new Sheet(300, 280, 110, 140), h = hand(s, FIRE), X = -24, Y = 3, P = (x, y) => [X + x, Y + y], pts = l => l.map(([x, y]) => P(x, y))
  rolls(h, [[-30, -74, 22, 21], [-4, -86, 20, 22], [-44, -48, 22, 23], [-44, 40, 20, 27], [-14, -52, 24, 26], [-40, -10, 24, 28], [-36, 24, 22, 29], [-20, 4, 26, 32], [-22, -22, 24, 33]], [X + 2, Y - 2], [36, 34, 31])
  // both wings are thrown back and up: skin against the light, in rags, before it the black bones, and each finger with its joints
  const sail = (A, B, tips, rags) => { h.p("K", [A, B, ...rags], 0); h.p("S0", [A, B, ...rags].map(([x, y]) => [x * .94 + .06 * B[0], y * .94 + .06 * B[1]]), 0); for (const [m, q] of tips) { h.l("K", [B, m, q], 3.4, 0, 1.4); h.l("RIM", [B, m, q].map(([x, y]) => [x + .8, y]), .9, 0) } h.l("K", [A, B], 7, 0, 5); h.l("F1", [A, B], 4.4, 0, 3); h.l("RIM", [A, B].map(([x, y]) => [x + 1.4, y - .6]), 1.2, 0) }
  sail(P(-14, -26), P(-22, -56), [[P(-36, -66), P(-44, -78)], [P(-36, -48), P(-50, -50)]], pts([[-14, -90], [-22, -76], [-30, -80], [-44, -78], [-40, -64], [-50, -54], [-40, -48], [-36, -38], [-28, -42], [-22, -30]]))
  sail(P(14, -34), P(18, -68), [[P(6, -80), P(-4, -94)], [P(32, -78), P(48, -84)], [P(36, -62), P(54, -58)]], pts([[-4, -94], [6, -84], [12, -88], [24, -80], [32, -88], [48, -84], [42, -72], [54, -58], [40, -60], [36, -50], [28, -54], [24, -42]]))
  // its hips and legs, thrown forward below the barrel. They still kick
  const flesh = ([a, b, c], w0, w1) => { const m = (p, q, k, d) => [p[0] + (q[0] - p[0]) * k + d * (q[1] - p[1]) * .12, p[1] + (q[1] - p[1]) * k - d * (q[0] - p[0]) * .12], U = [a, m(a, b, .45, 1), b], L = [b, m(b, c, .4, 1), c]; for (const [col, d] of [["K", 2.6], ["F1", 0]]) { h.l(col, U, w0 + d, 5, w0 * .7 + d); h.l(col, L, w0 * .86 + d, 5, w1 + d) } h.l("F2", [U[1], m(a, b, .8, .6)], w0 * .3, 0, 1); h.l("RIM", [m(a, b, .2, 2.4), m(a, b, .5, 3)], 1.2, 0, .8); h.l("RIM", [m(b, c, .25, 2.6), m(b, c, .6, 2.4)], 1.2, 0, .8); h.p("RIM", [[b[0] - 2.4, b[1] - .6], [b[0], b[1] - w0 * .45], [b[0] + 2.4, b[1] - .8], [b[0], b[1] + .6]], 0) }
  const kicks = (Q, toes) => { flesh(Q, 7, 3.4); const f = Q[Q.length - 1]; for (const q of toes) { const m = [(f[0] + q[0]) / 2 + (q[1] - f[1]) * .24, (f[1] + q[1]) / 2 - (q[0] - f[0]) * .24]; h.l("K", [f, m, q], 5, 4, 2.6); h.l("F2", [f, m], 2.4, 0, 1.8); h.l("RIM", [m, q], 1.6, 0, .8) } }
  kicks(pts([[8, 42], [22, 58], [38, 54]]), pts([[48, 49], [50, 56], [44, 63]]))
  // the body, bent like a bow, black in its fur against the light
  h.p("K", pts([[34, -38], [20, -46], [4, -44], [-8, -38], [-8, -33], [-20, -28], [-18, -21], [-28, -14], [-24, -7], [-31, 2], [-25, 6], [-29, 15], [-21, 18], [-23, 27], [-14, 29], [-13, 38], [-4, 38], [2, 49], [14, 52], [26, 46], [30, 37], [22, 33], [25, 24], [24, 0], [26, -18], [36, -28]]), 0)
  h.p("F1", pts([[30, -36], [19, -42], [5, -40], [-4, -35], [-5, -30], [-15, -25], [-14, -19], [-23, -12], [-20, -6], [-26, 2], [-21, 5], [-24, 13], [-17, 16], [-18, 24], [-10, 26], [-9, 34], [-1, 35], [5, 45], [14, 48], [23, 43], [26, 38], [17, 33], [21, 22], [20, -16], [30, -30]]), 0)
  for (const l of [[[4, -36], [10, -32], [8, -29]], [[16, -36], [22, -33], [20, -30]], [[8, 36], [14, 38], [12, 41]], [[-18, 10], [-14, 13], [-15, 16]]]) h.l("F2", pts(l), 1.6, 0, .8)
  kicks(pts([[16, 44], [36, 38], [42, 54]]), pts([[52, 51], [52, 58], [45, 64]]))
  // the hole: torn red, burning, white. Taller than wide, from its throat to its belly
  const torn = (a, b, seed) => Array.from({length: 26}, (_, i) => { const v = i / 13 * Math.PI, q = i % 2 ? 1 + .2 * grain(i, seed) : .84 + .1 * grain(i, seed + 3); return P(1 + a * q * Math.cos(v), b * q * Math.sin(v)) }); h.p("K", torn(24, 32, 1), 0); h.p("S0", torn(22.6, 30.4, 2), 0); h.p("S1", torn(21.4, 29, 3), 0); h.p("S3", torn(20, 27.4, 4), 0); h.p("W", torn(18.8, 26, 5), 0)
  // the ribs stand open to both sides, bent outwards: no two alike, two of them snapped
  const rib = (l, w, snapped) => { const Q = pts(l), n = Q.length - 1; h.l("K", Q, w + 3.4, 6, w + 1.4); h.l("C", Q, w, 6, w * .5); h.l("W", Q.map(([x, y]) => [x - .3, y - .9]), 1.4, 6, .8); const [x, y] = Q[0]; h.p("K", [[x - 2.6, y - 2.6], [x + 2.6, y - 2.4], [x + 2.4, y + 2.6], [x - 2.4, y + 2.4]], 0); h.p("B2", [[x - 1.6, y - 1.6], [x + 1.6, y - 1.4], [x + 1.2, y + 1.6], [x - 1.4, y + 1.4]], 0); if (snapped) { const [u, v] = Q[n], d = Math.sign(u - x); h.p("K", [[u - 3 * d, v - 4], [u + 3 * d, v - 6], [u + 7 * d, v - 1], [u + 2 * d, v + 1], [u + 5 * d, v + 5], [u - 3 * d, v + 4]], 0); h.p("W", [[u - 2 * d, v - 2], [u + 2 * d, v - 4], [u + 5 * d, v - 1], [u, v], [u + 3 * d, v + 3], [u - 2 * d, v + 2]], 0) } }
  rib([[-13, -19], [-21, -29], [-32, -27], [-37, -15]], 4.2); rib([[-16, -6], [-26, -13], [-36, -7]], 4.6, true); rib([[-12, 20], [-20, 26], [-24, 36]], 3.6)
  rib([[14, -20], [21, -30], [31, -30], [36, -22]], 4); rib([[16, 14], [25, 12], [32, 18], [32, 28]], 4.2)
  rib([[-9, -23], [-15, -31], [-13, -41], [-5, -44]], 4); rib([[2, -25], [1, -34], [7, -41], [15, -40]], 4.2, true); rib([[-7, 24], [-12, 32], [-9, 41], [-1, 45]], 4); rib([[6, 25], [6, 34], [13, 40], [21, 38]], 4)
  heart(h, P(2.6, .6), .93, 1)
  // the small hand: from its shoulder round the outside, and its fingers come up from below round the heart
  { const A = P(-14, -28), B = P(-34, 14), C = P(-13, 27); flesh([A, B, C], 7.4, 4.6)
    h.p("K", [[C[0] - 6, C[1] - 5], [C[0] + 4, C[1] - 6], [C[0] + 7, C[1] + 2], [C[0] + 1, C[1] + 7], [C[0] - 6, C[1] + 4]], 0); for (const l of [[[-18, 12], [-14.6, 1], [-4.6, 0]], [[-12, 19], [-8.6, 10], [.6, 9.4]], [[0, 27.6], [13, 24], [14, 12.6]]]) { const [a, b, c] = pts(l); h.l("K", [C, a, b], 6, 0, 5); h.l("K", [b, c], 5, 0, 1.4); h.l("F1", [C, a, b], 3.6, 0, 3); h.l("F3", [a, b, [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]].map(([x, y]) => [x + .5, y - .5]), 1.4, 0); h.l("RIM", [[b[0] - .8, b[1] - 1], [b[0] + 1.2, b[1] - 1]], 1.4, 0) } h.p("F1", [[C[0] - 4, C[1] - 3], [C[0] + 3, C[1] - 4], [C[0] + 5, C[1] + 1], [C[0] + 1, C[1] + 5], [C[0] - 4, C[1] + 3]], 0) }
  { const Q = [P(-5, -24), P(-9, -34), P(-10, -45)]; h.l("K", Q, 5, 5, 3.4); h.l("B1", Q, 3, 5, 1.6); h.l("S3", Q.map(([x, y]) => [x - .6, y - .4]), .9, 5) }
  sternum(h, ...P(-14, -62), 1.1, -14)
  // the neck comes up out of the shoulders and over, and the head hangs over what has happened to it
  const N = P(48, -52); h.l("K", [P(20, -36), P(36, -50), N], 20, 6, 18); h.l("F1", [P(20, -36), P(36, -50), N], 16.6, 6, 15)
  head(s, FIRE, {neck: N, k: .4, deg: -24, eye: "sees", jaw: 10, hurt: .5})
  // the blood goes where blood goes: out of the lower edge of the hole, over the small hand, down its wrist and its belly, and from there it hangs, one long rope, one short, a few drops
  for (const [Q, w] of [[[[-12, 24], [-15, 34], [-13, 46], [-15, 60], [-14, 76]], 4.6], [[[-4, 27], [-3, 40], [1, 52], [0, 64]], 3.4], [[[-24, 14], [-26, 26], [-25, 38]], 2.6], [[[8, 28], [9, 40], [12, 48]], 2.8]]) { const L = pts(Q); h.l("K", L, w + 2.4, 5, w * .5 + 1.8); h.l("B1", L, w, 5, w * .5); h.l("B2", L.slice(0, 4).map(([x, y]) => [x - w * .2, y]), w * .36, 5, .7); const [x, y] = L[L.length - 1], z = w * .62; h.p("K", [[x, y - 3 * z], [x + 1.8 * z, y + z], [x, y + 2.6 * z], [x - 1.8 * z, y + z]], 4); h.p("B1", [[x, y - 2 * z], [x + z, y + .8 * z], [x, y + 1.7 * z], [x - z, y + .8 * z]], 4) }
  for (const [x, y, z] of [[-15, 86, 1.8], [-1, 74, 1.4], [-24, 50, 1.1], [13, 60, 1.2]]) { const [a, b] = P(x, y); h.p("K", [[a, b - 3.4 * z], [a + 1.9 * z, b + z], [a, b + 2.4 * z], [a - 1.9 * z, b + z]], 4); h.p("B1", [[a, b - 2 * z], [a + z, b + .8 * z], [a, b + 1.6 * z], [a - z, b + .8 * z]], 4) }
  return s.straight()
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
