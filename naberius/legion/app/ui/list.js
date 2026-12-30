// One list for everything: files, copies, what passed through, settings. In a folder of pictures it stands several abreast. Only what one can see exists.
// A row is as high as a course of the wall, a picture takes two: at rest it always ends on a joint.
import {el} from "./dom.js"
import {ROW, unit} from "./wall.js"
import {lights, rests} from "./wakes.js"
import {hold} from "./fall.js"
const WIDE = 60
export class List {
  // draw(cell, i, on): fills one. on: {move, tap(i), hold(i), part(i, name), scroll, glide}
  constructor(draw, on) {
    this.draw = draw; this.on = on; this.n = 0; this.i = 0; this.cols = 1; this.tall = ROW; this.cell = 0; this.see = 1; this.goal = 0; this.rows = new Map(); this.spare = []
    this.all = el("div", {class: "all"}); this.box = el("div", {class: "list", role: "listbox", tabindex: -1}, this.all)
    // A list that got shorter is moved by the browser itself, and says so one picture later. If somebody has pressed meanwhile, it goes where the press says, or the chosen line would be out of sight
    this.box.addEventListener("scroll", () => { if (this.mine || this.soon) { this.mine = false; return } this.goal = this.box.scrollTop / unit(); this.on.scroll?.(); if (!this.due) this.due = requestAnimationFrame(() => { this.due = 0; this.fill() }) }, {passive: true})
    this.box.addEventListener("scrollend", () => { const t = Math.round(this.goal / this.tall) * this.tall; if (this.finger || Math.abs(t - this.goal) < .5) return; this.goal = t; this.on.glide?.() })      // a finger lets go somewhere: the last bit to the next joint goes by itself
    let timer = 0, held = false, sx = 0, sy = 0; const which = e => { const r = e.target.closest?.(".row"); return r ? +r.dataset.i : -1 }
    this.box.addEventListener("touchstart", () => { this.finger = true }, {passive: true}); for (const k of ["touchend", "touchcancel"]) this.box.addEventListener(k, () => { this.finger = false }, {passive: true})
    this.box.addEventListener("pointerdown", e => { held = false; sx = e.clientX; sy = e.clientY; const i = which(e); clearTimeout(timer); if (i >= 0) timer = setTimeout(() => { held = true; this.on.hold?.(i) }, 450) })
    this.box.addEventListener("pointermove", e => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 9) clearTimeout(timer) }); for (const k of ["pointerup", "pointercancel"]) this.box.addEventListener(k, () => clearTimeout(timer)); this.box.addEventListener("contextmenu", e => e.preventDefault())
    this.box.addEventListener("click", e => { if (held) { held = false; return } const i = which(e); if (i < 0) return; const p = e.target.closest("[data-part]"); if (p && this.on.part?.(i, p.dataset.part)) return; this.on.tap(i) })
  }
  // w, h: how much room there is, in points
  size(w = this.w, h = this.h) { if (!w || !h) return; this.w = w; this.h = h; this.cols = this.wall ? Math.max(2, Math.round(w / WIDE)) : 1; this.cell = this.wall ? Math.floor(w / this.cols) : w; this.tall = this.wall ? 2 * ROW : ROW; this.see = Math.max(1, Math.floor(h / this.tall)); const u = unit(); this.box.style.height = this.see * this.tall * u - .4 + "px"; this.box.style.setProperty("--row", this.tall * u + "px"); this.box.classList.toggle("wall", !!this.wall); this.long(); for (const [i, r] of this.rows) this.lay(r, i); this.jump(this.near()); this.fill(true) }
  long() { this.all.style.height = Math.ceil(this.n / this.cols) * this.tall * unit() + "px" }
  get scroll() { return Math.round(this.box.scrollTop / unit()) }
  get seen() { return this.see }
  lay(r, i) { const u = unit(), [x, y] = this.spot(i); r.style.left = x * u + "px"; r.style.top = y * u + "px"; r.style.width = this.cell * u + "px" }
  // Where one stands, in points from the beginning of the list
  spot(i = this.i) { return [i % this.cols * this.cell, Math.floor(i / this.cols) * this.tall] }
  // A row that's no longer seen is used again, also by other pages: nothing of what it was may stick to it, and no name that was a spell
  off(r) { r.remove(); rests(r.sign); r.classList.remove("day", "sub", "last", "drops", "patch", "ver"); if (r.casts) { for (const s of r.casts) { s.lit = false; s.settles() } r.casts = null; r.key = "" } if (r.word) { r.word.light(false); r.word = null; r.key = "" } if (r.matches?.(".plain")) { r.classList.remove("plain"); r.key = "" } this.spare.push(r) }
  clear() { for (const r of this.rows.values()) this.off(r); this.rows.clear() }
  set(n, i = 0, top = null, wall = false) { cancelAnimationFrame(this.soon); this.soon = 0; this.was = null; this.n = n; this.i = Math.max(0, Math.min(n - 1, i)); this.clear(); if (wall !== !!this.wall) { this.wall = wall; this.spare = []; this.size() } this.long(); if (top != null) this.goal = top; this.jump(this.near()); this.fill(true) }
  // Between a plain list and a wall of pictures nothing is drawn until set() says what there is: with the old number and the old place the new page would be asked for lines it hasn't got, and break off.
  // And no row crosses over, each kind has its own inside
  bare() { this.clear(); this.spare = []; this.n = this.i = 0 }
  grow(n) { this.n = n; this.long(); for (const [i, r] of this.rows) if (i >= n) { this.off(r); this.rows.delete(i) } this.fill(true) }
  fill(again) {
    const c = this.cols, a = this.scroll, b = this.goal, from = Math.abs(a - b) > 2 * this.h ? [a, a] : [Math.min(a, b), Math.max(a, b)], first = Math.max(0, Math.floor(from[0] / this.tall) - 1) * c, end = Math.min(this.n, (Math.ceil(from[1] / this.tall) + this.see + 1) * c)
    for (const [i, r] of this.rows) if (i < first || i >= end) { this.off(r); this.rows.delete(i) }
    for (let i = first; i < end; i++) { let r = this.rows.get(i); if (r && !again) continue; if (!r) { r = this.spare.pop() || el("div", {class: "row", role: "option"}); r.dataset.i = i; this.lay(r, i); this.rows.set(i, r); this.all.append(r) } this.draw(r, i, i === this.i); this.shade(r, i) }
  }
  shade(r, i) { const c = this.cols, d = Math.min(3, c > 1 ? Math.max(Math.abs(Math.floor(i / c) - Math.floor(this.i / c)), Math.abs(i % c - this.i % c)) : Math.abs(i - this.i)), far = this.quiet && !d ? 1 : d; if (r.far !== far) { r.far = far; r.dataset.far = far; r.setAttribute("aria-selected", String(!d)) } r.word?.light(!far, this.hurry, Math.min(2, far)); if (r.casts) for (const s of r.casts) s.light(!far, this.hurry, Math.min(2, far)); if (r.sign) lights(r.sign, far ? far === 1 ? 1 : 0 : 2); if (r.nail) hold(r.nail, !far) }
  // The picture of the line one stands on, if it's one that is awake
  get awake() { const s = !this.quiet && this.rows.get(this.i)?.sign; return s?.wakes ? s : s?.s }
  // What one has just left stays warm for a breath, then it's as dark as the rest
  left(r) { if (!r) return; r.classList.add("warm"); clearTimeout(r.warmT); r.warmT = setTimeout(() => r.classList.remove("warm"), 260) }
  redraw(i) { const r = this.rows.get(i); if (r) { r.key = ""; this.draw(r, i, i === this.i); this.shade(r, i) } }
  // Where the list has to go so that the chosen one is seen, with one row more beyond it
  near() { const y = this.spot()[1], t = Math.round(this.goal / this.tall) * this.tall, H = this.see * this.tall, room = this.wall || this.see < 3 ? 0 : this.tall, most = Math.max(0, Math.ceil(this.n / this.cols) * this.tall - H); let to = t; if (y < t + room) to = y - room; else if (y + this.tall > t + H - room) to = y + this.tall + room - H; return Math.max(0, Math.min(most, to)) }
  jump(t) { this.goal = t; this.put(t) }
  put(t) { const px = t * unit(); if (Math.abs(this.box.scrollTop - px) < .2) return; const was = this.box.scrollTop; this.mine = true; this.box.scrollTop = px; if (this.box.scrollTop === was) this.mine = false }
  // A press only says where. It's drawn once in the next frame, however many presses came until then: a held button never has to wait for the pictures
  go(i) { i = Math.max(0, Math.min(this.n - 1, i)); if (i === this.i || !this.n) return false; this.was ??= this.i; this.i = i; this.goal = this.near(); this.soon ||= requestAnimationFrame(t => this.went(t)); return true }
  went(t) {
    const was = this.was, i = this.i, s = this.scroll; this.soon = 0; this.was = null; if (Math.abs(this.goal - s) > 1.5 * this.h) this.put(this.goal - Math.sign(this.goal - s) * this.tall * 2); this.fill()
    for (const [k, r] of this.rows) { if (k === was || k === i) this.draw(r, k, k === i); this.shade(r, k) } this.rows.get(i)?.classList.remove("warm"); if (was !== i) this.left(this.rows.get(was)); this.on.glide?.(t); this.on.move?.(i)
  }
}
