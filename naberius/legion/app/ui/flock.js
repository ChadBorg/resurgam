// The flock asleep, each one set by hand, point for point: no two alike. 0,0 is the upper edge of what a bat holds on to.
// The body hangs behind that edge and begins below it; the toes come over it from behind. So the wood or the stone runs between foot and body.
import {MAT as M, Sheet} from "./paint.js"
const KEY = {"#": [M.batSkin, 0], "+": [M.batSkin, 3], "-": [M.batSkin, -2], ":": [M.dark, 0], o: [M.bat, 0], O: [M.bat, 4], e: [M.batEar, 0], E: [M.batEar, -2], r: [M.batRim, 0], q: [M.batRim, -1.6], a: [M.batArm, 1.4], f: [M.white, 0], F: [M.claw, -2], l: [M.batArm, .4], t: [M.throat, 1.7], T: [M.throat, .2], u: [M.throat, 3.2], c: [M.batArm, 2], k: [M.batArm, -1]}
const PART = {
  // wings closed in front of him, one over the other
  front: [8, `
.....##...##.....
.....##:::##.....
....a##-:-##q....
....a##-:--#a....
...a###-:#-##a...
...a##--:#-##a...
..a###-#:#--##a..
..a##--#:##-##a..
.a###-##:##--##a.
.a##--##:###-##a.
ca##-##:###--##ac
q+##-##:###--###q
.q##-##:###--##q.
..q#-#:###--#q...`],
  short: [7, `
....##...##....
....##:::##....
...a##-:-##a...
..a###-:#-#a...
..a##--:#-##a..
.a###-#:#--#a..
.a##--#:##-##a.
ca##-##:##--#ac
q###-##:##--##q
.q#--#:##--#q..`],
  // from the side: his back is round, one wing lies along him from the foot to the wrist
  aside: [8, `
......###........
.....####+.......
.....##-##+......
....#a-####q.....
....#a-#####q....
...##a-#####q....
...#a-#######q...
...#a-##-####q...
..##a-##-####q...
..#a-###-####q...
..#a-##-#####q...
..#a-##-####q....
..ca-##-###q.....
....c-####q......`],
  // one wing drawn over his face like a blanket; an ear looks out
  cloak: [8, `
.....##..##......
.....##::##......
....###a###q.....
....##a####q.....
...###a#####q....
...##a######-q...
..q##a#####-#q...
..q#a######-##q..
.q##a#####-###q..
.q#a######-###q..
.q#a#####-#####q.
.#a#####-######+q
.#a####-#######+q
.qa####-######+q.
.qa###-#######+q.
..qa##-######+q..
..oqa#-#####+r...
..oera-####+r....
..oeera###+r.....
..roeera#+r......
...rooerr........
....roor.........
.....rr..........`],
  tiny: [5, `
...##.##...
..+#-:##...
..##-:-#+..
.+#-#:-##..
.+#-#:-##+.
.#ofooofo#.
.qooooooq..
.qo:lo:lq..
.qooooooq..
.qoeooeoq..
.roe:.eor..
.ror...ror.
..r.....r..`],
  // on one foot; the other wing hangs open, he sleeps too deep to notice
  slack: [6, `
....##..........
....##:.........
...a###:........
...a##-#a.......
..a###-##a......
..a##-#-##a.....
.a###-#--##a....
.a##-##---##a...
.a##-##---##a...
.a#--###---##a..
ca#-###----##a..
q##-###-----#a..
.q#-###-----##a.
..q-##-------#a.
...qr#-------#a.
.....rr#r----#a.
.........rr#--#a
...........rr-#a
.............ra.
..............r.`]}
const HEAD = {
  front: [6, `
..oofooofoo..
.ooofooofooo.
qoooooooooooq
qooooo:oooooq
qo:::ooo:::oq
qolllooollloq
qoooooooooooq
qooooOoOooooq
qoeeoooooeeoq
qoeeeoooeeeoq
qoeeeo:oeeeoq
qoEeer.reeEoq
qooEer.reEooq
rooer...reoor
.roor...roor.
.ror.....ror.
..r.......r..`],
  small: [5, `
..ofooofo..
.oofooofoo.
qoooo:ooooq
qo::ooo::oq
qollooolloq
qoooooooooq
qoeeoooeeoq
qoeeeoeeeoq
roeer.reeor
rooer.reoor
.ror...ror.
..r.....r..`],
  side: [8, `
....oooooooo...
..Foooooooooo..
..Fooooooooooo.
.oooooooooooooq
::ooool::oooooq
.ooooolllooooor
..ooooooooooor.
..ooooooooooor.
..oeeooooeeoor.
.roeeo.ooeeeor.
.roeeo.roeeeoor
.roeor..roeeeor
..ror...rooeeor
..ror....rooeor
...r......roor.
...........rr..`]}
const lines = t => t.trim().split("\n")
for (const set of [PART, HEAD]) for (const k in set) set[k][1] = lines(set[k][1])
// what: [body, head or none, where the head sits under the body, how he leans, how many feet and where, wake: where his eyes are]
const KIND = {
  front: {body: "front", head: ["front", 0, 11], feet: [-3, 3]}, short: {body: "short", head: ["small", 0, 8], feet: [-3, 3]}, aside: {body: "aside", head: ["side", -3, 11], feet: [-2, 1]}, cloak: {body: "cloak", feet: [-3, 2]},
  tiny: {body: "tiny", feet: [-2, 2], little: true}, slack: {body: "slack", head: ["small", -1, 11], feet: [-2], lean: .2}, cling: {body: "aside", head: ["side", -3, 11], feet: [-2, 1]}}
