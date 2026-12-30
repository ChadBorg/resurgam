// The blow: he takes the sword in both hands, over his heads with it, and it comes down the middle and through the screen. blow() in cleaves.js plays it, here are its pictures. Everything in the picture's own dots, 248 by 216, the seam is at 124. His arms are in blows.js, what the split does is in eaten.js
// Looked up before the first stroke: reference/sword/LEARNED.md, "The raised blow from the front", "The last third of a blow"
import {MAT as M, Sheet, smooth} from "./paint.js"
import {baked} from "./victim.js"
import {black} from "./blacker.js"
import {cries, burst, flesh, done} from "./torn.js"
import {arms, pose} from "./blows.js"
const {cos, sin, atan2, hypot, round, floor, abs, min, max, PI} = Math, R = PI / 180, FUR = M.mane, BONE = M.claw, wide = () => new Sheet(248, 216, 0, 0)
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
// How he stands. near: how near to us, and where. z, long, thick: the sword. Where his fists are and which way it points is in blows.js, one place for both
const HEADS = {
  looks: {left: {tip: -10, x: 8, y: -1}, mid: {turn: 1, tip: -4, x: 4, y: 0, wind: .7, lid: .3}, right: {tip: -4, x: 27, y: 2, across: 1}},
  faces: {left: {tip: 2, x: 2, y: -9}, mid: {tip: 0, x: 4, y: 0, lid: .2, sneer: .6}, right: {tip: -4, x: 27, y: 2, across: 1}},
  up: {left: {tip: 34, jaw: .8, x: 6, y: -10, ear: -1}, mid: {turn: 1, tip: -6, jaw: .2, x: -2, y: 18}, right: {tip: -4, x: 4, y: 20, across: 1, ear: .7}},
  over: {left: {tip: 34, jaw: .8, x: 6, y: -10, ear: -1}, mid: {turn: 1, tip: -6, jaw: .2, x: -2, y: 6}, right: {tip: -4, x: 4, y: 12, across: 1, ear: .7}},
  comes: {left: {tip: -30, jaw: .6, x: 9, y: -52, ear: 1}, mid: {turn: 1, tip: -22, jaw: .5, x: 16, y: -34, wind: .6}, right: {tip: -14, jaw: .4, x: 32, y: -22, across: 1, ear: 1}},
  down: {left: {tip: -34, jaw: .7, x: 12, y: -78, ear: 1}, mid: {turn: 1, tip: -22, jaw: .5, x: 16, y: -20, wind: .6}, right: {tip: -14, jaw: .4, x: 32, y: -10, across: 1, ear: 1}}}
// The movement, 24 pictures a second. 0: the first one after the growing. 7: both fists are on it. 11: it's over his heads, and he holds his breath. 18, 19: it comes. HITS: it's through, two pictures nothing moves, and then his weight sinks after it
export const HITS = 20, SINKS = 25
const FRAMES = [
  [0, {stance: ["wrings", "draws", 0], near: [1, 38, 0], heads: ["looks", "up", 0], z: 1, legs: [0, 0]}],
  [3, {stance: ["wrings", "draws", 0], near: [1, 38, 0], heads: ["looks", "faces", 0], z: .98, legs: [0, 0]}],
  [4, {stance: ["wrings", "draws", 0], near: [1, 38, 0], heads: ["looks", "faces", 1], z: .975, legs: [0, 0]}],
  [7, {stance: ["wrings", "draws", 0], near: [1, 38, 0], heads: ["looks", "faces", 1], z: .96, legs: [0, 0]}],
  [8, {stance: ["wrings", "draws", .3], near: [.94, 38, 4], heads: ["faces", "up", .2], z: .9, legs: [1, .4]}],
  [9, {stance: ["wrings", "draws", .64], near: [.88, 38, 9], heads: ["faces", "up", .55], z: .82, legs: [1.2, .8]}],
  [10, {stance: ["wrings", "draws", .9], near: [.83, 38, 13], heads: ["faces", "up", .88], z: .74, legs: [.4, .2]}],
  [11, {stance: ["wrings", "draws", 1], near: [.8125, 38, 14], heads: ["faces", "up", 1], z: .7, legs: [-1, -.6]}],
  [17, {stance: ["wrings", "draws", 1], near: [.8125, 38, 14], heads: ["faces", "up", 1], z: .7, legs: [-1, -.6]}],
  [18, {stance: ["draws", "hews", .34], near: [.8333, 58, -8], heads: ["up", "over", 1], z: .76, legs: [1, .6]}],
  [19, {stance: ["draws", "hews", .72], near: [.875, 77, 30], heads: ["over", "comes", 1], z: .9, long: .7, thick: 1.3, legs: null}],
  [20, {stance: ["draws", "hews", 1], near: [.9167, 90, 34], heads: ["comes", "down", 1], z: .8, legs: null}]]
