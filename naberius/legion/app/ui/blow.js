// Somebody is behind the wall, and strikes. A fist: four knuckles of unequal size in a slanting row press the stones out, the light lies on them from above and their undersides are black.
// The wall doesn't break through the stones but in its joints: a staircase each way, along under a brick, down at its end, along again. What shines in there is on the other side. Blood runs in and closes it.
import {grain, soft} from "./paint.js"
import {W, H, BRICKS, JOINTS, TONE, abgr} from "./bricks.js"
import {FIRE} from "./light.js"
import {LIT} from "./wall.js"
const KNUCKLES = [[-26, -4, 11, 1], [-8, -7, 12, 1.15], [10, -3, 10.5, .95], [25, 5, 9, .75]], SLAB = [[0, 3, 52, 34, .3], [-3, 12, 30, 13, .3]]
export const REACH = [64, 46]          // as far as anything moves, to each side and up and down
export const BLOOD = ["1c0508", "36080f", "560c18", "7a1424", "a02836"].map(abgr), GLOW = Object.fromEntries(Object.entries(FIRE).map(([k, f]) => [k, f.tones.map(abgr)])), RED = Object.fromEntries(Object.entries(LIT).map(([k, v]) => [k, v.map(abgr)]))
// How far a point is pressed out, in dots, by a fist of the strength 1. x, y from the middle of the blow; turn: the other hand
export function height(x, y, turn = 1) { x *= turn; let h = 0; for (const [a, b, w, v, k] of SLAB) { const d = 1 - ((x - a) / w) ** 2 - ((y - b) / v) ** 2; if (d > 0) h += k * d * d } let n = 0; for (const [a, b, r, k] of KNUCKLES) { const d = 1 - ((x - a) ** 2 + ((y - b) * .9) ** 2) / (r * r * 1.7); if (d > 0) n = Math.max(n, k * d * Math.sqrt(d)) } return 8 * (h + n) }
// The way of the cracks from the middle outwards, in the joints: [x, y, how far along it lies, how wide it may gape]. Two along the course the knuckles hit, and from their ends one up and one down each
export function cracks(cx, cy, seed) {
  const ends = r => BRICKS.filter(b => b.r === r).map(b => b.x - 1), line = JOINTS.reduce((m, y, i) => (Math.abs(y - cy) < Math.abs(JOINTS[m] - cy) ? i : m), 1), out = [], put = (x, y, d, w) => { if (x >= 0 && x < W && y > 30 && y < 186) out.push([x, y, d, w]) }
  for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
    let x = cx, r = line, d = 0, far = 62 + 24 * grain(seed, dx + dy * 3 + 9); const first = 9 + 15 * grain(seed, dx * 5 + dy + 20)
    for (let n = 0; n < 9 && d < far; n++) {
      const next = dy > 0 ? r + 1 : r, all = ends(next).filter(e => (e - x) * dx > (n ? 3 : first)).sort((a, b) => (a - b) * dx), to = all[0]; if (to === undefined) break
      for (; x !== to && d < far; x += dx, d++) put(x, JOINTS[r], d / far, 1); if (d >= far) break
      const y1 = JOINTS[r + dy]; if (y1 === undefined) break; for (let y = JOINTS[r]; y !== y1 && d < far; y += dy, d++) put(x, y, d / far, .7); r += dy
    }
  }
  return out
}
// One moment of it. t: the wall at rest (numbers of tones), pix: where it's painted, a whole wall of colours. s: {x, y, seed, turn, head, push: how hard, 0 to 1; crack: how far the cracks have run, 0 to 1; gape: how wide, 0 to 1; glow: 0 to 1; blood: how far it has run in from the ends, 0 to 1; dry: 0 to 1; dim: half the light}
// Gives what it has painted: [x0, y0, x1, y1]
const lines = new Map()
export function strike(t, pix, s, top = 30, foot = 30) {
  const {x: cx, y: cy, seed = 1, turn = 1, head = "box", push = 0, crack = 0, gape = 0, glow = 0, blood = 0, dry = 0, dim = false} = s, x0 = Math.max(0, cx - REACH[0] - 26), x1 = Math.min(W, cx + REACH[0] + 26), y0 = Math.max(top + 1, cy - REACH[1] - 22), y1 = Math.min(H - foot, cy + REACH[1] + 22), w = x1 - x0, h = y1 - y0, key = cx + "," + cy + "," + seed
  let way = lines.get(key); if (!way) { lines.clear(); way = cracks(cx, cy, seed); lines.set(key, way) }
  const mark = new Uint8Array(W * H), G = GLOW[head] || GLOW.box, R = RED[head] || RED.box, at = (x, y) => height(x - cx, y - cy, turn) * push          // mark: 1 the black of a crack, 2 and more its light, 10 and more blood
  for (const [x, y, d, wide] of way) { if (d > crack) continue; const g = gape * wide * (1 - .75 * d / Math.max(.2, crack)), n = g > .75 ? 2 : g > .3 ? 1 : 0, wet = blood > 0 && 1 - d < blood * 1.1, light = glow * (1.15 - d) + .25 * (soft(x * .3, y * .3 + seed) - .5) * (glow > 0)
    for (let j = -(n > 1 ? 1 : 0); j <= (n > 0 ? 1 : 0); j++) for (let i = 0; i <= (wide < 1 && n > 0 ? 1 : 0); i++) { const k = (y + (wide < 1 ? 0 : j)) * W + x + i + (wide < 1 ? j : 0); if (k < 0 || k >= mark.length) continue; const mid = j === 0 || n > 1 && j === 0
      const v = wet ? 10 + (dry > .6 ? 0 : dry > .3 ? 1 : mid ? 3 : 2) : light > .12 && (mid || n < 2) ? 2 + Math.min(dim ? 1 : 3, Math.floor(light * 4)) : light > .5 ? 2 : 1; if (v > mark[k] || wet) mark[k] = v } }
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const hx = push ? (at(x + 1.5, y) - at(x - 1.5, y)) / 3 : 0, hy = push ? (at(x, y + 1.5) - at(x, y - 1.5)) / 3 : 0, X = Math.max(0, Math.min(W - 1, Math.round(x + 4 * hx))), Y = Math.max(top, Math.min(H - foot - 1, Math.round(y + 4 * hy))), k = Y * W + X, m = mark[k]; let c
    if (m >= 10) c = BLOOD[m - 10]; else if (m >= 2) c = G[m - 2]; else if (m === 1) c = TONE[0]
    else { let v = t[k], near = 0; if (glow > .2) for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 2], [0, -2]]) { const q = mark[(Y + j) * W + X + i]; if (q >= 2 && q < 10) { near = Math.max(near, Math.abs(i) + Math.abs(j) > 1 ? q - 2 : q - 1) } }
      if (push) { const up = .32 * hx + .9 * hy, f = v < 2 ? .45 : 1; v = up > .12 ? v + f * Math.min(3.2, up * 4.4) : up < -.12 ? v + Math.max(-3.4, up * 4.6) : v + (at(x, y) > 6 * push && v > 1 ? .8 : 0) } v = Math.max(0, Math.min(7, Math.round(v))); c = near && v > 1 ? R[Math.min(dim ? 2 : 4, near)] : TONE[v] }
    pix[y * W + x] = c
  }
  return [x0, y0, x1, y1]
}
