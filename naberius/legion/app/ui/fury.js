// The bat's half of the scene with the gun: it pesters him, he shoots it, its blood gets up again and becomes the six bullets. How it's drawn: wretch.js. Where the gun is: GUN in there, three numbers
import {ease, lerp, clamp} from "./play.js"
import {wretch, rope, tongue, clot, slug, splat, pond, burst, smoke, iron, place, GUN} from "./wretch.js"
import {SHOT, hand, inked} from "./pest.js"
import {Sheet} from "./paint.js"
import {CX, GY} from "./scene.js"
const R = Math.PI / 180, mid = (a, b, k) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : lerp(a, b, k), near = (v, n) => Array.isArray(v) ? v.map(q => near(q, n)) : typeof v === "number" ? Math.round(v * n) / n : v
// ---- poses in time: [moment, {what changes}, how it gets there]. What hangs on it comes later than its body, so it's thrown and not pushed
const LATE = {armN: 1, armF: 1.6, legN: 1.4, legF: 2, wingN: 1.4, wingF: 2, nod: .6, bow: .6}
export const poses = list => { const T = {}; for (const [t, o, how = ease.both] of list) for (const n in o) (T[n] ||= []).push([t, o[n], how]); return t => { const o = {}; for (const n in T) { const l = T[n], u = t - (LATE[n] || 0); let i = 0; while (i < l.length - 1 && l[i + 1][0] <= u) i++; const [t0, a] = l[i], b = l[i + 1]; o[n] = !b || u <= t0 || typeof a !== "number" && !Array.isArray(a) ? a : mid(a, b[1], b[2](clamp((u - t0) / (b[0] - t0), 0, 1))) } return o } }
const line = k => k, fast = k => 1 - (1 - k) ** 3, slow = k => k * k
// ---- one scene of it
const Stage = me => { const {s} = me; let n = 0; const g = {aim: GUN.aim, open: 0, lit: 0, grip: [...GUN.grip], back: [], mid: [], over: [], lamps: [], drops: []}
  g.put = (list, make, x = 0, y = 0, key = "act" + me.t + "," + n++) => list.push({key, make, x, y, once: true})
  g.bat = o => { const {x, y, ...p} = near(o, 20); g.put(g.back, () => wretch(p), o.x, o.y, "wretch" + JSON.stringify(p)) }
  g.show = () => { const o = {aim: near(g.aim, 2), open: near(g.open, 20)}, [x, y] = g.grip, L = s.armL; Object.assign(L, {what: "cramp", how: 2, out: 0, roll: 0, loose: 0, elbow: [22 - (x - GUN.grip[0]) * .4, -46], wrist: [-x + 3, y + 3]}); L.gun = null
    s.act = {behind: [...g.back, {key: "ironb" + o.aim, make: () => iron("back", o), x, y}, ...g.mid, {key: `ironf${o.aim},${o.open},${g.lit}`, make: () => iron("fore", o, g.lit), x, y}], before: g.over, lamps: g.lamps }; g.back = []; g.mid = []; g.over = []; g.lamps = [] }
  g.at = (p, fore = true) => place(p, {grip: g.grip, aim: g.aim, open: g.open}, fore); return g }
