// The light in the cave: small shaders that turn "what is it made of, which way does it face" into a few colours.
import {MAT as M} from "/paint.js"
const c = {
  [M.fur]: "0a070c 120e16 1b171f 2b2531 443b4d 7a5a62 c07a5c f3b987", [M.mane]: "0e0b12 1b171f 2b2531 3a3242 5a4c62 8f6a6c cf8d6a f8c894",
  [M.coat]: "12050b 220912 4a1022 6b1a30 8f2438 b83a3c e2683f ffab62", [M.lining]: "0c0408 1c060f 330b19 4a1022 6b1a30 8f2438 b84a3c e58a4c",
  [M.gold]: "2a1810 54391c 8a6228 a67c35 d9ae4f f0cb6c ffe59a fff8d8", [M.lace]: "3b3342 6d6079 9c90a8 d3c8dc f6f2f8 fff2e2 ffe9c8 ffffff",
  [M.claw]: "1d1722 352c3d 5a4e66 8d7f9c a999b2 cdb0a8 efc79c ffe6bd", [M.bone]: "6b5f58 9a8b7d c9b99c e2d5bc f1e8d5 fff4e0 ffffff ffffff",
  [M.nose]: "040306 07050a 0b080d 141018 2b2531 5a4350 a87a6a f0c8a0", [M.ear]: "2a0810 4f0d1c 8e1f33 c4213b dc3548 f2584f ff8a62 ffc08a",
  [M.throat]: "26060d 3d0b16 5a1020 8c1a2f b81a33 d8403c f27a4c ffb070", [M.wood]: "0a0709 150f12 231920 35262b 4f383a 7a5145 b87a55 eeb27a",
  [M.iron]: "120f16 231d29 3a3242 5a4e66 857892 b9a5ac e8c9a4 fff0d0", [M.sheet]: "3a2c2a 6e5647 a88a6c d8c09a efe6d4 f8edd2 ffedc0 fff8e0",
  [M.rock]: "070509 0c090f 130f17 1c1621 2a2029 45302f 7d4a34 c97f49", [M.moss]: "050407 08060b 0d0a11 141019 1f1822 33252a 5c3830 96603d",
  [M.rim]: "1a151f 2a2331 453b50 6d6079 8d7f9c b08e90 dba582 ffd09a", [M.snout]: "0c090f 18131c 28212f 373041 51465c 86666b c88a68 f6c08a",
  [M.bat]: "0c090e 141018 1b171f 211b27 2f2736 5a4450 a06a58 e0a070", [M.batSkin]: "120e16 1d1822 2b2531 332c3b 443a4e 73555e b67a60 eeb07c",
  [M.batArm]: "1e1824 302838 443b4d 514559 6d5f77 97757a cf966f f8c48a", [M.batRim]: "2b2433 473d52 6d6079 7d6f8b 9685a5 b99a9d e0ae88 ffd8a4",
  [M.batEar]: "5a0f1e 8e1f33 c4213b d12c45 e4404f f56555 ff9468 ffc490", [M.char]: "050304 0a0607 120a0a 1e100e 3a1a12 74301a c05a26 ff9a48",
  [M.dark]: "050407 07050a 0a070d 100c14 19131f 2a1e26 472e2c 70452f", [M.ink]: "120a10 1d0f16 2c141d 4a1c26 6e2730 8f3138 b8443c e27a4c",
  [M.water]: "0c1418 14262b 24444a 3f7174 6fb0ae 8fe3e0 c6f6f2 ffffff", [M.white]: "241f2a 3c3545 6d6079 a99cb4 d8cede f6f2f8 ffffff ffffff"}
const rgb = h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
// The fire tells where a file comes from. These three are the only place where that is written down.
export const FIRE = {
  box: {name: "red", tones: ["4a0614", "b80f2a", "ff2f3e", "ff8a68", "fff1de"]},
  go: {name: "blue", tones: ["0b1550", "1c3fd0", "3a8dff", "96d8ff", "f0fbff"]},
  thor: {name: "green", tones: ["06321f", "0c8450", "2fd884", "a8ffc6", "f6fff0"]}}
