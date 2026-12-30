// The light in the cave: small shaders that turn "what is it made of, which way does it face" into a few flat colours.
import {MAT as M} from "./paint.js"
// Eight steps from dark to lit for every material. The upper ones are what candle light makes of it.
const c = {
  [M.fur]: "09070b 110e15 1b171f 292330 3d3443 6d4b4e b06a50 f0b080", [M.mane]: "0e0b12 1b171f 2b2531 3a3242 554657 85605f c98563 f8c894",
  [M.coat]: "12050b 220912 420e1f 641830 862036 b0343a de6238 ffa65c", [M.lining]: "0c0408 1c060f 330b19 4a1022 6b1a30 8f2438 b84a3c e58a4c",
  [M.gold]: "2a1810 4a3118 7c5824 a67c35 d9ae4f f0cb6c ffe59a fff8d8", [M.lace]: "332b3a 5a4e64 8a7e9a c4b8cc ece4ea fff2e2 ffe9c8 ffffff",
  [M.claw]: "1d1722 352c3d 5a4e66 8d7f9c a999b2 cdb0a8 efc79c ffe6bd", [M.bone]: "6b5f58 9a8b7d c9b99c e2d5bc f1e8d5 fff4e0 ffffff ffffff",
  [M.nose]: "040306 07050a 0b080d 141018 2b2531 5a4350 a87a6a f0c8a0", [M.ear]: "2a0810 4f0d1c 8e1f33 c4213b dc3548 f2584f ff8a62 ffc08a",
  [M.throat]: "26060d 3d0b16 5a1020 8c1a2f b81a33 d8403c f27a4c ffb070", [M.wood]: "090608 120d10 1f151a 312026 4b2f2e 74463a a86848 dc9a68",
  [M.iron]: "120f16 231d29 3a3242 5a4e66 857892 b9a5ac e8c9a4 fff0d0", [M.sheet]: "3a2c2a 6e5647 a88a6c d8c09a efe6d4 f8edd2 ffedc0 fff8e0",
  [M.rock]: "070509 0c090f 130f17 1c1620 2b2028 4a302e 7d4a34 b87044", [M.moss]: "050407 08060b 0d0a11 141019 1f1822 33252a 5c3830 96603d",
  [M.rim]: "1a151f 2a2331 453b50 6d6079 8d7f9c b08e90 dba582 ffd09a", [M.snout]: "0c090f 18131c 28212f 373041 51465c 86666b c88a68 f6c08a",
  [M.bat]: "0c090e 141018 1b171f 211b27 2f2736 5a4450 a06a58 e0a070", [M.batSkin]: "15101a 211b27 2e2736 3b3345 4d4256 7d5b62 b67a60 eeb07c",
  [M.batArm]: "231c2a 362d40 4c4257 5c5069 76678a 97757a cf966f f8c48a", [M.batRim]: "332a3c 4d4259 6d6079 7d6f8b 9685a5 b99a9d e0ae88 ffd8a4",
  [M.batEar]: "5a0f1e 8e1f33 c4213b d12c45 e4404f f56555 ff9468 ffc490", [M.char]: "050304 0a0607 120a0a 1e100e 3a1a12 74301a c05a26 ff9a48",
  [M.dark]: "030204 050307 08060a 0c0910 141019 211820 38242a 5a3c30", [M.ink]: "120a10 1d0f16 2c141d 4a1c26 6e2730 8f3138 b8443c e27a4c",
  [M.water]: "0c1418 14262b 24444a 3f7174 6fb0ae 8fe3e0 c6f6f2 ffffff", [M.white]: "241f2a 3c3545 6d6079 a99cb4 d8cede f6f2f8 ffffff ffffff",
  [M.page]: "080405 0e0707 170c0b 22120f 341c16 50301f 7d5134 b98455", [M.tome]: "070406 10070b 1d0b12 2e1119 471a21 6b2d28 98492f cf7c48",
  [M.cwax]: "1c040a 3a0813 5e0d1d 8a1428 b51d30 d6382f f26a3c ffa75e", [M.fossil]: "0b090b 191416 2b2325 433739 5f4f4b 8a6c50 bd9264 e8c28c",
  [M.mist]: "0a070c 110d15 1a141f 251d2b 33293b 47394e 60506a 83728a", [M.breath]: "1a1620 2a2431 3d3546 574d62 7a6e86 a297ab c9c0cf ece6ef",
  [M.groove]: "040305 070508 0a080c 0f0c13 171219 2a1b1e 45291f 6b4028", [M.gloss]: "1a0a08 38140f 6a2a18 a8522a e08a42 ffbf6a ffe2a0 fff6dc",
  [M.lash]: "4a1420 6e2030 94384a c4586a c4586a c4586a d66a70 ee8a80",
  [M.tongue]: "2a0a14 4a1322 5e1a2c 7a2439 7a2439 7a2439 8f3045 a23a4c",
  [M.steel]: "060509 0e0d15 1b1a26 302e3e 514f64 817c99 bdb6cd ece8f2",
  [M.stick]: "0e0b0b 1e1817 332a27 4c4039 685a4d 85745f a98f70 d6b68c",
  [M.relic]: "0c080a 1c1212 38251d 5e4230 8c6845 b89260 dabd88 f2deae",
  [M.stale]: "0c0508 1d0d11 351a1e 50292d 6e3b3d 8a514e b36d5b dd9c7b"}          // bone that has lain by candles for a hundred years
