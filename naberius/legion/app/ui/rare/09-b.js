// What the house of number nine is made of: its stone, the room with the pot, the side of the one who lives in the water, and the door. Painted once, beforehand; 09-a.js sets it in its place.
import {MAT as M, Sheet, cloud, grain, soft, smooth, zoomed} from "../paint.js"
import {flyer, head} from "../bat.js"
import {hang} from "../flock.js"
import {C} from "./09-a.js"
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wob = (x, k, s = 0) => (cloud(x * k + s, s * 3.7 + 1.3) - .5) * 2, mix = (a, b, k) => a + (b - a) * k
// Broken stone, as the cave has it: every piece a small plane that leans its own way, with a crack between two of them
function stone(x, y, size, seed = 0) { const gx = Math.floor(x / size), gy = Math.floor(y / size); let a = 1e9, b = 1e9, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const u = gx + i, v = gy + j, px = (u + .15 + .7 * grain(u + seed, v)) * size, py = (v + .15 + .7 * grain(v, u + seed + 31)) * size, d = Math.hypot(x - px, (y - py) * 1.15); if (d < a) { b = a; a = d; id = u * 57 + v * 131 + seed } else if (d < b) b = d } return {crack: b - a, nx: grain(id, 3) - .5, ny: grain(id, 8) - .5, tone: grain(id, 5)} }
const rocky = (s, x, y, {size = 13, seed = 0, nx = 0, ny = 0, lift = 0, m = M.rock} = {}) => { const c = stone(x + 3 * soft(x * .2, y * .2), y, size, seed), cr = c.crack < 1; s.put(x + s.ox, y + s.oy, m, nx + c.nx, ny + c.ny * .9 - (cr ? .3 : 0), lift + (c.tone - .5) * .9 + (cr ? -1.4 : c.crack < 2 ? .3 : 0)) }
// ---- the stone between two floors: its cut edge, and the round wall of the hole. high: how thick. flags: what lies on top. old: bones in it
function band(high, seed, {old = 0, wet = false, soot = false, bed = false} = {}) {
  const face = new Sheet(420, high), wall = new Sheet(400, high)
  for (const [s, k] of [[face, 0], [wall, 1]]) {
    for (let y = 0; y < high; y++) for (let x = 0; x < s.w; x++) { const u = y / high, l = (k ? -1.5 : -.5) - .7 * u; rocky(s, x, y, {size: 15, seed: seed + k * 40, ny: y < 2 ? -.9 : 0, lift: l + (y < 2 ? 1.6 : y < 5 ? -.9 : 0) - (high - y < 4 ? 1.2 : 0)}) }
    if (!bed) for (let x = 0; x < s.w; x++) { const j = (x + 7 * seed) % 31; if (j === 0) for (let y = 0; y < 5; y++) s.put(x, y, M.dark, 0, 0, 0); s.put(x, 5, M.dark, 0, 0, 0) }          // the flags one walks on up there
    for (let i = 0; i < old; i++) { const x = 30 + (i * 97 + seed * 31) % (s.w - 70), y = high * (.42 + .3 * grain(i, seed)), w = 11 + 9 * grain(seed, i); s.group(() => { s.line(smooth([[x, y + 5], [x + w * .5, y], [x + w * 1.4, y - 1], [x + w * 2, y + 6]], 5, false), [4.4, 3.4, 4], M.fossil, {lift: -.4 - k}); s.poly(smooth([[x - 3, y + 2], [x + 1, y + 1], [x + 3, y + 6], [x, y + 9], [x - 3, y + 7]], 3), M.fossil, {puff: 2, lift: -.2 - k}) }, M.dark, -2) }
    if (soot) for (let x = 0; x < s.w; x++) { const h = 8 + 10 * soft(x * .11, seed); for (let y = Math.floor(high - h); y < high; y++) if (grain(x, y) < (y - high + h) / h * 1.3) s.put(x, y, M.dark, 0, 0, 1) }
    if (wet) for (let i = 0; i < 26; i++) { const x = 6 + (i * 53) % (s.w - 12), l = high * (.3 + .6 * grain(i, 4)); for (let y = 6; y < l; y++) if (grain(i, y >> 2) > .3) s.put(x + Math.round(1.4 * Math.sin(y * .2 + i)), y, M.rock, 0, -.6, 1.2) }
  } return {face, wall}
}
// ---- the kitchen
const wings = (z, o) => zoomed(z, () => flyer({room: 1, ...o})).trimmed()
function kitchen() {
  const w = 316, h = 108, s = new Sheet(w, h, 140, 0); for (let y = 0; y < h; y++) for (let x = -140; x < w - 140; x++) { const row = Math.floor(y / 9), off = row % 2 * 8, col = Math.floor((x + off + 400) / 17), jx = (x + off + 400) % 17, joint = y % 9 === 0 || jx === 0; s.put(x + 140, y, M.rock, (grain(col, row) - .5) * .5, joint ? .3 : y % 9 === 1 ? -.7 : (grain(row, col) - .5) * .4, (joint ? -1.6 : -.7) + .7 * (grain(col, row * 3) - .5) - .8 * Math.max(0, 1 - y / 26)) }
  return s
}
// One that sits on an edge as they do when nobody holds them: on its thumbs, like on stilts, the elbows higher than its back and the breast hanging between them. The skin goes from the wrist to the flank and hangs under the forearm like a wet coat, and the long fingers lie in it. 0,0 is the edge under it. a, b: how far its left and its right hand have gone out, low: how deep its head hangs
function crouches({a = 0, b = 0, low = 0, lean = 0, ...o} = {}) {
  const s = new Sheet(110, 90, 55, 62), arm = (d, k) => {
    const S = [d * 5 + lean, -9.6], E = [d * (17.4 + 3 * k) + lean, -23 + 5 * k], W = [d * (22 + 7 * k) + lean * .3, -1 + 2 * Math.abs(k)], F = [d * 5.4 + lean, -1], on = t => [mix(E[0], W[0], t), mix(E[1], W[1], t)], hem = [on(.7), [mix(W[0], F[0], .24), -10], [mix(W[0], F[0], .38), -4.6], [mix(W[0], F[0], .56), -7.6], [mix(W[0], F[0], .74), -1.6], F]
    s.group(() => { s.poly([S, E, ...hem], M.batSkin, {puff: 3, lift: .4, tilt: [d * .2, .1]}); for (const i of [2, 4]) s.line([on(.04), hem[i]], 1, M.batArm, {lift: 1.4}); s.line([S, E], [3.6, 2.8], M.batArm, {lift: 0}); s.line([E, on(.5), W], [4, 3, 2.2], M.batArm, {lift: 1.4}) }, M.batRim); s.line([E, [E[0] + d * .6, E[1] - 2.4]], 1.6, M.batRim, {lift: 1}); s.line([W, [W[0] + d * 3, W[1] + 1.2]], [2, 1.4], M.claw, {lift: 0})
  }
  arm(-1, a); arm(1, b); const y = -3.6 + 6 * low, x = lean * 1.8
  s.group(() => { s.poly(smooth([[-7 + lean, 0], [-8 + lean, -8], [-5 + lean, -15], [5 + lean, -15], [8 + lean, -8], [7 + lean, 0], [4, 3], [-4, 3]], 3), M.bat, {puff: 5, lift: -.2}); const tuft = i => [x + (i - 4.5) * 2.1, (i % 2 ? 5.4 : 1.6) + (i === 5 || i === 3 ? 1.6 : 0) + low * 2]; s.poly([[x - 8.6, -7], ...Array.from({length: 10}, (_, i) => tuft(i)), [x + 8.6, -7]], M.pelt, {puff: 4, lift: 1.7}) }, M.batRim)
  head(s, x, y, o); return s
}
const BIG = .66, cook = (z, o) => zoomed(z, () => crouches(o)).trimmed(), hung = (kind, o) => edged(hang(kind, o).trimmed())
// The ones that hang are the same that hang in his cave. There the wall is behind them, here black iron: so they have an edge all round
function edged(s) { const {w, h, data} = s, was = Uint8Array.from(data), full = (x, y) => x >= 0 && y >= 0 && x < w && y < h && was[(y * w + x) * 4 + 3] > 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (full(x, y) && was[i] !== M.batEar && !(full(x - 1, y) && full(x + 1, y) && full(x, y - 1) && full(x, y + 1))) { data[i] = M.batRim; data[i + 1] = data[i + 2] = 128; data[i + 3] = 128 + (y < h * .3 ? -10 : 4) } } return s }
// One of them from the side, on its way along the edge to the left: the near arm like a tent pole, its elbow over the back, the far one ahead, the head low before both. go: the near hand comes after, low: the head hangs into the pot
function sideways({go = 0, low = 0} = {}) {
  const s = new Sheet(110, 90, 55, 62), E = [6 - 2 * go, -29], W = [-2 - 5 * go, -.4 - 3 * go * (1 - go) * 4], F = [15, -1], on = t => [mix(E[0], W[0], t), mix(E[1], W[1], t)], hy = -8 + 7 * low
  s.group(() => { s.line([[-6, -11], [-13, -17], [-16 + 4 * go, -.4]], [3, 2.8, 2], M.batArm, {lift: -.8}); s.poly([[-6, -11], [-13, -17], [-14 + 3 * go, -5], [-8, -5]], M.batSkin, {flat: true, lift: -1.4}) }, M.batRim, -.6)          // the arm on the other side
  s.group(() => { s.poly(smooth([[-9, -9], [-7, -14], [2, -16], [12, -12], [17, -6], [16, -2.6], [8, -4], [-3, -5]], 3), M.bat, {puff: 6, lift: -.1}); s.poly([[-10, -12], [-3, -16], [1, -13], [2, -6], [-1, -8], [-3, -3], [-5, -7], [-8, -3], [-10, -7]], M.pelt, {puff: 4, lift: 1.5}) }, M.batRim)
  s.group(() => { s.line([[13, -5], [16, -3], F], [3.4, 2.6, 2], M.batArm, {lift: -.2}); s.poly([[4, -14], E, on(.7), [3 - 3 * go, -5.6], [7, -9.6], [11, -2.6], [14, -6], [19, -3], [15, -12]], M.batSkin, {puff: 3, lift: .5}); for (const q of [[3 - 3 * go, -5.6], [11, -2.6], [19, -3]]) s.line([on(.04), q], 1, M.batArm, {lift: 1.4}); s.line([[5, -13], E], [3.6, 2.8], M.batArm, {lift: .2}); s.line([E, on(.5), W], [4, 3, 2.2], M.batArm, {lift: 1.5}) }, M.batRim); s.line([E, [E[0] - .8, E[1] - 2.6]], 1.6, M.batRim, {lift: 1}); s.line([W, [W[0] - 3, W[1] + 1.2]], [2, 1.4], M.claw)
  const X = -14, h = p => p.map(([x, y]) => [X + x, hy + y]); s.group(() => { for (const [d, l] of [[2.6, -1], [-.6, .4]]) { s.poly(h([[d, -4], [d + .8, -17.4], [d + 5.8, -11.4], [d + 5, -3]]), M.bat, {puff: 2, lift: l}); s.poly(h([[d + 1.2, -4.6], [d + 1.6, -14.4], [d + 4.2, -10], [d + 3.8, -4]]), M.batEar, {flat: true, lift: l - 1.4}) } s.poly(smooth(h([[5, -4], [1, -6], [-4, -4.4], [-8.4, -.6], [-8.6, 1.8], [-4, 2.8], [2, 3.4], [6, 1]]), 3), M.bat, {puff: 4, lift: .5}) }, M.batRim); s.dot(X - 2, hy - 2, M.eye, 1, 2, 1); s.dot(X - 9, hy, M.nose, 0, 1, 2); s.dot(X - 6, hy + 3, M.bone, .6, 1, 2); return s
}
// And one that turns its back on us and looks into the pot: two elbows, the fur down its back, two ears from behind. looks: over its shoulder, low: right down into it
function from_behind({low = 0, looks = 0} = {}) {
  const s = new Sheet(110, 90, 55, 62), y = 4 * low; for (const d of [-1, 1]) { const E = [d * 18.4, -21 + 2 * low - (d > 0 ? 1.6 : 0)], W = [d * (22 + (d > 0 ? 2 : 0)), -1.4], hem = [[d * 21, -7], [d * 16, -9], [d * 13, -4], [d * 9.4, -7], [d * 6, -1.4]]; s.group(() => { s.poly([[d * 5, -13 + y], E, ...hem], M.batSkin, {puff: 3, lift: -.2, tilt: [d * .2, 0]}); s.line([E, hem[2]], 1, M.batArm, {lift: 1}); s.line([[d * 5, -12 + y], E], [3.6, 2.8], M.batArm, {lift: -.2}); s.line([E, [d * 21, -11], W], [4, 3, 2.2], M.batArm, {lift: 1}) }, M.batRim); s.line([E, [E[0] + d * .6, E[1] - 2.4]], 1.6, M.batRim, {lift: 1}) }
  const X = looks * 2.4, hy = -15 + 7 * low; s.group(() => { for (const d of [-1, 1]) s.poly([[X + d * 1.6, hy - 3], [X + d * 5.4, hy - 12.4], [X + d * 8, hy - 8], [X + d * 6.6, hy - 1]], M.bat, {puff: 2, lift: .9}); s.poly(smooth([[X - 6.6, hy + 3], [X - 6, hy - 3], [X, hy - 5.4], [X + 6, hy - 3], [X + 6.6, hy + 3], [X, hy + 6]], 3), M.bat, {puff: 5, lift: .4}); if (looks) s.poly(smooth([[X + looks * 4, hy - 1], [X + looks * 9.4, hy + 1], [X + looks * 9, hy + 3.4], [X + looks * 3, hy + 4]], 2), M.bat, {puff: 2, lift: 1}) }, M.batRim); if (looks) { s.dot(X + looks * 5, hy, M.eye, 1, 2, 1); s.dot(X + looks * 9, hy + 1, M.nose, 0, 1, 2) }
  s.group(() => { s.poly(smooth([[-8, 0], [-8.6, -8], [-6, -14 + y], [6, -14 + y], [8.6, -8], [8, 0], [0, 3]], 3), M.bat, {puff: 6, lift: 0}); const f = Array.from({length: 7}, (_, i) => [(i - 3) * 1.9, i % 2 ? -3.4 : i === 3 ? 0 : -1]); s.poly([[-6.4, -14 + y], [6.4, -14 + y], ...f.reverse()], M.pelt, {puff: 4, lift: 1.3}); s.line([[0, -13 + y], [0, -4]], 1, M.pelt, {lift: -.6}) }, M.batRim); for (const d of [-1, 1]) s.line([[d * 4, 1], [d * 5, 3.4]], [2, 1.4], M.claw); return s
}
const ODD = [[{go: 0}, {go: 1}, {go: 0, low: 1}], [{}, {low: 1}, {looks: 1}, {looks: -1}]], odd = (k, o) => zoomed(BIG, () => (k ? from_behind(o) : sideways(o))).trimmed()
export const COOKS = [{}, {a: .7, b: -.3}, {a: -.3, b: .7}, {a: .5, b: .5, low: 1}, {a: .5, b: .5, low: .8, blink: 1}, {look: 1, lean: 1.6, b: .5}, {look: -1, lean: -1.6, a: .5}, {a: .3, b: -.2, mouth: .8}]
// The pot: it hangs together out of one plate, black outside, with a rim one could sit on. 0,0 is the ground under its middle
// What is scratched into the plate: his three heads, the one in the middle from the front, the others looking away from it
const WHOSE = [".....#.....#.....", ".....##...##.....", "...#.#######.#...", "..##.#######.##..", ".###.#.###.#.###.", "####.#######.####", "##.#..#####..#.##", "...#..#####..#...", "..##...###...##..", ".......###.......", "........#........"]
export const POT = {w: 41, rim: -58, high: 50}
function pot(boil) {
  const s = new Sheet(120, 90, 60, 78), {w, rim} = POT
  for (const x of [-26, 26]) s.group(() => s.line([[x * .8, -14], [x, -4], [x * 1.14, 1]], [7, 5, 6], C.pot, {lift: -1.4}), M.dark, 0)
  s.group(() => {
    s.poly(smooth([[-w, rim + 5], [-w - 1, rim + 15], [-w + 3, rim + 30], [-w + 13, rim + 42], [-12, rim + 48], [12, rim + 48], [w - 13, rim + 42], [w - 3, rim + 30], [w + 1, rim + 15], [w, rim + 5]], 5), C.pot, {puff: 15, lift: -.6})
    s.poly(smooth([[-w - 4, rim + 2], [-w + 6, rim - 4], [0, rim - 6.4], [w - 6, rim - 4], [w + 4, rim + 2], [w - 4, rim + 7], [0, rim + 10], [-w + 4, rim + 7]], 5), C.pot, {puff: 3, lift: .5})
  }, M.dark, 0)
  s.poly(smooth([[-w + 2, rim + 1.4], [-w + 9, rim - 2], [0, rim - 4], [w - 9, rim - 2], [w - 2, rim + 1.4], [w - 9, rim + 4.6], [0, rim + 6.6], [-w + 9, rim + 4.6]], 5), C.warm[0], {flat: true}); for (let i = 0; i < 13; i++) { const a = i * 2.4 + boil * .7, x = (w - 9) * .9 * Math.cos(a * 1.7) , y = rim + 1.4 + 3 * Math.sin(a * 2.3); s.dot(x, y, C.warm[1 + (i + boil) % 2], 0, 3 - i % 2, 1) }
  for (const d of [-1, 1]) { s.group(() => s.line(smooth([[d * (w + 1), rim + 10], [d * (w + 9), rim + 10], [d * (w + 10), rim + 19], [d * (w + 2), rim + 21]], 4, false), 3, C.pot, {lift: 0}), M.dark, 0); for (const y of [12, 26]) s.dot(d * (w - 4), rim + y + 6, C.pot, 1.4, 2, 2) }
  return s
}
// What burns under it: long tongues round its belly. i: which picture
const tongue = (s, x, y, h, w, lean, m = M.flame) => { for (let j = 0; j < h; j++) { const v = j / h, half = w * Math.sin(Math.PI * Math.min(1, .25 + v * .82)) * (1 - v * .45) * .5, c = x + lean * v * v * h * .3; for (let i = -Math.ceil(half); i <= half; i++) { if (Math.abs(i) > half) continue; const k = 1 - Math.abs(i) / (half + .6); s.put(Math.round(c + i) + s.ox, Math.round(y - j) + s.oy, m, 0, 0, v > .82 ? -1 : k * (1 - v) > .52 ? 4 : k * (1.25 - v) > .5 ? 2 : k > .36 ? .8 : -1) } } }
function fire(i, back) {
  const s = new Sheet(120, 60, 60, 52); if (!back) for (const [x, r, d] of [[-24, 6, .1], [-4, 7, -.06], [18, 6, .12], [32, 5, -.1]]) s.group(() => s.line([[x - 17, 3 + 17 * d], [x + 17, 3 - 17 * d]], [r, r * .9], M.char, {lift: 1.2, tone: (a, b) => (grain(a >> 1, b) > .74 ? 1.8 : 0)}), M.dark, 0)
  for (const [k, x] of (back ? [-38, -27, -13, 2, 15, 29, 39] : [-33, -20, -9, 7, 21, 34]).entries()) { const a = i * 2.1 + k * 1.9; tongue(s, x + 1.2 * Math.sin(a), back ? 0 : 3, (back ? 24 : 12) + (back ? 9 : 5) * Math.sin(a * 1.3 + k), back ? 11 : 8, Math.sin(a) * .5) } return s
}
// The spoon: as long as three of them, and two of them have to pull. at: where it is on its round, 0 to 1
function spoon(at) {
  const s = new Sheet(150, 110, 60, 100), a = at * Math.PI * 2, x0 = 17 * Math.cos(a), y0 = POT.rim + 1 + 2.6 * Math.sin(a), x1 = 34 + 9 * Math.cos(a), y1 = POT.rim - 33 + 3 * Math.sin(a), on = k => [mix(x0, x1, k), mix(y0, y1, k)]
  s.group(() => s.line([on(0), on(1.18)], [3, 2.6], M.wood, {lift: 2}), M.dark, 0); return {s, on, a}
}
// ---- the side of somebody. It comes out of the dark at the right, is there for a long time, and goes again. 0,0: the hole's edge, where his back begins
export const HIDE = {w: 128, h: 742, collar: 300}
export const edge = y => { const {h} = HIDE, a = clamp(y / 150), z = clamp((h - y) / 210); return 118 - 82 * Math.sqrt(1 - (1 - a) ** 2) * (1 - (1 - z) ** 2.4) + 9 * Math.exp(-(((y - 262) / 60) ** 2)) - 13 * Math.exp(-(((y - 455) / 95) ** 2)) - 7 * Math.exp(-(((y - 165) / 50) ** 2)) + 2 * wob(y, .03, 4) + wob(y, .11, 8) }
// Where he looks out of it, before the collar comes: a small eye in a great deal of old skin
export const EYE = {x: 79, y: 228}
const round = (x, y) => { const X = x - EYE.x, Y = y - EYE.y - .1 * X; return ((Math.abs(X) / 1.62) ** 1.55 + Math.abs(Y * (Y < 0 ? .86 : 1)) ** 1.55) ** (1 / 1.55) }
const fin = [[0, -34], [-11, -21], [-24, -2], [-32, 19], [-33, 27], [-28, 24.6], [-26, 31], [-21, 27], [-18, 34], [-13, 30.4], [-9, 37], [-4, 33], [1, 40]]          // worn: its back edge has been in many mouths
function* hide() {
  const {w, h, collar} = HIDE, s = new Sheet(w, h), F = 560, near = y => Math.exp(-(((y - collar - 14) / 74) ** 2))
  { const e = edge(F); s.group(() => s.poly(fin.map(([x, y]) => [x + e + 8, y + F]), C.hide, {puff: 5, lift: .1, tone: (x, y) => 1.2 * (soft(x * .3 + 5, y * .3) - .5) - (Math.sin((x * .5 + y) * .34) > .9 ? .7 : 0)}), M.dark, 0) }
  for (let y = 0; y < h; y++) { if (y % 40 === 0) yield; const e = edge(y), slope = (edge(y + 6) - edge(y - 6)) / 12; for (let x = Math.ceil(e); x < w; x++) {
    // speckled in clouds; the folds go across him, close and deep behind his head, wide and shallow further on
    const d = x - e, bend = clamp(1 - d / 50), k = near(y), run = y + .1 * x + 7 * soft(x * .028, y * .035) + 2.4 * soft(x * .11, y * .06), f = Math.sin(run * (k > .3 ? .52 : .2)), deep = k > .3 ? .3 + k : .42, cr = f > .88 && soft(x * .06 + 3, y * .12) > .3, cloudy = cloud(x * .055 + 4, y * .05) - .5, speck = soft(x * .55, y * .5) + .5 * cloudy
    s.put(x, y, C.hide, -.95 * bend, slope * bend * .9 - .16 - deep * .8 * Math.cos(run * (k > .3 ? .52 : .2)), .1 + 1.9 * cloudy + (speck > .84 ? 1.3 : speck < .14 ? -.8 : 0) - (cr ? 1.9 * deep : f < -.7 ? -.5 * deep : 0) - (d < 1 ? -.9 : 0))
  } }
  // Round the eye the skin lies in rings like water round a stone, close at the lid and wider further out, and out of both corners the folds go on over his whole face. It's bare there, and darker
  for (let y = EYE.y - 40; y < EYE.y + 38; y++) for (let x = Math.ceil(edge(y)); x < w; x++) {
    const X = x - EYE.x, Y = y - EYE.y - .1 * X, q = round(x, y) + 5 * (soft(x * .07 + 2, y * .09) - .5) + 1.4 * (soft(x * .2, y * .2) - .5), k = clamp((32 - q) / 15), bend = clamp(1 - (x - edge(y)) / 50), a = Math.log(Math.max(q, 5) / 11.5) / Math.log(1.3), i = Math.floor(a), at = a - i, there = i < 1 || soft(Math.atan2(Y, X) * 2.1 + 20 + i * 7, i * 3) > .3, far = Math.abs(X) > 17 && Math.abs(Y - .05 * Math.abs(X)) < 15, ray = (Y + .0035 * X * X * Math.sign(Y || 1) + 2 * soft(X * .08, 4)) / 4.6, r = ray - Math.floor(ray)
    if (k > 0 && soft(x * .4, y * .4) < k * 2.4) s.put(x, y, C.hide, X / 27 * .8 - .7 * bend + (there ? .5 * (at - .5) * Math.sign(X) * Math.min(1, Math.abs(X) / 14) : 0), Y / 21 * .8 + (there ? 1.1 * (at - .5) * Math.sign(Y) * Math.min(1, Math.abs(Y) / 5) : 0), -.1 + (there ? (at > .3 ? .5 : -.4) - (at < .17 ? 1.7 * Math.min(1, k * 1.6) : 0) : 0) + .9 * (soft(x * .5, y * .5) - .5))
    if (far && Math.abs(X) < 62 && r < .2 && soft(x * .1 + 8, Math.floor(ray) * 3) > .3) s.put(x, y, C.hide, -.6 * bend, -.3, -1.9 * clamp((62 - Math.abs(X)) / 26))
  }
  // Old scars, thin and pale, all across him and nearly all one way; each lot was somebody else
  const r = i => grain(i, 77); for (let g = 0; g < 22; g++) { const y0 = 40 + 31 * g + 14 * r(g), x0 = edge(y0) + 6 + 74 * r(g + 40), n = 3 + Math.floor(7 * r(g + 80)), long = 9 + 34 * r(g + 120), tilt = -.16 + .1 * (r(g + 160) - .5), gap = 2.6 + 2.4 * r(g + 200); if (y0 > collar - 8 && y0 < collar + 36 || y0 > h - 60 || Math.abs(y0 - EYE.y) < 36) continue; for (let i = 0; i < n; i++) { const l = long * (.6 + .5 * grain(g, i)), x = x0 + 3 * grain(i, g); for (let a = 0; a < l; a++) { const X = Math.round(x + a), Y = Math.round(y0 + i * gap + tilt * a + .8 * Math.sin(a * .12 + g)); if (X < w && X > edge(Y) + 1 && grain(X >> 1, Y) > .16) s.put(X, Y, C.pale, 0, -.3, -.9 - 1.1 * Math.abs(a / l - .5)) } } } yield
  // What sits on him sits where others sit: rings with a hole, so close that they push each other. In the middle the old ones, at the edge the young, on skin that they've stained
  for (const [cx, cy, R, q] of [[93, 170, 27, 1], [54, 268, 11, .75], [104, 372, 15, .85], [70, 470, 25, 1], [112, 640, 22, .95]]) {
    for (let y = -R - 5; y <= R + 5; y++) for (let x = -R - 5; x <= R + 5; x++) { const X = cx + x, Y = cy + y, d = Math.hypot(x, y * 1.25) / (R + 4) + .5 * (soft(X * .16, Y * .16) - .5); if (d < 1 && X < w && X > edge(Y)) s.put(X, Y, C.pale, -.3, -.2, -1.5 + .9 * (soft(X * .5, Y * .5) - .5) + .5 * (1 - d)) }
    for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const x = (i + (j & 1) * .5) * 6.8 * q + 3.4 * (grain(i + 9, j + cx) - .5), y = j * 5.8 * q + 3 * (grain(j + cy, i) - .5), d = Math.hypot(x, y * 1.2) / R; if (d > 1.12 || d > .6 && grain(i * 3 + cx, j * 5) < (d - .5) * 1.3) continue; const z = (4.3 - 2 * d) * q * (.75 + .4 * grain(i, j + cy)), X = cx + x, Y = cy + y; if (X - z < edge(Y) + 1 || X + z > w) continue
      s.group(() => s.poly(Array.from({length: 7}, (_, k) => [X + z * Math.cos(k * .9 + i), Y + z * .9 * Math.sin(k * .9 + i)]), C.pale, {puff: z * .9, lift: 2.6 - 1.1 * d}), M.dark, 0); s.dot(X - (z > 2.6 ? 1 : .5), Y - (z > 2.6 ? 1 : .5), M.dark, 0, z > 2.6 ? 2 : 1, z > 2.6 ? 2 : 1) } yield }
  // the collar: leather as thick as a door, iron in it, and a plate that says whose he is
  const y0 = collar, sag = x => 9 * Math.sin((x - 30) / 98 * Math.PI) * .8, E = Math.floor(edge(y0 + 16)), turn = x => Math.max(0, 1 - (x - E) / 26), rise = x => -7 * turn(x) ** 2          // it goes round him: towards the edge it runs up and away, narrower and darker
  for (const [o, d] of [[-5, -1], [35, 1]]) for (let k = 0; k < 5; k++) s.line(Array.from({length: 22}, (_, i) => { const x = Math.min(w, Math.floor(edge(y0 + o)) + 2 + i * 6); return [x, y0 + o + d * k + sag(x) + rise(x)] }), 1, C.hide, {lift: [1.4, 1.8, 1.2, .4, -.4][k] - (d > 0 ? .8 : 0)})          // the skin bulges a little above it and below
  { const top = [], low = []; for (let x = E; x < w + 6; x += x < E + 28 ? 3 : 7) { top.push([x, y0 + sag(x) + rise(x) + 2.4 * turn(x)]); low.push([x, y0 + 30 + sag(x) + rise(x) - 2.4 * turn(x)]) } const dim = x => (x < E + 2 ? -3.4 : x < E + 4 ? -2.4 : x < E + 7 ? -1.5 : x < E + 11 ? -.7 : 0), off = x => dim(Math.round(x)); s.poly([...top, ...[...low].reverse()], M.coat, {puff: 6, lift: -.6, tone: off}); for (const l of [top, low]) s.line(l, 1, M.dark, {flat: true}); for (const o of [4, -4]) s.line((o > 0 ? top : low).map(([x, y]) => [x, y + o]), 1, M.gold, {lift: -1.6, tone: off}) }
  for (const [at, z] of [[2, .3], [7, .5], [16, .72], [29, .9], [46, 1], [63, 1], [80, 1], [97, 1]]) { const x = E + at, y = y0 + 15 + sag(x) + rise(x); if (x < w + 5) s.group(() => s.poly([[x - 5 * z, y], [x, y - 5], [x + 5 * z, y], [x, y + 5]], M.iron, {puff: 5, lift: .2 - (at < 4 ? 2.6 : at < 9 ? 1.4 : at < 18 ? .5 : 0)}), M.dark, 0) }          // the studs come closer together, and the last is only half a one
  const X = E + 31, Y = y0 + 33 + sag(X); s.group(() => s.line(Array.from({length: 15}, (_, i) => [X + 6 * Math.cos(i * Math.PI / 7), Y + 3 + 6 * Math.sin(i * Math.PI / 7)]), 2.6, M.iron, {lift: .6}), M.dark, 0)
  s.group(() => s.poly(smooth([[X - 14, Y + 22], [X - 10, Y + 11], [X, Y + 7.6], [X + 10, Y + 11], [X + 14, Y + 22], [X + 10, Y + 33], [X, Y + 37], [X - 10, Y + 33]], 4), M.gold, {puff: 3, lift: -.5}), M.dark, 0)
  s.line(Array.from({length: 21}, (_, i) => [X + 9.6 * Math.cos(i * Math.PI / 10), Y + 22 + 9.6 * Math.sin(i * Math.PI / 10)]), 1, M.dark, {flat: true}); WHOSE.forEach((l, y) => [...l].forEach((c, x) => { if (c === "#") s.put(Math.round(X) + x - 8 + s.ox, Math.round(Y) + 17 + y + s.oy, M.dark, 0, 0, -1) }))
  return s
}
// The eye itself. gaze: which way it looks, up to 1 to each side; shut: 0 is as wide as it still gets, at 1 only a bent line is left
function eyes([gx, gy], shut) {
  const s = new Sheet(56, 40, 28, 20), arc = (x, p) => Math.max(0, 1 - (x / 16.5) ** 2) ** p, top = x => 1 + .1 * x - 7.6 * (1 - shut) * arc(x, .42) + 3.6 * shut * arc(x, 1), low = x => 1 + .1 * x + (5.8 - 1.4 * shut) * arc(x, 1), ix = 1 + 5.4 * gx, iy = .2 + 2 * gy
  for (let y = -19; y < 20; y++) for (let x = -17; x <= 17; x++) { const a = top(x), b = low(x); if (y < a || y > b) continue; const d = Math.hypot((x - ix) / 8.2, (y - iy) / 7.4), p = Math.hypot((x - ix) / 4.7, (y - iy) / 2.7), wet = shut < 1 && y > b - 1.1 && Math.abs(x) < 14 - 5 * shut, over = y - a < 2 ? -1.3 : 0
    if (wet) s.put(x + 28, y + 20, C.paper[Math.abs(x + 1) < 8 ? 2 : 1]); else if (p < 1) s.put(x + 28, y + 20, M.dark, 0, 0, -1); else if (d < 1) s.put(x + 28, y + 20, C.iris, (x - ix) / 12, (y - iy) / 9, (d > .84 ? -1.5 : .5 + .9 * (soft(x * .5, y * .5) - .5) + .5 * (grain(x, y) - .5)) + over); else s.put(x + 28, y + 20, C.pale, x / 22, 0, .5 + over) }
  if (shut < .6) { s.dot(ix - 2.6, iy - 2.4, C.paper[3], 0, 2, 2); s.dot(ix + 2.4, iy + 1, C.paper[0], 0, 1, 1) }          // the only thing in there that shines are his candles
  const X = Array.from({length: 17}, (_, i) => (i - 8) * 2.1); s.line(X.map(x => [x * 1.04, top(x) - 1.8]), 3.8, C.hide, {lift: 1.1}); s.line(X.map(x => [x * 1.02, top(x) + .2]), 1, M.dark, {flat: true}); s.line(X.map(x => [x * 1.04, low(x) + 1.7]), 2.6, C.hide, {lift: .7})
  for (const [i, h] of [[0, 4.8], [1, 8.2]]) s.line(X.slice(i + 1, 16 - 2 * i).map(x => [x * 1.08, top(x) * (1 - .3 * i * shut) - h - 1.4 * shut]), 1, C.hide, {flat: true, lift: -2.6})
  if (shut > .4) s.line(X.slice(3, 14).map(x => [x, low(x) + 4]), 1, C.hide, {flat: true, lift: -2.6}); return s
}
export const GAZE = [[0, 0], [-.5, -.4], [-1, -.7], [-1, 0], [-.9, .8]], SHUT = [0, .3, .6, .85, 1]
// Where he breathes: five slits, short and close, right behind the collar. k: 0 shut to 1, wide open
export const GILLS = {x: 50, y: 384, w: 60, h: 62}
function gills(k) {
  const s = new Sheet(GILLS.w, GILLS.h); for (let i = 0; i < 5; i++) { const y = 6 + 10.4 * i, a = 6 + 1.6 * i, z = 44 - 2.4 * Math.abs(i - 1.6), o = .7 + 5 * k, at = (t, d) => [mix(a, z, t), y + 3 * Math.sin(Math.PI * t) + d * Math.sin(Math.PI * t) ** .6]
    const T = [0, .12, .3, .5, .7, .88, 1]; s.poly([...T.map(t => at(t, 0)), ...[...T].reverse().map(t => at(t, o))], k > .3 ? C.black[0] : M.dark, {flat: true}); if (k > .5) for (let t = .2; t < .9; t += .12) s.line([at(t, 1), at(t + .02, o - 1)], 1, C.warm[0]); s.line(T.map(t => at(t, o + 1)), 1.4, C.hide, {lift: 2.2}); s.line(T.map(t => at(t, -.7)), 1, M.dark, {flat: true}) } return s
}
// ---- the door. 0,0 is the middle of its threshold, right at the edge
export const GATE = {w: 21, high: 74}
function gate() {
  const s = new Sheet(92, 120, 46, 100), {w, high} = GATE, top = x => -high - 9 * Math.sqrt(Math.max(0, 1 - (x / (w + 1)) ** 2))
  s.group(() => { for (let i = -4; i <= 4; i++) { const a = Math.PI * i / 8, b = Math.PI * (i + .86) / 8, P = (t, r) => [Math.sin(t) * (w + r), -high + 2 - Math.cos(t) * (12 + r)]; if (i < 4) s.poly([P(a, 1), P(a, 9), P(b, 9), P(b, 1)], M.rock, {puff: 2, lift: 1}) } for (const d of [-1, 1]) for (let y = 0; y < 5; y++) s.poly([[d * (w + 1), -high + 3 + 14.6 * y], [d * (w + 8 + (y % 2) * 2), -high + 3 + 14.6 * y], [d * (w + 8 + (y % 2) * 2), -high + 16 + 14.6 * y], [d * (w + 1), -high + 16 + 14.6 * y]], M.rock, {puff: 2, lift: .8 + .4 * grain(y, d + 3)}) }, M.dark, 0)
  for (let y = -high - 12; y < 0; y++) for (let x = -w; x <= w; x++) if (y > top(x)) { const p = Math.floor((x + w) / 8.7), j = (x + w) % 8.7 < 1; s.put(x + s.ox, y + s.oy, y > -5 ? M.dark : M.wood, ((x + w) % 8.7 / 8.7 - .5) * .7, 0, y > -5 ? 0 : (j ? -2.6 : -.2 + .5 * (grain(p, 3) - .5) + (soft(x * .9, y * .09) > .68 ? -.8 : 0)) - (Math.abs(x) > w - 2 || y < top(x) + 2 ? 1.6 : 0)) }
  for (const y of [-66, -18]) s.group(() => { s.poly([[-w, y - 3], [w - 5, y - 2], [w - 1, y], [w - 5, y + 2], [-w, y + 3]], M.iron, {puff: 2, lift: -.6}); for (const x of [-15, -5, 5]) s.dot(x, y - 1, M.iron, 2, 2, 2) }, M.dark, 0)
  // it's shut from this side. Three times
  for (const y of [-55, -43, -31]) s.group(() => { s.line([[-3, y], [w + 7, y]], 4, M.iron, {lift: 0}); s.poly([[-1, y - 4], [3, y - 4], [3, y + 4], [-1, y + 4]], M.iron, {puff: 2, lift: -.4}); s.poly([[w - 7, y - 4], [w - 3, y - 4], [w - 3, y + 4], [w - 7, y + 4]], M.iron, {puff: 2, lift: -.4}); s.line([[8, y], [8, y + 6]], 3, M.iron, {lift: .8}) }, M.dark, 0)
  // the threshold: worn hollow in the middle
  for (let y = 0; y < 11; y++) for (let x = -36; x <= 36; x++) { const hollow = 1.6 * Math.exp(-((x / 13) ** 2)); if (y < 9 + hollow && y >= 0) s.put(x + s.ox, y + s.oy, M.rock, 0, y > 7 ? .1 : -.8, y > 7 ? -1 : .9 + .6 * (soft(x * .2, y * .5) - .5)) }
  return s
}
export function* boards() {
  const b = {band0: band(46, 3, {old: 5, soot: true}), stone: null}; yield; b.band1 = band(38, 11, {old: 2, wet: true}); yield; b.band2 = band(50, 23, {old: 8, bed: true}); yield; b.end = band(400, 31, {old: 4, bed: true}); yield; b.kitchen = kitchen(); yield
  b.flags = new Uint32Array(256 * 64); for (let z = 0; z < 64; z++) for (let x = 0; x < 256; x++) { const row = Math.floor(z / 9), jx = (x + (row % 2) * 21) % 43, joint = jx === 0 || z % 9 === 0, lift = (joint ? -1.5 : .1) + .9 * (grain(Math.floor((x + (row % 2) * 21) / 43), row) - .5); b.flags[z * 256 + x] = (M.rock | 128 << 8 | 40 << 16 | Math.round(128 + lift * 16) << 24) >>> 0 }
  b.pot = []; for (let i = 0; i < 3; i++) { b.pot.push(pot(i).trimmed()); yield } b.fire = []; b.glow = []; for (let i = 0; i < 6; i++) { b.fire.push(fire(i, false).trimmed()); b.glow.push(fire(i, true).trimmed()); yield }
  b.spoon = []; for (let i = 0; i < 12; i++) { b.spoon.push(spoon(i / 12)); b.spoon[i].s = b.spoon[i].s.trimmed(); yield }
  b.cooks = []; for (const o of COOKS) { b.cooks.push(cook(BIG, o)); yield } b.odd = [[], []]; for (const k of [0, 1]) for (const o of ODD[k]) { b.odd[k].push(odd(k, o)); yield } b.hung = []; for (const o of [{}, {sway: 1}, {sway: -1}, {wake: 1}]) { b.hung.push(hung("tiny", o)); yield }
  b.wings = []; for (let i = 0; i < 6; i++) { b.wings.push(wings(.56, {phase: i / 6 * Math.PI * 2, grip: 1})); yield }
  b.hide = yield* hide(); yield; b.gills = []; for (const k of [0, .35, .7, 1]) { b.gills.push(gills(k)); yield } for (const v of SHUT) { b.eyes = [...(b.eyes || []), GAZE.map(g => eyes(g, v))]; yield } b.gate = gate(); return b
}

export const looks = () => Object.fromEntries(SHUT.flatMap((v, i) => GAZE.map((g, j) => [`${i}/${j}`, () => eyes(g, v)])))
export const cooks = () => ({...Object.fromEntries(COOKS.map((o, i) => ["cook " + i, () => cook(BIG, o)])), ...Object.fromEntries(ODD.flatMap((l, k) => l.map((o, i) => [`odd ${k} ${i}`, () => odd(k, o)]))), hung: () => hung("tiny", {}), awake: () => hung("tiny", {wake: 1}), sway: () => hung("tiny", {sway: 1})})
