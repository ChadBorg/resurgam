// The light in the cave: small shaders that turn "what is it made of, which way does it face" into a few flat colours.
import {MAT as M, F} from "./paint.js"
// Eight steps from dark to lit for every material. The upper ones are what candle light makes of it.
const c = {
  [M.fur]: "07050e 100c1c 1b152e 2a2148 3f3268 604a8c 9a6a9e f0a890", [M.mane]: "0d0a18 1a142c 2a2146 3f3166 5c478c 806199 c08aa6 ffc4a4",
  [M.coat]: "1a0624 34082f 5c0b3a 8e103e c21c42 ee3a48 ff7048 ffb758", [M.lining]: "12041e 240628 3e0832 620b38 8e153e bb2a40 e85a48 ff9a55",
  [M.gold]: "2c0e22 5c2022 9a4a1a d4841c f8b92c ffdc50 fff294 ffffe6", [M.lace]: "322c62 564c92 867ac0 b8aee0 e2daf6 fff6f0 fff6d0 ffffff",
  [M.claw]: "191232 2f2458 4c3d82 7261ac 9f8cd0 cdb4e0 ffd8c4 fff2d4", [M.bone]: "3c2a4c 664866 9a7480 cfa890 f0d8ae fff2d2 ffffff ffffff",
  [M.nose]: "040208 0a0714 141026 241c40 40336a 8070b0 d8c8f0 ffffff", [M.ear]: "2c0424 5a0830 8e0e38 c41a40 ee3448 ff6058 ff9468 ffc88c",
  [M.throat]: "2a0420 500826 860e30 bc1a3a e83848 ff6458 ff9a66 ffcc88", [M.wood]: "0b0512 1c0b20 35122b 571d30 853032 ba5138 ea8a45 ffc765",
  [M.iron]: "100c20 221b3a 3c325c 5e5284 8a7cac b8aac8 ecd0b8 fff6dc", [M.sheet]: "3c2038 704048 a87850 dcae70 f4dca0 fff0c4 ffffdc ffffff",
  [M.rock]: "090616 130c28 1f1440 32205c 52316f 8a4566 cf6b48 ffad55", [M.moss]: "060412 0d0820 170e34 26184c 3e265e 683858 a8583e e89048",
  [M.rim]: "0a0616 140c26 1f143a 2e2052 463274 6c5098 a07ab0 e0b0b8", [M.snout]: "0f0b1c 1d1632 2f244e 463670 624d92 8668a0 c890a4 ffc8a0",
  [M.bat]: "0a0714 140e24 211736 342452 4e3874 745096 b47aa0 ffb898", [M.batSkin]: "1a0830 2e0e48 4a1662 6e237c 983690 c8549a f58a98 ffc49c",
  [M.batArm]: "1e1438 342456 523a7c 7656a2 a07ac2 cc9ccc f8c4b8 ffe4c0", [M.batRim]: "0a0616 140c26 1f143a 2e2052 463274 6c5098 a07ab0 e0b0b8",
  [M.batEar]: "4a0628 7e0c34 b5163c e02a46 fb5058 ff8468 ffb07c ffd8a0", [M.char]: "050208 0c0610 180a18 2a1020 4c1820 8c301c d8641c ffa83c",
  [M.dark]: "030208 06040e 0a0716 100b22 1a1230 2a1e46 44306a 6a5090", [M.ink]: "140818 240c20 3a1028 581430 801c36 ac303c d85c44 ffa055",
  [M.water]: "0c1418 14262b 24444a 3f7174 6fb0ae 8fe3e0 c6f6f2 ffffff", [M.white]: "241f2a 3c3545 6d6079 a99cb4 d8cede f6f2f8 ffffff ffffff",
  [M.page]: "14081c 2c1024 4e1e2a 7c3a30 b0683a d89c50 f6cc78 ffecb0", [M.tome]: "10061a 200a28 3a1034 5c183c 862a40 b24a44 e28048 ffbe62",
  [M.cwax]: "24041c 4c0624 80092a b8122e e82634 ff5238 ff9044 ffd070", [M.fossil]: "0e0a20 1d1538 34265a 55407c 84608f bf8a8c efc08a ffe9b0",
  [M.mist]: "070820 0d1136 141c50 1f2c6c 2e4190 4560b4 6c8cd4 a4c4f0", [M.breath]: "1a1620 2a2431 3d3546 574d62 7a6e86 a297ab c9c0cf ece6ef",
  [M.groove]: "05030c 0a0616 100a22 1a1030 2a1a44 4a2a50 7a4450 b87050", [M.gloss]: "1a0a08 38140f 6a2a18 a8522a e08a42 ffbf6a ffe2a0 fff6dc"}
