// The glove hurts him, and he has got used to it. Now and then, while he takes the next page, a tail like a scorpion's gets up out of it, rears back and drives its sting into his arm. His fingers fly open, one eye shuts, and the other one reads on. He huffs, no more than that, and turns the page.
// It's one of his habits (quirks.js) as long as the glove is on his hand, so it comes as seldom as they do, never twice in a row, and never while anybody wants him. How each picture of the tail is drawn is in worn.js (dig); here is only what happens when. PLAYS: whether he does it at all
import {set} from "./room-life.js"
export const PLAYS = true
import {PLAYS as RIPS, TEARS, LASTS, mends, drips, reads} from "./tears.js"
//   [how far the tail is, for how many pictures]: up, a look round, back, and then it's quick. Then it pulls out and creeps back in, and at last the blood soaks into the cloth
const RISES = [[.12, 2], [.24, 2], [.36, 2], [.5, 3], [.46, 3], [.5, 3], [.56, 2], [.64, 2], [.72, 4], [.86, 1]], OUT = [[1.12, 1], [1.25, 3], [1.4, 2], [1.5, 2], [1.62, 2], [1.75, 2], [1.86, 3]], SOAKS = [[2, 4], [2.3, 4], [2.55, 4], [2.8, 4]]
//   the way his hand lifts the corner of the leaf, with his elbow going out, and back again: [how far the leaf is turned, elbow, wrist, how far that is turned]
const LIFTS = [[.14, [61, -53.4], [38, -64.6], 6], [.17, [64.4, -52.6], [42, -65.4], 11], [.2, [67.4, -52], [45.6, -66], 16]], NOSE = [-52, -97]
//   what the three do while it gets up, and after it: the middle one reads his last line on, to its end, and blinks there. One ear of the right one turns to the scraping, the left one wakes. Afterwards the right one puts up his nose: there's a smell of blood. Nobody sits there like a picture
const STIRS = {0.24: [0], 0.5: [0, {right: {ear: -.6}}], 0.46: [1, {left: {ear: -.6}}], 0.56: [1, {mid: {lid: 1}}], 0.72: [1, {left: {lid: 0}, right: {look: -1}}]}, HUFFS = {lid: 1, jaw: .15}, AFTER = [{left: HUFFS}, {right: {tip: 6, y: -2}}, {mid: {lid: 1}, right: {tip: 2, y: -3}}, {left: {ear: -.6}, right: {tip: 6, y: -2}}]
//   while he reads on with the tear in his sleeve: the left one nods off over it, and one ear hears the drops and the thorns. The right one smells the blood, and then he watches what creeps out there. [from which picture on, the left one, the right one]; the one in the middle doesn't look up once
const EAR = {ear: -.6}, SINKS = {y: -3}, NODS = {tip: -12, y: -3}, SLEEPS = {tip: -12, y: -2, lid: 1}, UP = {tip: 6, y: -2}, SMELLS = {tip: 2, y: -3}, LOOKS = {look: -1}, LEANS = {look: -1, ...UP}, SHUT = {lid: 1}
//   and before that, as long as the page turns: [for how many pictures, the left one, the right one]
const TURNS = [[3], [5, , UP], [5, , SMELLS], [3, EAR, SMELLS], [4, , UP]]
const MEANWHILE = Object.fromEntries([[4, EAR], [7], [12, , EAR], [16, SINKS, {...UP, ...EAR}], [20, SINKS, SMELLS], [25, SINKS, {...SMELLS, ...EAR}], [28, NODS, SMELLS], [34, NODS, UP], [38, NODS, SMELLS], [43, SLEEPS, SMELLS], [50, SLEEPS, {...SMELLS, ...EAR}], [54, NODS, UP], [59, {...NODS, ...EAR}], [62, NODS], [66, SINKS, SHUT], [69, SINKS], [74, , LOOKS], [79, EAR, LOOKS], [82, , LOOKS],
  [86, , {...LOOKS, ...EAR}], [90, , {...LEANS, ...EAR}], [93, EAR, LEANS], [96, , LEANS], [98, , {...LEANS, ...EAR}], [102, EAR, LEANS], [105, , {...LEANS, ...SHUT}], [108, , LEANS], [110, EAR, LOOKS], [114, , LOOKS], [118, SINKS, LOOKS], [122, SINKS, {...LOOKS, ...EAR}], [126, {...SINKS, ...EAR}, LOOKS], [130, NODS, LOOKS], [132, NODS, LEANS], [137, {...NODS, ...EAR}, LEANS], [140, NODS, LOOKS], [143, NODS, {...LOOKS, ...SHUT}], [146, NODS, LOOKS],
  [147, {...EAR, lid: 0}, {...LOOKS, ear: .6}], [150, {lid: 0}, LOOKS], [153, HUFFS], [157, , SHUT], [160]].map(([i, left, right]) => [i, {left, right}]))
