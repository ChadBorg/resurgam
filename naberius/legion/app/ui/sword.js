// What the ring turns into when somebody wants to see another device's screen: a sword. The creature once more, and this time it ends long and black and alive.
// Its bones have locked into each other like the pieces of a puzzle: that's the blade. Its open mouth holds the crystal and is the guard, its wings lie folded and are the two arms of the guard, one bent up to the blade, one down to his hand. Its neck wound round with red sinew is the grip, its feet hold the weight at the end.
// It's drawn after real ones: slender, the blade narrower the whole way and sharp only in its last tenth. As long as it hasn't bitten into the stone it is black and still, its eyes shut. Then the wings snap open, and the blood climbs up the blade, joint by joint and sign by sign.
// Everything here is measured from the middle of his fist: x along the blade, plus towards the point, y across it. Then it's turned to where he holds it (aim: degrees, 90 is straight up, 0 outwards). The whole arm is drawn turned over in the picture, as in naberius.js.
import {MAT as M, Sheet, smooth} from "./paint.js"
import {arm, hand, solid} from "./naberius.js"
const R = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k, ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k)), two = (a, b, k) => a.map((v, i) => mix(v, b[i], k))
const along = (list, t) => { for (let i = 1; i < list.length; i++) if (t <= list[i][0]) { const [a, v] = list[i - 1], [b, w] = list[i]; return mix(v, w, (t - a) / (b - a)) } return list.at(-1)[1] }
export const turned = ([x, y], aim) => { const a = -aim * R, c = Math.cos(a), n = Math.sin(a); return [x * c - y * n, x * n + y * c] }
export const ROOT = 29, LONG = 72, GEM = 21          // where the blade comes out of its head, how long it is, and where the stone sits: the point is 101 from his fist, more doesn't fit under the ceiling
const HALF = [[0, 4.2], [.25, 3.8], [.5, 3.3], [.8, 2.5], [.88, 2], [.95, 1.1], [1, .2]], JOINTS = [.18, .35, .51, .66, .79], CELLS = [0, ...JOINTS, 1], BONES = CELLS.length - 1
// The signs, along the blade: strokes with sickles, forks and hooks, no crosses among them. [in which bone, its strokes]
const SIGNS = [[0, [[[-3.4, 0], [1, 0]], [[1, -2], [2.8, -1.4], [3.4, 0], [2.8, 1.4], [1, 2]], [[-3.4, -1.6], [-1.8, 0], [-3.4, 1.6]]]], [2, [[[-3, -2], [0, 0], [-3, 2]], [[0, 0], [3.4, 0]]]], [4, [[[-2.6, 0], [0, -1.6], [2.6, 0], [0, 1.6], [-2.6, 0]]]]]
// One wing, its points from the shoulder round and back. up, down: folded along its arm, up to the blade or down to the hand; open: thrown wide
const WING = {up: [[17.6, 4], [16.6, 8], [16.8, 11.4], [18.6, 14.6], [21.4, 16.6], [28, 18], [23.4, 19.4], [18.8, 18.8], [15, 16.8], [12.6, 13.6], [11.8, 10.4], [11.8, 7], [12, 4]],
  down: [[21.6, 4], [21.8, 7], [21.6, 10.4], [20.4, 13.8], [18, 16.6], [15, 18], [6.4, 18], [11, 16.2], [14.4, 13.8], [15.8, 11], [16, 8], [15.8, 6], [15.6, 4]],
  open: [[23, 4], [25.6, 9], [28, 15], [29, 19.4], [37, 21.4], [29.4, 23], [24.6, 28.4], [13.4, 35], [17, 28.4], [8.4, 26], [14.4, 20.6], [6.6, 15], [14, 5]]}
