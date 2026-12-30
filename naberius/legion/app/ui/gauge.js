// How full the Thor is while another device's screen is on the upper one: the bat that carries the blood (carcass.js). It lies on the edge of the keys, and the hollow of its belly is as full as the battery.
// Once in a look one sees how it comes, breaks and is emptied. From then on it's the picture at rest, painted only when the number has changed. While it charges the blood boils, in a loop.
// Beside a game nothing may stutter, so all its pictures are made ahead: in bites of a few milliseconds, seldom, and never while a finger is on the pad. The change begins when the last one is ready. If anything goes wrong only the number is there.
import {el} from "./dom.js"
import {ink, seal} from "./small.js"
import {power} from "./kinds.js"
import {loud} from "./bottle.js"
import {int} from "./blood.js"
import {CW, LAST, LOOP, bites, boils, change} from "./carcass.js"
export const LIES = true          // false: there's no bat, only the number
export const W = CW, H = 158, BITE = 8, REST = 32, TOUCHED = 500, QUICK = 1000 / 24, SLOW = 1000 / 6, STEP = 5          // ms: how long a bite is, how long nothing happens between two, how long after a finger; a picture of the change and one of the loop. STEP: the loop is made anew when the battery has moved by so many percent
export const EDGE = 143; const UP = 2, INK = 0x090507          // rows of this picture: where the keys begin, where the bat's own first row is. The dark round it
// [picture, sound, volume, side, pitch]
export const CUES = [[3, "claws", .28, .35, 1.1], [7, "claws", .32, .1, 1], [10, "claws", .3, -.15, 1.05], [16, "crack2", .62, -.2, 1], [18, "rips", .5, -.2, 1], [18, "cloth", .4, 0, 1], [20, "thud", .6, -.1, 1.1], [22, "split1", .5, -.1, 1], [31, "crack1", .72, 0, .95], [31, "split2", .36, .05, 1.05], [38, "thud", .5, -.1, .95], [40, "crack3", .55, -.1, 1.05], [41, "split3", .4, 0, .95], [42, "rips", .62, -.3, .9], [46, "drop1", .3, -.3, 1], [54, "drop2", .26, .1, .95]]
// how light the cave behind it still is, at which picture; and how much of the number is there
const line = (l, n) => { for (let i = 1; i < l.length; i++) if (n < l[i][0]) { const [a, u] = l[i - 1], [b, v] = l[i]; return n < a ? u : u + (v - u) * (n - a) / (b - a) } return l[l.length - 1][1] }, DARK = [[0, 1], [9, .45], [16, .4], [18, .16], [49, .16], [63, 1]], light = n => Math.round(line(DARK, n) * 8) / 8, sign = n => Math.round(line([[53, 0], [59, 1]], n) * 3) / 3
const spread = (a, w, h, r, most) => { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) { let s = 0; const at = x => a[y * w + Math.max(0, Math.min(w - 1, x))]; if (most) { for (let x = 0; x < w; x++) { let m = 0; for (let i = -r; i <= r; i++) m = Math.max(m, at(x + i)); o[y * w + x] = m } continue } for (let i = -r; i <= r; i++) s += at(i); for (let x = 0; x < w; x++) { o[y * w + x] = s / (2 * r + 1); s += at(x + r + 1) - at(x - r) } } return o }
const turned = (a, w, h) => { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[x * h + y] = a[y * w + x]; return o }, both = (a, w, h, r, most) => turned(spread(turned(spread(a, w, h, r, most), w, h), h, w, r, most), h, w)
// The bat as it's laid on the page: its dots, round them a soft dark, or it would lie among the stones of his cave like one of them, and while it comes the whole cave goes dark
export function laid(p, day = 1) {
  const n = W * H, o = new Uint32Array(n); let m = new Float32Array(n); for (let y = 0; y < p.h && y + UP < H; y++) for (let x = 0; x < W; x++) if (p.c[y * W + x]) m[(y + UP) * W + x] = 1
  m = both(m, W, H, 2, true); for (const r of [5, 5, 4]) m = both(m, W, H, r)
  for (let i = 0; i < EDGE * W; i++) { const a = Math.round(255 * Math.max(.72 * m[i], 1 - day)); o[i] = (a << 24 | INK) >>> 0 }
  for (let y = 0; y < p.h && y + UP < H; y++) for (let x = 0; x < W; x++) { const c = p.c[y * W + x]; if (c) o[(y + UP) * W + x] = int(c) } return o
}
export class Gauge {
  constructor() { this.pic = el("canvas", {width: W, height: H}); this.name = seal("thor"); this.is = el("b"); this.says = el("p", {}, this.name, this.is); this.el = el("div", {class: "gauge", hidden: true, "aria-hidden": "true"}, this.pic, this.says); this.painted = this.bitten = this.pace = 0; this.touched = -1e9; this.lay = ""; this.film = this.loop = this.made = this.job = null }
  // What the Thor feels of itself. Until it has said something there's nothing
  feels(s) {
    if (!s) return; const n = s.battery == null ? null : Math.max(0, Math.min(100, s.battery)), word = n === null ? "unknown" : power(s), key = `${n} ${word}`; if (key === this.key) return; this.key = key; this.n = n; this.word = word
    ink(this.name, n === null ? "off" : "lit"); this.is.textContent = n === null ? "Thor" : `Thor ${n} %`; this.says.classList.toggle("loud", loud(n, word)); this.goes()
  }
  // Whether it's to be seen: the pad is there, and nothing lies over it
  shown(on) { this.on = !!on; this.goes() }
  // A finger is on the pad: for a moment nothing is made
  touch() { this.touched = performance.now() }
  // The look is over: the next one sees the change again
  ends() { this.on = this.been = false; this.film = this.loop = this.made = this.job = null; this.lay = ""; this.goes() }
  goal() { return {level: (this.n || 0) / 100, away: this.n === null, foam: this.n === 100, bubbles: this.word === "charging" && this.n < 100} }
  // Two clocks: one makes pictures, one shows them. Neither runs when there's nothing to do
  goes() {
    if (!this.on || this.key === undefined || document.hidden) { if (this.film?.at != null) this.lies(); clearTimeout(this.maker); this.maker = 0; this.runs(0); this.el.hidden = !this.on || !this.been; return }
    if (!LIES || this.broke) { this.el.hidden = false; this.pic.hidden = true; this.says.style.opacity = 1; return this.runs(0) }
    this.makes(); this.el.hidden = !this.been && this.film?.at == null; this.runs(this.film?.at != null ? QUICK : this.been && this.loop ? SLOW : 0)
  }
  runs(ms) { if (ms === this.pace) return; clearInterval(this.player); this.pace = ms; this.player = ms ? setInterval(() => this.tries(() => this.turns()), ms) : 0 }
  tries(f) { try { f() } catch { this.broke = true } this.goes() }
  // What is to be drawn next, and what becomes of it
  next() {
    if (!this.been) { const f = this.film ||= {goal: this.goal(), pics: []}, i = f.pics.length; return i > LAST ? null : {key: "film " + i, draw: () => change(i, f.goal), day: light(i), got: o => { f.pics.push(o); if (i === LAST) f.at = 0 }} }
    const goal = this.goal(), {key, loop} = this; if (!goal.bubbles) this.loop = this.made = null; if (this.lay !== key && !(goal.bubbles && loop)) return {key: "lies " + key, draw: () => change(LAST, goal), day: 1, got: o => { this.paint(o); this.lay = key }}
    if (!goal.bubbles || loop && Math.abs(loop.n - this.n) < STEP) return null; const m = this.made ||= {n: this.n, pics: []}, i = m.pics.length; return {key: `boils ${m.n} ${i}`, draw: () => boils(i, m.n / 100), day: 1, got: o => { m.pics.push(o); if (i === LOOP - 1) { m.at = loop ? loop.at : 0; this.loop = m; this.made = null } }}
  }
  makes() {
    if (this.maker) return; const w = this.next(); if (!w) return
    this.maker = setTimeout(() => { this.maker = 0; if (!this.on) return; this.tries(() => { if (performance.now() - this.touched < TOUCHED) return; if (this.job?.key !== w.key) this.job = {key: w.key, go: bites(w.draw), p: null}; this.bitten++; const j = this.job; if (j.p) { this.job = null; w.got(laid(j.p, w.day)) } else j.p = j.go(BITE) }) }, REST)
  }
  turns() {
    const f = this.film, l = this.loop; if (f?.at == null) { if (l) this.paint(l.pics[l.at = (l.at + 1) % LOOP]); return }
    const i = f.at++; this.paint(f.pics[i]); f.pics[i] = null; this.says.style.opacity = sign(i); for (const [at, name, volume, pan, rate] of CUES) if (at === i) Shell.sound?.(name, {volume, pan, rate}); if (i === LAST) this.lies()
  }
  // The change is over, or nobody looks any more: from now on it lies there
  lies() { this.film = null; this.been = true; this.says.style.opacity = 1; this.lay = "" }
  paint(o) { this.pic.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(o.buffer), W, H), 0, 0); this.painted++ }
}
