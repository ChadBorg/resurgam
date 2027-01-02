// How the cave sounds. What he does has a name (life.onSound); here it says which recording that is, how loud and from which side. Everything is soft, but a small loudspeaker gives next to nothing below 350 Hz, so what counts lies above it; the deep is for headphones. A test measures that.
// Only what he does so far; a test sees to it that nothing is called that isn't there, and that nothing lies here that nobody plays
import {PLAYS as WALLED} from "./walled.js"
// name: [recordings (one of them, never the same twice), volume, side (-1 left, 1 right), how much its pitch may wander, and how high it is played if not as it was recorded]
import {GUN as SHOOTS, STAFF as TEARS} from "./has.js"
import {PLAYS as OPENS} from "./opening.js"
export const HOW = {
  slam: [["slam"], 1, -.05, 0], strike: [["strike"], 1, -.4, 0], cloth: [["cloth"], .65, 0, .08], laid: [["laid"], 1, 0, .04], page: [["page1", "page2", "page3"], .68, -.05, .06],
  claws: [["claws"], .82, .3, .1], tap: [["tap"], .95, .35, .12], stone: [["stone"], 1, -.45, .06], step: [["step1", "step2", "step3"], .87, 0, .06],
  whisper: [["whisper"], .56, .3, .05], tear: [["tear"], .66, .5, .05], paper: [["paper"], 1, .35, .05], lit: [["lit"], .72, .35, 0], done: [["done"], 1, .3, 0], wings: [["wings"], .95, .4, .08],
  dark: [["dark"], .75, -.1, 0], gone: [["gone"], 1, -.1, 0], thud: [["thud"], 1, -.45, 0], crack: [["crack1", "crack2", "crack3"], 1, -.45, .08], set: [["set"], 1, -.45, 0],
  splinter: [["splinter"], .89, -.4, .06], rips: [["rips"], .85, -.4, .04], coils: [["coils"], .8, -.38, .05], ring: [["ring"], .95, -.38, .06], split: [["split1", "split2", "split3"], 1, -.38, .08],
  // the grand staff: its two hearts, and the one of the two that tries to get away and is ripped back (great.js, SOUNDS)
  heave1: [["joint4"], .9, -.5, .03], heave2: [["joint6"], .97, -.5, .03], heave3: [["joint8"], 1, -.5, 0], heart: [["throb"], .72, -.5, .02], heart2: [["throb"], .58, -.5, .02, 1.35], tugs: [["joint2", "joint4", "joint6"], .82, -.5, .05], snaps: [["whips"], .7, -.5, .06], howls: [["shriek"], .42, -.5, .04], howls2: [["shriek"], .42, 0, .03, .8], hooks: [["bite"], .8, -.5, .04], gags: [["choke"], .62, -.5, .04], squelch: [["wet"], .8, -.5, .06], sets: [["joint1", "joint3", "joint5"], .86, -.5, .05],
  // the gun wants more: its sinews hook in, and ribs are bent out of a side and close round the barrel (fury.js, pulls)
  hooked: [["whips"], .7, -.45, .04], pried: [["ribs"], .95, -.45, .06],
  // his gun becomes his glove: it gnaws at his hand, and its four plates slam down on his fingers, each one deeper than the one before (glove.js)
  gnaws: [["bite"], .95, -.1, .05, .86], plate1: [["joint1"], .92, -.12, .03, 1], plate2: [["joint3"], .95, -.12, .03, .95], plate3: [["joint5"], .97, -.12, .03, .9], plate4: [["joint8"], 1, -.12, 0, .84],
  // that glove is too big for him and crushes his hand to size: five breaks, each another bone, he howls, and then his knuckles crack one after the other (crushes.js)
  clamps: [["latch"], .62, .1, 0, .74], breaks1: [["bone1"], 1, .05, 0, .72], breaks2: [["crack1"], .72, .05, 0, .74], breaks3: [["joint7"], .42, .05, 0, 1.04], breaks4: [["bone3"], .7, .05, 0, .9], breaks5: [["crack2"], .82, .05, 0, .86], howl: [["howl"], .49, -.02, 0],
  knuckle1: [["joint1"], .42, .3, .02, 1.3], knuckle2: [["joint3"], .42, .3, .02, 1.24], knuckle3: [["joint4"], .42, .3, .02, 1.16], knuckle4: [["joint6"], .42, .3, .02, 1.06], stands: [["joint7"], .5, .3, 0, 1.28],
  // and now and then it stings him while he takes a page: a small tail scrapes over iron, and goes in (stings.js)
  scrapes: [["coils"], .8, .3, .05, 1.2], stabs: [["claws"], 1, .3, .03, 1.15],
  // his sleeve tears, it drips, and his magic mends it: it creeps out, a thorn goes in, and again, flesh is pulled shut, and at last everything is pulled tight (tears.js)
  rends: [["rips"], .5, .3, .04, 1.3], bleeds: [["drop1", "drop2"], .34, .3, .1, 1.25], mends: [["coils"], .6, .3, .05, .82], heaves: [["wet"], .36, .3, .08, 1.2], stitch: [["click"], .42, .3, .1, 1.5], tight: [["latch"], .7, .3, .04, 1.4],
  boom: [["boom"], 1, -.3, 0], click: [["click"], .98, -.38, .06], locks: [["latch"], .98, -.38, .05], wet: [["wet"], .8, -.4, .1], beat: [["beat"], 1, -.45, 0], screech: [["screech"], .8, -.42, .05], huff: [["huff"], .95, 0, .05],
  // the sword: its joints have a sound each, the eighth is the last (sword-tools/sword-sounds.js made them)
  joint1: [["joint1"], .8, -.45, .03], joint2: [["joint2"], .84, -.45, .03], joint3: [["joint3"], .87, -.45, .03], joint4: [["joint4"], .9, -.45, .03], joint5: [["joint5"], .94, -.45, .03], joint6: [["joint6"], .97, -.45, .03], joint7: [["joint7"], 1, -.45, .03], joint8: [["joint8"], 1, -.35, 0],
  shriek: [["shriek"], .5, -.45, .03], ribs: [["ribs"], .95, -.45, .06], strikes: [["strikes"], 1, -.35, .05], bite: [["bite"], 1, -.45, .03], sings: [["sings"], .88, -.4, 0], slices: [["slices"], .9, .1, 0],
  // the chop: the blade through the air (three pictures long, it ends where the blow begins), the blow, the half that hangs in the flesh, the fire, and it tears loose (eaten.js, SPLITS says when and how loud)
  falls: [["falls"], .8, .1, 0], cleft: [["cleft"], .88, 0, 0], takes: [["takes"], .78, .1, 0], eats: [["eats"], .38, .1, 0], loose: [["loose"], .5, -.4, 0],
  door: [["thud"], .62, .5, 0], latch: [["tap"], .55, .5, 0],          // "Leave" on the lower page: wood falls shut, and its iron a moment later
  bone: [["bone1", "bone2", "bone3", "bone4"], .7, 0, .06],          // his spine on the upper page is pulled along by one bone
  breath: [["breath1", "breath2"], .27, 0, .12], drop: [["drop1", "drop2"], .42, -.6, .1]}
