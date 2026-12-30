// The dead bat goes into the gun: what lies there twitches, rises, turns, and every piece finds its place and locks in with a blow, like a puzzle: the two claws at the mouth, the backbone on the barrel, the jaw round the drum, the five fingers of its wing back over his wrist. Then tendons pull tight over the joints, flesh is squeezed into the gaps, and its blood runs in last and holds it all. The gun itself stays what it is, one sees it the whole time.
// The pieces: remains.js. Where the scene goes on: glove.js
import {ease, lerp, clamp} from "./play.js"
import {thread, bead, place, pond, splat, SPLAT} from "./wretch.js"
import {CX, GY} from "./scene.js"
import {piece, flesh, NAMES} from "./remains.js"
import {FIST} from "./smith.js"
import {SHOT, hand, inked, inks} from "./pest.js"
import {Sheet} from "./paint.js"
const R = Math.PI / 180, seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1), near = (v, n) => Math.round(v * n) / n, mid = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), turn = (a, b, k) => a + ((b - a + 540) % 360 - 180) * k
// Where each sits, in the gun's own numbers (smith.js, "slim"): x, y, how far it's turned (clockwise as one sees it), how far it's bent, which side is up, before or behind his hand
export const SITS = {clawN: [2, .5, 190, .6, 1, 1], clawF: [2, 8.5, 170, .6, -1, 1], spine: [-1, -2.6, 0, 0, 1, 1], jaw: [17, 10.5, -4, 0, 1, 1], finger0: [49, 7, -6, .12, 1, 1], finger1: [50, 11.5, 10, .12, 1, 1], finger2: [50, 16.5, 26, .12, 1, 1], finger3: [49, 19, 44, .1, 1, 0], finger4: [47, 22, 62, .1, 1, 0]}
// Where it lies on the boards when the blood is quiet: x, y, turned, bent. 0, 0 is the middle under his chair
export const LIES = {clawN: [-60, 4, 200, 0], clawF: [-112, -14, 30, 0], spine: [-104, -4, -8, .25], jaw: [-74, -2, 172, .5], finger0: [-96, 6, -14, .1], finger1: [-52, 10, 160, .1], finger2: [-86, 12, 8, .15], finger3: [-44, 2, 200, .1], finger4: [-66, 14, 20, .1]}
// Up: when it leaves the boards. Locks: when it's in. Before it goes in it hangs out there, turned as it will sit, so that one sees it fits. open: how far it's bent then, and it closes as it bites
const UPS = {clawN: 3, clawF: 5, spine: 6, jaw: 8, finger0: 9, finger1: 11, finger2: 12, finger3: 10, finger4: 13}, LOCKS = {clawN: 17, clawF: 20, spine: 27, jaw: 34, finger0: 41, finger4: 44, finger1: 46, finger3: 48, finger2: 50}
const OUT = {clawN: [-20, -15], clawF: [-22, 9], spine: [-12, -23], jaw: [-6, 21], finger0: [9, -12], finger1: [27, -5], finger2: [27, 9], finger3: [12, 22], finger4: [-12, 25]}, OPEN = {clawN: 0, clawF: 0, spine: .3, jaw: 1, finger0: 0, finger1: 0, finger2: 0, finger3: 0, finger4: 0}
export const TENDONS = 52, FLESH = 58, BLOOD = 63, LONG = 76
const RISE = 11, SNAP = 4
// One piece at picture t: where its root is, how it's turned and bent. seat: where that would be on the gun
const flies = (n, t, g, calm) => {
  const [x, y, d, b, side] = SITS[n], [X, Y] = g.at([x - FIST[0], y - FIST[1]]), D = d + g.aim, [cx, cy] = place([x - FIST[0], y - FIST[1]], calm), F = d + calm.aim, [lx, ly, ld, lb] = LIES[n], up = UPS[n], lock = LOCKS[n], i = NAMES.indexOf(n)
  if (t >= lock) return {at: [X, Y], deg: D, bend: b, side, in: true}
  const [ox, oy] = OUT[n], sway = [1.6 * Math.sin(t * .5 + i * 2), 1.6 * Math.cos(t * .42 + i)], H = [cx + ox + sway[0], cy + oy + sway[1]]
  if (t < up) { const j = Math.max(0, Math.sin(t * 2.1 + i)) * seg(t, 0, 3); return {at: [lx + (i % 2 ? j : -j), ly - j], deg: ld + 6 * j * (i % 2 ? 1 : -1), bend: lb, side} }
  const k = ease.both(seg(t, up, up + RISE)), s = ease.in(seg(t, lock - SNAP, lock)), P = mid([lx, ly], H, k); P[1] -= 9 * Math.sin(Math.PI * k)
  return {at: mid(P, [X, Y], s), deg: turn(turn(ld, F + 11 * Math.sin(t * .3 + i), k), D, s), bend: lerp(lerp(lb, OPEN[n], k), b, s * s), side}
}
const sheet = (draw, own) => { const s = new Sheet(260, 240, 130, 210); draw(hand(s, SHOT), s); return inked(s, own) }
// ---- what holds it all: drawn in the gun's own numbers. Tendons: from where to where, over which joint, and when each pulls tight. Pale, with a dark line under it, and where it holds on it spreads
const SINEW = inks({S1: "6a3a42", S2: "a87672", H1: "4a0d16", H2: "7a1722", H3: "a8303a"})
//   muscle: a strap that pulls tight between two holds, thick in its middle, with fibres along it, and at both ends it runs out into sinew
const strap = (h, way, w, u) => { const n = way.length - 1, W = way.map((_, i) => 1.2 + (w - 1.2) * Math.sin(Math.PI * Math.min(1, .12 + .76 * i / n)) * (u === 0 ? .8 : 1)); for (let i = 0; i < n; i++) h.l("K", [way[i], way[i + 1]], W[i] + 2, 0, W[i + 1] + 2); for (let i = 0; i < n; i++) { h.l("H1", [way[i], way[i + 1]], W[i], 0, W[i + 1]); h.l("H2", [[way[i][0], way[i][1] - W[i] * .22], [way[i + 1][0], way[i + 1][1] - W[i + 1] * .22]], W[i] * .5, 0, W[i + 1] * .5) } const a = Math.floor(n * .3), b = Math.ceil(n * .7); h.l("H3", way.slice(a, b + 1).map(([x, y]) => [x, y - w * .3]), 1, 0, 1); for (const l of [way.slice(0, 2), way.slice(-2)]) h.l("S2", l, 1, 0, 1) }
const cord = (h, way) => { h.l("K", way, 3, 0, 3); h.l("S1", way, 1.6, 0, 1.6); h.l("S2", way.map(([x, y]) => [x, y - .4]), 1, 0, 1) }
const along = (way, n = 10) => { const m = way.length - 1, at = (i, d) => way[clamp(i, 0, m)][d]; return Array.from({length: n + 1}, (_, q) => { const u = q / n * m, i = Math.min(m - 1, Math.floor(u)), k = u - i; return [0, 1].map(d => .5 * (2 * at(i, d) + (at(i + 1, d) - at(i - 1, d)) * k + (2 * at(i - 1, d) - 5 * at(i, d) + 4 * at(i + 1, d) - at(i + 2, d)) * k * k + (3 * at(i, d) - at(i - 1, d) - 3 * at(i + 1, d) + at(i + 2, d)) * k ** 3)) }) }
// each: from where over what to where, how thick (0: only sinew), when it's tight
const OVER = [[[[3, 10], [10, 10.8], [17, 10.4]], 3.4, 52], [[[27, 0], [32, 3.6], [40, 5.4], [49, 9]], 3.4, 55], [[[48.6, 6.6], [53.6, 11], [54, 17], [48, 23.4]], 0, 57]], PULLS = OVER.map(q => q[2])
const binds = (t, aim) => { const s = new Sheet(220, 160, 110, 80), h = hand(s, SHOT, [0, 0], 1, aim)
  for (const [i, [way, w, at]] of OVER.entries()) { const u = t - at; if (u < -9) continue; const slack = u < 0 ? 5 + 2.4 * Math.sin(t * 1.3 + i) : u === 0 ? -1.2 : u === 1 ? .7 : 0, n = way.length - 1, P = along(way.map(([x, y], j) => [x - FIST[0] + (j && j < n && u < 0 ? 1.4 * Math.sin(t + j) : 0), y - FIST[1] + (j && j < n ? slack : 0)])), Q = P.slice(0, Math.max(3, Math.ceil((u < 0 ? clamp((u + 9) / 7, 0, 1) : 1) * 10) + 1)); if (w && u >= -2) strap(h, Q, w, u); else cord(h, Q) }
  return inked(s, SINEW) }
