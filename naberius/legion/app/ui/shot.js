// The revolver. He's back from his round, the ring still on his finger, the hands crossed on his book, and one of the flock won't leave him alone.
// Twice he only swats at it. Then he looks at the ring. What's left of the bat becomes the next six bullets, and the smoke is blown away as if nothing had been.
// At every moment there's one thing of the four: staff, creature, ring or gun. Called away in the middle, ends() sees to it that nothing stays behind.
import {P, ease, lerp, clamp} from "./play.js"
import {MAT as M} from "./paint.js"
import {CX, GY, LIE} from "./scene.js"
import {set} from "./room-life.js"
import {KEY, mixed} from "./beast.js"
import {Hand, OX, OY, splits, lit, flap} from "./change.js"
import {CROWN, LEANS, burns, tears, tightens, wound} from "./coils.js"
import {fist, turned, MOUTH, DISC, AIM} from "./gun.js"
import * as E from "./errand.js"
const TARGET = [-98, -149], CRACK = [-85, 3], RING = [-92, -103, 21, 7], back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2          // CRACK: where the staff stands, and now it's empty. RING: where the bullets circle, a flat ring above the open cylinder, seen as one sees a plate from the side: its middle, how wide, how high. back: goes a little too far
// How he holds it: arm, and where it points
const HOLD = {
  born: {elbow: [58, -49], wrist: [78, -57], aim: AIM}, low: {elbow: [64, -66], wrist: [55, -60], aim: -27}, half: {elbow: [64, -56], wrist: [66, -61], aim: 14}, aim: {elbow: [64, -47], wrist: [73, -66], aim: AIM},
  kick: {elbow: [75, -57], wrist: [71, -78], aim: 92}, load: {elbow: [62, -46], wrist: [73, -54], aim: 84}, breath: {elbow: [64, -46], wrist: [76, -50], aim: 94}}
