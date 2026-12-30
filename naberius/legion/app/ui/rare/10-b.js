// Himself, so much later. The very same drawings as ever, only greyer, bent, and with a beard under each of his three chins, and he doesn't put a foot down without his old staff
import {MAT as M, Sheet, grain, smooth, soft} from "../paint.js"
import {middle, side, arm} from "../naberius.js"
import {yoke} from "../body.js"
import {sleeved} from "../stand.js"
import {staff, crystal} from "../staff.js"
import {walker} from "../walker.js"
import {draw, rest} from "../scene.js"
import {G, inks} from "./10-a.js"
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, R = Math.round, TAU = 2 * Math.PI
// His colours: what was black is ash, what was wine has faded, the gold has gone dull. Only the eyes haven't changed
export const GREY = inks({
  [M.fur]: "0d0c12 1a1922 2a2834 413f4d 5e5b6b 7f7c8b a5a2ae cfccd4", [M.mane]: "100f16 201f29 353340 504e5d 716e7e 9592a0 bab7c2 e2dfe5", [M.snout]: "121118 21202a 353440 504e5c 716e7c 95929e bab7c1 dfdce2", [M.pelt]: "0d0c12 1a1922 2a2834 413f4d 5e5b6b 7f7c8b a5a2ae cfccd4", [M.muzzle]: "121118 21202a 353440 504e5c 716e7c 95929e bab7c1 dfdce2",
  [M.coat]: "0b070b 170e14 27171f 3b242d 53353f 6e4b54 8d6a70 b39499", [M.lining]: "070508 0f090d 1a1015 29191f 3b252c 50353c 6a4b51 87686d", [M.gold]: "0c0a0b 1b1716 2d2623 463c34 64574a 867765 a99a86 cdc0ae", [M.rim]: "14131a 25232d 3b3945 575463 7a7787 9f9cab c4c1cc e8e6ec",
  [M.claw]: "121017 25222b 3f3b46 5f5a67 837e8b a8a3ad cbc7ce ece9ed", [M.ear]: "0c090c 191217 2a1e25 3f2e36 58434b 746067 93818700 b5a5a9".replace("93818700", "938187"), [M.stick]: "08070a 131116 211e25 34303a 4c4752 69636f 8a8490 b0aab4", [M.eye]: "2a0508 4a090d 7a1015 a8181c d2282a ee4a42 ff7a66 ffc0a8",
  [G.gem]: "0a0405 16070a 260b10 3a1117 54191f 73262a 984544 c98078", [M.page]: "08070a 131116 211e25 34303a 4c4752 69636f 8a8490 b0aab4", [M.white]: "121017 25222b 3f3b46 5f5a67 837e8b a8a3ad cbc7ce ece9ed",
  [G.beard]: "17161d 2a2933 43414e 62606f 858393 aba9b6 d0ced7 f3f2f5"})
