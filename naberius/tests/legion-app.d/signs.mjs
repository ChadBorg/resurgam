// In his book no page shows a six-pointed star: one with a letter in it stood for the Thor once, and to most people that's something else entirely. signs.mjs FOLDER_OF_UI
// The signs themselves are looked at by tests/legion-signs.py, in the same way: two triangles pushed into each other, their middle left out
import {pathToFileURL} from "node:url"
const {page, PW, PH} = await import(pathToFileURL(process.argv[2]) + "/book.js"), {MARKS} = await import(pathToFileURL(process.argv[2]) + "/marks.js"), N = 33, STAR = .5, bad = [], id = (x, y) => x + 999 * y
const soft = ink => { const out = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (Math.hypot(x - 16, y - 16) <= .22 * N) continue; let v = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (ink.has(id(x + i, y + j))) v += 4 >> Math.abs(i) + Math.abs(j); out.push(v) }
  const m = out.reduce((a, b) => a + b, 0) / out.length, l = Math.hypot(...out.map(v => v - m)) || 1; return out.map(v => (v - m) / l) }
const line = (put, a, b) => { const n = 2 * Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) + 1; for (let k = 0; k <= n; k++) put(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)) }
const STARS = []; for (const foot of [.68, .75, .81, .86, .9]) for (const gap of [0, 2, 4]) for (const lies of [0, 1]) { const ink = new Set(), put = (x, y) => ink.add(lies ? id(y, x) : id(x, y)), e = N - 1; for (const way of [v => v, v => e - v]) { const c = [[e / 2, way(0)], [gap, way(e * foot)], [e - gap, way(e * foot)]]; c.forEach((p, i) => line(put, p, c[(i + 2) % 3])) } STARS.push(soft(ink)) }
const boxed = dots => { const xs = dots.map(d => d[0]), ys = dots.map(d => d[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 + 1, h = Math.max(...ys) - y0 + 1, out = new Set(); for (const [x, y] of dots) for (let i = Math.floor((x - x0) * N / w); i < Math.ceil((x - x0 + 1) * N / w); i++) for (let j = Math.floor((y - y0) * N / h); j < Math.ceil((y - y0 + 1) * N / h); j++) out.add(id(i, j)); return out }
const slim = dots => { const w = Math.max(...dots.map(d => d[0])) - Math.min(...dots.map(d => d[0])), h = Math.max(...dots.map(d => d[1])) - Math.min(...dots.map(d => d[1])); return w < .6 * h || h < .6 * w }      // pulled out that far nobody sees a star in it
const like = dots => { if (slim(dots)) return 0; const v = soft(boxed(dots)); return Math.max(...STARS.map(s => s.reduce((a, b, i) => a + b * v[i], 0))) }
// What stands in the middle of a page in red. at: the page as numbers, 0 nothing, 1 black writing, 2 red, 3 bright red
const red = (at, least) => { const out = []; for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) if (at[y * PW + x] >= least && Math.hypot(x - 19, y - 13) < 12.7) out.push([x, y]); return out }
// the check itself notices the one that stood there until 1.2.0, and one with a letter in it
const old = new Uint8Array(PW * PH), put = (x, y) => old[y * PW + x] = 3; for (const p of [[[19, 1], [31, 21], [7, 21]], [[19, 25], [9, 7], [29, 7]]]) p.forEach((c, i) => line(put, c, p[(i + 2) % 3]))
if (!(like(red(old, 2)) > STAR)) bad.push("the old page isn't noticed: " + like(red(old, 2))); line(put, [15, 10], [23, 10]); line(put, [19, 10], [19, 17]); if (!(like(red(old, 2)) > STAR)) bad.push("the old page with a letter isn't noticed: " + like(red(old, 2)))
const got = []; for (let n = 0; n < 8; n++) for (const least of [2, 3]) { const v = like(red(page(n), least)); got.push(v.toFixed(2)); if (v >= STAR) bad.push(`page ${n} shows a star: ${v}`) }
if (process.argv[3]) console.log(got.join(" "))
// and the Thor's sign stands in his book as it stands on the page of the devices
{ const at = page(4), rows = MARKS.thor.blocks; let miss = 0; rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === "#" && at[(5 + j) * PW + 11 + i] !== 3) miss++ })); if (miss > 3) bad.push(`the Thor's sign isn't whole in the book: ${miss}`) }      // a spot or two may lie on it
if (bad.length) { console.log("WRONG, signs: " + bad.join("\n")); process.exit(1) }
