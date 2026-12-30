// Small things out of points for the big screen: signs and seals cut into the stone, the candle that shows where one is, a drop of wax.
// One dot of the canvas for each point, shown five times as large.
import {SIGN} from "./kinds.js"
import {MARKS} from "./marks.js"
import {HIS} from "./his.js"
import {KEPT, LIGHTS} from "./kept.js"
import {paint, pair} from "./bones.js"
import {FIRE, CANDLE} from "./light.js"
import {unit, LIT} from "./wall.js"
import {slip} from "./dom.js"
export const BONE = "#efe3cf"
const shown = (c, w, h) => { c.style.width = w * unit() + "px"; c.style.height = h * unit() + "px" }
export const canvas = (w, h, cls = "") => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.className = "pt " + cls; shown(c, w, h); c.setAttribute("aria-hidden", "true"); return c }
export const resize = root => { for (const c of root.querySelectorAll("canvas.pt")) shown(c, c.width, c.height) }
const rows = (c, r, key, dx = 0, dy = 0) => { const g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height); r.forEach((q, y) => [...q].forEach((k, x) => { if (key[k]) { g.fillStyle = key[k]; g.fillRect(x + dx, y + dy, 1, 1) } })); return c }
export const line = head => FIRE[head]?.line || BONE
// Whatever goes wrong in drawing a sign stays with that sign, told once: its line can still be used, and the list goes on being filled. then: what it does instead
const told = new Set()
export const safely = (f, then = c => c) => (c, ...a) => { try { return f(c, ...a) } catch (e) { const k = `${c?.dataset?.sign} ${e?.message}`; if (!told.has(k)) { told.add(k); slip(e) } return then(c, ...a) } }
const tone = (head, n) => "#" + (LIT[head] || LIT[""])[n]
// A groove in the wall: above and left of each line the stone throws its shadow into it, below and right its lip catches a little light.
// Where the candle stands its light comes from the left: three points of bone, then the colour. lit: 0 dark, 1 beside the light, 2 in it
// Whatever is drawn often is worked out once and then only stamped
const cuts = new Map(), keep = (name, c) => { const k = document.createElement("canvas"); k.width = c.width; k.height = c.height; k.getContext("2d").drawImage(c, 0, 0); cuts.set(name, k) }
export const stamp = (c, name, paint) => { const g = c.getContext("2d"), was = cuts.get(name); g.clearRect(0, 0, c.width, c.height); if (was) g.drawImage(was, 0, 0); else { paint(g); keep(name, c) } return c }
function carve(c, r, key, {lit = 0, head = "", name = ""} = {}) {
  if (cuts.has(name)) return stamp(c, name); const g = c.getContext("2d"), at = (x, y) => { const k = r[y]?.[x]; return k && key[k] ? k : "" }, w = Math.max(...r.map(q => q.length)), dot = (x, y, k) => { g.fillStyle = k; g.fillRect(x + 1, y + 1, 1, 1) }, lip = lit > 1 ? tone(head, 3) : lit ? "#2a2530" : "#1d1a23"
  g.clearRect(0, 0, c.width, c.height)
  for (let y = -1; y <= r.length; y++) for (let x = -1; x <= w; x++) { const k = at(x, y); if (k) dot(x, y, lit > 1 && x < 3 && k !== "-" ? BONE : key[k]); else if (at(x + 1, y) || at(x, y + 1)) dot(x, y, "#030204"); else if (at(x - 1, y) || at(x, y - 1)) dot(x, y, lip) }
  keep(name, c); return c
}
const cut = (w, h, cls) => { const c = canvas(w + 2, h + 2, cls); c.style.margin = `${-unit()}px`; return c }
// What broke: the same sign, cracked right through, and its right half has slipped by one point. No point of it is lost, so it can still be told what it was
const broken = (S, k, way = [1, 0, -1, 0, 1, 1, 0, -1]) => { const r = S[k], w = Math.max(...r.map(q => q.length)), out = Array.from({length: r.length + 1}, () => Array(w + 1).fill(".")); r.forEach((q, y) => { const at = (w >> 1) + way[y % 8]; [...q].forEach((c, x) => { const s = +(x > at); if (c !== ".") out[y + s][x + s] = c }) }); return out.map(q => q.join("")) }
for (const k of Object.keys(SIGN)) SIGN[k + "/"] = broken(SIGN, k)
SIGN.apply = SIGN.Downloads; SIGN.more = SIGN.other          // the same drawings beside a line that isn't a file: there they answer, in a list of files they stand still
for (const k of ["twice", "helm"]) for (const l of ["", "+"]) HIS[`${k}/${l}`] = broken(HIS, k + l, [1, 0, -1, -1, 0, 1, 1, 0]).slice(0, 19)
// The buttons of the controller, laid of bones as in the lowest row. letters: A and B past each other, B in front where they're the other way round. house: Home, and it's lit while it's held for him
// The same house line for line, but lit: its lines glow, and what's alight stands in its door. While it catches fire, as in the lowest row, one can't tell for a moment that it's a house
const hearth = (far = 6.3, high = 2, black = 0) => { const p = paint("home"), d = new Uint8ClampedArray(p.d.buffer.slice(0)); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const i = 4 * (y * p.w + x), v = d[i], door = (x === 10 || x === 11) && y <= 15 && y > 15 - high; if (!d[i + 3] || !door && Math.hypot(x - 11, y - 12) > far) continue; const c = door ? black ? [168, 58, 34] : [255, 201, 128] : v > 0x90 ? [236, 88, 50] : v > 0x40 ? [122, 28, 20] : v > 0x18 ? [44, 14, 8] : [18, 6, 4]; for (let k = 0; k < 3; k++) d[i + k] = c[k] } return {...p, d: new Uint32Array(d.buffer)} }
const BONY = {letters: () => pair(1), "letters-": () => pair(0), house: () => hearth(), "house-": () => paint("home")}
export const large = name => !!HIS[name] || !!BONY[name], known = name => large(name) || !!KEPT[name] || !!SIGN[name]
// A chest stands on the same dot whether it's open or shut: its canvas is as high as the open one, and the page only counts the shut one
const HIGH = 16, WIDE = 13, chest = () => { const c = canvas(WIDE + 2, HIGH + 2, "sign"), u = unit(); c.style.margin = `${-(HIGH - 11) * u}px ${-u}px ${-u}px`; return c }
const keeps = (c, lit) => stamp(c, "kept " + c.dataset.sign + lit, g => { const n = c.dataset.sign, r = lit > 1 && KEPT[n + "+"] || KEPT[n], y0 = HIGH - r.length + 1, x0 = 1 + (WIDE - r[0].length >> 1), all = f => r.forEach((l, y) => [...l].forEach((k, x) => { if (k !== ".") f(x + x0, y + y0, k) })), T = LIGHTS[lit]
  g.fillStyle = "#060406"; all((x, y) => { for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) g.fillRect(x + i, y + j, 1, 1) }); all((x, y, k) => { g.fillStyle = "#" + T[k]; g.fillRect(x, y, 1, 1) }) })