const rgb = h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
// The fire tells where a file comes from. These three are the only place where that is written down.
export const FIRE = {
  box: {name: "red", tones: ["4a0614", "a80a28", "ff1f38", "ff7a70", "ffe9e4"], line: "#ff3b52"},
  go: {name: "blue", tones: ["0b1550", "1c3fd0", "3a8dff", "96d8ff", "f0fbff"], line: "#5aa2ff"},
  thor: {name: "green", tones: ["06321f", "0c8450", "2fd884", "a8ffc6", "f6fff0"], line: "#3fdc90"}}
export const LIGHTS = ["box", "go", "thor"]
export const CANDLE = ["7a1d08", "e0581a", "ffa033", "ffd772", "fff8dc"]          // an ordinary flame
export const MATS = 48                                      // rows for one kind of light
export function palette() {                              // 8 steps wide; MATS rows each: candle light, pale light, the book, then the three fires
  const d = new Uint8Array(8 * MATS * 6 * 4), mix = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k), set = (row, i, v) => d.set([...v.map(x => Math.max(0, Math.min(255, Math.round(x)))), 255], (row * 8 + i) * 4)
  for (let m = 0; m < MATS; m++) { const r = (c[m] || "000000 100810 200c18 401020 802030 c04040 ff8060 ffffff").split(" ").map(rgb); for (let i = 0; i < 8; i++) {
    const [x, y, z] = r[i], g = (x * .35 + y * .45 + z * .2) / 255, k = i / 7; set(m, i, r[i])
    set(m + MATS, i, i < 5 ? mix(r[i], [g * 96, g * 104, g * 255], .2) : mix(mix(r[4], [g * 96, g * 104, g * 255], .2), [178, 172, 255], .2 * (i - 4)))          // pale, a little violet
    set(m + 2 * MATS, i, i < 2 ? r[i] : mix(mix(r[i], r[Math.min(4, i)], .7), [60 + 235 * g, 6 + 70 * g, 20 + 66 * g], .12 + .1 * i))       // the red ink of the book
    LIGHTS.forEach((n, l) => { const f = FIRE[n].tones.map(rgb), own = r[Math.min(4, i)], lum = Math.pow(g, .8) * 1.12, tint = lum < .3 ? mix([0, 0, 0], f[1], lum / .3) : lum < .62 ? mix(f[1], f[2], (lum - .3) / .32) : lum < .85 ? mix(f[2], f[3], (lum - .62) / .23) : mix(f[3], f[4], Math.min(1, (lum - .85) / .15)); set(m + MATS * (3 + l), i, mix(i < 4 ? r[i] : mix(r[i], own, .5), tint, Math.min(.92, Math.max(0, i - 1.4) * .175))) })
  } }
  return d
}
export const spriteV = `#version 300 es
in vec4 a; in vec4 b; out vec2 uv; out vec4 v; uniform vec2 size;
void main(){ uv = a.zw; v = b; gl_Position = vec4(a.x / size.x * 2. - 1., 1. - a.y / size.y * 2., 0, 1); }`
// v: with x at 0 or more a plain block of material x; else a piece of the atlas, y and z below 0 say that it is mirrored, w lifts it.
export const spriteF = `#version 300 es
precision highp float; in vec2 uv; in vec4 v; out vec4 o; uniform sampler2D atlas;
void main(){
  if (v.x >= 0.) { o = vec4(v.x / 255., v.y * .5 + .5, v.z * .5 + .5, clamp((128. + v.w * 16.) / 255., .004, 1.)); return; }
  vec4 t = texelFetch(atlas, ivec2(floor(uv)), 0); if (t.a == 0.) discard;
  if (int(t.r * 255. + .5) != 255) { if (v.y < 0.) t.g = 1. - t.g; if (v.z < 0.) t.b = 1. - t.b; t.a = clamp(t.a + v.w * 16. / 255., .004, 1.); }
  o = t; }`
