// His staff, and how it comes to be: an old stick, a bat that gives itself, and what the two of them turn into. 0,0 is where its foot stands.
// One set of bones from the bat to the claw: arm and forearm stay arm and forearm, the thumb's claw grows into the talon, his legs become the two other fingers,
// and his face sinks into the palm. Nothing is taken away and nothing is put in its place; the numbers below only move.
import {MAT as M, Sheet, grain, soft, cloud} from "./paint.js"
const R = Math.PI / 180, LEAN = 2.6, mix = (a, b, k) => a + (b - a) * k, ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k)), part = (m, a, b) => ease((m - a) / (b - a)), two = (a, b, k) => a.map((v, i) => mix(v, b[i], k))
const WAY = [[0, 0, 3], [1.4, -14, 3.4], [-2, -31, 4], [2.6, -49, 3.8], [-1.4, -67, 4.4], [2, -85, 4.2], [-.4, -98, 4.6], [1.6, -109, 3.2], [1, -120, .8]], POINT = 120      // the stick, bent as it grew: x, y, how thick
const wood = y => { let i = 0; while (i < WAY.length - 2 && -y > -WAY[i + 1][1]) i++; const a = WAY[i], b = WAY[i + 1], k = Math.max(0, Math.min(1, (y - a[1]) / (b[1] - a[1]))), s = k * k * (3 - 2 * k); return [mix(a[0], b[0], s), mix(a[2], b[2], k)] }
const TWIGS = [[-31, -1, [[-6, -35], [-8, -40], [-10.4, -42]]], [-49, 1, [[6.6, -54], [8, -58], [10.4, -59.6]]], [-85, -1, [[-4, -88], [-7.8, -90]]], [-76, 1, [[3.4, -79], [5.4, -79.4]]]]
export const ORB = [-1.6, -121.8]
// The strips of paper: where the thread is tied, how long thread and strip are, which signs, how it hangs, how many points it is wide
const SLIPS = [{x: -7.6, y: -90, thread: 4, long: 21, sign: 0, off: -5, w: 5}, {x: 5, y: -79, thread: 5, long: 17, sign: 1, off: 7, w: 5}, {x: 10, y: -59, thread: 3, long: 24, sign: 2, off: 3, w: 5}, {x: -10, y: -42, thread: 3, long: 16, sign: 3, off: -4, w: 5}]
const SIGN = ["#.# .#. ### .#. #.# ... .#. ### .#. .#. #.# ... ##. .## .#.", "### #.# .#. .#. ### ... #.# .#. #.#", ".#. #.# #.# .#. ... ### ..# ### #.. ### ... .#. ### #.# .#. .#.", "#.# ### .#. ... .## ##. .#. .#."].map(t => t.split(" "))

// Wings. Angles in degrees, 0 out to the side, 90 up, and how long the bone is: arm, forearm, three pieces of the thumb, then the three long fingers with the skin between them
const FLY = {arm: [[49, 9.1], [41, 7.8]], nail: [[100, 1.7], [95, 1.4], [90, .8]], skin: [[-25, 15.3], [-68, 20.2], [-93, 22]]}
const HIT = {arm: [[60, 9.4], [57, 9]], nail: [[118, 1.8], [100, 1.5], [90, .8]], skin: [[22, 21], [-14, 24], [-52, 22]]}
const SAG = {arm: [[2, 9], [-24, 8.6]], nail: [[60, 1.8], [40, 1.5], [20, .8]], skin: [[-62, 17], [-82, 19], [-99, 18]]}
const END = [{arm: [[24, 9.8], [66, 9.8]], nail: [[90, 7], [117, 6.7], [160, 5.6]], skin: [[-78, 7], [-92, 5.6], [-104, 4.4]]}, {arm: [[11, 10.6], [52, 9]], nail: [[82, 6.4], [112, 6], [150, 4]], skin: [[-72, 6], [-90, 7.6], [-100, 4]]}]
const LEG = {fly: [[-84, 3], [-90, 2.4], [-90, 1], [-90, .8], [-90, .6]], hit: [[-52, 5.4], [-108, 4.6], [-96, 1.6], [-90, 1], [-84, .6]], end: [[[74, 5.2], [101, 3], [116, 2], [120, 1.2], [120, .5]], [[56, 12.4], [81, 12.6], [104, 8.2], [138, 7.2], [174, 6]]]}
const chain = (p, bones, d) => { const out = [p]; for (const [a, l] of bones) { const [x, y] = out[out.length - 1]; out.push([x + d * Math.cos(a * R) * l, y - Math.sin(a * R) * l]) } return out }

