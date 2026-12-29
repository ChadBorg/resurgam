// The cave as the app moves it (../app/ui), recorded for the terminal on the PC: the same Life, the same errand, 24 drawn moments a second. Nothing is drawn or posed here.
import {Stage} from "/stage.js"
import {build, draw, W, H, CX} from "/scene.js"
import {Life} from "/room-life.js"
import {P, dice} from "/play.js"
import {LIGHTS} from "/light.js"
import {REST} from "/flames.js"
import {sleeps} from "/roost.js"
import * as E from "/errand.js"
const c = document.querySelector("canvas"); let st
try { st = new Stage(c, W, H); build(st) } catch (e) { console.log(e.stack) }
const SEED = 7, WHO = 5, PAGES = 4, LEVELS = 16, STUBS = [1, 5, 9, 13]          // how finely the fire follows the copy, and where it is when a copy breaks off
class Reader extends Life {
  constructor(seed) { super(seed, {born: true}); Object.defineProperty(this, "hurry", {get: () => false, set() {}}) }
  *reading() { const h = this.s.mid; for (;;) { for (let line = this.between(4, 6); line > 0; line--) yield* this.line(); yield* this.leaf(); h.look = -1; yield 6 } }          // shorter pages, so that four of them make a round
}
const steps = (l, n) => { for (let i = 0; i < n; i++) l.step(); return l }
// ---- what looks alike, so that a round closes and nothing jumps where one film goes over into the next
const head = h => [h.tip, h.lid, h.x, h.y, h.look || 0, h.ear || 0, h.jaw || 0, h.br, h.read || 0, h.down || 0].join(), heads = l => [head(l.s.left), head(l.s.right), head(l.s.mid), l.s.breath].join("|")
const dark = l => [0, 1, 2, 3, 4].every(i => (l.s.stone["s" + i] || 0) < .02) && l.s.staff.drop < 0 && !l.s.staff.close, quiet = l => dark(l) && l.flock.every(b => b.mode !== "hang" || !b.nod && !b.wake)
// What moves by itself, as numbers, the heavier the more of the picture goes along: his breath and his heads, the light of each group, its flames, the flock. apart: how much another moment differs in that
const pose = h => [2 * (h.tip || 0), 6 * h.y || 0, 4 * (h.lid || 0), 3 * (h.look || 0), 4 * (h.ear || 0), 6 * (h.jaw || 0), 20 * h.br, 20 * (h.down || 0)]
const looks = l => [30 * l.s.breath, ...pose(l.s.left), ...pose(l.s.right), ...pose(l.s.mid), ...l.air.glow.flatMap(g => [80 * g.k, g.x, g.y]), ...l.air.flames.flat().flatMap(f => [f.high, f.tip]), ...l.flock.flatMap(b => b.mode === "hang" ? [b.sway + b.push, b.breath, 3 * (b.turn || 0), b.ear || 0, 3 * (b.yawn || 0)] : [0, 0, 0, 0, 0])], apart = (a, b) => a.reduce((n, v, i) => n + Math.abs(v - b[i]), 0)
const STILL = l => [...looks(l).slice(0, 25), ...l.air.glow.flatMap(() => [80, 0, 0]), ...l.air.flames.flat().flatMap(f => [REST[f.size], 0]), ...l.flock.flatMap(() => [0, 0, 0, 0, 0])]
// A round has to end where it began, and a dozen flames never do that by chance: in its last moments they are led there, a point at a time. left: how many moments are still to come
const hold = (v, to, r) => Math.max(to - r, Math.min(to + r, v)), shapes = l => ({flames: l.air.flames.map(g => g.map(f => ({...f}))), glow: l.air.glow.map(g => ({...g})), bats: l.flock.map(b => ({...b}))}), LED = 40
function eases(l, goal, left) {
  l.air.flames.forEach((g, i) => g.forEach((f, k) => { const to = goal.flames[i][k]; for (const n of ["high", "tip"]) f[n] = hold(f[n], to[n], Math.floor(left / 3)); if (left < 14) f.torn = 0; if (left < 8 && f.lick !== to.lick) f.lick = left > 3 ? 0 : to.lick }))
  l.air.glow.forEach((g, i) => { const to = goal.glow[i]; g.k = hold(g.k, to.k, left * .02); g.x = hold(g.x, to.x, left * .8); g.y = hold(g.y, to.y, left * .3) })
  l.flock.forEach((b, i) => { const to = goal.bats[i]; if (b.mode !== "hang" || to.mode !== "hang") return; const sway = hold(b.sway + b.push, to.sway + to.push, left / 8); b.sway = sway - b.push; for (const n of ["breath", "turn", "ear", "shiver", "yawn"]) b[n] = hold(b[n] || 0, to[n] || 0, Math.floor(left / 4)) })
}
// Through such a round and out of it again: from there on they move by themselves, beginning as they stand
function through(l, from, n) {
  go(l, from + 1); const goal = shapes(l); for (let left = n - 1; left > 0; left--) { go(l); if (left < LED) eases(l, goal, left) }
  for (const f of l.air.flames.flat()) Object.assign(f, {lean: f.tip / Math.max(3, f.high - 1) / .92, vLean: 0, h: f.high / REST[f.size], vH: 0}); return l
}
const free = l => !l.busy.leaf && l.s.armR.what === "lie", ready = l => quiet(l) && free(l) && l.s.armR.tap < 0 && l.s.left.lid === .5 && l.s.left.tip === -10 && l.s.left.y === -4 && !l.s.left.look && l.s.right.tip === 8 && l.s.right.y === -1 && !l.s.right.lid && !l.s.right.look
// A line begins and all three breathe in: that comes back soon after everything he does, so no film has to wait long for its end
const begins = ({s}) => s.mid.look === -1 && s.breath && s.mid.br && s.left.br && s.right.br
function round(least, most) {                               // the best round of reading, over many beginnings
  let best = null
  for (let seed = 1; seed < 60; seed++) {
    const l = new Reader(seed), seen = new Map()
    for (let n = 0; n < most * 2; n++) { l.step(); if (n < 60 || !ready(l) || !begins(l)) continue
      const key = heads(l) + l.s.book.n % PAGES, now = looks(l), was = seen.get(key) || []; for (const [m, then] of was) if (n - m >= least && n - m <= most) { const d = apart(now, then); if (!best || d < best.d) best = {seed, from: m + 1, n: n - m, d} } was.push([n, now]); seen.set(key, was) }
  } return best
}
const READ = round(1100, 1500), reading = () => steps(new Reader(READ.seed), READ.from)          // the moment before the first one
const OPEN = steps(reading(), 1), FIRST = heads(OPEN), again = l => ready(l) && heads(l) === FIRST && !l.s.ring && !l.s.book.hot && !l.s.tint.some(v => v > 0)
function closes(l, first, least, most, step) {              // a piece of standing still that closes. first: moments before it may begin
  const seen = []; let best = null
  for (let n = 0; n < first + most * 3; n++) { if (n >= first && quiet(l)) { const s = l.s, key = [s.breath, s.mid.br, s.left.br, s.right.br, s.stone.up].join(), now = looks(l); for (const o of seen) if (o.key === key && n - o.n >= least && n - o.n <= most && (n - o.n) % step === 0) { const d = apart(now, o.now) + (o.n - first) / 2; if (!best || d < best.d) best = {from: o.n, n: n - o.n, d} } seen.push({key, now, n}) } l.step() } return best
}
// ---- the errand as one run, with names at the places where it's cut. l.how says how far the copy is, as in the app
function* errand(l) {
  const b = l.flock[WHO], cut = n => { l.cuts[n] = l.at }; cut("shut"); yield* E.shuts(l); cut("call"); yield* E.lays(l); yield P(3); yield* E.comes(l, b); yield* E.tells(l, b); yield* E.leaves(l, b); cut("away"); while (!l.go) yield 1
  cut("letter"); yield* E.brings(l, b, 1, "box"); yield* E.returns(l, b); yield 4; cut("fire"); l.s.letter = {...l.s.letter, burnt: l.burnt || 0}; yield* tame(l, E.burns(l, "box", () => l.how())); cut("cools"); yield* E.cools(l); yield P(8); yield* E.opens(l); if (l.luck) l.rand = dice(l.luck); yield* E.resumes(l); cut("reads")
}
// The scraps that fly up from the letter: after one round the same ones again
function* tame(l, g) { for (let n = 0; ; n++) { const r = l.rand; l.rand = dice(977 * (Math.floor(n / 5) % (l.many || 24)) + 5); const x = g.next(); l.rand = r; if (x.done) return; yield x.value } }
// Where every errand begins: he reads, and nothing in the cave moves more than it must
const CALM = (() => { let best = null; for (let seed = 1; seed < 16; seed++) { const l = new Reader(seed); for (let n = 1; n < 1200; n++) { l.step(); if (n < 40 || !again(l) || !l.flock.every(sleeps)) continue; const d = apart(looks(l), STILL(l)); if (!best || d < best.d) best = {seed, n, d} } } return best })(), calm = () => steps(new Reader(CALM.seed), CALM.n)
const go = (l, n = 1) => { for (let i = 0; i < n; i++) { l.at++; l.step() } return l }
function begun(page = 0, more = {}) { const l = calm(); l.s.book.n = page; let k = 0; Object.assign(l, {at: 0, cuts: {}, how: () => (l.burnt || 0) + (k += 1e-9), ...more}); l.run(errand(l), "show"); return l }
const sleeper = page => { const l = calm(); l.s.book.n = page; Object.assign(l, {at: 0, cuts: {}}); l.run((function* () { yield* E.sleeps(l); l.cuts.asleep = l.at })(), "show"); return l }
const until = (l, name) => { while (l.cuts[name] === undefined && l.at < 5000) go(l); return l }
const AWAY = closes(until(begun(), "away"), 20, 60, 130, 1)
const away = more => { const l = until(begun(0, more), "away"); through(l, AWAY.from, AWAY.n); l.go = true; return l }          // it comes back at the end of a round
const FIRE = closes(until(away(), "fire"), 34, 200, 260, 5)
const fire = (k, more = {}) => { const l = until(away({burnt: k / LEVELS, many: FIRE.n / 5, ...more}), "fire"); return l }
// A film that leads back to reading: of some ways to go on, the one that gets there soonest
function back(make, more) {
  let best = null; for (let luck = 1; luck < 30; luck++) { const l = until(make(luck), "reads"); for (let i = 0; i < (best ? best.at - l.at : 300) && !again(l); i++) go(l); if (again(l) && (!best || l.at < best.at)) best = {luck, at: l.at} }
  if (!best) throw Error("he never gets back to his book"); const l = make(best.luck); return {l, n: best.at - l.at, goal: shapes(OPEN), ...more}
}
const length = (l, a, b) => { until(l, b); return l.cuts[b] - l.cuts[a] }
const FILMS = {
  read: () => ({l: reading(), n: READ.n, round: 0, lies: true, next: go(begun(), 1)}),
  ...Object.fromEntries([0, 1, 2, 3].map(p => ["shut" + p, () => ({l: go(begun(p), 0), n: length(begun(p), "shut", "call")})])),
  call: () => ({l: until(begun(), "call"), n: length(begun(), "call", "away")}),
  away: () => ({l: until(begun(), "away"), n: AWAY.from + AWAY.n, round: AWAY.from, next: go(away(), 1)}),
  letter: () => ({l: away({many: FIRE.n / 5}), n: length(away(), "letter", "fire") + FIRE.from, own: true}),
  ...Object.fromEntries(Array.from({length: LEVELS}, (_, k) => ["burn" + k, () => ({l: go(fire(k), FIRE.from), n: FIRE.n, round: 0, own: true, next: go(through(fire(LEVELS - 1), FIRE.from, FIRE.n), 1)})])),
  done: () => back(luck => { const l = through(fire(LEVELS - 1), FIRE.from, FIRE.n); l.how = () => 1; l.luck = luck; return l }, {own: true}),
  ...Object.fromEntries([0, 1, 2, 3].map(p => ["nod" + p, () => ({l: sleeper(p), n: until(sleeper(p), "asleep").at, lies: true})])),
  wake: () => back(luck => { const l = until(sleeper(0), "asleep"); l.rand = dice(luck); l.run((function* () { yield* E.wakes(l); l.cuts.reads = l.at })(), "show"); return l }, {lies: true}),
  ...Object.fromEntries(STUBS.map((k, i) => ["broke" + i, () => back(luck => { const l = through(fire(k), FIRE.from, FIRE.n); l.how = () => null; l.luck = luck; return l }, {own: true})])),
}
// Every point of what has just been drawn, four bytes each
const flat = Object.assign(document.createElement("canvas"), {width: W, height: H}).getContext("2d", {willReadFrequently: true})
function points() { flat.drawImage(c, 0, 0); const d = flat.getImageData(0, 0, W, H).data; let t = ""; for (let i = 0; i < d.length; i += 24576) t += String.fromCharCode(...d.subarray(i, i + 24576)); return btoa(t) }
let film, at
window.begin = name => { try { film = FILMS[name](); film.to = film.next && looks(film.next); at = 0; console.log(film.n, "moments", name === "read" ? JSON.stringify([READ, CALM, AWAY, FIRE]) : ""); return "" } catch (e) { return "ERROR " + e.stack } }
// The next moment: its pictures, one for each colour of the fire where that matters. free: here another film can take over, near: how much what moves by itself then jumps. quick: without the pictures
window.next = quick => { try {
  if (at >= film.n) return null; at++; const l = go(film.l); if (film.goal && film.n - at + 1 < LED) eases(l, film.goal, film.n - at + 1); if (at - 1 === film.round) film.goal = shapes(l)
  const s = l.state, out = {at: at - 1, near: film.to && Math.round(apart(looks(l), film.to)), long: film.n, free: [0, 1, 2, 3, 4].every(i => (l.s.stone["s" + i] || 0) < .15) && !l.busy.leaf && (!film.lies || l.s.armR.what === "lie"), page: s.book.n % PAGES, round: film.round ?? -1, pics: []}
  if (!quick) for (const f of film.own ? LIGHTS : ["box"]) { s.from = f; draw(st, s); out.pics.push(points()); if (window.png) (out.png ||= []).push(c.toDataURL()) } s.from = "box"; return out } catch (e) { return "ERROR " + e.stack } }
window.ready = !!st