export const lightV = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0, 1); }`
export const lightF = `#version 300 es
precision highp float; precision highp int; out vec4 o; const float F = ${F.toFixed(2)};
uniform vec2 size; uniform sampler2D far, mid, rock, near, live, ramp; uniform vec2 shift; uniform float time, wide;
uniform int count; uniform vec4 lamp[24]; uniform vec2 how[24];      // where a light is and how far it reaches; how strong, and 1 = burns in the letter's colour
uniform vec4 blaze;     // the big flame: x, y of its foot, width, height
uniform vec4 fire;      // its light: x, y, depth, strength
uniform vec3 book;      // the red ink: x, y, strength
uniform float pale;     // the light from the end of the tunnel
uniform vec3 ring;      // the grooves: how far the fire has run, how hot they are, 1 = the other way round
uniform vec4 rift, rift2; uniform vec2 tear;     // rifts: middle, half the length, angle; and how far open they are
uniform float floorY; uniform vec3 tone[5]; uniform vec3 warm[5]; uniform int light; uniform float gone;
float h1(vec2 p){ p = fract(p * vec2(.1031, .11369)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
float n1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return .6 * n1(p) + .28 * n1(p * 2.1 + 7.) + .12 * n1(p * 4.3 + 3.); }
float bayer(ivec2 p){ int x = p.x & 3, y = p.y & 3; int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(m[y * 4 + x]) + .5) / 16. - .5; }
vec4 at(sampler2D t, ivec2 p, float move){ return texelFetch(t, ivec2(clamp(p.x + int(12. * F) + int(floor(shift.x * move * F + .5)), 0, int(wide) - 1), clamp(p.y + int(floor(shift.y * move * .5 * F + .5)), 0, int(size.y) - 1)), 0); }
// A rift: claw marks in the air. Above 0 is inside, in blocks from the edge.
float claw(vec2 q, vec4 r, float open){
  float c = cos(r.w), s = sin(r.w); vec2 d = q - r.xy; float u = (d.x * c + d.y * s) / r.z, v = -d.x * s + d.y * c, best = -99.;
  for (int i = 0; i < 3; i++) { float f = float(i), off = i == 0 ? 0. : i == 1 ? -.46 * r.z : .44 * r.z, l = i == 0 ? 1. : i == 1 ? .62 : .5, w = i == 0 ? r.z * .36 : r.z * .1, x = (u - (i == 0 ? 0. : i == 1 ? .14 : -.16)) / l; if (abs(x) >= 1.) continue;
    float bend = 6. * (1. - x * x) - 3., side = v > 0. ? 1. : 0., saw = abs(fract(x * (i == 0 ? 3.3 : 2.) + side * .5 + .3 * n1(vec2(x * 3., f + side * 9.))) * 2. - 1.), rag = .6 + .5 * saw + .25 * n1(vec2(x * 3. + 9., side * 7. + f)); best = max(best, w * open * pow(1. - x * x, .8) * rag - abs(v - off * (.35 + .65 * open) - bend)); }
  return best; }
vec3 beyond(vec2 q, float d, float b, vec4 r){            // what is seen through it: scraps of the other screen, torn into lines
  float row = floor(q.y / 2.), tick = floor(time * 15.), slip = (h1(vec2(row, tick)) > .74 ? (h1(vec2(row, tick + 9.)) - .5) * 24. : 0.); vec2 w = vec2(q.x + slip, q.y + time * 9.);
  float line = step(.42, h1(vec2(floor(w.x / 9.), floor(w.y / 7.)))) * step(mod(w.y, 7.), 2.6) * step(.18, h1(vec2(floor(w.x / 2.), floor(w.y / 7.) + 40.)));
  vec3 k = n1(w * .06) + b * .3 > .5 ? vec3(.04, .15, .17) : vec3(.015, .05, .065); if (line > 0.) k = h1(vec2(floor(w.y / 7.), 3.)) > .7 ? vec3(.72, .1, .2) : h1(vec2(floor(w.x / 9.), floor(w.y / 7.) + 9.)) > .6 ? vec3(.56, .89, .88) : vec3(.94, .9, .83);
  if (h1(vec2(row, tick * 1.3)) > .955) k = vec3(.56, .89, .88); return k; }
