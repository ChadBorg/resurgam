// Red wax candles, all over the cave: different heights, grown together, wax run down the rock. And their flames.
import {MAT as M, Sheet, grain, soft} from "./paint.js"
// x and y: where it stands (screen blocks, the foot). h and w: how big. z: how near. One light for each group.
export const GROUPS = (cx, gy) => [
  {x: cx - 90, y: gy + 8, z: 30, k: 2.1, r: 30, list: [[-19, -3, 15, 5], [-12, -6, 25, 6], [-6, -1, 17, 6], [15, 3, 10, 5], [-16, 4, 8, 5]]},
  {x: cx + 86, y: gy + 9, z: 30, k: 2.1, r: 30, list: [[-11, 1, 11, 5], [-4, -5, 22, 6], [4, -3, 28, 6], [11, 2, 15, 5], [1, 4, 8, 6]]},
  {x: cx - 108, y: 129, z: 16, k: 1.9, r: 24, list: [[-3, 0, 13, 5], [4, 0, 8, 4]]},
  {x: cx + 112, y: 117, z: 16, k: 1.9, r: 24, list: [[-4, 0, 9, 4], [2, 0, 15, 5]]},
  {x: cx - 71, y: gy - 28, z: 10, k: 1.6, r: 24, list: [[-6, 0, 16, 5], [0, 2, 9, 5], [6, 1, 12, 4]]},
  {x: cx + 72, y: gy - 27, z: 10, k: 1.6, r: 24, list: [[-5, 1, 10, 4], [1, 0, 18, 5], [7, 2, 8, 5]]},
  {x: cx - 38, y: gy + 17, z: 40, k: 1.5, r: 27, list: [[-4, 0, 8, 6], [4, 2, 5, 6]]},
  {x: cx + 50, y: gy + 19, z: 40, k: 1.5, r: 27, list: [[0, 0, 10, 6], [-8, 2, 5, 5]]},
  {x: cx - 66, y: gy - 17, z: 26, k: 1.3, r: 20, list: [[0, 0, 8, 5]]}]
