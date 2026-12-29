// Naberius on his feet at the back of the room: what walks through the cave. He goes to the left here; the other way round he's turned over. 0,0 is the ground under his weight.
import {MAT as M, Sheet, zoomed} from "./paint.js"
import {side, middle, ringAt, arm as arm_} from "./naberius.js"
import {figure, sleeved, leg, bones} from "./stand.js"
import {yoke, back} from "./body.js"
import {carried, vee} from "./tome.js"
import {three} from "./heads.js"
export const K = .82, PACE_OUT = 54                         // how large he is back there, and how far one full round of two steps carries him, in points of the picture
const TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k, wrap = t => (t % 1 + 1) % 1
// One picture laid into another
export const into = (to, p, x, y, flip) => to.lay(p, x, y, flip)
// One foot in the round of a step. t: 0 it comes down in front, .5 it leaves the ground behind, then it swings through. x, y of the foot, how far it has rolled, how much the toes hang
const STRIDE = PACE_OUT / K / 2                              // so far a foot that stands moves back under him
function foot(t) {
  t = wrap(t); if (t < .5) { const k = t / .5; return {x: STRIDE * (k - .53), y: 0, roll: k, hang: 0} }
  const k = (t - .5) / .5, e = k * k * (3 - 2 * k); return {x: STRIDE * (.47 - e), y: -8.6 * Math.sin(Math.PI * Math.min(1, k * 1.06)) ** .8, roll: 1 - k, hang: k < .8 ? 1 - .5 * k : (1 - k) * 2}
}
// One leg in the round of a step, the same leg he stands on: a thigh, a knee that goes ahead, fur with a gold band, and below it bare claws
function strides(s, t, [hx, hy], dark, sx = 1, sy = 0, apart = 0) {          // sx, sy: how much of a step goes to the side, and how much towards us. apart: from the front his feet are beside each other
  const {x: far, y: high, roll, hang} = foot(t), x = far * sx + apart, y = high - far * sy, A = [x + (mix(7, -1.4, roll) + 5 * hang) * (.25 + .75 * Math.abs(sx)), y - 18.6 - 1.4 * roll], H = [hx, hy], N = [mix(hx, A[0], .6) - (5.4 + 3 * hang) * Math.abs(sx) + apart * .2, mix(hy, A[1], .64)]
  const F = [x, y - 3.6], toe = (a, b, w = 2.6) => { const c = Math.cos(-hang * 1.05), n = Math.sin(-hang * 1.05), r = (p, q) => [F[0] + p * c - q * n, F[1] + p * n + q * c], tip = r(a, b), m = r(a * .55, b * .3 - 1.6); s.line([F, m, tip], [3.4, w + .4, w], M.claw, {lift: dark}); s.line([tip, r(a * 1.3, b + (hang ? 1.4 : .8))], [w * .85, 1], M.nose, {lift: 1.8 + dark}) }
  s.group(() => { s.line([[A[0], A[1] - 2], [mix(A[0], F[0], .7), mix(A[1], F[1], .7)], F], [4.8, 3.8, 4.6], M.claw, {lift: dark - .4, tone: (a, b) => (b % 3 === 0 ? -1.4 : 0)}); toe(6, 2.8, 2); toe(-11, 1.4); toe(-9, 4.6); toe(-3.4, 5.2) }, M.rim, -1.2 + dark)
  leg(s, [[...H, 10], [mix(H[0], N[0], .58), mix(H[1], N[1], .58), 9.6], [...N, 8], [mix(N[0], A[0], .5) - .6, mix(N[1], A[1], .46), 6.8], [A[0], A[1] + 1.4, 6.4]], 2 + dark * .3, dark)
}
// On both feet. The further he's turned, the closer they stand behind one another
const stands = (s, a) => { const k = Math.max(.16, Math.cos(a * 1.1)), m = 6 * Math.sin(a), X = x => x * k - m, w = way => way.map(([x, y, r]) => [X(x), y, r]); bones(s, X(-13), X(-15), 1, [[-11, 1], [-6, 3.8], [1, 4], [8, 1]]); bones(s, X(16), X(17), 3, [[-10, 2], [-4, 4.6], [3, 4], [10, .6]]); leg(s, w([[-7, -62, 9.4], [-10, -47, 9.2], [-13, -34, 8], [-13, -26, 6.8], [-13, -17, 7]]), 1.5); leg(s, w([[7, -62, 9.4], [12, -47, 9.8], [16, -35, 9], [16, -26, 7], [16, -16, 7]]), 2.6) }
// The hand ahead hangs, when it has nothing to do
const HANGS = {elbow: [47, -50], wrist: [46, -34], what: "hang"}
// The free hand, while the other one holds the open book: it comes up, takes a leaf by its corner, carries it over and lets go
const LEAF = [null, {elbow: [49, -53], wrist: [51, -44], what: "lift", kind: "hangs"}, {elbow: [51, -54], wrist: [45, -52], what: "lift", kind: "leans"}, {elbow: [52, -55], wrist: [38, -59], what: "pinch", kind: "leans"}, {elbow: [52, -56], wrist: [35, -66], what: "pinch", kind: "leans"}, {elbow: [52, -58], wrist: [30, -76], what: "pinch", kind: "leans"}, {elbow: [51, -59], wrist: [19, -76], what: "pinch", kind: "leans"}]
// Before the candles: what a hand does there. 1 it comes up, 2 it's at the wax, 3 it has a drop of it, 4 he holds that before his snout, 5 he wets two claws, 6 at the wick, 7 at the lower candle, 8 and 9 the hand ahead gets warm, the fingers open and closer, 10 and 11 the other one. 12 to 14 the hand with the ring opens the way back: up, a fist, and down
const push = "push"
export const TENDS = [null, {elbow: [48, -52], wrist: [55, -42], what: "lift"}, {elbow: [42, -51], wrist: [47, -43], what: push, loose: .6}, {elbow: [43, -51], wrist: [51, -43], what: push, loose: 2.2}, {elbow: [53, -54], wrist: [56, -62], what: "edge"}, {elbow: [54, -56], wrist: [51, -66], what: "edge"}, {elbow: [44, -52], wrist: [47, -53], what: push, loose: 1}, {elbow: [40, -51], wrist: [41, -48], what: push, loose: 1},
  {elbow: [51, -55], wrist: [55, -68], what: push}, {elbow: [51, -55], wrist: [55, -67], what: push, loose: 1.3}, {elbow: [56, -53], wrist: [70, -66], what: push}, {elbow: [56, -53], wrist: [70, -65], what: push, loose: 1.3},
  {elbow: [57, -62], wrist: [62, -78], what: "cramp", how: 1.2}, {elbow: [60, -72], wrist: [66, -96], what: "cramp", how: 2}, {elbow: [58, -57], wrist: [70, -45], what: "cramp", how: 2, roll: 172, kind: "leans"}, {elbow: [54, -56], wrist: [72, -62], what: "cramp", how: .9, roll: 62}]
