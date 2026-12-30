// Nothing bright flashes more than three times a second in one place: that can hurt people. Here for the signs of the buttons, however fast they're pressed. flashes.mjs FOLDER_OF_UI
// The real key.js with a clock of its own: every sign is pressed 1 to 10 times a second, and looked at every 16 ms. A flash is once up and once down, by more than a fifth of the brightest there is
import {pathToFileURL} from "node:url"
const ui = process.argv[2], show = process.argv[3]; let now = 0, id = 0; const due = new Map()
globalThis.setTimeout = (f, ms) => { due.set(++id, [now + ms, f]); return id }; globalThis.clearTimeout = i => due.delete(i); Object.defineProperty(globalThis, "performance", {value: {now: () => now}, configurable: true})
const until = t => { for (;;) { const n = [...due].filter(([, [at]]) => at <= t).sort((a, b) => a[1][0] - b[1][0] || a[0] - b[0])[0]; if (!n) break; due.delete(n[0]); now = n[1][0]; n[1][1]() } now = t }
const all = [], fake = tag => ({tag, style: {setProperty() {}}, dataset: {}, children: [], append(...k) { this.children.push(...k) }, setAttribute(k, v) { if (k.startsWith("data-")) this.dataset[k.slice(5)] = v }, addEventListener() {}, getContext() { return {putImageData: d => { this.seen = d }} }})
globalThis.ImageData = class { constructor(d, w, h) { Object.assign(this, {d, w, h}) } }; globalThis.document = {createElement: fake, createTextNode: t => t, querySelectorAll: () => all}
const {key, pressed, let_go, burns} = await import(pathToFileURL(ui + "/key.js"))
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, LIN = Array.from({length: 256}, (_, i) => lin(i))
const bright = c => { if (c.seen.light != null) return c.seen.light; const {d} = c.seen; let s = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) s += .2126 * LIN[d[i]] + .7152 * LIN[d[i + 1]] + .0722 * LIN[d[i + 2]]; return c.seen.light = s }
// how often it goes up and down again by more than a fifth, at most in any one second
const flashes = v => { const by = .2 * Math.max(...v.map(q => q[1])), turns = []; let far = v[0][1], way = 0; for (const [t, b] of v) { if (way >= 0 ? b > far : b < far) far = b; if (Math.abs(b - far) > by) { way = b > far ? 1 : -1; turns.push([t, way]); far = b } } return Math.max(0, ...turns.map(([t]) => turns.filter(q => q[0] >= t && q[0] < t + 1000).length)) / 2 }
const most = {}; let runs = 0
for (const [name, press = name] of [..."a b x y start select l1 r1 l2 r2 l3 r3 ls rs".split(" ").map(n => [n]), ["dpad", "up"], ["dpad", "left"]]) {
  const e = key(name); all.splice(0, all.length, e)
  for (const fire of ["thor"]) for (const [does, hold] of [[true, 0], [true, 500], [false, 0]]) for (const many of [1, 2.9, 3.2, 5, 10]) for (const part of [.3, .8]) {
    burns(fire); const from = now, v = []; let next = 0, up = 1e9
    for (let t = 0; t < 3600; t += 16) { while (next <= t || up <= t) { if (up <= next) { until(from + up); let_go(press); up = 1e9 } else if (next < 2400) { until(from + next); pressed(press, does, hold); up = next + part * 1000 / many; next += 1000 / many } else next = 1e9 } until(from + t); v.push([t, bright(e.children[0])]) }
    const n = flashes(v); runs++; const kind = does ? hold ? "held for a purpose" : "pressed" : "does nothing"; if (n > (most[kind]?.[0] ?? -1)) most[kind] = [n, name, press, fire, `${many} times a second`, `${Math.round(part * 100)} % down`]
    if (show === `${press},${many},${part},${hold}` && fire === "thor" && does) console.log(v.map(q => q[1].toFixed(1)).join(" ")); until(from + 5000)
  }
}
const all3 = Object.entries(most), ok = all3.every(([, w]) => w[0] <= 3); console.log(`${ok ? "" : "WRONG: "}${runs} ways of pressing. At most so many flashes in a second: ${all3.map(([k, w]) => `${k} ${w[0]} (${w.slice(1).join(", ")})`).join("; ")}${ok ? ": all right" : ". Three is the most there may be"}`); process.exit(ok ? 0 : 1)
