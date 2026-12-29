// Small things out of points for the big screen: signs, seals, flames. Each is a canvas with one dot for each point, shown five times as large.
import {SIGN} from "./kinds.js"
import {MARKS} from "./marks.js"
import {FIRE, CANDLE} from "./light.js"
import {unit} from "./wall.js"
export const BONE = "#efe3cf", LOW = "#6d6079", canvas = (w, h, cls = "") => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.className = "pt " + cls; c.style.width = w * unit() + "px"; c.style.height = h * unit() + "px"; c.setAttribute("aria-hidden", "true"); return c }
const rows = (c, r, key) => { const g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height); r.forEach((q, y) => [...q].forEach((k, x) => { if (key[k]) { g.fillStyle = key[k]; g.fillRect(x, y, 1, 1) } })); return c }
export const sign = name => { const c = canvas(11, 11, "sign"); c.dataset.sign = name; return c }
export const tint = (c, colour, ink = BONE, dim = "#8d7f9c", name = c.dataset.sign) => { const key = name + colour + ink; if (c.dataset.tint === key) return c; c.dataset.tint = key; c.dataset.sign = name; return rows(c, SIGN[name] || SIGN.other, {"#": ink, "-": dim, "+": colour}) }
export const seal = head => { const b = MARKS[head].blocks; const c = canvas(Math.max(...b.map(r => r.length)), b.length, "seal"); c.dataset.head = head; return c }
export const ink = (c, on, colour) => rows(c, MARKS[c.dataset.head].blocks, {"#": on ? colour : LOW, "+": on ? BONE : "#4a3f55"})
// A flame: five colours from its edge to its heart. from: whose colour, or an ordinary one
const SHAPES = [["...1...", "...1...", "..12...", "..22...", "..232..", ".2333..", ".23432.", ".13431.", "..131.."], ["....1..", "...12..", "...22..", "..221..", "..232..", ".2343..", ".23432.", ".13431.", "..131.."], ["..1....", "..11...", "..22...", "..232..", ".1332..", ".2343..", ".23432.", ".13431.", "..131.."], ["...1...", "...11..", "..121..", "..222..", "..2332.", ".23432.", ".23432.", ".13431.", "..131.."]]
export const flame = () => canvas(7, 9, "flame"), burn = (c, i, from) => { const t = from ? FIRE[from].tones : CANDLE; return rows(c, SHAPES[i % 4], {1: "#" + t[1], 2: "#" + t[2], 3: "#" + t[3], 4: "#" + t[4]}) }
export const line = head => FIRE[head]?.line || BONE
