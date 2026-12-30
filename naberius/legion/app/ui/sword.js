// What the ring turns into when somebody wants to see another device's screen: a sword. The creature once more, and this time it ends long and black and alive.
// Its bones have locked into each other like the pieces of a puzzle: that's the blade. Its open mouth holds the crystal, its neck wound round with red sinew is the grip.
// At rest it sleeps as bats do: its ears lie flat along the blade, its wings are wrapped round its head, and only the claws at their wrists stand out left and right; they are the guard. It is black and still, its eyes are shut. When it bites into the stone everything opens at once: ears, wings, eyes, and the blood climbs up the blade sign by sign.
// It's drawn after real ones: slender, the blade narrower the whole way and sharp only at its end.
// Everything here is measured from the middle of his fist: x along the blade, plus towards the point, y across it. Then it's turned to where he holds it (aim: degrees, 90 is straight up, 0 outwards). The whole arm is drawn turned over in the picture, as in naberius.js.
import {MAT as M, Sheet, smooth, soft, zoomed} from "./paint.js"
import {arm, cuff, hand, solid} from "./naberius.js"
import {WRIST} from "./wrist.js"
import {writhes, gushes} from "./grow.js"
const R = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k, ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k)), two = (a, b, k) => a.map((v, i) => mix(v, b[i], k))
const along = (list, t) => { for (let i = 1; i < list.length; i++) if (t <= list[i][0]) { const [a, v] = list[i - 1], [b, w] = list[i]; return mix(v, w, (t - a) / (b - a)) } return list.at(-1)[1] }
export const turned = ([x, y], aim) => { const a = -aim * R, c = Math.cos(a), n = Math.sin(a); return [x * c - y * n, x * n + y * c] }
export const ROOT = 31, LONG = 71, GEM = 23          // where the blade comes out of its head, how long it is, and where the stone sits: the point is 102 from his fist, more doesn't fit under the ceiling
const HALF = [[0, 3.9], [.62, 3.7], [.74, 3.05], [.85, 2.05], [.935, 1.05], [.985, .3], [1, 0]], JOINTS = [1, 2, 3, 4, 5, 6, 7].map(i => i * 8 / 71), CELLS = [0, ...JOINTS, 1], BONES = CELLS.length - 1
// The signs, along the blade: an eye, two horns with a drop between them, a drop. No crosses, and nothing that is or was somebody's real sign. [how far up the blade, its strokes]
const SIGNS = [[17, [[[-4, 0], [-2, -2], [2, -2], [4, 0], [2, 2], [-2, 2], [-4, 0]], [[-1, 0], [1, 0]]]], [34, [[[3, -2], [0, -2], [-2, -1], [-3, 0], [-2, 1], [0, 2], [3, 2]], [[0, 0], [2, 0]]]], [50, [[[4, 0], [1, -1], [-1, -1], [-2, 0], [-1, 1], [1, 1], [4, 0]]]]]
// One wing, its points from the shoulder round and back. shut: wrapped round its head; open: thrown wide
const WING = {shut: [[31, 4], [26, 4.8], [20, 5.2], [15, 6.6], [21.4, 17.4], [18, 9.4], [24, 10.2], [39.6, 4], [34, 5.4], [32, 4.6], [30.6, 5], [29, 4.4], [30, 4]],
  open: [[25, 4], [27.6, 8.4], [30, 13.7], [31, 17.6], [39, 19.3], [31.4, 20.7], [26.6, 25.5], [15.4, 31.3], [19, 25.5], [10.4, 23.4], [16.4, 18.6], [8.6, 13.7], [16, 4.9]],
  claws: [[25, 4], [24, 9], [19, 14.6], [7, 15.4], [-6, 8.4], [5, 17], [-3, 26], [6, 23], [9, 30], [14, 22], [21, 25], [22, 14], [25, 8]]}          // claws: it has got hold of his fist with them and wants to get out
const EAR = {shut: [[27, 3], [30, 5], [35, 5.4], [40.4, 4.2], [40.6, 3.4], [37, 2.6], [34, 2]], open: [[27, 4], [30, 7], [35, 9.4], [39.4, 11], [40.4, 10], [37.4, 6.4], [34, 3]]}
// The stone at this size: eight sides and a table, each facet its own red, brightest where the candles are. crack: 0 to 3 black cracks in it
const stone = (s, sun, lit, crack) => { const G = ([x, y]) => [GEM + x, y * sun], m = M.eye, w = -.5 * lit, f = (p, l) => s.poly(p.map(G), m, {flat: true, lift: l - w})
  s.poly([[7.4, -1], [7.4, 1], [2.8, 5.2], [-2.8, 5.2], [-7.4, 1], [-7.4, -1], [-2.8, -5.2], [2.8, -5.2]].map(G), M.ink, {flat: true})
  f([[6.4, 0], [6.4, .6], [2.4, 4.4], [0, 4.4], [0, 0]], 1.4); f([[0, 0], [0, 4.4], [-2.4, 4.4], [-6.4, .6], [-6.4, 0]], -2.4); f([[6.4, 0], [6.4, -.6], [2.4, -4.4], [0, -4.4], [0, 0]], -2.6); f([[0, 0], [0, -4.4], [-2.4, -4.4], [-6.4, -.6], [-6.4, 0]], -4.4)
  f([[3.4, 0], [0, 2.4], [-3.4, 0], [0, -2.4]], -.2); s.line([[3.4, 2], [1.6, 3.2]].map(G), 1, m, {lift: 2.6})
  const c = [[6.2, 1], [2.4, -1.4], [0, 1], [-3, 1], [-6, -1]]; if (crack > 0) s.line(c.slice(0, 2 + crack).map(G), 1, M.ink, {lift: -2}) }          // one crack, that runs on through it
