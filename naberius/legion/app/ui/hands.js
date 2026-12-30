// The lower screen while another device's screen is on the upper one: a pad for the pointer, letters, and the few switches. He goes on reading behind it.
import {asks, el, fill, tries} from "./dom.js"
import {key} from "./key.js"
import {Board} from "./board.js"
import {Typing} from "./typing.js"
import {Strip} from "./strip.js"
import {Bar} from "./blood-bar.js"
import {Gauge} from "./gauge.js"
import {Row, Stone, Halves} from "./press.js"
const QUALITY = {sharp: "even", even: "quick", quick: "sharp"}, NAMES = {sharp: "sharpest", even: "balanced", quick: "fastest"}, EYES = ["even", "quick", "sharp"]          // the bat on its button: it glides, it stoops, it hangs still and looks
// What the controller is over there as a mouse: first the five one needs, the others after a tap. Two that belong together stand side by side
const MOUSE = [[["rs", "pointer"], ["ls", "scroll"], ["b r2", "click, hold to drag"], ["x l2", "right click"], ["start", "held: Xbox controller"]], [["l1 r1", "held: slow and exact"], ["dpad", "arrow keys"], ["y", "keyboard"], ["a", "Enter"], ["select", "Esc"]]]
const btn = (words, run) => el("button", {class: "btn", onclick: () => { Shell.feel?.("tap"); run() }}, words)
// The words on a stone. before and after: what is only said in the low bar over the keyboard, on the stone its sign says it
const says = (word, before = "", after = "") => { const w = el("em", {}, word), a = el("i", {}, before), b = el("i", {}, after); return {w, b, all: [a, w, b]} }
// F1 to F12, by the numbers of Shell.steer.key
const F = [59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 87, 88]
// What they have chosen for the lower screen. It outlives the hands, for the files take this page while a game has the upper screen, and the page, which may be loaded anew. With the app it's over
const CHOSEN = {keyboard: true, row: false}, keeps = (k, on) => { CHOSEN[k] = on; try { sessionStorage.setItem("hands", JSON.stringify(CHOSEN)) } catch { /* then until the page ends */ } }
try { Object.assign(CHOSEN, JSON.parse(sessionStorage.getItem("hands"))) } catch { /* nothing was chosen yet */ }
export class Hands {
  // keyboard: they want ours. It comes whenever the controller turns to the mouse, and once put away it stays away until then or until Y
  constructor(root) { this.root = root; this.held = new Set(); this.gauge = new Gauge(); this.unseen = () => { if (document.hidden) this.lets(); this.gauge.goes() }; document.addEventListener("visibilitychange", this.unseen) }
  get keyboard() { return CHOSEN.keyboard } set keyboard(on) { keeps("keyboard", on) }
  get row() { return CHOSEN.row } set row(on) { keeps("row", on) }
  // The files take this page: nothing stays held, and nothing goes on listening
  ends() { this.covers = null; this.lets(); this.stones?.stops(); this.strip?.bar.shown(false); this.gauge.ends(); document.removeEventListener("visibilitychange", this.unseen); this.board?.ends?.() }
  show(s) {
    if (s.state !== "on" && s.state !== "again") { this.lets(); this.gauge.ends(); if (this.box) { this.covering(false); const b = this.box; this.went = this.stones.leaves(() => b.remove(), left => this.shuts(left)) } this.box = null; return } this.s = s; const can = x => (s.steer || []).includes(x)
    const fresh = !this.box; if (fresh) {
      this.went?.(); this.went = null; this.had = this.noted = this.hand = this.paper = ""; this.used = this.android = false; this.what = el("b"); this.how = el("span"); this.says = el("p"); this.map = el("div", {class: "map"}); this.first = el("em"); this.others = btn(this.first, () => this.maps(1 - this.nth)); this.maps(0); this.tells = el("div", {class: "tells"}, this.map, this.says); this.pad = el("div", {class: "pad_"}, this.tells); this.track(this.pad)
      this.which = [["mouse", "Mouse"], ["pad", "Xbox controller"]].map(([h, w]) => { const b = btn(says(w).w, () => Shell.seeing({hand: h})); b.dataset.hand = h; return b }); this.turn = el("div", {class: "turn"}, this.which)
      this.line = el("input", {placeholder: "Type here", autocomplete: "off", autocapitalize: "off", spellcheck: "false", onfocus: () => this.writes(true), onblur: () => { this.writes(false); if (this.android) setTimeout(() => { if (this.android) this.puts(true) }, 250) }, oninput: () => this.typed(), onkeydown: e => { if (e.key !== "Enter") return; Shell.steer.key(28); this.line.value = this.had = "" }})
      this.pic = says("", "Picture: "); this.quality = btn(this.pic.all, () => Shell.seeing({quality: QUALITY[this.s.quality] || "even"})); this.snd = says("Sound", "", ": on"); this.loud = btn(this.snd.all, () => Shell.seeing({sound: !this.s.sound})); this.leave = btn(says("Leave").w, () => Shell.unsee()); this.why = el("p", {class: "under"}); this.other = btn(says("Other monitor").w, () => Shell.seeing({monitor: true})); this.moreword = says(""); this.letters = [["Esc", 1], ["Tab", 15], ["Windows", 125]].map(([w, k]) => btn(says(w).w, () => Shell.steer.key(k))).concat(this.more = btn(this.moreword.w, () => this.ours ? this.puts(true) : this.rowed(!this.row)), el("div", {class: "slot", onclick: () => this.line.focus()}, asks(this.line))); this.wayword = says(""); this.way = btn(this.wayword.w, () => Shell.seeing({to: this.s.to})); for (const b of [this.other, this.way]) b.classList.add("leads"); this.turn.append(this.other, this.way); this.more.classList.add("small"); this.foot = el("div", {class: "foot"}); this.keys = el("div", {class: "keys"}, this.letters)
      this.fs = el("div", {class: "fs"}, F.map((code, i) => this.real(`F${i + 1}`, code))); this.told ||= el("p", {class: "told_", onpointerdown: e => { e.stopPropagation(); if (this.s.state !== "on") return; Shell.feel?.("tap"); this.lays(false) }}); this.told.hidden = true          // told: what happens to the line, over the keyboard. The keys under it can't be seen, so a touch on it only takes it away
      this.asked = el("p"); this.ask = el("div", {class: "ask"}, this.asked, el("div", {class: "turn"}, this.answers = [btn([key("b"), says("Stay").w], () => Shell.seeing({to: ""})), btn([key("a"), says("Switch").w], () => Shell.seeing({to: this.s.to, sure: true}))]))          // the Go has to be sure of something first
      this.strip = new Strip(() => { Shell.feel?.("tap"); this.puts(false) }); const bar = this.strip.bar = new Bar(); this.strip.full.append(bar.el); this.strip.feels = s => bar.feels(s); if (this.felt) bar.feels(this.felt); this.box = el("div", {class: "hands"}, el("div", {class: "bar"}, this.what, this.how, this.quality, this.loud, this.leave, el("p", {class: "under pic"}, "Picture"), this.why), this.strip.box, this.turn, this.pad, this.ask, this.fs, this.foot, this.keys, this.gauge.el); if (this.board) this.box.append(this.board.box); this.laid(); this.root.append(this.box)
    }
    this.what.textContent = s.see === "box" ? "Your PC" : "Your Go"; this.pic.w.textContent = NAMES[s.quality] || ""; this.snd.b.textContent = s.sound === false ? ": off" : ": on"; this.other.hidden = s.see !== "box"; this.way.hidden = !s.to; this.wayword.w.textContent = s.to === "game" ? "To Game Mode" : "To the desktop"; fill(this.why, ...(s.where === "game" || s.plays ? ["Your game", el("br"), "stays open"] : [this.what.textContent, el("br"), "keeps running"])); this.way.disabled = !!s.changes || s.state === "again"; for (const k of this.letters) k.hidden = !can("keys") && !can("text"); for (const k of [this.keys, this.fs]) k.classList.toggle("dead", s.state === "again"); this.other.disabled = s.state === "again"; this.keys.hidden = !!s.asks || this.letters[0].hidden; this.ask.hidden = !s.asks; this.pad.hidden = !!s.asks; this.asked.textContent = s.asks || ""; this.pad.dataset.on = can("mouse") && s.state === "on" ? "1" : ""
    this.turn.hidden = !s.hand && this.other.hidden && this.way.hidden || !!s.asks; this.map.hidden = s.hand !== "mouse"; for (const b of this.which) b.hidden = !s.hand, b.classList.toggle("on", b.dataset.hand === s.hand)
    const news = s.state === "again" ? s.words || "The line broke. Trying once more ..." : s.note || ""; this.says.textContent = news || (can("mouse") ? (s.hand === "pad" ? "Hold Start for the mouse. Or here: tap clicks, two fingers right-click or scroll, hold drags." : "Slide to move the pointer, tap to click, two fingers to right-click or scroll, hold to drag.") : "")
    if (this.noted !== news) { this.noted = news; this.told.textContent = news; this.told.hidden = !news; this.helping(!!news || !this.used) }          // the first touch takes the words away, a new sentence brings them back for as long as it stands
    if (s.hand === "mouse" && this.hand === "pad") this.keyboard = true; this.hand = s.hand || this.hand; this.panel(); this.tellsStones(s, fresh); this.hangs(); this.fits()
  }
  // The door behind "Leave" is heard as it falls shut. When there's no time left to be exact, it's silent
  shuts(left) { if (left < .15) return; const t = Shell.clock() + left * 1000, all = [this.onSound?.("door", 1, undefined, t), this.onSound?.("latch", 1, undefined, t + 35)]; return fade => { for (const id of all) if (id != null) Shell.hush?.(id, fade) } }
  // Every button of this page is a stone, see press.js. From right to left, and what's not there leaves its place free: so nothing ever moves away from under a finger
  laid() {
    const r = this.stones = new Row(this.box), top = {top: true}, S = this.S = {hand: new Halves(), eye: new Stone(["glide", "stoop", "hang"], {between: "flap"}), ear: new Stone(["roar", "hush"], {between: "roar1", red: true, on: true}), out: new Stone(["out"]), other: new Stone(["holes", "holes1"], {between: ["holes_r", "holes_l", "holes_n"], walks: true}), way: new Stone(["play", "desk"], {between: ["play1", "desk1", "handup"]}), keys: [new Stone(["burst"]), new Stone(["next1", "next2", "next0"], {walks: true, at: true}), new Stone(["pane"])], type: new Stone(["type"], {red: true})}, [esc, tab, windows, more, slot] = this.letters
    r.add(this.which, S.hand, 99, 36, {...top, right: 110, seed: 5}); r.add(this.quality, S.eye, 37, 36, {...top, right: 70, seed: 10}); r.add(this.loud, S.ear, 31, 36, {...top, right: 36, seed: 13}); r.add(this.leave, S.out, 29, 36, {...top, right: 4, seed: 16})
    r.add(this.other, S.other, 57, 36, {right: 190, seed: 24}); r.add(this.way, S.way, 57, 36, {right: 190, seed: 24}); [[esc, 156, 31, 27], [tab, 122, 31, 30], [windows, 80, 39, 33]].forEach(([b, right, w, seed], i) => r.add(b, S.keys[i], w, 36, {right, seed})); r.add(slot, S.type, 73, 36, {right: 4, seed: 36, cx: 14, word: false, slot: [28, 5, 69, 26]})
    this.plain = [r.add(more, new Stone(), 52, 20, {seed: 11}), r.add(this.others, new Stone(), 60, 18, {seed: 12}), r.add(this.strip.back, new Stone(), 88, 9, {word: false, thick: 1, seed: 58}), ...this.answers.map((b, i) => r.add(b, new Stone(), 104, 28, {word: false, seed: 14 + i}))]; this.fkeys = [...this.fs.children].map((b, i) => r.add(b, new Stone(), 18, 20, {seed: 40 + i}))
  }
  // What the shell says of the look, for the stones. now: the page is new, so nothing has to turn
  tellsStones(s, now) {
    this.strip.says(s); const S = this.S, again = s.state === "again", loud = s.sound !== false, asked = S.ear.since < .8; S.hand.is(s.hand === "pad" ? 1 : s.hand ? 0 : -1, now); S.eye.turns(Math.max(0, EYES.indexOf(s.quality)), now); if (loud && !S.ear.on && !now && asked) this.stones.howls(this.stones.all.find(x => x.stone === S.ear)); S.ear.lit(loud, now); S.ear.turns(loud ? 0 : 1, now); S.other.off = again; S.way.busy = !!s.changes; S.way.off = this.way.disabled && !s.changes; if (!this.way.disabled && !S.way.finger && !s.asks && S.way.since > .6) S.way.since = -1e9; S.way.turns(s.to === "desktop" ? 1 : 0, now); for (const k of [...S.keys, S.type, this.plain[0], ...this.fkeys]) k.off = again
  }
  writes(on) { if (!this.S) return; this.S.type.lit(on); this.stones.goes() }
  // Our keyboard over there is a mouse's: it covers the pad and the lowest rows. It lies dull while the line is broken, and while the Go asks something nothing of it is held
  hangs() {
    const s = this.s, can = x => (s.steer || []).includes(x); this.ours = s.hand === "mouse" && can("keys"); const on = this.ours && this.keyboard && !this.android && !s.asks
    if (on && !this.board) { this.board = new Board(this.box, {head: s.see}); this.board.box.append(this.told); this.typing = new Typing(this.board, Shell.steer, {feels: () => { Shell.feel?.("tap"); if (this.s.state === "on") this.lays(false) }, own: id => id === "android" ? this.androids() : this.puts(false)}) }
    if (!on) this.covering(false); if (this.board) { this.typing.inGame(s.where === "game" || !!s.plays); this.typing.awake(on && s.state === "on"); this.board.burns(s.see); this.board.box.hidden = !on } if (on) { this.covering(true); this.lays() } this.pad.hidden = on || !!s.asks; if (on) this.keys.hidden = true
    this.moreword.w.textContent = this.ours ? "Keyboard" : "F1-F12"; this.more.classList.toggle("on", !this.ours && !!this.row); this.fs.hidden = this.ours || !this.row || this.keys.hidden; this.pad.classList.toggle("rowed", !this.fs.hidden); if (this.fs.hidden) this.ups(); this.gauge.shown(!this.pad.hidden && !this.keys.hidden); this.box.classList.toggle("fed", !!this.felt && !this.pad.hidden && !this.keys.hidden); this.gauge.el.classList.toggle("rowed", !this.fs.hidden); this.fits(); this.foot.hidden = this.keys.hidden && (this.turn.hidden || this.other.hidden && this.way.hidden); this.stones.goes(); this.hung()
  }
  // The keyboard lies over all of the cave, and it's told: covers(true) when nothing of it is to be seen any more, covers(false) before the first of it is
  covering(on) { if (!!this.full === on) return; this.full = on; if (!on) this.covers?.(false); this.box.classList.toggle("full", on); this.strip?.bar.shown(on); if (on) this.covers?.(true) }
  // The sentence over the keyboard stands on one stone over whole rows, that of Q and if it's long that of A as well, so that no letter is cut in half. on: whether there is one
  lays(on = !this.told.hidden) {
    const t = this.told, b = this.board; t.hidden = !on; if (!on) return b.slab(0); const fits = n => { const {top, height} = b.slab(n); t.style.top = `${top}px`; t.style.height = `${height}px`; return !(t.scrollHeight > t.clientHeight + 1) }; if (!fits(1)) fits(2)
  }
  // Ours comes or goes
  puts(on) { this.keyboard = on; this.android = false; this.show(this.s) }
  // Android's own, for emoji and for speaking. When it has gone, ours is there again
  androids() { this.android = true; this.show(this.s); this.line.focus() }
  // A key that is down over there as long as the finger is on it: so it repeats there, and a game sees it held. Whatever becomes of the finger or of the button, it comes up again
  real(words, code) {
    const b = el("button", {class: "btn"}, says(words).w); let who = null; const up = () => { if (who === null) return; who = null; this.held.delete(up); b.classList.remove("on"); Shell.steer.key(code, false) }
    b.addEventListener("pointerdown", p => { if (who !== null) return; who = p.pointerId; this.held.add(up); b.setPointerCapture?.(who); b.classList.add("on"); Shell.feel?.("tap"); Shell.steer.key(code, true) })
    for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(n, p => { if (p.pointerId === who) up() }); return b
  }
  // The row F1 to F12 above the others, where our keyboard isn't. Once open it stays open, in the next look as well
  rowed(on) { this.row = on; this.hangs() }
  ups() { for (const up of [...this.held]) up() }
  lets() { this.ups(); this.typing?.lets() }
  // A tap on its button is none on the pad behind it, or it would click over there
  maps(n) { this.nth = n; this.first.textContent = n ? "The first five" : "All buttons"; fill(this.map, MOUSE[n].map(([k, w]) => el("div", {}, key(k), w)), this.others) }
  // Whether the sentence is to be seen
  helping(on) { if (this.says.hidden === !on) return; this.says.hidden = !on; this.panel(); this.hung() }
  // What the buttons do and the sentence below it are one panel. It's there as long as one of them is
  panel() { this.tells.hidden = this.map.hidden && this.says.hidden; this.tells.classList.toggle("wide", !this.map.hidden); this.fits() }
  // helps(on, wide): whoever hangs that panel on something hears of it (the wall behind). wide: the table is on it, so it needs the large paper. While the Go asks something, or our keyboard lies over it, nothing hangs there
  hung() { const wide = !this.map.hidden, on = !this.pad.hidden && !this.tells.hidden, now = `${on}${wide}`; if (now === this.paper) return; this.paper = now; this.helps?.(on, wide) }
  // The longest sentence under the list is a little taller than its place: then both stand closer together, or its upper and lower edge would be cut off
  fits() { const t = this.tells, p = this.pad; t.classList.remove("tight"); if (!t.offsetHeight) return; const c = getComputedStyle(p); if (t.offsetHeight > p.clientHeight - (parseFloat(c.paddingTop) || 0) - (parseFloat(c.paddingBottom) || 0)) t.classList.add("tight") }
  // What the Thor feels of itself. How full it is stands over the keyboard
  feels(s) { this.felt = s; this.gauge.feels(s); if (this.box) this.strip.feels(s) }
  numbers(n) { if (this.box) this.how.textContent = `${n.still ? "still" : Math.round(n.hz) + "/s"}${n.ms < 0 ? "" : `, ${Math.round(n.ms)} ms`}` }
  // The controller's Y: our keyboard, or away with it. away: Android's was there and has gone. Where ours can't be, the field is there to be written in, and once more it isn't
  types(k) { if (!this.box || !this.ours && this.letters[0].hidden) return; if (this.ours) { const on = !!k.away || this.android || !this.keyboard; this.android = false; this.line.blur(); return this.puts(on) } this.line.blur(); if (!k.away) this.line.focus() }
  // Only what's new goes over: what was taken back first, then the letters. Whole ones: an emoji is two halves in here and one letter over there
  typed() { const now = [...this.line.value], had = [...this.had]; let same = 0; while (same < had.length && same < now.length && had[same] === now[same]) same++; for (let i = same; i < had.length; i++) Shell.steer.key(14); if (now.length > same) Shell.steer.text(now.slice(same).join("")); this.had = this.line.value }
  // One finger moves the pointer, a tap is a click, two fingers are the wheel or the right button, hold and then move pulls
  // A button may lie on the pad ("All buttons"). A finger alone on it is the button's own, or a tap would click over there as well. With a second one down, on it or beside it, both are the pad's
  track(e) {
    const all = new Map(); let own = null, begun = 0, far = 0, most = 0, held = false, wait = 0
    e.addEventListener("pointerdown", p => {
      this.touches?.(); this.gauge.touch(); if (!e.dataset.on) return; if (p.isPrimary) own = null; if (!all.size && !own && p.target?.closest?.("button")) { own = p; return } const takes = q => { e.setPointerCapture(q.pointerId); all.set(q.pointerId, [q.clientX, q.clientY]) }, first = !all.size, on = own; own = null; if (on) tries(() => takes(on)); takes(p); if (!first) { most = Math.max(most, all.size); return clearTimeout(wait) }
      this.used = true; this.helping(false); begun = performance.now(); far = 0; most = all.size; wait = setTimeout(() => { if (far > 8 || most > 1) return; held = true; Shell.feel?.("tap"); Shell.steer.click(0, true) }, 350)
    })
    e.addEventListener("pointermove", p => {
      if (own?.pointerId === p.pointerId) own = p; const was = all.get(p.pointerId); if (!was) return; this.gauge.touch(); const dx = p.clientX - was[0], dy = p.clientY - was[1], way = Math.hypot(dx, dy); if (way < 1) return          // small steps add up instead of being rounded away
      this.touches?.(); all.set(p.pointerId, [p.clientX, p.clientY]); far += way; if (all.size > 1) return Shell.steer.wheel(-dx * 4, dy * 4); const quick = 1.6 + Math.min(2.4, way / 9); Shell.steer.move(dx * quick, dy * quick)
    })
    const up = p => { if (own?.pointerId === p.pointerId) own = null; if (!all.delete(p.pointerId) || all.size) return; clearTimeout(wait); if (held) Shell.steer.click(0, false); else if (p.type === "pointerup" && far < 8 && (most < 2 || performance.now() - begun < 300)) Shell.steer.click(most > 1 ? 1 : 0); held = false }
    e.addEventListener("pointerup", up); e.addEventListener("pointercancel", up)
  }
}
