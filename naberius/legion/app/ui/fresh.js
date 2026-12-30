// New versions of this app: the page "Version" in the settings, what's new, once, and the question when one lay here already. The shell does the rest by itself (SHELL.md, "version").
import {el} from "./dom.js"
import {Main, store} from "./main.js"
import {row} from "./pages.js"
import {sign, line} from "./small.js"
const AGES = 600_000, MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], EARLY = 8000
export const called = n => `${Math.floor(n / 100) + 1}.${Math.floor(n / 10) % 10}.${n % 10}`           // 5 is 1.0.5, 15 is 1.1.5, 20 is 1.2.0, 100 is 2.0.0
export const from = date => { const d = /^\d{4}-(\d\d)-(\d\d)$/.exec(date || ""); return d ? `${MONTHS[d[1] - 1]} ${+d[2]}` : "" }
const here = v => v.step === "ready" || v.step === "asks", wrong = v => v.step === "asks" || v.failed ? "" : v.words, lost = v => v.failed > 0 && !here(v) && v.step !== "putting", first = w => w.split(/\. (?=[A-Z])| \(/)[0].replace(/\.$/, ""), rest = w => /^\. ?(.*)/.exec(w.slice(first(w).length))?.[1]
// Whether Legion opens again by itself, only the device itself can show. Until it has done so once, there's a way out beside the promise
// wrong: with finding or fetching it. If it was with putting it in, v.failed is its number. lost: Android has refused it, and it's gone
// row: the page "Version" is open, and its row says already that it's going in
const doubt = v => v.proven ? "" : " If not, open it.", goes = (v, row) => (row ? "" : `${called(v.there)} is going in now. `) + (v.returns ? `Legion opens again by itself.${doubt(v)}` : "When Legion has closed, open it again.")
Object.assign(Main.prototype, {
  // Called with every change of how things stand
  async newer() {
    const v = this.st?.version; if (!v || !this.st.linked) return
    const was = this.stood || {}; this.stood = {step: v.step, words: v.words}; this.page?.newer?.(); if (v.step === "putting" && was.step !== "putting") this.tells(goes(v, !!this.page?.newer)); if (v.words && v.words !== was.words && v.step !== "asks" && this.wished) { this.wished = false; this.tells(v.words, !v.away) }
    if (v.open && !this.reborn) return this.page && this.reopened(); if (this.telling) return; const news = v.new?.length && !this.told, there = this.page?.newer, once = v.step === "ready" && (!v.may || v.waits) && !this.offered && !there && performance.now() - this.began < EARLY
    if (news && there && (this.geo.side || this.geo.up)) { this.told = true; Shell.update("seen"); return this.bell() }              // that page has it beside the list, if there is room beside it
    if (!news && !once) return; this.telling = true; while (this.layers.asking || this.torn) await new Promise(r => setTimeout(r, 500))
    if (news) { this.told = true; const c = await this.layers.choose(`This is version ${called(v.number)}`, [{name: "Good"}, {name: "Patch notes", less: "All that's new, point by point"}], {text: v.new.join(" ")}); Shell.update("seen"); this.bell(); if (c?.name === "Patch notes") this.noted() }
    else { this.offered = true; await this.renew() }
    this.telling = false; this.newer()
  },
  // Whatever was said about versions before is over as soon as something else is said about them: "Nothing newer" doesn't stand beside "1.0.3 is ready".
  // On the page "Version" the whole reason stands beside the list, so a long one needn't lie over it
  tells(words, bad) {
    if (!words) return; const S = this.saying ||= {}, k = bad ? "bad" : "good", on = bad && this.shownBeside(), no = this.st.version.failed, short = on ? "That didn't work." : ""; if (on && no) words = `${called(no)} didn't go in.`; for (const x in S) if (S[x]?.about && S[x].about === S[x].e.textContent) { clearTimeout(S[x].t); S[x].e.remove(); S[x] = null }
    this.say(words, bad, "", short); const now = S[k]?.e.textContent; if (now && (now === words || now === short)) S[k].about = now
  },
  // The page "Version" is open, with room for a reason beside its rows
  shownBeside() { return !!this.page?.newer && !!(this.geo.side || this.geo.up) },
  // The whole list, with the settings behind it
  noted() { const s = this.settingsPage(); this.open(s, s.row("Patch notes")); this.open(this.patchPage()) },
  bell() { if (this.st.can.notify === false && !store("bell")) { store("bell", 1); this.say("Next time it can tell you by itself: allow Legion's notifications in Android's settings.") } },
  // It has come back from "Apply new update": there it opens, once, with the settings behind it
  reopened() { this.reborn = true; const s = this.settingsPage(); this.open(s, s.row("Version")); this.open(this.versionPage(true), 1); this.tells(`Done. This is ${called(this.st.version.number)} now.`); Shell.update("opened"); this.newer() },
  async renew() {
    const v = this.st.version, c = await this.layers.choose(`Version ${called(v.there)} is ready`, [{name: "Later", less: v.may ? "It goes in by itself a minute after you've left Legion with Home" : ""}, {name: "Now", less: !v.may ? "" : v.returns ? "Legion closes and opens again by itself." + doubt(v) : "Legion closes, then you open it again"}], {text: v.may ? "" : "Android asks you once if Legion may renew itself. Switch that on and go back. From then on it does it alone."})
    if (c?.name === "Now") return this.apply(true)
  },
  // heard: gives whether that page is still there and its row says it now. Otherwise it's told: no press goes without an answer
  async check(heard) {
    const v = this.st.version; if (v.step === "putting") return this.tells(goes(v, !!this.page?.newer)); if (this.looking) return this.tells(v.step === "fetching" ? `${called(v.there)} is still coming.` : "The mother box is still being asked.")
    this.looking = true; this.page?.newer?.(); try { const [r] = await Promise.all([Shell.update("look"), new Promise(r => setTimeout(r, 500))]); const told = heard(r), page = !!this.page?.newer, beside = this.shownBeside(); if (!told || !r.ok && !beside) this.tells(page && !r.ok && beside ? first(r.why) + "." : r.words, !r.ok && !r.away) } finally { this.looking = false; this.page?.newer?.() }
  },
  // sure: they have just read what Android will ask them
  async apply(sure) {
    const v = this.st.version, n = called(v.there); if (v.step === "putting") return this.tells(goes(v, !!this.page?.newer)); if (v.step === "fetching") return this.tells(`${n} is still coming. It can go in when all of it is here.`)
    if (!here(v)) return this.tells(v.there > v.number ? `${n} isn't here yet. Check for new update first.` : "Nothing to apply yet. Check for new update first."); if (!v.may && !sure) return this.renew()
    this.wished = true; const r = await Shell.update("now"); this.tells(r.words, !r.ok)
  },
  // What only the owner can switch on. Android's page opens when they say so, never by itself
  async allows(what) {
    const c = await this.layers.choose("Android wants a yes from you, once", [{name: "Not now"}, {name: "Open Android's page"}], {at: 1, text: what === "may" ? "Android only lets an app update itself with this switch on. It's called “Install unknown apps”: switch on “Allow from this source” there and go back. Without it no new version goes in." : "Android only lets an app open itself with this switch on. It's called “Display over other apps”: pick Legion in the list there, switch it on and go back. Without it you open Legion yourself after an update."})
    if (c?.name !== "Open Android's page") return; const r = await (what === "may" ? Shell.update("may") : Shell.allow("sign")); this.tells(r.words, !r.ok)
  },
  // done: it has just come back from "Apply new update", and says so until this page is left
  versionPage(done) {
    const M = this, v = () => M.st.version || {}; let asked = null, online = M.st.online, t = 0
    const sleeps = () => !M.st.online && M.st.why === "silent" && M.st.can.wake
    const last = () => asked && Date.now() - asked.at < AGES ? asked : null      // an answer gets old. The Thor may have slept in between, so it's the clock on the wall that counts
    const shows = () => { const a = v(); return last()?.ok === false && !wrong(a) && !(a.there > a.number && !lost(a)) }      // the row says why nobody knows, and not something else
    const known = (a, n) => a.moment ? [first(a.words)] : a.step === "fetching" ? [`${n} is coming, ${a.part || 0} %`] : M.looking ? ["Asking the mother box ..."] : wrong(a) ? [first(wrong(a)), !a.away] : a.there > a.number && !lost(a) ? [here(a) || a.step === "putting" ? `${n} is ready` : `${n} is out, but it isn't here yet`] : last() && !(last().ok && lost(a)) ? last().ok ? ["Nothing newer"] : [first(last().why), !last().away] : [lost(a) ? `Press here to fetch ${called(a.failed)} again` : "Press here to ask the mother box"]
    const can = (a, n) => a.failed && a.words ? a.reason ? a.words : first(a.words) : a.step === "putting" ? `${n} is going in now` : !here(a) ? a.step === "fetching" ? "As soon as all of it is here" : done ? `Done. This is ${called(a.number)} now.` : "Nothing to apply yet" : a.wanted ? `${n} goes in when the rest is done` : a.step === "asks" ? `Android asks you about ${n}` : `${n} is ready. ` + (!a.may ? "Android wants a yes from you first." : a.returns ? "Legion closes and opens again by itself." : "Legion closes, then you open it again.")
    const R = () => { const a = v(), n = called(a.there); return [
      {name: "Check for new update", sign: "trail", key: "Check", less: known(a, n), part: a.step === "fetching" ? a.part || 0 : -1, run: () => M.check(r => { asked = {...r, at: Date.now()}; clearTimeout(t); t = setTimeout(() => M.page?.newer?.(), AGES + 1000); return M.page === P && (r.ok || shows() || !!wrong(v()) && first(wrong(v())) === first(r.why)) })},
      {name: "Apply new update", sign: "Downloads", key: "Apply", less: [can(a, n), a.failed > 0], words: a.step === "ready" && !a.words && !a.wanted && a.may && a.returns && !a.proven && "If Legion doesn't open again by itself, open it.", dim: !here(a) && a.step !== "putting", run: () => M.apply()},
      {name: "Patch notes", sign: "patched", key: "Open", less: ["What each version brought"], run: () => M.open(M.patchPage())},
      !a.may && {name: "Let Legion update itself", sign: "helm", key: "Open", less: ["Android asks you for this once"], words: "Android lets Legion put its own new versions in as soon as you've said yes to it.", run: () => M.allows("may")},
      !a.returns && Shell.allow && {name: "Open again after an update", sign: "helm", key: "Open", less: [`By itself. Android asks you for this once${a.may ? "" : ", too"}`], words: "Legion closes for an update. With a yes from you Android lets it open again by itself. Without it you open it yourself.", run: () => M.allows("sign")}].filter(Boolean) }
    const wakes = () => { if (!M.pages.includes(P)) return document.removeEventListener("visibilitychange", wakes); if (!document.hidden && M.page === P) P.newer() }; document.addEventListener("visibilitychange", wakes)
    // tellsOff: that the PC doesn't answer stands in the first row already, so the note at the top needn't say it, too
    const P = {tool: "gear", under: true, tellsOff: () => (v().moment || shows()) && M.st.why === "silent", newer() { if (M.st.online && !online && !asked?.ok) asked = null; online = M.st.online; M.refresh(); M.keys() }, count: () => R().length, item: () => null, title: () => ({name: `Version ${called(v().number)}`, way: ["Settings"], right: from(v().date) && `from ${from(v().date)}`}),
      // what can't be done yet is dim, but why it can't is to be read
      draw(r, i) { const x = R()[i]; r.key = ""; if (!x) return; row(r, sign(x.sign), x.name, x.less[0], "", x.less[1]); r.firstChild.classList.add("wide"); if (x.part >= 0) { const b = el("i"); b.style.width = x.part + "%"; b.style.setProperty("--fire", line("box")); r.append(el("div", {class: "ember"}, b)) } if (x.dim) for (const e of r.querySelectorAll(".icon, .name")) e.style.opacity = .55 },
      side: i => { const a = v(), told = a.brought || [], tiny = {style: {"font-size": "12.5px"}}, small = told.join("").length > 360 && tiny, bad = wrong(a), l = last(), why = R()[i]?.words || bad || shows() && l.why; if (a.failed && !R()[i]?.words) return [el("p", {}, a.why || rest(a.words) || a.words), a.reason && el("p", tiny, a.reason[0].toUpperCase() + a.reason.slice(1) + ".")]; return why ? el("p", {class: bad === why && !a.away && "bad"}, why === R()[i]?.words ? why : rest(why) || why) : [told.length > 0 && el("h2", {}, `New in ${called(a.number)}`), told.map(w => el("p", small || {}, w))] },
      keys: i => [["a", R()[i]?.key || "Check", !!R()[i]?.dim || i === 1 && v().step === "putting"], sleeps() && ["x", "Wake it"], ["b", "Back"]].filter(Boolean), now: () => true, press(b, i) { if (b === "a") return R()[i]?.run(); if (b === "x" && sleeps()) return M.wake(); if (b === "b") M.back() }}
    return P
  },
  versionRow() {
    const v = () => this.st.version || {}
    return Shell.update && ["Version", () => here(v()) ? `${called(v().there)} is ready` : v().step === "fetching" ? "a new one comes" : v().step === "putting" ? "going in now" : !v().number ? "" : v().may ? called(v().number) : called(v().number) + ", needs a yes", () => this.open(this.versionPage()), "shed",
      () => [`This is version ${called(v().number)}${from(v().date) && `, from ${from(v().date)}`}.`, v().may ? "New ones come from the mother box and go in when you've left Legion." : "So that new ones go in by themselves, Android wants a yes from you, once.", "Press here to check for a new one, or to put it in now.", v().words].filter(Boolean).join(" "), false, "Open"]
  }
})
