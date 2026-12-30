// How the cave sounds. What he does has a name (life.onSound); here it says which recording that is, how loud and from which side. Everything is soft, but a small loudspeaker gives next to nothing below 350 Hz, so what counts lies above it; the deep is for headphones. A test measures that.
// Only what he does so far; a test sees to it that nothing is called that isn't there, and that nothing lies here that nobody plays
import {PLAYS} from "./walled.js"
// name: [recordings (one of them, never the same twice), volume, side (-1 left, 1 right), how much its pitch may wander, and how high it is played if not as it was recorded]
export const HOW = {
  slam: [["slam"], 1, -.05, 0], strike: [["strike"], 1, -.4, 0], cloth: [["cloth"], .65, 0, .08], laid: [["laid"], 1, 0, .04], page: [["page1", "page2", "page3"], .68, -.05, .06],
  claws: [["claws"], .82, .3, .1], tap: [["tap"], .95, .35, .12], stone: [["stone"], 1, -.45, .06], step: [["step1", "step2", "step3"], .87, 0, .06],
  whisper: [["whisper"], .56, .3, .05], tear: [["tear"], .66, .5, .05], paper: [["paper"], 1, .35, .05], lit: [["lit"], .72, .35, 0], done: [["done"], 1, .3, 0], wings: [["wings"], .95, .4, .08],
  dark: [["dark"], .75, -.1, 0], gone: [["gone"], 1, -.1, 0], thud: [["thud"], 1, -.45, 0], crack: [["crack1", "crack2", "crack3"], 1, -.45, .08], set: [["set"], 1, -.45, 0],
  splinter: [["splinter"], .89, -.4, .06], rips: [["rips"], .85, -.4, .04], coils: [["coils"], .8, -.38, .05], ring: [["ring"], .95, -.38, .06], split: [["split1", "split2", "split3"], 1, -.38, .08],
  boom: [["boom"], 1, -.3, 0], click: [["click"], .98, -.38, .06], locks: [["latch"], .98, -.38, .05], whirl: [["whirl"], .72, -.38, .05], wet: [["wet"], .8, -.4, .1], beat: [["beat"], 1, -.45, 0], seal: [["seal"], .85, -.38, .04], choke: [["choke"], .95, -.38, 0], whine: [["whine"], .56, -.38, .02], whine2: [["whine"], .64, -.38, .02, 1.14], whine3: [["whine"], .78, -.38, .02, 1.32], screech: [["screech"], .8, -.42, .05], huff: [["huff"], .95, 0, .05],
  // the sword: its joints have a sound each, the eighth is the last (sword-tools/sword-sounds.js made them)
  joint1: [["joint1"], .8, -.45, .03], joint2: [["joint2"], .84, -.45, .03], joint3: [["joint3"], .87, -.45, .03], joint4: [["joint4"], .9, -.45, .03], joint5: [["joint5"], .94, -.45, .03], joint6: [["joint6"], .97, -.45, .03], joint7: [["joint7"], 1, -.45, .03], joint8: [["joint8"], 1, -.35, 0],
  shriek: [["shriek"], .5, -.45, .03], ribs: [["ribs"], .9, -.45, .06], strikes: [["strikes"], 1, -.35, .05], bite: [["bite"], 1, -.45, .03], whips: [["whips"], .7, -.45, .04], drawn: [["drawn"], .95, -.45, 0], sings: [["sings"], .88, -.4, 0], slices: [["slices"], .9, .1, 0], wax: [["wax"], 1, .5, .1],
  door: [["thud"], .62, .5, 0], latch: [["tap"], .55, .5, 0],          // "Leave" on the lower page: wood falls shut, and its iron a moment later
  breath: [["breath1", "breath2"], .27, 0, .12], drop: [["drop1", "drop2"], .42, -.6, .1]}
