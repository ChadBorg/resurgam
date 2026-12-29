// Naberius as a body with joints. A pose is nothing but numbers, so every pose can run into every other.
// Measured in dots from the floor between his feet: x to the right, y up is minus, z towards you.
import {lay} from "./world.js"
export const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = t => { t = clamp(t); return t * t * (3 - 2 * t) }
// One pose into another. What only one of them has stays as it is.
export const melt = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; if (typeof a === "number" && typeof b === "number") return mix(a, b, k); if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => i in b ? melt(v, b[i], k) : v); if (a && b && typeof a === "object" && typeof b === "object") { const o = {...a}; for (const n in b) o[n] = n in a ? melt(a[n], b[n], k) : b[n]; return o } return k < .5 ? a ?? b : b ?? a }
export const over = (a, b) => { if (Array.isArray(b) && b.some(v => v && typeof v === "object") && Array.isArray(a)) return a.map((v, i) => i in b ? over(v, b[i]) : v); if (!b || typeof b !== "object" || Array.isArray(b)) return b === undefined ? a : b; const o = {...a}; for (const n in b) o[n] = a && a[n] && typeof a[n] === "object" ? over(a[n], b[n]) : b[n]; return o }
export const add = (a, b, c = 1) => a.map((v, i) => v + b[i] * c), sub = (a, b) => a.map((v, i) => v - b[i]), len = a => Math.hypot(...a), unit = a => { const l = len(a) || 1; return a.map(v => v / l) }, dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0)
// Where the elbow or the knee is, when the ends are known. pole: the side it likes to bend to
export function bend(A, T, a, b, pole) { let d = sub(T, A), l = len(d); const far = (a + b) * .998, k = l > far ? far / l : l < Math.abs(a - b) + 4 ? (Math.abs(a - b) + 4) / (l || 1) : 1; d = d.map(v => v * k); l = len(d); const u = unit(d), c = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(Math.max(0, a * a - c * c)); let p = add(pole, u, -dot(pole, u)); p = unit(p); return [add(add(A, u, c), p, h), add(A, d)] }
const UP = 128, FORE = 122, THIGH = 165, SHIN = 165
const head = {x: 0, y: 0, yaw: 0, pitch: 0, tip: 0, jaw: 0, lid: .2, ear: 0, ear2: 0, look: 0}
const hand = {at: [150, -300, 60], a: 0, flat: 1, curl: [.5, .5, .5, .5], thumb: .4, wide: .14, pole: [.8, .5, -.4]}
// Seated, reading: the pose he always comes back to
export const SIT = {x: 620, y: 944, s: 1, turn: 0, lean: 0, bow: 0, hip: [0, -150, -10], tall: 230, breath: 0, sway: 0, wind: 0, open: 0,
  legs: [{at: [-84, 0, 150], turn: -.25, pole: [-.25, -.3, 1]}, {at: [84, 0, 150], turn: .25, pole: [.25, -.3, 1]}],
  mid: {...head}, left: {...head, x: -74, y: -20, tip: .02}, right: {...head, x: 78, y: -6, tip: .05, lid: .5},
  arms: [{...hand, at: [-104, -232, 180], a: -.5}, {...hand, at: [104, -232, 180], a: .5}]}