// The sign of a kind of file or of a tool. head: whose colour it has, "" for gold
export const sign = (name, head = "") => { if (!known(name) && known(name.replace(/-$/, ""))) name = name.replace(/-$/, ""); const own = large(name), k = own || SIGN[name] ? name : "other", c = own ? cut(...LARGE, "sign") : KEPT[k] ? chest() : cut(SIGN[k][0].length, SIGN[k].length, "sign"); c.dataset.sign = k; c.dataset.head = HOT[head] ? head : ""; return shine(c, 0) }
// The same sign in its other state, for a setting switched on or off. However fast somebody switches, it changes twice in a second at most: nothing bright may flash
export const turned = (c, name) => { if (!large(name)) return; c.goal = name; const w = c.since ? c.since + 450 - performance.now() : 0; if (w <= 0) turns(c); else c.late ||= setTimeout(turns, w, c) }
const turns = c => { clearTimeout(c.late); c.late = 0; if (c.dataset.sign === c.goal) return; const lit = c.lit ?? Math.max(0, c.wakes?.goal ?? 1); c.dataset.sign = c.goal; c.since = performance.now(); c.lit = null; shine(c, lit) }
export const shine = safely((c, lit) => { if (!c || c.lit === lit) return c; c.lit = lit; if (c.paints) return c.paints(lit); const h = c.dataset.head; if (HIS[c.dataset.sign]) return drawn(c, lit); if (KEPT[c.dataset.sign]) return keeps(c, Math.min(lit, 2)); if (BONY[c.dataset.sign]) return bony(c, lit, null, c.dataset.sign); lit = Math.min(lit, 2); return hewn(c, SIGN[c.dataset.sign], lit, c.dataset.sign + h + lit) })
const between = (a, b, k) => "#" + [1, 3, 5].map(i => { const v = parseInt(a.slice(i, i + 2), 16); return Math.round(v + (parseInt(b.slice(i, i + 2), 16) - v) * k).toString(16).padStart(2, "0") }).join("")
// A small one, cut into the stone: its lines have the colours of the light it stands in
const hewn = (c, r, lit, name, warm = 0) => { const h = c.dataset.head, all = [{"#": "#71665f", "-": "#3a323b", "+": h ? tone(h, 3) : "#7a5a26"}, {"#": "#978a7e", "-": "#4a404b", "+": h ? tone(h, 4) : "#a87c34"}, {"#": h ? HOT[h] : "#e0a850", "-": h ? tone(h, 4) : "#8a5f2c", "+": h ? line(h) : "#ffd772"}]; return carve(c, r, warm ? Object.fromEntries(Object.keys(all[1]).map(k => [k, between(all[1][k], all[2][k], warm)])) : all[lit], {lit, head: h, name}) }
// What he does himself is drawn in many tones, not cut in. Beside the candle it gets lighter, and where the candle stands warm. With a + behind its name: a drawing of its own for there, and for 3: the page it leads to is open
const LARGE = [22, 19], TONES = {k: "08070b", 1: "17151e", 2: "252231", 3: "3a3648", 4: "6f6884", 5: "857b96", 6: "b7abc2", 7: "ece2ea", a: "1b1719", b: "2d2528", c: "4a3f3d", d: "75655b", e: "a3917f", o: "38101a", r: "5c0f1a", R: "a81c2a", Q: "f0503f", q: "ffc09a", E: "7d3f2c", g: "5f4420", G: "a87c34", H: "e8bd62", w: "3e3338", x: "8b7f74", y: "c9bca6", m: "57585f", n: "3d3d43"}
const GLOW = [[.84, .84, .84], [.95, .94, .93], [1.3, 1.13, .98], [.95, .94, .93]], glows = m => Object.fromEntries(Object.entries(TONES).map(([k, v]) => [k, `rgb(${m.map((f, i) => Math.min(255, Math.round(parseInt(v.slice(2 * i, 2 * i + 2), 16) * f)))})`])), NEAR = GLOW.map(glows)
const dots = (g, r, tones) => { const at = (x, y) => tones[r[y]?.[x]]; for (let y = -1; y <= LARGE[1]; y++) for (let x = -1; x <= LARGE[0]; x++) { const on = at(x, y); if (!on && !at(x - 1, y) && !at(x + 1, y) && !at(x, y - 1) && !at(x, y + 1)) continue; g.fillStyle = on || "#030204"; g.fillRect(x + 1, y + 1, 1, 1) } }
const drawn = (c, lit) => stamp(c, "his " + c.dataset.sign + lit, g => dots(g, lit > 1 && HIS[c.dataset.sign + "+"] || HIS[c.dataset.sign], NEAR[lit]))
// A drawing between two of them (moves.js). warm: how far the candle's light has got from the one at rest, 0, to that of lit, 1. Of what's laid of bones it says how far A and B are, or how the fire stands in the house: {pair}, {hearth}. even: the small ones and those of bones get dark in steps, too, instead of all at once
export const tinted = safely((c, name, rows, warm, lit, even) => BONY[c.dataset.sign] ? laid(c, name, rows(), even ? GLOW[1].map((v, i) => v + (GLOW[2][i] - v) * warm) : warm > .5 ? 2 : 1) : !HIS[c.dataset.sign] ? hewn(c, rows(), !even && warm > .5 ? 2 : 1, c.dataset.sign + c.dataset.head + " " + name, even ? warm : 0) : stamp(c, `${c.dataset.sign} ${name}`, g => dots(g, rows(), glows(GLOW[1].map((v, i) => v + (GLOW[lit][i] - v) * warm)))), (c, name, rows, warm, lit) => { c.lit = null; return shine(c, lit) })
const bony = (c, lit, p, name) => stamp(c, "bones " + name + lit, g => { p ||= BONY[c.dataset.sign](); const o = new ImageData(new Uint8ClampedArray(p.d.buffer.slice(0)), p.w, p.h); for (let i = 0; i < o.data.length; i++) if (i % 4 < 3) o.data[i] = Math.min(255, o.data[i] * (GLOW[lit] || lit)[i % 4]); g.putImageData(o, Math.round((c.width - p.w) / 2), Math.round((c.height - p.h) / 2)) })
const laid = (c, name, {pair: p, hearth: h}, lit) => bony(c, lit, p != null ? pair(p) : h ? hearth(...h) : null, c.dataset.sign + name)
const HOT = {box: "#e0665c", go: "#74aef0", thor: "#5fd09a"}
// The seal of a device. how: "off", "" for there, "open" for the one whose files these are, "lit" where the candle stands
export const seal = (head, how = "") => { const b = MARKS[head].blocks, c = cut(Math.max(...b.map(r => r.length)), b.length, "seal"); c.dataset.head = head; return ink(c, how) }
export const ink = (c, how) => { if (c.how === how) return c; c.how = how; const h = c.dataset.head; return carve(c, MARKS[h].blocks, {off: {"#": "#3a3342", "+": "#2a2530"}, "": {"#": "#6a5e74", "+": "#4a4152"}, open: {"#": tone(h, 4), "+": BONE}, lit: {"#": HOT[h], "+": BONE}}[how], {lit: how === "lit" ? 2 : 0, head: h, name: "seal" + h + how}) }
// A drop of wax: this one is marked
export const drop = colour => rows(canvas(5, 5, "drop"), [".##..", "#++#.", "#+##.", "####.", ".##.."], {"#": colour, "+": "#ffe9e4"})
// The candle: red wax, a sister of his, its foot on the joint of the wall: one side of the rim higher, runs, dark towards the foot, and it stands in its own wax with a dark line under it. The flame is a drop, nearly all of it bright
const SHAPES = [["...1...", "...2...", "...3...", "..232..", "..343..", ".23432.", ".24442.", ".24442.", "..343.."],
  ["....1..", "....2..", "...32..", "..233..", "..344..", ".24442.", ".24442.", ".24443.", "..343.."],
  ["..1....", "..2....", "..23...", "..332..", "..443..", ".24442.", ".24442.", ".34442.", "..343.."],
  ["...1...", "..2....", "..23...", "..232..", "..343..", ".23442.", ".24442.", ".24442.", "..343.."],
  ["...1...", "...2...", "...2...", "..23...", "..232..", "..343..", "..444..", ".24442.", "..343.."],
  [".......", ".......", ".......", ".......", ".1...1.", ".22.22.", ".23332.", "2344432", ".24442."],
  ["1......", ".1.....", ".22....", "..32...", "..243..", "..2443.", ".24442.", ".24442.", "..343.."],
  ["......1", ".....1.", "....22.", "...23..", "..342..", ".3442..", ".24442.", ".24442.", "..343.."],
  [".......", ".......", "...1...", "..232..", ".23432.", ".24442.", ".24442.", ".24442.", "..343.."],
  [".......", ".......", ".......", "...2...", "..232..", ".23432.", ".34443.", ".34443.", "..343.."]]      // four that dance; going down it's drawn out, going up it ducks; carried to the right, to the left; and two on the way down to where it ducks, each lower
