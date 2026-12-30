// "Fire in the sticks": what the owner may set about the light round the Thor's sticks. Beside the lines two small rings show what the real ones show, from the very numbers that were written.
// What burns when, and the rules for it, are in Fire.java; what the page may say and hear is in SHELL.md. Without rings nothing of this is there.
import {el} from "./dom.js"
import {Main} from "./main.js"
import {row, once} from "./pages.js"
import {sign, turned, canvas} from "./small.js"
import {HIS} from "./his.js"
import {BURNS} from "./burns.js"
import {sticks} from "./sticks.js"
const HUES = [["auto", "by itself", "Like the candles. When a file burns, it's the fire of the device it comes from: red for the PC, blue for the Go, green for the Thor."], ["ember", "embers", "Dark and red, like wood that has almost burnt down."], ["gold", "gold", "A bright, yellow fire."], ["blue", "pale blue", "Pale blue, as sulphur burns."], ["violet", "violet", "Violet, as potash burns."]]
const QUICK = ["calm", "like a candle", "lively"], TO = [
  ["candles", "The candles", "candle", "It flickers with the candles beside the sticks. Off: a quiet light."],
  ["rest", "When it's quiet", "hangs", "Nobody has done anything for a moment: it breathes, down to a deep red and slowly up again."],
  ["menu", "Your steps in the list", "print", "It goes with you like the candle on the screen: down it stands up tall, up it ducks, to the side the stick over there flares."],
  ["him", "What he does", "he", "He falls asleep, and it breathes slowly and low. He gets up, and it swells with him."],
  ["files", "Files on their way", "letter", "What you send goes from the left stick to the right one, what you fetch comes back. A letter that he burns catches, flares and sinks."],
  ["warns", "Questions, and what fails", "rift", "It ducks when the mother box asks you something, and chokes when something didn't work."],
  ["looks", "A lost line", "smoke", "Your PC doesn't answer any more: it's blown out and catches again. Until the PC is back, its breath is redder."],
  ["game", "Over a game", "cold", "While you look at another device's screen a small ember stays, and nothing moves in it. Off: the light goes out until you're back."]]
