// The side of the ring's creature, as his gun pulls it over: hide, ribs and tendons in one piece. The ribs bite into the barrel, the hide between them is stretched like a sail back to the animal, and in the end the barrel is dressed in it. Raw side out: it's torn off, not worn.
// What it knows is only places: each rib from its root to its point, and where in the animal it was torn from. Whoever moves those moves all of it, so it never falls into pieces
import {grain} from "./paint.js"
const mix = (a, b, k) => a + (b - a) * k, two = (p, q, k) => [mix(p[0], q[0], k), mix(p[1], q[1], k)], clamp = v => Math.max(0, Math.min(1, v))
//   a place along a line of points, k from 0 to 1
const along = (P, k) => { const n = P.length - 1, u = clamp(k) * n, i = Math.min(n - 1, Math.floor(u)); return two(P[i], P[i + 1], u - i) }
const toward = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
// Hide between two lines, in small planes. Under tension it has creases along the pull, darker next to a bone; thin in the middle, so that light comes through. open(u, v): there it's torn away
const hide = (h, A, B, {nu = 5, nv = 6, seed = 0, tight = 0, open = null, bow = 0, sag = 0} = {}) => {
  const at = (u, v) => { v *= 1 - sag * Math.sin(Math.PI * clamp(u)) * (.8 + .5 * grain(seed, 4)); const p = two(along(A, v), along(B, v), u), d = toward(along(A, v), along(B, v)), k = bow * Math.sin(Math.PI * u) * 4 * v * (1 - v); return [p[0] - d[1] * k, p[1] + d[0] * k] }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u = i / nu, v = j / nv, cu = u + .5 / nu, cv = v + .5 / nv; if (open?.(cu, cv)) continue; const near = Math.min(cu, 1 - cu), g = grain(i * 3 + seed, 7), ink = near < .5 / nu + .01 && g < .7 ? "H0" : g + .5 * tight * (1 - Math.abs(2 * cv - 1)) > .86 ? "H2" : "H1"; h.p(ink, [at(u, v), at(u + 1.04 / nu, v), at(u + 1.04 / nu, v + 1.04 / nv), at(u, v + 1.04 / nv)], 0) }
  // one or two creases that catch the light, and none goes all the way
  for (let i = 1; i < nu; i++) { const g = grain(i + seed, 11), a = .1 + .3 * g, b = a + .3 + .3 * tight * g; if (g > .4 || open?.(i / nu, (a + b) / 2)) continue; h.l(tight > .5 ? "H4" : "H3", [at(i / nu, a), at(i / nu, (a + b) / 2), at(i / nu, b)], 1, 0) }
}
// One rib: thick and red where it broke off the backbone, bent, its point sharp
const rib = (h, P, w = 3) => { h.l("K", P, w + 2.2, 0, 2.4); h.l("CB", P, w, 0, 1.2); h.l("SL", P.map(([x, y]) => [x - .5, y - .5]).slice(0, -1), w * .46, 0, 1); h.l("H2", P.slice(0, 2), w + .6, 0, w * .8); h.l("H4", [P[0], two(P[0], P[1], .5)], 1.2, 0, 1) }
//   a tendon: tight, or curled up when it has snapped
export const tendon = (h, a, b, {slack = 0, w = 1.8, snapped = 0} = {}) => {
  if (snapped) { const d = toward(a, b), l = Math.min(9, Math.hypot(b[0] - a[0], b[1] - a[1]) * .5), q = [a, [a[0] + d[0] * l * .5, a[1] + d[1] * l * .5 + 1], [a[0] + d[0] * l * .8 - d[1] * 3, a[1] + d[1] * l * .8 + d[0] * 3], [a[0] + d[0] * l * .4 - d[1] * 5, a[1] + d[1] * l * .4 + d[0] * 5]]; h.l("K", q, w + 1.6, 4, w + .6); h.l("S3", q, w, 4, 1); return }
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + slack], k = slack ? 4 : 0; h.l("K", [a, m, b], w + 1.8, k); h.l("S2", [a, m, b], w, k); h.l("S3", [a, m, b].map(([x, y]) => [x, y - .6]), 1, k)
}
// ribs: from left to right, each a line from its root to its point. feet: where the hide still hangs on the animal, one under each root; null: it's torn off. pull: 0 to 1 how tight. gap: between the second and the third it's torn open, that's where the stone of the gun is. shreds: how long what's left of the hide hangs down from the roots
export function flank(s, h, rim, {ribs, feet = null, pull = 0, gap = 0, shreds = 0, sway = 0, thick = 3}) {
  const n = ribs.length, hole = gap ? (u, v) => ((u - .5) / (.2 + .28 * gap)) ** 2 + ((v - .64) / (.46 * gap)) ** 2 < 1 + .3 * (grain(Math.round(u * 9), 3) - .5) : null
  s.group(() => {
    // the fur of its outside, only to be seen as a black fringe along both ends
    for (const [P, e] of [[ribs[0], -1], [ribs[n - 1], 1]]) { const Q = [], m = 6; for (let i = 0; i <= m; i++) { const p = along(P, i / m), d = toward(along(P, i / m - .1), along(P, i / m + .1)), k = e * (i % 2 ? 6 : 2.6) * (.8 + .5 * grain(i, 5)); Q.push([p[0] - d[1] * k, p[1] + d[0] * k + (i % 2 ? 2 : 0)]) } h.p("F1", [...P, ...Q.reverse()], 0) }
    if (feet) for (let i = 0; i < n - 1; i++) { const waist = (p, q, e) => [p, two(p, q, .33).map((v, j) => v + (j ? 0 : e * 3 * pull)), two(p, q, .66).map((v, j) => v + (j ? 0 : e * 3.4 * pull)), q]; hide(h, waist(ribs[i][0], feet[i], i ? 0 : 1), waist(ribs[i + 1][0], feet[i + 1], i === n - 2 ? -1 : 0), {nv: 5, nu: 4, seed: 20 + 5 * i, tight: pull, open: pull > .6 && i % 2 ? (u, v) => ((u - .45) / .3) ** 2 + ((v - .5) / .24) ** 2 < 1 : null}) }
    for (let i = 0; i < n - 1; i++) hide(h, ribs[i], ribs[i + 1], {seed: 5 * i, tight: pull, open: i === 1 ? hole : null, bow: -1.4, sag: feet ? .24 : .1, ...(i === 1 && gap ? {nu: 9, nv: 9} : {})})
    if (shreds) for (let i = 0; i < n; i++) { const [x, y] = ribs[i][0], l = shreds * (.55 + .8 * grain(i, 9)), k = sway * (1 + .3 * i); h.p(i % 2 ? "H1" : "H2", [[x - 3, y - 1], [x + 3, y - 1], [x + 2 + k * .5, y + l * .5], [x + k, y + l], [x - 1.6 + k * .5, y + l * .55]], 0) }
  }, rim, -.4)
  for (const P of ribs) rib(h, P, thick)
}
