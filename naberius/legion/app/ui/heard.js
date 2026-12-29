// How the cave sounds. What he does has a name (life.onSound); here it says which recording that is, how loud and from which side. Everything is soft and low: far more felt than heard.
// name: [recordings (one of them, never the same twice), volume, side (-1 left, 1 right), how much its pitch may wander]
export const HOW = {
  slam: [["slam"], .85, -.05, 0], strike: [["strike"], .85, -.4, 0], cloth: [["cloth"], .22, 0, .08], laid: [["laid"], .42, 0, .04], page: [["page1", "page2", "page3"], .2, -.05, .06],
  claws: [["claws"], .16, .3, .1], tap: [["tap"], .1, .35, .12], stone: [["stone"], .3, -.45, .06], staff: [["staff1", "staff2"], .24, -.1, .05], step: [["step1", "step2", "step3"], .2, 0, .06],
  whisper: [["whisper"], .16, .3, .05], tear: [["tear"], .4, .5, .05], paper: [["paper"], .22, .35, .05], lit: [["lit"], .42, .35, 0], done: [["done"], .5, .3, 0], wings: [["wings"], .2, .4, .08],
  dark: [["dark"], .5, -.1, 0], gone: [["gone"], .62, -.1, 0], thud: [["thud"], .55, -.45, 0], crack: [["crack1", "crack2", "crack3"], .3, -.45, .08], set: [["set"], .4, -.45, 0],
  breath: [["breath1", "breath2"], .11, 0, .12], drop: [["drop1", "drop2"], .1, -.6, .1]}
// What is always there: two fires that never run in step, one on each side, and the air of the room. In a send the letter burns, on the side of his hand
export const ALWAYS = [["fire", .17, -.55, .97], ["fire", .15, .55, 1.04], ["room", .1, 0, 1]], BURNS = ["burns", .2, .35, 1]
export const FILES = [...new Set([...Object.values(HOW).flatMap(h => h[0]), ...ALWAYS.map(a => a[0]), BURNS[0]])]