// The black. It is that of his middle face (#17141b, light planes #211e28, depths #0f0d12 and #09070b), and everything dark in the cave has it: first by a candle, then away from one.
// By a coloured fire the steps above are used, so that he still lights up in it.
c[M.pelt] = c[M.fur]; c[M.muzzle] = c[M.snout]
const GORE = "1c0206 37040a 570710 780a17 9a0f1e be1a27 e86a62 ffe2da"
c[M.gore] = GORE
const BLACK = {
  [M.gore]: Array(4).fill(GORE),          // blood is the same dark red by a candle and away from one, never the red of his coat or of wax
  [M.lash]: Array(4).fill(Array(8).fill("c4586a").join(" ")),          // the shut eye of one who sleeps on a shoulder: seen in every light
  [M.tongue]: Array(4).fill("2a0a14 4a1322 5e1a2c 7a2439 7a2439 7a2439 8f3045 a23a4c"),          // the same in every light but a coloured one, or a drop of blood seems to hang from it
  [M.pelt]: ["09070b 0f0d12 17141b 211e28 211e28 211e28 3a2420 6a4030", "09070b 0f0d12 17141b 211e28 211e28 211e28 211e28 211e28"], [M.muzzle]: ["09070b 0f0d12 1b1821 211e28 211e28 211e28 3a2420 6a4030", "09070b 0f0d12 1b1821 211e28 211e28 211e28 211e28 211e28"],
  [M.bat]: ["09070b 0f0d12 17141b 17141b 211e28 211e28 3a2420 6a4030", "09070b 0f0d12 17141b 17141b 211e28 211e28 211e28 211e28"], [M.batSkin]: ["09070b 0f0d12 17141b 211e28 211e28 211e28 3a2420 6a4030", "09070b 0f0d12 17141b 211e28 211e28 211e28 211e28 211e28"], [M.batArm]: ["0f0d12 17141b 211e28 211e28 211e28 211e28 4a3029 7a4a34", "0f0d12 17141b 211e28 211e28 211e28 211e28 211e28 211e28"],
  [M.rock]: ["070509 0a080c 110d10 1d1514 33211a 5a3524 85502f b87044", "070509 0a080c 0f0d12 13111a 17141b 1b1821 211e28 211e28"], [M.moss]: ["070509 0a080c 0f0c0f 18120f 281a15 452a1e 683f28 96603d", "070509 0a080c 0d0b10 0f0d12 17141b 17141b 1b1821 1b1821"],
  [M.fossil]: ["09070b 100c0e 1b1214 2e1d1a 4e3027 7d5238 b0845a e0b884", "09070b 0f0d12 13111a 17141b 1b1821 211e28 211e28 211e28"], [M.wood]: ["09070b 100c0e 1d1310 331e17 522f1f 7a4630 a86848 dc9a68", "09070b 0f0d12 17141b 1c161a 241a1b 2a1e1d 2a1e1d 2a1e1d"],
  [M.mist]: ["070509 09070b 0b090e 0f0d12 13111a 17141b 17141b 1b1821", "070509 09070b 0b090e 0f0d12 13111a 17141b 17141b 1b1821"]}
