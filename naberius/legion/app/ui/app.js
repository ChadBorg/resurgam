// The beginning. The same page runs on both screens; the shell says which part this one has.
import "./pages.js"
import "./screen.js"
import {Main, PLACE} from "./main.js"
const page = document.getElementById("page")
const boot = async () => {
  const now = await Shell.ready; let main = null, cave = null
  const roles = async s => {
    document.documentElement.dataset.role = s.role
    if (s.role === "cave") { if (!cave) { const {Cave} = await import("./below.js"); cave = new Cave(page, s); await cave.start(await Shell.ready) } else cave.screens(s); return }
    if (cave && !main) { cave.stop(); cave = null; page.replaceChildren() } if (!main) { main = new Main(page); window.main = main; wire(main); await main.start({state: Shell.state(), copies: Shell.copies()}) } main.screens?.(s)
  }
  Shell.onScreens = roles; await roles(now.screens); document.documentElement.dataset.ready = "1"
}
const wire = m => { Shell.onState = s => m.state(s); Shell.onCopy = j => m.copied(j); Shell.onForgot = ids => m.forgot(ids); Shell.onButton = b => m.button(b); Shell.onShared = s => { if (m.torn || m.waits) Shell.unsee(); m.shared(s) }; Shell.onSight = s => m.sight(s); Shell.onSeen = s => m.watched(s); Shell.onWords = w => m.say(w.words, w.bad); Shell.onNews = n => { if (n.lands) PLACE.box = n.lands.replace(/, ([^,]+)$/, ", in the folder $1"); if (n.all) m.news = {errands: n.errands || [], vessel: n.vessel || [], ledger: n.ledger}; else { for (const e of n.errands || []) { const i = m.news.errands.findIndex(x => x.id === e.id); i < 0 ? m.news.errands.unshift(e) : m.news.errands[i] = e; if (e.state === "done" && e.said && m.page?.tool !== "box") m.say(e.said) } if (n.vessel) m.news.vessel = n.vessel; if (n.heads) m.devices() } m.badges(); if (m.page?.tool === "box") m.page.changed() } }
boot()
