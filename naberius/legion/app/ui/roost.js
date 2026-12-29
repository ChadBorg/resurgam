// How the flock sleeps: each one hangs like a weight on a hook and swings slowly, breathes, and now and then an ear twitches, a head turns, a shiver runs down a wing, somebody yawns.
// Sleeping bats hang still, and then one of them does something. Now and then a neighbour answers, and then it's quiet again for a while.
import {dice, clamp} from "./play.js"
const TURN = Math.PI * 2, soft = k => (1 - Math.cos(Math.PI * clamp(k, 0, 1))) / 2
// What they do in their sleep. Every step is [what, how, how many moments]
const ACTS = {
  *ear(b, r) { const d = r() < .5 ? -1 : 1; for (let i = r() < .4 ? 2 : 1; i > 0; i--) { for (const [v, n] of [[1, 2], [2, 3], [1, 2], [0, 5]]) { b.ear = d * v; yield n } } },
  *turn(b, r, to) { const d = to * (b.r.flip ? -1 : 1) || (r() < .5 ? -1 : 1), most = b.r.kind === "aside" || b.r.kind === "cling" ? 2 : r() < .6 ? 3 : 2; for (let v = 1; v <= most; v++) { b.turn = d * v; yield v < 2 ? 3 : 5 } yield 20 + Math.floor(34 * r()); for (let v = most - 1; v > 0; v--) { b.turn = d * v; yield v < 2 ? 3 : 5 } b.turn = 0; yield 1 },
  *shiver(b) { for (const v of [1, 2, 3, 4, 5, 0, 2, 3, 4, 5]) { b.shiver = v; yield 2 } b.shiver = 0; yield 1 },
  *yawn(b, r) { for (const [v, n] of [[1, 5], [2, 4], [3, 15 + Math.floor(9 * r())], [2, 4], [1, 5], [0, 4], [1, 3]]) { b.yawn = v; yield n } b.yawn = 0; yield 8; yield* ACTS.ear(b, r) },
  *dream(b, r) { const d = r() < .5 ? -1 : 1; for (const [v, n] of [[1, 5], [0, 4], [-1, 5], [0, 4], [1, 4]]) { b.nod = d * v; yield n } b.nod = 0; yield 1 }}
