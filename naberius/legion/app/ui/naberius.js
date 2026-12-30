// Naberius in his real shape, large: three dog heads, a nobleman's coat, a crow's feet, after
// the engraving of 1863 and src/hound.h. Drawn as shapes, so every block has a side the light can hit.
// He sits. 0,0 is the ground between his feet, up is minus. The heads have their neck at 0,0.
import {MAT as M, Sheet, smooth, soft} from "./paint.js"
import {sleeve} from "./body.js"
import {LOWER, UPPER, WORD, tooth, apart, parts, peeks, uppers, lowers, lifted, gums} from "./teeth.js"
import {winds} from "./winds.js"
import {iron, rimmed, gap as black, cuffed, shaded, sleeved, weighs, maiden, pierced} from "./gauntlet.js"
import {WRIST, HANDS, comes, ends, drawn, gape, known, atUs, hemmed, hoop, mouth, square} from "./wrist.js"
import {FANS, fan, gloved, lain} from "./worn.js"
import {crushed, ribs, smokes} from "./crush.js"
import {flipped, laid} from "./flips.js"
import {OFF, creeps, pulls} from "./creeps.js"

const K = .8
const flip = p => p.map(([x, y]) => [-x, y])
const fur = (k = 1.1, sx = .55, sy = .2) => (x, y) => k * soft(x * sx + 40, y * sy + 9) + k * .5 * soft(x * 1.3 + 7, y * .5)
const cloth = (k, f) => (x, y) => k * Math.sin(f(x, y))

// The head in the middle. look: -1 to 1, jaw: 0 to 1, tip: degrees
// lid: 0 open, 1 shut. down: 1 reads what lies in front of him
// read: his eyes are on the page, not on you
// The corner of a page, with what was written there. Its two edges are straight and meet in a right angle, at 0, 0; the other side is torn. q: where it lies. from: what lies further left can't be seen. tear: how far it's torn, from its outer edge inwards
const leans = (p, deg, x, y) => { const c = Math.cos(deg * Math.PI / 180), n = Math.sin(deg * Math.PI / 180); return p.map(([a, b]) => [x + a * c - b * n, y + a * n + b * c]) }
function scrap(s, q, from = -1e9, tear = 1) {
  const cut = P => P.flatMap((p, i) => { const o = P[(i + 1) % P.length], a = p[0] >= from, b = o[0] >= from, k = (from - p[0]) / (o[0] - p[0]); return [...(a ? [p] : []), ...(a !== b ? [[from, p[1] + (o[1] - p[1]) * k]] : [])] })
  const line = (P, m, lift) => { for (let i = 1; i < P.length; i++) { const l = cut([P[i - 1], P[i]]); if (l.length > 1) s.line(l.slice(0, 2), 1, m, {lift}) } }, torn = [[-16.4, 0], [-14.6, 2.8], [-16, 5], [-13.6, 6.6], [-14, 9.6], [-9.4, 9.6], [-8, 12.6], [-4, 11.4], [0, 13]]
  s.group(() => s.poly(cut(q([[0, 0], ...torn])), M.page, {flat: true, lift: 3}), M.dark, 0); line(q(torn.slice(torn.length - 1 - Math.round((torn.length - 1) * tear))), M.sheet, -1); line(q([torn[0], [0, 0], torn.at(-1)]), M.sheet, -1.4)
  for (const [y, ...runs] of [[3.4, [-12, -9], [-7.4, -2.6]], [6.4, [-10, -6.4], [-4.8, -2.6]], [9.2, [-7, -2.8]]]) for (const [a, b] of runs) line(q([[a, y], [b, y]]), M.glyph, -.6)
}
export function middle({look = 0, jaw = 0, tip = 0, lid = 0, down = 0, read = 0, big = K, short = 1, paper = 0, ear = 0, sneer = 0, wince = 0, hides = 0, shut = 0} = {}) {          // shut: -1 or 1, that one eye is quite shut, and the other reads on. hides: 1 the long fang on the left, 2 the one on the right, 3 both: something stands before it, and what would still look out beside that would be a loose stump
                                                               // sneer: how far his lip goes up on one side, 0 to 1. wince: -1 or 1, that one eye is pressed shut for a moment, the other reads on. -.5 or .5, the pain lets go: his eyes are free again, the lip on that side is still up. ear: the one on the right is tipped, 0 to 1. paper: 1 to 3, how much of a torn-off corner still hangs out of his mouth. short: how long his ears are, 1 is as always
  const s = new Sheet(60, 84, 30, 72), E = p => short === 1 ? p : p.map(([x, y]) => [x, y < -40 ? -40 + (y + 40) * short : y]), L = look * 2.4, D = down * 5; s.turn(0, 0, tip, big)
  const j = jaw * 5, d = p => p.map(([x, y]) => [x, y + D * Math.max(0, Math.min(1, (y + 42) / 20))]), both = [p => p, flip], tips = p => ear ? p.map(([x, y]) => [x - ear * .45 * Math.max(0, -42 - y), y + ear * .3 * Math.max(0, -42 - y)]) : p          // the snout sinks when he reads
  s.group(() => {                                        // ears first: tall, straight outside, slanting inside, as the bat's
    for (const f of both) { const t = f === flip ? tips : p => p
      s.poly(f(t(E([[-19, -36], [-21, -62], [-18, -65], [-14, -61], [-11, -55], [-8, -50], [-5, -45], [-3, -40]]))), M.fur, {puff: 3})
      s.poly(f(t(E([[-16, -40], [-18, -58], [-14.5, -57], [-11, -50], [-8, -43]]))), M.ear, {flat: true, lift: -.4, tone: (x, y) => y > -43 ? -1.4 : Math.abs(x) > 14.4 + (y + 57) * -.14 ? 0 : 1})
    }
    s.poly([[-18, -39], [-14, -44], [-6, -46], [6, -46], [14, -44], [18, -39], [20, -30], [20.5, -22], [25, -14], [20, -14.5], [22, -6], [16, -8.5], [16, -1.5], [11, -5], [7, 0], [-7, 0], [-11, -5], [-16, -1.5], [-16, -8.5], [-22, -6], [-20, -14.5], [-25, -14], [-20.5, -22], [-20, -30]], M.fur, {flat: true, lift: 0})
    for (const f of both) {                              // few planes: the cheek with its three points, the temple, the side of the forehead
      s.poly(f([[-20, -30], [-14, -26], [-11, -16], [-13, -4], [-16, -2.4], [-16, -8.5], [-21, -7], [-19.4, -14.6], [-23.6, -14.4], [-20.4, -22]]), M.mane, {flat: true, lift: 0}); for (const q of [[[-19.6, -20], [-14.6, -20.6], [-16.6, -14.8]], [[-17.4, -13.6], [-12.6, -14.6], [-14.6, -8]]]) s.poly(f(q), M.mane, {flat: true, lift: 1.4}); s.line(f([[-13, -27], [-10.4, -17], [-12, -7]]), 1, M.fur, {lift: -2.4})
      s.poly(f([[-17.4, -39.4], [-13.6, -43], [-6.4, -45], [-5, -40], [-9, -36], [-17.4, -40]]), M.fur, {flat: true, lift: 1.3})
    }
    s.line([[-12, -45], [-6, -46], [6, -46], [12, -45]], 1, M.fur, {lift: 2})
  })
  s.poly(d([[-3 + L * .5, -41], [3 + L * .5, -41], [4 + L, -31], [5.4 + L, -22], [-5.4 + L, -22], [-4 + L, -31]]), M.fur, {flat: true, lift: 1.5}); for (const e of [-1, 1]) s.line(d([[e * 4 + L * .6, -38], [e * 5 + L, -30], [e * 6.6 + L, -22]]), 1, M.fur, {lift: -1.6})      // the bridge of his nose
  s.group(() => {
    if (jaw > .05) { s.poly(d([[-7 + L, -10], [7 + L, -10], [5 + L, -3 + j], [-5 + L, -3 + j]]), M.throat, {flat: true, lift: -.6}); const lips = jaw > WORD ? -4 + j : -4.6; s.poly(d([[-6 + L, lips], [6 + L, lips], [4 + L, 0 + j], [-4 + L, 0 + j]]), M.snout, {puff: 2}); if (jaw > WORD) for (const e of [-1, 1]) tooth(s, [e * 3.1 + L, -2.8 + j + D], [0, -Math.min(3.6, 1.2 + j)], 2.5, {back: e, dim: .4}) }
    else s.poly(d([[-6 + L, -9], [6 + L, -9], [4 + L, -1.6], [-4 + L, -1.6]]), M.snout, {flat: true, lift: -1.4})
    s.poly(d([[-6 + L, -24], [6 + L, -24], [9.5 + L, -16], [9 + L, -9], [4 + L, -6.6], [-4 + L, -6.6], [-9 + L, -9], [-9.5 + L, -16]]), M.snout, {flat: true, lift: 0}); for (const e of [-1, 1]) { s.poly(d([[e * 5 + L, -20], [e * 8.4 + L, -16], [e * 7.6 + L, -13], [e * 3 + L, -14.6]]), M.snout, {flat: true, lift: 1.4}); s.line(d([[L + e, -7.6], [e * 4 + L, -6.8], [e * 9 + L, -9.4]]), 1, M.nose) }
  }, M.dark)
  if (sneer > .2) { const h = 1 + 2.4 * sneer; s.poly(d([[-9.4 + L, -9.6 - h * .5], [-6 + L, -9 - h], [-2 + L, -7.4 - h * .3], [-2 + L, -6.4], [-6 + L, -7], [-9 + L, -8.6]]), M.throat, {flat: true, lift: -.6}); for (const x of [-3.7, -1.9]) tooth(s, [x + L, -7.2 - h * .3 + D], [0, 1.2], 1.2, {dim: .8}); for (const [x, y] of [[-7, -15.6], [-8.4, -13.4]]) s.line(d([[x + L, y], [x + 3.4 + L, y - 1.6 * sneer]]), 1, M.nose, {lift: 1}) }          // the teeth behind it, and two folds beside his nose
  if (paper) {                                              // it sticks out at the corner of his mouth, its torn side between his teeth. The less there is of it, the further it has gone in
    const lip = 4.2, q = p => leans(p, 38 + 6 * jaw, 20 - 4.8 * (3 - paper), -8 - 2 * down).map(([x, y]) => [x / big + L, y / big + D]); scrap(s, q, lip / big + L)
  }
  s.poly(d([[-5.4 + L, -23.4], [5.4 + L, -23.4], [4.4 + L, -18], [1.5 + L, -16], [-1.5 + L, -16], [-4.4 + L, -18]]), M.nose, {flat: true, lift: -.6}); s.line(d([[-3.4 + L, -22.8], [1.4 + L, -22.8]]), 1, M.nose, {lift: 5}); s.line(d([[L, -16], [L, -9]]), 1, M.nose)
  for (const e of [-1, 1]) { s.dot(e * 5 + L - .5, -12 + D, M.nose); const up = e < 0 && sneer > .2 ? .6 + 1.8 * sneer : 0; if (Math.sign(wince) !== e && !(hides & (e < 0 ? 1 : 2))) { if (!up) s.line(d([[e * 3.8 + L, -7.6], [e * 6.6 + L, -9.8], [e * 9.2 + L, -9.2]]), 1, M.nose, {lift: -.6}); const point = tooth(s, [e * 6.6 + L, -8.2 - up + D], [-e * .5, 6.2 + up], 3.7, {back: -e, clear: M.dark, slim: jaw <= WORD && !up}); if (jaw > .05) apart(s, point, -e) } }          // his two fangs, the lip lifts over each. Where it is drawn up one sees where they grow
  if (jaw > WORD) for (const x of [-2.9, -.7, 1.5, 3.7]) tooth(s, [x - .4 + L, -6.4 + D], [0, 1.2], 1.2, {dim: 2.6})          // and the tiny ones between them
  const press = Math.abs(wince) === 1 ? wince : 0; if (wince) { const w = Math.sign(wince), X = L * .6, Y = D * .5; for (const [a, b, c, k] of [[-2.2, -35, -30, 1.8], [2.2, -35, -30, 1.8], [-.7, -34, -28.6, -3], [.9, -33.4, -28.6, -3]]) s.line([[a * 1.3 + X, b + Y], [a + X, c + Y]], 1, k > 0 ? M.fur : M.dark, {lift: k > 0 ? k : -1})          // the skin stands up in folds between his brows, and on that side his lip lifts off the teeth
    s.poly(d([[w * 2.6 + L, -10.4], [w * 8.6 + L, -14], [w * 9.8 + L, -11], [w * 8.8 + L, -8.4], [w * 4 + L, -6.6]]), M.nose, {flat: true, lift: -1}); s.line(d([[w * 2.4 + L, -11.4], [w * 6 + L, -13.8], [w * 9.4 + L, -14.6]]), 1.6, M.snout, {lift: 2.2}); tooth(s, [w * 3.6 + L, -8.6 + D], [0, 1.4], 1.2, {dim: .8}); if (!(hides & (w < 0 ? 1 : 2))) tooth(s, [w * 6.8 + L, -11.4 + D], [-w * .7, 8.2], 3.8, {back: -w, clear: M.dark}) }
  for (const e of [-1, 1]) {                             // slanted eyes under a heavy brow
    const x = e * 12 + L * .6, y = D * .5, open = 1 - lid, eye = [[x + e * 5, -33 + y], [x - e * 4, -27.6 + y], [x - e * 3, -27.6 + 3.4 * open + y], [x + e * 1, -28 + 4.4 * open + y], [x + e * 4.4, -31.6 + 4.6 * open + y]]
    if (press === e) {          // pressed shut: the brow comes down on it, the cheek is pulled up under it, and what's left of the red is a wedge between them, its point towards his nose
      const l = (p, w, m, k) => s.line(p.map(([a, b]) => [x + e * a, b + y]), w, m, {lift: k}); s.poly([[6, -33], [6, -24], [-4.6, -25.6], [-4.6, -29]].map(([a, b]) => [x + e * a, b + y]), M.dark, {flat: true, lift: -1})
      l([[6.4, -34.6], [1, -31], [-5, -28.8]], 2.6, M.fur, 2.2); l([[6.2, -23], [1.4, -23.6], [-3.4, -24.8]], 1.8, M.fur, 1.6); l([[4.8, -30.4], [1, -28], [-3.6, -26.8]], 1, M.eye, 0); l([[4.8, -25.6], [1, -26], [-1.6, -26.8]], 1, M.eye, -2); for (const p of [[[7.4, -28.6], [5.6, -28]], [[7, -25.4], [5.6, -26.4]]]) l(p, 1, M.fur, -2.6); continue
    }
    if (press) {          // and the other one narrows with it: pain pulls both together, one more than the other. Its brow comes down, too, and leans over the nose
      const l = (p, w, m, k) => s.line(p.map(([a, b]) => [x + e * a, b + y]), w, m, {lift: k}); s.poly([[6.4, -34], [6.2, -26], [-4.6, -24.6], [-4.8, -28]].map(([a, b]) => [x + e * a, b + y]), M.dark, {flat: true, lift: -1})
      s.poly([[5.2, -31.6], [1, -29.2], [-4, -27], [-3.2, -26.2], [1, -27.4], [4.8, -29.8]].map(([a, b]) => [x + e * a, b + y]), M.eye, {flat: true, lift: 1}); l([[6.8, -35], [1, -32], [-5.2, -28.6]], 2.6, M.fur, 2); l([[6, -26.4], [1.4, -25], [-3.4, -24.2]], 1.4, M.fur, 1.2); continue
    }
    if (shut === e) { s.poly([[x + e * 6, -33 + y], [x - e * 5, -28.6 + y], [x - e * 4, -24.4 + y], [x + e * 5, -25 + y]], M.fur, {flat: true, lift: .4}); s.line([[x + e * 4.8, -28 + y], [x, -25.6 + y], [x - e * 3.6, -26.2 + y]], 1.4, M.dark, {lift: -1}); s.line([[x + e * 5.8, -33 + y], [x + e * .6, -29.6 + y], [x - e * 5, -28 + y]], 2.6, M.fur, {lift: 2.2}); for (const [a, b] of [[8, -30], [8, -26.4]]) s.line([[x + e * 5.4, -28 + y], [x + e * a, b + y]], 1, M.dark, {lift: -1}); continue }          // the brow lies on the cheek, there's no red left, and at its outer corner the skin is in folds
    if (lid > .9) { s.line([[x + e * 4.6, -29 + y], [x, -26 + y], [x - e * 3.4, -26.4 + y]], 1.2, M.eye, {lift: -2.4}); s.line([[x + e * 5.5, -34 + y], [x - e * 5, -29 + y]], 2.4, M.fur, {lift: 1.4}); continue }
    if (read) {                                            // the lid is down to the lower third, and what's left of the red lies on the lower edge
      s.poly([[x + e * 5.6, -33 + y], [x - e * 4.6, -28.4 + y], [x - e * 4.4, -24.6 + y], [x + e * 1.4, -23.6 + y], [x + e * 5.4, -26.6 + y]], M.dark, {flat: true, lift: -1})
      s.poly([[x + e * 5.4, -32.6 + y], [x - e * 4.4, -28 + y], [x - e * 4.2, -26.8 + y], [x + e * .6, -28 + y], [x + e * 5.2, -30.6 + y]], M.fur, {flat: true, lift: 1.7})
      s.poly([[x + e * 5, -30.6 + y], [x + e * .8, -28.2 + y], [x - e * 4, -26.6 + y], [x - e * 3, -24.8 + y], [x + e * 1, -24.4 + y], [x + e * 4.6, -27.6 + y]], M.eye, {flat: true, lift: 1}); s.line([[x + e * 5.6, -33.4 + y], [x + e * .4, -31 + y], [x - e * 4.8, -28.6 + y]], 1, M.dark, {lift: 0}); continue
    }
    s.poly(eye.map(([a, b]) => [a + e * .8 * (a > x === e > 0 ? 1 : -1), b + 1.2]), M.dark, {flat: true, lift: -1})
    s.poly(eye, M.eye, {flat: true, lift: 1})
    s.poly([[x + e * 7, -36.6 + y], [x + e * 6, -33.6 + y], [x - e * 5, -27.6 + y], [x - e * 6, -30 + y], [x + e * 1, -33.6 + y]], M.fur, {flat: true, lift: 1.7})
    if (lid < .5 && !read) s.dot(x + L * .5 - (e < 0 ? 1 : 0), -29.5 + y + D * .3, M.eye, 3.4, 1, 2)
  }
  return s.straight()
}

