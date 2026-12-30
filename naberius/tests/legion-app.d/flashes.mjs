// Nothing bright flashes more than three times a second in one place: that can hurt people. Here for the signs of the buttons and for what hangs at the right of the list, however fast they're pressed. flashes.mjs FOLDER_OF_UI
// The real key.js with a clock of its own, looked at 60 times a second. A flash is once up and once down. Counted for the whole sign (by more than a fifth of the brightest there is),
// and for every window of 5 by 5 dots, slid by one dot (by more than a tenth of white): a sign can stay as bright as it is and still flicker, when it hops with every press
import {pathToFileURL} from "node:url"
const ui = process.argv[2]; let now = 0, id = 0; const due = new Map()
globalThis.setTimeout = (f, ms) => { due.set(++id, [now + ms, f]); return id }; globalThis.clearTimeout = i => due.delete(i); Object.defineProperty(globalThis, "performance", {value: {now: () => now}, configurable: true})
const until = t => { for (;;) { const n = [...due].filter(([, [at]]) => at <= t).sort((a, b) => a[1][0] - b[1][0] || a[0] - b[0])[0]; if (!n) break; due.delete(n[0]); now = n[1][0]; n[1][1]() } now = t }
const all = [], fake = tag => ({tag, style: {setProperty() {}}, dataset: {}, children: [], append(...k) { this.children.push(...k) }, setAttribute(k, v) { if (k.startsWith("data-")) this.dataset[k.slice(5)] = v }, addEventListener() {}, getContext() { return {putImageData: d => { this.seen = d }} }})
globalThis.ImageData = class { constructor(d, w, h) { Object.assign(this, {d, w, h}) } }; globalThis.document = {createElement: fake, createTextNode: t => t, querySelectorAll: () => all}
const {key, pressed, let_go, burns, watch, on} = await import(pathToFileURL(ui + "/key.js")), LIN = Array.from({length: 256}, (_, v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
// how bright: the whole sign first, then each window
const seen = s => {
  if (s.bright) return s.bright; const {d, w, h} = s, W = w + 1, S = new Float64Array(W * (h + 1)), o = s.bright = new Float32Array(1 + (w - 4) * (h - 4))
  for (let y = 0; y < h; y++) for (let x = 0, r = 0; x < w; x++) { const i = 4 * (y * w + x); if (d[i + 3]) r += .2126 * LIN[d[i]] + .7152 * LIN[d[i + 1]] + .0722 * LIN[d[i + 2]]; S[(y + 1) * W + x + 1] = S[y * W + x + 1] + r }
  for (let y = 0; y < h - 4; y++) for (let x = 0; x < w - 4; x++) o[1 + y * (w - 4) + x] = (S[(y + 5) * W + x + 5] - S[y * W + x + 5] - S[(y + 5) * W + x] + S[y * W + x]) / 25; o[0] = S[S.length - 1]; return o
}
// how often one of them goes up and down again, at most in any one second
const most = v => { let top = 0; for (let i = 0; i < v[0][1].length; i++) { const by = i ? .1 : .2 * Math.max(...v.map(q => q[1][0])), turns = []; let far = v[0][1][i], way = 0; for (const [t, o] of v) { const b = o[i]; if (way >= 0 ? b > far : b < far) far = b; if (Math.abs(b - far) > by) { way = b > far ? 1 : -1; turns.push(t); far = b } } for (let j = 0, k = 0; j < turns.length; j++) { while (turns[j] - turns[k] >= 1000) k++; top = Math.max(top, (j - k + 1) / 2) } } return top }
let seed = 1, ways = 0, left = 0; const rnd = () => (seed = Math.imul(seed, 1103515245) + 12345 & 0x7fffffff) / 2147483648, worst = {}
// presses: [when, for how long]
// turns: what the keyboard says after each press, for the keys that stay on
function look(e, press, does, hold, presses, kind, how, turns) {
  const from = now, ev = presses.flatMap(([t, d]) => [[t, 1], [t + d, 0]]), v = [], rest = e.children[0].seen.d.join(), end = ev[ev.length - 1][0] + 700
  for (let t = 0; t < end; t += 1000 / 60) { while (ev.length && ev[0][0] <= t) { const [w, down] = ev.shift(); until(from + w); if (down) pressed(press, does, hold); else { let_go(press); if (turns) { turns.push(turns.shift()); on(press, turns[0]) } } } until(from + t); v.push([t, seen(e.children[0].seen)]) }
  const n = most(v); ways++; if (n > (worst[kind]?.[0] ?? -1)) worst[kind] = [n, press, how]; if (turns) on(press, ""); until(from + end + 5000); if (e.children[0].seen.d.join() !== rest) left++
}
// The same for one single brightness, by more than a fifth of the most there is
const flashes = v => { const by = .2 * Math.max(...v.map(q => q[1])), turns = []; let far = v[0][1], way = 0; for (const [t, b] of v) { if (way >= 0 ? b > far : b < far) far = b; if (Math.abs(b - far) > by) { way = b > far ? 1 : -1; turns.push([t, way]); far = b } } return Math.max(0, ...turns.map(([t]) => turns.filter(q => q[0] >= t && q[0] < t + 1000).length)) / 2 }
// The right side of the list, the real still.js: rows with bright and dark pictures, texts, folders and plain signs by turns, pressed one by one up to 20 times a second or held, and pictures that are there at once or late.
// Beside it the simple way, every row hangs up its own: that has to flash, or this looks past it. Whoever goes row by row has the picture as soon as with that; whoever stops after a rush a fifth of a second later at most
{ const plain = document.createElement; class Node { constructor(tag) { Object.assign(this, {tag, children: [], className: "", hidden: false, style: {setProperty() {}}}) } append(k) { k = typeof k === "object" ? k : {text: k}; k.remove?.(); k.up = this; this.children.push(k) } replaceChildren() { for (const k of this.children) k.up = null; this.children = [] } remove() { if (this.up) { this.up.children.splice(this.up.children.indexOf(this), 1); this.up = null } } setAttribute() {} addEventListener() {} get firstChild() { return this.children[0] || null } get isConnected() { let e = this; while (e.up) e = e.up; return !!e.root } get classList() { return {contains: c => this.className.split(" ").includes(c)} } }
  document.createElement = tag => new Node(tag); const {Still} = await import(pathToFileURL(ui + "/still.js")), {el, fill} = await import(pathToFileURL(ui + "/dom.js"))
  class Simple { constructor(side) { this.side = side } lay(k) { fill(this.side, k || []) } into(view, ...k) { if (view.isConnected && k.length) fill(view, k) } }
  const lit = (light, row) => Object.assign(el("i"), {light, row}), ROWS = {pictures: ["bright", "dark"], "pictures and folders": ["bright", "folder"], "pictures and texts": ["bright", "text"], "pictures and signs": ["bright", "sign"], everything: ["bright", "folder", "dark", "text", "bright", "sign", "wrong", "dark", "bright"]}
  const run = (Way, kinds, gap, load, held) => {
    const side = new Node("aside"), way = new Way(side), from = now, seen = [], n = Math.max(2, Math.round(2400 / gap)); side.root = true; let row = 0, wait = 0, late = 0, worst = 0
    const view = i => { const kind = kinds[i % kinds.length], v = el("div", {class: "view"}), later = (ms, f) => setTimeout(f, ms); if (kind === "bright" || kind === "dark") later(load, () => way.into(v, lit(kind === "bright" ? 1 : .05, i))); else if (kind === "folder") later(180 + load, () => { if (row === i) way.into(v, lit(.6, i)) }); else { v.append(lit(.1, i)); if (kind === "text") { v.soon = true; later(load, () => way.into(v, lit(.5, i))) } if (kind === "wrong") { v.soon = true; later(load, () => way.into(v)) } } return v }
    const go = i => way.lay([view(i), el("h2", {}, `row ${i}`)]), press = (i, quick) => { row = i; clearTimeout(wait); if (quick) wait = setTimeout(() => go(i), 140); else go(i) }
    go(0); until(from + 1500); const begin = now; let next = 1, there = null
    for (let t = 0; t < n * gap + 2500; t += 8) { while (next <= n && next * gap <= t) { until(begin + next * gap); press(next, held && next > 1); next++ } until(begin + t); const v = side.children.filter(c => c.className === "view" && !c.hidden), k = v[0]?.children || []; if (v.length !== 1) late = "not one view"
      seen.push([t, k.reduce((s, c) => s + c.light, 0)]); if (t >= n * gap && k.length && k[0].row !== n) worst = t - n * gap; if (t >= n * gap && there === null && k[0]?.row === n && (kinds[n % kinds.length] !== "text" || k[0].light === .5)) there = t - n * gap }
    const w = side.children.at(-1)?.children[0]?.text; until(now + 3000); return {flashes: flashes(seen), there, worst, wrong: late || (w !== `row ${n}` && `beside it stands ${w}`) || (there === null && "the last one never came")}
  }
  const bad = [], top = [0], old = [0]; let slower = 0, stays = 0
  for (const [name, kinds] of Object.entries(ROWS)) for (const load of [0, 30, 90, 160, 230, 300, 600]) for (const [gap, held] of [[1000], [345], [250], [167], [120], [100], [50], [33, true], [100, true], [145, true], [160, true]]) {
    const how = `${name}, ${held ? "held, " : ""}${(1000 / gap).toFixed(1)} rows a second, loaded in ${load} ms`, a = run(Still, kinds, gap, load, held), b = run(Simple, kinds, gap, load, held); ways++
    if (a.flashes > top[0]) top.splice(0, 9, a.flashes, how); if (b.flashes > old[0]) old.splice(0, 9, b.flashes, how); slower = Math.max(slower, a.there - b.there)
    if (a.wrong) bad.push(`${how}: ${a.wrong}`); if (a.there > b.there + (gap >= 1000 ? 8 : 178) + (kinds[Math.max(2, Math.round(2400 / gap)) % kinds.length] === "wrong" ? Math.min(load, 240) : 0)) bad.push(`${how}: there after ${a.there} ms, the simple way after ${b.there}`); if (a.worst > (held ? 140 : 0) + 420) bad.push(`${how}: the old one hangs beside another name for ${a.worst} ms`); stays = Math.max(stays, a.worst) }
  worst["at the right of the list"] = top; console.log(`at the right of the list at most ${top.join(" (")}), the simple way ${old.join(" (")}); after a rush at most ${slower} ms later than that, and the old one is gone after ${stays} ms at the latest`)
  if (old[0] <= 3) bad.push("the simple way doesn't flash, so this test sees nothing"); if (bad.length) { console.log("WRONG: " + bad.slice(0, 8).join("\n  ") + `\n  ${bad.length} in all`); process.exit(1) } document.createElement = plain }
// The keys of the keyboard are the same signs, but nobody has them on the page: they come to whoever watches
const cell = {children: [{seen: null}]}; let mine = ""; const mind = n => { mine = n; burns("thor"); pressed(n); let_go(n); until(now + 5000) }; watch(m => { const p = m.get(mine); if (p) cell.children[0].seen = {w: p.w, h: p.h, d: new Uint8ClampedArray(p.d.buffer)} }); const TYPED = [..."acdefghijklmnopqrstuvwxyz0123456789@#$%&-+()/*\"':;!?=_\\[]{}<>^~`|,.", "f1", "f4", "f12", ..."esc tab ctrl alt signs abc shift back enter win android away".split(" ")].map(k => "k:" + k)
for (const press of [..."a b x y start select l1 r1 l2 r2 l3 r3 ls rs up left right down".split(" "), ...TYPED]) {
  const typed = press[1] === ":", e = typed ? cell : key(/up|left|right|down/.test(press) ? "dpad" : press); all.splice(0, all.length, ...(typed ? [] : [e])); if (typed) mind(press)
  // only these three may be held for a purpose: with the others the ring or the bones would burst too brightly
  const kinds = typed ? [["typed", true, 0]] : [["pressed", true, 0], ["does nothing", false, 0], ...(/^(start|l3|r3)$/.test(press) ? [["held for a purpose", true, 500]] : [])]
  for (const [kind, does, hold] of kinds) {
    for (const many of typed ? "ewm@".includes(press[2]) ? [2, 3.2, 10] : [2] : [.8, 1.2, 2, 3.2, 6, 10]) for (const part of typed ? [.5] : [.3, .8]) { burns("thor"); look(e, press, does, hold, Array.from({length: Math.max(3, 2 * many)}, (_, i) => [i * 1000 / many, part * 1000 / many]), kind, `${many} times a second, ${part * 100} % down`) }
    // and without any rhythm, like a thumb
    for (let k = 0; k < (typed ? 0 : 8); k++) { burns(["thor", "box", "go"][k % 3]); const p = []; for (let t = 0; t < 4000;) { const d = 40 + (k % 2 ? 860 : 140) * rnd() ** 2; p.push([t, d]); t += d + 30 + 1170 * rnd() ** 2 } look(e, press, does, hold, p, kind, "at " + p.map(q => Math.round(q[0])).join(" ")) }
  }
}
// Ctrl and its like: a tap and it waits for the next key, a second and it stays, a third and it's off, however fast; and left on for ten seconds
for (const press of ["k:shift", "k:ctrl", "k:win"]) { mind(press); for (const many of [.3, 1.2, 2, 3.2]) for (const turns of [["", "once", "stays"], ["", "once"], ["", "stays"]]) look(cell, press, true, 0, Array.from({length: Math.max(3, 3 * many)}, (_, i) => [i * 1000 / many, Math.min(400 / many, 120)]), "stays on", `${many} times a second`, [...turns]) }
const got = Object.entries(worst), ok = got.every(([, w]) => w[0] <= 3); if (left) console.log(`WRONG: ${left} times something was left over when it was out`)
console.log(`${ok ? "" : "WRONG: "}${ways} ways of pressing. At most so many flashes in a second: ${got.map(([k, w]) => `${k} ${w[0]} (${w.slice(1).join(", ")})`).join("; ")}${ok ? ": all right" : ". Three is the most there may be"}`); process.exit(ok && !left ? 0 : 1)
