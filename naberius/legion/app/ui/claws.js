// The glove his gun turns into: black iron plates with cracks, a stone in the back of the hand, claws in front and five more at the cuff.
// It's drawn for the near view of his whole picture (near {z: 1.667, x: 0, y: 22}), on the arm on the left of the picture; flip turns it over for the other one
import {MAT as M, Sheet, zoomed} from "./paint.js"
import {BARE, BOX, DRIPS, LETTERS, NAMED, PLATES, POINTS, RUNS, SLEEVE, TONES, VEINS} from "./claws-dots.js"
import {COLOURS, FRAME, LIT} from "./claws-tones.js"
import {GLEAM, GLEAMS} from "./claws-gleam.js"
export {PLATES, POINTS}
export const STAGE = [248, 216]
// Plates that go together. Every plate is in exactly one of them. The roots of the blades have grown into the fan: draw the fan with the blades, alone it has gaps where they lie
const starts = (...l) => PLATES.filter(n => l.some(k => n.startsWith(k)))
export const GROUPS = {thumb: starts("thumb"), one: starts("one"), two: starts("two"), three: starts("three"), four: starts("four"), stone: starts("gem"), hand: ["back", "tear", "tearSinews", "wrist"], fan: starts("fanRib", "fanPanel", "fanRim", "fanHorn"), blades: starts("fanJoint", "fanClaw")}
// Where a point of the picture lies when the glove is turned over
export const place = ([x, y], flip = false) => [flip ? STAGE[0] - x : x, y]

