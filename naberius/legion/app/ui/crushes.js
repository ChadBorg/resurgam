// What happens when the near view of his new glove has been cut off hard, picture by picture, 24 to the second. In the room it's far too big for him. It clamps his arm, and in five crunches it crushes his hand down to its own size, and he howls. Then it's quiet. Then he looks at us, lifts it, folds his fingers in one after the other, and one of them stays up. And then he takes his book and reads on.
// How each picture is drawn: crush.js the hand while it's crushed, flips.js the raised one, worn.js the one that fits, howl.js his heads. Here is only what happens when
//   What it finds: s.act and s.near are null, his arm where the near view left it, the shut book on his knees, his other hand on the arm of the chair. What it leaves: the glove on him (s.iron), the book open in his other hand, and he reads
import {clamp, ease, P} from "./play.js"
import {LIE, UNDER} from "./scene.js"
import {set} from "./room-life.js"
import {low} from "./tome.js"
import {unfolds} from "./errand.js"
import {KNEES} from "./fury.js"
const {round, floor} = Math, mix = (a, b, k) => a + (b - a) * k, q = (v, n) => round(v * n) / n, last = (list, n) => list.findLast(([at]) => n >= at)
export const FROM = {elbow: [35.9, -40], wrist: [15, -57], roll: 20}, DOWN = {elbow: [37, -42], wrist: [16, -46], roll: 4}
// The crunches: when each hits, how the hand stands broken, for how long, and to which sizes it's pressed straight again. Every time it's something else that breaks, and they come faster and faster
export const HITS = [
  {at: 18, long: 6, roll: -14, broken: {cuff: 1.25, back: 1.7, f: [1.75, 1.75, 1.75, 1.75], thumb: 1.7, shut: .5, wrist: 1}, then: {cuff: 1.2, back: 1.6, f: [1.7, 1.7, 1.7, 1.7], thumb: 1.65, shut: .2}},
  {at: 30, long: 5, roll: -6, broken: {cuff: 1.15, back: 1.25, f: [1.65, 1.6, 1.6, 1.6], thumb: 1.5, slip: 3, spread: 10, fold: 24, old: .5}, then: {cuff: 1.12, back: 1.2, f: [1.55, 1.5, 1.5, 1.5], thumb: 1.3, spread: 3, fold: 6, old: .5}},
  {at: 40, long: 4, roll: 0, broken: {cuff: 1.08, back: 1.15, f: [1.5, 1.4, 1.4, 1.4], thumb: 1, snap: [122, 0, 0, 0], old: .3}, then: {cuff: 1.06, back: 1.12, f: [1.05, 1.35, 1.35, 1.35], thumb: 1, old: .3}},
  {at: 49, long: 3, roll: 2, broken: {cuff: 1.04, back: 1.1, f: [1.05, 1.3, 1.3, 1.3], thumb: 1, snap: [0, -52, 0, 0], old: .3}, then: {cuff: 1.02, back: 1.08, f: [1, 1.05, 1.25, 1.25], thumb: 1, old: .2}},
  {at: 55, long: 4, roll: 4, broken: {cuff: 1, back: 1.05, f: [1, 1, 1.2, 1.2], thumb: 1, snap: [0, 0, -40, -95], old: .2}, then: {cuff: 1, back: 1.02, f: [1, 1, 1.05, 1.05], thumb: 1, old: .2}}]