// The middle head three quarters round, to the left of the picture: he looks at what he has in his hand there. jaw 0 to 1, lid as above: how far his eyes are shut
export function quarter({jaw = 0, tip = 0, lid = 0, big = K, wind = 0} = {}) {          // wind: something screams in his face, his ears and his mane are blown back
  const s = new Sheet(86, 84, 38, 72), W = p => wind ? p.map(([x, y]) => [x + wind * (y < -42 ? .62 * (-42 - y) : x > 12 && y > -32 ? 1.1 * (x - 12) : 0), y + wind * (y < -42 ? .3 * (-42 - y) : x > 21 ? -2 : 0)]) : p, j = p => p.map(([x, y]) => [x + jaw * Math.max(0, y + 9) * .3, y + jaw * 6]); s.turn(0, 0, tip, big)
  s.group(() => {
    s.poly(W([[-13, -39], [-13.6, -57], [-11, -62], [-7.6, -56], [-4, -49], [-1, -43]]), M.fur, {puff: 3, lift: -.6}); s.poly(W([[-11, -43], [-11.4, -55], [-9.4, -57], [-6.4, -50], [-4.6, -44]]), M.ear, {flat: true, lift: -1.2})          // the far ear, half behind his brow
    s.poly(W([[4, -42], [6.4, -57], [10, -65], [14.6, -60], [18, -50], [18.6, -36]]), M.fur, {puff: 3}); s.poly(W([[6, -43], [8, -55], [10.4, -60], [13, -53], [13.6, -42]]), M.ear, {flat: true, lift: -.2})
    s.poly(W([[-13, -41], [-7, -41.8], [5, -42], [14, -41.8], [19.6, -38], [21.4, -29], [22, -23], [27, -16], [21.6, -16.4], [24, -7], [17.6, -9.6], [17, -1.6], [11.6, -5.4], [6, 0], [0, -3], [-7, -8], [-12, -18], [-15, -25], [-15.4, -34]].map(([x, y], i) => i > 0 && i < 4 ? [x, y - 3.8 + (i === 3 ? 2 : 0)] : [x, y])), M.fur, {flat: true, lift: 0})
    s.poly([[8, -29], [15, -31], [20.4, -24], [25, -16.6], [20.4, -17], [22.4, -8.4], [16.4, -11], [15.4, -3], [10, -8], [6, -15]], M.mane, {flat: true, lift: 0}); for (const q of [[[13, -24], [18.6, -21], [14.8, -17]], [[11, -16.6], [17, -13.6], [12.8, -8.4]]]) s.poly(q, M.mane, {flat: true, lift: 1.4}); s.line([[9.6, -28], [8, -18], [11, -8]], 1, M.fur, {lift: -2.4})
    s.poly([[-3, -44.6], [6, -45], [14.6, -42], [17, -37], [6, -36.6], [-3, -40]], M.fur, {flat: true, lift: 1.3}); s.line([[-10, -44], [-5, -45.6], [6, -46], [12, -44]], 1, M.fur, {lift: 2})
  })
  s.group(() => {                                         // the snout comes out to the left as a wedge: its back catches the light, its side lies in shadow
    if (jaw > .05) s.poly([[-23, -10], [0, -12], ...j([[1, -9], [-7, -6], [-21, -7]])], M.throat, {flat: true, lift: -.8})
    s.poly(j([[-23.4, -8.6], [-8, -8.6], [3, -13], [4, -8], [-4, -3.4], [-19, -3.6], [-23, -5.4]]), M.snout, {flat: true, lift: -1.4})
    s.poly([[-13, -31], [-4, -31.4], [1, -22], [4, -13], [-6, -8.8], [-23, -8], [-28, -10.6], [-29, -15.6], [-27, -19.4], [-19, -23.6]], M.snout, {flat: true, lift: 0})
    s.poly([[-12.6, -31.4], [-5, -32], [-9, -23.4], [-20.4, -18.6], [-27, -18.8], [-18.6, -23.6]], M.fur, {flat: true, lift: 1.9}); s.line([[-5, -31], [-9.4, -23], [-20, -18]], 1, M.fur, {lift: -1.6})
    s.poly([[-19, -16], [-8, -20], [-3, -15], [-8, -11.4], [-20, -10.6]], M.snout, {flat: true, lift: 1.3})          // the lip over his teeth
  })
  s.line([[-5, -32], [1.6, -22], [4.6, -13], [4.6, -8], [-3.4, -2.6]], 1.6, M.fur, {lift: -1}); s.line([[-27.4, -9.6], [-22, -8.4], [-7, -9], [3, -13.6]], 1, M.nose); s.poly([[-29.4, -18.6], [-26, -21], [-22, -20], [-21, -16.4], [-24.6, -13.6], [-29, -14.6]], M.nose, {flat: true, lift: -.6}); s.line([[-28, -19], [-24.6, -20]], 1, M.nose, {lift: 5})
  if (jaw > WORD) { for (const [x, l, w] of [[-10.8, 1.3, 1.2], [-7, 2.4, 2.5], [-1.6, 3, 4.6]]) tooth(s, [x, -8.8 - Math.max(0, x + 7) * .4], [0, l], w, {dim: 1.8}); const [q] = j([[-23, -7.2]]); tooth(s, [q[0] - .6, q[1]], [-.8, -Math.min(3.9, 1.8 + 5 * jaw)], 2.5, {back: -1}) }          // a hound's teeth, see teeth.js
  tooth(s, [-26.4, -9.2], [0, 1.4], 1.2, {dim: 1}); if (jaw <= WORD) peeks(s, [-17.8, -9.2], 6.4); else tooth(s, [-17.8, -9.2], [.5, 7.4 - Math.min(1, Math.abs(tip) / 40)], 4.2, {back: 1, clear: M.dark})
  const o = 1 - lid, eye = (pts, brow, glint) => { s.poly(pts.map(([x, y], i) => [x + (i === 0 || i === pts.length - 1 ? 1 : -1), y + 1.2]), M.dark, {flat: true, lift: -1}); s.poly(pts, M.eye, {flat: true, lift: 1}); s.poly(brow, M.fur, {flat: true, lift: 1.7}); s.dot(...glint, M.eye, 3.4, 1, 2) }
  eye([[8, -33], [-2.6, -27.8], [-2, -27.4 + 3 * o], [2.6, -27.6 + 4 * o], [7.4, -31.4 + 4.6 * o]], [[10.4, -36.4], [9.4, -33.6], [-3.4, -28], [-4.6, -30.6], [3, -34]], [0, -28.6 + .6 * o]); eye([[-15.6, -32], [-12, -28.6], [-12, -28 + 2.6 * o], [-15, -30 + 3.6 * o]], [[-16.6, -35], [-16.4, -32], [-11.4, -28.4], [-10.6, -31]], [-13.6, -29.4])
  return s.straight()
}