// what each kind does by itself, and what one does when its neighbour moved
const LIKES = {cloak: ["ear", "ear", "shiver"], tiny: ["ear", "dream", "ear", "shiver"], slack: ["ear", "shiver", "dream", "turn"], aside: ["ear", "dream", "shiver", "turn"], cling: ["ear", "turn", "dream"]}, ALL = ["ear", "turn", "turn", "shiver", "dream", "ear"], ANSWERS = ["ear", "ear", "dream", "shiver"], HEADS = ["front", "short"]
const calm = b => { b.ear = b.turn = b.shiver = b.yawn = 0 }
export const sleeps = b => !b.ear && !b.turn && !b.shiver && !b.yawn && !b.nod && !b.wake          // nothing going on in it but swinging and breathing
// Somebody let go or came back at x: those near it swing a little after it, the farther the later
export function shakes(me, x, k = 1) { me.shook = {x, k, n: me.n} }
// Who does something next, what, and when. after: who has just finished
function plan(me, after) {
  const R = me.roost, r = R.r, all = me.flock.filter(b => b.mode === "hang" && !b.wake && b.r), near = after && all.filter(b => b !== after && Math.abs(b.r.x - after.r.x) < 48); Object.assign(R, {who: null, name: "", to: 0, at: me.n + 48})
  if (near && near.length && R.answers < 3 && r() < .62) { const b = near[Math.floor(r() * near.length)], can = LIKES[b.r.kind] || ALL; R.answers++; const name = r() < .25 && can.includes("turn") ? "turn" : ANSWERS[Math.floor(r() * ANSWERS.length)]; return Object.assign(R, {who: b.i, name: can.includes(name) ? name : "ear", to: Math.sign(after.r.x - b.r.x), at: me.n + 5 + Math.floor(9 * r())}) }
  const some = all.filter(b => !R.last.includes(b.i)), b = some[Math.floor(r() * some.length)]; if (!b) return; const can = LIKES[b.r.kind] || ALL; let name = R.name; while (name === R.name || name === "") name = can[Math.floor(r() * can.length)]
  if (HEADS.includes(b.r.kind) && me.n - R.yawned > 24 * 80) { name = "yawn"; R.yawned = me.n + Math.floor(24 * 60 * r()) } R.answers = 0; R.last = [R.last[1], b.i]; Object.assign(R, {who: b.i, name, to: 0, at: me.n + Math.round(24 * (1.9 + 2.9 * r()))})
}
export function* lives(me, b) {
  if (!me.roost) me.roost = {r: dice(Math.floor(me.air.rand() * 1e6)), last: [-1, -1], yawned: -Math.floor(24 * 70 * me.air.rand()), answers: 0, who: null, name: "", to: 0, at: 30}
  const r = dice(977 * (b.i + 1) + Math.floor(me.air.rand() * 1e6)), little = b.r.kind === "tiny", beat = little ? 34 : 58 + 40 * r(), far = b.r.pair ? 1.3 : little ? 2.2 : 1.7 + r(), breathes = little ? 34 : 64 + 34 * r(), wide = [r() * TURN, r() * TURN, r() * TURN]
  let turn = r() * TURN, air = r() * breathes, act = null, hold = 0, still = 0, swing = 0, speed = 0, shook = null
  for (;;) {
    yield 1; if (b.mode !== "hang") { calm(b); b.breath = 0; if (act) { act = null; plan(me) } if (b.mode === "fly" && !b.left) { b.left = true; shakes(me, b.r.x, 1) } continue } if (b.left) { b.left = false; shakes(me, b.r.x, .7) }
    // swinging: never the same width twice, and it dies down when it's awake
    still += ((b.wake ? 1 : 0) - still) * .2; turn += TURN / beat; const grow = .45 + .35 * Math.sin(me.n / 97 + wide[0]) + .2 * Math.sin(me.n / 41 + wide[1])
    if (me.shook && me.shook !== shook && me.n - me.shook.n >= Math.abs(me.shook.x - b.r.x) / 5) { shook = me.shook; const d = Math.abs(shook.x - b.r.x); if (d > 0 && d < 60) speed += .5 * shook.k * (1 - d / 60) * Math.sign(b.r.x - shook.x) }
    speed += -swing * .055 - speed * .06; swing += speed; b.sway = (far * grow * Math.sin(turn) + swing) * (1 - still)
    // breathing: in, a moment full, out, and a long pause
    air = (air + 1) % breathes; const k = air / breathes, full = k < .3 ? soft(k / .3) : k < .42 ? 1 : k < .74 ? 1 - soft((k - .42) / .32) : 0; b.breath = me.held ? b.breath || 0 : Math.round(full * 3)
    const R = me.roost, over = () => { act = null; b.ear = b.shiver = b.yawn = 0; if (R.name === "dream") b.nod = 0; plan(me, b) }
    if (b.turns != null) { if (act) over(); if (me.n % 2 && (b.turn || 0) !== b.turns) b.turn = (b.turn || 0) + Math.sign(b.turns - (b.turn || 0)); continue }          // it has a reason to look somewhere else (quirks.js)
    if (b.wake || b.awake || b.loose) { if (act) over(); if (b.turn && me.n % 2) b.turn -= Math.sign(b.turn); continue }
    if (act) { if (--hold > 0) continue; const s = act.next(); if (s.done) over(); else hold = s.value; continue }
    if (b.turn) { if (me.n % 3 === 0) b.turn -= Math.sign(b.turn); continue } if (me.held || me.asleep || me.n < R.at) continue
    if (R.who === null || me.n > R.at + 60) { plan(me); continue } if (R.who === b.i) { act = ACTS[R.name](b, r, R.to); R.at = me.n + 400; hold = 0 }
  }
}