// small drops that fly and fall
const fly = (g, floor = 4) => { for (const d of g.drops) { d.vy += .5; d.x += d.vx; d.y += d.vy } g.drops = g.drops.filter(d => d.y < floor + d.f); if (g.drops.length) { const l = g.drops.map(d => ({...d})); g.put(g.over, () => { const s = new Sheet(260, 240, 130, 210), h = hand(s, SHOT); for (const d of l) rope(h, [[d.x - d.vx * .9, d.y - d.vy * .9], [d.x, d.y]], d.w, .6); return inked(s) }) } }
// ---- (2) the hit
const HOVER = {x: -91, y: -85, lean: -4, curl: .12, nod: -4, bow: 0, neck: 12, jaw: 6, eye: "wild", hole: 0, long: 1, wingN: [128, 104, 1, 1], wingF: [96, 70, .9, .9], armN: [-50, -10], armF: [-24, 8], legN: [-60, -20], legF: [-90, -50]}
const HIT = 20, THROWN = poses([[0, {...HOVER, size: 1}], [HIT, {...HOVER, jaw: 10, size: 1}],
  // it's hit: its middle goes back, everything else is still where it was
  [HIT + 1, {x: -93, y: -83, lean: 4, curl: .62, nod: 20, bow: 14, eye: "burst", jaw: 20, hole: 1, long: 1, wingN: [100, 70, .8, 1], wingF: [70, 40, .7, .9], armN: [-50, -20], armF: [6, 26], legN: [-4, 10], legF: [-24, 0]}, line], [HIT + 5, {x: -95, curl: .7, lean: 6, size: 1}],
  [HIT + 7, {x: -99, y: -88, lean: 16, curl: .95, nod: 44, bow: 26, size: .92, wingN: [64, 30, .45, 1], wingF: [44, 10, .2, .9], armN: [-66, -34], armF: [10, 16], legN: [4, 6], legF: [-6, 0]}, line], [HIT + 9, {x: -101, y: -96, lean: 22, curl: .9, nod: 50, size: .82}, line],
  // against the shelf: now it's the other way round, all of it is flung open
  [HIT + 10, {x: -100, y: -97, lean: 10, curl: -.3, nod: -30, bow: -26, long: .92, jaw: 24, size: .8}, line], [HIT + 12, {x: -98, curl: -.42, nod: -40, long: 1.04, wingN: [122, 98, .85, 1.1], wingF: [58, 44, -.8, 1.1], armN: [-64, -30], armF: [50, 96], legN: [-30, -76], legF: [-40, -100]}, fast], [HIT + 18, {x: -98, y: -96, lean: 6, curl: -.2, nod: -26, jaw: 22, wingN: [118, 90, .9, 1.1], wingF: [62, 48, -.8, 1.1]}],
  [HIT + 24, {y: -94, nod: 40, bow: 20, curl: .1, armN: [-76, -90], armF: [-60, -80], legN: [-76, -92], legF: [-84, -100]}],
  // it slides down, and what's left on the wall is long
  [HIT + 40, {x: -96, y: -46, lean: 4, curl: .15, nod: 44, size: .9, wingN: [112, 100, .7, 1], wingF: [74, 80, -.4, .9], armN: [-60, -76], armF: [-40, -60]}, slow], [HIT + 42, {y: -40, long: .86, curl: .55, nod: 62, legN: [6, 0], legF: [20, -8]}, line], [HIT + 45, {y: -44, long: 1, nod: 48}],
  // and tips over
  [HIT + 50, {lean: 12, x: -94, y: -42}], [HIT + 58, {lean: 82, x: -66, y: -20, size: 1, curl: -.06, nod: 40, bow: -30, eye: "dead", jaw: 24, legN: [-20, -80], legF: [-60, -90], armN: [-130, -140], armF: [100, 120], wingN: [130, 150, .9, .9], wingF: [70, 60, .2, .8]}, slow], [HIT + 60, {y: -25, lean: 77}, fast], [HIT + 63, {y: -19, lean: 86, nod: 18, bow: -46, legN: [-22, -116], legF: [-76, -98], armN: [-206, -190], armF: [130, 176], wingN: [118, 88, 1, 1], wingF: [40, 60, .6, .7]}, slow], [HIT + 69, {wingN: [96, 92, 1.1, 1]}]])
// Whoever hangs near it lets go and is out of the picture in half a second. Those far over on the other side only stare
const flees = me => { for (const o of me.flock) if (o.mode === "hang") { const d = o.r.x < 0 ? -1 : 1, late = 1 + Math.round(Math.abs(o.r.x + 98) / 60); if (o.r.x > 90) { me.run((function* () { yield late; o.wake = 1; for (const [v, n] of [[3, 2], [5, 3], [2, 2], [-3, 3], [-1, 3], [0, 40]]) { o.push = v; yield n } o.wake = .5; yield 60; o.wake = 0 })()); continue }
  me.run((function* () { yield late; o.wake = 1; o.push = 2 * d; yield 1; if (o.r.on) me.run(me.springs(o.r.on)); let x = o.r.x, y = o.r.y + 16 - GY, vx = 0, vy = 1.6; Object.assign(o, {mode: "fly", x, y, phase: 0, fold: .6, big: o.r.kind === "tiny" ? .4 : .68, tilt: 0, mouth: 1, near: 0, look: 0, back: true, under: false, wide: false, grip: false, down: false}); while (Math.abs(x) < 150 && y > -232) { yield 1; vx += 1.1 * d; vy -= .95; x += vx; y += vy; o.x = x; o.y = y; o.phase += 1.7; o.fold = Math.max(0, o.fold - .3); o.tilt = d * Math.min(14, Math.abs(o.tilt) + 3) } o.back = false; o.mode = "given" })(), "bat" + o.i) } }