const [W, H] = STAGE, BACK = NAMED.indexOf("back"), REDS = ["gap", "red0", "red1", "red2", "red3"].map(n => NAMED.indexOf(n)), GEM = PLATES.indexOf("gem"), EDGED = ["deep", "dark", "lite", "worn", "dull", "lip"].map(n => NAMED.indexOf(n)); let read = null
// Every dot once: plate * 64 + tone + 1, 0 is nothing
function dots() {
  if (read) return read; const o = new Uint16Array(W * H), [x0, y0, x1] = BOX, n = c => LETTERS.indexOf(c); let x = x0, y = y0
  for (let i = 0; i < RUNS.length;) { const none = RUNS[i] === ".", v = none ? 0 : n(RUNS[i]) * 64 + n(RUNS[i + 1]) + 1; let k = n(RUNS[i + (none ? 1 : 2)]); i += none ? 2 : 3; for (; k > 0; k--) { o[y * W + x] = v; if (++x === x1) { x = x0; y++ } } }
  return read = o
}
// How the claws spread: every finger leans over at its root, whole dots along its length, so nothing in it is turned and no line in it breaks; its claw goes along as it is, not one dot of it changes. y: it lies across the picture and its rows go up or down; x: it stands and goes sideways. [plates, which way, from where on, how much a dot of length, after how many dots it leans no further: there the claw begins]
const LEANS = [["thumb", "x", 95, 1.18, 33], ["four", "y", 166, .84, 26], ["three", "y", 166, .42, 31], ["one", "y", 156, -.1, 18], ["two", "y", 164, .17, 27], ["fanJoint1 fanClaw1", "x", 96, -.3], ["fanJoint2 fanClaw2", "x", 116, -.22], ["fanJoint3 fanClaw3", "y", 60, -.08], ["fanJoint4 fanClaw4", "y", 73, -.18], ["fanJoint5 fanClaw5", "y", 96, -.24]].map(([l, way, from, by, most = 99]) => [l.split(" ").flatMap(n => GROUPS[n] || [n]).map(n => PLATES.indexOf(n)), way, from, by, most])
const LEAN = PLATES.map((_, i) => LEANS.findIndex(([l]) => l.includes(i)))
//   fingers lean from their knuckles on (their x grows), the claws at the cuff from their roots on (it gets less); the thumb upwards, the first two at the cuff downwards
const leant = (n, x, y, open) => { const l = LEANS[n]; if (!l || !open) return [x, y]; const [, way, from, by, most] = l, far = Math.min(most, n === 0 ? from - y : n < 5 ? x - from : way === "x" ? y - from : from - x), d = far > 0 ? Math.round(far * by * open) : 0; return way === "x" ? [x + (n === 0 ? -d : d), y] : [x, y + (n < 5 ? d : -d)] }
// His own tones, by where a dot lies at rest: [red, green, blue], or nothing where the light of the cave decides
let own = null, shine = null
const reads = (colours, lit) => { const o = new Map(), [x0, y0, x1] = FRAME, n = c => LETTERS.indexOf(c), C = colours.map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))); let x = x0, y = y0; for (let i = 0; i < lit.length; i += 2) for (let k = n(lit[i + 1]), c = lit[i] === "." ? null : C[n(lit[i])]; k > 0; k--) { if (c) o.set(y * W + x, c); if (++x === x1) { x = x0; y++ } } return o }
const gleams = () => shine ||= reads(GLEAMS, GLEAM)          // where they differ from the tones at rest, by the same places
function tones() {
  if (own) return own; own = reads(COLOURS, LIT)
  //   -1 - tone: what a dot of that kind mostly looks like. Nothing, too, where most of them are left to the light, as the black between his fingers is
  const all = dots(), many = new Map(); for (let i = 0; i < all.length; i++) if (all[i]) { const k = all[i] - 1 & 63, m = many.get(k) || new Map(), c = own.get(i) || null; m.set(c, (m.get(c) || 0) + 1); many.set(k, m) }
  for (const [k, m] of many) { const c = [...m].sort((a, b) => b[1] - a[1])[0][0]; if (c) own.set(-1 - k, c) }
  return own
}
// The thumb leans away from the hand, and between them the muscle at its root is stretched: so the root stays its thickest place. It fills the wedge as far as it's narrow, its upper edge is a hollow bow, a sinew lies in it
const THUMB1 = PLATES.indexOf("thumb1"), INNER = ["dark", "lite", "gap"].map(n => NAMED.indexOf(n)), BOW = [6, 4, 3, 2, 1, 1]
function web(at, far, came) {
  const mine = k => at[k] && LEAN[at[k] - 1 >> 6] === 0 && (at[k] - 1 & 63) !== BACK, put = (k, t) => { at[k] = THUMB1 * 64 + INNER[t] + 1; far[k] = 0; if (came) came[k] = -1 }; let over = 0
  for (let y = 94; y > 60 && over < BOW.length; y--) {
    let a = 0; for (let x = 80; x < 150; x++) if (mine(y * W + x) && !at[y * W + x + 1]) a = x; if (!a) continue; let b = a + 1; while (b < 160 && !at[y * W + b]) b++; const w = b - a - 1; if (w < 1) continue
    const full = w <= WEB, k = full ? w : BOW[over++]; for (let i = 1; i <= w; i++) if (full || i <= k || i > w - k) put(y * W + a + i, i === Math.round(w * .45) && full ? 1 : 0); if ((at[y * W + a] - 1 & 63) === INNER[2]) put(y * W + a, 0)
  }
}
// A finger that leans that far gets thin, for its dots only go sideways. So row by row the thumb is as much wider as it leans, most at its root and nothing any more where its claw begins; its lines go on unbroken
const THUMB = ["thumb1", "thumb2", "thumb3"].map(n => PLATES.indexOf(n))
function thick(from, at, far, open, came) {
  for (let y = 94; y > 61; y--) {
    const row = y * W, mine = x => from[row + x] && THUMB.includes(from[row + x] - 1 >> 6) && (from[row + x] - 1 & 63) !== BACK; let a = -1, b = -1; for (let x = 100; x < 160; x++) if (mine(x)) { if (a < 0) a = x; b = x } if (a < 0) continue
    const more = Math.round((b - a + 1) * .5 * Math.min(1, open) * Math.min(1, (y - 61) / 14) / 2), [x0] = leant(0, a, y, open), n = b - a + 1; if (!more) continue
    for (let i = -more; i < n + more; i++) { const x = a + Math.floor((i + more) * n / (n + 2 * more)); if (mine(x)) { at[row + x0 + i] = from[row + x]; far[row + x0 + i] = 0; if (came) came[row + x0 + i] = row + x } }
  }
}
const WEB = 11, CORE = [139.8, 100, 6.6, 3.4]          // the core of the stone: its middle, how long and how wide it is; it lies along the stone
// What of the dead bat is in it, and where that lies in the finished glove, in the dots of its own picture (turned over: 248 - x). So that its pieces can be led to exactly there.
//   fingers: the five fingers of its wing, laid back along his forearm, from the top one down: [where it's rooted, the end of its first bone, the middle of its joint, where the claw begins, its middle, the needle]. skins: the wing's skin between two of them. flesh, sinews, blood: plates by name, and their middle
export const BAT = {fingers: [[[112, 102], [91, 96], [81, 94], [67, 90], [57, 98], [43, 115]], [[113, 108], [84, 112], [72, 111], [58, 114], [51, 120], [41, 133]], [[111, 111], [83, 125], [69, 130], [55, 133], [42, 139], [21, 150]], [[114, 113], [91, 134], [81, 142], [69, 146], [60, 151], [46, 161]], [[118, 118], [102, 143], [102, 147], [93, 153], [81, 160], [63, 172]]],
  skins: [["fanPanel1", [92, 104]], ["fanPanel2", [87, 116]], ["fanPanel3", [92, 126]], ["fanPanel4", [102, 132]]], horns: [["fanHorn1", [71, 84]], ["fanHorn2", [102, 161]]],
  flesh: [["tear", [153, 109]], ["fourSlit", [186, 108]]], sinews: [["tearSinews", [154, 109]], ["fourSinew", [184, 109]]], stone: ["gem", [139, 101]]}
