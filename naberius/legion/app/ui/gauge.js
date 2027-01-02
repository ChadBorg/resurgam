// How full the Thor is while another device's screen is on the upper one: the bat that carries the blood. It lies on the edge of the keys, and the hollow of its belly is as full as the battery.
// Once in a look one sees how it comes, breaks and is emptied. From then on it lies there and breathes, and its blood goes with every breath: heavy and slow when it's full, in short gasps when it runs out. While it charges the blood boils.
// When our keyboard comes up under it, it gives way: it rides up on the board's edge and lies pressed flat below the upper edge of the screen, and when the board goes it gets up again (low).
// Beside a game nothing may stutter, so nothing of it is drawn here: every picture is in carcass.bin (../../carcass/bake.mjs paints them). It's unpacked one small part at a time, never while a finger is on the pad, and the change begins when all it needs is there. When nobody looks no clock runs. If anything goes wrong only the number is there.
import {el} from "./dom.js"
import {ink, seal} from "./small.js"
import {power} from "./kinds.js"
import {loud} from "./bottle.js"
export const LIES = true          // false: there's no bat, only the number
export const W = 248, H = 158, WAITS = 1500, REST = 32, BREATH = 16, TOUCHED = 500, QUICK = 1000 / 24, CALM = 1000 / 8, SLOW = 1000 / 6, FOLD = 10          // ms: how long the page has for itself when a look begins, how long nothing happens between two parts and between two bites of one, how long after a finger; a picture of the change or of the way down, one of its breath, one of its breath while the blood boils. FOLD: how many pictures it takes to lie flat
export const BITE = 65536          // bytes, unpacked
// [picture, sound, volume, side, pitch]
export const CUES = [[3, "claws", .28, .35, 1.1], [7, "claws", .32, .1, 1], [10, "claws", .3, -.15, 1.05], [16, "crack2", .62, -.2, 1], [18, "rips", .5, -.2, 1], [18, "cloth", .4, 0, 1], [20, "thud", .6, -.1, 1.1], [22, "split1", .5, -.1, 1], [31, "crack1", .72, 0, .95], [31, "split2", .36, .05, 1.05], [38, "thud", .5, -.1, .95], [40, "crack3", .55, -.1, 1.05], [41, "split3", .4, 0, .95], [42, "rips", .62, -.3, .9], [46, "drop1", .3, -.3, 1], [54, "drop2", .26, .1, .95]]
const sign = n => n < 53 ? 0 : n < 55 ? 1 / 3 : n < 58 ? 2 / 3 : 1          // how much of the number is there, at which picture
// The file: how long its head is (4 bytes), the head, then the parts, each packed by itself. A part: how many pictures, where each of them begins, the pictures. A picture: how many pieces, and for each piece how far it is from the last one, how long it is, its colours
// hues: all colours. f0, f1 ...: the change, four pictures each. e0 to e10, ex: what the blood changes in its last ones, for ten percents each, ex when nobody knows
// o: it without blood, lying there and flat. Then for each way of breathing (full, half, thin, last; burns, embers: on the cord; none: nobody knows) a: its body, b: its blood from one end to the other, both at rest, c and d: the same for the way down and pressed flat. s0 to s100, on the cord t4, t8 ...: where the blood ends, at rest, on the way down and flat
// While it comes, and on the cord, not every percent has pictures of its own: the nearest one that has. But the low ones stay among the low ones, and nothing looks quite full or quite empty that isn't
const near = (n, step) => { if (!n || n === 100) return n; const l = Math.max(step, Math.min(100 - step, Math.round(n / step) * step)); return n < 15 && l > 14 ? l - step : l }
const knows = goal => goal.n !== null, same = (a, b) => a.n === b.n && a.on === b.on
export class Book {
  constructor(file) { const long = new DataView(file).getUint32(0, true); Object.assign(this, JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, long)))); this.file = new Uint8Array(file, 4 + long); this.open = new Map() }
  // Unpacks one part, a bite at a time: whoever asks for the next bite says when. The page can't answer while it's at one, so none of them is large
  async *bites(name) {
    const [at, long, full] = this.parts[name], out = new Uint8Array(full), d = new DecompressionStream("deflate"), w = d.writable.getWriter(), r = d.readable.getReader(), size = Math.ceil(long / Math.ceil(full / BITE)); let n = 0
    const reads = (async () => { for (;;) { const {done, value} = await r.read(); if (done) return; if (n + value.length > full) { const e = Error(`${name} is too long`); r.cancel(e).catch(() => {}); throw e } out.set(value, n); n += value.length } })(); reads.catch(() => {})
    for (let i = 0; i < long; i += size) { if (i) yield; await w.write(this.file.subarray(at + i, at + Math.min(long, i + size))) }
    await Promise.all([w.close(), reads]); if (n !== full) throw Error(`${name} is too short`); this.open.set(name, name === "hues" ? new Uint32Array(out.buffer) : out)
  }
  async opens(name) { for await (const _ of this.bites(name)); }
  // Lays one picture of a part onto what's there, up to a certain column. A part that has none at that place changes nothing
  lays(name, i, onto, till = W) {
    const b = this.open.get(name), v = new DataView(b.buffer), hues = this.open.get("hues"); let at = i < v.getUint32(0, true) ? v.getUint32(4 + 4 * i, true) : 0; if (!at) return
    const num = () => { let n = b[at++]; if (n < 128) return n; n &= 127; for (let s = 7; ; s += 7) { const c = b[at++]; n |= (c & 127) << s; if (!(c > 127)) return n } }; for (let many = num(), k = 0; many--;) { k += num(); for (let n = num(); n--; k++) { const c = num(); if (till === W || k % W < till) onto[k] = hues[c] } }
  }
  // Which parts it takes, for the whole change and for what comes after it, and one picture out of them. n: the percents, null: nobody knows. on: it's on the cord
  // On the cord the blood stands from the first as high as in the loop that follows, so that nothing jumps when it begins to boil. The number beside it is always the true one
  boil(n) { return near(n || 1, this.every) } like({n, on}) { return n === null ? null : on ? this.boil(n) : near(n, this.each) } ends(goal) { const n = this.like(goal); return n === null ? "ex" : "e" + Math.floor(n / 10) }
  change(goal) { return ["hues", ...Array.from({length: Math.floor(this.last / this.four) + 1}, (_, i) => "f" + i), this.ends(goal)] }
  draws(i, goal, onto) { const n = this.like(goal); onto.fill(0); this.lays("f" + Math.floor(i / this.four), i % this.four, onto); if (i >= this.from) this.lays(this.ends(goal), (i - this.from) * 10 + (n === null ? 0 : n % 10 / this.each * 2 + (goal.on && i >= this.boils ? 1 : 0)), onto) }
  // How it breathes, and which parts that takes: at rest, and for the way down and flat
  way({n, on}) { return n === null ? "none" : on ? this.boil(n) < 15 ? "embers" : "burns" : n < 15 ? "last" : n < 30 ? "thin" : n < 60 ? "half" : "full" } edge({n, on}) { return (on ? "t" : "s") + (on ? this.boil(n) : n) }
  takes(goal, body, blood) { const w = this.way(goal); return ["hues", "o", body + w, ...knows(goal) ? [blood + w, this.edge(goal)] : []] } rests(goal) { return this.takes(goal, "a", "b") } flats(goal) { return this.takes(goal, "c", "d") } lives(goal) { return [...new Set([...this.rests(goal), ...this.flats(goal)])] }
  // One picture of it alive. down: how far down it is, 0 to FOLD. i: which one of its loop, that only counts at both ends
  live(goal, down, i, onto) {
    const w = this.way(goal), {loop, base} = this.ways[w], at = !down ? i : down < this.fold ? down - 1 : this.fold - 1 + i; onto.fill(0); this.lays("o", base * 2 + (down * 2 > this.fold ? 1 : 0), onto); this.lays((down ? "c" : "a") + w, at, onto)
    if (knows(goal)) { this.lays((down ? "d" : "b") + w, at, onto, Math.round(this.at[down] + 1.2 * (goal.on ? this.boil(goal.n) : goal.n)) - this.short); this.lays(this.edge(goal), down ? loop + at : at, onto) }
  }
}
export const opens = async () => { const r = await fetch("carcass.bin"); if (!r.ok) throw Error(`${r.status}`); return new Book(await r.arrayBuffer()) }
export class Gauge {
  constructor() { this.pic = el("canvas"); this.name = seal("thor"); this.is = el("b"); this.says = el("p", {}, this.name, this.is); this.el = el("div", {class: "gauge", hidden: true, "aria-hidden": "true"}, this.pic, this.says); this.painted = this.unpacked = this.pace = 0; this.touched = -1e9; this.ends() }
  // What the Thor feels of itself. Until it has said something there's nothing
  feels(s) {
    if (!s) return; const n = s.battery == null ? null : Math.max(0, Math.min(100, Math.round(s.battery))), word = n === null ? "unknown" : power(s), key = `${n} ${word}`; if (key === this.key) return; this.key = key; this.n = n; this.word = word
    ink(this.name, n === null ? "off" : "lit"); this.is.textContent = n === null ? "Thor" : `Thor ${n} %`; this.says.classList.toggle("loud", loud(n, word)); this.goes()
  }
  // Whether it's to be seen: the pad is there, or our keyboard and it lies on top of that, and nothing lies over it
  shown(on) { if (on && !this.on && !this.been) this.from = performance.now() + WAITS; this.on = !!on; this.goes() }
  // A finger is on the pad or on a key: for a moment nothing is unpacked
  touch() { this.touched = performance.now() }
  // Our keyboard comes up under it (on) or goes. moves(k) is called with every picture, k: how far the board is up, 0 to 1. Its edge has to be at row 216 - 166 k then, for that's what it lies on. At the end it's exactly 1 or 0
  // Who can't be seen or isn't unpacked yet doesn't hold up the keyboard: then moves comes at once, with the end. Called again in the middle it turns round where it is
  low(on, moves = () => {}) {
    this.flat = !!on; this.moves = moves; if (this.at !== null) this.lies(); const {book, loop} = this; if (!this.seen || !loop || this.broke || this.down === this.end || !book.lives(loop.goal).every(n => book.open.has(n))) { this.lands(); return this.goes() }
    this.gasp = on && !this.down ? this.falls() : null; this.runs(0); this.steps(); this.goes()
  }
  get end() { return this.flat ? FOLD : 0 } get seen() { return this.on && this.key !== undefined && !document.hidden }
  // The end of the way at once
  lands() { const {moves} = this; this.moves = null; if (this.down !== this.end) { this.down = this.end; this.loop = null } this.places(); moves?.(this.flat ? 1 : 0) }
  // What's still in its chest is knocked out of it in the first two pictures: two of those in which it breathes out
  falls() { const {book, loop} = this, {air, long} = book.ways[loop.w], c = air[loop.i], from = loop.i - loop.i % long; if (c < 35) return null; const like = v => { let best = -1; for (let i = from + Math.floor(long * .4); i < from + long * .8; i++) if (best < 0 || Math.abs(air[i] - v) < Math.abs(air[best] - v)) best = i; return best }; return [like(c * .55), like(c * .1)] }
  steps() {
    const {book, loop} = this; this.down += this.flat ? 1 : -1; const {down, moves} = this, ends = down === this.end, breath = this.flat ? this.gasp?.[down - 1] : undefined; if (ends) loop.i = this.flat ? book.ways[loop.w].ends : 0
    this.tries(() => breath === undefined ? book.live(loop.goal, down, loop.i, this.dots) : book.live(loop.goal, 0, breath, this.dots)); if (this.broke) return; this.places(); if (ends) this.moves = null; moves?.(book.board[down])
  }
  // Where it lies: in its old place until the board's edge gets there, then on that. The number goes out, and comes again at the top right
  places() { const {down} = this, lies = this.el.classList.contains("rowed") ? 156 : 179, k = this.book?.board[down] ?? (down ? 1 : 0); this.el.style.setProperty("--rise", String(lies - Math.min(lies, Math.round(216 - 166 * k)))); this.el.classList.toggle("high", down * 2 > FOLD); if (this.at === null) this.says.style.opacity = down ? Math.max(0, Math.min(1, (down - 5) / 3)) : 1 }
  // The look is over: nothing of it stays in memory, and the next one sees the change again
  ends() { this.dots = null; this.pic.width = this.pic.height = this.down = 0; this.on = this.been = this.broke = this.flat = this.late = this.pic.hidden = false; this.at = this.film = this.loop = this.book = this.busy = this.part = this.moves = this.gasp = null; this.places(); this.goes() }
  goal() { return {n: this.n, on: this.word === "charging" && this.n < 100} }
  // Two clocks: one unpacks, one shows. Neither runs when nobody looks
  goes() {
    if (!this.seen) { if (this.at !== null) this.lies(); if (this.moves) this.lands(); clearTimeout(this.maker); this.maker = 0; this.runs(0); this.el.hidden = !this.on || !this.been; return }
    if (!LIES || this.broke) { if (this.moves) this.lands(); else this.places(); this.el.hidden = false; this.pic.hidden = true; return this.runs(0) }
    const {book} = this, goal = this.goal(), has = l => !!book && l.every(n => book.open.has(n)); if (this.flat) this.been = true          // a look that begins with the keyboard there: it lies flat from the start
    if (!this.been && this.at === null && book && has([...book.change(goal), ...book.rests(goal)])) { this.film = goal; this.at = 0 }
    if (this.been && book) this.turnsTo(goal, has); if (this.broke) return; if (this.at === null) this.places(); this.unpacks(goal, has); this.el.hidden = !this.been && this.at === null; this.pic.hidden = this.been && !this.loop
    this.runs(this.at !== null || this.loop && this.down !== this.end ? QUICK : !this.loop ? 0 : this.loop.goal.on ? SLOW : CALM)
  }
  // Another number, or the cord. The same way of breathing: only where the blood ends is another one. Another way: where both breathe deeply it goes on in the middle of the breath, otherwise it waits for the next one, so that nothing jumps
  turnsTo(goal, has) {
    const {book, loop} = this, {ways} = book, w = book.way(goal); this.late = false; if (loop && this.down !== this.end) return
    if (!loop) { if (!has(this.flat ? book.flats(goal) : book.rests(goal))) return; this.loop = {goal, w, i: this.flat ? ways[w].ends : 0} }
    else {
      if (same(loop.goal, goal)) return this.keeps(goal); if (!has(book.lives(goal))) return; const {long, deep} = ways[loop.w], v = loop.i % long
      if (w !== loop.w) { if (v && !(ways[w].deep && deep)) { this.late = true; return } loop.i = Math.round(v / long * ways[w].long) % ways[w].loop; loop.w = w } loop.goal = goal
    }
    this.keeps(goal); this.shows()
  }
  keeps(goal) { const {book} = this, l = book.lives(goal); for (const n of [...book.open.keys()]) if (!l.includes(n)) book.open.delete(n) }
  shows() { const {book, loop} = this; this.tries(() => book.live(loop.goal, this.down, loop.i, this.dots)) }
  runs(ms) { if (ms === this.pace) return; clearInterval(this.player); this.pace = ms; this.player = ms ? setInterval(() => this.turns(), ms) : 0 }
  breaks(e) { this.broke = true; this.at = this.film = this.loop = this.book = this.busy = this.part = null; Shell.log?.(`carcass.bin: ${e?.message}`); this.goes() }
  tries(draw) { try { if (!this.dots) { this.dots = new Uint32Array(W * H); this.pic.width = W; this.pic.height = H } draw(); this.pic.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(this.dots.buffer), W, H), 0, 0); this.painted++ } catch (e) { this.breaks(e) } }
  // The next part that's missing, one at a time, and of it one bite at a time. First what it takes to lie there as it does now, then the rest
  unpacks(goal, has) {
    const {book} = this; if (this.maker || this.busy || this.at !== null || this.loop && this.down !== this.end) return; const l = !book ? ["file"] : !this.been ? [...book.change(goal), ...book.rests(goal)] : this.flat ? [...book.flats(goal), ...book.rests(goal)] : book.lives(goal), name = l.find(n => !has([n])); if (this.part?.name !== name) this.part = null; if (!name) return
    this.maker = setTimeout(() => {
      this.maker = 0; if (performance.now() - this.touched < TOUCHED) return this.goes(); const mine = this.busy = {}, done = e => { if (this.busy !== mine) return; this.busy = null; if (e) this.breaks(e); else this.goes() }
      if (!this.part) { this.unpacked++; this.part = {name, bites: book?.bites(name)} } const {part} = this
      ;(book ? part.bites.next().then(b => { if (b.done && this.part === part) this.part = null }) : opens().then(b => { if (this.busy === mine) { this.book = b; this.part = null } })).then(() => done(), e => done(e || Error("")))
    }, this.part ? BREATH : Math.max(REST, book ? 0 : this.from - performance.now()))
  }
  turns() {
    const {book, loop} = this
    if (this.at !== null) { const i = this.at++; if (i > book.last) { this.lies(); return this.goes() } this.tries(() => book.draws(i, this.film, this.dots)); if (this.broke) return; this.says.style.opacity = sign(i); for (const [at, name, volume, pan, rate] of CUES) if (at === i) Shell.sound?.(name, {volume, pan, rate}); return }
    if (!loop) return; if (this.down !== this.end) { this.steps(); if (this.down === this.end) this.goes(); return }
    const {long, loop: all} = book.ways[loop.w]; loop.i = (loop.i + 1) % all; if (this.late && loop.i % long === 0) { this.goes(); if (!this.late) return } this.shows()
  }
  // The change is over, or nobody looks any more: from now on it lies there and breathes, and its first breath begins with the very picture the change ends with
  lies() { const goal = this.film; this.at = this.film = null; this.been = true; this.loop = {goal, w: this.book.way(goal), i: 0}; this.places(); this.shows() }
}
