// New versions of this app: the page "Version" in the settings, what's new, once, and the question when one lay here already. The shell does the rest by itself (SHELL.md, "version").
import {el} from "./dom.js"
import {Main, store} from "./main.js"
import {row} from "./pages.js"
import {sign, line} from "./small.js"
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], EARLY = 8000
export const called = n => `${Math.floor(n / 100) + 1}.${Math.floor(n / 10) % 10}.${n % 10}`           // 5 is 1.0.5, 15 is 1.1.5, 20 is 1.2.0, 100 is 2.0.0
const from = date => { const d = /^\d{4}-(\d\d)-(\d\d)$/.exec(date || ""); return d ? `${+d[2]} ${MONTHS[d[1] - 1]}` : "" }
const here = v => v.step === "ready" || v.step === "asks", goes = v => v.returns ? `${called(v.there)} goes in, Legion comes back by itself.` : `${called(v.there)} goes in. When Legion has closed, open it again.`
Object.assign(Main.prototype, {
  // Called with every change of how things stand
  async newer() {
    const v = this.st?.version; if (!v || !this.st.linked) return
    const was = this.stood || {}; this.stood = {step: v.step, words: v.words}; this.page?.newer?.(); if (v.step === "putting" && was.step !== "putting") this.tells(goes(v)); if (v.words && v.words !== was.words && this.wished) this.tells(v.words, true)
    if (v.open && !this.reborn) return this.page && this.reopened(); if (this.telling) return; const news = v.new?.length && !this.told, there = this.page?.newer, once = v.step === "ready" && (!v.may || v.waits) && !this.offered && !there && performance.now() - this.began < EARLY
    if (news && there && (this.geo.side || this.geo.up)) { this.told = true; Shell.update("seen"); return this.bell() }              // that page has it beside the list, if there is room beside it
    if (!news && !once) return; this.telling = true; while (this.layers.asking || this.torn) await new Promise(r => setTimeout(r, 500))
    if (news) { this.told = true; await this.layers.choose(`This is version ${called(v.number)}`, [{name: "Good"}], {text: v.new.join(" ")}); Shell.update("seen"); this.bell() }
    else { this.offered = true; await this.renew() }
    this.telling = false; this.newer()
  },
  // Whatever was said about versions before is over as soon as something else is said about them: "nobody knows" doesn't stand beside "1.0.3 is here".
  // On the page "Version" the whole reason stands beside the list, so a long one needn't lie over it
  tells(words, bad) {
    if (!words) return; const S = this.saying ||= {}, k = bad ? "bad" : "good", short = bad && this.page?.newer && (this.geo.side || this.geo.up) ? /^Nobody knows/.test(words) ? "Nobody knows right now." : "That didn't work." : ""; for (const x in S) if (S[x]?.about && S[x].about === S[x].e.textContent) { clearTimeout(S[x].t); S[x].e.remove(); S[x] = null }
    this.say(words, bad, "", short); const now = S[k]?.e.textContent; if (now && (now === words || now === short)) S[k].about = now
  },
  bell() { if (this.st.can.notify === false && !store("bell")) { store("bell", 1); this.say("Next time it can tell you by itself: allow Legion's notifications in Android's settings.") } },
  // It has come back from "Apply new update": there it opens, once, with the settings behind it
  reopened() { this.reborn = true; const s = this.settingsPage(); this.open(s, s.row("Version")); this.open(this.versionPage()); Shell.update("opened"); this.newer() },
  async renew() {
    const v = this.st.version, c = await this.layers.choose(`Version ${called(v.there)} is here`, [{name: "Later", less: v.may ? "It goes in by itself a minute after you've left Legion with Home" : ""}, {name: "Now", less: !v.may ? "" : v.returns ? "Legion closes and comes back by itself" : "Legion closes. Then open it again"}], {text: v.may ? "" : "Android asks you once if Legion may renew itself. Switch that on and go back. From then on it does it alone."})
    if (c?.name === "Now") return this.apply(true)
  },
  async check(heard) {
    const v = this.st.version; if (v.step === "putting") return this.tells(goes(v)); if (this.looking) return this.tells(v.step === "fetching" ? `${called(v.there)} is still coming.` : "Your PC is still being asked.")
    this.looking = true; this.page?.newer?.(); try { const r = await Shell.update("look"); heard(r); this.tells(r.words, !r.ok) } finally { this.looking = false; this.page?.newer?.() }
  },
  // sure: they have just read what Android will ask them
  async apply(sure) {
    const v = this.st.version, n = called(v.there); if (v.step === "putting") return this.tells(goes(v)); if (v.step === "fetching") return this.tells(`${n} is still coming. It can go in when all of it is here.`)
    if (!here(v)) return this.tells(v.there > v.number ? `${n} isn't here yet. Check for new update first.` : "Nothing to apply yet. Check for new update first."); if (!v.may && !sure) return this.renew()
    this.wished = true; const r = await Shell.update("now"); this.tells(r.words, !r.ok)
  },
  // What only the owner can switch on. Android's page opens when they say so, never by itself
  async allows(what) {
    const c = await this.layers.choose("Android wants a yes from you, once", [{name: "Not now"}, {name: "Open Android's page"}], {at: 1, text: what === "may" ? "Android calls it “Install unknown apps”. Switch on “Allow from this source” there and go back. Then new versions of Legion go in without a question." : "Android calls it “Display over other apps”. Pick Legion in the list there, switch it on and go back. Then Legion opens again by itself after an update."})
    if (c?.name !== "Open Android's page") return; const r = await (what === "may" ? Shell.update("may") : Shell.allow("sign")); this.tells(r.words, !r.ok)
  },
  versionPage() {
    const M = this, v = () => M.st.version || {}; let asked = null, online = M.st.online
    const known = (a, n) => a.step === "fetching" ? [`${n} is coming, ${a.part || 0} %`] : M.looking ? ["Asking your PC ..."] : a.words ? [a.words, true] : a.there > a.number ? [here(a) || a.step === "putting" ? `${n} is here` : `${n} is out, but it isn't here yet`] : asked ? [asked.ok ? "Nothing newer" : "Nobody knows right now", !asked.ok] : ["Press here to ask your PC"]
    const can = (a, n) => a.step === "putting" ? `${n} goes in now` : !here(a) ? a.step === "fetching" ? "As soon as all of it is here" : "Nothing to apply yet" : a.wanted ? `${n} goes in when the rest is done` : a.step === "asks" ? `Android asks you about ${n}` : !a.may ? `${n} is here, Android wants a yes from you first` : a.returns ? `${n} goes in, Legion comes back by itself` : `${n} goes in, then you open Legion again`
    const R = () => { const a = v(), n = called(a.there); return [
      {name: "Check for new update", sign: "search", key: "Check", less: known(a, n), part: a.step === "fetching" ? a.part || 0 : -1, run: () => M.check(r => { asked = r })},
      {name: "Apply new update", sign: "Downloads", key: "Apply", less: [can(a, n)], dim: !here(a) && a.step !== "putting", run: () => M.apply()},
      !a.may && {name: "Let new ones in", sign: "gear", key: "Allow", less: ["Android wants a yes from you, once"], words: "So that Legion can put its own new versions in, Android wants a yes from you, once.", run: () => M.allows("may")},
      !a.returns && Shell.allow && {name: "Let Legion come back by itself", sign: "gear", key: "Allow", less: ["Android wants a yes from you, once"], words: "So that Legion can come back by itself after an update, Android wants a yes from you, once. Without it a notification says when it's done, and you open Legion.", run: () => M.allows("sign")}].filter(Boolean) }
    return {tool: "gear", under: true, newer() { if (M.st.online && !online && !asked?.ok) asked = null; online = M.st.online; M.refresh() }, count: () => R().length, item: () => null, title: () => ({name: "Version", way: ["Settings"], right: `This is ${called(v().number)}${from(v().date) && `, from ${from(v().date)}`}`}),
      draw(r, i) { const x = R()[i]; r.key = ""; if (!x) return; row(r, sign(x.sign), x.name, x.less[0], "", x.less[1]); if (x.part >= 0) { const b = el("i"); b.style.width = x.part + "%"; b.style.setProperty("--fire", line("box")); r.append(el("div", {class: "ember"}, b)) } if (x.dim) for (const e of r.children) e.style.opacity = .55 },
      side: i => { const a = v(), told = a.brought || [], small = told.join("").length > 360 && {style: {"font-size": "12.5px"}}, why = R()[i]?.words || a.words || asked && !asked.ok && !here(a) && asked.words; return why ? el("p", {class: a.words === why && "bad"}, why) : [told.length > 0 && el("h2", {}, `New in ${called(a.number)}`), told.map(w => el("p", small || {}, w))] },
      keys: i => [["a", R()[i]?.key || "Check"], ["b", "Back"]], now: () => true, press(b, i) { if (b === "a") return R()[i]?.run(); if (b === "b") M.back() }}
  },
  versionRow() {
    const v = () => this.st.version || {}
    return Shell.update && ["Version", () => here(v()) ? `${called(v().there)} is here` : v().step === "fetching" ? "a new one comes" : v().step === "putting" ? "goes in" : !v().number ? "" : v().may ? called(v().number) : called(v().number) + ", needs a yes", () => this.open(this.versionPage()), "gear",
      () => [`This is version ${called(v().number)}${from(v().date) && `, from ${from(v().date)}`}.`, v().may ? "New ones come from your PC and go in when you've left Legion." : "So that new ones go in by themselves, Android wants a yes from you, once.", "Press here to check for a new one, or to put it in now.", v().words].filter(Boolean).join(" ")]
  }
})
