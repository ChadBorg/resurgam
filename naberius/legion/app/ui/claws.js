// The glove his gun turns into: black iron plates with cracks, a stone in the back of the hand, claws in front and five more at the cuff.
// It's drawn for the near view of his whole picture (near {z: 1.667, x: 0, y: 22}), on the arm on the left of the picture; flip turns it over for the other one
import {MAT as M, Sheet, zoomed} from "./paint.js"
import {BARE, BOX, DRIPS, LETTERS, NAMED, PLATES, POINTS, RUNS, SLEEVE, TONES, VEINS} from "./claws-dots.js"
export {PLATES, POINTS}
export const STAGE = [248, 216]
// Plates that go together. Every plate is in exactly one of them. The roots of the blades have grown into the fan: draw the fan with the blades, alone it has gaps where they lie
const starts = (...l) => PLATES.filter(n => l.some(k => n.startsWith(k)))
export const GROUPS = {thumb: starts("thumb"), one: starts("one"), two: starts("two"), three: starts("three"), four: starts("four"), stone: starts("gem"), hand: ["back", "tear", "tearSinews", "wrist"], fan: starts("fanRib", "fanPanel", "fanRim", "fanHorn"), blades: starts("fanJoint", "fanClaw")}
// Where a point of the picture lies when the glove is turned over
export const place = ([x, y], flip = false) => [flip ? STAGE[0] - x : x, y]

const [W, H] = STAGE, BACK = NAMED.indexOf("back"), REDS = ["gap", "red0", "red1", "red2", "red3"].map(n => NAMED.indexOf(n)), GEM = PLATES.indexOf("gem"); let read = null
// Every dot once: plate * 64 + tone + 1, 0 is nothing
function dots() {
  if (read) return read; const o = new Uint16Array(W * H), [x0, y0, x1] = BOX, n = c => LETTERS.indexOf(c); let x = x0, y = y0
  for (let i = 0; i < RUNS.length;) { const none = RUNS[i] === ".", v = none ? 0 : n(RUNS[i]) * 64 + n(RUNS[i + 1]) + 1; let k = n(RUNS[i + (none ? 1 : 2)]); i += none ? 2 : 3; for (; k > 0; k--) { o[y * W + x] = v; if (++x === x1) { x = x0; y++ } } }
  return read = o
}
// How the claws spread: every finger leans over at its root, whole dots along its length, so nothing in it is turned and no line in it breaks. y: it lies across the picture and its rows go up or down; x: it stands and goes sideways. [plates, which way, from where on, how much a dot of length]
const LEANS = [["thumb", "x", 95, .13], ["four", "y", 166, .12], ["three", "y", 166, .045], ["one", "y", 156, -.11], ["two", "y", 164, -.05], ["fanJoint1 fanClaw1", "x", 96, -.13], ["fanJoint2 fanClaw2", "x", 116, -.1], ["fanJoint3 fanClaw3", "y", 60, -.04], ["fanJoint4 fanClaw4", "y", 73, -.09], ["fanJoint5 fanClaw5", "y", 96, -.13]].map(([l, way, from, by]) => [l.split(" ").flatMap(n => GROUPS[n] || [n]).map(n => PLATES.indexOf(n)), way, from, by])
const LEAN = PLATES.map((_, i) => LEANS.findIndex(([l]) => l.includes(i)))
//   fingers lean from their knuckles on (their x grows), the claws at the cuff from their roots on (it gets less); the thumb upwards, the first two at the cuff downwards
const leant = (n, x, y, open) => { const l = LEANS[n]; if (!l || !open) return [x, y]; const [, way, from, by] = l, far = n === 0 ? from - y : n < 5 ? x - from : way === "x" ? y - from : from - x, d = far > 0 ? Math.round(far * by * open) : 0; return way === "x" ? [x + (n === 0 ? -d : d), y] : [x, y + (n < 5 ? d : -d)] }
const shapes = (s, l) => { for (const [m, lift, p, w] of l) w ? s.line(p, w, M[m], {lift}) : s.poly(p, M[m], {flat: true, lift}) }
/* The glove, a sheet as large as the stage, its dots where they are in the picture.
   only: names of plates or of GROUPS, "sleeve" is the bulge under the claws at the cuff. Without it everything.
   flip: turned over, for the arm on the right.
   beat: 0 to 1, how brightly the stone beats.
   run: so many dots from the stone the light has got in the cracks; without it they lie as they are. It has gone through all of them at FAR.
   open: how far the claws are spread, 0 as in the still, 1 wide, below 0 closer together.
   What's drawn always gets his thin line round it, and black behind that. */
