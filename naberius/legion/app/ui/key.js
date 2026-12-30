// The one place where a button of the controller gets its sign: how it looks, how large it is, and what it does when the real one goes down. Nobody else draws one.
// name: a b x y start select l1 r1 l2 r2 l3 r3 (a stick pressed) ls rs (a stick moved) dpad. Two that do the same stand in one: "b r2".
// What it's doing is in data-is, for app.css or whoever paints it:  rest  down (just pressed)  held (still down after a while)  up (just let go)  none (pressed, but it does nothing here)
import {el} from "./dom.js"
const SAYS = {start: "Start", select: "Select", l2: "LT", r2: "RT", l1: "LB", r1: "RB", ls: "Left stick", rs: "Right stick", dpad: "D-pad"}, HELD = 350, GONE = 180, is = {}, later = {}
// had: the same sign from before. A row that is written anew while its button is down keeps it, and what it's doing goes on
export const key = (name, had) => { const e = had || el("span", {class: "key", "data-b": name}, name.split(" ").map(n => SAYS[n] || n.toUpperCase()).join(" or ")); e.dataset.is = name.split(" ").map(n => is[n]).find(Boolean) || "rest"; return e }
const set = (name, now) => { clearTimeout(later[name]); if (now === "rest") delete is[name]; else is[name] = now; for (const e of document.querySelectorAll(".key")) if (e.dataset.b.split(" ").includes(name)) e.dataset.is = now }
// The real button, or a finger on its sign. does: whether it does anything here
export const pressed = (name, does = true) => { if (is[name] === "held" || is[name] === "down") return; set(name, does ? "down" : "none"); later[name] = setTimeout(() => set(name, does ? "held" : "rest"), does ? HELD : GONE) }
export const let_go = name => { if (!is[name] || is[name] === "none") return; set(name, "up"); later[name] = setTimeout(() => set(name, "rest"), GONE) }
