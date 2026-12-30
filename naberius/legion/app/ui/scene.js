// The picture in the cave for one moment: everything that stands in it, from the back to the front.
import {nearer, MAT as M, Sheet, grain, soft} from "./paint.js"
import {cave, carve} from "./cave.js"
import {chair, skull} from "./chair.js"
import {middle, quarter, side, arm, ringAt} from "./naberius.js"
import {DIPS, FLAT, neck, reached, faces, bend, lace} from "./necks.js"
import {trunk, yoke, lap, back} from "./body.js"
import {atShelf, kept} from "./shelf.js"
import {walker, PLAIN, drags} from "./walker.js"
import {figure, sleeved, standing, rolls} from "./stand.js"
import {sworn, hooked, bow, fist, touch, middle as gripped, point, turned, GEM} from "./sword.js"
import {elbow as bends, sleeve as oneSleeve} from "./sleeve.js"
import {seal, runner, holds as grasped, grown, poured, column} from "./dark.js"
import {staff, crystal, sides} from "./staff.js"
import {beast, ring, spot, lash} from "./beast.js"
import {held as armed, alone} from "./held.js"
import {flash, glare, pool, soul} from "./gore.js"
import {loose} from "./long.js"
import {open, closing, shut} from "./book.js"
import {vee, edge, tipped, carried, lifted, girdled, shaded, bitten} from "./tome.js"
import {GROUPS, waxes, shadows, spark} from "./candles.js"
import {burning, still, calm} from "./flames.js"
import {wetted} from "./drip.js"
import {flyer, percher} from "./bat.js"
import {hang, toes} from "./flock.js"
import {letter} from "./letter.js"
import {victim, arms as large, stones, LIT} from "./victim.js"
import {chop, sleeves as chopping} from "./chop.js"
import {shade, apart} from "./shade.js"
import {torn, hauls} from "./torn.js"
import {tear} from "./tear.js"
import {beyond, edges, within} from "./rent.js"
import {MARKS} from "./marks.js"
import {bookcase, NICHE, AT} from "./room.js"
import {huff} from "./gauntlet.js"
import {before} from "./floor.js"
import {prey, grips, cage} from "./prey.js"
import * as Pest from "./pest.js"
const GAP = [AT - 18, -73]                                   // the place of the book he takes out
export const W = 248, H = 216, CX = 124, GY = 190, FLOOR = 158
const lerp = (a, b, k) => a + (b - a) * k, q = (v, n) => Math.round(v * n) / n
const joint = w => bends([41, -75.6], w, false, 28, 21)          // where the elbow has to be for this wrist: the arms with `whole` don't pose it, it's worked out
const bent = a => (a.whole === "own" ? a.elbow : joint(a.wrist.map(n => q(n, 1))))          // whole "own": the elbow stays where the pose has it, only the sleeve is one
// Where the flock sleeps. x, y: the upper edge of what each one holds on to; deep: how thick that is; on: the place on the throne (see chair.js), else it's rock or bone (see cave.js).
export const ROOST = [
  {kind: "aside", x: -110, y: 18, lean: -.05, flip: true, pair: 1}, {kind: "short", x: -96, y: 17, lean: -.14, pair: 1}, {kind: "slack", x: -58, y: 21, deep: 4, on: "a", flip: true}, {kind: "front", x: -34, y: 16, deep: 4, on: "l"},
  {kind: "cloak", x: 33, y: 16, deep: 4, on: "r"}, {kind: "short", x: 57, y: 21, deep: 4, on: "b"}, {kind: "tiny", x: 119, y: 26}, {kind: "front", x: 100, y: 20}, {kind: "cling", x: 94, y: 60, deep: 4, flip: true}]