const SH = [41, -78], about = ([x, y], deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); return [SH[0] + (x - SH[0]) * c - (y - SH[1]) * n, SH[1] + (x - SH[0]) * n + (y - SH[1]) * c] }
// Naberius on his feet at the back of the room: the very same body as before his chair, seen from a little further away.
// t: where he is in his round of two steps, 0 to 1. null: he stands. turn: how far his body is turned to where he goes, 0 he looks straight at us, 1.4 we see him from the side
// arm: what the arm on our side does: "swing", "tome" his own book hangs from it, "small" one out of the shelf, "read" it only hangs, and the other hand holds that one open.
// does: what the hand ahead is doing, also: the other one, see TENDS. up: how far the open book has come up before him, wide: how far it's open, leaf: one is going over
// round: his heads are already on their way to where he turns, see heads.js
// tip, near, far: how his heads are held, the one that goes ahead, the one in the middle, the one that looks back
// The body alone, without arms and heads, and the open book: that's most of the work, and the same for everything he does with them. half: only one of these, for whoever draws beforehand, see makes() in about.js
const bodies = new Map()
export const body = (o, size, make) => { const key = size + JSON.stringify(o); let s = bodies.get(key); if (s) bodies.delete(key); else { s = zoomed(size, () => make(o)); if (bodies.size > 60) bodies.delete(bodies.keys().next().value) } bodies.set(key, s); return s }
export const PLAIN = {t: null, turn: null, arm: "swing", tip: 0, near: 0, far: 0, look: 0, jaw: 0, lid: 0, nlid: 0, ear: 0, breath: 0, leaf: 0, n: 0, down: 0, wide: 1, up: 1, sway: 0, size: K, sx: 1, sy: 0, round: 0, takes: 0, does: 0, also: 0}
export function walker({t = null, turn = null, arm = "swing", tip = 0, near = 0, far = 0, look = 0, jaw = 0, lid = 0, nlid = 0, ear = 0, breath = 0, leaf = 0, n = 0, down = 0, wide = 1, up = 1, sway = 0, size = K, sx = 1, sy = 0, round = 0, takes = 0, does = 0, also = 0, half = false} = {}) {
  const goes = t != null, w = goes ? t : 0, a = turn ?? (goes ? .22 + .5 * Math.abs(sx) : .3), bob = goes ? 1.7 * Math.cos(w * 2 * TAU - .7) : 0, b = breath - bob, late = goes ? Math.sin(w * 2 * TAU - 1.9) : 0, twice = goes ? Math.sin(w * TAU - 1.2) : 0, ahead = goes ? Math.sin(w * TAU + .4) : 0, lean = goes ? 3.4 * Math.abs(sx) + 1.4 * Math.cos(w * TAU + .6) : 0          // he leans to where he goes, and over the foot he stands on
  // rings: where a ring on his hand would be, if nothing of him hides it: on the one ahead, on the other one
  const rings = {}, marks = (k, r, x, flip) => { const X = Math.round((x + (flip ? r.x : -r.x) - lean) * size), Y = Math.round((U + r.y) * size), was = []; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const n = ((Y + j + s.oy) * s.w + X + i + s.ox) * 4; was.push([n, s.data[n], s.data[n + 3]]) } rings[k] = {at: [X, Y], was} }
  const wears = !half, s = new Sheet(184, 196, 96, 180), place = (p, x, y, flip, still) => into(s, p, Math.round((x - (still ? 0 : lean)) * size), Math.round(y * size), flip), U = -24, reads = arm === "read", closer = 39 * (1 - Math.cos(a)), swings = (o, deg, x, y, flip, more) => {
    const E = about(o.elbow, deg), W = about(o.wrist, deg), way = [W[0] - E[0], W[1] - E[1]]; place(sleeved({kind: o.kind || o.what === "hang" || o.what === "case" ? "hangs" : "reach", elbow: o.elbow, wrist: o.wrist, b, deg}), x, y, flip); more?.(W); return () => { place(arm_({elbow: E, wrist: W, what: o.what, loose: o.loose, how: o.how, roll: o.roll, way}), x, U, flip); if (wears) marks(flip ? "ahead" : "near", ringAt({...o, wrist: W}), x, flip) } }
  const trunk = () => body({b, a, lean, w, sx, sy, goes, sway, tome: arm === "tome"}, size, () => figure({breath: b, turn: a || .001, lean, stir: goes ? [-3 + 3.6 * late, 2.6 * twice, 6 * twice + 3 * late] : [sway, sway, sway], drop: arm === "tome" ? 2 : 0, legs: s => { if (goes) { const wide = 9 * (1 - Math.abs(sx)); strides(s, w + .5, [2 - wide, -62 - b * .5], -1.5 * Math.abs(sx), sx, sy, -wide); strides(s, w, [1 + wide, -62 - b * .5], 0, sx, sy, wide) } else stands(s, a) }})); const leaves = () => body({vee: true, n, wide, leaf}, size, () => vee({n, wide, turning: leaf, plain: true})); if (half) return half === "book" ? leaves() : trunk()
  zoomed(size, () => {
    // the arm ahead goes out from behind his chest
    const L = TENDS[does] || HANGS, out = reads ? null : swings(L, goes ? -9 * ahead : 0, closer, U, true); if (out && !does) out()
    place(trunk(), 0, 0, false, true)
    // the arm on our side
    const book = arm === "tome" || arm === "small", x = -closer - 2.4 * Math.sin(a) - (!goes && a > 1.2 ? 9 : 0); const free = LEAF[takes] ? swings(LEAF[takes], 0, x, U + 1.4, false) : also ? swings(TENDS[also], 0, closer + 17, U + 1.4, true) : null; if (!free) swings(book ? {elbow: [47, -50], wrist: [43, -36], what: "case"} : {elbow: [48, -50], wrist: [46, -34], what: "hang"}, goes ? (book ? 3 : 10) * ahead : 0, x, U + (a > .5 ? 1.4 : 0), false, W => { if (arm === "tome") place(carried({k: 1, lean: -2 - Math.round(2 * ahead), under: false}), x + W[0], U + W[1] + 8); if (arm === "small") place(taken(), x + W[0], U + W[1] + 19) })()
    const hand = reads && {elbow: [51, -48], wrist: [23 + 9 * (1 - up), -42 + 9 * (1 - up)], what: "under"}; if (hand) place(back({...hand, b}), 0, U, true)          // the hand under the open book, as when he sits
    place(yoke({breath: Math.round(b), bare: true}), -7 * Math.sin(a), U)
    // his heads, as they always are
    const H = -b, S = Math.sin(a); if (round) three((p, x, y, flip) => place(p, x - 7 * S, U + y + H, flip), round, {tip: near}); else { const his = {tip: Math.round(tip), look, jaw, lid, ear}, other = {tip: Math.round(4 + far), look: 0, lid: .5, low: .24}, swap = arm === "read"; place(side(swap ? other : his), -17 - 6 * S, U - 92 + H, false); place(side(swap ? his : other), 17 - 13 * S, U - 93 + H, true); place(middle({tip: near, lid: nlid, down, read: down > .5 ? 1 : 0}), -6 * S, U - 84 + H, false) }
    if (hand) { const p = arm_(hand); place(p, 0, U, true); place(leaves(), -hand.wrist[0] + 13, U + hand.wrist[1] - 9); place(p.front, 0, U, true) } free?.()
    if (out && does) out()
  })
  for (const k in rings) { const {at, was} = rings[k]; if (was.filter(([i, m, l]) => s.data[i] === m && s.data[i + 3] === l).length < 6) delete rings[k]; else rings[k] = at } s.more = rings; return s
}
// A book out of the shelf, shut: its back to us, two ribs, and a little of its leaves
export const taken = () => { const s = new Sheet(24, 30, 12, 15); s.group(() => { s.poly([[-6, -12], [5, -13], [6, 11], [-5, 12]], M.coat, {puff: 3, lift: .4}); s.poly([[5, -12], [8.4, -11], [9, 9.6], [6, 10.6]], M.stick, {flat: true, lift: -.8}); for (const y of [-8, 7]) s.line([[-6, y], [5.6, y - .6]], 1.2, M.gold, {lift: -.4}) }); return s }
