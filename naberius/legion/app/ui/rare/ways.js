// How he sits down again in the rare ones, and how what is approved goes a little faster there.
import {H, LIE} from "../scene.js"
import {set} from "../room-life.js"
import {ALWAYS} from "../heard.js"
const lerp = (a, b, k) => a + (b - a) * k, R = Math.round
// Down the same way he got up, only quicker: he sits, the book beside him. It swings up, tips over into his lap, and his hands come to lie where they lay before
export function* down(l) {
  const s = l.s, {left: x, mid: m, right: y, armL: L, armR: a, book: b} = s, heads = k => { m.y = R(lerp(2, 14, k)); x.y = R(lerp(-4, 9, k)); y.y = R(lerp(-1, 10, k)); x.tip = R(-10 - 3 * k); y.tip = R(8 + 4 * k) }, beside = (k, x, y, lean = 0) => Object.assign(b, {lift: 90, k, x, y, lean}); l.onSound?.("cloth")
  for (const up of [23, 20, 16, 11, 7, 4, 2]) { const k = (up - 1) / 23, w = [lerp(44, 43, k), R(lerp(-47, -36, k))]; heads(1 - k); Object.assign(s, {up, stands: (24 - up) / 12, tails: 1 - k, hunch: 1 - k}); m.down = .2 * (1 - k); set(L, [lerp(61, 55, k), lerp(-66, -51, k)], [53, up - 46], "press", {wide: 1}); set(a, [lerp(50, 47, k), lerp(-56, -50, k)], w, "case"); Object.assign(b, {lift: null, k: 1, x: 43, y: w[1] + 8, lean: 0}); yield 1 }
  Object.assign(s, {up: 0, stands: null, tails: 0, bare: 1, drawn: [1, 1], sag: 3}); for (const c of [1, .85, .6, .35, .15, 0]) { heads(c); Object.assign(s, {hunch: c, belt: c, give: c, slide: c === 1 ? .85 : c === .85 ? .4 : 0, sag: c > .7 ? 3 : c > .2 ? 1 : 0}); set(L, [59 + 2 * c, -54 - 10 * c], [53, -46], "lie", {wide: c > .4 ? 1 : 0}); set(a, [50, -56], [44, -47], "case"); beside(1, 43, -39); yield 1 }
  for (const [p, r] of [[1, .5], [1, 0], [.5, 0]]) { s.drawn = [p, r]; yield 1 } s.drawn = null; l.onSound?.("cloth"); m.look = 1; m.down = .5
  for (const [k, u, v, e, w, what, lean, n] of [[.9, 44, -37, [50, -55], [45, -45], "case", 2, 1], [.8, 42, -41, [49, -58], [43, -49], "case", -2, 1], [.5, 35, -48, [46, -63], [39, -56], "case", -3, 1], [.3, 23, -59, [58, -55], [46, -56], "rests", -2, 1], [.1, 13, -64, [56, -55], [38, -61], "rests", -1, 2]]) { beside(k, u, v, lean); set(a, e, w, what); yield n } m.look = 0; m.down = 1
  for (const [deg, u, v, w, bare] of [[72, 7, -67, [33, -64], 1], [56, 3, -68, [30, -65], .8], [40, 1, -69, [29, -66], .6], [28, 0, -68, [29, -65], .4]]) { Object.assign(b, {lift: deg, x: u, y: v, k: 0, lean: 0}); s.bare = bare; set(a, [55, -55], w, "rests"); yield 1 }
  Object.assign(b, {lift: null, tip: null, edge: true, lies: true, x: -1, y: -34, k: 0, lean: 0}); Object.assign(s, {bare: 0, belt: null, sag: 2}); set(a, [55, -54], [30, -68], "rests"); l.onSound?.("laid"); yield 2; s.sag = 0; m.down = .2; yield 4
  for (const [e, w, what, o, n] of [[[60, -55], [54, -51], "lie", {wide: 1}, 1], [[60, -58], [50, -58], "swing", {}, 2], [[59, -59], [42, -67], "swing", {}, 2], [[57, -57], [32, -71], "rests", {loose: 4}, 2], [[55, -55], [23, -69], "rests", {loose: 4}, 1], [[55, -54], [20, -64], "rests", {loose: 2}, 1]]) { set(L, e, w, what, o); yield n } L.loose = 0
  for (const [e, w, what, o, n] of [[[56, -55], [33, -73], "rests", {loose: 4}, 2], [[57, -57], [40, -73], "rests", {loose: 4}, 2], [[59, -59], [46, -67], "swing", {}, 2], [[60, -59], [51, -60], "swing", {}, 1], [[60, -57], [54, -52], "lie", {wide: .5}, 1]]) { set(a, e, w, what, o); yield n } set(a, LIE.elbow, LIE.wrist, "lie"); m.y = 0; m.lid = .4
}
// Everything in it goes so many times as fast. k: a number, or what it is after so many of its own moments
export function* quick(g, k) { let t = 0, all = 0; for (;;) { const r = g.next(); if (r.done) return r.value; const v = r.value || 1; all += v; t += v / (k.call ? k(all) : k); const n = Math.floor(t); if (n) { t -= n; yield n } } }
// Without the long pauses
export function* brisk(g, most = 6) { for (let r; !(r = g.next()).done;) yield Math.min(most, r.value || 1) }
// How much one hears of what's always there, the fires and the room: 1 as ever, 0 nothing. Whoever turns it down has to turn it up again, also when he's broken off
export const hum = (ear, k, over) => { (ear?.loops || []).forEach((id, i) => Shell.tune?.(id, {volume: (ALWAYS[i]?.[1] || 0) * k, over})); if (ear?.until) ear.until = k < 1 ? {breath: 1e4, drop: 1e4} : {breath: 90, drop: 260} }
// One beat of a wing as large as he is: what the flock's wings sound like, half as fast, and gone before it would beat a second time. What comes back is how one ends it, FLAP moments later
export const FLAP = 14, flap = (ear, v, pan, rate) => { if (!ear?.ready || ear.quiet) return null; const id = Shell.sound("wings", {volume: v, pan, rate}); return () => Shell.hush(id, 170) }
// The stone of the cave as it lies in the stage, to be changed: {data, w, h, gl}
export function stone(st) {
  const g = st.g, rock = st.layers.rock, gl = !!g?.createTexture, h = H; if (!gl) return {w: rock.w, h, gl, data: new Uint8Array(rock.data)}
  const w = st.wide, data = new Uint8Array(w * h * 4), f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, rock, 0); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, data); g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(f); return {data, w, h, gl}
}
