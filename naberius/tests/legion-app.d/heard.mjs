// The cave's sounds: everything the page calls has a recording, every recording lies there and can be read, and none lies there that nobody plays. heard.mjs FOLDER_OF_UI
import {readFileSync, readdirSync, existsSync} from "node:fs"
import {pathToFileURL} from "node:url"
import {createRequire} from "node:module"
const small = createRequire(import.meta.url)("./small.js"), left = {}
const ui = process.argv[2], bad = [], want = (what, ok, more = "") => { if (!ok) bad.push(`${what} ${more}`.trim()) }
const {HOW, ALWAYS, BURNS, FILES, WALL, STRUCK, Ear} = await import(pathToFileURL(ui + "/heard.js"))
const code = readdirSync(ui).filter(f => f.endsWith(".js")), called = new Map(), dir = ui + "/sound", there = existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith(".wav")).map(f => f.slice(0, -4)) : []
for (const f of code) { const t = readFileSync(`${ui}/${f}`, "utf8"); for (const m of t.matchAll(/onSound\?\.\(([^)]*)\)/g)) { const n = [...m[1].matchAll(/"([^"]+)"/g)].map(q => q[1]); want("a sound without a name of its own:", n.length || /^e\.snd\b/.test(m[1]) && /\bsnd: /.test(t), `${f}: ${m[0]}`); for (const w of n) called.set(w, f) }
  for (const m of t.matchAll(/\bsnd: ([^,}]+)|\bSND = \[([^\]]+)\]/g)) for (const q of (m[1] || m[2]).matchAll(/"([^"]+)"/g)) called.set(q[1], f) }          // a film says beside each of its moments what is heard with it
