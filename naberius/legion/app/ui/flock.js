// The flock asleep, each one set by hand, point for point: no two alike. 0,0 is the upper edge of what a bat holds on to.
// The body hangs behind that edge and begins below it; the toes come over it from behind. So the wood or the stone runs between foot and body.
import {MAT as M, Sheet} from "./paint.js"
const KEY = {"#": [M.batSkin, 0], "+": [M.batSkin, 3], "-": [M.batSkin, -2], ":": [M.dark, 0], o: [M.bat, 0], O: [M.bat, 4], e: [M.batEar, 0], E: [M.batEar, -2], r: [M.batRim, 0], q: [M.batRim, -1.6], a: [M.batArm, 1.4], f: [M.white, 0], F: [M.claw, -2], l: [M.batArm, .4], c: [M.batArm, 2], k: [M.batArm, -1]}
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
// sway: how far the lowest point swings, in points. deep: how thick the edge is he hangs behind
export function hang(kind, {sway = 0, nod = 0, wake = 0, deep = 3, lean = 0} = {}) {
  const k = KIND[kind], s = new Sheet(64, 52, 32, 8), rows = ([mid, r], x, y) => r.forEach((q, j) => { const Y = y + j, dx = Math.round((sway / 28 + (k.lean || 0) + lean) * (Y + deep)); [...q].forEach((c, i) => { const m = KEY[c]; if (m) s.put(x + i - mid + dx + 32, Y + deep + 8, m[0], 0, 0, m[1]) }) })
  rows(PART[k.body], 0, 0); if (!k.head) return s; const [h, x, y] = k.head; rows(HEAD[h], x + nod, y + Math.abs(nod))
  if (wake > .3) { const e = h === "front" ? [[-4, 4], [2, 4]] : h === "small" ? [[-3, 3], [2, 3]] : [[-3, 4]], dx = Math.round((sway / 28 + (k.lean || 0) + lean) * (y + 4 + deep)); for (const [a, b] of e) for (let j = 0; j < (wake > .7 ? 2 : 1); j++) for (let i = 0; i < 2; i++) s.put(x + nod + a + i + dx + 32, y + Math.abs(nod) + b + j + deep + 8, M.eye, 0, 0, 1) }
  return s
}
// His toes, over the edge: they stay where they are however he swings. A dark point between them and under them: there he presses into it
export function toes(kind) {
  const k = KIND[kind], s = new Sheet(20, 8, 10, 3); for (const x of k.feet) { if (k.little) { s.dot(x, -1, M.batArm, 1); s.dot(x, 0, M.claw, -1.6); s.dot(x, 1, M.dark, 0); continue } for (const d of [-1, 1]) { s.dot(x + d, -1, M.batArm, 1); s.dot(x + d, 0, M.claw, -1.6); s.dot(x + d, 1, M.claw, .6); s.dot(x + d, 2, M.dark, 0) } s.dot(x, -1, M.batArm, 1); s.dot(x, 0, M.dark, 0); s.dot(x, 1, M.dark, 0) } return s
}