// An outer head, looking left. jaw 0 to 1, tip in degrees around the neck, ear: how far it is laid back
// The same head from behind: he looks at his books and not at us
export function nape({tip = 0, ear = 0, big = K} = {}) {
  const s = new Sheet(60, 84, 30, 72), both = [p => p, flip]; s.turn(0, 0, tip, big)
  s.group(() => {
    for (const [i, f] of both.entries()) { const e = i ? 0 : ear * 2.4; s.poly(f([[-19, -36], [-21 - e, -62], [-18 - e, -65], [-14 - e, -61], [-11 - e * .6, -55], [-8, -50], [-5, -45], [-3, -40]]), M.fur, {puff: 3}); s.poly(f([[-17.6, -44], [-19 - e, -60], [-17 - e, -62], [-14, -57], [-12, -47]]), M.fur, {flat: true, lift: i ? -.6 : 1.3}) }
    s.poly([[-18, -39], [-14, -44], [-6, -46], [6, -46], [14, -44], [18, -39], [20, -30], [20.5, -22], [25, -14], [20, -14.5], [22, -6], [16, -8.5], [17, -1], [11, -4], [8, 3], [3, 0], [0, 6], [-3, 0], [-8, 3], [-11, -4], [-17, -1], [-16, -8.5], [-22, -6], [-20, -14.5], [-25, -14], [-20.5, -22], [-20, -30]], M.fur, {flat: true, lift: 0})
    s.poly([[-17.4, -39.4], [-13.6, -43], [-5, -45], [-1.4, -43], [-2.4, -31], [-7, -24], [-14, -27], [-18.6, -31]], M.fur, {flat: true, lift: 1.4}); s.poly([[1.4, -43], [6, -44.6], [13.6, -43], [17, -39], [18.6, -31], [13, -28], [6, -33], [2, -36]], M.fur, {flat: true, lift: .5})          // the two halves of his skull
    for (const f of both) { s.poly(f([[-20, -30], [-14, -26], [-11, -16], [-12, -5], [-16, -2.4], [-16, -8.5], [-21, -7], [-19.4, -14.6], [-23.6, -14.4], [-20.4, -22]]), M.mane, {flat: true, lift: 0}); for (const q of [[[-19.6, -20], [-14.6, -20.6], [-16.6, -14.8]], [[-17.4, -13.6], [-12.6, -14.6], [-14.6, -8]], [[-10.6, -20], [-5, -21], [-8, -12]], [[-7.4, -10], [-2.6, -11], [-5, -3.4]]]) s.poly(f(q), M.mane, {flat: true, lift: 1.4}) }          // and from there the fur falls in locks
    s.line([[0, -45], [0, -30], [1, -18], [0, 3]], 1, M.fur, {lift: -2.6}); s.line([[-12, -45], [-6, -46], [6, -46], [12, -45]], 1, M.fur, {lift: 2})
  })
  return s.straight()
}
// Its corner goes up and back, and between the lips stand a hound's teeth (teeth.js)
const smiles = (s, g) => {
  const c = [-4 + 8 * g, 8 - 12.6 * g], top = [[-29, 5.4], [-27, 5.2 - 1.6 * g], [-20, 5 - 1.9 * g], [-15, 5.2 - 1.6 * g], [-8, 6 - 4 * g], [-2 + 2 * g, 7 - 8 * g], c], low = [c, [-2 + 4 * g, 9 - 7.4 * g], [-6, 9.4 - 2 * g], [-13, 9.8], [-22, 9.4], [-28, 8.4]], at = (p, x) => { for (let i = 1; i < p.length; i++) { const [[a, b], [u, v]] = [p[i - 1], p[i]]; if ((a - x) * (u - x) <= 0 && a !== u) return b + (v - b) * (x - a) / (u - a) } return p.at(-1)[1] }
  s.poly([...top, ...low], M.throat, {flat: true, lift: -2}); s.line(top, 1, M.nose, {lift: 1}); s.line(low, 1, M.muzzle, {flat: true, lift: 1.6})
  s.line(top.map(([x, y]) => [x + .4, y + 1]), 1, M.throat, {flat: true, lift: .8}); uppers(s, x => at(top, x) + .6, {fang: 4.8 + 1.6 * g, end: c[0] - 1.6, wide: true}); lowers(s, x => at(low, x) + .4, {fang: 3.4 + 2.2 * g, end: c[0] - 1.6, wide: true})
}
// Pain and pleasure pull a mouth to different places (reference/cut-ear): wince: the lip goes up in front and the eye is pressed shut. grin: in front it stays calm, and its corner goes far back and up to the eye. notch: a piece of his ear is cut off, {blood: how far it has run down, 0 to 1, glow: it closes, 0 to 1}
export function side({jaw = 0, tip = 0, look = 0, lid = 0, ear = 0, low = 0, big = K, bare = false, ears = null, tongue = 0, pair = false, lip = 0, wince = 0, grin = 0, notch = null} = {}) {          // lip: drawn up from his teeth, 0 to 1. bare: only the head, its neck is a drawing of its own (necks.js). ears: another ear, [its shape, its inside]. tongue: 1 to 3, how far it hangs out over his teeth. pair: his other ear can be seen, too
  const s = new Sheet(84, 90, 58, 56); s.turn(10, 10, tip, big, -10, -10)
  const lies = ears && !ears[1]
  if (!bare) s.group(() => {                                        // the neck, with the mane hanging from it in three rows of points
    const N = p => lies ? p.map(([x, y]) => [Math.min(x, 15.4), y]) : p          // where he lies on somebody there's only the edge of his head, not that of the neck beside it
    s.poly(N([[2, -8], [14, lies ? -10 : -14], [19, 0], [19, 22], [15, 24], [13, 19], [10, 24], [7, 17], [4, 19], [3, 13], [-1, 13], [1, 7], [-3, 4]]), M.pelt, {flat: true, lift: -.4})
    for (const [q, l] of [[[[4, 4], [14, 2], [18, 6], [16, 14], [13, 9], [10, 16], [8, 9], [5, 13]], .9], [[[9, 13], [17, 11], [18, 20], [15, 17], [12, 21]], .5]]) s.poly(N(q), M.muzzle, {flat: true, lift: l})
  })
  const a = -jaw * 24, hinge = [1, 8], t = p => p.map(([x, y]) => { const r = a * Math.PI / 180, X = x - hinge[0], Y = y - hinge[1]; return [hinge[0] + X * Math.cos(r) - Y * Math.sin(r), hinge[1] + X * Math.sin(r) + Y * Math.cos(r)] })
  if (jaw > .05) { s.poly([[-26, 5], [2, 6], ...t([[2, 10], [-22, 9]])], M.throat, {flat: true, lift: -2.4}); s.line(t([[-1, 7.4], [-10, 6.6], [-18, 7.2]]), 2, M.throat, {lift: .6}) }
  s.group(() => {
    s.poly(t([[-25, 8], [-14, 8], [0, 7], [6, 9], [0, 14], [-10, 13.5], [-20, 13], [-25, 11]]), M.muzzle, {flat: true, lift: -1}); s.line(t([[-24, 8.6], [-12, 8.6], [-2, 8]]), 1, M.muzzle, {lift: .8})
  })
  if (tongue) {                                            // in one piece: it begins far back in the mouth, lies on the lower jaw, bends over its edge beside the fang and hangs from there
    const [[ax, ay], [bx, by]] = t([[-22.8, 7.6], [-15.2, 8]]), L = 4.6 + 3 * tongue, back = [[ax - .8, ay + L * .45], [ax - .8, ay + L * .8], [ax + 1.4, ay + L], [bx - 1.6, by + L], [bx + .6, by + L * .8], [bx + .4, by + L * .4]]
    s.group(() => s.poly([[ax, ay + 1], ...back, [bx, by + 1]], M.tongue, {flat: true, lift: 1}), M.dark, 0)
    s.poly([...t([[-3, 5], [-14, 3.6], [-22, 4.6]]), [ax, ay], ...back, [bx, by], ...t([[-9, 8], [-3, 7.4]])], M.tongue, {flat: true, lift: 1}); s.line([[(ax + bx) / 2, (ay + by) / 2 - .6], [(ax + bx) / 2 - .2, (ay + by) / 2 + L * .72]], 1, M.tongue, {lift: -1.6})
  }
  s.group(() => {
    const lay = p => p.map(([x, y]) => [x + ear * Math.max(0, -8 - y) * .5, y + (ear * .22 + low) * Math.max(0, -8 - y)])          // low: how much shorter the ear is
    if (pair) s.group(() => s.poly(lay([[-3, -11], [-6.4, -29], [-4.4, -32.6], [-.4, -29], [4, -18], [6, -10]]), M.pelt, {puff: 2, lift: -.6}))
    const cut = notch && !ears, grown = cut ? notch.glow || 0 : 1, P = (a, b) => a.map((v, i) => v + (b[i] - v) * grown), edge = cut && [P([1.6, -26.6], [1, -34]), ...(grown ? [P([6.4, -25], [4, -36])] : []), P([11.2, -23.4], [7, -33])]          // cut straight across: two corners and an edge between them, or it looks like a smaller ear. When it closes the edge comes to its old point
    s.poly(ears ? ears[0] : lay(cut ? [[3, -10], ...edge, ...(grown ? [P([12.6, -21.7], [10, -26])] : []), [14, -20], [17, -10], [14, -3]] : [[3, -10], [1, -34], [4, -36], [7, -33], [10, -26], [14, -20], [17, -10], [14, -3]]), M.pelt, {puff: 3})      // the ear
    if (lies) s.line([[10, -9], [17, -18.6], [24, -25]], 1, M.muzzle, {lift: 3}); else s.poly(ears ? ears[1] : lay(cut ? [[6, -12], P([4.6, -25], [4, -29]), P([9.6, -23], [7, -27]), P([10.6, -20], [10, -21]), [13, -12]] : [[6, -12], [4, -29], [7, -27], [10, -21], [13, -12]]), M.ear, {flat: true, lift: -.8, tone: ears ? null : (x, y) => y > -14 ? -1 : 0})
    if (cut) { s.line(lay(edge), 2.6 - 1.4 * grown, grown ? M.ember : M.gore, {flat: true, lift: grown ? .6 - 4.6 * Math.max(0, grown - .5) * 2 : -1}); if (!grown) s.line(lay(edge.map(([x, y]) => [x + .4, y + 1.6])), 1, M.gore, {flat: true, lift: -2.4}) }
    s.poly([[15, -12], [4, -15], [-3, -13], [-8, -8], [-14, -5], [-24, -4], [-29, -3], [-31, 0], [-30, 5], [-25, 7], [-14, 7], [-4, 9], [2, 13], [6, 9], [9, 14], [12, 7], [17, 9], [17, -2]], M.pelt, {flat: true, lift: 0})
    s.poly([[-3, -13], [4, -15], [14, -12.4], [13, -9], [3, -11], [-6, -8.4]], M.pelt, {flat: true, lift: 1.4})           // the light on his crown
    s.poly([[-9, -4], [-24, -3.6], [-30, -2], [-30, 5], [-25, 7], [-12, 7], [-7, 3]], M.muzzle, {flat: true, lift: 0}); s.poly([[-9, -5.4], [-24, -4], [-29, -3], [-27, -.6], [-14, -1], [-8, -1.6]], M.muzzle, {flat: true, lift: 1.4})
    s.poly([[-31, -3], [-26, -4], [-25, 0], [-28, 2.4], [-31, 1]], M.nose, {flat: true, lift: -.4}); s.dot(-29, -3, M.white, -1.5, 2, 1)
    s.line([[-29, 6], [-14, 6], [-5, 8]], 1, M.nose)
    if (lip > .2) { const h = 2.6 * lip; gums(s, h, jaw > .05); uppers(s, lifted(h)); lowers(s, () => 7.8, {at: LOWER + 1.2 * jaw, turn: p => t([p])[0]}); for (const x of [-22, -18.4, -15]) s.line([[x, 2.4 - h], [x + 2, -1.6]], 1, M.nose, {lift: .6}) }          // gums, longer teeth, and his nose in folds
    if (jaw > WORD && lip <= .2 && grin <= .1) { gums(s, 1.8, true); lowers(s, () => 7.8, {at: LOWER + 1.2 * jaw, turn: p => t([p])[0]}); uppers(s, lifted(1.8)) }
    if (grin > .1) smiles(s, grin)
    if (wince > .4) { s.poly([[-11, -6], [.4, -10], [1.4, -5], [-7, -1.6]], M.dark, {flat: true, lift: 0}); s.line([[-9.6, -3.8], [-4.6, -4.8], [.4, -7.2]], 1, M.eye, {flat: true, lift: -1.4}); s.line([[-12, -6.2], [-5.4, -7.4], [1.4, -10.6]], 2.4, M.muzzle, {lift: 2.4}); s.line([[-9.4, -1.4], [-4, -2.2], [1.4, -4]], 1.6, M.muzzle, {lift: 1.4}); for (const q of [[[2.4, -8], [6, -9.6]], [[2.4, -5.4], [5.6, -4.6]]]) s.line(q, 1, M.dark, {flat: true, lift: 0}) }          // pressed shut: one slit, the brow comes down on it, and at its back corner the skin is in two folds
    else if (lid > 1) { const [x, y] = s.map([-.6, -6.3]).map(Math.floor); for (const [a, b] of tip > -36 ? [[-3, 1], [-2, 1], [-1, 1], [0, 0], [1, -1], [2, -2], [3, -3]] : [[-3, 2], [-2, 2], [-1, 1], [0, 0], [1, -1], [2, -2], [2, -3]]) s.put(x + a, y + b, M.lash) }          // fast asleep: a calm bow, dot by dot, far from every edge
    else if (lid > .9) s.line([[-9.5, -4.6], [-5, -3], [-1, -5.4]], 1.2, M.eye, {lift: -2.4})
    else { s.poly([[-10.4, -5.6 + lid * 2], [-.4, -8.6 + lid * 3], [-.6, -3], [-5, -1.4]], M.dark, {flat: true, lift: -1}); s.poly([[-9.5, -6 + lid * 2], [-1, -8.6 + lid * 3], [-1.2, -4], [-5, -2.4]], M.eye, {flat: true, lift: 1}); if (lid < .5) s.dot(-5 + look, -6, M.eye, 3.4, 1, 2) }
    if (wince <= .4) s.line([[-11, -8], [-1, -10.6]], 2, M.pelt, {lift: 1.4})
    s.poly([[3, -3], [11, -6], [15, 2], [12, 5], [9.4, 1.6], [7.6, 8], [5.4, 2.4]], M.muzzle, {flat: true, lift: .9})                   // the cheek
    if (grin > .1) { const g = grin; for (const [w, m, l] of [[1.8, M.muzzle, 2.8], [1, M.nose, -1]]) s.line([[-1 + 6.6 * g, 0 - 8 * g], [3 + 5 * g, 3 - 7.6 * g], [2 + 4 * g, 9 - 8 * g]].map(([x, y]) => [x - (m === M.nose ? 1.4 : 0), y]), w, m, {flat: true, lift: l}) }          // the cheek is pushed up into a fold
    if (notch?.blood > 0) {          // out of the back corner of the cut, round behind the eye, and it hangs from his jaw as a drop. Once it breaks off, where the fur takes it
      const way = smooth([...lay([[10.6, -22.4], [11.4, -17], [9, -12]]), [5.4, -8.6], [3.6, -4], [4.4, .6], [2, 5], [-.6, 9], [-1.4, 14]], 5, false), n = way.length - 1, k = Math.min(1, notch.blood) * n, p = way.slice(0, Math.floor(k) + 1), gap = [.6 * n, .68 * n]
      for (const q of [p.filter((_, i) => i < gap[0]), p.filter((_, i) => i > gap[1])]) if (q.length > 1) s.line(q, q.map((_, i) => (q[0] === way[0] && i < q.length * .55 ? 2.6 : 1.3)), M.gore, {flat: true, lift: 2.2})
      if (notch.blood > .9) { const [x, y] = way.at(-1); s.poly([[x, y - 2.6], [x + 1.5, y], [x + .9, y + 1.8], [x - .9, y + 1.8], [x - 1.5, y]], M.gore, {flat: true, lift: 3}) }
    }
  })
  if (jaw > .05 && jaw <= WORD && lip <= .2 && grin <= .1) parts(s, [[-27, 7.9], [-8.4, 8]]); if (jaw <= WORD && lip <= .2 && grin <= .1) peeks(s, [UPPER, 5.8])          // at a word, too: only his lower jaw moves then. After everything: his edge light must not go round it
  return s.straight()
}

