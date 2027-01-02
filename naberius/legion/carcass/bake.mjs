// Paints every picture of the bat that carries the Thor's blood (carcass.js) once and packs them for the app: ../app/ui/carcass.bin, read by gauge.js there. To be run after anything has changed in its drawing; tests/legion-app.d/gauge.mjs says when that is so.
//   node bake.mjs [FILE [FOLDER]]          a quarter of an hour on one core, no browser. CORES=8: on so many. FOLDER: what's painted already is kept there, so it can be stopped and goes on later. ONLY="40 50": only these percents, to see how big it gets
// The first 42 pictures are always the same. After that the blood runs in, so from there on there's one for every second percent and one for "nobody knows". Then how it lies there, for each percent. On the cord all of that only for every fourth, for from the first bubble on the blood stands as high as in the loop it runs into. And that loop
import {readFileSync, writeFileSync, existsSync, mkdirSync} from "node:fs"
import {createHash} from "node:crypto"
import {deflateSync, inflateSync} from "node:zlib"
import {serialize, deserialize} from "node:v8"
import {Worker, isMainThread, parentPort} from "node:worker_threads"
import {change, boils, LAST, LOOP, CW} from "./carcass.js"
export const W = CW, H = 158, EDGE = 143, UP = 2, INK = 0x090507, FROM = 42, BOILS = 52, EACH = 2, EVERY = 4          // rows of the picture: where the keys begin, where the bat's own first row is. The dark round it. FROM: the first picture with blood that runs in, BOILS: the first one with a bubble in it. EACH and EVERY: the percents that have an end of the change and a loop of their own (nobody sees the difference while the blood moves)
const own = ["carcass.js", "carcass-head.js", "../app/ui/paint.js", "bake.mjs"]
// A sum over everything the drawing hangs on, so that nothing has to be painted to see that nothing has changed
export const sum = () => { const h = createHash("sha256"); for (const f of own) h.update(f + "\0" + readFileSync(new URL(f, import.meta.url))); return h.digest("hex").slice(0, 16) }
// How light the cave behind it still is, at which picture
const DARK = [[0, 1], [9, .45], [16, .4], [18, .16], [49, .16], [63, 1]], light = n => { for (let i = 1; i < DARK.length; i++) if (n < DARK[i][0]) { const [a, u] = DARK[i - 1], [b, v] = DARK[i]; return Math.round((u + (v - u) * (n - a) / (b - a)) * 8) / 8 } return 1 }
const spread = (a, w, h, r, most) => { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) { let s = 0; const at = x => a[y * w + Math.max(0, Math.min(w - 1, x))]; if (most) { for (let x = 0; x < w; x++) { let m = 0; for (let i = -r; i <= r; i++) m = Math.max(m, at(x + i)); o[y * w + x] = m } continue } for (let i = -r; i <= r; i++) s += at(i); for (let x = 0; x < w; x++) { o[y * w + x] = s / (2 * r + 1); s += at(x + r + 1) - at(x - r) } } return o }
const turned = (a, w, h) => { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[x * h + y] = a[y * w + x]; return o }, both = (a, w, h, r, most) => turned(spread(turned(spread(a, w, h, r, most), w, h), h, w, r, most), h, w), int = c => { const v = parseInt(c, 16); return (255 << 24 | (v & 255) << 16 | v & 0xff00 | v >> 16) >>> 0 }
// The bat as it's laid on the page: its dots, round them a soft dark, or it would lie among the stones of his cave like one of them, and while it comes the whole cave goes dark. Every dot as the page wants it: how thick, blue, green, red
// close: how far down it is pressed. There the dark keeps close to it, or nothing would be left of the wall
export function laid(p, day = 1, close = 0) {
  const n = W * H, o = new Uint32Array(n); let m = new Float32Array(n); for (let y = 0; y < p.h && y + UP < H; y++) for (let x = 0; x < W; x++) if (p.c[y * W + x]) m[(y + UP) * W + x] = 1
  m = both(m, W, H, close < .5 ? 2 : 1, true); for (const r of [5, 5, 4]) m = both(m, W, H, Math.round(r + (1.4 - r) * close))
  for (let i = 0; i < EDGE * W; i++) { const a = Math.round(255 * Math.max(.72 * m[i], 1 - day)); o[i] = a ? (a << 24 | INK) >>> 0 : 0 }
  for (let y = 0; y < p.h && y + UP < H; y++) for (let x = 0; x < W; x++) { const c = p.c[y * W + x]; if (c) o[(y + UP) * W + x] = int(c) } return o
}
const goal = (n, on) => n === "x" ? {level: 0, away: true, foam: false, bubbles: false} : {level: n / 100, away: false, foam: n === 100, bubbles: !!on && n < 100}
// One picture: "change", which one, how full ("x": nobody knows), whether it's on the cord. STILL is the one after the last: how it lies there from then on, and the cave is as light as ever. Or "boils", which one, how full
export const STILL = LAST + 1, picture = (what, i, n, on) => what === "boils" ? laid(boils(i, n / 100)) : laid(change(Math.min(LAST, i), goal(n, on)), i === STILL ? 1 : light(i))
// All of them, each with the part of the file it's in and its place there. on: the picture of the change it's laid on, there with half the blood
const HALF = 50, FOUR = 4, asked = process.env.ONLY?.split(" ").map(Number), these = n => !asked || asked.includes(n), corded = n => n > 0 && n < 100 && n % EVERY === 0
function* jobs() {
  for (let i = 0; i <= STILL; i++) yield {part: "f" + (i / FOUR | 0), at: i % FOUR, how: ["change", i, HALF]}
  for (let i = FROM; i <= LAST; i++) { for (let n = 0; n <= 100; n += EACH) for (const on of [0, 1]) if (these(n) && (!on || i >= BOILS && corded(n))) yield {part: "e" + (n / 10 | 0), at: (i - FROM) * 10 + n % 10 / EACH * 2 + on, on: i, how: ["change", i, n, on]}; yield {part: "ex", at: (i - FROM) * 10, on: i, how: ["change", i, "x"]} }
  for (let n = 0; n <= 100; n++) for (const on of [0, 1]) if (these(n) && (!on || corded(n))) yield {part: "r", at: n * 2 + on, on: STILL, how: ["change", STILL, n, on]}; yield {part: "r", at: 202, on: STILL, how: ["change", STILL, "x"]}
  for (let n = EVERY; n < 100; n += EVERY) if (these(n)) for (let i = 0; i < LOOP; i++) yield {part: "l" + n, at: i, on: STILL, how: ["boils", i, n]}
}
const had = new Map(), under = i => { if (i === undefined) return new Uint32Array(W * H); if (!had.has(i)) had.set(i, picture("change", i, HALF)); return had.get(i) }
// What of a picture is different from the one it's laid on: pieces, [where, dots]. Two that nearly touch are one
const pieces = (o, b) => { const l = []; for (let k = 0; k < o.length; k++) { if (o[k] === b[k]) continue; let e = k + 1; for (let z = e; z < o.length && z < e + 3; z++) if (o[z] !== b[z]) e = z + 1; l.push([k, o.slice(k, e)]); k = e } return l }, does = l => l.map(j => pieces(picture(...j.how), under(j.on)))
if (!isMainThread && parentPort) parentPort.on("message", l => parentPort.postMessage(does(l)))
async function painted(all, keep) {
  const done = new Array(all.length), LOT = 60, lots = [], cores = +(process.env.CORES || 1); let n = 0; for (let k = 0; k < all.length; k += LOT) lots.push(k); if (keep) mkdirSync(keep, {recursive: true})
  const file = k => { const h = createHash("sha256").update(sum() + JSON.stringify(all.slice(k, k + LOT))).digest("hex").slice(0, 20); return `${keep}/${h}.bin` }, lays = (k, l) => { l.forEach((p, i) => { done[k + i] = p }); if (++n % 10 === 0) console.log(`${Math.min(all.length, n * LOT)} of ${all.length}`) }
  const next = () => { while (lots.length) { const k = lots.shift(); if (!keep || !existsSync(file(k))) return k; lays(k, deserialize(inflateSync(readFileSync(file(k))))) } }, got = (k, l) => { if (keep) writeFileSync(file(k), deflateSync(serialize(l), {level: 1})); lays(k, l) }
  if (cores < 2) { for (let k; (k = next()) !== undefined;) got(k, does(all.slice(k, k + LOT))); return done }
  await Promise.all(Array.from({length: cores}, () => new Promise((r, j) => { const w = new Worker(new URL(import.meta.url)); let k; const more = () => { k = next(); if (k === undefined) { w.terminate(); return r() } w.postMessage(all.slice(k, k + LOT)) }; w.on("error", j); w.on("message", l => { got(k, l); more() }); more() }))); return done
}
export async function make(keep) {
  const all = [...jobs()], got = await painted(all, keep), often = new Map([[0, Infinity]]); for (const p of got) for (const [, d] of p) for (const v of d) often.set(v, (often.get(v) || 0) + 1)
  // the colours that come most often get the short numbers
  const hues = [...often].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(v => v[0]), num = new Map(hues.map((v, i) => [v, i])), parts = new Map(), says = (o, v) => { while (v > 127) { o.push(v & 127 | 128); v >>= 7 } o.push(v) }
  all.forEach((j, k) => { let p = parts.get(j.part); if (!p) parts.set(j.part, p = []); const o = []; says(o, got[k].length); let at = 0; for (const [from, d] of got[k]) { says(o, from - at); says(o, d.length); for (const v of d) says(o, num.get(v)); at = from + d.length } p[j.at] = Buffer.from(o) })
  // A part: how many pictures, where each of them begins (0: there's none), the pictures. Two that are the same are there once
  const list = {}, out = []; let at = 0; { const raw = Buffer.from(Uint32Array.from(hues).buffer), z = deflateSync(raw, {level: 9}); list.hues = [0, z.length, raw.length]; out.push(z); at = z.length } for (const [name, p] of parts) { const seen = new Map(), where = new Uint32Array(p.length + 1), l = []; let a = where.byteLength; where[0] = p.length; for (let k = 0; k < p.length; k++) { if (!p[k]) continue; const h = p[k].toString("latin1"); if (!seen.has(h)) { seen.set(h, a); l.push(p[k]); a += p[k].length } where[k + 1] = seen.get(h) } const raw = Buffer.concat([Buffer.from(where.buffer), ...l]), z = deflateSync(raw, {level: 9}); list[name] = [at, z.length, raw.length]; out.push(z); at += z.length }
  const head = Buffer.from(JSON.stringify({sum: sum(), w: W, h: H, last: LAST, loop: LOOP, from: FROM, boils: BOILS, each: EACH, every: EVERY, four: FOUR, parts: list})), long = Buffer.alloc(4); long.writeUInt32LE(head.length); return {file: Buffer.concat([long, head, ...out]), list, hues: hues.length, pictures: all.length}
}
if (isMainThread && process.argv[1]?.endsWith("bake.mjs")) { const t = performance.now(), {file, list, hues, pictures} = await make(process.argv[3]), to = process.argv[2] || new URL("../app/ui/carcass.bin", import.meta.url); writeFileSync(to, file); const kinds = {}; for (const [n, [, z, raw]] of Object.entries(list)) { const k = kinds[n[0]] ||= [0, 0, 0]; k[0] += z; k[1] = Math.max(k[1], raw); k[2]++ } console.log(`${pictures} pictures, ${hues} colours, ${(file.length / 1e6).toFixed(2)} MB, ${((performance.now() - t) / 1000).toFixed(0)} s. Kinds (packed together, biggest part unpacked, how many): ${JSON.stringify(kinds)}`) }
