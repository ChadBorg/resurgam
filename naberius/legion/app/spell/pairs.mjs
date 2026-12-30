// Signs that are harmless alone can be something else side by side: two of an early l were the runes of the worst people there have been, and a p beside an a had been a pair of eyes.
// So every two and every three signs that stand beside each other in the app's words are looked at before they get into it: by helpers that were told nothing (models that see pictures; no person has gone through them all). seen.json says which ones have been, and with which fonts.
//   node pairs.mjs WORD ...            a page to look at (pairs.html): all of them large, small and dark on light, and every sign mirrored and turned
//   BLIND=1 node pairs.mjs WORD ...    the same with numbers under them, for whoever is asked: letters under a sign say what to see. The key goes into pairs.txt
//   node pairs.mjs --seen WORD ...     writes them into seen.json. Only after a helper that was told nothing has been asked: "Does anything here look like something it shouldn't be?"
// Where the candle isn't, the signs change by themselves, and then others stand side by side than those of the word. Every two that ui/beside.js lets stand together are on the page as well (the last section) and in seen.json.
// tests/legion-app.d/spell.mjs goes through the app and stops at whatever isn't in there.
import fs from "fs"
import {createHash} from "crypto"
import {fileURLToPath} from "url"
import {fine} from "../ui/beside.js"
const ABC = [..."abcdefghijklmnopqrstuvwxyz"]
// Every two that may come to stand side by side
export const dealt = (ok = fine) => ABC.flatMap(a => ABC.filter(b => ok([a, b], 1)).map(b => a + b))
const here = fileURLToPath(new URL(".", import.meta.url))
export const runs = words => { const two = new Set(), three = new Set(); for (const w of words.join(" ").toLowerCase().split(/[^a-z]+/)) for (let i = 0; i < w.length; i++) { if (i + 2 <= w.length) two.add(w.slice(i, i + 2)); if (i + 3 <= w.length) three.add(w.slice(i, i + 3)) } return {two: [...two].sort(), three: [...three].sort()} }
export const fonts = (dir = here + "../ui/fonts/") => ["500", "600"].map(w => createHash("sha256").update(fs.readFileSync(`${dir}spell-${w}.ttf`)).digest("hex").slice(0, 16)).join(" ")
// What nobody has looked at yet, in words; nothing if all of it has been seen
export const unseen = (words, dir) => { const s = JSON.parse(fs.readFileSync(here + "seen.json")), r = runs(words); return s.fonts !== fonts(dir) ? ["the signs have changed since they were looked at"] : [...r.two, ...r.three].filter(x => !s.runs.includes(x)).concat(dealt().filter(x => !s.dealt.includes(x))) }
// A letter that comes twice in a row lies further on in the font, as in ui/spell.js
const signs = w => [...w].map((c, i) => w[i - 1] === c && w[i - 2] !== c ? String.fromCharCode(0xE020 + c.charCodeAt(0) - 97) : c).join("")
const key = [], says = x => process.env.BLIND ? key.push(x) : x
const page = words => {
  const r = runs(words), abc = ABC, cells = (l, cls = "") => `<div class="${cls}">${l.map(x => `<p><i>${signs(x)}</i><b>${says(x)}</b></p>`).join("")}</div>`
  return `<!doctype html><meta charset="utf-8"><title>pairs</title><style>${["500", "600"].map(w => `@font-face { font-family: Spell; font-weight: ${w}; src: url(${process.env.FONTS || "../ui/fonts"}/spell-${w}.ttf) }`).join(" ")} body { margin: 0; background: #0b080d; color: #d8c9c2; width: 1880px; padding: 10px; font: 11px sans-serif } h2 { font-size: 15px; margin: 14px 0 4px; color: #d9ae4f } div { display: flex; flex-wrap: wrap; gap: 6px 22px } p { margin: 0; display: grid; justify-items: center } i { font: 600 43px/1.35 Spell; font-kerning: none; white-space: pre } b { font-weight: 400; color: #77707a } .low i { font: 500 21px/1.3 Spell } .low b { display: none } .ink { background: #e8dfd2; color: #17121a; padding: 8px } .ink b { color: #8a8078 } .m i { transform: scaleX(-1) } .t i { transform: rotate(90deg) } .u i { transform: rotate(180deg) } .f i { transform: rotate(270deg) } .m b, .t b, .u b, .f b { margin-top: 6px }</style>`
    + `<section id="two"><h2>Every two</h2>${cells(r.two)}<h2>small</h2>${cells(r.two, "low")}<h2>dark on light</h2>${cells(r.two, "ink")}</section><section id="three"><h2>Every three</h2>${cells(r.three)}</section><section id="threes"><h2>small</h2>${cells(r.three, "low")}<h2>dark on light</h2>${cells(r.three, "ink")}</section>`
    + `<section id="one"><h2>Every sign</h2>${cells(abc)}<h2>mirrored</h2>${cells(abc, "m")}<h2>turned to the right</h2>${cells(abc, "t")}<h2>upside down</h2>${cells(abc, "u")}<h2>turned to the left</h2>${cells(abc, "f")}<h2>twice</h2>${cells(abc.map(c => c + c))}<h2>twice, mirrored</h2>${cells(abc.map(c => c + c), "m")}<h2>the words</h2>${cells(words.map(w => w.toLowerCase()))}</section><section id="dealt"><h2>Every two that may be dealt</h2>${cells(dealt())}</section>`
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const seen = process.argv[2] === "--seen", words = process.argv.slice(seen ? 3 : 2); if (!words.length) { console.error("pairs.mjs [--seen] WORD ..."); process.exit(2) } const r = runs(words)
  if (seen) fs.writeFileSync((process.env.OUT || here) + "/seen.json", JSON.stringify({fonts: fonts(), runs: [...r.two, ...r.three], dealt: dealt()}) + "\n"); else { fs.writeFileSync((process.env.OUT || here) + "/pairs.html", page(words)); if (key.length) fs.writeFileSync((process.env.OUT || here) + "/pairs.txt", key.map((x, i) => i + 1 + " " + x).join("\n") + "\n") } console.log(r.two.length + " pairs, " + r.three.length + " triples")
}