let glove = null          // the glove his gun has become (worn.js), while the arm that wears it is being drawn
let steel = null          // the gauntlet, while an arm that wears it is being drawn: what its stones and its tendrils do
const COMES = new Set(["lie", "hang", "press", "case"]), THUMB = {pinch: -1, swing: -1}          // on which side of the arm his thumb is, where it isn't the upper one
//   the mouth of a cuff out of which an arm comes: half its depth and half its height
export const MOUTH = [2.8, 8.2]
// From the elbow on: the sleeve once more, this time in front of the book, and its cuff, a ring round the wrist
export function cuff(s, elbow, wrist, what, way, free, soft, hand = {}) {          // way: on his feet. The sleeve is a drawing of its own then, and only the cuff comes here, pointing that way
  const wears = hand.worn, bare = !wears && (Array.isArray(what) ? WRIST.on : comes(what, elbow, wrist)), end = bare && what === "lie" ? drawn(elbow, wrist, glove ? 3 : 0) : bare ? ends(way && !square(what) ? [wrist[0] - way[0], wrist[1] - way[1]] : elbow, wrist, known(what)[4]) : wrist          // bare: his arm comes out of the cuff, see wrist.js. Not while he wears the gauntlet: that has a cuff of its own
  const k = way ? null : sleeve(s, elbow, end, {front: true, towards: what === "lie", long: what === "gun", free, soft}); if (!way && !wears && atUs(what, elbow, wrist)) hemmed(s, wrist)
  const v = way || [wrist[0] - elbow[0], wrist[1] - elbow[1]], l = Math.hypot(...v), a = [v[0] / l, v[1] / l], n = [-a[1], a[0]], at = (u, w) => [wrist[0] + a[0] * u + n[0] * w, wrist[1] + a[1] * u + n[1] * w]
  if (steel) { if (!way && what !== "lie") sleeved(s, elbow, wrist, steel, null, false, k.u); if (what === "under" || what === "grasp") shaded(s, elbow, wrist); else cuffed(s, elbow, wrist, steel, {thumb: THUMB[what] || 1, comes: COMES.has(what)}); return at }
  if (what === "grasps") {                                 // the arm comes out of it (grasp.js draws the wrist): a mouth 16 wide, its far edge behind the arm, dark all round it. The near edge is where the wrist begins
    const O = (r, h, a, b) => Array.from({length: 13}, (_, i) => { const v = (a + (b - a) * i / 12) * Math.PI; return at(r * Math.cos(v), h * Math.sin(v)) }), [r, h] = MOUTH
    s.group(() => {
      s.poly([at(-9.4, -7.4), ...O(r, h, 1.5, .5), at(-9.4, 7.6)], M.coat, {puff: 5, lift: .4}); s.poly(O(r, h, 0, 2), M.dark, {flat: true, lift: -1})
      s.line(O(r, h, -.5, .5), 1, M.gold, {lift: -2.4}); s.line(O(r, h, .5, 1.5), 1.8, M.gold); s.line([at(-9, -7.4), at(-9, 7.4)], 1, M.gold, {lift: -.8})
      for (const w of [-4, 0, 4]) s.dot(...at(-5.6 - (w ? 0 : .6), w), M.gold, .8, 2, 2)
    }); return at
  }
  if (what === "lie") {                                    // we look into it from the front: an open ring, 18 wide and 7 high
    const [x, y] = end, O = (a, b) => Array.from({length: 20}, (_, i) => [x + a * Math.cos(i * Math.PI / 10), y + b * Math.sin(i * Math.PI / 10)])
    s.group(() => { s.poly(O(10, 4.6), M.gold, {flat: true, lift: -1.6, tone: (u, v) => (v > y ? .4 : -.4)}); s.poly(O(8.4, 3.2), M.dark, {flat: true, lift: -1}); s.line([[x - 8, y + .4], [x - 4, y - 2], [x + 4, y - 2], [x + 8, y + .4]], 1, M.lining, {lift: -1.4}) }); for (const a of [-5, 0, 5]) s.dot(x + a - 1, y - 7.4, M.gold, -1.6, 2, 1); if (bare) emerges(s, end, wrist); return at
  }
  if (what === "case" && !bare) {                                   // it comes towards us: a wide ring, and its edge is round
    const [x, y] = wrist, ring = (v, w) => [[x - w, y + v - 1.6], [x - w * .6, y + v - .2], [x, y + v + .4], [x + w * .6, y + v - .2], [x + w, y + v - 1.6]]
    s.group(() => { s.poly([[x - 5.4, y], [x + 5.4, y], [x + 5, y + 2.4], [x + 2.6, y + 4], [x, y + 2.8], [x - 2.6, y + 4], [x - 5, y + 2.4]], M.lace, {flat: true, lift: 0}); s.poly([...ring(-5.4, 7.4), ...ring(1.2, 7).reverse()], M.coat, {puff: 5, lift: .4}); s.line(ring(1, 6.8), 1.8, M.gold); s.line(ring(-4.8, 7.2), 1, M.gold, {lift: -.8}); for (const w of [-4, 0, 4]) s.dot(x + w - 1, y - 3 + (w ? 0 : 1), M.gold, .8, 2, 2) })
    for (let Y = Math.round((y - 9) * s.z) + s.oy; Y < (y - 3) * s.z + s.oy; Y++) for (let X = Math.round((x - 7) * s.z) + s.ox; X < (x + 6) * s.z + s.ox; X++) if (s.data[(Y * s.w + X) * 4] === M.rim) s.put(X, Y, M.coat, 0, 0, -3)          // the sleeve lies on it in folds, its shadow falls here
    return at
  }
  if (bare) {
    if (square(what)) { const x = wrist[0] - elbow[0], y = wrist[1] - elbow[1], k = Math.hypot(x, y) || 1; open([x / k, y / k], [-y / k, x / k]) } else open(a, n)
    return at
  }
  function open(a, n) {
    if (what === "case" || what === "hang") { const m = Math.hypot(a[0] * .35, a[1]) || 1; a[0] *= .35 / m; a[1] /= m; if (Math.abs(a[0]) < .13) { a[0] = 0; a[1] = Math.sign(a[1]) } n[0] = -a[1]; n[1] = a[0] }          // an arm that hangs comes towards us, so its cuff lies nearly level
    const on = (u, w) => [end[0] + a[0] * u + n[0] * w, end[1] + a[1] * u + n[1] * w]
    s.group(() => { s.poly([on(-8, -7.4), on(1, -gape(what)), on(1, gape(what)), on(-8, 7.8)], M.coat, {puff: 5, lift: .4}); mouth(s, what, on(1, 0), a, n, wrist, gape(what), 2.2, hand); s.line([on(-7.6, -7.4), on(-7.6, 7.4)], 1, M.gold, {lift: -.8}); for (const w of [-4, 0, 4]) s.dot(...on(-5, w), M.gold, .8, 2, 2) })
    if (what === "case" || what === "hang") for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { if (s.data[(y * s.w + x) * 4] !== M.rim) continue; const p = (x - s.ox + .5) / s.z - end[0], q = (y - s.oy + .5) / s.z - end[1]; if (p * a[0] + q * a[1] < -7.4 && Math.abs(p * n[0] + q * n[1]) < 7) s.put(x, y, M.coat, 0, 0, -3) }          // the end of his sleeve and no bracelet: red before red has a dark line
  }
  if (!wears && atUs(what, elbow, wrist)) {                    // lifted off the arm of his chair, straight at us: the cuff is a flat ring that has stayed behind on the sleeve, and out of its dark comes the wrist, as wide as it goes into the back of the hand
    const [wx, wy] = wrist, {c, a, n} = hoop(wrist), arc = (r, u, d = 2.6) => Array.from({length: 13}, (_, i) => { const t = (i / 12 - .5) * Math.PI, p = u - d * Math.cos(t), q = r * Math.sin(t); return [c[0] + a[0] * p + n[0] * q, c[1] + a[1] * p + n[1] * q] })
    s.line(arc(5.4, -6.4), 2, M.coat, {lift: -4}); s.group(() => { s.poly([...arc(7.6, -5), ...arc(8.8, 0).reverse()], M.coat, {puff: 5, lift: .4}); s.poly([...arc(8.4, 0), ...arc(8.4, 0, -3).reverse()], M.dark, {flat: true, lift: -1}); s.line(arc(8.2, 0), 1.2, M.gold); const b = arc(8.2, -3); for (const i of [3, 6, 9]) s.dot(b[i][0] - 1, b[i][1] - .5, M.gold, .6, 2, 1) })
    const e = (u, w) => [c[0] + a[0] * u + n[0] * w, c[1] + a[1] * u + n[1] * w], top = [wx + 6, wy - 5], low = [wx - .4, wy + 5.6]
    s.stem = {
      draw() { s.poly([e(-.6, -6), e(-1.6, 0), e(-.6, 6.6), low, [wx + 4, wy + 6], [wx + 8, wy], top], M.pelt, {flat: true, lift: 0}); s.poly([e(1, -4.6), e(.6, 0), [wx + 3, wy], [wx + 6, wy - 3.4]], M.pelt, {flat: true, lift: 2}); s.poly([e(0, 4), e(-.6, 6.6), low, [wx + 1, wy + 3.4]], M.pelt, {flat: true, lift: -1.4}); s.line([e(.4, -5.6), e(-.4, 0), e(.4, 6)], 1.6, M.pelt, {lift: -5}) },
      after() { for (const [q, v] of [[-2, [wx + 5.4, wy - 1.6]], [1.4, [wx + 2.8, wy + 1.4]]]) s.line([e(1.4, q), v], 1, M.snout, {lift: -.6}); s.dot(...e(4.6, -4.4), M.snout, .6, 2, 2) }
    }
    return at
  }
  s.group(() => {                                        // the lace first, then the cuff turned back over it
    if (what !== "fist") s.poly([at(0, -6), at(4.6, -7), at(4, -4.4), at(6.6, -3.4), at(4.6, -1), at(7, 1), at(4.6, 2.6), at(5.6, 5), at(3, 5), at(0, 6)], M.lace, {flat: true, lift: 0})
    s.poly([at(-8, -7.4), at(1, -7), at(1.4, 7), at(-8, 7.8)], M.coat, {puff: 5, lift: .4})
    s.line([at(1, -7), at(1.4, 7)], 1.8, M.gold); s.line([at(-7.6, -7.4), at(-7.6, 7.4)], 1, M.gold, {lift: -.8})
    for (const w of [-4, 0, 4]) s.dot(...at(-4, w), M.gold, .8, 2, 2)
  })
  return at
}

// The hand on the arm of his chair: the arm comes towards us out of the ring of his cuff, so its lower edge lies under the wrist
function emerges(s, [x, y], [wx, wy]) {
  s.stem = {
    draw() { s.poly([[x - 6, y - 2.4], [x + 6, y - 2.4], [x + 6.6, y], [wx + 7.6, wy - 2.6], [wx + 7.6, wy - 1], [wx + 6.8, wy + 1], [wx - 6.6, wy + 1], [x - 6.6, y]], M.pelt, {flat: true, lift: 0}); s.poly([[x - 4.8, y - 1], [x + .6, y - 1], [wx + 1, wy + 1], [wx - 4.8, wy + 1]], M.pelt, {flat: true, lift: 2}); s.poly([[x + 4.4, y - 1], [x + 6, y - 1], [wx + 7.2, wy], [wx + 5, wy + 1]], M.pelt, {flat: true, lift: -1.4}); s.line([[x - 6, y - 2.4], [x, y - 3], [x + 6, y - 2.4]], 1.6, M.pelt, {lift: -5}) },
    after() { for (const [a, b] of [[-1.8, -2.4], [1.4, 1.8]]) s.line([[x + a, y], [wx + b, wy + 2]], 1, M.snout, {lift: -.6}); s.dot(wx + 4, wy - 2.4, M.snout, .6, 2, 2) }
  }
}

