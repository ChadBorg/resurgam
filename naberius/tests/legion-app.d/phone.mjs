// The phone's page (legion/page.html) without a browser: its real script, a pretend page and a pretend PC. What didn't work, by day, and the letter:
// nothing goes without a press, the first one is read whole before, and whatever the PC says is only text. phone.mjs PAGE.HTML
import fs from "node:fs"
import vm from "node:vm"
const src = fs.readFileSync(process.argv[2], "utf8"), code = src.slice(src.indexOf("<script>") + 8, src.lastIndexOf("</script>"))
let bad = 0, tried = 0
const own = Date.prototype.toLocaleTimeString; Date.prototype.toLocaleTimeString = function (where, how) { return own.call(this, typeof where === "string" ? where : "de-DE", how) }     // this phone is set to 24 hours
const want = (what, got, need) => { ++tried; got = JSON.stringify(got); need = JSON.stringify(need); if (got !== need) { ++bad; console.log(`WRONG ${what}\n      got  ${got}\n      not  ${need}`) } }

class Thing {
  constructor(tag) { Object.assign(this, {tag, kids: [], className: "", style: {}, attrs: {}, hidden: false, inert: false, disabled: false, value: "", scrollTop: 0, scrollHeight: 0, clientHeight: 0}) }
  get classList() { return {toggle() {}} }
  append(...k) { for (const x of k) { if (x instanceof Thing) x.up = this; this.kids.push(x) } }
  replaceChildren(...k) { this.kids = []; this.append(...k) }
  insertBefore(x, y) { x.remove(); const i = y ? this.kids.indexOf(y) : this.kids.length; this.kids.splice(i, 0, x); x.up = this }
  replaceWith(x) { this.up.kids[this.up.kids.indexOf(this)] = x; x.up = this.up }
  remove() { if (this.up) this.up.kids = this.up.kids.filter(k => k !== this); this.up = null }
  get firstElementChild() { return this.kids.find(k => k instanceof Thing) || null }
  get nextElementSibling() { return this.up?.kids[this.up.kids.indexOf(this) + 1] || null }
  get isConnected() { return !!this.up }
  contains() { return false } querySelector() { return null } closest() { return null } setAttribute(k, v) { this.attrs[k] = v } focus() {} requestSubmit() {}
  get textContent() { return this.kids.map(k => k instanceof Thing ? k.textContent : String(k)).join("") }
  set textContent(w) { this.kids = [w] }
  all(f) { return this.kids.flatMap(k => k instanceof Thing ? [...f(k) ? [k] : [], ...k.all(f)] : []) }
}
const rest = async (n = 30) => { for (let i = 0; i < n; ++i) await new Promise(r => setImmediate(r)) }

