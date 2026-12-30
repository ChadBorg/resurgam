// Seeing another device's screen, and showing this one. The picture lies behind this page (SHELL.md, "Another device's screen"): here is where one presses,
// what is said until it's there, and the tear in the wall it is seen through.
import {key} from "./key.js"
import {el, fill} from "./dom.js"
import {Main, NAME, YOUR} from "./main.js"
import {seal, ink} from "./small.js"
import {unit} from "./wall.js"
const page = document.getElementById("page"), over = document.getElementById("over"), html = document.documentElement.classList, THEIRS = {box: "Your PC", go: "Your Go"}
const through = s => s.state === "on" || s.state === "again", STEPS = [.03, .07, .15, .3, .52, .8, 1.15]
// A slit with torn edges, k from 0 (nothing) to beyond 1 (all of it), as the way around what is left of the wall. In whole blocks, like everything here
function torn(k) {
  const W = innerWidth, H = innerHeight, b = unit() * 2, cx = Math.round(W / 2 / b) * b, cy = Math.round(H / 2 / b) * b, r = W * .72 * Math.min(1, .25 + k), up = [], down = [], rag = (i, s) => { const h = n => { const v = Math.sin(n * 91.7 + s) * 4375.85; return v - Math.floor(v) }, j = Math.floor(i / 5), t = i / 5 - j; return h(j) * (1 - t) + h(j + 1) * t }
  for (let x = Math.max(0, cx - Math.floor(r / b) * b), i = 0; x < Math.min(W, cx + r); x += b, i++) { const t = (x + b / 2 - cx) / r, y = H * .95 * k * Math.sqrt(Math.max(0, 1 - t * t)), on = s => Math.max(b, Math.round(y * (.72 + .5 * rag(i, s)) / b) * b); up.push([x, cy - on(1)]); down.unshift([x, cy + on(7)]) }
  return `path(evenodd, "M0 0H${W}V${H}H0ZM${up[0][0]} ${cy}${up.map(p => `V${p[1]}H${p[0] + b}`).join("")}${down.map(p => `V${p[1]}H${p[0]}`).join("")}Z")`
}
Object.assign(Main.prototype, {
  // What stands above the folders on the first page of a device: one press each
  presses(h) {
    if (!Shell.see || this.pick) return []; const row = (name, less, key, words, run) => ({name, less, key, words, run, at: h + ":#" + name, kind: "other", sign: "Desktop", disk: true})
    if (h !== "thor") return [row("See its screen", "", "See it", `${THEIRS[h]}'s screen comes up here, and you can use it from here. Back closes it.`, () => this.see(h))]
    const s = Shell.seen?.() || {state: "none"}; if (s.state !== "none") return [row("Stop showing this screen", s.by ? `${THEIRS[s.by]} sees it` : "", "Stop", "It's closed there at once.", () => Shell.hide())]
    return ["box", "go"].map(to => row(`Show this screen on ${YOUR[to]}`, "", "Show it", "It opens there. Android asks you first, each time.", () => this.showOn(to)))
  },
  // The same for the row of buttons, on every page of a device
  sees(h) { return Shell.see && !this.pick && ["r3", h === "thor" ? "Show this screen" : "See its screen"] },
  async see(h) { if (h === "thor") return this.showOn(); if (this.sought) return; this.sought = true; const r = await Shell.see(h); this.sought = false; if (!r.ok) this.say(r.words, true) },
  async showOn(to) {
    if (!to) { const c = await this.layers.choose("Show this screen on", ["box", "go"].map(h => ({name: NAME[h], head: h}))); if (!c) return; to = c.head }
    if (this.showing) return; this.showing = true; this.say(`Asking ${YOUR[to]} ...`); const r = await Shell.show(to); this.showing = false; this.say(r.words, !r.ok)
  },
  // ---- each time something changes with the screen that is looked at
  sight(s) {
    const was = this.looked || {state: "none"}; this.looked = s; if (through(s)) { this.asks(null); this.tear(true); this.overlaid(s); this.handed(s); return } this.overlaid(null); this.handed(null); if (through(was)) this.tear(false)
    if (s.state === "none") return this.asks(null); if (s.state !== "over") return this.asks(s)
    this.asks(null); Shell.unsee(); if (!s.words) return; this.say(s.words, true)
  },
  // Until it's there: who is being asked, or the four digits, and one way out
  asks(s) {
    if (!s) { const w = this.waits; this.waits = null; w?.shut(); return }
    if (!this.waits) {
      const title = el("h2"), digits = el("div", {class: "slots"}), words = el("p"), who = el("span"), no = el("button", {class: "btn", onclick: () => Shell.unsee()}, "Never mind")
      this.waits = {title, digits, words, who, shut: this.layers.open(el("div", {class: "layer"}, el("div", {class: "card seek", role: "dialog"}, el("div", {class: "whose"}, who, title), digits, words, no)), b => { if (b === "a" || b === "b") Shell.unsee() })}
    }
    const o = this.waits; if (o.see !== s.see) fill(o.who, ink(seal(s.see), "lit")); o.see = s.see; o.title.textContent = s.digits ? "Once, so that your PC knows this Thor" : `${THEIRS[s.see]}'s screen`
    fill(o.digits, [...s.digits || ""].map(d => el("b", {}, d))); o.digits.hidden = !s.digits; o.words.textContent = s.words || (s.state === "opening" ? "Here it comes." : `Reaching for ${YOUR[s.see]} ...`)
  },
  // The wall tears open, and behind it is the other screen. Closed it goes the other way
  tear(open) {
    if (this.torn === open) return; this.torn = open; if (open) this.jug.lies(true); clearTimeout(this.tearT); html.add("hole"); page.style.visibility = ""; let i = 0; if (open) Shell.feel?.("tear")
    const step = () => { if (i < STEPS.length) { page.style.clipPath = torn(STEPS[open ? i : STEPS.length - 1 - i]); i++; this.tearT = setTimeout(step, 34); return } page.style.clipPath = ""; if (open) page.style.visibility = "hidden"; else { html.remove("hole"); this.flicker() } }; step()
  },
  // The few words that lie over the picture. They never take a touch away
  overlaid(s) {
    const again = s?.state === "again", words = !s ? "" : again ? s.words || "The line broke. Trying once more ..." : s.note || "", key = again + words + !!s?.changes; if (this.overs === key) return; this.overs = key; clearTimeout(this.overT)
    fill(this.words_ ||= over.appendChild(el("div")), words && el("div", {class: "slab" + (again ? " dark" : "") + (again && s.changes ? " gone" : "")}, el("span", {}, words))); if (words && !again) this.overT = setTimeout(() => fill(this.words_), 8000)
  },
  // What the controller is over there from now on, for a moment. When it opens a bit later, because it only finds its place then
  handed(s) {
    if (s?.state === "again" && s.changes) { clearTimeout(this.handT); if (this.hand_) fill(this.hand_); return }       // nothing is there that it could be
    const hand = s?.state === "on" ? s.hand || "" : s?.state === "again" ? this.hand : "", was = this.hand; if (hand === was) return; this.hand = hand; clearTimeout(this.handT); const box = this.hand_ ||= over.appendChild(el("div")); fill(box); if (!hand) return
    this.handT = setTimeout(() => { fill(box, el("div", {class: "slab mode"}, hand === "mouse" ? "Mouse" : "Xbox controller", el("small", {}, key("start"), hand === "mouse" ? "held: controller" : "held: mouse"))); this.handT = setTimeout(() => fill(box), 2200) }, was ? 0 : 900)
  },
  // The cave takes the page's place: the wall is whole again
  mended() { clearTimeout(this.tearT); this.overlaid(null); this.handed(null); page.style.clipPath = page.style.visibility = ""; html.remove("hole") },
  // ---- this screen, seen on another device
  watched(s) {
    const p = this.page; if (p?.files && p.at === "thor:/" && p.items.length) { const f = p.items[this.list.i]; p.load(true).then(() => { if (this.page === p) this.list.go(f?.run ? 0 : Math.max(0, p.items.findIndex(x => x?.at === f?.at))) }) }       // the rows above the folders become more or fewer: the candle stays with its own
    if (s.state === "none" && s.words) this.say(s.words, true)
  }
})
