// His right hand on the revolver, seen from the gun's left side: so the thumb and the tips of three fingers lie on our side, the trigger finger comes through the ring from beyond.
// Measured on photographs, with the length of the cylinder as the measure: the web sits half a cylinder below the hammer, the thumb comes out of a thick ball, bends once and points forward over the frame. The fingers come round the front of the grip, one below the other, each a good half cylinder thick; between their claws and the ball of the thumb one sees the grip.
// Everything is drawn in the gun's own frame (see revolver.js) and turned with it. The whole arm is drawn turned over in the picture, as in naberius.js.
import {smith} from "./smith.js"
import {MAT as M, Sheet, smooth, grain} from "./paint.js"
import {arm} from "./naberius.js"
import {RING, LOOP, MUZZLE, SILVER, revolver, kit, guard, trigger, loop, hook} from "./revolver.js"
import {long, laid, JOINT, BEND} from "./long.js"
import {winds} from "./winds.js"
import {behind, before, pleads, core, hand as inFire, SHOT, inked} from "./pest.js"
const R = Math.PI / 180, FUR = M.fur, T = -1.1, CLAW = -.2
export const WRIST = [-31, 17]          // where his wrist is
export const turned = ([x, y], aim) => { const a = -aim * R, c = Math.cos(a), n = Math.sin(a); return [x * c - y * n, x * n + y * c] }
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), swung = ([x, y], deg) => { const c = Math.cos(deg * R), n = Math.sin(deg * R), a = x - JOINT[0], b = y - JOINT[1]; return [JOINT[0] + a * c - b * n, JOINT[1] + a * n + b * c] }
export const from = ([x, y], aim, neck = 0, size = 1) => { const [a, b] = turned(swung(WRIST, BEND * neck), aim); return [Math.round(x - a * size), Math.round(y - b * size)] }          // the cylinder's corner, from his wrist. neck: how far the grip is bent up; his hand turns with it
// Something round and long, a finger or a thumb, from joint to joint. It's black; only its back catches the light, and only as far as lit says, so that the claw stands alone; below 0: the more, the nearer to its tip. w: how thick at each joint
function limb(s, {part, over}, way, w, claw, {lit = 0, rim = M.dark, lift = 0} = {}) {
  const n = way.length - 1, X = way.map(p => p[0]), Y = way.map(p => p[1]), W = Math.max(...w) / 2 + 1, m = s.m, up = [m[1], m[3]]          // up: which way is up in the picture, seen from here
  part(() => {
    over([Math.min(...X) - W, Math.min(...Y) - W, Math.max(...X) + W, Math.max(...Y) + W], (x, y) => {
      let best = 1.001, q = 0, a = 0; for (let i = 0; i < n; i++) { const [x0, y0] = way[i], dx = way[i + 1][0] - x0, dy = way[i + 1][1] - y0, l = dx * dx + dy * dy, u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), ex = x - x0 - u * dx, ey = y - y0 - u * dy, r = Math.hypot(ex, ey) / ((w[i] + (w[i + 1] - w[i]) * u) / 2); if (r < best) { const L = Math.sqrt(l), nx = dy / L, ny = -dx / L, d = nx * up[0] + ny * up[1] > 0 ? -1 : 1; best = r; q = d * (ex * nx + ey * ny) / ((w[i] + (w[i + 1] - w[i]) * u) / 2); a = (i + u) / n } }
      if (best > 1) return null; for (let i = 1; i < n; i++) if (lit !== 3 && Math.abs(a - i / n) < .06 && q < .3) return [M.fur, T - 3, 0, -1]
      if (lit < 0 && q > .62 && a > .16) return [M.iron, 2.4 + 2 * a, 0, -.5]          // the thumb: its back catches the light, or nobody finds it before the palm
      if (lit === 3 && q < -.42) return [M.iron, 1.4 + a, 0, -.5]          // and so does the back of the trigger finger, all the way from the fist
      return q > -.6 ? [M.fur, T + (lit < 0 ? 1.8 : lit || .6) * a, 0, -1] : [M.lining, -1, 0, 1]          // its under side looks down: dark, until a candle burns below it
    }); s.line(claw, lit === 3 ? [2.6, 2.2, 1.2] : [2, 1.8, 1], M.claw, {flat: true, lift: lit ? CLAW + 2 : CLAW})
  }, rim, lift)
}
// The ring goes over the finger as one thin line, a step darker than the finger: with its dark edges on both sides it would cut the finger off his hand
const crosses = (s, k, was, ring = guard) => { const d = s.data, own = d.slice(); ring(s, k); for (let i = 0; i < d.length; i += 4) { if (own[i] === was[i] && own[i + 3] === was[i + 3] || own[i] === M.dark || own[i] === d[i] && own[i + 3] === d[i + 3]) continue; const over = d[i] === M.iron; for (let j = 0; j < 4; j++) d[i + j] = own[i + j]; if (over) d[i + 3] = Math.max(16, own[i + 3] - 20) } }
// Whatever was drawn since `was` gets darker by so many steps, black as in a cinder; only its fire doesn't. The gun is always a step darker than his hand: else black lies on black, and nobody finds his fingers
const NIGHT = .9, blackens = (d, was, by, claws = true) => { for (let i = 0; i < d.length; i += 4) if (d[i] !== M.ember && d[i] !== M.picture && (claws || d[i] !== M.claw) && (d[i] !== was[i] || d[i + 3] !== was[i + 3])) d[i + 3] = Math.max(16, d[i + 3] - Math.round(16 * by)) }
// Before the fire of its own shot it's black iron: its outline is the darkest thing there is, inside one still sees that it's round and heavy. A hard light runs along its upper edge, white at the mouth and red towards the grip, a second one along the barrel, its front glows red, its back drowns, and in the steel there are scratches. Its signs are full of soot. The fire bursts out of the gap before the drum too: one flat jet to each side. ux: to which side its upper edge looks, in the picture
function cut(s, was, [X, Y], ux, fire = true) {
  const d = s.data, W = s.w, mine = new Uint8Array(W * s.h); for (let i = 0, j = 0; i < d.length; i += 4, j++) if (d[i] !== was[i] || d[i + 3] !== was[i + 3]) mine[j] = 1
  const U = Math.sign(ux), set = (i, m, l) => { d[i] = m; d[i + 1] = d[i + 2] = 128; d[i + 3] = Math.max(1, Math.round(128 + 16 * l)) }; for (let j = 0, i = 0; j < mine.length; j++, i += 4) if (mine[j]) {
    const far = Math.hypot(j % W - X, (j / W | 0) - Y), edge = !mine[j - 1] || !mine[j + 1] || !mine[j - W] || !mine[j + W], top = !mine[j - W] || Math.abs(ux) > .3 && !mine[j + U], m = d[i], l = (d[i + 3] - 128) / 16, x = j % W, y = j / W | 0
    const own = c => { d[i] = M.picture; for (const n of [0, 1, 2]) d[i + 1 + n] = c[n] }; if (m === M.ember || m === M.eye || !fire && m === M.white) continue; if (!fire && !top && (m === M.batRim || m === M.rim)) { own([128, 116, 134]); continue } if (top) own(fire ? far < 34 ? [255, 248, 230] : far < 56 ? [255, 197, 100] : [214, 108, 44] : far < 46 ? [255, 248, 255] : [206, 192, 212]); else if (edge) fire && far > 62 ? own([92, 44, 30]) : set(i, M.dark, -7); else if (m === M.ember || m === M.eye || m === M.white || m === M.batRim || m === M.rim || m === M.dark || m === M.throat) set(i, M.dark, -7)
    else { const v = (m === SILVER ? 2.6 + .5 * l : m === M.iron ? 1.1 + .8 * l : m === M.lining ? .2 + .5 * l : -.4 + .5 * l) - far / 75 + (far < 12 ? 1 : 0) + (fire ? 0 : 1.3); const steel = v > 1.9 ? [150, 138, 152] : v > .8 ? [88, 80, 94] : v > -.5 ? [50, 45, 56] : [24, 20, 28]; own(steel); if (v < 1.9 && (x * 5 + y * 13) % 47 === 0 && far < 60) for (const n of [0, 1, 2]) d[i + 1 + n] += 34 } }
  if (!fire) return
  // on top it stands square to the barrel; below it strikes forward past the ring, or one doesn't see his finger in there any more
  for (const [m, lift] of [[.8, "Y3"], [.6, "Y4"], [.4, "Y5"]]) for (const [x, y, l] of [[18.6, -5, [[-2, 0], [2, 0], [3.4, -5], [1.4, -12], [-.4, -8], [-3.4, -10], [-2.6, -4]]], [19.4, 8, [[-1, -1.4], [2.4, -2.6], [8, 1], [13.6, 7], [8.6, 5], [6, 7.4], [2, 3]]]]) s.poly(l.map(([a, b]) => [x + a * m, y + b * m]), SHOT[lift][0], {flat: true, lift: 0})
  { const m = s.m, z = s.s; inked(s); s.m = m; s.s = z }
}
// He fires it with its jaws shut: the light can't get past the teeth, so it runs from the chamber forward to them and backwards through all of it; before them the barrel stays dark. Bones and steel stay black, every joint burns, and what's skin glows. thru: how far it has got, 0 to 1
function inside(s, was, thru, X, Y, aim) {
  const d = s.data, a = -aim * R, c = Math.cos(a), n = Math.sin(a), set = (i, m, l) => { d[i] = m; d[i + 1] = d[i + 2] = 128; d[i + 3] = Math.max(1, Math.min(255, 128 + Math.round(16 * l))) }, far = 80 * thru
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const i = (y * s.w + x) * 4, m = d[i]; if (!d[i + 3] || m === was[i] && d[i + 3] === was[i + 3]) continue; const t = (x - s.ox - X) * c + (y - s.oy - Y) * n, q = (y - s.oy - Y) * c - (x - s.ox - X) * n, u = Math.abs(t - 6), k = far - u; if (k < 0) continue; if (t > 57 && Math.abs(q - 1) < 5.4) { if (m !== M.batRim) set(i, M.dark, -5); continue } if (t > .8 && t < 11.4 && (Math.abs(q - 2.4) < 1.1 || Math.abs(q - 7.6) < 1.1)) { set(i, M.ember, -1.6); continue } if (t > -4 && t < 13 && q > -3 || t > 11 && t < 38 && q < -5) { set(i, M.dark, -5); continue } const hot = Math.max(0, 1 - k / 14) * (thru < 1)          // hot: the front of it, just passing
    if (m === M.dark) set(i, hot > .5 ? M.white : M.ember, 2.6 - .02 * u); else if (m === M.eye || m === M.ember) set(i, M.white, 3); else if (m === M.lining || m === M.batEar || m === M.throat || m === M.tongue) set(i, M.ember, 1.2 + hot - .02 * u); else if (m === M.batRim) set(i, M.ember, hot > .5 ? 1 : -1.6); else set(i, M.dark, -4)
  }
}
// pull: 0 the finger lies along the frame beyond, 1 it's on the trigger. thumb: 1 on the ears of the hammer. tail: how many turns of the ring's creature are on his arm. who: for measuring, which dot belongs to what (1 gun, 2 palm, 3 trigger finger, 4 to 6 the three others, 7 thumb)
// The new gun in the same fist. It's drawn pointing left, his hand is drawn pointing right
const lays = (s, which, aim, g) => { const m = s.m, z = s.s, [x, y] = g([30, 2]), p = smith(which.name, {...which, aim}), d = p.data; for (let i = 0; i < d.length; i += 4) if (d[i] === M.picture) d[i + 1] = 255 - d[i + 1]; s.straight(); s.lay(p, x, y, true); s.m = m; s.s = z }
export function held({elbow, wrist, aim = 0, cock = 0, ears, spin = 0, lit = 0, fire = false, pull = 0, thumb = 0, tail = 0, shine = 0, who = false, grown = null, gape = 0, cracks = 0, dark = 0, thru = 0, split = 0, blind = false, seal = 0, black = false, bright = false, eyes = Math.max(cock, fire ? 1 : 0), night = 0, raw = false, size = 1, fits = 0, fore = false, open = false, smith: which} = {}) {
  const s = arm({elbow, wrist, what: "gun", far: which ? 40 : 0}); if (fore) forearm(s, elbow, wrist); const neck = grown ? grown.neck ?? 1 : 0, [X, Y] = from(wrist, aim, neck, size), k = kit(s), hand = draw => (neck ? laid(s, JOINT, BEND * neck, [0, 0], draw) : draw()), {steel, line} = k, d = s.data, none = night ? d.slice() : null; if (tail) winds(s, elbow, wrist, tail, -1.8)
  if (who) s.who = new Uint8Array(s.w * s.h); const as = (n, draw) => { if (!who) return draw(); const outer = s.mask, m = s.mask = new Uint8Array(s.w * s.h), was = d.slice(); draw(); s.mask = outer; for (let i = 0; i < m.length; i++) if (m[i]) { s.who[i] = n; if (outer) outer[i] = 1 } else if (d[i * 4] !== was[i * 4]) s.who[i] = 0 }
  // Its edge only stays where it's the edge of everything; inside it becomes a quiet line
  const rimmed = (draw, inside) => { const was = d.slice(); s.group(draw, M.rim, -1.2); for (let i = 0; i < d.length; i += 4) if (d[i] === M.rim && was[i] && was[i] !== M.rim && d[i + 3] === 109) { const [m, l] = was[i] === M.pelt ? [M.pelt, 0] : inside; d[i] = m; d[i + 1] = d[i + 2] = 128; d[i + 3] = 128 + 16 * l } }
  const g = p => { const [a, b] = turned(p, aim); return [X + a * size, Y + b * size] }; if (raw) behind(s, g, aim, size)
  s.turn(0, 0, -aim, size, X, Y); try {
    // beyond the gun: his palm, pressed against the back of the grip
    hand(() => as(2, () => rimmed(() => { steel(smooth([[-11, 8], [-16, 6.6], [-22, 6.6], [-28, 9.6], [-33, 11.4], [-34, 17], [-33, 22.6], [-29.4, 25], [-27, 29.6], [-24.4, 32], [-22, 31], [-14, 22]], 3), -1.2, FUR) }, [M.pelt, -5])))
    if (black) { const m = s.m, z = s.s; core(inFire(s, SHOT), (l, q) => g([MUZZLE + l / size, q / size])); inked(s); s.m = m; s.s = z }
    const of = {cock, ears: ears ?? 0, spin, lit, fire, shine, eyes, raw, fits, open}, bare = d.slice(); as(1, () => (which ? lays(s, which, aim, g) : grown ? long(s, {...of, gape, cracks, grown, split, blind, seal, fire2: thru > 0}) : revolver(s, of)))
    if (black) cut(s, bare, s.map([MUZZLE, 0]), turned([0, -1], aim)[0]); else if (bright && !which) cut(s, bare, s.map([MUZZLE, 0]), turned([0, -1], aim)[0], false); else if (!which) blackens(d, bare, dark + NIGHT); if (thru) inside(s, bare, thru, X, Y, aim)
    if (raw) { const m = s.m; before(s, g, aim, size); s.m = m }          // what isn't gun yet
    // As long as he doesn't mean it, his trigger finger lies stretched along the frame, on the far side: one sees it through the ring, and its claw before it. Then it's drawn back and goes in
    if (pull < .5) { const v = Math.min(1, pull * 2.6); as(3, () => limb(s, k, [[-6 - 3 * neck, 17.8 - 2 * neck], [4 - v, 15.8], [15 - 8 * v, 13.6 + 2 * v]], [5.6, 5.6, 5], [[16 - 8 * v, 13.4 + 2.2 * v], [19.6 - 9 * v, 12.8 + 3.2 * v], [23 - 11 * v, 13 + 4.2 * v]], {lit: 3})); if (!which) { (grown ? trigger : hook)(s, k); (grown ? guard : loop)(s, k) } }
    // the trigger finger when he does: from his fist along the frame beyond, through the ring from behind, and its claw hooks round the trigger. One sees its back all the way, or it hangs on nothing
    if (pull >= .5) {
      const u = 2.4 * (1 - pull), was = d.slice(), way = grown ? [[-5.6 - 3.4 * neck, 17.2 - 1.8 * neck], [1 + u, 16.8], [5.6 + u, 16.6]] : [[-6, 19], [1 + u, 18.8], [7 + u, 18.4]], nail = grown ? [[6.6 + u, 16.6], [8.4 + u, 17.6], [9 + u, 19.6]] : [[8 + u, 18.4], [9.8 + u, 19.2], [10.4 + u, 21]]
      as(3, () => limb(s, k, way, black ? [4.4, 3.8, 3.2] : [5, 4.6, 4.2], nail, {lit: black ? 0 : 3})); if (black) s.line(smooth(grown ? RING : LOOP, 3, false), 2.4, M.dark, {flat: true, lift: -7}); else if (!which) crosses(s, k, was, grown ? guard : loop)
    }
    const F = grown ? 0 : 1          // on the revolver his knuckles stand out before the grip, so that one sees four of them even in its shadow
    // before it, each as thick as on his other hand: little finger, ring finger, middle finger. One sees their last two joints; the front ones stand out before the grip like steps
    const THUMB = [[-12, 8], [-6.8, 11.4], [-3, 15]], PULLS = [[-14, 1], [-15 - 2 * cock, -5 - cock], [-16 - 5 * cock, -9.4 + 2 * cock]].map(p => (neck ? swung(p, -BEND * neck) : p)), o = THUMB.map((p, i) => mix(p, PULLS[i], thumb))
    hand(() => rimmed(() => {
      as(6, () => limb(s, k, F ? [[-8, 38.2], [-11, 36.8], [-14, 37.2]] : [[-9.2, 33.8], [-13.8, 33.2]], F ? [5.8, 5.6, 5] : [6, 5.8], [[-14.6, 33 + 4 * F], [-16.4, 32.4 + 4 * F], [-17.8, 31 + 4 * F]]))
      as(5, () => limb(s, k, F ? [[-1.8, 31.6], [-6.4, 29.8], [-12.6, 30]] : [[-6.2, 27.8], [-12.6, 26.8]], F ? [6.6, 6.4, 5.6] : [6.6, 6.4], [[-13.6, 26.4 + 2.8 * F], [-15.6, 25.6 + 2.8 * F], [-17.2, 24 + 2.8 * F]]))
      as(4, () => limb(s, k, F ? [[1.4, 25], [-4, 22.9], [-10.4, 22.6]] : [[-3.2, 21.8], [-10.4, 20.4]], F ? [6.8, 6.6, 5.8] : [6.8, 6.6], [[-11.4, 19.9 + 1.9 * F], [-13.6, 19 + 1.9 * F], [-15.2, 17.2 + 1.9 * F]]))
    }, [M.dark, 0]))
    // each knuckle is round and catches the light in front
    if (F) hand(() => { for (const [x, y, r] of [[1.4, 25, 3.2], [-1.8, 31.6, 3.1], [-8, 38.2, 2.7]]) line(smooth([[x + r * .3, y - r * .9], [x + r * .9, y - r * .2], [x + r * .6, y + r * .6]], 3, false), black ? 1.4 : 2, M.iron, black ? 3.4 : 1.4) })
    // his thumb with its thick ball lies across the steel: one sees the frame above it and below it
    hand(() => as(7, () => rimmed(() => { steel(smooth([[-32, 11.8], [-28, 9.4], [-22, 6.6], [-16, 6.4], [-11, 6.6], [-10, 11], [-14, 13.4], [-18.8, 14.6], [-21.6, 18.6], [-24.4, 24.6], [-29, 24.6], [-32, 21.6]], 3), -1.2, FUR); steel(smooth([[-29, 13], [-24, 10], [-18.6, 10], [-19, 13.4], [-22.4, 17.6], [-25.4, 22], [-28.6, 20]], 3), .3, FUR); limb(s, k, [[-19, 10], o[0], o[1]], [8, 7.4, 6.4], [mix(o[1], o[2], .3), mix(o[1], o[2], .7), o[2]], {lit: -1}) }, [M.dark, 0])))
    if (raw) { const m = s.m; pleads(s, g, aim, size); s.m = m }
    if (black) for (let i = 0; i < d.length; i += 4) if (d[i] === M.fur || d[i] === M.pelt || d[i] === M.coat || d[i] === M.lining && d[i + 3] > 60) d[i + 3] = Math.min(255, d[i + 3] + 30)          // before the fire his hand is a step lighter than the gun, or both are one black lump
    if (night) { blackens(d, none, night, false); for (let i = 0; i < d.length; i += 4) if ((d[i] === M.fur || d[i] === M.pelt || d[i] === M.iron) && (d[i] !== none[i] || d[i + 3] !== none[i + 3])) for (const j of [1, 2]) d[i + j] = 128 + Math.round((d[i + j] - 128) * .3) }          // over a candle: black, and only his edges burn
  } finally { s.straight() }
  return s
}
// His forearm, when it lies before the book: as thick as his fist, straight on behind the cuff, in two or three folds, and round at the elbow
function forearm(s, E, W) {
  const l = Math.hypot(W[0] - E[0], W[1] - E[1]), a = [(W[0] - E[0]) / l, (W[1] - E[1]) / l], at = (u, w) => [E[0] + a[0] * u - a[1] * w, E[1] + a[1] * u + a[0] * w], end = l - 7.4
  s.group(() => {
    s.poly(smooth([at(end, -7.6), at(end * .6, -9), at(end * .2, -10.4), at(-6, -10), at(-11, -4), at(-10.6, 4), at(-5, 10.6), at(end * .3, 11), at(end * .7, 9), at(end, 7.8)], 3), M.coat, {puff: 7, lift: .2})
    for (const [u, w, v, q, d] of [[end - 1, -4, end * .5, -1, -2.4], [end - 2, 4, end * .4, 3, -2], [end * .3, -8, -3, 0, -2.4], [end * .24, 8, -4, 4, -1.6]]) s.line([at(u, w), at((u + v) / 2, (w + q) / 2 + 1), at(v, q)], [1.6, 1.4, .6], M.coat, {flat: true, lift: d})
    // towards his body it goes into the shadow
    s.poly(smooth([at(4, -10), at(-6, -10), at(-11, -4), at(-10.6, 4), at(-5, 10.6), at(6, 11), at(1, 4), at(3, -3)], 3), M.coat, {flat: true, lift: -2.6})
  }, M.rim, -1)
  // the cuff turned back over it: cut off straight, wider than his wrist, with its gold edge
  s.group(() => { s.poly([at(end - 4, -10.4), at(end + 6, -9.6), at(end + 6, 9.8), at(end - 4, 10.8)], M.coat, {puff: 5, lift: .8}); s.line([at(end + 5.4, -9.4), at(end + 5.4, 9.6)], 2, M.gold); s.line([at(end - 3.4, -10), at(end - 3.4, 10.4)], 1, M.gold, {lift: -.8}); for (const w of [-5, 0, 5]) s.dot(...at(end + 1, w), M.gold, .8, 2, 2) }, M.rim, -.6)
}
// The long gun by itself, where he has stood it: 0,0 is the corner of the cylinder
export function alone({aim = 95, ...of} = {}) { const s = new Sheet(200, 200, 100, 112); s.turn(0, 0, -aim); long(s, {...of, eyes: of.cock || 0}); blackens(s.data, new Uint8Array(s.data.length), NIGHT); return s.straight() }
