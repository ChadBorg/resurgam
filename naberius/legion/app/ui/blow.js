// Somebody is behind the wall, and strikes. A fist: four knuckles of unequal size in a slanting row press the stones out, the light lies on them from above and their undersides are black.
// The wall doesn't break through the stones but in its joints: a staircase each way, along under a brick, down at its end, along again. What shines in there is on the other side. Blood runs in and closes it.
import {grain, soft} from "./paint.js"
import {W, H, BRICKS, JOINTS, TONE, abgr} from "./bricks.js"
import {FIRE} from "./light.js"
import {LIT} from "./wall.js"
const KNUCKLES = [[-27, -4, 11.5, 1], [-8, -8, 12.5, 1.15], [11, -4, 11, .98], [27, 5, 9.5, .78]], SLAB = [[0, 3, 54, 36, .26], [-3, 13, 30, 13, .24]]
export const REACH = [64, 46]          // as far as anything moves, to each side and up and down
export const BLOOD = ["1c0508", "36080f", "560c18", "7a1424", "a02836"].map(abgr), GLOW = Object.fromEntries(Object.entries(FIRE).map(([k, f]) => [k, f.tones.map(abgr)])), RED = Object.fromEntries(Object.entries(LIT).map(([k, v]) => [k, v.map(abgr)]))
// How far a point is pressed out, in dots, by a fist of the strength 1. x, y from the middle of the blow; turn: the other hand
export function height(x, y, turn = 1) { x *= turn; let h = 0; for (const [a, b, w, v, k] of SLAB) { const d = 1 - ((x - a) / w) ** 2 - ((y - b) / v) ** 2; if (d > 0) h += k * d * d } let n = 0; for (const [a, b, r, k] of KNUCKLES) { const d = 1 - ((x - a) ** 2 + ((y - b) * .9) ** 2) / (r * r * 1.7); if (d > 0) n = Math.max(n, k * d * Math.sqrt(d)) } return 9 * (h + n) }
// The way of the cracks from the middle outwards, in the joints: [x, y, how far along it lies, along a course or down]. Two along the course the knuckles hit, and from their ends one up and one down each
export function cracks(cx, cy, seed) {
  const ends = r => BRICKS.filter(b => b.r === r).map(b => b.x - 1), line = JOINTS.reduce((m, y, i) => (Math.abs(y - cy) < Math.abs(JOINTS[m] - cy) ? i : m), 1), out = [], put = (x, y, d, w) => { if (x >= 0 && x < W && y > 30 && y < 186) out.push([x, y, d, w]) }
  for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
    let x = cx, r = line, d = 0, far = 62 + 24 * grain(seed, dx + dy * 3 + 9); const first = 9 + 15 * grain(seed, dx * 5 + dy + 20)
    for (let n = 0; n < 9 && d < far; n++) {
      const next = dy > 0 ? r + 1 : r, all = ends(next).filter(e => (e - x) * dx > (n ? 3 : first)).sort((a, b) => (a - b) * dx), to = all[0]; if (to === undefined) break
      for (; x !== to && d < far; x += dx, d++) put(x, JOINTS[r], d / far, true); if (d >= far) break
      const y1 = JOINTS[r + dy]; if (y1 === undefined) break; for (let y = JOINTS[r]; y !== y1 && d < far; y += dy, d++) put(x, y, d / far, false); r += dy
    }
  }
  return out
}
// Everything about one blow that stays the same while it lasts: the piece of wall it moves, its slopes, the way of its cracks
export function blow(x, y, seed = 1, turn = 1, top = 30, foot = 30) {
  const x0 = Math.max(0, x - REACH[0]), x1 = Math.min(W, x + REACH[0]), y0 = Math.max(top + 1, y - REACH[1]), y1 = Math.min(H - foot, y + REACH[1]), w = x1 - x0, h = y1 - y0, gx = new Float32Array(w * h), gy = new Float32Array(w * h), up = new Uint8Array(w * h), at = (a, b) => height(a - x, b - y, turn)
  for (let b = 0, k = 0; b < h; b++) for (let a = 0; a < w; a++, k++) { const X = x0 + a, Y = y0 + b; gx[k] = (at(X + 1.5, Y) - at(X - 1.5, Y)) / 3; gy[k] = (at(X, Y + 1.5) - at(X, Y - 1.5)) / 3; up[k] = at(X, Y) > 6 ? 1 : 0 }
  return {x, y, seed, turn, x0, y0, x1, y1, w, h, gx, gy, up, way: cracks(x, y, seed).filter(([a, b]) => a >= x0 && a < x1 && b >= y0 && b < y1), mark: new Uint8Array(w * h)}
}
// One moment of it. t: the wall at rest (numbers of tones), pix: where it's painted, a whole wall of colours. s: {head, push: how hard, 0 to 1; crack: how far the cracks have run, 0 to 1; gape: how wide, 0 to 1; glow: 0 to 1; blood: how far it has run in from the ends, 0 to 1; dry: 0 to 1; dim: half the light}
// by: something passes behind the wall and takes the light away, there [x, half its width]
const lights = q => (q >= 3 && q < 10 ? q - 2 : 0)
export function strike(t, pix, B, s) {
  const {head = "box", push = 0, crack = 0, gape = 0, glow = 0, blood = 0, dry = 0, dim = false, by = null} = s, {x0, y0, w, h, gx, gy, up, way, mark, seed} = B, G = GLOW[head] || GLOW.box, R = RED[head] || RED.box, set = (x, y, v) => { x -= x0; y -= y0; const k = y * w + x; if (x >= 0 && x < w && y >= 0 && y < h && (v > mark[k] || v >= 10)) mark[k] = v }          // mark: 1 the black of a crack, 2 to 4 its light, 10 and more blood
  mark.fill(0); for (const [a, b, d, along] of way) {
    if (d > crack) continue; const x = a + (!along && soft(b * .4 + seed, a) > .58 ? 1 : 0), y = b + (along && soft(a * .3 + seed, b) > .6 ? 1 : 0), g = gape * (1.25 - 1.3 * d / Math.max(.2, crack)) + .5 * (soft(x * .21 + seed, y * .21) - .5), n = g > .8 ? 3 : g > .42 ? 2 : 1, wet = blood > 0 && 1 - d < blood * 1.1
    const light = glow * (1.1 - d) * (.25 + 1.25 * soft(x * .17, y * .17 + seed)) * (by ? Math.min(1, Math.max(0, Math.abs(x - by[0]) / by[1] - .6)) : 1), l = light < .3 ? 0 : light < .52 ? 2 : light < .84 || dim ? 3 : 4
    for (let j = 0; j < n; j++) set(along ? x : x + j, along ? y + j : y, 1)
    if (wet) for (let j = 0; j < Math.min(2, n); j++) set(along ? x : x + j, along ? y + j : y, 10 + (dry > .7 ? 0 : dry > .35 ? 1 : j ? 1 : 2 + (soft(x * .3, y * .3) > .62))); else if (l) set(x + (!along && n > 2 ? 1 : 0), y + (along && n > 2 ? 1 : 0), Math.min(l, n + 2))
  }
  for (let b = 0, i = 0; b < h; b++) for (let a = 0; a < w; a++, i++) {
    const hx = gx[i] * push, hy = gy[i] * push, X = Math.max(0, Math.min(w - 1, Math.round(a + 4 * hx))), Y = Math.max(0, Math.min(h - 1, Math.round(b + 4 * hy))), k = Y * w + X, m = mark[k]; let c
    if (m >= 10) c = BLOOD[m - 10]; else if (m >= 2) c = G[m - 2]; else if (m === 1) c = TONE[0]
    else {
      let v = t[(y0 + Y) * W + x0 + X], near = 0
      if (glow > .2) { if (Y + 1 < h) near = Math.max(near, lights(mark[k + w])); if (Y) near = Math.max(near, lights(mark[k - w])); if (X + 1 < w) near = Math.max(near, lights(mark[k + 1])); if (X) near = Math.max(near, lights(mark[k - 1])); if (Y + 2 < h) near = Math.max(near, lights(mark[k + 2 * w]) - 1); if (Y > 1) near = Math.max(near, lights(mark[k - 2 * w]) - 1) }
      if (push) { const u = .32 * hx + .9 * hy, f = v < 2 ? .45 : 1; if (up[i] && v > 1) v += (4.1 - v) * .65 * push; v = u > .12 ? v + f * Math.min(4, u * 5) : u < -.12 ? v + Math.max(-3.6, u * 5) : v } v = Math.max(0, Math.min(7, Math.round(v))); c = near && v > 1 ? R[Math.min(dim ? 1 : 3, near)] : TONE[v]          // what stands out catches the light, whatever its stone is like
    }
    pix[(y0 + b) * W + x0 + a] = c
  }
}
// How far the papers near it come off the wall, 0 to 1, by the place of their lower ends
export const pull = (p, s) => { const d = Math.hypot((p.x - s.x) / 1.25, (p.y + p.long * .8 - s.y) / 1) / 58; return d < 1 ? (s.push || 0) * (1 - d) ** .7 * .95 : 0 }
