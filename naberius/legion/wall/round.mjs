// round.mjs: the breakthrough as one piece, from the third big blow to the wall that has closed again. T: seconds since the blow
import {POSE, between, body, joint, tipsOf, PULL, HOLE, clamp, rnd, picture} from "./scene.mjs"; import {add, turn, unit} from "./arm.mjs"; import {LEAD} from "./fall.mjs"; import {glow, ease, key, slack, shove, flutter, FPS} from "./swing.mjs"
export {LEAD} from "./fall.mjs"
const none = POSE.before.tied.map(([t]) => [t, 0]), lerp = (a, b, u) => a + (b - a) * u, at = (T, list) => { let v = list[0][1]; for (let i = 1; i < list.length; i++) { const [t1, v1, how = ease] = list[i], t0 = list[i - 1][0]; if (T >= t1) v = v1; else { if (T > t0) v = lerp(list[i - 1][1], v1, how((T - t0) / (t1 - t0))); break } } return v }
const snap = u => 1 - (1 - u) ** 3, tears = u => u * u
export const P = {free: {...POSE.before, tied: none}}
P.strike = body({...P.free, wrist: add(POSE.before.wrist, [-13, -38, 0]), curl: [[-.4, .55, .05], [-.6, .62, .35], [-.62, .7, .5], [-.62, .75, .5]]})
P.raise = body({...P.strike, wrist: add(P.strike.wrist, [20, -8, 26]), f: turn(P.strike.f, [0, 0, 1], .25), curl: [[-.75, .3, .1], [-.75, .4, .3], [-.7, .5, .3], [-.7, .55, .4]]})
// when what happens
export const WHEN = {raise: 1.95, strike: 2.3, rips: [3.05, 3.6, 4.2], held: 4.55, digs: [4.95, 5.78, 6.75], drain: 5.4, cord: 6.2, tight: 7.25, tugs: [7.75, 8.4, 9.1], snap: 10.17, rim: 10.32, gone: 10.77, still: 11.22, mend: 12.3, end: 23.4}
const W = WHEN, FROM = tipsOf(P.strike)
const QUICK = [[-LEAD, 1.1], ...W.digs.map(t => [t - .05, t + .4]), [W.strike - .06, W.strike + .3], [W.rips[0] - .05, W.rips[2] + .35], [W.cord - .05, W.tight + .3], [W.tugs[0] - .05, W.tugs[0] + .45], [W.tugs[1] - .05, W.tugs[1] + .5], [W.tugs[2] - .05, W.tugs[2] + .45], [W.snap - .05, W.snap + .3], [W.gone - .05, W.still + .1]]
export const paced = T => QUICK.some(([a, b]) => T >= a && T < b) ? T : Math.floor(T * 12 + 1e-6) / 12, eased = T => T < .4 ? T : Math.floor(T * 12 + 1e-6) / 12
export const ripped = T => at(T, [[W.rips[0], 0], [W.rips[0] + .14, .3, snap], [W.rips[1], .35], [W.rips[1] + .16, .66, snap], [W.rips[2], .71], [W.rips[2] + .2, 1, snap]])
// it's stuck and won't have it: the claws bite deeper by a dot or two, the forearm tightens, then it lies still again and gathers itself
const digs = T => W.digs.reduce((m, t) => m + at(T, [[t - .02, 0], [t + .1, 1, snap], [t + .3, .6], [t + .62, 0]]), 0), bites = (p, k) => ({...p, slim: (p.slim ?? .92) * (1 + .09 * k), wrist: add(p.wrist, [-2.6 * k, 1.6 * k, -2 * k]), curl: p.curl.map((c, i) => [c[0] + (i ? .05 : .03) * k, c[1] + .11 * k, c[2] + .06 * k])})
export function state(T) {
  // before the blow: a growl, the mortar runs, the stones stand out, the first one slides from under the papers
  if (T < 0) { const k = clamp((T + .6) / .5); return {M: 3, heat: at(T, [[-LEAD, REST[3]], [-.04, .3]]), apart: 1, jolt: [0, 0], open: 1, push: 2.6, fall: T, red: .45 * clamp((T + .34) / .3), papers: Array.from({length: 6}, (_, n) => n === 3 || n === 4 ? {lift: .85 * k || undefined, sway: 1.6 * k * Math.sin(T * 17 + n)} : {sway: .9 * k * Math.sin(T * 13 + n * 2)}), dust: [[T + .5, 7, 37, .15]]} }
  const f = Math.floor(T * FPS + 1e-6), S = {M: 3, open: 1, fall: T, stuck: clamp((T - .1) / .22)}
  if (T < W.raise) { const go = key([-1, .3, .68, .95, 1.07, 1.05, 1.02, 1], f), open = key([0, 0, .06, .3, .72, 1.08, 1.12, 1.05, 1], f), alive = .4 * clamp((T - .6) / .6), grip = clamp((T - 1.05) / .5), p = between(POSE.inside, POSE.burst, go, {curl: open}); S.kind = "burst"; S.pose = go < 0 ? null : joint({...p, wrist: [p.wrist[0] - 5 * ease(grip) + .7 * alive * Math.sin(T * 5.1), p.wrist[1] + 2 * ease(grip) + .6 * alive * Math.sin(T * 3.7 + 1), p.wrist[2] + 5 * ease(grip)], curl: p.curl.map((c, i) => c.map((v, j) => v + alive * .035 * Math.sin(T * 6 + i * 1.7 + j) + (j === 1 ? .3 : .12) * ease(clamp(grip * 1.4 - i * .12))))}); P.last = S.pose }
  else if (T < W.strike) { const u = (T - W.raise) / (W.strike - W.raise); S.kind = u < .3 ? "burst" : "rip"; S.pose = u < .72 ? between(P.last ?? POSE.burst, P.raise, ease(u / .72)) : between(P.raise, P.strike, ((u - .72) / .28) ** 2) }
  else if (T < W.cord + .4) { const q = ripped(T), strain = T > W.rips[0] && T < W.held ? Math.sin(T * 12) * .35 : Math.sin(T * 4.4) * .4; S.kind = "rip"; S.sunk = 1; S.pose = between(P.strike, P.free, q); S.pose = joint({...S.pose, wrist: add(S.pose.wrist, [strain * .6, strain, 0])}) }
  S.papers = flutter(T, 8, .95); S.heat = glow(T, 1, .34, .9); S.apart = key(slack.huge, f); S.jolt = key(shove.huge, f); S.push = 2.6; S.red = Math.max(.25, Math.min(1, .5 + .25 * f) * Math.exp(-Math.max(0, T - .35) / 1.6)); if (T < 1.8) S.loose = T; S.dust = [[T, 22, 37, .25], [T - .55, 12, 41, .2]]; S.chips = []
  if (T >= W.strike) { S.from = FROM; S.tips = tipsOf(S.pose ?? P.free); S.ripped = ripped(T) > .6; const g = [[W.strike, 4], [W.rips[0] + .05, 4], [W.rips[1] + .05, 4], [W.rips[2] + .05, 5]]; g.forEach(([t0, n], k) => { if (T >= t0 && T < t0 + .7) S.tips.forEach(([x, y], m) => S.chips.push([T - t0, x, y, 3 + m + k * 7, n])) }); const near = g.filter(([t0]) => T >= t0).at(-1); if (near) { const j = key([[2, 1], [1, 1], [1, 0], [0, 0]], Math.floor((T - near[0]) * FPS)); if (T - near[0] < .3) S.jolt = j; S.dust.push([T - near[0], 14, 50 + g.indexOf(near), .5]); const w = flutter(T - near[0], 3); S.papers = S.papers.map((p, k) => ({sway: (p.sway ?? 0) + (w[k].sway ?? 0), lift: p.lift})) } }
  if (T >= 0) for (const k of [3, 4]) if (!S.regrow) S.papers[k] = {bare: true}
  if (T >= W.drain) later(T, S)
  if (T >= W.digs[0] - .02 && T < W.tight && S.pose) { S.pose = body(bites(S.pose, digs(T))); W.digs.forEach((t0, n) => { if (T >= t0 && T < t0 + .7) S.tips.forEach(([x, y], m) => { if (y < 170 && m !== n) S.chips.push([T - t0, x, y, 90 + m + n * 5, 1]) }) }) }
  return S
}
// how strongly his power pulls at the arm: how many dots it's dragged towards the hole
const drags = T => at(T, [[W.tight, 0], [W.tight + .1, 3, snap], [W.tight + .3, 1], [W.tugs[0], 1], [W.tugs[0] + .12, 6, snap], [W.tugs[0] + .5, 3], [W.tugs[1], 3], [W.tugs[1] + .14, 13, snap], [W.tugs[1] + .6, 11]])
const D = POSE.before.tied, GONE = body({...POSE.gone})
// at the edge of the hole it digs in once more; then the fingers are pulled through after the hand, close together
export const CLUTCH = body({...POSE.torn, wrist: add([HOLE[0], HOLE[1] + 4, 44], PULL, -8), f: turn([-PULL[0], -PULL[1], .12], [0, 0, 1], -.12), spread: 1.9, curl: [[-.5, .85, .3], [-.3, .45, .1], [-.55, .95, .45], [-.55, 1, .45]]}), THROUGH = body({...POSE.torn, wrist: [213, 90, -14], elbow: [232, 78, -140], f: unit([-.5, .2, .84]), u: [-.15, -.8, .55], spread: 1.25, aside: [0, 0, 0, 0], curl: [[-.35, .5, .3], [-.2, .3, .1], [-.3, .6, .3], [-.3, .6, .3]], thumb: [.2, .4, .3], thumbOut: 1}), IN = body({...THROUGH, wrist: [213, 88, -190], elbow: [222, 78, -317], spread: 1.1})
// where the claws that still hold slide over the stone: in hops, each a little off the one before, none as long as its neighbour
const HOPS = {2: [[0, 13, 0], [15, 8, 3], [25, 9, -1]], 3: [[0, 9, 0], [12, 10, -3]]}, trails = run => Object.entries(HOPS).flatMap(([n, l]) => l.map(([from, long, off]) => { const [x, y] = tipsOf(P.free)[n], end = Math.min(run, from + long); return [[x + PULL[0] * end - PULL[1] * off, y + PULL[1] * end + PULL[0] * off], end - from, +n] }).filter(t => t[1] > 2))
function later(T, S) {
  const u = clamp((T - W.drain) / .95), R = 262 * (1 - u), dist = (x, y) => Math.hypot(x - HOLE[0], (y - HOLE[1]) * 1.15); S.apart = 1; S.jolt = [0, 0]; S.dust = S.dust.filter(d => d[0] < 2)
  // the glow leaves the cracks: the farthest go out first, what runs towards the hole is brighter for that moment
  if (T < W.mend) { S.heat = .42; S.flow = (x, y) => { const d = dist(x, y); return u >= 1 ? .22 : d < R - 18 ? 1 : d < R + 6 ? 1.45 : .22 + .78 * clamp((R + 34 - d) / 34) } ; S.dim = lerp(1, .72, ease(u)); S.red = .25 * (1 - u) }
  if (T >= W.cord && T < W.still) { const g = T - W.cord; S.cord = {grow: at(T, [[W.cord, 0], [W.cord + .16, .4, snap], [W.cord + .28, .4], [W.cord + .52, .6], [W.cord + .72, .8], [W.cord + .92, 1]]), whip: g < 1.2 ? 9 * Math.exp(-3.2 * g) * Math.cos(g * 15) : 1.6 * Math.exp(-6 * Math.max(0, T - W.snap)) * Math.sin(T * 30) * (T > W.snap ? 1 : 0), sag: at(T, [[W.cord, 9], [W.tight - .05, 7], [W.tight + .08, 0, snap], [W.tugs[0] - .1, 3], [W.tugs[0] + .1, -1, snap], [W.tugs[1] - .1, 3], [W.tugs[1] + .1, -2, snap], [W.tugs[2] - .1, 2], [W.tugs[2] + .1, -1, snap]])} }
  const tied = m => D.map(([t, much]) => [t, much * m]), bite = at(T, [[W.tight - .02, .12], [W.tight + .1, 1.12, snap], [W.tight + .35, .95], [W.tugs[0], .95], [W.tugs[0] + .1, 1.1, snap], [W.tugs[1], 1]]), shakes = T > W.tight ? Math.sin(T * 10) * .4 : T > W.cord + .4 ? Math.sin(T * 9) * .3 : 0
  if (T >= W.cord + .4 && T < W.tugs[2]) { const d = drags(T); S.kind = T > W.tight ? "tied" : "rip"; S.sunk = 1; S.pose = {...P.free, tied: tied(bite)}; const hurt = clamp((T - W.tight) / .1); S.pose = body({...S.pose, wrist: add(add(P.free.wrist, PULL, d), [shakes * .5, shakes, 0]), curl: P.free.curl.map((c, i) => c.map((v, j) => v - (i ? 1 : -.6) * (j < 2 ? .022 : .01) * d + hurt * .02 * Math.sin(T * 13 + i * 2 + j)))}); S.bleed = T > W.tight + .1 ? true : undefined
    S.tips = tipsOf(P.free); S.tug = trails(Math.max(0, drags(T) - 6) * .9) }
  if (T >= W.tugs[2] && T < W.still) { const from = P.pulled ??= body({...P.free, tied: D, wrist: add(P.free.wrist, PULL, 11)}); S.kind = "tied"; S.sinks = T >= W.gone; S.torn = 1; S.claw = 1; S.bleed = T - W.tugs[2]; S.tips = tipsOf(P.free); const t = T - W.tugs[2]
    let p = t < .17 ? between(from, POSE.torn, [.5, .85, 1.1, 1.05][Math.floor(t * FPS)] ?? 1) : POSE.torn; const w = Math.sin(T * 9) * .6; if (T < W.rim) p = {...p, wrist: add(p.wrist, [w * .6 + at(T, [[W.tugs[2] + .3, 0], [W.snap - .1, 4], [W.snap, 4]]), w, 0])}
    if (T >= W.snap) { S.sinew = 0; p = between(POSE.torn, CLUTCH, snap(clamp((T - W.snap) / .16))); if (T > W.rim) p = {...p, wrist: add(p.wrist, [Math.sin(T * 10) * .6, Math.sin(T * 9) * .5, 0])} }
    if (T >= W.gone) { const n = Math.floor((T - W.gone) * FPS + 1e-6); p = n < 4 ? between(CLUTCH, THROUGH, [.22, .6, .9, 1][n]) : between(THROUGH, IN, [.18, .36, .56, .78, 1][n - 4] ?? 1) } S.pose = joint(p)
    // the claws that still hold leave their last trail, up to the edge of the hole
S.tug = trails(at(T, [[W.tugs[2], 7], [W.tugs[2] + .13, 34, snap]])); if (T >= W.gone + .37) S.pose = null }
  if (T >= W.still - .1 && T < W.mend + 5.5) { S.claw = 1; S.sinew = 0; S.tips = tipsOf(P.free); S.tug = T < W.mend + 2.4 ? trails(34 * clamp((W.mend + 2.4 - T) / 1.2)) : []; S.bleed = Math.max(.01, T < W.mend + .5 ? 3 : 3 - (T - W.mend - .5) * 2); S.left = 1 }
  for (const [t0, many] of [[W.tight, 8], [W.tugs[0], 9], [W.tugs[1], 16], [W.tugs[2], 24], [W.snap, 8], [W.gone, 14]]) if (T >= t0) { const x = T - t0; if (x < .7) { S.dust.push([x, many, 70 + many, .5]); if (t0 >= W.tugs[1]) S.tips.forEach(([a, b], m) => { if (t0 === W.gone || t0 === W.snap) { if (m < 2) S.chips.push([x, HOLE[0] - 34 + m * 9, HOLE[1] - 12 + m * 40, 30 + m, 8]) } else S.chips.push([x, a, b, 60 + m + many, 4]) }) } if (x < .3) S.jolt = key(t0 === W.tugs[2] ? [[2, -1], [2, 0], [1, 0], [0, 0]] : [[1, 0], [1, 0], [0, 0]], Math.floor(x * FPS + 1e-6)) }
  const w = flutter(T - (T >= W.gone ? W.gone : T >= W.tugs[2] ? W.tugs[2] : W.tight), 3.5); S.papers = S.papers.map((p, k) => ({...p, sway: (p.sway ?? 0) + (w[k].sway ?? 0)}))
  if (T >= W.mend - .4) heals(T - W.mend, S)
}
function heals(h, S) {
  S.falls = Math.max(0, h + .4); S.apart = at(h, [[.2, 1], [2.6, 0]]); S.push = 2.6 * S.apart; S.jolt = h > .2 && h < 2.6 && Math.floor(h * 12) % 5 === 0 ? [Math.floor(h * 2) % 2 ? 1 : -1, 0] : [0, 0]; if (h > .2) S.dust = [[h - .2, 16, 81, .3], [h - 1.3, 14, 82, .3]]; S.red = 0; S.mend = h; S.stuck = h < .6 ? 1 : 0; S.lets = Math.max(0, h)
  const back = clamp((h - 6.6) / 1.5), dist = (x, y) => Math.hypot(x - HOLE[0], (y - HOLE[1]) * 1.15); S.heat = .42; S.flow = () => .16; S.dim = lerp(.72, 1, ease(clamp((h - 5.4) / 1.2)))
  // the cracks come back over the whole wall, from the hole outwards, glow up once and go on glowing low
  S.turns = 275 * back; S.heat1 = REST[1] + .34 * clamp((h - 6.6) / .5) * Math.exp(-Math.max(0, h - 8.1) / .9) * clamp((10.8 - h) / .5)
  S.shut = clamp((h - 1.2) / 3.2); S.hang = 1 - ease(clamp((h - 2.4) / 1.4)); S.knit = clamp((h - 3.6) / 2.2); S.swallow = clamp((h - 1.5) / 2.7); if (h > 4.3) S.claw = 0; if (h > 2) S.bleed = undefined
  if (S.shut >= 1) { S.tips = P.tipsLast ??= tipsOf(P.free) }
  const g = h - 6; S.papers = S.papers.map((p, k) => k === 3 || k === 4 ? (h < 6 + (k === 3 ? .5 : 0) ? {bare: true} : g - (k === 3 ? .5 : 0) < 4 ? {grow: (g - (k === 3 ? .5 : 0)) / 4} : {}) : p); S.regrow = 1
}

// ---- before it: light ones, the first big one, the second. Each gives the state of the wall T seconds after it. n: which of the light ones, so that no two are the same
export const REST = {0: 0, 1: .1, 2: .11, 3: .075}
export function light(T, M = 1, n = 0) { const w = 1 + n % 2 * .3, side = n % 2 ? -1 : 1; return {M, heat: glow(T, (M === 1 ? .2 : REST[M] + .16) * w, REST[M], .5), jolt: key(shove.light, Math.floor(T * FPS + 1e-6)).map((v, i) => i ? v : v * side), papers: flutter(T, 1.6 * w), dust: [[T, 3 + n % 3, 11 + n * 6, .2 + .1 * (n % 2)]]} }
export function big(T, M) { const f = Math.floor(T * FPS + 1e-6), two = M === 3; return {M, heat: glow(T, two ? 1 : .98, REST[M], two ? 1.3 : 1.15), apart: key(two ? slack.huge : slack.big, f), jolt: key(shove.big, f), papers: flutter(T, two ? 8 : 7, two ? .8 : .6), dust: [[T, two ? 34 : 30, two ? 31 : 23, 1], [T - .5, two ? 10 : 7, 29, .3]]} }
