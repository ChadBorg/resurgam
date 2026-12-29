// The letter every file travels as: old thick paper with worn edges, closed with a drop of wax.
// letter(count) gives its points once worked out: [x, y, material, lift, nx, ny, when]. when says how far in the fire has to be to take one.
import {MAT as M, F, grain, soft, cloud} from "./paint.js"
import {MARKS} from "./marks.js"
const W = 95, H = 67, done = new Map()
export function letter(count = 1) {
  const n = Math.min(4, Math.max(1, count)); if (done.has(n)) return done.get(n)
  const top = new Map(), cx = W / 2, cy = 34, put = (x, y, m, l, nx = 0, ny = 0, late = 0) => { x = Math.round(x); y = Math.round(y); top.set(x + 9999 * y, [x, y, m, l, nx, ny, late]) }
  // worn edges: nibbled, one corner gone, a tear at the top
  const worn = (x, y) => { const e = Math.min(x, y, W - 1 - x, H - 1 - y), k = cloud(x * .09 + 3, y * .09, 2), c = Math.hypot(Math.min(x, W - 1 - x), Math.min(y, H - 1 - y)); return e < 0 || e < 1.4 && k > .5 || e < 3 && k > .64 || e < 5 && k > .8 || c < 3 + 4 * grain(x > cx ? 1 : 0, y > cy ? 1 : 0) || Math.abs(x - 22 - .4 * y) < 1.1 && y < 6 }
  const off = (n - 1) * 5
  for (let s = n - 1; s > 0; s--) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (worn(W - 1 - x, y)) continue; const X = x + s * 5 - off / 2, Y = y - s * 5 + off / 2, edge = worn(W - 2 - x, y) || worn(W - x, y) || worn(W - 1 - x, y - 1) || worn(W - 1 - x, y + 1); if (y < 9 || x > W - 11) put(X, Y, M.sheet, edge ? -3 : -1.2 - .3 * s, 0, -.2) }
  const flap = x => 4 + (1 - Math.abs(x + .5 - cx) / cx) * 38 - 2.4 * Math.exp(-Math.pow((x + .5 - cx) / 5, 2)), low = x => H - 5 - (1 - Math.abs(x + .5 - cx) / cx) * 27          // the flap over the back, and the folds below it
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (worn(x, y)) continue; const f = flap(x), l = low(x), up = y < f, edge = worn(x - 1, y) || worn(x + 1, y) || worn(x, y - 1) || worn(x, y + 1), nearEdge = worn(x - 3, y) || worn(x + 3, y) || worn(x, y - 3) || worn(x, y + 3), age = cloud(x * .06, y * .06 + 9, 3), spot = cloud(x * .13 + 20, y * .13, 2)
    let lift = (age > .6 ? .7 : age < .4 ? -.8 : 0) + (up ? .5 : 0), nx = 0, ny = up ? -.35 : .1
    if (soft(x * .5 + 3, y * 1.4) > .86) lift -= .7                                                       // the fibres of the paper
    if (Math.abs(y - f) < 1) { lift = up ? 1.8 : -3; ny = up ? .3 : 0 } else if (y > f && y < f + 4.6) lift -= 1.4                       // the flap's edge catches the light, and lies in its own shade
    else if (!up && Math.abs(y - l) < .8) lift = -2; else if (!up && y > l && y < l + 1.6) lift = 1.4; else if (!up && y > l) lift += .2
    if (!up && y < l) { nx = x < cx ? .3 : -.3; lift -= .5 }
    // a line drawn round the flap in faded ink, with small rings where it bends, as on the seals
    const d = f - y; if (up && d > 5 && d < 6.2 && y > 5) { put(x, y, M.ink, -.6, nx, ny); continue }
    if (edge) lift = -2.4 - (grain(x >> 1, y >> 1) > .5 ? .8 : 0); else if (nearEdge) lift -= .9; if (spot > .74) lift -= 1.1; else if (spot > .7) lift -= 2          // stains, darker at their rim
    put(x - off / 2, y + off / 2, M.sheet, lift, nx, ny)
  }
  if (n > 1) for (let y = -2; y <= H + 1; y++) for (const x of [21, 71]) for (let q = 0; q < 3; q++) put(x + q - off / 2, y + off / 2 - (y < 7 ? off / 2 : 0), M.cwax, (y + q) % 4 < 2 ? .6 : -1.6)          // a bundle is tied with red string
  // the wax, pressed with the seal of the one who carries things
  const wx = Math.round(cx - off / 2), wy = Math.round(cy + 8 + off / 2), r = a => 16.2 + 1.5 * Math.sin(a * 3 + 1) + 1.2 * Math.sin(a * 5 + 2.2) + .7 * Math.sin(a * 9), press = new Set()
  for (const q of MARKS.seere.strokes) for (let i = 1; i < q.length; i++) { const [ax, ay] = q[i - 1], [bx, by] = q[i], m = Math.ceil(Math.hypot(bx - ax, by - ay) * 24) + 1; for (let k = 0; k <= m; k++) press.add(Math.round((ax + (bx - ax) * k / m) * 13.4) + 99 * Math.round((ay + (by - ay) * k / m) * 13.4)) }
  for (let y = -21; y <= 28; y++) for (let x = -21; x <= 21; x++) {
    const a = Math.atan2(y, x), d = Math.hypot(x, y), R = r(a), run = Math.abs(x - 7) < 2.6 && y > 0 && y < 21 || Math.hypot(x - 7, y - 21) < 3.7; if (d > R + 1.4 && !run) continue                                             // one drop has run down
    if (d > R && !run) { put(wx + x, wy + y, M.sheet, -3, 0, 0, 1); continue }
    const rim = d > 13, side = (x + y * 1.2) / (d || 1), on = press.has(x + 99 * y)
    let lift = rim ? (side < -.5 ? 1.2 : side > .7 ? -1.6 : 0) : d > 11.8 ? (side > 0 ? 1 : -1.6) : on ? 1 : press.has(x - 1 + 99 * (y - 1)) ? -1.6 : -.4; if (run && d > R - 1) lift = x < 6 ? 1.2 : x > 8 ? -1.6 : 0
    if (Math.hypot(x + 9, y + 11) < 1.9 || Math.hypot(x + 12.4, y + 7) < 1) lift = 3; put(wx + x, wy + y, M.wax, lift, 0, 0, 1)
  }
  const how = ([x, y, , , , , late]) => { const u = x + off / 2, v = y - off / 2 + (n > 1 ? 3 : 0), e = Math.min(u, W - 1 - u, (v + 5) * 1.25, (H - 1 - v) * 1.4); return e + 20 * (cloud(x * .07 + 5, y * .07, 2) - .5) + 3 * soft(x * .4, y * .4) + (late ? 90 + (y - wy) * -1.4 : 0) }
  const all = [...top.values()]; for (const d of all) d[6] = how(d)
  const out = {w: W, h: H, dots: all, order: all.map(d => d[6]).sort((a, b) => a - b), whole: all.length}; done.set(n, out); return out
}
