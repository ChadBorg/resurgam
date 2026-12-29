// Building the page without ever turning words into markup.
const add = (e, kids) => { for (const k of kids.flat(3)) if (k != null && k !== false) e.append(k) }
export const el = (tag, at = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(at || {})) if (v == null || v === false) continue; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "class") e.className = v; else if (k === "style" && typeof v === "object") for (const [p, q] of Object.entries(v)) e.style.setProperty(p, q); else e.setAttribute(k, v === true ? "" : v); add(e, kids); return e }
// Every text field stands in one of these. Chromium's Autofill asks a server of Google's what kind of field one is, as soon as it is there (hashes, not what is typed). What looks like a search it leaves alone
export const asks = field => el("form", {class: "asks", action: "/search", onsubmit: e => e.preventDefault()}, field)
export const fill = (e, ...kids) => { e.replaceChildren(); add(e, kids); return e }
