// The stones one presses on the lower page: a stone of the wall that stands out of it, with a sign cut in, pale like old bone. Blood stands only in what's on.
// Everything that can change is a number between 0 and 1, so each moment between two states can be drawn. The light comes from the upper left. One dot is five of the screen, like his own
import {grain, soft, cloud} from "./paint.js"
import {stone, abgr} from "./stone.js"
import {BEASTS, THINGS} from "./beasts.js"
const LX = -.52, LY = -.7, LZ = .49, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), round = q => Math.sqrt(1 - (1 - clamp(q)) ** 2)
export const TONES = ["040306", "070509", "09070b", "0f0d12", "17141a", "241d20", "37292a", "513a33", "6e5346"]
const BONE = ["060406", "1b1413", "382d2a", "594b43", "75675a", "87796b"], NEAR = ["0a0708", "2a2120", "55483f", "8a786a", "b9a48f", "dcc8b0"], DEAD = ["050407", "0b090c", "121013", "19161a", "1f1b1f", "242025"]
const HEART = ["1c0a0e", "3a0f18", "6a1523", "a80a28", "ff1f38", "ff7a70", "ffe9e4"], BLOOD = {deep: "2a060d", near: "7a0f20", body: "d8283c", up: "f23a48", far: "ff7466", shine: "ffd9ca"}
// The same few colours come again and again: each is worked out once
const inks = new Map(), ink = h => { let v = inks.get(h); if (v === undefined) inks.set(h, v = abgr(h)); return v }
const mixed = new Map(), mix = (a, b, t) => { const k = a + b + t; let v = mixed.get(k); if (v) return v; const f = (s, i) => parseInt(s.slice(i, i + 2), 16); v = [0, 2, 4].map(i => Math.round(f(a, i) + (f(b, i) - f(a, i)) * t).toString(16).padStart(2, "0")).join(""); if (mixed.size > 4000) mixed.clear(); mixed.set(k, v); return v }
// A sign as fields of dots, two dots of air round it. inn: how far a dot lies from its edge
const kept = {}
export function sign(name) {
  if (kept[name]) return kept[name]; const thing = THINGS[name], l = BEASTS[name] || thing || [""], W = Math.max(...l.map(r => r.length)) + 4, H = l.length + 4, f = k => { const m = new Uint8Array(W * H); l.forEach((r, y) => [...r].forEach((c, x) => { if (k.includes(c)) m[(y + 2) * W + x + 2] = 1 })); return m }, body = f("#xfoeds"), inn = new Float32Array(W * H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (body[y * W + x]) { let d = 6; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (x + i < 0 || y + j < 0 || x + i >= W || y + j >= H || !body[(y + j) * W + x + i]) d = Math.min(d, Math.hypot(i, j)); inn[y * W + x] = d }
  let top = H, low = 0; for (let i = 0; i < body.length; i++) if (body[i]) { const y = i / W | 0; top = Math.min(top, y); low = Math.max(low, y) }
  return kept[name] = {name, w: W, h: H, body, line: f("xf"), hot: f("o"), fold: thing ? null : f("f"), eyes: thing ? null : f("e"), far: thing ? null : f("ds"), seam: thing ? null : f("s"), inn, top, low, at: (m, x, y) => x >= 0 && y >= 0 && x < W && y < H ? m[y * W + x] : 0}
}
// A part of a stone: {name, x0, x1, near: a finger is close, down: how far it's pushed in, blood: how full its sign is, blaze: how it burns under the finger, give: its neighbour was struck, moon: lightning behind him, ink: how much is written, off: there's nothing to be had}
export const STATE = {calm: {}, touched: {near: 1}, pressed: {near: 1, down: 1, blood: 1, blaze: 1}, on: {blood: 1, ink: 1}, off: {off: true}}
const NONE = {near: 0, down: 0, blood: 0, blaze: 0, give: 0, moon: 0, ink: 0, wet: 1}
// How the switch is broken: from the top down, so many dots beside its middle
const ZIG = [[0, 2], [4, -1], [9, 3], [15, -2], [20, 1], [27, -3], [40, -2]]
// A stone, w by h dots: {d: the dots, w and h with what lies round it, ox and oy: where its upper left corner lies in there, parts: with dy, how far each has moved}. word: there's room for one below the sign. slot: a hollow to write in. thick: how much of its front is seen from above
// Two parts are the two halves of one broken stone, and what's on in it bleeds
export function slab(w, h, parts, {seed = 1, word = true, base = 5.3, cx = null, slot = null, flow = 0, thick = 4, mend = false} = {}) {
  const X = 2, Y = 1, W = w + 8, d = new Uint32Array(W * (h + 8)), H = h - thick - 1, T = stone(w, H, 1000 + seed, {base, out: 1}), g = (a, b) => grain(a + seed * 13, b + seed * 7), two = parts.length > 1, band = word ? H - 8 : H
  const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < h + 8) d[y * W + x] = ink(c) }
  if (mend) for (let y = H - 14; y < H; y++) for (let x = 0; x < 8; x++) { const k = H - 1 - y; T[y * w + x] = x < (k < 1 ? 6 : k < 3 ? 5 : k < 5 ? 3 : k < 8 ? 2 : k < 11 ? 1 : 0) ? -1 : Math.max(T[y * w + x], T[y * w + 8]) }          // its lower left corner, worn down in steps
  const breaks = new Int16Array(H + 41); for (let y = 0, k = 0; y < breaks.length; y++) { while (k < ZIG.length - 2 && ZIG[k + 1][0] <= y) k++; const [a, b] = [ZIG[k], ZIG[k + 1]]; breaks[y] = two ? Math.round(parts[1].x0 + a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0])) : w + 9 }
  const br = y => breaks[clamp(y, 0, breaks.length - 1)], half = (x, y) => (x < br(y) ? 0 : 1), wide = y => soft(y * .3, seed + 2) > .4, gone = (x, y) => two && (x === br(y) || x === br(y) - 1 && wide(y)), there = (x, y) => x >= 0 && y >= 0 && x < w && y < H && T[y * w + x] >= 0
  parts = parts.map((p, i) => { const q = {...NONE, ...p, i}, S = q.S = sign(q.name); q.sx = Math.round((cx ?? (q.x0 + q.x1) / 2) - S.w / 2) + (two ? (i ? 1 : -2) : 0); q.sy = word ? Math.min(Math.round((band - (S.low + S.top + 1)) / 2) + (/^(roar|stoop)/.test(q.name) ? 0 : 1), band - 2 - S.low) : Math.round((H - (S.low + S.top + 1)) / 2); q.dy = Math.round(-q.near + q.down * 5 + q.give); return q })
  const inSlot = (x, y) => slot && x >= slot[0] + 1.4 * soft(y * .4, seed + 4) && y >= slot[1] + 1.3 * soft(x * .17, seed + 5) && x < slot[2] - 1.4 * soft(y * .5, seed + 6) && y < slot[3] - 1.2 * soft(x * .2, seed + 8) && x - slot[0] + (y - slot[1]) > 2 && slot[2] - x + (slot[3] - y) > 5 && slot[2] - x + (y - slot[1]) > 2
  // how high each dot stands, and what light it gets from that
  const high = new Float32Array(w * H).fill(-3), at = (x, y) => high[clamp(y, 0, H - 1) * w + clamp(x, 0, w - 1)]
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) { if (!there(x, y) || gone(x, y)) continue; const q = parts[half(x, y)], a = x - q.sx, b = y - q.sy, S = q.S; let t = 2 + (cloud(x * .05 + seed, y * .07) - .5) * .8; if (inSlot(x, y)) t = .4; if (S.at(S.body, a, b)) t = 2 - (q.off ? .9 : 2.2) + (S.at(S.line, a, b) ? -.8 : (q.off ? .3 : 1.5) * round((S.at(S.inn, a, b) - .4) / 2.6)); high[y * w + x] = t }
  const lightAt = (x, y) => { const gx = (at(x + 1, y) - at(x - 1, y)) * .55, gy = (at(x, y + 1) - at(x, y - 1)) * .55; return (-gx * LX - gy * LY + LZ) / Math.hypot(gx, gy, 1) }, shade = (x, y) => { const o = at(x, y); for (let s = 1; s < 5; s++) if (at(Math.round(x + LX * 1.15 * s), Math.round(y + LY * 1.15 * s)) > o + s * .85 + .15) return true; return false }
  for (let y = 0; y < h + 1; y++) for (let x = -1; x <= w; x++) set(x + X, y + Y, TONES[0])          // its place in the wall
  for (const q of parts) {
    const {S, sx, sy, dy, off, i} = q, mine = (x, y) => there(x, y) && !gone(x, y) && half(x, y) === i, from = Math.max(0, q.x0 - 6), to = Math.min(w, q.x1 + 6), front = Math.max(0, Math.min(thick + 1, thick - dy)), deep = mend ? 13 : 8
    // its front, in the stone's own colour. Pushed in there's nothing of it left, and below it is black
    for (let x = from; x < to; x++) { let y = H - 1; while (y > H - deep && !mine(x, y)) y--; if (y <= H - deep) continue; const chip = (cloud(x * .09 + seed, 4) - .5) * 1.6 - (off ? 1.4 : 0) + q.near * .7; for (let k = 1; k <= front + 1; k++) if (y + dy + k <= h) set(x + X, y + Y + dy + k, TONES[k > front ? 0 : Math.round(clamp(base - (k === front ? 2.3 : 1.35) + chip * .6, 1, 6))]) }
    // where the blood comes in: out of the break, or from below, like water in a well
    const far = Math.hypot(S.w, S.h * .5), way = (a, b) => (two ? Math.hypot(i ? a : S.w - 1 - a, (b - S.h * .45) * .6) / far : 1 - (b - 1) / (S.h - 1)) * .86 + .14 * soft(a * .4 + seed, b * .4), wet = (a, b) => q.blood > 0 && way(a, b) <= q.blood * 1.02
    for (let y = 0; y < H; y++) for (let x = from; x < to; x++) {
      if (!mine(x, y)) continue; const a = x - sx, b = y - sy, body = S.at(S.body, a, b), dot = lightAt(x, y), edge0 = S.eyes && body && (!S.at(S.body, a - 1, b) || !S.at(S.body, a, b - 1)), dk = S.eyes && body ? edge0 && S.at(S.inn, a + 1, b + 1) > 1.5 && shade(x, y) : shade(x, y); let c          // what's alive is shaded only along its edge, or its small shapes drown
      if (body) {
        const l = S.at(S.line, a, b), o = S.at(S.hot, a, b), r = S.at(S.inn, a, b)
        if (S.eyes && S.at(S.eyes, a, b)) c = off ? DEAD[3] : mix(mix("7a3b38", HEART[4], Math.max(q.near, q.moon)), HEART[5], q.blaze)          // at rest a dull ember. He looks at one as soon as one comes
        else if (S.eyes && S.at(S.fold, a, b)) c = off ? DEAD[1] : wet(a, b) ? "3a0c16" : "231a22"
        else if (!off && wet(a, b)) {
          const back = S.far && S.at(S.far, a, b), near = r < 1.5 && (!S.at(S.body, a, b - 1) || !S.at(S.body, a - 1, b)), edge = way(a, b) > q.blood * 1.02 - .07 && q.blood < .98; c = l ? "17040a" : edge ? BLOOD.shine : o ? "ffeee2" : dk && r < 1.5 ? BLOOD.deep : near ? BLOOD.near : r < 1.5 ? BLOOD.far : S.at(S.inn, a - 1, b - 1) < 1.5 && soft(a * .33 + seed, b * .33) > .34 ? BLOOD.shine : r < 2.4 ? BLOOD.up : BLOOD.body
          if (back && !l) c = near ? BLOOD.deep : r < 1.5 ? "d8283c" : "a01c30"; if (q.blaze > 0 && !l) c = mix(c, near || dk ? HEART[3] : r < 1.5 ? "ffffff" : HEART[5], q.blaze * .42)
        } else if (q.moon > 0 && o) c = mix("2f2a38", r > 2.4 ? "f4f1ff" : "b9b4d6", q.moon)
        else if (off) c = dk || l ? DEAD[0] : soft(x * .5 + seed, y * .5) > .55 ? DEAD[4] : DEAD[Math.round(clamp(2 + (dot - LZ) * 4, 0, 5))]
        else { const n = Math.round(l ? 0 : S.seam?.[b * S.w + a] ? 2 : S.eyes ? clamp((S.at(S.far, a, b) ? 2.5 : 4) + (dk ? -1.6 : S.at(S.body, a + 1, b) && S.at(S.body, a, b + 1) ? 0 : 1), 1, 5) : dk && !o ? 0 : clamp(3.1 + (dot - LZ) * 5 + (o ? 1.4 : 0) + (r > 2 ? .4 : 0), 1, 5)); c = S.eyes && o ? mix("c4b097", "fff3dc", q.near) : mix(BONE[n], NEAR[n], q.near) }
      } else {
        // the face is calm, its edges make it a stone
        let t = T[y * w + x] - (cloud(x * .06 + seed * 3, y * .1) > .66 ? 1 : 0) + clamp((dot - LZ) * 5, -2, 2.4) + q.near * .7 - (off ? 1.2 : 0) - q.down * .8; if (inSlot(x, y)) t = 2; if (dk) t = Math.min(t, 1); if (q.down > .5 && y < 3) t = Math.min(t, y < 2 ? 0 : 1)
        const up = S.at(S.body, a, b - 1) || S.at(S.body, a - 1, b), dn = S.at(S.body, a, b + 1) || S.at(S.body, a + 1, b); if (!off && up && !dn) t = Math.max(t, 6 + q.near); if (!off && q.down < .5 && !mine(x, y - 1) && !(two && gone(x - 1, y))) t = Math.max(t, 6.4 + q.near); else if (!off && !mine(x, y + 1) && !gone(x, y + 1)) t = Math.max(t, 6 + q.near)
        c = TONES[Math.round(clamp(t, 1, 8))]
        if (q.moon > 0 && !dk) { const v = x - sx - S.w * .62 - (y - sy) * .55, far = Math.max(0, y - sy) / 26; if (v > 0 && v < 15 && y < H - 1) c = mix(c, t > 5.6 ? "8d86ad" : "5b5575", q.moon * clamp(1.05 - far * .6) * (soft(x * .5, y * .4) > .2 ? 1 : .5)) }
        // blood in the cut lights its far edge, and what lies right below it. Never the near one
        if (!off && up && !dn && (wet(a, b - 1) || wet(a - 1, b))) c = q.blaze > .5 ? HEART[4] : "b02438"; else if (!off && !dn && (S.at(S.body, a, b - 2) || S.at(S.body, a - 1, b - 2)) && wet(a, b - 2)) c = q.blaze > .5 ? HEART[3] : soft(x * .5, y * .4 + seed) > .4 ? "4a0f1a" : "2c0b12"; else if (!off && q.blaze > .5 && !dn && S.at(S.body, a - 1, b - 3) && wet(a - 1, b - 3)) c = HEART[2]
      }
      set(x + X, y + Y + dy, c)
    }
    // the quill draws one stroke, thick where it begins, thin where it ends, on the floor of the hollow. There a drop stays: that's where one writes
    if (slot && q.ink > 0) {
      const x0 = slot[0] + 4, long = slot[2] - slot[0] - 14, y0 = slot[3] - 3, n = (long + 4) * q.ink, line = k => y0 + .4 - 2 * (k / long) ** 1.3; if (n > long && q.ink < 1) for (const [i, j] of n > long + 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]]) set(Math.round(x0 + n) + i - 1 + X, Math.round(line(long)) + j - 1 + Y + dy, j ? "ff7466" : "ffd9ca")
      for (let k = 0; k < Math.min(n, long); k++) { const v = k / long, fat = v < .06 ? 1.6 : v < .34 ? 3 : v < .66 ? 2 : 1, y = Math.round(line(k) - fat / 2); for (let b = 0; b < fat; b++) set(x0 + k + X, y + b + Y + dy, n < long && k > n - 2 ? "ffd9ca" : b === 0 && fat > 2 ? "ff7466" : b === fat - 1 && fat > 1 ? "7a0f20" : "d8283c") }
      if (q.ink >= 1) { const a = x0 + long + 2, b = Math.round(line(long)) - 2, on = q.wet > .5; for (const [i, j, c] of [[1, -1, "d8283c"], [0, 0, "f23a48"], [1, 0, "ff7466"], [2, 0, "d8283c"], [0, 1, "ff7466"], [1, 1, "ffd9ca"], [2, 1, "d8283c"], [0, 2, "d8283c"], [1, 2, "d8283c"], [2, 2, "7a0f20"], [1, 3, "7a0f20"]]) set(a + i + X, b + j + Y + dy, on ? c : j < 2 ? "2a060d" : "4a0f1a") }
    }
    if (off && !two) { let x = w * (.3 + .4 * g(1, 91)); for (let y = 0; y < H; y++) { for (const [e, c] of [[0, "030204"], [1, TONES[5]]]) if (there(Math.round(x) + e, y)) set(Math.round(x) + e + X, y + Y + dy, c); x += (g(y, 93) - .46) * 2.6 } }
  }
  // the break goes through the whole stone. Blood stands in it, unless everything is dead, and from there it runs into what's on
  if (two) {
    const dead = parts.every(q => q.off), blaze = Math.max(...parts.map(q => Math.max(q.blaze, q.near * .5 * (1 - q.blood))))
    for (let y = 1; y < H + 1; y++) { const x = br(clamp(y, 0, H - 1)); for (const e of [-1, 0]) { if (e && !wide(y)) continue; const m = soft(y * .22 + e - flow * 3, seed + 7); set(x + e + X, y + Y, dead ? "030204" : mix(m > .62 ? "dc3548" : m > .34 ? "a01c30" : "641020", HEART[m > .5 ? 5 : 4], clamp(blaze))) } if (y > 2 && y < H - 2 && g(3, y) > .6) set(x + 1 + X, y + Y, TONES[6]) }
    for (const q of parts) {
      const left = q.i === 0; if (q.blood <= 0 || q.off) continue; const S = q.S
      for (const [y0, n] of left ? [[.66, 0]] : [[.3, 0], [.58, 1]]) {
        let y = Math.min(band - 3, q.sy + Math.round(S.h * y0)), x = br(y) + (left ? -2 : 1), k = 0; const goal = left ? q.sx + S.w - 12 : q.sx + 12, all = Math.abs(goal - x)
        while (left ? x > goal : x < goal) { if (S.at(S.body, x - q.sx, y - q.sy) || k / all > q.blood * 5) break; set(x + X, y + Y + q.dy, mix(k % 7 === 3 ? "ff6a5e" : n ? "a01c30" : "c8243a", HEART[5], q.blaze * .7)); set(x + X, y + Y + q.dy + 1, "1c050a"); if (g(k, y + 50) > .7) { const s = q.sy + S.h * (y0 + .1) > y ? 1 : -1; if (y + s < band - 2) { y += s; set(x + X, y + Y + q.dy, "a01c30") } } x += left ? -1 : 1; k++ }
      }
    }
  }
  return {d, w: W, h: h + 8, ox: X, oy: Y, parts}
}
