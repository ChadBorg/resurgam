// Puts the pieces of the cave together, block by block, and lights them. One block is five dots of the Thor's screen.
import {MAT as M} from "./paint.js"
import * as L from "./light.js"
const rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
const LOW = 24
// So much of what was drawn stays in memory, in bytes, counted as what letting go of it really frees. KEEP: while he sits there, reads, has his habits and goes his rounds. What wasn't used for the longest time goes first.
// MORE: from the moment one of his big scenes is getting ready until it's over. SPACE: so much of that is still free when it begins, for what is only drawn while it plays. SPARE: and so much while he reads, so that hardly any picture has to make room for itself.
// EACH: what a part costs besides its numbers, three arrays, a name and its place in the list: 17 000 parts with 43 MB of numbers freed 59. BIT: ms, so long at most something is thrown out at once. store.mjs says how full it is, and whether anything is missing in the middle of a scene
export const KEEP = 48e6, MORE = 64e6, SPACE = 8e6, SPARE = 1e6, EACH = 900
const BIT = 1, STAYS = /^chair/          // his chair, with whoever of them sleeps on it: takes a slow device up to a tenth of a second, and all of them together are less than a megabyte
export const weighs = ({rows, list, dots}) => rows.byteLength + list.byteLength + dots.byteLength + EACH
// How a part lies in the store: every row only from its first to its last point, and every point as a number in the list of the part's colours. That's four tenths of what it is on the sheet
export function packs(s) {
  const {w, h} = s, d = new Uint32Array(s.data.buffer, s.data.byteOffset, w * h), rows = new Uint16Array(h * 2), at = new Map([[0, 0]]); let all = 0
  for (let y = 0; y < h; y++) { let a = 0, z = w; while (a < w && !d[y * w + a]) a++; while (z > a && !d[y * w + z - 1]) z--; rows[y * 2] = a; rows[y * 2 + 1] = z; all += z - a; for (let i = y * w + a, e = y * w + z; i < e; i++) if (!at.has(d[i])) at.set(d[i], at.size) }
  const list = Uint32Array.from(at.keys()), dots = new (list.length > 256 ? Uint16Array : Uint8Array)(all); for (let y = 0, k = 0; y < h; y++) for (let i = y * w + rows[y * 2], e = y * w + rows[y * 2 + 1]; i < e; i++) dots[k++] = at.get(d[i])
  return {w, h, ox: s.ox, oy: s.oy, more: s.more, rows, list, dots, bytes: weighs({rows, list, dots})}
}
export function opens({w, h, ox, oy, more, rows, list, dots}) {
  const d = new Uint32Array(w * h); for (let y = 0, k = 0; y < h; y++) for (let i = y * w + rows[y * 2], e = y * w + rows[y * 2 + 1]; i < e; i++) d[i] = list[dots[k++]]
  return {w, h, ox, oy, more, data: new Uint8Array(d.buffer)}
}
export class Stage {
  constructor(canvas, w, h) {
    this.canvas = canvas; this.kept = new Map(); this.lets(); canvas.width = w; canvas.height = h; this.w = w; this.h = h
    const g = this.g = canvas.getContext("webgl2", {antialias: false, alpha: false, depth: false, preserveDrawingBuffer: true, powerPreference: "low-power"}); if (!g) throw new Error("no webgl2")
    const prog = (v, f, names) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); g.attachShader(p, x) } names.forEach((n, i) => g.bindAttribLocation(p, i, n)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const a = g.getActiveUniform(p, i), n = a.name.replace("[0]", ""); u[n] = g.getUniformLocation(p, a.name) } return {p, u} }
    this.sprites = prog(L.spriteV, L.spriteF, ["a", "b"]); this.light = prog(L.lightV, L.lightF, ["a"])
    this.atlasSize = 2048; this.atlas = this.texture(this.atlasSize, this.atlasSize, null); this.empties()
    this.live = this.texture(w, h, null); this.fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.live, 0)
    this.ramp = this.texture(8, L.MATS * 6, L.palette()); this.layers = {}
    this.vb = g.createBuffer(); this.fan = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.fan); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
    this.v = new Float32Array(8 * 6 * 6000); this.n = 0
  }
  texture(w, h, data) { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, data); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t }
  layer(name, sheet) { if (this.layers[name]) this.g.deleteTexture(this.layers[name]); this.layers[name] = this.texture(sheet.w, sheet.h, sheet.data); this.wide = sheet.w }
  // The sheet of parts: big ones in rows from the top, small ones (flames, sparks, fingers) in low rows from the bottom, so that they don't take the room of a wing
  empties() { this.parts = new Map(); this.shelf = {x: 0, y: 0, h: 0}; this.low = {x: 0, y: this.atlasSize - LOW} }
  // Whatever was drawn stays in memory too, up to KEEP bytes. So a full sheet of parts is only laid out anew, and how he looks on his way can be drawn before he gets up.
  // When there's too much of it, what wasn't used for the longest time goes first (old, in that order), but nothing that somebody will need soon (needs) as long as there's anything else, and never what is pinned for a big scene (holds).
  // once: it never comes again just like this, so it isn't kept
  drawn(key, make, once) {
    const was = this.used(key); if (was) return opens(was)
    const s = make().trimmed(); if (once) return s; this.takes(key, packs(s)); return s
  }
  // A sheet that is packed already
  takes(key, p) { this.going.delete(key); this.bytes += p.bytes - (this.kept.get(key)?.bytes || 0); this.kept.set(key, p); this.used(key); if (this.bytes > this.limit) this.throws(this.limit, 40) }
  used(key) { if (this.going.delete(key)) return this.loses(key); const p = this.kept.get(key); if (p && !this.stays(key)) { this.past.delete(key); this.old.delete(key); this.old.add(key) } return p }
  // Will be needed soon, so it's among the last to go. Gives whether it's there. over: what it was needed for is over
  needs(key) { const p = this.used(key); this.soon.add(key); this.old.delete(key); return !!p }
  over() { this.past = this.adds(this.past, this.soon); this.soon = new Set() }
  stays(key) { return this.soon.has(key) || this.pins.has(key) || this.lent.has(key) || STAYS.test(key) }
  loses(key) { const p = this.kept.get(key); this.old.delete(key); if (p) { this.kept.delete(key); this.bytes -= p.bytes } }
  adds(to, more) { if (!to.size) return more; for (const k of more) to.add(k); return to }
  // ---- roomy: one of his big scenes is getting ready or plays, so there's more room (below.js says so in every moment)
  get limit() { return this.roomy ? MORE : KEEP }
  // One of his big scenes gets ready. who: which one. Whoever paints for it paints on what this gives: all it asks for is pinned until frees(). Never two at the same time: what another one had here goes first.
  // What the scene has brought leaves with it (pins). What was there before it only stays as long (lent)
  holds(who) {
    if (this.who !== who) { this.frees(); this.who = who } const {pins, lent} = this, is = key => { const p = !!this.used(key); if (p && !pins.has(key)) { lent.add(key); this.old.delete(key) } return p }
    return Object.assign(Object.create(this), {needs: is, takes: (key, p) => { if (!is(key)) { pins.add(key); this.takes(key, p) } }, drawn: (key, make, once) => { if (!once && !is(key)) pins.add(key); return this.drawn(key, make, once) }})
  }
  // It's over. What it has brought isn't there any more for anybody, and leaves the memory bit by bit (tidies)
  frees() { this.going = this.adds(this.going, this.pins); this.past = this.adds(this.past, this.lent); this.pins = new Set(); this.lent = new Set(); this.who = null }
  get leaving() { return this.going.size > 0 }
  // Throws out until no more than so many bytes are left, one bit of it: nobody notices that. true: there's more to throw out
  tidies(to = this.limit - SPARE) { const t = performance.now(); while (this.throws(to, 200)) if (performance.now() - t >= BIT) return true; return false }
  // looks: so many parts at once. past: they were needed, and now they're like all others. What is needed soon goes only when it's over the limit and there's nothing else
  throws(to, looks) {
    for (const k of this.going) { if (!looks--) return true; this.going.delete(k); this.loses(k) }
    for (const k of this.past) { if (!looks--) return true; this.past.delete(k); if (this.kept.has(k) && !this.stays(k)) this.old.add(k) }
    for (const k of this.old) { if (this.bytes <= to) return false; if (!looks--) return true; this.loses(k) }
    for (const k of this.soon) { if (this.bytes <= this.limit) return false; if (!looks--) return true; this.soon.delete(k); this.loses(k) }
    return false
  }
  // The memory is wanted for something else. What's on the sheet stays there
  lets() { this.kept.clear(); this.bytes = 0; for (const k of ["soon", "old", "past", "going", "pins", "lent"]) this[k] = new Set(); this.who = null }
  // A part on the sheet, laid there once. make gives how it's drawn
  part(key, make, once) {
    const was = this.parts.get(key); if (was) { this.used(key); return was }
    const s = this.drawn(key, make, once), {w, h} = s, small = h <= LOW, a = small ? this.low : this.shelf, all = this.atlasSize; if (a.x + w > all) { a.x = 0; if (small) a.y -= LOW; else { a.y += a.h; a.h = 0 } }
    if (this.shelf.y + Math.max(small ? 0 : h, this.shelf.h) > this.low.y) { this.empties(); this.spilled = this.n > 0; this.anew ||= this.spilled; return Stage.prototype.part.call(this, key, () => ({trimmed: () => s}), once) }          // it's painted already: whoever has hung something of his own over this isn't asked again
    const g = this.g; g.bindTexture(g.TEXTURE_2D, this.atlas); g.texSubImage2D(g.TEXTURE_2D, 0, a.x, a.y, w, h, g.RGBA, g.UNSIGNED_BYTE, s.data)
    const p = {u: a.x, v: a.y, w, h, ox: s.ox, oy: s.oy, more: s.more}; a.x += w; if (!small) a.h = Math.max(a.h, h); this.parts.set(key, p); return p
  }
  // A picture by somebody who lays out things of his own before the scene or after it. When the sheet began anew in the middle of it, some of that is gone, and he takes it for done: so all of it once more, and nobody has seen the first one
  whole(paint) { this.anew = false; paint(); if (this.anew) { this.spilled = false; paint() } }
  start() { this.n = 0 }
  push(x0, y0, x1, y1, u0, v0, u1, v1, b) { if (this.n + 48 > this.v.length) return; const v = this.v; let n = this.n; for (const [x, y, s, t] of [[x0, y0, u0, v0], [x1, y0, u1, v0], [x0, y1, u0, v1], [x1, y0, u1, v0], [x1, y1, u1, v1], [x0, y1, u0, v1]]) { v[n++] = x; v[n++] = y; v[n++] = s; v[n++] = t; v[n++] = b[0]; v[n++] = b[1]; v[n++] = b[2]; v[n++] = b[3] } this.n = n }
  sprite(p, x, y, {flip = false, down = false, lift = 0} = {}) { x = Math.round(x); y = Math.round(y); const X = flip ? x - (p.w - p.ox) : x - p.ox, Y = down ? y - (p.h - p.oy) : y - p.oy; this.push(X, Y, X + p.w, Y + p.h, flip ? p.u + p.w : p.u, down ? p.v + p.h : p.v, flip ? p.u : p.u + p.w, down ? p.v : p.v + p.h, [-1, flip ? -1 : 1, down ? -1 : 1, lift]) }
  dot(x, y, mat, lift = 0, w = 1, h = 1, nx = 0, ny = 0) { x = Math.round(x); y = Math.round(y); this.push(x, y, x + w, y + h, 0, 0, 0, 0, [mat, nx, ny, lift]) }
  finish(s) {
    const g = this.g, A = this.sprites, B = this.light, u = B.u
    g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.viewport(0, 0, this.w, this.h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.useProgram(A.p); g.uniform2f(A.u.size, this.w, this.h); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.atlas); g.uniform1i(A.u.atlas, 0)
    g.bindBuffer(g.ARRAY_BUFFER, this.vb); g.bufferData(g.ARRAY_BUFFER, this.v.subarray(0, this.n), g.DYNAMIC_DRAW); g.enableVertexAttribArray(0); g.enableVertexAttribArray(1); g.vertexAttribPointer(0, 4, g.FLOAT, false, 32, 0); g.vertexAttribPointer(1, 4, g.FLOAT, false, 32, 16); g.drawArrays(g.TRIANGLES, 0, this.n / 8)
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.useProgram(B.p); g.disableVertexAttribArray(1); g.bindBuffer(g.ARRAY_BUFFER, this.fan); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0)
    for (const [i, [n, t]] of [["far", this.layers.far], ["mid", this.layers.mid], ["rock", this.layers.rock], ["near", this.layers.near], ["live", this.live], ["ramp", this.ramp]].entries()) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(u[n], i) }
    g.uniform2f(u.size, this.w, this.h); g.uniform1f(u.wide, this.wide); g.uniform2f(u.shift, ...(s.shift || [0, 0])); g.uniform1f(u.time, s.time % 1000); g.uniform1f(u.floorY, s.floorY); g.uniform1f(u.pale, s.pale); g.uniform1f(u.gone, s.gone || 0)
    this.lamps = s.lamps; this.fire = s.fire          // rings.js reads them
    const lamps = s.lamps.slice(0, 24); g.uniform1i(u.count, lamps.length); if (lamps.length) { g.uniform4fv(u.lamp, lamps.flatMap(l => [l.x, l.y, l.z, l.r])); g.uniform2fv(u.how, lamps.flatMap(l => [l.k, l.own || 0])) }
    g.uniform4f(u.blaze, ...(s.blaze || [0, 0, 1, 0])); g.uniform4f(u.fire, ...(s.fire || [0, 0, 1, 0])); g.uniform3f(u.book, ...(s.book || [0, 0, 0])); g.uniform3f(u.ring, ...(s.ring || [0, 0, 0]))
    g.uniform4f(u.flash, ...(s.flash || [0, 0, 0, 1])); g.uniform4f(u.rift, ...(s.rift || [0, 0, 1, 0])); g.uniform4f(u.rift2, ...(s.rift2 || [0, 0, 1, 0])); g.uniform2f(u.tear, s.rift ? s.rift[4] : 0, s.rift2 ? s.rift2[4] : 0)
    const own = L.LIGHTS.indexOf(s.from || "box"); g.uniform1i(u.light, own); g.uniform3fv(u.tone, L.FIRE[L.LIGHTS[own]].tones.flatMap(rgb)); g.uniform3fv(u.warm, L.CANDLE.flatMap(rgb))
    g.drawArrays(g.TRIANGLES, 0, 3)
  }
}
