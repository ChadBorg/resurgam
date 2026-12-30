// The staff takes the bat in, its great picture: swallow.mjs FOLDER-OF-THE-DRAWINGS. It lies over his body and his book and under the fist that has the staff, stays on its sheet, needs little of the store
import {pathToFileURL} from "node:url"
const U = f => import(pathToFileURL(process.argv[2]) + "/" + f), {Life} = await U("room-life.js"), {draw} = await U("scene.js"), {swallow} = await U("swallow.js"), bad = []
const s = swallow(), {w, h, data: d} = s; let n = 0, none = 0, edge = 0, fire = 0, low = 0
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!d[i + 3]) { if (d[i]) none++; continue } n++; if (d[i] === 40) fire++; else if (d[i] !== 255) none++; if (x === w - 1 || y === h - 1 || !y) edge++; if (y > 126) low++ }
if (n < 4000) bad.push(`there is hardly anything on it: ${n}`); if (none) bad.push(`${none} dots are of a material this picture doesn't have, or have colour and aren't there`)
if (edge) bad.push(`${edge} dots touch the edge of the sheet, there it would be cut off`); if (fire < 60 || fire > 1200) bad.push(`the fire of the device is only in the stone and the cracks: ${fire} dots`)
if (low) bad.push(`${low} dots lie below his fist, there the everyday staff goes on`); if (w * h * 4 > 1e5) bad.push(`it needs ${w * h * 4} bytes of the store`)
if (Buffer.compare(Buffer.from(d.buffer, d.byteOffset, d.length), Buffer.from(swallow().data.buffer))) bad.push("drawn twice, it isn't the same picture")
const order = [], stage = {start() {}, dot() {}, finish() {}, sprite: p => order.push(p.key), part: key => ({key, more: {heart: [0, 0]}}), drawn: (key, make) => Object.assign(make(), {key})}
const l = new Life(); for (let i = 0; i < 60; i++) l.step?.(1 / 24); const at = () => { order.length = 0; draw(stage, {...l.state, event}); return order.indexOf("swallow") }; let event = {key: "swallow", make: swallow}
const e = at(), arm = order.map((k, i) => /^arm/.test(k) ? i : -1).filter(i => i >= 0); if (e < 0) bad.push("the stage doesn't show it"); if (!arm.length) bad.push("he has no arms in this test: " + [...order].join(" ").slice(0, 400)); else if (arm.at(-1) < e) bad.push("the fist that has the staff lies under it"); if (order.slice(0, e).every(k => !/^(front|mid|faces|lap)/.test(k || ""))) bad.push("it lies under his body")
event = null; if (at() >= 0) bad.push("it's still there when nothing happens")
console.log(bad.length ? bad.map(b => "NOT RIGHT: " + b).join("\n") : `the staff takes the bat in: ${n} dots, ${fire} of them fire, ${Math.round(w * h * 4 / 1024)} KB`); process.exit(bad.length ? 1 : 0)
