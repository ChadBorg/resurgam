// The staff takes the bat in, its great pictures: swallow.mjs FOLDER-OF-THE-DRAWINGS. It lies over his body and his book and under the fist that has the staff, stay on their sheets, need little of the store
import {pathToFileURL} from "node:url"
const U = f => import(pathToFileURL(process.argv[2]) + "/" + f), {Life} = await U("room-life.js"), {draw} = await U("scene.js"), {swallow, wakes, struck, grown, heart} = await U("swallow.js"), bad = []
let all = 0, most = 0, fires = 0
for (const [name, make, least, much] of [["it wakes, behind the gun", wakes, 1500, 0], ["it wakes, before the gun", () => wakes({front: 1}), 3000, 0], ["the claw", struck, 4000, 20], ["the claw, its blood on his fist", () => struck({front: 1}), 150, 0], ["its heart, his hand is only going in", () => heart({before: 1}), 6000, 0], ["its heart, his open hand", () => heart({before: 1, front: 1}), 900, 0], ["its heart", heart, 6000, 40], ["its heart, his hand round it", () => heart({front: 1}), 900, 0], ["the blow", swallow, 5000, 40], ["its hand on his fist", () => swallow({front: 1}), 200, 0], ["after", grown, 4000, 300], ["after, its hand is wood", () => grown({front: 1}), 200, 0]]) {
  const s = make(), {w, h, data: d} = s; let n = 0, none = 0, edge = 0, fire = 0, low = 0
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!d[i + 3]) { if (d[i]) none++; continue } n++; if (d[i] === 40) fire++; else if (d[i] !== 255) none++; if (!x || x === w - 1 || y === h - 1 || !y) edge++; if (y > 194) low++ }
  if (n < least) bad.push(`${name}: there is hardly anything on it: ${n}`); if (none) bad.push(`${name}: ${none} dots are of a material this picture doesn't have, or have colour and aren't there`)
  if (edge) bad.push(`${name}: ${edge} dots touch the edge of the sheet, there it would be cut off`); if (fire < much || fire > 1200) bad.push(`${name}: the fire of the device is only in the stone and the cracks: ${fire} dots`)
  if (low) bad.push(`${name}: ${low} dots lie below the floor`); if (w * h * 4 > 1.05e5) bad.push(`${name}: it needs ${w * h * 4} bytes of the store`)
  if (Buffer.compare(Buffer.from(d.buffer, d.byteOffset, d.length), Buffer.from(make().data.buffer))) bad.push(`${name}: drawn twice, it isn't the same picture`)
  all += w * h * 4; most = Math.max(most, n); fires += fire
}
for (const [name, s] of [["behind", wakes()], ["before", wakes({front: 1})]]) for (const y of [79, 84, 89]) if (s.data[(y * s.w + 57) * 4 + 3]) bad.push(`it wakes, ${name} the gun: where its breastbone is missing, at ${y}, one can't look through`)
const order = [], stage = {start() {}, dot() {}, finish() {}, sprite: p => order.push(p.key), part: key => ({key, more: {heart: [0, 0]}}), drawn: (key, make) => Object.assign(make(), {key})}
for (const [how, hands] of [["sits quietly", {}], ["reads with one hand and has the staff in the other", {armL: {elbow: [58, -57], wrist: [75, -63], what: "staff"}, armR: {elbow: [58, -52], wrist: [22, -40], what: "grasp"}}]]) {
  const l = new Life(7, {born: true}); for (let i = 0; i < 40; i++) l.step(); for (const k in hands) Object.assign(l.s[k], hands[k]); let event = {key: "swallow", make: swallow, front: () => grown({front: 1})}
  const at = (k = "swallow") => { order.length = 0; draw(stage, {...l.state, event}); return order.indexOf(k) }, e = at(), all = re => order.map((k, i) => re.test(k) ? i : -1).filter(i => i >= 0), arm = all(/^arm/), body = all(/^(mid|side|sleeve|yoke|lap)/)
  if (e < 0) bad.push(`he ${how}: the stage doesn't show it`); if (arm.length !== 2) bad.push(`he ${how}: ${arm.length} arms in this test`); if (arm.some(i => i < e)) bad.push(`he ${how}: it lies over one of his arms, and over the fingers on it`); if (!body.length || body.some(i => i > e)) bad.push(`he ${how}: it lies under his body or a head`)
  if (order.indexOf("swallowfront") < Math.max(...arm)) bad.push(`he ${how}: what belongs before his fist lies under it`); event = null; if (at() >= 0) bad.push(`he ${how}: it's still there when nothing happens`)
}
console.log(bad.length ? bad.map(b => "NOT RIGHT: " + b).join("\n") : `the staff takes the bat in: twelve drawings, at most ${most} dots, ${fires} dots of fire in all, ${Math.round(all / 1024)} KB together`); process.exit(bad.length ? 1 : 0)
