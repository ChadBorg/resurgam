// How the stones of the lower page move, and which of them lies where. Each keeps numbers between 0 and 1 and goes on by the time that has passed, so it's the same at 60 or 120 pictures a second,
// and a press in the middle of anything takes over from where things are. The stone answers in the picture the finger comes in, nothing waits
import {slab, TONES} from "./slabs.js"
import {abgr} from "./stone.js"
import {el} from "./dom.js"
const go = (v, goal, up, down, dt) => (goal > v ? Math.min(goal, v + dt / up) : Math.max(goal, v - dt / down)), NEVER = -1e9
// "Leave", in sixtieths of a second after the touch: he walks out of the door, one dot every other picture, then it falls shut faster and faster, a picture each. Should the page still be there after that (the finger slid off), it all runs back
const WAY = Array.from({length: 27}, (_, i) => i < 11 ? 2 * i : i + 10), GOES = WAY.map((f, i) => [f ? f / 60 - .004 : 0, "out" + (i + 1)]), BACK = [...WAY].reverse().map((f, i) => [1.6 + (36 - f) / 72, "out" + (27 - i)])
// What a sign does by itself when it's pressed: [seconds after the touch, sign], "" is the sign as it was
const ACT = {out: [...GOES, ...BACK, [2.12, ""]], burst: [[0, "burst1"], [.06, "burst2"], [.62, "burst3"], [.72, ""]],
  next0: [[0, "leap0"], [.05, "wake0"], [.12, "next1"]], next1: [[0, "leap1"], [.05, "wake1"], [.12, "next2"]], next2: [[0, "leap2"], [.05, "wake2"], [.12, "next0"]], play: [[0, "play1"], [.05, "play2"], [.13, "play3"]], desk: [[0, "desk1"], [.06, "desk2"], [.12, "desk3"], [.18, "desk4"]], pane: [[0, "pane1"], [.05, "pane2"], [.42, "pane1"], [.48, ""]], type: [[0, "type1"], [.07, "type2"], [.14, "type"], [.19, "type2"], [.24, "type"], [.29, "type2"], [.34, ""]]}, LONG = n => (ACT[n] ? ACT[n][ACT[n].length - 1][0] : 0)
