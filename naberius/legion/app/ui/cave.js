// The cave: the inside of something huge that died here. Its ribs stand like the arches of a church, the bats hang from
// its spine, and far at the other end pale light comes in. Four layers, from the far end to the stones right in front.
// This is the "background" of the bottom screen; whatever stands here instead one day gives the same layers (see scenes/README.md).
import {MAT as M, Sheet, grain, soft, cloud, smooth} from "./paint.js"

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), step = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const wob = (x, k, s = 0) => (cloud(x * k + s, s * 3.7 + 1.3) - .5) * 2
// Broken stone: every piece is a small plane that leans its own way, with a crack between two of them.
function stone(x, y, size, seed = 0) {
  const gx = Math.floor(x / size), gy = Math.floor(y / size); let a = 1e9, b = 1e9, id = 0
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const u = gx + i, v = gy + j, px = (u + .15 + .7 * grain(u + seed, v)) * size, py = (v + .15 + .7 * grain(v, u + seed + 31)) * size, d = Math.hypot(x - px, (y - py) * 1.15); if (d < a) { b = a; a = d; id = u * 57 + v * 131 + seed } else if (d < b) b = d }
  return {crack: b - a, nx: grain(id, 3) - .5, ny: grain(id, 8) - .5, tone: grain(id, 5)}
}
const face = (s, x, y, mat, {size = 11, seed = 0, nx = 0, ny = 0, lift = 0, rough = .7} = {}) => {
  const c = stone(x + 3 * soft(x * .2, y * .2), y, size, seed), cr = c.crack < 1
  s.put(x + s.ox, y, mat, nx + c.nx * rough * 1.5, ny + c.ny * rough * 1.2 - (cr ? .3 : 0), lift + (c.tone - .5) * .9 + (cr ? -1.4 : c.crack < 2 ? .3 : 0))
}

// One pair of ribs with its piece of the spine. w: half the width at the widest, r: how thick.
function arch(s, cx, top, w, foot, r, {lift = 0, seed = 1, mat = M.fossil, broken = 0} = {}) {
  const h = foot - top
  for (const d of [-1, 1]) {
    const cut = broken === d, p = smooth([[cx + d * w * .1, top + h * .035], [cx + d * w * .42, top - h * .015], [cx + d * w * .8, top + h * .13], [cx + d * w, top + h * .4], [cx + d * w * .97, top + h * .7], [cx + d * w * .84, foot]], 7, false), q = cut ? p.slice(0, Math.round(p.length * .62)) : p, n = q.length
    s.group(() => {
      s.line(q, q.map((_, i) => 2 * r * (cut ? 1 - .35 * i / n : (1.12 - .5 * Math.sin(Math.PI * Math.min(1, i / n * 1.05)) * .6 - .2 * i / n)) * (1 + .1 * wob(i, .5, seed + d))), mat, {lift, tone: (x, y, t) => (soft(x * .22 + seed, y * .07 + d) > .64 ? -.8 : 0) + (grain(x + seed, y) > .94 ? -.8 : 0) + (Math.floor(t * 1.7 + 2 * soft(x * .1, y * .1)) % 7 === 0 && grain(Math.round(t), seed) > .5 ? -.7 : 0) })
      if (cut) { const e = q[n - 1]; s.poly([[e[0] - r, e[1] - 2], [e[0] + r, e[1] - 2], [e[0] + r * .3, e[1] + r * 1.6], [e[0] - .2 * r, e[1] + .4 * r], [e[0] - r * .7, e[1] + r]], mat, {puff: r, lift}) }
    }, r > 2 ? M.dark : 0, -2)
  }
  s.group(() => {                                        // the vertebra: a body, two wings, and the thorn that points down
    const k = r * 1.5; for (const d of [-1, 1]) s.poly([[cx + d * k * .5, top - k * .3], [cx + d * k * 2.6, top + k * .1], [cx + d * k * 2.3, top + k * .75], [cx + d * k * .6, top + k * .9]], mat, {puff: k * .6, lift})
    s.poly(smooth([[cx - k, top - k * .8], [cx, top - k * 1.1], [cx + k, top - k * .8], [cx + k * 1.05, top + k * .4], [cx + k * .5, top + k * 1.1], [cx, top + k * 1.25], [cx - k * .5, top + k * 1.1], [cx - k * 1.05, top + k * .4]], 3), mat, {puff: k * .8, lift})
    s.poly([[cx - k * .45, top + k * .9], [cx + k * .45, top + k * .9], [cx + k * .16, top + k * 2.6], [cx - k * .1, top + k * 2.8]], mat, {puff: k * .4, lift: lift - .3})
  }, r > 2 ? M.dark : 0, -2)
}

