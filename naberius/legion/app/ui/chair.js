// His chair: old, heavy, carved, his size. 0,0 is the ground between his feet, up is minus.
import {MAT as M, Sheet, grain, soft, smooth} from "./paint.js"
const flip = p => p.map(([x, y]) => [-x, y])
const grainy = () => 0, grained = (x, y) => (soft(x * .8, y * .1) > .7 ? -1 : 0)
export function chair(right = true) {
  const s = new Sheet(140, 190, 70, 180), W = {puff: 3, tone: grained}
  // the back: a pointed arch of black wood around worn velvet
  s.group(() => {
    s.poly([[-42, -36], [-43, -100], [-40, -124], [-31, -139], [-18, -148], [-7, -156], [0, -166], [7, -156], [18, -148], [31, -139], [40, -124], [43, -100], [42, -36]], M.wood, W)
    s.poly([[-34, -36], [-35, -100], [-32, -119], [-24, -132], [-12, -140], [0, -146], [12, -140], [24, -132], [32, -119], [35, -100], [34, -36]], M.dark, {flat: true, lift: 1})
    s.poly([[-31, -36], [-32, -100], [-29, -117], [-22, -128], [-11, -136], [0, -141], [11, -136], [22, -128], [29, -117], [32, -100], [31, -36]], M.lining, {puff: 9, lift: -.9})
    for (let j = 0; j < 9; j++) for (let i = -4; i <= 4; i++) { const x = i * 7.5 + (j % 2 ? 3.75 : 0), y = -128 + j * 7.5; if (Math.abs(x) < 28 && y > -134 + Math.abs(x) * .55) { s.dot(x, y + 1, M.lining, -2.6); s.dot(x, y, M.gold, -1.2) } }
  })
  // carved wings over the arch, an eye where they meet
  s.group(() => {
    for (const f of [p => p, flip]) {
      s.poly(f([[-3, -152], [-14, -164], [-30, -170], [-46, -166], [-55, -154], [-47, -157], [-43, -148], [-37, -154], [-32, -144], [-26, -151], [-20, -141], [-13, -148], [-7, -140]]), M.wood, {puff: 3, bump: grainy, lift: .5})
      for (const [x, y] of [[-43, -149], [-32, -145], [-20, -142]]) s.line(f([[-12, -160], [x, y]]), 1.4, M.wood, {lift: 1.4})
      s.line(f([[-4, -154], [-14, -164], [-30, -170], [-46, -166], [-54, -155]]), 1.6, M.gold, {lift: -.2})
    }
    s.poly(smooth([[-10, -153], [0, -161], [10, -153], [0, -145]], 5), M.wood, {puff: 4, lift: .8})
    s.poly([[-6, -153], [0, -157], [6, -153], [0, -149]], M.gold, {puff: 2}); s.poly([[-2, -153], [0, -156], [2, -153], [0, -150]], M.eye, {flat: true, lift: 0})
  })
  for (const f of [p => p, flip]) {
    // the posts at the back with their finials
    s.group(() => {
      s.poly(f([[-47, -30], [-47, -128], [-39, -128], [-39, -30]]), M.wood, W)
      for (const y of [-52, -76, -100, -122]) s.poly(f([[-48.4, y - 2], [-37.6, y - 2], [-37.6, y + 2], [-48.4, y + 2]]), M.wood, {puff: 2, lift: .9})
      for (const y of [-126, -73]) s.line(f([[-48, y], [-38, y]]), 1.4, M.gold)
      s.poly(smooth(f([[-47, -128], [-48, -134], [-45, -139], [-43, -150], [-41, -139], [-38, -134], [-39, -128]]), 3), M.wood, {puff: 3, lift: .6})
      s.poly(smooth(f([[-45.6, -132], [-43, -136], [-40.4, -132], [-43, -128]]), 3), M.gold, {puff: 2})
    })
  }
  // the seat, a carved board with the marks of the 72 on it
  s.group(() => { s.poly([[-46, -44], [46, -44], [46, -24], [-46, -24]], M.wood, W); s.line([[-46, -42], [46, -42]], 1.4, M.gold, {lift: -.4}); s.line([[-46, -26], [46, -26]], 1, M.gold, {lift: -.8}); for (let i = -6; i <= 6; i++) { s.line([[i * 6.4 - 2, -36], [i * 6.4, -32], [i * 6.4 + 2, -36]], 1, M.gold, {lift: -1}); s.dot(i * 6.4, -38, M.gold, -.8) } })
  for (const f of [p => p, flip]) {
    s.group(() => {                                      // the front posts end in a claw on a ball
      s.poly(f([[-58, -60], [-46, -60], [-46.6, -14], [-49, -8], [-55, -8], [-57.4, -14]]), M.wood, W)
      for (const [y, w] of [[-52, 7.6], [-36, 7], [-18, 6.6]]) s.poly(f([[-52 - w, y - 2.4], [-52 + w, y - 2.4], [-52 + w, y + 2.4], [-52 - w, y + 2.4]]), M.wood, {puff: 2, lift: 1})
      s.line(f([[-58, -36], [-46, -36]]), 1.2, M.gold); s.line(f([[-52, -31], [-52, -22]]), 1, M.gold, {lift: -.4}); s.line(f([[-52, -48], [-52, -41]]), 1, M.gold, {lift: -.4})
      s.poly(smooth(f([[-57, -5], [-52, -8], [-47, -5], [-47, 1], [-52, 4], [-57, 1]]), 3), M.gold, {puff: 4, lift: -.4})
      for (const x of [-57, -52, -47]) s.line(f([[-52, -11], [x, -7], [x * 1.004, 0]]), [3.4, 2.4, 1.4], M.wood, {lift: 1.2})
    })
    s.group(() => {                                      // the arm rest comes towards us and ends in a skull
      s.poly(f([[-40, -68], [-49, -68], [-61, -63], [-61, -56], [-44, -56]]), M.wood, {...W, lift: .5})
      if (f === flip && !right) return; s.poly(smooth(f([[-60, -64], [-57, -70], [-52, -72], [-47, -70], [-44, -64], [-46, -59], [-47.6, -53], [-52, -51], [-56.4, -53], [-58, -59]]), 3), M.bone, {puff: 5, lift: -1.6, bump: (x, y) => .5 * soft(x * .6, y * .6)})
      for (const x of [-55.4, -48.6]) s.poly(smooth(f([[x - 2.2, -63], [x, -65], [x + 2.2, -63], [x + 1.6, -60.4], [x - 1.6, -60.4]]), 2), M.dark, {flat: true})
      s.poly(f([[-52, -60.6], [-50.8, -57.4], [-53.2, -57.4]]), M.dark, {flat: true}); for (const x of [-55, -53, -51, -49]) s.dot(f([[x, 0]])[0][0], -55, M.dark, 0, 1, 2)
    })
  }
  return s
}
