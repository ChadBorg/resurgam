// His spine hangs down the wall beside the names, and his ribs are the joints between them. One of its bones has parted, and in the hollow where the marrow was
// stands the candle. Whoever goes a name further pulls the whole spine along by one bone, like a chain: the bone with the candle first, then one after the other,
// up and down, and the last bit is a rattle. The names never move. Everything is reckoned in points, as on the wall, and at rest nothing is painted.
import {LIT, ROW, stones, TALL} from "./wall.js"
import {MAT, Sheet, smooth, grain, soft, cloud} from "./paint.js"
import {stone, abgr} from "./stone.js"
// The switches. on: false, and the wall is as it was. pulls: false, and the spine hangs there and stands still, whoever goes through the names
// sounds: whether one hears it, the owner's own switch in the settings. It's kept with the names as spells, in the page's own store
let heard = null; const reads = () => { try { return JSON.parse(localStorage.getItem("rattle")) !== false } catch { return true } }
export const SPINE = {on: true, pulls: true, get sounds() { return heard ??= reads() }, set sounds(v) { heard = !!v; try { localStorage.setItem("rattle", JSON.stringify(heard)) } catch { /* then until the app closes */ } }}
// The middle of the spine, where the candle's corner stands beside it, and where the stone behind the chosen name begins and how long it is
export const MIDDLE = 80, CANDLE = 77, STONE = 87, LONG = 186
// How the chain goes: one step, the end of the list, and the run while the stick is held. late: ms from one bone to the next, never more than last for the furthest. swing: how fast a bone swings, 62 is 100 ms to and fro. calm: how soon
// that's over. early: so many points before the candle is there the bones are. play: how far two bones can come apart or together, in points, and knock how hard they come off one another
// Only a step: past: how many points a bone swings past its place going down and going up, own: by how much no two are alike, longer: the further out the longer it goes on. The candle's own bone doesn't swing, it's held
export const PULL = {
  step: {late: 20, last: 120, swing: 62, calm: .22, early: 5, play: {apart: 8, close: 6}, knock: .4, past: {down: 2.8, up: 1.9}, own: .2, longer: .03, held: 150},
  jolt: {late: 10, last: 1e3, swing: 70, calm: .3, early: 4, play: {apart: 4, close: 2}, knock: .3},
  run: {late: 10, last: 1e3, swing: 30, calm: .8, early: 0, play: {apart: 4, close: 2}, knock: .3, for: 125}, most: 3, taut: 3}
const SPARE = 5, FAR = [186, 190, 184, 188, 252, 185, 296, 282, 236, 186], BAND = [54, 110], PACE = {comes: 70, goes: 240, opens: 90, shuts: 260, run: 220, glow: 700, press: 90}
const tones = l => Uint32Array.from(l.split(" ").map(abgr)), clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), ease = t => t * t * (3 - 2 * t), lum = c => (c & 255) * .3 + (c >> 8 & 255) * .59 + (c >> 16 & 255) * .11
// The wall and what lies in shadow, the bone round the candle, the other bones, bone in the light of each device, the stone behind the chosen name
const ROCK = tones("040306 09070b 0f0d12 17141b"), DRY = tones("060508 0c0a0e 171318 26202a 3b3238 57494b 7c6a66"), HIS = tones("060508 0f0d12 17141b 211e28 292330 595168 706784"), COLD = tones("040306 070509 09070b 0f0d12 17141b 211e28 2f2a38 463e50 625872"), DUST = tones("211e28 3d3644 554b5e")
const LITBONE = {box: tones("0c0a0e 2a181c 4d2526 7d4038 b4735a e6b48c"), go: tones("0c0a0e 1a2030 27395c 44608c 7f9cc0 c8dcec"), thor: tones("0c0a0e 16251f 24483a 3f7a60 7ab498 c8ecd8"), "": tones("0c0a0e 2a1e1c 4d352a 7d5a40 b48a60 e6c890")}, INK = Object.fromEntries(Object.entries(LIT).map(([k, v]) => [k, tones(["09070b", ...v].join(" "))]))

