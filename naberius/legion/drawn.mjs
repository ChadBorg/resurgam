// Some pictures of him aren't drawn while one looks: they were made beforehand and lie here as files. When his drawing changes, they go on showing the old one, and nobody notices.
// So here is each of them, what it's made from, and how one sees that it's old. drawn.json keeps what they were made from. The test is tests/legion-app.d/drawn.mjs.
//   node drawn.mjs                 are they still what his drawing gives? At once when no line has changed, else about two minutes. No browser
//   node drawn.mjs note            to be run after they've been made anew: writes drawn.json
import {readFileSync, writeFileSync, existsSync, mkdtempSync, readdirSync, rmSync} from "node:fs"
import {createHash} from "node:crypto"
import {spawnSync} from "node:child_process"
import {inflateSync} from "node:zlib"
import {tmpdir} from "node:os"
import {dirname, join, relative, resolve} from "node:path"
import {fileURLToPath, pathToFileURL} from "node:url"
const HERE = dirname(fileURLToPath(import.meta.url)), UI = join(HERE, "app/ui"), NOTES = join(HERE, "drawn.json"), short = h => h.digest("hex").slice(0, 16), of = (...some) => { const h = createHash("sha256"); for (const s of some) h.update(s); return short(h) }
// What each is made from: where that begins, all it fetches comes by itself. how: the command. itself: it's looked after by a test of its own. Without from it hangs on nothing
export const FILES = {
  "app/res/drawable-nodpi/heads.png": {what: "his three heads while Home is held", from: ["app/held/heads.js", "app/ui/naberius.js", "app/ui/light.js"], how: "node legion/app/held/heads.js legion/app/ui legion/app/res/drawable-nodpi/heads.png", old: heads},
  "app/ui/punch.bin": {what: "the wall that is struck from behind", from: ["wall/bake.mjs"], how: "node legion/wall/bake.mjs legion/app/ui/punch.bin", old: wall},
  "cave.bin": {what: "his cave in the terminal", from: ["cave/cave.js", "cave/shots.js", "cave/pack.py"], how: "legion/cave/make.sh (ten minutes on a fast PC)", old: cave},
  "app/ui/carcass.bin": {what: "the bat with the Thor's blood", from: ["carcass/bake.mjs"], how: "node legion/carcass/bake.mjs", itself: "gauge.mjs"},
  "app/ui/ahead-evening.bin": {what: "the finished sheets of his evening", from: ["ahead/make.mjs"], how: "node legion/ahead/make.mjs", itself: "ahead.mjs"},
  "app/ui/ahead-grown.bin": {what: "the finished sheets of his staff becoming the grand one", from: ["ahead/make.mjs"], how: "node legion/ahead/make.mjs", itself: "ahead.mjs"},
  "app/ui/ahead-sword.bin": {what: "the finished sheets of the sword", from: ["ahead/make.mjs"], how: "node legion/ahead/make.mjs", itself: "ahead.mjs"},
  "app/ui/ahead-sword-short.bin": {what: "the finished sheets of the sword, short", from: ["ahead/make.mjs"], how: "node legion/ahead/make.mjs", itself: "ahead.mjs"},
  "../data/naberius.png": {what: "the program's small picture: a head without a mouth, drawn by hand"}
}
// ---- everything a file fetches, and what that fetches in turn
export function sources(from) {
  const seen = new Set(), go = f => { f = resolve(f); if (seen.has(f) || !existsSync(f)) return; seen.add(f); if (!/\.m?js$/.test(f)) return
    for (const m of readFileSync(f, "utf8").matchAll(/(?:from|import)\s*\(?\s*"(\.{0,2}\/[\w./-]+\.m?js)"/g)) go(m[1].startsWith("/") ? join(UI, m[1]) : join(dirname(f), m[1])) }
  for (const f of from) go(join(HERE, f)); return [...seen].sort()
}
const summed = from => of(...sources(from).flatMap(f => [relative(HERE, f) + "\0", readFileSync(f)]))
const node = (...words) => { const r = spawnSync(process.execPath, words, {encoding: "utf8", maxBuffer: 1 << 26}); if (r.status) throw Error((r.stderr || r.stdout).trim().split("\n").slice(-3).join(" ")); return r.stdout }
const beside = f => { const box = mkdtempSync(join(tmpdir(), "drawn-")); try { return f(box) } finally { rmSync(box, {recursive: true}) } }
// ---- each way of looking gives what is no longer right, in words, or nothing
function dots(png) { const parts = []; let at = 8; while (at < png.length) { const n = png.readUInt32BE(at), k = png.toString("latin1", at + 4, at + 8); if (k === "IDAT" || k === "IHDR") parts.push([k, png.subarray(at + 8, at + 8 + n)]); at += n + 12 } return [parts[0][1], inflateSync(Buffer.concat(parts.filter(p => p[0] === "IDAT").map(p => p[1])))] }
function heads() { return beside(box => { node(join(HERE, "app/held/heads.js"), UI, join(box, "h.png")); const [a, b] = [join(HERE, "app/res/drawable-nodpi/heads.png"), join(box, "h.png")].map(f => dots(readFileSync(f))); if (!a[0].equals(b[0])) return "another size"; const w = a[0].readUInt32BE(0) * 4; let n = 0; for (let i = 1; i < a[1].length; i += i % (w + 1) === w - 3 ? 5 : 4) if (a[1].readUInt32LE(i) !== b[1].readUInt32LE(i)) n++; return n ? `${n} dots are others` : "" }) }
async function wall() {
  const {reads, lays} = await import(pathToFileURL(join(UI, "punch.js"))), box = mkdtempSync(join(tmpdir(), "drawn-"))
  try { node(join(HERE, "wall/bake.mjs"), join(box, "p.bin")); const [a, b] = [join(UI, "punch.bin"), join(box, "p.bin")].map(f => reads(new Uint8Array(inflateSync(readFileSync(f))))), wrong = []
    for (const n of new Set([...Object.keys(a.scenes), ...Object.keys(b.scenes)])) { if (!a.scenes[n] || !b.scenes[n]) { wrong.push(n); continue } const p = new Uint8Array(248 * 216), q = new Uint8Array(248 * 216), x = lays(a, n, p), y = lays(b, n, q); for (;;) { const s = x.next(), t = y.next(); if (s.done && t.done) break; if (s.done !== t.done || s.value.stays !== t.value.stays || p.some((v, i) => a.hues[v] !== b.hues[q[i]])) { wrong.push(n); break } } }
    return wrong.length ? `these scenes are others: ${wrong.join(", ")}` : "" } finally { rmSync(box, {recursive: true}) }
}
// The cave is ten minutes of recording. But what is in it can be told without light and without a browser: the same films moment by moment on a stage that only writes down which part lies where, and what's on it.
// By kind of part (side and mid are his heads, arm his arms), so that one hears what is old. moves: where all of it lies, and when. light: the colours and how they fall
class Blind {
  constructor({packs, opens}) { Object.assign(this, {packs, opens, parts: new Map(), kept: new Map(), kinds: new Map(), moves: createHash("sha256"), layers: {}, w: 248, h: 216}) }
  note(key, s) { const kind = /^[a-zA-Z]+/.exec(key)?.[0] || "other", sum = of(`${s.w} ${s.h} ${s.ox} ${s.oy} ${JSON.stringify(s.more ?? null)}`, new Uint8Array(s.data.buffer, s.data.byteOffset, s.data.byteLength)); if (!this.kinds.has(kind)) this.kinds.set(kind, new Set()); this.kinds.get(kind).add(`${key} ${sum}`); return sum }
  layer(name, sheet) { this.note("cave" + name, {ox: 0, oy: 0, ...sheet}) }
  drawn(key, make, once) { const was = this.kept.get(key); if (was) return this.opens(was); const t = make().trimmed(); this.note(key, t); if (!once) this.kept.set(key, this.packs(t)); return t }
  part(key, make, once) { const was = this.parts.get(key); if (was) return was; const t = this.drawn(key, make, once), p = {key: once ? `${key} ${this.note(key, t)}` : key, w: t.w, h: t.h, ox: t.ox, oy: t.oy, more: t.more}; if (!once) this.parts.set(key, p); return p }
  needs(key) { return this.kept.has(key) } over() {} start() {} whole(paint) { paint() }
  sprite(p, x, y, {flip = false, down = false, lift = 0} = {}) { this.moves.update(`${p.key} ${Math.round(x)} ${Math.round(y)} ${flip} ${down} ${lift}\n`) }
  dot(...a) { this.moves.update(a.join() + "\n") } finish(s) { this.moves.update(JSON.stringify(s, (k, v) => typeof v === "number" ? Math.round(v * 1000) / 1000 : v) + "\n") }
}
async function blind() {
  const none = new Proxy({}, {get: (_, k) => k === "getImageData" ? () => ({data: new Uint8Array(0)}) : () => null, set: () => true}), el = () => ({style: {}, getContext: () => none, toDataURL: () => ""}), was = {document: globalThis.document, window: globalThis.window, log: console.log}
  const store = await import(pathToFileURL(join(UI, "stage.js"))); let stage; globalThis.BLIND = class extends Blind { constructor() { super(store); stage = this } }; globalThis.window = globalThis; globalThis.document = {querySelector: el, createElement: el}; console.log = () => {}
  const box = mkdtempSync(join(tmpdir(), "drawn-")), at = join(box, "cave.mjs")
  try {
    writeFileSync(at, readFileSync(join(HERE, "cave/cave.js"), "utf8").replace(/import \{Stage\} from "\/stage\.js"/, "const Stage = globalThis.BLIND").replace(/from "\/([\w-]+\.js)"/g, (_, f) => `from ${JSON.stringify(pathToFileURL(join(UI, f)).href)}`)); await import(pathToFileURL(at))
    if (!stage || !window.ready) throw Error("the recorder doesn't start"); let moments = 0
    for (const film of window.list()) { const about = window.begin(film); if (typeof about === "string") throw Error(`${film}: ${about.slice(0, 300)}`); stage.moves.update(`\n${film} ${JSON.stringify(about)}\n`); for (let m; (m = window.next()); moments++) { if (typeof m === "string") throw Error(`${film}: ${m.slice(0, 300)}`); delete m.pics; stage.moves.update(JSON.stringify(m)) } }
    const L = await import(pathToFileURL(join(UI, "light.js"))), light = of(JSON.stringify([L.lightV, L.lightF, L.spriteV, L.spriteF, L.FIRE, L.CANDLE, L.LIGHTS, [...L.palette()]]))
    return {moments, light, moves: short(stage.moves), kinds: Object.fromEntries([...stage.kinds].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, s]) => [k, of([...s].sort().join("\n"))]))}
  } finally { console.log = was.log; globalThis.document = was.document; rmSync(box, {recursive: true}) }
}
// What the kinds are in plain words. One that isn't here is said by its own name
const WORDS = [[/^side/, "his outer heads"], [/^mid/, "his middle head"], [/^(arm|frontelbow|sleeve)/, "his arms"], [/^goer/, "he on his round"], [/^hang/, "he hanging from the ceiling"], [/^toes|^feet/, "his feet"], [/^(vee|yoke|trunk|neck|figure|sit)/, "his body"], [/^chair/, "his chair"], [/^staff/, "his staff"], [/^cave/, "the cave's stone"], [/^beast/, "the bats"]], word = k => WORDS.find(([r]) => r.test(k))?.[1] || k
async function cave(note) {
  const now = await blind(), then = note.drawn || {kinds: {}}, wrong = [...new Set([...Object.keys(now.kinds), ...Object.keys(then.kinds)].filter(k => now.kinds[k] !== then.kinds[k]).map(word))]; if (now.light !== then.light) wrong.push("the light"); if (now.moves !== then.moves) wrong.push("what lies where, and when")
  return wrong.length ? `these are others now: ${wrong.join(", ")}` : ""
}
// Some have a test of their own, which knows more about them. It's run from here, so that this one list names every old file
function itself(f) { const names = Object.keys(FILES).filter(n => FILES[n].itself === f.itself), r = spawnSync(process.execPath, [join(HERE, "../tests/legion-app.d", f.itself), UI, f.itself === "gauge.mjs" ? join(HERE, "carcass") : join(HERE, "..")], {encoding: "utf8", maxBuffer: 1 << 26}), t = (r.stdout + r.stderr).trim().replace(/^WRONG:\s*/, "").replace(/\s*\n\s*/g, "; "); return {names: names.map(n => n.split("/").at(-1)), old: r.status ? t.slice(0, 700) || "it broke" : ""} }
// ---- all of them. said: a line for each that is right. wrong: what has to be done
export async function looks({notes = JSON.parse(readFileSync(NOTES, "utf8"))} = {}) {
  const said = [], wrong = [], ran = {}
  for (const [name, f] of Object.entries(FILES)) {
    const at = join(HERE, name), note = notes[name]; if (!f.from) continue
    if (f.itself) { if (f.from.some(x => !existsSync(join(HERE, x)))) continue; ran[f.itself] ??= itself(f); const r = ran[f.itself]; if (r.old && !r.told) { r.told = true; wrong.push(`OLD, OR NOT RIGHT: ${r.names.join(", ")} (${f.what}), says ${f.itself}: ${r.old}. ${f.how} makes it anew`) } else if (!r.old && existsSync(at)) said.push(`${name}: right, says ${f.itself}`); continue }
    if (!existsSync(at)) { wrong.push(`${name} isn't there (${f.what}). ${f.how} makes it`); continue } if (!note) { wrong.push(`nobody has noted what ${name} was made from (node legion/drawn.mjs note, after making it)`); continue }
    if (of(readFileSync(at)) !== note.file) { wrong.push(`${name} is another file than the one that was noted. Is it made from this drawing? Then: node legion/drawn.mjs note`); continue }
    if (summed(f.from) === note.from) { said.push(`${name}: as it was made`); continue }
    const old = await f.old(note); if (old) wrong.push(`OLD PICTURES IN ${name} (${f.what}): ${old}. ${f.how} makes it anew, then: node legion/drawn.mjs note`); else said.push(`${name}: files have changed since, the dots haven't`)
  }
  const box = [join(HERE, "app"), HERE, join(HERE, "../data")], seen = new Set(), walk = d => { for (const e of readdirSync(d, {withFileTypes: true})) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(png|jpe?g|webp|gif|bmp|bin|raw|rgb)$/i.test(e.name)) seen.add(relative(HERE, p)) } }; for (const d of box) if (existsSync(d)) walk(d)
  for (const p of seen) if (!FILES[p]) wrong.push(`${p}: a picture nobody has told about. How is it made, and when is it old? It belongs into FILES in legion/drawn.mjs`)
  return {said, wrong}
}
// Noting is no way to make an old file young: the small ones are drawn once more and have to be the same, and his cave, which can't be recorded here, has to be another file than the one that was noted, if his drawing is another
export async function notes(out = existsSync(NOTES) ? JSON.parse(readFileSync(NOTES, "utf8")) : {}) {
  const wrong = []
  for (const [name, f] of Object.entries(FILES)) {
    const at = join(HERE, name); if (f.itself || !f.from || !existsSync(at)) continue; const was = out[name], now = {file: of(readFileSync(at)), from: summed(f.from)}; if (was?.file === now.file && was.from === now.from) continue
    if (f.old === cave) { now.drawn = await blind(); if (was?.file === now.file && JSON.stringify(was.drawn) !== JSON.stringify(now.drawn)) { wrong.push(`${name} is still the old file, and his drawing has changed. ${f.how} first`); continue } } else { const old = await f.old(); if (old) { wrong.push(`${name} isn't what his drawing gives: ${old}. ${f.how} first`); continue } }
    out[name] = now
  } return {out, wrong, kept: Object.keys(out).filter(n => !wrong.some(w => w.startsWith(n + " ")))}
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (process.argv[2] === "note") { const {out, wrong, kept} = await notes(); writeFileSync(NOTES, JSON.stringify(out, null, 1) + "\n"); console.log([`noted: ${kept.join(", ")}`, ...wrong.map(w => "NOT NOTED: " + w)].join("\n")); process.exit(wrong.length ? 1 : 0) }
  else { const {said, wrong} = await looks(); console.log([...said, ...wrong.map(w => "WRONG: " + w)].join("\n")); process.exit(wrong.length ? 1 : 0) }
}
