// Building the page without ever turning words into markup.
import {MARKS} from "./marks.js"
import {SIGN} from "./kinds.js"
const add = (e, kids) => { for (const k of kids.flat(3)) if (k != null && k !== false) e.append(k) }
export const el = (tag, at = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(at || {})) if (v == null || v === false) continue; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "class") e.className = v; else if (k === "style" && typeof v === "object") for (const [p, q] of Object.entries(v)) e.style.setProperty(p, q); else e.setAttribute(k, v === true ? "" : v); add(e, kids); return e }
export const fill = (e, ...kids) => { e.replaceChildren(); add(e, kids); return e }
const NS = "http://www.w3.org/2000/svg"
export const svg = (tag, at = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at)) if (v != null) e.setAttribute(k, v); e.append(...kids.flat(2)); return e }
// A seal or a sign as fine lines, one path for each stroke.
export const mark = (name, size = 48, {rings = true, bold = 1} = {}) => {
  const m = MARKS[name], g = svg("svg", {viewBox: "-1.04 -1.04 2.08 2.08", width: size, height: size, class: "mark", "aria-hidden": "true"}), line = (q, w) => svg("path", {d: "M" + q.map(([x, y]) => x + " " + y).join("L"), "stroke-width": w})
  if (rings && m.rings) m.rings.forEach((r, i) => g.append(svg("circle", {r, "stroke-width": (i ? .02 : .035) * bold}))); if (rings && m.name) for (const q of m.name) g.append(line(q, .024 * bold))
  for (const q of m.strokes) g.append(line(q, Math.max(.03, q.reduce((a, b) => a + (b[2] || .04), 0) / q.length) * bold)); return g
}
// A sign in blocks. The colours can change: ink, dim ink and the one that belongs to the device.
export const sign = name => { const c = el("canvas", {class: "sign", width: 11, height: 11, "aria-hidden": "true"}); c.dataset.sign = name; return c }
export const tint = (c, colour, ink = "#efe6d4", dim = "#8a7c74", name = c.dataset.sign) => { const key = name + colour + ink; if (c.dataset.tint === key) return c; c.dataset.tint = key; c.dataset.sign = name; const g = c.getContext("2d"); g.clearRect(0, 0, 11, 11); (SIGN[name] || SIGN.other).forEach((r, y) => [...r].forEach((k, x) => { if (k === ".") return; g.fillStyle = k === "#" ? ink : k === "-" ? dim : colour; g.fillRect(x, y, 1, 1) })); return c }
