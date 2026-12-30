// His writing: 26 signs, one for each of our letters. Drawn by ourselves in the manner of the alphabets in the old books of Solomon; none of them is a letter of any of those, nor a Hebrew one.
// Told in strokes. Across: 0 left, 2 right. Down: 0 the upper line, 10 the lower one; above 0 it rises, below 10 it hangs.
//   p a line through points   t the same, always thin   q a bow (from, pull, to)   a an arc (middle, how wide, how high, from, to in degrees)
//   o a ring (the hand without rings makes a thorn)   e a thorn, the head of an upright   h a hair, up from the end of a bar   O a large ring   d a dab   v a foot at the end of an upright
export const SIGNS = {
  a: "p 1.55 .2 1.55 9.8;v 1.55;t 1.55 6.2 .4 2.6;d .3 2.3",                                            // a stem with one branch
  b: "p .1 3.4 .4 10;p .4 10 2 10;p 1.8 .6 1.8 10;e 1.8 0",                                             // two uprights on one foot, one higher
  c: "a .1 4.8 1.8 4.9 -92 62;e .1 -.1;o .75 9.1",                                                      // the ram's horn
  d: "p .9 .3 2.1 -.1;p 1.75 0 1.95 11.8;t 1 .2 .2 7.2;o .1 8.4;h .9 .3",                               // the long leg and the short one
  e: "p .1 .6 .1 10;p .1 10 1.9 10;p 1.9 10 1.9 5.4;e .1 0;o 1.9 4.6",                                  // the harp
  f: "p -.1 0 2 0;p .6 0 .3 13;t 1.85 0 1.85 6.8",                                                      // the gallows, a long cord
  g: "p 0 0 2 0;p .5 0 1.5 9.8;t 1.9 0 1.9 5.4;v 1.5;h 0 0",                                            // the leaning post, its cord on the right
  h: "p 1.6 .6 1.6 9.8;p 1.6 2.6 0 4.2;t 1.6 6 .5 7.4;v 1.6;e 1.6 0",                                   // a stem with two boughs that droop
  i: "p 1 .2 1 9.8;v 1;t -.3 6.6 2.3 5",                                                                // the nail, struck through
  j: "p .9 .6 .9 11.2;t .9 11.2 2.2 13.4;e .9 0",                                                       // the root
  k: "p 0 0 2 0;p .2 0 1.9 10;t 1.9 3.6 .1 10;h 0 0",                                                   // two ways that cross under a beam
  l: "p .5 -3.2 .5 9.8;t .5 -1.6 1.9 -.3;t .5 1.8 1.9 3.1;t .5 5.2 1.9 6.5",                            // the thorn branch: a tower, three barbs
  m: "p .3 .9 .35 5.4;a 1.05 5.2 .75 4.6 0 180;p 1.8 5.4 1.8 3.4;e .3 .3;o 1.8 2;v 1.05",               // the bowl, a ring at its rim. No ring ever hangs from a beam on a line: in that one a helper saw a gallows
  n: "p 1.8 1 1.8 9.8;q 1.8 4 .1 3 0 10;v 1.8;e 1.8 0",                                                 // the chair
  o: "t 1.5 1.2 .1 5;p .1 4.8 2 10;o 1.9 .2",                                                           // the bow
  p: "p .4 .6 .4 13;p .4 4.6 2 3.4;e .4 0",                                                             // a stem with a bough
  q: "p .5 .6 .5 13;q .5 5 2.4 5 1.9 9;e .5 0",                                                         // a stem, a bow hanging from it
  r: "q .1 5.6 0 .1 1.2 .4;q 1.2 .4 2.2 .8 1.8 9.8;v 1.8",                                              // the crook: an arch with a short leg
  s: "e 1.1 0;t .8 .4 .45 5.2;q .4 4.8 .5 12.6 2 7.2",                                                  // the sickle, hung by its head
  t: "q 1.3 -.2 -.6 5 1.3 9.8;p .3 10 2.2 10;h .3 10",                                                  // the bent candle on its dish
  u: "p 0 0 2 0;p .85 0 .85 10;p .75 10 2.1 10;h 0 0",                                                  // the bench on its side
  v: "p 0 0 2 0;p .2 0 1.5 13;t 1.8 0 1.05 7.6;h 0 0",                                                  // the wedge, driven in
  w: "p 0 1.4 2 1.4;p .6 1.4 -.1 10;p 1.4 1.4 2.1 10;t 1 1.4 1 6.4;h 0 1.4",                            // the altar
  x: "p 0 0 2 0;p 0 10 2 10;t 1 0 1 10;o 1 5",                                                          // the spindle
  y: "p 1.7 .6 1.7 13;p 0 3 1.7 3;t .15 3 .15 7.2;e 1.7 0",                                             // the bolt
  z: "p .3 .6 2 10;t .95 4.4 .3 6;o .1 6.9;e .3 0",                                                     // the long leg, its ring behind it
}
// When the same letter comes twice in a row, the second one may have a form of its own: two of this one, side by side, could be taken for a real sign of a name nobody plays with
export const AGAIN = {
  s: "p .25 9.9 .9 9.2;t .85 9.5 1.35 4.8;q 1.45 5.2 1.5 -2.8 0 2.8",                                   // the sickle turned over
}
// What stands between words, as signs of the same hand
const MARKS = {",": "d 1 9.8", ".": "d 1 9.4", "?": "O 1 3;d 1 9.6", "'": "d 1 1"}
// The two hands. All of it in parts of the height of a sign: how wide the nib is and how thin, the angle it is held at, the rings, how much the uprights lean, how unsteady the hand is, how long a thorn is. bare: thorns where the other hand has rings
export const HANDS = {
  ring: {wide: .19, thin: .046, angle: 1.12, ring: .122, big: .2, lean: .006, shake: .7, thorn: 1.6},
  thorn: {wide: .2, thin: .05, angle: 1.25, ring: .08, big: .2, lean: .008, shake: .7, thorn: 1.7, bare: true},
}
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
const hull = p => { p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const f = q => { const h = []; for (const x of q) { while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], x) <= 0) h.pop(); h.push(x) } h.pop(); return h }; return [...f(p), ...f([...p].reverse())] }
// The nib drawn along the strokes of one sign, w wide and h high. nth: no two are written quite alike. Gives [polygon, is it ink or paper] in the order they are laid down
export function strokes(c, w, h, hand, nth = 0) {
  const pen = {...hand, wide: hand.wide * h, thin: hand.thin * h, ring: hand.ring * h, big: hand.big * h}, out = [], R = pen.ring; let seed = c.charCodeAt(0) * 31 + nth * 7919; const off = () => { seed = seed * 16807 % 2147483647 || 1; return (seed / 2147483647 - .5) * pen.shake }
  const parts = (nth === 1 && AGAIN[c] || SIGNS[c] || MARKS[c]).split(";").map(s => { const [q, ...n] = s.trim().split(/\s+/); return [q, n.map(Number).map((v, i) => "ptq".includes(q) ? v + off() * (i % 2 ? 1 : .2) : v)] }), nib = pen.wide * Math.abs(Math.cos(pen.angle)) / 2
  const edge = v => Math.max(...parts.map(([q, n]) => q === "e" ? !v && n[0] < .6 ? pen.wide * (.8 - n[0] * .5) : 0 : q === "o" ? (v ? n[0] > 1.6 : n[0] < .4) ? R + pen.thin / 2 : 0 : "pqa".includes(q) ? nib : 0)), l = edge(0), r = w - edge(1), X = (x, y) => l + (r - l) * x / 2 + (5 - y) * pen.lean * h / 10, Y = y => R + (h - 2 * R) * y / 10
  const run = (pts, wide, thin) => { const ux = Math.cos(pen.angle), uy = -Math.sin(pen.angle), a = wide / 2, b = thin / 2, at = ([x, y]) => [[x + ux * a - uy * b, y + uy * a + ux * b], [x + ux * a + uy * b, y + uy * a - ux * b], [x - ux * a - uy * b, y - uy * a + ux * b], [x - ux * a + uy * b, y - uy * a - ux * b]]; for (let i = 0; i + 1 < pts.length; i++) out.push([hull([...at(pts[i]), ...at(pts[i + 1])]), 1]) }
  const round = (n, x, y, rx, ry = rx) => Array.from({length: n + 1}, (_, k) => [x + rx * Math.cos(k * 2 * Math.PI / n), y + ry * Math.sin(k * 2 * Math.PI / n)]), rings = []
  for (const [q, n] of parts) {
    if (q === "p" || q === "t") { const p = []; for (let i = 0; i < n.length; i += 2) p.push([X(n[i], n[i + 1]), Y(n[i + 1])]); run(p, q === "t" ? pen.thin * 1.3 : pen.wide, pen.thin) }
    else if (q === "q") { const p = [], [a, b, c1, d, e, f] = n; for (let k = 0; k <= 28; k++) { const t = k / 28, u = 1 - t, y = u * u * b + 2 * u * t * d + t * t * f; p.push([X(u * u * a + 2 * u * t * c1 + t * t * e, y), Y(y)]) } run(p, pen.wide, pen.thin) }
    else if (q === "a") { const p = [], [cx, cy, rx, ry, f, t] = n; for (let k = 0; k <= 36; k++) { const g = (f + (t - f) * k / 36) * Math.PI / 180, y = cy + ry * Math.sin(g); p.push([X(cx + rx * Math.cos(g), y), Y(y)]) } run(p, pen.wide, pen.thin) }
    else if (q === "v") { const x = X(n[0], 10), y = Y(10) + pen.wide * Math.abs(Math.sin(pen.angle)) * .5 - pen.thin * .4; run([[x - pen.wide * .75, y], [x + pen.wide * .75, y - pen.thin * .5]], pen.thin * 1.7, pen.thin) }
    else if (q === "d") { const x = X(n[0], n[1]), y = Y(n[1]); run([[x - pen.wide * .45, y + pen.wide * .3], [x + pen.wide * .45, y - pen.wide * .3]], pen.wide * .8, pen.thin) }
    else if (q === "e" || q === "o" && pen.bare) { const x = X(n[0], n[1]), y = Y(n[1]), k = pen.wide * .5; run([[x - k * 1.7, y + k * .5], [x + k * .3, y + k * .28]], pen.wide * .74, pen.thin) }
    else if (q === "h") { const x = X(n[0], n[1]), y = Y(n[1]), k = pen.wide * .5; run([[x + k * .1, y], [x - k * .25, y - k * pen.thorn]], pen.thin * 1.5, pen.thin) }
    else rings.push([X(n[0], n[1]), Y(n[1]), q === "O" ? pen.big : R])
  }
  for (const [x, y, rad] of rings) { out.push([round(32, x, y, rad), 0]); run(round(32, x, y, rad), pen.thin * 1.15, pen.thin * 1.15) }          // whatever runs into a ring ends at it
  return out
}
// One sign as a picture of ink, K dots for each unit: m, W x H dots, its box begins left, up units before the sign's own
export function inked(c, w, h, hand, weight, nth, K = 1) {
  const left = 120, up = Math.ceil(h * .6), W = Math.ceil((w + 2 * left) * K), H = Math.ceil((h + 2 * up) * K), m = new Uint8Array(W * H)
  for (const [p, v] of strokes(c, w, h, weight === "500" ? {...hand, thin: hand.thin * 1.15, wide: hand.wide * .97} : hand, nth)) {
    const q = p.map(([x, y]) => [(x + left) * K, (y + up) * K]), ys = q.map(z => z[1])
    for (let y = Math.max(0, Math.ceil(Math.min(...ys) - .5)); y <= Math.min(H - 1, Math.floor(Math.max(...ys) - .5)); y++) { const xs = []; for (let i = 0; i < q.length; i++) { const [x0, y0] = q[i], [x1, y1] = q[(i + 1) % q.length], c0 = y + .5; if (y0 <= c0 !== y1 <= c0) xs.push(x0 + (c0 - y0) / (y1 - y0) * (x1 - x0)) } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i] - .5)); x <= Math.min(W - 1, Math.floor(xs[i + 1] - .5)); x++) m[y * W + x] = v }
  }
  return {m, W, H, left, up}
}
