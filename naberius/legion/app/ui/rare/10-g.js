// What he plants. Down here it's a seed and then a seedling, the only green thing in his cave. Up there it's what a thousand years have left of the same one: flat and dry, out of his book.
import {MAT as M, Sheet} from "../paint.js"
import {MATS, palette} from "../light.js"
const R = Math.round, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))
// There's no row for green among his colours, so it takes the row of a material nobody uses: by candle light, by pale light, by the light of his book
export const GREEN = M.water
const TONES = ["0c130a 172610 284018 3b5c24 557c2e 759c3c 98b552 c6d184", "0a120f 13201a 20362a 31523f 47714f 5f8f64 7dab7c a2c69a", "100b08 1f1c0e 35361a 4d5524 6b7a2f 8f9c40 b4b557 d8d488"]
export const ramp = () => { const d = Uint8Array.from(palette()); TONES.forEach((t, k) => t.split(" ").forEach((h, i) => d.set([...rgb(h), 255], ((GREEN + k * MATS) * 8 + i) * 4))); return d }
// How it comes up, after filmed ones: the ground lifts first, then a stalk that's bent like a hook and still wears the seed's shell; it gets straight, the shell falls, and two round leaves open. S, s stalk, G, g, d leaf from light to dark, b, w the shell and its stripe, c crumbs of the crack, r root, k, K his claws. The two leaves are never alike: one is up already, the other still hangs
const FULL = ["......GGg..", ".SGg.GgggG.", "GggggsgGgd.", "gggdgsggd..", ".dd..sd....", ".....s.....", "....s......"]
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
  [43, 4, [".......GG.", ".GG..GggG.", "GgggsgGgd.", "gggd.sgd..", ".d...s....", ".....s....", "....s.....", "....s.....", "...cscc..."]],
  [47, 4, [...FULL, "....s......", "...cscc...."]]]
export const GROWS = LOOKS.map(l => l[0])
const WHAT = {S: [GREEN, 2.2], s: [GREEN, .9], G: [GREEN, 1.6], g: [GREEN, -.2], d: [GREEN, -1.9], b: [M.bone, -1.2], w: [M.wood, -.6], c: [M.wood, 1.2], r: [M.bone, -2.4], k: [M.claw, .3], K: [M.claw, -2.2], f: [M.pelt, .6], F: [M.pelt, -1.6], e: [M.rim, -1.2]}
const lays = (rows, at) => { const s = new Sheet(22, 24, 11, 19); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const [m, l] = WHAT[row[i]] || []; if (m != null) s.put(i - at + s.ox, j - rows.length + 1 + s.oy, m, 0, -.35, l) } }); return s }
// Where it stands it throws a shadow, away from the candle beside it
export const looks = k => { const s = lays(LOOKS[k][2], LOOKS[k][1]), long = LOOKS[k][2].length - 2; if (k > 1) for (let i = 1; i <= long; i++) for (const j of i > long - 4 ? [1, 2] : [1]) if (i < long || j < 2) s.put(s.ox - i - (j > 1 ? 1 : 0), s.oy + j, M.wood, 0, -.35, -1.8); return s }
// Out of the ground, with its roots, two of his claws round its neck: from both sides, or from the right when he holds his hand up. And flat between two pages; wide: how far they're still open
const ROOTS = ["...rsr.....", "...r.r.....", "..r..r....."], NECK = "....s......", PULLED = [...FULL, NECK, NECK, NECK, NECK, ...ROOTS]
const ROUND = {down: [[8, 7, "kk"], [6, 8, "KkK"], [5, 9, "KK"], [-1, 2, "ee"], [-2, 3, "fffe"], [-2, 4, "ffffe"], [-1, 5, "Fffffe"], [0, 6, "FFffk"], [2, 7, "Fkkk"], [4, 8, "kkK"], [5, 9, "kK"]], side: [[9, 7, "kk"], [7, 8, "kkkk"], [5, 9, "kkkKK"], [3, 10, "kkKK"], [3, 11, "K"]]}
export const pulled = way => { const s = lays(PULLED, 4); for (const [x, y, what] of ROUND[way]) for (const [i, c] of [...what].entries()) s.put(s.ox + x + i - 4, s.oy + y - PULLED.length + 1, WHAT[c][0], 0, -.35, WHAT[c][1]); return s }
const LAID = ["..GG........", ".GggG.......", ".ggggG......", "..gggs..GGg.", "...dgs.GgggG", ".....sGggggd", ".....sdgddd.", "....s.......", "....s.......", "...s........", "..rsr.......", ".r.r........", ".r..r......."]
export const pressed = wide => { const s = new Sheet(26, 26, 13, 19); s.group(() => LAID.forEach((row, j) => { const n = Math.max(1, R(row.length * wide)); for (let i = 0; i < n; i++) { const [m, l] = WHAT[row[Math.floor((i + .5) * row.length / n)]] || []; if (m != null) s.put(R(i - 5 * wide) + s.ox, j - LAID.length + 1 + s.oy, m, 0, -.35, l - .5) } }), M.dark, -2); return s }
// The same, dry, on the big screen: flat as a card, and we look down on it a little and from one side. deg: how far it's tipped. Its stalk lies along the way it slides, the two leaves at one end, what's left of the roots at the other. So on its edge one sees hardly more than the stalk
const CARD = (() => { const p = []; for (let u = -6; u <= 2.6; u += .5) p.push([u, .35 * Math.sin(u * .7), -.4]); for (const [w, l] of [[1.6, 1.8], [-1.4, 1.5]]) for (let i = .5; i <= 1.01; i += .25) p.push([-6 - l * i, w * i * 1.6, .5]); for (const [d, long, a] of [[1, 5.6, .8], [-1, 5, 1]]) for (let i = 0; i <= long; i += .5) for (let j = -2; j <= 2; j += .5) { const t = i / long, wide = 1.55 * Math.sqrt(Math.max(0, Math.sin(Math.PI * Math.min(1, t * .92 + .08)))); if (Math.abs(j) > wide) continue; const c = Math.cos(a), n = Math.sin(a) * d; p.push([2.2 + i * c - j * n, (i * n + j * c) * 1.6, 1 - (Math.abs(j) < .3 ? 1 : 0) - (j * d < 0 ? .8 : 0) - (i < 1 ? .8 : 0)]) } return p })()
export const dry = (deg, put) => { const a = deg * Math.PI / 180, n = Math.sin(a), c = Math.cos(a), got = new Map(), under = .55 * c - .3 * n < 0 ? -.9 : 0; for (const [u, w, l] of CARD) { const x = R(u * c + .3 * w), y = R(u * n + .55 * w), k = x * 64 + y; if (!(got.get(k)?.[2] >= l)) got.set(k, [x, y, l]) } for (const [x, y, l] of got.values()) put(x, y, l + under - .8 * n) }
