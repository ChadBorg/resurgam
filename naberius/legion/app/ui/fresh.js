// New versions of this app: what's new, once; the one question Android has; and the line in the settings. The shell does the rest by itself (SHELL.md, "version").
import {Main} from "./main.js"
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], EARLY = 8000
const from = date => { const d = /^\d{4}-(\d\d)-(\d\d)$/.exec(date || ""); return d ? `${+d[2]} ${MONTHS[d[1] - 1]}` : "" }
Object.assign(Main.prototype, {
  // Called with every change of how things stand
  async newer() {
    const v = this.st?.version; if (!v || !this.st.linked || this.telling) return
    const news = v.new?.length && !this.told, once = v.step === "ready" && !v.may && !this.offered && performance.now() - this.began < EARLY; if (!news && !once) return
    this.telling = true; while (this.layers.asking) await new Promise(r => setTimeout(r, 500))
    if (news) { this.told = true; await this.layers.choose(`This is version ${v.number}`, [{name: "Good"}], {text: v.new.join(" ")}); Shell.update("seen") }
    else { this.offered = true; await this.renew() }
    this.telling = false; this.newer()
  },
  async renew() {
    const v = this.st.version, c = await this.layers.choose(`Version ${v.there} is here`, [{name: "Later", less: v.may ? "It goes in by itself when you've left Legion" : ""}, {name: "Now", less: v.may ? "Legion closes. If it doesn't come back by itself, open it again" : ""}], {text: v.may ? "" : "Android asks you once if Legion may renew itself. Switch that on and go back. From then on it does it alone."})
    if (c?.name === "Now") { const r = await Shell.update("now"); if (r.words) this.say(r.words, !r.ok) }
  },
  versionRow() {
    const v = () => this.st.version || {}, ready = () => v().step === "ready" || v().step === "asks"
    return Shell.update && ["Version", () => ready() ? `${v().there} is here` : v().step === "fetching" ? "a new one comes" : v().step === "putting" ? "goes in" : v().number || "", async () => {
      if (!ready()) { const r = await Shell.update("look"); if (!ready()) return this.say(r.words, !r.ok) }
      return this.renew()
    }, "gear", () => [`This is version ${v().number}${from(v().date) && `, from ${from(v().date)}`}. New ones come from your PC and go in when you've left Legion.`, v().words].filter(Boolean).join(" ")]
  }
})
