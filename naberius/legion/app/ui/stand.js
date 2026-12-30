// He on his feet: one body from the neck to the claws, not the sitting one moved up. His weight is on the leg on the left of the picture, the other knee is pushed forward and holds the coat open.
// 0,0 is the ground between his feet, up is minus. Shoulders -112, waist and elbows -73, the end of his belly -53, knees -34.
import {winds} from "./winds.js"
import {MAT as M, Sheet, grain} from "./paint.js"
const mirror = p => p.map(([x, y]) => [-x, y]), lerp = (a, b, k) => a + (b - a) * k
// From now on every point goes through way first; off() switches that
const aside = (s, way) => { const {poly, line, dot} = Sheet.prototype; let on = true; s.poly = (p, ...a) => poly.call(s, on ? p.map(q => way(...q)) : p, ...a); s.line = (p, ...a) => line.call(s, on ? p.map(q => way(...q)) : p, ...a); s.dot = (x, y, ...a) => dot.call(s, ...(on ? way(x, y) : [x, y]), ...a); return (hem, cloth, plain) => { on = !plain } }
const ragged = (a, b, n, deep, lean, seed) => { const out = []; for (let i = 0; i < n; i++) { const t = i / n, u = (i + .55) / n, d = deep * (.6 + .7 * grain(i, seed)); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)], [lerp(a[0], b[0], u) + lean, lerp(a[1], b[1], u) + d]) } out.push(b); return out }
// Where the coat is open: from the lapels to the belt it's close, below it goes apart, wider on the side of the free knee. Then its outer line, down from under the arm: in at the waist, out over the hip, straight to the hem
const OPEN = {l: [[-9, -75], [-8, -69], [-10.4, -58], [-14, -44], [-18, -28], [-21, -8]], r: [[8.6, -75], [8, -68], [12, -58], [20, -46], [27, -35], [29, -22], [30.6, -7]]}
const OUTER = {l: [[-37, -99], [-33.4, -86], [-29, -74], [-34, -66], [-39.6, -57], [-40.6, -42], [-42.6, -26], [-46, -9]], r: [[37, -99], [33, -86], [27.6, -71], [30, -62], [34.4, -52], [41.6, -38], [46, -24], [51.6, -8]]}
const HEM = {l: ragged([-46, -9], [-21, -8], 6, 5, .3, 4), r: ragged([51.6, -8], [30.6, -7], 5, 5, -.3, 6)}
export const BELT = [-74.4, -70.6]                                  // its upper edge, on the left and on the right: the hip he stands on is higher

