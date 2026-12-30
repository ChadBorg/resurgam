// Settings: every line has a picture of its own, one more for "off", and however fast somebody switches it never flashes. settings.mjs FOLDER_OF_UI
import {pathToFileURL} from "node:url"
const U = pathToFileURL(process.argv[2]), bad = new Set(), T = {now: 1e4}; let tried = 0; const want = (what, ok, more = "") => { tried++; if (!ok) bad.add(`${what} ${more}`.trim()) }

// --- as much of a browser as the page needs
const pen = new Proxy({}, {get: (t, k) => k in t ? t[k] : /^(get|create)ImageData/.test(String(k)) ? (a, b, w, h) => ({data: new Uint8ClampedArray(4 * (w || a || 1) * (h || b || 1)), width: w || a, height: h || b}) : k === "measureText" ? () => ({width: 1}) : () => ({addColorStop() {}}), set: (t, k, v) => { t[k] = v; return true }})
class E {
  constructor(tag) { Object.assign(this, {tag, kids: [], dataset: {}, style: {setProperty() {}, removeProperty() {}}, classList: {has: new Set(), add(c) { this.has.add(c) }, remove(...l) { for (const c of l) this.has.delete(c) }, toggle(c, on = !this.has.has(c)) { on ? this.has.add(c) : this.has.delete(c) }, contains(c) { return this.has.has(c) }}}) }
  append(...k) { this.kids.push(...k) } prepend(...k) { this.kids.unshift(...k) } replaceChildren(...k) { this.kids = k } remove() {} setAttribute() {} addEventListener() {} removeEventListener() {} querySelector(s) { return this.all(s.slice(1))[0] || null } all(c) { return this.kids.filter(k => typeof k === "object").flatMap(k => [...` ${k.className || ""} `.includes(` ${c} `) ? [k] : [], ...k.all(c)]) } querySelectorAll() { return [] } getContext() { return pen } getBoundingClientRect() { return {left: 0, top: 0, width: 0, height: 0} }
  get firstChild() { return this.kids[0] || null }
  get text() { return this.kids.map(k => typeof k === "object" ? k.tag === "br" ? "\n" : k.text : String(k)).join(this.tag === "p" ? "" : " ") }
}
const html = new E("html"); Object.defineProperty(performance, "now", {value: () => T.now, configurable: true})
Object.assign(globalThis, {devicePixelRatio: 2.5, innerWidth: 768, innerHeight: 432, addEventListener() {}, removeEventListener() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, OffscreenCanvas: E, Image: E, localStorage: {getItem: () => null, setItem() {}}, sessionStorage: {getItem: () => null, setItem() {}}, matchMedia: () => ({matches: false, addEventListener() {}}), document: {createElement: t => new E(t), createElementNS: (n, t) => new E(t), getElementById: () => new E("div"), querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, documentElement: html, body: html, hidden: false}})

// A clock of its own: what is due comes when it's due
const due = new Map(); let nth = 0; globalThis.setTimeout = (f, ms = 0, ...a) => { due.set(++nth, [T.now + ms, () => f(...a)]); return nth }; globalThis.clearTimeout = n => due.delete(n); globalThis.setInterval = () => 0; globalThis.clearInterval = () => {}
const wait = ms => { const end = T.now + ms; for (;;) { const next = [...due].filter(([, [t]]) => t <= end).sort((a, b) => a[1][0] - b[1][0])[0]; if (!next) break; due.delete(next[0]); T.now = Math.max(T.now, next[1][0]); next[1][1]() } T.now = end }
Object.defineProperty(E.prototype, "isConnected", {get: () => true}); globalThis.ImageData = class { constructor(d, w, h) { Object.assign(this, {data: d, width: w, height: h}) } }
const {Main} = await import(U + "/main.js"); await import(U + "/pages.js"); await import(U + "/fresh.js"); await import(U + "/failed.js"); const {List} = await import(U + "/list.js"), {ROW} = await import(U + "/wall.js"), {HIS} = await import(U + "/his.js"), set = {}, frames = []; globalThis.requestAnimationFrame = f => frames.push(f); const next = () => { for (const f of frames.splice(0)) f(T.now) }
globalThis.Shell = {set: o => Object.assign(set, o), allow: async () => ({ok: true, words: ""}), assistant: async () => ({ok: true, words: ""}), echo: async () => ({ok: true, ms: 9}), update: () => {}, sounds: async () => {}, sound: () => 1, hush() {}, swap() {}, call: async () => ({status: 404})}
const M = {__proto__: Main.prototype, u: 2.168, geo: {W: 384, H: 216, up: false, slim: false, low: 0, n: 8, head: 22, foot: 18, rail: 76, side: 107}, st: {app: "1.3.0", can: {hold: true}, set: {sparing: true}, version: {number: 3, date: "2026-12-30", may: true}}, pages: [], badges() {}, refresh() {}, say() {}, back() {}, layers: {choose: async () => null}}
const P = M.settingsPage(), L = new List((r, i) => P.draw(r, i), {}); L.box = new E("div"); L.box.scrollTop = 0; M.list = L; L.size(300, 8 * ROW); L.set(P.count(), 0)

