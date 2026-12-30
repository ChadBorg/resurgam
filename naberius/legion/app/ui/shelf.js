// Naberius at his bookcase: the body we know, from behind and half turned to the books, further back than the chair and so a little smaller. 0,0 is the ground between his feet.
// One head reads the backs of the books, the one in the middle thinks, and the third looks over his shoulder: he never turns his back on anybody with all three.
import {MAT as M, Sheet, zoomed} from "./paint.js"
import {side, nape, arm} from "./naberius.js"
import {behind, sleeved} from "./stand.js"
import {yoke} from "./body.js"
import {K, into, taken, body} from "./walker.js"
import {NICHE} from "./room.js"
import {three} from "./heads.js"
import {atBooks, sleeves} from "./turned.js"
import {cloth} from "./wrist.js"
// His book on its way into its place, its back to us. out: 1 it stands before the gap, and one sees its cover going away into the dark; the further it's in, the less of that. 0: only the back is left. Its signs look at us, and go dark when it's home
export const OUT = 9
export function kept({out = 0, lit = 0} = {}) {
  const s = new Sheet(NICHE.w + 14, NICHE.h + 12, 0, 6), x = Math.round(OUT * out), w = NICHE.w - 1, h = NICHE.h - 1, y = 0, box = (a, b, c, d, m, l) => { for (let y = b; y < d; y++) for (let x = a; x < c; x++) s.put(x + s.ox, y + s.oy, m, 0, 0, l) }
  if (x) { box(0, 0, x, h, M.tome, -1.4); box(0, 0, x, 1, M.rim, -1.8); box(0, h - 1, x, h, M.dark, -1); for (const j of [3, h - 4]) box(0, j, x, j + 1, M.gold, -1.8); if (x > 5) box(2, 3, 3, h - 3, M.gold, -2.2); box(0, 0, 1, h, M.rim, -2.6) }
  box(x, y, x + w, y + h, M.tome, out ? .6 : -.4); box(x + 3, y + 1, x + w - 3, y + h - 1, M.wood, -2.4); for (let j = 2; j < h - 1; j += 2) box(x + 3, y + j, x + w - 3, y + j + 1, M.wood, -3.2); for (const [a, b] of [[0, 0], [w - 3, 0], [0, h - 3], [w - 3, h - 3]]) box(x + a, y + b, x + a + 3, y + b + 3, M.gold, out ? -.6 : -1.8); box(x, y, x + 1, y + h, M.rim, -2.6)
  const SIGN = [["#...#", "##.##", ".#.#.", "..#.."], [".###.", "#.#.#", "..#..", ".#.#."], ["..#..", ".#.#.", "#.#.#", ".#.#."], ["..#..", ".#.#.", "#####", "..#.."], ["#.#.#", ".###.", ".###.", "#.#.#"]]; for (let i = 0; i < 5; i++) for (let b = 0; b < 4; b++) for (let a = 0; a < 5; a++) if (SIGN[i][b][a] === "#") s.put(x + 5 + a + s.ox, y + 2 + i * 5 + b + s.oy, lit > i ? M.ember : M.eye, 0, 0, lit > i ? 0 : out ? -1.4 : -2.6)
  return s
}
// The same book while he swings it up from his hip: held by its back, the cover still half towards us. deg: how far its head still leans away from him, cover: how much of that one sees. 0,0 is where his hand has it
export function swung({deg = 0, cover = 14} = {}) {
  const s = new Sheet(90, 90, 45, 45).turn(0, 0, -deg), W = 15, T = -26, B = 9, box = (a, b, c, d, m, lift, o) => s.poly([[a, b], [c, b], [c, d], [a, d]], m, {flat: true, lift, ...o})
  s.group(() => {
    box(-W / 2 - cover, T + 1, -W / 2 + 1, B - 1, M.tome, .2); for (const y of [T + 4, B - 5]) box(-W / 2 - cover + 3, y, -W / 2, y + 1.3, M.gold, -1.8); box(-W / 2 - cover + 3, T + 4, -W / 2 - cover + 4.3, B - 4, M.gold, -1.8); for (const y of [T + 1, B - 5]) box(-W / 2 - cover, y, -W / 2 - cover + 4, y + 4, M.gold, -1)
    box(-W / 2, T, W / 2, B, M.tome, .6); box(-W / 2 + 3, T + 1, W / 2 - 3, B - 1, M.wood, -2.6); for (const [x, y] of [[-W / 2, T], [W / 2 - 3.4, T], [-W / 2, B - 3.4], [W / 2 - 3.4, B - 3.4]]) box(x, y, x + 3.4, y + 3.4, M.gold, -.6)
    for (const y of [T + 5, T + 11.4, T + 17.8]) { s.line([[-3, y], [0, y + 2.6], [3, y]], 1.2, M.ember); s.line([[0, y + 2.6], [0, y + 4.4]], 1.2, M.ember) }
  }, M.rim, -1.4)
  return s
}
// What the arm nearer to us does: 0 it hangs, 1 it comes up, 2 it's at the backs of the books, 3 it has one out, 4 it pushes his own book home; 14 and 15 it swings that one up from his hip, and 5 to 7 it brings it, held from the side by its back, before its place; 8, 9 it goes in with it. 10 a book out of the shelf hangs from it. 11 to 13 a claw goes along the backs
const TOME = {what: "push", loose: 1.6, tome: true}
export const REACH = [{elbow: [47, -50], wrist: [46, -34], what: "hang"}, {elbow: [38, -51], wrist: [54, -49], what: "lift"}, {elbow: [33, -50], wrist: [51, -42], what: "push"}, {elbow: [31, -51], wrist: [48, -46], what: "push", loose: 2}, {elbow: [30, -51], wrist: [43, -46], what: "push"},
  {elbow: [40, -51], wrist: [46, -41], ...TOME}, {elbow: [33, -51], wrist: [41, -44], ...TOME}, {elbow: [24, -51], wrist: [33, -48], ...TOME}, {elbow: [26, -51], wrist: [36, -48], what: "push", loose: 1.6}, {elbow: [28, -51], wrist: [40, -47], what: "push", loose: .8}, {elbow: [45, -50], wrist: [48, -36], what: "case", small: true},
  {elbow: [34, -52], wrist: [54, -56], what: "push", loose: 1}, {elbow: [32, -52], wrist: [47, -57], what: "push", loose: .6}, {elbow: [30, -52], wrist: [41, -57], what: "push", loose: 1},
  {elbow: [45, -50], wrist: [46, -36], what: "push", loose: 1.6, swung: {deg: 100, cover: 20}}, {elbow: [42, -51], wrist: [48, -39], what: "push", loose: 1.6, swung: {deg: 42, cover: 14}}]
