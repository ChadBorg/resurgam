// The glove hurts him, and he has got used to it. Now and then, while he takes the next page, a tail like a scorpion's gets up out of it, rears back and drives its sting into his arm. His fingers fly open, one eye shuts, and the other one reads on. He huffs, no more than that, and turns the page.
// How each picture of the tail is drawn is in worn.js (dig); here is only what happens when. PLAYS: whether he does it at all
import {set} from "./room-life.js"
export const PLAYS = false
//   [how far the tail is, for how many pictures]: up, a look round, back, and then it's quick
const RISES = [[.12, 2], [.24, 2], [.36, 2], [.5, 3], [.46, 3], [.5, 3], [.56, 2], [.64, 2], [.72, 4], [.86, 1]], OUT = [[1.12, 1], [1.25, 3], [1.4, 2], [1.5, 2], [1.62, 2], [1.75, 2], [1.86, 3]], SOAKS = [[2, 4], [2.3, 4], [2.55, 4], [2.8, 4]]
const HOLDS = {elbow: [67.4, -52], wrist: [45.6, -66]}, JERKS = {elbow: [67.4, -52.6], wrist: [47, -67.4]}, NOSE = [-52, -97]
export function* stings(me) {
  const {s} = me, {left: l, right: r, mid: m, armR: R, book: b} = s, was = {l: {...l}, r: {...r}, m: {jaw: m.jaw || 0, wince: m.wince || 0}}, on = () => s.iron && s.iron.off === undefined, digs = (dig, more) => { if (on()) s.iron = {lit: .6 + .4 * Math.min(1, Math.max(0, dig < 2 ? dig : 3 - dig)), dig, ...more} }, holds = (h, roll) => set(R, h.elbow, h.wrist, "pinch", {roll})
  try {
    // he lifts the corner of the leaf a little, and his elbow goes out
    for (const [t, e, w, roll] of [[.14, [61, -53.4], [38, -64.6], 6], [.17, [64.4, -52.6], [42, -65.4], 11], [.2, HOLDS.elbow, HOLDS.wrist, 16]]) { b.turning = t; set(R, e, w, "pinch", {roll}); yield 2 }
    me.onSound?.("coils", .4); for (const [k, n] of RISES) { if (!on()) return; digs(k); if (k === .5) r.ear = -.6; if (k === .72) r.ear = 0; yield n }
    digs(1, {kind: "jerk"}); holds(JERKS, 19); Object.assign(m, {shut: 1, wince: .5, jaw: .2}); l.ear = r.ear = 1; me.onSound?.("hooked", .6); me.onFeel?.("tap"); yield 1; digs(1.02, {kind: "jerk"}); yield 2; digs(1.04, {kind: "jerk"}); holds({elbow: JERKS.elbow, wrist: [46.4, -67]}, 18); yield 2          // two drops fly out and fall
    for (const [k, n] of OUT) { if (!on()) return; digs(k); if (k === 1.12) holds(HOLDS, 16); if (k === 1.25) { m.wince = 0; m.jaw = was.m.jaw; l.ear = r.ear = .6 } if (k === 1.5) { l.ear = r.ear = .3 } if (k === 1.62) { m.shut = 0; l.ear = r.ear = 0; l.lid = 1; l.jaw = .15; me.onSound?.("huff", .7); me.run(breath(me), "breath") } yield n }
    for (const [k, n] of SOAKS) { if (!on()) return; digs(k); if (k === 2.3) Object.assign(l, {lid: was.l.lid, jaw: was.l.jaw}); yield n }
    digs(0)
  } finally { if (on()) s.iron = {lit: .6}; delete m.shut; Object.assign(m, was.m); for (const [h, w] of [[l, was.l], [r, was.r]]) Object.assign(h, {ear: w.ear || 0, jaw: w.jaw || 0, lid: w.lid}); set(R, R.elbow, R.wrist, "pinch", {roll: 0}) }
}
function* breath(me) { const {s} = me; try { for (let t = 0; t <= 22; t++) { s.huff = {t, x: NOSE[0], y: NOSE[1]}; yield 1 } } finally { delete s.huff } }
// How it's to be tried by itself, with the glove on
export const plays = {stings: l => { Object.assign(l.s, {wears: true, gone_staff: true, staff: null, iron: {lit: .6}}); return l.run((function* () { l.stop("mid"); l.busy.leaf = true; l.sting = true; try { yield* l.turnsLeaf(l.s.armR, l.s.book) } finally { l.busy.leaf = false } })(), "show") }}
