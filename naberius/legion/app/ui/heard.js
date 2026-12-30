// How the cave sounds. What he does has a name (life.onSound); here it says which recording that is, how loud and from which side. Everything is soft, but a small loudspeaker gives next to nothing below 350 Hz, so what counts lies above it; the deep is for headphones. A test measures that.
// Only what he does so far; a test sees to it that nothing is called that isn't there, and that nothing lies here that nobody plays
// name: [recordings (one of them, never the same twice), volume, side (-1 left, 1 right), how much its pitch may wander, and how high it is played if not as it was recorded]
import {PLAYS as FUSED} from "./fused.js"
import {PLAYS as OPENS} from "./opening.js"
export const HOW = {
  slam: [["slam"], 1, -.05, 0], strike: [["strike"], 1, -.4, 0], cloth: [["cloth"], .65, 0, .08], laid: [["laid"], 1, 0, .04], page: [["page1", "page2", "page3"], .68, -.05, .06],
  claws: [["claws"], .82, .3, .1], tap: [["tap"], .95, .35, .12], stone: [["stone"], 1, -.45, .06], step: [["step1", "step2", "step3"], .87, 0, .06],
  whisper: [["whisper"], .56, .3, .05], tear: [["tear"], .66, .5, .05], paper: [["paper"], 1, .35, .05], lit: [["lit"], .72, .35, 0], done: [["done"], 1, .3, 0], wings: [["wings"], .95, .4, .08],
  dark: [["dark"], .75, -.1, 0], gone: [["gone"], 1, -.1, 0], thud: [["thud"], 1, -.45, 0], crack: [["crack1", "crack2", "crack3"], 1, -.45, .08], set: [["set"], 1, -.45, 0],
  splinter: [["splinter"], .89, -.4, .06], rips: [["rips"], .85, -.4, .04], coils: [["coils"], .8, -.38, .05], ring: [["ring"], .95, -.38, .06], split: [["split1", "split2", "split3"], 1, -.38, .08],
  // the grand staff: its two hearts, and the one of the two that tries to get away and is ripped back (great.js, SOUNDS)
  heart: [["beat"], .5, -.5, .02], heart2: [["beat"], .34, -.5, .02, 1.35], tugs: [["joint2", "joint4", "joint6"], .6, -.5, .05], snaps: [["whips"], .5, -.5, .06], howls: [["shriek"], .42, -.5, .04], hooks: [["bite"], .8, -.5, .04], gags: [["choke"], .5, -.5, .04], squelch: [["wet"], .8, -.5, .06], sets: [["joint1", "joint3", "joint5"], .5, -.5, .05],
  boom: [["boom"], 1, -.3, 0], click: [["click"], .98, -.38, .06], locks: [["latch"], .98, -.38, .05], whirl: [["whirl"], .72, -.38, .05], wet: [["wet"], .8, -.4, .1], beat: [["beat"], 1, -.45, 0], seal: [["seal"], .85, -.38, .04], choke: [["choke"], .95, -.38, 0], whine: [["whine"], .56, -.38, .02], whine2: [["whine"], .64, -.38, .02, 1.14], whine3: [["whine"], .78, -.38, .02, 1.32], screech: [["screech"], .8, -.42, .05], huff: [["huff"], .95, 0, .05],
  // the sword: its joints have a sound each, the eighth is the last (sword-tools/sword-sounds.js made them)
  joint1: [["joint1"], .8, -.45, .03], joint2: [["joint2"], .84, -.45, .03], joint3: [["joint3"], .87, -.45, .03], joint4: [["joint4"], .9, -.45, .03], joint5: [["joint5"], .94, -.45, .03], joint6: [["joint6"], .97, -.45, .03], joint7: [["joint7"], 1, -.45, .03], joint8: [["joint8"], 1, -.35, 0],
  shriek: [["shriek"], .5, -.45, .03], ribs: [["ribs"], .9, -.45, .06], strikes: [["strikes"], 1, -.35, .05], bite: [["bite"], 1, -.45, .03], sings: [["sings"], .88, -.4, 0], slices: [["slices"], .9, .1, 0],
  // the chop: the blade through the air (half a second, it ends where the blow begins), the blow, the half that hangs in the flesh, the fire, and it tears loose (eaten.js, SPLITS says when and how loud)
  falls: [["falls"], .55, .1, 0], cleft: [["cleft"], .82, 0, 0], holds: [["holds"], .58, -.25, 0], eats: [["eats"], .38, .1, 0], loose: [["loose"], .5, -.4, 0],
  door: [["thud"], .62, .5, 0], latch: [["tap"], .55, .5, 0],          // "Leave" on the lower page: wood falls shut, and its iron a moment later
  bone: [["bone1", "bone2", "bone3", "bone4"], .7, 0, .06],          // his spine on the upper page is pulled along by one bone
  breath: [["breath1", "breath2"], .27, 0, .12], drop: [["drop1", "drop2"], .42, -.6, .1]}
