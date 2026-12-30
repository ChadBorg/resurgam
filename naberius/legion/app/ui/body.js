// What holds his heads and his hands together: three necks, shoulders, a chest, two arms, a lap and two legs under one coat.
// He sits. 0,0 is the ground between his feet, up is minus. A sleeve is always worked out for the arm on the right of the picture.
import {MAT as M, Sheet, grain} from "./paint.js"
import {leg as standing} from "./stand.js"
import {hidden, sleeved} from "./gauntlet.js"
import {hemmed} from "./wrist.js"
import {gash, magic} from "./tears.js"
const flip = p => p.map(([x, y]) => [-x, y])
const lerp = (a, b, k) => a + (b - a) * k
const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c } return c }
const ragged = (a, b, n, deep, lean = 0, seed = 1) => { const out = []; for (let i = 0; i < n; i++) { const t = i / n, u = (i + .55) / n, d = deep * (.6 + .7 * grain(i, seed)); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [a[0] + (b[0] - a[0]) * u + lean, a[1] + (b[1] - a[1]) * u + d]) } out.push(b); return out }
// A fold: a dark wedge that runs out into a point, and the lit edge of the cloth above it
const fold = (s, a, b, deep = 1, bow = 0) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = u[0] < 0 ? [-u[1], u[0]] : [u[1], -u[0]], at = (t, k) => [a[0] + (b[0] - a[0]) * t + n[0] * (k + bow * 4 * t * (1 - t)), a[1] + (b[1] - a[1]) * t + n[1] * (k + bow * 4 * t * (1 - t))]          // n points up
  s.poly([at(.22, 1.1 * deep), at(.6, 1.9 * deep), at(1, .5), at(.6, .2)], M.coat, {flat: true, lift: .7}); s.poly([at(0, -deep), at(0, deep * .9), at(.5, .7 * deep), at(1, .3), at(1, -.3), at(.5, -.6 * deep)], M.coat, {flat: true, lift: -1.7})
}

