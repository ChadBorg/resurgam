// His heads half turned, and how the three of them go round when he turns: each looks another way all the time, so one of them always sees you.
// Same measure as in naberius.js: the neck at 0,0, up is minus. These two look to the left of the picture.
import {MAT as M, Sheet} from "./paint.js"
import {middle, side, nape} from "./naberius.js"
const K = .8
// Half towards us: the long nose comes out to the side and forward, the eye that's further away is narrow at its edge. low: how much shorter the ears are
export function quarter({lid = 0, low = 0, tip = 0, big = K} = {}) {
  const s = new Sheet(72, 84, 40, 72), ear = p => p.map(([x, y]) => [x, y < -40 ? y + (-40 - y) * low : y]); s.turn(0, 0, tip, big)
  s.group(() => {
    s.poly(ear([[-14, -40], [-15, -60], [-12.4, -63], [-9.6, -57], [-7, -50], [-3, -43]]), M.fur, {puff: 3}); s.poly(ear([[-12.4, -43], [-13, -56], [-10.6, -55], [-7.6, -46]]), M.ear, {flat: true, lift: -.8})          // the ear further away
    s.poly(ear([[0, -42], [3, -52], [8, -60], [12.6, -65], [16, -62], [18.6, -50], [19, -36]]), M.fur, {puff: 3}); s.poly(ear([[4.6, -43], [7, -51], [12, -59], [14.4, -54], [13.6, -42]]), M.ear, {flat: true, lift: -.4})
    s.poly([[-15, -38], [-11, -43], [-4, -46], [6, -46], [14, -43], [18.6, -37], [21, -27], [21.6, -19], [25, -12], [20.4, -12.6], [22, -4], [16.6, -6.6], [17, 1], [11, -3], [7, 2], [1, -2], [-5, -1], [-9, -6], [-14, -9], [-16.4, -20], [-16.6, -30]], M.fur, {flat: true, lift: 0})
    s.poly([[-9, -31], [-1, -30], [2, -22], [0, -9], [-4, -3], [-14, -1.6], [-20.4, -3.4], [-22, -7.4], [-24.4, -12], [-23, -18], [-16, -23]], M.snout, {flat: true, lift: -1.4})
    s.poly([[-13.6, -38], [-10, -42.4], [-3, -44.6], [1, -43], [-2, -37], [-8, -34]], M.fur, {flat: true, lift: 1.4}); s.poly([[2, -43], [9, -44], [14, -41], [17, -36], [10, -35], [4, -37]], M.fur, {flat: true, lift: .6})
    s.poly([[8, -26], [14, -28], [20, -24], [20.6, -18], [23.6, -13], [19.4, -13.4], [20.8, -6], [15.8, -8], [15.8, -1.4], [10.6, -5], [7, -1], [5, -10]], M.mane, {flat: true, lift: 0}); for (const q of [[[11, -22], [16.6, -22.4], [14, -15]], [[10, -13], [15.6, -14], [13, -7]]]) s.poly(q, M.mane, {flat: true, lift: 1.4}); s.line([[8, -27], [5.6, -17], [7, -6]], 1, M.fur, {lift: -2.4})
  })
  // the nose: it begins between the eyes and ends well outside of his cheek. Its own edge is only there where nothing of his face lies behind it
  const long = [[-9, -31], [-1, -30], [2, -22], [0, -12], [-3, -8.6], [-15, -5.6], [-22, -7.4], [-24.4, -12], [-23, -18], [-16, -23]]
  s.poly(long, M.snout, {flat: true, lift: 0}); s.line([[2.4, -26], [2.6, -20], [.8, -12]], 1, M.fur, {lift: -2.4}); s.poly([[-9, -31], [-2, -30], [-6, -24], [-14, -18.4], [-22, -16.6], [-17, -22.4]], M.snout, {flat: true, lift: 1.4}); s.line([[-22.6, -7.8], [-14, -7], [-5, -9.6], [0, -14]], 1, M.nose)
  s.poly([[-24.8, -18], [-20, -19], [-17.6, -16], [-20.6, -12.4], [-24.4, -13]], M.nose, {flat: true, lift: -.4}); s.dot(-23, -18, M.white, -1.5, 2, 1); for (const [x, y, w, h] of [[-21, -7, 2, 4], [-17, -6.4, 1, 2], [-12.6, -6.4, 2, 3], [-8, -7.6, 1, 2]]) s.dot(x, y, M.bone, .8, w, h)
  for (const [x, w, y] of [[-12.6, .56, -28], [5, 1, -27.4]]) { const e = x < 0 ? -1 : 1, E = p => p.map(([a, b]) => [x + a * w * e, y + b]), o = 1 - lid          // the further one is only half as wide
    if (lid > .9) { s.line(E([[4.6, -1], [0, 1.6], [-3.6, 1]]), 1.2, M.eye, {lift: -2.4}); s.line(E([[5.4, -5], [-5, -.4]]), 2.2, M.fur, {lift: 1.4}); continue }
    s.poly(E([[6, -5], [-5, 0], [-4, 4.4], [1, 5.6], [5.4, 2.4]]), M.dark, {flat: true, lift: -1}); s.poly(E([[5, -4], [-4, .6], [-3, .6 + 3 * o], [1, .4 + 4 * o], [4.4, -2.6 + 4.2 * o]]), M.eye, {flat: true, lift: 1}); s.poly(E([[7, -8], [6, -4.8], [-5, 0], [-6, -2.2], [1, -5.6]]), M.fur, {flat: true, lift: 1.7}); if (lid < .5) s.dot(x - 1, y - 1, M.eye, 3.4, 1, 2) }
  return s.straight()
}
// Half away from us: the back of his skull, both ears, a cheek, and beyond it the end of his nose. Of his eye only the glow is left at the edge
export function away({lid = 0, low = 0, tip = 0, big = K} = {}) {
  const s = new Sheet(72, 84, 40, 72), ear = p => p.map(([x, y]) => [x, y < -40 ? y + (-40 - y) * low : y]); s.turn(0, 0, tip, big)
  s.group(() => { s.poly([[-10, -28], [-20, -24.6], [-25, -21], [-25.6, -15.6], [-21, -13], [-10, -10]], M.muzzle, {flat: true, lift: -.6}); s.poly([[-12, -27], [-20, -24], [-24.4, -20.8], [-16, -21]], M.muzzle, {flat: true, lift: 1}); s.poly([[-25.8, -21], [-22.6, -21.6], [-22, -18.6], [-24.4, -17]], M.nose, {flat: true}); for (const x of [-22.6, -18]) s.dot(x, -13.4, M.bone, .4, 1, 2) })
  s.group(() => {
    s.poly(ear([[-16, -38], [-18.6, -56], [-16.4, -61], [-12, -56], [-8, -48], [-5, -42]]), M.fur, {puff: 3}); s.poly(ear([[2, -42], [6, -50], [10, -57], [15, -64], [18, -60], [19.6, -48], [18.4, -36]]), M.fur, {puff: 3}); s.poly(ear([[8, -46], [12, -54], [15.4, -60.6], [17, -52], [16, -42]]), M.fur, {flat: true, lift: 1.2})
    s.poly([[-17, -37], [-12, -43], [-4, -46], [7, -45.6], [15, -42.6], [19, -36], [21, -26], [21, -18], [24, -10], [19.6, -11.6], [20.6, -3], [15, -5.6], [15, 2], [9, -1.6], [5, 5], [0, 0], [-4, 4], [-8, -3], [-13, -1], [-12.6, -8], [-17, -10], [-15.4, -16], [-18.6, -20], [-18, -30]], M.fur, {flat: true, lift: 0})
    s.poly([[-15.6, -36], [-11, -41.6], [-3, -44.4], [2, -42], [0, -32], [-6, -25], [-13, -26]], M.fur, {flat: true, lift: 1.4}); s.poly([[4, -43], [12, -42], [17, -36], [18.6, -28], [12, -27], [6, -33]], M.fur, {flat: true, lift: .5})
    s.poly([[-17, -27], [-11, -24], [-8, -14], [-10, -4], [-12, -8.6], [-15.4, -10], [-14.4, -16.4], [-17, -20]], M.mane, {flat: true, lift: .2}); s.poly([[19.6, -27], [13, -24], [10, -14], [12, -4], [15, -7], [19.4, -6], [18.6, -13], [21, -12]], M.mane, {flat: true, lift: 0}); for (const q of [[[-5, -20], [.6, -21], [-2, -12]], [[4, -18], [9, -19], [7, -10]], [[-3, -9], [2, -10], [0, -2.6]], [[-14.6, -20], [-10, -20], [-12, -13]]]) s.poly(q, M.mane, {flat: true, lift: 1.4})
    s.line([[2, -45], [3, -30], [4, -18], [3, 3]], 1, M.fur, {lift: -2.6}); s.line([[-10, -44.6], [-4, -46], [7, -45.6]], 1, M.fur, {lift: 2})
  })
  if (lid < .9) s.dot(-18, -26.4, M.eye, 1, 2, 1)
  return s.straight()
}
// The three of them while he turns to the left. at: 1 half round, 2 he's seen from the side, 3 half from behind. The two outer ones look to the sides, so the one that was on the left comes round behind his neck, and the one on the right in front of it.
// place(sheet, x, y, flip) from the middle of his neck. lid: of the one that's half asleep
export function three(place, at, {lid = .5, tip = 0} = {}) {
  if (at === 1) { place(away({big: .72, low: .22}), -13, -87); place(quarter({tip}), -5, -84); place(quarter({big: .74, low: .3, lid}), 13, -83, true) }
  if (at === 2) { place(nape({big: .7}), 9, -87); place(side({big: .9, low: -.22, tip}), -10, -90); place(middle({big: .72, lid}), 6, -82) }
  if (at === 3) { place(away({big: .72, low: .22}), 14, -87, true); place(away({tip}), 1, -84); place(side({big: .84, low: -.1, tip, pair: true}), -11, -88) }
}