// What is always there: two fires that never run in step, one on each side, and the air of the room. In a send the letter burns, on the side of his hand
export const ALWAYS = [["fire", .46, -.55, .97], ["fire", .4, .55, 1.04], ["room", .26, 0, 1]], BURNS = ["burns", .44, .35, 1]
// What one hears of the wall behind the buttons (behind.js), with each of its scenes: [seconds after it has begun, recording, volume, side, speed]. All of it lies on the moments of punch.bin
export const WALL = {
  light: [[0, "thud", .5, 0, .82], [.05, "crack2", .16, .1, .8]],
  big2: [[0, "slam", 1, 0, .86], [0, "thud", .9, 0, .66], [.02, "crack1", .7, .2, .7], [.42, "set", .3, -.2, .8]],
  big3: [[0, "slam", 1, 0, .78], [0, "strike", .8, 0, .62], [.02, "crack3", .85, -.2, .62], [.1, "split2", .5, .3, .7], [.5, "set", .4, .2, .75]],
  breaks: [[0, "slam", 1, .2, .7], [0, "strike", 1, .3, .55], [0, "split1", .9, .5, .6], [.02, "crack1", 1, .5, .55], [.12, "cries", .95, .3, .8], [.34, "stone", .8, -.4, .9], [.52, "stone", .6, .5, 1.1], [.62, "set", .6, -.2, .7], [.9, "stone", .4, 0, 1.25], [2.3, "split3", 1, -.35, .72], [2.3, "claws", 1, -.35, .8], [2.3, "thud", .8, -.35, .9], [2.57, "tear", .7, -.35, 1], [2.68, "rips", .62, -.35, .72], [2.72, "claws", .95, -.35, .62], [2.72, "split1", .7, -.35, .7], [2.75, "crack1", .5, -.35, .8], [3.12, "claws", .95, -.35, .62], [3.12, "split2", .85, -.35, .76], [3.15, "crack2", .7, -.35, .8], [3.56, "claws", .95, -.35, .62], [3.56, "split3", 1, -.35, .82], [3.59, "crack3", .9, -.35, .8], [4.85, "dark", .45, .3, 1.15], [5.53, "coils", 1, .5, 1.15], [5.85, "coils", .7, .5, .95], [6.6, "ring", .9, .5, .7], [6.6, "split2", .7, .5, 1], [6.65, "cries", .4, .2, 1], [7.1, "coils", .8, .5, .8], [7.1, "split1", .7, -.35, 1.1], [7.75, "coils", .9, .5, .72], [7.75, "claws", .8, -.35, .75], [7.75, "crack3", 1, -.35, .75], [8.43, "rips", 1, -.35, 1.1], [8.45, "split1", 1, -.35, .95], [8.45, "thud", .7, -.35, 1], [8.45, "cries", .9, 0, 1.04], [9.35, "split3", 1, -.35, 1.35], [9.45, "claws", .8, .3, .9], [9.95, "stone", .7, .5, 1.2], [9.95, "claws", .9, .5, .7], [10.29, "thud", 1, .5, .6], [12.9, "drop1", .5, .5, 1], [13.7, "set", .3, .5, .8], [14.3, "drop2", .5, .5, .9], [14.5, "laid", .34, .4, .85], [14.9, "drop1", .4, .5, 1.1], [15.3, "set", .38, .3, .9], [16.1, "laid", .42, .5, .95], [16.9, "set", .46, .4, 1], [17.6, "laid", .5, .3, 1.05], [18.2, "dark", .5, 0, .95]]}
export const FILES = [...new Set([...Object.values(HOW).flatMap(h => h[0]), ...ALWAYS.map(a => a[0]), BURNS[0]])]
// The recordings of the wall. They're only fetched where the wall is (walled.js)
export const STRUCK = [...new Set(Object.values(WALL).flatMap(l => l.map(s => s[1])))]
// The cave's ear: hears what he does and has the shell play it. The shell sees to the rest: the switch and the volume in the settings, silence when nobody looks, a whisper while music plays
export class Ear {
  constructor(life, rand = Math.random) { this.life = life; this.rand = rand; this.last = {}; this.loops = []; this.burning = null; this.ready = false; this.until = {} }
  async start() { let ok = false; try { ok = !!(await Shell.sounds?.(PLAYS ? [...new Set([...FILES, ...STRUCK])] : FILES))?.ok } catch { /* silent then */ } this.ready = ok && !this.over; if (this.ready && !this.life.asleep) this.fills() }
  fills() { if (!this.ready || this.loops.length) return; this.loops = ALWAYS.map(([name, volume, pan, rate]) => Shell.sound(name, {volume, pan, rate, loop: true, fade: 900})); this.until = {breath: 40, drop: 200} }
  empties(fade = 2500) { for (const id of this.loops) Shell.hush(id, fade); this.loops = []; this.cools(fade) }
  // The cave goes: its fires go with it, also when they've only just been asked for
  stop() { this.over = true; this.empties(500); this.ready = false }
  cools(fade = 700) { if (this.burning != null) Shell.hush(this.burning, fade); this.burning = null }
  // at: when it should be heard, by Shell.clock(). The answer is its number, for Shell.hush()
  says(name, more = 1, side, at) {
    const how = HOW[name]; if (!this.ready || !how || this.quiet) return; const [of, v, pan, wander, base = 1] = how; let i = Math.floor(this.rand() * of.length); if (of.length > 1 && i === this.last[name]) i = (i + 1) % of.length; this.last[name] = i
    const id = Shell.sound(of[i], {volume: v * more, pan: side ?? pan, rate: base * (1 + wander * (this.rand() * 2 - 1)), ...at == null ? {} : {at}})
    if (name === "lit" && this.burning == null) { const [n, volume, p, rate] = BURNS; this.burning = Shell.sound(n, {volume, pan: p, rate, loop: true, fade: 900}) }
    return id
  }
  // The wall: what falls between these two seconds of one of its scenes. Only while the sound of over there is off
  strikes(scene, from, to) { if (!this.ready || !this.wall) return; for (const [at, name, volume, pan, rate] of WALL[scene.replace(/^light.*/, "light")] || []) if (at >= from && at < to) Shell.sound(name, {volume, pan, rate}) }
  // Once in every moment of the cave (24 a second). quiet: another device's screen is on, and that has a sound of its own
  moment() {
    if (!this.ready) return; const l = this.life; if (l.asleep || this.quiet) { if (this.loops.length) this.empties(this.quiet ? 500 : 2500); return } if (!this.loops.length) this.fills()
    if (this.burning != null && !(l.s.fire > 0)) { if (++this.out > 12) this.cools() } else this.out = 0
    const r = this.rand; for (const [name, least, more] of [["breath", 120, 200], ["drop", 480, 720]]) if (!(name === "breath" && l.s.away) && --this.until[name] <= 0) { this.until[name] = least + Math.floor(more * r()); this.says(name, .8 + .2 * r(), name === "breath" ? 1.2 * r() - .6 : undefined) }
  }
}
