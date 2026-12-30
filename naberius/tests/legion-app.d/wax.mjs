// The wax that runs and the flames above it, three hours of it without a picture: one drop at a time, nothing hops, nothing is suddenly there, and it comes to an end. wax.mjs FOLDER_OF_UI
import {pathToFileURL} from "node:url"
const U = pathToFileURL(process.argv[2]), {Life} = await import(U + "/room-life.js"), {draw} = await import(U + "/scene.js"), bad = new Map(), want = (what, ok, more = "") => { if (!ok) bad.set(what, [...(bad.get(what) || []), more]) }
const S = 24, HOURS = 3, l = new Life(7, {born: true}), D = l.drips, skull = D.tracks.at(-1), size = () => D.dots.reduce((a, m) => a + m.size, 0), all = [], grown = []
let head = null, runs = false, ended = 0, near = [], known = D.dots.map(m => m.size)
for (let n = 1; n <= HOURS * 3600 * S; n++) {
  D.step(l); const h = D.head
  if (!!D.g !== runs) { runs = !runs; if (runs) { const t = D.last[0]; want("a drop comes too soon after the last one", (n - ended) / S >= (all.length ? 10.9 : 4.9), `${((n - ended) / S).toFixed(1)} s`); want("twice in a row at the same candles", t.i !== all.at(-1)?.i, `group ${t.i}`); all.push(t) } else { ended = n; grown.push([all.at(-1), size()]) } }
  if (h && head && h === head.h) want("the drop hops", Math.abs(h.x - head.x) <= 1 && h.y - head.y >= 0 && h.y - head.y <= 1, `group ${h.i}, from ${head.x},${head.y} to ${h.x},${h.y}`)
  if (h) near = [h.i, h.x, h.y]; head = h && {h, x: h.x, y: h.y}
  D.dots.forEach((m, i) => { if (m.size === known[i]) return; for (const p of [...m.values()].slice(known[i])) want("wax is suddenly there", i === near[0] && Math.abs(p.x - near[1]) <= 2 && Math.abs(p.y - near[2]) <= 5, `group ${i}, ${p.x},${p.y} beside ${near}`); known[i] = m.size })
}
const on = all.map((t, k) => t === skull ? k + 1 : 0).filter(Boolean), of = k => { const m = new Set([...D.dots[8].values()].filter(p => !p.dark).map(p => p.y)); return m.has(k) }
want("nobody sees it on the skull at first", on[0] === 3 || on[0] === 4, `the first is number ${on[0]}`); want("it's on the skull too often or too seldom", on.slice(1).every((k, i) => k - on[i] >= 7 && k - on[i] <= 8), on.join())
want("the skull has wax below its teeth", !of(17) && !of(18), "it would look split"); want("no drop gets to the teeth", of(16))
const straight = [12, 13, 14, 15, 16].map(y => [...D.dots[8].values()].filter(p => !p.dark && p.y === y).map(p => p.x)); want("a straight line runs down the skull", !straight[0].some(x => straight.every(r => r.includes(x))))
const skulls = grown.filter(([t]) => t === skull).length, half = grown[grown.length >> 1][1], end = grown.at(-1)[1]; want("too few drops", all.length > HOURS * 80 && skulls > 20, `${all.length}, ${skulls} on the skull`); want("the wax never comes to an end", end - half <= 12, `${half} points in the middle, ${end} at the end`)
{ const was = size(), g = D.g, w = D.wait; l.held = true; for (let i = 0; i < 90 * S; i++) D.step(l); want("wax runs while the cave holds its breath", size() === was && D.g === g && D.wait === w); l.held = false }
// the flames: point by point, only a hard gust, a wing or his book takes them two at once. felt: the air that really gets to each of them
const m = new Life(11, {born: true}), one = m.air.one.bind(m.air), felt = new Map(); m.air.one = (f, a, ...more) => { felt.set(f, Math.abs(a)); one(f, a, ...more) }; const was = m.air.flames.map(g => g.map(f => [f.high, f.tip])); let steps = 0; for (let n = 0; n < 180 * S; n++) { m.step(); m.air.flames.forEach((g, i) => g.forEach((f, k) => { const [h, t] = was[i][k], a = felt.get(f) || 0; if (n > 48 && !f.spark && !f.out) { if (f.high !== h) steps++; want("a flame hops in calm air", Math.abs(f.high - h) <= (a > .4 ? 2 : 1) && Math.abs(f.tip - t) <= (a > .4 ? 2 : 1), `${i},${k}: ${h},${t} to ${f.high},${f.tip}, air ${a.toFixed(2)}`) } was[i][k] = [f.high, f.tip] })) }
want("the flames stand dead still", steps > 200, `${steps} steps`)
// and when the skull hops, everything on it hops along
const at = hop => { const y = {}; m.s.hop = hop; const st = {start() {}, finish() {}, dot() {}, drawn: k => ({key: k, w: 1, h: 1, ox: 0, oy: 0, data: new Uint8Array(4), more: {heart: [0, 0]}}), part(k) { return this.drawn(k) }, sprite(p, a, b) { if (p.key === "skull" || p.key === "waxes,all,56") y[p.key] = b }}; draw(st, m.state); return y }, low = at(0), high = at(2)
want("the skull hops without its candle", low.skull - high.skull === 2 && low["waxes,all,56"] - high["waxes,all,56"] === 2, JSON.stringify([low, high]))
console.log(bad.size ? "WRONG:\n" + [...bad].map(([k, v]) => `  ${k}: ${v.length} times, ${v.slice(0, 3).join(" | ")}`).join("\n") : `the wax: ${all.length} drops in ${HOURS} hours, ${skulls} of them on the skull, ${end} points of new wax and then no more; the flames move point by point, ${steps} times in three minutes`); process.exit(bad.size ? 1 : 0)