export const SHOULDER = [41, -75.6], REST = -46            // where the arm of the chair is: an elbow lies on it, and the wood presses the cloth flat
// The corners of a sleeve. The upper arm hangs from the shoulder, 16 thick, at the elbow the forearm goes on to the wrist, 12 thick. Outside the elbow is a knob under tight cloth, inside there's a bend.
function corners([ex, ey], [wx, wy], b, towards, long, free, soft) {          // free: the elbow hangs in the air, no wood under it, and the thick cloth goes round it in a bend. soft: only that bend, everything else as it always was
  const S = [SHOULDER[0], SHOULDER[1] - b], norm = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l, l] }, u = norm(ex - S[0], ey - S[1]), n = [u[1], -u[0]], f = norm(wx - ex, wy - ey), a = [-u[0], -u[1]]
  const c = towards ? [n[0] * .75 + u[0] * .66, n[1] * .75 + u[1] * .66] : norm(-(a[0] + f[0]), -(a[1] + f[1])), half = Math.sqrt(Math.max(.02, (1 - a[0] * f[0] - a[1] * f[1]) / 2)), m = -f[1] * c[0] + f[0] * c[1] > 0 ? [-f[1], f[0]] : [f[1], -f[0]], t = [-c[1], c[0]]
  const at = (p, d, k, e = [0, 0], j = 0) => [p[0] + d[0] * k + e[0] * j, p[1] + d[1] * k + e[1] * j], beside = free || long && (ex > 60 || ey > -30), down = ([x, y]) => [x, x > 45 && !beside ? Math.min(y, REST) : y], E = [ex, ey], W = [wx, wy]
  const crease = at(E, c, -Math.min(f[2] * .7, 6.9 / half)), top = [[25, -87.4 - b], [31, -88 - b], [38, -87.2 - b], [45, -85 - b], [50, -81 - b]], arm = [30, -65 - b], out = c[0] * n[0] + c[1] * n[1] >= 0, tight = out && 7.2 / half > u[2] * .86
  const round = [0, .22, .5, .78, 1].map(k => norm(n[0] * (out ? 1 : -1) * (1 - k) + m[0] * k, n[1] * (out ? 1 : -1) * (1 - k) + m[1] * k)).map((d, i) => at(at(E, c, -2.4), d, [9.2, 9, 8.8, 8.6, 8.4][i])), knob = free || soft ? out ? round : round.reverse() : [at(E, c, 8.6, t, out ? -2.6 : 2.6), at(E, c, 8.6, t, out ? 2.6 : -2.6)], under = long ? [at(E, m, 8.4, f, 2), at(E, m, 10, f, 9), at(E, m, 9.2, f, f[2] * .5)] : free ? [at(E, m, 7, f, 6), at(E, m, 7, f, 11)] : [at(E, m, 6.8, f, 3), at(E, m, 8, f, 9)], outer = at(S, n, 10.8, u, 3), inner = at(S, n, -8.6, u, 9), hand = [at(W, m, 6), at(W, m, -6)]
  const all = towards ? [...top, outer, at(E, n, 7.6, u, -4), at(E, n, 7.6, u, 3), at(E, n, 4, u, 7.6), at(E, n, -2, u, 8.6), at(E, n, -8, u, 5), at(E, n, -8.4, u, -2), inner, arm, [25, -74 - b]]
    : tight ? [...top, outer, at(E, n, 7.6, u, free ? -7 : -3), ...knob, ...under, ...hand, [25, -74 - b]]
    : out ? [...top, outer, at(E, n, 7.6, u, free ? -7 : -3), ...knob, ...under, ...hand, ...(long ? [at(E, m, -7.4, f, f[2] * .66), at(E, m, -8.4, f, f[2] * .4)] : []), crease, inner, arm, [25, -74 - b]]
    : [...top, outer, crease, ...hand.reverse(), ...under.reverse(), ...knob, at(E, n, -8, u, -2), inner, arm, [25, -74 - b]]
  return {all: all.map(down), tight, S, E, W, u, n, f, c, m, crease, arm, at, fore: [at(E, m, 12, f, -3), at(W, m, 9, f, 2), at(W, m, -9, f, 2), at(E, m, -9, f, 1), at(E, c, -14)]}
}
// One sleeve, from the neck to the cuff in one piece. front: only the part from the elbow on, point for point the same, for what lies in front of the book.
// towards: the forearm lies on the arm of the chair and comes straight at us, so the upper arm ends behind it
export function sleeve(s, elbow, wrist, {b = 0, front = false, towards = false, long = false, free = false, soft = false, torn = null} = {}) {          // torn: the hole the sting of his glove has left in that sleeve, tears.js. long: a forearm seen in its whole length, standing up from the elbow. It's thickest below the elbow, there the cloth has slid down
  const k = corners(elbow, wrist, b, towards, long, free, soft), {S, E, W, u, n, f, c, m, crease, arm, at} = k
  if (!towards || !front) {
    s.group(() => {
      s.poly(k.all, M.coat, {puff: 8})
      fold(s, [arm[0] + 1, arm[1] - 3], at(S, n, 5, u, -1), 1, .6); fold(s, [arm[0] + 2, arm[1] - 1], at(S, n, 5.6, u, 6), 1, .3); fold(s, [arm[0] + 3.4, arm[1] + 1.4], at(S, n, 3.4, u, 13), .9, -.2)       // it pulls at the armpit
      if (k.tight) fold(s, at(W, m, -5.6, f, -1), at(E, c, -2), 1.4, .4); else if (!towards) for (const [w, l] of [[-.8, 6], [0, 7], [.8, 5.6]]) fold(s, crease, [crease[0] + (c[0] * Math.cos(w) - c[1] * Math.sin(w)) * l, crease[1] + (c[1] * Math.cos(w) + c[0] * Math.sin(w)) * l], .8)          // and it's pushed together inside the elbow
      s.dot(...at(E, c, 5), M.coat, 2.4, 2, 2); s.line([[30, -88 - b], [32.6, -81 - b], [31.6, -73 - b], arm], 1, M.coat, {lift: -2}); if (torn) k.torn = gash(s, {A: S, u, n, E, f}, torn, (...a) => fold(s, ...a))
    })
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const X = (x - s.ox + .5) / s.z, Y = (y - s.oy + .5) / s.z, i = (y * s.w + x) * 4; if (s.data[i] !== M.rim && !front) continue
      if (front ? !inside(k.fore, X, Y) : X < 33 && Y < -66 - b) s.data.fill(0, i, i + 4); else if (!front && Y > -68 - b && Y < crease[1] + 1 && X < S[0] + (Y - S[1]) * u[0] / u[1]) s.put(x, y, M.coat, 0, 0, -3) }          // its inner edge is a dark line, not a light one
  }
  if (towards) s.group(() => {                               // a short thick piece, nearer than the rest, with a hard shadow where it leaves the elbow
    const [x, y] = W; s.poly([[E[0] - 9, E[1] + .4], [E[0] - 4, E[1] - 2], [E[0] + 3, E[1] - .6], [x + 9, y - 2], [x + 9, y + 3], [x - 9, y + 3], [x - 9.4, y - 2]], M.coat, {puff: 5, lift: .4}); s.line([[x - 9.6, y - 3], [E[0] - 9, E[1] - .4], [E[0] - 4, E[1] - 3], [E[0] + 3.4, E[1] - 1.6], [x + 9.8, y - 3], [x + 10.2, y + 2]], 1.6, M.coat, {flat: true, lift: -3.6})
  }, 0)
  if (k.torn) magic(s, k.torn)
  return k
}
export function back({elbow, wrist, b = 0, towards = false, long = false, worn = null, free = false, soft = false, lift = false, torn = null}) { const s = new Sheet(84, long ? 116 : 84, -14, 102), {u} = sleeve(s, elbow, wrist, {b, towards, long, free, soft, torn}); if (lift) hemmed(s, wrist); if (worn && worn.trap === undefined && towards) hidden(s, wrist); if (worn && worn.trap === undefined) sleeved(s, elbow, wrist, worn, u, towards); return s }          // worn: the gauntlet is on that arm, and what grows out of it goes up the sleeve. lift: the hand is lifted straight at us, see wrist.js

