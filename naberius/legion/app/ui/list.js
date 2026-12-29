// One list for everything: files, copies, what passed through, settings. Only the rows one can see exist.
import {el} from "./dom.js"
export class List {
  // draw(row, i, on): fills a row. on: {move, tap(i), hold(i), part(i, name)}
  constructor(draw, on) {
    this.draw = draw; this.on = on; this.n = 0; this.i = 0; this.h = 50; this.rows = new Map(); this.spare = []
    this.tall = el("div", {class: "tall"}); this.box = el("div", {class: "list", role: "listbox", tabindex: -1}, this.tall)
    this.box.addEventListener("scroll", () => { if (!this.due) this.due = requestAnimationFrame(() => { this.due = 0; this.fill(); this.on.scroll?.() }) }, {passive: true})
    let timer = 0, held = false, sx = 0, sy = 0; const which = e => { const r = e.target.closest?.(".row"); return r ? +r.dataset.i : -1 }
    this.box.addEventListener("pointerdown", e => { held = false; sx = e.clientX; sy = e.clientY; const i = which(e); clearTimeout(timer); if (i >= 0) timer = setTimeout(() => { held = true; this.on.hold?.(i) }, 450) })
    this.box.addEventListener("pointermove", e => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 9) clearTimeout(timer) }); for (const k of ["pointerup", "pointercancel"]) this.box.addEventListener(k, () => clearTimeout(timer)); this.box.addEventListener("contextmenu", e => e.preventDefault())
    this.box.addEventListener("click", e => { if (held) { held = false; return } const i = which(e); if (i < 0) return; const p = e.target.closest("[data-part]"); if (p && this.on.part?.(i, p.dataset.part)) return; this.on.tap(i) })
  }
  size() { const h = this.box.clientHeight; if (!h) return; const most = Math.max(3, Math.round(h / 49)); this.h = Math.floor(h / most * 4) / 4; this.seen = most; this.box.style.setProperty("--row", this.h + "px"); this.tall.style.height = this.n * this.h + "px"; this.fill(true) }
  set(n, i = 0, top = null) { this.n = n; this.i = Math.max(0, Math.min(n - 1, i)); this.tall.style.height = n * this.h + "px"; for (const r of this.rows.values()) { r.remove(); this.spare.push(r) } this.rows.clear(); if (top != null) this.box.scrollTop = top; else this.near(); this.fill(true) }
  grow(n) { this.n = n; this.tall.style.height = n * this.h + "px"; this.fill(true) }
  fill(again) {
    const a = Math.max(0, Math.floor(this.box.scrollTop / this.h) - 3), b = Math.min(this.n, Math.ceil((this.box.scrollTop + this.box.clientHeight) / this.h) + 3)
    for (const [i, r] of this.rows) if (i < a || i >= b) { r.remove(); this.rows.delete(i); this.spare.push(r) }
    for (let i = a; i < b; i++) { let r = this.rows.get(i); if (r && !again) continue; if (!r) { r = this.spare.pop() || el("div", {class: "row", role: "option"}); r.dataset.i = i; r.style.transform = `translateY(${i * this.h}px)`; this.rows.set(i, r); this.tall.append(r) } this.draw(r, i, i === this.i); this.shade(r, i) }
  }
  shade(r, i) { const d = Math.min(3, Math.abs(i - this.i)); r.dataset.far = d; r.setAttribute("aria-selected", String(!d)) }
  redraw(i) { const r = this.rows.get(i); if (r) { this.draw(r, i, i === this.i); this.shade(r, i) } }
  near(smooth) { const y = this.i * this.h, t = this.box.scrollTop, H = this.box.clientHeight, room = this.h; let to = t; if (y < t + room) to = y - room; else if (y + this.h > t + H - room) to = y + this.h + room - H; if (to !== t) this.box.scrollTo({top: Math.max(0, to), behavior: smooth ? "smooth" : "instant"}) }
  go(i, quiet) { i = Math.max(0, Math.min(this.n - 1, i)); if (i === this.i || !this.n) return false; const was = this.i; this.i = i; this.near(); this.fill(); for (const [k, r] of this.rows) { if (k === was || k === i) this.draw(r, k, k === i); this.shade(r, k) } if (!quiet) this.on.move?.(i); return true }
  // Where the chosen row stands now, from the top of the list
  y() { return this.i * this.h - this.box.scrollTop + this.h / 2 }
}
