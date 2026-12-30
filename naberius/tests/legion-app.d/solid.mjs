// His chair is solid: wherever he goes, nothing of him goes through it, he changes from behind it to before it only where nobody sees him, and whoever is in front hides all of what's behind. solid.mjs FOLDER_OF_UI
// Every new scene in which he moves has to pass here. The secret ones are played as well, those that can be without a browser
import {pathToFileURL} from "node:url"
const U = f => import(pathToFileURL(process.argv[2]) + "/" + f), {Life} = await U("room-life.js"), A = await U("about.js"), {draw, build, W, H} = await U("scene.js"), {THINGS, BEHIND, BEFORE, before, stands, meets, ways} = await U("floor.js"), {walker, K, OUT, HALT, pose} = await U("walker.js"), {chair, skull} = await U("chair.js"), {GROUPS} = await U("candles.js"), {palette} = await U("light.js"), bad = [], told = {}, say = w => { const k = w.replace(/-?\d+/g, ""); told[k] = (told[k] || 0) + 1; if (told[k] < 3 && bad.length < 40) bad.push(w) }          // of each kind the first two are enough
// ---- who may touch the chair, and when. Whatever isn't in here walks round it. A new one gets its name and its moment in here, and one has to see its weight and the touch
const MAY = {
  "sits in it": s => s.stands == null && !s.away, "gets up from it, or sits down again: his weight is on its arm": s => s.stands != null && !s.away}