// What is always there: two fires that never run in step, one on each side, and the air of the room. In a send the letter burns, on the side of his hand
export const ALWAYS = [["fire", .46, -.55, .97], ["fire", .4, .55, 1.04], ["room", .26, 0, 1]], BURNS = ["burns", .44, .35, 1]
// What one hears of the wall behind the buttons (behind.js), with each of its scenes: [seconds after it has begun, recording, volume, side, speed]. All of it lies on the moments of punch.bin
export const WALL = {
  light: [[0, "thud", .5, 0, .82], [.05, "crack2", .16, .1, .8]],
  big2: [[0, "slam", .66, 0, .86], [0, "thud", .59, 0, .66], [.02, "crack1", .46, .2, .7], [.42, "set", .2, -.2, .8]],
  big3: [[0, "slam", .66, 0, .78], [0, "strike", .53, 0, .62], [.02, "crack3", .56, -.2, .62], [.1, "split2", .33, .3, .7], [.5, "set", .26, .2, .75]],
  breaks: [[0, "growl", 1, .35, 1], [.8, "slam", 1, .2, .66], [.8, "strike", .8, .3, .5], [.8, "split1", .9, .5, .6], [.82, "crack1", .9, .5, .55], [.92, "cries", .95, .3, .8], [1.03, "thud", .5, .5, 1.1], [1.16, "stone", .8, .4, .9], [1.31, "thud", .7, .3, .85], [1.33, "crack2", .5, .3, .7], [1.42, "set", .7, .4, .7], [1.48, "stone", .6, .3, 1.1], [1.7, "set", .6, .3, .9], [1.85, "stone", .35, .4, 1.3], [2.2, "crack2", .14, .4, .6], [3.1, "split3", 1, -.35, .72], [3.1, "claws", 1, -.35, .8], [3.1, "thud", .8, -.35, .9], [3.7, "tear", .7, -.35, 1], [3.81, "rips", .62, -.35, .72], [3.85, "claws", .95, -.35, .62], [3.85, "split1", .7, -.35, .7], [3.88, "crack1", .5, -.35, .8], [4.4, "claws", .95, -.35, .62], [4.4, "split2", .85, -.35, .76], [4.43, "crack2", .7, -.35, .8], [5, "claws", .95, -.35, .62], [5, "split3", 1, -.35, .82], [5.03, "crack3", .9, -.35, .8], [5.75, "claws", .5, -.35, .7], [5.77, "crack2", .32, -.35, .75], [6.3, "dark", .45, .3, 1.15], [6.58, "claws", .55, -.35, .66], [6.6, "crack2", .36, -.35, .7], [6.98, "coils", 1, .5, 1.15], [7.3, "coils", .7, .5, .95], [7.55, "claws", .55, -.35, .74], [8.05, "ring", .9, .5, .7], [8.05, "split2", .7, .5, 1], [8.1, "cries", .4, .2, 1], [8.55, "coils", .8, .5, .8], [8.55, "split1", .7, -.35, 1.1], [9.2, "coils", .9, .5, .72], [9.2, "claws", .8, -.35, .75], [9.2, "crack3", 1, -.35, .75], [9.88, "rips", 1, -.35, 1.1], [9.9, "split1", 1, -.35, .95], [9.9, "thud", .7, -.35, 1], [9.9, "cries", .9, 0, 1.04], [10.97, "split3", 1, -.35, 1.35], [11.07, "claws", .8, .3, .9], [11.51, "coils", 1, .5, .66], [11.57, "rips", .9, .3, .82], [11.57, "thud", 1, .5, .8], [11.57, "cries", .9, .3, .9], [11.59, "claws", 1, .2, .66], [11.61, "stone", .7, .5, 1.2], [11.87, "thud", 1, .5, .55], [14.5, "drop1", .5, .5, 1], [15.3, "set", .3, .5, .8], [15.9, "drop2", .5, .5, .9], [16.1, "laid", .34, .4, .85], [16.5, "drop1", .4, .5, 1.1], [16.9, "set", .38, .3, .9], [17.7, "laid", .42, .5, .95], [18.5, "set", .46, .4, 1], [19.2, "laid", .5, .3, 1.05], [19.8, "dark", .5, 0, .95]]}
