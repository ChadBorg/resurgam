// His bookcase: a tall dark shape at the wall. A few backs of books catch the candle light, the rest is to be guessed.
import {MAT as M, Sheet, grain} from "./paint.js"
// Draws it into a sheet, its foot at x, y (the middle of it). half and high: its size. gap: the place of a book he has taken out
export const CASE = {half: 23, high: 98, rows: [-82, -66, -50, -33, -14]}
export function bookcase(s, x, y, {gap = -1} = {}) {
  const {half: W, high: H, rows} = CASE, box = (a, b, c, d, mat, lift, nx = 0, ny = 0) => { for (let j = b; j < d; j++) for (let i = a; i < c; i++) s.put(Math.round(x + i + s.ox), Math.round(y + j + s.oy), mat, nx, ny, lift) }
  box(-W, -H, W, 0, M.wood, -1.8); box(-W + 4, -H + 5, W - 4, -5, M.dark, -.6)
  let n = 0; rows.forEach((r, k) => {
    const top = k ? rows[k - 1] + 2 : -H + 5; let at = -W + 5
    while (at < W - 7) {
      n++; const w = 3 + Math.floor(3 * grain(n, k)), h = Math.round((r - top) * (.62 + .3 * grain(n * 3, k + 5))), g = grain(n, 17), lie = grain(n, 23) > .9; if (at + w > W - 5) break
      if (g > .86 || n === gap) { at += w; continue }                                       // an empty place
      const [mat, l] = g < .3 ? [M.coat, -1.4] : g < .5 ? [M.tome, .4] : g < .66 ? [M.wood, .2] : [M.dark, 2.4]
      box(at, r - h, at + w - 1, r, mat, l); box(at, r - h, at + 1, r, mat, l + 1.6, -.5); if (w > 3 && g < .5) box(at, r - h + 2, at + w - 1, r - h + 3, M.gold, -3.4); at += w
    }
    box(-W + 3, r, W - 3, r + 1, M.wood, .4, 0, -.7); box(-W + 3, r + 1, W - 3, r + 2, M.wood, -2.4)
  })
  for (const a of [-W, W - 4]) { box(a, -H, a + 4, 0, M.wood, -.8); box(a, -H, a + 1, 0, M.wood, .8, a < 0 ? -.7 : .4) }
  box(-W - 2, -H - 3, W + 2, -H, M.wood, -.4, 0, -.4); box(-W - 2, -H - 3, W + 2, -H - 2, M.wood, .9, 0, -.8); for (let i = 0; i < 12; i++) box(-13 + i, -H - 3 - Math.round(7 * Math.sin((i + 1) / 13 * Math.PI / 2)), 13 - i, -H - 2 - Math.round(7 * Math.sin(i / 13 * Math.PI / 2)), M.wood, -.9)       // a low arch on top
  box(-W - 1, -4, W + 1, 0, M.wood, -.6, 0, .2)
}