// The stone at this size: eight sides and a table, each facet its own red, brightest where the candles are. crack: 0 to 3 lines of light in it
const stone = (s, sun, lit, crack) => { const G = ([x, y]) => [GEM + x, y * sun + .3], m = lit > .4 ? M.ember : M.eye, w = lit > .4 ? -.4 : 0, f = (p, l) => s.poly(p.map(G), m, {flat: true, lift: l - w})
  s.poly([[6.4, -2], [6.4, 2], [2.8, 5.4], [-2.8, 5.4], [-6.4, 2], [-6.4, -2], [-2.8, -5.4], [2.8, -5.4]].map(G), M.ink, {flat: true})
  f([[5.4, 0], [5.4, 1.6], [2.4, 4.5], [0, 4.5], [0, 0]], .6); f([[0, 0], [0, 4.5], [-2.4, 4.5], [-5.4, 1.6], [-5.4, 0]], -.6); f([[5.4, 0], [5.4, -1.6], [2.4, -4.5], [0, -4.5], [0, 0]], -1.4); f([[0, 0], [0, -4.5], [-2.4, -4.5], [-5.4, -1.6], [-5.4, 0]], -3)
  f([[3, 0], [0, 2.2], [-3, 0], [0, -2.2]], .2); s.line([[3.4, 1.8], [1.6, 3]].map(G), 1, m, {lift: 2.6})
  for (const [i, c] of [[[0, 0], [2, -1.4], [5, -.8]], [[0, 0], [-1.6, 1.6], [-1.4, 4]], [[0, 0], [-2.4, -1.4], [-5, -.6]]].entries()) if (crack > i) s.line(c.map(G), 1, M.ember, {lift: 1 + lit}) }