export function wax(h, w, seed = 1) {
  const s = new Sheet(30, h + 14, 15, h + 6), l = -Math.floor(w / 2), r = l + w
  s.group(() => {
    for (let x = l - 4; x < r + 4; x++) for (let y = -1; y < 3; y++) { const d = Math.hypot((x + .5) / (w * .5 + 3 + 1.6 * grain(seed, x)), (y - .4) / 2); if (d < 1) s.put(x + s.ox, y + s.oy, M.cwax, x / (w + 2), -.7, -.8 + (d > .7 ? -.4 : 0)) }       // the puddle at its foot
    for (let y = -h; y < 1; y++) for (let x = l - 1; x <= r; x++) {
      const run = [1, 2, 3, 4].some(i => { const at = l - 1 + Math.floor(grain(seed, i * 7) * (w + 2)), to = -h + 3 + grain(seed + 3, i) * h * 1.1; return x === at && y < to && y > -h + (at < l || at >= r ? 1 : 0) }); if ((x < l || x >= r) && !run) continue
      const n = (x + .5 - (l + r) / 2) / (w / 2 + .6), top = y + h, hot = top < 4 ? 2.6 - top * .6 : 0; s.put(x + s.ox, y + s.oy, M.cwax, n * .85, top < 1 ? -.7 : 0, hot + (run ? .8 : 0) + (top > h * .8 ? -.4 : 0))
    }
  }, 0)
  s.put(s.ox + Math.floor((l + r) / 2), s.oy - h - 1, M.nose, 0, 0, 0)
  return s
}
// The flame in eight pictures; mat says whether it is an ordinary one or burns in the letter's colour. big: 0 to 2
const SHAPES = [["..1..", "..2..", ".232.", ".242.", ".131."], ["...1.", "..2..", ".232.", ".243.", ".131."], ["..1..", "..2..", ".22..", ".342.", ".131."], [".1...", ".12..", ".232.", ".242.", "..31."]]
const TALL = [["...1...", "...1...", "..12...", "..22...", "..232..", ".2333..", ".23432.", ".13431.", "..131.."], ["....1..", "...12..", "...22..", "..221..", "..232..", ".2343..", ".23432.", ".13431.", "..131.."], ["..1....", "..11...", "..22...", "..232..", ".1332..", ".2343..", ".23432.", ".13431.", "..131.."]]
const LOW = [[".....", "..1..", ".232.", ".131."], [".....", ".1...", ".232.", ".132."]]
const VALUE = {1: -1, 2: .8, 3: 2, 4: 4}
export function flame(size, i, own) {
  const rows = (size > 1 ? TALL : size > 0 ? SHAPES : LOW)[i % (size > 1 ? 3 : size > 0 ? 4 : 2)], s = new Sheet(9, 11, 4, 10), x = Math.floor(rows[0].length / 2), m = own ? M.ember : M.flame
  rows.forEach((r, j) => [...r].forEach((c, k) => { if (c !== ".") s.put(k - x + 4, 10 - rows.length + j, m, 0, 0, VALUE[c]) })); return s
}
// The wind out of the book when he shuts it. It runs outwards like a ring: the near ones feel it first, those on the wall three to five moments later. The flame lies down flat, away from him,
// whips back, leans once or twice more, less each time, and stands again after about a second and a half. A few almost go out: only a spark is left on the wick, and then it comes up again.
// age: moments since he shut it, dx and dy: from the book to this flame, seed: which candle. Gives how it leans (-2 to 2), how much light it has, and whether it's a spark
export function gust(age, dx, dy, seed) {
  const far = Math.hypot(dx, dy * 1.2), a = age - 1 - Math.round(Math.max(0, far - 40) / 22), away = Math.abs(dx) < 6 ? (seed % 2 ? 1 : -1) : Math.sign(dx), r = grain(seed, 31), force = Math.max(.35, 1.2 - far / 190), flat = Math.round(4 + 4 * force + 3 * r)
  if (a < 0) return null; const nearly = grain(seed, 77) > (force > .7 ? .72 : .9), dark = nearly ? flat + 6 + Math.round(7 * grain(seed, 5)) : flat
  if (a < flat) return {lean: away * (a < 1 ? 1 : 2), light: a < 1 ? .7 : .46, spark: nearly && a > 3}
  if (a < dark) return {lean: 0, light: a % 5 === 4 ? .22 : .12, spark: true}
  let b = a - dark; const swing = [[-1, 4], [1, 3 + Math.round(2 * r)], [0, 3], [-1, r > .4 ? 3 : 0], [0, 2], [1, r > .7 ? 2 : 0]]; for (const [l, n] of swing) { if (b < n) return {lean: l * away, light: nearly && a - dark < 5 ? .5 : .8 + .08 * (b % 3), low: nearly && a - dark < 6}; b -= n }
  return null
}
const LAID = {1: [["....1.", "..22..", ".232..", "2432..", ".131.."], ["...1..", "...21.", "..232.", ".2432.", ".131.."], ["....1.", "...21.", ".232..", "2343..", ".131.."]], 2: [["......11", ".122321.", "134332..", ".131...."], [".......1", "..12231.", "1343321.", ".131...."], [".....11.", ".1223..1", "2433321.", ".131...."]]}
export function blown(lean, i, own) {
  const s = new Sheet(21, 11, 10, 10), m = own ? M.ember : M.flame, d = Math.sign(lean), rows = LAID[Math.abs(lean)][i % 3]
  rows.forEach((r, j) => [...r].forEach((c, k) => { if (c !== ".") { const x = k - 2; s.put((d > 0 ? x : -x) + 10, 10 - rows.length + j, m, 0, 0, VALUE[c]) } })); return s
}
export function spark(i, own) { const s = new Sheet(9, 14, 4, 13), m = own ? M.ember : M.flame; s.put(4, 12, m, 0, 0, i % 3 ? 1.6 : .4); if (i % 2) s.put(4, 11, m, 0, 0, -1); for (let j = 2; j < 8; j++) if (grain(i, j) > .45) s.put(4 + Math.round(1.3 * Math.sin(j * .8 + i)), 11 - j, M.mist, 0, 0, j < 5 ? 0 : -1); return s }
