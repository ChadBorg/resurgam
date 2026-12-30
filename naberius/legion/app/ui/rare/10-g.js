// What he plants. Down here it's a seed and then a seedling, the only green thing in his cave. Up there it's what a thousand years have left of the same one: flat and dry, out of his book.
import {MAT as M, Sheet} from "../paint.js"
import {MATS, palette} from "../light.js"
const R = Math.round, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))
// There's no row for green among his colours, so it takes the row of a material nobody uses: by candle light, by pale light, by the light of his book
export const GREEN = M.water
const TONES = ["0c130a 172610 284018 3b5c24 557c2e 759c3c 98b552 c6d184", "0a120f 13201a 20362a 31523f 47714f 5f8f64 7dab7c a2c69a", "100b08 1f1c0e 35361a 4d5524 6b7a2f 8f9c40 b4b557 d8d488"]
export const ramp = () => { const d = Uint8Array.from(palette()); TONES.forEach((t, k) => t.split(" ").forEach((h, i) => d.set([...rgb(h), 255], ((GREEN + k * MATS) * 8 + i) * 4))); return d }
// How it comes up, after filmed ones: the ground lifts first, then a stalk that's bent like a hook and still wears the seed's shell; it gets straight, the shell falls, and two round leaves open. S, s stalk, G, g, d leaf from light to dark, b, w the shell and its stripe, c crumbs of the crack, r root. | is where the stalk stands
const LOOKS = [
  ["..bb", "bbwb", "bwb."],
  [".bb", "bwb"],
  [".bw..", "cbbSc", ".c.sc"],
  [".SS..", "bwGs.", "bbgs.", ".bcs.", ".c.sc"],
  ["..SSs..", ".bwGgs.", ".bbg.s.", "..b..s.", ".....s.", "...c.sc"],
  ["..bwb..", "..bwGs.", "..bbgs.", "...bgs.", "....s..", "....s..", "....s..", "...cscc"],
  ["GG...GG.", "gGg.gGgd", ".ggdggd.", "..dgsd..", "...s....", "...s....", "...s....", "...s....", "..cscc.."],
  [".GGG...GGG.", "GgGgG.GgGgd", "ggggdsggggd", ".dddgsgddd.", ".....s.....", ".....s.....", ".....s.....", ".....s.....", "....cscc..."]]
const STANDS = [1, 1, 3, 3, 5, 4, 3, 5]
const WHAT = {S: [GREEN, 2.2], s: [GREEN, .9], G: [GREEN, 1.6], g: [GREEN, -.2], d: [GREEN, -1.9], b: [M.bone, -1.2], w: [M.wood, -.6], c: [M.wood, 1.2], r: [M.bone, -2.4]}
const lays = (rows, at, wide = 1) => { const s = new Sheet(22, 24, 11, 19); rows.forEach((row, j) => { const n = Math.max(1, R(row.length * wide)); for (let i = 0; i < n; i++) { const [m, l] = WHAT[row[Math.floor((i + .5) * row.length / n)]] || []; if (m != null) s.put(R(i - at * wide) + s.ox, j - rows.length + 1 + s.oy, m, 0, -.35, l) } }); return s }
export const looks = k => lays(LOOKS[k], STANDS[k])
// Out of the ground, with its roots, as he holds it. And flat between two pages; wide: how far they're still open
const PULLED = [...LOOKS[7].slice(0, 7), ".....s.....", "....rsr....", "...r.r.r...", "...r..r...."]
export const pulled = () => lays(PULLED, 5)
export const pressed = wide => lays(PULLED.slice(0, 10), 5, wide)
// The same, dry, on the big screen: o the picture, deg how it hangs in the air, ink how light it is
export const dry = (deg, put) => { const a = deg * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); for (let y = -5; y <= 6; y++) for (let x = -6; x <= 6; x++) { const u = x * c + y * n, v = -x * n + y * c, leaf = Math.min(((u + 2.7) / 2.5) ** 2, ((u - 2.7) / 2.5) ** 2) + ((v + 1.2) / 1.7) ** 2; if (leaf <= 1) put(x, y, v < -1.2 ? 1 : 0); else if (Math.abs(u) < .6 && v > -1.4 && v < 5) put(x, y, v > 2.6 ? -2 : -1) } }
