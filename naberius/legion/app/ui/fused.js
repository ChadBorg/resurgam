// What the grand staff does beside his chair: two hearts that don't beat together, and rarely, about once an evening, the living half tries to get away and is ripped back (great.js, life). How he gets it is in clenches.js.
import {life, rests, SOUNDS} from "./great.js"
import {has} from "./has.js"
import {LENDS, falls} from "./lends.js"
import {pushes} from "./hides.js"
// Its sounds by name: heard.js knows how each is played
const SAYS = {heart: (m, v) => m.onSound?.("heart", v), heart2: (m, v) => m.onSound?.("heart2", v), coils: (m, v) => m.onSound?.("coils", v), howls: (m, v) => m.onSound?.("howls", v), tugs: (m, v) => m.onSound?.("tugs", v), snaps: (m, v) => m.onSound?.("snaps", v), hooks: (m, v) => m.onSound?.("hooks", v), gags: (m, v) => m.onSound?.("gags", v), slam: (m, v) => m.onSound?.("slam", v), crack: (m, v) => m.onSound?.("crack", v), squelch: (m, v) => m.onSound?.("squelch", v), tap: (m, v) => m.onSound?.("tap", v)}
const says = (me, list, n) => { for (const [i, w, v] of list) if (i === n) SAYS[w](me, v) }          // v: softer than usual, when several fall into one picture
// How he holds it
export const HOLDS = {elbow: [57, -43], wrist: [75, -63]}, UP = {whole: 0, up: true, own: [17, -11]}, DOWN = {whole: 0, up: false, own: null, fist: false}
// From the staff to the shut book in his lap (lends.js)
//   First his fingers open on the staff, then the hand comes down and over, and only then up onto the book
const over = (elbow, wrist, what, o) => [elbow, wrist, what, {...UP, own: [wrist[0] - elbow[0], wrist[1] - elbow[1]], how: 0, out: 0, ...o}]
export const ONTO = [[HOLDS.elbow, HOLDS.wrist, "staff", {...UP, loose: 1}, 1], [HOLDS.elbow, [75, -62], "staff", {...UP, loose: 2}, 2], [...over([53, -42], [72, -57], "staff", {loose: 2, own: [18, -9]}), 1], [...over([49, -41], [65, -54], "swing", {roll: 6}), 1], [...over([45, -40], [57, -55], "swing", {roll: 10}), 1],
  [[53, -42], [49, -58], "swing", {...DOWN, roll: 14}, 1], [[52, -42], [41, -62], "swing", {roll: 16}, 1], [[50, -42], [33, -66], "swing", {roll: 16}, 1], [[55, -54], [25, -67], "rests", {roll: 0, loose: 3}, 2], [[55, -54], [20, -65], "rests", {loose: 1}, 1], [[55, -54], [20, -64], "rests", {loose: 0}, 1]]
// Each time it tugs, and hardest when it's ripped back, the strips on the staff are thrown out and swing on (hides.js)
const jolts = (s, i) => { const hard = i === 124 ? 12 : SOUNDS.some(([at, w]) => at === i && w === "tugs") ? 3 : 0; if (hard) pushes(s, hard, true) }
// Beside his chair. Its struggle comes about once an evening, only while he sits there and reads, and never while the Thor is hot: seconds between two of them
export const RARE = [1500, 3300]
export function* stands(me, first = me.between(...RARE)) {
  const {s} = me; let n = 0, left = 24 * first; const free = () => !me.up && !me.called && !me.quirk && !me.asleep && !me.dozes && !s.away && s.staffX == null && !(me.hot > 1), calm = rests(0), near = g => Math.abs(g.a - calm.a) + Math.abs(g.b - calm.b) < .3
  while (s.grand) {
    if (s.lent) { s.grand = {a: .125, b: .125, face: "beaten"}; yield 6; continue }          // its light is on his finger (lends.js): it hangs there and waits
    const g = s.grand = rests(n / 24); if (left <= 0 && free() && near(g)) { for (let i = 0; i < 192; i++) { s.grand = {...life(i / 24), once: i > 40 && i < 184}; says(me, SOUNDS, i); jolts(s, i); if (i === 124) me.onFeel?.("tap"); yield 1 } n = 0; left = 24 * me.between(...RARE); continue }
    n += 2; left -= 2; yield 2
  }
}
// Whether the grand staff is his (has.js, where STAFF is the line that keeps it out). What he sits there with, and when that changes, says ringed.js
export const his = () => LENDS && has.what === "grand"
// The one he has comes down when he has got the glove instead (evening.js)
export const ends = (me, alone) => falls(me, alone)
export const plays = {fights: l => { l.stop("stone"); l.s.grand = rests(0); return l.run(stands(l, 0), "stone") }}
