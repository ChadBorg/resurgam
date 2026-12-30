// The stone of the wall behind the buttons, and of the buttons themselves: how it's worn, where it catches the light, how it cracks through its joints and how blood closes it again.
import {grain, soft, cloud} from "./paint.js"
import {FIRE} from "./light.js"
import {LIT} from "./wall.js"
export const abgr = h => (0xff000000 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0
// Eight steps from the deepest joint to a corner right in the light, which is that of candles far above. Behind the buttons only the first four
export const TONE = ["040306", "070509", "09070b", "0f0d12", "17141a", "241d20", "37292a", "513a33"].map(abgr)
// Blood, from dried to wet; what shines through a crack, and stone in that light, by the device
export const BLOOD = ["1c0508", "36080f", "560c18", "7a1424", "a02836"].map(abgr), GLOW = Object.fromEntries(Object.entries(FIRE).map(([k, f]) => [k, f.tones.map(abgr)])), RED = Object.fromEntries(Object.entries(LIT).map(([k, v]) => [k, v.map(abgr)]))
// One brick, point by point: by how many tones it differs from its face. 9 is a place that's gone, so the joint shows. The faces stay calm, the edges make the wall
const cut = new Map()
export function face(b) {
  const {w, h, id} = b, key = id + "," + w + "," + h; let f = cut.get(key); if (f) return f; const g = k => grain(id, k); f = new Int8Array(w * h)
  const round = [0, 1, 2, 3].map(k => Math.min(Math.min(w, h) * .34, 1.2 + (g(k) > .82 ? 4.2 : g(k) > .5 ? 2 : .4) * (.7 + .6 * g(k + 4)))), off = g(8) > .84 ? [Math.floor(g(9) * 4), 5 + Math.round(5 * g(10)), 3 + Math.round((h - 8) * g(11))] : null          // the four corners, each worn differently; and one that has broken off: which one, how wide, how high
  const out = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return true; const c = (x < w / 2 ? 0 : 1) + (y < h / 2 ? 0 : 2), R = round[c], dx = R - (c & 1 ? w - 1 - x : x) - .5, dy = R - (c & 2 ? h - 1 - y : y) - .5; if (dx > 0 && dy > 0 && dx * dx + dy * dy > R * R * (.72 + .3 * grain(x + id * 9, y))) return true
    if (off && w > 18) { const [c, a, b] = off, X = c & 1 ? w - 1 - x : x, Y = c & 2 ? h - 1 - y : y; if (X < a && Y < Math.round(b * (1 - (X - X % (2 + (id & 1))) / a) - .4 + 1.2 * (grain(X >> 1, id) - .5))) return true } return false
  }
  const patch = g(12) > .58 ? (x, y) => cloud((x + id * 31) * .07, (y + id * 7) * .13, 2) > .56 : () => false, sign = g(13) > .4 ? -1 : 1, lit = 3 + Math.round((w - 4) * g(14) * g(15) * 1.2)          // so many points of the upper edge catch the light, from the left corner on
  let n = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (out(x, y)) { f[y * w + x] = 9; continue } let v = patch(x, y) ? sign : 0
    if (out(x, y - 1)) { v = b.out < 0 ? -2 : n < 4 ? 2 : n < lit ? 1 : Math.max(0, v); n++ } else if (out(x - 1, y)) v = b.out < 0 ? -1 : y < h * .55 ? 1 : 0; else if (out(x, y + 1)) v = -1; else if (out(x + 1, y)) v = Math.min(v, 0) - (y > 2 ? 1 : 0); else if (b.out < 0 && y < 3 && out(x, y - 2)) v = -1
    f[y * w + x] = v
  }
  for (let k = 0; k < 2 && h > 8 && w > 12; k++) if (g(30 + k) > .7) { const x = 4 + Math.round((w - 9) * g(33 + k)), y = 3 + Math.round((h - 7) * g(36 + k)), n = 1 + Math.round(2 * g(39 + k)); for (let i = 0; i < n; i++) if (f[y * w + x + i] < 9 && f[(y + 1) * w + x + i] < 9) { f[y * w + x + i] = -2; f[(y + 1) * w + x + i] = 1 } }          // a hollow, its lower lip catches light
  cut.set(key, f); if (cut.size > 400) cut.delete(cut.keys().next().value); return f
}
// The number of a tone: v from face(). quiet: behind the buttons, never lighter than a worn spot. more: another light that falls on it
export const step = (b, v, quiet, more = 0) => { const l = Math.round(b.base + v + more); return Math.max(1, quiet ? Math.min(3, l - 1) : Math.min(7, l)) }
// One stone alone, w by h dots. id decides how it's worn: the same three always give the same stone. A number of TONE for each dot, -1 where the stone is gone and the joint shows
// base: the tone of its face, 1.6 behind the buttons, 2.6 in the dark, 4.6 right in the light. out: 1 stands out of the wall, -1 has sunk into it. more: another light that falls on it
export function stone(w, h, id = 0, {base = 2.6, out = 0, quiet = false, more = 0} = {}) { const b = {id, w, h, out, base}; return Int8Array.from(face(b), v => (v > 8 ? -1 : step(b, v, quiet, more))) }
// What lies between the bricks: mortar, a little lighter where it's still whole, with crumbs, and black where it has fallen out
export const mortar = (x, y) => { const v = cloud(x * .05 + 60, y * .08 + 20, 2); return v > .56 ? 0 : v > .44 ? 1 : grain(x, y) > .8 ? 3 : 2 }
// The way of a crack through a wall, from the middle outwards: [x, y, how far along it lies, along a course or down]. It never goes through a stone, only through the joints: along under a brick, down at its end, along again. Two arms to each side, one up and one down
// joints: the rows where the joints lie, from the top down. ends(r): the columns of the upright joints in the course that ends at joints[r]. box: [x0, y0, x1, y1], further it doesn't go
export function stairs(cx, cy, seed, joints, ends, [x0, y0, x1, y1], length = 74) {
  const line = joints.reduce((m, y, i) => (Math.abs(y - cy) < Math.abs(joints[m] - cy) ? i : m), 0), out = [], put = (x, y, d, along) => { if (x >= x0 && x < x1 && y >= y0 && y < y1) out.push([x, y, d, along]) }
  for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
    let x = cx, r = line, d = 0; const far = length * (.84 + .32 * grain(seed, dx + dy * 3 + 9)), first = length * (.12 + .2 * grain(seed, dx * 5 + dy + 20))
    for (let n = 0; n < 9 && d < far; n++) {
      const to = ends(dy > 0 ? r + 1 : r).filter(e => (e - x) * dx > (n ? 3 : first)).sort((a, b) => (a - b) * dx)[0]; if (to === undefined) break
      for (; x !== to && d < far; x += dx, d++) put(x, joints[r], d / far, true); if (d >= far) break
      const y1 = joints[r + dy]; if (y1 === undefined) break; for (let y = joints[r]; y !== y1 && d < far; y += dy, d++) put(x, y, d / far, false); r += dy
    }
  }
  return out
}
// How a crack looks just now. s: {crack: how far it has run, 0 to 1; gape: how wide; glow: how much shines through; blood: how far it has run in from the ends; dry: 0 to 1; dim: half the light; by: [x, half its width], something passes behind and takes the light away}
// Calls set(x, y, v) for each dot, the later one wins: 1 is black, 2 to 4 light, 10 to 12 blood. Its colour: hue(v, head)
export function seam(way, seed, {crack = 1, gape = 0, glow = 0, blood = 0, dry = 0, dim = false, by = null}, set) {
  for (const [a, b, d, along] of way) {
    if (d > crack) continue; const x = a + (!along && soft(b * .4 + seed, a) > .58 ? 1 : 0), y = b + (along && soft(a * .3 + seed, b) > .6 ? 1 : 0), g = gape * (1.25 - 1.3 * d / Math.max(.2, crack)) + .5 * (soft(x * .21 + seed, y * .21) - .5), n = g > .8 ? 3 : g > .42 ? 2 : 1, wet = blood > 0 && 1 - d < blood * 1.1
    const light = glow * (1.1 - d) * (.25 + 1.25 * soft(x * .17, y * .17 + seed)) * (by ? Math.min(1, Math.max(0, Math.abs(x - by[0]) / by[1] - .6)) : 1), l = light < .3 ? 0 : light < .52 ? 2 : light < .84 || dim ? 3 : 4
    for (let j = 0; j < n; j++) set(along ? x : x + j, along ? y + j : y, 1)
    if (wet) for (let j = 0; j < Math.min(2, n); j++) set(along ? x : x + j, along ? y + j : y, 10 + (dry > .7 ? 0 : dry > .35 ? 1 : j ? 1 : 2 + (soft(x * .3, y * .3) > .62))); else if (l) set(x + (!along && n > 2 ? 1 : 0), y + (along && n > 2 ? 1 : 0), Math.min(l, n + 2))
  }
}
export const hue = (v, head = "box") => (v >= 10 ? BLOOD[v - 10] : v >= 2 ? GLOW[head][v - 2] : TONE[0])
