// His staff, and how it comes to be: an old stick, a bat that gives itself, and what the two of them turn into. 0,0 is where its foot stands.
// One set of bones from the bat to the claw: arm and forearm stay arm and forearm, the thumb's claw grows into the talon, his legs become the two other fingers,
// and his face sinks into the palm. Nothing is taken away and nothing is put in its place; the numbers below only move.
import {MAT as M, Sheet, grain, soft, cloud} from "./paint.js"
export const STANDS = 2.6; const R = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k, ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k)), part = (m, a, b) => ease((m - a) / (b - a)), two = (a, b, k) => a.map((v, i) => mix(v, b[i], k))
const WAY = [[0, 0, 3], [1.4, -14, 3.4], [-2, -31, 4], [2.6, -49, 3.8], [-1.4, -67, 4.4], [2, -85, 4.2], [-.4, -98, 4.6], [1.6, -109, 3.2], [1, -120, .8]], POINT = 120      // the stick, bent as it grew: x, y, how thick
export const wood = y => { let i = 0; while (i < WAY.length - 2 && -y > -WAY[i + 1][1]) i++; const a = WAY[i], b = WAY[i + 1], k = Math.max(0, Math.min(1, (y - a[1]) / (b[1] - a[1]))), s = k * k * (3 - 2 * k); return [mix(a[0], b[0], s), mix(a[2], b[2], k)] }
export const TWIGS = [[-31, -1, [[-6, -35], [-8, -40], [-10.4, -42]]], [-49, 1, [[6.6, -54], [8, -58], [10.4, -59.6]]], [-85, -1, [[-4, -88], [-7.8, -90]]], [-76, 1, [[3.4, -79], [5.4, -79.4]]]]
export const ORB = [-1.6, -123.6]
// The strips of paper: where the thread is tied, how long thread and strip are, which signs, how it hangs, how many points it is wide
export const SLIPS = [{x: -7.6, y: -90, thread: 4, long: 21, sign: 0, off: -5, w: 5}, {x: 5, y: -79, thread: 5, long: 17, sign: 1, off: 7, w: 5}, {x: 10, y: -59, thread: 3, long: 24, sign: 2, off: 3, w: 5}, {x: -10, y: -42, thread: 3, long: 16, sign: 3, off: -4, w: 5}]
export const SIGN = ["#.# .#. ### .#. #.# ... .#. ### .#. .#. #.# ... ##. .## .#.", "### #.# .#. .#. ### ... #.# .#. #.#", ".#. #.# #.# .#. ... ### ..# ### #.. ### ... .#. ### #.# .#. .#.", "#.# ### .#. ... .## ##. .#. .#."].map(t => t.split(" "))

// Wings. Angles in degrees, 0 out to the side, 90 up, and how long the bone is: arm, forearm, three pieces of the thumb, then the three long fingers with the skin between them
const FLY = {arm: [[49, 9.1], [41, 7.8]], nail: [[100, 1.7], [95, 1.4], [90, .8]], skin: [[-25, 15.3], [-68, 20.2], [-93, 22]]}
const HIT = {arm: [[60, 9.4], [57, 9]], nail: [[118, 1.8], [100, 1.5], [90, .8]], skin: [[22, 21], [-14, 24], [-52, 22]]}
const SAG = {arm: [[2, 9], [-24, 8.6]], nail: [[60, 1.8], [40, 1.5], [20, .8]], skin: [[-62, 17], [-82, 19], [-99, 18]]}
export const END = [{arm: [[21, 11.6], [69, 10.4]], nail: [[88, 10.4], [110, 7], [150, 6]], skin: [[-70, 8], [-86, 7.4], [-101, 5.4]]}, {arm: [[11, 10.6], [52, 9]], nail: [[82, 6.4], [112, 6], [150, 4]], skin: [[-66, 7], [-86, 8.6], [-99, 5]]}]
export const LEG = {fly: [[-84, 3], [-90, 2.4], [-90, 1], [-90, .8], [-90, .6]], hit: [[-52, 5.4], [-108, 4.6], [-96, 1.6], [-90, 1], [-84, .6]], end: [[[74, 5.2], [101, 3], [116, 2], [120, 1.2], [120, .5]], [[48, 14.8], [82, 13], [104, 9.4], [138, 7.2], [172, 6.4]]]}
const chain = (p, bones, d) => { const out = [p]; for (const [a, l] of bones) { const [x, y] = out[out.length - 1]; out.push([x + d * Math.cos(a * R) * l, y - Math.sin(a * R) * l]) } return out }

