// What lies over the page: a choice, a line to write, the letters for linking, a picture seen large.
import {asks, el, fill} from "./dom.js"
import {sign, shine, relief, seal, ink, line, candle, burn, drop, dyes, carried, lands, stands, sways} from "./small.js"
import {Wall, ROW, unit} from "./wall.js"
import {ends, size, long, KIND} from "./kinds.js"
import {Pen} from "./pen.js"
export const nameOf = f => f.show ?? f.name
export const label = name => { const [a, b] = ends(name); return el("div", {class: "name"}, el("span", {}, el("bdi", {}, a)), el("span", {}, el("bdi", {}, b))) }
export class Layers {
  constructor(host) { this.host = host; this.stack = [] }
  get top() { return this.stack[this.stack.length - 1] }
  open(e, press, closed) { const l = {e, press, closed}; this.stack.push(l); this.host.append(e); return () => { const i = this.stack.indexOf(l); if (i < 0) return; this.stack.splice(i, 1); e.remove(); l.closed?.(); this.shut?.() } }
  // Is something asked just now? A picture seen large asks nothing
  get asking() { return !!this.top && !this.top.e.classList.contains("viewer") }
  // choose(words, [{name, less, sign, head}]) gives the chosen one, or null. A piece of the same wall, and the candle stands where one is
  choose(title, picks, {text = "", at = 0, shut: tellShut} = {}) {
    return new Promise(done => {
      let i = at, y = null, n = 0, goal = 0, going = false, way = 0, landed = null; const u = unit(), c = el("canvas", {class: "stone"}), wall = new Wall(c), fire = candle(), signs = picks.map(p => p.head ? seal(p.head) : p.sign ? sign(p.sign, p.of || "") : null), rows = picks.map((p, k) => el("button", {class: "pick", onclick: () => { i = k; end(p) }}, signs[k] && el("span", {class: signs.some(s => s?.width > 20) ? "icon wide" : "icon"}, signs[k]), el("span", {}, el("bdi", {}, p.name), p.less && el("small", {}, p.less)))), box = el("div", {class: "picks"}, fire, rows)
      const burning = shape => { const [foot, tip] = dyes(fire, picks[i].head || picks[i].of || "", goal - y); burn(fire, shape ?? stands(n, landed), foot, tip) }, put = () => { fire.style.transform = `translateY(${Math.round(y) * u}px)`; const a = this.place; wall.lay(a.top - Math.round(box.scrollTop / u)); wall.light(a.left + 4, a.top - Math.round(box.scrollTop / u) + Math.round(y) + 10, {head: fire.dye[2]}) }
      const go = () => { const d = goal - y; if (Math.abs(d) < .7) { y = goal; going = false; if (way) landed = lands(way, l => { if (l === landed && !going) burning() }); burning() } else { y += d * .4; way = d > 0 ? 1 : -1; burning(carried(d)); requestAnimationFrame(go) } put() }
      const show = () => { rows.forEach((r, k) => { const on = k === i; r.classList.toggle("on", on); const s = signs[k]; if (s) picks[k].head ? ink(s, on ? "lit" : "") : shine(s, on ? 2 : 0) }); goal = i * ROW - 3; const t = i * ROW * u, H = box.clientHeight; if (t < box.scrollTop) box.scrollTop = t; else if (t + ROW * u > box.scrollTop + H + 1) box.scrollTop = t + ROW * u - H; if (y == null) { y = goal; burning(); put() } else if (!going) { going = true; way = 0; landed = null; requestAnimationFrame(go) } }
      const end = v => { shut(); done(v) }, card = el("div", {class: "card", role: "dialog"}, c, el("h2", {}, el("bdi", {}, title)), text && el("p", {}, text), box); box.addEventListener("scroll", () => y != null && put(), {passive: true})
      const shut = this.open(el("div", {class: "layer", onclick: e => e.target === e.currentTarget && end(null)}, card), b => { if (b === "up" || b === "down") { i = (i + (b === "up" ? -1 : 1) + picks.length) % picks.length; show() } else if (b === "a") end(picks[i]); else if (b === "b") end(null) }, () => clearInterval(beat)); tellShut?.(() => end(null))
      this.settle(card, box, picks.length); show(); let beat = setInterval(() => { if (++n > 190) return clearInterval(beat); if (!going) { burning(); const k = sways(n); if (k !== null) wall.flick(k) } }, 130)
    })
  }
  // The card stands on the points of the page, and its rows on the courses of its wall
  settle(card, box, n) {
    const u = unit(), H = this.host.clientHeight, head = box.offsetTop, most = Math.max(2, Math.floor((H * .97 - head - 7 * u) / (ROW * u))); box.style.height = Math.min(n, most) * ROW * u + "px"; card.style.height = Math.ceil((head + Math.min(n, most) * ROW * u + 6 * u) / u) * u + "px"; card.style.position = "absolute"; card.style.left = Math.round((this.host.clientWidth - card.offsetWidth) / 2 / u) * u + "px"; card.style.top = Math.round((H - card.offsetHeight) / 2 / u) * u + "px"
    const a = card.getBoundingClientRect(), b = box.getBoundingClientRect(); this.place = {left: Math.round((b.left - a.left) / u) - 1, top: Math.round((b.top - a.top) / u) - 1}
  }
  // ask(words, {start, speak}) gives what was written, or null. One writes on our own keyboard (pen.js). Is it on this very page, the card shrinks to what stands above it: the question and the field. B puts it away first and only then the card
  ask(title, {text = "", start = "", hint = "", ok = "Done", long: big = false, speak = false} = {}) {
    return new Promise(done => {
      const box = el(big ? "textarea" : "input", {placeholder: hint, maxlength: 2000, spellcheck: "false", autocomplete: "off", autocapitalize: "off", onkeydown: e => { if (e.key === "Enter" && !big) end(box.value) }}); box.value = start; let i = 0; const fire = burn(candle(), 0, ""), c = el("canvas", {class: "stone"}), wall = new Wall(c)
      const say = async () => { const r = await Shell.speak(); if (r.ok) { box.value = (box.value ? box.value + " " : "") + r.text; i = btns.length - 1; show() } else if (r.words) box.placeholder = r.words }, btns = [speak && el("button", {class: "pick", onclick: say}, "Speak"), el("button", {class: "pick", onclick: () => end(null)}, "Cancel"), el("button", {class: "pick", onclick: () => end(box.value)}, ok)].filter(Boolean)
      const show = () => { btns.forEach((b, k) => { b.classList.toggle("on", k === i); if (k === i) b.prepend(fire) }); const p = this.place, u = unit(); wall.lay(p.top); wall.light(p.left + Math.round(btns[i].offsetLeft / u) + 4, p.top + 7) }, end = v => { shut(); done(v == null || !v.trim() ? null : v.trim()) }; if (!speak) i = btns.length - 1; let pen = null
      const row = el("div", {class: "line"}, btns), card = el("div", {class: "card", role: "dialog"}, c, el("h2", {}, title), text && el("p", {}, text), asks(box), row), over = el("div", {class: "layer"}, card), shut = this.open(over, b => { if (b === "left" || b === "right") { i = (i + (b === "left" ? -1 : 1) + btns.length) % btns.length; show() } else if (b === "a") btns[i].click(); else if (b === "b") pen.puts() || end(null); else if (b === "up") pen.opens(); else if (b === "x" && speak) say() }, () => { pen.puts(); this.pen = null }), lies = low => { card.classList.toggle("low", low); if (low) { const u = unit(); card.style.height = 48 * u + "px"; card.style.top = u + "px"; wall.lay(0); wall.light(null) } else { this.settle(card, row, 1); show() } }
      pen = this.pen = new Pen(box, {host: over, room: lies, enter: () => end(box.value), esc: () => end(null)}); lies(false); if (!speak) pen.opens()
    })
  }
  // The 12 letters the PC shows. must: it can't be closed, because there is nothing behind it yet
  link({must = false, shut: tellShut} = {}) {
    return new Promise(done => {
      const L = "ABCDEFGHJKMNPRSTVWXYZ"; let code = "", i = 0, busy = false; const slots = Array.from({length: 12}, () => el("b")), words = el("p"), keys = [...L].map(k => el("button", {class: "btn", onclick: () => type(k)}, k)); keys.push(el("button", {class: "btn", onclick: () => type("")}, "Del"))
      const show = () => { slots.forEach((s, k) => { s.textContent = code[k] || "" }); keys.forEach((k, n) => k.classList.toggle("on", n === i)) }
      const type = async k => { if (busy) return; Shell.feel?.("tap"); code = k ? (code + k).slice(0, 12) : code.slice(0, -1); words.className = ""; words.textContent = "On the PC, open Legion in the Start menu and press 1, “Link a device”. Under “In the Legion app on the Thor, type” stand 12 letters."; show(); if (code.length < 12) return; busy = true; words.textContent = "Asking your PC ..."; const r = await Shell.link(code); busy = false; if (r.ok) { shut(); done(true) } else { words.textContent = r.words; words.className = "bad"; code = code.slice(0, 0); show() } }
      const shut = this.open(el("div", {class: "layer"}, el("div", {class: "card", style: "width: min(97%, 600px)"}, el("h2", {}, "Link this app with your PC"), words, el("div", {class: "slots"}, slots), el("div", {class: "pad"}, keys), !must && el("button", {class: "btn", onclick: () => { shut(); done(false) }}, "Not now"))), b => { const n = keys.length; if (b === "left") i = (i + n - 1) % n; else if (b === "right") i = (i + 1) % n; else if (b === "up") i = i >= 8 ? i - 8 : i; else if (b === "down") i = Math.min(n - 1, i + 8); else if (b === "a") return keys[i].click(); else if (b === "y") return type(""); else if (b === "b") { if (code) return type(""); if (!must) { shut(); done(false) } return } show() }); tellShut?.(() => { shut(); done(true) }); type("")
    })
  }
  // Words that are no file, a long answer for example, on the page a text file has
  reads(name, text, time) {
    const pre = el("pre", {}, text), l = el("div", {class: "layer viewer"}, pre, el("div", {class: "bar"}, label(name), el("span", {}, time ? long(time) : ""))); let y0 = null; l.addEventListener("pointerdown", e => { y0 = [e.clientX, e.clientY] }); l.addEventListener("pointerup", e => { if (y0 && Math.hypot(e.clientX - y0[0], e.clientY - y0[1]) < 8) shut(); y0 = null })
    const shut = this.open(l, b => { if (b === "b" || b === "a") shut(); else if (b === "up" || b === "down") pre.scrollBy({top: b === "up" ? -160 : 160}) }); return shut
  }
  // A file seen large. get(step): the next one of its kind
  view(first, {next, send, mark, marked}) {
    const l = el("div", {class: "layer viewer"}); let f = first, media = null, timer = 0, nth = 0
    const bar = el("div", {class: "bar"}), draw = () => {
      media?.pause?.(); media = null; clearInterval(timer); const at = f.at, big = el("div", {class: "big"}, relief(f.kind, at.split(":")[0])); fill(bar, label(nameOf(f)), el("span", {}, [size(f.size), f.time && long(f.time)].filter(Boolean).join("   ")), marked(f) && drop(line(at.split(":")[0])))
      const me = ++nth, wrong = () => { if (me === nth) fill(l, big, el("p", {class: "cannot"}, "It can't be shown here."), bar) }          // what fails late must not cover the next one, which may be fine
      if (f.kind === "picture") { fill(l, el("img", {src: Shell.picture(at, f), alt: "", onerror: wrong, draggable: "false"}), bar) }
      else if (f.kind === "video" || f.kind === "sound") { const line2 = el("i"), t = el("div", {class: "time", onclick: e => { const r = t.getBoundingClientRect(); if (media.duration) media.currentTime = media.duration * (e.clientX - r.left) / r.width }}, line2); media = el(f.kind === "video" ? "video" : "audio", {src: Shell.at(at, f), autoplay: true, onerror: wrong, ontimeupdate: () => { line2.style.width = 100 * media.currentTime / (media.duration || 1) + "%" }}); fill(l, f.kind === "sound" && big, media, t, bar) }
      else if (f.kind === "text") { const pre = el("pre", {}, "..."); fill(l, pre, bar); const u = Shell.text(at, f); fetch(u).then(async r => { const w = await r.text(); if (!r.ok) throw 0; pre.textContent = w || "(empty)" }).catch(wrong) } else wrong()
    }
    const step = async d => { const n = await next(f, d); if (n) { f = n; draw() } }
    let x0 = null; l.addEventListener("pointerdown", e => { x0 = [e.clientX, e.clientY] }); l.addEventListener("pointerup", e => { if (!x0) return; const dx = e.clientX - x0[0], dy = e.clientY - x0[1]; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1); else if (dy > 90) shut(); else if (Math.hypot(dx, dy) < 8 && !e.target.closest(".time")) media ? toggle() : bar.toggleAttribute("hidden") })
    const toggle = () => media.paused ? media.play() : media.pause()
    const shut = this.open(l, b => { const pre = l.querySelector("pre"); if (b === "b") shut(); else if (b === "l1") step(-1); else if (b === "r1") step(1); else if (b === "left" || b === "right") media ? media.currentTime += b === "left" ? -10 : 10 : step(b === "left" ? -1 : 1); else if ((b === "up" || b === "down") && pre) pre.scrollBy({top: b === "up" ? -160 : 160}); else if (b === "a") media ? toggle() : bar.toggleAttribute("hidden"); else if (b === "x") send(f); else if (b === "y") { mark(f); draw() } }, () => { media?.pause?.(); if (media) media.removeAttribute("src") }); draw(); return shut
  }
}
