// The glove from near is far too big for him in the room, and it crushes his hand down to its size: iron slides over iron, one bone after the other gives way under it. What stands here is every size between the two, each of them drawn for its own size: a wide finger has more plates, not larger ones, and every edge is one dot at every size.
// The hand he keeps is the one of worn.js, and at the end that one takes over
import {T, poly, line, dot, spike, rod, OPEN, KINDS, crack, over, bow} from "./worn.js"
import {MAT as M, Sheet} from "./paint.js"
const {cos, sin, PI, hypot, max, min, round, floor, ceil, abs} = Math, R = PI / 180, mix = (a, b, k) => a + (b - a) * k, K = KINDS.swing
// One state of it, all of it measured by the size he keeps (1). cuff: the ribs on his arm, back: the back of the hand, f: his four fingers from the top one down, thumb. Every part gives way by itself, so in between they don't fit each other, and that's what hurts
//   fold: how far the hand has given way across the middle, his fingers hang down from it, in degrees. shut: how far the ribs have closed round his arm. snap: how far each finger is bent where no joint is, in degrees. slip: how far the plates on the back are shoved over each other, in dots. wrist: the band is squeezed in. blood: 0 to 1
const turnBy = ([x, y], [a, b], deg) => { const c = cos(deg * R), s = sin(deg * R), u = x - a, v = y - b; return [a + u * c - v * s, b + u * s + v * c] }
// His stone in every size: the same corners, more facets the larger it is
function stone(s, [x, y], k, lit) {
  const X = round(x), Y = round(y), l = 2.4 * (lit - .6), g = p => p.map(([a, b]) => [X + round(a * k), Y + round(b * k)]), red = (p, v) => s.poly(g(p), M.eye, {flat: true, lift: v + l})
  const all = [[-3, -2.6], [1.6, -3], [4.4, -.8], [4.6, .8], [2, 3], [-1.4, 2.8], [-3.6, .4]]; line(s, [...g(all), g(all)[0]], "k0", 2.6); red(all, -1); red([[4.6, -.6], [4.6, .8], [2, 3], [-1.4, 2.8], [-.6, 1.2], [2, .9]], -3); red([[-2.4, -1.6], [.8, -1.9], [1.6, .2], [-1.8, .2]], 1); if (k > 1.3) red([[-1.8, -1.5], [-.4, -1.7], [-.6, -.7], [-1.7, -.7]], 5)
  for (const [p, q, t] of [[[-2.8, -2.3], [-3.9, -3], "red2"], [[-1.5, 2.6], [-2.6, 3.7], "red1"]]) line(s, g([p, over(p, q, .7)]), t, k > 1.4 && t === "red2" ? 2 : 1)          // here the two cracks leave it, at every size
}
//   blood that is pressed out of a seam: it spurts away from it in a few streaks, never in loose dots, and under it, it runs, two dots wide and then one, a drop at its end
const bleeds = (s, [x, y], [ux, uy], k, runs = 6) => {
  for (const [deg, from, n] of [[4, 1, 5], [4, 8, 3], [38, 1, 4], [-30, 1, 4], [-34, 7, 2]].slice(0, ceil(5 * k))) { const [a, b] = turnBy([ux, uy], [0, 0], deg); for (let i = from; i < from + n; i++) dot(s, x + a * i, y + b * i + i * i * .03, i === from + n - 1 ? "drop" : "blood3") }
  const l = round(runs * k); for (let i = 0; i < l; i++) { dot(s, x, y + i, i > l - 3 ? "drop" : "blood3"); if (i < l * .55 || i > l - 3) dot(s, x + 1, y + i, i > l - 3 ? "blood3" : "blood1") }
}
//   the broken end of one of his bones: two points, a shadow on the side away from the candles, red where it comes out. l: how long, w: how wide
const bone = (s, [x, y], [ux, uy], l, w) => { const at = (a, b) => [x + ux * a - uy * b * w, y + uy * a + ux * b * w], p = [at(-1, -.5), at(l * .55, -.5), at(l, -.42), at(l * .74, 0), at(l * 1.1, .4), at(l * .55, .5), at(-1, .5)], lit = ux * .6 - uy > 0 ? 0 : 1; line(s, [...p, p[0]], "k0", 2.4); poly(s, p, "white"); line(s, lit ? [p[0], p[1]] : [over(p[5], p[4], .8), p[5], p[6]], "grey"); line(s, [p[0], p[6]], "blood3", 2); line(s, [at(0, 0), at(l * .4, .1)], "blood3") }
export function crushed(s, X, Y, turned, roll, o) {
  const {back: kb = 1.8, f = [1.8, 1.8, 1.8, 1.8], thumb: kt = 1.8, snap = [], slip = 0, spread = 0, fold = 0, blood = 0} = o.crush, C = cos((roll || o.roll || 0) * R), S = sin((roll || o.roll || 0) * R)
  const P = p => p.map(([x, y]) => { [x, y] = [x * C - y * S, x * S + y * C]; return [turned ? X - x : X + x, Y + y] }), big = p => p.map(([x, y]) => [x * kb, y * kb]), dir = (x, y) => [x * C - y * S, x * S + y * C]; let first = true
  // folded right over, it lies on the back of his hand and its claw hangs down on the other side
  // two at once: two bones that stand apart and one run of blood each, or it's a red lump
  // a finger: from its knuckle on it has a size of its own. Broken, it goes on in a direction no finger has
  const finger = (way, k, i, o = {}) => {
    const [q0, ...q] = way, at = ([x, y]) => [q0[0] * kb + (x - q0[0]) * k, q0[1] * kb + (y - q0[1]) * k]; let p = [at(q0), ...q.map(at)]; if (i < 9 && (spread || fold)) p = p.map(v => turnBy(v, p[0], (1.5 - i) * spread - fold)); const w = (i === 3 ? 3.6 : i === 9 ? 4.2 : 4) * mix(1, k, .82), a = snap[i] || 0
    if (a) { const m = over(p[0], p[1], .62), [ux, uy] = [p[1][0] - p[0][0], p[1][1] - p[0][1]], l = hypot(ux, uy), lies = ([x, y]) => { if (abs(a) < 120) return [x, y]; const u = ((x - m[0]) * ux + (y - m[1]) * uy) / l, v = ((x - m[0]) * -uy + (y - m[1]) * ux) / l; return [m[0] + (u * ux + v * uy) / l, m[1] + (u * uy - v * ux) / l] }, far = p.slice(1).map(v => turnBy(lies(v), m, a)); p = [p[0], m, ...far]; const q = P(p); spike(s, q[3], q[4], q[5], w); rod(s, q.slice(1, 4), w * .94, {cuts: [l * .4, l * .4 + hypot(q[3][0] - q[2][0], q[3][1] - q[2][1]) * .5], ...o}); rod(s, q.slice(0, 2), w * 1.06, {cuts: [l * .3], ...o}); return () => { const n = dir(0, a > 0 ? -1 : 1), t = dir(-.5, a > 0 ? -.85 : .85); const two = snap.filter(v => v).length > 1; if (blood) bleeds(s, [q[1][0] + (two && i === 2 ? -2 : 0), q[1][1] + 1], t, blood * (two ? .25 : 1), two ? 14 : 7); bone(s, [q[1][0] + n[0], q[1][1] + n[1]], two ? dir(i === 2 ? -.8 : -.15, -.9) : t, k > 1.3 ? 10 : 6, k > 1.3 ? 3.4 : 2.8) } }
    const q_ = P(p), l1 = hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), l2 = hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]), n = k > 1.2 ? 2 : 1, cuts = []; for (let j = 1; j <= n; j++) cuts.push(l1 * j / n); for (let j = 1; j < n; j++) cuts.push(l1 + l2 * j / n)
    spike(s, q_[2], q_[3], q_[4], w); rod(s, q_.slice(0, 3), w, {cuts, mid: 1.1 * mix(1, k, .5), ...o}); return null
  }
  const own = () => { if (!first) return; first = false; const after = []
    poly(s, P([...K.shade.slice(0, 1).map(([x, y]) => [x * kb, y * kb]), [-13 * kb, -6 * kb], [-15 * kb, 0], [-14 * kb, 8 * kb], [-9 * kb, 11 * kb]]), "k0"); after.push(finger(K.thumb, kt, 9)); for (const i of [3, 2, 1, 0]) after.push(finger(K.fingers[i], f[i], i, {under: i === 3}))
    s.group(() => poly(s, P(big(K.back)), "k1"), M.steel, -5)
    // the plates, further apart the larger it is, with one more edge inside. slip: the upper one is shoved down over the others and stands up at its edge
    const lay = (p, e, [dx, dy] = [0, 0], tone = "k1") => { const go = q => P(big(q).map(([x, y]) => [x + dx, y + dy])), q = go(p); line(s, [...q, q[0]], "k0", 2); poly(s, q, tone); if (kb > 1.3) { const c = q.reduce((a, b) => [a[0] + b[0] / q.length, a[1] + b[1] / q.length], [0, 0]); line(s, e.length ? go(e).map(v => over(v, c, .42)) : [], "k2") } if (e.length) { line(s, go(e).map(([x, y]) => [x, y + 1]), "k2"); line(s, go(e), "k4") } }
    const [top, mid, low] = K.plates; lay(...low, [slip * .7, -slip * .9]); lay(...mid, [slip * 1.1, 0])
    if (slip) { const up = p => p.map(v => turnBy(v, [-1, -4], 13 * slip)), edge = up(top[1]), [a, b] = [edge[0], edge.at(-1)]; line(s, P(big([[a[0], a[1] + 4], [b[0], b[1] + 4]])), "k0", 3); lay(up(top[0]), edge, [slip * .4, -slip], "k2"); line(s, P(big(edge).map(([x, y]) => [x + slip * .4, y - slip])), "lip") } else lay(...top)          // the upper one has come loose and stands up over the others like a lid
    const g = P(big([K.gem]))[0], far = p => P(p.map(([x, y]) => [x * kb, y * kb])); K.cracks.forEach((c, i) => crack(s, [[round(g[0]) + [-3.4, -2][i] * kb, round(g[1]) + [-2.8, 3.1][i] * kb], ...far(c.slice(1))], !i)); if (kb > 1.4) crack(s, far([[-1.4, 3.6], [-1.8, 6], [.2, 8.6]]), false)
    if (slip && blood) { const seam = far([[-7.4, -2], [-7.6, 6]]); bleeds(s, seam[0], dir(-.75, -.65), blood * .6, 0); for (const [a, b, l, w] of [[-10.6, 7, 5, 2.6], [-11.4, 2.6, 7, 3], [-10.4, -2, 9, 3]]) bone(s, far([[a, b]])[0], dir(-.42, -.9), l, w); bleeds(s, seam[1], dir(-.2, .98), blood * .2, 10) }
    for (const v of after) v?.(); s.late = () => stone(s, g, kb, o.lit)
  }
  return {spot() {}, knuckle() {}, seam() {}, lames() {}, plane: own, finger: own}
}
// The ribs of its cuff at any size, and how they close on his arm
export function ribs(s, [x, y], [ux, uy], {crush: {cuff: k = 1.8, shut = 0, wrist = 0, blood: now = 0, old = 0}, side = 1} = {}) {
  const at = ([a, b]) => [x + ux * a - uy * b * side, y + uy * a + ux * b * side], close = 1 - shut * .66, FAN = OPEN.map(([j, b, t], i) => [[j[0] * k, j[1] * k], [b[0] * k, b[1] * k * (1 - shut * .2)], [t[0] * k * (1 - shut * .12), t[1] * k * close + (shut && i === 2 ? 2 : 0)]]), J = FAN.map(f => at(f[0])), root = i => at([-1, FAN[i][0][1] * .66]), w = mix(1, k, .8), flat = kinds => (D, i) => kinds.includes(D[i])
  if (shut) for (const [a, b, l, h, d] of [[11, -8.4, 7, 5, -1], [18.4, -7, 5, 4, -1], [11.4, 7.6, 6.4, 4.6, 1], [17, 6, 4.4, 3.4, 1]]) { const p = [[a - l, b - d * 3], [a - l * .7, b + d * h * .6], [a, b + d * h], [a + l * .7, b + d * h * .5], [a + l, b - d * 3]].map(([u, v]) => at([u * k, v * k * (1 - shut * .1)])); poly(s, p, "cloth0"); poly(s, p.map(v => over(v, at([a * k, (b - d) * k]), .22)), "cloth1"); if (d < 0) line(s, p.slice(1, 4), "rim") }          // his sleeve is squeezed out between them
  const hull = new Sheet(s.w, s.h, s.ox, s.oy), D = s.data, cloth = flat([M.coat, M.gold, M.lace, M.lining, M.rim]), trim = flat([M.gold, M.lace]); hull.z = s.z; hull.straight(); hull.poly([J[0], ...FAN.map(f => at([f[2][0] + 1, f[2][1]])), J[4], root(4), root(0)], M.coat, {flat: true})
  for (let i = 0; i < D.length; i += 4) if (D[i + 3] && (hull.data[i + 3] ? cloth : trim)(D, i)) { D[i] = M.coat; D[i + 1] = D[i + 2] = 128; D[i + 3] = 128 - 22 }
  s.group(() => { for (let i = 0; i < 4; i++) { const m = at([mix(FAN[i][0][0], FAN[i + 1][0][0], .5) - 2 * k, (FAN[i][0][1] + FAN[i + 1][0][1]) / 2]); poly(s, [root(i), ...bow(J[i], m, J[i + 1], 8), root(i + 1)], "k1") } }, M.steel, -5)
  for (const i of [4, 3, 2, 1, 0]) { const l = hypot(J[i][0] - root(i)[0], J[i][1] - root(i)[1]); rod(s, [root(i), over(J[i], root(i), .04)], 2.8 * w, {cuts: k > 1.3 ? [l * .4, l * .72] : [], mid: .9 * w, tones: ["k3", "k1", "k0", "k0"]}) }
  // the band round his wrist. When it gives way it breaks in two, one half is shoved over the other, and between them stands his bone
  const b = 1 - wrist * .2, q = (p, d = 0, h = 0) => p.map(([a, c]) => at([a * mix(1, k, .7) + d, c * k * b + h])), band = (u, v, d, h) => { poly(s, q([[-.4, u * 1.05], [4, u * 1.15], [4, v * 1.15], [-.4, v * 1.05]], d, h), "k0"); poly(s, q([[.6, u * .94], [3, u], [3, v], [.6, v * .94]], d, h), "k1"); line(s, q([[2.6, u * .95], [2.6, v * .95]], d, h), "k4"); if (k > 1.3) line(s, q([[1.2, u * .86], [1.2, v * .86]], d, h), "k2") }
  if (!wrist) band(-6.4, 6, 0, 0)
  for (const i of [4, 3, 0, 1, 2]) spike(s, over(J[i], root(i), .06), at(FAN[i][1]), at(FAN[i][2]), 3.3 * w, {tones: ["worn", "lip", "lip"]})
  if (wrist) {          // his bone stands out of it at the top, the two halves of the band gape
    band(1, 6.4, -2.6 * wrist, 0); poly(s, q([[-3, -3.6], [6.6, -1.6], [6.6, 2.6], [-3, 1.8]]), "k0"); poly(s, q([[-2.2, -2.2], [5.8, -.4], [5.8, 1.8], [-2.2, .8]]), "blood1"); band(-7, -2.4, 3.6 * wrist, 0)
    const go = p => [ux * p[0] - uy * p[1] * side, uy * p[0] + ux * p[1] * side], unit = ([a, b]) => { const l = hypot(a, b); return [a / l, b / l] }
    for (const [from, to, h] of [[[-1, -4.6], [-1.2, -9.6], 1], [[4.4, -4.4], [8, -9], -1]]) { const p = q([from, to, [to[0] + h * 1.4, to[1] + 3.4], [from[0] + h * 2.4, from[1] + 1]]); line(s, [...p, p[0]], "k0", 2.2); poly(s, p, "k2"); line(s, [p[0], p[1]], "lip") }          // the edges of the band, bent up
    bone(s, q([[.6, -2.6]])[0], unit(go([.62, -1])), 13, 2.2); bone(s, q([[3.4, -2.2]])[0], unit(go([1.2, -1])), 8, 2)
  }
  const blood = wrist ? now : old; if (blood) { const [a, c, d] = q([[2, -6.4], [2, 6.4], [3.4, 1]]); bleeds(s, c, [-.3, .95], blood, 11); if (wrist) bleeds(s, a, [.55, -.84], blood * .6, 0) }
  s.late?.(); s.late = null
}
// His other hand claws into the arm of the chair while he howls, and what it does to the wood stays. In dots from the middle of his feet: three grooves, from where they went in down the front of it. Dark, their right wall pale where the wood broke, and at the lower end splinters stand up. k: how long they've got, 0 to 1
export function scores(k) {
  const s = new Sheet(40, 40, 72, 46); for (const [x, y, n, way] of [[-57, -34, 17, 1], [-52.6, -35, 21, -1], [-49, -33, 15, 1]]) {
    const end = max(3, round(n * k)), at = i => x + (i > n * .4 ? way : 0) * (i > n * .75 ? 1 : .4); for (let i = 0; i < end; i++) { dot(s, at(i), y + i, "gap"); if (i < end * .5 && i > 1) dot(s, at(i) - 1, y + i, "bark"); dot(s, at(i) + 1, y + i, i % 4 === 3 ? "chip" : "torn") }
    if (k > .4) for (const [a, b, t] of way > 0 ? [[0, 0, "chip"], [1, 0, "chip"], [2, 1, "torn"]] : [[0, 0, "chip"], [-1, 0, "chip"], [-1, 1, "torn"]]) dot(s, at(end) + a, y + end + b, t) }
  return s
}
// And when it's over: it smokes a little, and from its claws and out of its seams it drips. t: how long ago, in pictures. The last drops fall further apart
export function smokes(s, [x, y], roll, t) {
  const at = (a, b) => { const c = cos(roll * R), d = sin(roll * R); return [x + a * c - b * d, y + a * d + b * c] }
  for (const [i, [a, b, h, w]] of [[-14, -9, 15, 2.2], [-5, -8, 21, 2.8], [3, -7, 13, 2]].entries()) { const [X, Y] = at(a, b); for (let j = 0; j < h; j++) { const k = j / h, u = X + sin(j * .42 - t * .5 + i * 2) * w * (.3 + k), wide = k < .25 ? 2 : k < .7 ? 3 : 2; if ((j + i * 3 + t) % 9 > 6 && k > .4) continue; for (let n = 0; n < wide; n++) s.put(floor(u + n - 1) + s.ox, floor(Y - j) + s.oy, M.breath, 0, 0, 4.2 - 4.6 * k - (n ? 1 : 0)) } }
  for (const [a, b, n, h] of [[-27, 3, 0, 5], [-28, 9, 3, 9], [-24, 15, 1, 3], [-6, 12, 2, 7]]) { const [X, Y] = at(a, b), l = h + (t + n) % 4; dot(s, X, Y, "blood1"); dot(s, X, Y + 1, "blood3"); dot(s, X, Y + l, "drop"); dot(s, X, Y + l + 1, "blood3") }
}
