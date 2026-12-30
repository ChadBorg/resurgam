// His slim gun from near, for the moment after it has snapped shut over his fingers and before they burst it (gloved.js): the gun of smith.js drawn anew at 1.667 times its size, not scaled up. Piece by piece, because each of them turns into something else.
// The frame is gloved.js's: from his wrist, the first number goes out along his hand to the mouth of the barrel, the second across it to the little finger, one dot is one dot of the near picture. p: a pen of smith.js that lies in that frame, so whoever draws with it says how the piece is tipped.
// His own black in three tones with hard borders and one hard light; the pale edge comes from done(s, true). What is torn is sharp and uneven: no knob, no round bow
import {parts} from "./smith.js"
const {moved} = parts
// All sizes in one place. edge: where the drum's back edge is, everything else is counted from there to the mouth. drum, barrel, mouth: from, to, half as high. gem: where the stone is, half its length and height. teeth: of the drum's back edge, in the back of his hand, each [how high it sits, how long, half as wide]. fingers: the four of his that lie inside the barrel, [height, where the tip is], and where their joints are. claws: only for who asks for them, how they stand out of the mouth, [height, how long]. frame: from, how far back over his hand, half as high. skull: the joint of its jaw and how large it is
export const NEAR = {edge: 36, drum: [0, 15, 14], barrel: [12, 58, 6.6], mouth: [58, 63, 8.6], gem: [26, 0, 5.8, 4], teeth: [[-10.4, 8, 2.8], [-4, 13, 3.6], [2.4, 6.6, 2.4], [6.8, 11, 3], [11.4, 6, 1.8]], fingers: [[-4.5, 52], [-1.5, 59], [1.5, 57], [4.5, 48]], joints: [20, 36], claws: [[-5, 13], [-1.6, 21], [2, 17], [5.4, 11]], frame: [1, 15, 16], skull: [4, -21, .84]}
const over = p => { const F = ([x, y]) => [x + NEAR.edge, y]; return {p: (t, q, sm) => p.p(t, q.map(F), sm), l: (t, q, w, end, sm) => p.l(t, q.map(F), w, end, sm), r: (t, x0, y0, x1, y1) => p.r(t, x0 + NEAR.edge, y0, x1 + NEAR.edge, y1)} }
const lerp = (a, b, k) => a + (b - a) * k, shut = q => [...q, q[0]]
// push: 0 as it bit, 1 right before it bursts. The barrel never gets thicker or longer, or it would be a big gun on his arm: his four fingers show through the steel as four long ridges, and with push the grooves between them become cracks. fire: how much light stands in them
export function barrel(pen, {push: w = 0, fire = w} = {}) {
  const p = over(pen), [b0, b1, B] = NEAR.barrel, [j0, j1] = NEAR.joints, F = NEAR.fingers, E = fire > .7 ? "E1" : fire > .4 ? "B2" : "B1"
  // the outline: one dot more over each joint and no more than that
  const e = .4 + .6 * w, up = [[b0, -B], [j0 - 3, -B], [j0, -B - e], [j0 + 4, -B], [j1 - 2, -B], [j1 + 1, -B - e], [j1 + 5, -B], [b1, -B]], low = [[b0, B], [j0 - 1, B], [j0 + 2, B + e], [j0 + 6, B], [j1 - 4, B], [j1 - 1, B + e], [j1 + 3, B], [b1, B]], q = [...up, ...low.reverse()]
  p.l("K", shut(q), 2); p.p("P0", q)
  // the sight and the notch behind it
  p.p("P2", [[b1 - 7.4, -B + 1], [b1 - 6.4, -B - 2.4], [b1 - 3.6, -B - 2.4], [b1 - 2.2, -B + 1]])
  // the grooves between the four fingers under the steel
  const groove = i => [(F[i][0] + F[i + 1][0]) / 2, Math.min(F[i][1], F[i + 1][1]) - 1]
  for (const i of [0, 1, 2]) { const [g, end] = groove(i); p.l("K", [[b0, g], [end, g]], 1.4, 1) }
  // the fingers: the light on the upper two, the lower two dark, each ends in a point; the joints stand as in a hand, thicker than the finger, and the steel over them is stretched pale
  F.forEach(([y, tip], i) => {
    const [body, light, pale, dim] = [["P2", "L", "G3", "PR"], ["P2", "PR", "G3", "PR"], ["P1", "P3", "PR", "P3"], ["P1", "P2", "PR", "P3"]][i], o = [0, 2.4, 1.2, -2][i]
    p.p(body, [[b0, y - 1.1], [tip - 6, y - 1.1], [tip, y + .4], [tip - 6, y + 1], [b0, y + 1]])
    for (const [x0, x1] of [[b0 + 1, j0 + o - 4], [j0 + o + 5, j1 + o - 4], [j1 + o + 5, tip - 4]]) if (x1 > x0) p.l(light, [[x0, y - .5], [x1, y - .5]], 1)
    for (const j of [j0 + o, j1 + o]) { const v = 1.5 + .5 * w; p.p(dim, [[j - 3.4, y], [j - 1, y - v], [j + 1.4, y - v], [j + 3.4, y], [j + 1, y + v], [j - 1, y + v]]); p.p(pale, [[j - 2.6, y - .4], [j - 1, y - v], [j + 1.4, y - v], [j + 2, y - .2]]) }
    p.l(pale, [[tip - 4, y - .2], [tip - 1, y + .3]], 1)
  })
  // with push the grooves tear open from the drum forward, right through the joints, each to another place: black first, then red deep inside
  if (w > .1) for (const i of [0, 1, 2]) { const [g, end] = groove(i), s = [1, -1, 1][i], to = lerp(j1 - 3, end + [0, 2, 3][i], Math.min(1, w * [.75, 1, .9][i])), Z = [[b0, g], [j0, g + .5 * s], [j1 - 1, g - .5 * s], [j1 + 4, g + .6 * s], [to, g]].filter(([x]) => x <= to); p.l("K", Z, 1.6 + 1.2 * w, 1); if (w > .4) p.l(E, Z.map(([x, y]) => [Math.min(x, to - 2.4), y]), 1 + .4 * w, 1); if (w > .8) p.l("E2", Z.slice(1, 3), 1, 1) }
  // the little finger's tip tears its ridge open: a hole with two lips, his claw goes through it
  if (w > .6) { const [y, x] = [F[3][0] + 1.3, F[3][1] + 1.6], k = (w - .6) / .4; p.p("K", [[x - 7 * k, y - 1], [x - 2, y - 1 - 1.6 * k], [x + 3 * k, y - .4], [x + 1.4, y + 1.8], [x - 5 * k, y + 1.6]]); p.l("B2", [[x - 5 * k, y - .4], [x, y - .6]], 1, 1); p.p("PR", [[x - 5, y - 1.4], [x - 2.4, y - 1.4 - 2 * k], [x - 1.4, y - 1]]); p.p("P3", [[x + 1, y - 1], [x + 3.4 * k, y - 2.4], [x + 4, y + .4]]) }
  p.p("K", [[b0 + 26, -B - 1.4], [b0 + 29.4, -B - 1.4], [b0 + 28.4, -B + 2], [b0 + 27, -B + 1.4]])
}
//   the mouth: black steel with a black hole, behind it one band of gold with a corner gone. Its gold tears a little with push. claws: 0 to 1, how far his claws stand out of it, left at 0 because it would make the barrel longer
export function mouth(pen, {push: w = 0, claws: out = 0} = {}) {
  const p = over(pen), [a, b, h] = NEAR.mouth
  p.p("K", [[a - 2, -h - 1], [b + 1, -h], [b + 1, h], [a - 2, h + 1]]); p.p("P2", [[a, -h + .6], [b, -h + 1.4], [b, h - 1.4], [a, h - .6]]); p.p("K", [[b - 2, -h + 3.4], [b + 1, -h + 4], [b + 1, h - 4], [b - 2, h - 3.4]])
  if (out > 0) for (const [y, l] of NEAR.claws) { const k = .9 + .9 * out, e = [b + 3 + (l - 3) * out, y * 1.5 + (y > 0 ? 1.6 : -1.6) * out], q = [[b - 2, y - k], [b + l * out * .55, lerp(y, e[1], .45) - k], e, [b + l * out * .5, lerp(y, e[1], .4) + k], [b - 2, y + k]]; p.l("K", shut(q), 1 + out); p.p("C1", q); p.p("C2", [q[0], q[1], e, [b, y]]); p.l("C3", [q[1], e], 1) }
  p.p("A1", [[a - 1, -h], [a + 1.6, -h], [a + 1.6, h], [a + .4, h], [a - 1, h - 2]]); p.p("A3", [[a - 1, -h], [a + 1.6, -h], [a + 1.6, -1], [a - 1, -1]]); p.p("A4", [[a - 1, -h], [a + 1.6, -h], [a + 1.6, -h + 2.4], [a - 1, -h + 2.4]])
  if (w > .3) { p.p("K", [[a - 2, -1.4 * w - .6], [a, 1], [a + 2.4, -.6 - 2 * w], [a + 2.4, 1.4 + 2.4 * w], [a - .4, 2.6], [a - 2, 2 + 2 * w]]); p.p("K", [[a, h + 1.6], [a + .6, h - 1 - 3 * w], [a + 2.6, h + 1.6]]) }
}
//   the drum: the lightest piece, round, the light only on top and darker row by row, three hollows along it, on it the torn stump his bat's skull sits on. And it is the mouth: its back edge is lips, hinged in front, open: 0 shut round his hand, 1 torn wide open. One drawing for both, so nothing hops between them
//   JAW: where the open one ends, [across, along] in thirds: its lip, its middle, the front; from the hinge out to the tip. Upper and lower, not the same
const JAW = {[-1]: [[[11, -1.5], [13, -1], [15, 0]], [[3.6, -12], [9, -11], [15, -8]], [[-6, -22], [4, -24], [14.4, -15]]], 1: [[[11, 1.5], [13, 1], [15, 0]], [[4.6, 11.4], [10, 11], [15, 8]], [[-4.6, 21], [5.4, 22.4], [14.4, 15]]]}
//   m: -1 upper, 1 lower; u: 0 the lip, 1 the front; v: 0 the middle of the drum, 1 its outer edge, more is outside it
const place = (o, m, u, v) => {
  const [d0, d1, h] = NEAR.drum, rnd = 2.6 * Math.max(0, (Math.min(1, v) - .62) / .38) ** 2, A = [lerp(d0 + rnd, d1 - rnd, u), m * h * v], i = v < .5 ? 0 : 1, j = u < .5 ? 0 : 1, f = v * 2 - i, g = u * 2 - j, J = JAW[m], c = n => lerp(lerp(J[i][j][n], J[i][j + 1][n], g), lerp(J[i + 1][j][n], J[i + 1][j + 1][n], g), f)
  return [lerp(A[0], c(0), o), lerp(A[1], c(1), o)]
}
//   on the lip at v: that place, which way is into the mouth, and which way is down along the lip
const lip = (o, m, v) => { const a = place(o, m, 0, v - .04), b = place(o, m, 0, v + .04), l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l * m, (b[1] - a[1]) / l * m], c = place(o, m, 0, v); return (out, w) => [c[0] - t[1] * out + t[0] * w, c[1] + t[0] * out + t[1] * w] }
const SOME = [0, .25, .5, .7, .85, 1], piece = (o, m, a, b, u0 = 0, u1 = 1) => { const V = SOME.map(k => lerp(a, b, k)); return [...V.map(v => place(o, m, u0, v)), place(o, m, (u0 + u1) / 2, b), ...V.map(v => place(o, m, u1, v)).reverse()] }
const tooth = (p, at, l, v, [dark, tone, light]) => { p.p("K", [at(-3, -v - 1.4), at(1, -v - 1), at(l + 1.8, 1.2), at(1, v + 1), at(-3, v + 1.4)]); p.p(dark, [at(-2, -v), at(l * .5, -v * .35), at(l, 1), at(l * .4, v * .7), at(-2, v)]); p.p(tone, [at(-2, -v), at(l * .5, -v * .35), at(l, 1), at(-2, v * .2)]); if (light) p.l(light, [at(-1, -v + .6), at(l * .5, -v * .3)], 1) }
//   teeth that only show when it opens, between the big ones, and the ones on its far side: [how high it sat on the lip, how long, half as wide]
const MORE = [[-13.2, 7, 1.6], [-7.2, 5, 1.5], [-1.6, 4, 1.2], [4.6, 4, 1.3], [9.4, 5, 1.4], [13.4, 6, 1.5]], FAR = [[-12, 7, 2], [-8.4, 9, 2.2], [-3, 5, 1.8], [2.8, 5, 1.8], [8, 9, 2.2], [12.4, 6, 1.8]]
export function drum(pen, o = {}) { jaws(pen, {...o, open: 0, part: "front", skull: false}) }
// part: "back" the gullet and the far lip, "front" both jaws with the teeth that lie over his fingers; the skull sits on the upper one and goes with it. jaw, lit: the skull's own, as in head
export function jaws(pen, {open: o = 0, part = "", push: w = 0, skull = true, jaw = 0, lit = 1, chin = true} = {}) {          // chin: false: the teeth below aren't there, the bat's own jaw lies over them
  const p = over(pen), h = NEAR.drum[2]
  if (part !== "front" && o > .04) {
    const rim = m => [.02, .25, .5, .75, .92].map(v => place(o, m, 0, v)), far = (v, m) => { const at = lip(o, m, v); return (out, y) => at(out + 3.4 * o, y) }, q = [...rim(-1).reverse(), ...rim(1), far(.8, 1)(4, 0), far(.4, 1)(5, 0), [lerp(0, 5, o), 0], far(.4, -1)(5, 0), far(.8, -1)(4, 0)]
    p.l("K", shut(q), 2); p.p("K", q); p.p("B0", [...rim(-1).slice(0, 4).reverse(), ...rim(1).slice(0, 4), far(.6, 1)(2, 0), [lerp(1, 7.6, o), 0], far(.6, -1)(2, 0)])
    // threads of flesh in the corner, torn between the two jaws
    for (const [a, b, x, t] of [[.2, .16, 0, "B2"], [.42, .3, -1, "B1"], [.3, .5, -2.4, "B1"]]) { const c = place(o, -1, 0, a), d = place(o, 1, 0, b); p.l(t, [c, [(c[0] + d[0]) / 2 + 2 + x, (c[1] + d[1]) / 2], d], 1.6, 1) }
    for (const [y, l, v] of FAR) tooth(p, far(Math.abs(y) / h, Math.sign(y)), l * o, v, ["C0", "C1"])
  }
  if (part === "back") return
  // the stump of the skull's neck
  { const N = [[1, -.86], [.4, -1.21], [3, -1.11], [4.4, -1.33], [7, -1.13], [9.4, -1.21], [10, -.86]].map(([x, v]) => place(o, -1, x / 15, -v)); p.l("K", shut(N), 2); p.p("P2", N) }
  for (const m of [-1, 1]) p.l("K", shut(piece(o, m, 0, 1)), 2.4)
  const T = [[-1, 0, 1, "G2"], [-1, .38, 1, "G3"], [1, 0, 1, "P2"], [1, 0, .74, "P3"], [1, 0, .42, "G2"]]; for (const [m, a, b, t] of T) p.p(t, piece(o, m, a, b)); p.l("L", [place(o, -1, .29, .81), place(o, -1, .73, .81)], 1.6)
  for (const [m, v, a, b] of [[-1, .42, .29, 2], [1, .12, .24, 3], [1, .6, .33, 1.8]]) { const q = [a, .6, 1].map(u => place(o, m, u, v)), e = [a + .07, .6, .9].map(u => { const [x, y] = place(o, m, u, v); return [x, y + b * .5 + 1] }); p.l("K", q, b, b); if (b > 1.9) p.l("PR", e, 1) }
  // open: the inner side of the lip, wet flesh the teeth stand in
  if (o > .15) for (const m of [-1, 1]) { const V = [.04, .25, .5, .75, .96]; p.l("K", V.map(v => lip(o, m, v)(0, 0)), 3.4 * o, 2); p.l("B1", V.map(v => lip(o, m, v)(-.4, 0)), 2 * o, 1) }
  if (o > .1) for (const [y, l, v] of MORE) if (chin || y < 2) tooth(p, lip(o, Math.sign(y), Math.abs(y) / h), l * o, v, ["C1", "C2"])
  // the teeth, what has to be read first: big, torn, of unequal length, their light on the upper edge; shut, there is blood where the two longest go in
  for (const [y, l, v] of NEAR.teeth) { if (!chin && y > 6) continue; const at = lip(o, Math.sign(y), Math.abs(y) / h); tooth(p, at, l, v, ["C1", "C2", "C3"]); if (l > 10 && o < .3) p.l("B2", [at(l - 1.6, 1), at(l, 1.4), at(l + .4, 4)], 1) }
  if (w > .4) { const C = [[7, .99], [8.6, .5], [6, .1]].map(([x, v]) => place(o, -1, x / 15, v)); C.push(place(o, 1, .52, .4)); p.l("K", C, 1 + 1.6 * w, 1); if (w > .7) p.l("B2", C.slice(1, 3), 1, 1) }
  if (skull) head(pen, {open: o, jaw, lit})
}
//   the frame, thrown over the back of his hand: its edge towards the wrist is torn iron with long points
export function frame(pen) {
  const p = over(pen), [a, b, H] = NEAR.frame, q = [[a, -H + 1], [-4, -H], [-b + 3, -H + 3], [-8, -H + 6.4], [-b - 1, -4.6], [-7, -2.4], [-b + 1.6, 1.4], [-6.4, 4], [-b, 9], [-8, 10], [-b + 5, H - 1], [-3, H], [a, H - 1.6]]
  p.l("K", shut(q), 2); p.p("P1", q); p.p("P2", [[a, -H + 1], [-4, -H], [-b + 3, -H + 3], [-8, -H + 6.4], [-9, -6], [-3, -4.4], [a, -4]]); p.l("PR", [[a - 1, -H + 2.4], [-4, -H + 1.4], [-b + 5, -H + 3.6]], 1); for (const [x, y, u, v] of [[-b, -4.6, -7, -7], [-b + 2.6, 1.4, -6, -1.4], [-b + 1, 9, -6, 5.4], [-b + 6, H - 1.4, -7, 11.4]]) { p.p("P3", [[u, v], [x, y], [u + 1, v + 3]]); p.l("PR", [[u, v], [x, y]], 1) } p.l("K", [[a, -9], [-3, -6], [-2, -1.4], [-5, 1.4]], 1.6, 1); p.p("A2", [[-3, 6], [-1.4, 6], [-1.4, 7.6], [-3, 7.6]]); p.l("B1", [[-b + 2, 9], [-b + 1.4, 13]], 1, 1)
}
//   what is left of the trigger's ring: a short torn stump, the ring itself sits on his finger
export function ring(pen) {
  const p = over(pen), h = NEAR.drum[2], q = [[2, h - 2], [1, h + 2], [2.6, h + 5.4], [4, h + 1.8], [5.4, h + 3], [5.8, h - 2]]; p.l("K", shut(q), 2); p.p("P2", q); p.l("PR", [[2, h], [1.6, h + 2], [2.6, h + 4.4]], 1, 1)
}
//   the stone, set into the side of the barrel, the bat's one long talon hooked over it. gem: how bright
export function stone(pen, {gem = .5} = {}) {
  const p = over(pen), [x, y, w, h] = NEAR.gem, at = q => q.map(([a, c]) => [x + a * w, y + c * h]), [top, side, low] = gem > .85 ? ["E2", "E1", "R2"] : gem > .4 ? ["R3", "R2", "R1"] : ["R2", "R1", "R0"]
  p.p("K", at([[-1.5, 0], [-.5, -1.5], [.6, -1.5], [1.5, 0], [.5, 1.5], [-.6, 1.5]])); p.p(side, at([[-1.1, 0], [-.35, -1.1], [.45, -1.1], [1.1, 0], [.35, 1.1], [-.45, 1.1]])); p.p(top, at([[-1.1, 0], [-.35, -1.1], [.45, -1.1], [.3, -.3], [-.3, .1]])); p.p(low, at([[-1.1, 0], [-.3, .1], [.1, .5], [1.1, 0], [.35, 1.1], [-.45, 1.1]])); p.r("E3", x + 1, y - 2, x + 2, y - 2)
  const T = [[x - 10, y + 5.6], [x - 8.4, y - 2], [x - 3, y - h - 2.8], [x + 5.4, y - h - .6]]; p.l("K", T, 4.4, 2.2); p.l("D1", T, 2.6, 1); p.l("D3", moved(T, .2, -.6), 1.2, 1)
}
//   the bat's head: a long flat snout, the brow low over the eye, both ears laid back, its cheek torn. Two pieces, because it's torn loose and bites once more: skull and jaw, each with a pen whose 0, 0 is the joint of the jaw, the snout towards the first number. head: both on the gun, at NEAR.skull, or with a pen of its own (free) wherever it flies. jaw: by how many degrees they stand apart. open: the drum's, the head goes up with its upper jaw
//   the lower jaw of the bat's skull: the branch up to the hinge with its round head, the curved lower edge in shadow, a pit in the bone, one fang and three small teeth, each for itself
export const jawbone = (p, small = true) => {
  p.p("K", [[-3.4, -2], [-3.6, 3], [2, 6.6], [12, 6], [14.6, 3], [13.6, -2], [11, 1], [3, 1.2]]); p.p("C1", [[-2, -1], [-2.2, 2.2], [2.4, 5.2], [11.6, 4.6], [13.2, 2.6], [12.6, 1], [11, 2.2], [3, 2.4], [.2, .6]])
  p.p("C0", [[-2.1, 1.6], [2.4, 5.2], [11.6, 4.6], [13.2, 2.6], [11, 3.5], [3.4, 3.9], [-.4, 2]]); p.l("C2", [[-1.4, -.6], [.4, 1.6], [3.4, 2.8], [8, 2.6]], 1); p.p("C2", [[-2.4, -1.6], [-1, -2.2], [.2, -1], [-.8, .2], [-2.2, 0]]); p.l("K", [[2.4, 3.6], [4, 3.8]], 1)
  if (small) for (const [x, h] of [[5, .8], [8.4, .2]]) {          // shut, the upper ones stand before them
    p.p("K", [[x - 2, 2.6], [x + .2, h - 1.8], [x + 2, 2.6]]); p.p("C2", [[x - 1.1, 2.6], [x + .2, h - .2], [x + 1.1, 2.6]]) }
  p.p("K", [[10.4, 2.4], [12, -4], [14.2, 2.4]]); p.p("C1", [[11, 2.4], [12.1, -2.6], [13.4, 2.2]]); p.l("C3", [[12.3, 1.4], [12.1, -2]], 1, 1)
}
export const ears = p => { for (const q of [[[1, -9.4], [-10, -18], [-4.4, -7.6]], [[-3, -8.4], [-16, -11.6], [-6.4, -3]]]) { const c = [0, 1].map(j => (q[0][j] + q[1][j] + q[2][j]) / 3); p.p("P1", q); p.p("B1", q.map(([x, y]) => [x + (c[0] - x) * .5, y + (c[1] - y) * .5])) } }
export const skull = (p, {lit = 1} = {}) => {
  ears(p)
  // the same outline, and in it a skull: the dome with a seam in the bone, the brow over a deep socket with a rim, the cheekbone as a bar of its own with a gap behind it, the hole of the nose, the snout with its ridge; under it one great fang and single teeth
  p.p("K", [[19.8, -1.6], [19.6, -6.4], [16.6, -8.6], [9, -9.2], [5.6, -12], [-.6, -12.4], [-6, -9.8], [-7.6, -4], [-4.6, 1.4], [.6, 1], [3, -1.2], [15, -.4]]); p.p("C1", [[18.2, -2.8], [18, -5.6], [15.8, -7.2], [8.6, -7.8], [5, -10.6], [-.4, -10.9], [-4.8, -8.8], [-6, -4.2], [-3.8, -.4], [.2, -.6], [2.4, -2.6], [14.6, -2]])
  p.p("C0", [[-5.6, -6], [-6, -4.2], [-3.8, -.4], [.2, -.6], [2.4, -2.6], [-.6, -2.2], [-3.4, -3.4]]); p.p("C0", [[4, -3], [14.6, -2], [18, -2.8], [17.4, -3.8], [12, -3.6], [8, -4]]); p.p("C2", [[-4.4, -7.4], [-4.4, -8.9], [-.4, -10.9], [5, -10.6], [8.2, -8], [5, -8.6], [-.6, -9]]); p.p("C2", [[8.8, -7.7], [15.8, -7.2], [16.8, -6.4], [13, -5.4], [9.6, -5.6]])
  p.l("C3", [[7.4, -8.2], [4.4, -9.8], [-.2, -10]], 1.2, 1); p.l("C3", [[9.6, -7], [14.4, -6.6]], 1); p.l("C0", [[-1.2, -10.4], [-2.2, -8.8], [-1.4, -7.8], [-2.6, -6.6]], 1)
  p.l("C2", [[-1, -5], [1.8, -3.2], [6.4, -3.5], [8.8, -5.4]], 1.2, 1); p.p("K", [[8, -5.6], [6.4, -7.8], [1.4, -8.6], [-.8, -7.2], [-.2, -5], [2.4, -3.9], [6, -4.2]]); p.p(lit ? "E1" : "B0", [[6, -5.2], [4.6, -6.4], [1.2, -6.6], [1.8, -5.2], [3.4, -4.8]]); if (lit === 1) p.r("E3", 3, -6, 4, -6)
  p.l("K", [[-4.4, -5.6], [-2.6, -3.9], [.4, -3.1]], 1); p.l("C2", [[-4.6, -4.2], [-2, -2.4], [2.4, -1.9]], 1.4, 1); p.l("C3", [[-2.6, -2.9], [.6, -2.3]], 1)
  p.p("K", [[16.6, -5], [15.2, -6.2], [13.2, -5], [14.8, -3.8]]); p.l("C2", [[17.6, -5.6], [17.4, -3.4]], 1.2, 1); p.l("C3", [[14.4, -6.9], [17.2, -6.2]], 1)
  for (const [x, h] of [[10.4, 2.2], [6.4, 1.2]]) { p.p("K", [[x - 2.6, -2.9], [x - .4, h + 1.6], [x + 2.4, -2.9]]); p.p("C1", [[x - 1.6, -2.9], [x - .4, h], [x + 1.4, -2.9]]); p.p("C2", [[x, -2.9], [x - .3, h - .4], [x + 1.4, -2.9]]) }
  p.p("K", [[18.6, -2.8], [17.6, 2.6], [15, 8.2], [13.4, 2], [12.8, -2.8]]); p.p("C1", [[17.4, -2.9], [16.6, 2.4], [15, 6.4], [14.4, 1.8], [13.8, -2.9]]); p.p("C2", [[17.4, -2.9], [16.6, 2.4], [15.2, 5.6], [15.6, 0], [15.4, -2.9]]); p.l("C3", [[16.8, -2.2], [16, 2.4]], 1, 1)
}
export function head(pen, {jaw = 0, lit = 1, free = false, open = 0} = {}) { const [x, y, k] = NEAR.skull, to = free ? [0, 0] : [x + NEAR.edge - 4 * open, y - 9.6 * open], tip = free ? 0 : 24 * open, u = pen.turned([0, 0], tip - jaw / 2, k, to), l = pen.turned([0, 0], tip + jaw / 2, k, to); const at = (d, [a, b]) => { const c = Math.cos(d * Math.PI / 180) * k, s = Math.sin(d * Math.PI / 180) * k; return [to[0] + a * c - b * s, to[1] + a * s + b * c] }, A = tip - jaw / 2, B = tip + jaw / 2; pen.p("K", [at(A, [12, -1]), at(A, [-1, -5]), at(B, [-1, 4]), at(B, [10, 4])]); pen.p("B0", [at(A, [10, -.6]), at(A, [0, -4]), at(B, [0, 3]), at(B, [9, 3])]); jawbone(l, jaw > 14); skull(u, {lit}) }
// all of it as it sits on his hand, from behind to the front; the frame and the ring lie before his hand, too
export function front(pen, o = {}) { ring(pen); frame(pen); barrel(pen, o); mouth(pen, o); stone(pen, o); drum(pen, o); head(pen, o) }
// ---- the barrel burst: four strips of its steel, each along any way it's handed: q, five points in the same frame, the root at the drum, two places where the iron is snapped, where the claw begins, its tip. The pieces between them stay straight, at a break they hang on by one shred, so nothing curls. q moves from picture to picture, what is torn stays where it is on the strip. i: 0 to 3, no two alike. inside: 0 its outer side, black as the barrel; 1 the hollow one, wet and red, with the groove his finger has pressed into it. gold: a piece of the mouth's ring still hangs on it, bent open. calm: 0 in flight, ragged; 1 once it lies on his finger: the barbs are gone, the breaks have closed, its claw is one clean spike, and what is worn is only inside. claw: 0 the barrel's torn end, blunt; the claw only springs out of it when the strip sits on his finger, 1. whole: it isn't snapped yet, one straight piece with the bed of a finger along it
//   for each: barbs on the one edge and on the other, [from, to its point, how long], the way counted 0 to 3 up to the claw, all of them lean towards the claw; how the two ends at a break are torn, five points across, in dots; on which edge the shred holds; the crack, [how far, how high across]; the light, from and to
const TORN = [
  {a: [[.1, .4, 2], [.46, .84, 4.2], [1.3, 1.76, 3], [2.16, 2.7, 4.6]], b: [[.3, .7, 2.6], [1.16, 1.7, 4.8], [2.2, 2.44, 1.8], [2.5, 2.8, 3]], ends: [[1.4, 4.4, .6, 3, .4], [.6, 2.6, 5, 1.2, 3.4]], hold: [-1, 1], crack: [[.3, -.2], [.62, .3], [.82, 0]], light: [[.14, .7], [1.24, 1.6]]},
  {a: [[.24, .46, 1.6], [.5, .86, 3.2], [1.3, 1.8, 5], [2.4, 2.66, 2]], b: [[.12, .62, 4], [1.4, 1.74, 2.6], [2.14, 2.66, 4.4]], ends: [[3.4, .8, 4, 1.6, 4.4], [2, 4.8, 1, 3, .4]], hold: [1, -1], crack: [[1.16, -.7], [1.4, -.1], [1.8, .2]], light: [[.1, .5], [1.5, 1.8]]},
  {a: [[.2, .74, 4.6], [1.26, 1.5, 2], [1.54, 1.82, 3.2], [2.46, 2.8, 3.6]], b: [[.34, .62, 2], [1.2, 1.56, 3.6], [2.2, 2.48, 2.6], [2.5, 2.76, 1.8]], ends: [[.6, 3.6, 1.4, 5, 1], [3.6, .8, 3, 1.2, 4.6]], hold: [-1, -1], crack: [[.2, .3], [.5, -.3], [.8, .1]], light: [[.3, .8], [2.24, 2.6]]},
  {a: [[.3, .5, 1.8], [.54, .84, 3.6], [1.3, 1.78, 4.4], [2.2, 2.56, 3]], b: [[.14, .42, 2.4], [.48, .86, 4.6], [1.3, 1.5, 1.8], [2.44, 2.84, 4]], ends: [[4.6, 1.4, 3.2, .6, 2.6], [1, 3.2, .6, 4.6, 1.6]], hold: [1, 1], crack: [[1.2, -.2], [1.6, .3], [1.84, 0]], light: [[.2, .6], [1.24, 1.6]]}]
