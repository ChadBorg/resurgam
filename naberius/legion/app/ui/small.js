// Small things out of points for the big screen: signs, seals, flames, the candle that shows where one is. One dot for each point, shown five times as large.
import {SIGN} from "./kinds.js"
import {MARKS} from "./marks.js"
import {FIRE, CANDLE} from "./light.js"
import {unit} from "./wall.js"
export const BONE = "#efe3cf", LOW = "#5f536b"
const shown = (c, w, h) => { c.style.width = w * unit() + "px"; c.style.height = h * unit() + "px" }
export const canvas = (w, h, cls = "") => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.className = "pt " + cls; shown(c, w, h); c.setAttribute("aria-hidden", "true"); return c }
export const resize = root => { for (const c of root.querySelectorAll("canvas.pt")) shown(c, c.width, c.height) }
const rows = (c, r, key) => { const g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height); r.forEach((q, y) => [...q].forEach((k, x) => { if (key[k]) { g.fillStyle = key[k]; g.fillRect(x, y, 1, 1) } })); return c }
export const sign = name => { const c = canvas(11, 11, "sign"); c.dataset.sign = name; return c }
export const tint = (c, colour, ink = BONE, dim = "#8d7f9c", name = c.dataset.sign) => { const key = name + colour + ink; if (c.dataset.tint === key) return c; c.dataset.tint = key; c.dataset.sign = name; return rows(c, SIGN[name] || SIGN.other, {"#": ink, "-": dim, "+": colour}) }
export const seal = head => { const b = MARKS[head].blocks; const c = canvas(Math.max(...b.map(r => r.length)), b.length, "seal"); c.dataset.head = head; return c }
export const ink = (c, on, colour) => rows(c, MARKS[c.dataset.head].blocks, {"#": on ? colour : LOW, "+": on ? BONE : "#3f3549"})
// A drop of wax: this one is marked
export const drop = colour => rows(canvas(5, 5, "drop"), [".##..", "#++#.", "#+##.", "####.", ".##.."], {"#": colour, "+": "#ffe9e4"})
// A flame: five colours from its edge to its heart. from: whose colour, or an ordinary one
const SHAPES = [["...1...", "...1...", "..12...", "..22...", "..232..", ".2333..", ".23432.", ".13431.", "..131.."], ["....1..", "...12..", "...22..", "..221..", "..232..", ".2343..", ".23432.", ".13431.", "..131.."], ["..1....", "..11...", "..22...", "..232..", ".1332..", ".2343..", ".23432.", ".13431.", "..131.."], ["...1...", "...11..", "..121..", "..222..", "..2332.", ".23432.", ".23432.", ".13431.", "..131.."]]
const tones = from => { const t = from ? FIRE[from].tones : CANDLE; return {1: "#" + t[1], 2: "#" + t[2], 3: "#" + t[3], 4: "#" + t[4]} }
export const flame = () => canvas(7, 9, "flame"), burn = (c, i, from) => rows(c, SHAPES[i % 4], tones(from))
// His candles have a sister up here: red wax, its foot on the joint of the wall
const WAX = [".abba..", ".bccd..", ".bccd..", ".bcdd..", ".bccd..", ".bcdd..", ".bccd..", "abccdd.", "bbccddd"]
export const candle = () => canvas(7, 19, "candle"), light = (c, i, from) => rows(c, [...SHAPES[i % 4], "...k...", ...WAX], {...tones(from), k: "#1b1016", a: "#ff9a55", b: "#f2693a", c: "#d43a30", d: "#8f1c2c"})
export const line = head => FIRE[head]?.line || BONE
