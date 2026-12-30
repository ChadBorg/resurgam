// The blow: he takes the sword in both hands, over his heads with it, and it comes down the middle and through the screen. blow() in cleaves.js plays it, here are its pictures. Everything in the picture's own dots, 248 by 216, the seam is at 124. His arms are in blows.js, what the split does is in eaten.js
// Looked up before the first stroke: reference/sword/LEARNED.md, "The raised blow from the front", "The last third of a blow"
import {MAT as M, Sheet, smooth, grain} from "./paint.js"
import {baked} from "./victim.js"
import {black} from "./blacker.js"
import {cries, burst, flesh, done} from "./torn.js"
import {arms, pose} from "./blows.js"
import {POSES, shoulders, shades} from "./strikes.js"
const {cos, sin, atan2, hypot, round, abs, min, max, PI} = Math, R = PI / 180, FUR = M.mane, BONE = M.claw, wide = () => new Sheet(248, 216, 0, 0)
// The sword as it was when it had grown: his fist was at FIST and its point at TIP. Laid on anew: the middle of the upper fist at F, deg: which way it points (0 to the right, 90 up), long: how much of its length one sees, when it comes at us it gets short and thick
const FIST = [49, 146], TIP = [24.5, 5], AXIS = atan2(TIP[1] - FIST[1], TIP[0] - FIST[0])
const times = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]
const turns = (F, deg, z, long, thick) => { const w = -deg * R, c = cos(w), n = sin(w), c0 = cos(-AXIS), n0 = sin(-AXIS), stand = [c0, n0, -n0, c0, -(c0 * FIST[0] - n0 * FIST[1]), -(n0 * FIST[0] + c0 * FIST[1])]; return times([c * z, n * z, -n * z, c * z, ...F], times([long, 0, 0, thick, 0, 0], stand)) }
const on = (t, B) => { const turn = t.turn, k = Math.sqrt(Math.abs(B[0] * B[3] - B[1] * B[2])); t.turn = (...a) => { turn.apply(t, a); t.m = times(B, t.m); t.s *= k; return t }; t.straight = () => { t.m = [...B]; t.s = k; return t }; return t.straight() }
const light = (t, low, high) => baked(t, [-.3, -.55, .78], {low, high})
export function sword({F, deg, z = 1, long = 1, thick = 1, wide: open = 1, loose = null, legs = [0, 0], out = 14}, part) {          // part: "grip" what he has in his fists, "blade" everything beyond them
  const B = turns(F, deg, z, long, thick), s = wide(), a = [47, 91], root = [45, 88], b = [31, 30], l = hypot(b[0] - a[0], b[1] - a[1])
  if (part === "grip") {          // its neck in his fists, and behind them its dried body with the crossed feet, as it was when it had grown. out: how far he has drawn it out for his other fist
    const t = on(wide(), B), T = (p, w) => t.group(() => t.line(p, w, FUR, {lift: -.4}), M.dark, -1), down = p => p.map(([x, y]) => [x, y + out]), open = (p, w, m, o) => t.line(smooth(down(p), 4, false), w, m, o)
    if (legs) for (const [p, u, fly] of [[[[52, 172], [47, 178], [42, 182]], -1, legs[0]], [[[44, 172], [49, 178], [54, 181]], 1, legs[1]]]) { const a = fly * .8, c = cos(a), n = sin(a), q = down(p).map(([x, y]) => [48 + (x - 48) * c - (y - 172 - out) * n, 172 + out + (x - 48) * n + (y - 172 - out) * c]), [x, y] = q[2]; T(q, [5, 3.6, 2.8]); t.group(() => { for (const d of [-1.7, 0, 1.7]) t.line([[x + d * .5, y], [x + u * 2 + d, y + 3], [x + u * 3 + d, y + 5.4]], [2, 1.6, 1], BONE, {lift: -.6}) }, M.dark, -1) }
    t.group(() => t.poly(smooth([[41, 128], [58, 128], [57, 146], ...down([[57, 154], [58, 158], [57, 163], [51, 167], [53, 171], [54, 175], [48, 178], [42, 175], [43, 171], [45, 167], [38, 163], [37, 158], [40, 154]]), [41, 146]], 4), FUR, {puff: 7, lift: -.4}), M.dark, -1)
    for (let y = 134; y < 152 + out; y += 6) t.line([[42, y], [49, y + 2], [57, y + 5]], [1, 1.8, 1], M.dark, {flat: true}); for (const p of [[[38, 161], [46, 162], [56, 167]], [[44, 166], [49, 168], [54, 172]], [[42, 170], [47, 172], [53, 177]]]) { open(p, [1, 1.8, 2.2, 1], M.dark, {flat: true}); open(p.map(([u, v]) => [u, v + 1.8]), [1, 1.6, 1], FUR, {lift: 2.2}) }
    return black(baked(t, [.4, -.6, .65], {low: .2, high: 3.6})) }
  const h = on(wide(), B); cries(h, 54, 110, -14, .54, {ears: 0, bulge: 3, wide: open}); s.lay(black(light(h, 1, 6)), 0, 0)
  const o = on(wide(), B); o.turn(0, 0, 0, .74, ...root); burst(o, 0, 0, 1); s.lay(black(light(o, .6, 6)), 0, 0)
  const v = wide(), at = ([x, y]) => [B[0] * x + B[2] * y + B[4], B[1] * x + B[3] * y + B[5]], A = at(a), E = at([a[0] + (b[0] - a[0]) / l * 62.9, a[1] + (b[1] - a[1]) / l * 62.9]), k = z * long, w = z * thick; done(v, A, E, 10.8 * w, 8, {w1: 3.6 * w, marks: [0, 12, 22, 31, 38.9, 46, 52.3, 57.9, 62.9].map(v => v * k), point: 26 * k, ...(loose && {loose})}); s.lay(light(v, .6, 6), 0, 0)
  const f = on(wide(), B); f.turn(0, 0, 0, .74, ...root); flesh(f, 0, 0, 1, .3, .8, 0); s.lay(black(light(f, .6, 6)), 0, 0)
  return s
}
// The movement, 24 pictures a second. 0: the first one after the growing. 7: both fists are on it, and he looks at us. 13: it's over his heads, swung back, and he holds his breath. 20, 21: it comes. HITS: it's through.
// His body in "up" and "down" is in strikes.js, one whole body that stretches and goes down into its knees; here is how he gets from one to the other. share: how much of the way, F and aim: the upper fist and where the blade points, z, long, thick: the sword, legs: how the creature's feet fly
export const HITS = 22
const FACES = {left: {tip: 2, x: 2, y: -9}, mid: {tip: 0, x: 4, y: 0, lid: .2, sneer: .6}, right: {tip: 2, x: 8, y: 0}}, LOOKS = {left: {tip: -10, x: 8, y: -1}, mid: {turn: 1, tip: -4, x: 4, y: 0, wind: .7, lid: .3}, right: {tip: -4, x: 27, y: 2, across: 1}}
const FIRST = {stance: "wrings", near: {z: 1, x: 38, y: 0}, far: {bow: -1}, by: {bow: 1}, heads: FACES, hem: 0}, to = ({near, far, ...p}, x, F) => ({...p, near: {...near, x}, far: {...far, F}}), UP = to(POSES.up, 37, [161, 31]), DOWN = to(POSES.down, 16, [126, 163])          // the foot on the right stays where it is from the first picture to the last, the other one goes forward with the blow
const WAY = [[7, {to: FIRST, F: [128, 134], aim: 112, z: .96, legs: [0, 0]}], [8, {from: FIRST, to: UP, share: .2, F: [121, 124], aim: 107, z: .95, legs: [.6, .2], far: {bow: -1}, by: {bow: 1}}],
  [9, {from: FIRST, to: UP, share: .36, F: [128, 104], aim: 110, z: .94, legs: [1, .4], far: {bow: -1}, by: {bow: .7}}], [10, {from: FIRST, to: UP, share: .52, F: [126, 80], aim: 99, z: .92, legs: [1.2, .6], far: {bow: 1}, by: {bow: 1}}], [11, {from: FIRST, to: UP, share: .7, F: [120, 63], aim: 94, z: .9, legs: [1.2, .8], far: {bow: 1}, by: {bow: 1}}],
  [12, {from: FIRST, to: UP, share: .9, F: [140, 43], aim: 71, z: .88, long: .88, legs: [.4, .2]}], [13, {to: UP, aim: 42, z: .86, long: .75, legs: [-1, -.6]}], [19, {to: UP, aim: 42, z: .86, long: .75, legs: [-1, -.6]}],
  [20, {from: UP, to: DOWN, share: .14, F: [154, 40], aim: 90, z: .92, long: .6, thick: 1.1, legs: [1, .6]}], [21, {from: UP, to: DOWN, share: .6, F: [121, 136], aim: 272, z: .92, long: .62, thick: 1.2, far: {bow: -1}, by: {bow: 1}}], [22, {to: DOWN, z: .8}]]          // far, by: which way that elbow goes, always outward: with one that's mixed it would point at us in the middle and the arm would get too short. He lifts it past his face, not before it. Coming down it swings at us: from the front that's no arc, it only gets short and long again