// The three threads of blood that run down along the wood: where each is at that height
const off = [-1, .9, -.1], thread = (y, i) => off[i] + 2.2 * (soft(y * .13 + 40, i * 7) - .5) + 1.1 * (soft(y * .4 + 40, i * 3) - .5)
// Where the drop on it is, k: how far down. This goes with the drawing into the store and stays there. So it stands out here, where it knows nothing of the sheet: made inside staff() it held on to the whole of it, 0.09 MB for each, and the store counted 0.01
const falls = ({z, ox, oy}) => k => [z * (wood(-100 * k)[0] + thread(-100 * k, 0)) + ox - ox, z * -100 * k + oy - oy]
// Bones don't flow, they crack: every limb has its own way from the bat to the claw, 0 to 1. mL, mR: his arms, sL, sR: the skin on them, mH: head and trunk, mF: the leg that comes over
// to the front, mB: the one behind, mN: the talons, which shoot out straight by .5 and then bend. bend: how far the whole stick leans just now, in points at its upper end.
// s.down: how far the blood has run down, s.up: how far it has come back, both 0 to 1. hit: his wings thrown open, sag: they sink, m: from the bat to the claw.
// shine: the light out of the crystal on the inner side of the claw, on his face and on the wood below. close: his fingers, one: which finger moves, stir: the draught in the papers, fly: they're thrown up, each for itself; sideL, sideR: on which side of the claw the light falls
export function staff({down = 1, up = 1, bat = true, hit = 0, sag = 1, m = 1, lit = 0, shine = 0, beat = 0, close = 0, one = -1, stir = 0, fly = [0, 0, 0, 0], sideL = 1, sideR = 1, drop = -1, mouth = 0, blink = 1, nick = 0, mL = m, mR = m, sL = mL, sR = mR, mH = m, mF = m, mB = m, mN = m, bend = 0, size = 1} = {}) {
  const LEAN = STANDS + bend * .4775; m = mH; const s = new Sheet(116, 178, 58, 164); s.turn(0, 0, LEAN, size); const red = lit > .1 ? [M.ember, l => l + .6 + 1.2 * lit] : [M.eye, l => l], put = (x, y, mat, lift = 0, nx = 0, ny = 0) => { const [a, b] = s.map([x, y]); s.put(Math.floor(a), Math.floor(b), mat, nx, ny, lift) }
  const top = -mix(POINT, 101, bat ? part(m, .06, .36) : 0), body = [mix(.6, 0, m), -103], END0 = -104
  const G = {left: [], right: []}
  // ---- the bones, wherever they are just now
  const talon = ([a, l], [A, L], straight, j, more) => [mix(mix(a, straight, part(mN, 0, .3)), A, part(mN, .5 + .06 * j, .88 + .06 * j)) + more, mix(l, L, part(mN, .05 + .08 * j, .34 + .08 * j))]
  const wing = (side, i) => {
    const m = i ? mR : mL, sm = i ? sR : sL, d = side, k = part(sag, 0, 1), from = t => HIT[t].map((h, j) => two(two(FLY[t][j], h, hit), SAG[t][j], k)), e = END[i], w = (a, b) => part(m, a, b)
    const arm = from("arm").map(([a, l], j) => { const q = w(.06 + .1 * j, .56 + .16 * j); return [mix(a, e.arm[j][0], q) - (j ? 0 : 4 * close * (one === i ? 1 : .25)), mix(l, e.arm[j][1], q) + (j ? 5 : 2) * Math.sin(Math.PI * part(m, .12, .9))] }), nail = from("nail").map(([a, l], j) => talon([a, l], e.nail[j], e.arm[1][0], j, one < 0 || one === i ? 5 * close : 0))
    const p = chain([body[0] + d * mix(3.7, 1.6, m), mix(-107.4, -101, w(0, .6))], [...arm, ...nail], d), skin = from("skin").map(([a, l], j) => { const q = part(sm, .16 + .06 * j, .82 + .08 * j), c = [mix(a, e.skin[j][0], q), mix(l, e.skin[j][1], q)]; return chain(p[2], [[c[0] + 9, c[1] * .5], [c[0] - 9, c[1] * .5]], d) })
    return {p, skin, d, i, m, sm}
  }
  const leg = (d, i) => { const m = i ? mB : mF, q = j => part(m, .14 + .06 * j, .74 + .06 * j), E = LEG.end[i], bones = LEG.fly.map((v, j) => two(v, LEG.hit[j], hit)).map(([a, l], j) => (j > 1 ? talon([mix(a, E[1][0], q(1)), l], E[j], E[1][0], j - 2, one < 0 || one === i + 2 ? 4 * close : 0) : [mix(a, E[j][0], q(j)), mix(l, E[j][1], q(j))])); return chain([body[0] + d * mix(2.2, .2, m), mix(-98.4, -101.6, q(0))], bones, d) }
  const band = m => (x, y, t) => (m > .4 && Math.floor(t * 3) % 2 ? 1.6 : -.4), rimmed = (f, m) => s.group(f, M.batRim, -.7 * m)
  const finger = (p, n, m, thin = 0) => rimmed(() => {              // n: how many of its points are bone, the rest is talon
    for (let i = 1; i < n; i++) s.line([p[i - 1], p[i]], [mix(2.4 - thin, 3.6, m) + 1.8 * Math.sin(Math.PI * part(m, .05, .95)), mix(2 - thin, 3, m) + 1.3 * Math.sin(Math.PI * part(m, .05, .95))], m < .3 ? M.batArm : M.pelt, {lift: .2, tone: band(m)})
    if (m > .3) for (const [x, y] of p.slice(1, n)) { const r = 2.7 * part(m, .3, .8); s.poly([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], M.pelt, {flat: true, lift: 2}) }
    const g = part(mN, 0, .3); s.line(p.slice(n - 1), [mix(1.6, 3.2, g), mix(1.2, 2.4, g), mix(1, 1.6, g), .7], M.claw, {tone: (x, y, t) => -2.2 + t * 1.1 + 1.6 * (1 - g)})
    const raw = part(m, .12, .4) * (1 - part(m, .74, 1)); if (raw > .15) for (let i = 1; i < n; i++) s.line([two(p[i - 1], p[i], .5 - .5 * raw), two(p[i - 1], p[i], .5 + .4 * raw)], 1, M.eye, {lift: -1.6, tone: (x, y) => (grain(x, y) > .6 ? 1 : 0)})          // the skin has split, and there is what pulls
  }, m)
  const skin = w => {                                       // what is left of the wing: it tears from the edges in, and at the end only rags hang from the bones
    const m = w.sm, [S, E, W] = w.p, tips = w.skin.map(q => q[2]), mid = w.skin.map(q => q[1]), hip = [body[0] + w.d * mix(3.7, 3, m), mix(-97.4, -99, m)], dip = (a, b, k) => { const c = two(a, b, .5); return two(c, W, k) }, torn = part(m, .3, .94)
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
  if (bat) { if (m > .02) finger(behind, 3, mB, .4); skin(L); skin(Q) }
  // ---- the wood. Blood comes down it in three threads along the grain, and where it has been the wood goes black, from the thread outwards
  const D = down * 176, lag = [0, 13, 27]
  const U = Math.pow(up, 1.5) * 176, back = up > 0 && up < 1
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
  const tie = bat ? part(mB, .3, .9) : 0; if (tie > 0) {
    for (const [x, k] of [[-1.8, .9], [1.6, 1], [.2, .8]]) for (let y = -94; y < -94 + 24 * Math.min(1, tie * 1.6) * k; y += .5) put(wood(y)[0] + x * (1 - .3 * (y + 94) / 24) + .8 * Math.sin(y * .3 + x), y, M.coat, x < 0 ? 1 : -.4)
    for (let i = 0; i < Math.floor(tie * 6.99); i++) { const y = -70 + i * 2.4, x = wood(y)[0]; s.line([[x - 2.8, y], [x + 2.8, y - 1.2]], 1.4, M.coat, {lift: i % 2 ? -.6 : .8}) } }
  // ---- the papers
  for (const [i, p] of SLIPS.entries()) slip(p, i)
  function slip(p, i) {
    const soaked = Math.max(0, Math.min(1, (D - 24 - (p.y - END0)) / 34)), wet = down >= 1 ? 1 : soaked, on = up >= 1 ? 1 : back ? Math.max(0, Math.min(1, (U + p.y + 6) / 8)) : 0, now = back ? Math.max(0, 1 - Math.abs(U + p.y - 4) / 22) : 0
    const turn = p.off + 5 * stir * Math.sin(i * 2.4 + 1) + fly[i] * (i % 2 ? 118 : -112) * (1 - .1 * i), sign = SIGN[p.sign], mid = (p.w - 1) / 2; let a = -90 + turn, x = p.x, y = p.y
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
  finger(L.p, 3, mL); finger(Q.p, 3, mR); if (mF < .64) finger(front, 3, mF, .4)
  const trunk = [[[-2.6, -94], [2.6, -94], [5, -98], [5, -104], [4.4, -108], [-4.4, -108], [-5, -104], [-5, -98]], [[-2.6, -91], [2, -91], [3.6, -97], [5, -102], [2, -106.4], [-3.6, -106], [-5.6, -102], [-4, -97]]]
  rimmed(() => { s.poly(trunk[0].map((p, i) => { const q = two(p, trunk[1][i], part(m, .1, .8)); return [q[0] + body[0] * (1 - m), q[1]] }), m < .5 ? M.bat : M.pelt, {flat: m > .5, puff: 4, lift: mix(.2, .8, m)}) }, m)
  const hang = part(sag, 0, 1), q = part(m, .1, .75), at = two(two([-3.4 * hit, -105 - 1.6 * hit], [-4.6, -100.4], hang), [-.5, -92], q), tilt = mix(mix(-26 * hit, -14, hang), 0, q), big = mix(.92, .76, q), c = Math.cos(LEAN * R), n = Math.sin(LEAN * R)
  s.turn(0, 0, LEAN + tilt, big * size, (at[0] * c - at[1] * n) * size, (at[0] * n + at[1] * c) * size); visage(s, q, {mouth: mouth * (1 - q), blink, nick, wide: hit * (1 - hang), beat, red}); s.turn(0, 0, LEAN, size)
  if (m < .6) { const y1 = mix(-103, -101, m); if (top < y1) s.group(() => shaft(top, y1), M.dark) }          // the point, come out through his breast
  // ---- blood in the air, the crystal, and the short finger before it
  if (back) for (let i = 0; i < 7; i++) { const y = -(U + 3 + i * 5.4 - 3 * grain(i, 2)), x = wood(Math.max(-98, y))[0] + (i % 2 ? 1 : -1) * (3.6 + 3 * grain(i, 5)) * (y < -90 ? .4 : 1); if (-y < 118 && U > 6) s.dot(x, y, M.eye, i < 3 ? 1 : -.6, i % 3 ? 1 : 2, i % 3 ? 2 : 2) }
  if (mF >= .64) finger(front, 3, mF, .4)
  if (shine > .15 && mN > .9) {
    const inner = (p, w, from) => { for (let i = from; i < p.length; i++) { const a = p[i - 1], b = p[i], q = v => { const d = [ORB[0] - v[0], ORB[1] - v[1]], h = Math.hypot(...d); return [v[0] + d[0] / h * w, v[1] + d[1] / h * w] }; s.line([q(a), q(b)], 1, red[0], {lift: red[1](shine > .6 ? (i > 3 ? 0 : -.6) : -2)}) } }
    if (sideL > .3) inner(L.p, 1.4, 2); if (sideR > .3) { inner(Q.p, 1.4, 3); inner(behind, 1.2, 2) } s.dot(-1, -112.6, red[0], red[1](shine > .6 ? 0 : -2), 2, 1); for (const x of [...sideL > .3 ? [-3.4] : [], ...sideR > .3 ? [1.8] : []]) s.dot(x, -102, red[0], red[1](shine > .6 ? 0 : -2), 2, 1); if (shine > .6) { for (const x of [-2.4, .6]) s.dot(x, -92.6, M.white, 2, 1, 2); for (let y = -90; y < -80; y += 3) s.dot(wood(y)[0] - 1.6, y, red[0], red[1](-1.4), 1, 2) }
  }
  s.more = {heart: spot(ORB), drop: falls(s)}; s.straight(); return s
  function spot(p) { return s.map(p).map((v, i) => v - [s.ox, s.oy][i]) }
}
// His face. k: 0 as every one of them looks, 1 as it is in the palm: smaller, flat, the ears laid back between the fingers, the eyes shut, the fangs still there
export function visage(s, k, {mouth, blink, nick, wide, beat, red}) {
  const p = (a, b) => a.map((v, i) => two(v, b[i], k)), m = (l, d) => l.map(([x, y]) => [d * x, y])
  s.group(() => {
    for (const d of [-1, 1]) { const cut = nick === d ? 2.6 : 0; s.poly(m(p([[.8, -8], [6.2, -8], [7, -13], [7.4, -20 + cut], [5, -18.4 + cut], [2.8, -14.6], [1.2, -11.6]], [[1, -8], [6.4, -6.4], [9.4, -8.6], [11.6, -14 + cut], [8, -13.4 + cut], [4.6, -11.6], [2, -10.4]]), d), M.bat, {puff: 2, lift: .8 * k}); s.poly(m(p([[2.6, -9.6], [5.2, -9.4], [6, -17], [3.8, -14]], [[4.6, -8.8], [7, -8], [10.2, -12.2], [7.4, -11.4]]), d), M.batEar, {flat: true, lift: -1.4 * k}) }
    s.poly(p([[-5, -11], [5, -11], [7, -9], [7, -2], [5.4, 0], [-5.4, 0], [-7, -2], [-7, -9]], [[-4, -11], [4, -11], [6.8, -9], [6, -3], [3, 1.6], [-3, 1.6], [-6, -3], [-6.8, -9]]), M.bat, {puff: 3, lift: .3 + .9 * k})
  }, M.batRim, -.6 * k)
  for (const d of [-1, 1]) {
    if (blink > .5) { s.line([[d * (1.6 + .2 * k), -4.7 + k], [d * (4.4 + .8 * k), -4.7 - 2 * k]], mix(1, 1.6, k), k > .8 ? red[0] : M.eye, {lift: k > .8 ? red[1](-2 + 1.4 * beat) : -2}) } else s.poly([[d * 3.3 - 1.05, -7.4 - wide], [d * 3.3 + 1.05, -7.4 - wide], [d * 3.3 + 1.05, -4.2], [d * 3.3 - 1.05, -4.2]], M.eye, {flat: true, lift: 1})
  }
  if (mouth > .1) s.poly([[-2.8, -3.4], [2.8, -3.4], [2, -2.4 + 3.4 * mouth], [-2, -2.4 + 3.4 * mouth]], M.throat, {flat: true, lift: -.6})
  for (const d of [-1, 1]) s.dot(d * 2 - .5, -3 + 1.4 * k, k > .6 ? M.claw : M.white, k > .6 ? 2 : 1, 1, 2)
}
// The crystal. A cut stone: every plane has one tone, dark in the middle, one corner of it broken off. Cracks run over it from the inside out, and now and then the light
// that's shut up in there wells up in them, bleeds over their edges, and sinks back. It hangs in the grip and touches nothing: 0,0 is its middle.
// k: below .6 drops and then a ball; at .7 the first edges break out of the round shape; at .88 it's a stone and the cracks are running; 1 is what it stays.
const turnY = ([x, y, z], c, n) => [x * c + z * n, y, z * c - x * n], TILT = 14 * R, tip = ([x, y, z]) => [x * Math.cos(TILT) - y * Math.sin(TILT), x * Math.sin(TILT) + y * Math.cos(TILT), z]
const STONE = (() => {
  const ring = (y, a0, k) => Array.from({length: 6}, (_, i) => { const a = (i * 60 + a0 + 14 * (grain(i, k) - .5)) * R, r = .93 + .14 * (grain(i, k + 1) - .5); return [r * Math.cos(a), y + .16 * (grain(i, k + 2) - .5), r * Math.sin(a)] })
  const up = ring(-.42, 8, 3), low = ring(.42, 22, 9); up[1] = [up[1][0] * .7, -.2, up[1][2] * .7]          // the corner that's gone
  const p = [[.1, -1.1, 0], ...up, ...low, [-.08, 1.08, .04]], f = []; for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; f.push([0, 1 + i, 1 + j], [1 + i, 7 + i, 7 + j, 1 + j], [13, 7 + j, 7 + i]) } return {p, f}
})()
const CRACKS = [[[[84, .02], [70, -.2], [77, -.46], [60, -.74]], [[70, -.2], [50, -.12], [36, -.24]]], [[[84, .02], [100, .22], [92, .48], [110, .76]], [[100, .22], [122, .3]]], [[[84, .02], [108, -.12], [128, -.34], [140, -.62]], [[338, .12], [352, -.16], [344, -.44], [358, -.72]], [[338, .12], [324, .36], [336, .64]], [[352, -.16], [372, -.04]]], [[[262, .06], [280, -.2], [270, -.5], [288, -.76]], [[262, .06], [240, .24], [248, .56]]], [[[186, -.06], [170, .2], [180, .5]], [[186, -.06], [204, -.3], [196, -.6]]]]
const onStone = ([a, y]) => { const r = Math.sqrt(1 - y * y) * .96; return [r * Math.cos(a * R), y, r * Math.sin(a * R)] }
export function crystal({size = 1, k = 1, turn = 0, lit = 0, s0 = 0, s1 = 0, s2 = 0, s3 = 0, s4 = 0} = {}) {
  const s = new Sheet(44, 44, 22, 22), [mat, l] = lit > .1 ? [M.ember, v => v + .3 + .9 * lit] : [M.eye, v => v], grown = ease(k / .55), hard = k < .6 ? 0 : k < .8 ? 1 : k < .95 ? 2 : 3, r = 7.7 * size * Math.sqrt(grown), c = Math.cos(turn), n = Math.sin(turn), put = (x, y, m, v) => s.put(x + 22, y + 22, m, 0, 0, v), was = new Map()
  if (k < .55) for (let i = 0; i < 9; i++) { const a = i * 2.4 + 5 * k, d = mix(17, 5, ease(k * 2.4 - i * .06)); if (d > r + 1) s.dot(d * Math.cos(a) * .8, d * Math.sin(a) + 5 * (1 - grown), mat, l(i % 2 ? 0 : -1), i % 3 ? 1 : 2, i % 3 ? 1 : 2) }
  if (r < 1.2) return s
  const P = STONE.p.map(v => tip(turnY(v, c, n)).map(u => u * r)), light = [-.56, -.6, .57], faces = []
  for (const f of STONE.f) { const [a, b, d] = f.map(i => P[i]), u = a.map((v, i) => b[i] - v), w = a.map((v, i) => d[i] - v), q = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], m = Math.hypot(...q) || 1, o = q[0] * a[0] + q[1] * a[1] + q[2] * a[2] < 0 ? -1 : 1, N = q.map(v => v * o / m); if (N[2] > .02) faces.push({p: f.map(i => P[i]), t: N[0] * light[0] + N[1] * light[1] + N[2] * light[2] - (N[2] > .74 ? .34 : 0), rough: f.includes(2), z: f.reduce((v, i) => v + P[i][2], 0)}) }
  faces.sort((a, b) => a.z - b.z); const inside = (p, x, y) => { let q = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) q = !q; return q }
  for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) {
    const X = x + .5, Y = y + .5, a = Math.atan2(Y, X), e = r * (hard ? .8 : .92) + (hard ? 0 : 1.1 * Math.sin(a * 3 + 9 * k) * (1 - .6 * grown)); if (hard < 1 || hard < 2 && Math.hypot(X, Y) < e) { if (Math.hypot(X, Y) > e) continue; const g = (-.5 * X - .6 * Y) / r + .5 * Math.sqrt(Math.max(0, 1 - (X * X + Y * Y) / e / e)); put(x, y, mat, l(g > .82 ? 2 : g > .3 ? -.4 : -1.8)); if (hard) was.set(x + y * 64, 0); continue }
    let f = null; for (const q of faces) if (inside(q.p, X, Y)) f = q; if (!f) continue
    if (hard < 2) { put(x, y, mat, l(f.t > .3 ? 2.6 : f.t > 0 ? .4 : -1)); was.set(x + y * 64, 0); continue }
    const t = f.t + (f.rough ? .5 * (grain(x + 30, y + 30) - .3) : 0), v = t > .86 ? [mat, l(.2)] : t > .52 ? [mat, l(-.6)] : t > .26 ? [mat, l(-2)] : t > .06 ? [M.pelt, 2] : t > -.2 ? [M.pelt, 0] : [M.dark, 1]; put(x, y, ...v); was.set(x + y * 64, v)
  }
  for (const [id, v] of was) { const x = ((id + 32) % 64 + 64) % 64 - 32, y = (id - x) / 64; if ([1, -1, 64, -64].some(d => !was.has(id + d)) && hard > 1) put(x, y, mat, l(x + y < -7 ? 1.4 : x + y < -2 ? .2 : x + y < 6 ? -.8 : -2)) }          // its edge, so that the dark planes don't get lost in the dark
  if (hard < 2) return s
  // the cracks: thin and dark red as long as nothing stirs. s0 to s4: how far the light has come in each one
  const seep = [s0, s1, s2, s3, s4], glow = new Map(), out = []; CRACKS.forEach((lines, i) => lines.forEach((line, j) => {
    const p = line.map(v => tip(turnY(onStone(v), c, n)).map(u => u * r)), all = p.length - 1; let end = null
    for (let q = 0; q < all; q++) for (let e = 0; e < 1; e += .1) { const v = p[q].map((u, h) => mix(u, p[q + 1][h], e)); if (v[2] < 0) { end = null; continue } const x = Math.floor(v[0]), y = Math.floor(v[1]), id = x + y * 64, at = (q + e) / all + (j ? .3 : 0); if (!was.has(id) || hard < 3 && at > .62) continue; end = v; if (hard < 3) { glow.set(id, at > .4 ? 3 : 0); continue } const on = seep[i] * 1.5 - at, g = on > .5 ? 3 : on > .2 ? 1 : on > 0 ? 0 : -1.4; glow.set(id, Math.max(glow.get(id) ?? -9, g)) }
    if (end && seep[i] > .72) out.push([end, seep[i], i + j]) }))
  for (const [id, g] of glow) if (g > .5) for (const d of g > 2 ? [1, -1, 64, -64] : [1, -1]) if (was.has(id + d) && !glow.has(id + d)) { const x = ((id + d + 32) % 64 + 64) % 64 - 32; put(x, (id + d - x) / 64, mat, l(g > 2 ? -.4 : -2)) }
  for (const [id, g] of glow) { const x = ((id + 32) % 64 + 64) % 64 - 32; put(x, (id - x) / 64, mat, l(g)) }
  for (const [[x, y], g, i] of out) { const d = Math.hypot(x, y) || 1; for (let e = r * .98; e < r + 2 + 3.4 * (g - .7) / .3; e += 1) if (grain(i, Math.floor(e)) > .25) put(Math.floor(x / d * e), Math.floor(y / d * e), mat, l(e < r + 1.6 ? 0 : -2)) }          // threads of light that leave the stone
  return s
}
// Which of the cracks face us just now, and by how much: light in one that nobody sees is no light
export const sides = turn => CRACKS.map(lines => { const p = lines.flat().map(v => tip(turnY(onStone(v), Math.cos(turn), Math.sin(turn)))).filter(v => v[2] > 0); return p.length ? p.reduce((n, v) => n + v[0], 0) / p.length : 0 })          // and to which side each one looks, -1 to 1
export const seen = turn => CRACKS.map(lines => lines.reduce((n, line) => n + line.filter(v => tip(turnY(onStone(v), Math.cos(turn), Math.sin(turn)))[2] > .3).length, 0))
