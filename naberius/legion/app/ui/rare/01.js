// His shadow. What it touches on the wall happens in front of it.
import {CX, GY, FLOOR, LIE, draw, rest} from "../scene.js"
import {GROUPS, wax, flame} from "../candles.js"
import {arm, side, middle} from "../naberius.js"
import {edge, carried} from "../tome.js"
import {MAT as M, Sheet, smooth} from "../paint.js"
import {ease, lerp} from "../play.js"
import {set} from "../room-life.js"
import * as E from "../errand.js"
import {Glass, HIM} from "./glass.js"
import {elbow, lay, goes, off, upright} from "./him.js"
import {Limp, tuft, TIP} from "./01-a.js"
const FLAME = /^(flame|fl[0-9]|blown|spark)/, q = (v, n) => Math.round(v * n) / n
// The wall in the light of one more flame, low in front of him, and on it, black, the shapes of three things: he, the one that got up, and the candles at the right wall
const WALL = `
uniform sampler2D dark, lit, live, near, chair, man, him, wax; uniform vec4 aMan, aHim, glow; uniform float eyes, black, press;
float hit(sampler2D t, vec2 q, vec4 a, float soft){ if (a.z <= 0.) return 0.; vec2 p = (q - a.xy) / a.zw; p = floor(p + soft * bayer(ivec2(q))); if (!on(p)) return 0.; vec4 g = texelFetch(t, up(p), 0); return g.a > 0. ? (int(g.r * 255. + .5) == 25 ? 2. : 1.) : 0.; }
vec3 warm(int n){ return n <= 0 ? vec3(0) : n == 1 ? vec3(.105, .058, .055) : n == 2 ? vec3(.185, .094, .062) : n == 3 ? vec3(.29, .15, .072) : n == 4 ? vec3(.4, .215, .09) : vec3(.5, .285, .12); }
void main(){
  ivec2 at = ivec2(gl_FragCoord.xy); vec2 q = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y); vec3 d = texelFetch(dark, at, 0).rgb, l = texelFetch(lit, at, 0).rgb; vec4 g = texelFetch(live, at, 0), c = texelFetch(chair, at, 0);
  if (black > 0.) { bool e = g.a > 0. && int(g.r * 255. + .5) == 25 && q.x > 66. && q.y > 42.; o = vec4(e ? d : black < 1. ? floor(d * 7.) / 24. : vec3(0), 1); return; }
  if (texelFetch(near, ivec2(int(q.x) + 12, int(q.y)), 0).a > 0.) { o = vec4(d, 1); return; }
  bool wood = g.a > 0. && distance(g, c) < .004, wall = g.a == 0. && q.y < ${FLOOR + 14}.; if (!wood && !wall) { o = vec4(d, 1); return; }
  float a = hit(man, q, aMan, .7), b = hit(him, q, aHim, .7), w = texelFetch(wax, up(q), 0).a; float ground = smoothstep(${FLOOR - 4}., ${FLOOR + 12}., q.y), k = glow.w * (1. - smoothstep(.35, 1., length((q - glow.xy) / vec2(glow.z, glow.z * .92)))) * (1. - ground); if (ground > bayer(ivec2(q)) + .5) { a = b = w = 0.; }
  vec3 col = d; if (wall) { float lum = dot(l, vec3(.5, .35, .15)), v = k * (4.2 + 11. * min(.16, lum)); col = max(d, warm(int(floor(v + .5 + .9 * bayer(ivec2(q)))))); } else col = max(d, mix(d, l, min(1., glow.w)));
  if (b > 0. || w > 0.) col = wood ? d * .7 : min(d, vec3(.05, .035, .05)); if (a > 0.) col = wood ? d * mix(.34, .05, press) : vec3(.022, .015, .028); if (a == 2. && eyes > 0. && q.x > 180. && q.x < 234. && (eyes > 1. || q.x > 208.)) col = vec3(.72, .37, .14);
  o = vec4(col, 1);
}`
const LAMP = [CX + 34, 58, 56, 118], q1 = v => Math.round(v)
// The one on the wall. Its body is his, piece by piece, so it is his shadow; only its claws are longer
const stands = (bend = 0, o = {}) => ({stand: upright(bend, o)}), walks = (t, o = {}) => ({walk: {t, flip: true, ...o}})
// Its hand, all claws. shut: 0 spread, 1 the first finger and the thumb meet; grip: it's closed round something. It points to the right, 0,0 is the wrist
const CLAWS = [[[[0, 0], [8, 6], [16, 8], [23, 5]], [[0, 0], [8, 7], [15, 7], [20, 1]], [[0, 0], [7, 7], [10, 13], [7, 19]]], [[[0, -2], [10, -6], [20, -7], [29, -4]], [[0, -2], [9, -7], [17, -6], [21, 0]], [[0, 0], [9, -2], [13, 6], [9, 15]]], [[[0, -3], [9, -11], [17, -17], [26, -20]], [[0, -3], [8, -12], [16, -15], [25, -12]], [[0, 0], [13, -2], [20, 5], [16, 13]]], [[[0, -3], [6, -13], [11, -22], [18, -29]], [[0, -3], [6, -14], [13, -20], [22, -21]], [[0, 0], [12, 1], [17, 8], [13, 14]]], [[[0, -3], [2, -12], [3, -22], [5, -31]], [[0, -3], [2, -13], [7, -22], [15, -26]], [[0, 1], [10, 6], [13, 13], [9, 18]]]]
function claws({shut = 0, grip = 0, down = 0, big = 1}) {
  const s = new Sheet(120, 120, 50, 60), mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)); s.poly([[-4, -5], [5, -7], [10, -3], [10, 5], [4, 8], [-4, 5]], M.pelt, {flat: true})
  for (const [open, pinch, hold] of CLAWS) { const p = open.map((v, i) => { let r = mix(v, pinch[i], shut); r = mix(r, hold[i], grip); if (down) { const c = Math.cos(down), n = Math.sin(down); r = [r[0] * c - r[1] * n, r[0] * n + r[1] * c] } return [r[0] * big, r[1] * big] }); s.line(p, [5 + big, 4 + big, 2.4 + big, 1], M.pelt) } return s
}
// Its arm in one piece, from the shoulder to the wrist: the sleeve, its wide cuff, and a thin wrist. It reaches higher than he ever does
function limb([ex, ey], [wx, wy]) {
  const s = new Sheet(190, 200, 20, 170), n = Math.hypot(wx - ex, wy - ey) || 1, u = [(wx - ex) / n, (wy - ey) / n], at = (a, b) => [wx + u[0] * a - u[1] * b, wy + u[1] * a + u[0] * b]
  s.line([[34, -70], [41, -73], [(41 + ex) / 2, (-73 + ey) / 2], [ex, ey], [(ex + wx) / 2, (ey + wy) / 2], at(-7, 0)], [20, 21, 18, 16.5, 14, 12.5], M.pelt); s.poly([at(-12, -7), at(-3.4, -8.4), at(-2.6, 8.4), at(-12, 7)], M.pelt, {flat: true}); s.line([at(-6, 0), at(2, 0)], [8, 8], M.pelt); return s
}
// What its fingers darken of the cloth they hold
const fingers = () => {
  const s = new Sheet(78, 50, 26, 16), black = {flat: true, lift: -8}; s.poly(smooth([[4, -8], [14, -9], [22, -4], [31, 4], [44, 13], [46, 27], [34, 25], [24, 20], [16, 23], [8, 24], [3, 16]], 3), M.dark, black); s.line(smooth([[14, -7], [2, -10], [-8, -7], [-12, -3]], 4, false), Array.from({length: 13}, (_, i) => 6 - i * .36), M.dark, black)
  for (let i = 0; i < 4; i++) { const y = -1 + i * 6.4; s.line(smooth([[14, y], [2, y - .8], [-9 + i, y + 1.6], [-15 + i * 1.6, y + 7]], 4, false), Array.from({length: 13}, (_, k) => 6.2 - 5 * (k / 12) ** 2), M.dark, black); if (i) s.line([[7, y - 3.4], [-1, y - 3.8], [-8 + i, y - 2]], 1, M.coat, {lift: .6}) } return s
}
// The two candles at the right wall as shadows, and their flames, large: which one, where its foot is, how thick, how high
const TWO = [["3.0", 208, 125, 8, 14], ["3.1", 221, 126, 9, 25]], TIPS = {"3.0": [208, 101], "3.1": [221, 91]}
function candle(w, h, high, tip) {
  const s = new Sheet(50, 70, 25, 62); s.poly([[-w / 2 - 4, 1], [-w / 2 - 2, -2], [-w / 2, -3], [-w / 2 + .6, -h * .4], [-w / 2 - 1.4, -h * .46], [-w / 2 - 1, -h * .8], [-w / 2 + .4, -h], [w / 2 - 1, -h - 1], [w / 2 + .6, -h + 2], [w / 2 + 1.4, -h * .62], [w / 2, -h * .56], [w / 2, -3], [w / 2 + 3, -1], [w / 2 + 4, 1]], M.pelt, {flat: true}); s.line([[0, -h], [0, -h - 3]], 1, M.pelt)
  if (high) { const l = 8 + high * 1.7, x = k => tip * 1.5 * k ** 1.4; s.poly(smooth([[0, -h - 2], [-3.4 + x(.3), -h - 2 - l * .26], [-2.6 + x(.55), -h - 2 - l * .55], [x(1), -h - 2 - l], [2.8 + x(.55), -h - 2 - l * .52], [3.5 + x(.3), -h - 2 - l * .24]], 4), M.pelt, {flat: true}) } return s
}
// Where his shadow is when all is well, how much light stays on the wall, and where it is when the light has come back: narrower, and higher up, so that one can see what sits there
const HOME = {x: 36, y: -34, z: .84, wide: .76}, STAYS = .92
const WAY = [[-47, -108], [-64, -101], [-76, -66], [-64, -29]]          // the breath: from his snout, past the hand, over the flame
// The last one is a drawing of its own, for one has to be able to count: three heads as he has them, but on necks as long as shadows have, each by itself against the light, and one more. All in points of the picture;
// a, b, c: the left one, the middle one, the right one, d: the one there shouldn't be. From where they sit on him to where they are in the end
const VIEW = [150, 0, .54, .7], HEADS = {a: [[193, 74], [184, 75]], b: [[205, 82], [198, 57]], c: [[217, 74], [230, 79]], d: [[208, 96], [231, 27]]}, spot = (n, k) => HEADS[n][0].map((v, i) => lerp(v, HEADS[n][1][i], k)), into = ([x, y]) => [(x - VIEW[0]) / VIEW[2], (y - VIEW[1]) / VIEW[3]]
const NECK = {a: [[199, 96], [193, 87]], b: [[205, 94], [202, 74]], c: [[212, 96], [221, 89]], d: [[212, 94], [218, 60]]}, BACK = {a: [5, 3], b: [0, -5], c: [-5, 3], d: [5, 4]}
export function necks(n) {
  const s = new Sheet(248, 216, 0, 0), k = m => n["abcd".indexOf(m)]; s.poly(smooth([[181, 162], [182, 148], [170, 143], [170, 126], [175, 110], [183, 101], [194, 97], [201, 90], [205, 88], [210, 90], [217, 97], [227, 101], [235, 110], [240, 126], [240, 143], [229, 148], [230, 162]].map(into), 3), M.pelt, {flat: true})
  for (const m of "abcd") { if (m === "d" && !k(m)) continue; const [x, y] = spot(m, k(m)), e = into([x + BACK[m][0], y + BACK[m][1]]), [p, q] = NECK[m].map(into), z = [lerp(p[0], q[0], k(m)), lerp(p[1], q[1], k(m))]; s.line(smooth([p, z, e], 5, false), Array.from({length: 11}, (_, i) => 30 - 13 * Math.sqrt(i / 10)), M.pelt) } return s
}
// n: how far each head is where it's going, way: where the fourth looks (-1 left, 0 at us, 1 right), tip. S: how he holds his own three
export function crowd(n, S) {
  const out = [], put = (...a) => out.push(a), at = k => into(spot(k, n[k])), K = ["a", "b", "c", "d"].map(k => q(n[k], 12)); put("necks" + K, () => necks(K), [0, 0])
  const head = (h, d) => { const o = {tip: q(h.tip / 4, 1) * 4, lid: 1, ear: q(h.ear || 0, 1), low: 0}; put(JSON.stringify(o), () => side(o), at(d), d === "c") }; head(S.left, "a"); head(S.right, "c"); { const o = {down: 0, lid: 1, look: 0}; put("mid", () => middle(o), at("b")) }
  if (n.d) { const o = n.way === 0 ? {down: 0, lid: 1, look: 0} : {tip: n.tip || 0, lid: 1, ear: .3, low: 0}; put("d" + JSON.stringify(o), () => (n.way === 0 ? middle : side)(o), n.way === 0 ? into([spot("d", n.d)[0], spot("d", n.d)[1] + 9]) : at("d"), n.way > 0) } return out
}
const place = ({x, y, z, wide = 1, k = 1, raw}) => raw || [CX + x - CX * z * wide, GY + y - GY * z, k ? z * wide : 0, z]
// He as he's lifted out of his chair, his legs drawn up
const lift = () => { const p = new Limp(); p.at = [0, 4]; p.y = 4; p.up = [.9, .9]; p.legs = [[.6, .1], [.6, .1]]; return p }
const all = groups => groups.flatMap((g, i) => g.list.map((_, k) => `${i}.${k}`))
export class Below {
  constructor(cave, {seed}) { this.c = cave; this.seed = seed; this.glass = new Glass(cave.stage); this.light = 0; this.man = null; this.at = {x: 0, y: 0, z: 1}; this.out = new Set(); this.shade = new Set(); this.eyes = 0; this.black = 0; this.p = null; this.press = 0; this.his = {...HOME, k: 0}; this.hands = []; this.groups = GROUPS(CX, GY); this.lamp = [...LAMP]; this.waxed = true; this.fell = null; this.candle = null; this.count = null; this.silent = false; this.air = []; this.red = 1; this.glow = [186, 78, 104] }
  get l() { return this.c.life }
  // Everything he will look like is known beforehand: he's danced once where nobody sees it, and each piece of him is drawn then
  *makes() {
    const st = this.c.stage, me = Object.assign(Object.create(Object.getPrototypeOf(this)), {p: lift(), at: {x: 100, y: -24, z: .98}, out: new Set(), hands: [], eyes: 0, puts() {}, says() {}}), seen = new Set()
    const last = function* () { for (let k = 0; k < 5; k++) { me.p.jaws[0] = k / 6; yield 1 } }; for (const g of [me.lifted(), me.swings(27), me.shows(), me.swings(60, 1.6), last()]) for (const _ of g) { me.p.step(); me.holds(); for (const [k, make] of me.p.pieces()) if (!seen.has(k)) { seen.add(k); st.part(k, make); yield } const [d, ...a] = me.man.stand.limb, k = "ownlimb" + a; if (!seen.has(k)) { seen.add(k); st.part(k, () => limb(...a)); yield } void d }
  }
  // The one on the wall and its hands, as a black shape
  figure(stage, m) {
    const hands = () => { for (const h of this.hands) { const o = {shut: q(h.shut || 0, 4), grip: q(h.grip || 0, 3), down: q(h.down || 0, 8), big: h.big || 1.3}; stage.sprite(stage.part("own" + JSON.stringify(o), () => claws(o)), CX + h.x, GY + h.y, {flip: h.flip}) } }
    const put = stage.sprite, two = () => { if (this.waxed) for (const [id, x, y, w, h] of TWO) { const [i, k] = id.split("."), f = this.l.s.flames[i][k], o = this.shade.has(id) ? [w, h, 0, 0] : [w, h, f.high, f.tip]; put.call(stage, stage.part("shwax" + o, () => candle(...o)), x, y) } }
    if (m.sits) { let first = true; stage.sprite = function (p, x, y, o) { if (first) { first = false; two() } if (HIM.test(p.key)) put.call(this, p, x, y, o) }; try { draw(stage, m.sits) } finally { off(stage, "sprite", put) } return }
    stage.start(); two(); if (m.stand) { lay(stage, m.stand, CX, GY); if (m.stand.limb) { const [d, ...p] = m.stand.limb; stage.sprite(stage.part("ownlimb" + p, () => limb(...p)), CX, GY - 24, {flip: d < 0}) } } if (m.walk) goes(stage, m.walk, CX, GY)
    if (m.count) for (const [key, make, [x, y], flip] of crowd(m.count, this.l.s)) stage.sprite(stage.part("own4" + key, make), x, y, {flip})
    hands(); stage.finish({})
  }
  paint() {
    const G = this.glass, s = this.l.state, [x, y, z, r] = this.lamp, lamp = {x, y, z, r, k: 1.5 * this.light, own: 0}
    const man = this.man || this.waxed && {}; if (man) G.scene((st, s) => this.figure(st, s), man, {shapes: {man: k => HIM.test(k), wax: k => k.startsWith("shwax")}})
    G.scene((st, s) => this.draws(st, s), s, {lights: {dark: f => ({...f, lamps: this.lamps(f.lamps)}), lit: f => ({...f, lamps: [...this.lamps(f.lamps).slice(0, 23), lamp]})}, shapes: {him: k => HIM.test(k), chair: k => k.startsWith("chair")}})
    G.pass("wall", WALL, {dark: "dark", lit: "lit", live: "live", near: "near", chair: "chair", man: "man", him: "him", wax: "wax", aMan: this.man ? place(this.at) : [0, 0, 0, 1], aHim: place(this.his), glow: [this.glow[0], this.glow[1], this.glow[2], this.light], eyes: this.eyes, black: this.black, press: this.press, time: s.time})
  }
  // What only he hears
  says(name, k) { this.c.ear?.says?.(name, k) }
  // Everything that hangs moves in every moment, and the hand on the wall goes along with it
  step() { this.blows(); this.red = this.p ? Math.max(0, this.red - .25) : 1; if (!this.p) return; this.p.step(); this.holds() }
  // Which flame is it that's drawn at this point
  which(x, y) { for (const [i, g] of this.groups.entries()) for (const [k, [dx, dy, h]] of g.list.entries()) if (Math.abs(g.x + dx - x) < 2.5 && Math.abs(g.y + dy - h - 1 - y) < 2) return `${i}.${k}`; return "" }
  // A candle that's out gives no light
  lamps(list) { return list.map(l => { const i = this.groups.findIndex(g => Math.abs(g.x - l.x) < 6 && Math.abs(g.y - 20 - l.y) < 4); if (i < 0) return this.black || !this.out.size ? l : {...l, k: l.k * .6}; const n = this.groups[i].list.length, off = this.groups[i].list.filter((_, k) => this.out.has(`${i}.${k}`)).length; return off ? {...l, k: l.k * (1 - off / n)} : l }) }
  // The cave as ever, but without the flames that are out, and with him where his shadow has him
  draws(stage, s) {
    const put = stage.sprite, fin = stage.finish, me = this;
    stage.sprite = function (p, x, y, o) { if (me.p && HIM.test(p.key) && !p.key.startsWith("own") && !me.mine) return; if (me.out.size && FLAME.test(p.key || "") && me.out.has(me.which(x, y))) return; put.call(this, p, x, y, o) }
    stage.finish = f => { me.mine = true; if (me.fell) stage.sprite(stage.part("fell" + me.fell.k, () => (me.fell.k ? edge({lies: true, k: 0, hot: 0}) : carried({k: 1, lean: -2, under: false}))), CX + q1(me.fell.x), GY + q1(me.fell.y)); if (me.p) { me.p.lay(stage, CX, GY); const [x, y] = me.p.at.map(q1); stage.sprite(stage.part("owntuft", tuft), CX + x + TIP[0], GY + y + TIP[1] - 3); stage.sprite(stage.part("ownfingers", fingers), CX + x + TIP[0], GY + y + TIP[1]) } me.wisps(stage); if (me.candle) me.lights(stage, s); fin.call(stage, me.p ? {...f, book: [f.book[0], f.book[1], f.book[2] * me.red]} : f) }          // the book lies on the seat and is shut: no light from it on him any more
    try { draw(stage, s) } finally { off(stage, "sprite", put); off(stage, "finish", fin); me.mine = false }
  }
  // In the dark the two others that hung on that wall have gone as well. When there's light again they sit where it's dark, close to the first one, and don't shut their eyes for a while
  *moved() { const f = this.l.flock, there = [[7, -86, 18], [6, -103, 25]].filter(([i]) => f[i]?.mode === "hang" && f[i].r.kind && !f[i].r.on); if (!there.length) return; yield 17; this.says("wings", .5); for (const [i, x, y] of there) { f[i].r = {...f[i].r, x, y}; f[i].wake = 1; f[i].awake = true } yield 105; for (const [i] of there) { f[i].wake = .5; yield 9; f[i].wake = 0; f[i].awake = false; yield 14 } }
  // The candle in his own hand, behind his fingers
  lights(stage, s) { const {x, y, n} = this.candle, a = s.armR, o = {elbow: a.elbow.map(v => q(v, 1)), wrist: a.wrist.map(v => q(v, 1)), what: a.what, half: 0}; stage.sprite(stage.part("held-wax", () => wax(15, 6, 5)), CX + x, GY + y); if (n >= 0) stage.sprite(stage.part("held-flame" + n % 12, () => flame(2, n % 12)), CX + x, GY + y - 16); stage.sprite(stage.part("front" + JSON.stringify(o), () => arm(o).front), CX, GY) }
  smoke(id, n = 9) { const [i, k] = id.split(".").map(Number), g = this.groups[i], [dx, dy, h] = g.list[k], l = this.l, r = l.rand; l.run((function* () { for (let j = 0; j < n; j++) { l.puff(g.x + dx - CX + (r() < .5 ? 0 : 1), g.y + dy - h - 2 - GY, {vx: .16 * (r() - .5), vy: -.55 - .2 * r(), g: -.004, slow: .985, life: 20 + Math.floor(16 * r()), m: M.rim, lift: -.6, fade: .07}); yield 2 } })()) }
  puts(id, sound = "paper") { this.out.add(id); this.shade.add(id); this.smoke(id); this.says(sound, .5) }
  *to(o, goal, n, how = ease.both) { yield* this.l.to(o, goal, n, how) }
  *play() {
    const l = this.l, s = l.s, me = this, r = l.rand; l.busy.rare = true
    // Nobody sees it come: the wall behind him gets a little warmer, and he has a shadow, as one has by candlelight. It breathes with him, and when he wets his claw and turns the page, it does too
    this.his.k = 1; l.run(this.to(this, {light: 1}, 34)); yield 12; l.stop("mid"); l.stop("armR"); l.stop("right"); l.busy.armR = false; Object.assign(s.right, {tip: 8, y: -1, look: 0, jaw: 0, lid: 0, ear: 0}); if (s.armR.what !== "lie") set(s.armR, LIE.elbow, LIE.wrist, "lie"); yield 5
    yield* this.wets(); l.busy.armR = false; yield* l.leaf(); yield 5
    // The second time it doesn't. It sits there as it sat, and while his hand is up and he looks at nothing but his page, it looks round: first the one, then the other
    const same = JSON.parse(JSON.stringify({breath: 1, left: s.left, mid: s.mid, right: s.right, armL: s.armL, armR: s.armR, book: s.book})); this.man = {sits: {...rest(0), bats: [], staff: false, ...same}}; this.at = {...this.his}; this.his.k = 0; const page = l.run((function* () { yield* me.wets(); yield* l.leaf(); l.busy.armR = true; l.run(l.reading(), "mid") })()); yield 27
    const T = this.man.sits; for (const [h, tip, y, n] of [["right", 2, -3, 3], ["right", -4, -5, 14], ["left", -4, -5, 3], ["left", 4, -6, 9]]) { T[h].tip = tip; T[h].y = y; yield n } T.mid.down = 0; T.mid.read = 0; T.mid.y = -1; yield* l.until(page); yield 3
    // It lays the book aside, that is: there's no book any more. It gets up, slowly, as he does, and one sees all of it: three heads, the coat, the hands
    for (let k = 1; k <= 14; k++) { const e = ease.both(k / 14), b = Math.round(4 * (1 - e)) / 4; this.man = stands(b, {hunch: b * .8}); this.at = {x: lerp(HOME.x, 76, e), y: lerp(HOME.y, -24, e), z: lerp(HOME.z, .76, e), wide: lerp(HOME.wide, 1, e)}; yield 1 } yield 10
    s.left.lid = 1
    // Behind his chair, and only one head and an arm come out again. Once, slowly: the shadow of finger and thumb meets on the shadow of the flame, and in the picture in which they meet it's gone. And half a second later it's gone here
    yield* this.goes(76, 20, 2, .8); yield 4; const pinch = function* (id, way) { yield* me.reach(id, way); for (const v of [.4, .7]) { me.hands[0].shut = v; yield 2 } me.hands[0].shut = 1; me.shade.add(id); me.says("tap", .8); yield 11; me.puts(id) }
    yield* pinch("3.0", [[0, 4], [.2, 3], [.45, 3], [.7, 3], [.9, 3], [1, 12]]); s.right.ear = -.6; s.right.look = 2; l.run(this.flees()); yield 6; s.right.ear = 0; yield 10; this.hands[0].shut = .6; yield 2; this.hands[0].shut = 0; yield 14
    yield* pinch("3.1", [[.9, 3], [.8, 3], [.86, 3], [.95, 3], [1, 9]]); l.stop("mid"); s.mid.read = 0; s.mid.down = .3; s.mid.look = 1; yield 5; s.mid.down = 0; s.right.lid = 0; yield 16          // now he has looked up
    yield* this.reach("3.1", [[.6, 3], [.2, 3]]); this.hands = []; yield 3
    // Then it goes round behind his chair, and what it passes is out
    s.right.look = 0; this.waxed = false; const quick = ["5.2", "5.1", "5.0", "", "4.2", "4.1", "4.0", "2.1", "2.0"], back = ["", "", "1.2", "1.0", "1.4", "1.1", "1.3"], out = (list, every) => l.run((function* () { for (const id of list) { if (id) me.puts(id); yield every } })()); out(quick, 5); l.run((function* () { for (const v of [1, .5, 0, -.5, -1]) { s.mid.look = v; yield 9 } })()); yield* this.goes(20, -84, 4, .86)
    this.man = stands(0); yield 5; out(back, 6); s.mid.look = 0; yield* this.goes(-84, 100, 5, .98); this.glow = [176, 62, 128]; yield 6
    yield* this.grabs(); yield* this.plays_(); yield* this.ends(); l.busy.rare = false
  }
  // Along the wall: his own walk, a little larger with each step that brings it nearer to the light
  *goes(from, to, steps, z = this.at.z) { const n = steps * 11, z0 = this.at.z, d = Math.sign(to - from); this.hands = []; for (let i = 1; i <= n; i++) { const k = i / n; this.man = walks(i / 22 % 1, {flip: d > 0}); this.at = {x: lerp(from, to, k), y: -24, z: lerp(z0, z, k)}; this.glow[0] = lerp(this.glow[0], this.waxed ? 200 : CX + this.at.x * (this.at.x < 0 ? .9 : .8), .16); this.glow[1] = lerp(this.glow[1], this.waxed ? 92 : 78, .12); yield 1 } this.man = stands(0) }
  // He wets a claw on the Nose's tongue, as one does who has read for four hundred years, and lets the hand sink again
  *wets() {
    const {s} = this.l, a = s.armR, h = s.right; for (const [e, w, what, n, wide] of [[[61, -57], [54, -50], "lie", 2, 1], [[60, -55], [60, -58], "lift", 2], [[59, -54], [65, -68], "perch", 2], [[58, -54], [68, -79], "take", 2], [[57, -54], [66, -86], "take", 3]]) { set(a, e, w, what, {wide: wide || 0, half: .5}); yield n }
    h.tip = 4; h.jaw = .2; yield 2; for (const [w, j, n] of [[[64, -87], .4, 3], [[65, -88], .2, 2], [[64, -87], .4, 3], [[66, -86], 0, 3]]) { set(a, [57, -54], w, "take", {half: .5}); h.jaw = j; yield n } h.tip = 8
    for (const [e, w, what, n, wide] of [[[58, -54], [68, -78], "take", 2], [[59, -54], [64, -66], "lift", 2], [[60, -54], [59, -56], "lift", 1], [LIE.elbow, [54, -48], "lie", 2, 1]]) { set(a, e, w, what, {wide: wide || 0}); yield n } set(a, LIE.elbow, LIE.wrist, "lie")
  }
  // One of the bats has seen it. It wakes, and then it doesn't want to hang on that wall any more: over the chair, to the dark side, and in between two others
  *flees() {
    const l = this.l, b = l.flock[8]; if (!b || b.mode !== "hang" || b.wake || !b.r.kind) return; b.awake = true; yield* l.stirs(b); l.stop("bat8"); yield* l.drop(b); this.says("wings", .8); yield* l.fly(b, [[62, -134], [14, -168], [-40, -160]], 17, {last: 1}); b.r = {...b.r, x: -77, y: 19, flip: true}; yield* E.returns(l, b); b.awake = false
  }
  // Its arm goes out to the flame. way: how far it is out, and for how long. At 1 the claws are round the flame, and where they meet is the middle of it
  *reach(id, way) { const [tx, ty] = TIPS[id], z = this.at.z, X = (tx - z * 27 - CX - this.at.x) / z, Y = (ty - z - GY - this.at.y) / z; for (const [k, n] of way) { const w = [lerp(46, X, k), lerp(-37, Y + 24, k)]; this.man = stands(0, {armR: null, limb: [1, elbow(w, 1).map(q1), w.map(q1)], right: {tip: 4 - 6 * k, lid: 1, x: 4, y: -2 - k}, mid: {down: 0, read: 0, lid: 1, look: 1, tip: 0}}); this.hands = [{x: q1(w[0]), y: q1(w[1] - 24), shut: 0, down: .4 * (1 - k)}]; yield n } }
  // Its other hand, over the back of the chair. x, y: what its fingers are at, in the picture
  hold(x, y, grip = 1, down = .5) {
    const z = this.at.z, off = lerp(26, 13, grip), w = [-(x + off * z - CX - this.at.x) / z, (y - GY - this.at.y) / z + 24 - 6 * grip], far = Math.hypot(w[0] - 41, w[1] + 75.6), k = Math.min(1, 64 / far), W = [41 + (w[0] - 41) * k, -75.6 + (w[1] + 75.6) * k], lid = this.eyes ? .4 : 1, q4 = v => Math.round(v / 4) * 4
    this.man = stands(0, {armL: null, limb: [-1, elbow(W.map(q4), -1).map(q4), W.map(q4)], left: {tip: 8, lid: 1, x: 3, y: 0}, mid: {down: .5, read: 0, lid, look: -1, tip: 0}, right: {tip: this.eyes ? 8 : 0, lid: 1, x: 3, y: -2}}); this.hands = [{x: -q1(W[0]), y: q1(W[1] - 24), grip, down, flip: true}]
  }
  // Its hand comes over the back of the chair and closes behind his collar. He's read on all the while, or he pretends to
  *grabs() {
    const l = this.l, s = l.s, me = this; l.stop("left"); l.stop("right"); l.stop("armR"); l.stop("mid"); Object.assign(s.mid, {read: 1, down: 1, lid: .4, look: 0})
    l.run(this.to(this, {press: 1}, 16)); for (const [x, y, g, d, n] of [[176, 74, 0, .2, 3], [166, 58, 0, 0, 3], [154, 40, 0, -.1, 3], [144, 26, 0, -.2, 3], [135, 18, 0, 0, 3], [130, 17, 0, .3, 10]]) { this.hold(x, y, g, d); yield n } s.right.look = 2; s.right.ear = .9; yield 5
    this.hold(129, 26, .15, .5); yield 1; this.hold(128, 38, .4, .6); yield 1; this.hold(126, 48, 1, .6); this.says("cloth", 1.2); s.mid.lid = 0; s.mid.read = 0; s.mid.down = 0; s.left.ear = s.right.ear = .9; yield 9
    // up. First the cloth, then he, his legs drawn up; the book stays, lets go of his hand and lies on the seat
    this.hold(126, 40); s.up = 5; yield 1; this.hold(126, 30); s.up = 12; yield 1; s.up = 0; this.p = lift(); this.fell = {x: -10, y: -56, k: 0}; this.holds()
    l.run((function* () { yield 1; me.fell.y = -46; yield 1; me.fell = {x: -4, y: -37, k: 1}; me.says("laid") })()); yield* this.lifted(); yield* this.swings(27)
  }
  // Where he's held, there its hand is
  holds() { const [x, y] = this.p.at; this.hold(CX + TIP[0] + x, GY + TIP[1] + y + 3) }
  *moves(x, y, n, how = ease.both) { const p = this.p, [a, b] = p.at; for (let i = 1; i <= n; i++) { const k = how(i / n); p.at = [lerp(a, x, k), lerp(b, y, k)]; yield 1 } }
  *lifted() { const p = this.p; p.up = [.9, .9]; yield* this.moves(0, -15, 3, ease.out); yield 2; yield* this.moves(0, -8, 5); p.up = [.1, .1]; yield 2 }
  // It looks at what it has there. The hand turns a little, one way and the other, and he goes after it from the shoulders down
  *swings(n, k = 3.4) { const p = this.p, [x, y] = p.at; for (let i = 1; i <= n; i++) { p.at = [lerp(x, k * Math.sin(i * .3), Math.min(1, i / 8)), lerp(y, -8 + .8 * Math.sin(i * .6), Math.min(1, i / 8))]; yield 1 } }
  // His breath: cold and heavy, out of his mouth to the side, and then it sinks
// Out of the snout, down past the hand and over the flame of the skull: long pale wisps, in front of him, the first ones thin and the last ones too
  *breathes() { const r = this.l.rand; for (let i = 0; i < 17; i++) { for (let j = i < 2 || i > 14 ? 1 : 3; j > 0; j--) this.air.push({t: 0, n: 23 + Math.floor(5 * r()), x: 5 * r() - 2.5, y: 3 * r() - 1.5, w: r() < .3 ? 2 : 3, h: r() < .25 ? 2 : 1, wave: 6.3 * r()}); yield 1 } }
  blows() { this.air = this.air.filter(a => ++a.t < a.n) }
  // Where such a wisp is: a curve through four points, and it spreads as it goes
  wisps(stage) { for (const a of this.air) { const t = a.t / a.n, u = 1 - t, of = k => u * u * u * WAY[0][k] + 3 * u * u * t * WAY[1][k] + 3 * u * t * t * WAY[2][k] + t * t * t * WAY[3][k], wide = .4 + 1.1 * t; stage.dot(CX + of(0) + a.x * wide + 1.2 * Math.sin(a.wave + 7 * t), GY + of(1) + a.y * wide, M.breath, t > .8 ? 5.4 : 7.9, t < .15 || t > .85 ? Math.max(1, a.w - 1) : a.w, a.h) } }
  // It shows him round: a bow, another one, and then he has to dance. Three faces that have nothing to do with it
  *shows() {
    const p = this.p; for (const d of [0, 1]) { p.bow = 1; p.arms = d ? [[-14, -78], [64, 56]] : [[64, 56], [-14, -78]]; yield* this.moves(d ? 4 : -4, -13, 2); yield* this.moves(d ? 3 : -3, 1, 4); yield 9 - 3 * d; p.bow = 0; p.arms = ["hangs", "hangs"]; yield* this.moves(0, -11, 4); yield 6 - 3 * d }
    const left = ["0.0", "0.3", "0.4", "0.2", "0.1", "7.1", "7.0", "6.1", "6.0"], STEPS = [[-11, -4, [[114, 166], [62, 24]], [1.3, 0], [-8, 5]], [1, -13, [[70, 36], [70, 36]], [.35, .45], [4, -4]], [11, -4, [[62, 24], [114, 166]], [0, 1.3], [-5, 8]], [-1, -14, [[108, 160], [108, 160]], [.95, .95], [5, -5]]]; let i = 0
    for (let k = 0; k < 13; k++) { const [x, y, arms, up, tips] = STEPS[k % 4], n = k < 5 ? 6 : k < 10 ? 5 : 4; Object.assign(p, {arms, up, tips}); if (k % 2) this.says("claws", .7); if (k > 1 && k !== 7 && left[i]) this.puts(left[i++]); yield* this.moves(x, y, 3); if (n > 3) yield* this.moves(x * .8, y - 1, n - 3) }
    Object.assign(p, {arms: ["hangs", "hangs"], up: [.1, .1], tips: [0, 0]}); yield* this.moves(0, -8, 4); yield* this.swings(14, 2.4)
  }
  *plays_() {
    yield 1; yield* this.shows()
    // One flame is left, the one on the skull, beside the one who sleeps. The thing on the wall comes nearer, bends over him, and opens its eyes, one and then the other
    const from = {...this.at}, l = this.l, p = this.p; l.run(this.swings(150, 1.6), "hangs"); for (let k = 1; k <= 30; k++) { const t = ease.both(k / 30); this.at = {x: lerp(from.x, 86, t), y: lerp(from.y, 42, t), z: lerp(from.z, 1.36, t)}; if (k === 20) this.eyes = 1; if (k === 28) this.eyes = 2; yield 1 } void p; yield 9
  }
  *ends() {
    const l = this.l, s = l.s, me = this; l.stop("stone"); for (let i = 0; i < 5; i++) s.stone["s" + i] = 0
    // The Old One has slept through all of it. He breathes in, and the flame leans towards him
    const p = this.p; for (let k = 1; k <= 12; k++) { p.jaws[0] = .5 * ease.out(k / 12); p.lift = -Math.round(3 * k / 12); s.draught[8] = k < 4 ? 0 : 1; yield 1 } yield 3
    // and out. One sees it, pale, on its way down to the skull. The flame leans away, stands up once more, and is gone
    this.says("breath", 1.4); l.run(this.breathes()); s.draught[8] = 0; for (let k = 1; k <= 14; k++) { p.lift = -Math.round(3 * (1 - k / 14)); p.jaws[0] = k < 9 ? .5 : .5 * (1 - (k - 8) / 6); yield 1 }
    yield 11; for (const [v, n] of [[-1, 3], [-2, 7], [-1, 2], [0, 6], [-2, 4]]) { s.draught[8] = v; yield n } this.puts("8.0", "none"); s.draught[8] = 0; this.eyes = 0; this.silent = true; this.c.ear?.empties?.(90); for (let k = 0; k < 3; k++) { this.light = [.5, .2, 0][k]; yield 1 }
    this.black = 1; this.air = []; l.stop("hangs"); l.run(this.moved()); yield 9; this.p = null; this.man = null; this.hands = []; this.fell = null; Object.assign(s.left, {lid: 1, tip: -12, x: 5, y: -3, ear: 0}); Object.assign(s.mid, {lid: 0, read: 0, down: 0, look: 0}); Object.assign(s.right, {lid: 0, look: 0, ear: 0, tip: 8, x: 3, y: -1}); this.says("thud"); l.onFeel?.("thud"); s.sag = 2; yield 3; s.sag = 0; s.left.lid = 0; yield 12; s.mid.lid = 1; s.right.lid = 1; yield 3; s.mid.lid = s.right.lid = 0; yield 5
    // A spark. The light is in his own hand now, and behind him, on the other side, sits his shadow, as is right and proper
    set(s.armR, [55, -54], [62, -89], "grip"); this.candle = {x: 71, y: -108, n: 0}; const flick = l.run((function* () { for (let n = 0; ; n++) { if (me.candle) me.candle.n = n; yield 3 } })(), "wick"); this.at = {x: 0, y: 0, z: 1}; this.glow = [58, 82, 104]; this.his = {x: -66, y: -24, z: .84, k: 1}; this.press = 0; this.silent = false; this.says("set", .3); s.mid.look = 1; for (const v of [.2, .1, .5, .35, .8]) { this.light = v; this.black = v > .3 ? 0 : .5; yield 2 }
    this.light = .9; yield 9; s.mid.look = -1; yield 13; s.mid.look = 0
    // The candles come back, the nearest first. He puts his own away behind the arm of the chair, and with it the shadow goes round to its place
    const back = ["8.0", "6.0", "7.0", "6.1", "7.1", "0.4", "1.4", "0.3", "1.0", "0.1", "1.2", "0.2", "1.1", "0.0", "1.3", "4.0", "5.0", "4.1", "5.1", "4.2", "5.2", "2.0", "3.0", "2.1", "3.1"]; l.run((function* () { for (const id of back) { me.out.delete(id); me.shade.delete(id); yield 2 } })()); yield 8
    l.run((function* () { for (let k = 1; k <= 26; k++) { const t = ease.both(k / 26); if (t < .5) me.his = {x: lerp(-66, 30, 2 * t), y: -24, z: .84, wide: lerp(1, .7, 2 * t), k: 1}; else { me.his.k = 0; me.man = {count: me.count = {a: 0, b: 0, c: 0, d: 0, way: -1, tip: 0}}; me.at = {raw: [VIEW[0] - 40 * (2 - 2 * t), ...VIEW.slice(1)]} } me.glow = [lerp(58, 208, t), lerp(82, 60, t), lerp(104, 112, t)]; me.light = lerp(.9, STAYS, t); yield 1 } })())
    for (const [e, w, dy, n] of [[[57, -54], [64, -78], 11, 3], [[59, -54], [64, -66], 22, 3], [[60, -54], [62, -55], 34, 3]]) { set(s.armR, e, w, "grip"); this.candle.y = -108 + dy; yield n } this.candle = null; l.stopIt(flick); set(s.armR, LIE.elbow, LIE.wrist, "lie", {wide: 1}); yield 3; s.armR.wide = 0
    Object.assign(s.mid, {down: .5, lid: .4}); yield 4; Object.assign(s.mid, {down: 1, read: 1}); yield 14; l.run(l.alive(), "stone"); l.run(E.resumes(l)); yield 10
    // He reads. On the wall his heads draw apart, one after the other, as if somebody was counting them. And then there's one more
    const n = this.count; for (const k of ["a", "c", "b"]) { l.run(this.to(n, {[k]: 1}, 9)); yield 6 } yield 7; yield* this.to(n, {d: 1}, 18); yield 6; n.tip = -8; yield 10
  }
  // His shadow stays on the wall, as he sits there; when he gets up it pales. It has one head too many, and now and then that one looks about
  leaves() { const me = this, from = this.l.n, c = this.count = {a: 1, b: 1, c: 1, d: 1, way: -1, tip: -8}; this.man = {count: c}; this.his.k = 0; this.at = {raw: VIEW}; return {paint(stage, s, draw) { me.light = Math.max(0, Math.min(STAYS, me.light + (me.l.up || s.away ? -1 : 1) * STAYS / 24)); if (!me.light) return draw(stage, s); const n = (me.l.n - from) % 700; c.way = n < 40 ? -1 : n < 43 ? 0 : n < 150 ? 1 : n < 153 ? 0 : -1; c.tip = n < 40 || n > 360 && n < 450 ? -8 : n > 600 ? 4 : 0; me.paint() }, drops() { me.drops() }} }
  drops() { this.glass.drops() }
}
Below.prototype.stand = stands; Below.prototype.walk = walks
export default {Below}
