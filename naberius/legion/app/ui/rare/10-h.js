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