export const DOWN = 4, UP = 5, RIGHT = 6, LEFT = 7
const LOWER = 8, LOW = 9
// Nothing hops: from one drawing to another it goes over the ones between them, one each time it's painted. VIA: which one comes before it, seen from where it stands
const VIA = {[UP]: LOW, [LOW]: LOWER, [LOWER]: 0, [RIGHT]: 2, [LEFT]: 1}
const step = (was, want) => { if (was == null || was === want) return want; let next = want; while (VIA[next] != null) { if (VIA[next] === was) return next; next = VIA[next] } if (VIA[was] != null) return VIA[was]; for (next = want; VIA[VIA[next]] != null;) next = VIA[next]; return next }
// How it looks while it's carried so many points up or down in one go: the faster up, the lower it ducks
export const carried = dy => dy > 0 ? DOWN : dy < -30 ? UP : dy < -10 ? LOW : LOWER
// Which of them when, one for each beat: it stands, and only now and then it leans, gets a little broader, and stands again. A real flame in calm air does no more
const DANCE = [0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 0, 0, 0, 0, 3, 1, 0, 0, 0, 0, 0, 0, 2, 0]
// The candle has come to a stop on a row. Its flame hasn't yet: coming down it sinks into itself, coming up it's drawn out, then it swings back past its middle and stands. [until so many milliseconds, which drawing], after going down and after going up
const SETTLES = {1: [[35, LOWER], [80, LOW], [120, LOWER], [180, 3], [300, 1], [430, 2]], [-1]: [[90, DOWN], [180, 1], [300, 2], [430, 3]]}
// way: 1 down, -1 up. paint draws the flame anew each time it changes. Whoever goes on meanwhile forgets what this gives
export const lands = (way, paint) => { const l = {way, at: performance.now()}; for (const [t] of SETTLES[way]) setTimeout(() => paint(l), t + 5); return l }
export const stands = (n, l) => { const t = l ? performance.now() - l.at : 1e9; return l && SETTLES[l.way].find(([k]) => t < k)?.[1] || DANCE[n % DANCE.length] }
// How much lighter or darker the wall gets with it. null: nothing changes with this beat
export const sways = n => { const f = DANCE[n % DANCE.length]; return f === DANCE[(n - 1) % DANCE.length] ? null : [0, .12, -.1, -.18][f] }
const WAX = ["..v.k....", "..wvvwv..", "..vwvuv..", "..uvuut..", "..uvutr..", "..tvtrq..", "..rttrq..", ".uutrquu.", "rttuttttq", "zzzzzzzzz"], COLD = {w: "#5c2c2e", v: "#4f2529", u: "#45202a", t: "#3a1a20", r: "#2b131a", q: "#1d0c12", z: "#0c0407"}, HOT_WAX = {w: "#ffa75e", v: "#f26a3c", u: "#d6382f", t: "#b51d30", r: "#8a1428", q: "#5e0d1d", z: "#0c0407"}, tones = from => { const t = from ? FIRE[from].tones : CANDLE; return {1: "#" + t[1], 2: "#" + t[2], 3: "#" + t[3], 4: "#" + t[4]} }
export const candle = () => canvas(9, 24, "candle")
// On its way to a row of another colour its fire isn't swapped. Once the wick is across the joint between the two the foot of the flame has the new colour, then its tip, and the light on the stone last. far: how many points are still to go, 0: it stands. Gives the colours of [foot, tip, light]
export const dyes = (c, want, far) => {
  const d = c.dye ||= [want, want, want]; far = Math.abs(far); if (far >= 11) { d[2] = d[1]; d[1] = d[0] } else { d[0] = want; if (far < 6.5) d[1] = want; if (far < 4) d[2] = want } return d
}
const half = SHAPES.map(s => { const top = s.findIndex(r => /[1-4]/.test(r)); return top + (s.length - top >> 1) })
// tip: whose colour its upper half has, if it's another one
export const burn = (c, i, from, tip = from) => {
  i = c.shape = step(c.shape, i); const two = tip !== from, name = "fire" + i + from + (two ? " " + tip : ""); if (c.now === name) return c; c.now = name; if (cuts.has(name)) return stamp(c, name)
  const t = tones(tip); rows(c, [...SHAPES[i].map((r, y) => "." + (two && y < half[i] ? r.replace(/[1-4]/g, k => +k + 4) : r)), ...WAX], {...tones(from), 5: t[1], 6: t[2], 7: t[3], 8: t[4], k: "#1b1016", ...HOT_WAX}, 0, 5); keep(name, c); return c
}
// Out: the wax is cold, a thread of smoke comes off the wick. ember: 0 to 3, how much it glows while somebody blows on it
export function smoke(c, n, ember = 0) {
  c.now = ""; c.shape = c.dye = null; rows(c, WAX, {...COLD, k: "#4a3f48"}, 0, 14); const g = c.getContext("2d"), dot = (x, y, k) => { g.fillStyle = k; g.fillRect(x, y, 1, 1) }
  for (let k = 0; k < 12; k++) { const x = 4 + Math.round((.3 + k * .13) * Math.sin(k * .62 - n * .7)), thin = k > 7 && (k + n) % 3 === 0; if (!thin) dot(x, 13 - k - (ember ? 1 : 0), k < 4 ? "#5a525e" : k < 8 ? "#3f3945" : "#2a2630") }
  if (ember) { dot(4, 14, ["", "#8e2a12", "#e0581a", "#ffa033"][ember]); if (ember > 1) dot(4, 13, ["", "", "#7a1d08", "#e0581a"][ember]) } return c
}
// The same sign, large, hewn into the wall at the right: three points deep and wide, dark in the ground, its lower lip a little lighter
export function relief(name, head = "") {
  const r = SIGN[name] || SIGN.other, c = canvas(35, 35, "relief"), g = c.getContext("2d"), at = (x, y) => { const k = r[Math.floor(y / 3)]?.[Math.floor(x / 3)]; return x < 0 || y < 0 || k === "." ? "" : k || "" }
  for (let y = -1; y < 34; y++) for (let x = -1; x < 34; x++) { const k = at(x, y); g.fillStyle = k ? !at(x, y - 1) || !at(x - 1, y) ? "#020103" : k === "+" ? tone(head, 1) : k === "-" ? "#0b090e" : "#060508" : at(x, y - 1) || at(x - 1, y) ? "#2f2936" : at(x + 1, y) || at(x, y + 1) ? "#131017" : "#0000"; g.fillRect(x + 1, y + 1, 1, 1) }
  return c
}
// A copy on its way: a cord in the last joint, burnt as far as the copy is
export function fuse() {
  const c = canvas(10, 5, "fuse"), g = c.getContext("2d"); let was = ""; c.hidden = true
  c.burn = (part, head, again) => { const off = part < 0, n = Math.round(part * (c.width - 3)), now = off ? "" : n + head; if (now === was && !again) return; was = now; c.hidden = off; if (off) return; g.clearRect(0, 0, c.width, 5); const dot = (x, y, k) => { g.fillStyle = k; g.fillRect(x, y, 1, 1) }
    for (let x = 0; x < c.width; x++) { if (x < n) { dot(x, 3, x > n - 9 ? tone(head, 4) : x > n - 26 ? tone(head, 3) : tone(head, 2)); if (x % 7 === 3 && x < n - 6) dot(x, 4, "#17141b") } else { dot(x, 3, x % 4 ? "#4a4152" : "#2a2530"); if (x % 4 === 2) dot(x, 4, "#2a2530") } }
    const k = FIRE[head] ? FIRE[head].tones : CANDLE; dot(n, 3, "#" + k[4]); dot(n + 1, 3, "#" + k[3]); dot(n, 2, "#" + k[3]); dot(n, 4, "#" + k[2]); dot(n - 1, 2, "#" + k[2]); dot(n + (n % 2 ? 1 : -1), 1, "#" + k[2]); if (n % 3 === 0) dot(n + 2, 0, "#" + k[1]) }
  return c
}
