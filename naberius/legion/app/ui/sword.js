// What the ring turns into when somebody wants to see another device's screen: a sword. The creature once more, and this time it ends long and black and alive.
// Its bones have locked into each other like the pieces of a puzzle: that's the blade. Its open mouth holds the crystal, its neck wound round with red sinew is the grip.
// At rest it sleeps as bats do: its ears lie flat along the blade, its wings are wrapped round its head, and only the claws at their wrists stand out left and right; they are the guard. It is black and still, its eyes are shut. When it bites into the stone everything opens at once: ears, wings, eyes, and the blood climbs up the blade sign by sign.
// It's drawn after real ones: slender, the blade narrower the whole way and sharp only at its end.
// Everything here is measured from the middle of his fist: x along the blade, plus towards the point, y across it. Then it's turned to where he holds it (aim: degrees, 90 is straight up, 0 outwards). The whole arm is drawn turned over in the picture, as in naberius.js.
import {MAT as M, Sheet, smooth} from "./paint.js"
import {arm, hand, solid} from "./naberius.js"
const R = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k, ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k)), two = (a, b, k) => a.map((v, i) => mix(v, b[i], k))
const along = (list, t) => { for (let i = 1; i < list.length; i++) if (t <= list[i][0]) { const [a, v] = list[i - 1], [b, w] = list[i]; return mix(v, w, (t - a) / (b - a)) } return list.at(-1)[1] }
export const turned = ([x, y], aim) => { const a = -aim * R, c = Math.cos(a), n = Math.sin(a); return [x * c - y * n, x * n + y * c] }
export const ROOT = 31, LONG = 71, GEM = 23          // where the blade comes out of its head, how long it is, and where the stone sits: the point is 102 from his fist, more doesn't fit under the ceiling
const HALF = [[0, 4.2], [.3, 4], [.64, 3.6], [.78, 2.8], [.88, 1.8], [.95, .8], [1, 0]], JOINTS = [1, 2, 3, 4, 5, 6, 7].map(i => i * 8 / 71), CELLS = [0, ...JOINTS, 1], BONES = CELLS.length - 1
// The signs, along the blade: an eye, two horns with a drop between them, a drop. No crosses, and nothing that is or was somebody's real sign. [how far up the blade, its strokes]
const SIGNS = [[17, [[[-4, 0], [-2, -2], [2, -2], [4, 0], [2, 2], [-2, 2], [-4, 0]], [[-1, 0], [1, 0]]]], [34, [[[3, -2], [0, -2], [-2, -1], [-3, 0], [-2, 1], [0, 2], [3, 2]], [[0, 0], [2, 0]]]], [50, [[[4, 0], [1, -1], [-1, -1], [-2, 0], [-1, 1], [1, 1], [4, 0]]]]]
// One wing, its points from the shoulder round and back. shut: wrapped round its head; open: thrown wide
const WING = {shut: [[31, 4], [26, 4.8], [20, 5.2], [15, 6.6], [21.4, 17.4], [18, 9.4], [24, 10.2], [39.6, 4], [34, 5.4], [32, 4.6], [30.6, 5], [29, 4.4], [30, 4]],
  open: [[25, 4], [27.6, 8.4], [30, 13.7], [31, 17.6], [39, 19.3], [31.4, 20.7], [26.6, 25.5], [15.4, 31.3], [19, 25.5], [10.4, 23.4], [16.4, 18.6], [8.6, 13.7], [16, 4.9]]}
