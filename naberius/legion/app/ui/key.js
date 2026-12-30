// The one place where a button of the controller gets its sign, and where it's told what the real one does. How it looks is in bones.js.
// name: a b x y start select l1 r1 l2 r2 l3 r3 (a stick pressed) ls rs (a stick moved) dpad (its four bones are told as up, left, right, down). Two that do the same stand in one: "b r2".
// What it's doing is in data-is:  rest  down (just pressed)  held (still down after a while)  up (just let go)  none (pressed, but it does nothing here)
import {el} from "./dom.js"
import {paint, LASTS, EMBER, GLOW} from "./bones.js"
const SAYS = {start: "Start", select: "Select", ls: "Left stick", rs: "Right stick", dpad: "D-pad"}, HELD = 350, is = {}, since = {}, long = {}, later = {}, wasDown = {}, fed = {}, nth = {}, ash = {}, CROSS = ["up", "left", "right", "down"], sign = n => (CROSS.includes(n) ? "dpad" : n), parts = n => (n === "dpad" ? CROSS : [n])
let fire = "", ticks = 0
// Whose fire they burn with: the device one is looking at
export const burns = head => { fire = head }
const draw = (c, name, now) => { const of = n => ({is: is[n], t: is[n] ? now - since[n] : 0, long: long[n], had: wasDown[n], fed: fed[n], nth: nth[n], ash: ash[n]}), p = paint(name, name === "dpad" ? {fire, ...Object.fromEntries(CROSS.map(n => [n, of(n)]))} : {fire, ...of(name)}); if (c.width !== p.w || c.height !== p.h) { c.width = p.w; c.height = p.h; c.style.width = `calc(${p.w} * var(--u))`; c.style.height = `calc(${p.h} * var(--u))` } c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(p.d.buffer), p.w, p.h), 0, 0) }
const names = e => e.dataset.b.split(" "), state = e => names(e).flatMap(parts).map(n => is[n]).find(Boolean) || "rest", signs = () => document.querySelectorAll(".key")
// had: the same sign from before. A row that is written anew while its button is down keeps it, and what it's doing goes on
export const key = (name, had) => { const e = had || el("span", {class: "key", "data-b": name}, name.split(" ").map(n => el("canvas", {}, SAYS[n] || n.toUpperCase()))); if (!had) { const now = performance.now(); names(e).forEach((n, i) => draw(e.children[i], n, now)) } e.dataset.is = state(e); return e }
// Paints only while something moves, about thirty times a second. An ember only needs seven
function tick() {
  const now = performance.now(), move = Object.keys(is); clearTimeout(ticks); ticks = 0; let next = 0
  for (const n of move) next = Math.min(next || 999, is[n] === "held" && now - since[n] > Math.max(EMBER + 250, (long[n] || 0) + 230) ? 140 : 32)
  if (move.length) for (const e of signs()) names(e).forEach((n, i) => { if (parts(n).some(q => is[q])) draw(e.children[i], n, now) }); if (next) ticks = setTimeout(tick, next)
}
const set = (name, now) => { clearTimeout(later[name]); if (now === "rest") delete is[name]; else is[name] = now; if (now !== "held") since[name] = performance.now(); for (const e of signs()) { const i = names(e).indexOf(sign(name)); if (i < 0) continue; e.dataset.is = state(e); if (now === "rest") draw(e.children[i], sign(name), performance.now()) } if (now !== "rest") tick() }
// Pressed again while it still burns it keeps its fire and burns on, it's only pushed in once more. As good as out (OUT ms after it began to go out) it catches anew, as the first time, but out of its ash.
// Nothing bright may flash more than three times a second in one place (tests/legion-app.d/flashes.mjs counts): so whoever presses faster than that tops the fire up, and it goes out once, after the last press.
// One that does nothing here stays dull just as long
const OUT = 90, FLARE = 230, AGAIN = 345, dulled = {}
// The real button, or a finger on its sign. does: whether it does anything here. hold: after how many ms of holding it does something else
export const pressed = (name, does = true, hold = 0) => {
  if (is[name] === "held" || is[name] === "down") return
  const now = performance.now(), age = is[name] === "up" ? now - since[name] : 1e9, more = nth[name] && wasDown[name] <= GLOW ? GLOW : 0, dull = does ? 0 : now - (dulled[name] ?? -1e9) < AGAIN ? AGAIN : LASTS.none
  fed[name] = does && age < OUT + more ? Math.min(FLARE, (fed[name] || 0) + wasDown[name] + age) : 0; ash[name] = does && age >= OUT + more && age < 1e9 ? {t: age - more, had: wasDown[name]} : null; nth[name] = does && age + wasDown[name] < AGAIN + more ? (nth[name] || 0) + 1 : 0; long[name] = does ? hold : 0; if (!does) dulled[name] = now
  set(name, does ? "down" : "none"); later[name] = setTimeout(() => set(name, does ? "held" : "rest"), does ? HELD : dull)
}
export const let_go = name => { if (!is[name] || is[name] === "none") return; wasDown[name] = performance.now() - since[name]; set(name, "up"); later[name] = setTimeout(() => set(name, "rest"), LASTS.up + (nth[name] && wasDown[name] <= GLOW ? GLOW : 0)) }
