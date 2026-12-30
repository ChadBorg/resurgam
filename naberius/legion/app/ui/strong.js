// The glove is on him, and it tries its new hand: the claws draw in, burst open with all their strength, his blood shoots from the stone through every vein, and it hurts him. Pictures FROM to TO of gloved.js, one number for each of them.
// It begins and ends as the finished glove, dot for dot, and his faces go from what they were before to what they are afterwards: nothing hops at either end. The stone lights up once and goes out slowly, everything after that is told by the shaking, his faces and the sound.
export const FROM = 72, TO = 96
const LONG = 60          // so far his blood runs before the first of it goes out again
const ROWS = {
  //           72    73    74    75    76    77    78    79    80    81    82    83    84    85    86    87    88    89    90    91    92    93    94    95    96
  // how far the claws are open. Under 0 they draw in; from 79 on they shake with the strain, less and less
  open:     [   0, -.08, -.18, -.25,  -.3,  .35,  .95,  1.1, 1.05,    1, 1.04,  .98, 1.02,  .96,  .98,  .93,   .9,  .86,  .78,  .67,  .53,  .38,  .23,   .1,    0],
  beat:     [   0,    0,    0,    0,    0,   .5,    1,    1,    1,    1,    1,    1,  .84,  .67,   .5,   .5,   .5,   .5,   .5,    0,    0,    0,    0,    0,    0],
  run:      [null, null, null, null, null,    4,   14,   26,   36,   44,   52,   60,   67,   74,   81,   87,   90,   92,   98,  104,  110,  118,  126,  134, null],
  gleam:    [   0,    0,    0,    0,    0,  .35,   .8,    1,    1,    1,    1,  .85,   .7,   .6,   .5,   .4,   .3,   .2,   .1,    0,    0,    0,    0,    0,    0],
  light:    [   0,    0,    0,    0,    0,   .5,    1,    1,    1,    1,  .95,   .9,  .75,  .62,  .52,  .42,  .38,  .34,  .26,  .18,  .12,  .06,    0,    0,    0],
  // the whole hand, in dots: it's drawn in, thrown up, and settles. It doesn't shake: the bright steel would flicker
  joltX:    [   0,    0,    0,    0,    0,    0,   -1,   -1,   -1,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0],
  joltY:    [   0,    0,    1,    1,    2,   -1,   -3,   -2,   -1,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0],
  // the one in the middle: looks at it and knows, one eye is pressed shut on the pain, then he stares it down
  down:     [  .6,   .6,   .7,   .8,    1,   .3,    0,    0,    0,    0,    0,    0,    0,    0,    0,   .1,   .1,   .1,   .2,   .3,   .4,   .5,   .6,   .6,   .6],
  look:     [   1,    1,   .5,   .5,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0],
  sneer:    [  .8,   .8,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,   .7,   .7,   .7,   .4,    0,    0,    0,    0],
  wince:    [   0,    0,    0,    0,    0,    1,    1,    1,    1,    1,    1,    1,   .5,   .5,   .5,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0],
  midLid:   [   0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,   .5,   .5,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0],
  hides:    [   2,    2,    2,    2,    2,    2,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,    2,    2,    2,    3,    3,    2],
  midEar:   [   1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,   .5,   .5,   .5,    0,    0,    0],
  midY:     [   0,    0,    0,    1,    1,   -1,   -3,   -4,   -3,   -3,   -3,   -3,   -2,   -2,   -2,   -2,   -2,   -1,   -1,   -1,   -1,    0,    0,    0,    0],
  // the one over the claws throws itself back, its eyes shut for a moment, and shows them its teeth
  leftTip:  [   0,    0,    0,   -2,   -2,    2,    8,   10,   10,    8,    8,    8,    8,    8,    8,    8,    8,    6,    6,    4,    4,    2,    2,    0,    0],
  leftY:    [   0,    0,    0,    1,    1,   -4,   -8,   -9,   -9,   -8,   -8,   -7,   -8,   -7,   -7,   -6,   -6,   -6,   -5,   -4,   -3,   -2,   -1,    0,    0],
  leftLid:  [   0,    0,    0,    0,    0,    1,    1,    1,    1,   .5,    0,    0,    0,    0,    0,    0,    0,    0,    0,    0,   .5,   .5,   .5,   .5,   .5],
  leftLip:  [  .8,   .8,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,   .7,   .7,   .7,   .4,   .4,    0,    0,    0],
  leftEar:  [  .8,   .8,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,   .7,   .7,   .7,   .3,   .3,    0,    0],
  // the third one can't look: it turns its snout away and down, and it's the last that opens its eyes
  rightTip: [   0,    0,    0,    0,    0,   -4,   -8,  -10,  -10,  -10,  -10,  -10,   -8,   -8,   -8,   -6,   -6,   -6,   -4,   -4,   -2,   -2,    0,    0,    0],
  rightX:   [   0,    0,    0,    0,    0,    1,    2,    3,    3,    3,    2,    3,    2,    2,    2,    2,    2,    1,    1,    1,    1,    0,    0,    0,    0],
  rightY:   [   0,    0,    0,    0,    0,    0,    1,    2,    2,    1,    2,    1,    2,    1,    1,    1,    1,    1,    1,    0,    0,    0,    0,    0,    0],
  rightLid: [   0,    0,    0,    0,    0,   .5,    1,    1,    1,    1,    1,    1,    1,    1,    1,   .5,   .5,   .5,   .5,    0,    0,    0,    0,    0,    0],
  rightLip: [  .8,   .8,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,   .7,   .7,   .7,   .4,   .4,    0,    0],
  rightEar: [  .8,   .8,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,    1,   .7,   .7,   .7,   .3,    0,    0]}
