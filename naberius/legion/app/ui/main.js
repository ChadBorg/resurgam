// The big screen: the files of all three devices, and everything one can do with them. One list for everything, one flame that stands where one is.
import {el, fill} from "./dom.js"
import {Wall, unit} from "./wall.js"
import {List} from "./list.js"
import {Layers, label, nameOf} from "./layers.js"
import {sign, tint, seal, ink, flame, burn, line, BONE} from "./small.js"
import {size, day, clock, long, count, left, KIND} from "./kinds.js"
export const HEADS = ["box", "go", "thor"], PLACE = {box: "Documents, in the folder Legion", go: "Downloads, in the folder Legion", thor: "Download, in the folder Legion"}, NAME = {box: "Mother Box", go: "Legion Go", thor: "Thor"}, YOUR = {box: "your PC", go: "your Go", thor: "your Thor"}
export const headOf = at => at.split(":")[0], join = (at, n) => at + (at.endsWith("/") || at.endsWith(":") ? "" : "/") + n, last = at => at.split("/").pop().replace(/^\+/, "")
const q = encodeURIComponent, wayOf = at => { const [h, p] = [headOf(at), at.slice(at.indexOf(":") + 1)]; return [NAME[h], ...p.split("/").filter(Boolean).map(x => x.replace(/^\+/, ""))] }
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)) } catch { return null } }
export class Main {
  constructor(root) {
    this.root = root; this.devs = {}; this.marked = new Map(); this.jobs = new Map(); this.pages = []; this.news = {errands: [], vessel: [], ledger: 0}; this.zone = "list"; this.pickRail = 0; this.lit = performance.now(); this.pick = null
    this.wallC = el("canvas", {id: "wall"}); this.wall = new Wall(this.wallC)
    this.dev = HEADS.map((h, i) => { const s = seal(h), f = flame(), name = el("b"), less = el("small"); const b = el("button", {class: "dev", onclick: () => this.device(h)}, f, s, name, less); return {h, b, s, f, name, less} })
    this.tools = [["search", "Search", () => this.search()], ["archive", "Copies", () => this.open(this.copiesPage())], ["ledger", "Passed through Legion", () => this.open(this.ledgerPage())], ["box", "Ask the mother box", () => this.open(this.errandsPage())], ["gear", "Settings", () => this.open(this.settingsPage())], ["other", "Naberius", () => this.visit()]].map(([s, name, run], i) => ({s, name, run, c: sign(s), badge: el("i", {hidden: true})})); for (const t of this.tools) t.b = el("button", {class: "tool", title: t.name, "aria-label": t.name, onclick: t.run}, tint(t.c, "#d9ae4f"), t.badge)
    this.rail = el("nav", {id: "rail"}, this.dev.map(d => d.b), el("div", {class: "tools"}, this.tools.map(t => t.b)))
    this.head = el("header", {id: "head"}); this.cursor = el("div", {id: "cursor"}, this.fire = flame()); this.nothing = el("div", {class: "nothing", hidden: true}); this.list = new List((r, i, on) => this.page?.draw(r, i, on), {move: () => this.moved(), tap: i => this.tap(i), hold: i => { this.list.go(i); Shell.feel?.("tap"); this.press("y") }, part: (i, p) => p === "mark" && this.page.mark ? (this.list.go(i), this.page.mark(i), true) : false, scroll: () => this.place()})
    this.mid = el("main", {id: "mid"}, this.cursor, this.list.box, this.nothing); this.side = el("aside", {id: "side"}); this.hints = el("div", {class: "hints"}); this.burning = el("div", {id: "burn"}); this.foot = el("footer", {id: "foot"}, this.hints, this.burning); this.off = el("div", {id: "off", hidden: true}); this.says = el("div", {id: "says", role: "status"})
    fill(root, el("div", {id: "top"}, this.wallC, this.rail, this.head, this.mid, this.side, this.foot, this.off, this.says)); this.layers = new Layers(root.firstChild)
    new ResizeObserver(() => this.sized()).observe(root)
  }
  async start({state, copies}) {
    for (const c of copies) this.jobs.set(c.id, c); this.state(state); this.sized(); this.burnt()
    const was = store("last") || {head: "box", at: {}}; this.at = was.at || {}; this.trail = {}; await this.device(HEADS.includes(was.head) ? was.head : "box", true)
  }
  // --- how things stand
  state(s) {
    const was = this.st; this.st = s; if (!s.linked && !this.linking) { this.linking = true; this.layers.link({must: true}).then(() => { this.linking = false; this.devices(); this.reload() }) } this.off.hidden = s.online || !s.linked
    if (!s.online && s.linked) fill(this.off, el("span", {}, s.words || "Your PC doesn't answer."), s.why === "silent" && s.can.wake && el("button", {class: "btn hot", onclick: () => this.wake()}, "Wake it"), s.why === "unknown" && el("button", {class: "btn", onclick: () => this.layers.link()}, "Link again"))
    if (s.online && (!was || !was.online)) { this.devices(); if (was) this.reload() }
  }
  async wake() { const r = await Shell.wake(); this.say(r.words, !r.ok) }
  async devices() { const r = await Shell.call("GET", "/look"); if (r.status !== 200) return; for (const d of r.devices) this.devs[d.head] = d; this.railed() }
  railed() { const h = this.headNow; for (const d of this.dev) { const v = this.devs[d.h], on = d.h === h, off = v && v.state !== "on"; d.b.classList.toggle("on", on); d.b.classList.toggle("sel", this.zone === "rail" && this.pickRail === HEADS.indexOf(d.h)); ink(d.s, on || !off && this.zone === "rail" && this.pickRail === HEADS.indexOf(d.h), line(d.h)); d.name.textContent = v?.name || NAME[d.h]; d.less.textContent = off ? {off: "off", closed: "closed", old: "needs an update"}[v.state] || "off" : v?.battery != null ? v.battery + " %" : ""; if (on) burn(d.f, 0, d.h) } this.tools.forEach((t, i) => { t.b.classList.toggle("sel", this.zone === "rail" && this.pickRail === 3 + i); t.b.classList.toggle("on", this.page?.tool === t.s) }); this.badges() }
  badges() { const run = [...this.jobs.values()].filter(j => j.state === "going" || j.state === "waiting").length, ask = this.news.errands.filter(e => e.question).length; for (const [s, n] of [["archive", run], ["box", ask]]) { const t = this.tools.find(t => t.s === s); t.badge.hidden = !n; t.badge.textContent = n } }
  get page() { return this.pages[this.pages.length - 1] }
  get headNow() { return this.page?.head || this.last || "box" }
  // --- pages
  open(p, i = 0, top = null) { if (this.page) { this.page.i = this.list.i; this.page.top = this.list.box.scrollTop } if (p.tool && this.page?.tool === p.tool) return; if (p.tool) this.pages = this.pages.filter(x => !x.tool); this.pages.push(p); this.zone = "list"; this.show(i, top) }
  back() { if (this.pages.length < 2) return false; this.pages.pop(); this.show(this.page.i || 0, this.page.top ?? null); this.page.again?.(); return true }
  show(i = 0, top = null) { const p = this.page; this.wall.build(this.headNow); this.title(); this.list.set(p.count(), i, top); this.moved(true); this.railed(); this.empty() }
  title() { const p = this.page, t = p.title(); fill(this.head, el("div", {class: "words"}, el("h1", {class: t.old ? "old" : ""}, el("bdi", {}, t.name)), t.way && el("div", {class: "way"}, el("bdi", {}, t.way))), el("div", {class: "right"}, t.right || "")) }
  empty() { const p = this.page, n = p.count(), w = n ? null : p.none?.(); this.nothing.hidden = !w; if (w) fill(this.nothing, w); this.cursor.hidden = !n; this.place() }
  refresh() { this.list.grow(this.page.count()); if (this.list.i >= this.list.n) this.list.i = Math.max(0, this.list.n - 1); this.title(); this.empty(); this.sided() }
  reload() { this.page?.load?.(true) }
  // --- light and cursor
  sized() { const r = this.root.getBoundingClientRect(); if (!r.width) return; this.root.style.setProperty("--u", unit() + "px"); this.list.size(); if (this.page) { this.wall.key = ""; this.wall.build(this.headNow) } this.place() }
  place() { const m = this.mid.getBoundingClientRect(), t = this.root.getBoundingClientRect(), y = this.list.y(), H = this.mid.clientHeight, on = !!this.page?.count() && y > -10 && y < H + 10, rail = this.zone === "rail" ? this.railAt() : null; this.cursor.style.transform = `translateY(${Math.round(y - 14)}px)`; this.cursor.style.visibility = on && !rail ? "" : "hidden"; const [x, z, k] = rail || [m.left - t.left + 12, m.top - t.top + Math.max(-20, Math.min(H + 20, y)), on ? 1 : .45], busy = [...this.jobs.values()].find(j => j.state === "going"); this.wall.draw(x, z, k, busy ? headOf(busy.from) : "") }
  railAt() { const e = this.pickRail < 3 ? this.dev[this.pickRail].b : this.tools[this.pickRail - 3].b, r = e.getBoundingClientRect(), t = this.root.getBoundingClientRect(); return [r.left - t.left + r.width / 2, r.top - t.top + r.height / 2, .8] }
  flicker() { this.lit = performance.now(); if (this.beat) return; let n = 0; this.beat = setInterval(() => { if (document.hidden || performance.now() - this.lit > 25000) { clearInterval(this.beat); this.beat = 0; return } n++; burn(this.fire, [0, 1, 0, 2, 3, 1, 2, 0, 3][n % 9]); const d = this.dev.find(d => d.h === this.headNow); if (d) burn(d.f, [2, 0, 1, 3, 0, 2, 1][n % 7], d.h) }, 130) }
  moved(first) { this.place(); this.sided(); this.page.keys && this.keys(); clearTimeout(this.seeing); this.seeing = setTimeout(() => Shell.tell?.({see: this.page.item?.(this.list.i)?.kind || ""}), 200); if (!first) this.page.moved?.(this.list.i) }
  sided() { clearTimeout(this.sideT); const p = this.page, i = this.list.i, go = () => { if (p === this.page) fill(this.side, p.count() ? p.side?.(i) : null) }; this.sideT = setTimeout(go, this.quick ? 130 : 0); this.keys() }
  keys() { const k = this.page.keys?.(this.list.i) || []; fill(this.hints, k.map(([b, w]) => el("button", {class: "hint", onclick: () => this.press(b)}, el("span", {class: "key"}, b.toUpperCase()), w))) }
  // --- buttons and touches
  tap(i) { this.flicker(); const p = this.page; if (this.zone === "rail") { this.zone = "list"; this.railed() } if (i !== this.list.i) { this.list.go(i); if (!p.now?.(i)) return } Shell.feel?.("tap"); this.press("a") }
  button(b) {
    this.flicker(); if (!b.down) return; const now = performance.now(); this.quick = b.again && now - (this.was || 0) < 150; this.was = now; if (b.again && !["up", "down", "left", "right", "l1", "r1"].includes(b.name)) return
    const l = this.layers.top; if (l) return l.press(b.name); this.press(b.name, b.again)
  }
  press(b, again) {
    const p = this.page; if (!p) return
    if (this.zone === "rail") { const n = this.pickRail, all = 3 + this.tools.length; if (b === "up") this.pickRail = n > 4 ? n - 2 : n > 2 ? 2 : Math.max(0, n - 1); else if (b === "down") this.pickRail = n < 3 ? n + 1 : Math.min(all - 1, n + 2); else if (b === "right") { if (n > 2 && n % 2) this.pickRail = n + 1; else this.zone = "list" } else if (b === "left") { if (n > 2 && !(n % 2)) this.pickRail = n - 1 } else if (b === "b") this.zone = "list"; else if (b === "a") { this.zone = "list"; return n < 3 ? this.device(HEADS[n]) : this.tools[n - 3].run() } else return; this.railed(); return this.place() }
    if (b === "up" || b === "down") { const step = again && this.held > 14 ? 3 : 1; this.held = again ? (this.held || 0) + 1 : 0; if (!this.list.go(this.list.i + (b === "up" ? -step : step)) && !again && this.list.n) this.list.go(b === "up" ? this.list.n - 1 : 0); return }
    if (b === "left") { this.zone = "rail"; this.pickRail = p.tool ? 3 + this.tools.findIndex(t => t.s === p.tool) : HEADS.indexOf(this.headNow); this.railed(); return this.place() }
    if (b === "l1" || b === "r1") { const i = HEADS.indexOf(this.headNow); return this.device(HEADS[(i + (b === "l1" ? 2 : 1)) % 3]) }
    if (b === "l2" || b === "r2") return this.list.go(p.jump ? p.jump(this.list.i, b === "l2" ? -1 : 1) : this.list.i + (b === "l2" ? -1 : 1) * this.list.seen)
    if (b === "select") return this.search(); if (p.press(b, this.list.i) !== false) return; if (b === "b") { if (this.pick) return this.unpick(); if (!this.back()) this.leave() }
  }
  async leave() { if (await this.layers.choose("Close Legion?", [{name: "Close", less: "Copies go on"}, {name: "Stay"}])?.then(p => p?.name === "Close")) Shell.leave() }
  say(words, bad) { if (!words) return; const e = el("div", {class: "say" + (bad ? " bad" : "")}, words); this.says.append(e); while (this.says.children.length > 3) this.says.firstChild.remove(); setTimeout(() => e.remove(), bad ? 7000 : 3600) }
  visit() { this.onVisit ? this.onVisit() : this.say("He sits on the other screen.") }
  // --- files
  async device(h, first) {
    this.last = h; const kept = this.trail?.[h]; this.keep(); if (kept?.length && !first) { this.pages = kept; this.show(this.page.i || 0, this.page.top ?? null); this.page.load(true); return }
    const at = first && this.at[h] || h + ":/", way = []; let p = at; while (p.length > (h + ":/").length) { way.unshift(p); p = p.slice(0, p.lastIndexOf("/")); if (p.length < (h + ":/").length) p = h + ":/" } way.unshift(h + ":/"); this.pages = way.map(a => this.filesPage(a)); this.show(); await this.page.load()
  }
  keep() { const files = this.pages.filter(p => p.files); if (!files.length) return; if (this.page?.files) { this.page.i = this.list.i; this.page.top = this.list.box.scrollTop } this.trail[files[0].head] = files; this.at[files[0].head] = files[files.length - 1].at; store("last", {head: this.last, at: this.at}) }
  filesPage(at) {
    const M = this, h = headOf(at), S = store("sort") || {by: "name", down: 0}, items = []; let total = 0, bad = null, loading = new Set(), loaded = false, free = null
    const icon = f => f.disk ? "disk" : f.kind === "folder" ? (f.quick || f.name) : f.kind, P = {
      files: true, at, head: h, items, item: i => items[i], count: () => total,
      title: () => { const w = wayOf(at), top = at === h + ":/"; return {name: top ? M.pick ? `Where on ${YOUR[h]}?` : NAME[h] : w[w.length - 1], old: top && !M.pick, way: top ? M.devs[h]?.words || (free ? size(free) + " free" : "") : w.slice(0, -1).join(" / "), right: M.pick ? `for ${M.pick.words}` : loaded ? count(total, "thing") : ""} },
      async load(again) {
        const r = await Shell.call("GET", `/look/list?at=${q(at)}&first=0&most=500&sort=${S.by}&down=${S.down}`, null, {patience: 20}); bad = r.status === 200 ? null : r; loaded = true; if (bad) { total = items.length = 0 } else { free = r.free; const quick = (r.quick || []).map(f => ({...f, quick: f.name})), have = new Set(quick.map(f => f.name)), disks = (r.disks || []).map(d => ({...d, kind: "folder", disk: true})), list = [...quick, ...disks, ...r.items.filter(f => !(f.kind === "folder" && have.has(f.name)))].map(f => ({...f, at: f.at || join(at, f.name)})); items.length = 0; items.push(...list); total = r.total + disks.length + quick.length - r.items.filter(f => f.kind === "folder" && have.has(f.name)).length; P.off = total - r.total }
        if (M.page === P) { M.refresh(); if (P.want) { const i = items.findIndex(f => f.name === P.want); P.want = ""; if (i >= 0) M.list.go(i) } M.sided() }
      },
      async more(i) { const first = Math.floor((i - P.off) / 500) * 500; if (loading.has(first)) return; loading.add(first); const r = await Shell.call("GET", `/look/list?at=${q(at)}&first=${first}&most=500&sort=${S.by}&down=${S.down}`); loading.delete(first); if (r.status !== 200) return; r.items.forEach((f, k) => { items[first + k + P.off] = {...f, at: join(at, f.name)} }); if (M.page === P) { M.list.fill(true); M.sided() } },
      none: () => bad ? [el("p", {}, bad.words || "That didn't work."), bad.why === "silent" && M.st.can.wake && el("button", {class: "btn hot", onclick: () => M.wake()}, "Wake it"), " ", el("button", {class: "btn", onclick: () => P.load(true)}, "Try again")] : loaded ? el("p", {}, "Nothing in here.") : el("p", {}, "Looking ..."),
      draw(r, i, on) {
        const f = items[i]; r.classList.toggle("marked", !!f && M.marked.has(f.at)); if (!f) { fill(r, el("span", {class: "txt"}, "...")); if (loaded) P.more(i); return }
        const key = f.at + f.time + M.marked.has(f.at) + on; if (r.key === key) return; r.key = key; const small = f.kind === "picture" && !f.cloud, s = small ? el("img", {class: "pic", src: Shell.small(f.at, f), alt: "", draggable: "false", onerror: e => e.target.replaceWith(tint(sign(f.kind), line(h)))}) : tint(sign(SIGNS.has(icon(f)) ? icon(f) : f.kind), line(h))
        fill(r, el("span", {class: "icon", "data-part": "mark"}, M.marked.has(f.at) ? el("span", {class: "drop"}) : s), el("div", {class: "txt"}, label(nameOf(f))), el("div", {class: "end"}, f.disk ? size(f.free) + " free" : f.kind === "folder" ? "" : size(f.size), el("br"), f.disk || f.quick || !f.time ? "" : day(f.time)))
      },
      now: i => items[i]?.kind === "folder", mark(i) { const f = items[i]; if (!f || f.disk) return; M.marked.has(f.at) ? M.marked.delete(f.at) : M.marked.set(f.at, f); Shell.feel?.("stamp"); M.list.redraw(i); M.sided() },
      side(i) {
        const f = items[i]; if (!f) return null; const n = M.marked.size, pic = f.kind === "picture" && !f.cloud ? el("img", {src: Shell.picture(f.at, f), alt: "", draggable: "false"}) : tint(sign(SIGNS.has(icon(f)) ? icon(f) : f.kind), line(h)), view = el("div", {class: "view"}, pic)
        if (f.kind === "text" && f.size < 2e6) fetch(Shell.text(f.at, f)).then(r => r.ok ? r.text() : "").then(t => { if (t) fill(view, el("pre", {}, t.slice(0, 700))) }).catch(() => {})
        return [view, el("h2", {}, el("bdi", {}, nameOf(f))), el("p", {}, f.disk ? `${size(f.free)} free of ${size(f.size)}` : [f.quick ? "Folder" : KIND[f.kind], f.size != null && size(f.size)].filter(Boolean).join(", "), f.time && !f.quick && [el("br"), long(f.time)], f.cloud && [el("br"), "Only in the cloud, it's fetched first."]), n > 0 && el("p", {}, `${count(n, "thing")} marked`), el("div", {class: "acts"}, M.pick ? el("button", {class: "btn hot", onclick: () => M.press("x")}, "Put it here") : [!f.disk && el("button", {class: "btn hot", onclick: () => M.press("x")}, n > 1 ? `Send ${n}` : "Send"), el("button", {class: "btn", onclick: () => M.press("a")}, "Open")])]
      },
      keys: i => M.pick ? [["a", "Open"], ["x", "Put it here"], ["y", "New folder"], ["b", "Back"]] : total ? [["a", "Open"], ["x", M.marked.size > 1 ? `Send ${M.marked.size}` : "Send"], ["y", M.marked.has(items[i]?.at) ? "Unmark" : "Mark"], ["start", "More"]] : [["start", "More"], ["b", "Back"]],
      press(b, i) {
        const f = items[i]
        if (b === "a") { if (!f) return; if (f.kind === "folder") { M.open(M.filesPage(f.at)); M.keep(); return M.page.load() } if (M.pick) return; return M.look(f, P) }
        if (b === "x") return M.pick ? M.put(at) : M.send(M.marked.size ? [...M.marked.values()] : f && !f.disk ? [f] : []); if (b === "y") return M.pick ? M.folder(P) : P.mark(i); if (b === "start") return M.menu(P, f, S); if (b === "b" && M.marked.size && !M.pick && M.pages.length < 2) { M.marked.clear(); M.list.fill(true); M.sided(); return } if (b === "b" && M.pages.length > 1) { const want = last(at); M.back(); const k = M.page.items?.findIndex(f => f.at === at); if (k >= 0) M.list.go(k, true), M.moved(); M.keep(); return } return false
      },
      jump(i, d) { const g = f => !f ? "" : f.kind === "folder" ? "/" : S.by === "time" ? new Date(f.time * 1000).toISOString().slice(0, 7) : S.by === "name" ? nameOf(f)[0].toLowerCase() : "", a = g(items[i]); let k = i + d; while (k > 0 && k < total - 1 && items[k] && g(items[k]) === a && S.by !== "size") k += d; return Math.abs(k - i) < 2 || S.by === "size" ? i + d * M.list.seen : k }
    }; return P
  }
  look(f, P) { if (!["picture", "video", "sound", "text"].includes(f.kind)) return this.openWith(f); this.layers.view(f, {next: async (g, d) => { let i = P.items.findIndex(x => x?.at === g.at); do { i += d; if (!P.items[i] && i > 0 && i < P.count()) await P.more?.(i) } while (P.items[i] && P.items[i].kind !== g.kind); if (P.items[i]) this.list.go(i); return P.items[i] }, send: g => this.send([g]), mark: g => P.mark?.(P.items.indexOf(g)), marked: g => this.marked.has(g.at)}) }
  async openWith(f) { const here = headOf(f.at) === "thor"; if (!here) { const c = await this.layers.choose(nameOf(f), [{name: "Fetch it and open it", less: "It's copied to the Thor's Download folder first", sign: f.kind}, {name: "Send it somewhere else", sign: "Downloads"}], {text: size(f.size)}); if (!c) return; if (c.sign === "Downloads" && c.name.startsWith("Send")) return this.send([f]) } const r = await Shell.open(f.at); this.say(r.ok ? here ? "" : "On its way. It opens when it's here." : r.words, !r.ok) }
  // --- sending
  async send(files) {
    if (!files.length) return; const from = headOf(files[0].at), words = files.length > 1 ? `these ${files.length}` : nameOf(files[0]), all = files.reduce((a, f) => a + (f.size || 0), 0), to = HEADS.filter(h => h !== from), off = h => this.devs[h] && this.devs[h].state !== "on"
    const c = await this.layers.choose(files.length > 1 ? `Send ${files.length} things to` : `Send “${words}” to`, [...to.map(h => ({name: NAME[h], less: off(h) ? "It's off. The copy waits for it." : PLACE[h], head: h, to: h + ":"})), ...to.map(h => ({name: `A folder on ${YOUR[h]}`, less: "You choose it", sign: "folder", colour: line(h), folder: h}))], {text: all ? size(all) : ""}); if (!c) return
    if (c.folder) { this.pick = {files, words}; this.trailWas = this.last; await this.device(c.folder); return } this.copy(files, c.to)
  }
  async put(at) { const p = this.pick; this.pick = null; this.copy(p.files, at); this.device(this.trailWas) }
  unpick() { this.pick = null; this.device(this.trailWas) }
  async copy(files, to) { const r = await Shell.copy(files.map(f => f.at), to); if (r.status !== 200) return this.say(r.words || "That didn't work.", true); for (const c of r.copies) this.copied(c); this.marked.clear(); this.list.fill(true); this.sided(); Shell.feel?.("tap"); if (r.words) this.say(r.words) }
  copied(j) { const was = this.jobs.get(j.id); this.jobs.set(j.id, j); if (was?.state !== j.state) { this.badges(); if (j.state === "done" && was) { this.say(`${j.files > 1 && j.kind !== "folder" ? j.files + " things" : j.name} is on ${YOUR[j.to.split(":")[0]] || YOUR.thor}.`); const p = this.page; if (p.files && j.at && j.at.startsWith(p.at)) p.load(true) } if (j.state === "failed" && was) this.say(j.words || "The copy broke off.", true); this.place() } this.burnt(); if (this.page?.tool === "archive") this.page.changed(j) }
  forgot(ids) { for (const i of ids) this.jobs.delete(i); this.badges(); this.burnt(); if (this.page?.tool === "archive") this.refresh() }
  burnt() { const go = [...this.jobs.values()].filter(j => j.state === "going"); if (!go.length) { if (this.burning.firstChild) fill(this.burning); return } const j = go[0], part = j.part ?? j.done / j.size; if (!this.burnBar || !this.burning.firstChild) { this.burnText = el("span"); this.burnBar = el("i"); fill(this.burning, this.burnText, el("div", {class: "bar"}, this.burnBar), this.burnP = el("b")) } const t = `${go.length > 1 ? `${go.length} copies` : j.name}`; if (this.burnText.textContent !== t) this.burnText.textContent = t; this.burnBar.style.width = 100 * part + "%"; this.burnBar.style.background = line(headOf(j.from)); const w = Math.floor(100 * part) + " %"; if (this.burnP.textContent !== w) this.burnP.textContent = w }
  async folder(P) { const n = await this.layers.ask("New folder", {hint: "Name", ok: "Make it"}); if (!n) return; const r = await Shell.call("POST", "/look/folder", {at: P.at, name: n}); if (r.status !== 200) return this.say(r.words, true); P.want = r.name; P.load(true) }
  async menu(P, f, S) {
    const by = [["name", 0, "By name"], ["time", 1, "Newest first"], ["size", 1, "Largest first"], ["kind", 0, "By kind"]], picks = [{name: "Mark all", sign: "tick", run: () => { for (const f of P.items) if (f && !f.disk) this.marked.set(f.at, f); this.list.fill(true); this.sided() }}, this.marked.size && {name: "Unmark all", sign: "tick", run: () => { this.marked.clear(); this.list.fill(true); this.sided() }}, {name: "New folder here", sign: "folder", run: () => this.folder(P)}, ...by.map(([k, d, name]) => ({name, less: S.by === k ? "now" : "", sign: "every", run: () => { store("sort", {by: k, down: d}); const n = this.filesPage(P.at); this.pages[this.pages.length - 1] = n; this.trail = {}; this.show(); n.load() }})), f && f.kind !== "folder" && headOf(f.at) === "thor" && {name: "Share it with another app", sign: "Downloads", run: async () => { const r = await Shell.share(f.at); if (!r.ok) this.say(r.words, true) }}, {name: "Bring files in from other apps", less: "Android's own file picker", sign: "Downloads", run: async () => { const r = await Shell.pick(P.at); if (r.words) this.say(r.words, !r.ok) }}].filter(Boolean)
    const c = await this.layers.choose(P.title().name, picks); c?.run()
  }
}
const SIGNS = new Set(["Desktop", "Downloads", "Documents", "Pictures", "Videos", "Music", "folder", "picture", "video", "sound", "text", "document", "archive", "program", "disk", "other"])
