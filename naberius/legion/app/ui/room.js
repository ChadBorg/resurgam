// What makes the cave his room: the bookcase, and the few things that lie where he left them.
import {MAT as M, F, Sheet, grain, soft, smooth, lock} from "./paint.js"
import {wood, finial} from "./chair.js"
const flip = p => p.map(([x, y]) => [-x, y])
const ring = (s, x, y, r, w, mat, o, ry = r) => { const p = []; for (let i = 0; i <= 20; i++) p.push([x + r * Math.cos(i / 10 * Math.PI), y + ry * Math.sin(i / 10 * Math.PI)]); s.line(p, w, mat, o) }
// The case: 0,0 is the middle of its foot. Seen from the front, a little of its right side shows.
export const CASE = {half: 23, high: 104, side: 5, rows: [-92, -76, -60, -44, -27, -7]}         // rows: where each board lies, from the top
const COVERS = [[M.coat, -1], [M.tome, .5], [M.batSkin, -.6], [M.mist, 0], [M.lining, .6], [M.moss, .8], [M.iron, -1.6], [M.coat, -2], [M.tome, -.6], [M.fur, .6], [M.mist, -1.2], [M.cwax, -1.8]]
// One book, standing. x: its left edge, y: the board. lean: how far its top hangs over
function spine(s, x, y, w, h, n, lean = 0) {
  const [mat, l] = COVERS[Math.floor(grain(n, 5) * COVERS.length)], g = i => grain(n * 3 + i, n + 7 * i), at = (a, b) => [x + a + lean * b / h, y - b], gold = (b, k = 0) => s.line([at(.3, b), at(w - .3, b)], .45, M.gold, {lift: -1.6 + k})
  s.poly([at(0, 0), at(w, 0), at(w, h), at(w * .5, h + (g(1) > .6 ? .5 : 0)), at(0, h)], mat, {flat: true, lift: l, tone: (a, b) => { const u = (a - x - lean * (y - b) / h) / w; return (u < .2 ? 1 : u > .78 ? -1.4 : 0) + (grain(Math.floor(a * F), Math.floor(b * F) + n) > .96 ? -.9 : 0) }}); s.line([at(w, 0), at(w, h)], .4, M.dark, {lift: -1})
  const kind = Math.floor(g(2) * 6), m = w / 2
  if (kind !== 5) for (const b of [h * .16, h * .84]) gold(b)
  if (kind === 0) for (const b of [.3, .5, .7]) { s.line([at(0, h * b), at(w, h * b)], .8, mat, {lift: l + 1.6}); s.line([at(0, h * b - .7), at(w, h * b - .7)], .4, mat, {lift: l - 1.6}) }          // raised bands
  if (kind === 1 && w > 2.6) { s.poly([at(m - .9, h * .5), at(m, h * .62), at(m + .9, h * .5), at(m, h * .38)], M.gold, {flat: true, lift: -.8}) }                     // a rhomb
  if (kind === 2) { s.poly([at(.3, h * .52), at(w - .3, h * .52), at(w - .3, h * .74), at(.3, h * .74)], M.page, {flat: true, lift: 1.4}); s.line([at(.8, h * .64), at(w - .8, h * .64)], .4, M.dark) }      // a label
  if (kind === 3) for (let b = h * .3; b < h * .74; b += 1.7) s.dot(...at(m - .4, b), M.gold, -1 + (b % 2), .8, .8)
  if (kind === 4 && w > 3) { ring(s, ...at(m, h * .5), Math.min(1.3, w * .32), .4, M.gold, {lift: -.8}); s.dot(...at(m - .4, h * .5 + .3), M.eye, -.6, .8, .8) }      // an eye on its back
  if (kind === 5) { s.line([at(m, h * .2), at(m, h * .8)], .4, mat, {lift: l + 2}); s.line([at(0, h * .5), at(w, h * .5)], .9, M.iron, {lift: 0}) }      // held shut with an iron band
}
// A pile of books lying down; list: [half its width, height, shift]
export function pile(list, seed = 1) {
  const s = new Sheet(50, 44, 25, 40); let y = 0
  s.group(() => list.forEach(([w, h, dx], i) => {
    const [mat, l] = COVERS[Math.floor(grain(seed, i * 5) * COVERS.length)]; s.poly([[dx - w, y - h], [dx + w, y - h], [dx + w, y], [dx - w, y]], mat, {flat: true, lift: l + .4}); s.poly([[dx - w + 2, y - h + .8], [dx + w + .2, y - h + .8], [dx + w + .2, y - .8], [dx - w + 2, y - .8]], M.page, {flat: true, lift: .6, tone: (a, b) => (Math.floor(b * F) % 2 ? -1.3 : 0)}); s.line([[dx - w, y - h + .3], [dx + w, y - h + .3]], .5, mat, {lift: l + 2}); s.poly([[dx - w - .6, y - h * .5], [dx - w + .8, y - h], [dx - w + 2.4, y - h], [dx - w + 2.4, y], [dx - w + .8, y]], mat, {puff: 1, lift: l + .6}); s.line([[dx - w + 3.6, y - h + .4], [dx - w + 3.6, y - .3]], .5, M.gold, {lift: -1}); s.line([[dx - w, y + .1], [dx + w, y + .1]], .5, M.dark, {lift: -1}); y -= h
  }), M.dark, -2)
  s.more = {top: y}; return s
}
export function bookcase({gap = -1} = {}) {
  const {half: W, high: H, side: D, rows} = CASE, s = new Sheet(90, 150, 42, 140), post = 4
  s.group(() => {                                        // the side one sees, and the case itself
    s.poly([[W, -H], [W + D, -H + 2.4], [W + D, -3.6], [W, 0]], M.wood, {flat: true, lift: -1.7, tone: wood(12)}); for (const [a, b] of [[-H + 8, -62], [-56, -30], [-24, -8]]) s.line([[W + 1.2, a], [W + D - 1.2, a + .6], [W + D - 1.2, b - .6], [W + 1.2, b], [W + 1.2, a]], .4, M.wood, {lift: -3})
    s.poly([[-W, -H], [W, -H], [W, 0], [-W, 0]], M.wood, {flat: true, lift: -.2, tone: wood(11)}); s.poly([[-W + post, -H + 4], [W - post, -H + 4], [W - post, -7], [-W + post, -7]], M.dark, {flat: true, lift: 0})
  })
  let n = 0; rows.forEach((y, r) => {
    const top = r ? rows[r - 1] + 1.4 : -H + 4, room = y - top - 1; let x = -W + post + .3
    s.poly([[-W + post, top], [W - post, top], [W - post, top + 2.4], [-W + post, top + 2.4]], M.dark, {flat: true, lift: -2})
    while (x < W - post - 1.4) {
      n++; const g = grain(n, r * 3), left = W - post - x
      if (r === 1 && x > 1 && x < 4) { skull(s, x + 4, y); x += 8.4; continue }
      if (r === 3 && x > -9 && x < -5) { for (let i = 0; i < 3; i++) { const h = 2.2 + grain(i, 4), w = 4.6 - i * .5, [m, l] = COVERS[(i * 5 + 3) % 12]; let yy = y; for (let k = 0; k < i; k++) yy -= 2.2 + grain(k, 4); s.poly([[x, yy - h], [x + 2 * w, yy - h], [x + 2 * w, yy], [x, yy]], m, {flat: true, lift: l + .3}); s.poly([[x + 1.4, yy - h + .6], [x + 2 * w, yy - h + .6], [x + 2 * w, yy - .5], [x + 1.4, yy - .5]], M.page, {flat: true, lift: .8}); s.line([[x, yy - h + .2], [x + 2 * w, yy - h + .2]], .4, m, {lift: l + 2}) } vial(s, x + 4.4, y - 7.6, M.eye); x += 10; continue }
      if (r === 4 && x > 8 && x < 12) { for (let i = 0; i < 5; i++) { const a = x + 1.6 + (i % 3) * 2.6, b = y - 1.5 - Math.floor(i / 3) * 2.6 - (i > 2 ? 0 : 0), dx = i > 2 ? 1.3 : 0; s.dot(a + dx - 1.2, b - 1.2, M.sheet, -1, 2.5, 2.5); ring(s, a + dx, b, 1.1, .4, M.sheet, {lift: 1}); s.dot(a + dx - .4, b - .4, M.dark, 0, .8, .8) } x += 9; continue }      // rolled up scrolls
      if (r === 2 && x > 9 && x < 12) { vial(s, x + 2, y, M.breath); vial(s, x + 6, y, M.batSkin); x += 8.6; continue }
      const w = Math.min(left - .2, 2.2 + 2.6 * g * g + (grain(r, n) > .8 ? 1.4 : 0)), h = room * (.7 + .28 * grain(n * 5, r + 2)); if (w < 1.4) break
      if (r * 100 + n === gap) { x += w; continue }
      const lean = grain(n, 21) > .84 && left > w + 3 ? 2 : 0; spine(s, x, y, w, h * (lean ? .92 : 1), n * 7 + r, lean); x += w + (lean ? 1.8 : 0)
    }
    s.poly([[-W + post - .6, y], [W - post + .6, y], [W - post + .6, y + 1.8], [-W + post - .6, y + 1.8]], M.wood, {flat: true, lift: .6, tone: wood(20 + r, true)}); s.line([[-W + post, y + .2], [W - post, y + .2]], .4, M.wood, {lift: 2.4}); s.line([[-W + post, y + 2], [W - post, y + 2]], .5, M.dark, {lift: -2})
  })
  for (const f of [p => p, flip]) s.group(() => {        // two posts, turned like those of the chair
    const x = -W + 1.6, [c] = f([[x, 0]]); s.poly(f([[x - 2.6, -H], [x + 2.4, -H], [x + 2.4, 0], [x - 2.6, 0]]), M.wood, {puff: 1.6, lift: .3, tone: wood(13)}); for (const a of [-1, .9]) for (const [p, q] of [[-98, -80], [-72, -48], [-40, -16]]) s.line([[c[0] + a, p], [c[0] + a, q]], .4, M.wood, {lift: -2.2})
    for (const y of [-H + 1, -76, -44, -11]) { s.poly(f([[x - 3.4, y - 1.8], [x + 3, y - 1.8], [x + 3, y + 1.8], [x - 3.4, y + 1.8]]), M.wood, {puff: 1.4, lift: 1}); s.line(f([[x - 3, y - 1.3], [x + 2.6, y - 1.3]]), .4, M.wood, {lift: 2.4}) } for (const y of [-73, -41]) s.line(f([[x - 3, y], [x + 2.6, y]]), 1, M.gold, {lift: -.4})
    s.poly(smooth(f([[x - 3.4, -3], [x, -5], [x + 3.4, -3], [x + 3, 1.4], [x, 2.4], [x - 3, 1.4]]), 3), M.gold, {puff: 2}); for (const a of [-2.6, 0, 2.6]) s.line([[c[0], -6.4], [c[0] + a, -3.4], [c[0] + a, 1.4]], [2, 1.5, .8], M.wood, {lift: 1.2})
  })
  s.group(() => {                                        // the crown: a pointed arch between two small towers, a carved mask of a dog looks down from it
    s.poly([[-W - 2.4, -H + .6], [-W - 2.4, -H - 3], [W + 2.4, -H - 3], [W + 2.4, -H + .6]], M.wood, {puff: 1.6, lift: .9, tone: wood(14, true)}); s.line([[-W - 2, -H - .8], [W + 2, -H - .8]], .9, M.gold, {lift: -.4, tone: x => (Math.floor(x * F) % 4 === 0 ? -1.6 : 0)})
    s.poly(smooth([[-17, -H - 3], [-14, -H - 7], [-7, -H - 10], [0, -H - 17], [7, -H - 10], [14, -H - 7], [17, -H - 3]], 4, false), M.wood, {puff: 2, lift: .5, tone: wood(15, true)}); s.line(smooth([[-15.4, -H - 4], [-12.6, -H - 7], [-6.4, -H - 9.6], [0, -H - 15.6], [6.4, -H - 9.6], [12.6, -H - 7], [15.4, -H - 4]], 4, false), .7, M.gold, {lift: -.6})
    for (const f of [p => p, flip]) { s.poly(f([[-4.6, -H - 9], [-3.8, -H - 14], [-1.4, -H - 10.6]]), M.wood, {puff: 1, lift: 1.4}); s.line(f([[-2.8, -H - 7.8], [-1, -H - 7]]), .8, M.eye, {lift: .8}) } s.poly([[-4.6, -H - 9], [0, -H - 11], [4.6, -H - 9], [2.6, -H - 4.6], [0, -H - 3], [-2.6, -H - 4.6]], M.wood, {puff: 2, lift: 1.4}); for (const d of [-1, 1]) s.line([[d * 3.2, -H - 8.2], [d * 1.2, -H - 7.2]], .8, M.eye, {lift: .8}); s.dot(-.8, -H - 5, M.dark, 0, 1.6, 1)
  })
  for (const f of [p => p, flip]) s.group(() => finialSmall(s, f, -W + 1.6, -H - 3))
  s.more = {top: -H - 3}; return s
}
const finialSmall = (s, f, x, y) => { s.poly(smooth(f([[x - 2.8, y], [x - 3.4, y - 4], [x - 1.4, y - 7.4], [x, y - 14], [x + 1.4, y - 7.4], [x + 3.4, y - 4], [x + 2.8, y]]), 3), M.wood, {puff: 2, lift: .6}); s.poly(smooth(f([[x - 1.6, y - 3.4], [x, y - 6], [x + 1.6, y - 3.4], [x, y - .8]]), 3), M.gold, {puff: 1.2}) }
function skull(s, x, y) { s.poly(smooth([[x - 3.4, y - 5.4], [x - 2, y - 8.4], [x + 1.6, y - 8.6], [x + 3.4, y - 6], [x + 2.6, y - 3], [x + 1.8, y], [x - 1.8, y], [x - 2.2, y - 2.8]], 3), M.bone, {puff: 2.4, lift: -.6}); for (const d of [-1.2, 1.4]) s.dot(x + d - .8, y - 5.6, M.dark, 0, 1.6, 1.6); s.dot(x - .2, y - 3.6, M.dark, 0, .7, .9); for (const d of [-1.2, -.2, .8]) s.dot(x + d, y - 1.4, M.dark, 0, .4, 1.4) }
function vial(s, x, y, mat) { s.poly(smooth([[x - 1.8, y - .2], [x - 1.9, y - 2.6], [x - .7, y - 4], [x + .7, y - 4], [x + 1.9, y - 2.6], [x + 1.8, y - .2]], 3), mat, {flat: true, lift: mat === M.eye ? 0 : 1.4}); s.dot(x - .7, y - 6, M.iron, 1.4, 1.4, 2); s.dot(x - .7, y - 6.8, M.wood, 1.6, 1.4, 1); s.dot(x - 1.4, y - 3, M.white, .6, .5, 1.4) }
// The rug where he walks, seen flat; w and h: half its size, slant: how the far edge is shifted. Worn through in the middle.
export function rug(w = 34, h = 8, slant = 7) {
  const s = new Sheet(2 * w + 24, 2 * h + 12, w + 12, h + 6)
  s.group(() => { for (let j = Math.floor(-h * F); j < h * F; j++) { const v = j / (h * F), y = j / F, half = w * (1 + .16 * v), x0 = -v * slant * .5; for (let i = Math.floor((x0 - half) * F); i < (x0 + half) * F; i++) {
    const u = (i / F - x0) / half, a = Math.abs(u), b = Math.abs(v), e = Math.max(a * 1, (b - .0) * .94), px = Math.round(u * 46), py = Math.round(v * 9), worn = soft(i * .09, j * .14) + .5 * Math.exp(-u * u * 3) > 1.02
    let m = M.coat, l = -.5; if (e > .93) { m = M.gold; l = -2 } else if (e > .78) { m = M.lining; l = 1; if ((((px + py) % 6) + 6) % 6 < 2) { m = M.gold; l = -1.2 } } else if (e > .73) { m = M.gold; l = -1 } else { const c = Math.abs((((px + 60) % 24) - 12)) / 12 + b; if (Math.abs(c - .62) < .1) { m = M.gold; l = -.9 } else if (c < .3) { m = M.batSkin; l = .8 } else if ((px + py * 3) % 5 === 0) l = -1.6 }
    if (worn && e < .9) { l -= m === M.gold ? 1.4 : .8; if (grain(i, j) > .6) { m = M.sheet; l = -2.6 } }
    s.put(i + s.ox, j + s.oy, m, 0, -.6, l + .4) } } }, M.dark, -2)
  for (let j = Math.floor(-h * F); j < h * F; j += 2) { const v = j / (h * F), half = w * (1 + .16 * v), x0 = -v * slant * .5; for (const d of [-1, 1]) for (let q = 0; q < 4 + 3 * grain(j, d + 3); q++) s.put(Math.round((x0 + d * half) * F + d * q) + s.ox, j + s.oy + (q > 3 ? 1 : 0), M.sheet, 0, -.5, -.6 - (q % 2)) }      // its fringe
  return s
}
// A small table: three legs, ink, a quill, a letter he has begun. 0,0 is on the floor in its middle.
export const TABLE = {top: -21, half: 15}
export function table() {
  const s = new Sheet(60, 64, 30, 52), {top: T, half: R} = TABLE
  s.group(() => { for (const [x, l] of [[-9, 0], [9, 0], [1, 2.4]]) { s.line(smooth([[x * .3, T + 6], [x * .5, T + 11], [x * .72, -7], [x * 1.04, l - 1]], 4, false), [2.4, 2.8, 2, 2.2], M.wood, {lift: .3}); s.poly(smooth([[x * 1.04 - 1.8, l - 1.6], [x * 1.04 + 1.8, l - 1.6], [x * 1.04 + 2, l + .8], [x * 1.04 - 2, l + .8]], 3), M.gold, {puff: 1}) } s.poly([[-5, T + 3], [5, T + 3], [2.6, T + 10], [0, T + 12], [-2.6, T + 10]], M.wood, {puff: 2, lift: .4}); s.dot(-.8, T + 6, M.gold, 0, 1.6, 1.6) })
  s.group(() => { s.poly(smooth([[-R, T], [-R * .7, T + 2.8], [0, T + 3.9], [R * .7, T + 2.8], [R, T], [R, T + 2.4], [R * .7, T + 5.2], [0, T + 6.3], [-R * .7, T + 5.2], [-R, T + 2.4]], 3), M.wood, {flat: true, lift: 0, tone: (x, y) => (Math.floor(x * 1.1 + 40) % 3 === 0 ? -1.4 : 0)}); s.poly(smooth([[-R, T], [-R * .7, T - 2.8], [0, T - 3.9], [R * .7, T - 2.8], [R, T], [R * .7, T + 2.8], [0, T + 3.9], [-R * .7, T + 2.8]], 4), M.wood, {flat: true, lift: 1, tilt: [0, -.6], tone: wood(16, true)}); s.line(smooth([[-R, T + .2], [-R * .7, T + 3], [0, T + 4.1], [R * .7, T + 3], [R, T + .2]], 4, false), .7, M.gold, {lift: -.2}) })
  return s
}
export function writing() {                              // what lies and stands on it
  const s = new Sheet(40, 40, 20, 30)
  s.group(() => { s.poly([[-6.6, -.6], [3.4, -2.4], [5.4, .6], [-4.4, 2.6]], M.sheet, {flat: true, lift: 1, tilt: [0, -.5]}); for (let i = 0; i < 3; i++) s.line([[-4.2 + i * .8, .2 + i * .7 - .4], [1.8 + i * .6, -1 + i * .7]], .4, M.ink, {lift: .4}) }, M.dark, -2)
  s.group(() => { s.poly(smooth([[5, 1], [4.4, -1.4], [6, -3.4], [9, -3.4], [10.4, -1.4], [9.8, 1], [7.4, 1.6]], 3), M.iron, {puff: 1.6, lift: -.6}); s.line([[5.8, -3.6], [9.2, -3.6]], 1, M.gold, {lift: .2}); s.dot(5.6, -2, M.white, -.4, .6, 1.4) })
  s.group(() => { s.poly(smooth([[7.4, -3.6], [9.6, -9], [13.6, -15], [16.4, -17], [16, -13], [13, -8], [9.2, -4.4]], 3), M.lace, {flat: true, lift: .4}); s.line(smooth([[7.2, -3], [10.6, -9.4], [16, -16.6]], 4, false), .5, M.lace, {lift: -2}); for (const [a, b, c, d] of [[10.6, -9.4, 13.4, -9], [12.4, -12, 15.4, -12], [9.6, -7.8, 11.4, -6.8]]) s.line([[a, b], [c, d]], .4, M.lace, {lift: -1.8}) }, M.dark, -1)
  return s
}
// An iron ring on a chain: the best place in the cave to sleep. 0,0 is where one holds on, long: how far up the chain goes
export function perch(long = 40) {
  const s = new Sheet(30, long + 24, 15, long + 14); s.group(() => { for (let y = -10; y > -10 - long; y -= 3) { const o = Math.round(y / 3) % 2; if (o) ring(s, 0, y, 1, .6, M.iron, {lift: .4}, 1.9); else s.line([[0, y - 1.6], [0, y + 1.6]], .9, M.iron, {lift: .6}) } ring(s, 0, -4.4, 5.2, 1.3, M.gold, {lift: -.4}); s.line([[-5.6, .2], [5.6, .2]], 1.7, M.wood, {lift: .8}) }); return s
}
