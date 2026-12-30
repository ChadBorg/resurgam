// What he does when nobody asks anything of him: that it comes, but not too often and never at the wrong time, and that he drops it at once when somebody wants him. quirks.mjs FOLDER_OF_UI
import {pen} from "./pen.mjs"
import {pathToFileURL} from "node:url"
const U = pathToFileURL(process.argv[2]), bad = [], T = {now: 0}, S = 24; let store = {}, tried = 0, painted = 0, shares = ""
const el = () => ({style: {}, addEventListener() {}, removeEventListener() {}, replaceChildren() {}, append() {}, classList: {toggle() {}, add() {}, remove() {}}, getBoundingClientRect: () => ({left: 0, top: 0, width: 1240, height: 1080}), getContext: pen, querySelector: () => null, setAttribute() {}, dataset: {}})
Object.assign(globalThis, {document: {createElement: el, addEventListener() {}, removeEventListener() {}, hidden: true}, addEventListener() {}, removeEventListener() {}, innerWidth: 1240, innerHeight: 1080, devicePixelRatio: 1, sessionStorage: {getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v }}})
const {Cave} = await import(U + "/below.js"), {draw} = await import(U + "/scene.js"), {QUIRKS} = await import(U + "/quirks.js"), {FIRST, LATER, HABITS, APART} = await import(U + "/pace.js"); const stub = {w: 1, h: 1, ox: 0, oy: 0, data: new Uint8Array(4), more: {heart: [0, 0], drop: () => [0, 0]}}; Cave.prototype.setUp = function () { this.stage = {kept: new Map(), needs(k) { return this.kept.get(k) }, lets() { this.kept.clear() }, over() {}, start() {}, drawn(k) { this.kept.set(k, stub); return stub }}; this.drawn = this.ahead = null }; Cave.prototype.paint = () => { painted++ }; const bites = Cave.prototype.bites; Cave.prototype.bites = function () { if (this.really) return bites.call(this); if (this.ahead) { this.whims.made = this.whims.book = this.stage; this.drawn = this.life.plan ??= Math.floor(this.life.rand() * 1e9); this.ahead = null } }          // painted at once, but where it's looked at
const run = (c, n, awake = true) => { for (let i = 0; i < n; i++) { T.now += 1000 / S; if (awake) c.active = T.now; c.moment() } }
const cave = async (kept = {}) => { store = {born: "1", ...kept}; globalThis.Shell = {clock: () => T.now, sounds: async () => ({ok: true}), sound: () => 1, hush() {}, sense() {}, feel() {}}; const c = new Cave(el()); c.goes = () => {}; await c.start({copies: []}); c.k = 5; return c }
const J = o => ({id: "a", from: "go:/x", to: "box:", state: "going", size: 100, part: .3, ...o}), begin = (c, name) => { c.whims.left = 1e9; c.act(() => c.whims.plays(name, () => c.plays.length > 0 || !!c.life.called)) }
// As always: the book open in his hand, the other one on the chair or at a leaf, all three heads where they belong
const wrong = c => {
  const l = c.life, {right: n, left: o, mid: m, armR: a, armL: L, book: b} = l.s, w = []; if (l.quirk || c.busy) w.push("it isn't over"); if (n.dip != null || o.over || n.tongue || o.tongue || o.jaw || m.jaw || m.paper || a.holds) w.push("a head is still out"); if (n.x !== 3 || Math.abs(n.y + 1) > 2 || m.tip || m.x || m.y || m.ear || m.down !== 1 || !m.read) w.push("a head hangs askew: " + JSON.stringify([n, m]))
  if (l.s.kick) w.push("a foot in the air"); if (l.flock.some(b => b.turns != null || b.wake && !b.awake)) w.push("a bat still looks away"); if (b.bitten != null && b.bite !== 1) w.push("a page half torn"); if (b.edge || b.none || !b.one || L.what !== "under") w.push("the book"); if (!["lie", "pinch", "swing"].includes(a.what)) w.push("the hand: " + a.what); if (l.held) w.push("nobody breathes"); if (Object.values(l.busy).some(Boolean) && !l.busy.leaf) w.push("somebody is kept from his own: " + JSON.stringify(l.busy))
  const acts = l.acts.map(x => x.name).filter(x => ["mid", "left", "right", "armR"].includes(x)); if (acts.length !== 4 || new Set(acts).size !== 4) w.push("what they do by themselves: " + acts); return w
}
{ // eight hours in which nobody wants anything but he's looked at: he's somebody who reads. After anything of his own he reads for a while, whoever it came from
  const c = await cave(), when = [], own = [], time = {reads: 0, up: 0, quirk: 0}, H = 8; let was = null, reads = 0
  for (let i = 0; i < H * 3600 * S; i++) {
    run(c, 1); const l = c.life, k = l.quirk ? "quirk" : l.up || l.s.away ? "up" : "reads"; time[k]++; if (k === "reads") reads++; if (k === was) continue
    if (was && was !== "reads") own.at(-1).push(i / S); if (k !== "reads") own.push([k, i / S]); if (k === "quirk") when.push([reads / S, l.quirk]); if (was === "quirk") { when.at(-1).push(reads / S); const w = wrong(c); if (w.length) bad.push(`after ${when.at(-1)[1]}: ${w}`) } was = k
  }
  const all = H * 3600 * S, part = k => +(100 * time[k] / all).toFixed(1), gaps = when.slice(1).map((q, i) => q[0] - (when[i][2] ?? q[0])), names = when.map(q => q[1]), rests = own.slice(1).map((o, i) => o[1] - (own[i][2] ?? o[1])), ups = own.filter(o => o[0] === "up"), reading = ups.slice(1).map((u, i) => u[1] - (ups[i][2] ?? u[1]))
  // real dice: ten times eight hours gave 22.7 to 25.2 % on his feet, 24 on average
  if (part("reads") < 60 || part("up") > 27) bad.push(`he reads ${part("reads")} % of the time and is up ${part("up")} %`); if (Math.min(...rests) < APART - 1) bad.push(`only ${Math.min(...rests)} seconds between two things of his own`)
  if (when.length < H * 10 || when.length > H * 40) bad.push(`${when.length} of them in ${H} hours`); if (Math.min(...gaps) < HABITS[0] - 2 || Math.max(...gaps) > HABITS[1] + APART + 10) bad.push(`pauses between ${Math.min(...gaps)} and ${Math.max(...gaps)} seconds of reading`)
  if (ups.length && (ups[0][1] > FIRST[1] + 3 * APART || Math.min(...reading) < LATER[0] - 2 || Math.max(...reading) > LATER[1] + 3 * APART)) bad.push(`up after ${ups[0][1]} seconds, and then after ${Math.min(...reading)} to ${Math.max(...reading)}`); if (!ups.length) bad.push("he never gets up")
  if (names.some((n, i) => i && n === names[i - 1])) bad.push("the same one twice in a row"); for (const n of Object.keys(QUIRKS)) if (names.filter(x => x === n).length < names.length / Object.keys(QUIRKS).length / 2) bad.push(`${n} hardly ever comes`); tried += when.length; shares = `he reads ${part("reads")} % of the time, is up ${part("up")} %, and ${part("quirk")} % are his own`
  const last = JSON.parse(store.quirks).at(-1), d = await cave({quirks: store.quirks}); while (!d.life.quirk) run(d, 1); if (d.life.quirk === last) bad.push("opened again, and he has forgotten what he did last")
}
{ // a spoilt note of what he did before never stops his cave, and he only believes what he knows
  for (const spoilt of ["1", "x{", "null", "{}", '"itch"', '["dance", 5, null, "itch"]']) { const c = await cave({quirks: spoilt}); tried++; if (JSON.stringify(c.whims.past) !== (spoilt[0] === "[" ? '["itch"]' : "[]") || !QUIRKS[c.whims.next]) bad.push(`a spoilt note ${spoilt}: he remembers ${JSON.stringify(c.whims.past)}`) }
}
{ // whatever he does of his own, nothing of him is painted for the first time in the middle of it. And while he reads it's done in good time
  const HIS = /^(mid|side|sleeve|arm|front|lap|neck|reached|faces|vee|lace)/
  for (const name of [...Object.keys(QUIRKS), "lost"]) {
    const c = await cave(), late = new Set(); c.really = true; c.until = Infinity; c.whims.waits([200, 201]); if (name !== "lost") c.whims.next = name; let n = 0; while (c.whims.made !== c.stage && n++ < 200 * S) run(c, 1); if (c.whims.made !== c.stage) bad.push(`${name}: not painted in 200 seconds`)
    const spy = (key, make) => { if (HIS.test(key) && !c.stage.kept.has(key)) late.add(key); return stub }, dry = {part: spy, drawn: spy, start() {}, sprite() {}, dot() {}, finish() {}}; for (let i = 0; i < 400; i++) { run(c, 1); draw(dry, c.life.state); for (const k of late) c.stage.kept.set(k, stub) } late.clear(); begin(c, name)          // what he needs for reading is painted by then
    while (c.busy) { run(c, 1); draw(dry, c.life.state) } if (late.size > 6) bad.push(`${name}: ${late.size} parts are painted while he moves: ${[...late].slice(0, 4).join(" | ")}`); tried++ }
}
{ // the first five minutes are the ones one sees most: he gets up once in them, and does something of his own
  for (let i = 0; i < 12; i++) { const c = await cave(), seen = new Set(); for (let n = 0; n < 300 * S; n++) { run(c, 1); seen.add(c.life.quirk ? "quirk" : c.life.up ? "up" : "") } if (!seen.has("up") || !seen.has("quirk")) bad.push(`the first five minutes: only ${[...seen].join(" ")}`); tried++ }
}
for (const name of [...Object.keys(QUIRKS), "airs", "lost"]) { // somebody wants something, at every seventh moment of it
  const whole = await cave(); run(whole, 130); begin(whole, name); let long = 0; while (whole.busy) { run(whole, 1); long++ } if (long > 45 * S) bad.push(`${name} takes ${Math.round(long / S)} seconds`)
  for (let a = 1; a < long; a += 7) for (const what of ["a letter", "a call", "a touch"]) {
    const c = await cave(); run(c, 130); begin(c, name); run(c, a); if (!c.life.quirk) continue; tried++; const leaf = c.life.busy.leaf
    if (what === "a letter") Shell.onCopy(J()); else if (what === "a call") Shell.onHe({here: false, at: "go"}); else c.touch({clientX: 124 * 5, clientY: 80 * 5}); let n = 0; while (c.life.quirk && n < 200) { run(c, 1); n++ } if (n > 13 && !leaf) bad.push(`${name}, ${what} after ${a}: he needs ${n} moments`)
    if (what === "a letter") { run(c, 500); Shell.onCopy(J({state: "done", part: 1})); for (n = 0; c.busy && n < 3000; n++) run(c, 1); if (n > 2999) bad.push(`${name}, ${what} after ${a}: the letter never ends`) } else if (what === "a call") { for (n = 0; c.busy && n < 900; n++) run(c, 1); if (!c.life.s.away) bad.push(`${name}, ${what} after ${a}: he doesn't go`); continue }
    if (c.life.quirk) bad.push(`${name}, ${what} after ${a}: another one at once`); run(c, 80); while (what === "a touch" && c.life.quirk) run(c, 1); const w = wrong(c); if (w.length) bad.push(`${name}, ${what} after ${a}: ${w}`) }
}
{ // never at the wrong time
  const none = async (what, set, secs = 600, awake = true) => { const c = await cave(); run(c, 50); await set(c); c.whims.left = 1; let seen = 0; for (let i = 0; i < secs * S; i++) { run(c, 1, awake); if (c.life.quirk) seen++ } if (seen) bad.push(`${what}: ${seen} moments of a quirk`); tried++ }
  await none("asleep", c => { c.sleeps(); run(c, 600) }, 600, false); await none("away", c => { Shell.onHe({here: false, at: "go"}); run(c, 300) }); await none("he's getting up", c => { c.life.up = true; c.until = Infinity })
  const c = await cave(); run(c, 50); Shell.onCopy(J()); run(c, 500); Shell.onCopy(J({state: "done", part: 1})); while (c.busy) run(c, 1); c.whims.left = Math.min(c.whims.left, 24 * 20); let n = 0; while (!c.life.quirk && n < 9999) { run(c, 1); n++ } if (n < APART * S - 2) bad.push(`${n} moments after a letter he's at it again`)
}
{ // touched on the head that reads: he looks up, and then he has lost his place. Not when a letter came meanwhile, and not from the others
  const touched = async (x, y, then) => { const c = await cave(); run(c, 130); c.whims.left = 1e9; c.touch({clientX: x * 5, clientY: y * 5}); then?.(); const names = new Set(); for (let i = 0; i < 400; i++) { run(c, 1); if (c.life.quirk) names.add(c.life.quirk) } tried++; return [[...names].join(), c] }
  const [a, c] = await touched(124, 80); if (a !== "lost") bad.push("touched, and he does " + a); const w = wrong(c); if (w.length) bad.push("after he has lost his place: " + w); for (const [x, y, then] of [[90, 90], [158, 90], [30, 120], [124, 80, () => Shell.onCopy(J())]]) { const [b] = await touched(x, y, then); if (b) bad.push(`touched at ${x}, ${y}, and he does ${b}`) }
}
{ // the Thor is hot: only that, at once and painted no more often, and when it's over everything is gone at the same moment
  const c = await cave(); run(c, 200); Shell.onSense({heat: 2}); c.whims.left = 1; let lace = 0, names = new Set(), n = 0; painted = 0; for (; n < 60 * S; n++) { run(c, 1); if (c.life.quirk) names.add(c.life.quirk); if (c.life.s.lace) lace++; if (c.life.s.left.tongue) bad.push("the Old One pants too early") }
  if (painted > n / 4 + 2) bad.push(`hot, and painted ${painted} times in ${n} moments`); if ([...names].join() !== "airs" || !lace) bad.push("hot, and he does " + [...names]); if (!c.life.s.lace) bad.push("the lace is back in too early")
  Shell.onSense({heat: 3}); run(c, 20 * S); let both = 0; for (let i = 0; i < 400; i++) { run(c, 1); if (c.life.s.left.tongue && c.life.s.right.tongue) { both++; if (both > 30) break } } if (!both) bad.push("very hot, and they don't both pant"); if (c.busy) bad.push("hot, and busy with something")
  Shell.onSense({heat: 1}); run(c, 1); const s = c.life.s; if (s.left.tongue || s.right.tongue || s.left.jaw || s.right.jaw) bad.push("it's cooler, and something still hangs out: " + JSON.stringify([s.left, s.right])); run(c, 16); if (s.lace) bad.push("it's cooler, and the lace isn't back in"); run(c, 184); const w = wrong(c); if (w.length) bad.push("after the heat: " + w); if (c.life.up) bad.push("it has just cooled down, and he gets up"); tried++
}
console.log(bad.length ? `WRONG (${bad.length} of ${tried}):\n  ` + bad.slice(0, 20).join("\n  ") : `what he does by himself: ${tried} times begun, broken off or held back, and he always sat there as before; ${shares}`); process.exit(bad.length ? 1 : 0)