// Its flesh: which lump, from where on the boards, which gap it's squeezed into, and when. The first is its heart, and beats on in there
const LUMPS = [[0, [-84, 4], [10, 9.6], 50, .5], [1, [-70, 8], [38, 5], 53, .5], [2, [-98, 8], [50, 13], 59, .62]]
// Its blood, the last: it comes to stand in every joint, from the mouth to his wrist, dark in the seams between them, and drips. x, y, how wide, from which part of the time on
const POOLS = [[4.4, 1.6, 3, 0], [4, 7.6, 3, .06], [14, 1.8, 3, .16], [24.6, 1.6, 3, .28], [17.6, 11.4, 4, .34], [31, 11.6, 3, .44], [49.4, 8.6, 5, .6], [50.6, 15.6, 4, .7], [48, 22, 4, .8]], SEAMS = [[[4, 1.6], [15, 1.8], 0], [[15, 1.8], [25, 1.8], .16], [[18, 12.4], [31, 12.4], .34], [[49.4, 9], [50.6, 16], .6], [[50.6, 16], [48, 22], .7]], DRIPS = [[4, 9, 6, .1], [23.6, 14.6, 8, .4], [48, 24, 7, .82]]
const glue = (k, t, aim) => { const s = new Sheet(220, 160, 110, 80), h = hand(s, SHOT, [0, 0], 1, aim), d = hand(s, SHOT, [0, 0], 1, 0), G = ([x, y]) => [x - FIST[0], y - FIST[1]], c = Math.cos(aim * R), n = Math.sin(aim * R), on = (a, long) => clamp((k - a) / long, 0, 1)
  for (const [a, b, at] of SEAMS) { const e = on(at, .16); if (e) h.l("B0", [G(a), G(mid(a, b, e))], 1, 0, 1) }
  for (const [x, y, w, at] of POOLS) { const e = on(at, .1); if (!e) continue; const [a, b] = G([x, y]); h.l("B0", [[a - w * .5 * e, b + .6], [a + w * .5 * e, b + .6]], 1.4, 0, 1.4); h.l("B1", [[a - w * .5 * e, b], [a + w * .5 * e, b]], 1.4, 0, 1.4); if (e === 1) h.l("B2", [[a - .6, b - .4], [a + .2, b - .4]], 1, 0, 1) }
  for (const [i, [x, y, l, at]] of DRIPS.entries()) { const e = l * on(at, .16) + (k === 1 ? (t + 5 * i) % 9 / 9 : 0); if (e < 1) continue; const [a, b] = G([x, y]), X = a * c - b * n, Y = a * n + b * c; d.l("B1", [[X, Y], [X, Y + e]], 1, 0, 1); d.l("B1", [[X, Y + e], [X, Y + e + 1]], 1.8, 0) }
  return inked(s) }