export const LIGHTS = ["box", "go", "thor"]
export function palette() {                              // 8 steps wide; 32 rows for each light: embers, the cold crack, then the three fires
  const d = new Uint8Array(8 * 160 * 4), mix = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k), set = (row, i, v) => d.set([...v.map(x => Math.max(0, Math.min(255, Math.round(x)))), 255], (row * 8 + i) * 4)
  for (let m = 0; m < 32; m++) { const r = (c[m] || "000000 100810 200c18 401020 802030 c04040 ff8060 ffffff").split(" ").map(rgb); for (let i = 0; i < 8; i++) {
    const [x, y, z] = r[i], g = (x * .35 + y * .45 + z * .2) / 255, k = i / 7; set(m, i, r[i])
    set(m + 32, i, [x * (1 - .62 * k) + g * 60 * k, y * (1 - .3 * k) + g * 105 * k, z * (1 - .2 * k) + g * 105 * k])
    LIGHTS.forEach((n, l) => { const f = FIRE[n].tones.map(rgb), own = r[Math.min(4, i)], lum = Math.pow(g, .8) * 1.12, tint = lum < .3 ? mix([0, 0, 0], f[1], lum / .3) : lum < .62 ? mix(f[1], f[2], (lum - .3) / .32) : lum < .85 ? mix(f[2], f[3], (lum - .62) / .23) : mix(f[3], f[4], Math.min(1, (lum - .85) / .15)); set(m + 64 + 32 * l, i, mix(i < 4 ? r[i] : mix(r[i], own, .5), tint, Math.min(.86, Math.max(0, i - 1) * .17))) })
  } }
  return d
}
export const spriteV = `#version 300 es
in vec4 a; in vec4 b; out vec2 uv; out vec4 v; uniform vec2 size;
void main(){ uv = a.zw; v = b; gl_Position = vec4(a.x / size.x * 2. - 1., 1. - a.y / size.y * 2., 0, 1); }`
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
precision highp float; precision highp int; out vec4 o;
uniform vec2 size; uniform sampler2D far, mid, rock, near, live, ramp; uniform vec2 shift; uniform float time, wide;
uniform vec4 fire;      // where it burns, and how strong
uniform vec4 blaze;     // the flame itself: x, y of its foot, width, height
uniform vec4 ember;     // the light in the head of the staff
uniform vec4 cold;      // where the crack in the roof is, and how strong the light through it
uniform vec3 ring;      // the grooves: how far the fire has run, how hot they are, 1 = the other way round
uniform vec4 rift, rift2; uniform vec2 tear;     // rifts: middle, half the length, angle; and how far open they are
uniform float floorY; uniform vec3 tone[5]; uniform int light;
float h1(vec2 p){ p = fract(p * vec2(.1031, .11369)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
float n1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return .6 * n1(p) + .28 * n1(p * 2.1 + 7.) + .12 * n1(p * 4.3 + 3.); }
float bayer(ivec2 p){ int x = p.x & 3, y = p.y & 3; int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(m[y * 4 + x]) + .5) / 16. - .5; }
vec4 at(sampler2D t, ivec2 p, float move){ return texelFetch(t, ivec2(clamp(p.x + 12 + int(floor(shift.x * move + .5)), 0, int(wide) - 1), clamp(p.y + int(floor(shift.y * move * .5 + .5)), 0, int(size.y) - 1)), 0); }
// A rift: three claw marks in the air. Above 0 is inside, in blocks from the edge.
float claw(vec2 q, vec4 r, float open){
  float c = cos(r.w), s = sin(r.w); vec2 d = q - r.xy; float u = (d.x * c + d.y * s) / r.z, v = -d.x * s + d.y * c, best = -99.;
  for (int i = 0; i < 3; i++) { float f = float(i), off = i == 0 ? 0. : i == 1 ? -13. : 12., l = i == 0 ? 1. : i == 1 ? .66 : .54, w = i == 0 ? 11. : 3.6, x = (u - (i == 0 ? 0. : i == 1 ? .12 : -.14)) / l; if (abs(x) >= 1.) continue;
    float bend = 5. * (1. - x * x) - 2.5, rag = .62 + .75 * h1(vec2(floor(x * 11.), f * 7. + 3.)); best = max(best, w * open * pow(1. - x * x, .75) * rag - abs(v - off * (.35 + .65 * open) - bend)); }
  return best; }