export function atShelf({reach = 0, sniff = 0, look = 0, lid = 0, tilt = 0, breath: b = 0, book = false, turn = .8, press = 0, round = 0, aside = 0} = {}) {
  if (turn > 1.2) aside = 9          // quite from the side both his arms hang before the middle of him
  const s = new Sheet(150, 160, 78, 148), place = (p, x, y, flip) => into(s, p, Math.round(x * K), Math.round(y * K), flip), U = -24, x = 39 * (1 - Math.cos(turn)) + aside, S = Math.sin(turn)
  zoomed(K, () => {
    place(sleeved({kind: "hangs", elbow: [48, -50], wrist: cloth({what: "hang", elbow: [48, -50], wrist: [46, -34]}), b}), -x, U); place(arm({elbow: [48, -50], wrist: [46, -34], what: "hang", way: [-2, 16]}), -x, U)          // the far arm only hangs
    place(body({behind: true, b, turn}, K, () => behind({breath: b, turn})), 0, 0)
    const R = REACH[reach], near = atBooks({a: turn, x, b, wrist: R.wrist, hangs: R.what === "hang" || R.what === "case"}), [, [ex, ey], [wx, wy]] = near, wrist = [x - wx, wy], way = [ex - wx, wy - ey]
    sleeves(s, K, U, [near[0], near[1], cloth({what: R.what, elbow: near[1], wrist: near[2]})], true, {behind: true})
    if (R.swung) place(swung(R.swung), x - wrist[0] - 10, U + wrist[1] + 2); if (R.tome) place(kept({out: 1, lit: 5}), x - wrist[0] - 38.6, U + wrist[1] - 28); if (book) place(taken(), x - wrist[0] - (R.small ? 0 : 25), U + wrist[1] + (R.small ? 19 : 2))
    place(arm({elbow: [x - ex, ey], wrist, what: R.what, way, loose: R.loose || press}), x, U, true)
    const to = round ? 0 : -5          // he bends his necks to the books
    place(yoke({breath: b, bare: true}), 5 * S + to * .6, U)
    if (round) three((p, x, y, flip) => place(p, x + 5 * S, U + y - b, flip), round, {tip: Math.round(tilt * .4)}); else place(side({tip: Math.round(4 + tilt), look: -1, lid: lid || .5, pair: true}), -17 - 4 * S + sniff + to, U - 92 - b, false), place(side({tip: 4, look, lid, low: .24, pair: true}), 18 + to, U - 93 - b, true), place(nape({tip: Math.round(tilt * .4)}), -3 * S + to, U - 84 - b)
  })
  return s
}
