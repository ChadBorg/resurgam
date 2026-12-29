// He on his feet: one body from the neck to the claws, not the sitting one moved up. His weight is on the leg on the left of the picture, the other knee is pushed forward and holds the coat open.
// 0,0 is the ground between his feet, up is minus. Shoulders -112, waist and elbows -73, the end of his belly -53, knees -34.
import {MAT as M, Sheet, grain} from "./paint.js"
const mirror = p => p.map(([x, y]) => [-x, y]), lerp = (a, b, k) => a + (b - a) * k
const ragged = (a, b, n, deep, lean, seed) => { const out = []; for (let i = 0; i < n; i++) { const t = i / n, u = (i + .55) / n, d = deep * (.6 + .7 * grain(i, seed)); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)], [lerp(a[0], b[0], u) + lean, lerp(a[1], b[1], u) + d]) } out.push(b); return out }
// Where the coat is open: from the lapels to the belt it's close, below it goes apart, wider on the side of the free knee. Then its outer line, down from under the arm: in at the waist, out over the hip, straight to the hem
const OPEN = {l: [[-9, -75], [-8, -69], [-10.4, -58], [-14, -44], [-18, -28], [-21, -8]], r: [[8.6, -75], [8, -68], [12, -58], [20, -46], [27, -35], [29, -22], [30.6, -7]]}
const OUTER = {l: [[-37, -99], [-33.4, -86], [-29, -74], [-34, -66], [-39.6, -57], [-40.6, -42], [-42.6, -26], [-46, -9]], r: [[37, -99], [33, -86], [27.6, -71], [30, -62], [34.4, -52], [41.6, -38], [46, -24], [51.6, -8]]}
const HEM = {l: ragged([-46, -9], [-21, -8], 6, 5, .3, 4), r: ragged([51.6, -8], [30.6, -7], 5, 5, -.3, 6)}
const BELT = [-74.4, -70.6]                                  // its upper edge, on the left and on the right: the hip he stands on is higher

