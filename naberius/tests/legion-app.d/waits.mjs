// "Turning the pages ..." and its like: whoever gets an answer at once never sees that line, whoever has to wait does. The real page with the pretend shell. waits.mjs FOLDER_OF_UI
import {launch, until} from "./rare/pair.mjs"
const L = await launch(process.argv[2], {windows: false}), bad = []; let all = 0; const want = (what, ok, more = "") => { all++; if (process.env.LOUD) console.log(ok ? "ok    " : "WRONG ", what, more); if (!ok) bad.push(`${what} ${more}`.trim()) }
const w = await L.open({low: false, query: "role=only&clear&slow=0"}), p = w.top, at = (f, a) => p.evaluate(f, a)
await until(() => at(() => main.page?.count() > 0))
await at(() => {
  const M = main, real = Shell.call.bind(Shell), sleep = window.sleep = ms => new Promise(r => setTimeout(r, ms)); window.takes = 0; window.says = null          // takes: how long every answer needs. says: what it is, if not the pretend one
  Shell.call = async (m, path, ...a) => { const t = takes, own = says?.(path); const [r] = await Promise.all([own || (path.startsWith("/look/find") ? {status: 200, hits: [{name: "film.mp4", kind: "video", size: 5e6, time: 1.79e9, at: "box:/film.mp4"}], more: ""} : real(m, path, ...a)), sleep(t)]); return r }
  M.layers.ask = async () => "film"
  window.pages = {"a folder": () => { const P = M.filesPage("box:/Documents"); M.open(P); P.load() }, "what passed through": () => M.open(M.ledgerPage()), "the search": () => M.search()}
  window.home = async () => { takes = 0; says = null; await M.device("box"); await sleep(60) }
  // For at least ms, and on a busy computer until there is something to see. Looks at every picture the page paints, from the press on: when the waiting line was to be seen, what else was said, and when the list was there
  window.look = async (go, ms) => {
    const t0 = performance.now(), o = {line: [], said: "", list: null}, e = document.querySelector(".nothing"); go()
    while (performance.now() - t0 < ms || o.list == null && !o.said && performance.now() - t0 < 6000) { await new Promise(r => requestAnimationFrame(r)); const t = Math.round(performance.now() - t0), words = e.hidden ? "" : e.querySelector("p")?.textContent || ""; if (/ \.\.\.$/.test(words)) o.line.push(t); else if (words) o.said ||= words; if (o.list == null && M.list.n > 0 && M.page.count() > 0) o.list = t }
    return {first: o.line[0] ?? null, last: o.line.at(-1) ?? null, said: o.said, list: o.list}
  }
})
for (const n of await at(() => Object.keys(pages))) {
  await at(() => home()); let r = await at(n => { takes = 60; return look(pages[n], 700) }, n); want(`${n}, answer after 0.06 s: no waiting line in any picture`, r.first == null && r.list != null && !r.said, JSON.stringify(r))
  await at(() => home()); r = await at(n => { takes = 900; return look(pages[n], 1500) }, n); want(`${n}, answer after 0.9 s: the line comes after 0.15 s and stays until the list is there`, r.first >= 145 && r.first < 600 && r.last > 800 && r.list >= 890 && r.last <= r.list + 40, JSON.stringify(r))
  await at(() => home()); r = await at(n => { takes = 40; says = () => ({status: 503, words: "It broke off."}); return look(pages[n], 500) }, n); want(`${n}, a quick no: it's said, and nobody was told to wait`, r.first == null && r.said === "It broke off.", JSON.stringify(r))
  await at(() => home()); r = await at(async n => { takes = 900; const P = main.page, o = look(pages[n], 700); await sleep(60); main.back(); const r = await o; return {...r, back: main.page === P} }, n); want(`${n}, left again before the answer: no line on the page one is on`, r.back && r.first == null, JSON.stringify(r))
}
await at(() => home()); const r = await at(() => { takes = 40; says = q => q.startsWith("/look/ledger") && {status: 200, entries: [], total: 0, says: ""}; return look(pages["what passed through"], 500) }); want("an empty list is called empty at once", r.first == null && r.said === "Nothing has passed through yet.", JSON.stringify(r))
// Out of the rail onto a page: the row of buttons below changes once, straight to what the new page can do, and never shows in between what the page underneath can do
await at(() => home()); const row = await at(async () => {
  const M = main, says = () => document.querySelector(".hints").textContent.replace(/\s+/g, " "), rows = []; takes = 120; M.toRail(); M.pickRail = M.places.findIndex(t => t.name === "Passed through"); M.railed(); M.keys(); await sleep(300)
  const first = says(); M.press("a"); for (const end = performance.now() + 600; performance.now() < end;) { await new Promise(r => requestAnimationFrame(r)); const t = says(); if (t !== (rows.at(-1) ?? first)) rows.push(t) }
  return {first, rows, there: M.page.tool || "", list: M.list.n}
}); want("out of the rail onto a page: the row of buttons changes once, straight to what that page can do", /Back to the list/.test(row.first) && row.rows.length === 1 && /Show it/.test(row.rows[0]) && row.list > 0, JSON.stringify(row))
want("no errors in the page", !L.errors.length, L.errors.join(" "))
await L.close(); if (bad.length) { console.log("Waiting lines:\n  " + bad.join("\n  ")); process.exit(1) } console.log(`Waiting lines: ${all} things are as they should be.`)
