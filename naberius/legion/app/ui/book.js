// The spell book on his knees: old, big, wrong. Dark, burnt pages, written full to the edge, red ink that glows and crawls.
// It is our own book. The signs in it are redrawn from the Goetia of 1904.
import {MAT as M, Sheet, grain, soft, cloud, smooth} from "./paint.js"
import {MARKS} from "./marks.js"
export const BOOK = {far: -67, near: -38, half: 43, farHalf: 34}
// What stands on a page, as many dots as it has blocks in the picture: 0 nothing, 1 black writing, 2 red ink, 3 bright red. Eight pages, then again.
export const PW = 38, PH = 27; const pages = new Map()
export function page(n) {
  n = ((n % 8) + 8) % 8; if (pages.has(n)) return pages.get(n)
  const a = new Uint8Array(PW * PH), put = (x, y, v) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < PW - 1 && y < PH - 1) a[y * PW + x] = v }, line = (p, v) => { for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 1.4)); for (let k = 0; k <= m; k++) put(ax + (bx - ax) * k / m, ay + (by - ay) * k / m, v) } }
  const ring = (cx, cy, r, v, ry = r) => { for (let i = 0; i < 90; i++) { const t = i / 45 * Math.PI; put(cx + r * Math.cos(t), cy + ry * Math.sin(t), v) } }, clear = (cx, cy, r) => { for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) if (Math.hypot(x - cx, y - cy) < r) a[y * PW + x] = 0 }
  for (let y = 2; y < PH - 1; y += 2) for (let x = 2; x < PW - 2; x++) if (grain(Math.floor((x + 3 * grain(y, n)) / 4), y + n * 13) > .22 && grain(x, y + n * 71) > .16) put(x, y, grain(Math.floor(x / 7), y * 3 + n) > .86 ? 2 : 1)      // writing, to the very edge
  const sign = (rows, x, y, v) => rows.forEach((r, j) => [...r].forEach((c, i) => c !== "." && put(x + i, y + j, c === "#" ? v : 2)))
  const kind = n % 4
  if (kind === 0) { clear(19, 13, 13.6); ring(19, 13, 12.6, 3); sign(MARKS[n ? "thor" : "go"].blocks, 11, 5, 3); for (let i = 0; i < 16; i++) { const t = i / 8 * Math.PI; put(19 + 15 * Math.cos(t), 13 + 15 * Math.sin(t), 2) } }          // a sign in its double ring
  if (kind === 1) { clear(8, 6, 6); sign(["#####", "#.#.#", "#####", ".#.#.", "##.##"], 4, 3, 3); clear(26, 17, 8); ring(26, 17, 7, 2, 4.6); ring(26, 17, 3, 3); put(26, 17, 3); put(26, 16, 3); put(26, 18, 3); for (const d of [-1, 0, 1]) line([[26 + d * 4, 11], [26 + d * 6, 8]], 2) }      // an eye that looks back
  if (kind === 2) { clear(19, 12, 12); line([[19, 1], [32, 22], [6, 22], [19, 1]], 3); line([[19, 5], [28, 20], [10, 20], [19, 5]], 2); ring(19, 15, 3.4, 3) }                         // the triangle of the art, one and not two: two of them are a star that belongs to somebody else
  if (kind === 3) { clear(19, 13, 11); for (const [y, w] of [[4, 1], [5, 2], [6, 2], [7, 1], [8, 2], [9, 3], [10, 3], [11, 3], [12, 2], [13, 2], [14, 3], [15, 3], [16, 2], [17, 1], [18, 1], [19, 0], [20, 0]]) for (let x = -w; x <= w; x++) put(19 + x, y, y === 5 && Math.abs(x) === 1 ? 0 : 3); for (let i = 0; i < 4; i++) for (const d of [-1, 1]) line([[19 + d * 3, 8 + i * 3], [19 + d * (7 + i % 2), 5 + i * 3], [19 + d * (10 - i), 10 + i * 4]], 2) }      // a thing with too many legs
  for (let i = 0; i < 9; i++) { const x = 3 + 32 * grain(i, n + 3), y = 3 + 21 * grain(n + 5, i); put(x, y, 2); if (i % 2) { put(x + 1, y, 2); put(x, y + 1, 2) } }      // spots
  pages.set(n, a); return a
}
// Where a point of a page lies. u: 0 at the spine to 1 at the edge, v: 0 far to 1 near. turn: 0 lies on the right, 1 on the left.
const spot = (u, v, turn, high = 0) => {
  const half = BOOK.farHalf + (BOOK.half - BOOK.farHalf) * v, y = BOOK.far + (BOOK.near - BOOK.far) * Math.pow(v, .92), hill = 5.4 * Math.sin(Math.PI * Math.min(1, u * 1.02) * .82) * (1 - .15 * v), a = turn * Math.PI
  if (turn <= 0 || turn >= 1) return [(turn ? -1 : 1) * u * half, y - hill - high + 2.6 * u * u]
  const bend = .55 * Math.sin(u * Math.PI) * Math.sin(a), t = a - bend, r = u * half; return [r * Math.cos(t), y - Math.abs(r * Math.sin(t)) * .78 - hill * Math.abs(Math.cos(a)) - high]
}
// Draws a page by walking over its paper, so what stands on it bends with it.
function lay(s, n, turn, high) {
  const a = page(n), at = new Map(), left = turn > .5
  for (let j = 0; j < PH * 5; j++) for (let i = 0; i < PW * 5; i++) {
    const u = (i + .5) / PW / 5, v = (j + .5) / PH / 5, px = Math.floor((left ? 1 - u : u) * PW), py = Math.floor(v * PH), e = Math.min(PW - 1 - Math.floor(u * PW), py, PH - 1 - py); if (e < 1 && grain(px + n * 3, py) > .66) continue          // worn edges
    const [x, y] = spot(u, v, turn, high), X = Math.floor(x + s.ox), Y = Math.floor(y + s.oy), ink = a[py * PW + px], k = X + Y * s.w, was = at.get(k); if (was) { was[6 + ink]++; continue }
    const slope = turn > 0 && turn < 1 ? Math.cos(turn * Math.PI) : Math.cos(Math.PI * u * .82) * (left ? 1 : -1)
    const d = [X, Y, slope, (e < 1 ? -1 : 0) + 1.6 * (cloud(u * 5 + n, v * 5, 2) - .5) - (u < .06 ? 1.4 : 0), 0, 0, 0, 0, 0, 0]; d[6 + ink]++; at.set(k, d)
  }
  for (const [X, Y, slope, lift, , , none, black, red, lit] of at.values()) { const all = none + black + red + lit; if (lit > all * .38) s.put(X, Y, M.glyph, 0, 0, 1.6); else if (red + lit > all * .4) s.put(X, Y, M.glyph, 0, 0, -.6); else black > all * .45 ? s.put(X, Y, M.glyph, 0, 0, -1.9) : s.put(X, Y, M.page, slope * .6, -.45, lift) }
}
const metal = (s, x, y, dx, dy) => { s.poly([[x, y], [x + dx * 7, y], [x + dx * 4.4, y + dy * 2.4], [x + dx * 2, y + dy * 4.4], [x, y + dy * 6]], M.gold, {puff: 2, lift: .2}); s.dot(x + dx * 2, y + dy * 1.4, M.gold, 2) }
// The open book. n: which page is open. turning: 0 none, up to 1 a page that goes from right to left.
export function open({n = 0, turning = 0} = {}) {
  const s = new Sheet(110, 100, 55, 90)
  const {far, near, half, farHalf} = BOOK
  s.group(() => {                                        // the cover sticks out under the pages
    s.poly([[-farHalf - 3, far + 1], [-3, far - 2], [3, far - 2], [farHalf + 3, far + 1], [half + 4, near + 5], [3, near + 3], [-3, near + 3], [-half - 4, near + 5]], M.tome, {puff: 3, bump: (x, y) => .5 * soft(x * .8, y * .8)})
    for (const d of [-1, 1]) metal(s, d * (half + 4), near + 5.4, -d, -1)
    s.poly([[-3.4, near], [3.4, near], [2.6, near + 5], [-2.6, near + 5]], M.gold, {puff: 2, lift: -.6})
  })
  for (let i = 3; i >= 0; i--) for (const d of [-1, 1]) { const p = []; for (let k = 0; k <= 12; k++) { const [x, y] = spot(k / 12, 1, d < 0 ? 1 : 0, -i); p.push([x, y]) } s.line(p, 1.2, M.page, {lift: i % 2 ? -.4 : 1.6}) }       // the edges of all the pages below
  lay(s, 2 * n, 1, 0); lay(s, 2 * n + 3, 0, 0); if (turning <= 0) lay(s, 2 * n + 1, 0, .6)
  if (turning > 0 && turning < 1) lay(s, turning < .5 ? 2 * n + 1 : 2 * n + 2, Math.max(.03, Math.min(.97, turning)), .6)
  s.line([[0, far - 1], [0, near + 1]], 1, M.dark, {lift: -1})
  return s
}
// Shutting it: the left half goes over. k 0 to 1. After that: shut().
export function closing({n = 0, k = 0} = {}) {
  const s = new Sheet(110, 110, 55, 116), {far, near, half, farHalf} = BOOK, t = 1 - k, a = t * Math.PI, c = Math.cos(a), h = Math.sin(a)
  s.group(() => { s.poly([[-2, far - 2], [farHalf + 3, far + 1], [half + 4, near + 5], [-2, near + 3]], M.tome, {puff: 3}); metal(s, half + 4, near + 5.4, -1, -1) })
  for (let i = 5; i >= 0; i--) { const p = []; for (let q = 0; q <= 12; q++) p.push(spot(q / 12, 1, 0, -i)); s.line(p, 1.2, M.page, {lift: i % 2 ? -.4 : 1.6}) }
  lay(s, 2 * n + 1, 0, 0)
  const lift = (x, y, g = 0) => [x * c, y - x * h * .8 - g], th = 4 * Math.min(1, h * 2 + .2)
  s.group(() => {                                        // the flying half: inside with pages, outside with the cover
    const P = [lift(0, far - 1), lift(farHalf + 2, far + 1), lift(half + 3, near + 4), lift(0, near + 3)]
    s.poly(P.map(([x, y]) => [x + (c > 0 ? 0 : -1), y]), M.tome, {puff: 3}); if (c < .1) { s.poly([lift(1, far + 1, 1), lift(farHalf - 1, far + 2, 1), lift(half - 1, near + 1, 1), lift(1, near, 1)], M.page, {puff: 6, lift: .6}); for (let i = 0; i < 6; i++) s.line([lift(4, far + 4 + i * 4, 1), lift(farHalf - 4 + i, far + 4 + i * 4, 1)], 1, i % 2 ? M.glyph : M.page, {lift: i % 2 ? -.6 : -1}) }
    s.line([lift(half + 3, near + 4), lift(farHalf + 2, far + 1)], th, M.page, {lift: .8}); s.line([lift(half + 3, near + 4, c > 0 ? 2 : -2), lift(farHalf + 2, far + 1, c > 0 ? 2 : -2)], 1.6, M.tome, {lift: .6})
  })
  return s
}
export function shut() {
  const s = new Sheet(110, 100, 55, 90), {far, near} = BOOK, l = -24, r = 25, T = 9
  s.group(() => {
    s.poly([[l + 3, far + 4], [r - 3, far + 4], [r + 1, near - 3 + T], [l - 1, near - 3 + T]], M.tome, {puff: 3})
    for (let y = near - 4; y < near - 5 + T; y++) s.line([[l + 1, y + .5], [r - 1, y + .5]], 1, M.page, {lift: y % 2 ? 3 : -.6, tone: x => (grain(Math.floor(x / 5), y) > .72 ? -1.6 : 0)})
    s.poly([[l + 3, far + 2], [r - 3, far + 2], [r + 1, near - 5], [l - 1, near - 5]], M.tome, {puff: 4, lift: .5, tilt: [0, -.4], tone: (x, y) => (soft(x * .3, y * .5) > .66 ? 1 : 0)})
    s.line([[l - 1, near - 4], [r + 1, near - 4]], 2, M.tome, {lift: 1.4}); s.line([[l - 1, near - 3 + T], [r + 1, near - 3 + T]], 2, M.tome, {lift: .8})
    for (const [x, y, a, b] of [[l + 3, far + 2, 1, 1], [r - 3, far + 2, -1, 1], [l - 1, near - 5, 1, -1], [r + 1, near - 5, -1, -1]]) metal(s, x, y, a, b)
    const cx = .5, cy = (far + near) / 2 - 1, ring = []; for (let i = 0; i <= 40; i++) { const a = i / 20 * Math.PI; ring.push([cx + 13 * Math.cos(a), cy + 7.6 * Math.sin(a)]) } s.line(ring, 1.2, M.gold, {lift: -.2}); for (const q of MARKS.seere.strokes) s.line(q.map(([x, y]) => [cx + x * 13, cy + y * 7.8]), .8, M.gold, {lift: -2.4})
    s.poly([[-3, near - 7], [4, near - 7], [4, near - 3 + T], [-3, near - 3 + T]], M.gold, {puff: 2}); s.dot(0, near - 1, M.dark, 0, 1, 3)      // the clasp
  })
  return s
}
