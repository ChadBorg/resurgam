// The creature of the ring becomes the gauntlet: bitten.mjs FOLDER_OF_UI. The drawings can be read and are the approved ones, every sound has a name, it runs to its end, breaks off at once, never lets the sound run away, and its switch keeps it out altogether
import {readFileSync, writeFileSync, mkdtempSync, mkdirSync, readdirSync, rmSync} from "node:fs"
import {createHash} from "node:crypto"
import {pathToFileURL} from "node:url"
import {tmpdir} from "node:os"
const ui = process.argv[2], bad = [], want = (what, ok, more = "") => { if (!ok) bad.push(`${what} ${more}`.trim()) }, U = f => import(pathToFileURL(`${ui}/${f}`)), text = readFileSync(ui + "/bitten.js", "utf8")
const {PLAYS, W, H, LONG, CUES, Film, Bitten, unpacked} = await U("bitten.js"), {HOW, FILES} = await U("heard.js")
want("its switch is one line of its own", /^export const PLAYS = (true|false)$/m.test(text))
// the drawings
const film = new Film(await unpacked((await U("bitten-film.js")).default)), dots = new Uint32Array(W * H), sum = () => createHash("sha256").update(Buffer.from(dots.buffer)).digest("hex").slice(0, 12), at = {}
want("the drawings' moments", film.times[0] === 0 && film.times.every((t, i, a) => !i || t > a[i - 1]) && film.times.at(-1) < LONG * 24, `${film.times.length}`)
for (const t of film.times) { const was = dots.slice(); film.next(dots); if (t && dots.every((d, i) => d === was[i])) bad.push(`the drawing at ${t} is the one before once more`); if (dots.some(d => d >>> 24 !== 255)) { bad.push(`the drawing at ${t} has holes`); break } at[t] = sum() }
want("both rows are read to their end", film.r === film.from[1] && film.e === film.raw.length, `${film.r} ${film.from[1]} ${film.e} ${film.raw.length}`)
const APPROVED = {0: "76acfb82877e", 21: "7e9f1353f374", 168: "3e9bfcb9eb35", 254: "0c7540da7f6b", 396: "420ce7bab95a"}; for (const t in APPROVED) want(`the approved picture at ${t} has changed:`, at[t] === APPROVED[t], at[t])
// the sounds
want("the sounds are in order", CUES.every((c, i) => c[0] >= 0 && c[0] < LONG && (!i || c[0] >= CUES[i - 1][0])))
for (const [t, name, more, side] of CUES) want(`the sound at ${t}:`, HOW[name]?.[0].every(f => FILES.includes(f)) && more > 0 && more <= 1 && Math.abs(side) <= 1 && name !== "lit", name)
// it plays: a page and a clock that only count
let now = 0, queue = [], shown = null, heard = [], hushed = [], sheets = 0; const ears = new Set()
globalThis.document = {hidden: false, addEventListener: (_, f) => ears.add(f), removeEventListener: (_, f) => ears.delete(f), createElement: () => ({style: {cssText: ""}, getContext: () => ({createImageData: (w, h) => ({data: new Uint8ClampedArray(w * h * 4)}), putImageData: s => { shown = Buffer.from(s.data.buffer) }}), remove() { sheets-- }})}
const under = {style: {cssText: "left:4px"}, after: c => { sheets++; want("it lies exactly over the cave", c.style.cssText === under.style.cssText && c.width === W && c.height === H) }}, seen = () => createHash("sha256").update(shown).digest("hex").slice(0, 12)
const make = (B = Bitten) => { now = 5000; queue = []; heard = []; hushed = []; return new B(under, (name, more, side, when) => { heard.push([name, when - now, when]); return heard.length }, {clock: () => now, hush: id => hushed.push(id), later: (f, ms) => queue.push([now + ms, f]), never: () => { queue = [] }}) }
const runs = async (until, slow = 0) => { while (queue.length && queue[0][0] <= until) { const [t, f] = queue.shift(); now = t + slow; f(); await null } }
// It's tried both ways, whichever way its switch stands now
const alone = mkdtempSync(tmpdir() + "/bitten-"), copy = async (name, on) => { const d = `${alone}/${name}`; mkdirSync(d); writeFileSync(d + "/package.json", '{"type": "module"}'); writeFileSync(d + "/bitten.js", text.replace(/^export const PLAYS = (true|false)$/m, `export const PLAYS = ${on}`)); writeFileSync(d + "/bitten-film.js", "globalThis.fetched = true\n" + readFileSync(ui + "/bitten-film.js", "utf8")); return import(pathToFileURL(d + "/bitten.js")) }, On = await copy("on", true)
// A browser's own clock refuses to be called as if it belonged to somebody else, node's doesn't mind: here it does, too
{ const strict = f => function (...a) { if (this !== undefined && this !== globalThis) throw new TypeError("Illegal invocation"); return f(...a) }, set = globalThis.setTimeout, clear = globalThis.clearTimeout; let end = null, b; globalThis.setTimeout = strict(set); globalThis.clearTimeout = strict(clear)
  try { b = new On.Bitten(under, () => 1, {clock: () => now, hush: () => {}}); await b.ready(); b.plays().then(o => end = o, e => bad.push("with a browser's own clock: " + e.message)); b.stop(); await null; await null; want("with a browser's own clock it runs and ends", end === false && !sheets, `${end} ${sheets}`) } catch (e) { bad.push("with a browser's own clock: " + e.message) } finally { globalThis.setTimeout = set; globalThis.clearTimeout = clear; sheets = 0; ears.clear() } }
{
  let b = make(On.Bitten), over = null; want("before its drawings are there it doesn't begin", await b.plays() === false && !sheets); want("it can be shown", await b.ready()); b.plays().then(o => over = o); want("its first drawing is there at once", sheets === 1 && seen() === at[0])
  await runs(5320 + 7000 + 20); want("the picture at 7 seconds", seen() === at[168], seen()); await runs(1e9); await null; want("it ends by itself, and nothing of it stays", over === true && !sheets && !ears.size && !queue.length, `${over} ${sheets} ${ears.size}`); want("it takes as long as it takes", Math.abs(now - 5320 - LONG * 1000) < 90, `${now - 5320}`)
  want("its last drawing is the last one seen", seen() === at[film.times.at(-1)]); want("every sound once", heard.length === CUES.length, `${heard.length}`); want("every sound is asked for early enough", heard.every(h => h[1] >= 150), `${Math.min(...heard.map(h => h[1]))}`); want("every sound at its moment", heard.every((h, i) => Math.abs(h[2] - 5320 - CUES[i][0] * 1000) < .01))
  b.plays().then(o => over = o); over = null; await runs(now + 6000); b.stop(); await null; want("broken off it's gone at once, and silent", over === false && !sheets && !queue.length && !ears.size && hushed.length > 0); b.stop(); want("breaking it off twice breaks nothing", !sheets)
  b = make(On.Bitten); await b.ready(); b.plays().then(o => over = o); over = null; await runs(5320 + 7000, 260); const t = (now - 5320) * .024, right = film.times.filter(x => x <= t).at(-1); want("a slow device leaves drawings out, the sound doesn't run away", seen() === at[right], `${t}`)
  document.hidden = true; for (const f of [...ears]) f(); await null; want("nobody looks: it's over", over === false && !sheets && !ears.size); document.hidden = false
}
// the switch, off: the same file with that one word changed, and its drawings beside it, which say so when somebody fetches them
try {
  const off = await copy("off", false), b = make(off.Bitten); globalThis.fetched = false
  want("switched off it isn't ready and never begins", off.PLAYS === false && await b.ready() === false && await b.plays() === false && !sheets && !heard.length && !b.film && !globalThis.fetched)
} finally { rmSync(alone, {recursive: true}) }
const callers = readdirSync(ui).filter(f => f.endsWith(".js") && f !== "bitten.js" && /["']\.\/bitten(-film)?\.js["']/.test(readFileSync(`${ui}/${f}`, "utf8")))
console.log(bad.length ? bad.map(b => "NOT RIGHT: " + b).join("\n") : `the creature becomes the gauntlet: ${film.times.length} drawings in ${film.list.length} colours, ${CUES.length} sounds, both ways of its switch, called by ${callers.join(", ") || "nobody yet"}`); process.exit(bad.length ? 1 : 0)