// Fingers: a list of lines out of the palm, each ending in a talon.
// His hands. Each one is built the same way: a wrist narrower than the hand, one palm, four knuckles in a row, a thumb that goes its own way and four fingers with two bends,
// none as long as the next. A finger is five points thick, the little one four, and the claw is what it ends in. Everything is measured from the end of the cuff, right and down.
// over: this arm is drawn turned over, so the hand has to be as well.
export function hand(s, X, Y, over, roll = 0) {          // roll: how many degrees it's turned at the wrist, upwards
  if (glove) return (glove.crush ? crushed : glove.what === "lift" ? flipped : gloved)(s, X, Y, over, roll || glove.roll || 0, glove)
  if (steel) return iron(s, X, Y, over, roll, steel)
  const C = Math.cos(roll * Math.PI / 180), S = Math.sin(roll * Math.PI / 180), R = p => roll ? p.map(([x, y]) => [x * C - y * S, x * S + y * C]) : p, z = s.z, X0 = Math.round(X * z), Y0 = Math.round(Y * z), T = p => R(p).map(([x, y]) => [over ? X - x : X + x, Y + y]), put = (x, y, m, l) => s.put((over ? X0 - x - 1 : X0 + x) + s.ox, Y0 + y + s.oy, m, 0, 0, l)
  return {spot: (u, v, m, l) => { const [[a, b]] = R([[u, v]]); put(Math.round(a * z), Math.round(b * z), m, l) }, plane: (p, lift = 0) => s.poly(T(p), M.pelt, {flat: true, lift}), knuckle: (u, v) => { let [[x, y]] = R([[u, v]]); x *= z; y *= z; for (let i = 0; i < 6; i++) put(Math.round(x) - 2 + i % 3, Math.round(y) + (i > 2 ? 1 : 0), M.pelt, 2) }, seam: p => s.line(T(p), 1, M.pelt, {lift: -5}),
    // way: knuckle, bends, the last one is where the claw begins, then its tip. Set row by row (or across: column by column), so that it keeps its thickness
    finger(way, w, {across = false, claw = true, round = false, line = null} = {}) {          // line: a lighter one down its left side, where a hand is small and dark on dark
      if (z !== 1) { way = way.map(p => p.map(v => v * z)); w = Math.round(w * z) }
      if (roll) { way = R(way); const [x, y] = way[0], [u, v] = way.at(-1); across = Math.abs(u - x) > Math.abs(v - y) }
      const A = across ? 0 : 1, C = 1 - A, n = way.length, a0 = way[0][A], a1 = way[claw ? n - 2 : n - 1][A], d = Math.sign(a1 - a0) || -1, dot = (a, c, m, l) => (across ? put(a, c, m, l) : put(c, a, m, l)), bends = way.slice(1, claw ? n - 2 : n - 1).map(p => Math.round(p[A]))
      const mid = a => { let i = 0; while (i < n - 2 && (a - way[i + 1][A]) * d > 0) i++; const p = way[i], q = way[i + 1], k = (a - p[A]) / (q[A] - p[A] || 1); return p[C] + (q[C] - p[C]) * k }, len = Math.abs(a1 - a0)
      for (let e = 0; e <= len; e++) { const a = Math.round(a0 + d * e), left = len - e, thin = w > 5 && left < 5 ? 1 : 0, l = Math.round(mid(a) - w / 2) + (w > 5 && left < 2 ? 1 : 0), cut = claw ? (round && e < 1 ? 1 : 0) : left < 1 ? 1 : 0; for (let i = cut; i < w - thin - cut; i++) line && i === 0 && e > 0 ? dot(a, l + i, M.snout, bends.includes(a) ? line - 1 : line) : dot(a, l + i, M.pelt, i === 0 && e > 1 && !bends.includes(a) ? 2 : i === w - 1 ? -1.4 : 0) }
      if (!claw) return; const tip = way[n - 1], root = mid(a1), long = Math.abs(tip[A] - a1); for (let j = 1; j <= long; j++) { const c = [3, 3, 2, 2, 1, 1][Math.min(5, Math.floor((j - 1) * 6 / long))], l = Math.round(root + (tip[C] - root) * (j / long) ** 1.5 - c / 2); for (let i = 0; i < c; i++) dot(Math.round(a1 + d * j), l + i, M.claw, i === c - 1 && c > 1 ? -1 : j === 1 ? -.6 : 1) }
    }}
}
// Under the book. The heel stands up on one side, the knuckles on the other, and in the hollow between them its back lies two points deep. shut: the same hand, closed round it,
// loose: how many of its claws have let go already. half: the fingers go along with the covers, 0 is open, .66 is the last moment before it's shut
// leaf: how far a leaf is on its way, from right to left, and it's the claw of the thumb that draws it over; the first finger gets out of its way
const DRAWS = [[0, [[9, 0], [3.8, -7], [2.6, -13], [4.8, -20]]], [.12, [[9, 0], [12.4, -8.4], [16.6, -14.6], [24, -21]]], [.3, [[9, 0], [11.6, -9], [15.4, -15.6], [22.4, -23.6]]], [.5, [[9, 0], [10, -9], [12.8, -16.4], [18.6, -24.6]]], [.72, [[9, 0], [7, -9], [8, -16.4], [12.6, -25]]], [.88, [[9, 0], [5, -8], [4.4, -14.6], [7.6, -22]]], [1, [[9, 0], [3.8, -7], [2.6, -13], [4.8, -20]]]]
const draws = v => { let i = 1; while (i < DRAWS.length - 1 && DRAWS[i][0] < v) i++; const [a, p] = DRAWS[i - 1], [b, q] = DRAWS[i], k = Math.max(0, Math.min(1, (v - a) / (b - a))); return p.map(([x, y], j) => [x + (q[j][0] - x) * k, y + (q[j][1] - y) * k]) }
function carries(s, shut, [x, y], {half = 0, loose = 0, leaf = 0} = {}) {
  const h = hand(s, Math.round(x) + 3, Math.round(y) + 1, true), wrist = [[1, -3.4], [4.4, -3.6], [6, -7], [10, -7.4], [12, -5], [15, -4], [18, -4.6]], under = [[34, 11.6], [25, 11.4], [16, 9], [9, 5.6], [5.4, 1.6], [1, 1.6]], dark = [[1, .4], [5.6, .4], [9.6, 3.8], [16.6, 7], [25, 9.4], [33, 9.6]]
  solid(s, 0, () => {
    if (shut) {
      h.plane([...wrist, [22, -4.4], [27, -5], [30.4, -9], [31, -27], [37, -27], [40.4, -23], [42, -14], [42, -5], [39.6, 5], ...under]); h.plane([...dark, [39, 3], [41.4, -4], [39.6, 5], ...under], -1.4); h.plane([[5, -1.6], [7, -5], [10, -5], [12, -2.4], [9, 1], [5.6, .6]], 2)
      for (const [i, [f, w]] of [[[[37, -25], [34.6, -25.4], [32.6, -24], [26.4, -20.6]], 5], [[[40, -19], [36.4, -19.6], [33.4, -18.8], [24.6, -17]], 5], [[[40, -13], [36.4, -12], [33, -12.8], [25.2, -14.6]], 5], [[[37, -7], [34.4, -5.6], [31.6, -7], [26.8, -10.4]], 4]].entries()) h.finger(i < loose ? f.map(([a, b], k) => [a + [0, .6, 1.6, 4.6][k], b + [0, -1, -2.4, -4][k]]) : f, w, {across: true}); for (const [a, b] of [[-22.6, -22], [-16, -16], [-9.6, -10]]) h.seam([[32, a], [39, b]]);          // all four press towards one point
       for (const p of [[38, -25], [40, -19], [40, -13], [38, -7]]) h.knuckle(...p)
      h.finger([[8.4, 1], [4, -7], [2.6, -12.6], [4.6, -19]], 8); h.wing?.([20, 3], [[36, -23], [38.6, -17], [38.6, -11], [36.4, -5]].map(p => [p, [p[0] - 2, p[1] - 1]]), {caps: false})
    } else {
      const q = Math.min(1, half / .66), go = (a, b) => a.map((p, i) => p.map((v, j) => v + (b[i][j] - v) * q))
      const F = [[[[20, 0], [20.8, -6], [22.8, -12], [21, -18]], [[23, -1], [25.6, -9], [26, -15.6], [22, -21.6]]], [[[26, 2], [28.4, -6], [31.4, -14], [29.4, -20]], [[28.6, 1], [32.4, -8], [32.8, -16.4], [27.6, -22.6]]], [[[31.8, 4], [35.4, -4], [38.4, -10], [36, -16.6]], [[33.8, 3], [38.4, -5], [38.6, -12.4], [32.8, -17.6]]], [[[36.8, 7], [41, 0], [43, -7], [40.4, -13.4]], [[37.8, 6], [42.6, -1], [42.4, -7.6], [36.8, -11.6]]]].map(([a, b]) => go(a, b)); if (leaf) { const k = Math.min(1, leaf / .1, (1 - leaf) / .1); F[0] = F[0].map(([a, b], i) => [a + [0, .6, .6, 2.4][i] * k, b + [0, 1.6, 4.6, 8][i] * k]) }
      h.plane([...wrist, ...go([[19, -2], [23, .4], [29, 2.4], [34, 5], [38.4, 6], [38, 9]], [[19, -3], [24, -1.6], [30, .4], [35, 3], [39.6, 5], [38.6, 9]]), ...under]); h.plane([...dark, [38.4, 6.8], [38, 9], ...under], -1.4); h.plane([[5, -1.6], [7, -5], [10, -5], [12, -2.4], [9, 1], [5.6, .6]], 2)
      F.forEach((f, i) => h.finger(f, i === 3 ? 4 : 5)); for (const [[u, v]] of F) h.knuckle(u, v + 1); h.finger(draws(leaf), 6, {light: 1}); h.wing?.([12.4, 4.6], [[20.8, 1.4], [27, 3.4], [32.8, 5.6], [37.4, 8.6]].map(([a, b], i) => [[a, b], [a + 1.4, b - 5]]), {w: 2.6, skin: false})
    }
  }, {floor: shut ? 1e9 : Math.round(y) - 4 + s.oy, up: shut, hard: shut && [Math.round(x) + 3 - 35 + s.ox, Math.round(x) + 3 - 8 + s.ox, Math.round(y) + 4 + s.oy]})
}
// The shut book hanging from his hand like a case: the hand comes from above with its back to us, the four fingers go over the cover, the thumb is behind it
function clamps(s, [x, y], loose = 0) {          // loose: how many fingers haven't closed yet
  const h = hand(s, Math.round(x), Math.round(y), false)
  solid(s, 1, () => {
    h.plane([[-4.6, 2], [4.6, 2], [7, 3.4], [11, 5], [13.6, 8], [13, 11], [8, 11.4], [3, 12], [-3, 12], [-9, 11.4], [-11, 8.4], [-11, 6.4], [-8, 4.4]]); h.plane([[-3.6, 2.6], [3, 2.6], [5, 4.6], [4, 6], [-.6, 6.4], [-6.6, 6.4], [-6.4, 5.2]], 2); h.plane([[7, 3.4], [11, 5], [13.6, 8], [13, 11], [10.8, 8], [7.6, 6]], -1.4)
    const F = [[[-7.6, 8.6], [-8.6, 13.4], [-8.2, 17.6], [-6.8, 23]], [[-1.4, 9], [-1.8, 15], [-1.4, 19.6], [-.2, 25.6]], [[4.6, 8.8], [5, 14.2], [5.2, 18.6], [6, 24.4]], [[10.4, 8], [11.6, 12], [11.6, 15.4], [11.4, 20.4]]].map((f, i) => (i < 4 - loose ? f : f.map(([a, b], k) => [a + [0, .4, .8, 1.6][k], b - [0, .6, 2.6, 6][k]])))
    F.forEach((f, i) => h.finger(f, i === 3 ? 4 : 5, {line: .1})); for (const [[u, v], [p, q]] of F) { h.knuckle(u, v - .6); h.knuckle(p, q) }
  }, {floor: Math.round((y + 8) * s.z) + s.oy, open: 2, hard: [Math.round((x - 6) * s.z) + s.ox, Math.round((x + 6) * s.z) + s.ox, Math.round((y + 4) * s.z) + s.oy]})
}
// The other hand on a leaf: thumb and first finger have it from the side, in front of its glow, the other three are folded away
function pinches(s, [x, y]) {
  const h = hand(s, Math.round(x), Math.round(y), false)
  solid(s, 1, () => {
    for (const [f, w] of [[[[4, -14], [6.4, -18], [5.4, -22], [1, -23]], 4], [[[.4, -16], [1.6, -22], [-1, -26], [-5, -26]], 5]]) h.finger(f.slice(0, 3), w, {claw: false})                    // folded away
    h.plane([[3, -3.4], [-3, 2.6], [-6.4, 0], [-8, -5], [-8.6, -11], [-7, -16], [-2, -19], [4, -18], [7, -13], [4.6, -7]]); h.plane([[-6, -13], [-3, -16.6], [2, -16], [4, -12], [0, -6], [-4, -6]], 2); h.plane([[3, -3.4], [-3, 2.6], [-4.4, 1.6], [1, -5], [4.4, -12.6], [7, -13], [4.6, -7]], -1.4)
    h.finger([[-4, -14], [-9, -19], [-14, -20.4], [-20, -18]], 5, {across: true}); h.finger([[-3, -4], [-9, -9], [-14, -11], [-20, -12.6]], 5, {across: true}); h.seam([[-2, -16], [-8, -21]]); h.seam([[-8, -5.6], [-7.6, -13]])
    for (const p of [[-5, -15], [0, -18], [5, -16], [-9.4, -18.4], [-9.4, -8.6]]) h.knuckle(...p); h.wing?.([-.6, -8], [[[-4.4, -14.6], [-9, -19]], [[.4, -16.4], [1.6, -22]], [[4, -14.4], [6.4, -18]]])
  }, {rim: -1, up: true})
}
// On its way from the chair to the page: the forearm swings and the hand hangs after it, its fingers opening
function swings(s, [x, y], roll, lit = 0, bent = 0) {          // lit: he means it, and the light catches its edge. bent: one finger is bent a little, as in every hand that isn't a glove
  const was = lit ? s.data.slice() : null
  const h = hand(s, Math.round(x), Math.round(y), false, roll), own = s.stem
  solid(s, 1, () => {
    h.finger([[-3, 9], [-4.4, 14], [-6, 18], [-9, 23]], 4); h.finger([[-6.4, 10], [-9, 15.6], [-11.6, 20], [-15.6, 26]], 5)
    h.plane([...(own ? [[.8, -4], [.8, 4.4], [-1.8, 9], [-4.6, 12.4]] : [[3, -3.6], [4.4, 3], [2, 8], [-2, 12]]), [-8, 13], [-13, 10], [-16, 5], [-14, -1], [-8, -5], [own ? -4 : -2, -6]]); h.plane([[-1, -3.4], [-8, -2.6], [-12.4, 1], [-12, 6], [-7, 8.6], [own ? -3 : -2, 5]], 2); h.plane(own ? [[.8, 1], [.8, 4.4], [-1.8, 9], [-4.6, 12], [-3, 4]] : [[3, -3.6], [4.4, 3], [2, 8], [-1, 11], [0, 3]], -1.4)
    h.finger(bent ? [[-10, 8], [-14.4, 12.6], [-16.6, 16], [-16, 21.4]] : [[-10, 8], [-14, 13], [-17.6, 17], [-22.6, 22]], 5); h.finger([[-13, 3], [-18, 6], [-22.6, 9.6], [-28, 14]], 5, {across: true}); h.finger([[-8, -3.4], [-13, -7], [-17.6, -8], [-23.4, -6.4]], 5, {across: true})
    for (const p of [[-13, 2.6], [-10.4, 8], [-6, 10], [-18, 5.6], [-13, -7]]) h.knuckle(...p); h.seam([[-12, 6], [-7, 2]]); h.seam([[-8, 9], [-5, 4]])
  }, {up: true}); if (lit) for (let i = 0, d = s.data; i < d.length; i += 4) if (d[i] && (d[i] !== was[i] || d[i + 3] !== was[i + 3])) d[i + 3] = Math.min(255, d[i + 3] + Math.round(16 * lit * (d[i] === M.pelt ? .7 : 1)))
}
// Flat on the shut book in his lap, the knuckles at the edge of the cover. His claws come down between the signs: he's holding them shut
// up: how many of its claws are still in the air; they come down one by one, the little one first
function rests(s, [x, y], up = 0) {
  const h = hand(s, Math.round(x), Math.round(y), true)
  solid(s, 0, () => {
    h.finger([[34, -2], [40, 0], [44, 2], [48, 5]], 5, {across: true})
    h.plane([[0, -4], [6, -5.4], [16, -6.4], [27, -6], [35, -3], [39.6, 2], [39, 6], [28, 7], [14, 7], [3, 6], [0, 3]]); h.plane([[5, -3.4], [15, -4.4], [26, -4], [32, -1], [27, 1.6], [16, 1.4], [7, .6]], 2)
    const F = [[[6.4, 3], [5.4, 6], [5.4, 9], [5.8, 15]], [[15.6, 3], [15.4, 7], [15.6, 11], [16, 17]], [[25.6, 3], [26, 7], [26, 11], [25.8, 17]], [[34.6, 3], [36, 6], [36, 10], [35.4, 16]]].map((f, i) => (i < 4 - up ? f : f.map(([a, b], k) => [a + [0, .6, 1.4, 2.4][k], b - [0, .6, 2.4, 5][k]])))
    F.forEach((f, i) => h.finger(f, i ? 5 : 4)); for (const [[u, v]] of F) h.knuckle(u, v); for (const p of [[[10.6, 6], [11.4, 1]], [[20.6, 6], [21, 1]], [[31, 6], [30, 1]]]) h.seam(p); h.wing?.([17, -3], F)
  })
}
// His hands crossed on the shut book. over: the one that lies across the other and wears the ring; the other one lies below it, and only its fingers come out from under it. up: how many of its claws are still in the air
function crosses(s, [x, y], over, up = 0) {
  const h = hand(s, Math.round(x), Math.round(y), true), F = over ? [[[17, -5.4], [24, -7], [29, -6], [35, -1.4]], [[18.6, -.6], [26.4, -1.6], [32, 0], [38.4, 5]], [[18.4, 4.2], [25.6, 3.6], [30.6, 5.4], [36, 10.4]], [[16, 8.6], [22, 8.8], [26, 10.4], [30, 15]]] : [[[18, -4], [24, -4.6], [29, -3], [34, 1.6]], [[18.6, .8], [26, .6], [31.6, 2.6], [37, 7.6]], [[18, 5.6], [25, 5.8], [30, 7.8], [34.6, 13]], [[15.6, 9.6], [21, 10.4], [25, 12.4], [28.6, 17]]]
  solid(s, 0, () => {
    h.finger([[6, -6], [11, -11], [16, -12.6], [22, -10.6]], 5, {across: true})
    h.plane([[0, -4.6], [5, -7], [12, -9], [18, -8], [21, -3], [21, 5], [18, 10.6], [11, 10.4], [5, 7.4], [0, 4.6]]); h.plane([[3.6, -4.8], [11, -7], [17, -6], [18.4, -1.4], [13, 1], [5, 0]], 2); h.plane([[0, 2], [6, 4.4], [12, 7], [20, 6], [18, 10.6], [11, 10.4], [5, 7.4], [0, 4.6]], -1.4)
    F.forEach((f, i) => h.finger(i < 4 - up ? f : f.map(([a, b], k) => [a - [0, 0, 1, 2][k], b - [0, 1, 3, 7][k]]), i === 3 ? 4 : 5, {across: true})); for (const [[u, v], [p, q]] of F) { h.knuckle(u, v); h.knuckle(p, q) }
  }, {up: true, rim: over ? -.6 : -1.8})
}
// On the arm of his chair: the back of the hand comes towards us, the fingers hang over its edge. tap: the one that is up just now
function lies(s, [x, y], tap, wide) {
  const h = hand(s, Math.round(x), Math.round(y), false)
  solid(s, 1, () => {
    h.finger([[-6, 4], [-9.6, 7], [-11, 11], [-10, 17]], 5); h.plane([[-6, -1], [6, -1], [8, 3], [9, 7], [6, 9], [-4, 9], [-7, 6.4], [-7, 2]]); h.plane([[-4.6, .4], [3.6, 0], [6, 3], [5.4, 5], [2, 4.4], [-3, 5.6], [-5.4, 4]], 2); h.plane([[8, 3], [9, 7], [6, 9], [6.6, 5]], -1.4)
    const F = [[[-4.6, 7], [-5.6, 12], [-5.2, 16], [-3.6, 23]], [[.8, 8], [1, 14], [1.2, 19], [2.4, 26]], [[6.2, 8], [7.4, 13], [7.4, 17.6], [8, 24.6]], [[10, 6], [12.6, 10], [12.6, 14], [12, 20.4]]]
    F.forEach((f, i) => f.forEach((p, k) => { p[0] += wide * (i - 1.2) * k * .55; p[1] -= (i === tap ? k * 1.4 : 0) + wide * k * [.8, 0, .3, 1.4][i] })); F.forEach((f, i) => h.finger(f, i === 3 ? 4 : 5)); for (const [[u, v], [p, q]] of F) { h.knuckle(u, v + 1); h.knuckle(p, q) } h.wing?.([.6, 1.6], F, {size: 5})
  }, {floor: Math.round((y + 8) * s.z) + s.oy, open: true})
}
// Held out for the bat, as one does for a falcon: the arm carries it, the hand only hangs from the wrist
function perches(s, [x, y]) {
  const h = hand(s, Math.round(x) + 2, Math.round(y) - 1, false), own = s.stem
  solid(s, 1, () => {
    h.finger([[3.4, 1], [1.4, 6.6], [1.8, 10.6], [5, 17]], 5)
    h.plane([...(own ? [[1, -3.4], [2.6, -5.6], [5, -6.6]] : [[-1, -3.4], [3, -5]]), [8, -7], [13, -6.6], [18, -3.4], [21.6, 1], [23.4, 5], [21, 8], [14, 8.4], [8, 7.4], [3, own ? 6 : 5.4], [own ? 1 : -1, own ? 4 : 2.6]]); h.plane([[3, -3.4], [8, -5.4], [12.6, -4.8], [16.8, -2], [18.6, 1.6], [13, 2.6], [7, 2], [3, .6]], 2); if (!own) h.plane([[-1, -3.4], [2.4, -4.6], [2.4, 4.6], [-1, 2.6]], -1.4)
    const F = [[[7.4, 4.6], [6.8, 11], [7.2, 16], [9.6, 23]], [[13.4, 5], [14, 13], [14.4, 18.6], [16.6, 26]], [[19, 4], [20.6, 11.4], [20.8, 16.4], [22, 23.6]], [[22.4, 2.4], [26, 7.4], [26.6, 11.6], [25.6, 18]]]
    F.forEach((f, i) => h.finger(f, i === 3 ? 4 : 5)); for (const [[u, v], [p, q]] of F) { h.knuckle(u, v); h.knuckle(p, q) } for (const p of [[[10, 9], [10.4, 3.4]], [[16.6, 9], [16.4, 3.4]], [[22.6, 10], [21, 4]]]) h.seam(p)
  }, {floor: Math.round(y) + 6 + s.oy, open: true})
}
// Half way up from the chair: the elbow still lies on the wood, the forearm has come up, and the hand hangs from it, its fingers close together
function lifts(s, [x, y]) {
  const h = hand(s, Math.round(x), Math.round(y), false), own = s.stem
  solid(s, 1, () => {
    h.finger([own ? [.6, 5] : [-2, 3], [own ? -4.4 : -5.4, own ? 8.4 : 7.4], [-6.2, 11.4], [-4, 17]], 5)
    h.plane([...(own ? [[2.6, -3.6]] : [[-4, -2], [0, -4.6]]), [6, -5], [11, -3], [14.6, 1], [15.6, 5.4], [13, 8.6], [5, 9], ...(own ? [[0, 7.6], [-1, 4.6]] : [[-1, 7.6], [-4, 4]])]); h.plane([[own ? 2 : -1, -2.6], [5, -3.4], [9.6, -1.4], [12, 2], [9, 3.4], [2, 3.4], [own ? 1 : -1.6, 2]], 2); h.plane([[14.6, 1], [15.6, 5.4], [13, 8.6], [12.6, 4.6]], -1.4)
    const F = [[[1, 6], [.4, 11.6], [.8, 16], [2.6, 22.6]], [[6.4, 6.6], [6.8, 13.4], [7.2, 18.4], [8.8, 25.4]], [[11.6, 6], [13, 12.6], [13, 17], [14, 23.6]], [[15, 4.4], [18, 9], [18.2, 13], [17.4, 19]]]
    F.forEach((f, i) => h.finger(f, i === 3 ? 4 : 5)); for (const [[u, v], [p, q]] of F) { h.knuckle(u, v + 1); h.knuckle(p, q) }
  }, {floor: Math.round((y + 7) * s.z) + s.oy, open: true})
}
// Half way up to his head: it turns over, and for a moment one sees it from its narrow side, the thumb on top, the fingers loose and pointing at his neck
function turns(s, [x, y], roll) {
  const h = hand(s, Math.round(x), Math.round(y), false, roll), own = s.stem
  solid(s, 1, () => {
    h.finger([[-3, -6], [-7.6, -12], [-12, -15], [-17.4, -15.6]], 5, {across: true})
    h.plane([...(own ? [[-1, -3.6], [-1, 3.6], [-2.4, 7.2]] : [[3, -3.6], [3.6, 3], [0, 6.6]]), [-6, 8.4], [-12, 7], [-15.4, 3], [-15.6, -3], [-12.4, -8], [-7, -9], [own ? -2.6 : -1, own ? -7.4 : -6.6]]); h.plane([[own ? -2.4 : 0, -4.8], [-7, -7], [-11.6, -5.8], [-13.6, -1.6], [-9, 1], [own ? -2.6 : -2, -.4]], 2); h.plane([...(own ? [[-1, 2.4], [-2.4, 7.2]] : [[3.6, 3], [0, 6.6]]), [-6, 8.4], [-12, 7], [-13.6, 4.4], [-6, 5], [own ? -1.4 : 0, 3]], -1.4)
    const F = [[[-13, -6], [-19.6, -9.6], [-23.6, -9.4], [-28.4, -6.6]], [[-15, -1.4], [-21.8, -3.6], [-26, -2.6], [-30.6, .8]], [[-14, 3], [-20.4, 2.6], [-24, 4.4], [-28, 8.4]], [[-10.8, 6.6], [-16, 8], [-18.8, 10.4], [-21.4, 14.6]]]
    F.forEach((f, i) => h.finger(f, i === 3 ? 4 : 5, {across: true})); for (const [[u, v], [p, q]] of F) { h.knuckle(u, v); h.knuckle(p, q) }
  }, {up: true})
}
// Up behind an ear, and scratching: four crooked fingers in the fur, we see the back of the hand. k: 0 to 1, how far they've pulled the fur down towards the wrist
function scratches(s, [x, y], k) {
  const h = hand(s, Math.round(x), Math.round(y), false), o = (p, i) => p.map(([a, b], j) => [a + (j > 1 ? 1.4 * k * (j - 1) : 0), b + (j ? 1.5 * k * j : 0) + (i % 2 ? .6 * k : 0)])
  const F = [[[-6, -9.6], [-9.4, -15.6], [-11, -20], [-12.6, -26]], [[-2.6, -13], [-4.6, -20.6], [-5.8, -25.4], [-7.6, -31.4]], [[2, -14], [1.6, -22], [.4, -27], [-1.6, -33]], [[6.4, -12], [7.4, -19], [6.4, -24], [4, -30]]]
  solid(s, 1, () => {
    h.finger([[-3, -3], [-8.6, -4.4], [-12.6, -7.4], [-17, -12]], 5)
    h.plane([[-4, 2], [-5, -3], [-8.4, -7.6], [-6.4, -12.4], [-1, -15], [4.4, -15], [8.6, -11.6], [9, -5], [6.6, 0], [3, 2.6]]); h.plane([[-5.4, -8.6], [-3, -12], [2, -13], [5.4, -10.6], [4, -5], [-1, -3.4]], 2); h.plane([[-4, 2], [-4, -2], [2, -1.6], [8, -4], [6.6, 0], [3, 2.6]], -1.4)
    F.forEach((f, i) => h.finger(o(f, i), i === 3 ? 4 : 5)); for (const f of F) { const [a, b] = o(f, F.indexOf(f)); h.knuckle(...a); h.knuckle(...b) }
  }, {floor: Math.round(y) - 12 + s.oy, up: true})
}
// The turn, from the back of the hand to its palm: the forearm stands, and we see the hand on edge, the little finger towards us, the others behind it, one a little higher than the next
function edges(s, [x, y]) {
  const h = hand(s, Math.round(x), Math.round(y), false)
  solid(s, 1, () => {
    h.finger([[-3, -6], [-8, -11], [-9.6, -16], [-7.4, -22.6]], 6); h.finger([[.6, -12], [-.4, -20], [-2.4, -26], [-7, -31]], 5); h.finger([[4.4, -13], [5, -21.6], [3.4, -27.6], [-1, -33]], 5)
    h.plane([[-3, 1.4], [-4.4, -3], [-4.4, -9], [-1.4, -14], [4, -16], [9.4, -14], [11.4, -9], [10.4, -3], [7, .6], [3, 2.4]]); h.plane([[1, -13], [4.4, -14.4], [8, -12.6], [9, -8], [6.6, -3], [2.6, -4], [.6, -9]], 2); h.plane([[-3, 1.4], [-4.4, -3], [-3, -5], [2, -1.4], [8.4, -1.6], [7, .6], [3, 2.4]], -1.4)
    h.finger([[7.4, -11], [9, -18], [8.4, -23], [4.8, -28.6]], 5); h.finger([[9.6, -7], [12.6, -13], [12.6, -17.4], [10, -23]], 4); for (const p of [[7, -11], [9.4, -7.4], [9, -18], [12.6, -13]]) h.knuckle(...p)
  }, {floor: Math.round(y) - 12 + s.oy, up: true})
}
// The one that carried the book on its way out from under it: on edge, the thumb on top, the back of the hand towards us
function slides(s, [x, y]) {
  const h = hand(s, Math.round(x), Math.round(y), true), own = s.stem
  solid(s, 0, () => {
    h.finger([[7, -5], [11.6, -10.6], [16.6, -12.4], [23, -10.4]], 6, {across: true})
    h.plane([...(own ? [[2, -3.6], [3.4, -6.6], [6, -7.6]] : [[0, -4], [5, -6.4]]), [13, -8.4], [20, -7.6], [23.4, -4], [23.6, 3], [20.6, 8], [13, 8.4], ...(own ? [[6, 7], [3.6, 6], [2, 3.6]] : [[5, 5.6], [0, 3.6]])]); h.plane([[4, -4.6], [13, -6.6], [19.6, -5.4], [21.4, -1.4], [15, .4], [6, -.6]], 2); h.plane([[own ? 2 : 0, own ? 2.4 : 1.4], [6, 3.4], [14, 5.8], [22.6, 5], [20.6, 8], [13, 8.4], ...(own ? [[6, 7], [3.6, 6]] : [[5, 5.6], [0, 3.6]])], -1.4)
    const F = [[[19, -5.4], [26, -6.6], [31.4, -5], [38, -1.6]], [[20.6, -.8], [28.4, -1.2], [34.4, 1], [40.6, 4.6]], [[20, 4], [27.4, 4.2], [32.6, 6], [38.4, 9.4]], [[17.4, 7.6], [23.6, 8.8], [28, 10.4], [33, 13.4]]]
    F.forEach((f, i) => h.finger(f, i === 3 ? 4 : 5, {across: true})); for (const [[u, v], [p, q]] of F) { h.knuckle(u, v); h.knuckle(p, q) }
  }, {up: true})
}
// Round the staff, held out to the side: its palm looks at us, the shaft lies in it, and the four fingers come round from behind, over the front and back towards the palm. The thumb closes the ring from above
function grips(s, [x, y], loose = 0) {          // loose: his fingers come off it, 1 half, 2 stretched out
  const h = hand(s, Math.round(x), Math.round(y), false), own = s.stem
  solid(s, 1, () => {
    h.plane([...(own ? [[1, -4.2], [1.8, -8]] : [[-3, -4.6], [2, -8]]), [8, -9.4], [16, -8], [19.6, -4], [20, 4], [18, 11], [11, 13], [4, 11], ...(own ? [[1.8, 9], [1, 4.2]] : [[-3, 5]])], -1.4); h.plane([[own ? 1 : -3, -4], [2, -7.4], [6, -7], [6, 6], [2, 8], [own ? 1 : -3, own ? 4 : 4.6]]); h.plane([[own ? 1.6 : -1.4, -3.4], [2.4, -5.8], [4.4, -4], [3.4, 2], [own ? 1.6 : 0, 2.6]], 2)
    const F = [[[20, -5.4], [15, -6.6], [9.4, -5.6], [4, -2.2]], [[21, .2], [15.6, -.8], [9.6, .2], [4, 3.4]], [[20.4, 5.8], [15, 5], [9.6, 5.8], [4.6, 9]], [[18, 10.8], [13.6, 10.2], [9, 10.8], [5, 13.6]]]
    if (loose) for (const [i, f] of F.entries()) { const [u, v] = f[0], d = (i - 1.5) * (loose > 1 ? 1.4 : .4); (loose > 1 ? [[5.5, -1.2], [10, -1.4], [14.4, .4]] : [[5, -1.4], [6.4, 2], [2.6, 4.2]]).forEach(([p, q], n) => { f[n + 1] = [u + p - (i === 3 ? n + 1 : 0), v + q + d * (n + 1) * .6] }) }
    F.forEach((f, i) => h.finger(f, i === 3 ? 4 : 5, {across: true})); for (const [[u, v], [p, q]] of F) { h.knuckle(u - 1.6, v); h.knuckle(p, q) }
    h.finger(loose ? [[0, -6], [4, -12], [8, -16], [loose > 1 ? 11 : 14, loose > 1 ? -21 : -18]] : [[own ? 2 : 0, -6], [5, -11], [10, -13], [16.6, -12.4]], 5, {across: true}); h.knuckle(5.4, -11)
  }, {up: true})
}
// Held up with its back to us, for what comes to sit on it. Four ways to hold it, and everything between two that are next to each other: -1 shown, its fingers a little apart; 0 thrown open and stiff; 1 cramped like a talon; 2 a fist.
// Each way: first finger, middle, third, little one, thumb. out: the third finger is stretched, whatever the others do; it's the one that wears the ring
const PALM = [[-4.4, 3], [-5, -2], [-8.4, -7.6], [-10.6, -13], [-9, -16], [-3.4, -18.6], [3, -19.4], [9, -17.4], [11, -12], [9, -5.4], [5, -.6], [4.4, 3]]
const PLATE = [[-8, 3], [-8.2, -2], [-10.2, -7.6], ...PALM.slice(3, 9), [9.4, -5.4], [6, -.6], [5.2, 3]]          // the same in steel: a wrist in steel isn't as thin as his own
const WAYS = [[[[8.8, -16], [11.4, -24], [12.6, -30], [13, -36.6]], [[2.8, -18], [3.8, -27.6], [4, -34.6], [3.4, -41.6]], [[-3.4, -17.4], [-5, -26.6], [-6.2, -33], [-8, -39.6]], [[-8.8, -14], [-13, -20.6], [-15.4, -25.6], [-18.6, -31]], [[8, -6], [13.6, -11], [17, -16], [19, -22.6]]],
  [[[8.8, -16], [14, -23], [17, -28.6], [21, -35]], [[2.8, -18], [4.6, -27], [5.6, -33.6], [7.4, -41]], [[-3.4, -17.4], [-6.6, -26], [-8.6, -32], [-11, -39]], [[-8.8, -14], [-14.6, -19.6], [-18.6, -23.4], [-24, -27.4]], [[8, -7], [14.6, -10.6], [19.6, -12.6], [26, -12]]],
  [[[8.8, -15.6], [13.6, -22], [12.8, -27], [8.6, -31.6]], [[2.8, -17.6], [4.4, -26.4], [2.8, -31], [-1.4, -35.4]], [[-3.4, -17], [-6, -25.4], [-9, -29], [-13.6, -31.6]], [[-8.8, -13.6], [-14.4, -18], [-18.4, -19.4], [-23.4, -18.4]], [[8, -7], [14, -12], [16, -17], [13.4, -23]]],
  [[[8.4, -14], [9.6, -23], [9.4, -23.6], [9, -23]], [[2.8, -16], [3.4, -25.6], [3.2, -26.4], [3, -26]], [[-3, -17], [-3, -25], [-3, -25.6], [-3, -25]], [[-8.6, -13], [-9, -21.6], [-9, -22], [-9, -21.6]], [[8.6, -4], [14.4, -9], [14.6, -14.6], [10, -19]]]]
