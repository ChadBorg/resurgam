// The grand staff: two bats grown into one thing. Left is the old one, bone and silver, right the new one, still alive. The stone has been driven into the head from above and split it,
// and the same scar runs down through stone, face and wood. The old one holds the new one with its ribs. 0,0 is where its foot stands, as in staff.js
import {MAT as M, Sheet, grain, smooth} from "./paint.js"
const mix = (a, b, k) => a + (b - a) * k, two = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), LEAN = -2.6
const inside = (p, x, y) => { let q = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) q = !q; return q }
const near = (p, x, y) => { let m = 1e9; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], dx = p[i][0] - a, dy = p[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - a - t * dx, y - b - t * dy)) } return m }
// ---- the stone: a tall block that has burst from top to tip. Every plane has one tone. 0 black to 5 white hot; a soul in each half makes the planes round it brighter
const RIFT = [[-2.4, -15], [1.6, -10.5], [-1.4, -5], [2, 1], [-.8, 8], [0, 19]]
const HALF = [[[[[-2.4, -15], [-7.4, -13], [-5.4, -5.5], [-1.4, -5], [1.6, -10.5]], 2], [[[-7.4, -13], [-11, -6], [-5.4, -5.5]], 3], [[[-11, -6], [-8.6, 3], [-4.4, 3], [-5.4, -5.5]], 1], [[[-8.6, 3], [-4.2, 11], [0, 19], [-.8, 8], [-4.4, 3]], 0], [[[-5.4, -5.5], [-4.4, 3], [-.8, 8], [2, 1], [-1.4, -5]], 1]],
  [[[[-2.4, -15], [3, -24], [5.6, -12], [2.4, -5], [-1.4, -5], [1.6, -10.5]], 1], [[[3, -24], [11.4, -11], [5.6, -12]], 2], [[[11.4, -11], [9, -.5], [5, -1], [5.6, -12]], 0], [[[9, -.5], [4.6, 9], [0, 19], [-.8, 8], [5, -1]], 0], [[[5.6, -12], [5, -1], [-.8, 8], [2, 1], [-1.4, -5], [2.4, -5]], 1]]]
const VEINS = [[[-1.4, -5], [-4, -7.4], [-7.4, -6.4]], [[2, 1], [4.6, 3], [7.4, 1.6]], [[-.8, 8], [-3.6, 6.6], [-6, 7.6]], [[1.6, -10.5], [4.4, -9.4], [7, -11]]], SOUL = [[-4.4, .6, .8], [4.6, -13, 1.15]]
function stone(s, X, Y, {a, b, open, red}) {
  const T = [[M.pelt, 0], [M.lining, 1.4], [red[0], red[1](-2)], [red[0], red[1](-.6)], [red[0], red[1](.8)], [red[0], red[1](3)]], on = (x, y) => { const g = open * .5; for (const i of [0, 1]) for (const [p, t] of HALF[i]) if (inside(p, x + (i ? -g : g), y)) return [i, t]; return null }
  for (let y = -24; y < 21; y++) for (let x = -18; x < 18; x++) { const v = y + .5, u = x + .5 - (v + 6) * .2, h = on(u, v) || on(u - .7, v) && on(u + .7, v), d = near(RIFT, u, v); let t; if (!h && (d > .5 + open * .35 || v < -15 || v > 17)) continue
    if (d < .5 + open * .35) t = d < .55 ? 4 : 3
    else { const [i, base] = h, k = i ? b : a, [cx, cy, size] = SOUL[i], e = Math.hypot((u - cx) * 1.3, v - cy), flame = Math.abs(u - cx) < size * (1.8 - Math.abs(v - cy) * .32); t = base + (e < 3 + 5 * k ? 1 : 0) + (e < 1 + 5 * k ? 1 : 0); if (flame) t = Math.abs(u - cx) < .8 && Math.abs(v - cy) < size * (1 + 2 * k) ? 5 : 4; else if (VEINS.some(p => near(p, u, v) < .5)) t = 3; else t = Math.min(3 + (k > .7 && e < 4 ? 1 : 0), t); if (!on(u - 1, v) || !on(u + .2, v - 1)) t = Math.max(t, 3); else if (!on(u + 1, v) || !on(u - .2, v + 1)) t = Math.max(t, 1) }
    s.put(X + x, Y + y, T[t][0], 0, 0, T[t][1]) }
}
// ---- the face, dot by dot. Left of the scar the skull of the old one, right of it the new one: hide, an eye that looks up at what has been driven into it, the mouth torn open across both
const FACE = [
  "......dLLLLcff.........",
  "....cLLLLLLcsfFFf......",
  "...cLLLLLLLcsfffFFf....",
  "..cLLLLLLLcsfffffFFFf..",
  "..cLLLcccLdsRRfffFFFf..",
  ".cLLcc###dcsRwwRRfffFf.",
  ".cLc######dsRwkkwRRfff.",
  ".cLc#ee###csRwkkwwwRff.",
  ".cLc#ee###csfRwwwwwRff.",
  ".cLcc#####c#sfRRRRRkff.",
  "..cLcc###Lc#sffRfffRff.",
  "..dcLLLLLd##s##RffFff..",
  "...dcLLLc##s###ffFfff..",
  "....cLLLc##s##Rfffff...",
  "....cLcLcLcsRRRRfRf....",
  "....cL#LcL#swRRwRwRf...",
  ".....L#L##L#s#w##wRf...",
  ".....L#L##L#s##k##Rf...",
  ".....c######skkkk#Rf...",
  ".....c######stttk#Rf...",
  ".....cL##L##sTTttwRf...",
  "......LL#LcLwTttwwRf...",
  "......cLLLLcswRwRRf....",
  ".......cLLLcsRRfff.....",
  "........dccdsffff......"]
