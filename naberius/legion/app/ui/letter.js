// The letter every file travels as: old thick paper with worn edges, closed with a drop of wax.
// letter(count) gives its blocks once worked out: [x, y, material, lift, nx, ny, rank]. rank says in which order the fire takes them.
import {MAT as M, grain, soft, cloud} from "./paint.js"
const W = 38, H = 27, done = new Map()
// What is pressed into the wax: wings and a ring, out of the seal of the one who carries things.
const CREST = ["..#...#..", ".#.#.#.#.", "#...#...#", "#.#.#.#.#", "#..###..#", ".#..#..#.", "..#.#.#..", "...###..."]
export function letter(count = 1) {
  const n = Math.min(4, Math.max(1, count)); if (done.has(n)) return done.get(n)
  const dots = [], cx = W / 2, cy = 13.5, put = (x, y, m, l, nx = 0, ny = 0, late = 0) => dots.push([x, y, m, l, nx, ny, late])
  const worn = (x, y) => { const e = Math.min(x, y, W - 1 - x, H - 1 - y), k = cloud(x * .21 + 3, y * .21, 2); return e < 1 && k > .56 || e < 2 && k > .74 || Math.hypot(Math.min(x, W - 1 - x), Math.min(y, H - 1 - y)) < 1.2 + 1.4 * grain(x > cx, y > cy) }
  const off = (n - 1) * 2
  for (let s = n - 1; s > 0; s--) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (worn(W - 1 - x, y)) continue; const X = x + s * 2 - off / 2, Y = y - s * 2 + off / 2, edge = !x || !y || x === W - 1 || y === H - 1; if (y < 4 || x > W - 5 || edge) put(X, Y, M.sheet, edge ? -2.4 : -1.4 - .3 * s, 0, -.2) }
  const flap = x => 1.5 + (1 - Math.abs(x + .5 - cx) / cx) * 15.5, low = x => H - 2 - (1 - Math.abs(x + .5 - cx) / cx) * 11          // the flap over the back, and the folds below it
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (worn(x, y)) continue; const f = flap(x), l = low(x), up = y < f, edge = worn(x - 1, y) || worn(x + 1, y) || worn(x, y - 1) || worn(x, y + 1) || !x || !y || x === W - 1 || y === H - 1
    let lift = (cloud(x * .16, y * .16 + 9, 3) - .5) * 2.4 + (grain(x, y) > .9 ? -.7 : 0) + (up ? .5 : 0), nx = 0, ny = up ? -.35 : .1
    if (Math.abs(y - f) < .8) { lift = up ? 1 : -2.4; ny = up ? .3 : 0 } else if (y > f && y < f + 2.4) lift -= 1.1                       // the flap's edge catches the light, and lies in its own shade
    else if (!up && Math.abs(y - l) < .7) lift = -1.5; else if (!up && y > l) lift += .2
    if (!up && y < l) { nx = x < cx ? .3 : -.3; lift -= .3 }
    if (edge) lift = Math.min(lift, -.9 - .8 * grain(x, y + 5)); if (cloud(x * .3 + 20, y * .3, 2) > .72) lift -= .8                   // stains
    put(x - off / 2, y + off / 2, M.sheet, lift, nx, ny)
  }
  if (n > 1) for (let y = -1; y <= H; y++) for (const x of [9, 27]) { put(x - off / 2, y + off / 2 - (y < 3 ? off / 2 : 0), M.ink, y % 2 ? .5 : -.6); if (y % 2) put(x + 1 - off / 2, y + off / 2, M.ink, -1) }          // a bundle is tied with string
  const wx = cx - off / 2, wy = cy + 3.5 + off / 2, r = a => 6.3 + .55 * Math.sin(a * 3 + 1) + .5 * Math.sin(a * 5 + 2.2) + .3 * Math.sin(a * 9)
  for (let y = -9; y <= 11; y++) for (let x = -9; x <= 9; x++) {
    const a = Math.atan2(y, x), d = Math.hypot(x, y), run = Math.abs(x - 3) < 1.2 && y > 0 && y < 8.4 || Math.hypot(x - 3, y - 8) < 1.6; if (d > r(a) && !run) continue                                             // one drop has run down
    let lift = 0; const rim = d > r(a) - 1.8, crest = CREST[y + 4]?.[x + 4] === "#" && d < 5.6
    if (rim) lift = y < -x * .6 ? 1.2 : -1.6; else lift = crest ? (y + x < 0 ? 1 : .7) : -1.2; if (run && d > r(a) - .5) lift = x < 3 ? 1 : -.6
    if (x === -4 && y === -4 || x === -3 && y === -5) lift = 3; put(Math.round(wx + x - .5), Math.round(wy + y), M.wax, lift, 0, 0, 1)
  }
  // later dots lie over earlier ones: only the uppermost counts
  const top = new Map(); for (const d of dots) top.set(d[0] + 999 * d[1], d); const all = [...top.values()]
  const how = ([x, y, , , , , late]) => { const u = x + off / 2, v = y - off / 2 + (n > 1 ? 1 : 0), e = Math.min(u, W - 1 - u, (v + 2) * 1.25, (H - 1 - v) * 1.4); return e + 7 * (soft(x * .24 + 5, y * .24) - .5) + 1.5 * grain(x, y) + (late ? 60 + (y - wy) * -1.4 : 0) }
  // The paper is gone when 95 of 100 are there. The seal takes the rest, and half of it is left in the end: it breaks (see errand.js)
  const late = all.filter(d => d[6]).length, paper = all.length - late; all.map(d => [how(d), d]).sort((a, b) => a[0] - b[0]).forEach(([, d], i) => { d[6] = all.length * (i < paper ? .95 * i / paper : .95 + .1 * (i - paper) / late) })
  const out = {w: W, h: H, dots: all, whole: all.length}; done.set(n, out); return out
}