/** The page as it is opened on a phone. pc: what it answers. */
async function world(pc) {
  const ids = {}, asked = [], every = new Map(), later = []; let n = 0
  for (const [, id] of src.replace(/<script>[^]*/, "").matchAll(/ id="([\w-]+)"/g)) { ids[id] = new Thing(id); ids[id].hidden = new RegExp(`id="${id}"[^>]* hidden`).test(src) }
  const doc = {hidden: false, activeElement: null, body: new Thing("body"), addEventListener() {}, getElementById: id => ids[id] || null, createElement: t => new Thing(t)}
  const fetch_ = async (path, how) => {
    if (path.startsWith("/wait")) { if (asked.waited) return new Promise(() => {}); asked.waited = 1; return {ok: true, status: 200, json: async () => ({of: "a", now: 1, errands: [], files: [], heads: pc.heads || []})} }
    const body = how.body ? JSON.parse(how.body) : null; asked.push([how.method, path, ...body ? [body] : []])
    const a = pc.answer(path, body); if (a === null) throw new TypeError("no line")
    return {ok: !a.status, status: a.status || 200, json: async () => a}
  }
  const c = {document: doc, window: {}, localStorage: {getItem: () => null, setItem() {}, removeItem() {}}, fetch: fetch_, addEventListener() {}, crypto: globalThis.crypto, AbortController, URL, Blob, console, Uint8Array, Date, Intl,
    setTimeout: (f, ms) => { if (ms < 1000) setImmediate(f); else later.push(f); return ++n }, clearTimeout() {}, setInterval: f => { every.set(++n, f); return n }, clearInterval: i => every.delete(i)}
  vm.createContext(c); vm.runInContext(code, c); await rest()
  const its = vm.runInContext("typeof oclock === 'undefined' ? {when, oclock: () => ''} : {when, oclock, dayName}", c), list = ids.illlist, w = {its, ids, asked, later, every, doc, text: () => list.textContent, days: () => list.all(k => k.tag === "article"), buttons: () => list.all(k => k.tag === "button").map(b => b.textContent + (b.disabled ? " -" : "")),
    async press(words) { const b = list.all(k => k.tag === "button" && k.textContent === words && !k.disabled)[0]; if (!b) throw new Error("no button: " + words + " but " + w.buttons()); b.onclick(); await rest() },
    async open() { ids.ill.onclick(); await rest() }, async tick() { for (const f of [...every.values()]) f(); await rest() }}
  return w
}
const now = Date.now() / 1000, iso = t => { const d = new Date(t * 1000), two = x => String(x).padStart(2, "0"); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}` }, today = iso(now), old = "2026-01-05"
const line = (id, more = {}) => ({id, head: "thor", at: now - 60, first: today + "T09:14", last: today + "T21:02", times: 1, kind: "copy", what: "“a.jpg” didn't arrive", did: "From your Go to your Thor. It broke off on the way.", do: "Start it again.", copy: "", new: true, ...more})
const day = (d, lines, letter = {}, beyond = 0) => ({day: d, lines, beyond, letter: {state: "", when: null, lines: 0, new: lines.length, answer: null, ...letter}})
const list = (days, more = {}) => ({clock: now, days, heard: {box: now, go: now, thor: now}, left: null, first: true, ...more})
const posts = w => w.asked.filter(a => a[0] === "POST").map(a => [a[1], a[2]])
const on = [{head: "box", on: true}, {head: "go", on: true}], off = [{head: "box", on: true}, {head: "go", on: false}]

let pc = {heads: on, all: list([day(today, [line("1", {times: 5}), line("2", {head: "box", what: "<img src=x onerror=alert(1)> & Maria", do: "", did: ""})], {}, 3), day(old, [line("3", {last: old + "T00:05", first: old + "T00:05"})])]),
  answer(path, body) { return path === "/failed" ? pc.all : path === "/failed/letter" ? {day: body.day, words: "What didn't work.\n\n1. it broke off <b>", seal: "s1", lines: 2} : path === "/failed/send" ? {state: "waits"} : {} }}
let w = await world(pc)
want("the list isn't asked for before it's opened", w.asked, [])
await w.open()
want("opened: the page behind it is out of reach", [w.ids.ills.hidden, w.ids.all.inert], [false, true])
want("a card for each day", w.days().map(d => d.kids[0].textContent), ["Today", new Date(old + "T12:00Z").toLocaleDateString([], {weekday: "long", day: "numeric", month: "long", timeZone: "UTC"})])
const at = t => t.replace(" ", "\u00a0")
want("the place's own time, and how often", [w.text().includes(`Your Thor, ${at("9:02 PM")}, 5 times since ${at("9:14 AM")}`), w.text().includes(`Your Thor, ${at("00:05")}Copy`) || w.text().includes(`“a.jpg” didn't arriveYour Thor, ${at("12:05 AM")}From your Go to your Thor. It broke`)], [true, true])
want("what a stranger wrote is only text", [w.text().includes("<img src=x onerror=alert(1)> & Maria"), w.ids.illlist.all(k => k.tag === "img" || k.tag === "a").length], [true, 0])
want("and what isn't in the list is counted", w.text().includes("And 3 more that aren't in the list."), true)
await w.tick(); await w.tick()
const {when, oclock} = w.its; want("midnight, noon, one digit, on a phone that is set to 24 hours", ["00:12", "09:14", "12:00", "14:20", "23:59"].map(t => oclock(new Date("2026-01-05T" + t + "Z"), "UTC")), ["12:12 AM", "9:14 AM", "12:00 PM", "2:20 PM", "11:59 PM"].map(at))
{ const zone = process.env.TZ, hour = t => new Date(t).getTime() / 1000; process.env.TZ = "America/New_York"         // there a day in March has 23 hours, and one in November 25
  want("the day before, also where the clocks are changed", [["2026-03-08", "2026-03-09T00:30"], ["2026-03-07", "2026-03-08T23:30"], ["2026-10-31", "2026-11-01T23:30"], ["2026-11-01", "2026-11-02T00:10"], ["2026-12-31", "2027-01-01T00:00"]].map(([d, now]) => w.its.dayName(d, hour(now))), Array(5).fill("Yesterday"))
  if (zone === undefined) delete process.env.TZ; else process.env.TZ = zone }
want("and so everywhere else on the page", [/^\d+:\d\d\u00a0[AP]M$/.test(when(now - 7200)), (src.match(/toLocaleTimeString/g) || []).length], [true, 1])
want("nobody has pressed: nothing was sent, only asked for", posts(w), [])

await w.press("Try again")
want("the first letter is shown whole and hasn't gone", [w.text().includes("1. it broke off <b>"), posts(w).map(p => p[0]), w.buttons().slice(0, 2)], [true, ["/failed/letter"], ["Not now", "Send it"]])
await w.press("Not now")
want("put aside: it's gone from the page, and wasn't sent", [w.text().includes("1. it broke off"), posts(w).length, w.buttons()[0]], [false, 1, "Try again"])
await w.press("Try again"); pc.all = list([day(today, [line("1", {new: false})], {state: "waits", when: now, lines: 2, new: 0})], {first: false}); await w.press("Send it")
want("Send it: just the one that was read", posts(w).at(-1), ["/failed/send", {day: today, seal: "s1"}])
want("the Go is on: it's on its way", w.text().includes("The letter with 2 lines is on its way to your Go."), true)