// s.down: how far the blood has run down, s.up: how far it has come back, both 0 to 1. hit: his wings thrown open, sag: they sink, m: from the bat to the claw. orb: 0 nothing, .55 it hangs there wet, 1 hard.
// lit: something burns, and it burns with it. turn: how the crystal stands, beat: the blood in it, close: his fingers, one: which finger moves, stir: the draught in the papers, fly: they're thrown up
export function staff({down = 1, up = 1, bat = true, hit = 0, sag = 1, m = 1, orb = 1, lit = 0, turn = 0, beat = 0, close = 0, one = -1, stir = 0, fly = 0, drop = -1, mouth = 0, blink = 1, nick = 0} = {}) {
  const s = new Sheet(116, 178, 58, 164); s.turn(0, 0, LEAN, 1); const red = lit > .1 ? [M.ember, l => l + 1 + 3 * lit] : [M.eye, l => l], put = (x, y, mat, lift = 0, nx = 0, ny = 0) => { const [a, b] = s.map([x, y]); s.put(Math.floor(a), Math.floor(b), mat, nx, ny, lift) }
  const top = -mix(POINT, 101, bat ? part(m, .06, .36) : 0), body = [mix(.6, 0, m), -103], END0 = -104
  const G = {left: [], right: []}
  // ---- the bones, wherever they are just now
  const wing = (side, i) => {
    const d = side, k = part(sag, 0, 1), from = t => HIT[t].map((h, j) => two(two(FLY[t][j], h, hit), SAG[t][j], k)), e = END[i], w = (a, b) => part(m, a, b)
    const arm = from("arm").map(([a, l], j) => { const q = w(.06 + .1 * j, .56 + .16 * j); return [mix(a, e.arm[j][0], q) - (j ? 0 : 4 * close * (one === i ? 1 : .25)), mix(l, e.arm[j][1], q) + (j ? 5 : 2) * Math.sin(Math.PI * part(m, .12, .9))] }), nail = from("nail").map(([a, l], j) => { const q = w(.2 + .08 * j, .8 + .1 * j); return [mix(a, e.nail[j][0], q) + 5 * close * (one < 0 || one === i ? 1 : 0), mix(l, e.nail[j][1], q)] })
    const p = chain([body[0] + d * mix(3.7, 1.6, m), mix(-107.4, -101, w(0, .6))], [...arm, ...nail], d), skin = from("skin").map(([a, l], j) => { const q = w(.1 + .06 * j, .66 + .1 * j), c = [mix(a, e.skin[j][0], q), mix(l, e.skin[j][1], q)]; return chain(p[2], [[c[0] + 9, c[1] * .5], [c[0] - 9, c[1] * .5]], d) })
    return {p, skin, d, i}
  }
  const leg = (d, i) => { const q = j => part(m, .14 + .06 * j, .74 + .06 * j), bones = LEG.fly.map((v, j) => two(v, LEG.hit[j], hit)).map(([a, l], j) => [mix(a, LEG.end[i][j][0], q(j)) + (j > 1 ? 4 * close * (one < 0 || one === i + 2 ? 1 : 0) : 0), mix(l, LEG.end[i][j][1], q(j))]); return chain([body[0] + d * mix(2.2, .2, m), mix(-98.4, -101.6, q(0))], bones, d) }
  const band = (x, y, t) => (m > .4 && Math.floor(t * 3) % 2 ? 1.6 : -.4), rimmed = f => s.group(f, M.batRim, -.7 * m)
  const finger = (p, n, thin = 0) => rimmed(() => {              // n: how many of its points are bone, the rest is talon
    for (let i = 1; i < n; i++) s.line([p[i - 1], p[i]], [mix(2.4 - thin, 3.6, m), mix(2 - thin, 3, m)], m < .3 ? M.batArm : M.pelt, {lift: .2, tone: band})
    if (m > .3) for (const [x, y] of p.slice(1, n)) { const r = 2.7 * part(m, .3, .8); s.poly([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], M.pelt, {flat: true, lift: 2}) }
    s.line(p.slice(n - 1), [mix(1.6, 3.2, m), mix(1.2, 2.4, m), mix(1, 1.6, m), .7], M.claw, {tone: (x, y, t) => -2.2 + t * 1.1 + 1.6 * (1 - m)})
    const raw = part(m, .12, .4) * (1 - part(m, .74, 1)); if (raw > .15) for (let i = 1; i < n; i++) s.line([two(p[i - 1], p[i], .5 - .5 * raw), two(p[i - 1], p[i], .5 + .4 * raw)], 1, M.eye, {lift: -1.6, tone: (x, y) => (grain(x, y) > .6 ? 1 : 0)})          // the skin has split, and there is what pulls
  })
  const skin = w => {                                       // what is left of the wing: it tears from the edges in, and at the end only rags hang from the bones
    const [S, E, W] = w.p, tips = w.skin.map(q => q[2]), mid = w.skin.map(q => q[1]), hip = [body[0] + w.d * mix(3.7, 3, m), mix(-97.4, -99, m)], dip = (a, b, k) => { const c = two(a, b, .5); return two(c, W, k) }, torn = part(m, .08, .66)
    s.group(() => {
      const edge = [S, E, W, mid[0], tips[0], dip(tips[0], tips[1], .22), tips[1], dip(tips[1], tips[2], .22), tips[2], dip(tips[2], hip, .16), hip], seen = new Sheet(s.w, s.h, s.ox, s.oy); seen.m = s.m; seen.s = s.s
      seen.poly(edge, M.batSkin, {puff: 3, tilt: [w.d * -.12, .2]}); const bones = [[S, E], [E, W], ...w.skin.map((q, j) => [q[0], q[2]])].map(q => q.map(v => s.map(v)))
      for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (!seen.data[i + 3]) continue
        const near = Math.min(...bones.map(([a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) }))
        if (near > .8 && torn > 0) { const hole = cloud((x - bones[1][1][0]) * .23 + 40, (y - bones[1][1][1]) * .23 + 9 * w.d + 40, 2); if (hole < torn * .95 - .1 + .03 * near) continue }
        s.put(x, y, M.batSkin, seen.data[i + 1] / 127.5 - 1, seen.data[i + 2] / 127.5 - 1, (seen.data[i + 3] - 128) / 16 - 1.2 * torn) }
      for (const q of w.skin) s.line(q, [mix(1.4, 1, m), 1], M.batArm, {lift: mix(.2, -.6, m)})
    }, M.batRim, -.6 - .8 * m)
  }
  const L = bat && wing(-1, 0), Q = bat && wing(1, 1), front = bat && leg(-1, 0), behind = bat && leg(1, 1)
  if (bat) { if (m > .02) finger(behind, 3, .4); skin(L); skin(Q) }
  // ---- the wood. Blood comes down it in three threads along the grain, and where it has been the wood goes black, from the thread outwards
  const D = down * 176, lag = [0, 13, 27], off = [-1, .9, -.1], thread = (y, i) => off[i] + 2.2 * (soft(y * .13 + 40, i * 7) - .5) + 1.1 * (soft(y * .4 + 40, i * 3) - .5)
  const U = Math.pow(up, 1.5) * 128, back = up > 0 && up < 1
  const skinOf = (x, y, across, half) => {                          // what one point of the wood is made of
    const run = Math.max(0, y - END0), a = across; let blood = 9, black = 0, hot = -9
    for (let i = 0; i < 3; i++) { const front = D - lag[i], near = Math.abs(a - thread(y, i)); if (down > 0 && run < front) { const age = front - run; if (near < .62 && (age < 40 + 12 * i || down < 1 && grain(Math.floor(y / 5), i) > .55)) { blood = 1; hot = Math.max(hot, age < 3 ? 1 : age < 22 ? -.6 : -1.8) } if (near < age * .11) black = 1 } }
    if (down >= 1) { black = 1; blood = 9 }
    if (back) for (let i = 0; i < 3; i++) { const h = -(U - 9 * i), gap = y - h, near = Math.abs(a - thread(y, i)); if (gap > 0 && gap < 46 - 8 * i && near < (gap < 3 ? 1.3 : .62) && !(gap > 8 && Math.floor(gap / 7) % 3 === 2)) { blood = 1; hot = Math.max(hot, gap < 3 ? 2 : gap < 16 ? .4 : -1) } }
    if (down >= 1 && drop >= 0 && Math.abs(-y - drop * 100) < 2.4 && Math.abs(a - thread(y, 0)) < 1) { blood = 1; hot = Math.abs(-y - drop * 100) < 1.2 ? .6 : -1 }
    if (blood === 1) return [M.eye, hot]
    const edge = a < -half + 1.1; if (black) return [M.pelt, (edge ? 2.2 : grain(Math.floor(x) >> 1, Math.floor(y) >> 2) > .8 ? -1.4 : 0)]
    const line = Math.floor(a * 1.4 + 3 * soft(y * .1 + 30, 4) + 20); return [M.stick, (line % 3 === 0 ? -1.8 : line % 3 === 1 ? .5 : 0) + (grain(line, Math.floor(y / 6)) > .72 ? -1.4 : 0) + (edge ? 1 : 0)]
  }
  const shaft = (y0, y1) => { for (let y = y0; y < y1; y += .5) { const [cx, w] = wood(y), half = Math.max(.6, w / 2); for (let a = -half; a <= half; a += .5) { const [mat, lift] = skinOf(cx + a, y, a, half); put(cx + a, y, mat, lift, a / half * .8, 0) } } }
  const stick = (p, y0) => { for (let i = 1; i < p.length; i++) for (let k = 0; k <= 1; k += .08) { const [x, y] = two(p[i - 1], p[i], k), w = 1.1 - .35 * (i - 1 + k); for (let a = -w; a <= w; a += .5) { const [mat, lift] = D - 30 > y0 - END0 || down >= 1 ? [M.pelt, .6] : [M.stick, .4 - (a > .3 ? 1.4 : 0)]; put(x + a, y, mat, lift) } } }
  s.group(() => { shaft(Math.max(top, bat ? -106 : top), -2); for (const [y, d, p] of TWIGS) stick([[wood(y)[0], y], ...p], y); if (!bat || m < .5) { stick([[-1.4, -99], [-3.6, -104], [-4, -107]], -99); stick([[2.6, -101], [4.6, -105.6]], -99) } }, M.rim, down < 1 ? -.6 : 0)
  s.group(() => s.poly([[-2, -3], [2, -3], [.6, 5], [-.6, 5]], M.iron, {puff: 1.6, lift: .6}), M.dark)
  if (down > .7 && (up < .25)) { const w = 6 * part(down, .7, 1) * (1 - part(up, 0, .22)); for (let x = -w; x <= w; x += .5) for (const y of [5, 6]) if (y < 6 || Math.abs(x) < w * .6) put(x, y, M.eye, Math.abs(x) < w * .4 && y < 6 ? -1 : -2) }
  // where he holds it: sinews that came down with the blood and pulled tight. They're the last of the bat to arrive
  const tie = bat ? part(m, .3, .9) : 0; if (tie > 0) {
    for (const [x, k] of [[-1.8, .9], [1.6, 1], [.2, .8]]) for (let y = -94; y < -94 + 24 * Math.min(1, tie * 1.6) * k; y += .5) put(wood(y)[0] + x * (1 - .3 * (y + 94) / 24) + .8 * Math.sin(y * .3 + x), y, M.coat, x < 0 ? 1 : -.4)
    for (let i = 0; i < Math.floor(tie * 6.99); i++) { const y = -70 + i * 2.4, x = wood(y)[0]; s.line([[x - 2.8, y], [x + 2.8, y - 1.2]], 1.4, M.coat, {lift: i % 2 ? -.6 : .8}) } }
  // ---- the papers
  for (const [i, p] of SLIPS.entries()) slip(p, i)
  function slip(p, i) {
    const soaked = Math.max(0, Math.min(1, (D - 24 - (p.y - END0)) / 34)), wet = down >= 1 ? 1 : soaked, on = up >= 1 ? 1 : back ? Math.max(0, Math.min(1, (U + p.y + 6) / 8)) : 0, now = back ? Math.max(0, 1 - Math.abs(U + p.y - 4) / 22) : 0
    const turn = p.off + 5 * stir * Math.sin(i * 2.4 + 1) + fly * (i % 2 ? 118 : -112) * (1 - .1 * i), sign = SIGN[p.sign], mid = (p.w - 1) / 2; let a = -90 + turn, x = p.x, y = p.y
    const ink = (c, r, X, Y) => {                                // one point of the strip: c across, r along
      const rag = r - p.long + 4, out = c === 0 || c === p.w - 1; if (rag > 0 && grain(c + i * 5, 3) * 4 < rag || out && grain(r + i * 9, c) > .8) return
      const f = (sign[r - 2] || "")[c - Math.round(mid) + 1] === "#", dry = wet >= 1 || wet > 0 && (r / p.long > 1 - wet * 1.15 || grain(c, r) < wet * .5)
      if (f && on > .1) put(X, Y, red[0], red[1](now > .3 ? 1.6 : -1.2 + .8 * beat)); else if (f) put(X, Y, dry ? M.eye : M.ink, dry ? -2.4 : -1); else put(X, Y, dry ? M.tome : M.sheet, dry ? (out ? .6 : -.8) : -3 + (grain(c, r >> 1) > .75 ? -.9 : 0) + (out ? .9 : 0) - 1.2 * r / p.long)
    }
    for (let j = 0; j < p.thread; j++) { put(x, y, wet > .5 ? M.tome : M.stick, .4); x += Math.cos(a * R); y -= Math.sin(a * R) }
    s.group(() => { if (Math.abs(turn) < 24) for (let r = 0; r < p.long; r++) { const X = x + Math.round(r * Math.tan(turn * R) + (r > p.long * .55 ? stir * .9 * (i % 2 ? 1 : -1) : 0)); for (let c = 0; c < p.w; c++) ink(c, r, X + c - mid, y + r) }
      else for (let j = 0; j < p.long; j += .4) { const nx = -Math.sin(a * R), ny = -Math.cos(a * R); for (let c = 0; c < p.w; c += .4) ink(Math.floor(c), Math.floor(j), x + nx * (c - mid), y + ny * (c - mid)); x += Math.cos(a * R) * .4; y -= Math.sin(a * R) * .4; a += (i % 2 ? 1 : -1) * 1.3 * j / p.long } }, M.dark, 0)
  }
  if (!bat) { s.more = {heart: spot([0, -112])}; s.straight(); return s }
  // ---- his body, and the palm it closes to
  finger(L.p, 3); finger(Q.p, 3); if (m < .64) finger(front, 3, .4)
  const trunk = [[[-2.6, -94], [2.6, -94], [5, -98], [5, -104], [4.4, -108], [-4.4, -108], [-5, -104], [-5, -98]], [[-2.6, -91], [2, -91], [3.6, -97], [5, -102], [2, -106.4], [-3.6, -106], [-5.6, -102], [-4, -97]]]
  rimmed(() => { s.poly(trunk[0].map((p, i) => { const q = two(p, trunk[1][i], part(m, .1, .8)); return [q[0] + body[0] * (1 - m), q[1]] }), m < .5 ? M.bat : M.pelt, {flat: m > .5, puff: 4, lift: mix(.2, .8, m)}) })
  const hang = part(sag, 0, 1), q = part(m, .1, .75), at = two(two([-3.4 * hit, -105 - 1.6 * hit], [-4.6, -100.4], hang), [-.5, -92], q), tilt = mix(mix(-26 * hit, -14, hang), 0, q), big = mix(.92, .76, q), c = Math.cos(LEAN * R), n = Math.sin(LEAN * R)
  s.turn(0, 0, LEAN + tilt, big, at[0] * c - at[1] * n, at[0] * n + at[1] * c); visage(s, q, {mouth: mouth * (1 - q), blink, nick, wide: hit * (1 - hang), beat, red}); s.turn(0, 0, LEAN, 1)
  if (m < .6) { const y1 = mix(-103, -101, m); if (top < y1) s.group(() => shaft(top, y1), M.dark) }          // the point, come out through his breast
  // ---- blood in the air, the crystal, and the short finger before it
  if (orb > 0) crystal(s, orb, turn, red, beat); if (back) for (let i = 0; i < 7; i++) { const y = -(U + 3 + i * 5.4 - 3 * grain(i, 2)), x = wood(Math.max(-98, y))[0] + (i % 2 ? 1 : -1) * (3.6 + 3 * grain(i, 5)) * (y < -90 ? .4 : 1); if (-y < 118 && U > 6) s.dot(x, y, M.eye, i < 3 ? 1 : -.6, i % 3 ? 1 : 2, i % 3 ? 2 : 2) }
  if (m >= .64) finger(front, 3, .4)
  s.more = {heart: spot(ORB)}; s.straight(); return s
  function spot(p) { return s.map(p).map((v, i) => v - [s.ox, s.oy][i]) }
}
// His face. k: 0 as every one of them looks, 1 as it is in the palm: smaller, flat, the ears laid back between the fingers, the eyes shut, the fangs still there
function visage(s, k, {mouth, blink, nick, wide, beat, red}) {
  const p = (a, b) => a.map((v, i) => two(v, b[i], k)), m = (l, d) => l.map(([x, y]) => [d * x, y])
  s.group(() => {
    for (const d of [-1, 1]) { const cut = nick === d ? 2.6 : 0; s.poly(m(p([[.8, -8], [6.2, -8], [7, -13], [7.4, -20 + cut], [5, -18.4 + cut], [2.8, -14.6], [1.2, -11.6]], [[1, -8], [6.4, -6.4], [9.4, -8.6], [11.6, -14 + cut], [8, -13.4 + cut], [4.6, -11.6], [2, -10.4]]), d), M.bat, {puff: 2, lift: .8 * k}); s.poly(m(p([[2.6, -9.6], [5.2, -9.4], [6, -17], [3.8, -14]], [[4.6, -8.8], [7, -8], [10.2, -12.2], [7.4, -11.4]]), d), M.batEar, {flat: true, lift: -1.4 * k}) }
    s.poly(p([[-5, -11], [5, -11], [7, -9], [7, -2], [5.4, 0], [-5.4, 0], [-7, -2], [-7, -9]], [[-4, -11], [4, -11], [6.8, -9], [6, -3], [3, 1.6], [-3, 1.6], [-6, -3], [-6.8, -9]]), M.bat, {puff: 3, lift: .3 + .9 * k})
  }, M.batRim, -.6 * k)
  for (const d of [-1, 1]) {
    if (blink > .5) { s.line([[d * (1.6 + .2 * k), -4.7 + k], [d * (4.4 + .8 * k), -4.7 - 2 * k]], mix(1, 1.6, k), k > .8 ? M.dark : M.eye, {lift: k > .8 ? 0 : -2}); if (k > .8 && beat > .4) s.dot(d * 3.4 - .5, -5.4, red[0], red[1](-1.6)) } else s.poly([[d * 3.3 - 1.05, -7.4 - wide], [d * 3.3 + 1.05, -7.4 - wide], [d * 3.3 + 1.05, -4.2], [d * 3.3 - 1.05, -4.2]], M.eye, {flat: true, lift: 1})
  }
  if (mouth > .1) s.poly([[-2.8, -3.4], [2.8, -3.4], [2, -2.4 + 3.4 * mouth], [-2, -2.4 + 3.4 * mouth]], M.throat, {flat: true, lift: -.6})
  for (const d of [-1, 1]) s.dot(d * 2 - .5, -3 + 1.4 * k, k > .6 ? M.claw : M.white, k > .6 ? 2 : 1, 1, 2)
}
// The crystal: cut, not round. Every plane has one tone, from the light one at the upper left to black; it hangs in the grip and touches nothing
const SEEDS = Array.from({length: 13}, (_, i) => { const z = 1 - 2 * (i + .5) / 13, a = i * 2.39996 + .7 * grain(i, 7), r = Math.sqrt(1 - z * z); return [r * Math.cos(a), z + .16 * (grain(i, 3) - .5), r * Math.sin(a)] })
function crystal(s, k, turn, [mat, l], beat) {
  const grown = ease(k / .55), hard = ease((k - .5) / .45), r = 7.6 * Math.sqrt(grown), [cx, cy] = s.map(ORB), c = Math.cos(turn), n = Math.sin(turn)
  if (k < .55) for (let i = 0; i < 9; i++) { const a = i * 2.4 + 5 * k, d = mix(17, 5, ease(k * 2.4 - i * .06)), x = ORB[0] + d * Math.cos(a) * .8, y = ORB[1] + d * Math.sin(a) + 5 * (1 - grown); if (d > r + 1) s.dot(x, y, mat, l(i % 2 ? 0 : -1), i % 3 ? 1 : 2, i % 3 ? 1 : 2) }
  if (r < 1.2) return
  const seeds = SEEDS.map(t => [t[0] * c - t[2] * n, t[1], t[2] * c + t[0] * n])
  for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) {
    const X = Math.floor(cx) + x, Y = Math.floor(cy) + y, a = Math.atan2(y, x), wob = r + (1 - hard) * 1.1 * Math.sin(a * 3 + 9 * k) * (1 - .6 * grown), side = Math.PI / 3.5, cut = mix(1, Math.cos(side / 2) / Math.cos(((a + turn * .5 + 9) % side) - side / 2), hard * .9), d = Math.hypot(x, y) / (wob * cut * (1 + .06 * hard)); if (d > 1) continue
    const z = Math.sqrt(1 - d * d), p = [x / r, y / r, z]
    if (!(hard > 0 && (p[1] + 1) / 2 > 1 - hard * 1.1)) { const g = -.5 * p[0] - .6 * p[1] + .5 * z; s.put(X, Y, mat, 0, 0, l(g > .82 ? 2 : g > .3 ? -.4 : -1.8)); continue }
    let b = 9, b2 = 9, f = 0; seeds.forEach((t, i) => { const e = Math.hypot(p[0] - t[0], p[1] - t[1], p[2] - t[2]); if (e < b) { b2 = b; b = e; f = i } else if (e < b2) b2 = e })
    const t = seeds[f], face = -.62 * t[0] - .62 * t[1] + .34 * t[2] + .34 * (grain(f, 5) - .5), line = b2 - b < .085 && d < .93
    if (line) s.put(X, Y, mat, 0, 0, l((face > .3 ? 1.6 : face > -.1 ? 0 : -1.4) + .8 * beat)); else if (face > .78) s.put(X, Y, mat, 0, 0, l(2.6)); else if (face > .5) s.put(X, Y, mat, 0, 0, l(0)); else if (face > .27) s.put(X, Y, mat, 0, 0, l(-1)); else if (face > .02) s.put(X, Y, mat, 0, 0, l(-2)); else s.put(X, Y, d > .84 ? mat : M.dark, 0, 0, d > .84 ? l(-2) : 1)
  }
}