const shapes = (s, l) => { for (const [m, lift, p, w] of l) w ? s.line(p, w, M[m], {lift}) : s.poly(p, M[m], {flat: true, lift}) }
/* The glove, a sheet as large as the stage, its dots where they are in the picture.
   only: names of plates or of GROUPS, "sleeve" is the bulge under the claws at the cuff. Without it everything.
   flip: turned over, for the arm on the right.
   beat: 0 to 1, how brightly the stone beats. Between .5 and 1 its white core shrinks and the light in it draws back to that.
   run: so many dots from the stone the light has got in the cracks; without it they lie as they are. long: so many dots of them glow behind its front. With 18 it has gone through all of them at FAR.
   open: how far the claws are spread, 0 as in the still, 1 wide, below 0 closer together.
   same: its steel, its blood and its edge keep the tones they have in the picture that was called perfect, whatever light it hangs in; only the black, the red and his sleeve are left to the cave.
   gleam: 0 to 1, with same: how far its claws and edges shine. 0 is the glove at rest, 1 the tones of the picture in which it's spread with all its strength.
   What's drawn always gets his thin line round it, and black behind that. */
const EDGE = [112, 103, 132], NEW = -99          // the edge where nothing lay beside it at rest
export const FAR = VEINS[VEINS.length - 3] + 18
export function glove({only = null, flip = false, beat = 0, run = null, long = 18, open = 0, same = false, gleam = 0} = {}) {
  return zoomed(1, () => {
    const s = new Sheet(W, H), all = dots(), want = only && new Set(only.flatMap(n => GROUPS[n] || [n]).map(n => PLATES.indexOf(n))); let at = new Uint16Array(W * H); if (!only || only.includes("sleeve")) s.group(() => shapes(s, SLEEVE))
    for (let i = 0; i < at.length; i++) if (all[i] && (!want || want.has(all[i] - 1 >> 6))) at[i] = all[i]
    let came = null, bare = new Uint8Array(W * H); for (let i = 0; i < BARE.length; i += 2) bare[BARE[i + 1] * W + BARE[i]] = 1
    const tone = i => at[i] - 1 & 63, plate = i => at[i] - 1 >> 6, tint = (i, t) => { at[i] = (at[i] - 1 & ~63) + t + 1 }, redder = (i, by, least) => { const t = REDS.indexOf(tone(i)); if (t >= least) tint(i, REDS[Math.min(4, t + by)]) }
    const up = beat > .5 ? 2 : Math.round(beat * 2), full = Math.min(1, beat * 2 - 1), [gx, gy] = POINTS.gem
    if (up > 0) {          // the stone beats: every facet of it one step brighter, the lines between them stay, white is only the core. And what looks at it close by has a red edge; the plates stay black
      const was = at.slice(), red = i => was[i] && was[i] - 1 >> 6 === GEM ? REDS.indexOf(was[i] - 1 & 63) : -1
      for (let i = 0; i < at.length; i++) if (red(i) > 0) { const x = i % W - CORE[0], y = (i / W | 0) - CORE[1], a = x * .92 - y * .38, b = x * .38 + y * .92, core = (a / CORE[2]) ** 2 + (b / CORE[3]) ** 2, r = red(i), cut = r === 2 && [i - 1, i + 1, i - W, i + W].some(j => red(j) === 3); if (core < (r > 1 ? 1 : .42)) tint(i, REDS[up > 1 && core < full * (r > 1 ? 1 : .42) ? 4 : 3]); else if (up > 1 && r < 3 && !cut && (full === 1 || core < 1 + 4 * full)) tint(i, REDS[core < 1.9 && r === 1 ? 3 : r + 1]) }
      for (let i = 0; i < at.length; i++) if (red(i) > 0 && red(i) < 3 && tone(i) === REDS[up > 1 ? 4 : 3] && up > 1 && [i - 1, i + 1, i - W, i + W].filter(j => tone(j) === REDS[4]).length < 2) tint(i, REDS[3])          // no single white dot beside the core
      for (let y = gy - 24; y < gy + 25; y++) for (let x = gx - 28; x < gx + 29; x++) { const i = y * W + x; if (!was[i] || !EDGED.includes(was[i] - 1 & 63)) continue; const dx = gx - x, dy = gy - y, far = Math.hypot(dx / 1.25, dy) - 8; if (far > 12) continue; const j = i + (Math.abs(dx) > Math.abs(dy) * .5 ? Math.sign(dx) : 0) + (Math.abs(dy) > Math.abs(dx) * .5 ? Math.sign(dy) * W : 0); if ((was[j] - 1 & 63) === REDS[0] || (was[j] - 1 & 63) === BACK) tint(i, REDS[up > 1 && far < 6 * full ? 2 : 1]) }
    }
    if (run !== null) for (let i = 0; i < VEINS.length; i += 3) { const d = run - VEINS[i], k = VEINS[i + 2] * W + VEINS[i + 1]; if (at[k] && d >= 0 && d < long) redder(k, d < 7 ? 2 : 1, 0) }
    if (open) {          // what lies still first, then finger over finger. The black between them draws back to the fingers as they part, so one sees through; close to them it stays, or they'd lose their edge
      const from = at, bared = bare, held = Math.max(2, 10 - Math.abs(open) * 22); at = new Uint16Array(W * H); bare = new Uint8Array(W * H); if (same) came = new Int32Array(W * H).fill(-1); const back = BACK + 1, far = new Uint8Array(W * H).fill(99)
      const lay = n => { for (let i = 0; i < from.length; i++) if (from[i] && LEAN[from[i] - 1 >> 6] === n) { const [x, y] = leant(n, i % W, i / W | 0, open), k = y * W + x; if (x < 1 || y < 1 || x > W - 2 || y > H - 2) continue; if ((from[i] - 1 & 63) === BACK) bare[k] = bared[i]; else { at[k] = from[i]; far[k] = 0; if (came) came[k] = i } } }
      for (let n = LEANS.length - 1; n >= 0; n--) lay(n); if (open > 0) thick(from, at, far, open, came); lay(-1)
      if (open > 0 && !only) web(at, far, came)
      for (let i = W + 1; i < far.length; i++) far[i] = Math.min(far[i], far[i - 1] + 1, far[i - W] + 1, far[i - W - 1] + 1); for (let i = far.length - W - 2; i >= 0; i--) far[i] = Math.min(far[i], far[i + 1] + 1, far[i + W] + 1, far[i + W + 1] + 1)
      for (let i = 0; i < at.length; i++) if (!at[i] && (far[i] <= 2 || far[i] <= held && from[i])) at[i] = back
    }
    const on = i => at[i] ? 1 : 0, solid = i => at[i] && (at[i] - 1 & 63) !== BACK ? 1 : 0, rim = new Uint8Array(W * H)
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (solid(i)) continue; const late = solid(i + 1) || solid(i + W), early = solid(i - 1) || solid(i - W); if (late || early) rim[i] = late ? early ? 2 : 1 : 3 }
    for (let i = 0; i < rim.length; i++) if (bare[i] && rim[i] && at[i]) rim[i] = 0
    const black = i => { if (!at[i] && !rim[i]) s.put(i % W, i / W | 0, M.dark, 0, 0, -2) }; if (only) for (let i = W; i < rim.length - W; i++) if (rim[i]) for (const j of [i - 1, i + 1, i - W, i + W]) black(j)          // a single plate has no black of its own on the sides where others lay
    //   a dot that has moved brings its tone along, and the edge beside it, too; what is new between them has the tone that kind of steel mostly has; what the blood has lit up is left to the light
    const T = same && tones(), shines = gleam > 0 && same && gleams(), whose = (i, edge) => {          // where the dot that lies at i has its tone from
      const from = came ? came[i] : i; if (!edge) return from >= 0 && all[from] && (all[from] - 1 & 63) === (at[i] - 1 & 63) ? from : -1 - (at[i] - 1 & 63)
      if (!came) return i; for (const d of [1, W, -1, -W]) if (came[i + d] >= 0 && solid(i + d) && T.has(came[i + d] - d)) return came[i + d] - d; return NEW
    }, kept = !same ? () => null : (i, edge) => { const k = whose(i, edge), c = k === NEW ? EDGE : T.get(k), to = shines && shines.get(k); return c && to ? c.map((v, j) => Math.round(v + (to[j] - v) * Math.min(1, gleam))) : c }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, c = (rim[i] || at[i]) && kept(i, rim[i]); if (c) { s.put(x, y, M.exact); const j = i * 4; s.data[j + 1] = flip ? 255 - c[0] : c[0]; s.data[j + 2] = c[1]; s.data[j + 3] = Math.max(1, c[2]) } else if (rim[i]) { const o = j => on(j) && !rim[j] ? 1 : 0; s.put(x, y, M.rim, o(i - 1) - o(i + 1), o(i - W) - o(i + W), [0, 1.2, 0, -1.2][rim[i]]) } else if (at[i]) { const [m, lift] = TONES[at[i] - 1 & 63]; s.put(x, y, M[m], 0, 0, lift) }
    }
    if (!only) shapes(s, DRIPS.map(([m, lift, p, w, n]) => { const [x, y] = p[0], [u, v] = leant(LEAN[PLATES.indexOf(n)], x, y, open); return [m, lift, p.map(([a, b]) => [a + u - x, b + v - y]), w] })); return flip ? new Sheet(W, H).lay(s, W, 0, true) : s
  })
}