// He has it by the middle of the grip, HOLD behind the point everything is measured from: so one sees the red of it before and behind his fist
export const HOLD = 13, middle = (F, aim, hold = HOLD) => { const [x, y] = turned([hold, 0], aim); return [F[0] + x, F[1] + y] }
export const point = (F, aim, away = 1) => { const [x, y] = turned([ROOT + LONG * away, 0], aim); return [F[0] + x, F[1] + y] }
// bones: how many of its bones sit locked; the part behind the dot is the way of the next one: it climbs up the edge from the mouth, on a red sinew, now on the left and now on the right, turns over the top and snaps down, its notch on the tooth of the one below. fresh: how long ago the last one locked, in moments: the joint still glows
// away: how much of the blade's length one sees when it points away from us or towards us. wings: how far they are thrown open, 0 folded. out: how far they've been drawn out of its body at all. blood: how far it has climbed, 0 none, 1 up to the point; heat: how it glows there. bite: 0 its mouth stands open round the stone, 1 its fangs are in it. crack: the cracks in the stone, 0 to 3. eyes: 0 shut
// It screams: the same head, from the front, thrown back in his grip. A mouth one can see across the room, two eyes wide open, the ears torn aside, and its skull has split where the spine came out. k: how wide the mouth is, 0 to 1
function screams(s, sun, k, gem = 0, lit = 0) {          // gem: the stone comes up out of its throat, 0 to 1
  const two = [-1, 1], l = d => d === sun ? 1.4 : -1, low = 15 - 6 * k
  s.group(() => { for (const d of two) s.poly([[29, d * 5], [32, d * 9], [30, d * 16.4], [35, d * 13.4], [38, d * 8], [37, d * 4]], M.pelt, {flat: true, lift: 1 + l(d)})
    s.poly([[37, -3], [35.6, -7], [31, -9.4], [25, -9.6], [19, -8.4], [low - 1, -6.6], [low - 4, -3.4], [low - 4.6, 0], [low - 4, 3.4], [low - 1, 6.6], [19, 8.4], [25, 9.6], [31, 9.4], [35.6, 7], [37, 3], [34, 0]], M.pelt, {puff: 5, lift: 1}) }, M.batRim, .4)
  for (const d of two) s.line([[30.4, d * 7], [31.4, d * 14]], 1.4, M.throat, {lift: 1.6})
  s.poly([[39, -3.4], [34, -2.4], [31, 0], [34, 2.4], [39, 3.4]], M.throat, {flat: true, lift: 1}); for (const d of two) s.line([[38.6, d * 3.6], [34, d * 2.8], [31, d * .4]], 1, M.eye, {lift: .6})          // the crack in its skull, wet
  const H = [[25.6, 0], [24.6, -4.6], [21, -6.4], [low + 3, -5.6], [low, -3.4], [low - .8, 0], [low, 3.4], [low + 3, 5.6], [21, 6.4], [24.6, 4.6]]
  s.poly(H, M.ink, {flat: true}); s.poly(H.map(([x, y]) => [low + 1 + (x - low - 1) * .72, y * .74]), M.throat, {flat: true, lift: -.4}); s.poly([[low + .6, -2.4], [low + 5, -2], [low + 7.4, 0], [low + 5, 2], [low + .6, 2.4]], M.eye, {flat: true, lift: -.2}); s.line([[low + 1, 0], [low + 6, 0]], 1, M.throat, {lift: 1})          // the throat, and its tongue stands up in it
  if (gem) { const c = mix(low - 1, (low + 25) / 2, gem), r = 1.6 + 3 * gem; s.poly(Array.from({length: 14}, (_, i) => [c + r * 1.5 * Math.cos(i * Math.PI / 7), r * Math.sin(i * Math.PI / 7)]), M.eye, {flat: true, lift: -.6 + lit}); s.poly([[c - r * .9, 0], [c, -r * .55], [c + r * .9, 0], [c, r * .55]], M.eye, {flat: true, lift: 1.2 + lit}); if (gem > .7) s.dot(c + r * .5, sun * r * .4, M.eye, 7, 1, 1) }
  for (const d of two) { s.poly([[25.4, d * 5.4], [25.4, d * 2.2], [18.4 - k, d * 3.4]], M.claw, {flat: true, lift: 4 + l(d)}); s.poly([[low - .4, d * 4.6], [low, d * 1.8], [low + 5.4, d * 3.4]], M.claw, {flat: true, lift: 3 + l(d)}); s.dot(24, d * 1.2, M.claw, 2, 1, 1) }
  s.poly([[29, 0], [27.6, -2], [26, -1.6], [26, 1.6], [27.6, 2]], M.batRim, {flat: true, lift: 1})          // its nose
  for (const d of two) { s.poly([[33.4, d * 2.6], [33, d * 7.6], [30, d * 8.4], [28.6, d * 5], [30, d * 2.6]], M.ink, {flat: true}); s.poly([[32.4, d * 3.4], [32, d * 6.8], [30.2, d * 7.2], [29.6, d * 5], [30.6, d * 3.4]], M.eye, {flat: true, lift: 2.4}); s.dot(31, d * 5, M.eye, 6, 1, 1); s.line([[34.6, d * 2.4], [34.4, d * 8]], 1, M.batRim, {lift: 1 + l(d)}); s.line([[27, d * 7], [21, d * 8]], 1, M.batRim, {lift: -1 + l(d)}) }
}
// As long as it isn't whole its joints still show: a red line at each. On one side there's a cutting edge already, straight, longer with every crack; on the other the tips of its ribs still stand out. All that only closes with the last one
const rough = (sits, P, half, s, sun) => { if (!sits) return; const end = CELLS[sits], e = Array.from({length: 40}, (_, i) => i / 39 * end); s.line(e.map(t => P(t, sun * (half(t) + .6))), 1, M.claw, {lift: 4}); for (let i = 1; i <= sits; i++) { const t = CELLS[i], w = half(t - .01), d = -sun; s.line([P(t - 7 / LONG, d * (w + .2)), P(t - 2 / LONG, d * (w + 1.6)), P(t + 1 / LONG, d * (w + 2.6))], [2.4, 1.8, 1], M.batRim, {lift: 0}); if (i < sits) { s.line([P(t, -w * sun * .8), P(t, w * sun * .5)], 1, M.throat, {lift: 2.4}); s.dot(...P(t, 0), M.eye, .6, 1, 1) } } }
// The blood that winds round it: a ribbon in loops that all lean one way and get smaller towards the point, its end loose. k: how far out of the mouth it has come, turn: how far it has run round, tight: how far it lies on the steel already, from the guard on; there it's the thread in the groove
// near: the half that runs across the blade; the other half is behind it and only its turns are seen
function whirls(s, L, half, {k = 0, turn = 0, tight = 0}, near) {
  const N = 84, all = 1.18 * k, p = i => { const u = i / N * all, lies = Math.max(0, Math.min(1, tight * 1.6 - u * .6)), loose = Math.max(0, (i / N - .86) / .14), f = 2 * Math.PI * 2.7 * u - turn, A = mix(mix(15, 8.6, Math.min(1, u)) * Math.min(1, u * 7 + .25), half(u) * .7, lies) * (1 - .5 * loose), lean = mix(5.4, 1, lies); return {x: 34 + (L + ROOT - 32) * u + lean * Math.sin(f + 1.3) + 3 * loose, y: A * Math.sin(f - .5 * loose), z: Math.cos(f - .5 * loose), lies, u} }
  let run = []; const flush = () => { if (run.length > 1) { const w = run.map(q => (near ? 1.4 + 1.9 * Math.abs(q.z) : 1 + .8 * Math.abs(q.z)) * (1 - .45 * q.lies) * (q.i > N - 6 ? .5 : 1)), xy = run.map(q => [q.x, q.y]); s.line(xy, w.map(v => v + 1.6), M.ink, {lift: -1}); s.line(xy, w, M.throat, {lift: near ? 1.8 : -.6}); if (near) s.line(xy.map(([x, y]) => [x + .7, y]), 1, M.eye, {lift: .4}) } run = [] }
  for (let i = 0; i <= N; i++) { const q = p(i); q.i = i; if (q.z >= 0 === near && q.lies < .97) run.push(q); else { if (run.length) run.push(q); flush() } } flush()
  if (near && k > .1 && tight < .3) { const e = p(N); for (const [a, b, w] of [[2.4, 1.2, 2], [5.6, 3.4, 1.4]]) s.dot(e.x + a, e.y + b * (Math.sin(turn) > 0 ? 1 : -1), M.throat, 1.6, w > 1.6 ? 2 : 1, w > 1.6 ? 2 : 1) }
}
export function draw(on, F, aim, {bones = 99, fresh = 9, wings = [0, 0], out = [1, 1], blood = 0, heat = 0, bite = 0, crack = 0, eyes = 0, lit = 0, thin = 1, short = 1, away = 1, gem = 1, back = null, gush = null, whirl = null, scream = null} = {}) {          // back: the part of it that isn't a blade yet, see grow.js; gem 0: its mouth is empty and it screams
  const s = new Sheet(on.w, on.h, on.ox, on.oy), L = LONG * away, sun = .8 * Math.sin(aim * R) + .6 * Math.cos(aim * R) < 0 ? -1 : 1; s.turn(0, 0, -aim, 1, ...turned([0, .5], aim).map((v, i) => v + F[i]))          // half a dot to the side: then its middle is a row of dots, and both edges step in at the same places. sun: which edge has the light of the candles. They stand low and on the left in the picture; the other edge stays cool and dark
  const X = t => ROOT + L * t, half = t => along(HALF, Math.min(1, Math.max(0, t))) * thin
  const N = 150, ts = Array.from({length: N + 1}, (_, i) => i / N), sits = Math.min(BONES, Math.floor(bones + 1e-6)), q = sits < BONES ? bones - sits : 0, end = CELLS[sits], side = sits % 2 ? 1 : -1, leg = (a, b) => ease((q - a) / (b - a))
  const far = L * end + 8, way = [mix(mix(-far, 7, leg(0, .5)), 0, leg(.74, 1)), side * mix(7.4, 0, leg(.42, .74)), side * mix(mix(-14, 38, leg(.2, .56)), 0, leg(.54, .78))]; let off = false          // where the bone on its way is just now: along, across, and how far it's turned round the middle of its root
  const P = (t, v) => { const p = [X(t), v]; if (!off) return p; const a = way[2] * R, c = Math.cos(a), n = Math.sin(a), u = p[0] - X(end), w = p[1]; return [X(end) + way[0] + u * c - w * n, way[1] + u * n + w * c] }
  const tooth = (i, d) => { const k = mix(3.4, 2.4, i / 7) / L, w = mix(2, 1.2, i / 7) * thin, t = CELLS[i + 1]; return [P(t, d * w), P(t + k, 0)] }          // each bone has a pointed tongue that sits in the notch of the next one
  const bone = i => { const [a, b] = [CELLS[i], CELLS[i + 1]], last = i === BONES - 1, e = ts.filter(t => t > a && t < b), low = off ? 1.2 / L : 0, body = (d, m = 0) => [...(off && i ? tooth(i - 1, d).reverse() : [P(a, d * m)]), P(a, d * half(a + .001, d)), ...e.map(t => P(t, d * half(t, d))), P(b - (last ? 0 : low), d * half(b - .001, d)), ...(last ? [] : off ? tooth(i, d) : [P(b, d * m)])]
    s.poly(body(sun, -.6), M.pelt, {flat: true, lift: -4}); s.poly(body(-sun, .6), M.pelt, {flat: true, lift: .6}); s.poly(body(sun, .6), M.batRim, {flat: true, lift: -3.2}) }          // black; one half catches the light, the other is dark
  const edges = (a, b) => { const e = ts.filter(t => t >= a && t < b && t < .97); if (e.length > 1) { for (const d of [-1, 1]) { const g = e.filter(t => t > .6); if (g.length > 1) s.line(g.map(t => P(t + 1.6 / L, d * (half(t) + .5))), 1, M.batRim, {lift: d === sun ? -3 : -4.4}) }          // where an edge steps in, a dim dot fills the corner
    s.line(e.map(t => P(t, -sun * (half(t, -sun) + .5))), 1, M.batRim, {lift: -2.6}); s.line(e.map(t => P(t, sun * (half(t, sun) + .5))), 1, M.batRim, {lift: 1.6}); for (const [u, v, l] of [[.02, .32, 0], [.32, .64, 1.4], [.64, .98, 2.8]]) { const g = e.filter(t => t > u && t < v); if (g.length > 2) s.line(g.map(t => P(t, sun * (half(t, sun) + .5))), 1, M.claw, {lift: l}) } } }          // where it's sharp it shines
  const ridge = (a, b) => { const p = ts.filter(t => t > Math.max(.05, a) && t < Math.min(.8, b)).map(t => P(t, 0)); if (p.length > 1) s.line(p, 1, M.pelt, {lift: -5}) }, tip = i => { if (i < BONES - 1) return; s.line([P(.86, 0), P(.96, 0)], 1.4, M.batRim, {lift: -4}); s.line([P(.95, 0), P(1.015, 0)], 1, M.batRim, {lift: 1.4}) }
  if (whirl) whirls(s, L, half, whirl, false)
  if (sits) { s.group(() => { for (let i = sits - 1; i >= 0; i--) bone(i) }, M.batRim, -1); edges(0, end); ridge(0, end); tip(sits - 1) }          // from the point down, so that each bone's tooth lies over the next one
  if (q > .01) {          // the one on its way, and the sinews that pull it: a long one out of the mouth as long as it climbs, two short ones across the gap when it hangs over its place
    const pull = (a, b, sag) => s.line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag], b], 1, M.eye, {lift: -.4}); off = true; const foot = d => P(end + .004, d * 2); if (q < .6) pull([20, side * 6], foot(0), side * 3 * (1 - q)); else if (sits) for (const d of [-1, 1]) pull([X(end) + 3, d * 1.6 + .3], foot(d), d * 2 * (1 - q)); s.group(() => bone(sits), M.batRim, .4); edges(end, CELLS[sits + 1]); ridge(end, CELLS[sits + 1]); tip(sits); off = false }
  if (back) rough(sits, P, half, s, sun)
  // the joints: a dark line round each tongue, that is what one sees of the puzzle when it's closed; the one that has just locked still glows
  const reach = t => blood * 1.25 - t, hot = g => (g > .22 ? [M.eye, -1 + 1.6 * heat] : [M.ember, 2.2 - 6 * Math.max(0, g)])
  for (const [i, t] of JOINTS.entries()) if (i < sits - 1) { const now = i === sits - 2 && fresh < 5, lock = d => [P(t, d * half(t)), P(t + 2 / L, d)]; s.line(lock(sun), 1, M.batRim, {lift: -5}); s.line(lock(-sun), 1, M.pelt, {lift: 0}); if (now) for (const d of [-1, 1]) s.line(lock(d), 1, M.ember, {lift: 2 - .7 * fresh}); }
  // the signs, few and large: as long as no blood has come one sees nothing of them. They hang on one thread: the blood climbs up the groove from one to the next
  { const top = Math.min(L * end * .8, blood * 1.25 * L); if (blood > 0) for (const [a, b] of [[4, 11], [23, 28], [39, 46], [55, 62]]) if (top > a + 1) s.line([[ROOT + a, 0], [ROOT + Math.min(b, top), 0]], 1, M.eye, {lift: -2.6 + heat}) }
  for (const [c, strokes] of SIGNS) if (c + 4 < L * end) { const g = reach(c / L), C = Math.floor(ROOT + c) + .5; if (g > 0) { const [m, l] = hot(g)
    for (const p of strokes) s.line(p.map(([u, v]) => [C + u, v]), 1, m, {lift: l + .6}) } }
  if (whirl) whirls(s, L, half, whirl, true)
  // ---- the grip: its neck, wound with sinew; its feet round the weight
  const E = -5          // so much longer than it was on the first sheet, so that one sees it on both sides of his fist
  s.group(() => s.poly([[-29.6 + E, -2.6], [-21, -3], [-8, -3.2], [8, -3], [17, -2.4], [17, 2.4], [8, 3], [-8, 3.2], [-21, 3], [-29.6 + E, 2.6]], M.pelt, {puff: 3, lift: .6}), M.batRim, -1.2); for (let x = -33.4; x < 15; x += 3) s.line([[x, -2.6], [x + 1.6, 2.6]], 1.8, M.eye, {lift: -.8}); s.line([[-29 + E, -2.6], [-29 + E, 2.6]], 2, M.claw, {lift: 1}); { const top = Math.cos(aim * R) < 0 ? 2.3 : -2.3; s.line([[-28 + E, top], [15, top]], 1, M.claw, {lift: -.4}) }          // one line of light from the weight to the guard: it runs in under his fist and comes out on the other side
  { const round = (r, k = 0) => Array.from({length: 16}, (_, i) => [-34 + E + k + r * Math.cos(i * Math.PI / 8), r * Math.sin(i * Math.PI / 8)]); s.group(() => { s.poly(round(4.2), M.claw, {flat: true, lift: -2.6}); s.poly(round(4.2).map(([x, y]) => [x, sun * Math.max(0, y)]), M.claw, {flat: true, lift: -.6}) }, M.batRim, -2); s.line([[-32.2 + E, sun * 3.2], [-34.6 + E, sun * 3.6]], 1, M.claw, {lift: 3}); s.poly([[-37 + E, 0], [-34 + E, 2.4], [-31 + E, 0], [-34 + E, -2.4]], M.pelt, {flat: true, lift: -4}); s.line([[-36 + E, 0], [-32 + E, 0]], 1, M.eye, {lift: .4}) } s.line([[-29.6 + E, -3], [-29.6 + E, 3]], 1.4, M.pelt, {lift: -3});
  // ---- the wings: folded they are the two arms of the guard. Snapping open each of them goes over the mark and back
  if (back || gush) { s.straight(); if (back) writhes(s, back); if (gush) gushes(s, gush); s.turn(0, 0, -aim, 1, ...turned([0, .5], aim).map((v, i) => v + F[i])) }
  const wing = d => { const j = d < 0 ? 0 : 1, k = wings[j], z = out[j]; if (z <= 0) return; const at = i => { const [x, y] = k > 1 ? two(WING.open[i], WING.claws[i], k - 1) : two(WING.shut[i], WING.open[i], k); return [mix(21, x, z), d * mix(4, y, z) * mix(short, 1, k)] }, pts = WING.shut.map((_, i) => at(i)), l = d === sun ? 1 : 0
    s.group(() => { s.poly(pts, M.pelt, {flat: true, lift: 1.4 + l}); if (k > .3) { s.poly([at(3), at(4), at(5), at(6), at(7), at(8), at(9)], M.pelt, {flat: true, lift: -3}); s.poly([at(3), at(9), at(10), at(11)], M.pelt, {flat: true, lift: -.8}); s.poly([at(3), two(at(9), at(10), .3), at(10), two(at(3), at(11), .7)], M.throat, {flat: true, lift: -3.6 + l}) } }, M.batRim, -2.4 + 2 * l)          // three panels of skin between its fingers
    if (k > .3) { for (const i of [9, 11]) s.line([at(3), two(at(3), at(i), .5).map((v, n) => v + (n ? -.8 * d : 1)), at(i).map((v, n) => v + (n ? -.8 * d : .6))], 1.4, M.dark, {lift: -1}); for (const i of [9, 11]) s.line([at(3), two(at(3), at(i), .5).map((v, n) => v + (n ? 0 : 1.6)), at(i)], 1, M.batRim, {lift: -3.4 + l}); s.line([at(0), at(1), at(2), at(3)], [3, 2.6, 2], M.batRim, {lift: -1.4 + l}) }
    else s.line([at(5), two(at(6), at(1), .4), two(at(7), at(0), .5)], 1, M.batRim, {lift: -4 + 1.4 * l})          // shut: the fold of the skin along its cheek
    const root = two(at(5), at(3), .4 + .6 * k), tipped = at(4), bow = two(root, tipped, .5); s.line([root, [bow[0] - 1.6 * (1 - k), bow[1]], tipped], [3.4, 2.6, 1], M.claw, {lift: .6 + l}) }
  for (const d of [-1, 1]) if (wings[d < 0 ? 0 : 1] > .3) wing(d)          // open they come from behind its head; shut they lie over its cheeks, see below
  if (scream != null) { screams(s, sun, scream, gem, lit); for (const d of [-1, 1]) if (wings[d < 0 ? 0 : 1] <= .3) wing(d); s.straight(); return on.lay(s, 0, 0) }
  // ---- the head from the front, its mouth as wide as the stone: brow and ears towards the blade, the lower jaw towards his hand
  const o = 1 - bite, up = Math.max(...wings); s.group(() => {
    for (const d of [-1, 1]) s.poly(EAR.shut.map((p, i) => { const [x, y] = two(p, EAR.open[i], up); return [x, y * d] }), M.pelt, {flat: true, lift: d === sun ? 2 : -1})
    s.poly(smooth([[35.6, 0], [33.4, -3.4], [30.4, -5], [26.4, -6.2], [21.6, -6.6], [17.4, -5.6], [14.8, -3], [14 - .6 * o, 0], [14.8, 3], [17.4, 5.6], [21.6, 6.6], [26.4, 6.2], [30.4, 5], [33.4, 3.4]], 5), M.pelt, {puff: 5, lift: 1})
  }, M.batRim, -.6); if (up > .5) for (const d of [-1, 1]) { s.line([[40.4, d * 11], [42, d * 11.6]], 1, M.batRim, {lift: d === sun ? 1 : -1}); s.line([[31, d * 6], [37.6, d * 9]], 1.6, M.throat, {lift: 1}) }
  s.poly(smooth([[29.4, 0], [28, -4], [23, -5.6], [18, -4], [16.6, 0], [18, 4], [23, 5.6], [28, 4]], 5), M.throat, {flat: true, lift: -4})
  if (blood > 0) s.line([[28, 0], [30, .6], [33, -.4], [36, 0]], 1, M.eye, {lift: heat}); if (gem) stone(s, sun, lit, crack); else { s.poly(smooth([[31, 0], [29, -4], [23, -5], [15.6, -4], [12.4, 0], [15.6, 4], [23, 5], [29, 4]], 5), M.ink, {flat: true}); s.poly(smooth([[20, 0], [18.6, -2.2], [15, -2], [13.6, 0], [15, 2], [18.6, 2.2]], 5), M.throat, {flat: true, lift: 2}); s.line([[19.4, 0], [15, 0]], 1, M.eye, {lift: -1.4}) }          // the blood leaves the stone over the brow
  for (const d of [-1, 1]) { s.line([[30.4 + o, d * 4.8], [27.8 + o, d * 4.8], [23.8 + 2 * o, d * (3.4 + .6 * o)]], [2.6, 2, 1], M.claw, {lift: d === sun ? 2.4 : 1}); s.line([[16 - o, d * 4], [18 - o, d * 4], [21.4 - 2 * o, d * (3.2 + .4 * o)]], [2.4, 1.8, 1], M.claw, {lift: d === sun ? 2 : .8}) }
  for (const d of [-1, 1]) if (eyes > .5) s.line([[33.4, d * 5.6], [31.8, d * 3.4]], 1.4, M.ember, {lift: 2}); else s.line([[32, d * 4], [31.2, d * 3], [31.4, d * 1.8]], 1, M.ink, {lift: -1})
  for (const d of [-1, 1]) if (wings[d < 0 ? 0 : 1] <= .3) wing(d)
  s.straight()
  // Its edge isn't the same all round: warm and clear where it faces the candles, cool and half lost in the dark on the other side
  const d = s.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] && d[i] === M.batRim) { const nx = d[i + 1] / 127.5 - 1, ny = d[i + 2] / 127.5 - 1, k = .8 * nx + .5 * ny; d[i + 3] = Math.max(1, Math.min(255, Math.round(d[i + 3] + 16 * (k > .2 ? .9 : k < -.2 ? -1.9 : -.4)))) }
  return on.lay(s, 0, 0)
}

