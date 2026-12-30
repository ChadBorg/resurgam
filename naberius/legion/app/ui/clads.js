// The dead bat goes into the gun: what lies there twitches, rises on strings of its own blood, and every piece finds its place and locks in with a blow, like a puzzle: two claws at the mouth, the backbone on the barrel, the jaw round the drum, the five fingers of its wing out of one knot at his wrist, back along his arm. Then muscle pulls tight over the joints, its hide is stretched between the wing's bones, and its blood runs in last and holds it all. The gun stays what it is, one sees it the whole time.
// The pieces and how they lie there: remains.js. Where the scene goes on: glove.js
import {ease, lerp, clamp} from "./play.js"
import {thread, bead, clot, place, pond, splat, SPLAT} from "./wretch.js"
import {CX, GY} from "./scene.js"
import {piece, flesh, heap, NAMES, LIES, FLESH, HIDE} from "./remains.js"
import {FIST} from "./smith.js"
import {SHOT, hand, inked, inks} from "./pest.js"
import {Sheet, grain} from "./paint.js"
const R = Math.PI / 180, seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1), near = (v, n) => Math.round(v * n) / n, mid = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), turn = (a, b, k) => a + ((b - a + 540) % 360 - 180) * k, own = ([x, y]) => [x - FIST[0], y - FIST[1]]
// Where each sits, in the gun's own numbers (smith.js, "slim"): x, y, how far it's turned (clockwise as one sees it), how far it's bent, which side is up, before (1) or behind (0) his hand
export const SITS = {clawN: [1, .5, 190, .6, 1, 1], clawF: [1, 8.5, 170, .6, -1, 1], spine: [4, -3, 0, 0, 1, 1], jaw: [17, 10.5, -4, 0, 1, 1], finger0: [49, 8, -6, .12, 1, 1], finger1: [50.4, 11, 11, .12, 1, 1], finger2: [51, 14.4, 28, .12, 1, 1], finger3: [50.4, 17.6, 46, .12, 1, 1], finger4: [49, 20.4, 66, .12, 1, 1]}
// UPS: when it leaves the boards. LOCKS: when it's in. OUT: where it hangs before that, as far from its place, turned as it will sit, so that one sees it fits, and never before one of his three mouths. OPEN: how far it's bent then: it closes as it bites
const UPS = {clawF: 5, clawN: 4, spine: 8, jaw: 12, finger2: 16, finger0: 20, finger4: 22, finger1: 25, finger3: 27}, LOCKS = {clawF: 16, clawN: 20, spine: 27, jaw: 34, finger2: 40, finger0: 43, finger4: 45, finger1: 47, finger3: 49}
const OUT = {clawN: [-20, -13], clawF: [-22, 9], spine: [-24, -17], jaw: [-6, 21], finger0: [17, -3], finger1: [31, 4], finger2: [27, 14], finger3: [14, 23], finger4: [-9, 24]}, OPEN = {spine: .3, jaw: 1}
export const BLOOD = 62, LONG = 76
const RISE = 11, SNAP = 4
// One piece at picture t: where its root is, how it's turned and bent. The gun jerks under the blows, what still hangs there doesn't: calm is where the gun is at rest
export const flies = (n, t, g, calm = g) => {
  const [x, y, d, b, side] = SITS[n], S = g.at(own([x, y])), C = place(own([x, y]), calm), [lx, ly, ld, {bend: lb = 0}] = LIES[n], up = UPS[n], lock = LOCKS[n], i = NAMES.indexOf(n), [ox, oy] = OUT[n]
  const H = [C[0] + ox + 1.6 * Math.sin(t * .5 + i * 2), C[1] + oy + 1.6 * Math.cos(t * .42 + i)], k = ease.both(seg(t, up, up + RISE)), s = ease.in(seg(t, lock - SNAP, lock)), P = mid([lx, ly], H, k); P[1] -= (n === "clawN" ? -8 : 9) * Math.sin(Math.PI * k)
  return {at: mid(P, S, s), deg: turn(turn(ld, d + calm.aim + 8 * Math.sin(t * .3 + i) + (n === "finger0" ? 8 : 0), k), d + g.aim, s), bend: lerp(lerp(lb, OPEN[n] || 0, k), b, s * s), side, tight: Math.max(s, .5 * k)}
}
const sheet = (draw, colours) => { const s = new Sheet(260, 240, 130, 210); draw(hand(s, SHOT), s); return inked(s, colours) }
const gun = (aim, draw, colours) => { const s = new Sheet(220, 160, 110, 80), G = l => l.map(own); draw(hand(s, SHOT, [0, 0], 1, aim), G, s); return inked(s, colours) }
// What pulls it: a string of blood and sinew out of the place where it belongs. It hangs through as long as the piece hangs there, thick at both ends and thin in the middle, and is drawn straight as it goes in
const string = (h, [a, b], [x, y], tight, t, i) => { const d = Math.hypot(x - a, y - b); if (d < 3) return; const slack = (1 - tight) * (5 + d * .16), W = Array.from({length: 7}, (_, j) => { const u = j / 6, q = Math.sin(Math.PI * u); return [lerp(a, x, u) + q * (1 - tight) * 2 * Math.sin(t * .4 + i), lerp(b, y, u) + q * slack] }), w = u => .9 + 2.2 * (2 * u - 1) ** 4 * (i % 2 ? 1 : .7)
  for (let j = 0; j < 6; j++) { h.l("B0", [W[j], W[j + 1]], w(j / 6) + .7, 0, w((j + 1) / 6) + .7); h.l("B1", [W[j], W[j + 1]], w(j / 6), 0, w((j + 1) / 6)) } const u = (t * .045 + i * .37) % 1, j = Math.min(5, Math.floor(u * 6)); clot(h, mid(W[j], W[j + 1], u * 6 - j), 1.3, t * .4 + i) }
