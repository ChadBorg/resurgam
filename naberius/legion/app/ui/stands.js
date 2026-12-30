// The long gun is whole, and the two in it don't get along: one last time everything wants out. Then it's quiet, and heavy, and he stands it down beside him.
import {ease, lerp, clamp, P} from "./play.js"
import {MAT as M} from "./paint.js"
import {GY} from "./scene.js"
import {set} from "./room-life.js"
import {mixed} from "./beast.js"
import {ALL} from "./long.js"
import {splits} from "./change.js"
import {HOLD, dusk} from "./aims.js"
export const STOOD = {x: -71, y: -63, aim: 95}          // where it leans: the ear of its skull at the post of his chair, one corner of the butt on the floor
export function* fights(me, gun) {
  const {s} = me, {left: l, right: r, mid: m} = s, {G, H, at, waits, to, knock} = gun; dusk(me, 1); G.gape = .6; G.lit = 1; yield* waits(P(10)); Object.assign(r, {look: 2, ear: 0, tip: 4}); me.onSound?.("seal"); me.onSound?.("whirl"); const kicks = [2, 11, 18, 24, 29, 33, 36, 39, 41, 43]; let turn = 0
  yield* waits(46, t => { const k = t / 46, f = .5 + .5 * k; turn += .1 + .5 * k; G.spin = turn % 6; G.cracks = Math.min(6, 7 * k); G.gape = .5 + .5 * Math.sin(t * .8); G.lit = t % 3 ? 1 : .6; const w = i => 1 - .42 * f * Math.max(0, Math.sin(t * .95 - i * .8)); G.grown = {...ALL, knuckles: [0, 1, 2, 3, 4, 5].map(w), ribs: [1 - .3 * f * Math.max(0, Math.sin(t * .7)), 1 - .3 * f * Math.max(0, Math.sin(t * .7 + 2))], fan: 1 + .12 * f * Math.sin(t * .6), plate: 1 - .3 * f * Math.max(0, Math.sin(t * .5 + 1)), skull: 1 - .2 * f * Math.max(0, Math.sin(t * .6 + 3))}
    if (kicks.includes(t)) { H.jerk(.8 + .8 * k); knock((t % 2 ? 7 : -7) * f); me.onSound?.("splinter", .4 + .4 * k); if (t % 4 === 1) me.onFeel?.("tap"); splits(me, ...at([20 + 30 * Math.sin(t), 0]), 3, .9) } if (t === 11) Object.assign(l, {x: -9, tip: -2, ear: 1}); if (t === 24) { m.lid = .5; l.lid = .5 } })
  // and it gets out, all but the root: skull and spine come off the barrel in one piece, rear up and scream into his face. He looks at it
  const it = {what: "rears", k: 0, jaw: .33, shake: 0}, hangs = () => { [it.x, it.y] = at([14, -4]); it.lean = s.armL.gun.aim }, bare = {...ALL, skull: 0, knuckles: [0, 0, 0, 0, 0, 0], ribs: [.8, .86]}; G.spin = Math.round(G.spin) % 6; G.grown = bare; G.lit = 1; s.shot = [it]; hangs(); me.onSound?.("rips"); me.onSound?.("splinter"); me.onFeel?.("thud"); splits(me, ...at([60, -4]), 12, .8); Object.assign(l, {x: -6, tip: -2, ear: .5, lid: .5}); m.look = -1
  for (const [k, n, v] of [[.12, 1, 3], [.25, 2, 0], [.12, 1, -4], [.38, 2, 5], [.25, 2, 0], [.62, 1, 7], [.88, 1, 0]]) { it.k = k; it.jaw = k > .3 ? .67 : .33; if (v) { knock(v); H.jerk(.7); me.onSound?.("splinter", .6); splits(me, ...at([30 + 30 * k, -6]), 4, .8) } yield* waits(n, hangs) }
  it.k = 1; it.jaw = 1; me.onSound?.("screech"); me.onFeel?.("pulse"); s.blow = [it.x + 60, it.y]; s.wind = 0; l.ear = 1; l.x = -5; knock(-6); yield* waits(26, i => { hangs(); it.shake = [0, 1, 0, -1][i % 4]; if (i % 5 === 1) { const q = me.rand; for (let j = 0; j < 3; j++) me.puff(it.x + 56, it.y - 2 + 6 * q(), {vx: 1.6 + 2 * q(), vy: -.6 + q(), g: .12, slow: .95, floor: GY + 4, life: 16, m: j ? M.eye : M.tongue, lift: -1, w: 2, h: 1}) } if (i === 15) l.lid = 1; if (i === 18) l.lid = .5 })
  // its own flesh pulls it back, bone by bone, and it holds on with everything it has
  me.onSound?.("coils"); for (const [k, n, v] of [[.75, 1, 5], [.88, 3, 0], [.5, 1, 6], [.62, 3, 0], [.25, 1, 8], [.12, 1, 0]]) { it.k = k; it.jaw = v ? .67 : 1; it.shake = v ? 0 : 1; if (v) { knock(-v); H.jerk(.3 + v / 10); me.onSound?.("click", .8); me.onFeel?.("tap") } yield* waits(n, hangs) } l.ear = 0
  // for a moment its face is there again, and it sees him
  s.shot = null; G.grown = {...ALL, skull: .8}; G.gape = 1; me.held = true; yield* waits(9)
  // and then the next bone goes over it
  me.held = false; G.gape = 0; G.grown = {...ALL}; G.cracks = 0; G.lit = .2; me.onSound?.("latch", 1); me.onSound?.("thud"); me.onFeel?.("thud"); H.jerk(2); knock(-8); splits(me, ...at([56, 0]), 10, .8); l.lid = m.lid = r.lid = 1; s.chest = 1; yield* waits(3); s.chest = 0; dusk(me, .3); yield* waits(P(18), i => { if (i === 3) { l.lid = .5; m.lid = .4; r.lid = 0 } }); yield* huffs(me, gun)
}
// He breathes out through his nose. That was that
function* huffs(me, {waits}) { const {s} = me, {mid: m, left: l, right: r} = s; m.tip = 2; s.chest = 2; yield* waits(5); me.onSound?.("huff"); m.tip = -4; m.lid = 1; s.chest = -1; for (let i = 0; i < 9; i++) for (const d of [-1, 1]) me.puff(d * (3 + i * .3), -82, {vx: d * (.7 + .05 * i), vy: .5 + .08 * i, g: -.03, slow: .92, life: 14 + i, m: M.breath, lift: 2, w: i % 3 ? 2 : 3, fade: .12}); yield* waits(10); Object.assign(m, {tip: 0, lid: .4}); Object.assign(l, {lid: 0, ear: 0, look: -1}); Object.assign(r, {look: 0, tip: 0}); s.chest = 0; yield* waits(P(8)) }
// ---- it goes down beside him: he opens his hand, and it does the rest itself, butt first. He catches it by the barrel before it tips over, and leans it at his chair
export function* puts(me, gun) {
  const {s} = me, {left: l, mid: m, right: r, armL: L} = s, {G, to, waits, at} = gun; m.look = -1; m.down = .3; l.tip = -6; yield* to({elbow: [56, -48], deg: 64, aim: 93}, 13); yield* waits(4)
  const [x, y] = at([0, 0]), g = s.stood = {x, y, aim: 93, lit: .3, near: true}, floor = STOOD.y - 1.4, open = (e, w, how, roll) => set(L, e, w, "cramp", {how, roll, out: 0}), fist = (e, w) => set(L, e, w, "staff", {roll: 0, how: 0, out: 0}); L.gun = null
  // his fingers let go one after the other, and it slips down between them
  const [wx, wy] = L.wrist; me.onSound?.("cloth", .7); open([56, -48], [wx, wy], .7, 0); g.y += 1; yield 1; let v = 2; const hands = [[1, 0, .35, 0], [0, -1, .1, 0], [-1, -2, -.1, 0], [-2, -3, -.2, 0], [-3, -4, -.2, 0], [-4, -5, -.1, 0], [-5, -6, 0, 0]]; for (let i = 0; g.y + v < floor; i++) { g.y += v; v += 2.6; g.x = lerp(g.x, -72, .3); const [a, b, how, roll] = hands[Math.min(i, 6)]; open([56 - .5 * Math.min(i, 6), -48 - 1.4 * Math.min(i, 6)], [wx + a, wy + b], how, roll); yield 1 }
  // it lands. The boards hear it, the candles hear it, and so does whoever sleeps up there
  g.y = floor; g.x = -72; s.hop = 1; me.onSound?.("slam", .8); me.onSound?.("tap"); me.onFeel?.("thud"); open([53, -58], [62, -88], .4, 0); const q = me.rand; for (let i = 0; i < 12; i++) { const d = i % 2 ? 1 : -1; me.puff(-98 + d * 12, -5, {vx: d * (.4 + 1.2 * q()), vy: -.2 - .6 * q(), g: .04, slow: .9, life: 12 + Math.floor(14 * q()), m: M.bone, lift: -2 + 1.6 * q(), fade: .16}) }
  me.run((function* () { for (const [k, n] of [[-2, 3], [1, 4], [-1, 4], [0, 1]]) { for (const i of [0, 4, 6]) s.draught[i] = k; yield n } })()); for (const o of me.flock) if (o.mode === "hang") me.run((function* () { for (const [p, n] of [[2, 2], [-1, 3], [0, 1]]) { o.push = p; yield n } })())
  yield 1; g.y -= 2; s.hop = 0; open([52, -60], [60, -89], .9, 0); yield 1; g.y = floor; fist([52, -60], [60, -89]); yield 1; Object.assign(l, {ear: .6}); for (const a of [91, 89, 88]) { g.aim = a; fist([52, -60], [60 + (93 - a) * .7, -89]); yield 2 } yield P(8)
  // back it comes, and its ear touches the post
  for (let i = 1; i <= 9; i++) { const k = ease.in(i / 9); g.aim = lerp(88, STOOD.aim, k); g.x = lerp(-72, STOOD.x, k); g.y = lerp(floor, STOOD.y, k); fist(mixed([52, -60], [52, -58], k), [lerp(63.5, 57, k), -88]); yield 1 } me.onSound?.("tap", .8); me.onFeel?.("tap"); g.aim = 94; yield 1; g.aim = 95; yield P(10)
  // his fingers go one after the other, and he waits whether it stays
  open([52, -58], [57, -88], .8, 0); yield 2; open([52, -58], [56, -88], .4, 0); yield 2; open([53, -58], [53, -87], .05, 0); yield 1; g.near = false; open([54, -58], [50, -86], -.1, 0); yield P(12); G.lit = 0; dusk(me, 0); m.down = 0; m.look = 0
  for (const [e, w, how, roll] of [[[56, -57], [47, -80], .1, 14], [[57, -57], [42, -76], .3, 40]]) { open(e, w, how, roll); yield 1 } for (const [e, w, what, n, o] of [[[57, -56], [38, -72], "swing", 1, {roll: 14}], [[57, -56], [32, -71], "rests", 2, {loose: 4}], [[55, -54], [24, -69], "rests", 1, {loose: 4}], [[55, -54], [20, -67], "rests", 1, {loose: 4}], [[55, -54], [20, -65], "rests", 1, {loose: 2}], [[55, -54], [20, -64], "rests", 1, {loose: 0}]]) { set(L, e, w, what, {roll: 0, how: 0, out: 0, ...o}); yield n } me.onSound?.("claws", .6); for (let i = 0; i < 6; i++) { g.lit = .3 - .05 * i; yield 3 } g.lit = 0
}