want("nobody calls anything", called.size > 9, `only ${called.size}`)
for (const [n, f] of called) want("called, but nobody knows it:", HOW[n], `${n} in ${f}`)
const own = [...readFileSync(ui + "/heard.js", "utf8").matchAll(/\["(\w+)", \d+, \d+\]/g)].map(m => m[1])          // breath and drops come by themselves
for (const n of Object.keys(HOW)) want("known, but nobody calls it:", called.has(n) || own.includes(n), n)
want("recordings", there.length > 9, `only ${there.length} in ui/sound`)
for (const n of [...FILES, ...STRUCK]) want("no recording:", there.includes(n), n)
for (const n of there) want("a recording that nobody plays:", FILES.includes(n) || STRUCK.includes(n) || Object.values(HOW).some(h => h[0].includes(n)), n)          // a scene that is kept out for now (PLAYS) leaves its own where they are, they only aren't loaded
let all = 0; for (const n of there) {
  const b = readFileSync(`${dir}/${n}.wav`), s = new Int16Array(b.buffer.slice(b.byteOffset + 44, b.byteOffset + b.length - b.length % 2)), most = s.reduce((m, v) => Math.max(m, Math.abs(v)), 0); all += b.length
  want("not 16 bit PCM with one channel:", b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 36, 40) === "data" && b.readUInt16LE(20) === 1 && b.readUInt16LE(22) === 1 && b.readUInt16LE(34) === 16, n); want("nothing to hear in it:", most > 1500, n); want("begins or ends with a crack:", ["fire", "room", "burns"].includes(n) || Math.abs(s[0]) < 400 && Math.abs(s[s.length - 1]) < 400, n)
}
for (const n of there) left[n] = small.left(small.sides(readFileSync(`${dir}/${n}.wav`).subarray(44), 1), 22050)
// what a small loudspeaker can give of them at 7 of 10, where the shell adds nothing and takes nothing away
const db = v => 20 * Math.log10(v), within = (v, [a, z]) => v > a && v < z
for (const [n, [of, v]] of Object.entries(HOW)) for (const f of of) if (left[f]) { const l = left[f].most + db(v); want("too little or too much of it above 300 Hz:", within(l, small.OWN[n] || small.DEED), `${f} ${l.toFixed(1)} LUFS`) }
{ const l = 10 * Math.log10(ALWAYS.reduce((s, [n, v]) => s + 10 ** (((left[n]?.all ?? -99) + db(v)) / 10), 0)); want("the cave by itself, above 300 Hz:", within(l, small.CAVE), `${l.toFixed(1)} LUFS`) }
// A budget of our own, no wall in the app. It was 6 MB; 28 recordings of the revolver and the sword came on top: 1.4 MB more memory, 0.01 s more to load (measured on the Go, not on a Thor). Before it goes up again: which old ones can go?
want("too much for the app:", all < 7e6, `${(all / 1e6).toFixed(1)} MB`)
for (const l of [...ALWAYS, BURNS]) want("a loop:", FILES.includes(l[0]) && l[1] > 0 && l[1] <= 1, l[0])
// the ear itself, with a shell that only writes down
let id = 0; const on = new Map(), heard = []; globalThis.Shell = {sounds: async names => ({ok: true, missing: [], names}), sound: (n, o) => { heard.push([n, o]); if (o.loop) on.set(++id, n); return id }, hush: i => on.delete(i)}
const life = {asleep: false, s: {fire: 0}}, ear = new Ear(life); await ear.start(); const loops = () => [...on.values()].sort().join(" ")
want("what is always there:", loops() === "fire fire room", loops())
for (const n of Object.keys(HOW)) { const k = heard.length; ear.says(n); want("isn't heard:", heard.length > k && HOW[n][0].includes(heard[k][0]) && heard[k][1].volume > 0 && heard[k][1].volume <= 1, n) }
want("the letter burns:", loops() === "burns fire fire room", loops()); life.s.fire = 1; for (let i = 0; i < 50; i++) ear.moment(); want("still:", loops() === "burns fire fire room", loops()); life.s.fire = 0; for (let i = 0; i < 20; i++) ear.moment(); want("and goes out with it:", loops() === "fire fire room", loops())
life.asleep = true; ear.moment(); want("he sleeps: silence", !on.size, loops()); const quiet = heard.length; for (let i = 0; i < 2000; i++) ear.moment(); want("and it stays silent", heard.length === quiet); life.asleep = false; ear.moment(); want("he's awake again:", loops() === "fire fire room", loops())
ear.quiet = true; ear.moment(); const still = heard.length; ear.says("slam"); for (let i = 0; i < 300; i++) ear.moment(); want("another device's screen is on: silence", !on.size && heard.length === still, loops()); for (const [scene, l] of Object.entries(WALL)) { const k = heard.length, name = scene === "light" ? "light10" : scene, long = Math.max(...l.map(q => q[0])) + 1, all = () => { for (let t = 0; t < long; t += 1 / 24) ear.strikes(name, t, t + 1 / 24) }; ear.wall = false; all(); want("the wall is heard over the sound of over there:", heard.length === k, scene); ear.wall = true; all(); want("not every sound of the wall is heard once:", heard.length === k + l.length && heard.slice(k).every(([n, o]) => there.includes(n) && o.volume > 0 && o.volume <= 1 && Math.abs(o.pan) <= 1 && o.rate >= .25 && o.rate <= 4), `${scene}: ${heard.length - k} of ${l.length}`); ear.wall = false; heard.length = k }
ear.quiet = false; ear.moment(); want("and then the cave again:", loops() === "fire fire room", loops())
const mute = new Ear(life); globalThis.Shell.sounds = async () => { throw new Error("none") }; const k = heard.length; await mute.start(); mute.says("page"); mute.moment(); want("a shell without sounds breaks nothing", heard.length === k)
console.log(bad.length ? "WRONG:\n  " + bad.join("\n  ") : `${called.size} sounds are called, ${there.length} recordings, ${(all / 1e6).toFixed(1)} MB: all there`); process.exit(bad.length ? 1 : 0)
