// His hand from above, with something small between its claws: a seed, or the top of what has come of it. The thumb on one side, one finger on the other, and the rest are spread out behind it, each shorter than the next
import {MAT as M, Sheet} from "../paint.js"
import {cuff, hand, solid} from "../naberius.js"
const lerp = (a, b, k) => a + (b - a) * k
// Where what he holds is, from his wrist
export const HOLDS = [-5, 28]
const SHUT = {little: [[9.4, 7.6], [15.2, 10], [18.2, 14], [18.8, 20]], ring: [[7, 10], [12.6, 14], [14.4, 18.6], [14, 25]], middle: [[3.6, 11], [7.4, 16.6], [8, 22], [6.4, 28.6]], first: [[-1.6, 11], [-.4, 18], [-1.4, 24], [-4, 30.4]], thumb: [[-6.4, 6.4], [-11.4, 11.6], [-11, 18], [-6.4, 25.6]]}
const OPEN = {little: [[9.4, 7.6], [15, 10], [17.4, 14], [17, 20]], ring: [[7, 10], [12, 14.4], [13, 19.6], [11.4, 26]], middle: [[3.6, 11], [6.8, 17], [6.8, 23], [4.6, 29.4]], first: [[-1.6, 11], [-1.2, 18], [-2, 23.6], [-4.4, 30]], thumb: [[-6.4, 6], [-12.6, 9.4], [-15.4, 15], [-14.4, 22]]}
// open: 0 has it, 1 has let go
export function plucks({elbow, wrist, open = 0}) {
  const s = new Sheet(150, 150, 30, 135), at = cuff(s, elbow, wrist, "case", [wrist[0] - elbow[0], wrist[1] - elbow[1]]), [x, y] = wrist.map(Math.round), h = hand(s, x, y, false), f = n => SHUT[n].map((p, i) => p.map((v, j) => lerp(v, OPEN[n][i][j], open)))
  solid(s, 1, () => {
    h.finger(f("little"), 5); h.finger(f("ring"), 5); h.finger(f("middle"), 5)
    h.plane([[-4.6, 2], [4.6, 2], [8, 4], [11, 7.4], [10.6, 11], [6, 13.4], [0, 13.6], [-4.4, 12], [-8.4, 9.4], [-8.4, 6], [-7, 4]]); h.plane([[-3.6, 2.6], [3, 2.6], [6, 4.6], [5, 7], [0, 8], [-6, 7], [-6.4, 5.2]], 2); h.plane([[8, 4], [11, 7.4], [10.6, 11], [6, 13.4], [8, 9]], -1.4)
    h.finger(f("first"), 5); h.finger(f("thumb"), 5)
    for (const n of ["little", "ring", "middle", "first"]) h.knuckle(f(n)[0][0], f(n)[0][1] - .6); for (const n of ["middle", "first", "thumb"]) h.knuckle(...f(n)[1]); h.seam([[1.4, 12], [2.4, 17]]); h.seam([[5.4, 11.6], [7.4, 16]])
  }, {up: true, gap: 6})
  s.more = {wrist, hand: at(10, 0), up: at(0, 0)}; return s
}
// Flat on the page, its back to us. The four fingers leave the hand one after the other, no two from the same height, spread like a fan and lie down on it; the thumb goes its own way.
// open: 0 still has the stalk between thumb and first finger, 1 is all of it on the paper. roll: turned at the wrist, that's how it comes up from the ground
export const STALK = [-19, -9]
const HAS = {thumb: [[0, -8], [-3, -15], [-8, -18.6], [-14, -18.6]], first: [[-7, -11], [-13, -13], [-17, -12], [-21.6, -8.6]], middle: [[-9, -6], [-15.6, -6.8], [-19.4, -5], [-23, -1]], ring: [[-9, -.6], [-14.4, .4], [-17, 2.4], [-19.4, 6.6]], little: [[-7, 3.6], [-11, 5.4], [-12.6, 7.6], [-14, 11.6]]}
const LAID = {thumb: [[.4, -8], [1, -15], [-.4, -20], [-4, -24.6]], first: [[-7, -11.4], [-13, -14.8], [-18.6, -16.2], [-23.6, -15]], middle: [[-9, -6], [-17, -7.6], [-24, -7.8], [-29.6, -6]], ring: [[-9, -.6], [-16.4, -.2], [-22.4, .2], [-27.4, 2.4]], little: [[-7, 4], [-11.4, 5.4], [-14.8, 7], [-17.6, 9.8]]}
export function lays({elbow, wrist, open = 0, roll = 0, what = "pinch"}) {
  const s = new Sheet(150, 150, 30, 135), at = cuff(s, elbow, wrist, what, [wrist[0] - elbow[0], wrist[1] - elbow[1]]), [x, y] = wrist.map(Math.round), h = hand(s, x, y, false, roll), f = n => HAS[n].map((p, i) => p.map((v, j) => lerp(v, LAID[n][i][j], open)))
  solid(s, 1, () => {
    h.finger(f("thumb"), 5, {line: 1.1})
    h.plane([[3, -4], [2, 3], [-3, 5.4], [-7.4, 5.6], [-9.4, 1], [-10, -5], [-8.6, -10], [-7, -13.6], [-3, -13], [1, -9.4]]); h.plane([[1, -4], [-3, 1], [-7, 1], [-8, -5], [-6.6, -10], [-2, -9]], 2); h.plane([[3, -2], [2, 3], [-3, 5.4], [-7.4, 5.6], [-5, 3]], -1.4)
    for (const n of ["first", "middle", "ring"]) h.finger(f(n), 5, {across: true, line: 1.1}); h.finger(f("little"), 4, {across: true, line: 1.1})
    for (const n of ["first", "middle", "ring", "little"]) { h.knuckle(...f(n)[0]); if (n !== "little") h.knuckle(...f(n)[1]) }
    // The three strings from the wrist to the knuckles, and the hollows between them
    for (const [u, v, x, y] of [[0, -6.4, -6.4, -11], [-.6, -3.4, -8.4, -6.4], [-.6, -.4, -8.4, -1]]) for (let i = 0; i < 9; i++) h.spot(u + (x - u) * i / 8, v + (y - v) * i / 8, M.pelt, 1.6 + i * .16)
    h.seam([[-4.6, -7.4], [-9, -9]]); h.seam([[-4.6, -2.6], [-9.6, -3.4]]); h.seam([[-4, 1.8], [-8, 1.8]])
  }, {rim: -1.6, up: true, gap: 6})
  s.more = {wrist, hand: at(10, 0), up: at(0, 0)}; return s
}
// The same hand from the other side: the thumb where the little finger was
const turnedOver = h => { const m = p => p.map(([x, y]) => [x, -y]); return {plane: (p, ...o) => h.plane(m(p), ...o), finger: (p, ...o) => h.finger(m(p), ...o), knuckle: (x, y) => h.knuckle(x, -y)} }
// Four hooked claws in a stone, his hand seen from its back, pointing away from him. roll: turned at the wrist, minus is upwards: he pulls with the arm, and the hand comes round after it
export const CLAWS = [28, -2]
export function scrapes({elbow, wrist, roll = 0}) {
  const s = new Sheet(150, 170, 30, 145), at = cuff(s, elbow, wrist, "push", [wrist[0] - elbow[0], wrist[1] - elbow[1]]), h = turnedOver(hand(s, ...wrist.map(Math.round), false, roll))
  solid(s, 1, () => {
    h.plane([[-3, -3.4], [3, -6], [9, -7.6], [15, -7], [18, -3.6], [18.4, 3], [16, 7.4], [10, 7.8], [3, 5.4], [-3, 3.4]]); h.plane([[1.6, -4], [9, -6], [14.6, -5], [16.4, -1.2], [11, .6], [3, -.4]], 2); h.plane([[-3, 1.2], [4, 3.2], [11, 5.4], [17.4, 4.4], [16, 7.4], [10, 7.8], [3, 5.4], [-3, 3.4]], -1.4)
    const F = [[[14, -5], [20, -8.4], [24.6, -7.4], [27.6, -1]], [[15.4, -.8], [21.6, -3], [26, -1.4], [28.6, 4.6]], [[15, 3.8], [20.4, 2.8], [24, 4.6], [26, 10]], [[12.6, 7.4], [17, 7.6], [20, 9.4], [21.4, 14]]]
    F.forEach((f, i) => h.finger(f, i === 3 ? 4 : 5, {across: true, line: 1.6})); for (const [[u, v], [p, q]] of F) { h.knuckle(u, v); h.knuckle(p, q) }
    h.finger([[3, -4.6], [6, -10.4], [10.4, -13], [16, -12]], 5, {across: true, line: 1.6})
  }, {up: true})
  s.more = {wrist, hand: at(10, 0), up: at(0, 0)}; return s
}
