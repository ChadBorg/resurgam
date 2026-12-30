// The talismans on the brick wall: black parchment, each on one nail, with a seal of the Goetia (the book of 1904) and a column of signs under it. What they hold back is behind the wall.
// The seals are set by hand, dot by dot, after the figures in the book: what carries each of them, and no more. The papers are of one kind with those on his staff.
import {grain, soft} from "./paint.js"
import {abgr, shaft, W, H} from "./bricks.js"
import {MARKS} from "./marks.js"
import {SIGN} from "./staff.js"
import {FIRE} from "./light.js"
import {LIT} from "./wall.js"
export const SEALS = {
  naberius: MARKS.go.blocks,
  // two wings that hang from one bough
  seere: ["......##.##..........", ".......#...#.........", "...####....#.####....", "..#...##...##....#...", ".#...#..#.#.##....#..", "..##.....#..##...#...", ".#.......#...#....##.", "..#......#..#.#...#..", "##......##...#.#...##", ".##...##..#.#..#..##.", "##....#...##...#...##", ".##...#..#..#.#...##.", ".#....#.......#....#.", "..##...#.....#....##.", "...#...#.....#...#...", "..#.....#...#..#.#...", "...##.#.#...#.##.#...", ".....####..#.#.#.....", ".....#..#..##........"],
  // builds towers
  halphas: ["........###........", ".######..#..#######", ".#....#.###.#.....#", ".#.##.#..#..#..##.#", ".#.##.#.....#..##.#", ".#....#######.....#", ".###..............#", "...#..........#####", "...#..........#....", "...#..........#....", "...#..........#....", "...###........####.", "...#.#...........#.", "..#..#...........#.", "..#..#...#####...#.", ".#...#...#...#...#.", ".#...#...#...#...#.", "#....#...#...#...#.", "###..#####...#####."],
  marbas: [".##.............##.", "###.##.......##.###", "#.#####.###.#####.#", "...#....#.#....#...", "..###...###...###..", ".###.#..###..#.###.", "......##.#.##......", ".......#.#.#.......", "......#..#..#......", "......#..#...#.....", ".....#...#...#.....", "....#....#....#....", "....#....#....#....", "...#.....#.....#...", "..###...###...###..", "..#.#...#.#...#.#..", "..###...###...###.."],
  // walls in, and makes strong
  sabnock: ["....###...###...##....", "....#.#...#.#..#..#...", "....###...###...#.#...", "##################....", "#.#..#.....#..#.......", "###############.......", ".....#.....#..........", ".....#.....#..........", ".....#.....#..........", "......#...#...........", "..#....###.....###....", ".##.....#...#..#.#....", "#.#.....#...##.#.#.###", "####################.#", "........#...##.#.#.###", "........#...#..#.#....", "........#......###....", ".......###............", ".......#.#............", ".......###............"],
  // throws down great walls. It hangs there all the same: who knows how it's done knows how to hold it
  vine: [".....#...#...#.....", ".#..#.#.#.#.#.#..#.", "#.#.#.#.#.#.#.#.#.#", ".#.#...#...#...#.#.", ".#....#.....#....#.", ".#.#..#######..#.#.", ".#..#.#..#..#.#..#.", ".#.......#.......#.", ".####..#####..####.", "....#..#.#.#..#....", "....#..#.#.#..#....", "....####.#.####....", ".....#...#...#.....", ".....#.#.#.#.#.....", ".....#.#####.#.....", ".....#.#.#.#.#.....", ".....#...#...#.....", "......#.###.#......", "......#.....#......", ".......#...#.......", "........###........"],
  belial: ["....###.##.##.###....", "....#.#########.#....", "....#...........#....", "...#.............#...", "#.#...............#.#", "##.................##", "#.#...............#.#", "...#.............#...", "....#.###...###.#....", "..#.###.#...#.###.#..", "..##....#...#....##..", ".#.#...##.#.##...#.#.", "..#.###.#####.###.#..", ".###.#..#.#.#..#.###.", ".....#..#####..#.....", "....###...#...###....", "....#.#..###..#.#....", "....###...#...###...."]}
