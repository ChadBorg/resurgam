// The big scene goes from one part to the next without a jump: what is left of the bat lies in the last picture after the shot exactly where it lies in the first one of its way into the gun, the gun stays in place, and his heads too. The real scene, without a picture.
// node seam.mjs <folder of the pages>
import {pathToFileURL} from "node:url"
const U = pathToFileURL(process.argv[2]), {Life} = await import(U + "/room-life.js"), A = await import(U + "/about.js"), {Stage, bothers, hits} = await import(U + "/fury.js"), {clads, LONG} = await import(U + "/clads.js")
let wrong = 0; const want = (what, ok, more = "") => { if (!ok) { wrong++; console.log(`WRONG: ${what} ${more}`) } }
const me = new Life(7, {born: true}), s = me.s, seen = {hits: [], clads: []}; let part = "", slips = 0, g; me.onSlip = e => { slips++; console.log("SLIP", e.stack) }; s.gone_staff = true
me.run((function* () { yield* A.seated(me, {k: 1.2, foot: [-78, 7], heat: 1, inside: true}, 16); yield 100; g = Stage(me); yield* bothers(me, g); part = "hits"; yield* hits(me, g); part = "clads"; yield* clads(me, g); part = "over"; while (true) yield 1 })(), "show")
// What lies there, with the name that says all its look depends on; how far a piece is bent just now is taken out: it twitches
const lies = () => (s.act?.behind || []).filter(q => q.key.startsWith("remains")).map(q => ({key: q.key.replace(/"bend":-?[\d.]+,?/, ""), bend: +(q.key.match(/"bend":(-?[\d.]+)/) || [0, 0])[1], x: q.x, y: q.y}))
const head = h => [h.x || 0, h.y || 0, h.tip || 0]
for (let i = 0; i < 4000 && part !== "over"; i++) { me.step(); if (seen[part]) seen[part].push({lies: lies(), aim: g.aim, grip: [...g.grip], heads: [s.left, s.right, s.mid].flatMap(head)}) }
const a = seen.hits.at(-1), b = seen.clads[0]; want("both parts were played", a && b && seen.clads.length === LONG, `${seen.hits.length} and ${seen.clads.length}`); want("nothing slipped", !slips)
if (a && b) {
  const names = l => l.map(q => `${q.key} at ${q.x},${q.y}`); want("every piece lies where it lay, dot for dot", names(a.lies).join("|") === names(b.lies).join("|"), "\n  " + names(a.lies).filter(q => !names(b.lies).includes(q)).join("\n  ") + "\n  now\n  " + names(b.lies).filter(q => !names(a.lies).includes(q)).join("\n  "))
  want("at least nine bones lie there", a.lies.filter(q => /finger|spine|jaw|claw/.test(q.key)).length >= 9); want("none springs open or shut", a.lies.every((q, i) => Math.abs(q.bend - (b.lies[i]?.bend ?? 9)) <= .15))
  want("the gun stays where it is", Math.abs(a.aim - b.aim) <= 1 && Math.hypot(a.grip[0] - b.grip[0], a.grip[1] - b.grip[1]) <= 1, `${a.aim} ${a.grip} and ${b.aim} ${b.grip}`); want("so do his heads", a.heads.every((v, i) => Math.abs(v - b.heads[i]) <= 1), `${a.heads} and ${b.heads}`)
  want("in the end nothing lies there any more", !seen.clads.at(-1).lies.length, seen.clads.at(-1).lies.map(q => q.key).join(" "))
}
console.log(wrong ? `${wrong} wrong` : "seam: all good"); process.exit(wrong ? 1 : 0)