// What is always there: two fires that never run in step, one on each side, and the air of the room. In a send the letter burns, on the side of his hand
export const ALWAYS = [["fire", .46, -.55, .97], ["fire", .4, .55, 1.04], ["room", .26, 0, 1]], BURNS = ["burns", .44, .35, 1]
// The grand staff's own names. While it isn't there (fused.js, PLAYS) nothing is loaded for them
const GRAND = ["heart", "heart2", "tugs", "snaps", "howls", "hooks", "gags", "squelch", "sets"]
// And those of the scene that opens another screen (opening.js, PLAYS)
const SWORD = ["joint1", "joint2", "joint3", "joint4", "joint5", "joint6", "joint7", "joint8", "shriek", "ribs", "strikes", "bite", "sings", "slices", "falls", "cleft", "holds", "eats", "loose"]
export const FILES = [...new Set([...Object.entries(HOW).filter(([n]) => (FUSED || !GRAND.includes(n)) && (OPENS || !SWORD.includes(n))).flatMap(([, h]) => h[0]), ...ALWAYS.map(a => a[0]), BURNS[0]])]
// The cave's ear: hears what he does and has the shell play it. The shell sees to the rest: the switch and the volume in the settings, silence when nobody looks, a whisper while music plays
export class Ear {
  constructor(life, rand = Math.random) { this.life = life; this.rand = rand; this.last = {}; this.going = {}; this.loops = []; this.burning = null; this.ready = false; this.until = {}; this.much = this.fires = 1 }          // much: how loud he is just now, fires: how loud what is always there is, 0: the cave holds its breath. 1: as ever
  async start() { let ok = false; try { ok = !!(await Shell.sounds?.(FILES))?.ok } catch { /* silent then */ } this.ready = ok && !this.over; if (this.ready && !this.life.asleep) this.fills() }
  fills() { if (!this.ready || this.loops.length || !this.fires) return; const k = this.filled = this.fires; this.loops = ALWAYS.map(([name, volume, pan, rate]) => Shell.sound(name, {volume: volume * k, pan, rate, loop: true, fade: 900})); this.until = {breath: 40, drop: 200} }
  empties(fade = 2500) { for (const id of this.loops) Shell.hush(id, fade); this.loops = []; this.cools(fade) }
  // The cave goes: its fires go with it, also when they've only just been asked for
  stop() { this.over = true; this.empties(500); this.ready = false }
  cools(fade = 700) { if (this.burning != null) Shell.hush(this.burning, fade); this.burning = null }
  // more: how loud, next to how loud it is by itself. 0: the last of that name breaks off. at: when it should be heard, by Shell.clock(). quick: how much quicker, and higher. The answer is its number, for Shell.hush()
  says(name, more = 1, side, at, quick = 1) {
    const how = HOW[name]; if (!more) { if (this.going[name] != null) Shell.hush(this.going[name], 60); delete this.going[name]; return } if (!this.ready || !how || this.quiet) return; const [of, v, pan, wander, base = 1] = how; let i = Math.floor(this.rand() * of.length); if (of.length > 1 && i === this.last[name]) i = (i + 1) % of.length; this.last[name] = i
    const id = this.going[name] = Shell.sound(of[i], {volume: v * more * this.much, pan: side ?? pan, rate: base * quick * (1 + wander * (this.rand() * 2 - 1)), ...at == null ? {} : {at}})
    if (name === "lit" && this.burning == null) { const [n, volume, p, rate] = BURNS; this.burning = Shell.sound(n, {volume, pan: p, rate, loop: true, fade: 900}) }
    return id
  }
  // Once in every moment of the cave (24 a second). quiet: another device's screen is on, and that has a sound of its own
  moment() {
    if (!this.ready) return; const l = this.life; if (l.asleep || this.quiet) { if (this.loops.length) this.empties(this.quiet ? 500 : 2500); return } if (this.loops.length && this.filled !== this.fires) this.empties(this.fires ? 900 : 350); if (!this.loops.length) this.fills()
    if (this.burning != null && !(l.s.fire > 0)) { if (++this.out > 12) this.cools() } else this.out = 0
    const r = this.rand; for (const [name, least, more] of [["breath", 120, 200], ["drop", 480, 720]]) if (!(name === "breath" && l.s.away) && --this.until[name] <= 0) { this.until[name] = least + Math.floor(more * r()); this.says(name, .8 + .2 * r(), name === "breath" ? 1.2 * r() - .6 : undefined) }
  }
}
