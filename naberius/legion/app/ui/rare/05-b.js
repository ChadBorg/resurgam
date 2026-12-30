// The winter of number five: what the back of the cave becomes, how frost and snow lie on what stays, and the colours for all of it.
// It's painted into the rock's own layer, block by block, so whatever stands in the cave stands before it without being asked.
import {MAT as M, Sheet, cloud, grain, soft} from "../paint.js"
import {MATS, palette} from "../light.js"
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5)
// Colours no lamp changes. They use rows of the ramp that belong to the two fires nobody needs while this lasts: as many as there are materials, at most
export const F0 = MATS * 4
const SETS = {sky: "24222f 2f2c3a 3c3846 4b4653 5e5763 746a74 8a7f86", hill: "35323f 433f4c 4e4a57", ice: "2b2c39 383a48 484a59 5a5d6c 6d717f 838793 9a9ea8 b1b5bd", snow: "777b8a 9a9fad c0c5d0 e6eaf0", glass: "545c6c 818fa0 b4c3cf e6eff4 ffffff", rock: "100f15 18161f 211f2a 2c2a37", bone: "2f2c36 45414c 5e5a65 7a7680 99959c", breath: "5d5a69 7c7988 9b98a5"}
export const C = {}; const LIST = []; for (const k in SETS) C[k] = SETS[k].split(" ").map(h => { LIST.push(rgb(h)); return F0 + LIST.length - 1 })
// The cave's colours with a cold light in the place of the letters' fire: greys that lean a little to violet, and only what's his own keeps some of its red
const ROUGH = new Set([M.rock, M.moss, M.fossil, M.wood, M.iron, M.stick, M.groove]), BLACK = new Set([M.fur, M.mane, M.snout, M.pelt, M.muzzle, M.nose, M.throat])
export const ROWS = MATS * 8
export function winter() {
  const d = new Uint8Array(8 * ROWS * 4), was = palette(); d.set(was); const row = MATS * 3
  for (let m = 0; m < MATS; m++) for (let i = 0; i < 8; i++) { const a = (m * 8 + i) * 4, g = (was[a] * .3 + was[a + 1] * .5 + was[a + 2] * .2) / 255, v = ROUGH.has(m) ? [.03, .07, .13, .21, .32, .45, .6, .76][i] : BLACK.has(m) ? Math.min(.34, Math.pow(g, .74) * 1.1) : Math.min(1, Math.pow(g, .76) * 1.08), own = m === M.coat || m === M.lining || m === M.ear || m === M.batEar ? .6 : m === M.cwax || m === M.gold ? .42 : .12; d.set([.93, .95, 1.06].map((t, j) => Math.min(255, 255 * v * t * (1 - own) + was[a + j] * own)), ((m + row) * 8 + i) * 4) }
  for (let k = 0; k < MATS; k++) for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) d.set([...(LIST[k] || [255, 0, 255]), 255], ((F0 + k + MATS * j) * 8 + i) * 4)
  return d
}
export const HORIZON = 102
const wob = (x, k, s = 0) => (cloud(x * k + s, s * 3.7 + 1.3) - .5) * 2, pick = (list, v, x, y, d = .9) => list[clamp(Math.floor(v + BAY[(y & 3) * 4 + (x & 3)] * d), 0, list.length - 1)]
const TREES = [[27, 9], [31, 13], [34, 7], [46, 6], [191, 6], [214, 8], [218, 12], [222, 9], [229, 5]]
// The lake, as somebody sees it who has all evening: a low sky, the other shore, and ice without an end
function lake(x, y) {
  if (y < HORIZON) {
    const t = y / HORIZON, shore = 3.5 + 3.4 * soft(x * .03 + 4, 2) + 1.4 * soft(x * .13, 8), near = 1 + 3.4 * Math.max(0, wob(x, .021, 3)) + 1.2 * soft(x * .2, 5)
    for (const [a, h] of TREES) { const d = Math.abs(x - a), v = HORIZON - near - y; if (v >= 0 && v < h && d <= (h - v) * .16 * (v % 2 ? 1 : .5) + .3) return C.hill[0] }
    if (HORIZON - y <= near) return C.hill[1]; if (HORIZON - y <= shore) return C.hill[2]
    return pick(C.sky, 6.4 * Math.pow(t, 1.5) + 1.3 * t * Math.exp(-(((x - 196) / 52) ** 2)) + 1.7 * (cloud(x * .011 + 2, y * .06) - .5) * (.4 + t) + .5, x, y)
  }
  // Points on the ice, seen from where we stand: far away they lie close together
  const d = y - HORIZON + 3, Z = 210 / d, X = (x - 124) / d * 2.1, t = d / 114, drift = cloud(X * .42 + 11, Z * .75 + 3), patch = drift - .56 - .06 * wob(x + y * 3, .11, 2)
  if (patch > 0 && d > 5) return patch < .018 + .012 * t ? C.snow[0] : pick(C.snow, 1.15 + 9 * patch + .5 * t, x, y, .7)
  for (const [a, b, c, e] of [[-2.6, 5.2, 1.1, 2.9], [1.3, 1.9, 3.4, 5.4], [-.9, 9, -2.4, 2.3], [2.2, 8.5, 1.5, 3]]) { const k = (Z - b) / (e - b); if (k > 0 && k < 1) { const l = a + (c - a) * k + .13 * wob(Z, 2.1, a + 9), w = Math.abs(X - l) * d / 2.1; if (w < .6) return C.ice[1]; if (w < 1.5) return C.ice[clamp(Math.round(6 - 2 * t), 0, 7)] } }
  return pick(C.ice, 5.6 - 3.1 * Math.pow(t, .7) + 1.8 * (cloud(X * .22, Z * 1.6 + 7) - .5) + .9 * Math.exp(-(((x - 196) / 40) ** 2)) * (1 - t) - (d < 8 && soft(x * .3, y) > .35 ? 1.7 * (1 - d / 8) : 0), x, y)
}
// rock: the layer as it is, w x 216 blocks with an edge of `pad` at both sides. Gives the same place in winter, and for each block when it's reached:
// first the frost, from the first flame over the slab and the floor and up the bones; then, from behind the throne outwards, the wall
export function* world(rock, w, h, pad, {frost, wall, thaw}) {
  const ice = new Uint8Array(rock.length), when = new Uint16Array(w * h), back = new Uint16Array(w * h), stands = new Uint8Array(w * h), at = (x, y) => (y * w + x + pad) * 4, mat = (x, y) => (x < -pad || y < 0 || x >= w - pad || y >= h ? M.rock : rock[at(x, y) + 3] ? rock[at(x, y)] : 0), cx = 124, ey = 187
  const slab = (x, y) => Math.hypot((x + .5 - cx) / 108, (y - ey) / 26.4) <= 1 || y > ey && Math.hypot((x + .5 - cx) / 108, (y - ey - 10) / 26.4) <= 1, left = y => 9 + 3 * wob(y, .07, 4) + 1.6 * wob(y, .3, 9) + (y > 127 && y < 140 ? 19 - (y - 127) * .9 : 0), right = y => 8 + 3 * wob(y, .06, 14) + 1.6 * wob(y, .33, 19) + (y > 115 && y < 128 ? 18 - (y - 115) * 1.1 : 0), roof = x => 9 + 6 * Math.pow(Math.abs(x - cx) / 124, 2) + 3 * wob(x, .08, 6) + 2 * wob(x, .37, 7) + 15 * clamp((Math.abs(x - cx) - 84) / 18)
  const icicle = x => { const k = Math.round(x / 7), c = k * 7 + 4 * (grain(k, 6) - .5), l = 4 + 13 * grain(k, 2) ** 2; return grain(k, 9) > .3 && x < 242 && x > 5 ? [l, Math.abs(x - c)] : [0, 9] }
  for (let y = 0; y < h; y++) { if (y % 8 === 0) yield; for (let x = -pad; x < w - pad; x++) {
    const i = at(x, y), m = mat(x, y), nx = rock[i + 1] / 127.5 - 1, ny = rock[i + 2] / 127.5 - 1, lift = rock[i + 3] / 16 - 8, up = Math.max(0, -.45 * nx - .8 * ny + .42 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))); let c, t, b = thaw[0] + 14 + Math.hypot(x - 196, (y - 165) * 1.3) * .2 + 10 * soft(x * .13, y * .17), own = 1
    const reach = Math.hypot(x - 58, (y - 191) * 1.7), grows = reach * (.86 + .5 * (soft(x * .11 + 5, y * .16) - .5)) + 15 * Math.pow(Math.abs(soft(x * .24, y * .3) - .5) * 2, .7)
    if (m === M.fossil || m === M.dark && [mat(x - 1, y), mat(x + 1, y), mat(x, y + 1), mat(x, y - 1)].includes(M.fossil) && y < 172 && y > 4) {
      const cap = m === M.fossil && ny < -.25 && [1, 2, 3].some(k => mat(x, y - k) !== M.fossil) ? 1 + (mat(x, y - 1) !== M.fossil ? 1 : 0) : 0
      c = m === M.dark ? C.rock[1] : cap ? C.snow[cap + (ny < -.6 ? 1 : 0)] : pick(C.bone, .4 + 4 * up + .4 * lift, x, y, .7); t = frost[0] + 58 + (172 - y) * .42 + 12 * soft(x * .3, y * .2)
    } else if (y >= 150 && slab(x, y)) {
      const groove = m === M.groove, edge = !slab(x, y - 1) || Math.abs(Math.hypot((x + .5 - cx) / 95, (y - ey) / 23) - 1) < .02, top = Math.hypot((x + .5 - cx) / 95, (y + .5 - ey) / 23) <= 1, fern = Math.abs(soft(x * .16 + 40, y * .32) - .5) < .055 || Math.abs(soft(x * .13 + y * .11, y * .27 - x * .06 + 20) - .5) < .04
      c = groove ? C.ice[1] : edge && soft(x * .2, 3) > .22 ? C.snow[1] : top ? (fern ? C.ice[6] : pick(C.ice, 3.7 + .9 * (soft(x * .07, y * .2) - .5) + .35 * lift, x, y, .8)) : pick(C.ice, 1.2 + 1.6 * up + .3 * lift, x, y, .7); t = frost[0] + grows * frost[1]
    } else {
      const frame = x < left(y) || x >= 248 - right(y) || y < roof(x), [l, off] = icicle(x), hangs = !frame && y - roof(x) < l * (1 - off / 2.6)
      if (hangs) c = off < .7 ? C.glass[1] : C.glass[0]
      else if (frame) { const ledge = m === M.rock && ny < -.5 && (x < left(y) - 0 && x > 6 || x < 242) && y > 100; c = ledge && mat(x, y - 2) !== M.rock ? C.snow[1] : pick(C.rock, 1.1 + 1.5 * up + .4 * lift, x, y, .7) }
      else c = lake(x, y)
      own = frame || hangs ? 1 : 0; if (!own) b = thaw[0] + 8 + (.42 + .58 * clamp((x - 66) / 40)) * (thaw[1] * (1 - clamp(Math.hypot((x - cx) * .92, y - 96) / 118)) + thaw[2] * (soft(x * .09 + 3, y * .12) * .7 + soft(x * .3, y * .34) * .3))          // on the left it's shut before the bat spreads its wings there
      t = y >= 158 ? frost[0] + grows * frost[1] : wall[0] + wall[1] * clamp(Math.hypot((x - cx) * .92, y - 96) / 118) + wall[2] * (soft(x * .09 + 3, y * .12) * .7 + soft(x * .3, y * .34) * .3)
    }
    ice[i] = c; ice[i + 1] = ice[i + 2] = ice[i + 3] = 128; when[i >> 2] = Math.round(t); back[i >> 2] = Math.round(b); stands[i >> 2] = own
  } }
  return {ice, when, back, stands}
}
// What lies on something in winter: snow where it's flat, a thin edge where it isn't. much: 1 to 3. It's laid over the thing itself
export function snowed(s, much, seed = 1) {
  const o = new Sheet(s.w, s.h + 4, s.ox, s.oy + 4), has = (x, y) => s.has(x, y), top = (x, y) => has(x, y) && !has(x, y - 1), ny = (x, y) => s.data[(y * s.w + x) * 4 + 2] / 127.5 - 1
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    if (!has(x, y)) continue; const lies = soft(x * .35 + seed, y * .2 + seed), own = s.data[(y * s.w + x) * 4]; if (own === M.eye) continue
    if (top(x, y)) { let flat = 0; for (const d of [-2, -1, 1, 2]) if ([-1, 0, 1].some(e => top(x + d, y + e))) flat++; const t = flat > 3 ? (much > 2 && lies > .35 ? 3 : much > 1 ? 2 : lies > .4 ? 1 : 0) : flat > 1 ? (much > 1 || lies > .55 ? 1 : 0) : much > 2 && lies > .5 ? 1 : 0; for (let k = 0; k < t; k++) o.put(x, y + 4 - k, k === t - 1 ? C.snow[3] : C.snow[2]); if (t > 1) o.put(x, y + 5, C.snow[0]) }
    else if (ny(x, y) < -.62 && ny(x, y - 1) > -.45 && lies > .75 - .2 * much && own !== M.rim) o.put(x, y + 4, C.snow[much > 1 ? 2 : 1])
  } return o
}
// A flame that has stopped: ice in the shape it had. k: 0 to 1, how far it is, from its tip down
export function frozen(s, k) {
  const o = new Sheet(s.w, s.h, s.ox, s.oy); let y0 = s.h, y1 = 0; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.has(x, y)) { y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.has(x, y)) { const i = (y * s.w + x) * 4; if ((y - y0 + .5) / (y1 - y0 + 1) > k) { o.data.set(s.data.subarray(i, i + 4), i); continue } const l = !s.has(x - 1, y), r = !s.has(x + 1, y), u = !s.has(x, y - 1); if (!l && !r && !u && (x + y) % 3) continue; o.put(x, y, u ? C.glass[4] : l ? C.glass[3] : r ? C.glass[1] : C.glass[2]) } return o
}
// The same drawing from far away: each block is what most of it is, and his eyes and his edge aren't lost
export function small(s, z) {
  const w = Math.ceil(s.w * z) + 2, h = Math.ceil(s.h * z) + 2, o = new Sheet(w, h, Math.round(s.ox * z) + 1, Math.round(s.oy * z) + 1), n = new Map(), r = .5 / z
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const cx = (x - o.ox + .5) / z + s.ox, cy = (y - o.oy + .5) / z + s.oy; let all = 0, is = 0, best = 0, m = 0, a = 0, b = 0, l = 0; n.clear()
    for (let v = Math.max(0, Math.floor(cy - r)); v < Math.min(s.h, cy + r); v++) for (let u = Math.max(0, Math.floor(cx - r)); u < Math.min(s.w, cx + r); u++) { all++; const i = (v * s.w + u) * 4; if (!s.data[i + 3]) continue; is++; const q = s.data[i], k = (n.get(q) || 0) + (q === M.eye ? 6 : q === M.rim ? .45 : q === M.gold ? .8 : 1); n.set(q, k); if (k > best) { best = k; m = q } a += s.data[i + 1]; b += s.data[i + 2]; l += s.data[i + 3] }
    if (is * 2 > all && is) o.put(x, y, m, a / is / 127.5 - 1, b / is / 127.5 - 1, (l / is - 128) / 16)
  } return o
}
