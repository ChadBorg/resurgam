// What the rare ones do with the cave's own picture: the same picture in another light, the black shape of some of its pieces, and one pass of their own over all of it, block by block as everything here.
// Nothing in stage.js knows of it: it is asked to draw as ever, and what comes out is taken from it.
import {lightV} from "../light.js"
export const HIM = /^(trunk|yoke|lap|figure|sleeve|side|mid|arm|front|vee|edge|tipped|lifted|carried|goer|shut|open|closing|own)/
const INTRO = `#version 300 es
precision highp float; precision highp int; out vec4 o; uniform vec2 size; uniform float time;
ivec2 up(vec2 q){ return ivec2(int(q.x), int(size.y) - 1 - int(q.y)); }
bool on(vec2 q){ return q.x >= 0. && q.y >= 0. && q.x < size.x && q.y < size.y; }
float bayer(ivec2 p){ int x = p.x & 3, y = p.y & 3; int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(m[y * 4 + x]) + .5) / 16. - .5; }
float h1(vec2 p){ p = fract(p * vec2(.1031, .11369)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
float n1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
`
export class Glass {
  constructor(stage) { this.st = stage; this.g = stage.g; this.tex = {}; this.fb = {}; this.progs = {} }
  get w() { return this.st.w } get h() { return this.st.h }
  texture(name, w = this.w, h = this.h, data = null) { const was = this.tex[name]; if (was && !data) return was; if (was) this.g.deleteTexture(was); return this.tex[name] = this.st.texture(w, h, data) }
  // What's on the canvas now, kept under a name
  grab(name) { const g = this.g; g.activeTexture(g.TEXTURE0); if (!this.tex[name]) { const t = this.texture(name); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB8, this.w, this.h, 0, g.RGB, g.UNSIGNED_BYTE, null) } g.bindTexture(g.TEXTURE_2D, this.tex[name]); g.bindFramebuffer(g.FRAMEBUFFER, null); g.copyTexSubImage2D(g.TEXTURE_2D, 0, 0, 0, 0, 0, this.w, this.h) }
  // Draws the scene once. lights: {name: s => s}, each gives the picture in another light, kept under its name. shapes: {name: key => bool}, the pieces whose shape is kept
  scene(draw, s, {lights = {}, shapes = {}} = {}) {
    const st = this.st, P = Object.getPrototypeOf(st), runs = Object.fromEntries(Object.keys(shapes).map(k => [k, []])); let key = ""
    st.start = () => { P.start.call(st); for (const k in runs) runs[k].length = 0 }; st.part = (k, make) => { const p = P.part.call(st, k, make); p.key = k; return p }
    st.sprite = (p, x, y, o) => { const a = st.n; P.sprite.call(st, p, x, y, o); key = p.key || ""; for (const k in runs) if (shapes[k](key, x, y)) runs[k].push(a, st.n) }
    st.finish = f => { for (const k in runs) this.shape(k, runs[k]); for (const k in lights) { P.finish.call(st, lights[k](f)); this.grab(k) } }
    try { draw(st, s) } finally { for (const k of ["start", "part", "sprite", "finish"]) delete st[k] }
  }
  // Some of the pieces alone, as they lie on the sheet of parts, in a texture as large as the picture
  shape(name, runs) {
    const st = this.st, g = this.g, A = st.sprites; let n = 0; for (let i = 0; i < runs.length; i += 2) n += runs[i + 1] - runs[i]; const v = new Float32Array(n); let at = 0; for (let i = 0; i < runs.length; i += 2) { v.set(st.v.subarray(runs[i], runs[i + 1]), at); at += runs[i + 1] - runs[i] }
    const t = this.texture(name); if (!this.fb[name]) { this.fb[name] = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.fb[name]); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0) }
    g.bindFramebuffer(g.FRAMEBUFFER, this.fb[name]); g.viewport(0, 0, this.w, this.h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); if (!n) return; g.useProgram(A.p); g.uniform2f(A.u.size, this.w, this.h); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, st.atlas); g.uniform1i(A.u.atlas, 0)
    g.bindBuffer(g.ARRAY_BUFFER, st.vb); g.bufferData(g.ARRAY_BUFFER, v, g.DYNAMIC_DRAW); g.enableVertexAttribArray(0); g.enableVertexAttribArray(1); g.vertexAttribPointer(0, 4, g.FLOAT, false, 32, 0); g.vertexAttribPointer(1, 4, g.FLOAT, false, 32, 16); g.drawArrays(g.TRIANGLES, 0, n / 8)
  }
  prog(name, body) {
    if (this.progs[name]) return this.progs[name]; const g = this.g, p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, lightV], [g.FRAGMENT_SHADER, INTRO + body]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(name + ": " + g.getShaderInfoLog(x)); g.attachShader(p, x) } g.bindAttribLocation(p, 0, "a"); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p))
    const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const a = g.getActiveUniform(p, i); u[a.name.replace("[0]", "")] = [g.getUniformLocation(p, a.name), a.type, a.size] } return this.progs[name] = {p, u}
  }
  // One pass over the picture. all: the values by name; a texture by the name it was kept under, "live" and "near" are the stage's own
  pass(name, body, all) {
    const g = this.g, {p, u} = this.prog(name, body); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, this.w, this.h); g.useProgram(p); g.disableVertexAttribArray(1); g.enableVertexAttribArray(0); g.bindBuffer(g.ARRAY_BUFFER, this.st.fan); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); let unit = 0
    for (const [k, v] of Object.entries({size: [this.w, this.h], time: 0, ...all})) { const at = u[k]; if (!at) continue; const [l, t, n] = at; if (t === g.SAMPLER_2D) { g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, v === "live" ? this.st.live : this.tex[v] || this.st.layers[v] || this.texture(v)); g.uniform1i(l, unit++) } else if (t === g.INT || t === g.BOOL) g.uniform1i(l, v); else if (t === g.FLOAT) n > 1 ? g.uniform1fv(l, v) : g.uniform1f(l, v); else if (t === g.FLOAT_VEC2) g.uniform2fv(l, v); else if (t === g.FLOAT_VEC3) g.uniform3fv(l, v); else g.uniform4fv(l, v) }
    g.drawArrays(g.TRIANGLES, 0, 3)
  }
  drops() { const g = this.g; for (const t of Object.values(this.tex)) g.deleteTexture(t); for (const f of Object.values(this.fb)) g.deleteFramebuffer(f); for (const {p} of Object.values(this.progs)) g.deleteProgram(p); this.tex = {}; this.fb = {}; this.progs = {} }
}
