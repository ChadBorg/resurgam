// How the grand staff comes together round a gun: the last picture before it's whole. Every piece already stands turned the right way and only has to go home, as the bones of a skull that was taken apart for teaching.
// The gun is drawn elsewhere: all that's known of it here is where the middle of its drum sits and that its barrel points up. Its grip has already gone into the wood under his fist
import {MAT as M, Sheet} from "./paint.js"
import {great} from "./great.js"
const mix = (a, b, k) => a + (b - a) * k
export const DRUM = [4, -67]          // where the middle of its drum sits on the staff: inside his fist, so that the mouth stands right under the stone
// One piece of a finished part, moved off its place. Where it was cut its marrow shows
const piece = (to, from, X, Y, test, dx, dy, air = 1) => {
  const {w, h, ox, oy, data} = from, has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 0, mine = (x, y) => has(x, y) && test(x - ox, y - oy)
  // black air round it first, so that it stands before whatever is behind it
  if (air) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mine(x, y)) for (let b = -air; b <= air; b++) for (let a = -air; a <= air; a++) { if (a && b && Math.abs(a) + Math.abs(b) > air + .5 || mine(x + a, y + b)) continue; const tx = Math.round(X + x - ox + dx) + a + to.ox, ty = Math.round(Y + y - oy + dy) + b + to.oy; if (tx >= 0 && ty >= 0 && tx < to.w && ty < to.h) { const k = (ty * to.w + tx) * 4; to.data[k] = M.dark; to.data[k + 1] = to.data[k + 2] = to.data[k + 3] = 128 } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!mine(x, y)) continue; const i = (y * w + x) * 4, tx = Math.round(X + x - ox + dx) + to.ox, ty = Math.round(Y + y - oy + dy) + to.oy; if (tx < 0 || ty < 0 || tx >= to.w || ty >= to.h) continue
    const cut = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => has(x + a, y + b) && !mine(x + a, y + b)), k = (ty * to.w + tx) * 4; if (cut) { to.data[k] = M.eye; to.data[k + 1] = to.data[k + 2] = 128; to.data[k + 3] = 128 - 36 } else to.data.set(data.subarray(i, i + 4), k) }
}
// A sinew from one piece to the next, thick where it holds and thin between, with its own slack
const sinew = (s, a, b, slack = 2, w = 2) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); for (let i = 0; i <= n; i++) { const k = i / n, x = mix(a[0], b[0], k), y = mix(a[1], b[1], k) + slack * Math.sin(Math.PI * k), t = Math.abs(k - .5) > .32 ? w : 1; for (let j = 0; j < t; j++) s.dot(x + j, y, M.eye, k < .2 || k > .85 ? -.4 : -1.4) } }
// One of the old one's fingers: three bones with a gap at each joint, bent over what it grips, and the claw at its end stuck in flesh
const finger = (s, p, w) => { for (let i = 0; i < 3; i++) s.line([p[i], p[i + 1]], [w + 2.6 - i * .5, w + 2.2 - i * .6], M.dark); s.dot(p[1][0] - 2, p[1][1] - 2, M.dark, 0, 5, 5)
  for (let i = 0; i < 3; i++) { const [a, b] = [p[i], p[i + 1]], g = i === 2 ? 0 : 1.2 / Math.hypot(b[0] - a[0], b[1] - a[1]), q = [mix(a[0], b[0], g), mix(a[1], b[1], g)], r = [mix(a[0], b[0], 1 - g), mix(a[1], b[1], 1 - g)], v = w - i * .5; s.line([q, r], i === 2 ? [v, .7] : [v + .4, v - .7], M.claw, {lift: .4}); s.line([[q[0], q[1] - v * .3], [r[0], r[1] - (i === 2 ? 0 : v * .3)]], 1, M.claw, {lift: 2.8}) }
  const [x, y] = p[3]; for (const j of [0, 1, 2, 3]) s.dot(x, y + 1 + j, M.eye, j === 3 ? .6 : -.8); s.dot(x + 1, y + 1, M.eye, -1) }
