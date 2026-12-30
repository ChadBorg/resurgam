// The bat's half of the scene with the gun: it pesters him, he shoots it, its blood gets up again and becomes the six bullets. How it's drawn: wretch.js. Where the gun is: GUN in there, three numbers
import {ease, lerp, clamp} from "./play.js"
import {wretch, rope, tongue, thread, clot, slug, splat, pond, burst, gap, smoke, iron, place, chain, bone, rib, skull, GUN} from "./wretch.js"
import {SHOT, hand, inked} from "./pest.js"
import {Sheet, smooth} from "./paint.js"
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
const DEAD = {x: -72, y: -13, lean: 90, size: 1, curl: .3, nod: -30, bow: -30, neck: 12, long: 1, eye: "dead", jaw: -44, hole: 1, flat: .35, armN: [-206, -190], armF: [130, 176], legN: [20, -110], legF: [-60, -120], wingN: [76, 104, .45, .8], wingF: [60, 80, .5, .8]}
const HIT = 20, THROWN = poses([[0, {...HOVER, size: 1, flat: 0}], [HIT, {...HOVER, jaw: 10, size: 1}],
  // it's hit: its middle goes back, everything else is still where it was. And it's gone from there at once
  [HIT + 1, {x: -94, y: -85, lean: 4, curl: .62, nod: 14, bow: 8, eye: "hurt", jaw: 20, hole: 1, long: 1, wingN: [100, 70, .8, 1], wingF: [70, 40, .7, .9], armN: [-50, -20], armF: [6, 26], legN: [-4, 10], legF: [-24, 0]}, line], [HIT + 3, {x: -98, y: -88, curl: .8, lean: 10, size: .95}, line],
  [HIT + 5, {x: -104, y: -94, lean: 20, curl: .9, nod: 34, bow: 18, size: .84, wingN: [64, 30, .45, 1], wingF: [44, 10, .2, .9], armN: [-66, -34], armF: [10, 16], legN: [4, 6], legF: [-6, 0]}, line],
  // against the shelf: now it's the other way round, all of it is flung open
  [HIT + 8, {x: -106, y: -96, lean: 10, curl: -.3, nod: -30, bow: -26, long: .92, jaw: 24, size: .8}, line], [HIT + 10, {x: -104, curl: -.42, nod: -46, long: 1.04, wingN: [112, 84, .8, 1.1], wingF: [58, 44, -.8, 1.1], armN: [-64, -30], armF: [50, 96], legN: [-30, -76], legF: [-40, -100]}, fast], [HIT + 15, {x: -104, y: -95, lean: 4, curl: -.2, nod: -34, jaw: 22, wingN: [108, 80, .85, 1.1], wingF: [62, 48, -.8, 1.1]}],
  // its head sinks on its own breast
  [HIT + 21, {y: -93, nod: 62, bow: 34, neck: 8, curl: .14, jaw: -9, armN: [-76, -90], armF: [-60, -80], legN: [-76, -92], legF: [-84, -100]}],
  // it slides down, and what's left on the wall is long
  [HIT + 37, {x: -102, y: -44, lean: 4, curl: .15, nod: 64, jaw: -12, size: .92, flat: .2, wingN: [104, 92, .6, 1], wingF: [74, 80, -.4, .9], armN: [-60, -76], armF: [-40, -60]}, slow], [HIT + 39, {y: -37, long: .86, curl: .55, nod: 74, legN: [6, 0], legF: [20, -8]}, line], [HIT + 42, {y: -41, long: 1, nod: 64}],
  // and tips over
  [HIT + 46, {lean: 14, x: -99, y: -39}], [HIT + 54, {...DEAD, lean: 86, y: -15, armN: [-120, -140], wingN: [40, 10, -.2, .8]}, slow], [HIT + 56, {y: -20, lean: 80, nod: -10}, fast], [HIT + 59, {...DEAD}, slow]])
