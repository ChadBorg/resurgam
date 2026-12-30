// He nods off when nobody has wanted anything for a while. Whoever touches him or sends something just then is noticed all the same, at every moment of it. nods.mjs FOLDER_OF_UI
import {pathToFileURL} from "node:url"
const U = pathToFileURL(process.argv[2]), bad = [], T = {now: 0}; let store = {}
const el = () => ({style: {}, addEventListener() {}, removeEventListener() {}, replaceChildren() {}, append() {}, classList: {toggle() {}, add() {}, remove() {}}, getBoundingClientRect: () => ({left: 0, top: 0, width: 1240, height: 1080}), getContext: k => k === "2d" ? new Proxy({}, {get: () => () => {}, set: () => true}) : null, querySelector: () => null, setAttribute() {}, dataset: {}})
Object.assign(globalThis, {document: {createElement: el, addEventListener() {}, removeEventListener() {}, hidden: true}, addEventListener() {}, removeEventListener() {}, innerWidth: 1240, innerHeight: 1080, devicePixelRatio: 1, sessionStorage: {getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v }}})
const {Cave} = await import(U + "/below.js"); Cave.prototype.setUp = Cave.prototype.paint = function () {}
const run = (c, n) => { for (let i = 0; i < n; i++) { T.now += 1000 / 24; c.moment() } }, heard = []
const cave = async () => { store = {born: "1"}; globalThis.Shell = {clock: () => T.now, sounds: async () => ({ok: true}), sound: n => heard.push(n), hush() {}, sense() {}, feel() {}, come() {}}; const c = new Cave(el()); c.goes = () => {}; await c.start({copies: []}); c.k = 1; run(c, 130); return c }
const J = (o = {}) => ({id: "a", from: "go:/x", to: "box:", state: "going", size: 100, part: .3, ...o}), want = (what, ok, got) => { if (!ok) bad.push(what + (got === undefined ? "" : ": " + got)) }
const reads = c => { const s = c.life.s; return !c.busy && !c.life.asleep && !s.book.edge && s.mid.read === 1 && s.mid.lid < .5 && s.right.lid === 0 && s.right.tip < 12 && s.left.lid < 1 && s.armL.what === "under" }, until = (c, what, most = 3000) => { let n = 0; while (!what() && n < most) { run(c, 1); n++ } return n }
const long = await (async () => { const c = await cave(); c.sleeps(); return until(c, () => c.life.asleep && !c.busy) })(); let slow = 0, wait = 0, tried = 0
{ const c = await cave(); c.sleeps(); run(c, 900); want("left alone he sleeps", c.life.asleep && !c.busy) }
// touched
for (let a = 1; a < long + 20; a += 4) {
  const c = await cave(); c.sleeps(); run(c, a); c.touch({clientX: 620, clientY: 700}); const n = until(c, () => reads(c)); slow = Math.max(slow, n); tried++; want(`touched ${a} moments after he has begun to nod off, he never reads again`, n < 3000); run(c, 700); want(`touched after ${a}, and then he sleeps all the same`, !c.life.asleep && !c.life.dozes && !c.life.s.book.edge)
}
want("touched, it takes him so many moments to read again", slow < 150, slow)
// a letter: how long until he tells one of them what to fetch, beside one that comes while he reads
const tells = async a => { const c = await cave(); if (a != null) { c.sleeps(); run(c, a) } heard.length = 0; Shell.onCopy(J()); const n = until(c, () => heard.includes("whisper")); return [c, n] }, [, plain] = await tells(null)
for (let a = 1; a < long + 20; a += 4) {
  const [c, n] = await tells(a); wait = Math.max(wait, n); tried++; want(`a letter ${a} moments after he has begun to nod off: he sleeps on over it`, !c.life.asleep); want(`a letter after ${a}: nobody fetches it`, n < 3000); Shell.onCopy(J({state: "done", part: 1})); until(c, () => reads(c)); want(`a letter after ${a}, and then he doesn't read`, reads(c), JSON.stringify([c.busy, c.life.asleep, c.life.s.mid, c.life.s.left]))
}
want(`a letter waits so many moments, ${plain} when he reads`, wait < plain + 40, wait)
// called away
for (let a = 1; a < long + 20; a += 9) { const c = await cave(); c.sleeps(); run(c, a); Shell.onHe({here: false, at: "go"}); const n = until(c, () => c.life.s.away); tried++; want(`called away after ${a}: so many moments`, n < 130, n); until(c, () => !c.busy); Shell.onHe({here: true, at: ""}); until(c, () => reads(c)); want(`called away after ${a}, and back`, reads(c)) }
console.log(bad.length ? `WRONG (${bad.length} of ${tried}):\n  ` + bad.slice(0, 20).join("\n  ") : `he nods off in ${long} moments; touched he reads again after ${slow} at most, a letter is seen to after ${wait} at most (${plain} when he reads), ${tried} times`); process.exit(bad.length ? 1 : 0)
