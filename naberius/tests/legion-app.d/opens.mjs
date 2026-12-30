// From one page to the next: whatever stood there before, the new page shows its own lines, as many as it has, and nothing of the old one. Out of a folder of pictures (several abreast) from every depth, out of a plain list, and back again. The real page with the pretend shell. opens.mjs FOLDER_OF_UI
import {launch, until} from "./rare/pair.mjs"
const L = await launch(process.argv[2], {windows: false}), bad = []; let all = 0; const want = (what, ok, more = "") => { all++; if (process.env.LOUD) console.log(ok ? "ok    " : "WRONG ", what, more); if (!ok) bad.push(`${what} ${more}`.trim()) }
const w = await L.open({low: false, query: "role=only&slow=0"}), p = w.top, at = (f, a) => p.evaluate(f, a)
await until(() => at(() => main.page?.count() > 0))
await at(() => {
  const M = main, sleep = window.sleep = ms => new Promise(r => setTimeout(r, ms)), folder = async at => { const P = M.filesPage(at); M.open(P); await P.load(); return P }
  window.pages = {Settings: () => M.open(M.settingsPage()), "Passed through": () => M.open(M.ledgerPage()), Copies: () => M.open(M.copiesPage()), Errands: () => M.open(M.errandsPage()), "What didn't work": () => M.open(M.failedPage()), "a short folder": () => folder("box:/Documents"), "an empty folder": () => folder("box:/Downloads/Legion"), "another wall": () => folder("box:/Pictures/Wallpapers")}
  window.from = {"a plain list": "box:/+D/Films", "a wall": "box:/Pictures/Phone", "a wall of all sorts": "box:/Downloads/Old phone"}
  window.home = async () => { await M.device("box"); await sleep(30) }
  window.rest = async () => { for (let i = 0, was = ""; i < 40; i++) { await sleep(50); for (let k = 0; k < 3; k++) await new Promise(requestAnimationFrame); const now = JSON.stringify(stood()); if (now === was && !M.going) return; was = now } }
  // What stands there, in the order of the lines. Words that are spells just now count as what they mean
  window.stood = () => { const L = M.list, r = [...L.rows].sort((a, b) => a[0] - b[0]); return {n: L.n, count: M.page.count(), i: L.i, wall: !!L.wall, should: !!M.page.wall, lines: r.map(([i, e]) => i + " " + (e.word?.name || e.word?.text || (e.getAttribute("aria-label") || e.textContent)).trim().slice(0, 60)), high: Math.round(L.box.scrollTop), on: r.filter(([, e]) => !e.isConnected).length} }
  window.goes = async (n, f, down) => {
    await home(); const P = await folder(from[f]); await sleep(60); if (down) { M.list.go(down); await rest() } const old = stood(), errors = [], hear = e => errors.push(e.message || String(e.reason)); addEventListener("error", hear); addEventListener("unhandledrejection", hear)
    try { await pages[n]() } catch (e) { errors.push(e.message) } await rest(); const now = stood(); let back = null; if (M.page !== P) { try { M.back() } catch (e) { errors.push("back: " + e.message) } await rest(); back = stood() } removeEventListener("error", hear); removeEventListener("unhandledrejection", hear); return {old, now, back, errors, same: M.page === P}
  }
})
for (const n of await at(() => Object.keys(pages))) {
  const plain = await at(n => goes(n, "a plain list", 0), n)
  for (const f of await at(() => Object.keys(from))) for (const down of [0, 12, 35, 1200]) {
    const r = await at(([n, f, d]) => goes(n, f, d), [n, f, down]), what = `out of ${f}, ${down} down, to ${n}`
    want(`${what}: no error`, !r.errors.length, r.errors.join(" / "))
    want(`${what}: as many lines as the page has`, r.now.n === r.now.count && r.now.wall === r.now.should && !r.now.on, JSON.stringify({...r.now, lines: r.now.lines.length}))
    want(`${what}: the same lines as always, from the top`, r.now.lines.join("|") === plain.now.lines.join("|") && r.now.i === plain.now.i && r.now.high === plain.now.high, JSON.stringify([r.now.i, r.now.high, r.now.lines.slice(0, 3), plain.now.i, plain.now.high, plain.now.lines.slice(0, 3)]))
    want(`${what}, and back: where one was`, r.same && r.back && r.back.i === r.old.i && r.back.n === r.old.n && r.back.high === r.old.high && r.back.lines.join("|") === r.old.lines.join("|"), JSON.stringify([r.same, r.old.i, r.back?.i, r.old.high, r.back?.high, r.old.lines[0], r.back?.lines[0]]))
  }
}
// Through a short page into a long one, and pressed before the next picture was drawn: the list goes to the line one has chosen, exactly as far as with a pause in between (a very busy machine showed it)
const pressed = await at(async () => {
  const M = main, P = M.filesPage(from["a plain list"]), out = []; M.open(P); await P.load(); await rest(); const L = M.list, n = L.n, is = () => [L.i, L.rows.has(L.i), Math.round(L.box.scrollTop)].join(" ")
  for (const [what, lengths] of [["the same length", [n]], ["a short one in between", [3, n]], ["an empty one in between", [0, n]], ["a shorter one", [20]]]) {
    L.set(lengths.at(-1), 0, 0); await rest(); L.go(L.n - 1); await rest(); const calm = is()
    L.set(n, 0, 0); await rest(); L.go(n - 1); await rest(); for (const k of lengths) L.set(k, 0, 0); L.go(L.n - 1); await rest(); out.push([what, calm, is()])
  }
  return out
})
for (const [what, calm, quick] of pressed) want(`opened and pressed in one picture, ${what}: the list goes where one has pressed`, calm === quick && calm.includes("true"), calm + " / " + quick)
want("no errors in the page", !L.errors.length, [...new Set(L.errors)].join(" "))
await L.close(); if (bad.length) { console.log(`From page to page: ${bad.length} of ${all} wrong\n  ` + bad.slice(0, 40).join("\n  ")); process.exit(1) } console.log(`From page to page: ${all} things are as they should be.`)
