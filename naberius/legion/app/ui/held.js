// His right hand on the revolver, seen from the gun's left side: so the thumb and the tips of three fingers lie on our side, the trigger finger comes through the ring from beyond.
// Measured on photographs, with the length of the cylinder as the measure: the web sits half a cylinder below the hammer, the thumb comes out of a thick ball, bends once and points forward over the frame. The fingers come round the front of the grip, one below the other, each a good half cylinder thick; between their claws and the ball of the thumb one sees the grip.
// Everything is drawn in the gun's own frame (see revolver.js) and turned with it. The whole arm is drawn turned over in the picture, as in naberius.js.
import {MAT as M, smooth} from "./paint.js"
import {arm} from "./naberius.js"
import {revolver, kit} from "./revolver.js"
import {winds} from "./winds.js"
const R = Math.PI / 180
export const WRIST = [-35, 17]          // where his wrist is
export const turned = ([x, y], aim) => { const a = -aim * R, c = Math.cos(a), n = Math.sin(a); return [x * c - y * n, x * n + y * c] }
export const from = ([x, y], aim) => { const [a, b] = turned(WRIST, aim); return [Math.round(x - a), Math.round(y - b)] }          // the cylinder's corner, from his wrist
// Something round and long, a finger or a thumb, from joint to joint. It's black; only its back catches the light, and only as far as lit says, so that the claw stands alone. w: how thick at each joint
function limb(s, {part, over}, way, w, claw, {lit = .5, rim = M.dark, lift = 0} = {}) {
  const n = way.length - 1, X = way.map(p => p[0]), Y = way.map(p => p[1]), W = Math.max(...w) / 2 + 1, m = s.m, up = [m[1], m[3]]          // up: which way is up in the picture, seen from here
  part(() => {
    over([Math.min(...X) - W, Math.min(...Y) - W, Math.max(...X) + W, Math.max(...Y) + W], (x, y) => {
      let best = 1.001, q = 0, a = 0; for (let i = 0; i < n; i++) { const [x0, y0] = way[i], dx = way[i + 1][0] - x0, dy = way[i + 1][1] - y0, l = dx * dx + dy * dy, u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), ex = x - x0 - u * dx, ey = y - y0 - u * dy, r = Math.hypot(ex, ey) / ((w[i] + (w[i + 1] - w[i]) * u) / 2); if (r < best) { best = r; q = -(ex * up[0] + ey * up[1]) / (Math.hypot(ex, ey) || 1) * r; a = (i + u) / n } }
      if (best > 1) return null; for (let i = 1; i < n; i++) if (Math.abs(a - i / n) < .06 && q < .3) return [M.pelt, -5]
      return q > .5 && a < lit ? [M.iron, .4 - 1.6 * a] : q > .1 ? [M.pelt, 1] : q > -.55 ? [M.pelt, 0] : [M.pelt, -4]
    }); s.line(claw, [3.6, 2.6, .8], M.claw, {flat: true, lift: 1})
  }, rim, lift)
}
// pull: 0 the finger lies along the frame beyond, 1 it's on the trigger. big: the grown gun. thumb: 1 on the ears of the hammer. tail: how many turns of the ring's creature are on his arm. who: for measuring, which dot belongs to what (1 gun, 2 palm, 3 trigger finger, 4 to 6 the three others, 7 thumb)
export function held({elbow, wrist, aim = 0, big = false, cock = 0, ears, spin = 0, lit = 0, fire = false, pull = 0, thumb = 0, tail = 3, shine = 0, who = false} = {}) {
  const s = arm({elbow, wrist, what: "gun"}), [X, Y] = from(wrist, aim), k = kit(s), {steel, line} = k, d = s.data; if (tail) winds(s, elbow, wrist, tail)
  if (who) s.who = new Uint8Array(s.w * s.h); const as = (n, draw) => { if (!who) return draw(); const outer = s.mask, m = s.mask = new Uint8Array(s.w * s.h), was = d.slice(); draw(); s.mask = outer; for (let i = 0; i < m.length; i++) if (m[i]) { s.who[i] = n; if (outer) outer[i] = 1 } else if (d[i * 4] !== was[i * 4]) s.who[i] = 0 }
  // Its edge only stays where it's the edge of everything; inside it becomes a quiet line
  const rimmed = (draw, inside) => { const was = d.slice(); s.group(draw, M.rim, -1.2); for (let i = 0; i < d.length; i += 4) if (d[i] === M.rim && was[i] && was[i] !== M.rim && d[i + 3] === 109) { const [m, l] = was[i] === M.pelt ? [M.pelt, 0] : inside; d[i] = m; d[i + 1] = d[i + 2] = 128; d[i + 3] = 128 + 16 * l } }
  s.turn(0, 0, -aim, 1, X, Y); try {
    // beyond the gun: his palm, pressed against the back of the grip
    as(2, () => rimmed(() => steel(smooth([[-10, 6], [-16, 4.8], [-23, 5.4], [-30, 9], [-37, 11], [-38, 17], [-37, 23], [-32, 25.4], [-28.6, 30], [-25, 32.4], [-22, 31], [-14, 22]], 3), 0), [M.pelt, -5]))
    as(1, () => revolver(s, big ? "grown" : "slim", {cock, ears, spin, lit, fire, shine, eyes: Math.max(cock, fire ? 1 : 0)}))
    if (pull > 0) { const u = 1.6 * (1 - pull); as(3, () => limb(s, k, [[1.6 + u, 16.6], [6.6 + u, 16.6]], [5.4, 5.4], [[8 + u, 17], [10.2 + u, 19.4]], {lit: 1})) }
    // before it, each as thick as on his other hand: little finger, ring finger, middle finger. One sees their last two joints; the front ones stand out before the grip like steps
    const o = thumb ? [[-14, 1], [-16, -6], [-17, -9.4]] : [[-10.6, 7.4], [-5, 11], [-.4, 15]]
    rimmed(() => {
      as(6, () => limb(s, k, [[-9.6, 32.4], [-13, 31.4]], [5.8, 5.2], [[-14.6, 30.8], [-17.4, 29.4], [-19.8, 27]]))
      as(5, () => limb(s, k, [[-6.4, 26.4], [-10.6, 25.2]], [6.6, 6], [[-12.4, 24.6], [-15.4, 23.2], [-18, 20.6]]))
      as(4, () => limb(s, k, [[-3.6, 20.4], [-7.8, 19.2]], [6.8, 6.2], [[-9.6, 18.6], [-12.6, 17.2], [-15.2, 14.8]]))
    }, [M.dark, 0])
    // his thumb with its thick ball lies across the steel: one sees the frame above it and below it
    as(7, () => rimmed(() => { steel(smooth([[-36, 11.4], [-30, 8.8], [-23, 5], [-16, 4], [-10, 4.8], [-9, 9], [-13, 11.8], [-18.4, 12.6], [-21.4, 16.4], [-24.6, 24], [-30, 25], [-36, 22]], 3), 0); limb(s, k, [[-17, 8.6], o[0], o[1]], [8, 7.2, 6.6], [[(o[1][0] + o[2][0]) / 2, (o[1][1] + o[2][1]) / 2], [(o[1][0] + 3 * o[2][0]) / 4 + .4, (o[1][1] + 3 * o[2][1]) / 4 - .2], [o[2][0], o[2][1]]], {lit: .6}) }, [M.dark, 0]))
  } finally { s.straight() }
  return s
}
