// The cave, his room: the inside of something huge that died here. Its ribs stand like the arches of a church, the bats hang from
// its spine, and far at the other end cold light comes in. Four layers, from the far end to the stones right in front.
// This is the "background" of the bottom screen; whatever stands here instead one day gives the same layers (see scenes/README.md).
import {MAT as M, F, Sheet, grain, soft, cloud, smooth} from "./paint.js"

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), step = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const wob = (x, k, s = 0) => (cloud(x * k + s, s * 3.7 + 1.3) - .5) * 2, P = 1 / F
// Broken stone: every piece is a small plane that leans its own way, with a crack between two of them.
function stone(x, y, size, seed = 0) {
  const gx = Math.floor(x / size), gy = Math.floor(y / size); let a = 1e9, b = 1e9, id = 0, vx = 0, vy = 0
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const u = gx + i, v = gy + j, px = (u + .15 + .7 * grain(u + seed, v)) * size, py = (v + .15 + .7 * grain(v, u + seed + 31)) * size, d = Math.hypot(x - px, (y - py) * 1.15); if (d < a) { b = a; a = d; id = u * 57 + v * 131 + seed; vx = x - px; vy = y - py } else if (d < b) b = d }
  return {crack: b - a, nx: grain(id, 3) - .5, ny: grain(id, 8) - .5, tone: grain(id, 5), id, vx: vx / size, vy: vy / size}
}
// One point of rock: the crack, the lit edge under it, and in some pieces a second, smaller break or a few chips
const face = (s, px, py, x, y, mat, {size = 11, seed = 0, nx = 0, ny = 0, lift = 0, rough = .7} = {}) => {
  const wx = x + 3 * soft(x * .2, y * .2), c = stone(wx, y, size, seed), d = stone(wx, y, size * .42, seed + 7), split = grain(c.id, 11) > .45, cr = c.crack < .5, small = split && d.crack < .42
  const bevel = c.crack < 1.5 ? (c.vy < -.05 ? 1.1 : c.vx * (nx || .1) < 0 ? .4 : -.9) : 0, chip = !cr && grain(Math.floor(wx * 1.25), Math.floor(y * 1.25) + seed) > .985 ? -1.6 : 0
  s.put(px, py, mat, clamp(nx + c.nx * rough * 1.5 + (split ? d.nx * .5 : 0), -1, 1), clamp(ny + c.ny * rough * 1.2 - (cr ? .3 : 0) + (split ? d.ny * .4 : 0), -1, 1), lift + Math.round((c.tone - .5) * 3) * .5 + (cr ? -2.6 : small ? -1.5 : bevel) + chip)
}
// Bone: long veins, worn places, a crack here and there
const veins = seed => (x, y, t) => { const a = soft(x * .55 + seed, y * .09 + seed), b = soft(x * 1.3 + seed * 3, y * .13); return (a > .7 ? -1.5 : a > .62 ? .9 : 0) + (b > .82 ? -.9 : 0) + (t !== undefined && Math.floor(t * 2.3 + 2 * soft(x * .1, y * .1)) % 9 === 0 && grain(Math.round(t * 1.2), seed) > .5 ? -1.3 : 0) }

