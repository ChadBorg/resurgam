// His right hand on the revolver, seen from the gun's left side: so the thumb and the tips of three fingers lie on our side, the trigger finger comes through the ring from beyond.
// Measured on photographs: the web sits right under the hammer, the thumb goes over it, bends down and ends behind the guard. The fingers lie across the grip, one below the other, and between their tips and the ball of the thumb one sees the grip.
// Everything is measured in the gun's own frame (see revolver.js), then turned to where he points it. The whole arm is drawn turned over in the picture, as in naberius.js.
import {MAT as M} from "./paint.js"
import {arm, hand, solid} from "./naberius.js"
import {revolver} from "./revolver.js"
import {winds} from "./winds.js"
const R = Math.PI / 180
export const WRIST = [-29, 14.4]          // where his wrist is
export const turned = ([x, y], aim) => { const a = -aim * R, c = Math.cos(a), n = Math.sin(a); return [x * c - y * n, x * n + y * c] }
export const from = ([x, y], aim) => { const [a, b] = turned(WRIST, aim); return [Math.round(x - a), Math.round(y - b)] }          // the cylinder's corner, from his wrist
// pull: 0 the finger lies along the frame beyond, 1 it's on the trigger. big: the grown gun. thumb: 1 on the ears of the hammer
export function held({elbow, wrist, aim = 0, big = false, cock = 0, spin = 0, lit = 0, pull = 0, thumb = 0, tail = 3, bare = false} = {}) {
  const s = arm({elbow, wrist, what: "gun"}), [X, Y] = from(wrist, aim), h = hand(s, X, Y, false, -aim)
  if (tail) winds(s, elbow, wrist, tail)
  // behind the gun: the heel of his hand, and the finger that comes through the ring
  solid(s, 1, () => {
    h.plane([[-8, 5.4], [-13, 5], [-19, 6.4], [-25, 7.6], [-31, 8], [-31, 21], [-26, 23.4], [-21.6, 26], [-17, 25.4], [-13, 21], [-9, 15], [-7, 10]])
    h.plane([[-12, 6.4], [-19, 7.6], [-26, 9.4], [-28, 12.6], [-20, 12.6], [-14, 11]], 2); h.plane([[-30, 18], [-25, 20], [-21.6, 22.6], [-18, 23], [-17, 25.4], [-21.6, 26], [-26, 23.4], [-31, 21]], -1.4)
  }); h.seam([[-23, 11], [-24.4, 15], [-23.6, 18]])
  if (pull > 0) solid(s, 1, () => h.finger([[-3, 16.4], [3, 15.8], [7.6 + pull, 17], [9.8 + pull, 19.6]], 5, {across: true}))
  s.turn(0, 0, -aim, 1, X, Y); try { revolver(s, big ? "grown" : "slim", {cock, spin, lit}) } finally { s.straight() }
  // before it: three fingers across the grip, their claws in the thread, then the thumb
  solid(s, 1, () => { for (const [x, y, long, w] of [[-1.6, 17.4, 8.6, 5], [-5.8, 20.6, 8.4, 5], [-10, 23.6, 7, 4]]) h.finger([[x, y], [x - long * .5, y - long * .2], [x - long * .84, y - long * .5], [x - long * 1.16, y - long * .92]], w, {across: true, round: true}) }, {gap: 2})
  solid(s, 1, () => { h.finger([[-19, 11], [-12, 7.8], [-5, 8.2], [-1.6, 12], [.2, 15.6]], 6, {across: true}); h.plane([[-22, 9], [-15, 5.4], [-9, 5.4], [-10, 10.6], [-15, 13], [-21, 14]], 0) }, {gap: 1}); h.plane([[-17, 7.4], [-12, 6.4], [-8, 6.6], [-11, 8.6], [-16, 9.8]], 2); h.knuckle(-5, 7.4)
  return s
}
