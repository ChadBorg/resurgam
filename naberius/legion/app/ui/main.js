// The big screen: the files of all three devices, and everything one can do with them. A wall with names on it, and one candle: it stands where one is.
import {el, fill} from "./dom.js"
import {Wall, unit, ROW} from "./wall.js"
import {List} from "./list.js"
import {Layers, label, nameOf} from "./layers.js"
import {sign, tint, seal, ink, flame, burn, candle, light, drop, line, resize} from "./small.js"
import {size, day, clock, long, month, count, KIND} from "./kinds.js"
export const HEADS = ["box", "go", "thor"], PLACE = {box: "Documents, in the folder Legion", go: "Downloads, in the folder Legion", thor: "Download, in the folder Legion"}, NAME = {box: "Mother Box", go: "Legion Go", thor: "Thor"}, YOUR = {box: "your PC", go: "your Go", thor: "your Thor"}
export const headOf = at => at.split(":")[0], join = (at, n) => at + (at.endsWith("/") || at.endsWith(":") ? "" : "/") + n, last = at => at.split("/").pop().replace(/^\+/, "")
const q = encodeURIComponent, wayOf = at => [NAME[headOf(at)], ...at.slice(at.indexOf(":") + 1).split("/").filter(Boolean).map(x => x.replace(/^\+/, ""))]
export const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)) } catch { return null } }
const SIGNS = new Set(["Desktop", "Downloads", "Documents", "Pictures", "Videos", "Music", "folder", "picture", "video", "sound", "text", "document", "archive", "program", "disk", "other"])
const iconOf = f => { const n = f.disk ? "disk" : f.kind === "folder" ? (f.quick || f.name) : f.kind; return SIGNS.has(n) ? n : f.kind }
export class Main {
  constructor(root) {
    this.root = root; this.devs = {}; this.marked = new Map(); this.jobs = new Map(); this.pages = []; this.news = {errands: [], vessel: [], ledger: 0}; this.zone = "list"; this.pickRail = 0; this.pick = null; this.fires = []
    this.wallC = el("canvas", {id: "wall"}); this.wall = new Wall(this.wallC)
    const item = (cls, pic, words, run, name) => { const f = flame(); this.fires.push(f); return el("button", {class: "go " + cls, onclick: run, "aria-label": name}, f, el("span", {class: "sig"}, pic), words) }
    this.dev = HEADS.map(h => { const s = seal(h), name = el("b"), less = el("small"); return {h, s, name, less, b: item("dev", s, el("span", {class: "who"}, name, less), () => this.device(h), NAME[h])} })
    this.tools = [["search", "Search", () => this.search()], ["archive", "Copies", () => this.open(this.copiesPage())], ["ledger", "Passed through", () => this.open(this.ledgerPage())], ["box", "Errands", () => this.open(this.errandsPage())], ["gear", "Settings", () => this.open(this.settingsPage())], ["other", "Naberius", () => this.visit()]].map(([s, name, run]) => ({s, name, run, badge: el("i", {hidden: true})})); for (const t of this.tools) t.b = item("tool", tint(sign(t.s), "#d9ae4f"), [el("span", {class: "who"}, t.name), t.badge], t.run, t.name)
    this.rail = el("nav", {id: "rail"}, this.dev.map(d => d.b), el("div", {class: "gap"}), this.tools.map(t => t.b))
    this.head = el("header", {id: "head"}); this.cursor = el("div", {id: "cursor"}, this.fire = candle()); this.nothing = el("div", {class: "nothing", hidden: true}); this.list = new List((r, i, on) => this.page?.draw(r, i, on), {move: () => this.moved(), tap: i => this.tap(i), hold: i => { this.list.go(i); Shell.feel?.("tap"); this.press("y") }, part: (i, p) => p === "mark" && this.page.mark ? (this.list.go(i), this.page.mark(i), true) : false, scroll: () => this.place()})
    this.mid = el("main", {id: "mid"}, this.cursor, this.list.box, this.nothing); this.side = el("aside", {id: "side"}); this.hints = el("div", {class: "hints"}); this.burning = el("div", {id: "burn"}); this.facts = el("div", {id: "facts"}); this.foot = el("footer", {id: "foot"}, this.hints, this.facts, this.burning); this.off = el("div", {id: "off", hidden: true}); this.says = el("div", {id: "says", role: "status"}); this.sweep = el("div", {id: "sweep", hidden: true})
    this.top = el("div", {id: "top"}, this.wallC, this.rail, this.head, this.mid, this.side, this.foot, this.off, this.sweep, this.says); fill(root, this.top); this.layers = new Layers(this.top)
    new ResizeObserver(() => this.sized()).observe(root)
  }
  async start({state, copies}) {
    for (const c of copies) this.jobs.set(c.id, c); this.began = performance.now(); this.state(state); this.sized(); this.burnt(); this.screens(Shell.screens?.())
    const was = store("last") || {head: "box", at: {}}; this.at = was.at || {}; this.trail = {}; await this.device(HEADS.includes(was.head) ? was.head : "box", true); this.flicker()
  }
  screens(s) { const t = this.tools[5]; t.b.hidden = !!s?.both; this.railed() }
  // --- how things stand
  state(s) {
    const was = this.st; this.st = s; if (!s.linked && !this.unlink) { let done; const p = this.layers.link({must: true, shut: f => { done = f }}); this.unlink = () => done?.(); p.then(() => { this.unlink = null; this.devices(); this.reload() }) } else if (s.linked && this.unlink) this.unlink()
    this.offline(); if (s.online && (!was || !was.online)) { this.devices(); if (was) this.reload() }
  }
  offline() {                                               // a moment of silence at the beginning is no trouble
    const s = this.st, quiet = s.why === "asking"; clearTimeout(this.offT); if (s.online || !s.linked) { this.off.hidden = true; return } if (quiet && performance.now() - this.began < 2000) { this.offT = setTimeout(() => this.offline(), 2100); return }
    this.off.hidden = false; this.off.classList.toggle("quiet", quiet); fill(this.off, el("span", {}, s.words || "Your PC doesn't answer."), s.why === "silent" && s.can.wake && el("button", {class: "btn hot", onclick: () => this.wake()}, "Wake it"), s.why === "unknown" && el("button", {class: "btn", onclick: () => this.layers.link()}, "Link again")); this.railed()
  }
  async wake() { const r = await Shell.wake(); this.say(r.words, !r.ok) }
  async devices() { const r = await Shell.call("GET", "/look"); if (r.status !== 200) return; for (const d of r.devices) this.devs[d.head] = d; this.railed() }
  isOff(h) { return !this.st?.online && this.st?.why !== "asking" ? h !== "thor" : this.devs[h] && this.devs[h].state !== "on" }
  railed() {
    const h = this.headNow, inRail = this.zone === "rail"; this.places = [...this.dev, ...this.tools.filter(t => !t.b.hidden)]
    for (const d of this.dev) { const v = this.devs[d.h], off = this.isOff(d.h); d.b.classList.toggle("on", d.h === h && !this.page?.tool); d.b.classList.toggle("off", !!off); ink(d.s, !off && (d.h === h && !this.page?.tool), line(d.h)); d.name.textContent = NAME[d.h]; d.less.textContent = off ? {closed: "closed", old: "needs an update"}[v?.state] || "off" : v?.battery != null ? `Battery ${v.battery} %` : "" }
    for (const t of this.tools) t.b.classList.toggle("on", this.page?.tool === t.s); this.places.forEach((p, i) => p.b.classList.toggle("here", inRail && i === this.pickRail)); if (inRail) burn(this.places[this.pickRail].b.firstChild, 0, this.places[this.pickRail].h); this.badges()
  }
  badges() { const run = [...this.jobs.values()].filter(j => j.state === "going" || j.state === "waiting").length, ask = this.news.errands.filter(e => e.question).length; for (const [s, n] of [["archive", run], ["box", ask]]) { const t = this.tools.find(t => t.s === s); t.badge.hidden = !n; t.badge.textContent = n } }
  get page() { return this.pages[this.pages.length - 1] }
  get headNow() { return this.page?.head || this.last || "box" }
  // --- pages
  open(p, i = 0, top = null) { if (this.page) { this.page.i = this.list.i; this.page.top = this.list.box.scrollTop } if (p.tool && this.page?.tool === p.tool) return; if (p.tool) this.pages = this.pages.filter(x => !x.tool); this.pages.push(p); this.zone = "list"; this.show(i, top) }
  back() { if (this.pages.length < 2) return false; this.pages.pop(); this.show(this.page.i || 0, this.page.top ?? null); this.page.again?.(); return true }
  show(i = 0, top = null) { const p = this.page; this.wall.head = p.tool ? "" : this.headNow; this.broad(); this.title(); this.list.set(p.count(), i, top, !!p.wall); this.moved(true); this.railed(); this.empty() }
  broad() { const w = !!this.page?.wall; if (this.top.classList.contains("broad") !== w) { this.top.classList.toggle("broad", w); return true } }
  title() { const p = this.page, t = p.title(), way = t.way || []; fill(this.head, el("div", {class: "way"}, way.map(w => [el("bdi", {}, w), el("i", {}, "›")]), el("h1", {}, el("bdi", {}, t.name))), el("div", {class: "right"}, t.right || "")) }
  empty() { this.top.classList.toggle("told", !!this.page.broken?.()); const p = this.page, n = p.count(), w = n ? null : p.none?.(); this.nothing.hidden = !w; if (w) fill(this.nothing, w); this.place() }
  refresh() { const p = this.page, i = this.list.i; if (this.broad() || !!p.wall !== !!this.list.wall) this.list.set(p.count(), i, null, !!p.wall); else this.list.grow(p.count()); if (this.list.i >= this.list.n) this.list.i = Math.max(0, this.list.n - 1); this.title(); this.empty(); this.sided() }
  reload() { this.page?.load?.(true) }
  // --- light and candle
  sized() { const r = this.root.getBoundingClientRect(); if (!r.width) return; if (this.u !== unit()) { this.u = unit(); document.documentElement.style.setProperty("--u", this.u + "px"); document.documentElement.style.setProperty("--course", ROW * this.u + "px"); resize(this.root) } this.wall.size(); this.list.size(); this.list.near(); this.place() }
  place() {
    const m = this.mid.getBoundingClientRect(), t = this.root.getBoundingClientRect(), [x, y] = this.list.at(), H = this.mid.clientHeight, L = this.list, on = !!this.page?.count() && y > -10 && y < H + 10, u = this.u || unit(), busy = [...this.jobs.values()].find(j => j.state === "going"), base = {top: m.top - t.top, scroll: L.box.scrollTop}
    const foot = Math.round((y + L.h / 2) / u) * u; this.cursor.style.transform = `translateY(${foot - 19 * u}px)`; this.cursor.style.visibility = on && this.zone === "list" && !L.wall ? "" : "hidden"; this.wall.head = this.page?.tool ? "" : this.headNow
    if (this.zone === "rail") { const e = this.places[this.pickRail].b.getBoundingClientRect(); return this.wall.light(e.left - t.left + 12, e.top - t.top + e.height / 2, {...base, k: .8, long: .5}) }
    if (L.wall) return this.wall.light(m.left - t.left + 22 + x, m.top - t.top + y, {...base, k: on ? 1.15 : .3, long: 2}); this.wall.light(m.left - t.left + 9, m.top - t.top + Math.max(-30, Math.min(H + 30, foot - 14 * u)), {...base, k: on ? 1 : .5})
  }
  flicker() {                                                // it burns while somebody's there, then it stands still: no work for a picture nobody looks at
    this.lit = performance.now(); if (this.beat) return; let n = 0; const go = () => { if (document.hidden || performance.now() - this.lit > 25000) { clearInterval(this.beat); this.beat = 0; return } n++; light(this.fire, [0, 1, 0, 2, 3, 1, 2, 0, 3][n % 9], this.page?.tool ? "" : this.headNow); if (this.zone === "rail") { const p = this.places[this.pickRail]; burn(p.b.firstChild, [2, 0, 1, 3, 0, 2, 1][n % 7], p.h) } if (n % 3 === 0) this.wall.flick(.94 + .12 * Math.random()) }; go(); this.beat = setInterval(go, 130)
  }
  moved(first) { this.place(); this.sided(); clearTimeout(this.seeing); this.seeing = setTimeout(() => { const f = this.page.item?.(this.list.i); Shell.tell?.({see: f?.kind || "", at: this.list.at()[0] / (this.list.box.clientWidth || 1), of: this.headNow}) }, 160); if (!first) this.page.moved?.(this.list.i) }
  sided() { clearTimeout(this.sideT); const p = this.page, i = this.list.i, go = () => { if (p !== this.page) return; if (p.wall) { fill(this.side); fill(this.facts, p.info?.(i)) } else fill(this.facts), fill(this.side, p.count() ? p.side?.(i) : null) }; this.sideT = setTimeout(go, this.quick ? 140 : 0); this.keys() }
  keys() { const k = this.zone === "rail" ? [["a", this.places[this.pickRail].name.textContent || this.places[this.pickRail].name], ["b", "Back to the list"]] : this.page.keys?.(this.list.i) || []; fill(this.hints, k.map(([b, w]) => el("button", {class: "hint", onclick: () => this.press(b)}, el("span", {class: "key"}, {start: "Start", select: "Select"}[b] || b.toUpperCase()), w))) }
  passing(words) { if (!words) return; this.sweep.textContent = words; this.sweep.hidden = false; clearTimeout(this.sweepT); this.sweepT = setTimeout(() => { this.sweep.hidden = true }, 900) }
  // --- buttons and touches
  tap(i) { this.flicker(); const p = this.page; if (this.zone === "rail") { this.zone = "list"; this.railed() } if (i !== this.list.i) { this.list.go(i); if (!p.now?.(i)) return } Shell.feel?.("tap"); this.press("a") }
  button(b) {
    this.flicker(); if (!b.down) return; const now = performance.now(); this.quick = b.again && now - (this.was || 0) < 150; this.was = now; if (b.again && !["up", "down", "left", "right", "l1", "r1", "l2", "r2"].includes(b.name)) return
    const l = this.layers.top; if (l) return l.press(b.name); this.press(b.name, b.again)
  }
  toRail() { const p = this.page; this.zone = "rail"; this.railed(); this.pickRail = Math.max(0, this.places.findIndex(x => (p.tool ? x.s === p.tool : x.h === this.headNow))); this.railed(); this.place(); this.keys() }
  press(b, again) {
    const p = this.page, L = this.list; if (!p) return
    if (this.zone === "rail") { const n = this.places.length; if (b === "up" || b === "down") this.pickRail = (this.pickRail + (b === "up" ? n - 1 : 1)) % n; else if (b === "right" || b === "b") this.zone = "list"; else if (b === "a") { this.zone = "list"; const x = this.places[this.pickRail]; this.railed(); return x.run ? x.run() : this.device(x.h) } else return; this.railed(); this.keys(); return this.place() }
    if (b === "up" || b === "down") { const d = b === "up" ? -1 : 1, step = L.cols * (again && this.held > 14 && !L.wall ? 3 : 1); this.held = again ? (this.held || 0) + 1 : 0; if (!L.go(L.i + d * step >= L.n && Math.floor(L.i / L.cols) < Math.floor((L.n - 1) / L.cols) ? L.n - 1 : L.i + d * step < 0 && L.cols > 1 ? L.i : L.i + d * step) && !again && L.n) L.go(b === "up" ? L.n - 1 : 0); return }
    if (L.wall && (b === "right" || b === "left" && L.i % L.cols)) return L.go(L.i + (b === "left" ? -1 : 1)); if (b === "left") return again ? undefined : this.toRail(); if (b === "right") return
    if (b === "l1" || b === "r1") { if (again) return; const i = HEADS.indexOf(this.headNow); return this.device(HEADS[(i + (b === "l1" ? 2 : 1)) % 3]) }
    if (b === "l2" || b === "r2") { const d = b === "l2" ? -1 : 1, to = p.jump ? p.jump(L.i, d) : L.i + d * L.seen * L.cols; L.go(to); return this.passing(p.word?.(L.i)) }
    if (b === "select") return this.search(); if (p.press(b, L.i) !== false) return; if (b === "b") { if (this.pick) return this.unpick(); if (!this.back()) this.leave() }
  }
  async leave() { const c = await this.layers.choose("Close Legion?", [{name: "Stay"}, {name: "Close", less: "Copies go on"}]); if (c?.name === "Close") Shell.leave() }
  say(words, bad) { if (!words) return; const e = el("div", {class: "say" + (bad ? " bad" : "")}, words); this.says.append(e); while (this.says.children.length > 3) this.says.firstChild.remove(); setTimeout(() => e.remove(), bad ? 7000 : 3600) }
  visit() { this.onVisit ? this.onVisit() : this.say("He sits on the other screen.") }
  // --- files
  async device(h, first) {
    this.keep(); this.last = h; const kept = this.trail?.[h]; if (kept?.length && !first) { this.pages = kept; this.show(this.page.i || 0, this.page.top ?? null); this.page.load(true); return }
    const root = h + ":/", at = first && this.at[h] || root, way = []; let p = at; while (p.length > root.length) { way.unshift(p); p = p.slice(0, p.lastIndexOf("/")); if (p.length < root.length) p = root } way.unshift(root); this.pages = way.map(a => this.filesPage(a)); this.show(); await this.page.load()
  }
  keep() { const files = this.pages.filter(p => p.files); if (!files.length) return; if (this.page?.files) { this.page.i = this.list.i; this.page.top = this.list.box.scrollTop } this.trail[files[0].head] = files; this.at[files[0].head] = files[files.length - 1].at; store("last", {head: this.last, at: this.at}) }
  filesPage(at) {
    const M = this, h = headOf(at), S = store("sort") || {by: "", down: 0}, items = [], loading = new Set(), top = at === h + ":/"; let total = 0, bad = null, loaded = false, free = null, sort = S.by ? S : {by: "name", down: 0}
    const get = first => Shell.call("GET", `/look/list?at=${q(at)}&first=${first}&most=500&sort=${sort.by}&down=${sort.down}`, null, {patience: 20})
    const P = {
      files: true, at, head: h, by: () => sort.by, broken: () => !!bad, items, item: i => items[i], count: () => total,
      title: () => { const w = wayOf(at), n = items.filter(Boolean), sum = total && n.length === total ? n.reduce((a, f) => a + (f.disk ? 0 : f.size || 0), 0) : 0; return {name: M.pick && top ? `Where on ${YOUR[h]}?` : w[w.length - 1], way: w.slice(0, -1), right: M.pick ? `for ${M.pick.words}` : !loaded ? "" : bad ? "" : top ? (free ? size(free) + " free" : "") : total ? count(total, "thing") + (sum ? ", " + size(sum) : "") : "empty"} },
      async load(again) {
        let r = await get(0); bad = r.status === 200 ? null : r; loaded = true
        if (bad) { total = items.length = 0; P.wall = false } else {
          // A folder of pictures is a wall of pictures, the newest first
          const pics = r.items.filter(f => f.kind === "picture").length, wall = !M.pick && pics >= 8 && pics > .7 * r.items.length; if (wall && !S.by && sort.by !== "time") { sort = {by: "time", down: 1}; r = await get(0); if (r.status !== 200) return P.load() } P.wall = wall
          free = r.free; const quick = (r.quick || []).map(f => ({...f, quick: f.name})), have = new Set(quick.map(f => f.at)), rest = r.items.filter(f => !have.has(join(at, f.name))), list = [...quick, ...(r.disks || []).map(d => ({...d, kind: "folder", disk: true})), ...rest].map(f => ({...f, at: f.at || join(at, f.name)})); items.length = 0; items.push(...list); total = r.total + list.length - r.items.length; P.off = total - r.total }
        if (M.page === P) { M.refresh(); if (P.want) { const i = items.findIndex(f => f?.name === P.want); P.want = ""; if (i >= 0) M.list.go(i) } M.sided() }
      },
      async more(i) { const first = Math.floor((i - P.off) / 500) * 500; if (loading.has(first)) return; loading.add(first); const r = await get(first); loading.delete(first); if (r.status !== 200) return; r.items.forEach((f, k) => { items[first + k + P.off] = {...f, at: join(at, f.name)} }); if (M.page === P) { M.list.fill(true); M.sided() } },
      none: () => bad ? [el("p", {}, bad.words || "That didn't work."), P.wakes() ? el("button", {class: "btn hot", onclick: () => M.wake()}, "Wake it") : el("button", {class: "btn", onclick: () => P.load(true)}, "Try again")] : loaded ? el("p", {}, `Nothing in “${last(at) || NAME[h]}” on ${YOUR[h]}.`) : el("p", {}, `Looking into ${YOUR[h]} ...`),
      wakes: () => bad && !M.st.online && M.st.can.wake && M.st.why !== "unknown",
      draw(r, i, on) {
        const f = items[i], mk = !!f && M.marked.has(f.at); r.classList.toggle("marked", mk); if (!f) { r.key = ""; fill(r, el("span", {class: "txt"}, "...")); if (loaded) P.more(i); return }
        const key = at + f.at + f.time + mk + !!P.wall; if (r.key === key) return; r.key = key; const pic = f.kind === "picture" && !f.cloud, mine = tint(sign(iconOf(f)), line(h)), img = pic && el("img", {class: "pic", src: Shell.small(f.at, f), alt: "", draggable: "false", onerror: e => e.target.replaceWith(mine)}), wax = mk && drop(line(h))
        if (P.wall) return fill(r, el("div", {class: "hang" + (pic ? "" : " thing")}, img || mine, wax), !pic && label(nameOf(f)))
        fill(r, el("span", {class: "icon", "data-part": "mark"}, img || mine, wax), el("div", {class: "txt"}, label(nameOf(f))), el("div", {class: "end"}, f.disk ? size(f.free) + " free" : f.kind === "folder" ? "" : size(f.size), !f.disk && !f.quick && f.time ? [f.kind !== "folder" && el("br"), day(f.time)] : ""))
      },
      now: i => items[i]?.kind === "folder" && !P.wall, mark(i) { const f = items[i]; if (!f || f.disk) return; M.marked.has(f.at) ? M.marked.delete(f.at) : M.marked.set(f.at, f); Shell.feel?.("stamp"); M.list.redraw(i); M.sided() },
      info: i => { const f = items[i]; return f && [M.marked.size > 0 && el("span", {class: "wax"}, drop(line(headOf([...M.marked.keys()][0]))), `${M.marked.size} marked`), el("bdi", {class: "bright"}, nameOf(f)), !M.marked.size && el("span", {}, f.time ? day(f.time) + ", " + clock(f.time) : size(f.size))] },
      side(i) {
        const f = items[i]; if (!f) return null; const n = M.marked.size, view = el("div", {class: "view"}), facts = el("p"), more = el("p", {class: "more"}), says = w => fill(facts, w.filter(Boolean).map((x, i) => [i > 0 && el("br"), x])), show = () => says([f.disk ? `${size(f.free)} free of ${size(f.size)}` : [KIND[f.kind], f.kind !== "folder" && size(f.size)].filter(Boolean).join(", "), f.time && !f.quick && long(f.time), f.cloud && "Only in the cloud, it's fetched first."]); show()
        if (f.kind === "picture" && !f.cloud) fill(view, el("img", {src: Shell.picture(f.at, f), alt: "", draggable: "false"})); else if (f.kind === "folder") P.peek(f, view, says); else fill(view, tint(sign(iconOf(f)), line(h)))
        if (f.kind === "text" && f.size < 2e6) fetch(Shell.text(f.at, f)).then(r => r.ok ? r.text() : "").then(t => { if (t) fill(view, el("pre", {}, t.slice(0, 700))) }).catch(() => {}); if (f.kind !== "folder") M.went(f, more)
        return [view, el("h2", {}, el("bdi", {}, nameOf(f))), facts, more, n > 0 && el("p", {class: "wax"}, drop(line(headOf([...M.marked.keys()][0]))), `${count(n, "thing")} marked`)]
      },
      async peek(f, view, says) {                             // what's in a folder, before one goes there
        const kept = (M.peeks ||= new Map()).get(f.at), t = f; view.classList.add("many"); if (!kept) await new Promise(r => setTimeout(r, 180)); if (items[M.list.i] !== t || M.page !== P) return
        const r = kept || await Shell.call("GET", `/look/list?at=${q(f.at)}&first=0&most=500&sort=name&down=0`, null, {patience: 8}); if (r.status !== 200) return fill(view, el("p", {}, r.words || "")); M.peeks.set(f.at, r); if (M.peeks.size > 60) M.peeks.delete(M.peeks.keys().next().value); const pics = r.items.filter(x => x.kind === "picture" && !x.cloud), six = [...pics.slice(0, 6), ...r.items.filter(x => !pics.includes(x))].slice(0, 6), sum = r.items.length === r.total ? r.items.reduce((a, x) => a + (x.size || 0), 0) : 0
        fill(view, six.length ? six.map(x => el("span", {}, x.kind === "picture" && !x.cloud ? el("img", {src: Shell.small(join(f.at, x.name), x), alt: ""}) : tint(sign(iconOf(x)), line(h)))) : el("p", {}, "Nothing in it")); says([r.total ? count(r.total, "thing") + (sum ? ", " + size(sum) : "") : "Empty", f.disk && `${size(f.free)} free of ${size(f.size)}`, f.time && !f.quick && long(f.time)])
      },
      keys: i => { const f = items[i]; return M.pick ? [f && ["a", "Open"], ["x", "Put it here"], ["y", "New folder"], ["b", "Back"]].filter(Boolean) : bad ? [["a", P.wakes() ? "Wake it" : "Try again"], ["b", "Back"]] : total ? [["a", f?.kind === "folder" ? "Open" : "Look"], !f?.disk && ["x", M.marked.size > 1 || M.marked.size && !M.marked.has(f?.at) ? `Send ${M.marked.size}` : "Send"], !f?.disk && ["y", M.marked.has(f?.at) ? "Unmark" : "Mark"], ["start", "More"], M.pages.length > 1 && ["b", "Back"]].filter(Boolean) : [["start", "More"], ["b", "Back"]] },
      press(b, i) {
        const f = items[i]
        if (b === "a") { if (bad) return P.wakes() ? M.wake() : P.load(true); if (!f) return; if (f.kind === "folder") { M.open(M.filesPage(f.at)); M.keep(); return M.page.load() } if (M.pick) return; return M.look(f, P) }
        if (b === "x") return M.pick ? M.put(at) : M.send(M.marked.size ? [...M.marked.values()] : f && !f.disk ? [f] : []); if (b === "y") return M.pick ? M.folder(P) : P.mark(i); if (b === "start") return M.menu(P, f, S)
        if (b === "b" && M.marked.size && !M.pick && M.pages.length < 2) { M.marked.clear(); M.list.fill(true); M.sided(); return } if (b === "b" && M.pages.length > 1) { M.back(); const k = M.page.items?.findIndex(f => f?.at === at); if (k >= 0) M.list.go(k); M.keep(); return } return false
      },
      word: i => { const f = items[i]; return !f ? "" : f.kind === "folder" ? "" : sort.by === "time" ? month(f.time) : sort.by === "name" ? [...nameOf(f)][0].toUpperCase() : sort.by === "size" ? size(f.size) : KIND[f.kind] },
      jump(i, d) { const g = P.word, a = g(i), step = M.list.seen * M.list.cols; if (sort.by === "size") return i + d * step; let k = i + d; while (k > 0 && k < total - 1 && items[k] && g(k) === a) k += d; if (d < 0) { const b = g(k); while (k > 0 && items[k - 1] && g(k - 1) === b) k-- } return Math.abs(k - i) < 2 ? i + d * step : k }
    }; return P
  }
  // Has it been on another device already? The book of what passed through knows
  async went(f, place) { const c = this.wents ||= new Map(); if (!c.has(f.at)) { await new Promise(r => setTimeout(r, 350)); if (!place.isConnected) return; const r = await Shell.call("GET", `/look/ledger?most=20&words=${q(f.name)}`, null, {patience: 6}); if (r.status !== 200) return; c.set(f.at, r.entries.find(e => e.state === "done" && e.name === f.name && Math.abs(e.size - f.size) < 1 && e.from !== e.to) || null) } const e = c.get(f.at), h = headOf(f.at); if (e && place.isConnected) place.textContent = e.from === h ? `Went to ${YOUR[e.to]} ${day(e.time) === "today" || day(e.time) === "yesterday" ? day(e.time) : "on " + day(e.time)}` : `Came from ${YOUR[e.from]} ${day(e.time) === "today" || day(e.time) === "yesterday" ? day(e.time) : "on " + day(e.time)}` }
  look(f, P) { if (!["picture", "video", "sound", "text"].includes(f.kind)) return this.openWith(f); this.layers.view(f, {next: async (g, d) => { let i = P.items.findIndex(x => x?.at === g.at); do { i += d; if (!P.items[i] && i > 0 && i < P.count()) await P.more?.(i) } while (P.items[i] && P.items[i].kind !== g.kind); if (P.items[i]) this.list.go(i); return P.items[i] }, send: g => this.send([g]), mark: g => P.mark?.(P.items.indexOf(g)), marked: g => this.marked.has(g.at)}) }
  async openWith(f) { const here = headOf(f.at) === "thor"; if (!here) { const c = await this.layers.choose(nameOf(f), [{name: "Fetch it and open it", less: "It's copied to the Thor's Download folder first", sign: f.kind}, {name: "Send it somewhere else", sign: "Downloads"}], {text: size(f.size)}); if (!c) return; if (c.name.startsWith("Send")) return this.send([f]) } const r = await Shell.open(f.at); this.say(r.ok ? here ? "" : "On its way. It opens when it's here." : r.words, !r.ok) }
  // --- sending
  async send(files) {
    if (!files.length) return; const from = headOf(files[0].at), words = files.length > 1 ? `these ${files.length}` : nameOf(files[0]), all = files.reduce((a, f) => a + (f.size || 0), 0), to = HEADS.filter(h => h !== from)
    const c = await this.layers.choose(files.length > 1 ? `Send ${files.length} things to` : `Send “${words}” to`, [...to.map(h => ({name: NAME[h], less: this.isOff(h) ? "It's off. The copy waits for it." : PLACE[h], head: h, to: h + ":"})), ...to.map(h => ({name: `A folder on ${YOUR[h]}`, less: "You choose it", sign: "folder", colour: line(h), folder: h}))], {text: all ? size(all) : ""}); if (!c) return
    if (c.folder) { this.pick = {files, words}; this.trailWas = this.last; await this.device(c.folder); return } this.copy(files, c.to)
  }
  async put(at) { const p = this.pick; this.pick = null; this.copy(p.files, at); this.device(this.trailWas) }
  unpick() { this.pick = null; this.device(this.trailWas) }
  async copy(files, to) { const r = await Shell.copy(files.map(f => f.at), to); if (r.status !== 200) return this.say(r.words || "That didn't work.", true); for (const c of r.copies) this.copied(c); this.marked.clear(); this.list.fill(true); this.sided(); Shell.feel?.("tap"); if (r.words) this.say(r.words) }
  copied(j) { const was = this.jobs.get(j.id); this.jobs.set(j.id, j); if (was?.state !== j.state) { this.badges(); if (j.state === "done" && was) { this.say(`${j.files > 1 && j.kind !== "folder" ? j.files + " things" : j.name} is on ${YOUR[j.to.split(":")[0]] || YOUR.thor}.`); this.peeks?.clear(); this.wents?.clear(); const p = this.page; if (p.files && j.at && j.at.startsWith(p.at)) p.load(true) } if (j.state === "failed" && was) this.say(j.words || "The copy broke off.", true); this.place() } this.burnt(); if (this.page?.tool === "archive") this.page.changed(j) }
  forgot(ids) { for (const i of ids) this.jobs.delete(i); this.badges(); this.burnt(); if (this.page?.tool === "archive") this.refresh() }
  burnt() {                                                  // the copy at the foot of the wall: a fuse that burns down to its end
    const go = [...this.jobs.values()].filter(j => j.state === "going"); if (!go.length) { if (this.burning.firstChild) fill(this.burning); return } const j = go[0], part = j.part ?? j.done / j.size; if (!this.burning.firstChild) { this.burnText = el("span"); this.burnBar = el("i"); fill(this.burning, this.burnText, el("div", {class: "bar"}, this.burnBar), this.burnP = el("b")) }
    const t = go.length > 1 ? `${go.length} copies` : j.name, w = Math.floor(100 * part) + " %"; if (this.burnText.textContent !== t) this.burnText.textContent = t; this.burnBar.style.width = 100 * part + "%"; this.burnBar.style.background = line(headOf(j.from)); if (this.burnP.textContent !== w) this.burnP.textContent = w
  }
  async folder(P) { const n = await this.layers.ask("New folder", {hint: "Name", ok: "Make it"}); if (!n) return; const r = await Shell.call("POST", "/look/folder", {at: P.at, name: n}); if (r.status !== 200) return this.say(r.words, true); P.want = r.name; P.load(true) }
  async menu(P, f, S) {
    const by = [["name", 0, "By name"], ["time", 1, "Newest first"], ["size", 1, "Largest first"], ["kind", 0, "By kind"]], picks = [{name: "Mark all", sign: "tick", run: () => { for (const f of P.items) if (f && !f.disk) this.marked.set(f.at, f); this.list.fill(true); this.sided() }}, this.marked.size && {name: "Unmark all", sign: "tick", run: () => { this.marked.clear(); this.list.fill(true); this.sided() }}, {name: "New folder here", sign: "folder", run: () => this.folder(P)}, ...by.map(([k, d, name]) => ({name, less: P.by() === k ? "now" : "", sign: "every", run: () => { store("sort", {by: k, down: d}); const n = this.filesPage(P.at); this.pages[this.pages.length - 1] = n; this.trail = {}; this.show(); n.load() }})), f && f.kind !== "folder" && headOf(f.at) === "thor" && {name: "Share it with another app", sign: "Downloads", run: async () => { const r = await Shell.share(f.at); if (!r.ok) this.say(r.words, true) }}, {name: "Bring files in from other apps", less: "Android's own file picker", sign: "Downloads", run: async () => { const r = await Shell.pick(P.at); if (r.words) this.say(r.words, !r.ok) }}].filter(Boolean)
    const c = await this.layers.choose(P.title().name, picks); c?.run()
  }
}
