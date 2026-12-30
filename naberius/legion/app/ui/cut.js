// He cuts the screen open. The movement itself is in stroke.js, here is what the room does with it: the flames feel the blade, one of them doesn't come back, the bats at the canopy are gone before he has drawn it back
import {stroke, STILL, TIME} from "./stroke.js"
import {CX, GY} from "./scene.js"
import {MAT as M} from "./paint.js"
import {sliced} from "./candles.js"
export const POSED = TIME.length          // so many pictures the movement has, 24 a second
// His pose number n (see TIME in stroke.js). What belongs to his heads besides (their lids, their breath) stays as it is
export function poses(me, n) {
  const {s} = me, {left, mid, right, book, armL, armR, ...o} = stroke(n)
  for (const [h, v] of [[s.left, left], [s.mid, mid], [s.right, right]]) Object.assign(h, v, {lid: 0})
  s.mid.read = 0; Object.assign(s, o, {stands: 0, tails: 0, breath: 0, sag: 0, chest: 0}); s.armL = armL; s.armR = armR; s.book = {...s.book, turning: 0, glow: 0, edge: false, lies: false, none: false, ...book}
}
// One of the flock, away: it lets go, falls a little, catches itself and is out over the upper edge before the sting gets up there
export function* flees(me, b, late) {
  yield late; b.wake = 1; b.push = 2; yield 2; b.push = -1; yield 1; let x = b.r.x, y = b.r.y + 14 - GY, vx = 0, vy = 1.6; Object.assign(b, {mode: "fly", x, y, phase: 0, fold: .6, flip: true, big: b.r.kind === "tiny" ? .4 : .62, tilt: 0, mouth: 1, near: 0, back: true})
  while (x > -150 && y > -226) { yield 1; vx -= .4; vy -= 1.2; x += vx; y += vy; b.x = x; b.y = y; b.phase += 1.7; b.fold = Math.max(0, b.fold - .3); b.tilt = Math.min(14, b.tilt + 3) }
  b.mode = "given"
}
// The candles at the right, where the blade ends: it goes through three of them, and for a breath nothing has happened. Then the tops slip along the cut, one after the other, short, short, long. They stand there upright and shifted, till one sees
// them lean, their heads back to where the blade came from, because their feet slip away under them (measured: reference/sword, "A thing cut through"). The flame goes out in the fall and leaves one thin thread of smoke. The stumps stay dark: a wick doesn't catch fire by itself.
// late: how long after the blade. stands: how long it stands there shifted. from, to: its middle when it lets go and when it lies there. turn: how it lies
const TOPS = [
  {k: 3, late: 3, stands: 2, slip: [[1, 0], [2, 1]], to: [17, 3], turn: -108},
  {k: 1, late: 7, stands: 3, slip: [[1, 1], [2, 1]], to: [-7, 8], turn: -78},
  {k: 2, late: 12, stands: 6, slip: [[1, 0], [2, 1], [3, 1]], to: [8, 7], turn: -88}]
