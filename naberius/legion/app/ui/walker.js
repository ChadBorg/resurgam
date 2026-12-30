// Naberius on his feet at the back of the room: what walks through the cave. He goes to the left here; the other way round he's turned over. 0,0 is the ground under his weight.
import {MAT as M, Sheet, zoomed, grain} from "./paint.js"
import {side, middle, ringAt, arm as arm_} from "./naberius.js"
import {figure, sleeved, leg, bones} from "./stand.js"
import {yoke, back} from "./body.js"
import {carried, vee} from "./tome.js"
import {three} from "./heads.js"
import {arms, sleeves, shaded} from "./turned.js"
import {cloth} from "./wrist.js"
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
  paw(s, [x, y - 3.6], A, hang, dark)
  leg(s, [[...H, 10], [mix(H[0], N[0], .58), mix(H[1], N[1], .58), 9.6], [...N, 8], [mix(N[0], A[0], .5) - .6, mix(N[1], A[1], .46), 6.8], [A[0], A[1] + 1.4, 6.4]], 2 + dark * .3, dark)
}
// The claws of a foot that goes to the side. F: where it stands, A: its ankle
function paw(s, F, A, hang, dark) {
  const toe = (a, b, w = 2.6) => { const c = Math.cos(-hang * 1.05), n = Math.sin(-hang * 1.05), r = (p, q) => [F[0] + p * c - q * n, F[1] + p * n + q * c], tip = r(a, b), m = r(a * .55, b * .3 - 1.6); s.line([F, m, tip], [3.4, w + .4, w], M.claw, {lift: dark}); s.line([tip, r(a * 1.3, b + (hang ? 1.4 : .8))], [w * .85, 1], M.nose, {lift: 1.8 + dark}) }
  s.group(() => { s.line([[A[0], A[1] - 2], [mix(A[0], F[0], .7), mix(A[1], F[1], .7)], F], [4.8, 3.8, 4.6], M.claw, {lift: dark - .4, tone: (a, b) => (b % 3 === 0 ? -1.4 : 0)}); toe(6, 2.8, 2); toe(-11, 1.4); toe(-9, 4.6); toe(-3.4, 5.2) }, M.rim, -1.2 + dark)
}
// On both feet. The further he's turned, the closer they stand behind one another
// mid: he turns over, see evens() in stand.js; then neither foot is further out than the other one
const stands = (s, a, mid = 0) => { const k = Math.max(.16, Math.cos(a * 1.1)), m = 6 * Math.sin(a), e = (u, v) => mix(u, (u + v) / 2, mid), X = x => x * k - m, w = (way, to) => way.map(([x, y, r], i) => [X(e(x, -to[i][0])), e(y, to[i][1]), e(r, to[i][2])]), L = [[-7, -62, 9.4], [-10, -47, 9.2], [-13, -34, 8], [-13, -26, 6.8], [-13, -17, 7]], R = [[7, -62, 9.4], [12, -47, 9.8], [16, -35, 9], [16, -26, 7], [16, -16, 7]]; bones(s, X(e(-13, -16)), X(e(-15, -17)), e(1, 3), [[-11, 1], [-6, 3.8], [1, 4], [8, 1]]); bones(s, X(e(16, 13)), X(e(17, 15)), e(3, 1), [[-10, 2], [-4, 4.6], [3, 4], [10, .6]]); leg(s, w(L, R), e(1.5, 2.6)); leg(s, w(R, L), e(2.6, 1.5)) }
// ---- from standing to walking, and back. Nobody heavy walks off in one moment (looked up in films of men in long coats, 1896 and 1939): first he goes back onto the foot that stays, and the other one gets light; it's lifted, and set down where he wants to go; then all of him goes over it, and only then he walks.
// And when he stops, his weight runs on over the foot in front, the other one comes after it, he sinks back, and the coat is still swinging when he already stands
// turn, lean, down: as everywhere, down is how far he sinks. ahead: how far his middle is from where it was when he stood, or when his last step was over. lead, near: his feet, from his middle: [x, how high, 0 as he stands .. 1 as he walks, how far it has rolled]
// stir: the coat, see figure(): it stays behind when he goes, and goes on when he stops. arm: how far the arms swing. lag: so far his heads are ahead of his shoulders, or behind them. n: how many pictures it stands. step: that's when a foot comes down
export const OUT = [
  {turn: .32, lean: -.8, down: .6, ahead: -1.8, lead: [-14.4, 0, 0, 0], near: [8.6, 0, 0, 0], stir: [-.6, -.6, -.6], arm: 0, lag: .3, n: 3},
  {turn: .4, lean: -1.8, down: 1.4, ahead: -4.4, lead: [-17, 0, 0, 0], near: [5.8, 0, 0, 0], stir: [-1.4, -1.2, -1.4], arm: .1, lag: .5, n: 3},
  {turn: .46, lean: -2.4, down: 2, ahead: -6, lead: [-18.6, 1, .15, 0], near: [4.2, 0, 0, 0], stir: [-.8, 0, .6], arm: .1, lag: .4, n: 4},
  {turn: .52, lean: -2.2, down: 1.4, ahead: -4.4, lead: [-18.2, 3.2, .5, 0], near: [5.5, 0, 0, 0], stir: [-1.4, .2, 1], arm: .1, lag: 0, n: 3},
  {turn: .58, lean: -1.6, down: .7, ahead: -1.4, lead: [-20, 3.6, .8, 0], near: [8.4, 0, .1, 0], stir: [-3, 1, 2], arm: -.05, lag: -.4, n: 3},
  {turn: .63, lean: -.6, down: .8, ahead: 2.4, lead: [-20.7, .4, 1, 0], near: [12.2, 0, .25, .2], stir: [-5, 2, 4], arm: -.2, lag: -.8, n: 3, step: true},
  {turn: .69, lean: .8, down: 1.4, ahead: 6.6, lead: [-16.5, 0, 1, .1], near: [16.4, 0, .8, .9], stir: [-6, 2.4, 4], arm: -.4, lag: -.6, n: 3}]