// The mouth of a sleeper, hanging head down: his fangs point up to the chin, and the chin goes up over his chest. For each head: from which row and column, and what. The fangs stay where they are
const YAWN = {front: [[0, 5, "TTT"], [-1, 4, "qTTTq|.ttt."], [-3, 4, ".qqq.|qTTTq|qtutq|.tut.|.TTT."]], small: [[0, 4, "TTT"], [-1, 3, "qTTTq|.ttt."], [-3, 3, ".qqq.|qTTTq|qtutq|.tut.|.TTT."]], side: [[1, 3, "TT"], [0, 1, ".qTTq|.fttT"], [-2, 1, ".qqq.|qTTTq|qtutT|.futT|..TT."]]}
for (const k in YAWN) YAWN[k] = YAWN[k].map(([y, x, t]) => [y, x, t.split("|")])
// The head, turned by one or two points: what is on it moves, the outline stays. ear: one ear twitches outwards
function facing(rows, mid, {turn, ear}) {
  const n = rows.length; return rows.map((r, j) => {
    if (turn && !/[eE]/.test(r)) { const a = r.search(/[^.]/), b = r.length - [...r].reverse().join("").search(/[^.]/) - 1; if (b - a > 6) { const face = r.slice(a + 1, b); r = r.slice(0, a + 1) + [...face].map((_, i) => face[i - turn] || "o").join("") + r.slice(b) } else r = turn > 0 ? "." + r.slice(0, -1) : r.slice(1) + "." }
    if (ear && j >= n - 3 - 2 * (Math.abs(ear) - 1)) { const cut = Math.min(r.length, mid), l = r.slice(0, cut), m = r.slice(cut); r = ear < 0 ? l.slice(1) + "." + m : l + "." + m.slice(0, -1) } return r })
}
// sway: how far the lowest point swings, in points. deep: how thick the edge is he hangs behind. breath: 0 to 3, how full he is; shiver: 1 to 5, where on him it is just now
export function hang(kind, {sway = 0, nod = 0, wake = 0, deep = 3, lean = 0, breath = 0, turn = 0, ear = 0, shiver = 0, yawn = 0} = {}) {
  const k = KIND[kind], s = new Sheet(64, 52, 32, 8), rows = ([mid, r], x, y, more) => r.forEach((q, j) => { const Y = y + j, dx = Math.round((sway / 28 + (k.lean || 0) + lean) * (Y + deep)) + (more ? more(j, r.length) : 0); [...q].forEach((c, i) => { const m = KEY[c]; if (m) s.put(x + i - mid + dx + 32, Y + deep + 8, m[0], 0, 0, m[1]) }) })
  let [mid, body] = PART[k.body]; const n = body.length, wide = Math.min(breath, k.little ? 1 : 3)
  if (wide) body = body.map((r, j) => { const d = Math.abs(j - n * (k.head ? .55 : .42)); if (d > .6 + wide * n * .085) return r; const l = r.slice(0, mid), m = r.slice(mid); return (l[0] === "." ? l.slice(1) + (l[mid - 1] === "." ? "#" : l[mid - 1]) : l) + (m[m.length - 1] === "." && kind !== "slack" ? m[0] + m.slice(0, -1) : m) })
  if (ear && !k.head) body = body.map((r, j) => (j < n - 2 - 2 * Math.abs(ear) ? r : ear < 0 ? (r[0] === "." ? r.slice(1) + "." : r) : r[r.length - 1] === "." ? "." + r.slice(0, -1) : r))
  rows([mid, body], 0, 0, shiver ? (j, n) => { const at = (shiver - .5) / 5 * n; return Math.abs(j - at) < 2 ? (shiver % 2 ? 1 : -1) : 0 } : null); if (!k.head) return s
  const [h, hx, hy] = k.head, side = h === "side", way = Math.sign(turn), x = hx + (Math.abs(turn) > 1 && !side ? way : 0), y = hy + (wide > 2 ? 1 : 0), [m, r] = HEAD[h]; rows([m, turn || ear ? facing(r, m, {turn: way, ear}) : r], x + nod, y + Math.abs(nod))
  if (yawn) { const [b, a, t] = YAWN[h][yawn - 1]; rows([m, t], x + nod + a + (side ? 0 : way), y + Math.abs(nod) + b) }
  if (wake > .3) { const e = h === "front" ? [[-4, 4], [2, 4]] : h === "small" ? [[-3, 3], [2, 3]] : [[-3, 4]], dx = Math.round((sway / 28 + (k.lean || 0) + lean) * (y + 4 + deep)); for (const [a, b] of e) for (let j = 0; j < (wake > .7 ? 2 : 1); j++) for (let i = 0; i < 2; i++) s.put(x + nod + a + i + dx + 32, y + Math.abs(nod) + b + j + deep + 8, M.eye, 0, 0, 1) }
  return s
}
// His toes, over the edge: they stay where they are however he swings. A dark point between them and under them: there he presses into it
export function toes(kind) {
  const k = KIND[kind], s = new Sheet(20, 8, 10, 3); for (const x of k.feet) { if (k.little) { s.dot(x, -1, M.batArm, 1); s.dot(x, 0, M.claw, -1.6); s.dot(x, 1, M.dark, 0); continue } for (const d of [-1, 1]) { s.dot(x + d, -1, M.batArm, 1); s.dot(x + d, 0, M.claw, -1.6); s.dot(x + d, 1, M.claw, .6); s.dot(x + d, 2, M.dark, 0) } s.dot(x, -1, M.batArm, 1); s.dot(x, 0, M.dark, 0); s.dot(x, 1, M.dark, 0) } return s
}