const lerp = (a, b, k) => a + (b - a) * k, soft = k => k * k * (3 - 2 * k)
export function at(n) {
  const sunk = n <= HITS + 1 ? 0 : 3 * soft(min(1, (n - HITS - 1) / (SINKS - HITS - 1))), m = min(n, HITS); let i = 0; while (i < FRAMES.length - 2 && FRAMES[i + 1][0] <= m) i++; const [a, p] = FRAMES[i], [b, q] = FRAMES[i + 1], k = max(0, min(1, (m - a) / (b - a)))
  const [from, to, s0] = p.stance[1] === q.stance[1] ? p.stance : [q.stance[0], q.stance[1], 0], s = lerp(s0, q.stance[2], k), feet = v => round(24 * min(1, max(0, v))), stance = s <= 0 ? from : s >= 1 ? to : `${from}>${to}:${feet(s * 1.2)},${feet(s)},${feet(s * .95)}`
  const [h0, h1, u0] = p.heads[1] === q.heads[1] ? p.heads : [q.heads[0], q.heads[1], 0], u = lerp(u0, q.heads[2], k), heads = {}; for (const h of ["left", "mid", "right"]) { const x = HEADS[h0][h], y = HEADS[h1][h]; heads[h] = {}; for (const e of new Set([...Object.keys(x), ...Object.keys(y)])) heads[h][e] = /turn|across/.test(e) ? (u > 0 ? y : x)[e] || 0 : lerp(x[e] || 0, y[e] || 0, u) } if (n === 3 || n === 4) heads.mid.lid = .9          // he shuts his eyes on it, and when they open they look at us
  const hold = pose(min(n, HITS)), low = a => ({...a, S: [a.S[0], a.S[1] + sunk], F: [a.F[0], a.F[1] + sunk]}), [nz, nx, ny] = p.near.map((v, j) => lerp(v, q.near[j], k)), stiff = n > 11 && n < 18 ? [[2, 3], [-1, -2], [1, 1], [0, 0], [0, 1], [0, 0]][floor(n - 12)] || [0, 0] : [0, 0]          // up there it swings past and comes to rest
  const p1 = {...hold, far: low({...hold.far, aim: hold.far.aim - stiff[1]}), near: low({...hold.near, aim: hold.near.aim - stiff[1]})}
  return {n, stance, heads, near: {z: nz, x: nx, y: ny + sunk}, arms: p1, F: p1.far.F, deg: p1.far.aim, z: lerp(p.z, q.z, k), long: lerp(p.long || 1, q.long || 1, k), thick: lerp(p.thick || 1, q.thick || 1, k), out: 14 * soft(min(1, max(0, (n - 1) / 4))), legs: q.legs && (p.legs || q.legs).map((v, j) => lerp(v, q.legs[j], k)), back: k === 1 ? q.back : p.back, hem: n < 8 ? 0 : 4, sunk}
}
// Whoever bends that far shows us his back above his heads: round, the coat stretched tight over it, a hollow down its middle
const spine = (s, low) => { const P = p => p.map(([x, y]) => [(x - 218) * .8148 + 224, (y - 198) * .8148 + 194 + low]), fold = (p, w, side = 1) => { const m = smooth(P(p), 5, false); s.line(m, [1, w, w * .8, 1], M.coat, {flat: true, lift: -3}); s.line(m.map(([x, y]) => [x + side * w * .7, y - .4]), 1, M.coat, {flat: true, lift: 1.6}) }
  s.group(() => s.poly([...smooth(P([[158, 80], [161, 60], [170, 40], [184, 25], [200, 17], [214, 17], [229, 27], [240, 44], [247, 66]]), 5, false), ...P([[252, 60], [249, 78], [254, 84], [246, 92], [247, 103], [236, 104], [200, 92], [172, 92]])], M.coat, {puff: 9, lift: -.9}), M.rim, 0)
  for (const [p, w, d] of [[[[207, 18], [212, 34], [214, 52], [211, 70]], 3, 1], [[[221, 22], [228, 38], [230, 58], [226, 82]], 2.4, 1], [[[190, 23], [186, 34], [178, 44]], 2, -1], [[[236, 40], [241, 58], [240, 80]], 1.8, 1], [[[200, 19], [200, 30], [196, 40]], 1.4, -1]]) fold(p, w, d) }
// The way the blade came, for one picture: two or three broken streaks and no full disc, thin at the far end
function trail(s, n) {
  const a = at(n - 1), b = at(n), tip = o => 141 * o.z * o.long; if (abs(b.deg - a.deg) < 9 || n > HITS) return s
  for (const [far, k0, k1, w, m, l] of [[.95, .2, .97, 5, M.claw, .4], [.8, .45, .98, 3.4, M.batRim, 0], [.62, .3, .85, 2.4, M.batRim, -2]]) { const p = Array.from({length: 11}, (_, i) => { const k = lerp(k0, k1, i / 10), d = lerp(a.deg, b.deg, k) * R, r = far * lerp(tip(a), tip(b), k); return [lerp(a.F[0], b.F[0], k) + cos(d) * r, lerp(a.F[1], b.F[1], k) - sin(d) * r] }); s.line(p, p.map((_, i) => max(.6, w * i / 10)), m, {flat: true, lift: l}) }
  return s
}
// What the room needs for one of them (paint in scene.js): own says that these sheets are in the picture's dots already, between lies over his outer heads and under the one in the middle. bare: without the guard and the blade, for they lie before the picture when it's split
export const paint = (n, bare = false) => { const o = at(n), id = "blow" + n; return {id: id + (bare ? "b" : ""), arms: id, own: true, between: () => arms(sword(o, "grip"), o.arms, "sleeves"), sheet: () => { const s = arms(trail(wide(), n), o.arms, "hands"); return bare ? s : s.lay(sword(o, "blade"), 0, 0) }, sleeves: () => { const s = wide(); if (o.back) spine(s, o.sunk); return s }} }
// He himself, in the state of the room
export function stands(s, n, bare) {
  const {stance, near, heads, hem} = at(n), none = {what: "wrings", none: 1, elbow: [150, 130], wrist: [150, 130]}; Object.assign(s, {up: 24, stands: 0, tails: 0, sag: 0, breath: 0, chest: 0, shift: null, hem, stance, near, back: null, beast: null, band: null, armL: none, armR: none})
  for (const h of ["left", "mid", "right"]) Object.assign(s[h], {lid: 0, jaw: 0, over: null, ear: 0, wind: 0, down: 0, look: 0, slim: 1, short: 0}, heads[h]); s.mid.read = 0; s.victim = {view: "blow", light: [], paint: paint(n, bare)}
}