// --- what's hewn
// A piece of the relief: how high every point of it stands. draw gets lay(paint, how): up: how high it stands, round: how many points from its edge it goes on rising, base: how far in front it lies. top, end: the page itself, that far up and down there's something to see: above it breaks off, below it goes on
function hewn(x0, y0, w, h, [top, end], draw) {
  const high = new Float32Array(w * h), there = new Uint8Array(w * h); draw((paint, {up, round, fine, base = 0}) => {
    const s = new Sheet(w, h, -x0, -y0), d = new Float32Array(w * h); paint(s); for (let i = 0; i < d.length; i++) { const y = y0 + (i / w | 0); d[i] = y < top ? 0 : y >= end || s.data[i * 4 + 3] ? 1e6 : 0 }
    for (let y = 1; y < h; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41)
    for (let y = h - 2; y >= 0; y--) for (let x = w - 2, i = y * w + x; x > 0; x--, i--) if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41)
    for (let i = 0; i < d.length; i++) if (d[i] && y0 + (i / w | 0) < end) { const q = Math.min(1, d[i] / round); there[i] = 1; high[i] = base + up * Math.sqrt(1 - (1 - q) ** 2) + fine * (s.data[i * 4 + 3] - 128) / 16 }
  }); return {x: x0, y: y0, w, h, high, there}
}
// The rib at the joint of row k, d: to the right 1 or the left -1. y0 is that joint's own height, everything here is measured from it
function rib(k, d, page) {
  const long = d > 0 ? FAR[k + 1] ?? 180 : 60 + 12 * grain(k + 3, 2), seed = k * 3 + d + 9, thick = d > 0 ? 4.6 : 3.8, p = []
  for (let i = 0; i <= 26; i++) { const t = i / 26; p.push([MIDDLE + d * (5 + long * t), 1 + (d > 0 ? .6 : 0) - 1.8 * Math.sin(Math.min(1, t * 1.6) * Math.PI) + (t > .86 ? 120 * (t - .86) ** 2 : 0) + .7 * (soft(i * .3, seed) - .5)]) }
  const way = smooth(p, 3, false), w = way.map((_, n) => { const i = n / way.length; return thick * (i < .24 ? 1.02 + .34 * Math.sin(i / .24 * Math.PI / 2) : i < .8 ? 1.36 - .8 * ((i - .24) / .56) ** .8 : .56 + .5 * Math.sin((i - .8) / .2 * Math.PI)) }), x0 = Math.floor(Math.min(p[0][0], p[26][0])) - 6
  return {...hewn(x0, -12, Math.ceil(long) + 18, 26, page, lay => lay(s => s.line(way, w, MAT.bone), {up: 2.8, round: 3, fine: .4})), k, d}
}
// A vertebra a row: a body like a spool, two wings where the ribs begin, and the thorn over the one below. Two pieces to a row, like beads, and it's black between them.
// open: the arch has parted, and the candle stands in the hollow
function bone(k, open, page = [-99, 99]) {
  return hewn(MIDDLE - 20, -12, 41, 40, page, lay => {
    const one = (p, base, up = 4.5, round = 4) => lay(s => s.poly(smooth(p.map(([a, b]) => [MIDDLE + a, 1 + b]), 3), MAT.bone, {flat: true}), {up, round, fine: .5, base}), j = i => (grain(k * 3 + i, 9) - .5) * 1.2
    if (open) { const p = [], w = []; for (let i = 0; i <= 28; i++) { const a = -Math.PI / 2 + i / 28 * 2 * Math.PI, j = grain(i, k * 7 + 3) - .5, b = i / 28 * 2 * Math.PI; p.push([MIDDLE + .8 + (7.6 + .9 * Math.sin(a * 3 + k) + j * .9) * Math.cos(a), 1 + 9.6 + (8.4 + .8 * Math.cos(a * 2 + k * 2)) * Math.sin(a) + j * .8]); w.push(2.6 + 1.8 * Math.abs(Math.cos(b)) ** 2 + .9 * (grain(i >> 1, k * 5 + 1) - .5) + (Math.sin(b) < -.4 ? .5 : 0)) } lay(s => s.line(p, w, MAT.bone), {up: 3.4, round: 3, fine: .5, base: 1}) }
    else { one([[-5.2, 3], [5.2, 3], [6, 5 + j(1)], [4, 7], [4.8, 8.8], [-4.8, 8.8], [-4, 7], [-6, 5 + j(2)]], .5); one([[-4.6, 11], [4.6, 11], [6.4 + j(3), 10.2], [7 + j(4), 12.2], [5.2, 13.8], [3.8, 15.6], [5.2, 18.6], [-5.2, 18.6], [-3.8, 15.6], [-5.2, 13.8], [-7 + j(5), 12.2], [-6.4 + j(6), 10.2]], .5) }
    for (const d of [-1, 1]) one([[d * 2.4, -3.4], [d * 6.6, -5.8], [d * 11, -5], [d * 13, -1.6], [d * 10.6, 1.2], [d * 7, 1.6], [d * 5, open ? 2.4 : 4], [d * 2.4, open ? 1.6 : 4]], 2, 4, 3.4)
    one(open ? [[-2.8, -2], [0, -4.6], [2.8, -2], [1.8, 0], [0, 1.4], [-1.8, 0]] : [[-2.6, -2], [0, -4.6], [2.6, -2], [2, 3], [0, 7.4], [-2, 3]], 5, 3.6, 2.6); if (!open) one([[-2.2, 11.4], [0, 9.8], [2.2, 11.4], [1.6, 15], [0, 18.2], [-1.6, 15]], 5, 3.4, 2.4)
  })
}
// The stone behind the chosen name comes forward out of the wall. Which tone every point of it has, and 1 more: 0 is nothing. how far: 0 to 1, in quarters
const kept = new Map()
export function plate(k, far, w = LONG) {
  const id = k + far * 100 + w * 1e4, was = kept.get(id); if (was) return was; const h = 21, H = 18, seed = 9 + k, near = .55 * far, base = 2.4 + 1.4 * far, T = stone(w, H, 1000 + seed, {base, out: 1}), P = {w: w + 8, h: h + 8, d: new Uint8Array((w + 8) * (h + 8))}, set = (x, y, t) => { P.d[(y + 1) * P.w + x + 2] = Math.round(clamp(t, 0, 8)) + 1 }
  const there = (x, y) => x >= 0 && y >= 0 && x < w && y < H && T[y * w + x] >= 0, high = new Float32Array(w * H).fill(-3), at = (x, y) => high[clamp(y, 0, H - 1) * w + clamp(x, 0, w - 1)]; for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) if (there(x, y)) high[y * w + x] = 2 + (cloud(x * .05 + seed, y * .07) - .5) * .8
  const light = (x, y) => { const gx = (at(x + 1, y) - at(x - 1, y)) * .55, gy = (at(x, y + 1) - at(x, y - 1)) * .55; return (gx * .52 + gy * .7 + .49) / Math.hypot(gx, gy, 1) }, shade = (x, y) => { const o = at(x, y); for (let s = 1; s < 5; s++) if (at(Math.round(x - .598 * s), Math.round(y - .805 * s)) > o + s * .85 + .15) return true; return false }
  const up = Math.round(-near), front = 2 - up; for (let y = 0; y <= h; y++) for (let x = -1; x <= w; x++) set(x, y, 0)
  for (let x = 0; x < w; x++) { let y = H - 1; while (y > H - 8 && !there(x, y)) y--; if (y > H - 8) for (let n = 1; n <= front + 1; n++) if (y + up + n <= h) set(x, y + up + n, n > front ? 0 : clamp(base - (n === front ? 2.3 : 1.35) + ((cloud(x * .09 + seed, 4) - .5) * 1.6 + near * .7) * .6, 1, 6)) }
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) if (there(x, y)) { let t = T[y * w + x] - (cloud(x * .06 + seed * 3, y * .1) > .66 ? 1 : 0) + clamp((light(x, y) - .49) * 5, -2, 2.4) + near * .7; if (shade(x, y)) t = Math.min(t, 1); if (!there(x, y - 1)) t = Math.max(t, 5.2 + near - (soft(x * .09 + seed, 5) < .42 ? 1.6 : 0)); else if (!there(x, y + 1)) t = Math.max(t, 4.8 + near - (soft(x * .11 + seed, 25) < .5 ? 2 : 0)); set(x, y + up, clamp(t, 1, 8)) }
  kept.set(id, P); return P
}

