// The screen is cleft. He has brought the sword down through it from the upper edge to the lower one, and what one has seen of his cave was only a skin: its two halves give way with all their weight, one slips down, is caught by what still holds it and tears loose, it bleeds out of both cut faces, and fire eats the room from the middle to both sides. He goes last. Behind it stands the wall.
// It's painted as plain dots, 248 by 216, out of a picture of the cave: one 32-bit colour for each dot (ABGR, as in ImageData), 0 is see-through. n: the moment, 24 a second, 0 is the one in which his blade is through; below 0 it's still on its way: -2 over his heads, -1 before him, and nothing is cut yet (WAY says how far down).
// Drawn as he is: three tones a thing, flat, with hard edges. The fire has the colours of his candles.
// What real things do that are split, bleed and are eaten away: reference/sword/LEARNED.md, 13 to 16, "Something that bleeds and is eaten away" and "How paper burns away"
import {cloud, grain} from "./paint.js"
export const W = 248, H = 216, SEAM = 124, EATS = 12, GONE = 40, BREAKS = 2, CAUGHT = 7, TORN = 14, BARE = 31          // BREAKS: for two moments it's only a line and everything stands still, then it opens. CAUGHT: the half that slips is stopped with a jerk, TORN: what held it breaks. BARE: his room is gone, now it's his turn
const {abs, floor, hypot, max, min, round, sin, exp, sign} = Math, C = h => (0xff000000 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0, tones = t => t.split(" ").map(C)
const BLOOD = tones("1c0206 570710 9a0f1e e86a62"), COAL = tones("040306 0f0a0c 1a0e10"), FIRE = tones("7a1d08 e0581a ffa033 ffd772 fff8dc"), SKIN = tones("453b50 8d7f9c b8adba"), MEAT = tones("9a0f1e 570710 26030a"), VOID = C("020103"), SHADE = (C("0a0206") & 0xffffff | 0x96000000) >>> 0
const light = c => ((c & 255) * 3 + (c >> 8 & 255) * 6 + (c >> 16 & 255)) / 10, ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), at = (list, n) => { if (n <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (n < list[i][0]) { const [a, u] = list[i - 1], [b, v] = list[i]; return u + (v - u) * (n - a) / (b - a) } return list.at(-1)[1] }
// How they move, moment by moment: heavy things, nothing springs back. The left half falls as things fall, faster and faster, until what still holds it is taut, and hangs there; when that is through it sinks out of the picture
const FALLS = [[1, 0], [BREAKS, 2], [3, 5], [4, 9], [5, 15], [6, 22], [CAUGHT, 28], [8, 30], [TORN, 32], [TORN + 1, 34], [TORN + 2, 39], [TORN + 3, 46], [TORN + 4, 53], [TORN + 6, 57], [GONE, 66]]
const GIVES = [[1, 0], [BREAKS, 1], [4, 4], [CAUGHT, 7], [TORN, 9], [TORN + 4, 13], [GONE, 16]]          // the other half only sinks a little, and leans to its own side
const WAY = {[-2]: -1, [-1]: -1}
const JOLTS = [[1, 0], [BREAKS, 4], [3, 3], [4, 1], [5, 0], [GONE, 0]]          // what's left of the picture takes the blow, too, and the jerk
const TOP = [[0, 3], [1, 3], [BREAKS, 17], [3, 27], [4, 34], [5, 39], [CAUGHT, 46], [TORN, 49], [TORN + 4, 62], [GONE, 66]], FOOT = [[0, 2], [1, 2], [BREAKS, 6], [4, 11], [CAUGHT, 16], [TORN, 20], [TORN + 4, 30], [GONE, 33]], LEANS = [[1, 0], [CAUGHT, 9], [TORN, 11], [TORN + 4, 18], [GONE, 21]]
// Where it wells out: how far down, how wide, how soon, how fast. Broad sheets beside each other, no string of beads
const WELLS = Array.from({length: 15}, (_, i) => ({side: i % 2 ? 1 : -1, y: round(-10 + i * 14.6 + 8 * grain(i, 61)), wide: 7 + round(8 * grain(i, 63)), late: BREAKS + 1 + round(4 * grain(i, 62)), runs: 1.5 + 2.2 * grain(i, 64)}))
// Strands that still hold the halves together: from where on the left one to where on the right one, how thick, when they break
const HOLDS = [[38, 27, 17, TORN], [150, 128, 13, TORN - 4]]
// What drops out of the cut: from how far down, on which side, when, how large. It falls straight down, nothing is flung about
const DRIPS = Array.from({length: 16}, (_, i) => ({side: i % 2 ? 1 : -1, y: 4 + i * 11 + 8 * grain(i, 81), late: BREAKS + round(9 * grain(i, 82)), out: 2 + 5 * grain(i, 83), big: 1.4 + 2.2 * grain(i, 84) ** 2}))
// He goes last, and the last of him is his eye: the fire closes over it like two lids. In which moment how wide and how high what is still there of him, each counted from the eye
const LIDS = [[25, 110, 84], [28, 78, 58], [30, 60, 42], [32, 44, 26], [33, 34, 18], [34, 25, 11], [35, 18, 6], [36, 11, 2.6], [37, 4.6, .6], [38, 4, .4]], SHUTS = [1, 2].map(j => Float32Array.from({length: 105}, (_, i) => at(LIDS.map(l => [l[0], l[j]]), 25 + i / 8)))          // the same finer, eight steps to a moment
// What is heard of the splitting. n: in which moment (24 a second, 0 = his blade is through), snd: its name in heard.js, v: how loud, side: -1 left to 1 right. The app asks for all of it at once, before his cave falls silent. The blow comes out of silence and is the loudest of all
export const SPLITS = [{n: 0, snd: "cleft", v: 1, side: 0}, {n: BREAKS, snd: "holds", v: .75, side: -.25}, {n: EATS - 2, snd: "eats", v: 1, side: .1}, {n: TORN, snd: "loose", v: 1, side: -.4}]
export class Eaten {
  constructor() { this.line = Int16Array.from({length: H + 60}, (_, y) => SEAM + round(5 * (cloud(floor(y / 3) * .13 + 3, 7, 2) - .5) + 2.4 * (cloud(floor(y / 2) * .5, 31, 2) - .5))) }
  get rough() { return this.rows ||= [y => cloud(floor(y / 4) * .7, -20, 1), y => cloud(floor(y / 4) * .7, 20, 1), y => cloud(y * .16, 40, 1), y => cloud(y * .15, 12, 1)].map(f => Float32Array.from({length: H}, (_, y) => f(y))) }          // how ragged the cut is in each row
  moment(n) { if (this.n !== n) { this.n = n; const j = at(JOLTS, n); this.m = n < 0 ? {top: 0, foot: 0, fall: 0, lean: 0, gives: 0, end: WAY[n] ?? H} : {top: at(TOP, n), foot: at(FOOT, n), fall: at(FALLS, n) + (n <= 5 ? j : 0), lean: at(LEANS, n), gives: at(GIVES, n), jolt: j, end: H} } return this.m }
  // How far apart the halves are at this height, all together
  apart(n, y) { const m = this.moment(n), k = max(0, 1 - y / m.end); return n < 0 ? (y > m.end ? 0 : 1 + 2 * k) : m.foot + (m.top - m.foot) * k }
  // How far a dot of a half has come down. The left one falls; and it leans outwards while it does
  drops(n, side, x) { const m = this.moment(n); return n < 0 ? 0 : side < 0 ? round(m.fall + m.lean * max(0, SEAM - x) / SEAM) : round(m.jolt + m.gives * (.55 + .45 * max(0, x - SEAM) / SEAM)) }
  // When each dot is gone, worked out before he cuts, a few rows at a time, one yield after each. It goes in round bites: each grows by itself, and where two meet a horn is left standing between them
  *ready() {
    if (this.when) return; this.soak = new Float32Array(W * H); this.rag = new Float32Array(W * H); const S = 23, cols = Math.ceil(W / S) + 2, rows = Math.ceil(H / S) + 2, bites = [], T = new Float32Array(W * H); let last = 0
    for (let j = -1; j < rows - 1; j++) for (let i = -1; i < cols - 1; i++) { const x = (i + .1 + .8 * grain(i, j + 40)) * S, y = (j + .1 + .8 * grain(i + 9, j)) * S, m = abs(x - SEAM); bites.push([x, y, 30 * (m / 124) ** .8 + 4 * (grain(i, j) - .5), 3.6 + 2.6 * grain(i + 3, j + 5)]) }
    for (let y = 0; y < H; y++) { const J = floor(y / S) + 1; for (let x = 0; x < W; x++) { const I = floor(x / S) + 1; let t = 99; for (let j = J - 1; j <= J + 1; j++) for (let i = I - 1; i <= I + 1; i++) { const p = bites[j * cols + i]; if (!p) continue; const d = hypot(x - p[0], y - p[1]), v = p[2] + d / p[3] + .03 * max(0, d - 12) ** 2; if (v < t) t = v } const m = abs(x - SEAM), front = 30 * (m / 124) ** .8; t = .22 * t + .78 * (front + 9 * (cloud(x * .035, y * .035, 2) - .5)); this.soak[y * W + x] = 4.2 + 9 * max(0, cloud(x * .06 + 9, y * .03, 2) - .3); T[y * W + x] = t; this.rag[y * W + x] = cloud(x * .09, y * .09, 2) - .5; if (t > last) last = t } if (y % 12 === 11) yield }
    const k = (BARE - EATS) / last; for (let i = 0; i < T.length; i++) { T[i] = EATS + max(0, T[i]) * k; this.soak[i] = max(3, T[i] - this.soak[i]) }
    this.when = T
  }
  // What the fire makes of a dot, t moments before it's gone: soaked with red, then coal with veins that glow, then the bright edge
  eats(c, t, X, Y, n, i) {
    if (t > 3.4) { const l = light(c) + (min(t, 6.5) - 5) * 14; return BLOOD[l > 74 ? 2 : l > 22 ? 1 : 0] } if (t < .55 && this.edge(i, X, Y, 2, n)) return FIRE[cloud(X * .2, Y * .2 + n * .2, 1) > .5 ? 3 : 2]; if (t < 1.1 && this.edge(i, X, Y, 4, n)) return FIRE[1]
    return COAL[t > 2.6 ? 2 : light(c) > 60 ? 1 : 0]
  }
  // Only what lies right beside the hole glows, d dots deep. i -1: he himself, who has times of his own
  edge(i, X, Y, d, n) { const T = this.when; return i < 0 || T[i + (X < SEAM ? d : -d)] <= n || Y >= d && T[i - d * W] <= n || Y < H - d && T[i + d * W] <= n }
  // from: the cave as it is now, to: what is laid over what's behind it, over: he himself with his sword. He stands before the skin and isn't cut, but goes with the half he stands on
  paint(n, from, to, over = null) {
    const {when: T, line} = this, L = new Int16Array(W), R = new Int16Array(W), glow = this.glow ||= new Int32Array(9000); let lit = 0; for (let X = 0; X < W; X++) { L[X] = this.drops(n, -1, X); R[X] = this.drops(n, 1, X) }
    for (let y = 0, o = 0; y < H; y++) {
      const gap = this.apart(n, y), a = floor(gap / 2), b = Math.ceil(gap / 2), wide = min(1, gap / 14)
      for (let x = 0; x < W; x++, o++) {
        let side = -1, X = x + a, Y = y - (X < W ? L[X] : 0), lip = line[Y > 0 ? Y : 0] - 1 - X; if (lip < 0) { const X2 = x - b, Y2 = y - (X2 >= 0 ? R[X2] : R[0]), l2 = X2 - line[Y2 > 0 ? min(H - 1, Y2) : 0]; if (l2 >= 0 || lip < l2) { side = 1; X = X2; Y = Y2; lip = l2 } }
        // over the upper edge of a half that has come down there's only what is behind
        if (Y < 0) { to[o] = Y > -4 && lip >= 0 && lip < 15 + 4 * Y + 4 * this.rough[1][X % H] && T[X] - n > 1 ? Y > -2 && lip < 10 ? MEAT[1] : MEAT[2] : 0; continue } if (X < 0 || X >= W || Y >= H) { to[o] = VOID; continue }
        if (lip < 0) {          // the face of the cut: it's thick, skin outside, meat inside, and goes down into the dark
          if (T[Y * W + line[Y] - (side < 0 ? 1 : 0)] <= n) { to[o] = 0; continue } const d = -lip, thick = gap < 3 ? 1 : round((side < 0 ? 7 : 5) * wide * (.7 + .6 * this.rough[side < 0 ? 0 : 1][Y]))
          to[o] = d > thick + 5 ? 0 : d > thick ? SHADE : d === thick ? BLOOD[0] : d === 1 && side < 0 && this.rough[2][Y] > .3 ? MEAT[0] : MEAT[d < thick * .5 ? 1 : 2]; continue }
        const i = Y * W + X, t = T[i] - n; if (t <= 0) { to[o] = 0; continue }
        to[o] = lip === 0 && gap >= 1 && t > 3.4 && n < this.soak[i] + 3 ? SKIN[side > 0 ? (this.rough[3][Y] > .35 ? 2 : 1) : this.rough[2][Y] > .55 ? 1 : 0] : n < this.soak[i] && t > 3.4 ? from[i] : this.eats(from[i], t, X, Y, n, i); if (t < 1.1 && to[o] !== COAL[0] && to[o] !== COAL[1] && lit < 9000) glow[lit++] = o
      }
    }
    this.holds(n, to); const line_ = glow.subarray(0, lit).map(o => to[o]); this.bleeds(n, to); for (let i = 0; i < lit; i++) to[glow[i]] = line_[i]          // the burning line lies over the blood that runs down
    this.burns(n, to); this.flies(n, to); if (over) this.stays(n, to, over, from)
  }
  // How far it's open in every row of the screen just now, counted from the middle to both sides, for the light of the fire on the wall behind it (walled.js, glows). Flames, flesh and the sword in front of the hole don't count
  opens() {
    const n = this.n, o = this.shape ||= {left: new Uint8Array(H), right: new Uint8Array(H), heat: 0}, T = this.when; o.heat = n > GONE ? 0 : ease((n - EATS) / 5) * (1 - .8 * ease((n - GONE + 9) / 9))
    for (const s of [-1, 1]) { const l = s < 0 ? o.left : o.right, dy = this.drops(n, s, SEAM + s * 20); for (let y = 0; y < H; y++) { const Y = y - dy; if (n > GONE || Y < 0) { l[y] = SEAM; continue } let X = this.line[Y] + (s < 0 ? -1 : 0); while (X >= 0 && X < W && T[Y * W + X] <= n) X += s; l[y] = max(0, min(SEAM, abs(X - SEAM + (s < 0 ? 1 : 0)) + floor(this.apart(n, y) / 2))) } }
    return o
  }
  // Whoever stands there, however he stands: which dots are his, where his eye is (the largest patch of his bright red), and when each of them goes. The fire comes up from what is farthest from the eye, and never before the room beside it has gone
  meets(over, from) {
    this.whose = over; const {rag} = this, his = this.his ||= new Float32Array(W * H), seen = new Uint8Array(W * H), red = c => (c & 255) > 225 && (c >> 8 & 255) < 90 && (c >> 16 & 255) > 50 && (c >> 16 & 255) < 130, todo = new Int32Array(W * H)
    const patch = (i, mine, reach, bit = reach) => { let n = 1, sx = 0, sy = 0; todo[0] = i; seen[i] |= bit; for (let k = 0; k < n; k++) { const j = todo[k], x = j % W, y = (j - x) / W; sx += x; sy += y; for (let b = -reach; b <= reach; b++) for (let a = -reach; a <= reach; a++) { const X = x + a, Y = y + b, q = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || seen[q] & bit || !mine(over[q])) continue; seen[q] |= bit; todo[n++] = q } } return [n, sx / n, sy / n] }
    // a candle that stands before him is the same in both pictures and isn't among his dots: what's bright and has him on all four sides goes with him
    const mine = (i, step, far) => { for (let k = 1; k <= far; k++) if (over[i + k * step] >>> 24) return true; return false }; for (let y = 1, i = W; y < H - 1; y++) for (let x = 0; x < W; x++, i++) if (!(over[i] >>> 24) && (from[i] & 255) > 90 && (from[i] & 255) > 1.35 * (from[i] >> 16 & 255) && mine(i, -1, 16) && mine(i, 1, 16) && mine(i, -W, 40)) over[i] = from[i]
    for (let i = 0; i < over.length; i++) if (!(over[i] >>> 24) && !(seen[i] & 4)) { const [n] = patch(i, c => !(c >>> 24), 1, 4); if (n < 60) for (let q = 0; q < n; q++) over[todo[q]] = from[todo[q]] }          // what shows between his heads stays with him: no flame looks through there
    his.fill(0); const eyes = []; let best = [0, 190, 100], most = 0; for (let i = 0; i < over.length; i++) { if (!seen[i] && over[i] >>> 24) { const [n] = patch(i, c => c >>> 24, 1), k = n < 60 ? 0 : 1; for (let q = 0; q < n; q++) his[todo[q]] = k } if (!(seen[i] & 2) && over[i] >>> 24 && red(over[i])) { const e = patch(i, c => c >>> 24 && red(c), 2); if (e[0] > 3) eyes.push([...e, todo.slice(0, e[0])]); if (e[0] > most) { most = e[0]; best = e; this.red = over[i] } } }
    const [ex, ey] = this.eye = [best[1], best[2]]; let far = 1; for (let i = 0; i < his.length; i++) if (his[i]) far = max(far, hypot(i % W - ex, floor(i / W) - ey))
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { if (!his[i]) continue; const u = abs(x - ex), v = abs(y - ey); let s = BARE - 5 - (BARE - 5 - EATS) * min(1, hypot(u * .8, v) / far) ** .85 + .9 * rag[i]; const inside = k => { const w = SHUTS[0][k], h = SHUTS[1][k]; return u < w && v <= h * (1 - (u / w) ** 2) + rag[i] * (h > 26 ? 14 : h > 6 ? h - 6 : 0) }; if (inside(0)) { let lo = 0, hi = 105; while (hi - lo > 1) { const k = lo + hi >> 1; if (inside(k)) lo = k; else hi = k } s = max(s, 25.06 + lo / 8) } his[i] = max(min(s, GONE - 2), this.when[i] + .3) }
    // his other eyes close before, one after the other, the farthest first: only one of them is left for the end
    this.shut = new Map(); eyes.filter(e => (e[1] !== ex || e[2] !== ey) && his[e[3][0]] > 27).sort((a, b) => hypot(b[1] - ex, b[2] - ey) - hypot(a[1] - ex, a[2] - ey)).forEach(([, x, y, dots], k, all) => { const n = BARE + 2 - 2 * (all.length - 1 - k), rows = [...dots].map(i => floor(i / W)), a = min(...rows), b = max(...rows), cols = [...dots].map(i => i % W), l = min(...cols), r = max(...cols), fur = over[(a - 3) * W + round(x)]
      for (let Y = a; Y <= b; Y++) for (let X = l; X <= r; X++) { const i = Y * W + X; if (dots.includes(i) || (over[i] & 255) > 190) this.shut.set(i, [n - (Y < y ? 1 : 0), Y === b || !dots.includes(i + W) ? COAL[0] : fur && light(fur) < 40 ? fur : COAL[2]]) } })
  }
  // He stands before the hole when his room has long burnt, and burns as he stands: from the point of his sword and the hem of his coat up to his eye, which keeps its red to the last
  stays(n, to, over, from) {
    if (n >= 0 && this.whose !== over) this.meets(over, from); const h = this.his, ox = n < 0 ? 0 : Math.ceil(this.apart(n, 170) / 2), oy = this.drops(n, 1, 160), F = []
    for (let Y = 0, i = 0; Y < H; Y++) for (let X = 0; X < W; X++, i++) { let c = over[i]; if (!(c >>> 24)) continue; const x = X + ox, y = Y + oy; if (x >= W || y >= H) continue; if (n < 0) { to[y * W + x] = c; continue } if (!h[i]) continue; if (n >= BARE - 9 && this.shut.has(i)) { const [m, d] = this.shut.get(i); if (n >= m) c = d } const late = h[i] > BARE + 1, t = (h[i] - n) * (late ? 4 : 3); if (t <= 0) continue; to[y * W + x] = t > 6.5 || c === this.red ? c : this.eats(c, t, X, Y, n, -1)
      if (!late && t < 3 && X % 9 === Y % 2 * 4 && Y % 7 === 3 && grain(X, Y) > .66 && h[i] > this.when[i] + .5) F.push({x0: x, y0: y + 1, h: 6 + 26 * grain(Y, X) ** 1.5 * at([[0, 1], [1.5, .8], [3, .3]], t), turn: 4 * sin(n * .7 + X)}) }
    this.tongues(to, F)
  }
  dot(to, x, y, c, solid = true) { const i = y * W + x; if (x >= 0 && y >= 0 && x < W && y < H && (!solid || to[i])) to[i] = c }
  // Where the edge of a half stands in the picture, for a place of its own that lies so far down
  lip(n, side, Y) { const y = max(0, min(H + 40, Y + this.drops(n, side, SEAM))), gap = this.apart(n, min(H, y)), l = this.line[max(0, min(H - 1, round(Y)))]; return [side < 0 ? l - floor(gap / 2) - 1 : l + Math.ceil(gap / 2), y] }
  burnt(n, Y) { return this.when[max(0, min(H - 1, round(Y))) * W + SEAM] - n < 1.5 }
  holds(n, to) {
    for (const [l, r, w, until] of HOLDS) { if (n < BREAKS || n > until + 6) continue; const [x0, y0] = this.lip(n, -1, l), [x1, y1] = this.lip(n, 1, r), torn = n <= until ? 0 : (n - until) / 6, span = x1 - x0, waist = w * (n < CAUGHT ? .5 : .46 - .3 * min(1, (n - CAUGHT) / (until - CAUGHT)))
      for (let f = 0; f < 3; f++) { const root = w * .42, q = f / 2 - .5, thin = [1.4, w * .42, 2.2][f] * (n < CAUGHT ? 1 : 1 - .22 * min(1, (n - CAUGHT) / (until - CAUGHT))), long = 5 + round(6 * grain(f + 3, l)), gone = torn ? .12 + torn * (.6 + .5 * grain(f, r)) : n > CAUGHT + 2 + 2 * f && f !== 1 ? .1 + .05 * (n - CAUGHT - 3 - 3 * f) : 0
        for (let x = x0 - long; x <= x1 + long; x++) { const u = max(0, min(1, (x - x0) / max(1, span))), off = abs(2 * u - 1), half = u < .5 ? 0 : 1, out = x < x0 ? x0 - x : x > x1 ? x - x1 : 0; if (gone && off < gone) continue; if (torn && this.when[(half ? r : l) * W + SEAM + (half ? 5 : -5)] - n < 1) continue
          const hangs = gone ? 12 * (torn || .4) * (1 - off) + 2 * f * (1 - off) : (3 + 3 * f * .5) * (1 - off * off), h = out ? thin * (1 - out / (long + 1)) + .6 : thin * (.75 + .5 * off), y = y0 + (y1 - y0) * ease(u) + hangs + q * root * 2 * (.28 + .72 * off ** 1.6) + (out ? q * out * .7 : 0) + 1.2 * (cloud(x * .3, l + f * 9, 1) - .5), tip = gone && off < gone + .12
          for (let j = 0; j < h; j++) { const v = j / h; this.dot(to, x, round(y - h / 2 + j), tip || v > .66 ? BLOOD[0] : v < .4 ? BLOOD[2] : BLOOD[1], false) } } } }
  }
  // It wells out of both faces and comes down over them in broad sheets, thick below, with one hard light on the thickest place
  bleeds(n, to) {
    for (const w of WELLS) { const m = n - w.late; if (m < 0 || this.burnt(n, w.y + 10)) continue; const {side, wide} = w, long = w.runs * m + .11 * m * m
      for (let d = 0; d < wide; d++) { const u = d / (wide - 1), round_ = max(0, 1 - (2 * u - 1) ** 2) ** .5, run = long * (.72 + .28 * (1 - abs(2 * u - .8) ** 2)) + (round_ - 1) * wide * .55, x1 = side < 0 ? 6 - d : d - 6; for (let j = floor((1 - round_) * wide * .9); j < run; j++) { const Y = w.y + j; if (Y >= H || Y < 0) continue; const [x0, y] = this.lip(n, side, Y), x = x0 + x1, foot = run - j; if (this.burnt(n, Y)) break; this.dot(to, x, round(y), foot < 1.5 || d === wide - 1 ? BLOOD[0] : u > .22 && u < .56 && foot > 3 && (foot < 13 || (u > .3 && u < .42)) ? BLOOD[2] : BLOOD[1], false) } }
      const Y = w.y + long - 3; if (Y < H - 4 && Y > 4 && !this.burnt(n, Y)) { const [x0, y] = this.lip(n, side, Y), x = x0 + (side < 0 ? 6 - round(wide * .4) : round(wide * .4) - 6); this.dot(to, x, round(y), BLOOD[3], false); this.dot(to, x, round(y) + 1, BLOOD[3], false) } }
  }
  // Heavy drops come off both faces and fall, faster and faster, longer the faster they are
  flies(n, to) {
    for (const {side, y, late, out, big} of DRIPS) { const m = n - late; if (m < 0 || m > 16 || this.burnt(late, y)) continue; const [x0, y0] = this.lip(late, side, y), X = round(x0 - side * out), Y = y0 + .55 * m * m, long = big * 1.4 + .5 * m; if (Y - long > H) continue
      for (let j = -Math.ceil(long); j <= big; j++) { const w = j > 0 ? big * max(0, 1 - (j / big) ** 2) ** .5 : big * (1 + j / (long + .5)); for (let i = -4; i <= 4; i++) if (abs(i) <= w) this.dot(to, X + i, round(Y) + j, big > 2 && i === -1 && j < big - 1 && j > -long * .5 ? BLOOD[2] : BLOOD[1], false) } }
  }
  front(y, s, n) { const T = this.when; let X = SEAM + (s < 0 ? -1 : 0); while (X >= 0 && X < W && T[y * W + X] <= n) X += s; return X }
  // Tongues that stand up from the border between whole and gone, whichever way it runs: the colours of his candles, pale at the foot, red at the point
  burns(n, to) {
    const {when: T} = this, F = []
    for (const s of [-1, 1]) for (let b = 0; b < 20; b++) { const y = round(4 + b * 11 + 6 * grain(b, 90 + s)); if (y >= H) continue; let X = SEAM + (s < 0 ? -1 : 0); while (X >= 0 && X < W && T[y * W + X] <= n) X += s; if (X < 2 || X > W - 3 || T[y * W + X] - n > 1.6) continue; const flat = b % 2 && y > 11 && abs(this.front(y - 11, s, n) - X) > 9; if (flat) continue          // where the edge lies flat they'd stand beside each other like the points of a crown
      const k = cloud(b * .83 + s * 20 + 60, n * .17, 2) - .38, h = 62 * k + 260 * max(0, k - .16) ** 1.3; if (h < 5) continue; F.push({x0: X + s * this.apart(n, y) / 2 + s, y0: y + this.drops(n, s, X) + 2, h: min(46, h), turn: -s * 2 + 4 * sin(n * .7 + b * 2.1)}) }
    this.tongues(to, F)
  }
  tongues(to, F) {
    for (const [c, tall, wide] of [[0, 1, 1], [1, .86, .74], [2, .6, .5], [3, .34, .28]]) for (const {x0, y0, h, turn} of F) { if (c > 2 && h < 15) continue; const H1 = h * tall, w = min(6, 1.8 + h * .2) * wide; for (let j = -4; j < H1; j++) { const q = max(0, j) / h, k = max(0, j) / H1, half = w * (j < 0 ? 1 + j * .2 : (1 - k) ** .8), mid = x0 + turn * q * q; for (let x = Math.ceil(mid - half); x <= mid + half; x++) this.dot(to, x, round(y0 - j), FIRE[c], false) } }
  }
}
