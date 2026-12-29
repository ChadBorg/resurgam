// The light a picture throws on the stone it hangs on: its own colours, taken once from its four edges, in two flat tones, broken up.
import {grain, soft} from "./paint.js"
import {stones, TALL} from "./wall.js"
import {canvas, stamp} from "./small.js"
const kept = new Map(), little = document.createElement("canvas"); little.width = 12; little.height = 8; const G = little.getContext("2d", {willReadFrequently: true})
// The colours of a picture along its four edges, four to each: what shines counts more than what's dark, and an edge takes something of the whole
export function colours(key, img) {
  const was = kept.get(key); if (was || !img?.naturalWidth) return was; let d; try { G.fillStyle = "#1b1920"; G.fillRect(0, 0, 12, 8); G.drawImage(img, 0, 0, 12, 8); d = G.getImageData(0, 0, 12, 8).data } catch { return }
  const sum = test => { let r = 0, g = 0, b = 0, n = 0; for (let y = 0; y < 8; y++) for (let x = 0; x < 12; x++) { if (!test(x, y)) continue; const i = (y * 12 + x) * 4, p = d[i] + 4, q = d[i + 1] + 4, s = d[i + 2] + 5, hi = Math.max(p, q, s), k = 1 + hi * hi * hi / 90000 + (hi - Math.min(p, q, s)) * hi / 500; r += p * k; g += q * k; b += s * k; n += k } return [r / n, g / n, b / n] }
  const all = sum(() => true), side = test => [0, 1, 2, 3].map(n => sum(test(n)).map((v, i) => v * .84 + all[i] * .16)), row = n => y => y >> 1 === n, col = n => x => Math.floor(x / 3) === n
  const e = {t: side(n => (x, y) => y < 3 && col(n)(x)), b: side(n => (x, y) => y > 4 && col(n)(x)), l: side(n => (x, y) => x < 3 && row(n)(y)), r: side(n => (x, y) => x > 8 && row(n)(y))}
  kept.set(key, e); if (kept.size > 1200) kept.delete(kept.keys().next().value); return e
}
// One flat tone. There's a ceiling: the purer a colour, the less of it goes on the stone, so that an all red picture is a glow and no fire
const flat = (c, k, low, high) => { const m = Math.max(...c) || 1, pure = (m - Math.min(...c)) / m, over = Math.max(0, pure - .62), mean = (c[0] + c[1] + c[2]) / 3, much = 1.2 - 1.5 * over, v = Math.max(low, Math.min(high * (1 - 1.1 * over), m * k * (1 - .9 * over))) / m, [r, g, b] = c.map(x => Math.min(255, Math.round(Math.max(0, mean + (x - mean) * much) * v))); return b << 16 | g << 8 | r }
let rough = null                                             // two kinds of unevenness, 128 by 128 points, worked out once
const uneven = () => { if (!rough) { rough = [new Float32Array(16384), new Float32Array(16384)]; for (let i = 0; i < 16384; i++) { const x = i & 127, y = i >> 7; rough[0][i] = grain(x, y); rough[1][i] = soft(x * .3, y * .3) - .5 } } return rough }
// w, h: the picture. up, side, down: how far it shines. x, y: where the picture's corner is on the wall. near: which neighbours look at it and how far off they hang, {l, r, t, b}
export function fall(e, w, h, {up = 4, side = 4, down = 12, x = 0, y = 0, near = {}} = {}) {
  const L = Math.max(side, near.l ? near.l + 2 : 0), R = Math.max(side, near.r ? near.r + 2 : 0), T = Math.max(up, near.t ? near.t + 2 : 0), B = Math.max(down, near.b ? near.b + 2 : 0), W = L + w + R, H = T + h + B, c = canvas(W, H, "fall"), g = c.getContext("2d"), out = g.createImageData(W, H), pix = new Uint32Array(out.data.buffer), S = stones(1), tone = {}, [G1, G2] = uneven()
  for (const k of "tblr") tone[k] = e[k].map(c => [flat(c, .92, 46, 220), flat(c, .64, 34, 156), flat(c, .36, 22, 88), flat(c, .2, 14, 48)])
  for (let j = 0; j < H; j++) { const t = j < T, dy = t ? T - j : j >= T + h ? j - T - h + 1 : 0, b = dy / ((t ? up : down) + .5), Y = y + j - T, row = ((Y % TALL) + TALL) % TALL * S.w, deep = t ? near.t : near.b
    for (let i = 0; i < W; i++) {
      const l = i < L, dx = l ? L - i : i >= L + w ? i - L - w + 1 : 0; if (!dx && !dy) { i = L + w - 1; continue }
      const far = l ? near.l : near.r, X = x + i - L, z = (Y & 127) << 7 | X & 127, r = G1[z], part = k => tone[k][Math.max(0, Math.min(3, Math.floor((k === "t" || k === "b" ? (i - L) / w : (j - T) / h) * 4 + (r - .5) * .5)))]; let k = dy ? t ? "t" : "b" : l ? "l" : "r"
      if (!dy && far && dx > far || !dx && deep && dy > deep) { const n = dy ? dy - deep : dx - far; if (n < 3 && r > (n > 1 ? .5 : .22) + (dy && t ? .25 : 0)) pix[j * W + i] = (Math.round(255 * ((n > 1 ? .4 : .7) - (dy && t ? .2 : 0))) << 24 | part(k)[n > 1 ? 1 : 0]) >>> 0; continue }
      const lean = dy && !t ? b * b * Math.min(11, down * .5) : 0, a = (dx || Math.max(0, lean - Math.min(i - L, L + w - 1 - i)) * .7) / (side + .5), n = Math.sqrt(a * a + b * b); if (n > 1.6) continue; if (dy && dx && (a > b) === (r > .3)) k = l ? "l" : "r"
      const v = row + Math.max(0, X), q = S.what[v], m = n + (r - .5) * .3 + G2[z] * .6 - S.rough[v] * .1; if (m > 1) continue
      const s = (m < .45 ? 1 : 2) - (q === 2 || q === 3 && !l || q === 4 && l ? 1 : 0) + (q === 1 ? 2 : 0); if (s < 4) pix[j * W + i] = (0xff000000 | part(k)[s]) >>> 0
    } }
  g.putImageData(out, 0, 0); c.off = [L, T]; return c
}
// What a picture hangs on: a nail in the joint above it, and two threads. w: how wide the picture is, h: how far below the nail it begins
export const nail = (w, h, lit = false) => hold(canvas(w, h, "nail"), lit)
export const hold = (c, lit) => c.lit === lit ? c : (c.lit = lit, stamp(c, `nail${c.width},${c.height},${lit}`, g => {
  const w = c.width, h = c.height, m = w >> 1, dot = (x, y, k) => { g.fillStyle = k; g.fillRect(x, y, 1, 1) }, thread = lit ? "#8d7f78" : "#3b343f", reach = Math.min(m - 2, 4 * (h - 1))
  for (let i = 1; i <= reach; i++) { const y = 1 + Math.round(i / reach * (h - 2)); for (const d of [m - 1 - i, m + i]) dot(d, y, thread) } dot(m - 1, 0, lit ? "#efe3cf" : "#8d7f9c"); dot(m, 0, lit ? "#c3a87c" : "#5f536b"); dot(m - 1, 1, lit ? "#8a5f2c" : "#352b3d"); dot(m, 1, "#040306")
}))