//   CLAMPS: the ribs snap shut on his arm. FITS: it has its size. SILENT: the last breath, and nothing else. MAD: he looks up. LIFTS: the glove leaves the book. UP: it's beside his face. FIST: all of them are in. STANDS: the one comes up. DROPS: he has had enough. SHRUGS: he couldn't care less, and takes the book
export const CLAMPS = 10, FITS = 61, SILENT = 83, MAD = 98, LIFTS = MAD + 4, UP = LIFTS + 10, FIST = UP + 12, STANDS = FIST + 5, DROPS = STANDS + 25, SHRUGS = DROPS + 6, ENDS = DROPS + 12
//   his heads: [from which picture, s.howl, s.mad, s.bored]. Up with every bone, and down again without one step left out
const HEADS = [[0], [HITS[0].at, {k: .25}], [HITS[1].at, {k: .5}], [HITS[2].at, {k: .75}], [HITS[3].at - 1, {k: .87}], [HITS[4].at, {k: 1}], [SILENT - 7, {k: .87, over: 1}], [SILENT - 5, {k: .75, over: 1}], [SILENT - 3, {k: .5, over: 1}], [SILENT, {k: .25, over: 1}], [MAD, null, .125], [MAD + 1, null, .25], [MAD + 3, null, .375], [MAD + 4, null, .5], [STANDS - 2, null, 1], [DROPS + 2, null, .5], [DROPS + 5, null, 0, .5], [DROPS + 8, null, 0, 1]]
//   how the glove leaves the book and rises: [from which picture, elbow, wrist, how it's turned]. First it presses down, then the elbow goes out and the hand follows it
const RISE = [[LIFTS, [37, -42], [16, -45], 0], [LIFTS + 2, [40, -42], [20, -50], 14], [LIFTS + 4, [46, -42], [30, -56], 30], [LIFTS + 6, [53, -43], [43, -62], 48], [LIFTS + 7, [57, -44], [50, -66], 58], [LIFTS + 8, [59, -45], [56, -69], 66, "rise"], [LIFTS + 9, [60, -46], [60, -71], 71, "rise"]]
//   and up there: [from which picture, wrist, how far it leans, little finger, ring, the one, first, thumb, claws, how dark it still is]
const FOLDS = [[UP, [62, -72], -18, .5, .5, .4, .5, .5, .66, 1], [UP + 1, [63, -74], -13, .5, .5, .4, .5, .5, .66, .6], [UP + 2, [65, -78], -7, 0, 0, 0, 0, .4, 1], [UP + 4, [65, -77], -5, .5, 0, 0, 0, .6, 1], [UP + 5, [65, -77], -5, 1, 0, 0, 0, .6, 1], [UP + 7, [65, -77], -4, 1, .5, 0, 0, .6, 1], [UP + 8, [65, -77], -4, 1, 1, 0, 0, .7, 1],
  [UP + 9, [65, -77], -4, 1, 1, 0, 0, .7, .66], [UP + 10, [65, -77], -4, 1, 1, .4, .4, .8, .33], [UP + 11, [65, -76], -4, 1, 1, .7, .7, .9, 0], [FIST, [65, -75], -3, 1, 1, 1, 1, 1, 0], [FIST + 2, [65, -73], -3, 1, 1, 1, 1, 1, 0],
  [STANDS, [65, -79], -1, 1, 1, .5, 1, 1, 0], [STANDS + 1, [66, -84], 0, 1, 1, 0, 1, 1, 0], [STANDS + 3, [66, -82], 0, 1, 1, 0, 1, 1, 0], [STANDS + 4, [66, -80], 0, 1, 1, 0, 1, 1, 0], [DROPS, [66, -78], -4, .7, .7, .3, .7, .7, .33], [DROPS + 2, [64, -74], -13, .5, .5, .4, .5, .5, .66, .6], [DROPS + 3, [62, -72], -18, .5, .5, .4, .5, .5, .66, 1]]
