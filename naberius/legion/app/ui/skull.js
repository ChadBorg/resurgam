// The face of the grand staff, dot by dot: on the left the living one, its hide tight over the same skull, on the right the bare bone of the old one. Sockets with a rim, the nose hole, the cheekbone with the arch and the gap behind it, single teeth with their roots, and the jaw that only its tendons hold.
// Learned from old anatomical plates: reference/jaw/LEARNED.md. A draft that nothing loads yet
import {MAT as M} from "./paint.js"
// 0 to 9: bone from the black of a hole to the edge that catches the light. a to e: hide, f g: its lit edges. q to l: raw flesh and sinew, dark to light, p: the pale middle of a tendon. A B w: the living eye. V W: the light of the stone, in the crack and in the dead eye
const TONE = {0: [M.dark, 0], 1: [M.claw, -6.6], 2: [M.claw, -5], 3: [M.claw, -3.2], 4: [M.claw, -1.6], 5: [M.claw, 0], 6: [M.claw, 1.8], 7: [M.claw, 3.6], 8: [M.claw, 5.4], 9: [M.claw, 7.4],
  a: [M.pelt, -5], b: [M.pelt, -2.8], c: [M.pelt, -1], d: [M.pelt, 1], e: [M.pelt, 4], f: [M.batRim, -1.4], g: [M.batRim, .6], q: [M.tongue, -5], r: [M.tongue, -3.6], s: [M.tongue, -2], t: [M.tongue, 0], u: [M.tongue, 5], l: [M.lash, 0], p: [M.claw, 5.6], A: [M.eye, .8], B: [M.eye, -1], w: [M.white, 1], x: [M.eye, -2]}
// from the row TOP down, from LEFT to the right
export const TOP = -147, LEFT = -17
const FACE = [
  "................................5789.",
  "...............................578998",
  ".............................57889886",
  "............................577487775",
  "...........................5771977664",
  "..........................57772866653",
  "dcc......................577877175542",
  "ddcc....................5778777374431",
  "ddcccbbbbcccddd........57787766525310",
  "dcbbaaaaaabbbccdd.....57787665443310.",
  "dcbAaaaaaaaabbcdd....577766554431034.",
  "ccbaAAaaaaaaabbcdd..57766542000V0465.",
  "cbaaAAAwaaaaaabbcd..687653100VVV0575.",
  "cbaaBBAAAaaaaaabcdd.7864200WWVV04606.",
  "ccbaaBBBAAAaaaabded687410WWWVV016406.",
  "dcbbaaaBBBAAAaabdfd7862VVWVV00126105.",
  "ddcbaaaaBBBBaabcefc7951000V01125505..",
  "eddcbaaaaaaaabbdefc7852111122367454..",
  "ceedcbaaaabbccddefc686543345769764...",
  ".cffedcbbbccddeeea006877789978753....",
  "..ceffgfeeeeeedef000784667886453.....",
  "...bdeeffgffedcf0000286651655suts....",
  "....bcddeeeecdfa0000085754541tult....",
  "....rsbccddcbdf00000087543210tupl....",
  "....stsbbdeedbf00d401874532000upl....",
  "....slrcdbqqbdcebe636757420t0upl.....",
  "....tlrca5896qdefcV64798542l0tpl.....",
  "....tpsca4796qcdfqV80798430l00pl.....",
  "....upsda0796086qV7906980t0u0pl......",
  ".....lpdc0696096aV6806970l000pu......",
  ".....upsd0079080aV0606950l000pl......",
  ".....tlpsc069000000006900p00pl.......",
  "......ulpd05900000000790l000pu.......",
  "......tlps00800700000940l000pl.......",
  ".......tupl0700960070800l00pl4.......",
  ".......dslu050786q090600t0lplu4......",
  "........dcdqqqqqqqV8607055tlts4......",
  "........eeddcqqqccV975854765443......",
  ".........feeddccbbV88767665443.......",
  "..........feeeddcbV8987165543........",
  "...........feeeecbV898766543.........",
  "............eeeedcV88765543..........",
  ".............eeddcV6876543...........",
  "...............ddcV566543............",
  "................cdc3443.............."]
