// What carries him: Seere's seal, cut into the floor by the foot of the staff, and the dark of the room, which comes when it's called.
// Everything here is drawn in the same points as the rest, black with an edge of red where the seal shines through it.
import {MAT as M, Sheet, grain, soft} from "./paint.js"
import {MARKS} from "./marks.js"
const TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v))
// Every point of the seal's lines once, in its own measure: the outer ring has radius 1
const LINES = (() => { const out = [], line = p => { for (let i = 1; i < p.length; i++) for (let e = 0; e < 1; e += .12) out.push([mix(p[i - 1][0], p[i][0], e), mix(p[i - 1][1], p[i][1], e)]) }; for (const r of [1, .755]) line(Array.from({length: 121}, (_, i) => [r * Math.sin(i * TAU / 120), r * Math.cos(i * TAU / 120)])); for (const q of MARKS.seere.strokes) line(q); return out })()
// k: how far the fire has run from the foot of the staff, 0 to 1. heat: 1 just cut, 0 cold and black. foot: where the staff stands, from its middle. rx, ry: half its size. inside: it burns from the middle outwards
export function seal({k = 1, heat = 1, foot = [-60, 4], rx = 95, ry = 23, inside = false} = {}) {
  const s = new Sheet(rx * 2 + 24, ry * 2 + 20, rx + 12, ry + 10), far = Math.hypot(rx * 1.6, 0), way = (x, y) => (inside ? Math.hypot(x / rx, y / ry) : Math.hypot(x - foot[0], (y - foot[1]) * 2.4) / far), at = new Map()
  const hit = (x, y, more = 0) => { const X = Math.floor(x), Y = Math.floor(y), t = way(x, y) + .07 * (grain(X, Y + 40) - .5), id = X + 999 * Y; if (t < k) at.set(id, Math.max(at.get(id) ?? -9, (k < 1.05 ? clamp(1 - (k - t) * 5, 0, 1) * 2.6 : 0) + more)) }
  for (const [x, y] of LINES) hit(x * rx * .93, y * ry * .93)
  if (!inside) for (let i = 0; i < 9; i++) {                    // cracks out of the place where it struck, until they meet the ring
    let [x, y] = foot, a = i / 9 * TAU + .5 * grain(i, 3); for (let j = 0; j < 26 + 22 * grain(i, 5); j++) { a += (grain(i, j + 9) - .5) * .9; x += Math.cos(a); y += Math.sin(a) * .34; if (Math.hypot(x / rx, y / ry) > 1.06) break; hit(x, y, j < 7 ? 1.4 : -.4) }
  }
  const lit = v => (heat > .06 ? -2.4 + 4.6 * heat + v * heat : -9)
  for (const [id, v] of at) { const y = Math.round(id / 999), x = id - 999 * y; for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (!at.has(id + a + 999 * b)) { const g = heat * (.5 + v * .3); if (b === 1) s.put(x + s.ox, y + 1 + s.oy, M.dark, 0, 0, -1); else if (g > .55 && grain(x + a, y + b) < g - .3 || g > .3 && (x + a + y + b & 1)) s.put(x + a + s.ox, y + b + s.oy, M.ember, 0, 0, -2.4) } }          // and right beside a line the stone has something of its light
  for (const [id, v] of at) { const y = Math.round(id / 999), x = id - 999 * y, l = lit(v) + (grain(x, y) > .8 ? -1 : 0); if (l > -5) s.put(x + s.ox, y + s.oy, M.ember, 0, 0, l); else s.put(x + s.ox, y + s.oy, M.dark, 0, 0, -1.4) }
  return s
}
// A piece of dark: a shape filled with nothing, and a red edge on the sides that look at the seal (sx, sy: where that is)
const edged = (s, [sx, sy], draw, bright = 0) => { const was = s.mask, mine = s.mask = new Uint8Array(s.w * s.h); draw(); s.mask = was; const W = s.w; for (let y = 1; y < s.h - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!mine[i]) continue; const l = !mine[i - 1], r = !mine[i + 1], u = !mine[i - W], d = !mine[i + W]; if (!(l || r || u || d)) continue; const nx = (r ? 1 : 0) - (l ? 1 : 0), ny = (d ? 1 : 0) - (u ? 1 : 0), dx = sx - (x - s.ox), dy = sy - (y - s.oy), k = (nx * dx + ny * dy) / (Math.hypot(dx, dy) * Math.hypot(nx, ny) || 1); s.put(x, y, M.eye, 0, 0, (k > .3 ? 0 : k > -.2 ? -1.4 : -3) + bright + (grain(x, y) > .75 ? -1 : 0)) } if (was) for (let i = 0; i < mine.length; i++) if (mine[i]) was[i] = 1 }
// One of the room's shadows on its way over the floor. way: points from the place it left to where it goes; k: how far its head has come; it lets go of its place at the end
export function runner({way, k = 1, wide = 9, tail = .55, seed = 1, to = [0, 0]}) {
  const X = way.map(p => p[0]), Y = way.map(p => p[1]), x0 = Math.min(...X) - 22, x1 = Math.max(...X) + 22, y0 = Math.min(...Y) - 14, y1 = Math.max(...Y) + 14, s = new Sheet(Math.ceil(x1 - x0), Math.ceil(y1 - y0), -Math.floor(x0), -Math.floor(y0)); s.at = null
  const n = way.length - 1, on = t => { const u = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)), e = u - i; return [mix(way[i][0], way[i + 1][0], e), mix(way[i][1], way[i + 1][1], e)] }, from = Math.max(0, k - tail), len = n * 60
  edged(s, to, () => {
    const L = [], R = []; for (let i = 0; i <= 26; i++) { const t = mix(from, k, i / 26), [x, y] = on(t), [a, b] = on(t + .02), d = Math.hypot(a - x, b - y) || 1, N = [-(b - y) / d, (a - x) / d * .5], w = wide * Math.sin(Math.PI * (.1 + .62 * i / 26)) * (.8 + .5 * soft(i * .5 + seed * 9, seed)), sway = 2.2 * Math.sin(i * .7 + seed * 2); L.push([x + N[0] * (w + sway), y + N[1] * (w + sway)]); R.push([x - N[0] * (w - sway), y - N[1] * (w - sway)]) }
    s.poly([...L, ...R.reverse()], M.dark, {flat: true, lift: -2})
    const [x, y] = on(k), [a, b] = on(k - .04), d = Math.hypot(x - a, y - b) || 1, u = [(x - a) / d, (y - b) / d]; for (let i = -2; i <= 2; i++) { const c = i * .42 + .1 * (grain(i + 5, seed) - .5), f = [u[0] * Math.cos(c) - u[1] * Math.sin(c), (u[0] * Math.sin(c) + u[1] * Math.cos(c)) * .6], l = 10 + 5 * grain(i + 9, seed) - 2 * Math.abs(i); s.line([[x - u[0] * 3, y - u[1] * 3 + i], [x + f[0] * l * .6, y + f[1] * l * .6 + i * .6], [x + f[0] * l, y + f[1] * l + i * .3]], [4.6, 2.8, 1], M.dark, {lift: -2}) }          // fingers in front
  })
  return s
}
// A hand made of dark that has hold of him. way: from the floor up to the wrist; dir: which way its fingers close; big: how large; tight: 1 it closes harder. Its inside is a dark red, so that it's a hand on a dark screen as well, and not only its edge
export function holds({way, dir = 1, big = 1, seed = 1, tight = 0, to = [0, 20]}) {
  const X = way.map(p => p[0]), Y = way.map(p => p[1]), x0 = Math.min(...X) - 26, y0 = Math.min(...Y) - 26, s = new Sheet(Math.ceil(Math.max(...X) + 26 - x0), Math.ceil(Math.max(...Y) + 12 - y0), -Math.floor(x0), -Math.floor(y0)), [x, y] = way[way.length - 1], [a, b] = way[way.length - 2], d = Math.hypot(x - a, y - b) || 1, u = [(x - a) / d, (y - b) / d]
  const IN = M.lining, LIFT = -1.6, sinews = (x, y) => (soft(x * .45 + y * .05 + seed * 9, y * .06) > .56 ? -1.6 : 0) - (y > -80 ? .035 * (y + 80) : 0), curl = .55 + .3 * tight, long = .6 - .12 * tight
  edged(s, to, () => {
    s.line(way, way.map((_, i) => mix(13, 6, i / (way.length - 1)) * big), IN, {lift: LIFT, tone: sinews}); for (let i = 1; i < 9; i++) { const j = grain(i, seed) * (way.length - 1), q = Math.min(way.length - 2, Math.floor(j)), e = j - q, p = [mix(way[q][0], way[q + 1][0], e), mix(way[q][1], way[q + 1][1], e)], o = i % 2 ? 1 : -1; s.line([[p[0], p[1]], [p[0] + o * (7 + 4 * grain(i, 7)) * big, p[1] - (8 + 6 * grain(i, 8)) * big]], [5 * big, 1], IN, {lift: LIFT}) }          // flames of it along the arm
    s.line([[x, y], [x + u[0] * 6 * big, y + u[1] * 6 * big]], [9 * big, 11 * big], IN, {lift: LIFT})
    for (let i = 0; i < 4; i++) { const c = (i - 1.5) * .46, f = [u[0] * Math.cos(c) - u[1] * Math.sin(c), u[0] * Math.sin(c) + u[1] * Math.cos(c)], l = [12, 15, 14, 11][i] * big, k = [x + (u[0] * 7 + f[0] * l * long) * big, y + (u[1] * 7 + f[1] * l * long) * big]; s.line([[x + u[0] * 5 * big, y + u[1] * 5 * big], k, [k[0] + (f[0] * .3 + dir * .9) * l * curl, k[1] + (f[1] * .2 + .75) * l * (.6 + .2 * tight)]], [5 * big, 3.6 * big, 1], IN, {lift: LIFT}) }
    s.line([[x, y], [x - dir * 7 * big, y - 3 * big], [x - dir * 8 * big, y + 5 * big]], [5 * big, 3.4 * big, 1], IN, {lift: LIFT})
    for (let i = 0; i < 3; i++) { const c = (i - 1) * .4, f = [u[0] * Math.cos(c) - u[1] * Math.sin(c), u[0] * Math.sin(c) + u[1] * Math.cos(c)]; s.line([[x + u[0] * 2 * big, y + u[1] * 2 * big], [x + (u[0] * 6 + f[0] * 6) * big, y + (u[1] * 6 + f[1] * 6) * big]], 1, M.dark, {lift: -2}) }
  }, .4)
  return s
}
// The dark on him: it burns upwards like a black fire. s: a sheet of his, y: how high it hangs, foot and high: his size, k: how far it has come. What it has is black, only his lines stay, in dark red
export function grown(s, y, foot, high, k, seed = 0, cx = 0) {
  const W = s.w, D = s.data, X = Math.floor, K = k * 1.16 - .1, up = b => (foot - (y - s.oy + b)) / high, made = new Map()          // tongues of it: broad at the foot, a point above, each leaning its own way
  const row = b => { let r = made.get(b); if (r) return r; made.set(b, r = new Float64Array(W + 2)); const Y = y - s.oy + b, T = [[13, .15, 3], [8, .09, 40], [5, .045, 77]].map(([w, h, o]) => [w, h, o, 2.6 * Math.sin(Y * .11 + o + seed * 1.6), .3, new Map()]); for (let a = -1; a <= W; a++) { let best = 0; for (const [w, h, o, lean, , was] of T) { const x = a - s.ox + cx + lean + o, c = X(x / w); let q = was.get(c); if (!q) was.set(c, q = [.3 + .4 * grain(c + 90, o), h * (.35 + .9 * grain(c + 50, o + seed * 7))]); const p = x / w - c, m = q[0], t = p < m ? p / m : (1 - p) / (1 - m); best = Math.max(best, q[1] * t ** 1.9) } r[a + 1] = best * 1.5 - .06 } return r }
  for (let b = 0; b < s.h; b++) {
    const U = up(b), above = up(b - 1); if (K + .23 - U <= 0) continue; const all = K - .061 - above > 0, here = all ? null : row(b), over = all || k >= 1 ? null : row(b - 1)          // all: up here it has everything
    for (let a = 0, i = b * W * 4; a < W; a++, i += 4) { if (!D[i + 3]) continue; const m = D[i]; if (m === M.eye || !all && K + here[a + 1] - U <= 0) continue
      if (over && K + over[a + 1] - above <= 0) s.put(a, b, M.ember, 0, 0, 1.4); else if (over && Math.min(here[a], here[a + 2]) - U + K <= 0) s.put(a, b, M.eye, 0, 0, -.8); else if (m === M.rim) s.put(a, b, M.eye, 0, 0, -3); else s.put(a, b, M.dark, 0, 0, -7) } }          // so black that no light finds anything on it: else the seal and the candles would paint a box on him
  return s
}
// He's pulled through. all: everything of him in one sheet; it runs down through the middle of the seal like a cloth through a ring, and his ears and eyes are the last of it. k: 0 he still stands, 1 it's all gone. armed: he has the sword over his heads
export function poured(all, k, foot = 0, high = 168, mid = 0, armed = false) {
  const s = new Sheet(all.w, all.h, all.ox, all.oy), e = k ** 1.7, TOP = -high - 4, sink = y => (high + 10) * e * (.62 + .38 * (y - TOP) / -TOP), W = all.w, D = all.data; let l = armed ? 0 : W, r = W - 1; while (l < W && !D[l * 4 + 3]) l++; while (r > l && !D[r * 4 + 3]) r--
  const more = l < W ? 34 : 0, tip = (a, j) => { const x = (a - l) / (r - l || 1), t = j / more, u = x - j * 1.05 / (r - l || 1); return u >= .42 + .1 * t && u <= .98 - .46 * t - .09 * (j % 7) / 7 || j < 9 && x >= .02 * j && x <= .34 - .035 * j }          // what sticks out of the picture above, the blade and an ear of its head: pulled down they'd end there as if sawn off, so they run on to their points. more: so many rows of it, l, r: how wide it is where the picture ends
  let y = TOP - more; for (let Y = TOP - more; Y <= 3; Y++) {
    while (y < 6 && y + sink(y) < Y) y += .25; if (y + sink(y) > Y + 1.2) continue
    const t = clamp((Y - TOP * (1 - e)) / (-TOP * (1 - e) || 1), 0, 1), p = mix(1, .03 + .97 * (1 - t) ** 1.15 * (1 - .3 * k), Math.min(1, k * 2.2)), c = 13 * k * Math.sin(t * 5 + .4) * Math.sin(Math.PI * t)          // how narrow it is there, and how it's twisted
    for (let x = -all.ox; x < W - all.ox; x++) { const X = (x + .5 - c - mid) / p + mid, a = Math.floor(X) + all.ox, b = Math.round(y) + foot + all.oy; if (b < 0 && k > 0 && tip(a, -b)) s.put(x + s.ox, Y + foot + s.oy, M.dark, 0, 0, -7); if (a < 0 || a >= W || b < 0 || b >= all.h) continue; const i = (b * W + a) * 4; if (!D[i + 3]) continue; s.put(x + s.ox, Y + foot + s.oy, D[i], 0, 0, (D[i + 3] - 128) / 16) }
  }
  // it's under strain: every line in it runs to the one point, and its edge has the red of the seal
  const has = (a, b) => a >= 0 && b >= 0 && a < W && b < s.h && s.data[(b * W + a) * 4 + 3] > 0; for (let b = 0; b < s.h; b++) for (let a = 0; a < W; a++) { const i = (b * W + a) * 4; if (!s.data[i + 3] || s.data[i] === M.eye && s.data[i + 3] > 128) continue; const Y = b - s.oy - foot, low = clamp((Y + .64 * high) / (.64 * high), 0, 1); if (!has(a - 1, b) || !has(a + 1, b) || !has(a, b - 1)) s.put(a, b, M.eye, 0, 0, -2.4 + 2.6 * low); else if (Y > -.41 * high && s.data[i] !== M.eye && grain(Math.round((a - s.ox) / (1.4 - low)), 5) > .7) s.put(a, b, M.eye, 0, 0, -3.4 + 2 * low * low) }
  return s
}
// He comes out: the dark stands up out of the ring and tears open down the middle, like a coat. open: 0 to 1; high: how high it stands
export function column({open = 1, high = 118, seed = 1, rx = 30} = {}) {
  const s = new Sheet(130, 170, 65, 156); edged(s, [0, 6], () => {
    for (const d of [-1, 1]) { const L = [], R = [], o = open * 15; for (let i = 0; i <= 18; i++) { const t = i / 18, y = -high * t, out = rx * (.62 + .34 * Math.sin(t * 2.6 + .5) + .5 * t * t * open) + 4 * (soft(t * 9, seed + d) - .5) * 2, inn = o * Math.sin(Math.PI * Math.min(1, t * .8 + .22)) * (1 + .5 * t); L.push([d * out, y]); R.push([d * inn + 2.6 * (grain(i, seed + d) - .5) * open, y]) } s.poly([...L, ...R.reverse()], M.dark, {flat: true, lift: -2})
      for (let i = 0; i < 6; i++) { const t = .2 + .14 * i, x = d * rx * (.7 + .5 * t * t * open), y = -high * t; s.line([[x - d * 5, y + 6], [x + d * 3, y - 6], [x + d * (7 + 5 * grain(i, seed)), y - 16 - 8 * grain(i, 4)]], [9, 5, 1], M.dark, {lift: -2}) } for (let i = 0; i < 3; i++) { const x = d * (6 + 9 * i); s.line([[x, -high + 8], [x + d * 3, -high - 4], [x + d * (3 + 6 * grain(i, 6)), -high - 11 - 11 * grain(i, seed + 2)]], [11, 7, 1], M.dark, {lift: -2}) } }
  }, .5); return s
}