pc.all = list([day(today, [line("1", {new: false}), line("4")], {state: "answered", when: now, lines: 2, new: 1, answer: {when: now, words: "Mended: https://evil.example <script>x</script>"}})], {first: false}); await w.tick()
want("the answer stands there as text, no link in it", [w.text().includes("Mended: https://evil.example <script>x</script>"), w.ids.illlist.all(k => k.tag === "a" || k.tag === "script").length], [true, 0])
let before = posts(w).length; await w.press("Try again")
want("later ones go with one press", posts(w).slice(before).map(p => p[0]), ["/failed/letter", "/failed/send"])

pc.heads = off; pc.all = list([day(today, [line("1", {new: false})], {state: "waits", when: now, lines: 1, new: 0})], {first: false, heard: {box: now, go: now - 90000, thor: null}, left: {files: 2, size: 1.2e9, at: "C:\\Legion"}}); w = await world(pc); await w.open()
want("the Go is off: where the letter is", w.text().includes("Your Go is off. The letter lies on your PC and goes by itself as soon as the Go is on."), true)
want("who hasn't been heard, and what lies there for good", [w.text().includes("Your Go was last heard "), w.text().includes("Your Thor hasn't been heard yet."), w.text().includes("2 files (1.2 GB) lie on the PC that Legion can't pass on, because its note about them is damaged. The folder: C:\\Legion")], [true, true, true])
let real = pc.answer; pc.answer = (p, b) => p === "/failed/letter" ? {day: today, words: "the one that went", sent: true, lines: 1} : real(p, b)
await w.press("Read the letter"); want("a letter that has gone can be read, and isn't sent again", [w.text().includes("the one that went"), w.buttons(), posts(w).map(p => p[0])], [true, ["Close the letter"], ["/failed/letter"]])

pc = {heads: on, all: list([day(today, [line("1")])]), seal: "s1", answer(p, b) { return p === "/failed" ? pc.all : p === "/failed/letter" ? {day: b.day, words: "one " + pc.seal, seal: pc.seal, lines: 1} : pc.reply }}
w = await world(pc); await w.open(); await w.press("Try again"); pc.reply = null; await w.press("Send it")
want("no answer: it says so and keeps the letter", [w.text().includes("That didn't get through. Try again."), w.buttons()], [true, ["Not now", "Send it"]])
pc.reply = {status: 409, problem: "changed", words: "Something new came in between. Read it once more, then send it."}; await w.press("Send it")
want("the same letter once more, and the PC says it isn't the newest", [posts(w).filter(p => p[0] === "/failed/send").map(p => p[1].seal), w.text().includes("Something new came in between"), w.buttons()], [["s1", "s1"], true, ["Try again"]])
pc.seal = "s2"; pc.reply = {state: "waits"}; await w.press("Try again"); want("then the new one is read first", [w.text().includes("one s2"), posts(w).filter(p => p[0] === "/failed/send").length], [true, 2])

pc.answer = () => null; await w.tick(); want("no line: it says so, and what was there stays", [w.text().startsWith("I can't reach the mother box."), w.days().length], [true, 1])
w.ids.back.onclick(); before = w.asked.length; await w.tick(); want("closed: it asks no more, and the page behind it is back", [w.asked.length - before, w.ids.ills.hidden, w.ids.all.inert], [0, true, false])
pc.answer = () => ({status: 404, problem: "nothing", words: ""}); w = await world(pc); await w.open(); want("an older PC", w.text(), "Your PC is too old for this list. It comes with its next update.")
pc.answer = () => list([]); w = await world(pc); await w.open(); want("nothing failed", [w.text(), w.buttons()], ["Nothing in the last 7 days.", []])
want("and beside its title stands how far back it goes, in the same words as on the Thor", src.includes(`<h1>What didn't work</h1><div class="where">The last 7 days</div>`), true)
pc.answer = () => ({status: 401}); w = await world(pc); await w.open(); want("this phone isn't linked any more: that stands in front of everything", [w.ids.out.hidden, w.ids.all.inert], [false, true])
{ const heads = async heads => { const w = await world({heads, answer: () => list([])}); return w.ids.heads.all(k => k.tag === "b").map(b => [b.textContent, b.attrs["data-power"]]) }
  want("whether a device charges stands at its name as one word, and what one reads stays the same", await heads([{head: "go", on: true, battery: 71, charging: true}, {head: "thor", on: true, battery: 100, charging: false}, {head: "box", on: true, battery: null}, {head: "phone", on: true}]), [["Go 71%", "charging"], ["Thor 100%", "resting"], ["PC", ""]])
  want("one that's away, and one whose Legion is older", await heads([{head: "go", on: false, battery: 71, charging: null}, {head: "thor", on: true, battery: 63}]), [["Go off", "unknown"], ["Thor 63%", "unknown"]]) }
want("it is only ever a press that writes to the PC here", /setInterval\([^)]*post\(|setInterval\([^)]*again\(/.test(code), false)
console.log(bad ? `WRONG: ${bad}` : `the phone's page: ${tried} checks of what didn't work, all right`); process.exit(bad ? 1 : 0)