// It's on, and yet nothing burns: the words of the shell for it, and what the owner reads
const RESTS = {menu: "It's on, but both rings are switched off in the Thor's own menu, so they stay dark. Switch them on there, and it burns.", battery: "It's on, but it rests: the battery is below 16 % or is being saved. It lights itself when the Thor is on the charger or saves no more.", away: "It's on, but something else is in front of Legion just now. It lights itself when you're back in Legion."}
// From now on sign() knows them as well. The cracked stone is the very one of "What didn't work". Switched off nothing burns behind it, and it lies in the dark
const DARK = {4: "3", 3: "2", 2: "1", 1: "k", d: "c", c: "b", b: "a", g: "k", G: "k", H: "k", q: "k"}
Object.assign(HIS, BURNS, {"rift-": HIS.rift.map(r => r.replace(/./g, t => DARK[t] || t))})
// The names of both pages are spells like those of the settings: none of these lines gives anybody a right or asks anything. The question about the other app does, and stays plain
const NAMES = [once(), once()]
Object.assign(Main.prototype, {
  // For two seconds what was pressed counts, not what the shell says: its answer to the first of three quick presses may only come after the third, and the fourth would begin from there
  burns() { const f = this.st.can?.fire && this.st.set.fire, w = this.fired; return f && w && performance.now() - w.at < 2000 ? {...f, ...w.o} : f },
  fires({card, ...o}) { const w = this.fired, now = performance.now(); this.fired = {at: now, o: {...(w && now - w.at < 2000 ? w.o : {}), ...o}}; Shell.set({fire: card ? {...o, card} : o}); Object.assign(this.st.set.fire, o); this.list.fill(true); this.sided() },          // card: only for the shell, here it would ask
  // While Bifrost has them nobody here knows what they show, so they stay dark.
  // They're drawn as long as one of these pages is open: then the shell tells what it writes. As soon as something comes that nobody sees any more, it's told so
  two(...pages) {
    const c = this.pair ||= canvas(96, 66); this.pairs = pages; if (!c.drawn) { c.drawn = true; sticks(c, {l: [0, 0, 0], r: [0, 0, 0]}) }
    Shell.onRings = r => { if (this.over || !this.pairs.includes(this.page)) { Shell.onRings = null; return Shell.rings(false) } const f = this.burns(); sticks(c, f && f.other && !f.on ? {l: [0, 0, 0], r: [0, 0, 0]} : r) }; Shell.rings?.(true); return c
  },
  fireRow() { return this.burns() && ["Fire in the sticks", () => this.burns()?.on ? "on" : "off", () => this.open(this.firePage()), "sticks", "His fire burns in the rings of light round the sticks. How bright, which colour, and what it answers to.", false, "Open"] },
  firePage() {
    const M = this, f = () => M.burns() || {}, next = (list, now, way) => list[(list.indexOf(now) + way + list.length) % list.length], upto = n => Array.from({length: n}, (_, i) => i + 1), hue = () => HUES.find(h => h[0] === f().hue) || HUES[0]
    // Only what is the matter just now: on and nothing burns, then why. That it lights itself is only said where it does, and not when the owner has switched it off by hand
    const rests = () => f().on && RESTS[f().why], both = () => f().other && (f().on ? "Bifrost may be at them as well, and both can't run at once. Press X for its page in Android's settings: stop it there or uninstall it." : `Bifrost colours them just now, and both can't run at once. Press X for its page in Android's settings: stop it there or uninstall it, then ${f().why === "off" ? "switch this one on" : "this one lights itself"}.`)
    // [name, how it stands, what a press does: 1 one on, -1 one back, sign, words]
    const R = [["Fire in the sticks", () => f().on ? "on" : "off", () => M.fires({on: !f().on, ...(f().on ? {} : {card: "seen"})}), "sticks", () => rests() || both() || (f().on ? "Only burns while Legion is open. When you leave, the light goes back to what you set in the Thor's own menu. If it's off there, it stays off." : "Now the rings show the colour from the Thor's own menu again, without a flicker. If it's off there, they're dark.")],
      ["How bright", () => `${f().bright} of 10`, w => M.fires({bright: next(upto(10), f().bright, w)}), "bright", "The Thor's own menu keeps its brightness, this is only for his fire."],
      ["Colour", () => hue()[1], w => M.fires({hue: next(HUES.map(h => h[0]), hue()[0], w)}), "vial", () => hue()[2]],
      ["How strongly it reacts", () => `${f().wild} of 5`, w => M.fires({wild: next(upto(5), f().wild, w)}), "flame", "1 hardly moves, 5 flares and ducks."],
      ["How quickly", () => QUICK[f().quick - 1], w => M.fires({quick: next([1, 2, 3], f().quick, w)}), "quick", "How soon it follows the candles, and how long a breath takes: nine seconds, seven or five."],
      ["What it answers to", () => { const n = (f().to || []).length; return n === TO.length ? "everything" : n ? `${n} of ${TO.length}` : "nothing" }, () => M.open(Q), "answers", "Eight things, each on or off.", "Open"]]
    const has = k => (f().to || []).includes(k), S = TO.map(([k, name, pic, words]) => [name, () => has(k) ? "on" : "off", () => M.fires({to: TO.map(t => t[0]).filter(t => t === k ? !has(k) : has(t))}), pic, words])
    // names: when they are to be seen as words. x: what X does in this line, if anything, and whether that only opens something
    const page = (name, way, rows, names, x = () => null) => ({tool: "gear", under: true, count: () => rows.length, item: () => null, title: () => ({name, way, spell: true}), draw(r, i) { const [name, now, , pic] = rows[i], is = now(), key = "fire " + name, mark = is === "off" ? pic + "-" : pic, c = r.key === key ? r.sign : sign(mark); r.key = key; const was = r.word; row(r, c, name, "", is, false, true); r.firstChild.classList.add("wide"); turned(c, mark); names.shut(r, was, i, M.list) }, side: i => [el("div", {class: "view"}, M.two(P, Q)), el("p", {}, rows[i][4].call ? rows[i][4]() : rows[i][4])],
      keys: i => [["a", rows[i][5] || "Change"], x(i) && ["x", x(i)[0]], ["b", "Back"]].filter(Boolean), now: () => true, again: () => M.sided(), comes: names.comes, leaves: names.leaves,
      // As in the settings: with the stick a press before one can read the line only shows the word where it switches something. What only opens something counts at once
      press(b, i) { if (b === "b") return M.back(); const [, does, opens] = b === "a" ? ["", () => rows[i][2](1), rows[i][5]] : b === "x" && x(i) || []; if (does && (M.touched || M.list.rows.get(i)?.word?.press(opens) !== false)) does() }})
    const Q = page("What it answers to", ["Settings", "Fire in the sticks"], S, NAMES[1]), P = page("Fire in the sticks", ["Settings"], R, NAMES[0], i => i > 0 && i < 5 ? ["One back", () => R[i][2](-1)] : !i && f().other ? ["Show Bifrost", () => M.bifrost(), true] : null)
    return P
  },
  // Something about the fire has become different, and nobody has pressed anything here: the other app is gone, the battery is nearly empty. The settings and their pages say it at once
  kindles() { const is = JSON.stringify(this.burns() || 0), was = this.kindled; this.kindled = is; if (was && was !== is && this.page?.tool === "gear") { this.list.fill(true); this.sided() } },
  async bifrost() { const r = await Shell.allow("rings"); this.say(r.words, !r.ok) },
  // Bifrost had the rings before us. The first time that is so, it's said, once. After that only the page says it
  async card() {
    if (!this.burns()?.card || !this.st.linked || this.carded || this.telling) return; this.carded = this.telling = true; while (this.layers.asking || this.torn) await new Promise(r => setTimeout(r, 500)); if (this.over) return
    const c = this.burns()?.card && await this.layers.choose("His fire can burn round your sticks", [{name: "Show me Bifrost", less: "Stop it there or uninstall it. Back here, the fire lights itself", sign: "sticks"}, {name: "Not now", less: "It's in the settings, under “Fire in the sticks”", sign: "gear"}], {text: "Bifrost colours those rings just now, and both can't run at once."})
    Shell.set({fire: {card: "seen"}}); if (this.st.set.fire) this.st.set.fire.card = false; this.telling = false; if (c?.name === "Show me Bifrost") await this.bifrost(); this.newer?.()
  }
})
