// No address outside in the app's pages, not even in a comment: stranger.py lets no app out that has one. That only looks at the finished app, so here it's seen at once. outside.mjs FOLDER_OF_UI
import {readdirSync, readFileSync} from "node:fs"
const ui = process.argv[2], ours = new Set(["https://legion.local", "https://files.legion.local", "http://www.w3.org"]); let bad = 0, files = 0
for (const f of readdirSync(ui, {recursive: true}).filter(f => /\.(js|html|css)$/.test(f) && !/(^|\/)test/.test(f))) {
  const text = readFileSync(ui + "/" + f, "utf8"); files++
  for (const [far] of text.matchAll(/(?:https?|wss?):\/\/[\w.-]+/g)) if (!ours.has(far)) { bad++; console.log(`WRONG: ${f} names an address outside: ${far}`) }
  for (const [way] of text.matchAll(/\/desk\/|localhost|127\.0\.0\.1|\/var\/home\/|\/home\/\w/g)) { bad++; console.log(`WRONG: ${f} has a way of the tests or of whoever made it: ${way}`) }
}
if (files < 60) { bad++; console.log(`WRONG: only ${files} files were looked at`) }
console.log(bad ? `${bad} wrong` : `${files} files, and no address outside in any of them: all right`); process.exit(bad ? 1 : 0)