// --- how it hangs
// The chain by itself, without a picture. Every bone knows where it will hang, its place, and off says how far it still is from there. The candle's bone goes first, and each
// of the others does what the one before it did, a little later, and swings a little further than it should
export class Chain {
  constructor(n) { this.n = n; this.size = n + 2 + 2 * SPARE; this.off = new Float32Array(this.size); this.fast = new Float32Array(this.size); this.root = new Float32Array(n + 1); this.shake = new Float32Array(n + 1); this.came = new Uint8Array(this.size); this.own = Float32Array.from({length: this.size}, (_, i) => PULL.step.own * ((i & 1 ? 1 : -1) * .6 + (grain(i, 5) - .5) * .8));          // no bone swings in step with the next
    this.was = []; this.t = 0; this.scale = 1; this.way = 1; this.taut = 0; this.still = true; this.runs = -1 }
  at(k) { return this.off[k + 1 + SPARE] }
  // Every bone one can see hangs where it should and hardly moves
  get calms() { for (let k = -1; k <= this.n; k++) if (Math.abs(this.at(k)) >= .5 || Math.abs(this.fast[k + 1 + SPARE]) > 30) return false; return true }
  rests() { this.off.fill(0); this.fast.fill(0); this.root.fill(0); this.shake.fill(0); this.was = []; this.scale = 1; this.taut = 0; this.still = true; this.runs = -1 }
  // The candle wants to go rows further. left: how far it and the names still have to go for that, in points. Every bone gets the place of the one before it. A long way is a pull of a few bones, and while the stick is held it's always one: any faster and to the eye it would run the other way
  pulls(rows, left, running) {
    if (!rows) return; const d = Math.sign(rows), much = Math.abs(rows), n = d * (running ? 1 : Math.min(much, PULL.most)), before = this.was.length ? this.was[this.was.length - 1][1] : 0, {off, fast, size} = this, o = off.slice(), f = fast.slice()
    for (let i = 0; i < size; i++) { const j = clamp(i - n, 0, size - 1); off[i] = o[j] - n * ROW; fast[i] = f[j] } for (const w of this.was) w[1] -= n * ROW; if (!this.was.length) this.was.push([this.t, -n * ROW])
    this.scale = left ? Math.min(1, Math.abs((before - n * ROW) / left)) : 1; this.way = d; this.hard = this.still = false; this.came.fill(0); if (running) this.runs = this.t + PULL.run.for
  }
  // A bit of time. row: where the candle stands, left: how far it still has to go, from 0 it's there
  goes(ms, row, left) {
    if (this.still && !this.taut) return false; const {off, fast, n, size, was} = this, first = was.length ? was[was.length - 1][1] : 0, last = -left * this.scale, t0 = this.t, steps = Math.max(1, Math.ceil(ms / 2)), dt = ms / steps / 1000, mid = row + 1 + SPARE, then = t => { let i = was.length - 1; while (i > 0 && was[i][0] > t) i--; const a = was[i], b = was[i + 1]; return !b || t <= a[0] ? a[1] : a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]) }
    const runs = t0 < this.runs, how = runs ? PULL.run : this.hard ? PULL.jolt : PULL.step, step = how === PULL.step, {play, early} = how, soon = v => { const a = Math.abs(v); return a >= ROW ? v : Math.sign(v) * Math.max(0, a - early * (1 - a / ROW)) }; let most = 0
    for (let s = 1; s <= steps; s++) {
      this.t = t0 + ms * s / steps; was.push([this.t, first + (last - first) * s / steps])
      for (let i = 0; i < size; i++) {
        const m = Math.abs(i - mid), held = step && !m, own = step ? this.own[i] : 0, e = then(this.t - Math.min(m * how.late, how.last)), goal = (held ? e : soon(e)) + this.taut * Math.min(m, PULL.taut), swing = held ? how.held : how.swing * (1 + own), calm = held ? 1 : step ? how.calm * (1 - how.longer * m) : how.calm
        fast[i] += swing * (swing * (goal - off[i]) - 2 * calm * fast[i]) * dt; off[i] += fast[i] * dt
        // it's there, and it's caught like a link at the end of its play: from here on it swings by itself, so and so far past its place, less if the one before it has already dragged it further
        if (step && !this.came[i] && !goal && off[i] * this.way > -.5) { this.came[i] = 1; if (m) fast[i] = this.way * 1.35 * swing * Math.sqrt(Math.max(0, ((this.way > 0 ? how.past.down : how.past.up) * (1 - own / 2)) ** 2 - Math.max(0, off[i] * this.way) ** 2)) }
      }
      // two bones can't get further apart than their sinews let them, nor into one another: the one nearer to the candle takes the next along
      for (const d of [-1, 1]) for (let i = mid + d; i >= 0 && i < size; i += d) { if (step && this.came[i] && (this.came[i - d] || i - d === mid)) continue; const gap = (off[i] - off[i - d]) * d, over = gap > play.apart ? gap - play.apart : gap < -play.close ? gap + play.close : 0; if (over) { off[i] -= over * d; if ((fast[i] - fast[i - d]) * d * over > 0) fast[i] = fast[i - d] - how.knock * (fast[i] - fast[i - d]) } }
      // the ribs hold on to the wall. Only their roots are dragged along a little by what runs past them, and tremble when it lets go
      for (let k = 0; k <= n; k++) { const v = fast[k + SPARE + 1], y = off[k + SPARE + 1]; this.shake[k] += (15e3 * (.006 * v * (.7 + .5 * Math.sin(y / ROW * 2 * Math.PI)) - this.root[k]) - (Math.abs(v) < 25 && Math.abs(y) < .5 ? 200 : 50) * this.shake[k]) * dt; this.root[k] = clamp(this.root[k] + this.shake[k] * dt, -1.4, 1.4) }
    }
    while (was.length > 2 && was[1][0] < this.t - Math.max(PULL.step.last, size * PULL.run.late)) was.shift()
    for (let i = 0; i < size; i++) most = Math.max(most, Math.abs(off[i] - this.taut * Math.min(Math.abs(i - mid), PULL.taut)), Math.abs(fast[i]) / 40); for (let k = 0; k <= n; k++) most = Math.max(most, Math.abs(this.root[k]), Math.abs(this.shake[k]) / 60)
    if (!left && most < .45 && was[0][1] === 0) { if (!this.taut) this.rests(); return false } return true
  }
}

