// The picture in the cave for one moment: everything that stands in it, from the back to the front.
import {MAT as M, Sheet, grain, soft} from "./paint.js"
import {cave, carve} from "./cave.js"
import {chair, skull} from "./chair.js"
import {middle, side, arm} from "./naberius.js"
import {DIPS, FLAT, neck, reached, faces, bend, lace} from "./necks.js"
import {trunk, yoke, lap, back, stands} from "./body.js"
import {atShelf} from "./shelf.js"
import {staff, crystal, sides} from "./staff.js"
import {open, closing, shut} from "./book.js"
import {vee, edge, tipped} from "./tome.js"
import {GROUPS, wax, spark} from "./candles.js"
import {burning, still, calm} from "./flames.js"
import {flyer, percher} from "./bat.js"
import {hang, toes} from "./flock.js"
import {letter} from "./letter.js"
import {tear} from "./tear.js"
import {beyond, edges, within} from "./rent.js"
import {MARKS} from "./marks.js"
import {bookcase} from "./room.js"
const GAP = [-94, -125]                                      // the place of the book he takes out
export const W = 248, H = 216, CX = 124, GY = 190, FLOOR = 158
const lerp = (a, b, k) => a + (b - a) * k, q = (v, n) => Math.round(v * n) / n
// Where the flock sleeps. x, y: the upper edge of what each one holds on to; deep: how thick that is; on: the place on the throne (see chair.js), else it's rock or bone (see cave.js).
export const ROOST = [
  {kind: "aside", x: -110, y: 18, lean: -.05, flip: true, pair: 1}, {kind: "short", x: -96, y: 17, lean: -.14, pair: 1}, {kind: "slack", x: -58, y: 21, deep: 4, on: "a", flip: true}, {kind: "front", x: -34, y: 16, deep: 4, on: "l"},
  {kind: "cloak", x: 33, y: 16, deep: 4, on: "r"}, {kind: "short", x: 57, y: 21, deep: 4, on: "b"}, {kind: "tiny", x: 119, y: 26}, {kind: "front", x: 100, y: 20}, {kind: "cling", x: 94, y: 60, deep: 4, flip: true}]
