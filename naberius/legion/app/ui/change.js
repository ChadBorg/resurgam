// Staff to bat, bat to ring, when he gets up; ring to bat, bat to staff, when he sits again. beast.js draws it, here it moves.
// It hurts: every jerk begins in the finger, a picture later it's in the wrist, then in the elbow, then in the shoulder
import {P, lerp, clamp} from "./play.js"
import {MAT as M} from "./paint.js"
import {KEY, mixed, finer, coil} from "./beast.js"
import {ringAt} from "./naberius.js"
import {set} from "./room-life.js"
export const OX = -85, OY = 4, HELD = [-84, -13]          // where the staff stands in its crack, and how he holds it when it wakes
export const part = (k, [a, b]) => clamp((k - a) / (b - a), 0, 1), soft = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 3, over = k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2          // over: goes a little too far and comes back
// Every pose by its place in the room, measured from the crack
export const foot = (o, [x, y] = [OX, OY]) => finer(o, x - OX, y - OY), at = (o, [x, y]) => ({...o, way: o.way.map(([a, b]) => [a + x - OX, b + y - OY])})
// from a to b, each piece in its own time. lag: {piece: [from, to]}
export const between = (a, b, k, lag = {}, how = soft) => { const p = {}; for (const n of Object.keys(a)) p[n] = mixed(a[n], b[n] ?? a[n], how(lag[n] ? part(k, lag[n]) : k)); return p }
// Its wings: v how high, w the same for the skin, which comes after
export const flap = (o, v, w = v) => { const f = q => ({arm: [[q.arm[0][0] + 34 * v, q.arm[0][1]], [q.arm[1][0] + 30 * v, q.arm[1][1]]], nail: q.nail.map(([a, l]) => [a + 20 * v, l]), skin: q.skin.map(([a, l], i) => [a + (30 - 4 * i) * w, l * (1 - .1 * Math.abs(w))])}); return {...o, L: f(o.L), Q: f(o.Q)} }
// It trembles, t: the moment. The palm and the place where he holds it stay
export const shivers = (o, t, much) => ({...o, tilt: o.tilt + 2.4 * much * Math.sin(t * 2.3), nod: o.nod + 5 * much * Math.sin(t * 2.9 + 1), way: o.way.map(([x, y], i) => [x + much * Math.sin(t * 2.6 + i * .7) * Math.sin(Math.PI * Math.min(1, i / 30)), y])})
export const whips = (o, t, much) => ({...o, way: o.way.map(([x, y], i) => { const k = 1 - i / 32; return [x + much * 5 * k * Math.sin(t * .9 - i * .28), y + much * 3 * k * Math.cos(t * .9 - i * .28)] })})          // the tail lashes
// His hand while it has it: what it does, and the jerk that runs up the arm. a: where the arm is without it
export const Hand = me => {
  const {s} = me, L = s.armL, a = {elbow: [51, -60], wrist: [74, -80], what: "staff", how: 0, out: 0, roll: 0}, j = {f: 0, w: 0, e: 0, c: 0}
  const put = () => { set(L, [a.elbow[0] + j.e * 1.6, a.elbow[1] + j.e * 1.2], [a.wrist[0] - j.w * 1.4 + j.e, a.wrist[1] + j.w * 2 + j.e], a.what, {how: a.how + j.f * .3, out: a.out, roll: a.roll + j.w * 4}); s.chest = Math.round(j.c) }
  const jerk = (much = 1) => { me.stop("jerk"); me.run((function* () { for (const [f, w, e, c] of [[1, 0, 0, 0], [.6, 1, 0, 0], [-.3, .6, 1, 0], [.2, -.5, .5, 1], [0, .3, -.4, .6], [0, 0, .2, -.4], [0, 0, 0, 0]]) { Object.assign(j, {f: f * much, w: w * much, e: e * much, c: c * much}); yield 1 } })(), "jerk") }
  return {me, a, j, put, jerk, get wrist() { return [-L.wrist[0], L.wrist[1] - (s.up || 0)] }, get ring() { const r = ringAt(L); return [r.x, r.y - (s.up || 0)] }}
}
export const lit = (me, ...v) => { const c = me.s.stone; v.forEach((n, i) => { c["s" + i] = n }) }
// Splinters of the wood, and red out of the cracks
export const splits = (me, x, y, n, red = .3, up = 1) => { const r = me.rand; for (let i = 0; i < n; i++) { const hot = r() < red; me.puff(x + 6 * (r() - .5), y + 6 * (r() - .5), {vx: 2.6 * (r() - .5), vy: -(.3 + 1.6 * r()) * up, g: .09, slow: .95, floor: 192 + 8 * r(), life: 14 + Math.floor(26 * r()), m: hot ? M.eye : r() < .5 ? M.claw : M.pelt, lift: hot ? .4 : 1, fade: hot ? .1 : .02, w: r() < .3 ? 2 : 1}) } }