export function* hits(me, g = Stage(me)) {
  const {s} = me, {left: l, right: r, mid: m} = s; me.up = true; s.band = null; me.t = 0; const q = me.rand
  let run = 0, wall = null
  for (let t = 0; t < HIT + 86; t++) {
    me.t = t; const u = t - HIT, o = THROWN(t)
    if (u < 0) { const b = t < HIT - 4 ? Math.sin(t * .78) : 0; o.y -= 2.4 * b; o.wingN = [128 + 34 * b, 104 + 50 * b, 1, 1]; o.wingF = [96 + 26 * b, 74 + 40 * b, .9, .9]; o.jaw = 6 + 5 * Math.sin(t * 1.9); o.nod = -4 + 2 * Math.sin(t * .9); m.look = -1; l.ear = u > -5 ? 1 : .3; l.lid = .4; l.jaw = 0 }
    // the gun: it's still while it's all still, then it jumps
    g.aim = GUN.aim + (u < 1 ? 0 : u < 5 ? 3 : u < 8 ? lerp(3, 18, (u - 4) / 3) : lerp(18, 0, ease.both(clamp((u - 10) / 16, 0, 1)))); g.grip = [GUN.grip[0] + (u < 1 ? 0 : u < 5 ? 2 : u < 8 ? 6 : lerp(6, 0, clamp((u - 9) / 14, 0, 1))), GUN.grip[1] - (u < 5 ? 0 : u < 8 ? 3 : lerp(3, 0, clamp((u - 9) / 14, 0, 1)))]
    if (u === 0) { me.onSound?.("boom"); me.onFeel?.("pulse"); s.chest = 2; s.hem = 3; s.sag = 1 } if (u >= 0 && u < 3) me.air.bursts(CX + g.at(GUN.mouth)[0], GY + g.at(GUN.mouth)[1])
    if (u >= 0) { const k = u < 5 ? 1 : Math.max(0, 1 - (u - 5) / 12); Object.assign(l, {x: Math.round(10 * k), y: Math.round(-5 * k), tip: Math.round(14 * k), ear: u < 14 ? 1 : .2, lid: .4}); m.x = Math.round(2 * k); r.x = Math.round(2 * k); s.chest = u < 6 ? 2 : u < 12 ? 1 : 0; s.hem = u < 6 ? 3 : 0; s.sag = u < 6 ? 1 : 0; m.look = -1; m.down = u > 40 ? .6 : 0 }
    s.hush = u < 0 ? .5 : u < 6 ? .7 : lerp(.7, .4, clamp((u - 6) / 20, 0, 1)); const [mx, my] = g.at(GUN.mouth)
    // what goes out behind it: torn ropes, all one way, up and back
    if (u >= 1 && u < 10) { const f = [0, .7, 1, 1.04, 1.08, 1.14, 1.3, 1.5, 1.7, 1.9][u], fall = Math.max(0, u - 5), [bx, by] = [o.x - 12 * o.size, o.y - 3]; g.put(g.back, () => { const s = new Sheet(260, 240, 130, 210), h = hand(s, SHOT); for (const [i, [a, d, w, bend]] of [[186, 26, 7, 5], [152, 36, 9, -6], [126, 52, 8, 7], [104, 44, 5, -5], [140, 60, 4, 4]].entries()) { const lo = Math.min(.8, fall * .2), P = [0, .18, .36, .54, .72, .88, 1].map(v => lo + (1 - lo) * v).map(v => { const D = d * f * v, q = bend * Math.sin(v * 4.6 + i); return [bx + D * Math.cos(a * R) - q * Math.sin(a * R), by - D * Math.sin(a * R) - q * Math.cos(a * R) + fall * fall * .7 * v] }); tongue(h, P, w * (1 - .1 * fall), fall ? 1 : 0); const e = P.at(-1); clot(h, [e[0] + 5 * Math.cos(a * R), e[1] - 5 * Math.sin(a * R)], w * .3, i); clot(h, [e[0] + 10 * Math.cos((a + 9) * R), e[1] - 10 * Math.sin((a + 9) * R)], w * .18 + .4, i) } return inked(s) }) }
    if (u === 5) for (let i = 0; i < 16; i++) { const a = (110 + 90 * q()) * R, v = 3 + 5 * q(); g.drops.push({x: o.x - 14, y: o.y - 6, vx: v * Math.cos(a) * .7, vy: -v * Math.sin(a) - 1, w: 1.4 + 1.8 * q(), f: 12 * q()}) }
    if (u > 8 && u < 60 && u % 5 === 0) g.drops.push({x: o.x + 6, y: o.y + 8, vx: .3, vy: .5, w: 1.8, f: 10})
    if (u >= 10) { wall ||= [-100, -98]; run = Math.max(run, u < 24 ? (u - 10) * .8 : Math.min(62, o.y + 98 + 8)) ; const R_ = near(run, 1), kk = u === 10 ? .8 : 1.1; g.back.unshift({key: `splat${kk},${R_}`, make: () => splat(kk, R_), x: wall[0], y: wall[1], once: true}) }
    if (u === 4) flees(me); if (u === 10) { me.onSound?.("thud", 1); me.onSound?.("wet"); me.onFeel?.("thud"); s.hop = 1 } if (u === 11) s.hop = 0
    if (u === 42) { me.onSound?.("thud", .7); me.onSound?.("wet", .6) } if (u === 58) { me.onSound?.("thud", .8); s.hop = 1 } if (u === 59) s.hop = 0
    const pool = u > 44 ? near(ease.out(clamp((u - 44) / 44, 0, 1)), 24) : 0; if (pool) g.put(g.back, () => pond(pool), -70, 0, "pond" + pool)
    o.beat = u > 62 && [66, 67, 68, 78, 79, 80].includes(u) ? 1 : 0; if (u === 66 || u === 78) { me.onSound?.("beat"); me.onFeel?.("tap", .5) } o.cold = u > 84
    g.bat(o); fly(g)
    if (u >= 0 && u < 6) { const n = [0, 1, 2, 2, 2, 3][u]; g.put(g.over, () => burst(n), mx + (n > 1 ? 7 : 0), my, "burst" + n); g.lamps.push({x: mx - 10, y: my, z: 24, r: [70, 100, 100, 96, 80, 50][u], k: [1.2, 1.7, 1.6, 1.4, 1.1, .6][u]}) }
    if (u >= 5 && u < 24) { const k = near((u - 5) / 18, 18); g.put(g.over, () => smoke(k), mx - 6 + u * .3, my - 4 - 1.2 * (u - 5), "smoke" + k) }
    g.lamps.push({x: Math.round(o.x) + 10, y: Math.round(o.y) - 10, z: 40, r: 60, k: 1.1}); g.show(); yield 1
  }
  g.bat_ = THROWN(HIT + 200); g.bat_.cold = true; g.wall = wall; g.run = near(run, 1); return g
}
// ---- (3) its blood gets up. Six ropes, one after the other: out of the pool, down from the wall, the last out of its heart. They go once round the barrel, and there they're six
const FROM = [[-92, 0], [-100, -62], [-52, 2], [-100, -94], [-70, 1], [-65, -21]], START = [8, 14, 20, 26, 32, 40], WAY = 30
export function* rises(me, g) {
  const {s} = me, {left: l, mid: m} = s, was = FROM.map(() => []); const ring = (t, i, C, rx, ry, tilt) => { const v = (i * 60 + 8 * t) * R, a = rx * Math.cos(v), b = ry * Math.sin(v); return {at: [C[0] + a * Math.cos(tilt * R) - b * Math.sin(tilt * R), C[1] + a * Math.sin(tilt * R) + b * Math.cos(tilt * R)], front: Math.cos(v) < 0} }
  const HARD = i => 84 + 6 * i, OPEN = 124, TURN = 132, IN = 150, SHUT = 172; let spin = 0
  for (let t = 0; t < SHUT + 34; t++) {
    me.t = 1000 + t; const gone = i => clamp((t - START[i]) / 16, 0, 1), dry = [0, 2, 4].reduce((a, i) => a + gone(i), 0) / 3, clean = (gone(1) + gone(3)) / 2
    spin += t < 70 ? .84 : t < OPEN ? lerp(.84, .45, (t - 70) / 50) : t < TURN + 8 ? lerp(.45, 0, clamp((t - OPEN) / 14, 0, 1)) : 0
    // the gun: broken open with one flick, and shut with another
    const o = t - OPEN, c = t - SHUT; g.open = o < 0 ? 0 : c >= 0 ? [.5, 0, 0][Math.min(2, c)] : [.35, .9, 1.12, 1.04, .97, 1][Math.min(5, o)]; g.aim = GUN.aim + (o < -3 ? 0 : o < 0 ? 3 : o < 4 ? -5 : c < -3 ? 0 : c < 0 ? -8 : c < 3 ? 9 : c < 9 ? lerp(9, 0, (c - 2) / 7) : 0); const low = 17 * ease.both(clamp((o + 4) / 8, 0, 1)) * (1 - ease.both(clamp((c + 1) / 5, 0, 1))); g.grip = [GUN.grip[0] - .35 * low, GUN.grip[1] + low + (o >= 0 && o < 4 ? 2 : c >= -3 && c < 0 ? 3 : c >= 0 && c < 3 ? -3 : 0)]; g.lit = c >= 1 ? 1 : 0
    if (o === 1) { me.onSound?.("click", 1); me.onFeel?.("tap") } if (c === 1) { me.onSound?.("latch"); me.onFeel?.("thud"); s.hop = 1 } if (c === 2) s.hop = 0
    if (g.wall && clean < 1) { const e = near(clean, 20); g.put(g.back, () => splat(1.1, g.run, e), ...g.wall, `splat1.1,${g.run},${e}`) }
    if (dry < 1) { const p = near(1 - dry, 24), z = t % 4 < 2 && t < 34 ? 1 : -1; g.put(g.back, () => pond(p, z), -70, 0, `pond${p},${z}`) }
    g.bat(g.bat_)
    // where the ring is: round the barrel, then behind the open drum, in line with its chambers
    const k = ease.both(clamp((t - TURN) / 14, 0, 1)), A = g.at([-52, -9], false), F = g.at([-10, -13]), F2 = g.at([-24, -13]), ax = Math.atan2(F2[1] - F[1], F2[0] - F[0]) / R, out = off2(F, ax + 180, 14), C = mid(A, out, k), rx = lerp(15, 5.4, k), ry = lerp(25, 10, k), tilt = lerp(g.aim, ax - 180, k), nose = lerp(180 + g.aim, ax, k), z = lerp(1, .8, k)
    for (let i = 0; i < 6; i++) {
      const u = clamp((t - START[i]) / WAY, 0, 1); if (t < START[i]) continue; const e = ease.both(u), {at, front} = ring(spin, i, C, rx, ry, tilt), [x0, y0] = FROM[i], lift = [x0 + 6 * Math.sin(t * .2 + i), y0 - 34 * Math.min(1, u * 2) ** .7], p = mid(mid([x0, y0], lift, Math.min(1, u * 3)), at, e ** 1.6), hard = clamp((t - HARD(i)) / 5, 0, 1); let [x, y] = p
      const into = clamp((t - IN - 3 * i) / 4, 0, 1), W = was[i]; if (into > 0) { const d = 22 * slow(into); x += d * Math.cos(ax * R); y += d * Math.sin(ax * R); if (into === 1) { if (t === IN + 3 * i + 4) { me.onSound?.("click", .7); me.onFeel?.("tap") } continue } } if (t === HARD(i) + 2) me.onSound?.("click", .5)
      W.push([x, y]); if (W.length > 13) W.shift(); const list = into > 0 ? g.mid : front || u < .8 ? g.over : g.mid, N = nose, H = hard, held = u < .5, keep = u < .7 ? 13 : Math.max(2, Math.round(13 - 11 * clamp((t - START[i] - .7 * WAY) / 18, 0, 1))), tail = W.slice(-keep), whole = keep <= 3
      g.put(list, () => { const s = new Sheet(260, 240, 130, 210), h = hand(s, SHOT); if (whole) slug(s, [x, y], N, H, z); else tongue(h, held ? [[x0, y0 + 2], ...tail] : tail, 5, held ? 0 : clamp((u - .5) / .12, 0, 1), t * .5 + i); if (!whole) for (const [n, d, r] of [[3, 5, 1.2], [6, -6, 1.6], [10, 5, 1]]) if (tail[n]) clot(h, [tail[n][0] + d + Math.sin(t * .3 + n), tail[n][1] + 2 * Math.cos(t * .4 + n)], r, n); return inked(s) })
    }
    Object.assign(l, {look: t > 20 ? 0 : -1, lid: .3, ear: t > 80 ? .4 : 0, tip: 0, x: 3}); m.look = -1; m.down = t < 60 ? .7 : .3; m.lid = c > 1 ? .4 : .2; s.hush = .45; g.lamps.push({x: -80, y: -30, z: 40, r: 60, k: 1}, {x: Math.round(C[0]), y: Math.round(C[1]), z: 18, r: 34, k: .5, own: 1}); g.show(); yield 1
  }
}
const off2 = ([x, y], a, l) => [x + l * Math.cos(a * R), y + l * Math.sin(a * R)]
