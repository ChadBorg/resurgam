// Paints the parts and lays them down as pictures: node bake.mjs out-folder [names]
import {writeFileSync, mkdirSync, readFileSync, existsSync} from "node:fs"
import {createRequire} from "node:module"
import {Worker, isMainThread, workerData, parentPort} from "node:worker_threads"
const {PNG} = createRequire("/opt/pw/")("pngjs")
const SETS = Object.fromEntries(["head", "coat", "chair", "cave", "bats", "things"].map(n => [n, () => import(`./${n}.mjs`)]))
const LIST = {}, add = (n, set, f, o) => { LIST[n] = [set, f, o] }
for (const [n, f, o] of [["mid.skull", "skull"], ["mid.ear", "ear", {seed: 1}], ["mid.ear2", "ear", {seed: 4, notch: 1}], ["mid.mouth", "mouth"], ["mid.jaw", "jaw"], ["mid.eye", "eye"], ["mid.lid", "lid"], ["mid.mane", "mane"]]) add(n, "head", f, o)
for (const [w, o] of [["left", {}], ["old", {old: true, blind: true}]]) for (const [n, f] of [["skull", "profile"], ["jaw", "under"], ["eye", "sideeye"]]) add(`${w}.${n}`, "head", f, o)
add("side.neck", "head", "neck"); add("old.good", "head", "sideeye", {}); add("left.ear", "head", "ear", {seed: 7}); add("old.ear", "head", "ear", {seed: 11, notch: 1})
for (const n of ["torso", "collar", "jabot", "sleeve", "cuff", "skirt", "tail", "thigh", "shank", "foot", "footside", "palm", "inner", "finger", "shoulder"]) add("coat." + n, "coat", n)
add("coat.tip", "coat", "finger", {tip: true})
for (const n of ["wall", "ribs", "floor", "glow", "shelf"]) add("cave." + n, "cave", n, {grid: n === "shelf" ? 32 : 40})
for (const [n, f] of [["chair.back", "back"], ["chair.arm", "arm"], ["skull", "skullpart"], ["staff", "staff"]]) add(n, "chair", f, {grid: 16})
for (let n = 0; n < 10; n++) add("wax." + n, "things", "lit", {n, grid: 16})
// colours run a little over the edge, or a dark seam would show when a part is turned
function bleed(col, map, w, h) { const has = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) has[i] = col[i * 4 + 3] ? 1 : 0; for (let k = 0; k < 3; k++) { const was = has.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = y * w + x; if (was[n]) continue; const s = [0, 0, 0, 0, 0, 0, 0]; let c = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = x + i, Y = y + j, m = Y * w + X; if (X < 0 || Y < 0 || X >= w || Y >= h || !was[m]) continue; c++; for (let q = 0; q < 3; q++) { s[q] += col[m * 4 + q]; s[q + 3] += map[m * 4 + q] } s[6] += map[m * 4 + 3] } if (!c) continue; for (let q = 0; q < 3; q++) { col[n * 4 + q] = s[q] / c; map[n * 4 + q] = s[q + 3] / c } map[n * 4 + 3] = s[6] / c; has[n] = 1 } } }
if (isMainThread) {
  const [out, ...want] = process.argv.slice(2); mkdirSync(out, {recursive: true}); const names = Object.keys(LIST).filter(n => !want.length || want.some(w => n.startsWith(w))), meta = existsSync(out + "/parts.json") ? JSON.parse(readFileSync(out + "/parts.json")) : {}, t = Date.now(); let next = 0
  await Promise.all(Array.from({length: Math.min(names.length, 6)}, () => new Promise((done, no) => { const w = new Worker(new URL(import.meta.url), {workerData: out}); w.on("error", no); w.on("message", m => { if (m) { meta[m.name] = m.meta; console.log(m.name, m.meta.w + "x" + m.meta.h, m.ms + " ms") } if (next < names.length) w.postMessage(names[next++]); else { w.terminate(); done() } }) })))
  writeFileSync(out + "/parts.json", JSON.stringify(meta)); console.log("all in", ((Date.now() - t) / 1000).toFixed(1), "s")
} else {
  parentPort.on("message", async name => { const [set, f, o] = LIST[name], t = Date.now(), d = (await SETS[set]())[f](o).done({grid: o?.grid}); bleed(d.col, d.map, d.w, d.h); for (const [k, v] of [["", d.col], [".map", d.map]]) { const p = new PNG({width: d.w, height: d.h}); p.data = Buffer.from(v.buffer); writeFileSync(`${workerData}/${name}${k}.png`, PNG.sync.write(p, {deflateLevel: 6})) } parentPort.postMessage({name, ms: Date.now() - t, meta: {w: d.w, h: d.h, ox: d.ox, oy: d.oy, grid: d.grid, gw: d.gw, gh: d.gh, high: d.high}}) }); parentPort.postMessage(null)
}
