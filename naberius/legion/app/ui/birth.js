// How the staff comes to be. On every fresh start it's an old stick with four strips of paper, and one of the flock gives itself for it.
import {P, ease, way, lerp, clamp} from "./play.js"
import {MAT as M} from "./paint.js"
import {GROWN} from "./room-life.js"
const TURN = Math.PI * 2, X = -80, Y = -99          // where a bat's body sits when the point has gone through it
export function* born(me, b) {
  const {s} = me, f = s.staff, l = s.left, r = me.rand; me.stop("bat" + b.i); me.stop("left"); Object.assign(l, {lid: .5, x: 5, y: -4, tip: -10, ear: 0, look: 0})
  yield* me.stirs(b); yield* me.drop(b)
  // one turn round the stick, close by, looking at it; behind it once, then up over the point
  const x0 = b.x, y0 = b.y, go = way([[x0, y0], ...(x0 > -20 ? [[lerp(x0, X, .34), Y - 58], [lerp(x0, X, .7), Y - 52]] : []), [X + (x0 > X ? 21 : -4), Y - 10], [X + 3, Y + 20], [X - 24, Y + 6], [X - 13, Y - 18], [X + 15, Y - 28], [X + 9, Y - 44], [X, Y - 48]]), n = 40 + Math.round(Math.abs(x0 - X) / 12)
  me.run((function* () { yield Math.round(n * .3); l.ear = .5; yield 5; l.ear = -.6; yield 12; l.ear = 0 })())          // it passes close by his ear. He doesn't look up
  for (let i = 1; i <= n; i++) { const k = ease.both(i / n) * .35 + i / n * .65, [a, e] = go(k), dx = a - b.x; b.phase += TURN / (k > .84 ? 5 : 7); b.x = a; b.y = e; b.under = k > .52 && k < .76; b.tilt = k > .88 ? 0 : clamp(dx * 5, -32, 32); b.look = k > .3 && k < .8 ? Math.sign(X - a) : 0; yield 1 }
  b.under = false; b.x = X; b.tilt = 0; b.look = 0; b.phase = 0; for (const [y, p] of [[-49, 5.6], [-50, 5.1], [-51, 4.7]]) { b.y = Y + y; b.phase = p; yield 2 }          // it stops in the air. Wings down
  b.y = Y - 50; b.phase = 0; b.wide = true; yield 1; for (const y of [-47, -42, -34, -23, -9]) { b.y = Y + y; b.phase = y < -40 ? .8 : 1.5; b.fold = y < -40 ? 0 : .14; yield 1 }
  // the hit. The stick answers: two points to the side, one back past the middle, still
  me.held = true; b.mode = "given"; Object.assign(f, {bat: true, hit: .4, sag: 0, m: 0, down: .012, blink: 0, mouth: .5, nick: 0, fly: [.6, .4, .5, .7], stir: 0, bend: 2}); me.stop("draught"); me.onSound?.("thud")
  for (let i = 0; i < 9; i++) me.puff(X + 6 * (r() - .5), Y - 6, {vx: 1.8 * (r() - .5), vy: -.8 * r(), life: 10 + Math.floor(8 * r()), m: M.bone, lift: -2, fade: .2}); for (let i = 0; i < 12; i++) me.puff(-86 + 5 * (r() - .5), 6, {vx: 2.6 * (r() - .5), vy: -.7 - .9 * r(), g: .06, floor: 199, life: 14 + Math.floor(16 * r()), m: M.bone, lift: -1.4, fade: .12}); yield 1
  f.hit = 1; f.fly = [1, 1, 1, 1]; l.ear = .9; s.right.ear = .9; yield 2; f.bend = 0; yield 1; f.bend = -1; yield 2; f.bend = 0
  me.run((function* () { yield 14; const near = me.flock.filter(o => o !== b && o.mode === "hang").sort(() => r() - .5).slice(0, 4); for (const o of near) { me.run((function* () { o.nod = 1; yield 3; o.nod = 0; o.wake = .5; yield 5; o.wake = 1; yield me.between(40, 90); o.wake = .5; yield 6; o.wake = 0 })()); yield me.between(4, 14) } })())          // the others have seen it
  // The papers come down like paper: each has its own beat and its own beginning. The last one hangs when the blood sets out
  const sinks = [[2, 13, 3], [5, 8, 0], [3, 11, 6], [4, 9, 2]].map(([beat, n, late], i) => me.run((function* () { yield 1 + late; for (let k = 1; k <= n; k++) { f.fly = f.fly.map((v, j) => (j === i ? Math.max(0, 1 - (k / n) ** 1.3) : v)); yield beat } })()))
  yield 13; me.run((function* () { for (const [v, n] of [[.08, 2], [.24, 2], [.5, 2], [.78, 2], [1, 2], [1.05, 3], [.98, 3], [1, 1]]) { f.sag = Math.min(1, v); f.blink = v > .3 ? 1 : .6; f.mouth = Math.max(0, .5 - v); yield n } l.ear = 0; s.right.ear = 0 })())
  // and he, ten points from it? One eye goes over there, for half a second, and back to the book
  me.run((function* () { yield 7; l.look = -2; l.lid = 0; yield 12; l.look = 0; l.lid = .5 })())
  yield* me.until(...sinks); me.held = false
  for (let i = 1; i <= 30; i++) { f.down = .02 + .98 * (i / 30) ** 1.15; yield 1 } f.down = 1; yield 6
  yield* cracks(me, f); me.run((function* () { for (const y of [-5, -4, -5, -4]) { l.y = y; yield 3 } })())          // his nose, once
  yield 2                                                                            // nothing moves at all, until the first bead lets go
  s.right.ear = 0; for (let i = 1; i <= 42; i++) { f.up = (i / 42) ** 1.5; if (i === 34) me.run(sets(me), "sets"); yield 1 } f.up = 1; yield* me.until(...me.acts.filter(a => a.name === "sets"))
  Object.assign(f, GROWN); l.tip = -10; me.run(me.dozing(), "left"); me.run(me.draught(), "draught")
}
// Bones don't flow, they crack: a jerk, and it holds; a jerk, and it holds. His left arm, his right arm, the head, the leg that swings over, the other one; then the talons shoot out, hold, and bend
function* cracks(me, f) {
  Object.assign(f, {mL: 0, mR: 0, sL: 0, sR: 0, mH: 0, mF: 0, mB: 0, mN: 0}); const jerk = function* (goal, rest, side = 0) {
    const from = {}; for (const k in goal) from[k] = f[k]; for (const k in goal) f[k] = lerp(from[k], goal[k], .5); f.bend = side; me.onSound?.("crack"); yield 1; Object.assign(f, goal); yield 1; f.bend = 0; yield rest }
  yield* jerk({mL: .14, mR: .14, mH: .14, mF: .14, mB: .14}, 5); yield* jerk({mL: 1, sL: .5}, 6, -1); yield* jerk({mR: 1, sR: .5, sL: .66}, 5, 1); yield* jerk({mH: 1, sL: .8, sR: .66}, 6)
  yield* jerk({mF: 1, sR: .8, sL: .9}, 5, -1); yield* jerk({mB: 1, sL: 1, sR: .9}, 4, 1); yield* jerk({mN: .5, sR: 1}, 6); for (const v of [.6, .74, .9, 1]) { f.mN = v; yield 1 } f.m = 1
}
// Drops in the air, one ball. Then it goes hard: the first edges break out of the round shape, the cracks run, and in that moment every talon twitches. The first light bleeds out of them
function* sets(me) {
  const {staff: f, stone: c, left: l} = me.s; for (let i = 1; i <= 22; i++) { c.k = .55 * i / 22; c.turn += .02; yield 1 } for (let i = 0; i < 7; i++) { c.turn += .02; c.up = i > 3 ? 1 : 0; yield 1 }
  c.k = .7; me.onSound?.("crack"); yield 3; c.k = .88; f.close = 1; me.onSound?.("set"); l.ear = .8; me.run((function* () { yield 6; l.ear = 0 })()); yield 2; c.k = 1; for (const i of [0, 1, 2, 3, 4]) c["s" + i] = .34; yield 1; f.close = .4; yield 2; f.close = .7; yield 3
  yield* me.bleed([0, 1, 2, 3, 4], 9, 10, 18); f.close = 0; me.run(me.alive(34), "stone")
}