// The gun in his hand. G: how it stands (gun.js), H: his hand (change.js). A jerk runs through both
const Gun = (me, H) => {
  const {s} = me, L = s.armL, G = {aim: AIM, neck: .8, bent: .1, skin: 1, ribs: 1, wings: 1, jaw: 1, tail: 3, hurt: 1, lit: .5, cock: 0, spin: 0, blow: 0, stir: 0, open: 0, load: 0}, {a} = H; let t = 0
  const put = () => { a.what = "gun"; H.put(); L.gun = {...G, aim: G.aim === AIM && !H.j.w ? AIM : Math.round(G.aim + 3 * H.j.w), bent: Math.round(G.bent * 10) / 10}; t++; if (G.wings < .05) G.stir = t >> 2 & 3 }
  const to = function* (goal, n, how = ease.both, each) { const from = {elbow: [...a.elbow], wrist: [...a.wrist]}, was = {...G}; for (let i = 1; i <= n; i++) { const k = how(i / n); for (const v of ["elbow", "wrist"]) if (goal[v]) a[v] = mixed(from[v], goal[v], k); for (const v in goal) if (v in G) G[v] = lerp(was[v], goal[v], k); each?.(i / n, i); put(); yield 1 } }
  const waits = function* (n, each) { for (let i = 0; i < n; i++) { each?.(i); put(); yield 1 } }
  // Where a point of the gun is in the room
  const at = p => { const [x, y] = fist(L.wrist, L.gun.aim), [u, v] = turned(p, L.gun.aim); return [-(x + u), y + v] }
  return {G, put, to, waits, at}
}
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
  const {s} = me, {left: l, right: r, mid: m, armL: L} = s, H = Hand(me), {a} = H; for (const i of [1, 3, 4]) { L.loose = i; yield 1 } yield* arm(L, [[[57, -56], [33, -70], "rests", 1, {loose: 4}], [[59, -57], [46, -67], "swing", 2]]); me.onSound?.("cloth")
  Object.assign(a, {what: "cramp", how: -.4, elbow: [59, -53], wrist: [62, -62], roll: -10}); H.put(); yield 1; m.look = -1; m.down = .4; Object.assign(a, {elbow: [58, -50], wrist: [72, -58], roll: -4}); H.put(); yield 1; Object.assign(a, {elbow: [57, -48], wrist: [79, -55], roll: 0, how: 0}); H.put(); yield 3
  yield* burns(me, H); yield* tears(me, H); yield* rears(me, H); yield* locks(me, H, Gun(me, H), b)
}
// Its wings fall in, its body rears up over his fist, and the head swings from the side up into the line where the barrel will be, and screams. Only then it's the other picture, and it's the same animal
function* rears(me, H) {
  const {s} = me, {left: l} = s, W = KEY.winds, N = 6; me.onSound?.("rips", .8); for (let i = 1; i <= N; i++) { const k = i / N, q = ease.both(k), p = wound(H, 1, {crown: [0, lerp(CROWN[1], -23, q)], leans: LEANS}), to = {...p, head: [3, -20], nod: 126, ear: .2, raw: 1, L: {...W.L, skin: [[-40, 26], [-62, 28], [-84, 24]]}, Q: {...W.Q, skin: [[-40, 26], [-62, 28], [-84, 24]]}}
    const o = flap({...mixed(p, to, q), way: p.way, z: p.z}, .25 * Math.sin(i * 1.7) * (1 - k) - 1.3 * q * k, .3 * Math.sin(i * 1.7 - 1) * (1 - k) - 1.1 * q * k); o.jaw = 1; if (i === 3) { H.jerk(1.4); splits(me, ...H.wrist, 6, .8); l.tip = 10 } H.a.how = .95 - .3 * k; H.put(); s.beast = {pose: o, x: OX, y: OY, under: false, t: i, id: "rear" + i}; yield 1 }
}
function* locks(me, H, gun, b) {
  const {s} = me, {left: l, right: r, mid: m, armL: L} = s, {G, to, waits, at} = gun, click = (much, f) => { me.onSound?.("click"); me.onFeel?.("tap"); H.jerk(much); splits(me, ...at(f), 5, .5) }
  // its body is what he holds now. Bone after bone finds its place, and he feels each of them
  s.beast = null; L.tail = 0; Object.assign(H.a, {how: 0, out: 0}); G.neck = .5; H.jerk(1.6); splits(me, ...H.wrist, 12, .8); me.onSound?.("rips"); yield* waits(4, i => { G.bent = [.1, .7, -.4, .8][i] })
  me.onSound?.("splinter"); yield* to({...HOLD.born, neck: 1.1, bent: -.4, skin: .45}, 4, ease.in); click(1.5, MOUTH); Object.assign(G, {neck: 1, bent: .3}); yield* waits(5, i => { G.bent = [.3, -.2, .1, 0, 0][i] })          // the spine shoots out
  Object.assign(l, {jaw: .7, tip: 8}); yield* to({ribs: 0, skin: 0}, 3, ease.in); click(1.2, [7, -10]); yield* waits(5); Object.assign(r, {jaw: 0, lid: .5})          // the ribs close
  yield* to({wings: 0}, 5, ease.in); G.hurt = 0; click(1.6, [-4, 4]); Object.assign(l, {jaw: .3, tip: 0, lid: .5}); yield* waits(5)          // the wings are grip and hammer, and his claws close round them
  yield* to({jaw: 0}, 2); click(1, MOUTH); G.lit = 1; Object.assign(l, {jaw: 0, lid: 0, ear: 0}); r.ear = 0; r.lid = 0; m.lid = .2; yield* waits(2)
  // now it weighs what it weighs
  yield* weighs(me, gun); yield* fires(me, H, gun, b)
}
function* weighs(me, {G, to, waits, at}) {
  const {s} = me, {left: l, right: r, mid: m} = s, sinks = v => { s.lowL = v; s.chest = -Math.round(v / 2) }; m.look = -1
  // it takes his hand down with it, onto the arm of the chair. The wood gives, and dust comes off it
  yield* to(HOLD.low, 4, ease.in, k => { sinks(4 * k); l.tip = Math.round(lerp(0, -14, k)); l.y = Math.round(lerp(-4, 1, k)); m.down = .4 + .5 * k; m.y = Math.round(2 * k); G.lit = 1 - .7 * k; G.blow = k }); me.onSound?.("thud"); me.onFeel?.("thud"); s.sag = 2; s.hop = 1; const q = me.rand
  for (let i = 0; i < 12; i++) { const d = i % 2 ? 1 : -1; me.puff(-52 + d * 9, -48, {vx: d * (.4 + 1.3 * q()), vy: -.2 - .7 * q(), g: .04, slow: .9, life: 12 + Math.floor(14 * q()), m: M.bone, lift: -2 + 1.6 * q(), fade: .16}) } me.run((function* () { for (const [v, n] of [[-2, 3], [1, 4], [-1, 4], [0, 1]]) { s.draught[4] = s.draught[2] = v; yield n } })())
  yield* to({wrist: [55, -57], aim: -33}, 2, ease.out); sinks(5); s.hop = 0; yield* to({wrist: [55, -60], aim: -26, blow: 1.25}, 4); s.sag = 0; r.tip = 4; yield* waits(P(9))
  // up again, in two pulls. In between it nearly gets the better of him
  yield* to({...HOLD.half, lit: .55, blow: .8}, 9, ease.both, k => { sinks(5 - 3 * k); m.down = .9 - .5 * k }); yield* to({wrist: [65, -58], aim: 8}, 3); yield* waits(3); yield* to({...HOLD.aim, aim: 66, lit: .9, blow: .9}, 10, k => (k < 1 ? back(k) : 1), k => { sinks(2 - 2 * k); l.tip = Math.round(lerp(-14, -6, k)); l.y = Math.round(lerp(1, -4, k)); m.down = .4 - .4 * k; m.y = Math.round(2 - 2 * k) }); yield* to({aim: AIM, blow: .4}, 3); G.aim = AIM
}
// ---- one shot
function* fires(me, H, gun, b) {
  const {s} = me, {left: l, right: r, mid: m} = s, {G, to, waits, at} = gun; hovers(me, b, TARGET, true); for (const o of me.flock) if (o.mode === "hang") me.run((function* () { yield me.between(0, 5); o.wake = 1 })())
  yield* to({cock: 1, jaw: .9}, 3); me.onSound?.("click", .7); m.lid = .4; me.held = true; s.breath = l.br = m.br = r.br = 0; b.mouth = 0; yield* waits(12)          // it opens its mouth, and that's the last thing the bat sees
  // picture by picture: the light, and the bat has already burst. Then his wrist, his elbow, his shoulder, and his heads, one after the other
  const [x, y] = at(MOUTH), light = n => ({what: "flash", x, y, n, aim: Math.round(AIM)}), bits = bursts(me, b), arm = (e, w, aim) => { H.a.elbow = e; H.a.wrist = w; G.aim = aim; gun.put() }; me.onSound?.("boom"); me.onFeel?.("pulse"); s.blow = [x, y]; s.wind = 0
  G.cock = 0; s.shot = [light(0), ...bits]; arm([64, -47], [73, -66], 74); yield 1; s.shot[0] = light(1); r.lid = 1; r.ear = 1; arm([66, -48], [76, -69], 92); yield 1
  s.shot = s.shot.slice(1); G.blow = 1; Object.assign(l, {lid: 1, ear: 1, x: 1, tip: 6}); s.lowL = -2; arm([71, -52], [75, -75], 101); shocks(me); yield 1
  s.chest = 2; s.lowL = -4; s.sag = 2; Object.assign(l, {tip: 14, x: -4, y: -5}); Object.assign(m, {lid: .8, tip: 4, y: -1}); me.run(falls(me, bits), "gore"); arm([75, -57], [72, -79], 98); yield 1; s.chest = 3; Object.assign(l, {tip: 18, x: -6}); Object.assign(r, {tip: 13, x: 6, y: 0}); Object.assign(m, {tip: 7, look: -1}); arm([75, -57], [71, -78], 94); yield 1; r.tip = 16; r.x = 7; arm([75, -57], [71, -78], 92); yield* waits(4)
  me.held = false; yield* to({...HOLD.aim, aim: 54, lit: .3, blow: .3, jaw: .5}, 12, ease.both, k => { s.chest = Math.round(3 - 3 * k); s.lowL = Math.round(-4 + 4 * k); l.tip = Math.round(18 - 24 * k); l.x = Math.round(-6 + 11 * k); l.y = -4; m.tip = Math.round(7 - 7 * k); m.y = 0; r.tip = Math.round(16 - 8 * k); r.x = Math.round(7 - 4 * k); r.y = -1; if (k > .4) { l.lid = 0; m.lid = .4 } if (k > .7) { r.lid = 0; l.ear = .4 } }); s.sag = 0; l.ear = r.ear = 0
  yield* to({aim: 60}, 4, ease.both, () => { m.look = -1; m.down = .3 }); yield* to({jaw: 0}, 2, ease.in); me.onSound?.("tap", .8); H.jerk(.4); yield* to({...HOLD.load, blow: .1}, 12, ease.both, k => { m.down = .3 + .3 * k }); yield* gathers(me, H, gun, b)
}
// Whoever hangs up there swings, and then every one of them is asleep, stiff as a board, one eye open
const shocks = me => { for (const o of me.flock) if (o.mode === "hang") { const d = o.r.x < -98 ? -1 : 1; me.run((function* () { yield 1 + Math.round(Math.abs(o.r.x + 98) / 50); o.wake = 1; for (const [v, n] of [[3, 2], [6, 3], [2, 2], [-4, 3], [-2, 3], [2, 3], [0, 1]]) { o.push = v * d; yield n } yield 6; o.wake = 0; yield 20 + me.between(0, 30); o.wake = .5; yield 16; o.wake = 0 })()) } }
// ---- what's left of it. Five large pieces, and dark drops
function bursts(me, b) {
  me.stop("hover"); me.stop("pest"); const x = Math.round(b.x), y = Math.round(b.y); b.mode = "given"; me.gore = []; const q = (i, k) => Math.sin(i * 12.9 + k * 78.2)
  for (let i = 0; i < 14; i++) { const a = i * 2.4, v = 1.6 + 1.5 * Math.abs(q(i, 1)); me.puff(x + 6 * Math.cos(a), y + 5 * Math.sin(a), {vx: v * Math.cos(a), vy: v * Math.sin(a) - 1, g: .3, slow: .97, floor: GY + 2 + 9 * Math.abs(q(i, 2)), life: 400, m: i % 3 ? M.eye : M.tongue, lift: i % 3 ? -2.4 : 1, w: i % 4 ? 2 : 3, h: i % 2 ? 2 : 3}); me.gore.push(me.bits.at(-1)) }
  return [["wing", -13, 1, -30, -1, -2.1, -1.8, -9, 5], ["wing", 14, -5, -20, 1, 1.4, -2.6, 8, 9], ["head", 0, -8, -14, 1, -.3, -2.9, -7, 7], ["ribs", 0, 6, 10, 1, -.8, -.5, 5, 4], ["gut", 8, 8, 40, 1, .9, .1, 10, 10]].map(([what, dx, dy, deg, d, vx, vy, turn, floor]) => ({what, x: x + dx, y: y + dy, deg, d, vx, vy, turn, floor}))
}
// One picture they hang in the air. Then they fall, and what they are is wet and heavy
function* falls(me, bits) {
  const {s} = me; yield 1; let left = bits.length; while (left) { for (const p of bits) { if (p.down) continue; p.vy += .62; p.x += p.vx; p.y += p.vy; p.deg += p.turn; if (p.y >= p.floor) { p.y = p.floor; p.down = true; left--; me.onSound?.("wet", p.what === "wing" ? .6 : 1); if (p.what === "ribs" || p.what === "head") me.onFeel?.("tap"); for (let i = 0; i < 5; i++) me.puff(p.x + 5 * (i - 2), p.floor + 2, {vx: .5 * (i - 2), vy: -.7 - .3 * (i % 3), g: .16, slow: .96, floor: GY + p.floor + 3 + i % 3, life: 14 + i, m: M.eye, lift: -2}) } } yield 1 }
}
// ---- the blood finds its way: the pieces go soft and run together, over the slab and into the crack where the staff stands else. And then it comes out again, drop by drop
function* gathers(me, H, gun, b) {
  const {s} = me, {left: l, mid: m, right: r} = s, {G, to, waits, at} = gun, all = s.shot; me.stop("gore"); for (const p of all) if (!p.down) { p.y = p.floor; p.down = true }
  me.onSound?.("coils", .7); r.look = 0; r.tip = 4; const n = 30, home = [CX + CRACK[0], GY + CRACK[1]]; for (const [i, p] of (me.gore || []).entries()) if (me.bits.includes(p)) { const t = 12 + i; Object.assign(p, {g: 0, slow: 1, floor: 0, vx: (home[0] - p.x) / t, vy: (home[1] - p.y) / t, life: t}) }
  yield* waits(n, i => { const k = (i + 1) / n; for (const [j, p] of all.entries()) { const q = clamp(k * 1.7 - j * .14, 0, 1); p.cut = Math.round(q * 14); p.x += (CRACK[0] - p.x) * .05 * q } s.shot = [...all.filter(p => p.cut < 14), {what: "pool", x: Math.round(lerp(-94, CRACK[0], ease.both(k))), y: CRACK[1] + 2, w: Math.round(4 + 26 * Math.sin(Math.PI * Math.min(1, .12 + .76 * k)))}]; if (i % 3 === 0) me.puff(CRACK[0] - 14 + 28 * Math.abs(Math.sin(i * 3.1)), 4, {vx: 0, vy: 0, g: 0, life: 8, m: M.eye, lift: -2, w: 2, h: 1}); if (i === 14) me.onSound?.("coils", .5) })
  // six of them rise, one after the other, and he opens it for them. Round and round, and each gets hard from its point down
  const six = Array.from({length: 6}, (_, i) => ({what: "bullet", i, x: CRACK[0], y: CRACK[1], k: 0, late: i * 4, deg: 0, on: false})), T = 58, turn = t => 180 - 260 * (1 - ease.out(clamp(t / T, 0, 1)))
  const ringed = (p, rot) => { const a = (rot - p.i * 60) * Math.PI / 180, u = RING[2] * Math.cos(a), v = RING[3] * Math.sin(a); return {x: RING[0] + RING[2] * Math.sin(a), y: RING[1] - RING[3] * Math.cos(a), deg: Math.atan2(u, -v) * 180 / Math.PI, short: 1 - Math.hypot(u, v) / RING[2]} }, near = (a, b) => a.y - b.y
  me.onSound?.("coils", .6); s.shot = six; m.down = .4; yield* waits(T, t => {
    for (const p of six) { const u = clamp((t - p.late) / 22, 0, 1), {x, y, deg, short} = ringed(p, turn(t)), e = ease.both(u); p.on = t >= p.late; p.x = lerp(CRACK[0] + 5 * Math.sin(u * 9 + p.i), x, e); p.deg = lerp(0, (deg + 180) % 360 - 180, e); p.short = short * e; p.y = lerp(CRACK[1] + 1, y, ease.out(u) * .4 + e * .6); const h = clamp((t - 24 - p.i * 5) / 7, 0, 1); p.k = u < 1 ? .5 * u : .5 + .5 * h; if (h === 1 && !p.hard) { p.hard = true; me.onSound?.("tap", .5); me.puff(p.x, p.y - 4, {g: 0, life: 3, m: M.white, lift: 3}) } }
    s.shot = [...six.filter(p => p.on).sort(near), ...t < 26 ? [{what: "pool", x: CRACK[0], y: CRACK[1] + 2, w: Math.round(10 * (1 - t / 26)) + 1}] : []]; if (t === 26) { me.onSound?.("latch"); me.onFeel?.("tap"); H.jerk(.8) } if (t > 25) G.open = Math.min(1, (t - 25) / 4) })
  // in they go: whichever comes round to the front dives out of the ring into the hole that's on top, and the cylinder goes on by one
  for (const p of six) { const n = Math.max(3, 5 - p.i), from = 180 + 60 * p.i, rest = six.slice(p.i + 1).sort(near), a = [p.x, p.y], [x, y] = at([DISC[0], DISC[1]]), b = [x, y - 4.6]; for (let j = 1; j <= 3; j++) { const k = j / 3; [p.x, p.y] = mixed(a, b, k * k); p.deg = lerp(90, 170, Math.min(1, 1.5 * k)); p.short = .5 * k; gun.put(); yield 1 } s.shot = rest; G.load = p.i + 1; me.onSound?.("click", .55 + .05 * p.i); me.onFeel?.("tap"); H.jerk(.25)
    for (let j = 1; j <= n; j++) { const k = ease.both(j / n); G.spin = -p.i - k; for (const o of rest) Object.assign(o, ringed(o, from + 60 * k)); s.shot = rest.sort(near); gun.put(); yield 1 } }
  s.shot = null
  // shut, with a flick of his wrist, and it spins
  yield* to({aim: 74}, 3); yield* to({open: 0, aim: 100}, 3, ease.in); me.onSound?.("latch", 1.1); me.onFeel?.("thud"); H.jerk(1); G.load = 0; me.onSound?.("whirl"); const spin = {v: .5}; Object.assign(l, {look: -1, tip: -6}); yield* waits(5, () => { G.spin = (G.spin + spin.v) % 6 }); yield* to({...HOLD.breath, lit: .2}, 13, ease.both, () => { spin.v *= .9; G.spin = (G.spin + spin.v) % 6 }); G.spin = Math.round(G.spin) % 6
  yield* breathes(me, H, gun)
}
// ---- there's smoke coming out of it. The one whose nose is beside it blows it away
function* breathes(me, H, gun) {
  const {s} = me, {left: l, mid: m} = s, {G, to, waits, at} = gun, smoke = (k, bend, n) => { const [x, y] = at([MOUTH[0] + 2, MOUTH[1]]); s.shot = [{what: "smoke", x: Math.round(x), y: Math.round(y), k, bend, n: n >> 2 & 3}] }; m.down = .6; let t = 0
  yield* waits(22, i => { smoke(Math.min(1, (i + 1) / 16), 0, t++); if (i === 12) { l.tip = -2; l.x = 6 } if (i === 16) { l.x = 7; l.jaw = .2; l.ear = .4 } }); l.jaw = .4; l.lid = .5; me.onSound?.("blows"); yield* waits(6, i => smoke(1, Math.min(1, .3 + .2 * i), t++))
  const [x, y] = at([MOUTH[0] + 2, MOUTH[1]]); yield* waits(8, i => { smoke(1 - i / 9, 1, t++); if (i % 2) me.puff(x - 12 - 3 * i, y - 16 - i, {vx: -1.4, vy: -.3, g: 0, slow: .95, life: 14, m: M.breath, lift: 1, fade: .1}) }); s.shot = null; Object.assign(l, {jaw: 0, x: 5, tip: -8, lid: 0, ear: 0}); m.down = .4; yield* waits(P(10)); yield* undoes(me, H, gun)
}
// ---- and back: everything that locked lets go again, only quicker, and it's the ring
function* undoes(me, H, gun) {
  const {s} = me, {left: l, right: r, mid: m, armL: L} = s, {G, to, waits, at} = gun; me.onSound?.("click"); H.jerk(1); G.lit = 1; yield* to({jaw: 1}, 2); G.hurt = 1; G.skin = 0; me.onSound?.("splinter"); H.jerk(1.3); Object.assign(l, {jaw: .4, lid: 1, ear: .8}); splits(me, ...at([0, 0]), 6, .7); yield* to({...HOLD.born, wings: 1, bent: -.4}, 4, ease.out); yield* to({ribs: 1, neck: .5, bent: .8, skin: 1}, 4, ease.in); splits(me, ...at([10, -10]), 7, .7); H.jerk(1.4)
  L.gun = null; L.tail = 3; Object.assign(H.a, {what: "cramp", how: .95, elbow: [57, -48], wrist: [79, -55], roll: 0}); yield* tightens(me, H); L.tail = 0; Object.assign(l, {jaw: 0, lid: 0, ear: 0}); const {a} = H
  // the fingers open once, everything still there; and down on the book
  for (const [how, n] of [[.6, 2], [0, 2], [-.6, 6]]) { a.how = how; for (let i = 0; i < n; i++) { H.put(); s.band.lit = .6; yield 1 } } m.look = -.5; yield* arm(L, [[[58, -51], [68, -59], "cramp", 2, {how: -.3, roll: -8}], [[59, -57], [48, -67], "swing", 2], [[57, -56], [33, -71], "rests", 2, {loose: 4}], [[55, -54], [21, -68], "rests", 2, {loose: 4}], [[55, -54], [20, -64], "rests", 1, {loose: 2}], [[55, -54], [20, -64], "rests", 1]]); me.onSound?.("claws", .6); Object.assign(m, {look: 0, down: .2}); Object.assign(l, {look: 0, tip: -8}); s.band.lit = .34; yield P(10); me.prey = null; me.shot = false; hatches(me)
}
// ---- the flock has one less, until another one comes in from above and takes the empty place
function hatches(me, late = 24 * 9) { const b = me.flock.find(o => o.mode === "given" && !me.shot); if (!b || b.due) return; b.due = true; me.run((function* () { yield late; Object.assign(b, {due: false, mode: "fly", x: clamp(b.r.x * 1.4, -100, 100), y: -GY - 24, fold: 1, near: 0, big: .92, phase: 1.6, down: true, tilt: 0, look: 0, sway: 0, push: 0, nod: 0, aside: 0, climb: 0, drop: 0, wake: 1, under: false, wide: false, mouth: 0, blink: 0}); for (const d of [13, 15]) { b.y += d; yield 1 } b.down = false; b.fold = .4; b.tilt = b.x > 0 ? 40 : -40; yield 1; b.fold = 0; b.phase = 1.2; yield* E.returns(me, b) })(), "bat" + b.i) }
// ---- he's called away, or something else wants him. The gun tears open once more and the staff's way back begins there (snaps() in change.js); what hangs in the air falls, and sinks into the floor. Gives whether there was anything to end
export function ends(me) {
  if (!me.shot) return false; const {s} = me, L = s.armL, b = me.prey; for (const n of ["pest", "hover", "gore", "jerk", "beside"]) me.stop(n); me.held = false; me.shot = false; me.prey = null
  for (const [i, p] of (s.shot || []).entries()) if (p.what !== "flash" && p.what !== "smoke") for (let j = 0; j < (p.what === "bullet" ? 2 : 5); j++) me.puff(p.x + 3 * (j - 2), p.y - 2 + j, {vx: .3 * (j - 2), vy: .5, g: .5, slow: .98, floor: GY + 3 + (i + j) % 6, life: 16 + 2 * j, m: M.eye, lift: -2, fade: .06, w: 2, h: 2}); s.shot = null
  for (const p of me.gore || []) if (me.bits.includes(p)) Object.assign(p, {life: Math.min(p.life, 18), fade: .08}); me.gore = null
  if (L.what === "gun") { const H = Hand(me); Object.assign(H.a, {what: "cramp", how: .9, elbow: [...L.elbow], wrist: [...L.wrist]}); H.put(); s.beast = {pose: flap(wound(H), .3), x: OX, y: OY, under: false, t: 0, id: null}; lit(me, 1, 1, 1, .6, .6); splits(me, ...H.wrist, 8, .8) } L.gun = null; L.tail = 0
  if (b?.mode === "fly") { b.under = b.wide = false; b.mouth = 0; me.run(E.returns(me, b), "bat" + b.i) } hatches(me); return true
}
// His arms, from wherever they are, onto the book and onto the chair, before he sits there as he always does
export function* calms(me) {
  const {armL: L, armR: R} = me.s, l = {elbow: [...L.elbow], wrist: [...L.wrist]}, r = {elbow: [...R.elbow], wrist: [...R.wrist]}, on = R.what !== "lie"; for (let i = 1; i <= 5; i++) { const k = ease.both(i / 5), far = l.wrist[0] > 40; set(L, mixed(l.elbow, [55, -54], k), mixed(l.wrist, [20, i < 5 ? -68 : -64], k), far && i < 3 ? "swing" : "rests", {loose: i < 5 ? 4 : 0, roll: 0, how: 0, out: 0}); if (on) set(R, mixed(r.elbow, LIE.elbow, k), mixed(r.wrist, LIE.wrist, k), i < 4 ? "swing" : "lie", {wide: 1, roll: 0}); yield 1 } R.wide = 0
}