// Whoever hangs near it lets go and is out of the picture in half a second. Those far over on the other side only stare
const flees = me => { for (const o of me.flock) if (o.mode === "hang") { const d = o.r.x < 0 ? -1 : 1, late = 1 + Math.round(Math.abs(o.r.x + 98) / 60); if (o.r.x > 90) { me.run((function* () { yield late; o.wake = 1; for (const [v, n] of [[3, 2], [5, 3], [2, 2], [-3, 3], [-1, 3], [0, 40]]) { o.push = v; yield n } o.wake = .5; yield 60; o.wake = 0 })()); continue }
  me.run((function* () { yield late; o.wake = 1; o.push = 2 * d; yield 1; if (o.r.on) me.run(me.springs(o.r.on)); let x = o.r.x, y = o.r.y + 16 - GY, vx = 0, vy = 1.6; Object.assign(o, {mode: "fly", x, y, phase: 0, fold: .6, big: o.r.kind === "tiny" ? .4 : .68, tilt: 0, mouth: 1, near: 0, look: 0, back: true, under: false, wide: false, grip: false, down: false}); while (Math.abs(x) < 150 && y > -232) { yield 1; vx += 1.1 * d; vy -= .95; x += vx; y += vy; o.x = x; o.y = y; o.phase += 1.7; o.fold = Math.max(0, o.fold - .3); o.tilt = d * Math.min(14, Math.abs(o.tilt) + 3) } o.back = false; o.mode = "given" })(), "bat" + o.i) } }