// What is only heard in his scene with the gun and of the glove, and what only the grand staff needs. While they are kept out (has.js, GUN and STAFF) nothing is loaded for them
const GUN = ["clamps", "breaks1", "breaks2", "breaks3", "breaks4", "breaks5", "howl", "knuckle1", "knuckle2", "knuckle3", "knuckle4", "stands", "scrapes", "stabs", "rends", "bleeds", "mends", "heaves", "stitch", "tight", "hooked", "pried", "boom", "click", "locks", "wet", "beat", "screech", "huff", "heart", "hooks", "bite", "joint1", "joint2", "joint3", "joint4", "joint5", "joint7"]
const GRAND = ["heave1", "heave2", "heave3", "heart", "heart2", "tugs", "snaps", "howls", "howls2", "hooks", "gags", "squelch", "sets", "pried"]          // a name may stand in several of these lists: it's loaded when one of them is on
// And those of the scene that opens another screen (opening.js, PLAYS)
const SWORD = ["joint1", "joint2", "joint3", "joint4", "joint5", "joint6", "joint7", "joint8", "shriek", "ribs", "strikes", "bite", "sings", "slices", "falls", "cleft", "takes", "eats", "loose"]
export const FILES = [...new Set([...Object.entries(HOW).filter(([n]) => { const of = [[GUN, SHOOTS], [GRAND, TEARS], [SWORD, OPENS]].filter(([l]) => l.includes(n)); return !of.length || of.some(([, on]) => on) }).flatMap(([, h]) => h[0]), ...ALWAYS.map(a => a[0]), BURNS[0]])]
// The recordings of the wall. They're only fetched where the wall is (walled.js)
export const STRUCK = [...new Set(Object.values(WALL).flatMap(l => l.map(s => s[1])))]
// Whether one hears the wall: the owner's own switch in the settings, kept in the store both pages share. It's read anew for every sound: the word from the upper page (below.js, told) can get lost while this one sleeps, and then it would stay silent for good after it was switched on again. own: only if nothing can be kept
let own = null
export const STRIKES = {get sounds() { if (own !== null) return own; try { return JSON.parse(localStorage.getItem("wall")) !== false } catch { return true } }, set sounds(v) { own = null; try { localStorage.setItem("wall", JSON.stringify(!!v)) } catch { own = !!v } }}
const DIES = 200, LAST = 40          // DIES: ms, how fast what's just being heard of the wall goes when it's switched off. LAST: so many of its sounds are remembered for that
// The cave's ear: hears what he does and has the shell play it. The shell sees to the rest: the switch and the volume in the settings, silence when nobody looks, a whisper while music plays
export class Ear {
  constructor(life, rand = Math.random) { this.life = life; this.rand = rand; this.last = {}; this.going = {}; this.struck = []; this.loops = []; this.burning = null; this.ready = false; this.waits = true; this.until = {}; this.much = this.fires = 1; this.still = 0 }          // waits: his recordings are still being loaded. much: how loud he is just now, fires: how loud what is always there is, 0: the cave holds its breath. 1: as ever. still: how far a scene lowers it in this picture, see moment()
  async start() { let ok = false; try { ok = !!(await Shell.sounds?.(WALLED ? [...new Set([...FILES, ...STRUCK])] : FILES))?.ok } catch { /* silent then */ } this.waits = false; this.ready = ok && !this.over; if (this.ready && !this.life.asleep) this.fills() }
  level() { return this.fires * (this.life.s.fires ?? 1) * (1 - this.still) }          // a scene of his can turn them down as well: fires for as long as it says (clenches.js), still for this one picture
  fills() { if (!this.ready || this.loops.length || !this.level()) return; const k = this.filled = this.level(); this.loops = ALWAYS.map(([name, volume, pan, rate]) => Shell.sound(name, {volume: volume * k, pan, rate, loop: true, fade: 900})); this.until = {breath: 40, drop: 200} }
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
  // The wall: what falls between these two seconds of one of its scenes. Only while the sound of over there is off
  strikes(scene, from, to) { if (!this.ready || !this.wall) return; for (const [at, name, volume, pan, rate] of WALL[scene.replace(/^light.*/, "light")] || []) if (at >= from && at < to) { if (!STRIKES.sounds) return; this.struck.push(Shell.sound(name, {volume, pan, rate})); if (this.struck.length > LAST) this.struck.shift() } }
  // Its switch has been pressed. Off: what is being heard of it just now fades, also in the middle of the arm's scene; the pictures go on. On: from the next sound on
  walls(on) { STRIKES.sounds = on; if (!on) for (const id of this.struck.splice(0)) Shell.hush(id, DIES) }
  // Once in every moment of the cave (24 a second). quiet: another device's screen is on, and that has a sound of its own
  //   s.still: a scene wants the fires lower, 0 to 1, 1: silent. It has to say so in every picture, so they come back by themselves whatever ends it
  moment() {
    if (!this.ready) return; const l = this.life; this.still = l.s.still || 0; l.s.still = 0; if (l.asleep || this.quiet) { if (this.loops.length) this.empties(this.quiet ? 500 : 2500); return } if (this.loops.length && this.filled !== this.level()) this.empties(this.level() ? 900 : 350); if (!this.loops.length) this.fills()
    if (this.burning != null && !(l.s.fire > 0)) { if (++this.out > 12) this.cools() } else this.out = 0
    const r = this.rand; for (const [name, least, more] of [["breath", 120, 200], ["drop", 480, 720]]) if (this.level() && !(name === "breath" && l.s.away) && --this.until[name] <= 0) { this.until[name] = least + Math.floor(more * r()); this.says(name, .8 + .2 * r(), name === "breath" ? 1.2 * r() - .6 : undefined) }
  }
}
