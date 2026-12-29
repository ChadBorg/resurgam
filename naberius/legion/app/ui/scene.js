// The picture in the cave for one moment: everything that stands in it, from the back to the front.
import {MAT as M, F, Sheet, grain, soft} from "./paint.js"
import {cave, carve} from "./cave.js"
import {chair} from "./chair.js"
import {middle, side, body, arm, staff, stand} from "./naberius.js"
import {open, closing, shut} from "./book.js"
import {GROUPS, wax, flame} from "./candles.js"
import {flyer, sleeper, percher} from "./bat.js"
import {letter} from "./letter.js"
import {MARKS} from "./marks.js"
import {bookcase, pile, rug, table, writing, perch, TABLE} from "./room.js"
export const W = 248, H = 216, CX = 124, GY = 190, FLOOR = 158
const lerp = (a, b, k) => a + (b - a) * k, q = (v, n) => Math.round(v * n) / n
// Where the flock sleeps: x, y, size, notch in an ear. They hang from the spine, the ribs and the stones.
export const ROOST = [[-107, 40, 1, 0], [-98, 16, .88, 1], [-64, 16, .92, -1], [-46, 22, 1.08, 0], [-32, 14, .82, 1], [44, 17, 1.05, 0], [57, 24, .85, 1], [86, 26, .95, -1], [106, 40, .9, 0]]
const PERCHED = ROOST[7]          // he has the ring for himself
export function build(stage) {
  const c = cave(W, H, {cx: CX, floorY: FLOOR, groundY: GY}); carve(c.rock, c.slab, MARKS.seere.strokes)
  for (const n of ["far", "mid", "rock", "near"]) stage.layer(n, c[n])
  // whoever sleeps holds on to something: the lower edge of a stone or a rib nearest to his place
  for (const b of ROOST) { if (b === PERCHED) continue; const x = Math.floor((CX + b[0]) * F) + c.rock.ox; let best = 1e9, y = b[1]; for (let j = 2; j < 80 * F; j++) if (c.rock.has(x, j - 1) && c.rock.has(x - 4, j - 2) && c.rock.has(x + 4, j - 2) && !c.rock.has(x, j + 3) && Math.abs(j / F - b[1]) < best) { best = Math.abs(j / F - b[1]); y = j / F } if (best < 16) b[1] = y - .4 }
  return c
}
const pose = o => Object.entries(o).map(([k, v]) => k + (Array.isArray(v) ? v.map(n => q(n, 2)).join("_") : typeof v === "number" ? q(v, 100) : v)).join(",")
// s says how everything stands. See rest() for what there is.
export function draw(stage, s) {
  const put = (key, make, x, y, o) => { const p = stage.part(key, make); stage.sprite(p, x, y, o); return p }, t = s.time, lamps = [], X = CX, Y = GY
  stage.start()
  // candles: the ones behind him first
  const groups = GROUPS(CX, GY), burns = s.flare || 0, own = i => s.own ? s.own(i) : 0, candles = back => groups.forEach((g, i) => { if (i === 9 && s.armR && Math.abs(s.armR.wrist[0]) > 60) return
    const kind = i > 7 ? "arms" : i === 4 || i === 5; if (kind !== back) return
    const mine = own(i), duck = s.duck || 0, list = g.list.map((c, k) => [...c, k]).sort((a, b) => a[1] - b[1]); let glow = 0
    for (const [dx, dy, h, w, k] of list) {
      const candle = put(`wax${h},${w},${i * 7 + k}`, () => wax(h, w, i * 7 + k), g.x + dx, g.y + dy, {lift: back === true ? -.4 : 0})
      const beat = Math.floor(t * 9 + 3 * grain(i, k)) + Math.floor(5 * grain(k, i)), size = mine > .5 ? 2 : duck > .5 ? 0 : w > 5 && h > 12 ? 2 : 1; if (duck > .85 && grain(i, k + 9) > .4) continue
      const n = Math.floor(grain(beat, k * 13 + i) * 12), m = candle.more; put(`flame${size},${n % 12},${mine > .5}`, () => flame(size, n % 12, mine > .5), g.x + dx + m.x + Math.round(duck * (dx < 0 ? -1 : 1)), g.y + dy + m.y); glow += .8 + .2 * grain(beat, i)
    }
    const f = glow / list.length * (1 - .75 * duck) * (.92 + .08 * Math.sin(t * 7 + i * 2)); lamps.push({x: g.x, y: g.y - 20, z: g.z * .5 + 9, r: g.r * (1 + .1 * mine), k: g.k * f * (1 - .5 * mine), own: mine > .5 ? 1 : 0})
  })
  // his room, along the wall behind him
  put("case" + (s.gap ?? -1), () => bookcase({gap: s.gap ?? -1}), X - 79, Y - 27, {lift: -.2}); put("rug", () => rug(), X - 64, Y - 13, {lift: -1.3}); put("pile0", () => pile([[9, 4, 0], [8, 3, 1], [8.6, 3.4, -1], [6, 2.6, .6]], 3), X - 108, Y - 21)
  put("table", table, X + 74, Y - 20); put("writing", writing, X + 79, Y - 20 + TABLE.top); put("pile1", () => pile([[8, 3.4, 0], [7, 3, -1], [6.4, 2.6, 1]], 8), X + 98, Y - 16)
  put("perch", () => perch(16), X + PERCHED[0], PERCHED[1]); candles(true)
  if (s.staff !== false) { put("stand0", () => stand(false), X - 87, Y, {lift: -2.4}); put("staff", () => staff(6, 112), X - 87, Y + 1); put("stand1", () => stand(true), X - 87, Y, {lift: -2.4}) }
  const out = s.armR && Math.abs(s.armR.wrist[0]) > 60; put("chair" + out, () => chair("skull", out ? "scroll" : "skull"), X, Y - 4, {lift: s.chairLift || 0}); candles("arms")
  for (const b of s.bats) if (b.back) bat(b)
  function bat(b) {
    if (b.sleeps !== undefined) { const o = {nod: q(b.nod, 1), sway: q(b.sway || 0, .5), wake: q(b.wake || 0, 2), big: b.big || 1, kind: b.kind ?? b.sleeps}; return put("sleep" + pose(o), () => sleeper(o), b.x, b.y, {lift: (b.lift || 0) + .7}) }
    if (b.sits) { const o = {look: q(b.look || 0, 1), ear: q(b.ear || 0, 1), mouth: q(b.mouth || 0, 2), blink: b.blink > .5 ? 1 : 0, hunch: q(b.hunch || 0, 3), nod: q(b.nod || 0, 1), happy: b.happy > .5 ? 1 : 0, kind: b.kind ?? 5}; return put("sit" + pose(o), () => percher(o), b.x, b.y, {flip: b.flip, lift: (b.lift || 0) + .7}) }
    const o = {phase: q((b.phase || 0) / (2 * Math.PI) % 1, 12) * 2 * Math.PI, fold: q(b.fold || 0, 4), mouth: q(b.mouth || 0, 3), blink: b.blink > .5 ? 1 : 0, look: q(b.look || 0, 1), ear: q(b.ear || 0, 1), wide: b.wide ? 1 : 0, kind: b.kind ?? 5, grip: b.grip ? 1 : 0, tilt: q((b.tilt || 0) / 7, 1) * 7}
    put("fly" + pose(o), () => flyer(o), b.x, b.y, {flip: b.flip, lift: b.lift || 0})
  }
  put("body" + q(s.breath, 1), () => body({breath: q(s.breath, 1)}), X, Y, {lift: .3})
  const br = Math.round(s.breath), arms = (a, d) => { if (!a) return null; const o = {elbow: a.elbow.map(n => q(n, 1)), wrist: a.wrist.map(n => q(n, 1)), what: a.what}, p = stage.part("arm" + pose(o), () => arm(o)); stage.sprite(p, d > 0 ? X : X, Y, {flip: d < 0}); return p }
  // the heads: the outer ones behind, the one in the middle over them
  const outer = (h, d) => { const o = {jaw: q(h.jaw || 0, 5), tip: q((h.tip || 0) / 2, 1) * 2, lid: q(h.lid || 0, 2), look: h.look || 0, ear: q(h.ear || 0, 3), who: d > 0 ? 1 : 0}; put("side" + pose(o), () => side(o), X + d * (17 + (h.x || 0)), Y - 88 - br + (h.y || 0), {flip: d > 0, lift: .5}) }
  outer(s.left, -1); outer(s.right, 1)
  { const h = s.mid, o = {jaw: q(h.jaw || 0, 5), tip: q((h.tip || 0) / 2, 1) * 2, lid: q(h.lid || 0, 2), look: q(h.look || 0, 2), down: q(h.down || 0, 3)}; put("mid" + pose(o), () => middle(o), X + (h.x || 0), Y - 80 - br + (h.y || 0), {lift: .8}) }
  // the book
  const b = s.book, by = Y + (b.y || 0)
  if (b.shut) put("shut", shut, X + (b.x || 0), by); else if (b.k > 0) { const k = q(b.k, 8); put(`closing${b.n % 4},${k}`, () => closing({n: b.n % 4, k}), X + (b.x || 0), by) } else { const k = q(b.turning || 0, 10); put(`open${b.n % 4},${k}`, () => open({n: b.n % 4, turning: k}), X + (b.x || 0), by) }
  const L = arms(s.armL, -1), sheetR = s.armR && s.armR.what === "grip" || s.armR && s.armR.what === "take"
  const R = arms(s.armR, 1)
  for (const b of s.bats) if (!b.back) bat(b)
  if (s.letter) paper(stage, s, s.letter)
  if (sheetR) { const o = {elbow: s.armR.elbow.map(n => q(n, 1)), wrist: s.armR.wrist.map(n => q(n, 1)), what: s.armR.what}; put("front" + pose(o), () => arm(o).front, X, Y) }
  candles(false)
  for (const p of s.bits || []) stage.dot(p.x, p.y, p.m, p.lift || 0, p.w || 1, p.h || p.w || 1)
  const f = s.fire || 0, l = s.letter, flick = .9 + .1 * Math.sin(t * 13) * Math.sin(t * 7.3)
  stage.finish({time: t, floorY: FLOOR, pale: s.pale ?? 1, lamps, shift: s.shift, from: s.from, gone: s.gone,
    fire: f > 0 && l ? [l.x, l.y - 12, 36, f * 1.3 * flick] : null, blaze: f > 0 && l ? [l.x, l.y + 14, 20 + 9 * f, 62 * f * flick + 6] : null,
    book: b.shut ? [0, 0, 0] : [X, Y - 52, (b.glow ?? 1) * (1 - Math.min(1, b.k || 0)) * (.9 + .1 * Math.sin(t * 2.3))], ring: s.ring, rift: s.rift, rift2: s.rift2})
}
// The letter; burnt: 0 to 1, how much of it the fire has taken. The edge of the fire stands where the copy stands.
function paper(stage, s, l) {
  const p = letter(l.count || 1), step = Math.round((l.burnt || 0) * 64), key = `letter${l.count || 1},${step}`, cut = step ? p.order[Math.min(p.whole - 1, Math.round(step / 64 * p.whole))] : -1e9
  const part = stage.part(key, () => { const e = new Sheet(60, 50, 30, 25); for (const [x, y, m, lift, nx, ny, when] of p.dots) {
    const d = when - cut, X = Math.round(x - p.w / 2) + e.ox, Y = Math.round(y - p.h / 2) + e.oy
    if (step === 64 || d < 0) { if (step < 64 && d > -2.4 && grain(X >> 1, Y >> 1) > .35) e.put(X, Y, M.char, 0, 0, grain(X >> 1, Y) > .5 ? -.5 : .8); continue }
    if (d < 1.3) e.put(X, Y, M.ember, 0, 0, 2); else if (d < 2.6) e.put(X, Y, M.ember, 0, 0, .5); else if (d < 5.4) e.put(X, Y, M.char, 0, 0, d < 4 ? 0 : 1.6); else e.put(X, Y, m, nx, ny, lift - (m === M.sheet && d < 10 ? 2.6 : 0)) } return e })
  stage.sprite(part, l.x, l.y)
}
// How everything stands when nothing is going on.
export function rest(time) {
  const nod = i => { const w = time * (1.1 + .5 * grain(i, 3)) + 9 * grain(i, 1); return Math.sin(w * 2.6) * (Math.sin(w * .7) > -.2 ? 1 : .3) }
  return {time, breath: .8 + .8 * Math.sin(time * 1.1), left: {tip: -12, lid: .5, x: 5, y: -3}, mid: {down: 1, lid: .4, look: .3, tip: 0}, right: {tip: 8, lid: 0, x: 3, y: -1}, armL: {elbow: [45, -58], wrist: [42, -43], what: "hold"}, armR: {elbow: [45, -58], wrist: [42, -43], what: "hold"},
    book: {n: 0, turning: 0}, bats: ROOST.map(([x, y, big, nick], i) => ({x: CX + x, y, big, nick, sleeps: i, nod: nod(i), sway: 2 * Math.sin(time * .9 + i * 2), back: true})), bits: []}
}