export const point = (F, aim) => { const [x, y] = turned([ROOT + LONG, 0], aim); return [F[0] + x, F[1] + y] }
// bones: how many of its bones sit locked; the part behind the dot is the way of the next one: it climbs up the edge from the mouth, on a red sinew, now on the left and now on the right, turns over the top and snaps down, its notch on the tooth of the one below. fresh: how long ago the last one locked, in moments: the joint still glows
// wings: how far they are thrown open, 0 folded. out: how far they've been drawn out of its body at all. blood: how far it has climbed, 0 none, 1 up to the point; heat: how it glows there. bite: 0 its mouth stands open round the stone, 1 its fangs are in it. crack: the cracks in the stone, 0 to 3. eyes: 0 shut
export function draw(on, F, aim, {bones = 99, fresh = 9, wings = [0, 0], out = [1, 1], blood = 0, heat = 0, bite = 0, crack = 0, eyes = 0, lit = 0, thin = 1, short = 1} = {}) {
  const s = new Sheet(on.w, on.h, on.ox, on.oy), L = LONG, sun = .8 * Math.sin(aim * R) + .6 * Math.cos(aim * R) < 0 ? -1 : 1; s.turn(0, 0, -aim, 1, ...F)          // sun: which edge has the light of the candles. They stand low and on the left in the picture; the other edge stays cool and dark
  const X = t => ROOT + L * t, half = (t, d) => { const T = Math.min(1, Math.max(0, t + d * .012)); let i = 0; while (i < BONES - 1 && T >= CELLS[i + 1]) i++; const u = (T - CELLS[i]) / (CELLS[i + 1] - CELLS[i]), w = along(HALF, T) * thin; return i === BONES - 1 ? w : w + .55 * (Math.pow(Math.abs(2 * u - 1), 2) - .5) * (u > .5 ? 1.2 : .5) }          // each bone is broad at its ends and thin in the middle, and the two edges never step in at the same height
  const N = 150, ts = Array.from({length: N + 1}, (_, i) => i / N), sits = Math.min(BONES, Math.floor(bones + 1e-6)), q = sits < BONES ? bones - sits : 0, end = CELLS[sits], side = sits % 2 ? 1 : -1, leg = (a, b) => ease((q - a) / (b - a))
  const far = L * end + 8, way = [mix(mix(-far, 7, leg(0, .5)), 0, leg(.74, 1)), side * mix(7.4, 0, leg(.42, .74)), side * mix(mix(-14, 38, leg(.2, .56)), 0, leg(.54, .78))]; let off = false          // where the bone on its way is just now: along, across, and how far it's turned round the middle of its root
  const P = (t, v) => { const p = [X(t), v + .3]; if (!off) return p; const a = way[2] * R, c = Math.cos(a), n = Math.sin(a), u = p[0] - X(end), w = p[1]; return [X(end) + way[0] + u * c - w * n, way[1] + u * n + w * c] }
  const size = i => [mix(5, 3, i / 4) / L, mix(1.8, 1.1, i / 4)], tooth = (i, d) => { const [k, w] = size(i), t = CELLS[i + 1]; return [P(t, d * w * .8), P(t + k * .55, d * w * .75), P(t + k * .7, d * w * 1.3), P(t + k, d * w), P(t + k, 0)] }
  const bone = i => { const [a, b] = [CELLS[i], CELLS[i + 1]], last = i === BONES - 1, e = ts.filter(t => t > a && t < b), low = 1.2 / L, body = d => [...(off && i ? tooth(i - 1, d).reverse() : [P(a, 0)]), P(a, d * half(a + .001, d)), ...e.map(t => P(t, d * half(t, d))), P(b - (last ? 0 : low), d * half(b - .001, d)), ...(last ? [] : tooth(i, d))]
    s.poly(body(-sun), M.pelt, {flat: true, lift: i % 2 ? -1.6 : -3}); s.poly(body(sun), M.pelt, {flat: true, lift: i % 2 ? 2 : 4}) }          // black; one half in the light, the other dark, and no two bones quite alike
  const edges = (a, b) => { const e = ts.filter(t => t >= a && t < b && t < .97); if (e.length > 1) { s.line(e.map(t => P(t, -sun * (half(t, -sun) + .5))), 1, M.batRim, {lift: -3.2}); s.line(e.map(t => P(t, sun * (half(t, sun) + .5))), 1, M.batRim, {lift: 1.5}) } }
  const ridge = (a, b) => { const p = ts.filter(t => t > Math.max(.05, a) && t < Math.min(.92, b)).map(t => P(t, 0)); if (p.length > 1) s.line(p, 1, M.batRim, {tone: (x, y, u) => (u % 50 < 24 ? -3.4 : -5)}) }, tip = i => { if (i === BONES - 1) s.line([P(.98, 0), P(1.015, 0)], 1, M.batRim, {lift: 1.4}) }
  if (sits) { s.group(() => { for (let i = sits - 1; i >= 0; i--) bone(i) }, M.batRim, -1); edges(0, end); ridge(0, end); tip(sits - 1) }          // from the point down, so that each bone's tooth lies over the next one
  if (q > .01) {          // the one on its way, and the sinews that pull it: a long one out of the mouth as long as it climbs, two short ones across the gap when it hangs over its place
    const pull = (a, b, sag) => s.line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag], b], 1, M.eye, {lift: -.4}); off = true; const foot = d => P(end + .004, d * 2); if (q < .6) pull([20, side * 6], foot(0), side * 3 * (1 - q)); else if (sits) for (const d of [-1, 1]) pull([X(end) + 3, d * 1.6 + .3], foot(d), d * 2 * (1 - q)); s.group(() => bone(sits), M.batRim, .4); edges(end, CELLS[sits + 1]); ridge(end, CELLS[sits + 1]); tip(sits); off = false }
  // the joints: a dark line round each tooth. Where the blood has come they stand red, and glow where it's just arriving
  const reach = t => blood * 1.25 - t, hot = g => (g > .22 ? [M.eye, -1 + 1.6 * heat] : [M.ember, 2.2 - 6 * Math.max(0, g)])
  for (const [i, t] of JOINTS.entries()) if (i < sits - 1) { const now = i === sits - 2 && fresh < 5, g = reach(t), lock = d => [P(t - 1.2 / L, d * (half(t - .001, d) - 1.4)), ...tooth(i, d)]; s.line(lock(sun), 1, M.batRim, {lift: -4.4}); s.line(lock(-sun), 1, M.ink, {lift: -1}); if (now) for (const d of [-1, 1]) s.line(lock(d), 1, M.ember, {lift: 2 - .7 * fresh}); else if (g > 0) { const [m, l] = hot(g); s.line(lock(i % 2 ? 1 : -1), 1, m, {lift: l}) } }
  // the signs, few and large, cut into the ridge: dark until the blood fills them
  for (const [c, strokes] of SIGNS) if (c < sits) { const t = (CELLS[c] + CELLS[c + 1]) / 2 + (c ? .02 : .06), k = mix(1, .8, c / 4), g = reach(t), [m, l] = g > 0 ? hot(g) : [M.ink, -2]; for (const p of strokes) s.line(p.map(([u, v]) => P(t + u * k / L, v * k)), 1, m, {lift: g > 0 ? l + .6 : l}) }
  // ---- the grip: its neck, wound with sinew; its feet round the weight
  s.group(() => s.poly([[-17, -1.8], [-13, -2], [-3, -2.6], [8, -2.2], [15, -2.2], [15, 2.2], [8, 2.2], [-3, 2.6], [-13, 2], [-17, 1.8]], M.pelt, {puff: 3, lift: .6}), M.batRim, -1.2); for (let x = -14.4; x < 13; x += 3.4) s.line([[x, -1.9], [x + 1.6, 1.9]], 1, M.eye, {lift: -1.6}); s.line([[-16, -2.4], [-16, 2.4]], 2, M.claw, {lift: 1})
  s.group(() => s.poly(smooth([[-17, -2], [-19, -4], [-22, -4.4], [-24.6, -2.6], [-25.4, 0], [-24.6, 2.6], [-22, 4.4], [-19, 4], [-17, 2]], 5), M.pelt, {puff: 4, lift: .8}), M.batRim, -.6); for (const d of [-1, 0, 1]) s.line([[-17, d * 1.6], [-20, d * 3.4], [-23.4, d * 2.2]], [2, 1.4, 1], M.claw, {lift: d === sun ? 1.6 : .4})
  // ---- the wings: folded they are the two arms of the guard. Snapping open each of them goes over the mark and back
  for (const d of [-1, 1]) { const j = d < 0 ? 0 : 1, k = wings[j], z = out[j]; if (z <= 0) continue; const shut = d === sun ? WING.down : WING.up, at = i => { const [x, y] = two(shut[i], WING.open[i], k); return [mix(19, x, z), d * mix(4, y, z) * mix(short, 1, k)] }, pts = shut.map((_, i) => at(i)), l = d === sun ? 1 : 0
    s.group(() => { s.poly(pts, M.pelt, {flat: true, lift: 1.4 + l}); if (k > .3) s.poly([at(3), at(6), at(7), at(8), at(9)], M.pelt, {flat: true, lift: -1.6}) }, M.batRim, -2.4 + 2 * l)
    if (k > .3) { for (const i of [9, 11]) s.line([at(3), two(at(3), at(i), .5).map((v, n) => v + (n ? 0 : 1.6)), at(i)], 1, M.batRim, {lift: -3.4 + l}); s.line([at(0), at(1), at(2), at(3)], [3, 2.6, 2], M.batRim, {lift: -1.4 + l}) } else { const m = (a, b) => two(at(a), at(b), .5); s.line([m(1, 11), m(2, 9), m(3, 8), m(4, 7)], 1, M.ink, {lift: -1}); if (l) s.line([at(1), at(2), at(3), at(4)], 1, M.batRim, {lift: 1.6}) }          // two tones of skin, one bone in the light
    const a = d === sun ? 5 : 4, c = d === sun ? 6 : 5, A = two(at(a), at(3), k), C = two(at(c), at(4), k); s.line([A, C], [2.2, .8], M.claw, {lift: 1 + l}) }
  // ---- the head from the front, its mouth as wide as the stone: brow and ears towards the blade, the lower jaw towards his hand
  const o = 1 - bite; s.group(() => {
    for (const d of [-1, 1]) s.poly([[25, d * 4], [28, d * 7], [34, d * 9.4], [39.6, d * 10.4], [36, d * 6.6], [32, d * 3]], M.pelt, {flat: true, lift: d === sun ? 2 : -1})
    s.poly(smooth([[33.6, 0], [31.4, -3.4], [28.4, -5], [24.4, -6], [19.6, -6.4], [15.4, -5.4], [12.8, -3], [12 - .6 * o, 0], [12.8, 3], [15.4, 5.4], [19.6, 6.4], [24.4, 6], [28.4, 5], [31.4, 3.4]], 5), M.pelt, {puff: 5, lift: 1})
  }, M.batRim, -.6); for (const d of [-1, 1]) { s.line([[40, d * 10.6], [42.6, d * 11]], 1, M.batRim, {lift: d === sun ? 1 : -1}); s.line([[29, d * 6], [36.4, d * 8.6]], 1.4, M.throat, {lift: 1}) }
  s.poly(smooth([[26.6, 0], [25.4, -4], [21, -5.2], [16.6, -4], [15.4, 0], [16.6, 4], [21, 5.2], [25.4, 4]], 5), M.throat, {flat: true, lift: -2})
  if (blood > 0) s.line([[26, .3], [28, .8], [31, -.3], [34, .3]], 1, M.eye, {lift: -1.4 + heat}); stone(s, sun, lit, crack)          // the blood leaves the stone over the brow
  for (const d of [-1, 1]) { s.line([[27.4 + o, d * 3.8], [25.6 + o, d * 3.6], [22 + 2 * o, d * (2.6 + .6 * o)]], [2.4, 2, .8], M.claw, {lift: d === sun ? 2.2 : 1}); s.line([[14.6 - o, d * 3.2], [16.4 - o, d * 3], [19.4 - 2 * o, d * (2.4 + .4 * o)]], [2.2, 1.8, .8], M.claw, {lift: d === sun ? 1.8 : .8}) }
  for (const d of [-1, 1]) if (eyes > .5) { s.line([[31, d * 5], [29.6, d * 2.8]], 1.6, M.ember, {lift: .6}); } else s.line([[30, d * 4], [29.2, d * 3], [29.4, d * 1.8]], 1, M.ink, {lift: -1})
  // Its edge isn't the same all round: warm and clear where it faces the candles, cool and half lost in the dark on the other side
  const d = s.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] && d[i] === M.batRim) { const nx = d[i + 1] / 127.5 - 1, ny = d[i + 2] / 127.5 - 1, k = .8 * nx + .5 * ny; d[i + 3] = Math.max(1, Math.min(255, Math.round(d[i + 3] + 16 * (k > .2 ? .9 : k < -.2 ? -1.9 : -.4)))) }
  return on.lay(s, 0, 0)
}

