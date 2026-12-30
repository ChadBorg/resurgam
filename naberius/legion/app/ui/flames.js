// The small flames on the candles, as real ones behave: the foot stays on the wick and the whole drop leans from there, the tip comes last. Calm it only breathes.
// In a draught it leans, gets long and thin, ducks, comes back past its middle and settles. Every flame has a weight, a size and a mood of its own, and feels the air where it stands.
import {MAT as M, Sheet, grain, soft} from "./paint.js"
import {GROUPS, gust} from "./candles.js"
// How a flame stands on its wick: a drop, widest a third of the way up, that comes to a point at both ends. 1 is the edge, 4 the core. Real ones side by side are never the same, so there are four:
// calm and slender, leaning to the right, leaning to the left, and a low broad one that nearly drowns in its own wax. The foot is the last row and stands on the wick
const FORMS = {
  1: ["..1..|..2..|.243.|.343.|.343.|..3..", "...1.|..23.|.243.|.343.|.343.|..3..", ".1...|.23..|.342.|.343.|.343.|..3..", "..1..|.232.|.343.|.343."],          // the small ones, as they stand on thin candles: two whole rows at their widest, else they're crosses
  2: ["...1...|...2...|...3...|..232..|..343..|.23432.|.24442.|.24442.|..343..", "....1..|....2..|...32..|..233..|..344..|.24442.|.24442.|.24443.|..343..", "..1....|..2....|..23...|..332..|..443..|.24442.|.24442.|.34442.|..343..", "...1...|..23...|..343..|.24442.|..343.."]}          // on the thick ones, and wherever the letter's colour burns
