// The side of the ring's creature, as his gun pulls it over: hide, ribs and tendons in one piece. The ribs bite into the barrel, the hide between them is stretched like a sail back to the animal, and in the end the barrel is dressed in it. Raw side out: it's torn off, not worn.
// What it knows is only places: each rib from its root to its point, and where in the animal it was torn from. Whoever moves those moves all of it, so it never falls into pieces
import {grain} from "./paint.js"
import {inks} from "./pest.js"
import {TONES} from "./smith.js"
// It has the tones of the gun and no others: what's pulled over it is of the same stuff as what's under it, and he and his things stay in a few flat tones
export const RAW = inks({K: TONES.K, H0: TONES.M0, H1: TONES.M1, H2: TONES.B1, CB: TONES.C1, SL: TONES.C2, F1: TONES.P1, F2: TONES.P2, RIM: TONES.PR})
const mix = (a, b, k) => a + (b - a) * k, two = (p, q, k) => [mix(p[0], q[0], k), mix(p[1], q[1], k)], clamp = v => Math.max(0, Math.min(1, v))
//   a place along a line of points, k from 0 to 1
const along = (P, k) => { const n = P.length - 1, u = clamp(k) * n, i = Math.min(n - 1, Math.floor(u)); return two(P[i], P[i + 1], u - i) }
const toward = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
// Hide between two lines, in small planes. Under tension it has creases along the pull, darker next to a bone; thin in the middle, so that light comes through. open(u, v): there it's torn away
const hide = (h, A, B, {nu = 5, nv = 6, seed = 0, tight = 0, open = null, bow = 0, sag = 0} = {}) => {
  const at = (u, v) => { v *= 1 - sag * Math.sin(Math.PI * clamp(u)) * (.8 + .5 * grain(seed, 4)); const p = two(along(A, v), along(B, v), u), d = toward(along(A, v), along(B, v)), k = bow * Math.sin(Math.PI * u) * 4 * v * (1 - v); return [p[0] - d[1] * k, p[1] + d[0] * k] }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u = i / nu, v = j / nv, cu = u + .5 / nu, cv = v + .5 / nv; if (open?.(cu, cv)) continue; const near = Math.min(cu, 1 - cu), g = grain(i * 3 + seed, 7), ink = near < .5 / nu + .01 ? "H0" : "H1"; h.p(ink, [at(u, v), at(u + 1.04 / nu, v), at(u + 1.04 / nu, v + 1.04 / nv), at(u, v + 1.04 / nv)], 0) }
  // one or two creases that catch the light, and none goes all the way
  for (let i = 1; i < nu; i++) { const g = grain(i + seed, 11), a = .1 + .3 * g, b = a + .3 + .3 * tight * g; if (g > .4 || open?.(i / nu, (a + b) / 2)) continue; h.l("H2", [at(i / nu, a), at(i / nu, (a + b) / 2), at(i / nu, b)], 1, 0) }
}
// One rib: thick and red where it broke off the backbone, bent, its point sharp
const rib = (h, P, w = 3, joint = false) => { const [x0, y0] = P[0]; if (joint) h.l("K", [[x0 - .5, y0], [x0 + .5, y0]], w + 3, 0); h.l("K", P, w + 2.2, 0, 2.4); h.l("CB", P, w, 0, 1.2); h.l("SL", P.map(([x, y]) => [x - .5, y - .5]).slice(0, -1), w * .46, 0, 1); h.l("H2", P.slice(0, 2), w + .6, 0, w * .8); h.l("H2", [P[0], two(P[0], P[1], .5)], 1.2, 0, 1); if (joint) h.l("H2", [[x0 - .3, y0 + .3], [x0 + .4, y0 + .3]], w + .4, 0) }
//   a tendon: tight, or hanging down in a point when it has snapped. Never a ring: small and white that reads as a clip
export const tendon = (h, a, b, {slack = 0, w = 1.8, snapped = 0, raw = 0} = {}) => {
  if (snapped) { const d = toward(a, b), l = Math.min(9, Math.hypot(b[0] - a[0], b[1] - a[1]) * .5), q = [a, [a[0] + d[0] * l * .45, a[1] + d[1] * l * .45 + .6], [a[0] + d[0] * l * .8 - d[1] * .6, a[1] + d[1] * l * .8 + 2.4], [a[0] + d[0] * l + d[1] * .8, a[1] + d[1] * l + 5.4]]; h.l("K", q, w + 1.6, 4, 1.4); h.l("SL", q, w, 4, .6); return }
  // raw: two red strands twisted round each other, thick at both ends, with a wet spot here and there. raw is how much they still give
  if (raw) { const n = 9, d = toward(a, b), P = e => Array.from({length: n + 1}, (_, i) => { const k = i / n, q = two(a, b, k), s = e * (.7 + .5 * grain(i, 3)) * Math.sin(k * 11); return [q[0] - d[1] * s, q[1] + d[0] * s + (slack + raw) * Math.sin(Math.PI * k)] }), A = P(1), B = P(-1); h.l("K", P(0), w + 2.2, 0, w + 1.4); h.l("H1", A, w, 0, w * .8); h.l("H2", B, w * .8, 0, w * .7); for (const i of [2, 5, 7]) h.l("SL", [B[i], two(B[i], B[i + 1], .6)], 1, 0); for (const q of [a, b]) h.l("H2", [q, [q[0] + .6, q[1]]], w + 2, 0); return }
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + slack], k = slack ? 4 : 0; h.l("K", [a, m, b], w + 1.8, k); h.l("CB", [a, m, b], w, k); h.l("SL", [a, m, b].map(([x, y]) => [x, y - .6]), 1, k)
}
// ribs: from left to right, each a line from its root to its point. feet: where the hide still hangs on the animal, one under each root; null: it's torn off. pull: 0 to 1 how tight. gap: between the second and the third it's torn open, that's where the stone of the gun is. shreds: how long what's left of the hide hangs down from the roots
// What's between two ribs while it's pulled: raw strands side by side, no two alike, drawn in at the waist, torn off unevenly above. hole: [how far across, how far up, how wide, how high], there it has given way, and a few threads still hold. A, B: from the foot on the animal to the point on the barrel
const strips = (h, A, B, {seed = 0, tight = 0, n = 5, hole = null}) => {
  const at = (u, v) => two(along(A, v), along(B, v), .5 + (u - .5) * (1 - .1 * tight * Math.sin(Math.PI * v))), rows = 14, gone = (u, v) => hole && ((u - hole[0]) / hole[2]) ** 2 + ((v - hole[1]) / hole[3]) ** 2 < 1 + .5 * (grain(Math.round(u * n) + seed, 29) - .5)
  for (let i = 0; i < n; i++) { const g = grain(i + seed, 13), to = i === 0 || i === n - 1 ? 1 : 1 - .15 * grain(i + seed, 19) - .03, ink = i === 0 || g < .34 ? "H0" : "H1"; for (let k = 0; k < rows; k++) { const v = k / rows, c = v + .5 / rows; if (c > to || gone((i + .5) / n, c)) continue; h.p(ink, [at(i / n, v), at((i + 1.08) / n, v), at((i + 1.08) / n, v + 1.06 / rows), at(i / n, v + 1.06 / rows)], 0) } if (g > .55) h.l("H2", [at((i + .5) / n, .2 + .5 * g - .1), at((i + .5) / n, .2 + .5 * g)], 1, 0) }
  // here and there a thread of flesh goes across from one strand to the next, so that no gap runs through
  for (let i = 0; i < n; i++) if (!i || grain(i + seed, 13) < .34) for (const v of [.2 + .16 * grain(i + seed, 37), .5 + .2 * grain(i + seed, 41)]) if (!gone((i + .5) / n, v)) h.l("H2", [at((i - .1) / n, v - .02), at((i + .5) / n, v + .02), at((i + 1.2) / n, v + .01)], 1.8, 0)
  if (hole) for (const [d, e] of [[-.45, -.2], [.3, .42]]) h.l("H2", [at(hole[0] + d * hole[2], hole[1] - hole[3]), at(hole[0] + (d + e) / 2 * hole[2], hole[1]), at(hole[0] + e * hole[2], hole[1] + hole[3])], 1, 0)
}
// its other side: his own black fur, turned over the last rib, in tufts
const fur = (h, P, e, w) => { const Q = [], M_ = [], m = 9; for (let i = 0; i <= m; i++) { const p = along(P, i / m), d = toward(along(P, i / m - .08), along(P, i / m + .08)), k = e * w * (i % 2 ? 1 : .5) * (.75 + .5 * grain(i, 5)), f = i % 2 ? 2.6 : 0; Q.push([p[0] - d[1] * k - d[0] * f, p[1] + d[0] * k - d[1] * f]); M_.push([p[0] - d[1] * k * .5, p[1] + d[0] * k * .5]) } h.p("F1", [...P, ...Q.reverse()], 0); h.l("F2", M_.slice(1, -1), Math.max(1, w * .24), 0, 1) }
export function flank(s, h, rim, {ribs, feet = null, pull = 0, gap = 0, shreds = 0, sway = 0, thick = 3}) {
  const n = ribs.length, hole = gap ? (u, v) => ((u - .5) / (.2 + .28 * gap)) ** 2 + ((v - .64) / (.46 * gap)) ** 2 < 1 + .3 * (grain(Math.round(u * 9), 3) - .5) : null
  s.group(() => {
    if (feet) { const L = ribs.map((P, i) => [feet[i], two(feet[i], P[0], .5), ...P]); fur(h, L[n - 1], 1, 9); fur(h, L[0], -1, 5); for (let i = 0; i < n - 1; i++) { const k = Math.max(0, Math.min(1, (pull - .4) * 2.2)); strips(h, L[i], L[i + 1], {seed: 7 * i + 3, tight: pull, n: 5, hole: k > .1 ? i === 1 ? [.5, .56, .34 * k, .17 * k] : i === 3 ? [.46, .4, .3 * k, .11 * k] : null : null}) } return }
    // the fur of its outside, only to be seen as a black fringe along both ends
    for (const [P, e] of [[ribs[0], -1], [ribs[n - 1], 1]]) { const Q = [], m = 6; for (let i = 0; i <= m; i++) { const p = along(P, i / m), d = toward(along(P, i / m - .1), along(P, i / m + .1)), k = e * (i % 2 ? 6 : 2.6) * (.8 + .5 * grain(i, 5)); Q.push([p[0] - d[1] * k, p[1] + d[0] * k + (i % 2 ? 2 : 0)]) } h.p("F1", [...P, ...Q.reverse()], 0) }
    for (let i = 0; i < n - 1; i++) hide(h, ribs[i], ribs[i + 1], {seed: 5 * i, tight: pull, open: i === 1 ? hole : null, bow: -1.4, sag: feet ? .24 : .1, ...(i === 1 && gap ? {nu: 9, nv: 9} : {})})
    // what hangs from the roots is torn off, so each ends in its own way: two or three tips, and one of them is only a thread
    if (shreds) for (let i = 0; i < n; i++) { const [x, y] = ribs[i][0], l = shreds * (.5 + .9 * grain(i, 9)), k = sway * (1 + .3 * i), q = (a, b) => [x + a + k * b, y + l * b], c = 1.2 * (grain(i, 31) - .5), short = .45 + .3 * grain(i, 33); h.p(i % 2 ? "H1" : "H2", [q(-3.2, 0), q(3.2, 0), q(2.8 + c, .3), q(3.4 + c, short), q(1.2 + c, short - .16), q(.9 + c, .62), q(c, 1), q(-.6 + c, .66), q(-1.8, short + .1), q(-2.8 - c, short + .22), q(-2.6, .3)], 0); if (l > 9) h.l(i % 2 ? "H2" : "H1", [q(-1.6, .1), q(-1.2 + c, .5)], 1, 0); if (i % 2) h.l("H2", [q(-2.4, short), q(-3.4 - c, short + .4)], 1, 0) }
  }, rim, -.4)
  // under each root hangs what tore off with it, no two of the same length
  if (feet) for (let i = 0; i < n; i++) { const [x, y] = feet[i], l = 4 + 7 * grain(i, 9) * pull; h.p(i % 2 ? "H1" : "H2", [[x - 2.6, y - 2], [x + 2.6, y - 2], [x + 1 + sway, y + l], [x - .6 + sway, y + l * .8]], 0) }
  for (const P of ribs) rib(h, P, thick, !!feet)
}

// What's left of its body once nothing is in it: the skin has sunk over the skull that stands there, and one sees whose head it is by the dents. k: how high it still stands
export const drape = (h, k = 1) => {
  const y = v => 5 + (v - 5) * k, G = l => l.map(([a, b]) => [a, y(b)]), O = G([[-92, 5], [-86, -6], [-81, -14], [-78, -24], [-73, -31], [-67, -31], [-61, -25], [-58, -14], [-50, -6], [-40, 0], [-36, 5]])
  h.p("F1", O, 0); if (k < .6) return; h.l("F2", G([[-78, -20], [-73, -27], [-68, -28]]), 1.4, 3, 1); for (const [a, b] of [[-73.4, -14], [-65.6, -13.6]]) { h.p("K", G([[a - 2.6, b - 1.4], [a, b - 2.8], [a + 2.6, b - 1], [a + 2, b + 2], [a - 1.6, b + 2]]), 0) }
  for (const l of [[[-80, -13], [-84, -5], [-85, 3]], [[-59, -13], [-55, -6], [-47, 0]], [[-70, -9], [-71, -3], [-69, 3]], [[-62, -8], [-61, -1], [-57, 3]]]) h.l("K", G(l), 1.3, 3, 1)
}