const FALLS = [[DROPS + 4, [60, -46], [59, -70], 68, "rise"], [DROPS + 5, [59, -46], [54, -66], 54], [DROPS + 6, [57, -47], [49, -61], 36], [DROPS + 8, [56, -49], [42, -56], 14], [DROPS + 10, [57, -51], [39, -57], 8]]
const swung = (list, n) => { const [, elbow, wrist, roll, kind] = last(list, n); return [{elbow, wrist, roll, what: "swing", up: elbow[1] - wrist[1] > 12}, {lit: .6, ...(kind && {kind})}] }
// How his outer heads breathe while he doesn't care, n pictures in: always at another moment than each other, so that neither ever stands still. Left, right: how far down; left, right: eyes shut; the middle one: how far down
const NODS = n => { const l = n % 24, r = (n + 9) % 26; return [l < 6 ? 0 : l < 12 ? 1 : l < 18 ? 2 : 1, r < 6 ? 0 : r < 13 ? 1 : r < 19 ? 2 : 1, n % 58 > 25 && n % 58 < 29 ? 1 : 0, n % 47 > 38 && n % 47 < 42 ? 1 : 0, floor((n + 4) / 7) % 2] }
// How it all stands in picture n. Everything one sees is said here, so that a single picture can be asked for by itself
export function crushing(n) {
  const sinks = ease.in(clamp(n / 6, 0, 1)), jolt = n === 7 ? 2 : n === 8 ? 1 : 0, hit = HITS.findLast(h => n >= h.at), next = HITS[HITS.indexOf(hit) + 1], since = hit ? n - hit.at : 99, hurts = n >= HITS[0].at && n < FITS + 14
  let arm = {what: "swing", elbow: FROM.elbow.map((v, j) => mix(v, DOWN.elbow[j], sinks)), wrist: FROM.wrist.map((v, j) => round(mix(v, DOWN.wrist[j], sinks)) - (j ? jolt : 0)), roll: round(mix(FROM.roll, DOWN.roll, sinks))}, iron
  if (n < CLAMPS) iron = {lit: .6, crush: {shut: 0}}
  else if (!hit) iron = {lit: [1.8, 1.8, 1.4, 1, .8, .8, 1.2, 1.6][n - CLAMPS], crush: {shut: n === CLAMPS ? .5 : 1}}          // the stone beats once, and the ribs are shut
  else if (n < FITS) {          // it's broken, stands like that for a moment, and is pressed straight; before the next one the stone lights up
    const straight = since >= hit.long, soon = n >= (next?.at ?? FITS) - 2, blood = q(clamp(1 - (since - hit.long) / 5, .2, 1), 5); iron = {lit: since < 2 ? 1.6 : soon ? 1.2 : .8, crush: straight ? hit.then : {...hit.broken, blood}}
    arm.roll = straight ? round(mix(hit.roll, DOWN.roll, clamp((since - hit.long) / 3, 0, 1))) : hit.roll + (since ? 0 : -4); arm.wrist[1] += since ? 0 : 1
  } else if (n < LIFTS) iron = {lit: n < SILENT ? 1 : .6, over: (n - FITS) >> 1}
  else if (n < UP) [arm, iron] = swung(RISE, n)
  else if (n < DROPS + 4) {
    const [, wrist, roll, a, b, c, d, thumb, claws, dim] = last(FOLDS, n), t = n - STANDS - 5
    arm = {what: "lift", up: true, elbow: n < UP + 2 ? [61, -46] : [62, -46], wrist, roll}; iron = {lit: n < UP + 9 || n >= DROPS ? .6 : n < FIST ? .3 : .1, folds: [a, b, c, d], thumb, claws, ...(dim && {dim}), ...(t >= 0 && n < DROPS && {drop: q(clamp(t / 18, 0, 1), 15)})}          // up there the hand doesn't tremble, only a drop runs down the finger
  } else [arm, iron] = swung(FALLS, n)
  // his heads: at the height, in the last breath and in his rage they go round, never the same picture for longer than 0.3 s
  const [, howl, mad = 0, bored = 0] = last(HEADS, n), k = howl?.k
  return {arm, iron, howl: howl ? {...howl, on: k === 1 ? [0, 1, 2, 1][(n >> 1) % 4] : (n >> 2) % (howl.over ? 2 : 3), shake: hurts ? [0, 1, 0, -1][n % 4] : 0} : null, mad, madOn: mad === 1 ? (n >> 2) % 2 : mad ? floor(n / 6) % 2 : 0, nods: bored ? NODS(n - SHRUGS) : mad === .5 ? [0, floor((n + 3) / 6) % 2] : howl?.over && n >= SILENT ? [floor((n + 2) / 5) % 2, floor(n / 6) % 2, 0, 0, floor((n - SILENT) / 4) % 2] : null, bored, hurts, looks: n < CLAMPS, wince: n >= CLAMPS && n < HITS[0].at, clenches: n >= HITS[0].at - 2 && n < SILENT, scores: n < 22 ? 0 : n < 33 ? .25 : n < 43 ? .5 : n < 56 ? .75 : 1, grinds: hurts ? [0, 0, 1, 1][n % 4] : 0, breath: hurts ? (n >> 1) % 2 : n > SILENT && n < DROPS ? (n >> 2) % 2 : 0, sag: since < 2 && n < FITS ? 1 : 0}
}
//   what one hears, and what the hand that holds the device feels. n: in which picture, much: how loud. Each of the five breaks sounds different; after the howl there's nothing but his breath and what drips
export const SAYS = [{n: 7, snd: "thud", much: .5, feel: "thud"}, {n: CLAMPS, snd: "clamps", much: 1, feel: "thud"}, {n: CLAMPS + 1, snd: "beat", much: .35},
  {n: HITS[0].at, snd: "breaks1", much: 1, feel: "pulse"}, {n: HITS[0].at + 1, snd: "split", much: .6}, {n: HITS[1].at, snd: "breaks2", much: 1, feel: "pulse"}, {n: HITS[1].at + 1, snd: "wet", much: .6}, {n: HITS[2].at, snd: "breaks3", much: 1, feel: "pulse"}, {n: HITS[2].at + 1, snd: "howl", much: 1}, {n: HITS[2].at + 2, snd: "wet", much: .3}, {n: HITS[3].at, snd: "breaks4", much: 1, feel: "pulse"}, {n: HITS[4].at, snd: "breaks5", much: 1, feel: "pulse"},
  {n: SILENT + 3, snd: "breath", much: 1}, {n: SILENT + 7, snd: "drop", much: .7}, {n: SILENT + 13, snd: "drop", much: .5}, {n: LIFTS + 2, snd: "cloth", much: .5}, {n: UP + 5, snd: "knuckle1", much: .8}, {n: UP + 8, snd: "knuckle2", much: .85}, {n: UP + 11, snd: "knuckle3", much: .9}, {n: FIST, snd: "knuckle4", much: 1}, {n: STANDS + 1, snd: "stands", much: .85, feel: "tap"}, {n: DROPS + 5, snd: "cloth", much: .4}, {n: SHRUGS, snd: "huff", much: 1}]
