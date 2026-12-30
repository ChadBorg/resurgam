// What becomes of the revolver when the other bat has grown into it, if it isn't a staff: a long gun with a drum, as they built them after 1855. The same cylinder with the same seal, the same head for a hammer, the same grip, only bent up straight, and every new part is a bone of the bat that was shot.
// Measured on a carbine of that kind, with the cylinder as the measure: butt nearly four, barrel five, the butt one and a half high at its end, the neck a good half. The butt is a wing: three bones out of one joint, the skin tight between them, and across their ends the plate that stands on the floor.
// Barrel to the right, level. 0,0 is the upper left corner of the cylinder, up is minus.
import {MAT as M, Sheet, smooth, grain} from "./paint.js"
import {kit, head, barrel, mouth, wing, works, grip, glows, edged, sinks, box, SILVER} from "./revolver.js"
const R = Math.PI / 180, open = (p, n = 4) => smooth(p, n, false), round = (p, n = 4) => smooth(p, n), mix = (a, b, k) => a + (b - a) * k, two = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const JOINT = [-6, 11], BEND = 47          // the grip turns round this point until it's the neck of the butt, by so much
// Everything drawn inside lies turned round [cx, cy] and moved
export const laid = (s, [cx, cy], deg, [dx, dy], draw) => { const m = s.m, c = Math.cos(deg * R), n = Math.sin(deg * R), t = [c, n, -n, c, cx + dx - cx * c + cy * n, cy + dy - cx * n - cy * c]; s.m = [m[0] * t[0] + m[2] * t[1], m[1] * t[0] + m[3] * t[1], m[0] * t[2] + m[2] * t[3], m[1] * t[2] + m[3] * t[3], m[0] * t[4] + m[2] * t[5] + m[4], m[1] * t[4] + m[3] * t[5] + m[5]]; try { draw() } finally { s.m = m } }
// ---- the pieces of the other bat. Each at its place on the gun
const RIB = [3.4, 3.4, 3.4, 3.2, 3, 2.8, 2.6, 2.4, 2.2, 2, 1.8, 1.4, 1], RIBS = [[23.4, 11.4, 0], [33.4, 9.6, 2]], BACKBONE = Array.from({length: 6}, (_, i) => 15 + i * 5.4)
const knob = (s, x, y, r) => s.poly(Array.from({length: 10}, (_, i) => [x + r * Math.cos(i * Math.PI / 5), y + r * Math.sin(i * Math.PI / 5)]), SILVER, {flat: true, lift: -.8})
const PIECE = {
  rib(s, {part, line}, i) { const [x, b, lean] = RIBS[i]; part(() => { const l = open([[x, -6.4], [x + 3 + lean * .4, -2], [x + 3.4 + lean, b * .4], [x + 1.4 + lean, b * .86], [x - 3.4 + lean, b]], 3); s.line(l, RIB, SILVER, {flat: true, lift: -1.4}); line(l.slice(1, 8).map(([a, c]) => [a - .8, c]), .4, SILVER) }) },
  knuckle(s, {part, steel}, i) { const x = BACKBONE[i]; part(() => { steel([[x, -4], [x, -7], [x + 4.4, -7], [x + 4.4, -4]], -1.4, SILVER); steel([[x, -6.6], [x - 2.2, -9.4 - (i % 3 === 1 ? 1 : 0)], [x + 2.4, -7]], -.6, SILVER) }) },
  plate(s, {part, line}) { part(() => { s.line(open([[-58, 14.6], [-55.8, 21], [-55, 28], [-55.6, 37.6]], 4), 3.4, SILVER, {flat: true, lift: -.6}); line(open([[-59, 15], [-56.8, 21.4], [-56, 28], [-56.4, 37]], 4), .8, SILVER) }) },
  thigh(s, {part, line}) { const w = 3, a = [17, 7], b = [40, 6.6]; part(() => { s.line([a, b], w, SILVER, {flat: true, lift: -1.4}); for (const [x, y] of [a, b]) { knob(s, x, y - w * .3, w * .72); knob(s, x, y + w * .4, w * .62) } line([[a[0] + 1, a[1] - w * .3], [b[0] - 1, b[1] - w * .3]], .6, SILVER) }) }
}
// Where each comes from in the last moment before it locks: how far away, and how it's turned
export const AWAY = {rib: i => [[0, -4], i ? -70 : -96], knuckle: i => [[2, -9], i % 2 ? 40 : -32], thigh: () => [[-3, 10], 24], skull: () => [[-2, -24], 22], dock: () => [[-15, 8], -34], plate: () => [[-9, 7], 64]}, AT = {rib: i => [RIBS[i][0], -6.4], knuckle: i => [BACKBONE[i] + 2, -5], thigh: () => [28, 7], skull: () => [50, -9], dock: () => [-30, 17], plate: () => [-55, 24]}
const comes = (s, what, k, draw, i = 0) => { if (!(k > 0)) return; const [d, deg] = AWAY[what](i), u = 1 - k; laid(s, AT[what](i), deg * u, [d[0] * u, d[1] * u], draw) }
// ---- each piece by itself, as it falls, lies there and is dragged up: the very drawing that's on the gun afterwards, turned about the point where it locks. Its eye is out as long as it lies there; i 1: something has hold of it, and it burns again. deg: as the gun's aim. At `docks` it's where the gun takes it over
export const docks = (what, i = 0) => { const [[dx, dy], deg] = AWAY[what](i), [x, y] = AT[what](i); return {at: [x + dx, y + dy], deg: -deg} }
export function loose(what, {deg = 0, i = 0, gape = 0, wet = 0, beat = 0} = {}) {
  const s = new Sheet(110, 110, 55, 55), k = kit(s), {part, line} = k, [x, y] = what === "chest" ? [27, 2] : AT[what](i); s.turn(0, 0, -deg)
  s.group(() => laid(s, [0, 0], 0, [-x, -y], () => {
    if (what === "skull") { const [e, l] = i ? [M.ember, 1] : [M.dark, -3]; skull(s, k, e, l, 0, gape, "under"); skull(s, k, e, l, 0, gape, "over") } else if (what === "dock") butt(s, k, {fan: .75, skin: .7, plate: 0}); else if (what === "chest") chest(s, k, beat, i / 3); else PIECE[what](s, k, i)
  }), M.batRim, 0)
  if (wet) for (let b = 0; b < s.h; b++) for (let a = 0; a < s.w; a++) { const j = (b * s.w + a) * 4, d = s.data; if (d[j] === SILVER && grain((a - 55) >> 1, (b - 55) >> 1) < wet) { d[j] = M.tongue; d[j + 3] -= 14 } }
  return s
}
// Its ribs, and in there what still beats. crush: they break and it's pressed flat
function chest(s, {part, steel, line}, beat, crush = 0) {
  part(() => { steel(round([[21, -2], [25, -4.4], [30, -3.4], [33.4, .6], [32, 5], [27.4, 8.6], [22.6, 6], [20.4, 2]].map(([x, y]) => [27 + (x - 27) * (1 + .14 * beat), 2 + (y - 2) * (1 + .14 * beat - .5 * crush)])), .4 + beat, M.tongue); line([[23, -1], [26, 2], [25, 6]], -1.4, M.eye); line([[29, -2.4], [31, 1]], 1.8 + beat, M.tongue) })
  for (const [i, d] of [[0, -5], [1, -10], [0, 3.4], [1, 2]].slice(0, crush > .5 ? 1 : crush ? 3 : 4)) laid(s, [27, 0], (d + 3) * (1.4 + 5 * crush), [d, 5 * crush], () => PIECE.rib(s, {part, line}, i)); if (crush < .5) part(() => { line([[17, -6], [26, -7.4], [37, -6]], -1.2, SILVER, 3); line([[18, -7], [26, -8.2], [36, -7]], .8, SILVER) })
}
// ---- how far it has grown. All of it 0 is the revolver, dot for dot, all of it 1 the long gun
//   open: the old wing still spread, as when it was alive, head: 0 the hammer's head is still above the cylinder. reach: the barrel (from -1.3 on: none yet), neck: the grip bent up, wing: the old wing folded under, knuckles, ribs, thigh, skull: how near each is, dock: the wing at its joint, fan: opened, skin: tight, plate: across
export const NONE = {open: 0, head: 1, reach: 0, neck: 0, wing: 0, knuckles: [0, 0, 0, 0, 0, 0], ribs: [0, 0], thigh: 0, skull: 0, dock: 0, fan: 0, skin: 0, plate: 0}, ALL = {open: 0, head: 1, reach: 1, neck: 1, wing: 1, knuckles: [1, 1, 1, 1, 1, 1], ribs: [1, 1], thigh: 1, skull: 1, dock: 1, fan: 1, skin: 1, plate: 1}
// gape: how far the skull gets its jaws apart, eyes: whether the head's eyes burn
export function long(s, {cock = 0, ears = cock, spin = 0, lit = .5, fire = false, shine = 0, gape = 0, eyes = 1, air = false, grown = ALL, cracks = 0, split = 0, fire2 = false, blind = false} = {}) {
  const g = {...ALL, ...grown}, k = kit(s), {part, steel, line} = k, [hot, glow] = glows(lit), was = s.mask, mine = s.mask = new Uint8Array(s.w * s.h), END = 46 + 30 * g.reach
  s.group(() => {
    if (g.wing < 1) { const f = 1 - g.wing + .5 * g.open; laid(s, [14, 6], 74 * g.open, [-2 * g.open, 2 * g.open], () => wing(k, s, 4, [40, 4.4], [[33.6, 4 + 10.4 * f], [21.6, 4 + 13 * f]], [14, 4 + 5.6 * f])) }
    if (END > 16) barrel(k, 14, END, -2, 4);  if (g.reach > .5) part(() => steel([[14, -5], [38, -5], [41, -2], [14, -2]], .6))
    comes(s, "thigh", g.thigh, () => PIECE.thigh(s, k)); g.knuckles.forEach((v, i) => comes(s, "knuckle", v, () => PIECE.knuckle(s, k, i), i)); if (split && !fire2) burst(s, k, split, false); g.ribs.forEach((v, i) => comes(s, "rib", v, () => PIECE.rib(s, k, i), i))
    if (g.skull > 0) comes(s, "skull", g.skull, () => skull(s, k, hot, glow, lit, gape, "under", blind)); if (g.skull < 1 && END > 20) part(() => steel([[END - 4, -2], [END - 4, -4.6], [END - 2.4, -4.6], [END - 1, -2]], .4, SILVER)); if (END > 16) mouth(k, END - 2, -3, 5); if (split && fire2) burst(s, k, split, true); if (g.skull >= 1 && gape < .1) pinch(k, 1); if (g.skull > 0) comes(s, "skull", g.skull, () => skull(s, k, hot, glow, lit, gape, "over", blind))
    if (g.dock > 0) comes(s, "dock", g.dock, () => butt(s, k, g))
    works(s, k, {spin, hot, glow, lit, fire, air, gem: g.skull > 0}); const h = 1 - g.head; if (h > .1) sinew(k, h); laid(s, [-8, 4], 34 * h, [7 * h, -12 * h], () => head(s, k, cock, ears, hot, glow, lit, eyes)); laid(s, JOINT, BEND * g.neck, [0, 0], () => grip(s, k, !g.neck))
  }, M.batRim, 0); s.mask = was; if (was) for (let i = 0; i < mine.length; i++) if (mine[i]) was[i] = 1
  edged(s, mine, shine); sinks(s, k, g.wing > .5); breaks(s, cracks, lit); return s
}
// Where it breaks open by and by. The first one runs right through its frame; every later one begins at one that's there and ends at the next, and meets it square. Third number: how wide it stands open there, and so how much of the fire one sees. A hair has none
const CRACKS = [[[[-16, 6, .2], [-8, 5, .5], [-6, 2, 1], [3, 3, .3], [5, 0, 1], [13, 1, .1], [15, -3, .6]]], [[[5, 0, 1], [6, 7, .1], [4, 10, .7], [5, 16, .3]]], [[[-16, 6, .9], [-24, 15, .1], [-33, 17, .8], [-36, 22, 1], [-45, 24, 0], [-48, 30, .6]], [[-36, 22, 1], [-33, 28, .3]]], [[[15, -3, .9], [24, -2, 0], [27, 2, 1], [37, 1, .1], [39, -3, .8], [50, -2, .3]]], [[[27, 2, 1], [28, 9, .2]], [[39, -3, 1], [38, -9, .2]], [[-24, 15, .8], [-20, 10, .1]]], [[[50, -2, .8], [57, -3, 1], [59, -8, .1], [66, -9, .7]], [[57, -3, 1], [58, 4, .3]], [[-6, 2, 1], [-5, -4, .2]]]]
function breaks(s, cracks, lit) {
  const all = CRACKS.flatMap((l, i) => { const u = clamp(cracks - i); return u ? l.map(way => { const far = way.slice(1).reduce((v, p, j) => v + Math.hypot(p[0] - way[j][0], p[1] - way[j][1]), 0) * u, out = []; let gone = 0; for (let j = 1; j < way.length; j++) { const [ax, ay, ah] = way[j - 1], [bx, by, bh] = way[j], l = Math.hypot(bx - ax, by - ay), n = Math.ceil(l / 1.5); for (let q = 0; q < n; q++) { const k = q / n, e = Math.min(1, (q + 1) / n); if (gone + l * k > far) return out; out.push([[mix(ax, bx, k), mix(ay, by, k)], [mix(ax, bx, e), mix(ay, by, e)], mix(ah, bh, k)]) } gone += l } return out }) : [] })
  for (const way of all) for (const [a, b, h] of way) s.line([a, b], h > .8 ? 3 : 2, M.dark, {flat: true, lift: -1}); for (const way of all) for (const [a, b, h] of way) if (h > .22) s.line([a, b], h > .86 ? 2 : 1, M.ember, {flat: true, lift: -3.4 + 2.2 * h + 2.4 * lit * h})
}
// What its head hangs on until it bites: its neck, raw, with two bones in it
function sinew({part, line}, h) { const p = [[-6, 4], [-9, -1], [-8 + 4 * h, -3 - 7 * h], [-2 + 6 * h, -4 - 9 * h]], way = open(p); part(() => { line(way, -1.4, M.tongue, 3); line(way.map(([x, y]) => [x - .6, y - .4]), .6, M.eye); for (const i of [4, 7]) line([way[i], way[i + 1]], -.6, SILVER, 3) }) }
// The wing that becomes the butt: shut it's one bone behind the other, open they stand like the sticks of a fan
const TIPS = [[-57, 16], [-56.6, 25.4], [-54, 36]], SHUT = [[-57, 24], [-57, 25.4], [-57, 27]], HUB = [-29, 17], ROOT = [[-29.4, 12.6], HUB, [-27.6, 21]]
function butt(s, {part, steel, line}, {fan, skin, plate}) {
  const T = TIPS.map((p, i) => two(SHUT[i], p, fan)), O = ROOT.map(p => two(HUB, p, fan))
  if (skin > 0) part(() => { const f = clamp(skin), far = T.map((p, i) => two(O[i], p, .2 + .8 * f)), dip = (a, b, d) => Array.from({length: 7}, (_, i) => { const u = i / 6, x = mix(a[0], b[0], u), y = mix(a[1], b[1], u); return [x + d * 4 * u * (1 - u), y] }); s.poly([...O, ...dip(far[2], far[1], 9 * (1 - f)), ...dip(far[1], far[0], 9 * (1 - f))], M.lining, {flat: true, lift: 0}); for (const [i, j] of [[0, 1], [1, 2]]) line([two(O[i], O[j], .7), two(far[i], far[j], .76)], -2, M.lining) }, M.lining)
  part(() => { s.line([O[1], T[1]], [2.6, 1.6, 2], SILVER, {flat: true, lift: -1.2}) }); part(() => { s.line([O[2], T[2]], [2.8, 2], SILVER, {flat: true, lift: -1.6}); s.line([O[0], T[0]], [2.8, 2.2], SILVER, {flat: true, lift: -.8}); line([two(O[0], T[0], .1).map((v, i) => v - (i ? .8 : 0)), two(T[0], O[0], .1).map((v, i) => v - (i ? .8 : 0))], .8, SILVER) })
  comes(s, "plate", plate, () => PIECE.plate(s, {part, line}))
}
// The skull of the other one, short and round with long fangs, scraps of its ears still on it. It sits ON the barrel, pressed down, and bites through the metal from above and from below at once; in front of its teeth the barrel goes on, and its open mouth stays in plain sight. gape: how far its jaws are apart. blind: one socket has gone out
const BITE = 61, DOWN = 17
function skull(s, {part, steel, line}, hot, glow, lit, gape, which, blind) {
  const turn = (deg, x0, y0) => a => a.map(([x, y]) => { const c = Math.cos(deg * R), n = Math.sin(deg * R); return [x0 + (x - x0) * c - (y - y0) * n, y0 + (x - x0) * n + (y - y0) * c] }), pose = turn(DOWN, 60, -3), hinge = [42, -8], up = a => turn(-20 * gape, ...hinge)(pose(a.map(([x, y]) => [x - 13, y]))), low = turn(16 * gape, ...hinge), of = -1
  if (which === "under") return part(() => {          // beyond the barrel: the other half of the lower jaw and the other fang
    steel(low([[41, -8], [46, -9], [48, 3], [52, 7], [62, 8], [62, 10.4], [50, 10], [43.6, 4]]), of - 2, SILVER); steel(up([[73, -2.6], [76, -3], [75, 4.4]]), .4, M.white)
  })
  // on our side: the lower jaw comes down past the barrel and up again below it, and its fang goes in from there
  part(() => { steel(low([[39, -9.4], [43.6, -10.6], [46.4, -6], [47, 1.6], [50.6, 6], [58, 6.6], [64.4, 5.4], [66.4, 7], [64, 10.4], [54, 11.6], [46.6, 9.6], [42, 3.4]]), of - .4, SILVER); line(low([[45, -5], [45.6, 1.6], [49.4, 7]]), of + 1.6, SILVER) })
  part(() => { steel(low([[62.4, 7], [65.6, 6.6], [63.4, -.6]]), 2, M.white); for (const x of [59, 56]) line(low([[x, 6.6], [x, 4.8]]), 1.4, M.white) })
  const ear = 12 * gape; for (const [e, l] of [[[[58, -12], [58.6, -18], [55, -24], [59.6, -22], [63.4, -18], [64.4, -12]], 0], [[[54, -9], [50.6, -14], [43.6, -19], [45, -15], [42.6, -14.4], [46.4, -11.4], [46.4, -9], [52, -5]], 1]]) laid(s, l ? [40, -14] : [50, -16], -ear, [0, 0], () => part(() => { steel(up(e), 1, M.bat); steel(up(e.map(([x, y]) => l ? [x + (50 - x) * .3, y + (-11 - y) * .3] : [x + (60 - x) * .36, y + (-15 - y) * .3])), -.4, M.lining) }))
  part(() => {
    steel(up(round([[53, -1.4], [51.6, -6], [53.4, -11], [58.4, -13.6], [64, -13], [68, -10], [72, -8.4], [76.4, -8], [78.8, -5.4], [78.4, -2.6], [70, -1.6], [61, -1.4]], 3)), of, SILVER); line(up([[53, -8], [55, -11], [59, -12.6], [63.6, -12]]), of + 1.8, SILVER); line(up([[69.4, -8.4], [75.6, -7.2]]), of + 1.4, SILVER)
    line(up([[57, -12.6], [58.4, -9.6], [56.8, -7.6], [58.6, -5]]), lit > .1 ? glow : -3, lit > .1 ? hot : M.dark)          // it burst when it was shot
    steel(up(round([[62.6, -9], [66.6, -9.4], [69, -7], [67.4, -4.4], [63.4, -4.6], [61.6, -6.6]], 3)), 0, M.dark); if (!blind) s.dot(...up([[65, -7.4]])[0], hot, glow + 1.6, 2, 2); steel(up([[74.8, -6.4], [77.2, -6.2], [76.8, -4], [74.6, -4.4]]), 0, M.dark); line(up([[60, -3], [68, -2.8]]), of + 1, SILVER)
    steel(up([[73.6, -2.6], [77.8, -3], [75.4, 6.6]]), 2.4, M.white); for (const [x, l] of [[71.4, 2], [68.4, 1.6], [65.4, 1.2]]) line(up([[x, -1.6], [x, -1.6 + l]]), 1.6, M.white)
  })
}
// What it does to the barrel: pinched between its fangs to half, the metal round them pushed up in folds
const pinch = ({part, steel, line}, k) => { const d = 2.4 * k; steel([[BITE - 7, -2.6], [BITE + 5, -2.6], [BITE, -2 + d]], -3, M.dark); steel([[BITE - 5, 4.8], [BITE + 6, 4.8], [BITE + 1, 4 - d]], -3, M.dark); for (const [a, b] of [[[BITE + 5, -2], [BITE + 2, 0]], [[BITE + 6.4, 3.6], [BITE + 3, 2]], [[BITE - 6, -1.4], [BITE - 3, .4]]]) line([a, b], 1.6 * k, SILVER) }
// It couldn't get out in front, so it got out here: two lips, lengthwise, one bent up and one down, and between them what burned. v: how far apart. fire: it's still coming
function burst(s, {part, steel, line}, v, fire) {
  const up = [[18, .4], [23, -1], [25, -.4], [29, -4.4], [31, -3], [35, -8], [36.6, -4.6], [40, -5], [43, 0]], low = [[18, 1.6], [23.6, 2.6], [26, 2.4], [30, 6], [32, 4.6], [36, 9.4], [38, 5.4], [43, 2]], open = l => l.map(([x, y]) => [x, 1 + (y - 1) * (.3 + .7 * v)])
  s.poly([...open(up), ...open(low).reverse()], fire ? M.ember : M.dark, {flat: true, lift: fire ? 3 : -3}); if (!fire) line([[24, 1], [31, .6], [38, 1.4]], -1.6, M.ember)
  // the torn metal: tongues of it, bent out and back, each its own length
  for (const [x, z, l, w] of [[25, -1, 6, 2.4], [30, -1, 9, 2.8], [36, -1, 11, 3], [41, -1, 6, 2.2], [24, 1, 5, 2.2], [31, 1, 10, 3], [37.6, 1, 8, 2.6]]) { const y = 1 + z * (2 + 3 * v), L = l * v; part(() => steel([[x + w, y - z * 1.4], [x + w * .7, y + z * L * .5], [x - 3 * v - 1, y + z * L], [x - w * .8, y + z * L * .4], [x - w, y - z * 1.4]], fire ? -3 : .2, SILVER)) }
}
