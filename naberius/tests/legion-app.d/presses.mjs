// Down and then A in one go, as somebody does who knows the way: with the buttons A always does what the line one has gone to does, at once, whether one can read its word yet or not, and also as the last of several quick presses.
// In the settings, on "What it answers to" and in a folder. A held Down presses nothing, and the finger's touches are what they always were. presses.mjs FOLDER_OF_UI
import {launch} from "./rare/pair.mjs"
const L = await launch(process.argv[2], {windows: false}), GAPS = [0, 30, 60, 100, 150, 250], bad = []; let all = 0
const want = (what, ok, more = "") => { all++; if (process.env.LOUD) console.log(ok ? "ok    " : "WRONG ", what, more); if (!ok) bad.push(`${what} ${more}`.trim()) }
const PLAYS = async ([where, gaps]) => {
  const M = window.main, sleep = ms => new Promise(r => setTimeout(r, ms)), key = (name, down, again = false) => Shell.onButton({name, down, again}), press = name => { key(name, true); key(name, false) }, out = {lost: [], blind: 0, spells: 0, n: 0, held: [], finger: []}; let did = "", swaps = 0
  const row = i => M.list.rows.get(i), says = i => { const e = row(i)?.querySelector(".end"); return e?.querySelector("[aria-label]")?.getAttribute("aria-label") ?? e?.textContent }, quiet = async () => { for (let i = 0; i < 100 && ([...document.querySelectorAll("[data-spell]")].some(e => e.spell.run || e.spell.held) || M.going); i++) await sleep(40); await sleep(260) }
  M.open(M.settingsPage()); Shell.swap = () => { swaps++ }; if (where === "answers") { M.open(M.firePage()); M.list.go(5); await quiet(); press("a") }
  if (where === "files") { await M.device("box"); M.open(M.filesPage("box:/Downloads")); await M.page.load(); await quiet(); M.open = p => { did = p.at }; M.look = f => { did = f.at }; M.keep = () => {}; M.page.load = async () => {} } await quiet()
  // Lines that switch something with this one press. Those that open something have a word of their own for A, and counted at once before (spell.mjs)
  const P = M.page, lines = [...Array(P.count()).keys()].filter(i => i && (where === "files" ? P.items[i] && !P.items[i].run && i < 8 : P.keys(i)[0][1] === "Change")); if (where === "answers") lines.push(0)
  const state = i => where === "files" ? did : [says(i), swaps].join(), before = i => { did = ""; return state(i) }, right = (i, was) => where === "files" ? did === P.items[i].at : state(i) !== was, name = i => where === "files" ? P.items[i].name : row(i).querySelector(".name").textContent
  // On its own, longer than the 300 ms after which nobody is running any more, and as the last of several quick ones
  for (const [rest, all] of [[480, gaps], [120, [0, 30, 100]]]) for (const gap of all) for (const i of lines) {
    M.list.go(i ? i - 1 : P.count() - 1); if (rest < 300) { await sleep(320); press("up"); press("down") } await sleep(rest); press("down"); if (gap) await sleep(gap)
    const w = row(i)?.word; let was = before(i); out.n++; if (w && rest > 300) { out.spells++; if (!w.told) out.blind++ } press("a"); await sleep(50); const one = M.list.i === i && right(i, was) && (!row(i).word || row(i).word.told); was = before(i); press("a"); await sleep(50); if (!one || !right(i, was)) out.lost.push(`${name(i)}, ${gap} ms${rest < 300 ? " while running" : ""}`)
  }
  // Held, it runs down the list, and let go of it stands. Nobody has pressed A
  M.list.go(0); await quiet(); const set = Shell.set; let sets = 0; Shell.set = o => { sets++; return set(o) }; swaps = 0; const page = M.page, at = lines.map(i => [i, before(i)]); key("down", true); await sleep(400); for (let k = 0; k < 9; k++) { key("down", true, true); await sleep(60) } key("down", false); const stood = M.list.i; await sleep(900)
  if (sets || swaps || did || M.page !== page || M.layers.top) out.held.push(`${sets} set, ${swaps} swapped, ${did}`); if (M.list.i !== stood || !stood) out.held.push(`from ${stood} to ${M.list.i}`); M.list.go(0); await quiet(); for (const [i, was] of at) if (row(i) && state(i) !== was) out.held.push(name(i)); Shell.set = set
  // A finger. A line that switches does so with the first touch, a folder opens with it; a file is only gone to, and the second touch looks at it
  const touch = i => row(i).querySelector(".txt").click(); for (const i of lines.filter(i => i && row(i)).slice(0, 4)) { M.list.go(0); await quiet(); let was = before(i); touch(i); await sleep(60); const f = where === "files" && P.items[i], first = right(i, was), there = M.list.i === i; was = before(i); touch(i); await sleep(60); const second = right(i, was); if (!there || first !== (!f || f.kind === "folder") || !second) out.finger.push(`${name(i)}: ${there ? "" : "not there, "}first ${first}, second ${second}`) }
  return {...out, lines: lines.length, kinds: new Set(lines.slice(0, 4).map(i => P.items?.[i].kind === "folder")).size}
}
// Opened one after the other, and only then played beside each other: a busy computer doesn't get three of them up at once
const pages = []; for (const where of ["settings", "answers", "files"]) pages.push([where, await L.open({low: false, query: "role=only&clear&fire"})])
for (const [where, r] of await Promise.all(pages.map(async ([where, F]) => [where, await F.top.evaluate(PLAYS, [where, GAPS])]))) {
  const name = {settings: "the settings", answers: "what it answers to", files: "a folder"}[where]; if (process.env.LOUD) console.log(name, JSON.stringify(r))
  want(`${name}: down and A in one go, and the line one has gone to does it, its word there with it`, !r.lost.length, `${r.lost.length} of ${r.n}: ${r.lost.slice(0, 8).join("; ")}`); want(`${name}: enough lines`, r.lines >= (where === "answers" ? 8 : where === "files" ? 4 : 6), r.lines)
  if (where !== "files") want(`${name}: most of them before one could read it`, r.blind > r.spells / 2, `${r.blind} of ${r.spells}`); want(`${name}: held and let go of, nothing is pressed`, !r.held.length, r.held.join("; ")); want(`${name}: a finger as ever`, !r.finger.length && r.kinds === (where === "files" ? 2 : 1), `${r.finger.join("; ")} ${r.kinds}`)
}
want("no errors in the page", !L.errors.length, L.errors.join(" ")); await L.close(); if (bad.length) { console.log("Presses:\n  " + bad.join("\n  ")); process.exit(1) } console.log(`Presses: ${all} things are as they should be.`)
