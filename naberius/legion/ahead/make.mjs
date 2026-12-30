// Paints the sheets of his big scenes once and packs them for the app: ../app/ui/ahead-NAME.bin, read by ahead.js there. To be run after anything has changed that one sees in these scenes; tests/legion-app.d/ahead.mjs says when that is so.
//   node make.mjs [UI [NAME ...]]          UI: the folder of the page, ../app/ui if nothing is said. Without names all that come along (SHIPS in ahead.js). About half a minute, no browser
import {readFileSync, writeFileSync, existsSync} from "node:fs"
import {createHash} from "node:crypto"
import {deflateSync} from "node:zlib"
import {pathToFileURL} from "node:url"
import {resolve} from "node:path"
// Which scenes, and how each paints itself beforehand. files: where their drawing begins. For the evening (the gun) that's the scene, and his way to the ring before it. grown: his staff becomes the grand one
// BORN: he breathes otherwise each time, and some hundred of the sheets hang on that. With only one of them two or three pictures of every scene had to wait for a sheet that was painted there and then, up to 40 ms here. After these six hardly anything new comes
const BORN = [7, 1016, 2025, 3034, 4043, 5052]
export const BOOKS = {
  evening: {files: ["fury.js", "glove.js", "about.js", "room-life.js", "has.js"], paints: (g, w, a, r) => function* (stage) { for (const born of BORN) yield* g.paints(stage, w.wears, born); yield* a.makes(stage, new r.Life(7, {born: true}), true) }, there: (g, w, a, r, h) => h.GUN && !!g.paints && g.PLAYS !== false && w.PLAYS !== false},
  grown: {files: ["clenches.js", "room-life.js", "has.js"], paints: c => function* (stage) { for (const born of BORN) yield* c.paints(stage, born) }, there: (c, r, h) => h.STAFF && !!c.paints && c.PLAYS !== false},
  sword: {files: ["cleaves.js"], paints: c => stage => c.paints(stage, false), there: c => !!c.paints},
  "sword-short": {files: ["cleaves.js"], paints: c => stage => c.paints(stage, true), there: c => !!c.paints}
}
// A sum over all files the drawing hangs on, so that nothing has to be painted to see that nothing has changed
export function sum(ui, files) { const seen = new Set(), h = createHash("sha256"), go = f => { if (seen.has(f) || !existsSync(`${ui}/${f}`)) return; seen.add(f); for (const m of readFileSync(`${ui}/${f}`, "utf8").matchAll(/(?:from|import\()\s*"\.\/([\w-]+\.js)"/g)) go(m[1]) }; files.forEach(go); for (const f of [...seen].sort()) h.update(f + "\0" + readFileSync(`${ui}/${f}`)); return h.digest("hex").slice(0, 16) }
// Every sheet the scene asks for, whether it takes long here or not: the clock says of each that it took long. each: what to do with one
export async function painted(ui, name, each) {
  globalThis.Shell ??= {}; const at = f => import(pathToFileURL(resolve(ui, f))), {packs} = await at("stage.js"), b = BOOKS[name]; if (!b.files.every(f => existsSync(resolve(ui, f)))) return false; const m = await Promise.all(b.files.map(at)); if (!b.there(...m)) return false
  const real = performance.now, seen = new Set(), clock = value => Object.defineProperty(performance, "now", {value, configurable: true, writable: true}); let tick = 0; clock(() => tick += 1000); try { for (const _ of b.paints(...m)({needs: key => seen.has(key), over() {}, drawn(key, make) { if (seen.has(key)) return; seen.add(key); const s = make(); each(key, packs(s.trimmed ? s.trimmed() : s)) }})) { /* the next sheet */ } } finally { clock(real) } return true
}
const bytes = v => new Uint8Array(v.buffer, v.byteOffset, v.byteLength)
export async function make(ui, name) {
  const all = []; if (!await painted(ui, name, (key, p) => all.push([key, p]))) return null; const parts = [[], [], [], []]; for (const [, p] of all) { parts[0].push(bytes(p.list)); parts[1].push(bytes(p.rows)); parts[p.list.length > 256 ? 2 : 3].push(bytes(p.dots)) }
  const head = Buffer.from(JSON.stringify({hash: sum(ui, BOOKS[name].files), sheets: all.map(([key, {w, h, ox, oy, more, list, dots}]) => [key, w, h, ox, oy, more ?? null, list.length, dots.length])})), long = Buffer.alloc(4); long.writeUInt32LE(head.length)
  const plain = Buffer.concat([long, head, Buffer.alloc(-(4 + head.length) & 3), ...parts.flat()]); return {sheets: all.length, plain, packed: deflateSync(plain, {level: 9})}
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [ui = new URL("../app/ui", import.meta.url).pathname, ...names] = process.argv.slice(2)
  const {SHIPS} = await import(pathToFileURL(resolve(ui, "ahead.js"))); for (const name of names.length ? names : SHIPS) { const t = performance.now(), b = await make(ui, name); if (!b) { console.log(`${name}: isn't there yet, no file`); continue } writeFileSync(`${process.env.OUT || ui}/ahead-${name}.bin`, b.packed); console.log(`${name}: ${b.sheets} sheets, ${(b.plain.length / 1e6).toFixed(1)} MB in memory, ${(b.packed.length / 1e6).toFixed(2)} MB in the app, ${((performance.now() - t) / 1000).toFixed(0)} s`) }
}