export const bones = (s, x0, x1, y, toes, top = -22) => s.group(() => { s.line([[x0, top], [x1, y - 8], [x1, y - 3]], [4.6, 3.8, 4.6], M.claw, {lift: -.4, tone: (a, b) => (b % 3 === 0 ? -1.4 : 0)}); for (const [a, b] of toes) { s.line([[x1, y - 5], [x1 + a * .6, y - 3], [x1 + a, y + b - 2]], [3.4, 2.8, 2], M.claw); s.line([[x1 + a, y + b - 2], [x1 + a * 1.25, y + b + 1]], [2.2, 1], M.nose, {lift: 1.8}) } })
// One leg down to the fur below the knee. way: middle and half width at the hip, above the knee, at the knee, below it, at its end
export function leg(s, way, light, dark = 0, edge = null, seed = null) {          // edge: how light a thin line round it is, for him who stands in the middle where it's dark
  if (dark) { const put = s.put; s.put = (x, y, m, a, b, l) => put.call(s, x, y, m, a, b, l + dark); leg(s, way, light, 0, edge, seed); delete s.put; return }
  const L = way.map(([x, y, w]) => [x - w, y]), R = way.map(([x, y, w]) => [x + w, y]), [ex, ey, ew] = way[way.length - 1], k = way[2]
  s.group(() => {
    s.poly([...L, ...ragged([ex - ew, ey], [ex + ew, ey], 4, 4.4, .2, seed ?? 9 + ex), ...R.reverse()], M.pelt, {flat: true, lift: 0})
    s.poly([...way.map(([x, y, w]) => [x + w * .34, y]), ...way.map(([x, y, w]) => [x + w, y]).reverse()], M.pelt, {flat: true, lift: -1.4})                      // away from the light
    s.poly([...way.slice(0, 3).map(([x, y, w], i) => [x - w * [.5, .62, .7][i], y + [4, 0, -1][i]]), [k[0] - k[2] * .1, k[1] - 2], [way[1][0] + way[1][2] * .1, way[1][1]], [way[0][0] + way[0][2] * .1, way[0][1] + 6]], M.pelt, {flat: true, lift: 1.7})          // the long plane of the thigh
    s.poly([[k[0] - k[2] * .74, k[1] - 2], [k[0] - k[2] * .1, k[1] - 4], [k[0] + k[2] * .5, k[1] - 2], [k[0] + k[2] * .56, k[1] + 2.6], [k[0], k[1] + 5], [k[0] - k[2] * .66, k[1] + 3]], M.pelt, {flat: true, lift: light}); s.dot(k[0] - k[2] * .5, k[1] - 2, M.pelt, light + 1.6, 3, 1)          // the knee
    const g = k[1] + 7.4; s.poly([[k[0] - k[2] * .98, g - .6], [k[0], g + 1.4], [k[0] + k[2] * .98, g - 1], [k[0] + k[2] * .98, g + 1.6], [k[0], g + 4], [k[0] - k[2] * .98, g + 2]], M.gold, {flat: true, lift: -.7, tone: u => (Math.round(u) % 6 === 0 ? -1 : 0)}); s.poly([[k[0] - k[2] * .4, g + .2], [k[0] + k[2] * .1, g + .8], [k[0] + k[2] * .1, g + 5], [k[0] - k[2] * .4, g + 4.4]], M.gold, {puff: 1.6, lift: .5})
    for (const [a, l] of [[-.5, 4], [-.05, 5], [.4, 4]]) s.line([[ex + ew * a, ey - 4], [ex + ew * (a - .05), ey - 4 + l]], 1, M.pelt, {lift: -5})
  }, edge == null ? M.dark : M.rim, edge ?? 0)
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
// The same body, no longer straight towards us: at each height he's an oval, half as wide again as he is deep, and that is turned by a (in radians) to the left of the picture. The hips turn further than the shoulders.
// stir: what a step does to the coat's hem: [the far front, the near front, the back], each to the right
const ROUND = [[-124, 24], [-112, 39], [-99, 39], [-86, 35], [-73, 31], [-62, 34], [-40, 43], [-8, 52]], DEEP = .62
// lean: how far his shoulders are ahead of his hips
export const turned = (a, stir = null, lean = 0) => (x, y) => {
  const r = between(ROUND, y), u = Math.max(-1, Math.min(1, x / r)), w = a * between([[-112, .86], [-74, 1], [-8, 1.12]], y), f = stir && y > -68 ? ((y + 68) / 60) ** 1.3 * between([[-40, stir[0]], [-12, stir[0]], [10, stir[1]], [48, stir[2]]], x) : 0
  return [x * Math.cos(w) - DEEP * r * Math.sqrt(1 - u * u) * Math.sin(w) + f - (lean && y < -40 ? lean * Math.min(1, (-40 - y) / 66) : 0), y]
}
// He turns over from one side to the other, and one drawing lies between them: seen straight from the front, half way between how his coat falls here and how it falls the other way round. mid: how much of that
const along = (list, y) => between(list.map(([x, v]) => [v, x]).sort((a, b) => a[0] - b[0]), y), both = side => y => (along(side.r, y) - along(side.l, y)) / 2, OPENS = both(OPEN), OUTERS = both(OUTER)
const evens = (mid, way) => (x, y) => { const d = x < 0 ? "l" : "r", g = Math.abs(x), o = Math.abs(along(OPEN[d], y)), e = Math.abs(along(OUTER[d], y)), O = OPENS(y), E = OUTERS(y), to = g < o ? g * O / o : g < e ? O + (g - o) * (E - O) / (e - o) : g + E - e; return way(lerp(x, Math.sign(x) * to, mid), y) }
const far = (a, y) => between(ROUND, y) * Math.hypot(Math.cos(a), DEEP * Math.sin(a))          // how far his outline goes from the middle
// Round the corner it's still the same cloth: no light line there, a dark one. d: on which side the corner is
const seam = (s, d) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (s.data[i] !== M.rim || (x - s.ox) * d < 0) continue; let out = 0; for (let k = 1; k < 5; k++) if (!s.has(x + k * d, y)) out = 1; if (!out && s.data[i + 4] === M.coat && s.data[i - 4] === M.coat) s.put(x, y, M.coat, 0, 0, -3) } }
// How he stands when he fights, after a real cut (30 pictures a second, looked at one by one). chest, hips: how far they're moved, to the right and down; the coat hangs from the hips. wide: how far the hem goes along with the legs, on the left and on the right; dip: how far it comes down with them. tilt: the shoulder on the left and the one on the right, down. flies: how far the back of the coat is thrown up. roll: how far everything above the belt leans, in degrees, to the right. knee: on which side the bent one pushes the coat out, and how far. open: how far the leg pushes the edge of the coat aside, on the left and on the right.
// We see him from the front, so whoever puts a foot forward puts it down lower in the picture.
// loaded: drawn back. All of him stands on the leg on the right, its hip pushed out; the other knee is already up under the coat, only its toes touch. struck: the foot on the side of the sword has gone forward and carries him, the other leg is stretched far behind. spent: the same feet, nothing of them moves; only the shoulder has come down with the arm
// Where the bone comes out of the fur it's in the shade of it, or his feet look put on
const shank = (s, x0, x1, y, toes) => { bones(s, x0, x1, y, toes, x1 - x0 > 5 ? -14 : -22); for (const [d, l] of [[-15, -2.6], [-12, -1.4]]) s.line([[x0 - 2.6, y + d], [x0 + 2.6, y + d + .6]], 3, M.claw, {lift: l}) }
const BEHIND = [[-7, 1], [-1.4, 3.2], [5, 3.2], [10, .2]]          // the foot he pushes off with: it stands at the same place from the first moment to the last, a hand's breadth before the chair (floor.js: that ends at 0)
// Each leg: foot (where the bone leaves the fur, where it stands, how low in the picture), its toes, the way of the leg itself (see leg()), the light on its knee
const FRONT = [[-11, 1], [-4.6, 4], [3, 4.6], [10, 1.4]]
export const STANCES = {
  // as he always stands: the same numbers as in figure() below, so that he can begin from there
  still: {flies: 0, chest: [0, 0], hips: [0, 0], roll: 0, twist: [0, 0], wide: [0, 0], dip: [0, 0], tilt: [0, 0], out: [0, 0], open: [0, 0], knee: [-1, 0], edge: -4,
    R: {foot: [19, 21, 3], toes: [[-9, 2], [-2, 4.6], [5, 4], [11, .6]], light: 2.6, way: [[7.6, -62, 9.4], [13, -47, 9.8], [18, -35, 9], [18.6, -26, 7], [18.8, -16, 7]]}, L: {foot: [-13, -14, 1], toes: [[-10, .6], [-4, 3.6], [3, 4], [9, 1]], light: 1.5, way: [[-7.6, -62, 9.4], [-10.6, -47, 9.2], [-12.6, -34, 8], [-13, -26, 6.8], [-13, -17, 7]]}},
  // he holds something down that fights: his weight on the leg beside it, the shoulder of the arm that reaches across comes forward and lower
  wrings: {flies: 4, chest: [-7, 3], hips: [-4, 1], roll: -4, twist: [-.4, -.15], wide: [-4, 5], dip: [0, -2], tilt: [1, 3], out: [3, -7], open: [3, 0], knee: [-1, 2], edge: -2.6,
    R: {foot: [24, 27, 3], toes: [[-9, 2], [-2, 4.6], [5, 4], [11, .6]], light: 2.2, way: [[4, -61, 9.4], [13, -47, 9.8], [21, -35, 9], [23, -26, 7], [24, -16, 7]]}, L: {foot: [-20, -21, 2], toes: [[-10, .6], [-4, 3.6], [3, 4], [9, 1]], light: 2.4, way: [[-12, -61, 9.6], [-18, -47, 9.8], [-21, -34, 8.6], [-21, -26, 7], [-20, -17, 7]]}},
  // both hands go over his heads: the arms get long and the body sinks into both knees, wide and straight before us (reference/sword, "The raised blow from the front")
  raised: {flies: 5, chest: [0, 38], hips: [0, 31], roll: 0, twist: [0, 0], wide: [-17, 17], dip: [-3, -3], tilt: [-5, -5], out: [2, -2], open: [8, 8], knee: [-1, 0], edge: -1.8,
    R: {foot: [36, 37, 4], toes: [[-9, 2], [-2, 4.6], [5, 4], [11, .6]], light: 2.6, way: [[8, -42, 9.6], [26, -38, 10.6], [40, -29, 10], [39, -19, 7.6], [36, -9, 7]]}, L: {foot: [-36, -37, 4], toes: [[-10, .6], [-4, 3.6], [3, 4], [9, 1]], light: 3, way: [[-8, -42, 9.6], [-26, -38, 10.6], [-40, -29, 10], [-39, -19, 7.6], [-36, -9, 7]]}},
  // on its way down, and through: his back is round, his heads come after his hands
  chops: {flies: 30, chest: [0, 20], hips: [0, 22], roll: 0, twist: [0, 0], wide: [-24, 24], dip: [-38, -36], tilt: [3, 3], out: [6, -6], open: [10, 10], knee: [-1, 0], edge: -1.8,
    R: {foot: [34, 35, 4], toes: [[-9, 2], [-2, 4.6], [5, 4], [11, .6]], light: 2.6, way: [[8, -50, 9.6], [24, -43, 10.4], [36, -31, 9.8], [36, -20, 7.6], [34, -10, 7]]}, L: {foot: [-34, -35, 4], toes: [[-10, .6], [-4, 3.6], [3, 4], [9, 1]], light: 3, way: [[-8, -50, 9.6], [-24, -43, 10.4], [-36, -31, 9.8], [-36, -20, 7.6], [-34, -10, 7]]}},
  // drawn like a bow before the blow: one leg long to the side, his weight on the other, everything above leans back over it (reference/sword, Hodler's woodcutter)
  draws: {flies: 8, chest: [27, 18], hips: [13, 19], roll: 14, twist: [.25, .1], wide: [-26, 12], dip: [-12, -8], tilt: [-4, 2], out: [2, -2], open: [12, 5], knee: [1, 8], edge: -1.6,
    R: {foot: [36, 37, 4], toes: [[-9, 2], [-2, 4.6], [5, 4], [11, .6]], light: 2.8, way: [[20, -45, 9.8], [36, -40, 11], [47, -29, 10.4], [43, -18, 7.8], [37, -8, 7]]}, L: {foot: [-46, -48, 3], toes: [[-11, .4], [-6, 3.4], [1, 4.4], [8, 1.4]], light: 2.4, way: [[4, -46, 9.8], [-11, -38, 9.8], [-26, -28, 8.8], [-34, -20, 7], [-43, -9, 6.4]]}},
  // the last third of a blow, straight down in front of him: hips far back, his back nearly lying, all of his weight ahead of his feet (reference/sword, the woodchoppers)
  hews: {flies: 44, chest: [-12, 14], hips: [4, 16], roll: -26, twist: [-.8, -.4], wide: [-18, 44], dip: [-30, -62], tilt: [4, -4], out: [8, 2], open: [12, 6], knee: [-1, 9], edge: -1.4,
    R: {foot: [40, 49, 1], toes: BEHIND, light: .8, way: [[14, -50, 9.6], [25, -40, 9.6], [34, -28, 8.4], [38, -20, 6.8], [44, -9, 6.2]]}, L: {foot: [-23, -23, 9], toes: FRONT, light: 3.4, way: [[-2, -49, 10.6], [-17, -41, 12], [-29, -29, 11], [-28, -18, 8.6], [-24, -7, 7.8]]}},
  // the same when it's done: the coat has come down again and hangs
  leant: {flies: 8, chest: [-12, 14], hips: [4, 16], roll: -26, twist: [-.8, -.4], wide: [4, 16], dip: [2, -14], tilt: [4, -4], out: [8, 2], open: [3, 2], knee: [-1, 9], edge: -1.4,
    R: {foot: [40, 49, 1], toes: BEHIND, light: .8, way: [[14, -50, 9.6], [25, -40, 9.6], [34, -28, 8.4], [38, -20, 6.8], [44, -9, 6.2]]}, L: {foot: [-23, -23, 9], toes: FRONT, light: 3.4, way: [[-2, -49, 10.6], [-17, -41, 12], [-29, -29, 11], [-28, -18, 8.6], [-24, -7, 7.8]]}},
  cleaved: {flies: 14, chest: [0, 40], hips: [0, 31], roll: 0, twist: [0, 0], wide: [-20, 20], dip: [-2, -2], tilt: [4, 4], out: [8, -8], open: [11, 11], knee: [-1, 0], edge: -1.8,
    R: {foot: [36, 37, 5], toes: [[-9, 2], [-2, 4.6], [5, 4], [11, .6]], light: 2.6, way: [[8, -42, 9.6], [26, -38, 10.6], [40, -29, 10], [39, -19, 7.6], [36, -9, 7]]}, L: {foot: [-36, -37, 5], toes: [[-10, .6], [-4, 3.6], [3, 4], [9, 1]], light: 3, way: [[-8, -42, 9.6], [-26, -38, 10.6], [-40, -29, 10], [-39, -19, 7.6], [-36, -9, 7]]}},
  loaded: {flies: 24, chest: [18, 0], hips: [24, 3], roll: 10, twist: [.85, .3], wide: [-20, 9], dip: [-17, -11], tilt: [-5, 6], out: [9, -10], open: [2, 0], knee: [-1, 6], edge: -1.4,
    R: {foot: [43, 42, 1], toes: BEHIND, light: 1.6, way: [[28, -57, 9.8], [39, -45, 10], [46, -32, 9], [45, -23, 7], [43, -12, 7]]}, L: {foot: [-3, -4, 5], toes: [[-8, .6], [-3.2, 3.2], [2.6, 3.6], [7.4, .8]], light: 3.6, way: [[15, -57, 9.8], [4, -53, 10.8], [-9, -45, 10.8], [-8, -33, 7.8], [-5, -14, 6.6]]}},
  struck: {flies: 22, chest: [-14, 21], hips: [-16, 20], roll: -13, twist: [-.85, -.4], wide: [-17, 26], dip: [-8, -12], tilt: [5, -5], out: [12, 3], open: [15, 4], knee: [-1, 8], edge: -1.4,
    R: {foot: [33, 42, 1], toes: BEHIND, light: .6, way: [[-2, -48, 9], [12, -37, 9], [25, -26, 7.6], [30, -20, 6.4], [37, -9, 6]]}, L: {foot: [-25, -25, 9], toes: FRONT, light: 3.4, way: [[-18, -47, 10.4], [-28, -38, 12], [-34, -26, 11], [-31, -17, 8.6], [-26, -7, 7.8]]}},
  // he comes up a little, the leg behind him gets straight
  spent: {flies: 9, chest: [-12, 11], hips: [-16, 9], roll: -8, twist: [-.6, -.35], wide: [-12, 12], dip: [-5, -9], tilt: [4, -2], out: [7, 1], open: [15, 10], knee: [-1, 7], edge: -1.4,
    R: {foot: [33, 42, 1], toes: BEHIND, light: .8, way: [[-4, -56, 9], [10, -42, 9], [22, -29, 7.8], [28, -21, 6.4], [36, -9, 6]]}, L: {foot: [-25, -25, 9], toes: FRONT, light: 3.4, way: [[-19, -56, 10.4], [-26, -44, 11], [-31, -30, 10.4], [-28.6, -20, 8.2], [-26, -8, 7.6]]}},
  // and at last his weight comes to rest: two dots lower, the coat has fallen
  sunk: {flies: 3, chest: [-13, 14], hips: [-16, 11], roll: -9, twist: [-.6, -.35], wide: [-12, 12], dip: [-5, -9], tilt: [4, -2], out: [7, 1], open: [15, 10], knee: [-1, 7], edge: -1.4,
    R: {foot: [33, 42, 1], toes: BEHIND, light: .8, way: [[-4, -56, 9], [10, -42, 9], [22, -29, 7.8], [28, -21, 6.4], [36, -9, 6]]}, L: {foot: [-25, -25, 9], toes: FRONT, light: 3.4, way: [[-19, -56, 10.4], [-26, -44, 11], [-31, -30, 10.4], [-28.6, -20, 8.2], [-26, -8, 7.6]]}}}