// The trunk: the coat's sides, and between its lapels a black chest
export function trunk({breath: b = 0, bare = false} = {}) {          // bare: without the belt, it belongs to his lap then
  const s = new Sheet(80, 60, 40, 98)
  for (const d of [-1, 1]) { const g = d < 0 ? flip : p => p; s.poly(g([[8, -84 - b], [28, -82 - b], [33, -70 - b], [31, -58], [27, -40], [7, -40]]), M.coat, {puff: 9, lift: -1.4}) }
  s.poly([[-15, -86 - b], [15, -86 - b], [13, -64 - b], [8, -40], [-8, -40], [-13, -64 - b]], M.pelt, {flat: true, lift: -1.4})
  s.poly([[-13, -82 - b], [-1, -80 - b], [-1, -69 - b], [-5, -65 - b], [-10, -66 - b], [-13, -72 - b]], M.pelt, {flat: true, lift: 1.7}); s.poly([[1, -80 - b], [13, -82 - b], [13, -72 - b], [10, -66 - b], [5, -65 - b], [1, -69 - b]], M.pelt, {flat: true, lift: 0})
  if (!bare) { s.poly([[-13, -54], [13, -54], [13, -50], [-13, -50]], M.dark, {flat: true, lift: 1}); s.line([[-13, -53.6], [13, -53.6]], 1, M.gold, {lift: -1.6}); s.poly([[-2.6, -54.6], [2.6, -54.6], [2.6, -49.6], [-2.6, -49.6]], M.gold, {puff: 1.6, lift: -.4}); s.poly([[-1, -53], [1, -53], [1, -51], [-1, -51]], M.dark, {flat: true}) }
  s.poly([[-8, -62 - b], [-1, -63 - b], [-1, -52], [-6, -52]], M.pelt, {flat: true, lift: 0}); s.line([[0, -82 - b], [0, -56]], 1, M.pelt, {lift: -5})
  return s
}
// What lies over the shoulders: the lapels with their gold edge, the necks, and the mane they come out of
// hunch: he bends forward, and behind his heads the back of his neck comes into sight, 0 to 1
// belt: the lapels end at it, 0 as he sits, 1 as he'll be when he leaves the seat
export function yoke({breath: b = 0, bare = false, hunch = 0, belt = null, roll = 0} = {}) {          // bare: without the lapels; on his feet they belong to the coat
  const s = roll ? new Sheet(112, 100, 56, 132).turn(0, -42, roll) : new Sheet(80, 90, 40, 128)
  if (hunch) s.group(() => { const u = y => -88 - b - y * hunch; s.poly([[-31, u(0)], [-30, u(12)], [-25, u(21)], [-20, u(26)], [-17, u(26)], [-13, u(31)], [-9, u(31)], [-5, u(34)], [0, u(33)], [4, u(35)], [9, u(32)], [14, u(31)], [18, u(26)], [24, u(22)], [30, u(11)], [31, u(0)]], M.pelt, {flat: true, lift: 0}); for (const [x, y] of [[-18, 21], [-9, 26], [0, 28], [9, 26], [18, 21]]) s.line([[x, u(y)], [x + x * .1, u(y - 8)]], 1.6, M.pelt, {lift: 1.8}) }, M.rim, -1.6)
  if (!bare) for (const d of [-1, 1]) {
    const g = d < 0 ? flip : p => p, c = belt ?? 0, B = p => g(p.map(([x, y]) => [x, y - b])), notch = (d < 0 ? -66 : -67.5) - 4 * c, end = belt == null ? -43 : -55 - 2 * c + b, last = belt == null ? 10 : 9.6
    s.line(B([[29.4, -83], [27, notch + 1], [22, notch + 3], [23, notch + 6], [last + 1.6, end]]), 1.4, M.coat, {lift: -3})
    s.poly(B([[13, -88], [24, -88], [28.6, -84], [26, notch], [20.6, notch + 2.4], [22, notch + 5], [last, end], [7, end], belt == null ? [11, -62] : [10.6, -66], [14, -74]]), M.lining, {puff: 5, lift: 1, tilt: [d * .1, -.1]})
    s.line(B([[28.6, -84], [26, notch], [20.6, notch + 2.4], [22, notch + 5], [last, end]]), 1.4, M.gold, {tone: (x, y) => (y % 5 === 0 ? -1.2 : 0)}); s.line(B([[13.6, -80], belt == null ? [11, -62] : [10.6, -66], [7, end]]), 1, M.lining, {lift: -2.4})
  }
  for (const d of [-1, 1]) {                                // the outer necks bend outwards from the middle one's; 13 thick, all in shadow
    const g = d < 0 ? flip : p => p
    s.group(() => { s.poly(g([[9, -80 - b], [25, -81 - b], [30, -90 - b], [36, -98 - b], [30, -108 - b], [17, -104 - b], [13, -92 - b]]), M.pelt, {flat: true, lift: -1.2}); s.line(g([[27, -84 - b], [32, -94 - b]]), 1.6, M.pelt, {lift: 1}); s.line(g([[18, -82 - b], [22, -93 - b]]), 2, M.pelt, {lift: 0}) }, M.pelt, -5)
  }
  s.group(() => {                                          // the mane, in locks that point away from the middle
    for (const d of [-1, 1]) { const g = d < 0 ? flip : p => p, e = ragged([29, -85 - b], [0, -80 - b], 6, 6.4, 1.4, 21 + d); s.poly(g([[0, -92 - b], [16, -92 - b], [26, -90 - b], ...e]), M.pelt, {flat: true, lift: 0}); for (const [x, y] of [[24, -86], [18, -85], [11, -83], [5, -81]]) s.line(g([[x, y - b - 2], [x + 1.6, y - b + 2]]), 1.4, M.pelt, {lift: 1.7}) }
    s.poly([[-9, -104 - b], [9, -104 - b], [10, -90 - b], [8, -80 - b], [0, -76 - b], [-8, -80 - b], [-10, -90 - b]], M.pelt, {flat: true, lift: -1.4})
  }, M.pelt, -5)
  return s
}


