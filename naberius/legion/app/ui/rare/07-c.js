// Who pulls what, and when. Both screens go by this one table, so what happens above and what it does below never have to be told to the other one: it's the same moment on both.
// The thread moves first, then who hangs from it.
import {Puppet} from "./07-b.js"
import {RAIL, ROWS, pin} from "./07-a.js"
import {CX, GY} from "../scene.js"
export const T = {leaves: 10, page: 130, hoist: 190, up: 262, turns: 292, nods: 336, itches: 380, sneeze: 436, box: 440, pulled: 472, dance: 500, tight: 632, snap: 652, sits: 664, ducks: 669, faces: 704, wakes: 744, looks: 762, gathers: 800, pulls: 852, falls: 860, deals: 896, drops: 936, end: 1060}
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, both = k => (k = clamp(k), k * k * (3 - 2 * k)), out = k => 1 - (1 - clamp(k)) ** 2, into = k => clamp(k) ** 2, R = Math.round
// From a point on the lower screen to where that is measured on the upper one: between the two there's the hinge
export const SCALE = .862, HINGE = 26, above = ([x, y]) => [192 + SCALE * (x - CX), 216 + HINGE + SCALE * y], below = ([x, y]) => [CX + (x - 192) / SCALE, (y - 216 - HINGE) / SCALE]
// Which two each of the five has on the ends of his cross, from the left to the right
export const HOLDS = [["handL", "kneeL"], ["earL", "snoutL"], ["midL", "midR"], ["earR", "snoutR"], ["kneeR", "handR"]]
// Each holds his in his own way: one low, one high, one askew
const HOME = [[2, 25, -9], [-2, 15, 15], [0, 27, 0], [2, 18, -20], [-3, 12, 13]]
// Where they are tied while he sits in his chair and knows nothing: the left arm at the elbow, for its hand is under the book
const SEAT = {handL: [-64, -58], kneeL: [-24, -36], earL: [-34, -130], snoutL: [-52, -106], midL: [-15, -136], midR: [15, -136], earR: [21, -123], snoutR: [49, -108], kneeR: [24, -36], handR: [55, -47]}
// Thrown back into it, with nobody at the other end: everything hangs
export const LIMP = {handL: [-65, -38], kneeL: [-24, -32], earL: [-37, -112], snoutL: [-48, -73], midL: [-16, -118], midR: [14, -118], earR: [26, -106], snoutR: [43, -97], kneeR: [24, -32], handR: [67, -38]}
// ---- the dance. When, where he hangs (0,0: straight up and down, nine above the floor), what his arms do, what his legs do (0 down, 90 out to the side, 168 up), how his two outer heads are held, how far he's bent
const DANCE = [
  [T.pulled, [0, -13], [[104, 160], [84, 40]], [[42, 6], [42, 6]], [-4, 4], 0], [T.pulled + 9, [0, -7], [[70, 30], [112, 168]], [[8, 0], [24, -8]], [6, -6], 0], [T.pulled + 18, [-3, -11], [[60, 12], [60, 12]], [[10, 2], [10, 2]], [0, 0], 0],
  // first they still know what they're doing: one arm up and the leg on the other side out, and back
  [T.dance, [-10, -3], [[64, 24], [118, 170]], [[4, 0], [88, 76]], [-6, 6], 0], [T.dance + 9, [10, -3], [[118, 170], [64, 24]], [[88, 76], [4, 0]], [-6, 6], 0], [T.dance + 18, [-10, -3], [[64, 24], [118, 170]], [[4, 0], [88, 76]], [-6, 6], 0], [T.dance + 26, [8, -3], [[118, 170], [64, 24]], [[88, 76], [4, 0]], [-6, 6], 0],
  [T.dance + 34, [0, 9], [[74, 40], [74, 40]], [[56, -18], [56, -18]], [8, -8], .5], [T.dance + 40, [0, -22], [[128, 168], [128, 168]], [[80, 72], [80, 72]], [-8, 8], 0], [T.dance + 49, [0, 8], [[88, 92], [88, 92]], [[52, -16], [52, -16]], [8, -8], .5],
  // then two of them want the same moment, and none of them lets go
  [T.dance + 57, [7, -4], [[56, -52], [56, -52]], [[92, 84], [2, 0]], [8, -8], .25], [T.dance + 66, [-13, -7], [[150, 206], [16, -36]], [[2, 0], [94, 86]], [-14, 2], 0], [T.dance + 74, [11, -2], [[12, -40], [150, 206]], [[94, 40], [40, -40]], [2, 14], .25], [T.dance + 82, [-9, -12], [[84, 30], [150, 210]], [[40, -40], [60, -30]], [-12, 4], .5],
  [T.dance + 89, [13, -5], [[150, 206], [84, 30]], [[88, 92], [88, 92]], [10, 10], 0], [T.dance + 96, [-12, 2], [[56, -52], [150, 170]], [[60, -30], [94, 86]], [-12, -8], .5], [T.dance + 103, [9, -14], [[150, 206], [56, -52]], [[92, 84], [40, -40]], [12, 4], .25], [T.dance + 110, [-6, -6], [[100, 60], [160, 200]], [[80, 72], [20, 0]], [-10, 12], 0], [T.dance + 117, [6, -9], [[160, 200], [100, 60]], [[20, 0], [80, 72]], [10, -10], 0], [T.dance + 124, [0, -12], [[120, 150], [120, 150]], [[60, 40], [60, 40]], [-6, 6], 0],
  // and then everybody pulls, each to his own side, and nothing goes on any more
  [T.tight, [0, -16], [[136, 146], [136, 146]], [[84, 82], [84, 82]], [-14, 14], 0], [T.snap, [0, 4], [[128, 140], [128, 140]], [[70, 40], [70, 40]], [12, -12], .5], [T.snap + 3, [0, 19], [[116, 126], [116, 126]], [[84, 14], [84, 14]], [16, -16], 1], [T.snap + 8, [0, 19], [[36, 4], [36, 4]], [[84, 0], [84, 0]], [-14, 14], 1]]
