// His right hand on the revolver, seen from the gun's left side: so the thumb and the tips of three fingers lie on our side, the trigger finger comes through the ring from beyond.
// Measured on photographs, with the length of the cylinder as the measure: the web sits half a cylinder below the hammer, the thumb goes over it, bends once and ends behind the guard. The fingers lie across the grip, one below the other, each one cylinder long and a good half thick; between their tips and the ball of the thumb one sees the grip.
// Everything is drawn in the gun's own frame (see revolver.js) and turned with it. The whole arm is drawn turned over in the picture, as in naberius.js.
import {MAT as M, smooth} from "./paint.js"
import {arm} from "./naberius.js"
import {revolver, kit} from "./revolver.js"
import {winds} from "./winds.js"
const R = Math.PI / 180
export const WRIST = [-31, 15]          // where his wrist is
export const turned = ([x, y], aim) => { const a = -aim * R, c = Math.cos(a), n = Math.sin(a); return [x * c - y * n, x * n + y * c] }
export const from = ([x, y], aim) => { const [a, b] = turned(WRIST, aim); return [Math.round(x - a), Math.round(y - b)] }          // the cylinder's corner, from his wrist
const LIT = [M.iron, .4], SKIN = 0
// A finger's end as it lies on the grip: a at the front edge, b where the claw comes out, w thick; its knuckle catches the light, its claw goes on into the thread
function tip(s, {part, steel, line}, [ax, ay], [bx, by], w, long = 4, bend = .8) {
  const d = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / d, uy = (by - ay) / d, nx = -uy, ny = ux, at = (u, v) => [ax + ux * u + nx * v, ay + uy * u + ny * v], h = w / 2, up = ny < 0 ? 1 : -1
  part(() => {
    steel(smooth([at(-.6, -h * .4), at(d * .22, -h), at(d * .75, -h * .96), at(d + .6, -h * .5), at(d + .6, h * .5), at(d * .75, h * .96), at(d * .22, h), at(-.6, h * .4)], 3), SKIN)
    line([at(.6, up * (h - .9)), at(d * .45, up * (h - .5)), at(d * .8, up * (h - .8))], LIT[1], LIT[0]); line([at(d * .5, up * (h - 1.6)), at(d * .56, -up * (h - 1.4))], -3.4, M.pelt)
    s.line([at(d - .6, 0), at(d + long * .5, -up * bend * .5), at(d + long, -up * bend * 1.6)], [2.6, 2, 1], M.claw, {flat: true, lift: 1})
  })
}
// pull: 0 the finger lies along the frame beyond, 1 it's on the trigger. big: the grown gun. thumb: 1 on the ears of the hammer. firm: 1 he squeezes, 0 it only lies in his hand
export function held({elbow, wrist, aim = 0, big = false, cock = 0, spin = 0, lit = 0, pull = 0, thumb = 0, tail = 3, bare = false} = {}) {
  const s = arm({elbow, wrist, what: "gun"}), [X, Y] = from(wrist, aim), k = kit(s), {part, steel, line} = k, tail_ = tail && winds(s, elbow, wrist, tail)
  s.turn(0, 0, -aim, 1, X, Y); try {
    // beyond the gun: the hand's back and heel, and the finger that comes through the ring
    part(() => { steel(smooth([[-9, 6], [-15, 5], [-22, 6.6], [-29, 8.4], [-34, 9.6], [-35, 20.4], [-31, 22.6], [-26.4, 24.8], [-21.6, 25], [-14, 21]], 3), SKIN); line([[-20.6, 20], [-22.6, 23.4], [-25, 24.6]], LIT[1] - 1.4, LIT[0]); line([[-26, 17.4], [-28.4, 20.6]], LIT[1] - 2, LIT[0]) }, M.rim, -1.8)
    revolver(s, big ? "grown" : "slim", {cock, spin, lit})
    if (pull > 0) part(() => { const u = 1.4 * (1 - pull); steel(smooth([[3.6 + u, 14.2], [7.4 + u, 13.8], [9.8 + u, 15.4], [9.8 + u, 17.8], [7.4 + u, 19.4], [4 + u, 18.8]], 3), SKIN); line([[5 + u, 14.6], [8.4 + u, 15]], LIT[1] + .6, LIT[0]); s.line([[8 + u, 16.6], [9.8 + u, 19.4]], [2.4, 1.2], M.claw, {flat: true, lift: 1.6}) }, M.dark, 0)
    // before it: little finger, ring finger, middle finger, then the thumb with its thick ball
    tip(s, k, [-7.6, 27.2], [-14, 24.2], 4.4, 3.2); tip(s, k, [-4.4, 22.8], [-12, 19.2], 4.8, 3.6); tip(s, k, [-1.4, 18], [-9.4, 14.4], 4.8, 3.6)
    const before = s.data.slice(), e = thumb ? [[-14, 1], [-15.4, -5.4]] : [[-5.6, 7], [-2.4, 11]]
    part(() => {
      steel(smooth([[-33, 9.4], [-24, 6.2], [-17, 4.2], [-11, 4], [-9, 7], [-11, 9.6], [-16, 11], [-21, 12.4], [-26, 15.4], [-33, 17]], 3), SKIN); s.line([[-15, 7.2], [-10, 6.4], e[0], e[1]], [6, 5, 4.8, 3.6], M.pelt, {flat: true, lift: SKIN})
      line([[-22, 6.6], [-16, 5], [-11.4, 4.6]], LIT[1] - .8, LIT[0]); line([[-9, 4.8], [-5.6, 5.6], [-3.4, 7.4], [-1.6, 9.4]], LIT[1] + .8, LIT[0]); line([[-10.8, 8.8], [-9.4, 6.6]], -3.4, M.pelt); line([[-13, 10.6], [-20, 12.6], [-25, 15.4]], LIT[1] - 1.6, LIT[0])
      s.line([[e[1][0] + .4, e[1][1] + .6], [e[1][0] + 2.6, e[1][1] + 1.8], [e[1][0] + 4.2, e[1][1] + 4]], [2.4, 1.8, 1], M.claw, {flat: true, lift: 1})
    }, M.rim, -1.6)
    k.over([-36, 6, -16.6, 26], (x, y, a, c) => { const i = (c * s.w + a) * 4; return s.data[i] === M.rim && before[i] === M.pelt ? [M.pelt, -1] : null })          // ball of the thumb and palm are one
  } finally { s.straight() }
  return s
}
