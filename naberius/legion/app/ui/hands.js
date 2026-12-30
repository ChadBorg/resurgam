// The lower screen while another device's screen is on the upper one: a pad for the pointer, letters, and the few switches. He goes on reading behind it.
import {asks, el, fill} from "./dom.js"
import {key} from "./key.js"
const QUALITY = {sharp: "even", even: "quick", quick: "sharp"}, NAMES = {sharp: "Picture: sharpest", even: "Picture: balanced", quick: "Picture: fastest"}
// What the controller is over there as a mouse: first the five one needs, the others after a tap. Two that belong together stand side by side
const MOUSE = [[["rs", "pointer"], ["ls", "scroll"], ["b r2", "click, hold to drag"], ["x l2", "right click"], ["start", "held: Xbox controller"]], [["l1 r1", "held: slow and exact"], ["dpad", "arrow keys"], ["y", "keyboard"], ["a", "Enter"], ["select", "Esc"]]]
const btn = (words, run) => el("button", {class: "btn", onclick: () => { Shell.feel?.("tap"); run() }}, words)
// F1 to F12, by the numbers of Shell.steer.key
const F = [59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 87, 88]
export class Hands {
  constructor(root) { this.root = root; this.held = new Set() }
  show(s) {
    if (s.state !== "on" && s.state !== "again") { this.lets(); this.box?.remove(); this.box = null; return } this.s = s; const can = x => (s.steer || []).includes(x)
    if (!this.box) {
      this.had = this.noted = ""; this.used = false; this.what = el("b"); this.how = el("span"); this.says = el("p"); this.map = el("div", {class: "map"}); this.maps(0); this.sheet = el("div", {class: "sheet"}, this.map, this.says); this.pad = el("div", {class: "pad_"}, this.sheet); this.hangs = ""; this.track(this.pad)
      this.which = [["mouse", "Mouse"], ["pad", "Xbox controller"]].map(([h, w]) => { const b = btn(w, () => Shell.seeing({hand: h})); b.dataset.hand = h; return b }); this.turn = el("div", {class: "turn"}, this.which)
      this.line = el("input", {placeholder: "Type here", autocomplete: "off", autocapitalize: "off", spellcheck: "false", oninput: () => this.typed(), onkeydown: e => { if (e.key !== "Enter") return; Shell.steer.key(28); this.line.value = this.had = "" }})
      this.quality = btn("", () => Shell.seeing({quality: QUALITY[this.s.quality] || "even"})); this.loud = btn("", () => Shell.seeing({sound: !this.s.sound})); this.other = btn("Other monitor", () => Shell.seeing({monitor: true})); this.letters = [btn("Esc", () => Shell.steer.key(1)), btn("Tab", () => Shell.steer.key(15)), btn("Windows", () => Shell.steer.key(125)), this.more = btn("F1-F12", () => this.rowed(!this.row)), asks(this.line)]; this.way = btn("", () => Shell.seeing({to: this.s.to})); this.keys = el("div", {class: "keys"}, this.other, this.way, this.letters)
      this.fs = el("div", {class: "fs"}, F.map((code, i) => this.real(`F${i + 1}`, code))); this.rowed(!!this.row)
      this.asked = el("p"); this.ask = el("div", {class: "ask"}, this.asked, el("div", {class: "turn"}, btn([key("b"), "Stay"], () => Shell.seeing({to: ""})), btn([key("a"), "Switch"], () => Shell.seeing({to: this.s.to, sure: true}))))          // the Go has to be sure of something first
      this.box = el("div", {class: "hands"}, el("div", {class: "bar"}, this.what, this.how, this.quality, this.loud, btn("Close", () => Shell.unsee())), this.turn, this.pad, this.ask, this.fs, this.keys); this.root.append(this.box)
    }
    this.what.textContent = s.see === "box" ? "Your PC" : "Your Go"; this.quality.textContent = NAMES[s.quality] || "Picture"; this.loud.textContent = s.sound === false ? "Sound: off" : "Sound: on"; this.other.hidden = s.see !== "box"; this.way.hidden = !s.to; this.way.textContent = s.to === "game" ? "To Game Mode" : "To the desktop"; this.way.disabled = !!s.changes || s.state === "again"; for (const k of this.letters) k.hidden = !can("keys") && !can("text"); for (const k of [this.keys, this.fs]) k.classList.toggle("dead", s.state === "again"); this.keys.hidden = !!s.asks || this.other.hidden && this.way.hidden && this.letters[0].hidden; this.fs.hidden = !this.row || this.keys.hidden || this.letters[0].hidden; this.ask.hidden = !s.asks; this.pad.hidden = !!s.asks; this.asked.textContent = s.asks || ""; this.pad.dataset.on = can("mouse") && s.state === "on" ? "1" : ""
    this.turn.hidden = !s.hand || !!s.asks; this.map.hidden = s.hand !== "mouse"; this.sheet.classList.toggle("wide", !this.map.hidden); for (const b of this.which) b.classList.toggle("on", b.dataset.hand === s.hand)
    const news = s.state === "again" ? s.words || "The line broke. Trying once more ..." : s.note || ""; this.says.textContent = news || (can("mouse") ? (s.hand === "pad" ? "Hold Start for the mouse. Or here: tap clicks, two fingers right-click or scroll, hold drags." : "Slide to move the pointer, tap to click, two fingers to right-click or scroll, hold to drag.") : "")
    if (this.noted !== news) { this.noted = news; this.helping(!!news || !this.used) } this.hung()          // the first touch takes the words away, a new sentence brings them back for as long as it stands
  }
  // A key that is down over there as long as the finger is on it: so it repeats there, and a game sees it held. Whatever becomes of the finger or of the button, it comes up again
  real(words, code) {
    const b = el("button", {class: "btn"}, words); let who = null; const up = () => { if (who === null) return; who = null; this.held.delete(up); b.classList.remove("on"); Shell.steer.key(code, false) }
    b.addEventListener("pointerdown", p => { if (who !== null) return; who = p.pointerId; this.held.add(up); b.setPointerCapture?.(who); b.classList.add("on"); Shell.feel?.("tap"); Shell.steer.key(code, true) })
    for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(n, p => { if (p.pointerId === who) up() }); return b
  }
  // The row F1 to F12 above the others. Once open it stays open, in the next look as well
  rowed(on) { this.row = on; this.more.classList.toggle("on", on); this.pad.classList.toggle("rowed", on); this.fs.hidden = !on; if (!on) this.lets() }
  lets() { for (const up of [...this.held]) up() }
  // A tap on its button is none on the pad behind it, or it would click over there
  maps(n) { fill(this.map, MOUSE[n].map(([k, w]) => el("div", {}, key(k), w)), el("button", {class: "btn", onpointerdown: e => e.stopPropagation(), onclick: () => { Shell.feel?.("tap"); this.maps(1 - n) }}, n ? "The first five" : "All buttons")) }
  // Whether the sentence is to be seen
  helping(on) { if (this.says.hidden === !on) return; this.says.hidden = !on; this.hung() }
  // The table and the sentence are one sheet. helps(on, wide): whoever hangs it on something hears of it (the wall behind). wide: the table is on it, so it needs the large paper and stays. While the Go asks something nothing hangs there
  hung() { const wide = !this.map.hidden, on = !this.pad.hidden && (wide || !this.says.hidden), now = `${on}${wide}`; if (now === this.hangs) return; this.hangs = now; this.helps?.(on, wide) }
  numbers(n) { if (this.box) this.how.textContent = `${n.still ? "still" : Math.round(n.hz) + "/s"}${n.ms < 0 ? "" : `, ${Math.round(n.ms)} ms`}` }
  // The controller's Y: the field above the keys is there to be written in, and once more it isn't
  types(k) { if (!this.box || this.letters[0].hidden) return; this.line.blur(); if (!k.away) this.line.focus() }
  // Only what's new goes over: what was taken back first, then the letters. Whole ones: an emoji is two halves in here and one letter over there
  typed() { const now = [...this.line.value], had = [...this.had]; let same = 0; while (same < had.length && same < now.length && had[same] === now[same]) same++; for (let i = same; i < had.length; i++) Shell.steer.key(14); if (now.length > same) Shell.steer.text(now.slice(same).join("")); this.had = this.line.value }
  // One finger moves the pointer, a tap is a click, two fingers are the wheel or the right button, hold and then move pulls
  track(e) {
    const all = new Map(); let begun = 0, far = 0, most = 0, held = false, wait = 0
    e.addEventListener("pointerdown", p => {
      if (!e.dataset.on) return; e.setPointerCapture(p.pointerId); all.set(p.pointerId, [p.clientX, p.clientY]); if (all.size > 1) { most = Math.max(most, all.size); return clearTimeout(wait) }
      this.used = true; this.helping(false); begun = performance.now(); far = 0; most = 1; wait = setTimeout(() => { if (far > 8 || most > 1) return; held = true; Shell.feel?.("tap"); Shell.steer.click(0, true) }, 350)
    })
    e.addEventListener("pointermove", p => {
      const was = all.get(p.pointerId); if (!was) return; const dx = p.clientX - was[0], dy = p.clientY - was[1], way = Math.hypot(dx, dy); if (way < 1) return          // small steps add up instead of being rounded away
      all.set(p.pointerId, [p.clientX, p.clientY]); far += way; if (all.size > 1) return Shell.steer.wheel(-dx * 4, dy * 4); const quick = 1.6 + Math.min(2.4, way / 9); Shell.steer.move(dx * quick, dy * quick)
    })
    const up = p => { if (!all.delete(p.pointerId) || all.size) return; clearTimeout(wait); if (held) Shell.steer.click(0, false); else if (p.type === "pointerup" && far < 8 && performance.now() - begun < 300) Shell.steer.click(most > 1 ? 1 : 0); held = false }
    e.addEventListener("pointerup", up); e.addEventListener("pointercancel", up)
  }
}
