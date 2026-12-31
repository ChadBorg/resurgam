// "Patch notes" in the settings: what each version brought, the newest on top, the way games write it. The words stand in patch-notes.js.
// A version's number is cut into the wall, a thin line leads over to its day. The newest lies open, the others are folded: A or a tap opens them, and folds them again.
// Each course of the wall has room for two lines. What has no room in one line goes on in the next: nothing is ever cut off, however narrow the page is.
import {el, fill} from "./dom.js"
import {Main} from "./main.js"
import {NOTES} from "./patch-notes.js"
import {canvas, stamp, shine} from "./small.js"
import {lights, greets} from "./wakes.js"
import {again} from "./pages.js"
import {called, from} from "./fresh.js"
// The groups in their order, and what hangs beside each: an egg that breaks open, a claw on the whetstone, a cut that has been sewn up
export const GROUPS = {New: "hatched", Better: "whetted", Fixed: "sewn"}
export const patches = (text = NOTES) => text.trim().split(/\n\n+/).map(b => {
  const [head, ...l] = b.split("\n"), [number, date] = head.split(/\s+/), all = new Map(); let g = null; for (const x of l) if (x.startsWith("- ")) g?.push(x.slice(2)); else all.set(x, g = [])
  return {number, date, groups: Object.keys(GROUPS).filter(k => all.get(k)?.length).map(name => ({name, notes: all.get(name)}))}
})
// The words in lines, each as wide as there's room. Only a word that is longer than a whole line is cut
export const wraps = (words, room, wide) => {
  const out = []; let l = ""; for (let w of words.split(" ")) { if (l && wide(l + " " + w) > room) { out.push(l); l = "" } l = l ? l + " " + w : w; while (l.length > 1 && !l.includes(" ") && wide(l) > room) { let k = l.length - 1; while (k > 1 && wide(l.slice(0, k)) > room) k--; out.push(l.slice(0, k)); l = l.slice(k) } } return l ? [...out, l] : out
}
// The rows of the page. A version is one, and if it's open its words follow, two lines to a row. Before a group's name there's always one line free, wherever in a row that falls, and one before the next version. If that doesn't fill the last row, the first line stays free as well.
// k, of: which line of its point it is, and how many it has: they stand closer to each other than to the next point. n: which name or point a row begins with, j: the how manieth row it is that begins with that, so the place is found again when the lines break elsewhere
export const flat = (list, open, room, wide) => list.flatMap(v => {
  const rows = [{v, n: 0, j: 0}], l = []; if (!open.has(v.number)) return rows; let n = 0
  for (const {name: g, notes} of v.groups) { if (l.length) l.push(null); l.push({head: g, t: g, g, n: ++n}); for (const t of notes) { n++; l.push(...wraps(t, room, wide).map((t, k, all) => ({t, g, n, k, of: all.length}))) } }
  l.push(null); if (l.length % 2) l.unshift(null)
  for (let i = 0; i < l.length; i += 2) { const lines = [l[i], l[i + 1]], n = (lines[0] || lines[1]).n, was = rows.at(-1); rows.push({v, n, j: was.n === n ? was.j + 1 : 0, g: (lines[1] || lines[0]).g, lines}) } return rows
})
// ---- what's cut into the stone
// The numbers as claws would cut them: broad in the middle of a stroke, and out to a point
const CUT = {
  0: ["...##....", ".######..", "####.###.", "###...###", "###...###", "###...###", "###...###", "###...###", "###...###", "###...###", "###...###", "###...###", ".###.###.", "..#####..", "...##...."],
  1: ["...##.", ".####.", "#####.", "##.##.", "...##.", "..###.", "..###.", "..###.", "..###.", "..###.", "..###.", "..###.", "...##.", "...##.", "....#."],
  2: ["..#####..", ".#######.", "###..####", "##....###", "#.....###", "......###", ".....###.", "....####.", "...####..", "..####...", ".####....", ".###....#", "#########", "########.", "...####.."],
  3: ["..#####..", ".#######.", "###..####", "#.....###", "......###", ".....###.", "...####..", "...#####.", ".....####", "......###", "......###", "......###", "##..####.", ".######..", "..###...."],
  4: ["....##...", "...##....", "...##....", "..###....", "..##..#..", ".###.##..", ".##..###.", "###..###.", "#########", "#########", "..######.", ".....###.", ".....###.", "......##.", "......#.."],
  5: [".#######.", "########.", "###......", "###......", "###......", "#######..", "########.", "##...####", "......###", "......###", "......###", "#.....###", "##..####.", ".######..", "...##...."],
  6: ["......##.", "....###..", "..####...", ".####....", ".###.....", "###......", "###.###..", "########.", "####.####", "###...###", "###...###", "###...###", ".###.###.", "..#####..", "....#...."],
  7: [".########", "#########", "########.", "#....###.", ".....###.", "....###..", "....###..", "...###...", "...###...", "..###....", "..###....", "..###....", "..##.....", "..##.....", "..#......"],
  8: ["...###...", ".#######.", "###..####", "###...###", "####..##.", ".######..", "..#####..", ".########", "###..####", "##....###", "##....###", "###...###", "####.###.", ".######..", "...##...."],
  9: ["....#....", "..#####..", ".###.###.", "###...###", "###...###", "###...###", "####.####", ".########", "..###.###", "......###", ".....###.", "....####.", "...####..", "..###....", ".##......"],
  ".": ["", "", "", "", "", "", "", "", "", "", "", ".#.", "###", "###", ".#."]}