// --- the picture
export class Spine {
  constructor(main) {
    this.main = main; this.wall = main.wall; this.wall.spine = this; this.here = false; this.painted = 0; this.t = performance.now(); this.lift = []; this.gap = []; this.row = -1; this.runs = this.opened = -1e9; this.dust = []; this.less = matchMedia?.("(prefers-reduced-motion: reduce)")
    new MutationObserver(() => { this.calmed = false; this.wakes() }).observe(main.side, {childList: true, subtree: true, characterData: true})
  }
  // The page has another size, or shows something else. Where there are pictures abreast, and on narrow screens, the wall is as it always was
  lays() {
    const G = this.main.geo, w = this.wall, on = SPINE.on && !!G.side && !this.main.page?.wall && w.w > 300; this.main.top.classList.toggle("spine", on); const was = this.here; this.here = on; if (!on) return; const key = [w.w, w.h, G.n, G.head].join(); if (was && this.key === key) return
    if (this.key !== key) { this.key = key; const n = w.w * w.h; this.chain = new Chain(G.n); this.high = new Float32Array(n); this.there = new Uint8Array(n); this.tag = new Uint8Array(n); this.nx = new Float32Array(n); this.ny = new Float32Array(n); this.near = new Uint8Array(n); this.raw = new Uint32Array(n); this.calm = new Float32Array(n); this.hewn = null } this.fresh = true; this.calmed = false
  }
  // Nothing of it moves: so it's switched, or Android has its animations off
  get stands() { return !SPINE.pulls || !!this.less?.matches }
  joint(k) { return this.main.geo.head + k * ROW - 1 }
  hew() { const n = this.main.geo.n; this.ribs = []; this.shut = []; this.hung = []; this.open = []; for (let k = -1; k <= n; k++) { const page = [-this.joint(k), this.wall.h - this.joint(k)]; if (k < n) this.ribs.push(rib(k, 1, page), rib(k, -1, page)); const b = bone(k, false); this.shut.push(b); this.hung.push(page[0] > -12 || page[1] < 28 ? bone(k, false, page) : b) } this.hewn = true }
  // The bone with the candle is hewn when a candle stands in it for the first time
  parted(k) { return this.open[k] ||= bone(k, true, [-this.joint(k), this.wall.h - this.joint(k)]) }
  // Where words stand the bones keep back: nothing there gets lighter than words can bear. The names count where they'll stand when the list has arrived
  quiet() {
    this.calmed = true; const {calm, main} = this, {w, h} = this.wall, u = main.u, o = this.wall.c.getBoundingClientRect(), way = (main.list.scroll - main.list.goal) * u; calm.fill(0); const range = this.range ||= document.createRange()
    const around = (e, dy) => { range.selectNodeContents(e); const r = range.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.height > 60) return; const x0 = (r.left - o.left) / u, x1 = (r.right - o.left) / u, y0 = (r.top - o.top + dy) / u, y1 = (r.bottom - o.top + dy) / u; for (let y = Math.max(0, y0 - 6 | 0); y < Math.min(h, y1 + 6); y++) for (let x = Math.max(0, x0 - 8 | 0); x < Math.min(w, x1 + 8); x++) { const d = Math.max(x0 - x, x - x1, y0 - y, y - y1, 0), i = y * w + x, v = 1 - d / 7; if (v > calm[i]) calm[i] = v } }
    for (const e of main.side.querySelectorAll("b, p, h2, small, div")) if (!e.children.length || e.matches("#side p, #side h2")) around(e, 0); for (const e of main.list.box.querySelectorAll(".name, b, .end")) around(e, way)
  }
  // --- what moves
  wakes() { if (this.here && !this.going) { this.going = true; requestAnimationFrame(() => this.loops()) } }
  loops() { this.going = false; if (!this.here) return; if (this.main.going) return this.wakes(); this.draws() }          // while the candle is on its way it calls for every picture itself
  // Told by the page: a button wanted to go on where there's nothing more. held: it's still down
  ends(way) { if (!this.here || this.stands) return; const c = this.chain; if (c.taut === way) return; c.taut = way; c.way = way; c.hard = true; c.still = false; if (!c.was.length) c.was.push([c.t, 0]); for (let i = 0; i < c.size; i++) c.fast[i] += way * 110; this.crumbs(way, performance.now()); this.knock(1.15); this.wakes() }
  loose() { const c = this.chain; if (!c?.taut) return; c.taut = 0; c.still = false; this.wakes() }
  crumbs(way, t) { const y = this.joint(Math.max(0, this.row)); for (let i = 0; i < 7; i++) { const r = k => grain(++this.count || (this.count = 1), k); this.dust.push({x: MIDDLE - 12 + 24 * r(1), y: y + (way > 0 ? -4 : 16) - 30 * r(7), vx: (r(2) - .5) * 14, vy: 4 + 14 * r(3), t: t + 60 * r(4), long: 200 + 170 * r(5), c: r(6)}) } }
  // Bone on bone, below in the cave: that's where the sounds are
  knock(loud) { if (SPINE.sounds) Shell.tell?.({bone: Math.round(loud * 100) / 100}) }
  moves(t) {
    const {main, chain} = this, G = main.geo, dt = this.busy ? clamp(t - this.t, 0, 60) : 8, spot = main.spot(), L = main.list, list = main.zone !== "rail", less = this.stands; this.t = t; let busy = false
    const row = list && spot ? Math.round((spot[1] + 3 - G.head) / ROW) : -1, i = list && spot && main.page.count() ? L.i : -1
    if (main.page !== this.page || this.fresh) { if (this.page && main.pages.length > this.deep && !this.fresh) this.opened = t; this.page = main.page; this.deep = main.pages.length; this.i = i; this.flies = true; this.calmed = false; chain.rests(); this.lift.fill(0); this.row = row; this.runs = this.fresh || less ? -1e9 : t; if (this.fresh) { this.fresh = false; for (let k = 0; k < G.n; k++) this.lift[k] = k === row ? 1 : 0; this.gap = [...Array(G.n + 3)].map((_, k) => gapped(k - 1, row)) } }
    if (row !== this.row) { this.row = row; this.runs = less ? -1e9 : t; this.calmed = false }
    // from the rail and back the candle flies: then nobody pulls
    if (this.list !== list) { this.list = list; this.flies = true; chain.rests() } const [x, y] = main.pos || spot || [0, 0], away = i * ROW - (y + 3 - G.head + L.scroll), left = this.flies || i < 0 || Math.abs(away) < .5 ? 0 : away; if (this.flies && !main.going) this.flies = false
    if (i !== this.i) { const by = i - this.i, was = this.i; this.i = i; this.calmed = false; if (was >= 0 && i >= 0 && !less && !this.flies) { const quick = t - (this.stepped ?? -1e9) < 150; this.stepped = t; chain.taut = 0; chain.pulls(by, away, quick); const loud = (quick ? .4 + .1 * (i & 1) : 1) * (by > 0 ? 1 : .8); this.knock(loud); this.rattles = quick ? 0 : loud * .32 } else chain.rests() }
    if (less) chain.rests(); else if (chain.goes(dt, Math.max(0, row), left)) busy = true; if (this.rattles && !left && chain.calms) { if (!chain.hard && !less) this.knock(this.rattles); this.rattles = 0 }          // the last bone comes to rest, and one hears that too, much softer
    this.ring = row < 0 ? null : this.flies || less ? this.joint(row) : Math.round(y) + 2
    const to = (v, goal, by) => (less ? goal : v < goal ? Math.min(goal, v + by) : Math.max(goal, v - by)); for (let k = 0; k < G.n; k++) { const a = this.lift[k] || 0, b = to(a, k === row ? 1 : 0, dt / (k === row ? PACE.comes : PACE.goes)); if (a !== b) busy = true; this.lift[k] = b }
    for (let k = 0; k < this.gap.length; k++) { const goal = gapped(k - 1, row), v = this.gap[k], b = to(v, goal, 2 * dt / (Math.abs(goal) > Math.abs(v) ? PACE.opens : PACE.shuts)); if (b !== v) busy = true; this.gap[k] = b }
    const p = less ? 1e9 : t - this.opened; this.press = p < PACE.press ? 1 : Math.max(0, 1 - (p - PACE.press) / 160); if (p < 260 || !less && t - this.runs < PACE.glow) busy = true
    if (this.dust.length) { this.dust = this.dust.filter(d => t - d.t < d.long); busy = true } return busy
  }
  // --- from the pieces to a picture
  draws() { this.busy = this.moves(performance.now()); this.paint(); if (this.busy) this.wakes() }
  // One piece laid into the relief, from column a to b. bend(x): how far it's moved there
  lay(p, dy, tag, a, b, bend) {
    const {w: W, h: H} = this.wall, {high, there, tag: tags} = this, {w, h} = p; for (let x = Math.max(0, a - p.x), end = Math.min(w, b - p.x); x < end; x++) { const X = x + p.x, y0 = p.y + dy + (bend ? Math.round(bend(X)) : 0); for (let y = Math.max(0, -y0), low = Math.min(h, H - y0); y < low; y++) { const i = y * w + x; if (!p.there[i]) continue; const o = (y + y0) * W + X; there[o] = 1; high[o] = p.high[i]; tags[o] = tag } }
  }
  // The relief between the columns a and b: the ribs first, then the bones over them from the top down
  composes(a, b) {
    if (!this.hewn) this.hew(); const {w, h} = this.wall, {high, there, tag, nx, ny, near, chain, row} = this, n = this.main.geo.n
    for (let y = 0; y < h; y++) { const i = y * w; high.fill(0, i + a, i + b); there.fill(0, i + a, i + b); tag.fill(0, i + a, i + b) }
    for (const p of this.ribs) { const g = this.gap[p.k + 1] || 0, r = dragged(chain.root[Math.max(0, p.k)] || 0), side = p.d > 0 ? 34 : 26; this.lay(p, this.joint(p.k), p.k + 2, a, b, g || r ? x => { const far = Math.abs(x - MIDDLE); return g * ease(clamp((far - 5) / side)) * (p.d > 0 ? 1 - .35 * clamp((x - 150) / 110) : 1) + (far < 27 ? r * ease(clamp((27 - far) / 12)) : 0) } : null) }
    // what runs through the candle's bone passes behind it, and nothing of that is seen in the hollow
    const ring = row < 0 ? null : this.ring, under = [], over = []; let passes = false; for (let k = -1 - SPARE; k <= n + SPARE; k++) { const y = this.joint(k) + Math.round(chain.at(k)), far = ring === null ? 99 : y - ring; if (y < -30 || y > h + 12 || Math.abs(far) < 2) continue; if (Math.abs(far) < 18) passes = true; (far < 18 ? under : over).push([(y === this.joint(k) ? this.hung : this.shut)[(k + 1 + 2 * (n + 2)) % (n + 2)], y]) }
    for (const [p, y] of under) this.lay(p, y, 90, a, b); if (passes) for (let y = Math.max(0, ring + 1); y < Math.min(h, ring + 21); y++) for (let x = Math.max(a, 72); x < Math.min(b, 90); x++) if (((x - 80.8) / 8) ** 2 + ((y - ring - 10.6) / 9) ** 2 < 1) { const i = y * w + x; there[i] = high[i] = tag[i] = 0 }
    if (ring !== null) this.lay(this.parted(row), ring, 90, a, b); for (const [p, y] of over) this.lay(p, y, 90, a, b)
    for (let y = 0; y < h; y++) for (let x = Math.max(0, a - 1), i = y * w + x, end = Math.min(w, b + 1); x < end; x++, i++) if (there[i]) {
      const l = x ? -1 : 0, r = x < w - 1 ? 1 : 0, u = y ? -w : 0, d = y < h - 1 ? w : 0, gx = (high[i + u + r] - high[i + u + l] + 2 * (high[i + r] - high[i + l]) + high[i + d + r] - high[i + d + l]) / 8, gy = (high[i + d + l] - high[i + u + l] + 2 * (high[i + d] - high[i + u]) + high[i + d + r] - high[i + u + r]) / 8, q = Math.hypot(gx, gy, 1); nx[i] = -gx / q; ny[i] = -gy / q }
    // how far it is to the next bone, up to 16, for the shadows
    const a1 = Math.max(0, a - 16), b1 = Math.min(w, b + 16); for (let y = 0; y < h; y++) for (let x = a1, i = y * w + x; x < b1; x++, i++) near[i] = there[i] ? 0 : 1 + Math.min(15, x ? near[i - 1] : 15, y ? near[i - w] : 15, y && x ? near[i - w - 1] : 15, y && x < w - 1 ? near[i - w + 1] : 15)
    for (let y = h - 1; y >= 0; y--) for (let x = b1 - 1, i = y * w + x; x >= a1; x--, i--) if (near[i]) near[i] = Math.min(near[i], 1 + Math.min(x < w - 1 ? near[i + 1] : 15, y < h - 1 ? near[i + w] : 15, y < h - 1 && x < w - 1 ? near[i + w + 1] : 15, y < h - 1 && x ? near[i + w - 1] : 15))
  }
  // Only what has changed since the last time: everything when the light has moved, else the spine's own column, and the two ribs along which the light runs
  paint() {
    const {wall, main, chain, row} = this, {w, h} = wall, l = wall.lamps[0], G = main.geo; if (!this.calmed) { this.quiet(); this.lightKey = "" } let all = !this.hewn, column = this.dust.length > 0
    const gaps = this.gap.join(), hangs = [this.ring, row, ...chain.off.map(Math.round), ...chain.root.map(dragged)].join(); if (gaps !== this.gapKey || all) { this.gapKey = gaps; this.hangKey = hangs; this.composes(0, w); all = true } else if (hangs !== this.hangKey) { this.hangKey = hangs; this.composes(...BAND); column = true }
    const plates = []; for (let k = 0; k < G.n; k++) { const far = Math.round((this.lift[k] || 0) * 4) / 4; if (far) plates.push([k, far, this.joint(k) + 1 + (far < .5 ? 1 : 0) + (k === row && this.press > .3 ? 1 : 0)]) }
    const light = [l ? [l.x, l.y, l.low, l.head].join() : "", wall.wave, wall.head, wall.scroll, wall.run ? this.t : 0, row, plates.join()].join("|"); if (light !== this.lightKey) { this.lightKey = light; all = true }
    const age = this.t - this.runs, runs = row >= 0 && l && (age < PACE.glow || this.ran); this.ran = age < PACE.glow; this.plates = plates; const boxes = all ? [[0, w, 0, h]] : [...column || this.dusty ? [[BAND[0] - 16, BAND[1] + 16, 0, h]] : [], ...runs && (age < PACE.run || !this.ran || this.t - (this.shone || 0) > 30) ? [[84, w, Math.max(0, this.joint(row) - 12), Math.min(h, this.joint(row + 1) + 14)]] : []]; if (!boxes.length) return; if (runs) this.shone = this.t; this.dusty = this.dust.length > 0
    for (const b of boxes) this.shades(...b); for (const [a, b, c, d] of boxes) { this.finishes(a, b, c, d); wall.g.putImageData(wall.out, 0, 0, a, c, b - a, d - c) } this.painted++
  }
  // What light does to the wall and to the bones, into raw
  shades(x0, x1, y0, y1) {
    const {wall, raw, there, tag, nx, ny, near, calm, row, ring} = this, {w, h} = wall, T = stones(w), l = wall.lamps[0], C = INK[wall.head] || INK[""], B = LITBONE[wall.head] || LITBONE[""], wave = wall.wave || 0, full = l ? 6 + wave - (l.low || 0) : 0, P = wall.part || [0, 0, 0, 0], age = this.t - this.runs, front = 84 + 200 * ease(clamp(age / PACE.run)), after = age < PACE.glow ? 1.6 * (1 - age / PACE.glow) : 0, mid = row >= 0 ? ring + 10.6 : -99, dark = lum(B[1]), at = (y, s) => (((y - wall.top + s) % TALL) + TALL) % TALL * T.w, r = wall.run, lit = r && this.dawns(r, T)
    for (let y = y0; y < y1; y++) { const v0 = at(y, 0), v1 = y >= P[1] && y < P[3] ? at(y, wall.scroll) : v0, dy = l ? l.y - y : 0, ey = dy * (dy < 0 ? 1.1 : 1.25), wide = 1 + Math.abs(dy) / 40; for (let x = x0, i = y * w + x0; x < x1; x++, i++) {
      const v = (x >= CANDLE - 1 && x < P[2] ? v1 : v0) + x, dx = l ? l.x - x : 0, far = l ? Math.sqrt(dx * dx + ey * ey) : 1e3, rough = T.rough[v]; let c
      if (there[i]) {
        const X = nx[i], Y = ny[i], hush = calm[i], sky = Math.max(0, -Y * .75 - X * .5), spine = tag[i] === 90, low = Y > .5 ? 1 : 0; c = HIS[clamp(Math.round(1.3 + sky * (spine ? 5.6 : 4.4) + (spine ? .35 : 0) - low - hush * 2.1), 0, 6)]
        if (l) {
          const n = Math.max(0, (X * dx + Y * dy + Math.sqrt(Math.max(0, 1 - X * X - Y * Y)) * 20) / Math.sqrt(dx * dx + dy * dy + 400)), k = tag[i] - 2, glow = x > 84 && x < front && row >= 0 && (k === row || k === row + 1) ? (4.4 - (x - 84) / 66 + after * clamp(1 - (front - x) / 60)) * (.2 + 1.1 * sky + (Y > .3 ? -.25 : .12)) * (1 - hush * .8) : 0, t = Math.max((6.4 + wave - 1.15 * Math.log2(1 + far / 10)) * n * Math.sqrt(n) * 1.3 - .5 - hush * 2.2, glow)
          // the bone round the candle is the same grey bone as its neighbours. Only what looks into the hollow burns
          let e = t; if (spine && Math.abs(y - mid) < 17) { const q = Math.hypot((x - 80.8) / 7.6, (y - mid) / 8.5); e = q < .93 ? t + .5 : Math.min(t + rough * .45, 2.9 - (q - .93) * 7 + rough * .7); if (q >= .93 && q < 1.75) c = DRY[clamp(Math.round(1.65 + sky * 5.4 - low + rough * .5 - hush * 2.1), 0, 6)] }
          if (e >= 1 && (e >= 2 || !spine || dark > lum(c))) c = B[Math.min(5, e | 0)]
        }
        if (lit) { const n = lit[T.id[v]] * (.35 + 1.3 * sky) - hush; if (n >= 1 && lum(B[Math.min(4, n | 0)]) > lum(c)) c = B[Math.min(4, n | 0)] }
      } else {
        const q = T.what[v]; c = T.dark[v]; let tone = c === ROCK[0] ? 0 : c === ROCK[1] ? 1 : 2, reach = tone ? (tone < 2 ? 6 : 10) - 3 * rough : 0; if (tone === 2) c = ROCK[2]
        if (l && far < 125) { const L = full - Math.sqrt(far) * (dx < 0 ? .72 * wide : 1.1), e = L + rough * (L > 3 ? 1.1 : .9), n = q === 1 ? L - 2.6 : q === 2 ? Math.max(e, L * .9) + 1 : q === 3 ? e + (dx < 0 ? 1 : -.5) : q === 4 ? e + (dx > 0 ? 1 : -.5) : q === 5 ? e - .6 : e; if (n >= 1) { c = C[Math.min(5, n | 0)]; reach = 16 } }
        if (lit && q !== 1) { const L = lit[T.id[v]], n = L > .3 ? L + rough * .8 + (q === 2 || q === 3 ? 1 : q === 5 ? -.6 : 0) : 0; if (n >= 1 && lum(C[Math.min(4, n | 0)]) > lum(c)) { c = C[Math.min(4, n | 0)]; reach = 16 } }
        // the bones throw a shadow away from the candle. Further than reach it couldn't be any darker than the wall is there anyway
        if (l && far < 260) { const ux = dx / (far || 1), uy = dy / (far || 1), end = Math.min(16, far, reach); for (let s = Math.max(1, near[i]); s < end; s++) { const a = Math.round(x + ux * s), b = Math.round(y + uy * s); if (a >= 0 && b >= 0 && a < w && b < h && there[b * w + a]) { const cap = ROCK[clamp((s - 2 + rough * 3) / 4 | 0, 0, 3)]; if (lum(cap) < lum(c)) c = cap; break } } }
      } raw[i] = c } }
  }
  // Areas as he has them, no dots that stand alone: such a dot takes what lies most often round it. Then the stone behind the name, and what crumbles
  finishes(x0, x1, y0, y1) {
    const {wall, raw, there, calm, row, ring, dust, t} = this, {w, h, pix} = wall, T = stones(w), l = wall.lamps[0], C = INK[wall.head] || INK[""], full = l ? 6 + (wall.wave || 0) - (l.low || 0) : 0, mid = row >= 0 ? ring + 10.6 : -99, P = wall.part || [0, 0, 0, 0]
    for (let y = y0; y < y1; y++) { pix.set(raw.subarray(y * w + x0, y * w + x1), y * w + x0); if (!y || y === h - 1) continue; const near = Math.abs(y - mid) < 14; for (let x = Math.max(1, x0), i = y * w + x, end = Math.min(w - 1, x1); x < end; x++, i++) if (there[i] && !(near && x < 94)) { const c = raw[i], a = raw[i - 1], b = raw[i + 1], u = raw[i - w], o = raw[i + w]; if (c !== a && c !== b && c !== u && c !== o) pix[i] = a === b || a === u || a === o ? a : b === u || b === o ? b : u === o ? u : there[i + w] ? o : u } }
    const long = this.main.page?.wide ? w - STONE - 7 : LONG          // on a page that is only to be read the words go on to the edge, and so does the stone
    for (const [k, far, top] of this.plates) { const p = plate(k, far, long), a0 = STONE - 2; for (let j = Math.max(0, y0 - top); j < p.h && j + top < y1; j++) { const y = j + top, dy = l ? (l.y - y) * 1.6 : 0, v = (((y - wall.top + (y >= P[1] && y < P[3] ? wall.scroll : 0)) % TALL) + TALL) % TALL * T.w; for (let n = Math.max(0, x0 - a0); n < p.w && n + a0 < x1; n++) {
      const tone = p.d[j * p.w + n], x = n + a0, i = y * w + x; if (!tone || there[i]) continue; let c = COLD[tone - 1]; if (l && tone > 2) { const dx = l.x - x, L = full - Math.sqrt(Math.sqrt(dx * dx + dy * dy)) * .58 + (tone - 4.4) * .7 + T.rough[v + x] * .6 - (calm[i] > .8 ? .9 : 0); if (L >= 1) { const e = C[Math.min(4, L | 0)]; if (lum(e) > lum(c)) c = e } } pix[i] = c } } }
    for (const d of dust) { const s = (t - d.t) / 1000, x = Math.round(d.x + d.vx * s), y = Math.round(d.y + d.vy * s + 260 * s * s); if (s >= 0 && x >= x0 && x < x1 && y >= y0 && y < y1) pix[y * w + x] = s * 1000 > d.long * .7 ? DUST[0] : d.c > .5 ? DUST[2] : DUST[1] }
  }
  // The PC is there again: light runs over everything from the left to the right, stone by stone, and the bones catch it too
  dawns(r, T) { const t = performance.now() - r.t0, lit = this.lit ||= new Float32Array(T.mid.length); for (let i = 0; i < lit.length; i++) { const a = t - r.long * T.mid[i] / this.wall.w - 60 * grain(i, 71); lit[i] = a < 0 ? 0 : a < 50 ? 2.9 : 2.9 * Math.max(0, 1 - (a - 50) / 330) } return lit }
}
// How far a rib's root is dragged along, in fifths of a point: what's painted and what tells that there's something to paint must be the same number, or a rest of it stays on the wall
const dragged = r => Math.round(r * 5) / 5 || 0
// How far the ribs above and below the chosen name have opened
const gapped = (k, row) => (row < 0 ? 0 : k === row ? -2 : k === row + 1 ? 1.6 : k === row - 1 ? -.8 : k === row + 2 ? .6 : 0)