// far: how many dots the pieces still have to go, 1 as in the last picture, 0 home. light: how bright the stone is. X, Y: where its foot stands
export function arise({far = 1, light = 1, lit = 1, X = 40, Y = 194, front = 0, gun = null} = {}) {
  const s = new Sheet(132, 196, 0, 0), red = lit > .1 ? [M.ember, l => l + .6 + 1.2 * lit] : [M.eye, l => l], o = {lit, a: 1, b: 1, face: "scream"}, part = (...only) => great({...o, only}); if (front) return s
  const wood = part("wood"), bone = part("bone"), stone = part("stone"), all = () => true
  // the last of the blood climbs up the shaft in drops, longer the faster they are, and all of them want to the stone
  for (const [x, y, l] of [[-8, 14, 3], [7, 24, 4], [-9, 38, 5], [10, 47, 5], [-7, 56, 4], [22, 74, 6], [-24, 70, 5]]) { for (let j = 0; j < l * far; j++) s.dot(X + x * (1 - .1 * j / l), Y - y - j, M.eye, j > l - 2 ? 0 : -1); s.dot(X + x + 1, Y - y - l + 1, M.eye, -1) }
  // the wing first, it's behind everything and still hangs in its strings
  const wing = great({...o, wide: -.35, only: ["wing"]}); piece(s, wing, X, Y, all, -5 * far, 5 * far)
  // the bone: one piece after the other round the stone, each a little further from home than the one before
  const turn = (x, y) => (Math.atan2(y + 148, -x) / Math.PI * 180 + 450) % 360, STEP = 27
  for (let i = 12; i >= 0; i--) { const mid = (i + .5) * STEP, a = (mid - 90) * Math.PI / 180, d = far * (2 + .5 * Math.max(0, i)); piece(s, bone, X, Y, (x, y) => { const t = turn(x, y); return t >= i * STEP + 2.2 * far && t < (i + 1) * STEP - 2.2 * far }, -Math.cos(a) * d, Math.sin(a) * d) }
  if (gun) gun(s, X + DRUM[0], Y + DRUM[1])
  // the wood under and over his fist: joints that don't sit in each other yet
  piece(s, wood, X, Y, (x, y) => y > -84, 0, 0)          // the shaft is whole already, it grew first
  // the light shoots out of the mouth of the gun, and out of it the stone is made: its two halves come from both sides and shut on it
  piece(s, far > .05 ? great({...o, tear: far, only: ["halves"]}) : stone, X, Y - 2 * far, all, 0, 0, 1)
  // the two halves of the head shut round the barrel and lie over it, the old one's brow over its mouth. The old one's fingers go right round it and hook into the other's face
  const dead = part("dead"), live = part("live"), L = [-8 * far, 4 * far], D = [6 * far, -5 * far]
  for (const [y, k] of [[-118, 3], [-107, 4], [-96, 3]]) if (far > .2) sinew(s, [X - 4 + L[0], Y + y - 2], [X + 2 + D[0], Y + y + D[1]], k * far)
  piece(s, live, X, Y, all, ...L, 2); piece(s, dead, X, Y, all, ...D, 2)
  if (far > .05) { const F = (x, y) => [X + 6 + x + D[0], Y - 131 + y + D[1]], T = (x, y) => [X + 6 - x + L[0], Y - 131 + y + L[1]]; for (const [a, b, up, down, w] of [[[4, 5], [13, 2], 5, 1, 3.4], [[2, 14.6], [8, 19.6], 4, 1, 3.4], [[3, 26], [8, 36], 4, 2, 3]]) { const f = F(...a), t = T(...b), at = (k, h) => [mix(f[0], t[0], k), mix(f[1], t[1], k) - h]; finger(s, [f, at(.36, up), at(.76, up * .8 - down * .4), t], w) } }
  return s
}