export const FAR = VEINS[VEINS.length - 3] + 18
export function glove({only = null, flip = false, beat = 0, run = null, open = 0} = {}) {
  return zoomed(1, () => {
    const s = new Sheet(W, H), all = dots(), want = only && new Set(only.flatMap(n => GROUPS[n] || [n]).map(n => PLATES.indexOf(n))); let at = new Uint16Array(W * H); if (!only || only.includes("sleeve")) s.group(() => shapes(s, SLEEVE))
    for (let i = 0; i < at.length; i++) if (all[i] && (!want || want.has(all[i] - 1 >> 6))) at[i] = all[i]
    let bare = new Uint8Array(W * H); for (let i = 0; i < BARE.length; i += 2) bare[BARE[i + 1] * W + BARE[i]] = 1
    const redder = (i, by, least) => { const v = at[i] - 1, t = REDS.indexOf(v & 63); if (t >= least) at[i] = (v & ~63) + REDS[Math.min(4, t + by)] + 1 }
    const up = Math.round(beat * 2); if (up > 0) for (let i = 0; i < at.length; i++) if (at[i] && at[i] - 1 >> 6 === GEM) redder(i, up, 1)
    if (run !== null) for (let i = 0; i < VEINS.length; i += 3) { const d = run - VEINS[i], k = VEINS[i + 2] * W + VEINS[i + 1]; if (at[k] && d >= 0 && d < 18) redder(k, d < 7 ? 2 : 1, 0) }
    if (open) {          // what lies still first, then finger over finger; the black never covers anything
      const from = at, bared = bare; at = new Uint16Array(W * H); bare = new Uint8Array(W * H); const lay = n => { for (let i = 0; i < from.length; i++) if (from[i] && LEAN[from[i] - 1 >> 6] === n) { const [x, y] = leant(n, i % W, i / W | 0, open), k = y * W + x; if (x < 1 || y < 1 || x > W - 2 || y > H - 2) continue; const back = (from[i] - 1 & 63) === BACK; if (!back || !at[k]) { at[k] = from[i]; bare[k] = bared[i] } } }
      for (let n = LEANS.length - 1; n >= 0; n--) lay(n); lay(-1)
    }
    const on = i => at[i] ? 1 : 0, solid = i => at[i] && (at[i] - 1 & 63) !== BACK ? 1 : 0, rim = new Uint8Array(W * H)
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (solid(i)) continue; const late = solid(i + 1) || solid(i + W), early = solid(i - 1) || solid(i - W); if (late || early) rim[i] = late ? early ? 2 : 1 : 3 }
    for (let i = 0; i < rim.length; i++) if (bare[i] && rim[i] && at[i]) rim[i] = 0
    const black = i => { if (!at[i] && !rim[i]) s.put(i % W, i / W | 0, M.dark, 0, 0, -2) }; if (only) for (let i = W; i < rim.length - W; i++) if (rim[i]) for (const j of [i - 1, i + 1, i - W, i + W]) black(j)          // a single plate has no black of its own on the sides where others lay
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (rim[i]) { const o = j => on(j) && !rim[j] ? 1 : 0; s.put(x, y, M.rim, o(i - 1) - o(i + 1), o(i - W) - o(i + W), [0, 1.2, 0, -1.2][rim[i]]) } else if (at[i]) { const [m, lift] = TONES[at[i] - 1 & 63]; s.put(x, y, M[m], 0, 0, lift) }
    }
    if (!only) shapes(s, DRIPS.map(([m, lift, p, w, n]) => { const [x, y] = p[0], [u, v] = leant(LEAN[PLATES.indexOf(n)], x, y, open); return [m, lift, p.map(([a, b]) => [a + u - x, b + v - y]), w] })); return flip ? new Sheet(W, H).lay(s, W, 0, true) : s
  })
}