// How one sees his hand. palm: raised beside him, the four fingers come round the grip towards us. turned: between the two, for two pictures: he turns it over, one sees his fingers from their knuckles to their claws and only a little of its back. back: drawn back, the fist from behind. long: swinging it, the fist before his arm. cut: it is through, his elbow stands above his fist and the back of his hand runs on from his arm in one line, a little slantwise to the grip, as every hand has it. over: after it, the wrist has gone over, the blade lies across him and its point stands on the stone.
// fist: the middle of the fist from his wrist, in the hand's own frame. turn: how far the hand is turned with the sword. lean: how slantwise the fingers go round the grip, plus away from the guard. light: in the middle of the room it's darker, there his knuckles need more of it
const HAND = {palm: {fist: [12, .6], turn: aim => 90 - aim}, back: {fist: [2, -22], turn: aim => -aim, lean: .4}, clasps: {fist: [2, -22], turn: aim => -aim, lean: .4, claws: 1}, long: {fist: [6, -15.6], turn: aim => -aim, light: .5, claw: -.6}, turned: {fist: [7.4, -13], turn: aim => -aim, light: .2}, cut: {fist: [9, -15], turn: aim => -aim, light: .5}, grips: {fist: [9, -15], turn: aim => -aim, light: .2, claws: 1}, over: {fist: [8, -15.4], turn: aim => -aim, light: -2}}
export const fist = ([x, y], aim, view = "palm", bend = 0, heel = null) => { const {fist: own, turn} = HAND[view], [a, b] = heel || own, r = (turn(aim) + bend) * R; return [Math.round(x + a * Math.cos(r) - b * Math.sin(r)), Math.round(y + a * Math.sin(r) + b * Math.cos(r))] }
// Which way his hand sets out from the wrist. As the arm goes; but the more it's bent back, the more of the bend lies in the wrist itself. to: from the wrist to the middle of the fist
const eased = (way, to) => { const u = way.map(v => v / (Math.hypot(...way) || 1)), v = to.map(k => k / (Math.hypot(...to) || 1)), bend = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) / R, k = .8 * ease((bend - 35) / 45), a = u.map((q, i) => mix(q, v[i], k)), l = Math.hypot(...a) || 1; return a.map(q => q / l) }
function holds(s, [x, y], [X, Y], view, roll, aim, way, behind = false, lamp = 0, heel = null) {          // behind: only what lies behind the grip, the thumb; it's drawn before the sword. heel: where the middle of the fist is from his wrist, if his arm comes to it from another side: the fingers stay where they are
  const palm = view === "palm", h = palm ? hand(s, x, y, false, roll) : hand(s, X, Y, false, -aim), C = Math.cos((palm ? roll : -aim) * R), S = Math.sin((palm ? roll : -aim) * R), to = ([u, v]) => [(palm ? x : X) + u * C - v * S, (palm ? y : Y) + u * S + v * C], lit = ([a, b, c], w, l = 0) => { s.line([two(a, b, .3), b, two(b, c, .5)].map(to), w - 2, M.snout, {lift: -2.8 + l}); s.line([two(a, b, .8), two(b, c, .16)].map(to), w - 2, M.snout, {lift: -1 + l}) }          // one light only, across the row of middle joints; everything else of the fist stays his black, and beside each finger is the deepest of it: black on black one couldn't count them otherwise
  // raised: the hold he has on his staff (grips in naberius.js), closed. The four fingers come round the grip from behind towards us, each with its claw, and between them one sees the red of it; the thumb comes from the other side and lies across the first one
  const bare = s.stem          // bare: his arm comes out of the cuff, so the heel of his hand begins with a corner on each side, and not as a wedge
  if (palm) return solid(s, 1, () => {
    h.plane([...(bare ? [[1, -4.8], [2.6, -7.6]] : [[-3, -4.6], [2, -8]]), [8, -10], [15, -9], [17, -5], [17, 5], [15, 12], [11, 13.4], ...(bare ? [[5.4, 12], [3.4, 9.4], [1.4, 5]] : [[4, 11], [-3, 5]])], -4); h.plane([[bare ? 2 : -3, -4], [bare ? 3 : 2, -7.4], [6, -7], [6, 6], [bare ? 3 : 2, 8], [bare ? 2 : -3, 4.6]]); h.plane([[-1.4, -3.4], [2.4, -5.8], [4.4, -4], [3.4, 2], [0, 2.6]], 2)
    s.poly([[9.8, -9], [14.4, -9], [14.4, 13], [9.8, 13]].map(to), M.eye, {flat: true, lift: -2})
    // they lie slantwise over the grip and draw together towards the palm; each is rounded for itself and has its light on the middle joint only
    const F = [[[20.4, -7.6], [16, -7.8], [9.8, -5.4], [3.8, -1.8]], [[23.4, -1], [17, -1.2], [9.8, .8], [3.6, 4]], [[22.4, 5.6], [16.4, 5.4], [9.8, 6.8], [4, 9.8]], [[18.4, 11.8], [14.6, 11.6], [10, 12.2], [5.4, 14.8]]]
    F.forEach((f, i) => { const w = i === 3 ? 4 : 5; h.finger(f, w, {across: true, round: true}); lit(f.map(([u, v]) => [u, v - .9]), w, lamp + (lamp ? -.5 * i : i > 1 ? -1.4 : i ? -.6 : 0)); h.seam([[f[0][0] - 1, f[0][1] + w / 2], [f[1][0], f[1][1] + w / 2], [f[2][0], f[2][1] + w / 2]]) })
    const T = [[0, -4.4], [5, -10.6], [11, -11.6], [20, -7.6]]; h.finger(T, 5, {across: true}); lit([[2.6, -8.6], [5, -11.4], [11, -12.4]], 5, lamp ? lamp - .4 : -1)
  }, {up: true})
  // The other three show the back of it. It's one hand, closed always the same way right behind the guard, so that the rest of the grip is free; only his arm comes to it from another side. Everything is measured from the middle of the fist, along the blade and across it, his arm on the side of plus.
  // Drawn after a real fist on a bar, a photograph: the bar runs BEFORE the thumb and BEHIND the fingers, that's what lets one see that it goes through the hand. The thumb comes down from the wrist as a broad lobe and ends at the bar's upper edge; between it and the first finger there's a dark notch with the bar in it. The wrist is hardly more than half as wide as the fist. The first finger is the broadest, the little one sits highest, and all four go away from us under the bar, round
  const {light: own = 0} = HAND[view], [a, b] = heel || HAND[view].fist, light = own + lamp, d = turned(bare ? eased(way, [X - x, Y - y]) : way.map(v => v / (Math.hypot(...way) || 1)), -aim), n = [-d[1], d[0]], W = (u, v) => [-a + d[0] * u + n[0] * v, -b + d[1] * u + n[1] * v]          // W: from his wrist, on in the way of his arm and across it
  const skin = (p, l) => s.poly(p.map(to), M.snout, {flat: true, lift: light + l}), round = (p, l, puff = 5) => s.poly(p.map(to), M.snout, {puff, lift: light + l})
  if (behind) return solid(s, 1, () => { const T = [W(1, 4.6), [9.6, 14], [15.4, 13], [19.2, 9.6], [20.4, 5.4], [19.8, 0], [12, 0], [8, 8]]; h.plane(T); round(T, 1.4, 3); skin([[14.6, 11.8], [17.4, 9.8], [19, 6.4], [18.6, 4.4], [16.2, 4.4], [15.4, 8], [13.2, 10]], 2.8); s.line([[15, 11.8], [17.6, 9.6], [18.8, 6.4]].map(to), 1, M.snout, {lift: light + 4.4}); skin([[12, 3.8], [20, 3.8], [19.6, 1], [12, 1]], -3.2) }, {gap: 2})
  return solid(s, 1, () => {
    const more = view === "turned" ? 3.6 : 0, F = [[8.2, 4.4, -5.8, 3.7, -.3], [1.6, 5.4, -6.8, 3.2, -.2], [-4.4, 4.2, -5.6, 2.9, .2], [-9.6, 1.6, -3.4, 2.4, .7]].map(([u, v, q, e, m]) => [u, v + more, q - more * .6, e, m])          // each finger: along the grip, its knuckle, its lower end, half its width, how far its end is moved: they draw together
    const D = a < 0 ? -1 : 1, low = W(0, 4.6)[1] + D * W(0, 4.6)[0] > W(0, -4.6)[1] + D * W(0, -4.6)[0] ? 1 : -1          // D: on which side his wrist isn't, low: which corner of it is the lower one
    const back = !heel ? [W(-.6, 4.4), W(3, 4.8), [10.6, 10.4], [12.2, 7.4], [11.6, 1], [-11.6, -1], [-12.2, 4], W(5, -5.4), W(2.4, -4.6), W(-.6, -4.4)] : [...(bare ? [W(1, 5 * low), W(4.4, 6.6 * low)] : [W(-.6, 4.4 * low), W(2.4, 4.8 * low)]), [2.4 * D, 10.2], [9 * D, 8], [12.2 * D, 4.6], [11.6 * D, D], [-11.6 * D, -D], [-12.2 * D, 4], ...(bare ? [W(4, -7.4 * low), W(1, -4.8 * low)] : [W(3, -5 * low), W(-.6, -4.4 * low)])]
    h.plane(bare ? back : heel ? [W(-1.4, 4.8 * low), ...back.slice(1, -1), W(-1.4, -4.8 * low)] : [W(-1.4, 4.8), ...back.slice(1, -1), W(-1.4, -4.8)]); if (!bare) h.plane([W(-1.4, 4.8), W(-.4, 4.8), W(-.4, -4.8), W(-1.4, -4.8)], -4); round(back, -1.5, 7); if (!bare) skin([W(-.6, 4.2), W(1.2, 4.2), W(1, -4.2), W(-.6, -4.2)], -3)
    for (const [u, v] of [[5, 7.4], [-1.4, 8], [-7, 6]]) s.line([[u, v], two([u, v], W(3, 0), .55)].map(to), 1, M.snout, {lift: light - 2.4})          // the hollows between the sinews on the back of it
    F.forEach(([u, v, q, e, m], i) => { const r = p => p.map(to), c = u + m, y = (v + q) / 2
      s.poly(r([[u - e, v - 1], [u - e * .5, v + 1.6], [u + e * .5, v + 1.6], [u + e, v - 1], [u + e + m * .5, y], [c + e - .4, q + 2.6], [c + e * .5, q + .4], [c - e * .5, q + .4], [c - e + .4, q + 2.6], [u - e + m * .5, y]]), M.pelt, {flat: true, lift: .6})
      round([[u - e + .7, v - .4], [u - e * .4, v + 1.4], [u + e * .4, v + 1.4], [u + e - .8, v - .4], [u + e - .8 + m * .5, y], [c + e - 1.2, q + 3], [c - e + 1.2, q + 3], [u - e + .8 + m * .5, y]], -.9 - .25 * i, 3)
      skin([[u - e + 1, v - .6], [u - e * .4, v + 1.2], [u + e * .4, v + 1.2], [u + e - 1.2, v - .6]], 1.1 - .7 * i); skin([[c - e + 1, q + 2.8], [c + e - 1, q + 2.8], [c + e * .5, q + .8], [c - e * .5, q + .8]], -4); if (more) s.line([[c, q + 1.6], [c - .4, q - 1.4], [c + .6, q - 3.6]].map(to), [2.6, 2, 1], M.claw, {lift: 1.6 - .6 * i}); else if (HAND[view].claws) s.line([[c + .4, q + 2.4], [c, q - .4], [c - 1.4, q - 3]].map(to), [2.8, 2.2, 1], M.claw, {lift: 2 - .5 * i}); else s.dot(...to([c - .8, q + .6]), M.claw, -1.6, 1, 1) })          // the knuckles are ONE row of light, brightest at the first finger. Below, each bends away from us under the handle, into its own shadow; its claw is in his palm
    for (let i = 0; i < 3; i++) { const [u, v, q0, e, m] = F[i], [, , q1] = F[i + 1], q = Math.max(q0, q1), x = u - e; h.seam([[x + .2, v - 1.8], [x + m * .4, (v + q) / 2], [x + m, q]]) }
    for (const x of [0, 1]) h.seam([[12 + x, 10], [12.6 + x, 6], [12.2 + x, 2]])          // the notch before the thumb
  }, {gap: 2})
}
// Where the handle goes into the fist it goes into the dark: no light edge of the hand across it, and the fist's shadow on the first dots of it. Otherwise the hand lies ON it. bare: the picture before his hand came
function sinks(s, bare, [X, Y], aim) {
  const d = s.data, a = aim * R, c = Math.cos(a), n = Math.sin(a), isHand = i => d[i] !== bare[i] || d[i + 1] !== bare[i + 1] || d[i + 2] !== bare[i + 2] || d[i + 3] !== bare[i + 3]
  for (let u = -16; u < 18; u += .5) for (let v = -12; v < -1; v += .5) { const x = Math.round(X + u * c - v * n) + s.ox, y = Math.round(Y - u * n - v * c) + s.oy, i = (y * s.w + x) * 4; if (d[i] === M.rim && isHand(i)) s.put(x, y, M.dark, 0, 0, -2) }          // under his fingers there's shadow and no light edge
  for (const side of [-1, 1]) for (let v = -5; v <= 5; v += .5) {
    let last = null; for (let u = 0; u < 25; u += .5) { const w = u * side, x = Math.round(X + w * c - v * n) + s.ox, y = Math.round(Y - w * n - v * c) + s.oy, i = (y * s.w + x) * 4; if (isHand(i)) last = u }          // how far his hand reaches over it on this line
    if (last == null || last > 22) continue
    for (let u = Math.max(0, last - 1.5); u < last + 4; u += .5) { const w = u * side, x = Math.round(X + w * c - v * n) + s.ox, y = Math.round(Y - w * n - v * c) + s.oy, i = (y * s.w + x) * 4, k = u - last; if (!d[i + 3] || !bare[i + 3] || d[i] === M.claw && k >= 1) continue
      if (isHand(i)) { if (d[i] === M.rim) s.put(x, y, M.dark, 0, 0, -3) } else { d[i + 1] = 128; const deep = k < 1 ? 3 : k < 2 ? 1.4 : 0; if (128 + 16 * -deep < d[i + 3]) d[i + 3] = Math.max(1, Math.min(d[i + 3], Math.round(128 - 16 * deep))) } } }
}
// His other hand on it, the same fist turned over: its back to us, the thumb towards the point. In its own space, that's the room's turned over. thumb: only what lies behind the thing he holds
function across({elbow, wrist, aim, lamp = 0}, thumb) {
  const s = new Sheet(330, 330, 165, 210), F = fist(wrist, aim, "cut"), way = [wrist[0] - elbow[0], wrist[1] - elbow[1]]; if (thumb) return holds(s, wrist, F, "cut", 0, aim, way, true, lamp) || s
  const far = 60; s.lay(arm({elbow: [elbow[0] + far, elbow[1]], wrist: [wrist[0] + far, wrist[1]], what: "fist", way, tail: 0}), -far, 0); holds(s, wrist, F, "cut", 0, aim, way, false, lamp); return s          // far: an arm's own sheet doesn't reach across to the other side
}
// His other hand after the cut: the arm lies bent before his waist, the cuff ends beside the strap of the book, the hand is pushed through under the strap and lies on the belt, its fingers forward on his belly. Drawn before the strap, which lies over its wrist
// Everything about it is measured from the end of the cuff, to the left and down (reference/sword/belly: from cuff to knuckles as long as from there to the tips, the fingers beside one another, the thumb a little above them)
export function hooked({elbow, wrist}) {
  const s = new Sheet(150, 150, 60, 135), h = hand(s, Math.round(wrist[0]), Math.round(wrist[1]), true)
  const F = [[[18, 6.4], [23.6, 8], [27.4, 10.4], [30, 15]], [[19, 2.2], [26, 3.6], [31, 6.2], [34.6, 11.6]], [[19, -2.2], [27, -1.6], [32.4, .8], [36.8, 6.2]], [[18, -6.6], [25.4, -6.8], [31, -4.8], [36, 0]]]
  solid(s, 0, () => {
    h.plane([[-2, -5], [6, -6.6], [14, -8.4], [19, -8], [22, -2], [22, 5], [18, 9], [10, 8], [3, 6], [-2, 5]], 0); h.plane([[3, -5], [13, -7], [18, -6.4], [17, -2], [9, -1], [3, -1.4]], 2)
    F.forEach((f, i) => h.finger(f, i ? 5 : 4, {across: true})); h.finger([[9, -8], [14, -11.4], [18.6, -12.4], [25.6, -9.4]], 4, {across: true})
  }, {gap: 6, up: true})
  for (const p of [[[15, 4.4], [21, 5.6], [25.6, 6.8], [29, 9]], [[15.6, 0], [22, .8], [28, 2], [31.6, 4.6]], [[15, -4.4], [22, -4.4], [28.6, -3.4], [32.6, -1.4]]]) s.line(p.map(([x, y]) => [Math.round(wrist[0]) - x, Math.round(wrist[1]) + y]), 1, M.dark, {flat: true, lift: -3})          // three dark lines between four fingers, so that one can count them
  s.lay(arm({elbow, wrist, what: "fist", way: [wrist[0] - elbow[0], wrist[1] - elbow[1]]}), 0, 0); return s
}
// Only the closed fist from the side of its fingers, z times as large, round something that goes through it at 0,0 and points to aim
export const closed = (aim, z = 1) => zoomed(z, () => { const s = new Sheet(200, 200, 100, 100), [x, y] = fist([0, 0], aim, "palm"), W = [-x, -y]; holds(s, W, [0, 0], "palm", HAND.palm.turn(aim), aim, [1, 0]); return s })
// His whole arm with it. way: which way the sleeve comes to the wrist
// His arm with the closed fist as in sworn(), but round something else that goes through it
// back: how far the cloth gives way before his wrist, in his own measure (wrist.js), 0: the cuff lies on the hand. Then his arm comes out of it, and it's never in front of the hand. The little finger is on the side away from the point of what he holds
const bared = (way, goes, aim, view, back, skin) => { const l = Math.hypot(...way) || 1, a = -aim * R, palm = view === "palm", r = palm ? HAND.palm.turn(aim) * R : 0, h = palm ? [Math.cos(r), Math.sin(r)] : eased(way, goes), n = [-h[1], h[0]], to = palm ? n : [-Math.cos(a), -Math.sin(a)], k = n[0] * to[0] + n[1] * to[1] >= 0 ? 1 : -1; return [h, n.map(v => v * k), [5.8, 5.2], palm ? 1 : 0, back / Math.min(1, l / 24), skin, skin === M.snout ? HAND[view].light || 0 : 0] }
// How much that is in the picture. fore: how long his forearm looks there, z: how large he is. With the fists of the growing there are 7.6 dots of sleeve before the crook of his arm, with those of the blow 10
export const gives = (fore, z = 1) => (WRIST.on ? (z > 1.05 ? 7.4 : 8) * Math.min(1, fore / 27) : 0)
export function clutch({elbow, wrist, aim = 90, view = "palm", lamp = 0, bend = 0, heel = null, front = false, back = 0, skin = M.snout, F = fist(wrist, aim, view, bend)}) {          // front: his hand is bent back so far that its heel comes to lie behind the cuff
  const s = new Sheet(330, 330, 165, 210), way = [wrist[0] - elbow[0], wrist[1] - elbow[1]]; if (back) { cuff(s, elbow, wrist, bared(way, [F[0] - wrist[0], F[1] - wrist[1]], aim, view, back, skin), way); holds(s, wrist, F, view, HAND[view].turn(aim), aim, way, false, lamp, heel); return s }
  const ring = arm({elbow, wrist, what: view === "palm" ? "sword" : "fist", way, tail: 0}); if (!front) s.lay(ring, 0, 0); holds(s, wrist, F, view, HAND[view].turn(aim), aim, way, false, lamp, heel); if (front) s.lay(ring, 0, 0); return s
}
export function sworn({elbow, wrist, aim = 90, view = "palm", bend = 0, tail = 0, lamp = 0, way = [wrist[0] - elbow[0], wrist[1] - elbow[1]], other = null, hold = HOLD, ...o} = {}) {          // hold: how far behind the guard he has it, 0 right under it, where the upper one of two hands is          // other: his second hand, that comes across to it
  const s = new Sheet(330, 330, 165, 210), F = fist(wrist, aim, view, bend), G = middle(F, aim, hold), under = view === "palm"; if (other) s.lay(across(other, true), 0, 0, true)
  if (under) { draw(s, G, aim, o); s.lay(arm({elbow, wrist, what: "sword", way, tail}), 0, 0) } else { s.lay(arm({elbow, wrist, what: "fist", way, tail}), 0, 0); holds(s, wrist, F, view, 0, aim, way, true); draw(s, G, aim, o) }
  const bare = under ? null : s.data.slice(); holds(s, wrist, F, view, HAND[view].turn(aim) + bend, aim, way, false, lamp); if (bare) sinks(s, bare, F, aim); if (other) { const had = s.data.slice(); s.lay(across(other, false), 0, 0, true); sinks(s, had, fist(other.wrist, other.aim, "cut").map((v, i) => i ? v : -v), aim) } s.more = {fist: F, point: point(G, aim, o.away)}; return s
}