// Ducked, two to four rows high: it sits on its wick, broad at the foot. Pressed together from the tall ones it would be a cross
const DUCKED = {1: [".232.|.343.", "..2..|.343.|.343."], 2: ["..232..|.24442.", "...2...|..343..|.24442.", "...1...|..23...|.24442.|.24442."]}
for (const k in FORMS) { FORMS[k] = FORMS[k].map(t => t.split("|")); DUCKED[k] = DUCKED[k].map(t => t.split("|")) }
// The same one lower or longer: its foot and its tip stay, what's between them is pressed together or drawn out
const tall = (r, n) => Array.from({length: n}, (_, j) => r[n < 2 ? 0 : Math.round(j * (r.length - 1) / (n - 1))])
export const LEAST = 2, MOST = {1: 8, 2: 12}, REST = {1: 5, 2: 9}
// How long a gust still swings after it's over. How much of what the flames do one sees in the light; what a leaning flame loses; how far the light goes along with it; how much it may change in a moment
const BACK = 40, GAIN = 1.1, LOST = .5, WIDE = 2.7, SLOW = .011
const VALUE = {1: -1, 2: .8, 3: 2, 4: 4}
// size: 1 or 2. high: how many points. tip: how far it leans at the top, in points; the foot doesn't move. torn: its tip has just come off and goes up by itself. own: it burns in the letter's colour
// form: which of the four it is. lick: the fire flows: a bulge wanders up, from the foot to the tip; which row it's in, counted from the foot, below 0 on the left side
export function burning({size, high, tip = 0, torn = 0, lick = 0, own = false, form = 0}) {
  const s = new Sheet(33, 18, 16, 17), n = Math.max(LEAST, form === 3 ? Math.round(high * (size > 1 ? .56 : .8)) : high), against = form === 1 && tip < 0 || form === 2 && tip > 0, rows = DUCKED[size][n - 2] || tall(FORMS[size][against ? 0 : form], n)          // pushed against its own lean it stands up first, or it would get a kink
  const mid = rows[0].length >> 1, m = own ? M.ember : M.flame, d = Math.sign(tip), at = j => Math.round(tip * Math.pow(j / (n - 1), 1.35)); let was = 0
  for (let j = 0; j < n; j++) {
    const x = at(j), r = rows[n - 1 - j], gap = Math.abs(x - was) - 1, cells = [...r].map((c, i) => [i - mid + x, c]).filter(([, c]) => c !== "."); was = x
    if (Math.abs(lick) === j && j) { if (size < 2) { const c = cells[lick < 0 ? 0 : cells.length - 1]; c[1] = "3" } else { if (lick < 0) cells.unshift([cells[0][0] - 1, "1"]); else cells.push([cells[cells.length - 1][0] + 1, "1"]); const c = lick < 0 ? cells[1] : cells[cells.length - 2]; if (c[1] === "1") c[1] = "2" } }          // a small one only gets lighter at that side: a dot more would make a star of it
    if (gap > 0) { const back = d > 0 ? cells[0] : cells[cells.length - 1]; for (let i = 1; i <= gap; i++) cells.push([back[0] - d * i, back[1]]) }          // lying flat: a row reaches back to the one below it
    for (const [i, c] of cells) s.put(i + 16, 17 - j, m, 0, 0, VALUE[c])
  }
  if (torn) { const x = at(n - 1) + Math.round(d * torn * .6); s.put(x + 16, 17 - n - torn, m, 0, 0, torn > 2 ? -2.5 : -1); if (torn === 1) s.put(x + 16, 17 - n - torn - 1, m, 0, 0, -1.6) }
  return s
}
// A candle that burns in another room, seen through a tear: on a ledge, in its own old wax, one run from its rim over the edge. px(x, y, material, light) lays a point, 0,0 is the middle of the ledge's upper row.
// Air is drawn through the hole, so this flame is never quite calm: four drawings, and it always leans the same way. The wax in the eight steps, as the row candle has it: the wall is as red as itself there, so it stands out by being dark
const THERE = [{high: 5}, {high: 6, form: 1}, {high: 5, tip: 1}, {high: 5, tip: 1, form: 1}]
const STONE = [".###################..", ".hhhhhhhhhhhhhhhhhhh..", ".fffffffffffffffffff..", "...mddddddddddddddmm..", ".....mm.mmmmmmmm.mm...", ".......m..mmm.m......."], LIT = {h: 1.2, f: -.9, d: -2.5, m: -1}, MELTED = [".7....", ".76..67", ".766776", ".665665", ".654654", ".643542", ".543431", ".543321", ".533211", ".532111", "4532111", "45422112", "354433233", ".55", ".54", ".4", "65", "54", ".3"].map(r => [...r])
export function ledge(px, beat, own) {
  STONE.forEach((r, y) => [...r].forEach((c, x) => { if (c !== ".") px(x - 10, y, M.rock, y ? LIT[c] : 10.5 - Math.abs(x - 9.5) * .75) }))          // the stone it stands on: its edge lit from above, its front in half shade, and its shadow on the wall, that goes away downwards
  const f = burning({size: 1, own, ...THERE[beat % 4]}); MELTED.forEach((r, j) => r.forEach((v, i) => { if (v !== ".") px(i - 4, j - 12, M.cwax, (v - 5.2) * 2.2) })); px(0, -12, M.dark, -2)
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const i = (y * f.w + x) * 4; if (f.data[i + 3]) px(x - f.ox, y - f.oy - 12, f.data[i], (f.data[i + 3] - 128) / 16) }
}
// In calm air a real flame stands for seconds, only its tip wanders, by less than one of these points (reference/candles, F5). So most of the time nothing changes here: only what's beyond the edge counts
const beyond = (v, edge) => Math.sign(v) * Math.max(0, Math.abs(v) - edge)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ramp = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v) }
// How a flame stands when nobody has moved the air yet
// Which form each has: beside each other never the same, and more of them lean to the left, for the air of the cave goes that way
const FORM = [[1, 0, 2, 1, 0], [2, 0, 1, 2, 3], [2, 0], [0, 2], [2, 0, 1], [0, 2, 1], [0, 3], [2, 0], [0]]
const born = (i, k, h, w) => { const seed = i * 7 + k, size = w > 5 && h > 12 ? 2 : 1; return {seed, size, form: FORM[i][k], high: REST[size], tip: 0, torn: 0, lick: 0, spark: false} }
export const still = GROUPS(0, 0).map((g, i) => g.list.map(([, , h, w], k) => born(i, k, h, w)))
// The light of a group when nobody has moved the air yet: how bright, and how far it has wandered to the side and up
export const calm = still.map(() => ({k: 1, x: 0, y: 0}))
export class Air {
  // cx, gy: as in GROUPS. rand: a dice of its own, so that nothing else in the cave changes because of a flame
  constructor(cx, gy, rand) {
    this.n = 0; this.rand = rand; this.cx = cx; this.gy = gy; this.gusts = []; this.next = this.after(3, 7); this.were = new Map(); this.paths = {}; this.glow = calm.map(g => ({...g}))
    this.flames = GROUPS(cx, gy).map((g, i) => g.list.map(([dx, dy, h, w], k) => { const f = born(i, k, h, w), r = n => grain(f.seed + 11, n); return {...f, x: g.x + dx, y: g.y + dy - h - 3, big: f.size, own: .92 + .2 * r(3), pace: .75 + .6 * r(5), mood: .7 + .7 * r(9), lean: 0, vLean: 0, h: 1, vH: 0, was: 0, wait: Math.round(40 * r(13)), side: r(15) < .5 ? -1 : 1} }))
  }
  after(a, b) { return this.n + Math.round(24 * (a + (b - a) * this.rand())) }
  // Air that comes from x and goes one way (dir -1 or 1), or from a point in all directions (dir 0). k: how strong, long: how many moments it blows, fast: points in a moment, far: how far it gets
  blows({x, y = 0, dir = 0, k = .6, long = 12, fast = 7, far = 400}) { this.gusts.push({x, y, dir, k, long, fast, far, from: this.n}) }
  // What a flame feels now, from -1.5 to 1.5: 1 lays it down
  feels(f) {
    let a = 0; for (const g of this.gusts) {
      const dx = f.x - g.x, d = g.dir ? dx * g.dir : Math.hypot(dx, f.y - g.y); if (d < 0 || d > g.far) continue; const mine = grain(f.seed * 13 + 5, g.from), u = this.n - g.from - d / g.fast - 9 * grain(f.seed + 3, g.from); if (u < 0 || u > g.long + BACK) continue
      // It isn't the same for any two of them: one in nine goes the other way, one in seven hardly notices. And when it's over they all swing to the other side, and only stand up from there slowly
      const way = g.k > 1 ? 1 : mine < .11 ? -.6 : mine < .25 ? .3 : 1; a -= .34 * g.k * Math.abs(way) * (g.dir || Math.sign(dx) || 1) * ramp((u - g.long - 3) / 8) * (1 - ramp((u - g.long - 13) / 27)) * (1 - .55 * d / g.far)
      a += way * g.k * (g.dir || Math.sign(dx) || 1) * ramp(u / 4) * (1 - ramp((u - g.long) / 11)) * (1 - .55 * d / g.far) * (.76 + .24 * Math.sin(this.n * 1.05 + f.seed * 2.1) + .3 * (soft(this.n * .3, f.seed * 9.7) - .5)) }
    return a
  }
  // life: the cave. Whoever flies past, slams or breathes there moves the air
  step(life) {
    const n = ++this.n, s = life.s, groups = this.flames; this.gusts = this.gusts.filter(g => n - g.from < g.long + BACK + 10 + g.far / g.fast)
    if (n >= this.next) { this.next = this.after(6, 15); const small = this.rand() < .4, dir = this.rand() < .5 ? -1 : 1; if (!life.held && !life.asleep) this.blows(small ? {x: this.cx + (this.rand() - .5) * 190, y: this.gy - 20 - 40 * this.rand(), k: .55 + .25 * this.rand(), far: 70, fast: 4, long: 8 + 8 * this.rand()} : {x: dir > 0 ? this.cx - 135 : this.cx + 135, dir, k: .55 + .38 * this.rand(), long: 9 + 16 * this.rand(), fast: 5 + 4 * this.rand(), far: 330}) }
    if (s.tear && !this.tore) this.blows({x: this.cx + s.tear.x, y: this.gy + s.tear.y, k: 1, long: 9, fast: 8, far: 230}); this.tore = !!s.tear
    const wings = []; for (const b of life.flock) { if (b.mode !== "fly") { this.were.delete(b.i); continue } const x = this.cx + b.x, y = this.gy + b.y, w = this.were.get(b.i); if (w) wings.push([x, y, clamp((x - w[0]) * .17, -1.1, 1.1), Math.abs(y - w[1]) * .05]); this.were.set(b.i, [x, y]) }
    // Whoever walks through the cave takes the air along, and so does his staff when it goes by itself: the flames he has passed lean after him, one after the other
    for (const [who, x, y] of [["goer", s.goer?.x, (s.goer?.y ?? -27) - 14], ["staff", s.staffX, (s.staffY ?? 0) - 30]]) { const path = this.paths[who] ||= []; if (x == null) { path.length = 0; continue } path.push([this.cx + x, this.gy + y]); if (path.length > 9) path.shift(); const [a, b] = path[0], v = path.length > 3 ? (path[path.length - 1][0] - a) / (path.length - 1) : 0; if (Math.abs(v) > .2) wings.push([a, b, clamp(v * .55, -.8, .8), 0]) }
    groups.forEach((g, i) => { const own = (s.tint && s.tint[i] || 0) > .5, push = s.draught && s.draught[i] || 0; for (const f of g) {
      let a = this.feels(f) + Math.sign(push) * (Math.abs(push) > 1.5 ? .95 : .42 * Math.abs(push)), spark = false, low = false; f.gust = null
      for (const [x, y, vx, vy] of wings) { const d = Math.hypot(f.x - x, (f.y - y) * 1.2); if (d < 44) a += (vx + Math.sign(f.x - x) * vy) * (1 - d / 44) }
      const w = s.wicks && s.wicks[i + "," + g.indexOf(f)]; f.out = w === "out"; const [bx, by] = s.blow || [-9, -60], b = s.wind >= 0 ? gust(s.wind, f.x - this.cx - bx, f.y + 3 - this.gy - by, f.seed) : null
      if (b) { f.gust = b; spark = b.spark && (b.light < .3 || f.spark); low = !!b.low; if (b.light < .75 && !low) a = Math.sign(b.lean) * (Math.abs(b.lean) > 1 ? 1.4 : .7); else a += .3 * b.lean }
      if (w === "spark") spark = true; if (w === "low") low = true; if (f.out) { f.h = f.vH = 0; f.high = 0; continue } this.one(f, clamp(a, -1.5, 1.5), own ? 2 : f.big, spark, low, w === "tall" ? 1.35 : 1)          // wicks: what he does to a single one, see about.js
    } this.shines(g, this.glow[i]) })
  }
  // Something bursts at x, y: in this very moment they all lie flat away from it, low, and then they have to find back by themselves. What they give is gone at once, and comes back as slowly as ever
  bursts(x, y) { for (const g of this.flames) for (const f of g) { const d = f.x - x, k = ramp(1.3 - Math.hypot(d, f.y - y) / 520); f.lean = (Math.sign(d) || 1) * (.7 + .5 * k); f.vLean = 0; f.h = .62 - .2 * k; f.vH = 0; f.lick = f.torn = 0; f.high = Math.max(LEAST + 1, Math.round(f.h * REST[f.size])); f.tip = Math.round(f.lean * 3.4); f.was = this.n } for (const l of this.glow) l.k = .1 }
  // What a group gives: one sees it on wax, floor and wall. It follows its flames, but slower, as light in a big room does: never a jump. When he slams the book it follows the wind itself, at once
  shines(g, l) {
    const sum = how => g.reduce((a, f) => a + how(f), 0) / g.length
    if (g.some(f => f.gust)) { l.k = sum(f => f.gust ? f.gust.light : 1); l.x = 2 * sum(f => f.gust ? f.gust.lean : 0); l.y = 0; return }
    const lean = sum(f => f.lean), blown = ramp((Math.abs(lean) - .12) / .36), to = 1 + GAIN * (sum(f => f.h / f.own) - 1) * (1 - blown) - LOST * blown, x = clamp(WIDE * sum(f => f.spark ? 0 : f.lean * Math.max(3, f.high - 1) * .92), -14, 14)
    l.k += clamp((to - l.k) * .3, -SLOW, SLOW); l.x += clamp((x - l.x) * .25, -.65, .65); l.y += clamp((sum(f => (f.h - 1) * REST[f.size]) - l.y) * .3, -.5, .5)
  }
  // One flame, one moment: pulled up by its own heat, pushed by the air, and it can't stop at once
  one(f, a, size, spark, low, up = 1) {
    const n = this.n, t = n * f.pace, s = f.seed, hard = Math.abs(a), wander = beyond(soft(t * .045 + s * 31, s * 7.7) - .5, .31) * 3.2 * f.mood, breath = beyond(soft(t * .05 + s * 53 + 400, s * 3.1) - .5, .31) * 2.1 * f.mood + beyond(soft(n * .03 - f.x * .011, 5.5) - .5, .3) * 1.1          // the last: the air of the whole cave, that goes through it like a slow wave
    const goal = a + wander * (1 - .6 * Math.min(1, hard)), tall = up * f.own * (low ? .5 : 1 + breath + .24 * ramp(hard / .4) - .8 * ramp((hard - .45) / .85))
    f.vLean += (goal - f.lean) * .30 - f.vLean * .34; f.lean += f.vLean; f.vH += (tall - f.h) * .20 - f.vH * .36; f.h += f.vH
    if (size !== f.size) { f.h *= REST[f.size] / REST[size]; f.size = size; f.was = 0; f.high = 0 }
    if (spark) { f.h = Math.min(f.h, .3); f.vH = 0 } f.spark = spark
    // to whole points, but only when it has really got there: so it doesn't tremble between two. Point by point, or it would hop; only a hard gust takes it two at once
    const rest = REST[size], v = clamp(f.h * rest, LEAST, MOST[size]), least = hard > .25 || Math.abs(f.vLean) > .05 || Math.abs(f.vH) > .06 ? 2 : 4; if (n - f.was >= least || !f.high) {
      const most = f.high ? hard > .4 ? 2 : 1 : 99, near = (was, to) => was + clamp(Math.round(to) - was, -most, most), high = Math.abs(v - f.high) > .62 ? near(f.high, v) : f.high, go = f.lean * Math.max(3, high - 1) * .92, tip = Math.abs(go - f.tip) > .62 ? near(f.tip, clamp(go, -size * 4, size * 4)) : f.tip; if (high !== f.high || tip !== f.tip) { f.high = high; f.tip = tip; f.was = n } }
    if (--f.wait <= 0) { const from = size > 1 ? 4 : 3; if (!f.lick || Math.abs(f.lick) >= f.high - 1) { if (f.lick) { f.lick = 0; f.side = grain(n, s) < .7 ? -f.side : f.side; f.wait = Math.round((hard > .3 ? 3 : 30 + 130 * grain(n, s + 40)) / f.pace) } else { f.lick = f.high > from ? f.side * from : 0; f.wait = f.lick ? 2 : 6 } } else { f.lick += Math.sign(f.lick); f.wait = 2 } }
    if (f.torn) { if (++f.age % 2 === 0 && ++f.torn > 3) f.torn = 0 } else if (size > 1 && f.h > 1.2 && f.vH < 0 && hard > .3 && n - (f.lost || -99) > 40) { f.torn = 1; f.age = 0; f.lost = n }
  }
}
