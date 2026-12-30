// The flock leaves its places, one after the other. Above, the wall goes up like a painted sky, and there they are: all nine, with crosses in their claws, and he hangs from them.
// Both screens go by the table in 07-c.js, so the thread moves above and he moves below, in that order.
import {MAT as M, Sheet} from "../paint.js"
import {CX, GY, LIE, ROOST, UNDER, draw} from "../scene.js"
import {Life, set} from "../room-life.js"
import {edge} from "../tome.js"
import * as E from "../errand.js"
import {reads, stone} from "./names.js"
import {hang} from "../flock.js"
import {LW, LH} from "./07-a.js"
import {Loft, wall} from "./07-d.js"
import {LIMP, Show, T, below, sags} from "./07-c.js"
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, both = k => (k = clamp(k), k * k * (3 - 2 * k)), out = k => 1 - (1 - clamp(k)) ** 2, into = k => clamp(k) ** 2, R = Math.round
export const TIMES = T
// ---- the big screen
export class Above {
  constructor(main, over) { this.m = main; this.lid = over; this.n = 0; this.show = new Show(); this.loft = new Loft() }
  *makes() {
    const c = this.c = document.createElement("canvas"); c.width = LW; c.height = LH; Object.assign(c.style, {position: "absolute", inset: "0", width: "100%", height: "100%", imageRendering: "pixelated", opacity: 0}); this.g = c.getContext("2d", {alpha: false}); this.img = this.g.createImageData(LW, LH); this.pix = new Uint32Array(this.img.data.buffer); this.all = new Uint32Array(LW * LH)
    // the wall with everything that's written on it is one picture from now on: a painted sky, as they hang in a loft
    const p = this.m ? yield* reads(this.m.top) : {things: []}, w = this.m ? stone(this.m) : null, s = this.sky = new Uint32Array(LW * LH); if (w) s.set(w); else s.fill(0xff0b0709); for (const t of p.things) for (const [x, y, r, g, b] of t.dots) if (x >= 0 && y >= 0 && x < LW && y < LH) s[y * LW + x] = (0xff000000 | b << 16 | g << 8 | r) >>> 0; yield; yield* this.loft.makes()
  }
  step(n) { this.n = n; this.show.step(n); return n >= T.end }
  picture(n) {
    const o = this.all, up = R(wall(n)); if (up <= 0) { o.set(this.sky); return o } if (up >= LH + 14) o.fill(0xff050304); this.loft.paint(o, n, this.show); if (up >= LH + 14) return o
    // it hangs by its upper edge from ropes and ends below in a bar of wood; under that it throws a shadow on whatever is behind it
    const e = LH - up; for (let y = 0; y < e; y++) o.set(this.sky.subarray((y + up) * LW, (y + up + 1) * LW), y * LW); for (let j = 0; j < 13; j++) { const y = e + j; if (y < 0 || y >= LH) continue; for (let x = 0; x < LW; x++) { const i = y * LW + x; if (j < 5) o[i] = BAR[j] - (x * 7 % 48 === 0 ? 0x101010 : 0) >>> 0; else if ((x + y & 1) || j < 9) o[i] = (o[i] >>> 1 & 0x7f7f7f | 0xff000000) >>> 0 } } return o
  }
  paint(n) { if (!this.c.parentNode) this.lid.e.append(this.c); this.c.style.opacity = n < 10 ? Math.ceil(n / 2) / 5 : n > T.end - 10 ? Math.ceil((T.end - n) / 2) / 5 : 1; this.pix.set(this.picture(n)); this.g.putImageData(this.img, 0, 0) }
  drops() { this.c?.remove() }
  leaves() { this.c?.remove() }
}
const BAR = [0xff151a28, 0xff2e4668, 0xff243753, 0xff1b2a40, 0xff0d1119]
// ---- the lower screen
// In which order they leave, and in which they are put back. The tiny one is the last to go and the last to come home
const LEAVES = [7, 0, 1, 8, 3, 5, 2, 4, 6], BACK = [4, 1, 7, 3, 0, 5, 8, 2, 6]
// How they hang from his fist, each on its own thread: how far aside, how far down
const BUNCH = [[-14, 22], [1, 15], [15, 24], [-8, 44], [8, 45], [21, 48], [0, 76], [-21, 47], [12, 66]]
const LAP = -34, SMALL = .6, TOP = 47          // the tiny one, and how far above the foot of the book its claws are when they hold it by its upper edge
const HIGH = [78, -102]          // the fist he holds them in
export class Below {
  constructor(cave) { this.c = cave; this.n = 0; this.show = new Show(); this.bunch = null; this.fell = null; this.sw = {a: 0, v: 0} }
  get l() { return this.c.life }
  says(name, v, side) { this.c.ear?.says?.(name, v, side) }
  // He's danced once where nobody sees it, and every piece of him is drawn then
  *makes() {
    const st = this.c.stage, seen = new Set(), s = new Show(), p = (k, make) => { if (seen.has(k)) return false; seen.add(k); st.part(k, make); return true }; for (let n = 1; n < T.sits; n++) { s.step(n); if (s.dances) for (const [k, make] of s.p.pieces()) if (p(k, make)) yield }
    const asked = new Set(), todo = [], quiet = {part: (k, make) => { if (!asked.has(k)) { asked.add(k); if (!/^(staff|stone|fl|spark)/.test(k)) todo.push([k, make]) } return {w: 1, h: 1, ox: 0, oy: 0, u: 0, v: 0, more: {heart: [0, 0]}} }, sprite() {}, push() {}, dot() {}, start() {}, finish() {}, layers: {}, raw: null}, life = new Life(0, {born: true}), me = new Below({stage: quiet, life, ear: {}}); life.run(me.play()); for (let n = 1; n < T.end; n++) { life.step(); me.step(n); if (n % 2 === 0 || n > T.sneeze && n < T.pulled || n >= T.sits) me.paint(n); while (todo.length) { st.part(...todo.shift()); yield } yield }
  }
  step(n) {
    this.n = n; this.show.step(n); const s = this.l.s; if (n >= T.up - 20 && n < T.pulled) { const v = R(.5 - .5 * Math.cos((n - T.up) / 84 * 2 * Math.PI + .3)); this.l.held = true; s.breath = v; for (const h of [s.left, s.mid, s.right]) h.br = v }
    const w = this.sw; w.v += -w.a * .05 - w.v * .06; w.a += w.v
    if (n >= T.dance && n < T.tight && (n - T.dance) % 9 === 0) this.says("claws", .5, (n / 9 & 1 ? 1 : -1) * .3); if (n >= T.tight && n < T.snap && (n - T.tight) % 6 === 0) this.says("wood", .5)
  }
  *play() {
    const l = this.l, s = l.s, me = this, wait = function* (n) { while (me.n < n - 1) yield 1 }, a = s.armR, {left: x, mid: m, right: y, armL: A, book: b} = s
    // They go, one after the other, straight up. He reads on
    for (const [i, w] of LEAVES.entries()) { const o = l.flock[w]; l.run((function* () { yield T.leaves + i * 12; l.stop("bat" + w); Object.assign(o, {push: 0, nod: 0, yawn: 0, ear: 0, turn: 0, shiver: 0}); yield* l.drop(o); if (w === 6) o.big = SMALL; if (i % 3 === 0) me.says("wings", .35, o.r.x / 124); const up = [[lerp(o.x, 0, .06), o.y - 20], [lerp(o.x, 0, .2), -150], [lerp(o.x, 0, .24), -GY - 34]]; yield* l.fly(o, up, 24, {last: 1}); o.mode = "given" })()) }
    yield* wait(T.page - 18); while (l.busy.leaf) yield 1; l.stop("armR"); l.stop("mid"); l.busy.armR = false; if (a.what !== "lie") set(a, LIE.elbow, LIE.wrist, "lie"); m.read = 1; m.look = 1; yield* wait(T.page); yield* l.leaf(); m.look = -1; l.run(l.line(), "mid")
    // Now it's known who turns his pages, who lets him nod, who lets him breathe
    yield* wait(T.turns); l.stop("mid"); yield* l.leaf(); m.look = -1; yield* wait(T.nods); for (const [v, n] of [[3, 3], [5, 3], [2, 3], [0, 4], [3, 3], [5, 3], [2, 3], [0, 1]]) { m.y = v; yield n } m.y = 0; l.run(l.line(), "mid")
    yield* wait(T.nods + 26); l.stop("left"); l.busy.left = true; for (const [t, k] of [[-14, 3], [-18, 5], [-14, 3], [-10, 1]]) { x.tip = t; yield k } yield* wait(T.itches); l.stop("right"); Object.assign(y, {tip: 8, y: -1, x: 3, look: 0, lid: 0, jaw: 0, ear: 0})
    // His right hand has an itch of its own
    for (const [w, n] of [[-49, 6], [-47, 5], [-50, 5], [-48, 6], [-51, 5], [-49, 5]]) { set(a, [60, -56], [54, w], "lie", {wide: 1}); yield n } yield* wait(T.sneeze); this.says("wings", .4, .3)
    for (const [e, w, what, n] of [[[61, -60], [57, -66], "swing", 1], [[60, -68], [55, -84], "swing", 1], [[59, -74], [50, -99], "swing", 1], [[58, -78], [44, -112], "swing", 1]]) { set(a, e, w, what); yield n }
    // It has hit the one beside it on the ear, and that one wants to know who that was
    me.says("slam", .5, .3); l.onFeel?.("tap"); Object.assign(y, {tip: 22, y: 5, x: 6, lid: 1, ear: .9, jaw: .3}); set(a, [58, -78], [42, -108], "swing"); yield 3; Object.assign(y, {tip: 16, y: 3, jaw: 0}); yield 3; l.stop("mid"); Object.assign(m, {read: 0, look: 1, lid: 0, down: .5}); yield 2; m.down = 0
    for (const [e, w, n] of [[[59, -74], [50, -98], 2], [[60, -68], [55, -84], 3], [[61, -62], [57, -68], 3]]) { set(a, e, w, "swing"); yield n } set(a, [61, -58], [54, -53], "lie", {wide: 1}); yield 2; set(a, LIE.elbow, LIE.wrist, "lie"); Object.assign(y, {tip: 10, y: 0, x: 3, lid: 0, look: 2, ear: 0, jaw: .4}); x.lid = 0; x.look = -1; yield* wait(T.pulled)
    // And then they all pull at once
    Object.assign(s, {away: true, seat: null, breath: 0}); l.stop("left"); l.stop("right"); l.stop("mid"); l.stop("armR"); l.busy = {armR: true}; b.none = true; b.one = false; me.fell = {x: -2, y: -50, v: -3.4, w: 2.4, k: 0}; me.says("cloth", .9); me.says("wings", .6); l.onFeel?.("tap")
    while (me.fell.y < 4) { const f = me.fell; f.v += .9; f.x += f.w; f.y += f.v; if (f.y >= 4) { f.y = 4; me.says("slam", .45, .3) } yield 1 }
    yield* wait(T.snap); me.says("tear", .8, .4); me.says("step", .4); yield* wait(T.sits)
    // Nobody holds him any more: he falls back into his chair, and what falls into it is a thing
    Object.assign(s, {away: false, seat: null, sag: 4, hem: 2}); Object.assign(m, {down: 1, read: 0, lid: 1, look: 0, y: 14, tip: 0, br: 0}); Object.assign(x, {tip: -22, lid: 1, x: 2, y: 14, look: 0, ear: 0, br: 0}); Object.assign(y, {tip: 20, lid: 1, x: 1, y: 12, look: 0, ear: 0, jaw: .2, br: 0}); set(A, [62, -52], [64, -38], "hang"); set(a, [62, -52], [66, -38], "hang"); l.held = true; s.breath = 0; me.says("slam", .8); l.onFeel?.("thud")
    const r = l.rand; for (let i = 0; i < 22; i++) { const d = i % 2 ? 1 : -1; l.puff(d * (18 + 30 * r()), -8 + 8 * r(), {vx: d * (.8 + 1.6 * r()), vy: -.4 - .6 * r(), g: .02, slow: .9, life: 16 + Math.floor(20 * r()), m: M.bone, lift: -2.6 + 2 * r(), fade: .14}) }
    for (const [g, my, n] of [[4, 14, 1], [5, 16, 2], [2, 11, 2], [1, 12, 2], [2, 13, 1]]) { s.sag = g; m.y = my; x.y = my - 1; y.y = my - 2; yield n } s.hem = 0; for (const [t, u, n] of [[-24, 22, 3], [-20, 19, 4], [-23, 21, 4], [-22, 20, 1]]) { x.tip = t; y.tip = u; yield n }
    // Nothing. Then, up there, eyes over the edge. Then the head in the middle lifts itself, and nobody has pulled
    yield* wait(T.wakes); for (const [v, n] of [[11, 3], [8, 3], [5, 3], [3, 3]]) { m.y = v; yield n } m.lid = .4; yield 3; m.down = .5; m.y = 1; yield 2; m.down = 0; m.y = -2; m.lid = 0; me.says("breath", .4); yield* wait(T.looks); for (const [v, n] of [[-.3, 3], [-.7, 3], [-1, 1]]) { m.down = v; yield n } yield* wait(T.looks + 14);          // up there
     x.lid = .5; x.y = 6; x.tip = -14; yield 4; x.lid = 0; x.y = -3; x.tip = -20; yield 5; y.lid = .5; y.y = 5; y.tip = 12; yield 4; y.lid = 0; y.y = -2; y.tip = 16; y.jaw = 0; s.sag = 0
    // He gathers the threads into one hand, without haste
    yield* wait(T.gathers); for (const [e, w, what, n] of [[[62, -53], [70, -44], "swing", 3], [[62, -56], [72, -60], "swing", 3], [[61, -58], [70, -78], "take", 3], [[59, -62], [58, -94], "take", 4], [[58, -66], [34, -106], "take", 5], [[58, -66], [8, -112], "take", 5], [[58, -66], [28, -110], "take", 4], [[58, -68], [52, -112], "take", 4], [[59, -66], [64, -106], "take", 3], [[60, -65], [70, -102], "staff", 2]]) { set(a, e, w, what); yield n } set(A, [62, -54], [60, -44], "swing"); yield 2; set(A, LIE.elbow, LIE.wrist, "lie")
    yield* wait(T.pulls - 6); set(a, [59, -67], [72, -108], "staff"); m.y = -3; yield 2; set(a, [59, -68], [72, -111], "staff"); yield* wait(T.pulls); me.says("cloth", 1); l.onFeel?.("tap"); for (const [e, w, n] of [[[61, -62], [74, -88], 1], [[63, -56], [76, -62], 1], [[63, -53], [76, -48], 3]]) { set(a, e, w, "staff"); yield n }
    // And here they come
    yield* wait(T.falls); m.look = 1; me.bunch = BUNCH.map(([u, v], i) => ({i, u, v, y: -GY - 60 - 16 * (i % 4), w: 9 + i % 3, on: true})); me.says("wings", .9); for (const [e, w, n] of [[[63, -56], [77, -62], 2], [[62, -61], [78, -84], 2], [[60, -65], HIGH, 2]]) { set(a, e, w, "staff"); yield n }
    const F = me.bunch; let hit = 0, dip = 0          // a thread doesn't stretch: each falls until his is at its end, is jerked up a little, and hangs. And his fist feels every one of them
    for (let k = 0; k < 26; k++) { for (const o of F) { const to = HIGH[1] + o.v; o.w += 1.7; o.y += Math.min(19, o.w); if (o.y >= to) { if (o.w > 6) { hit++; dip = Math.min(4, dip + 2); me.sw.v += .13 * (o.u < 0 ? 1 : -1) + .05; if (hit === 1) { me.says("slam", .5, .4); l.onFeel?.("tap") } else if (hit % 3 === 0) me.says("claws", .5, .4) } o.y = to; o.w = o.w > 3 ? -.3 * Math.min(19, o.w) : 0 } } dip = Math.max(0, dip - .8); if (k > 5) set(a, [60, -65 + Math.round(dip * .4)], [HIGH[0], HIGH[1] + Math.round(dip)], "staff"); yield 1 }
    // Then he picks them off his fist, one after the other, and each knows where it belongs
    yield* wait(T.deals); m.down = -.3; y.look = 1; for (const [k, i] of BACK.entries()) { const o = F.find(o => o.i === i), f = l.flock[i], [X, Y] = me.hangs(o); o.on = false; me.sw.v += k % 2 ? .12 : -.12; Object.assign(f, {mode: "fly", x: X, y: Y + 14, fold: .4, near: 0, big: i === 6 ? SMALL : .86, phase: 1.6, down: false, tilt: 0, look: 0, back: true, wake: 1, drop: 0, loose: false, wide: false, mouth: 0, blink: 0, ear: 0}); me.says("claws", .4, .4); if (i === 6) { l.run(me.fetches(f), "fetches"); break } l.run(E.returns(l, f), "home" + i); y.look = 2; yield 6 }
    for (const [e, w, what, n] of [[[61, -62], [74, -84], "staff", 2], [[61, -58], [64, -68], "swing", 2], [[61, -58], [58, -58], "swing", 2]]) { set(a, e, w, what); yield n } set(a, LIE.elbow, LIE.wrist, "lie"); while (l.acts.some(a => a.name === "fetches" && !a.over)) yield 1
    l.held = false; yield* wait(T.end - 6); yield* E.resumes(l); yield 1
  }
  // The tiny one has to bring him his book as well: it's as heavy as itself
  *fetches(f) {
    const l = this.l, s = l.s, me = this, B = me.fell, b = s.book; yield* l.fly(f, [[lerp(f.x, B.x, .5), -66], [B.x, B.y - TOP]], 11, {last: .8}); f.grip = true; f.back = false; me.says("claws", .4, .3); yield 3; const from = [B.x, B.y], to = [-1, LAP]; for (let i = 1; i <= 26; i++) { const k = both(i / 26), dip = 5 * Math.sin(i * .9) * (1 - k * .6); B.x = lerp(from[0], to[0], k); B.y = lerp(from[1], to[1], out(k)) + dip * (1 - into(k)) - 16 * Math.sin(k * Math.PI) ** 2; f.x = B.x; f.y = B.y - TOP; f.phase += 1.5; yield 1 }
    me.fell = null; f.grip = false; Object.assign(b, {none: false, one: true, tip: null, edge: true, lies: true, lean: 0, x: -1, y: LAP, k: 0, hot: 0, glow: 0}); s.sag = 3; me.says("laid", .5); l.run((function* () { yield* E.returns(l, f) })(), "home6"); yield 2; s.sag = 1
    // his hand on it, and from there it's what he always does
    s.mid.look = 0; s.mid.down = .5; const L = s.armL; for (const [e, w, what, n] of [[[60, -55], [51, -53], "swing", 2], [[59, -54], [44, -61], "rests", 2], [[57, -54], [32, -68], "rests", 2], [[55, -54], [21, -68], "rests", 3]]) { set(L, e, w, what, {loose: 4}); yield n } s.sag = 2; L.wrist = [20, -64]; yield 2; for (const i of [3, 2, 1, 0]) { L.loose = i; yield i > 2 ? 2 : 1 } yield* E.opens(l); set(L, UNDER.elbow, UNDER.wrist, "under")
  }
  // Where one of the bunch hangs just now
  hangs(o) { const a = this.sw.a * .1 * (1 + .004 * o.v), l = o.y - HIGH[1]; return [HIGH[0] + 12 + o.u + Math.max(0, l) * a, o.y] }
  // ---- the picture
  paint(n = this.n) { this.draws(this.c.stage, this.l.state, n) }
  draws(st, s, n) {
    const {finish} = st, own = Object.hasOwn(st, "finish"), me = this; st.finish = f => { me.lays(st, s, n); finish.call(st, f) }; try { draw(st, s) } finally { if (own) st.finish = finish; else delete st.finish }
  }
  lays(st, s, n) {
    const S = this.show, live = this.live(s, n), strings = n >= T.page - 4 ? S.threads(live) : []; if (S.dances) { this.threads(st, strings, n, t => t.i === 2); S.p.lay(st, CX, GY) }
    if (this.fell) st.sprite(st.part("own7tome", () => edge({lies: true, k: 0, hot: 0})), CX + R(this.fell.x), GY + R(this.fell.y)); this.threads(st, strings, n, t => !S.dances || t.i !== 2); if (this.bunch) this.bunches(st)
  }
  // Where everything is tied, as he really sits
  live(s, n) {
    if (S0(n)) return {}; const o = {}, a = s.armR; if (n < T.pulled) { o.handR = [a.wrist[0] + 1, a.wrist[1] - 1]; const y = s.mid.y || 0; o.midL = [-15, -136 + y - Math.round(s.mid.br || 0)]; o.midR = [15, -136 + y - Math.round(s.mid.br || 0)] }
    // the heads take their threads up with them, each when it wakes
    if (n >= T.sits && n < T.gathers) for (const k in LIMP) { const u = k.startsWith("mid") ? both((n - T.wakes) / 14) : /^(ear|snout)L/.test(k) ? both((n - T.looks - 14) / 9) : /^(ear|snout)R/.test(k) ? both((n - T.looks - 23) / 9) : 1; o[k] = [lerp(LIMP[k][0], LIMPS[k][0], u), lerp(LIMP[k][1], LIMPS[k][1], u)] }
    if (n >= T.gathers) { const f = a.what === "staff" ? [a.wrist[0] + 11, a.wrist[1] - 10] : [a.wrist[0], a.wrist[1] - 6]; for (const [i, k] of GATHER.entries()) { const g = both((n - T.gathers - 12 - i * 2.6) / 9), from = LIMPS[k]; o[k] = [lerp(from[0], f[0], g), lerp(from[1], f[1], g)] } } return o
  }
  threads(st, L, n, which) {
    if (n >= T.falls) return; const comes = n < T.hoist ? both((n - T.page + 4) / 10) * (1 - both((n - T.page - 26) / 14)) : 1; if (comes <= 0) return
    for (const t of L) {
      if (!which(t) || n < T.hoist && t.k !== "handR") continue; if (t.torn) { this.remnant(st, t, n); continue } const [xa, ya] = below(t.a), [xb, yb] = below(t.b), glint = n < T.hoist ? 1 : n < T.snap ? lerp(.35, .8, both((n - T.pulled + 3) / 4)) : n < T.gathers ? lerp(.8, .35, both((n - T.snap) / 8)) : lerp(.35, .8, both((n - T.gathers) / 16)), run = (y0, y1, x, k) => { const near = clamp(1 - (yb - y1) / 40); st.dot(x, y0, M.lace, lerp(-5.4, .6, clamp(glint * .72 + near * .5)) * comes - 6 * (1 - comes), 1, y1 - y0) }
      const end = R(yb); let from = 0, was = null; for (let y = 0; y <= end; y++) { const k = clamp((y - ya) / (yb - ya || 1)), x = R(lerp(xa, xb, k) + sags(t, k) / .862); if (was === null) was = x; if (x !== was || y === end || y - from >= 12) { if (y > from) run(from, y, was, k); from = y; was = x } } if (n >= T.hoist - 60 && !(n >= T.gathers && !this.home(t))) this.ring(st, t, n, xb, yb, lerp(-3.4, -.4, glint) - 5 * (1 - comes))
    }
  }
  // Nothing just ends on him: round the cuff, round the leg above the knee and round the ear or the snout there's a turn of it, and a knot
  ring(st, t, n, x, y, lift) {
    const k = t.k, p = this.show.p, d = k.endsWith("R") ? 1 : -1; let u = [1, 0], w = 5; if (k.startsWith("knee")) { w = 8; if (this.show.dances) { const a = p.shins[d > 0 ? 1 : 0].a * Math.PI / 180; u = [Math.cos(a), -d * Math.sin(a)] } } else if (k.startsWith("snout")) { w = 3; u = [0, 1]; y += 3 } else if (!k.startsWith("hand")) w = 2; else if (n < T.pulled) w = 4
    for (let i = -w; i <= w; i++) { const b = 1.8 * (1 - (i / w) ** 2); st.dot(R(x + u[0] * i - u[1] * b * d), R(y + u[1] * i + Math.abs(u[0]) * b), M.lace, lift - 1.6 - .5 * Math.abs(i) / w, 1, 1) } st.dot(R(x), R(y + 1), M.lace, lift + .6, 2, 2)
  }
  // Is it still tied to him, or has his other hand got it already?
  home(t) { const n = this.n, i = GATHER.indexOf(t.k); return n < T.gathers + 12 + i * 2.6 }
  // What is left of the one that has snapped comes down after his hand and lies over it, and its end hangs from it
  remnant(st, t, n) { const [x, y] = below(t.b), k = clamp((n - T.snap) / 12), l = R(26 * (1 - into(k))); for (let j = 0; j < l; j++) st.dot(R(x + 3 * Math.sin(j * .4 + n * .8)), R(y - j), M.lace, .6, 1, 1); if (n < T.gathers) this.ring(st, t, n, x, y, .4); if (k >= 1 && n < T.gathers) for (let j = 0; j < 30; j++) { const o = j < 13 ? [j * .95, 3 * Math.sin(j * .5) - 1 + j * .3] : [12.4 + 1.6 * Math.sin(j * .5 + n * .07), 3 + (j - 13)]; st.dot(R(x + o[0]), R(y + 2 + o[1]), M.lace, j < 13 ? .2 : -1, 1, 1) } }
  bunches(st) {
    const F = this.bunch.filter(o => o.on).sort((a, b) => a.v - b.v), a = this.l.s.armR.wrist, X = CX + a[0] + 12, Y = GY + a[1] + 12; for (const o of F) { const [x, y] = this.hangs(o), x1 = CX + x, y1 = GY + y; if (y1 > Y) for (let v = Math.floor(Y); v < y1; v++) st.dot(R(lerp(X, x1, (v - Y) / (y1 - Y || 1))), v, M.lace, -1.4, 1, 1) }
    for (const o of F) { const [x, y] = this.hangs(o), r = ROOST[o.i], w = {sway: R(clamp(-this.sw.v * 8, -3, 3) + 1.4 * Math.sin(this.n * (.5 + .07 * o.i) + o.i * 2)), nod: 0, wake: 1, deep: 2, lean: 0, breath: 0, turn: 0, ear: 0, shiver: 0, yawn: 0}; if (y < -GY - 50) continue; st.sprite(st.part("own7hang" + r.kind + w.sway, () => hang(r.kind, w)), R(CX + x), R(GY + y), {lift: .9}) }
  }
  // What stays: one thread on his wrist. When he turns a page, it moves first
  leaves() { const l = this.l, me = this; let tug = 0; l.leaf = function* () { if (!this.busy.armR && this.s.armR.what === "lie") { tug = 1; yield 5 } yield* Life.prototype.leaf.call(this); tug = 0 }; return {paint: (st, s, draws) => { const {finish} = st, own = Object.hasOwn(st, "finish"); st.finish = f => { const a = s.armR.wrist, X = CX + a[0] + 1, Y = GY + a[1] - 2, w = tug ? 0 : 1; for (let y = 0; y < Y; y++) { const k = y / Y; st.dot(R(X - 6 * (1 - k) + w * (3 * Math.sin(k * 5 + l.time * .5) * Math.sin(Math.PI * k))), R(y), M.lace, lerp(-6.4, -2.6 + tug, k ** 1.4), 1, 1) } finish.call(st, f) }; try { draws(st, s) } finally { if (own) st.finish = finish; else delete st.finish } }, drops() { delete l.leaf; void me }} }
  drops() { const l = this.l; if (l) { l.held = false } }
}
const GATHER = ["handR", "snoutR", "earR", "kneeR", "midR", "midL", "earL", "kneeL", "snoutL", "handL"]
const S0 = n => n >= T.pulled && n < T.sits
const LIMPS = {handL: [-65, -38], kneeL: [-24, -32], earL: [-37, -128], snoutL: [-52, -96], midL: [-16, -138], midR: [15, -138], earR: [26, -120], snoutR: [45, -111], kneeR: [24, -32], handR: [67, -38]}
void Sheet
export default {Above, Below}