// One pair of ribs with its piece of the spine. w: half the width at the widest, r: how thick.
function arch(s, cx, top, w, foot, r, {lift = 0, seed = 1, mat = M.fossil, broken = 0} = {}) {
  const h = foot - top
  for (const d of [-1, 1]) {
    const cut = broken === d, p = smooth([[cx + d * w * .1, top + h * .035], [cx + d * w * .42, top - h * .015], [cx + d * w * .8, top + h * .13], [cx + d * w, top + h * .4], [cx + d * w * .97, top + h * .7], [cx + d * w * .84, foot]], 14, false), q = cut ? p.slice(0, Math.round(p.length * .5)) : p, n = q.length
    s.group(() => {
      s.line(q, q.map((_, i) => 2 * r * (cut ? 1 - .35 * i / n : (1.12 - .5 * Math.sin(Math.PI * Math.min(1, i / n * 1.05)) * .6 - .2 * i / n)) * (1 + .1 * wob(i, .25, seed + d))), mat, {lift, tone: r > 2 ? veins(seed + d * 3) : null})
      if (r > 5) { s.line(q.map(([x, y]) => [x - d * r * .34, y]).slice(4, -6), .8, mat, {lift: lift + 1.6, tone: (x, y) => (grain(Math.floor(y / 5), seed + d) > .4 ? 0 : -1.6)}); for (const k of [.24, .47, .5, .73]) { const i = Math.floor(k * n), [x, y] = q[i], [X, Y] = q[i + 1], l = Math.hypot(X - x, Y - y) || 1, a = -(Y - y) / l * r * .95, b = (X - x) / l * r * .95; for (const o of [-1.1, 0, 1.1]) s.line([[x - a + (X - x) / l * o, y - b + (Y - y) / l * o], [x + (X - x) / l * (o + .9), y + (Y - y) / l * (o + .9)], [x + a + (X - x) / l * o, y + b + (Y - y) / l * o]], .8, M.gold, {lift: -1.8 + (o === 0 ? .8 : 0)}) } }      // old wire, somebody once bound it
      if (cut) { const e = q[n - 1]; s.poly([[e[0] - r, e[1] - 2], [e[0] + r, e[1] - 2], [e[0] + r * .3, e[1] + r * 1.6], [e[0] - .2 * r, e[1] + .4 * r], [e[0] - r * .7, e[1] + r]], mat, {puff: r, lift}) }
    }, r > 2 ? M.dark : 0, -2)
  }
  s.group(() => {                                        // the vertebra: a body, two wings, and the thorn that points down
    const k = r * 1.5; for (const d of [-1, 1]) { s.poly(smooth([[cx + d * k * .5, top - k * .4], [cx + d * k * 1.6, top - k * .5], [cx + d * k * 2.7, top + k * .1], [cx + d * k * 2.2, top + k * .6], [cx + d * k * .6, top + k * .9]], 4), mat, {puff: k * .5, lift, tone: veins(seed + 2)}); s.line([[cx + d * k * .8, top - k * .2], [cx + d * k * 2.3, top]], .8, mat, {lift: lift + 1.8}) }
    s.poly(smooth([[cx - k, top - k * .8], [cx, top - k * 1.1], [cx + k, top - k * .8], [cx + k * 1.05, top + k * .4], [cx + k * .5, top + k * 1.1], [cx, top + k * 1.25], [cx - k * .5, top + k * 1.1], [cx - k * 1.05, top + k * .4]], 5), mat, {puff: k * .7, lift, tone: veins(seed + 4)})
    if (r > 3) { s.poly(smooth([[cx - k * .36, top - k * .2], [cx, top - k * .5], [cx + k * .36, top - k * .2], [cx, top + k * .16]], 4), M.dark, {flat: true, lift: -1}); s.line(smooth([[cx - k * .4, top - k * .24], [cx, top - k * .56], [cx + k * .4, top - k * .24]], 4, false), .8, mat, {lift: lift + 1.6}) }
    s.poly([[cx - k * .45, top + k * .9], [cx + k * .45, top + k * .9], [cx + k * .16, top + k * 2.6], [cx - k * .1, top + k * 2.8]], mat, {puff: k * .4, lift: lift - .3})
  }, r > 2 ? M.dark : 0, -2)
}

