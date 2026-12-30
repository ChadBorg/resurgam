// The rare ones, on the big screen: when one begins. It sees the touches and knows what's going on, so it decides; the lower one says whether he's ready, and whether somebody has wanted him in the middle of it. Both play by Shell.clock.
// While one runs, copying goes on as ever: nothing here is asked before a file moves. In set "b" the big screen isn't touched at all.
import {Dice, SETS} from "./dice.js"
import {AWAY, Hooks, Reel, load, pretend, slowly} from "./reel.js"
import {Lid} from "./lid.js"
import {Swarm, bats} from "./swarm.js"
import {calendar} from "../calendar.js"
// For one that does below what is done above: how the list stands, and never what stands in it. Which kind a row is, how long its name is, and which one is chosen
const KINDS = {document: "text", text: "text", video: "video", picture: "picture", archive: "box", disk: "box", program: "other", sound: "other", other: "other"}
const stands = m => {
  const L = m.list, c = L.cols, two = c > 1 ? 2 : 1, first = Math.round(L.scroll / L.tall), rows = Array.from({length: 8}, (_, j) => { const r = L.rows.get((first + Math.floor(j / two)) * c + j % two); if (!r || r.hidden) return null; return {k: r.querySelector("img") ? "picture" : KINDS[r.sign?.dataset.sign] || "folder", l: Math.min(140, Math.round(5.6 * (r.querySelector(".name")?.textContent.length || 8)))} })
  return {rows, i: (Math.floor(L.i / c) - first) * two, rail: m.zone === "rail" ? m.pickRail : null}
}
const KEY = "rare", SOON = 3000, LATE = 30e3, FAST = 8000, LOST = 3500, mine = () => Shell.screens().role === "main"
export class Upper {
  // again: this page was the cave until now, or the other one was the files. That's no new opening
  constructor(main, {again = false} = {}) {
    const H = this.hooks = new Hooks(); this.m = main; this.lid = new Lid(main); main.ends.push(() => this.stop()); if (window.pretend) main.rare = this; let mem = null; const S = window.pretend?.sets || SETS
    this.dice = new Dice({sets: S, load: () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return mem } }, save: s => { mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* then only as long as the page lives */ } }})
    H.on(window, "pointerdown", () => this.touched(), {capture: true, passive: true})
    H.shell("Button", (b, x) => { if (this.lid.on && !main.layers.top) return; if (x.down && !x.again) this.touched(); b?.(x) }); H.shell("Tell", (t, w, when) => { if (w?.rare && mine()) this.hears(w.rare); else t?.(w, when) }); H.shell("Screens", (s, x) => { if (!x.both) this.cuts(); return s?.(x) })
    H.shell("News", (n, x) => { n?.(x); if (this.lid.on) for (const e of x.errands || []) if (e.question && !x.all) main.say(e.question.what) })          // a question comes through in front of everything
    H.on(document, "visibilitychange", () => { if (document.hidden) { this.gone = Shell.clock(); this.goneT = setTimeout(() => this.cuts(), 2000) } else { clearTimeout(this.goneT); if (this.gone && Shell.clock() - this.gone > AWAY) this.opened(); this.gone = 0 } })
    this.opened(again)
  }
  opened(again) { const want = pretend(); if (want) { const [set, name] = want.split(":"); this.due = {set, name}; this.wait = 0 } else { this.due = again ? this.dice.again() : this.dice.opened(); this.wait = Math.random() < .35 ? 0 : 1 + Math.floor(6 * Math.random()) } if (this.due && !this.wait) this.arms() }
  touched() { this.last = Shell.clock(); if (this.due && !this.armed && !this.run && --this.wait <= 0) this.arms() }
  // Nobody may be in the middle of something. For set "a" nothing at all may be under way, since the names are gone for a while
  free(set) {
    if (!pretend() && !calendar.may("rare")) return false; const m = this.m, s = Shell.screens(), a = document.activeElement, idle = x => !x || x.state === "none"; if (Shell.he && !Shell.he()?.here || !idle(m.looked) || !idle(Shell.seen?.()) || m.sought || m.showing || m.torn) return false; if (!s.both || s.role !== "main" || document.hidden || !m.st?.linked || !m.page) return false; if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) return false
    if (Shell.copies().some(j => j.state === "going" || j.state === "waiting") || m.row.length || m.news.errands.some(e => e.state === "working")) return false; if ([...document.querySelectorAll("video, audio")].some(e => !e.paused)) return false; if (set === "b") return true
    return !m.layers.top && !m.marked.size && !m.pick && !m.going && !m.waking && m.st.online && !m.page.broken?.() && m.page.count() > 0 && !m.says.childElementCount && !m.news.errands.some(e => e.question && Date.now() / 1000 - (e.question.time || 0) < 600)
  }
  async arms() {
    const {set, name} = this.due, id = Math.random().toString(36).slice(2, 9), at = Shell.clock(), begin = at + SOON + (pretend() ? 0 : (FAST - SOON - 500) * Math.random()); this.armed = id; const lets = () => { if (this.armed === id) { this.armed = null; this.wait = 1; this.half?.drops?.(); this.half = null; Shell.tell({rare: {do: "not", id}}); if (pretend() && !this.over) setTimeout(() => this.arms(), 400) } }; this.lets = lets
    if (!this.free(set)) return lets(); this.ready = null; const seed = Math.floor(1e6 * Math.random()); Shell.tell({rare: {do: "can", id, set, name, seed}})
    try { if (set === "a") { const E = await load(name); if (this.armed !== id) return; const h = this.half = new E.Above(this.m, this.lid, {seed}); await slowly((function* () { yield* bats(); if (h.makes) yield* h.makes() })(), () => this.armed === id) } } catch (e) { Shell.log?.("rare: " + e.message); return lets() }
    while (Shell.clock() < begin) { await new Promise(r => setTimeout(r, 60)); if (this.armed !== id) return } while (this.ready !== id && Shell.clock() < at + LATE) await new Promise(r => setTimeout(r, 60))
    if (this.armed !== id || this.ready !== id || !this.free(set)) return lets()
    const go = Shell.clock() + 200; this.armed = null; if (!Shell.tell({rare: {do: "go", id, begin: go}})) { this.wait = 1; return } this.run = {id, set, below: false, heard: Shell.clock()}; if (!pretend()) { this.dice.begins(); calendar.began() }
    if (set === "a") { const h = this.half; this.lid.locks(); this.reel = new Reel(go, n => { if (h.step(n)) { this.run.above = true; this.done() } }, n => h.paint(n)) }
    if (this.wants === "list") { let was = ""; this.tells = setInterval(() => { const list = stands(this.m), now = JSON.stringify(list); if (now !== was) { was = now; Shell.tell({rare: {do: "list", id, list}}) } }, 50) }
    this.watch = setInterval(() => { if (this.run && !this.run.below && Shell.clock() - this.run.heard > LOST && !document.hidden) this.cuts() }, 500)
  }
  hears(w) { if (w.touch) return this.touched(); if (w.do === "no" && w.id === this.armed) return this.lets(); if (w.do === "ready" && w.id === this.armed) { this.ready = w.id; this.wants = w.wants } const r = this.run; if (!r || w.id !== r.id) return; r.heard = Shell.clock(); if (w.do === "no") return this.finish(false, true); if (w.do === "over") { r.below = true; if (r.set === "b") this.finish(true); else this.done() } }
  done() { const r = this.run; if (r && r.above && r.below) this.finish(true) }
  // sees: it breaks off before somebody's eyes, so his bats tear it down up here as well. The names are there again at once
  finish(whole, sees = false) {
    const r = this.run; if (!r) return; this.run = null; const over = this.half?.c; if (sees && over?.isConnected && !document.hidden) { this.swarm?.ends(); this.swarm = new Swarm(over, this.m.top) } clearInterval(this.watch); clearInterval(this.tells); this.reel?.ends(); this.reel = null; this.lid.opens(); const h = this.half; this.half = null; if (whole) h?.leaves?.(); else h?.drops?.(); if (!whole) Shell.tell({rare: {do: "stop", id: r.id}})
    if (!pretend()) this.dice.ends(whole); this.due = null; this.was = {set: r.set, whole}
  }
  // Only when a screen is taken away or nobody can see it any more. Never because of anything somebody presses
  cuts() { this.swarm?.ends(); this.swarm = null; if (this.armed) { Shell.tell({rare: {do: "not", id: this.armed}}); this.armed = null; this.half?.drops?.(); this.half = null } if (this.run) this.finish(false) }
  // This page is something else from now on
  stop() { this.cuts(); this.due = null; this.over = true; clearTimeout(this.goneT); this.hooks.ends(); this.lid.opens() }
}
