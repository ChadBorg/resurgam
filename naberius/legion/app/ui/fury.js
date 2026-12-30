// The bat's half of the scene with the gun: it pesters him, he shoots it, its blood gets up again and becomes the six bullets. How it's drawn: wretch.js. Where the gun is: GUN in there, three numbers
import {ease, lerp, clamp} from "./play.js"
import {wretch, tongue, thread, bead, clot, splat, pond, burst, gap, smoke, wisp, iron, place, chamber, fist, on, reach, held, clings, burnt, GUN} from "./wretch.js"
import {SHOT, hand, inked} from "./pest.js"
import {MAT as M, Sheet, smooth} from "./paint.js"
import {flank, tendon, drape, RAW} from "./flank.js"
import {PAUSE, pulse, FIST} from "./smith.js"
import {grasp, wristAt, cuffAt, bent, through} from "./grasp.js"
import {CX, GY, draw} from "./scene.js"
import {Life} from "./room-life.js"
import {lap} from "./away.js"
import {forges, LONG, OUT as FREE, BLOWS as STRIKES} from "./forged.js"
import * as Forge from "./forged.js"
import {returns} from "./errand.js"
import {crosses, homes} from "./crosses.js"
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
// It lies on its side with its face to us, jaws open, and its claws have come to lie before his foot: one has to see who has paid for all this
const DEAD = {x: -88, y: -8, lean: 90, size: 1, curl: .1, nod: 92, bow: -48, neck: 14, long: 1, eye: "dead", jaw: 17, hole: 1, flat: .35, armN: [-98, -146], armF: [-40, -86], legN: [16, -100], legF: [-50, -110], wingN: [76, 104, .45, .8], wingF: [60, 80, .5, .8]}
const HIT = 25, GRABS = HIT - 6, BURNS = 48, BLOW = 64, ENDS = 114, THROWN = poses([[0, {...HOVER, size: 1, flat: 0}], [HIT - 14, {...HOVER}], [HIT - 11, {x: -109, y: -83, lean: 7, armN: [-60, -40]}], [GRABS, {x: -101, y: -80, lean: -7, armF: [-6, 24]}, ease.in], [HIT, {...HOVER, x: -100, y: -80, lean: -11, armN: [-20, 14], armF: [-6, 24], jaw: 12, size: 1}],
  // it's hit: its middle goes back, everything else is still where it was. And it's gone from there at once
  [HIT + 1, {x: -95, y: -74, lean: 4, curl: .62, nod: 14, bow: 8, eye: "hurt", jaw: 20, hole: 1, long: 1, wingN: [100, 70, .8, 1], wingF: [70, 40, .7, .9], armN: [-50, -20], armF: [6, 26], legN: [-4, 10], legF: [-24, 0]}, line], [HIT + 3, {x: -99, y: -81, curl: .8, lean: 10, size: .95}, line],
  [HIT + 5, {x: -104, y: -94, lean: 20, curl: .9, nod: 34, bow: 18, size: .84, wingN: [64, 30, .45, 1], wingF: [44, 10, .2, .9], armN: [-66, -34], armF: [10, 16], legN: [4, 6], legF: [-6, 0]}, line],
  // against the shelf: now it's the other way round, all of it is flung open
  [HIT + 8, {x: -106, y: -96, lean: 10, curl: -.3, nod: -30, bow: -26, long: .92, jaw: 24, size: .8}, line], [HIT + 10, {x: -104, curl: -.42, nod: -46, long: 1.04, wingN: [112, 84, .8, 1.1], wingF: [58, 44, -.8, 1.1], armN: [-64, -30], armF: [50, 96], legN: [-30, -76], legF: [-40, -100]}, fast], [HIT + 15, {x: -104, y: -95, lean: 4, curl: -.2, nod: -34, jaw: 22, wingN: [108, 80, .85, 1.1], wingF: [62, 48, -.8, 1.1]}],
  // for one moment it hangs there, its head sinks, and then the wall lets go of it: straight down, its wings and arms after it
  [HIT + 19, {jaw: 4}], [HIT + 21, {x: -106, y: -92, nod: 50, bow: 26, neck: 6, curl: .1, jaw: 2, wingN: [112, 90, .7, 1.05], wingF: [70, 60, -.6, 1], armN: [-60, -70], armF: [-40, -60], legN: [-76, -92], legF: [-84, -100]}], [HIT + 29, {x: -98, y: -24, lean: 12, nod: 30, bow: 0, long: 1.06, wingN: [116, 122, .9, 1.1], wingF: [86, 98, .7, 1.1], armN: [60, 86], armF: [96, 112], legN: [-70, -80], legF: [-90, -96]}, ease.in],
  // in among the candles, so hard that it bounces, and over
  [HIT + 30, {y: -17, long: .78, curl: .5, flat: .3, nod: 80}, line], [HIT + 33, {x: -94, y: -26, lean: 46, long: 1, curl: .2, nod: 60, wingN: [96, 80, .6, .9], armN: [10, -20], legN: [30, 10]}, fast], [HIT + 37, {...DEAD}, ease.in], [HIT + 38, {y: -10, flat: .42}, line], [HIT + 40, {...DEAD}]])
// Whoever hangs near it lets go and is out of the picture in half a second. Those far over on the other side only stare
const flees = me => { for (const o of me.flock) if (o.mode === "hang") { const d = o.r.x < 0 ? -1 : 1, late = 1 + Math.round(Math.abs(o.r.x + 98) / 60); if (o.r.x > 90) { me.run((function* () { yield late; o.wake = 1; for (const [v, n] of [[3, 2], [5, 3], [2, 2], [-3, 3], [-1, 3], [0, 40]]) { o.push = v; yield n } o.wake = .5; yield 60; o.wake = 0 })()); continue }
  me.stop("bat" + o.i); me.run((function* () { yield late; o.wake = 1; o.push = 2 * d; yield 1; if (o.r.on) me.run(me.springs(o.r.on)); let x = o.r.x, y = o.r.y + 16 - GY, vx = 0, vy = 1.6; Object.assign(o, {mode: "fly", fled: true, x, y, phase: 0, fold: .6, big: o.r.kind === "tiny" ? .4 : .68, tilt: 0, mouth: 1, near: 0, look: 0, back: true, under: false, wide: false, grip: false, down: false}); while (Math.abs(x) < 150 && y > -232) { yield 1; vx += 1.1 * d; vy -= .95; x += vx; y += vy; o.x = x; o.y = y; o.phase += 1.7; o.fold = Math.max(0, o.fold - .3); o.tilt = d * Math.min(14, Math.abs(o.tilt) + 3) } o.back = false; o.mode = "given" })(), "bat" + o.i) } }
// ---- (1) it won't leave him alone. One of the flock comes down, once round his heads, and then it's right before us, screaming into his face. He swats at it without looking, with the back of his hand. It's back at once. The second time he means it, and hits only air. Then nobody moves any more
//   how far down his knees are from his lap, for the shut book
export const KNEES = 20
const COMES = 46, SWAT = COMES + 46, SLAP = SWAT + 50, DRAW = SLAP + 44, MADE = DRAW + LONG + 12, BACK = {wingN: [128, 104, 1, 1], wingF: [96, 70, .9, .9]}
const FLIES = poses([[COMES, {x: -150, y: -134, lean: -16, curl: .2, nod: 4, bow: 0, neck: 12, jaw: 4, eye: "wild", hole: 0, long: 1, flat: 0, size: .86, armN: [-60, -20], armF: [-30, 0], legN: [-90, -70], legF: [-110, -80], ...BACK}], [COMES + 12, {x: -98, y: -110, lean: 6, size: 1, legN: [-60, -20], legF: [-90, -50]}, fast], [COMES + 17, {x: -94, y: -106, lean: -8, jaw: 14}],
  // into his face, and twice it pokes at his nose
  [COMES + 24, {armN: [-50, -10]}], [COMES + 27, {x: -90, lean: -14, armN: [2, 6], nod: -2}, fast], [COMES + 30, {x: -94, lean: -6, armN: [-50, -10], nod: 6}], [COMES + 33, {x: -90, lean: -14, armN: [2, 6], nod: -2}, fast], [COMES + 36, {x: -94, lean: -6, armN: [-50, -10], nod: 6}],
  // the back of his hand comes, and it isn't there any more
  [SWAT + 5, {x: -94, y: -106, lean: -4, jaw: 14}], [SWAT + 9, {x: -108, y: -134, lean: 26, curl: .5, nod: 22, jaw: -4, armN: [-60, -50], legN: [-20, -30], legF: [-40, -40]}, fast], [SWAT + 16, {x: -106, y: -138, lean: 14, curl: .2, nod: 16}], [SWAT + 24, {x: -92, y: -116, lean: -12, nod: 8, jaw: 16, armN: [-40, 0], legN: [-60, -20], legF: [-90, -50]}],
  // closer still, and louder
  [SWAT + 34, {x: -92, y: -108, lean: -16, nod: 2, jaw: 20}], [SLAP - 18, {legN: [-60, -20], legF: [-90, -50]}], [SLAP - 13, {legN: [-104, -84], legF: [-128, -112]}, fast], [SLAP - 3, {x: -94, y: -106, lean: -14, nod: 0, jaw: 20}],
  [SLAP, {x: -100, y: -132, lean: 8, curl: .6, nod: 20, jaw: -4, armN: [-70, -90], legN: [-10, -50], legF: [-20, -60]}, fast], [SLAP + 3, {x: -104, y: -148, lean: 18, curl: .3}, fast], [SLAP + 14, {x: -100, y: -140, lean: 6, curl: .12, nod: 14, jaw: -4, legN: [-60, -20], legF: [-90, -50], armN: [-50, -10]}],
  [SLAP + 30, {x: -92, y: -81, lean: -4, nod: -4, jaw: 4}], [DRAW, {x: -92, y: -78, lean: -4, nod: -4, jaw: 12, armN: [-50, -10], eye: "wild"}],
  // what he does to the other one it sees too: it shuts its mouth and backs off, at each of the worst blows again. Then it's angrier than afraid
  [DRAW + FREE + STRIKES[0], {x: -105, y: -90, lean: 14, nod: 12, jaw: -3, eye: "wide", armN: [-60, -60]}, fast], [DRAW + FREE + STRIKES[1] + 6, {x: -100, y: -82, lean: 2, nod: 2}], [DRAW + FREE + STRIKES[3] + 2, {x: -107, y: -92, lean: 15, nod: 14, armN: [-64, -80]}, fast], [DRAW + FREE + STRIKES[5], {x: -101, y: -84, lean: 4, nod: 4, jaw: -3, eye: "wild", armN: [-60, -40]}], [MADE - 8, {x: -105, y: -82, lean: 2, nod: -6, jaw: 10, armN: [-50, -10]}]])