const EAR = {shut: [[27, 3], [30, 5], [35, 5.4], [40.4, 4.2], [40.6, 3.4], [37, 2.6], [34, 2]], open: [[27, 4], [30, 7], [35, 9.4], [39.4, 11], [40.4, 10], [37.4, 6.4], [34, 3]]}
// The stone at this size: eight sides and a table, each facet its own red, brightest where the candles are. crack: 0 to 3 black cracks in it
const stone = (s, sun, lit, crack) => { const G = ([x, y]) => [GEM + x, y * sun], m = M.eye, w = -.5 * lit, f = (p, l) => s.poly(p.map(G), m, {flat: true, lift: l - w})
  s.poly([[7.4, -1], [7.4, 1], [2.8, 5.2], [-2.8, 5.2], [-7.4, 1], [-7.4, -1], [-2.8, -5.2], [2.8, -5.2]].map(G), M.ink, {flat: true})
  f([[6.4, 0], [6.4, .6], [2.4, 4.4], [0, 4.4], [0, 0]], 1.4); f([[0, 0], [0, 4.4], [-2.4, 4.4], [-6.4, .6], [-6.4, 0]], -2.4); f([[6.4, 0], [6.4, -.6], [2.4, -4.4], [0, -4.4], [0, 0]], -2.6); f([[0, 0], [0, -4.4], [-2.4, -4.4], [-6.4, -.6], [-6.4, 0]], -4.4)
  f([[3.4, 0], [0, 2.4], [-3.4, 0], [0, -2.4]], -.2); s.line([[3.4, 2], [1.6, 3.2]].map(G), 1, m, {lift: 2.6})
  for (const [i, c] of [[[0, 0], [2, -1.4], [5, -.8]], [[0, 0], [-1.6, 1.6], [-1.4, 4]], [[0, 0], [-2.4, -1.4], [-5, -.6]]].entries()) if (crack > i) s.line(c.map(G), 1.2, M.ink, {lift: -2}) }