// On the way from one to the next: "loaded>struck:12,6,0", the feet, the hips and what's above them, each in twenty-fourths. In a real cut the feet go first, then the hips, the shoulders last. A foot that goes to another place is lifted on the way
const mixed = (a, b, k) => Array.isArray(a) ? a.map((v, i) => mixed(v, b[i], k)) : a + (b - a) * k, known = new Map()
export const standing = name => {
  if (STANCES[name]) return STANCES[name]; let o = known.get(name); if (o) return o; const [, from, to, ks] = /^(\w+)>(\w+):(.*)$/.exec(name), a = STANCES[from], b = STANCES[to], [feet, hips, chest] = ks.split(",").map(v => v / 24), at = {chest, roll: chest, tilt: chest, out: chest}; o = {}
  for (const k in a) if (k !== "L" && k !== "R") o[k] = mixed(a[k], b[k], at[k] ?? hips); o.twist = [mixed(a.twist[0], b.twist[0], chest), mixed(a.twist[1], b.twist[1], hips)]
  for (const j of ["L", "R"]) { const A = a[j], B = b[j], up = Math.hypot(A.foot[1] - B.foot[1], A.foot[2] - B.foot[2]) > 2 ? 5 * Math.sin(Math.PI * feet) : 0; o[j] = {light: mixed(A.light, B.light, hips), foot: mixed(A.foot, B.foot, feet).map((v, i) => i === 2 ? v - up : v), toes: mixed(A.toes, B.toes, feet), way: A.way.map((p, i) => mixed(p, B.way[i], [hips, hips, (hips + feet) / 2, feet, feet][i]).map((v, m) => m === 1 ? v - up * [0, 0, .5, 1, 1][i] : v))} }
  if (known.size > 400) known.clear(); known.set(name, o); return o
}
const legs = (s, {L, R, edge}) => { for (const j of [R, L]) shank(s, ...j.foot, j.toes); for (const [i, j] of [R, L].entries()) leg(s, j.way, j.light, 0, edge < -3.6 ? null : edge, 5 + i) }
// Everything above the belt leans round one point just under it: where something comes to that was at x, y (from the ground)
export const rolls = (deg = 0) => { const a = deg * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); return (x, y) => { const k = Math.max(0, Math.min(1, (-60 - y) / 16)), v = y + 66; return [x + k * (x * c - v * n - x), y + k * (x * n + v * c - v)] } }
const loads = (s, {chest, hips, twist, wide, dip, knee, open, roll}) => {
  const lean = rolls(roll)
  const {poly, line, dot} = Sheet.prototype, way = ([x0, y]) => { const deep = between(ROUND, y), w = between([[-112, twist[0]], [-74, twist[1]]], y), u = Math.max(-1, Math.min(1, x0 / deep)), x = x0 * Math.cos(w) - DEEP * deep * Math.sqrt(1 - u * u) * Math.sin(w), aside = Math.sign(x0) * open[x0 < 0 ? 0 : 1] * between([[-64, 0], [-42, 1], [-8, .8]], y) * (1 - Math.max(0, Math.min(1, (Math.abs(x0) - 24) / 18))) * Math.min(1, Math.abs(x0) / 8), side = Math.min(1, Math.abs(x) / 24), j = x < 0 ? 0 : 1, low = between([[-66, 0], [-8, 1]], y)
    const [rx, ry] = lean(x, y), X = rx - x, Y = ry - y
    return [X + x + aside + between([[-112, chest[0]], [-74, hips[0]], [-50, hips[0] * .9], [-8, hips[0] * .5]], y) + wide[j] * side * low + (x * knee[0] > 6 ? knee[0] * knee[1] * side * between([[-62, 0], [-40, 1], [-30, .8], [-10, 0]], y) : 0), Y + y + between([[-112, chest[1]], [-74, hips[1]], [-34, hips[1] * .3], [-10, 0]], y) + dip[j] * side * low] }
  const on = () => { s.poly = (p, ...a) => poly.call(s, p.map(way), ...a); s.line = (p, ...a) => line.call(s, p.map(way), ...a); s.dot = (x, y, ...a) => dot.call(s, ...way([x, y]), ...a) }; on()
  return (hem, cloth, plain) => { if (plain) { delete s.poly; delete s.line; delete s.dot } else on() }
}
// shut: how far the coat has fallen shut in front, from the belt down. empty: only the coat, nobody in it. sinks: how far his chest has gone back into the dark in there
const MEET = {l: 3, r: -.6}, SEWN = [M.coat, M.gold]
export function figure({breath: b = 0, hem: blow = 0, drop = 0, bend = 0, sway = 0, tails = 0, turn = 0, stir = null, legs: step = null, lean = 0, shut = 0, empty = false, sinks = 0, mid = 0, stance = null} = {}) {
  const how = stance && standing(stance)
  const s = how ? new Sheet(156, 140, 78, 122) : new Sheet(132, 128, 66, 122), cloth = how ? loads(s, how) : turn ? aside(s, mid ? evens(mid, turned(turn, stir, lean)) : turned(turn, stir, lean)) : bend || sway || tails ? bent(s, bend, sway, tails) : () => {}, up = p => p.map(([x, y]) => [x, y < -82 ? y - b : y]), W = blow, wind = p => p.map(([x, y]) => (y > -30 && W ? [x + Math.sign(x) * W * (y + 30) / 24, y - Math.abs(W) * .5 * (y + 30) / 24] : [x, y]))
  // the coat's inside, behind his legs: dark red, not a hole
  cloth(false, true)
  const L = how?.flies || 0          // the back of the coat flies up behind him: one sees between his legs
  if (!empty) s.poly(wind([[-26, -66], [26, -66], [32, -40], [36, -14 - L * .5], ...(how ? [...ragged([36, -10 - L * .5], [0, -10 - L], 5, 4, 0, 3), ...ragged([0, -10 - L], [-34, -10 - L * .7], 4, 4, 0, 5)] : ragged([36, -10], [-34, -10], 9, 4, 0, 3)), [-34, -11 - L * .7], [-30, -40]]), M.lining, {flat: true, lift: -2.4, tone: (x, y) => (Math.abs(((x + 60) * .9 + y * .1) % 9 - 4) < 1.3 ? -1.2 : 0)})
  if (turn && mid < 1) { cloth(0, 0, true); const lie = p => p.map(([x, y]) => [x - (y < -40 ? lean * Math.min(1, (-40 - y) / 66) : 0), y]); s.poly(lie([[far(turn, -108) - 3, -108], [far(turn, -99), -99], [far(turn, -86), -86], [far(turn, -73) - 1, -73], [far(turn, -60), -60], [far(turn, -40) + (stir ? stir[2] * .4 : 0), -40], [far(turn, -9) + (stir ? stir[2] : 0), -9], ...ragged([far(turn, -9) + (stir ? stir[2] : 0), -9], [4, -8], 5, 4.6, 0, 8), [4, -8], [6, -60], [8, -108]]), M.coat, {puff: 6, lift: -.9}) }
  if (empty) {} else if (how) { cloth(0, 0, true); legs(s, how); cloth(false) } else if (step) { cloth(0, 0, true); step(s); cloth(false) } else { cloth(false); bones(s, -13, -14, 1, [[-10, .6], [-4, 3.6], [3, 4], [9, 1]]); bones(s, 19, 21, 3, [[-9, 2], [-2, 4.6], [5, 4], [11, .6]])
  leg(s, [[-7.6, -62, 9.4], [-10.6, -47, 9.2], [-12.6, -34, 8], [-13, -26, 6.8], [-13, -17, 7]], 1.5); leg(s, [[7.6, -62, 9.4], [13, -47, 9.8], [18, -35, 9], [18.6, -26, 7], [18.8, -16, 7]], 2.6) }
  cloth(true)
  // chest and belly: the black planes we know, going on down to where the legs part
  if (!empty) { const lay = (p, m, o) => (sinks < 1 ? s.poly(p, m, {...o, lift: (o.lift || 0) - 5 * sinks}) : 0); if (sinks >= 1) s.poly(up([[-16, -112], [16, -112], [14, -92], [11, -76], [12, -62], [6, -54], [0, -49], [-6, -54], [-12, -62], [-11, -76], [-14, -92]]), M.dark, {flat: true, lift: -3})
  lay(up([[-16, -112], [16, -112], [14, -92], [11, -76], [12, -62], [6, -54], [0, -49], [-6, -54], [-12, -62], [-11, -76], [-14, -92]]), M.pelt, {flat: true, lift: -1.4})
  lay(up([[-13, -106], [-1, -104], [-1, -93], [-5, -89], [-10, -90], [-13, -96]]), M.pelt, {flat: true, lift: 1.7}); lay(up([[1, -104], [13, -106], [13, -96], [10, -90], [5, -89], [1, -93]]), M.pelt, {flat: true, lift: 0})
  lay(up([[-9, -87], [-1, -87], [-1, -75], [-8, -75]]), M.pelt, {flat: true, lift: 1.2}); lay(up([[1, -87], [8.6, -87], [8, -75], [1, -75]]), M.pelt, {flat: true, lift: -.4}); lay([[-9, -67], [-1, -66], [-1, -56], [-5, -58]], M.pelt, {flat: true, lift: 1.2}); lay([[1, -66], [9, -66], [5, -58], [1, -55]], M.pelt, {flat: true, lift: -.2})
  if (sinks < 1) s.line(up([[0, -106], [0, -75]]), 1, M.pelt, {lift: -5}); if (sinks < 1) s.line([[0, -66], [0, -50], [2, -42]], 1, M.pelt, {lift: -5}) }
  for (const side of ["l", "r"]) { const d = side === "l" ? -1 : 1, meets = x => lerp(x, MEET[side], shut), open = shut ? OPEN[side].map(([x, y], i) => [i ? meets(x) : x, y]) : OPEN[side], outer = OUTER[side], hem = shut ? (d < 0 ? ragged([-46, -9], [meets(-21), -8], 6, 5, .3, 4) : ragged([51.6, -8], [meets(30.6), -7], 5, 5, -.3, 6)) : HEM[side]
    s.group(() => {
      s.poly(wind(up([[d * 14, -112], ...(d > 0 && drop ? [[20, -112 + drop * .4], [28, -112 + drop * 1.1], [40, -108 + drop * 1.3]] : [[d * 27, -112], [d * 40, -108]]), ...outer, ...hem, ...[...open].reverse(), [d * 12, -92], [d * 15, -102]])), M.coat, {puff: 9})
      // gathered at the belt, and from there it falls
      const F = d < 0 ? [[[[-24, -67], [-31, -50], [-37, -28], [-41, -8]], 2.6], [[[-19, -67], [-24, -48], [-29, -26], [-33, -7]], 2.8], [[[-13.6, -67], [-17.6, -48], [-22, -26], [-25.6, -7]], 2.2]] : [[[[25, -65], [32, -50], [38, -28], [43, -7]], 2.6], [[[19.6, -65], [28, -48], [34, -28], [37.6, -6]], 2.4], [[[13, -65], [20.6, -53], [27, -42]], 1.8]]
      for (const [way, w] of turn > .5 && d < 0 ? F.slice(1, 2) : F) fall(s, wind(way), w, d)          // seen from the side there's only room for one
      for (const [x, l] of [[27, 8], [22.6, 6], [18, 7], [14, 5]]) s.line([[d * x, BELT[0] - 1], [d * (x + 1.4), BELT[0] - 1 - l]], 1, M.coat, {lift: -1.6})          // and above it the same cloth is drawn together
      if (how ? how.knee[0] === d : d > 0) s.poly([[21, -46], [27, -40], [30.6, -34], [30, -28], [28.6, -31], [25.6, -38]].map(([x, y]) => [d * x, y]), M.coat, {flat: true, lift: 1.4})          // the knee is under here
      s.line(wind(open), 1.5, M.gold, {tone: (x, y) => (Math.round(y) % 4 === 0 ? -1.2 : 0)}); const [h0, h1] = d < 0 ? [[-47, -11.6], [meets(-21), -10.6]] : [[48.6, -10.6], [meets(30.6), -9.6]]; s.line(wind([h0, h1]), 1, M.gold, {lift: -.5})
      if (!(turn > .5 && d < 0)) for (const p of d < 0 ? [[[-43, -15], [-42, -24], [-39, -28], [-38, -36]], [[-36, -14], [-35, -20]]] : [[[44.6, -14], [43.6, -23], [40.6, -27], [39.6, -35]], [[37.6, -13], [37, -19]]]) s.line(wind(p), 1, M.gold, {lift: -.3})
    })
  }
  if (turn) seam(s, 1)
  if (shut > .8) for (let y = -62; y < -3; y++) for (let x = -8; x < 9; x++) { const i = ((y + s.oy) * s.w + x + s.ox) * 4, d = s.data; if (d[i] === M.rim && SEWN.includes(d[i - 4]) && SEWN.includes(d[i + 4])) s.put(x + s.ox, y + s.oy, M.coat, 0, 0, -3) }          // one side lies over the other now: a shadow, no light edge
  // the belt lies round all of it, a little lower on the side of the free leg; its clasp as we know it
  const level = (BELT[0] + BELT[1]) / 2, at = x => lerp(lerp(BELT[0], level, mid), lerp(BELT[1], level, mid), (x + 29) / 58); s.group(() => { s.poly([[-29, at(-29)], [0, at(0) + 1], [29, at(29)], [29, at(29) + 4.6], [0, at(0) + 5.8], [-29, at(-29) + 4.6]], M.dark, {flat: true, lift: 1}); s.line([[-29, at(-29) + .6], [0, at(0) + 1.6], [29, at(29) + .6]], 1, M.gold, {lift: -1.6}); s.line([[-29, at(-29) + 4], [0, at(0) + 5], [29, at(29) + 4]], 1, M.gold, {lift: -2.4}) }, M.dark, 0)
  { const x = -6 * (1 - mid), y = at(x) + .6; s.group(() => { s.poly([[x - 3.4, y], [x + 3.4, y], [x + 3.4, y + 7], [x - 3.4, y + 7]], M.gold, {puff: 1.6, lift: -.4}); s.poly([[x - 1.4, y + 2], [x + 1.4, y + 2], [x + 1.4, y + 5], [x - 1.4, y + 5]], M.dark, {flat: true}) }, M.dark, 0) }          // a little aside: his hand is over the middle
  if (turn) { cloth(0, 0, true); const e = far(turn, -72) - 2 - lean * .5, x0 = turned(turn, null, lean)(29, BELT[1])[0]
    s.poly([[x0 - 1, BELT[1] - .2], [e, BELT[1] - 1.4], [e, BELT[1] + 3], [x0 - 1, BELT[1] + 4.6]], M.dark, {flat: true, lift: .4}); s.line([[x0 - 1, BELT[1] + .6], [e, BELT[1] - .6]], 1, M.gold, {lift: -2}); s.line([[x0 - 1, BELT[1] + 4], [e, BELT[1] + 2.6]], 1, M.gold, {lift: -2.8}); cloth(true) }
  // the lapels: the coat's lining turned over, from the neck to the belt; their gold edge is the one that runs down to the hem
  for (const d of [-1, 1]) { const g = p => up(d < 0 ? mirror(p) : p), notch = d < 0 ? -90 : -91.5
    s.line(g([[29.4, -107], [27, notch + 1], [22, notch + 3], [23, notch + 6], [11, -74.6]]), 1.4, M.coat, {lift: -3}); s.poly(g([[13, -112], [24, -112], [28.6, -108], [26, notch], [20.6, notch + 2.4], [22, notch + 5], [9.4, -75], [7.4, -75], [11, -88], [14, -100]]), M.lining, {puff: 5, lift: 1, tilt: [d * .1, -.1]})
    s.line(g([[28.6, -108], [26, notch], [20.6, notch + 2.4], [22, notch + 5], [9.4, -75]]), 1.4, M.gold, {tone: (x, y) => (Math.round(y) % 5 === 0 ? -1.2 : 0)}); s.line(g([[13.6, -104], [11, -88], [8, -75.4]]), 1, M.lining, {lift: -2.4}) }
  return s
}

