// His chair: old, heavy, carved, his size. 0,0 is the ground between his feet, up is minus.
import {MAT as M, F, Sheet, grain, soft, smooth, woven} from "./paint.js"
const flip = p => p.map(([x, y]) => [-x, y])
// Wood in three tones: long grain that bends round a knot here and there. across: the board lies on its side
export const wood = (seed = 0, across = false) => (x, y) => { if (across) [x, y] = [y, x]; const k = soft(x * .11 + seed, y * .05 + seed * 3), v = soft(x * 1.5 + 5 * k + seed * 7, y * .06 + seed), f = soft(x * 3.4 + 7 * k, y * .1 + seed); return (v > .68 ? -1.3 : v < .27 ? 1 : 0) + (f > .84 ? -1 : 0) }
const plain = seed => ({puff: 2, tone: wood(seed)})
// A moulding across a post: a round bar with light above and shade below
const bar = (s, x0, x1, y, h, seed = 1) => { s.poly([[x0, y - h / 2], [x1, y - h / 2], [x1, y + h / 2], [x0, y + h / 2]], M.wood, {puff: h * .45, lift: .8, tone: wood(seed, true)}); s.line([[x0 + .4, y - h / 2 + .4], [x1 - .4, y - h / 2 + .4]], .4, M.wood, {lift: 2.4}) }
const groove = (s, p, w = .5) => { s.line(p, w, M.wood, {lift: -2.4}); s.line(p.map(([x, y]) => [x + .4, y + .3]), .4, M.wood, {lift: 1.6}) }
// Leaves carved into a post, one over the other
const leaves = (s, x, y0, y1, w) => { for (let y = y0; y < y1; y += 4.4) for (const d of [-1, 1]) { s.poly(smooth([[x, y], [x + d * w, y + .4], [x + d * w * .9, y + 2.8], [x, y + 4.4]], 3), M.wood, {puff: 1.2, lift: .9}); s.line([[x + d * .3, y + 3.8], [x + d * w * .8, y + 1.2]], .4, M.wood, {lift: -1.6}) } }
export const finial = (s, f, x, y) => { s.poly(smooth(f([[x - 4, y], [x - 5, y - 6], [x - 2, y - 11], [x, y - 22], [x + 2, y - 11], [x + 5, y - 6], [x + 4, y]]), 3), M.wood, {puff: 2.4, lift: .5, tone: wood(4)}); s.poly(smooth(f([[x - 2.8, y - 4.6], [x, y - 9], [x + 2.8, y - 4.6], [x, y - .6]]), 3), M.gold, {puff: 1.6}); s.line(f([[x, y - 7.4], [x, y - 2]]), .5, M.gold, {lift: -2.4}); s.line(f([[x, y - 12], [x, y - 19]]), .5, M.gold, {lift: -.4}) }
// left, right: what the arm rests end in, "skull" or "scroll"
export function chair(left = "skull", right = "skull") {
  const s = new Sheet(140, 190, 70, 180)
  // the back: a pointed arch of black wood around worn velvet
  s.group(() => {
    const arch = (g, h) => [[-42 + g, -36], [-43 + g, -100], [-40 + g, -124 + g * .3], [-31 + g * .9, -139 + g * .6], [-18 + g * .55, -148 + g * .9], [-7 + g * .3, -156 + g * 1.1], [0, -166 + g * 1.4], [7 - g * .3, -156 + g * 1.1], [18 - g * .55, -148 + g * .9], [31 - g * .9, -139 + g * .6], [40 - g, -124 + g * .3], [43 - g, -100], [42 - g, -36]]
    s.poly(arch(0), M.wood, {puff: 3, tone: wood(2)}); s.line(arch(2.6), .5, M.wood, {lift: -2.4}); s.line(arch(3.1), .4, M.wood, {lift: 1.8}); s.line(arch(5.4), 1, M.gold, {lift: -.7, tone: (x, y, t) => (Math.floor(t * 9) % 3 === 0 ? -1.4 : 0)})
    for (const f of [p => p, flip]) for (const [x, y] of [[-38.6, -96], [-38.6, -84], [-38.4, -108], [-36, -121], [-28, -134], [-17, -142.6]]) { s.poly(f([[x - 1.6, y], [x, y - 2.6], [x + 1.6, y], [x, y + 2.6]]), M.gold, {puff: 1, lift: -.4}); s.dot(f([[x, y]])[0][0] - .3, y - .3, M.dark, 0, .8, .8) }
    s.poly([[-34, -36], [-35, -100], [-32, -119], [-24, -132], [-12, -140], [0, -146], [12, -140], [24, -132], [32, -119], [35, -100], [34, -36]], M.dark, {flat: true, lift: 1})
    const inside = [[-31, -36], [-32, -100], [-29, -117], [-22, -128], [-11, -136], [0, -141], [11, -136], [22, -128], [29, -117], [32, -100], [31, -36]]
    s.poly(inside, M.lining, {puff: 5, lift: .1, bump: (x, y) => 1.5 * Math.sin((x + y) * .42) * Math.sin((x - y) * .42), tone: (x, y) => .9 * woven(x * F, y * F)}); s.line(inside, .7, M.gold, {lift: -1})
    for (let j = 0; j < 9; j++) for (let i = -4; i <= 4; i++) { const x = i * 7.5 + (j % 2 ? 3.75 : 0), y = -128 + j * 7.5; if (Math.abs(x) < 28 && y > -134 + Math.abs(x) * .55) { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) s.line([[x, y], [x + a * 2.6, y + b * 2.6]], .4, M.lining, {lift: b < 0 ? -2 : 1.6}); s.dot(x - .7, y - .7, M.gold, -.2, 1.5, 1.5); s.dot(x - .7, y - .7, M.gold, 2.4, .7, .7) } }      // deep buttoned
  })
  // carved wings over the arch, an eye where they meet
  s.group(() => {
    for (const f of [p => p, flip]) {
      s.poly(f([[-3, -152], [-14, -164], [-30, -170], [-46, -166], [-55, -154], [-47, -157], [-43, -148], [-37, -154], [-32, -144], [-26, -151], [-20, -141], [-13, -148], [-7, -140]]), M.wood, {puff: 2, lift: .6, tone: (x, y) => (soft(x * .6 + 3, y * .6) > .74 ? -1 : 0)})
      for (const [x, y, u, v] of [[-47, -157, -38, -163], [-43, -149, -30, -161], [-37, -154, -27, -163], [-32, -145, -20, -158], [-26, -151, -20, -160], [-20, -142, -13, -154], [-13, -148, -10, -156]]) { const m = [(x + u) / 2 + 1, (y + v) / 2 - 1.4], big = [-149, -145, -142].includes(y); s.line(smooth(f([[u, v], m, [x, y]]), 4, false), big ? 1.5 : .5, M.wood, {lift: big ? 1.6 : -2}); if (big) s.line(smooth(f([[u + 1, v + .8], [m[0] + 1, m[1] + .8], [x + .8, y]]), 4, false), .4, M.wood, {lift: -2.6}) }
      s.line(smooth(f([[-4, -154], [-14, -164], [-30, -170], [-46, -166], [-54, -155]]), 4, false), 1.9, M.gold, {lift: -.2, tone: (x, y, t) => (Math.floor(t * 2) % 5 === 0 ? -1.6 : 0)}); for (const [x, y] of [[-14, -164], [-30, -170], [-46, -166]]) { const [p] = f([[x, y]]); s.dot(p[0] - 1.1, y - 1, M.gold, 1, 2.2, 2); s.dot(p[0] - .5, y - .4, M.gold, -2.6, .8, .8) } lockhorn(s, f, -54, -155)
    }
    s.poly(smooth([[-11, -153], [0, -162], [11, -153], [0, -144]], 6), M.wood, {puff: 3, lift: .8, tone: wood(6)}); for (let i = 0; i < 14; i++) { const a = i / 7 * Math.PI; s.line([[7.4 * Math.cos(a), -153 + 5.6 * Math.sin(a)], [9.4 * Math.cos(a), -153 + 7.2 * Math.sin(a)]], .5, M.gold, {lift: -.6}) }
    s.poly(smooth([[-7, -153], [0, -157.6], [7, -153], [0, -148.4]], 5), M.gold, {puff: 1.6}); s.poly(smooth([[-5.2, -153], [0, -156], [5.2, -153], [0, -150]], 5), M.dark, {flat: true, lift: -1}); s.poly(smooth([[-2.6, -153], [0, -156], [2.6, -153], [0, -150]], 4), M.eye, {flat: true, lift: 1}); s.line([[0, -155.4], [0, -150.6]], .7, M.dark, {lift: -1}); s.dot(-1.6, -155, M.white, 4, .9, .9)
  })
  for (const f of [p => p, flip]) {
    // the posts at the back with their finials
    s.group(() => {
      s.poly(f([[-47, -30], [-47, -128], [-39, -128], [-39, -30]]), M.wood, plain(3)); for (const [a, b] of [[-119, -104], [-97, -80], [-72, -56]]) for (const x of [-45, -43, -41]) groove(s, f([[x, a], [x, b]]), .5)
      for (const y of [-52, -76, -100, -122]) { const [a, b] = f([[-48.4, 0], [-37.6, 0]]).map(p => p[0]).sort((p, q) => p - q); bar(s, a, b, y, 4, y) }
      for (const y of [-126, -73]) s.line(f([[-48, y], [-38, y]]), 1.4, M.gold, {tone: x => (Math.floor(x * F) % 4 === 0 ? -1.4 : 0)})
      finial(s, f, -43, -128)
    })
  }
  // the seat, a carved board with the marks of the 72 on it
  s.group(() => { s.poly([[-46, -44], [46, -44], [46, -24], [-46, -24]], M.wood, {puff: 2, tone: wood(7, true)}); s.line([[-46, -42], [46, -42]], 1.4, M.gold, {lift: -.4}); s.line([[-46, -26], [46, -26]], 1, M.gold, {lift: -.8}); for (let i = -6; i <= 6; i++) { s.line([[i * 6.4 - 2, -36], [i * 6.4, -32], [i * 6.4 + 2, -36]], .7, M.gold, {lift: -1}); s.dot(i * 6.4 - .4, -38, M.gold, -.4, .9, .9); s.line([[i * 6.4 + 3.2, -40], [i * 6.4 + 3.2, -29]], .4, M.wood, {lift: -2}) } })
  for (const [f, end] of [[p => p, left], [flip, right]]) {
    s.group(() => {                                      // the front posts end in a claw on a ball
      s.poly(f([[-58, -60], [-46, -60], [-46.6, -14], [-49, -8], [-55, -8], [-57.4, -14]]), M.wood, plain(8)); leaves(s, f([[-52, 0]])[0][0], -48, -39.4, 3); leaves(s, f([[-52, 0]])[0][0], -32, -21, 3)
      for (const [y, w] of [[-52, 7.6], [-36, 7], [-18, 6.6]]) { const x = f([[-52, 0]])[0][0]; bar(s, x - w, x + w, y, 4.8, y) }
      s.line(f([[-58.6, -36], [-45.4, -36]]), 1.4, M.gold, {tone: x => (Math.floor(x * F) % 5 === 0 ? -1.6 : 0)}); for (const x of [-56.6, -47.4]) groove(s, f([[x, -48], [x, -40]]), .4)
      s.poly(smooth(f([[-57, -5], [-52, -8], [-47, -5], [-47, 1], [-52, 4], [-57, 1]]), 4), M.gold, {puff: 4, lift: 0}); const [q] = f([[-55, -4.4]]); s.poly([[q[0] - .8, -4.6], [q[0] + 1.4, -5], [q[0] + .8, -2.6], [q[0] - 1, -2.4]], M.gold, {flat: true, lift: 3.4})
      for (const x of [-57, -52, -47]) { s.line(f([[-52, -11], [(x - 52) / 2, -10], [x, -7], [x * 1.004, 0]]), [3.4, 3, 2.4, 1.2], M.wood, {lift: 1.2}); const [p] = f([[x, -1]]); lockclaw(s, p[0], -.6) }
    })
    s.group(() => {                                      // the arm rest comes towards us and ends in a skull
      s.poly(f([[-40, -68], [-49, -68], [-61, -63], [-61, -56], [-44, -56]]), M.wood, {puff: 2, lift: .5, tone: wood(9, true)}); const X = f([[-52, 0]])[0][0], d = f([[1, 0]])[0][0]
      if (end !== "skull") { const p = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * Math.PI * 3.4, r = 6.4 - i * .2; p.push([X + r * Math.cos(a), -61 + r * Math.sin(a)]) } s.line(p, 2.4, M.wood, {lift: 1}); s.dot(X - 1, -62, M.gold, 1, 2, 2); return }
      s.poly(smooth(f([[-60, -64], [-57, -70], [-52, -72], [-47, -70], [-44, -64], [-45.4, -59.6], [-47, -57], [-47.4, -53], [-52, -51], [-56.6, -53], [-57, -57], [-58.6, -59.6]]), 4), M.bone, {puff: 5, lift: -.8})
      for (const x of [-55.6, -48.4]) { s.poly(smooth(f([[x - 2.6, -62.6], [x - .4, -65], [x + 2.4, -63.6], [x + 2, -60.4], [x - 1.4, -59.8]]), 4), M.dark, {flat: true, lift: -1}); s.line(smooth(f([[x - 2.8, -64.6], [x - .4, -66.2], [x + 2.6, -64.8]]), 3, false), .5, M.bone, {lift: .8}); s.dot(f([[x, 0]])[0][0] - .3, -62.4, M.eye, -1.6, .8, .8) }
      s.poly(f([[-52, -60.6], [-50.6, -57], [-52, -57.8], [-53.4, -57]]), M.dark, {flat: true}); for (const a of [-1, 1]) s.line([[X + a * 5, -58.4], [X + a * 3.4, -57.4], [X + a * 3, -55]], .4, M.bone, {lift: -2.4})
      s.line([[X - 4, -54.8], [X + 4, -54.8]], .5, M.dark); for (let i = -4; i <= 4; i++) s.line([[X + i * .95, -56.4], [X + i * .95, -53.2]], .4, M.dark, {lift: 0})
      s.line([[X + d * 1, -72], [X + d * 2.6, -69.4], [X + d * 1.6, -68], [X + d * 3.4, -65.6]], .4, M.bone, {lift: -3}); s.line([[X + d * 2.6, -69.4], [X + d * 4.6, -69]], .4, M.bone, {lift: -2.6})      // a crack, and a chip out of the crown
      s.poly([[X - d * 6.2, -68.6], [X - d * 4.4, -69.8], [X - d * 4.6, -67.8]], M.bone, {flat: true, lift: -3})
    })
  }
  return s
}
const lockhorn = (s, f, x, y) => s.poly(f([[x - .6, y + 1], [x + 1.8, y - 1], [x - .4, y + 5]]), M.gold, {flat: true, lift: .4})
const lockclaw = (s, x, y) => { s.poly([[x - .8, y], [x + .8, y], [x, y + 3.2]], M.bone, {flat: true, lift: 0}) }
