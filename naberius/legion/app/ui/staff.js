// His staff. 0,0 is where its foot stands. lit: 0 asleep, up to 1 while something burns, then it burns in that colour. Three of them, until one is chosen.
import {MAT as M, Sheet, grain} from "./paint.js"
const black = (x, y) => (grain(x >> 1, y >> 2) > .8 ? -1.4 : 0)
const shaft = (s, p, w) => { s.group(() => { s.line(p, w, M.pelt, {tone: black}); s.line(p.map(([x, y]) => [x - 1.2, y]), 1, M.pelt, {lift: 2.2}) }); s.group(() => s.poly([[-2, -3], [2, -3], [.6, 5], [-.6, 5]], M.iron, {puff: 1.6, lift: .6}), M.dark) }
const cord = (s, x, y, n, w = 5) => { for (let i = 0; i < n; i++) s.line([[x - w / 2, y - i * 2.4], [x + w / 2, y - i * 2.4 - 1.2]], 1.4, M.coat, {lift: i % 2 ? -.6 : .8}) }          // where he holds it
// 1: the leg of some great crow, black and knuckled, that will not let go of a dead coal
function claw(lit) {
  const s = new Sheet(80, 170, 40, 160); s.turn(0, 0, 5, 1)
  const toe = (joints, nail) => s.group(() => { for (let i = 1; i < joints.length; i++) s.line([joints[i - 1], joints[i]], [3.6, 3], M.pelt, {lift: .2, tone: (x, y, t) => (Math.floor(t * 3) % 2 ? 1.6 : -.4)}); for (const [x, y] of joints.slice(1)) s.poly([[x - 2.6, y], [x, y - 2.8], [x + 2.6, y], [x, y + 2.6]], M.pelt, {flat: true, lift: 2}); s.line([joints[joints.length - 1], ...nail], [3.2, 2.4, 1.6, .7], M.claw, {tone: (x, y, t) => -2.2 + t * 1.1}) })
  shaft(s, [[0, 0], [1.4, -14], [-2, -31], [2.6, -49], [-1.4, -67], [2, -85], [-1, -98]], [3, 3.4, 4, 3.8, 4.4, 4.2, 4.6]); s.group(() => { s.line([[-2, -31], [-6, -35], [-7, -39]], [2.6, 1.8, 1], M.pelt); s.line([[2.6, -49], [6, -54]], [2.4, 1], M.pelt) }); cord(s, .2, -57, 6, 5.4)
  toe([[0, -102], [7, -112], [9, -124]], [[7, -132], [2, -137], [-4, -137.6]])                                                        // the one behind
  s.group(() => {                                        // the coal: broken faces, and in its cracks what's left of a fire
    s.poly([[-7, -118], [-6.4, -125], [-1, -129.6], [5, -127], [7, -120], [3, -113.4], [-4, -113]], M.dark, {flat: true}); s.poly([[-5, -118.6], [-4, -124.6], [-1, -127.6], [0, -121], [-3, -116]], M.pelt, {flat: true, lift: .4}); s.poly([[1, -121], [.6, -127.6], [4.4, -125.4], [5.4, -120]], M.pelt, {flat: true, lift: 2})
    const hot = lit > .1 ? [M.ember, -1 + 5 * lit] : [M.eye, -1]; for (const [p, d] of [[[[-6, -121], [-1.6, -119.4], [1, -121.4], [5.4, -118]], 0], [[[1, -121.4], [0, -128]], -1], [[[-1.6, -119.4], [-2.4, -114]], -1], [[[5.4, -118], [3, -114.6]], -1.4]]) s.line(p, lit > .6 ? 2 : 1, hot[0], {lift: hot[1] + d}); s.dot(0, -122, hot[0], hot[1] + 1.4, 2, 2)
  }, M.dark)
  toe([[-2, -101], [-11, -105], [-15, -114]], [[-15, -121], [-12, -127], [-6, -129]]); toe([[1, -101], [11, -103], [16, -110]], [[16.6, -116], [13, -120.4], [7.4, -120]]); toe([[-1, -100], [-3.4, -107], [-2.4, -111]], [[-.6, -114], [.6, -116.6]])
  s.group(() => s.poly([[-2.4, -92], [1.6, -92], [3, -98], [4.4, -103], [1, -106], [-3.6, -105.4], [-5.4, -101], [-3.6, -97]], M.pelt, {flat: true, lift: 1.2})); s.more = {heart: s.map([0, -120]).map((v, i) => v - [s.ox, s.oy][i])}; s.straight(); return s
}
// 2: two long horns, grown out of a black shaft, and between them the air stands torn open: a slit, like the pupil of an eye
function horns(lit) {
  const s = new Sheet(80, 170, 40, 160), wide = .8 + 3 * lit; s.turn(0, 0, 5, 1)
  shaft(s, [[0, 0], [0, -92]], 3.8); for (let y = -8; y > -90; y -= 6) s.line([[-2, y], [2, y - 3]], 1, M.pelt, {lift: y % 4 ? 2.4 : 1.4}); cord(s, 0, -58, 6)
  const ring = (x, y, t) => (Math.floor(t * 4.4) % 2 ? 1.8 : -1)
  for (const p of [[[-1.6, -90], [-8, -97], [-12, -109], [-10.4, -123], [-5.6, -135], [-3, -143]], [[1.6, -90], [8.6, -98], [12.4, -110], [10.6, -123], [6.6, -132], [6, -134.6]]]) s.group(() => { s.line(p, [5.4, 5, 4.4, 3.6, 2.6, 1], M.pelt, {lift: .4, tone: ring}); s.line(p.slice(-3), [2.4, 1.8, .8], M.claw, {lift: -1.6}) })
  s.group(() => { s.poly([[-5, -88], [0, -84], [5, -88], [6, -94], [2.6, -97], [0, -95.4], [-2.6, -97], [-6, -94]], M.pelt, {flat: true, lift: 1.6}); s.dot(-3, -92, M.dark, 0, 2, 2); s.dot(2, -92, M.dark, 0, 2, 2) })          // where they grow from something looks out
  const slit = (w, m, l) => s.poly([[0, -137], [w * .6, -128], [w, -118], [w * .7, -108], [0, -100], [-w * .7, -108], [-w, -118], [-w * .5, -128]], m, {flat: true, lift: l})
  if (lit > .1) { slit(wide + 1.4, M.ember, -2); slit(wide, M.ember, 1); slit(wide * .5, M.ember, 4) } else { slit(1.5, M.eye, -2); s.line([[0, -131], [0, -106]], 1, M.eye, {lift: -1}); s.line([[0, -122], [0, -114]], 1, M.eye, {lift: 1}) }
  s.more = {heart: s.map([0, -118]).map((v, i) => v - [s.ox, s.oy][i])}; s.straight(); return s
}
// 3: a black crook, and from it hangs a cage of ribs. Something sits in it. While a file burns, its fire sits there instead
function cage(lit, sway = 0, eyes = 1) {
  const s = new Sheet(90, 170, 52, 160); s.turn(0, 0, 4, 1); const bone = (x, y, t) => (Math.floor(t * 5) % 2 ? 1.8 : -.8)
  shaft(s, [[0, 0], [-1, -16], [1.4, -34], [-.6, -52], [1.6, -72], [.4, -92]], [3, 3.4, 3.6, 4, 4.2, 4.4]); cord(s, 0, -56, 6)
  s.group(() => { s.line([[.4, -90], [2.4, -104], [1.6, -118], [-4, -130], [-14, -136], [-24, -133], [-29, -125], [-28, -120]], [4.6, 5.6, 5.6, 5.2, 4.6, 3.8, 2.6, 1], M.pelt, {lift: .3, tone: bone}); s.line([[-26, -131], [-30, -124], [-28.6, -119.6]], [2.6, 2, .8], M.claw, {lift: -1.4}); for (const [x, y, a, b] of [[3, -106, 9, -110], [1, -120, 7, -127], [-7, -132, -5, -140], [-17, -136, -18, -143]]) s.line([[x, y], [a, b]], [2.8, .8], M.claw, {lift: -1.8}) })          // a spine with its thorns
  s.straight(); const [tx, ty] = [-19.6 + 0, -121 + 0], X = y => tx + Math.round(sway * (y - ty) / 26), at = (x, y) => [X(y) + x, y]
  for (let i = 0; i < 3; i++) s.dot(...at(i % 2 ? 0 : -1, ty + 1 + i * 2), M.iron, i % 2 ? 1 : 2.4, i % 2 ? 1 : 3, 2)
  const top = ty + 7, low = top + 19; for (let y = top + 2; y < low; y++) for (let x = -5; x <= 5; x++) if (Math.abs(x) < 6 - Math.abs(y - top - 10) * .22) s.dot(...at(x, y), lit > .1 ? M.ember : M.dark, lit > .1 ? -2.4 + (Math.abs(x) < 3 && y > top + 4 ? 1.4 : 0) : 0)
  if (lit > .1) { const f = ["..1..", "..2..", ".12..", ".22..", ".232.", ".242.", "13431", "13431", ".141."]; f.forEach((r, j) => [...r].forEach((c, i) => c !== "." && s.dot(...at(i - 2, low - 10 + j), M.ember, {1: 0, 2: 1, 3: 2.4, 4: 4}[c]))) } else if (eyes) for (const d of [-1, 1]) s.dot(...at(d, top + 9 + (eyes === 2 ? 2 : 0)), M.eye, 1, 1, 1)
  s.group(() => { s.poly([at(-3, top + 2), at(0, top - 1), at(3, top + 2), at(6, top + 3), at(-6, top + 3)], M.pelt, {flat: true, lift: 2}); s.poly([at(-5, low - 1), at(5, low - 1), at(3, low + 2), at(0, low + 6), at(-3, low + 2)], M.pelt, {flat: true, lift: 1.4}); for (const [x, w] of [[-6, -7], [-2, -2.6], [2, 2.6], [6, 7]]) s.line([at(x * .8, top + 2), at(w, top + 7), at(w, top + 12), at(x * .7, low)], 1, M.claw, {lift: -1.6}) }, M.dark)
  s.more = {heart: [X(top + 10), top + 10]}; return s
}
export const STAFFS = {claw, horns, cage}
export const staff = (kind, lit = 0, ...more) => STAFFS[kind](lit, ...more)
