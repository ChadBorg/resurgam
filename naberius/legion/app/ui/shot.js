// The revolver. He's back from his round, the ring still on his finger, the hands crossed on his book, and one of the flock won't leave him alone.
// Twice he only swats at it. Then he looks at the ring. What's left of the bat grows into the gun, and that's what he stands down beside his chair.
// At every moment there's one thing of the four: staff, creature, ring or gun. Called away in the middle, ends() sees to it that nothing stays behind.
import {P, ease, lerp, clamp} from "./play.js"
import {MAT as M} from "./paint.js"
import {CX, GY, LIE} from "./scene.js"
import {set} from "./room-life.js"
import {KEY, mixed} from "./beast.js"
import {Hand, OX, OY, splits, lit, flap} from "./change.js"
import {CROWN, LEANS, burns, tears, wound} from "./coils.js"
import {Gun, HOLD, AIM, MOUTH, dusk, spot} from "./aims.js"
import {NONE} from "./long.js"
import {grows} from "./knits.js"
import {fights, puts} from "./stands.js"
import * as E from "./errand.js"
const TARGET = [-100, -168], back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2          // back: goes a little too far
const arm = function* (a, list) { for (const [e, w, what, n, o] of list) { set(a, e, w, what, {roll: 0, how: 0, out: 0, ...o}); yield n } }
// ---- who bothers him
const pest = me => { const who = me.flock.filter(b => b.mode === "hang" && b.r.on && !b.aside); return who.sort((a, b) => Math.abs(a.r.x - 20) - Math.abs(b.r.x - 20))[0] || me.flock.find(b => b.mode === "hang") }
// Round his heads, closer each time. It passes behind him once, and it never goes across a face
function* pesters(me, b) {
  me.stop("bat" + b.i); yield* me.stirs(b); yield* me.drop(b); me.onSound?.("wings"); b.wake = 1
  yield* me.fly(b, [[64, -150], [88, -132]], 11); b.under = true; yield* me.fly(b, [[40, -148], [-40, -150], [-80, -136]], 16, {bank: 4}); b.under = false; me.onSound?.("wings", .7); yield* me.fly(b, [[-52, -158], [-6, -154], [10, -150]], 12); hovers(me, b, [8, -150])
}
// In its place in the air, up and down. It screams at him
function* floats(b, [x, y], wide) { b.wide = wide; for (let i = 0; ; i++) { b.phase += Math.PI / 4; b.x = lerp(b.x, x + 3 * Math.sin(i * .21), .3); b.y = lerp(b.y, y - 2 * Math.sin(b.phase), .4); b.tilt = lerp(b.tilt, 0, .3); b.mouth = wide ? .5 : i % 22 < 7 ? 1 : 0; b.look = x < 0 ? 1 : 0; yield 1 } }
const hovers = (me, b, to, wide = false) => { me.stop("hover"); me.run(floats(b, to, wide), "hover") }
const dodges = (me, b, way, n) => { me.stop("hover"); b.mouth = 0; me.run((function* () { yield* me.fly(b, way, n, {how: ease.out, bank: 9}); yield* floats(b, way.at(-1), false) })(), "hover") }
// ---- the whole of it. He sits, the shut book in his lap, the ring on: seated() in about.js leaves him like that
export function* shoots(me) {
  const {s} = me, {left: l, right: r, mid: m, armL: L, armR: R} = s; me.shot = true; me.up = true; s.band.lit = .4; const looks = list => me.run((function* () { for (const [n, f] of list) { f(); yield n } })(), "beside")
  // his hands: the ring's makes room, the free one goes below, and the ring lies on top
  Object.assign(m, {lid: .4, down: .2, look: 0}); yield 10; yield* arm(L, [[[55, -54], [20, -66], "rests", 1, {loose: 3}], [[55, -54], [22, -69], "rests", 2, {loose: 4}]])
  yield* arm(R, [[[60, -55], [54, -48], "lie", 2, {wide: 1}], [[61, -57], [52, -55], "lie", 1, {wide: 1}], [[60, -57], [46, -60], "swing", 2], [[58, -55], [34, -61], "below", 2, {loose: 4}], [[57, -53], [24, -59], "below", 2, {loose: 4}], [[57, -53], [20, -57], "below", 2, {loose: 2}], [[57, -53], [20, -57], "below", 1]]); me.onSound?.("claws", .6)
  yield* arm(L, [[[56, -55], [21, -70], "across", 2, {loose: 4}], [[56, -55], [18, -69], "across", 2, {loose: 3}], [[56, -55], [18, -67], "across", 1, {loose: 2}], [[56, -55], [18, -67], "across", 4]]); me.onSound?.("claws", .5); l.lid = .5; yield P(16)
  // and then it comes
  const b = pest(me); if (!b) return; me.prey = b; const comes = me.run(pesters(me, b), "pest"); looks([[P(16), () => { r.ear = -.6 }], [10, () => { r.look = 2; r.ear = 0; r.tip = 2 }], [12, () => { m.look = .5; m.down = 0; r.look = 0 }], [10, () => { l.lid = 0; l.look = 0; l.ear = -.6 }], [14, () => { l.ear = 0; m.look = -.5; m.lid = .2 }], [1, () => { m.look = 0; m.tip = -2; m.lid = 0 }]]); yield* me.until(comes); yield P(10); l.jaw = r.jaw = 0
  // he swats at it, still half asleep. It isn't there any more
  const up = [[[58, -56], [34, -64], "swing", 2], [[62, -66], [52, -78], "swing", 2, {roll: 20}], [[65, -82], [64, -102], "swing", 2, {roll: 50}]]; yield* arm(R, up); dodges(me, b, [[30, -160], [-14, -162]], 6); m.look = 0; me.onSound?.("cloth")
  yield* arm(R, [[[66, -92], [60, -116], "swing", 1, {roll: 66}], [[66, -95], [48, -124], "swing", 1, {roll: 76}], [[65, -94], [40, -126], "swing", 3, {roll: 92}], [[65, -90], [48, -118], "swing", 2, {roll: 66}], [[64, -80], [58, -98], "swing", 3, {roll: 40}]]); m.look = -.5; yield P(8)
  // once more, and this time he means it
  dodges(me, b, [[-4, -156], [14, -150]], 9); m.look = .5; Object.assign(l, {ear: 1, tip: -4}); Object.assign(r, {ear: 1, tip: 2, lid: .5, jaw: .3}); m.lid = .4; m.tip = -4; yield 5; yield* arm(R, [[[66, -88], [70, -108], "swing", 5, {roll: 44}]]); s.chest = 1; me.onSound?.("wings"); dodges(me, b, [[4, -166], [-50, -160], [TARGET[0] + 4, TARGET[1]]], 15)
  yield* arm(R, [[[67, -98], [60, -122], "swing", 1, {roll: 70}], [[66, -100], [44, -129], "swing", 1, {roll: 96}], [[65, -98], [32, -128], "swing", 1, {roll: 116}], [[65, -97], [28, -124], "swing", 4, {roll: 124}]]); s.chest = 2; r.y = 2; r.lid = 1
  yield 3; s.chest = 0; yield* arm(R, [[[65, -88], [46, -110], "swing", 2, {roll: 70}], [[64, -74], [58, -84], "swing", 2, {roll: 30}], [[61, -60], [54, -58], "swing", 2], [[60, -55], [54, -48], "lie", 1, {wide: 1}], [[...LIE.elbow], [...LIE.wrist], "lie", 1, {wide: 1}]]); me.onSound?.("claws"); Object.assign(r, {lid: 0, jaw: 0, y: -1})
  // enough. Nobody moves. He doesn't look at the bat, he looks at the ring
  R.wide = 0; Object.assign(m, {look: 0, down: 0, tip: 0, lid: .4}); hovers(me, b, TARGET); for (const o of me.flock) if (o.mode === "hang") me.run((function* () { o.wake = 1; yield 14 + Math.round(20 * me.rand()); o.wake = 0 })()); yield P(12); m.look = -.5; m.down = .5; yield 2; m.look = -.5; m.down = 1; s.band.lit = .8; me.onSound?.("split", .5); yield P(8); l.look = -1; l.ear = .5
  yield* changes(me, b)
}
// ---- from the ring to the revolver
function* changes(me, b) {
  const {s} = me, {left: l, right: r, mid: m, armL: L} = s, H = Hand(me), {a} = H; for (const i of [1, 3, 4]) { L.loose = i; yield 1 } yield* arm(L, [[[57, -56], [33, -70], "rests", 1, {loose: 4}], [[59, -57], [42, -71], "swing", 1, {roll: 20}]]); me.onSound?.("cloth")
  for (const [i, [e, w, roll, how]] of [[[59, -56], [46, -75], 60, .9], [[59, -56], [51, -77], 30, .5], [[59, -55], [57, -78], 12, .3], [[58, -53], [65, -76], 0, .1], [[58, -51], [72, -70], 0, -.2], [[57, -49], [77, -61], 0, -.4], [[57, -48], [80, -54], -3, -.2], [[57, -48], [79, -55], 0, 0]].entries()) { if (i === 4) { m.look = -1; m.down = .4 } Object.assign(a, {what: "cramp", how, elbow: e, wrist: w, roll}); H.put(); yield 1 } yield 2
  yield* burns(me, H); yield* tears(me, H); yield* rears(me, H); yield* locks(me, H, Gun(me, H), b)
}
// Its wings beat once and it goes up, and his hand goes with it: his forearm stands now, the elbow stays where it is
function* rears(me, H) {
  const {s} = me, {left: l} = s, W = KEY.winds, N = 9, R = Math.PI / 180, {elbow, deg} = HOLD.raised, e = [...H.a.elbow], w = [...H.a.wrist], d0 = Math.atan2(e[1] - w[1], w[0] - e[0]) / R, l0 = Math.hypot(w[0] - e[0], w[1] - e[1]); me.onSound?.("rips", .8)
  for (let i = 1; i <= N; i++) { const k = i / N, q = ease.both(k), D = lerp(d0, deg, q) * R, l1 = lerp(l0, 36, q); H.a.elbow = mixed(e, elbow, q); H.a.wrist = [H.a.elbow[0] + l1 * Math.cos(D), H.a.elbow[1] - l1 * Math.sin(D)]; H.a.roll = lerp(0, 40, q); H.a.how = .95 - .3 * k; H.put()
    const p = wound(H, 1, {crown: [lerp(CROWN[0], 3, q), lerp(CROWN[1], -38, q)], leans: LEANS}), to = {...p, head: [22, -4], nod: 60, ear: .2, raw: 1, tilt: 0, L: {arm: [[24, 15], [8, 18]], nail: [[60, 4], [40, 3], [20, 2]], skin: [[-20, 26], [-48, 26], [-70, 20]]}, Q: {...W.Q, skin: [[-40, 26], [-62, 28], [-84, 24]]}}, o = flap({...mixed(p, to, q), way: p.way, z: p.z}, .7 * Math.sin(i * 1.1) * (1 - k) - 1.3 * q * k, .7 * Math.sin(i * 1.1 - 1) * (1 - k) - 1.1 * q * k); o.jaw = 1; l.x = Math.round(-9 * q); if (i === 4) { H.jerk(1.4); splits(me, ...H.wrist, 6, .8); l.tip = 10 } s.beast = {pose: o, x: OX, y: OY, under: false, t: i, id: "rear" + i}; if (i < N) yield 1 }
  // and now his fist closes round it. It's crushed, and what is crushed goes black as a cinder; only what burns in it is still seen
  const last = s.beast.pose; me.onSound?.("splinter"); for (let i = 1; i <= 5; i++) { const k = i / 5; H.a.how = lerp(.65, 1.2, k); H.a.out = 1; if (i % 2) { H.jerk(1 + .3 * i); splits(me, ...H.wrist, 4 + i, .8) } H.put(); s.beast = {pose: {...flap(last, -.5 * k + .3 * Math.sin(i * 2.1), -.6 * k), size: last.size * (1 - .16 * k), iron: k, nod: last.nod + 12 * Math.sin(i * 1.9), jaw: 1}, x: OX, y: OY, under: false, t: i, id: "crush" + i, dark: -.9 * i}; yield 1 }
}
function* locks(me, H, gun, b) {
  const {s} = me, {left: l, right: r, mid: m, armL: L} = s, {G, to, waits, at} = gun, click = (much, p) => { me.onSound?.("click", .5 + .3 * much); me.onFeel?.("tap"); H.jerk(much); splits(me, ...at(p), 5, .5) }, part = function* (n, a, b, how = ease.in) { for (let i = 1; i <= n; i++) { const k = how(i / n), o = {}; for (const v in b) o[v] = lerp(a[v], b[v], k); G.grown = {...G.grown, ...o}; gun.put(); yield 1 } }
  // his claws are round its body: that's the cylinder now, and what stands out of his fist finds its place, one after the other. First the spine shoots out, and it's a barrel
  s.beast = null; L.tail = 0; Object.assign(H.a, {how: 0, out: 0, roll: 0}); dusk(me, .3); G.lit = 1; G.cock = 1; G.tail = 3; G.dark = 4; me.run((function* () { for (const v of [4, 3, 3, 2, 1, 0]) { G.dark = v; yield 1 } })(), "beside"); G.grown = {...NONE, open: 1, head: 0, reach: -1.3}; gun.now({}); H.jerk(1.6); me.onSound?.("rips"); me.onFeel?.("thud"); splits(me, ...H.wrist, 12, .8); yield* waits(2)
  me.onSound?.("splinter"); yield* part(3, {reach: -1.3}, {reach: .06}); click(1.5, MOUTH); G.grown.reach = 0; Object.assign(l, {jaw: .7, tip: 8}); me.onSound?.("coils"); yield* waits(4, i => { G.tail = 3 - .4 * (i + 1) })
  // its head is torn down behind the cylinder and bites into it
  yield* part(4, {head: 0, }, {head: 1}); G.tail = .9; click(1.3, [-6, -4]); Object.assign(l, {jaw: .3, tip: 0, lid: .5}); Object.assign(r, {jaw: 0, lid: .5}); yield* waits(5, i => { G.tail = Math.max(0, .9 - .3 * i) })
  // its wing beats once more and is laid under the barrel
  yield* part(2, {open: 1}, {open: 1.2}, ease.out); yield* part(4, {open: 1.2}, {open: 0}); click(1.3, [28, 8]); yield* waits(4); G.grown = null; G.spin = -2; me.onSound?.("whirl", .6); yield* to({cock: 0, spin: 0}, 7, ease.out); G.spin = 0; click(.8, [6, 0]); Object.assign(l, {jaw: 0, lid: 0, ear: 0, tip: 0}); Object.assign(r, {ear: 0, lid: 0, jaw: 0}); m.lid = .2; yield* waits(3)
  yield* weighs(me, gun); yield* fires(me, H, gun, b)
}
// Now it weighs what it weighs: it tips over in his wrist, the barrel hangs down, and his heads look after it. Then he has it, and holds it up
function* weighs(me, {G, to, waits, at}) {
  const {s} = me, {left: l, right: r, mid: m} = s; m.look = -1; yield* to({...HOLD.sinks, lit: .3}, 6, ease.in, k => { m.down = .7 * k; m.tip = Math.round(-4 * k); l.tip = Math.round(-14 * k); l.x = -5; s.lowL = 2 * k }); s.hop = 1; me.onSound?.("thud", .6); me.onFeel?.("tap"); s.chest = -1; yield 1; s.hop = 0; yield* waits(P(16), i => { if (i === 5) s.chest = 0 })
  yield* to({...HOLD.raised, lit: .5}, 11, k => (k < 1 ? back(k) : 1), k => { m.down = .7 - .7 * k; m.tip = Math.round(-4 + 4 * k); l.tip = Math.round(-14 + 10 * k); s.lowL = 2 - 2 * k }); dusk(me, .5); m.lid = .4; yield* waits(P(12))
}
// ---- one shot
function* fires(me, H, gun, b) {
  const {s} = me, {left: l, right: r, mid: m} = s, {G, now, to, waits, at, knock} = gun; hovers(me, b, TARGET, true); for (const o of me.flock) if (o.mode === "hang") me.run((function* () { yield me.between(0, 5); o.wake = 1 })())
  // his thumb goes up to the ears of the hammer and pulls it back, and the cylinder goes on by one: two clicks, and it's awake
  yield* to({thumb: 1}, 4); yield* waits(2); G.ears = .6; yield* to({cock: .4, spin: .4}, 3, ease.in); me.onSound?.("click", .6); me.onFeel?.("tap"); H.jerk(.3); yield* waits(2); yield* to({cock: 1, spin: 1}, 3, ease.in); me.onSound?.("click", 1); me.onFeel?.("tap"); H.jerk(.6); G.lit = .9; l.ear = .4; yield* waits(3); G.ears = null; yield* to({thumb: 0}, 4)
  // it comes at him once more, close to us and screaming, and this time the barrel is there first
  yield* to({pull: .5}, 3); me.stop("hover"); b.wide = true; b.mouth = 1; me.onSound?.("wings"); me.run((function* () { const big = b.big; me.run((function* () { for (let i = 1; i <= 13; i++) { b.big = lerp(big, 1.36, ease.in(i / 13)); yield 1 } })(), "beside"); yield* me.fly(b, [[-66, -178], [-34, -160], [-60, -144]], 13, {how: ease.in, bank: 3}) })(), "hover")
  yield* to({...HOLD.aim}, 9, ease.both, k => { l.x = Math.round(-5 - 8 * k); l.tip = Math.round(-4 - 2 * k) }); l.ear = 0; m.lid = .4; yield* waits(4)
  // it's caught. It strains against it, the wing it has free tears at nothing, and all that moves of him is the barrel
  me.stop("hover"); b.mode = "given"; const p = s.prey = {n: 0, pull: 1, jaw: 1, eye: 1}, lies = () => { [p.x, p.y] = at(MOUTH) }; lies(); dusk(me, .8); me.onSound?.("thud", .7); me.onFeel?.("thud"); H.jerk(.8); knock(9); for (const [v, n, w] of [[1, 2, 5], [-1, 2, -4], [.5, 1, 0], [-1, 3, -5], [1, 2, 4], [0, 2, 0], [-1, 2, -3], [1, 3, 3], [.5, 2, 0], [-.5, 3, 0]]) { p.pull = v; p.jaw = v > 0 ? 1 : .67; if (w) { knock(w); me.onSound?.("cloth", .5) } yield* waits(n, lies) }
  // and now nothing moves any more. No flame, no breath, and it has understood
  me.held = true; me.calms = true; s.breath = l.br = m.br = r.br = 0; p.pull = 0; p.jaw = 1; yield* to({pull: 1}, 4, ease.both, lies); yield* waits(11, lies)
  // picture by picture: fire at the mouth and in the gap, and nothing has moved yet. It's a shape before the fire, then the light goes through its skin and its bones stay black. The gun is up, and there the world stops: five pictures long nothing moves, not a flame, not a drop. Then everything at once. He doesn't stir
  const [x, y] = at(MOUTH), light = n => ({what: "flash", x: x - 5, y: y - 9, n, aim: AIM}), kicks = (elbow, deg, aim) => now({elbow, deg, aim}); Object.assign(p, {x, y, n: 1}); me.calms = false; dusk(me, 1); me.onSound?.("boom"); me.onFeel?.("pulse"); s.blow = [x, y]; s.wind = 0; me.stop("pest")
  me.dead = b.slain = true; me.onShot?.(b); G.cock = 0; G.fire = true; l.lid = .5; s.shot = [light(0)]; blinds(me, x, y); G.black = true; kicks([38, -43], 44, 74); yield 1; kicks([40, -36.4], 44, 74); yield 1
  s.shot = [light(2)]; p.n = 2; me.still = 1; yield 1; kicks([40, -46], 55, 89); me.still = 2; yield 1; G.black = false; smokes(me, at); sprays(me, x, y); flees(me); s.shot = s.flash = null; G.fire = false; p.n = 3; s.chest = 1; kicks([41, -46], 57, 90); yield 1; p.n = 4; l.lid = 0; kicks([41, -46], 57, 87); yield 1
  // that's what's left of it. It hangs in the air as long as the gun is gone, falls on the barrel as it comes back, and one thing in it hasn't understood yet
  Object.assign(p, {n: 5, eye: 0, sag: 0, beat: 1, sway: -1}); me.onSound?.("wet"); kicks([41, -46], 55, 83); yield 1; kicks([41, -46], 52, 80); yield 1; p.sag = .25; p.beat = 0; kicks([40, -45], 49, 77); yield 1; for (const [v, w] of [[.6, -1], [1, 1], [.88, .5], [1, 0]]) { p.sag = v; p.gap = 1; p.sway = w; if (v === 1) { knock(w ? -9 : -3); me.onSound?.(w ? "thud" : "wet", .6); if (w) me.onFeel?.("tap") } G.elbow = [38, -43]; G.deg = 44; G.aim = 75; yield* waits(2, lies) }
  s.chest = 0; me.held = false; let drip = 0; for (const [n, on] of [[9, 0], [3, 1], [2, .5], [12, 0], [3, 1], [2, .5], [17, 0], [3, 1], [3, .5], [14, 0]]) { p.beat = on; if (on === 1) { me.onSound?.("beat"); me.onFeel?.("tap", .5) } yield* waits(n, () => { lies(); p.sway = [0, .5, 0, -.5][(drip >> 3) % 4]; if (++drip % 9 === 4) me.puff(p.x - 12 + 5 * (drip % 3), p.y + 48, {vx: 0, vy: .6, g: .24, slow: 1, floor: GY + 6 + drip % 7, life: 200, fade: .01, m: M.eye, lift: -.8, w: 1, h: 3}) }) }
  // he takes the gun away. It won't let go of him: the last tendon gets longer and longer
  p.gap = 0; const cord = {what: "tendon", thick: 3, slack: 2, from: [0, 0], to: [0, 0]}, from = [p.x, p.y]; s.shot = [cord]; me.onSound?.("coils", .7); const ties = () => { cord.from = at([45, 1]); cord.to = [p.x - 8, p.y + 10] }
  yield* to({...HOLD.raised, lit: .3, pull: .4}, 16, ease.both, k => { p.y = from[1] + 9 * k * k; p.x = from[0] - 2 * k; p.sway = k < .9 ? -.5 : .5; cord.slack = 2 * (1 - k); cord.shakes = k; ties(); l.tip = Math.round(-6 + 2 * k) }); yield* waits(9, i => { p.y += .5; cord.shakes = 1 + (i > 5); cord.thick = i > 5 ? 1.6 : 2.4; ties() })
  const bits = bursts(me, p); s.prey = null; s.shot = bits; knock(8); H.jerk(.7); me.onSound?.("split", .8); me.onFeel?.("tap"); me.run(falls(me, bits), "gore"); yield* waits(P(30)); yield* grows(me, gun, bits); yield* fights(me, gun); yield* puts(me, gun)
}
// As long as the shot stands only it gives light: the room is black and red, and every flame lies flat away from it. Then there's a spark on each wick, and one candle after the other finds back, those furthest away first. Each goes down once and comes up once
const blinds = (me, x, y) => { me.s.flash = [CX + x, GY + y, 1, 95]; me.air.bursts(CX + x, GY + y); me.run(relights(me, CX + x, GY + y), "relights") }
function* relights(me, x, y) {
  const {s} = me, all = me.air.flames.flatMap((g, i) => g.map((f, k) => [i + "," + k, Math.hypot(f.x - x, f.y - y)])).sort((a, b) => b[1] - a[1]).map(([n], i) => [n, 14 + Math.round(3.4 * i)]); s.wicks = Object.fromEntries(all.map(([n]) => [n, "spark"]))
  try { while (s.flash) yield 1; for (let t = 0; t <= all.at(-1)[1] + 12; t++) { for (const [n, on] of all) if (t === on) s.wicks[n] = "low"; else if (t === on + 12) delete s.wicks[n]; yield 1 } } finally { s.wicks = null }
}
// The blood goes where the shot went: up and away from him, in a few long drops
const sprays = (me, x, y) => { const q = me.rand; for (let i = 0; i < 22; i++) { const v = 2 + 5 * q(), a = (118 + 50 * (q() - .5)) * Math.PI / 180, big = i % 4 === 0; me.puff(x + 4 * (q() - .5), y - 6 + 4 * (q() - .5), {vx: v * Math.cos(a), vy: -v * Math.sin(a), g: .3, slow: .95, floor: GY + 2 + 20 * q(), life: 90 + Math.floor(60 * q()), fade: .015, m: i % 5 ? M.eye : M.tongue, lift: i % 5 ? -1.4 : 1, w: big ? 2 : 1, h: big ? 4 : 2}) } }
// A cloud comes out behind the fire, larger than the fire was, and drifts off; then a thread of it rises from the mouth of the barrel until the barrel is cold
const smokes = (me, at) => {
  const L = me.s.armL, q = me.rand, one = (x, y, o) => me.puff(x, y, {g: -.008, slow: .9, m: M.breath, fade: .07, ...o}), mouth = () => at(MOUTH)
  const [x, y] = mouth(); for (let i = 0; i < 20; i++) { const a = q() * 6.28, v = q(); one(x + 5 * v * Math.cos(a), y - 3 + 5 * v * Math.sin(a), {vx: .3 + 1.7 * v * Math.cos(a), vy: -.7 + 1.1 * v * Math.sin(a), life: 5 + Math.floor(8 * q()), lift: 2.2 - 1.6 * v, w: 2 + Math.floor(4 * (1 - v)), h: 2 + Math.floor(2 * q())}) }
  me.run((function* () { yield 8; for (let i = 0; i < 26 && L.gun; i++) { const [u, v] = mouth(); one(u - 1 + 2 * q(), v - 1, {vx: .16 * Math.sin(i * .6), vy: -.75 - .3 * q(), g: 0, slow: 1, life: 14 + Math.floor(14 * q()), lift: 2.8 - .06 * i, w: 2, h: 2}); yield 2 } })())
}
// Whoever hangs near it is gone, all of them at once: they let go, fall a little, and are out of the picture in half a second. Those far over on the other side only stare
const flees = me => {
  for (const o of me.flock) if (o.mode === "hang") { const d = o.r.x < 0 ? -1 : 1, far = Math.abs(o.r.x + 98), late = 1 + Math.round(far / 60); if (o.r.x > 90) { me.run((function* () { yield late; o.wake = 1; for (const [v, n] of [[3, 2], [5, 3], [2, 2], [-3, 3], [-1, 3], [0, 40]]) { o.push = v; yield n } o.wake = .5; yield 60; o.wake = 0 })()); continue }
    me.run((function* () { yield late; o.wake = 1; o.push = 2 * d; yield 1; if (o.r.on) me.run(me.springs(o.r.on)); let x = o.r.x, y = o.r.y + 16 - GY, vx = 0, vy = 1.6; Object.assign(o, {mode: "fly", x, y, phase: 0, fold: .6, big: o.r.kind === "tiny" ? .4 : .68, tilt: 0, mouth: 1, near: 0, look: 0, back: true, under: false, wide: false, grip: false, down: false}); while (Math.abs(x) < 150 && y > -232) { yield 1; vx += 1.1 * d; vy -= .95; x += vx; y += vy; o.x = x; o.y = y; o.phase += 1.7; o.fold = Math.max(0, o.fold - .3); o.tilt = d * Math.min(14, Math.abs(o.tilt) + 3) } o.back = false; o.mode = "given"; if (!me.shot) hatches(me) })(), "bat" + o.i) }
}
// ---- what's left of it: its skull, its spine in six pieces, its ribs round the heart, a thigh, a wing and the blade of a shoulder, and dark drops. Each has its place on the floor before the chair, and none lies in a candle
const FALLS = [["knuckle", 0, -31, 9, -24, -6, -4, -.4, 6], ["knuckle", 1, 0, 10, -16, -5, 1, .2, 3], ["knuckle", 2, 6, 12, -8, -4, 6, .5, -4], ["knuckle", 3, 12, 10, 0, -2, 11, .8, -6], ["knuckle", 4, 18, 13, 8, 0, 16, 1, 5], ["knuckle", 5, 25, 11, 18, 2, 21, 1.2, 7], ["skull", 0, -60, 15, 14, -14, -8, -.3, 9], ["chest", 0, -15, 17, -14, -6, 6, .2, 5], ["dock", 0, -98, 20, 172, 34, 6, .5, -11], ["plate", 0, -74, 21, 84, 18, 14, .4, -16], ["thigh", 0, -42, 23, 5, 4, 26, .1, 14]], FAR = -38          // FAR: further to the right nothing comes down, there he sits. What lies there has rolled
function bursts(me, p) {
  const x = Math.round(p.x), y = Math.round(p.y), q = (i, k) => Math.sin(i * 12.9 + k * 78.2); me.gore = []
  for (let i = 0; i < 20; i++) { const a = i * 2.4, v = .5 + 1.1 * Math.abs(q(i, 1)); me.puff(x - 6 + 12 * Math.cos(a), y + 8 + 12 * Math.sin(a), {vx: v * Math.cos(a), vy: v * Math.sin(a) - .3, g: .26, slow: .97, floor: GY + 2 + 20 * Math.abs(q(i, 2)), life: 4000, m: i % 3 ? M.eye : M.tongue, lift: i % 3 ? -2 : 1, w: i % 4 ? 1 : 2, h: i % 2 ? 2 : 4}); me.gore.push(me.bits.at(-1)) }
  return FALLS.map(([kind, i, X, Y, rest, dx, dy, vx, turn]) => ({what: "loose", kind, i, x: x + dx, y: y + dy, deg: rest + 90, vx, vy: .5, turn, X, Y, rest, wet: .6, gape: kind === "skull" ? 1 : 0}))
}
// It comes apart at its joints and falls: bones clatter and jump once more, what's soft just stays where it hits
function* falls(me, bits) {
  let left = bits.length, t = 0; for (const p of bits) p.T = 21 + (p.kind === "knuckle" ? 5 + 2 * p.i : {skull: 1, chest: 5, dock: 20, plate: 4, thigh: 10}[p.kind])
  while (left) { t++; for (const p of bits) { if (p.down) continue; p.wet = t < 9 ? .6 : t < 15 ? .4 : .24; const soft = p.kind === "chest" || p.kind === "dock"; if (t <= 3) { p.x += p.vx * 2; p.y += p.vy * t; p.deg += p.turn * .8; if (t === 3) Object.assign(p, {sx: p.x, sy: p.y, sd: p.deg}); continue }
      const n = p.T - 5, u = Math.min(1, (t - 3) / n), hop = p.hop ?? 0, X = Math.min(p.X, FAR + p.i), far = p.X - X; if (!p.hop) { p.x = lerp(p.sx, X, u) + (p.kind === "dock" ? 9 * Math.sin(u * 9) * (1 - u) : 0); p.y = lerp(p.sy, p.Y, u * u); p.deg = lerp(p.sd, p.rest + (p.turn > 0 ? 360 : -360) * (Math.abs(p.turn) > 8 ? 1 : 0), u); if (u < 1) continue; p.x = X; p.deg = p.rest; const hard = p.kind === "skull" ? 1 : soft ? .8 : .5; me.onSound?.(soft ? "wet" : "tap", hard); if (p.kind === "skull" || p.kind === "chest") me.onFeel?.("tap"); for (let i = 0; i < (soft ? 6 : 2); i++) me.puff(X + 3 * (i - 2), p.Y + 2, {vx: .5 * (i - 2), vy: -.7 - .3 * (i % 3), g: .16, slow: .96, floor: GY + p.Y + 3 + i % 3, life: 14 + i, m: M.eye, lift: -2}); if (p.kind === "skull") p.gape = .4; if (soft && !far) { p.down = true; left--; continue } p.hop = 1; continue }
      // it still has its swing: it rolls on over the boards and slows down, and what's wet slides
      if (far) { const N = soft ? 9 : 8 + Math.round(far / 6), k = Math.min(1, hop / N), v = 1 - (1 - k) ** 2; p.x = X + far * v; p.y = p.Y - (soft ? 0 : 3 * Math.abs(Math.sin(k * 7)) * (1 - k)); p.deg = p.rest - (soft ? 0 : 360 * Math.round(far / 26) * (1 - v)) + (soft ? 8 * (1 - k) : 0); if (!soft && hop % 4 === 3) me.onSound?.("tap", .3 * (1 - k)); if (hop >= N) { p.down = true; left-- } p.hop++; continue }
      const J = p.kind === "skull" ? [5, 7, 7, 5] : [3, 4, 3]; p.y = p.Y - (J[hop - 1] ?? 0); p.x = p.X + (p.turn > 0 ? 1 : -1) * Math.min(hop, J.length) * .7; p.deg = p.rest + (p.turn > 0 ? 9 : -9) * hop; if (hop > J.length) { p.down = true; left--; me.onSound?.("tap", .3) } p.hop++ } yield 1 }
}
// ---- the flock has one less, until another one comes in from above and takes the empty place
// and those who only fled come home one after the other
function hatches(me, late = 24 * 9) { me.flock.filter(o => o.mode === "given" && !o.due && o !== me.prey).forEach((b, i) => { b.due = true; me.run((function* () { yield b.slain ? late : 20 + 26 * i; Object.assign(b, {due: false, slain: false, mode: "fly", x: clamp(b.r.x * 1.4, -100, 100), y: -GY - 24, fold: 1, near: 0, big: .92, phase: 1.6, down: true, tilt: 0, look: 0, sway: 0, push: 0, nod: 0, aside: 0, climb: 0, drop: 0, wake: 1, under: false, wide: false, mouth: 0, blink: 0}); for (const d of [13, 15]) { b.y += d; yield 1 } b.down = false; b.fold = .4; b.tilt = b.x > 0 ? 40 : -40; yield 1; b.fold = 0; b.phase = 1.2; yield* E.returns(me, b) })(), "bat" + b.i) }) }
// ---- he's called away, or something else wants him. Before the shot nothing has happened: the ring is his staff again (snaps() in change.js), and the bat flies home. From the shot on the bat is dead and what it becomes is his, whatever stops the scene: everything that's left of it shoots to his hand and closes round it, within a second and before our eyes.
// Gives false if there was nothing to end, "back" if nothing has happened, "his" if it's his now
export function ends(me) {
  if (!me.shot) return false; const {s} = me, L = s.armL, b = me.prey, dead = !!me.dead; for (const n of ["pest", "hover", "gore", "jerk", "beside", "cracks", "relights"]) me.stop(n); s.flash = null
  Object.assign(me, {still: 0, held: false, calms: false, shot: false, prey: null, dead: false, dusk: 0}); Object.assign(s, {hop: 0, chest: 0, sag: 0, lowL: 0, draught: s.draught || {}}); for (const h of [s.left, s.mid, s.right]) Object.assign(h, {x: 0, y: 0, tip: 0, ear: 0, jaw: 0, look: 0, lid: 0, down: 0})
  for (const p of me.gore || []) if (me.bits.includes(p)) Object.assign(p, {life: Math.min(p.life, 18), fade: .08}); me.gore = null
  if (dead) { L.tail = 0; gives(me) } else {
    s.shot = null; if (s.prey) { s.prey = null; Object.assign(b, {mode: "fly", x: -72, y: -146, big: .92}) }
    if (L.what === "gun") { const H = Hand(me); Object.assign(H.a, {what: "cramp", how: .9, elbow: [...L.elbow], wrist: [...L.wrist]}); H.put(); s.beast = {pose: flap(wound(H), .3), x: OX, y: OY, under: false, t: 0, id: null}; lit(me, 1, 1, 1, .6, .6); splits(me, ...H.wrist, 8, .8) } L.gun = null; L.tail = 0
    if (b?.mode === "fly") { b.under = b.wide = false; b.mouth = 0; me.run(E.returns(me, b), "bat" + b.i) }
  }
  hatches(me); return dead ? "his" : "back"
}
// What's left of it, wherever it is: in the air, on the floor, in his hand as a gun or beside him. It breaks into its bones, and they go to his hand on the shortest way, which is round the arm of his chair and not through it
function gives(me) {
  const {s} = me, L = s.armL, q = me.rand, bits = (s.shot || []).filter(p => p.what === "loose"), bones = ["thigh", "knuckle", "plate", "skull", "knuckle", "dock"], add = (x, y, i) => bits.push({what: "loose", kind: bones[i % 6], i: i % 6 === 4 ? 3 : i === 3 ? 1 : 0, x, y, deg: 60 * i, turn: i % 2 ? 9 : -9, wet: .4, gape: 1})
  if (s.prey) { const p = s.prey; s.prey = null; bits.push(...bursts(me, p)); me.gore = null }
  if (L.gun) { for (let i = 0; i < 6; i++) { const [x, y] = spot(L, [-30 + 18 * i, 6 - 1.6 * i]); splits(me, x, y, 4, .5); if (L.gun.grown) add(x, y, i) } L.gun = null; L.what = "cramp"; L.how = .4 }
  if (s.stood) { const g = s.stood, c = Math.cos(g.aim * Math.PI / 180), n = Math.sin(g.aim * Math.PI / 180); s.stood = null; for (let i = 0; i < 6; i++) { const u = -50 + 22 * i, x = g.x - u * c, y = g.y - u * n; splits(me, x, y, 4, .5); add(x, y, i) } }
  s.shot = bits; me.onSound?.("splinter"); me.onSound?.("coils", .7); me.onFeel?.("tap"); const from = bits.map(p => [p.x, p.y])
  me.run((function* () { const N = 13; for (let t = 1; t <= N; t++) { const x = -L.wrist[0], y = L.wrist[1]; bits.forEach((p, i) => { const k = ease.in(clamp((t - i % 4) / (N - 3), 0, 1)), [a, b] = from[i]; p.x = lerp(a, x, k) - 22 * Math.sin(Math.PI * k) * (b > -50 ? 1 : .3); p.y = lerp(b, y, k); p.deg += (p.turn || 6) * 1.6 }); s.shot = bits.filter((p, i) => t < N - 3 + i % 4); if (t > N - 4) { splits(me, x, y, 4, .7); if (t % 2) me.onSound?.("click", .8) } yield 1 } s.shot = null; me.onSound?.("locks"); me.onFeel?.("thud"); me.worn?.() })(), "gives")
}
// His arms, from wherever they are, onto the book and onto the chair, before he sits there as he always does
export function* calms(me) {
  const {armL: L, armR: R} = me.s, l = {elbow: [...L.elbow], wrist: [...L.wrist]}, r = {elbow: [...R.elbow], wrist: [...R.wrist]}, on = R.what !== "lie"; for (let i = 1; i <= 5; i++) { const k = ease.both(i / 5), far = l.wrist[0] > 40; set(L, mixed(l.elbow, [55, -54], k), mixed(l.wrist, [20, i < 5 ? -68 : -64], k), far && i < 3 ? "swing" : "rests", {loose: i < 5 ? 4 : 0, roll: 0, how: 0, out: 0}); if (on) set(R, mixed(r.elbow, LIE.elbow, k), mixed(r.wrist, LIE.wrist, k), i < 4 ? "swing" : "lie", {wide: 1, roll: 0}); yield 1 } R.wide = 0
}
