// What he plants. Down here it's a seed with his fire in it, and then a thorn. Up there it's what a thousand years have left of the same one: flat and dry, out of his book.
import {MAT as M, Sheet, grain} from "../paint.js"
import {MATS, palette} from "../light.js"
const R = Math.round, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))
// There's no row for green among his colours, so it takes the row of a material nobody uses: by candle light, by pale light, by the light of his book
export const GREEN = M.water, YOUNG = M.throat
const TONES = ["080a08 0d100c 131811 1a2017 232b1c 303a24 58602f a89a4a", "0a0c09 121811 1b2518 29382a 3b4d38 566b4a 7f9062 b9c18e", "0a0a06 15180c 262c14 3b451d 58632a 838a3e b2ae5a e4d88e"]
export const ramp = () => { const d = Uint8Array.from(palette()); TONES.forEach((t, k) => t.split(" ").forEach((h, i) => d.set([...rgb(h), 255], ((GREEN + k * MATS) * 8 + i) * 4))); return d }
// How it comes up, after filmed ones: the ground lifts first, then a stalk that's bent like a hook and still wears the seed's shell; it gets straight, the shell falls, and two leaves open. But they're only the first two. Through between them goes what it really is: a thorn. A stalk that changes its way at every joint, a leaf on the outside of each, a thorn as long as the leaf across from it, and the youngest leaves at the top still red
// N, n the neck while it glows, S, s stalk, G, g, d leaf from light to dark, Y, y young leaf, t thorn, b, w the shell and its stripe, E, e what glows in the seed, c crumbs of the crack, r root
const FULL = ["........g........", ".......Ggg.......", ".......ggd.......", "........s..gG....", "........s.gggG...", "..tt....sSgggd...", "....tts.s..dd....", ".......ss........", "..Gg...ss........", ".Ggggg.ss........", ".gggggdsS..ttt...", "..gdd..SSstt.....", "........sS.......", "........sS.gGG...", "........sSggggG..", ".ttt....sSSgggg..", "....ttssS..ddd...", ".......sS........", "......ssS........", "......sS.........", ".....ssS........."], FOOT = 6
// [from when on, where the stalk stands, what one sees]. The first is the seed in his hand. The shell falls back into the crack it came from
const LOOKS = [
  [-1, 2, [".bb..", "bbeb.", "beEeb", ".beEb", "..bb."]],
  [0, 2, [".beb.", "beEeb", ".beeb"]],
  [3, 2, [".beb.", "beEeb"]],
  [6, 3, ["..c..", ".bEcc", "cbeN."]],
  [9, 3, [".be..", "cbEN.", ".c.nc"]],
  [13, 4, [".beN..", "cbEGn.", ".bb.n.", ".c.cnc"]],
  [17, 3, [".NN..", "beGn.", "bbgn.", ".bcn.", ".c.nc"]],
  [21, 4, ["..NN..", ".beGn.", ".bbgn.", "..b.n.", "....n.", "..c.nc"]],
  [25, 5, ["..NNn..", ".bwGgn.", ".bbg.n.", "..b..n.", ".....n.", "...c.nc"]],
  [29, 5, ["...bN..", "..bwGn.", "..bbgn.", "...bgn.", ".....n.", ".....n.", "...ccnc"]],
  [32, 4, ["..bwb..", "..bwGn.", "..bbgn.", "...bgn.", "....n..", "....n..", "....n..", "...cncc"]],
  [35, 4, ["..GbbG..", "..gwbgd.", "..ggbgd.", "...gnd..", "....n...", "....n...", "....n...", "...cncc."]],
  [37, 4, ["....G....", ".GG.g.GG.", "GgggygGgd", ".dd.s.dd.", "....s....", "bwb.s....", "....s....", "....s....", "...cscc.."]],
  [39, 4, ["....gG...", "....gg...", ".....s...", ".GG..s.GG", "Ggggs.Ggd", ".dd.s..dd", "....s....", ".bw.s....", ".b..s....", "...cscc.."]],
  [41, 4, ["....g....", "...Ggg...", "....s.gG.", "....sSgg.", ".GG.s....", "Ggggs.GG.", ".dd.sggGg", "....s.dd.", "...ss....", ".wbs.....", "..ccscc.."]],
  [43, 5, [".....g......", "....Ggg.....", ".....s..gG..", ".....s.gggG.", "..tt.sS.dd..", "....ts......", ".GG..s......", "GgggGs...tt.", ".gddds.tt...", ".....ss..GG.", ".....s.gggG.", ".tt..sSggd..", "...ttss.....", ".....s......", ".....s......", "...ccscc...."]],
  [45, 5, [".......g........", "......Ggg.......", "......ggd.......", ".......s..gG....", ".......s.gggG...", "..tt...sSggd....", "....tt.s..d.....", "......ss........", ".GGg..s.........", "GggggGs...ttt...", ".gggddsSstt.....", "..dd..sS........", ".......s..GG....", ".......sSgggG...", ".ttt...sSgggg...", "....ttssS.dd....", "......sS........", ".....ssS........", ".....sS.........", "...ccssc........"]],
  [47, FOOT, [...FULL, "....ccsscc......."]]]
