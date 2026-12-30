// The glove his gun turns into: black iron plates with cracks, a stone in the back of the hand, claws in front and five more at the cuff.
// It's drawn for the near view of his whole picture (near {z: 1.667, x: 0, y: 22}), on the arm on the left of the picture; flip turns it over for the other one
import {MAT as M, Sheet, zoomed} from "./paint.js"
import {BARE, BOX, DRIPS, LETTERS, NAMED, PLATES, POINTS, RUNS, SLEEVE, TONES, VEINS} from "./claws-dots.js"
export {PLATES, POINTS}
export const STAGE = [248, 216]
// Plates that go together. Every plate is in exactly one of them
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
const shapes = (s, l) => { for (const [m, lift, p, w] of l) w ? s.line(p, w, M[m], {lift}) : s.poly(p, M[m], {flat: true, lift}) }
/* The glove, a sheet as large as the stage, its dots where they are in the picture.
   only: names of plates or of GROUPS, "sleeve" is the bulge under the claws at the cuff. Without it everything.
   flip: turned over, for the arm on the right.
   beat: 0 to 1, how brightly the stone beats.
   run: so many dots from the stone the light has got in the cracks; without it they lie as they are. It has gone through all of them at FAR.
   What's drawn always gets his thin line round it, and black behind that. */
export const FAR = VEINS[VEINS.length - 3] + 18
export function glove({only = null, flip = false, beat = 0, run = null} = {}) {
  return zoomed(1, () => {
    const s = new Sheet(W, H), all = dots(), want = only && new Set(only.flatMap(n => GROUPS[n] || [n]).map(n => PLATES.indexOf(n))), at = new Uint16Array(W * H); if (!only || only.includes("sleeve")) s.group(() => shapes(s, SLEEVE))
    for (let i = 0; i < at.length; i++) if (all[i] && (!want || want.has(all[i] - 1 >> 6))) at[i] = all[i]
    const redder = (i, by, least) => { const v = at[i] - 1, t = REDS.indexOf(v & 63); if (t >= least) at[i] = (v & ~63) + REDS[Math.min(4, t + by)] + 1 }
    const up = Math.round(beat * 2); if (up > 0) for (let i = 0; i < at.length; i++) if (at[i] && at[i] - 1 >> 6 === GEM) redder(i, up, 1)
    if (run !== null) for (let i = 0; i < VEINS.length; i += 3) { const d = run - VEINS[i], k = VEINS[i + 2] * W + VEINS[i + 1]; if (at[k] && d >= 0 && d < 18) redder(k, d < 7 ? 2 : 1, 0) }
    const on = i => at[i] ? 1 : 0, solid = i => at[i] && (at[i] - 1 & 63) !== BACK ? 1 : 0, rim = new Uint8Array(W * H)
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (solid(i)) continue; const late = solid(i + 1) || solid(i + W), early = solid(i - 1) || solid(i - W); if (late || early) rim[i] = late ? early ? 2 : 1 : 3 }
    for (let i = 0; i < BARE.length; i += 2) { const k = BARE[i + 1] * W + BARE[i]; if (rim[k]) { rim[k] = 0; if (!at[k]) at[k] = BACK + 1 } }
    const black = i => { if (!at[i] && !rim[i]) s.put(i % W, i / W | 0, M.dark, 0, 0, -2) }; if (only) for (let i = W; i < rim.length - W; i++) if (rim[i]) for (const j of [i - 1, i + 1, i - W, i + W]) black(j)          // a single plate has no black of its own on the sides where others lay
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (rim[i]) { const o = j => on(j) && !rim[j] ? 1 : 0; s.put(x, y, M.rim, o(i - 1) - o(i + 1), o(i - W) - o(i + W), [0, 1.2, 0, -1.2][rim[i]]) } else if (at[i]) { const [m, lift] = TONES[at[i] - 1 & 63]; s.put(x, y, M[m], 0, 0, lift) }
    }
    if (!only) shapes(s, DRIPS); return flip ? new Sheet(W, H).lay(s, W, 0, true) : s
  })
}