export function* hits(me, g = Stage(me)) {
  const {s} = me, {left: l, right: r, mid: m} = s; me.up = true; s.band = null; me.t = 0; const q = me.rand
  let run = 0, wall = null
  for (let t = 0; t < HIT + 82; t++) {
    me.t = t; const u = t - HIT, o = THROWN(t)
    if (u < 0) { const b = t < HIT - 4 ? Math.sin(t * .78) : 0; o.y -= 2.4 * b; o.wingN = [128 + 34 * b, 104 + 50 * b, 1, 1]; o.wingF = [96 + 26 * b, 74 + 40 * b, .9, .9]; o.jaw = 6 + 5 * Math.sin(t * 1.9); o.nod = -4 + 2 * Math.sin(t * .9); m.look = -1; l.ear = u > -5 ? 1 : .3; l.lid = .4; l.jaw = 0 }
    // the gun: it's still while it's all still, then it jumps
    const kick = u < 1 ? 0 : u < 3 ? 3 : u < 6 ? lerp(3, 20, (u - 2) / 3) : lerp(20, 0, ease.both(clamp((u - 30) / 22, 0, 1))); g.aim = GUN.aim + kick; g.grip = [GUN.grip[0] + (u < 1 ? 0 : u < 3 ? 2 : 2 + .3 * kick), GUN.grip[1] - .15 * kick]
    if (u === 0) { me.onSound?.("boom"); me.onFeel?.("pulse"); s.chest = 2; s.hem = 3; s.sag = 1 } if (u >= 0 && u < 3) me.air.bursts(CX + g.at(GUN.mouth)[0], GY + g.at(GUN.mouth)[1])
    if (u >= 0) { const k = u < 5 ? 1 : Math.max(0, 1 - (u - 5) / 12); Object.assign(l, {x: Math.round(10 * k), y: Math.round(-5 * k), tip: Math.round(14 * k), ear: u < 14 ? 1 : .2, lid: .4}); m.x = Math.round(2 * k); r.x = Math.round(2 * k); s.chest = u < 6 ? 2 : u < 12 ? 1 : 0; s.hem = u < 6 ? 3 : 0; s.sag = u < 6 ? 1 : 0; m.look = -1; m.down = u > 40 ? .6 : 0 }
    s.hush = u < 0 ? .5 : u < 6 ? .7 : lerp(.7, .4, clamp((u - 6) / 20, 0, 1)); const [mx, my] = g.at(GUN.mouth)
    // what goes out behind it: torn ropes, all one way, up and back
    if (u >= 1 && u < 11) { const f = [0, .7, .95, 1, 1.06, 1.12, 1.2, 1.3, 1.4, 1.5, 1.6][u], fall = Math.max(0, u - 4), [bx, by] = [-106, -88]; g.put(g.back, () => { const s = new Sheet(260, 240, 130, 210), h = hand(s, SHOT); for (const [i, [a, d, w, bend]] of [[170, 26, 6, 5], [142, 34, 8, -7], [118, 48, 7, 8], [98, 42, 5, -6], [76, 34, 4, 5]].entries()) { const lo = Math.min(.8, fall * .14), P = [0, .16, .32, .48, .64, .82, 1].map(v => lo + (1 - lo) * v).map(v => { const D = d * f * v, q = bend * Math.sin(v * 4.6 + i); return [bx + D * Math.cos(a * R) - q * Math.sin(a * R), by - D * Math.sin(a * R) - q * Math.cos(a * R) + fall * fall * .55 * v] }); if (fall < 3) tongue(h, P, w * (1 - .12 * fall), fall ? 1 : 0, i); else thread(h, P, w * .5, u, i + 1); const e = P.at(-1); clot(h, [e[0] + 5 * Math.cos(a * R), e[1] - 5 * Math.sin(a * R)], w * .26, i); clot(h, [e[0] + 10 * Math.cos((a + 9) * R), e[1] - 10 * Math.sin((a + 9) * R)], w * .16 + .4, i) } return inked(s) }) }
    if (u === 3) for (let i = 0; i < 18; i++) { const a = (110 + 90 * q()) * R, v = 3 + 5 * q(); g.drops.push({x: -108, y: -96, vx: v * Math.cos(a) * .7, vy: -v * Math.sin(a) - 1, w: 1.4 + 1.8 * q(), f: 12 * q()}) }
    if (u > 8 && u < 60 && u % 5 === 0) g.drops.push({x: o.x + 6, y: o.y + 8, vx: .3, vy: .5, w: 1.8, f: 10})
    if (u >= 8) { wall ||= [-105, -98]; run = Math.max(run, u < 21 ? (u - 8) * .8 : Math.min(62, o.y + 98 + 8)); const R_ = near(run, 1), kk = u === 8 ? .8 : 1.1; g.back.unshift({key: `splat${kk},${R_}`, make: () => splat(kk, R_), x: wall[0], y: wall[1], once: true}) }
    if (u === 4) flees(me); if (u === 8) { me.onSound?.("thud", 1); me.onSound?.("wet"); me.onFeel?.("thud"); s.hop = 1 } if (u === 9) s.hop = 0
    if (u === 39) { me.onSound?.("thud", .7); me.onSound?.("wet", .6) } if (u === 54) { me.onSound?.("thud", .8); s.hop = 1 } if (u === 55) s.hop = 0
    const pool = u > 40 ? near(ease.out(clamp((u - 40) / 40, 0, 1)), 24) : 0; if (pool) g.put(g.back, () => pond(pool), -70, 0, "pond" + pool)
    o.beat = [62, 63, 64, 74, 75, 76].includes(u) ? 1 : 0; if (u === 62 || u === 74) { me.onSound?.("beat"); me.onFeel?.("tap", .5) } o.cold = u > 78
    g.bat(o); fly(g)
    if (u >= 0 && u < 6) { const n = [0, 1, 1, 2, 3, 4][u], A = near(g.aim, 1), [gx, gy] = g.at([-34, -13]); if (u < 4) g.put(g.over, () => gap(u, A), gx, gy, `gap${u},${A}`); g.put(g.over, () => burst(n, A), mx + 2, my, `burst${n},${A}`); g.lamps.push({x: mx - 10, y: my, z: 24, r: [70, 100, 100, 96, 76, 50][u], k: [1.2, 1.7, 1.6, 1.4, 1, .5][u]}) }
    if (u >= 5 && u < 24) { const k = near((u - 5) / 18, 18); g.put(g.over, () => smoke(k), mx - 6 + u * .3, my - 4 - 1.2 * (u - 5), "smoke" + k) }
    g.lamps.push({x: Math.round(o.x) + 10, y: Math.round(o.y) - 10, z: 40, r: 60, k: 1.1}); g.show(); yield 1
  }
  g.bat_ = THROWN(HIT + 200); g.bat_.cold = true; g.wall = wall; g.run = near(run, 1); return g
}
// ---- (3) he breaks it open, and its blood gets up: out of the pool, down from the wall, the last out of its heart. Six threads crawl through the air along the barrel to the open drum. There a drop hangs over each chamber, the six turn once as a ring, turn to iron from the nose, and go in
const FROM = [[-96, 1], [-105, -60], [-50, 2], [-106, -94], [-70, 1], [-71, -14]], OPEN = 8, START = [20, 26, 31, 36, 41, 48], WAY = 34, HARD = 92, STILL = 122, IN = 126, SHUT = 156
export function* rises(me, g) {
  const {s} = me, {left: l, mid: m} = s; let spin = 0, high = 0
  for (let t = 0; t < SHUT + 30; t++) {
    me.t = 1000 + t; const gone = i => clamp((t - START[i]) / 22, 0, 1), dry = (gone(0) + gone(2) + gone(4)) / 3, clean = (gone(1) + gone(3)) / 2, o = t - OPEN, c = t - SHUT
    // the gun: broken open with one flick, beside his shoulder and away from what lies there; shut with another
    g.open = o < 0 ? 0 : c >= 0 ? [.7, .34, .05, -.05, 0][Math.min(4, c)] : [.2, .62, 1, 1.12, 1.05, .98, 1][Math.min(6, o)]; high = ease.both(clamp((o + 6) / 12, 0, 1)) * (1 - ease.both(clamp((c - 1) / 12, 0, 1))); g.aim = GUN.aim + 25 * high + (o < -3 ? 0 : o < 0 ? 4 : o < 4 ? -5 : c < -3 ? 0 : c < 0 ? -7 : c < 5 ? 10 : c < 12 ? lerp(10, 0, (c - 4) / 7) : 0); g.grip = [GUN.grip[0] - 29 * high, GUN.grip[1] + 36 * high + (o >= 0 && o < 4 ? 2 : c >= -3 && c < 0 ? 3 : c >= 0 && c < 4 ? -3 : 0)]; g.lit = c >= 3 ? 1 : 0
    if (o === 2) { me.onSound?.("click", 1); me.onFeel?.("tap") } if (c === 3) { me.onSound?.("latch"); me.onFeel?.("thud"); s.hop = 1 } if (c === 4) s.hop = 0
    if (g.wall && clean < 1) { const e = near(clean, 20); g.put(g.back, () => splat(1.1, g.run, e), ...g.wall, `splat1.1,${g.run},${e}`) }
    if (dry < 1) { const p = near(1 - dry, 24), z = t % 6 < 3 && t > 12 ? 1 : -1; g.put(g.back, () => pond(p, z), -70, 0, `pond${p},${z}`) }
    g.bat(g.bat_)
    // the ring: right behind the open drum, wide while it turns, then narrow, so that each is in line with its chamber
    const F = g.at([-16, -13]), F2 = g.at([-30, -13]), ax = Math.atan2(F2[1] - F[1], F2[0] - F[0]) / R, tilt = ax - 180, z = .78, ring = (v, C, rx, ry) => { const a = rx * Math.cos(v), b = ry * Math.sin(v); return [C[0] + a * Math.cos(tilt * R) - b * Math.sin(tilt * R), C[1] + a * Math.sin(tilt * R) + b * Math.cos(tilt * R)] }, C = off2(F, ax + 180, 16); spin += 6.4 * clamp((STILL - t) / 20, 0, 1)
    for (let i = 0; i < 6; i++) {
      const u = clamp((t - START[i]) / WAY, 0, 1); if (t < START[i]) continue; const v = (i * 60 + spin) * R, own = ease.both(clamp((t - IN - 4 * i) / 4, 0, 1)), at = mid(ring(v, C, 9.5, 14.5), ring(v, off2(F, ax + 180, 9), 2, 5.6), own), [x0, y0] = FROM[i], into = clamp((t - IN - 4 * i - 4) / 3, 0, 1), hard = clamp((t - HARD - 4 * i) / 9, 0, 1)
      if (into === 1) { if (t === IN + 4 * i + 7) { me.onSound?.("click", .7); me.onFeel?.("tap") } continue } if (t === HARD + 4 * i + 7) me.onSound?.("click", .5)
      // its way: up, along over the barrel, and round into the ring
      const side = i % 2 ? -9 : 9, way = smooth([[x0, y0], [x0 + 5, y0 - 16], mid([x0, y0], g.at([-88, -10 + side]), .55), g.at([-80, -10 + side]), g.at([-56, -12 + side * .8]), g.at([-34, -14 + side]), at], 5, false), e = ease.both(u), last = u < 1 ? along(way, e) : at, d = 18 * slow(into), [x, y] = [last[0] + d * Math.cos(ax * R), last[1] + d * Math.sin(ax * R)]
      const root = u < .66 ? 0 : ease.in(clamp((t - START[i] - .66 * WAY) / 20, 0, 1)), P = root < 1 ? Array.from({length: 13}, (_, j) => lerp(root * .96, e, j / 12)).map((q, j) => { const p = along(way, q); return [p[0], p[1] + 5 * Math.sin(Math.PI * j / 12)] }) : null, T = t; if (P && u > .15 && (t + i * 3) % 8 === 0) g.drops.push({x: P[6][0], y: P[6][1] + 2, vx: 0, vy: .4, w: 1.6, f: 8})
      g.put(into > 0 ? g.mid : g.over, () => sheet((s, h) => { if (P) thread(h, P, 3.2 - 1.4 * root, T, root ? i + 2 : 0); slug(s, [x, y], u < 1 ? ax + 30 * Math.sin(T * .3 + i) : ax, hard, u < .6 ? .5 + .6 * u : z, T + 9 * i) }))
    }
    fly(g); Object.assign(l, {look: -1, lid: .3, ear: t > 90 ? .4 : 0, tip: 0, x: 0, y: -2 * near(high, 2)}); m.look = -1; m.down = t < 50 ? .7 : .4; m.lid = c > 3 ? .4 : .2; s.hush = .45; g.lamps.push({x: -80, y: -30, z: 40, r: 60, k: 1}, {x: Math.round(C[0]), y: Math.round(C[1]), z: 18, r: 30, k: .45 * clamp((t - 50) / 30, 0, 1), own: 1}); g.show(); yield 1
  }
}
const sheet = draw => { const s = new Sheet(260, 240, 130, 210); draw(s, hand(s, SHOT)); return inked(s) }
const along = (P, k) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const l = k * L.at(-1); let i = 1; while (i < P.length - 1 && L[i] < l) i++; return mid(P[i - 1], P[i], clamp((l - L[i - 1]) / (L[i] - L[i - 1] || 1), 0, 1)) }
const off2 = ([x, y], a, l) => [x + l * Math.cos(a * R), y + l * Math.sin(a * R)]
// ---- (4) it's awake again, and its bones go to the gun: first the ribs, one after the other, each closes round the barrel. Then the head is hauled up with the whole spine behind it, in three tugs. With one hand it holds on to its own coat
const SLOTS = [-80, -69, -58, -47], WAKE = 14, RIBS = 38, EACH = 11, TUGS = RIBS + 4 * EACH + 4, UPS = [[0, 0], [5, .3], [13, .27], [19, .66], [27, .62], [34, 1.05], [38, 1], [99, 1]]
export function* pulls(me, g) {
  const {s} = me, {left: l, mid: m} = s, lies = g.bat_, HOLE = [lies.x - 1, lies.y - 6], END = 150
  for (let t = 0; t < END; t++) {
    me.t = 2000 + t; const o = {...lies, cold: false}, r = i => t - RIBS - EACH * i, up = t - TUGS
    // three tugs, each harder; between them it holds against it and shakes
    let pull = 0; if (up >= 0) for (let i = 0; i < UPS.length - 1; i++) if (up >= UPS[i][0]) pull = lerp(UPS[i][1], UPS[i + 1][1], ease.both(clamp((up - UPS[i][0]) / (UPS[i + 1][0] - UPS[i][0]), 0, 1))); const shakes = up > 5 && up < 13 || up > 19 && up < 27 || up > 38 ? (t % 4 < 2 ? .6 : -.6) : 0
    // awake: one gulp of air, its back arches, its eye burns again and looks at the gun
    const wake = clamp((t - WAKE) / 5, 0, 1); if (t === WAKE) { me.onSound?.("beat"); me.onFeel?.("tap") } if (t === WAKE + 2) me.onSound?.("wings", .6)
    if (t >= WAKE) { const gasp = Math.exp(-(((t - WAKE - 5) / 4) ** 2)), jolt = [0, 1, 2, 3].reduce((a, i) => a + (r(i) >= 0 && r(i) < 7 ? Math.sin(r(i) / 7 * Math.PI) : 0), 0); Object.assign(o, {eye: "wide", curl: lies.curl - .5 * gasp - .4 * jolt, y: lies.y - 4 * gasp - 5 * jolt, jaw: 10 + 14 * Math.max(gasp, jolt, .5 + .5 * Math.sin(t * .8)), nod: lerp(lies.nod, 16, wake) - 10 * jolt, bow: lerp(lies.bow, -10, wake), armN: mid(lies.armN, [-66, -104], ease.both(clamp((t - WAKE - 6) / 12, 0, 1))), armF: mid(lies.armF, [30, 60 + 20 * Math.sin(t * .7)], wake), legN: [20 + 8 * jolt, -110 + 24 * jolt], hurt: 1}) }
    if (pull > .04) Object.assign(o, {off_: true, armN: null, armF: lies.armF, flat: lerp(.5, 1, Math.min(1, pull)), curl: .06, y: lies.y + 4 * Math.min(1, pull)}); else if (t >= RIBS) o.flat = lerp(.35, .5, clamp((t - RIBS) / EACH / 4, 0, 1))
    o.beat = t >= WAKE && t % 9 < 3 && pull < .2 ? 1 : 0; o.hangs = pull < .5; g.bat(o)
    // the ribs. They tear out with a thread of blood, turn over once, and close
    for (let i = 0; i < 4; i++) { const u = r(i); if (u < 0) continue; const slot = g.at([SLOTS[i], -10]), k = clamp(u / 8, 0, 1), e = ease.in(k), from = [HOLE[0] + 3 * i - 4, HOLE[1]], p = [lerp(from[0], slot[0], e), lerp(from[1], slot[1], e) - 22 * Math.sin(Math.PI * k) * (1 - k * .5)], shut = clamp((u - 8) / 3, 0, 1), A = g.aim
      g.put(g.over, u < 8 ? () => sheet((s, h) => { thread(h, [from, mid(from, p, .25), mid(from, p, .5), mid(from, p, .75), p].map(([x, y], j) => [x, y + 3 * Math.sin(j / 4 * Math.PI)]), 2.4, t, u > 3 ? i + 1 : 0); rib(h, p, 30 * i - 120 + 300 * k, 11, 1) }) : () => sheet((s, h) => rib(h, [slot[0] + 2 * (1 - shut), slot[1]], A + 180, lerp(15, 12.6 - .3 * (3 - i), shut), 1 - shut)))
      if (u === 8) { me.onSound?.("click", 1); me.onFeel?.("tap"); g.jolt = 5 } }
    g.jolt = Math.max(0, (g.jolt || 0) - 1); g.aim = GUN.aim - (g.jolt > 2 ? 2 : 0) + (up >= 0 && up < 5 || up >= 13 && up < 19 || up >= 27 && up < 34 ? 3 : 0); g.grip = [...GUN.grip]; g.open = 0
    // the head goes, and the spine comes after it out of the hole, under the gun, up behind the drum and back over the barrel
    if (pull > .04) { const k = Math.min(1.05, pull), G = p => g.at(p), [hx, hy] = HOLE, WAY = [HOLE, [-54, -38], [-40, -50], [-22, -56], G([-8, 4]), G([-3, -12]), G([-8, -27]), G([-24, -30]), G([-46, -28]), G([-66, -30]), G([-80, -40])], first = [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1].map(v => [hx - 26 * v, hy - 10 * Math.sin(v * 2)]), LOW = [HOLE, [-66, -36], [-60, -48], [-54, -58], [-52, -68], [-54, -80], [-60, -92], [-68, -100], [-76, -106], [-85, -110], [-93, -112]], now = first.map((p, i) => k < .5 ? mid(p, LOW[i], ease.both(k * 2)) : mid(LOW[i], WAY[i], ease.both(k * 2 - 1)))
      const N = now.at(-1), look = lerp(-64, 10, Math.min(1, k * 1.1)); N[0] += shakes; const S0 = along(now, .8), P = [hx + 13, hy + 1], span = Math.hypot(S0[0] - P[0], S0[1] - P[1]), E = [lerp(S0[0], P[0], .5) - Math.max(3, 30 - span * .28) - 6 * k, lerp(S0[1], P[1], .46)], soft = smooth(now, 3, false), J = 12 + 12 * Math.abs(Math.sin(t * .4))
      g.put(g.over, () => sheet((s, h) => {
        for (const [a, b] of [[4, 0], [-3, 1]]) { h.l("K", [[hx + a, hy], now[2 + b]], 3, 0, 2); h.l("H3", [[hx + a, hy], now[2 + b]], 1.6, 0, 1) }
        chain(h, soft, 5, -1); bone(h, S0, E, 4); bone(h, E, P, 3.4); for (const [a, b] of [[-6, 6], [-1, 9], [4, 8], [8, 3]]) { const q = [P, [P[0] + a * .6, P[1] + b * .5], [P[0] + a, P[1] + b]]; h.l("K", q, 3.4, 0, 2.4); h.l("SL", q, 1.8, 0, 1) }
        skull(s, N, look, J, "wide")
      })) }
    if (up === 0 || up === 13 || up === 27) { me.onSound?.("rips", .8); me.onFeel?.("tap") } if (up === 34) { me.onSound?.("latch"); me.onFeel?.("thud"); s.hop = 1 } if (up === 35) s.hop = 0
    fly(g); Object.assign(l, {look: -1, lid: .2, ear: r(0) > 0 ? .5 : 0, y: up > 0 ? -3 : 0, tip: up > 0 ? 4 : 0}); m.look = -1; m.down = up > 10 ? .2 : .6; s.hush = .45; g.lit = 1; g.lamps.push({x: -70, y: -40, z: 40, r: 70, k: 1.1}, {x: -80, y: -110, z: 40, r: 44, k: .7 * Math.min(1, pull)}); g.show(); yield 1
  }
}
