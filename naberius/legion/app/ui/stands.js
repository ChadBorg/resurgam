// The long gun is whole, and the two in it don't get along: one last time everything wants out. Then it's quiet, and heavy, and he stands it down beside him.
import {ease, lerp, clamp, P} from "./play.js"
import {MAT as M} from "./paint.js"
import {set} from "./room-life.js"
import {mixed} from "./beast.js"
import {ALL} from "./long.js"
import {splits} from "./change.js"
import {HOLD, dusk} from "./aims.js"
export const STOOD = {x: -71, y: -63, aim: 95}          // where it leans: the ear of its skull at the post of his chair, one corner of the butt on the floor
// It's whole, and it won't be a gun, not for him. The hammer is the head of the one, the skull on the barrel is the other one's, and he needs only his thumb for both
const SITS = {elbow: [46, -44], deg: 62, aim: 84}, HAMMER = [-14, -9], TEETH = [42, 1], SPLIT = [31, 1]
export function* fights(me, gun) {
  const {s} = me, {left: l, right: r, mid: m} = s, {G, H, at, waits, to, knock} = gun; dusk(me, 1); G.gape = .6; G.lit = 1; yield* waits(P(8)); Object.assign(r, {look: 2, ear: 0, tip: 4}); me.onSound?.("whirl"); const kicks = [2, 10, 16, 21, 25, 28, 31, 33]; let turn = 0
  // everything on it wants out: every bone turns in its place, and the drum runs
  yield* waits(36, t => { const k = t / 36, f = .5 + .5 * k; turn += .1 + .5 * k; G.spin = turn % 6; G.gape = .7 + .3 * Math.sin(t * .7); G.lit = .8 + .2 * Math.sin(t * .35); const w = i => 1 - .42 * f * Math.max(0, Math.sin(t * .95 - i * .8)); G.grown = {...ALL, knuckles: [0, 1, 2, 3, 4, 5].map(w), ribs: [1 - .3 * f * Math.max(0, Math.sin(t * .7)), 1 - .3 * f * Math.max(0, Math.sin(t * .7 + 2))], fan: 1 + .12 * f * Math.sin(t * .6), plate: 1 - .3 * f * Math.max(0, Math.sin(t * .5 + 1))}
    if (kicks.includes(t)) { H.jerk(.8 + .8 * k); knock((t % 2 ? 7 : -7) * f); me.onSound?.("splinter", .4 + .4 * k); if (t % 4 === 1) me.onFeel?.("tap"); splits(me, ...at([20 + 30 * Math.sin(t), 0]), 3, .9) } if (t === 9) Object.assign(l, {x: -9, tip: -2, ear: 1}); G.seal = t < 13 ? 0 : clamp((36 - t) / 9) * (.75 + .25 * Math.sin(t * .9)); if (t === 14) me.onSound?.("screech"); if (t === 20) { m.lid = .5; l.lid = .5 } })
  // It opens its jaws as far as they go, and then it bites its own barrel shut, from above and from below at once
  G.seal = 0; G.spin = Math.round(G.spin) % 6; G.grown = {...ALL}; G.lit = 1; for (const [v, n] of [[.8, 2], [1, 7]]) { G.gape = v; yield* waits(n) } G.gape = .4; yield* waits(1); G.gape = 0; me.onSound?.("latch", 1); me.onSound?.("thud", .7); me.onFeel?.("thud"); H.jerk(1.8); knock(-11); splits(me, ...at(TEETH), 12, .8); Object.assign(l, {x: -9, tip: -2, ear: .5}); m.look = -1; m.down = .4; yield* waits(P(9))
  // So his thumb goes up to the hammer: two teeth forward, one back. It's a head he bends there, and it holds against him. Nothing else on the whole gun stirs, and with every tooth something whines between clenched jaws, higher each time
  G.ears = .9; yield* to({thumb: 1}, 4); me.onSound?.("claws", .6); yield* waits(4)
  let was = 0; for (const [goal, n, rest] of [[.4, 4, 4], [.2, 1, 4], [.6, 5, 4], [.4, 1, 5], [1, 14, 0]]) {
    const slips = goal < was, last = goal === 1, from = was; if (slips) { me.onSound?.("splinter", .9); me.onFeel?.("tap"); H.jerk(1.5); knock(-8); splits(me, ...at(HAMMER), 7, .7); l.lid = .5 } else { me.onSound?.(last ? "whine3" : goal > .5 ? "whine2" : "whine"); if (last) { me.onSound?.("seal", .7); l.ear = 1; m.lid = .5; s.chest = 1 } }
    for (let i = 1; i <= n + rest; i++) { const k = Math.min(1, i / n), c = lerp(from, goal, last ? k * k : k), e = clamp((c - .4) / .6, 0, 1); G.cock = c; G.elbow = [lerp(HOLD.grown.elbow[0], SITS.elbow[0], e), lerp(HOLD.grown.elbow[1], SITS.elbow[1], e) + 2 * c]; G.deg = lerp(HOLD.grown.deg - 4 * c, SITS.deg, e); G.aim = lerp(HOLD.grown.aim, SITS.aim, e); if (!slips && i <= n && i % 2) { H.jerk(.3 + .7 * c); knock(i % 4 === 1 ? 2.4 * c : -2.4 * c) } if (last && i % 4 === 2) splits(me, ...at(HAMMER), 3, .8); if (!slips && i === n) { me.onSound?.("click", .5 + .5 * goal); me.onFeel?.("tap"); H.jerk(.9) } gun.put(); yield 1 } was = goal
  }
  // The last tooth holds, and nothing moves any more. It looks at him, and he looks at it
  me.held = true; l.ear = .6; yield* to({...SITS, thumb: 0, pull: 1}, 3); G.ears = null; yield* waits(P(15))
  // He fires it. In front the barrel stays dark: what can't get past the teeth tears it open behind them, and for five pictures in which nothing moves, the fire has the shape of what's locked up in there. It's the last time it opens its wings
  const [x, y] = at(SPLIT), wings = n => { s.shot = [{what: "soul", n, x, y, aim: 90}] }; G.cock = 0; G.grown = {...ALL, plate: .5, fan: 1.1}; me.onSound?.("choke"); me.onFeel?.("pulse"); G.thru = .5; G.seal = 1; gun.put(); yield 1; Object.assign(l, {x: -13, lid: .5}); r.lid = .5; G.thru = 1; G.split = 1; gun.put(); wings(0); me.still = 4; yield 1; wings(1); gun.now({elbow: [48, -45], deg: 63, aim: 88}); yield 1
  // and the kick slams everything shut. The ribs lie over the split like clamps, one of its sockets is dark, and its fangs won't come out of the metal again
  s.shot = null; G.thru = G.seal = 0; G.split = .4; G.blind = true; G.grown = {...ALL}; G.lit = 0; G.dark = 3; s.chest = 1; s.hop = 1; gun.now({elbow: [50, -44], deg: 63, aim: 92}); me.onSound?.("latch", 1); me.onSound?.("thud"); me.onFeel?.("thud"); for (const u of [-40, -8, 20, 44, 70]) splits(me, ...at([u, -2]), 5, .9); fumes(me, gun); yield 1; s.hop = 0; G.dark = 2; yield* waits(2); me.held = false
  yield* to({...HOLD.grown, dark: 1, pull: 0}, 14, ease.both); m.lid = .5; l.lid = r.lid = 0; l.ear = 0; s.chest = 0; dusk(me, .3); yield* to({dark: 0}, 12)
  // For a while it's quite dark. Then what's left in there glows again, low, and it looks where he points
  yield* waits(P(8)); for (const v of [.2, .4]) { G.lit = v; yield* waits(4) } Object.assign(l, {x: -5, lid: .5}); m.lid = .4; yield* waits(P(10)); yield* huffs(me, gun)
}
// It seeps out where it can: between its teeth, and a thread from the split
function fumes(me, {at}) { const L = me.s.armL, q = me.rand; me.run((function* () { for (let i = 0; i < 60 && L.gun; i++) { const k = 1 - i / 60; for (const [p, n, v] of [[[38 + 8 * q(), 9 - 13 * q()], 1, .4], [SPLIT, 3, .5]]) if (i % n === 0) { const [x, y] = at(p); me.puff(x - 1 + 2 * q(), y, {vx: (i < 5 ? 1.8 : .3) * (q() - .5) - .15, vy: -v - .3 * q(), g: -.004, slow: .97, life: 10 + Math.floor(14 * k * q() + 8 * k), fade: .06, m: M.breath, lift: 2 * k + .4, w: k > .5 && i % 2 ? 3 : 2, h: 2}) } yield 1 } })()) }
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
  for (const [e, w, how, roll] of [[[56, -57], [47, -80], .1, 14], [[57, -57], [42, -76], .3, 40]]) { open(e, w, how, roll); yield 1 } for (const [e, w, what, n, o] of [[[57, -56], [38, -72], "swing", 1, {roll: 14}], [[57, -56], [32, -71], "rests", 2, {loose: 4}], [[55, -54], [24, -69], "rests", 1, {loose: 4}], [[55, -54], [20, -67], "rests", 1, {loose: 4}], [[55, -54], [20, -65], "rests", 1, {loose: 2}], [[55, -54], [20, -64], "rests", 1, {loose: 0}]]) { set(L, e, w, what, {roll: 0, how: 0, out: 0, ...o}); yield n } me.onSound?.("claws", .6); for (let i = 0; i < 6; i++) { g.lit = .3 - .05 * i; yield 3 } g.lit = 0; me.run(breaking(me), "cracks")
}
// ---- and there it stands, for minutes. One crack, long nothing, one more; the gaps get shorter. What's in it breathes, and it breathes harder with each. He reads, and only at the third he looks over
const GAPS = [25, 55, 48, 34, 21, 12], PULSE = [[.2, 5], [.4, 4], [.6, 5], [1, 9], [.6, 4], [.4, 5], [.2, 6], [0, 0]]
export function* breaking(me) {
  const g = me.s.stood, at = u => { const a = g.aim * Math.PI / 180; return [g.x - u * Math.cos(a), g.y - u * Math.sin(a)] }, all = () => { delete g.grown; delete g.gape }; if (!g) return; g.cracks = 0
  for (const [i, gap] of GAPS.entries()) {
    for (let t = 24 * gap * (.85 + .3 * me.rand()), n = 0; t > 0; n++) {          // between two of them it glows up out of the cracks and goes down again, slower than a breath. Without a crack there's nothing to see
      if (i) { if (i > 3 && n % 2) me.onSound?.("beat", .16 * (i - 2)); for (const [v, w] of PULSE) { g.lit = v * (.3 + .14 * i); yield w; t -= w } }
      if (i > 2 && n === 1) t -= yield* wrinkles(me, g, all)
      const rest = Math.min(Math.max(1, t), 60 + 50 * me.rand() - 8 * i); yield rest; t -= rest
    }
    const [x, y] = at([4, 10, -34, 26, 40, 60][i]); me.onSound?.("splinter", .4 + .1 * i); if (i > 1) me.onSound?.("click", .5); g.lit = 1; for (const [v, d] of [[.35, 1], [.4, -1], [1, 1]]) { g.cracks = i + v; g.x += d; splits(me, x, y, 2, .8, .5); yield 1; g.x -= d; yield 1 }
    if (i === 2) me.run(over(me), "beside"); for (const v of [.8, .6, .4, .2, 0]) { g.lit = v; yield 3 }
  }
}
// It still doesn't want to. Every bone on it shifts, its jaws work at the barrel, it nearly gets away, and is torn back into its place
function* wrinkles(me, g, all) {
  let n = 0; for (let t = 0; t < 26; t++) { const k = t / 26, w = i => 1 - .8 * k * Math.max(0, Math.sin(t * .8 - i * .9)); g.gape = .45 * k * Math.max(0, Math.sin(t * .62)); g.grown = {knuckles: [0, 1, 2, 3, 4, 5].map(w), skull: 1 - .16 * k * Math.max(0, Math.sin(t * .62)), plate: 1 - .4 * k * Math.max(0, Math.sin(t * .5))}; g.lit = .4 + .6 * k; if (t % 9 === 5) me.onSound?.("splinter", .25 + .3 * k); if (t % 6 === 3) { g.aim += t % 12 === 3 ? 1 : -1; me.onSound?.("tap", .4) } n++; yield 1 }
  all(); g.aim = STOOD.aim; me.onSound?.("latch", .7); me.onFeel?.("tap"); for (const v of [1, .6, .2, 0]) { g.lit = v; n += 2; yield 2 } return n
}
// He looks up from his book and over at it, and reads on. So it's begun
function* over(me) {
  const {mid: m, left: l} = me.s; if (!m.read || m.poked || me.busy.mid || me.busy.leaf || me.asleep) return; const {read, down} = m, side = !me.busy.left && {look: l.look, ear: l.ear}; me.stop("mid"); Object.assign(m, {poked: true, read: 0, down: .5}); if (side) l.ear = .6; yield 3; m.look = -1; m.down = .3; if (side) l.look = -1; yield 40
  m.down = .5; yield 2; Object.assign(m, {look: 0, down, read, poked: false}); if (side) Object.assign(l, side); me.run(me.reading(), "mid")
}