const CLAWED = WAYS.map((w, i) => i === 2 ? [w[0], w[1], w[2], [[-8.8, -13.6], [-13.8, -19], [-15.4, -23.6], [-14, -28]], w[4]] : w)          // with the gauntlet on the little finger curls like the others: stretched away it would be a spike in his neighbour's snout
const cramped = (how, out = 0, WAY = WAYS) => { const h = Math.max(0, Math.min(3, how + 1)), i = Math.min(2, Math.floor(h)), k = h - i, at = (a, b, k) => a.map((p, n) => p.map((v, m) => v + (b[n][m] - v) * k)); return WAY[i].map((f, j) => { const w = at(f, WAY[i + 1][j], k); return j === 2 && out ? at(w, WAY[0][2], out) : w }) }
// Where on his hand the ring sits, from his wrist, and how the finger leans there. In the picture his arm is turned over, so x goes to the other side
const WORN = {across: [-22, 4, 262], rests: [-15.6, 5.4, 180], lie: [6.8, 10.6, 174], hang: [6.8, 11.6, 174], press: [6.8, 10.6, 174], swing: [-7.8, 13, 205], lift: [12.3, 9.6, 170], push: [18.6, 4, 90], pinch: [3, -17, 0], edge: [8.6, -15, 0], case: [4.8, 12, 176]}          // in the other ways he holds that hand
export function ringAt({wrist: [x, y], what, how = 0, out = 0, roll = 0, turns = 0, loose = 0, fist = false}) { const w = fist && what === "staff" ? (loose ? [22, -6.4, 90] : [13, -5.6, 90]) : WORN[what]; if (w && turns && roll) { const a = roll * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); return {x: -Math.round(x) - (w[0] * c - w[1] * n), y: Math.round(y) + w[0] * n + w[1] * c, deg: w[2] - roll} } if (w) return {x: -Math.round(x) - w[0], y: Math.round(y) + w[1], deg: w[2]}; const [p, r] = cramped(how, out)[2], k = how > 1.5 ? .5 : .5, a = roll * Math.PI / 180, u = p[0] + (r[0] - p[0]) * k, v = p[1] + (r[1] - p[1]) * k; return {x: -Math.round(x) - (u * Math.cos(a) - v * Math.sin(a)), y: Math.round(y) + u * Math.sin(a) + v * Math.cos(a), deg: -Math.atan2(r[0] - p[0], p[1] - r[1]) * 180 / Math.PI - roll} }
function cramps(s, [x, y], how, roll, out, glow) {
  const h = hand(s, Math.round(x), Math.round(y), false, roll), F = cramped(how, out, steel ? CLAWED : WAYS), bent = Math.max(0, Math.min(1, how)), lames = () => h.lames?.([[[-8, 0], [5.4, -.4]], [[-8, 3], [5, 2.6]]])
  if (how > 1.5) {          // shut: the back of the hand, the four knuckles, over them the first piece of each finger, bent away from us, and at the side the thumb that lies before them
    const J = [[8.6, -16.4, -23.6], [2.8, -18, -25.4], [-3, -17.4, -24.6], [-8.6, -14.6, -21]]
    solid(s, 1, () => {
      h.plane([[8, -5], [12, -8], [14.4, -13], [13.6, -17.6], [10, -19], [8, -12]], -1); h.plane([[-11, -13], [-11, -20], [-9.6, -21.6], [-6.4, -21.6], [-5.6, -25], [0, -25.4], [1, -26], [5, -26], [6, -24], [11, -23.6], [11.8, -21], [11.4, -13]], 0); h.plane(steel ? PLATE : PALM)
      h.plane([[-8, -11], [-4, -14], [3, -15], [8, -12.6], [6, -7], [0, -4.6], [-5, -6.4]], 2); h.plane(steel ? [[-8.2, -1.4], [-1, -2.4], [5, -2.8], [9.2, -5.2], [6, -.6], [5.6, .4], [-8.2, .4]] : [[-4.4, 3], [-5, -2], [-1, -3], [4, -3.4], [9, -5.4], [5, -.6], [4.4, 3]], -1.4)
      if (steel) { for (const [u, v, top, w] of [[-8.8, -14, -19, 4], [8.2, -16, -24.4, 6], [-3.8, -17, -23.4, 5], [2.2, -18, -25.8, 6]]) h.finger([[u, v], [u, top + 1.4], [u, top - .6]], w, {claw: false}); h.finger([[11.6, -5.6], [14.4, -11], [13.2, -15.8]], 5, {line: 1, claw: false}); h.plane([[9.4, -13.4], [14.6, -16.6], [6, -22]], -2); h.plane([[10.8, -14.4], [14.4, -15.4], [7, -21.4]], 4) } else for (const [u, v, top] of J) { h.plane([[u - 2, v], [u + 2, v], [u + 2, top + 1.4], [u - 2, top + 1.4]], 1.2); h.plane([[u - 2.6, top + 2.4], [u - 1.6, top], [u + 1.6, top], [u + 2.6, top + 2.4]], 4); h.plane([[u - 2.4, v + 1.6], [u - 1.2, v - .6], [u + 1.2, v - .6], [u + 2.4, v + 1.6]], 4) }
      if (!steel) for (const [a, b, c] of [[5.8, -15.4, -24], [0, -16, -25], [-5.8, -14.4, -23]]) h.seam([[a, b], [a, c]]); for (const [a, b] of [[-5.4, -3], [0, .2], [5.6, 3]]) h.seam([[a, -12.6], [b, -6]]); h.seam([[11.4, -9], [11, -17]]); h.wing?.([0, -6], J.map(([u, v]) => [[u * .96, v + 1.6], [u, v - 4]]), {w: 2.4, cap: 3, skin: false}); lames()
    }, {gap: 1}); return
  }
  solid(s, 1, () => {
    if (how <= 1.3) h.finger(F[4], 5, {across: how > -.6 && how < .4})
    h.plane(steel ? PLATE : PALM); h.plane([[-8, -12], [-4, -16], [3, -17], [8, -14.6], [6, -8], [0, -5], [-5, -7]], 2); h.plane(steel ? [[-8.2, -1.4], [-1, -2.4], [5, -2.8], [9.2, -5.2], [6, -.6], [5.6, .4], [-8.2, .4]] : [[-4.4, 3], [-5, -2], [-1, -3], [4, -3.4], [9, -5.4], [5, -.6], [4.4, 3]], -1.4)
    for (const [i, f] of F.slice(0, 4).entries()) h.finger(f, i === 3 ? 4 : 5, {line: .8})
    for (const [a, b] of [[-7, -3.6], [-3, -1.4], [2.6, 1], [7.4, 3.4]]) h.seam([[a + .4, -13.6 - (Math.abs(a) < 4 ? 1.6 : 0)], [b, -6.4]])          // between the sinews on its back
    for (const [[u, v], [p, q], [c, d]] of F.slice(0, 4)) { h.knuckle(u, v + 1); h.knuckle(p, q); if (bent > .5) h.knuckle(c, d) }
    h.wing?.([0, -6], F.slice(0, 4)); lames(); if (how > 1.3) h.finger(F[4], 5, {line: 1})
  }, {gap: 3})
  if (glow > .3) for (const [f, e, d] of [[F[1], -2.6, 1], [F[3], 2.2, -1], [F[2], 0, 0]]) { const [p, q, r, c] = f, a = d ? p : r, b = d ? q : c; for (let k = d ? .1 : 0; k < (d ? .95 : .7); k += .06) { const u = a[0] + (b[0] - a[0]) * k + (e || .6), v = a[1] + (b[1] - a[1]) * k; h.spot(u, v, M.eye, (glow > .7 ? -1 : -2) - Math.abs(k - .5) * 1.4) } }          // the light of the stone on the fingers beside it, and on the claw of its own
}
// Under the fire: the same bowl, turned up. k: 0 closed round a letter, 1 open and waiting for it
function cups(s, [x, y], k) {
  const h = hand(s, Math.round(x), Math.round(y), false), o = ([a, b], i) => [a + (a - 6) * .1 * i * k, b + .5 * i * k], F = [[[0, -6], [-.6, -13], [0, -19], [1.6, -25]], [[6, -5], [6.8, -13], [7.8, -20], [8, -26.6]], [[12, -6], [14.2, -13], [15.4, -19.6], [14, -26]], [[17.6, -8], [21, -14], [22.4, -19], [20, -25]]]
  solid(s, 1, () => {
    h.finger([[-4, -5], [-9.4, -12], [-10.6, -17], [-7.6, -24]].map(o), 6)
    h.plane([[-4, 1], [-4.6, -3], [-9, -8], [-7, -11], [-3, -8], [2, -7], [9, -7], [15, -9.6], [19.6, -12], [22, -9.6], [20, -5], [14, 0], [6, 2.4]]); h.plane([[-1, 1.4], [6, .4], [13, -2], [19, -6.6], [21.4, -10], [22, -9.6], [20, -5], [14, 0], [6, 2.4]], -1.4)
    F.forEach((f, i) => h.finger(f.map(o), i === 3 ? 4 : 5)); for (const [[u, v]] of F) h.knuckle(u, v + 1)
  }, {floor: Math.round(y) - 12 + s.oy})
}
// Away from us, against the back of a book: we see the back of the hand, the four fingers lie short beside one another on the leather
function pushes(s, [x, y], press = 0) {
  const h = hand(s, Math.round(x), Math.round(y), false), own = s.stem          // own: he has a wrist, so the heel of the hand has corners
  solid(s, 1, () => {
    h.plane([...(own ? [[2, -3.6], [3.4, -6.4], [6, -7.6]] : [[-1, -4], [4, -6.6]]), [10, -8.4], [16, -7.6], [19, -4], [19.4, 3], [17, 8], [11, 8.6], ...(own ? [[5, 7.4], [3, 6], [2, 3.6]] : [[4, 6], [-1, 3.8]])]); h.plane([[own ? 4 : 2.6, -4.4], [10, -6.6], [15.6, -5.6], [17.4, -1.6], [12, .4], [4, -.6]], 2); h.plane([[own ? 2 : -1, own ? 2.6 : 1.4], [5, 3.6], [12, 6], [18.4, 5], [17, 8], [11, 8.6], ...(own ? [[5, 7.4], [3, 6]] : [[4, 6], [-1, 3.8]])], -1.4)
    const F = [[[15, -5.4], [20, -6.4], [23.4, -5.4], [28.4, -2.6]], [[16.4, -.8], [22, -1.4], [25.8, -.2], [31, 2.6]], [[16, 4], [21, 4], [24.4, 5], [29.4, 7.6]], [[13.6, 8], [18, 8.8], [21, 9.8], [25, 12]]].map(f => f.map(([a, b], k) => [a - press * k, b]))
    F.forEach((f, i) => h.finger(f, i === 3 ? 4 : 5, {across: true, line: 1.6})); for (const [[u, v]] of F) h.knuckle(u, v)
    h.finger([[4, -5], [8, -10.6], [13, -12.4], [18.6, -10.6]], 5, {across: true, line: 1.6})
  }, {up: true})
}
// A hand in one piece, with a thin light line around it. Between two fingers there's no such line, only the deepest black, as far down as the knuckles. up: also between fingers that lie one over the other
export function solid(s, right, draw, {rim = -1.8, floor = 1e9, up = false, hard = false, open = false, gap = 8} = {}) {          // gap: how near two fingers have to be for it
  const was = s.mask, mine = s.mask = new Uint8Array(s.w * s.h), W = s.w, stem = s.stem; s.stem = null; stem?.draw(); const root = s.root = stem && mine.slice(), own = stem && (s.mask = new Uint8Array(s.w * s.h)); draw(); s.mask = null; if (glove) rim = .4; const metal = steel, nail = k => (metal ? s.nails?.[k] : s.data[k * 4] === M.claw || glove && s.data[k * 4] === M.steel), deep = (x, y) => (metal ? black(s, x, y) : s.put(x, y, M.pelt, 0, 0, -5)); if (stem) for (let i = 0; i < own.length; i++) if (own[i]) mine[i] = 1
  for (let y = 4; y < s.h - 4; y++) for (let x = 2; x < W - 2; x++) { const k = y * W + x, near = mine[k - 1] || mine[k + 1] || mine[k - W] || mine[k + W]; if (mine[k] || y <= floor && !near) continue
    if (root && near && (root[k - 1] || root[k + 1] || root[k - W] || root[k + W])) { s.put(x, y, M.rim, (mine[k - 1] ? 1 : 0) - (mine[k + 1] ? 1 : 0), (mine[k - W] ? 1 : 0) - (mine[k + W] ? 1 : 0), rim); if (was) was[k] = 1; continue }          // the wrist keeps its edge, also where it's near the hand
    let l = 0, r = 0; for (let i = 1; i < gap; i++) { l = l || mine[k - i]; r = r || mine[k + i] } const over = up && (mine[k - W] || mine[k - 2 * W]) && (mine[k + W] || mine[k + 2 * W])
    if (glove && s.spikes && near && [1, -1, W, -W].every(d => !mine[k + d] || s.spikes[k + d])) continue; if (over || l && r) { if (open && [1, -1, 2, -2, ...(open > 1 ? [3, -3, W, 2 * W] : [])].some(d => mine[k + d] && nail(k + d))) continue; if (over || mine[k + (right ? -1 : 1)] || mine[k - 1] && mine[k + 1] || y > floor) deep(x, y); else continue } else if (!near) continue; else if (hard && !stem && x > hard[0] && x < hard[1] && y < hard[2]) { if ([1, -1, W, -W].some(d => mine[k + d] && !nail(k + d))) deep(x, y); else continue } else if (metal) { const f = metal.flip ? -1 : 1, lit = mine[k + f] || mine[k + W] && !mine[k - f], to = lit ? mine[k + f] ? k + f : k + W : mine[k - f] ? k - f : k - W; rimmed(s, x, y, lit, to) } else s.put(x, y, M.rim, (mine[k - 1] ? 1 : 0) - (mine[k + 1] ? 1 : 0), (mine[k - W] ? 1 : 0) - (mine[k + W] ? 1 : 0), rim); if (was) was[k] = 1 }
  if (was) for (let i = 0; i < mine.length; i++) if (mine[i]) was[i] = 1
  s.mask = was; stem?.after(own)
}

