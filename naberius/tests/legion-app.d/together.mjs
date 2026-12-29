// How far a letter is burnt when it stands for several files: it has to end, whatever becomes of each of them. together.mjs FOLDER_OF_UI
import {pathToFileURL} from "node:url"
const {together} = await import(pathToFileURL(process.argv[2] + "/below.js")); let bad = 0
const j = (state, part = 0, size = 100) => ({state, part, size}), want = (what, got, right) => { if (got !== right) { bad++; console.log(`WRONG: ${what}: ${got}, not ${right}`) } }
want("nothing", together([]), null)
want("one half way", together([j("moving", .5)]), .5)
want("one is through", together([j("done")]), 1)
want("a file without a byte", together([j("done", 0, 0), j("moving", .5, 100)]), .75)
want("one failed", together([j("failed", .4)]), null)
want("one stopped", together([j("stopped", .4)]), null)
want("one done, one still moving", together([j("done"), j("moving", .5)]), .75)
want("one failed, one still moving: the one that moves counts", together([j("failed", .1), j("moving", .5)]), .5)
want("one done, one failed: it ends", together([j("done"), j("failed", .3)]), null)
want("one done, one stopped on purpose: it ends well", together([j("done"), j("stopped", .3)]), 1)
want("stopped and failed", together([j("stopped"), j("failed")]), null)
want("the failed one goes on", together([j("done"), j("moving", .3)]), .65)
// every mixture of up to four that is through ends in 1 or null, and before that it's below 1
const ends = ["done", "failed", "stopped"], mix = n => n ? mix(n - 1).flatMap(m => [...ends, "moving", "waiting"].map(s => [...m, s])) : [[]]
for (let n = 1; n < 5; n++) for (const m of mix(n)) { const v = together(m.map((s, i) => j(s, .999, i % 2 ? 100 : 7))), through = m.every(s => ends.includes(s)); if (through ? v !== 1 && v !== null : !(v >= 0 && v < 1)) { bad++; console.log("WRONG:", m.join(" "), v) } }
console.log(bad ? `${bad} wrong` : "a letter for several files: all right"); process.exit(bad ? 1 : 0)
