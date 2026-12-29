// When he may do something of his own, and that it never stands in anybody's way: a letter, a call, a finger, a full battery's end. calls.mjs FOLDER_OF_UI
import {pathToFileURL} from "node:url"
const U = pathToFileURL(process.argv[2]), bad = [], T = {now: 0}, want = (what, ok, more = "") => { if (!ok) bad.push(`${what} ${more}`.trim()) }
const el = () => ({style: {}, addEventListener() {}, removeEventListener() {}, replaceChildren() {}, append() {}, classList: {toggle() {}, add() {}, remove() {}}, getBoundingClientRect: () => ({left: 0, top: 0, width: 1240, height: 1080}), getContext: () => null, querySelector: () => null, setAttribute() {}, remove() {}, dataset: {}})
Object.assign(globalThis, {document: {createElement: el, addEventListener() {}, removeEventListener() {}, hidden: true}, addEventListener() {}, removeEventListener() {}, innerWidth: 1240, innerHeight: 1080, devicePixelRatio: 1, sessionStorage: {getItem: () => "1", setItem() {}}})
const {Cave} = await import(U + "/below.js"); let painted = 0, begun = 0; Cave.prototype.setUp = function () { this.stage = {start: () => { begun++ }} }; Cave.prototype.paint = function () { painted++ }
const run = (c, n) => { for (let i = 0; i < n; i++) { T.now += 1000 / 24; c.moment() } }, sum = (c, n) => { painted = 0; run(c, n); return painted }
let come = 0; const cave = async () => { globalThis.Shell = {clock: () => T.now, sounds: async () => ({ok: true}), sound: () => 1, hush() {}, sense() {}, feel() {}, come: () => come++, he: () => ({here: true, at: ""})}; const c = new Cave(el()); c.goes = () => {}; c.ahead = null; await c.start({copies: []}); c.k = 5; c.whims = null; run(c, 130); return c }
const J = (o = {}) => ({id: "a", from: "go:/x", to: "box:", state: "going", size: 100, part: .3, ...o}), sense = o => Shell.onSense({heat: 0, battery: 60, plugged: false, saver: false, ...o}), touch = (c, x, y) => c.touch({clientX: (124 + x) * c.k, clientY: (190 + y) * c.k})
// a walk that only counts its steps, and what it heard
const walk = seen => function* (l, {called}) { l.up = true; try { for (seen.n = 0; seen.n < 400 && !called(); seen.n++) yield 1; seen.called = called() } finally { l.up = false; seen.over = T.now } }

{ const c = await cave(); want("he reads, and may get up", c.free())
  for (const [what, o] of [["the battery saver is on", {saver: true}], ["on the charger, but the battery saver is on", {saver: true, plugged: true}], ["15 % left", {battery: 15}], ["it's warm", {heat: 2}]]) { sense(o); want(what + ": he stays where he is", !c.free()); const n = sum(c, 96); want(what + ": six pictures a second", n === 24, n); sense({}); want("and afterwards he may again", c.free(), what) }
  sense({battery: 10, plugged: true}); want("nearly empty, but on the charger: he may", c.free())
  sense({}); Shell.onSight({state: "on", see: "box", steer: []}); want("another screen is seen: he stays", !c.free()); Shell.onSight({state: "none"}); want("it's closed: he may", c.free())
  Shell.onHe({here: false, at: "go"}); want("called away: no", !c.free()); run(c, 400); want("he's gone: no", !c.free()); touch(c, 0, -90); want("a finger on the empty chair calls him", come === 1, come); Shell.onHe({here: true, at: ""}); run(c, 600); want("he's back: yes", c.free())
  Shell.onCopy(J()); want("something is sent: no", !c.free()); run(c, 700); Shell.onCopy(J({state: "done", part: 1})); run(c, 900); want("it's through: yes", c.free())
  c.sleeps(); run(c, 600); want("he sleeps: no", c.life.asleep && !c.free()) }
{ // out of his chair at every kind of moment, and somebody wants him
  for (let a = 3; a < 60; a += 6) for (const [what, does] of [["a letter", () => Shell.onCopy(J())], ["a call", () => Shell.onHe({here: false, at: "go"})]]) { const c = await cave(), seen = {}; c.own(walk(seen)); run(c, a); does(); const t = T.now; run(c, 3); want(`${what} after ${a} moments: he hears it at once`, seen.called && seen.over - t < 90, JSON.stringify(seen)) }
  const c = await cave(), seen = {}; let on = null, poked = 0; c.own(walk(seen)); run(c, 10); c.life.touched = (x, y) => { on = [x, y]; return Math.abs(x) < 20 }; c.life.poked = () => poked++
  touch(c, 5, -60); want("a finger on him: he looks", on?.[0] === 5 && on[1] === -60 && !poked, JSON.stringify(on)); touch(c, 100, -60); want("beside him the room answers", poked === 1, poked); run(c, 20); want("and he walks on", c.life.up && !seen.called)
  c.life.calm = false; want("while he walks: every moment", sum(c, 48) === 48); c.life.calm = true; want("while he stands: every second one", sum(c, 48) === 24); sense({saver: true}); c.life.calm = false; want("the battery saver comes on meanwhile: every second one", sum(c, 48) === 24); want("and he walks to the end of it", c.life.up); sense({})
  c.life.s.away = true; on = null; poked = 0; touch(c, 0, -60); want("between two seals nobody is there to be touched", on === null && !poked && come === 1); c.life.s.away = false }
{ // what he'll need is drawn beforehand, but never while something is going on
  const c = await cave(); let n = 0; c.ahead = (function* () { for (; n < 40; n++) { const t = performance.now(); while (performance.now() - t < 1); yield } })(); begun = 0
  Shell.onCopy(J()); run(c, 200); want("a letter burns: nothing is drawn beforehand", n === 0, n); Shell.onCopy(J({state: "done", part: 1})); run(c, 900); want("he reads again: all of it, in bites of a few", n === 40 && c.ahead === null && begun > 9, `${n} pieces, ${begun} bites`) }
{ const c = await cave(), seen = {}; c.own(walk(seen)); run(c, 10); let senses = null; Shell.sense = on => { senses = on }; c.stop(); want("a game takes the screen in the middle of it: the clock stands, and the senses are let go", !c.timer && senses === false) }
console.log(bad.length ? `WRONG (${bad.length}):\n  ` + bad.slice(0, 20).join("\n  ") : "what he does of his own never stands in anybody's way"); process.exit(bad.length ? 1 : 0)