export const GROWS = LOOKS.map(l => l[0])
const WHAT = {S: [M.dark, .6], s: [M.dark, -1], G: [GREEN, 1.6], g: [GREEN, -.8], d: [GREEN, -2.6], Y: [M.throat, -2.6], y: [M.throat, -4], t: [M.dark, -.6], E: [M.eye, 1.6], e: [M.eye, -1.6], b: [M.dark, 0], w: [M.char, .5], c: [M.wood, 1.2], r: [M.claw, -1.6], N: [M.eye, 1.4], n: [M.eye, -.4]}
const lays = (rows, at, down = rows.length - 1, s = new Sheet(28, 30, 13, 25)) => { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const [m, l] = WHAT[row[i]] || []; if (m != null) s.put(i - at + s.ox, j - down + s.oy, m, 0, -.35, l) } }); return s }
// Where it stands it throws a shadow, away from the candle beside it
export const looks = k => { const s = lays(LOOKS[k][2], LOOKS[k][1]), long = LOOKS[k][2].length - 2; if (k > 1) for (let i = 1; i <= long; i++) for (const j of i > long - 4 ? [1, 2] : [1]) if (i < long || j < 2) s.put(s.ox - i - (j > 1 ? 1 : 0), s.oy + j, M.wood, 0, -.35, -1.8); return s }
// The crack it lies in takes fire from it, to both sides, as far as r; later the plant draws that up again
export const kindled = r => { const s = new Sheet(30, 14, 15, 7), P = [[-9, -2], [-4, 0], [-1, -1], [3, 1], [8, 0], [11, 2]]; for (let x = Math.max(-9, -3 - r); x <= Math.min(11, r - 3); x++) { const i = P.findIndex(p => p[0] >= x) || 1, [a, b] = P[i - 1], [c, d] = P[i], far = Math.abs(x + 3); s.put(x + 15, R(b + (d - b) * (x - a) / (c - a)) + 7, M.eye, 0, 0, 1.4 - 3.4 * far / (r + 1)) } return s }
// Out of the ground, with its roots: he has it by the top
const PULLED = [...FULL, ".....rsr.........", "....r..r.........", "...r....r........"]
export const pulled = () => lays(PULLED, 8, 3, new Sheet(28, 30, 13, 5))
// And in his hand, before his coat and his page: green, for there it has to be the same thing that stood in the crack a moment ago. In black it was a scribble. It's stiff, so it points where his claws point
const FLAT = ["......................", "...................YY.", "............Y.....YYY.", "............YY...YYY..", ".......##....YY..SY...", ".......#V#...YY.S.....", ".......#V##...YSSt....", ".......##V#...SS..tt..", "........#V#..SS.......", ".........#V.SS.###....", "....t.....#SSVVVVV##..", ".....t....SS...####...", ".....t...SS...........", ".t....t.SS.###........", "..t....SSVVVVV##......", "..t...SS...####.......", "...t.SS...............", "....SS.###............", "...SS.VVVV##..........", "..S....####...........", ".S.S..................", "S..S.................."]
const at = (r, c) => /[#V]/.test(FLAT[r]?.[c] || "."), tone = (r, c) => (FLAT[r]?.[c] === "V" ? 2 : at(r, c) ? (at(r - 1, c) ? 0 : 1) - (at(r + 1, c) ? 0 : 1.3) : 0)          // a leaf is lighter along its upper edge and darker along the lower, V is its rib
// roll: his wrist is turned by so many degrees, and it with it
export const carried = (page, roll = 0) => {
  const s = new Sheet(60, 60, 34, 26), up = page ? 0 : 2.8, C = Math.cos(roll * Math.PI / 180), S = Math.sin(roll * Math.PI / 180)
  s.group(() => { for (let y = -24; y < 32; y++) for (let x = -32; x < 24; x++) { const i = R(x * C + y * S) + 17, j = R(y * C - x * S) + 4, c = FLAT[j]?.[i] || "."; if (c !== ".") s.put(x + s.ox, y + s.oy, c === "Y" ? YOUNG : c === "t" ? M.claw : c === "S" && !page ? M.wood : GREEN, 0, 0, up + (c === "S" ? 2.8 : c === "t" ? -1 - up : c === "Y" ? 1.6 : .4 + tone(j, i))) } }, M.dark, -2)
  return s
}
// Flat on his page, bent with the paper as the writing is (the same way over as in tome.js). The sign under it goes dark at once and then out, from the edge inward, and what's left on that page is the plant. wide: how far the book is still open, k: how far that has come, bare: his hand only comes near with it, and the sign shies away already. eaten: when he opens it again after all that, the old sign burns its way back through the leaf, from the middle outward, with a bright edge, as an ember goes through paper
const FLARE = [[1, .2, -2.4], [1, -.8, -2.4], [1, -1.6, -2.4], [.86, -2.2, -2.4], [.62, -2.8, -2.2], [.36, -3.4, .8], [0, -4, .8]]
export const pressed = (wide, k, eaten = 0, bare = false) => {
  const s = new Sheet(110, 90, 55, 78), [hot, sign, ink] = FLARE[k], got = new Map(), f = (u, v, wide) => { const a = (4 + 53 * wide) * Math.PI / 180, r = 36 * u, h = 4.6 * Math.sin(Math.PI * Math.min(1, u * 1.1) * .9) * (.35 + .65 * wide); return [Math.sin(a) * r * (1 - .08 * (1 - v)) - Math.cos(a) * h * .8, -Math.cos(a) * r - (1 - v) * 19 * (.55 + .45 * wide) - Math.sin(a) * h] }, [X, Y] = f(.53, .5, 1)
  for (let i = 0; i < 180; i++) for (let j = 0; j < 90; j++) {
    const u = (i + .5) / 180, v = (j + .5) / 90, [x, y] = f(u, v, wide), [p, q] = f(u, v, 1), k = Math.floor(x + s.ox) + Math.floor(y + s.oy) * s.w, r = Math.floor(q - Y + 10), l = Math.floor(p - X + 10), c = bare ? "." : FLAT[r]?.[l] || ".", g = got.get(k) || {n: 0, leaf: 0, S: 0, t: 0, Y: 0, shade: 0, e: Math.hypot((u - .53) * 1.75, v - .5), inside: v > .08 && u < .93, under: false}
    got.set(k, g); g.n++; if (c === ".") g.under ||= !bare && (FLAT[r - 1]?.[l - 1] || ".") !== "."; else if (/[#V]/.test(c)) { g.leaf++; g.shade += tone(r, l) } else g[c]++
  }
  for (const [i, g] of got) {
    const x = i % s.w, y = (i - x) / s.w, {n, e, leaf} = g, rough = .05 * (grain(x, y) - .5), left = e + 5 * rough - eaten, most = Math.max(leaf, g.S, g.t, g.Y)
    if (eaten && left < 0) { if (left > -.12 && e < .56) s.put(x, y, M.glyph, 0, 0, 1.2 - 2 * e) }
    else if (leaf + g.S + g.t + g.Y > n * .3) s.put(x, y, most === leaf || most === g.S ? GREEN : most === g.Y ? YOUNG : M.claw, 0, 0, most === leaf ? ink + g.shade / leaf : most === g.S ? ink + 2.6 : most === g.Y ? ink + 1.6 : ink - 1.8)
    else if (bare) { if (e < .3) s.put(x, y, M.glyph, 0, 0, sign + 1.6 * (grain(x, y) - .5)) }          // its middle goes dark first, the ring round it still burns
    else if (e + (k > 2 ? rough : 0) < hot * .5) s.put(x, y, M.glyph, 0, 0, k > 2 || e < .42 * hot ? sign : sign + .7)
    else if (k > 2 && e < .9 && g.inside) g.under && k < 6 ? s.put(x, y, M.glyph, 0, 0, sign + 1.4) : s.put(x, y, M.page, 0, -.5, (g.under ? -3 : -.4) + 1.4 * (grain(x, y) - .5))          // (as long as his hand is over it, it lies in the dark: the third number in FLARE) what glows under it shows at its lower edge as long as it does
  }
  return s
}
// The same, dry, on the big screen: flat as a card, and we look down on it a little and from one side. deg: how far it's tipped. Its stalk lies along the way it slides, the youngest leaves at one end, what's left of the roots at the other. So on its edge one sees hardly more than the stalk
const CARD = PULLED.flatMap((row, j) => [...row].flatMap((c, i) => (c === "." ? [] : [[0, 0], [.5, 0], [0, .5], [.5, .5]].map(([a, b]) => [10 - j - a, (i - 8 + b) * 1.1, {G: 1.2, g: .5, d: -.4, Y: 1, y: .2, r: -.2}[c] ?? -2]))))
export const dry = (deg, put) => { const a = deg * Math.PI / 180, n = Math.sin(a), c = Math.cos(a), got = new Map(), under = .55 * c - .3 * n < 0 ? -.9 : 0; for (const [u, w, l] of CARD) { const x = R(u * c + .3 * w), y = R(u * n + .55 * w), k = x * 64 + y; if (!(got.get(k)?.[2] >= l)) got.set(k, [x, y, l]) } for (const [x, y, l] of got.values()) put(x, y, l + under - .8 * n) }