// ---- what holds it all, in the gun's own numbers
const MEAT = inks({S1: "6a3a42", S2: "a87672", H1: "2c0810", H2: "4e0f19", H3: "8a222b"})
//   muscle: a strap that pulls tight between two holds, thick in its middle, dark, with one fibre in the light, and at both ends it runs out into sinew
const strap = (h, way, w, u) => { const n = way.length - 1, W = way.map((_, i) => 1.2 + (w - 1.2) * Math.sin(Math.PI * Math.min(1, .12 + .76 * i / n)) * (u === 0 ? .8 : 1)), up = f => way.map(([x, y], i) => [x, y - W[i] * f]); for (let i = 0; i < n; i++) h.l("K", [way[i], way[i + 1]], W[i] + 2.4, 0, W[i + 1] + 2.4); for (let i = 0; i < n; i++) h.l("H1", [way[i], way[i + 1]], W[i], 0, W[i + 1]); for (let i = 0; i < n; i++) h.l("H2", up(.2).slice(i, i + 2), W[i] * .5, 0, W[i + 1] * .5); h.l("H3", up(.3).slice(Math.floor(n * .3), Math.ceil(n * .55) + 1), 1, 0, 1); for (const l of [way.slice(0, 2), way.slice(-2)]) h.l("S2", l, 1, 0, 1) }
const cord = (h, way) => { h.l("K", way, 3, 0, 3); h.l("S1", way, 1.6, 0, 1.6); h.l("S2", way.map(([x, y]) => [x, y - .4]), 1, 0, 1) }
const along = (way, n = 10) => { const m = way.length - 1, at = (i, d) => way[clamp(i, 0, m)][d]; return Array.from({length: n + 1}, (_, q) => { const u = q / n * m, i = Math.min(m - 1, Math.floor(u)), k = u - i; return [0, 1].map(d => .5 * (2 * at(i, d) + (at(i + 1, d) - at(i - 1, d)) * k + (2 * at(i - 1, d) - 5 * at(i, d) + 4 * at(i + 1, d) - at(i + 2, d)) * k * k + (3 * at(i, d) - at(i - 1, d) - 3 * at(i + 1, d) + at(i + 2, d)) * k ** 3)) }) }
//   each: from where over what to where, how thick (0: only sinew), when it's tight. Under the barrel from the lower claw to the jaw, over the back of his hand from the backbone to the knot, and round the knot itself
const OVER = [[[[2, 10.4], [9, 11.2], [17, 11]], 3, 52], [[[30, .6], [35, 3.6], [41, 5.6], [49, 9.4]], 3.4, 55], [[[48, 6.6], [53.4, 10.6], [53.8, 17], [48.4, 22.6]], 0, 57]], PULLS = OVER.map(q => q[2])
const binds = (t, aim) => gun(aim, h => { for (const [i, [way, w, at]] of OVER.entries()) { const u = t - at; if (u < -9) continue; const slack = u < 0 ? 5 + 2.4 * Math.sin(t * 1.3 + i) : u === 0 ? -1.2 : u === 1 ? .7 : 0, n = way.length - 1, P = along(way.map(own).map(([x, y], j) => [x + (j && j < n && u < 0 ? 1.4 * Math.sin(t + j) : 0), y + (j && j < n ? slack : 0)])), Q = P.slice(0, Math.max(3, Math.ceil((u < 0 ? clamp((u + 9) / 7, 0, 1) : 1) * 10) + 1)); if (w && u >= -2) strap(h, Q, w, u); else cord(h, Q) } }, MEAT)
//   the knot of its wing: all five fingers come out of it. It grows with each of them. n: how many are in
const knot = (n, aim) => gun(aim, h => { const k = .6 + .1 * n, f = q => Array.from({length: 12}, (_, i) => { const a = i / 6 * Math.PI, v = 1 + .14 * Math.sin(3 * a + 1); return own([50.4 + 4 * k * q * v * Math.cos(a), 14.4 + 8.6 * k * q * v * Math.sin(a)]) }); h.p("K", f(1.16), 4); h.p("H1", f(.94), 4); h.p("H0", f(.7).map(([x, y]) => [x + .8, y + .8]), 4) }, MEAT)
//   the upper edge of the barrel goes on under the backbone, clear and long, and what juts down from that is behind it
const edge = aim => gun(aim, (h, G) => { h.l("K", G([[3, .8], [22, .8]]), 1.6, 0, 1.6); h.l("F2", G([[3, 2.6], [22, 2.6]]), 1.6, 0, 1.6); h.l("SK", G([[1, 2], [22, 2]]), 1, 0, 1); h.l("SL", G([[3, 2], [8, 2]]), 1, 0, 1) })
// Its flesh: which lump, from where on the boards, which gap it's squeezed into, when, and how small it is in there. The first is its heart
const LUMPS = [[0, FLESH[0], [10, 10], 50, .45], [1, FLESH[1], [39, 5.6], 53, .45], [2, FLESH[2], [50.6, 14.6], 56, .55]], LIFT = 26
// Its hide is torn off the boards, flies up and is stretched over the bones of its wing: what lay there is the skin between them
const SKIN = [36, 53], FLAP = [[50, 8], [57, 5.6], [64, 5.4], [70, 8], [67.4, 11], [70, 17], [65, 18], [65, 25], [59.6, 24], [56.6, 29], [53, 24], [50, 20]], HUES = inks({WG: "26111a", WH: "451a28", H1: "6a1a26"})
const skin = (t, g) => { const k = ease.both(seg(t, SKIN[0], SKIN[1] - 4)), q = ease.in(seg(t, SKIN[1] - 5, SKIN[1])), n = FLAP.length, round = (i, x, y, a, b, turned) => { const v = (i + .5) / n * 2 * Math.PI + 3.6 + turned; return [x + a * Math.cos(v), y + b * Math.sin(v)] }
  const now = FLAP.map((p, i) => { const w = 3 * Math.sin(t * .8 + i * 2.2) * (1 - q) * Math.min(1, 3 * k); return mid(mid(round(i, ...HIDE, 17, 7, 0), round(i, 4, -34, 15, 11, t * .12), k).map(v => v + w), g.at(own(p)), q) }), [x, y] = now.reduce(([a, b], p) => [a + p[0] / n, b + p[1] / n], [0, 0])
  return sheet(h => { h.p("K", now.map(([a, b]) => { const l = Math.hypot(a - x, b - y) || 1; return [a + (a - x) / l * 1.2, b + (b - y) / l * 1.2] }), 0); h.p("WG", now, 0); for (const [a, b] of [[1, 2], [4, 5], [7, 8]]) h.p("WH", [now[0], now[a], now[b], [x, y]], 0); for (const a of [4, 6, 8]) h.l("H1", [now[0], mid(now[0], now[a], .8)], 1, 0, 1) }, HUES) }