const fingers = (s, list, w = 3.4) => { for (const p of list) s.group(() => { const n = p.length; s.line(p.slice(0, n - 1), [w, w, w * .85], M.pelt, {lift: .9}); for (const [x, y] of p.slice(1, n - 1)) s.dot(x - .5, y - .5, M.pelt, 2.6); s.line(p.slice(n - 2), [w * .66, .8], M.claw, {lift: 1.6}) }, M.dark, -1) }

// The case has shut, and it's too short for him: at the top the last joints of three fingers stand out between the doors. The long one straight, the first one bent over the edge of the door (it twitches, 0 it hangs, 1 and 2), of the third only the claw. In place of a hand nobody could see, the one thing that says there's a hand in there
// r his thin light edge, k the dark one, f his fur, F where light lies on it, d a fold, c C D the claw. [the art, how far left of the wrist its left side is, how far above its top]
const STUCK = {long: [[[
  "............c..",
  "...........cC..",
  "...........cC..",
  "..........ccC..",
  "..........cCC..",
  ".........ccCD..",
  ".........cCCDk.",
  "........ccCCDk.",
  "........cCCDDk.",
  ".......rcCCDfrk",
  ".......rFccDfrk",
  "......rFFFFffrk",
  "......rFFFffdrk",
  "......rFFFffdrk",
  ".....rFFFffddrk",
  ".....rFFFffdrk.",
  ".....rddfffdrk.",
  "....rFdddddrk..",
  "....rFFFddfrk..",
  "....rFFFffdrk..",
  "...rFFFffdrk...",
  "...rFFFffdrk...",
  "...rFFFffdrk...",
  "..rFFFffdrk....",
  "..rFFFffdrk....",
  "..rFFfffdrk....",
  ".rFFfffdrk.....",
  ".rfffffdrk.....",
  ".rfffffdrk....."], 0, 55]], hook: [[[
  "......rrrrk..",
  "....rrFFFfdk.",
  "...rFFFFffddk",
  "..rFFFFfffddk",
  ".rFFFffffdddk",
  ".rdfffddddkk.",
  ".rFddddrkk...",
  "rFFFfddrk....",
  "rFFfffdrk....",
  "rFcfffdk.....",
  "rccCffdk.....",
  ".ccCCDdk.....",
  ".ccCCDk......",
  "..ccCDk......",
  "..cCCDk......",
  "...cCDk......",
  "....cDk......",
  "....ck......."], 5, 25], [[
  "......rrrrk..",
  "....rrFFFfdk.",
  "..rrFFFFffddk",
  ".rFFFFFfffddk",
  "rFFFfffffdddk",
  "rdfffddddkk..",
  "rFddddrkk....",
  "FFFfddrk.....",
  "FFfffdrk.....",
  "ccfffdk......",
  "ccCfddk......",
  "ccCCDk.......",
  "cCCDk........",
  "cCCDk........",
  "cCDk.........",
  "cDk..........",
  "cDk..........",
  "ck..........."], 6, 25], [[
  "......rrrrk..",
  "....rrFFFfdk.",
  "...rFFFFffddk",
  "..rFFFfffdddk",
  "..cFFffddddk.",
  "..ccfddddkk..",
  "..ccCDdkk....",
  "..cCDkk......",
  "..cDk........",
  "..ck........."], 5, 25]], bent: [[[
  "....rrrr...",
  "..rrFFFFr..",
  ".rFFFFFfdr.",
  "rFFFFFffdr.",
  "rFFFFfffddr",
  "rFFfffffddr",
  "rdffffddddr",
  "rFdddddddr.",
  "rFFFffddr..",
  "rFFfffddr..",
  "rFFfffddr..",
  "rFfcffddr..",
  "rfccCfddr..",
  ".rccCDdr...",
  ".rcccDk....",
  "..ccCDk....",
  "..ccDk.....",
  "..ccDk.....",
  "...cDk.....",
  "...cDk.....",
  "...ck......"], 13, 42], [[
  "....rrrr...",
  "..rrFFFFr..",
  ".rFFFFFfdr.",
  "rFFFFFffdr.",
  "rFFFFfffddr",
  "rFFfffffddr",
  "rdfffdddddr",
  "rFddddddr..",
  "FFFffddr...",
  "FFfffddr...",
  "ccfffdr....",
  "cccffdr....",
  "ccCCdr.....",
  "ccCDr......",
  "cCDk.......",
  "cCDk.......",
  "cDk........",
  "cDk........",
  "ck.........",
  "...........",
  "..........."], 14, 42], [[
  ".....rrrr..",
  "...rrFFFfr.",
  "..rFFFFffdr",
  ".cFFFFfffdr",
  "ccFFFffffdr",
  "ccCFffffddr",
  "cCCDfffdddr",
  "cCCDffdddr.",
  ".cCDdddkk..",
  "..cDkkk....",
  "...k.......",
  "...........",
  "...........",
  "...........",
  "...........",
  "...........",
  "...........",
  "...........",
  "...........",
  "...........",
  "..........."], 15, 42]], tip: [[[
  ".....c..",
  "....cC..",
  "....cC..",
  "...ccCk.",
  "...cCCk.",
  "...cCDk.",
  "..rcCDr.",
  "..rFCdr.",
  "..rFfdr.",
  ".rFFfdr.",
  ".rFFfddr",
  ".rFfffdr",
  ".rddfddr",
  "rFdddfdr",
  "rFFffddr",
  "rFFffddr",
  "rFfffddr",
  "rFfffddr",
  "rffffddr"], 6, 47]]}
