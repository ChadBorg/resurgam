// The face of the grand staff, dot by dot: on the left the living one, its hide tight over the same skull, on the right the bare bone of the old one. Sockets with a rim, the nose hole, the cheekbone with the arch and the gap behind it, single teeth with their roots, and the jaw that only its tendons hold.
// Learned from old anatomical plates: reference/jaw/LEARNED.md. A draft that nothing loads yet
import {MAT as M} from "./paint.js"
// 0 to 9: bone from the black of a hole to the edge that catches the light. a to e: hide, f g: its lit edges. q to l: raw flesh and sinew, dark to light, p: the pale middle of a tendon. A B w: the living eye. V W: the light of the stone, in the crack and in the dead eye
const TONE = {0: [M.dark, 0], 1: [M.claw, -6.6], 2: [M.claw, -5], 3: [M.claw, -3.2], 4: [M.claw, -1.6], 5: [M.claw, 0], 6: [M.claw, 1.8], 7: [M.claw, 3.6], 8: [M.claw, 5.4], 9: [M.claw, 7.4],
  a: [M.pelt, -5], b: [M.pelt, -2.8], c: [M.pelt, -1], d: [M.pelt, 1], e: [M.pelt, 4], f: [M.batRim, -1.4], g: [M.batRim, .6], q: [M.tongue, -5], r: [M.tongue, -3.6], s: [M.tongue, -2], t: [M.tongue, 0], u: [M.tongue, 5], l: [M.lash, 0], p: [M.claw, 5.6], A: [M.eye, .8], B: [M.eye, -1], w: [M.white, 1], x: [M.eye, -2]}
// from the row TOP down, from LEFT to the right
const TOP = -147, LEFT = -17, FACE = [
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
// The brow of the old one lies over the root of its horn: it's laid on afterwards
const BROW = -136, brow = (x, y) => x > 2 && (y < BROW || y === BROW && x < 9)
// s: the sheet of the staff, 0,0 is its foot. over: only the brow. red, hot: the light of the stone, as grander.js has it
export function skull(s, {over = false, red, hot = 0}) {
  const tone = c => (c === "V" ? [red[0], red[1](-.8 + 2.6 * hot)] : c === "W" ? [red[0], red[1](1.8 + hot)] : TONE[c])
  s.group(() => FACE.forEach((r, j) => [...r].forEach((c, i) => { const x = LEFT + i, y = TOP + j; if (c === "." || brow(x, y) !== over) return; const [m, l] = tone(c); s.put(x + s.ox, y + s.oy, m, 0, 0, l) })), over ? M.dark : M.batRim, over ? 0 : -.4)
}