// Its blood, the last: it comes to stand in every joint, from the mouth to his wrist, and drips. x, y, how wide, from which part of the time on
const POOLS = [[3, 9.4, 3, .02], [17, 11.6, 3, .2], [30.6, 11.8, 3, .32], [30.4, .8, 3, .42], [49.6, 9, 4, .6], [49, 20.6, 4, .78]], DRIPS = [[3, 10.4, 5, .1], [23.6, 14.4, 8, .4], [49, 23, 7, .82]]
const glue = (k, t, aim) => gun(aim, (h, G, s) => { const d = hand(s, SHOT), c = Math.cos(aim * R), n = Math.sin(aim * R), on = (a, long) => clamp((k - a) / long, 0, 1)
  for (const [x, y, w, at] of POOLS) { const e = on(at, .1); if (!e) continue; const [a, b] = own([x, y]); h.l("B0", [[a - w * .5 * e, b + .6], [a + w * .5 * e, b + .6]], 1.4, 0, 1.4); h.l("B1", [[a - w * .5 * e, b], [a + w * .5 * e, b]], 1.4, 0, 1.4); if (e === 1) h.l("B2", [[a - .6, b - .4], [a + .2, b - .4]], 1, 0, 1) }
  for (const [i, [x, y, l, at]] of DRIPS.entries()) { const e = l * on(at, .16) + (k === 1 ? (t + 5 * i) % 9 / 9 : 0); if (e < 1) continue; const [a, b] = own([x, y]), X = a * c - b * n, Y = a * n + b * c; d.l("B1", [[X, Y], [X, Y + e]], 1, 0, 1); d.l("B1", [[X, Y + e], [X, Y + e + 1]], 1.8, 0) } })
