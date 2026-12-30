// New versions of this app: what's new, once; the one question Android has; and the line in the settings. The shell does the rest by itself (SHELL.md, "version").
import {Main, store} from "./main.js"
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], EARLY = 8000
export const called = n => `${Math.floor(n / 100) + 1}.${Math.floor(n / 10) % 10}.${n % 10}`           // 5 is 1.0.5, 15 is 1.1.5, 20 is 1.2.0, 100 is 2.0.0
const from = date => { const d = /^\d{4}-(\d\d)-(\d\d)$/.exec(date || ""); return d ? `${+d[2]} ${MONTHS[d[1] - 1]}` : "" }
Object.assign(Main.prototype, {
  // Called with every change of how things stand
  async newer() {
    const v = this.st?.version; if (!v || !this.st.linked || this.telling) return
    const news = v.new?.length && !this.told, once = v.step === "ready" && (!v.may || v.waits) && !this.offered && performance.now() - this.began < EARLY; if (!news && !once) return
    this.telling = true; while (this.layers.asking || this.torn) await new Promise(r => setTimeout(r, 500))
    if (news) { this.told = true; await this.layers.choose(`This is version ${called(v.number)}`, [{name: "Good"}], {text: v.new.join(" ")}); Shell.update("seen"); if (this.st.can.notify === false && !store("bell")) { store("bell", 1); this.say("Next time it can tell you by itself: allow Legion's notifications in Android's settings.") } }
    else { this.offered = true; await this.renew() }
    this.telling = false; this.newer()
  },
  async renew() {
    const v = this.st.version, c = await this.layers.choose(`Version ${called(v.there)} is here`, [{name: "Later", less: v.may ? "It goes in by itself a minute after you've left Legion with Home" : ""}, {name: "Now", less: v.may ? "Legion closes. If it doesn't come back by itself, open it again" : ""}], {text: v.may ? "" : "Android asks you once if Legion may renew itself. Switch that on and go back. From then on it does it alone."})
    if (c?.name === "Now") { const r = await Shell.update("now"); if (r.words) this.say(r.words, !r.ok) }
  },
  versionRow() {
    const v = () => this.st.version || {}, ready = () => v().step === "ready" || v().step === "asks"
    return Shell.update && ["Version", () => ready() ? `${called(v().there)} is here` : v().step === "fetching" ? "a new one comes" : v().step === "putting" ? "goes in" : !v().number ? "" : v().may ? called(v().number) : called(v().number) + ", needs a yes", async () => {
      if (!v().may && !ready()) { const r = await Shell.update("may"); return this.say(r.words, !r.ok) }
      if (!ready()) { const r = await Shell.update("look"); if (!ready()) return this.say(r.words, !r.ok) }
      return this.renew()
    }, "gear", () => [`This is version ${called(v().number)}${from(v().date) && `, from ${from(v().date)}`}.`, v().may ? "New ones come from your PC and go in when you've left Legion." : "So that new ones go in by themselves, Android wants a yes from you, once. Press here, switch it on there and go back.", v().words].filter(Boolean).join(" ")]
  }
})