export const HALT = [
  {turn: .7, lean: 2.8, down: 2, ahead: 2.2, lead: [-15.3, 0, 1, .2], near: [17.2, .6, 1, 1], stir: [-6.4, 1.4, 1], arm: -.4, lag: 0, n: 3},
  {turn: .65, lean: 2.8, down: 2.6, ahead: 3.4, lead: [-14.1, 0, .8, .2], near: [13, 3.2, .6, .6], stir: [-6, 0, -2], arm: -.2, lag: .3, n: 3},
  {turn: .58, lean: 1.8, down: 1.8, ahead: 4, lead: [-13.5, .8, .4, 0], near: [10.2, .4, .1, 0], stir: [-4.4, -2, -4], arm: .2, lag: .6, n: 3, step: true},
  {turn: .49, lean: .6, down: .6, ahead: 3.6, lead: [-13.5, 0, 0, 0], near: [10.1, 0, 0, 0], stir: [-2, -2, -3], arm: .25, lag: .3, n: 4},
  {turn: .39, lean: .1, down: .2, ahead: 3.6, lead: [-13, 0, 0, 0], near: [11, 0, 0, 0], stir: [.6, .6, 1], arm: .1, lag: 0, n: 4}]
export const POSES = [null, ...OUT, ...HALT], AHEAD = [5.6, 3.6]          // so far his middle gets while he sets out, and while he stops, at his full size
// All that is drawn for steps that go straight to the side. When they're shorter, sx, his feet land nearer, and then his middle goes less far too: [ahead, lead, near, how much of the walk there is in it already]
const SHORT = [...[0, 0, .1].map(k => [0, 0, 0, k]), [0, -1.5, 0, .35], [0, -8.2, 0, .6], [2.7, -12.2, 2.7, .85], [7.5, -7.4, 7.5, 1], [4.2, -4.2, 10.6, 1], [7.2, -1.3, 4.3, .7], [8.5, 0, 0, .3], [8.5, 0, 0, 0], [8.5, 0, 0, 0]]
// sy: steps that go partly towards us as well, see strides(). low: so much nearer to us he is then himself, so that the foot he stands on stays where it is
export function pose(set, sx = 1, sy = 0) {
  const p = POSES[set], e = 1 - Math.abs(sx); if (!p || !e && !sy) return p; const [m, l, r, k] = SHORT[set - 1], less = ([x, ...more], v) => [x - e * v, ...more], lead = less(p.lead, l), near = less(p.near, r)
  return {...p, turn: p.turn - .5 * e * k, lean: p.lean - 3.4 * e * k, ahead: p.ahead - e * m, lead, near, low: sy * (set > OUT.length ? 17.5 - 8.5 * e + lead[0] * lead[2] : near[0] * near[2])}
}
// So far he gets, to the side and towards us, while he sets out, or while he stops
export const gets = (halt, sx = 1, sy = 0) => { const e = 1 - Math.abs(sx); return halt ? [AHEAD[1] - 8.5 * e, sy * (17.5 - 8.5 * e)] : [AHEAD[0] - 6.4 * e, sy * (15.4 - 6.4 * e)] }
const STOOD = [[-13, -15, 1, [[-11, 1], [-6, 3.8], [1, 4], [8, 1]], [[-7, -62, 9.4], [-10, -47, 9.2], [-13, -34, 8], [-13, -26, 6.8], [-13, -17, 7]], 1.5, -1.5, 2], [16, 17, 3, [[-10, 2], [-4, 4.6], [3, 4], [10, .6]], [[7, -62, 9.4], [12, -47, 9.8], [16, -35, 9], [16, -26, 7], [16, -16, 7]], 2.6, 0, 1]], HALFWAY = [[-11, 1.2], [-8, 4], [-2.4, 4.8], [7, 1.8]]
// One leg between the two: the one he stands on and the one he walks with, as far as the foot has gone from the one to the other
function between(s, [x, high, k, roll], [at, top, low, toes, way, light, dark, hx], a, down, sy = 0) {
  const up = high + x * sy * k, c = Math.max(.16, Math.cos(a * 1.1)), m = 6 * Math.sin(a), X = v => v * c - m, go = x - X(at), A = [x + mix(7, -1.4, roll), -up - 18.6 - 1.4 * roll], H = [hx, -62 + down * .5], N = [mix(hx, A[0], .6) - 5.4, mix(H[1], A[1], .64)], walks = [[...H, 10], [mix(H[0], N[0], .58), mix(H[1], N[1], .58), 9.6], [...N, 8], [mix(N[0], A[0], .5) - .6, mix(N[1], A[1], .46), 6.8], [A[0], A[1] + 1.4, 6.4]]
  const legs = way.map(([u, v, w], i) => { const b = walks[i]; return [mix(X(u) + go * [0, .4, .8, 1, 1][i], b[0], k), mix(v - up * [0, .3, .7, 1, 1][i], b[1], k), mix(w, b[2], k)] }), y = mix(low, 0, k) - up
  if (k > .7) paw(s, [x, y - 3.6], A, 0, dark * k); else bones(s, legs[4][0], x + (X(top) - X(at)) * (1 - k), y, k > .3 ? HALFWAY : toes); leg(s, legs, mix(light, 2 + dark * .3, k), k > .3 ? dark * k : 0)
}
// The hand ahead hangs, when it has nothing to do
const HANGS = {elbow: [47, -50], wrist: [46, -34], what: "hang"}
// The free hand, while the other one holds the open book: it comes up, takes a leaf by its corner, carries it over and lets go
const LEAF = [null, {elbow: [49, -53], wrist: [51, -44], what: "lift", kind: "hangs"}, {elbow: [51, -54], wrist: [45, -52], what: "lift", kind: "leans"}, {elbow: [52, -55], wrist: [38, -59], what: "pinch", kind: "leans"}, {elbow: [52, -56], wrist: [35, -66], what: "pinch", kind: "leans"}, {elbow: [52, -58], wrist: [30, -76], what: "pinch", kind: "leans"}, {elbow: [51, -59], wrist: [19, -76], what: "pinch", kind: "leans"}]
// Before the candles: what a hand does there. 1 it comes up, 2 it's at the wax, 3 it has a drop of it, 4 he holds that before his snout, 5 he wets two claws, 6 at the wick, 7 at the lower candle, 8 and 9 the hand ahead gets warm, the fingers open and closer, 10 and 11 the other one. 12 to 14 the hand with the ring opens the way back: up, a fist, and down
const push = "push"
export const TENDS = [null, {elbow: [48, -52], wrist: [55, -42], what: "lift"}, {elbow: [42, -51], wrist: [47, -43], what: push, loose: .6}, {elbow: [43, -51], wrist: [51, -43], what: push, loose: 2.2}, {elbow: [53, -54], wrist: [56, -62], what: "edge"}, {elbow: [54, -56], wrist: [51, -66], what: "edge"}, {elbow: [44, -52], wrist: [47, -53], what: push, loose: 1}, {elbow: [40, -51], wrist: [41, -48], what: push, loose: 1},
  {elbow: [51, -55], wrist: [55, -62], what: push, loose: .5}, {elbow: [51, -55], wrist: [55, -61], what: push, loose: 1.6}, {elbow: [56, -53], wrist: [70, -66], what: push}, {elbow: [56, -53], wrist: [70, -65], what: push, loose: 1.3},
  {elbow: [57, -62], wrist: [62, -78], what: "cramp", how: 1.2}, {elbow: [60, -72], wrist: [66, -96], what: "cramp", how: 2}, {elbow: [58, -57], wrist: [70, -45], what: "cramp", how: 2, roll: 172, kind: "leans"}, {elbow: [54, -56], wrist: [72, -62], what: "cramp", how: .9, roll: 62}]