export const point = (F, aim) => { const [x, y] = turned([ROOT + LONG, 0], aim); return [F[0] + x, F[1] + y] }
// bones: how many of its bones sit locked; the part behind the dot is the way of the next one: it climbs up the edge from the mouth, on a red sinew, now on the left and now on the right, turns over the top and snaps down, its notch on the tooth of the one below. fresh: how long ago the last one locked, in moments: the joint still glows
// wings: how far they are thrown open, 0 folded. out: how far they've been drawn out of its body at all. blood: how far it has climbed, 0 none, 1 up to the point; heat: how it glows there. bite: 0 its mouth stands open round the stone, 1 its fangs are in it. crack: the cracks in the stone, 0 to 3. eyes: 0 shut
export function draw(on, F, aim, {bones = 99, fresh = 9, wings = [0, 0], out = [1, 1], blood = 0, heat = 0, bite = 0, crack = 0, eyes = 0, lit = 0, thin = 1, short = 1} = {}) {
  const s = new Sheet(on.w, on.h, on.ox, on.oy), L = LONG, sun = .8 * Math.sin(aim * R) + .6 * Math.cos(aim * R) < 0 ? -1 : 1; s.turn(0, 0, -aim, 1, ...turned([0, .5], aim).map((v, i) => v + F[i]))          // half a dot to the side: then its middle is a row of dots, and both edges step in at the same places. sun: which edge has the light of the candles. They stand low and on the left in the picture; the other edge stays cool and dark
  const X = t => ROOT + L * t, half = t => along(HALF, Math.min(1, Math.max(0, t))) * thin
  const N = 150, ts = Array.from({length: N + 1}, (_, i) => i / N), sits = Math.min(BONES, Math.floor(bones + 1e-6)), q = sits < BONES ? bones - sits : 0, end = CELLS[sits], side = sits % 2 ? 1 : -1, leg = (a, b) => ease((q - a) / (b - a))
  const far = L * end + 8, way = [mix(mix(-far, 7, leg(0, .5)), 0, leg(.74, 1)), side * mix(7.4, 0, leg(.42, .74)), side * mix(mix(-14, 38, leg(.2, .56)), 0, leg(.54, .78))]; let off = false          // where the bone on its way is just now: along, across, and how far it's turned round the middle of its root
  const P = (t, v) => { const p = [X(t), v]; if (!off) return p; const a = way[2] * R, c = Math.cos(a), n = Math.sin(a), u = p[0] - X(end), w = p[1]; return [X(end) + way[0] + u * c - w * n, way[1] + u * n + w * c] }
  const tooth = (i, d) => { const k = mix(3.4, 2.4, i / 7) / L, w = mix(2, 1.2, i / 7) * thin, t = CELLS[i + 1]; return [P(t, d * w), P(t + k, 0)] }          // each bone has a pointed tongue that sits in the notch of the next one
  const bone = i => { const [a, b] = [CELLS[i], CELLS[i + 1]], last = i === BONES - 1, e = ts.filter(t => t > a && t < b), low = off ? 1.2 / L : 0, body = (d, m = 0) => [...(off && i ? tooth(i - 1, d).reverse() : [P(a, d * m)]), P(a, d * half(a + .001, d)), ...e.map(t => P(t, d * half(t, d))), P(b - (last ? 0 : low), d * half(b - .001, d)), ...(last ? [] : off ? tooth(i, d) : [P(b, d * m)])]
    s.poly(body(sun, -.6), M.pelt, {flat: true, lift: -3}); s.poly(body(-sun), M.pelt, {flat: true, lift: -3}); s.poly(body(sun, .6), M.batRim, {flat: true, lift: -3.2}) }          // black; one half catches the light, the other is dark
  const edges = (a, b) => { const e = ts.filter(t => t >= a && t < b && t < .97); if (e.length > 1) { s.line(e.map(t => P(t, -sun * (half(t, -sun) + .5))), 1, M.batRim, {lift: -2.6}); s.line(e.map(t => P(t, sun * (half(t, sun) + .5))), 1, M.batRim, {lift: 1.6}); for (const [u, v, l] of [[.02, .32, 0], [.32, .64, 1.4], [.64, .98, 2.8]]) { const g = e.filter(t => t > u && t < v); if (g.length > 2) s.line(g.map(t => P(t, sun * (half(t, sun) + .5))), 1, M.claw, {lift: l}) } } }          // where it's sharp it shines
  const ridge = (a, b) => { const p = ts.filter(t => t > Math.max(.05, a) && t < Math.min(.8, b)).map(t => P(t, 0)); if (p.length > 1) s.line(p, 1, M.pelt, {lift: -5}) }, tip = i => { if (i === BONES - 1) s.line([P(.86, 0), P(.96, 0)], 1.4, M.batRim, {lift: -4}); s.line([P(.95, 0), P(1.015, 0)], 1, M.batRim, {lift: 1.4}) }
  if (sits) { s.group(() => { for (let i = sits - 1; i >= 0; i--) bone(i) }, M.batRim, -1); edges(0, end); ridge(0, end); tip(sits - 1) }          // from the point down, so that each bone's tooth lies over the next one
  if (q > .01) {          // the one on its way, and the sinews that pull it: a long one out of the mouth as long as it climbs, two short ones across the gap when it hangs over its place
    const pull = (a, b, sag) => s.line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag], b], 1, M.eye, {lift: -.4}); off = true; const foot = d => P(end + .004, d * 2); if (q < .6) pull([20, side * 6], foot(0), side * 3 * (1 - q)); else if (sits) for (const d of [-1, 1]) pull([X(end) + 3, d * 1.6 + .3], foot(d), d * 2 * (1 - q)); s.group(() => bone(sits), M.batRim, .4); edges(end, CELLS[sits + 1]); ridge(end, CELLS[sits + 1]); tip(sits); off = false }
  // the joints: a dark line round each tongue, that is what one sees of the puzzle when it's closed; the one that has just locked still glows
  const reach = t => blood * 1.25 - t, hot = g => (g > .22 ? [M.eye, -1 + 1.6 * heat] : [M.ember, 2.2 - 6 * Math.max(0, g)])
  for (const [i, t] of JOINTS.entries()) if (i < sits - 1) { const now = i === sits - 2 && fresh < 5, lock = d => [P(t, d * half(t)), P(t + 2 / L, d)]; s.line(lock(sun), 1, M.batRim, {lift: -5}); s.line(lock(-sun), 1, M.pelt, {lift: 0}); if (now) for (const d of [-1, 1]) s.line(lock(d), 1, M.ember, {lift: 2 - .7 * fresh}); }
  // the signs, few and large: as long as no blood has come one sees nothing of them
  for (const [c, strokes] of SIGNS) if (c + 4 < L * end) { const g = reach(c / L), C = Math.floor(ROOT + c) + .5; if (g > 0) { const [m, l] = hot(g), glow = Array.from({length: 13}, (_, i) => C - 8 + i * 16 / 12), w = x => Math.min(half((x - ROOT) / L) - 1, 5 * Math.sqrt(Math.max(0, 1 - ((x - C) / 8.4) ** 2)))
    s.poly([...glow.map(x => [x, w(x)]), ...glow.toReversed().map(x => [x, -w(x)])], M.throat, {flat: true, lift: -3.4 + heat});          // its light lies on the blade and stays inside it
    for (const p of strokes) s.line(p.map(([u, v]) => [C + u, v]), 1, m, {lift: l + .6}) } }
  // ---- the grip: its neck, wound with sinew; its feet round the weight
  s.group(() => s.poly([[-16, -1.8], [-11, -2.2], [-3, -2.8], [8, -2.4], [17, -2.2], [17, 2.2], [8, 2.4], [-3, 2.8], [-11, 2.2], [-16, 1.8]], M.pelt, {puff: 3, lift: .6}), M.batRim, -1.2); for (let x = -14.4; x < 15; x += 3) s.line([[x, -2], [x + 1.6, 2]], 1.4, M.eye, {lift: -2}); s.line([[-15.4, -2.6], [-15.4, 2.6]], 2, M.claw, {lift: 1})
  s.group(() => s.poly(Array.from({length: 16}, (_, i) => [-20.4 + 4.2 * Math.cos(i * Math.PI / 8), 4.2 * Math.sin(i * Math.PI / 8)]), M.claw, {puff: 4, lift: -2.2}), M.batRim, -.6); s.poly([[-22.4, 0], [-20.4, 2], [-18.4, 0], [-20.4, -2]], M.ink, {flat: true}); s.line([[-21, 0], [-19.8, 0]], 1.6, M.eye, {lift: .6}); s.line([[-16, -3], [-16, 3]], 1.4, M.pelt, {lift: -3});
  // ---- the wings: folded they are the two arms of the guard. Snapping open each of them goes over the mark and back
  const wing = d => { const j = d < 0 ? 0 : 1, k = wings[j], z = out[j]; if (z <= 0) return; const at = i => { const [x, y] = two(WING.shut[i], WING.open[i], k); return [mix(21, x, z), d * mix(4, y, z) * mix(short, 1, k)] }, pts = WING.shut.map((_, i) => at(i)), l = d === sun ? 1 : 0
    s.group(() => { s.poly(pts, M.pelt, {flat: true, lift: 1.4 + l}); if (k > .3) { s.poly([at(3), at(4), at(5), at(6), at(7), at(8), at(9)], M.pelt, {flat: true, lift: -3}); s.poly([at(3), at(9), at(10), at(11)], M.pelt, {flat: true, lift: -.8}); s.poly([at(3), two(at(9), at(10), .3), at(10), two(at(3), at(11), .7)], M.throat, {flat: true, lift: -3.6 + l}) } }, M.batRim, -2.4 + 2 * l)          // three panels of skin between its fingers
    if (k > .3) { for (const i of [9, 11]) s.line([at(3), two(at(3), at(i), .5).map((v, n) => v + (n ? -.8 * d : 1)), at(i).map((v, n) => v + (n ? -.8 * d : .6))], 1.4, M.dark, {lift: -1}); for (const i of [9, 11]) s.line([at(3), two(at(3), at(i), .5).map((v, n) => v + (n ? 0 : 1.6)), at(i)], 1, M.batRim, {lift: -3.4 + l}); s.line([at(0), at(1), at(2), at(3)], [3, 2.6, 2], M.batRim, {lift: -1.4 + l}) }
    else s.line([at(5), two(at(6), at(1), .4), two(at(7), at(0), .5)], 1, M.batRim, {lift: -4 + 1.4 * l})          // shut: the fold of the skin along its cheek
    const root = two(at(5), at(3), .4 + .6 * k), tipped = at(4), bow = two(root, tipped, .5); s.line([root, [bow[0] - 1.6 * (1 - k), bow[1]], tipped], [3.4, 2.6, 1], M.claw, {lift: .6 + l}) }
  for (const d of [-1, 1]) if (wings[d < 0 ? 0 : 1] > .3) wing(d)          // open they come from behind its head; shut they lie over its cheeks, see below
  // ---- the head from the front, its mouth as wide as the stone: brow and ears towards the blade, the lower jaw towards his hand
  const o = 1 - bite, up = Math.max(...wings); s.group(() => {
    for (const d of [-1, 1]) s.poly(EAR.shut.map((p, i) => { const [x, y] = two(p, EAR.open[i], up); return [x, y * d] }), M.pelt, {flat: true, lift: d === sun ? 2 : -1})
    s.poly(smooth([[35.6, 0], [33.4, -3.4], [30.4, -5], [26.4, -6.2], [21.6, -6.6], [17.4, -5.6], [14.8, -3], [14 - .6 * o, 0], [14.8, 3], [17.4, 5.6], [21.6, 6.6], [26.4, 6.2], [30.4, 5], [33.4, 3.4]], 5), M.pelt, {puff: 5, lift: 1})
  }, M.batRim, -.6); if (up > .5) for (const d of [-1, 1]) { s.line([[40.4, d * 11], [42, d * 11.6]], 1, M.batRim, {lift: d === sun ? 1 : -1}); s.line([[31, d * 6], [37.6, d * 9]], 1.6, M.throat, {lift: 1}) }
  s.poly(smooth([[29.4, 0], [28, -4], [23, -5.6], [18, -4], [16.6, 0], [18, 4], [23, 5.6], [28, 4]], 5), M.throat, {flat: true, lift: -4})
  if (blood > 0) s.line([[28, 0], [30, .6], [33, -.4], [36, 0]], 1, M.eye, {lift: heat}); stone(s, sun, lit, crack)          // the blood leaves the stone over the brow
  for (const d of [-1, 1]) { s.line([[30 + o, d * 4.2], [27.6 + o, d * 4], [23.4 + 2 * o, d * (2.2 + .8 * o)]], [3, 2.4, 1], M.claw, {lift: d === sun ? 2.4 : 1}); s.line([[16.4 - o, d * 3.4], [18.4 - o, d * 3.2], [21.6 - 2 * o, d * (2.2 + .6 * o)]], [2.6, 2, 1], M.claw, {lift: d === sun ? 2 : .8}) }
  for (const d of [-1, 1]) if (eyes > .5) s.line([[33.4, d * 5.6], [31.8, d * 3.4]], 1.4, M.ember, {lift: 2}); else s.line([[32, d * 4], [31.2, d * 3], [31.4, d * 1.8]], 1, M.ink, {lift: -1})
  for (const d of [-1, 1]) if (wings[d < 0 ? 0 : 1] <= .3) wing(d)
  s.straight()
  // Its edge isn't the same all round: warm and clear where it faces the candles, cool and half lost in the dark on the other side
  const d = s.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] && d[i] === M.batRim) { const nx = d[i + 1] / 127.5 - 1, ny = d[i + 2] / 127.5 - 1, k = .8 * nx + .5 * ny; d[i + 3] = Math.max(1, Math.min(255, Math.round(d[i + 3] + 16 * (k > .2 ? .9 : k < -.2 ? -1.9 : -.4)))) }
  return on.lay(s, 0, 0)
}

