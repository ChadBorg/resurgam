// The small things: candles, the book and its pages, letters and wax.
import {Art, rgb, mix, clamp, step, blend, cloud, ridge, soft, grain, cells, curve, round, dice} from "./brush.mjs"
import {K, full, box, oval, long, wax, paper, leather, brass, gold, braid, horn, bone} from "./stuff.mjs"
import {scroll} from "./chair.mjs"
import {MARKS} from "../ui/marks.js"
// A candle: 0,0 is where it stands, the wick is at [lean, -h]. No two are alike: each has run in its own way.
export function candle({h = 120, w = 13, seed = 1, lean = 0, pool = 1.5, out = false} = {}) {
  const r = dice(seed), W = Math.max(60, w * 5.2 + Math.abs(lean) * 2), s = new Art(Math.ceil(W * 2), h + 60, W, h + 34), at = t => lean * t * t, side = y => w * (1 + .1 * soft(y * .05, seed) + .22 * step(-h * .35, 0, y)), skin = (x, y) => wax(x, y, Math.exp(-Math.max(0, y + h) / 24))
  const lump = (x, y, a, b, z) => s.shape(curve(oval(x, y, a, b, 12).map(([X, Y]) => [X + 3 * (r() - .5) * a / 14, Y + 1.6 * (r() - .5)]), 6, true), {edge: 1, high: (X, Y, d) => z + round(d, Math.min(a, b)) * .8, look: skin})
  lump(-w * .3, 5, w * pool * 1.3, 8 + w * .16, 2); lump(w * .5, 8, w * pool, 7 + w * .12, 6)
  const l = [], q = []; for (let i = 0; i <= 14; i++) { const t = i / 14, y = -h * t, x = at(t), k = side(y); l.push([x - k + 1.4 * (r() - .5), y]); q.push([x + k + 1.4 * (r() - .5), y + (i === 14 ? 3 * (r() - .5) : 0)]) }
  s.shape([...curve(l, 4), ...curve(q.reverse(), 4)], {edge: 1, high: (x, y) => { const t = clamp(-y / h), k = side(y) + 1; return 10 + 1.05 * k * Math.sqrt(Math.max(0, 1 - Math.pow((x - at(t)) / k, 2))) + 1.6 * cloud(x * .12, y * .03, 3, seed) }, look: skin})
  // what has run down: some stop halfway in a drop
  const n = 4 + Math.floor(r() * 5); for (let i = 0; i < n; i++) { const o = (i + .5) / n * 2 - 1 + .3 * (r() - .5), end = Math.min(1.02, .16 + 1.1 * r() * r()), wd = (.13 + .12 * r()) * w, p = []; for (let k = 0; k <= 12; k++) { const t = 1 - k / 12 * end; p.push([at(t) + o * side(-h * t) * (.88 + .1 * (1 - t)), -h * t + 1]) } s.stroke(curve(p, 4), t => wd * (.72 + .3 * soft(t * 6, i)) * (t > .8 ? 1 + 2.4 * Math.sin((t - .8) * 5 * Math.PI / 1.6) * .28 : 1), {set: true, base: (t, x) => 9 + w * Math.sqrt(Math.max(0, 1 - o * o * .92)), add: wd * 1.25, look: (t, u, x, y) => skin(x, y)}) }
  // the hollow at the top, molten and bright
  s.shape(oval(lean, -h, w * .94, w * .3), {edge: 1, high: (x, y, d) => 12 + w - 3 * step(0, 3, d), look: (x, y, d) => ({c: blend(K.x1, rgb("ff7a50"), out ? .1 : .35 + .5 * step(0, 4, d)), g: .92, t: .9, e: out ? 0 : .12 * step(0, 3, d)})})
  s.stroke(curve([[lean, -h + 1], [lean + .6, -h - 5], [lean + 2.6, -h - 10]], 6), [1.5, 1.3, 1.1], {set: true, base: 14 + w, add: 1.4, look: t => ({c: blend(rgb("050304"), rgb("ff6a20"), out ? 0 : step(.7, 1, t)), g: .1, e: out ? 0 : .7 * step(.75, 1, t)})}); s.hollow([[2, .35], [7, .35]]); return s
}
export const CANDLES = [[150, 15, 1, 3, 1.5], [112, 14, 2, -4, 1.7], [84, 16, 3, 2, 1.8], [62, 13, 4, 0, 2.1], [128, 12, 5, 6, 1.4], [46, 17, 6, 0, 2], [96, 12, 7, -2, 1.6], [30, 15, 8, 0, 2.4], [170, 16, 9, -5, 1.4], [16, 18, 10, 0, 2.6]]
export const lit = ({n}) => { const [h, w, seed, lean, pool] = CANDLES[n]; return candle({h, w, seed, lean, pool, out: n === 9}) }
