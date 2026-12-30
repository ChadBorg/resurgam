// What both screens share while something rare runs: where each one's drawing is, the common clock, and work in small pieces.
import {RATE} from "../play.js"
const PLAYS = {"01": () => import("./01.js"), "02": () => import("./02.js"), "03": () => import("./03.js"), "04": () => import("./04.js"), "05": () => import("./05.js"), "06": () => import("./06.js"), "09": () => import("./09.js"), "10": () => import("./10.js")}
export const AWAY = 300e3          // so long away, and coming back is a new opening
export const pretend = () => (window.pretend ? new URLSearchParams(location.search).get("rare") : null)          // only the pretend shell of the tests can ask for one
export const load = async name => (window.pretend?.plays?.[name] || PLAYS[name])?.().then(m => m.default)
// The moments since it began, each once, on both pages by the same clock. After a pause it catches up without drawing
export class Reel {
  constructor(begin, step, paint) { Object.assign(this, {begin, step, paint, n: 0}); this.beat() }
  beat() {
    if (this.over) return; const t = Shell.clock() - this.begin, to = Math.floor(t * RATE / 1000); let k = 0; while (this.n < to && !this.over) { this.n++; k++; this.step(this.n) } if (this.over) return; if (k && !document.hidden) this.paint(this.n)
    this.timer = setTimeout(() => this.beat(), Math.max(1, this.begin + (this.n + 1) * 1000 / RATE - Shell.clock() + .3))
  }
  ends() { this.over = true; clearTimeout(this.timer) }
}
// What is hung into the shell and the page, and how it all comes off again: this page may be the files now, the cave at the next game, and the files once more.
// Somebody else may have hung something over it in the meantime. Then ours only lets everything through
export class Hooks {
  off = []
  shell(k, f) { const key = "on" + k, was = Shell[key]; let on = true; const mine = Shell[key] = (...a) => (on ? f(was, ...a) : was?.(...a)); this.off.push(() => { on = false; if (Shell[key] === mine) Shell[key] = was }) }
  on(who, what, f, how) { who.addEventListener(what, f, how); this.off.push(() => who.removeEventListener(what, f, how)) }
  ends() { for (const f of this.off.splice(0).reverse()) f() }
}
// Work in small pieces between two pictures, so that neither page loses one: both may share one thread. make: a generator that stops after each piece; on: is it still wanted; waits: not just now
export const slowly = (make, on = () => true, waits = () => false, piece = 3) => new Promise((done, no) => { const go = () => { try { if (!on()) return done(); if (waits()) return setTimeout(go, 40); const t = performance.now(); for (;;) { const r = make.next(); if (r.done) return done(r.value); if (performance.now() - t > piece) break } setTimeout(go, 9) } catch (e) { no(e) } }; go() })