const bones = (s, x0, x1, y, toes) => s.group(() => { s.line([[x0, -22], [x1, y - 8], [x1, y - 3]], [4.6, 3.8, 4.6], M.claw, {lift: -.4, tone: (a, b) => (b % 3 === 0 ? -1.4 : 0)}); for (const [a, b] of toes) { s.line([[x1, y - 5], [x1 + a * .6, y - 3], [x1 + a, y + b - 2]], [3.4, 2.8, 2], M.claw); s.line([[x1 + a, y + b - 2], [x1 + a * 1.25, y + b + 1]], [2.2, 1], M.nose, {lift: 1.8}) } })
// One leg down to the fur below the knee. way: middle and half width at the hip, above the knee, at the knee, below it, at its end
function leg(s, way, light) {
  const L = way.map(([x, y, w]) => [x - w, y]), R = way.map(([x, y, w]) => [x + w, y]), [ex, ey, ew] = way[way.length - 1], k = way[2]
  s.group(() => {
    s.poly([...L, ...ragged([ex - ew, ey], [ex + ew, ey], 4, 4.4, .2, 9 + ex), ...R.reverse()], M.pelt, {flat: true, lift: 0})
    s.poly([...way.map(([x, y, w]) => [x + w * .34, y]), ...way.map(([x, y, w]) => [x + w, y]).reverse()], M.pelt, {flat: true, lift: -1.4})                      // away from the light
    s.poly([...way.slice(0, 3).map(([x, y, w], i) => [x - w * [.5, .62, .7][i], y + [4, 0, -1][i]]), [k[0] - k[2] * .1, k[1] - 2], [way[1][0] + way[1][2] * .1, way[1][1]], [way[0][0] + way[0][2] * .1, way[0][1] + 6]], M.pelt, {flat: true, lift: 1.7})          // the long plane of the thigh
    s.poly([[k[0] - k[2] * .74, k[1] - 2], [k[0] - k[2] * .1, k[1] - 4], [k[0] + k[2] * .5, k[1] - 2], [k[0] + k[2] * .56, k[1] + 2.6], [k[0], k[1] + 5], [k[0] - k[2] * .66, k[1] + 3]], M.pelt, {flat: true, lift: light}); s.dot(k[0] - k[2] * .5, k[1] - 2, M.pelt, light + 1.6, 3, 1)          // the knee
    const g = k[1] + 7.4; s.poly([[k[0] - k[2] * .98, g - .6], [k[0], g + 1.4], [k[0] + k[2] * .98, g - 1], [k[0] + k[2] * .98, g + 1.6], [k[0], g + 4], [k[0] - k[2] * .98, g + 2]], M.gold, {flat: true, lift: -.7, tone: u => (Math.round(u) % 6 === 0 ? -1 : 0)}); s.poly([[k[0] - k[2] * .4, g + .2], [k[0] + k[2] * .1, g + .8], [k[0] + k[2] * .1, g + 5], [k[0] - k[2] * .4, g + 4.4]], M.gold, {puff: 1.6, lift: .5})
    for (const [a, l] of [[-.5, 4], [-.05, 5], [.4, 4]]) s.line([[ex + ew * a, ey - 4], [ex + ew * (a - .05), ey - 4 + l]], 1, M.pelt, {lift: -5})
  }, M.dark, 0)
}
// A fold: begins thin at the belt, gets wider as it falls. A dark valley, and on the side of the light the ridge beside it
const fall = (s, way, wide, side) => { const n = way.length - 1, w = i => .5 + wide * (i / n); s.poly([...way.map(([x, y], i) => [x - side * w(i) * .9, y]), ...way.map(([x, y], i) => [x + side * w(i) * .5, y]).reverse()], M.coat, {flat: true, lift: -1.9}); s.poly([...way.map(([x, y], i) => [x + side * w(i) * .5, y]), ...way.map(([x, y], i) => [x + side * w(i) * 1.3, y]).reverse()], M.coat, {flat: true, lift: .9}) }