export function build(stage) {
  const c = cave(W, H, {cx: CX, floorY: FLOOR, groundY: GY, room: s => bookcase(s, CX - 80, FLOOR + 3)}); carve(c.rock, c.slab, MARKS.seere.strokes)
  for (const n of ["far", "mid", "rock", "near"]) stage.layer(n, c[n]); return c
}
const pose = o => Object.entries(o).map(([k, v]) => k + (Array.isArray(v) ? v.map(n => q(n, 2)).join("_") : typeof v === "number" ? q(v, 100) : v)).join(",")
// s says how everything stands. See rest() for what there is.
export function draw(stage, s) {
  const put = (key, make, x, y, o) => stage.sprite(stage.part(key, make), x, y, o), t = s.time, lamps = [], X = CX, Y = GY, U = Y - Math.round(s.up || 0)          // U: the same, but it rises with him when he gets up
  // Everything that belongs to him goes through here. ink: how far the dark has climbed up him, thin: how much of it has thinned out again. His eyes are the last to go
  const dark = s.ink || s.thin ? `|${q(s.ink || 0, 9)},${q(s.thin || 0, 6)}` : "", him = (key, make, x, y, o) => { if (heap) { let p = stage.raw.get(key); if (!p) stage.raw.set(key, p = make()); heap.push([p, x - X, y - Y, o && o.flip, o && o.lift]); is += `${key}@${x},${y};`; return p } const p = stage.part(key + dark + (dark ? y - U : ""), () => (dark ? inked(make(), y, s.foot ?? Y, s.head ?? 170, q(s.ink || 0, 9), q(s.thin || 0, 6), s.lids) : make())); stage.sprite(p, x, y, o); return p }
  // rent: the air torn open where he sits, {down, open, hang, own, holds}. holds: he's in there already, then he's put together as one picture and only seen through it; else he's in front of it
  const hole = s.rent && {down: q(s.rent.down ?? 1, 12), open: q(s.rent.open ?? 1, 25)}; let heap = null, is = ""; if (!hole?.open) stage.raw = null; const seam = () => put("seam" + pose({...hole, hang: s.rent.hang || 0}), () => edges({...hole, hang: s.rent.hang || 0}), X, Y)
  stage.start()
  // Nobody stands in the light: it reaches the floor before the chair, and there one sees where his feet always are, scratched into the stone
  if (s.away) { put("feet", feet, X, Y); if (s.lone) lamps.push({x: X + 2, y: Y - 16, z: 30, r: 48, k: .8 * s.lone, own: [6, 7].some(i => s.own?.(i) > .5) ? 1 : 0}) }          // it's the light of the two pairs in front, so it has their colour
  // candles: the ones behind him first
  const groups = GROUPS(CX, GY), own = i => s.own ? s.own(i) : 0, candles = back => groups.forEach((g, i) => {
    const kind = i > 7 ? "arms" : i === 4 || i === 5; if (kind !== back) return
    const mine = own(i), hot = mine > .5, list = g.list.map((c, k) => [...c, k]).sort((a, b) => a[1] - b[1])
    for (const [dx, dy, h, w, k] of list) {
      put(`wax${h},${w},${i * 7 + k}`, () => wax(h, w, i * 7 + k), g.x + dx, g.y + dy, {lift: back === true ? -.4 : 0})
      const f = (s.flames || still)[i][k], at = [g.x + dx + (w % 2 ? 0 : -1), g.y + dy - h - 1], o = {size: f.size, high: f.high, tip: f.tip, torn: f.torn, lick: f.lick, own: hot}, n = Math.floor(grain(Math.floor(t * 9), k * 13 + i) * 6)
      if (f.spark) put(`spark${n},${hot}`, () => spark(n, hot), ...at); else put(`fl${Object.values(o)}`, () => burning(o), ...at)
    }
    const l = (s.glow || calm)[i]; lamps.push({x: g.x + l.x, y: g.y - 20 - l.y, z: g.z * .5 + 9, r: g.r * (1 - .3 * mine), k: g.k * .83 * l.k * (1 - .5 * mine), own: hot ? 1 : 0})          // the light comes from the very flames one sees
  })
  candles(true); for (const b of s.bats) if (b.kind && (!b.on || b.loose)) hanging(b)
  for (const b of s.bats) if (b.under) bat(b)
  if (s.gap) { put("gap", () => { const e = new Sheet(6, 14, 0, 0); for (let i = 0; i < 6; i++) for (let j = 0; j < 14; j++) e.put(i, j, M.dark, 0, 0, i ? -.6 : -2); return e }, X + GAP[0], Y + GAP[1]) }
  if (s.shelf) { const {x = -66, y = -27, ...o} = s.shelf; him("shelf" + pose(o), () => atShelf(o), X + x, Y + y) }
  const staffs = () => { if (s.staff === false) return; const X = CX + (s.staffX ?? -85) + 85; const lit = q(s.staffLit ?? (s.fire > 0 ? 1 : 0), 4), g = s.stone || {}, glow = [0, 1, 2, 3, 4].map(i => g["s" + i] || 0), all = glow.reduce((a, v) => a + v, 0), shine = Math.min(1, all * .32), way = all > .05 ? sides(g.turn || 0).reduce((a, v, i) => a + v * glow[i], 0) / all : 0, o = {lit, ...s.staff, shine: q(shine, 3), sideL: way > .25 && all < 2 ? 0 : 1, sideR: way < -.25 && all < 2 ? 0 : 1}, p = him("staff" + pose(o), () => staff(o), X - 85, Y + 4), [a, b] = p.more.heart
    if (g.k !== 0) { const {up = 0, ...h} = g, c = {k: 1, turn: 0, lit, ...h}; him("stone" + pose(c), () => crystal(c), X - 85 + a, Y + 4 + b - up); const k = Math.max(shine, .4 * lit); if (k > 0) lamps.push({x: X - 85 + a + (all < 2 ? 9 * way : 0), y: Y + 4 + b, z: 14, r: 13 + 7 * k, k: .9 * k, own: 1}) } }
  if (s.staffX == null) staffs()
  const sleep = s.bats.filter(b => b.on && !b.loose), hung = sleep.map(b => b.on).sort().join("") + (s.spring || ""); for (const b of sleep) hanging(b); put("chair" + hung, () => chair(hung), X, Y - 4, {lift: s.chairLift || 0}); for (const b of sleep) holds(b); put("skull", skull, X - 66, Y + 3); candles("arms")
  if (s.seat && !s.seat.front) seat(s.seat)
  if (hole) { const e = {...hole, own: s.rent.own ?? 1, beat: Math.floor(t * 8) % 4}; put("beyond" + pose(e), () => beyond(e), X, Y); if (hole.open > .5) lamps.push({x: X + 43, y: Y - 128, z: 17, r: 26, k: 1.1 * (.94 + .06 * Math.sin(t * 9)), own: 1}); if (s.rent.holds) { heap = []; stage.raw ||= new Map() } else seam() }
  for (const b of s.bats) if (b.back && !b.under) bat(b)
  if (s.tear) { const {x, y, bat: who, ...o} = s.tear, w = who && {...who, x: Math.round(who.x), y: Math.round(who.y), phase: q((who.phase || 0) / 2 / Math.PI % 1, 12) * 2 * Math.PI, fold: q(who.fold || 0, 4), big: q(who.big || .92, 12), gone: q(who.gone || 0, 4)}, e = {...o, down: q(o.down ?? 1, 12), open: q(o.open ?? 1, 10), beat: Math.floor(t * 8) % 4}
    put("tear" + pose(e) + (w ? JSON.stringify(w) : ""), () => tear({...e, bat: w}), X + x, Y + y); if (e.open > .3) lamps.push({x: X + x + 1, y: Y + y + 6, z: 17, r: 19, k: 1.1 * Math.min(1, e.open) * (.94 + .06 * Math.sin(t * 9)), own: e.own ? 1 : 0}) }
  // The book where he left it: on the seat, or on its way there. front: it falls out of the tear, before its edges. And a letter that a bat has laid on it
  function seat({x = -1, y = SEAT, tip, up, letter: l}) { if (up) put(`edge0,0,${up},0,false`, () => edge({lean: up}), X + x, Y + y); else if (tip != null) put(`tipped${tip}`, () => tipped(tip), X + x, Y + y); else put("edge0,0,0,0,true", () => edge({lean: 0, lies: true}), X + x, Y + y); if (l) paper(stage, s, {...l, x: X + l.x, y: Y + l.y}) }
  function hanging(b) { const o = {sway: q(b.sway || 0, 2), nod: q(b.nod || 0, 1), wake: q(b.wake || 0, 2), deep: b.deep || 4, lean: b.lean || 0, breath: b.breath || 0, turn: b.turn || 0, ear: b.ear || 0, shiver: b.shiver || 0, yawn: b.yawn || 0}; put("hang" + b.kind + pose(o), () => hang(b.kind, o), b.x, b.y, {flip: b.flip}); if (!b.on && !b.loose) holds(b) }
  function holds(b) { put("toes" + b.kind, () => toes(b.kind), b.x, b.y, {flip: b.flip}) }
  function bat(b) {
    if (b.kind) return
    if (b.sits) { const o = {look: q(b.look || 0, 1), ear: q(b.ear || 0, 1), mouth: q(b.mouth || 0, 2), blink: b.blink > .5 ? 1 : 0, hunch: q(b.hunch || 0, 3), nod: q(b.nod || 0, 1), happy: b.happy > .5 ? 1 : 0, nick: b.nick || 0}; return put("sit" + pose(o), () => percher(o), b.x, b.y, {flip: b.flip, lift: b.lift || 0}) }
    const o = {phase: q((b.phase || 0) / (2 * Math.PI) % 1, 12) * 2 * Math.PI, fold: q(b.fold || 0, 4), mouth: q(b.mouth || 0, 3), blink: b.blink > .5 ? 1 : 0, look: q(b.look || 0, 1), ear: q(b.ear || 0, 1), wide: b.wide ? 1 : 0, nick: b.nick || 0, grip: b.grip ? 1 : 0, near: q(b.near || 0, 4), big: q(b.big || .92, 25), tilt: q((b.tilt || 0) / 7, 1) * 7}
    put("fly" + pose(o), () => flyer(o), b.x, b.y, {flip: b.flip, down: b.down, lift: b.lift || 0})
  }
  if (s.staffX != null) staffs()
  // his body: the trunk, both sleeves from the neck on, the lapels and the mane over them, his lap
  const br = Math.round(s.breath), chest = Math.round(s.chest || 0); if (!s.away) {
  him("trunk" + br, () => trunk({breath: br}), X + chest, U)
  for (const [a, d, low] of [[s.armL, -1, s.lowL], [s.armR, 1, s.lowR]]) { const o = {elbow: (a || LIE).elbow.map(n => q(n, 1)), wrist: (a || LIE).wrist.map(n => q(n, 1)), b: br - Math.round(low || 0), towards: (a || LIE).what === "lie"}; him("sleeve" + pose(o), () => back(o), X + (d > 0 ? chest : 0), U, {flip: d < 0}) }
  him("yoke" + br, () => yoke({breath: br}), X + chest, U); if (s.lace) him("lace" + s.lace, () => lace(s.lace), X + chest, U - br); { const o = {sag: Math.round(s.sag || 0), tap: s.toe ?? -1, hem: Math.round(s.hem || 0), ...(s.kick && {kick: q(s.kick, 4)})}; if (s.stands != null) him("stands" + s.stands, () => stands({half: s.stands}), X, Y); else him("lap" + pose(o), () => lap(o), X, Y) }
  }
  const arms = (a, d) => { if (!a) return null; const o = {elbow: a.elbow.map(n => q(n, 1)), wrist: a.wrist.map(n => q(n, 1)), what: a.what, tap: a.tap ?? -1, wide: a.wide || 0, half: q(a.half || 0, 50), loose: a.loose || 0, ...(a.holds && {holds: a.holds}), ...(a.roll && {roll: a.roll})}, p = him("arm" + pose(o), () => arm(o), X, U, {flip: d < 0}); return p }
  // the heads: the outer ones behind, the one in the middle over them
  const dips = s.away ? null : s.right?.dip, looks = (h, d) => { const f = DIPS[h.dip].front, e = {dip: h.dip, lid: q(h.lid || 0, 2)}; him("faces" + pose(e), () => faces(e), X + d * f[0], U + f[1] - Math.round(h.br ?? br), {flip: d < 0, lift: d > 0 ? .9 : 0}) }
  const outer = (h, d) => { if (h.dip != null) { const o = {dip: h.dip, br: Math.round(h.br ?? br)}; him("neck" + pose(o), () => neck(o), X, U, {flip: d < 0}); if (DIPS[h.dip].front) looks(h, d); return } const o = {jaw: q(h.jaw || 0, 5), tip: q((h.tip || 0) / 2, 1) * 2, lid: q(h.lid || 0, 2), look: h.look || 0, ear: q(h.ear || 0, 3), low: d > 0 ? .24 : 0, ...(h.tongue && {tongue: h.tongue}), ...(h.over && {flat: 1})}; him("side" + pose(o), () => side(h.over ? {...o, ears: FLAT} : o), X + d * (17 + (h.x || 0)), U - 92 - Math.round(h.br ?? br) + (h.y || 0), {flip: d > 0, lift: d > 0 ? .9 : 0}) }
  if (!s.away) { if (!s.left.over) outer(s.left, -1); outer(s.right, 1); const h = s.mid, o = {jaw: q(h.jaw || 0, 5), tip: q((h.tip || 0) / 2, 1) * 2, lid: q(h.lid || 0, 2), look: q(h.look || 0, 2), down: q(h.down || 0, 3), read: h.read ? 1 : 0, ...(h.paper && {paper: h.paper}), ...(h.ear && {ear: q(h.ear, 2)})}; him("mid" + pose(o), () => middle(o), X + (h.x || 0), U - 84 - Math.round(h.br ?? br) + (h.y || 0)) }
  // the book
  const b = s.book || {none: true}, by = U + (b.y || 0), bite = b.bitten == null ? 0 : b.bitten === b.n ? b.bite : b.bitten === b.n - 1 ? 2 : 0, bit = bite ? `,b${bite}` : ""          // a corner is missing, and it goes with its leaf
  if (b.none && s.seat && !s.away) { arms(s.armL, -1); const a = s.armL; if (a.what === "under") { const o = {elbow: a.elbow.map(n => q(n, 1)), wrist: a.wrist.map(n => q(n, 1)), what: a.what, tap: -1, half: q(a.half || 0, 50), loose: 0}; him("front" + pose(o), () => arm(o).front, X, U, {flip: true}) } }          // his hand, just as the book leaves it: behind it now
  if (b.none || s.away) {} else if (b.one) { const rests = s.armL.what === "rests" || s.armL.what === "slide" || b.lies && s.armL.what === "swing"; if (!rests) arms(s.armL, -1); const k = q(b.k || 0, 6), h = q(b.hot || 0, 1), w = q(b.wide ?? 1, 16); if (b.tip != null) him(`tipped${b.tip}`, () => tipped(b.tip), X + b.x, by); else if (b.edge) him(`edge${k},${h},${b.lean ?? 5},${b.flick || 0},${!!b.lies}`, () => edge({k, hot: h, lean: b.lean ?? 5, flick: b.flick || 0, lies: !!b.lies}), X + b.x, by); else if (dips != null && !DIPS[dips].front) {          // one of his heads has its snout in it: the book, the head, and over the head the leaf
    const h = s.right, o = {dip: dips, jaw: q(h.jaw || 0, 5), lid: q(h.lid || 0, 2), look: h.look || 0, ear: q(h.ear ?? 1, 3)}, [x, y] = DIPS[dips].at, k = DIPS[dips].leaf ? -1 : q(b.turning || 0, 10); him(`veeB${b.n % 4},${k}${bit}`, () => vee(k < 0 ? {n: b.n % 4, part: 1, bite} : {n: b.n % 4, turning: k, bite}), X + b.x, by); him("reached" + pose(o), () => reached(o), X + x, U + y - Math.round(h.br ?? br), {lift: .9}); if (DIPS[dips].leaf) him(`veeL${b.n % 4},${dips}${bit}`, () => vee({n: b.n % 4, part: 2, own: bend(dips), bite}), X + b.x, by)
  } else him(`vee${b.n % 4},${w},${q(b.turning || 0, 10)},${b.lean || 0}${bit}`, () => vee({n: b.n % 4, wide: w, turning: q(b.turning || 0, 10), lean: b.lean || 0, bite}), X + b.x, by); const a = s.armL, o = {elbow: a.elbow.map(n => q(n, 1)), wrist: a.wrist.map(n => q(n, 1)), what: a.what, tap: -1, half: q(a.half || 0, 50), loose: a.loose || 0}; if (a.what === "under" || a.what === "grasp") him("front" + pose(o), () => arm(o).front, X, U, {flip: true}); if (b.edge && h) lamps.push(b.lies ? {x: X + b.x - 24 + 5 * k, y: by + 2, z: 16, r: 15, k: 1.1 * h * Math.min(1, k), own: 1} : {x: X + b.x, y: by - 28, z: 22, r: 16, k: .8 * h * (k / 5), own: 1}); if (rests) arms(s.armL, -1) } else if (b.shut) put("shut", shut, X + (b.x || 0), by); else if (b.k > 0) { const k = q(b.k, 8); put(`closing${b.n % 4},${k}`, () => closing({n: b.n % 4, k}), X + (b.x || 0), by) } else { const k = q(b.turning || 0, 10); put(`open${b.n % 4},${k}`, () => open({n: b.n % 4, turning: k}), X + (b.x || 0), by) }
  if (s.left.over && !s.away) outer(s.left, -1)          // he sleeps on the shoulder of the one in the middle, and his snout hangs over the corner of the book
  const L = s.away || b.one || arms(s.armL, -1), sheetR = s.armR && s.armR.what === "grip" || s.armR && s.armR.what === "take"
  if (!s.away) arms(s.armR, 1)
  if (heap && s.letter?.within) paper(null, s, s.letter, him)
  if (heap && sheetR) { const o = {elbow: s.armR.elbow.map(n => q(n, 1)), wrist: s.armR.wrist.map(n => q(n, 1)), what: s.armR.what, half: q(s.armR.half || 0, 50)}; him("front" + pose(o), () => arm(o).front, X, U) }
  if (heap) { const list = heap; heap = null; const dim = s.rent.dim ?? 1; put(`in${pose(hole)},${dim};${is}`, () => { const e = new Sheet(260, 232, 130, 200); for (const h of list) into(e, ...h); return within(e, {...hole, dim}) }, X, Y); seam() }
  if (s.seat?.front) seat(s.seat)
  for (const b of s.bats) if (!b.back && !b.under) bat(b)
  if (s.letter && !s.letter.broke && !s.letter.within) paper(stage, s, s.letter)
  if (sheetR && !s.away && !s.rent?.holds) { const o = {elbow: s.armR.elbow.map(n => q(n, 1)), wrist: s.armR.wrist.map(n => q(n, 1)), what: s.armR.what, half: q(s.armR.half || 0, 50)}; put("front" + pose(o), () => arm(o).front, X, U) }
  candles(false)
  for (const p of s.bits || []) stage.dot(p.x, p.y, p.m, p.lift || 0, p.w || 1, p.h || p.w || 1)
  const f = s.fire || 0, l = s.letter, flick = .9 + .1 * Math.sin(t * 13) * Math.sin(t * 7.3)
  if (stage.spilled) { stage.spilled = false; return draw(stage, s) }          // no room was left on the sheet of parts, it began anew: so do we
  stage.finish({time: t, floorY: FLOOR, pale: s.pale ?? 1, lamps, shift: s.shift, from: s.from, gone: s.gone,
    fire: f > 0 && l ? [l.x, l.y - 12, 36, f * 1.3 * flick] : null, blaze: f > 0 && l ? [l.x, l.y + 14, 20 + 9 * f, 62 * f * flick + 6] : null,
    book: b.none ? [X - 9, Y - 75, b.glow || 0] : b.shut || b.edge || b.tip != null ? [0, 0, 0] : b.one ? [X + b.x, by - 26, (b.glow ?? 1) * (b.wide ?? 1) * (.9 + .1 * Math.sin(t * 2.3))] : [X, Y - 52, (b.glow ?? 1) * (1 - Math.min(1, b.k || 0)) * (.9 + .1 * Math.sin(t * 2.3))], ring: s.ring, rift: s.rift, rift2: s.rift2})
}
// The marks of his claws in the slab, each toe a scratch with a lighter lower edge. They lie where his feet do, so with him there one doesn't see them
function feet() {
  const s = new Sheet(100, 26, 50, 10); for (const [x, y, toes] of [[-18, 0, [[-12, 1], [-6, 5.4], [3, 6.4], [9, 2.6]]], [27.6, 3, [[-11, 3], [-3, 6.4], [6, 6], [12, 1.4]]]]) for (const [a, b] of toes) for (const [d, m, l] of [[1, M.rock, 3], [0, M.dark, -1]]) s.line([[x + a * .42, y + b * .3 + d], [x + a * .8, y + b * .8 + d], [x + a, y + b + d]], [1, 1.5, 1], m, {flat: true, lift: l})
  return s
}
// The letter; burnt: 0 to 1, how much of it the fire has taken. The edge of the fire stands where the copy stands.
function paper(stage, s, l, him) {          // him: it's in his hand, on the other side of the tear
  const p = letter(l.count || 1), n = Math.round(q(l.burnt || 0, 60) * p.whole), key = `letter${l.count || 1},${q(l.burnt || 0, 60)},${s.fire > 0 ? 1 : 0}`
  const make = () => { const e = new Sheet(60, 50, 30, 25); for (const [x, y, m, lift, nx, ny, rank] of p.dots) { const d = rank - n; if (m === M.wax) { if (d >= 0 || !n) e.put(Math.round(x - p.w / 2 + 30), Math.round(y - p.h / 2 + 25), n && d < 8 ? M.ember : m, nx, ny, n && d < 8 ? 1.4 : lift); continue } if (d < 0 && n) { if (d > -26) e.put(x - p.w / 2 + 30, y - p.h / 2 + 25, M.char, 0, 0, grain(x, y) > .5 ? -.5 : .4); continue } const X = Math.round(x - p.w / 2 + 30), Y = Math.round(y - p.h / 2 + 25); if (n && d < 12) e.put(X, Y, M.ember, 0, 0, d < 5 ? 2 : .5); else if (n && d < 48) e.put(X, Y, M.char, 0, 0, d < 26 ? 1 : 2.4); else e.put(X, Y, m, nx, ny, lift) } return e }
  if (him) him(key, make, l.x, l.y); else stage.sprite(stage.part(key, make), l.x, l.y)
}
export const SEAT = -32                                       // where the seat of his chair is, if something lies on it
export const LIE = {elbow: [60, -55], wrist: [54, -46], what: "lie"}, UNDER = {elbow: [59, -52], wrist: [22, -40], what: "under"}
// How everything stands when nothing is going on.
export function rest(time) {
  const nod = i => { const w = time * (1.1 + .5 * grain(i, 3)) + 9 * grain(i, 1); return Math.sin(w * 2.6) * (Math.sin(w * .7) > -.2 ? 1 : .3) }
  return {time, breath: .8 + .8 * Math.sin(time * 1.1), left: {tip: -12, lid: .5, x: 5, y: -3}, mid: {down: 1, read: 1, lid: .4, look: 0, tip: 0}, right: {tip: 8, lid: 0, x: 3, y: -1}, armL: UNDER, armR: LIE,
    book: {one: true, n: 0, wide: 1, x: -9, y: -49}, bats: ROOST.map((b, i) => ({...b, x: CX + b.x, sleeps: i, nod: nod(i), sway: (b.on ? .9 : 1.4) * Math.sin(time * .9 + (b.pair ? 0 : i * 2)), back: true})), bits: []}
}

