// Building the page without ever turning words into markup.
const add = (e, kids) => { for (const k of kids.flat(3)) if (k != null && k !== false) e.append(k) }
export const el = (tag, at = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(at || {})) if (v == null || v === false) continue; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "class") e.className = v; else if (k === "style" && typeof v === "object") for (const [p, q] of Object.entries(v)) e.style.setProperty(p, q); else e.setAttribute(k, v === true ? "" : v); add(e, kids); return e }
export const fill = (e, ...kids) => { e.replaceChildren(); add(e, kids); return e }