// --- every line, on, off, and with the candle on it
const seen = new Map(), at = i => { L.go(i); next(); return L.rows.get(i) }, pic = r => r.sign.dataset.sign, says = r => r.all("end")[0]?.text || ""
want("all the lines are there", P.count() === 15, String(P.count()))
for (let i = 0; i < P.count(); i++) { const r = at(i), n = r.all("name")[0].text.trim(), k = pic(r).replace(/-$/, ""); want(`"${n}" has a picture`, k !== "other", k); want(`"${n}" has one of its own`, !seen.has(k), `, "${seen.get(k)}" has it, too: ${k}`); want(`"${n}": the candle's light is on it`, r.sign.lit === 2); seen.set(k, n) }
for (const [k, rows] of Object.entries(HIS)) want(`${k}: 19 rows of at most 22 points, and only colours there are`, rows.length === 19 && rows.every(r => r.length <= 22 && /^[.k1-7a-emnorRQqgGHwxy]*$/.test(r)), rows.map(r => r.length).join())
// What a press turns on or off, by itself
let turns = 0; for (let i = 0; i < P.count(); i++) { const r = at(i), is = says(r); if (is !== "on" && is !== "off") continue; const k = pic(r).replace(/-$/, ""), before = JSON.stringify(M.st.set); wait(2000); P.press("a", i); wait(2000); if (JSON.stringify(M.st.set) === before) continue; turns++; const now = L.rows.get(i); want(`${k}: it says what it is now`, says(now) === (is === "on" ? "off" : "on"), says(now)); want(`${k}: and so does the picture`, pic(now) === (is === "on" ? k + "-" : k), pic(now)); if (HIS[k]) want(`${k}: on and off are two different pictures`, JSON.stringify(HIS[k]) !== JSON.stringify(HIS[k + "-"])); P.press("a", i); wait(2000); want(`${k}: and back`, pic(L.rows.get(i)) === (is === "on" ? k : k + "-")) }
want("there are some to switch", turns >= 7, String(turns))
// Ten presses a second, for three seconds: the picture changes at most three times in any one second, and in the end it shows what's true
for (const k of ["eye", "howl", "letters"]) { const i = [...Array(P.count()).keys()].find(i => pic(at(i)).replace(/-$/, "") === k), was = []; let last = pic(L.rows.get(i)); wait(2000); const look = () => { const p = pic(L.rows.get(i)); if (p !== last) { last = p; was.push(T.now) } }
  for (let n = 0; n < 31; n++) { P.press("a", i); for (let m = 0; m < 10; m++) { wait(10); look() } } for (let m = 0; m < 200; m++) { wait(10); look() } const most = Math.max(...was.map(t => was.filter(x => x >= t && x < t + 1000).length)); want(`${k}: pressed ten times a second it changes at most three times in one second`, was.length > 3 && most <= 3, `${most}`); want(`${k}: and in the end it shows what's true`, last === (says(L.rows.get(i)) === "off" ? k + "-" : k), last) }

for (const b of bad) console.log("WRONG  " + b); console.log(`settings: ${tried} tried, ${bad.size ? bad.size + " wrong" : "all right"}`); process.exit(bad.size ? 1 : 0)