// The same face with its mouth open: the skull keeps its rows, the lower jaw goes down, and between the two there are the sides of the jaw with what holds them.
// LOWER: the jaw as a piece of its own, from the row LOW down. Its long fangs stand behind the upper ones, so they're only seen when it opens. UPPER: the upper teeth alone, from the same row
const LOW = -118, LOWER = [
  "............9........9...............", "............9........8...............", "...........79........97..............", "...........69........97..............", "...........68..7.....86..............",
  ".......tupl58..96..7.86....pl4.......", ".......dslu58.786q.90864..lplu4......", "........dcdqqqqqqqV8677655tlts4......", ...FACE.slice(-110 - TOP)]
const UPPER = ["..........696.96.V68.697.............", "...........79.8..V.6.695.............", "...........69........69..............", "...........59........79..............", "............8........94..............", "............7........8...............", "............5........6..............."]
// The sides of the jaw from under the cheek down to its corner, a row each: on the living half two straps of hide across the flesh, on the dead one the long tendon that slants over bare bone
const LEFTS = [".lpdc..", ".upsd..", ".tlpsc.", ".dlpsc.", ".dulpc.", ".edlpb.", ".fedtcb", "..fedcb", "..cfedb", "..dlpdb", "..dlpcb", "..eulpb", "..eslpb", "..dtlpb", "..cdlpb", "..cdupb", "..dedlb", "..fedcb", "...fedb", "...dlpb", "...dlpc", "...tlps", "...tulp", "...tulp"]
const RIGHTS = ["...3pu5.", "..03pl5.", "..03pl5.", "..04pl5.", "..05ps5.", "..05pl4.", "..4pl4..", "..4pl4..", "..5pl4..", "..5pu3..", ".4pl3...", ".4pl3...", ".3ps4...", ".3pl4...", ".3pl4...", ".3pl5...", ".4pu5...", ".4pl54..", ".4pl55..", ".3pl55..", ".3pl54..", ".0pl54..", ".0pu5...", ".0pl5..."]
// What is left of its tongue: only the living half has one, cut off along the scar. It lies behind the lower teeth
const TONGUE = ["....rsl", "..rsstl", ".rsttsu", "rsttssu", "rsstsru", "qrssrqs", "qqrrqqq"]
// Both eyes pressed shut under brows that have come down, a little fire far back: from the row -137 on, the living half and the dead one
const SHUT = [["dcdddddccbaabbcdd..", ""], ["ccbdeeedddcbabbcdd.", ""], ["cbaabddeeedcbabbcd.", "6553100000004640."], ["cbaaaaabddeedcabcdd", "7864200000000460."], ["ccbaaAaaaabddecbded", "874100000VV01640."], ["dcbbaaBAAaaaabddfd7", "86200VW000126105."], ["ddcbaaaaBBAaabcefc7", "9510VV001125505.."]]
const lay = (row, at, put) => [...put].forEach((c, i) => { if (c !== ".") row[at + i] = c })
// open: 0 as it stands, 1 torn open (its chin 19 dots lower), 1.2 wider still. torn: the outer one of the two strings in the corner of its mouth: 0 whole, 1 snapped, as it stays for good. squeeze: eyes pressed shut. weeps: 0 to 1, how far the blood has run from the living eye, from there to 2 it runs off. drop: the jaw sinks one dot on its tendons, when the staff is jolted
export function face({open = 0, torn = 1, squeeze = 0, weeps = 0, drop = 0} = {}) {
  const D = Math.round(19 * open), rows = FACE.map(r => [...r]), none = () => [...".".repeat(37)], at = y => rows[y - TOP] ||= none()
  if (squeeze > .5) SHUT.forEach(([l, r], j) => { lay(at(j - 137), 0, l); lay(at(j - 137), 20, r) })
  if (D) {
    for (let y = LOW; y < -102 + D; y++) rows[y - TOP] = none()
    for (let y = LOW; y < -111 + D; y++) { const jaw = y >= -113 + D, k = Math.floor((y - LOW) * LEFTS.length / (D + 5)); lay(at(y), jaw ? 11 : 9, "0".repeat(jaw ? 15 : 18)); if (!jaw) { lay(at(y), 4, LEFTS[k]); lay(at(y), 25, RIGHTS[k]) } }
    TONGUE.forEach((r, j) => { const y = LOW - 3 + j + D; if (y > -111) lay(at(y), 12, r) }); LOWER.forEach((r, j) => lay(at(LOW + j + D), 0, r)); UPPER.forEach((r, j) => lay(at(LOW + j), 0, r))
  }
  if (drop && !D) { for (let y = -102; y > -114; y--) rows[y - TOP] = [...FACE[y - 1 - TOP]]; for (const y of [-114, -113, -112, -111]) { for (const x of [12, 21, 22]) if (y < -111) at(y)[x] = "0"; if (y < -113) at(y)[15] = "0" } at(-111)[12] = "q"; for (const y of [-114, -113, -112]) lay(at(y), 0, UPPER[y - LOW]) }
  // the strings: fixed under the cheek and on the edge of the jaw, flesh at both ends, pale and thin where they're stretched
  const string = (x0, y0, x1, y1, bend, gone, m) => { const n = y1 - y0, long = gone ? 4 + (n - 4) * (1 - gone) : n + 1; for (let i = 0; i <= n; i++) { const end = Math.min(i, n - i), x = i < n * bend ? x0 : x1; if (i < long) at(y0 + i)[x] = gone && i >= long - 1 ? "u" : end < 1 ? "t" : end < 1 + n * .2 ? "l" : m; else if (gone && n - i < 2) at(y0 + i)[x] = n === i ? "t" : "u" } }
  if (D) string(25, -119, 24, -112 + D, .62, 0, "p"); if (D || torn < 1) string(27, -122, 26, -112 + D, .3, torn, "l")
  if (weeps) for (const [x, y, n] of [[4, -130, 15], [7, -129, 8]]) for (let i = Math.ceil(n * Math.max(0, weeps - 1)); i < n * Math.min(1, weeps); i++) { const r = at(y + i), X = x + (i > 5 ? 1 : 0) + (i > 11 ? 1 : 0); if (r[X] !== ".") r[X] = i > n * weeps - 2 ? "A" : "B" }
  return rows
}
// Where the hide ends and the bone begins, a column for each row of face(): just behind the crack, and where no crack runs as in the row before
export const seams = rows => { const cut = rows.map(r => 1 + Math.max(...[14, 15, 16, 17, 18, 19, 20].filter(i => r[i] === "V" || r[i] === "W"), -1)); let c = cut.find(v => v) || 18; return cut.map(v => (c = v || c)) }
// The brow of the old one lies over the root of its horn: it's laid on afterwards
const BROW = -136, brow = (x, y) => x > 2 && (y < BROW || y === BROW && x < 9)
// s: the sheet of the staff, 0,0 is its foot. over: only the brow. red, hot: the light of the stone, as grander.js has it. eye: the fire in the dead one's socket: 1 burns, .5 only glows, 0 out. The rest as face() has it
export function skull(s, {over = false, red, hot = 0, open = 0, torn = 1, squeeze = 0, weeps = 0, drop = 0, eye = 1}) {
  const tone = c => (c === "V" ? [red[0], red[1](-.8 + 2.6 * hot)] : c === "W" ? [red[0], red[1](1.8 + hot)] : TONE[c]), down = over && squeeze > .5 ? 2 : 0, ember = c => (eye < .05 ? TONE[0] : [red[0], tone(c)[1] - 5 * (1 - eye)])
  s.group(() => face({open, torn, squeeze, weeps, drop}).forEach((r, j) => r.forEach((c, i) => { const x = LEFT + i, y = TOP + j; if (c === "." || brow(x, y) !== over) return; const [m, l] = eye < 1 && i > 22 && "VW".includes(c) ? ember(c) : tone(c); s.put(x + s.ox, y + down + s.oy, m, 0, 0, l) })), over ? M.dark : M.batRim, over ? 0 : -.4)
}
