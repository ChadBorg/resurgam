// The scene with the gun: a bat pesters him, his ring becomes a gun (forged.js), and he shoots it: one shot. It bursts where it falls, its pieces lie there (remains.js), and he blows off the smoke. What becomes of them and of the gun then: clads.js and glove.js. How it's drawn: wretch.js. Where the gun is: GUN in there, three numbers
import {ease, lerp, clamp} from "./play.js"
import {wretch, tongue, thread, clot, splat, SPLAT, pond, gush, burst, gap, wisp, iron, place, reach, clings, GUN} from "./wretch.js"
import {heap, falls, tatters, HEART} from "./remains.js"
import {clads} from "./clads.js"
import {SHOT, hand, inked} from "./pest.js"
import {MAT as M, Sheet} from "./paint.js"
import {PAUSE, pulse, FIST} from "./smith.js"
import {grasp, wristAt, cuffAt, bent, through} from "./grasp.js"
import {CX, GY, draw} from "./scene.js"
import {Life} from "./room-life.js"
import {lap} from "./away.js"
import {forges, wakes, WAKES, LONG, OUT as FREE, BLOWS as STRIKES} from "./forged.js"
import {returns} from "./errand.js"
// One word that keeps the whole scene out: with false the app never begins it and doesn't load its sounds
export const PLAYS = true
const R = Math.PI / 180, mid = (a, b, k) => Array.isArray(a) ? a.map((v, i) => mid(v, b[i], k)) : lerp(a, b, k), near = (v, n) => Array.isArray(v) ? v.map(q => near(q, n)) : typeof v === "number" ? Math.round(v * n) / n : v
// ---- poses in time: [moment, {what changes}, how it gets there]. What hangs on it comes later than its body, so it's thrown and not pushed
const LATE = {armN: 1, armF: 1.6, legN: 1.4, legF: 2, wingN: 1.4, wingF: 2, nod: .6, bow: .6}
export const poses = list => { const T = {}; for (const [t, o, how = ease.both] of list) for (const n in o) (T[n] ||= []).push([t, o[n], how]); return t => { const o = {}; for (const n in T) { const l = T[n], u = t - (LATE[n] || 0); let i = 0; while (i < l.length - 1 && l[i + 1][0] <= u) i++; const [t0, a] = l[i], b = l[i + 1]; o[n] = !b || u <= t0 || typeof a !== "number" && !Array.isArray(a) ? a : mid(a, b[1], b[2](clamp((u - t0) / (b[0] - t0), 0, 1))) } return o } }
const line = k => k, fast = k => 1 - (1 - k) ** 3, slow = k => k * k
// ---- the arm that holds the gun: the one on the right, its elbow on the arm of the chair, its forearm across before him, so one sees the back of his hand. All of it hangs on these numbers.
// U, F: how long the upper arm and the forearm are; deg, long: how the hand leans while he aims, and from the wrist to the middle of the fist
export const HOLD = {S: [41, -75.6], U: 36, F: 27}
//   where the elbow is, from shoulder and wrist: always the same two lengths. out 1: outside, on the arm of the chair; -1: below, when the arm is up in the air. up: the shoulder goes with it
const elbow = ([x, y], up = 0, out = 1) => { const {S: [a, c], U, F} = HOLD, b = c - up, d = Math.hypot(x - a, y - b) || 1, D = clamp(d, U - F + 1, U + F - .5), k = (U * U - F * F + D * D) / (2 * D), h = out * Math.sqrt(Math.max(0, U * U - k * k)), u = [(x - a) / d, (y - b) / d]; return [a + u[0] * k + u[1] * h, b + u[1] * k - u[0] * h] }
// ---- one scene of it
export const Stage = me => { const {s} = me; let n = 0; const g = {aim: GUN.aim, open: 0, tear: 0, cock: 0, pull: 0, load: 6, star: 0, bleed: 0, charge: 0, since: 0, squeeze: 0, grip: [...GUN.grip], back: [], mid: [], over: [], lamps: [], drops: []}
  // each part has a name that says all its look depends on: which picture of the scene, and the how-manieth in it. So it can be painted beforehand (paints)
  let of = null; g.put = (list, make, x = 0, y = 0, key = "act" + me.t + "," + (of === me.t ? ++n : (of = me.t, n = 0))) => list.push({key, make, x, y, once: true})
  // the light on the animal: it only ever moves slowly, also from one part of the scene to the next
  g.glow = (x, y, r = 60, k = 1.1) => { const a = g.lit ||= {x, y, r, k: 0}, to = {x, y, r, k}; for (const n in a) a[n] += (to[n] - a[n]) * .14; g.lamps.push({x: Math.round(a.x), y: Math.round(a.y), z: 40, r: Math.round(a.r), k: near(a.k, 20)}) }
  g.bat = o => { g.now = o; const {x, y, ...p} = near(o, 20); g.put(g.back, () => wretch(p), o.x, o.y, "wretch" + JSON.stringify(p)) }
  // its stone and its heart beat together (smith.js), the faster and harder the more life is in it. charge: 0 to 6. squeeze: what its heart does besides, that hurts and gives no light
  g.show = () => { if (++g.since >= PAUSE[g.charge]) g.since = 0; const {gem, beat: own} = pulse(g.since, g.charge), beat = near(Math.max(g.squeeze || 0, own), 6), aim = near(g.aim, 2), open = near(g.open, 20), [x, y] = g.grip
    const w = wristAt(g.grip, aim), e = elbow(w, g.raise || 0); Object.assign(s.armR, {what: "grasps", free: true, how: 2, out: 0, loose: 0, tap: -1, elbow: e, wrist: cuffAt(w, e)}); s.lowR = -(g.raise || 0)
    const part = (is, o) => ({key: "iron" + is + JSON.stringify(o), make: () => iron(is, o), x, y, once: true}), [sx, sy] = g.at(GUN.gem); g.lamps.push({x: Math.round(sx), y: Math.round(sy), z: 12, r: 26, k: .5 * gem, own: 1})
    const holds = is => { const o = {aim, pull: near(g.pull, 2), part: is, ...(is === "thumb" ? {hole: through(g.grip, aim)} : {bend: near(bent(w, e, aim) / 3, 1) * 3})}; return {key: "grasp" + JSON.stringify(o), make: () => grasp(o), x, y, once: true} }
    s.act = {right: true, behind: [...g.back, holds("thumb"), ...(open > 0 ? [part("back", {aim, open, cock: near(g.cock, 5), pull: near(g.pull, 2), beat}), ...g.mid, part("fore", {aim, open, gem, load: g.load, star: near(g.star, 3)}), part("sinew", {aim, open, tear: near(g.tear, 10), bleed: near(g.bleed, 4)})] : [...g.mid, part("", {aim, cock: near(g.cock, 5), pull: near(g.pull, 2), beat, gem, load: g.load})])], before: [holds("hand"), ...g.over], lamps: g.lamps }; g.back = []; g.mid = []; g.over = []; g.lamps = [] }
  g.at = (p, fore = true) => place(p, {grip: g.grip, aim: g.aim, open: g.open}, fore); return g }
