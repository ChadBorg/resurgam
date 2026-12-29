// The cave itself: four layers of rock, from the wall far behind to the stones right in front.
// This is the "background" of the bottom screen. Whatever stands here instead only has to give the same four layers (see scenes/README).
import {MAT as M, Sheet, grain, soft, cloud, smooth} from "./paint.js"

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), step = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
// Broken stone: every piece is a small plane that leans its own way, with a crack between two of them.
function stone(x, y, size, seed = 0) {
  const gx = Math.floor(x / size), gy = Math.floor(y / size); let a = 1e9, b = 1e9, id = 0
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const u = gx + i, v = gy + j, px = (u + .15 + .7 * grain(u + seed, v)) * size, py = (v + .15 + .7 * grain(v, u + seed + 31)) * size, d = Math.hypot(x - px, (y - py) * 1.15); if (d < a) { b = a; a = d; id = u * 57 + v * 131 + seed } else if (d < b) b = d }
  return {crack: b - a, nx: grain(id, 3) - .5, ny: grain(id, 8) - .5, tone: grain(id, 5)}
}
const face = (s, x, y, mat, {size = 11, seed = 0, nx = 0, ny = 0, lift = 0, rough = .7}) => {
  const c = stone(x + 3 * soft(x * .2, y * .2), y, size, seed), f = stone(x, y, size * .42, seed + 9), cr = c.crack < 1.1
  s.put(x, y, mat, nx + c.nx * rough * 1.5 + f.nx * .45, ny + c.ny * rough * 1.2 + f.ny * .45 - (cr ? .3 : 0), lift + (c.tone - .5) * 1 + (cr ? -1.5 : c.crack < 2.2 ? .35 : 0))
}

