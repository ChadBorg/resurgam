// The lower screen: his cave. It moves in drawn moments, 24 a second while something happens, half of them when he only reads, three when he sleeps, none when nobody looks.
// What's being copied never waits for him: the numbers come from the shell, he plays along behind them.
import {Stage} from "./stage.js"
import {build, draw, W, H, CX, GY} from "./scene.js"
import {RATE, clamp} from "./play.js"
import {Life, GROWN} from "./room-life.js"
import {born} from "./birth.js"
import * as E from "./errand.js"
import {about, makes} from "./about.js"
import * as A from "./away.js"
import {Ear} from "./heard.js"
import {Hands} from "./hands.js"
import {Desk} from "./pen.js"
import {Walled} from "./walled.js"
import {Whims} from "./quirks.js"
import {APART, FIRST, LATER, SLEEP, TONIGHT} from "./pace.js"
import {Rings} from "./rings.js"
import {Opening} from "./opening.js"
import {slip, tries} from "./dom.js"
import {has} from "./has.js"
import {matches} from "./ringed.js"
import {calendar} from "./calendar.js"
import {Evening} from "./evening.js"
import {WAIT} from "./ahead.js"
const back = function* (l) { yield 12; yield* E.takesUp(l); yield* E.resumes(l) }          // he sits for a moment, takes his book up again and reads on
const PLACE = {box: "box", go: "go", thor: "thor", app: "thor"}, over = j => /done|failed|stopped/.test(j.state)
// How far the files of one letter are together, 0 to 1. null: nothing of it moves any more, and not everything arrived.
// What failed or was stopped doesn't count while others move; at the end one that failed breaks the letter, one that somebody stopped on purpose doesn't, unless nothing is left.
// It has to end in 1 or null each time: the fire waits for that, and nothing else gets its scene before.
export function together(all) {
  const live = all.filter(j => !/failed|stopped/.test(j.state)); if (!live.length || live.every(over) && all.some(j => j.state === "failed")) return null
  const known = live.every(j => j.size > 0), size = j => known ? j.size : 1; return live.reduce((n, j) => n + (j.state === "done" ? 1 : clamp(j.part || 0, 0, .999)) * size(j), 0) / live.reduce((n, j) => n + size(j), 0)
}
const LATE = 300          // ms. What is told from the other screen is here in a few
export class Cave {
  constructor(root) {
    this.root = root; const c = this.c = document.createElement("canvas"); c.style.cssText = "position:absolute;image-rendering:pixelated;background:#050308"; root.replaceChildren(c); this.setUp()
    c.addEventListener("webglcontextlost", e => { e.preventDefault(); this.stage = null }); c.addEventListener("webglcontextrestored", () => { this.setUp(); this.paint() })
    this.fits = () => { const k = devicePixelRatio || 1, n = Math.max(1, Math.round(Math.min(innerWidth * k / W, innerHeight * k / H))), w = W * n / k, h = H * n / k; Object.assign(c.style, {width: w + "px", height: h + "px", left: Math.round((innerWidth - w) / 2 * k) / k + "px", bottom: "0"}); this.k = n / k; this.walled?.fits() }; this.fits(); addEventListener("resize", this.fits)
    this.seen = () => { if (document.hidden) { this.opening?.ends(); this.evening?.ends(); this.rests(); if (this.life) matches(this.life) } else this.goes() }; document.addEventListener("visibilitychange", this.seen); this.touched = e => this.touch(e); c.addEventListener("pointerdown", this.touched)
    this.jobs = new Map(); this.last = 0; this.n = 0; this.heat = 0; this.low = false; this.ends = []
  }
  setUp() { this.stage = new Stage(this.c, W, H); this.drawn = this.ahead = null; build(this.stage) }
  async start(now) {
    let seed = Date.now() % 1e6, busy = false; for (const j of now.copies || []) { if (over(j)) this.jobs.set(j.id, {...j, told: true}); else { busy = true; this.jobs.set(j.id, j) } }
    const h = Shell.he?.(), gone = !!h && !h.here          // he's on another device just now: the chair is empty. How his staff came to be is told another time
    let fresh = !gone; if (fresh) try { fresh = !sessionStorage.getItem("born"); sessionStorage.setItem("born", "1") } catch { /* then it's always the first time */ } if (has.what !== "staff") fresh = false          // how his old staff came to be isn't told while he has another one
    const l = this.life = new Life(seed, {born: busy || !fresh}); l.hot = this.heat; this.whims = new Whims(this); this.rings = new Rings(); this.opening = new Opening(this); this.evening = l.evening = new Evening(this); this.ear = new Ear(l); l.onSound = (...a) => this.ear.says(...a); this.ear.start(); l.onFeel = n => Shell.feel?.(n); l.onSlip = slip; this.wire()
    if (gone) { this.at = h.at; this.gone = true; A.empty(l, h.at) }
    if (!busy && fresh) { this.opens = true; const who = l.pick(l.flock); this.act(function* () { yield 30; yield* born(l, who) }) } else if (busy) this.wants(true)
    if (busy) l.step(); this.active = Shell.clock(); this.paint(); if (!document.hidden) this.goes()          // the first picture has the letter already, or he'd be seen reading for one moment
  }
  // Whatever was told before there was somebody to hear it comes at once, in the middle of the line that sets its ear. So first he gets his hands, then he listens
  wire() {
    this.hands = new Hands(this.root); if (this.felt) this.hands.feels(this.felt); this.walled = new Walled(this); this.hands.onSound = (...a) => this.ear.says(...a)
    Shell.onCopy = j => this.copy(j); Shell.onForgot = ids => { for (const id of ids || []) this.jobs.delete(id) }; Shell.onTell = (w, when) => this.told(w, when); Shell.onNews = n => { this.heard?.(n); this.wakes() }; Shell.onHe = h => this.he(h); Shell.onState = () => {}
    Shell.onSense = s => { this.felt = s; this.hands?.feels(s); const was = this.heat; this.heat = s.heat || 0; if (was > 1 && this.heat < 2) this.rested = Shell.clock() + 1000 * APART; if (this.life) this.life.hot = this.heat; this.low = !!s.saver || !s.plugged && s.battery != null && s.battery < 16 }; Shell.sense?.(true)
    Shell.onTight = () => { this.evening?.forgets(); this.lets(600e3) }
    const on = s => /^(on|again)$/.test(s?.state), looks = s => { if (on(this.look) && !on(s)) calendar.streamed(); this.look = s; if (this.opening.sees(s)) this.walled.waits(s); else this.sights() }; Shell.onSight = looks; Shell.onNumbers = n => this.hands.numbers(n); Shell.onKeyboard = () => { if (!this.opening.touched()) this.hands.types() }; if (Shell.sight) looks(Shell.sight())
  }
  // The hands for the other screen, as it is just now, and the wall behind them. While he opens it they wait (opening.js)
  sights() { const s = this.look || {state: "none"}; this.ear.quiet = /^(on|again)$/.test(s.state); this.walled.sight(s, !!this.opening.over); this.hands.show(s); this.walled.words(this.hands.box && this.hands.tells) }
  screens() { this.fits(); if (!Shell.screens().both) this.pens(false) }
  // Somebody writes in a field on the page above: our keyboard lies here for it, over the cave, and what is pressed goes up there (pen.js)
  pens(on) { if (!on) { this.pen?.ends(); this.pen = null } else this.pen ||= new Desk(this.root, {key: (code, down) => Shell.tell({typed: [code, down]}), text: words => Shell.tell({typed: words})}, () => { this.pens(false); Shell.tell({typed: null}) }) }
  // ends: whoever hangs something in here says how it's taken away again
  stop() { this.pens(false); for (const f of this.ends.splice(0)) tries(f); this.opening?.ends(); this.evening?.ends(); this.hands?.ends(); this.walled?.ends(); this.rests(); this.ear?.stop(); this.rings?.stop(); removeEventListener("resize", this.fits); document.removeEventListener("visibilitychange", this.seen); Shell.sense?.(false); this.c.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext(); this.stage = this.ahead = null }          // a game may be next: nothing of what was drawn stays in memory
  // ---- the clock of the cave. If a picture took too long, the moments it has cost are made up for, up to three at once, and only the last of them is painted: so a dear scene shows fewer pictures, but he's never slower than his sounds
  goes() { if (this.covered) return; clearTimeout(this.lies); clearTimeout(this.sweeps); if (this.timer) return; if (this.until) this.until = Math.max(this.until, Shell.clock() + 9000); this.due = performance.now(); const beat = () => { const now = performance.now(); let n = 0; while (this.due <= now && n < 3) { this.due += 1000 / RATE; this.counted(this.due > now || n === 2); n++ } if (this.due < now) this.due = now; this.timer = setTimeout(beat, Math.max(1, this.due - performance.now())) }; this.timer = setTimeout(beat, 1) }
  // Nobody looks. If that lasts longer than a minute, the memory is somebody else's
  rests() { clearTimeout(this.timer); clearTimeout(this.lies); clearTimeout(this.sweeps); this.timer = 0; this.lies = setTimeout(() => this.lets(), 60e3); const on = () => { if (this.tidies()) this.sweeps = setTimeout(on, 1000 / RATE) }; on() }
  // The keyboard lies over all of him: that's as if nobody looked. When it begins to go he moves at once, so that what's seen first is a new picture. In something rare the clock isn't his, then nothing happens here. While he opens another screen he's before all of it, and his clock goes on until he's through (opening.js)
  covers(on) { this.covered = on; if (on) { if (this.opening?.on) return; if (this.life && !!this.gone !== !!this.life.s.away) this.passes(); return this.rests() } if (document.hidden) return; this.goes(); if (this.timer) { this.moment(); this.paint() } }
  // He's called away, or comes back, while something lies over his cave: then he does that at once and unheard. Otherwise he'd only set off when it goes, long after he has come to the other device, and there would be two of him
  passes() { const l = this.life, {onSound, onFeel} = l; l.onSound = l.onFeel = () => {}; try { for (let i = 0; this.busy && i < 1500; i++) l.step() } finally { Object.assign(l, {onSound, onFeel}) } }
  // What his moments cost while he reads, while the next round is drawn beside it, and while he's up: on average, the longest, how many took over 8 ms. And how often the drawing has waited for the list above.
  // One line in the log for every round, when he sits again: only the device itself can tell. Nothing but small letters, numbers, dots, commas and blanks
  counted(last) { const l = this.life, what = l.up && this.busy && !l.s.seat ? "up" : this.busy || l.asleep || l.s.away ? "" : this.ahead ? "ahead" : "reads", t = performance.now(); this.moment(last); if (!what) return; const ms = performance.now() - t, c = (this.cost ||= {})[what] ||= [0, 0, 0, 0]; c[0]++; c[1] += ms; c[2] = Math.max(c[2], ms); if (ms > 8) c[3]++ }
  says() { const c = this.cost || {}; this.cost = null; Shell.log?.("round " + ["reads", "ahead", "up"].filter(k => c[k]).map(k => `${k} ${(c[k][1] / c[k][0]).toFixed(1)} ${c[k][2].toFixed(0)} ${c[k][3]}`).concat(`waited ${this.waited || 0}`).join(", ")); this.waited = 0 }
  moment(last = true) {
    const l = this.life; this.tidies(); l.step(); this.opening.moment(); this.ear.moment(); if (this.hurry && this.jobs.size || l.called && this.busy || l.dozes && this.roused) l.step(); this.n++; if (!this.busy && !l.asleep && !l.dozes && Shell.clock() - this.active > SLEEP * 1000) this.sleeps(); this.reads(); const whim = this.whims?.moment(); if (whim) this.own((l, o) => this.whims.plays(whim, o.called))
    const warm = this.heat > 1 || this.low, own = l.up || l.quirk, every = l.asleep && !this.busy ? 8 : !this.busy || warm && l.quirk ? (warm ? 4 : 2) : this.heat > 2 || own && (warm || l.calm) ? 2 : 1; if (this.n % every === 0) this.owes = true; if (!last) return; if (this.owes) { this.owes = false; this.paint() } else if (this.ahead) this.bites()
  }
  // The drawings in memory (stage.js). There's more room for them from the moment one of his big scenes gets ready until it's over, and in the middle of one nothing is thrown out but what the one before it has left. After it, and while he reads, it's done bit by bit
  tidies() { const s = this.stage; if (!s?.tidies) return false; const on = this.evening?.on || this.opening?.on || this.opening?.over; s.roomy = !!(on || this.big || this.opening?.near); return s.tidies(on || this.big ? 1 / 0 : undefined) }
  // Does he only read just now, so that something may be painted for later? Not when somebody wants something, and not when it costs too much. warm: also when it's warm, for what only the warmth brings
  idle(warm) { const l = this.life; return !(!l || !this.stage || this.busy || this.asked || this.gone || this.low || Shell.clock() < (this.tight || 0) || !warm && this.heat > 1 || this.ear.quiet || l.asleep || l.dozes || l.called || l.up || l.quirk || l.s.away) }
  // May he do something of his own? One place says it for everything he does besides reading: when he's idle, and has read for a while since the last thing, whatever that was (pace.js)
  free(warm) { return this.idle(warm) && Shell.clock() >= (this.rested || 0) }
  // He reads, and when it has been long enough he gets up: to the shelf, about the room. until: when that is, by the shell's clock. He waits until what he'll look like is painted.
  // First his book is painted for later. Then his next round and his next habit, whichever comes sooner
  // big: one of his big scenes may come today. Then it is what he gets up for, and comes as soon as it's painted and he has read a little, so nothing else is painted before it
  // first: he hasn't had a habit yet since the cave was opened. Then that comes before he gets up, and is painted before his round, whatever the dice say. A round takes two or three minutes, and painting one takes a slow device longer still: with the round first, those who had just opened the cave saw nothing but that for five minutes and more
  reads() {
    const l = this.life, w = this.whims, now = Shell.clock(), big = this.evening.due || null; if (this.busy && !l.quirk || l.asleep || l.dozes || l.s.away) { this.until = 0; return }
    if (big !== (this.big || null)) { this.big = big; this.until = 0; this.ahead = this.drawn = null; if (w) w.made = null; this.stage?.over(); if (big) this.opening.gives(); else this.evening.forgets() }          // whatever is painted just now can wait, and what was painted for his round may have to make room. When it isn't to come after all nobody wants the rest of it
    this.until ||= now + 1000 * l.between(...(big ? TONIGHT : this.walked ? LATER : FIRST)); if (!this.idle()) return; const round = big ? !this.evening.ready : l.plan == null || this.drawn !== l.plan, first = !!w && !w.had && !big
    if (!this.ahead) { const habit = w && w.made !== this.stage; if (!big && !this.opening.lost && (this.ahead = this.opening.wants(this.stage))) { /* the file with what he does when another screen opens comes before everything: it's in within a second, and many open one as soon as they're here */ } else if (w && w.book !== this.stage) this.ahead = w.books(this.stage); else if (big) { /* nothing but that, also when all of it is there: whatever another scene paints takes it away again (stage.js, holds) */ if (round) this.ahead = this.evening.wants(this.stage) } else if ((this.ahead = this.opening.wants(this.stage))) { /* next is what he does when another screen opens: nobody knows when that is */ } else if (habit && (first || !round || now + 1000 * w.left / RATE < this.until)) this.ahead = w.makes(this.stage); else if (round) this.ahead = this.rounds() }
    if (now > this.until && !round && !first && this.free() && (!big || this.evening.may(big))) this.roams(big)
  }
  *rounds() { const l = this.life, plan = l.plan ??= Math.floor(l.rand() * 1e9); try { yield* makes(this.stage, l) } finally { this.drawn = plan } }
  // big: which of his big scenes it is. For the gun he gets up and comes back with the ring, the staff begins while he reads
  roams(big = null) { const me = this; this.walked ||= !big; this.own(function* (l, o) { try { yield* big === "grand" ? me.evening.plays(big) : about(l, {...o, ring: !!big}) } finally { me.says(); me.stage?.over(); if (me.whims) me.whims.made = null } }) }
  // Something of his own, make(life, {called}): called() says that somebody wants him, and then he's back in his chair within a second
  own(make) { const l = this.life; this.act(() => make(l, {called: () => !!this.asked || !!l.called || this.plays.length > 0})) }
  // What was painted for later is let go. pause: and so many milliseconds nothing is painted for later either, because the device needs its memory for something else. So he stays in his chair and reads
  lets(pause = 0) { this.stage?.lets(); this.ahead = this.drawn = null; if (this.opening) this.opening.made = null; if (this.evening) this.evening.made = null; if (this.whims) this.whims.made = this.whims.book = null; if (pause) this.tight = Shell.clock() + pause }
  // What he'll need for it is drawn beforehand, a bite at a time and between two pictures, a larger one when it's for his big scene: the files above may share this thread, and a coat drawn in the middle of a step would hold up their list. While that moves nothing is drawn at all
  bites() { if (!this.idle() || this.opening.near) return; if (Shell.clock() < (this.still || 0)) { this.waited = (this.waited || 0) + 1; return } this.stage.start(); const t = performance.now(); try { do { const r = this.ahead.next(); if (r.done) { this.ahead = null; return } if (r.value === WAIT) return } while (performance.now() - t < (this.big ? 8 : 3)) } catch (e) { this.ahead = null; slip(e) } }
  // quiet: only for a sheet that's laid before the cave (opening.js), the candles beside the sticks aren't told
  paint(quiet) { if (this.stage && this.life) { draw(this.stage, this.life.state); if (!quiet) this.rings?.says(this.stage, this.life) } }
  // One play after the other. Whatever is asked for meanwhile waits its turn.
  // If one has a mistake in it, that goes into the log, he sits in his chair as if nothing had been (or it's empty, if he's called away), and the next one comes
  act(make) { const me = this, l = this.life; (this.plays ||= []).push(make); if (this.busy) return; this.busy = true; l.run((function* () { while (me.plays.length) { const opens = me.opens; me.opens = false; try { yield* me.plays.shift()() } catch (e) { slip(e); l.sits(); if (me.gone && !me.plays.length) A.empty(l, me.at) } if (!opens) me.rested = Shell.clock() + 1000 * APART } me.busy = false })(), "show") }
  wakes() { this.active = Shell.clock(); if (this.life?.dozes) { if (!this.roused) this.life.run(E.pricks(this.life), "pricks"); this.roused = true } else if (this.life?.asleep) { const l = this.life; if (l.s.away) l.asleep = false; else this.act(() => E.wakes(l)) } }
  // Somebody may want him while he's still nodding off: then he takes his book up again, or sees to what was asked
  sleeps() { const l = this.life, me = this; if (l.s.away) l.asleep = true; else this.act(function* () { me.roused = false; const waits = () => me.plays.length > 0 || l.called; yield* E.sleeps(l, () => me.roused || waits()); if (me.roused && !waits()) yield* l.asleep ? E.wakes(l) : back(l) }) }
  // ---- there's only one of him: he goes when another device calls him, and comes back. What he's doing goes on a little faster until he can go; a letter that burns he leaves to one of them at once
  he(h) { if (!h || !this.life) return; this.at = h.at || this.at; const gone = !h.here; if (gone === !!this.gone) return; this.gone = gone; this.active = Shell.clock(); const early = this.life.n < 120, me = this; const calls = () => { const s = this.life.s; this.life.called = this.gone && !(s.away && s.seat) }; if (early) this.life.later(36, calls); else calls(); this.act(function* () { if (early) yield 36; yield* me.settles() }); if (this.covered) this.passes() }          // just opened: the first news may say he's away, and a moment later he's called here. Between two seals nobody is in the picture either, but then his chair has no book on it
  *settles() {
    const l = this.life; if (this.gone === !!l.s.away) { l.called = false; if (!this.gone && l.s.book.edge) { yield* E.opens(l); yield* E.resumes(l) } return }
    if (this.gone) { l.called = false; yield* A.goes(l, this.at); return }
    const n = this.lying && this.sum(this.lying), on = n != null && n < 1 ? this.lying : null; this.lying = null; const who = on && this.jobs.get(on[0]); l.asleep = false; l.s.from = this.at || l.s.from
    if (on) { for (const id of on) { const j = this.jobs.get(id); if (j) j.told = false } yield* A.comes(l, {count: on.length, from: this.place(who), already: Math.min(.98, n)}); yield* this.errand(true) } else { yield* A.comes(l); if (![...this.jobs.values()].some(j => !j.told)) { yield* E.opens(l); yield* E.resumes(l) } }
  }
  place(j) { return PLACE[String(j?.from).split(":")[0]] || "box" }
  // He isn't here, and something is sent: one of them fetches the letter and lays it on his book. Nobody burns it; how far it is, the other screen says
  *alone(midway) {
    const l = this.life, fell = this.fell && Shell.clock() - this.fell.when < 2500 ? this.fell : null; this.fell = null; l.asleep = false; let b = fell ? E.stranger(l, fell) : null; if (b) l.run(E.circles(l, b), "circles")
    for (;;) {
      const {from, ids} = this.next(); if (!ids.length) break; const old = (this.lying || []).filter(id => !over(this.jobs.get(id) || {state: "done"})), all = [...old, ...ids], count = Math.max(all.length, (l.s.seat?.letter?.count || 0) + (old.length ? ids.length : 1))
      if (midway) { l.s.from = from; l.s.seat.letter = {count: ids.length, burnt: 0, x: E.ON[0], y: E.ON[1]}; this.lying = ids; midway = false; continue }
      if (b) { while (b.y > -60 || !b.phase) yield 1; for (let i = 0; i < 20; i++) yield 1; l.stop("circles"); b.under = false } else { b = l.pick(l.flock.filter(o => o.mode === "hang" && Math.abs(o.r.x) < 115)) || l.flock.find(o => o.mode === "hang"); l.stop("bat" + b.i); yield* l.stirs(b); yield* l.drop(b) }
      yield* E.leaves(l, b, true); for (let i = 0; i < 20 || this.sum(ids) === 0 && !l.called && this.gone; i++) yield 1
      yield* E.brings(l, b, Math.min(4, count), from, 0, true); this.lying = all; yield* E.returns(l, b); b = null; if (this.sum(all) === null) yield* this.broken()
      if (!this.gone) break
    }
  }
  *broken() { this.lying = null; yield* A.crumbles(this.life) }
  // ---- what the shell tells
  copy(j) { const was = this.jobs.get(j.id); this.jobs.set(j.id, {...was, ...j, told: !!was?.told && !(over(was) && !over(j))}); this.active = Shell.clock(); if (!was || was.told && !over(j)) this.wants(); if (this.gone && this.lying?.includes(j.id) && this.sum(this.lying) === null && !this.busy) this.act(() => this.broken()) }
  // A knock counts only now: one that comes late (this page wasn't there yet, or slept) isn't played any more
  told(w, when) { if (!w) return; if (w.pen !== undefined) return this.pens(w.pen); this.active = Shell.clock(); if (w.moves) this.still = Shell.clock() + 700; if (w.wall != null) this.ear?.walls(!!w.wall); if (w.bone > 0 && !(Shell.clock() - when > LATE)) this.hands?.onSound?.("bone", Math.min(1.2, w.bone)); if (w.fell) this.fell = {x: (w.fell.at * 1920 - 340) / 5 - CX, n: w.fell.n || 0, when: Shell.clock()}; if (w.see && !this.busy) this.life.glance?.(w.at) }
  wants(midway) { if (this.asked) return; this.asked = true; this.hurry = true; const me = this; this.act(function* () { me.hurry = false; try { yield* me.errand(midway) } catch (e) { me.asked = false; throw e } }) }
  // What one letter stands for: everything that's under way from the same device
  next() { const all = [...this.jobs.values()].filter(j => !j.told), from = PLACE[String(all[0]?.from).split(":")[0]] || "box", set = all.filter(j => (PLACE[String(j.from).split(":")[0]] || "box") === from); for (const j of set) j.told = true; return {from, ids: set.map(j => j.id)} }
  sum(ids) { return together(ids.map(id => this.jobs.get(id)).filter(Boolean)) }
  *errand(midway) {
    if (this.life.s.away) { yield* this.alone(midway); this.asked = false; if ([...this.jobs.values()].some(j => !j.told)) this.wants(); return }
    const l = this.life; if (l.asleep) yield* E.lifts(l); let b = null; const pick = () => l.pick(l.flock.filter(o => o.mode === "hang" && Math.abs(o.r.x) < 115)) || l.flock.find(o => o.mode === "hang"), fell = this.fell && Shell.clock() - this.fell.when < 2500 ? this.fell : null; this.fell = null
    if (fell) { b = E.stranger(l, fell); l.run(E.circles(l, b), "circles") } else b = pick()
    if (midway) { const {from, ids} = this.next(); E.midway(l, ids.length, from, Math.min(.98, this.sum(ids) || 0)); if (yield* E.burns(l, from, () => this.sum(ids))) return yield* this.leftover(ids); yield* E.cools(l) }
    else if (!l.s.book.edge) { yield* E.shuts(l); yield* E.lays(l) }
    for (let first = true; ; first = false) {
      const {from, ids} = this.next(); if (!ids.length) break; if (!l.flock.includes(b)) b = pick()          // the one that fell in here is back up again
      yield* E.comes(l, b, fell && first); yield* E.tells(l, b); yield* E.leaves(l, b); l.busy.armR = true
      for (let i = 0; i < 20 || this.sum(ids) === 0; i++) yield 1          // it's away until something has really begun
      yield* E.brings(l, b, ids.length, from, Math.min(.9, this.sum(ids) || 0)); yield* E.returns(l, b); yield 4; if (yield* E.burns(l, from, () => this.sum(ids))) return yield* this.leftover(ids); yield* E.cools(l)
      if (this.gone) break
    }
    this.asked = false; if (!this.gone) { yield* E.opens(l); yield* E.resumes(l) } if ([...this.jobs.values()].some(j => !j.told)) this.wants()
  }
  // He's called away from a burning letter: the fire goes out, he goes, and one of them catches what he let go of
  *leftover(ids) {
    const l = this.life, s = l.s, letter = {count: s.letter.count, burnt: s.letter.burnt}, b = l.pick(l.flock.filter(o => o.mode === "hang" && Math.abs(o.r.x) < 115)) || l.flock.find(o => o.mode === "hang"); this.asked = false; this.lying = ids; l.called = false; l.stop("bat" + b.i)
    for (const v of [.6, .3, .1]) { s.fire = v; yield 1 } s.fire = 0; s.right.lid = 0; E.fades(l, letter.burnt); const c = l.run(A.catches(l, b, letter)); yield* A.goes(l, this.at, true); yield* l.until(c)
    if (this.sum(ids) === null) yield* this.broken(); if ([...this.jobs.values()].some(j => !j.told)) this.wants()
  }
  // ---- being touched
  touch(e) {
    const r = this.c.getBoundingClientRect(), x = (e.clientX - r.left) / this.k - CX, y = (e.clientY - r.top) / this.k - GY, l = this.life; if (!l || this.opening.touched() || this.evening.touched()) return; const slept = l.asleep || l.dozes, s = l.s, out = l.up && !l.called && !!(!s.away || s.goer || s.shelf); this.wakes(); if (slept || this.busy && !out && !l.quirk) return
    const b = l.flock.filter(o => o.mode === "hang").map(o => [Math.hypot(o.r.x - x, o.r.y + 16 - GY - y), o]).sort((p, q) => p[0] - q[0])[0]; Shell.feel?.("tap"); if (b && b[0] < 17) l.run(l.noticed(b[1])); else if (out) l.touched?.(x, y) || l.poked(x, y); else if (s.away && Math.abs(x) < 62 && y > -172 && y < 6) Shell.come?.(); else if (l.quirk) this.act(function* () { l.poked(x, y) }); else l.poked(x, y)          // caught at it: he stops at once, and only then looks up
  }
}