// small drops that fly and fall. Where they fly hangs on chance, so each picture of them has a name nobody else ever has
let flown = 0
export const fly = (g, floor = 4) => { for (const d of g.drops) { d.vy += .5; d.x += d.vx; d.y += d.vy } g.drops = g.drops.filter(d => d.y < floor + d.f); if (g.drops.length) { const l = g.drops.map(d => ({...d})); g.put(g.over, () => { const s = new Sheet(260, 240, 130, 210), h = hand(s, SHOT); for (const d of l) { h.l("B0", [[d.x - d.vx * .9, d.y - d.vy * .9], [d.x, d.y]], d.w, 0, d.w); h.l("B1", [[d.x - .4, d.y - 1], [d.x - .4, d.y]], Math.max(1, d.w * .6), 0) }; return inked(s) }, 0, 0, "drops" + flown++) } }
// ---- (2) the hit
const HOVER = {x: -105, y: -82, lean: 2, curl: .06, nod: -6, bow: 0, neck: 12, jaw: 6, eye: "wild", hole: 0, long: 1, wingN: [128, 104, 1, 1], wingF: [96, 70, .9, .9], armN: [-50, -10], armF: [-24, 8], legN: [-60, -20], legF: [-90, -50]}
const HIT = 25, GRABS = HIT - 6, BURST = 30, BLOW = 60, ENDS = 90, THROWN = poses([[0, {...HOVER, size: 1, flat: 0}], [HIT - 14, {...HOVER}], [HIT - 11, {x: -109, y: -83, lean: 7, armN: [-60, -40]}], [GRABS, {x: -101, y: -80, lean: -7, armF: [-6, 24]}, ease.in], [HIT, {...HOVER, x: -100, y: -80, lean: -11, armN: [-20, 14], armF: [-6, 24], jaw: 12, size: 1}],
  // it's hit: its middle goes back, everything else is still where it was. And it's gone from there at once
  [HIT + 1, {x: -95, y: -74, lean: 4, curl: .62, nod: 14, bow: 8, eye: "hurt", jaw: 20, hole: 1, long: 1, wingN: [100, 70, .8, 1], wingF: [70, 40, .7, .9], armN: [-50, -20], armF: [6, 26], legN: [-4, 10], legF: [-24, 0]}, line], [HIT + 3, {x: -99, y: -81, curl: .8, lean: 10, size: .95}, line],
  [HIT + 5, {x: -104, y: -94, lean: 20, curl: .9, nod: 34, bow: 18, size: .84, wingN: [64, 30, .45, 1], wingF: [44, 10, .2, .9], armN: [-66, -34], armF: [10, 16], legN: [4, 6], legF: [-6, 0]}, line],
  // against the shelf: now it's the other way round, all of it is flung open
  [HIT + 8, {x: -106, y: -96, lean: 10, curl: -.3, nod: -30, bow: -26, long: .92, jaw: 24, size: .8}, line], [HIT + 10, {x: -104, curl: -.42, nod: -46, long: 1.04, wingN: [112, 84, .8, 1.1], wingF: [58, 44, -.8, 1.1], armN: [-64, -30], armF: [50, 96], legN: [-30, -76], legF: [-40, -100]}, fast], [HIT + 15, {x: -104, y: -95, lean: 4, curl: -.2, nod: -34, jaw: 22, wingN: [108, 80, .85, 1.1], wingF: [62, 48, -.8, 1.1]}],
  // for one moment it hangs there, its head sinks, and then the wall lets go of it: straight down, its wings and arms after it
  [HIT + 19, {jaw: 4}], [HIT + 21, {x: -106, y: -92, nod: 50, bow: 26, neck: 6, curl: .1, jaw: 2, wingN: [112, 90, .7, 1.05], wingF: [70, 60, -.6, 1], armN: [-60, -70], armF: [-40, -60], legN: [-76, -92], legF: [-84, -100]}], [HIT + 29, {x: -98, y: -24, lean: 12, nod: 30, bow: 0, long: 1.06, wingN: [116, 122, .9, 1.1], wingF: [86, 98, .7, 1.1], armN: [60, 86], armF: [96, 112], legN: [-70, -80], legF: [-90, -96]}, ease.in],
  // in among the candles, and that's the end of it as one piece (remains.js)
  [HIT + 30, {y: -17, long: .78, curl: .5, flat: .3, nod: 80}, line], [HIT + 37, {size: 1, neck: 14, jaw: 17}, ease.in]])