// How one sees his hand. palm: raised beside him, the four fingers come round the grip towards us. back: drawn back, the fist from behind. long: in the cut, arm and blade nearly one line. over: after it, the wrist has gone over and the blade lies across him. loose: it hangs.
// fist: the middle of the fist from his wrist, in the hand's own frame. turn: how far the hand is turned with the sword
const HAND = {palm: {fist: [12, -1.4], turn: aim => 90 - aim}, back: {fist: [4, -23], turn: aim => -aim}, long: {fist: [20, -16], turn: aim => -aim}, loose: {fist: [16.5, -21], turn: aim => -aim}, over: {fist: [11, -20], turn: aim => -aim}}
export const fist = ([x, y], aim, view = "palm", bend = 0) => { const {fist: [a, b], turn} = HAND[view], r = (turn(aim) + bend) * R; return [Math.round(x + a * Math.cos(r) - b * Math.sin(r)), Math.round(y + a * Math.sin(r) + b * Math.cos(r))] }
function holds(s, [x, y], [X, Y], view, roll, aim, behind = false) {          // behind: only what lies behind the grip, the thumb; it's drawn before the sword
  const C = Math.cos(roll * R), S = Math.sin(roll * R), to = ([u, v]) => view !== "palm" ? [X + u * Math.cos(-aim * R) - v * Math.sin(-aim * R), Y + u * Math.sin(-aim * R) + v * Math.cos(-aim * R)] : [x + u * C - v * S, y + u * S + v * C], glint = (p, lift = -3) => s.line(p.map(to), 1, M.batRim, {lift})          // the thin light on the edge of a finger: black on black one wouldn't see it otherwise
  const shine = (p, lift = -5.4) => s.poly(p.map(to), M.batRim, {flat: true, lift})          // a plane that has the light
  // raised: the hold he has on his staff (grips in naberius.js), closed. The four fingers come round the grip from behind towards us, each with its claw, and between them one sees the red of it; the thumb comes from the other side and lies across the first one
  if (view === "palm") { const h = hand(s, x, y, false, roll); return solid(s, 1, () => {
    h.plane([[-3, -4.6], [2, -8], [8, -9.4], [16, -8.4], [19, -5], [19.4, 4], [17, 11.4], [11, 13], [4, 11], [-3, 5]], -3); h.plane([[-3, -4], [2, -7.4], [6, -7], [6, 6], [2, 8], [-3, 4.6]]); h.plane([[-1.4, -3.4], [2.4, -5.8], [4.4, -4], [3.4, 2], [0, 2.6]], 2)
    s.poly([[9.8, -9], [14.4, -9], [14.4, 13], [9.8, 13]].map(to), M.eye, {flat: true, lift: -2.6})
    const F = [[[20.6, -5.8], [15, -6.8], [9.4, -5.8], [2.6, -2.2]], [[23, .2], [16, -.6], [9.4, .2], [2.4, 3.8]], [[22, 6.2], [15.6, 5.6], [9.6, 6.2], [3, 9.6]], [[18.4, 11.6], [14, 11.2], [9.6, 11.6], [4.4, 14.6]]]
    F.forEach((f, i) => h.finger(f, i === 3 ? 4 : 5, {across: true, line: .1, round: true})); for (const [[u, v], [p, q]] of F) { h.knuckle(u - 1.6, v); h.knuckle(p, q) }
    h.finger([[0, -5], [5, -10.4], [11.4, -10], [18.6, -5.6]], 5, {across: true, line: .1}); h.knuckle(5.4, -10)
  }, {up: true}) }
  // The other four show the back of his hand. Everything there is measured from the middle of the fist, along the blade and across it, his arm on the side of plus
  // F: each finger's knuckle, its middle joint and half its width, the first one next to the guard. claws: how they come out again below
  const h = hand(s, X, Y, false, -aim), claws = (F, way) => { for (const [i, [, , c, d]] of F.entries()) if (i < 2) s.line([[c, d + .6], ...way.map(([u, v]) => [c + u, d + v])].map(to), [3, 2.2, 1], M.claw, {lift: i ? -.6 : .4}) }
  const thumb = (p, claw) => { const n = p.length / 2, top = p.slice(0, n), low = p.slice(n).reverse(), mid = k => top.map((v, i) => two(v, low[i], k)); s.poly(p.map(to), M.pelt, {flat: true, lift: 1}); shine([...mid(.12), ...mid(.8).reverse()]); s.line(low.map(([u, v]) => to([u - .3, v - .8])), 1.6, M.pelt, {lift: -5}); glint(mid(.08), -2); s.line([mid(.1).at(-2), mid(.9).at(-2)].map(to), 1, M.pelt, {lift: -3}); s.line(claw.map(to), [3, 2.4, 1], M.claw, {lift: 1.4}) }          // p: along its upper edge and back along the lower one
  const four = F => {
    for (const [a, b, c, d, w] of F) { const x = c - a, y = d - b, l = Math.hypot(x, y), f = [x / l, y / l], n = [-f[1], f[0]], at = (e, k) => [a + f[0] * e + n[0] * k, b + f[1] * e + n[1] * k]; h.plane([at(0, w), at(l - 1.6, w), at(l + .6, w - 1), at(l + .6, 1 - w), at(l - 1.6, -w), at(0, -w)], 5); shine([at(2.6, w - .5), at(l - 3, w - .5), at(l - 3, .5 - w), at(2.6, .5 - w)]); shine([at(-1, w - 1), at(1.4, w - 1), at(1.4, 1 - w), at(-1, 1 - w)], -3.4); h.plane([at(l - 3, w - .4), at(l - 1, w - .4), at(l + .4, w - 1.2), at(l + .4, 1.2 - w), at(l - 1, .4 - w), at(l - 3, .4 - w)], -.8) }          // round like a finger: the knuckle has the light, the middle half of it, underneath it's dark
    for (const [i, [a, b, c, d]] of F.entries()) if (i < 3) { const [e, f, g, j] = F[i + 1]; h.seam([[(a + e) / 2 - .4, (b + f) / 2 + 1], [(c + g) / 2, (d + j) / 2 + 3], [(c + g) / 2 + (c - a) * .1, Math.max(d, j) - .6]]) }
    for (const [a, b, c, d, w] of F) { glint([[a - w + 1, b - 2.4], [(a + c) / 2 - w + 1, (b + d) / 2 - 1]], -2.6); }
  }
  // the wrist has gone over: his arm comes down from behind, the back of his hand is towards us, the four fingers go down over the grip and under it. The thumb closes the ring from the other side: the grip lies in front of it, below it comes out again and meets the first finger
  if (view === "over") { if (behind) return solid(s, 1, () => h.finger([[9, 12], [10.4, 5], [9.8, -5], [6, -11]], 5, {line: .1}), {gap: 2})
    return solid(s, 1, () => {
    h.plane([[-7.6, 24.4], [-3, 19.4], [1, 16.4], [5, 12], [6.4, 8.4], [4.6, 4.6], [1, 4], [-4, 4], [-9, 2], [-14, 1], [-15.6, 5], [-15.4, 10], [-14.8, 15.4]]); h.plane([[-7.6, 20.4], [-4, 16.4], [-1, 12.4], [2, 9.4], [-2, 9], [-8, 7.8], [-12.4, 6.4], [-13, 10], [-12.4, 15]], 2); h.plane([[-7.6, 24.4], [-5, 22], [-8, 19.6], [-13.4, 14], [-14.8, 15.4]], -1.4)
    for (const [a, b, c, d] of [[-.8, 10, -4, 16], [-6, 10.6, -8.2, 17], [-11, 9, -12, 14.6]]) h.seam([[a, b], [c, d]])
    h.plane([[-3, 20.4], [3, 18.6], [9, 14.6], [12.4, 9.4], [12.8, 3.6], [7.8, 3.6], [6.8, 8], [3.6, 12.4], [-1, 16]], .4); h.plane([[2, 16.6], [7, 13.6], [10, 9.6], [8.6, 8.4], [5, 12.4]], 2)
    const F = [[[2, 7.4], [2.6, 1], [2, -5], [-.6, -11.6]], [[-3.6, 8.4], [-3, 1], [-3.8, -6.6], [-6.8, -13]], [[-9, 7], [-8.4, 0], [-9.2, -6], [-12.2, -12]], [[-13.6, 4.6], [-13.2, -1], [-13.8, -4.6], [-16.8, -9.6]]]
    F.forEach((f, i) => h.finger(f, i === 3 ? 4 : 5, {line: .1})); for (const [[u, v], [p, q]] of F) { h.knuckle(u, v); h.knuckle(p, q) }
    h.seam([[-2, 16.6], [3, 12.8], [6, 8.6], [6.2, 3.6]])
  }, {gap: 2}) }
  // drawn back: his arm comes straight up from below, the wrist isn't bent, one looks at the whole back of the hand
  if (view === "back") return solid(s, 1, () => {
    const F = [[5.6, 8.4, 6.4, -5.4, 2.7], [.2, 9.2, .8, -6.8, 2.7], [-5.2, 8.4, -5, -6.4, 2.6], [-10, 6.4, -10.2, -4.6, 2.3]]; claws(F, [[-1, -2.4], [-4.2, -3]])
    h.plane([[2.6, 24.4], [3.6, 19], [6.4, 13], [8.8, 8], [3, 5], [-4, 5], [-9, 4], [-12.4, 4], [-13, 9], [-11.6, 15], [-10.4, 20], [-10.4, 24]], .2); h.plane([[1, 21.6], [1.8, 17.4], [3.4, 12.6], [4, 10.4], [-3, 10], [-9.6, 8.4], [-10.6, 12], [-8.6, 18], [-8.4, 21.6]], 1.8); h.plane([[2.6, 24.4], [3.4, 22.4], [-10.4, 22], [-10.4, 24]], -1.6); four(F)
    for (const [a, b, c, d] of [[3, 11.4, .4, 18.4], [-2.4, 12, -3.4, 19], [-7.4, 10.6, -7, 17.6]]) h.seam([[a, b], [c, d]])
    thumb([[1.6, 18.4], [7, 16.6], [12.4, 13.4], [17, 9], [19.8, 5.2], [18.8, 2.2], [15.2, 2.6], [11, 6.6], [6.4, 10.4], [1.4, 13.2]], [[18.6, 4.2], [21.6, 5], [24.2, 6.6]])
  }, {gap: 2})
  // in the cut: arm and blade are nearly one line. We look more from above: the thumb lies long and thick on top, of the back one sees only a wedge, the fingers lean towards the guard
  if (view === "long") return solid(s, 1, () => {
    const F = [[4.4, 7.4, 9, -5.2, 2.7], [-1.2, 7, 3.4, -7, 2.7], [-6.8, 5.6, -2.6, -6.6, 2.6], [-11.6, 3.4, -8.2, -4.8, 2.3]]; claws(F, [[-1.6, -2.4], [-5, -2.8]])
    h.plane([[-21.4, 22], [-14, 18], [-6, 13.6], [2, 10.4], [7.6, 8.6], [7, 5.6], [0, 4.6], [-6, 3], [-12, .4], [-15, 1.6], [-17, 6], [-18.6, 9.8]], .2); h.plane([[-20.4, 18.6], [-13, 16], [-5, 12], [1, 9], [-6, 7.6], [-12, 5.4], [-15, 8], [-17.6, 11.6]], 1.6); four(F)
    for (const [a, b, c, d] of [[-3, 10, -12, 15], [-8, 8.6, -15.4, 12.8]]) h.seam([[a, b], [c, d]])
    thumb([[-6, 18.8], [1.6, 18], [9.4, 15.4], [16, 10.6], [19.8, 6], [18.8, 2.8], [15.2, 3.2], [9.6, 7.8], [2, 11.4], [-5.6, 13.6]], [[18.8, 4.8], [21.8, 5.2], [24.2, 6.6]])
  }, {gap: 2})
  // loose: his arm hangs, the sword hangs in his hooked fingers. The hand hangs straight down from his arm, the grip lies slantwise in it. Measured from the wrist: down his arm, across it
  const q = ([p, w]) => [-16.5 + p * .616 + w * .788, 21 - p * .788 + w * .616], Q = l => l.map(q)
  solid(s, 1, () => {
    const F = [[1.6, 10.4, 7.6, -4.8, 2.7], [-3.8, 9.6, 1.8, -6.4, 2.7], [-9, 7.4, -4, -6, 2.6], [-13.2, 4.2, -9.4, -4.4, 2.3]]; claws(F, [[-1.6, -2.4], [-4.8, -3]])
    h.plane(Q([[-1, -6], [-1, 6], [5, 8], [12, 10], [18, 10.2], [21, 8.6], [18.4, 3], [15.4, -3], [12, -8], [10, -11.4], [5, -9.4]]), .2); h.plane(Q([[2, -4.4], [2, 5], [9, 7.4], [15.4, 7.6], [13.4, 1.4], [10.6, -4], [8, -8], [5, -7.4]]), 1.8); h.plane(Q([[-1, -6], [-1, 6], [2.4, 5.6], [2.4, -5.6]]), -1.6); four(F)
    for (const [a, b] of [[[14.4, 5.4], [4, 2.6]], [[12.6, .4], [3.6, -.4]], [[10, -4.4], [3.6, -3]]]) h.seam(Q([a, b]))
    thumb([[-1, 21.4], [6, 20], [12.6, 16.8], [18, 11.8], [21, 6.8], [20, 3.8], [16.6, 4.6], [12.8, 9.4], [7.4, 13.2], [1, 15.8]], [[20, 5.8], [22.6, 5.4], [25, 6.6]])
  }, {gap: 2})
}
// His whole arm with it. way: which way the sleeve comes to the wrist
export function sworn({elbow, wrist, aim = 90, view = "palm", bend = 0, tail = 0, way = [wrist[0] - elbow[0], wrist[1] - elbow[1]], ...o} = {}) {
  const s = new Sheet(330, 330, 165, 210), F = fist(wrist, aim, view, bend), under = view === "palm"
  if (under) { draw(s, F, aim, o); s.lay(arm({elbow, wrist, what: "sword", way, tail}), 0, 0) } else { s.lay(arm({elbow, wrist, what: "sword", way, tail}), 0, 0); if (view === "over") holds(s, wrist, F, view, HAND[view].turn(aim) + bend, aim, true); draw(s, F, aim, o) }
  holds(s, wrist, F, view, HAND[view].turn(aim) + bend, aim); s.more = {fist: F, point: point(F, aim)}; return s
}
