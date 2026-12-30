// The one place where a button of the controller gets its sign, and where it's told what the real one does. How it looks is in bones.js.
// name: a b x y start select l1 r1 l2 r2 l3 r3 (a stick pressed) ls rs (a stick moved) dpad (its four bones are told as up, left, right, down). Two that do the same stand in one: "b r2".
// The keys of the keyboard on the lower screen are signs like these, "k:a", "k:f4", "k:shift" (bones.js says which), pressed and let go the same way. They have no element here: whoever paints the keyboard watches them.
// What it's doing is in data-is:  rest  down (just pressed)  held (still down after a while)  up (just let go)  none (pressed, but it does nothing here)
import {el} from "./dom.js"
import {paint, LASTS, EMBER, GLOW, FED, LONG, COOL, OUT} from "./bones.js"
const SAYS = {start: "Start", select: "Select", ls: "Left stick", rs: "Right stick", dpad: "D-pad"}, HELD = 350, is = {}, since = {}, long = {}, later = {}, wasDown = {}, fed = {}, nth = {}, ash = {}, begun = {}, reach = {}, stay = {}, bursts = {}, burst = {}, last = {}, pace = {}, wait = {}, out = {}, lit = {}, latch = {}, lamp = {}, CROSS = ["up", "left", "right", "down"], sign = n => (CROSS.includes(n) ? "dpad" : n), parts = n => (n === "dpad" ? CROSS : [n])
let fire = "", ticks = 0
// Whose fire they burn with: the device one is looking at
export const burns = head => { fire = head }
const look = (name, now) => { const of = n => ({is: is[n], t: is[n] ? now - since[n] : 0, long: long[n], had: wasDown[n], fed: fed[n], nth: nth[n], ash: ash[n], run: now - begun[n], reach: reach[n], stay: stay[n], bursts: bursts[n], wait: wait[n], lamp: lamp[n], stays: latch[n] === "stays"}); return paint(name, name === "dpad" ? {fire, ...Object.fromEntries(CROSS.map(n => [n, of(n)]))} : {fire, ...of(name)}) }
const draw = (c, name, now) => { const p = look(name, now); if (c.width !== p.w || c.height !== p.h) { c.width = p.w; c.height = p.h; c.style.width = `calc(${p.w} * var(--u))`; c.style.height = `calc(${p.h} * var(--u))` } c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(p.d.buffer), p.w, p.h), 0, 0) }
// watch(draw): draw gets all the keys of the keyboard that moved, at once, name by name with their pictures. The last picture of each, when it has come to rest, says rest: true. While nothing moves nothing comes
const BOARD = n => n.startsWith("k:"), eyes = new Set(), tell = (list, now, rest) => { if (!eyes.size || !list.length) return; const all = new Map(list.map(n => [n, Object.assign(look(n, now), {rest})])); for (const f of eyes) f(all) }
export const watch = f => { eyes.add(f); return () => eyes.delete(f) }
const names = e => e.dataset.b.split(" "), state = e => names(e).flatMap(parts).map(n => is[n]).find(Boolean) || "rest", signs = () => document.querySelectorAll(".key")
// had: the same sign from before. A row that is written anew while its button is down keeps it, and what it's doing goes on
export const key = (name, had) => { const e = had || el("span", {class: "key", "data-b": name}, name.split(" ").map(n => el("canvas", {}, SAYS[n] || n.toUpperCase()))); if (!had) { const now = performance.now(); names(e).forEach((n, i) => draw(e.children[i], n, now)) } e.dataset.is = state(e); return e }
// Paints only while something moves, about thirty times a second. An ember only needs seven, and what stays on for minutes four
function tick() {
  const now = performance.now(), move = Object.keys(is); clearTimeout(ticks); ticks = 0; let next = 0
  for (const n of move) next = Math.min(next || 999, is[n] === "held" && now - since[n] > Math.max(EMBER + 250, (long[n] || 0) + 230) ? latch[n] && now - since[n] > 2000 ? 280 : 140 : 32)
  tell(move.filter(BOARD), now, false)
  if (move.some(n => !BOARD(n))) for (const e of signs()) names(e).forEach((n, i) => { if (parts(n).some(q => is[q])) draw(e.children[i], n, now) }); if (next) ticks = setTimeout(tick, next)
}
const set = (name, now) => { clearTimeout(later[name]); if (now === "rest") delete is[name]; else is[name] = now; if (now !== "held") since[name] = performance.now(); if (BOARD(name)) { if (now === "rest") tell([name], performance.now(), true) } else for (const e of signs()) { const i = names(e).indexOf(sign(name)); if (i < 0) continue; e.dataset.is = state(e); if (now === "rest") draw(e.children[i], sign(name), performance.now()) } if (now !== "rest") tick() }
// Pressed again within a second it's a row: it keeps its fire and burns on, and goes out once, after the last press. Is it as good as out by then (OUT ms after it began to go out), it catches anew, as the first time, but out of its ash.
// Nothing bright may flash more than three times a second in one place (tests/legion-app.d/flashes.mjs counts), and that includes light that hops. So in a row it stays down, as long as the next press may still come at this pace.
// One that does nothing here stays dull a little longer in a row, for the same reason
const AGAIN = 600, ROW = 1000, AGLOW = 900, dulled = {}, finger = {}
// The real button, or a finger on its sign. does: whether it does anything here. hold: after how many ms of holding it does something else.
// even: it burns evenly from the first press on, as in a row. For a key of the keyboard that something bright has just lain over: its own flaring up and going out would be too much light in one place
export const pressed = (name, does = true, hold = 0, even = false) => {
  const busy = is[name] === "held" || is[name] === "down"; if (busy && (!latch[name] || finger[name])) return
  finger[name] = true; lamp[name] = !!latch[name]; if (busy) out[name] = performance.now()
  const now = performance.now(), age = is[name] === "up" ? now - since[name] - (stay[name] || 0) : 1e9, dull = does ? 0 : now - (dulled[name] ?? -1e9) < ROW ? AGAIN : LASTS.none, on = busy || age < OUT && now >= lit[name]
  pace[name] = now - (last[name] ?? -1e9); nth[name] = does && (even || now - (out[name] ?? -1e9) < ROW) ? (nth[name] || 0) + 1 : 0; last[name] = does ? now : -1e9; if (!does) dulled[name] = now
  fed[name] = 0; ash[name] = on ? null : {t: now < lit[name] ? 999 : Math.min(age, 999), had: wasDown[name] || 0}; long[name] = does ? hold : 0; wait[name] = !on && nth[name] ? Math.max(0, (burst[name] ?? -1e9) + 1.25 * ROW - now) : 0; if (!on || !nth[name]) lit[name] = now + wait[name]
  bursts[name] = !nth[name] || now + hold - Math.max(lit[name], (burst[name] ?? -1e9) + ROW) >= ROW
  if (!nth[name] || even && nth[name] === 1) begun[name] = now, reach[name] = 0; else reach[name] = on && hold ? Math.min(1, Math.max(reach[name], wasDown[name] / hold)) : 0
  set(name, does ? "down" : "none"); later[name] = setTimeout(() => set(name, does ? "held" : "rest"), does ? HELD : dull)
}
export const let_go = name => {
  finger[name] = false; if (!is[name] || is[name] === "none" || latch[name]) return
  const ms = wasDown[name] = performance.now() - since[name], bang = long[name] && ms > long[name] && bursts[name]; if (bang) burst[name] = since[name] + long[name]
  stay[name] = !nth[name] || bang || ms > LONG ? 0 : Math.max(GLOW, (pace[name] < ROW ? 1.25 * pace[name] : 0) - ms, lit[name] + AGLOW - performance.now()); out[name] = performance.now() + stay[name] + COOL; set(name, "up"); later[name] = setTimeout(() => set(name, "rest"), LASTS.up + stay[name])
}
// Shift, Ctrl, Alt and Windows stay on without a finger. how: "once" (it waits for the next key) or "held", then it's an ember, or "stays", then a small flame stands on it as well. "" is off, and it goes out
export const on = (name, how) => {
  if ((latch[name] || "") === (how || "")) return
  if (how) lamp[name] = true
  latch[name] = how || ""; if (!how) return finger[name] ? undefined : let_go(name)
  const now = performance.now(), t = now - since[name]; if (is[name] === "down" || is[name] === "held") return tick()
  // the finger has just gone: it burns on as if it hadn't
  if (is[name] === "up" && t - stay[name] < OUT) { clearTimeout(later[name]); is[name] = "held"; since[name] = now - Math.min(wasDown[name] + t, nth[name] ? LONG : 1e9); return tick() }
  pressed(name); finger[name] = false
}
