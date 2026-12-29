// The cave as the app moves it (../app/ui), recorded for the terminal on the PC: the same Life, the same errand, 24 drawn moments a second. Nothing is drawn or posed here.
import {Stage} from "/stage.js"
import {build, draw, W, H, CX} from "/scene.js"
import {Life} from "/room-life.js"
import {P, dice} from "/play.js"
import {LIGHTS} from "/light.js"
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
const sways = l => l.flock.map(b => b.mode === "hang" ? b.sway + b.push : 0), apart = (a, b) => a.reduce((n, v, i) => n + Math.abs(v - b[i]), 0)
const free = l => !l.busy.leaf && l.s.armR.what === "lie", ready = l => quiet(l) && free(l) && l.s.armR.tap < 0 && l.s.left.lid === .5 && l.s.left.tip === -10 && l.s.left.y === -4 && !l.s.left.look && l.s.right.tip === 8 && l.s.right.y === -1 && !l.s.right.lid && !l.s.right.look
function round(least, most) {                               // the best round of reading, over many beginnings
  let best = null
  for (let seed = 1; seed < 60; seed++) {
    const l = new Reader(seed), seen = new Map()
    for (let n = 0; n < most * 2; n++) { l.step(); if (n < 60 || !ready(l)) continue
      const key = heads(l) + l.s.book.n % PAGES, now = sways(l), was = seen.get(key) || []; for (const [m, then] of was) if (n - m >= least && n - m <= most) { const d = apart(now, then); if (!best || d < best.d) best = {seed, from: m + 1, n: n - m, d} } was.push([n, now]); seen.set(key, was) }
  } return best
}
const READ = round(900, 1500), reading = () => steps(new Reader(READ.seed), READ.from)          // the moment before the first one
const FIRST = heads(steps(reading(), 1)), again = l => ready(l) && heads(l) === FIRST && !l.s.ring && !l.s.book.hot && !l.s.tint.some(v => v > 0)
function closes(l, first, least, most, step) {              // a piece of standing still that closes. first: moments before it may begin
  const seen = []; let best = null
  for (let n = 0; n < first + most * 3; n++) { if (n >= first && quiet(l)) { const s = l.s, key = [s.breath, s.mid.br, s.left.br, s.right.br, s.stone.up].join(), now = sways(l); for (const o of seen) if (o.key === key && n - o.n >= least && n - o.n <= most && (n - o.n) % step === 0) { const d = apart(now, o.now) + (o.n - first) / 6; if (!best || d < best.d) best = {from: o.n, n: n - o.n, d} } seen.push({key, now, n}) } l.step() } return best
}
// ---- the errand as one run, with names at the places where it's cut. l.how says how far the copy is, as in the app
function* errand(l) {
  const b = l.flock[WHO], cut = n => { l.cuts[n] = l.at }; cut("shut"); yield* E.shuts(l); cut("call"); yield* E.lays(l); yield P(3); yield* E.comes(l, b); yield* E.tells(l, b); yield* E.leaves(l, b); cut("away"); while (!l.go) yield 1
  cut("letter"); yield* E.brings(l, b, 1, "box"); yield* E.returns(l, b); yield 4; cut("fire"); l.s.letter = {...l.s.letter, burnt: l.burnt || 0}; yield* tame(l, E.burns(l, "box", () => l.how())); cut("cools"); yield* E.cools(l); yield P(8); yield* E.opens(l); yield* E.resumes(l); cut("reads")
}
// The scraps that fly up from the letter: after one round the same ones again
function* tame(l, g) { for (let n = 0; ; n++) { const r = l.rand; l.rand = dice(977 * (Math.floor(n / 5) % (l.many || 24)) + 5); const x = g.next(); l.rand = r; if (x.done) return; yield x.value } }
const go = (l, n = 1) => { for (let i = 0; i < n; i++) { l.at++; l.step() } return l }
function begun(page = 0, more = {}) { const l = new Reader(SEED); steps(l, 40); for (let i = 0; i < 3000 && !again(l); i++) l.step(); l.s.book.n = page; let k = 0; Object.assign(l, {at: 0, cuts: {}, how: () => (l.burnt || 0) + (k += 1e-9), ...more}); l.run(errand(l), "show"); return l }
const sleeper = page => { const l = new Reader(SEED); steps(l, 40); for (let i = 0; i < 3000 && !again(l); i++) l.step(); l.s.book.n = page; Object.assign(l, {at: 0, cuts: {}}); l.run((function* () { yield* E.sleeps(l); l.cuts.asleep = l.at })(), "show"); return l }
const until = (l, name) => { while (l.cuts[name] === undefined && l.at < 5000) go(l); return l }
const AWAY = closes(until(begun(), "away"), 20, 60, 130, 1)
const away = more => { const l = until(begun(0, more), "away"); go(l, AWAY.from + AWAY.n); l.go = true; return l }          // it comes back at the end of a round
const FIRE = closes(until(away(), "fire"), 34, 200, 260, 5)
const fire = (k, more = {}) => { const l = until(away({burnt: k / LEVELS, many: FIRE.n / 5, ...more}), "fire"); return l }
const ends = l => { for (let i = 0; i < 400 && !again(l); i++) go(l); return l.at }
const length = (l, a, b) => { until(l, b); return l.cuts[b] - l.cuts[a] }
const FILMS = {
  read: () => ({l: reading(), n: READ.n, round: 0, half: true}),
  ...Object.fromEntries([0, 1, 2, 3].map(p => ["shut" + p, () => ({l: go(begun(p), 0), n: length(begun(p), "shut", "call")})])),
  call: () => ({l: until(begun(), "call"), n: length(begun(), "call", "away")}),
  away: () => ({l: until(begun(), "away"), n: AWAY.from + AWAY.n, round: AWAY.from}),
  letter: () => ({l: away({many: FIRE.n / 5}), n: length(away(), "letter", "fire") + FIRE.from, own: true}),
  ...Object.fromEntries(Array.from({length: LEVELS}, (_, k) => ["burn" + k, () => ({l: go(fire(k), FIRE.from), n: FIRE.n, round: 0, own: true})])),
  done: () => { const make = () => { const l = go(fire(LEVELS - 1), FIRE.from + FIRE.n); l.how = () => 1; return l }, a = make(), b = until(make(), "reads"); return {l: a, n: ends(b) - a.at, own: true} },
  ...Object.fromEntries([0, 1, 2, 3].map(p => ["nod" + p, () => ({l: sleeper(p), n: until(sleeper(p), "asleep").at, half: true})])),
  wake: () => { const make = () => { const l = until(sleeper(0), "asleep"); l.run((function* () { yield* E.wakes(l); l.cuts.reads = l.at })(), "show"); return l }, a = make(), b = until(make(), "reads"); return {l: a, n: ends(b) - a.at, half: true} },
  ...Object.fromEntries(STUBS.map((k, i) => ["broke" + i, () => { const make = () => { const l = go(fire(k), FIRE.from + FIRE.n); l.how = () => null; return l }, a = make(), b = until(make(), "reads"); return {l: a, n: ends(b) - a.at, own: true} }])),
}
let film, at
window.begin = name => { try { film = FILMS[name](); at = 0; console.log(film.n, "moments", name === "read" ? JSON.stringify([READ, AWAY, FIRE]) : ""); return "" } catch (e) { return "ERROR " + e.stack } }
// The next moment: its pictures, one for each colour of the fire where that matters. free: here another film can take over. quick: without the pictures
window.next = quick => { try {
  if (at >= film.n) return null; at++; const l = go(film.l), s = l.state, out = {at: at - 1, long: film.n, free: [0, 1, 2, 3, 4].every(i => (l.s.stone["s" + i] || 0) < .15) && !l.busy.leaf && (film.half !== true || l.s.armR.what === "lie"), page: s.book.n % PAGES, round: film.round ?? -1, pics: []}
  if (film.half && (at - 1) % 2 && !l.busy.leaf && at < film.n) return {skip: true}          // while he only reads, half of them are enough. A page falls in all of them
  if (!quick) for (const f of film.own ? LIGHTS : ["box"]) { s.from = f; draw(st, s); out.pics.push(c.toDataURL("image/png")) } s.from = "box"; return out } catch (e) { return "ERROR " + e.stack } }
window.ready = !!st