export function cave(W, H, {cx, floorY, groundY}) {
  const pad = 12, w = W + 2 * pad, S = () => new Sheet(w, H, pad, 0), far = S(), mid = S(), rock = S(), near = S(), end = [cx - 3, 92], PW = far.w, PH = far.h, X0 = -pad
  const each = f => { for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) f(i, j, X0 + (i + .5) * P, (j + .5) * P) }
  // --- far: mist, lit from the end of the tunnel in broad steps, and the smallest ribs in it
  each((i, j, x, y) => { const u = (x - end[0]) / 128, v = (y - end[1]) / (y < end[1] ? 84 : 92), d = Math.hypot(u, v) + .13 * wob(x + y * .4, .05, 2) + .07 * wob(x * .5 - y, .13, 5); far.put(i, j, M.mist, 0, 0, clamp(4.8 - d * 7, -2.6, 4.2)) })
  arch(far, end[0], 58, 30, 146, 1.5, {mat: M.mist, lift: 1.1, seed: 9}); arch(far, end[0] + 1, 45, 44, 151, 2.3, {mat: M.mist, lift: -.3, seed: 7})
  for (const [x, h, r] of [[-26, 16, 4], [-18, 10, 3], [24, 13, 4], [33, 20, 5], [-37, 9, 4]]) far.poly([[end[0] + x - r, 151], [end[0] + x - r * .7, 150 - h * .4], [end[0] + x - .3, 150 - h], [end[0] + x + r * .6, 150 - h * .5], [end[0] + x + r, 151]], M.mist, {flat: true, lift: -.6})
  each((i, j, x, y) => { if (y > 148 + 2 * wob(x, .1, 3)) far.put(i, j, M.mist, 0, 0, Math.round(2 * (-1.4 + 1.6 * Math.exp(-Math.pow((x - end[0]) / 38, 2)) * (y < 156 ? 1 : .4))) / 2) })
  // --- mid: the next arches, and columns grown together from roof and floor beside them
  for (const [x, r, tw, seed] of [[cx - 110, 13, 3, 1], [cx + 112, 14, -4, 2]]) each((i, j, X, y) => { const v = y / (floorY + 8), rr = r * (.5 + .95 * Math.pow(Math.abs(v - .56) * 1.75, 2.2)) + 1.6 * wob(y, .12, seed) + .8 * wob(y, .5, seed + 5), m = x + tw * Math.sin(y * .021 + seed), n = (X - m) / rr; if (Math.abs(n) <= 1) face(mid, i, j, X, y, M.rock, {size: 10, seed: seed + 11, nx: n * .85, ny: .2 * Math.sin(y * .5 + seed), lift: -.5 - .6 * Math.abs(n)}) })
  arch(mid, cx - 1, 30, 64, 162, 3.4, {lift: -.3, seed: 3, broken: 1})
  // --- rock: roof, walls and floor, and the ribs right behind the chair
  const roof = x => { const d = Math.abs(x - cx) / (W / 2); return 4 + 13 * step(.3, .9, d) + 4 * wob(x, .09, 6) + 2 * wob(x, .4, 7) + 20 * step(.76, 1.1, d) }
  const wall = (y, d) => 8 + 4 * wob(y, .05, 9 + d) + 10 * Math.pow(Math.abs(y - 92) / 92, 2.2) + 2 * wob(y, .3, 12 + d) + (d < 0 ? 9 * step(128, 132, y) : 8 * step(116, 120, y) + 7 * step(150, 153, y))      // with ledges for the candles
  const drips = [[-104, 5, 34], [-92, 2.6, 17], [-63, 2.6, 13], [-31, 2, 9], [33, 2.2, 12], [58, 2, 10], [93, 3, 20], [107, 6, 40], [-114, 4, 26], [-83, 1.6, 9], [-74, 2, 11], [71, 1.8, 13], [84, 2.4, 11], [-44, 1.4, 7]]
  each((i, j, x, y) => {
    const e = roof(x); if (y <= e) { const k = clamp((e - y) / 7, 0, 1); face(rock, i, j, x, y, M.rock, {size: 13, seed: 21, ny: (1 - k) * .75, lift: k > .25 ? -.2 : -.6, rough: .5}) }
    for (const d of [-1, 1]) { const a = d < 0 ? x : W - x, q = wall(y, d); if (a < q) { const k = clamp((q - a) / 8, 0, 1), up = wall(y - 1.4, d) < a; face(rock, i, j, x, y, M.rock, {size: 12, seed: 31 + d, nx: -d * (1 - k) * .8, ny: up ? -.9 : 0, lift: -.2 - .4 * k + (up ? 1 : 0)}) } }
  })
  for (const [dx, r, len] of drips) { const x = cx + dx, y0 = Math.max(0, roof(x) - 4), seed = x + 200, p = [], q = []; for (let k = 0; k <= 12; k++) { const v = k / 12, rr = r * Math.pow(1 - v, .8) * (1 + .12 * Math.sin(k * 1.9 + seed)) + .3; p.push([x - rr, y0 + v * len]); q.unshift([x + rr * .9, y0 + v * len]) } rock.group(() => { rock.poly([...p, ...q], M.rock, {puff: r * .9, lift: -.3, tone: (a, b) => (Math.abs((b * .55 + soft(a, b * .2)) % 3) < .5 ? -1.4 : soft(a * .9 + seed, b * .1) > .7 ? .9 : 0)}); rock.line([[x - r * .35, y0 + 3], [x - r * .16, y0 + len * .72]], .6, M.rock, {lift: 1.4}) }, M.dark, -1.5) }
  const back = x => floorY + 1.5 * wob(x, .09, 14) + 1.2 * wob(x, .35, 15)
  each((i, j, x, y) => { if (y < back(x)) return; const v = (y - floorY) / (H - floorY), c = stone(x * (1 - .3 * v), y * 2.6, 13, 41), cr = c.crack < .8, lit = !cr && c.crack < 2.2 && c.vy < 0; rock.put(i, j, M.rock, c.nx * .8, -.62 + c.ny * .5, (cr ? -2.4 : lit ? .8 : 0) - .2 + Math.round((c.tone - .5) * 3) * .5 + (!cr && grain(Math.floor(x * 1.2), Math.floor(y * 2.5)) > .985 ? -1.4 : 0)) })
  arch(rock, cx, 13, 88, 168, 5.6, {lift: .2, seed: 5})
  // the round slab the chair stands on: two steps, the seal cut into the upper one
  const rx = 95, ry = 23, ey = groundY - 3, inSlab = (x, y, g = 0) => Math.hypot((x - cx) / (rx + g), (y - ey) / (ry + g * .24))
  each((i, j, x, y) => {
    if (y < floorY - 6) return; const r = inSlab(x, y)
    if (r <= 1) { const c = stone(x, y * 3.1, 27, 51), d = stone(x, y * 3.1, 9, 57); rock.put(i, j, M.rock, c.nx * .3, -.66, .5 + (c.crack < .5 ? -1.8 : c.crack < 1.5 && c.vy < 0 ? .7 : 0) + (d.crack < .3 && grain(d.id, 4) > .6 ? -1.1 : 0) + Math.round((c.tone - .5) * 2) * .5 + (r > .975 ? 1.2 : 0)) }
    else if (y > ey && inSlab(x, y - 5.5) <= 1) { const k = (x - cx) / rx, a = Math.asin(clamp(k, -1, 1)) * 40, t = y - (ey + ry * Math.sqrt(Math.max(0, 1 - k * k))), m = ((a % 9) + 9) % 9; rock.put(i, j, M.rock, k * .8, .12, -.7 + (m < .5 ? -1.8 : m < 1 ? .9 : t < .8 ? 1.6 : t > 4.6 ? -1.2 : Math.abs(m - 4.7) + Math.abs(t - 2.8) * 1.4 < 1.7 && Math.abs(m - 4.7) + Math.abs(t - 2.8) * 1.4 > 1 ? -1.4 : 0)) }      // a small rhomb in every stone of the step
    else if (inSlab(x, y - 5.5, 13) <= 1) { const c = stone(x, y * 3, 19, 77); rock.put(i, j, M.rock, c.nx * .4, -.6, (c.crack < .6 ? -1.8 : c.crack < 1.7 && c.vy < 0 ? .7 : 0) - .1 + Math.round((c.tone - .5) * 2) * .5) }
    else if (y > ey && inSlab(x, y - 10.5, 13) <= 1) { const m = ((x % 11) + 11) % 11; rock.put(i, j, M.rock, (x - cx) / rx * .7, .1, -1 + (m < .5 ? -1.4 : m < 1 ? .6 : 0)) }
  })
  // --- near: black stones along the lower edge and the end of a rib, out of the light
  each((i, j, x, y) => { const d = Math.abs(x - cx) / (W / 2), e = H - 1 - 22 * step(.78, 1.1, d) - 4 * wob(x, .1, 17) * step(.6, .9, d) - 2 * wob(x, .37, 18) * step(.55, .8, d); if (y >= e) face(near, i, j, x, y, M.rock, {size: 10, seed: 61, ny: -.5 * clamp(1 - (y - e) / 6, 0, 1), lift: -1.3 - .4 * clamp((y - e) / 8, 0, 1)}) })
  near.group(() => near.line(smooth([[-9, -8], [-1, 30], [2, 70], [-4, 118], [-12, 150]], 12, false), 14, M.fossil, {lift: -2.6, tone: veins(8)}), M.dark, -3)
  near.group(() => near.line(smooth([[W + 12, -8], [W + 5, 26], [W + 3, 60], [W + 8, 96], [W + 14, 120]], 12, false), 12, M.fossil, {lift: -2.6, tone: veins(9)}), M.dark, -3)
  return {w: PW, h: PH, pad, far, mid, rock, near, slab: {x: cx, y: ey, rx, ry}, roof, wall}
}
// The seal, cut into the slab. How far along the way each groove is stands where its side would.
export function carve(sheet, slab, seal) {
  const put = (x, y, t, w) => { const a = Math.floor(x * F) + sheet.ox, b = Math.floor(y * F); for (let q = 0; q < w; q++) { if (a + q < 0 || b < 0 || a + q >= sheet.w || b >= sheet.h) continue; const i = (b * sheet.w + a + q) * 4; sheet.data[i] = M.groove; sheet.data[i + 1] = Math.round(t * 255); sheet.data[i + 2] = 128; sheet.data[i + 3] = 128 } }
  const lip = (x, y, w) => { const a = Math.floor(x * F) + sheet.ox, b = Math.floor(y * F) + 1; for (let q = 0; q < w; q++) { if (b >= sheet.h || a + q < 0 || a + q >= sheet.w) continue; const i = (b * sheet.w + a + q) * 4; if (sheet.data[i] === M.rock) sheet.data[i + 3] = Math.min(255, sheet.data[i + 3] + 22) } }
  const at = (x, y) => [slab.x + x * slab.rx * .93, slab.y + y * slab.ry * .93], line = (p, t0, t1, w = 2) => { let len = 0; const l = [0]; for (let i = 1; i < p.length; i++) l.push(len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))
    for (const pass of [lip, put]) for (let i = 1; i < p.length; i++) { const [ax, ay] = at(...p[i - 1]), [bx, by] = at(...p[i]), n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 1.5 * F)); for (let k = 0; k <= n; k++) { const t = k / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; pass === lip ? lip(x, y, w) : put(x, y, t0 + (t1 - t0) * (l[i - 1] + (l[i] - l[i - 1]) * t) / (len || 1), w) } } }
  for (const [r, w] of [[1, 3], [.955, 1], [.755, 2]]) for (const d of [-1, 1]) { const p = []; for (let i = 0; i <= 90; i++) { const a = Math.PI * i / 90; p.push([d * r * Math.sin(a), r * Math.cos(a)]) } line(p, 0, 1, w) }      // the rings run from the front to the back on two sides at once
  // between the rings: signs nobody can read any more
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, t = i / 13, on = t < 1 ? t : 2 - t, q = (u, v) => { const r = .8 + .115 * v, b = a + (u - .5) * .15; return [r * Math.sin(b), r * Math.cos(b)] }, k = j => grain(i, j); line([q(k(1), 0), q(k(2), 1)], on, on, 1); line([q(.1 + .3 * k(3), k(4)), q(.6 + .4 * k(5), k(6))], on, on, 1); if (k(7) > .5) line([q(.8, 0), q(.9, 1)], on, on, 1) }
  let sum = 0; const len = seal.map(q => q.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - q[i][0], b[1] - q[i][1]), 0)), all = len.reduce((a, b) => a + b, 0)
  seal.forEach((q, i) => { line(q, .04 + .94 * sum / all, .04 + .94 * (sum + len[i]) / all, 2); sum += len[i] })
}