// The two outer heads hang by their ears and by the tips of their snouts
const tied = p => { const t = p.ties(), s = i => { const d = i ? 1 : -1, a = (i ? 4 : -6) + p.tipped[i][0], [ex, ey] = t[i ? "earR" : "earL"]; return [ex + d * (22 - .1 * a), ey + 30 + d * a * .5] }; t.snoutL = s(0); t.snoutR = s(1); return t }
const ghosts = DANCE.map(([, at, arms, kicks, tips, bow]) => { const p = new Puppet(); Object.assign(p, {at, x: [at[0], at[0], at[0], at[0]], y: at[1], bowed: bow, kicks, arms}); p.shins = kicks.map(([a, b]) => ({a, b, va: 0, vb: 0})); p.limbs = arms.map(([a, b]) => ({a, b, va: 0, vb: 0, loose: true})); p.tipped = tips.map(t => [t, 0]); return tied(p) })
const HANGING = (() => { return tied(new Puppet()) })()
const row = n => { let i = 0; while (i < DANCE.length - 1 && n >= DANCE[i + 1][0]) i++; return i }
// Who is awake and pulls when: what the five do while nobody below notices anything. [when, how long, whose cross, how far up, how far aside, how far it turns]
const DEEDS = [[T.turns - 3, 20, 4, -13, -10, -14], [T.nods - 2, 9, 2, 7, 0, 0], [T.nods + 10, 9, 2, 6, 0, 0], [T.nods + 26, 14, 1, -5, 2, -12], [T.itches - 34, 12, 3, -4, 0, 14]]
const swell = k => (k <= 0 || k >= 1 ? 0 : k < .35 ? out(k / .35) : 1 - both((k - .35) / .65))
export const BREATH = 84          // how long one of his breaths is as long as they do it for him
export class Show {
  constructor() { this.n = 0; this.p = new Puppet(); this.c = HOME.map(([x, y, a], i) => ({x: ROWS[i][0] + x, y: RAIL + y, a, vx: 0, vy: 0, va: 0, lean: 0, tug: 0})); this.slack = 0; this.gone = false }
  // While he's off his chair he hangs from them, and only then does he need a body of his own
  get dances() { return this.n >= T.pulled && this.n < T.sits }
  step(n = this.n + 1) {
    this.n = n; const p = this.p; if (n === T.pulled) Object.assign(p, {lids: [0, 0], at: [0, 2], y: 15, vy: -4, bowed: 1, x: [0, 0, 0, 0], v: [0, 0, 0, 0], shins: [0, 1].map(() => ({a: 80, b: 0, va: 0, vb: 0})), limbs: [0, 1].map(() => ({a: 30, b: -6, va: 0, vb: 0, loose: true}))});          // out of the chair he comes as he sat in it, and only then do they stretch him
 if (n >= T.pulled && n < T.sits) { const [, at, arms, kicks, tips, bow] = DANCE[row(n)], shake = n >= T.tight && n < T.snap ? (n % 4 < 2 ? 1 : -1) : 0; p.looks = n < T.pulled + 6 || n >= T.tight ? 0 : Math.sign(arms[1][0] - arms[0][0]) || Math.sign(at[0]); Object.assign(p, {at: [at[0] + shake, at[1]], arms, kicks, tips, bow}); if (n >= T.snap) { p.vy += 1.2; p.lid = p.lids[0] = p.lids[1] = 1 } p.step() }
    // the crosses: where they pull it to, two moments before he feels it
    const lead = n + 2, dancing = lead >= T.pulled && n < T.snap, g = dancing ? ghosts[row(lead)] : null
    for (const [i, c] of this.c.entries()) {
      const [hx, hy, ha] = HOME[i]; let x = ROWS[i][0] + hx, y = RAIL + hy, a = ha; for (const [at, long, who, up, side, turn] of DEEDS) if (who === i) { const k = swell((n - at) / long); y += up * k; x += side * k; a += turn * k }
      if (i === 4 && n >= T.itches && n < T.pulled) { const u = n - T.itches, v = n - T.sneeze; if (v < 0) { y -= 5 * both(u / 40); a += 5 * Math.sin(u * .7) * both(u / 40) } else { y += v < 3 ? 14 : v < 12 ? -20 : 0; a += v < 12 ? -26 : 0; x += v < 12 ? -8 : 0 } }
      if (g) { const d = HOLDS[i].map(k => [g[k][0] - HANGING[k][0], g[k][1] - HANGING[k][1]]); x += clamp(.3 * (d[0][0] + d[1][0]) / 2, -15, 15); y += clamp(.26 * (d[0][1] + d[1][1]) / 2, -26, 9); a += clamp((d[1][1] - d[0][1]) * .55, -34, 34) }
      if (n >= T.tight && n < T.snap) { y -= 6; a += n % 4 < 2 ? 2 : -2 }
      if (n >= T.snap) { y = RAIL + 20 + [3, -2, 4, 0, 2][i]; a = [-62, 48, -78, 64, 84][i]; if (i === 4 && n < T.snap + 5) { y -= 44; a = -40 } }          // nobody holds it any more: it hangs over the rail
      if (n >= T.gathers) { const k = into((n - T.gathers) / (T.pulls - T.gathers)); y += 7 * k * (n % 8 < 4 ? 1 : .6); if (n >= T.pulls) y += 14 * (n - T.pulls) + 5 * (n - T.pulls) ** 2 * .5 }
      const fast = n >= T.pulls ? 1 : .42; if (fast === 1) { c.x += (x - c.x) * .3; c.y = y; c.a = a } else for (const [k, v] of [["x", x], ["y", y], ["a", a]]) { c["v" + k] += (v - c[k]) * .3 - c["v" + k] * .5; c[k] += c["v" + k] }
    }
    this.slack = n < T.snap ? 0 : n < T.pulls - 3 ? Math.min(1, (n - T.snap + 1) / 5) : Math.max(0, 1 - (n - T.pulls + 3) / 3)
  }
  // Where everything is tied just now, on him. live: what the lower one knows better, since it draws him
  ties(live = {}) {
    const n = this.n; if (this.dances) return {...tied(this.p), ...live}; if (n >= T.sits) return {...LIMP, ...live}
    const t = {...SEAT}, u = n - T.box; if (n >= T.sneeze) { const k = n < T.box + 2 ? out((n - T.sneeze) / 5) : 1 - both((u - 4) / 16); t.handR = [lerp(55, 44, k), lerp(-47, -112, k)] } return {...t, ...live}
  }
  // The threads: [whose, from (above), to (as measured above), how loose, has it snapped]
  threads(live) { const t = this.ties(live), L = []; for (const [i, h] of HOLDS.entries()) for (const j of [0, 1]) { const c = this.c[i]; L.push({i, k: h[j], a: pin(j, c.a, c.x, c.y), b: above([CX + t[h[j]][0], t[h[j]][1] + GY - 0]), slack: this.slack, torn: i === 4 && j === 1 && this.n >= T.snap, seed: i * 2 + j}) } return L }
}
// How far aside a thread hangs at k of its way (0 above, 1 below). A taut one is a ruler's line
export const sags = (t, k) => (t.torn ? 3.4 * k * Math.sin(k * 11 + 1) : t.slack <= 0 ? 0 : t.slack * Math.sin(Math.PI * k) * (9 * Math.sin(t.seed * 2.1 + 1) + 6 * Math.sin(k * 5 + t.seed * 1.7)))
