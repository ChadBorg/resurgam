// What a finger on the keyboard of the lower screen means: which key is typed and when, Shift, Ctrl, Alt and Windows, what is held, and that nothing stays held over there.
// How the keys look and where they lie is the board's own thing (board.js): this one asks it for a key, tells it what is pressed, and knows no place and no picture.
// Nothing that is typed here is kept or written down anywhere. Passwords go through here.
//
// The rules of the fingers, the states of Shift and the times are those of Android's own keyboard, LatinIME, carried over from Java and changed:
//   PointerTracker, PointerTrackerQueue, ModifierKeyState, ShiftKeyState, KeyboardState, TimerHandler, config-common.xml
//   android.googlesource.com/platform/packages/inputmethods/LatinIME, Copyright (C) 2010 to 2013 The Android Open Source Project, Apache License 2.0
// What is the same: a key counts when the finger leaves it, so whoever slides off a wrong one onto the right one types only the right one. A second finger types the first one's key first.
//   Shift tapped is for the next key, twice it stays, held it's as long as it's held. The key for the signs, held or slid from, comes back by itself. A finger that trembles types once.
// What is changed, because there's a PC at the other end and no text field:
//   A key is a real one that goes down and up. Rested on, a letter goes down and stays down until the finger leaves, and is repeated over there. Backspace, arrows, Esc and F keys go down at once,
//   in a game all of them do, and there a finger that slides lets go of one and presses the next. Ctrl, Alt and Windows do what Shift does. Windows alone opens the start menu. Nothing is corrected.
export const TIMES = {rests: 300, twice: 300, trembles: 40, near: 12.6, first: 400, next: 50, start: 1000}
const HOLDS = {42: "shift", 29: "ctrl", 56: "alt", 125: "win"}, CODES = {shift: 42, ctrl: 29, alt: 56, win: 125}
// What one writes with: these wait for the finger to leave. All others go down at once
const WRITES = new Set([...Array(12).keys()].map(i => i + 2).concat([15, 28, 57], ...[[16, 27], [30, 41], [43, 53]].map(([a, b]) => [...Array(b - a + 1).keys()].map(i => i + a))))
const ARROWS = new Set([103, 105, 106, 108])

