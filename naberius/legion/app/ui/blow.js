// The blow: he takes the sword in both hands, over his heads with it, and it comes down the middle and through the screen. blow() in cleaves.js plays it, here are its pictures. Everything in the picture's own dots, 248 by 216, the seam is at 124. His arms are in blows.js, what the split does is in eaten.js
// Looked up before the first stroke: reference/sword/LEARNED.md, "The raised blow from the front", "The last third of a blow"
import {MAT as M, Sheet, smooth} from "./paint.js"
import {baked} from "./victim.js"
import {black} from "./blacker.js"
import {cries, burst, flesh, done} from "./torn.js"
import {arms} from "./blows.js"
const {cos, sin, atan2, hypot, round, min, max, PI} = Math, R = PI / 180, FUR = M.mane, BONE = M.claw, wide = () => new Sheet(248, 216, 0, 0)
// The sword as it was when it had grown: his fist was at FIST and its point at TIP. Laid on anew: the middle of the upper fist at F, deg: which way it points (0 to the right, 90 up), long: how much of its length one sees, when it comes at us it gets short and thick
const FIST = [49, 146], TIP = [24.5, 5], AXIS = atan2(TIP[1] - FIST[1], TIP[0] - FIST[0])
const times = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]
const turns = (F, deg, z, long, thick) => { const w = -deg * R, c = cos(w), n = sin(w), c0 = cos(-AXIS), n0 = sin(-AXIS), stand = [c0, n0, -n0, c0, -(c0 * FIST[0] - n0 * FIST[1]), -(n0 * FIST[0] + c0 * FIST[1])]; return times([c * z, n * z, -n * z, c * z, ...F], times([long, 0, 0, thick, 0, 0], stand)) }
const on = (t, B) => { const turn = t.turn, k = Math.sqrt(Math.abs(B[0] * B[3] - B[1] * B[2])); t.turn = (...a) => { turn.apply(t, a); t.m = times(B, t.m); t.s *= k; return t }; t.straight = () => { t.m = [...B]; t.s = k; return t }; return t.straight() }
const light = (t, low, high) => baked(t, [-.3, -.55, .78], {low, high})
export function sword({F, deg, z = 1, long = 1, thick = 1, wide: open = 1, loose = null, legs = [0, 0]}, part) {          // part: "grip" what he has in his fists, "blade" everything beyond them
  const B = turns(F, deg, z, long, thick), s = wide(), a = [47, 91], root = [45, 88], b = [31, 30], l = hypot(b[0] - a[0], b[1] - a[1])
  if (part === "grip") { const t = on(wide(), B), T = (p, w) => t.group(() => t.line(p, w, FUR, {lift: -.4}), M.dark, -1), [k, j] = legs || []          // its neck in his fists, its dried body behind them, and the two legs that fly along
    if (legs) for (const [x, u, d] of [[53, 6, k], [45, -5, j]]) { const p = [x + u * 1.4 + d * 5, 200], q = [x + u * 2 + d * 13, 211]; T([[x, 190], p, q], [5, 3.6, 2.8]); for (const e of [-3, 0, 3]) t.group(() => t.line([q, [q[0] + e * .6 + d, q[1] + 4], [q[0] + e + d * 2, q[1] + 7]], [2, 1.6, 1], BONE, {lift: -.4}), M.dark, -1) }
    t.group(() => t.poly(smooth([[41, 128], [58, 128], [57, 146], [56, 160], [58, 172], [55, 184], [57, 192], [48, 196], [41, 191], [43, 183], [40, 172], [42, 160], [41, 146]], 4), FUR, {puff: 7, lift: -.2}), M.dark, -1); for (let y = 134; y < 192; y += 7) t.line([[42, y], [49, y + 2.4], [57, y + 6]], [1, 1.8, 1], M.dark, {flat: true}); return black(t) }
  const h = on(wide(), B); cries(h, 54, 110, -14, .54, {ears: 0, bulge: 3, wide: open}); s.lay(black(light(h, 1, 6)), 0, 0)
  const o = on(wide(), B); o.turn(0, 0, 0, .74, ...root); burst(o, 0, 0, 1); s.lay(black(light(o, .6, 6)), 0, 0)
  const v = wide(), at = ([x, y]) => [B[0] * x + B[2] * y + B[4], B[1] * x + B[3] * y + B[5]], A = at(a), E = at([a[0] + (b[0] - a[0]) / l * 62.9, a[1] + (b[1] - a[1]) / l * 62.9]), k = z * long, w = z * thick; done(v, A, E, 10.8 * w, 8, {w1: 3.6 * w, marks: [0, 12, 22, 31, 38.9, 46, 52.3, 57.9, 62.9].map(v => v * k), point: 26 * k, ...(loose && {loose})}); s.lay(light(v, .6, 6), 0, 0)
  const f = on(wide(), B); f.turn(0, 0, 0, .74, ...root); flesh(f, 0, 0, 1, .3, .8, 0); s.lay(black(light(f, .6, 6)), 0, 0)
  return s
}
// How he stands in each of them. near: how near to us, and where
const HEADS = {
  up: {mid: {turn: 1, tip: -6, jaw: .2, x: -2, y: 18}, left: {tip: 34, jaw: .8, x: 6, y: -10, ear: -1}, right: {across: 1, x: 12, y: 16, tip: -4, ear: .7}},
  down: {mid: {turn: 1, tip: -22, jaw: .5, wind: .6, x: 16, y: -34}, left: {tip: -30, jaw: .6, ear: 1, y: -52, x: 9}, right: {tip: -14, across: 1, jaw: .4, ear: 1, x: 32, y: -22}}}
