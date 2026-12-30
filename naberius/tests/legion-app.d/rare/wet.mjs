// Wax runs down his candles and stays there (drip.js). It's laid in dots, right after the picture of its group, so whatever moves a group, covers it or puts snow on it has to take them along.
// (A drop that one of them lets fall by itself is two points wide and isn't meant.) Every rare one from beginning to end, and what it leaves behind, without a browser: node wet.mjs UI [NAME]
import {pathToFileURL} from "node:url"
const U = pathToFileURL(process.argv[2]), {Life} = await import(U + "/room-life.js"), {draw, W, H} = await import(U + "/scene.js"), {MAT} = await import(U + "/paint.js"), {SETS} = await import(U + "/rare/dice.js"), only = process.argv[3]; let bad = 0
globalThis.Shell = {clock: () => 0, feel() {}, tell() {}, sound() {}, hush() {}, tune() {}, log(s) { console.log("  log: " + s) }}
for (const name of Object.values(SETS).flatMap(s => s.names).filter(n => !only || n === only).sort()) {
  const {Below} = await import(`${U}/rare/${name}.js`), life = new Life(5, {born: true}), D = life.drips, wrong = new Map(); let n = 0, seen = 0, moved = 0, left = null, key = ""
  for (let i = 0; i < 2 * 3600 * 24; i++) D.step(life)          // two hours of it have run already
  const none = k => ({key: k, w: 1, h: 1, ox: 0, oy: 0, u: 0, v: 0, data: new Uint8Array(4), more: {heart: [0, 0]}}), wants = (what, more) => { if (!wrong.has(what)) wrong.set(what, []); wrong.get(what).push(`moment ${n}${more}`) }, over = () => { if (left?.length) wants("wax stays away", `, ${left.length} dots of ${key}`); left = null }, home = new Map()
  const st = Object.assign(Object.create({start() {}, push() {}, finish() { over() }, drawn(k) { return none(k) }, part(k) { return none(k) }, whole(f) { f() },
    sprite(p, x, y) { over(); if (!p.key?.startsWith("wax")) return; x = Math.round(x); y = Math.round(y); const i = p.key.split(",")[2] / 7; key = p.key; left = [...D.of(i)].map(([a, b]) => `${x + a},${y + b}`); if (!home.has(i)) home.set(i, x + "," + y); if (home.get(i) !== x + "," + y) moved++ },
    dot(x, y, m, lift, w = 1) { if (m !== MAT.cwax || w > 1) return; seen++; const at = left ? left.indexOf(`${Math.round(x)},${Math.round(y)}`) : -1; if (at < 0) wants(left ? "wax hangs in the air" : "wax isn't laid right after its candles", `, ${Math.round(x)},${Math.round(y)}`); else left.splice(at, 1) }}), {wide: W, w: W, h: H, layers: Object.fromEntries(["far", "mid", "rock", "near"].map(k => [k, {w: W, h: H, data: new Uint8Array(W * H * 4)}])), ramp: null, raw: null, g: {}, out: new Uint8Array(W * H * 3), parts: new Map(), soon: new Map()})
  draw(st, life.state); st.finish(); const cave = {stage: st, life, ear: {says() {}, empties() {}, moment() {}}, n: 0}, b = new Below(cave, {seed: 5}); if (b.glass) b.glass = {scene(f, s, {lights} = {}) { if (lights) { st.start(); f(st, s) } }, pass() {}, drops() {}}          // of what is done with a graphics chip only the picture of the cave counts here
  for (const _ of b.makes?.() || []); home.clear(); draw(st, life.state); st.finish(); seen = 0
  const a = life.run(b.play(), "show"); let trace = null; for (let more = 0; more < 200 && n < 1300;) { life.step(); cave.n = ++n; b.step?.(n); if (a.over) { trace ||= b.leaves?.() || {paint: (s, t, d) => d(s, t)}; more++; trace.paint(st, life.state, draw) } else b.paint(n) }
  if (!a.over) wants("it doesn't come to an end", ""); if (seen < n) wants("there's hardly any wax to be seen", `, ${seen} dots`); if (wrong.size) bad = 1
  console.log(wrong.size ? `WRONG ${name}:\n` + [...wrong].map(([k, v]) => `  ${k}: ${v.length} times, ${v.slice(0, 3).join(" | ")}`).join("\n") : `ok    ${name}: what has run down stays on its candles, ${n} moments, in ${moved} pictures of a group it had moved`)
}
process.exit(bad)
