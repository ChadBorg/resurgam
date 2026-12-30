// The one moment of the growing that hurts most: he holds it up by the neck, his other fist is in its back and has its spine, and drags it out. It hangs with its back to us, it's whole everywhere else, and it has turned its head round and screams at what is being done to it
// Looked up before the first stroke: reference/sword/LEARNED.md, "A back that is torn open: the one wound". Everything in the picture's own dots, 248 by 216
import {MAT as M, Sheet, grain, smooth} from "./paint.js"
import {limb, ruff, baked, tooth, arc} from "./victim.js"
const {round, hypot, min, max, abs, floor, PI, sin, cos} = Math, BONE = M.claw, SKIN = M.snout, FUR = M.mane, S = p => smooth(p, 5), open = (p, n = 8) => smooth(p, n, false)
const ARMS = [{S: [83, 90], E: [100, 124], F: [50, 92], z: 1.25, aim: 90, kind: "folds"}, {S: [165, 92], E: [168, 160], F: [108, 141], z: 1.4, aim: 90, view: "cut", kind: "folds", left: false, lamp: 0}]
export function drags() { const s = new Sheet(248, 216, 0, 0); for (const l of ARMS) limb(l).sleeve(s); return s }
// Along a way: points at equal distances, each with the direction it goes on in
const beads = (way, step) => { const p = open(way, 16), at = []; let left = 0; for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], l = hypot(bx - ax, by - ay) || 1e-6; let t = left; while (t < l) { at.push([ax + (bx - ax) * t / l, ay + (by - ay) * t / l, (bx - ax) / l, (by - ay) / l]); t += step } left = t - l } return at }
// A piece of its spine: blunt blocks, broader than one would think, each with a thorn on the outer side of the bow and wet red between them. side: on which side the thorns are
function bones(s, at, w, side = 1) {
  s.line(at.map(([x, y]) => [x, y]), w * .5, M.throat, {flat: true, lift: 0})
  at.forEach(([x, y, dx, dy], i) => { const q = (a, b) => [x + dx * a - dy * b * side, y + dy * a + dx * b * side]; s.group(() => { s.poly([q(-1.6, -w * .4), q(1.4, -w * .95), q(3.2, -w * .8), q(3, -w * .3)], BONE, {puff: 2, lift: 1}); s.poly([q(-3.2, -w * .5), q(3, -w * .56), q(3.6, 0), q(3, w * .5), q(-3.2, w * .44), q(-3.8, 0)], BONE, {puff: w * .4, lift: .6}) }, M.dark, -1); s.line([q(-3, w * .1), q(3, w * .1)], 1, BONE, {lift: -2.6}); s.line([q(-4, -w * .34), q(-4, w * .34)], 1.4, M.throat, {flat: true, lift: i % 3 ? -1 : 1}) })
}
// A rib: thin, bent, as long as four joints. in_: its end still sticks in the flesh, otherwise it has come out and ends blunt and red
const rib = (s, a, b, bend, stuck) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * bend, (b[0] - a[0]) / l * bend]; s.group(() => s.line(open([a, [mx + n[0], my + n[1]], b], 6), [3, 2.6, 2.4], BONE, {lift: .4}), M.dark, -1); if (stuck) s.line([[b[0] + (a[0] - b[0]) * .16, b[1] + (a[1] - b[1]) * .16], b], 3, M.throat, {flat: true, lift: -1.6}); else s.dot(round(b[0]) - 1, round(b[1]) - 1, M.throat, 2, 2, 2) }
// One of its legs: thin, the toes spread stiff, soles to us
const leg = (s, a, b, c, turn) => { s.group(() => { s.line([a, b, c], [11, 6, 4.4], FUR, {lift: 0}) }, M.dark, -1); const l = hypot(c[0] - b[0], c[1] - b[1]), d = [(c[0] - b[0]) / l, (c[1] - b[1]) / l], T = turn * PI / 180, u = [d[0] * cos(T) - d[1] * sin(T), d[0] * sin(T) + d[1] * cos(T)]; s.group(() => { for (const v of [-1.1, -.4, .3, 1]) { const e = [u[0] * cos(v * .8) - u[1] * sin(v * .8), u[0] * sin(v * .8) + u[1] * cos(v * .8)]; s.line([c, [c[0] + e[0] * 6, c[1] + e[1] * 6], [c[0] + e[0] * 9 - e[1] * 1.6, c[1] + e[1] * 9 + e[0] * 1.6]], [3, 2, 1], BONE, {lift: .2}) } }, M.dark, -1) }
// A wing, skin between arm and three fingers
const wing = (s, root, elbow, tips, end, dark = 0) => { s.group(() => { const edge = []; tips.forEach((t, i) => { edge.push(t); const n = tips[i + 1] || end; edge.push([(t[0] + n[0]) / 2 + (elbow[0] - (t[0] + n[0]) / 2) * .28, (t[1] + n[1]) / 2 + (elbow[1] - (t[1] + n[1]) / 2) * .28]) }); s.poly([root, elbow, ...edge, end], M.throat, {flat: true, lift: -4.4 - dark}) }, FUR, 0); for (const t of tips) s.group(() => s.line([elbow, [(elbow[0] + t[0]) / 2 + (t[1] - elbow[1]) * .08, (elbow[1] + t[1]) / 2 - (t[0] - elbow[0]) * .08], t], [2.4, 2, 1], FUR, {lift: .6 - dark}), M.dark, -1); s.group(() => s.line([root, elbow], [7, 4], FUR, {lift: .4 - dark}), M.dark, -1) }
// Its body from behind. The one wound: the back is open from the neck to the hips
const TROUGH = [[54, 110], [46, 122], [44, 138], [47, 154], [55, 168], [62, 171], [68, 164], [72, 150], [71, 132], [66, 118], [60, 110]]
function trunk(s) {
  s.group(() => s.poly(S([[44, 100], [62, 100], [68, 109], [80, 114], [84, 124], [82, 140], [79, 152], [83, 166], [80, 176], [68, 181], [60, 178], [50, 180], [38, 175], [36, 164], [39, 150], [35, 138], [30, 124], [32, 114], [40, 109]]), FUR, {puff: 17, lift: .2}), M.dark, -1)
  for (let i = 0; i < 190; i++) { const x = 30 + 54 * grain(i * 7, 3), y = 104 + 74 * grain(i * 5, 11), m = 57 + (y - 140) * .02, e = abs(x - m) / 25; if (e > .94) continue; const a = (x - m) * .12, l = 5 + 3 * grain(i, 5); s.line([[x, y], [x + a * .6, y + l * .6], [x + a, y + l]], [2, 1.6, 1], FUR, {lift: [-1, -.5, .8, -1.5, .5][i % 5]}) }
  s.group(() => s.line(open([[60, 176], [61, 188], [56, 198], [48, 200]], 6), [7, 5, 3.4, 1.4], FUR, {lift: -.6}), M.dark, -1); ruff(s, [[37, 172], [48, 178], [60, 176], [72, 179], [81, 172]], () => [0, 1], {long: 8, rows: 2, step: 5, lift: -1, seed: 5}); ruff(s, [[31, 118], [34, 136], [38, 150]], () => [-.7, .7], {long: 6, rows: 1, step: 5, seed: 9}); ruff(s, [[84, 124], [82, 140], [80, 152]], () => [.7, .7], {long: 6, rows: 1, step: 5, seed: 2})
}
function wound(s) {
  s.group(() => s.poly(S(TROUGH), M.throat, {flat: true, lift: -2.8}), SKIN, 1)          // the lip: one thin pale line round it, smooth, not in shreds
  const shrink = (k, dx = 0) => TROUGH.map(([x, y]) => [58 + dx + (x - 58) * k, 140 + (y - 140) * (k + .06)]); s.poly(S(shrink(.8, 1)), M.throat, {flat: true, lift: -4.6}); s.poly(S(shrink(.56, 2)), M.dark, {flat: true})          // deep: wet at the rim, black at the bottom
  for (let i = 0; i < 6; i++) { const y = 119 + i * 8, x = 47.6 + abs(i - 2.6) * 1.3; s.group(() => s.line([[x, y - 1], [x + 6, y + 1.4], [x + 9.4, y + 4]], [3.4, 2.8, 2.2], BONE, {lift: -1.2}), M.dark, -1); s.dot(round(x + 9), round(y + 3), M.eye, -1, 2, 2) }          // the ribs of the far side, broken off
}
// Its head, turned right round over its shoulder: thrown back, the jaws as wide as they go
function cries(s, x, y, deg, k) {
  s.turn(0, 0, deg, k, x, y); const flow = (u, v) => { const l = hypot(u + 40, v * .6 + 6) || 1; return [-(u + 40) / l * .2 - .8, v / l * .5 + .3] }
  s.group(() => s.poly(S([[-6, -22], [-22, -34], [-44, -40], [-62, -38], [-54, -28], [-34, -16], [-14, -10]]), FUR, {puff: 5, lift: -2.4}), M.dark, -1)          // the far ear, flat back
  ruff(s, [[-20, -20], [-32, -6], [-32, 12], [-22, 28]], flow, {long: 15, rows: 3, step: 6})
  s.group(() => s.poly(S([[-34, -2], [-28, -18], [-12, -27], [6, -26], [16, -18], [18, -4], [12, 12], [2, 24], [-6, 38], [-26, 40], [-34, 20]]), FUR, {puff: 20, lift: 0}), M.dark, -1)
  s.group(() => { s.poly(S([[-4, 14], [0, 28], [10, 42], [22, 50], [31, 50], [34, 44], [27, 36], [18, 26], [14, 12]]), SKIN, {puff: 6, lift: -.8}); s.poly(S([[2, 14], [16, 6], [38, -4], [42, 6], [36, 30], [30, 43], [23, 42], [12, 32], [4, 22]]), M.dark, {flat: true}) }, M.dark, -1)          // the lower jaw, down to the hinge; behind it only black
  s.poly(S([[5, 22], [12, 20], [20, 26], [27, 36], [28, 42], [22, 41], [13, 33]]), M.throat, {puff: 5, lift: .4}); s.line([[8, 23], [16, 28], [24, 38]], 1, M.throat, {lift: -2.4}); s.line([[2, 12], [3, 20], [8, 30]], 1.6, SKIN, {lift: -2})          // the tongue flat and stiff in it, the corner of its mouth stretched to tearing
  s.group(() => s.poly(S([[2, -16], [16, -24], [30, -28], [42, -26], [48, -18], [46, -10], [36, -4], [20, 4], [6, 10], [-2, 2]]), SKIN, {puff: 9, lift: .4}), M.dark, -1); s.group(() => s.poly(S([[40, -28], [47, -28], [51, -21], [48, -15], [42, -18]]), M.nose, {puff: 4, lift: 1}), M.dark, -1); s.poly(arc(47.6, -21, 1.6, 2), M.dark, {flat: true})
  for (const p of [[[14, -21], [20, -12], [16, -3]], [[21, -24], [27, -14], [24, -5]], [[28, -26], [34, -16], [32, -8]]]) s.line(p, 1.4, SKIN, {lift: -3.4})          // the skin of its nose pushed up in folds
  s.line([[4, 12], [20, 5], [37, -4], [46, -9]], 2, M.throat, {lift: 1}); tooth(s, [42, -7], [44, 4], 4); tooth(s, [31, -1], [32, 6], 3); for (const [a, b] of [[37, -4], [25, 2], [19, 5], [13, 7]]) tooth(s, [a, b], [a + .6, b + 4], 2.2); tooth(s, [29, 45], [33, 33], 3.6); for (const [a, b] of [[23, 43], [17, 37], [11, 31]]) tooth(s, [a, b], [a + 2, b - 4.6], 2)
  s.poly(S([[-9, -4], [-5, -11.6], [4, -15], [12, -12], [13, -6], [5, -1.6], [-3, -.6]]), M.dark, {flat: true}); s.poly([[-6, -5], [-2.6, -9], [3, -11.8], [9.4, -11], [10.8, -7], [4, -3.4], [-2.4, -3]], M.white, {flat: true, lift: -.2}); s.poly(arc(6.4, -7.2, 3, 3.2), M.dark, {flat: true}); s.line([[-5, -4.6], [-1, -6], [2, -6]], 1, M.throat, {flat: true, lift: 2}); s.line([[-9, -1.6], [-2, 1], [6, .4], [13, -4]], 2, M.throat, {flat: true, lift: .6})          // small, sunk in, rolled down to where it hurts; the lid under it wet and red
  s.line([[-14, -6], [-8, -13], [2, -18.6], [14, -18]], [3, 5, 5], FUR, {lift: 1.6}); for (const p of [[[-8, -4], [-14, -2], [-20, 4]], [[-7, 0], [-12, 5], [-15, 12]], [[-9, -9], [-16, -10], [-22, -7]]]) s.line(p, 1.4, FUR, {lift: -3.4})          // the brow driven up, the skin beside the eye in folds
  s.group(() => { s.poly(S([[-10, -14], [-24, -28], [-46, -32], [-66, -26], [-58, -18], [-38, -8], [-18, -3]]), FUR, {puff: 6, lift: .2}); s.poly(S([[-18, -14], [-28, -24], [-46, -27], [-58, -24], [-46, -17], [-28, -9]]), M.throat, {puff: 4, lift: -2}) }, M.dark, -1)          // the near ear, flat back
  s.straight()
}
// The joint goes: it opens on the outer side of the bend, splinters fly off it
function splits(s, x, y) {
  s.group(() => { s.poly([[x - 7, y + 1], [x - 9, y - 5], [x - 5, y - 11], [x - 4, y - 4], [x + 1, y - 8], [x + 11, y - 15], [x + 6, y - 5], [x + 2, y + 1], [x - 3, y + 4]], BONE, {puff: 3, lift: 1.4}); s.line([[x - 3, y - 1], [x + 3, y - 6], [x + 9, y - 13]], 1, BONE, {lift: 4}) }, M.dark, -1)          // the end isn't smooth: one long thorn, one short one, hollow between them
  s.poly([[x - 2, y + 2], [x + 3, y - 3], [x + 5, y], [x + 1, y + 5]], M.throat, {flat: true, lift: 0}); s.poly([[x, y + 2], [x + 3, y - 1], [x + 3, y + 1]], M.dark, {flat: true})
  for (const [a, b, c, d, w] of [[-1, 4, 2, 9, 1.6], [3, 2, 7, 6, 2.2]]) s.line([[x + a, y + b], [x + (a + c) / 2 + 1, y + (b + d) / 2 + 1.4], [x + c, y + d]], w, M.throat, {flat: true, lift: 1})          // on the inner side it still hangs together
  for (const p of [[[16, -9], [23, -13], [20, -7]], [[26, -4], [32, -5], [27, -1]], [[34, 4], [37, 5], [34, 6]]]) s.poly(p.map(([a, b]) => [x + a, y + b]), BONE, {flat: true, lift: 5})
}
// Its blood goes where water goes: out of the lower end of the wound, into the fur of its haunch, down the leg, off the toes, onto the ground. Nearly black where it's deep, wine red at the rim, no drops in rows
function soaks(s) {
  const h = new Sheet(248, 216, 0, 0), pour = (way, w, l = -3.4) => { const p = open(way, 6); h.line(p, w, M.throat, {flat: true, lift: l}); h.line(p.map(([x, y], i) => [x - w[min(w.length - 1, floor(i / p.length * w.length))] * .3, y]), 1, M.throat, {flat: true, lift: l + 2.6}) }
  const wet = [[56, 164], [50, 169], [45, 175], [40, 180]]; for (let i = 0; i < 70; i++) { const k = 3 * grain(i, 41), j = min(2, floor(k)), u = k - j, x = wet[j][0] + (wet[j + 1][0] - wet[j][0]) * u + (grain(i, 57) - .5) * (9 - k * 1.6), y = wet[j][1] + (wet[j + 1][1] - wet[j][1]) * u + (grain(i, 23) - .5) * 6, l = 4 + 3 * grain(i, 12); h.line([[x, y], [x - l * .3, y + l * .6], [x - l * .4, y + l]], [2.2, 1.8, 1], M.throat, {flat: true, lift: [-1.6, -1, -1.8, 1.4, -1.4][i % 5]}) }          // over its hip into the fur, which is soaked with it lock by lock
  pour([[42, 178], [35, 187], [32, 193], [37, 201]], [3.4, 3, 2.4, 2.4], -1.4); pour([[90, 178], [90, 186], [91, 194]], [2.6, 2, 2.4], -1.4); h.dot(90, 194, M.throat, 3, 2, 2)
  h.poly(S([[24, 211], [32, 207], [46, 206], [58, 209], [50, 213], [34, 214]]), M.throat, {flat: true, lift: -.6}); h.line([[31, 210], [40, 208.6], [47, 208.6]], 1, M.throat, {flat: true, lift: 3}); baked(h, [0, 0, 1], {low: .2, high: .2}); s.lay(h, 0, 0)
}
// The way its spine goes: out of the neck, up to the joint that's just breaking, over it and down into his fist; and from the fist back into the hips
const TOP = [[57, 121], [61, 111], [72, 106], [83, 99], [86, 95]], OVER = [[91, 107], [99, 115], [106, 129]], LOW = [[110, 150], [105, 162], [94, 170], [82, 171], [72, 167]]
export function torn({hands = 1} = {}) {
  const s = new Sheet(248, 216, 0, 0), h = new Sheet(248, 216, 0, 0), o = new Sheet(248, 216, 0, 0), a = beads(TOP, 7.4), c = beads(OVER, 7.4), b = beads(LOW, 7.4)
  wing(s, [36, 116], [16, 110], [[1, 136], [6, 158], [24, 164]], [38, 150]); wing(s, [79, 118], [93, 148], [[106, 184], [97, 197], [86, 196]], [80, 164], .4); leg(s, [46, 172], [30, 186], [36, 201], 20); leg(s, [74, 172], [86, 190], [76, 203], -10)
  trunk(s); wound(s); baked(s, [.4, -.6, .65], {low: .2, high: 4.8, at: [80, 130], far: 100})
  cries(h, 57, 55, -15, .72); baked(h, [.2, -.55, .8], {low: .4, high: 5.6}); s.lay(h, 0, 0)
  for (const [p, e] of [[a[1], [65, 127]], [a[2], [68, 134]], [a[3], [70, 141]], [a[4], [71, 148]]]) if (p) rib(o, [p[0], p[1] + 2], e, -7, true)          // on the upper side its ribs still stick in the flesh, stretched
  if (c[1]) rib(o, c[1], [c[1][0] - 13, c[1][1] + 17], -5, false)
  bones(o, a, 8.4); bones(o, c, 8.4); bones(o, b, 8.4); o.group(() => { o.poly(S([[58, 160], [66, 157], [73, 161], [76, 170], [72, 177], [62, 176]]), FUR, {puff: 7, lift: -.8}); for (let i = 0; i < 16; i++) { const x = 60 + 13 * grain(i, 5), y = 160 + 10 * grain(i, 9); o.line([[x, y], [x + 1.6, y + 5]], [2, 1], FUR, {lift: [-2, .4, -2.6, -1][i % 4]}) } }, M.dark, -1); o.line([[73, 160], [76, 166], [76, 172]], 2, M.throat, {flat: true, lift: -2.4}); splits(o, 88, 100); baked(o, [.3, -.7, .6], {low: 1, high: 6.4}); s.lay(o, 0, 0); soaks(s)
  if (hands) for (const l of ARMS) limb(l).hand(s)
  return s
}
