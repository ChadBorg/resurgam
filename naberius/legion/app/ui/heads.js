// His heads half turned, and how the three of them go round when he turns: each looks another way all the time, so one of them always sees you.
// Same measure as in naberius.js: the neck at 0,0, up is minus. These two look to the left of the picture.
import {MAT as M, Sheet} from "./paint.js"
import {middle, side, nape} from "./naberius.js"
import {tooth} from "./teeth.js"
const K = .8
// Half away from us: the back of his skull, both ears, a cheek, and beyond it the end of his nose. Of his eye only the glow is left at the edge
export function away({lid = 0, low = 0, tip = 0, big = K} = {}) {
  const s = new Sheet(72, 84, 40, 72), ear = p => p.map(([x, y]) => [x, y < -40 ? y + (-40 - y) * low : y]); s.turn(0, 0, tip, big)
  s.group(() => { s.poly([[-10, -28], [-20, -24.6], [-25, -21], [-25.6, -15.6], [-21, -13], [-10, -10]], M.muzzle, {flat: true, lift: -.6}); s.poly([[-12, -27], [-20, -24], [-24.4, -20.8], [-16, -21]], M.muzzle, {flat: true, lift: 1}); s.poly([[-25.8, -21], [-22.6, -21.6], [-22, -18.6], [-24.4, -17]], M.nose, {flat: true}); tooth(s, [-19.6, -13.8], [.3, 3.8], 2.5, {back: 1, dim: .6}) })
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
// The three of them while he turns to the left. at: 2 he's seen from the side, 3 half from behind. The two outer ones look to the sides, so the one that was on the left comes round behind his neck, and the one on the right in front of it.
// place(sheet, x, y, flip) from the middle of his neck. lid: of the one that's half asleep
export function three(place, at, {lid = .5, tip = 0} = {}) {
  if (at === 2) { place(nape({big: .7}), 9, -87); place(side({big: .9, low: -.22, tip}), -10, -90); place(middle({big: .72, lid}), 6, -82) }
  if (at === 3) { place(away({big: .72, low: .22}), 14, -87, true); place(away({tip}), 1, -84); place(side({big: .84, low: -.1, tip, pair: true}), -11, -88) }
}
