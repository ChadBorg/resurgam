// No sleeve without a hand: every hand his poses name has to be drawn. A name that nobody draws makes no error, only an empty cuff, and that is seen by the owner first. hands.mjs FOLDER_OF_UI
import {readdirSync, readFileSync} from "node:fs"
import {pathToFileURL} from "node:url"
const ui = process.argv[2], {arm} = await import(pathToFileURL(ui + "/naberius.js")), named = new Map()
for (const f of readdirSync(ui).filter(f => f.endsWith(".js"))) for (const m of readFileSync(ui + "/" + f, "utf8").matchAll(/(?:what: |\], )"([a-z]+)"/g)) named.set(m[1], f)
const dots = what => { const s = arm({elbow: [58, -54], wrist: [30, -60], what}); return [s, s.front].filter(Boolean).reduce((n, p) => n + p.data.reduce((k, v, i) => k + (i % 4 === 3 && v ? 1 : 0), 0), 0) }
// "what:" is also said of what flies about in the big scenes, and that is no hand of his. Each with who draws it instead
const ELSE = {gun: "held.js: the fist round the grip", flash: "scene.js: the fire of the shot", soul: "scene.js: what comes out of the barrel", loose: "scene.js: a piece that flies", tendon: "knits.js: a cord on the gun", rib: "knits.js: a rib on the gun"}
for (const [what, by] of Object.entries(ELSE)) { if (!named.has(what)) console.log(`note: nobody says "${what}" any more (${by})`); named.delete(what) }
const none = dots("nobody draws this one"); let bad = 0
for (const [what, file] of named) { const n = dots(what) - none; if (n < 60) { bad++; console.log(`WRONG: ${file} names the hand "${what}", and it's an empty sleeve (${n} dots)`) } }
if (named.size < 12) { bad++; console.log(`WRONG: only ${named.size} hands found, the poses are written differently now`) }
console.log(bad ? `${bad} wrong` : `${named.size} hands named, and every one of them is drawn: all right`); process.exit(bad ? 1 : 0)
