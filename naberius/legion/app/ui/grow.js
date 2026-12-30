// Before it is a blade it's a back. The ring's creature sits in his fist by its neck, and out of its split crown stands its spine: long, wet, every rib running like the legs of a centipede. It wants to get away from him.
// He closes his fist. From the hilt upwards one joint after the other is broken straight, its pair of ribs clamps down, and what lies straight is blade. What lies above still fights.
// Drawn after the skeleton of a rearing cobra (one thick line and a comb, the ribs longest in the upper third, all their ends towards the tail) and after a centipede (on the outside of a bend they fan out, on the inside they crowd).
import {MAT as M, Sheet} from "./paint.js"
const R = Math.PI / 180
// from: where the blade ends that's already locked, along its middle. kink: how far the back is bent off at the break, in degrees, plus to the side of plus. curl: how much further it turns from joint to joint. wave, phase: how it thrashes. joints: how many are still loose. run: where the wave of its ribs is
export function writhes(on, F, aim, {from = 31, kink = 0, curl = 0, wave = 0, phase = 0, joints = 11, run = 0, hood = 15, torn = 0, long = 10.4} = {}, turned) {
  const s = new Sheet(on.w, on.h, on.ox, on.oy), sun = .8 * Math.sin(aim * R) + .6 * Math.cos(aim * R) < 0 ? -1 : 1; s.turn(0, 0, -aim, 1, ...turned([0, .5], aim).map((v, i) => v + F[i]))
  const J = []; let x = from, y = 0, a = kink
  for (let i = 0; i <= joints; i++) { const k = i / joints, b = a + wave * Math.sin(phase + i * .8) * Math.min(1, i / 2), l = long * (1 - .5 * k); J.push({x, y, k, l, t: [Math.cos(b * R), Math.sin(b * R)], n: [-Math.sin(b * R), Math.cos(b * R)]}); x += l * Math.cos(b * R); y += l * Math.sin(b * R); a += curl }
  const at = (j, u, v) => [j.x + j.t[0] * u + j.n[0] * v, j.y + j.t[1] * u + j.n[1] * v]
  const rib = (i, j, d) => { const h = hood * Math.sin(Math.PI * Math.min(1, .2 + j.k * .8)) ** .7 + 1.5, w = .5 * Math.sin(run + i * 1.05 + (d < 0 ? 1.4 : 0)); return [at(j, 0, d * 1.8), at(j, h * (.1 + .3 * w), d * h * .6), at(j, h * (.66 + .5 * w), d * h * (1 - .2 * w))] }
  // what's left of its flesh hangs between the ribs, near the spine, in shreds
  for (const d of [-1, 1]) for (let i = 1; i < joints - 2; i++) { const [a, b] = [rib(i, J[i], d), rib(i + 1, J[i + 1], d)], k = [.95, .6, 1, .75][i % 4], q = (p, m) => [p[0][0] + (p[1][0] - p[0][0]) * m, p[0][1] + (p[1][1] - p[0][1]) * m]; s.poly([a[0], q(a, k), q(b, k * .7), b[0]], M.throat, {flat: true, lift: d === sun ? .6 : -1.4}) }
  // the ribs, for the spine lies on them: the side away from the candles darker
  for (const [i, j] of J.entries()) { if (i === 0 || i > joints - 2) continue
    for (const d of [-1, 1]) { const p = rib(i, j, d), lit = d === sun; s.line(p, [4.4, 3.8, 2.2], M.pelt, {lift: -5}); s.line(p, [2.8, 2.4, 1.4], M.batRim, {lift: lit ? 2 : -2}); s.line([p[1], p[2]].map(([x, y]) => [x, y]), [1.6, 1], M.claw, {lift: lit ? 1.6 : -2.4}) } }
  // the two long ones at its end, spread like a fork
  { const j = J[joints - 1]; for (const d of [-1, 1]) s.line([at(j, 0, d), at(j, 5, d * 5.4), at(j, 15, d * 6.4)], [2.6, 2, 1], M.claw, {lift: d === sun ? 2 : 0}) }
  // the sinew that holds all of it, red in every gap
  s.line(J.map(j => [j.x, j.y]), 3, M.eye, {lift: .6})
  s.group(() => { for (const [i, j] of J.entries()) { if (i === joints) continue; const w = 4.6 - 2.4 * j.k, l = j.l; s.poly([at(j, .7, w * .7), at(j, l * .45, w), at(j, l - 1, w * .6), at(j, l - .4, 0), at(j, l - 1, -w * .6), at(j, l * .45, -w), at(j, .7, -w * .7)], M.pelt, {flat: true, lift: 1.6}); s.line([at(j, 1, sun * w * .3), at(j, l - 1.4, sun * w * .3)], 1.2, M.claw, {lift: 1 - 1.6 * j.k}) } }, M.batRim, -1.6)
  { const j = J[joints]; s.line([at(j, -2, 0), at(j, 5, 0)], [2.4, 1], M.claw, {lift: 2.4}) }
  // where it breaks: the joint gapes, wet, and it spurts away from the bend
  if (torn) { const j = J[0], d = kink > 0 ? -1 : 1; s.line([at(j, -2, d * 3.4), at(j, 0, 0), at(j, 1, -d * 2)], [3, 2.4, 1.4], M.eye, {lift: 1}); for (const [u, v, l, w] of [[1, 6, 5, 2], [4, 11, 6, 1.6], [-2, 9, 4, 1.4], [6, 17, 5, 1], [0, 15, 4, 1]]) s.line([at(j, u * torn, d * v * torn), at(j, (u + .4 * l) * torn, d * (v + l) * torn)], [w, 1], M.throat, {lift: 3}) }
  s.straight(); return on.lay(s, 0, 0)
}