export const STAND = over(SIT, {hip: [0, -326, 0], legs: [{at: [-44, 0, 6], turn: -.35, pole: [-.2, 0, 1]}, {at: [46, 0, -4], turn: .35, pole: [.2, 0, 1]}], arms: [{at: [-176, -330, 40], a: .1, pole: [-1, .1, -.5]}, {at: [176, -330, 30], a: -.1, pole: [1, .1, -.5]}]})
// Where everything is. Turned by turn, seen a little from above, things in front a little bigger.
export function bones(P) {
  const c = Math.cos(P.turn), s = Math.sin(P.turn), k = P.s, to = p => { const x = p[0] * c + p[2] * s, z = p[2] * c - p[0] * s, f = 1 + z / 2600; return {x: P.x + x * f * k, y: P.y + (p[1] + z * .17) * f * k, z: z * k, f: f * k} }
  const J = {to, k}, L = P.lean, B = P.bow, H = P.hip, chest = (x, y, z = 0) => { const Y = y - P.tall, a = x * Math.cos(L) - Y * Math.sin(L), b = x * Math.sin(L) + Y * Math.cos(L); return [H[0] + a, H[1] + b * Math.cos(B) - z * Math.sin(B) * .0, H[2] + z - b * Math.sin(B)] }
  J.chest = chest; J.hip = H; J.neck = chest(0, 0, 0)
  J.legs = P.legs.map((l, i) => { const d = i ? 1 : -1, A = [H[0] + d * 42, H[1] + 6, H[2]], F = [l.at[0], l.at[1] - 22, l.at[2]], [knee, ankle] = bend(A, F, THIGH, SHIN, l.pole); return {hip: A, knee, ankle, turn: l.turn} })
  J.arms = P.arms.map((h, i) => { const d = i ? 1 : -1, A = chest(d * 116, 40 - 2 * P.breath, 6), [elbow, wrist] = bend(A, h.at, UP, FORE, h.pole); return {shoulder: A, elbow, wrist} })
  return J
}
// Lays a limb between two joints; past the joints it keeps its size.
export const limb = (A, B, L, wide = 1, flip = 1) => { const dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || .01, ux = dx / l, uy = dy / l, k = (A.f + B.f) / 2 * wide; return (u, v, h, o) => { const m = v < 0 ? v * k : v > L ? l + (v - L) * k : v / L * l, x = u * k * flip, t = clamp(v / L); o[0] = A.x + ux * m - uy * x; o[1] = A.y + uy * m + ux * x; o[2] = mix(A.z, B.z, t) + h * k } }
// Cloth that hangs along a chain of places. sway bends it to the side, more towards the hem
const hang = (l, L, d, k, sway, wave) => { const s = [0]; for (let i = 1; i < l.length; i++) s.push(s[i - 1] + Math.hypot(l[i].x - l[i - 1].x, l[i].y - l[i - 1].y, l[i].z - l[i - 1].z)); const all = s[s.length - 1]; return (u, v, h, o) => { const m = clamp(v / L) * all; let i = 1; while (i < l.length - 1 && s[i] < m) i++; const t = (m - s[i - 1]) / (s[i] - s[i - 1] || 1), a = l[i - 1], b = l[i], q = clamp(v / L); o[0] = mix(a.x, b.x, t) + u * k * d + sway * q * q * 60 * k + wave(q, u) * k; o[1] = mix(a.y, b.y, t) + (v > L ? (v - L) * k : v < 0 ? v * k : 0) - Math.abs(sway) * q * q * 8 * k; o[2] = mix(a.z, b.z, t) + h * k } }
const face = (x, y, P, s) => { const {yaw, pitch, tip} = P, M = 40, ca = Math.cos(tip), sa = Math.sin(tip), T = {yaw, pitch, mid: M}; return (px, py, h, a = 0, sx = 1, sy = 1, mid = M) => { const X = px * Math.cos(yaw) + (h - M) * Math.sin(yaw), Y = py * Math.cos(pitch) + (h - M) * Math.sin(pitch); return lay(x + (X * ca - Y * sa) * s, y + (X * sa + Y * ca) * s, tip + a, sx * s, sy * s, {...T, mid}) } }
export function midHead(w, x, y, s, o, z = 0, breath = 0) {
  const at = face(x, y, o, s); w.put("mid.mane", lay(x, y - 6 * s, o.tip * .4, s * .86 * (1 + .014 * breath), s * .92, {yaw: o.yaw * .4}), {z})
  for (const d of [-1, 1]) { const e = d < 0 ? o.ear : o.ear2; w.put(d < 0 ? "mid.ear" : "mid.ear2", at(d * (38 + 8 * Math.max(0, e)), -164 + 12 * Math.max(0, e), 6, d * (.13 + e * .7), -d * 1.22, 1.22 * (1 - .18 * Math.max(0, e)), 5), {z: z + 4}) }
  if (o.jaw > .03) w.put("mid.mouth", at(0, 0, 96, 0, 1, Math.min(1, .8 + o.jaw), 24), {z: z + 20}); w.put("mid.jaw", at(0, 3 + o.jaw * 26, 84, 0, 1, 1 + o.jaw * .1, 62), {z: z + 22}); w.put("mid.skull", at(0, 0, 40), {z: z + 24})
  for (const d of [-1, 1]) { w.put("mid.eye", at(d * 36 + o.look * 2.4, -138, 58, -d * .349, d, 1, 12), {z: z + 60}); if (o.lid > .02) w.put("mid.lid", at(d * 36, -138 - 9 * (1 - o.lid), 60, -d * .349, d, o.lid, 14), {z: z + 62}) }
}
// The outer ones: old is the one on our right. The neck runs from the collar to the back of the skull.
export function sideHead(w, base, x, y, s, o, old = false, z = 0) {
  const d = old ? -1 : 1, n = old ? "old" : "left", tip = o.tip * d, ca = Math.cos(tip), sa = Math.sin(tip), p = (px, py, a = 0, sx = 1, sy = 1, yaw = 0) => lay(x + (px * d * ca - py * sa) * s, y + (px * d * sa + py * ca) * s, tip + a * d, sx * s * d, sy * s, {yaw: (o.yaw * d + yaw), pitch: o.pitch, mid: 20})
  w.put("side.neck", limb({x: x + 2 * d * s, y: y + 4 * s, z: z - 6, f: s}, {...base, f: s}, 130, 1, d), {z}); const e = o.ear
  w.put(n + ".ear", p(6 + 10 * e, -44 + 6 * e, .5 + e * .7, -.95, .98), {z: z + 2}); w.put(n + ".ear", p(-22 + 12 * e, -42 + 6 * e, .02 + e * .8, 1.05, 1.1), {z: z + 8}); w.put(n + ".jaw", p(-46, 24, -o.jaw * .5), {z: z + 6}); w.put(n + ".skull", p(0, 0), {z: z + 12})
  w.put(n + ".eye", p(-66 + o.look * 2, -30, -.18), {z: z + 44}); if (o.lid > .02) w.put("mid.lid", p(-66, -30 - 6.6 * (1 - o.lid), -.18, -.8, .86 * o.lid), {z: z + 46})
}
// A hand at its wrist. a: which way it points, 0 is down. side -1: his arm on our left. show: 0 all, 1 only the back of it, 2 only the fingers
export function paw(w, W, h, side, {z = 0, inner = false, show = 0} = {}) {
  const s = W.f, a = h.a, ca = Math.cos(a), sa = Math.sin(a), at = (x, y) => ({x: W.x + (x * side * ca - y * h.flat * sa) * s, y: W.y + (x * side * sa + y * h.flat * ca) * s, z: W.z + z, f: s})
  if (show !== 2) w.put(inner ? "coat.inner" : "coat.palm", lay(W.x, W.y, a, s * side, s * h.flat), {z: W.z + z})
  if (show === 1) return
  const one = (from, dir, c, big = 1.12) => { const A = at(...from), t = a + dir * -side, l1 = 34 * big * Math.cos(c * .9), B = {x: A.x - Math.sin(t) * l1 * s * h.flat, y: A.y + Math.cos(t) * l1 * s * h.flat, z: A.z + 10 * Math.sin(c), f: s * big}, l2 = 26 * big * Math.cos(c * 2.1), C = {x: B.x - Math.sin(t) * l2 * s * mix(h.flat, 1, .3), y: B.y + Math.cos(t) * l2 * s * mix(h.flat, 1, .3), z: B.z + 4 - 12 * Math.sin(c), f: s * big}; A.f = s * big; w.put("coat.finger", limb(A, B, 34, 1, side), {z: 6}); w.put("coat.tip", limb(B, C, 26, 1, side), {z: 8}) }
  one([21, 14], -.75 - .5 * (1 - h.thumb), h.thumb * .8, 1.02); for (const i of [0, 3, 1, 2]) one([15 - i * 10.4, 50 - Math.abs(i - 1.4) * 3], (1.5 - i) * -h.wide, h.curl[i], [1.04, 1.16, 1.12, .95][i])
}
// All of him. between: things that belong between his layers {lap, chest, hands}
export function paint(w, P, {lap, front, last, J = bones(P), arms = [true, true]} = {}) {
  const {to, k} = J, D = Math.sign(P.turn) || 1, side = Math.abs(P.turn) > .5, t = P.time || 0, hip = (x, y = 0, z = 0) => to([J.hip[0] + x, J.hip[1] + y, J.hip[2] + z]), wave = (n, a) => (q, u) => q * q * Math.sin(t * 1.3 + n + q * 3 + u * .02) * (1.2 + 5 * a)
  const floor = (x, z) => to([J.hip[0] + x, Math.max(J.hip[1] + 340, -14) === -14 ? -14 : Math.min(-14, J.hip[1] + 336), J.hip[2] + z]), sitting = clamp((-J.hip[1] - 160) / 150, 0, 1)
  w.put("coat.tail", hang([hip(0, -16, -20), hip(0, 60, -30), floor(0, -40)], 290, 1, k, P.sway * .8, wave(0, Math.abs(P.sway))), {})
  const legs = [0, 1].sort((a, b) => to(J.legs[a].ankle).z - to(J.legs[b].ankle).z)
  for (const i of legs) { const l = J.legs[i], A = to(l.hip), B = to(l.knee), C = to(l.ankle), up = B.z - A.z > 60 && Math.abs(B.y - A.y) < 60 * k, f = l.turn + P.turn; if (!up) w.put("coat.thigh", limb(A, B, 165, 1, i ? -1 : 1), {}); w.put("coat.shank", limb(B, C, 165, 1), {z: 8}); if (up) w.put("coat.thigh", limb(A, B, 165, 1, i ? -1 : 1), {z: 4}); const F = {...C, y: C.y + 16 * C.f}; if (Math.abs(f) > .55) w.put("coat.footside", lay(F.x, F.y, 0, C.f * Math.sign(f), C.f), {z: C.z}); else w.put("coat.foot", lay(F.x, F.y, f * .3, C.f * (i ? 1 : -1), C.f), {z: C.z}) }
  for (const i of side ? [D > 0 ? 0 : 1, D > 0 ? 1 : 0] : [0, 1]) { const d = i ? 1 : -1, l = J.legs[i], K = l.knee, out = [K[0] + d * 34, K[1] + 4, K[2] - 6], a = hip(d * 46, -22, 8), stand = floor(d * 66, 22), sit = to([K[0] + d * 44, -26, K[2] - 26]), end = {x: mix(sit.x, stand.x, sitting), y: mix(sit.y, stand.y, sitting), z: mix(sit.z, stand.z, sitting)}, knee = to(out), half = {x: mix(knee.x, (a.x + end.x) / 2, sitting), y: mix(knee.y, (a.y + end.y) / 2, sitting), z: mix(knee.z, (a.z + end.z) / 2, sitting)}; w.put("coat.skirt", hang([a, half, end], 330, d, k, P.sway * (d === D ? 1 : .8), wave(d, Math.abs(P.sway))), {z: 4}) }
  const N = to(J.chest(0, 0, 0)), T = {yaw: P.turn * .75, pitch: P.bow * .4, mid: 10}
  w.put("coat.collar", lay(N.x - 10 * P.turn * k, N.y + 6 * k, P.lean, k * .96, k, {yaw: P.turn * .5, mid: 10}), {z: N.z - 30})
  { const g = lay(N.x, N.y, P.lean, k * (1 + .008 * P.breath), k * (P.tall / 230), T); w.put("coat.torso", g, {z: N.z}) }
  lap?.(J)
  const order = side ? [D > 0 ? 0 : 1, D > 0 ? 1 : 0] : [0, 1], arm = i => { const a = J.arms[i], S = to(a.shoulder), E = to(a.elbow), W = to(a.wrist); w.put("coat.sleeve", limb(S, E, UP, 1, i ? -1 : 1), {z: 14}); w.put("coat.cuff", limb(E, W, FORE, 1, i ? -1 : 1), {z: 20}); const Q = to(J.chest((i ? 1 : -1) * 104, 12, 30)); w.put("coat.shoulder", lay(Q.x, Q.y, P.lean + (i ? 1 : -1) * .1, (i ? 1 : -1) * k, k), {z: Q.z + 26}) }
  for (const i of order) if (arms[i] && !P.arms[i].over) arm(i)
  const H = (o, x) => { const p = to(J.chest(o.x * Math.cos(P.turn * .3), o.y - 1.5 * P.breath, 26)); return p }, turn = P.turn * .55
  const sides = [() => { const p = H(P.left), b = to(J.chest(-52, 34, 10)); sideHead(w, b, p.x - 26 * k, p.y - 96 * k, k * .96, {...P.left, yaw: P.left.yaw + turn * .4}, false, 34) }, () => { const p = H(P.right), b = to(J.chest(52, 34, 10)); sideHead(w, b, p.x + 26 * k, p.y - 90 * k, k * .96, {...P.right, yaw: P.right.yaw - turn * .4}, true, 34) }]
  for (const i of D > 0 ? [0, 1] : [1, 0]) sides[i]()
  { const p = to(J.chest(0, 34, 52)); w.put("coat.jabot", lay(p.x + 10 * P.turn * k, p.y, P.lean - P.sway * .1, k, k, {yaw: turn}), {z: p.z + 30}) }
  { const p = H(P.mid); midHead(w, p.x + 14 * P.turn * k, p.y, k, {...P.mid, yaw: P.mid.yaw + turn}, 46, P.breath) }
  for (const i of order) if (P.arms[i].over) arm(i)
  front?.(J)
  for (const i of order) { const h = P.arms[i], W = to(J.arms[i].wrist); if (!h.hide) paw(w, W, h, i ? 1 : -1, {z: 30, inner: h.inner, show: h.show || 0}) } last?.(J); return J
}
// Walking: phase in steps (one whole number per step), dir which way, stride how long
export function walk(P, phase, dir, stride = 92) { const a = phase * Math.PI, turn = dir * .95, step = i => { const q = ((phase + i) % 2 + 2) % 2, fore = q < 1 ? mix(1, -1, q) : mix(-1, 1, ease(q - 1)), up = q < 1 ? 0 : Math.sin((q - 1) * Math.PI); return {at: [(i ? 1 : -1) * 16, -up * 30, fore * stride], turn: 0, pole: [0, -.2, 1]} }; return over(P, {turn, hip: [0, -318 + 7 * Math.cos(a * 2), 0], bow: .05, lean: .012 * Math.sin(a), sway: -dir * .5 + .16 * Math.sin(a * 2), legs: [step(0), step(1)], mid: {y: 3 * Math.cos(a * 2 + .5)}, left: {y: -20 + 4 * Math.cos(a * 2 + 1)}, right: {y: -6 + 5 * Math.cos(a * 2 + 1.6)}}) }
