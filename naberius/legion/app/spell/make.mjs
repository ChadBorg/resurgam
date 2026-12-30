// Makes the font of his writing: fonts/spell-500.ttf and spell-600.ttf. node make.mjs OUT [hand]
// Every sign is told in strokes (signs.mjs) and drawn with a flat nib; what comes out is a picture of the ink, and its outline goes into the font.
// A sign is exactly as wide as the letter it stands for in the font of the page (widths.json), so a word and its spell take the same room.
// In the font they lie where the letters lie: if it ever fails to load, there are the words. The second way to write each small one, for letters that come twice, lies from U+E020 on.
import fs from "fs"
import {SIGNS, HANDS, inked} from "./signs.mjs"
const [out = ".", hand = "ring"] = process.argv.slice(2), here = new URL(".", import.meta.url).pathname, WIDTH = JSON.parse(fs.readFileSync(here + "widths.json"))
const EM = 1000, RISE = 992, FALL = 308, BODY = 850, TOP = 772          // the page's own font: how far it rises and falls. The body of a sign, and where its upper line lies above the foot of the letters
// The outline of a picture of ink: walks along the edges between ink and paper, ink always on the left, then leaves out every point that doesn't matter
function outline(m, w, h) {
  const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x], next = new Map(), key = (x, y) => y * (w + 1) + x, add = (a, b) => { const l = next.get(a); l ? l.push(b) : next.set(a, [b]) }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y)) { if (!at(x, y - 1)) add(key(x, y), key(x + 1, y)); if (!at(x + 1, y)) add(key(x + 1, y), key(x + 1, y + 1)); if (!at(x, y + 1)) add(key(x + 1, y + 1), key(x, y + 1)); if (!at(x - 1, y)) add(key(x, y + 1), key(x, y)) }
  const rings = []; while (next.size) { const [from] = next.keys(); let a = from, was = 0; const r = []; do { const l = next.get(a); let b = l[0]; if (l.length > 1) { b = l.find(v => v - a === (was === 1 ? w + 1 : was === -1 ? -w - 1 : was > 0 ? -1 : 1)) ?? l[0] } l.splice(l.indexOf(b), 1); if (!l.length) next.delete(a); r.push([a % (w + 1), Math.floor(a / (w + 1))]); was = b - a; a = b } while (a !== from); rings.push(r) }
  return rings
}
const thin = (p, tol) => { const keep = new Uint8Array(p.length), go = (a, b) => { let far = 0, at = -1; const [x0, y0] = p[a], [x1, y1] = p[b % p.length], l = Math.hypot(x1 - x0, y1 - y0); for (let i = a + 1; i < b; i++) { const [x, y] = p[i], d = l ? Math.abs((x1 - x0) * (y0 - y) - (x0 - x) * (y1 - y0)) / l : Math.hypot(x - x0, y - y0); if (d > far) { far = d; at = i } } if (far > tol) { keep[at] = 1; go(a, at); go(at, b) } }; let o = 0; p.forEach(([x, y], i) => { if (Math.hypot(x - p[0][0], y - p[0][1]) > Math.hypot(p[o][0] - p[0][0], p[o][1] - p[0][1])) o = i }); keep[0] = keep[o] = 1; go(0, o); go(o, p.length); return p.filter((_, i) => keep[i]) }
const area = p => p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y }, 0) / 2
const F = class { constructor() { this.b = [] } u8(...v) { this.b.push(...v.map(x => x & 255)); return this } u16(...v) { for (const x of v) this.b.push(x >> 8 & 255, x & 255); return this } u32(...v) { for (const x of v) this.b.push(x >>> 24, x >>> 16 & 255, x >>> 8 & 255, x & 255); return this } pad(n = 4) { while (this.b.length % n) this.b.push(0); return this } }
export function font(weight, hand) {
  const pen = HANDS[hand], glyphs = [{rings: [], wide: 500}, {rings: [], wide: WIDTH[weight][" "]}], map = [[32, 1]], K = 2          // K: dots of the ink picture for each unit
  for (const [n, letters] of [[0, "abcdefghijklmnopqrstuvwxyz"], [1, "abcdefghijklmnopqrstuvwxyz"], [0, "ABCDEFGHIJKLMNOPQRSTUVWXYZ"], [0, ",.?'"]]) for (const [i, c] of [...letters].entries()) {
    const wide = WIDTH[weight][c], w = Math.max(230, wide - 72), {m, W, H, left, up} = inked(c.toLowerCase(), w, BODY, pen, weight, n + (/[A-Z]/.test(c) ? 2 : 0), K), x0 = (wide - w) / 2
    const rings = outline(m, W, H).filter(r => Math.abs(area(r)) > 60 * K).map(r => thin(r, 1.6 * K).map(([x, y]) => [Math.round(x / K - left + x0), Math.round(TOP + up - y / K)])).filter(r => r.length > 2)
    if (n) map.push([0xE020 + i, glyphs.length]); else map.push([c.charCodeAt(0), glyphs.length]); glyphs.push({rings, wide})
  }
  map.sort((a, b) => a[0] - b[0]); const all = glyphs.flatMap(g => g.rings.flat()), xs = all.map(p => p[0]), ys = all.map(p => p[1]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
  const glyf = new F(), loca = [], hmtx = new F(); for (const g of glyphs) {
    loca.push(glyf.b.length); const p = g.rings.flat(), l = p.length ? Math.min(...p.map(q => q[0])) : 0; hmtx.u16(g.wide, l); if (!p.length) continue
    glyf.u16(g.rings.length, l, Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))); let e = -1; for (const r of g.rings) glyf.u16(e += r.length); glyf.u16(0); const fl = [], X = new F(), Y = new F(); let px = 0, py = 0
    for (const [x, y] of p) { const dx = x - px, dy = y - py; let f = 1; if (!dx) f |= 16; else if (Math.abs(dx) < 256) { f |= 2 | (dx > 0 ? 16 : 0); X.u8(Math.abs(dx)) } else X.u16(dx); if (!dy) f |= 32; else if (Math.abs(dy) < 256) { f |= 4 | (dy > 0 ? 32 : 0); Y.u8(Math.abs(dy)) } else Y.u16(dy); fl.push(f); px = x; py = y } glyf.u8(...fl, ...X.b, ...Y.b).pad()
  } loca.push(glyf.b.length)
  const segs = []; for (const [c, g] of map) { const s = segs[segs.length - 1]; if (s && s.end === c - 1 && s.d === g - c) s.end = c; else segs.push({start: c, end: c, d: g - c}) } segs.push({start: 65535, end: 65535, d: 1}); const n = segs.length, r = 2 ** Math.floor(Math.log2(n)), sub = new F(); sub.u16(4, 16 + 8 * n, 0, 2 * n, 2 * r, Math.log2(r), 2 * (n - r)); for (const s of segs) sub.u16(s.end); sub.u16(0); for (const s of segs) sub.u16(s.start); for (const s of segs) sub.u16(s.d); for (const s of segs) sub.u16(0)
  const words = [[1, "Legion Spell"], [2, weight === "500" ? "Medium" : "SemiBold"], [3, "Legion Spell " + weight], [4, "Legion Spell " + weight], [6, "LegionSpell-" + weight]], name = new F(), text = new F(), recs = []; for (const [id, w] of words) { recs.push([id, w.length * 2, text.b.length]); for (const c of w) text.u16(c.charCodeAt(0)) } name.u16(0, recs.length, 6 + 12 * recs.length); for (const [id, l, o] of recs) name.u16(3, 1, 1033, id, l, o); name.b.push(...text.b)
  const most = g => Math.max(...glyphs.map(g)), T = {
    "OS/2": new F().u16(4, 560, +weight, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0).u8(0, 0, 0, 0, 0, 0, 0, 0, 0, 0).u32(1, 0, 0, 0).u8(76, 71, 78, 32).u16(64, 32, 0xE039, RISE, -FALL, 0, RISE, FALL).u32(1, 0).u16(500, 700, 0, 32, 1),
    cmap: new F().u16(0, 1, 3, 1).u32(12), glyf, head: new F().u32(0x10000, 0x10000, 0, 0x5F0F3CF5).u16(3, EM).u32(0, 0, 0, 0).u16(...box, 0, 8, 2, 1, 0),
    hhea: new F().u32(0x10000).u16(RISE, -FALL, 0, most(g => g.wide), box[0], 0, box[2], 1, 0, 0, 0, 0, 0, 0, 0, glyphs.length), hmtx, loca: new F().u32(...loca), maxp: new F().u32(0x10000).u16(glyphs.length, most(g => g.rings.flat().length), most(g => g.rings.length), 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0), name, post: new F().u32(0x30000, 0).u16(-100, 50).u32(0, 0, 0, 0, 0)}
  T.cmap.b.push(...sub.b); const tags = Object.keys(T).sort((a, b) => a < b ? -1 : 1), k = 2 ** Math.floor(Math.log2(tags.length)), head = new F().u32(0x10000).u16(tags.length, 16 * k, Math.log2(k), 16 * (tags.length - k)), body = [], sum = b => { let s = 0; for (let i = 0; i < b.length; i += 4) s = (s + ((b[i] << 24 | b[i + 1] << 16 | b[i + 2] << 8 | b[i + 3]) >>> 0)) >>> 0; return s }
  let o = 12 + 16 * tags.length, where = 0; for (const t of tags) { const size = T[t].b.length; T[t].pad(); if (t === "head") where = o; head.u8(...[...t].map(c => c.charCodeAt(0))).u32(sum(T[t].b), o, size); body.push(...T[t].b); o += T[t].b.length }
  const file = [...head.b, ...body], fix = (0xB1B0AFBA - sum(file)) >>> 0; file.splice(where + 8, 4, fix >>> 24, fix >>> 16 & 255, fix >>> 8 & 255, fix & 255); return Buffer.from(file)
}
if (process.argv[1] === new URL(import.meta.url).pathname) for (const w of ["500", "600"]) { const b = font(w, hand); fs.writeFileSync(`${out}/spell-${w}.ttf`, b); console.log(`spell-${w}.ttf`, b.length) }
