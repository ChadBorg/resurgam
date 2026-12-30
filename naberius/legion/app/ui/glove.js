// What his gun becomes when the smoke is gone: a glove of iron on his hand, and out of that the ring again. Called by the scene (fury.js, next), beside what evening.js does with it.
// It begins in the first picture after the smoke, the gun is in his hand. It ends with the ring on his finger, and arms, heads and the shut book are as they were when the scene began; from there evening.js goes on.
// For now the gun only goes back into the ring, the way it came
import {undoes} from "./forged.js"
import {ease, lerp} from "./play.js"
import {lap} from "./away.js"
import {Life} from "./room-life.js"
// One word that keeps it out, and with it the whole scene
export const PLAYS = true
// It only stands in for the real one, so his big scene doesn't come yet (evening.js, there)
export const STANDIN = true
const LONG = 24, mid = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), COLD = {how: 0, out: 0, roll: 0, gun: null, free: false}
export function* wears(me, g) {
  const {s} = me, rest = new Life(1, {born: true}).s; lap(rest); const arms = [[s.armL, rest.armL], [s.armR, rest.armR]].map(([a, to]) => ({a, to, elbow: [...a.elbow], wrist: [...a.wrist]})), other = arms[0]          // the arm with the gun goes home by itself (undoes)
  for (let i = 1; i <= LONG; i++) { const k = i / LONG, q = ease.both(k); undoes(me, g, k); const {a, to, elbow, wrist} = other; a.elbow = mid(elbow, to.elbow, q); a.wrist = mid(wrist, to.wrist, q); s.hush *= .8; yield 1 }
  for (const {a, to} of arms) { for (const n in a) delete a[n]; Object.assign(a, COLD, to) } lap(s); s.act = null; s.band = {lit: 1, crack: 3}; s.hush = s.hop = 0; me.up = false
}
