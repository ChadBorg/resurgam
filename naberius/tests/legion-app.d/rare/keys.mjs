// Is what lies in the store under a name what would be painted now? node keys.mjs UI [names [seeds]]. His next round and habit are painted beforehand as ever, then a while of reading, then the rare one; every part is painted once more when it's used and compared
import {launch, wait, until} from "./pair.mjs"
const [ui, names = "01,02,03,04,05", seeds = "11"] = process.argv.slice(2), L = await launch(ui); let bad = 0
for (const name of names.split(",")) for (const seed of seeds.split(",")) {
  const w = await L.open({js: 'window.pretend.sets = {a: {names: [], one: 60}, b: {names: [], one: 30}}'}); await until(() => w.low.evaluate(() => window.cave && !window.cave.busy && window.cave.stage), 60)
  const r = await w.low.evaluate(async ([name, seed]) => {
    const c = window.cave, R = c.rare, st = c.stage, P = Object.getPrototypeOf(st), tell = Shell.tell; let ready = false; Shell.tell = t => { if (t.rare?.do === "ready") ready = true; if (t.rare?.do === "no") ready = "no"; return tell(t) }
    c.rests(); clearTimeout(c.lies); c.goes = () => {}; const hash = s => { let h = 2166136261 ^ s.w * 7919 ^ s.h * 104729 ^ (s.ox + 500) * 31 ^ (s.oy + 500) * 131071; const d = s.data; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return h >>> 0 }
    const known = new Map(), checked = new Map(), wrong = new Map(), who = {now: "early"}, from = new Map(); let n = 0
    const drawn = P.drawn, part = P.part
    st.kept.clear(); st.bytes = 0; st.empties?.()
    P.drawn = function (key, make, once) { const had = this.kept.has(key), s = drawn.call(this, key, make, once); if (!had) { known.set(key, hash(s)); from.set(key, who.now) } return s }
    P.part = function (key, make, once) { const p = part.call(this, key, make, once); const k = checked.get(key) || 0; if (known.has(key) && k < 6 && from.get(key) !== undefined) { checked.set(key, k + 1); n++; const h = hash(make().trimmed()); if (h !== known.get(key) && !wrong.has(key)) wrong.set(key, from.get(key) + " > " + who.now) } return p }
    const l = new c.life.constructor(+seed, {born: false}); l.hot = 0; l.onSound = l.onFeel = () => {}; c.life = l; c.ahead = null; if (c.whims) c.whims.made = null; c.rested = 0; c.until = 0
    who.now = "reads"; for (let i = 0; i < 24 * 20; i++) { c.moment(); if (c.ahead) { who.now = "ahead"; for (let j = 0; j < 30 && c.ahead; j++) c.bites(); who.now = "reads" } } const left = !!c.ahead; c.rested = 0; c.until = 1e15
    who.now = "rare ahead"; R.can({id: "x", set: "b", name, seed: 77}); for (let i = 0; i < 60; i++) c.life.step(); for (let i = 0; i < 9000 && !ready; i++) await new Promise(r => setTimeout(r, 20)); if (ready !== true) return {no: "not ready " + ready + " " + c.free()}
    who.now = "rare"; R.go({id: "x", begin: Shell.clock() + 3e6}); const r = R.reel, show = R.show; clearTimeout(r.timer); while (R.show === show && r.n < 2000) { r.n++; r.step(r.n); if (r.n % 3 === 0 && R.show === show) r.paint(r.n) }
    who.now = "after"; for (let i = 0; i < 24 * 20; i++) { c.life.step(); if (i % 2) c.paint() } P.drawn = drawn; P.part = part
    return {left, n, known: known.size, wrong: [...wrong].slice(0, 30).map(([k, v]) => v + ": " + k.slice(0, 160)), many: wrong.size}
  }, [name, seed]); if (r.no || r.many) bad++; console.log(r.no ? `WRONG ${name}, ${seed}: ${r.no}` : `${r.many ? "WRONG" : "ok   "} ${name}, ${seed}: ${r.known} parts, ${r.n} times compared${r.many ? `, ${r.many} differ (painted > used): ${r.wrong.join(" | ")}` : ""}`); await w.close()
}
if (L.errors.length) { bad++; console.log("WRONG the pages:", L.errors.slice(0, 4).join(" | ")) } console.log(bad ? `WRONG: ${bad}` : "What lies in the store: all checks passed."); await L.close(); process.exit(bad ? 1 : 0)
