// What his staff turns into when he gets up, and what turns into it when he sits down: one creature, from the claw at the top to the iron at the foot.
// The four fingers of the claw are its wings and its legs, the wood is its spine and its tail, the face in the palm is its head. The crystal falls into the hole that the face leaves, and the ribs close over it.
// Nothing here is swapped for anything else: a pose is a handful of numbers, and between two poses the numbers move. 0,0 is where the foot of the staff stands, as in staff.js
import {MAT as M, Sheet, grain, soft, cloud} from "./paint.js"
import {STANDS, wood, TWIGS, SLIPS, SIGN, END, LEG, ORB, visage, crystal} from "./staff.js"
const R = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k)), part = (m, a, b) => ease((m - a) / (b - a)), two = (a, b, k) => a.map((v, i) => mix(v, b[i], k))
export const mixed = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mixed(v, b[i], k)) : typeof a === "object" ? Object.fromEntries(Object.keys(a).map(n => [n, n in b ? mixed(a[n], b[n], k) : a[n]])) : mix(a, b, k))          // everything in between
export const TOP = 101, NODES = 9          // the wood reaches up to the palm; its way is given by so many points, from the iron to there
const straight = [Math.sin(STANDS * R), -Math.cos(STANDS * R)]
export const upright = (x = 0, y = 0, long = 1) => Array.from({length: NODES}, (_, i) => { const u = TOP * i / (NODES - 1) * long; return [x + straight[0] * u, y + straight[1] * u] })
const chain = (p, bones, d) => { const out = [p]; for (const [a, l] of bones) { const [x, y] = out[out.length - 1]; out.push([x + d * Math.cos(a * R) * l, y - Math.sin(a * R) * l]) } return out }
// Where the spine runs, k from 0 (the iron) to 1 (the palm), and which way it goes there
const course = way => { const n = way.length - 1, at = i => way[clamp(i, 0, n)], ends = i => (i < 0 ? two(way[0], way[1], -1) : i > n ? two(way[n], way[n - 1], -1) : at(i)); return k => { const f = clamp(k, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i, [a, b, c, d] = [ends(i - 1), at(i), at(i + 1), ends(i + 2)], p = [0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)), v = [0, 1].map(j => .5 * (c[j] - a[j] + 2 * (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t + 3 * (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t)), l = Math.hypot(...v) || 1; return [p, [v[0] / l, v[1] / l]] } }

// The claw as staff.js leaves it: every pose starts from here or ends here
export const CLAW = {
  way: upright(), crack: 0, bone: 0, thick: 1, iron: 1,          // crack: how far the wood has split between the pieces, bone: how far they are vertebrae
  tilt: STANDS, size: 1, raw: 0,          // the crown: how it leans, how large, how much of what's under its skin shows
  L: {arm: END[0].arm, nail: END[0].nail, skin: END[0].skin}, Q: {arm: END[1].arm, nail: END[1].nail, skin: END[1].skin}, web: 0,          // the two long fingers, or wings. web: how much skin there is between their bones
  F: LEG.end[0].map((v, i) => (i < 2 ? v : LEG.end[1][i])), B: LEG.end[1], wing: 0,          // the two others, or legs. wing: 0 thick as fingers, 1 thin as bones of a wing
  heart: [ORB[0], ORB[1] + TOP], gem: 1, ribs: 0, hole: 0,          // where the crystal is, from the middle of the palm, how large, and how far the ribs have closed over it
  head: [-.5, 9], nod: 0, big: .76, out: 0, jaw: 0, lid: 1, ear: 0,          // out: 0 the face in the palm, 1 a head of its own that looks to the side
  slips: 1, blow: 0}
// Its legs are drawn with the bones of staff.js, so the first two of the shorter one belong to the front
CLAW.F = [LEG.end[0][0], LEG.end[0][1], ...LEG.end[0].slice(2)]

// o: a pose. seeps: the light in the cracks of the crystal. m: which way its head looks, -1 to the left. t: something that runs, for what trembles
// behind: pieces of the tail, [from, to] of its whole length, that lie behind his hand: part "tail" draws just those, part "all" everything else
export function beast(o, {seeps = [0, 0, 0, 0, 0], turn = 0, face = -1, t = 0, lit = 0, beat = 0, behind = [], part: which = "all"} = {}) {
  const s = new Sheet(210, 200, 105, 175), C = course(o.way), palm = C(1)[0], W = o.wing, shown = (x, y, mat, lift = 0, nx = 0, ny = 0) => s.put(Math.floor(x) + s.ox, Math.floor(y) + s.oy, mat, nx, ny, lift), red = [M.eye, v => v]
  const long = o.way.reduce((n, p, i) => (i ? n + Math.hypot(p[0] - o.way[i - 1][0], p[1] - o.way[i - 1][1]) : 0), 0), crown = (at = [0, 0], deg = 0, big = 1) => { const a = o.tilt * R, c = Math.cos(a), n = Math.sin(a); s.turn(0, 0, o.tilt + deg, o.size * big, palm[0] + (at[0] * c - at[1] * n) * o.size, palm[1] + (at[0] * n + at[1] * c) * o.size) }
  // ---- the crown, measured from the middle of the palm
  crown()
  const wing = (w, d) => { const p = chain([d * mix(1.6, 5, W), mix(0, -5, W)], [...w.arm, ...w.nail], d), skin = w.skin.map(([a, l]) => chain(p[2], [[a + mix(9, 13, W), l * .5], [a - mix(9, 9, W), l * .5]], d)); return {p, skin, d} }
  const L = wing(o.L, -1), Q = wing(o.Q, 1), leg = (b, d) => chain([d * mix(.2, 3, W), mix(-.6, 7, W)], b, d), F = leg(o.F, -1), B = leg(o.B, 1)
  const band = (x, y, t) => (W < .5 && Math.floor(t * 3) % 2 ? 1.6 : -.4), rimmed = f => s.group(f, M.batRim, -.7 + .5 * W)
  const finger = (p, n, small = 0) => rimmed(() => {
    for (let i = 1; i < n; i++) s.line([p[i - 1], p[i]], [mix(3.6, 3 - .5 * i, W) - small, mix(3, 2.2 - .4 * i, W) - small], W > .6 ? M.batArm : M.pelt, {lift: .2 + .8 * W, tone: band})
    for (const [x, y] of p.slice(1, n)) { const r = mix(2.7, 1.8, W); s.poly([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], M.pelt, {flat: true, lift: 2}) }
    s.line(p.slice(n - 1), [mix(3.2, 2.4, W), mix(2.4, 2, W), 1.6, .7], M.claw, {tone: (x, y, t) => -2.2 + t * 1.1 + 1.4 * W})
    if (o.raw > .1) for (let i = 1; i < n; i++) s.line([two(p[i - 1], p[i], .5 - .5 * o.raw), two(p[i - 1], p[i], .5 + .45 * o.raw)], 1, M.eye, {lift: -1.6, tone: (x, y) => (grain(x + t, y) > .55 ? 1.6 : 0)})          // the skin has split along it
  })
  // the skin between its bones: it grows out of the strips and rags, red as the paper and full of holes
  const web = w => {
    const [S, E, H] = w.p, tips = w.skin.map(q => q[2]), mids = w.skin.map(q => q[1]), hip = [w.d * mix(3, 4.6, W), mix(2, 9, W)], rag = 1 - part(o.web, 0, .5), dip = (a, b, k) => two(two(a, b, .5), H, k)
    s.group(() => {
      const edge = [S, E, H, mids[0], tips[0], dip(tips[0], tips[1], mix(.3, .22, rag)), tips[1], dip(tips[1], tips[2], mix(.3, .22, rag)), tips[2], dip(tips[2], hip, mix(.34, .16, rag)), hip], seen = new Sheet(s.w, s.h, s.ox, s.oy); seen.m = s.m; seen.s = s.s; seen.poly(edge, M.batSkin, {puff: 3 + W, tilt: [w.d * -.12, .2]})
      const bones = [[S, E], [E, H], ...w.skin.map((q, j) => [q[0], tips[j]])].map(q => q.map(v => s.map(v))), [ax, ay] = s.map(H), scale = .2 / o.size
      for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (!seen.data[i + 3]) continue
        const near = Math.min(...bones.map(([a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], q = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - a[0] - q * dx, y - a[1] - q * dy) })), away = Math.hypot(x - ax, y - ay) / (30 * o.size)
        if (near > mix(1.2, .8, rag) && cloud((x - ax) * mix(scale, .23, rag) + 40, (y - ay) * mix(scale, .23, rag) + 9 * w.d + 40, 2) < mix(.3 + .22 * clamp(away - .5, 0, 1) + .5 * (1 - o.web) - .02 * near, .85 + .03 * near, rag)) continue; if (rag > .7) { s.put(x, y, M.batSkin, seen.data[i + 1] / 127.5 - 1, seen.data[i + 2] / 127.5 - 1, (seen.data[i + 3] - 128) / 16 - 1.2); continue }
        const vein = cloud((x - ax) * scale * 2.4 + 7, (y - ay) * scale * 2.4 + 90, 2); s.put(x, y, M.lining, seen.data[i + 1] / 127.5 - 1, seen.data[i + 2] / 127.5 - 1, 1.6 - 1.4 * away + (Math.abs(vein - .5) < .035 ? 1.4 : 0) + (near < 1.6 ? -1.6 : 0)) }
      for (const [j, q] of w.skin.entries()) s.line([q[0], mids[j], tips[j]], rag > .7 ? 1 : [1.8, 1.4, 1], M.batArm, {lift: mix(.6, -.6, rag)})
    }, M.batRim, mix(-.4, -1.4, rag))
  }
  if (which === "all") { finger(B, 3, .4 * W); web(L); web(Q) } s.straight()
  // ---- the wood, or the spine. Where it splits one sees how it glows inside; then each piece is a vertebra with a thorn, and the last one is the iron
  const step = .5 / Math.max(long, 1), piece = mix(12, 5.6, part(o.bone, 0, .8)), spine = () => {
    for (let k = o.iron * 2 / TOP; k <= 1.0001; k += step) {
      if (behind.some(([a, b]) => k > a && k < b) !== (which === "tail")) continue
      const u = k * TOP, [w0, w1] = wood(-u), [[cx, cy], [vx, vy]] = C(k), nx = -vy, ny = vx, far = (1 - k) * long, seg = far / piece, i = Math.floor(seg), f = seg - i, slim = mix(1, .45 + .75 * k, o.bone) * o.thick
      const gap = o.crack > 0 && (o.bone < .3 ? Math.abs(f - .5 - .22 * (grain(i, 5) - .5)) * piece < 1.3 * o.crack * (.5 + grain(i, 6)) : f > 1 - .34 * o.crack), half = Math.max(.6, w1 / 2 * slim * mix(1, gap ? .5 : .8 + .55 * Math.sin(Math.PI * Math.min(1, f / .72)), o.bone))
      for (let a = -half; a <= half; a += .5) { const x = cx + nx * (a + w0 * (1 - o.bone * .7)), y = cy + ny * (a + w0 * (1 - o.bone * .7)), edge = a < -half + 1.1
        if (gap) shown(x, y, M.eye, Math.abs(a) < half * .5 ? .6 : -1.6 + .5 * beat); else if (o.bone > .45) shown(x, y, M.claw, (a < -half * .2 ? .6 : -1.4) - 1.2 * (1 - k) + (f < .2 ? .7 : 0), a / half * .8, 0); else shown(x, y, M.pelt, edge ? 2.2 : grain(Math.floor(w0 + a) >> 1, Math.floor(-u) >> 2) > .8 ? -1.4 : 0, a / half * .8, 0) }
    }
    if (o.bone > .3) for (let i = 1; i * piece < long - 6; i++) { const k = 1 - (i + .4) * piece / long; if (k < .06) break; if (behind.some(([a, b]) => k > a && k < b) !== (which === "tail")) continue; const [[x, y], [vx, vy]] = C(k), h = (3.4 * (.4 + .6 * k)) * part(o.bone, .3, 1); s.line([[x, y], [x - vy * h * face - vx * h * .7, y + vx * h * face - vy * h * .7]], [1.6, .8], M.claw, {lift: .2 - (1 - k)}) }
  }
  const on = (u, a) => { const [[x, y], [vx, vy]] = C(u / TOP); return [x - vy * a, y + vx * a] }, twig = (p, big) => { for (let i = 1; i < p.length; i++) for (let k = 0; k <= 1; k += .08) { const [x, y] = two(p[i - 1], p[i], k), w = (1.1 - .35 * (i - 1 + k)) * big; for (let a = -w; a <= w; a += .5) shown(...on(-y, x + a), M.pelt, .6) } }
  s.group(() => { spine(); const big = 1 - part(o.bone, 0, .4); if (big > .2) for (const [y, , p] of TWIGS) twig([[wood(y)[0], y], ...p], big) }, M.rim, .2 * o.bone)
  if (which === "tail") return s
  { const [[x, y], v] = C(0), n = [-v[1], v[0]], q = (a, b) => [x + n[0] * a + v[0] * b, y + n[1] * a + v[1] * b], g = mix(1, 1.35, o.bone); s.group(() => s.poly([q(-2 * g, 3), q(2 * g, 3), q(.6, -5 * g), q(-.6, -5 * g)], M.iron, {puff: 1.6, lift: .6 + .8 * o.bone}), M.dark) }
  const tie = 1 - part(o.bone + o.crack, .1, .9); if (tie > 0) { const at = (u, a) => { const [[x, y], [vx, vy]] = C(u / TOP); return [x - vy * (a + wood(-u)[0]), y + vx * (a + wood(-u)[0])] }          // the sinews where he holds it: they snap first
    for (const [x, k] of [[-1.8, .9], [1.6, 1], [.2, .8]]) for (let y = 94; y > 94 - 24 * k * tie; y -= .5) shown(...at(y, x * (1 - .3 * (94 - y) / 24) + .8 * Math.sin(-y * .3 + x)), M.coat, x < 0 ? 1 : -.4)
    for (let i = 0; i < Math.floor(tie * 6.99); i++) { const y = 70 - i * 2.4; s.line([at(y, -2.8), at(y + 1.2, 2.8)], 1.4, M.coat, {lift: i % 2 ? -.6 : .8}) } }
  // ---- the papers go with it, and in the air they are the ribbons at its tail
  for (const [i, p] of SLIPS.entries()) { const small = mix(1, .62, part(o.bone, 0, 1)) * o.slips; if (small < .2) continue
    const [[x0, y0], [vx, vy]] = C(-p.y / TOP), h = Math.round(p.long * small), w = small < .8 ? 3 : p.w, sign = SIGN[p.sign], mid = (w - 1) / 2; let a = -90 + p.off + o.blow * (i % 2 ? 1 : -1) * (.7 + .2 * i), x = x0 - vy * p.x * small, y = y0 + vx * p.x * small
    let at0; const still = o.bone < .1 && Math.abs(o.blow) < 12; if (still) { let u = p.x, v = p.y; for (let j = 0; j < p.thread; j++) { shown(...on(-v, u), M.tome, .4); u += Math.cos(a * R); v -= Math.sin(a * R) } at0 = [u, v] } else for (let j = 0; j < p.thread * small; j++) { shown(x, y, M.tome, .4); x += Math.cos(a * R); y -= Math.sin(a * R) }
    if (still) { const [u0, v0] = at0; s.group(() => { for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) { const X = u0 + Math.round(r * Math.tan((a + 90) * R)) + c - mid, rag = r - p.long + 4, out = c === 0 || c === w - 1; if (rag > 0 && grain(c + i * 5, 3) * 4 < rag || out && grain(r + i * 9, c) > .8) continue; const f = (sign[r - 2] || "")[c - Math.round(mid) + 1] === "#"; shown(...on(-v0 - r, X), f ? M.eye : M.tome, f ? -1.2 + .8 * beat : out ? .6 : -.8) } }, M.dark, 0); continue }
    s.group(() => { for (let j = 0; j < h; j += .4) { const nx = -Math.sin(a * R), ny = -Math.cos(a * R); for (let c = 0; c < w; c += .4) { const q = Math.floor(c), r = Math.floor(j / small), rag = r - p.long + 4, out = q === 0 || q === w - 1; if (rag > 0 && grain(q + i * 5, 3) * 4 < rag || out && grain(r + i * 9, q) > .8) continue; const f = (sign[r - 2] || "")[q - Math.round(mid) + 1] === "#"; shown(x + nx * (c - mid), y + ny * (c - mid), f ? M.eye : M.tome, f ? -1.2 + .8 * beat : out ? .6 : -.8) } x += Math.cos(a * R) * .4; y -= Math.sin(a * R) * .4; a += (i % 2 ? 1 : -1) * (1 + .1 * Math.abs(o.blow)) * j / p.long } }, M.dark, 0) }
  // ---- the body: the palm, which tears open to a breast
  const front = () => { finger(L.p, 3); finger(Q.p, 3) }
  crown(); front()
  rimmed(() => {
    s.poly([[-2.6, 10], [2, 10], [3.6, 4], [5, -1], [2, -5.4], [-3.6, -5], [-5.6, -1], [-4, 4]].map((p, i) => two(p, [[-3, 15], [3, 15], [6.4, 8], [10, -2], [6, -8], [-6, -8], [-10, -2], [-6.4, 8]][i], W)), M.pelt, {flat: true, lift: .8})
    if (W > .3) for (const d of [-1, 1]) s.poly([[d * 3, -7], [d * 7, -9], [d * 10.6, -4], [d * 8, -1], [d * 5, -4]], M.pelt, {flat: true, lift: 2.4})          // the shoulders
  })
  if (o.hole > .05) { const h = o.hole; s.poly([[-3.4, -4], [3.4, -4], [5.4, 0], [4.6, 5], [0, 8], [-4.6, 5], [-5.4, 0]].map(([x, y]) => [x * h, 1 + y * h]), M.throat, {flat: true, lift: -1.6, tone: (x, y) => (grain(x, y) > .7 ? -1 : 0)}) }
  // the head on its neck
  const [hx, hy] = o.head, q = o.out, neck = () => { if (q < .15) return; const a = [0, -3], b = [hx, hy], l = Math.hypot(hx, hy + 3) || 1, c = [mix(a[0], b[0], .5) - (hy + 3) / l * 3.4 * face, mix(a[1], b[1], .5) + hx / l * 3.4 * face]; rimmed(() => { s.line([a, two(a, c, .8), two(c, b, .3), b], [8, 6, 5, 5], M.pelt, {lift: 1.4, tone: (x, y, k) => (Math.floor(k * 2.4) % 2 ? -2 : .8)}) }); for (const k of [.3, .55, .8]) { const p = k < .5 ? two(a, c, k * 2) : two(c, b, k * 2 - 1); s.line([[p[0] - face * 2, p[1] - 1], [p[0] - face * 5.4, p[1] - 4]], [1.8, .8], M.claw, {lift: -.4}) } }
  neck(); crown([hx, hy], o.nod, o.big * mix(1, 1.15, q))
  if (q < .3) visage(s, 1 - q, {mouth: o.jaw, blink: o.lid, nick: 0, wide: .6 * (1 - o.lid), beat, red}); else skull(s, face, {jaw: o.jaw, ear: o.ear, lid: o.lid, q: part(q, .3, .8)})
  // the crystal, and the ribs that hold it
  crown(o.heart); { const [x, y] = s.map([0, 0]), k = crystal({size: o.gem * o.size, turn, lit, s0: seeps[0], s1: seeps[1], s2: seeps[2], s3: seeps[3], s4: seeps[4]}); s.straight(); s.more = {heart: [x - s.ox, y - s.oy], palm, tail: C(0)[0]}; crown(); if (o.ribs < .05) { finger(F, 3); s.straight(); s.lay(k, Math.round(x - s.ox), Math.round(y - s.oy)) } else { finger(F, 3, .4 * W); s.straight(); s.lay(k, Math.round(x - s.ox), Math.round(y - s.oy)) } }
  if (o.ribs > .05) { crown(); const r = o.ribs; for (const d of [-1, 1]) for (const [j, [y, l]] of [[-4, 8.6], [.4, 8], [4.8, 6.4]].entries()) { const reach = part(r, .1 * j, .7 + .1 * j); s.line([[d * l, y - 2], [d * (l - .2), y + .6], [d * mix(l, 5, reach), y + 2.6], [d * mix(l, 1.4, reach), y + 2.2]], [2, 2, 1.8, 1.2], M.claw, {lift: 1.6 - .5 * j}) } }
  s.straight(); return s
}
// Its head from the side: a long skull with horns that were twigs, drawn as if it looked to the left. 0,0 is where the neck begins
function skull(s, face, {jaw, ear, lid, q}) {
  const f = l => l.map(([x, y]) => [x * -face * mix(.8, 1, q), y]), a = 38 * jaw * R, c = Math.cos(a), n = Math.sin(a), low = l => f(l.map(([x, y]) => { const X = x + 1, Y = y - 1; return [-1 + X * c + Y * n, 1 - X * n + Y * c] })), e = ear
  if (jaw > .12) s.poly([...f([[1, 1], [-6, -.6], [-13.4, -1]]), ...low([[-13, 2.4], [-7, 2.4], [0, 1.6]])], M.throat, {flat: true, lift: -.4})
  s.group(() => {
    s.line(f([[2, -5], [6, -11], [11 + 2 * e, -14 + 5 * e], [14 + 2 * e, -19 + 11 * e], [18, -21 + 14 * e]]), [3, 2.4, 1.8, 1.4, .8], M.claw, {tone: (x, y, t) => -2.4 + .5 * t + (Math.floor(t * 2.4) % 2 ? -1 : .6)})
    s.poly(f([[3, -1], [2, -5], [6, -9], [15 + 2 * e, -11 + 8 * e], [10 + 2 * e, -5 + 4 * e], [5.4, 0]]), M.pelt, {flat: true, lift: 1})
    s.poly(low([[1.6, 1], [-2, 4], [-8, 4.6], [-14.4, 3], [-15.4, 1.4], [-13, 1.6], [-8, 2], [-3, .6]]), M.pelt, {flat: true, lift: 1.8})
    s.poly(f([[4, 1.6], [5, -3], [2, -7], [-3, -7.8], [-6.4, -5.8], [-12, -5], [-16, -5.6], [-17.4, -3], [-16.6, -.8], [-13, -.6], [-8, 0], [-4, 2.4]]), M.pelt, {flat: true, lift: 1})
    s.line(f([[-1, -7], [-2, -12], [1 + 3 * e, -17 + 3 * e], [1 + 6 * e, -22 + 6 * e]]), [2.6, 2, 1.6, .8], M.claw, {tone: (x, y, t) => -1.8 + .5 * t + (Math.floor(t * 2.4) % 2 ? -1 : .6)})
  }, M.batRim, .4)
  s.poly(f([[4.6, -2.6], [6.6, -7], [13 + 2 * e, -9.6 + 7 * e], [9 + 2 * e, -5 + 4 * e]]), M.batEar, {flat: true, lift: -2.6})
  s.line(f([[2, -5.4], [-3, -6.4], [-7, -4.4], [-13, -3.6]]), 1, M.pelt, {lift: 4})          // the light on the bridge of its nose
  for (const [x, l] of [[-15.6, 4.4], [-12.4, 2.6], [-9.8, 2.2], [-7.2, 1.8]]) s.line(f([[x, -1], [x + .4, -1 + l]]), [1.8, 1], M.bone, {lift: 3})
  for (const [x, l] of [[-14, 3.6], [-11, 2.4], [-8.2, 2]]) s.line(low([[x, 2.4], [x - .2, 2.4 - l]]), [1.6, 1], M.bone, {lift: 2})
  if (lid < .5) { s.poly(f([[-7.6, -2.8], [-6, -5], [-1.6, -5.4], [-2.4, -2.6], [-5, -2]]), M.dark, {flat: true}); s.poly(f([[-6.8, -3.2], [-2.4, -4.8], [-2.6, -3], [-5, -2.4]]), M.eye, {flat: true, lift: 1.6}); s.dot(...f([[-5.4, -4.2]])[0], M.eye, 3) } else s.line(f([[-7, -3], [-3, -4]]), 1.2, M.eye, {lift: -1})
}
// What is left of it on his finger: the tail wound round it, hard and tight, two wings as the claws that hold the stone. 0,0 is the middle of the finger. deg: how the finger leans
export function ring({deg = 0, seeps = [0, 0, 0, 0, 0], turn = 0, lit = 0, size = 1, wide = 6} = {}) {
  const s = new Sheet(44, 44, 22, 22), w = wide / 2 + .8; s.turn(0, 0, deg, 1)
  s.group(() => { for (const [i, y] of [-2, 1.4].entries()) s.line([[-w, y - 1], [-w * .4, y + .2], [w * .4, y + .2], [w, y - 1]], 1.8, M.claw, {lift: 1 - i * .8, tone: x => (Math.floor(x + 20) % 3 ? 0 : -1.6)}) }, M.dark, 0)
  const [x, y] = s.map([0, -.6]), k = crystal({size: .58 * size, turn, lit, s0: seeps[0], s1: seeps[1], s2: seeps[2], s3: seeps[3], s4: seeps[4]}); s.straight(); s.lay(k, Math.round(x - s.ox), Math.round(y - s.oy)); s.more = {heart: [x - s.ox, y - s.oy]}; s.turn(0, 0, deg, 1)
  for (const d of [-1, 1]) { s.line([[d * (w - .4), 1.6], [d * (w + .8), -1.4], [d * (w - .2), -4], [d * 1.6, -5]], [1.6, 1.4, 1, .6], M.claw, {lift: 1.4}); s.line([[d * (w - .8), 1.8], [d * 2, 3.4]], [1.4, .8], M.claw, {lift: .4}) }
  s.straight(); return s
}
// The blow of his fist reaches the floor without him: a red thread jumps from the stone on his finger to the ground. from there down, long: how far, k: 0 to 1 how much of it is still there
export function lash({long = 50, k = 1, n = 0} = {}) {
  const s = new Sheet(40, 90, 20, 4), p = Array.from({length: 8}, (_, i) => [i && i < 7 ? 9 * (grain(i, n + 3) - .5) : 0, long * i / 7]); s.line(p, k > .6 ? 2.4 : 1.2, M.eye, {lift: k > .6 ? 1 : -1}); if (k > .6) s.line(p, 1, M.eye, {lift: 4})
  for (const [i, d] of [[2, -1], [4, 1], [5, -1]]) s.line([p[i], [p[i][0] + d * 5, p[i][1] + 4], [p[i][0] + d * 8, p[i][1] + 11]], [1.2, .7], M.eye, {lift: -1 + k}); return s
}
// ---- the poses on the way. Everything they don't name is as in the claw
const pose = o => ({...CLAW, ...o})
export const KEY = {
  claw: CLAW,
  // it wakes: the eyes in the palm are open, the claw spreads, the wood bends in his fist and splits
  writhes: pose({way: [[-13, -4], [-4, -11], [9, -21], [14, -36], [8, -51], [2, -66], [-5, -78], [-6, -91], [1, -103]], crack: 1, bone: .2, tilt: 12, raw: .5, L: {arm: [[12, 13], [48, 12]], nail: [[66, 10], [84, 8], [112, 6]], skin: END[0].skin}, Q: {arm: [[4, 12], [34, 11]], nail: [[60, 8], [84, 7], [118, 5]], skin: END[1].skin}, web: .12, heart: [-1, -20], lid: 0, jaw: .9, big: .95, blow: 40}),
  // it tears itself out: the fingers have become arms with skin between them, the head comes out to the side on its neck, the crystal falls into the hole it leaves
  tears: pose({way: [[-40, -34], [-32, -22], [-18, -20], [-6, -29], [0, -44], [3, -60], [2, -76], [-1, -92], [2, -106]], crack: 1, bone: .75, tilt: 6, raw: 1, wing: .7, web: .55, L: {arm: [[38, 16], [64, 17]], nail: [[96, 5], [84, 4], [70, 2]], skin: [[16, 25], [-18, 27], [-52, 24]]}, Q: {arm: [[30, 16], [58, 16]], nail: [[92, 5], [80, 4], [66, 2]], skin: [[12, 24], [-22, 25], [-55, 23]]}, F: [[-40, 7], [-96, 7], [-80, 3], [-70, 2], [-60, 1.6]], B: [[-36, 7], [-90, 7], [-76, 3], [-66, 2], [-56, 1.6]], heart: [0, -9], gem: .82, hole: 1, ribs: .25, head: [-11, -14], nod: 30, big: .95, out: 1, jaw: 1, lid: 0, blow: 70}),
  // over his hand, measured from his wrist: its feet and its teeth are in it, its wings beat to get further in, and the tail is round the finger already
  bites: pose({way: [[-11, -31], [-10, -24], [-2, -19], [5, -22], [-1, -27], [-14, -29], [-21, -41], [-15, -55], [-3, -60]], crack: .5, bone: 1, thick: .9, tilt: -8, size: .8, raw: .35, wing: 1, web: 1, L: {arm: [[62, 16], [30, 19]], nail: [[80, 4], [60, 3], [30, 2]], skin: [[24, 29], [-16, 31], [-58, 26]]}, Q: {arm: [[66, 16], [36, 19]], nail: [[80, 4], [60, 3], [30, 2]], skin: [[30, 29], [-10, 31], [-52, 26]]}, F: [[-70, 8], [-100, 9], [-80, 3], [-60, 2], [-40, 1.6]], B: [[-50, 8], [-84, 9], [-70, 3], [-50, 2], [-30, 1.6]], heart: [0, 1], gem: .7, hole: 1, ribs: 1, head: [-13, 9], nod: -62, big: 1, out: 1, jaw: .7, lid: 0, blow: 40, slips: .8}),
  // it gets smaller and harder: the tail is round the finger, and the wings close about it like a coat
  winds: pose({way: [[-9, -30], [-6, -27], [1, -26], [4, -24], [-2, -22], [-9, -20], [-7, -17], [2, -18], [-3, -25]], crack: .4, bone: 1, thick: .7, tilt: -10, size: .54, raw: 0, wing: 1, web: 1, L: {arm: [[58, 15], [20, 12]], nail: [[100, 4], [80, 3], [60, 2]], skin: [[-70, 26], [-86, 30], [-104, 28]]}, Q: {arm: [[58, 15], [20, 12]], nail: [[100, 4], [80, 3], [60, 2]], skin: [[-70, 26], [-86, 30], [-104, 28]]}, F: [[-70, 6], [-100, 6], [-80, 3], [-60, 2], [-40, 1.6]], B: [[-70, 6], [-100, 6], [-80, 3], [-60, 2], [-40, 1.6]], heart: [0, 1], gem: .9, hole: 1, ribs: 1, head: [-7, -19], nod: 20, big: 1.05, out: 1, jaw: 1, lid: 0, blow: 0, slips: 0}),
  // back: it has torn itself off the finger, only the tail still holds on. Measured from the wrist
  parts: pose({way: [[-9, -20], [-2, -18], [4, -22], [-4, -25], [-13, -26], [-20, -32], [-22, -42], [-18, -53], [-13, -63]], crack: .8, bone: 1, thick: .85, tilt: -22, size: .8, raw: .8, wing: 1, web: 1, L: {arm: [[50, 17], [24, 20]], nail: [[80, 4], [60, 3], [30, 2]], skin: [[16, 30], [-28, 31], [-66, 27]]}, Q: {arm: [[70, 17], [44, 20]], nail: [[90, 4], [70, 3], [40, 2]], skin: [[34, 30], [-10, 31], [-50, 27]]}, F: [[-60, 7], [-104, 7], [-70, 3], [-60, 2], [-50, 1.6]], B: [[-20, 8], [-50, 9], [-40, 3], [-30, 2], [-20, 1.6]], heart: [0, 1], gem: .7, hole: 1, ribs: 1, head: [-9, -19], nod: 30, big: 1, out: 1, jaw: 1, lid: 0, blow: 30, slips: .7}),
  // the iron is in the stone again, and from there up it is wood already. Measured from the foot, like the claw
  stands: pose({way: [[0, 0], [.4, -12], [1.4, -25], [4, -37], [6, -49], [3, -61], [-1, -72], [0, -83], [4, -94]], crack: .9, bone: .4, tilt: 9, raw: .9, wing: .45, web: .4, L: {arm: [[40, 14], [70, 15]], nail: [[92, 7], [98, 6], [110, 4]], skin: [[-10, 18], [-40, 20], [-70, 17]]}, Q: {arm: [[30, 14], [58, 14]], nail: [[88, 6], [98, 5], [112, 3]], skin: [[-14, 18], [-44, 19], [-74, 16]]}, F: [[-20, 6], [20, 5], [60, 3], [90, 2], [100, 1.2]], B: [[0, 9], [30, 9], [60, 6], [90, 5], [120, 4]], heart: [-1, -12], gem: .88, hole: .8, ribs: .1, head: [-9, -3], nod: 20, big: .95, out: .8, jaw: 1, lid: 0, blow: 50}),
  // whole
  flies: pose({way: [[-9, -72], [-6, -80], [5, -84], [9, -88], [0, -91], [-8, -88], [-14, -98], [-13, -116], [-3, -134]], crack: .7, bone: 1, tilt: -4, raw: .2, wing: 1, web: 1, L: {arm: [[42, 17], [20, 20]], nail: [[80, 4], [60, 3], [30, 2]], skin: [[6, 30], [-38, 31], [-74, 27]]}, Q: {arm: [[42, 17], [20, 20]], nail: [[80, 4], [60, 3], [30, 2]], skin: [[6, 30], [-38, 31], [-74, 27]]}, F: [[-60, 7], [-104, 7], [-70, 3], [-60, 2], [-50, 1.6]], B: [[-56, 7], [-100, 7], [-66, 3], [-56, 2], [-46, 1.6]], heart: [0, 1], gem: .68, hole: 1, ribs: 1, head: [-9, -20], nod: 14, big: 1, out: 1, jaw: 1, lid: 0, blow: 30})
}