const KEY = {L: [M.claw, 2], c: [M.claw, .2], d: [M.claw, -1.6], "#": [M.dark, 0], f: [M.pelt, 0], F: [M.pelt, 2], R: [M.eye, -1], w: [M.white, 1], k: [M.dark, 0], t: [M.eye, -2], T: [M.eye, -1]}
export function great({a = .5, b = .5, lit = 0, open = 1} = {}) {
  const s = new Sheet(100, 192, 48, 182), red = lit > .1 ? [M.ember, l => l + .6 + 1.2 * lit] : [M.eye, l => l], put = (x, y, m, l = 0, nx = 0, ny = 0) => { const [X, Y] = s.map([x, y]); s.put(Math.floor(X), Math.floor(Y), m, nx, ny, l) }
  s.turn(0, 0, LEAN); const FX = 0, FY = -119          // the top of the face, its middle
  // ---- the wing of the new one, behind everything
  const S = [8, -112], E = [20.6, -127], W = [24, -157], TIP = [[37, -145], [39, -123], [31, -102]], HIP = [5, -97], dip = (p, q, k) => two(two(p, q, .5), W, k)
  s.group(() => s.poly([S, E, W, dip(W, TIP[0], -.05), TIP[0], dip(TIP[0], TIP[1], .26), TIP[1], [35.4, -116], [33.4, -117.6], dip(TIP[1], TIP[2], .3), TIP[2], [25, -110], [20, -103], [15, -107], HIP], M.lining, {flat: true, lift: 1, tone: (x, y) => (Math.hypot(x - 15, y + 126) < 15 ? 2.6 : .4)}), M.batRim, 0)
  for (const t of TIP) s.line([W, [mix(W[0], t[0], .5) + 1.6, mix(W[1], t[1], .5) - .6], t], [2.4, 1.8, 1], M.pelt, {lift: 0}), s.line([t, [t[0] + (t[0] - W[0]) * .12, t[1] + (t[1] - W[1]) * .07 + 1]], [1.6, .8], M.claw, {lift: 0})
  s.group(() => s.line([S, E, W], [5, 3.6, 3.2], M.pelt, {lift: 1}), M.batRim, 0)
  s.line(smooth([W, [24, -165], [18.6, -172]], 5, false), [3.4, 3.2, 3, 2.8, 2.4, 2.2, 2, 1.6, 1.2, .8, .6], M.claw, {lift: .6})
  // ---- the wood: black on the old one's side, raw on the new one's
  const way = y => 1.1 * Math.sin(y * .05) - .2, half = y => mix(1.8, 3.6, Math.min(1, -y / 60)) + Math.max(0, (-84 - y) * .06), scar = y => way(y) + .9 * Math.sin(y * .16) + .6 * Math.sin(y * .43)
  s.group(() => { for (let y = -102; y < -8; y += .5) { const c = way(y), h = half(y); for (let q = -h; q <= h; q += .5) { const old = c + q < scar(y); put(c + q, y, old ? M.pelt : M.lining, old ? (q < -h + 1.3 ? 2 : 0) : (q > h - 1.3 ? .2 : 1.8) - (y > -40 ? 1.6 : 0)) } } }, M.batRim, -.2)
  for (let y = -100; y < -10; y += .5) if (grain(3, Math.floor(y / 5)) > .2) put(scar(y), y, red[0], red[1](y < -80 ? 1 : y < -46 ? -.6 : -2))
  // its ribs: out of the black half, over the scar, into the flesh of the other
  for (const [y, k] of [[-88, 1], [-47, .95], [-40, .9], [-33, .8], [-26, .7]]) { const c = way(y), h = half(y), p = smooth([[c - h - 2.4 * k, y + 1], [c - h * .3, y - 2.6 * k], [c + h * .5, y - 1.4 * k], [c + h * .8, y + 2 * k]], 4, false); s.line(p.map(([X, Y]) => [X, Y + 1]), 1, M.dark); s.line(p, p.map((_, i) => mix(1.9, .8, i / p.length)), M.claw, {tone: (x, Y, t) => 2 - t * .16}); put(c + h * .8, y + 3.4 * k, M.eye, -1) }
  const ring = (y, w, h) => { const c = way(y); s.group(() => s.poly([[c - w, y - h], [c + w, y - h], [c + w - .8, y + h], [c - w + .8, y + h]], M.claw, {flat: true, tone: (x, Y) => (Y < y - h + 1.2 ? 2.4 : .4) + (x < c - w * .4 ? .4 : x > c + w * .3 ? -1.8 : 0)}), M.dark, 0) }
  for (let y = -78; y < -54; y += .5) { const c = way(y), h = half(y) + .5; for (let q = -h; q <= h; q += .5) { const n = ((y + q * .5 + 90) % 4 + 4) % 4; put(c + q, y, n < 1 ? M.dark : M.coat, n < 1 ? 0 : n < 2 ? 1.6 : 0) } }
  ring(-80, 5, 1.8); ring(-53, 4.8, 1.8)
  s.group(() => s.poly([[-3.4, -13], [3.4, -13], [2, -4], [.4, 7], [-.4, 7], [-2, -4]], M.claw, {puff: 2, lift: 0}), M.dark, 0)
  // ---- the bone of the old one, bent over the stone, thorns on its back, and it ends in a talon
  const C = smooth([[6, -108], [13, -122], [15.4, -140], [11, -158], [-1, -169], [-15, -169.6], [-26, -160], [-29, -146], [-25, -136]], 8, false), n = C.length - 1, thick = i => (i < n * .55 ? mix(8.4, 6.6, i / n / .55) : mix(6.6, .6, Math.pow((i - n * .55) / n / .45, 1.2))), cut = Math.floor(n * .5)
  const side = (i, d) => { const [x, y] = C[i], [X, Y] = C[Math.min(n, i + 1)], [q, r] = C[Math.max(0, i - 1)], l = Math.hypot(X - q, Y - r) || 1, nx = (Y - r) / l, ny = -(X - q) / l; return [x - nx * d, y - ny * d, nx, ny, (X - q) / l, (Y - r) / l] }
  for (const [i, k] of [[25, .9], [32, 1.1], [39, 1], [46, .8]]) { const h = thick(i) / 2, [x, y, , , ux, uy] = side(i, h - .6), [X, Y] = side(i, h + 6 * k); s.group(() => s.poly([[x - ux * 2.4, y - uy * 2.4], [X - ux * 3.4, Y - uy * 3.4], [x + ux * 2, y + uy * 2]], M.claw, {flat: true, lift: i > 40 ? 1.6 : .6}), M.dark, 0) }
  s.group(() => s.line(C, C.map((_, i) => thick(i)), M.pelt, {lift: 0, tone: (x, y, t) => (t % 6 < 3.4 ? 2 : 0)}), M.batRim, .6)
  for (let i = 5; i < cut; i += 6) { const h = thick(i) / 2 - .2, [x, y] = side(i, h), [X, Y] = side(i, -h); s.line([[x, y], [X, Y]], 1, i % 12 === 5 ? M.eye : M.dark, {lift: i % 12 === 5 ? -1.6 : 0}) }
  s.line(C.slice(cut), C.slice(cut).map((_, i) => Math.max(.8, thick(i + cut) - .6)), M.claw, {tone: (x, y, t) => 0}); s.line(C.slice(cut + 2, n - 3).map((_, i) => side(i + cut + 2, thick(i + cut + 2) * .24).slice(0, 2)), 1.2, M.claw, {lift: 2.2})
  // ---- the stone: driven into the crown from above
  { const [X, Y] = s.map([-5, -136]).map(Math.round); stone(s, X, Y, {a, b, open, red}) }
  // ---- the face
  const ear = (p, q, l) => { s.group(() => s.poly(p, M.pelt, {flat: true, lift: l}), M.batRim, 0); s.poly(q, M.lining, {flat: true, lift: 2}) }
  ear([[FX + 6, FY + 5], [FX + 11, FY + 10], [FX + 21, FY + 1], [FX + 19, FY - 8]], [[FX + 9, FY + 5], [FX + 11, FY + 7], [FX + 19, FY], [FX + 18, FY - 4]], 0)
  ear([[FX - 6, FY + 4], [FX - 11, FY + 11], [FX - 19, FY + 7], [FX - 18.4, FY + 3], [FX - 22, FY + 1.6], [FX - 21, FY - 8]], [[FX - 9, FY + 4.6], [FX - 11, FY + 8], [FX - 17, FY + 5], [FX - 19, FY - 2]], 0)
  const [ox, oy] = s.map([FX, FY]).map(Math.round)
  s.group(() => FACE.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const k = r[i]; if (k === "." || j < 3 && Math.abs(i - 9 + j * -.4) < 2 - j * .6) continue; const [m, l] = k === "s" ? [red[0], red[1](j < 12 ? 1 : 0)] : k === "e" ? [red[0], red[1](1.4)] : KEY[k]; s.put(ox + i - 11, oy + j, m, 0, 0, l) } }), M.batRim, -.4)
  s.straight(); const o = new Sheet(100, 192, 52, 182); o.lay(s, 0, 0, true); o.more = {heart: [5, -136]}; return o          // it stands with the wing away from him, the stone towards his faces
}
