// How the cave sounds. What he does has a name (life.onSound); here it says which recording that is, how loud and from which side. Everything is soft and low: far more felt than heard.
// name: [recordings (one of them, never the same twice), volume, side (-1 left, 1 right), how much its pitch may wander]
export const HOW = {
  slam: [["slam"], .5, -.05, 0], strike: [["strike"], .5, -.4, 0], cloth: [["cloth"], .22, 0, .08], laid: [["laid"], .34, 0, .04], page: [["page1", "page2", "page3"], .2, -.05, .06],
  claws: [["claws"], .16, .3, .1], tap: [["tap"], .1, .35, .12], stone: [["stone"], .3, -.45, .06], staff: [["staff1", "staff2"], .24, -.1, .05], step: [["step1", "step2", "step3"], .2, 0, .06],
  whisper: [["whisper"], .16, .3, .05], tear: [["tear"], .4, .5, .05], paper: [["paper"], .22, .35, .05], lit: [["lit"], .42, .35, 0], done: [["done"], .42, .3, 0], wings: [["wings"], .2, .4, .08],
  dark: [["dark"], .5, -.1, 0], gone: [["gone"], .46, -.1, 0], thud: [["thud"], .55, -.45, 0], crack: [["crack1", "crack2", "crack3"], .3, -.45, .08], set: [["set"], .4, -.45, 0],
  breath: [["breath1", "breath2"], .11, 0, .12], drop: [["drop1", "drop2"], .1, -.6, .1]}
// What is always there: two fires that never run in step, one on each side, and the air of the room. In a send the letter burns, on the side of his hand
export const ALWAYS = [["fire", .17, -.55, .97], ["fire", .15, .55, 1.04], ["room", .1, 0, 1]], BURNS = ["burns", .2, .35, 1]
export const FILES = [...new Set([...Object.values(HOW).flatMap(h => h[0]), ...ALWAYS.map(a => a[0]), BURNS[0]])]
// All of it together: so that it's as loud as in the sample when the setting stands on 7 of 10
const ALL = 1.8, loud = v => Math.min(1, v * ALL)
// The cave's ear: hears what he does and has the shell play it. The shell sees to the rest: the switch and the volume in the settings, silence when nobody looks, a whisper while music plays
export class Ear {
  constructor(life, rand = Math.random) { this.life = life; this.rand = rand; this.last = {}; this.loops = []; this.burning = null; this.ready = false; this.until = {} }
  async start() { try { const r = await Shell.sounds?.(FILES); this.ready = !!r?.ok } catch { this.ready = false } if (this.ready && !this.life.asleep) this.fills() }
  fills() { if (!this.ready || this.loops.length) return; this.loops = ALWAYS.map(([name, volume, pan, rate]) => Shell.sound(name, {volume: loud(volume), pan, rate, loop: true, fade: 900})); this.until = {breath: 40, drop: 200} }
  empties(fade = 2500) { for (const id of this.loops) Shell.hush(id, fade); this.loops = []; this.cools(fade) }
  cools(fade = 700) { if (this.burning != null) Shell.hush(this.burning, fade); this.burning = null }
  says(name, more = 1, side) {
    const how = HOW[name]; if (!this.ready || !how || this.quiet) return; const [of, v, pan, wander] = how; let i = Math.floor(this.rand() * of.length); if (of.length > 1 && i === this.last[name]) i = (i + 1) % of.length; this.last[name] = i
    Shell.sound(of[i], {volume: loud(v * more), pan: side ?? pan, rate: 1 + wander * (this.rand() * 2 - 1)})
    if (name === "lit" && this.burning == null) { const [n, volume, p, rate] = BURNS; this.burning = Shell.sound(n, {volume: loud(volume), pan: p, rate, loop: true, fade: 900}) }
  }
  // Once in every moment of the cave (24 a second). quiet: another device's screen is on, and that has a sound of its own
  moment() {
    if (!this.ready) return; const l = this.life; if (l.asleep || this.quiet) { if (this.loops.length) this.empties(this.quiet ? 500 : 2500); return } if (!this.loops.length) this.fills()
    if (this.burning != null && !(l.s.fire > 0)) { if (++this.out > 12) this.cools() } else this.out = 0
    const r = this.rand; for (const [name, least, more] of [["breath", 120, 200], ["drop", 480, 720]]) if (!(name === "breath" && l.s.away) && --this.until[name] <= 0) { this.until[name] = least + Math.floor(more * r()); this.says(name, .8 + .2 * r(), name === "breath" ? 1.2 * r() - .6 : undefined) }
  }
}