export function build(stage) {
  const c = cave(W, H, {cx: CX, floorY: FLOOR, groundY: GY, room: s => bookcase(s, CX + AT, FLOOR + 3)}); carve(c.rock, c.slab, MARKS.seere.strokes); shadows(c.rock, CX, GY)
  for (const n of ["far", "mid", "rock", "near"]) stage.layer(n, c[n]); return c
}
// A head on its way from one side to the other is narrower for a moment: the same picture, only so much of its breadth
const slim = (p, k) => { const w = Math.max(1, Math.round(p.w * k)), data = new Uint8Array(w * p.h * 4), ox = Math.round(p.ox * k); for (let y = 0; y < p.h; y++) for (let x = 0; x < w; x++) { const a = Math.min(p.w - 1, Math.floor((x - ox + .5) / k + p.ox)), i = (y * p.w + Math.max(0, a)) * 4; data.set(p.data.subarray(i, i + 4), (y * w + x) * 4) } return {w, h: p.h, ox, oy: p.oy, data, more: p.more} }
const falls = a => a.what === "case" && a.wrist[1] - a.elbow[1] > 4          // the arm hangs by its own weight
const pose = o => Object.entries(o).map(([k, v]) => k + (Array.isArray(v) ? v.map(n => q(n, 2)).join("_") : typeof v === "number" ? q(v, 100) : v)).join(",")
const even = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" ? q(v, 100) : v]))          // the numbers as pose() writes them: one name, one picture
// s says how everything stands. See rest() for what there is.
export function draw(stage, s) {
  const how = s.stance && standing(s.stance), put = (key, make, x, y, o, once) => stage.sprite(stage.part(key, make, once), x, y, o), t = s.time, lamps = [], hush = s.hush || 0, X = CX, Y = GY, [aside, sinks] = how?.chest.map(Math.round) || [0, 0], {tilt: dips0, out: outs0, roll = 0} = how || {tilt: [0, 0], out: [0, 0]}, leant = (x, y) => rolls(roll)(x, y - 24).map((v, i) => Math.round(v - [x, y - 24][i])), tilt = [-41, 41].map((x, i) => Math.round(dips0[i]) + leant(x, -78)[1]), out = [-41, 41].map((x, i) => Math.round(outs0[i]) + leant(x, -78)[0]), A = X + aside, U = Y - Math.round(s.up || 0) + sinks          // U: the same, but it rises with him when he gets up
  // Everything that belongs to him goes through here. grown: how far the dark has climbed up him, poured: how far he's been pulled through the seal. Then he's put together as one picture first, and the dark is laid on that
  const whole = s.grown > 0 || s.poured != null, heap = []
  // rent: the air torn open where he sits, {down, open, hang, own, holds}. holds: he's in there already, then he's put together as one picture and only seen through it; else he's in front of it
  const hole = s.rent && {down: q(s.rent.down ?? 1, 12), open: q(s.rent.open ?? 1, 25)}; let inside = null, is = ""; if (!whole) stage.one = null; const seam = () => put("seam" + pose({...hole, hang: s.rent.hang || 0}), () => edges({...hole, hang: s.rent.hang || 0}), X, Y)
  const dusk = s.dusk ? make => () => { const p = make(), d = p?.data; if (d) for (let i = 0; i < d.length; i += 4) { const less = d[i] === M.eye ? 30 : d[i] === M.rim || d[i] === M.batRim ? 44 : 0; if (less) d[i + 3] = Math.max(1, d[i + 3] - Math.round(less * s.dusk)) } return p } : make => make, dim = s.dusk ? "dim" + s.dusk : ""          // while something else is to be seen, his eyes burn half as bright and the pale line round him and his chair goes down with the light
  // near: {z, x, y}: he stands somewhere else. z times as large, measured from where he stands, and x to the right and y further down
  const comes = s.near && {z: q(s.near.z || 1, 24), x: Math.round(s.near.x || 0), y: Math.round(s.near.y || 0)}, close = (key, make, x, y) => comes ? [`near${comes.z}` + key, () => nearer(comes.z, make), Math.round(X + (x - X) * comes.z) + comes.x, Math.round(Y + (y - Y) * comes.z) + comes.y] : [key, make, x, y]
  const him = (key, make, x, y, o, once) => { if (dim) { key = dim + key; make = dusk(make) } [key, make, x, y] = close(key, make, x, y); if (!whole && !inside) { const p = stage.part(key, make, once); stage.sprite(p, x, y, o); return p } const p = stage.drawn(key, make, once); (inside || heap).push([p, x - X, y - Y, o && o.flip, o && o.lift]); is += `${key}@${x},${y};`; return p }
  // The shadow of his large sleeves on what lies behind them: that's how one tells them from his coat and from the velvet
  const casts = (key, make, x, y) => { const p = s.victim?.paint; if (!p?.shade || whole || inside) return; const at = (p.x || 0) + (comes ? comes.x : 0); put("falls" + p.shade + key + p.arms, () => shade(p.sleeves(), stage.drawn(key, make), x - at, y, p.shade), at, 0, {}, true) }
  const him_all = (foot, high) => {
    if (!heap.length) return; if (!stage.one || stage.one.is !== is) { const e = new Sheet(260, 216, 130, 190); for (const h of heap) into(e, ...h); stage.one = {is, e, less: e.trimmed(), id: stage.ones = (stage.ones || 0) + 1} } heap.length = 0; is = ""
    const id = stage.one.id, g = q(s.grown ?? 1, 24), k = s.poured == null ? -1 : q(s.poured, 12), e = k < 0 ? stage.one.less : stage.one.e, copy = () => Object.assign(new Sheet(e.w, e.h, e.ox, e.oy), {data: e.data.slice()}); put(`all${id},${g},${s.flame || 0},${k}`, () => { const d = grown(copy(), 0, foot, high, s.poured == null ? g : 1, s.flame || 0); return k < 0 ? d : poured(d, k, foot, high, s.goer ? s.goer.x : 0) }, X, Y, {}, true)
  }
  stage.start()
  // Nobody stands in the light: it reaches the floor before the chair, and there one sees where his feet always are, scratched into the stone
  if (s.away) { put("feet", feet, X, Y); if (s.lone) lamps.push({x: X + 2, y: Y - 16, z: 30, r: 48, k: .8 * s.lone, own: [6, 7].some(i => s.own?.(i) > .5) ? 1 : 0}) }          // it's the light of the two pairs in front, so it has their colour
  for (const {x = 0, y = -3, ...o} of s.seals || []) { const e = {...o, k: q(o.k ?? 1, 24), heat: q(o.heat ?? 1, 8)}, lit = Math.min(1, e.k) * e.heat; put("seal" + pose(e), () => seal(e), X + x, Y + y); if (lit > .1) lamps.push({x: X + x, y: Y + y + 1, z: before(y) ? 34 : -34, r: -.8 * (o.rx || 95), k: .5 * lit, own: 1}) }
  // candles: the ones behind him first
  const groups = GROUPS(CX, GY), own = i => s.own ? s.own(i) : 0, candles = back => groups.forEach((g, i) => {
    const kind = i > 7 ? "arms" : i === 1 && s.through ? true : i === 4 || i === 5 ? "floor" : (i === 2 || i === 3) && !!(s.goer || s.shelf || s.stood || s.pest || s.act || s.victim) && s.goer?.tends !== i; if (kind !== back) return          // whoever walks or flies through the cave is before the ledges, and so before their candles as well. Only when he has his hand at one, it burns before his hand
    const mine = own(i), hot = mine > .5, list = g.list.map(([a, b, h, w], k) => [a, b, h, w, k]).sort((a, b) => a[1] - b[1])
    const gy = g.y - (i === 8 ? s.hop || 0 : 0); put(`waxes,all,${i * 7}`, () => waxes(i), g.x, gy); if (s.drips) wetted(stage, s.drips, i, g.x, gy)          // all the wax of a group is one picture: it has grown together. And what runs over it just now, see drip.js
    for (const [dx, dy, h, w, k] of list) {
      const f = (s.flames || still)[i][k], at = [g.x + dx + (w % 2 ? 0 : -1), gy + dy - h - 1], o = {size: f.size, high: f.high, tip: f.tip, torn: f.torn, lick: f.lick, own: hot, form: f.form}, n = Math.floor(grain(Math.floor(t * 9), k * 13 + i) * 6)
      if (f.out) continue; if (f.spark) put(`spark${n},${hot}`, () => spark(n, hot), ...at); else put(`fl${Object.values(o)}`, () => burning(o), ...at)
    }
    const l = (s.glow || calm)[i]; lamps.push({x: g.x + l.x, y: g.y - 20 - l.y, z: g.z * .5 + 9, r: (i > 1 && i < 6 && (s.goer || s.shelf) ? -1 : 1) * g.r * (1 - .3 * mine), k: g.k * .83 * l.k * (1 - .5 * mine) * (1 - .62 * hush) * (1 - .8 * (s.duck || 0)), own: hot ? 1 : 0, wax: 1})          // the light comes from the very flames one sees. r below 0: he stands right before these, see light.js
  })
  if (s.victim?.wall) { put("stones", stones, 0, 0); lamps.push({x: LIT[0], y: LIT[1], z: 8, r: 40, k: 2.6 * s.victim.wall, own: 0}) }          // behind his far hand the wall is lit
  if (s.glove?.hot && s.armL && !s.glove.grow) { const [x, y] = s.armL.wrist; lamps.push({x: X - x, y: U + y - 28, z: 26, r: 26, k: .7 * s.glove.hot, own: 1}) }          // the case round his hand is open and glows inside
  candles(true); for (const b of s.bats) if (b.kind && (!b.on || b.loose) && !s.flash) hanging(b)
  for (const b of s.bats) if (b.under) bat(b)
  if (s.gap) { put("gap", () => { const e = new Sheet(3, 11, 0, 0); for (let i = 0; i < 3; i++) for (let j = 0; j < 11; j++) e.put(i, j, M.dark, 0, 0, i ? -.6 : -2); return e }, X + GAP[0], Y + GAP[1]) }
  if (s.kept) { const {out = 0, lit = 0} = s.kept, o = {out: q(out, 5), lit}; put("kept" + pose(o), () => kept(o), X + AT + NICHE.x, FLOOR + 3 + NICHE.y) }          // his own book, in its place or on the way
  if (s.shelf) { const {x = -58, y = -27} = s.shelf; him(...shelved(s), X + x, Y + y) }
  if (s.column) { const {x = 0, y = 0, ...o} = s.column; put("column" + pose(o), () => column(o), X + x, Y + y) }
  const fore = s.goer && before(s.goer.y); if (s.goer && !fore) goer(s.goer); if (s.held) held(s.held)          // fore: he has come round his chair and is before it, and before everything that belongs to it
  him_all(-27, 134); candles("floor")          // the small ones beside the arms of the chair stand nearer to us than he does behind it
  const staffs = () => { if (s.staff === false || s.gone_staff) return; const X = CX + (s.staffX ?? -85) + 85, F = Y + (s.staffY ?? 4); const lit = q(s.staffLit ?? (s.fire > 0 ? 1 : 0), 4), g = s.stone || {}, glow = [0, 1, 2, 3, 4].map(i => g["s" + i] || 0), all = glow.reduce((a, v) => a + v, 0), shine = Math.min(1, all * .32), way = all > .05 ? sides(g.turn || 0).reduce((a, v, i) => a + v * glow[i], 0) / all : 0, o = {lit, ...s.staff, shine: q(shine, 3), sideL: way > .25 && all < 2 ? 0 : 1, sideR: way < -.25 && all < 2 ? 0 : 1}, p = him("staff" + pose(o), () => staff(o), X - 85, F), [a, b] = p.more.heart
    if (g.k !== 0) { const {up = 0, ...h} = g, c = even({k: 1, turn: 0, lit, ...h}); him("stone" + pose(c), () => crystal(c), X - 85 + a, F + b - up); const k = Math.max(shine, .4 * lit); if (k > 0 && s.poured == null) lamps.push({x: X - 85 + a + (all < 2 ? 9 * way : 0), y: F + b, z: 14, r: 13 + 7 * k, k: .9 * k, own: 1}) } }
  if (s.staffX == null) staffs()
  for (const [i, r] of (s.runs || []).entries()) if (r.k > .06) { const o = {...r, k: q(r.k ?? 1, 24)}; put("run" + i + JSON.stringify(o), () => runner(o), X, Y) }          // the room's shadows lie on the floor: whatever stands on it stands over them
  const sleep = s.bats.filter(b => b.on && !b.loose), hung = sleep.map(b => b.on).sort().join("") + (s.spring || ""); for (const b of sleep) if (!s.flash) hanging(b); put(dim + "chair" + hung, dusk(() => chair(hung)), X, Y - 4, {lift: s.chairLift || 0}); casts(dim + "chair" + hung, dusk(() => chair(hung)), X, Y - 4); for (const b of sleep) holds(b); put("skull", skull, X - 66, Y + 3 - (s.hop || 0)); candles("arms"); if (fore) goer(s.goer)
  if (s.seat && !s.seat.front) seat(s.seat)
  if (hole) { const e = {...hole, own: s.rent.own ?? 1, beat: Math.floor(t * 8) % 4}; put("beyond" + pose(e), () => beyond(e), X, Y); if (hole.open > .5) lamps.push({x: X + 43, y: Y - 128, z: 17, r: 26, k: 1.1 * (.94 + .06 * Math.sin(t * 9)), own: 1}); if (s.rent.holds) inside = []; else seam() }
  for (const b of s.bats) if (b.back && !b.under) bat(b)
  if (s.tear) { const {x, y, bat: who, ...o} = s.tear, w = who && {...who, x: Math.round(who.x), y: Math.round(who.y), phase: q((who.phase || 0) / 2 / Math.PI % 1, 12) * 2 * Math.PI, fold: q(who.fold || 0, 4), big: q(who.big || .92, 12), gone: q(who.gone || 0, 4)}, e = {...o, down: q(o.down ?? 1, 12), open: q(o.open ?? 1, 10), beat: Math.floor(t * 8) % 4}
    put("tear" + pose(e) + (w ? JSON.stringify(w) : ""), () => tear({...e, bat: w}), X + x, Y + y); if (e.open > .3) lamps.push({x: X + x + 1, y: Y + y + 6, z: 17, r: 19, k: 1.1 * Math.min(1, e.open) * (.94 + .06 * Math.sin(t * 9)), own: e.own ? 1 : 0}) }
  // What he has between his claws at the candles: a drop of wax that's still hot, or a little fire. x, y: from the ground before his chair
  function held({x, y, burns, tip = 0}) { if (!burns) { stage.dot(X + x, Y + y, M.flame, -.4, 3, 3); return stage.dot(X + x, Y + y, M.flame, .8, 1, 2) } put("held" + burns + tip, () => burning({size: 1, high: burns, tip}), X + x, Y + y); lamps.push({x: X + x, y: Y + y - 3, z: 14, r: 12, k: .7}) }
  // He himself on his feet, back there, and the ring on his hand: always the same hand, so it's the one ahead when he goes to the left, and the one on our side when he goes to the right
  function goer(g) { const {x, y = -27, flip} = g, [key, make] = walks(s); over(g, key, make); const p = him(key, make, X + x, Y + y, {flip}), at = s.band && p.more?.[flip ? "near" : "ahead"]; if (!at) return; const l = q(s.band.lit || 0, 3), a = X + x + (flip ? -1 : 1) * at[0], b = Y + y + at[1]; him("spark" + l, () => spot(l), a, b, {}); lamps.push({x: a, y: b, z: before(y) ? 9 : -9, r: 5 + 11 * l, k: .25 + .6 * l, own: 1}); if (s.lash) put(`lash${s.lash.n},${s.lash.k},${Math.round(b)}`, () => lash({...s.lash, long: Y + y + 6 - b}), a, b, {}, true) }
  // Before his chair he walks over the skull. at: where it stands, from him, as his picture is drawn. on: so far his coat is over it. When he stands beside it and only the hem swings, nothing hangs down
  function over({x, y, flip, size = 1, t, set}, key, make) { if (!before(y)) return; const at = Math.round(flip ? x + 66 : -66 - x), hem = (whole ? stage.drawn(key, make) : stage.part(key, make)).more?.hem, on = hem && Math.min(at + 9 - hem[0], hem[1] - at + 9); if (hem && on > (t == null && !set ? 3 : -4)) him("drags" + at + "," + hem, () => drags(at, 9, hem, size), X + x, Y + y, {flip}, true) }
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
  // the long gun, once he has put it down beside him. x, y: the corner of its cylinder. near: it's still in his hand's way, then it's before him
  const stood = near => { const g = s.stood; if (!g || !!g.near !== near) return; const {x, y, near: n, ...o} = g, e = {...even(o), aim: q(o.aim, 1), lit: q(o.lit || 0, 5), shine: -2.6 + 4 * q(hush, 2)}; him("stood" + pose(e), () => alone(e), X + Math.round(x), Y + Math.round(y), {flip: true}); if (e.lit > .5) lamps.push({x: X + x, y: Y + y, z: 12, r: 14, k: .5 * e.lit, own: 1}) }; stood(false)
  // the light of the shot stands behind him, so his heads are black before it
  const blast = s.prey && (s.shot || []).find(f => f.what === "flash" && f.n !== 1); if (blast) put("glare" + blast.n, () => glare(blast.n > 0), X + Math.round(s.prey.x), Y + Math.round(s.prey.y), {lift: blast.n ? 0 : 2})
  if (s.wall) lamps.push(s.wall)          // light on the wall behind his gun, or it's black on black
  if (s.pest?.is === "struck") { const x = X + Math.round(s.pest.x), y = Y + Math.round(s.pest.y); put("pestglow", Pest.glow, x, y); lamps.push({x: x - 34, y: y + 4, z: 40, r: 62, k: 1.5}) }          // the shot lights the one it hits
  if (s.pest?.is === "dares" || s.pest?.is === "mounts") lamps.push({x: X + Math.round(s.pest.x) - 20, y: Y + Math.round(s.pest.y) - 20, z: 40, r: 60, k: 1.1})
  // his body: the trunk, both sleeves from the neck on, the lapels and the mane over them, his lap
  const worn = s.glove && (({lit = .05, lit2 = .75, dig = 0, sap, open, out, shift, ...rest}) => { const o = {flip: true, lit: q(lit, 5), lit2: q(lit2, 5), dig: q(dig, 6), ...(sap !== undefined && {sap: q(sap, 24)}), ...(open && {open: open.map(v => q(v, 2))}), ...(out && {out: q(out, 6)}), ...(shift && {shift: q(shift, 3)}), ...rest}, name = pose(o); return {...o, toString: () => name} })(s.glove), glove = a => (worn && a === s.armL ? {worn} : {})          // the gauntlet sits on the hand that wore the ring
  const br = Math.round(s.breath), chest = Math.round(s.chest || 0), sway = (s.stands != null ? chest : 0) + aside, up = s.stands != null && !s.away          // on his feet: a body of its own
  // His arm in one sleeve. front: only its forearm, once more over his lap, for a hand that lies under a book
  const one = (a, d, low, front) => { const w = a.wrist.map(n => q(n, 1)), e = bent(a).map((n, i) => (a.whole === "own" ? q(n, 1) : n)), own = a.whole === "own", S = [41, -75.6 - (own ? br - Math.round(low || 0) : 0)]; him(`whole${front ? "front" : ""}${w},${e},${S[1]}`, () => { const t = new Sheet(170, 150, 50, 110); oneSleeve(t, S, e, w, false, own ? 9.5 : undefined); if (own) apart(t, S, e, w, .9)
    if (front) { const l = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, u = [(w[0] - e[0]) / l, (w[1] - e[1]) / l]; for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if ((x - t.ox + .5 - e[0]) * u[0] + (y - t.oy + .5 - e[1]) * u[1] < 9) t.data.fill(0, (y * t.w + x) * 4, (y * t.w + x) * 4 + 4) }
    return t }, X, U, {flip: d < 0}) }
  if (up) {
    if (s.armR.what === "back" && !s.armR.before) { const {elbow, wrist} = s.armR, b = s.book, x = A + out[1], y = U + tilt[1], w = {elbow: elbow.map(n => q(n, 1)), wrist: wrist.map(n => q(n, 1))}; if (!b.hung) him(`carried${q(b.k ?? 1, 8)},${b.lean ?? -2}`, () => carried({k: q(b.k ?? 1, 8), lean: b.lean ?? -2}), x + b.x, y + b.y); if (!s.armR.hid) him("arm" + pose(w) + (s.armR.hand || "") + (s.armR.roll || 0), () => arm({...w, what: s.armR.hand || "case", roll: s.armR.roll || 0, way: [w.wrist[0] - w.elbow[0], w.wrist[1] - w.elbow[1]]}), x, y); him("tucked" + pose(w), () => sleeved({...w, kind: "tuck", part: "fore"}), x, y) }          // his hand on his back, and the book in it: behind him
    const o = {breath: br, hem: Math.round(s.hem || 0), drop: s.armR.what === "case" ? 2 : 0, bend: q(s.stands, 8), sway: chest, tails: q(s.tails || 0, 8), ...(s.stance && {stance: s.stance})}; const f = him("figure" + pose(o), () => figure(o), X, Y); if (s.book?.hung) { const b = s.book, x = Math.round(A + b.x + out[1]), y = Math.round(U + (b.y || 0) + tilt[1]), c = {k: q(b.k ?? 1, 8), lean: b.lean ?? -2}; him("shade" + pose(c) + pose(o) + (x - Math.round(X)) + "," + (y - Math.round(Y)), () => shaded(c, f, x - Math.round(X), y - Math.round(Y)), x, y) }
    for (const [a, d] of [[s.armL, -1], [s.armR, 1]]) { if (a.none) continue; const o = {kind: a.what === "back" ? "tuck" : a.what === "case" ? "hangs" : a.wrist[1] - a.elbow[1] > 8 ? "leans" : "reach", elbow: a.elbow.map(n => q(n, 1)), wrist: a.wrist.map(n => q(n, 1)), b: br, ...(a.sleeve && {kind: a.sleeve}), ...(a.tail && {tail: q(a.tail, 5)})}; him("sleeved" + pose(o), () => sleeved(o), A + out[d < 0 ? 0 : 1], U + tilt[d < 0 ? 0 : 1], {flip: d < 0}) }
    if (s.victim?.paint) { const p = s.victim.paint; casts(...close("figure" + pose(o), () => figure(o), X, Y)); him("large" + p.arms, p.sleeves, p.x || 0, 0, {}, true) } else if (s.victim) him("large" + s.victim.view, () => (/^(torn|whole|strikes|comes|breaks|made|rages)$/.test(s.victim.view) ? hauls : typeof s.victim.view === "string" ? chopping : large)(s.victim.view), 0, 0)
    { const o = {breath: br, bare: true, hunch: q(s.hunch || 0, 4), ...(roll && {roll: Math.round(roll * 2) / 2})}; him("yoke" + pose(o), () => yoke(o), A + chest, U + (s.fur || 0)) } if (s.armR.before) { const w = {elbow: s.armR.elbow.map(n => q(n, 1)), wrist: s.armR.wrist.map(n => q(n, 1))}, x = A + out[1], y = U + tilt[1]; him("before" + pose(w), () => sleeved({...w, kind: "tuck", part: "fore"}), x, y); him(s.armR.hid ? "hooked" + pose(w) : "arm" + pose(w) + (s.armR.hand || "") + (s.armR.roll || 0), () => s.armR.hid ? hooked(w) : arm({...w, what: s.armR.hand || "case", roll: s.armR.roll || 0, way: [w.wrist[0] - w.elbow[0], w.wrist[1] - w.elbow[1]]}), x, y) }          // his arm before his waist, the hand on his belt
  } else if (!s.away) {
  const free = s.belt == null ? null : q(s.belt, 8); him("trunk" + br + (free == null ? "" : "b"), () => trunk({breath: br, bare: free != null}), X + chest, U)
  for (const [a, d, low] of [[s.armL, -1, s.lowL], [s.armR, 1, s.lowR]]) { if (a?.whole) { one(a, d, low); continue } if (a && (falls(a) || a.what === "press")) { const o = {kind: falls(a) ? "hangs" : "leans", elbow: a.elbow.map(n => q(n, 1)), wrist: a.wrist.map(n => q(n, 1)), b: br - Math.round(low || 0)}; him("sleeved" + pose(o), () => sleeved(o), X + (d > 0 ? chest : 0), U, {flip: d < 0}); continue } const o = {...glove(a), elbow: (a || LIE).elbow.map(n => q(n, 1)), wrist: (a || LIE).wrist.map(n => q(n, 1)), b: br - Math.round(low || 0), towards: (a || LIE).what === "lie", ...(a?.what === "gun" && {long: true}), ...(a?.free && {free: true})}; him("sleeve" + pose(o), () => back(o), X + (d > 0 ? chest : 0), U, {flip: d < 0}) }
  { const o = {breath: br, hunch: q(s.hunch || 0, 4), ...(free != null && {belt: free})}; him("yoke" + pose(o), () => yoke(o), X + chest, U + (s.fur || 0)) } if (s.lace) him("lace" + s.lace, () => lace(s.lace), X + chest, U - br); { const o = {sag: Math.round(s.sag || 0), tap: s.toe ?? -1, hem: Math.round(s.hem || 0), ...(s.drawn && {in: s.drawn}), ...(s.bare && {bare: q(s.bare, 8)}), ...(free != null && {belt: free}), ...(s.slide && {slide: q(s.slide, 12)}), ...(s.give && {give: q(s.give, 5)}), ...(s.off && {off: true}), ...(s.kick && {kick: q(s.kick, 4)})}; him("lap" + pose(o), () => lap(o), X, Y) }
  }
  const heart = a => { const F = gripped(fist(a.wrist, a.aim, a.view), a.aim), [x, y] = turned([GEM - 4, 0], a.aim); return [F[0] + x, F[1] + y] }          // where the stone of the sword is: it has a light of its own, that falls on his hand and his sleeve
  const arms = (a, d) => { if (!a || a.what === "wrings" || a.what === "back") return null; if (a.what === "gun") { const o = {elbow: a.elbow.map(n => q(n, 1)), wrist: a.wrist.map(n => q(n, 1)), ...even(a.gun), shine: -2.6 + 4 * q(hush, 2)}; return him("gun" + pose(o) + (o.grown ? JSON.stringify(o.grown) : ""), () => armed(o), X, U, {flip: d < 0}) } if (a.what === "sword") { const {what, sleeve, behind, sweep, stands, ...o} = a; if (stands != null) { const [x, y] = point(gripped(fist(a.wrist, a.aim, a.view), a.aim), a.aim, a.away); him("touch" + stands, () => touch({pool: stands}), A + out[0] - Math.round(x), U + tilt[0] + Math.round(y)) } const p = him("swordarm" + JSON.stringify(o), () => sworn(o), A + out[d < 0 ? 0 : 1], U + tilt[d < 0 ? 0 : 1], {flip: d < 0}); if (o.lit > 0 || o.blood > 0) { const [x, y] = heart(a), k = Math.max(o.lit || 0, (o.blood || 0) * (.35 + .4 * (o.heat || 0))); lamps.push({x: A + out[0] - Math.round(x), y: U + tilt[0] + Math.round(y), z: 14, r: 12 + 10 * k, k: .95 * k, own: 1}) } return p } const o = {...glove(a), elbow: a.elbow.map(n => q(n, 1)), wrist: a.wrist.map(n => q(n, 1)), what: a.what, tap: a.tap ?? -1, wide: a.wide || 0, half: q(a.half || 0, 50), loose: a.loose || 0, ...(a.whole && {elbow: bent(a).map(n => q(n, 1))}), ...((up || falls(a) || a.whole || a.what === "press") && {way: [q(a.wrist[0] - (a.whole ? bent(a)[0] : a.elbow[0]), 2), q(a.wrist[1] - (a.whole ? bent(a)[1] : a.elbow[1]), 2)]}), ...(a.holds && {holds: a.holds}), ...(a.roll && {roll: a.roll}), ...(a.lit && {lit: a.lit}), ...(a.free && {free: true}), ...(a.tail && {tail: q(a.tail, 5)}), ...(a.what === "cramp" && {how: q(a.how || 0, 10), out: q(a.out || 0, 5), glow: q(s.band ? (s.band.lit || 0) * (s.band.crack ?? 3) / 3 : 0, 3)})}; if (a.whole === "own") one(a, d, d < 0 ? s.lowL : s.lowR, true); const p = him("arm" + pose(o), () => arm(o), A + out[d < 0 ? 0 : 1], U + tilt[d < 0 ? 0 : 1], {flip: d < 0}); return p }
  const swept = part => { const w = up && s.armL.sweep; if (!w) return; const {wrist, aim, view} = s.armL, [x, y] = fist(wrist, aim, view), {at = [A + out[0] - x, U + tilt[0] + y], ...more} = w, o = {aim, ...more, part}; him("bow" + pose(o), () => bow(o), ...at, {flip: true}) }
  // the heads: the outer ones behind, the one in the middle over them
  swept("back")
  const early = up && s.armL.behind; if (early) arms(s.armL, -1)          // drawn back: his fist and the blade are behind his heads
  const dips = s.away ? null : s.right?.dip, looks = (h, d) => { const f = DIPS[h.dip].front, e = {dip: h.dip, lid: q(h.lid || 0, 2)}; him("faces" + pose(e), () => faces(e), X + sway + d * f[0], U + f[1] - Math.round(h.br ?? br), {flip: d < 0, lift: d > 0 ? .9 : 0}) }
  const outer = (h, d) => { if (h.dip != null) { const o = {dip: h.dip, br: Math.round(h.br ?? br)}; him("neck" + pose(o), () => neck(o), X + sway, U, {flip: d < 0}); if (DIPS[h.dip].front) looks(h, d); return } const o = {jaw: q(h.jaw || 0, 5), tip: q((h.tip || 0) / 2, 1) * 2, lid: q(h.lid || 0, 2), look: h.look || 0, ear: q(h.ear || 0, 3), low: d > 0 ? .24 : 0, ...(h.tongue && {tongue: h.tongue}), ...(h.lip && {lip: q(h.lip, 3)}), ...(h.over && {flat: 1})}; him("side" + pose(o), () => side(h.over ? {...o, ears: FLAT} : o), X + sway + d * (17 + (h.x || 0)) + leant(d * 28, -98)[0], U - 92 - Math.round(h.br ?? br) + (h.y || 0) + leant(d * 28, -98)[1], {flip: d > 0 !== !!h.across, lift: d > 0 ? .9 : 0}) }          // across: it looks to the other side, past the one in the middle
  if (!s.away) { if (!s.left.over) outer(s.left, -1); outer(s.right, 1); const h = s.mid, o = {jaw: q(h.jaw || 0, 5), tip: q((h.tip || 0) / 2, 1) * 2, lid: q(h.lid || 0, 2), look: q(h.look || 0, 2), down: q(h.down || 0, 3), read: h.read ? 1 : 0, ...(h.paper && {paper: h.paper}), ...(h.sneer && {sneer: q(h.sneer, 3)}), ...(h.ear && {ear: q(h.ear, 2)}), ...(h.wince && {wince: h.wince}), ...(h.short && {short: h.short}), ...(h.turn && {turn: 1, wind: q(h.wind || 0, 2)})}; const make = () => h.turn ? quarter(o) : middle(o); if (!h.none) him("mid" + pose(o) + (h.slim < 1 ? ",slim" + q(h.slim, 25) : ""), h.slim < 1 ? () => slim(make(), q(h.slim, 25)) : make, X + sway + (h.x || 0) + leant(0, -92)[0], U - 84 - Math.round(h.br ?? br) + (h.y || 0) + leant(0, -92)[1]) }
  if (s.huff) him("huff" + Math.round(s.huff.t), () => huff(Math.round(s.huff.t)), X + s.huff.x, U + s.huff.y)          // his sigh
  if (s.event) put(s.event.key, s.event.make, s.event.x || 0, s.event.y || 0)          // one great picture: over him and his heads, under both his arms and what he reads. Its dots are those of the stage
  // what has him by the arm, or what he aims with, is before everything, the candles as well
  const front = !s.away && !whole && !inside && (s.armL?.what === "gun" || s.armL?.tail > 0 || s.stood?.near || s.act && !s.act.right)
  // the book
  const b = s.book || {none: true}, by = U + (b.y || 0), bite = b.bitten == null ? 0 : b.bitten === b.n ? b.bite : b.bitten === b.n - 1 ? 2 : 0, bit = bite ? `,b${bite}` : ""          // a corner is missing, and it goes with its leaf
  if (b.none && s.seat && !s.away) { arms(s.armL, -1); const a = s.armL; if (a.what === "under") { const o = {...glove(a), elbow: a.elbow.map(n => q(n, 1)), wrist: a.wrist.map(n => q(n, 1)), what: a.what, tap: -1, half: q(a.half || 0, 50), loose: 0}; him("front" + pose(o), () => arm(o).front, X, U, {flip: true}) } }          // his hand, just as the book leaves it: behind it now
  if (b.none || s.away || s.armR?.what === "back" && !b.hung) {} else if (up) { if (b.hung) { const o = {long: Math.round(b.hung[1]), x: Math.round(b.hung[0])}; him("hung" + pose(o), () => girdled(o), A + b.x + out[1] - o.x, by + tilt[1] - o.long) } him(`carried${q(b.k ?? 1, 8)},${b.lean ?? -2}`, () => carried({k: q(b.k ?? 1, 8), lean: b.lean ?? -2}), A + b.x + out[1], by + tilt[1]); if (b.teeth) him("bitten", () => bitten(), A + b.x + out[1] + b.teeth[0], by + tilt[1] + b.teeth[1]); arms(s.armR, 1) } else if (b.one) { const inR = s.armR?.what === "grasp" || worn && s.armR?.what === "under"; if (inR) arms(s.armR, 1); const rests = s.armL.what === "rests" || worn && s.armL.what === "pinch" || s.armL.what === "across" || s.armL.what === "slide" || b.lies && s.armL.what === "swing"; if (!rests && !front) arms(s.armL, -1); const k = q(b.k || 0, 6), h = q(b.hot || 0, 1), w = q(b.wide ?? 1, 16); if (b.lift != null) b.lift < 90 ? him(`lifted${b.lift}`, () => lifted(b.lift), X + b.x, by) : him(`carried${q(b.k ?? 1, 8)},${b.lean ?? 0},0`, () => carried({k: q(b.k ?? 1, 8), lean: b.lean ?? 0, under: false}), X + b.x, by); else if (b.tip != null) him(`tipped${b.tip}`, () => tipped(b.tip), X + b.x, by); else if (b.edge) him(`edge${k},${h},${b.lean ?? 5},${b.flick || 0},${!!b.lies}`, () => edge({k, hot: h, lean: b.lean ?? 5, flick: b.flick || 0, lies: !!b.lies}), X + b.x, by); else if (dips != null && !DIPS[dips].front) {          // one of his heads has its snout in it: the book, the head, and over the head the leaf
    const h = s.right, o = {dip: dips, jaw: q(h.jaw || 0, 5), lid: q(h.lid || 0, 2), look: h.look || 0, ear: q(h.ear ?? 1, 3)}, [x, y] = DIPS[dips].at, k = DIPS[dips].leaf ? -1 : q(b.turning || 0, 10); him(`veeB${b.n % 4},${k}${bit}`, () => vee(k < 0 ? {n: b.n % 4, part: 1, bite} : {n: b.n % 4, turning: k, bite}), X + b.x, by); him("reached" + pose(o), () => reached(o), X + x, U + y - Math.round(h.br ?? br), {lift: .9}); if (DIPS[dips].leaf) him(`veeL${b.n % 4},${dips}${bit}`, () => vee({n: b.n % 4, part: 2, own: bend(dips), bite}), X + b.x, by)
  } else him(`vee${b.n % 4},${w},${q(b.turning || 0, 10)},${b.lean || 0}${bit}`, () => vee({n: b.n % 4, wide: w, turning: q(b.turning || 0, 10), lean: b.lean || 0, bite}), X + b.x, by); const a = s.armL, o = {...glove(a), elbow: a.elbow.map(n => q(n, 1)), wrist: a.wrist.map(n => q(n, 1)), what: a.what, tap: -1, half: q(a.half || 0, 50), loose: a.loose || 0, ...(a.leaf && {leaf: q(a.leaf, 50)})}; if (a.what === "under" || a.what === "grasp") him("front" + pose(o), () => arm(o).front, X, U, {flip: true}); if (b.edge && h) lamps.push(b.lies ? {x: X + b.x - 24 + 5 * k, y: by + 2, z: 16, r: 15, k: 1.1 * h * Math.min(1, k), own: 1} : {x: X + b.x, y: by - 28, z: 22, r: 16, k: .8 * h * (k / 5), own: 1}); if (inR) { const a = s.armR, o = {elbow: a.elbow.map(n => q(n, 1)), wrist: a.wrist.map(n => q(n, 1)), what: a.what, tap: -1, half: q(a.half || 0, 50), loose: a.loose || 0}; him("front" + pose(o), () => arm(o).front, X, U) } if (rests) { if (s.armR?.what === "below") arms(s.armR, 1); arms(s.armL, -1) } } else if (b.shut) put("shut", shut, X + (b.x || 0), by); else if (b.k > 0) { const k = q(b.k, 8); put(`closing${b.n % 4},${k}`, () => closing({n: b.n % 4, k}), X + (b.x || 0), by) } else { const k = q(b.turning || 0, 10); put(`open${b.n % 4},${k}`, () => open({n: b.n % 4, turning: k}), X + (b.x || 0), by) }
  if (s.left.over && !s.away && !up) outer(s.left, -1)          // he sleeps on the shoulder of the one in the middle, and his snout hangs over the corner of the book
  // what the staff turns into on its way to his finger, and back: before his body, and before or behind the hand that has it
  const thing = which => { const w = s.beast; if (!w || which === "tail" && !w.pose.z?.some(v => v < 0) || which !== "tail" && which === "under" !== !!w.under) return; const e = {seeps: [0, 1, 2, 3, 4].map(i => q(s.stone?.["s" + i] || 0, 4)), turn: q(s.stone?.turn || 0, 20), face: w.face ?? -1, t: q(w.t || 0, 1), lit: q(s.staffLit || 0, 4), part: which === "tail" ? "tail" : "all"}, x = X + (w.x || 0), y = Y + (w.y || 0), p = him("beast" + (w.id ? w.id + e.part[0] : JSON.stringify([w.pose, e])), () => beast(w.pose, e), x, y, {lift: w.dark || 0}, !w.id); if (which === "tail") return; const all = e.seeps.reduce((a, v) => a + v, 0), k = Math.min(1, all * .32), [a, c] = p.more.heart; if (k > 0) lamps.push({x: x + a, y: y + c, z: 14, r: 13 + 7 * k, k: .9 * k, own: 1}) }
  const ringed = () => { const g = s.band; if (!g || s.away) return; const {x, y, deg} = ringAt(s.armL), o = {deg: q(deg, .2), lit: Math.round(4 * (g.lit || 0)), crack: g.crack ?? 3}, l = (g.lit || 0) * o.crack / 3; him("ring" + pose(o), () => ring(o), X + x, U + y); if (s.lash) put(`lash${s.lash.n},${s.lash.k},${Math.round(U + y)}`, () => lash({...s.lash, long: Y + 6 - U - y}), X + x, U + y, {}, true); if (l > 0) lamps.push({x: X + x, y: U + y, z: 9, r: 8 + 8 * l, k: .9 * l, own: 1}) }
  if (!front) { swept("front"); thing("under"); thing("tail") } const L = front || s.away || early || b.one && !up || arms(s.armL, -1), sheetR = s.armR && s.armR.what === "grip" || s.armR && s.armR.what === "take"
  if (!s.away && s.armR?.what !== "back" && !s.act?.right && !(up && b.one) && !(b.one && (s.armR?.what === "grasp" || s.armR?.what === "below"))) arms(s.armR, 1)
  if (!front) { thing("over"); ringed() }
  if (s.event?.front) put(s.event.key + "front", s.event.front, s.event.x || 0, s.event.y || 0)          // and what of it lies before his hand and what he holds
  if (inside && s.letter?.within) paper(null, s, s.letter, him)
  if (inside && sheetR) { const o = {elbow: s.armR.elbow.map(n => q(n, 1)), wrist: s.armR.wrist.map(n => q(n, 1)), what: s.armR.what, half: q(s.armR.half || 0, 50)}; him("front" + pose(o), () => arm(o).front, X, U) }
  if (inside) { const list = inside; inside = null; const dim = s.rent.dim ?? 1; put(`in${pose(hole)},${dim};${is}`, () => { const e = new Sheet(260, 232, 130, 200); for (const h of list) into(e, ...h); return within(e, {...hole, dim}) }, X, Y); seam() }
  him_all(fore ? s.goer.y : 0, 168)
  if (s.seat?.front) seat(s.seat)
  for (const [i, h] of (s.hands || []).entries()) put("dark" + i + JSON.stringify(h), () => grasped(h), X, Y)
  for (const b of s.bats) if (!b.back && !b.under) bat(b)
  if (s.letter && !s.letter.broke && !s.letter.within) paper(stage, s, s.letter)
  if (sheetR && !s.away && !s.rent?.holds) { const o = {elbow: s.armR.elbow.map(n => q(n, 1)), wrist: s.armR.wrist.map(n => q(n, 1)), what: s.armR.what, half: q(s.armR.half || 0, 50)}; put("front" + pose(o), () => arm(o).front, X, U) }
  if (s.victim) { const {light = [], wall, paint, ...o} = s.victim; if (paint) put(...close("grows" + paint.id, paint.sheet, paint.x || 0, 0), {}, true); else put(...close("victim" + pose(o), () => (/^(torn|whole|strikes|comes|breaks|made|rages)$/.test(o.view) ? torn : typeof o.view === "string" ? chop : victim)(o), 0, 0)); lamps.push(...light) }
  const nearest = () => { stood(true); if (front) { thing("under"); thing("tail"); arms(s.armL, -1); thing("over"); ringed() } if (s.act?.right) arms(s.armR, 1) }          // act.right: this hand is before what the scene with the bat lays there
  // the one that didn't stop: the barrel is before it, and its feet are before the barrel
  const flares = (g, x = X + Math.round(g.x), y = Y + Math.round(g.y)) => { const big = s.prey ? 2 : 1; if (g !== blast) put(`flash${g.n},${g.aim},${big}`, () => flash(g.n, g.aim, big), x, y, {flip: true}); lamps.push({x: x - 12, y: y - 12, z: 24, r: [60, 70, 34][g.n], k: [1.6, 1.9, .7][g.n], own: 1}) }
  const caught = front => { const g = s.prey; if (!g) return; if (!front) for (const f of s.shot || []) if (f.what === "flash") flares(f); const {x, y, ...o} = g, e = {...o, pull: q(o.pull || 0, 2), jaw: q(o.jaw ?? 1, 3), sag: q(o.sag || 0, 8), beat: q(o.beat || 0, 2), sway: q(o.sway || 0, 2)}; if (!e.gap) delete e.gap; if (!front) { put("prey" + pose(e), () => prey(e), X + Math.round(x), Y + Math.round(y), {lift: e.n ? 0 : 1.1}); if (!e.n) lamps.push({x: X + x + 20, y: Y + y + 8, z: 6, r: 14, k: 1, own: 1}); if (e.n > 4) lamps.push({x: X + x - 8, y: Y + y + 7 + 15 * e.sag, z: 12, r: 20 + 4 * e.beat, k: .4 + .5 * e.beat, own: 1}) } else if (!e.n) { const f = {pull: e.pull, sag: e.sag}; put("grips" + pose(f), () => grips(f), X + Math.round(x), Y + Math.round(y)) } else if (e.n > 4 && e.gap) put("cage" + e.sag, () => cage({sag: e.sag}), X + Math.round(x), Y + Math.round(y), {lift: 1.1}) }; caught(false)
  if (s.pest?.is === "rises") put("puddle", Pest.puddle, X + Math.round(s.pest.x), Y + Math.round(s.pest.y)); else if (s.pest) { const {x, y, is, ...o} = s.pest; put("pest" + is + pose(o), () => Pest[is](o), X + Math.round(x), Y + Math.round(y)) }          // the bat that pesters him, close to: its body is behind his gun
  for (const a of s.act?.behind || []) put(a.key, a.make, X + Math.round(a.x), Y + Math.round(a.y), a.o, a.once)          // the scene with the bat, see fury.js: what lies behind his hand
  // the fire that bursts out of his long gun stands behind it, and the gun is black before it
  for (const g of s.shot || []) if (g.what === "soul") { put(`soul${g.n},${g.aim}`, () => soul(g), X + Math.round(g.x), Y + Math.round(g.y), {flip: true, lift: 1}); lamps.push({x: X + g.x, y: Y + g.y, z: 26, r: g.n ? 40 : 74, k: g.n ? .7 : 1.7, own: 1}) }
  if (s.stood) { nearest(); candles(false) } else { candles(false); nearest() }          // the small candles on the step stand nearer to us than the long gun he puts down beside him
  for (const a of s.act?.before || []) put(a.key, a.make, X + Math.round(a.x), Y + Math.round(a.y), a.o, a.once)
  for (const l of s.act?.lamps || []) lamps.push({...l, x: X + l.x, y: Y + l.y})
  caught(true); if (s.pest?.is === "rises") { const {x, y, is, ...o} = s.pest; put("pestrises" + JSON.stringify(o), () => Pest.rises(o), X + Math.round(x), Y + Math.round(y)) }
  if (s.loads) { const {x, y, ...o} = s.loads; put("loads" + pose(o), () => Pest.loads(o), X + Math.round(x), Y + Math.round(y)); lamps.push({x: X + Math.round(x), y: Y + Math.round(y), z: 14, r: 20, k: .2, own: 1}) }
  if (s.pest?.is === "mounts") put("pestlocks", Pest.locks, X + Math.round(s.pest.x), Y + Math.round(s.pest.y))
  if (s.pest?.is === "struck") put("pestkick", Pest.kick, X + Math.round(s.pest.x), Y + Math.round(s.pest.y))
  // the flash of his gun, what's left of the bat, and the tendons that drag its bones up to him
  for (const g of s.shot || []) { const x = X + Math.round(g.x || 0), y = Y + Math.round(g.y || 0), d = q(g.deg || 0, 1 / 6) % 360
    if (g.what === "flash") { if (!s.prey) flares(g) }          // with something before the mouth of the barrel the fire comes out behind it
    else if (g.what === "loose") { const o = {i: g.i || 0, gape: q(g.gape || 0, 4), wet: q(g.wet || 0, 6), beat: q(g.beat || 0, 2)}; put(`loose${g.kind},${d}` + pose(o), () => loose(g.kind, {...o, deg: d}), x, y, {flip: true}) }
    else if (g.what === "tendon") { const [ax, ay] = g.from, [bx, by] = g.to, l = Math.hypot(bx - ax, by - ay) || 1, n = Math.ceil(l * 1.2), nx = -(by - ay) / l, ny = (bx - ax) / l, fat = g.thick || 2.4; for (let i = 0; i <= n; i++) { const k = i / n, w = (g.shakes || 0) * Math.sin(k * 7 + t * 60) * Math.sin(Math.PI * k), e = Math.abs(2 * k - 1), h = Math.max(1, Math.round(fat * (.55 + .75 * e * e + .3 * Math.sin(k * l * .22)))), u = X + Math.round(ax + (bx - ax) * k + nx * w - h / 2), v = Y + Math.round(ay + (by - ay) * k + ny * w + (g.slack || 0) * 9 * k * (1 - k) - h / 2); stage.dot(u, v, M.eye, -2 + .5 * Math.sin(k * l * .4), h, h); if (h > 1 && i % 5 < 3) stage.dot(u, v, M.tongue, .6, 1, 1) } }
    else if (g.what === "pool") put(`pool${g.w}`, () => pool(g.w), x, y) }
  for (const p of s.bits || []) stage.dot(p.x, p.y, p.m, p.lift || 0, p.w || 1, p.h || p.w || 1)
  const f = s.fire || 0, l = s.letter, flick = .9 + .1 * Math.sin(t * 13) * Math.sin(t * 7.3)
  if (stage.spilled) { stage.spilled = false; return draw(stage, s) }          // no room was left on the sheet of parts, it began anew: so do we
  stage.finish({flash: s.flash, time: t, floorY: FLOOR, pale: (s.pale ?? 1) * (1 - .55 * hush) * (1 - .75 * (s.duck || 0)), lamps, shift: s.shift, from: s.from, gone: s.gone,
    fire: f > 0 && l ? [l.x, l.y - 12, 36, f * 1.3 * flick] : null, blaze: f > 0 && l ? [l.x, l.y + 14, 20 + 9 * f, 62 * f * flick + 6] : null,
    book: b.none ? [X - 9, Y - 75, b.glow || 0] : b.shut || b.edge || b.tip != null || b.lift != null || up ? [0, 0, 0] : b.one ? [X + b.x, by - 26, (b.glow ?? 1) * (b.wide ?? 1) * (.9 + .1 * Math.sin(t * 2.3))] : [X, Y - 52, (b.glow ?? 1) * (1 - Math.min(1, b.k || 0)) * (.9 + .1 * Math.sin(t * 2.3))], ring: s.ring, rift: s.rift, rift2: s.rift2})
}
// What he looks like back there, and at his books: [its name, how it's drawn, and what of it can be drawn before, piece by piece]. Only what isn't as always is in the name, so the same picture never has two
export function walks({goer: {x, y, flip, ...g}, breath = 0}) { const o = {}; g.breath = g.t == null && !g.set ? Math.round(breath) : 0; for (const k in PLAIN) if (g[k] != null && g[k] !== PLAIN[k]) o[k] = g[k]; return ["goer" + pose(o), () => walker(o), ...["body", ...(o.arm === "read" ? ["book"] : [])].map(half => () => walker({...o, half}))] }
// The staff back there. rare: a finger moves or a paper flies; that never comes again just like this
export function shelved({shelf: {x, y, ...o}, breath = 0}) { o.breath = Math.round(breath); return ["shelf" + pose(o), () => atShelf(o)] }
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
const into = (to, p, x, y, flip, lift) => to.lay(p, x, y, flip, lift)
