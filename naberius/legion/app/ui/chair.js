// His chair: old, heavy, carved, his size. 0,0 is the ground between his feet, up is minus.
import {MAT as M, Sheet, grain, soft, smooth} from "./paint.js"
const flip = p => p.map(([x, y]) => [-x, y])
const grainy = () => 0, grained = (x, y) => (soft(x * .8, y * .1) > .7 ? -1 : 0)
// hung: who hangs on it now, as letters: l and r in the torn panels, a and b on the thumbs. The spar gives a little under each. Large letters: it has just let go, and the spar springs up
export function chair(hung = "") {
  const has = k => hung.includes(k) ? 1 : hung.includes(k.toUpperCase()) ? -1 : 0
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
      const m = f === flip, d = has(m ? "r" : "l"), t = has(m ? "b" : "a"), top = [[-4, -154], [-14, -164], [-25, -168.4], [-33, -169.4 + d], [-41, -167.6], [-46, -166], [-54, -155]]
      const tear = m ? [[-45, -146.6], [-44, -150], [-42, -152], [-43, -156], [-41, -159], [-41.6, -163], [-38, -165.6], [-33, -166 + d], [-28, -165], [-25, -162], [-26, -158], [-23, -154], [-23.4, -150], [-20, -140.6]] : [[-45, -146.6], [-43, -152], [-43.4, -157], [-41, -160], [-41.6, -164], [-36, -166], [-31, -165.6 + d], [-28, -161], [-25.6, -163], [-24, -157], [-25, -152], [-22, -148], [-20, -140.6]]
      s.poly(f([[-3, -152], [-14, -164], [-25, -169], [-33, -170 + d], [-41, -168], [-46, -166.6], [-55, -154], [-49, -157.6], ...tear, [-13, -148], [-7, -140]]), M.wood, {puff: 3, bump: grainy, lift: .5})
      s.line(f([[-46, -165], [-51, -165.4], [-55, -163.6 + t], [-60, -163 + t], [-63, -164.6 + t], [-65, -168 + t]]), [4, 3.8, 3.4, 3, 2.4, 1], M.wood, {lift: 1.6}); s.line(f([[-63, -166 + t], [-65, -169 + t]]), 1, M.gold, {lift: -.4})
      for (const p of [[[-43, -166], [-43.8, -157], [-45, -149]], [[-22, -167], [-21.6, -156], [-20.4, -143]]]) s.line(f(p), [2, 1.6, 1], M.wood, {lift: 1.6})
      s.line(f([[-12, -160], [-13, -149]]), 1.4, M.wood, {lift: 1.4})
      s.line(f(top), 1.6, M.gold, {lift: -.2})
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
  s.poly([[-46, -22], [46, -22], [44, -7], [22, -4.6], [-8, -5.4], [-44, -7]], M.dark, {flat: true, lift: -1})          // it's dark under it
  s.group(() => { s.poly([[-46, -26], [46, -26], [46, -19], [-46, -19]], M.wood, {flat: true, lift: -.2}); s.line([[-46, -22], [46, -22]], 1, M.gold, {lift: -.6}) }, M.dark, 0)          // its front edge
  for (const f of [p => p, flip]) {
    s.group(() => {                                      // the front posts end in a claw on a ball
      s.poly(f([[-58, -40], [-46, -40], [-46.6, -14], [-49, -8], [-55, -8], [-57.4, -14]]), M.wood, W)
      for (const [y, w] of [[-33, 7], [-18, 6.6]]) s.poly(f([[-52 - w, y - 2.4], [-52 + w, y - 2.4], [-52 + w, y + 2.4], [-52 - w, y + 2.4]]), M.wood, {puff: 2, lift: 1})
      s.line(f([[-58, -33], [-46, -33]]), 1.2, M.gold); s.line(f([[-52, -29], [-52, -21]]), 1, M.gold, {lift: -.4})
      s.poly(smooth(f([[-57, -5], [-52, -8], [-47, -5], [-47, 1], [-52, 4], [-57, 1]]), 3), M.gold, {puff: 4, lift: -.4})
      for (const x of [-57, -52, -47]) s.line(f([[-52, -11], [x, -7], [x * 1.004, 0]]), [3.4, 2.4, 1.4], M.wood, {lift: 1.2})
    })
    s.poly(f([[-40, -47], [-50, -47], [-64, -42], [-64, -36], [-44, -36]]), M.wood, {...W, lift: .5})          // the arm rest comes towards us
  }
  // no two feet alike: a corner has broken off the one on the right, the other has lost its gold where he puts his foot
  s.poly([[52.6, 4.6], [53.4, 1], [55.4, .4], [56.4, -2], [59, -2.6], [59, 5]], M.wood, {flat: true, lift: -2}); s.line([[53, 1], [55, 0], [56.4, -2.4]], 1, M.gold, {lift: -3}); s.line([[49, -6], [50.4, -3], [49.6, 0]], 1, M.gold, {lift: -3}); s.dot(61, 3, M.gold, -2, 2, 1)
  s.poly([[-50, -4], [-47.6, -5], [-46.6, -1], [-49.6, 1]], M.wood, {flat: true, lift: 0}); s.line([[-55, 1.6], [-51, 2.6]], 1, M.gold, {lift: -3})
  return s
}
// A skull with a candle on it, on the floor beside the chair. 0,0 is what it stands on. Drawn by hand, in the eight steps of its bone (k: a hole): turned by a third, and it stands on its jaw and on the back of its head.
// The brow is the brightest, the sockets the darkest; the far one is cut off by the bridge of the nose; behind the cheekbone lies the temple, and under it it's black. See reference/candles/LEARNED.md, S1 to S9
const SKULL = [
  "......55553334....",
  "....5555664243355.",
  "...55666664243335.",
  "..5566666644243325",
  "..5566776542333225",
  "..6666776543223215",
  ".57655666653122215",
  ".51k654kkk16311224",
  "4kkk65kkkkk6411224",
  ".4k1655kkkk5421224",
  ".565k6532115543223",
  "..51k665665444321.",
  "..5kk165553111121.",
  "..56566554k21111..",
  "..34434334541k11..",
  "..747474655k43k...",
  "..kkkkkkk454kkk...",
  "..65656564543kk...",
  "..4555555543kkk...",
  "...45555443kk.....",
  "..kkkkkkkkkkk....."]
export function skull() {
  const s = new Sheet(18, 21, 9, 19); SKULL.forEach((r, j) => [...r].forEach((c, i) => { if (c !== ".") s.put(i, j, M.relic, 0, 0, ((c === "k" ? -.4 : +c) + .3 - 5.5) * 2) })); return s
}
