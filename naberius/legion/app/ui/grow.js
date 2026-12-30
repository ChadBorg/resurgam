// Before it is a blade it's a back. The ring's creature sits in his fist by its neck, and out of its split crown stands its spine: long, wet, every rib running like the legs of a centipede, and at its end a sting. It goes for his eye.
// His other hand takes hold of it at the crown and runs up it. At every joint it stops and breaks it straight: eight cracks. What lies behind his hand is blade, what lies before it still fights.
// Drawn after the skeleton of a rearing cobra (one thick line and a comb, all rib ends towards the tail) and after a centipede (on the outside of a bend they fan out, on the inside they crowd).
import {MAT as M, Sheet} from "./paint.js"
export const JOINTS = 8          // so many joints it has, and so many bones the blade
const RIBS = [13, 15.5, 17, 16.5, 14.5, 12, 9, 7], THICK = [9.4, 9.4, 9, 8.6, 8, 7.4, 6.6, 5.8]
// pts: where its joints are, from the one that's just breaking to the last, and then the point of its sting. run: where the wave of its ribs is. torn: how far the breaking joint gapes and spurts, 0 to 1. clamp: how far the ribs of the breaking joint are down already. drip: how long the blood hangs
export function writhes(s, {pts, run = 0, torn = 0, clamp = 0, drip = 1, spurt = 0}) {
  const n = pts.length - 2, first = JOINTS - n, J = pts.slice(0, -1).map((p, i) => { const q = pts[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, t = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; return {x: p[0], y: p[1], l, t, n: [-t[1], t[0]], g: Math.min(7, first + i)} })
  const at = (j, u, v) => [j.x + j.t[0] * u + j.n[0] * v, j.y + j.t[1] * u + j.n[1] * v], lit = (j, d) => j.n[0] * d * .75 + j.n[1] * d * .65 > 0          // the light comes from the candles, from below and from the right in this space
  const B = J.slice(0, n), dull = j => (j.g % 2 ? -1.8 : 0) + Math.min(3, Math.max(0, (-58 - j.y) * .055))          // up there no candle reaches: what's in its own light is lighter
  // the ribs, thick at the root and pointed, bent back towards the sting; every second pair lies deeper in the dark
  const inside = i => { const a = J[i], b = J[Math.min(n, i + 1)], z = J[Math.max(0, i - 1)], c = z.t[0] * b.t[1] - z.t[1] * b.t[0]; return Math.abs(c) < .12 ? 0 : Math.sign(c) }          // the side it's bent to: there they're short and crowd
  const rib = (j, i, d) => { const h = RIBS[j.g] * (inside(i) === d ? .62 : 1), c = i ? 0 : clamp, w = 2.2 * Math.sin(run + i * 1.05 + (d < 0 ? 1.4 : 0)), m = j.l * .5, k = 1 - .62 * c; return [at(j, m - 1, d * THICK[j.g] * .3), at(j, m + 1 + w * .4 + 3 * c, d * h * .62 * k), at(j, m + h * .4 + w + 4 * c, d * h * .95 * k), at(j, m + h * .95 + w * 1.4 + 3 * c, d * h * .84 * k)] }
  for (const dark of [1, 0]) for (const [i, j] of B.entries()) if (j.g % 2 === dark && j.g < 7) for (const d of [-1, 1]) { if (inside(i) === d && i % 2) continue          // inside a bend there's only room for every second one
    const p = rib(j, i, d), l = (lit(j, d) ? 1.8 : -.8) + dull(j); s.line(p, [5, 4.4, 3.6, 2.2], M.ink, {lift: -2}); s.line(p, [3, 2.6, 2, 1], M.claw, {lift: l}) }
  // what's left of its flesh, in the corner between rib and spine
  for (const [i, j] of B.entries()) for (const d of [-1, 1]) if ((i + (d > 0)) % 2) s.poly([at(j, j.l * .3, d * 2), at(j, j.l * .5, d * 6), at(j, j.l * .95, d * 5), at(j, j.l * 1.1, d * 2)], M.throat, {flat: true, lift: lit(j, d) ? 1.4 : -1})
  // the sinew that holds all of it: red in every gap
  s.line(J.map(j => [j.x, j.y]), 5, M.throat, {lift: 1}); s.line(J.map(j => [j.x, j.y]), 3, M.eye, {lift: .8})
  for (const [i, j] of B.entries()) if (i % 2 && drip) { const l = drip * (3 + 3 * (j.g % 3)); s.line([[j.x, j.y + 2], [j.x, j.y + 2 + l]], 1, M.throat, {lift: 2}); s.dot(j.x, j.y + 2 + l, M.eye, 0, 1, 1) }
  // the vertebrae: broad at both ends, narrow in the middle, on their back a ridge
  for (const [i, j] of [...B.entries()]) { const w = THICK[j.g] / 2, a = 1.6, b = j.l - 1.4, m = (a + b) / 2
    s.group(() => { for (const d of [-1, 1]) s.poly([at(j, a, 0), at(j, a, d * w * .7), at(j, a + 1.6, d * w * .74), at(j, m, d * w * .62), at(j, b - 2.4, d * w * 1.06), at(j, b, d * w * 1.06), at(j, b, 0)], M.claw, {flat: true, lift: (lit(j, d) ? .8 : -2.2) + dull(j) * .8}) }, M.ink, -2)
    s.line([at(j, a + 1, 0), at(j, b - .5, 0)], 1, M.ink, {lift: 0}); { const d = lit(j, 1) ? 1 : -1; s.line([at(j, b - 2.6, d * (w - .2)), at(j, b - .6, d * (w - .2))], 1, M.claw, {lift: 3.4 + dull(j) * .5}); s.dot(...at(j, a + 1.4, d * (w * .74 - .8)), M.claw, 2 + dull(j) * .5, 1, 1) } }
  // its last pair is a fork that points back: what goes in doesn't come out again
  if (n) { const j = B[n - 1]; for (const d of [-1, 1]) { const p = [at(j, j.l - 1, d * 2), at(j, j.l - 2.6, d * 5), at(j, j.l - 6.4, d * 7.4)]; s.line(p, [4.6, 3.6, 2], M.ink, {lift: -2}); s.line(p, [2.8, 2, 1], M.claw, {lift: lit(j, d) ? 3 : 1}) } }
  // the sting: the brightest thing there is. Later it's the point of the blade
  { const j = J[n], l = j.l, up = lit(j, 1) ? 1 : -1, was = B[n - 1], out = was ? (was.t[0] * j.t[1] - was.t[1] * j.t[0] > 0 ? -1 : 1) : 1, mid = u => out * 2.6 * Math.sin(Math.PI * Math.min(1, u)) ** .8 * Math.min(1, l / 14)          // a wet bulb, and out of it a thorn that's bent into the bow
    const edge = d => [[0, 1.6], [.06, 2.8], [.16, 3.6], [.28, 3.3], [.38, 2.1], [.52, 1.5], [.7, 1.1], [.86, .6], [1, 0]].map(([u, w]) => at(j, l * u, mid(u) + d * w)), axis = [0, .16, .3, .45, .6, .75, .88, 1].map(u => at(j, l * u, mid(u)))
    s.group(() => { s.poly([...edge(-up), ...axis.reverse()], M.claw, {flat: true, lift: 2.4}); s.poly([...edge(up), ...axis], M.claw, {flat: true, lift: 6.6}) }, M.ink, -2)
    s.line([.42, .6, .8, 1].map(u => at(j, l * u, mid(u) + up * .4)), 1, M.claw, {lift: 8}); s.dot(...at(j, l * .15, mid(.15) + up * 1.6), M.claw, 9, 2, 1); s.line([at(j, l * .04, mid(.04) - 2.4 * up), at(j, l * .3, mid(.3) - 2.6 * up)], 1, M.throat, {lift: 1}); s.dot(...at(j, l + 1, 0), M.ember, 3, 1, 1) }
  // where it breaks the joint gapes, wet, away from him; what comes out of it is in gushes
  if (torn) { const j = J[0], a = spurt * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), go = (u, v) => [j.x + u * c + v * n, j.y - u * n + v * c]; s.poly([go(-2, -3.4), go(5, -4), go(6.6, 0), go(5, 3.4), go(-2, 3)], M.eye, {flat: true, lift: 1.4}); s.line([go(0, 0), go(5, .4)], 1, M.ink, {lift: 0}) }
}
// The blood out of a broken joint. No spray: one smooth bow that climbs out of the wound, goes over and falls, with a hard light on its outer side and beads at its end. When the pressure is gone it tears at the root, and what's outside flies on.
// at: the wound, age: how many pictures ago it broke, kind: which way it goes, size: how much of it (after move-1, see LEARNED.md: "Blood that spurts out of a joint")
const WAYS = [[7.6, 10], [10, 6.6], [5.6, 11], [9.6, 4.6]], PULL = 5
export function gushes(s, {at: [X, Y], age = 0, kind = 0, size = 1}) {
  const [vx, vy] = WAYS[kind % 4], p = t => [X + vx * t * size, Y - vy * t * size + PULL * t * t / 2], T = [1.1, 2.1, 3, 3.9, 4.8][age], from = [0, 0, 1.2, 2.5, 9][age], thin = [1, 1, .75, .6, 0][age]; if (T == null) return
  if (from < T) { const way = Array.from({length: 9}, (_, i) => p(from + (T - from) * i / 8)), w = (3.4 * thin + .4) * Math.min(1.2, size); s.line(way, [age < 2 ? w + 1 : 1, w, w * .8, w * .8], M.throat, {lift: age < 2 ? .6 : -.4}); s.line(way.slice(age < 2 ? 0 : 2).map(([x, y]) => [x + .5, y - .8]), 1, M.eye, {lift: age < 2 ? .4 : -1.4}) }
  for (const [t, off, r] of [[-.26, .8, 1.5], [-.06, -1, 2.1], [.12, .9, 1.6], [.3, -.4, 1.2], [.5, 1.6, .9], ...(size > 1.1 ? [[.2, -3, 1.4], [.62, -1.6, 1], [-.5, 2.6, 1.3], [.8, 1, .8]] : [])]) { const far = 1 + .5 * Math.max(0, age - 1), [x, y] = p(T + t * far), q = r * (age > 3 ? .7 : 1), o = off * far; s.line([[x, y + o - (age > 2 ? 1 : 0)], [x + .4, y + o + .5]], 2 * q, M.throat, {lift: age < 3 ? 1.4 : 0}); if (r > 1.3) s.dot(x + .6, y + o - q + .4, M.eye, age < 2 ? 1 : -.6, 1, 1) }
}
