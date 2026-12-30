// How the grand staff comes together round a gun: the last picture before it's whole. Every piece already stands turned the right way and only has to go home, as the bones of a skull that was taken apart for teaching.
// The gun belongs to somebody else: only its grip (0,0: the middle of his fist), its mouth and its drum are known here, and it comes as a drawing
import {MAT as M, Sheet} from "./paint.js"
import {great} from "./great.js"
const mix = (a, b, k) => a + (b - a) * k
export const GRIP = [1, -62], GUN = {mouth: 86, drum: [25, 14], hinge: 40}          // where his fist lies on the staff; along the barrel from the grip, and the drum's distance from the barrel's line
// One piece of a finished part, moved off its place. Where it was cut its marrow shows
const piece = (to, from, X, Y, test, dx, dy) => {
  const {w, h, ox, oy, data} = from, has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 0, mine = (x, y) => has(x, y) && test(x - ox, y - oy)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!mine(x, y)) continue; const i = (y * w + x) * 4, tx = Math.round(X + x - ox + dx) + to.ox, ty = Math.round(Y + y - oy + dy) + to.oy; if (tx < 0 || ty < 0 || tx >= to.w || ty >= to.h) continue
    const cut = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => has(x + a, y + b) && !mine(x + a, y + b)), k = (ty * to.w + tx) * 4; if (cut) { to.data[k] = M.eye; to.data[k + 1] = to.data[k + 2] = 128; to.data[k + 3] = 128 - 16 } else to.data.set(data.subarray(i, i + 4), k) }
}
// A sinew from one piece to the next, thick where it holds and thin between, with its own slack
const sinew = (s, a, b, slack = 2, w = 2) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); for (let i = 0; i <= n; i++) { const k = i / n, x = mix(a[0], b[0], k), y = mix(a[1], b[1], k) + slack * Math.sin(Math.PI * k), t = Math.abs(k - .5) > .32 ? w : 1; for (let j = 0; j < t; j++) s.dot(x + j, y, M.eye, k < .2 || k > .85 ? -.4 : -1.4) } }
// Stands in until the real one comes: only a barrel, a drum and light on their edges
const blank = (s, X, Y) => { const box = (x0, y0, x1, y1, m, l) => s.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], m, {flat: true, lift: l})
  s.group(() => { box(X - 9, Y - 98, X + 9, Y - 40, M.iron, -1.6); box(X - 9, Y - 98, X - 4, Y - 40, M.iron, -.2) }, M.rim, 0); for (const y of [-92, -78, -64]) box(X - 1, Y + y, X + 5, Y + y + 10, M.dark, 0)
  s.group(() => { box(X - 14, Y - 40, X + 9, Y - 16, M.iron, -1.4); box(X - 14, Y - 40, X - 8, Y - 16, M.iron, 0) }, M.rim, 0); for (const y of [-34, -26]) box(X - 14, Y + y, X + 9, Y + y + 1, M.dark, 0); box(X - 10, Y - 101, X + 10, Y - 97, M.iron, .6) }
// far: how many dots the pieces still have to go, 1 as in the last picture, 0 home. light: how bright the stone is. X, Y: where its foot stands
export function arise({far = 1, light = 1, lit = 1, X = 44, Y = 194, front = 0, gun = blank} = {}) {
  const s = new Sheet(132, 196, 0, 0), red = lit > .1 ? [M.ember, l => l + .6 + 1.2 * lit] : [M.eye, l => l], o = {lit, a: 1, b: 1, face: "scream"}, part = (...only) => great({...o, only}); if (front) return s
  const cx = X + 1, cy = Y - 148, wood = part("wood"), bone = part("bone"), stone = part("stone"), all = () => true
  // blood climbs out of the puddle, broad at the foot, thin at the end, and all of it points at the stone
  for (const [x, h, d] of [[-13, 26, 6], [-7, 44, 5], [7, 38, -4], [14, 20, -8]]) for (let y = 0; y < h; y += .5) { const k = y / h, w = 3.4 * Math.pow(1 - k, 2) + .5; for (let a = -w; a <= w; a += .5) s.dot(X + x + d * k * k + a, Y - y, M.eye, a < -w * .3 ? -.6 : -1.8) }
  // the wing first, it's behind everything and still hangs in its strings
  const wing = great({...o, wide: -.35, only: ["wing"]}); piece(s, wing, X, Y, all, -5 * far, 5 * far)
  // the bone: one piece after the other round the stone, each a little further from home than the one before
  const turn = (x, y) => (Math.atan2(y + 148, -x) / Math.PI * 180 + 450) % 360, STEP = 27
  for (let i = 12; i >= 0; i--) { const mid = (i + .5) * STEP, a = (mid - 90) * Math.PI / 180, d = far * (3 + .7 * Math.max(0, i)); piece(s, bone, X, Y, (x, y) => { const t = turn(x, y); return t >= i * STEP + 2.2 * far && t < (i + 1) * STEP - 2.2 * far }, -Math.cos(a) * d, Math.sin(a) * d) }
  gun(s, X + 1, Y + GRIP[1] + 6)
  // the wood under and over his fist: joints that don't sit in each other yet
  for (const [y0, y1, dx, dy] of [[-104, -84, 4, -2], [-84, -50, 0, 0], [-50, -39, -4, 1], [-38, -27, 5, 0], [-26, -14, -5, 0], [-14, 9, 3, 0]]) { piece(s, wood, X, Y, (x, y) => y >= y0 + (dx ? 1.6 * far : 0) && y < y1 - (dx ? 1.6 * far : 0), dx * far, dy * far); if (dx && far > .2) { sinew(s, [X - 3 + dx, Y + y0 + 3], [X - 2, Y + y0 - 3], 0); sinew(s, [X + 3 + dx, Y + y0 + 3], [X + 3 - dx * .6, Y + y0 - 3], 0) } }
  // the light in the mouth of the gun, and the stone's splinters flying in round it
  for (let y = -26; y < 26; y++) for (let x = -20; x < 20; x++) { const v = Math.abs(x) * 1.5 + Math.abs(y) * .72, d = v / (4 + 12 * light * (.5 + .5 * far)); if (d < 1) s.dot(cx + x, cy + y, red[0], red[1](d < .4 ? 3 : d < .66 ? 1.4 : d < .84 ? 0 : -1.4)) }
  for (let i = 0; i < 6; i++) { const a = (i * 60 + 28) * Math.PI / 180, d = far * (i % 2 ? 5.5 : 4); piece(s, stone, X, Y, (x, y) => { const t = ((Math.atan2(y + 146, x - 2) / Math.PI * 180 + 360) % 360 - i * 60 + 360) % 360; return t > 3 * far && t < 60 - 3 * far }, Math.cos(a) * d, Math.sin(a) * d) }
  // the two halves of the head close round the barrel
  const dead = part("dead"), live = part("live"); for (const [y, k] of [[-126, 0], [-120, 2], [-112, -1], [-104, 2], [-97, 0]]) if (far > .2) sinew(s, [X - 6 - 9 * far, Y + y + 3], [X + 6 + 8 * far, Y + y], k * 1.4)
  piece(s, live, X, Y, all, -10 * far, 3 * far); piece(s, dead, X, Y, all, 9 * far, -2 * far)
  return s
}