// ---- a stage that shows nothing but knows whose every dot is
// his book counts as long as he has it. Once it lies on the seat it belongs there
const HIS = /^(goer|shelf|figure|sleeved|yoke|arm|front|mid|side|neck|faces|reached|trunk|sleeve|lap|lace|all|lifted|carried|edge(?!.*true$)|vee|tipped|beast|ring|own5s)/, WAX = /^(wax|fl(?!y)|spark\d+,)/, parts = new Map()
const trim = s => { const {w, h, data: d} = s, rows = []; for (let y = 0; y < h; y++) { let a = 0, z = w; while (a < w && !d[(y * w + a) * 4 + 3]) a++; while (z > a && !d[(y * w + z - 1) * 4 + 3]) z--; rows.push([a, z]) } return rows }
class Stage {
  constructor() { this.layers = {}; this.calls = []; this.w = W; this.h = H; this.out = new Uint8Array(W * H * 3); this.g = {}; this.ramp = palette() }
  layer(n, s) { this.layers[n] = s; this.wide = s.w }
  drawn(key, make) { let p = parts.get(key); if (!p) { const s = make(); p = {key, w: s.w, h: s.h, ox: s.ox, oy: s.oy, more: s.more, data: s.data, rows: HIS.test(key) || WAX.test(key) || /^(chair|skull)/.test(key) ? trim(s) : null, trimmed() { return this }}; parts.set(key, p) } return p }
  part(key, make) { return this.drawn(key, make) } needs(key) { return parts.has(key) } start() { this.calls = [] } dot() {} finish() {} texture(w, h, data) { return {w, h, data} }
  sprite(p, x, y, {flip = false, down = false} = {}) { if (p.rows || p.key?.startsWith("own")) this.calls.push([p, Math.round(x), Math.round(y), flip, down]) }
}
const each = ([p, x, y, flip, down], f) => { p.rows ||= trim(p); const X = flip ? x - (p.w - p.ox) : x - p.ox, Y = down ? y - (p.h - p.oy) : y - p.oy; for (let j = 0; j < p.h; j++) { const v = Y + (down ? p.h - 1 - j : j); if (v < 0 || v >= H) continue; const [a, z] = p.rows[j]; for (let i = a; i < z; i++) { const u = X + (flip ? p.w - 1 - i : i); if (u >= 0 && u < W && p.data[(j * p.w + i) * 4 + 3]) f(v * W + u) } } }
// Of one picture: seen, dots of him; both, dots he and the chair have together; wood, of these the ones where the chair is on top; wax, dots of a candle on top of him, by its group; under, dots of a candle that he hides. The same picture isn't counted twice
const known = new Map(), his = new Int32Array(W * H), its = new Int32Array(W * H), top = new Uint8Array(W * H), lit = new Int32Array(W * H); let stamp = 0
function counts(calls) {
  let g = -1; const list = []; for (const c of calls) { const k = c[0].key || ""; if (k.startsWith("wax")) g = Math.floor(+k.split(",")[2] / 7); const w = /^(chair|skull)/.test(k) ? 2 : WAX.test(k) ? (g === 8 ? 2 : 3 + g) : HIS.test(k) || /^spark\d/.test(k) ? 1 : 0; if (w) list.push([w, c]) }
  const name = list.map(([w, [p, x, y, f]]) => (w < 3 ? `${p.key}@${x},${y}${f ? "f" : ""}` : "")).join(";"), was = known.get(name); if (was) return was
  stamp++; const o = {seen: 0, both: 0, wood: 0, wax: {}, under: {}}; for (const [w, c] of list) each(c, i => { if (w === 1) { if (his[i] !== stamp) { his[i] = stamp; o.seen++; const k = lit[i] - 16 * stamp; if (k >= 0) o.under[k] = (o.under[k] || 0) + 1 } } else if (w === 2) its[i] = stamp; else { if (his[i] === stamp) o.wax[w - 3] = (o.wax[w - 3] || 0) + 1; lit[i] = 16 * stamp + w - 3 } top[i] = w }); for (let i = 0; i < W * H; i++) if (his[i] === stamp && its[i] === stamp) { o.both++; if (top[i] === 2) o.wood++ } known.set(name, o); return o
}
let pictures = 0, changes = 0, touched = 0
// One picture after another. who: for the words
function watch(who) {
  let last = null; return (stage, s, n) => {
    pictures++; const g = s.goer || (s.shelf ? {x: -58} : null), at = `${who}, picture ${n}`; if (!g) { const name = Object.keys(MAY).find(k => MAY[k](s)); last = null; if (s.away) return; const o = counts(stage.calls); if (o.both && !name) say(`${at}: he touches the chair, and it isn't on the list of what may`); if (o.wood) say(`${at}: ${o.wood} dots of the chair lie over him, and he ${name}`); touched++; return }
    const o = counts(stage.calls), front = before(g.y), where = `x ${Math.round(g.x)}, y ${Math.round(g.y ?? BEHIND.y)}`; if (front && o.wood) say(`${at}, ${where}: he's before the chair, and ${o.wood} dots of it lie over him`); if (!front && o.wood < o.both) say(`${at}, ${where}: he's behind the chair, and ${o.both - o.wood} dots of him lie over it`)
    for (const i of front ? [2, 3, 4, 5] : [2, 3]) if (o.wax[i] && g.tends !== i) say(`${at}, ${where}: he's before the candles ${i}, and ${o.wax[i]} dots of them lie over him`)
    for (const i of front ? [0, 1, 6, 7] : [0, 1, 4, 5, 6, 7]) if (o.under[i]) say(`${at}, ${where}: he's behind the candles ${i}, and ${o.under[i]} dots of him lie over them`)
    if (last && last.front !== front) { changes++; if (last.both || o.both) say(`${at}, ${where}: he changes sides with ${last.both} and ${o.both} dots of him at the chair`); if (last.seen || o.seen) say(`${at}, ${where}: he changes sides before everybody's eyes`) }
    if (last && o.seen && last.seen && !/called/.test(who)) { if (last.t == null && g.t != null && last.set !== OUT.length) say(`${at}, ${where}: he walks off all at once, nothing of him goes over onto the first foot`); if (last.t != null && g.t == null && g.set !== OUT.length + 1) say(`${at}, ${where}: he stops dead`) }
    if (last && last.front === front && o.seen && last.seen && (Math.abs(last.x - g.x) > 14 || Math.abs((last.y ?? BEHIND.y) - (g.y ?? BEHIND.y)) > 3)) say(`${at}, ${where}: he hops, from ${Math.round(last.x)}, ${last.y}`)
    if (o.seen) { const m = meets(g); if (m.length) say(`${at}, ${where}: he stands in the ${m.join(" and the ")}`) } last = {front, ...o, x: g.x, y: g.y, t: g.t, set: g.set}
  }
}
// ---- the floor plan is the one of the drawings
const extent = (s, ok = () => true) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.data[(y * s.w + x) * 4 + 3] && ok(y - s.oy)) { a = Math.min(a, x - s.ox); b = Math.max(b, x - s.ox); c = Math.min(c, y - s.oy); d = Math.max(d, y - s.oy) } return [a, b, c, d] }
{ const T = n => THINGS.find(t => t.name === n), [a, b, , d] = extent(chair(""), y => y > -10), c = T("chair"); if (a < c.x[0] - 2 || b > c.x[1] + 2 || d - 4 !== c.y[1]) say(`the chair stands on ${[a, b]}, to ${d - 4}, and the plan says ${c.x}, to ${c.y[1]}`); const [e, f, , h] = extent(skull()), k = T("skull"); if (e - 66 < k.x[0] || f - 66 > k.x[1] || h + 3 !== k.y[1]) say("the skull isn't where the plan says")
  for (const {y, size} of [BEHIND, BEFORE]) for (let i = -1; i < 16 + OUT.length + HALT.length; i++) { const [a, b, , d] = extent(walker({size, ...(i < 0 ? {} : i < 16 ? {t: i / 16} : {set: i - 15})}), y => y > -4), p = stands({x: 0, y, size}); if (a < p.x[0] - 3 || b > p.x[1] + 3 || y + d > p.y[1] + 1) say(`his feet take ${[a, b]}, down to ${d}, and the plan says ${p.x}, ${p.y[1] - y}`) } }