// drop: how far the shoulder on the right is pulled down by what hangs from that hand
// bend: how far he's still down, 0 is upright, 1 half way out of the chair. It's the same drawing: his back comes forward and gets shorter, the hips go down, the thighs come towards us and the knees apart; his feet don't move
const between = (list, v) => { if (v <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (v <= list[i][0]) return lerp(list[i - 1][1], list[i][1], (v - list[i - 1][0]) / (list[i][0] - list[i - 1][0])); return list[list.length - 1][1] }
const bent = (s, k, sway, tails) => {
  const down = y => (y < -112 ? y + 12 * k : between([[-112, -112 + 12 * k], [-74, -74 + 9 * k], [-34, -34 - 2 * k], [-20, -20], [20, 20]], y)), wide = hem => y => between([[-112, 1], [-74, 1 + .04 * k], [-42, 1 + .26 * k], [-24, 1 + (hem ? .22 : .16) * k], [-8, 1 + (hem ? .14 : 0) * k]], y)
  // tails: the coat hasn't come down yet, it swings after him: shorter, and out to both sides
  let out = wide(false), hang = 0; const at = p => p.map(([x, y]) => { const f = hang && y > -70 ? hang * Math.min(1, (y + 70) / 30) : 0, Y = f ? y - (y + 70) * .34 * f : y; return [x * out(y) + (f ? Math.sign(x) * f * (hang > 0 ? 7 : 0) * Math.min(1, Math.abs(x) / 12) : 0) + sway * between([[-112, 1], [-74, .7], [-34, 0]], y), down(Y)] }), {poly, line, dot} = Sheet.prototype
  s.poly = (p, ...a) => poly.call(s, at(p), ...a); s.line = (p, ...a) => line.call(s, at(p), ...a); s.dot = (x, y, ...a) => dot.call(s, ...at([[x, y]])[0], ...a); return (hem, cloth = hem) => { out = wide(hem); hang = cloth ? tails : 0 }
}
export function figure({breath: b = 0, hem: blow = 0, drop = 0, bend = 0, sway = 0, tails = 0} = {}) {
  const s = new Sheet(132, 128, 66, 122), cloth = bend || sway || tails ? bent(s, bend, sway, tails) : () => {}, up = p => p.map(([x, y]) => [x, y < -82 ? y - b : y]), W = blow, wind = p => p.map(([x, y]) => (y > -30 && W ? [x + Math.sign(x) * W * (y + 30) / 24, y - Math.abs(W) * .5 * (y + 30) / 24] : [x, y]))
  // the coat's inside, behind his legs: dark red, not a hole
  cloth(false, true)
  s.poly(wind([[-26, -66], [26, -66], [32, -40], [36, -14], ...ragged([36, -10], [-34, -10], 9, 4, 0, 3), [-34, -11], [-30, -40]]), M.lining, {flat: true, lift: -2.4, tone: (x, y) => (Math.abs(((x + 60) * .9 + y * .1) % 9 - 4) < 1.3 ? -1.2 : 0)})
  cloth(false); bones(s, -13, -14, 1, [[-10, .6], [-4, 3.6], [3, 4], [9, 1]]); bones(s, 19, 21, 3, [[-9, 2], [-2, 4.6], [5, 4], [11, .6]])
  leg(s, [[-7.6, -62, 9.4], [-10.6, -47, 9.2], [-12.6, -34, 8], [-13, -26, 6.8], [-13, -17, 7]], 1.5); leg(s, [[7.6, -62, 9.4], [13, -47, 9.8], [18, -35, 9], [18.6, -26, 7], [18.8, -16, 7]], 2.6)
  cloth(true)
  // chest and belly: the black planes we know, going on down to where the legs part
  s.poly(up([[-16, -112], [16, -112], [14, -92], [11, -76], [12, -62], [6, -54], [0, -49], [-6, -54], [-12, -62], [-11, -76], [-14, -92]]), M.pelt, {flat: true, lift: -1.4})
  s.poly(up([[-13, -106], [-1, -104], [-1, -93], [-5, -89], [-10, -90], [-13, -96]]), M.pelt, {flat: true, lift: 1.7}); s.poly(up([[1, -104], [13, -106], [13, -96], [10, -90], [5, -89], [1, -93]]), M.pelt, {flat: true, lift: 0})
  s.poly(up([[-9, -87], [-1, -87], [-1, -75], [-8, -75]]), M.pelt, {flat: true, lift: 1.2}); s.poly(up([[1, -87], [8.6, -87], [8, -75], [1, -75]]), M.pelt, {flat: true, lift: -.4}); s.poly([[-9, -67], [-1, -66], [-1, -56], [-5, -58]], M.pelt, {flat: true, lift: 1.2}); s.poly([[1, -66], [9, -66], [5, -58], [1, -55]], M.pelt, {flat: true, lift: -.2})
  s.line(up([[0, -106], [0, -75]]), 1, M.pelt, {lift: -5}); s.line([[0, -66], [0, -50], [2, -42]], 1, M.pelt, {lift: -5})
  for (const side of ["l", "r"]) { const d = side === "l" ? -1 : 1, open = OPEN[side], outer = OUTER[side], hem = HEM[side]
    s.group(() => {
      s.poly(wind(up([[d * 14, -112], ...(d > 0 && drop ? [[20, -112 + drop * .4], [28, -112 + drop * 1.1], [40, -108 + drop * 1.3]] : [[d * 27, -112], [d * 40, -108]]), ...outer, ...hem, ...[...open].reverse(), [d * 12, -92], [d * 15, -102]])), M.coat, {puff: 9})
      // gathered at the belt, and from there it falls
      const F = d < 0 ? [[[[-24, -67], [-31, -50], [-37, -28], [-41, -8]], 2.6], [[[-19, -67], [-24, -48], [-29, -26], [-33, -7]], 2.8], [[[-13.6, -67], [-17.6, -48], [-22, -26], [-25.6, -7]], 2.2]] : [[[[25, -65], [32, -50], [38, -28], [43, -7]], 2.6], [[[19.6, -65], [28, -48], [34, -28], [37.6, -6]], 2.4], [[[13, -65], [20.6, -53], [27, -42]], 1.8]]
      for (const [way, w] of F) fall(s, wind(way), w, d)
      for (const [x, l] of [[27, 8], [22.6, 6], [18, 7], [14, 5]]) s.line([[d * x, BELT[0] - 1], [d * (x + 1.4), BELT[0] - 1 - l]], 1, M.coat, {lift: -1.6})          // and above it the same cloth is drawn together
      if (d > 0) s.poly([[21, -46], [27, -40], [30.6, -34], [30, -28], [28.6, -31], [25.6, -38]], M.coat, {flat: true, lift: 1.4})          // the knee is under here
      s.line(wind(open), 1.5, M.gold, {tone: (x, y) => (Math.round(y) % 4 === 0 ? -1.2 : 0)}); const [h0, h1] = d < 0 ? [[-47, -11.6], [-21, -10.6]] : [[48.6, -10.6], [30.6, -9.6]]; s.line(wind([h0, h1]), 1, M.gold, {lift: -.5})
      for (const p of d < 0 ? [[[-43, -15], [-42, -24], [-39, -28], [-38, -36]], [[-36, -14], [-35, -20]]] : [[[44.6, -14], [43.6, -23], [40.6, -27], [39.6, -35]], [[37.6, -13], [37, -19]]]) s.line(wind(p), 1, M.gold, {lift: -.3})
    })
  }
  // the belt lies round all of it, a little lower on the side of the free leg; its clasp as we know it
  const at = x => lerp(BELT[0], BELT[1], (x + 29) / 58); s.group(() => { s.poly([[-29, at(-29)], [0, at(0) + 1], [29, at(29)], [29, at(29) + 4.6], [0, at(0) + 5.8], [-29, at(-29) + 4.6]], M.dark, {flat: true, lift: 1}); s.line([[-29, at(-29) + .6], [0, at(0) + 1.6], [29, at(29) + .6]], 1, M.gold, {lift: -1.6}); s.line([[-29, at(-29) + 4], [0, at(0) + 5], [29, at(29) + 4]], 1, M.gold, {lift: -2.4}) }, M.dark, 0)
  { const x = -6, y = at(x) + .6; s.group(() => { s.poly([[x - 3.4, y], [x + 3.4, y], [x + 3.4, y + 7], [x - 3.4, y + 7]], M.gold, {puff: 1.6, lift: -.4}); s.poly([[x - 1.4, y + 2], [x + 1.4, y + 2], [x + 1.4, y + 5], [x - 1.4, y + 5]], M.dark, {flat: true}) }, M.dark, 0) }          // a little aside: his hand is over the middle
  // the lapels: the coat's lining turned over, from the neck to the belt; their gold edge is the one that runs down to the hem
  for (const d of [-1, 1]) { const g = p => up(d < 0 ? mirror(p) : p), notch = d < 0 ? -90 : -91.5
    s.line(g([[29.4, -107], [27, notch + 1], [22, notch + 3], [23, notch + 6], [11, -74.6]]), 1.4, M.coat, {lift: -3}); s.poly(g([[13, -112], [24, -112], [28.6, -108], [26, notch], [20.6, notch + 2.4], [22, notch + 5], [9.4, -75], [7.4, -75], [11, -88], [14, -100]]), M.lining, {puff: 5, lift: 1, tilt: [d * .1, -.1]})
    s.line(g([[28.6, -108], [26, notch], [20.6, notch + 2.4], [22, notch + 5], [9.4, -75]]), 1.4, M.gold, {tone: (x, y) => (Math.round(y) % 5 === 0 ? -1.2 : 0)}); s.line(g([[13.6, -104], [11, -88], [8, -75.4]]), 1, M.lining, {lift: -2.4}) }
  return s
}

// The sleeves, worked out for the arm on the right, measured like the arms of the sitting one (24 points higher than the ground says). The upper arm falls along the ribs, the elbow is at the waist.
const CAP = [[25, -87.4], [31, -88], [38, -87.2], [44.6, -84.6], [49, -80]], PIT = [[31, -66], [27, -74]]
const crossing = (p, a, q, c) => { const d = a[0] * c[1] - a[1] * c[0], t = ((q[0] - p[0]) * c[1] - (q[1] - p[1]) * c[0]) / (d || 1e-6); return [p[0] + a[0] * t, p[1] + a[1] * t] }
const unit = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l] }
// out to the staff: the forearm goes up and away from him, so the bend is on the outside and the elbow hangs below it
export function reach([ex, ey], [wx, wy], b = 0) {
  const S = [41, -75.6 - b], u = unit(ex - S[0], ey - S[1]), n = [u[1], -u[0]], f = unit(wx - ex, wy - ey), low = [-f[1], f[0]], at = (p, d, k, e = [0, 0], j = 0) => [p[0] + d[0] * k + e[0] * j, p[1] + d[1] * k + e[1] * j], E = [ex, ey], W = [wx, wy]
  const bend = crossing(at(E, n, 7.6), u, at(E, low, -6), f)
  return {bend, u, n, f, low, E, W, at, all: [...CAP.map(([x, y]) => [x, y - b]), at(S, n, 10, u, 6), bend, at(W, low, -5.4), at(W, low, 5.4), at(W, low, 6.6, f, -9), at(E, low, 8.8, f, 8), at(E, low, 9.4, f, 1), at(E, u, 7.6, n, -5), at(E, n, -7.4, u, 0), at(S, n, -7, u, 11), ...PIT.map(([x, y]) => [x, y - b])]}
}
// at his side: the arm hangs by its own weight. The upper arm falls straight, below the elbow it comes towards us and a little inwards, so there's only a short piece of it to see.
// What it carries pulls the shoulder down
const LOW = [[23, -86.4], [29, -85.6], [33, -84.8], [37.6, -83.6], [43, -81.4], [47.6, -77.8]]
export function hangs([ex, ey], [wx, wy], b = 0) {
  const g = (x, y) => [ex + x, ey + y], w = (x, y) => [wx + x, wy + y]
  return {g, w, bend: g(-8, 1), all: [...LOW.map(([p, q]) => [p, q - b]), [50.6, -72 - b], g(5.8, -12), g(7.4, -5), g(8.4, 0), g(6.2, 5.4), w(8, -4), w(6, -2), w(-6, -2), w(-7.4, -4), g(-9.8, 5), g(-9.4, -2), g(-10.4, -10), [34.2, -67 - b], [28, -74 - b]]}
}

