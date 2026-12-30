// Somebody is behind the wall, and strikes. Seen from the front a fist is nearly square: four knuckles beside each other, the first two level, the last one lower; four fingers straight down from them, the thumb across below. The stones it presses out lie just like that: four heads, four more under them, a long one below.
// They come out together, one body in one light, and under it lies one shadow. A stone stays a stone: straight edges, and what's worn on it stays where it was.
// The wall doesn't break through the stones but in its joints. What shines in there is on the other side. Blood runs in and closes it.
import {soft} from "./paint.js"
import {W, H, BRICKS, JOINTS, FISTS, WIDE, sag} from "./bricks.js"
import {TONE, RED, GLOW, face, step, stairs, seam, hue} from "./stone.js"
// How far each one comes out, and by how much lower it lies than the first: the knuckles, the fingers under them, the thumb
const KNUCKLES = [[10, 0], [10.4, 0], [8.8, 1.8], [6, 4.4]], FINGERS = [[8.2, -.8], [8.6, -.8], [7, .8], [4.6, 1.8]], THUMB = [6.4, -.6]
export const REACH = [66, 46]          // as far as anything moves, to each side and up and down
const ends = r => BRICKS.filter(b => b.r === r).map(b => b.x - 1), row = r => BRICKS.filter(b => b.r === r), near = (list, d) => list.reduce((m, v) => (d(v) < d(m) ? v : m))
// Which of the places of FISTS lies nearest
export const place = (x, y) => near(FISTS, f => Math.hypot(f.a + WIDE / 2 - x, JOINTS[f.r] - y))
// Everything about one blow that stays the same while it lasts: the piece of wall it touches, the stones it moves, the way of its cracks. fist: false = only the cracks, for a light behind the wall; "hand" = five stones beside each other, each with a strength of its own, k, and one above and one below that only give a little
export function blow(x, y, seed = 1, turn = 1, top = 30, foot = 30, fist = true) {
  const outs = []; if (fist === "hand") {
    const r = near([7, 12], h => Math.abs((JOINTS[h] + JOINTS[h - 1]) / 2 - y)), all = row(r).filter(b => b.x > 1 && b.x + b.w < W - 1), k = near(all.slice(2, -2).map((b, i) => i), i => Math.abs(all[i + 2].x + 8 - x))
    all.slice(k, k + 5).forEach((b, i) => outs.push({b, z: [3.4, 4.4, 4.8, 4.4, 3.2][turn > 0 ? i : 4 - i], low: 0, k: 0})); x = all[k + 2].x + 8; y = JOINTS[r]; for (const [q, d] of [[r - 1, 0], [r + 1, 6]]) outs.push({b: near(row(q), b => Math.abs(b.x + b.w / 2 - x - d * turn)), z: 2.4, low: 0, k: 0, late: true})
  } else if (fist) {
    const f = place(x, y), four = r => row(r).filter(b => b.x > f.a - 4 && b.x + b.w < f.a + WIDE + 4), order = l => (f.turn > 0 ? l : [...l].reverse()); turn = f.turn; x = f.a + WIDE / 2; y = JOINTS[f.r + 1]
    const under = row(f.r + 2).filter(b => Math.min(b.x + b.w, x + 2) - Math.max(b.x, x - WIDE / 2 - 5) > 26 || Math.min(b.x + b.w, x + WIDE / 2 + 5) - Math.max(b.x, x - 2) > 26), thumb = near(under, b => (b.x + b.w / 2 - x) * turn); outs.push({b: thumb, z: THUMB[0], low: THUMB[1], part: 2, i: 1})
    order(four(f.r + 1)).forEach((b, i) => outs.push({b, z: FINGERS[i][0], low: FINGERS[i][1], part: 1, i})); order(four(f.r)).forEach((b, i) => outs.push({b, z: KNUCKLES[i][0], low: KNUCKLES[i][1], part: 0, i})); outs.fist = true
  }
  const x0 = Math.max(0, x - REACH[0]), x1 = Math.min(W, x + REACH[0]), y0 = Math.max(top + 1, y - REACH[1]), y1 = Math.min(H - foot, y + REACH[1]); return {x, y, seed, turn, r: BRICKS.find(b => b === outs[outs.length - 1]?.b)?.r, x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, outs, way: stairs(x, y, seed, JOINTS, ends, [x0, y0, x1, y1]), mark: new Uint8Array((x1 - x0) * (y1 - y0)), lit: []}
}
// One moment of it, over the wall at rest, which stands in pix already. t: that wall as numbers of tones. s: as in seam(), and push: how hard, 0 to 1; light: how much falls on what comes out, 0 to 1; each: by how much more or less each of the four presses
export function strike(t, pix, B, s) {
  const {push = 0, light = 0, each = null, glow = 0, dim = false, head = "box"} = s, {x0, y0, w, h, mark, lit, outs} = B, R = RED[head], inside = (x, y) => x >= x0 && x < x0 + w && y >= y0 && y < y0 + h, set = (x, y, v) => { if (inside(x, y)) pix[y * W + x] = TONE[Math.max(0, Math.min(7, v))] }
  for (const k of lit) mark[k] = 0; lit.length = 0; seam(B.way, B.seed, s, (x, y, v) => { if (!inside(x, y) || outs.fist && push > .25 && v > 1 && v < 10 && Math.abs(x - B.x) < WIDE / 2 + 1 && Math.abs(y - B.y) < 14) return; const k = (y - y0) * w + x - x0; if (!mark[k]) lit.push(k); if (v > mark[k] || v >= 10) mark[k] = v })
          // in the shadow of the fist itself nothing shines
  if (glow > .2) for (const k of lit) if (mark[k] > 2 && mark[k] < 10) for (const [i, j, n] of [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 2, 1], [0, -2, 1]]) { const x = x0 + k % w + i, y = y0 + Math.floor(k / w) + j, l = Math.min(dim ? 1 : 3, mark[k] - 2 - n); if (l > 0 && inside(x, y) && t[y * W + x] > 1 && !mark[(y - y0) * w + x - x0]) pix[y * W + x] = R[l] }
  for (const k of lit) pix[(y0 + Math.floor(k / w)) * W + x0 + k % w] = hue(mark[k], head)
  const list = outs.map(o => ({...o, e: o.z * Math.max(0, push * (o.k ?? 1) + (each && o.part !== 2 && push > .3 ? each[o.i] : 0))})).filter(o => o.e > .5); if (!list.length) return
  // Where each of them is now: nearer, so a little larger, and higher, as one looks up at it from the buttons
  for (const o of list) { const g = outs.fist ? 1 + .009 * 10 * push : 1 + .011 * o.e, m = outs.fist ? B.x : o.b.x + o.b.w / 2; o.x = Math.round(m + (o.b.x - m) * g); o.w = Math.round(m + (o.b.x + o.b.w - m) * g) - o.x; o.h = Math.round(o.b.h * (1 + .009 * o.e)); o.y = o.b.y - Math.round(o.e * .5 - o.low * push) }
  // Between a knuckle and its finger there's no gap, only a bend: as they come out that joint shuts, and only the lines between the fingers stay open
  const shut = Math.min(1, push * 1.7); if (outs.fist) for (const o of list) if (o.part === 1) { const k = list.find(p => p.part === 0 && p.i === o.i), n = k ? Math.round((o.y - k.y - k.h) * shut) : 0; if (n > 0) { o.y -= n; o.h += n } }
  for (const {b} of list) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) set(x, y, 0)          // where they were it's black now
  const far = Math.max(...list.map(o => o.e)); for (const o of list) { const n = outs.fist ? Math.round(1 + o.e * .32) : Math.round(o.e * .5) + 3; for (let j = 0; j < o.h + n; j++) for (let i = 1; i < o.w + 1 + Math.min(2, n >> 1); i++) { const x = o.x + i, y = o.y + j; if (inside(x, y) && (j >= o.h || i >= o.w)) set(x, y, j > o.h + n - 2 ? Math.min(t[y * W + x], 1) : 0) } }          // the one shadow, below and a little to the right
  const all = list.reduce((n, o) => n + step(o.b, 0), 0) / list.length - .4, one = Math.min(1, push * 1.4)          // as they come out they become one body, all in the same light, and going back each is itself again
  for (const o of list) {
    const {b, e, part, i: finger} = o, f = face(b), most = f.most ??= [-1, 1].find(k => f.reduce((n, v) => n + (v === k), 0) > f.length * .5) || 0, over = Math.max(1, Math.round(e * .2)), own = Math.round(part === undefined ? Math.max(step(b, 0), 2.5 + e * .13) * (1 - light) + light * 5.4 * Math.min(1, .5 + e * .16) : (step(b, 0) * (1 - one) + Math.max(all, 2.6 + 1.3 * push) * one) * (1 - light) + light * [5.7, 5.2, 5][part]), askew = outs.fist ? (part === 2 ? -2.4 : [-1.1, 0, 1.1, 2][finger]) * B.turn * push : 0          // askew: by how much one end lies lower than the other. most: a stone that's worn nearly all over isn't darker than the others, only what differs on it counts
    if (part === 0) for (let c = 1; c < o.w - 1; c++) if (inside(o.x + c, o.y - 1) && t[(o.y - 1) * W + o.x + c] > 3) set(o.x + c, o.y - 1, 1)          // against a light stone above it one has to see where it ends
    for (let c = 0; c < o.w; c++) for (let q = 0, dy = Math.round((c / (o.w - 1) - .5) * askew); q < o.h; q++) {
      const m = f[Math.floor(q * b.h / o.h) * b.w + Math.floor(c * b.w / o.w)] ?? 0; if (m > 8 && !(q < 3 && c > 1 && c < o.w - 2)) { set(o.x + c, o.y + q + dy, part === 1 && q < 3 && shut > .5 ? own - 1 : 0); continue }
      const edge = Math.min(c, o.w - 1 - c); let v = own; if (q < over && edge) v = part === 1 ? own : own + 1; else if (q >= o.h - 1) v = own - 2; else if (c === o.w - 1) v = own - 2; else if (c === 0) v = own - (light > .3 ? 0 : 1); else if (m < 9 && m - most) v = own + Math.max(-1, Math.min(1, m - most)); else if (q > o.h * .72 && part === 0) v = own - 1
      if (part === 1 && q === 0) v = own - 1; if (part === 1 && q === o.h - 2) v = own - 1; set(o.x + c, o.y + q + dy, v)
    }
    for (let q = 0; q < o.h; q++) if (o.part !== 2 && finger !== (B.turn > 0 ? 3 : 0)) set(o.x + o.w, o.y + q, 0)          // the line between two fingers: straight, black, from the knuckle to the end
  }
}
// One long joint with light behind it, as under a door. x, y: its middle and the row its course ends at; long: how far it reaches to each side
export function slit(x, y, long = 56) { const r = near(JOINTS.map((v, i) => i), i => Math.abs(JOINTS[i] - y)), way = []; for (let X = Math.max(1, x - long); X < Math.min(W - 1, x + long); X++) way.push([X, JOINTS[r] + sag(r, X) + 1, 1 - Math.abs(X - x) / long]); return {x, y, way, x0: way[0][0], x1: way[way.length - 1][0] + 1, y0: JOINTS[r] - 4, y1: JOINTS[r] + 8, gleam: true} }
// It glows, quite still. by: what stands behind it now, [its middle, half its width, how dark it makes it, 0 to 1]: a body, not a gap, so its edges are sharp and the light beside it stays as it was
export function gleam(t, pix, B, {glow = 0, by = null, head = "box"}) {
  const G = GLOW[head], R = RED[head]; for (const [x, y, d] of B.way) {
    const shut = soft(x * .23 + 9, y) > .8, own = glow * Math.min(1, d * 3.4) * (.72 + .3 * soft(x * .11, y)), off = by ? Math.max(0, Math.min(1, (by[1] + .8 * (soft(x * .5, 3) - .5) - Math.abs(x - by[0])) / 2.5)) * by[2] : 0, v = own * (1 - off), k = v < .2 ? -1 : v < .56 || shut ? 0 : v < .9 ? 1 : 2; pix[y * W + x] = k < 0 || shut ? TONE[0] : G[k]; if (!shut && glow > .3) pix[(y + 1) * W + x] = k > 0 && soft(x * .4, 7) > .5 ? G[0] : TONE[0]          // here and there mortar is still in it
    if (v > .3) for (const [j, n] of [[-1, 1], [2, 1], [3, 0], [-2, 0]]) { const i = (y + j) * W + x; if (t[i] > 1 && k + n > 0) pix[i] = R[Math.min(2, Math.max(0, k - 1) + n)]; else if (t[i] < 2 && j > 1 && k > 0) pix[i] = G[0] }          // it lies on the edges of the stones, and gets into the joints below
  }
}
// How far the papers near it come off the wall, 0 to 1, by the place of their lower ends
export const pull = (p, s) => { const d = Math.hypot((p.x - s.x) / 1.25, p.y + p.long * .8 - s.y) / 58; return d < 1 ? (s.push || 0) * (1 - d) ** .7 * .95 : 0 }