const rgb = h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
// The fire tells where a file comes from. These three are the only place where that is written down.
export const FIRE = {
  box: {name: "red", tones: ["4a0614", "a80a28", "ff1f38", "ff7a70", "ffe9e4"], line: "#ff3b52"},
  go: {name: "blue", tones: ["0b1550", "1c3fd0", "3a8dff", "96d8ff", "f0fbff"], line: "#5aa2ff"},
  thor: {name: "green", tones: ["06321f", "0c8450", "2fd884", "a8ffc6", "f6fff0"], line: "#3fdc90"}}
export const LIGHTS = ["box", "go", "thor"]
export const CANDLE = ["7a1d08", "e0581a", "ffa033", "ffd772", "fff8dc"]          // an ordinary flame
export const MATS = 52                                      // rows for one kind of light
export function palette() {                              // 8 steps wide; MATS rows each: candle light, pale light, the book, then the three fires
  const d = new Uint8Array(8 * MATS * 6 * 4), mix = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k), set = (row, i, v) => d.set([...v.map(x => Math.max(0, Math.min(255, Math.round(x)))), 255], (row * 8 + i) * 4)
  for (let m = 0; m < MATS; m++) { const r = (c[m] || "000000 100810 200c18 401020 802030 c04040 ff8060 ffffff").split(" ").map(rgb); for (let i = 0; i < 8; i++) {
    const [x, y, z] = r[i], g = (x * .35 + y * .45 + z * .2) / 255, k = i / 7; set(m, i, r[i])
    set(m + MATS, i, mix([x, y, z], [g * 168, g * 160, g * 214], .3 + .5 * k))                                                    // pale, a little violet
    set(m + 2 * MATS, i, i < 2 ? r[i] : mix(mix(r[i], r[Math.min(4, i)], .7), [60 + 235 * g, 6 + 70 * g, 20 + 66 * g], .12 + .1 * i))       // the red ink of the book
    LIGHTS.forEach((n, l) => { const f = FIRE[n].tones.map(rgb), own = r[Math.min(4, i)], lum = Math.pow(g, .8) * 1.12, tint = lum < .3 ? mix([0, 0, 0], f[1], lum / .3) : lum < .62 ? mix(f[1], f[2], (lum - .3) / .32) : lum < .85 ? mix(f[2], f[3], (lum - .62) / .23) : mix(f[3], f[4], Math.min(1, (lum - .85) / .15)); set(m + MATS * (3 + l), i, mix(i < 4 ? r[i] : mix(r[i], own, .5), tint, Math.min(.92, Math.max(0, i - 1.4) * .175))) })
  }
    if (BLACK[m]) BLACK[m].forEach((row, k) => row.split(" ").map(rgb).forEach((v, i) => set(m + k * MATS, i, v)))
  }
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
  if (int(t.r * 255. + .5) < 254) { if (v.y < 0.) t.g = 1. - t.g; if (v.z < 0.) t.b = 1. - t.b; t.a = clamp(t.a + v.w * 16. / 255., .004, 1.); }
  o = t; }`
export const lightV = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0, 1); }`
export const lightF = `#version 300 es
precision highp float; precision highp int; out vec4 o;
uniform vec2 size; uniform sampler2D far, mid, rock, near, live, ramp; uniform vec2 shift; uniform float time, wide;
uniform int count; uniform vec4 lamp[24]; uniform vec2 how[24];      // where a light is and how far it reaches (below 0: right at somebody's coat); how strong, and 1 = burns in the letter's colour.
                                                                     // z below 0: just as far before the wall, but behind his chair, and nothing of the chair gets anything of it but its outer edge
uniform vec4 blaze;     // the big flame: x, y of its foot, width, height
uniform vec4 fire;      // its light: x, y, depth, strength
uniform vec3 book;      // the red ink: x, y, strength
uniform float pale;     // the light from the end of the tunnel
uniform vec3 ring;      // the grooves: how far the fire has run, how hot they are, 1 = the other way round
uniform vec4 flash;    // a shot in the room: x, y, how much of it (0 to 1), how far it reaches
uniform vec4 rift, rift2; uniform vec2 tear;     // rifts: middle, half the length, angle; and how far open they are
uniform float floorY; uniform vec3 tone[5]; uniform vec3 warm[5]; uniform int light; uniform float gone;
float h1(vec2 p){ p = fract(p * vec2(.1031, .11369)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
float n1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return .6 * n1(p) + .28 * n1(p * 2.1 + 7.) + .12 * n1(p * 4.3 + 3.); }
float bayer(ivec2 p){ int x = p.x & 3, y = p.y & 3; int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(m[y * 4 + x]) + .5) / 16. - .5; }
vec4 at(sampler2D t, ivec2 p, float move){ return texelFetch(t, ivec2(clamp(p.x + 12 + int(floor(shift.x * move + .5)), 0, int(wide) - 1), clamp(p.y + int(floor(shift.y * move * .5 + .5)), 0, int(size.y) - 1)), 0); }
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
// While a shot stands in the room it's the only light there is: what faces it is lit, of everything else the lines are left, and all of it in its colour
int kind(int m){ return m == 3 || m == 4 || m == 33 ? 2 : m > 0 && m < 11 || m == 18 || m == 45 || m == 46 ? 1 : m == 17 || m == 23 ? -1 : m > 0 ? 3 : 0; }          // 1 he himself, 2 his coat and his book, -1 an outline, 3 whatever else stands there
int see(vec2 a){ ivec2 i = ivec2(floor(a)); return i.x < 0 || i.y < 0 || i.x >= int(size.x) || i.y >= int(size.y) ? 0 : kind(int(texelFetch(live, ivec2(i.x, int(size.y) - 1 - i.y), 0).r * 255. + .5)); }
vec3 flashed(vec3 col, vec2 q, int m, int layer, vec2 n){
  vec2 d = flash.xy - q; float far = max(1., length(d)); vec2 u = d / far; if (m == 25 && layer == 3 && far < 1.35 * flash.w) return col; float fall = 1. / (1. + far * far / (flash.w * flash.w)), v = 1.25 * dot(col, vec3(.35, .45, .2)) * fall * (m == 43 ? .2 : 1.);
  if (layer == 3) { int mine = kind(m); if (mine < 0) mine = see(q - u * 2.); if (mine == 1 || mine == 2) { int to = see(q + u * 1.5); if (to < 0) to = see(q + u * 2.6); if (to < 0) to = see(q + u * 3.6); if (to != mine && !(mine == 2 && to == 1)) v += .85 * fall; else v += .5 * fall * max(0., dot(n, u) - .2); } }
  vec3 lit = v < .045 ? vec3(.02, .008, .014) : v < .1 ? tone[0] * .55 : v < .19 ? tone[0] : v < .36 ? tone[1] * .7 : v < .6 ? tone[1] : v < .84 ? tone[2] : v < 1. ? tone[3] : tone[4]; float k = clamp((far - .55 * flash.w) / (.75 * flash.w), 0., 1.);          // further off it's still his room: gold, red cloth, black
  return mix(col, max(lit * (1. - .35 * k), col * .8 * k), min(1., flash.z)); }
void main(){
  ivec2 p = ivec2(gl_FragCoord.x, size.y - gl_FragCoord.y); vec2 q = vec2(p) + .5; float b = bayer(p);
  float cut = -99.; vec4 which = rift; if (tear.x > 0.) cut = claw(q, rift, tear.x); if (tear.y > 0.) { float e = claw(q, rift2, tear.y); if (e > cut) { cut = e; which = rift2; } }
  vec4 g = at(near, p, -7.); float z = 46., amb = 0., dim = .55; int layer = 4;
  if (g.a == 0.) { g = texelFetch(live, ivec2(p.x, int(size.y) - 1 - p.y), 0); z = 8.; amb = .22; dim = 1.; layer = 3; }
  if (g.a == 0. && cut > 0.) { vec3 k = cut < 1.2 ? vec3(1., .95, .9) : cut < 2.4 ? vec3(1., .3, .3) : cut < 3.6 ? vec3(.72, .1, .2) : beyond(q, cut, b, which); o = vec4(k, 1); return; }
  if (g.a == 0.) { g = at(rock, p, 0.); z = 0.; amb = .16; dim = 1.; layer = 2; }
  if (g.a == 0.) { g = at(mid, p, 3.); z = -22.; amb = .17; dim = .9; layer = 1; }
  if (g.a == 0.) { g = at(far, p, 6.); z = -50.; amb = .3; dim = .5; layer = 0; }
  int m = int(g.r * 255. + .5); vec3 col; float own = floor(g.a * 255. + .5) / 16. - 8.;
  if (m == 25) col = own > 2.5 ? vec3(1., .83, .86) : own > .5 ? vec3(1., .184, .286) : own > -1.5 ? vec3(.7, .09, .17) : vec3(.36, .05, .1);
  else if (m == 254) col = g.gba;          // MAT.exact: this very colour, whatever light it stands in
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
    float hot = 0., other = 0.; bool cloth = layer == 3 && (m == 3 || m == 4 || m == 33);          // his coat, its lining, and the cover of his book
    bool throne = layer == 3 && abs(q.x - 124.) < (q.y > 140. ? 58. : 47.);
    for (int i = 0; i < count; i++) {
      if (throne && lamp[i].z < 0.) continue; vec3 L = vec3(lamp[i].xy - q, abs(lamp[i].z) - z); float fold = 1.;
      if (cloth && lamp[i].w < 0.) { fold = (own > .5 ? 1. : own > -.5 ? .42 : .08) * (1. - smoothstep(14., 44., L.y)); L.z = 17.; L.y *= .55; } else if (lamp[i].w < 0. && how[i].y > .5) { bool flat_ = layer < 3 && q.y > floorY; L.y *= flat_ ? 3.4 : 1.8; fold = flat_ ? .5 : m == 27 ? .1 : .6; }      // reach below 0: this candle stands right at his coat. It doesn't print its round light on it, that runs up the ridges of the folds from below, leaves the valleys dark and is gone at his belt. And the light of a seal lies flat on the stone, wide as the seal, climbs only a little up what stands beside it, and finds nothing in the dark under the chair
      float d = length(L), r = lamp[i].w, e = 1. + d * d / (r * r), k = fold * how[i].x * max(0., dot(N, L / d) * .82 + .18) / (e * sqrt(e)); hot += k * (1. - how[i].y); other += k * how[i].y; }
    if (fire.w > .02) {
      vec3 L = vec3(fire.xy - q, fire.z - z); float d = length(L), k = fire.w * max(0., dot(N, L / d) * .9 + .1) * 1.25 / (1. + d * d / 1500.);
      if (layer < 3 && q.y < floorY) {                      // he throws his shadow on the rock behind him
        float e = (fire.z - 8.) / (fire.z - (layer == 2 ? -4. : layer == 1 ? -14. : -20.)); ivec2 i = ivec2(floor(fire.xy + (q - fire.xy) * e));
        if (i.x >= 0 && i.y >= 0 && i.x < int(size.x) && i.y < int(size.y)) { vec4 w = texelFetch(live, ivec2(i.x, int(size.y) - 1 - i.y), 0); int wm = int(w.r * 255. + .5); if (w.a > 0. && wm != 25 && wm != 31 && wm != 40 && wm != 42 && wm != 255 && wm != 14 && wm != 26) k *= .12; } }
      other += k; }
    // The colour of a fire belongs to the cave: the wall, the posts, the floor. He keeps his black and his red, and so do the bats; only the edge that looks into the flame gets a thin line of it.
    if (layer == 3 && other > 0. && (m <= 4 || m == 6 || m == 7 || m == 9 || m == 10 || m == 18 || (m >= 20 && m <= 22) || m == 24 || m == 45 || m == 46 || m == 48 || m == 17 || m == 23)) {
      vec2 way = fire.xy - q; bool edge = (m == 17 || m == 23) && fire.w > .02 && length(way) < 62. && dot(n, normalize(way)) > .45; if (!edge) { hot += min(other, .24); other = 0.; } else other = max(other, .6); }
    if (m >= 20 && m <= 24) hot *= .55;
    if (m == 14 || m == 28) { other *= .42; hot *= .8; }
    if (m == 15 || m == 16 || m == 35) other *= m == 35 ? .6 : .42;      // the stone drinks the fire: only what is cut into it glows
    float red = 0.; if (book.z > .01) { vec3 L = vec3(book.xy - q, 26. - z); float d = length(L); red = book.z * .62 * max(0., dot(N, L / d) * .95 + .05) / (1. + d * d / 800.); }
    float moon = pale * (max(0., dot(N, normalize(vec3(-.12, -.85, .3)))) * .3 + max(0., 1. - N.z * 1.25) * .25); if (layer < 3) moon *= 1.35;
    if (cut > -46.) { float r = max(0., 1. + cut / 46.) * (which == rift ? tear.x : tear.y); r *= layer < 3 ? r * r : r * r * .13; red += r * .3; moon += r * .16; }
    if (layer == 4) { moon *= .5; red *= .4; }
    hot = 1. - exp(-hot * 1.15); other = (1. - exp(-other * .95)) * .84; hot *= .74; if (m == 32) red *= .25; if (m == 6) red *= .08; if (m == 5 || m == 9) red *= .3; if (m == 45 || m == 46 || m == 48) red *= .4; if (m == 1 || m == 2 || m == 18) red *= .34; float all = hot + other + red, lev = (amb + all * dim + moon) * 7.2 + lift * .5 + b * (m == 15 || m == 16 ? .3 : .1);
    if (layer < 2) { float mist = fbm(vec2(q.x * .021 - time * .045 + float(layer) * 9., q.y * .055)) * smoothstep(size.y * .4, size.y * .72, q.y) * 1.5; if (layer == 0) { lev = lift + 2.3 * pale + b * .22 + all * 1.2; } lev += floor(mist * 3. + b * .3) * .5; }
    if (m == 19 && ring.y > 0.) {                        // fire in the grooves, as far as it has got
      float w = ring.z > .5 ? 1. - t : t, on = step(w, ring.x), f = fbm(vec2(q.x * .11 + time * .9, q.y * .2 - time * .5)), head = smoothstep(.05, 0., abs(w - ring.x)) * step(.002, ring.x) * step(ring.x, .998);
      int s = int((on * ring.y * (.5 + .6 * f) + head * ring.y) * 5. + b * .8); if (s > 0) { o = vec4(tone[min(4, s - 1)], 1); return; } }
    if ((m == 45 || m == 46 || m == 48 || (m >= 20 && m <= 22)) && other < .04 && red < .12) lev = 2.45 + clamp(lev - lift * .5 - 2.6, -1., 1.) * .3 + lift * .5;      // his planes are drawn, not lit: they stay where they are however near a candle is
    int i = int(clamp(floor(lev), 0., 7.)), row = other > max(hot, red) * .8 && other > .04 ? 3 + light : red > hot * .8 && red > .12 && (q.y < book.y - 4. || cut > -46.) ? 2 : hot * dim > moon * .8 && hot > .05 ? 0 : 1;
    if (m == 255) { col = min(vec3(1), g.gba * (.42 + .13 * floor(lev))); if (flash.z > 0.) col = mix(col, g.gba, min(1., flash.z)); }
    else col = texelFetch(ramp, ivec2(i, m + ${MATS} * row), 0).rgb;
  }
  if (cut > -3.5 && layer < 3 && b + cut * .3 > -.75) col = cut > -1.4 ? vec3(.78, .1, .19) : vec3(.36, .05, .12);
  if (blaze.w > 1.) {                                    // the flame, in five colours and in blocks
    vec2 u = vec2((q.x - blaze.x) / blaze.z, (blaze.y - q.y) / blaze.w);
    if (u.y > -.16 && u.y < 1.02 && abs(u.x) < 1.7) {
      vec2 w = vec2(q.x * .13, q.y * .085 + time * 5.2); float a = fbm(w), c2 = fbm(w * 1.9 + 11.);
      float lean = (fbm(vec2(time * 1.7, 3.)) - .5) * 1.1 * u.y * u.y, body = 1. - abs(u.x - lean) / (1.06 * pow(max(0., 1.04 - u.y), .56) + .03), foot = smoothstep(-.16, .04, u.y);
      float v = body * 1.15 * foot + (a - .52) * 1.5 * (.25 + u.y) + (c2 - .5) * .55 - u.y * .34;
      bool held = layer == 3 && (m == 14 || m == 28 || m == 26 || m == 41 || m == 1 || m == 45 || m == 7 || m == 17); if (held) v = v * .95 - .34 - .9 * smoothstep(.0, .34, u.y);     // the letter stays to be seen inside the flame
      if (layer == 3 && (m == 45 || m == 7 || m == 17 || m == 41)) v -= .55;                          // and his fingers stand before it, and the seal, to the last
      int k = int(floor(v * 5.4 + b * .4)); if (k > 0) col = tone[min(4, k - 1)]; } }
  if (flash.z > 0. && m != 40 && m < 254) col = flashed(col, q, m, layer, g.gb * 2. - 1.);
  o = vec4(col * (1. - gone), 1);
}`
