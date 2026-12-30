// What becomes of the revolver when the other bat has grown into it, if it isn't a staff: a long gun with a drum, as they built them after 1855. The same cylinder with the same seal, the same head for a hammer, the same red leather, and every new part is a bone of the bat that was shot.
// Measured on a carbine of that kind, with the cylinder as the measure: butt nearly four, barrel five, the butt one and a half high at its end, the neck a good half. The butt is a shoulder blade, and a real one looks like that: flat and wide, one ridge along it, and it narrows to a neck.
// Barrel to the right, level. 0,0 is the upper left corner of the cylinder, up is minus.
import {MAT as M, smooth} from "./paint.js"
import {kit, drum, head, barrel, mouth, glows, edged, box, wound, SILVER} from "./revolver.js"
export const KINDS = ["blade", "heads", "fin"]
const open = (p, n = 4) => smooth(p, n, false), round = (p, n = 4) => smooth(p, n)
const knob = (s, x, y, r) => s.poly(Array.from({length: 10}, (_, i) => [x + r * Math.cos(i * Math.PI / 5), y + r * Math.sin(i * Math.PI / 5)]), SILVER, {flat: true, lift: -.8})
// A long bone with a knob at each end
const bone = (s, {part, line}, [x0, y0], [x1, y1], w = 3) => part(() => { s.line([[x0, y0], [x1, y1]], w, SILVER, {flat: true, lift: -1.4}); for (const [x, y] of [[x0, y0], [x1, y1]]) { knob(s, x, y - w * .3, w * .72); knob(s, x, y + w * .4, w * .62) } line([[x0 + 1, y0 - w * .3], [x1 - 1, y1 - w * .3]], .6, SILVER) })
const RIB = [3.4, 3.4, 3.4, 3.2, 3, 2.8, 2.6, 2.4, 2.2, 2, 1.8, 1.4, 1]
const rib = (s, {part, line}, x, b, lean) => part(() => { const l = open([[x, -6.4], [x + 3 + lean * .4, -2], [x + 3.4 + lean, b * .4], [x + 1.4 + lean, b * .86], [x - 3.4 + lean, b]], 3); s.line(l, RIB, SILVER, {flat: true, lift: -1.4}); line(l.slice(1, 8).map(([a, c]) => [a - .8, c]), .4, SILVER) })
export function long(s, which = "blade", {cock = 0, ears = cock, spin = 0, lit = .5, fire = false, shine = 0, open: open_ = 0} = {}) {
  const k = kit(s), {part, steel, line, over} = k, [hot, glow] = glows(lit), was = s.mask, mine = s.mask = new Uint8Array(s.w * s.h), END = which === "heads" ? 70 : 76
  s.group(() => {
    if (which === "fin") part(() => { const dip = (a, b, d) => Array.from({length: 9}, (_, i) => { const u = i / 8; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - d * 4 * u * (1 - u)] }), T = [[68, 4], [58, 14], [43, 18], [27, 18], [14, 9.6]]; s.poly([[14, 4], ...T.slice(1).flatMap((e, i) => dip(T[i], e, [2, 4, 4, 3][i]))], M.lining, {flat: true, tone: (x, y) => (y < 7 ? -.8 : y < 11 ? .6 : -.2)}); for (const p of T.slice(1, 4)) line([[67, 5], p], -.6, SILVER); line([[14, 4.6], [68, 4.6]], .6, SILVER) })
    // the barrel, the spine on it, the ribs round it
    barrel(k, 14, END, -2, 4); part(() => steel([[14, -5], [38, -5], [41, -2], [14, -2]], .6))
    if (which !== "fin") { bone(s, k, [17, 7], [which === "heads" ? 40 : 44, 6.6]) } else bone(s, k, [17, 6.4], [36, 6.2], 2.4)
    for (let i = 0; i < 6; i++) { const x = 15 + i * 5.4; part(() => { steel([[x, -4], [x, -7], [x + 4.4, -7], [x + 4.4, -4]], -1.4, SILVER); steel([[x, -6.6], [x - 2.2, -9.4 - (i % 3 === 1 ? 1 : 0)], [x + 2.4, -7]], -.6, SILVER) }) }
    for (const r of which === "heads" ? [[24, 11.4, 0], [33.4, 9.6, 2]] : [[23, 10, 0], [31.6, 12, 1.4], [41, 9.4, 3]]) rib(s, k, ...r)
    if (which === "heads") muzzle(s, k, hot, glow, lit, open_); else { part(() => steel([[END - 5, -2], [END - 5, -4.6], [END - 3.4, -4.6], [END - 2, -2]], .4, SILVER)); mouth(k, END - 2, -3, 5) }
    // the butt: a shoulder blade, with its ridge
    if (which === "fin") {          // or only two arms of a wing, and one sees through between them
      bone(s, k, [-23, 11.6], [-50, 17], 3); bone(s, k, [-21, 16.6], [-46, 32], 3); part(() => steel(round([[-51, 13], [-48.4, 21], [-47.6, 28], [-44, 36], [-48, 36.4], [-52.4, 27], [-54.4, 15]], 3), -.8, SILVER)); part(() => { steel(round([[-9.6, 6.4], [-16, 7.6], [-24, 10], [-25, 18.6], [-16, 17.6], [-4, 16.4]], 3), -.2) })
    } else part(() => {          // three bones out of one neck, the skin tight between them, and across their ends the plate that stands on the floor
      const top = open([[-9.6, 6.4], [-16, 7.6], [-22, 9.2], [-36, 11.4], [-52, 14]], 4), low = open([[-50.6, 33.6], [-38, 28], [-26, 20.6], [-16, 17.6], [-4, 16.4]], 4), end = open([[-52, 14], [-49.6, 19.6], [-49, 26], [-50.6, 33.6]], 4)
      s.poly([...top, ...end, ...low], M.lining, {flat: true, tone: (x, y) => 0}); steel([...top.slice(0, 9), [-23.4, 19], ...low.slice(8)], -1, M.iron)
      s.line(top.slice(8), 2, SILVER, {flat: true, lift: -.8}); s.line(low.slice(0, 9), 2, SILVER, {flat: true, lift: -1.8}); s.line(open([[-23, 13], [-34, 17.6], [-42, 21], [-50, 23.6]], 4), [2.4, 2, 1.6, 1.6, 2.2], SILVER, {flat: true, lift: -1.2}); line(open([[-25, 14.8], [-35, 19.4], [-49, 25.6]], 4), -2.4, M.lining); line(open([[-26, 11.4], [-38, 13.8], [-50, 16.6]], 4), -2.4, M.lining)
      s.line(open([[-52.4, 14], [-50, 19.6], [-49.4, 26], [-51, 33.6]], 4), 3, SILVER, {flat: true, lift: -.6}); knob(s, -23, 13.4, 2)
    })
    leather(s, k)
    // the frame, the drum, trigger and guard: all of it as the revolver has it
    part(() => { steel([[-5, -4], [11, -4], [14, -3], [16, -1], [16, 6], [14, 11], [12, 13], [1, 13], [-1.6, 15.4], [-5, 16.4], [-9.6, 14], [-10.6, 8], [-8.6, 5.4], [-5.6, 3]], -1, M.iron); line([[-4.5, -3.5], [11, -3.5], [15, -1]], .6); s.dot(-6, 10.6, M.iron, .8, 2, 2) })
    part(() => { steel(box(-1, -2, 13, -1), -1, M.dark); steel(box(12, -2, 14, 12), fire ? 3 : lit > .1 ? glow : -2, fire || lit > .1 ? hot : M.dark); drum(s, k, [-.6, -1, 12, 12.2], {spin, hot, glow, lit, gem: true}) }, 0)
    part(() => steel(round([[3.6, 12.6], [6.4, 12.6], [5, 15], [5, 17], [7, 19.8], [5, 19.2], [3.4, 17], [3, 15]], 4), .4, SILVER))
    part(() => s.line(open([[11.6, 12.4], [13, 16], [11.4, 20.4], [6.6, 22.6], [1.6, 21.4], [-1.4, 18], [-3, 15.4]]), 1.3, M.pelt, {lift: 1.4}))
    head(s, k, cock, ears, hot, glow, lit)
  }, M.batRim, 0); s.mask = was; if (was) for (let i = 0; i < mine.length; i++) if (mine[i]) was[i] = 1
  edged(s, mine, shine); return s
}
// The neck of the butt, the same steel as the frame, cut crosswise like the grip: that's where his hand goes
const leather = (s, k) => { k.part(() => k.steel([[-10.4, 6.8], [-22, 9], [-22.6, 18.8], [-10, 17]], -1, M.iron)); wound(s, k, -22, 6, -10, 19, () => true) }
// The skull of the other one, short and round with long fangs, as a bat's is: it was made to hold the end of the barrel between its jaws, and the shot comes out of its mouth. open: 0 to 1, how far it gets them apart
function muzzle(s, {part, steel, line}, hot, glow, lit = 0, open = 0) {
  const at = deg => a => a.map(([x, y]) => { const c = Math.cos(deg * Math.PI / 180), n = Math.sin(deg * Math.PI / 180); return [55 + (x - 55) * c - y * n, (x - 55) * n + y * c] }), up = at(-16 * open), low = at(20 * open), of = -1
  part(() => {          // the lower jaw, from its joint behind the cheek
    steel(low([[53, -1], [57.6, -1], [58.4, 4], [63, 5.6], [72, 5.8], [77.4, 4.6], [78.4, 6.4], [76, 9], [68, 9.8], [59, 9], [54.4, 5]]), of - 1, SILVER); line(low([[59, 5.6], [64, 6.6], [73, 6.6]]), of + 1.4, SILVER)
    steel(low([[73.4, 5.6], [76.4, 5], [75, .4]]), 2, M.white); for (const x of [70.6, 67.4]) line(low([[x, 5.4], [x, 4]]), 1.4, M.white)
  })
  part(() => { steel(box(70, -2, 73, 4), .8, M.bat); line([[72.5, -1], [72.5, 3]], -3, M.dark) })
  for (const [e, l] of [[[[58, -12], [58.6, -17], [56, -21.6], [59.6, -20], [62.6, -17.4], [64, -12]], 0], [[[53, -9], [49.6, -13], [44.6, -16], [45.8, -13.4], [44, -12.4], [47, -10.6], [47.4, -8.6], [52, -5]], 1]]) part(() => { steel(up(e), 1, M.bat); steel(up(e.map(([x, y]) => l ? [x + (50 - x) * .3, y + (-10.6 - y) * .3] : [x + (60 - x) * .36, y + (-15 - y) * .3])), -.8, M.batEar) })
  part(() => {
    steel(up(round([[53, -1.4], [51.6, -6], [53.4, -11], [58.4, -13.6], [64, -13], [68, -10], [72, -8.4], [76.4, -8], [78.8, -5.4], [78.4, -2.6], [70, -1.6], [61, -1.4]], 3)), of, SILVER); line(up([[53, -8], [55, -11], [59, -12.6], [63.6, -12]]), of + 1.8, SILVER); line(up([[69.4, -8.4], [75.6, -7.2]]), of + 1.4, SILVER)
    line(up([[57, -12.6], [58.4, -9.6], [56.8, -7.6], [58.6, -5]]), lit > .1 ? glow : -3, lit > .1 ? hot : M.dark)          // it burst when it was shot
    steel(up(round([[62.6, -9], [66.6, -9.4], [69, -7], [67.4, -4.4], [63.4, -4.6], [61.6, -6.6]], 3)), 0, M.dark); s.dot(...up([[65, -7.4]])[0], hot, glow + 1.6, 2, 2); steel(up([[74.8, -6.4], [77.2, -6.2], [76.8, -4], [74.6, -4.4]]), 0, M.dark); line(up([[60, -3], [68, -2.8]]), of + 1, SILVER)
    steel(up([[74.4, -2.6], [77.8, -3], [75.8, 3.4]]), 2.4, M.white); for (const [x, l] of [[72, 1.8], [69, 1.4], [66, 1]]) line(up([[x, -1.6], [x, -1.6 + l]]), 1.6, M.white)
  })
}