// Whoever hangs near it lets go and is out of the picture in half a second. Those far over on the other side only stare
const flees = me => { for (const o of me.flock) if (o.mode === "hang") { const d = o.r.x < 0 ? -1 : 1, late = 1 + Math.round(Math.abs(o.r.x + 98) / 60); if (o.r.x > 90) { me.run((function* () { yield late; o.wake = 1; for (const [v, n] of [[3, 2], [5, 3], [2, 2], [-3, 3], [-1, 3], [0, 40]]) { o.push = v; yield n } o.wake = .5; yield 60; o.wake = 0 })()); continue }
  me.stop("bat" + o.i); me.run((function* () { yield late; o.wake = 1; o.push = 2 * d; yield 1; if (o.r.on) me.run(me.springs(o.r.on)); let x = o.r.x, y = o.r.y + 16 - GY, vx = 0, vy = 1.6; Object.assign(o, {mode: "fly", fled: true, x, y, phase: 0, fold: .6, big: o.r.kind === "tiny" ? .4 : .68, tilt: 0, mouth: 1, near: 0, look: 0, back: true, under: false, wide: false, grip: false, down: false}); while (Math.abs(x) < 150 && y > -232) { yield 1; vx += 1.1 * d; vy -= .95; x += vx; y += vy; o.x = x; o.y = y; o.phase += 1.7; o.fold = Math.max(0, o.fold - .3); o.tilt = d * Math.min(14, Math.abs(o.tilt) + 3) } o.back = false; o.mode = "given" })(), "bat" + o.i) } }
// ---- (1) it won't leave him alone. One of the flock comes down, once round his heads, and then it's right before us, screaming into his face. He swats at it without looking, with the back of his hand. It's back at once. The second time he means it, and hits only air. Then nobody moves any more
//   how far down his knees are from his lap, for the shut book
export const KNEES = 20
// His heads breathe, each in its own time, also while all of him only listens or aims: one dot round. k: how much of it, x: where the right one is without it
const breathes = ({right: r, mid: m}, t, k = 1, x = 0) => { r.y = Math.round(1.2 * k * Math.sin(t * .29 + 1)); r.x = x + Math.round(.8 * k * Math.cos(t * .29 + 1)); m.y = Math.round(.9 * k * Math.sin(t * .23 + 3)) }
const COMES = 46, SWAT = COMES + 46, SLAP = SWAT + 50, DRAW = SLAP + 44, MADE = DRAW + LONG + 12, BACK = {wingN: [128, 104, 1, 1], wingF: [96, 70, .9, .9]}
const FLIES = poses([[COMES, {x: -150, y: -134, lean: -16, curl: .2, nod: 4, bow: 0, neck: 12, jaw: 4, eye: "wild", hole: 0, long: 1, flat: 0, size: .86, armN: [-60, -20], armF: [-30, 0], legN: [-90, -70], legF: [-110, -80], ...BACK}], [COMES + 12, {x: -98, y: -110, lean: 6, size: 1, legN: [-60, -20], legF: [-90, -50]}, fast], [COMES + 17, {x: -94, y: -106, lean: -8, jaw: 14}],
  // into his face, and twice it pokes at his nose
  [COMES + 24, {armN: [-50, -10]}], [COMES + 27, {x: -90, lean: -14, armN: [2, 6], nod: -2}, fast], [COMES + 29, {x: -94, lean: -6, armN: [-50, -10], nod: 6}], [COMES + 33, {x: -90, lean: -14, armN: [2, 6], nod: -2}, fast], [COMES + 36, {x: -94, lean: -6, armN: [-50, -10], nod: 6}],
  // the back of his hand comes, and it isn't there any more
  [SWAT + 5, {x: -94, y: -106, lean: -4, jaw: 14}], [SWAT + 9, {x: -108, y: -134, lean: 26, curl: .5, nod: 22, jaw: -4, armN: [-60, -50], legN: [-20, -30], legF: [-40, -40]}, fast], [SWAT + 16, {x: -106, y: -138, lean: 14, curl: .2, nod: 16}], [SWAT + 24, {x: -92, y: -116, lean: -12, nod: 8, jaw: 16, armN: [-40, 0], legN: [-60, -20], legF: [-90, -50]}],
  // closer still, and louder
  [SWAT + 34, {x: -92, y: -108, lean: -16, nod: 2, jaw: 20}], [SLAP - 18, {legN: [-60, -20], legF: [-90, -50]}], [SLAP - 13, {legN: [-104, -84], legF: [-128, -112]}, fast], [SLAP - 3, {x: -94, y: -106, lean: -14, nod: 0, jaw: 20}],
  [SLAP, {x: -100, y: -132, lean: 8, curl: .6, nod: 20, jaw: -4, armN: [-70, -90], legN: [-10, -50], legF: [-20, -60]}, fast], [SLAP + 3, {x: -104, y: -148, lean: 18, curl: .3}, fast], [SLAP + 14, {x: -100, y: -140, lean: 6, curl: .12, nod: 14, jaw: -4, legN: [-60, -20], legF: [-90, -50], armN: [-50, -10]}],
  [SLAP + 30, {x: -92, y: -81, lean: -4, nod: -4, jaw: 4}], [DRAW, {x: -92, y: -78, lean: -4, nod: -4, jaw: 12, armN: [-50, -10], eye: "wild"}], [DRAW + 3, {x: -114, y: -98, lean: 8, nod: 2, jaw: 6, armN: [-58, -40], legN: [-40, 20], legF: [-70, 0], eye: "wide"}, fast],          // the ring bursts under its feet, and it jerks them away
  // what he does to the other one it sees too: it shuts its mouth and backs off, at each of the worst blows again. Then it's angrier than afraid
  [DRAW + FREE + STRIKES[0], {x: -105, y: -90, lean: 14, nod: 12, jaw: -3, eye: "wide", armN: [-60, -60]}, fast], [DRAW + FREE + STRIKES[1] + 6, {x: -100, y: -82, lean: 2, nod: 2}], [DRAW + FREE + STRIKES[3] + 2, {x: -107, y: -92, lean: 15, nod: 14, armN: [-64, -80]}, fast], [DRAW + FREE + STRIKES[5], {x: -101, y: -84, lean: 4, nod: 4, jaw: -3, eye: "wild", armN: [-60, -40]}], [MADE - 8, {x: -105, y: -82, lean: 2, nod: -6, jaw: 10, armN: [-50, -10]}]])