const STIFF = {14: -6, 15: 3, 16: -1}          // up there it swings past and comes to rest
const lerp = (a, b, k) => a + (b - a) * k, soft = k => k * k * (3 - 2 * k), HEADS = ["left", "mid", "right"], mix = (x, y, k) => { const o = {}; for (const e of new Set([...Object.keys(x), ...Object.keys(y)])) o[e] = lerp(x[e] ?? (/seen|bow/.test(e) ? 1 : 0), y[e] ?? (/seen|bow/.test(e) ? 1 : 0), k); return o }
// Where the other fist is: behind the first on the same grip
const behind = (F, aim, z) => [F[0] - 17.3 * z * cos(aim * R), F[1] + 17.3 * z * sin(aim * R)]
export function at(n) {
  const out = 14 * soft(min(1, max(0, (n - 1) / 4))), rest = {n, long: 1, thick: 1, out, hem: 0}
  if (n < 7) { const hold = pose(n), heads = {}; hold.far.aim = hold.near.aim = lerp(-AXIS / R, 112, n / 7); for (const h of HEADS) heads[h] = {...(n < 4 ? LOOKS : FACES)[h]}; if (n === 3 || n === 4) heads.mid.lid = heads.right.lid = .9          // he shuts his eyes on it, and when they open they look at us
    return {...rest, stance: "wrings", near: FIRST.near, heads, arms: hold, F: hold.far.F, deg: hold.far.aim, z: lerp(1, .96, n / 7), legs: [0, 0], front: true} }
  let i = 0; while (i < WAY.length - 1 && WAY[i + 1][0] <= n) i++; const w = WAY[i][1], {from = w.to, to, share: k = 1} = w, goes = to.near.x - from.near.x, near = {...mix(from.near, to.near, k), x: round(from.near.x + goes * min(1, k * 1.2))}, F = w.F || to.far.F, deg = (w.aim ?? to.far.aim) + (STIFF[n] || 0), feet = v => round(24 * min(1, max(0, v))), bend = ({F, aim, ...o}) => o
  const stance = k < 1 ? `${from.stance}>${to.stance}:${feet(k * 1.2)},${feet(k)},${feet(k * .95)},${goes}` : to.stance, heads = {}; for (const h of HEADS) heads[h] = mix(from.heads[h], to.heads[h], k); const [l, r] = n === 7 ? [pose(7).far.S, pose(7).near.S] : shoulders(stance, near)
  return {...rest, stance, near, heads, F, deg, z: w.z, long: w.long || 1, thick: w.thick || 1, legs: w.legs, hem: round(lerp(from.hem, to.hem, k)), fur: round(lerp(from.fur || 0, to.fur || 0, k)), front: n < 12, arms: {z: near.z, far: {...mix(bend(from.far), bend(to.far), k), ...w.far, S: l, F, aim: deg}, near: {...mix(bend(from.by), bend(to.by), k), ...w.by, S: r, F: behind(F, deg, near.z), aim: deg}}}
}
// The way the blade came, for one picture, and none where it comes straight at us, there the cut itself shows it, nor in the one that's split: two or three broken streaks and no full disc, thin at the far end
function trail(s, n) {
  const a = at(n - 1), b = at(n), tip = o => 141 * o.z * o.long; if (abs(b.deg - a.deg) < 9 || abs(b.deg - a.deg) > 90 || n >= HITS) return s
  for (const [far, k0, k1, w, m, l] of [[.95, .2, .97, 5, M.claw, .4], [.8, .45, .98, 3.4, M.batRim, 0], [.62, .3, .85, 2.4, M.batRim, -2]]) { const p = Array.from({length: 11}, (_, i) => { const k = lerp(k0, k1, i / 10), d = lerp(a.deg, b.deg, k) * R, r = far * lerp(tip(a), tip(b), k); return [lerp(a.F[0], b.F[0], k) + cos(d) * r, lerp(a.F[1], b.F[1], k) - sin(d) * r] }); s.line(p, p.map((_, i) => max(.6, w * i / 10)), m, {flat: true, lift: l}) }
  return s
}
// When it's done the blade glows: from his fists out to the point and up into its crest, and it stands so for a moment. Black stays black: only its pale lines and what's red in it light up, and round it lies one bright dot, one red one, and two that are torn. k: up to 1 how far it has run, from 1 to 2 it goes into the floor and what lay round it goes out. over: sheets that lie there already, they get one red dot of it and no more
const PALE = new Set([M.batRim, M.rim, M.claw, M.bone, M.white, M.lace]), BLACKS = new Set([M.mane, M.pelt, M.snout, M.dark, M.bat, M.ink])
function glows(s, {F, deg}, k, over = [], wide = 4) {
  if (!(k > 0)) return s; const c = cos(deg * R), n = -sin(deg * R), W = s.w, H = s.h, D = s.data, to = 4 + 76 * min(1, k), rings = round(wide * min(1, 2 - k)), far = new Uint8Array(W * H).fill(9), there = i => over.some(o => o.data[i * 4 + 3])
  const lit = (x, y) => { const l = (x - F[0]) * c + (y - F[1]) * n; return abs(l) * (l < 0 ? 1.6 : 1) + 5 * grain(x >> 1, 7) < to }
  let edge = []; for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { if (!D[i * 4 + 3]) continue; far[i] = 0; edge.push(i); if (!lit(x, y)) continue; const m = D[i * 4], own = (D[i * 4 + 3] - 128) / 16; if (!BLACKS.has(m)) s.put(x, y, M.ember, 0, 0, PALE.has(m) ? (own < -1.6 ? 2 : 3.6) : own < -1.2 ? -.6 : own > 2.6 ? 2 : .8) }
  for (let r = 1; r <= rings; r++) { const next = []; for (const i of edge) { const x = i % W, y = (i - x) / W; for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) { const j = b * W + a; if (a < 0 || b < 0 || a >= W || b >= H || far[j] < 9) continue; far[j] = r; next.push(j); if (!lit(a, b)) continue; if (there(j)) { if (r === 1) s.put(a, b, M.ember, 0, 0, .8); continue } if (r < 3 || grain(a, b) > .3 + .2 * (r - 2)) s.put(a, b, M.ember, 0, 0, r === 1 ? 2 : r === 2 ? .8 : -.8) } } edge = next }          // ember and nothing else: the dark takes it with him (grown in dark.js), only eyes stay
  return s
}
// What the room needs for one of them (paint in scene.js): own says that these sheets are in the picture's dots already, between lies over his outer heads and under the one in the middle. While he lifts it his arms are before his heads, then his heads are between them
export const paint = (n, hot = 0) => { const o = at(n), id = "blow" + n + (hot ? "," + hot : ""); return {id, arms: id, own: true, between: () => (o.front ? arms(sword(o, "grip"), o.arms, "sleeves") : wide()), sheet: () => { const s = trail(wide(), n); if (!o.front) s.lay(glows(sword(o, "grip"), o, hot, [], 2), 0, 0); arms(s, o.arms, "hands"); return s.lay(glows(sword(o, "blade"), o, hot, hot ? [s, arms(wide(), o.arms, "sleeves")] : []), 0, 0) }, sleeves: () => (o.front ? wide() : shades(arms(wide(), o.arms, "sleeves"), o))} }
// He himself, in the state of the room
export function stands(s, n, hot = 0) {
  const {stance, near, heads, hem, fur = 0} = at(n), none = {what: "wrings", none: 1, elbow: [150, 130], wrist: [150, 130]}; Object.assign(s, {up: 24, stands: 0, tails: 0, sag: 0, breath: 0, chest: 0, shift: null, hem, fur, stance, near, back: null, beast: null, band: null, armL: none, armR: none})
  for (const h of ["left", "mid", "right"]) Object.assign(s[h], {lid: 0, jaw: 0, over: null, ear: 0, wind: 0, down: 0, look: 0, slim: 1, short: 0, tip: 0, x: 0, y: 0, turn: 0, across: 0, sneer: 0, lip: 0, wince: 0, grin: 0}, heads[h]); if (n < 1 || !s.strap) s.strap = s.book; const b = s.strap; if (b) s.book = n < 8 ? b : n > 12 ? {none: true} : {...b, x: (b.x || 0) + [4, 9, 14, 18, 14][n - 8], y: (b.y || 0) - [1, 3, 5, 7, 9][n - 8], lean: [-5, -8, -8, -8, -14][n - 8], ...(n > 11 && {hung: null})}; if (n === 12 && b) s.armR = {...none, what: "back", hid: true}          // he turns into it, and the book on his belt swings round behind him: in 12 it's behind his coat already. strap: how it hung there before
  s.mid.read = 0; s.victim = {view: "blow", light: hot ? [{x: 126, y: 206, z: 20, r: 50, k: 1.2 * min(hot, 2 - hot), own: 1}] : (n < 7 && s.lamps || []).map(l => ({...l, k: l.k * (1 - (n + 1) / 8)})), paint: paint(n, hot)}
}
