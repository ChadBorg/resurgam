// A file seen large: what fails late, when the next one is long there, must not cover it with "It can't be shown here." viewer.mjs FOLDER_OF_UI
import {pathToFileURL} from "node:url"
const U = pathToFileURL(process.argv[2]), bad = new Set(), T = {now: 1e4}; let tried = 0; const want = (what, ok, more = "") => { tried++; if (!ok) bad.add(`${what} ${more}`.trim()) }

// --- as much of a browser as the page needs
const pen = new Proxy({}, {get: (t, k) => k in t ? t[k] : /ImageData/.test(String(k)) ? (a, b, w, h) => ({data: new Uint8ClampedArray(4 * (w || a || 1) * (h || b || 1)), width: w || a, height: h || b}) : k === "measureText" ? () => ({width: 1}) : () => ({addColorStop() {}}), set: (t, k, v) => { t[k] = v; return true }})
class E {
  constructor(tag) { Object.assign(this, {tag, kids: [], dataset: {}, style: {setProperty() {}, removeProperty() {}}, classList: {add() {}, remove() {}, toggle() {}, contains: () => false}}) }
  append(...k) { this.kids.push(...k) } prepend(...k) { this.kids.unshift(...k) } replaceChildren(...k) { this.kids = k } remove() {} setAttribute() {} addEventListener(n, f) { (this.on ||= {})[n] = f } removeEventListener() {} querySelector(s) { return this.all(s.slice(1))[0] || null } all(c) { return this.kids.filter(k => typeof k === "object").flatMap(k => [...` ${k.className || ""} `.includes(` ${c} `) ? [k] : [], ...k.all(c)]) } querySelectorAll() { return [] } play() {} pause() {} getContext() { return pen } getBoundingClientRect() { return {left: 0, top: 0, width: 0, height: 0} }
  get text() { return this.kids.map(k => typeof k === "object" ? k.tag === "br" ? "\n" : k.text : String(k)).join(this.tag === "p" ? "" : " ") }
}
const html = new E("html"); Object.defineProperty(performance, "now", {value: () => T.now, configurable: true})
Object.assign(globalThis, {devicePixelRatio: 2.5, innerWidth: 768, innerHeight: 432, addEventListener() {}, removeEventListener() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, OffscreenCanvas: E, Image: E, localStorage: {getItem: () => null, setItem() {}}, sessionStorage: {getItem: () => null, setItem() {}}, matchMedia: () => ({matches: false, addEventListener() {}}), document: {createElement: t => new E(t), createElementNS: (n, t) => new E(t), getElementById: () => new E("div"), querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, documentElement: html, body: html, hidden: false}})

const {Layers} = await import(U + "/layers.js"), calm = () => new Promise(r => setTimeout(r, 5)), host = new E("div"), texts = {}; globalThis.Shell = {picture: at => at, at: at => at, text: at => at}; globalThis.fetch = at => new Promise((ok, no) => { texts[at] = {ok: w => ok({ok: true, text: async () => w}), no} })
const F = (name, kind) => ({at: "go:/" + name, name, kind, size: 5, time: 1}), files = [F("a.jpg", "picture"), F("b.txt", "text"), F("c.mp4", "video"), F("d.jpg", "picture")], all = (e, out = []) => { for (const k of e.kids) if (typeof k === "object") { out.push(k); all(k, out) } return out }, find = (l, tag) => all(l).find(e => e.tag === tag), says = l => l.text.includes("It can't be shown here.")
const layers = new Layers(host); layers.view(files[0], {next: async (f, d) => files[files.indexOf(f) + d], send() {}, mark() {}, marked: () => false}); const l = layers.top.e, step = async b => { layers.top.press(b); await calm() }
const img = find(l, "img"); want("the picture is there", !!img?.on.error && !says(l)); await step("r1"); want("the next one is a text", !!find(l, "pre")); img.on.error(); want("the picture fails late: the text stays", !says(l) && !!find(l, "pre"), l.text)
await step("r1"); const film = find(l, "video"); want("then a film", !!film); texts["go:/b.txt"].no(new Error("broke off")); await calm(); want("the text fails late: the film stays", !says(l) && !!find(l, "video"), l.text); await step("r1"); film.on.error(); want("the film fails late: the picture stays", !says(l) && !!find(l, "img"), l.text)
find(l, "img")?.on.error(); want("what stands there itself and fails says so", says(l), l.text); await step("l1"); want("and the one before it can be seen again", !says(l) && !!find(l, "video"), l.text)

for (const b of bad) console.log("WRONG  " + b); console.log(`seen large: ${tried} tried, ${bad.size ? bad.size + " wrong" : "all right"}`); process.exit(bad.size ? 1 : 0)
