// The brick wall behind the buttons while another device's screen is looked at: the stone itself, brick by brick, as it stands and as it is pressed out from behind.
// The same points as in the cave: 248 by 216, five by five dots each. It's old: no course is as high as the next, they sag, the mortar has fallen out in places, and what's broken is broken at the corners.
import {grain, soft, cloud} from "./paint.js"
export const W = 248, H = 216
export const abgr = h => (0xff000000 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0
// Eight steps from the deepest joint to a corner right in the light, which is that of candles far above. Behind the buttons only the first four
export const TONE = ["040306", "070509", "09070b", "0f0d12", "17141a", "241d20", "37292a", "513a33"].map(abgr)
// How much of the light gets to a brick, 0 to 1: a pool a few bricks wide, and beyond it only what is left over
export const shaft = (x, y) => { const a = (x - 116) / 112, b = (y - 58) / (y < 58 ? 62 : 104), d = Math.max(0, 1 - a * a - b * b); return d * (2 - d) * .8 + .2 * d }
// Where the joints lie: each number is the last row of a course. Between 30 and 186 is what belongs to the wall, above and below are the buttons
export const JOINTS = [-9, 4, 18, 30, 42, 56, 67, 82, 95, 107, 123, 134, 147, 161, 173, 186, 198, 212, 226]
const sag = (r, x) => (JOINTS[r] === 30 || JOINTS[r] === 186 ? 0 : Math.round(2.6 * (soft(x * .014 + r * .35, r * .5 + 4) - .5)))
// Long ones and short ones, the short ones in twos and threes, and no joint right above another one
export const BRICKS = (() => {
  const out = []; let was = []
  for (let r = 1; r < JOINTS.length; r++) {
    const ends = [-Math.round(4 + 22 * grain(r, 3))]; let short = 0
    for (let i = 0; ends[ends.length - 1] < W; i++) { const a = ends[ends.length - 1]; if (!short && grain(i, r + 60) > .84) short = 2 + (grain(i, r + 61) > .6); let n = short ? 13 + Math.round(4 * grain(i, r)) : 25 + Math.round(11 * grain(i, r + 20)); if (short) short--; while (was.some(e => Math.abs(e - a - n) < 5)) n++; ends.push(a + n) }
    for (let i = 0; i + 1 < ends.length; i++) { const id = out.length, g = k => grain(id, k), m = (ends[i] + ends[i + 1]) / 2, y = JOINTS[r - 1] + 1 + sag(r - 1, m), y1 = JOINTS[r] + sag(r, m) - (g(70) > .72 ? 1 : 0), x = ends[i] + (g(71) > .7 ? 1 : 0), w = ends[i + 1] - 1 - (g(72) > .75 ? 1 : 0) - x, h = y1 - y, l = shaft(m, y + h / 2), own = g(43) < .16 ? -1.2 : g(43) < .4 ? -.5 : g(43) > .86 ? 1.1 : g(43) > .66 ? .5 : 0
      out.push({id, r, x, y, w, h, out: g(41) > .93 ? 1 : g(42) > .92 ? -1 : 0, base: 2.6 + 2.05 * l + own * (.7 + .4 * l) - (y > 150 ? .15 : 0)}) }          // out: stands a little out of the wall, or has sunk into it. base: the tone of its face
    was = ends
  }
  return out
})()
// One brick, point by point: by how many tones it differs from its face. 9 is a place that's gone, so the joint shows. The faces stay calm, the edges make the wall
const cut = new Map()
export function face(b) {
  let f = cut.get(b.id); if (f) return f; const {w, h, id} = b, g = k => grain(id, k); f = new Int8Array(w * h)
  const round = [0, 1, 2, 3].map(k => 1.2 + (g(k) > .82 ? 4.2 : g(k) > .5 ? 2 : .4) * (.7 + .6 * g(k + 4))), off = g(8) > .84 ? [Math.floor(g(9) * 4), 5 + Math.round(5 * g(10)), 3 + Math.round((h - 8) * g(11))] : null          // the four corners, each worn differently; and one that has broken off: which one, how wide, how high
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
  for (let k = 0; k < 2; k++) if (g(30 + k) > .7) { const x = 4 + Math.round((w - 9) * g(33 + k)), y = 3 + Math.round((h - 7) * g(36 + k)), n = 1 + Math.round(2 * g(39 + k)); for (let i = 0; i < n; i++) if (f[y * w + x + i] < 9 && f[(y + 1) * w + x + i] < 9) { f[y * w + x + i] = -2; f[(y + 1) * w + x + i] = 1 } }          // a hollow, its lower lip catches light
  cut.set(b.id, f); return f
}
// The number of a tone: v from face(). quiet: behind the buttons, never lighter than a worn spot. more: another light that falls on it
export const step = (b, v, quiet, more = 0) => { const l = Math.round(b.base + v + more); return Math.max(1, quiet ? Math.min(3, l - 1) : Math.min(7, l)) }
// What lies between the bricks: mortar, a little lighter where it's still whole, with crumbs, and black where it has fallen out
export const mortar = (x, y) => { const v = cloud(x * .05 + 60, y * .08 + 20, 2); return v > .56 ? 0 : v > .44 ? 1 : grain(x, y) > .8 ? 3 : 2 }
// The whole wall at rest as numbers of tones into t. top, foot: so many rows above and below belong to the buttons
// In bites: a brick has to be worn once, and that takes its time
export function* lays(t, {top = 30, foot = 30} = {}) {
  const quiet = y => y < top || y >= H - foot; for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { t[i] = Math.min(quiet(y) ? 1 : 2, mortar(x, y)); if (x === W - 1 && y % 12 === 11) yield }
  for (const b of BRICKS) { if (b.id % 6 === 5) yield; const f = face(b); for (let y = Math.max(0, -b.y); y < b.h && b.y + y < H; y++) for (let x = Math.max(0, -b.x); x < b.w && b.x + x < W; x++) { const v = f[y * b.w + x], Y = b.y + y; if (v < 9) t[Y * W + b.x + x] = step(b, v, quiet(Y), stain(b.x + x, Y)) } }
  for (const b of BRICKS) if (b.out > 0) for (let x = 1; x < b.w + 1; x++) for (const [y, n] of [[b.h, 2], [b.h + 1, 2], [b.h + 2, 1]]) { const X = b.x + x, Y = b.y + y; if (X >= 0 && X < W && Y >= 0 && Y < H) t[Y * W + X] = Math.max(0, t[Y * W + X] - n) }          // what stands out throws a shadow on the ones below
}
export function lay(t, o) { for (const _ of lays(t, o)); return t }
// Water has run down from some joints, and where something burned there's soot, widest a hand above the fire: that's where the talismans hung that aren't there any more
const SOOT = [[112, 148, 13, 26]], WET = [[66, 56, 5, 46], [112, 107, 6, 50], [238, 95, 5, 60], [181, 134, 4, 34]]
export function stain(x, y) {
  let v = 0; for (const [a, b, w, h] of SOOT) { const k = (y - b) / h, d = Math.abs(x - a) / (w * (.55 + .7 * Math.max(0, 1 - Math.abs(k + .35) * 1.3))); if (k > -1 && k < .35 && d + .35 * (soft(x * .2, y * .2) - .5) < 1) v = d < .55 ? -2 : -1 }
  for (const [a, b, w, h] of WET) { const k = (y - b) / h; if (k > 0 && k < 1 && Math.abs(x - a - 5 * (soft(y * .09, a) - .5)) < w * (1 - k * k) * (.25 + 1.1 * soft(x * .55, a + y * .05)) - .3) v = Math.min(v, -1) } return v
}
