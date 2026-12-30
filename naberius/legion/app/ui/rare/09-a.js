// The house of number nine: what lies one below the other, and how it goes by. Everything has its height in the house and stands somewhere in depth, and the eye goes down with him: so what is near goes by quickly and what is far slowly.
// It's worked out column by column into the rock's own layer, so whatever stands on his stone stands before it without being asked.
import {MAT as M, Sheet, cloud, grain, soft} from "../paint.js"
import {MATS, palette} from "../light.js"
import {boards} from "./09-b.js"
export const HOR = 100, LOW = 87, PAD = 12, W = 248, H = 216, CX = 124          // where the eye is on the picture; how far below it his stone lies
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), R = Math.round, rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5)
const wob = (x, k, s = 0) => (cloud(x * k + s, s * 3.7 + 1.3) - .5) * 2
// The floors. top, foot: from where to where there's air; deep: how far away its back wall is (1 is where he sits); below it comes stone, up to the next one
export const FLOORS = [{name: "cave", top: -190, foot: 0, back: .667}, {name: "kitchen", top: 46, foot: 262, back: .5}, {name: "sea", top: 300, foot: 1240, back: .05, water: 470}, {name: "nothing", top: 1290, foot: 3000, back: .05}]
export const DOOR = 3000          // there the stone begins that the door is in
const HOLE = 108, GATE = 100, CUT = 1.15          // the round hole he goes through; further to the front the house is cut open, and we see where
// Colours of its own that no lamp changes, and some that are lit: they use the rows of the ramp that belong to the fires nobody needs meanwhile
export const F0 = 192
const SETS = {void: "060509", deep: "070609 08080c 0b0b11 0f1017 14161f 1a1d28", water: "0a0a0f 0f1016 15171f 1e212b 2b2f3b 3d4350 565d6a", warm: "2a1712 4a261a 7a4026", paper: "3a322e 6e6058 b9a892 e8dcc4", black: "0c080c 1a1218 3a2c36 75626e"}
export const C = {}; const LIST = []; for (const k in SETS) C[k] = SETS[k].split(" ").map(h => { LIST.push(rgb(h)); return F0 + LIST.length - 1 })
const LIT = {hide: ["070609 0c0b10 13121a 1c1a24 292531 3f343b 6e4c40 a06e4e", "070609 09080d 0d0c12 13121a 191822 1f1e2a 262533 2e2d3d"], pale: ["0b090d 171318 251f25 3a3036 574850 7c6462 b08c74 dcb48e", "0b090d 141218 1f1c25 2c2935 3b3847 4b485a 5c596d 6e6b80"], iris: ["0a0807 17100c 281b14 3f2c20 58402d 75583d a07d56 cba676", "0a0808 14100f 211b19 302826 403633 524640 685a51 807063"], pot: ["060508 0a090d 100e14 191620 2a2129 543228 9a5a34 d89450", "060508 0a090d 0f0e14 171620 22202c 302e3c 42404f 565466"]}
for (const k in LIT) C[k] = F0 + LIST.length + Object.keys(LIT).indexOf(k)
export const ROWS = MATS * 8
export function ramp() {
  const d = new Uint8Array(8 * ROWS * 4); d.set(palette())
  for (let k = 0; k < MATS; k++) for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { const lit = k - LIST.length, own = lit >= 0 && Object.values(LIT)[lit], c = own ? rgb(own[j === 1 ? 1 : 0].split(" ")[i]) : LIST[k] || [255, 0, 255]; d.set([...c, 255], ((F0 + k + MATS * j) * 8 + i) * 4) }
  return d
}
export const word = (m, nx = 0, ny = 0, lift = 0) => (m | R(127.5 + 127 * clamp(nx, -1, 1)) << 8 | R(127.5 + 127 * clamp(ny, -1, 1)) << 16 | clamp(R(128 + lift * 16), 1, 255) << 24) >>> 0
export const words = s => (s.words ||= new Uint32Array(s.data.buffer, s.data.byteOffset, s.w * s.h))
const VOID = word(C.void[0])
export class House {
  // rock, mid, near: the cave's own layers as they are, w blocks wide
  constructor(w, layers) { this.w = w; this.was = layers; this.out = new Uint8Array(w * H * 4); this.px = new Uint32Array(this.out.buffer); this.from = new Int16Array(w * 4); this.to = new Int16Array(w * 4); this.things = [] }
  *makes() {
    const {w, was} = this, rock = this.rock = new Uint32Array(was.rock.buffer, was.rock.byteOffset, w * H); this.mid = new Uint32Array(was.mid.buffer, was.mid.byteOffset, w * H)
    // the stones right before us end with the picture; now one sees that they've an underside
    const low = this.near = new Uint32Array(w * (H + 26)); low.set(new Uint32Array(was.near.buffer, was.near.byteOffset, w * H)); for (let x = 0; x < w; x++) { let t = 0; while (t < 60 && low[(H - 1 - t) * w + x]) t++; if (t < 4) { for (let y = H - t; y < H; y++) low[y * w + x] = 0; continue } for (let y = 0, z = Math.min(26, t * .7 + 2 * wob(x, .3, 5)); y < z; y++) low[(H + y) * w + x] = word(M.rock, 0, .5, y > z - 2 ? -1.6 : -2.2 + .5 * (grain(x >> 2, y >> 2) - .5)) } yield
    // his stone, cut out of the floor: both steps of it
    const own = this.own = new Uint32Array(w * H), on = (x, y) => Math.hypot((x + .5 - CX) / HOLE, (y - 187) / 26.4) <= 1 || y > 187 && Math.hypot((x + .5 - CX) / HOLE, (y - 197) / 26.4) <= 1; for (let y = 150; y < H; y++) for (let x = -PAD; x < w - PAD; x++) if (on(x, y)) own[y * w + x + PAD] = rock[y * w + x + PAD]; yield
    const b = this.b = yield* boards(); this.stone = b.stone; yield
    // water, seen from above and from below, one row of ripples after the other: which step it has
    this.ripple = new Float32Array(256 * 128); for (let y = 0; y < 128; y++) { if (y % 32 === 0) yield; for (let x = 0; x < 256; x++) this.ripple[y * 256 + x] = 1.7 * (cloud(x * .06, y * .21) - .5) + .9 * (soft(x * .19 + 9, y * .7) - .5) }
  }
  // The columns: where each one meets the edge of the hole, the cut, or neither. kx: how far the eye has gone to the right
  columns(kx) {
    const {w} = this; if (this.kx === kx) return; this.kx = kx; const r = this.r = new Float32Array(w), u = this.u = new Int16Array(w), kind = this.kind = new Uint8Array(w)
    for (let i = 0; i < w; i++) { const x = i - PAD + .5 - CX, X = x / CUT + kx; if (Math.abs(X) > GATE) { r[i] = CUT; u[i] = R(X * CUT) + 400; kind[i] = 1; continue }
      if (Math.abs(x + kx) >= HOLE) { r[i] = clamp(x / (Math.sign(x) * GATE - kx), 1, CUT); u[i] = R(170 + 90 * (r[i] - 1)); kind[i] = 2; continue }
      let q = .8; for (let k = 0; k < 6; k++) q = 1 - .27 * Math.sqrt(Math.max(0, 1 - ((x / q + kx) / HOLE) ** 2)); r[i] = q; u[i] = R(Math.asin(clamp((x / q + kx) / HOLE, -1, 1)) * HOLE); kind[i] = 0 }
  }
  // One picture. e: how far the eye has come down, kx: to the right, n: the moment. Gives nothing, it's in out
  paint(e, kx, n, {px, py, v = 0}) {
    const {w, px: out, b} = this; this.columns(kx); const {r, u, kind} = this, eye = e - LOW; out.fill(VOID)
    for (const [f, F] of FLOORS.entries()) {
      const L = this.from, T = this.to; for (let i = 0; i < w; i++) { L[f * w + i] = clamp(R(HOR + (F.top - eye) * r[i]), 0, H); T[f * w + i] = clamp(R(HOR + (F.foot - eye) * r[i]), 0, H) }
      if (HOR + (F.foot - eye) * CUT < 0 && HOR + (F.foot - eye) * .7 < 0 || HOR + (F.top - eye) * .7 > H) { F.seen = false } else { F.seen = true; this[F.name](f, F, eye, kx, n) }
      // the stone below it, up to the next one
      const next = FLOORS[f + 1]; if (next) this.solid(F.foot, next.top, eye, b["band" + f]); else this.solid(F.foot, F.foot + 400, eye, b.end)
    }
    this.smears(v, n); this.platform(px, py)
  }
  // When it goes by too fast to be seen, all that's left of it are lines, and a fire that's gone in no time is no longer that bright
  smears(v, n) {
    const {w, px: out, r} = this, a = Math.abs(v); if (a < 12) return; const k = clamp((a - 12) / 20); for (let i = 0; i < w; i++) { const long = Math.max(1, R(a * r[i] * (.35 + .55 * k))), from = -R(long * grain(i >> 1, n)); if (long < 3) continue; for (let y = from; y < H; y += long) { const at = clamp(y + (long >> 1), 0, H - 1); let c = out[at * w + i]; if ((c & 255) === M.flame) c = (c & 0xffffff | Math.max(1, (c >>> 24) - R(38 * k)) << 24) >>> 0; for (let j = Math.max(0, y), z = Math.min(H, y + long); j < z; j++) out[j * w + i] = c } }
  }
  solid(a, z, eye, B) {
    const {w, px: out, r, u, kind} = this; if (HOR + (a - eye) * .7 > H || HOR + (z - eye) * CUT < 0) return; const wall = words(B.wall), face = words(B.face)
    for (let i = 0; i < w; i++) { const q = r[i], y0 = R(HOR + (a - eye) * q), y1 = Math.min(H, R(HOR + (z - eye) * q)), S = kind[i] === 1 ? face : wall, s = kind[i] === 1 ? B.face : B.wall, x = ((u[i] + 200) % s.w + s.w) % s.w; for (let y = Math.max(0, y0); y < y1; y++) { const v = Math.min(s.h - 1, Math.floor((y - y0) / q)); out[y * w + i] = S[v * s.w + x] } }
  }
  // The cave itself, floor 0: its wall goes up behind, its floor lies flat and gets narrower
  cave(f, F, eye, kx) {
    const {w, px: out, rock, r} = this, e = eye + LOW, up = R(e * F.back), side = R(kx * F.back), T = this.to
    // where the eye has gone further than the picture reaches, it's the same stone once more, turned over
    const turn = x => (x < w ? x : 2 * w - 1 - x); for (let i = 0; i < w; i++) { const end = T[f * w + i], first = clamp(158 - up, 0, H); for (let y = 0; y < Math.min(first, end); y++) out[y * w + i] = rock[(y + up) * w + turn(i + side)]
      for (let y = first; y < end; y++) { const d = Math.max(F.back, (y + .5 - HOR) / (0 - eye)), v = Math.max(158, R(HOR + LOW * d - .5)), x = turn(R(i + kx * d)); out[y * w + i] = v < H ? rock[v * w + x] : VOID } }
  }
  // Wall, floor and ceiling of a room, and the things that stand in it
  room(f, F, eye, kx, S, ground, above) {
    const {w, px: out, r} = this, wall = words(S), T = this.to, L = this.from, y0 = R(HOR + (F.top - eye) * F.back), y1 = y0 + R((F.foot - F.top) * F.back), side = R(kx * F.back)
    for (let i = 0; i < w; i++) { const a = L[f * w + i], z = T[f * w + i], x = i - PAD - CX + side + S.ox, xx = i - PAD + .5 - CX
      for (let y = a; y < z; y++) { let v; if (y < y0) { const d = (y + .5 - HOR) / (F.top - eye); v = above(xx / d + kx, 1 / d) } else if (y >= y1) { const d = (y + .5 - HOR) / (F.foot - eye); v = ground(xx / d + kx, 1 / d) } else v = x >= 0 && x < S.w ? wall[Math.min(S.h - 1, y - y0) * S.w + x] : VOID; out[y * w + i] = v || VOID } }
  }
  // A thing in room f. X, Y: where it stands in the house, d: how far away. It's cut off where the stone before it begins
  puts(f, s, X, Y, d, flip = false) {
    const {w, px: out, kx, eye} = this, D = words(s), x0 = R(CX + (X - kx) * d) + PAD - (flip ? s.w - s.ox : s.ox), y0 = R(HOR + (Y - eye) * d) - s.oy, L = this.from, T = this.to; if (y0 > H || y0 + s.h < 0) return
    for (let a = Math.max(0, -x0), end = Math.min(s.w, w - x0); a < end; a++) { const i = x0 + a, top = Math.max(L[f * w + i], y0), z = Math.min(T[f * w + i], y0 + s.h), c = flip ? s.w - 1 - a : a; for (let y = top; y < z; y++) { const v = D[(y - y0) * s.w + c]; if (v) out[y * w + i] = flip ? (v & 0xff00ff | (255 - (v >> 8 & 255)) << 8 | (v >>> 24) << 24) >>> 0 : v } }
  }
  at(X, Y, d) { return [CX + (X - this.kx) * d, HOR + (Y - this.eye) * d] }
  kitchen(f, F, eye, kx, n) {
    this.eye = eye; const {b} = this, flag = b.flags, tile = (X, z) => { const v = flag[(Math.floor(z * 60) & 63) * 256 + (Math.floor(X + 512) & 255)]; return v }; this.room(f, F, eye, kx, b.kitchen, tile, (X, z) => word(M.wood, 0, .5, (Math.floor(X + 512) % 46 < 9 ? .4 : -2.4) - 1.6 * (z - 1)))
    for (const t of this.things) if (t.f === f) this.puts(f, t.s, t.x, t.y, t.d, t.flip)
  }
  sea(f, F, eye, kx, n) {
    this.eye = eye; const {w, px: out, ripple} = this, S = F.water, over = eye < S, L = this.from, T = this.to, t = n * .35, dark = C.deep, wet = C.water
    for (let i = 0; i < w; i++) {
      const a = L[f * w + i], z = T[f * w + i], q = CUT, line = R(HOR + (S - eye) * q), x = i - PAD + .5 - CX
      for (let y = a; y < z; y++) {
        const b = BAY[(y & 3) * 4 + (i & 3)]; let v
        if (y < line && over) {          // over the water: it runs back to where one can't tell it from the dark
          if (y < HOR) { const d = (y + .5 - HOR) / (F.top - eye), l = 1.1 * d + (soft((x / d + kx) * .05, 1 / d * 2) - .5) * 1.6 * d; v = word(M.rock, 0, .7, -1.6 + l - .8 / Math.max(.2, d) * .3) }
          else { const d = (y + .5 - HOR) / (S - eye), X = x / d + kx, Z = 1 / d, g = ripple[(Math.floor(Z * 18 + t * .22) & 127) * 256 + (Math.floor(X * .8 + 600 + 3 * Math.sin(t * .1 + Z)) & 255)]; v = word(wet[clamp(Math.floor(1.6 + 2.6 * g + 1.5 * d + b * .8 + (d < .07 ? 1.5 : 0)), 0, 6)]) }
        } else if (y < line) {          // and from below: the same skin, and it still has a little of the light
          const d = (y + .5 - HOR) / (S - eye), X = x / d + kx, Z = 1 / d; if (d <= 0) v = word(dark[0]); else { const g = ripple[(Math.floor(Z * 18 - t * .2) & 127) * 256 + (Math.floor(X * .8 + 600) & 255)]; v = word(d > .34 ? wet[clamp(Math.floor(.7 + 3.4 * g / Math.max(1, d * .7) + 1.9 * (Math.min(d, .8) - .3) - .5 * clamp(d - 1.2) + b * .9), 0, 5)] : dark[clamp(Math.floor(5 * d + 2 * g + b), 0, 5)]) }
        } else { const h = clamp((eye + (y - HOR) / q - S) / 420); v = word(dark[clamp(Math.floor(3.6 * (1 - h) ** 2 + .7 * (soft(i * .04 + 3, (y + eye) * .012) - .5) + b * .9), 0, 5)]) }
        out[y * w + i] = v
      }
      if (line > a && line < z) { out[line * w + i] = word(wet[6]); if (line + 1 < z) out[(line + 1) * w + i] = word(wet[3]) }
    }
    for (const t of this.things) if (t.f === f) this.puts(f, t.s, t.x, t.y, t.d, t.flip)
  }
  nothing() {}
  // His stone. px, py: where it is in the picture, in blocks from where it was
  platform(dx, dy) { const {w, px: out, own} = this; for (let y = 150; y < H; y++) { const v = y + dy; if (v < 0 || v >= H) continue; for (let i = Math.max(0, -dx); i < Math.min(w, w - dx); i++) { const c = own[y * w + i]; if (c) out[v * w + i + dx] = c } } }
  // The arches further back, and the black stones right before us: each goes at its own pace, and one by one they're gone. The black ones stay at the edges of the picture until they're out of it
  aside(name, e, kx, d) { const S = this[name], {w} = this, o = this[name + "Out"] ||= new Uint32Array(w * H), up = R(e * d), side = d > 1 ? 0 : R(kx * d); o.fill(0); for (let y = 0, z = Math.min(H, S.length / w - up); y < z; y++) for (let i = 0; i < w; i++) { const x = i + side; o[y * w + i] = S[(y + up) * w + (x < w ? x : 2 * w - 1 - x)] } return new Uint8Array(o.buffer) }
}