const HIGH = 15, wideOf = r => Math.max(...r.map(q => q.length))
// shade in the cut above and left of a stroke, its ground, the side that catches the light; and the lip outside. Folded: dry stone dust lies in it. Open: blood stands in it. By how near the candle is
const DRY = [["#3a3136", "#6d6064", "#857779", "#1d1a23"], ["#4a3f42", "#8b7b78", "#ab9a92", "#2a2530"], ["#8a6448", "#e6c69a", "#fff0d2", "#5f3a28"]], WET = [["#4a0c16", "#a81c2a", "#c0303a", "#1d1a23"], ["#560e1a", "#c02432", "#dc4642", "#2a2530"], ["#8a1822", "#e23c34", "#ff7a58", "#5f3a28"]]
export function numeral(text, open) {
  const all = [...text].map(k => CUT[k] || CUT["."]), w = all.reduce((n, r) => n + wideOf(r) + 2, -2), c = canvas(w + 2, HIGH + 2, "cut"), on = new Set(); let x0 = 0
  for (const r of all) { r.forEach((q, y) => [...q].forEach((k, x) => { if (k === "#") on.add((y + 1) * 256 + x + x0 + 1) })); x0 += wideOf(r) + 2 }
  const at = (x, y) => on.has(y * 256 + x); c.paints = lit => stamp(c, `cut ${text}${open}${lit}`, g => {
    const [shade, ground, side, lip] = (open ? WET : DRY)[lit]; for (let y = 0; y < HIGH + 2; y++) for (let x = 0; x < w + 2; x++) { const k = at(x, y) ? !at(x, y - 1) ? shade : !at(x, y + 1) || !at(x + 1, y) ? side : ground : at(x, y - 1) || at(x - 1, y) ? lip : at(x + 1, y) || at(x, y + 1) ? "#030204" : ""; if (k) { g.fillStyle = k; g.fillRect(x, y, 1, 1) } }
  }); return c
}
// What stands before each point: one of his fangs, pale, broad at the root and bent to its point
const FANG = ["##+.", "###+", ".##+", "..#+", "...#"], BONE = [["#b3a48f", "#75675c"], ["#d3c3a8", "#8c7a69"], ["#fff3dc", "#d09a68"]]
const bullet = () => { const c = canvas(4, 5, "bullet"); c.paints = lit => stamp(c, "bullet" + lit, g => FANG.forEach((r, y) => [...r].forEach((k, x) => { if (k !== ".") { g.fillStyle = BONE[lit]["#+".indexOf(k)]; g.fillRect(x, y, 1, 1) } }))); return c }
// Everything of a row that is painted goes with the light as one. s: the picture of a group. It wakes with the first line of its group the candle gets to and stays awake as long as it goes on in there, and the light itself it only has on its own line
const both = (l, s, inside) => ({s, goes(lit) { for (const c of l) shine(c, lit); if (s) lights(s, lit < 2 && inside() ? 3 : lit) }})
const FONT = "500 16px Chakra", pen = document.createElement?.("canvas").getContext?.("2d"), wide = w => { pen.font = FONT; return pen.measureText(w).width }
// How wide the picture beside a group and the fang before a point are, with the gaps behind them, and what a row keeps free at its ends: in points, as in app.css
const LEFT = 23 + 4, BEFORE = 8, ENDS = 7
Object.assign(Main.prototype, {
  // What is open and where one was stays as long as the app is open
  patchPage(way = ["Settings"]) {
    const M = this, list = patches(), K = M.patched ||= {open: new Set([list[0].number]), at: null}; let all = [], laid = "", put = "", dropped = null
    const lays = () => { const w = M.list.w || 280, room = (w - LEFT - BEFORE - ENDS) * M.u - 4, key = [room | 0, [...K.open], !!document.fonts?.check?.(FONT)].join(); if (key === laid) return false; const x = laid && all[M.list.i]; laid = key; all = flat(list, K.open, room, wide); if (x && M.page === P) M.list.i = find(x); return true }
    // Its width is another one, or its letters have come: the light goes along with the words it stood on, and they stay in sight
    const anew = () => { lays(); if (M.page !== P || put === laid) return; put = laid; const L = M.list; M.refresh(); L.jump(L.near()); L.fill(true); M.place() }
    const find = x => { let best = 0; all.forEach((r, i) => { if (r.v.number === x.v.number && (r.n < x.n || r.n === x.n && r.j <= x.j)) best = i }); return best }
    // Is the candle in the group this row belongs to
    const within = x => { const h = !M.list.quiet && all[M.list.i]; return !!h?.lines && h.v === x.v && h.g === x.g }, heads = (f = () => true) => [...M.list.rows].sort((a, b) => a[0] - b[0]).filter(([i, r]) => r.sign?.s && all[i] && f(i, all[i])).map(([, r]) => r.sign.s)
    // Those of a version that has just been opened answer one after the other
    const greet = v => { const L = M.list, top = Math.round(L.goal / L.tall); greets(heads((i, x) => x.v === v && i >= top && i < top + L.see)) }
    const day = v => { const s = M.st?.version, d = s && called(s.number) === v.number && s.date || v.date, y = d.slice(0, 4); return from(d) + (+y === new Date().getFullYear() ? "" : ", " + y) }
    const turns = i => {
      const v = all[i].v, L = M.list, is = K.open.has(v.number), h = all.findIndex(r => r.v === v); if (is) K.open.delete(v.number); else { K.open.add(v.number); dropped = {v, t: performance.now()} }
      L.i = h; laid = ""; lays(); put = laid; K.at = all[h]; const many = all.filter(r => r.v === v).length, top = Math.round(L.goal / L.tall), most = Math.max(0, all.length - L.see); L.goal = Math.max(0, Math.min(most, h < top ? h : many >= L.see ? h : Math.max(top, h + many - L.see))) * L.tall; M.refresh(); M.glide(); edge(L.goal); if (!is) greet(v)
    }
    // It goes on below: the last line sinks into the dark at the edge
    const edge = at => { const L = M.list, sinks = M.sinks ||= el("div", {class: "sinks"}); if (sinks.parentNode !== M.mid) M.mid.append(sinks); sinks.classList.toggle("on", M.page === P && at + (L.see + .5) * L.tall < all.length * L.tall) }
    const P = {tool: "gear", under: true, wide: true, count: () => (lays(), all.length), item: () => null, now: i => !all[i]?.lines, title: () => ({name: "Patch notes", way, right: M.st?.version?.number ? `This is ${called(M.st.version.number)}` : ""}),
      where: () => (lays(), put = laid, K.at ? find(K.at) : 0), moved(i) { if (all[i]) K.at = all[i]; edge(M.list.goal) }, placed: () => edge(M.list.scroll), leaves: () => M.sinks?.remove(), awake: () => M.list.quiet ? null : heads((i, x) => within(x))[0],
      // Its lines are as wide as the letters say. Should somebody be here before the letters are, they're laid anew once those have come
      comes() { document.fonts?.load?.(FONT).then(anew, () => {}); setTimeout(() => { if (M.page === P && all[M.list.i]) greet(all[M.list.i].v) }, 60) },
      sized: anew,
      draw(r, i) {
        const x = all[i]; r.key = ""; r.word = r.nail = null; if (!x) return; const open = K.open.has(x.v.number); r.classList.add("patch", "plain"); r.classList.toggle("ver", !x.lines); r.classList.toggle("drops", !!x.lines && dropped?.v === x.v && performance.now() - dropped.t < 250)
        if (!x.lines) { const c = numeral(x.v.number, open); r.sign = both([c]); return fill(r, el("div", {class: "number", role: "img", "aria-label": x.v.number}, c), el("i", {class: "rule"}), el("b", {class: "day"}, day(x.v)), el("i", {class: open ? "folds open" : "folds"})) }
        const head = x.lines.find(l => l?.head), s = head && again(r.sign?.s ? {sign: r.sign.s} : r, GROUPS[head.head]), fangs = x.lines.map(l => l?.k === 0 && bullet()); r.sign = both(fangs.filter(Boolean), s, () => within(x)); if (head) r.classList.remove("plain")
        fill(r, el("span", {class: head && !x.lines[0] ? "icon wide low" : "icon wide"}, s), el("div", {class: "notes"}, x.lines.map((l, i) => !l ? el("div", {class: "note"}) : l.head ? el("div", {class: "group"}, el("b", {}, l.t)) : el("div", {class: "note keep" + (l.of < 2 ? "" : l.k ? l.k === l.of - 1 ? " up" : "" : " down")}, fangs[i], el("b", {}, l.t)))))
      },
      keys: i => [all[i] && ["a", K.open.has(all[i].v.number) ? "Close" : "Open"], ["b", "Back"]].filter(Boolean),
      // From version to version. A line of the one before stays in sight above it
      jump(i, d) { const h = all.map((r, k) => r.lines ? -1 : k).filter(k => k >= 0), to = d > 0 ? h.find(k => k > i) ?? all.length - 1 : h.findLast(k => k < i) ?? 0; M.list.goal = Math.max(0, Math.min(all.length - M.list.see, to - 1)) * M.list.tall; return to }, word: i => all[i]?.v.number,
      // A finger that only wanted to read or to push the page folds nothing: with it only the number does. The button does it from every line
      press(b, i) { if (b === "a" && all[i] && (!all[i].lines || !M.touched)) return turns(i); if (b === "b") M.back() }}
    return P
  }
})
