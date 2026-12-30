// How it grows, in motion. The four pictures of it are in torn.js; here is what lies between them. He shuts his fist round the ring's creature, it fights, its skull bursts, its spine tears out of it by jerks, rears and strikes at his face, and stops a finger's width before it. He doesn't blink.
// Then he takes it across his chest, and his other fist runs up it and breaks it straight: eight cracks, one after the other, each with a weight of its own. Until it's a blade, and it opens its eye again.
// growing() only says how everything stands from one moment to the next, 24 of them a second. draws() makes the picture of one moment, grows() is what the room does with it. All places are measured as in torn.js: from him, not from the room
import {MAT as M, Sheet, smooth} from "./paint.js"
import {limb, baked} from "./victim.js"
import {cries, burst, flesh, done, chain, limbs, snaps, fights, empty, wrung, nape, kept, pool, pour, drop, wet, BOTH} from "./torn.js"
import {CX, GY} from "./scene.js"
const {round, hypot, min, max, abs, floor, PI, sin, cos, atan2} = Math, R = PI / 180, BONE = M.claw, FUR = M.mane, lerp = (a, b, k) => a + (b - a) * k, mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), part = (k, [a, b]) => max(0, min(1, (k - a) / (b - a))), soft = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 3, into = k => k ** 2.4
const grain = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v) }