export const STANDS = {
  A: {stance: "wrings", near: {z: 1, x: 38, y: 0}, heads: {}, F: [128, 134], deg: 97, z: .96},
  U: {stance: "draws", near: {z: .8125, x: 38, y: 14}, heads: HEADS.up, F: [206, 80], deg: 77, z: .7, legs: [-1, -.6]},
  C1: {stance: "draws>hews:12,8,4", near: {z: .8333, x: 58, y: 11}, heads: HEADS.up, F: [164, 50], deg: 155, z: .76, legs: [1, .6]},
  C2: {stance: "draws>hews:22,18,12", near: {z: .875, x: 77, y: 8}, heads: HEADS.down, F: [138, 94], deg: 200, z: .9, legs: null, long: .7, thick: 1.3},
  D: {stance: "hews", near: {z: .9167, x: 100, y: 4}, heads: HEADS.down, F: [156, 123], deg: 244, z: .8, legs: null, back: true}}
// Whoever bends that far shows us his back above his heads: round, the coat stretched tight over it, a hollow down its middle
const spine = s => { const P = p => p.map(([x, y]) => [(x - 218) * .8148 + 224, (y - 198) * .8148 + 194]), fold = (p, w, side = 1) => { const m = smooth(P(p), 5, false); s.line(m, [1, w, w * .8, 1], M.coat, {flat: true, lift: -3}); s.line(m.map(([x, y]) => [x + side * w * .7, y - .4]), 1, M.coat, {flat: true, lift: 1.6}) }
  s.group(() => s.poly([...smooth(P([[158, 80], [161, 60], [170, 40], [184, 25], [200, 17], [214, 17], [229, 27], [240, 44], [247, 66]]), 5, false), ...P([[252, 60], [249, 78], [254, 84], [246, 92], [247, 103], [236, 104], [200, 92], [172, 92]])], M.coat, {puff: 9, lift: -.9}), M.rim, 0)
  for (const [p, w, d] of [[[[207, 18], [212, 34], [214, 52], [211, 70]], 3, 1], [[[221, 22], [228, 38], [230, 58], [226, 82]], 2.4, 1], [[[190, 23], [186, 34], [178, 44]], 2, -1], [[[236, 40], [241, 58], [240, 80]], 1.8, 1], [[[200, 19], [200, 30], [196, 40]], 1.4, -1]]) fold(p, w, d) }
// What the room needs for one of them (paint in scene.js): own says that these sheets are in the picture's dots already, between lies over his outer heads and under the one in the middle. bare: without the guard and the blade, for they lie before the picture when it's split
export const paint = (name, more = {}) => { const o = {...STANDS[name], ...more}, id = name + JSON.stringify(more); return {id: "blow" + id, arms: id, own: true, between: () => arms(sword(o, "grip"), name, "sleeves"), sheet: () => { const s = arms(wide(), name, "hands"); return o.bare ? s : s.lay(sword(o, "blade"), 0, 0) }, sleeves: () => { const s = wide(); if (o.back) spine(s); return s }} }
// He himself, in the state of the room
export function stands(s, name, more) {
  const {stance, near, heads} = STANDS[name], none = {what: "wrings", none: 1, elbow: [150, 130], wrist: [150, 130]}; Object.assign(s, {up: 24, stands: 0, tails: 0, sag: 0, breath: 0, chest: 0, shift: null, hem: name === "A" ? 0 : 4, stance, near, back: null, beast: null, band: null, armL: none, armR: none, book: {none: true}})
  for (const h of ["left", "mid", "right"]) if (heads[h]) Object.assign(s[h], {lid: 0, jaw: 0, over: null, ear: 0, wind: 0, down: 0, look: 0, slim: 1, short: 0}, heads[h]); s.mid.read = 0; s.victim = {view: "blow", light: [], paint: paint(name, more)}
}