// How one sees his hand. palm: raised beside him, the four fingers come round the grip towards us. back: drawn back, the fist from behind. long: in the cut, arm and blade nearly one line. over: after it, the wrist has gone over and the blade lies across him. loose: it hangs.
// fist: the middle of the fist from his wrist, in the hand's own frame. turn: how far the hand is turned with the sword
const HAND = {palm: {fist: [16, 2], turn: aim => 90 - aim}, back: {fist: [0, -15], turn: aim => -aim}, long: {fist: [20, -16], turn: aim => -aim}, loose: {fist: [16.5, -21], turn: aim => -aim}, over: {fist: [11, -20], turn: aim => -aim}}
export const fist = ([x, y], aim, view = "palm", bend = 0) => { const {fist: [a, b], turn} = HAND[view], r = (turn(aim) + bend) * R; return [Math.round(x + a * Math.cos(r) - b * Math.sin(r)), Math.round(y + a * Math.sin(r) + b * Math.cos(r))] }
function holds(s, [x, y], [X, Y], view, roll, aim) {
  const C = Math.cos(roll * R), S = Math.sin(roll * R), to = ([u, v]) => view !== "palm" && view !== "back" ? [X + u * Math.cos(-aim * R) - v * Math.sin(-aim * R), Y + u * Math.sin(-aim * R) + v * Math.cos(-aim * R)] : [x + u * C - v * S, y + u * S + v * C], glint = (p, lift = -3) => s.line(p.map(to), 1, M.batRim, {lift})          // the thin light on the edge of a finger: black on black one wouldn't see it otherwise
  if (view === "palm") { const h = hand(s, x, y, false, roll); return solid(s, 1, () => {
    // the ball of the hand behind the grip; between it and the tips of the fingers one sees the red of the grip
    h.plane([[-6, -4], [-1, -4.4], [3, -7.6], [9, -9.6], [10, -6], [9.4, 2], [9, 9], [8, 13], [4, 12.4], [0, 8], [-3, 4.6], [-6, 4]], -.6); h.plane([[-2, -3], [2.4, -6], [6.4, -6.6], [7, 0], [5, 5], [1, 5]], 2.6); h.seam([[2.6, 5.6], [6, 3.6], [8, 0]])
    // four fingers, one below the other, each from its middle joint far out on the right to its tip, and between two of them the deepest black
    const F = [[25, -5.2, 15.4, -5], [26.6, .6, 15, 1.2], [25.6, 6.4, 15.2, 7], [22.4, 11.8, 15.8, 12]]
    for (const [i, [a, v, b, w]] of F.entries()) { const o = i === 3 ? 2.1 : 2.6; h.plane([[a - 4, v - o], [a - 1, v - o], [a + .6, v - o + 1.6], [a + .6, v + o - 1.6], [a - 1, v + o], [a - 4, v + o], [b, w + o], [b - 1.4, w + o - 1.6], [b - 1.4, w - o + 1.6], [b, w - o]], 3.4) }
    for (const [i, [a, v, b, w]] of F.entries()) { const o = i === 3 ? 2.1 : 2.6; if (i < 3) h.seam([[a + 1, v + o + .3], [b - 1, w + o + .3]]); glint([[a - 1.4, v - o + .4], [b + 1, w - o + .4]], i ? -3.4 : -2.4); h.seam([[a - 5.4, v - o + 1.6], [a - 5.8, v + o - 1]]) }
    for (const [a, v, b, w] of F) s.line([[b - .6, w + .2], [b - 4, w + 1.4]].map(to), [2.4, 1], M.claw, {lift: .6})
    // the thumb goes the other way: up from the ball of the hand and over the first finger, right under the guard
    h.plane([[-1, -4.6], [3, -9.6], [8, -13.4], [14, -14.4], [19.6, -13], [19.6, -10], [14, -9.6], [9.6, -8], [7, -5]], 3.4); h.seam([[8.6, -7], [13, -8.8], [20, -9.2]]); glint([[3.4, -9.8], [8, -13], [14, -13.8], [18.6, -12.6]], -2.4); h.seam([[11.6, -13], [12.4, -10]])
    s.line([[19.4, -11.4], [23.6, -10]].map(to), [2.6, 1], M.claw, {lift: .8})
  }, {gap: 2}) }
  if (view === "back") { const h = hand(s, x, y, false, roll); return solid(s, 1, () => {
    h.finger([[8, -6], [13, -9.6], [17.6, -13], [21.6, -17]], 5)
    h.plane([[-4.4, 3], [-5, -2], [-8.4, -7.6], [-10.6, -13], [-10.6, -20.6], [-6, -23.4], [0, -24], [6, -23.4], [11, -21], [11, -12], [9, -5.4], [5, -.6], [4.4, 3]])
    h.plane([[-8, -10], [-4, -13], [3, -14], [8, -11.4], [6, -6.4], [0, -4], [-5, -6]], 1.4); h.plane([[-4.4, 3], [-5, -2], [-1, -3], [4, -3.4], [9, -5.4], [5, -.6], [4.4, 3]], -1.4)
    for (const [u, v, t] of [[8.4, -15.4, -23.6], [2.8, -16.6, -25], [-2.8, -16.2, -24.6], [-8.2, -13.8, -21.6]]) { h.plane([[u - 2.2, v], [u + 2.2, v], [u + 2.2, t + 1.4], [u - 2.2, t + 1.4]], 3.6); h.plane([[u - 2.4, t + 2.4], [u - 1.6, t], [u + 1.6, t], [u + 2.4, t + 2.4]], 4); h.plane([[u - 2.4, v + 1.6], [u - 1.2, v - .6], [u + 1.2, v - .6], [u + 2.4, v + 1.6]], 4) }
    for (const [a, b, c] of [[5.6, -14.6, -23.6], [0, -15.4, -24.4], [-5.6, -14, -23]]) h.seam([[a, b], [a, c]]); for (const [u, v, t] of [[8.4, -15.4, -23.6], [2.8, -16.6, -25], [-2.8, -16.2, -24.6], [-8.2, -13.8, -21.6]]) glint([[u + 1.8, v + .6], [u + 1.8, t + 2]], u > 8 ? -2.6 : -3.4); for (const [a, b] of [[-5, -3], [0, .2], [5, 3]]) h.seam([[a, -11.6], [b, -6]])
  }, {gap: 2}) }
  // The other three show the back of his hand. Everything there is measured from the middle of the fist, along the blade and across it, his arm on the side of plus
  // F: each finger's knuckle, its middle joint and half its width, the first one next to the guard. claws: how they come out again below
  const h = hand(s, X, Y, false, -aim), claws = (F, way) => { for (const [i, [, , c, d]] of F.entries()) if (i < 3) s.line([[c, d], ...way.map(([u, v]) => [c + u, d + v])].map(to), [3, 2.2, 1], M.claw, {lift: i ? 0 : 1}) }
  const four = F => {
    for (const [a, b, c, d, w] of F) { const x = c - a, y = d - b, l = Math.hypot(x, y), f = [x / l, y / l], n = [-f[1], f[0]], at = (e, k) => [a + f[0] * e + n[0] * k, b + f[1] * e + n[1] * k]; h.plane([at(0, w), at(l - 1.6, w), at(l + .6, w - 1), at(l + .6, 1 - w), at(l - 1.6, -w), at(0, -w)], 3.4) }
    for (const [i, [a, b, c, d]] of F.entries()) if (i < 3) { const [e, f, g, j] = F[i + 1]; h.seam([[(a + e) / 2 - .4, (b + f) / 2 + 1], [(c + g) / 2, (d + j) / 2 + 3], [(c + g) / 2 + (c - a) * .1, Math.max(d, j) - .6]]) }
    for (const [a, b, c, d, w] of F) { h.knuckle(a, b); glint([[a - w + .6, b - 1], [c - w + .6, d + 2]], -3); h.seam([[c - w + 1, d + 2.6], [c + w - 1, d + 2.6]]) }
  }
  // the wrist has gone over: his arm comes down from behind, the four fingers go down over the grip and under it, the thumb over it between the first finger and the guard
  if (view === "over") return solid(s, 1, () => {
    const F = [[4, 7, 6.4, -7.4, 2.7], [-1.4, 7.6, .8, -9.2, 2.7], [-6.8, 6, -5, -8.4, 2.6], [-11.6, 3.4, -10.4, -6, 2.3]]; claws(F, [[-2, -3], [-4.4, -5.6]])
    h.plane([[-7.6, 24.4], [-2.6, 19.6], [3.6, 15], [8, 10.6], [8, 5], [2, 4], [-4, 4], [-9, 2], [-14, 1], [-15.6, 5], [-15.4, 10], [-14.8, 15.4]], .2)
    h.plane([[-7.6, 20.4], [-3, 16.8], [2, 12.6], [4.6, 9], [-2, 8.6], [-8, 7.4], [-12.4, 6], [-13, 10], [-12.4, 15]], 1.8); h.plane([[-7.6, 24.4], [-5, 22], [-8, 19.6], [-13.4, 14], [-14.8, 15.4]], -1.6); four(F)
    for (const [a, b, c, d] of [[3, 9.6, -4, 17], [-2, 10.4, -7.4, 17.4], [-7.4, 9, -10.6, 15.6]]) h.seam([[a, b], [c, d]])
    h.plane([[-3.6, 20], [3, 19.4], [9.6, 16.4], [14.6, 11], [16.4, 4.6], [16, .6], [12.6, -1], [10.4, 1], [10, 5], [7, 9], [1.4, 12]], 3.6); h.plane([[10, 5], [15.8, 6], [16.4, 4.6], [16, .6], [12.6, -1], [10.4, 1]], 4.4)
    h.seam([[-2.4, 15], [2, 11.8], [7, 8.8], [9.6, 4.6], [9.8, .4]]); h.seam([[10, 5.6], [15.6, 6.8]]); glint([[-1, 18.8], [4, 17.8], [9, 15], [13.4, 10.4]], -1.8); glint([[11, 4], [11, .6]], -3)
    s.line([[13.6, .4], [14.4, -4], [12.6, -8.6]].map(to), [3.4, 2.6, 1], M.claw, {lift: 1.4})
  }, {gap: 2})
  // in the cut: arm and blade are nearly one line. We look more from above: the thumb lies long and thick on top, of the back one sees only a wedge, the fingers lean towards the guard
  if (view === "long") return solid(s, 1, () => {
    const F = [[4.4, 7, 10.8, -6.6, 2.7], [-1.2, 6.6, 4.8, -9.2, 2.7], [-6.8, 5, -1.4, -8.8, 2.6], [-11.6, 2.8, -7.4, -6.6, 2.3]]; claws(F, [[-3, -2.2], [-6.4, -3]])
    h.plane([[-21.4, 22], [-14, 19.6], [-5, 15], [3, 11.4], [7.6, 9], [7, 5.6], [0, 4.6], [-6, 3], [-12, .4], [-15, 1.6], [-17, 6], [-18.6, 9.8]], .2); h.plane([[-20.4, 18.6], [-13, 16], [-5, 12], [1, 9], [-6, 7.6], [-12, 5.4], [-15, 8], [-17.6, 11.6]], 1.6); four(F)
    for (const [a, b, c, d] of [[-3, 10, -12, 15], [-8, 8.6, -15.4, 12.8]]) h.seam([[a, b], [c, d]])
    h.plane([[-15, 20.4], [-7, 20.4], [2, 19], [9.6, 16], [15.4, 11.4], [18.4, 6], [18.2, 1.6], [15, .6], [12.8, 4], [9.4, 8.4], [3, 11.4], [-5, 14.4], [-13, 16.8]], 3.6); h.plane([[12, 5.4], [17.8, 7.4], [18.4, 6], [18.2, 1.6], [15, .6], [12.8, 4]], 4.4)
    h.seam([[-13, 16.4], [-5, 14], [3, 11], [9, 8], [12.4, 3.6]]); h.seam([[4.6, 11.4], [7.6, 16.4]]); h.seam([[12, 5.8], [17.4, 7.8]]); glint([[-13, 19.6], [-6, 19.4], [2, 18], [9, 15], [14.6, 10.6]], -1.8)
    s.line([[16.4, 2], [17, -2.4], [15, -7]].map(to), [3.4, 2.6, 1], M.claw, {lift: 1.4})
  }, {gap: 2})
  // loose: his arm hangs, the sword hangs in his hooked fingers. They're long and half open, the thumb lies beside them with a gap between, only its claw rests on the guard. Measured from the wrist: down his arm, across it
  const q = ([p, w]) => [-16.5 + p * .616 + w * .788, 21 - p * .788 + w * .616], Q = l => l.map(q)
  solid(s, 1, () => {
    const F = [[[18, 7], [35, 8.4], 2.7], [[16.6, 1.4], [32.4, 2.6], 2.7], [[13.8, -4], [28.4, -3.4], 2.6], [[10.6, -8.8], [24, -9], 2.3]].map(([a, b, w]) => [...q(a), ...q(b), w]); claws(F, [[.4, -3.4], [-1.2, -6.8]])
    h.plane(Q([[-1, -6], [-1, 6], [5, 8], [12, 10], [18, 10.2], [21, 8.6], [18.4, 3], [15.4, -3], [12, -8], [10, -11.4], [5, -9.4]]), .2); h.plane(Q([[2, -4.4], [2, 5], [9, 7.4], [15.4, 7.6], [13.4, 1.4], [10.6, -4], [8, -8], [5, -7.4]]), 1.8); h.plane(Q([[-1, -6], [-1, 6], [2.4, 5.6], [2.4, -5.6]]), -1.6); four(F)
    for (const [a, b] of [[[14.4, 5.4], [4, 2.6]], [[12.6, .4], [3.6, -.4]], [[10, -4.4], [3.6, -3]]]) h.seam(Q([a, b]))
    h.plane(Q([[4, 7.4], [8, 12.4], [14, 17], [21, 18.8], [27, 17.6], [32, 14], [31, 10.6], [27.4, 11.6], [22.4, 13.8], [16.6, 12.6], [12, 9.4]]), 3.6); h.plane(Q([[25, 17.8], [27, 17.6], [32, 14], [31, 10.6], [27.4, 11.6], [24, 13]]), 4.4)
    h.seam(Q([[6, 7.6], [12, 9.8], [16.6, 12.4]])); h.seam(Q([[24.4, 17.8], [23.6, 13.8]])); glint(Q([[13, 11.4], [17, 13.6], [22, 14.8]]), -2.4); s.line(Q([[30.6, 12.6], [34.6, 10.4], [37.4, 6.6]]).map(to), [3.4, 2.6, 1], M.claw, {lift: 1.4})
  }, {gap: 2})
}
// His whole arm with it. way: which way the sleeve comes to the wrist
export function sworn({elbow, wrist, aim = 90, view = "palm", bend = 0, tail = 0, way = [wrist[0] - elbow[0], wrist[1] - elbow[1]], ...o} = {}) {
  const s = new Sheet(330, 330, 165, 210), F = fist(wrist, aim, view, bend), under = view === "palm"
  if (under) { draw(s, F, aim, o); s.lay(arm({elbow, wrist, what: "sword", way, tail}), 0, 0) } else { s.lay(arm({elbow, wrist, what: "sword", way, tail}), 0, 0); draw(s, F, aim, o) }
  holds(s, wrist, F, view, HAND[view].turn(aim) + bend, aim); s.more = {fist: F, point: point(F, aim)}; return s
}
