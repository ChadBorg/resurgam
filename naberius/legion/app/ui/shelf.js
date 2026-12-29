// Naberius at his bookcase: from behind, half turned to the books, further back than the chair and so a little smaller. 0,0 is the ground between his feet.
// One head reads the backs of the books, the one in the middle thinks, and the third looks over his shoulder at you: he never turns his back on anybody with all three.
import {MAT as M, Sheet, grain} from "./paint.js"
import {side} from "./naberius.js"
const ragged = (a, b, n, deep, seed = 1) => { const out = []; for (let i = 0; i < n; i++) { const t = i / n, u = (i + .55) / n; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + deep * (.6 + .7 * grain(i, seed))]) } out.push(b); return out }
const K = .82, lay = (s, p, x, y, flip) => { x = Math.round(x * K); y = Math.round(y * K); for (let b = 0; b < p.h; b++) for (let a = 0; a < p.w; a++) { const i = (b * p.w + a) * 4; if (p.data[i + 3]) s.put((flip ? x - (a - p.ox) - 1 : x + a - p.ox) + s.ox, y + b - p.oy + s.oy, p.data[i], (p.data[i + 1] / 127.5 - 1) * (flip ? -1 : 1), p.data[i + 2] / 127.5 - 1, (p.data[i + 3] - 128) / 16) } }
// Where his hand is: hanging, on its way up, at the backs of the books, and with the book out of its row
export const REACH = [null, {elbow: [-27, -76], wrist: [-31, -92]}, {elbow: [-26, -92], wrist: [-35, -104]}, {elbow: [-26, -84], wrist: [-30, -98]}]
export function atShelf({reach = 0, sniff = 0, look = 0, lid = 0, tilt = 0, breath = 0, book = false} = {}) {
  const s = new Sheet(110, 140, 60, 128), b = breath; s.turn(0, 0, 0, K)
  // his feet, and the coat that nearly hides them
  s.group(() => { for (const [x, y] of [[-9, 1], [12, -1]]) { for (const [a, c] of [[-6, .6], [-1, 3], [5, 1.4]]) s.line([[x, y - 5], [x + a * .6, y - 2], [x + a, y + c]], [2.6, 2, 1.2], M.claw, {lift: -.6}); s.line([[x, y - 14], [x, y - 4]], 3, M.claw, {lift: -1}) } })
  s.group(() => {
    s.poly([[-19, -93 - b], [-10, -97 - b], [12, -97 - b], [21, -92 - b], [22, -78 - b], [17, -62], [21, -40], [25, -20], [27, -9], ...ragged([27, -9], [-24, -8], 10, 4.6, 5), [-24, -8], [-23, -24], [-18, -42], [-15, -62], [-20, -78 - b]], M.coat, {puff: 9, tone: (x, y) => (y > -34 ? -1 : y > -44 ? -.5 : 0), bump: (x, y) => (y > -60 ? 1.5 * Math.sin((x - (y + 60) * x * .012) * .72 + .6) * Math.min(1, (y + 60) / 24) : 0)})
    s.line([[1, -90 - b], [2, -64], [1, -40], [3, -12]], 1.4, M.coat, {lift: -2.6}); for (const p of [[[-15, -61], [-5, -58], [8, -58], [17, -61]], [[-15, -59.6], [-5, -56.6], [8, -56.6], [17, -59.6]]]) s.line(p, 1, M.gold, {lift: p[0][1] < -60 ? -.4 : -1.6})
    for (const [x, y] of [[-3, -57.4], [5, -57.4]]) s.dot(x, y, M.gold, .8, 2, 2); s.line(ragged([26, -11], [-23, -10], 10, 0), 1, M.gold, {lift: -.6}); s.line([[3, -40], [5, -13]], 1, M.gold, {lift: -1.4}); s.line([[0, -40], [0, -13]], 1, M.gold, {lift: -1.8})
    for (const [x, y] of [[-14, -16], [15, -17]]) { s.line([[x, y], [x, y - 7], [x + 2, y - 10], [x + 2, y - 15]], 1, M.gold, {lift: -1}); for (const [i, j] of [[2, -17], [1, -16], [3, -16], [2, -15]]) s.dot(x + i, y + j, M.gold, 0) }
  })
  // the arm on our side: the far one is before him, with the books
  const arm = (E, W, m) => { const v = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l] }; s.group(() => { s.line([m, E], [13, 10], M.coat, {lift: .3}); s.line([E, W], [10.4, 8.4], M.coat, {lift: .5}); const n = v(E, W); s.line([[E[0] - n[0] * 2, E[1] - n[1] * 2], [E[0] + n[0] * 4, E[1] + n[1] * 4]], 1.4, M.coat, {lift: -1.8}); const c = [W[0] + (E[0] - W[0]) * .16, W[1] + (E[1] - W[1]) * .16]; s.line([[c[0] - n[0] * 5, c[1] - n[1] * 5], [c[0] + n[0] * 5, c[1] + n[1] * 5]], 3, M.coat, {lift: 1}); s.line([[W[0] - n[0] * 5, W[1] - n[1] * 5], [W[0] + n[0] * 5, W[1] + n[1] * 5]], 1.2, M.gold) }) }
  const R = REACH[reach]; if (R) {
    const [x, y] = R.wrist; s.group(() => {                    // the hand from behind: a dark back, and claws over the back of a book
      s.poly([[x - 4, y + 2], [x + 4, y + 1], [x + 3, y - 6], [x - 1, y - 9], [x - 6, y - 7]], M.pelt, {flat: true}); s.poly([[x - 3, y], [x + 1, y - 1], [x + 1, y - 5], [x - 3, y - 6]], M.pelt, {flat: true, lift: 1.7}); for (const [a, c, e, f] of [[-6, -6, -10, -9], [-4, -8, -8, -13], [-1, -9, -4, -15], [2, -7, 2, -13]]) { s.line([[x + a, y + c], [x + e, y + f]], 2.6, M.pelt, {lift: 0}); s.line([[x + e, y + f], [x + e - 1.6, y + f - 3.4]], [1.8, 1], M.claw, {lift: 0}) } }, M.rim, -1.6)
    if (book) s.group(() => { s.poly([[x - 12, y - 22], [x - 7, y - 23], [x - 5, y - 9], [x - 10, y - 8]], M.coat, {flat: true, lift: 0}); s.line([[x - 11, y - 19], [x - 7, y - 20]], 1, M.gold); s.line([[x - 6.6, y - 22], [x - 4.6, y - 10]], 1.4, M.sheet, {lift: -2.6}) })
    arm(R.elbow, R.wrist, [-15, -86 - b])
  } else { arm([-22, -70], [-19, -54], [-15, -86 - b]); s.group(() => { s.poly([[-23, -54], [-15, -54], [-15, -46], [-18, -43], [-23, -45]], M.pelt, {flat: true}); for (const x of [-22, -19, -16]) { s.line([[x, -45], [x - .4, -40]], 2.4, M.pelt); s.line([[x - .4, -40], [x - .8, -36.6]], [1.6, 1], M.claw) } }, M.rim, -1.6) }
  arm([25, -72], [22, -55], [17, -86 - b]); s.group(() => { s.poly([[18, -55], [26, -55], [26, -47], [22, -44], [18, -46]], M.pelt, {flat: true}); for (const x of [19, 22, 25]) { s.line([[x, -46], [x + .4, -41]], 2.4, M.pelt); s.line([[x + .4, -41], [x + .8, -37.6]], [1.6, 1], M.claw) } }, M.rim, -1.6)
  // necks and mane
  s.group(() => { s.poly([[-13, -100 - b], [13, -100 - b], [20, -93 - b], ...ragged([20, -92 - b], [-19, -92 - b], 9, 6, 3), [-19, -93 - b]], M.pelt, {flat: true}); for (const [x, y] of [[-13, -91], [-6, -89], [2, -88], [9, -89], [15, -91]]) s.line([[x, y - b - 2], [x + .8, y - b + 2]], 1.4, M.pelt, {lift: 1.7}) }, M.pelt, -5)
  lay(s, side({big: .54, tip: 4 + tilt, look: -1, lid: lid || .5, ear: 0}), -12 + sniff, -101 - b, false); lay(s, side({big: .54, tip: 4, look, lid, low: .24}), 13, -100 - b, true)
  s.group(() => {                                            // the one in the middle, from behind: two ears, and the back of a head
    for (const d of [-1, 1]) s.poly([[d * 3, -122 - b], [d * 11, -120 - b], [d * 12.6, -136 - b], [d * 11, -139 - b], [d * 8, -134 - b]], M.pelt, {flat: true, lift: d < 0 ? 1.7 : 0})
    s.poly([[-11, -120 - b], [-7, -125 - b], [7, -125 - b], [11, -120 - b], [12, -111 - b], [14, -103 - b], [10, -104 - b], [9, -97 - b], [4, -100 - b], [0, -94 - b], [-4, -100 - b], [-9, -97 - b], [-10, -104 - b], [-14, -103 - b], [-12, -111 - b]], M.pelt, {flat: true})
    s.poly([[-10, -119 - b], [-6, -124 - b], [-1, -124 - b], [-2, -112 - b], [-6, -106 - b], [-10, -110 - b]], M.pelt, {flat: true, lift: 1.7}); s.line([[1, -123 - b], [2, -112 - b], [0, -102 - b]], 1, M.pelt, {lift: -5}); for (const x of [-7, 5]) s.line([[x, -106 - b], [x + 1, -101 - b]], 1, M.pelt, {lift: -5})
  })
  return s.straight()
}