// a big, heavy animal: slow and not too wide, so that no place in the picture turns between light and dark more than three times in a second (ALL-55)
const beats = (o, t, fall = 0) => { const b = Math.sin((t - 9) * .292); o.y -= 1.5 * b; o.wingN = [128 + 21 * b - fall, 104 + 30 * b - fall, 1, 1]; o.wingF = [96 + 15 * b, 74 + 23 * b, .9, .9]; return b }
//   his free hand: [moment, wrist, how he holds it, more]. In the air the elbow comes from the wrist, on the chair it's where it always lies. On the book under.js knows it, and only the cuff goes by the one given here up: his shoulder
const HAND = [[0, [20, -64], "rests", {loose: 0, at: [55, -54]}], [SWAT - 5, [25, -65], "swing", {roll: 12, at: [43, -39], free: true}], [SWAT - 3, [36, -66], "swing", {roll: 20, at: [52, -41], free: true}], [SWAT, [58, -78], "swing", {roll: 50, up: 1}], [SWAT + 2, [80, -92], "swing", {roll: 76, up: 3}], [SWAT + 4, [88, -108], "cramp", {how: .3, roll: -24, up: 5}], [SWAT + 5, [92, -109], "cramp", {how: -.4, roll: 14, up: 5}], [SWAT + 7, [94, -101], "cramp", {how: -.8, roll: 44, up: 4}], [SWAT + 14, [91, -95], "cramp", {how: .3, roll: 36, up: 3}], [SWAT + 17, [66, -76], "swing", {roll: 50, up: 1}], [SWAT + 18, [38, -67], "swing", {roll: 20, at: [52, -41], free: true}], [SWAT + 19, [28, -65], "swing", {roll: 14, at: [45, -40], free: true}], [SWAT + 20, [20, -64], "rests", {loose: 3, at: [55, -54]}],
  // he has had enough: up it goes, open, and down. After that it holds on to the arm of the chair
  [SLAP - 17, [25, -65], "swing", {roll: 12, at: [43, -39], free: true}], [SLAP - 15, [36, -67], "swing", {roll: 20, at: [52, -41], free: true}], [SLAP - 14, [43, -70], "swing", {roll: 30, at: [56, -44], free: true}], [SLAP - 13, [51, -76], "swing", {roll: 42, at: [61, -47], free: true}], [SLAP - 12, [58, -84], "swing", {roll: 55, up: 2}], [SLAP - 10, [72, -110], "cramp", {how: .4, roll: 6, up: 5}], [SLAP - 7, [71, -121], "cramp", {how: 0, roll: 10, up: 7}], [SLAP - 2, [69, -123], "cramp", {how: -.4, roll: 16, up: 7}], [SLAP, [94, -106], "cramp", {how: -.6, roll: -10, up: 5}], [SLAP + 1, [100, -88], "cramp", {how: -.7, roll: 30, up: 3}], [SLAP + 2, [95, -66], "cramp", {how: -.7, roll: 118}], [SLAP + 3, [89, -57], "cramp", {how: -.5, roll: 146}], [SLAP + 8, [88.6, -57.7], "cramp", {at: [61, -46], free: true, how: 0.1, roll: 139}], [SLAP + 9, [89.7, -54.8], "cramp", {at: [61, -46], free: true, how: 0.1, roll: 143}], [SLAP + 10, [90.3, -49.7], "cramp", {at: [61, -46.6], free: true, how: 0.15, roll: 148}], [SLAP + 11, [88.4, -41.8], "cramp", {at: [61, -47.6], free: true, how: 0.2, roll: 156}], [SLAP + 12, [81.1, -33.3], "cramp", {at: [61, -49], free: true, how: 0.25, roll: 168}], [SLAP + 13, [69.1, -31.4], "cramp", {at: [60.6, -50.6], free: true, how: 0.3, roll: 178}], [SLAP + 14, [59.8, -36.4], "lie", {at: [60.4, -52.4], free: true}], [SLAP + 15, [55.7, -42.2], "lie", {at: [60, -54], free: true}], [SLAP + 16, [54, -46], "lie", {at: [60, -55]}]]