// The same coat from behind, turned by a so that he looks to the left of the picture: the shoulder on the left is nearer to us, his backbone is on the right
export function behind({breath: b = 0, turn = .8, stir = [0, 0, 0]} = {}) {
  const s = new Sheet(132, 128, 66, 122), way = turned(turn, [stir[2], stir[1], stir[0]]), on = aside(s, (x, y) => { const [u, v] = way(-x, y); return [-u, v] }), up = p => p.map(([x, y]) => [x, y < -82 ? y - b : y]), L = OUTER.l, R = OUTER.r.map(([x, y]) => [x * .96, y])
  on(0, 0, true); for (const [x, y] of [[-9, 0], [12, 3]]) s.group(() => { s.line([[x + 2, -18], [x + 3, y - 8], [x, y - 3]], [4.6, 3.8, 4.6], M.claw, {lift: -1, tone: (p, q) => (q % 3 === 0 ? -1.4 : 0)}); for (const [p, q] of [[-9, -2.4], [-7, .8], [-1, 1.6], [7, 1]]) { s.line([[x, y - 4], [x + p * .6, y - 3], [x + p, y + q - 1.6]], [3.2, 2.6, 2], M.claw, {lift: -.6}); s.line([[x + p, y + q - 1.6], [x + p * 1.25, y + q + .8]], [2, 1], M.nose, {lift: 1.4}) } }, M.rim, -1.8)
  // his chest and the front of the coat go on beyond the shoulder, away from us
  s.poly(up([[-far(turn, -106) + 5, -107], [-far(turn, -99), -98], [-far(turn, -86), -86], [-far(turn, -73), -73], [-far(turn, -60), -60], [-far(turn, -40), -40], [-far(turn, -9) + stir[0], -10], ...ragged([-far(turn, -9) + stir[0], -10], [4, -9], 6, 4.4, 0, 12), [4, -9], [6, -60], [8, -108]]), M.coat, {puff: 6, lift: -1.4})
  on(0, 0, false)
  s.group(() => {
    s.poly(up([[14, -112], [27, -112], [40, -108], ...R, ...[...HEM.r].slice(0, -1), ...ragged([30, -7], [-22, -8], 8, 4.8, 0, 11), ...HEM.l.slice(0, -1).reverse(), ...[...L].reverse(), [-40, -108], [-27, -112], [-14, -112]]), M.coat, {puff: 9})
    // two shoulder blades under the cloth, and between them it hangs in a hollow; at the belt it's drawn together
    s.poly(up([[-30, -104], [-12, -104], [-6, -96], [-9, -86], [-20, -83], [-31, -90]]), M.coat, {flat: true, lift: .8}); s.poly(up([[10, -103], [26, -103], [30, -92], [20, -86], [9, -89], [6, -96]]), M.coat, {flat: true, lift: .3})
    s.poly(up([[-31, -89], [-20, -81.6], [-8, -85], [-18, -79.6]]), M.coat, {flat: true, lift: -1.9}); s.poly(up([[8, -87], [19, -84], [29, -90], [20, -81]]), M.coat, {flat: true, lift: -1.9}); s.line(up([[0, -110], [1, -96], [0, -75]]), 1.2, M.coat, {lift: -2.6}); s.line(up([[-1.4, -108], [-.4, -96], [-1.4, -76]]), 1, M.coat, {lift: .9})
    for (const [x, l] of [[-24, 7], [-17, 6], [-10, 5], [9, 5], [16, 7], [23, 6]]) s.line([[x, -74.6], [x * 1.05, -74.6 - l]], 1, M.coat, {lift: -1.7})
    for (const [way, w, d] of [[[[-24, -67], [-31, -50], [-37, -28], [-41, -8]], 2.6, -1], [[[-16, -67], [-21, -48], [-26, -26], [-29, -7]], 2.6, -1], [[[-8, -67], [-10, -48], [-13, -28], [-15, -8]], 2.2, -1], [[[9, -67], [12, -48], [15, -28], [18, -8]], 2.2, 1], [[[17, -67], [23, -48], [29, -26], [33, -7]], 2.6, 1], [[[25, -65], [32, -50], [38, -28], [43, -7]], 2.6, 1]]) fall(s, way, w, d)
    // open at the back from the knees down, with a gold edge
    s.poly([[-.6, -46], [3.4, -26], [6, -7], [-5, -7], [-3.4, -26]], M.lining, {flat: true, lift: -2.6}); s.line([[-.6, -46], [-3.4, -26], [-5.4, -8]], 1.3, M.gold, {lift: -.6}); s.line([[.4, -46], [3.4, -26], [6, -8]], 1, M.gold, {lift: -1.6}); s.line([[-46, -11], [-6, -10.4]], 1, M.gold, {lift: -.5}); s.line([[6.6, -10.4], [48, -10]], 1, M.gold, {lift: -.8})
    for (const d of [-1, 1]) { s.line([[d * 10, -14], [d * 10, -22], [d * 13, -26], [d * 13, -34]], 1, M.gold, {lift: -.4}); s.line([[d * 17, -13.6], [d * 17, -19]], 1, M.gold, {lift: -.4}) }
  })
  seam(s, -1); s.group(() => { s.poly([[-30, -74], [0, -72.6], [30, -73], [30, -68.4], [0, -68], [-30, -69.4]], M.dark, {flat: true, lift: .8}); s.line([[-30, -73.4], [0, -72], [30, -72.4]], 1, M.gold, {lift: -1.6}); s.line([[-30, -70], [0, -68.6], [30, -69]], 1, M.gold, {lift: -2.4}) }, M.dark, 0)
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

// stretched towards us, in the middle of a blow: from the shoulder to the cuff there's only a short way to see, the elbow stands out at its side
export function comes([ex, ey], [wx, wy], b = 0) {
  const f = unit(wx - ex, wy - ey), o = [f[1], -f[0]], at = (p, d, k, e = [0, 0], j = 0) => [p[0] + d[0] * k + e[0] * j, p[1] + d[1] * k + e[1] * j], E = [ex, ey], W = [wx, wy], bend = [(wx - o[0] * 7 + 31) / 2, (wy - o[1] * 7 - 66 - b) / 2]
  return {bend, f, o, E, W, at, all: [...CAP.map(([x, y]) => [x, y - b]), at(E, o, 8, f, -5), at(E, o, 8.6, f, 1), at(E, o, 7.8, f, 7), at(W, o, 6.4, f, -4), at(W, o, 6), at(W, o, -6), at(W, o, -6.6, f, -5), bend, ...PIT.map(([x, y]) => [x, y - b])]}
}

// bent in a blow: the elbow is thrown out to the side and the forearm comes back from it before the upper arm, so one sees both of them, one over the other
export function folds([ex, ey], [wx, wy], b = 0) {
  const S = [41, -75.6 - b], u = unit(ex - S[0], ey - S[1]), n = [u[1], -u[0]], f = unit(wx - ex, wy - ey), o = [f[1], -f[0]], at = (p, d, k, e = [0, 0], j = 0) => [p[0] + d[0] * k + e[0] * j, p[1] + d[1] * k + e[1] * j], E = [ex, ey], W = [wx, wy]
  return {bend: [31, -66 - b], u, n, f, o, E, W, at, all: [...CAP.map(([x, y]) => [x, y - b]), at(S, n, 9.6, u, 8), at(E, n, 8.4, u, -4), at(E, n, 7, u, 2.6), at(E, u, 7.4, n, 2), at(E, u, 7, n, -3.4), at(E, n, -8, u, 1), at(E, n, -8, u, -6), at(S, n, -7.4, u, 9), ...PIT.map(([x, y]) => [x, y - b])],
    fore: [at(E, o, 5.4, f, -5.4), at(E, o, 8, f, 0), at(E, o, 8.4, f, 8), at(W, o, 6.8, f, -7), at(W, o, 6), at(W, o, -6), at(W, o, -6.8, f, -6), at(E, o, -8.4, f, 9), at(E, o, -8, f, 1), at(E, o, -5, f, -5.6), at(E, f, -7.4)]}
}

// One sleeve as a picture. The hand and its cuff come later, they lie in front of what he holds
// front: only what lies before the end of the book
// deg: the whole arm swings from the shoulder
// kind "tuck": his hand is on his back. Then one sees the upper arm down to the elbow, and part "fore" is the forearm, which goes in behind his waist: it's laid down before his body is
export function sleeved({kind, elbow, wrist, b = 0, front = false, deg = 0, part = "all", tail = 0, tall = 0}) {          // tail: so many turns of the ring's creature lie round it (winds.js). tall: so much more room above his shoulder, for an arm that goes over his head
  const over = wrist[0] < 10 ? 60 : 0, s = new Sheet(Math.max(100, Math.round(elbow[0]) + 14) + over, 84 + tall, 2 + over, 102 + tall).turn(41, -78, deg), k = ({reach, leans, comes, folds, tuck: folds}[kind] || hangs)(elbow, wrist, b), wedge = (p, q, w, l = -1.8) => { const d = unit(q[0] - p[0], q[1] - p[1]), n = [-d[1], d[0]]; s.poly([[p[0] + n[0] * w, p[1] + n[1] * w], q, [p[0] - n[0] * w, p[1] - n[1] * w]], M.coat, {flat: true, lift: l}) }
  if (part === "fore") { s.group(() => { s.poly(k.fore, M.coat, {puff: 7, lift: -1.2}); for (const [i, j, g, h] of [[-7, 2, 3, 13], [6, -1, 2, 11]]) wedge(k.at(k.E, k.o, i, k.f, g), k.at(k.E, k.o, j, k.f, h), 1.2) }); return s }
  s.group(() => {
    s.poly(k.all, M.coat, {puff: 8})
    for (const [q, w] of [[[43, -80 - b], 1.1], [[46, -73 - b], 1.1], [[45, -66 - b], 1]]) wedge([31, -69 - b], q, w)          // it hangs from the shoulder and pulls under the arm
        if (kind === "reach") { for (const [dx, dy] of [[-9.6, 1], [-7.4, 6.6], [-1.6, 9.4]]) wedge(k.bend, [k.bend[0] + dx, k.bend[1] + dy], 1.1); wedge(k.at(k.W, k.low, 3, k.f, -7), k.at(k.E, k.low, 7, k.f, 2), 1.2); s.line([k.at(k.E, k.low, 8.6, k.f, 9), k.at(k.E, k.low, 8.8, k.f, 2), k.at(k.E, k.u, 7, k.n, -3)], 1, M.coat, {lift: -2.4}) }
    else if (kind === "leans") { for (const [dx, dy] of [[8, -4], [9, 1], [7, 5]]) wedge(k.bend, [k.bend[0] + dx, k.bend[1] + dy], 1.1); wedge(k.at(k.W, k.o, -6, k.f, -8), k.at(k.W, k.o, 3, k.f, -11), 1); s.line([k.at(k.E, k.n, 6.6, k.u, -6), k.at(k.E, k.o, 7), k.at(k.E, k.o, 6.4, k.f, 7)], 1, M.coat, {lift: 1.4}) }
    else if (kind === "folds") {}
    else if (kind === "tuck") { for (const [i, j, g, h] of [[-7, 0, -3, -12], [-6, 3, -1, -7], [6, 0, -4, -14]]) wedge(k.at(k.E, k.n, i, k.u, g), k.at(k.E, k.n, j, k.u, h), 1.2); s.line([k.at(k.S || [41, -75.6 - b], k.n, 8, k.u, 10), k.at(k.E, k.n, 6.6, k.u, -5)], 1, M.coat, {lift: 1.4}) }
    else if (kind === "comes") { for (const [i, j] of [[-7, .6], [-3, 3], [2, 6]]) wedge(k.at(k.W, k.o, i * .7, k.f, -1), k.at(k.E, k.o, j, k.f, -3), 1.2, -1.9); s.line([k.at(k.E, k.o, 7.4, k.f, -4), k.at(k.E, k.o, 7.6, k.f, 3), k.at(k.W, k.o, 5.4, k.f, -5)], 1, M.coat, {lift: 1.4}); wedge(k.bend, [k.bend[0] + 7, k.bend[1] - 3], 1.1) }
    else {
      const {g, w} = k; for (const [p, q, z] of [[g(8, 0), g(-3, -3.4), 1.3], [g(-9, 1), g(3, 3), 1.2], [g(7, -5), g(-1, -8), 1], [w(7, -5.6), w(-4, -7.6), 1], [w(-7, -5), w(1, -5.8), .9]]) wedge(p, q, z)          // pushed together above the cuff
      s.line([[50, -70 - b], g(5, -11), g(6.6, -4)], 1, M.coat, {lift: 1.2}); s.line([g(6.4, 3), g(1, 2.6), g(-5, 0)], 1, M.coat, {lift: 1.2})
    }
    s.line([[30, (kind === "reach" ? -88 : -84) - b], [32.6, -81 - b], [31.6, -74 - b], [31, -67 - b]], 1, M.coat, {lift: -2})
  })
  if (k.fore && kind !== "tuck") s.group(() => { s.poly(k.fore, M.coat, {puff: 7}); for (const [i, j, g, h] of [[-7, 2, 3, 13], [-1, -7, 1, 10], [6, -1, 2, 11]]) wedge(k.at(k.E, k.o, i, k.f, g), k.at(k.E, k.o, j, k.f, h), 1.2); for (const [i, j] of [[-6, -2], [3, 6]]) wedge(k.at(k.W, k.o, i, k.f, -2), k.at(k.W, k.o, j, k.f, -9), 1); s.line([k.at(k.E, k.o, 6.6, k.f, 3), k.at(k.W, k.o, 5.2, k.f, -5)], 1, M.coat, {lift: 1.4}) })          // pushed together in the crook of the arm, drawn straight again towards the cuff
  const clean = k.fore ? -78 : -66, ribs = kind === "reach" && elbow[1] < -60 ? 53 : 0          // clean: down to there the sleeve grows out of the coat, no edge. ribs: an arm held up lies before his ribs, its lower edge there is a shadow and no light
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const X = (x - s.ox + .5) / s.z, Y = (y - s.oy + .5) / s.z, i = (y * s.w + x) * 4; if (s.data[i] === M.rim && (X < 33 && Y < clean - b || X < ribs && Y > -72 - b || Y < k.bend[1] - 1 && Y > -72 - b && X < 41)) s.data[i + 3] ? X < 33 && Y < clean - b ? s.data.fill(0, i, i + 4) : s.put(x, y, M.coat, 0, 0, -3) : 0; }
  if (tail) winds(s, elbow, wrist, tail)
  if (front) for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (y - s.oy < -73 * s.z) s.data.fill(0, (y * s.w + x) * 4, (y * s.w + x) * 4 + 4)
  return s
}