vec3 beyond(vec2 q, float d, float b, vec4 r){            // what is seen through it: scraps of the other screen, torn into lines
  float row = floor(q.y / 2.), tick = floor(time * 15.), slip = (h1(vec2(row, tick)) > .72 ? (h1(vec2(row, tick + 9.)) - .5) * 26. : 0.); vec2 w = vec2(q.x + slip, q.y + time * 9.);
  float line = step(.42, h1(vec2(floor(w.x / 9.), floor(w.y / 7.)))) * step(mod(w.y, 7.), 2.6) * step(.18, h1(vec2(floor(w.x / 2.), floor(w.y / 7.) + 40.)));
  vec3 k = mix(vec3(.02, .045, .06), vec3(.05, .16, .18), step(.0, n1(w * .06) - .5 + b * .3)); if (line > 0.) k = h1(vec2(floor(w.y / 7.), 3.)) > .7 ? vec3(.72, .1, .2) : h1(vec2(floor(w.x / 9.), floor(w.y / 7.) + 9.)) > .6 ? vec3(.56, .89, .88) : vec3(.94, .9, .83);
  if (h1(vec2(row, tick * 1.3)) > .955) k = vec3(.56, .89, .88); return k; }
void main(){
  ivec2 p = ivec2(gl_FragCoord.x, size.y - gl_FragCoord.y); vec2 q = vec2(p) + .5; float b = bayer(p);
  float cut = -99.; vec4 which = rift; if (tear.x > 0.) cut = claw(q, rift, tear.x); if (tear.y > 0.) { float e = claw(q, rift2, tear.y); if (e > cut) { cut = e; which = rift2; } }
  vec4 g = at(near, p, -7.); float z = 46., amb = .0, dim = .8; int layer = 4;
  if (g.a == 0.) { g = texelFetch(live, ivec2(p.x, int(size.y) - 1 - p.y), 0); z = 10.; amb = .2; dim = 1.; layer = 3; }
  if (g.a == 0. && cut > 0.) { vec3 k = cut < 1.2 ? vec3(1., .93, .86) : cut < 2.3 ? vec3(1., .3, .3) : cut < 3.3 ? vec3(.72, .1, .2) : beyond(q, cut, b, which); o = vec4(k, 1); return; }
  if (g.a == 0.) { g = at(rock, p, 0.); z = 0.; amb = .13; dim = 1.; layer = 2; }
  if (g.a == 0.) { g = at(mid, p, 3.); z = -26.; amb = .11; dim = .9; layer = 1; }
  if (g.a == 0.) { g = at(far, p, 6.); z = -46.; amb = .1; dim = .85; layer = 0; }
  int m = int(g.r * 255. + .5); vec3 col;
  if (m == 25) { float l = g.a * 255. / 16. - 8.; col = l > 2.5 ? vec3(1., .83, .86) : l > .5 ? vec3(1., .184, .286) : l > -1.5 ? vec3(.7, .09, .17) : vec3(.36, .05, .1); }
  else if (m == 31) { float l = g.a * 255. / 16. - 8.; col = l > 1. ? vec3(.93, 1., .99) : l > -.5 ? vec3(.56, .89, .88) : l > -2. ? vec3(.27, .5, .51) : vec3(.12, .23, .25); }
  else if (m == 40) { float l = g.a * 255. / 16. - 8.; col = tone[l > 3. ? 4 : l > 1.5 ? 3 : l > 0. ? 2 : l > -1.5 ? 1 : 0]; }
  else if (m == 41) { float l = g.a * 255. / 16. - 8.; col = tone[l > 2. ? 3 : l > .5 ? 2 : l > -1. ? 1 : 0]; if (l > -1. && l <= .5) col *= .86; }
  else {
    vec2 n = g.gb * 2. - 1.; float lift = g.a * 255. / 16. - 8., t = 0.;
    if (m == 19) { t = g.g; n = vec2(0, -.4); lift = -.8; }
    if (m == 255) { n = vec2(0); lift = 0.; }
    vec3 N = vec3(n, sqrt(max(0., 1. - min(1., dot(n, n)))));
    vec3 L = vec3(fire.xy - q, 34. - z); float d = length(L), hot = fire.z * max(0., dot(N, L / d) * .85 + .15) * 1.25 / (1. + d * d / 3800.);
    bool ground = layer == 2 && q.y > floorY;
    if (layer < 3 && fire.z > .02 && !ground) {          // he throws his shadow on the rock behind him
      float k = (34. - 10.) / (34. - (layer == 2 ? -4. : layer == 1 ? -14. : -20.)); ivec2 i = ivec2(floor(fire.xy + (q - fire.xy) * k));
      if (i.x >= 0 && i.y >= 0 && i.x < int(size.x) && i.y < int(size.y)) { vec4 w = texelFetch(live, ivec2(i.x, int(size.y) - 1 - i.y), 0); int wm = int(w.r * 255. + .5); if (w.a > 0. && wm != 25 && wm != 31 && wm != 40 && wm != 255 && wm != 14 && wm != 26) hot *= .14; } }
    vec3 E = vec3(ember.xy - q, 22. - z); float e = length(E); float dull = ember.z * max(0., dot(N, E / e) * .8 + .2) / (1. + e * e / 420.);
    float spread = abs(q.x - cold.x - (q.y - cold.y) * .42) / (16. + (q.y - cold.y) * .3), shaft = max(0., 1. - spread * spread);
    float ice = cold.z * (max(0., dot(N, normalize(vec3(-.55, -.72, .42)))) * (.3 + (layer < 2 ? .55 : .5) * shaft) + (layer == 0 ? .16 * shaft : 0.));
    if (cut > -40.) { float r = max(0., 1. + cut / 40.) * (which == rift ? tear.x : tear.y); dull += r * r * .35; ice += r * r * .5; }
    if (layer == 4) { ice *= .5; hot *= .55; dull *= .5; }
    float lev = (amb + (hot + dull) * dim + ice) * 7.6 + lift * .55 + b * .7;
    if (layer < 2) { float mist = fbm(vec2(q.x * .021 - time * .045 + float(layer) * 9., q.y * .055)) * smoothstep(size.y * .5, size.y * .8, q.y) * 1.5; lev += floor(mist * 3. + b * .8) * .55; if (mist > .5) ice += .5; }
    if (m == 19 && ring.y > 0.) {                        // fire in the grooves, as far as it has got
      float w = ring.z > .5 ? 1. - t : t, on = step(w, ring.x), f = fbm(vec2(q.x * .11 + time * .9, q.y * .2 - time * .5)), head = smoothstep(.05, 0., abs(w - ring.x)) * step(.002, ring.x) * step(ring.x, .998);
      int s = int((on * ring.y * (.5 + .6 * f) + head * ring.y) * 5. + b * .8); if (s > 0) { o = vec4(tone[min(4, s - 1)], 1); return; } }
    int i = int(clamp(floor(lev), 0., 7.));
    if (m == 255) col = min(vec3(1), g.gba * (.42 + .13 * floor(lev)));
    else col = texelFetch(ramp, ivec2(i, m + (hot > ice * 1.1 && hot > dull * .8 && hot > .06 ? 64 + 32 * light : ice > dull && ice > .1 ? 32 : 0)), 0).rgb;
  }
  if (cut > -3.5 && layer < 3 && b + cut * .3 > -.75) col = cut > -1.4 ? vec3(.78, .1, .19) : vec3(.36, .05, .12);
  if (blaze.w > 1.) {                                    // the flame, in five colours and in blocks
    vec2 u = vec2((q.x - blaze.x) / blaze.z, (blaze.y - q.y) / blaze.w);
    if (u.y > -.16 && u.y < 1.3 && abs(u.x) < 1.6) {
      vec2 w = vec2(q.x * .13, q.y * .085 + time * 5.2); float a = fbm(w), c2 = fbm(w * 1.9 + 11.);
      float lean = (fbm(vec2(time * 1.7, 3.)) - .5) * 1.1 * u.y * u.y, body = 1. - abs(u.x - lean) / (.98 * pow(max(0., 1.04 - u.y), .62) + .03), foot = smoothstep(-.16, .04, u.y);
      float v = body * 1.15 * foot + (a - .52) * 1.5 * (.25 + u.y) + (c2 - .5) * .55 - u.y * .34; 
      bool held = layer == 3 && (m == 14 || m == 28 || m == 26 || m == 41 || m == 1 || m == 7); if (held) v = v * .75 - .3 - .3 * u.y;     // the letter stays to be seen inside the flame
      int k = int(floor(v * 5.4 + b * .5)); if (k > 0) col = tone[min(4, k - 1)]; } }
  o = vec4(col, 1);
}`
