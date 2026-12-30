// It bites into the stone, the stone breaks and bleeds, and the blood climbs. While his other hand goes back to the book and he raises it before him, the stone comes up out of its throat; its jaws snap shut on it. Three cracks, then it bleeds, over its brow and up the blade.
// The blood winds round the steel like a whip and won't lie down. Then it's drawn in, loop by loop from the guard to the point: that's the thread in the groove, and on it the signs light up
import {BACK, way} from "./wring.js"
import {JOINTS} from "./grow.js"
import {splits} from "./change.js"
const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k, ease = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k) }
// The picture in which it bites, when he begins to raise it and when he has it up; the blood: from when to when it climbs, whirls and is drawn in
export const BITES = 6, RAISE = [7, 19], WHIRL = [11, 20], DRAWN = [23, 29], FED = 33
const from = {F: [66, 162], aim: 74, elbow: [104, 138]}, to = {F: [43, 118], aim: 92, elbow: [80, 124]}
export function* feeding(o = {}) {
  let look = [-1, 0]; for (let t = 0; t < FED; t++) {
    const r = ease((t - RAISE[0]) / (RAISE[1] - RAISE[0])), after = t - BITES, jolt = after < 0 ? 0 : Math.max(0, 9 - 4 * after), k = Math.round(24 * (1 - r)), w = Math.max(0, Math.min(1, (t - WHIRL[0]) / (WHIRL[1] - WHIRL[0]))), tight = Math.max(0, Math.min(1, (t - DRAWN[0]) / (DRAWN[1] - DRAWN[0])))
    const eyes = t < RAISE[1] ? 1 : 0, bit = after >= 0, crack = !bit ? 0 : after < 2 ? 1 : after < 4 ? 2 : 3, blood = Math.max(0, Math.min(1, (t - WHIRL[0]) / 14))
    look = mix(look, [r > .9 ? 0 : -1, t < 5 ? .6 : r > .6 ? 0 : .3], .35)
    yield {F: mix(from.F, to.F, r).map((v, i) => Math.round(v + (jolt > 6 ? [1, 3][i] : 0))), aim: mix(from.aim, to.aim, r) + (jolt > 6 ? -3 : 0), elbow: mix(from.elbow, to.elbow, r), bones: JOINTS, loose: null, other: null, ...(BACK[t] ? {free: way(BACK[t])} : {loosen: [4, 2, 0][t - BACK.length] ?? 0}), tail: Math.max(0, 3 - .5 * t),
      stance: k === 0 ? null : jolt ? `still>wrings:${k},${Math.max(0, k - Math.round(jolt / 2))},${Math.max(0, k - jolt)}` : k === 24 ? "wrings" : `still>wrings:${k},${k},${k}`, scream: bit ? null : [.35, .6, .85, 1, 1, 1][t], wings: !bit ? (t < 2 ? [.6, .6] : [1.4, 1.4]) : after === 0 ? [.7, .7] : after === 1 ? [.2, .2] : [0, 0],
      blade: {eyes: !bit || eyes ? 1 : 0, gem: bit ? 1 : [0, .25, .5, .8, 1, 1][t], lit: bit ? (after < 2 ? 1 : tight ? .6 + .4 * Math.sin(Math.PI * tight) : .6) : [.1, .2, .4, .6, .9, 1][t], bite: bit ? 1 : 0, crack, blood, heat: tight >= 1 ? mix(1, .4, Math.min(1, (t - DRAWN[1]) / 3)) : tight ? .5 + .5 * tight : .5, ...(w && tight < 1 && {whirl: {k: w, turn: .52 * (t - WHIRL[0]) + (t - WHIRL[0]) ** 2 * .012, tight}})},
      heads: {left: {tip: mix(2, -6, r), x: mix(5, 0, r), y: mix(-8, 0, r), jaw: 0, lid: .1, look: 0, lip: 0}, mid: {look: look[0], down: look[1], lid: .1 * (1 - r), jaw: 0, x: 0, y: 0, tip: 0, sneer: 0}, right: {tip: 0, lid: 0, jaw: 0, look: 0}},
      n: 1000 + t, does: me => { if (after === 0) { me.onSound?.("bite"); me.onFeel?.("thud"); splits(me, -62, -52, 9, 1) } if (after === 2 || after === 4) { me.onSound?.("split"); splits(me, -64, -56, 5, 1) } if (t === WHIRL[0]) me.onSound?.("whips"); if (t === DRAWN[0]) me.onSound?.("drawn") }}
  }
}