// Where each hangs: its nail, how wide and long it is, how it leans at rest (in dots at its lower end), which seal. roll: how far the lower corners have rolled in, left and right. gone: what has been torn off, [from which corner, how wide, how high]
export const CHARMS = [
  {x: 45, y: 38, w: 25, long: 55, seal: "seere", lean: -2, roll: [2, 6], gone: [["tr", 6, 3]], stays: true},
  {x: 87, y: 59, w: 23, long: 49, seal: "halphas", lean: 2, roll: [5, 2], gone: []},
  {x: 179, y: 49, w: 25, long: 52, seal: "belial", lean: 1, roll: [3, 5], gone: [["tl", 5, 5]]},
  {x: 224, y: 73, w: 26, long: 54, seal: "sabnock", lean: -2, roll: [6, 3], gone: [["bl", 4, 13]]},
  {x: 24, y: 117, w: 23, long: 56, seal: "vine", lean: 1, roll: [2, 4], gone: [["tr", 3, 11]]},
  {x: 149, y: 115, w: 25, long: 50, seal: "naberius", lean: -1, roll: [4, 4], gone: []},
  {x: 64, y: 126, w: 13, long: 36, seal: null, lean: 2, roll: [2, 4], gone: [["tl", 4, 2]]},
  {x: 133, y: 40, w: 13, long: 33, seal: null, lean: -2, roll: [3, 1], gone: []}]
