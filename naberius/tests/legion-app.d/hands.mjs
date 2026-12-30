// No sleeve without a hand: every hand his poses name has to be drawn. A name that nobody draws makes no error, only an empty cuff, and that is seen by the owner first. hands.mjs FOLDER_OF_UI
import {readdirSync, readFileSync} from "node:fs"
import {pathToFileURL} from "node:url"
const ui = process.argv[2], {arm} = await import(pathToFileURL(ui + "/naberius.js")), named = new Map()
for (const f of readdirSync(ui).filter(f => f.endsWith(".js"))) for (const m of readFileSync(ui + "/" + f, "utf8").replace(/\bholds\([^;]*/g, "").matchAll(/(?:what: |\], )"([a-z]+)"/g)) named.set(m[1], f)
const dots = what => { const s = arm({elbow: [58, -54], wrist: [30, -60], what}); return [s, s.front].filter(Boolean).reduce((n, p) => n + p.data.reduce((k, v, i) => k + (i % 4 === 3 && v ? 1 : 0), 0), 0) }
// "what:" is also said of what flies about in the big scenes, and that is no hand of his. Each with who draws it instead
const ELSE = {gun: "held.js: the fist round the grip", flash: "scene.js: the fire of the shot", soul: "scene.js: what comes out of the barrel", loose: "scene.js: a piece that flies", tendon: "knits.js: a cord on the gun", rib: "knits.js: a rib on the gun"}
for (const [what, by] of Object.entries(ELSE)) { if (!named.has(what)) console.log(`note: nobody says "${what}" any more (${by})`); named.delete(what) }
const none = dots("nobody draws this one"); let bad = 0
// And four names say that somebody else draws this hand of his. So it's counted there, with the hand and without it, and it has to be as large as any other
const load = f => import(pathToFileURL(ui + "/" + f)), {clutch} = await load("sword.js"), {growing, fists} = await load("grows.js"), {draw} = await load("scene.js"), {Life} = await load("room-life.js"), full = s => s ? s.data.reduce((k, v, i) => k + (i % 4 === 3 && v ? 1 : 0), 0) : 0, at = {elbow: [58, -54], wrist: [30, -60]}
const round = view => full(clutch({...at, aim: 90, view})) - full(arm({...at, what: view === "palm" ? "sword" : "fist", way: [-28, -6], tail: 0}))
const behind = () => { const l = new Life(7, {born: true}), empty = {w: 1, h: 1, ox: 0, oy: 0, data: new Uint8Array(4), more: {heart: [0, 0]}}, made = [], part = (key, make) => { if (key.startsWith("arm")) made.push(make); return empty }; Object.assign(l.s, {up: 24, stands: 0, armL: {what: "wrings", none: 1, elbow: [150, 130], wrist: [150, 130]}, armR: {what: "back", elbow: [63, -56], wrist: [40, -40]}}); draw({part, drawn: part, start() {}, sprite() {}, dot() {}, finish() {}}, l.state); return Math.max(0, ...made.map(m => { const s = m(); return full(s) + full(s.front) })) - none }
const least = () => { let n = 1e9, k = 0; for (const o of growing()) if (k++ % 20 === 0) n = Math.min(n, full(fists(o.fists)) / o.fists.length); return n }
const THERE = {wrings: ["grows.js: both his fists round the creature", least], back: ["scene.js: the hand behind his back, with the book", behind], sword: ["sword.js: the fist round the grip, from the side of its palm", () => round("palm")], fist: ["sword.js: the same from the back of the hand", () => round("grips")]}
for (const [what, [by, count]] of Object.entries(THERE)) { if (!named.delete(what)) { console.log(`note: nobody says "${what}" any more (${by})`); continue } const n = Math.round(count()); if (n < 60) { bad++; console.log(`WRONG: "${what}" is drawn by ${by}, and there's no hand there (${n} dots)`) } }
for (const [what, file] of named) { const n = dots(what) - none; if (n < 60) { bad++; console.log(`WRONG: ${file} names the hand "${what}", and it's an empty sleeve (${n} dots)`) } }
if (named.size < 12) { bad++; console.log(`WRONG: only ${named.size} hands found, the poses are written differently now`) }
console.log(bad ? `${bad} wrong` : `${named.size} hands named, and every one of them is drawn: all right`); process.exit(bad ? 1 : 0)
