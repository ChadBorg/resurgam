// The rare ones, on the lower screen: he only reads, plays, and is back in his chair afterwards. Whoever sends something in the middle of it, or calls him, doesn't wait: his bats sweep it all away.
import {AWAY, Hooks, Reel, load, slowly} from "./reel.js"
import {Swarm, bats} from "./swarm.js"
import {draw} from "../scene.js"
// What make paints stays in the store until it's needed: then nothing of it has to be painted on the way, however full the store is. keys: what is held only for this
function* holds(st, keys, make) {
  for (;;) { st.used = function (k) { if (!this.soon.has(k)) { this.soon.add(k); keys.add(k) } return Object.getPrototypeOf(this).used.call(this, k) }; let r; try { r = make.next() } finally { delete st.used } if (r.done) return r.value; yield }
}
export class Lower {
  constructor(cave) {
    if (window.pretend) { window.cave = cave; cave.rare = this } const H = this.hooks = new Hooks(); this.c = cave; cave.ends.push(() => this.stop())
    H.shell("Tell", (t, w, when) => { if (w?.rare && Shell.screens().role === "cave") this.hears(w.rare); else t?.(w, when) }); H.shell("Screens", (s, x) => { if (!x.both) this.cuts(); return s?.(x) })
    H.on(cave.c, "webglcontextlost", () => { this.cuts(); this.forgets() }); H.on(window, "pointerdown", e => { if (this.show) return this.show.touched?.(e); Shell.tell({rare: {touch: 1}}); if (!cave.busy) this.trace?.touched?.(e) }, {capture: true, passive: true})
    H.on(document, "visibilitychange", () => { if (document.hidden) { this.gone = Shell.clock(); this.goneT = setTimeout(() => this.cuts(), 2000) } else { clearTimeout(this.goneT); if (this.gone && Shell.clock() - this.gone > AWAY) this.forgets(); this.gone = 0 } })
  }
  hears(w) {
    const mine = this.next?.id === w.id, now = this.show?.id === w.id; if (w.do === "can") return this.can(w); if (w.do === "go" && mine) return this.go(w); if (w.do === "not" && mine) this.lets(this.next); if (w.do === "list" && now) this.show.hears?.(w.list); if (w.do === "stop" && now) this.cuts()
  }
  // Is he free? Then everything is drawn that will be needed, and he reads on meanwhile. While the list above moves, nothing is drawn
  async can({id, set, name, seed}) {
    const c = this.c, me = this; if (this.show || this.next || document.hidden || !c.free()) return Shell.tell({rare: {do: "no", id}}); const next = this.next = {id, set}; let sits; const sat = new Promise(r => { sits = r })
    c.own(function* (l, {called}) {
      const off = () => next.off || called(); while ((l.busy.leaf || l.s.beast || l.s.band) && !off()) yield 1; sits(); for (let i = 0; !next.on; i++) { if (off() || i > 900) return me.lets(next); yield 1 }          // no word for so long: whoever has asked isn't there any more
      const play = next.half.play(); for (let r; !(r = play.next()).done;) for (let i = r.value || 1; i > 0; i--) { yield 1; if (off()) return me.breaks(next) } me.ends(next)
    })
    try { const E = await load(name); if (next.off) return; this.forgets(); next.half = new E.Below(c, {seed}); await slowly((function* () { yield* bats(); if (next.half.makes) yield* holds(c.stage, next.keys = new Set(), next.half.makes()) })(), () => !next.off, () => Shell.clock() < (c.still || 0)); await sat } catch (e) { Shell.log?.("rare: " + e.message); return this.lets(next) }
    if (this.next === next && !next.off) Shell.tell({rare: {do: "ready", id, wants: next.half.wants}})
  }
  // Whatever was held for this one may go again
  frees(next) { for (const k of next?.keys || []) this.c.stage?.soon.delete(k) }
  lets(next) { if (next.off) return; next.off = true; this.frees(next); next.half?.drops?.(); if (this.next === next) this.next = null }
  go({id, begin}) {
    const c = this.c, next = this.next, h = next.half; if (c.gone || !c.stage) { this.lets(next); return Shell.tell({rare: {do: "no", id}}) } this.next = null; this.show = h; h.id = id; this.now = next; next.on = true; c.rests(); clearTimeout(c.lies); c.goes = c.paint = () => {}; let beat = 0; const on = () => this.show === h
    this.reel = new Reel(begin, n => { if (!on()) return; c.life.step(); if (!on()) return; h.step?.(n); if (!h.silent) c.ear.moment(); c.n++; if (n - beat > 18) { beat = n; Shell.tell({rare: {do: "beat", id}}) } }, n => { if (on()) c.stage.whole(() => h.paint(n)) })
  }
  // The cave has its own clock again
  back() { const c = this.c; this.reel?.ends(); this.reel = this.show = this.now = null; delete c.goes; delete c.paint; c.active = Shell.clock(); c.until = 0; setTimeout(() => { if (!document.hidden && !this.over && !this.show) c.goes() }, 0) }
  // He's back in his chair and reads. clears: what has to go before he does anything else, whatever that is
  ends(next) { const c = this.c, h = this.show; if (!h) return; this.frees(next); this.back(); this.trace = h.leaves?.() || null; if (this.trace) c.paint = () => { if (!c.stage || !c.life) return; if (c.life.s.rent) draw(c.stage, c.life.state); else c.stage.whole(() => this.trace.paint(c.stage, c.life.state, draw)) }; const left = this.trace; if (left?.clears) c.act = make => { delete c.act; c.act(function* () { yield* left.clears(); yield* make() }) }; Shell.tell({rare: {do: "over", id: next.id}}) }
  // Somebody wants him: what could be seen last hangs there until the bats have torn it down, and behind it he sits in his chair already. What was seen only in part comes again another day
  breaks(next, sees = true) {
    const c = this.c, h = this.show; next.off = true; this.frees(next); if (!h) return; if (sees && !document.hidden && c.stage) { this.swarm?.ends(); this.swarm = new Swarm(c.c, c.root); c.ear.says?.("wings", 1) } h.drops?.(); this.back(); c.life.sits(); c.paint(); Shell.tell({rare: {do: "no", id: h.id}})
  }
  // The small thing that stays is gone with the next opening
  forgets() { if (this.trace) { this.trace.drops?.(); this.trace = null; delete this.c.paint; delete this.c.act; if (this.c.stage) this.c.paint() } }
  // Nobody can see it any more, or a game has this screen now: he sits there, and nothing has to be swept away
  cuts() { this.swarm?.ends(); this.swarm = null; if (this.next) this.lets(this.next); if (this.show) this.breaks(this.now, false) }
  // This page is something else from now on: nothing of ours goes on, and nothing begins anew
  stop() { if (this.over) return; this.over = true; clearTimeout(this.goneT); this.hooks.ends(); this.cuts(); this.trace?.drops?.(); this.trace = null; delete this.c.paint; delete this.c.act }
}
