// What lies over the page: a choice, a line to write, the letters for linking, a picture seen large.
import {el, fill} from "./dom.js"
import {sign, tint, seal, ink, line, flame, burn, drop, BONE} from "./small.js"
import {Wall} from "./wall.js"
import {ends, size, long, KIND} from "./kinds.js"
export const nameOf = f => f.show ?? f.name
export const label = name => { const [a, b] = ends(name); return el("div", {class: "name"}, el("span", {}, el("bdi", {}, a)), el("span", {}, el("bdi", {}, b))) }
export class Layers {
  constructor(host) { this.host = host; this.stack = [] }
  get top() { return this.stack[this.stack.length - 1] }
  open(e, press, closed) { const l = {e, press, closed}; this.stack.push(l); this.host.append(e); return () => { const i = this.stack.indexOf(l); if (i < 0) return; this.stack.splice(i, 1); e.remove(); l.closed?.() } }
  // choose(words, [{name, less, sign, head}]) gives the chosen one, or null. A piece of the same wall, and the flame stands where one is
  choose(title, picks, {text = "", at = 0} = {}) {
    return new Promise(done => {
      let i = at; const c = el("canvas", {class: "stone"}), wall = new Wall(c), fires = picks.map(() => flame()), rows = picks.map((p, k) => { const icon = p.head ? ink(seal(p.head), true, line(p.head)) : p.sign ? tint(sign(p.sign), p.colour || "#d9ae4f") : null; return el("button", {class: "pick", onclick: () => end(p)}, fires[k], icon && el("span", {class: "icon"}, icon), el("span", {}, el("bdi", {}, p.name), p.less && el("small", {}, p.less))) }), box = el("div", {class: "picks"}, rows)
      const show = () => { rows.forEach((r, k) => { r.classList.toggle("on", k === i); if (k === i) { burn(fires[k], k, picks[k].head); if (r.offsetTop < box.scrollTop) box.scrollTop = r.offsetTop; else if (r.offsetTop + r.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = r.offsetTop + r.offsetHeight - box.clientHeight } }); lit() }, lit = () => { const a = card.getBoundingClientRect(), b = box.getBoundingClientRect(), r = rows[i].getBoundingClientRect(); wall.head = picks[i].head || ""; wall.light(b.left - a.left + 12, r.top - a.top + r.height * .5, {top: b.top - a.top, scroll: box.scrollTop, long: .7}) }, end = v => { shut(); done(v) }
      const card = el("div", {class: "card", role: "dialog"}, c, el("h2", {}, el("bdi", {}, title)), text && el("p", {}, text), box); box.addEventListener("scroll", lit, {passive: true})
      const shut = this.open(el("div", {class: "layer", onclick: e => e.target === e.currentTarget && end(null)}, card), b => { if (b === "up" || b === "down") { i = (i + (b === "up" ? -1 : 1) + picks.length) % picks.length; show() } else if (b === "a") end(picks[i]); else if (b === "b") end(null) }); show()
    })
  }
  // ask(words, {start, speak}) gives what was written, or null
  ask(title, {text = "", start = "", hint = "", ok = "Done", long: big = false, speak = false} = {}) {
    return new Promise(done => {
      const box = el(big ? "textarea" : "input", {placeholder: hint, maxlength: 2000, spellcheck: "false", autocomplete: "off", onkeydown: e => { if (e.key === "Enter" && !big) end(box.value) }}); box.value = start; let i = 0
      const say = async () => { const r = await Shell.speak(); if (r.ok) { box.value = (box.value ? box.value + " " : "") + r.text; i = btns.length - 1; show() } else if (r.words) box.placeholder = r.words }, btns = [speak && el("button", {class: "btn", onclick: say}, "Speak"), el("button", {class: "btn", onclick: () => end(null)}, "Cancel"), el("button", {class: "btn hot", onclick: () => end(box.value)}, ok)].filter(Boolean)
      const show = () => btns.forEach((b, k) => b.classList.toggle("on", k === i)), end = v => { shut(); done(v == null || !v.trim() ? null : v.trim()) }; if (!speak) i = btns.length - 1
      const shut = this.open(el("div", {class: "layer"}, el("div", {class: "card", role: "dialog"}, el("h2", {}, title), text && el("p", {}, text), box, el("div", {class: "line"}, btns))), b => { if (b === "left" || b === "right") { i = (i + (b === "left" ? -1 : 1) + btns.length) % btns.length; show() } else if (b === "a") btns[i].click(); else if (b === "b") end(null); else if (b === "up") box.focus(); else if (b === "x" && speak) say() }); show(); if (!speak) box.focus()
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
  // A file seen large. get(step): the next one of its kind
  view(first, {next, send, mark, marked}) {
    const l = el("div", {class: "layer viewer"}); let f = first, media = null, timer = 0
    const bar = el("div", {class: "bar"}), draw = () => {
      media?.pause?.(); media = null; clearInterval(timer); const at = f.at, big = el("div", {class: "big"}, tint(sign(f.kind), line(at.split(":")[0]))); fill(bar, label(nameOf(f)), el("span", {}, [size(f.size), f.time && long(f.time)].filter(Boolean).join("   ")), marked(f) && drop(line(at.split(":")[0])))
      const wrong = () => fill(l, big, el("div", {class: "nothing"}, "It can't be shown here. “Open” gives it to an app on this device, or to nothing if there is none."), bar)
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