const SH = [41, -78], about = ([x, y], deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); return [SH[0] + (x - SH[0]) * c - (y - SH[1]) * n, SH[1] + (x - SH[0]) * n + (y - SH[1]) * c] }
// Naberius on his feet at the back of the room: the very same body as before his chair, seen from a little further away.
// t: where he is in his round of two steps, 0 to 1. null: he stands. turn: how far his body is turned to where he goes, 0 he looks straight at us, 1.4 we see him from the side
// arm: what the arm on our side does: "swing", "tome" his own book hangs from it, "small" one out of the shelf, "read" it only hangs, and the other hand holds that one open.
// does: what the hand ahead is doing, also: the other one, see TENDS. up: how far the open book has come up before him, wide: how far it's open, leaf: one is going over
// set: he's between standing and walking, which one of POSES
// mid: he's just turning over to the other side, 1 is straight from the front, see evens() in stand.js
// round: his heads are already on their way to where he turns, see heads.js
// tip, near, far: how his heads are held, the one that goes ahead, the one in the middle, the one that looks back
// The body alone, without arms and heads, and the open book: that's most of the work, and the same for everything he does with them. half: only one of these, for whoever draws beforehand, see makes() in about.js
const bodies = new Map()
export const body = (o, size, make) => { const key = size + JSON.stringify(o); let s = bodies.get(key); if (s) bodies.delete(key); else { s = zoomed(size, () => make(o)); if (bodies.size > 60) bodies.delete(bodies.keys().next().value) } bodies.set(key, s); return s }
export const PLAIN = {t: null, turn: null, arm: "swing", tip: 0, near: 0, far: 0, look: 0, jaw: 0, lid: 0, nlid: 0, ear: 0, breath: 0, leaf: 0, n: 0, down: 0, wide: 1, up: 1, sway: 0, size: K, sx: 1, sy: 0, round: 0, takes: 0, does: 0, also: 0, set: 0, mid: 0}
export function walker({t = null, turn = null, arm = "swing", tip = 0, near = 0, far = 0, look = 0, jaw = 0, lid = 0, nlid = 0, ear = 0, breath = 0, leaf = 0, n = 0, down = 0, wide = 1, up = 1, sway = 0, size = K, sx = 1, sy = 0, round = 0, takes = 0, does = 0, also = 0, set = 0, mid = 0, half = false} = {}) {
  const P = pose(set, sx), goes = t != null, w = goes ? t : 0, a = P ? P.turn : turn ?? (goes ? .22 + .5 * Math.abs(sx) : .3), bob = goes ? 1.7 * Math.cos(w * 2 * TAU - .7) : P ? P.down : 0, b = breath - bob, late = goes ? Math.sin(w * 2 * TAU - 1.9) : 0, twice = goes ? Math.sin(w * TAU - 1.2) : 0, ahead = goes ? Math.sin(w * TAU + .4) : P ? P.arm : 0, lean = goes ? 3.4 * Math.abs(sx) + 1.4 * Math.cos(w * TAU + .6) : P ? P.lean : 0          // he leans to where he goes, and over the foot he stands on
  // rings: where a ring on his hand would be, if nothing of him hides it: on the one ahead, on the other one
  const rings = {}, marks = (k, r, x, flip) => { const X = Math.round((x + (flip ? r.x : -r.x) - lean) * size), Y = Math.round((U + r.y) * size), was = []; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const n = ((Y + j + s.oy) * s.w + X + i + s.ox) * 4; was.push([n, s.data[n], s.data[n + 3]]) } rings[k] = {at: [X, Y], was} }
  const wears = !half, s = new Sheet(184, 196, 96, 180), place = (p, x, y, flip, still) => into(s, p, Math.round((x - (still ? 0 : lean)) * size), Math.round(y * size), flip), U = -24, reads = arm === "read", closer = 39 * (1 - Math.cos(a)), swings = (o, deg, x, y, flip, more) => {
    const E = about(o.elbow, deg), W = about(o.wrist, deg), way = [W[0] - E[0], W[1] - E[1]]; place(sleeved({kind: o.kind || o.what === "hang" || o.what === "case" ? "hangs" : "reach", elbow: o.elbow, wrist: cloth(o), b, deg}), x, y, flip); more?.(W); return () => { place(arm_({elbow: E, wrist: W, what: o.what, loose: o.loose, how: o.how, roll: o.roll, way}), x, U, flip); if (wears) marks(flip ? "ahead" : "near", ringAt({...o, wrist: W}), x, flip) } }
  const trunk = () => body({b, a, lean, w, sx, sy, goes, sway, tome: arm === "tome", ...(P && {set}), ...(mid && {mid})}, size, () => figure({breath: b, turn: a || .001, lean, mid, stir: goes ? [-3 + 3.6 * late, 2.6 * twice, 6 * twice + 3 * late] : P ? P.stir : [sway, sway, sway], drop: arm === "tome" ? 2 : 0, legs: s => { if (goes) { const wide = 9 * (1 - Math.abs(sx)); strides(s, w + .5, [2 - wide, -62 - b * .5], -1.5 * Math.abs(sx), sx, sy, -wide); strides(s, w, [1 + wide, -62 - b * .5], 0, sx, sy, wide) } else if (P) { between(s, P.lead, STOOD[0], a, P.down, sy); between(s, P.near, STOOD[1], a, P.down, sy) } else stands(s, a, mid) }})); const leaves = () => body({vee: true, n, wide, leaf}, size, () => vee({n, wide, turning: leaf, plain: true})); if (half) return half === "book" ? leaves() : trunk()
  zoomed(size, () => {
    // turned to the side his arms are others than from the front, see turned.js: a hand has its place, and the rest follows
    const turnedArms = turn != null && !goes && !P && !mid && !reads && !takes && does < 12 && (a > .7 || a >= .5 && (does || also)) ? arms({a, b, does: TENDS[does]?.wrist, also: TENDS[also]?.wrist, carries: arm !== "swing"}) : null
    const bent = ([S, E, W], o, left, flip, more) => { sleeves(s, size, U, [S, E, cloth({what: o.what, elbow: E, wrist: W})], left, {across: !left && W[0] < E[0] - 8}); more?.(W); const d = flip ? -1 : 1, w = {...o, elbow: [d * E[0], E[1]], wrist: [d * W[0], W[1]]}; return () => { place(arm_({elbow: w.elbow, wrist: w.wrist, what: o.what, loose: o.loose, way: [w.wrist[0] - w.elbow[0], W[1] - E[1]]}), 0, U, flip); if (wears) marks(flip ? "ahead" : "near", ringAt(w), 0, flip) } }
    // the arm ahead goes out from behind his chest
    const L = TENDS[does] || HANGS, over = turnedArms && does && a < .8, far_ = () => bent(turnedArms[0], L, true, true); let out = reads || over ? null : turnedArms ? far_() : swings(L, goes || P ? -9 * ahead : 0, closer, U, true); if (turnedArms && also > 9) shaded(s, size, U, turnedArms[1]); if (out && !does) out()
    place(trunk(), 0, 0, false, true); if (over) out = far_()
    // the arm on our side
    const book = arm === "tome" || arm === "small", x = -closer - 2.4 * Math.sin(a) - (!goes && a > 1.2 ? 9 : 0), holds = (X, Y) => { if (arm === "tome") place(carried({k: 1, lean: -2 - Math.round(2 * ahead), under: false}), X, U + Y + 8); if (arm === "small") place(taken(), X, U + Y + 19) }; const free = turnedArms ? (also ? bent(turnedArms[1], TENDS[also], false, true) : null) : LEAF[takes] ? swings(LEAF[takes], 0, x, U + 1.4, false) : also ? swings(TENDS[also], 0, closer + 17, U + 1.4, true) : null; if (!free && turnedArms) bent(turnedArms[1], {what: book ? "case" : "hang"}, false, false, W => holds(...W))(); else if (!free) swings(book ? {elbow: [47, -50], wrist: [43, -36], what: "case"} : {elbow: [48, -50], wrist: [46, -34], what: "hang"}, goes || P ? (book ? 3 : 10) * ahead : 0, x, U + (a > .5 ? 1.4 : 0), false, W => holds(x + W[0], W[1]))()
    const hand = reads && {elbow: [51, -48], wrist: [23 + 9 * (1 - up), -42 + 9 * (1 - up)], what: "under"}; if (hand) place(back({...hand, wrist: cloth(hand), b}), 0, U, true)          // the hand under the open book, as when he sits
    place(yoke({breath: Math.round(b), bare: true}), -7 * Math.sin(a), U)
    // his heads, as they always are
    const H = -b, S = Math.sin(a) + (P ? P.lag / 6 : 0); if (round) three((p, x, y, flip) => place(p, x - 7 * S, U + y + H, flip), round, {tip: near}); else { const his = {tip: Math.round(tip), look, jaw, lid, ear}, other = {tip: Math.round(4 + far), look: 0, lid: .5, low: .24}, swap = arm === "read"; place(side(swap ? other : his), -17 - 6 * S, U - 92 + H, false); place(side(swap ? his : other), 17 - 13 * S, U - 93 + H, true); place(middle({tip: near, lid: nlid, down, read: down > .5 ? 1 : 0}), -6 * S, U - 84 + H, false) }
    if (hand) { const p = arm_(hand); place(p, 0, U, true); place(leaves(), -hand.wrist[0] + 13, U + hand.wrist[1] - 9); place(p.front, 0, U, true) } free?.()
    if (out && does) out()
  })
  // hem: from where to where his coat reaches just above the floor, see drags()
  const low = Math.round(-11 * size) + s.oy, hem = [s.w, 0]; for (let y = low; y < low + 3; y++) for (let x = 0; x < s.w; x++) if (s.has(x, y)) { hem[0] = Math.min(hem[0], x - s.ox); hem[1] = Math.max(hem[1], x - s.ox) }
  for (const k in rings) { const {at, was} = rings[k]; if (was.filter(([i, m, l]) => s.data[i] === m && s.data[i + 3] === l).length < 6) delete rings[k]; else rings[k] = at } s.more = {...rings, hem}; return s
}
// Something small stands on the floor, and he walks over it: there the coat's back hangs down to the floor, so nobody sees it look out between his feet. It's for whatever is behind him to be laid under, and before what he walks over.
// at: where that is, from his middle, wide: half as wide as it is, hem: see above. The tatters belong to the coat, so they go with him
export const drags = (at, wide, [from, to], size = 1) => {
  const s = new Sheet(2 * wide + 34, 24, wide + 17 - at, 16), up = Math.round(-13 * size), all = Math.max(0, Math.min(1, 1 + (at + wide - from) / 4, 1 + (to - at + wide) / 4))          // all: as soon as it's out from under him the coat hangs as always
  for (let x = Math.max(from + 1, at - wide - 16); x <= Math.min(to - 1, at + wide + 16); x++) { const k = all * Math.max(0, Math.min(1, (wide + 16 - Math.abs(x - at)) / 13)), n = ((x % 7) + 7) % 7, end = Math.round(mix(-9, 4, k * k * (3 - 2 * k)) - Math.max(0, 3 - Math.min(x - from, to - x)) * 1.4 - [0, 1, 2, 3, 2, 1, 0][n] * (k < 1 ? 1 : .5) - 1.4 * grain(Math.floor(x / 7), 5)); for (let y = up; y <= end; y++) s.put(x + s.ox, y + s.oy, M.lining, 0, 0, (((x % 9) + 9) % 9 < 3 ? -3.6 : -2.4) - (y > end - 1 ? 1.4 : 0)) }
  return s
}
// A book out of the shelf, shut: its back to us, two ribs, and a little of its leaves
export const taken = () => { const s = new Sheet(24, 30, 12, 15); s.group(() => { s.poly([[-6, -12], [5, -13], [6, 11], [-5, 12]], M.coat, {puff: 3, lift: .4}); s.poly([[5, -12], [8.4, -11], [9, 9.6], [6, 10.6]], M.stick, {flat: true, lift: -.8}); for (const y of [-8, 7]) s.line([[-6, y], [5.6, y - .6]], 1.2, M.gold, {lift: -.4}) }); return s }