// "Leave": the door is shut, and until then it's light out there. One has seen that, and now the stones make room for the cave. They're gone
const SHUT = .6, ROOM = .7, OUT = .82
export class Stone {
  // names: what it can show. between: what is seen while it turns from one to the other. red: blood runs into its sign while it's on. walks: a press takes it on to its next sign, for nobody tells it which one it's at. at: when it's pressed its sign goes there by itself
  constructor(names = [""], {between = null, red = false, walks = false, at = false, on = false} = {}) { Object.assign(this, {names, between, red, walks, at, on, off: false, busy: false, nth: 0, finger: false, near: 0, down: 0, blaze: 0, give: 0, full: on ? 1 : 0, open: 1, wait: 0, since: NEVER, gives: 9, written: 0, then: null}) }
  get base() { return this.names[this.nth] }
  // off: there's nothing to be had, it's dead stone. busy: he's still at what the last press wanted
  touch() { if (this.off || this.busy) return; this.finger = true; this.since = 0; this.near = Math.max(this.near, .6); this.down = Math.max(this.down, .34); this.blaze = 1 }
  // taken: the finger left it where it had come down, so that was a press
  let(taken) { if (!this.finger) return; this.finger = false; if (this.walks && taken) this.then = this.next }
  get next() { return (this.nth + 1) % this.names.length }
  pushed(after = 0) { this.gives = -after }          // its neighbour was struck, or the wolf's howl has got here
  // What the shell says it is. Until then it stays what it was. now: without a move, for nobody has seen it otherwise
  turns(n, now) { if (now) { this.nth = n; this.then = null; this.open = 1; this.since = NEVER } else if (n !== (this.then ?? this.nth)) this.then = n }
  lit(on, now) { this.on = on; if (now) this.full = on ? 1 : 0 }
  // Like after a long while: nothing is under way any more
  rests() { Object.assign(this, {finger: false, near: 0, down: 0, blaze: 0, give: 0, gives: 9, wait: 0, since: NEVER, open: 1, full: this.on ? 1 : 0, written: this.on ? 9 : 0, nth: this.then ?? this.nth, then: null}) }
  step(dt) {
    this.since += dt; this.gives += dt; this.written = this.on ? this.written + dt : 0; if (this.wait > 0) this.wait -= dt; if (this.finger && this.base === "out") this.since = Math.min(this.since, 1.5)          // while one keeps the finger on it he is out
    if (this.at && !this.finger && this.since >= LONG(this.base) && this.since < 1e6) { this.nth = this.next; this.since = NEVER }
    this.near = go(this.near, this.finger || this.base === "out" && this.since >= 0 && this.since < SHUT ? 1 : 0, .05, .18, dt); this.down = go(this.down, this.finger ? 1 : 0, .05, .2, dt); this.blaze = go(this.blaze, this.finger ? 1 : 0, .02, .45, dt); this.give = this.gives >= 0 && this.gives < .1 ? 1 : go(this.give, 0, 1, .12, dt)
    const goal = this.on ? 1 : 0; if (this.wait <= 0 || goal < this.full) this.full = goal > this.full ? Math.min(1, this.full + dt / .26 * (.5 + 1.1 * (1 - this.full))) : go(this.full, goal, 1, .18, dt)
    const half = this.red ? .05 : .08; if (this.then !== null) { this.open = go(this.open, 0, 1, half, dt); if (this.open <= 0) { this.nth = this.then; this.then = null; this.since = NEVER } } else this.open = go(this.open, 1, half, 1, dt); return this.moves
  }
  get moves() { return this.since >= 0 && this.since < LONG(this.base) + .1 && !(this.finger && this.since >= 1.5) || (this.finger ? this.down < 1 || this.since < .2 : this.near > 0 || this.down > 0) || !this.finger && this.blaze > 0 || this.gives < .1 || this.give > 0 || this.full !== (this.on ? 1 : 0) || this.on && this.written < .4 || this.open < 1 || this.then !== null }
  // What slab() needs of it just now. In steps, so that the same picture isn't worked out twice
  part(x0, x1) {
    let n = this.open < 1 && this.between ? (Array.isArray(this.between) ? (this.open < .4 ? this.between[2] : this.between[this.nth]) : this.between) : this.base; const base = n, q = (v, s = 12) => Math.round(v * s) / s; for (const [t, s] of ACT[base] || []) if (this.since >= t) n = s || base
    return {name: n, x0, x1, off: this.off, near: q(this.near), down: q(this.down), blood: this.red ? q(this.full, 20) : 0, blaze: q(this.blaze), give: this.give > .2 ? 1 : 0, moon: base === "pane" && this.since >= 0 && this.since < .47 ? q(Math.max(0, Math.min(1, this.since < .045 ? .4 : 1 - (this.since - .22) / .24))) : 0, ink: base === "type" ? q(Math.min(1, this.on ? this.written / .28 : this.full), 30) : 0}
  }
}
// The switch: two halves of one broken stone. The blood leaves the old one, crosses the break and fills the other
export class Halves {
  constructor() { this.a = [new Stone(["mouse"], {red: true}), new Stone(["gamepad"], {red: true})]; this.flow = this.runs = 0 }
  is(i, now) { this.a.forEach((s, k) => { if (s.on !== (k === i) && k === i && !now) { s.wait = .08; this.runs = 1 } s.lit(k === i, now) }) }
  rests() { for (const s of this.a) s.rests(); this.runs = 0 }
  step(dt) { let m = false; for (const s of this.a) m = s.step(dt) || m; this.runs = this.a.some(s => s.full !== (s.on ? 1 : 0)) ? 1 : go(this.runs, 0, 1, .4, dt); this.flow += dt * 2.2 * this.runs; return m || this.runs > 0 }
}
// A little dust falls out of the joint below a stone that's pushed
class Dust {
  constructor() { this.a = [] }
  fall(x0, x1, n, seed) { const r = (i, k) => { const v = Math.sin((seed + i * 7.3 + k * 3.1) * 12.9898) * 43758.5453; return v - Math.floor(v) }; for (let i = 0; i < n; i++) this.a.push({x: x0 + 2 + r(i, 1) * (x1 - x0 - 4), y: 0, v: 8 + 26 * r(i, 2), t: -.03 * r(i, 3), life: .22 + .2 * r(i, 4), big: r(i, 5) > .7}) }
  step(dt) { for (const d of this.a) { d.t += dt; if (d.t > 0) { d.v += 260 * dt; d.y += d.v * dt } } this.a = this.a.filter(d => d.t < d.life); return this.a.length > 0 }
}
// Pictures of stones that were needed just now. The same ones come again with every press
const kept = new Map(), LAST = 90
const cut = (key, w, h, parts, o) => { let p = kept.get(key); if (p) kept.delete(key); else p = slab(w, h, parts, o); kept.set(key, p); if (kept.size > LAST) kept.delete(kept.keys().next().value); return p }
// All the stones of one page. In dots of the lower screen, 248 by 216; the style sheet makes sizes of them (.cut)
export class Row {
  constructor(box) { this.box = box; this.all = []; this.dust = new Dust(); this.last = 0; this.off = false }
  // e: the button, or the two of the switch. right: how far its right edge lies from that of the page, null: it stands in a row of others. top: it's one of the upper ones, below them there's room for dust
  add(e, stone, w, h, {right = null, top = false, seed = 7, ...o} = {}) {
    const b = [e].flat(), two = b.length > 1, c = el("canvas", {"aria-hidden": "true"}), s = {b, stone, w, h, c, right, top, two, o: {seed, thick: h > 30 ? 4 : 2, word: h > 30, ...o}, key: ""}, on = i => (two ? stone.a[i] : stone)
    b.forEach((e, i) => { e.classList.add("cut"); for (const [k, v] of Object.entries({"--w": two ? (i ? w - 40 : 40) : w, "--h": h, "--x": right === null ? 0 : two && !i ? right + w - 40 : right})) e.style.setProperty(k, String(v))
      const up = yes => { if (!on(i).finger) return; on(i).let(yes); this.goes() }; e.addEventListener("pointerdown", () => { if (on(i).off || on(i).busy) return; on(i).touch(); this.struck(s, i); this.goes() }); e.addEventListener("pointerup", () => up(true)); for (const n of ["pointercancel", "pointerleave"]) e.addEventListener(n, () => up(false)); e.addEventListener("click", () => { if (on(i).off || on(i).busy || on(i).since >= 0 && on(i).since < 2) return; on(i).touch(); this.struck(s, i); on(i).let(true); this.goes() }) })          // pressed without a finger, it does the same
    b[0].prepend?.(c); this.all.push(s); return stone
  }
  // Whoever lies beside the one that's struck gives way a little, and out of the joint falls dust
  struck(s, i) { const l = this.all.filter(o => o.right !== null && o.top === s.top && !o.b[0].hidden).sort((a, b) => b.right - a.right), n = l.indexOf(s); if (n < 0) return; if (s.two) { s.stone.a[1 - i].pushed(); if (i) l[n + 1]?.stone.pushed() } else for (const o of [l[n - 1], l[n + 1]]) (o?.two ? o.stone.a[1] : o?.stone)?.pushed(); if (s.top) this.falls(s, 6, s.two ? i : null) }
  falls(s, n, i = null) { const x = 248 - s.right - s.w; this.dust.fall(x + (i === 1 ? 40 : 0), i === 0 ? x + 40 : x + s.w, n, x + this.last % 97) }
  // His howl runs over the page and shakes the others, those near him first
  howls(from) { const at = s => [248 - s.right - s.w / 2, s.top ? 0 : 125], [x, y] = at(from); for (const s of this.all) if (s !== from && s.right !== null && !s.b[0].hidden) { const [a, b] = at(s), d = .06 + Math.hypot(a - x, b - y) / 900; s.two ? s.stone.a.forEach((h, i) => h.pushed(d + (i ? 0 : .06))) : s.stone.pushed(d); if (s.top) setTimeout(() => { if (this.off) return; this.falls(s, 4); this.goes() }, d * 1000) } }
  // Something may have changed: what's there is drawn, and it moves as long as anything has to. sleeps: the keyboard lies over all of it
  goes() { if (this.off) return; if (this.sleeps) { for (const s of this.all) s.stone.rests(); this.dust.a = []; return } this.paint(); if (this.raf) return; this.last = 0; const beat = t => { this.raf = 0; if (this.off || this.sleeps) return; const dt = this.last ? Math.min(.05, (t - this.last) / 1000) : 1 / 60; this.last = t; let m = this.dust.step(dt); for (const s of this.all) m = s.stone.step(dt) || m; this.paint(); if (m) this.raf = requestAnimationFrame(beat) }; this.raf = requestAnimationFrame(beat) }
  paint() {
    for (const s of this.all) {
      if (s.b.every(e => e.hidden)) continue; const parts = s.two ? s.stone.a.map((h, i) => h.part(i ? 40 : 0, i ? s.w : 40)) : [s.stone.part(0, s.w)], flow = s.two ? Math.round(s.stone.flow * 12) / 12 : 0, key = `${s.w} ${s.h} ${s.o.seed} ${flow} ${JSON.stringify(parts)}`; if (key === s.key) { if (!s.two) s.b[0].classList.toggle("dull", s.stone.off || s.stone.busy); continue } s.key = key
      const p = cut(key, s.w, s.h, parts, {...s.o, flow, mend: s.two}), {c} = s; if (c.width !== p.w || c.height !== p.h) { c.width = p.w; c.height = p.h; c.style.setProperty("--w", String(p.w)); c.style.setProperty("--h", String(p.h)) } c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(p.d.buffer), p.w, p.h), 0, 0)
      s.b.forEach((e, i) => { const q = p.parts[s.two ? i : 0]; e.style.setProperty("--d", String(q.dy)); e.classList.toggle("lit", !q.off && (q.blood > .5 || q.near > .5)); e.classList.toggle("dull", !!q.off || !s.two && s.stone.busy) })
    }
    const {a} = this.dust; if (!a.length) { this.air?.remove(); this.air = null; return } if (!this.air) { this.air = el("canvas", {class: "dust", "aria-hidden": "true"}); this.air.width = 248; this.air.height = 26; this.box.append(this.air) }
    const d = new Uint32Array(248 * 26), A = abgr(TONES[6]), B = abgr(TONES[8]); for (const q of a) { const x = Math.round(q.x), y = Math.round(q.y); if (q.t > 0 && y < 26 && x >= 0 && x < 248) d[y * 248 + x] = q.big ? B : A } this.air.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(d.buffer), 248, 26), 0, 0)
  }
  // The look is over. Somebody who pressed "Leave" sees him go and the door fall shut, then the stones are gone too. Nothing can be pressed any more. falls(left): the door will be shut in so many seconds, whoever has a sound for it gives back how to end it
  leaves(gone, falls) { const s = this.all.find(s => s.stone.base === "out"), left = s && !this.sleeps && s.stone.since >= 0 ? OUT - s.stone.since : 0, end = () => { if (this.off) return; this.stops(); gone() }; if (left <= 0) return end(); const at = (when, f) => setTimeout(() => { if (!this.off) f() }, Math.max(0, when - s.stone.since) * 1000)
    const hush = falls?.(SHUT - s.stone.since); this.box.classList.add("over"); at(SHUT, () => { this.falls(s, 7); this.goes() }); at(ROOM, () => { this.box.classList.add("gone"); hush?.((OUT - ROOM) * 1000) }); setTimeout(end, left * 1000); return end }
  stops() { this.off = true; if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0 }
}
