// Somebody looks through to another device, and he opens the wall for them: on his feet, the ring on his finger, the sword grown out of the bat, and the blow that splits the picture. When it begins and what ends it is in opening.js, here is only what he does
import {OX, OY, foot, at, flap, between, soft, splits} from "./change.js"
import {KEY, finer, mixed} from "./beast.js"
import {ringAt} from "./naberius.js"
import {poses} from "./cut.js"
import {stands as ready, takes} from "./rise.js"
import {stands, HITS} from "./blow.js"
import {grows} from "./grows.js"
import {Life} from "./room-life.js"
import {draw} from "./scene.js"
const PLANT = [-78, 7], UP = 8, LOOKS = 12, STILL = 8          // UP: from this picture of the blow on the sword goes up. LOOKS: before it does he looks at us for so many pictures. STILL: so many before the blow what lies behind the picture is put up (opening.js)
// From his chair onto his feet. The staff becomes the ring as fast as it becomes the staff again when somebody calls him (snaps in change.js), and the dark that carries him from one place to the other has him for half a second. made: the sword is made already, and he comes out of the dark with it over his heads
export function* gathers(me, made = false) {
  const {s} = me, staff = foot(KEY.stands, [OX, OY]), claw = foot(KEY.claw, [OX, OY]), above = foot(KEY.dives, [OX, OY - 26]), r = ringAt(s.armL), ring = [-Math.abs(r.x), r.y - (s.up || 0)], small = {...at(finer(KEY.flies), ring), size: .62, tilt: 14}
  let i = 0; const show = (pose, under = false) => { s.beast = {pose, x: OX, y: OY, under, t: i, id: "a" + i}; i++ }; me.up = true; me.hush("left", "mid", "right", "armR"); me.stop("stone"); s.breath = 0; Object.assign(s.stone, {s0: 1, s1: 1, s2: 1, s3: .6, s4: .6})
  const dark = {k: .1, foot: PLANT, heat: 1, inside: true}, climbs = k => { s.seals = [dark]; dark.k = Math.min(1.2, .2 + k * 1.2); s.grown = Math.round(24 * k) / 24; s.flame = i & 3; s.pale = 1 + .6 * k }
  s.gone_staff = true; me.onSound?.("splinter"); me.onFeel?.("tap"); s.left.look = s.mid.look = -1; s.mid.read = 0; show({...claw, tilt: claw.tilt + .5}, true); yield 2; show(Object.assign(between(staff, {...claw, hard: 1.02}, .62, {}, soft), {hard: .85, heal: 1, bone: 1}), true); yield 2; show({...staff, hard: .3, crack: 1, bone: 1, heal: 1}, true); splits(me, OX, -40, 6, .5); yield 1
  me.onSound?.("wings", made ? .55 : 1); me.onSound?.("dark", made ? .3 : 1); climbs(.15); show(flap(above, .9, 1.1)); yield 1; const mid = mixed(small, above, .55); mid.way = mid.way.map(([x, y]) => [x, y - 10]); mid.size = 1; climbs(.35); show(flap(mid, .55, .8)); yield 1; climbs(.55); show(flap(small, -.4, -.7)); yield 1
  s.beast = null; s.band = {lit: 1, crack: 3}; for (const k of [.75, .92, 1]) { climbs(k); yield 1 } me.onFeel?.("thud"); yield 1
  const falls = function* (n) { for (let i = 0; i <= n; i++) { s.grown = Math.round(24 * (1 - i / n)) / 24; s.flame = i >> 1 & 3; dark.heat = 1 - i / n; s.pale = 1.6 - .6 * i / n; yield i } }
  if (made) { s.lash = null; poses(me, 0); stands(s, 12); me.onSound?.("claws", .6); yield 2; for (const i of falls(5)) { if (i === 2) breathless(me); yield 1 } Object.assign(s, {seals: null, grown: 0, pale: 1, wind: 0}); return }
  // behind the dark he comes up out of his knees, and stands
  s.lash = null; poses(me, 0); ready(me); for (const d of [12, 6, 2]) { s.up = 24 - d; s.stands = d / 12; yield 1 } s.up = 24; s.stands = 0; for (const i of falls(8)) { s.band = {lit: 1 - .85 * i / 8, crack: 3}; yield 1 }
  Object.assign(s, {seals: null, grown: 0, pale: 1, wind: 0})
}
// Half a second before the blow the cave holds its breath, and one hears only the blade in the air
const breathless = me => { me.s.holds = true; me.onSound?.("wings", 0); me.onSound?.("dark", 0); me.onSound?.("falls") }          // 0 breaks off what still sounds: his breath is really held
// The blow, picture by picture (blow.js). It rages in his fist; his other hand closes under the first, and he looks at us. Up over his heads with it, and the whole cave holds its breath. Then it comes down the middle. s.split: how far the picture is split (eaten.js), 0 is the moment in which his blade is through, and with that he has done it: the rest is a picture that falls apart. s.holds: the fires are to be silent. from: he has it in both hands already
export function* blow(me, from = 0) {
  const {s} = me; me.hush("left", "mid", "right", "armR")
  for (let n = from; n <= HITS; n++) {
    if (n === 1) me.onSound?.("cloth"); if (n === 5) { me.onSound?.("claws", .8); me.onFeel?.("tap") } if (n === UP) me.onSound?.("cloth"); if (n === HITS - 12) breathless(me); if (n === HITS) me.onFeel?.("thud")
    stands(s, n); if (n >= HITS - STILL) s.split = n - HITS; yield 1; if (n === UP - 1) for (let i = 0; i < LOOKS; i++) { stands(s, n); s.mid.lid = Math.min(.5, .2 + i * .06); s.left.jaw = i > 3 ? .2 : 0; yield 1 }
  }
}
// The same moment, on: the room without him, and nothing on the floor that says he's gone. He stands before the picture and isn't split with it (opening.js)
export const bare = ({s}, on) => { s.away = s.bare = on; if (on) s.victim = null; else stands(s, s.split + HITS) }
export function* whole(me) { yield* gathers(me); yield* grows(me, yield* takes(me)); yield* blow(me) }
// He has done it already not long ago: he comes out of the dark with the finished sword over his heads, and it comes down
export function* short(me) { yield* gathers(me, true); yield* blow(me, 12) }
// What it needs is painted while he reads: a life of its own does it all once, without a screen. Kept is only what takes long, the rest is drawn when it comes. One bite after each yield. brief: only the short one
const DEAR = 5, ITS = /grows|large|between|victim/, ROOM = /^(near[\d.]*)?(hang|toes|fl|spark|wax|stone|chair|skull|feet|falls|all)/, NOTHING = {w: 1, h: 1, ox: 0, oy: 0, data: new Uint8Array(4), more: {heart: [0, 0]}}
export function* paints(stage, brief) {
  const l = new Life(7, {born: true}), act = l.run((brief ? short : whole)(l)), todo = [], seen = new Set(), part = (key, make, once) => { if (!seen.has(key) && (ITS.test(key) || !once) && !ROOM.test(key) && !stage.needs(key)) todo.push([key, make]); seen.add(key); return NOTHING }, dry = {part, drawn: part, start() {}, dot() {}, sprite() {}, finish() {}}
  while (!act.over) { l.step(); if (act.over) break; draw(dry, l.state); yield; while (todo.length) { const [key, make] = todo.shift(), t = performance.now(), sheet = make(); if (performance.now() - t > DEAR) { stage.needs(key); stage.drawn(key, () => sheet) } yield } }
}