// The colours: 1 to 7 the parchment, from a fold in the dark to a worn edge in the light, a hair warmer than the stone; 8 to 10 the ink, dull blood; 11 to 13 the nail; 14 the shadow it throws
export const INK = ["040306", "0a0708", "110c0d", "181213", "221919", "38282a", "57423a", "80644f", "3d0d15", "671522", "8f2230", "0b090c", "3b3038", "77656a"].map(abgr)
// The same with what a paper needs while it burns, grows and holds, in the fire of a device: 15 scorched, 16 charred, 17 to 19 the edge that glows, 20 to 22 ash, 23 to 26 the flame, 27 to 31 blood, 32 to 34 a seal that shines
export const palette = head => { const f = FIRE[head]?.tones || FIRE.box.tones, l = LIT[head] || LIT.box; return Uint32Array.from([...INK, 0, ...["2b1810", "080506", f[0], f[1], f[3], "221e22", "332d32", "4c444a", f[0], f[1], f[2], f[3], "1c0508", "36080f", "560c18", "7a1424", "a02836", l[3], l[4], f[2]].map(abgr)]) }
const rows = p => (p.rows ||= (() => {          // the paper itself, flat, before anything moves: "." nothing, "p" parchment, "#" seal, "+" signs
  const {w, long: h, seal} = p, k = p.w * 7 + p.x, g = Array.from({length: h}, () => Array(w).fill("p")), s = SEALS[seal]
  if (s) { const a = Math.max(...s.map(r => r.length)), x0 = Math.floor((w - a + 1) / 2); s.forEach((r, y) => [...r].forEach((c, x) => { if (c !== "." && g[y + 7]) g[y + 7][x0 + x] = "#" })) }
  let y = s ? 8 + s.length + 3 : 7; const mid = Math.floor(w / 2) - 1; for (let i = 0; i < 3; i++) { const sign = SIGN[(p.x + i) % SIGN.length]; for (const r of sign) { if (y > h - 6) break; [...r].forEach((c, x) => { if (c === "#") g[y][mid + x] = "+" }); y++ } y++ }
  for (const [c, a, b] of p.gone) for (let j = 0; j < b; j++) for (let i = 0; i < Math.round(a * (1 - j / b) + 1.6 * (soft(j * .7, k) - .4)); i++) { const X = c[1] === "l" ? i : w - 1 - i, Y = c[0] === "t" ? j : h - 1 - j; if (g[Y]?.[X]) g[Y][X] = "." }          // torn across in steps
  for (let j = 2; j < h; j++) for (const X of [0, w - 1]) if (grain(j >> 1, k + X) > .84) g[j][X] = "."; for (let i = 0; i < w; i++) { const n = Math.round(1.8 * soft(i * .5, k)); for (let j = 0; j < n; j++) g[h - 1 - j][i] = "." }          // worn sides, a frayed foot
  return g
})())
// One talisman as it hangs just now. sway: how far its lower end has gone to the side, in dots. lift: how far it comes off the wall, 0 to 1. roll: how much more its corners roll in
// lit: how far its seal shines, 0 to 1. burn: how far the fire has got, from a lower corner upwards, 0 to 1; t: which moment, for the flame. grow: how far it has come back out of blood, 0 to 1. bare: only its nail is left
// Gives {x, y, w, h, dots}: x, y its upper left corner on the wall, dots a number for each point, see palette
export function charm(p, {sway = 0, lift = 0, roll = 0, lit = 0, burn = 0, t = 0, grow = 1, bare = false} = {}) {
  const g = rows(p), {w, long: L} = p, mid = (w - 1) / 2, P = 14, X0 = p.x - Math.ceil(mid) - P, Y0 = p.y - 6, SW = w + 2 * P, SH = L + 16, dots = new Uint8Array(SW * SH), over = new Uint8Array(SW * SH), slant = (p.lean + sway * .5) / L, l = shaft(p.x, p.y + L / 2)
  const put = (x, y, v) => { x -= X0; y -= Y0; if (x >= 0 && y >= 0 && x < SW && y < SH) { dots[y * SW + x] = v; over[y * SW + x] = 1 } }, dark = (x, y) => { x -= X0; y -= Y0; if (x >= 0 && y >= 0 && x < SW && y < SH && !over[y * SW + x]) dots[y * SW + x] = 14 }
  const way = []; { let y = 0, z = 0; for (let r = 0; r < L; r++) { const t = Math.max(0, (r - 3) / (L - 3)), a = lift * 1.25 * t ** 1.4; way.push([p.lean * t + sway * t * t, y, z, a]); y += Math.cos(a); z += Math.sin(a) } }
  const at = (r, c) => { const [x, y] = way[r]; return [p.x + Math.round(x) + Math.round(c - mid), p.y - 3 + Math.round(y - (c - mid) * slant)] }, R = p.roll.map(v => v + roll * 7), base = l > .55 ? 4 : l > .2 ? 3 : 3
  // The fire starts at the corner that has rolled in furthest. It runs ahead there and hangs behind in the ink. eats: how many dots it is still away; under 0 it has passed
  const left = p.roll[0] >= p.roll[1], on = burn > 0, front = burn * (L + w * .5 + 9) - 3, eats = (r, c) => L - 1 - r + (left ? c : w - 1 - c) * .5 + 4 * (soft(c * .42, r * .3 + p.x) - .3) + (g[r][c] === "#" ? 1.6 : 0) - front
  // Out of blood: it wells up round the nail and creeps along the upper edge, goes down in threads of unequal length with a heavy end, they broaden till they touch, it dries from above in patches, and the seal comes last. comes: when it gets to a point, dries: when it's paper there
  const runs = [[0, 0, .3], [-.52, .09, .4], [.5, .15, .33], [-.92, .27, .34], [.94, .22, .42]], comes = (r, c) => { const o = c - mid; if (r < 3) return .015 * Math.abs(o); let m = 9; for (const [k, from, long] of runs) { const d = Math.max(0, Math.abs(o - k * mid - 1.4 * (soft(r * .13, p.x + k * 9) - .5)) - 1.2); m = Math.min(m, from + long * (r / L) ** 1.1 + d * (.07 - .03 * r / L)) } return m + .05 * (soft(c * .8, r * .25 + p.x) - .5) }, dries = (r, c) => .66 + .19 * r / L + .16 * (soft(c * .24 + p.x, r * .2) - .5)
  const wet = grow < 1, here = (r, c) => !bare && (!on || eats(r, c) > -.7) && (!wet || grow > dries(r, c))
  for (let r = 0; r < L; r++) for (let c = 0; c < w; c++) if (g[r][c] !== "." && here(r, c)) { const low = L - 1 - r; if (low + c < R[0] || low + w - 1 - c < R[1]) continue; const [x, y] = at(r, c), z = way[r][2], n = 2 + Math.round(z * .55), m = 1 + Math.round(z * .7); for (let k = 1; k <= n; k++) dark(x + Math.min(k, 2 + (z > 6)), y + Math.round(m * k / n) + (k === n ? 1 : 0)) }          // its shadow falls to the right and down, the further the more it stands off
  over.fill(0)
  const held = Math.round(way[L - 1][3] * 2.2); for (let r = 0; r < L; r++) for (let c = 0; c < w; c++) {
    let q = g[r][c]; if (q === "." || bare) continue; const e = on ? eats(r, c) : 99
    if (e < .7) { const [x, y] = at(r, c); if (e > -.7) put(x, y, grain(c, r + (t >> 1)) > .72 ? 19 : grain(c + 3, r) > .3 ? 18 : 17); else if (e > -4.5 && grain(c >> 1, r >> 1) > .52 + .1 * -e) put(x + (left ? 1 : -1) * (e < -2.5), y - (e < -2), e > -2 ? 21 + (grain(c, r) > .7) : 20); continue }          // the edge that glows, broken; behind it flakes that keep the shape of the paper for a moment
    if (wet) { const n = grow - comes(r, c); if (n <= 0) continue; const m = dries(r, c) - grow; if (m > 0) { const [x, y] = at(r, c), end = grow - comes(r + 3, c) <= 0; put(x, y, m < .05 ? 27 : m < .13 ? 28 : end && n > .012 && grow - comes(r, c - 1) > .012 && grow - comes(r, c - 2) <= .012 ? 31 : n < .02 ? 29 : soft(c * .4, r * .13 + p.x) > (n > .12 ? .62 : .45) ? 29 : 28); continue } if (q !== "p" && grow < .93 + .06 * r / L) q = "p" }
    const low = L - 1 - r, a = low + c - R[0], b = low + w - 1 - c - R[1]; if (a < 0 || b < 0) continue; const [x, y] = at(r, c), out = (i, j) => (g[j]?.[i] ?? ".") === ".", up = Math.round(way[r][3] * 2.2 + 1.1 * (soft(c * .2 + p.x, r * .34) - .5))
    let v = base - (r + 5 * soft(c * .19 + p.x, p.y) + (p.x % 7 - 3) * (c - mid) * .12 > L * (.5 + .22 * grain(p.x, p.y)) + 3 && !up ? 1 : 0) + Math.min(1, up); if (soft((c + p.x) * .22, r * .12 + p.y) > .66) v--          // where it stands off, its face looks up into the light
    if (r < 7 && Math.abs(c - mid) > 1 && (Math.abs(Math.abs(c - mid) - (r - 2) * .9) < .6)) v--          // it's pulled tight round the nail
    if (R[0] > 1 && a < 1 + Math.min(2, R[0] * .4)) v = a < 1 ? 6 : 5; else if (R[1] > 1 && b < 1 + Math.min(2, R[1] * .4)) v = b < 1 ? 5 : 6; else if (R[0] > 1 && a < 2 + Math.min(2, R[0] * .4) || R[1] > 1 && b < 2 + Math.min(2, R[1] * .4)) v = 1          // a corner that has rolled in: one sees its back, lighter, and the shadow beside it
    else if (q === "p") { if (out(c, r - 1)) v += r > 2 || grain(c >> 1, p.x) > .4 ? 2 : 1; else if (out(c - 1, r)) v += grain(r >> 2, p.x + 1) > .45 ? 2 : 1; else if (out(c + 1, r) || out(c, r + 1)) v = Math.max(1, v - 1) }
    else v = q === "#" ? Math.min(10, 9 + (l > .5 && r < 24 ? 1 : 0) + Math.min(1, up)) : 8 + Math.min(1, up)
    if (q !== "p" && lit) { const n = lit * 3.4 - 1.6 * r / L - (q === "+" ? .7 : 0); if (n > 1) { put(x, y, 31 + Math.min(3, Math.floor(n))); continue } }
    if (e < 6) v = e < 2.6 + 1.2 * grain(c, r) ? 16 : 15; else if (e < 13 && q === "p" && v < 6) v++          // charred, scorched, and the fire's light on what is still whole
    put(x, y, Math.max(1, v > 14 ? v : Math.min(q === "p" ? 7 : 10, v)))
  }
  if (on) for (let i = 0; i < 3; i++) {          // the flame: two or three long tongues, open at the top, standing a little above the edge that glows
    const c = Math.round((left ? [.12, .42, .8] : [.88, .58, .2])[i] * (w - 1) + 2 * (soft(t * .11, i * 7) - .5)); let r = L - 1; while (r > 0 && eats(r, c) < .7) r--; if (r < 1 || r > L - 2 || eats(r, c) > 3) continue
    const [x, y] = at(r, c), h = Math.round(([9, 7, 5][i] + 5 * (soft(t * .35, i * 3 + p.x) - .5)) * Math.min(1, burn * 7, (1 - burn) * 6)), a = (left ? .28 : -.28) + .3 * (soft(t * .2, i + 40) - .5)
    for (let j = 0; j < h; j++) { const k = j / h, b = 2.1 * Math.min(1, .55 + k * 2) * (1 - k) ** .8, m = x + a * j + .9 * Math.sin(j * .7 - t * .8 + i); for (let X = Math.ceil(m - b); X <= m + b; X++) { const z = Math.abs(X - m) / (b + .01); put(X, y - j, k < .5 && z < .5 ? 26 - (k > .3) : z < .75 && k < .75 ? 25 : 24) } }
  }
  for (const [i, j, v] of [[0, 0, 13], [1, 0, 12], [0, 1, 12], [1, 1, 11], [2, 1, 1], [1, 2, 1], [2, 2, 1]]) put(p.x + i - 1, p.y + j - 1, v)
  return {x: X0, y: Y0, w: SW, h: SH, dots, held}
}
