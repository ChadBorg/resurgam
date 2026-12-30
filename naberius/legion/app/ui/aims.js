// How he moves the gun. His elbow stays on the arm of the chair, his forearm turns about it, and the gun hangs in his wrist: it's heavy, so it always comes a moment late and swings a little further than it should.
import {ease, lerp, clamp} from "./play.js"
import {from, turned} from "./held.js"
import {MUZZLE} from "./revolver.js"
const R = Math.PI / 180
// Where his elbow is, how steep the forearm stands, where the gun points
export const HOLD = {
  sinks: {elbow: [52, -47], deg: 75, aim: 34}, raised: {elbow: [56, -46], deg: 62, aim: 76}, aim: {elbow: [38, -43], deg: 44, aim: 74}, top: {elbow: [58, -48], deg: 66, aim: 84}, grown: {elbow: [51, -46], deg: 50, aim: 79}}
export const AIM = HOLD.aim.aim, MOUTH = [MUZZLE + 1, 0], GAP = [18, 0]          // the end of the barrel, and the gap before the cylinder, in places of the gun
// Where a point of the gun is in the room, as he holds it
export const spot = (L, p) => { const g = L.gun, z = g.size || 1, [x, y] = from(L.wrist, g.aim, g.grown?.neck || 0, z), [u, v] = turned(p, g.aim); return [-(x + u * z), y + v * z] }
// H: his hand, from change.js: a jerk runs through both. G: how the gun stands, see held.js
export const Gun = (me, H) => {
  const {s} = me, L = s.armL, {a} = H, G = {...HOLD.raised, elbow: [...HOLD.raised.elbow], long: 36, cock: 0, ears: null, spin: 0, lit: .5, pull: 0, thumb: 0, tail: 0, raw: false, size: 1, fits: 0, fore: false, fire: false, black: false, bright: false, gape: 0, thru: 0, split: 0, blind: false, seal: 0, cracks: 0, dark: 0, night: 0, eyes: null, grown: null}, swing = {at: G.aim, v: 0}, near = (v, n) => Math.round(v * n) / n
  const put = () => {
    a.what = "gun"; a.elbow = [...G.elbow]; a.wrist = [G.elbow[0] + G.long * Math.cos(G.deg * R), G.elbow[1] - G.long * Math.sin(G.deg * R)]; H.put(); swing.v = .52 * swing.v + .3 * (G.aim - swing.at); swing.at += swing.v; if (Math.abs(G.aim - swing.at) < .7 && Math.abs(swing.v) < .7) { swing.at = G.aim; swing.v = 0 }
    L.gun = {aim: Math.round(swing.at + 3 * H.j.w), cock: near(G.cock, 5), spin: near(G.spin, 6), lit: near(G.lit, 5), pull: near(G.pull, 4), thumb: near(G.thumb, 4), fire: G.fire, ...(G.smith && {smith: G.smith}), ...(G.black && {black: true}), ...(G.bright && {bright: true}), ...(G.raw && {raw: true}), ...(G.fits && {fits: G.fits}), ...(G.fore && {fore: true}), ...(G.size !== 1 && {size: near(G.size, 20)}), ...(G.eyes != null && {eyes: G.eyes}), ...(G.night && {night: near(G.night, 1)}), ...(G.tail && {tail: near(G.tail, 4)}), ...(G.ears != null && {ears: near(G.ears, 4)}), ...(G.gape && {gape: near(G.gape, 5)}), ...(G.thru && {thru: near(G.thru, 4)}), ...(G.split && {split: near(G.split, 5)}), ...(G.blind && {blind: true}), ...(G.seal && {seal: near(G.seal, 4)}), ...(G.cracks && {cracks: near(G.cracks, 4)}), ...(G.dark && {dark: near(G.dark, 1)}), ...(G.grown && {grown: Object.fromEntries(Object.entries(G.grown).map(([k, v]) => [k, Array.isArray(v) ? v.map(n => near(n, 12)) : near(v, 12)]))})}
  }
  // at once: without swinging, the shot itself does that
  const now = goal => { Object.assign(G, goal); swing.at = G.aim; swing.v = 0; put() }
  const to = function* (goal, n, how = ease.both, each) { const was = {...G, elbow: [...G.elbow]}; for (let i = 1; i <= n; i++) { const k = how(i / n); for (const v in goal) G[v] = v === "elbow" ? was.elbow.map((q, j) => lerp(q, goal.elbow[j], k)) : typeof goal[v] === "number" ? lerp(was[v] ?? 0, goal[v], k) : goal[v]; each?.(i / n, i); put(); yield 1 } }
  const waits = function* (n, each) { for (let i = 0; i < n; i++) { each?.(i); put(); yield 1 } }
  // Where a point of the gun is in the room
  const at = p => spot(L, p)
  // it's knocked, and swings
  const knock = v => { swing.v += v }
  return {G, H, put, now, to, waits, at, knock}
}
// The candles duck while the gun is out, and come up again whatever happens to him. me.dusk: how far
const ducks = function* (me) { const {s} = me; while (me.dusk || s.hush > .02) { const v = me.dusk > .9 ? .09 : .03; s.hush = (s.hush || 0) + clamp((me.dusk || 0) - (s.hush || 0), -v, v); yield 1 } s.hush = 0 }
export const dusk = (me, v) => { const on = me.dusk || me.s.hush; me.dusk = v; if (!on) me.run(ducks(me), "dusk") }