// The lap. We look a little down on him: of each thigh one sees the upper side running back under the coat, then the edge of the knee, then its front. Between them the red cloth lies in a hollow,
// and that's where things lie. He doesn't sit straight: one foot is turned out, the other drawn back, with only its claws on the floor.
// sag: how far the cloth gives way under a weight. tap: a claw that is up. hem: the wind blows the coat out at the bottom, both ways away from him
// kick: how far his other foot is up from the stone, 0 to 1, its toes hanging
// in: how far each foot is drawn back under him, before he gets up: [the left one, the right one], 1 is where he'll stand
// bare: nothing presses it down any more, the hollow comes up to the straight edge of the seat; 1: what lay over his lap is gone, and one sees him down to where his legs part
// belt: it's round his coat, 0 as he sits, 1 as he'll be when he leaves the seat. slide: the tails of his coat glide off his thighs. give: his knees go down and come together, his weight is over his feet
// off: the one moment in which he comes off the seat, half way between this drawing and the one of him standing (stand.js)
export function lap({sag = 0, tap = -1, hem: blow = 0, in: drawn = [0, 0], bare = 0, belt = null, slide = 0, give = 0, off: leaving = false, kick = 0} = {}) {
  const s = new Sheet(120, 76, 60, 60)
  const leg = (x0, x1, y0, y1) => s.group(() => s.line([[x0, y0], [x1, y1 - 5], [x1, y1]], [4.4, 3.6, 4.6], M.claw, {lift: -.4, tone: (a, b) => (b % 3 === 0 ? -1.4 : 0)}))
  const foot = (x, y, toes) => s.group(() => {
    toes.forEach(([a, b, m], i) => { const u = i === tap && x < 0 ? 1.6 : 0; s.line([[x, y - 5], [x + m, y - 3 - u], [x + a, y + b - 2 - u * 2]], [3.4, 2.8, 2], M.claw, {tone: (p, q) => ((p + q) % 4 === 0 ? -.8 : 0)}); s.line([[x + a, y + b - 2 - u * 2], [x + a + Math.sign(a) * 2.4, y + b + 1 - u * 2]], [2.2, 1], M.nose, {lift: 1.8}) })
    s.poly([[x - 3.4, y - 8], [x + 3.4, y - 8], [x + 3.6, y - 2.4], [x - 3.6, y - 2.4]], M.claw, {puff: 3})
  })
  const [p, r] = drawn, off = k => -3 * Math.sin(Math.PI * k), l = -18 + 4 * p, m = 27.6 - 6.6 * r
  leg(-22 + 2 * p + 4 * give, l, -22, -6 + off(p)); foot(l, 1 + off(p), [[-11 + give, .6, -7], [-5 + give, 3.6, -3.4], [2.6 + .4 * give, 4, 1.6], [9, 1, 5.6]])
  leg(27 - 3 * r - 3 * give, m, -22, -1 - 2 * r + off(r) - 9 * kick); foot(m, 5 - 2 * r + off(r) - 9 * kick, [[-10 + give + 2 * kick, 2.6 - .6 * give + 2 * kick, -6], [-2, 5 - .4 * give + kick, -1.6], [6 - give, 4.6 - .6 * give + kick, 4], [12 - give - 2 * kick, .6 + 2.6 * kick, 7]])
  if (bare < 1) {
  // the hollow: it falls from both thighs to the middle, comes forward and hangs over the edge of the seat in one wide bow
  const F = (y, to = -26.4) => lerp(y, to, bare)
  s.group(() => {
    s.poly([[-14, -50], [20, -50], [19, -38], [16, F(-31, -27)], [11, F(-26 + sag)], [6, F(-23.6 + sag)], [-1, F(-23.6 + sag)], [-6, F(-26 + sag)], [-11, F(-31, -27)], [-13, -38]], M.lining, {flat: true, lift: 0})
    s.poly([[-14, -50], [-9, -50], [-5, -41 + sag], [-4, -34 + sag], [-8, -32 + sag], [-12, -37]], M.lining, {flat: true, lift: 1.2}); s.poly([[20, -50], [14, -50], [10, -41 + sag], [9, -34 + sag], [13, -32 + sag], [18, -37]], M.lining, {flat: true, lift: -1.2})
    s.poly([[-8, -50], [13, -50], [9, -42 + sag], [2, -39.6 + sag], [-4, -42 + sag]], M.lining, {flat: true, lift: -2}); s.poly([[-6, -36 + sag], [2, -34 + sag], [11, -36 + sag], [8, -30 + sag], [2, -29 + sag], [-3, -30 + sag]], M.lining, {flat: true, lift: .9})
    for (const [p, l] of [[[[-9, -40], [-3, -36.6 + sag], [3, -35.8 + sag], [9, -37 + sag], [14, -41]], -2.6], [[[-9, -33], [-3, F(-29.4 + sag)], [3, F(-28.6 + sag)], [9, F(-29.8 + sag)], [14, -33]], -2.6]]) s.line(p, 1, M.lining, {lift: l})
    s.line([[-10, F(-29, -26)], [-6, F(-25.4 + sag, -26)], [-1, F(-23.8 + sag, -26)], [6, F(-23.8 + sag, -26)], [11, F(-25.6 + sag, -26)], [15, F(-29.4, -26)]], 1, M.gold, {lift: -.8})
  }, M.dark, 0)
  } else {
  // he himself: from the belt down to where his legs part, the inner sides of both thighs in shadow; and between them, what he sits on
  s.poly([[-14, -46], [20, -46], [20, -30.6], [-15, -30.6]], M.lining, {flat: true, lift: -2.4, tone: (x, y) => (Math.abs(((x + 60) * .9 + y * .1) % 9 - 4) < 1.3 ? -1.2 : 0)})
  s.group(() => {
    s.poly([[-15, -52], [18, -52], [21, -44], [21, -28.6], [15, -31], [10, -36], [5, -41.4], [2, -42.6], [-1, -41.8], [-5, -37], [-10, -31.4], [-16, -28.6], [-17, -44]], M.pelt, {flat: true, lift: -1.4})
    s.poly([[-12, -51], [-2, -51], [-1, -45], [-4, -42.6], [-9, -45]], M.pelt, {flat: true, lift: 1.2}); s.poly([[2, -51], [14, -51], [11, -45.4], [6, -43], [2, -45]], M.pelt, {flat: true, lift: 0}); s.poly([[-16, -44], [-8, -43], [-5, -39], [-10, -33], [-16, -31]], M.pelt, {flat: true, lift: 0})
    s.line([[0, -51], [1, -43]], 1, M.pelt, {lift: -5}); s.line([[-9, -46], [-4, -42]], 1, M.pelt, {lift: -5}); s.line([[12, -46.6], [6, -42.6]], 1, M.pelt, {lift: -5})
  }, M.dark, 0)
  }
  if (give) for (const d of [-1, 1]) s.poly([[d * 14, -50], [d * 32, -47], [d * 35, -40], [d * 34, -32], [d * 16, -31]], M.lining, {flat: true, lift: -2.6})
  const thigh = (x, y, w, o, out) => s.group(() => {                       // x, y: the middle of the knee's edge; o: which way it's turned; out: its outer side
    // where it goes back to: under the coat as he sits; as he leans over his feet one sees it round up to his hip, and no light falls on it from above any more
    const g = give, up = (a, h, b, k) => [x + lerp(w * a - o * .6, w * b, g), y - lerp(h, k, g)], [l0, r0, m0] = out < 0 ? [up(-.9, 13, -.2, 17.4), up(.84, 13, .84, 17.8), up(.4, 13, .5, 17.6)] : [up(-.9, 13, -.84, 17.8), up(.84, 13, .2, 17.4), up(.4, 13, -.1, 17.6)], round = g ? [up(out * .92, 11, out * .74, 14), up(out * .97, 7, out * .98, 8.6)] : []
    const F = [[x - w, y - 1], [x - w * .5, y + 1], [x + w * .3, y + 1.4], [x + w, y - .6], [x + w * 1.02, y + 6], [x + w * .84, y + 12], [x + w * .56 + o, y + 17], ...[.4, .1, -.24, -.54].flatMap((a, i) => [[x + w * a + o, y + 21.6 - i % 2 * 1.4], [x + w * (a - .14) + o, y + 18]]), [x - w * .74 + o * .6, y + 13], [x - w * .98, y + 7]]
    s.poly(F, M.pelt, {flat: true, lift: 0}); s.poly([[x + w * .5, y + 3], [x + w * 1.02, y], [x + w * 1.02, y + 6], [x + w * .84, y + 12], [x + w * .5 + o, y + 17], [x + w * .3 + o, y + 15], [x + w * .66, y + 9]], M.pelt, {flat: true, lift: -1.4})
    s.poly([[x - w * .5, y + 9], [x - w * .1, y + 8], [x + w * .1, y + 12], [x - w * .1 + o, y + 16], [x - w * .44 + o, y + 14]], M.pelt, {flat: true, lift: 1.7}); for (const [a, b, l] of [[-.7, 9, 4], [-.2, 12, 4.4], [.3, 11, 4], [.6, 8, 3]]) s.line([[x + w * a, y + b], [x + w * (a - .06) + o * .4, y + b + l]], 1, M.pelt, {lift: -5})
    s.poly([l0, r0, ...(out > 0 ? round : []), [x + w * .98, y - 4], [x + w, y - .6], [x + w * .3, y + 1.4], [x - w * .5, y + 1], [x - w, y - 1], [x - w * .98, y - 4], ...(out < 0 ? [...round].reverse() : [])], g > .7 ? M.pelt : M.snout, {flat: true, lift: g > .7 ? 1.7 : -.9 - .8 * g})
    s.poly([m0, r0, ...(out > 0 ? round : []), [x + w * .98, y - 4], [x + w, y - .8], [x + w * .6, y + .4]], M.pelt, {flat: true, lift: g > .7 ? .2 : 1.7 - g}); s.line([[x - w, y - 1], [x - w * .5, y + 1], [x + w * .3, y + 1.4], [x + w * .6, y + .6]], 1, M.snout, {lift: .9})
    s.poly([[x - w * 1.02, y + 4.6 - o * .4], [x - w * .3, y + 7.4 - o * .2], [x + w * .5, y + 6.4 + o * .2], [x + w * 1.04, y + 2.6 + o * .4], [x + w * 1.04, y + 4.8 + o * .4], [x + w * .5, y + 8.8 + o * .2], [x - w * .3, y + 9.8 - o * .2], [x - w * 1, y + 7 - o * .4]], M.gold, {flat: true, lift: -.7, tone: u => (u % 6 === 0 ? -1 : 0)}); s.poly([[x - w * .5, y + 5.4], [x - w * .1, y + 6.4], [x - w * .1, y + 10.6], [x - w * .5, y + 9.8]], M.gold, {puff: 1.6, lift: .5})
  }, give > .7 ? M.dark : M.rim, give > .7 ? 0 : -1.4)
  if (leaving) { standing(s, [[-10.4, -50, 10.4], [-15.4, -43.4, 12.8], [-18.4, -35, 11.9], [-18, -26, 9.8], [-16.6, -14.6, 8.6]], 1.6); standing(s, [[11, -50, 10.6], [18, -43, 13], [22.6, -34.6, 12.2], [22.4, -26, 9.6], [21.6, -13.6, 8.4]], 2.2) } else {
  thigh(-24 + 5 * give, -38 + 5 * give, 11.4 + give, 3, -1); thigh(28 - 6 * give, -36.6 + 4.6 * give, 11.4 + .6 * give, -1, 1) }
  // the coat: over the outer half of the thighs, and down outside the knees, with its gold lines
  for (const d of [-1, 1]) {
    const L = d < 0, hem = L ? ragged([-49, -8], [-34, -9], 4, 4.4, .4, 4) : ragged([50, -7], [38, -9], 4, 4.6, -.4, 6); if (blow) for (const [i, p] of hem.entries()) { p[0] += d * blow * (i % 2 ? 2.4 : 1.4); p[1] -= Math.abs(blow) * (i % 2 ? 1 : 0) }
    // on their way off his thighs they swing out, and they get shorter: they're drawn up behind him
    const glide = slide && (p => p.map(([x, y]) => { const f = Math.max(0, Math.min(1, (y + 46) / 26)); return [x + d * f * 5 * Math.sin(Math.PI * slide) + (y > -49 && y < -40 ? d * slide : 0), y > -46 ? -46 + (y + 46) * (1 - .6 * slide) - 2 * slide : y - 2 * slide * Math.min(1, Math.max(0, (-46 - y) / 2 + 1))] }).map(([x, y]) => (leaving ? [x + d * (d < 0 ? 6 : 15) * Math.max(0, Math.min(1, (x * d - 30) / 14)) * Math.max(0, Math.min(1, (y + 54) / 10)), y - (y < -34 && y > -53 ? 3 * Math.max(0, Math.min(1, (x * d - 24) / 10)) : 0)] : [x, y])))
    if (slide) { const {poly, line, dot} = Sheet.prototype; s.poly = (p, ...o) => poly.call(s, glide(p), ...o); s.line = (p, ...o) => line.call(s, glide(p), ...o); s.dot = (x, y, ...o) => dot.call(s, ...glide([[x, y]])[0], ...o) }
    s.group(() => {
      s.poly(L ? [[-12, -52], [-25, -53], [-38, -47], [-44.6, -36], [-47, -20], ...hem, [-35.6, -20], [-35.6, -31], [-33, -38], [-26, -44], [-15, -47.6]] : [[14, -52], [28, -52.4], [41, -46], [47.4, -35], [49, -20], ...hem, [39.6, -19], [40, -30], [37, -37], [29, -43.6], [18, -47]], M.coat, {puff: 6, bump: (x, y) => 1.4 * Math.sin((x * -d + (y + 50) * .24) * .62 + 1) * Math.min(1, Math.max(0, (y + 40) / 14))})
      const f = L ? [[[-33, -44], [-40, -39]], [[-36, -38], [-42, -28]], [[-37, -32], [-41, -19]]] : [[[37, -43], [43, -37]], [[40, -37], [45, -27]], [[41.6, -31], [43.6, -18]]]; for (const [a, c] of f) fold(s, a, c, .8)
      s.line(L ? [[-15, -47.6], [-26, -44], [-33, -38], [-35.6, -31], [-35.6, -20], [-34, -9]] : [[18, -47], [29, -43.6], [37, -37], [40, -30], [39.6, -19], [38, -9]], 1.5, M.gold, {tone: (x, y) => (y % 4 === 0 ? -1.2 : 0)})
      s.line(L ? ragged([-48.4, -10.5], [-35, -11.4], 4, 0) : ragged([49.4, -9.6], [39, -11.4], 4, 0), 1, M.gold, {lift: -.5})
      if (slide < .4) for (const p of L ? [[[-44, -14], [-44, -21], [-41, -25], [-41, -32]], [[-39, -14], [-39, -18], [-38, -20], [-38, -26]]] : [[[45.6, -13], [45.6, -22], [43, -25], [43, -32]], [[41.6, -14], [41.6, -19]]]) { s.line(p, 1, M.gold, {lift: -.3}); const q = p[p.length - 1]; for (const [a, c] of [[0, -2], [-1, -1], [1, -1], [0, 0]]) s.dot(Math.round(q[0]) + a, Math.round(q[1]) + c, M.gold, .6) }
    }); if (slide) for (const f of ["poly", "line", "dot"]) delete s[f]
  }
  // the belt, over the coat, as it lies when he stands. Its clasp glides to where it will be then, and as he leans over we see it from above: it gets narrow
  if (belt != null) {
    const L = lerp(-54.6, -56.8, belt), R = lerp(-54.6, -53.4, belt), at = x => lerp(L, R, (x + 31) / 62), w = leaving ? 2.2 : lerp(4.6, 2.8, belt), x = -7 * belt, h = lerp(6.4, 4, belt), y = at(x) + .6 - (1 - belt)
    s.group(() => { s.poly([[-31, at(-31)], [0, at(0) + 1], [31, at(31)], [31, at(31) + w], [0, at(0) + 1.2 + w], [-31, at(-31) + w]], M.dark, {flat: true, lift: 1}); s.line([[-31, at(-31) + .6], [0, at(0) + 1.6], [31, at(31) + .6]], 1, M.gold, {lift: -1.6}); s.line([[-31, at(-31) + w - .6], [0, at(0) + .4 + w], [31, at(31) + w - .6]], 1, M.gold, {lift: -2.4}) }, M.dark, 0)
    s.group(() => { s.poly([[x - 3.5, y], [x + 3.5, y], [x + 3.5, y + h], [x - 3.5, y + h]], M.gold, {puff: 1.6, lift: -.4}); s.poly([[x - 1.5, y + h * .3], [x + 1.5, y + h * .3], [x + 1.5, y + h * .72], [x - 1.5, y + h * .72]], M.dark, {flat: true}) }, M.dark, 0)
  }
  return s
}
