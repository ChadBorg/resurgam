// Between the bat and the grand staff: the stone of his gun eats what it has just been dressed in, and the empty skin on the floor as well, in three gulps: the ribs, the head, the last strip. That's too much for it. He throws the gun across into his other hand, and there it breaks.
// It begins with the last picture of pulls() (fury.js) and ends with the first one of fuses() (fused.js), dot for dot. What is eaten are the dots of that last picture themselves, whatever they show
import {ease, lerp, clamp} from "./play.js"
import {MAT as M, Sheet, grain} from "./paint.js"
import {smith, parts, FIST} from "./smith.js"
import {grasp, wristAt, through} from "./grasp.js"
import {GUN, wretch} from "./wretch.js"
import {CX, GY, LIE} from "./scene.js"
import {returns} from "./errand.js"
import {fuses, HOLDS, UP, DOWN} from "./fused.js"
const {GEM} = parts, R = Math.PI / 180, mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), sum = (a, b) => [a[0] + b[0], a[1] + b[1]], near = (v, n) => Math.round(v * n) / n, turned = ([x, y], a) => [x * Math.cos(a * R) - y * Math.sin(a * R), x * Math.sin(a * R) + y * Math.cos(a * R)]
//   a number that goes from place to place: [[moment, number], ...]
const keys = (l, t) => { let i = 0; while (i < l.length - 1 && l[i + 1][0] <= t) i++; if (t <= l[0][0]) return l[0][1]; if (i === l.length - 1) return l[i][1]; return lerp(l[i][1], l[i + 1][1], (t - l[i][0]) / (l[i + 1][0] - l[i][0])) }
// ---- what is eaten. Every dot goes straight to the stone, and what comes near it gets narrow, as through a funnel. far: how much of the way is swallowed already. It doesn't go evenly: here a rag is torn in ahead, there one holds on
const eaten = (from, [gx, gy], far, seed = 0, line = DARK) => {
  if (far <= 0) return from; const {w, h, ox, oy} = from, t = new Sheet(w, h, ox, oy), a = new Uint32Array(from.data.buffer, from.data.byteOffset, w * h), b = new Uint32Array(t.data.buffer), rag = Array.from({length: 40}, (_, i) => far * (.8 + .4 * grain(i, seed))), X = ox + gx, Y = oy + gy
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x + .5 - X, v = y + .5 - Y, r = Math.hypot(u, v) || 1, k = (Math.atan2(v, u) / Math.PI + 1) * 20, i = Math.floor(k) % 40, e = lerp(rag[i], rag[(i + 1) % 40], k % 1), q = (r + e) / r, c = Math.floor(X + u * q), d = Math.floor(Y + v * q); if (c >= 0 && d >= 0 && c < w && d < h) b[y * w + x] = a[d * w + c] }
  // squeezed together it loses the line round it, so it gets one again: dark for bone, pale for something black
  const full = new Uint8Array(w * h); for (let i = 0; i < b.length; i++) full[i] = b[i] ? 1 : 0; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!full[i] && (full[i - 1] || full[i + 1] || full[i - w] || full[i + w])) t.data.set(line, i * 4) }
  return t
}
//   made when it's needed for the first time, and then kept
const later = f => { let v; return () => v ||= f() }
const DARK = [M.picture, 9, 8, 12], PALE = [M.batRim, 128, 128, 124]
//   the same thing without its pale lines, and all: without its small lights as well: squeezed together they'd be nothing but white dots. What was under them is what lies beside them
const plain = (s, all) => {
  const {w, h, data} = s, d = new Uint32Array(data.buffer, data.byteOffset, w * h), light = i => { const j = i * 4, m = data[j]; return m === M.batRim || all && (m === M.picture && Math.min(data[j + 1], data[j + 2], data[j + 3]) > 62 || m === M.bone) }
  for (let n = 0; n < 4; n++) { const was = d.slice(), bad = was.map((v, i) => v && light(i) ? 1 : 0); for (let i = w; i < w * (h - 1); i++) if (bad[i]) { const j = [i - w, i + w, i - 1, i + 1].find(k => was[k] && !bad[k]); if (j != null) d[i] = was[j] } }
  return s
}
//   the stone and what of its talons is above it once more, over what is on its way in: the dots of the gun, but only those round the stone. Below it the skin goes in over the talons
const mouth = o => { const s = smith("three", o), [a, b] = turned([GEM[0] - FIST[0], GEM[1] - FIST[1]], o.aim), d = new Uint32Array(s.data.buffer, s.data.byteOffset, s.w * s.h), z = 1 + .14 * (o.gulp || 0); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const [u, v] = turned([x + .5 - s.ox - a, y + .5 - s.oy - b], -o.aim); if (v < 0 ? (u / 13) ** 2 + (v / 9.4) ** 2 > 1 : Math.abs(u) / 10.6 + v / 6 > z) d[y * s.w + x] = 0 } return s }
//   several things of the last picture on one sheet
const together = list => { const s = new Sheet(300, 270, 150, 225); for (const o of list) s.lay(o.make(), Math.round(o.x), Math.round(o.y)); return s }
//   its head by itself. It's too big for the stone, so it sticks: what is past the rim isn't seen any more. way: from the stone to where it lay, far: how far its middle still is from the stone
const RIM = 5, words = s => new Uint32Array(s.data.buffer, s.data.byteOffset, s.w * s.h)
const stuck = (from, [cx, cy], way, far, shakes) => { const t = new Sheet(120, 120, 60, 60), a = words(from), b = words(t), l = Math.hypot(...way) || 1, u = way[0] / l, v = way[1] / l, X = u * far + shakes, Y = v * far; for (let y = 0; y < 120; y++) for (let x = 0; x < 120; x++) { const p = x + .5 - 60, q = y + .5 - 60; if (p * u + q * v < RIM) continue; const i = Math.floor(from.ox + cx + p - X), j = Math.floor(from.oy + cy + q - Y); if (i >= 0 && j >= 0 && i < from.w && j < from.h) b[y * 120 + x] = a[j * from.w + i] } return t }
//   that head out of the last picture: the sheet and its middle. It's taken out of the skin
const beheads = (bat, skin) => {
  if (!bat) return null; const {x, y, ...o} = bat, s = together([{make: () => wretch({...o, head: 1}), x, y}]), d = words(s), k = words(skin); let n = 0, a = 0, b = 0
  for (let i = 0; i < d.length; i++) if (d[i]) { if (d[i] === k[i]) k[i] = 0; n++; a += i % s.w; b += Math.floor(i / s.w) } return n ? {sheet: s, at: [a / n - s.ox, b / n - s.oy]} : null
}
// ---- when what happens. TUGS: something is pulled, and the stone goes dull. GULPS: it has swallowed, and it's bright and a dot thicker for three pictures. FULL: it shakes, and stays bright. THROW: he lets go of it, CATCH: his other hand has it, BREAKS: the stone cracks, END: the staff begins
const TUGS = [5, 20, 28], GULPS = [16, 36, 44], FULL = 47, THROW = 58, CATCH = 71, BREAKS = 81
export const END = BREAKS + 4
const DRESS = [[TUGS[0] - 1, 0], [TUGS[0] + 1, 7], [GULPS[0] - 4, 9], [GULPS[0] + 1, 64]], SKIN = [[TUGS[1] - 1, 0], [TUGS[1] + 2, 17], [TUGS[2] - 1, 17], [TUGS[2] + 3, 46], [GULPS[2] - 3, 50], [GULPS[2] + 1, 130]]
//   how far its head is still from the stone, of the way it had. 0: it sticks there with its jaws open. Below that it goes in
const HEAD = [[TUGS[1] - 1, 1], [TUGS[1] + 2, .7], [TUGS[2] - 1, .7], [TUGS[2] + 2, 0], [GULPS[1] - 1, 0], [GULPS[1] + 1, -1]], STICKS = 12
// where he catches it: the gun's grip from the ground between his feet, and how it points (fused.js)
export const CAUGHT = {grip: [-84, -59], aim: 76}
const LOOSE = {grip: [29, -35], aim: 11}, DIPS = [4, 6, 5, 3, 1]
//   in the air it turns about its own middle, that's its drum, once round, the mouth down first and away from him. It's heavy: it falls past his book and his knee, to the outside, and swings up into his other hand. So its mouth goes round under his heads and beside them, never before one
//   PATH: [picture, where the drum is from the ground between his feet], TURN: [picture, how it points]. 0 is still in the one hand, 14 is in the other
const MIDDLE = [8 - FIST[0], -FIST[1]], LONG = CATCH - THROW + 1, PATH = [[0, -1, -58], [3, -15, -59], [6, -42, -51], [9, -74, -42], [10.5, -91.5, -40], [12, -99, -51], [13, -92, -74], [14, -76, -96]], TURN = [[0, LOOSE.aim], [6, -116], [11, -218], [12, -252], [13, -269], [14, CAUGHT.aim - 360]]
const curve = (l, n) => { let i = 0; while (i < l.length - 2 && l[i + 1][0] <= n) i++; const p = l[Math.max(0, i - 1)], q = l[i], r = l[i + 1], s = l[Math.min(l.length - 1, i + 2)], w = r[0] - q[0], k = (n - q[0]) / w; return [1, 2].map(j => (2 * k ** 3 - 3 * k * k + 1) * q[j] + (3 * k * k - 2 * k ** 3) * r[j] + (k ** 3 - 2 * k * k + k) * w * (r[j] - p[j]) / (r[0] - p[0]) + (k ** 3 - k * k) * w * (s[j] - q[j]) / (s[0] - q[0])) }          // round through all the places, without a corner
const flight = n => { const aim = keys(TURN, n), at = curve(PATH, n), m = turned(MIDDLE, aim); return {grip: [at[0] - m[0], at[1] - m[1]], aim, at} }
//   it stands in his left hand: a sheet with the dots of the stage, as fused.js has it
const stands = (o, y) => { const s = new Sheet(132, 200), [a, b] = turned(FIST, CAUGHT.aim); s.lay(smith("three", {aim: CAUGHT.aim, ...o}), CX + CAUGHT.grip[0] - a, GY + CAUGHT.grip[1] - b + y); return s }
// ---- his arms. The elbow comes from shoulder and wrist: 36 to 30 while he holds the gun, as in the whole scene (forged.js, fury.js), and 32 to 24 both of them while it's in the air. side: 1 the elbow outside, -1 below. On the chair his forearm points at us
const S = [41, -75.6], joint = ([x, y], {u: U = 36, f: F = 30, side = 1} = {}) => { const d = Math.hypot(x - S[0], y - S[1]) || 1, D = clamp(d, U - F + 1, U + F - .1), k = (U * U - F * F + D * D) / (2 * D), h = side * Math.sqrt(Math.max(0, U * U - k * k)), c = (x - S[0]) / d, n = (y - S[1]) / d; return [S[0] + c * k + n * h, S[1] + n * k - c * h] }
//   [moment, wrist, how he holds the hand, {elbow, how, roll}]. The left one lies still until the gun is nearly there, then it comes up and shuts round it. The right one opens for a moment and sinks back onto the chair. He doesn't look at either
const FREE = {u: 32, f: 24}, LEFT = [[0, LIE.wrist, "lie", {elbow: LIE.elbow}], [CATCH - 4, [65, -38], "cramp", {elbow: [57, -52], how: .4, roll: 152}], [CATCH - 3, [74, -38], "cramp", {elbow: [54, -46], how: .1, roll: 126}], [CATCH - 2, [82, -41], "cramp", {side: -1, f: 27, how: -.4, roll: 100}], [CATCH - 1, [85, -50], "cramp", {side: -1, f: 27, how: -.6, roll: 80}]]
const RIGHT = [[THROW, [43, -37], "cramp", {...FREE, how: .5, roll: -78}], [THROW + 1, [40, -43], "cramp", {...FREE, how: -.4, roll: -70}], [THROW + 3, [48, -40], "cramp", {...FREE, how: .2, roll: -116}], [THROW + 5, [56, -35], "cramp", {elbow: [65, -57], how: .5, roll: -154}], [THROW + 6, [58, -36], "cramp", {elbow: [63, -56], how: 1.2, roll: -168}], [THROW + 7, [57, -41], "lie", {elbow: [61, -55]}], [THROW + 9, LIE.wrist, "lie", {elbow: LIE.elbow}]]
const poses = (a, list, t) => {
  let i = 0; while (i < list.length - 1 && list[i + 1][0] <= t) i++; const [t0, w, what, o] = list[i], n = list[i + 1] || list[i], k = n[0] > t0 ? clamp((t - t0) / (n[0] - t0), 0, 1) : 0, both = what === n[2], wrist = both ? mix(w, n[1], k) : w, as = (p, q) => Math.round(q * lerp(o[p] || 0, both ? n[3][p] || 0 : o[p] || 0, k)) / q
  Object.assign(a, {what, free: what !== "lie", wrist: [...wrist], elbow: both && (o.elbow || n[3].elbow) ? mix(o.elbow || joint(w, o), n[3].elbow || joint(n[1], n[3]), k) : o.elbow ? [...o.elbow] : joint(wrist, o), how: as("how", 5), roll: as("roll", 1), out: 0, tap: -1, wide: 0, half: 0, loose: 0, turns: 1, ...DOWN, gun: null})
}
//   as fuses() holds it (HOLDS), so it stays one arm
const CATCHES = {what: "staff", free: false, ...UP, elbow: HOLDS.elbow, tap: -1, wide: 0, half: 0, loose: 0, roll: 0, how: 0, out: 0, turns: 0, gun: null}
const sounds = (me, t) => {
  if (t === TUGS[0]) me.onSound?.("ribs", .9); if (t === TUGS[1] || t === TUGS[2]) me.onSound?.("cloth", .9); if (TUGS.includes(t)) me.onSound?.("coils", .4)
  if (t === GULPS[0]) me.onSound?.("splinter", 1); if (t === GULPS[1]) me.onSound?.("ribs", 1); if (t === GULPS[2]) me.onSound?.("wet", 1); if (GULPS.includes(t)) { me.onSound?.("squelch", 1); me.onFeel?.("thud") }
  if (t === FULL) me.onSound?.("beat", 1); if (t === FULL + 5) me.onSound?.("coils", .5); if (t === THROW) me.onSound?.("cloth", .7); if (t === CATCH) { me.onSound?.("locks", 1); me.onFeel?.("thud") }
}
// ---- all of it. g: the stage of the scene with the bat (fury.js, Stage), as pulls() leaves it. called: asked before every picture; as soon as it says yes, what is left goes in at once and he throws straight away (QUICK pictures)
const QUICK = 6
export function* crosses(me, g, {called = () => false} = {}) {
  const {s} = me, {left: l, mid: m, armR: A, armL: L} = s, was = s.act || {behind: [], before: []}, seat = g.at(GUN.gem), dress = together(was.before.filter(o => !/^ironfinger/.test(o.key))), lies = was.behind.filter(o => /^(wretch|drape)/.test(o.key)), skin = together(lies), body = together(lies), head = beheads(lies.length ? g.bat_ : null, body), same = () => together([{make: () => body, x: 0, y: 0}]), black = later(() => plain(same(), true)), dull = later(() => plain(same())); g.drops = []
  let one = 0, two = 0, t = 0
  for (; t < END && !called(); t++) {
    if (t === 1) dull(); if (t === 2) black(); me.t = 3000 + t; const bit = TUGS.filter(v => t >= v).at(-1) ?? -99, gulp = GULPS.some(v => t >= v && t < v + 3) ? 1 : 0, down = Math.exp(-(t - bit) / 2.4), full = clamp((t - FULL) / 6, 0, 1), once = (key, make, x = 0, y = 0) => ({key: key + t, make, x, y, once: true})
    // the stone answers: while something is dragged in it's dull, with each gulp it's at its brightest, and after the last one it stays so. In the air it only smoulders, and flares up in his other hand. Its talons are open for as long as it pulls, and its jaws scream with every gulp
    const gem = t < TUGS[0] ? .5 : t >= THROW && t < CATCH - 1 ? .5 : t >= GULPS[2] || gulp ? 1 : .3, chew = t < TUGS[0] || t >= GULPS[2] || gulp ? 0 : .4, cock = near(t >= FULL ? lerp(.6, 1, full) : gulp ? .9 : .25 + .4 * down, 5)
    if (t < CATCH) {
      const air = t >= THROW, winds = ease.both(clamp((t - THROW + 7) / 4, 0, 1)), flings = clamp((t - THROW + 2) / 2, 0, 1), shakes = air ? 0 : .8 * full * (1 - winds) * Math.sin(t * 2.4), at = air ? flight(t - THROW + 1) : {grip: mix(mix([GUN.grip[0] - 1.4 * down, GUN.grip[1] + 1.2 * down], [32, -29], winds), LOOSE.grip, flings), aim: lerp(lerp(GUN.aim - 1.4 * down + shakes, -5, winds), LOOSE.aim, flings)}
      g.grip = at.grip; g.aim = near(at.aim, 2); g.open = 0; const [x, y] = g.grip, [X, Y] = g.at(GUN.gem), gun = {aim: g.aim, from: FIST, cock, gem, load: 6, chew, gulp}, back = [], over = []; one = keys(DRESS, t); two = keys(SKIN, t)
      if (two <= 0) back.push(once("skin", () => skin)); if (air) over.push(once("crosses", () => smith("three", {...gun, from: [8, 0], air: 1}), ...at.at)); else back.push(once("crosses", () => smith("three", gun), x, y)); if (!air) { back.unshift(once("thumb", () => grasp({aim: gun.aim, part: "thumb", hole: through([x, y], gun.aim)}), x, y)); over.push(once("grasp", () => grasp({aim: gun.aim}), x, y)) }
      if (one < 62) over.push(once("dress", () => eaten(dress, seat, one, 3), X - seat[0], Y - seat[1])); if (two > 0 && two < 120) over.push(once("skin", () => eaten(two < 17.5 ? dull() : black(), [X, Y], two, 5, PALE)))
      if (head && two > 0) { const h = keys(HEAD, t), way = [head.at[0] - X, head.at[1] - Y], far = h > 0 ? lerp(STICKS, Math.hypot(...way), h) : STICKS + 34 * h; if (h > -1) over.push(once("head", () => stuck(head.sheet, head.at, way, far, h ? 0 : .8 * Math.sin(t * 1.9)), X, Y)) }
      if (one > 0 && t < FULL) over.push(once("gulps", () => mouth(gun), x, y))
      s.event = null; s.act = {right: !air, behind: back, before: over, lamps: [{x: Math.round(X), y: Math.round(Y), z: 12, r: 28, k: (air ? .3 : .5) * gem, own: 1}, {x: -70, y: -40, z: 40, r: 70, k: 1.1 * (1 - full)}]}
    } else { s.act = null; const o = {cock: 1, gem: 1, crack: clamp((t - BREAKS) / 4, 0, 1), load: 6}, y = DIPS[t - CATCH] || 0; s.event = {key: "caught" + t, make: () => stands(o, y), once: true} }
    if (t < THROW) { const w = wristAt(g.grip, g.aim); Object.assign(A, {what: "grasps", free: true, out: 0, wrist: w, elbow: joint(w)}) } else poses(A, RIGHT, t)
    if (t < CATCH) poses(L, LEFT, t); else Object.assign(L, CATCHES, {elbow: [...HOLDS.elbow], wrist: [HOLDS.wrist[0], HOLDS.wrist[1] + (DIPS[t - CATCH] || 0)]})
    // his near head turns to what the other hand holds now, and only then
    const turns = ease.both(clamp((t - CATCH - 2) / 8, 0, 1)); sounds(me, t); Object.assign(l, {look: -1, lid: near(lerp(.3, .5, turns), 10), ear: 0, x: 0, y: 0, tip: Math.round(-12 * turns), jaw: 0}); m.look = -1; m.down = t < FULL ? .6 : t < THROW ? .4 : .2; m.lid = .2; s.hush = .45; s.hop = t === CATCH ? 1 : 0; s.chest = 0
    yield 1
  }
  if (t >= CATCH) return
  // he's wanted: the shortest way across, and only the last quarter turn
  const from = {grip: [...g.grip], aim: g.aim, L: [...L.wrist], R: [...A.wrist], l: [...L.elbow], r: [...A.elbow], one, two}, to = CAUGHT.aim + 360 * Math.round((from.aim - CAUGHT.aim) / 360)
  for (let i = 1; i <= QUICK; i++) {
    const k = i / QUICK, z = ease.both(k), done = i === QUICK, v = lerp(0, 130, clamp(k * 1.6, 0, 1)), over = []; me.t = 4000 + i; g.grip = mix(from.grip, CAUGHT.grip, z); g.aim = near(lerp(from.aim, to, z), 2); const [X, Y] = g.at(GUN.gem), p = sum(g.grip, turned(MIDDLE, g.aim)), aim = g.aim
    if (done) { s.act = null; s.event = {key: "caught" + me.t, make: () => stands({cock: 1, gem: 1, crack: .75, load: 6}, 0), once: true} }
    else {
      over.push({key: "quick" + i, make: () => smith("three", {aim, from: [8, 0], air: 1, cock: 1, gem: 1, load: 6}), x: p[0], y: p[1], once: true}); if (from.two + v < 118) over.push({key: "qskin" + i, make: () => eaten(black(), [X, Y], from.two + v, 5, PALE), x: 0, y: 0, once: true}); if (from.one + v < 62) over.push({key: "qdress" + i, make: () => eaten(dress, seat, from.one + v, 3), x: X - seat[0], y: Y - seat[1], once: true})
      s.event = null; s.act = {right: false, behind: [], before: over, lamps: [{x: Math.round(X), y: Math.round(Y), z: 12, r: 28, k: .5, own: 1}]}
    }
    const home = clamp(k * 1.2, 0, 1); Object.assign(A, {what: home < .7 ? "swing" : "lie", free: home < 1, how: 0, out: 0, roll: 0, loose: 0, wrist: mix(from.R, LIE.wrist, home), elbow: mix(from.r, LIE.elbow, home)}); if (done) Object.assign(L, CATCHES, {elbow: [...HOLDS.elbow], wrist: [...HOLDS.wrist]}); else Object.assign(L, {what: "cramp", free: true, whole: 0, how: -.6, out: 0, roll: 80, turns: 1, wrist: mix(from.L, HOLDS.wrist, z), elbow: mix(from.l, HOLDS.elbow, z)})
    if (i === 1) me.onSound?.("cloth", .6); if (done) { me.onSound?.("locks", .8); me.onFeel?.("tap") } l.tip = Math.round(-12 * k); s.hop = 0; yield 1
  }
}
//   what comes after the bones in the scene (fury.js): across into his other hand, and there it becomes the grand staff (fused.js), which puts back what the scene has changed on him. The bats he scared off come home one after the other; the one he shot doesn't
export function* staff(me, g, o = {}) { yield* crosses(me, g, o); homes(me, g.prey); yield* fuses(me, o); me.up = false }
export const homes = (me, shot = null, late = 60) => me.flock.filter(b => b.mode === "given" && b.fled && b !== shot).forEach((b, i) => {          // only those that fled: the one he shot on another evening doesn't come back
  b.fled = false; me.run((function* () {
    yield late + 26 * i; Object.assign(b, {mode: "fly", x: clamp(b.r.x * 1.4, -100, 100), y: -GY - 24, fold: 1, near: 0, big: .92, phase: 1.6, down: true, tilt: 0, look: 0, sway: 0, push: 0, nod: 0, aside: 0, climb: 0, drop: 0, wake: 1, under: false, wide: false, mouth: 0, blink: 0, back: false})
    for (const d of [13, 15]) { b.y += d; yield 1 } b.down = false; b.fold = .4; b.tilt = b.x > 0 ? 40 : -40; yield 1; b.fold = 0; b.phase = 1.2; yield* returns(me, b)
  })(), "bat" + b.i)
})
