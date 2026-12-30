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
// It's whole, and it won't be a gun, not for him. The hammer is the head of the one, the skull on the barrel is the other one's, and he needs only his thumb for both
const SITS = {elbow: [52, -47], deg: 62, aim: 82}, HAMMER = [-10, -5], TEETH = [60, 1], SPLIT = [31, 1]
export function* fights(me, gun) {
  const {s} = me, {left: l, right: r, mid: m} = s, {G, H, at, waits, to, knock} = gun; dusk(me, 1); G.gape = .6; G.lit = 1; yield* waits(P(8)); Object.assign(r, {look: 2, ear: 0, tip: 4}); me.onSound?.("whirl"); const kicks = [2, 10, 16, 21, 25, 28, 31, 33]; let turn = 0
  // everything on it wants out: every bone turns in its place, and the drum runs
  yield* waits(36, t => { const k = t / 36, f = .5 + .5 * k; turn += .1 + .5 * k; G.spin = turn % 6; G.gape = .7 + .3 * Math.sin(t * .7); G.lit = .8 + .2 * Math.sin(t * .35); const w = i => 1 - .42 * f * Math.max(0, Math.sin(t * .95 - i * .8)); G.grown = {...ALL, knuckles: [0, 1, 2, 3, 4, 5].map(w), ribs: [1 - .3 * f * Math.max(0, Math.sin(t * .7)), 1 - .3 * f * Math.max(0, Math.sin(t * .7 + 2))], fan: 1 + .12 * f * Math.sin(t * .6), plate: 1 - .3 * f * Math.max(0, Math.sin(t * .5 + 1))}
    if (kicks.includes(t)) { H.jerk(.8 + .8 * k); knock((t % 2 ? 7 : -7) * f); me.onSound?.("splinter", .4 + .4 * k); if (t % 4 === 1) me.onFeel?.("tap"); splits(me, ...at([20 + 30 * Math.sin(t), 0]), 3, .9) } if (t === 9) Object.assign(l, {x: -9, tip: -2, ear: 1}); if (t === 20) { m.lid = .5; l.lid = .5 } })
  // It opens its jaws as far as they go, and then it bites its own barrel shut, from above and from below at once
  const pulled = (u, t = 0) => ({...ALL, knuckles: [0, 1, 2, 3, 4, 5].map(i => 1 - u * (.3 + .28 * ((i * 5 + t) % 3))), ribs: [1 - .3 * u, 1 - .46 * u], plate: 1 - .5 * u, fan: 1 + .1 * u})
  G.spin = Math.round(G.spin) % 6; G.grown = {...ALL}; G.lit = 1; for (const [v, n] of [[.8, 2], [1, 7]]) { G.gape = v; yield* waits(n) } G.gape = .4; yield* waits(1); G.gape = 0; me.onSound?.("latch", 1); me.onSound?.("thud", .7); me.onFeel?.("thud"); H.jerk(1.8); knock(-11); splits(me, ...at(TEETH), 12, .8); Object.assign(l, {x: -9, tip: -2, ear: .5}); m.look = -1; m.down = .4; yield* waits(P(9), t => { G.grown = pulled(.16, t >> 2) })
  // So his thumb goes up to the hammer: two teeth forward, one back. It's a head he bends there, and it holds against him, and with every tooth something whines between clenched jaws, higher each time
  G.ears = .9; yield* to({thumb: 1}, 4); me.onSound?.("claws", .6); yield* waits(4)
  let was = 0; for (const [goal, n, rest] of [[.4, 4, 4], [.2, 1, 4], [.6, 5, 4], [.4, 1, 5], [1, 14, 0]]) {
    const slips = goal < was, last = goal === 1, from = was; if (slips) { me.onSound?.("splinter", .9); me.onFeel?.("tap"); H.jerk(1.5); knock(-8); splits(me, ...at(HAMMER), 7, .7); l.lid = .5 } else { me.onSound?.(last ? "seal" : "whine", last ? 1 : .6 + goal); if (last) { me.onSound?.("whine", 1); l.ear = 1; m.lid = .5; s.chest = 1 } }
    for (let i = 1; i <= n + rest; i++) { const k = Math.min(1, i / n), c = lerp(from, goal, last ? k * k : k), e = clamp((c - .4) / .6, 0, 1); G.cock = c; G.grown = pulled(.16 + .84 * c, i >> 2); G.cracks = 2.4 * c; G.elbow = [lerp(56, SITS.elbow[0], e), lerp(-46, SITS.elbow[1], e) + 2 * c]; G.deg = lerp(HOLD.grown.deg - 4 * c, SITS.deg, e); G.aim = lerp(HOLD.grown.aim, SITS.aim, e); if (!slips && i <= n && i % 2) { H.jerk(.3 + .7 * c); knock(i % 4 === 1 ? 2.4 * c : -2.4 * c) } if (last && i % 4 === 2) splits(me, ...at([12 * i - 30, -4]), 3, .8); if (!slips && i === n) { me.onSound?.("click", .5 + .5 * goal); me.onFeel?.("tap"); H.jerk(.9) } gun.put(); yield 1 } was = goal
  }
  // The last tooth holds, and nothing moves any more. It looks at him, and he looks at it
  me.held = true; l.ear = .6; yield* to({...SITS, thumb: 0}, 3); G.ears = null; yield* waits(P(15))
  // He fires it. In front the barrel stays dark: what can't get past the teeth tears it open behind them, and for five pictures in which nothing moves, the fire has the shape of what's locked up in there. It's the last time it opens its wings
  const [x, y] = at(SPLIT), wings = n => { s.shot = [{what: "soul", n, x, y, aim: s.armL.gun.aim}] }; G.cock = 0; G.cracks = 0; me.onSound?.("choke"); me.onFeel?.("pulse"); G.thru = .5; gun.put(); yield 1; Object.assign(l, {x: -13, lid: .5}); r.lid = .5; G.thru = 1; G.split = 1; gun.put(); wings(0); me.still = 4; yield 1; wings(1); gun.now({elbow: [54, -49], deg: 65, aim: 86}); yield 1
  // and the kick slams everything shut. The ribs lie over the split like clamps, one of its sockets is dark, and its fangs won't come out of the metal again
  s.shot = null; G.thru = 0; G.split = .4; G.blind = true; G.grown = {...ALL}; G.lit = 0; G.dark = 3; s.chest = 1; s.hop = 1; gun.now({elbow: [55, -51], deg: 66, aim: 89}); me.onSound?.("latch", 1); me.onSound?.("thud"); me.onFeel?.("thud"); for (const u of [-40, -8, 20, 44, 70]) splits(me, ...at([u, -2]), 5, .9); fumes(me, gun); yield 1; s.hop = 0; G.dark = 2; yield* waits(2); me.held = false
  yield* to({...HOLD.grown, dark: 1}, 14, ease.both); m.lid = .5; l.lid = r.lid = 0; l.ear = 0; s.chest = 0; dusk(me, .3); yield* to({dark: 0}, 12)
  // For a while it's quite dark. Then what's left in there glows again, low, and it looks where he points
  yield* waits(P(8)); for (const v of [.2, .4]) { G.lit = v; yield* waits(4) } Object.assign(l, {x: -5, lid: .5}); m.lid = .4; yield* waits(P(10)); yield* huffs(me, gun)
}
// It seeps out where it can: between its teeth, and a thread from the split
function fumes(me, {at}) { const L = me.s.armL, q = me.rand; me.run((function* () { for (let i = 0; i < 60 && L.gun; i++) { const k = 1 - i / 60; for (const [p, n, v] of [[[55 + 9 * q(), 3 - 4 * q()], 1, .4], [SPLIT, 3, .5]]) if (i % n === 0) { const [x, y] = at(p); me.puff(x - 1 + 2 * q(), y, {vx: (i < 5 ? 1.8 : .3) * (q() - .5) - .15, vy: -v - .3 * q(), g: -.004, slow: .97, life: 10 + Math.floor(14 * k * q() + 8 * k), fade: .06, m: M.breath, lift: 2 * k + .4, w: k > .5 && i % 2 ? 3 : 2, h: 2}) } yield 1 } })()) }
// He breathes out through his nose. That was that
function* huffs(me, {waits}) { const {s} = me, {mid: m, left: l, right: r} = s; m.tip = 2; s.chest = 2; yield* waits(5); me.onSound?.("huff"); m.tip = -4; m.lid = 1; s.chest = -1; for (let i = 0; i < 9; i++) for (const d of [-1, 1]) me.puff(d * (3 + i * .3), -82, {vx: d * (.7 + .05 * i), vy: .5 + .08 * i, g: -.03, slow: .92, life: 14 + i, m: M.breath, lift: 2, w: i % 3 ? 2 : 3, fade: .12}); yield* waits(10); Object.assign(m, {tip: 0, lid: .4}); Object.assign(l, {lid: 0, ear: 0, look: -1}); Object.assign(r, {look: 0, tip: 0}); s.chest = 0; yield* waits(P(8)) }
// ---- it goes down beside him: he opens his hand, and it does the rest itself, butt first. He catches it by the barrel before it tips over, and leans it at his chair
export function* puts(me, gun) {
  const {s} = me, {left: l, mid: m, right: r, armL: L} = s, {G, to, waits, at} = gun; m.look = -1; m.down = .3; l.tip = -6; yield* to({elbow: [56, -48], deg: 64, aim: 93}, 13); yield* waits(4)
  const [x, y] = at([0, 0]), g = s.stood = {x, y, aim: 93, lit: .3, near: true, split: G.split, blind: true}, floor = STOOD.y - 1.4, open = (e, w, how, roll) => set(L, e, w, "cramp", {how, roll, out: 0}), fist = (e, w) => set(L, e, w, "staff", {roll: 0, how: 0, out: 0}); L.gun = null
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