export function cave(W, H, {cx, floorY, groundY, room}) {
  const pad = 12, w = W + 2 * pad, S = () => new Sheet(w, H, pad, 0), far = S(), mid = S(), rock = S(), near = S(), end = [cx - 3, 92]
  // --- far: mist, lit from the end of the tunnel in broad steps, and the smallest ribs in it
  for (let y = 0; y < H; y++) for (let x = -pad; x < W + pad; x++) { const u = (x - end[0]) / 128, v = (y - end[1]) / (y < end[1] ? 84 : 92), d = Math.hypot(u, v) + .13 * wob(x + y * .4, .05, 2) + .07 * wob(x * .5 - y, .13, 5); far.put(x + pad, y, M.mist, 0, 0, clamp(4.8 - d * 7, -2.6, 4.2)) }
  arch(far, end[0], 58, 30, 146, 1.5, {mat: M.mist, lift: 1.1, seed: 9}); arch(far, end[0] + 1, 45, 44, 151, 2.3, {mat: M.mist, lift: -.3, seed: 7})
  for (const [x, h, r] of [[-26, 16, 4], [-18, 10, 3], [24, 13, 4], [33, 20, 5], [-37, 9, 4]]) for (let y = 0; y < h; y++) for (let i = -r; i <= r; i++) if (Math.abs(i) < r * Math.pow((y + 1.5) / h, .7)) far.put(Math.round(end[0] + x + i + pad), Math.round(150 - h + y), M.mist, 0, 0, -.6)
  for (let y = 146; y < H; y++) for (let x = -pad; x < W + pad; x++) if (y > 148 + 2 * wob(x, .1, 3)) far.put(x + pad, y, M.mist, 0, 0, -1.4 + 1.6 * Math.exp(-Math.pow((x - end[0]) / 38, 2)) * (y < 156 ? 1 : .4))
  // --- mid: the next arches, and columns grown together from roof and floor beside them
  for (const [x, r, tw, seed] of [[cx - 110, 13, 3, 1], [cx + 112, 14, -4, 2]]) for (let y = 0; y < H; y++) { const v = y / (floorY + 8), rr = r * (.5 + .95 * Math.pow(Math.abs(v - .56) * 1.75, 2.2)) + 1.6 * wob(y, .12, seed) + .8 * wob(y, .5, seed + 5), m = x + tw * Math.sin(y * .021 + seed); for (let i = -Math.ceil(rr); i <= rr; i++) { const n = i / rr; face(mid, Math.round(m + i), y, M.rock, {size: 10, seed: seed + 11, nx: n * .85, ny: .2 * Math.sin(y * .5 + seed), lift: -.5 - .6 * Math.abs(n)}) } }
  arch(mid, cx - 1, 30, 64, 162, 3.4, {lift: -1, seed: 3})
  // --- rock: roof, walls and floor, and the ribs right behind the chair
  const roof = x => { const d = Math.abs(x - cx) / (W / 2); return 4 + 13 * step(.3, .9, d) + 4 * wob(x, .09, 6) + 2 * wob(x, .4, 7) + 20 * step(.76, 1.1, d) }
  for (let x = -pad; x < W + pad; x++) { const e = Math.round(roof(x)); for (let y = 0; y <= e; y++) { const k = clamp((e - y) / 7, 0, 1); face(rock, x, y, M.rock, {size: 13, seed: 21, ny: (1 - k) * .75, lift: k > .25 ? -.2 : -.6, rough: .5}) } }
  const drip = (x, r, len, seed) => { const y0 = Math.max(0, Math.round(roof(x)) - 4); for (let y = y0; y < y0 + len; y++) { const v = (y - y0) / len, rr = r * Math.pow(1 - v, .8) + .5 * wob(y, .5, seed); if (rr < .4) { rock.put(x + pad, y, M.rock, 0, 0, -.6); continue } for (let i = -Math.round(rr); i <= Math.round(rr); i++) rock.put(x + i + pad, y, M.rock, i / (rr + .4) * .9, .15 * Math.sin(y * .9), -.3 - v + (y % 5 === 0 ? -.5 : 0)) } }
  for (const [x, r, l] of [[-104, 5, 34], [-92, 2.6, 17], [-63, 2.6, 13], [-31, 2, 9], [33, 2.2, 12], [58, 2, 10], [93, 3, 20], [107, 6, 40], [-114, 4, 26]]) drip(Math.round(cx + x), r, l, x + 200)
  const wall = (y, d) => 8 + 4 * wob(y, .05, 9 + d) + 10 * Math.pow(Math.abs(y - 92) / 92, 2.2) + 2 * wob(y, .3, 12 + d) + (d < 0 ? 9 * step(128, 132, y) : 8 * step(116, 120, y) + 7 * step(150, 153, y))      // with ledges for the candles
  for (const d of [-1, 1]) for (let y = 0; y < H; y++) { const e = wall(y, d); for (let i = -pad; i < e; i++) { const x = d < 0 ? i : W - 1 - i, k = clamp((e - i) / 8, 0, 1), led = wall(y - 1, d) < e - 3 || wall(y - 2, d) < e - 3; face(rock, x, y, M.rock, {size: 12, seed: 31 + d, nx: -d * (1 - k) * .8, ny: led && i > wall(y - 3, d) ? -.9 : 0, lift: -.2 - .4 * k + (led && i > wall(y - 3, d) ? 1 : 0)}) } }
  const back = x => floorY + 1.5 * wob(x, .09, 14) + 1.2 * wob(x, .35, 15)
  for (let x = -pad; x < W + pad; x++) for (let y = Math.round(back(x)); y < H; y++) { const v = (y - floorY) / (H - floorY), c = stone(x * (1 - .3 * v), y * 2.6, 13, 41); rock.put(x + pad, y, M.rock, c.nx * .8, -.62 + c.ny * .5, (c.crack < 1.4 ? -1.3 : 0) - .2 + (c.tone - .5) * .8) }
  if (room) room(rock); arch(rock, cx, 13, 88, 168, 5.6, {lift: 0, seed: 5})
  // what the flock holds on to: bars of rock with a dark slit above them, and a spur of bone on the rib. ROOST in scene.js knows where they are
  const bar = (pts, slit) => {                          // pts: how the lower lip runs. It bulges, breaks off and is thickest where nobody hangs
    for (let i = 0; i + 1 < pts.length; i++) for (let x = pts[i][0]; x < pts[i + 1][0]; x++) { const t = (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0]), y = Math.round(pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t), th = Math.round(pts[i][2] + (pts[i + 1][2] - pts[i][2]) * t), hole = x > slit[0] && x < slit[1] ? (x - slit[0] < 3 || slit[1] - x < 3 ? 1 : 3) : 0; for (let v = Math.min(y - 5, 10); v < y + th; v++) { const k = v - y; rock.put(x + pad, v, k >= -hole && k < 0 ? M.dark : M.rock, 0, k ? 0 : -.7, k < 0 ? -.8 + .5 * wob(x + v, .3, 5) : k === 0 ? (hole ? 2.4 : .6) : k === th - 1 ? -1.6 : .5) } } }
  bar([[2, 24, 5], [6, 19, 6], [8, 18, 4], [20, 18, 4], [22, 17, 4], [33, 17, 4], [35, 19, 6], [38, 16, 3], [41, 12, 2]], [7, 35]); bar([[209, 13, 2], [212, 18, 7], [216, 20, 4], [231, 20, 4], [233, 22, 7], [236, 23, 8], [239, 20, 4]], [215, 232]); bar([[236, 27, 9], [239, 26, 4], [247, 26, 4], [250, 28, 6]], [237, 249])
  rock.group(() => { rock.poly([[cx + 85, 58], [cx + 90, 60.2], [cx + 100, 59.6], [cx + 103, 60.6], [cx + 99, 63.6], [cx + 89, 64.4], [cx + 85, 68]], M.fossil, {puff: 2, lift: 1.5}) }, M.dark, -2)
  // the round slab the chair stands on: two steps, the seal cut into the upper one
  const rx = 95, ry = 23, ey = groundY - 3, inSlab = (x, y, g = 0) => Math.hypot((x - cx) / (rx + g), (y - ey) / (ry + g * .24))
  for (let y = floorY - 6; y < H; y++) for (let x = -pad; x < W + pad; x++) {
    const X = x + pad, top = inSlab(x + .5, y + .5) <= 1
    if (top) { const c = stone(x, y * 3.1, 27, 51); rock.put(X, y, M.rock, c.nx * .3, -.66, .5 + (c.tone - .5) * .9) }
    else if (y > ey && inSlab(x + .5, y - 5.5) <= 1) { const k = (x - cx) / rx, a = Math.asin(clamp(k, -1, 1)) * 40; rock.put(X, y, M.rock, k * .8, .12, -.7 + (Math.round(a) % 9 === 0 ? -1 : (y - Math.round(ey + ry * Math.sqrt(Math.max(0, 1 - k * k)))) === 1 ? .8 : 0)) }
    else if (inSlab(x + .5, y - 5.5, 13) <= 1) rock.put(X, y, M.rock, grain(x >> 3, 5) * .2, -.6, (stone(x, y * 3, 19, 77).crack < .9 ? -1.1 : 0) - .1)
    else if (y > ey && inSlab(x + .5, y - 10.5, 13) <= 1) rock.put(X, y, M.rock, (x - cx) / rx * .7, .1, -1 + (x % 11 === 0 ? -.8 : 0))
  }
  // two ledges of stone for the candles at the walls, and the crack in the slab the staff stands in
  const ledge = (x0, x1, y, d) => { for (let x = x0; x <= x1; x++) { const in1 = d < 0 ? x1 - x : x - x0, deep = Math.min(9, 2 + Math.round(in1 * .55 + wob(x, .5, 71))), top = y + (in1 < 2 ? 1 : 0); for (let v = top; v < y + deep; v++) rock.put(x + pad, v, M.rock, -d * .3, v === top ? -.9 : .1, v === top ? 2.6 : v === top + 1 ? 1 : -.9 - (v - y) * .2); for (let v = y + deep; v < y + deep + 2; v++) rock.put(x + pad, v, M.dark, 0, 0, 0) } }
  ledge(-pad, cx - 98, 130, -1); ledge(cx + 102, W + pad - 1, 118, 1)
  for (const [x, y, w] of [[-90, 193, 3], [-88, 194, 8], [-85, 195, 9], [-79, 196, 5]]) for (let i = 0; i < w; i++) rock.put(cx + x + i + pad, y, M.dark, 0, 0, 0)
  // --- near: black stones along the lower edge and the end of a rib, out of the light
  for (let x = -pad; x < W + pad; x++) { const d = Math.abs(x - cx) / (W / 2), e = H - 1 - 22 * step(.78, 1.1, d) - 4 * wob(x, .1, 17) * step(.6, .9, d) - 2 * wob(x, .37, 18) * step(.55, .8, d); for (let y = Math.max(0, Math.round(e)); y < H; y++) face(near, x, y, M.rock, {size: 10, seed: 61, ny: -.5 * clamp(1 - (y - e) / 6, 0, 1), lift: -1.3 - .4 * clamp((y - e) / 8, 0, 1)}) }
  near.group(() => near.line(smooth([[-9, -8], [-1, 30], [2, 70], [-4, 118], [-12, 150]], 8, false), [17, 14, 12, 10, 7], M.fossil, {lift: -2.6}), M.dark, -3)
  near.group(() => near.line(smooth([[W + 12, -8], [W + 5, 26], [W + 3, 60], [W + 8, 96], [W + 14, 120]], 8, false), [15, 13, 11, 8, 5], M.fossil, {lift: -2.6}), M.dark, -3)
  return {w, h: H, pad, far, mid, rock, near, slab: {x: cx, y: ey, rx, ry}, roof, wall}
}
// The seal, cut into the slab. How far along the way each groove is stands where its side would.
export function carve(sheet, slab, seal) {
  const put = (x, y, t) => { const a = Math.floor(x) + sheet.ox, b = Math.floor(y); if (a < 0 || b < 0 || a >= sheet.w || b >= sheet.h) return; const i = (b * sheet.w + a) * 4; sheet.data[i] = M.groove; sheet.data[i + 1] = Math.round(t * 255); sheet.data[i + 2] = 128; sheet.data[i + 3] = 128 }
  const lip = (x, y) => { const a = Math.floor(x) + sheet.ox, b = Math.floor(y) + 1; if (b >= sheet.h || a < 0 || a >= sheet.w) return; const i = (b * sheet.w + a) * 4; if (sheet.data[i] === M.rock) sheet.data[i + 3] = Math.min(255, sheet.data[i + 3] + 12) }
  const at = (x, y) => [slab.x + x * slab.rx * .93, slab.y + y * slab.ry * .93], line = (p, t0, t1) => { let len = 0; const l = [0]; for (let i = 1; i < p.length; i++) l.push(len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))
    for (let i = 1; i < p.length; i++) { const [ax, ay] = at(...p[i - 1]), [bx, by] = at(...p[i]), n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 1.5)); for (let k = 0; k <= n; k++) { const t = k / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; lip(x, y); put(x, y, t0 + (t1 - t0) * (l[i - 1] + (l[i] - l[i - 1]) * t) / (len || 1)) } } }
  for (const r of [1, .755]) for (const d of [-1, 1]) { const p = []; for (let i = 0; i <= 60; i++) { const a = Math.PI * i / 60; p.push([d * r * Math.sin(a), r * Math.cos(a)]) } line(p, 0, 1) }      // both rings run from the front to the back on two sides at once
  let sum = 0; const len = seal.map(q => q.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - q[i][0], b[1] - q[i][1]), 0)), all = len.reduce((a, b) => a + b, 0)
  seal.forEach((q, i) => { line(q, .04 + .94 * sum / all, .04 + .94 * (sum + len[i]) / all); sum += len[i] })
}
