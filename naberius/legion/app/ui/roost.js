// How the flock sleeps: each one hangs like a weight on a hook and swings slowly, breathes, and now and then an ear twitches, a head turns, a shiver runs down a wing, somebody yawns.
// Everything begins slowly and ends slowly, and no two begin something at the same moment.
import {dice, clamp} from "./play.js"
const TURN = Math.PI * 2, soft = k => (1 - Math.cos(Math.PI * clamp(k, 0, 1))) / 2
// What they do in their sleep. Every step is [what, how, how many moments]
const ACTS = {
  *ear(b, r) { const d = r() < .5 ? -1 : 1; for (let i = r() < .4 ? 2 : 1; i > 0; i--) { for (const [v, n] of [[1, 2], [2, 3], [1, 2], [0, 5]]) { b.ear = d * v; yield n } } },
  *turn(b, r) { let d = r() < .5 ? -1 : 1; for (const v of [1, 2]) { b.turn = d * v; yield 4 } yield 26 + Math.floor(50 * r()); if (r() < .35) { for (const v of [1, 0, -1, -2]) { b.turn = d * v; yield 4 } d = -d; yield 20 + Math.floor(30 * r()) } for (const v of [1, 0]) { b.turn = d * v; yield 5 } },
  *shiver(b) { for (const v of [1, 2, 3, 4, 5, 0, 2, 3, 4, 5]) { b.shiver = v; yield 2 } b.shiver = 0; yield 1 },
  *yawn(b, r) { for (const [v, n] of [[1, 5], [2, 4], [3, 15 + Math.floor(9 * r())], [2, 4], [1, 5], [0, 4], [1, 3]]) { b.yawn = v; yield n } b.yawn = 0; yield 8; yield* ACTS.ear(b, r) },
  *dream(b, r) { const d = r() < .5 ? -1 : 1; for (const [v, n] of [[1, 5], [0, 4], [-1, 5], [0, 4], [1, 4]]) { b.nod = d * v; yield n } b.nod = 0; yield 1 }}
const LIKES = {cloak: ["ear", "ear", "shiver"], tiny: ["ear", "dream", "ear", "shiver"], slack: ["ear", "shiver", "dream", "turn"], aside: ["ear", "dream", "shiver", "ear", "shiver", "yawn", "dream"], cling: ["ear", "turn", "dream"]}, ALL = ["ear", "turn", "turn", "shiver", "dream", "ear", "turn", "shiver", "ear", "yawn"]
const calm = b => { b.ear = b.turn = b.shiver = b.yawn = 0 }
export const sleeps = b => !b.ear && !b.turn && !b.shiver && !b.yawn && !b.nod && !b.wake          // nothing going on in it but swinging and breathing
// Somebody let go or came back at x: those near it swing a little after it, the farther the later
export function shakes(me, x, k = 1) { me.shook = {x, k, n: me.n} }
export function* lives(me, b) {
  const r = dice(977 * (b.i + 1) + Math.floor(me.air.rand() * 1e6)), little = b.r.kind === "tiny", beat = little ? 34 : 58 + 40 * r(), far = b.r.pair ? 1.3 : little ? 2.2 : 1.7 + r(), breathes = little ? 34 : 64 + 34 * r(), wide = [r() * TURN, r() * TURN, r() * TURN]
  let turn = r() * TURN, air = r() * breathes, wait = 24 * (1 + 9 * r()), act = null, name = "", hold = 0, still = 0, swing = 0, speed = 0, shook = null
  for (;;) {
    yield 1; if (b.mode !== "hang") { calm(b); b.breath = 0; act = null; if (b.mode === "fly" && !b.left) { b.left = true; shakes(me, b.r.x, 1) } continue } if (b.left) { b.left = false; shakes(me, b.r.x, .7); wait = 60 }
    // swinging: never the same width twice, and it dies down when it's awake
    still += ((b.wake ? 1 : 0) - still) * .2; turn += TURN / beat; const grow = .45 + .35 * Math.sin(me.n / 97 + wide[0]) + .2 * Math.sin(me.n / 41 + wide[1])
    if (me.shook && me.shook !== shook && me.n - me.shook.n >= Math.abs(me.shook.x - b.r.x) / 5) { shook = me.shook; const d = Math.abs(shook.x - b.r.x); if (d > 0 && d < 60) speed += .5 * shook.k * (1 - d / 60) * Math.sign(b.r.x - shook.x) }
    speed += -swing * .055 - speed * .06; swing += speed; b.sway = (far * grow * Math.sin(turn) + swing) * (1 - still)
    // breathing: in, a moment full, out, and a long pause
    air = (air + 1) % breathes; const k = air / breathes, full = k < .3 ? soft(k / .3) : k < .42 ? 1 : k < .74 ? 1 - soft((k - .42) / .32) : 0; b.breath = me.held ? b.breath || 0 : Math.round(full * 3)
    if (b.wake || b.awake || b.loose) { if (act) { act = null; calm(b) } wait = Math.max(wait, 50); continue }
    if (act) { if (--hold > 0) continue; const s = act.next(); if (s.done) { act = null; calm(b); wait = 24 * (4 + 10 * r()) } else hold = s.value; continue }
    if (--wait > 0 || me.held || me.asleep || me.n < (me.astir || 0)) continue
    const from = LIKES[b.r.kind] || ALL; let to = name; while (to === name) to = from[Math.floor(r() * from.length)]; name = to; me.astir = me.n + 16 + Math.floor(26 * r()); act = ACTS[name](b, r); hold = 0
  }
}
