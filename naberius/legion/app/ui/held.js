// His right hand on the revolver, seen from the gun's left side: so the thumb and the tips of three fingers lie on our side, the trigger finger comes through the ring from beyond.
// Measured on photographs, with the length of the cylinder as the measure: the web sits half a cylinder below the hammer, the thumb comes out of a thick ball, bends once and points forward over the frame. The fingers come round the front of the grip, one below the other, each a good half cylinder thick; between their claws and the ball of the thumb one sees the grip.
// Everything is drawn in the gun's own frame (see revolver.js) and turned with it. The whole arm is drawn turned over in the picture, as in naberius.js.
import {MAT as M, smooth} from "./paint.js"
import {arm} from "./naberius.js"
import {revolver, kit} from "./revolver.js"
import {winds} from "./winds.js"
const R = Math.PI / 180
export const WRIST = [-28, 16]          // where his wrist is
export const turned = ([x, y], aim) => { const a = -aim * R, c = Math.cos(a), n = Math.sin(a); return [x * c - y * n, x * n + y * c] }
export const from = ([x, y], aim) => { const [a, b] = turned(WRIST, aim); return [Math.round(x - a), Math.round(y - b)] }          // the cylinder's corner, from his wrist
// Something round and long, a finger or a thumb, from joint to joint. It's black; only its back catches the light, and only as far as lit says, so that the claw stands alone. w: how thick at each joint
function limb(s, {part, over}, way, w, claw, {lit = .5, rim = M.dark, lift = 0} = {}) {
  const n = way.length - 1, X = way.map(p => p[0]), Y = way.map(p => p[1]), W = Math.max(...w) / 2 + 1, m = s.m, up = [m[1], m[3]]          // up: which way is up in the picture, seen from here
  part(() => {
    over([Math.min(...X) - W, Math.min(...Y) - W, Math.max(...X) + W, Math.max(...Y) + W], (x, y) => {
      let best = 1.001, q = 0, a = 0; for (let i = 0; i < n; i++) { const [x0, y0] = way[i], dx = way[i + 1][0] - x0, dy = way[i + 1][1] - y0, l = dx * dx + dy * dy, u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), ex = x - x0 - u * dx, ey = y - y0 - u * dy, r = Math.hypot(ex, ey) / ((w[i] + (w[i + 1] - w[i]) * u) / 2); if (r < best) { best = r; q = -(ex * up[0] + ey * up[1]) / (Math.hypot(ex, ey) || 1) * r; a = (i + u) / n } }
      if (best > 1) return null; for (let i = 1; i < n; i++) if (Math.abs(a - i / n) < .06 && q < .3) return [M.pelt, -5]
      return q > .42 ? a < lit ? [M.iron, .8 - 1.2 * a] : [M.pelt, 3] : q > -.1 ? [M.pelt, 3] : q > -.55 ? [M.pelt, 0] : [M.pelt, -4]
    }); s.line(claw, [2.6, 2, 1], M.claw, {flat: true, lift: 1})
  }, rim, lift)
}
// pull: 0 the finger lies along the frame beyond, 1 it's on the trigger. big: the grown gun. thumb: 1 on the ears of the hammer. tail: how many turns of the ring's creature are on his arm
export function held({elbow, wrist, aim = 0, big = false, cock = 0, ears, spin = 0, lit = 0, fire = false, pull = 0, thumb = 0, tail = 3, shine = 0} = {}) {
  const s = arm({elbow, wrist, what: "gun"}), [X, Y] = from(wrist, aim), k = kit(s), {part, steel, line, over} = k, d = s.data; if (tail) winds(s, elbow, wrist, tail)
  // Its edge only stays where it's the edge of everything; inside it becomes a quiet line
  const rimmed = (draw, inside) => { const was = d.slice(); s.group(draw, M.rim, -1.2); for (let i = 0; i < d.length; i += 4) if (d[i] === M.rim && was[i] && was[i] !== M.rim && d[i + 3] === 109) { d[i] = inside[0]; d[i + 1] = d[i + 2] = 128; d[i + 3] = 128 + 16 * inside[1] } }
  s.turn(0, 0, -aim, 1, X, Y); try {
    // beyond the gun: the heel of his hand
    rimmed(() => { steel(smooth([[-10, 6], [-16, 5], [-23, 7.4], [-31, 10], [-32, 22], [-27, 25], [-22, 26.4], [-14, 22]], 3), 3); steel(smooth([[-31, 18.6], [-26, 19.4], [-21, 18], [-20, 26], [-22, 26.4], [-27, 25], [-32, 22]], 3), -2); line([[-23.4, 21], [-24.4, 24]], -1.6, M.iron) }, [M.pelt, -5])
    revolver(s, big ? "grown" : "slim", {cock, ears, spin, lit, fire, shine})
    if (pull > 0) { const u = 1.6 * (1 - pull); limb(s, k, [[2.4 + u, 16.6], [7 + u, 16.4]], [5, 5], [[8 + u, 17], [10.2 + u, 19.4]], {lit: 1}) }
    // before it: little finger, ring finger, middle finger, then the thumb with its thick ball
    const o = thumb ? [[-14, 1], [-16, -6], [-17, -9.4]] : [[-7, 5], [-1.4, 9], [2.4, 13]]
    rimmed(() => { limb(s, k, [[-9.4, 25.6], [-12.4, 24]], [4.2, 3.8], [[-13.6, 23.4], [-14.8, 22], [-15, 20.4]]); limb(s, k, [[-7, 21.4], [-10.6, 19.4]], [4.6, 4.2], [[-11.8, 18.8], [-13.2, 17.4], [-13.4, 15.6]]); limb(s, k, [[-4.4, 17], [-8, 15]], [4.6, 4.4], [[-9.4, 14.4], [-10.8, 13], [-11, 11.4]]) }, [M.dark, 0])
    rimmed(() => { steel(smooth([[-32, 10.4], [-24, 7], [-18, 4.6], [-12, 3.6], [-9, 6], [-11, 9], [-16, 9.6], [-19.8, 12], [-23.4, 16.4], [-32, 19.6]], 3), 3); limb(s, k, [[-13, 7], o[0], o[1]], [6, 5.6, 4.8], [[(o[1][0] * 2 + o[2][0]) / 3, (o[1][1] * 2 + o[2][1]) / 3], [(o[1][0] + o[2][0]) / 2, (o[1][1] + o[2][1]) / 2 + .4], [o[2][0], o[2][1] + 1.4]], {lit: .6}) }, [M.pelt, -3])
  } finally { s.straight() }
  return s
}