// When he sets off or stops, the foot that carries him stays where it is on the floor, however long his steps are, and also when they come towards us
for (const [sx, sy] of [[1, 0], [.9, 0], [1.15, 0], [.75, .15], [.45, .2]]) for (const [foot, from, to] of [["near", 1, OUT.length], ["lead", 1, 2], ["lead", OUT.length - 1, OUT.length], ["lead", OUT.length + 1, OUT.length + HALT.length]]) {
  const at = []; for (let i = from; i <= to; i++) { const p = pose(i, sx, sy), [x, , k] = p[foot]; at.push([x - p.ahead, (p.low || 0) - x * sy * k]) } for (const j of [0, 1]) { const all = at.map(v => v[j]), slid = Math.max(...all) - Math.min(...all); if (slid > 1.3) say(`the ${foot} foot slides ${slid.toFixed(1)} dots ${j ? "towards us" : "to the side"} in the drawings ${from} to ${to}, steps ${sx}, ${sy}`) }
}
// The ways lead round it, from everywhere to everywhere, on both sides
for (const y of [BEHIND.y, BEFORE.y]) for (const x of [-120, -47, 0, 57, 120]) for (const to of [BEHIND.y, BEFORE.y]) for (const x2 of [-120, -47, 0, 57, 120]) for (const side of [undefined, -1, 1]) { let g = {x, y}; for (const {at, to: p} of ways(g, {x: x2, y: to, side})) { if (at) { if (Math.abs(g.x) < 170 || Math.abs(at.x) < 170 || g.x * at.x < 0) say(`from ${x}, ${y} to ${x2}, ${to} he hops in the middle`); g = at; continue } if (p.y !== g.y) say(`from ${x}, ${y} to ${x2}, ${to} he goes through the chair`); for (let i = 0; i <= 40; i++) { const m = meets({...p, x: g.x + (p.x - g.x) * i / 40}); if (m.length) say(`on the way from ${x}, ${y} to ${x2}, ${to} stands the ${m[0]}`) } g = p } if (g.x !== x2 || g.y !== to) say("a way that ends somewhere else") }
// ---- whole rounds, with all the dice can do, and a finger on him now and then
const times = [], took = w => times.push(`${w} ${Math.round(process.uptime())} s`); took("plan"); const stage = new Stage(); build(stage); const seeds = [1, 2, 7, 9]
const round = (seed, {called = () => false, look = () => true, touch = 0, rounds = 1} = {}, who) => { const l = new Life(seed, {born: true}), w = watch(who); let on = true, n = 0; l.run((function* () { yield 1; yield* A.about(l, {rounds, called: () => called(n)}); on = false })(), "show"); for (; on && n < 9000; n++) { l.step(); if (touch && n % touch === 0) { const g = l.s.goer || l.s.shelf; l.touched?.(g ? g.x ?? -58 : 0, (g ? g.y ?? BEHIND.y : 0) - 95) } if (!look(n, l)) continue; draw(stage, l.state); w(stage, l.s, n) } return n }
const sides = new Set(); for (const seed of seeds) { const was = changes; round(seed, {rounds: seed > 6 ? 2 : 1, touch: seed % 2 ? 0 : 37, look: (n, l) => { const g = l.s.goer; if (g && before(g.y)) sides.add(g.x < -124 ? -1 : g.x > 124 ? 1 : 0); return true }}, `round ${seed}`); if (changes === was) say(`round ${seed}: he never came before his chair`) } if (sides.size < 3) say("he only comes from one side")
took("rounds")
// ---- called back from anywhere: he's gone from where he was and sits, and nothing of it goes through the chair either
let calls = 0; for (const seed of [2, 7]) { const ups = []; round(seed, {look: (n, l) => { if (l.s.goer && n % 31 === 0) ups.push(n); return false }}); for (const at of ups) { calls++; round(seed, {called: n => n >= at, look: n => n >= at - 1}, `round ${seed}, called at ${at}`) } }
took("called")
// ---- the secret ones. In the first of them only a shadow on the wall walks, and it's painted by the graphics chip: he sits
let secret = 0; globalThis.Shell = {clock: () => 0, feel() {}, tell() {}, sound() {}, hush() {}, tune() {}}
for (const name of ["02", "03", "04", "05"]) {
  const {Below} = await U(`rare/${name}.js`), l = new Life(3, {born: true}); build(stage); for (let i = 0; i < 60; i++) l.step(); const b = new Below({stage, life: l, ear: {says() {}, empties() {}}}, {seed: 5}), a = l.run(b.play(), "show"); if (name !== "03") for (const _ of b.makes()); let last = null
  for (let n = 1; !a.over && n < 1600; n++) { l.step(); b.step?.(n); if (name === "03" && !l.s.away && n < 700) continue; stage.calls = []; if (name === "03") draw(stage, l.state); else b.paint(n); const o = counts(stage.calls); secret++; if (o.wood && o.wood < o.both) say(`secret ${name}, picture ${n}: of ${o.both} dots he has at the chair ${o.wood} are behind it, and the others before it`); if (last && last.both && o.both && !last.wood !== !o.wood) say(`secret ${name}, picture ${n}: he changes sides at the chair`); last = o }
}
took("secret"); if (bad.length) { console.log("solid:", bad.join("\n  ")); process.exit(1) } console.log(`the chair is solid: ${pictures} pictures, ${changes} times from one side of it to the other, 0 and 0 dots of him at it, called ${calls} times; ${secret} pictures of the secret ones`); if (process.env.TIMES) console.log(times.join(", "))
