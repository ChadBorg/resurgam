// "What didn't work": what failed on the PC, the Go and the Thor, by days, the newest first. Each day has one letter to Claude, who mends Legion: "Try again" sends what's new that day.
// The sentences about what failed come from the PC (GET /failed), so the app, the Go, the PC and the phone say the same. This page shows them, and says how a letter stands.
import {el} from "./dom.js"
import {Main, YOUR} from "./main.js"
import {sign} from "./small.js"
import {row, again, steady, leaves, lines, room, tall} from "./pages.js"
import {clock, twelve, size, count} from "./kinds.js"
// The one word on the button, and what it does, small under it: nothing starts again by it
const TRY = "Try again", TELLS = "tells Claude"
// The broken sign of what failed
const KIND = {closed: "closed", copy: "twice", errand: "box", update: "helm", sight: "Desktop", sound: "sound", line: "torn"}, ASKS = 30000
const two = n => String(n).padStart(2, "0"), dated = t => { const d = new Date(t * 1000); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}` }, noon = day => new Date(day + "T12:00:00"), cap = s => s.slice(0, 1).toUpperCase() + s.slice(1), p = (t, c) => t && el("p", c ? {class: c} : {}, t)
// The PC has already put these times right for the place where it happened: they're shown as they are
const hour = s => { const t = /T(\d\d):(\d\d)/.exec(s); return t ? twelve(+t[1], +t[2]) : "" }
const whose = l => YOUR[l.head] || "another device"
export const failing = r => (r?.days || []).find(d => d.day === dated(r.clock))?.lines.length || 0
Object.assign(Main.prototype, {
  // How many different things failed today, for the line in Settings. As long as it doesn't know, the line says nothing
  async wrongs(then) { const r = await Shell.call("GET", "/failed"); if (r.status === 200) { this.wrong = failing(r); then?.() } },
  // from: what somebody came from, {kind, id, name, time}: the page opens on its line
  failedPage(from) {
    const M = this; let F = null, bad = "", all = [], going = false, rests = 0
    const today = () => dated(F.clock), before = () => dated(new Date(F.clock * 1000).setHours(-12) / 1000), date = (d, how) => noon(d).toLocaleDateString("en-US", {month: "long", day: "numeric", ...how}), named = d => d === today() ? "Today" : d === before() ? "Yesterday" : date(d, {weekday: "long"}), when = t => { const d = dated(t); return d === today() ? clock(t) : `${d === before() ? "yesterday" : date(d)}, ${clock(t)}` }, things = n => count(n, "thing")
    const isDay = x => !!x && !x.l && !x.more && !x.left, id = x => !x ? "" : x.left ? "left" : x.l ? "l" + x.l.id : (x.more ? "m" : "d") + x.d.day
    const flat = () => F.days.flatMap(d => [{d}, ...d.lines.map(l => ({d, l})), ...(d.beyond ? [{d, more: d.beyond}] : [])]).concat(F.left ? [{left: F.left}] : [])
    const rows = steady(M, i => id(all[i])), STATE = {waits: t => "The letter waits" + (t.new ? "" : ", your Go is off"), there: t => "Sent to Claude" + (t.new ? "" : `, ${when(t.when)}`), answered: t => "Claude has answered" + (t.new ? "" : `, ${when(t.answer?.when ?? t.when)}`)}
    const says = ({letter: t, lines: l}) => (STATE[t.state]?.(t) || `${things(l.length)} to mend`) + (t.state && t.new ? `, ${count(t.new, "new thing")}` : "")
    // Which line it was: the copy itself, or the same name (a long one stands whole only in what's said about it), or the nearest in time, but never one from another hour
    const find = () => { let best = -1, far = 3600; all.forEach(({l}, i) => { if (!l || l.kind !== from.kind) return; const off = l.copy && l.copy === from.id ? -2 : from.name && (l.what + l.did).includes(from.name) ? -1 : Math.abs(l.at - from.time); if (off < far) { far = off; best = i } }); return best }
    // The whole letter before it goes, page by page. It can only be sent once its last page has been seen, and the candle stays on "Read on": turning quickly never sends it
    // All pages lie in the same place, so the card stays as large as the largest and "Read on" doesn't move
    // A page ends between two things, not between one and what's said about it: they have numbers, or an empty line between them. Only a thing longer than a page is cut
    const paged = words => { const w = words.split(/(\n\n|\n(?=\d+\. ))/), l = []; for (let i = 0; i < w.length; i += 2) { const both = l.length ? l[l.length - 1] + w[i - 1] + w[i] : ""; if (both && leaves(both, 60).length < 2) l[l.length - 1] = both; else l.push(...leaves(w[i], 60)) } return l }
    const shows = async words => {
      const l = paged(words), many = l.length > 1; let n = 0, seen = !many
      for (;;) {
        const t = performance.now(), last = n === l.length - 1; seen ||= last
        const c = await M.layers.choose("The letter to Claude", [{name: "Don't send it"}, {name: "Send it", less: seen ? "It goes to the Claude on your Go" : "When you've read it to the end", go: true}, many && {name: last ? "From the start" : "Read on", less: `${n + 1} of ${l.length}`, on: true}].filter(Boolean), {text: el("span", {class: "sheets"}, l.map((t, k) => el("span", k === n ? {class: "on"} : {}, lines(t)))), at: many ? 2 : 0})
        if (c?.on || c?.go && !seen) n = (n + 1) % l.length; else if (!c?.go) return false; else if (performance.now() - t > 350) return true
      }
    }
    const letter = (d, sent) => Shell.call("POST", "/failed/letter", sent ? {day: d.day, sent} : {day: d.day})
    // The letter that lies on the Go, as it went; and what Claude answered, with the letter it answers below it
    const wrote = async d => { const r = await letter(d, true); return r.status === 200 ? r.words : (M.say(r.words || "The letter isn't there any more.", true), "") }, replied = async d => { const r = await letter(d, true), t = d.letter.answer; M.layers.reads("Claude's answer", (t?.words || "") + (r.status === 200 && r.words ? `\n\n\nThe letter it answers\n\n${r.words}` : ""), t?.when) }
    const sends = async d => {
      for (let again = false; ;) {
        const a = await letter(d); if (a.status !== 200) return M.say(a.words || "The letter couldn't be written.", true); if ((F.first || again) && !await shows(a.words)) return
        const r = await Shell.call("POST", "/failed/send", {day: d.day, seal: a.seal}); if (r.status === 409) { M.say("Something new came in meanwhile. This is the letter now."); again = true; continue }
        if (r.status !== 200) return M.say(r.words || "The letter couldn't be sent.", true); M.say(r.state === "waits" ? "Your Go is off. The letter goes by itself as soon as it's on." : "The letter is on your Go. Claude reads it there."); return P.load()
      }
    }
    // As much of the answer as there's room for. The rest is behind "Read the answer"
    const answer = (t, d) => { const [n, wide] = room({...M.geo, u: M.u}, named(d.day)), k = Math.max(1, n - (t.new ? 3 : 0)), l = (t.answer?.words || "").slice(0, k * (wide + 10)).split(/\n\s*\n/); return el("p", {class: "much todo", style: `-webkit-line-clamp: ${Math.max(1, k - Math.ceil((l.length - 1) * .31))}`}, l.map(w => el("span", {class: "para"}, lines(w)))) }
    // A line in full stands beside the list. Where there's no room for all of it, it can be read by itself, as large as a text file
    const facts = l => { const a = hour(l.first), b = hour(l.last); return l.times > 1 ? `${l.times} times on ${whose(l)}, ${a === b ? "at " + a : `from ${a} to ${b}`}.` : `On ${whose(l)}, at ${b}.` }, told = l => [facts(l), l.did, l.do].filter(Boolean), more = l => { const [n, wide] = room({...M.geo, u: M.u}, l.what); return told(l).reduce((s, t) => s + tall(t, wide) + .4, 0) > n }
    const P = {tool: "gear", under: true, plain: true, waits: () => !F && !bad, count: () => all.length, item: () => null, now: () => true, again: () => P.load(),
      title() { const old = F && ["go", "thor", "box"].find(h => F.heard?.[h] && F.clock - F.heard[h] > 3600); return {name: "What didn't work", way: ["Settings"], right: !F || M.geo.up ? "" : old ? `${cap(YOUR[old])} was last heard from ${when(F.heard[old])}` : "The last 7 days"} },
      none: () => ({words: bad || (F ? "Nothing has failed in the last 7 days." : "Looking ...")}),
      async load() {
        if (going) return; going = true; const r = await Shell.call("GET", "/failed"); going = false
        if (r.status !== 200) { if (!F) { bad = r.status === 404 ? "Your PC is too old for this list. It comes with its next update." : r.words || "Your PC doesn't answer."; if (M.page === P) M.refresh() } return }
        const first = !F, stood = id(all[M.list.i]); F = r; bad = ""; M.wrong = failing(F); all = flat(); if (M.page !== P) return
        if (!first) return rows.stands(all.findIndex(x => id(x) === stood)); M.refresh(); const i = from ? find() : 0; if (i > 0) M.list.go(i)
      },
      draw(r, i) {
        const x = all[i]; r.key = ""; rows.drawn(i); r.classList.toggle("day", isDay(x)); if (!x) return
        if (x.left) row(r, again(r, "twice"), [`${count(x.left.files, "file")} that broke off ${x.left.files === 1 ? "is" : "are"} still there`], `${size(x.left.size)}, in ${x.left.at}`, "")
        else if (x.more) row(r, again(r, "other"), [`and ${x.more} more`], "", "")
        else if (x.l) row(r, again(r, (KIND[x.l.kind] || "other") + "/"), x.l.what, `On ${whose(x.l)}${x.l.times > 1 ? `, ${x.l.times} times` : ""}`, hour(x.l.last))
        else { const t = x.d.letter; row(r, again(r, {waits: "sleeps", there: "flies", answered: "opened"}[t.state] || "rift"), [named(x.d.day)], says(x.d), t.new ? el("b", {}, TRY, el("small", {}, TELLS)) : "") }
        r.firstChild.classList.add("wide")
      },
      side(i) {
        const x = all[i]; if (!x) return null
        if (x.left) return [el("h2", {}, "What broke off"), p(`${count(x.left.files, "file")} that didn't arrive whole, ${size(x.left.size)}, in ${x.left.at}.`)]
        if (x.more) return [el("h2", {}, `And ${x.more} more`), p("So much failed that day that only the newest 200 of each device stand here.")]
        if (x.l) return [el("h2", {}, x.l.what), p(facts(x.l)), p(x.l.did), p(x.l.do, "todo")]
        const t = x.d.letter, n = t.new; return [el("h2", {}, named(x.d.day)),
          t.state === "waits" && p("Claude reads it on your Go, and your Go is off. The letter goes by itself as soon as it's on."),
          t.state === "there" && p("The letter lies on your Go. Claude reads it there, and the answer will stand here."), t.state === "answered" && answer(t, x.d),
          n > 0 && p(t.state ? `${TRY} ${TELLS} about the ${count(n, "new thing")}.` : `${TRY} ${TELLS} about ${n === 1 ? "it, so that it gets" : `these ${n}, so that they get`} mended.`), n > 0 && !t.state && p("The letter says what failed, how often, when, on which device and with which version. No names of files or people."),
          n > 0 && t.state !== "waits" && M.how("go") === "off" && p("Your Go is off. The letter waits on your PC until it's on.")]
      },
      keys(i) { const x = all[i], t = isDay(x) && x.d.letter; return [x?.l?.copy ? ["a", "Start"] : t && t.new ? ["a", `${TRY}: ${TELLS}`] : null, x?.l && more(x.l) ? ["y", "Read it all"] : t && (t.state || t.new) ? ["y", t.state === "answered" ? "Read the answer" : t.state ? "Read the letter" : "Read it first"] : null, t && t.state && t.new ? ["x", "Read the new one"] : null, ["b", "Back"]].filter(Boolean) },
      async press(b, i) {
        if (b === "b") return M.back(); const x = all[i], t = isDay(x) && x.d.letter; if (!x || !"axy".includes(b) || rows.late(i) || performance.now() < rests) return; rests = Infinity
        try {
          if (b === "a" && x.l?.copy) { const r = await Shell.again(x.l.copy); return M.say(r.status === 200 ? "It goes on. Copies shows how far it is." : r.words, r.status !== 200) }
          if (b === "a" && t && t.new) return await sends(x.d)
          if (b === "y" && x.l && more(x.l)) return void M.layers.reads(x.l.what, told(x.l).join("\n\n"))
          if (b === "y" && t && t.state === "answered") return await replied(x.d)
          if (b === "y" && t && t.state) { const w = await wrote(x.d); return void (w && M.layers.reads("The letter to Claude", w, t.when)) }
          if (b === (t.state ? "x" : "y") && t.new) { const r = await letter(x.d); return void (r.status === 200 ? M.layers.reads("The letter to Claude", r.words) : M.say(r.words || "The letter couldn't be written.", true)) }
        } finally { rests = performance.now() + 350 }
      }}
    P.load(); const timer = setInterval(() => { if (!M.pages.includes(P)) clearInterval(timer); else if (M.page === P && !document.hidden) P.load() }, ASKS); return P
  }
})