void main(){
  ivec2 p = ivec2(gl_FragCoord.x, size.y - gl_FragCoord.y); vec2 q = (vec2(p) + .5) / F; float b = bayer(p);
  float cut = -99.; vec4 which = rift; if (tear.x > 0.) cut = claw(q, rift, tear.x); if (tear.y > 0.) { float e = claw(q, rift2, tear.y); if (e > cut) { cut = e; which = rift2; } }
  vec4 g = at(near, p, -7.); float z = 46., amb = 0., dim = .55; int layer = 4;
  if (g.a == 0.) { g = texelFetch(live, ivec2(p.x, int(size.y) - 1 - p.y), 0); z = 8.; amb = .22; dim = 1.; layer = 3; }
  if (g.a == 0. && cut > 0.) { vec3 k = cut < 1.2 ? vec3(1., .95, .9) : cut < 2.4 ? vec3(1., .3, .3) : cut < 3.6 ? vec3(.72, .1, .2) : beyond(q, cut, b, which); o = vec4(k, 1); return; }
  if (g.a == 0.) { g = at(rock, p, 0.); z = 0.; amb = .16; dim = 1.; layer = 2; }
  if (g.a == 0.) { g = at(mid, p, 3.); z = -22.; amb = .17; dim = .9; layer = 1; }
  if (g.a == 0.) { g = at(far, p, 6.); z = -50.; amb = .3; dim = .5; layer = 0; }
  int m = int(g.r * 255. + .5); vec3 col; float own = g.a * 255. / 16. - 8.;
  if (m == 25) col = own > 2.5 ? vec3(1., .83, .86) : own > .5 ? vec3(1., .184, .286) : own > -1.5 ? vec3(.7, .09, .17) : vec3(.36, .05, .1);
  else if (m == 31) col = own > 1. ? vec3(.93, 1., .99) : own > -.5 ? vec3(.56, .89, .88) : own > -2. ? vec3(.27, .5, .51) : vec3(.12, .23, .25);
  else if (m == 40) col = tone[own > 3. ? 4 : own > 1.5 ? 3 : own > 0. ? 2 : own > -1.5 ? 1 : 0];
  else if (m == 42) col = warm[own > 3. ? 4 : own > 1.5 ? 3 : own > 0. ? 2 : own > -1.5 ? 1 : 0];
  else if (m == 41) { col = tone[own > 2. ? 3 : own > .5 ? 2 : own > -1. ? 1 : 0]; if (own > -1. && own <= .5) col *= .86; }
  else if (m == 43) {                                     // red ink: it crawls when you look
    float w = n1(vec2(q.x * .35 + time * .7, q.y * .5 - time * .23)) + .35 * n1(vec2(q.x * 1.7 - time * 1.9, q.y)), k = own * .7 + w * 2.2 * book.z + b * .3; col = k > 2.7 ? vec3(1., .55, .45) : k > 1.7 ? vec3(1., .2, .23) : k > .9 ? vec3(.78, .09, .15) : k > .2 ? vec3(.5, .05, .09) : vec3(.27, .04, .06); }
  else {
    vec2 n = g.gb * 2. - 1.; float lift = own, t = 0.;
    if (m == 19) { t = g.g; n = vec2(0, -.4); lift = -.8; }
    if (m == 255) { n = vec2(0); lift = 0.; }
    vec3 N = vec3(n, sqrt(max(0., 1. - min(1., dot(n, n)))));
    float hot = 0., other = 0.;
    for (int i = 0; i < count; i++) { vec3 L = vec3(lamp[i].xy - q, lamp[i].z - z); float d = length(L), r = lamp[i].w, e = 1. + d * d / (r * r), k = how[i].x * max(0., dot(N, L / d) * .82 + .18) / (e * sqrt(e)); hot += k * (1. - how[i].y); other += k * how[i].y; }
    if (fire.w > .02) {
      vec3 L = vec3(fire.xy - q, fire.z - z); float d = length(L), k = fire.w * max(0., dot(N, L / d) * .9 + .1) * 1.1 / (1. + d * d / 2700.);
      if (layer < 3 && q.y < floorY) {                      // he throws his shadow on the rock behind him
        float e = (fire.z - 8.) / (fire.z - (layer == 2 ? -4. : layer == 1 ? -14. : -20.)); ivec2 i = ivec2(floor((fire.xy + (q - fire.xy) * e) * F));
        if (i.x >= 0 && i.y >= 0 && i.x < int(size.x) && i.y < int(size.y)) { vec4 w = texelFetch(live, ivec2(i.x, int(size.y) - 1 - i.y), 0); int wm = int(w.r * 255. + .5); if (w.a > 0. && wm != 25 && wm != 31 && wm != 40 && wm != 42 && wm != 255 && wm != 14 && wm != 26) k *= .12; } }
      other += k; }
    if (m >= 20 && m <= 24) hot *= .55;
    if (m == 14 || m == 28) { other *= .42; hot *= .8; }
    float red = 0.; if (book.z > .01) { vec3 L = vec3(book.xy - q, 26. - z); float d = length(L); red = book.z * .62 * max(0., dot(N, L / d) * .95 + .05) / (1. + d * d / 800.); }
    float moon = pale * (max(0., dot(N, normalize(vec3(-.12, -.85, .3)))) * .3 + max(0., 1. - N.z * 1.25) * .25); if (layer < 3) moon *= 1.35;
    if (cut > -46.) { float r = max(0., 1. + cut / 46.) * (which == rift ? tear.x : tear.y); r *= layer < 3 ? r * r : r * r * .13; red += r * .3; moon += r * .16; }
    if (layer == 4) { moon *= .5; red *= .4; }
    hot = 1. - exp(-hot * 1.15); other = (1. - exp(-other * .95)) * .84; hot *= .74; if (m == 32) red *= .25; float all = hot + other + red, lev = (amb + all * dim + moon) * 7.2 + lift * .5 + b * (m == 3 || m == 4 ? .34 : m == 15 || m == 35 ? .3 : m == 36 ? .9 : 0.);
    if (layer < 2) { float mist = fbm(vec2(q.x * .021 - time * .045 + float(layer) * 9., q.y * .055)) * smoothstep(size.y / F * .4, size.y / F * .72, q.y) * 1.5; if (layer == 0) { lev = lift + 2.8 * pale + b * .34 + all * 1.2; } lev += mist * 1.4; }
    if (m == 19 && ring.y > 0.) {                        // fire in the grooves, as far as it has got
      float w = ring.z > .5 ? 1. - t : t, on = step(w, ring.x), f = fbm(vec2(q.x * .11 + time * .9, q.y * .2 - time * .5)), head = smoothstep(.05, 0., abs(w - ring.x)) * step(.002, ring.x) * step(ring.x, .998);
      int s = int((on * ring.y * (.5 + .6 * f) + head * ring.y) * 5. + b * .8); if (s > 0) { o = vec4(tone[min(4, s - 1)], 1); return; } }
    int i = int(clamp(floor(lev), 0., 7.)), row = other > max(hot, red) * .8 && other > .04 ? 3 + light : red > hot * .8 && red > .12 && (q.y < book.y - 4. || cut > -46.) ? 2 : hot * dim > moon * .8 && hot > .05 ? 0 : 1;
    if (m == 255) col = min(vec3(1), g.gba * (.42 + .13 * floor(lev)));
    else col = texelFetch(ramp, ivec2(i, m + ${MATS} * row), 0).rgb;
  }
  if (cut > -3.5 && layer < 3 && b + cut * .3 > -.75) col = cut > -1.4 ? vec3(.78, .1, .19) : vec3(.36, .05, .12);
  if (blaze.w > 1.) {                                    // the flame, in five colours and in blocks
    vec2 u = vec2((q.x - blaze.x) / blaze.z, (blaze.y - q.y) / blaze.w);
    if (u.y > -.16 && u.y < 1.02 && abs(u.x) < 1.7) {
      vec2 w = vec2(q.x * .13, q.y * .085 + time * 5.2); float a = fbm(w), c2 = fbm(w * 1.9 + 11.);
      float lean = (fbm(vec2(time * 1.7, 3.)) - .5) * 1.1 * u.y * u.y, body = 1. - abs(u.x - lean) / (1.06 * pow(max(0., 1.04 - u.y), .56) + .03), foot = smoothstep(-.16, .04, u.y);
      float v = body * 1.15 * foot + (a - .52) * 1.5 * (.25 + u.y) + (c2 - .5) * .55 - u.y * .34;
      bool held = layer == 3 && (m == 14 || m == 28 || m == 26 || m == 41 || m == 1 || m == 7 || m == 17); if (held) v = v * .95 - .34 - .9 * smoothstep(.0, .34, u.y);     // the letter stays to be seen inside the flame
      v += min(0., body) * 1.6; if (layer == 3 && (m == 1 || m == 7 || m == 17) && q.y > blaze.y - 20.) v = -1.;      // his fingers stay in front of it
      int k = int(floor(v * 5.8 + b * .1 - .35)); if (k > 0) col = tone[min(4, k - 1)]; } }
  o = vec4(col * (1. - gone), 1);
}`
