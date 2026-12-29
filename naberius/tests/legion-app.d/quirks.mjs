// What he does when nobody asks anything of him: that it comes, but not too often and never at the wrong time, and that he drops it at once when somebody wants him. quirks.mjs FOLDER_OF_UI
import {pathToFileURL} from "node:url"
const U = pathToFileURL(process.argv[2]), bad = [], T = {now: 0}, S = 24; let store = {}, tried = 0, painted = 0
const el = () => ({style: {}, addEventListener() {}, removeEventListener() {}, replaceChildren() {}, append() {}, classList: {toggle() {}, add() {}, remove() {}}, getBoundingClientRect: () => ({left: 0, top: 0, width: 1240, height: 1080}), getContext: () => null, querySelector: () => null, setAttribute() {}, dataset: {}})
Object.assign(globalThis, {document: {createElement: el, addEventListener() {}, removeEventListener() {}, hidden: true}, addEventListener() {}, removeEventListener() {}, innerWidth: 1240, innerHeight: 1080, devicePixelRatio: 1, sessionStorage: {getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v }}})
const {Cave} = await import(U + "/below.js"), {QUIRKS, Whims} = await import(U + "/quirks.js"); Cave.prototype.setUp = () => {}; Cave.prototype.paint = () => { painted++ }
const run = (c, n, awake = true) => { for (let i = 0; i < n; i++) { T.now += 1000 / S; if (awake) c.active = T.now; c.moment() } }
const cave = async (kept = {}) => { store = {born: "1", ...kept}; globalThis.Shell = {clock: () => T.now, sounds: async () => ({ok: true}), sound: () => 1, hush() {}, sense() {}, feel() {}}; const c = new Cave(el()); c.goes = () => {}; await c.start({copies: []}); c.k = 5; return c }
const J = o => ({id: "a", from: "go:/x", to: "box:", state: "going", size: 100, part: .3, ...o}), begin = (c, name) => { c.whims.left = 1e9; c.act(() => c.whims.plays(name, () => c.plays.length > 0 || !!c.life.called)) }
// As always: the book open in his hand, the other one on the chair or at a leaf, all three heads where they belong
const wrong = c => {
  const l = c.life, {right: n, left: o, mid: m, armR: a, armL: L, book: b} = l.s, w = []; if (l.quirk || c.busy) w.push("it isn't over"); if (n.dip != null || n.tongue || o.tongue || o.jaw || m.jaw) w.push("a head is still out"); if (n.x !== 3 || Math.abs(n.y + 1) > 2 || m.tip || m.y || m.down !== 1 || !m.read) w.push("a head hangs askew: " + JSON.stringify([n, m]))
  if (l.s.kick) w.push("a foot in the air"); if (b.edge || b.none || !b.one || L.what !== "under") w.push("the book"); if (!["lie", "pinch", "swing"].includes(a.what)) w.push("the hand: " + a.what); if (l.held) w.push("nobody breathes"); if (Object.values(l.busy).some(Boolean) && !l.busy.leaf) w.push("somebody is kept from his own: " + JSON.stringify(l.busy))
  const acts = l.acts.map(x => x.name).filter(x => ["mid", "left", "right", "armR"].includes(x)); if (acts.length !== 4 || new Set(acts).size !== 4) w.push("what they do by themselves: " + acts); return w
}
{ // two hours in which nobody wants anything but he's looked at
  const c = await cave(), when = []; let was = null; for (let i = 0; i < 7200 * S; i++) { run(c, 1); if (c.life.quirk && !was) when.push([i / S, c.life.quirk]); if (was && !c.life.quirk) { when.at(-1).push(i / S); const w = wrong(c); if (w.length) bad.push(`after ${was}: ${w}`) } was = c.life.quirk }
  const gaps = when.slice(1).map((q, i) => q[0] - (when[i][2] ?? q[0])), names = when.map(q => q[1]); if (when.length < 30 || when.length > 110) bad.push(`${when.length} of them in two hours`); if (Math.min(...gaps) < 58 || Math.max(...gaps) > 190) bad.push(`pauses between ${Math.min(...gaps)} and ${Math.max(...gaps)} seconds`)
  if (names.some((n, i) => i && n === names[i - 1])) bad.push("the same one twice in a row"); for (const n of Object.keys(QUIRKS)) if (names.filter(x => x === n).length < names.length / Object.keys(QUIRKS).length / 2) bad.push(`${n} hardly ever comes`); tried += when.length
  if (Object.keys(QUIRKS).length > 1) { const last = JSON.parse(store.quirks).at(-1), d = await cave({quirks: store.quirks}); while (!d.life.quirk) run(d, 1); if (d.life.quirk === last) bad.push("opened again, and he has forgotten what he did last") }
}
for (const name of [...Object.keys(QUIRKS), "airs"]) { // somebody wants something, at every seventh moment of it
  const whole = await cave(); run(whole, 130); begin(whole, name); let long = 0; while (whole.busy) { run(whole, 1); long++ } if (long > 45 * S) bad.push(`${name} takes ${Math.round(long / S)} seconds`)
  for (let a = 1; a < long; a += 7) for (const what of ["a letter", "a call", "a touch"]) {
    const c = await cave(); run(c, 130); begin(c, name); run(c, a); if (!c.life.quirk) continue; tried++; const leaf = c.life.busy.leaf
    if (what === "a letter") Shell.onCopy(J()); else if (what === "a call") Shell.onHe({here: false, at: "go"}); else c.touch({clientX: 124 * 5, clientY: 80 * 5}); let n = 0; while (c.life.quirk && n < 200) { run(c, 1); n++ } if (n > 13 && !leaf) bad.push(`${name}, ${what} after ${a}: he needs ${n} moments`)
    if (what === "a letter") { run(c, 500); Shell.onCopy(J({state: "done", part: 1})); for (n = 0; c.busy && n < 3000; n++) run(c, 1); if (n > 2999) bad.push(`${name}, ${what} after ${a}: the letter never ends`) } else if (what === "a call") { for (n = 0; c.busy && n < 900; n++) run(c, 1); if (!c.life.s.away) bad.push(`${name}, ${what} after ${a}: he doesn't go`); continue }
    if (c.life.quirk) bad.push(`${name}, ${what} after ${a}: another one at once`); run(c, 80); const w = wrong(c); if (w.length) bad.push(`${name}, ${what} after ${a}: ${w}`) }
}
{ // never at the wrong time
  const none = async (what, set, secs = 600, awake = true) => { const c = await cave(); run(c, 50); await set(c); c.whims.left = 1; let seen = 0; for (let i = 0; i < secs * S; i++) { run(c, 1, awake); if (c.life.quirk) seen++ } if (seen) bad.push(`${what}: ${seen} moments of a quirk`); tried++ }
  await none("asleep", c => { c.sleeps(); run(c, 600) }, 600, false); await none("away", c => { Shell.onHe({here: false, at: "go"}); run(c, 300) }); await none("he's getting up", c => { c.life.up = true })
  const c = await cave(); run(c, 50); Shell.onCopy(J()); run(c, 500); Shell.onCopy(J({state: "done", part: 1})); while (c.busy) run(c, 1); c.whims.left = Math.min(c.whims.left, 24 * 20); let n = 0; while (!c.life.quirk && n < 9999) { run(c, 1); n++ } if (n < 20 * S - 2) bad.push(`${n} moments after a letter he's at it again`)
}
{ // the Thor is hot: only that, at once and painted no more often, and when it's over everything is gone at the same moment
  const c = await cave(); run(c, 200); Shell.onSense({heat: 2}); c.whims.left = 1; let lace = 0, names = new Set(), n = 0; painted = 0; for (; n < 60 * S; n++) { run(c, 1); if (c.life.quirk) names.add(c.life.quirk); if (c.life.s.lace) lace++; if (c.life.s.left.tongue) bad.push("the Old One pants too early") }
  if (painted > n / 4 + 2) bad.push(`hot, and painted ${painted} times in ${n} moments`); if ([...names].join() !== "airs" || !lace) bad.push("hot, and he does " + [...names]); if (!c.life.s.lace) bad.push("the lace is back in too early")
  Shell.onSense({heat: 3}); run(c, 20 * S); let both = 0; for (let i = 0; i < 400; i++) { run(c, 1); if (c.life.s.left.tongue && c.life.s.right.tongue) { both++; if (both > 30) break } } if (!both) bad.push("very hot, and they don't both pant"); if (c.busy) bad.push("hot, and busy with something")
  Shell.onSense({heat: 1}); run(c, 1); const s = c.life.s; if (s.left.tongue || s.right.tongue || s.left.jaw || s.right.jaw) bad.push("it's cooler, and something still hangs out: " + JSON.stringify([s.left, s.right])); run(c, 16); if (s.lace) bad.push("it's cooler, and the lace isn't back in"); run(c, 184); const w = wrong(c); if (w.length) bad.push("after the heat: " + w); tried++
}
console.log(bad.length ? `WRONG (${bad.length} of ${tried}):\n  ` + bad.slice(0, 20).join("\n  ") : `what he does by himself: ${tried} times begun, broken off or held back, and he always sat there as before`); process.exit(bad.length ? 1 : 0)