// ---- its spine: a way is where it begins, how long it is and which way it goes at each of N places. Two ways can be mixed like that, and it bends instead of shrinking
const N = 18
const bent = pts => { const p = smooth(pts, 10, false), far = [0]; for (let i = 1; i < p.length; i++) far.push(far[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const L = far.at(-1), at = d => { let i = 1; while (i < p.length - 1 && far[i] < d) i++; const k = (d - far[i - 1]) / (far[i] - far[i - 1] || 1); return mix(p[i - 1], p[i], k) }, a = []; for (let i = 0; i < N; i++) { const [x, y] = at(L * i / N), [u, v] = at(L * (i + 1) / N); let w = atan2(v - y, u - x); if (i) { while (w - a[i - 1] > PI) w -= 2 * PI; while (w - a[i - 1] < -PI) w += 2 * PI } a.push(w) } return {L, a} }
const between = (p, q, k) => ({L: lerp(p.L, q.L, k), a: mix(p.a, q.a, k)})
const COMES = bent([[28, 57], [25, 46], [27, 33], [34, 20]]), STRIKES = bent([[30, 57], [25, 50], [19.6, 43], [18.4, 41], [21, 32], [31, 19], [49, 11], [69, 13], [81, 24], [85, 38], [91, 49]]), REARS = bent([[30, 57], [23, 49], [13, 42], [4, 32], [3, 20], [11, 11], [24, 9], [35, 14], [41, 24], [48, 31]])
// Across his chest: what still whips beyond his fist, before the first crack, before the sixth, the seventh, the eighth
const FIRST = bent([[119, 109], [137, 102], [157, 96], [177, 90], [196, 79], [206, 62], [203, 44], [192, 32], [180, 31], [173, 41]]), SIXTH = bent([[188, 93], [195, 82], [206, 72], [214, 57], [212, 39], [200, 26], [186, 27], [178, 39]]), SEVENTH = bent([[193, 92], [203, 84], [211, 72], [212, 57], [203, 46], [191, 47], [185, 56]]), EIGHTH = bent([[203, 90], [211, 82], [215, 71], [211, 61], [204, 58]])
const loose = n => n <= 6 ? between(FIRST, SIXTH, (n - 1) / 5) : n < 7 ? between(SIXTH, SEVENTH, n - 6) : n < 8 ? between(SEVENTH, EIGHTH, n - 7) : EIGHTH
// The blade as he has it across his chest: where it leaves the skull, which way it goes, where its joints are
const ROOT = [104, 112.4], DEG = -11.3, JOINTS = [0, 15, 27.7, 40.4, 53.1, 65.8, 78.5, 90, 100.5], POINT = 25, MADE = {a: [47, 91], deg: atan2(30 - 91, 31 - 47) / R, joints: [0, 12, 22, 31, 38.9, 46, 52.3, 57.9, 62.9], w: [10.8, 3.6], point: 26}

// ---- pictures. What stays the same from one to the next is kept, and laid down again
const cache = new Map(), bit = (key, make) => { let p = cache.get(key); if (!p) { if (cache.size > 90) cache.clear(); p = make().trimmed(); cache.set(key, p) } return p }
export const forget = () => cache.clear()
const wide = () => new Sheet(276, 216, 28, 0), small = () => new Sheet(170, 170, 85, 85), near = (v, n) => round(v / n) * n
// A sheet on which everything stands as it does on its head: the crown looks phi degrees from upright, f: 1 it looks to the right, -1 to the left, between them it's turning round
const onto = (s, f, phi) => { const c = cos(phi * R), n = sin(phi * R), t = s.turn; s.turn = (...a) => { t.apply(s, a); const [a0, a1, b0, b1, x, y] = s.m, X = (u, v) => c * f * u - n * v, Y = (u, v) => n * f * u + c * v; s.m = [X(a0, a1), Y(a0, a1), X(b0, b1), Y(b0, b1), X(x, y), Y(x, y)]; return s }; return s }
const TOP = [-3.4, -23.5], MOUTH = [-2.4, -15]          // on its head, seen from its middle, upright: where the skull bursts, and where the spine comes out of it
export const place = ({x, y, phi, f = 1}, [u, v]) => { const c = cos(phi * R), n = sin(phi * R); return [x + c * f * u - n * v, y + n * f * u + c * v] }
const lit = phi => abs(phi) > 50 ? [.1, -.7, .7] : [.35, -.45, .85]
// Blocks along a way, laid from the sting backwards, so that new ones come out of the skull and none of them changes its place
function blocks({L, a}, [x, y], w0, w1) {
  const pts = [[x, y]]; for (const w of a) { const [u, v] = pts.at(-1); pts.push([u + cos(w) * L / N, v + sin(w) * L / N]) } const p = smooth(pts, 3, false), far = [0]; for (let i = 1; i < p.length; i++) far.push(far[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))
  const all = far.at(-1), at = []; let s = 0; for (let j = 0; ; j++) { const w = w1 + (w0 - w1) * min(1, s / all) ** 1.25; s += w * (j ? .86 : .45); if (s > all) break; const d = all - s; let i = 1; while (i < p.length - 1 && far[i] < d) i++; const k = (d - far[i - 1]) / (far[i] - far[i - 1] || 1), dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], l = hypot(dx, dy) || 1; at.push([lerp(p[i - 1][0], p[i][0], k), lerp(p[i - 1][1], p[i][1], k), dx / l, dy / l, w]) } return at.reverse()
}
// The spine itself. open: how far its ribs have come away from it, run: they run like a centipede's legs, bare: its first bones have none left, that's where he's at work
function spine(o, way, from, {w0 = 11, w1 = 5, open = 1, run = 0, bare = 1, sting = 17, stout = 0}) {
  const at = blocks(way, from, w0, w1), n = at.length; if (n < 2) return
  at.forEach((p, i) => { const j = n - 1 - i, last = j === 1; if (i < bare || j < 1 || i > n * .6 && n > 9 && j % 2 === 0) return; const t = i / n; for (const d of [-1, 1]) { const inside = d > 0 && t > .3 && t < .85 && n > 9, g = grain(j * 3, d + 5), l = last ? 6.4 : (6 + 11 * sin(PI * min(1, t * .8 + .16))) * (.75 + .5 * g) * (inside ? .7 : 1), lean = last ? .5 : (inside ? .1 : .5) + .5 * (g - .5) + .35 * sin(run - j * 1.1); limbs(o, p, d, l * lerp(.5, 1, open), lerp(-1.15, lean, open), !last && g > .74 && open > .5) } })
  chain(o, at); const [x, y, ux, uy] = at.at(-1), T = (u, v) => [x + ux * u - uy * v, y + uy * u + ux * v], h = lerp(3, 4, stout); o.group(() => { o.poly([T(0, -h), T(6, -h * .8), T(sting, .4), T(6, h * .8), T(0, h)], BONE, {puff: 2, lift: 1}); o.line([T(1, -1), T(sting - 2, .2)], 1, M.white, {flat: true, lift: 4}) }, M.dark, -1)
}
const hand = l => { const {tag, ...o} = l, k = {...o, E: o.E.map(round), F: o.F.map(round), aim: near(o.aim, 4)}; return k }
const SLEEVE = l => limb(hand(l))
// The picture of one moment
function picture(o) {
  const s = wide(), {head: h, body: b, back: w, blade, splash, drops = [], runs = [], floor: pools = [], shift = 0} = o, across = abs(h.phi) > 50, big = h.big ?? 1, key = `${near(h.phi, 3)},${near(h.f ?? 1, .2)},${near(big, .06)}`, turned = make => { const t = onto(small(), near(h.f ?? 1, .2) || .2, near(h.phi, 3)); make(t); return t }
  for (const p of pools) { const q = bit("pool" + near(p.k, .1), () => { const t = wide(); pool(t, 100, 100, near(p.k, .1)); return wet(t, 2.6) }); s.lay(q, p.x - shift - 100, p.y - 100) }
  if (o.book) s.lay(bit("kept", () => { const t = wide(); kept(t); return t }), ...o.book)
  if (o.elbow) { const l = hand(o.fists[1]); s.lay(bit("elbow" + JSON.stringify(l), () => { const t = new Sheet(248, 216, 0, 0); limb(l).sleeve(t); t.data.fill(0, 0, 118 * 248 * 4); return t }), 0, 0, false, -1.6) }          // it lies over the book he has under his arm
  if (splash) { const t = wide(); splashes(t, splash, h); s.lay(wet(t), 0, 0) }
  const B = b && {...b, lean: near(b.lean || 0, 3), kick: b.kick?.map(v => near(v, 6)), elbows: b.elbows?.map(v => near(v, .25)), big: near(b.big ?? 1, .06)}
  if (b?.kind === "fights") s.lay(bit("fights" + JSON.stringify({...B, x: 0, y: 0}), () => { const t = wide(); fights(t, [100, 90], 0, B); return t }), b.x - 100, b.y - 90)
  if (b?.kind === "empty") s.lay(bit(`empty${near(b.long, .04)},${b.dim || 0},${B.lean}`, () => { const t = wide(); empty(t, [100, 90], near(b.long, .04), b.dim || 0, B.lean); return t }), b.x - 100, b.y - 90)
  if (b?.kind === "wrung") s.lay(bit("wrung" + (b.kick ? 1 : 0), () => { const t = wide(); wrung(t, 0, 0, 0); return t }), b.x, b.y)
  s.lay(bit(`cries${key},${h.wide},${h.bulge},${h.ears}`, () => { const t = turned(t => cries(t, 0, 0, 0, .54 * big, {wide: h.wide, ears: h.ears, bulge: h.bulge})); return baked(t, lit(h.phi), {low: 1, high: 6}) }), h.x, h.y)
  if (o.nape) s.lay(bit("nape", () => { const t = wide(); nape(t); return t }), ...o.nape)
  const raw = {low: .6, high: 6}, from = lit(h.phi)[0] === .1 ? [.3, -.7, .65] : [.45, -.6, .65], open = h.open
  if (open) s.lay(bit(`burst${key},${h.near ? 1 : 0}`, () => { const t = turned(t => { t.turn(0, 0, 14, .74, ...TOP); burst(t, 0, 0, h.near ? 1 : 0) }); return baked(t, from, raw) }), h.x, h.y)
  if (w || blade) {
    const t = wide(); if (blade) { const {a, deg, n, raw: r = 0, joints = JOINTS, w: [w0, w1], point = 0} = blade, l = joints[n]; done(t, a, [a[0] + cos(deg * R) * l, a[1] + sin(deg * R) * l], w0, n, {w1, marks: joints, point, raw: r}) }
    if (w) spine(t, w.way, w.from, w); if (o.snap) { const {x, y, deg, c} = o.snap; snaps(t, [x + 1, y - 8], deg * R + PI / 2, -c, 15) } s.lay(baked(t, from, raw), 0, 0)
  }
  if (open) { const [a, c, d] = open.map(v => near(v, .1)); s.lay(bit(`flesh${key},${a},${c},${d},${h.dim || 0}`, () => { const t = turned(t => { t.turn(0, 0, 14, .74, ...TOP); flesh(t, 0, 0, a, c, d, h.dim ? 0 : 1, h.dim || 0) }); return baked(t, from, raw) }), h.x, h.y) }
  for (const l of o.fists.map(hand)) s.lay(bit("hand" + JSON.stringify(l), () => { const t = wide(); limb(l).hand(t); return t }), 0, 0)
  if (b?.kind === "fights" && b.grips !== 0) s.lay(bit("grips" + B.big + "," + B.lean, () => { const t = wide(); fights(t, [100, 90], 1, {big: B.big, lean: B.lean}); return t }), b.x - 100, b.y - 90)
  if (drops.length || runs.length) { const t = wide(); for (const [p, w, q] of runs) pour(t, p, w, q); for (const d of drops) drop(t, d.x - shift, d.y, d.r, d.vx, d.vy); s.lay(wet(t), 0, 0) }
  return s
}
// What bursts out of the skull with it: one torn sheet of blood that opens like a hand and is gone again, k: 0 to 1
function splashes(t, k, {x, y}) {
  const [a, b] = [x + 2, y - 32], z = .35 + .75 * out(k), hole = part(k, [.45, 1]), at = p => p.map(([u, v]) => [a + (u - 47) * z, b + (v - 40) * z + 10 * k * k])
  const edge = at([[33, 47], [36, 37], [37, 27], [41, 25], [43, 16], [48, 19], [53, 12], [57, 16], [66, 11], [67, 17], [77, 16], [84, 24], [79, 23], [80, 29], [72, 24], [70, 31], [65, 28], [64, 36], [58, 32], [57, 39], [51, 40], [46, 46]]); if (hole < 1) t.poly(smooth(edge, 4), M.gore, {flat: true, lift: -2.8})
  for (const f of [[[41, 42], [46, 29], [58, 18], [70, 17]], [[43, 42], [53, 30], [68, 23]], [[40, 40], [43, 29], [51, 20]]]) t.line(smooth(at(f), 5, false), [3, 2, 1], M.gore, {flat: true, lift: -.4})
  for (const [u, v, r] of [[62, 23, 3.4], [50, 27, 3], [56, 32, 3.6], [72, 20, 2.6], [45, 34, 2.6], [66, 30, 3]]) { const q = r * z * (.5 + 2.6 * hole); t.poly(Array.from({length: 9}, (_, i) => at([[u + q * cos(i * .7), v + q * .8 * sin(i * .7)]])[0]), M.none, {flat: true}) }          // it tears, holes open in it
}

// ---- what happens, moment by moment
const LAMPS = {holds: [{x: 62, y: 76, z: 3, r: 44, k: 3.2}, {x: 70, y: 104, z: 24, r: 20, k: .5}, {x: 110, y: 36, z: 24, r: 30, k: .3}], across: [{x: 44, y: 112, z: 3, r: 40, k: 2.6}, {x: 216, y: 70, z: 3, r: 44, k: 3.2}], made: [{x: 30, y: 62, z: 3, r: 32, k: 3.6}, {x: 34, y: 20, z: 3, r: 14, k: 2.4}, {x: 78, y: 40, z: 3, r: 28, k: -5}, {x: 89, y: 60, z: 3, r: 10, k: -9}, {x: 89, y: 44, z: 3, r: 12, k: -8}, {x: 106, y: 37, z: 3, r: 17, k: 5}, {x: 98, y: 55, z: 3, r: 7, k: 7}, {x: 107, y: 74, z: 3, r: 15, k: 6}, {x: 64, y: 94, z: 3, r: 18, k: 3.4}]}          // where the light falls on it, in the room
const LOOKS = {holds: {left: {tip: -10, x: 2, y: 0, jaw: 0}, mid: {turn: 1, tip: -2, x: 3, y: 0, wind: .3, down: 0, look: 0}, right: {tip: -4, x: 24, y: 2, across: 1}}, strikes: {left: {tip: -14, x: 2, y: 2, jaw: .3}, mid: {turn: 1, tip: -4, x: 4, y: 0, wind: 1, down: 0, look: 0}, right: {tip: -4, x: 24, y: 2, across: 1}}, across: {left: {tip: -14, x: 2, y: -2, jaw: 0}, mid: {turn: 0, tip: 0, x: 0, y: 1, down: 1, look: 1, read: 1}, right: {tip: -10, x: 26, y: 3, across: 1}}, made: {left: {tip: -10, x: 8, y: -1, jaw: 0}, mid: {turn: 1, tip: -4, x: 4, y: 0, wind: .7, down: 0, look: 0, lid: .3}, right: {tip: -4, x: 27, y: 2, across: 1}}}
const SHOULDER = [165, 92], bends = F => { if (F[0] > 167) return mix([196, 141], [206, 140], min(1, (F[0] - 167) / 28)); const [A, B] = [57.5, 46], x = F[0] - SHOULDER[0], y = F[1] - SHOULDER[1], d = max(12, min(A + B - 1, hypot(x, y))), u = x / hypot(x, y), v = y / hypot(x, y), a = (A * A - B * B + d * d) / (2 * d), h = Math.sqrt(max(0, A * A - a * a)); return [SHOULDER[0] + u * a + v * h, SHOULDER[1] + v * a - u * h] }          // where his elbow is, if his fist is there
const LEFT = {S: [83, 90], kind: "folds"}, RIGHT = {S: SHOULDER, z: 1.3, aim: -16, view: "grips", kind: "folds", left: false, lamp: 0}
// The eight cracks. rest: so many moments he lets it live before he goes for the next joint, press: so many he needs to bend it, jolt: how far it throws his hands down, blood: so many drops, wide: how far it opens before it goes
export const CRACKS = [{rest: 3, press: 3, jolt: 1, blood: 4, wide: .5}, {rest: 4, press: 2, jolt: 2, blood: 3, wide: .7}, {rest: 2, press: 3, jolt: 1, blood: 5, wide: .6}, {rest: 4, press: 4, jolt: 3, blood: 9, wide: .95}, {rest: 2, press: 3, jolt: 1, blood: 3, wide: .6}, {rest: 4, press: 4, jolt: 3, blood: 7, wide: .95}, {rest: 2, press: 4, jolt: 2, blood: 5, wide: .8}, {rest: 9, press: 4, jolt: 5, blood: 14, wide: .95}]
export function* growing() {
  let n = 0, run = 0, shift = 0, jy = 0, wave = null, amp = 0, rate = .5, lag = 4, F = [57, 113], z = 1.05, big = .55, E = [79, 122], aim = 104, view = "palm", second = null, arm = null, stance = null, cur = null, goal = null, L = 0, splash = 0, light = {holds: 0, across: 0, made: 0}, snap = null, blade = null, tuck = 0, book = null, nap = 0, looks = LOOKS.holds, ease = .5, events = [], held = null
  const seed = {v: 7}, rand = () => (seed.v = (seed.v * 16807) % 2147483647) / 2147483647, turns = [], drops = [], runs = [], floors = [], H = {x: 0, y: 0, phi: -14, f: 1, wide: 1, bulge: 0, ears: 1, near: 1, open: null, dim: 0, big: 1}, B = {kind: "fights", x: 0, y: 0, lean: 0, kick: [0, 0], elbows: [0, 0], stiff: 0, long: .64}, W = {w0: 10.6, w1: 7.6, open: 0, sting: 14, stout: 1, bare: 0}
  const holds = (p, rel = [5, -36], under = [0, 17]) => { const w = (H.phi + 14) * R; H.x = p[0] + (rel[0] * cos(w) - rel[1] * sin(w)) * big; H.y = p[1] + (rel[0] * sin(w) + rel[1] * cos(w)) * big; B.x = p[0] + under[0]; B.y = p[1] + under[1] * big }
  const spray = (x, y, k, [vx, vy], wide = 1.6) => { for (let i = 0; i < k; i++) drops.push({x: x + shift + 4 * (rand() - .5), y: y + 4 * (rand() - .5), vx: vx + wide * 2 * (rand() - .5), vy: vy + wide * 1.6 * (rand() - .5), r: [.5, 1.2, 1.6, .5, 2.2, 1][i % 6]}) }, tells = (...e) => events.push(...e)
  const J = (k, deg = DEG) => [ROOT[0] + cos(deg * R) * JOINTS[k], ROOT[1] + sin(deg * R) * JOINTS[k] + jy], along = (u, deg = DEG) => [ROOT[0] + cos(deg * R) * u, ROOT[1] + sin(deg * R) * u + 4.1 + jy]
  const LIDS = {left: {lid: 0}, mid: {lid: 0}, right: {lid: 0}}, face = JSON.parse(JSON.stringify(LOOKS.holds))
  function moment() {
    run += .8; for (const h in face) for (const k in {...looks[h], ...face[h]}) { const to = looks[h][k] ?? 0; face[h][k] = /turn|across|read/.test(k) ? to : lerp(face[h][k] ?? to, to, ease) }
    for (const d of drops) { d.x += d.vx; d.y += d.vy; d.vy += .42; d.vx *= .97 } for (let i = drops.length; i--;) if (drops[i].y > 196 + 8 * grain(i, 3)) drops.splice(i, 1)
    let w = null; if (cur) { if (goal) cur = between(cur, goal, rate); if (wave) wave.age++; const a = cur.a.map((v, i) => { const u = i / N; return v + (turns[min(turns.length - 1, round(u * lag))] || 0) * R + amp * u ** 1.2 * sin(run * 1.1 - i * .6) + (wave ? wave.k * Math.exp(-((u * 6 - wave.age) ** 2)) : 0) }); w = {...W, way: {L: L || cur.L, a}, from: held || place(H, MOUTH), run} }
    const o = {id: "g" + n, n: n++, head: {...H, open: H.open && [...H.open]}, body: B.kind && {...B, kick: [...B.kick], elbows: [...B.elbows], big}, back: w, blade: blade && {...blade, a: [blade.a[0], blade.a[1] + jy]}, snap: snap && {...snap}, splash, drops: drops.map(d => ({...d})), runs: [...runs], floor: floors.map(f => ({...f})), shift: round(shift), fists: [{...LEFT, z, E, F: [F[0], F[1] + (blade ? round(jy * .6) : 0)], aim, view, lamp: lerp(.7, -2.4, part(H.phi, [40, 90]))}, ...(second ? [{...RIGHT, F: [...second], E: arm || bends(second)}] : [])], elbow: !!second && tuck > .7, book, nape: nap ? [round(F[0] - 50), round(F[1] - 119)] : null, stance, tuck, face: JSON.parse(JSON.stringify(face)), light: {...light}, events}
    o.head.big = big * (H.big || 1); events = []; jy *= .45; if (jy < .4) jy = 0; return o
  }
  // 1. His fist shuts round it, and out of the ring it grows to its true size. He takes one step back and holds it away from himself
  for (const [i, [k, b, p]] of [[0, .58, 26], [.3, .7, -34], [.62, .82, 4], [.88, .94, -26], [1.04, 1, -8], [1, 1, -14]].entries()) { F = mix([57, 113], [31, 107], k); E = mix([79, 122], [78, 124], k); z = lerp(1.05, 1.3, min(1, k)); aim = lerp(104, 90, k); big = b; H.phi = p; shift = 40 * min(1, k); stance = k >= 1 ? "wrings" : `still>wrings:${[0, 9, 16, 22][i]},${[2, 10, 17, 23][i]},${[4, 14, 21, 24][i]}`; light.holds = min(1, k); B.kick = [40 * sin(i * 2), 40 * cos(i * 2)]; B.lean = 10 * sin(i * 2.2); if (i === 4) book = [0, 0]; holds(F); if (!i) { tells({snd: "claws", feel: "thud"}, {chips: 8, at: [57, 100]}); spray(57, 104, 5, [-.6, -2]) } if (i === 1) tells({snd: "shriek"}); yield moment() }
  // 2. It fights: both its hands on his fist, it kicks, it throws its head about. He looks at it
  for (let i = 0; i < 11; i++) { F = [31 + [0, 1, 0, 0, -1, 0, 1, 0, 0, -1, 0][i], 107 + [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0][i]]; H.phi = -14 + 9 * sin(i * 1.15); H.wide = i % 5 === 3 ? .75 : 1; B.kick = [34 * sin(i * 1.4), 30 * sin(i * 1.4 + 2.2)]; B.elbows = [sin(i * 1.7), sin(i * 1.7 + 2)]; B.lean = 5 * sin(i * .9); holds(F); yield moment() }
  // 3. Something pushes from inside: its skull swells, by jerks, and presses its eye out
  for (let i = 0; i < 5; i++) { H.big = [1.12, 1.06, 1.18, 1.12, 1.24][i]; H.phi = [-20, -14, -2, -10, -24][i]; H.bulge = i > 1 ? 1 : 0; B.kick = [38 * sin(i * 2.1), 38 * cos(i * 2.1)]; B.elbows = [1, 1]; F = [31 + i % 2, 107]; holds(F); if (i === 0 || i === 2) tells({snd: "ribs", feel: "tap"}); yield moment() }
  // 4. It bursts, and the first of its spine stands out of it, wet, the ribs still folded flat
  H.big = 1; H.ears = 0; H.bulge = 1; cur = COMES; goal = null; for (let i = 0; i < 9; i++) {
    L = [18, 50, 43, 39, 39, 41, 39, 38, 40][i]; H.open = [[.5, .3, .4], [1, .5, .8], [.92, .5, .7]][min(2, i)]; H.phi = [-30, -4, -10, -16, -14, -12, -16, -14, -13][i]; F = [31 + [-2, 1, 0, 0, 1, 0, 0, -1, 0][i], 107 + [4, 1, 0, 0, 0, 1, 0, 0, 0][i]]; splash = i < 6 ? (i + 1) / 6 : 0; amp = .05; B.kick = [-30 + 6 * i, 40 - 7 * i + 12 * sin(i * 2)]; B.elbows = [1.4 - .1 * i, 1.4 - .1 * i]; holds(F)
    if (!i) { tells({snd: "rips", feel: "thud"}, {chips: 14, at: [27, 47], up: 2.4}, {air: [67, 60, 0, .8, 80]}); spray(27, 44, 16, [.2, -3.6], 3.4) } if (i === 4) { runs.push([[[46.6, 49], [49.6, 55], [51, 61], [53.4, 66], [55.6, 72], [54.8, 79]], 2.7], [[[20.8, 50.6], [20, 57], [22, 63], [20.4, 70]], 2.2, {bead: 0}]) ; floors.push({x: 73, y: 193, k: .3}) } if (floors[0]) floors[0].k = min(1, floors[0].k + .08); yield moment() }
  // 5. It tears itself out of it, by jerks, and gets stuck in between; with every jerk there's more of it, and its ribs come away and begin to run
  const PULLS = [[60, .3], [84, .6], [108, .85], [132, 1]]; for (const [i, [to, ribs]] of PULLS.entries()) for (let j = 0, was = L; j < 3; j++) {
    L = [lerp(was, to, .8), to + 4, to][j]; goal = between(COMES, REARS, part(to, [39, 112])); rate = .6; amp = .12 + .05 * i; W.open = lerp(W.open, ribs, .6); W.w0 = 11; W.w1 = lerp(W.w1, 5, .3); W.stout = lerp(W.stout, 0, .3); W.sting = lerp(W.sting, 17, .3); W.bare = 1; H.open = mix(H.open, [1, 1, 1], .4); H.phi = [-30, -22, -14][j] + 3 * i; H.wide = [1, 1, .75][j]; F = [31, 107 + [3, 1, 0][j]]
    const last = i === 3; B.kick = [-20 + 14 * i + 14 * (j === 0), 24 - 16 * i - 14 * (j === 0)]; B.elbows = [.6 - .3 * i + (j ? 0 : 1), .6 - .3 * i + (j ? 0 : 1)]; if (last) { B.stiff = [1, .8, 0][j]; B.grips = 0; if (j === 2) { B.kind = "empty"; B.long = .76; B.lean = 9 } H.bulge = j ? 2 : 1 } holds(F)
    if (!j) { tells({snd: last ? "rips" : "ribs", feel: last ? "thud" : "tap"}, {chips: 3 + i, at: [27, 45], up: 1.6}); spray(27, 46, 4 + 2 * i, [-.6 + .8 * (i % 2), -2.4], 2) } yield moment() }
  // 6. It rears, away from him, over his fist: all its ribs apart, one breath long nothing
  looks = LOOKS.strikes; goal = REARS; rate = .55; for (let i = 0; i < 6; i++) { L = lerp(L, 120, .5); amp = [.16, .12, .08, .05, .02, .02][i]; H.phi = lerp(H.phi, -22, .4); H.wide = .5; B.long = [.58, .66, .64, .64, .64, .64][i]; B.lean = [-7, 4, -2, 0, 0, 0][i]; F = [31 - (i > 2 ? 1 : 0), 107]; holds(F); yield moment() }
  // 7. It strikes at his face. He has it by the neck, so it ends where he wants it to end: a finger's width before him. He doesn't blink
  goal = null; for (let i = 0; i < 12; i++) { cur = i ? STRIKES : between(REARS, STRIKES, .6); L = [146, 130, 119, 126, 124, 125, 124, 124, 125, 124, 124, 125][i]; amp = i < 2 ? 0 : [.1, .07, .05, .04][i - 2] ?? .035; H.phi = [-4, 0, -10, -16, -14][i] ?? -14; H.wide = i < 4 ? 1 : .75; F = [31 + ([3, 5, 1, 0][i] ?? 0), 107]; B.lean = [10, 16, 4, -8, -4, 2, 0][i] ?? 0; B.long = .64; holds(F); if (!i) tells({snd: "strikes", feel: "thud"}); if (i === 1) { tells({air: [140, 60, 1, 1.4, 120]}); spray(91, 52, 7, [1.6, -.6], 1.2) } yield moment() }
  // 8. He doesn't answer. He clamps his book under his arm and takes it across his chest: it lashes over him, his other fist is there already
  looks = LOOKS.across; runs.length = 0; book = null; const T1 = [.06, .2, .42, .66, .86, 1, 1.03, 1]; for (const [i, k] of T1.entries()) {
    const q = min(1, k); F = mix([31, 107], [50, 119], k); F[1] += 8 * sin(PI * q); E = mix([78, 124], [66, 160], q); aim = lerp(90, 10, q); view = q < .5 ? "palm" : "grips"; H.phi = lerp(-14, 92, k); H.f = [1, 1, .4, -.4, -.8, -1, -1, -1][i]; H.near = H.f > 0 ? 1 : 0; H.dim = H.f > 0 ? 0 : 1; H.open = mix([1, 1, 1], [1, .4, .9], q); H.wide = i % 3 ? 1 : .75; shift = lerp(40, 10, soft(q)); stance = i > 4 ? null : `wrings>still:${[2, 8, 14, 20, 24][i]},${[3, 9, 16, 21, 24][i]},${[4, 12, 19, 23, 24][i]}`; tuck = part(k, [.05, .6])
    const w = (H.phi + 14) * R, rel = mix([5, -36], [36.5, -12], q), a = atan2(...[rel[0], -rel[1]]), r = hypot(...rel); H.x = F[0] + r * sin(a); H.y = F[1] - r * cos(a); void w; B.x = lerp(F[0], 24, q); B.y = lerp(F[1] + 17, 126, q); B.long = .62; B.dim = q > .5 ? .5 : 0; B.lean = [6, 14, 20, 12, 4, -6, -3, 0][i]; nap = i > 3 ? 1 : 0
    second = k < .15 ? [171, 132] : mix([171, 132], along(.5), soft(part(k, [.1, .95]))); second[1] -= 14 * sin(PI * part(k, [.1, .95])); arm = i < 7 ? mix([190, 128], bends(along(.5)), soft(part(k, [.1, 1]))) : null; goal = i < 5 ? {L: 150, a: FIRST.a} : FIRST; rate = [.15, .3, .5, .6, .7, .8, .8, .8][i]; L = [128, 116, 104, 112, 130, 146, 150, 150][i]; amp = .1; light.across = soft(q); light.holds = 1 - soft(q); W.w0 = 11.4 + 2.6 * sin(PI * q)
    if (i >= 5) { blade = {a: ROOT, deg: DEG, n: 1, raw: 1, w: [8.6, 8.2]}; W.bare = 2; held = J(1) } if (i === 1) tells({snd: "cloth"}); if (i === 5) { jy = 2; tells({snd: "claws", feel: "thud"}); spray(112, 108, 5, [1, -1.4]) } yield moment() }
  F = [50, 119]; H.x = 84; H.y = 108; H.phi = 92; H.f = -1; B.x = 24; B.y = 126; runs.push([[[104, 121], [103, 128], [105, 136], [103, 145]], 3])
  // 9. Joint by joint. He lets it live a moment, goes over to the next joint, bends it against its own way until it opens like green wood, and then it's straight. One can count them
  amp = .14; for (const [i, c] of CRACKS.entries()) {
    const b = i + 1, last = b === 8, u0 = JOINTS[b] - 14.5, u1 = b < 8 ? JOINTS[b + 1] - 14.5 : 92, w1 = k => 8.6 - .028 * JOINTS[k], pose = (n, raw, deg = DEG) => { blade = {a: ROOT, deg, n, raw: min(raw, n), w: [8.6, w1(n)]} }
    looks = {...LOOKS.across, mid: {...LOOKS.across.mid, look: lerp(-.4, 1, i / 7)}}
    for (let j = 0; j < c.rest; j++) { pose(b, 2); snap = null; held = J(b); goal = loose(b); L = lerp(L, goal.L, .5); rate = .5; if (last) { amp = max(.015, amp * .6) } second = along(u0); second[0] += last && j > 3 ? j % 2 : 0; turns.unshift((turns[0] || 0) * (j ? -.3 : .35)); H.wide = last ? .5 : j ? .75 : 1; B.lean = lerp(B.lean, 0, .5); ease = .5; if (last && j === 3) tells({snd: "sings"}); yield moment() }
    for (let j = 1; j <= c.press; j++) { const k = into(j / c.press); pose(b, 2, DEG + .8 * k); held = J(b, DEG + .8 * k); second = along(lerp(u0, u1, .5 * k)); turns.unshift(lerp(turns[0] || 0, 30, .25 + .5 * k)); snap = {x: held[0], y: held[1], deg: DEG, c: c.wide * (.35 + .65 * k)}; amp = last ? .02 : .1; H.wide = 1; if (last) { second[1] += j % 2; looks = {...looks, left: {...looks.left, jaw: .3}} } yield moment() }
    // it goes
    const [x, y] = J(b); snap = null; jy = c.jolt; turns.unshift(44, 38); wave = {k: (b % 2 ? .5 : -.45) * (last ? 1.6 : 1), age: -1}; H.wide = 1; B.lean = (b % 2 ? 9 : -9) + (last ? 9 : 0); face.mid.y += min(3, c.jolt); face.left.y += c.jolt * .7; face.right.y += c.jolt * .7; if (last) face.left.jaw = .6
    spray(x, y - 3, c.blood, [.5, -2 - .25 * c.jolt], 1.3 + .3 * c.jolt); tells({snd: "joint" + b, feel: c.jolt > 2 ? "thud" : "tap", crack: b}, {chips: 4 + 2 * c.jolt, at: [x, y - 4], up: 1 + .3 * c.jolt}, ...(c.jolt > 2 ? [{air: [x + 10, y, 1, last ? 1.8 : .7, last ? 240 : 110]}] : []))
    if (b < 8) { second = along(u1); pose(b + 1, 3); held = J(b + 1); goal = loose(b + 1); amp = .16; const l = [6, 8, 0, 5, 9, 0, 6][i]; if (l) runs.push([[[x + 2, y + 5], [x + 2.4, y + 5 + l * .5], [x + 1.6, y + 5 + l]], 1.7]); if (b === 3) floors.push({x: 112, y: 200, k: .3}); if (floors[1]) floors[1].k = min(1, floors[1].k + .16); yield moment(); turns.unshift(14) } else { cur = goal = null; second = along(u1); blade = {a: ROOT, deg: DEG, n: 8, raw: 2, w: [8.6, w1(8)], point: POINT}; yield moment() }
  }
  // It's straight. The steel runs on to its point, and nothing moves any more
  for (let i = 0; i < 8; i++) { blade = {...blade, raw: i < 2 ? 2 : i < 4 ? 1 : 0}; second = along(92); H.wide = i < 2 ? .75 : .5; H.bulge = 2; B.lean = [-8, 4, -2, 0, 0, 0, 0, 0][i]; looks = LOOKS.across; yield moment() }
  // 10. He turns it upright, and only his one hand holds it now. Its body is twisted like a wet cloth by that
  looks = LOOKS.made; runs.length = 0; const T2 = [.05, .18, .42, .7, .92, 1.04, 1]; for (const [i, k] of T2.entries()) {
    const q = min(1, k); F = mix([50, 119], [49, 146], k); F[1] += 6 * sin(PI * q); E = mix([66, 160], [90, 160], q); aim = lerp(10, 90, q); view = q < .5 ? "grips" : "palm"; H.phi = lerp(92, -14, k); H.f = [-1, -1, -.6, .4, 1, 1, 1][i]; H.near = H.f > 0 ? 1 : 0; H.dim = H.f > 0 ? 0 : 1; H.open = mix([1, .4, .9], [1, .3, .8], q); const rel = [lerp(72, 8, k) * R, 36]; H.x = F[0] + rel[1] * sin(rel[0]); H.y = F[1] - rel[1] * cos(rel[0]); shift = lerp(10, 28, soft(q)); stance = q >= 1 ? "wrings" : `still>wrings:${[2, 7, 14, 20, 23][i]},${[3, 9, 15, 21, 24][i]},${[4, 11, 19, 23, 24][i]}`
    const a = place(H, [-2.2, -20.1]); blade = {a, deg: lerp(DEG, MADE.deg, k), n: 8, raw: 0, joints: mix(JOINTS, MADE.joints, q), w: mix([8.6, 5.8], MADE.w, q), point: lerp(POINT, MADE.point, q)}; if (i < 3) { second = mix(along(92), [176, 126], soft(part(k, [0, .42]))); arm = mix([206, 140], [194, 130], soft(part(k, [0, .42]))) } else second = arm = null; tuck = 1 - part(k, [.3, .95]); nap = i < 2 ? 1 : 0
    if (i < 3) { B.x = F[0] - 26; B.y = F[1] + 7; B.lean = [-6, -16, -28][i]; B.long = [.62, .6, .54][i] } else { B.kind = "wrung"; B.x = round(F[0] - 49); B.y = round(F[1] - 146) } light.across = 1 - soft(q); light.made = soft(q); if (i === 1) tells({snd: "slices"}); if (i === 5) tells({snd: "ring", feel: "tap"}, {air: [70, 60, 0, .5, 90]}); H.wide = .5; yield moment() }
  // 11. Something looks at him out of it again
  F = [49, 146]; H.x = 54; H.y = 110; H.phi = -14; H.f = 1; B.x = B.y = 0; runs.push([[[61.5, 89], [64.5, 94], [66, 99.5], [68, 104]], 2.6, {bead: 0}], [[[39, 90.5], [37.5, 96.5], [39.8, 102.5], [38.2, 110]], 2.1, {bead: 0}]); book = [15, -1]
  for (let i = 0; i < 14; i++) { blade = {a: MADE.a, deg: MADE.deg, n: 8, raw: 0, joints: MADE.joints, w: MADE.w, point: MADE.point}; H.bulge = i > 4 ? 3 : 2; H.wide = i > 6 ? 1 : .5; if (i === 6) tells({snd: "shriek"}); if (i === 3 || i === 10) drops.push({x: 48 + shift, y: 184, vx: 0, vy: .6, r: 1.2}); yield moment() }
}
// ---- in his room
// Splinters of bone, they fall as bone falls
const chips = (me, x, y, n, up) => { for (let i = 0; i < n; i++) me.puff(x + 6 * (me.rand() - .5), y + 6 * (me.rand() - .5), {vx: 3.4 * (me.rand() - .4), vy: -(.8 + 2.4 * me.rand()) * up, g: .34, slow: .98, floor: GY + 4 + 8 * me.rand(), life: 24 + floor(20 * me.rand()), m: i % 3 ? M.claw : M.white, lift: 1, fade: .02, w: i % 3 === 1 ? 2 : 1}) }
const NONE = {what: "wrings", none: 1, elbow: [150, 130], wrist: [150, 130]}
export function* grows(me, moments = growing()) {
  const {s} = me; me.hush("left", "mid", "right", "armR"); s.beast = null; s.band = null
  for (const o of moments) {
    Object.assign(s, {up: 24, stands: 0, tails: 0, sag: 0, breath: 0, chest: 0, stance: o.stance, near: {x: o.shift, y: 0}, back: null}); for (const h of ["left", "mid", "right"]) Object.assign(s[h], {lid: 0, jaw: 0, over: null, ear: 0}, o.face[h]); s.mid.read = o.face.mid.read || 0
    s.armL = NONE; s.armR = o.fists[1] ? NONE : {what: "case", elbow: [48, -52], wrist: [45, -40], sleeve: "hangs"}; s.book = {...s.book, n: 0, one: true, k: 1, lift: null, hung: null, turning: 0, glow: 0, edge: false, lies: false, none: false, x: lerp(45, 50, o.tuck), y: lerp(-32, -44, o.tuck), lean: round(lerp(-2, -7, o.tuck))}
    const arms = JSON.stringify(o.fists.map(hand)), light = Object.entries(o.light).flatMap(([k, v]) => v > .02 ? LAMPS[k].map(l => ({...l, k: l.k * v, own: 0})) : [])
    s.victim = {view: "grows", light, paint: {id: o.id, arms, sheet: () => picture(o), sleeves: () => { const t = new Sheet(248, 216, 0, 0); for (const l of o.fists) SLEEVE(l).sleeve(t); return t }}}
    for (const e of o.events) { if (e.snd) me.onSound?.(e.snd); if (e.feel) me.onFeel?.(e.feel); if (e.chips) chips(me, e.at[0] + o.shift - CX, e.at[1] - GY, e.chips, e.up || 1); if (e.air) me.air.blows({x: e.air[0] + o.shift, y: e.air[1], dir: e.air[2], k: e.air[3], long: 5, fast: 30, far: e.air[4]}) }
    yield 1
  }
  forget()
}