//   it won't only watch: twice, while he's at it, it comes for him with a jerk and shrinks back. Counted from the first moment of the gun. And with the barrel in its face it trembles, eyes wide, its jaw doesn't shut
const LUNGES = [DRAW + 34, DRAW + 62]
const lunges = (o, t) => { for (const a of LUNGES) { const v = t - a, k = v <= 0 || v >= 9 ? 0 : v < 3 ? 1 - (1 - v / 3) ** 2 : 1 - ease.both((v - 3) / 6); o.x += 11 * k; o.y += 3 * k; o.lean -= 12 * k; o.jaw += 12 * k } }
//   back comes how far it moved it, so that the light doesn't tremble too
export const trembles = (o, t, k = 1) => { o.x += k * ((t >> 1) % 2 ? .8 : -.8); o.jaw = Math.max(3, o.jaw) + 2.4 * k * Math.sin(t * .8); o.nod += k * ((t >> 1) % 3 - 1); if (k > .5) o.eye = "wide"; return k * ((t >> 1) % 2 ? .8 : -.8) }
// a big, heavy animal: slow and not too wide, so that no place in the picture turns between light and dark more than three times in a second (ALL-55)
//   its wings carry it: when it pokes at him or leans, its body swings below them and they stay where they are
const beats = (o, t, fall = 0) => { const b = Math.sin((t - 2) * 0.22), hold = fall + clamp(o.lean + 8, -10, 10); o.y -= 1.5 * b; o.wingN = [128 + 16 * b - hold, 104 + 20 * b - hold, 1, 1]; o.wingF = [96 + 11.2 * b - hold, 74 + 15.4 * b - hold, .9, .9]; return b }
//   his free hand: [moment, wrist, how he holds it, more]. In the air the elbow comes from the wrist, on the chair it's where it always lies. On the book under.js knows it, and only the cuff goes by the one given here up: his shoulder
const HAND = [[0, [20, -64], "rests", {loose: 0, at: [55, -54]}], [SWAT - 5, [25, -65], "swing", {roll: 12, at: [43, -39], free: true}], [SWAT - 3, [36, -66], "swing", {roll: 20, at: [52, -41], free: true}], [SWAT, [58, -78], "swing", {roll: 50, up: 1}], [SWAT + 2, [80, -92], "swing", {roll: 76, up: 3}], [SWAT + 4, [88, -108], "cramp", {how: .3, roll: -24, up: 5}], [SWAT + 5, [92, -109], "cramp", {how: -.4, roll: 14, up: 5}], [SWAT + 7, [94, -101], "cramp", {how: -.8, roll: 44, up: 4}], [SWAT + 14, [91, -95], "cramp", {how: .3, roll: 36, up: 3}], [SWAT + 17, [66, -76], "swing", {roll: 50, up: 1}], [SWAT + 18, [38, -67], "swing", {roll: 20, at: [52, -41], free: true}], [SWAT + 19, [28, -65], "swing", {roll: 14, at: [45, -40], free: true}], [SWAT + 20, [20, -64], "rests", {loose: 3, at: [55, -54]}],
  // he has had enough: up it goes, open, and down. After that it holds on to the arm of the chair
  [SLAP - 17, [25, -65], "swing", {roll: 12, at: [43, -39], free: true}], [SLAP - 15, [36, -67], "swing", {roll: 20, at: [52, -41], free: true}], [SLAP - 14, [43, -70], "swing", {roll: 30, at: [56, -44], free: true}], [SLAP - 13, [51, -76], "swing", {roll: 42, at: [61, -47], free: true}], [SLAP - 12, [58, -84], "swing", {roll: 55, up: 2}], [SLAP - 10, [72, -110], "cramp", {how: .4, roll: 6, up: 5}], [SLAP - 7, [71, -121], "cramp", {how: 0, roll: 10, up: 7}], [SLAP - 2, [69, -123], "cramp", {how: -.4, roll: 16, up: 7}], [SLAP, [94, -106], "cramp", {how: -.6, roll: -10, up: 5}], [SLAP + 1, [100, -88], "cramp", {how: -.7, roll: 30, up: 3}], [SLAP + 2, [95, -66], "cramp", {how: -.7, roll: 118}], [SLAP + 3, [89, -57], "cramp", {how: -.5, roll: 146}], [SLAP + 8, [88.6, -57.7], "cramp", {at: [61, -46], free: true, how: 0.1, roll: 139}], [SLAP + 9, [89.7, -54.8], "cramp", {at: [61, -46], free: true, how: 0.1, roll: 143}], [SLAP + 10, [90.3, -49.7], "cramp", {at: [61, -46.6], free: true, how: 0.15, roll: 148}], [SLAP + 11, [88.4, -41.8], "cramp", {at: [61, -47.6], free: true, how: 0.2, roll: 156}], [SLAP + 12, [81.1, -33.3], "cramp", {at: [61, -49], free: true, how: 0.25, roll: 168}], [SLAP + 13, [69.1, -31.4], "cramp", {at: [60.6, -50.6], free: true, how: 0.3, roll: 178}], [SLAP + 14, [59.8, -36.4], "lie", {at: [60.4, -52.4], free: true}], [SLAP + 15, [55.7, -42.2], "lie", {at: [60, -54], free: true}], [SLAP + 16, [54, -46], "lie", {at: [60, -55]}]]
