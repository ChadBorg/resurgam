// Somebody looks through to another device, and he opens the wall for them: on his feet, the ring on his finger, the sword grown out of the bat, and the blow. When it begins and what ends it is in opening.js, here is only what he does
import {OX, OY, foot, at, flap, between, soft, splits} from "./change.js"
import {KEY, finer, mixed} from "./beast.js"
import {ringAt} from "./naberius.js"
import {poses} from "./cut.js"
import {stands as ready, takes} from "./rise.js"
import {grows} from "./grows.js"
import {Life} from "./room-life.js"
import {draw} from "./scene.js"
const PLANT = [-78, 7]
// From his chair onto his feet. The staff becomes the ring as fast as it becomes the staff again when somebody calls him (snaps in change.js), and the dark that carries him from one place to the other has him for half a second
export function* gathers(me) {
  const {s} = me, stands = foot(KEY.stands, [OX, OY]), claw = foot(KEY.claw, [OX, OY]), above = foot(KEY.dives, [OX, OY - 26]), r = ringAt(s.armL), ring = [-Math.abs(r.x), r.y - (s.up || 0)], small = {...at(finer(KEY.flies), ring), size: .62, tilt: 14}
  let i = 0; const show = (pose, under = false) => { s.beast = {pose, x: OX, y: OY, under, t: i, id: "a" + i}; i++ }; me.up = true; me.hush("left", "mid", "right", "armR"); me.stop("stone"); s.breath = 0; Object.assign(s.stone, {s0: 1, s1: 1, s2: 1, s3: .6, s4: .6})
  const dark = {k: .1, foot: PLANT, heat: 1, inside: true}, climbs = k => { s.seals = [dark]; dark.k = Math.min(1.2, .2 + k * 1.2); s.grown = Math.round(24 * k) / 24; s.flame = i & 3; s.pale = 1 + .6 * k }
  s.gone_staff = true; me.onSound?.("splinter"); me.onFeel?.("tap"); s.left.look = s.mid.look = -1; s.mid.read = 0; show({...claw, tilt: claw.tilt + .5}, true); yield 2; show(Object.assign(between(stands, {...claw, hard: 1.02}, .62, {}, soft), {hard: .85, heal: 1, bone: 1}), true); yield 2; show({...stands, hard: .3, crack: 1, bone: 1, heal: 1}, true); splits(me, OX, -40, 6, .5); yield 1
  me.onSound?.("wings"); me.onSound?.("dark"); climbs(.15); show(flap(above, .9, 1.1)); yield 1; const mid = mixed(small, above, .55); mid.way = mid.way.map(([x, y]) => [x, y - 10]); mid.size = 1; climbs(.35); show(flap(mid, .55, .8)); yield 1; climbs(.55); show(flap(small, -.4, -.7)); yield 1
  s.beast = null; s.band = {lit: 1, crack: 3}; for (const k of [.75, .92, 1]) { climbs(k); yield 1 } me.onFeel?.("thud"); yield 1
  // behind the dark he comes up out of his knees, and stands
  s.lash = null; poses(me, 0); ready(me); for (const d of [12, 6, 2]) { s.up = 24 - d; s.stands = d / 12; yield 1 } s.up = 24; s.stands = 0; for (let n = 0; n <= 8; n++) { s.grown = Math.round(24 * (1 - n / 8)) / 24; s.flame = n >> 1 & 3; dark.heat = 1 - n / 8; s.pale = 1.6 - .6 * n / 8; s.band = {lit: 1 - .85 * n / 8, crack: 3}; yield 1 }
  Object.assign(s, {seals: null, grown: 0, pale: 1, wind: 0})
}
// The blow: he looks at it and it rages at him, both hands close round it over his heads, and it comes down the middle. brief: he has seen it already, it only jerks once
export function* blow(me, brief) {
  const {s} = me, still = (view, more = {}) => { Object.assign(s, {victim: {view}, near: null, hem: 0, shift: null}, more) }; me.hush("left", "mid", "right", "armR")
  for (const [view, n] of brief ? [["up", 8], ["strike", 2], ["through", 3]] : [["look", 24], ["up", 10], ["strike", 2], ["through", 3]]) { still(view); if (view === "strike") { me.onSound?.("slices"); me.onFeel?.("thud") } yield n }
}
export function* whole(me) { yield* gathers(me); yield* grows(me, yield* takes(me, true)); yield* blow(me) }
export function* short(me) { yield* gathers(me); yield* blow(me, true) }
// What it needs is painted while he reads: a life of its own does it all once, without a screen. Kept is only what takes long, the rest is drawn when it comes. One bite after each yield. brief: only the short one
const DEAR = 5, ITS = /grows|large|victim/, ROOM = /^(near[\d.]*)?(hang|toes|fl|spark|wax|stone|chair|skull|feet|falls|all)/, NOTHING = {w: 1, h: 1, ox: 0, oy: 0, data: new Uint8Array(4), more: {heart: [0, 0]}}
export function* paints(stage, brief) {
  const l = new Life(7, {born: true}), act = l.run((brief ? short : whole)(l)), todo = [], seen = new Set(), part = (key, make, once) => { if (!seen.has(key) && (ITS.test(key) || !once) && !ROOM.test(key) && !stage.needs(key)) todo.push([key, make]); seen.add(key); return NOTHING }, dry = {part, drawn: part, start() {}, dot() {}, sprite() {}, finish() {}}
  while (!act.over) { l.step(); if (act.over) break; draw(dry, l.state); yield; while (todo.length) { const [key, make] = todo.shift(), t = performance.now(), sheet = make(); if (performance.now() - t > DEAR) { stage.needs(key); stage.drawn(key, () => sheet) } yield } }
}
