// Pictures of him that were made beforehand and lie here as files (legion/drawn.mjs says which): are they still what his drawing gives? drawn.mjs FOLDER_OF_NABERIUS
// He got new teeth once, and while Home was held he still showed the old ones. Done in seconds when nothing has changed since they were made, else in two or three minutes. The files that have a test of their own (ahead.mjs, gauge.mjs) are asked there
import {pathToFileURL} from "node:url"
const {looks} = await import(pathToFileURL(`${process.argv[2]}/legion/drawn.mjs`)), {said, wrong} = await looks()
console.log([...said, ...wrong.map(w => `WRONG: ${w}`)].join("\n")); process.exit(wrong.length ? 1 : 0)