// One beard: long, thin, split at the end into strands that don't hang all alike. 0,0 is the chin. sway: how far its end has stayed behind, in points
export function beard({long = 40, wide = 7, sway = 0, seed = 1} = {}) {
  const s = new Sheet(70, 96, 35, 12), N = 13, full = k => (k < .22 ? .72 + .28 * Math.sin(k / .22 * 1.571) : 1 - .5 * (k - .22) / .78), at = (u, k) => [u * wide * full(k) + sway * k * k + 1.7 * Math.sin(k * 5 + seed) * k, k * long - 5 * (1 - u * u) * (1 - k)]
  s.group(() => { for (let j = 0; j < N; j++) { const i = (j * 5) % N, u = (i - (N - 1) / 2) / (N - 1) * 2, g = grain(i, seed), l = .5 + .42 * (1 - Math.abs(u) ** 1.4) + .24 * (g - .5), p = [], out = (g - .5) * 5; for (let q = 0; q <= 7; q++) { const [x, y] = at(u, l * q / 7); p.push([x + out * (q / 7) ** 3, y]) } s.line(smooth(p, 4, false), [2.6, 2.6, 2.4, 1.9, 1.2, .7], G.beard, {lift: [.9, -.5, .3, -1.1][i % 4] - .5 * Math.abs(u) + .7 * (g - .5)}) } }, M.dark, -1)
  return s
}
const into = (to, p, x, y, flip = false, lift = 0) => to.lay(p, R(x), R(y), flip, lift)
// The staff in his hand: 0,0 is where it stands. Its stone has gone out, and nothing hangs on it any more but the threads
let old = null
export const stick = () => (old ||= (() => { const s = new Sheet(80, 170, 40, 160), p = staff({lit: 0, bat: false}); into(s, p, 0, 0); const [a, b] = p.more.heart; into(s, crystal({k: 1, lit: 0}), a, b); const d = s.data; for (let i = 0; i < d.length; i += 4) if (d[i] === M.eye) d[i] = G.gem; else if (d[i] === M.glyph || d[i] === M.flame || d[i] === M.ember) { d[i] = M.dark; d[i + 3] = 150 } return s })())
const chins = {mid: [0, 7], side: [-21, 6]}
// Everything of his heads, lowered and forward as somebody holds them who has carried them for so long. d: how he's turned, h: {tip, nod, far, lid, look, sway}
function heads(s, X, Y, S, h) {
  const o = {jaw: 0, lid: h.lid ?? .5, look: h.look || 0, ear: h.ear ?? .5}, n = h.nod || 0
  // behind them the long hair of his back, falling over his three necks. When they sink, that's what is to be seen
  const B = X - 2 * S; s.group(() => { for (let q = 0; q <= 32; q++) { const i = (q * 13) % 33 - 16, g = grain(i, 5), x = i * 2.15 + 1.6 * (g - .5), a = Math.abs(x), end = Y - 6 + (a / 36) ** 2 * 7 - a * .1 + 9 * g; s.line(smooth([[B + x * .26, Y - 42 + a * .07], [B + x * .68, Y - 39 + a * .3 + 2 * g], [B + x, Y - 29 + a * .34], [B + x * 1.06 + 2.4 * (g - .5), end]], 4, false), [2, 3.4, 3.6, 3, 1.4], M.pelt, {lift: [.4, .1, -.9, .2, 0, .3, -.5, .5, -.1, .1, -1.1][(i + 22) % 11] + .5 * (g - .5)}) } }, M.pelt, -3)
  const sideAt = (x, y, tip, flip, seed, low) => { const a = tip * Math.PI / 180 * (flip ? -1 : 1), d = flip ? -1 : 1; const [cx, cy] = chins.side, r = R(tip / 2) * 2 * Math.PI / 180; into(s, beard({long: 38, wide: 5, sway: h.sway || 0, seed}), x + d * (cx * Math.cos(r) - cy * Math.sin(r)), y + cx * Math.sin(r) + cy * Math.cos(r)); into(s, side({...o, tip: R(tip / 2) * 2, low}), x, y, flip); void a }
  sideAt(X - 18 - 6 * S, Y + 1 + n * .8, h.tip ?? -14, false, 3, 0); sideAt(X + 18 - 13 * S, Y + n * .6, h.far ?? -12, true, 5, .24)
  into(s, beard({long: 54, wide: 9, sway: h.sway || 0, seed: 1}), X - 6 * S, Y + 8 + n + chins.mid[1]); into(s, middle({tip: 0, lid: h.lid ?? .5, look: h.look || 0, down: clamp((h.down ?? .35) + n / 9, -1, 1), read: 0}), X - 6 * S, Y + 8 + n)
}
// The foot that hangs or comes down reaches deeper than the sheet of his body goes: what's missing of its claws, each by itself, a little to the front
const ENDS = 5, claws = s => {
  const y = s.oy + ENDS, on = x => { const i = (y * s.w + x) * 4, m = s.data[i]; return s.data[i + 3] && (m === M.claw || m === M.nose || m === M.rim) }
  for (let x = 0; x < s.w; x++) {
    if (!on(x)) continue; let to = x; while (on(to)) to++; const all = to - x, many = Math.round(all / 3); if (all > 4) for (let i = 0; i < many; i++) {
      const a = x + Math.round(i * all / many), b = x + Math.round((i + 1) * all / many) - (i < many - 1 ? 1 : 0), long = i === 0 ? 3 : i === many - 1 ? 2 : 4; for (let k = -1; k <= long; k++) { const v = k > long - 2 ? 1 : 0, c0 = a - (k > 1 ? 1 : 0), c1 = Math.max(c0 + 1, b - (k > 1 ? 1 : 0) - v); if (k > 0) for (let c = c0; c < c1; c++) s.put(c, y + k, v ? M.nose : M.claw, 0, 0, v ? 1.6 : c === c0 ? .6 : -.6); if (k < 1 && i < many - 1) s.put(b, y + k, M.claw, 0, 0, -3) }
    } x = to
  }
}
// On his way, to the left. t: where in the round, reach: how far before him the staff stands. Gives the sheet; 0,0 is the ground under him
export const SHORT = .5, FAR = 54 / .82 * SHORT
export function walks({t = 0, reach = 40, lift = 0, turn = null, sway = 0, still = false, h = {}} = {}) {
  const s = new Sheet(260, 210, 130, 196), a = turn ?? .5, S = Math.sin(a), U = -24, bob = still ? 0 : 1.3 * Math.cos(t * 2 * TAU - .7), closer = 39 * (1 - Math.cos(a)), lean = 4 + (still ? 0 : 1.2 * Math.cos(t * TAU + .6))
  const body = walker({t: still ? null : t, size: 1, sx: SHORT, turn: a, half: "body"}), hand = 74 - (lift ? 2 : 0), w = [reach - 10 - closer - lean, -hand - U], e = [44 + .3 * (w[0] - 60), w[1] + 5]
  into(s, stick(), -reach, -lift)
  into(s, sleeved({kind: "reach", elbow: e, wrist: w}), closer - lean, U, true); into(s, body, 0, 0); if (!still) claws(s); const swing = still ? 0 : 3 * Math.sin(t * TAU + .4)
  { const q = {elbow: [48, -50], wrist: [46 - swing, -34], what: "hang"}, x = -closer - 2.4 * S - lean; into(s, sleeved({kind: "hangs", elbow: q.elbow, wrist: q.wrist}), x, U + 1.4); into(s, arm({...q, way: [q.wrist[0] - 48, 16]}), x, U + 1.4) }
  into(s, yoke({breath: 0, bare: true, hunch: 1}), -7 * S - lean, U + bob * .5 + 3); heads(s, -lean - 5 * S, U - 80 + bob, S, {sway, ...h})
  into(s, arm({elbow: e, wrist: w, what: "staff", way: [w[0] - e[0], w[1] - e[1]]}), closer - lean, U, true); return s
}
// In his chair, or on his way down into it. pose: what the scene is told, see rest() there; nothing of the room is painted, only he
const HIM = /^(figure|trunk|sleeve|sleeved|yoke|lap|arm|front)/, none = {w: 0, h: 0, ox: 0, oy: 0, data: new Uint8Array(0), more: {heart: [0, 0]}}
export function sits(pose = {}, h = {}, staffX = -78) {
  const s = new Sheet(260, 230, 130, 206), list = [], quiet = {start() { list.length = 0 }, part: (k, make) => (HIM.test(k) ? make() : /^(side|mid)/.test(k) ? "head" : none), drawn(k, make) { return this.part(k, make) }, sprite(p, x, y, o = {}) { if (p !== none) list.push([p, x - 124, y - 190, o.flip, o.lift]) }, dot() {}, finish() {}}
  const st = {...rest(0), breath: 0, book: {none: true}, bats: [], seat: null, staff: false, ...pose}; st.hunch = Math.max(.5, st.hunch || 0); draw(quiet, st); let done = false, stood = false
  const up = Math.round(st.up || 0), staffs = () => { if (!stood) into(s, stick(), staffX, 3); stood = true }
  staffs(); for (const [p, x, y, flip, lift] of list) if (p === "head") { if (!done) heads(s, 0, -80 - up + (st.mid.y || 0), 0, h); done = true } else into(s, p, x, y, flip, lift || 0); return s
}
const HOLD = {elbow: [47, -44.5], wrist: [68, -58], what: "staff"}, LIES = {elbow: [60, -55], wrist: [54, -46], what: "lie"}
export const SITS = {armL: HOLD, armR: LIES, hunch: 1}          // the back stays bent, also when he sits: it is the highest thing of him, not the head
export default {size: [230, 215], walk0: () => [[walks({t: 0, reach: 62}), 125, 200]], walk1: () => [[walks({t: .25, reach: 54, sway: 2}), 125, 200]], walk2: () => [[walks({t: .5, reach: 48}), 125, 200]], walk3: () => [[walks({t: .75, reach: 58, lift: 5, sway: 4}), 125, 200]], still: () => [[walks({still: true, turn: .2, reach: 62}), 125, 200]], sits: () => [[sits(SITS), 125, 200]], nods: () => [[sits(SITS, {nod: 8, sway: 2}), 125, 200]], half: () => [[sits({...SITS, up: 12, stands: 1, tails: .8, hunch: 1}), 125, 200]], beard: () => [[beard({long: 54, wide: 9}), 125, 100]]}
