// One list for everything: files, copies, what passed through, settings. In a folder of pictures it stands several abreast. Only what one can see exists.
import {el} from "./dom.js"
import {ROW, unit} from "./wall.js"
export class List {
  // draw(cell, i, on): fills one. on: {move, tap(i), hold(i), part(i, name), scroll}
  constructor(draw, on) {
    this.draw = draw; this.on = on; this.n = 0; this.i = 0; this.h = 50; this.cols = 1; this.rows = new Map(); this.spare = []
    this.tall = el("div", {class: "tall"}); this.box = el("div", {class: "list", role: "listbox", tabindex: -1}, this.tall)
    this.box.addEventListener("scroll", () => { this.on.scroll?.(); if (!this.due) this.due = requestAnimationFrame(() => { this.due = 0; this.fill() }) }, {passive: true})
    let timer = 0, held = false, sx = 0, sy = 0; const which = e => { const r = e.target.closest?.(".row"); return r ? +r.dataset.i : -1 }
    this.box.addEventListener("pointerdown", e => { held = false; sx = e.clientX; sy = e.clientY; const i = which(e); clearTimeout(timer); if (i >= 0) timer = setTimeout(() => { held = true; this.on.hold?.(i) }, 450) })
    this.box.addEventListener("pointermove", e => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 9) clearTimeout(timer) }); for (const k of ["pointerup", "pointercancel"]) this.box.addEventListener(k, () => clearTimeout(timer)); this.box.addEventListener("contextmenu", e => e.preventDefault())
    this.box.addEventListener("click", e => { if (held) { held = false; return } const i = which(e); if (i < 0) return; const p = e.target.closest("[data-part]"); if (p && this.on.part?.(i, p.dataset.part)) return; this.on.tap(i) })
  }
  // Rows are as high as the courses of the wall, pictures take two of them
  size() { const h = this.box.clientHeight, w = this.tall.clientWidth; if (!h || !w) return; if (this.wall) this.cols = Math.max(2, Math.round(w / 132)); else this.cols = 1; this.h = (this.wall ? 2 : 1) * ROW * unit(); this.w = w / this.cols; this.seen = Math.max(1, Math.floor(h / this.h)); this.box.style.setProperty("--row", this.h + "px"); this.box.classList.toggle("wall", !!this.wall); this.tall.style.height = this.long + "px"; for (const [i, r] of this.rows) this.lay(r, i); this.fill(true) }
  get long() { return Math.ceil(this.n / this.cols) * this.h }
  lay(r, i) { r.style.transform = `translate(${this.cols > 1 ? (i % this.cols) * this.w : 0}px, ${Math.floor(i / this.cols) * this.h}px)`; r.style.width = this.cols > 1 ? this.w + "px" : "100%" }
  clear() { for (const r of this.rows.values()) { r.remove(); this.spare.push(r) } this.rows.clear() }
  set(n, i = 0, top = null, wall = false) { this.n = n; this.i = Math.max(0, Math.min(n - 1, i)); this.clear(); if (wall !== !!this.wall) { this.wall = wall; this.spare = []; this.size() } this.tall.style.height = this.long + "px"; if (top != null) this.box.scrollTop = top; else this.near(); this.fill(true) }
  grow(n) { this.n = n; this.tall.style.height = this.long + "px"; for (const [i, r] of this.rows) if (i >= n) { r.remove(); this.rows.delete(i); this.spare.push(r) } this.fill(true) }
  fill(again) {
    const c = this.cols, a = Math.max(0, Math.floor(this.box.scrollTop / this.h) - 2) * c, b = Math.min(this.n, (Math.ceil((this.box.scrollTop + this.box.clientHeight) / this.h) + 2) * c)
    for (const [i, r] of this.rows) if (i < a || i >= b) { r.remove(); this.rows.delete(i); this.spare.push(r) }
    for (let i = a; i < b; i++) { let r = this.rows.get(i); if (r && !again) continue; if (!r) { r = this.spare.pop() || el("div", {class: "row", role: "option"}); r.dataset.i = i; this.lay(r, i); this.rows.set(i, r); this.tall.append(r) } this.draw(r, i, i === this.i); this.shade(r, i) }
  }
  shade(r, i) { const c = this.cols, d = Math.min(3, c > 1 ? Math.max(Math.abs(Math.floor(i / c) - Math.floor(this.i / c)), Math.abs(i % c - this.i % c)) : Math.abs(i - this.i)); r.dataset.far = d; r.setAttribute("aria-selected", String(!d)) }
  redraw(i) { const r = this.rows.get(i); if (r) { r.key = ""; this.draw(r, i, i === this.i); this.shade(r, i) } }
  near() { const y = Math.floor(this.i / this.cols) * this.h, t = this.box.scrollTop, H = this.box.clientHeight, room = this.wall ? 0 : this.h; let to = t; if (y < t + room) to = y - room; else if (y + this.h > t + H - room) to = y + this.h + room - H; if (to !== t) this.box.scrollTop = Math.max(0, Math.round(to / unit()) * unit()) }
  go(i) { i = Math.max(0, Math.min(this.n - 1, i)); if (i === this.i || !this.n) return false; const was = this.i; this.i = i; this.near(); this.fill(); for (const [k, r] of this.rows) { if (k === was || k === i) this.draw(r, k, k === i); this.shade(r, k) } this.on.move?.(i); return true }
  // Where the chosen one stands now: its middle, from the corner of the list
  at() { return [this.cols > 1 ? (this.i % this.cols + .5) * this.w : 0, Math.floor(this.i / this.cols) * this.h - this.box.scrollTop + this.h / 2] }
}
