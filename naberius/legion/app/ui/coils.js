// The ring tears open and coils round his hand and arm. It's a piece of its own, because what comes after it can be a revolver (shot.js) or something else. And the same way back: off the arm, round the finger, ring.
// The creature is the one of beast.js, the hand and its pain are those of change.js. What it needs: him with the ring on (s.band), and H, the hand from change.js, somewhere where there's room above it.
//   const H = Hand(me); yield* burns(me, H); yield* tears(me, H)          its tail is round his forearm, its wings are open and its mouth is too: from here on the hand is free for what it becomes
//   s.beast = null; s.armL.what = ...                                      armL.tail is how many turns lie on his arm. Whoever draws the new thing draws them too: winds() in winds.js, with the same arm it's the same place
//   s.beast = {pose: wound(H), ...}; yield* tightens(me, H)                 and back again, until it's the ring
import {lerp, clamp} from "./play.js"
import {MAT as M} from "./paint.js"
import {KEY, mixed, finer} from "./beast.js"
import {TURNS} from "./winds.js"
import {OX, OY, part, soft, between, flap, whips, shivers, lit, splits} from "./change.js"
const N = 33, out = k => 1 - (1 - k) ** 3
export const CROWN = [0, -14], LEANS = -26.6          // where its body is when it's done, from his wrist (in the picture: to the left is minus), and how it leans
// The way it takes over his hand, from the finger down to the wrist: [x, y, before (1) or behind (-1)], in places of the room. The turns on his arm are drawn with the arm: armL.tail says how many
function route(H, L, up) {
  const [rx, ry] = H.ring, [wx, wy] = H.wrist, ex = -L.elbow[0], ey = L.elbow[1] - up, l = Math.hypot(ex - wx, ey - wy) || 1, a = [(ex - wx) / l, (ey - wy) / l], p = [], go = (x, y, z) => p.push([x, y, z])
  for (let i = 0; i <= 30; i++) { const k = i / 30, v = 2 * Math.PI * 2.5 * k; go(rx + 4 * Math.cos(v), ry - 5 + 9 * k + 1.4 * Math.sin(v), Math.sin(v) + .3) }          // round the finger
  const from = p.at(-1), to = [wx - 4 * a[0] - 7 * a[1], wy - 4 * a[1] + 7 * a[0]]; for (let i = 1; i <= 16; i++) { const k = i / 16; go(lerp(from[0], to[0], k) + 5 * Math.sin(k * Math.PI * 2), lerp(from[1], to[1], k), 1) }          // over the back of his hand
  let s = 0; const far = p.map(([x, y], i) => (i ? s += Math.hypot(x - p[i - 1][0], y - p[i - 1][1]) : 0)); return {finger: far[30], all: s, at: d => { d = clamp(d, 0, s); let i = 1; while (i < p.length - 1 && far[i] < d) i++; const k = (d - far[i - 1]) / (far[i] - far[i - 1] || 1); return p[i - 1].map((v, j) => lerp(v, p[i][j], clamp(k, 0, 1))) }}
}
const HAND = .3          // so far it's the hand, from there on the arm
export const turnsAt = k => TURNS * part(k, [HAND, .95])
// The creature on its way. k: 0 round the finger as the ring was, 1 round his arm, its body on the back of his hand
export function wound(H, k = 1, {crown = CROWN, leans = LEANS} = {}) {
  const L = H.me.s.armL, r = route(H, L, H.me.s.up || 0), tail = lerp(r.finger, r.all, part(k, [0, HAND])), head = lerp(0, r.finger, part(k, [.2, .8])), [rx, ry] = H.ring, [wx, wy] = H.wrist, go = soft(part(k, [.1, .8])), end = [lerp(rx, wx + crown[0], go), lerp(ry - 1, wy + crown[1], go)], way = [], z = []
  for (let i = 0; i < N; i++) { const u = i / (N - 1), [x, y, b] = r.at(lerp(tail, head, u)), e = soft(part(u, [lerp(.86, .1, go), 1])); way.push([lerp(x, end[0], e) - OX, lerp(y, end[1], e) - OY]); z.push(lerp(b, 1, go)) }
  const clasps = finer(KEY.clasps), parts = finer(KEY.parts), open = part(k, [.12, .7]), p = between(clasps, parts, open, {L: [0, .8], Q: [.15, 1], head: [.1, .7], jaw: [0, .3]}, soft); return {...p, way, z, tilt: lerp(p.tilt, leans, open), iron: k > HAND ? 0 : 1, thick: lerp(.5, .7, out(k)), size: lerp(.32, .7, soft(open)), crack: .8, slips: 0, blow: 40 * open}
}
// The ring burns on his hand. It only shines and hurts: where the hand is, and where it goes meanwhile, is up to the one who calls it
export function* burns(me, H, n = 3) {
  const {s} = me, {left: l, right: r} = s; for (let i = 0; i < n; i++) { me.onSound?.("split"); me.onFeel?.("tap"); s.band = {lit: 1, crack: 3}; H.jerk(.6 + .4 * i); splits(me, ...H.ring, 2 + 2 * i, 1); Object.assign(l, {jaw: .3 + .3 * i, lid: i > 1 ? 1 : .5, ear: 1}); r.ear = .5 * i; for (let j = 0; j < 5 - i; j++) { H.put(); s.band.lit = j < 2 ? 1 : .6; yield 1 } }
}
// o: {crown, leans, name}; name: another arm needs another one, for the pictures are kept by it
// The band bursts, and it goes down his arm in three pulls, each with a jerk through finger, wrist, elbow and shoulder
export function* tears(me, H, o = {}) {
  const {s} = me, {a} = H, {left: l, right: r, mid: m} = s; let t = 0; const show = (k, p) => { H.put(); s.armL.tail = turnsAt(k); s.beast = {pose: p, x: OX, y: OY, under: false, t, id: s.stone.turn ? null : (o.name || "coil") + t}; t++ }
  me.stop("stone"); me.onSound?.("rips"); me.onFeel?.("thud"); s.band = null; s.stone.turn = 0; lit(me, 1, .6, 1, .5, .5); a.what = "cramp"; a.out = 1; H.jerk(1.6); splits(me, ...H.ring, 10, .9); Object.assign(l, {jaw: 1, lid: 1, ear: 1}); Object.assign(r, {jaw: .4, lid: 1, ear: 1}); Object.assign(m, {lid: .6, tip: -4})
  let was = 0; for (const [to, n, hold, much] of [[.34, 4, 2, 1], [.68, 4, 2, 1.3], [1, 5, 3, 1.7]]) {
    me.onSound?.(to < 1 ? "coils" : "claws"); H.jerk(much); a.how = 1.15; if (was) { splits(me, ...H.wrist, 5, .8); me.onFeel?.("tap") }
    for (let i = 1; i <= n + hold; i++) { const k = i > n ? to : lerp(was, to, out(i / n)); a.how = 1.15 - .2 * part(i, [0, n]); show(k, flap(wound(H, k, o), .5 * Math.sin(t * 1.3), .5 * Math.sin(t * 1.3 - 1))); s.beast.pose.nod += 16 * Math.sin(t * 1.7); s.beast.pose.jaw = k < .15 ? .5 : k === 1 ? 1 : .7 + .3 * Math.sin(t); yield 1 }
    was = to }
  a.out = 0; return H
}
// The other way: the turns run up his arm, the wings close about the stone, and it's the ring again. from: how far down it still is
export function* tightens(me, H, o = {}) {
  const {s} = me, {a} = H, {left: l} = s; let t = 0; const show = (k, p) => { H.put(); s.armL.tail = turnsAt(k); s.beast = {pose: p, x: OX, y: OY, under: false, t, id: s.stone.turn ? null : (o.name || "tight") + "-" + t}; t++ }
  me.stop("stone"); s.stone.turn = 0; lit(me, 1, .3, 1, .4, .3); a.what = "cramp"; a.out = 1; me.onSound?.("coils"); const n = 17; for (let i = 0; i <= n; i++) { const k = 1 - soft(i / n); a.how = lerp(.6, 1.1, i / n); show(k, flap(wound(H, k, o), .4 * k * Math.sin(i * 1.2), .4 * k * Math.sin(i * 1.2 - 1))); if (i === 5 || i === 11) { H.jerk(1 - .4 * i / n); me.onFeel?.("tap") } if (i > 11) lit(me, ...[1, .3, 1, .4, .3].map(v => v * (n - i) / 5)); yield 1 }
  s.beast = null; s.armL.tail = 0; lit(me, 0, 0, 0, 0, 0); s.band = {lit: 1, crack: 3}; H.jerk(1.2); me.onSound?.("ring"); splits(me, ...H.ring, 5, 1); Object.assign(l, {jaw: .2, lid: .5, ear: .4}); for (let i = 0; i < 5; i++) { H.put(); s.band.lit = 1 - .1 * i; yield 1 } a.out = 0; return H
}