function stuck(s, [x, y], up, grow, top, turned = [0, 0, 0]) {          // top: the one that has forced its way out between the teeth and hooks over the door, the others stand behind the doors. turned: how far each of them is iron, from the claw down (the first, the long one, the third)
  const X = Math.round(x), Y = Math.round(y), at = (a, b, m, l) => s.put(X - a + s.ox, Y + b + s.oy, m, 0, 0, l), iron = (a, b, i) => at(a, b, M.steel, (i - 2) * 2 + .1), n = Math.max(0, Math.min(2, Math.round(up))), FUR = {r: [M.rim, 1.6], f: [M.pelt, 1], F: [M.pelt, 5], d: [M.pelt, -5], c: [M.claw, 7], C: [M.claw, 4], D: [M.claw, .4]}, STEEL = {F: 3, f: 2, d: 1, c: 6, C: 4, D: 2}
  for (const [k, name, art, m] of [[1, "tip", 0, 2], [2, "long", 0, 1], [0, "bent", n, 0]]) { const bent = name === "bent", g = grow[k], up = bent ? g < .2 : top && g >= .15; if (up !== top || bent && g >= .6 || !bent && !top && g > .8) continue; const [rows, left0, high0] = STUCK[bent && top ? "hook" : name][art], go = bent ? 0 : g * g * (3 - 2 * g), left = left0 + Math.round(name === "long" ? go * 3 - (1 - go) : go * 2), high = high0 - Math.round(go * (name === "long" ? 8 : -1)), last = up && !bent ? Math.round(17 + 5 * Math.max(0, .5 - g)) : 99, till = turned[m] * rows.length, claw = 9
    rows.forEach((r, j) => { if (j >= last) return; let seen = 0; const hard = name === "bent" ? rows.length - j < till : j < till, first = r.search(/[^.]/); [...r].forEach((c, i) => { if (c === ".") return; const lame = (((j - claw - Math.round((i - first - 4) * (name === "long" ? .4 : 0) - Math.abs(i - first - 4) * .3)) % 6) + 6) % 6; const a = i - left, b = j - high; if (c === "k") iron(a, b, 0); else if (!hard) at(a, b, ...FUR[c]); else iron(a, b, c === "r" ? (seen++ ? 3 : 5) : "cCD".includes(c) ? STEEL[c] : j < claw + 1 ? STEEL[c] : lame === 0 ? 0 : lame === 1 ? 4 : STEEL[c]) }) }) }
  if (top && grow[0] < .2) STUCK.bent[2][0].forEach((r, j) => [...r].forEach((c, i) => c !== "." && at(i - 14, j - 42, ...FUR[c === "k" ? "d" : c])));          // his first finger is pressed flat up there
  if (top && grow[0] < .2) for (const [a, b, l] of [[[1, -26, 1], [-1, -25, 3], [-2, -24, 4], [-3, -23, 5], [-4, -22, 4], [-4, -21, 2]], [[1, -26, 1], [-2, -25, 3], [-4, -24, 4], [-5, -23, 5], [-6, -22, 4], [-6, -21, 2]], [[-1, -25, 2], [-2, -24, 4], [-3, -23, 5]]][n]) at(a, b, M.relic, l + 5);          // the candles' light along the upper edge of the finger between the teeth, so that one sees it on the dark iron
  if (top && grow[0] < .2) { const drip = [-1, -6, -3][n], from = [-7, -7, -15][n]; for (let b = from; b < -1; b++) at(drip, b, M.tongue, b % 5 === 0 ? 6 : 4); for (const [a, b, l] of [[1, -26, 5], [2, -26, 4], [-1, -26, 3], [3, -24, 5], [4, -23, 4], [5, -23, 5], [6, -22, 4], [5, -21, 5], [-4, -34, 5], [-4, -33, 5], [-5, -33, 4], [-4, -32, 4]]) at(a, b, M.tongue, l) }          // where the edges have bitten in, and one run off the claw and down the door
}
// One arm, sleeve and hand, for one moment. d: 1 is the arm on the right of the picture, -1 the other one.
// what: "hold" the edge of the book, "page" a claw over the page, "lid" the cover going over, "rests" flat on the closed book,
// "perch" held out for the bat, "take" and "give" the open hand, "grip" closed around the letter from below.
// tap: a finger that is up just now, on the arm of his chair; wide: the hand lies there spread
export function arm({elbow, wrist, what = "hold", tap = -1, wide = 0, half = 0, loose = 0, way = null, holds = 0, roll = 0, how = 0, out = 0, glow = 0, tail = 0, lit = 0, far = 0, worn = null, leaf = 0, free = false, soft = false, iron: on = null} = {}) {          // iron: the glove from his gun is on it (worn.js). tail: how many turns of the ring's creature lie on his arm (winds.js). worn: the gauntlet is on it. holds: a corner of a page between two claws: 1 whole, 2 half torn, 3 torn off, up to 8 as it goes into his mouth. roll: how far the hand is turned at the wrist
  if (on?.off && !on.pull) { const o = arguments[0]; return creeps(arm({...o, iron: null}), on.off < OFF ? arm({...o, iron: {...on, pull: pulls(on.off)}}) : null, on, {wrist, elbow, roll}) }          // it's on its way into the ring, or out of it
  if (worn?.wash !== undefined) {          // the last step from the case to the glove: down from the claws it settles into its real shape. wash: how far, in dots from the wrist
    const {wash, trap, ...rest} = worn, o = arguments[0], S = arm({...o, worn: {trap, ...rest}}), G = arm({...o, worn: {flip: worn.flip, lit: worn.lit, lit2: worn.lit2, slide: worn.slide}}); for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) { const X = x - S.ox, Y = y - S.oy; if (Y >= wrist[1] + wash + ((X % 4) + 4) % 4 - 2) continue; const gx = X + G.ox, gy = Y + G.oy, k = (y * S.w + x) * 4, i = (gy * G.w + gx) * 4, in_ = gx >= 0 && gy >= 0 && gx < G.w && gy < G.h; for (let c = 0; c < 4; c++) S.data[k + c] = in_ ? G.data[i + c] : 0 } return S }
  const broad = worn?.trap === undefined ? 150 : 172, high = worn?.trap === undefined ? 0 : 20, s = what === "gun" || free ? new Sheet(170 + far, 220, 30 + far, 190) : on?.crush ? new Sheet(190, 160, 60, 135) : new Sheet(broad, 150 + high, 30, 135 + high), front = new Sheet(broad, 150, 30, 135); steel = worn && worn.trap === undefined ? {...worn, what} : null; glove = on && {...on, what, roll, half, tap}; const at = cuff(s, elbow, wrist, what, way, free, soft, {...(worn && {worn}), roll: /^(swing|turn|cramp)$/.test(what) ? roll : 0, ...(/^(under|grasp|take|grip)$/.test(what) && {to: front})}); const rear = worn?.trap === undefined ? null : new Sheet(broad, 150 + high, 30, 135 + high); if (rear) maiden(rear, wrist, {...worn, door: worn.trap})
  const F = (...p) => p.map(([u, w]) => at(u, w))
  if (what === "hold") {                                     // the book lies in his hand: the thumb with its claw on the page, the fingers come round the cover from below
    const H = p => p.map(([x, y]) => [wrist[0] + x, wrist[1] + y])
    s.group(() => { fingers(s, [H([[1, 8], [-4, 13.6], [-9, 14.4], [-11.6, 11.6]]), H([[-2, 8], [-8, 12.6], [-14, 13.8], [-17, 10.6]]), H([[-4, 7], [-12, 11], [-19, 12.6], [-22, 9.4]])], 3) }, M.rim, -1.6)
    s.group(() => { s.poly(H([[4, -3], [-3, -4], [-8, -1], [-8.6, 4], [-6, 8.6], [-1, 11], [4, 8], [6, 2]]), M.pelt, {flat: true, lift: 0}); s.poly(H([[2, -1], [-4, -2], [-6.4, 2], [-4, 6], [0, 3]]), M.pelt, {flat: true, lift: 1.6}); fingers(s, [H([[-4, 0], [-9, -3], [-13.6, -4.4], [-18.6, -3.4]])], 3.4) }, M.rim, -1.6)
  }
  if (what === "under" || what === "grasp") { if (steel) cuffed(front, elbow, wrist, steel); carries(front, what === "grasp", wrist, {half, loose, leaf}); if (steel) weighs(front); s.front = front }          // the book in one hand: the whole hand stands before it, see below
  if (what === "case") clamps(s, wrist, loose)
  if (what === "lie" || what === "press") lies(s, wrist, tap, wide)
  if (what === "page") s.group(() => { s.poly(F([3, -5], [8, -5.6], [12, -3], [12, 3], [8, 5], [3, 5]), M.pelt, {puff: 4}); fingers(s, [F([10, -3], [17, -5], [22, -4], [27, -1]), F([10, 0], [15, 0], [17, 3], [16, 6]), F([10, 3], [14, 4], [15, 7], [13, 9])]) }, M.rim, -1.6)
  if (holds) scrap(s, p => leans(p, [-18, -18, -18, -4, 10, 22, 32, 38][holds - 1], wrist[0] - 19.8, wrist[1] - 15.8), undefined, Math.min(1, (holds - 1) / 2))
  if (what === "pinch") pinches(s, wrist)
  if (what === "swing") swings(s, wrist, roll, lit, loose)
  if (what === "hang") lies(s, [wrist[0], wrist[1] + 1], tap, 0)
  if (what === "rests") rests(s, wrist, loose)
  if (what === "across" || what === "below") crosses(s, wrist, what === "across", loose)
  if (what === "perch") perches(s, wrist)
  if (what === "staff") grips(s, wrist, loose)
  if (tail) winds(s, elbow, wrist, tail)
  if (what === "cramp" && !worn?.through) cramps(s, wrist, how, roll, out, glow)
  if (what === "lift") lifts(s, wrist)
  if (what === "edge") edges(s, wrist)
  if (what === "turn") turns(s, wrist, roll)
  if (what === "scratch") scratches(s, wrist, half)
  if (what === "slide") slides(s, wrist)
  if (what === "push") pushes(s, wrist, loose)
  if (what === "grip" || what === "take") { cups(front, wrist, what === "take" ? 1 - half : 0); s.front = front }
  // his hand stands before the open case: where its light meets him he has a thin edge of it, all round, so that one sees at once what's in there
  if (rear) { const W = s.w, on = s.data.map((v, i) => i % 4 === 3 ? v : 0), top = wrist[1] - 2 + s.oy; for (let y = 1; y < s.h - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x, i = k * 4; if (on[i + 3] || !rear.data[i + 3]) continue; const at = worn.hot && y < top && [1, -1, W, -W].some(d => on[(k + d) * 4 + 3]); if (at) s.put(x, y, M.ember, 0, 0, worn.hot > .8 ? 1 : -2); else for (let c = 0; c < 4; c++) s.data[i + c] = rear.data[i + c] } if (worn.pierced) pierced(s, wrist, worn.pierced) }
  if (worn?.trap !== undefined) { const g4 = worn.grow, bare = worn.caught !== undefined && g4; if (bare) stuck(s, wrist, worn.caught, g4, false, worn.turned); maiden(s, wrist, {...worn, door: worn.trap, near: true}); if (bare) stuck(s, wrist, worn.caught, g4, true, worn.turned); if (worn.free) { const g = new Sheet(broad, 150 + high, 30, 135 + high); steel = {...worn, what}; cramps(g, wrist, worn.how ?? -1, 0, 0, 0); steel = null; for (const [x0, x1, y1, dx = 0, dy = 0] of worn.free) for (let y = 0; y < wrist[1] + y1 + g.oy; y++) for (let x = wrist[0] + x0 + g.ox; x < wrist[0] + x1 + g.ox; x++) { const k = (y * g.w + x) * 4, to = ((y + dy) * g.w + x + dx) * 4; if (g.data[k + 3]) for (let i = 0; i < 4; i++) s.data[to + i] = g.data[k + i] } for (const [n, [x, y]] of (worn.seam || []).entries()) for (let i = 0; i < 3; i++) i === 1 && n % 9 < 6 ? s.put(wrist[0] + x + g.ox, wrist[1] + y + g.oy, M.ember, 0, 0, n % 9 === 3 ? 6 : 1) : s.put(wrist[0] + x + i - 1 + g.ox, wrist[1] + y + g.oy, M.pelt, 0, 0, -5) } }
  if (on) { const x = elbow[0] - wrist[0], y = elbow[1] - wrist[1], l = Math.hypot(x, y) || 1; if (what === "lie") lain(s, wrist, wrist[1] - drawn(elbow, wrist, 3)[1]); else (on.crush ? ribs : what === "lift" ? laid : fan)(s, wrist, [x / l, y / l], {...FANS[what], ...(l < 17 && {long: Math.max(.5, l / 17), wide: .86}), ...on}); if (on.over != null) smokes(s, wrist, roll, on.over) }
  glove = steel = null; s.more = {wrist, hand: at(10, 0), up: at(0, 0)}; return s
}