// One picture of it, given to the room
export function shows(s, n) {
  const c = crushing(n), {what, elbow, wrist, roll, up = false} = c.arm; set(s.armR, elbow, wrist, what, {roll, up, free: false, how: 0}); s.iron = c.iron; s.scores = c.scores; s.sag = c.sag; s.chest = c.breath
  for (const [k, v] of [["howl", c.howl], ["mad", c.mad], ["madOn", c.madOn], ["bored", c.bored], ["nods", c.nods], ["still", n < SILENT ? .5 : n < MAD ? .9 : n < SHRUGS ? .4 : 0]]) if (v) s[k] = v; else delete s[k]
  if (c.looks) { Object.assign(s.mid, {down: 1, look: 0, lid: .2, read: 0, wince: 0, jaw: 0}); Object.assign(s.left, {look: 1, tip: n < 7 ? -6 : -8, ear: n > 2 && n < 6 ? -.6 : 0, lid: 0}); Object.assign(s.right, {look: 1, tip: n < 5 ? -4 : -6, ear: n > 5 && n < 9 ? -.6 : 0, lid: 0}) } else if (c.wince) { Object.assign(s.mid, {wince: 1, jaw: .2}); Object.assign(s.left, {ear: n < 13 ? .6 : 1, tip: n < 15 ? -8 : -10}); Object.assign(s.right, {ear: n < 12 ? .6 : 1, tip: n < 16 ? -6 : -8}) }
  set(s.armL, LIE.elbow, [LIE.wrist[0] - c.grinds, LIE.wrist[1]], "lie", {wide: c.clenches ? 1 : 0, free: false, roll: 0})
}
const puff = (me, x, y) => me.run((function* () { const {s} = me; for (let t = 0; t <= 22; t++) { s.huff = {t, x, y}; yield 1 } delete s.huff })())
export function* crushes(me) {
  const {s} = me; s.staff = null; s.gone_staff = true; s.act = s.near = s.band = null; s.hush = 0; me.up = true; delete s.huff
  for (let n = 0; n < ENDS; n++) {
    me.t = 2100 + n; shows(s, n); if (n === STANDS + 9) puff(me, 43, -93); if (n === SHRUGS) puff(me, 4, -96)
    for (const e of SAYS) if (e.n === n) { me.onSound?.(e.snd, e.much); if (e.feel) me.onFeel?.(e.feel) } yield 1
  }
  yield* takes(me)
}
const LAP = -34
// His other hand lets go of the chair, goes under the book and lifts it, the claws hook the cover and throw it open, and then they turn the page. As if nothing had been
export function* takes(me) {
  const {s} = me, b = s.book, L = s.armL, R = s.armR, m = s.mid; me.run((function* () { for (let n = ENDS - SHRUGS; s.bored; n++) { s.nods = NODS(n); yield 1 } delete s.nods })()); const claws = (e, w, what, more) => set(R, e, w, what, {free: false, how: 0, roll: 0, ...more})
  for (const [e, w, what, roll, r, n] of [[[60, -56], [54, -48], "lie", 0, [39, -57], 1], [[60, -55], [51, -50], "swing", -18, [40, -58], 1], [[59, -54], [49, -49], "swing", 10, [40, -58], 1], [[59, -54], [50, -47], "slide", 0, [40, -58], 1], [[60, -53], [47, -38], "slide", 0, [39, -59], 1], [[60, -52], [43, -33], "slide", 0, [38, -60], 1], [[60, -52], [39, -30], "under", 0, [38, -60], 1]]) { set(L, e, w, what, {loose: what === "slide" || what === "under" ? 4 : 0, half: what === "under" ? .5 : 0, wide: what === "lie" ? 1 : 0, roll}); claws([57, -52], r, "swing", {roll: 8}); yield n }
  L.roll = 0
  Object.assign(b, {edge: false, lies: false, hot: 0, k: 0}); set(L, UNDER.elbow, [36, -34], "under")
  for (const [tip, x, half, w, sag, down, r, n] of [[80, -2, 0, [36, -34], 3, .8, [36, -62], 2], [60, -4, .1, [32, -32], 2, .5, [40, -63], 2], [36, -6, .3, [28, -30], 2, .24, [42, -64], 2], [16, -8, .5, [24, -29], 1, .06, [42, -64], 2]]) { const d = round(KNEES * down); Object.assign(b, {tip, x, y: LAP - low(tip) + d}); L.half = half; L.wrist = [w[0], w[1] + d]; s.sag = sag; claws([58, -53], r, "swing", {roll: 8}); yield n }
  Object.assign(b, {tip: null, edge: true, lean: 2, x: -9}); L.what = "grasp"; L.half = 0; const at = y => { b.y = y; L.wrist = [22, y] }; at(-30); yield 2; s.sag = 0
  for (const [y, r] of [[-33, [40, -64]], [-37, [36, -65]], [-40, [31, -65]], [-41, [27, -66]]]) { at(y); claws([58, -54], r, "swing", {roll: 6}); yield 2 } at(-40); claws([58, -54], [25, -66], "pinch"); yield 3
  // the cover: hooked and thrown
  me.run((function* () { for (const [w, n] of [[[30, -67], 1], [[37, -66], 1], [[44, -62], 2], [[42, -62], 3]]) { claws([59, -55], w, "swing", {roll: 6}); yield n } })()); yield* unfolds(me); m.read = 0
  // and the page. His eyes fall shut for a moment before it
  s.bored = .5; yield 3; s.bored = 1; yield 2; me.busy.leaf = true; try { yield* me.turnsLeaf(R, b, true) } finally { me.busy.leaf = false }
  s.bored = .5; yield 3; delete s.bored; Object.assign(m, {read: 1, down: 1, lid: .4, look: 0, wince: 0, jaw: 0}); Object.assign(s.left, {look: 0, tip: 0, ear: 0, jaw: 0}); Object.assign(s.right, {look: 0, tip: 0, ear: 0, jaw: 0}); s.chest = 0; me.up = false; yield 2; s.right.ear = -.6; s.left.tip = -2; yield 3; s.right.ear = 0
}