export function strip(p, q, i = 0, {inside = 0, gold = i === 0, calm = 0, claw = 1, whole = false} = {}) {
  const Z = TORN[i], hollow = inside > .5, seg = [0, 1, 2, 3].map(j => { const dx = q[j + 1][0] - q[j][0], dy = q[j + 1][1] - q[j][1], l = Math.hypot(dx, dy) || 1; return {l, u: [dx / l, dy / l], up: dx >= 0 ? -1 : 1} }), half = s => lerp(5.5, 4.5, s / 3)
  // piece j, d dots along it, k across it, -1 and 1 are its edges, o: so many dots further out
  const dot = (j, d, k, o = 0) => { const {u, l} = seg[j], w = k * half(j + d / l) + Math.sign(k) * o; return [q[j][0] + u[0] * d - u[1] * w, q[j][1] + u[1] * d + u[0] * w] }, at = (s, k, o = 0) => { const j = Math.min(2, Math.floor(s)); return dot(j, (s - j) * seg[j].l, k, o) }
  const K5 = [-1, -.5, 0, .5, 1], tear = whole ? 0 : Math.min(1, seg[1].l / 9) * (1 - .8 * calm)
  // the plates: straight, both ends torn where the iron snapped; the teeth of one end stand where the other end has its gaps
  const plate = (j, a = -1, b = 1, less = 0) => { if (whole) less = 0; const from = j ? K5.map((k, n) => [k, (.6 + Z.ends[j - 1][4 - n] * .8) * tear + less - (whole ? 1 : 0)]) : [[-1, 0], [1, 0]], to = j < 2 ? K5.map((k, n) => [k, seg[j].l - (.4 + Z.ends[j][n]) * tear - less]) : [[-1, seg[2].l + 1], [1, seg[2].l + 1]], cut = l => { const o = [], y = k => { let n = 0; while (n < l.length - 2 && l[n + 1][0] < k) n++; const [c, d] = [l[n], l[n + 1]]; return lerp(c[1], d[1], (k - c[0]) / (d[0] - c[0])) }; o.push([a, y(a)]); for (const [k, d] of l) if (k > a && k < b) o.push([k, d]); o.push([b, y(b)]); return o }; return [...cut(from).map(([k, d]) => dot(j, d, k)), ...cut(to).reverse().map(([k, d]) => dot(j, d, k))] }
  const barbs = [[-1, Z.a], [1, Z.b]].flatMap(([k, l]) => l.filter(([, , o]) => o * (1 - calm) > .7).map(([a, b, o]) => ({up: k === seg[Math.floor(a)].up, q: [at(a, k, -1), at(b, k, o * (1 - calm)), at(b - .1, k, -1.4)]}))), shreds = [0, 1].map(j => { const k = Z.hold[j]; return [dot(j, seg[j].l - 5, k, -1.4), dot(j, seg[j].l - 1, k, -.6), dot(j + 1, 1, k, -.6), dot(j + 1, 5, k, -1.4)] })
  for (const s of shreds) p.l("K", s, 4, 4); for (const c of [plate(0), plate(1), plate(2), ...barbs.map(b => b.q)]) p.l("K", shut(c), 2)
  if (!whole) shreds.forEach((s, j) => { p.l(hollow ? "B1" : "P2", s, 2, 2); p.l(hollow ? "B2" : "PR", s.slice(1, 3), 1, 1) }); for (const b of barbs) p.p(b.up ? "P2" : hollow ? "P1" : "P0", b.q)
  const line = (t, l, w) => { for (let j = 0; j < l.length - 1; j++) p.l(t, [at(...l[j]), at(...l[j + 1])], w, w) }
  for (const j of [0, 1, 2]) {
    const u = seg[j].up, band = (t, a, b, less) => p.p(t, plate(j, Math.min(a, b), Math.max(a, b), less))
    // hollow: a rim as thick as the steel, black behind it, the bed of his finger with blood standing in it
    if (hollow) { band("P1", -1, 1); band("P2", u, u * .7); band("K", -.74, .74, 1); band("B0", -.5, .5, 1.6) }
    else { band("P0", -1, 1); band("P1", u, -u * .35); band("P2", u, u * .3) }
  }
  if (hollow) { for (const [a, b, k] of [[.12, .7, -.06], [1.3, 1.7, .1], [2.2, 2.7, 0]]) line("B1", [[a, k], [b, k + .1]], 2); line("B2", [[.5 + i * .5, 0], [.68 + i * .5, .06]], 1.4); line("P3", [[.2 + i * .06, .84 * -seg[0].up], [.6, .84 * -seg[0].up]], 1) }
  else { for (const [a, b] of Z.light) { const u = seg[Math.floor(a)].up; line("L", [[a, u * .64], [b, u * .64]], 1) } line("P3", [[2.3, .5 * -seg[2].up], [2.6, .3 * -seg[2].up]], 1); line("K", Z.crack, 2.4); line("B2", Z.crack, 1) }
  if (gold) { const u = -seg[2].up, G = [at(2.6, -u, 1.4), at(2.64, 0), at(2.6, u, 1), at(2.8, u, 4.6), at(2.99, u, 6.4)]; p.l("K", G, 5, 2.6); p.l("A1", G, 3, 1); p.l("A3", G.slice(0, 3), 2, 2); p.l("A4", [G[0], G[1]], 1, 1) }
  // the claw, two tones and nothing between: it leans a little, its foot is torn and grips the steel with three points
  const {u, up} = seg[3], l = seg[3].l * claw, c = (d, k) => [q[3][0] + u[0] * d - u[1] * k * up, q[3][1] + u[1] * d + u[0] * k * up], foot = [c(-4, 4.2), c(-1, 1.6), c(-6, -.4), c(-.4, -1.8), c(-3.4, -4)], C = [c(l * .3, 4.4 - .3 * calm), c(l * .66, 3.4 - .8 * calm), c(l, 0), c(l * .6, -.6 - .3 * calm), c(l * .28, -2.8), c(l * .1, -5.4 + 1.5 * calm)], T = [...foot.slice().reverse(), ...C]
  if (l < 5) { const E = [c(-4, 4.6), c(2.6 + i % 2, 4.2), c(.4, 2), c(3.4 - i % 2, .4), c(.6, -1.6), c(2.4, -4), c(-4, -4.6)]; p.l("K", shut(E), 2); p.p(hollow ? "P2" : "P1", E); p.l(hollow ? "PR" : "P3", E.slice(1, 6), 1); return }
  p.l("K", shut(T), 2); p.p("G3", T); p.p("L", [foot[2], foot[1], foot[0], C[0], C[1], C[2], c(l * .56, 1.2), c(l * .16, .8)])
}
// ---- the same open mouth in the room's size, in smith.js's own frame (the barrel to the left, dots of the gun): few shapes, large ones, so it reads at once. It stands where the slim gun's drum is. open: 1 torn wide open, 0 shut. part as in jaws. The skull goes up by SMALL.lift at open 1
export const SMALL = {hinge: [24.6, 4.6], shut: 37, lift: 9}
export function smalljaws(p, {open: o = 1, part = "", chin = true} = {}) {
  const [hx, hy] = SMALL.hinge, side = m => { const r = (1 - o) * SMALL.shut * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return q => q.map(([x, y]) => [hx + x * c + y * s, hy + (y * c - x * s) * m]) }, U = side(-1), D = side(1)
  // along, and how far off the middle: the jaw, its lit back, its lip, and the teeth, [foot, foot, point], three above and three below, no two alike
  const up = {jaw: [[-2, 1], [-1.6, 7.4], [3, 11.4], [12.6, 14.6], [8.4, 9.6], [4.4, 5], [1, .6]], back: [[-1.6, 4.4], [-1, 7], [3.4, 10.8], [11.4, 13.8], [7.4, 10.4], [2.4, 6]], teeth: [[[1.6, 1.4], [4.4, 5], [7.4, -.6]], [[5, 5.8], [8.2, 9.4], [12, 3.4]], [[9.2, 10.4], [11.6, 13.4], [14.2, 9.4]]]}
  const low = {jaw: [[-2, 1], [-1.4, 7.6], [3.4, 11.8], [11.4, 14], [7.8, 9], [4, 4.6], [1, .6]], back: [[-1.6, 2], [-1, 5], [4, 9.4], [8, 11.4], [6.4, 8.4], [3.4, 5]], teeth: [[[2, 1.8], [4.4, 5], [8.6, 1.4]], [[5, 5.6], [7.4, 8.4], [10, 4.6]], [[8, 9.2], [10.6, 12.8], [14, 8]]]}
  if (part !== "front") { const q = [...U([[0, 0], [3.4, 5], [8, 9.4]]).reverse(), ...D([[3.4, 5], [7.4, 9]]), [hx + 5 + 2 * o, hy]]; p.p("K", q); if (o > .4) { p.p("B0", [...U([[1, 1], [4.4, 4.4]]).reverse(), ...D([[4.4, 4.2]]), [hx + 4.6, hy]]); p.l("B2", [U([[2.4, 2.6]])[0], [hx + 3.4, hy], D([[2.6, 2.6]])[0]], 1, 1) } }
  if (part === "back") return
  for (const [T, J] of [[U, up], [D, low]]) p.l("K", shut(T(J.jaw)), 2)
  p.p("G2", U(up.jaw)); p.p("G3", U(up.back)); p.l("L", U([[0, 7.2], [3.4, 10.2], [8, 12.4]]), 1); p.p("P2", D(low.jaw)); p.p("P3", D(low.back)); p.l("K", U([[-1, 3.4], [2.6, 5.4], [6.4, 9.4]]), 1); p.l("PR", D([[-.8, 6.8], [3.4, 11], [9.6, 13.2]]), 1)
  for (const [T, J] of [[U, up], [D, low]]) if (chin || J === up) for (const [a, b, c] of J.teeth) { const q = T([a, c, b]); p.l("K", [q[0], q[1], q[2]], 3.6, 3.6); p.p("C1", q); const h = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = T([T === U ? b : a, c, h]); p.p("C3", l); p.l("C3", [T([h])[0], q[1]], 1) }
}