//   on its way up: two threads that wind round each other, a heavy drop goes first
const strings = (h, a, b, side, from, to, t, i) => { for (const q of [0, 1]) { const f = clamp(from + .1 * q, 0, 1), e = clamp(to - .12 * q, 0, 1); if (e - f < .05) continue; const W = Array.from({length: 9}, (_, j) => { const u = f + (e - f) * j / 8, w = Math.sin(Math.PI * u), v = u * 7 - t * .34 + q * 2.6 + i; return [lerp(a[0], b[0], u) + side[0] * w + 5 * w * Math.sin(v), lerp(a[1], b[1], u) + side[1] * w + 3 * w * Math.cos(v)] }); if (!q) h.l("B0", W, 2.6, 3, 2); thread(h, W, q ? 2 : 2.8, t + 7 * q); if (to < 1) { const [x, y] = W.at(-1), [v, w] = W.at(-2); bead(h, [x, y], q ? 2 : 2.8, Math.atan2(y - w, x - v) / R, t) } } }
//   the blood on the shelf runs together to where the strings lift off. left: how much of it is still there
const drawn = (s, left) => { if (left >= 1) return s; const d = s.data; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (Math.hypot((x - s.ox - 36) * 1.2, (y - s.oy - 44) * .7) > 64 * left ** .7 - 9 * grain(x >> 1, y >> 2)) d[(y * s.w + x) * 4 + 3] = 0; return s }
// All that is in at picture t, laid on the gun wherever that is just now, from behind to the front. At the end it's all of it, and whoever goes on from here (gloved.js) lays the same. off: what isn't laid any more: names, and "skin", "knot", "flesh", "meat", "blood"
export const holds = (g, t = LONG - 1, {off = []} = {}) => {
  const aim = near(g.aim, 2), is = n => t >= LOCKS[n] && !off.includes(n), has = n => !off.includes(n), many = NAMES.filter(n => n[0] === "f" && t >= LOCKS[n]).length, put = n => { const [x, y, d, b, side, front] = SITS[n], deg = near(d + g.aim, .5); g.put(front ? g.over : g.back, () => piece(n, {deg, bend: b, side, wet: 0}), ...g.at(own([x, y])), `clad${n},${deg},${b},1`) }
  if (t >= SKIN[1] && has("skin")) g.put(g.over, () => skin(LONG, g)); if (many && has("knot")) g.put(g.over, () => knot(many, aim), ...g.grip, `cladknot${many},${aim}`)
  for (const n of NAMES) if (is(n)) { put(n); if (n === "spine") g.put(g.over, () => edge(aim), ...g.grip, `cladedge${aim}`) }
  for (const [i, , to, when, size] of LUMPS) if (t >= when && has("flesh")) { const z = near(size + (t === when ? .2 : 0), 20), beat = near(i ? 0 : Math.max(0, Math.sin(t * .8)), 4), d = near(aim, 1); g.put(g.over, () => flesh(i, {deg: d, size: z, beat}), ...g.at(own(to)), `cladflesh${i},${d},${z},${beat}`) }
  if (t > PULLS[0] - 9 && has("meat")) g.put(g.over, () => binds(t, aim), ...g.grip); if (t >= BLOOD && has("blood")) { const k = near(seg(t, BLOOD, LONG - 3), 24); g.put(g.over, () => glue(k, t, aim), ...g.grip) }
}
export function* clads(me, g) {
  const {s} = me, {left: l, right: r, mid: m} = s, rest = {aim: g.aim, grip: [...g.grip]}; let kick = 0, push = [0, 0], hurt = 0
  const blow = (a, p, h, snd, v = 1) => { kick = a; push = p; hurt = Math.max(hurt, h); me.onSound?.(snd, v); me.onFeel?.(h > .5 ? "thud" : "tap") }
  for (let t = 0; t < LONG; t++) {
    me.t = 1000 + t; kick *= -.55; push = push.map(v => v * .5); hurt = Math.max(0, hurt - .09)
    for (const n of NAMES) if (LOCKS[n] === t) blow({clawN: -5, clawF: -4, spine: -8, jaw: 7}[n] ?? (t % 2 ? 3 : -3), {spine: [0, 4], jaw: [1, -3]}[n] || [t % 2 ? 2 : -1.5, 1], {clawN: .4, clawF: .4, spine: .8, jaw: .7}[n] ?? 1, n === "spine" || n === "jaw" ? "crack" : "latch")
    if (PULLS.includes(t)) blow(t % 2 ? 2 : -3, [1, 0], .8, "coils", .6); if (LUMPS.some(q => q[3] === t)) blow(-2, [0, 1], .6, "wet", .7); if (t === SKIN[1]) blow(2, [1, 1], .7, "cloth", .8)
    g.aim = rest.aim + kick; g.grip = [rest.grip[0] + push[0], rest.grip[1] + push[1]]
    // it's his hand it happens to: with each blow his heads jerk back from it, an eye shuts, his lips go up. In between he looks at it
    const h = near(ease.both(Math.min(1, hurt)), 8); Object.assign(l, {x: Math.round(5 * h), y: Math.round(-3 * h), tip: Math.round(8 * h), jaw: near(.5 * h, 4), ear: h > .3 ? 1 : .2, lid: h > .6 ? .8 : h > .2 ? .6 : .3}); m.x = Math.round(3 * h); m.look = -1; m.down = .6; m.lid = h > .7 ? .7 : h > .3 ? .5 : .3; r.x = Math.round(2 * h); r.ear = h > .4 ? 1 : .5; r.lid = h > .7 ? .9 : .3; s.chest = h > .5 ? 1 : 0
    // what still lies there, twitching. Its blood runs back to where it came from: the pools draw together, the shelf gets clean, and what lifts off goes up in strings
    const off = [...NAMES.filter(n => t >= UPS[n]), ...LUMPS.filter(q => t >= q[3] - LIFT).map(([i]) => "flesh" + i), ...t >= SKIN[0] ? ["hide", "rag"] : []], more = Object.fromEntries(NAMES.map((n, i) => [n, near(.16 * Math.max(0, Math.sin(t * 1.9 + i * 1.7)) * seg(t, 0, 4) * (i % 2 ? 1 : -.7), 20)]))
    g.back.unshift(...heap(pond, {off, more, pool: 1 - ease.both(seg(t, 18, 62))}).map(([key, make, x, y]) => ({key: "remains" + key, make, x, y, once: true})))
    const left = near(1 - ease.in(seg(t, 10, 60)), 40); if (left > 0) g.back.unshift({key: `splatback${left}`, make: () => drawn(splat(1, near(seg(left, .3, 1), 40)), left), x: SPLAT[0] - CX, y: SPLAT[1] - GY, once: true})
    holds(g, t); if (t >= SKIN[0] && t < SKIN[1]) g.put(g.over, () => skin(t, g))
    for (const [i, n] of NAMES.entries()) if (t >= UPS[n] && t < LOCKS[n]) { const p = flies(n, t, g, rest), deg = near(p.deg, .5), bend = near(p.bend, 20), [x, y] = SITS[n]; g.put(g.over, () => sheet(h => string(h, g.at(own([x, y])), p.at, p.tight, t, i))); g.put(g.over, () => piece(n, {deg, bend, side: p.side}), ...p.at, `clad${n},${deg},${bend},0`) }
    for (const [i, from, to, at, size] of LUMPS) if (t < at && t >= at - LIFT) { const S = g.at(own(to)), k = ease.both(seg(t, at - LIFT, at - 6)), q = ease.in(seg(t, at - 5, at)), H = [S[0] - 14 + 10 * i, S[1] + 24 - 2 * i + 1.4 * Math.sin(t * .5 + i)], P = mid(mid(from, H, k), S, q), z = near(lerp(1, size, q), 20), d = near(lerp(from[2], 40 * Math.sin(t * .16 + i), k) * (1 - q), 1), beat = near(i ? 0 : Math.max(0, Math.sin(t * .8)), 4); g.put(g.over, () => flesh(i, {deg: d, size: z, beat}), P[0], P[1], `cladflesh${i},${d},${z},${beat}`) }
    if (t > BLOOD - 20 && t < LONG - 5) { const k = seg(t, BLOOD - 20, BLOOD), e = ease.in(seg(t, BLOOD - 2, LONG - 5)); for (const [i, [a, to, side]] of [[[-70, 6], [17, 9], [-16, 0]], [[-88, -96], [3, 4], [0, 10]]].entries()) { const S = g.at(own(to)); g.put(g.over, () => sheet(h => strings(h, a, S, side, e, k, t, i))) } }
    g.charge = Math.min(5, Math.floor(t / 13)); g.show(); yield 1
  }
}
