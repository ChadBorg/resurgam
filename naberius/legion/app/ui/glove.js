// What his gun becomes when it has shot (fury.js): it snaps shut on the hand that holds it, he bursts it from inside, and its pieces slam down on his fingers, one after the other. That's his glove, and it stays on him.
// How each picture is drawn: gloved.js and near.js, the glove itself: claws.js, in the size of the room: worn.js. Here is only what happens when, from the first picture after the smoke until he has turned a page with it.
//   What it finds: him in his chair, the gun in his hand, the shut book on his knees. What it leaves: the glove on him (s.iron), the book open in his other hand, his arm on the chair. Whoever goes on calls resumes() (errand.js), and he reads
import {CX, GY} from "./scene.js"
import {strong, SAYS as PAINS, HOLDS} from "./strong.js"
import {crushes} from "./crushes.js"
import {arm, near, feels, gloved, plates, rests, drops, blackens, turns, sleeve, NEAR, RING, OPENS, SHUT, PUSH, ROLLS, BURST, TAKES, SLAMS, BARS, SKIN, HOME} from "./gloved.js"
// One word that keeps it out: with false the gun is all there is
export const PLAYS = true
// What one hears and what the hand that holds the device feels. t: the picture, snd: the sound, v: how loud. The shot stays the loudest thing in the whole scene, everything here is at least 4 dB below it. Two recordings strike late and start early for it: the splinter 14 pictures, the last plate 7
export const SAYS = [{t: RING, snd: "click", v: .8, feel: "tap"}, {t: RING + 3, snd: "hooked", v: .7}, {t: RING + 5, snd: "wet", v: .4}, {t: OPENS - 1, snd: "rips", v: .9}, {t: OPENS + 1, snd: "pried", v: .8, feel: "tap"}, {t: SHUT, snd: "gnaws", v: .33, feel: "thud"}, {t: SHUT + 1, snd: "wet", v: .44}, {t: SHUT + 7, snd: "breath", v: 1}, {t: PUSH, snd: "split", v: .5}, {t: ROLLS, snd: "click", v: .7}, {t: ROLLS + 3, snd: "gnaws", v: .4, feel: "tap"}, {t: BURST - 4, snd: "split", v: .64}, {t: BURST - 14, snd: "splinter", v: .56}, {t: BURST, feel: "pulse"}, {t: BURST, snd: "crack", v: .56}, {t: BURST + 2, snd: "wet", v: .64}, {t: TAKES, snd: "locks", v: .5, feel: "tap"}, {t: TAKES, snd: "split", v: .4}, {t: SLAMS[0], snd: "plate1", v: .56, feel: "tap"}, {t: SLAMS[1], snd: "plate2", v: .45, feel: "tap"}, {t: SLAMS[2], snd: "plate3", v: .42, feel: "tap"}, {t: SLAMS[3] - 7, snd: "plate4", v: .37}, {t: SLAMS[3], feel: "thud"}, {t: BARS, snd: "hooked", v: .64}, {t: SKIN, snd: "rips", v: .24}, ...PAINS.map(([t, snd, v]) => ({t, snd, v, feel: snd === "claws" ? "pulse" : snd === "beat" && t > 78 ? "tap" : undefined}))]
export function* wears(me, g) {
  if (!PLAYS) return; const {s} = me, was = {mid: {...s.mid}, left: {...s.left}, right: {...s.right}, chest: s.chest}, put = (key, make) => ({key: "glove" + key, make, x: -CX, y: -GY, once: true})
  const dims = n => g.glow(-40 + 3 * Math.max(0, n - OPENS), -76 + 3 * Math.max(0, n - OPENS), 60, n < RING ? 1.1 : 0)          // the light clads.js had on it goes with his hand and dies down as the ring shuts, so that it's dark by the time the picture comes near
  // the steel turns black little by little, and from the picture in which it tears open the old gun lies on in it for a few more (gloved.js, blackens and turns)
  const IRON = /^(iron|cladspine|cladedge|cladclaw|cladjaw)/, OLD = /^(iron|clad|holds)/, darkens = (n, at) => { for (const l of ["behind", "before"]) s.act[l] = s.act[l].map(p => IRON.test(p.key) ? blackens(p, n, at) : p) }
  const was_ = n => { const d = drops(n); if (!d) return null; const lamps = g.lamps; g.aim = d.aim; g.grip = d.grip; g.lamps = []; const bat = rests(n, d); for (const [list, of] of [[g.back, bat.back], [g.over, bat.over]]) for (const r of of) g.put(list, r.make, r.x, r.y, r.key); g.show(); g.lamps = [...lamps, ...s.act.lamps.map(l => ({...l, k: l.k * (OPENS + 4 - n) / 5}))]; return [...s.act.behind, ...s.act.before].filter(p => OLD.test(p.key)).map(p => IRON.test(p.key) ? blackens(p, n, d) : p) }
  me.up = true; s.band = null; s.lowR = 0
  for (let n = 0; n < HOME; n++) {
    me.t = 2000 + n; s.still = n >= HOLDS[0] && n < HOLDS[1] ? 1 : .5; const a = arm(n); Object.assign(s, feels(was, n));          // the fires stay at half, as in clads.js
    s.near = near(n) ? {...NEAR} : null
    for (const e of SAYS) if (e.t === n) { if (e.snd) me.onSound?.(e.snd, e.v); if (e.feel) me.onFeel?.(e.feel) }
    if (n === BURST) me.air.blows({x: CX, y: GY - 60, k: .8, long: 7, fast: 9, far: 170});
    if (n < OPENS) { g.aim = a.aim; g.grip = a.grip; g.cock = g.pull = g.squeeze = g.raise = 0; const lays = only => g.put(g.over, () => gloved({n, only}), -CX, -GY, "glove" + only + n); const bat = rests(n); lays("under"); for (const [list, of] of [[g.back, bat.back], [g.over, bat.over]]) for (const r of of) g.put(list, r.make, r.x, r.y, r.key); lays("over"); dims(n); g.show(); darkens(n, a) } else {
      if (!s.near) dims(n); const old = was_(n)
      const plate = plates(n); Object.assign(s.armR, {what: "grasps", free: true, how: 2, out: 0, loose: 0, tap: -1, elbow: a.elbow, wrist: a.cuff})
      const arm_ = sleeve(n); s.act = {right: true, behind: [], before: [...(arm_ ? [{once: true, ...arm_, key: "glovesleeve" + n}] : []), put("under" + n, () => gloved({n, only: "under"})), ...(plate ? [{once: true, ...plate, key: "gloveplates" + (plate.key ?? n)}] : []), put("over" + n, () => gloved({n, only: "over"}))], lamps: [...g.lamps, ...(strong(n)?.lamps || [])]}; g.lamps = []
      if (old) { const now = s.act.before; s.act.before = [put("turns" + n, () => turns(n, old, now, drops(n)))] }
    }
    yield 1
  }
  s.act = s.near = null; yield* crushes(me)          // the hard cut back into the room: it's far too big for him there, see crushes.js
}