// pressing down on something: the elbow is out to the side, the forearm stands on the heel of the hand
export function leans([ex, ey], [wx, wy], b = 0) {
  const S = [41, -75.6 - b], u = unit(ex - S[0], ey - S[1]), n = [u[1], -u[0]], f = unit(wx - ex, wy - ey), o = [f[1], -f[0]], at = (p, d, k, e = [0, 0], j = 0) => [p[0] + d[0] * k + e[0] * j, p[1] + d[1] * k + e[1] * j], E = [ex, ey], W = [wx, wy], bend = at(E, o, -7, f, 4)
  return {bend, u, n, f, o, E, W, at, all: [...CAP.map(([x, y]) => [x, y - b]), at(S, n, 9.6, u, 5), at(E, n, 7.8, u, -2), at(E, o, 8.4), at(E, o, 7.6, f, 6), at(W, o, 6.6, f, -6), at(W, o, 6), at(W, o, -6), at(W, o, -6.6, f, -6), at(E, o, -6.8, f, 9), bend, at(E, n, -8.6, u, -5), ...PIT.map(([x, y]) => [x, y - b])]}
}

// One sleeve as a picture. The hand and its cuff come later, they lie in front of what he holds
// front: only what lies before the end of the book
export function sleeved({kind, elbow, wrist, b = 0, front = false}) {
  const s = new Sheet(100, 84, 2, 102), k = (kind === "reach" ? reach : kind === "leans" ? leans : hangs)(elbow, wrist, b), wedge = (p, q, w, l = -1.8) => { const d = unit(q[0] - p[0], q[1] - p[1]), n = [-d[1], d[0]]; s.poly([[p[0] + n[0] * w, p[1] + n[1] * w], q, [p[0] - n[0] * w, p[1] - n[1] * w]], M.coat, {flat: true, lift: l}) }
  s.group(() => {
    s.poly(k.all, M.coat, {puff: 8})
    for (const [q, w] of [[[43, -80 - b], 1.1], [[46, -73 - b], 1.1], [[45, -66 - b], 1]]) wedge([31, -69 - b], q, w)          // it hangs from the shoulder and pulls under the arm
        if (kind === "reach") { for (const [dx, dy] of [[-9.6, 1], [-7.4, 6.6], [-1.6, 9.4]]) wedge(k.bend, [k.bend[0] + dx, k.bend[1] + dy], 1.1); wedge(k.at(k.W, k.low, 3, k.f, -7), k.at(k.E, k.low, 7, k.f, 2), 1.2); s.line([k.at(k.E, k.low, 8.6, k.f, 9), k.at(k.E, k.low, 8.8, k.f, 2), k.at(k.E, k.u, 7, k.n, -3)], 1, M.coat, {lift: -2.4}) }
    else if (kind === "leans") { for (const [dx, dy] of [[8, -4], [9, 1], [7, 5]]) wedge(k.bend, [k.bend[0] + dx, k.bend[1] + dy], 1.1); wedge(k.at(k.W, k.o, -6, k.f, -8), k.at(k.W, k.o, 3, k.f, -11), 1); s.line([k.at(k.E, k.n, 6.6, k.u, -6), k.at(k.E, k.o, 7), k.at(k.E, k.o, 6.4, k.f, 7)], 1, M.coat, {lift: 1.4}) }
    else {
      const {g, w} = k; for (const [p, q, z] of [[g(8, 0), g(-3, -3.4), 1.3], [g(-9, 1), g(3, 3), 1.2], [g(7, -5), g(-1, -8), 1], [w(7, -5.6), w(-4, -7.6), 1], [w(-7, -5), w(1, -5.8), .9]]) wedge(p, q, z)          // pushed together above the cuff
      s.line([[50, -70 - b], g(5, -11), g(6.6, -4)], 1, M.coat, {lift: 1.2}); s.line([g(6.4, 3), g(1, 2.6), g(-5, 0)], 1, M.coat, {lift: 1.2})
    }
    s.line([[30, (kind === "reach" ? -88 : -84) - b], [32.6, -81 - b], [31.6, -74 - b], [31, -67 - b]], 1, M.coat, {lift: -2})
  })
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const X = x - s.ox + .5, Y = y - s.oy + .5, i = (y * s.w + x) * 4; if (s.data[i] === M.rim && (X < 33 && Y < -66 - b || Y < k.bend[1] - 1 && Y > -72 - b && X < 41)) s.data[i + 3] ? X < 33 && Y < -66 - b ? s.data.fill(0, i, i + 4) : s.put(x, y, M.coat, 0, 0, -3) : 0; }
  if (front) for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (y - s.oy < -73) s.data.fill(0, (y * s.w + x) * 4, (y * s.w + x) * 4 + 4)
  return s
}
