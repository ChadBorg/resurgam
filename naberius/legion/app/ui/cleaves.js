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
import {shadows} from "./about.js"
const PLANT = [-78, 7], UP = 8, LOOKS = 12, STILL = 8          // UP: from this picture of the blow on the sword goes up. LOOKS: before it does he looks at us for so many pictures. STILL: so many before the blow what lies behind the picture is put up (opening.js)
// From his chair onto his feet. The staff becomes the ring as fast as it becomes the staff again when somebody calls him (snaps in change.js), and the dark that carries him from one place to the other has him for half a second. made: the sword is made already, and he comes out of the dark with it over his heads
export function* gathers(me, made = false) {
  const {s} = me, staff = foot(KEY.stands, [OX, OY]), claw = foot(KEY.claw, [OX, OY]), above = foot(KEY.dives, [OX, OY - 26]), r = ringAt(s.armL), ring = [-Math.abs(r.x), r.y - (s.up || 0)], small = {...at(finer(KEY.flies), ring), size: .62, tilt: 14}
  let i = 0; const show = (pose, under = false) => { s.beast = {pose, x: OX, y: OY, under, t: i, id: "a" + i}; i++ }; me.up = true; me.hush("left", "mid", "right", "armR"); me.stop("stone"); s.breath = 0; Object.assign(s.stone, {s0: 1, s1: 1, s2: 1, s3: .6, s4: .6})
  const dark = {k: .1, foot: PLANT, heat: 1, inside: true}, climbs = k => { s.seals = [dark]; dark.k = Math.min(1.2, .2 + k * 1.2); s.grown = Math.round(24 * k) / 24; s.flame = i & 3; s.pale = 1 + .6 * k }
  s.gone_staff = true; me.onSound?.("splinter", made ? .7 : 1); me.onFeel?.("tap"); s.left.look = s.mid.look = -1; s.mid.read = 0; show({...claw, tilt: claw.tilt + .5}, true); yield 2; show(Object.assign(between(staff, {...claw, hard: 1.02}, .62, {}, soft), {hard: .85, heal: 1, bone: 1}), true); yield 2; show({...staff, hard: .3, crack: 1, bone: 1, heal: 1}, true); splits(me, OX, -40, 6, .5); yield 1
  me.onSound?.("wings", made ? .55 : 1); me.onSound?.("dark", made ? .3 : 1); climbs(.15); show(flap(above, .9, 1.1)); yield 1; const mid = mixed(small, above, .55); mid.way = mid.way.map(([x, y]) => [x, y - 10]); mid.size = 1; climbs(.35); show(flap(mid, .55, .8)); yield 1; climbs(.55); show(flap(small, -.4, -.7)); yield 1
  s.beast = null; s.band = {lit: 1, crack: 3}; for (const k of made ? [.8, 1] : [.75, .92, 1]) { climbs(k); yield 1 } me.onFeel?.("thud"); if (!made) yield 1; else for (const k of [.4, .75]) { s.band = null; s.book = {...s.book, glow: 0}; s.poured = k; yield 1 }          // he sinks into the seal, and beside it he comes up again
  const falls = function* (n) { for (let i = 0; i <= n; i++) { s.grown = Math.round(24 * (1 - i / n)) / 24; s.flame = i >> 1 & 3; dark.heat = 1 - i / n; s.pale = 1.6 - .6 * i / n; yield i } }
  if (made) { s.lash = null; poses(me, 0); stands(s, 14); for (const k of [.7, .35]) { s.poured = k; yield 1 } s.poured = null; me.onSound?.("claws", .5); yield 1; breathless(me); for (const _ of falls(5)) yield 1; Object.assign(s, {seals: null, grown: 0, pale: 1, wind: 0}); return }
  // behind the dark he comes up out of his knees, and stands
  s.lash = null; poses(me, 0); ready(me); for (const d of [12, 6, 2]) { s.up = 24 - d; s.stands = d / 12; yield 1 } s.up = 24; s.stands = 0; for (const i of falls(8)) { s.band = {lit: 1 - .85 * i / 8, crack: 3}; yield 1 }
  Object.assign(s, {seals: null, grown: 0, pale: 1, wind: 0})
}
// Before the blow the cave holds its breath: its fires go out, and what still sounds breaks off (0). The last quarter of a second before the blow is really silent, and only in its second half one hears the blade come through the air (AIR). Out of that silence it falls. In the short form the wood and his claws still sound then, so they break off, too
const AIR = 3, breathless = me => { me.s.holds = true; me.onSound?.("wings", 0); me.onSound?.("dark", 0) }
// The blow, picture by picture (blow.js). While the sword goes up a gust runs over the candles (wind). In the short form the blade glows as it lands: dark in between it would flash. It rages in his fist; his other hand closes under the first, and he looks at us. Up over his heads with it, and the whole cave holds its breath. Then it comes down the middle. s.split: how far the picture is split (eaten.js), 0 is the moment in which his blade is through, and with that he has done it: the rest is a picture that falls apart. s.holds: the fires are to be silent. from: he has it in both hands already
export function* blow(me, from = 0, brief = false) {
  const {s} = me, T = brief ? SHORT : LONG; me.hush("left", "mid", "right", "armR")
  for (let n = from; n <= HITS; n++) {
    if (n === 1) me.onSound?.("cloth", .56); if (n === 5) { me.onSound?.("claws", .39); me.onFeel?.("tap") } if (n === UP + 6) me.onSound?.("cloth", 0); if (brief && n === UP + 7) { me.onSound?.("splinter", 0); me.onSound?.("claws", 0) } if (n === HITS - AIR) me.onSound?.("falls", .7); if (!brief && n === HITS - 9) s.wind = 0; if (n === HITS) me.onFeel?.("thud")
    stands(s, n, brief && n === HITS ? 1 / 3 : 0); if (n >= HITS - STILL) { s.cut = n - HITS; s.split = s.cut - T.opens; s.sounds = T.sounds } yield 1; if (n === UP - 1) for (let i = 0; i < LOOKS; i++) { if (i === LOOKS - 3) { me.onSound?.("cloth", .8); breathless(me) } stands(s, n); s.mid.lid = Math.min(.5, .2 + i * .06); s.left.jaw = i > 3 ? .2 : 0; yield 1 }
  }
  yield* vanishes(me, T)
}
// He has done it, and goes as he always goes: the blade glows down to its point, where it's in the floor the seal catches fire, the room's shadows come to him, take hold of him, the dark climbs up him and he's pulled through (dark.js). In all that the cut stands over the whole picture, and only when there's nothing left of him do the halves go apart: s.split 0.
// Each from which moment after the blow to which. brief: the same in short
// pulls: how far he is pulled through, picture by picture, in twelfths. sounds: his cave is silent already when the other screen is there, so what is heard of him then is asked for with the splitting (opening.js)
const HEARD = (dark, gone) => [{n: dark, snd: "takes", v: .7}, {n: gone, snd: "gone", v: .3}]
const LONG = {sounds: HEARD(10, 19), glows: [1, 4], burns: [9, 13], runs: [8, 15], climbs: [10, 18], holds: [9, 15], goes: 19, pulls: [2, 5, 8, 11, 12], opens: 24}, SHORT = {sounds: HEARD(4, 11), glows: [0, 2], burns: [5, 8], runs: [4, 9], climbs: [6, 10], holds: [5, 9], goes: 11, pulls: [4, 8, 12], opens: 14}
const VINES = [[[[-40, 8], [-60, -18], [-56, -50], [-32, -76]], 1, .95, 2], [[[66, 8], [76, -22], [68, -56], [46, -84]], -1, .95, 5], [[[30, 10], [34, -14], [22, -40], [26, -70]], -1, .8, 8]]
export function* vanishes(me, T = LONG) {
  const {s} = me, part = ([a, b], m) => Math.max(0, Math.min(1, (m - a) / (b - a))), x = s.near.x, seal = {k: 0, foot: [2, 22], heat: 1}, runs = shadows([x, 2])
  for (let m = 1; m < T.opens; m++) {
    const burn = part(T.burns, m), hot = Math.round(12 * part(T.glows, m)) / 12 + Math.round(4 * burn) / 4, dark = part(T.climbs, m), grip = part(T.holds, m); s.cut = m; s.split = m - T.opens; stands(s, HITS, hot)
    if (burn > 0) { seal.k = .1 + 1.1 * burn; s.seals = [seal]; s.pale = 1 + .6 * burn } runs.forEach((o, i) => { const k = part(T.runs, m - (i % 3)); o.k = k; o.tail = k < 1 ? .55 : .3 }); s.runs = m >= T.runs[0] && m < T.goes ? runs : null
    s.grown = Math.round(24 * dark ** .85) / 24; s.flame = m >> 1 & 3; s.hands = grip > 0 && m < T.goes ? VINES.map(([way, dir, big, seed], i) => { const k = Math.max(.34, part(T.holds, m - i * .7)) * (way.length - 1), n = Math.max(1, Math.floor(k)), p = way.slice(0, n + 1).map(([a, b]) => [a + x - 16, b]); if (n < way.length - 1) p.push([0, 1].map(j => Math.round(way[n][j] + (way[n + 1][j] - way[n][j]) * (k - n)) + (j ? 0 : x - 16))); return {way: p, dir, big, seed, tight: dark >= 1 ? 1 : 0} }) : null
    if (dark >= 1) { s.left.lid = 1; if (m > T.climbs[1]) s.right.lid = 1 } if (m >= T.goes) { s.poured = T.pulls[m - T.goes] / 12; s.grown = 1; s.pale = .9 }
    yield 1
  }
  Object.assign(s, {cut: T.opens, split: 0, grown: 0, poured: null, runs: null, hands: null, away: 1, bare: true, victim: null, pale: .8, near: null, stance: null}); seal.heat = .6; yield 1
}
// Back in his chair, and the picture that burnt away is gone: his ear is still cut, from the very first picture on. Then it twitches, twice, as his ears do, and closes with a short red glow at its edge
const BURNT = 60
export function heals(me) { const h = me.s.left, n = h.notch = {blood: 0, glow: 0}; return (function* () { yield BURNT - 14; for (const e of [-.6, 0, -.6, 0]) { h.ear = e; yield 3 } yield 2; for (let i = 1; i <= 16; i++) { n.glow = i / 16; yield 1 } h.notch = null })() }
export function* whole(me) { yield* gathers(me); yield* grows(me, yield* takes(me)); yield* blow(me) }
// He has done it already not long ago: he comes out of the dark with the finished sword over his heads, and it comes down
export function* short(me) { yield* gathers(me, true); yield* blow(me, 14, true) }
// What it needs is painted while he reads: a life of its own does it all once, without a screen. Kept is only what takes long, the rest is drawn when it comes. One bite after each yield. brief: only the short one
const DEAR = 5, ITS = /grows|large|between|victim/, ROOM = /^(near[\d.]*)?(hang|toes|fl|spark|wax|stone|chair|skull|feet|falls|all)/, NOTHING = {w: 1, h: 1, ox: 0, oy: 0, data: new Uint8Array(4), more: {heart: [0, 0]}}
export function* paints(stage, brief) {
  const l = new Life(7, {born: true}), act = l.run((brief ? short : whole)(l)), todo = [], seen = new Set(), part = (key, make, once) => { if (!seen.has(key) && (ITS.test(key) || !once) && !ROOM.test(key) && !stage.needs(key)) todo.push([key, make]); seen.add(key); return NOTHING }, dry = {part, drawn: part, start() {}, dot() {}, sprite() {}, finish() {}}
  while (!act.over) { l.step(); if (act.over) break; draw(dry, l.state); yield; while (todo.length) { const [key, make] = todo.shift(), t = performance.now(), sheet = make(); if (performance.now() - t > DEAR) { stage.needs(key); stage.drawn(key, () => sheet) } yield } }
}
