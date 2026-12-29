// His bookcase: a tall dark shape at the wall. A few backs of books catch the candle light, the rest is to be guessed.
import {MAT as M} from "./paint.js"
// Draws it into a sheet, its foot at x, y (the middle of it). half and high: its size. gap: the place of a book he has taken out
export const CASE = {half: 23, high: 98, rows: [-82, -66, -50, -33, -14]}
// A place as wide and as high as his own book, there from the first day on, and empty. He knows why. x, y: its corner, from the foot of the case
// Where the foot of his bookcase is, from the middle of the picture: so far to the side that one sees what his hand does there
export const AT = -89
export const NICHE = {x: -18, y: -80, w: 16, h: 30}
export function bookcase(s, x, y, {gap = -1} = {}) {
  const {half: W, high: H, rows} = CASE, box = (a, b, c, d, mat, lift, nx = 0, ny = 0) => { for (let j = b; j < d; j++) for (let i = a; i < c; i++) s.put(Math.round(x + i + s.ox), Math.round(y + j + s.oy), mat, nx, ny, lift) }
  box(-W, -H, W, 0, M.wood, -1.8); box(-W + 4, -H + 5, W - 4, -5, M.dark, -.6)
  // the books, shelf by shelf, each set by hand: [where, wide, high, what it's bound in, light, how far its top leans]
  const A = M.coat, B = M.tome, C = M.wood, D = M.dark, SHELF = [
    [[0, 4, 9, A, -1.2], [4, 3, 11, D, 2.4], [7, 4, 10, A, -.8, 3], [18, 5, 7, C, .2], [23, 3, 9, D, 2.4], [28, 4, 10, A, -1.6]],
    [[19, 5, 12, D, 2.4], [24, 3, 9, C, .4], [28, 4, 11, A, -1.2, 3]],
    [[20, 4, 12, B, .6], [24, 9, 3, A, -1.4], [25, 7, 3, C, .2, 0, 3]],
    [[0, 3, 11, A, -1], [3, 5, 13, D, 2.4], [8, 3, 10, C, .3], [11, 4, 12, A, -1.5], [15, 4, 9, B, .5, 4], [27, 5, 12, D, 2.4], [32, 4, 10, A, -.9]],
    [[0, 6, 14, A, -.9], [6, 4, 11, D, 2.4], [10, 4, 13, C, .3], [18, 14, 4, D, 2.6], [20, 11, 3, A, -1.3, 0, 4], [21, 9, 3, C, .3, 0, 7], [33, 3, 12, A, -1.4]]]
  let n = 0; rows.forEach((r, k) => {
    for (const [at, w, h, mat, l, lean = 0, up = 0] of SHELF[k]) {
      if (n++ === gap) continue; const x0 = -W + 5 + at, flat = w > h
      for (let j = 0; j < h; j++) { const dx = Math.round(lean * j / h), y = r - 1 - j - up; for (let i = 0; i < w - (flat ? 0 : 1); i++) if (x0 + i + dx < W - 4) box(x0 + i + dx, y, x0 + i + dx + 1, y + 1, !flat && j === h - 3 && w > 3 && mat !== D ? M.gold : mat, !flat && j === h - 3 && w > 3 && mat !== D ? -3.4 : l + (flat ? j === h - 1 ? 1.4 : -.6 : i ? 0 : 1.6), i ? 0 : -.5) }
    }
    box(-W + 3, r, W - 3, r + 1, M.wood, .4, 0, -.7); box(-W + 3, r + 1, W - 3, r + 2, M.wood, -2.4)
  })
  { const {x: a, y: b, w, h} = NICHE; box(a, b, a + w, b + h, M.dark, -1.6); box(a, b, a + w, b + 1, M.dark, -3); for (const x of [a - 2, a + w]) { box(x, b, x + 2, b + h, M.wood, -1.4); box(x, b, x + 1, b + h, M.wood, .2, -.5) } }
  for (const a of [-W, W - 4]) { box(a, -H, a + 4, 0, M.wood, -.8); box(a, -H, a + 1, 0, M.wood, .8, a < 0 ? -.7 : .4) }
  box(-W - 2, -H - 3, W + 2, -H, M.wood, -.4, 0, -.4); box(-W - 2, -H - 3, W + 2, -H - 2, M.wood, .9, 0, -.8); for (let i = 0; i < 12; i++) box(-13 + i, -H - 3 - Math.round(7 * Math.sin((i + 1) / 13 * Math.PI / 2)), 13 - i, -H - 2 - Math.round(7 * Math.sin(i / 13 * Math.PI / 2)), M.wood, -.9)       // a low arch on top
  box(-W - 1, -4, W + 1, 0, M.wood, -.6, 0, .2)
}