// Has he got the glove on, all of it, and not on its way to becoming the ring?
export const clad = s => !!s.iron && s.iron.off === undefined && !s.iron.crush
// While he holds the page by its corner (turnsLeaf in room-life.js). called: somebody wants him. Then a tail that hasn't struck yet creeps back in, and one that has is out again at once
export function* stings(me, called = () => false) {
  const {s} = me, R = s.armR, b = s.book, digs = (k, more) => { if (RIPS && TEARS[k]) s.torn = TEARS[k]; const dig = RIPS && k >= 2 ? 0 : k; if (clad(s)) s.iron = {lit: .6 + .4 * Math.min(1, Math.max(0, dig < 2 ? dig : 3 - dig)), ...(dig && {dig}), ...(dig && RIPS && {rips: 1}), ...more} }, holds = ([t, e, w, roll]) => { b.turning = t; set(R, e, w, "pinch", {roll}) }, soaks = function* (n) { for (const [k, m] of SOAKS) { digs(k); yield n || m } digs(0) }
  let k = 0, lifted = 0; try {
    s.mid.look = -1; for (const l of LIFTS) { if (called()) return; holds(l); lifted++; yield 2 }
    me.onSound?.("scrapes", .85); for (const [to, n] of RISES) { if (called()) { me.onSound?.("scrapes", 0); for (k -= .2; k > .05; k -= .2) { digs(k); yield 1 } digs(0); return } k = to; digs(k); if (k === .86) me.onSound?.("scrapes", 0); const [look = s.mid.look, more = null] = STIRS[k] || []; s.mid.look = Math.max(look, s.mid.look); s.smart = more; yield n }
    digs(1, {kind: "jerk"}); set(R, [67.4, -52.6], [47, -67.4], "pinch", {roll: 19}); s.smart = {left: {ear: 1}, mid: {shut: 1, wince: .5, jaw: .2}, right: {ear: 1}}; me.onSound?.("stabs", 1); me.onSound?.("wet", .75); me.onFeel?.("tap"); yield 1; digs(1.02, {kind: "jerk"}); yield 2; digs(1.04, {kind: "jerk"}); if (RIPS) me.onSound?.("rends", 1); set(R, [67.4, -52.6], [46.4, -67], "pinch", {roll: 18}); yield 2          // two drops fly out and fall
    for (const [to, n] of OUT) {
      digs(to); if (to === 1.12) holds(LIFTS[2]); if (to === 1.25) s.smart = {left: {ear: .6}, mid: {shut: 1}, right: {ear: .6}}; if (to === 1.5) s.smart = {left: {ear: .3}, mid: {shut: 1}, right: {ear: .3}}
      if (to === 1.86) { s.mid.look = 0; s.smart = {left: HUFFS, right: {ear: -.6}} } if (to === 1.62) { s.mid.look = -1; s.smart = {left: HUFFS}; me.onSound?.("huff", .8); me.run(breath(me), "breath") } yield called() ? 1 : n }
    if (called()) { if (RIPS) digs(0); else me.run(soaks(1), "soaks") } else { let n = 0; for (const wait of soaks()) { s.smart = AFTER[n]; if (n++) s.mid.look = 1; yield wait } }
  } finally { s.smart = null; if (!me.acts.some(a => a.name === "soaks" && !a.over)) digs(0) }
  if (RIPS && s.torn && !called()) me.run((function* () { for (const [n, left, right] of TURNS) { if (called()) break; s.smart = {left, right}; yield n } s.smart = null })(), "stirs")
  for (const [i, l] of LIFTS.slice(0, Math.max(0, lifted - 1)).reverse().entries()) { holds([.23 + .03 * i, ...l.slice(1)]); yield 1 } R.roll = 0
}
function* breath(me) { const {s} = me; try { for (let t = 0; t <= 22; t++) { s.huff = {t, x: NOSE[0], y: NOSE[1]}; yield 1 } } finally { delete s.huff } }
// The whole habit: he reads on until neither of the outer two is up to anything, to the end of that line, and takes the page. As long as it lasts they do nothing of their own, so all of it can be painted beforehand
// sure: it's gone through beforehand, so that nothing of it is painted for the first time while he moves (rehearses in quirks.js). It waits until his other two heads rest, and the right one may be yawning just then: that belongs to it
export function* stung(me, {called: calls = () => false, sure = false} = {}) {
  if (sure) yield* me.yawns()
  let wanted = false; const called = () => wanted ||= calls()          // and that stays so, his magic is still at it when he is long up
  const {s} = me, {left: l, right: r} = s, calm = () => l.tip === -10 && l.y === -4 && l.lid === .5 && r.tip === 8 && r.y === -1 && ![l.ear, l.look, l.jaw, l.poked, r.ear, r.look, r.jaw, r.lid, r.poked, r.up].some(Boolean); let holds = false, n = 0; const frees = () => { if (holds) { holds = me.busy.left = me.busy.right = false; me.run(me.dozing(), "left"); me.run(me.watching(), "right") } }
  while (me.busy.leaf) yield 1; me.stop("mid")
  try {
    do { const line = me.line(); for (;;) { const r = line.next(); if (r.done) break; for (let i = r.value; i > 0; i--) { yield 1; n++; if (called()) return; if (!holds && calm()) { holds = true; me.hush("left", "right") } } } } while (!holds && n < 900)
    if (!holds || !clad(s) || s.armR.what !== "lie" || s.book.none || s.book.edge || s.book.tip != null) return
    me.busy.leaf = true; me.sting = called; try { yield* me.turnsLeaf(s.armR, s.book) } finally { me.busy.leaf = false; me.sting = null }
    s.mid.look = -1; if (!RIPS) for (let i = 0; i < 30 && !called(); i++) yield 1; else {
      const n = 84, meanwhile = i => { s.smart = MEANWHILE[i] || s.smart; if (i === 8 || i === 47) { me.onSound?.("bleeds", i > 8 ? .7 : 1); me.run(drips(me), "drips") } }
      yield* reads(me, n, called, meanwhile); if (!called()) { me.run(mends(me, called), "mends"); yield* reads(me, LASTS + 6, called, i => meanwhile(n + i)) } }          // he reads on, it drips onto the iron. And then his magic mends it, and he doesn't even look
  } finally { me.stop("stirs"); s.smart = null; me.stop("mid"); s.mid.lid = .4; me.run(me.reading(), "mid"); frees(); if (s.torn && !me.acts.some(a => a.name === "mends" && !a.over)) me.run(mends(me, () => true), "mends") }
}
// How it's to be tried by itself, with the glove on
export const plays = {stings: l => { Object.assign(l.s, {wears: true, gone_staff: true, staff: null, iron: {lit: .6}}); return l.run(stung(l), "show") }}