export class Typing {
  // steer: Shell.steer. feels(): a tick under the finger. own(id): a key of ours was tapped, "away"
  constructor(board, steer, {feels = () => {}, own = () => {}} = {}) {
    Object.assign(this, {board, steer, feels, own, on: true, game: false, page: "abc", home: false, fingers: new Map(), last: null, mods: {}, keys: new Map()}); for (const m in CODES) this.mods[m] = {state: "", down: false, finger: null, at: -1e9, timer: 0}
    const box = board.box, at = p => [p.clientX, p.clientY]
    box.addEventListener("pointerdown", p => { p.preventDefault?.(); if (!this.on) return; try { box.setPointerCapture?.(p.pointerId) } catch { /* it has gone already */ } this.down(p.pointerId, ...at(p)) })
    box.addEventListener("pointermove", p => this.move(p.pointerId, ...at(p))); box.addEventListener("pointerup", p => this.up(p.pointerId, ...at(p)))
    box.addEventListener("touchend", e => e.preventDefault())          // no click comes after it: with the board put away it would fall on the button that lay under the finger, and that is the one that opens it
    for (const n of ["pointercancel", "lostpointercapture"]) box.addEventListener(n, p => { if (this.fingers.has(p.pointerId)) this.lets() })          // the system has taken it: then none of them meant anything, as with Android's
  }
  // ---- fingers. key: what this one is on. sent: that key is down over there. from: it began on Shift and the like, or on the key for the signs
  down(id, x, y) {
    const now = performance.now(), l = this.last; if (l && now - l.at < TIMES.trembles && Math.hypot(x - l.x, y - l.y) < TIMES.near) return; if (this.fingers.has(id)) this.gone(id)
    const k = this.key(this.board.at(x, y, null)); if (!k) return; const f = {id, key: null, sent: false, from: "", mod: null, timer: 0, x, y}; this.fingers.set(id, f); this.feels()
    if (k.kind === "hold") { this.settles(null); f.from = "hold"; f.mod = HOLDS[k.code]; f.hold = k.id; f.key = k; this.board.down(k.id); return this.holds(f, now) }
    if (k.kind === "page") { this.settles(null); f.from = "page"; f.was = this.page; f.key = k; this.board.down(k.id); return this.turns(k.id) }
    this.onto(f, k)
  }
  move(id, x, y) {
    const f = this.fingers.get(id); if (!f) return; f.x = x; f.y = y; if (f.dull) return; const k = this.key(this.board.at(x, y, f.key?.id ?? null)); if ((k?.id ?? null) === (f.key?.id ?? null)) return
    if (f.from === "hold" && !f.slid) { if (!this.types(k)) return; this.with(f.mod); f.slid = true } else if (f.from === "page" && !f.slid) { if (!this.types(k)) return; f.slid = true }
    const rolls = f.sent && (this.game || ARROWS.has(f.key.code) && ARROWS.has(k?.code)), was = f.sent; this.off(f); if (was && !rolls) { f.dull = true; return }          // it was typed already: the next one isn't meant
    if (this.types(k) && k.kind !== "own") this.onto(f, k)          // a key of ours is only meant by whoever began on it
  }
  up(id, x, y) {
    const f = this.fingers.get(id); if (!f) return; this.move(id, x, y); this.last = {at: performance.now(), x, y}; this.leaves(f); if (this.fingers.get(id) === f) this.fingers.delete(id)
  }
  leaves(f) {
    const k = f.key
    if (f.from === "hold") { if (f.slid) this.ends(f); this.board.up(f.hold); return this.freed(f) }
    if (f.from === "page") { if (f.slid) this.ends(f); else this.board.up(k.id); if (f.slid || f.used) this.turns(f.was); return }
    if (k && k.kind === "own") { this.off(f); return this.own(k.id) } this.ends(f)
  }
  types(k) { return !!k && k.kind !== "hold" && k.kind !== "page" }
  key(id) { return id === null || id === undefined ? null : this.board.key(id) }
  // The finger is on this key now
  onto(f, k) {
    f.key = k; this.board.down(k.id); clearTimeout(f.timer); if (k.kind === "own") return
    if (k.kind === "sign") { if (k.again && !f.slid) f.timer = setTimeout(() => this.repeats(f), TIMES.first); return }
    if (this.game || !WRITES.has(k.code)) return this.presses(f); f.timer = setTimeout(() => this.presses(f), TIMES.rests)
  }
  off(f) { clearTimeout(f.timer); if (f.key) this.board.up(f.key.id); if (f.sent) this.releases(f); f.key = null }
  // It leaves: what lies under it is typed, and before that whatever another finger has begun earlier
  ends(f) { clearTimeout(f.timer); const k = f.key; if (k && !f.sent && !f.said) { this.settles(f); if (k.kind === "sign") this.signs(k); else this.presses(f) } this.off(f) }
  // Older fingers that still wait: theirs comes first, or the letters change places
  settles(before) { for (const f of [...this.fingers.values()]) { if (f === before) return; if (f.key && this.types(f.key) && f.key.kind !== "own" && !f.sent && !f.said && !f.dull) { clearTimeout(f.timer); if (f.key.kind === "sign") this.signs(f.key); else { this.presses(f, true); this.releases(f) } f.said = true } } }
  // One that has gone without a word: nothing is typed for it
  gone(id) { const f = this.fingers.get(id); this.fingers.delete(id); this.off(f); if (f.from === "hold") { this.board.up(f.hold); f.used = true; this.freed(f) } else if (f.from === "page") this.turns(f.was) }
  // ---- what goes over. Two fingers on one key are one key, and it comes up with the last of them
  goes(code, down) { const n = (this.keys.get(code) || 0) + (down ? 1 : -1); if (n < 0) return; this.keys.set(code, n); if (n === (down ? 1 : 0)) this.steer.key(code, down) }
  presses(f, late) {
    const k = f.key; if (!k || f.sent) return; clearTimeout(f.timer); if (!late) this.settles(f); this.unties(); const once = this.chords(); for (const m of once) this.sends(m, true); f.sent = true; f.once = once; this.goes(k.code, true); this.back(k)
  }
  releases(f) { if (!f.sent) return; f.sent = false; this.goes(f.key.code, false); if (f.once) this.lifts(f) }
  lifts(f) { for (const m of f.once || []) this.sends(m, false); f.once = null }
  unties() { for (const f of this.fingers.values()) if (f.once?.length) this.lifts(f) }          // Shift that was only for the last key: that one is still held, but this one isn't meant
  // A sign goes over as what it is, whatever keyboard the PC believes to have. With Ctrl, Alt or Windows it has to be a key
  signs(k) {
    const m = this.mods; if (k.code && ["ctrl", "alt", "win"].some(n => m[n].state)) {
      this.unties(); const once = this.chords(), shift = k.shift && !m.shift.down && !once.includes("shift"); for (const n of once) this.sends(n, true); if (shift) this.steer.key(42, true); this.goes(k.code, true); this.goes(k.code, false); if (shift) this.steer.key(42, false); for (const n of once) this.sends(n, false); return this.back(k)
    }
    this.chords(true); const held = m.shift.down; if (held) this.steer.key(42, false); this.steer.text(k.text); if (held) this.steer.key(42, true); this.back(k)
  }
  repeats(f) { if (!f.key || f.dull) return; if (!f.said) this.settles(f); f.said = true; this.signs(f.key); f.timer = setTimeout(() => this.repeats(f), TIMES.next) }
  // ---- Shift, Ctrl, Alt, Windows. "": off. once: for the next key. held: a finger is on it. stays. down: it is down over there
  holds(f, now) {
    const m = this.mods[f.mod]; clearTimeout(m.timer); f.was = m.state; f.twice = m.state === "once" && now - m.at < TIMES.twice && f.mod !== "win"; m.at = now; m.finger = f; m.state = "held"; m.timer = setTimeout(() => this.with(f.mod), TIMES.rests); this.tells()
  }
  // A finger is on it, and it's used or rested on: now it's down over there, for a click of the mouse as well
  with(mod) { const m = this.mods[mod]; clearTimeout(m.timer); if (!m.finger) return; m.finger.used = true; if (!m.down) this.sends(mod, true) }
  freed(f) {
    const m = this.mods[f.mod]; clearTimeout(m.timer); m.finger = null; if (f.used) { m.state = f.was === "stays" ? "stays" : ""; if (!m.state) this.sends(f.mod, false); return this.tells() }
    if (f.mod === "win" && f.was) { m.state = ""; this.taps(f.mod) } else if (f.was === "") { m.state = "once"; if (f.mod === "win") m.timer = setTimeout(() => { m.state = ""; this.taps("win"); this.tells() }, TIMES.start) } else if (f.twice) { m.state = "stays"; this.sends(f.mod, true) } else { m.state = ""; this.sends(f.mod, false) } this.tells()
  }
  taps(mod) { this.sends(mod, true); this.sends(mod, false) }
  sends(mod, down) { const m = this.mods[mod]; if (m.down === down) return; m.down = down; this.steer.key(CODES[mod], down) }
  // A key is typed: whoever is held is used now, and those that were only for one key are given to it. text: it's no key, so only Shift is over with it
  chords(text) {
    const once = []; for (const mod in this.mods) { const m = this.mods[mod]; if (m.state === "held") { if (!text) this.with(mod); else m.finger.used = true } else if (m.state === "once" && (!text || mod === "shift")) { clearTimeout(m.timer); m.state = ""; if (!text) once.push(mod) } } this.tells(); return once
  }
  tells() { const s = {}; for (const m in this.mods) s[m] = this.mods[m].state; const now = Object.values(s).join(); if (now !== this.told) { this.told = now; this.board.holds(s) } }
  // ---- the page with the signs. It comes back by itself: when its key was held, and else with the space or Enter after a sign
  turns(to) { this.page = to; this.home = false; this.board.page(to) }
  back(k) { for (const f of this.fingers.values()) if (f.from === "page") f.used = true; if (this.page === "abc" || [...this.fingers.values()].some(f => f.from === "page")) return; if (k.kind === "sign") this.home = true; else if (this.home && (k.code === 57 || k.code === 28)) this.turns("abc") }
  // ---- from outside. awake(false): the line broke, or the board is away. inGame: every key is down as long as the finger is on it, from the first moment
  awake(yes) { if (yes === this.on) return; if (!yes) this.lets(); this.on = yes; this.board.dead(!yes) }
  inGame(yes) { this.game = !!yes }
  // Nothing is held any more, here or over there, and what was only begun isn't typed. The keys first and Shift and the like last: nothing was meant without them
  lets() {
    for (const f of this.fingers.values()) { clearTimeout(f.timer); if (f.sent) { f.sent = false; this.goes(f.key.code, false) } } this.fingers.clear()
    for (const mod in this.mods) { const m = this.mods[mod]; clearTimeout(m.timer); this.sends(mod, false); m.state = ""; m.finger = null } this.keys.clear(); this.board.clear(); this.told = ""; this.tells(); if (this.page !== "abc") this.turns("abc")
  }
}
