// What hangs at the right of the list: the picture, the text or the folder of the row one is on. A thumb goes through a list much faster than three rows a second,
// and if every row took the old one down and hung the new one up a moment later, that would flash. So the old one stays until the new one is ready, then both change places at once,
// and never more than six times in any one second: three times there and back. Whoever goes row by row waits for nothing.
import {el, fill} from "./dom.js"
const APART = 170, OLD = 240          // ms: so long one stays at least, and so long the old one may hang beside another name
export class Still {
  constructor(side) { this.side = side; this.turns = []; this.last = -1e9; this.since = null }
  // what belongs there now: the view first, if there is one, then the words. The words change at once
  lay(kids) {
    const k = [kids].flat(3).filter(x => x != null && x !== false), next = k[0]?.classList?.contains("view") ? k.shift() : null; clearTimeout(this.t); this.next = null
    if (!next) { if (this.now?.isConnected && this.now.firstChild) this.turned(true); this.now = null; this.since = null; fill(this.side, k); return }
    if (next.firstChild && !next.soon) next.full = true
    if (!this.now?.isConnected) { this.now = el("div", {class: "view"}); this.since = -1e9 } else this.since ??= performance.now()
    next.hung = next.hidden = true; this.next = next; fill(this.side, this.now, next, k); this.turn()
  }
  // The view has got what belongs into it. Nothing but the view: it's full as it is. If one has gone on meanwhile, what comes late isn't wanted any more
  into(view, ...k) {
    if (view.hung && !view.isConnected) return; const put = () => { if (k.length) fill(view, k); view.full = true }
    if (view !== this.now || view.full) { put(); if (view === this.next) this.turn(); return }
    if (!k.length) return put(); const go = () => { if (view !== this.now || this.next) return; const w = this.wait(5); if (w > 0) return void setTimeout(go, w); put(); this.turned(true) }; go()
  }
  // how long until something may change again, if there have been that many changes within the last second at most
  wait(most) { const t = performance.now(), T = this.turns = this.turns.filter(q => t - q < 1000), n = T.length - most; return Math.ceil(Math.max(0, this.last + APART - t, n > 0 ? T[n - 1] + 1000 - t : 0)) }
  turned(full) { const t = performance.now(); this.turns.push(t); if (full) this.last = t }
  turn() {
    clearTimeout(this.t); const {now, next} = this; if (!next) return; const w = next.full ? this.wait(5) : Math.max(Math.ceil(this.since + OLD - performance.now()), this.wait(3))
    if (w > 0) { this.t = setTimeout(() => this.turn(), w); return }
    if (now.firstChild || next.firstChild) this.turned(!!next.full); next.hidden = false; now.remove(); this.now = next; this.next = this.since = null
  }
}
