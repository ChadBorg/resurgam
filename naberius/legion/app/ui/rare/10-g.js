// What he plants. Down here it's a seed and then a seedling, the only green thing in his cave. Up there it's what a thousand years have left of the same one: flat and dry, out of his book.
import {MAT as M, Sheet} from "../paint.js"
import {MATS, palette} from "../light.js"
const R = Math.round, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))
// There's no row for green among his colours, so it takes the row of a material nobody uses: by candle light, by pale light, by the light of his book
export const GREEN = M.water
const TONES = ["0c130a 172610 284018 3b5c24 557c2e 759c3c 98b552 c6d184", "0a120f 13201a 20362a 31523f 47714f 5f8f64 7dab7c a2c69a", "100b08 1f1c0e 35361a 4d5524 6b7a2f 8f9c40 b4b557 d8d488"]
export const ramp = () => { const d = Uint8Array.from(palette()); TONES.forEach((t, k) => t.split(" ").forEach((h, i) => d.set([...rgb(h), 255], ((GREEN + k * MATS) * 8 + i) * 4))); return d }
// How it comes up, after filmed ones: the ground lifts first, then a stalk that's bent like a hook and still wears the seed's shell; it gets straight, the shell falls, and two round leaves open. S, s stalk, G, g, d leaf from light to dark, b, w the shell and its stripe, c crumbs of the crack, r root. | is where the stalk stands
const FULL = [".GGG...GGG.", "GgGgG.GgGgd", "ggggdsggggd", ".dddgsgddd.", ".....s.....", ".....s.....", ".....s....."]
// [from when on, where the stalk stands, what one sees]. The first is the seed in his hand. The shell falls back into the crack it came from
const LOOKS = [
  [-1, 1, ["..bb", "bbwb", "bwb."]],
  [0, 1, [".bb", "bwb"]],
  [5, 3, ["..c..", ".bwcc", "cbbS."]],
  [9, 3, [".bw..", "cbbSc", ".c.sc"]],
  [13, 4, [".bwS..", "cbbGs.", ".bb.s.", ".c.csc"]],
  [17, 3, [".SS..", "bwGs.", "bbgs.", ".bcs.", ".c.sc"]],
  [21, 4, ["..SS..", ".bwGs.", ".bbgs.", "..b.s.", "....s.", "..c.sc"]],
  [25, 5, ["..SSs..", ".bwGgs.", ".bbg.s.", "..b..s.", ".....s.", "...c.sc"]],
  [29, 5, ["...bS..", "..bwGs.", "..bbgs.", "...bgs.", ".....s.", ".....s.", "...ccsc"]],
  [32, 4, ["..bwb..", "..bwGs.", "..bbgs.", "...bgs.", "....s..", "....s..", "....s..", "...cscc"]],
  [35, 4, ["..GbbG..", "..gwbgd.", "..ggbgd.", "...gsd..", "....s...", "....s...", "....s...", "....s...", "...cscc."]],
  [37, 4, [".GG..G..", ".gGggGd.", "..ggsgd.", "bwb.s...", "....s...", "....s...", "....s...", "....s...", "...cscc."]],
  [39, 4, ["GG...GG.", "gGg.gGgd", ".ggdggd.", "..dgsd..", "....s...", "....s...", ".bw.s...", ".b..s...", "...cscc."]],
  [41, 4, ["GG...GG.", "gGg.gGgd", ".ggdggd.", "..dgsd..", "....s...", "....s...", "....s...", "....s...", ".wbcscc."]],
  [43, 5, [".GG....GG.", "gGgG..GgGd", "ggggdsgggd", ".dddgsgdd.", ".....s....", ".....s....", ".....s....", ".....s....", "....cscc.."]],
  [47, 5, [...FULL, ".....s.....", "....cscc..."]]]
export const GROWS = LOOKS.map(l => l[0])
const WHAT = {S: [GREEN, 2.2], s: [GREEN, .9], G: [GREEN, 1.6], g: [GREEN, -.2], d: [GREEN, -1.9], b: [M.bone, -1.2], w: [M.wood, -.6], c: [M.wood, 1.2], r: [M.bone, -2.4]}
const lays = (rows, at, wide = 1) => { const s = new Sheet(22, 24, 11, 19); rows.forEach((row, j) => { const n = Math.max(1, R(row.length * wide)); for (let i = 0; i < n; i++) { const [m, l] = WHAT[row[Math.floor((i + .5) * row.length / n)]] || []; if (m != null) s.put(R(i - at * wide) + s.ox, j - rows.length + 1 + s.oy, m, 0, -.35, l) } }); return s }
export const looks = k => lays(LOOKS[k][2], LOOKS[k][1])
// Out of the ground, with its roots, as he holds it. And flat between two pages; wide: how far they're still open
const PULLED = [...FULL, ".....s.....", "....rsr....", "...r.r.r...", "...r..r...."]
export const pulled = () => lays(PULLED, 5)
export const pressed = wide => lays(PULLED.slice(0, 10), 5, wide)
// The same, dry, on the big screen: flat as a card, and we look down on it a little, from its stalk's side. deg: how far it's tipped, to the right down and to the left up. So lying it's two round leaves and the stalk towards us, and tipped quite over one sees little more than its edge
export const dry = (deg, put) => { const a = deg * Math.PI / 180, n = Math.sin(a), c0 = Math.cos(a), c = (c0 < 0 ? -1 : 1) * Math.max(.4, Math.abs(c0)); for (let y = -8; y <= 9; y++) for (let x = -6; x <= 6; x++) { const u = x / c, w = (y - u * n) / .62, r = Math.min((u + 2.8) ** 2, (u - 2.8) ** 2) / 6.8 + (w + 1) ** 2 / 8.4; if (r <= 1) put(x, y, (w < -.9 ? .9 : 0) - 1.1 * n); else if (Math.abs(x) < .6 && w > -1 && w < 6) put(x, y, -.5) } }