//   on its way up: two threads that wind round each other, a heavy drop goes first
const strings = (h, a, b, side, from, to, t, i) => { for (const q of [0, 1]) { const f = clamp(from + .1 * q, 0, 1), e = clamp(to - .12 * q, 0, 1); if (e - f < .05) continue; const W = Array.from({length: 9}, (_, j) => { const u = f + (e - f) * j / 8, w = Math.sin(Math.PI * u), v = u * 7 - t * .34 + q * 2.6 + i; return [lerp(a[0], b[0], u) + side[0] * w + 5 * w * Math.sin(v), lerp(a[1], b[1], u) + side[1] * w + 3 * w * Math.cos(v)] }); if (!q) h.l("B0", W, 2.6, 3, 2); thread(h, W, q ? 2 : 2.8, t + 7 * q); if (to < 1) { const [x, y] = W.at(-1), [v, w] = W.at(-2); bead(h, [x, y], q ? 2 : 2.8, Math.atan2(y - w, x - v) / R, t) } } }
//   where the backbone lies on the barrel it's dark, so that one can tell bone from steel
const under = aim => { const s = new Sheet(220, 160, 110, 80), h = hand(s, SHOT, [0, 0], 1, aim), G = l => l.map(([x, y]) => [x - FIST[0], y - FIST[1]]); h.l("K", G([[2, .8], [26, .8]]), 3.4, 0, 3.4); h.l("H1", G([[4, 1.4], [25, 1.4]]), 1, 0, 1); return inked(s) }
// All that is in at picture t, laid on the gun wherever that is just now. At the end it's all of it, and whoever goes on from here (gloved.js) lays the same. off: pieces that have left again
export const holds = (g, t = LONG - 1, {off = []} = {}) => {
  const aim = near(g.aim, 2), at = ([x, y]) => g.at([x - FIST[0], y - FIST[1]]), is = n => t >= LOCKS[n] && !off.includes(n); if (is("spine")) g.put(g.over, () => under(aim), ...g.grip, `cladunder${aim}`)
  for (const n of NAMES) if (is(n)) { const [x, y, d, b, side, front] = SITS[n], deg = near(d + g.aim, .5), [X, Y] = at([x, y]); g.put(front ? g.over : g.back, () => piece(n, {deg, bend: b, side, wet: 0}), X, Y, `clad${n},${deg},${b},1`) }
  for (const [i, , to, when, size] of LUMPS) if (t >= when) { const [x, y] = at(to), z = near(size + (t === when ? .2 : 0), 20), beat = near(i ? 0 : Math.max(0, Math.sin(t * .8)), 4), d = near(aim, 1); g.put(g.over, () => flesh(i, {deg: d, size: z, beat}), x, y, `cladflesh${i},${d},${z},${beat}`) }
  if (t > PULLS[0] - 9) g.put(g.over, () => binds(t, aim), ...g.grip); if (t >= BLOOD) { const k = near(seg(t, BLOOD, LONG - 3), 24); g.put(g.over, () => glue(k, t, aim), ...g.grip) }
}
export function* clads(me, g) {
  const {s} = me, {left: l, right: r, mid: m} = s, rest = {aim: g.aim, grip: [...g.grip]}; let kick = 0, push = [0, 0], hurt = 0
  const blow = (a, p, h, snd, v = 1) => { kick = a; push = p; hurt = Math.max(hurt, h); me.onSound?.(snd, v); me.onFeel?.(h > .5 ? "thud" : "tap") }
  for (let t = 0; t < LONG; t++) {
    me.t = 1000 + t; kick *= -.55; push = push.map(v => v * .5); hurt = Math.max(0, hurt - .09)
    for (const n of NAMES) if (LOCKS[n] === t) blow({clawN: -5, clawF: -4, spine: -8, jaw: 7}[n] ?? (t % 2 ? 3 : -3), {spine: [0, 4], jaw: [1, -3]}[n] || [t % 2 ? 2 : -1.5, 1], {clawN: .4, clawF: .4, spine: .8, jaw: .7}[n] ?? 1, n === "spine" || n === "jaw" ? "crack" : "latch")
    if (PULLS.includes(t)) blow(t % 2 ? 2 : -3, [1, 0], .8, "coils", .6); for (const [, , , at] of LUMPS) if (t === at) blow(-2, [0, 1], .6, "wet", .7)
    g.aim = rest.aim + kick; g.grip = [rest.grip[0] + push[0], rest.grip[1] + push[1]]
    // it's his hand it happens to: with each blow his heads jerk back from it, an eye shuts, his lips go up. In between he looks at it
    const h = near(ease.both(Math.min(1, hurt)), 8); Object.assign(l, {x: Math.round(5 * h), y: Math.round(-3 * h), tip: Math.round(8 * h), jaw: near(.5 * h, 4), ear: h > .3 ? 1 : .2, lid: h > .6 ? .8 : h > .2 ? .6 : .3}); m.x = Math.round(3 * h); m.look = -1; m.down = .6; m.lid = h > .7 ? .7 : h > .3 ? .5 : .3; r.x = Math.round(2 * h); r.ear = h > .4 ? 1 : .5; r.lid = h > .7 ? .9 : .3; s.chest = h > .5 ? 1 : 0
    // its blood runs back to where it came from: the pool draws together, the shelf gets clean, and what lifts off goes up in strings
    const pool = near(1 - seg(t, 40, 68), 24); if (pool > .04) g.put(g.back, () => pond(pool), -70, 5, "pond" + pool)
    const back = near(1 - seg(t, 4, 60), 40); if (back > 0) g.back.unshift({key: `splat1,${back},0`, make: () => splat(1, back, near(1 - back, 40)), x: SPLAT[0] - CX, y: SPLAT[1] - GY, once: true})
    holds(g, t)
    for (const n of NAMES) if (t < LOCKS[n]) { const p = flies(n, t, g, rest), deg = near(p.deg, .5), bend = near(p.bend, 20)
      if (t > UPS[n] + 3) { const [x, y] = SITS[n], S = g.at([x - FIST[0], y - FIST[1]]), [a, b] = p.at; g.put(g.over, () => sheet(h => thread(h, [0, .33, .66, 1].map(k => [lerp(a, S[0], k), lerp(b, S[1], k)]), 1.6, t))) }
      g.put(g.over, () => piece(n, {deg, bend, side: p.side}), ...p.at, `clad${n},${deg},${bend},0`) }
    for (const [i, from, to, at, size] of LUMPS) if (t < at) { const S = g.at([to[0] - FIST[0], to[1] - FIST[1]]), k = ease.both(seg(t, at - 26, at - 6)), q = ease.in(seg(t, at - 5, at)), H = [S[0] - 14 + 14 * i, S[1] + 24 - 4 * i + 1.4 * Math.sin(t * .5 + i)], P = mid(mid(from, H, k), S, q), z = near(lerp(1, size, q), 20), d = near(40 * Math.sin(t * .16 + i) * (1 - q), 1), beat = near(i ? 0 : Math.max(0, Math.sin(t * .8)), 4); g.put(g.over, () => flesh(i, {deg: d, size: z, beat}), P[0], P[1], `cladflesh${i},${d},${z},${beat}`) }
    if (t > BLOOD - 20 && t < LONG - 5) { const k = seg(t, BLOOD - 20, BLOOD), e = ease.in(seg(t, BLOOD - 2, LONG - 5)); for (const [i, [a, to, side]] of [[[-76, 4], [17, 9], [-16, 0]], [[-100, -82], [3, 4], [0, 8]]].entries()) { const S = g.at([to[0] - FIST[0], to[1] - FIST[1]]); g.put(g.over, () => sheet(h => strings(h, a, S, side, e, k, t, i))) } }
    g.charge = Math.min(5, Math.floor(t / 13)); g.show(); yield 1
  }
}