export function cave(W, H, {cx, floorY, groundY}) {
  const pad = 12, w = W + 2 * pad, S = () => new Sheet(w, H, pad, 0), far = S(), mid = S(), rock = S(), near = S(), wob = (x, k, s = 0) => (cloud(x * k + s, s * 3.7 + 1.3) - .5) * 2
  // --- far: the back wall, with a way that leads deeper into the dark
  const tunnel = (x, y) => { const u = (x - cx - 8) / (36 + 5 * wob(y, .06, 4)), v = (y - 116) / 78; return Math.hypot(u, v < 0 ? v : v * .4) + .1 * wob(x + y, .09, 2) }
  for (let y = 0; y < H; y++) for (let x = -pad; x < W + pad; x++) {
    const t = tunnel(x, y); if (t > 1) { const e = clamp((t - 1) * 3, 0, 1); face(far, x, y, M.moss, {size: 15, seed: 3, nx: (x < cx ? 1 : -1) * .5 * (1 - e), ny: 0, lift: .8 - .4 * (1 - e)}) }
    else { const d = clamp((1 - t) * 2.2, 0, 1); far.put(x, y, M.dark, 0, 0, -1.5 - d * 3) }
  }
  // pillars standing far down in that way
  for (const [x, r, o] of [[cx - 15, 3.4, 0], [cx + 22, 4, 1], [cx + 4, 2, 2]]) for (let y = 40; y < floorY + 6; y++) { const v = (y - 40) / (floorY - 34), rr = r * (.55 + 1.5 * Math.pow(Math.abs(v - .5) * 2, 3)) + .6 * wob(y, .3, o); for (let i = -Math.ceil(rr); i <= rr; i++) if (tunnel(x + i, y) < .97) far.put(Math.round(x + i), y, M.dark, i / rr, 0, 1 - o * .5) }
  // --- mid: columns grown together from roof and floor
  for (const [x, r, top, tw, seed] of [[cx - 98, 13, 0, 3, 1], [cx + 101, 12, 0, -4, 2], [cx - 62, 6, 0, 2, 3], [cx + 70, 7, 0, 5, 4]]) for (let y = top; y < H; y++) {
    const v = y / (floorY + 8), rr = r * (.42 + .95 * Math.pow(Math.abs(v - .56) * 1.75, 2.2)) + 1.6 * wob(y, .12, seed) + .8 * wob(y, .5, seed + 5), m = x + tw * Math.sin(y * .021 + seed)
    for (let i = -Math.ceil(rr); i <= rr; i++) { const n = i / rr; face(mid, Math.round(m + i), y, M.rock, {size: 9, seed: seed + 11, nx: n * .85, ny: .25 * Math.sin(y * .5 + seed), lift: -.6 - .6 * Math.abs(n)}) }
  }
  // --- rock: roof, walls and floor
  const roof = x => { const d = Math.abs(x - cx) / (W / 2), slab = step(.3, .46, d); return 4 + 24 * slab + 3 * wob(x, .11, 6) + 2 * wob(x, .4, 7) + 7 * step(.9, 1.05, d) }
  for (let x = -pad; x < W + pad; x++) { const e = Math.round(roof(x)); for (let y = 0; y <= e; y++) { const k = clamp((e - y) / 7, 0, 1); face(rock, x, y, M.rock, {size: 13, seed: 21, ny: (1 - k) * .75, nx: 0, lift: (k > .25 ? .2 : -.4), rough: .5}) } }
  const drip = (x, r, len, seed) => { const y0 = Math.max(0, Math.round(roof(x)) - 4); for (let y = y0; y < y0 + len; y++) { const v = (y - y0) / len, rr = r * Math.pow(1 - v, .8) + .5 * wob(y, .5, seed); if (rr < .4) { rock.put(x, y, M.rock, 0, 0, -.6); continue } for (let i = -Math.round(rr); i <= Math.round(rr); i++) rock.put(x + i, y, M.rock, i / (rr + .4) * .9, .15 * Math.sin(y * .9), -.3 - v + (y % 5 === 0 ? -.5 : 0)) } }
  for (const [x, r, l] of [[cx - 34, 4, 26], [cx - 25, 2, 13], [cx + 27, 5, 31], [cx + 37, 2.4, 16], [cx + 7, 2.4, 12], [cx - 10, 1.8, 9], [cx + 17, 1.6, 9]]) drip(Math.round(x), r, l, x)
  for (const d of [-1, 1]) for (let y = 0; y < H; y++) { const e = 5 + 4 * wob(y, .05, 9 + d) + 9 * Math.pow(Math.abs(y - 96) / 96, 2.4) + 2 * wob(y, .3, 12 + d); for (let i = -pad; i < e; i++) { const x = d < 0 ? i : W - 1 - i, k = clamp((e - i) / 8, 0, 1); face(rock, x, y, M.rock, {size: 12, seed: 31 + d, nx: -d * (1 - k) * .8, lift: -.3 - .4 * k}) } }
  // the floor: a round slab of stone, one step high, on uneven ground
  const back = x => floorY + 1.5 * wob(x, .09, 14) + 1.2 * wob(x, .35, 15)
  for (let x = -pad; x < W + pad; x++) for (let y = Math.round(back(x)); y < H; y++) { const v = (y - floorY) / (H - floorY), c = stone(x * (1 - .3 * v), y * 2.6, 12, 41); rock.put(x, y, M.rock, c.nx * .8, -.62 + c.ny * .5, (c.crack < 1.4 ? -1.3 : 0) - .3 + (c.tone - .5) * .8) }
  const rx = 97, ry = 25, ey = groundY - 2, inSlab = (x, y, g = 0) => Math.hypot((x - cx) / (rx + g), (y - ey) / (ry + g * .26))
  for (let y = floorY - 4; y < H; y++) for (let x = -pad; x < W + pad; x++) {
    if (inSlab(x + .5, y + .5) <= 1) { const c = stone(x, y * 3.1, 26, 51); rock.put(x, y, M.rock, c.nx * .3, -.66, .5 + (c.crack < .9 ? -1 : 0) + (c.tone - .5) * .5) }
    else if (y > ey && inSlab(x + .5, y - 5.5) <= 1) { const k = (x - cx) / rx; rock.put(x, y, M.rock, k * .8, .12, -.7 + (Math.round((Math.asin(clamp(k, -1, 1)) * 40)) % 9 === 0 ? -1 : 0)) }
  }
  // near: black stones at the lower edge and one long tooth of rock from above, out of the light
  for (let x = -pad; x < W + pad; x++) { const d = Math.abs(x - cx) / (W / 2), e = H - 2 - 26 * step(.7, 1.08, d) - 5 * wob(x, .1, 17) * step(.5, .8, d) - 2 * wob(x, .37, 18) * step(.4, .7, d); for (let y = Math.max(0, Math.round(e)); y < H; y++) face(near, x, y, M.rock, {size: 10, seed: 61, ny: -.5 * clamp(1 - (y - e) / 6, 0, 1), lift: -1.1 - .4 * clamp((y - e) / 8, 0, 1)}) }
  return {w, h: H, pad, far, mid, rock, near, slab: {x: cx, y: ey, rx, ry}, roof}
}
// The seal, cut into the slab. How far along the way each groove is stands where its side would.
export function carve(sheet, slab, seal) {
  const put = (x, y, t) => { const a = Math.floor(x) + sheet.ox, b = Math.floor(y); if (a < 0 || b < 0 || a >= sheet.w || b >= sheet.h) return; const i = (b * sheet.w + a) * 4; sheet.data[i] = M.groove; sheet.data[i + 1] = Math.round(t * 255); sheet.data[i + 2] = 128; sheet.data[i + 3] = 128 }
  const lip = (x, y) => { const a = Math.floor(x) + sheet.ox, b = Math.floor(y) + 1; if (b >= sheet.h || a < 0 || a >= sheet.w) return; const i = (b * sheet.w + a) * 4; if (sheet.data[i] === M.rock) sheet.data[i + 3] = Math.min(255, sheet.data[i + 3] + 14) }
  const at = (x, y) => [slab.x + x * slab.rx * .93, slab.y + y * slab.ry * .93], line = (p, t0, t1) => { let len = 0; const l = [0]; for (let i = 1; i < p.length; i++) l.push(len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))
    for (let i = 1; i < p.length; i++) { const [ax, ay] = at(...p[i - 1]), [bx, by] = at(...p[i]), n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 1.5)); for (let k = 0; k <= n; k++) { const t = k / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; lip(x, y); put(x, y, t0 + (t1 - t0) * (l[i - 1] + (l[i] - l[i - 1]) * t) / (len || 1)) } } }
  // both rings run from the front to the back on two sides at once; the lines inside follow
  for (const r of [1, .755]) for (const d of [-1, 1]) { const p = []; for (let i = 0; i <= 60; i++) { const a = Math.PI * i / 60; p.push([d * r * Math.sin(a), r * Math.cos(a)]) } line(p, 0, 1) }
  let sum = 0; const len = seal.map(q => q.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - q[i][0], b[1] - q[i][1]), 0)), all = len.reduce((a, b) => a + b, 0)
  seal.forEach((q, i) => { line(q, .04 + .94 * sum / all, .04 + .94 * (sum + len[i]) / all); sum += len[i] })
}
