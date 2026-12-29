// The flock asleep, each one set by hand, point for point: no two alike. 0,0 is the upper edge of what a bat holds on to.
// The body hangs behind that edge and begins below it; the toes come over it from behind. So the wood or the stone runs between foot and body.
import {MAT as M, Sheet} from "./paint.js"
const KEY = {"#": [M.batSkin, 0], "+": [M.batSkin, 3], "-": [M.batSkin, -2], ":": [M.dark, 0], o: [M.bat, 0], O: [M.bat, 4], e: [M.batEar, 0], E: [M.batEar, -2], r: [M.batRim, 0], q: [M.batRim, -1.6], a: [M.batArm, 1.4], f: [M.white, 0], F: [M.claw, -2], l: [M.batArm, .4], T: [M.throat, -.6], w: [M.white, 3], c: [M.batArm, 2], k: [M.batArm, -1]}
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
  // the same two, turned to the left: half, and quite. The back of the head stays where it was. The far ear is narrow, the near one stands out wide behind, the snout goes past the outline
  front3: [7, `
..foofoooooo..
.ofoofooooooo.
oooooooooooooq
oooo:ooooooooq
q:oooo:::ooooq
qloooollloooor
.oooooooooooor
.ooooOooOooooq
.oeeooooeeeooq
.oeeoooeeeeeoq
roeeo:ooeeeeor
roeer..roeeeor
.roor..roEeeor
.ror....roeeor
.ror....rooeor
..r......roor.
..........rr..`],
  small3: [6, `
..foofoooo..
.ofoofooooo.
ooo:oooooooq
q:ooo::ooooq
qloooolloooq
.ooooooooooq
.oeooooeeooq
.oeeoooeeeoq
roeer.oeeeor
.roor.roeeor
.ror...rooor
..r.....rrr.`],
  front4: [8, `
....oooooooo...
..foooooooooo..
.qfooooooooooo.
qoooooooooooooq
::ooool::oooooq
.qqooolllooooor
...qoooooooooq.
...oooooooooor.
..oeeooooeeoor.
.roeeo.ooeeeor.
.roeeo.roeeeoor
.roeor..roeeeor
..ror...rooeeor
..ror....rooeor
...r......roor.
...........rr..`],
  small4: [7, `
...ooooooo...
.fooooooooo..
qfoooooooooo.
::ooo::ooooor
.qqoolloooooq
...qooooooooq
..oeoooeeooor
.roeo.oeeeoor
.roer.roeeeor
..ror..roeeor
..ror...rooor
...r.....rrr.`],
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
// The mouth of a sleeper, hanging head down, in three steps: the lower jaw folds up over his chest, it's black inside, the tongue lies far back in it, and his two fangs stand free. Each: from which row on, and the rows. One from the side doesn't yawn
const YAWN = {
  front: [[-1, "...qqqqqqq...|...:w:::w:..."], [-3, "....OOOOO....|...qqqqqqq...|..q::TTT::q..|..q:w:::w:q..|.ooow:::wooo."], [-4, "...OOOOOOO...|..qqqqqqqqq..|.q:::TTT:::q.|.q::::T::::q.|.q::w:::w::q.|.oo:w:::w:oo."]],
  small: [[-1, "..qqqqqqq..|..:w:::w:.."], [-3, "...OOOOO...|..qqqqqqq..|.q::TTT::q.|.q:w:::w:q.|.oow:::woo."], [-4, "...OOOOO...|..qqqqqqq..|.q::TTT::q.|.q:::T:::q.|.q:w:::w:q.|.oow:::woo."]]}
for (const k in YAWN) YAWN[k] = YAWN[k].map(([y, t]) => [y, t.split("|")])
// How far a head is turned, 0 to 3: a point to the side, half, quite. What hangs there sideways anyway turns half towards you, and with 3 over to the other side
const TURNED = {front: ["front", "front", "front3", "front4"], small: ["small", "small", "small3", "small4"], side: ["side", "side", "front3", "front4"]}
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
  // two of them have no head of their own to turn: the one under its wing draws it in still further, the little one turns its face
  if (turn && !k.head) { const far = Math.abs(turn); body = k.little ? [...body.slice(0, 6), ...facing(body.slice(6), mid, {turn: Math.sign(turn) * Math.min(2, far), ear: 0})] : [...body.slice(0, n - 8), ...body.slice(n - 8 + far)] }
  if (ear && !k.head) body = body.map((r, j) => (j < n - 2 - 2 * Math.abs(ear) ? r : ear < 0 ? (r[0] === "." ? r.slice(1) + "." : r) : r[r.length - 1] === "." ? "." + r.slice(0, -1) : r))
  rows([mid, body], 0, 0, shiver ? (j, n) => { const at = (shiver - .5) / 5 * n; return Math.abs(j - at) < 2 ? (shiver % 2 ? 1 : -1) : 0 } : null); if (k.little && wake > 1) for (const a of [-2, 1]) for (let i = 0; i < 4; i++) s.put(a + i % 2 + 32 + Math.round((sway / 28 + lean) * (8 + deep)), 8 + (i >> 1) + deep + 8, M.eye, 0, 0, 1)          // 2: the little one makes big eyes
  if (!k.head) return s
  const [h, x, hy] = k.head, side = h === "side", way = Math.sign(turn), far = Math.abs(turn), y = hy + (wide > 2 ? 1 : 0), to = TURNED[h][far]; let [m, r] = HEAD[to]; if (far === 1 || ear) r = facing(r, m, {turn: far === 1 ? side ? 1 : way : 0, ear})
  if (yawn && !side) { const [from, t] = YAWN[h][yawn - 1]; r = [...t.slice(0, -from), ...r]; t.slice(-from).forEach((q, i) => { r[i - from] = q }); rows([m, r], x + nod, y + Math.abs(nod) + from) }
  else { if (to !== h && (side ? far > 2 : way > 0)) { m = r[0].length - 1 - m; r = r.map(q => [...q].reverse().join("")) } rows([m, r], x + nod, y + Math.abs(nod)) }
  if (wake > .3 && far < 2) { const e = h === "front" ? [[-4, 4], [2, 4]] : h === "small" ? [[-3, 3], [2, 3]] : [[-3, 4]], dx = Math.round((sway / 28 + (k.lean || 0) + lean) * (y + 4 + deep)); for (const [a, b] of e) for (let j = 0; j < (wake > .7 ? 2 : 1); j++) for (let i = 0; i < 2; i++) s.put(x + nod + a + i + dx + 32, y + Math.abs(nod) + b + j + deep + 8, M.eye, 0, 0, 1) }
  return s
}
// His toes, over the edge: they stay where they are however he swings. A dark point between them and under them: there he presses into it
export function toes(kind) {
  const k = KIND[kind], s = new Sheet(20, 8, 10, 3); for (const x of k.feet) { if (k.little) { s.dot(x, -1, M.batArm, 1); s.dot(x, 0, M.claw, -1.6); s.dot(x, 1, M.dark, 0); continue } for (const d of [-1, 1]) { s.dot(x + d, -1, M.batArm, 1); s.dot(x + d, 0, M.claw, -1.6); s.dot(x + d, 1, M.claw, .6); s.dot(x + d, 2, M.dark, 0) } s.dot(x, -1, M.batArm, 1); s.dot(x, 0, M.dark, 0); s.dot(x, 1, M.dark, 0) } return s
}
