// The lower screen: his cave. It moves in drawn moments, 24 a second while something happens, half of them when he only reads, three when he sleeps, none when nobody looks.
// What's being copied never waits for him: the numbers come from the shell, he plays along behind them.
import {Stage} from "./stage.js"
import {build, draw, W, H, CX, GY} from "./scene.js"
import {RATE, clamp} from "./play.js"
import {Life, GROWN} from "./room-life.js"
import {born} from "./birth.js"
import * as E from "./errand.js"
import {Ear} from "./heard.js"
import {Hands} from "./hands.js"
const PLACE = {box: "box", go: "go", thor: "thor", app: "thor"}, over = j => /done|failed|stopped/.test(j.state), SLEEP = 300          // seconds without anybody doing anything until he falls asleep
// How far the files of one letter are together, 0 to 1. null: nothing of it moves any more, and not everything arrived.
// What failed or was stopped doesn't count while others move; at the end one that failed breaks the letter, one that somebody stopped on purpose doesn't, unless nothing is left.
// It has to end in 1 or null each time: the fire waits for that, and nothing else gets its scene before.
export function together(all) {
  const live = all.filter(j => !/failed|stopped/.test(j.state)); if (!live.length || live.every(over) && all.some(j => j.state === "failed")) return null
  const known = live.every(j => j.size > 0), size = j => known ? j.size : 1; return live.reduce((n, j) => n + (j.state === "done" ? 1 : clamp(j.part || 0, 0, .999)) * size(j), 0) / live.reduce((n, j) => n + size(j), 0)
}
export class Cave {
  constructor(root) {
    this.root = root; const c = this.c = document.createElement("canvas"); c.style.cssText = "position:absolute;image-rendering:pixelated;background:#050308"; root.replaceChildren(c); this.setUp()
    c.addEventListener("webglcontextlost", e => { e.preventDefault(); this.stage = null }); c.addEventListener("webglcontextrestored", () => { this.setUp(); this.paint() })
    this.fits = () => { const k = devicePixelRatio || 1, n = Math.max(1, Math.round(Math.min(innerWidth * k / W, innerHeight * k / H))), w = W * n / k, h = H * n / k; Object.assign(c.style, {width: w + "px", height: h + "px", left: Math.round((innerWidth - w) / 2 * k) / k + "px", bottom: "0"}); this.k = n / k }; this.fits(); addEventListener("resize", this.fits)
    this.seen = () => { if (document.hidden) this.rests(); else this.goes() }; document.addEventListener("visibilitychange", this.seen); this.touched = e => this.touch(e); c.addEventListener("pointerdown", this.touched)
    this.jobs = new Map(); this.last = 0; this.n = 0; this.heat = 0; this.low = false
  }
  setUp() { this.stage = new Stage(this.c, W, H); build(this.stage) }
  async start(now) {
    let seed = Date.now() % 1e6, busy = false; for (const j of now.copies || []) { if (over(j)) this.jobs.set(j.id, {...j, told: true}); else { busy = true; this.jobs.set(j.id, j) } }
    let fresh = true; try { fresh = !sessionStorage.getItem("born"); sessionStorage.setItem("born", "1") } catch { /* then it's always the first time */ }
    const l = this.life = new Life(seed, {born: busy || !fresh}); this.ear = new Ear(l); l.onSound = (n, v) => this.ear.says(n, v); this.ear.start(); l.onFeel = n => Shell.feel?.(n); this.wire()
    if (!busy && fresh) { const who = l.pick(l.flock); this.act(function* () { yield 30; yield* born(l, who) }) } else if (busy) this.wants(true)
    this.active = Shell.clock(); this.paint(); if (!document.hidden) this.goes()
  }
  wire() {
    Shell.onCopy = j => this.copy(j); Shell.onForgot = ids => { for (const id of ids || []) this.jobs.delete(id) }; Shell.onTell = w => this.told(w); Shell.onNews = () => this.wakes(); Shell.onState = () => {}
    Shell.onSense = s => { this.heat = s.heat || 0; this.low = !s.plugged && s.battery != null && s.battery < 16 }; Shell.sense?.(true)
    this.hands = new Hands(this.root); const looks = s => { this.ear.quiet = /^(on|again)$/.test(s.state); this.hands.show(s) }; Shell.onSight = looks; Shell.onNumbers = n => this.hands.numbers(n); if (Shell.sight) looks(Shell.sight())
  }
  screens() { this.fits() }
  stop() { this.rests(); removeEventListener("resize", this.fits); document.removeEventListener("visibilitychange", this.seen); Shell.sense?.(false); this.c.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext() }
  // ---- the clock of the cave
  goes() { if (this.timer) return; this.due = performance.now(); const beat = () => { const now = performance.now(); let n = 0; while (this.due <= now && n < 3) { this.due += 1000 / RATE; this.moment(); n++ } if (this.due < now) this.due = now; this.timer = setTimeout(beat, Math.max(1, this.due - performance.now())) }; this.timer = setTimeout(beat, 1) }
  rests() { clearTimeout(this.timer); this.timer = 0 }
  moment() {
    const l = this.life; l.step(); this.ear.moment(); if (this.hurry && this.jobs.size) l.step(); this.n++; if (!this.busy && !l.asleep && !l.dozes && Shell.clock() - this.active > SLEEP * 1000) this.sleeps()
    const every = this.busy ? (this.heat > 2 ? 2 : 1) : l.asleep ? 8 : this.heat > 1 || this.low ? 4 : 2; if (this.n % every === 0) this.paint()
  }
  paint() { if (this.stage && this.life) draw(this.stage, this.life.state) }
  // One play after the other. Whatever is asked for meanwhile waits its turn
  act(make) { const me = this, l = this.life; (this.plays ||= []).push(make); if (this.busy) return; this.busy = true; l.run((function* () { while (me.plays.length) yield* me.plays.shift()(); me.busy = false })(), "show") }
  wakes() { this.active = Shell.clock(); if (this.life?.asleep) { const l = this.life; this.act(() => E.wakes(l)) } }
  sleeps() { const l = this.life; this.act(() => E.sleeps(l)) }
  // ---- what the shell tells
  copy(j) { const was = this.jobs.get(j.id); this.jobs.set(j.id, {...was, ...j, told: !!was?.told && !(over(was) && !over(j))}); this.active = Shell.clock(); if (!was || was.told && !over(j)) this.wants() }
  told(w) { if (!w) return; this.active = Shell.clock(); if (w.fell) this.fell = {x: (w.fell.at * 1920 - 340) / 5 - CX, n: w.fell.n || 0, when: Shell.clock()}; if (w.see && !this.busy) this.life.glance?.(w.at) }
  wants(midway) { if (this.asked) return; this.asked = true; this.hurry = true; const me = this; this.act(function* () { me.hurry = false; yield* me.errand(midway) }) }
  // What one letter stands for: everything that's under way from the same device
  next() { const all = [...this.jobs.values()].filter(j => !j.told), from = PLACE[String(all[0]?.from).split(":")[0]] || "box", set = all.filter(j => (PLACE[String(j.from).split(":")[0]] || "box") === from); for (const j of set) j.told = true; return {from, ids: set.map(j => j.id)} }
  sum(ids) { return together(ids.map(id => this.jobs.get(id)).filter(Boolean)) }
  *errand(midway) {
    const l = this.life; let b = null; const pick = () => l.pick(l.flock.filter(o => o.mode === "hang" && Math.abs(o.r.x) < 115)) || l.flock.find(o => o.mode === "hang"), fell = this.fell && Shell.clock() - this.fell.when < 2500 ? this.fell : null; this.fell = null
    if (fell) { b = E.stranger(l, fell); l.run(E.circles(l, b), "circles") } else b = pick()
    if (midway) { const {from, ids} = this.next(); E.midway(l, ids.length, from, Math.min(.98, this.sum(ids) || 0)); yield* E.burns(l, from, () => this.sum(ids)); yield* E.cools(l) }
    else if (!l.s.book.edge) { yield* E.shuts(l); yield* E.lays(l) }
    for (let first = true; ; first = false) {
      const {from, ids} = this.next(); if (!ids.length) break; if (!l.flock.includes(b)) b = pick()          // the one that fell in here is back up again
      yield* E.comes(l, b, fell && first); yield* E.tells(l, b); yield* E.leaves(l, b); l.busy.armR = true
      for (let i = 0; i < 20 || this.sum(ids) === 0; i++) yield 1          // it's away until something has really begun
      yield* E.brings(l, b, ids.length, from, Math.min(.9, this.sum(ids) || 0)); yield* E.returns(l, b); yield 4; yield* E.burns(l, from, () => this.sum(ids)); yield* E.cools(l)
    }
    this.asked = false; yield* E.opens(l); yield* E.resumes(l); if ([...this.jobs.values()].some(j => !j.told)) this.wants()
  }
  // ---- being touched
  touch(e) {
    const r = this.c.getBoundingClientRect(), x = (e.clientX - r.left) / this.k - CX, y = (e.clientY - r.top) / this.k - GY, l = this.life; if (!l) return; const slept = l.asleep; this.wakes(); if (slept || this.busy) return
    const b = l.flock.filter(o => o.mode === "hang").map(o => [Math.hypot(o.r.x - x, o.r.y + 16 - GY - y), o]).sort((p, q) => p[0] - q[0])[0]; Shell.feel?.("tap"); if (b && b[0] < 17) l.run(l.noticed(b[1])); else l.poked(x, y)
  }
}
