// The battery as a vessel: a witch's jug, as they were really made, with a face pressed on its neck. A claw has torn its belly open, and behind the stone stands the blood, as high as the battery is full.
// On the wall behind the blood the device's own sign is scratched: the less blood, the more of it. The ring round the base of the neck is where it's full, the notches at the left are 25, 50 and 75.
// jug(s): the large one, 64 by 68 dots. phial(s): the small one, 11 by 21. s: {level: 0 to 1, bubbles, low, foam, away, of: "go" or "thor", t, tilt, rise, corpse: what lies in it (corpse.js), and how it moves}
import {MARKS} from "./marks.js"
import {corpse} from "./corpse.js"
import {BLOOD, BONE, CLOT, Dots, away, bubble, bump, clamp, crust, curve, lerp, lights, part, pick, shapeOf, soft} from "./blood.js"
export const W = 64, H = 68
const IRONS = "060505 120e0e 241c1a 3a2e2a 5a4a42 86746a".split(" "), GORE = "250309 430811 640d19 7d1120 981729".split(" "), WALL = "0a090d 131019 1d1822 292230 352c3a".split(" ")
// four tones, no more, and a lilac edge where light comes from: the same hand as his
const STONE = ["1a161f", "2c2632", "433b48", "5e5463"], LILAC = "8b7f8c", stone = v => STONE[v < 2.4 ? 0 : v < 3.9 ? 1 : v < 5.3 ? 2 : 3], MID = 32.5, EYE = 16
// a single dot joins the tones it lies in: stone like his coat, not like a photo
function calm(p) { for (let n = 0; n < 3; n++) { const o = p.c.slice(), at = (x, y) => x < 0 || y < 0 || x >= p.w || y >= p.h ? null : o[y * p.w + x]; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = at(x, y); if (!STONE.includes(c)) continue; const m = {}; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const e = at(x + i, y + j); if (STONE.includes(e)) m[e] = (m[e] || 0) + (i && j ? 1 : 1.3) } let b = c, w = (m[c] || 0) + .6; for (const e in m) if (m[e] > w) b = e, w = m[e]; p.c[y * p.w + x] = b } } }
// the grey of what nobody knows: no blood that lies
const greys = p => { for (let i = 0; i < p.c.length; i++) { const c = p.c[i]; if (!c) continue; const [r, g, b] = [0, 2, 4].map(k => parseInt(c.slice(k, k + 2), 16)), l = (r * .34 + g * .5 + b * .16) * .84 + 3; p.c[i] = [l * 1.02, l, l * .98].map(v => Math.round(clamp(v, 0, 235)).toString(16).padStart(2, "0")).join("") } }
// The last blood beats: the same dots, only lighter, and not one more. in_(x, y): where it stands
const warms = (p, in_) => { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = p.at(x, y); if (!c || !in_(x, y)) continue; const [r, g, b] = [0, 2, 4].map(k => parseInt(c.slice(k, k + 2), 16)); if (r > 48 && r > 1.6 * g) p.set(x, y, [r * 1.5 + 20, g * 1.5 + 14, b * 1.4 + 10].map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("")) } }
// a run that finds its way over the stone: never straight, thin, thick where it stops, at its end a bead
const winds = (p, l) => { for (const P of l) { const C = curve(P); for (let i = 0; i <= 80; i++) { const k = i / 80, [x, y] = C(k), w = k > .86 || soft(k * 6, P[0][0]) > .62 ? 1 : 0; for (let a = 0; a <= w; a++) if (p.at(Math.round(x) + a, Math.round(y))) p.set(x + a, y, a ? "430811" : k > .9 ? "b52033" : k > .5 ? "8a1423" : "640d19") } const [x, y] = P[P.length - 1]; p.set(x, y, "e08a96"); p.set(x, y + 1, "8a1423"); p.set(x + 1, y + 1, "430811") } }
// how wide it is at each height
const PROFILE = [[5, 8.8], [9, 8.8, 1], [10, 7.4, 1], [17, 9], [25, 13], [34, 20.4], [45, 25.4], [54, 22.8], [61, 14.6], [62, 16.4, 1], [66, 17.2]], wide = y => { for (let i = 0; i + 1 < PROFILE.length; i++) if (y <= PROFILE[i + 1][0]) { const k = clamp((y - PROFILE[i][0]) / (PROFILE[i + 1][0] - PROFILE[i][0])); return lerp(PROFILE[i][1], PROFILE[i + 1][1], PROFILE[i + 1][2] ? k : k * k * (3 - 2 * k)) } return y > 66 ? 0 : 8.8 }
// the wound: the hole, and the three gashes that run into it from the shoulder: [from, to, width out there, width where it breaks through]
const HOLE = [[17.4, 42], [19.6, 40.6], [20.6, 37.4], [24, 36.4], [26, 34.4], [33, 35], [38, 33.8], [43.4, 34.2], [42.4, 38], [43.6, 43], [41.8, 47], [42.6, 52], [40.8, 56], [40, 59.4], [36, 60.8], [30, 60.2], [25, 60.8], [20.8, 60], [18.4, 57.8], [15.4, 56.4], [15.8, 54.4], [18, 52.6], [16.2, 49.6], [18.2, 46.4]], TORN = [[51.4, 32.4, 42, 42.4, 1.1, 2], [55.2, 39, 42, 52, 1.1, 2.2], [55.4, 48.6, 41.4, 59.4, .8, 1.6]]
const CRACKS = [[[26, 31], [22, 29], [20, 24]], [[45, 31], [47, 27], [45, 22]], [[36, 60], [40, 65]], [[10, 47], [8, 43]], [[55, 50], [56, 45]], [[23, 11], [25, 13], [24, 17]], [[18, 25], [20, 28], [18, 31]], [[10, 44], [13, 41], [13, 37]], [[11, 45], [14, 48]]]
const RUNS = [[[28, 17], [27, 18], [26, 20]], [[29, 17], [28, 18]], [[24, 24], [23, 26], [23, 28]], [[42, 24], [42, 27]], [[14, 40], [12, 43], [13, 47]], [[21, 28], [20, 30], [20, 32]]]
// The mouth: the jaw is pulled down so far that it hangs over the ring, and the corners have torn. [from the corner, to, how wide]
const MAW = [[27.4, 21.4], [28.6, 19.6], [30.4, 18.6], [32.4, 19.4], [34.6, 18.6], [36.6, 19.4], [38, 21.2], [39.8, 24], [39.4, 27.4], [38, 30.4], [36.2, 32.2], [33, 33], [30, 32.4], [27.8, 30.6], [26.2, 27.6], [25.6, 24.4]], RIPS = [[[26.6, 24.6], [22.6, 21.6], 1.6], [[22.6, 21.6], [21.8, 17.6], .9], [[39.2, 24.2], [42.4, 20.8], 1.7], [[42.4, 20.8], [42, 16.4], .9]]
// teeth that belong in a jaw: long, uneven, some gone. Set dot by dot: [x, y, tone], t the light side, m the dark one, d where it comes out of the gum
const TEETH = "28,20d 29,20d 27,21m 28,21t 29,21m 28,22t 29,22m 28,23t 29,23m 28,24t 28,25t 28,26m 31,19d 31,20m 31,21t 31,22m 34,19d 35,19d 34,20t 35,20m 34,21t 34,22t 34,23m 37,20d 38,20d 37,21t 38,21m 37,22t 38,22m 37,23t 38,23m 38,24t 38,25t 38,26m 29,31d 30,31d 30,30t 31,30m 30,29t 30,28t 30,27m 33,32d 33,31m 35,32d 36,32d 35,31t 36,31m 35,30t 35,29m".split(" ").map(k => { const [x, y] = k.split(",").map(v => parseInt(v)); return [x, y, k.slice(-1)] })
// Everything that never changes is worked out once: how far each dot is from the wound, and the stone itself
let made = null
function body() {
  if (made) return made; const f = (x, y) => wide(y) - Math.abs(x - MID), inn = shapeOf(HOLE), field = fn => { const a = new Float32Array((W + 8) * (H + 8)); for (let y = -4; y < H + 4; y++) for (let x = -4; x < W + 4; x++) a[(y + 4) * (W + 8) + x + 4] = fn(x, y); return (x, y) => a[(y + 4) * (W + 8) + x + 4] }
  const gap_ = (x, y) => Math.max((inn(x, y) ? -1 : 1) * HOLE.reduce((m, a, i) => Math.min(m, away(x, y, a, HOLE[(i + 1) % HOLE.length])[0]), 99), 3.2 - f(x, y)), claw_ = (x, y) => Math.max(2.4 - f(x, y), TORN.reduce((m, [a, b, c, d, w0, w1]) => { const [q, k] = away(x, y, [a, b], [c, d]); return Math.min(m, q - lerp(w0, w1, k) * Math.min(1, .4 + k * 5) * (.86 + .28 * soft(k * 9, a))) }, 99))
  const gap = field(gap_), claw = field(claw_), open = (x, y) => Math.min(claw(x, y), gap(x, y)), T = (x, y) => { const q = wide(y), u = (x - MID) / Math.max(.1, q); return (Math.abs(u) >= 1 ? 0 : q * .8 * Math.sqrt(1 - u * u)) + 1.5 * soft(x * .34, y * .34) + .7 * soft(x * .8 + 9, y * .8) }
  const F = (x, y) => { const u = x - MID, v = y - EYE; let h = 0; for (const e of [-1, 1]) { h -= 5 * bump(Math.hypot((u - e * 4) / 1.2, v), 2); h += 3 * bump(away(u, v, [e * 1.2, -3.8], [e * 7.4, -1.6])[0], 1.2); h += 1.8 * bump(away(u, v, [e * 2.6, 3], [e * 6.4, 8])[0], 1.1); h -= 1.6 * bump(away(u, v, [e * 6.2, 3], [e * 7.4, 13])[0], 1) } return h + 2.6 * bump(away(u, v, [0, -2], [.4, 2.6])[0], 1.2) }
  const jaw = (x, y) => maw_(x, y) ? -3 : 2.6 * bump(rim_(x, y) - 1.3, 1.1) + (y > 25 ? 1.8 * bump(rim_(x, y) - 2.4, 1.2) : 0) - 2.6 * bump(rim_(x, y) - 4.6, .8) * (y > 27 ? 1 : 0), maw_ = shapeOf(MAW), maw = (x, y) => maw_(x, y) || f(x, y) > 1.4 && RIPS.some(([a, b, w]) => { const [d, k] = away(x, y, a, b); return d < lerp(w, .35, k) }), rim_ = (x, y) => MAW.reduce((m, a, i) => Math.min(m, away(x, y, a, MAW[(i + 1) % MAW.length])[0]), 99), socket = (x, y) => [-1, 1].some(e => Math.hypot((x - MID - e * 4) / 2.5, (y - EYE - (x - MID - e * 4) * e * .3) / 1.7) < 1), crack = (x, y) => { let h = 0; for (const P of CRACKS) for (let i = 0; i + 1 < P.length; i++) h = Math.max(h, bump(away(x, y, P[i], P[i + 1])[0], .8)); return h }
  const up = field((x, y) => { const g = Math.min(claw_(x, y), gap_(x, y)); return T(x, y) + (y < 32 ? F(x, y) : 0) + (g > 0 ? 3.8 * bump(g - 1.4, 1.3) * (.4 + soft(x * .7, y * .7)) : 0) - 2.4 * crack(x, y) + (y < 37 ? jaw(x, y) : 0) + (y > 5 && y < 9 ? (y < 7 ? 1.4 : .4) : 0) }), chip = (x, y) => y < 9 && x > 35 && y < 5 + (x - 35) * .6 + soft(x * .8, 2)
  const p = new Dots(W, H); part(p, [18, 0, 46, 8], (x, y) => y > 2 + 1.6 * soft(x * .5, 7) && y < 6 && Math.abs(x - MID) < 6.6 - (y < 4 ? 1.5 : 0), (x, y) => pick(IRONS, 1.2 + 2.2 * soft(x * .5, y * .8) + (y < 4.4 ? 1.2 : 0) - (x - MID) * .12))
  part(p, [0, 0, W, H], (x, y) => f(x, y) > 0 && y > 5 && y < 67 && !chip(x, y), (x, y) => stone(1 + 5.2 * clamp(lights(up, x, y, .9) * .8 + .16))); calm(p); return made = {f, gap, claw, open, see: (x, y) => gap(x, y) < 0 && f(x, y) > 1, maw, maw_, rim: field(rim_), socket, bare: p}
}
const TOP = 36, FOOT = 60, HALF = 14, IN = 30.5, scratched = s => { const m = MARKS[s.of || "go"].blocks, at = (x, y) => { const c = m[y - 36]?.[x - 22]; return c && c !== "." }; return (x, y) => at(x, y) ? (s.away ? "6b6260" : s.corpse ? (s.low ? "3c3440" : "302936") : s.low ? "a08d92" : "7d6e78") : at(x, y - 1) ? "08060a" : null }
// What rises in it. Each one: across, how deep (0: at the surface), how large, whether it bursts. rise 0 is how they lie when nobody moves; then each comes up at its own pace, swells, bursts and begins again below
const RISE = [[-.5, 0, 3], [.12, 0, 4, 1], [.62, 0, 2], [-.2, .3, 2], [.4, .45, 3], [-.55, .62, 2], [.1, .8, 2], [.55, .85, 1], [-.1, .55, 1]]
const rising = n => !n ? RISE : RISE.map(([a, k, r, pops], i) => { const at = ((k ? .8 * (1 - k) : .84 + .015 * i) + n * (.028 + .006 * (i * 7 % 5))) % 1; return at < .8 ? [a, 1 - at / .8 || .01, Math.max(1, Math.round(r * (.5 + .5 * at / .8)))] : [a, 0, r, pops || at > .95 ? 1 : 0] })
// What moves in the blood lifts it: rings [where, how high, how far they have come] run out from where something stirs it, and back from the walls
const lifted = (l, x) => { let h = 0; for (const [X, a, t] of l || []) for (const [Y, k] of [[X, 1], [2 * (IN - HALF) - X, .7], [2 * (IN + HALF) - X, .7]]) { const d = Math.abs(x - Y); if (d < t) h += a * k * Math.cos((t - d) * 1.05) * Math.exp(-(t - d) / 5) * Math.exp(-d / 26) } return h }
// The blood in the hole: one surface, seen a little from above, its far edge behind it; above it a film where it stood before. Says how high it stands
function brew(p, see, s) {
  const sign = scratched(s), t = s.t || 0, Y = FOOT + 1 - (s.away ? .5 : s.level) * (FOOT + 1 - TOP), up = x => stands(Y, s.tilt, t, x) - lifted(s.corpse?.rings, x), B = s.low ? CLOT : BLOOD
  for (let y = 30; y < 64; y++) for (let x = 10; x < 48; x++) {
    if (!see(x, y)) continue; const q = y - up(x), u = (x - IN) / HALF, deep = !see(x, y - 1) || !see(x, y - 2) && !see(x - 1, y - 1), oval = 2.2 * Math.sqrt(Math.max(0, 1 - u * u)), mark = sign(x, y); let c
    if (s.away) c = q > 2 * soft(x * .4, 3) ? "120d0d" : mark || pick(["1a1817", "262321", "35312e", "45403c"], 1.6 + 2 * (soft(x * .3, y * .3) - .5) - (deep ? 1.2 : 0))
    else if (!s.level || q < -oval) { c = mark || pick(WALL, 1.9 + 2.2 * (soft(x * .3, y * .24) - .5) - (deep ? 1.6 : 0) + (u > .5 ? .7 : 0)); const f = -q - oval; if (s.level && f < 13 && s.level <= .7 && (f < 1.6 || !mark) && soft(x * .55 + 3, y * .1) - f * .03 > .46) c = f < 3 ? "5a1018" : "36111a" }
    else if (q < -.5) c = q < 1 - oval ? (s.low ? "5e0e17" : "98102a") : s.low ? "420a11" : "6f0a1e"
    else if (q >= .8) { const v = 3.6 - (s.low ? .6 : 0) - Math.min(2, (q - .8) * .12) + .8 * (soft(x * .16 + t * .1, y * .13) - .5); c = pick(B, mark && mark !== "08060a" ? v + Math.max(.7, 1.5 - q * .05) : v) }
    else c = soft(x * .3 + t * .2, 21) > .57 ? (s.low ? "8a1423" : "c41a36") : s.low ? "b52033" : "f0606a"
    p.set(x, y, c)
  }
  if (s.away) crust(p, (x, y) => see(x, y) && y > up(x) + 2 * soft(x * .4, 3))
  if (s.bubbles) for (const [a, k, r, pops] of rising(s.rise)) { const x = Math.round(IN + a * HALF * .82), Q = up(x), y = Math.round(k ? Q + 4 + k * (FOOT - Q - 6) : Q); if (!k || y < FOOT - 2 && y > Q + 3) bubble(p, x, y, r, see, {burst: pops && Y > TOP + 6}) }
  if (s.foam) for (let x = 0; x < W; x++) { const Q = Math.round(up(x)); if (see(x, Q) && see(x, Q - 1) && soft(x * .8, 4) > .4) p.set(x, Q - 1, x % 3 ? "c41a36" : "ff9a8a") }
  return up
}
// How high the blood stands over column x, when nothing stirs it
const stands = (Y, tilt, t, x) => Y + tilt * (x - IN) / HALF + .5 * Math.sin((x - IN) * .3 + t) - .5 * Math.exp(-Math.max(0, HALF - Math.abs(x - IN)) / 2)
// The dead bat in the blood (corpse.js). What's above the surface one sees as it is, what's below through the blood: red, and darker the deeper it is. The bright edge of the blood runs on in front of it, so the level can always be read
const EYES = ["ff6a5c", "ffd0b8"], THROUGH = "22040b 3a0710 520a16 6c1020 86192a a22a36 c04046 da5a5c".split(" ")
const LIGHT = new Map(), lightOf = q => { let v = LIGHT.get(q); if (v === undefined) { const [r, g, l] = [0, 2, 4].map(i => parseInt(q.slice(i, i + 2), 16)); LIGHT.set(q, v = (.3 * r + .5 * g + .2 * l) / 255) } return v }
// The cursed blood is acid. Where his new flesh stands in it, it eats him open from below: one hole, black, his ribs stand in it, and along its torn upper edge it burns. What's above it stays whole: he heals from above, the blood wins from below. Bone and teeth stay
const HARD = new Set("5a4c46 8c7d73 bcaea3 e4dace f4ebdf 060408 050306 706784".split(" ").concat(EYES)), RIBS = [[31, 0], [34, 0], [37, 1]], BOW = [1, 1, 2, 2, 2, 2, 2, 1, 1, 0]
function gnaws(b, up, c, level) {
  const n = b.c.length, gone = new Uint8Array(n), MID = 33, WIDE = 3 + 3.6 * c.acid
  for (let x = Math.ceil(MID - WIDE); x <= MID + WIDE; x++) { const S = up(x), high = (1.5 + 8 * c.acid) * Math.sqrt(1 - ((x - MID) / (WIDE + .6)) ** 2) + 2.6 * soft(x * .8 + 3, 4) - 1.3; for (let y = Math.ceil(S) + 1; y > S - high && y > 45; y--) if (b.at(x, y) && !EYES.includes(b.at(x, y))) gone[y * W + x] = 1 }
  for (let y = 63; y > 44; y--) for (let x = MID + 8; x >= MID - 8; x--) { const i = y * W + x; if (gone[i]) b.c[i] = "0a0508"; else if (b.c[i] && !HARD.has(b.c[i]) && (gone[i + W] || gone[i - 1] || gone[i + 1])) b.c[i] = gone[i + W] ? soft(x * .7, 7) > .62 ? "ff6a50" : "ee4450" : "a8323c" }
  // the ribs are ONE drawing, and it stands still in the blood: only the torn edge of the hole goes up and down over it. Hung on his body, on the hole or on the waves they'd wriggle
  const S = Math.round(FOOT + 1.3 - level * (FOOT + 1 - TOP)) + 1 // where the blood stands when nothing rocks it
  for (const [x, off] of RIBS) for (let y = S - 9, first = true; y < Math.ceil(up(x)) - off; y++) { const X = x - (S > 53 ? BOW[clamp(S - y, 0, 9)] : 1); if (!gone[y * W + X] || !b.at(X, y)) continue; b.c[y * W + X] = S - y < 2 ? "8c7d73" : first ? "e4dace" : "bcaea3"; first = false }
}
// Steam: ONE breath, pale and lilac like the stone, only where it leaves the hole a trace of red. A thread over his back; free of him it opens, one dot, three, five, gets holes, fades in three strengths and is gone under the teeth. In the end it tears off where he burns, and its foot goes up after it. Behind it the stone is one calm dark, that makes it soft. Never over skull, eyes or ribs. [column, how long it has been rising, which one, how long it lasts]
const MIXED = new Map(), mix = (a, b, k) => { const w = a + b + k; let v = MIXED.get(w); if (!v) MIXED.set(w, v = [0, 2, 4].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, "0")).join("")); return v }
const BARE = new Set("5a4c46 8c7d73 bcaea3 e4dace f4ebdf".split(" ").concat(EYES)), HAZE = [0, .25, .5, .82], TEARS = 9, BACK_AT = 43
function steams(p, see, up, [x, t, n, long], on) {
  // it has its own place in the bottle and doesn't hop with him: from the hole up over his back (BACK_AT), and from there it's free
  const top = 32, foot = Math.min(50, Math.ceil(up(x)) - 1), high = foot - top, torn = Math.max(0, (t - long + TEARS) / TEARS) * (high + 1)
  for (let h = Math.ceil(torn); h < Math.min(t * 1.2, high); h++) {
    const y = foot - h, k = clamp((BACK_AT - y) / (BACK_AT - top), 0, 1), free = y <= BACK_AT, mid = x - 1 + (free ? 1 + .7 * k : 1) * 1.35 * Math.sin((y - BACK_AT) * .5 + t * .2 + n * 2.6), half = free ? .5 + 2 * k : .4
    for (let X = Math.floor(mid - half); X <= mid + half + 1; X++) {
      const d = Math.abs(X - mid) / (half + .3); if (d > 1 || !see(X, y)) continue; const q = on(X, y); if (q === "0a0508" || BARE.has(q)) continue
      const hollow = soft(y * .62 + t * .55 + X * .75 + n * 13, 5) * .5 + soft(y * .5 + t * .55 - X * .8 + n * 7, 9) * .5, v = Math.round(3.4 - 1.9 * k - 1.2 * d * d - (free ? 0 : 1) - 3.2 * Math.max(0, .5 - hollow) * (.4 + 2 * k))
      if (v > 0) p.set(X, y, mix(q ? p.at(X, y) : "141019", h < 2 ? "e08a86" : "d2c8da", HAZE[Math.min(3, v)]))
    }
  }
}
function holds(p, see, up, c, {bubbles: boils, low, level}) {
  // through the blood only blood's own tones: the lighter the dot behind, the lighter, and one step darker every nine dots down. Only its eye glows through, while it tries; and when the blood has got it, it turns black down there, too
  // drowned: the blood has climbed over the fang of its lower jaw (rows 51 and 52), and the jaw itself still stands out of it
  const b = corpse({...c, drowned: !!c.strings && up(19) > 52.5 && lerp(up(19), 47, c.climb ?? 1) <= 51}); if (c.acid) gnaws(b, up, c, level); const lit = b.c.map(q => q && lightOf(q)), veil = (x, y, d) => { let v = lit[y * W + x]; if (v < .6) { let n = 0, m = 0; for (let j = y - 1; j < y + 2; j++) for (let i = x - 2; i < x + 3; i++) { const o = lit[j * W + i]; if (o != null) { m += Math.min(.5, o); n++ } } v = m / n } return THROUGH[clamp(Math.round(1 + 6.4 * v ** .8 - d / 9 - 2.6 * (c.eaten || 0)), 0, THROUGH.length - 1)] }
  for (let y = 34; y < 64; y++) for (let x = 14; x < 48; x++) { const q = b.at(x, y); if (!q || !see(x, y)) continue; const d = y - up(x); if (d < -.5) p.set(x, y, q); else if (d >= (up(IN) < 37.5 ? 3.5 : .8)) p.set(x, y, q === "060408" ? THROUGH[1] : EYES.includes(q) ? q : veil(x, y, d)) }
  // while it boils the bubbles break up the bright edge: where the body stands in the blood the edge closes round it as froth
  if (boils) for (let x = 14; x < 48; x++) { let n = 0; for (let i = -2; i <= 2; i++) if (b.at(x + i, Math.floor(up(x)) - 1)) n++; if (n) for (let y = Math.floor(up(x)) - 1; y < up(x) + .8; y++) if (y - up(x) >= -.5 && see(x, y)) p.set(x, y, soft(x * .9, 11) > .6 ? "ff9a8a" : soft(x * .3, 21) > .6 ? "c41a36" : "f0606a") }
  // where the blood touches the new flesh it turns black, and behind that the blood climbs and eats it
  if (c.eaten) for (let x = 14; x < 48; x++) { const top = up(x), high = c.eaten * (1.5 + 13 * soft(x * .7 + 1, 5) ** 1.6), on = y => { const q = b.at(x, y); return q && q !== "060408" }; for (let y = Math.floor(top - high); y > top - high - 3 * c.eaten && high > 1; y--) if (see(x, y) && on(y)) p.set(x, y, y > top - high - 1.2 ? "1c0208" : "3a0710"); for (let y = Math.floor(top); y > top - high && y > 50; y--) if (see(x, y) && on(y)) p.set(x, y, (y - 1 <= top - high || !on(y - 1)) && x % 3 === 1 ? "c41a36" : soft(x * .8, y * .5) > .5 ? "8a1423" : "640d19") }
  // the blood goes up after it and holds on: [x, y, how thick, how far aside its foot stands]
  for (const [x, y, w = 1, by = 0] of c.strings || []) { const S = up(x + by), y1 = lerp(S, y, c.climb ?? 1); for (let j = Math.floor(S) + 1; j >= y1; j--) { const u = clamp((j - y) / (S - y)), X = Math.round(x + by * u * u), W = Math.round(w * (.6 + .5 * u)) + (u > .8 ? 1 : 0); for (let i = 0; i < W; i++) if (see(X + i, j)) p.set(X + i, j, W > 1 && i === W - 1 ? "640d19" : j - 1 < y1 || (j - y) % 4 === 2 && i === 0 ? "f0606a" : "c41a36"); if (see(X - 1, j) && u < .8) p.set(X - 1, j, "1c0208") } }
  // and last its bright edge again, in front of all that climbs out of it
  if (c.eaten || c.climb > .05) for (let x = 14; x < 48; x++) for (let y = Math.ceil(up(x) - .5); y < up(x) + .8; y++) if (see(x, y)) p.set(x, y, soft(x * .3, 21) > .57 ? (low ? "8a1423" : "c41a36") : low ? "b52033" : "f0606a")
  // it hisses where he stands in it: small bubbles that open with one dot of light. And it steams
  for (const [x, k] of c.hiss || []) { const y = Math.ceil(up(x) - .5) - 1; if (see(x, y)) p.set(x, y, k ? "ffd0b8" : "f0606a") } if (c.steam) steams(p, see, up, c.steam, (x, y) => b.at(x, y))
  // bubbles that rise from it
  for (const [x, k, r] of c.beads || []) { const S = up(x), y = Math.round(k ? S + 3 + k * (FOOT - 8 - S) : S); if (!k || y > S + 2) bubble(p, x, y, r, see) }
  for (const [x, y, k] of c.falls || []) if (see(x, y) && y < up(x)) { p.set(x, y, k ? "26222d" : "b52033"); p.set(x, y + 1, k ? "7d1120" : "640d19"); if (k > 1) p.set(x + 1, y, "7d1120") }
}
const LILAC_ = s => s.away ? "8a8580" : LILAC
const dim = (c, k) => [0, 2, 4].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("")
// While he lies there the blood goes on eating: one small bubble comes up from under him. Its dots, [x, y, tone], at most six and only the blood's own reds, nothing in it lights up. k: 0 it comes, 1 it's just under the surface, 2 it stands on it. Where the blood is too shallow a picture is left out
export function seeps(level, x, k) {
  const {see} = body(), e = Math.ceil(stands(FOOT + 1 - level * (FOOT + 1 - TOP), -.2, 0, x) - .5), l = k === 0 ? [[0, 3, "c41a36"], [1, 3, "98102a"]] : k === 1 ? [[0, 1, "ee4450"], [1, 1, "c41a36"], [0, 2, "c41a36"], [1, 2, "4a0717"]] : k === 2 ? [[0, -2, "f0606a"], [1, -2, "c41a36"], [-1, -1, "c41a36"], [0, -1, "4a0717"], [1, -1, "4a0717"], [2, -1, "98102a"]] : []
  return k < 2 && e + l.at(-1)[1] > FOOT - 1 ? null : l.map(([i, j, c]) => [x + i, e + j, c]).filter(([x, y]) => see(x, y))
}
export function jug(s) {
  s = {t: 0, tilt: -.2, ...s}; const {f, gap, claw, open, see, maw, maw_, rim, socket, bare} = body(), p = bare.copy(), up = brew(p, see, s); if (s.corpse) holds(p, see, up, s.corpse, s)
  for (let y = 26; y < 65; y++) for (let x = 4; x < 60; x++) {
    if (f(x, y) <= 0) continue; const g = open(x, y), sees = see(x, y)
    if (!sees && g < 0) { const q = y - up(Math.min(x, 44)); p.set(x, y, s.away || !s.level || q < -.5 ? "050306" : q < .6 && gap(x, y) < 8 ? (s.low ? "8a1423" : "c8283a") : pick(s.low ? CLOT : GORE, 2.6 - (open(x, y - 1) >= 0 ? 1.6 : 0) - q * .05)) }
    else if (sees) { const c = p.at(x, y), o = (i, j) => open(x - i, y - j) >= 0, over = o(0, 1) || o(1, 0) ? .2 : o(0, 2) || o(1, 1) || o(2, 0) ? .36 : o(0, 3) || o(2, 1) || o(1, 2) || o(3, 0) || o(-1, 0) ? .56 : o(0, -1) ? .38 : o(0, -2) ? .64 : 1, wet = !s.away && s.level && y > up(x) - .5; if (c && over < 1) p.set(x, y, dim(c, wet ? over : o(0, 1) || o(1, 0) ? .5 : 1)) }
    else if (claw(x, y) < gap(x, y)) { if (g < 1.1 && (open(x, y + 1) < 0 || open(x + 1, y) < 0) && claw(x - 1, y - 1) > g) p.set(x, y, STONE[3]) }
    else if (g < 1.1) { const a = open(x + 1, y) - open(x - 1, y), b = open(x, y + 1) - open(x, y - 1), n = Math.hypot(a, b) || 1, l = (.62 * a + .78 * b) / n; p.set(x, y, y < 35 && x > 25 ? "100d14" : l < -.55 ? LILAC : l < .3 ? STONE[3] : STONE[b > .5 * n ? 3 : 2]) }
  }
  for (let x = 13; x < 53; x++) { const y = Math.round(28.2 + 3.6 * Math.sqrt(Math.max(0, 1 - ((x - MID) / 18.6) ** 2))); if (f(x, y) > .5 && !(x > 39 && x < 43)) { p.set(x, y - 1, x < 36 ? LILAC : STONE[3]); p.set(x, y, STONE[x < 36 ? 2 : 1]); p.set(x, y + 1, "07060a") } }
  for (const k of [.25, .5, .75]) { const y = Math.round(FOOT + 1 - k * (FOOT + 1 - TOP)); let x = 8; while (x < 30 && gap(x, y) >= 0) x++; for (let i = 1; i < 4; i++) p.set(x - i, y, "050306"); for (let i = 1; i < 3; i++) p.set(x - i, y + 1, s.away ? "8a8580" : "c2b6bf") }
  // the lips: the upper one curled up, the light on its edge; the chin hangs down in front of the ring and throws its shadow on it
  for (let y = 17; y < 38; y++) for (let x = 22; x < 44; x++) { if (maw(x, y)) continue; const d = rim(x, y); if (y > 28 && d < 3.6 && y > 27.5 + Math.abs(x - 33) * .2) p.set(x, y, d < 1.3 ? (x < 34 ? LILAC_(s) : STONE[3]) : d < 2.4 ? STONE[x < 35 ? 2 : 1] : "07060a"); else if (y < 22 && d < 1.1) p.set(x, y, x < 33 ? STONE[3] : STONE[2]) }
  for (const [x, y] of [[30, 17], [31, 17], [34, 17], [35, 17]]) p.set(x, y, "0d0a11")
  // the mouth: black, its throat dark red, the gums above and below, and out of them the teeth
  for (let y = 10; y < 36; y++) for (let x = 14; x < 50; x++) { if (socket(x, y)) p.set(x, y, "050306"); if (!maw(x, y)) continue; const lip = !maw_(x, y), gum = !maw_(x, y - 1) || y < 23 && !maw_(x, y - 2) || y > 27 && (!maw_(x, y + 1) || !maw_(x, y + 2)); p.set(x, y, s.away ? (gum || lip ? "1a1614" : "0a0809") : lip ? (maw(x, y + 1) ? "050306" : "640d19") : gum ? (!maw_(x, y - 1) || !maw_(x, y + 1) ? "430811" : "7d1120") : y > 28 ? "250309" : "050306") }
  for (const [x, y, k] of TEETH) p.set(x, y, s.away ? {t: "8a8580", m: "6b6260", d: "35312e"}[k] : {t: "dbd1c8", m: "9a8078", d: "7c3a3c"}[k])
  if (!s.away && !s.low) { p.set(37, EYE, s.bubbles ? "ffb0a0" : "ee4450"); p.set(36, EYE, "8a1423") } if (s.away) greys(p); else winds(p, RUNS)
  { const o = p.c.slice(), at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? null : o[y * W + x]; for (let y = 4; y < H - 2; y++) for (let x = 0; x < 34; x++) if (STONE.includes(at(x, y)) && (!at(x - 1, y) || !at(x, y - 1)) && soft(x * .22 + 5, y * .22) > .34) p.set(x, y, s.away ? "8a8580" : LILAC) }
  if (s.beat) warms(p, (x, y) => see(x, y) || open(x, y) < 0); return p.rim(s.edge || "050306")
}
// As small as it stands in the list, left of its sign: a glass jar, and the lid on it is his own head with its teeth bared, as on the jars the dead were kept in. Nine dots wide, with a dark dot all round. The same for both; only the wear is each one's own: the Go's is cracked on the right, the Thor's on the left, and there old blood has run from his jaw over the lid.
// "," is where the blood can stand, nine rows. It counts evenly; but two rows are left down to 1 %, or it would look as if there were none
const JAR = [".....L..o", "....LL.oo", "..LLLeLeo", "LLmrrmnno", "ummmmnnN.", "nt.TmnnNo", ".t#eennN.", "..tOnnNNo", ".gGhhhhH.", "g,,,,,,,h", "g,,,,,,,h", "g,,,,,,,h", "G,,,,,,,h", "G,,,,,,,h", "G,,,,,,,h", "G,,,,,,,h", ".G,,,,,h.", ".G,,,,,H.", "..GhhHH.."]
const PELT = {g: "8b7f8c", G: "6b6070", h: "504754", H: "3a333f", L: "8b7f8c", O: "6b6070", o: "504754", u: "a99eb0", m: "38323f", n: "25212d", N: "191620", e: "8a1423", r: "ff3b4c", t: "e8dcc8", T: "a89a90", "#": "050306"}
// The crack where the glass is empty, the black thread of the curse in the blood, that burns at its end, and the blood that creeps up the glass over its own level [column, how far]. The Thor's are the other way round, all but the thread
const CRACK = [[7, 9], [6, 10], [6, 11], [5, 12]], THREAD = [[6, 11], [5, 12], [5, 13], [4, 14], [4, 15], [3, 16]], CREEP = [[1, -1], [1, -2]], SHINE = [[1, 10], [1, 11]], DRIED = [[2, 7], [2, 8]], SMALL = [[3, 1], [5, 3], [4, 5]], JAR_TOP = 9, JAR_FOOT = 17
export function phial(s) {
  const p = new Dots(11, 21), thor = s.of === "thor", empty = s.away || !s.level, S = Math.min(JAR_FOOT - 1, Math.round(JAR_FOOT + 1 - s.level * (JAR_FOOT + 1 - JAR_TOP))), hole = (x, y) => JAR[y]?.[x] === ",", wet = y => !empty && y >= S && y <= JAR_FOOT, put = (x, y, c) => p.set(x + 1, y + 1, c), side = x => thor ? 8 - x : x
  const grey = c => { const [r, g, b] = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)), v = (r * .4 + g * .4 + b * .2) * .62; return [v, v * .97, v * .93].map(q => Math.round(q).toString(16).padStart(2, "0")).join("") }
  const blood = (x, q, y) => s.low ? q ? "a01c30" : "ffb0a0" : !q ? "f0606a" : q === 1 ? "d02038" : !hole(x + 1, y) ? "640d19" : !hole(x - 1, y) ? "a01c30" : "8a1423"
  // when it runs low the glass itself turns red, not a line round it: that would touch the sign
  JAR.forEach((r, y) => [...r].forEach((k, x) => { if (k === ",") put(x, y, s.away ? "0d0b0b" : wet(y) ? blood(x, y - S, y) : !hole(x - 1, y) ? "0f0c13" : "1a1620"); else if (k !== ".") put(x, y, s.away ? grey(PELT[k]) : s.edge && "gGhH".includes(k) ? s.edge : PELT[k]) }))
  if (!s.away) {
    CRACK.forEach(([x, y], i) => { if (!wet(y)) put(side(x), y, i % 2 ? "504754" : "6b6070") })
    if (!empty && !s.low) { THREAD.forEach(([x, y], i) => { if (y > S + 1) put(x, y, i === THREAD.length - 1 ? "ff6a50" : "16020a") }); CREEP.forEach(([x, d]) => { if (S + d > JAR_TOP) put(side(x), S + d, d < -1 ? "640d19" : "8a1423") }) }
    SHINE.forEach(([x, y], i) => { if (y !== S) put(x, y, i ? "a497a4" : "e4dace") }); if (thor) DRIED.forEach(([x, y]) => put(x, y, "640d19"))
  }
  // charging, bubbles rise in it
  if (s.bubbles) SMALL.forEach(([x, d], i) => { const deep = JAR_FOOT + 1 - S, y = S + (s.rise ? ((d - Math.floor((s.rise + i * 3) / 3)) % deep + deep) % deep : d); if (hole(x, y)) put(x, y, "ffb0a0") })
  if (s.beat) warms(p, (x, y) => hole(x - 1, y - 1)); return p.rim("050306")
}