// What the blade leaves behind it in the one or two pictures of the cut: one round bow, as broad as the blade is long where the blade is, thinner and darker behind it, ending in a hair. First it is the blade, black and silver, then its blood. The streaks in it lie along the way.
// from: how far the blade has turned to get here, in degrees; shift: where the fist was when it began, from where it is now. part: "front" the piece next to the blade, over everything; "back" the rest, behind his heads, for it comes over them from behind
export function bow({aim = 192, from = -130, shift = [0, -30], part = "front", turns = .42, gone = 0, rest = 0} = {}) {          // rest: the part of the way that is still before the blade. gone: how much of it has fallen to pieces already, the thin end first
  const s = new Sheet(330, 330, 165, 210), {round, floor, min, max} = Math, seen = new Map(), N = 420, whole = k => rest + (1 - rest) * k, stood = k => [aim + from * (whole(k) - rest), shift.map(v => v * (whole(k) ** 1.3 - rest ** 1.3)), ROOT + LONG * (1 - .15 * whole(k)) + HOLD]          // stood: how the blade stood there, its direction, his fist, the point's way from it
  for (let i = N; i >= 0; i--) {
    const k = i / N; if (part === "front" ? k > turns : k <= turns) continue          // k: 0 at the blade, 1 at the end of the tail
    const [a, H, far] = stood(k), thick = 44 * (1 - k) ** 1.1 * min(1, .16 + 6 * k) + 1.6
    for (let r = far; r >= far - thick; r -= .5) { const [x, y] = turned([r, 0], a), X = round(H[0] + x), Y = round(H[1] + y); seen.set(X * 999 + Y, [X, Y, k, (far - r) / thick, (far - r)]) }
  }
  const put = (X, Y, m, l) => s.put(X + 165, Y + 210, m, 0, 0, l)
  for (const [X, Y, k, f, d] of seen.values()) {
    const lane = floor(d / 1.6), long = soft(lane * 7.3 + 3, k * 5 + lane * 1.9), fine = soft(lane * 3.1, k * 9 + 40)          // each lane of it, a dot or two wide, has its own light and its own tears, long ones
    if (f > .16 && long < (f - .16) * (1.02 + .9 * max(0, 1 - k * 5)) + k * .12 || gone && long < gone * (.45 + 1.3 * k + .5 * f)) continue
    if (gone) { put(X, Y + round(gone * 7 * (1 - fine)), long > .72 ? M.eye : M.throat, (long > .72 ? -1.6 : -.8) - 1.2 * k - 1.6 * gone); continue }
    if (d < 1 && k < .9) { k < .34 ? put(X, Y, M.batRim, 1.2 - k * 5) : put(X, Y, M.eye, -.4 - 2.4 * k); continue }          // the way of the point itself
    if (d < 2.6 && k < .8) put(X, Y, M.eye, -.2 - 2.4 * k)          // the brightest blood is one line, right behind the point
    else if (long > .7 && k < .6 && f < .5) put(X, Y, M.eye, -1.8 - 1.8 * k)
    else put(X, Y, M.throat, (long > .5 ? .2 : long > .34 ? -.9 : -2) - 1.1 * k - 1.6 * f * (1 - k) + (k < .3 ? .3 : 0))
  }
  // what the point has thrown off: threads and drops just outside the bow, long along the way
  if (part === "front" && !gone) for (const [k, out, l] of [[.035, 5, 5], [.09, 3, 3], [.13, 8, 4], [.2, 4, 6], [.27, 9, 3], [.33, 4, 3]]) { const [a, H, far] = stood(k), at = r => { const [x, y] = turned([far + out, r], a); return [H[0] + x, H[1] + y] }; s.line([at(0), at(-l)], [2, 1], M.eye, {flat: true, lift: -.9 - 3 * k}) }
  return s
}
// Where the point stands on the stone: the shadow of the blade, a short crack it has made, and a little of its blood that runs into it. 0,0 is the point
export function touch({pool = 1} = {}) {
  const s = new Sheet(60, 24, 36, 12); s.line([[-20, -2.4], [-9, .4], [2, 1.4]], [1, 2.4, 3], M.dark, {flat: true, lift: -1})
  for (const p of [[[1, 1], [6, 2], [9, 1.4], [14, 3]], [[0, 1], [-4, 4], [-3, 6]], [[6, 2], [8, 4.4]]]) { s.line(p.map(([x, y]) => [x, y + 1]), 1, M.rock, {flat: true, lift: 3}); s.line(p, 1.2, M.dark, {flat: true, lift: -2}) }
  if (pool) { s.poly([[-6, 1], [-2, -.4], [4, 0], [7, 1.6], [3, 3.2], [-3, 3]], M.throat, {flat: true, lift: -.6}); s.line([[-3, 1.2], [2, 1]], 1, M.eye, {flat: true, lift: -1}); s.dot(10, 0, M.throat, 0, 2, 1); s.dot(-10, 3, M.throat, 0, 1, 1) }
  return s
}