// One sheet laid into another, to where it stands in the picture
function into(to, p, x, y, flip, lift = 0) { for (let b = 0; b < p.h; b++) for (let a = 0; a < p.w; a++) { const i = (b * p.w + a) * 4; if (p.data[i + 3]) to.put(Math.round(x) + (flip ? p.ox - a - 1 : a - p.ox) + to.ox, Math.round(y) + b - p.oy + to.oy, p.data[i], (p.data[i + 1] / 127.5 - 1) * (flip ? -1 : 1), p.data[i + 2] / 127.5 - 1, (p.data[i + 3] - 128) / 16 + lift) } }

// The dark climbs up him from the floor, in tongues, and what it has reached is black. Then it thins out from the edges in. Only his eyes stay, until he shuts them
function inked(s, y, foot, high, ink, gone, lids = 0) {
  for (let b = 0; b < s.h; b++) for (let a = 0; a < s.w; a++) {
    const i = (b * s.w + a) * 4; if (!s.data[i + 3]) continue; if (s.data[i] === M.eye) { if (lids && gone) s.data.fill(0, i, i + 4); continue }
    const up = (foot - (y - s.oy + b)) / high, tongue = .16 * (soft(a * .22 + 30, b * .05 + 7) - .5) + .05 * (grain(a, b >> 1) - .5); if (up + tongue < ink * 1.2 - .06) { if (gone && soft(a * .3 + 9, b * .3 + 50) * .8 + .2 * grain(a, b) < gone * 1.1) { s.data.fill(0, i, i + 4); continue } const near = up + tongue > ink * 1.2 - .1 && ink < .99; s.put(a, b, near ? M.pelt : M.dark, 0, 0, near ? 0 : -1) }
  } return s
}
