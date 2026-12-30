// Somebody is behind the wall, and strikes. A fist: four stones beside each other come out, each by as much as the knuckle behind it, and the ones round them tilt. A stone stays a stone: straight edges, its upper face in the light, its underside black.
// The wall doesn't break through the stones but in its joints. What shines in there is on the other side. Blood runs in and closes it.
import {soft} from "./paint.js"
import {W, H, BRICKS, JOINTS, HEADS} from "./bricks.js"
import {TONE, RED, GLOW, face, step, stairs, seam, hue} from "./stone.js"
const KNUCKLES = [[8, -1.5, 0], [11.5, -.6, -.6], [9, .8, .4], [5.6, 2.1, 3.4]]          // how far the stone comes out, how it leans, how much lower it sits: the first two large and level, the little one further back and lower
export const REACH = [66, 46]          // as far as anything moves, to each side and up and down
const ends = r => BRICKS.filter(b => b.r === r).map(b => b.x - 1)
// Everything about one blow that stays the same while it lasts: the piece of wall it touches, the stones it moves, the way of its cracks. fist: false = only the cracks, for a light behind the wall; "hand" = five stones beside each other, each with a strength of its own, k
export function blow(x, y, seed = 1, turn = 1, top = 30, foot = 30, fist = true) {
  const outs = [], middle = r => (JOINTS[r] + JOINTS[r - 1]) / 2; if (fist === "hand") {
    const r = HEADS.reduce((m, h) => (Math.abs(middle(h) - y) < Math.abs(middle(m) - y) ? h : m)), row = BRICKS.filter(b => b.r === r && b.x > 1 && b.x + b.w < W - 1); let k = 0; for (let i = 0; i + 4 < row.length; i++) if (Math.abs(row[i + 2].x + 8 - x) < Math.abs(row[k + 2].x + 8 - x)) k = i
    row.slice(k, k + 5).forEach((b, i) => outs.push({b, z: [3.4, 4.4, 4.8, 4.4, 3.2][turn > 0 ? i : 4 - i], lean: (i - 2) * .3, low: 0, dx: 0, k: 0})); x = row[k + 2].x + 8; y = JOINTS[r]
  } else if (fist) {
    const r = HEADS.reduce((m, h) => (Math.abs(middle(h) - y) < Math.abs(middle(m) - y) ? h : m)), row = BRICKS.filter(b => b.r === r && b.x > 1 && b.x + b.w < W - 1); let k = 0; for (let i = 0; i + 3 < row.length; i++) if (Math.abs((row[i].x + row[i + 3].x + row[i + 3].w) / 2 - x) < Math.abs((row[k].x + row[k + 3].x + row[k + 3].w) / 2 - x)) k = i
    const four = row.slice(k, k + 4), a = four[0].x, b = four[3].x + four[3].w; x = Math.round((a + b) / 2); y = JOINTS[r + 1]; four.forEach((s, i) => { const [z, lean, low] = KNUCKLES[turn > 0 ? i : 3 - i]; outs.push({b: s, z, lean: lean * turn, low, dx: (i - 1.5) * 1.45 + (i === 3 ? .5 : 0)}) })
    for (const s of BRICKS) {          // under the knuckles the joints of the fingers, a good deal further in; the stones round it tilt like lids
      const m = s.x + s.w / 2, over = Math.min(s.x + s.w, b) - Math.max(s.x, a), k = Math.max(0, Math.min(3, Math.floor((m - a) / (b - a) * 4))), z = KNUCKLES[turn > 0 ? k : 3 - k][0]
      if (s.r === r + 1 && over > s.w * .55) outs.push({b: s, z: z * .66, lean: (m - x) / 22, low: turn * (m - x) > 18 ? 2.4 : .6, dx: (m - x) / 20}); else if (s.r === r && !four.includes(s) && over > -4) outs.push({b: s, z: 2, lean: m < x ? -1.2 : 1.2, low: 0, dx: 0}); else if ((s.r === r - 1 || s.r === r + 2) && over > s.w * .45) outs.push({b: s, z: 2.1, lean: (s.r < r ? m - x : x - m) / 20, low: 0, dx: 0})
    }
    outs.hole = [a - 2, JOINTS[r - 1] - 1, b + 2, JOINTS[r + 1] + 1]; outs.sort((p, q) => p.z - q.z)
  }
  const x0 = Math.max(0, x - REACH[0]), x1 = Math.min(W, x + REACH[0]), y0 = Math.max(top + 1, y - REACH[1]), y1 = Math.min(H - foot, y + REACH[1]); return {x, y, seed, turn, x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, outs, way: stairs(x, y, seed, JOINTS, ends, [x0, y0, x1, y1]), mark: new Uint8Array((x1 - x0) * (y1 - y0)), lit: []}
}
// One moment of it, over the wall at rest, which stands in pix already. t: that wall as numbers of tones. s: as in seam(), and push: how hard, 0 to 1
export function strike(t, pix, B, s) {
  const {push = 0, glow = 0, dim = false, head = "box"} = s, {x0, y0, w, h, mark, lit, outs} = B, R = RED[head], inside = (x, y) => x >= x0 && x < x0 + w && y >= y0 && y < y0 + h, list = push > .04 ? outs.filter(o => o.z * push * (o.k ?? 1) > .5) : []
  if (list.length && outs.hole) { const [a, c, b, d] = outs.hole, G = GLOW[head]; for (let y = c; y < d; y++) for (let x = a; x < b; x++) if (inside(x, y)) { const k = Math.min(1, (x - a) / 7, (b - x) / 7), v = glow * k * (.68 + .45 * (y - c) / (d - c)) + .5 * (soft(x * .19 + B.seed, y * .15) - .5); pix[y * W + x] = v < .42 || push < .3 ? TONE[0] : v < .7 || dim ? G[0] : v < .97 ? G[1] : G[2] } }          // where they were there's a hole now, and the light of the other side stands in it
  for (const {b, z, k = 1} of list) { const e = z * push * k, low = b.y + b.h, deep = low + e * .95; for (let y = low; y < deep; y++) for (let x = b.x - 1 + (y - low >> 1); x < b.x + b.w + 2; x++) if (inside(x, y)) pix[y * W + x] = TONE[Math.max(0, t[y * W + x] - (y < low + e * .6 ? 3 : 2))] }          // its shadow on what's below it
  for (const k of lit) mark[k] = 0; lit.length = 0; seam(B.way, B.seed, s, (x, y, v) => { if (!inside(x, y)) return; const k = (y - y0) * w + x - x0; if (!mark[k]) lit.push(k); if (v > mark[k] || v >= 10) mark[k] = v })
  if (glow > .2) for (const k of lit) if (mark[k] > 2 && mark[k] < 10) for (const [i, j, n] of [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 2, 1], [0, -2, 1]]) { const x = x0 + k % w + i, y = y0 + Math.floor(k / w) + j, l = Math.min(dim ? 1 : 3, mark[k] - 2 - n); if (l > 0 && inside(x, y) && t[y * W + x] > 1 && !mark[(y - y0) * w + x - x0]) pix[y * W + x] = R[l] }
  for (const k of lit) pix[(y0 + Math.floor(k / w)) * W + x0 + k % w] = hue(mark[k], head)
  for (const {b, z, lean, low, dx, k = 1} of list) {          // what comes towards us gets larger, covers its joints and goes into the light. Below it one sees its underside
    const f = face(b), e = z * push * k, big = e > 4.6 ? 2 : e > 1.8 ? 1 : 0, w1 = b.w + big + (big > 1 ? 1 : 0), h1 = b.h + (big > 1 ? 1 : 0), up = e * .5 - low * push, over = Math.max(1, Math.round(e * .34)), under = Math.round(e * .5), left = b.x - (big + 1 >> 1) + Math.round(dx * push * 2), own = Math.max(step(b, 0), Math.min(5, Math.round(2.6 + e * .26)))
    for (let c = 0; c < w1; c++) {
      const y = b.y - Math.round(up - lean * push * (c / (w1 - 1) - .5) * 1.7), x = left + c, edge = Math.min(c, w1 - 1 - c), a = edge ? 0 : 1 + (soft(b.id * 3.7 + (c ? 5 : 0), 2) > .6 ? 1 : 0), d = h1 - 1 - (edge ? 0 : 1)
      for (let q = a; q <= d + under - (edge < 2 ? 1 : 0); q++) {
        if (!inside(x, y + q)) continue; const n = q - a, m = f[Math.floor(q * b.h / h1) * b.w + Math.floor(c * b.w / w1)] ?? 0; let v
        if (q > d) v = q === d + under && glow > .3 && soft(x * .2, B.seed) > .45 ? -1 : 0; else if (n < over) v = e < 2.6 ? own + 1 : n === over - 1 && over > 1 ? own + 1 : c < w1 * (.55 + .4 * soft(b.id, 9)) ? 7 : 6; else v = own - (c === w1 - 1 ? 2 : q === d ? 2 : m < 0 && m > -9 && q > 3 ? 1 : 0)
        pix[(y + q) * W + x] = v < 0 ? R[dim ? 1 : 2] : TONE[Math.max(0, Math.min(7, v))]          // from below the light behind the wall just touches the lowest edge
      }
    }
  }
}
// How far the papers near it come off the wall, 0 to 1, by the place of their lower ends
export const pull = (p, s) => { const d = Math.hypot((p.x - s.x) / 1.25, p.y + p.long * .8 - s.y) / 58; return d < 1 ? (s.push || 0) * (1 - d) ** .7 * .95 : 0 }
