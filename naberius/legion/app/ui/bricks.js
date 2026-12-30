// The brick wall behind the buttons while another device's screen is looked at: the stone itself, brick by brick, as it stands and as it is pressed out from behind.
// The same points as in the cave: 248 by 216, five by five dots each. It's old: no course is as high as the next, they sag, the mortar has fallen out in places, and what's broken is broken at the corners.
import {grain, soft} from "./paint.js"
import {TONE, abgr, face, step, mortar} from "./stone.js"
export {TONE, abgr}
export const W = 248, H = 216
// How much of the light gets to a brick, 0 to 1: a pool a few bricks wide, and beyond it only what is left over
export const shaft = (x, y) => { const a = (x - 116) / 112, b = (y - 58) / (y < 58 ? 62 : 104), d = Math.max(0, 1 - a * a - b * b); return d * (2 - d) * .8 + .2 * d }
// Where the joints lie: each number is the last row of a course. Between 30 and 186 is what belongs to the wall, above and below are the buttons
export const JOINTS = [-9, 4, 18, 30, 42, 56, 67, 82, 95, 107, 123, 134, 147, 161, 173, 186, 198, 212, 226]
export const sag = (r, x) => (JOINTS[r] === 30 || JOINTS[r] === 186 ? 0 : Math.round(2.6 * (soft(x * .014 + r * .35, r * .5 + 4) - .5)))
// Where somebody can get through from behind: four heads of bricks beside each other, the first two wide, then narrower, four more exactly under them, and a long one that lies across below: knuckles, fingers, thumb. r: the course of the knuckles, a: where the first begins, turn: 1 the thumb's side is on the left, -1 on the right. under: the talisman that hangs there; only when it's missing
export const FISTS = [{r: 12, a: 79, turn: -1}, {r: 12, a: 168, turn: 1}, {r: 12, a: 3, turn: 1, under: 5}, {r: 7, a: 167, turn: 1, under: 4}], WIDE = 62
// These courses are laid by hand for that: the columns of their joints. The course under the knuckles has nearly the same ones
const LAID = {7: [-9, 5, 19, 37, 54, 69, 81, 95, 110, 123, 137, 153, 167, 185, 202, 217, 229, 243, 257], 9: [-18, 15, 53, 80, 104, 131, 160, 195, 233, 262], 12: [-11, 3, 21, 38, 53, 65, 79, 91, 106, 123, 141, 155, 168, 186, 203, 218, 230, 244, 258], 14: [-30, -1, 35, 58, 84, 107, 145, 164, 202, 232, 262]}
LAID[8] = LAID[7].map((x, i) => x + (i % 5 === 2 ? 1 : i % 7 === 3 ? -1 : 0)); LAID[13] = LAID[12].map((x, i) => x + (i % 5 === 1 ? 1 : i % 7 === 4 ? -1 : 0))
// Long ones and short ones, the short ones in twos and threes, and no joint right above another one
export const BRICKS = (() => {
  const out = []; let was = []
  for (let r = 1; r < JOINTS.length; r++) {
    const ends = LAID[r] || [-Math.round(4 + 22 * grain(r, 3))]; let short = 0
    for (let i = 0; ends[ends.length - 1] < W; i++) { const a = ends[ends.length - 1]; if (!short && grain(i, r + 60) > .84) short = 2 + (grain(i, r + 61) > .6); let n = short ? 13 + Math.round(4 * grain(i, r)) : 25 + Math.round(11 * grain(i, r + 20)); if (short) short--; while (was.some(e => Math.abs(e - a - n) < 5)) n++; ends.push(a + n) }
    for (let i = 0; i + 1 < ends.length; i++) { const id = out.length, g = k => grain(id, k), m = (ends[i] + ends[i + 1]) / 2, y = JOINTS[r - 1] + 1 + sag(r - 1, m), y1 = JOINTS[r] + sag(r, m) - (g(70) > .72 ? 1 : 0), x = ends[i] + (g(71) > .7 ? 1 : 0), w = ends[i + 1] - 1 - (g(72) > .75 ? 1 : 0) - x, h = y1 - y, l = shaft(m, y + h / 2), own = g(43) < .16 ? -1.2 : g(43) < .4 ? -.5 : g(43) > .86 ? 1.1 : g(43) > .66 ? .5 : 0
      out.push({id, r, x, y, w, h, out: g(41) > .93 ? 1 : g(42) > .92 ? -1 : 0, base: 2.6 + 2.05 * l + own * (.7 + .4 * l) - (y > 150 ? .15 : 0)}) }          // out: stands a little out of the wall, or has sunk into it. base: the tone of its face
    was = ends
  }
  return out
})()
// One hung here once: the stone is a little paler where the soot never came, and its nail is still in the joint: [x, y, colour of the palette in charms.js]
export const GONE = {x: 231, y: 135, w: 27, long: 41, nail: [[-1, -1, 13], [0, -1, 12], [-1, 0, 12], [0, 0, 11], [1, 0, 1], [0, 1, 1], [1, 1, 1]]}
// The whole wall at rest as numbers of tones into t. top, foot: so many rows above and below belong to the buttons
// In bites: a brick has to be worn once, and that takes its time
export function* lays(t, {top = 30, foot = 30} = {}) {
  const quiet = y => y < top || y >= H - foot; for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { t[i] = Math.min(quiet(y) ? 1 : 2, mortar(x, y)); if (x === W - 1 && y % 12 === 11) yield }
  for (const b of BRICKS) { if (b.id % 6 === 5) yield; const f = face(b); for (let y = Math.max(0, -b.y); y < b.h && b.y + y < H; y++) for (let x = Math.max(0, -b.x); x < b.w && b.x + x < W; x++) { const v = f[y * b.w + x], Y = b.y + y; if (v < 9) t[Y * W + b.x + x] = step(b, v, quiet(Y), stain(b.x + x, Y)) } }
  for (let y = GONE.y - 5; y < GONE.y + GONE.long + 2; y++) for (let x = GONE.x - 16; x < GONE.x + 16 && x < W; x++) { const e = Math.min(x - GONE.x + 14, GONE.x + 13 - x, y - GONE.y + 3, GONE.y + GONE.long - y) - 1.6 * soft(x * .3, y * .3), k = y * W + x; if (t[k] > 1) t[k] = Math.max(1, t[k] + (e > 0 ? 1 : e > -2.6 ? -1 : 0)) }          // the soot has settled along its edges
  for (const b of BRICKS) if (b.out > 0) for (let x = 1; x < b.w + 1; x++) for (const [y, n] of [[b.h, 2], [b.h + 1, 2], [b.h + 2, 1]]) { const X = b.x + x, Y = b.y + y; if (X >= 0 && X < W && Y >= 0 && Y < H) t[Y * W + X] = Math.max(0, t[Y * W + X] - n) }          // what stands out throws a shadow on the ones below
}
export function lay(t, o) { for (const _ of lays(t, o)); return t }
// Water has run down from some joints, and where something burned there's soot, widest a hand above the fire: that's where the talismans hung that aren't there any more
const SOOT = [[112, 148, 13, 26]], WET = [[66, 56, 5, 46], [112, 107, 6, 50], [238, 95, 5, 60], [181, 134, 4, 34]]
export function stain(x, y) {
  let v = 0; for (const [a, b, w, h] of SOOT) { const k = (y - b) / h, d = Math.abs(x - a) / (w * (.55 + .7 * Math.max(0, 1 - Math.abs(k + .35) * 1.3))); if (k > -1 && k < .35 && d + .35 * (soft(x * .2, y * .2) - .5) < 1) v = d < .55 ? -2 : -1 }
  for (const [a, b, w, h] of WET) { const k = (y - b) / h; if (k > 0 && k < 1 && Math.abs(x - a - 5 * (soft(y * .09, a) - .5)) < w * (1 - k * k) * (.25 + 1.1 * soft(x * .55, a + y * .05)) - .3) v = Math.min(v, -1) } return v
}
