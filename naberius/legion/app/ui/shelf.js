// Naberius at his bookcase: the body we know, from behind and half turned to the books, further back than the chair and so a little smaller. 0,0 is the ground between his feet.
// One head reads the backs of the books, the one in the middle thinks, and the third looks over his shoulder: he never turns his back on anybody with all three.
import {MAT as M, Sheet, zoomed} from "./paint.js"
import {side, nape, arm} from "./naberius.js"
import {behind, sleeved} from "./stand.js"
import {yoke} from "./body.js"
import {carried} from "./tome.js"
import {K, into, taken} from "./walker.js"
import {NICHE} from "./room.js"
import {three} from "./heads.js"
// His book on its way into its place. out: 1 it stands before the gap, 0 it's in. Its signs look at us, and go dark when it's home
export function kept({out = 0, lit = 0} = {}) {
  const s = new Sheet(NICHE.w + 14, NICHE.h + 12, 0, 6), o = Math.round(5 * out), w = NICHE.w - 1, h = NICHE.h - 1, box = (a, b, c, d, m, l) => { for (let y = b; y < d; y++) for (let x = a; x < c; x++) s.put(x + s.ox, y + s.oy, m, 0, 0, l) }, x = o, y = Math.round(o * .6)
  if (o) { box(x + w, y + 1, x + w + o, y + h - 1, M.tome, -1.6); for (let i = 0; i < o; i++) s.put(x + w + i + s.ox, y + 1 + s.oy, M.gold, 0, 0, -1) }
  box(x, y, x + w, y + h, M.tome, out ? .6 : -.4); box(x + 3, y + 1, x + w - 3, y + h - 1, M.wood, -2.4); for (let j = 2; j < h - 1; j += 2) box(x + 3, y + j, x + w - 3, y + j + 1, M.wood, -3.2); for (const [a, b] of [[0, 0], [w - 3, 0], [0, h - 3], [w - 3, h - 3]]) box(x + a, y + b, x + a + 3, y + b + 3, M.gold, out ? -.6 : -1.8); box(x, y, x + 1, y + h, M.rim, -2.6)
  const SIGN = [["#...#", "##.##", ".#.#.", "..#.."], [".###.", "#.#.#", "..#..", ".#.#."], ["..#..", ".#.#.", "#.#.#", ".#.#."], ["..#..", ".#.#.", "#####", "..#.."], ["#.#.#", ".###.", ".###.", "#.#.#"]]; for (let i = 0; i < 5; i++) for (let b = 0; b < 4; b++) for (let a = 0; a < 5; a++) if (SIGN[i][b][a] === "#") s.put(x + 5 + a + s.ox, y + 2 + i * 5 + b + s.oy, lit > i ? M.ember : M.eye, 0, 0, lit > i ? 0 : out ? -1.4 : -2.6)
  return s
}
// What the arm nearer to us does: 0 it hangs, 1 it comes up, 2 it's at the backs of the books, 3 it has one out, 4 it pushes his own book home; 5 to 8 it brings that one, from his side up to its place
export const REACH = [{elbow: [47, -50], wrist: [46, -34], what: "hang"}, {elbow: [38, -51], wrist: [54, -49], what: "lift"}, {elbow: [33, -50], wrist: [51, -42], what: "push"}, {elbow: [31, -51], wrist: [48, -46], what: "push", press: 2}, {elbow: [30, -51], wrist: [43, -46], what: "push"},
  {elbow: [47, -50], wrist: [43, -36], what: "case", k: 1}, {elbow: [43, -51], wrist: [50, -47], what: "case", k: 1.1}, {elbow: [42, -53], wrist: [55, -62], what: "case", k: 1.3}, {elbow: [42, -55], wrist: [58, -77], what: "case", k: 1.5},
  {elbow: [37, -53], wrist: [54, -58], what: "lift"}, {elbow: [45, -50], wrist: [48, -39], what: "case", small: true}]          // 9: between 8 and 4, 10: a book out of the shelf hangs from it
export function atShelf({reach = 0, sniff = 0, look = 0, lid = 0, tilt = 0, breath: b = 0, book = false, turn = .8, press = 0, round = 0, aside = 0} = {}) {
  if (turn > 1.2) aside = 9          // quite from the side both his arms hang before the middle of him
  const s = new Sheet(150, 160, 78, 148), place = (p, x, y, flip) => into(s, p, Math.round(x * K), Math.round(y * K), flip), U = -24, x = 39 * (1 - Math.cos(turn)) + aside, S = Math.sin(turn)
  zoomed(K, () => {
    place(sleeved({kind: "hangs", elbow: [48, -50], wrist: [46, -34], b}), -x, U); place(arm({elbow: [48, -50], wrist: [46, -34], what: "hang", way: [-2, 16]}), -x, U)          // the far arm only hangs
    place(behind({breath: b, turn}), 0, 0)
    const R = REACH[reach], way = [R.wrist[0] - R.elbow[0], R.wrist[1] - R.elbow[1]]
    place(sleeved({kind: way[1] > 12 ? "hangs" : "reach", elbow: R.elbow, wrist: R.wrist, b}), x, U, true)
    if (R.k) place(carried({k: R.k, lean: 0, under: false}), x - R.wrist[0], U + R.wrist[1] + 8); if (book) place(taken(), x - R.wrist[0] - (R.small ? 0 : 25), U + R.wrist[1] + (R.small ? 19 : 2))
    place(arm({elbow: R.elbow, wrist: R.wrist, what: R.what, way, loose: R.press || press}), x, U, true)
    place(yoke({breath: b, bare: true}), 5 * S, U)
    if (round) three((p, x, y, flip) => place(p, x + 5 * S, U + y - b, flip), round, {tip: Math.round(tilt * .4)}); else place(side({tip: Math.round(4 + tilt), look: -1, lid: lid || .5, pair: true}), -17 - 4 * S + sniff, U - 92 - b, false), place(side({tip: 4, look, lid, low: .24, pair: true}), 18, U - 93 - b, true), place(nape({tip: Math.round(tilt * .4)}), -3 * S, U - 84 - b)
  })
  return s
}