// What one hears, by the names of heard.js: [picture, name, how loud next to how loud it is by itself]. In the picture in which the stone flares and all three heads fly back one deep beat of its heart, louder than all the biting and bursting before it, and right before that nothing at all: the last sounds break off (0) and the fires hold their breath (HOLDS, from where to where)
export const SAYS = [[72, "coils", .3], [74, "coils", 0], [74, "hooked", 0], [74, "rips", 0], [74, "splinter", 0], [74, "plate4", 0], [78, "beat", .5], [78, "heart", .2], [78, "thud", .82], [78, "claws", .26], [78, "split", .26], [82, "wet", .26], [86, "beat", .3], [92, "beat", .18], [93, "tap", .18]], HOLDS = [69, 78]
// null outside of it. glove: for glove(), next to flip and same. lamps: the light the stone throws on him and on the book, not on the iron, that has its own. jolt: whole dots. heads: on top of what his faces are otherwise
export const strong = n => {
  if (n < FROM || n > TO) return null; const r = {}, i = Math.floor(n) - FROM; for (const k in ROWS) r[k] = ROWS[k][i]
  return {glove: {open: r.open, beat: r.beat, ...(r.gleam && {gleam: r.gleam}), ...(r.run != null && {run: r.run, long: LONG})}, lamps: r.light ? [{x: 3 + r.joltX, y: -79 + r.joltY, z: 0, r: 50, k: r.light, own: 1}] : [], jolt: [r.joltX, r.joltY],
    heads: s => ({mid: {...s.mid, jaw: 0, read: 0, lid: r.midLid, down: r.down, look: r.look, sneer: r.sneer, wince: r.wince, hides: r.hides, ear: r.midEar, y: (s.mid.y || 0) + r.midY}, left: {...s.left, jaw: 0, look: 0, tip: r.leftTip, y: (s.left.y || 0) + r.leftY, lid: r.leftLid, lip: r.leftLip, ear: r.leftEar}, right: {...s.right, jaw: 0, look: 0, tip: r.rightTip, x: (s.right.x || 0) + r.rightX, y: (s.right.y || 0) + r.rightY, lid: r.rightLid, lip: r.rightLip, ear: r.rightEar}})}
}
export const lengths = () => Object.entries(ROWS).filter(([, l]) => l.length !== TO - FROM + 1).map(([k, l]) => k + " " + l.length)
