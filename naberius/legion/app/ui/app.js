// The beginning. The same page runs on both screens; the shell says which part this one has.
import {hears, says} from "./pages.js"
import "./fire-page.js"
import "./screen.js"
import "./failed.js"
import {Main, PLACE} from "./main.js"
import {row} from "./row.js"
import {Upper} from "./rare/upper.js"
import {taps} from "./taps.js"
taps()
const page = document.getElementById("page")
// What the PC told last. It stays when the cave and the files take turns in this page
const news = {errands: [], vessel: [], ledger: 0}
const take = n => {
  if (n.lands) PLACE.box = n.lands.replace(/, ([^,]+)$/, ", in the folder $1"); return hears(news, n)
}
const boot = async () => {
  await Shell.ready; let main = null, cave = null, Cave = null, Lower = null, next = null, busy = null, began
  const one = async s => {
    if (s.role === "cave") {                          // what is only for the files, and old by the time they come, isn't kept for them
      if (cave) return cave.screens(s); if (!Cave) { [{Cave}, {Lower}] = await Promise.all([import("./below.js"), import("./rare/lower.js")]); if (next) return }
      main?.stop(); main = window.main = row.page = null; page.replaceChildren(); document.documentElement.dataset.role = s.role; for (const k of ["Button", "Shared", "Words"]) Shell["on" + k] = () => {}; Shell.onSeen = null; cave = new Cave(page); cave.heard = take; await cave.start({state: Shell.state(), copies: Shell.copies()}); new Lower(cave); return waits(cave)
    }
    document.documentElement.dataset.role = s.role; if (main) return main.screens(s)
    const was = !!cave; cave?.stop(); cave = null; for (const k of ["Tell", "Sense", "Numbers", "He", "Tear"]) Shell["on" + k] = null; page.replaceChildren(); main = window.main = new Main(page); main.news = news; row.page = main; wire(main); began = main.start({state: Shell.state(), copies: Shell.copies()}); new Upper(main, {again: was}); const see = Shell.sight(); if (was && see.state !== "none") main.sight(see)
    if (was) { if (row.untold) main.refused(...row.untold); row.untold = null; for (const s of Shell.shares()) main.shared(s) }
  }
  // One after the other. The screens may change while the cave is still being fetched: then only the last word counts
  const roles = s => { next = s; return busy ||= (async () => { try { while (next) { const s = next; next = null; await one(s) } } finally { busy = null } })() }
  Shell.onScreens = roles; await roles(Shell.screens())
  setTimeout(row.back, cave ? 15000 : 0)              // what others left waiting. The files ask at once: they can say it. The cave only takes what they didn't, when it alone was gone for a moment
  await began; document.documentElement.dataset.ready = "1"
}
// While he sits here, what the files of this page have sent goes on: the next hundred, when there's room. The page above knows how many still wait, and can stop them
const waits = cave => {
  let told = -1; const says = () => { if (row.list.length !== told) Shell.tell({row: told = row.list.length}) }, goes = () => { row.heard(); const p = row.pour(); says(); p.then(says) }, also = (k, f) => { const g = Shell["on" + k]; Shell["on" + k] = (...a) => { f(...a); g?.(...a) } }
  also("Copy", goes); also("State", goes); also("Tell", w => { if (w?.stop) { row.stop(); says() } }); goes()
}
const wire = m => { Shell.onTell = w => { if (w?.row != null) { m.below = w.row; m.badges() } if (w?.refused) m.refused(...w.refused); if (w?.typed !== undefined) m.layers.pen?.told(w.typed) }; Shell.onGiven = id => m.given(id); Shell.onState = s => m.state(s); Shell.onCopy = j => m.copied(j); Shell.onForgot = ids => m.forgot(ids); Shell.onButton = b => m.button(b); Shell.onShared = s => { if (m.torn || m.waits) Shell.unsee(); m.shared(s) }; Shell.onSight = s => m.sight(s); Shell.onSeen = s => m.watched(s); Shell.onWords = w => m.say(w.words, w.bad); Shell.onNews = n => { const ended = take(n); if (!n.all) { for (const e of ended) if (e.from === "thor" && e.state !== "stopped" && m.page?.tool !== "box") m.say(says(e), e.state === "failed"); if (n.heads) m.devices() } m.badges(); if (m.page?.tool === "box") m.page.changed() } }
boot()
