// How full the Thor is while another device's screen is on the upper one: the bat that carries the blood. It lies on the edge of the keys, and the hollow of its belly is as full as the battery.
// Once in a look one sees how it comes, breaks and is emptied. From then on it's the picture at rest, laid down only when the number has changed. While it charges the blood boils, in a loop.
// Beside a game nothing may stutter, so nothing of it is drawn here: every picture is in carcass.bin (../../carcass/bake.mjs paints them). It's unpacked one small part at a time, never while a finger is on the pad, and the change begins when all it needs is there. If anything goes wrong only the number is there.
import {el} from "./dom.js"
import {ink, seal} from "./small.js"
import {power} from "./kinds.js"
import {loud} from "./bottle.js"
export const LIES = true          // false: there's no bat, only the number
export const W = 248, H = 158, WAITS = 1500, REST = 32, BREATH = 16, TOUCHED = 500, QUICK = 1000 / 24, SLOW = 1000 / 6          // ms: how long the page has for itself when a look begins, how long nothing happens between two parts and between two bites of one, how long after a finger; a picture of the change and one of the loop
export const BITE = 65536          // bytes, unpacked
// [picture, sound, volume, side, pitch]
export const CUES = [[3, "claws", .28, .35, 1.1], [7, "claws", .32, .1, 1], [10, "claws", .3, -.15, 1.05], [16, "crack2", .62, -.2, 1], [18, "rips", .5, -.2, 1], [18, "cloth", .4, 0, 1], [20, "thud", .6, -.1, 1.1], [22, "split1", .5, -.1, 1], [31, "crack1", .72, 0, .95], [31, "split2", .36, .05, 1.05], [38, "thud", .5, -.1, .95], [40, "crack3", .55, -.1, 1.05], [41, "split3", .4, 0, .95], [42, "rips", .62, -.3, .9], [46, "drop1", .3, -.3, 1], [54, "drop2", .26, .1, .95]]
const sign = n => n < 53 ? 0 : n < 55 ? 1 / 3 : n < 58 ? 2 / 3 : 1          // how much of the number is there, at which picture
// The file: how long its head is (4 bytes), the head, then the parts, each packed by itself. A part: how many pictures, where each of them begins, the pictures. A picture: how many pieces, and for each piece how far it is from the last one, how long it is, its colours
// hues: all colours. f0, f1 ...: the change, four pictures each. e0 to e10, ex: what the blood changes in its last ones, for ten percents each, ex when nobody knows. r: the same for the picture at rest. l4, l8 ...: the boiling blood
// While the blood moves not every percent has pictures of its own: the nearest one that has. But the low ones stay among the low ones, and nothing looks quite full or quite empty that isn't
const near = (n, step) => { if (!n || n === 100) return n; const l = Math.max(step, Math.min(100 - step, Math.round(n / step) * step)); return n < 15 && l > 14 ? l - step : l }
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
  // Lays one picture of a part onto what's there. A part that has none at that place changes nothing
  lays(name, i, onto) {
    const b = this.open.get(name), v = new DataView(b.buffer), hues = this.open.get("hues"); let at = i < v.getUint32(0, true) ? v.getUint32(4 + 4 * i, true) : 0; if (!at) return
    const num = () => { let n = b[at++]; if (n < 128) return n; n &= 127; for (let s = 7; ; s += 7) { const c = b[at++]; n |= (c & 127) << s; if (!(c > 127)) return n } }; for (let many = num(), k = 0; many--;) { k += num(); for (let n = num(); n--;) onto[k++] = hues[num()] }
  }
  // Which parts it takes, for the whole change and for what comes after it, and one picture out of them. n: the percents, null: nobody knows. on: it's on the cord
  // On the cord the blood stands from the first as high as in the loop that follows, so that nothing jumps when it begins to boil. The number beside it is always the true one
  boil(n) { return near(n || 1, this.every) } like({n, on}) { return n === null ? null : on ? this.boil(n) : near(n, this.each) } ends(goal) { const n = this.like(goal); return n === null ? "ex" : "e" + Math.floor(n / 10) } get lying() { return "f" + Math.floor((this.last + 1) / this.four) }
  change(goal) { return ["hues", ...Array.from({length: Math.floor((this.last + 1) / this.four) + 1}, (_, i) => "f" + i), this.ends(goal), "r"] } still() { return ["hues", this.lying, "r"] }
  plain(i, onto) { onto.fill(0); this.lays("f" + Math.floor(i / this.four), i % this.four, onto) }
  draws(i, goal, onto) { const n = this.like(goal); this.plain(i, onto); if (i >= this.from) this.lays(this.ends(goal), (i - this.from) * 10 + (n === null ? 0 : n % 10 / this.each * 2 + (goal.on && i >= this.boils ? 1 : 0)), onto) }
  rests({n, on}, onto) { this.plain(this.last + 1, onto); this.lays("r", n === null ? 202 : on ? this.boil(n) * 2 + 1 : n * 2, onto) }
  boiling(i, n, onto) { this.plain(this.last + 1, onto); this.lays("l" + n, i, onto) }
}
export const opens = async () => { const r = await fetch("carcass.bin"); if (!r.ok) throw Error(`${r.status}`); return new Book(await r.arrayBuffer()) }
export class Gauge {
  constructor() { this.pic = el("canvas"); this.name = seal("thor"); this.is = el("b"); this.says = el("p", {}, this.name, this.is); this.el = el("div", {class: "gauge", hidden: true, "aria-hidden": "true"}, this.pic, this.says); this.painted = this.unpacked = this.pace = 0; this.touched = -1e9; this.ends() }
  // What the Thor feels of itself. Until it has said something there's nothing
  feels(s) {
    if (!s) return; const n = s.battery == null ? null : Math.max(0, Math.min(100, Math.round(s.battery))), word = n === null ? "unknown" : power(s), key = `${n} ${word}`; if (key === this.key) return; this.key = key; this.n = n; this.word = word
    ink(this.name, n === null ? "off" : "lit"); this.is.textContent = n === null ? "Thor" : `Thor ${n} %`; this.says.classList.toggle("loud", loud(n, word)); this.goes()
  }
  // Whether it's to be seen: the pad is there, and nothing lies over it
  shown(on) { if (on && !this.on && !this.been) this.from = performance.now() + WAITS; this.on = !!on; this.goes() }
  low(on, moves) { this.el.hidden = on; moves(on ? 1 : 0) }          // STUB until BLOOD's comes
  // A finger is on the pad: for a moment nothing is unpacked
  touch() { this.touched = performance.now() }
  // The look is over: nothing of it stays in memory, and the next one sees the change again
  ends() { this.dots = null; this.pic.width = this.pic.height = 0; this.on = this.been = this.broke = this.pic.hidden = false; this.at = this.film = this.loop = this.book = this.busy = this.part = null; this.lay = ""; this.goes() }
  goal() { return {n: this.n, on: this.word === "charging" && this.n < 100} }
  // Two clocks: one unpacks, one shows. Neither runs when there's nothing to do
  goes() {
    if (!this.on || this.key === undefined || document.hidden) { if (this.at !== null) this.lies(); clearTimeout(this.maker); this.maker = 0; this.runs(0); this.el.hidden = !this.on || !this.been; return }
    if (!LIES || this.broke) { this.el.hidden = false; this.pic.hidden = true; this.says.style.opacity = 1; return this.runs(0) }
    const {book} = this, goal = this.goal(), has = l => !!book && l.every(n => book.open.has(n)); if (!this.been && this.at === null && has(book?.change(goal) || [])) { this.film = goal; this.at = 0 }
    if (this.been && has(book?.still() || [])) {
      const l = goal.on ? book.boil(goal.n) : 0, lets = () => { if (this.loop) book.open.delete("l" + this.loop.n) }; if (!l) { lets(); this.loop = null } else if (this.loop?.n !== l && has(["l" + l])) { lets(); this.loop = {n: l, at: this.loop?.at || 0} }
      if (this.lay !== this.key) { this.lay = this.key; if (!this.loop) this.tries(() => book.rests(goal, this.dots)) }
    }
    if (this.broke) return; this.unpacks(goal, has); this.el.hidden = !this.been && this.at === null; this.runs(this.at !== null ? QUICK : this.loop ? SLOW : 0)
  }
  runs(ms) { if (ms === this.pace) return; clearInterval(this.player); this.pace = ms; this.player = ms ? setInterval(() => this.turns(), ms) : 0 }
  breaks(e) { this.broke = true; this.at = this.loop = this.book = this.busy = this.part = null; Shell.log?.(`carcass.bin: ${e?.message}`); this.goes() }
  tries(draw) { try { if (!this.dots) { this.dots = new Uint32Array(W * H); this.pic.width = W; this.pic.height = H } draw(); this.pic.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(this.dots.buffer), W, H), 0, 0); this.painted++ } catch (e) { this.breaks(e) } }
  // The next part that's missing, one at a time, and of it one bite at a time
  unpacks(goal, has) {
    const {book} = this; if (this.maker || this.busy || this.at !== null) return; const l = !book ? ["file"] : !this.been ? book.change(goal) : [...book.still(), ...goal.on ? ["l" + book.boil(goal.n)] : []], name = l.find(n => !has([n])); if (this.part?.name !== name) this.part = null; if (!name) return
    this.maker = setTimeout(() => {
      this.maker = 0; if (performance.now() - this.touched < TOUCHED) return this.goes(); const mine = this.busy = {}, done = e => { if (this.busy !== mine) return; this.busy = null; if (e) this.breaks(e); else this.goes() }
      if (!this.part) { this.unpacked++; this.part = {name, bites: book?.bites(name)} } const {part} = this
      ;(book ? part.bites.next().then(b => { if (b.done && this.part === part) this.part = null }) : opens().then(b => { if (this.busy === mine) { this.book = b; this.part = null } })).then(() => done(), e => done(e || Error("")))
    }, this.part ? BREATH : Math.max(REST, book ? 0 : this.from - performance.now()))
  }
  turns() {
    const {book, loop} = this; if (this.at === null) { if (loop) this.tries(() => book.boiling(loop.at = (loop.at + 1) % book.loop, loop.n, this.dots)); return }
    const i = this.at++; if (i > book.last) { this.lies(); return this.goes() } this.tries(() => book.draws(i, this.film, this.dots)); if (this.broke) return; this.says.style.opacity = sign(i); for (const [at, name, volume, pan, rate] of CUES) if (at === i) Shell.sound?.(name, {volume, pan, rate});
  }
  // The change is over, or nobody looks any more: from now on it lies there, and what only the change needed is let go
  lies() { this.at = this.film = null; this.been = true; this.says.style.opacity = 1; this.lay = ""; const keeps = this.book.still(); for (const n of [...this.book.open.keys()]) if (!keeps.includes(n)) this.book.open.delete(n) }
}
