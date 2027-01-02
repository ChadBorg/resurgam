// The big screen: the files of all three devices, and everything one can do with them. A wall with names on it, and one candle: it stands where one is.
import {el, fill, tries} from "./dom.js"
import {Wall, unit, ROW} from "./wall.js"
import {Spine, CANDLE} from "./spine.js"
import {key, pressed, let_go, burns} from "./key.js"
import {List} from "./list.js"
import {Layers, label, nameOf} from "./layers.js"
import {sign, shine, relief, seal, ink, candle, burn, smoke, drop, line, resize, fuse, DOWN, UP, RIGHT, LEFT, dyes, carried, lands, stands, sways} from "./small.js"
import {colours, fall, nail} from "./fall.js"
import {Sleeper} from "./hung.js"
import {Bottle, loud} from "./bottle.js"
import {Still} from "./still.js"
import {row} from "./row.js"
import {spell, title, spells, ready} from "./spell.js"
import {casts, joins, stays, Follows} from "./whole.js"
import {wake, strike, lives} from "./wakes.js"
import {size, day, clock, brief, long, month, count, power, KIND, MANY} from "./kinds.js"
// The signs of the row on the left. The names before the colon are the pages
const HERE = {search: "trail", archive: "twice", ledger: "book", box: "courier", gear: "helm", other: "three"}
export const HEADS = ["box", "go", "thor"], PLACE = {box: "Documents, in the folder Legion", go: "Downloads, in the folder Legion", thor: "Download, in the folder Legion"}, NAME = {box: "Mother Box", go: "Legion Go", thor: "Thor", phone: "Phone"}, YOUR = {box: "your PC", go: "your Go", thor: "your Thor", phone: "your phone"}, SHORT = {box: "PC", go: "Go", thor: "Thor"}
export const headOf = at => at.split(":")[0], join = (at, n) => at + (at.endsWith("/") || at.endsWith(":") ? "" : "/") + n, last = at => at.split("/").pop().replace(/^\+/, "")
// What a copy is called where it lies now, if that's another name than it had: "same (2).txt"
export const renamed = (name, at) => { const n = at ? at.slice(Math.max(at.lastIndexOf("/"), at.indexOf(":")) + 1) : ""; return n && n !== name ? n : "" }
const q = encodeURIComponent, wayOf = at => [NAME[headOf(at)], ...at.slice(at.indexOf(":") + 1).split("/").filter(Boolean).map(x => x.replace(/^\+/, ""))]
export const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)) } catch { return null } }
// An icon of a few dots is made larger once, in whole blocks: the browser draws the layer a picture is alone in only as finely as the picture itself, and one of a few dots runs over its edges
const tiny = i => {
  const w = i.naturalWidth, h = i.naturalHeight, k = Math.ceil(256 / w); if (!w || !h || w > 63) return
  try { const c = document.createElement("canvas"); c.width = w * k; c.height = Math.min(1024, h * k); const g = c.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(i, 0, 0, c.width, c.height); i.src = c.toDataURL(); return true } catch {}
}
const LATE = 150          // ms: that long nobody is told to wait
const SIGNS = new Set(["Desktop", "Downloads", "Documents", "Pictures", "Videos", "Music", "folder", "picture", "video", "sound", "text", "document", "archive", "program", "disk", "other"])
// Words of the lowest row that take turns have the room of the longer one, so the signs beside them stand still
const ROOM = {Mark: "Unmark", Look: "Open"}
const iconOf = f => { const n = f.run ? f.sign : f.disk ? "disk" : f.kind === "folder" ? (f.quick || f.name) : f.kind; return SIGNS.has(n) ? n : f.kind }
export class Main {
  constructor(root) {
    this.root = root; this.devs = {}; this.marked = new Map(); this.jobs = new Map(); this.spells = spells; this.pages = []; this.news = {errands: [], vessel: [], ledger: 0}; this.zone = "list"; this.pickRail = 0; this.pick = null; this.pos = null; this.landed = new Map(); this.settling = null; this.togo = 0; this.broke = []; this.ends = []
    this.wallC = el("canvas", {id: "wall"}); this.wall = new Wall(this.wallC)
    const item = (cls, pic, words, run, name) => el("button", {class: "go " + cls, onclick: run, "aria-label": name}, el("span", {class: "sig"}, pic), words)
    this.dev = HEADS.map(h => { const s = seal(h), name = el("b"), less = el("small"), b = item("dev", s, el("span", {class: "who"}, name, less), () => { if (b.held) b.held = false; else this.device(h) }, NAME[h]); this.holds(b, h); const tap = h === "box" ? null : new Bottle(false); if (tap) b.append(tap.at); return {h, s, name, less, b, tap} })
    // The way to the settings, and he himself, are only signs while all the text is
    this.tools = [["search", "Search", () => this.search()], ["archive", "Copies", () => this.open(this.copiesPage())], ["ledger", "Passed through", () => this.open(this.ledgerPage())], ["box", "Errands", () => this.open(this.errandsPage())], ["gear", "Settings", () => this.open(this.settingsPage())], ["other", "Naberius", () => this.visit()]].map(([s, name, run]) => ({s, name, run, badge: el("i", {hidden: true}), pic: sign(HERE[s]), word: spell(name, {deep: /gear|other/.test(s)})})); for (const t of this.tools) { t.b = item("tool", t.pic, [el("span", {class: "who"}, t.word.e), t.badge], t.run, t.name); t.b.addEventListener("pointerdown", () => strike(t.pic)) }
    this.rail = el("nav", {id: "rail"}, this.dev.map(d => d.b), this.tools.map(t => t.b)); this.cursor = el("div", {id: "cursor"}, this.fire = candle())
    this.head = el("header", {id: "head"}); this.nothing = el("div", {class: "nothing", hidden: true}); this.list = new List((r, i, on) => { this.page?.draw(r, i, on); if (this.whole) { if (r.classList.contains("plain")) return; if (!this.list.wall) joins(r, (this.list.cell - (r.querySelector(".icon.wide") ? 42 : 38)) * this.u); casts(r, e => e.closest(".name") ? {} : {late: 110}) } else r.casts = null }, {move: () => this.moved(), glide: t => this.glide(t), tap: i => this.tap(i), hold: i => { this.list.go(i); Shell.feel?.("tap"); this.press("y") }, part: (i, p) => p === "mark" && this.page.mark ? (this.list.go(i), this.page.mark(i), true) : false, scroll: () => { this.rolls(); this.place() }})
    this.mid = el("main", {id: "mid"}, this.list.box); this.side = el("aside", {id: "side"}); this.still = new Still(this.side); this.hints = el("div", {class: "hints"}); this.burning = el("div", {id: "burn"}); this.facts = el("div", {id: "facts"}); this.foot = el("footer", {id: "foot"}, this.hints, this.facts, this.burning); this.fuse = fuse(); this.off = el("div", {id: "off", hidden: true}); this.says = el("div", {id: "says", role: "status"}); this.sweep = el("div", {id: "sweep", hidden: true}); this.bat = new Sleeper(); this.jug = new Bottle(true); this.jugOf = el("b"); this.jugIs = el("p"); this.jugs = el("div", {id: "jug", hidden: true}, this.jug.at, el("div", {}, this.jugOf, this.jugIs))
    this.top = el("div", {id: "top"}, this.wallC, this.rail, this.head, this.side, this.jugs, this.bat.at, this.mid, this.nothing, this.foot, this.fuse, this.cursor, this.bat.sky, this.off, this.sweep, this.says); fill(root, this.top); this.layers = new Layers(this.top); this.layers.shut = () => this.unheld()
    this.spine = new Spine(this); this.follow = new Follows(() => this.zone === "list", () => { if (this.zone === "rail") return this.places[this.pickRail].word; const r = this.list.rows.get(this.list.i); return r?.word || r?.casts?.[0] }); this.reads = globalThis.MutationObserver && new MutationObserver(() => { if (this.whole) { this.follow.wrote(this.side); this.reads.takeRecords() } }); this.reads?.observe(this.side, {childList: true, subtree: true, characterData: true}); this.sizes = new ResizeObserver(() => this.sized()); this.sizes.observe(root)
  }
  async start({state, copies}) {
    for (const c of copies) this.jobs.set(c.id, c); this.began = performance.now(); this.sized(); this.state(state); this.burnt(); this.screens(Shell.screens?.())
    ready.then(() => { if (this.whole && this.page) this.anew() }); const was = store("last") || {head: "box", at: {}}; this.at = was.at || {}; this.trail = {}; await Promise.race([ready, new Promise(r => setTimeout(r, 400))]); const first = this.device(HEADS.includes(was.head) ? was.head : "box", true); this.newer?.(); await first; this.flicker()
  }
  // The cave takes its place: nothing of it goes on
  // ends: whoever hangs something in here says how it's taken away again
  stop() { this.layers.pen?.puts(); for (const f of this.ends.splice(0)) tries(f); this.over = true; this.sizes.disconnect(); clearInterval(this.beat); this.reads?.disconnect(); for (const t of [this.follow.t, this.offT, this.seeing, this.glowT, this.landT, this.counts]) clearTimeout(t); this.mended() }
  // Held for a moment, a device shows its screen
  holds(b, h) { let t = 0; const off = () => clearTimeout(t); b.addEventListener("pointerdown", () => { b.held = false; off(); t = setTimeout(() => { b.held = true; Shell.feel?.("tap"); this.see(h) }, 550) }); for (const e of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(e, off); b.addEventListener("contextmenu", e => e.preventDefault()) }
  screens(s) { this.layers.pen?.lies(); const t = this.tools[5]; t.b.hidden = !!s?.both || !this.onVisit; this.railed() }
  // --- how things stand
  state(s) {
    const was = this.st; this.st = s; if (!s.linked && !this.unlink) { let done; const p = this.layers.link({must: true, shut: f => { done = f }}); this.unlink = () => done?.(); p.then(() => { this.unlink = null; this.devices(); this.reload() }) } else if (s.linked && this.unlink) this.unlink()
    if (!s.linked) this.pour()                              // nothing waits any more
    if (s.online && was && !was.online) { this.dawning = !!this.page?.broken?.(); this.waking = 0 }
    this.offline(); if (was?.online && !s.online && s.why === "silent" && this.page?.files && this.headNow !== "thor" && this.pages.length < 2) this.reload(); if (s.online && (!was || !was.online)) { this.pour(); this.devices(); if (was) this.reload() }
    this.newer?.(); this.card?.(); this.kindles?.()
  }
  offline() {                                               // a moment of silence at the beginning is no trouble
    const s = this.st, quiet = s.why === "asking"; clearTimeout(this.offT); if (s.online || !s.linked) { this.off.hidden = true; this.beside(); return } if (quiet && performance.now() - this.began < 2000) { this.offT = setTimeout(() => this.offline(), 2100); return }
    this.off.hidden = false; this.off.classList.toggle("quiet", quiet); this.off.says = s.words || "Your PC doesn't answer."; fill(this.off, el("span"), s.why === "silent" && s.can.wake && el("button", {class: "btn", onclick: () => this.wake()}, "Wake it"), s.why === "unknown" && el("button", {class: "btn", onclick: () => this.layers.link()}, "Link again")); this.beside(); this.railed()
  }
  // It stands beside the name of the place, never on it: in full, or short, or only what can be done about it (the rail says the rest), and if that's still too much, the name gives way
  beside() {
    const o = this.off, w = o.firstChild, told = !!this.page?.tellsOff?.(); o.style.display = told ? "none" : ""; this.top.classList.toggle("away", !o.hidden && !told); this.head.style.paddingRight = ""; if (o.hidden || told || !w) return; const way = this.head.firstElementChild, room = this.root.getBoundingClientRect().right - (way ? way.getBoundingClientRect().right : 0) - 10 * this.u
    for (const words of [o.says, "No answer", ""]) { if (!words && !w.nextSibling) break; w.textContent = words; w.hidden = !words; if (o.offsetWidth <= room) return } this.head.style.paddingRight = o.offsetWidth + 10 * this.u + "px"
  }
  // The candle is out. One presses, the wick begins to glow, and it glows until the PC answers
  async wake() {
    if (this.waking) return; const me = this.waking = performance.now(); this.flicker(); this.empty(); this.keys(); const r = await Shell.wake(); if (this.waking !== me) return; if (!r.ok) { this.waking = 0; this.empty(); this.keys(); return this.say(r.words, true) } if (!this.page?.broken?.()) this.say(r.words)
    setTimeout(() => { if (this.waking !== me) return; this.waking = 0; this.slept = true; this.empty(); this.keys() }, 90000)
  }
  async devices() { const r = await Shell.call("GET", "/look"); if (r.status !== 200) return; for (const d of r.devices) this.devs[d.head] = d; this.railed() }
  // What is known of a device: "" it's there, "silent" it doesn't answer us, "unknown" nobody can ask it now, or what the PC says: off, closed, old
  how(h) { if (!this.st?.online && this.st?.why !== "asking") return {box: "silent", go: "unknown"}[h] || ""; const s = this.devs[h]?.state; return s && s !== "on" ? s : "" }
  // The same as power() in kinds.js, but the PC has no battery, and what it said last counts for nothing once it's silent
  power(h) { return h === "box" ? "" : this.st?.online || this.st?.why === "asking" ? power(this.devs[h]) : "unknown" }
  // For a bottle: if the number is known, and only the cord isn't, there's blood in it all the same
  blood(h) { const w = this.power(h); return w === "unknown" && this.devs[h]?.battery != null && !this.how(h) && (this.st?.online || this.st?.why === "asking") ? "still" : w }
  railed() {
    const h = this.headNow, inRail = this.zone === "rail"; this.places = [...this.dev, ...this.tools.filter(t => !t.b.hidden)]; this.shelved()
    for (const d of this.dev) { const v = this.devs[d.h], how = this.how(d.h), open = d.h === h && !this.page?.tool, on = inRail && this.places[this.pickRail] === d; d.b.classList.toggle("on", open); d.b.dataset.power = this.power(d.h); ink(d.s, on ? "lit" : how && how !== "unknown" ? "off" : open ? "open" : ""); d.name.textContent = NAME[d.h]; d.less.textContent = {silent: "no answer", unknown: "", closed: "closed", old: "needs an update", off: "off"}[how] ?? (v?.battery != null ? `${v.battery} %` : ""); const word = d.b.dataset.power; d.less.classList.toggle("loud", loud(v?.battery, word)); d.tap?.says(v?.battery ?? null, v || how ? this.blood(d.h) : "", d.h, !this.beat) } this.filled()
    for (const t of this.tools) { t.word?.light(this.page?.tool === t.s || inRail && this.places[this.pickRail] === t, this.hurry); t.b.classList.toggle("on", this.page?.tool === t.s); wake(t.pic, inRail && this.places[this.pickRail] === t ? 2 : this.page?.tool === t.s ? 3 : 1) } this.places.forEach((p, i) => p.b.classList.toggle("here", inRail && i === this.pickRail)); this.badges()
  }
  // Every place in the rail has a course of its own; between the devices and the tools one stays free if there's room
  shelved() { const G = this.geo; if (!G) return; const all = Math.floor((G.H - G.head + ROW) / ROW), gap = this.places.length < all ? 1 : 0; this.places.forEach((p, i) => { p.y = G.head - ROW + (i + (i > 2 ? gap : 0)) * ROW; const t = p.y * this.u + "px"; if (p.b.style.top !== t) p.b.style.top = t }) }
  badges() { const run = this.open_().length + this.behind, ask = this.news.errands.filter(e => e.question).length; if (ask > (this.knocks || 0)) Shell.flare?.("asks"); this.knocks = ask; for (const [s, n] of [["archive", run], ["box", ask]]) { const t = this.tools.find(t => t.s === s); t.badge.hidden = !n; t.badge.textContent = n } }
  // The page one is on. For its first moment, until the letters are there, the app has none, and copies, news and buttons come all the same (early.mjs)
  get page() { return this.pages[this.pages.length - 1] }
  get headNow() { return this.page?.head || this.last || "box" }
  // --- pages
  // under: a page of a tool that has the tool itself behind it
  open(p, i = 0, top = null) { if (this.page) { this.page.i = this.list.i; this.page.top = this.list.goal } if (p.tool && this.page?.tool === p.tool && !p.under && !this.page.under) return; if (p.tool && !p.under) this.pages = this.pages.filter(x => !x.tool); this.pages.push(p); this.zone = "list"; this.show(i, top) }
  back() { if (this.pages.length < 2) return false; this.pages.pop(); this.show(this.page.i || 0, this.page.top ?? null); this.page.again?.(); strike(this.list.awake); return true }          // the picture beside that line was pressed and gone in the same moment, so it answers now
  show(i = 0, top = null) { const p = this.page; if (this.stood !== p) { this.stood?.leaves?.(); this.stood = p; p.comes?.() } this.broad(p); this.title(); const n = p.count(); this.list.set(n, p.where?.(i) ?? i, top, !!p.wall); this.moved(true); this.railed(); this.empty() }
  // A page of pictures and one that is only to be read have the right side as well: nothing is said about a line there
  broad() { const w = this.page?.wall ? "wall" : this.page?.wide ? "wide" : ""; if ((this.breadth || "") === w) return false; this.breadth = w; this.top.classList.toggle("broad", !!w); this.list.bare(); this.roomy(); return true }
  title() {
    const p = this.page, t = p.title(), way = t.way || [], deep = !t.spell && this.whole && !stays(t.name) && t.name.length < 30; t.spell ||= deep; if (p.cast && p.cast.word !== t.name) p.cast = null
    fill(this.head, el("div", {class: "way"}, way.map(w => [el("bdi", {}, w), el("i", {}, "›")]), el("h1", {class: t.spell && "cast"}, t.spell ? (p.cast ||= title(t.name, {deep})).e : el("bdi", {}, t.name))), this.named = el("div", {class: "right"}, t.right || "")); if (this.whole) casts(this.head); else this.head.casts = null; this.beside()
  }
  // A folder with nothing in it, or a device that doesn't answer: a sentence, and below it what one can do, as in every question.
  // That one has to wait is only said when one has really waited: most answers are there sooner, and then the line would flash up for a single picture
  empty() {
    const p = this.page; if (!p) return; this.top.classList.toggle("told", !!p.broken?.()); let w = p.count() ? null : p.none?.()
    if (!w || !p.waits?.()) { clearTimeout(p.lateT); p.lateT = 0; p.late = false } else if (!p.late) { p.lateT ||= setTimeout(() => { p.lateT = 0; p.late = true; if (this.page === p) this.empty() }, LATE); w = null }
    this.nothing.hidden = !w; this.said = w; if (!w) return this.place(); if (w.name) w.picks = [w]; if (this.nthOf !== p) { this.nthOf = p; this.nth = 0 } this.nth = Math.max(0, Math.min(this.nth, (w.picks?.length || 1) - 1))
    fill(this.nothing, el("p", {}, w.words), (w.picks || []).map((o, i) => el("button", {class: "pick" + (i === this.nth ? " on" : ""), onclick: () => { this.flicker(); this.nth = i; this.empty(); this.press("a") }}, el("span", {}, o.name, o.less && el("small", {}, o.less))))); this.place()
  }
  refresh() { const p = this.page; if (this.list.i >= p.count()) this.list.i = Math.max(0, p.count() - 1); const i = this.list.i; if (this.broad() || !!p.wall !== !!this.list.wall) this.list.set(p.count(), i, null, !!p.wall); else this.list.grow(p.count()); this.title(); this.empty(); this.sided() }
  reload() { this.page?.load?.(true) }
  // Is all the text a spell just now? (whole.js) Never where one says where something goes to, and never on a page about what didn't work
  get whole() { return !!spells.deep && !this.pick && !this.page?.plain }
  // Everything is written again: a switch for the spells was pressed
  anew() { for (const r of this.list.rows.values()) r.key = ""; this.list.fill(true); this.railed(); this.title(); this.keyed = this.fitted = ""; this.sided() }
  // --- light and candle
  // The page in points: head, courses of names, foot. What's left over goes to the head and the foot, so the last course always ends on a joint
  sized() {
    const r = this.root.getBoundingClientRect(); if (!r.width) return; const u = unit(), W = Math.floor(r.width / u + .35), H = Math.floor(r.height / u + .35), up = H > 1.25 * W, slim = r.width < 700, low = up ? 88 : 0, n = Math.max(3, Math.floor((H - 40 - low) / ROW)), rest = Math.max(0, H - 40 - low - n * ROW), head = 22 + (rest >> 1)
    const S = document.documentElement.style; if (this.u !== u) { this.u = u; resize(this.root) } this.geo = {W, H, up, slim, low, n, head, foot: H - head - low - n * ROW, rail: slim ? 30 : 80, side: up || slim ? 0 : 107}; for (const [k, v] of Object.entries({"--u": u, "--course": ROW * u, "--head": head * u, "--foot": this.geo.foot * u, "--rail": this.geo.rail * u, "--side": 107 * u, "--low": low * u, "--rows": n * ROW * u})) S.setProperty(k, v + "px")
    this.top.classList.toggle("up", up); this.top.classList.toggle("slim", slim); this.fuse.width = W - this.geo.rail - 19; resize(this.fuse.parentNode); this.wall.size(); if (this.places) this.shelved(); this.roomy(); this.page?.sized?.(); if (this.page) this.title(); this.burnt(true); this.sided()
  }
  roomy() { const G = this.geo, w = !!this.page?.wall, all = w || !!this.page?.wide; G.n = Math.floor((G.H - G.head - G.foot - (all ? 0 : G.low)) / ROW); document.documentElement.style.setProperty("--rows", G.n * ROW * this.u + "px"); const room = G.W - G.rail - (all ? 0 : G.side); this.spine.lays(); this.wall.lay(G.head, [G.rail, G.head, G.rail + room, G.head + G.n * ROW]); this.list.box.style.left = (w ? 9 : 11) * this.u + "px"; this.list.box.style.width = (room - (w ? 9 : 12)) * this.u + "px"; this.list.wall = w; this.list.size(room - (w ? 9 : 12), G.n * ROW); this.place() }
  // Where the candle stands, in points: its left upper corner. null: nowhere, then a picture is the light
  spot() {
    const G = this.geo, L = this.list, p = this.page; if (!G || !p) return null; if (this.zone === "rail") return [1, this.places[this.pickRail].y - 3]; const x = this.spine.here ? CANDLE : G.rail + 1
    if (!p.count()) return [x, G.head - 3 + (this.said?.picks ? ROW * (1 + this.nth) : 0)]; if (L.wall) return null; const y = L.spot()[1] - L.goal; return y < -2 || y > (G.n - 1) * ROW + 2 ? null : [x, G.head - 3 + y]
  }
  cold() { return this.zone === "list" && !!this.page?.broken?.() }
  // At once, without a way there
  place() { const s = this.spot(); this.pos = s && [...s]; this.list.jumped = this.list.scroll; this.shown(); this.page?.placed?.() }
  // The list moves: the cave below paints nothing beforehand then
  rolls() { const now = performance.now(); if (now - (this.rolled ?? -1e4) > 300) { this.rolled = now; Shell.tell?.({moves: true}) } }
  // The candle goes there and the names move up or down, both in whole points, about a tenth of a second
  glide(now) {
    if (this.going) return; this.going = true; this.settling = null; this.togo = 99; let was = 0, way = 0, at = this.list.scroll; if (!this.pos) this.pos = this.spot(); const go = t => {
      if (was) this.pace = .7 * (this.pace || 8) + .3 * (t - was); const dt = Math.min(150, was ? t - was : 8), k = 1 - Math.exp(-dt / 34), L = this.list, s = this.spot(); was = t; let still = true; const near = (a, b) => { if (Math.abs(a - b) < .7) return b; still = false; return a + (b - a) * k }
      this.rolls(); at = near(at, L.goal); L.put(Math.round(at)); const old = this.pos; this.pos = s && old ? [near(old[0], s[0]), near(old[1], s[1])] : s; this.pull = s && old ? [s[0] - old[0], s[1] - old[1]] : [0, 0]; this.togo = still || !s || !old ? 0 : Math.hypot(s[0] - this.pos[0], s[1] - this.pos[1]); if (Math.abs(this.pull[1]) > 5) way = Math.sign(this.pull[1]); if (still) { this.pull = [0, 0]; L.fill(); if (way) this.settling = lands(way, l => { if (this.settling === l && !this.going && this.pos) this.lights() }) } this.shown(); if (still) this.going = false; else requestAnimationFrame(go) }; if (now) go(now); else requestAnimationFrame(go)
  }
  shown() {
    const s = this.pos, G = this.geo; if (!G) return; const on = !!s, cold = this.cold(), x = on && Math.round(s[0]), y = on && Math.round(s[1]); if (this.cursor.on !== on) { this.cursor.on = on; this.cursor.style.visibility = on ? "" : "hidden" } if (on) this.cursor.style.transform = `translate(${x * this.u}px, ${y * this.u}px)`
    this.lights(); const head = this.fire.dye?.[2] ?? this.colour(); if (!on || cold && !this.waking) this.wall.light(null, null, {scroll: this.list.scroll, head}); else this.wall.light(x + 4, y + 10, {scroll: this.list.scroll, head, low: cold ? 2.6 : 0})
  }
  colour() { return this.zone === "rail" ? this.places[this.pickRail].h || "" : this.page?.tool ? "" : this.headNow }
  // The flame itself: it bends when it's carried, else it stands and now and then moves a little
  lights() {
    const n = this.beats || 0, [dx, dy] = this.pull || [0, 0], up = this.risen ? performance.now() - this.risen : 999; if (this.cold()) return smoke(this.fire, n, this.waking ? 1 + [1, 2, 1, 0, 1, 2, 2, 1][n % 8] : 0)
    const [foot, tip] = dyes(this.fire, this.colour(), this.going ? this.togo : 0); burn(this.fire, up < 90 ? UP : up < 180 ? 3 : up < 330 ? DOWN : Math.abs(dy) > 5 ? carried(dy) : dx > 6 ? RIGHT : dx < -6 ? LEFT : stands(n, this.settling), foot, tip)
  }
  // (odd: the screen's dots can get finer or coarser while the window stays as large in the page's own measure, on another display. Then no box changes and nobody is told, and half of it would have another size than the rest. Every other change has long been put right after one beat)
  flicker() {                                                // it burns while somebody's there, then it stands still: no work for a picture nobody looks at
    this.lit = performance.now(); if (this.beat || this.over) return; const go = () => { if (document.hidden || performance.now() - this.lit > 25000 && !this.waking && !(this.jug.move && !this.jugs.hidden && !this.torn)) { clearInterval(this.beat); this.beat = 0; this.jug.lies(true); spells.lives(false); lives(false); return } this.odd = this.u === unit() ? 0 : (this.odd || 0) + 1; if (this.odd > 1) this.sized(); const here = !this.layers?.top; spells.lives(here); lives(here, this.tools.filter(t => !t.b.hidden).map(t => t.pic), this.page?.awake ? this.page.awake() : this.list.awake); this.beats = (this.beats || 0) + 1; const n = this.beats; if (!this.going && this.pos) { this.lights(); const k = sways(n); if (k !== null && !this.cold()) this.wall.flick(k) } this.bat.breathe(n); for (const d of this.dev) d.tap?.moment(); if (!this.jugs.hidden && !this.torn) this.jug.moment(!here) }; this.beat = setInterval(go, 130)
  }
  // The PC is there again: the flame stands up, and the light runs over the wall from the left to the right
  dawn() { this.dawning = false; this.slept = false; this.risen = performance.now(); this.wall.dawn(this.colour()); setTimeout(() => this.bat.blink(), 440); this.top.classList.remove("dawn"); void this.top.offsetWidth; this.top.classList.add("dawn"); setTimeout(() => this.top.classList.remove("dawn"), 900); const s = this.spot(); if (s && this.said === null && this.zone === "list") { this.pos = [s[0], s[1] + ROW]; this.shown(); setTimeout(() => this.glide(), 340) } let n = 0; const up = () => { if (!this.going) this.lights(); if (n++ < 24) requestAnimationFrame(up) }; up(); this.flicker() }
  // While a button is held and the machine can't keep up, the light on the stone waits for the moment the hand lets go; the chosen picture is bright all the same
  moved(first) { if (first) this.place(); this.sided(); clearTimeout(this.glowT); if (this.quick && this.pace > 22) { this.gleam?.remove(); this.gleam = null; this.glowT = setTimeout(() => this.glow(), 90) } else this.glow(); clearTimeout(this.seeing); this.seeing = setTimeout(() => { const f = this.page?.item?.(this.list.i); Shell.tell?.({see: f?.kind || "", at: (this.list.spot()[0] + this.list.cell / 2) / (this.list.w || 1), of: this.headNow}) }, 160); if (!first) this.page?.moved?.(this.list.i) }
  // In a wall of pictures the chosen one is the light: its colours fall on the stone around it and on the edges of its neighbours
  glow() {
    const L = this.list, p = this.page, old = this.gleam; if (!L.wall || !p?.wall || this.zone === "rail") { old?.remove(); this.gleam = null; return } const f = p.item(L.i), k = f && f.at + f.time, e = f && colours(k, L.rows.get(L.i)?.querySelector("img")), key = k + L.cols + L.i + L.n + !!e; if (old?.key === key) return; old?.remove(); this.gleam = null; if (!e) return
    const [x, y] = L.spot(), c = L.cols, i = L.i, there = j => j >= 0 && j < L.n, near = {l: i % c && 6, r: i % c < c - 1 && there(i + 1) && 6, t: there(i - c) && 10, b: there(i + c) && 10}, g = fall(e, L.cell - 6, 34, {x: this.geo.rail + 12 + x, y: 6 + y, near}); g.style.transform = `translate(${(x + 3 - g.off[0]) * this.u}px, ${(y + 6 - g.off[1]) * this.u}px)`; g.key = key; L.all.append(g); this.gleam = g
  }
  sided() {
    clearTimeout(this.sideT); const p = this.page, i = this.list.i; if (!p) return; const go = () => { if (p !== this.page) return; const at = p.wall && this.geo?.slim ? this.named : this.facts; if (at !== this.facts) fill(this.facts); for (const [e, k] of [[this.named, "facts"], [this.head, "named"]]) e.classList.toggle(k, at === this.named)
      if (p.wall) { this.still.lay(); fill(at, p.info?.(i)) } else fill(this.facts), this.still.lay(p.count() ? p.side?.(i) : null); this.nested(); this.fits() }
    if (this.quick) this.sideT = setTimeout(go, 140); else go(); this.keys()
  }
  // The lowest row: what the buttons do, and beside it the picture's name or what's being copied. The buttons say less, one thing after the other, until there's room for that.
  // How much less doesn't depend on the name, or the row would hop from picture to picture. A narrow page has the name above, beside the name of the folder
  fits() {
    const G = this.geo, F = this.facts, B = this.burning; if (!G || !this.can) return; this.spoken(); this.cuts() }
  spoken() {
    const G = this.geo, F = this.facts, B = this.burning, what = F.firstChild ? "name" : B.firstChild ? this.burnText.textContent : "", now = [this.keyed, what, G.W, this.u].join("|"); if (this.fitted === now) return; this.fitted = now
    const s = getComputedStyle(this.foot), room = this.foot.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), to = F.firstChild ? 206 : B.firstChild ? 66 + (G.slim ? 0 : this.burnText.scrollWidth) : 0
    for (let less = 0; less < 6; less++) { this.hinted(less); if (this.hints.offsetWidth + to <= room) return }
  }
  // A name that's too long: first the date beside it goes, then it's cut in its middle, always as close to the three dots. (The browser's own dots leave a gap of any width behind them)
  cuts() {
    const at = this.geo.slim && this.page?.wall ? this.named : this.facts, n = at?.querySelector(".name"); if (!n) return; const [a, b] = n.querySelectorAll("bdi"), s = a.parentNode, full = n.full ||= [[...a.textContent], b.textContent], much = () => a.getBoundingClientRect().width > s.getBoundingClientRect().width + .01 // scrollWidth is rounded: half a point too wide and the browser puts its own dots there
    const now = at.clientWidth; if (n.cut === now) return; n.cut = now; a.textContent = full[0].join(""); b.textContent = full[1]; at.classList.remove("bare"); if (!much()) return; at.classList.add("bare"); if (!much()) return
    const cut = k => { a.textContent = full[0].slice(0, k).join("").trimEnd() + "…" }; b.textContent = full[1].trimStart(); let few = 1, many = full[0].length; while (few < many) { const k = few + many + 1 >> 1; cut(k); if (much()) many = k - 1; else few = k } cut(few)
  }
  // Where all the text is a spell and the row belongs to files, "Read all" is the first to go: "See its screen" stays
  // less: 1 closer together, 2 "Its screen", 3 nothing about the screen (the rail says it too, and the first page of each device), 4 no word beside B, 5 nor beside Start
  hinted(less) { this.hints.classList.toggle("tight", less > 0); const few = this.zone !== "rail" && this.page?.tool !== "gear"; fill(this.hints, this.can.filter(([b]) => b === "l3" && few ? !less : less < 3 || b !== "r3" && b !== "l3").map(([b, w, dim]) => el("button", {class: "hint", ...dim && {style: {opacity: .55}}, onclick: () => this.press(b), onpointerdown: () => this.finger(b, true), onpointerup: () => this.finger(b), onpointercancel: () => this.finger(b), onpointerleave: () => this.finger(b)}, (this.signs ||= {})[b] = key(b, this.signs[b]), less > 3 && b === "b" || less > 4 && b === "start" ? null : el("span", {class: "says", "data-room": ROOM[w]}, b === "r3" && less > 1 ? w.replace(/^\w+ (.)/, (_, c) => c.toUpperCase()) : this.whole && b !== "r3" ? this.follow.cap(w) : w)))) }
  // A finger on a sign. What only works while it's held goes the way of the real button
  finger(b, down) { if (b === "l3") this.button({name: b, down: !!down}); else if (down) pressed(b, this.does(b)); else let_go(b) }
  // Whether a button does anything just now. While a folder hasn't answered yet only Back and Start do, and a dimmed one doesn't
  does(b) { return !!this.layers.top || !["a", "b", "x", "y", "start"].includes(b) || !!this.can?.some(k => k[0] === b && !k[2]) && (b === "b" || b === "start" || this.zone === "rail" || !this.page?.waits?.()) }
  // At the foot of the right side stands the battery of the device whose files these are, large, wherever what hangs above it leaves the room. One only: the others stand small beside their names.
  // One of his bats sleeps there where nothing else needs the room. Beside a bottle it hangs two rows higher up instead, as long as there's no picture and no word
  nested() {
    const G = this.geo, p = this.page, u = this.u, at = this.root.getBoundingClientRect(), last = this.side.lastElementChild, low = last ? (last.getBoundingClientRect().bottom - at.top) / u : 0, room = !!G.side && !!p.files && !p.wall && p.count() > 0 && !this.pick, foot = G.head + (G.n - 2) * ROW, y = G.head + G.n * ROW - 72, jug = room && this.headNow !== "box" && G.n > 4 && low < y - 1
    if (this.jugs.hidden === jug) { this.jugs.hidden = !jug; if (jug) this.jug.stirs(); else this.jug.lies() } if (jug) { this.jugs.style.transform = `translate(${(G.W - 105) * u}px, ${y * u}px)`; this.filled() }
    const x = G.W - 34, top = G.head + ROW, over = r => r.width > 0 && (r.right - at.left) / u > x - 21 && (r.bottom - at.top) / u > top - 7 && (r.top - at.top) / u < top + 38; this.bat.hang(jug ? ![...this.side.querySelectorAll(".view > *, h2, p")].some(e => over(e.getBoundingClientRect())) : room && low < foot - 3, x, jug ? top : foot, u)
  }
  // What the large bottle says. The name in the colour of the device's fire, for its sign stands behind the blood
  filled() { if (!this.jugs || this.jugs.hidden) return; const h = this.headNow, v = this.devs[h], word = v || this.how(h) ? this.blood(h) : "", n = v?.battery ?? null; this.jugs.style.visibility = word ? "" : "hidden"; if (!word) return; this.jug.says(n, word, h, !this.beat); this.jugOf.textContent = NAME[h]; this.jugOf.dataset.of = word === "unknown" ? "" : h; this.jugIs.textContent = n == null ? "" : `${n} %`; this.jugIs.className = loud(n, word) ? "loud" : word === "unknown" ? "old" : "" }
  // Where the words are spells there's one more: the left stick, held, shows what they all say. (Beside files only the rail has some, and that row is full)
  // A stands first, B always last. Until a folder has answered the old row stays, and then it changes at once: two signs for a moment, and then all of them, that's a hop
  keys() { burns(this.colour()); if (this.page && spells.deep) { this.follow.moves(this.stands() + this.page.at, this.hurry); if (this.zone === "rail") this.follow.opens() } if (!this.page || this.zone !== "rail" && this.page.waits?.() && this.can?.length) return; const k = this.zone === "rail" ? [["a", this.places[this.pickRail].name.textContent || this.places[this.pickRail].name], this.places[this.pickRail].h && this.sees(this.places[this.pickRail].h), ["b", "Back to the list"]].filter(Boolean) : this.page.keys?.(this.list.i) || []; if (this.spells?.on && !this.geo?.slim && (this.zone === "rail" || this.page.tool === "gear" && !this.page.wide || this.whole)) k.push(["l3", "Read all"]); k.sort((x, y) => (x[0] === "b") - (y[0] === "b")); const now = k.map(x => x.join()).join("|") + (this.whole ? "~" : ""); if (this.keyed === now) return; this.keyed = now; this.can = k; this.fits() }
  passing(words) { if (!words) return; this.sweep.textContent = words; this.sweep.hidden = false; clearTimeout(this.sweepT); this.sweepT = setTimeout(() => { this.sweep.hidden = true }, 900) }
  // --- buttons and touches
  tap(i) { this.flicker(); this.hurry = this.list.hurry = false; const p = this.page; if (this.zone === "rail") this.toList(); if (i !== this.list.i) { this.list.go(i); if (!p.now?.(i)) return } Shell.feel?.("tap"); this.touched = true; try { return this.press("a") } finally { this.touched = false } }
  button(b) {
    this.flicker(); if (b.name === "l3" && !b.again) spells.all(b.down); if (!b.down) { this.spine.loose(); return let_go(b.name) } if (!b.again) pressed(b.name, this.does(b.name)); const now = performance.now(), way = /^(up|down|left|right)$/.test(b.name) && this.stands(); this.quick = b.again && now - (this.was || 0) < 150; this.hurry = this.list.hurry = now - (this.was || 0) < 300; this.was = now; if (b.again && !["up", "down", "left", "right", "l1", "r1", "l2", "r2"].includes(b.name)) return
    const l = this.layers.top; if (l) return l.press(b.name); this.press(b.name, b.again); if (way && way !== this.stands()) Shell.flare?.("move", {way: b.name})
  }
  stands() { return [this.zone, this.pickRail, this.list.i, this.nth, this.pages.length].join() }          // where one is just now: for the fire round the sticks, which leans where one goes (rings.js)
  toRail() { const p = this.page; this.pickRail = Math.max(0, this.places.findIndex(x => (p.tool ? x.s === p.tool : x.h === this.headNow))); this.zone = "rail"; this.railed(); this.quietly(true); this.glide(); this.keys() }
  toList() { this.zone = "list"; this.railed(); this.quietly(false); this.glide(); this.keys() }
  quietly(on) { this.list.quiet = on; const r = this.list.rows.get(this.list.i); if (r) this.list.shade(r, this.list.i); this.glow() }
  press(b, again) {
    const p = this.page, L = this.list; if (!p) return; if (b === "b" && this.sought) return Shell.unsee()
    // Out of the rail the row of buttons is written last: before the new page is there it would show for a single picture what the page underneath can do
    if (this.zone === "rail") { const n = this.places.length; if (b === "up" || b === "down") this.pickRail = (this.pickRail + (b === "up" ? n - 1 : 1)) % n; else if (b === "right" || b === "b") return this.toList(); else if (b === "a") { const x = this.places[this.pickRail]; if (x.pic) strike(x.pic); this.zone = "list"; this.quietly(false); this.railed(); this.place(); const r = x.run ? x.run() : this.device(x.h); this.keys(); return r } else if (b === "r3") { const x = this.places[this.pickRail]; return x.h && this.see(x.h) } else return; this.railed(); this.keys(); return this.glide() }
    if ((b === "up" || b === "down") && !p.count()) { const n = this.said?.picks?.length || 0; if (n < 2 || again) return; this.nth = (this.nth + 1) % n; [...this.nothing.querySelectorAll(".pick")].forEach((e, i) => e.classList.toggle("on", i === this.nth)); this.glide(); return this.keys() }
    if (b === "up" || b === "down") { const d = b === "up" ? -1 : 1, step = L.cols * (again && this.held > 14 && !L.wall ? 3 : 1); this.held = again ? (this.held || 0) + 1 : 0; if (!L.go(L.i + d * step >= L.n && Math.floor(L.i / L.cols) < Math.floor((L.n - 1) / L.cols) ? L.n - 1 : L.i + d * step < 0 && L.cols > 1 ? L.i : L.i + d * step) && L.n) { if (again) this.spine.ends(d); else L.go(b === "up" ? L.n - 1 : 0) } return }
    if (L.wall && (b === "right" || b === "left" && L.i % L.cols)) return L.go(L.i + (b === "left" ? -1 : 1)); if (b === "left") return again ? undefined : this.toRail(); if (b === "right") return
    if (b === "l1" || b === "r1") { if (again) return; const i = HEADS.indexOf(this.headNow); return this.device(HEADS[(i + (b === "l1" ? 2 : 1)) % 3]) }
    if (b === "l2" || b === "r2") { const d = b === "l2" ? -1 : 1, to = p.jump ? p.jump(L.i, d) : L.i + d * L.seen * L.cols; L.go(to); return this.passing(p.word?.(L.i)) }
    if (b === "r3" && p.files && !this.pick) return this.see(p.head); if (b === "select") return this.search(); if (b === "a" && !again) strike(L.awake); if (p.press(b, L.i) !== false) return; if (b === "b") { if (this.pick) return this.unpick(); if (!this.back()) this.leave() }
  }
  async leave() { const n = this.behind, c = await this.layers.choose("Close Legion?", [{name: "Stay"}, {name: "Close", less: n ? `What has begun goes on. ${n} ${n === 1 ? "hasn't" : "haven't"} begun yet and won't go` : "Copies go on"}]); if (c?.name === "Close") Shell.leave() }
  // One slab for what went well and one for what didn't; a new word takes the place of the old one. It never lies on the name of the place: if there's no room beside that,
  // the short form, and if that doesn't fit either, a course lower. While a question is asked it waits
  say(words, bad, wax, short) {
    if (!words) return; if (bad) Shell.flare?.("fails"); const k = bad ? "bad" : "good", S = this.saying ||= {}; if (this.layers.asking) { (this.untold ||= {})[k] = [words, bad, wax, short]; return } if (S[k]) clearTimeout(S[k].t); else { const e = el("div", {class: "say " + k}); this.says.append(e); S[k] = {e} }
    const e = S[k].e, put = w => fill(e, wax && drop(line(wax)), el("span", {}, w)), way = this.head.firstElementChild, room = this.layers.top ? 1e4 : this.root.getBoundingClientRect().right - (way ? way.getBoundingClientRect().right : 0) - 14 * this.u; this.says.classList.remove("low"); put(words); if (short && e.offsetWidth > room) put(short); this.says.classList.toggle("low", this.says.offsetWidth > room)
    S[k].t = setTimeout(() => { e.remove(); S[k] = null; if (bad) { this.broke = []; this.unborn = 0 } else this.landed.clear() }, bad ? 7000 : 3600)
  }
  unheld() { const h = this.untold; if (!h || this.layers.asking) return; this.untold = null; for (const w of Object.values(h)) this.say(...w) }
  // Copies that arrive while one still reads of the last one are counted together: "20 pictures are on your Go."
  arrived(j) {
    if (!this.saying?.good && !this.untold?.good) this.landed.clear(); const to = headOf(j.to) in YOUR ? headOf(j.to) : "thor", l = this.landed.get(to) || {n: 0, kinds: new Set()}; l.n += j.kind === "folder" ? 1 : j.files || 1; l.kinds.add(j.files > 1 && j.kind !== "folder" ? "other" : j.kind); l.name = j.name; l.as = renamed(j.name, j.at); this.landed.set(to, l)
    clearTimeout(this.counts); const still = (this.calm || 0) - performance.now(); if (still > 0) this.counts = setTimeout(() => this.come(j), still); else this.come(j)          // what was just said can be read first
  }
  come(j) {
    const all = [...this.landed], n = all.reduce((a, [, l]) => a + l.n, 0); if (n) this.say(all.map(([h, l], i) => `${l.n === 1 ? l.name : `${l.n.toLocaleString("en-US")} ${l.kinds.size === 1 && MANY[[...l.kinds][0]] || "things"}`}${i ? "" : l.n === 1 ? " is" : " are"} on ${YOUR[h]}${l.n === 1 && l.as ? `, as ${l.as}` : ""}`).join(", ") + ".", false, headOf(j.from), n > 1 ? `${n.toLocaleString("en-US")} things have arrived.` : "It has arrived.")
  }
  visit() { this.onVisit ? this.onVisit() : this.say("He sits on the other screen.") }
  // --- files
  async device(h, first, to) {                               // to: the folder to stand in. Not by way of this.at: keep() has just written there where one was
    this.keep(); this.last = h; const kept = this.trail?.[h]; if (kept?.length && !first) { this.pages = kept; this.show(this.page.i || 0, this.page.top ?? null); this.page.load(true); return }
    const root = h + ":/", at = to || first && this.at[h] || root, way = []; let p = at; while (p.length > root.length) { way.unshift(p); p = p.slice(0, p.lastIndexOf("/")); if (p.length < root.length) p = root } way.unshift(root); this.pages = way.map(a => this.filesPage(a)); this.show(); await this.page.load()
  }
  keep() { const files = this.pages.filter(p => p.files); if (!files.length) return; if (this.page?.files) { this.page.i = this.list.i; this.page.top = this.list.goal } this.trail[files[0].head] = files; this.at[files[0].head] = files[files.length - 1].at; store("last", {head: this.last, at: this.at}) }
  filesPage(at) {
    const M = this, h = headOf(at), S = store("sort") || {by: "", down: 0}, items = [], loading = new Map(), top = at === h + ":/"; let total = 0, bad = null, loaded = false, free = null, sort = S.by ? S : {by: "name", down: 0}
    const get = first => Shell.call("GET", `/look/list?at=${q(at)}&first=${first}&most=500&sort=${sort.by}&down=${sort.down}`, null, {patience: 20})
    const P = {
      files: true, at, head: h, waits: () => !loaded, by: () => sort.by, broken: () => !!bad, items, item: i => items[i], count: () => total,
      title: () => { const w = wayOf(at), n = items.filter(Boolean), sum = total && n.length === total ? n.reduce((a, f) => a + (f.disk ? 0 : f.size || 0), 0) : 0; return {name: M.pick && top ? `Where on ${YOUR[h]}?` : w[w.length - 1], way: w.slice(0, -1), right: M.pick ? `for ${M.pick.words}` : !loaded ? "" : bad ? "" : top ? (free ? size(free) + " free" : "") : total ? count(total, "thing") + (sum ? ", " + size(sum) : "") : "empty"} },
      async load(again) {
        let r = await get(0); const first = !loaded || !!bad; bad = r.status === 200 ? null : r; loaded = true
        if (bad) { total = items.length = 0; P.wall = false } else {
          // A folder of pictures is a wall of pictures, the newest first
          const pics = r.items.filter(f => f.kind === "picture").length, wall = !M.pick && pics >= 8 && pics > .7 * r.items.length; if (wall && !S.by && sort.by !== "time") { sort = {by: "time", down: 1}; r = await get(0); if (r.status !== 200) return P.load() } P.wall = wall
          free = r.free; const quick = (r.quick || []).map(f => ({...f, quick: f.name})), have = new Set(quick.map(f => f.at)), rest = r.items.filter(f => !have.has(join(at, f.name))), list = [...top ? M.presses(h) : [], ...quick, ...(r.disks || []).map(d => ({...d, kind: "folder", disk: true})), ...rest].map(f => ({...f, at: f.at || join(at, f.name)})); items.length = 0; items.push(...list); total = r.total + list.length - r.items.length; P.off = total - r.total }
        if (M.page === P) { M.refresh(); if (M.dawning && !bad) M.dawn(); if (P.want) { const w = join(at, P.want), was = M.list.i; P.want = ""; P.finds(w).then(i => { if (i >= 0 && M.page === P && M.list.i === was) M.list.go(i) }) } else if (first && !bad && items[0]?.run && !M.list.i) M.list.go(items.findIndex(f => !f?.run)); M.sided() }
      },
      more(i) { const first = Math.floor((i - P.off) / 500) * 500; if (!loading.has(first)) loading.set(first, (async () => { const r = await get(first); loading.delete(first); if (r.status !== 200) return r; r.items.forEach((f, k) => { items[first + k + P.off] = {...f, at: join(at, f.name)} }); if (M.page === P) { M.list.fill(true); M.sided() } return r })()); return loading.get(first) },
      // On which line something lies, also beyond what has been fetched so far. -1: it isn't here
      async finds(to) { let i; while ((i = items.findIndex(f => f?.at === to)) < 0 && !to.endsWith("/.")) { let k = 0; while (k < total && items[k]) k++; if (k >= total) break; await P.more(k); if (!items[k]) break } return i },
      // The folder above one that was opened straight away (Legion begins where one was, "Show where it lies" goes to the file) hasn't been looked into yet
      again() { if (!loaded) P.load() },
      // All there is, also what nobody has seen yet. Gives "" or why it didn't work
      async whole() { for (let k = 0; k < total; k++) if (!items[k]) { const r = await P.more(k); if (!items[k]) return r?.words || "The folder has just changed. Try again." } return "" },
      async all() { const t = setTimeout(() => M.say("Marking ..."), 250), why = await P.whole(); clearTimeout(t); if (why) return M.say(why, true); for (const f of items) if (f && !f.disk) M.marked.set(f.at, f); if (M.page === P) { M.list.fill(true); M.sided() } },
      // A PC that sleeps: to its screen (that wakes it, too), or only out of its sleep. Can it not be woken from here, it says why
      none: () => bad ? {words: M.slept && P.wakes() ? "It still doesn't answer. Is it plugged in, and at home in the same Wi-Fi?" : !M.st.online && M.st.why === "silent" && M.st.can.far || bad.words || "That didn't work.", picks: P.wakes() ? [...M.pick || !Shell.see || h === "thor" ? [] : [{name: "See its screen", less: "Wakes your PC first, that can take a minute", key: "See it", run: () => M.see(h)}], M.waking ? {name: "Waking it ...", less: "That can take a minute", run() {}} : {name: "Wake it", key: "Wake it", less: h === "box" ? "Just that, and you stay here" : "Your PC. Everything goes through it", run: () => M.wake()}] : [{name: "Try again", key: "Try again", run: () => P.load(true)}]} : {words: loaded ? `Nothing in “${last(at) || NAME[h]}” on ${YOUR[h]}.` : `Looking into ${YOUR[h]} ...`},
      wakes: () => bad && !M.st.online && M.st.can.wake && M.st.why !== "unknown",
      draw(r, i, on) {
        const f = items[i], mk = !!f && M.marked.has(f.at); if (!f) { r.key = ""; r.sign = r.nail = null; fill(r, el("span", {class: "txt"}, "...")); if (loaded) P.more(i); return }
        const key = at + f.at + f.time + mk + !!P.wall + M.whole; if (r.key === key) return; r.key = key; const pic = f.kind === "picture" && !f.cloud, mine = () => sign(iconOf(f), h), wax = mk && drop(line(h)); r.sign = pic ? null : mine(); const nw = P.wall ? M.list.cell - 6 : 19; if (pic && r.peg?.width !== nw) r.peg = nail(nw, P.wall ? 6 : 5); r.nail = pic ? r.peg : null
        const img = pic && el("img", {class: "pic", crossorigin: "anonymous", decoding: "async", src: Shell.small(f.at, f), alt: "", draggable: "false", onload: e => { if (!tiny(e.target) && P.wall && items[M.list.i] === f) M.glow() }, onerror: e => { const s = mine(); e.target.parentNode?.classList.remove("dim"); e.target.replaceWith(s); if (r.key === key) { r.nail?.remove(); r.nail = null; r.sign = s; M.list.shade(r, i) } }})
        if (f.run) return fill(r, el("span", {class: "icon"}, r.sign), el("div", {class: "txt keep"}, el("div", {class: "name"}, el("span", {}, f.name)), f.less && el("div", {class: "less"}, f.less)))
        if (P.wall) return fill(r, r.nail, el("div", {class: "hang" + (pic ? " dim" : " thing")}, img || r.sign, !pic && label(nameOf(f))), wax)
        fill(r, el("span", {class: "icon" + (pic ? " dim" : ""), "data-part": "mark"}, r.nail, img || r.sign, wax), el("div", {class: "txt"}, label(nameOf(f))), el("div", {class: "end"}, f.disk ? size(f.free) + " free" : f.kind === "folder" ? "" : size(f.size), !f.disk && !f.quick && f.time ? [f.kind !== "folder" && el("br"), day(f.time)] : ""))
      },
      now: i => (items[i]?.run || items[i]?.kind === "folder") && !P.wall, mark(i) { const f = items[i]; if (!f || f.disk) return; M.marked.has(f.at) ? M.marked.delete(f.at) : M.marked.set(f.at, f); Shell.feel?.("stamp"); M.list.redraw(i); M.sided() },
      info: i => { const f = items[i]; return f && [M.marked.size > 0 && el("span", {class: "wax"}, drop(line(headOf([...M.marked.keys()][0]))), el("span", {}, `${M.marked.size}`, el("span", {class: "more"}, " marked"))), el("div", {class: "bright"}, label(nameOf(f))), !M.marked.size && el("span", {class: "more"}, f.time ? brief(f.time) : size(f.size))] },
      side(i) {
        const f = items[i]; if (!f) return null; if (f.run) return [el("div", {class: "view"}, relief("Desktop", h)), el("h2", {}, f.name), el("p", {}, f.words)]; const n = M.marked.size, view = el("div", {class: "view"}), G = M.geo, facts = el("p"), more = el("p", {class: "more"}), says = w => fill(facts, w.filter(Boolean).map((x, i) => [i > 0 && el("br"), x])), show = () => says([f.disk ? `${size(f.free)} free of ${size(f.size)}` : [KIND[f.kind], f.kind !== "folder" && size(f.size)].filter(Boolean).join(", "), f.time && !f.quick && long(f.time), f.cloud && "Only in the cloud, it's fetched first."]); show()
        if (f.kind === "picture" && !f.cloud) M.hung(f, view); else if (f.kind === "folder") P.peek(f, view, says); else fill(view, relief(iconOf(f), h))
        if (f.kind === "text" && f.size < 2e6) { view.soon = true; fetch(Shell.text(f.at, f)).then(r => r.ok ? r.text() : "").catch(() => "").then(t => M.still.into(view, ...t ? [el("pre", {}, t.slice(0, 700))] : [])) } if (f.kind !== "folder") M.went(f, more)
        return [view, el("h2", {}, el("bdi", {}, nameOf(f))), facts, more, n > 0 && el("p", {class: "wax"}, drop(line(headOf([...M.marked.keys()][0]))), `${count(n, "thing")} marked`)]
      },
      async peek(f, view, says) {                             // what's in a folder, before one goes there
        const kept = (M.peeks ||= new Map()).get(f.at), t = f; if (!kept) await new Promise(r => setTimeout(r, 180)); if (items[M.list.i] !== t || M.page !== P) return
        const r = kept || await Shell.call("GET", `/look/list?at=${q(f.at)}&first=0&most=500&sort=name&down=0`, null, {patience: 8}); if (r.status !== 200) return M.still.into(view, r.status ? el("p", {}, r.words || "") : null); M.peeks.set(f.at, r); if (M.peeks.size > 60) M.peeks.delete(M.peeks.keys().next().value); const pics = r.items.filter(x => x.kind === "picture" && !x.cloud), six = [...pics.slice(0, 6), ...r.items.filter(x => !pics.includes(x))].slice(0, 6), sum = r.items.length === r.total ? r.items.reduce((a, x) => a + (x.size || 0), 0) : 0
        M.still.into(view, six.map((x, i) => { const p = x.kind === "picture" && !x.cloud; return el("span", {class: "one", style: {"--x": 33 * (i % 3), "--y": 23 * Math.floor(i / 3)}}, p && nail(30, i < 3 ? 6 : 4), p ? el("img", {src: Shell.small(join(f.at, x.name), x), alt: "", onerror: e => { e.target.previousSibling?.remove(); e.target.replaceWith(sign("picture", h)) }}) : sign(iconOf(x), h)) })); M.nested(); says([r.total ? count(r.total, "thing") + (sum ? ", " + size(sum) : "") : "0 things", f.disk && `${size(f.free)} free of ${size(f.size)}`, f.time && !f.quick && long(f.time)])
      },
      keys: i => { const f = items[i]; return M.pick ? [f && ["a", "Open"], ["x", "Put it here"], ["y", "New folder"], ["b", "Back"]].filter(Boolean) : bad ? [M.said?.picks?.[M.nth]?.key && ["a", M.said.picks[M.nth].key], M.pages.length > 1 && ["b", "Back"]].filter(Boolean) : total ? [["a", f?.run ? f.key : f?.kind === "folder" ? "Open" : "Look"], !f?.disk && ["x", M.marked.size > 1 || M.marked.size && !M.marked.has(f?.at) ? `Send ${M.marked.size}` : "Send"], !f?.disk && ["y", M.marked.has(f?.at) ? "Unmark" : "Mark"], ["start", "More"], !f?.run && M.sees(h), M.pages.length > 1 && ["b", "Back"]].filter(Boolean) : [["start", "More"], ["b", "Back"]] },
      press(b, i) {
        const f = items[i]
        if (b === "a") { if (bad) return M.said?.picks?.[M.nth]?.run(); if (!f) return; if (f.run) return f.run(); if (f.kind === "folder") { M.open(M.filesPage(f.at)); M.keep(); return M.page.load() } if (M.pick) return; return M.look(f, P) }
        if (b === "x") return M.pick ? M.put(at) : M.send(M.marked.size ? [...M.marked.values()] : f && !f.disk ? [f] : []); if (b === "y") return M.pick ? M.folder(P) : P.mark(i); if (b === "start") return M.menu(P, f, S)
        if (b === "b" && M.marked.size && !M.pick && M.pages.length < 2) { M.marked.clear(); M.list.fill(true); M.sided(); return } if (b === "b" && M.pages.length > 1) { M.back(); const k = M.page.items?.findIndex(f => f?.at === at); if (k >= 0) M.list.go(k); else if (M.page.waits?.()) M.page.want = at.slice(at.lastIndexOf("/") + 1); M.keep(); return } return false
      },
      word: i => { const f = items[i]; return !f || f.run ? "" : f.kind === "folder" ? "" : sort.by === "time" ? month(f.time) : sort.by === "name" ? [...nameOf(f)][0].toUpperCase() : sort.by === "size" ? size(f.size) : KIND[f.kind] },
      jump(i, d) { const g = P.word, a = g(i), step = M.list.seen * M.list.cols; if (sort.by === "size") return i + d * step; let k = i + d; while (k > 0 && k < total - 1 && items[k] && g(k) === a) k += d; if (d < 0) { const b = g(k); while (k > 0 && items[k - 1] && g(k - 1) === b) k-- } return Math.abs(k - i) < 2 ? i + d * step : k }
    }; return P
  }
  // Has it been on another device already? The book of what passed through knows
  async went(f, place) { const c = this.wents ||= new Map(); if (!c.has(f.at)) { await new Promise(r => setTimeout(r, 350)); if (!place.isConnected) return; const r = await Shell.call("GET", `/look/ledger?most=20&words=${q(f.name)}`, null, {patience: 6}); if (r.status !== 200) return; c.set(f.at, r.entries.find(e => e.state === "done" && e.name === f.name && Math.abs(e.size - f.size) < 1 && e.from !== e.to) || null) } const e = c.get(f.at), h = headOf(f.at); if (e && place.isConnected) place.textContent = e.from === h ? `Went to ${YOUR[e.to]} ${day(e.time) === "today" || day(e.time) === "yesterday" ? day(e.time) : "on " + day(e.time)}` : `Came from ${YOUR[e.from]} ${day(e.time) === "today" || day(e.time) === "yesterday" ? day(e.time) : "on " + day(e.time)}` }
  // A picture at the right: it hangs in the joint, as large as its shape allows, and its colours run down the wall
  hung(f, view) {
    const G = this.geo, wide = G.up ? 96 : 96, high = G.up ? 66 : 58, img = el("img", {class: "big", crossorigin: "anonymous", alt: "", draggable: "false"}), k = f.at + f.time; let large = false
    const lay = () => { if (!view.isConnected && (view.hung || !img.naturalWidth)) return; const nw = img.naturalWidth, nh = img.naturalHeight; if (!nw || tiny(img)) return; const z = Math.min(wide / nw, high / nh), w = Math.max(8, Math.round(nw * z)), h = Math.max(8, Math.round(nh * z)), e = colours(k, img), x = G.up ? G.rail + 10 : G.W - 103, y = G.up ? G.n * ROW : 0, g = e && fall(e, w, h, {down: 25, x, y: y + 6}); if (g) g.style.transform = `translate(${-g.off[0] * this.u}px, ${(6 - g.off[1]) * this.u}px)`; img.style.width = w * this.u + "px"; img.style.height = h * this.u + "px"; this.still.into(view, g, nail(w, 6, true), img); if (!large) { large = true; const b = new Image(); b.crossOrigin = "anonymous"; b.onload = () => { if (img.isConnected) img.src = b.src }; b.src = Shell.picture(f.at, f) } }
    img.onload = lay; img.onerror = () => { if (large) return img.isConnected || this.still.into(view, relief("picture", headOf(f.at))); large = true; img.src = Shell.picture(f.at, f) }; img.src = Shell.small(f.at, f); if (img.complete) lay()
  }
  look(f, P) { if (!["picture", "video", "sound", "text"].includes(f.kind)) return this.openWith(f); this.layers.view(f, {next: async (g, d) => { let i = P.items.findIndex(x => x?.at === g.at); do { i += d; if (!P.items[i] && i > 0 && i < P.count()) await P.more?.(i) } while (P.items[i] && P.items[i].kind !== g.kind); if (P.items[i]) this.list.go(i); return P.items[i] }, send: g => this.send([g]), mark: g => P.mark?.(P.items.indexOf(g)), marked: g => this.marked.has(g.at)}) }
  async openWith(f) { const here = headOf(f.at) === "thor"; if (!here) { const c = await this.layers.choose(nameOf(f), [{name: "Fetch it and open it", less: "It's copied to the Thor's Download folder first", sign: f.kind}, {name: "Send it somewhere else", sign: "Downloads"}], {text: size(f.size)}); if (!c) return; if (c.name.startsWith("Send")) return this.send([f]) } const r = await Shell.open(f.at); this.say(r.ok ? here ? "" : "On its way. It opens when it's here." : r.words, !r.ok) }
  // --- sending
  async send(files) {
    if (!files.length) return; const here = files.every(f => f.kind !== "folder") && !["on", "closed"].includes(this.devs.thor?.state), from = new Set(files.map(f => headOf(f.at))), words = files.length > 1 ? `these ${files.length}` : nameOf(files[0]), all = files.reduce((a, f) => a + (f.size || 0), 0), dirs = files.filter(f => f.kind === "folder").length, to = HEADS.filter(h => from.size > 1 || !from.has(h))
    const c = await this.layers.choose(files.length > 1 ? `Send ${count(files.length, "thing")} to` : `Send “${words}” to`, [...to.map(h => h === "thor" && here ? {name: NAME[h], less: PLACE[h], head: h, to: "app:"} : ({name: NAME[h], less: {off: "It's off. The copy waits for it.", unknown: "Can't be asked without your PC", silent: "It doesn't answer just now", old: "It needs an update first", unlinked: "Folders only with Legion in Termux there"}[this.how(h)] || PLACE[h], head: h, to: h + ":"})), ...to.map(h => ({name: `A folder on ${YOUR[h]}`, less: "You choose it", sign: "folder", of: h, folder: h})).filter(o => !(o.of === "thor" && this.devs.thor?.state === "unlinked"))], {text: all ? size(all) + (dirs ? dirs > 1 ? ", and what's in the folders" : ", and what's in the folder" : "") : ""}); if (!c) return
    if (c.folder) { this.pick = {files, words}; this.trailWas = this.last; await this.device(c.folder); return } this.copy(files.filter(f => headOf(f.at) + ":" !== c.to), c.to)
  }
  async put(at) { const p = this.pick; this.pick = null; this.copy(p.files, at); this.device(this.trailWas) }
  unpick() { this.pick = null; this.device(this.trailWas) }
  async copy(files, to) {
    const mine = files.map(f => ({at: f.at, to, size: f.size || 0})), first = !this.row.length; this.row = this.row.concat(mine); row.keep(); if (first) { const r = await this.pour(true); if (r && r.status !== 200 && !r.later) { this.row = this.row.filter(x => !mine.includes(x)); row.keep(); this.burnt(); return this.say(r.words || "That didn't work.", true) } if (r?.words && r.status === 200) this.say(r.words) }
    this.falls(files.length); this.marked.clear(); this.list.fill(true); this.sided(); Shell.feel?.("tap"); Shell.flare?.("send", {of: headOf(files[0].at), back: /^(app|thor):/.test(to)}); this.burnt()
  }
  open_() { return [...this.jobs.values()].filter(j => j.state === "going" || j.state === "waiting") }
  // What waits for its turn: row.js
  get row() { return row.list }
  set row(l) { row.list = l }
  get behind() { return row.list.length + (this.below || 0) }           // with those of the lower page
  pour(first) { return row.pour(first) }
  stops() { return row.stop(this.open_().map(j => j.id)) }
  // n that were sent haven't even begun. They come in one breath with those that broke off, or one sentence would wipe out the other
  refused(words, n) { this.unborn = (this.unborn || 0) + n; this.fails(words) }
  fails(words) { const n = this.broke.length, u = this.unborn ? `${n ? this.unborn.toLocaleString("en-US") : count(this.unborn, "copy", "copies")} didn't begin.` : ""; this.say(n > 1 || n && u ? `${count(n, "copy", "copies")} broke off${u ? ", " + u : "."} “Copies” says why.` : u ? `${words} ${u}` : words, true) }
  // What was sent leaves the wall: the drops of wax come off, the bat lets go and falls with them, down to him
  falls(n) {
    const t = this.root.getBoundingClientRect(), u = this.u, drops = [...this.root.querySelectorAll("#mid .drop, #side .drop")].map(d => { const r = d.getBoundingClientRect(); return [Math.round((r.left - t.left) / u), Math.round((r.top - t.top) / u)] }).filter(([x, y]) => y > this.geo.head - 4 && y < this.geo.H - this.geo.foot), h = this.headNow
    this.bat.fall(this.geo, u, drops.slice(0, 24), line(h), (at, speed) => Shell.tell?.({fell: {at, n, of: h, speed: Math.round(speed), when: Shell.clock?.()}}))
  }
  copied(j) {
    const was = this.jobs.get(j.id); this.jobs.set(j.id, j); this.stirred(j); if (was?.state === j.state) return
    if (j.state === "done" && was) { this.arrived(j); this.peeks?.clear(); this.wents?.clear(); const p = this.page; if (p?.files && j.at && j.at.startsWith(p.at)) { clearTimeout(this.landT); this.landT = setTimeout(() => this.page === p && p.load(true), 350) } } if (j.state === "failed" && was) { this.broke.push(j); this.fails(j.words || "The copy broke off.") }
    if (this.row.length) this.pour()
  }
  // However many copies tell something in one moment, the page is drawn once for it
  stirred(j) { this.stir ||= requestAnimationFrame(() => { this.stir = 0; this.badges(); this.burnt(); if (this.page?.tool === "archive") this.page.changed(j) }) }
  forgot(ids) { for (const i of ids) this.jobs.delete(i); this.badges(); this.burnt(); if (this.page?.tool === "archive") this.refresh() }
  // The copies at the foot of the wall: a fuse in the last joint that burns down to its end. What was sent together burns as one, also when some of it has arrived
  burnt(again) {
    const lot = this.lot ||= new Set(); let on = null; for (const j of this.jobs.values()) if (j.state === "going" || j.state === "waiting") { lot.add(j.id); if (!on || on.state !== "going") on = j }
    if (!on) { if (this.row.length) return this.pour(); lot.clear(); if (this.burning.firstChild) { fill(this.burning); this.bat.home(); this.fits() } this.fuse.burn(-1); return } const all = [...lot].map(id => this.jobs.get(id)).filter(j => j && j.state !== "stopped" && j.state !== "failed"), much = x => Math.max(1, x.size || 0), whole = all.reduce((a, j) => a + much(j), 0) + this.row.reduce((a, x) => a + much(x), 0), n = all.length + this.row.length, part = Math.max(0, Math.min(1, all.reduce((a, j) => a + (j.state === "done" ? 1 : j.part ?? j.done / much(j)) * much(j), 0) / whole))
    if (!this.burning.firstChild) fill(this.burning, this.burnText = el("span"), this.burnP = el("b")); const w = Math.floor(100 * part) + " %", way = `${SHORT[headOf(on.from)] || "Thor"} to ${SHORT[headOf(on.to)] || "Thor"}`, say = n > 1 ? `${n.toLocaleString("en-US")} copies, ${way}` : way; if (this.burnText.textContent !== say) { this.burnText.textContent = say; this.fits() } if (this.burnP.textContent !== w) this.burnP.textContent = w; this.fuse.burn(part, headOf(on.from), again)
  }
  async folder(P) { const n = await this.layers.ask("New folder", {hint: "Name", ok: "Make it"}); if (!n) return; const r = await Shell.call("POST", "/look/folder", {at: P.at, name: n}); if (r.status !== 200) return this.say(r.words, true); P.want = r.name; P.load(true) }
  async menu(P, f, S) {
    const by = [["name", 0, "By name"], ["time", 1, "Newest first"], ["size", 1, "Largest first"], ["kind", 0, "By kind"]], picks = [{name: "Mark all", sign: "tick", run: () => P.all()}, this.marked.size && {name: "Unmark all", sign: "tick", run: () => { this.marked.clear(); this.list.fill(true); this.sided() }}, {name: "New folder here", sign: "folder", run: () => this.folder(P)}, ...by.map(([k, d, name]) => ({name, less: P.by() === k ? "now" : "", sign: "every", run: () => { store("sort", {by: k, down: d}); const n = this.filesPage(P.at); this.pages[this.pages.length - 1] = n; this.trail = {}; this.show(); n.load() }})), f && !f.run && f.kind !== "folder" && headOf(f.at) === "thor" && {name: "Share it with another app", sign: "Downloads", run: async () => { const r = await Shell.share(f.at); if (!r.ok) this.say(r.words, true) }}, {name: "Bring files in from other apps", less: "Android's own file picker", sign: "Downloads", run: async () => { const r = await Shell.pick(P.at); if (r.words) this.say(r.words, !r.ok) }}].filter(Boolean)
    const c = await this.layers.choose(P.title().name, picks); c?.run()
  }
}