const elbowOf = ([, w, , o]) => o.at || elbow(w, o.up || 0, -1)
export function* bothers(me, g = Stage(me)) {
  const {s} = me, {left: l, right: r, mid: m, armL: L} = s; me.up = true; const b = me.flock.filter(o => o.mode === "hang").sort((a, c) => Math.abs(a.r.x + 34) - Math.abs(c.r.x + 34))[0]; g.prey = b
  if (b) me.run((function* () { me.stop("bat" + b.i); yield* me.stirs(b); yield* me.drop(b); me.onSound?.("wings", .85); b.wake = 1; yield* me.fly(b, [[24, -152], [70, -138]], 7); b.under = true; yield* me.fly(b, [[30, -150], [-50, -150], [-104, -146]], 9, {bank: 5}); b.big = 1; yield* me.fly(b, [[-134, -140], [-160, -132]], 3); b.under = false; b.mode = "given" })(), "comes")
  const lies = s.book.y, was = [l.x, l.y, m.y, r.x, r.y].map(v => v || 0), made = forges(me, g), slept = l.tip || 0          // the near head may have nodded off over the book: it comes up slowly
  for (let t = 0; t < MADE; t++) {
    me.t = -400 + t; let i = 0; while (i < HAND.length - 1 && HAND[i + 1][0] <= t) i++; const [t0, w0, what, o0] = HAND[i], n = HAND[i + 1], k = n ? clamp((t - t0) / (n[0] - t0), 0, 1) : 0, moves = n && n[0] - t0 < 8, up = moves ? lerp(o0.up || 0, n[3].up || 0, k) : o0.up || 0, w = moves ? mid(w0, n[1], k) : w0
    Object.assign(L, {gun: null, what, how: 0, out: 0, lit: 0, free: !o0.at, quick: o0 !== HAND[0][3] && what !== "rests" && what !== "lie", ...o0, wrist: w, elbow: o0.at || n?.[3].at ? moves ? mid(elbowOf(HAND[i]), elbowOf(n), k) : elbowOf(HAND[i]) : elbow(w, up, -1), roll: moves && n[2] === what ? lerp(o0.roll || 0, n[3].roll || 0, k) : o0.roll || 0, turns: 1, loose: o0.loose || 0}); s.lowL = -up
    // what he makes of it: an ear, then a lid, then all three
    { const k = clamp(t / 4, 0, 1) * clamp((DRAW - 4 - t) / 6, 0, 1); const rest = 1 - clamp(t / 10, 0, 1); breathes(s, t, k, was[3]); r.y += Math.round(was[4] * rest); m.y += Math.round(was[2] * rest); l.x = was[0] + Math.round(.8 * k * Math.cos(t * .26 + 5)); l.y = Math.round(1.1 * k * Math.sin(t * .26 + 5) + was[1] * rest) } l.lid = t < COMES + 14 ? 1 : t < SWAT + 28 ? .5 : 0; l.ear = [COMES + 16, COMES + 28, COMES + 34].some(v => t >= v && t < v + 4) ? -.8 : t > SLAP - 16 ? 1 : 0; l.tip = [COMES + 27, COMES + 33].some(v => t >= v && t < v + 3) ? 6 : Math.round(slept * (1 - ease.both(clamp((t + 1) / 10, 0, 1)))); l.jaw = t > SLAP - 12 && t < SLAP + 6 ? .5 : 0; m.lid = t < SWAT + 28 ? .5 : .3; m.look = t < COMES + 20 ? 0 : t < SWAT + 26 ? 0 : -1; m.down = t < SWAT + 26 ? .8 : 0; r.lid = [SWAT - 18, SLAP - 24].some(v => t >= v && t < v + 3) ? 1 : t < SWAT + 30 ? .5 : 0; r.ear = [COMES + 20, SWAT + 8, SWAT + 24].some(v => t >= v && t < v + 3) ? .8 : t > SLAP - 12 ? .6 : 0; r.look = t > SWAT + 30 ? -1 : 0; s.chest = t >= SLAP - 12 && t < SLAP ? 1 : 0; s.hush = lerp(0, .5, clamp((t - SLAP - 6) / 24, 0, 1))
    { const n = t - DRAW - LONG + 1; if (n === 4 || n === 5 || n === 11 || n === 12) m.lid = .8; if (n === 6 || n === 7) l.lid = .7 }          // the gun is there and nobody moves, but a lid does
    if (t === SWAT + 3) { me.onSound?.("cloth", .8); me.onSound?.("wings", .6) } if (t === SLAP) { me.onSound?.("wings", .65); me.onSound?.("cloth", .6) } if (t === SLAP + 2) { me.air.blows({x: CX - 86, y: GY - 50, k: 1, long: 3, fast: 12, far: 90}); s.hop = 1; me.onSound?.("thud", .3); me.onFeel?.("tap") } if (t === SLAP + 3) s.hop = 0; if ([COMES + 12, COMES + 26, SWAT + 26, SWAT + 38, DRAW].includes(t)) me.onSound?.("screech", .6)
    if (t >= COMES) { const o = FLIES(t); beats(o, t, o.lean > 6 ? 10 : 0); const at = [o.x, o.y]; if (o.jaw > 2) o.jaw += 3 * Math.sin(t * .42 + 1); lunges(o, t); if (t > DRAW + LONG) trembles(o, t, clamp((t - DRAW - LONG) / 4, 0, 1)); g.bat(o); if (t % 8 === 0 && t < SLAP + 20) me.air.blows({x: CX + at[0], y: GY + at[1], k: .3, long: 2, fast: 9, far: 70}); g.glow(at[0] + 10, at[1] - 10) }
    // the blow shakes his chair, and the shut book slides out of his lap onto his knees. So nothing lies behind the gun but his own black chest
    s.book.y = lies + Math.round(KNEES * ease.in(clamp((t - SLAP - 1) / 5, 0, 1))); if (t === SLAP + 6) { me.onSound?.("laid", .26); s.hem = 1 } if (t === SLAP + 8) s.hem = 0
    // and all at once there's the gun
    if (t >= DRAW - WAKES) s.still = .5; if (t >= DRAW - WAKES && t < DRAW) wakes(me, g, t - DRAW)
    if (t >= DRAW) { if (made.next().done) { g.made = true; const n = t - DRAW - LONG + 1; g.aim = GUN.aim + 3.4 * Math.sin(.9 * n) * Math.exp(-n / 3.6); g.show() } else { s.act = {right: true, behind: [...g.back, ...g.mid], before: g.over, lamps: g.lamps}; g.back = []; g.mid = []; g.over = []; g.lamps = [] } } else { s.act = {behind: g.back, before: g.over, lamps: g.lamps}; g.back = []; g.over = []; g.lamps = [] }
    yield 1
  }
  return g
}
// What lies there now, laid behind his hand: whoever goes on with the scene (clads.js) calls it in every picture and names what has already risen. o: see heap() in remains.js. shelf: [how far its back slid down the beam, how long the blood has run], see splat
export const lay = (g, o = {}, shelf = [1, 1]) => { const own = [{key: `splat${shelf}`, make: () => splat(...shelf), x: SPLAT[0] - CX, y: SPLAT[1] - GY, once: true}, ...heap(pond, o).map(([key, make, x, y]) => ({key: "remains" + key, make, x, y, once: true}))]; g.back.unshift(...own) }
const REST = ["finger0", "finger1", "finger2", "finger3", "finger4", "spine", "jaw", "clawN", "flesh0", "flesh1", "flesh2"]
export function* hits(me, g = Stage(me)) {
  const {s} = me, {left: l, right: r, mid: m} = s; me.up = true; s.band = null; me.t = 0; const q = me.rand
  const threads = [[], [], []], came = r.x || 0; for (let t = 0; t < HIT + ENDS; t++) {
    me.t = t; s.still = t < HIT && t >= HIT - 12 ? 1 : .5; const u = t - HIT, o = THROWN(t); let quake = 0
    // it leaps and has the barrel in its claws, and tears at it
    if (t >= GRABS - 3 && u < 1) { const hold = [3 - FIST[0], 5.5 - FIST[1]], B = g.at(hold), k = clamp((t - GRABS + 3) / 3, 0, 1); o.armN = mid(o.armN, reach(o, B), k); if (k === 1) { o.grab = true; const A = near(g.aim, 1), p = t % 3 ? 0 : .6; g.put(g.over, () => clings(A, p), ...B, `clings${A},${p}`) } }
    if (u < 0) { beats(o, Math.min(t, HIT - 4) + MADE); o.jaw = 7 + 3 * Math.sin((t + MADE) * .42 + 1); o.nod = -4 + 2 * Math.sin(t * .5); if (t < GRABS - 6) quake = trembles(o, t + MADE); m.look = -1; l.ear = u > -5 ? 1 : .3; l.lid = .4; l.jaw = 0; l.y = -Math.min(4, t); breathes(s, t, clamp((t + 2) / 3, 0, 1) * clamp((HIT - 3 - t) / 4, 0, 1) * .9, came); if (u >= -19 && u < -16) l.ear = .8; if (u >= -9 && u < -7) l.lid = .8; m.lid = u >= -16 && u < -14 ? .8 : .3 }          // his near head lifts its chin off the hammer
    // the gun: it's still while it's all still, then it jumps
    const kick = u < 1 ? 0 : [9, 21, 20][u - 1] ?? 20 * (1 - ease.both(clamp((u - 3) / 9, 0, 1))), sinks = ease.both(clamp((u - BLOW - 14) / 12, 0, 1)); g.aim = GUN.aim + kick - 9 * sinks          // sinks: it's done, and he lets it down a little
    g.grip = [GUN.grip[0] + .22 * kick + 3 * sinks, GUN.grip[1] - .16 * kick + 4 * sinks - (u > 90 && u < 114 ? Math.sin(Math.PI * (u - 90) / 24) : 0)]; g.raise = near(.08 * kick, 1)
    if (u === 0) { g.fires?.(); me.onSound?.("boom", .85); me.onFeel?.("pulse"); s.chest = 2; s.hem = 3; s.sag = 1 } if (u >= 0 && u < 3) me.air.bursts(CX + g.at(GUN.mouth)[0], GY + g.at(GUN.mouth)[1])
    // his near head hates the noise: it's flung up and away from the barrel. Later it's the one that blows the smoke off: the gun stays where it is, its chin stays off the hammer until he lets the gun down, and the thread rises past its nose anyway
    if (u >= 0) { const k = u < 5 ? 1 : Math.max(0, 1 - (u - 5) / 12), b = u - BLOW, bend = ease.both(clamp((b + 12) / 8, 0, 1)) * (1 - ease.both(clamp((b - 14) / 9, 0, 1))); Object.assign(l, {x: Math.round(12 * k), y: Math.round(-12 * k - 4 * (1 - k) * (1 - sinks)), tip: Math.round(20 * k - 2 * bend), jaw: b >= -1 && b < 11 ? .2 : 0, ear: u < 14 ? 1 : .2, lid: b > 12 && b < 34 ? .6 : .4}); m.x = Math.round(2 * k); r.x = Math.round(2 * k); s.chest = u < 6 ? 2 : u < 12 ? 1 : b > -9 && b < 0 ? 1 : 0; s.hem = u < 6 ? 3 : 0; s.sag = u < 6 ? 1 : 0; m.look = -1; m.down = u > 20 && u < 44 ? .5 : 0; breathes(s, u, clamp((u - 12) / 6, 0, 1) * clamp((ENDS - 2 - u) / 6, 0, 1), r.x)
      // none of the three just sits there: an ear, a lid, never two at once
      const now = (...l) => l.some(([a, n]) => u >= a && u < a + n); r.ear = now([35, 3], [68, 3], [73, 2], [110, 3]) ? -.4 : .6; r.lid = now([5, 2], [52, 3], [84, 3], [100, 3]) ? 1 : 0; m.lid = now([64, 2], [78, 2], [106, 2]) ? .9 : .3; if (now([88, 3], [103, 2])) l.ear = .8
      //   the near one breathes too, blood hits it on the snout, it sniffs twice at what lies there
      l.y += Math.round(clamp((u - 12) / 6, 0, 1) * clamp((ENDS - 2 - u) / 6, 0, 1) * Math.sin(u * .26 + 5)); if (now([19, 3], [61, 3])) l.ear = .9; if (now([26, 2], [48, 2], [67, 2], [80, 2])) l.lid = .9; if (now([33, 3])) { l.x += 2; l.tip += 4; l.ear = 1; l.lid = .9 } if (now([40, 2], [43, 2])) { l.y += 1; l.tip -= 3 } if (now([3, 2], [37, 2], [46, 2], [55, 2], [82, 2], [87, 1])) m.lid = .9 }
    g.load = u < 1 ? 6 : 0; g.cock = u < 1 ? ease.both(clamp((u + 15) / 7, 0, 1)) : u < 3 ? 0 : .5 * Math.max(0, 1 - (u - 3) / 14); g.pull = u > -4 && u < 9 ? 1 : 0; g.charge = 0; g.squeeze = u < 0 ? g.cock * (.7 + .3 * Math.sin(t * 1.4)) : Math.max(0, 1 - u / 10); if (u === -8) { me.onSound?.("click", .8); me.onFeel?.("tap") }          // cocking it tears its jaws open, and when it goes off they snap shut
    s.hush = u < 0 ? .5 : u < 6 ? .7 : lerp(.7, .45, clamp((u - 6) / 20, 0, 1)); const [mx, my] = g.at(GUN.mouth)
    // what goes out behind it: torn ropes, all one way, up and back
    if (u >= 1 && u < 11) { const f = [0, .7, .95, 1, 1.06, 1.12, 1.2, 1.3, 1.4, 1.5, 1.6][u], fall = Math.max(0, u - 4), [bx, by] = [-106, -88]; g.put(g.back, () => { const s = new Sheet(260, 240, 130, 210), h = hand(s, SHOT); for (const [i, [a, d, w, bend]] of [[170, 26, 6, 5], [142, 34, 8, -7], [118, 48, 7, 8], [98, 42, 5, -6], [76, 34, 4, 5]].entries()) { const lo = Math.min(.8, fall * .14), P = [0, .16, .32, .48, .64, .82, 1].map(v => lo + (1 - lo) * v).map(v => { const D = d * f * v, q = bend * Math.sin(v * 4.6 + i); return [bx + D * Math.cos(a * R) - q * Math.sin(a * R), by - D * Math.sin(a * R) - q * Math.cos(a * R) + fall * fall * .55 * v] }); if (fall < 3) tongue(h, P, w * (1 - .12 * fall), fall ? 1 : 0, i); else thread(h, P, w * .5, u, i + 1); const e = P.at(-1); clot(h, [e[0] + 5 * Math.cos(a * R), e[1] - 5 * Math.sin(a * R)], w * .26, i); clot(h, [e[0] + 10 * Math.cos((a + 9) * R), e[1] - 10 * Math.sin((a + 9) * R)], w * .16 + .4, i) } return inked(s) }) }
    if (u === 3) for (let i = 0; i < 18; i++) { const a = (110 + 90 * q()) * R, v = 3 + 5 * q(); g.drops.push({x: -108, y: -96, vx: v * Math.cos(a) * .7, vy: -v * Math.sin(a) - 1, w: 1.4 + 1.8 * q(), f: 12 * q()}) }
    if (u > 8 && u < 60 && u % 5 === 0) g.drops.push({x: o.x + 6, y: o.y + 8, vx: .3, vy: .5, w: 1.8, f: 10})
    const shelf = [near(ease.in(clamp((u - 21) / 8, 0, 1)), 8), near(ease.out(clamp((u - 9) / 64, 0, 1)), 40)], v = u - BURST; if (u >= 8 && v < 0) { if (u > 20) lay(g, {v: 0, off: [...REST, "hide"], pool: 0}, shelf); else g.back.unshift({key: `splat${shelf}`, make: () => splat(...shelf), x: SPLAT[0] - CX, y: SPLAT[1] - GY, once: true}) }
    if (u === 4) flees(me); if (u === 8) { me.onSound?.("thud", .22); me.onSound?.("wet", .32); me.onFeel?.("thud"); s.hop = 1 } if (u === 9) s.hop = 0
    // it comes down among the candles behind the chair's arm, they hiss and are out, and it bursts: what it was made of flies, and each piece is heard coming down
    if (v === 0) { me.onSound?.("thud", .7); me.onSound?.("wet", .9); me.onSound?.("splinter", .4); me.onFeel?.("thud"); s.hop = 1; s.wicks = {...s.wicks, "4,0": "out", "4,1": "out", "4,2": "out"}; me.air.blows({x: CX - 92, y: GY - 18, k: .9, long: 5, fast: 9, far: 60}); for (let i = 0; i < 30; i++) { const a = (24 + 132 * me.rand()) * R, w = 2.6 + 4.4 * me.rand(); g.drops.push({x: -92 + 16 * (me.rand() - .5), y: -14, vx: w * Math.cos(a), vy: -w * Math.sin(a), w: 1.2 + 2.2 * me.rand(), f: 16 * me.rand()}) } for (let i = 0; i < 9; i++) me.puff(-90 + 6 * (i % 3), -40 - i, {vx: .1 * (i % 3 - 1), vy: -.6, g: 0, slow: .99, life: 18 + i, m: M.mist, lift: 1}) } if (v === 1) s.hop = 0
    for (const n of falls(v)) { const soft = n === "jaw" || n === "clawN"; me.onSound?.(soft ? "wet" : "bone", soft ? .4 : .5); me.onFeel?.("tap", .4) }
    if (HEART.some(([t]) => t === v)) { me.onSound?.("beat", HEART.find(([t]) => t === v)[1]); me.onFeel?.("tap", .4 * HEART.find(([t]) => t === v)[1]) }
    if (v < 0) g.bat(o); else if (v < 1) { lay(g, {v: 0, off: [...REST, "hide"], pool: 0}, shelf); g.bat(o) } else lay(g, {v, pool: ease.out(clamp((v - 2) / 44, 0, 1))}, shelf)
    if (v >= 0 && v < 3) { g.put(g.back, () => gush(v), -88, -10, "wretchgush" + v); if (v) g.put(g.back, () => tatters(v), -90, -14, "remainstatters" + v) }
    fly(g)
    // the fire stays where the mouth was when it went off: the gun is already on its way up
    if (u === 0 || u === 1) g.fire = {at: [mx, my], A: near(g.aim, 1)}
    if (u >= 0 && u < 4) { const n = [0, 1, 3, 4][u], {at: [fx, fy], A} = g.fire, [gx, gy] = g.at(GUN.slit); if (u < 2) g.put(g.over, () => gap(u, A, GUN.slits), gx, gy, `gap${u},${A}`); g.put(g.over, () => burst(n, A, GUN.fire), fx + 2, fy, `burst${n},${A}`); g.lamps.push({x: fx - 10, y: fy, z: 24, r: [70, 100, 90, 60][u] * GUN.fire, k: [1.2, 1.7, 1.2, .6][u]}) }
    // the smoke: two short torn threads that the shot still carries along, and one that goes on rising from the mouth until he blows it off
    const b = u - BLOW, jet = b >= 0 && b < 11 ? 1 - b / 14 : 0
    for (const [i, [from, to, vx, vy, life]] of [[6, BLOW + 1, -.1, -1.3, 34], [3, 9, -1.7, -.5, 20], [4, 11, -.8, -1.4, 24]].entries()) {
      const P = threads[i]; for (const p of P) { p.a += 1 / life; const wind = Math.max(0, p.a - .25), hit = i ? 0 : jet * Math.exp(-(((p.y + 95) / 10) ** 2)); p.vx += .16 * Math.sin(p.n * .42 + i * 2 + t * .1) * wind - [1.1, .6, 1.5][Math.floor(p.n / 8) % 3] * hit; p.vy += [.05, -.12, .16][Math.floor(p.n / 8) % 3] * hit - .02; p.vx *= .93; p.vy = Math.max(-1.9, p.vy * .985); p.x += p.vx; p.y += p.vy }
      threads[i] = P.filter(p => p.a < 1); if (u >= from && u < to) threads[i].push({x: mx, y: my - 3, vx, vy, a: 0, n: t}); const W = threads[i].map(p => [p.x + 2 * Math.sin(p.n * .36 + i) * clamp(p.a * 5, 0, 1), p.y, p.a, p.n]).reverse(); if (W.length > 1) g.put(g.over, () => sheet((_, h) => wisp(h, W, i)))
    }
    if (b === -10) me.onSound?.("breath", 1); if (b === 0) { me.onSound?.("huff", .8); me.air.blows({x: CX - 56, y: GY - 94, dir: -1, k: .6, long: 10, fast: 9, far: 90}) }
    if (b >= 0 && b < 12) { const k = b / 11, H = [[0, 1], [.34, -.7], [.6, .5]].map(([d, w]) => { const q = (k * 1.5 + d) % 1; return [-55 - 24 * q, -94 + 2 * q + 2.6 * w * q, 3 + 4 * q, q] }); if (k < .96) g.put(g.over, () => sheet((_, h) => { for (const [x, y, n, q] of H) if (q > .06) h.l(q < .5 ? "SK" : "F3", [[x, y], [x - n, y + n * .2]], 1.2, 0, 1) })) }
    g.glow(...(v < 0 ? [o.x + 10 - quake, o.y - 10] : [-78, -18])); g.show(); yield 1
  }
  return g
}
export const sheet = (draw, own) => { const s = new Sheet(260, 240, 130, 210); draw(s, hand(s, SHOT)); return inked(s, own) }
// ---- all of it, for whoever begins it (evening.js): he sits in his chair and the ring is on his hand.
//   shot(i): told once, in the picture in which the gun goes off: which bat of the flock it was
//   When the shot is over, what is left of the bat goes into the gun (clads.js).
//   next: what the gun with the bat in it becomes, a generator (me, g, {called}), see glove.js. It puts back what the scene has changed on him
//   called: only handed on. If he's wanted, evening.js ends it all in that picture
export function* plays(me, {called = () => false, shot = () => {}, next = null} = {}) { if (!PLAYS) return; const g = Stage(me); g.fires = () => shot(g.prey?.i); yield* bothers(me, g); yield* hits(me, g); yield* clads(me, g); if (next) yield* next(me, g, {called}); homes(me, g.prey, 156) }
//   the bats he has scared off come home one after the other when it's over: before that nobody flies past it. The one he shot doesn't
export const homes = (me, shot = null, late = 60) => me.flock.filter(b => b.mode === "given" && b.fled && b !== shot).forEach((b, i) => {
  b.fled = false; me.run((function* () {
    yield late + 26 * i; Object.assign(b, {mode: "fly", x: clamp(b.r.x * 1.4, -100, 100), y: -GY - 24, fold: 1, near: 0, big: .92, phase: 1.6, down: true, tilt: 0, look: 0, sway: 0, push: 0, nod: 0, aside: 0, climb: 0, drop: 0, wake: 1, under: false, wide: false, mouth: 0, blink: 0, back: false})
    for (const d of [13, 15]) { b.y += d; yield 1 } b.down = false; b.fold = .4; b.tilt = b.x > 0 ? 40 : -40; yield 1; b.fold = 0; b.phase = 1.2; yield* returns(me, b)
  })(), "bat" + b.i)
})
// ---- painted beforehand, while he still sits there: a second life of him goes through all of it once, without a screen, and what takes long is kept (stage.js). When the scene comes, those parts are only laid down.
//   One part after each yield, whoever asks takes as many as there's time for. next: as in plays, so that what the gun becomes is painted in the same go
const DEAR = 2, OURS = /^(act|wretch|remains|clad|splatback|splat|pond|iron|forge|grasp|clings|gap|burst|glove)/, ROOM = /^(near[\d.]*)?(hang|toes|fl|spark|wax|stone|chair|skull|feet|falls|all|drops)/, NOTHING = {w: 1, h: 1, ox: 0, oy: 0, data: new Uint8Array(4), more: {heart: [0, 0]}}
export function* paints(stage, next = null) {
  if (!PLAYS) return; const l = new Life(7, {born: true}), todo = [], seen = new Set(), part = (key, make, once) => { if (!seen.has(key) && !ROOM.test(key) && (!once || OURS.test(key)) && !stage.needs(key)) todo.push([key, make]); seen.add(key); return NOTHING }, dry = {part, drawn: part, start() {}, dot() {}, sprite() {}, finish() {}}
  lap(l.s); l.s.band = {lit: 1, crack: 3}; l.s.gone_staff = true; const act = l.run(plays(l, {next}), "show")
  while (!act.over) { l.step(); if (act.over) break; draw(dry, l.state); yield; while (todo.length) { const [key, make] = todo.shift(), t = performance.now(), sheet = make(); if (performance.now() - t > DEAR) { stage.needs(key); stage.drawn(key, () => sheet) } yield } }
}
