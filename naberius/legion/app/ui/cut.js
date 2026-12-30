// He cuts the screen open. The movement itself is in stroke.js, here is what the room does with it: the flames feel the blade, one of them doesn't come back, the bats at the canopy are gone before he has drawn it back
import {stroke, STILL, TIME} from "./stroke.js"
import {CX, GY} from "./scene.js"
import {MAT as M} from "./paint.js"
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
    s.through = n >= STILL && n < 31.4; poses(me, n); yield 1
  }
  const w = me.run((function* () { yield 7; s.wicks["5,1"] = "out"; for (let i = 0; i < 9; i++) { me.puff(73 + .4 * i, -48 - i, {vx: .1, vy: -.6, g: 0, slow: .99, life: 20, m: M.mist, lift: 1 - .2 * i}); yield 3 } })())
  for (let i = 0; i < hold; i++) { s.breath = Math.sin(Math.PI * (i / 26 - .25)) > 0 ? 1 : 0; yield 1 } return w
}