// ---- out of the stone, and it wakes
export function* wakes(me) {
  const {s} = me, {left: l, right: r, mid: m, armL: L, staff: f} = s, H = Hand(me), {a} = H; let t = 0
  me.held = true; s.breath = l.br = m.br = r.br = 0; f.bend = 1; s.chest = -1; s.up = 23; s.stands = 1 / 12; yield 3; f.bend = 2; s.up = 22; s.stands = 2 / 12; l.tip = -8; yield 3          // it holds on
  f.bend = -1; me.onSound?.("stone"); me.onFeel?.("tap"); m.look = -.5; for (const [k, up] of [[.06, 23], [.12, 23], [.19, 24], [.25, 24], [.3, 24], [.33, 24]]) { s.staffX = Math.round(lerp(-85, HELD[0], k * 3)); s.staffY = Math.round(lerp(4, -47, k)); set(L, [lerp(47, 51, k * 3), lerp(-57, -61, k * 3)], [-s.staffX - 10, s.staffY - 67], "staff"); s.up = up; s.stands = (24 - up) / 12; s.chest = 0; f.bend = 0; f.fly = [3, 4, -2, 4].map(v => -v); yield 1 }
  me.stop("stone"); f.fly = [0, 0, 0, 0]; Object.assign(f, {one: -1, close: 0, drop: -1}); me.held = false; m.look = -1; m.down = .1; l.look = -1; l.tip = -4; for (const v of [.3, .7, .4, 0, 0, .8, 1]) { lit(me, v, 0, v * .6); yield 2 }
  // it opens its eyes
  const claw = foot(KEY.claw, HELD), wild = foot(KEY.writhes, HELD), other = {...wild, way: wild.way.map(([x, y], i) => [claw.way[i][0] - .9 * (x - claw.way[i][0]), y]), tilt: -9, L: wild.Q, Q: wild.L, nod: -8}, torn = foot(KEY.tears, HELD)
  a.elbow = [51, -61]; a.wrist = [74, -80]; H.put(); s.staffX = s.staffY = null; s.gone_staff = true; const show = (pose, under = true) => { H.put(); s.beast = {pose, x: OX, y: OY, under, t: t++} }
  const lid = v => ({...claw, lid: v}); show(lid(0)); lit(me, 1, .3, .8, .2, .2); l.ear = r.ear = .5; yield 6; show(lid(1)); yield 2; show(lid(0)); yield 5
  // three times it bends, each time further, and he can hardly hold it
  me.onSound?.("splinter"); let was = lid(0); for (const [to, n, hold, k] of [[wild, 4, 5, .7], [other, 4, 4, .9], [wild, 3, 4, 1.15]]) {
    const goal = mixed(claw, to, k); goal.lid = 0; goal.crack = Math.min(1, k); H.jerk(.7 * k); splits(me, -84, -60, 4 + 5 * k); lit(me, 1, k, 1, .5 * k, .6 * k); l.jaw = .4 * k; l.tip = 6 * k; l.ear = 1; r.ear = .6; if (k > 1) { l.lid = 1; r.jaw = .3 }
    for (let i = 1; i <= n; i++) { show(between(was, goal, i / n, {way: [0, 1], L: [.1, 1], Q: [.2, 1]}, over)); yield 1 } for (let i = 0; i < hold; i++) { show(shivers(goal, t, .8)); yield 1 } was = goal; me.onFeel?.("tap") }
  // it tears itself out of its own wood: the head first, then one wing, then the other, and the stone falls into the hole
  me.onSound?.("rips"); H.jerk(1.4); l.jaw = 1; l.x = 2; m.lid = .5; splits(me, -84, -112, 16, .5, 1.4); lit(me, 1, 1, 1, 1, 1); for (let i = 1; i <= 9; i++) { show(whips(between(was, torn, i / 9, {way: [.1, 1], head: [0, .45], out: [0, .4], nod: [0, .6], heart: [.35, .8], gem: [.35, .8], hole: [.1, .5], ribs: [.6, 1], L: [.1, .75], Q: [.3, 1], web: [.3, 1], bone: [.1, 1]}, over), t, .5)); const p = s.beast.pose, q = i / 9; for (const n of ["head", "out", "nod", "big"]) p[n] = mixed(was[n], torn[n], soft(part(q, [0, .62]))); p.bone = 1; p.hard = 1 - 1.02 * part(q, [0, .95]);          // bone by bone, from his fist down to the iron
      if (i === 5) { me.onFeel?.("thud"); splits(me, -84, -112, 8, .6) } yield 1 }
  for (let i = 0; i < 5; i++) { show(whips(shivers(flap(torn, .25 * Math.sin(i * 1.4)), t, .7), t, 1)); yield 1 }
  return {H, show, now: () => t, pose: torn}
}
// ---- whole, and onto his hand
export function* binds(me, {H, show, now, pose: torn}) {
  const {s} = me, {left: l, right: r, mid: m} = s, {a} = H, flies = finer(KEY.flies), bites = finer(KEY.bites), winds = finer(KEY.winds), clasps = finer(KEY.clasps), low = {elbow: [52, -56], wrist: [70, -58]}, high = {elbow: [59, -59], wrist: [69, -84]}
  const arm = (p, q, k) => { a.elbow = mixed(p.elbow, q.elbow, k); a.wrist = mixed(p.wrist, q.wrist, k) }, here = {elbow: [...a.elbow], wrist: [...a.wrist]}
  // up out of his fist; the hand is thrown open and turns over, the tail stays round the wrist
  me.onSound?.("wings"); H.jerk(1); l.lid = 0; for (let i = 1; i <= 7; i++) { const k = i / 7; a.what = i < 3 ? "staff" : i < 5 ? "edge" : "cramp"; a.how = 0; arm(here, low, soft(k)); H.put(); show(flap(between(torn, at(flies, H.wrist), k, {way: [0, 1], L: [0, .8], Q: [.1, 1]}, soft), Math.sin(k * Math.PI) * -.8, Math.sin(k * Math.PI - .7) * -.8), i < 3); if (i === 3) splits(me, -80, -88, 7, .4); yield 1 }
  l.jaw = .3; l.tip = 2; m.lid = 0; m.tip = 4; r.jaw = 0; const beat = (o, p, much = 1) => flap(o, much * .62 * Math.sin(p), much * .62 * Math.sin(p - 1)), lift = p => 3 * Math.cos(p)
  for (let i = 0; i < 17; i++) { const p = i * .78; a.wrist = [70, -58 + Math.round(-1.4 * Math.sin(p))]; H.put(); const [x, y] = H.wrist; show({...whips(beat(at(flies, [x, y]), p), i, .12), nod: flies.nod + 14 * Math.sin(i * .5), jaw: .7 + .3 * Math.sin(i * .9)}, false); const b = s.beast.pose; b.way = b.way.map(([u, v], n) => [u, v + lift(p) * part(n / 32, [.6, 1])]); if (i === 8) me.onSound?.("wings"); yield 1 }
  // it rears up, and strikes
  l.tip = 0; const up = {...at(flies, H.wrist), nod: 40, head: [-4, -26], tilt: -12}, now0 = s.beast.pose; for (let i = 1; i <= 4; i++) { show(flap(between(now0, up, i / 4, {}, soft), .5 * i / 4, .3 * i / 4), false); a.how = -.0; yield 1 }
  a.out = 1; const bite = () => at(bites, H.wrist); for (let i = 1; i <= 3; i++) { a.how = .3 * i; H.put(); show(flap(between(up, bite(), i / 3, {}, k => k ** 1.6), .6 - .3 * i, .8 - .2 * i), false); yield 1 }
  me.onSound?.("claws"); me.onFeel?.("thud"); H.jerk(1.8); splits(me, ...H.ring.map((v, i) => v - i * 6), 9, .9); Object.assign(l, {jaw: 1, lid: 1, ear: 1, tip: 12}); Object.assign(r, {jaw: .5, lid: 1, ear: 1}); Object.assign(m, {lid: .7, down: .3, tip: -4}); s.up = 22; s.stands = 2 / 12
  for (let i = 0; i < 13; i++) { a.how = .95; H.put(); const b = bite(); show(beat({...b, nod: b.nod + 7 * Math.sin(i * 1.9), jaw: i < 2 ? .7 : .55, head: [b.head[0] + .8 * Math.sin(i * 1.9), b.head[1] + 1]}, 1 + i * 1.2, .8), false); if (i === 5 || i === 9) { H.jerk(1.1); me.onFeel?.("tap"); splits(me, ...H.ring, 3, 1) } if (i === 7) { s.up = 23; s.stands = 1 / 12; r.lid = 0 } yield 1 }
  // round the finger, one turn after the other, and each is tighter than the one before. What was a wing becomes a point that holds the stone
  me.onSound?.("coils"); const from = s.beast.pose, there = {elbow: [...a.elbow], wrist: [...a.wrist]}, N = 20; Object.assign(l, {tip: 6, jaw: .6}); r.jaw = 0; for (let i = 1; i <= N; i++) { const k = i / N; s.up = k > .3 ? 24 : 23; s.stands = (24 - s.up) / 12; arm(there, high, soft(part(k, [.05, .8]))); H.put(); const [x, y] = H.ring, u = x - OX, v = y - OY, q = part(k, [.55, 1])
      const turn = coil({x: u, y: v, turns: lerp(1.2, 4.2, part(k, [0, .7])), wide: lerp(9, 3.6, out(k)), step: lerp(7, 1, out(k)), tall: lerp(3, 1, k), to: [u - .5, v - lerp(14, 1, soft(part(k, [.2, 1])))]}), goal = {...mixed(winds, clasps, soft(q)), ...turn}
      show(beat(between(from, goal, k, {way: [0, .62], z: [0, .3], size: [.15, 1], head: [.1, .6], nod: [.1, .5], L: [.2, .9], Q: [.3, 1], web: [.3, 1]}, soft), i * 1.1, .5 * (1 - k)), false); if (k > .8) lit(me, ...[1, .3, 1, .4, .3].map(v => v * (1 - k) * 5)); if (i === 8 || i === 15) { H.jerk(1 - .4 * k); me.onFeel?.("tap") } yield 1 }
  // the ring. For a moment nothing shines, then the stone cracks three times
  s.beast = null; lit(me, 0, 0, 0, 0, 0); s.stone.turn = 0; s.band = {lit: 0, crack: 0}; H.jerk(1.2); me.onSound?.("ring"); a.how = 1.15; H.put(); yield 1; for (let i = 0; i < 6; i++) { H.put(); yield 1 }
  for (const [c, much, n] of [[1, 1, 8], [2, 1.2, 6], [3, 1.6, 7]]) { me.onSound?.("split"); me.onFeel?.("tap"); s.band = {lit: 1, crack: c}; H.jerk(much); splits(me, ...H.ring, 3 + 2 * c, 1); Object.assign(l, {jaw: .4 + .2 * c, lid: 1, tip: 4 + 2 * c}); for (let i = 0; i < n; i++) { a.how = 1.15 + (i < 2 ? .15 : 0); H.put(); s.band.lit = i < 3 ? 1 : .6; yield 1 } }
  // the pain goes. The fingers open one after the other, and the one in the middle looks at it
  Object.assign(l, {jaw: .15, lid: .5, ear: .2, tip: -2, x: 0}); Object.assign(r, {ear: 0}); a.out = 0; m.lid = .2; m.look = -1; m.down = .1; for (let i = 1; i <= 14; i++) { a.how = lerp(1.15, -1, soft(i / 14)); H.put(); s.band.lit = .6 + .2 * Math.sin(i * .5); yield 1 } l.lid = 0; l.jaw = 0; for (let i = 0; i < P(30); i++) { H.put(); s.band.lit = .6 + .3 * Math.sin(i * .35); yield 1 }
  return H
}
export function* becomes(me) { return yield* binds(me, yield* wakes(me)) }
// ---- his fist does what the staff did: up, and down like a hammer, and the stone on it strikes through to the floor
export function* strikes(me, H = Hand(me)) {
  const {s} = me, {left: l, right: r, mid: m} = s, {a} = H, from = {elbow: [...a.elbow], wrist: [...a.wrist]}, how = a.how; a.what = "cramp"; m.look = 0; m.down = 0
  for (let i = 1; i <= 9; i++) { const k = i / 9, q = soft(k); a.how = lerp(how, 2, Math.min(1, k * 1.6)); a.elbow = mixed(from.elbow, [61, -84], q); a.wrist = mixed(from.wrist, [73, -108], q); s.up = i > 4 ? 25 : 24; s.breath = l.br = m.br = r.br = i > 5 ? 2 : i > 2 ? 1 : 0; s.chest = i > 5 ? 1 : 0; m.y = i > 6 ? -2 : 0; l.tip = Math.round(lerp(-2, 8, q)); r.tip = Math.round(lerp(8, 14, q)); s.book.lean = -3; H.put(); s.band.lit = .5 + .5 * k; yield 1 }
  a.roll = 6; a.wrist = [71, -110]; H.put(); yield 2; me.onSound?.("wings"); s.armL.quick = true; a.elbow = [62, -72]; a.wrist = [84, -82]; a.roll = 78; s.up = 24; s.breath = l.br = m.br = r.br = 1; s.chest = 0; m.y = 0; l.tip = 0; H.put(); yield 1
  return H
}
export const struck = (me, H, d) => { H.a.elbow = [59, -61 + d]; H.a.wrist = [73, -48 + d]; H.a.roll = 172; H.a.how = 2; H.put() }          // d: how far his knees give
// ---- somebody waits: off the finger, into the crack, staff. Seven pictures, while the rest of him does something else already. It also begins with whatever it is just then
export function* snaps(me) {
  const {s} = me, f = s.staff, rests = s.armL.what === "rests" && !s.beast, above = foot(KEY.dives, [OX, OY - 26]), down = foot(KEY.dives, [OX, OY]), stands = foot(KEY.stands, [OX, OY]), claw = foot(KEY.claw, [OX, OY]); let i = 0; me.stop("stone")
  const show = (pose, under = false) => { s.beast = {pose, x: OX, y: OY, under, t: i, id: rests && !s.stone.turn ? "c" + i : null}; i++ }, dusts = () => { for (let i = 0; i < 9; i++) { const d = me.rand() < .5 ? -1 : 1; me.puff(OX + d * 6 * me.rand(), 5, {vx: d * (.4 + 1.4 * me.rand()), vy: -.3 - me.rand(), g: .03, slow: .9, life: 10 + Math.floor(14 * me.rand()), m: M.bone, lift: -1.6, fade: .16}) } }
  lit(me, 1, 1, 1, .6, .6); let from = s.beast?.pose
  if (!from) { const r = ringAt(s.armL), at0 = [-Math.abs(r.x), r.y - (s.up || 0)]; s.band = {lit: 1, crack: 3}; me.onSound?.("wings"); yield 1; s.band = null; splits(me, ...at0, 6, .9); const o = at(finer(KEY.flies), at0); from = {...o, size: .62, tilt: 14}; show(flap(from, -.4, -.7)); yield 1 }
  const mid = mixed(from, above, .55); mid.way = mid.way.map(([x, y]) => [x, y - 10]); mid.size = 1; show(flap(mid, .55, .8)); yield 1; show(flap(above, .9, 1.1)); yield 1
  me.onSound?.("stone"); me.onFeel?.("thud"); dusts(); show(flap({...down, way: down.way.map(([x, y], n) => [x + 4 * Math.sin(Math.PI * n / 16) * (n / 32), y * (1 - .14 * n / 32)])}, -.5, .3), true); yield 2
  show({...stands, hard: .3, crack: 1, bone: 1, heal: 1}, true); me.onSound?.("splinter"); yield 2; const p = between(stands, {...claw, hard: 1.02}, .62, {}, soft); Object.assign(p, {hard: .85, heal: 1, bone: 1}); show(p, true); yield 2; show({...claw, tilt: claw.tilt + .5}, true); yield 2
  stood(me)
}
// It's his staff again, and stands where it always stands
function stood(me) { const {s} = me; Object.assign(s, {beast: null, band: null, gone_staff: false, staffX: null, staffY: null}); Object.assign(s.staff, {fly: [0, 0, 0, 0], one: -1, close: 0, drop: -1, bend: 0}); lit(me, 0, 0, 0, 0, 0); me.stop("stone"); me.run(me.alive(), "stone") }
// ---- back in his chair: it wants off his finger. id: nobody sees the stone while he wears it, and then it begins where it began the last time (turn 0). So all the pictures of the way back are the same each time, and are painted before he gets up
export function* returns(me) {
  const {s} = me, {left: l, right: r, mid: m, armL: L} = s, H = Hand(me), {a} = H, clasps = finer(KEY.clasps), winds = finer(KEY.winds), parts = finer(KEY.parts), stone = [OX, OY]; let t = 0; me.up = true; me.hush?.("left", "right", "mid"); me.stop("stone")
  const show = (pose, under = false) => { s.beast = {pose, x: OX, y: OY, under, t, id: s.stone.turn ? null : "b" + t}; t++ }, ring = v => { s.band = {lit: v, crack: 3} }
  // it burns, and pulls the hand off the book and out to the side
  for (const v of [.3, 1, .4]) { ring(v); yield 2 } ring(1); me.onSound?.("split"); L.loose = 3; Object.assign(l, {look: -1, ear: .6, lid: 0}); m.look = -1; yield 2; L.loose = 4; yield 1
  for (const [e, w, what, n] of [[[57, -57], [33, -71], "rests", 1], [[59, -59], [44, -68], "swing", 2]]) { set(L, e, w, what, {loose: 4, roll: 0, how: 0, out: 0}); yield n } me.onSound?.("cloth")
  Object.assign(a, {what: "cramp", how: 0, elbow: [59, -57], wrist: [57, -64], roll: -14}); H.put(); yield 1; for (const [w, how, roll] of [[[65, -61], .5, -6], [[70, -58], 1, 0], [[71, -57], 1.1, 0]]) { Object.assign(a, {wrist: w, how, roll}); H.put(); yield 1 } H.jerk(1.2); Object.assign(l, {jaw: .4, tip: 4}); for (let i = 0; i < 3; i++) { H.put(); yield 1 }
  // the band opens turn by turn, and there it is again
  me.onSound?.("rips"); me.onFeel?.("thud"); s.band = null; lit(me, 1, .6, 1, .5, .5); a.out = 1; const N = 11; for (let i = 1; i <= N; i++) { const k = i / N; a.how = 1.1 - .2 * k; H.put(); const [x, y] = H.ring, u = x - OX, v = y - OY, q = part(k, [0, .45]), goal = at(parts, H.wrist)
    const turn = coil({x: u, y: v, turns: lerp(4.2, 1.2, k), wide: lerp(3.6, 6, k), step: lerp(1, 5, k), tall: lerp(1, 2.4, k), to: [u - 3 * k, v - lerp(1, 18, k)]}), small = {...mixed(clasps, winds, soft(q)), ...turn}
    show(flap(between(small, goal, k, {way: [.35, 1], z: [.4, 1], L: [.2, .9], Q: [.3, 1], head: [.2, .8], size: [.1, 1], out: [0, .3]}, soft), .5 * k * Math.sin(i * 1.2), .5 * k * Math.sin(i * 1.2 - 1))); if (i === 4 || i === 8) { H.jerk(1.2); splits(me, ...H.ring, 5, .9); Object.assign(l, {jaw: .8, lid: 1, tip: 8, ear: 1}); me.onFeel?.("tap") } yield 1 }
  // it pulls, the finger holds; it pulls, and is free
  for (let i = 0; i < 8; i++) { const p = i * 1.2, pull = i > 4 ? 2 : Math.max(0, Math.sin(p)) * 2; a.wrist = [70 + pull, -58 - pull]; H.put(); show(whips(flap(at(parts, H.wrist), .6 * Math.sin(p), .6 * Math.sin(p - 1)), i, .1)); if (i === 5) me.onSound?.("wings"); yield 1 }
  // over to its place, high up, and then the iron first
  H.jerk(1.6); splits(me, ...H.ring, 8, .9); a.out = 0; Object.assign(l, {jaw: .3, lid: 0, tip: 0}); const from = s.beast.pose, above = foot(KEY.dives, [OX, OY - 44]), down = foot(KEY.dives, [OX, OY]), wrist = [...a.wrist], elbow = [...a.elbow]
  for (let i = 1; i <= 8; i++) { const k = i / 8, q = soft(k); a.how = lerp(.9, 0, Math.min(1, k * 1.5)); a.wrist = mixed(wrist, [64, -60], q); H.put(); const p = flap(between(from, above, k, {way: [0, 1]}, soft), .7 * Math.sin(k * 5), .7 * Math.sin(k * 5 - 1)); show(p); yield 1 } show(flap(above, .5, .8)); yield 2
  for (const k of [.3, .75]) { show(flap(mixed(above, down, k), .5 + .5 * k, .7 + .5 * k)); yield 1 }
  // into its crack. All of it goes on falling, and then it stretches
  me.onSound?.("stone"); me.onFeel?.("thud"); for (let i = 0; i < 12; i++) { const d = me.rand() < .5 ? -1 : 1; me.puff(OX + d * 6 * me.rand(), 5, {vx: d * (.4 + 1.4 * me.rand()), vy: -.3 - me.rand(), g: .03, slow: .9, life: 12 + Math.floor(16 * me.rand()), m: M.bone, lift: -1.6, fade: .16}) }
  const low = {...down, way: down.way.map(([x, y], i) => [x + 5 * Math.sin(Math.PI * i / 16) * (i / 32), y * (1 - .16 * i / 32)])}, stands = foot(KEY.stands, stone), claw = foot(KEY.claw, stone); show(flap(low, -.5, .3), true); yield 1; show(flap(low, -.7, -.4), true); yield 1
  const back = (elbow => (k => { const way = [[[60, -57], [56, -64], "cramp"], [[59, -59], [44, -68], "swing"], [[57, -57], [32, -71], "rests"], [[55, -55], [23, -69], "rests"], [[55, -54], [20, -65], "rests"], [[55, -54], [20, -64], "rests"]][Math.min(5, k)]; set(L, ...way, {loose: k < 3 ? 4 : k < 5 ? 2 : 0, how: 0, roll: 0, out: 0}) }))(elbow)
  me.onSound?.("splinter"); for (let i = 1; i <= 9; i++) { const k = i / 9, p = between(low, stands, k, {way: [0, .8], head: [.4, 1], L: [0, .8], Q: [.2, 1], web: [.4, 1], ribs: [.3, .7], heart: [.4, 1]}, over); p.hard = .5 * k; p.crack = 1; p.bone = 1; p.heal = 1; show(shivers(p, t, .8), true); if (i % 2) back((i - 1) / 2); if (i === 4) splits(me, OX, -60, 5, .4); yield 1 }
  // the head goes back into the palm, the claw closes round the stone, and what was bone is wood
  back(5); me.onSound?.("coils"); const wide = s.beast.pose, shut = {...claw, hard: 1.02}; Object.assign(l, {jaw: 0, ear: 0}); for (let i = 1; i <= 11; i++) { const k = i / 11, p = between(wide, shut, k, {way: [0, .9], head: [0, .55], big: [0, .55], out: [.1, .6], nod: [0, .5], hole: [.2, .6], ribs: [0, .3], heart: [.05, .6], gem: [.05, .6], web: [0, .7], wing: [0, .8], L: [.2, .9], Q: [.3, 1], F: [.3, 1], B: [.4, 1], lid: [.7, .72], jaw: [.5, .75], bone: [.3, .8], crack: [.4, 1], slips: [0, .8], blow: [.2, 1]}, soft); p.hard = lerp(.5, 1.2, k); p.heal = 1; p.bone = 1; show(p, true); lit(me, ...[1, .6, 1, .5, .5].map(v => v * (1 - .5 * k))); if (i === 9) { me.onFeel?.("tap"); me.onSound?.("ring") } yield 1 }
  for (const v of [.5, -.35, .2]) { show({...claw, tilt: claw.tilt + v, L: {...claw.L, arm: claw.L.arm.map(([a, b]) => [a - 4 * v, b])}}, true); yield 1 }
  stood(me); m.look = 0; l.look = 0          // me.up stays: he still has to open his book, and makes() paints that beforehand as well
}