export const SLICE = {line: [-4, -13, .25, .5], only: [1, 2, 3]}
// One thin thread of smoke from where a flame has gone out
function* thread(me, x, y) { for (let i = 0; i < 16; i++) { me.puff(x + 1.4 * Math.sin(i * .55) * Math.min(1, i / 5), y, {vx: .06 * Math.sin(i * .5), vy: -.62, g: 0, slow: .995, life: 26, m: M.mist, lift: 4.4 - .1 * i, fade: .05}); yield 2 } }
function* topples(me, {k, late, stands, slip, to, turn}) {
  const {s} = me, {cut} = s, id = "1," + k, c = sliced(1, k, cut), rest = [(c.l + c.r) / 2, (c.p + c.low(c.mid)) / 2 - .5]; yield late
  for (const [x, y] of slip) { cut.tops[k] = [x, y, 0]; yield 1 }
  const [x0, y0] = slip.at(-1); for (let i = 0; i < stands; i++) { cut.warm[k] = 1 - .5 * i / stands; yield 1 }
  s.wicks[id] = "low"; for (const [dx, dy, lean, n] of [[0, 0, -1, 2], [1, 0, -2, 1], [1, 1, -3, 1]]) { cut.warm[k] = Math.max(0, cut.warm[k] - .17); cut.tops[k] = [x0 + dx, y0 + dy, lean]; yield n }
  // From here it falls: a piece of its own, and one dot a picture faster with every picture
  delete cut.tops[k]; cut.warm[k] = 0; s.wicks[id] = "out"; me.run(thread(me, 86 + c.mid + x0, 14 + c.p + y0 - 2)); const p = {k, x: rest[0] + x0 + 1, y: rest[1] + y0 + 1, turn: -24}, long = Math.ceil(Math.sqrt(2 * (to[1] - p.y) + 1)), from = {...p}, X = 86, Y = 14; cut.down.push(p)
  for (let i = 1; i <= long; i++) { const q = i / long; p.x = from.x + (to[0] - from.x) * q; p.y = Math.min(to[1], from.y + (i * i - 1) / 2 + .5); p.turn = Math.round((from.turn + (turn - from.turn) * q) / 6) * 6; if (i < 4) me.puff(X + p.x - 3 + me.rand(), Y + p.y - (c.low(c.mid) - c.p) / 2, {vx: .1, vy: -.3, g: 0, slow: .96, life: 10 + i, m: M.ember, lift: 1.4 - .5 * i}); yield 1 }
  p.y = to[1]; p.turn = turn; me.onSound?.("wax"); for (let i = 0; i < 4; i++) me.puff(X + p.x - 4 + 8 * me.rand(), Y + p.y + 1, {vx: 1.6 * (me.rand() - .5), vy: -.5 - .6 * me.rand(), g: .12, slow: .95, life: 9 + i, m: M.cwax, lift: -.6, floor: GY + Y + p.y + 3})
  yield 1; p.y -= 1; p.turn = turn + 8; yield 2; p.y += 1; p.turn = turn
}
// The near ones at the canopy are off as soon as it screams, the nearest first: when he raises it, nothing is behind the blade
export function scares(me) { me.flock.filter(b => b.r.x < 0 && b.mode === "hang").sort((a, b) => b.r.x - a.r.x).forEach((b, i) => me.run(flees(me, b, i))) }
export function* cuts(me, {hold = 66} = {}) {
  const {s} = me; me.hush("left", "mid", "right", "armR"); s.wicks = {...s.wicks}
  me.flock.filter(b => b.r.x > 0 && b.mode === "hang").forEach((b, i) => me.run((function* () { yield 5 + 2 * i; b.wake = 1 })()))
  for (const n of TIME) {
    if (n === 3.7) me.onSound?.("cloth"); if (n === 14) me.onSound?.("sings"); if (n === 26) me.onSound?.("slices")
    if (n === 3.7) me.air.blows({x: CX + 90, y: GY - 40, dir: -1, k: .4, long: 7, fast: 24, far: 260})          // drawing it back he takes the air with him
    if (n === STILL - 4) me.air.blows({x: CX + 40, y: GY - 60, dir: 1, k: 2.2, long: 6, fast: 34, far: 190})          // the near ones lie down first, those on the wall a picture later
    if (n === 30.1) s.wicks["5,1"] = "spark"
    if (n === 32) for (let i = 0; i < 6; i++) me.puff(35 + i % 3, 12, {vx: .5 + 1.1 * me.rand(), vy: -1 - 1.4 * me.rand(), g: .22, slow: .97, life: 7 + i, m: M.ember, lift: 2 - .4 * i, floor: GY + 15})          // the point on the stone
    if (n === STILL) { s.cut = {...SLICE, tops: Object.fromEntries(TOPS.map(p => [p.k, [0, 0, 0]])), warm: {}, down: []}; for (const p of TOPS) me.run(topples(me, p)) }
    s.through = n >= STILL && n < 31.4; poses(me, n); yield 1
  }
  const w = me.run((function* () { yield 7; s.wicks["5,1"] = "out"; for (let i = 0; i < 9; i++) { me.puff(73 + .4 * i, -48 - i, {vx: .1, vy: -.6, g: 0, slow: .99, life: 20, m: M.mist, lift: 1 - .2 * i}); yield 3 } })())
  // He stands still, but he's alive: his shoulders go up and down, slowly, by one dot. And one eye, that of the third head, goes down with the last candle. Then he knows what he has done
  me.run((function* () { const {right} = s, tip = right.tip; yield TOPS[2].late + 14 - (POSED - TIME.indexOf(STILL)); for (const k of [.3, .7, 1, 1]) { right.look = -1; right.tip = tip + 6 * k; yield 2 } yield 16; for (const k of [.6, .3, 0]) { right.tip = tip + 6 * k; yield 2 } right.look = 0 })())
  for (let i = 0; i < hold; i++) { s.breath = Math.sin(Math.PI * (i / 26 - .25)) > 0 ? 1 : 0; yield 1 } return w
}
