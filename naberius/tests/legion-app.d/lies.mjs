// "Show where it lies" and "Show it": the folder the file really lies in, with the light on the file itself. From wherever one looked for it: the first page, another folder, deep down in a wall of pictures, another device, a page of tools. Then up the folders with B, and away and back again. The real page with the pretend shell. lies.mjs FOLDER_OF_UI
import {launch, until} from "./rare/pair.mjs"
const L = await launch(process.argv[2], {windows: false}), bad = []; let all = 0; const want = (what, ok, more = "") => { all++; if (process.env.LOUD) console.log(ok ? "ok    " : "WRONG ", what, more); if (!ok) bad.push(`${what} ${more}`.trim()) }
const w = await L.open({low: false, query: "role=only&slow=0"}), p = w.top, at = (f, a) => p.evaluate(f, a)
await until(() => at(() => main.page?.count() > 0))
await at(() => {
  const M = main, sleep = ms => new Promise(r => setTimeout(r, ms)), real = Shell.call.bind(Shell), up = a => { const i = a.lastIndexOf("/"); return i > a.indexOf(":") + 1 ? a.slice(0, i) : a.slice(0, a.indexOf(":")) + ":/" }
  let hits = null, copied = null; Shell.call = async (m, path, ...a) => hits && path.startsWith("/look/find") ? {status: 200, hits, more: ""} : copied && path.startsWith("/look/ledger/open") ? {status: 200, at: copied} : real(m, path, ...a)
  window.rest = async () => { for (let i = 0, was = ""; i < 120; i++) { await sleep(50); if (M.page.waits?.()) continue; const now = JSON.stringify([M.page.at, M.page.count(), M.list.i, Math.round(M.list.box.scrollTop)]); if (now === was && !M.going) return; was = now } }
  window.stood = () => { const f = M.page.item?.(M.list.i), r = M.list.rows.get(M.list.i)?.getBoundingClientRect(), b = M.list.box.getBoundingClientRect(); return {folder: M.page.at || M.page.tool, on: f?.at, seen: !!r && r.top >= b.top - 8 && r.bottom <= b.bottom + 8, pages: M.pages.map(p => p.at || p.tool)} }
  const folder = async (at, down) => { const h = at.split(":")[0]; await M.device(h, true); M.pages = [M.pages[0]]; const P = M.filesPage(at); M.open(P); await P.load(); if (down) M.list.go(down); await rest() }
  window.starts = {"the first page": () => M.device("box"), "another folder": () => folder("box:/+D/Films", 12), "deep down in a wall": () => folder("box:/Pictures/Phone", 900), "the same folder": f => folder(up(f), 0), "another device": () => folder("go:/Pictures/Trip", 40), "Settings out of a folder": async () => { await folder("box:/Videos"); M.open(M.settingsPage()) }}
  window.ways = {
    "search, Show where it lies": async (f, dir) => { hits = [{at: f, name: f.split("/").pop(), kind: dir ? "folder" : "video", size: 5e6, time: 1.79e9}]; M.layers.ask = async () => "x"; M.search(); for (let i = 0; i < 60 && !(M.page.tool === "search" && M.page.count()); i++) await sleep(20); M.page.press("y", 0); hits = null },
    "passed through, Show it": async f => { copied = f; M.open(M.ledgerPage()); for (let i = 0; i < 60 && !M.page.count(); i++) await sleep(20); await M.page.press("a", 0); copied = null }}
  window.shows = async (way, start, f, dir) => {
    const errors = [], hear = e => errors.push(e.message || String(e.reason)); addEventListener("error", hear); addEventListener("unhandledrejection", hear); M.trail = {}; M.at = {}; await M.device("box"); await starts[start](f); await rest(); await ways[way](f, dir); for (let i = 0; i < 100 && stood().on !== f; i++) await sleep(50); await rest(); const now = stood()
    const kept = JSON.parse(localStorage.getItem("last") || "null")?.at?.[f.split(":")[0]]; await M.device(f.startsWith("thor") ? "go" : "thor"); await rest(); await M.device(f.split(":")[0]); await rest(); const again = stood(); M.page.press("b", M.list.i); await rest(); const above = stood(); removeEventListener("error", hear); removeEventListener("unhandledrejection", hear); return {now, again, above, up: up(f), errors, kept}
  }
})
// The folder one was in last time, opened straight away when Legion begins: the one above it hasn't been looked into yet
{ const r = await at(async () => { const M = main; M.trail = {}; M.at = {go: "go:/Pictures/Trip"}; await M.device("go", true); await rest(); M.page.press("b", M.list.i); await rest(); return [M.page.at, M.page.waits(), M.page.count(), M.page.item(M.list.i)?.at] }); want("begun in a folder, B: the one above has its things, and one stands on the folder", r[0] === "go:/Pictures" && !r[1] && r[2] === 11 && r[3] === "go:/Pictures/Trip", JSON.stringify(r)) }
const FILES = {"in a folder": "box:/Videos/test.mov", "two folders down": "box:/Documents/Legion/same.txt", "on the disk": "box:/+D/Films/Film 33.mkv", "in a wall of pictures": "box:/Pictures/Holiday 2026/IMG_2100.jpg", "far down, beyond the first 500": "box:/Downloads/Old phone/track_03403.mp3", "on the Go": "go:/Downloads/Notes.txt", "on the Thor": "thor:/Movies/Train.mp4", "on the first page": "box:/Music"}
for (const way of await at(() => Object.keys(ways))) for (const [where, f] of Object.entries(FILES)) for (const start of await at(() => Object.keys(starts))) {
  const r = await at(([w, s, f]) => shows(w, s, f, f === "box:/Music"), [way, start, f]), what = `${way}, a file ${where}, looked for from ${start}`
  want(`${what}: no error`, !r.errors.length, r.errors.join(" / "))
  want(`${what}: its folder`, r.now.folder === r.up, JSON.stringify([r.now.folder, r.up]))
  want(`${what}: the light is on it, and it can be seen`, r.now.on === f && r.now.seen, JSON.stringify([r.now.on, r.now.seen]))
  want(`${what}: away to another device and back: still there`, r.again.folder === r.up && r.again.on === f, JSON.stringify([r.again.folder, r.again.on]))
  if (r.up.replace(/^\w+:\//, "")) want(`${what}: B goes up, and stands on the folder`, r.above.on === r.up && r.up.startsWith(r.above.folder), JSON.stringify([r.above.folder, r.above.on]))
}
want("no errors in the page", !L.errors.length, [...new Set(L.errors)].join(" "))
await L.close(); if (bad.length) { console.log(`Where it lies: ${bad.length} of ${all} wrong\n  ` + bad.slice(0, 60).join("\n  ")); process.exit(1) } console.log(`Where it lies: ${all} things are as they should be.`)