const elbowOf = ([, w, , o]) => o.at || elbow(w, o.up || 0, -1)
export function* bothers(me, g = Stage(me)) {
  const {s} = me, {left: l, right: r, mid: m, armL: L} = s; me.up = true; const b = me.flock.filter(o => o.mode === "hang").sort((a, c) => Math.abs(a.r.x + 34) - Math.abs(c.r.x + 34))[0]; g.prey = b
  if (b) me.run((function* () { me.stop("bat" + b.i); yield* me.stirs(b); yield* me.drop(b); me.onSound?.("wings"); b.wake = 1; yield* me.fly(b, [[24, -152], [70, -138]], 7); b.under = true; yield* me.fly(b, [[30, -150], [-50, -150], [-104, -146]], 9, {bank: 5}); b.big = 1; yield* me.fly(b, [[-134, -140], [-160, -132]], 3); b.under = false; b.mode = "given" })(), "comes")
  const lies = s.book.y, made = forges(me, g), slept = l.tip || 0          // the near head may have nodded off over the book: it comes up slowly
  for (let t = 0; t < MADE; t++) {
    me.t = -400 + t; let i = 0; while (i < HAND.length - 1 && HAND[i + 1][0] <= t) i++; const [t0, w0, what, o0] = HAND[i], n = HAND[i + 1], k = n ? clamp((t - t0) / (n[0] - t0), 0, 1) : 0, moves = n && n[0] - t0 < 8, up = moves ? lerp(o0.up || 0, n[3].up || 0, k) : o0.up || 0, w = moves ? mid(w0, n[1], k) : w0
    Object.assign(L, {gun: null, what, how: 0, out: 0, lit: 0, free: !o0.at, quick: o0 !== HAND[0][3] && what !== "rests" && what !== "lie", ...o0, wrist: w, elbow: o0.at || n?.[3].at ? moves ? mid(elbowOf(HAND[i]), elbowOf(n), k) : elbowOf(HAND[i]) : elbow(w, up, -1), roll: moves && n[2] === what ? lerp(o0.roll || 0, n[3].roll || 0, k) : o0.roll || 0, turns: 1, loose: o0.loose || 0}); s.lowL = -up
    // what he makes of it: an ear, then a lid, then all three
    l.lid = t < COMES + 14 ? 1 : t < SWAT + 28 ? .5 : 0; l.ear = [COMES + 16, COMES + 28, COMES + 34].some(v => t >= v && t < v + 4) ? -.8 : t > SLAP - 16 ? 1 : 0; l.tip = [COMES + 27, COMES + 33].some(v => t >= v && t < v + 3) ? 6 : Math.round(slept * (1 - ease.both(clamp((t + 1) / 10, 0, 1)))); l.jaw = t > SLAP - 12 && t < SLAP + 6 ? .5 : 0; m.lid = t < SWAT + 28 ? .5 : .3; m.look = t < COMES + 20 ? 0 : t < SWAT + 26 ? 0 : -1; m.down = t < SWAT + 26 ? .8 : 0; r.lid = t < SWAT + 30 ? .5 : 0; r.ear = t > SLAP - 12 ? .6 : 0; r.look = t > SWAT + 30 ? -1 : 0; s.chest = t >= SLAP - 12 && t < SLAP ? 1 : 0; s.hush = lerp(0, .5, clamp((t - SLAP - 6) / 24, 0, 1))
    if (t === SWAT + 3) { me.onSound?.("cloth"); me.onSound?.("wings", .7) } if (t === SLAP) { me.onSound?.("wings"); me.onSound?.("cloth", 1) } if (t === SLAP + 2) { me.air.blows({x: CX - 86, y: GY - 50, k: 1, long: 3, fast: 12, far: 90}); s.hop = 1; me.onSound?.("thud", .6); me.onFeel?.("tap") } if (t === SLAP + 3) s.hop = 0; if ([COMES + 12, COMES + 26, SWAT + 26, SWAT + 38, DRAW].includes(t)) me.onSound?.("screech", .6)
    if (t >= COMES) { const o = FLIES(t); beats(o, t, o.lean > 6 ? 10 : 0); if (o.jaw > 2) o.jaw += 3 * Math.sin(t * .42 + 1); g.bat(o); if (t % 8 === 0 && t < SLAP + 20) me.air.blows({x: CX + o.x, y: GY + o.y, k: .3, long: 2, fast: 9, far: 70}); g.glow(o.x + 10, o.y - 10) }
    // the blow shakes his chair, and the shut book slides out of his lap onto his knees. So nothing lies behind the gun but his own black chest
    s.book.y = lies + Math.round(KNEES * ease.in(clamp((t - SLAP - 1) / 5, 0, 1))); if (t === SLAP + 6) { me.onSound?.("laid", .7); s.hem = 1 } if (t === SLAP + 8) s.hem = 0
    // and all at once there's the gun
    if (t >= DRAW) { if (made.next().done) { g.made = true; g.show() } else { s.act = {right: true, behind: [...g.back, ...g.mid], before: g.over, lamps: g.lamps}; g.back = []; g.mid = []; g.over = []; g.lamps = [] } } else { s.act = {behind: g.back, before: g.over, lamps: g.lamps}; g.back = []; g.over = []; g.lamps = [] }
    yield 1
  }
  return g
}
// What is left of it, picture by picture: k how far it's burnt, gone how much of the husk and of its blood is there no longer, 1 is all. After the shot whoever goes on with the scene calls g.rests(gone) once a picture, and with 1 the candles it has put out burn again
const LAID = {...DEAD, cold: true}, WICK = [-12, -7]
const rests = (g, k, gone = 0, s = null) => {
  const {x, y, ...p} = near(LAID, 20); if (gone < 1) { if (s) g.back.unshift({key: `splat1.1,${g.run},${gone}`, make: () => splat(1.1, g.run, gone), x: g.wall[0], y: g.wall[1], once: true}); const pool = near((g.pool || 0) * (1 - gone), 24); if (pool > .04) g.put(g.back, () => pond(pool), -70, 5, "pond" + pool); g.put(g.back, () => burnt(wretch(p), k, WICK, gone), x, y, `wretch-burnt${k},${gone}`) }
  const heat = near(Math.sin(Math.PI * Math.min(1, k * 1.05)) ** .7 * (1 - gone), 20); if (heat > 0 && k < 1) g.lamps.push({x: x - 6, y: y - 16, z: 22, r: 52, k: 1.3 * heat, own: 0})
  if (s?.wicks && gone) { for (const i of [0, 1, 2]) if (gone < 1 && gone > .3 + .2 * i) s.wicks["4," + i] = "spark"; else if (gone >= 1) delete s.wicks["4," + i]; if (gone >= 1 && !Object.keys(s.wicks).length) s.wicks = null }
}
export function* hits(me, g = Stage(me)) {
  const {s} = me, {left: l, right: r, mid: m} = s; me.up = true; s.band = null; me.t = 0; const q = me.rand
  let run = 0, wall = null
  const threads = [[], [], []]; for (let t = 0; t < HIT + ENDS; t++) {
    me.t = t; const u = t - HIT, o = THROWN(t)
    // it leaps and has the barrel in its claws, and tears at it
    if (t >= GRABS - 3 && u < 1) { const hold = [3 - FIST[0], 5.5 - FIST[1]], B = g.at(hold), k = clamp((t - GRABS + 3) / 3, 0, 1); o.armN = mid(o.armN, reach(o, B), k); if (k === 1) { o.grab = true; const A = near(g.aim, 1), p = t % 3 ? 0 : .6; g.put(g.over, () => clings(A, p), ...B, `clings${A},${p}`) } }
    if (u < 0) { beats(o, Math.min(t, HIT - 4) + MADE); o.jaw = 7 + 3 * Math.sin((t + MADE) * .42 + 1); o.nod = -4 + 2 * Math.sin(t * .5); m.look = -1; l.ear = u > -5 ? 1 : .3; l.lid = .4; l.jaw = 0; l.y = -Math.min(4, t) }          // his near head lifts its chin off the hammer
    // the gun: it's still while it's all still, then it jumps
    const kick = u < 1 ? 0 : [9, 21, 20][u - 1] ?? 20 * (1 - ease.both(clamp((u - 3) / 9, 0, 1))), lifts = ease.both(clamp((u - BLOW + 14) / 9, 0, 1)) * (1 - ease.both(clamp((u - BLOW - 14) / 10, 0, 1))), sinks = ease.both(clamp((u - BLOW - 14) / 12, 0, 1)); g.aim = GUN.aim + kick + 20 * lifts - 9 * sinks          // lifts: the mouth of the barrel comes up before the teeth of his near head. sinks: it's done, and he lets it down a little
    g.grip = [GUN.grip[0] + .22 * kick + 3 * lifts + 3 * sinks, GUN.grip[1] - .16 * kick - 2 * lifts + 4 * sinks]; g.raise = near(.08 * kick, 1)
    if (u === 0) { g.fires?.(); me.onSound?.("boom", .85); me.onFeel?.("pulse"); s.chest = 2; s.hem = 3; s.sag = 1 } if (u >= 0 && u < 3) me.air.bursts(CX + g.at(GUN.mouth)[0], GY + g.at(GUN.mouth)[1])
    // his near head hates the noise: it's flung up and away from the barrel. Later it's the one that blows the smoke off
    if (u >= 0) { const k = u < 5 ? 1 : Math.max(0, 1 - (u - 5) / 12), b = u - BLOW, bend = ease.both(clamp((b + 12) / 8, 0, 1)) * (1 - ease.both(clamp((b - 14) / 9, 0, 1))); Object.assign(l, {x: Math.round(12 * k), y: Math.round(-12 * k + 1 * bend), tip: Math.round(20 * k - 4 * bend), jaw: b >= -1 && b < 11 ? .36 : b > -8 && b < -1 ? .2 : 0, ear: u < 14 ? 1 : .2, lid: b > 12 && b < 34 ? .6 : .4}); m.x = Math.round(2 * k); r.x = Math.round(2 * k); s.chest = u < 6 ? 2 : u < 12 ? 1 : b > -9 && b < 0 ? 1 : 0; s.hem = u < 6 ? 3 : 0; s.sag = u < 6 ? 1 : 0; m.look = -1; m.down = u > 20 && u < 44 ? .5 : 0 }
    g.load = u < 1 ? 6 : 0; g.cock = u < 1 ? ease.both(clamp((u + 15) / 7, 0, 1)) : u < 3 ? 0 : .5 * Math.max(0, 1 - (u - 3) / 14); g.pull = u > -4 && u < 9 ? 1 : 0; g.charge = 0; g.squeeze = u < 0 ? g.cock * (.7 + .3 * Math.sin(t * 1.4)) : Math.max(0, 1 - u / 10); if (u === -8) { me.onSound?.("click", .8); me.onFeel?.("tap") }          // cocking it tears its jaws open, and when it goes off they snap shut
    s.hush = u < 0 ? .5 : u < 6 ? .7 : lerp(.7, .45, clamp((u - 6) / 20, 0, 1)); const [mx, my] = g.at(GUN.mouth)
    // what goes out behind it: torn ropes, all one way, up and back
    if (u >= 1 && u < 11) { const f = [0, .7, .95, 1, 1.06, 1.12, 1.2, 1.3, 1.4, 1.5, 1.6][u], fall = Math.max(0, u - 4), [bx, by] = [-106, -88]; g.put(g.back, () => { const s = new Sheet(260, 240, 130, 210), h = hand(s, SHOT); for (const [i, [a, d, w, bend]] of [[170, 26, 6, 5], [142, 34, 8, -7], [118, 48, 7, 8], [98, 42, 5, -6], [76, 34, 4, 5]].entries()) { const lo = Math.min(.8, fall * .14), P = [0, .16, .32, .48, .64, .82, 1].map(v => lo + (1 - lo) * v).map(v => { const D = d * f * v, q = bend * Math.sin(v * 4.6 + i); return [bx + D * Math.cos(a * R) - q * Math.sin(a * R), by - D * Math.sin(a * R) - q * Math.cos(a * R) + fall * fall * .55 * v] }); if (fall < 3) tongue(h, P, w * (1 - .12 * fall), fall ? 1 : 0, i); else thread(h, P, w * .5, u, i + 1); const e = P.at(-1); clot(h, [e[0] + 5 * Math.cos(a * R), e[1] - 5 * Math.sin(a * R)], w * .26, i); clot(h, [e[0] + 10 * Math.cos((a + 9) * R), e[1] - 10 * Math.sin((a + 9) * R)], w * .16 + .4, i) } return inked(s) }) }
    if (u === 3) for (let i = 0; i < 18; i++) { const a = (110 + 90 * q()) * R, v = 3 + 5 * q(); g.drops.push({x: -108, y: -96, vx: v * Math.cos(a) * .7, vy: -v * Math.sin(a) - 1, w: 1.4 + 1.8 * q(), f: 12 * q()}) }
    if (u > 8 && u < 60 && u % 5 === 0) g.drops.push({x: o.x + 6, y: o.y + 8, vx: .3, vy: .5, w: 1.8, f: 10})
    if (u >= 8) { g.wall = wall ||= [-105, -98]; g.run = run = Math.max(run, u < 21 ? (u - 8) * .8 : Math.min(62, o.y + 98 + 8)); const R_ = near(run, 1), kk = u === 8 ? .8 : 1.1; g.back.unshift({key: `splat${kk},${R_}`, make: () => splat(kk, R_), x: wall[0], y: wall[1], once: true}) }
    if (u === 4) flees(me); if (u === 8) { me.onSound?.("thud", .85); me.onSound?.("wet", .6); me.onFeel?.("thud"); s.hop = 1 } if (u === 9) s.hop = 0
    // it comes down among the candles behind the chair's arm, and they hiss and are out
    if (u === 30) { me.onSound?.("thud", 1); me.onSound?.("wet", .8); me.onFeel?.("thud"); s.hop = 1; s.wicks = {...s.wicks, "4,0": "out", "4,1": "out", "4,2": "out"}; me.air.blows({x: CX - 92, y: GY - 18, k: .9, long: 5, fast: 9, far: 60}); for (let i = 0; i < 20; i++) { const a = (30 + 120 * me.rand()) * R, v = 2.4 + 3.6 * me.rand(); g.drops.push({x: -96 + 14 * (me.rand() - .5), y: -14, vx: v * Math.cos(a), vy: -v * Math.sin(a), w: 1.2 + 1.8 * me.rand(), f: 14 * me.rand()}) } for (let i = 0; i < 9; i++) me.puff(-90 + 6 * (i % 3), -40 - i, {vx: .1 * (i % 3 - 1), vy: -.6, g: 0, slow: .99, life: 18 + i, m: M.mist, lift: 1}) } if (u === 31) s.hop = 0
    if (u === 37) { me.onSound?.("thud", .6); me.onFeel?.("tap") }
    o.beat = [42, 43, 44].includes(u) ? 1 : 0; if (u === 42) { me.onSound?.("beat"); me.onFeel?.("tap", .5) } o.cold = u > 45; g.pool = near(ease.out(clamp((u - 38) / 40, 0, 1)), 24)
    if (u < BURNS) { if (g.pool) g.put(g.back, () => pond(g.pool), -70, 5, "pond" + g.pool); g.bat(o) } else rests(g, near(u < BLOW + 2 ? .16 * (u - BURNS) / (BLOW + 2 - BURNS) : u < BLOW + 14 ? lerp(.16, .5, (u - BLOW - 2) / 12) : lerp(.5, 1, clamp((u - BLOW - 14) / 30, 0, 1)), 40))
    fly(g)
    // the fire stays where the mouth was when it went off: the gun is already on its way up
    if (u === 0 || u === 1) g.fire = {at: [mx, my], A: near(g.aim, 1)}
    if (u >= 0 && u < 4) { const n = [0, 1, 3, 4][u], {at: [fx, fy], A} = g.fire, [gx, gy] = g.at(GUN.slit); if (u < 2) g.put(g.over, () => gap(u, A, GUN.slits), gx, gy, `gap${u},${A}`); g.put(g.over, () => burst(n, A, GUN.fire), fx + 2, fy, `burst${n},${A}`); g.lamps.push({x: fx - 10, y: fy, z: 24, r: [70, 100, 90, 60][u] * GUN.fire, k: [1.2, 1.7, 1.2, .6][u]}) }
    // the smoke: two short torn threads that the shot still carries along, and one that goes on rising from the mouth until he blows it off
    const b = u - BLOW, jet = b >= 0 && b < 11 ? 1 - b / 14 : 0
    for (const [i, [from, to, vx, vy, life]] of [[6, BLOW + 1, -.1, -1.3, 34], [3, 9, -1.7, -.5, 20], [4, 11, -.8, -1.4, 24]].entries()) {
      const P = threads[i]; for (const p of P) { p.a += 1 / life; const wind = Math.max(0, p.a - .25), hit = jet * (.3 + Math.exp(-(((p.y - my + 10) / 14) ** 2))); p.vx += .16 * Math.sin(p.n * .42 + i * 2 + t * .1) * wind - (.45 + .22 * (p.n * 7 % 5)) * hit; p.vy += .4 * hit * (p.n % 3 - .7) - .02; p.vx *= .93; p.vy = Math.max(-1.9, p.vy * .985); p.x += p.vx; p.y += p.vy }
      threads[i] = P.filter(p => p.a < 1); if (u >= from && u < to) threads[i].push({x: mx, y: my - 3, vx, vy, a: 0, n: t}); const W = threads[i].map(p => [p.x + 2 * Math.sin(p.n * .36 + i) * clamp(p.a * 5, 0, 1), p.y, p.a, p.n]).reverse(); if (W.length > 1) g.put(g.over, () => sheet((_, h) => wisp(h, W, i)))
    }
    if (b === -10) me.onSound?.("breath", 1); if (b === 0) { me.onSound?.("huff", .8); me.air.blows({x: CX + mx + 10, y: GY + my, dir: -1, k: .9, long: 12, fast: 9, far: 120}) } if (u === BURNS) me.onSound?.("lit")
    if (b >= 0 && b < 12) { const k = b / 11, H = [[0, 1], [.34, -.7], [.6, .5]].map(([d, w]) => { const q = (k * 1.5 + d) % 1; return [-57 - 26 * q, -95 + 5 * q + 3.4 * w * q, 4 + 5 * q, q] }); if (k < .96) g.put(g.over, () => sheet((_, h) => { for (const [x, y, n, q] of H) if (q > .06) h.l(q < .5 ? "SK" : "F3", [[x, y], [x - n, y + n * .2]], 1.2, 0, 1) })) }
    g.glow(o.x + 10, o.y - 10); g.show(); yield 1
  }
  g.rests = (gone = 0) => rests(g, 1, gone, s); g.wall = wall; g.run = near(run, 1); return g
}
// ---- (3) he breaks it open, and it's a body he breaks: its arm is the hinge and is torn straight. It sticks, the sinews over its elbow stretch, it screams, and they tear (TEAR). Its star comes out of the drum, empty, and six chambers want blood.
// What's left of the bat gets up, out of the pool, down from the wall, the last out of its heart, and crawls along the torn arm into the gun's open chest. There sits the heart, it drinks, and with every beat it pushes one drop up into the drum: six beats, six bullets (FULL). With each the stone beats harder and faster
const FROM = [[-96, 1], [-105, -60], [-60, 1], [-78, -12]], OPEN = 8, TEAR = OPEN + 14, START = [27, 32, 38, 44], WAY = 32, OUT = 36, FULL = [52, 63, 73, 82, 90, 97], PUSH = 105, SHUT = 112
//   from its heart up into the drum, where smith.js draws them: from, to, how far they sag
const VEINS = [[[-22, -18], [-21.4, -5.6], 3], [[-21, -14], [-24, -4], 4], [[-23, -10], [-28, -4], 3]]
export function* rises(me, g) {
  const {s} = me, {left: l, mid: m} = s; let high = 0, gasp = 0
  for (let t = 0; t < SHUT + 30; t++) {
    me.t = 1000 + t; const gone = i => clamp((t - START[i]) / 22, 0, 1), dry = (gone(0) + gone(2)) / 2, clean = gone(1), o = t - OPEN, c = t - SHUT, torn = t - TEAR, pull = o > 3 && torn < 0, jolts = Math.sin(t * .8), full = FULL.filter(v => t >= v).length, now = FULL.indexOf(t)
    // the gun: broken open with one flick, beside his shoulder and away from what lies there; shut with another
    g.open = o < 0 ? 0 : c >= 0 ? [.7, .34, .05, 0][Math.min(3, c)] : torn >= 0 ? [.7, 1, 1.08, 1.05, 1.02, 1][Math.min(5, torn)] : o < 4 ? [.14, .3, .42, .46][o] : .46 + .12 * (o - 4) / 10 + .02 * jolts; g.tear = o < 0 || c > 1 ? 0 : torn >= 0 ? [.7, .8, .8, .96][Math.min(3, torn)] : lerp(.1, .7, o / 14); high = ease.both(clamp((o + 6) / 12, 0, 1)) * (1 - ease.both(clamp((c - 1) / 12, 0, 1))); g.aim = GUN.aim + 5 * (c < 0 ? high : [.72, .3, .02, 0][Math.min(3, c)]) + (o < -3 ? 0 : o < 0 ? 3 : o < 4 ? -3 : pull ? -3 - (o - 4) / 10 + .2 * jolts : torn < 4 ? 3 : c < -3 ? 0 : c < 0 ? 4 : c < 2 ? 0 : c < 5 ? -5 : c < 10 ? lerp(-5, 0, (c - 4) / 5) : 0); g.grip = [GUN.grip[0] + 2 * high, GUN.grip[1] - 1 * high + (torn >= 0 && torn < 4 ? 2 : c >= -3 && c < 0 ? -3 : c >= 0 && c < 4 ? -4 : 0)]; g.high = high
    // what it feels: its jaws are its scream, its stone is how much life is in it
    if (now >= 0) gasp = 1; g.load = full; g.star = clamp((torn - 4) / 6, 0, 1) * (1 - clamp((t - PUSH) / 5, 0, 1)); g.bleed = t >= OUT + 8 && t < SHUT ? 1 : 0; g.pull = 0; g.squeeze = Math.max(o >= 0 && torn < 10 ? .8 + .2 * jolts : 0, ...FULL.map(v => (t > v - 9 && t <= v - 6 ? (t - v + 9) / 3 : t > v - 6 ? 1 - (t - v + 6) / 4 : 0)))
    g.cock = o < 0 ? 0 : c >= 0 ? [.5, .2, 0][Math.min(2, c)] : pull || torn < 0 ? lerp(.2, .7, clamp(o / 14, 0, 1)) + .1 * jolts : torn < 18 ? .9 + .1 * jolts : Math.max(.2, .9 - (torn - 18) / 14) + .4 * gasp; g.cock = clamp(g.cock, 0, 1); gasp = Math.max(0, gasp - .16)
    g.charge = c >= 0 ? 6 : full
    if (o === 0) { me.onSound?.("click", 1); me.onFeel?.("tap") } if (o === 4) me.onSound?.("coils", .6); if (torn === 0) { me.onSound?.("rips", 1); me.onSound?.("screech", .7); me.onFeel?.("thud"); for (let i = 0; i < 12; i++) { const [a, b] = g.at(GUN.wound, i % 2), v = 1.6 + 3 * me.rand(), w = (40 + 100 * me.rand()) * R; g.drops.push({x: a, y: b, vx: v * Math.cos(w), vy: -v * Math.sin(w), w: 1.2 + 1.4 * me.rand(), f: 8 * me.rand()}) } } if (torn > 2 && t < SHUT && t % 13 === 0) { const [a, b] = g.at(GUN.wound, false); g.drops.push({x: a, y: b + 5, vx: 0, vy: .4, w: 1.4, f: 8}) } if (c === 3) { me.onSound?.("locks"); me.onFeel?.("thud"); s.hop = 1 } if (c === 4) s.hop = 0; if (now >= 0) { me.onSound?.("click", .7); me.onSound?.("beat", .4 + .1 * full); me.onFeel?.("tap") }
    g.wiped = clean; if (g.wall && clean < 1) { const e = near(clean, 20); g.put(g.back, () => splat(1.1, g.run, e), ...g.wall, `splat1.1,${g.run},${e}`) }
    g.pool = Math.max(0, 1 - dry); if (dry < 1) { const p = near(1 - dry, 24), z = t % 6 < 3 && t > 12 ? 1 : -1; g.put(g.back, () => pond(p, z), -70, 5, `pond${p},${z}`) }
    g.bat(g.bat_); const C = g.at(GUN.face), heart = g.at([-17, -15], false), veins = VEINS.map(([a, b, low]) => { const u = g.at(a, false), w = g.at(b); return smooth([u, [(u[0] + w[0]) / 2, (u[1] + w[1]) / 2 + low], w], 6, false) }), cut = (way, a, b, n = 10) => Array.from({length: n}, (_, j) => along(way, lerp(a, b, j / (n - 1))))
    // it crawls: up, along the arm that has been torn straight, and in between the ribs
    for (let i = 0; i < 4; i++) {
      if (t < START[i] || c >= 0) continue; const T = t, u = clamp((t - START[i]) / WAY, 0, 1), [x0, y0] = FROM[i], side = [4, -4, 7, 1][i], way = smooth([[x0, y0], [x0 + 5, y0 - 15], mid([x0, y0], g.at([-60, 2 + side], false), .6), g.at([-52, 1 + side], false), g.at([-40, -1 + side * .7], false), g.at([-28, -5 + side * .4], false), heart], 6, false), e = ease.both(u)
      const root = u < .66 ? 0 : ease.in(clamp((t - START[i] - .66 * WAY) / 20, 0, 1)); if (root >= 1) continue; const P = cut(way, root * .96, e, 13).map(([x, y], j) => [x, y + 5 * Math.sin(Math.PI * j / 12) * (1 - e)]), last = P.at(-1); if (u > .15 && (t + i * 3) % 8 === 0) g.drops.push({x: P[6][0], y: P[6][1] + 2, vx: 0, vy: .4, w: 1.6, f: 8})
      g.put(g.mid, () => sheet((_, h) => { thread(h, P, 3 - root, T + 7 * i, root ? i + 2 : 0); if (u < .94) bead(h, last, 2.6, Math.atan2(last[1] - P[11][1], last[0] - P[11][0]) / R, T + 3 * i) }))
    }
    // out of its heart: at first three threads feel their way up, then a drop runs along them with every beat, and swells in its chamber
    if (t >= OUT && t < OUT + 8) { const k = (t - OUT + 1) / 9, T = t; g.put(g.over, () => sheet((_, h) => { for (const [j, v] of veins.entries()) thread(h, cut(v, 0, ease.out(clamp(k * 1.3 - j * .15, .08, 1)), 6), 2, T + j, 0) })) }
    for (let i = 0; i < 6; i++) { const u = (t - FULL[i] + 7) / 4, T = t; if (u <= 0 || t >= FULL[i]) continue; const at = g.at(chamber(i, g.star)), v = veins[i % 3], P = u <= 1 ? along(v, u) : null; g.put(g.over, () => sheet((_, h) => (P ? bead(h, P, 2.4, -60, T) : clot(h, at, 1 + 1.7 * clamp((u - 1) * 1.3, 0, 1), i)))) }
    fly(g); Object.assign(l, {look: -1, lid: .3, ear: t > 90 ? .4 : 0, tip: 0, x: 0, y: -2 * near(high, 2)}); m.look = -1; m.down = t < 50 ? .7 : .4; m.lid = c > 3 ? .4 : .2; s.hush = .45; g.glow(-80, -30, 60, 1); g.lamps.push({x: Math.round(C[0]), y: Math.round(C[1]), z: 18, r: 30, k: .08 * full, own: 1}); g.show(); yield 1
  }
}
// ---- (3b) six hot bullets in a wet barrel: it smokes. One thread, straight, higher up it winds. He watches it for a moment, then the near head bends down to it and blows it off, away from himself, over the one that lies there. The mouth of the barrel points past everybody
const BLOWS = 40, OVER = 96
export function* blowsOff(me, g) {
  const {s} = me, {left: l, mid: m, right: r} = s; let P = []; const near_ = (v, a, b) => ease.both(clamp((v - a) / (b - a), 0, 1))
  for (let t = 0; t < OVER; t++) {
    me.t = 1500 + t; const u = t - BLOWS, bend = near_(t, BLOWS - 14, BLOWS - 3) * (1 - near_(t, BLOWS + 18, BLOWS + 32)), blow = u >= 0 && u < 13 ? 1 - u / 16 : 0
    // a little higher, and the hand tips it once when it's done
    const up = near_(t, 0, 12) * (1 - near_(t, OVER - 16, OVER - 2)); g.aim = GUN.aim + 1 * up + (u > 20 && u < 26 ? -3 : 0); g.grip = [GUN.grip[0], GUN.grip[1] + 3 * up]; g.open = 0; g.tear = 0; g.load = 6; g.star = g.bleed = g.pull = 0; g.cock = .1 + .1 * Math.sin(t * .31); g.charge = 6;          // full, it breathes: its ribs close round the drum and give way again
     g.squeeze = 0; g.raise = 0
    const [mx, my] = g.at([GUN.mouth[0] + 1, GUN.mouth[1] - 5]), life = 38, gives = t < OVER - 24 && !(u > 0 && u < 15)
    // each piece of it goes up by itself: what has left the barrel is only moved by the air
    for (const p of P) { p.a += 1 / life; const wind = Math.max(0, p.a - .3), jet = blow * (.25 + Math.exp(-(((p.y - my + 13) / 12) ** 2))); p.vx += (p.n > BLOWS ? .07 : .16) * Math.sin(p.n * (p.n > BLOWS ? .3 : .42) + t * .1) * wind - 1.3 * jet; p.vy += .4 * jet * (p.n % 3 - .7) - .02; p.vx *= .93; p.vy = Math.max(-1.9, p.vy * .985); p.x += p.vx; p.y += p.vy }
    P = P.filter(p => p.a < 1); if (gives) P.push({x: mx, y: my, vx: -.12, vy: -1.35, a: 0, n: t}); const W = P.map(p => [p.x + 2.6 * Math.sin(p.n * .36) * clamp(p.a * 5, 0, 1), p.y, p.a, p.n]).reverse()
    if (W.length > 1) { const T = W.map(q => [...q]); g.put(g.over, () => sheet((_, h) => wisp(h, T))) }
    // his breath: three short strokes that fly out of his mouth and thin out
    const hx = [-55, -94]; if (u >= 0 && u < 14) { const k = u / 13, H = [[0, 1], [.34, -.7], [.6, .5]].map(([d, w]) => { const q = (k * 1.5 + d) % 1; return [hx[0] - 3 - 26 * q, hx[1] + 3 + 5 * q + 3.4 * w * q, 4 + 5 * q, q] }), K = k; g.put(g.over, () => sheet((_, h) => { for (const [x, y, n, q] of H) if (q > .06 && K < .96) h.l(q < .5 ? "SK" : "F3", [[x, y], [x - n, y + n * .2]], 1.2, 0, 1) })) }
    if (u === -10) me.onSound?.("breath", 1); if (u === 0) { me.onSound?.("huff", .8); me.air.blows({x: CX + mx + 10, y: GY + my, dir: -1, k: .9, long: 12, fast: 9, far: 120}) } if (u === 23) me.onSound?.("click", .4)
    Object.assign(l, {x: near(2 * bend, 1), y: near(3 * bend, 1), tip: near(-4 * bend, 1), jaw: u >= -1 && u < 14 ? .36 : u > -9 && u < -1 ? .2 : 0, lid: u > 16 && u < 60 ? .5 : .3, ear: 0, look: -1}); m.look = -1; m.down = .4; m.lid = u > 14 ? .5 : .3; s.chest = u > -10 && u < 0 ? 1 : u >= 0 && u < 12 ? -1 : 0
    g.bat(g.bat_); fly(g); s.hush = .45; g.glow(-80, -30, 60, 1); g.lamps.push({x: Math.round(mx), y: Math.round(my) - 14, z: 22, r: 26, k: near(.5 * near_(t, 0, 12) * (1 - near_(t, OVER - 14, OVER - 1)), 20)}); g.show(); yield 1
  }
}
export const sheet = (draw, own) => { const s = new Sheet(260, 240, 130, 210); draw(s, hand(s, SHOT)); return inked(s, own) }
const along = (P, k) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const l = k * L.at(-1); let i = 1; while (i < P.length - 1 && L[i] < l) i++; return mid(P[i - 1], P[i], clamp((l - L[i - 1]) / (L[i] - L[i - 1] || 1), 0, 1)) }
const off2 = ([x, y], a, l) => [x + l * Math.cos(a * R), y + l * Math.sin(a * R)]
// ---- (4) the gun wants the rest. The bat is awake again, and it sees it. The gun's own sinews shoot down and hook into its side, and that whole side is pulled over in one piece: hide, ribs and tendons (flank.js). It holds on to its own hide, and it loses. Rib after rib bites round the barrel, the hide goes tight over it, and what's left on the floor is an empty bag with a face
const TWITCH = 9, WAKE = 26, HOOK = 38, LIFT = 44, TUG = 72, HOLDS = 104, CRACK = 113, BAG = 134, END = 170
//   where each rib sits on the barrel, seen from his fist, how long it is, how it leans and how high it caught hold: no two alike. Between the second and the third is the stone with its hand of bone
export const SEATS = [[-102, .86, -.14, 2], [-91.5, 1.1, .12, -5], [-58, 1.2, -.2, 1], [-50, .84, .1, -4], [-41.5, 1.3, .3, 3]]
export const hoop = (g, [x, k, lean], clench = 0) => [[3, -15.4], [-1.4, -17.6], [-3.8, -21.6], [-4.4, -26.6], [-3.2, -31.4], [.8, -33.6 - 1.4 * k]].map(([a, b]) => g.at([x + a * k + lean * (b + 25), b + clench * (b > -26 ? -.8 : .8)]))
const AWAKE = {x: -72, y: -13, lean: 90, curl: .02, nod: 40, bow: 60, neck: 17, long: 1, eye: "wide", jaw: 14, hole: 1, flat: .14, hurt: 1, size: 1, armN: [-104, -120], armF: [-40, -86], legN: [16, -100], legF: [-50, -110], wingN: [76, 104, .45, .8], wingF: [60, 80, .5, .8]}
export function* pulls(me, g) {
  const {s} = me, {left: l, mid: m} = s, lies = g.bat_, over = v => 1 + 2.2 * (v - 1) ** 3 + 1.2 * (v - 1) ** 2
  for (let t = 0; t < END; t++) {
    me.t = 2000 + t; const w = ease.both(clamp((t - WAKE) / 9, 0, 1)), o = {}; for (const n in AWAKE) o[n] = typeof AWAKE[n] === "string" ? (t < WAKE ? (t >= TWITCH + 6 && t !== TWITCH + 9 && t !== TWITCH + 10 ? n === "eye" ? "wide" : lies[n] : lies[n]) : AWAKE[n]) : t < WAKE ? lies[n] ?? AWAKE[n] : mid(lies[n] ?? AWAKE[n], AWAKE[n], w)
    // it wasn't dead: first one claw, then the eye opens, it blinks, and only then it lifts its head
    if (t >= TWITCH && t < WAKE) { const c = [0, 9, 14, 6, 0, 0, 7, 10, 3][t - TWITCH] || 0; o.legN = [o.legN[0], o.legN[1] + c]; o.armN = [o.armN[0], o.armN[1] - (t > TWITCH + 8 ? 6 : 0)] }
    const lift = ease.both(clamp((t - LIFT) / (TUG - LIFT), 0, 1)), haul = t < TUG || t >= CRACK ? 0 : t < HOLDS ? .5 + .5 * Math.sin((t - TUG) * .4855 - 1.4) : 1, bag = t < CRACK ? 0 : ease.out(clamp((t - CRACK) / 16, 0, 1)), gone = clamp((t - BAG) / 12, 0, 1), still = t >= HOLDS && t < CRACK
    // the animal: pulled up by its side, bent over backwards. When it's torn off, it falls back and sinks in
    o.beat = t > WAKE && t % 16 < 4 && !still && !bag ? 1 : 0; o.cold = false; o.x -= (9 * lift - 3 * haul) * (1 - .5 * bag); o.y -= (3 * lift + 3 * haul) * (1 - bag) - 9 * bag; o.x += 19 * gone; o.y -= 9 * gone; o.bow -= 22 * lift * (1 - bag); o.nod += 14 * lift * (1 - bag); o.curl -= (.3 * lift + .1 * haul) * (1 - bag); o.flat = lerp(o.flat, 1.3, bag); if (bag > .7) { o.empty = true; const k = ease.both(clamp((t - CRACK - 8) / 14, 0, 1)); o.legN = mid(AWAKE.legN, [-66, -104], k); o.legF = mid(AWAKE.legF, [-84, -98], k); o.wingN = mid(AWAKE.wingN, [96, 100, .1, .8], k) } o.sunk = Math.max(.5 * lift, bag); o.ribs = 0; o.jaw = w < .2 ? o.jaw : still ? 24 : t < CRACK ? 8 + 14 * clamp(lift * .6 + haul, 0, 1) + 2 * Math.sin(t * .5) : lerp(20, 4, bag); o.nod += (still ? 0 : 5 * Math.sin(t * .3)) - 10 * haul * (1 - bag) + 60 * gone; o.bow -= 108 * gone; o.neck -= 3 * gone; o.hole = lerp(1, .45, bag); if (gone > .5) o.eye = "dead"; else if (bag > .5) o.eye = "hurt"
    // the gun is torn down by it and pulls back up
    g.aim = GUN.aim - 3 * lift * (1 - bag) - 2.6 * haul + (t >= CRACK && t < CRACK + 7 ? 6 - (t - CRACK) : 0); g.grip = [GUN.grip[0] - 1.6 * haul, GUN.grip[1] + 1.4 * haul]; g.open = 0; g.charge = 6; g.squeeze = haul
    // its ribs: first they lie in its side, then they stand up out of it and reach for the barrel, and at last each closes round it
    const feet = SEATS.map((_, i) => on(o, .12 + .14 * i, 9 - 2 * Math.abs(i - 2))), T0 = LIFT + 4, line = [0, .2, .4, .6, .8, 1], torn = t >= CRACK
    const ribs = SEATS.map((q, i) => {
      const born = ease.out(clamp((t - LIFT + 2 - 1.5 * Math.abs(i - 2)) / 11, 0, 1)), w = [.62, .9, 1, .84, .56][i], lying = line.map(v => on(o, .2 + .1 * i + .05 * Math.sin(Math.PI * v) + .02 * (i - 2) * v, 5 + born * lerp(-10 * w, 8 * w, v))), [tx, ty] = g.at([-91 + 12 * i, -20 + q[3]]), F = feet[i], len = Math.hypot(tx - F[0], ty - F[1]), u = Math.min(.8, 27 * q[1] / len), bow = (6.4 - .5 * i) * (1 - .3 * haul), up = line.map(v => { const k = 1 - u * (1 - v), b = bow * Math.sin(Math.PI * (.12 + .88 * v)); return [lerp(F[0], tx, k) + (ty - F[1]) / len * b, lerp(F[1], ty, k) - (tx - F[0]) / len * b] })
      const P = mid(lying, up, ease.both(clamp((t - T0 - 2.4 * Math.abs(i - 2)) / 20, 0, 1))), shut = clamp((t - CRACK - 2 - 3 * [3, 1, 0, 2, 4][i]) / 5, 0, 1); return shut > 0 ? mid(P, hoop(g, q, t > CRACK + 22 && t < CRACK + 30 ? 1 : 0), over(shut)) : P })
    // three sinews of the gun's own come first, and hook in
    if (t >= HOOK && t < T0 + 16) g.put(g.over, () => sheet((_, h) => { for (const [x, i, late] of [[-96, 0, 0], [-70, 2, 3], [-47, 4, 5]]) { const k = clamp((t - HOOK - late) / 4, 0, 1); if (k <= 0) continue; const a = g.at([x, -20]); tendon(h, a, mid(a, ribs[i][5], k), {slack: k < 1 ? 5 * Math.sin(k * 6) : 0, w: 1.6, raw: .4 + 3 * (1 - lift)}) } }, RAW))
    if (t >= LIFT) { g.side = {ribs, feet: torn ? null : feet}; const pull = torn ? 0 : clamp(lift * .7 + haul * .4, 0, 1), at = ([a, b]) => g.at([a, b]), W = [[-60, -20], [-42, -13]].map(at); g.put(g.over, () => sheet((q, h) => {
      flank(q, h, SHOT.RIM[0], {ribs, feet: torn ? null : feet, pull, gap: torn ? near(ease.out(clamp((t - CRACK - 6) / 8, 0, 1)), 4) : 0, shreds: torn ? lerp(20, 8, clamp((t - CRACK) / 20, 0, 1)) : 0, sway: torn ? 6 * Math.exp(-(t - CRACK) / 12) * Math.sin(t * .8) : 0, thick: torn ? 2.6 : 3.2})
      if (!torn && t > TUG - 8) { tendon(h, ribs[1][0], feet[2], {w: 1.2, raw: .8}); tendon(h, ribs[4][1], feet[4], {w: 1.4, raw: 1.2}); if (t > TUG + 16) tendon(h, ribs[3][1], feet[3], {snapped: 1, w: 1.4}) } { const k = ease.out(clamp((t - CRACK - 17) / 5, 0, 1)); if (k > 0) tendon(h, W[0], mid(W[0], W[1], k), {slack: 1}) } }, RAW)) }
    // its hand has hold of its own hide and doesn't let go, and even when it's empty it still reaches for it
    const HELD = mid(ribs[1][0], feet[1], .5); if (t > LIFT + 6) o.armN = t < CRACK ? mid(AWAKE.armN, reach(o, HELD), clamp((t - LIFT - 6) / 12, 0, 1)) : mid(reach(o, HELD), [-98, -146], ease.in(clamp((t - CRACK - 14) / 16, 0, 1))); if (t > TUG && t < CRACK) { const H = held(o, HELD); o.grab = true; g.put(g.over, () => sheet((_, h) => fist(h, H))) }
    // its head is before the hide: one sees who it's done to until the end
    if (t >= LIFT && t < CRACK + 12) { const {x, y, ...p} = near(o, 20), q = {...p, head: 1}; g.put(g.over, () => wretch(q), o.x, o.y, "wretch" + JSON.stringify(q)) }
    // the skull there, and what lies over it: first its belly, then only its skin
    if (t >= WAKE) { const k = near(torn ? lerp(lerp(.45, .92, ease.both(clamp((t - CRACK - 4) / 14, 0, 1))), .4, gone) : .45 * w, 12); g.skin = k; g.put(g.back, () => { const q = new Sheet(260, 240, 130, 210), h = hand(q, SHOT); q.group(() => drape(h, k), M.batRim, -.6); return inked(q) }, 0, 0, "drape" + k) }
    g.bat(g.bat_ = o); if (torn && t < CRACK + 14) for (let i = 0; i < 2; i++) { const [a, b] = ribs[(t + 2 * i) % 5][0]; g.drops.push({x: a, y: b, vx: 1.6 * (me.rand() - .5), vy: .4, w: 1.6, f: 8 * me.rand()}) } else if (t > T0 + 12 && t % 9 === 0) { const [a, b] = ribs[t % 5][0]; g.drops.push({x: a, y: b, vx: 0, vy: .4, w: 1.4, f: 8}) } fly(g)
    if (t === TWITCH + 1) me.onSound?.("click", .3); if (t === TWITCH + 6) { me.onSound?.("beat", .7); me.onFeel?.("tap", .5) } if (t === WAKE) { me.onSound?.("beat"); me.onSound?.("screech", .5); me.onFeel?.("tap") } if (t === HOOK) me.onSound?.("hooked", .8); if (t === LIFT + 2) me.onSound?.("cloth", .6); if (t === T0 + 10 || t === T0 + 15) me.onSound?.("pried", .8); if (t === TUG - 6) { me.onSound?.("rips", .7); me.onSound?.("screech", .6) } if (t === TUG + 14) me.onSound?.("coils", .5); if (t === CRACK) { me.onSound?.("rips", 1); me.onSound?.("wet", 1); me.onFeel?.("thud"); s.hop = 1 } if (t === CRACK + 1) s.hop = 0
    if (t === CRACK + 5) { me.onSound?.("rips", 0); me.onSound?.("wet", 0) } if (t > CRACK + 7 && t < CRACK + 19 && (t - CRACK - 7) % 3 === 2) me.onSound?.("crack", 0);          // five hard bites, and quiet between them
    if (t >= CRACK + 7 && t <= CRACK + 19 && (t - CRACK - 7) % 3 === 0) { me.onSound?.("click", 1); me.onSound?.("crack", .5); me.onFeel?.("tap") } if (t === CRACK + 22) { me.onSound?.("pried", 1); me.onSound?.("beat", .8) }
    Object.assign(l, {look: -1, lid: .3, ear: lift && !bag ? .5 : 0, y: 0, x: near(1.6 * haul, 1), tip: 0}); m.look = -1; m.down = .5; m.lid = haul > .5 ? .4 : .2; s.chest = haul > .6 ? 1 : 0; s.hush = .45; g.glow(-70, -40, 70); g.show(); yield 1
  }
}
// ---- all of it, for whoever begins it: he sits in his chair and the ring is on his hand.
//   called(): asked before every picture. As soon as it says yes it's over within half a second, and nothing hops: before the shot as if nothing had been (the bat flies home, his arms lie where they lay, the ring is on his hand again), after it the gun is his, whole and full, and what lay there has gone into it
//   shot(i): told once, in the picture in which the gun goes off: which bat of the flock it was
//   next: what comes after the bones, a generator (me, g, {called}) that ends by itself when he's called
//   Gives "back" or "his". What it leaves changed after "his" is for next, or for the caller: s.act, s.hush, me.up
const OFF = 11
export function* scene(me, {called = () => false, shot = () => {}, next = null} = {}) {
  if (!PLAYS) return "back"
  const {s} = me, g = Stage(me), keep = {L: {...s.armL}, R: {...s.armR}, band: s.band}; let fired = false; g.fires = () => { fired = true; shot(g.prey?.i) }
  const all = (function* () { yield* bothers(me, g); yield* hits(me, g); yield* rises(me, g); yield* blowsOff(me, g); yield* pulls(me, g) })()
  for (;;) { if (called()) { yield* leaves(me, g, fired, keep); break } if (all.next().done) break; yield 1 }
  if (fired && next) yield* next(me, g, {called}); return fired ? "his" : "back"
}
function* leaves(me, g, fired, keep) {
  const {s} = me, {left: l, mid: m, right: r, armL: L, armR: R_} = s, b = g.prey, bat = g.now ? {...g.now} : null, gun = !!g.made || g.forged != null, from = {L: [...L.wrist], R: [...R_.wrist], grip: [...g.grip], aim: g.aim, open: g.open, high: g.high || 0, lowL: s.lowL || 0, lowR: s.lowR || 0, hush: s.hush || 0}, heads = [l, m, r].map(h => ({...h})), lies = Math.hypot(from.L[0] - keep.L.wrist[0], from.L[1] - keep.L.wrist[1]) < 6
  me.stop("comes"); g.cock = g.pull = g.tear = g.bleed = g.star = g.squeeze = g.raise = 0; g.drops = []; if (bat || gun) me.onSound?.("wings", .5)
  if (!fired && b && b.mode !== "hang") { if (b.mode === "given") Object.assign(b, {mode: "fly", x: -150, y: -150, big: .92, fold: 0, phase: 1.2, near: 0, under: false, wide: false, mouth: 0, tilt: -20}); b.under = b.wide = false; me.run(returns(me, b), "bat" + b.i) }
  for (let i = 1; i <= OFF; i++) {
    const k = ease.both(i / OFF), wl = mid(from.L, keep.L.wrist, fired ? 0 : k), last = i === OFF
    // his free hand goes back to where it lay, its two bones always of the same length
    if (!fired) { if (last || lies) { for (const n in L) delete L[n]; Object.assign(L, keep.L) } else Object.assign(L, {gun: null, what: i < OFF - 2 ? "swing" : keep.L.what, free: i < OFF - 2, how: 0, out: 0, roll: 0, loose: 2, wrist: wl, elbow: mid(elbow(wl, 0, -1), keep.L.elbow, ease.both(clamp((i - 4) / 6, 0, 1)))}) }
    s.lowL = from.lowL * (1 - k)
    g.glow(-70, -40, 70, fired ? 1.1 : 0)
    // the bat: away to the side it came from, or, if it's dead, into the stone of the gun, which has always been hungry
    if (bat && !fired) { const v = ease.in(i / OFF), o = {...bat, x: bat.x - 96 * v, y: bat.y - 40 * v, lean: lerp(bat.lean, -22, k), jaw: 3}; beats(o, i * 3); if (!last) g.bat(o) }
    if (bat && fired) { const v = ease.in(clamp(i / (OFF - 1), 0, 1)), [mx, my] = g.at(GUN.gem); if (v < 1) g.bat({...bat, x: lerp(bat.x, mx, v), y: lerp(bat.y, my, v), size: (bat.size ?? 1) * (1 - .9 * v), long: (bat.long ?? 1) * (1 + .4 * v)}); if (i === OFF - 1) { me.onSound?.("wet"); me.onFeel?.("tap") } }
    // and with it goes all that came out of it: the blood runs back off the wall and the boards, its side is drawn in after it
    if (fired) { const v = i / (OFF - 3), e = near(clamp(lerp(g.wiped || 0, 1, v), 0, 1), 20), p = near((g.pool || 0) * Math.max(0, 1 - v), 24), d = near((g.skin || 0) * Math.max(0, 1 - 1.6 * v), 12), n = near(g.run || 0, 1); if (g.wall && e < 1) g.back.unshift({key: `splat1.1,${n},${e}`, make: () => splat(1.1, n, e), x: g.wall[0], y: g.wall[1], once: true}); if (p > .04) g.put(g.back, () => pond(p), -70, 5); if (d > .05) g.put(g.back, () => { const q = new Sheet(260, 240, 130, 210), h = hand(q, SHOT); q.group(() => drape(h, d), M.batRim, -.6); return inked(q) })
      if (g.side && v < 1) { const z = g.at(GUN.gem), w = ease.in(v), to = P => P.map(q => mid(q, z, w)), S = {ribs: g.side.ribs.map(to), feet: g.side.feet && to(g.side.feet)}; g.put(g.over, () => sheet((q, h) => flank(q, h, SHOT.RIM[0], {...S, thick: Math.max(1, 3 * (1 - w)), gap: S.feet ? 0 : 1}), RAW)) } }
    if (fired) { g.grip = mid(from.grip, GUN.grip, k); g.aim = lerp(from.aim, GUN.aim, k); g.open = Math.max(0, lerp(from.open, 0, Math.min(1, i / 5))); if (from.open && i === 5) me.onSound?.("locks"); g.high = lerp(from.high, 0, k); g.load = g.charge = 6; s.hush = lerp(from.hush, .45, k); g.show() }
    else if (gun) { if (last || !Forge.undoes) { s.act = null } else Forge.undoes(me, g, i / OFF) }
    else { s.act = last ? null : {behind: g.back, before: g.over, lamps: g.lamps}; g.back = []; g.mid = []; g.over = []; g.lamps = [] }
    if (!fired) { s.hush = from.hush * (1 - k); s.lowR = from.lowR * (1 - k); [l, m, r].forEach((h, j) => { for (const n of ["x", "y", "tip", "ear", "jaw", "look", "lid", "down"]) if (heads[j][n]) h[n] = last ? 0 : near(heads[j][n] * (1 - k), n === "lid" || n === "ear" || n === "jaw" || n === "down" ? 10 : 1) }); s.chest = s.hem = s.sag = s.hop = 0 }
    yield 1
  }
  if (fired) { s.chest = s.hem = s.sag = s.hop = 0; return } for (const n in R_) delete R_[n]; Object.assign(R_, keep.R); s.act = null; s.band = keep.band; s.hush = s.lowL = s.lowR = 0; me.up = false
}
// From his chair to the first picture in which the staff begins (fused.js): the whole of it, for evening.js. The flock comes home only when the staff stands: before that nobody flies past it
export const plays = (me, o) => scene(me, {...o, next: function* (me, g, o) { yield* crosses(me, g, o); homes(me, g.prey, 156) }})
// ---- painted beforehand, while he still sits there: a second life of him goes through all of it once, without a screen, and what takes long is kept (stage.js). When the scene comes, those parts are only laid down.
//   One part after each yield, whoever asks takes as many as there's time for. after: what comes after plays, (me) => a generator, so that the staff is painted in the same go
const DEAR = 2, OURS = /^(act|wretch|splat|pond|drape|smoke|iron|forge|crosses|dress|skin|head|quick|qskin|qdress|caught|gulps|fused)/, ROOM = /^(near[\d.]*)?(hang|toes|fl|spark|wax|stone|chair|skull|feet|falls|all|drops)/, NOTHING = {w: 1, h: 1, ox: 0, oy: 0, data: new Uint8Array(4), more: {heart: [0, 0]}}
export function* paints(stage, after = null) {
  if (!PLAYS) return; const l = new Life(7, {born: true}), todo = [], seen = new Set(), part = (key, make, once) => { if (!seen.has(key) && !ROOM.test(key) && (!once || OURS.test(key)) && !stage.needs(key)) todo.push([key, make]); seen.add(key); return NOTHING }, dry = {part, drawn: part, start() {}, dot() {}, sprite() {}, finish() {}}
  lap(l.s); l.s.band = {lit: 1, crack: 3}; l.s.gone_staff = true; const act = l.run((function* () { yield* plays(l, {}); if (after) yield* after(l) })(), "show")
  while (!act.over) { l.step(); if (act.over) break; draw(dry, l.state); yield; while (todo.length) { const [key, make] = todo.shift(), t = performance.now(), sheet = make(); if (performance.now() - t > DEAR) { stage.needs(key); stage.drawn(key, () => sheet) } yield } }
}
