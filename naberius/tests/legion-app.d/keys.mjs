// The signs of the buttons and of the keyboard are painted in one place (key.js, bones.js). Here: that the buttons stay as they are, dot for dot, whatever is done for the keyboard, that the keyboard has every key it needs,
// readable and in its room, and that whoever watches it hears of what moves and of nothing else. keys.mjs FOLDER_OF_UI
import {pathToFileURL} from "node:url"
import {createHash} from "node:crypto"
const ui = process.argv[2]; let now = 0, id = 0; const due = new Map(), bad = [], want = (what, ok, got) => { if (!ok) bad.push(`${what}${got === undefined ? "" : `: ${JSON.stringify(got)}`}`) }
globalThis.setTimeout = (f, ms) => { due.set(++id, [now + ms, f]); return id }; globalThis.clearTimeout = i => due.delete(i); Object.defineProperty(globalThis, "performance", {value: {now: () => now}, configurable: true})
const until = t => { for (;;) { const n = [...due].filter(([, [at]]) => at <= t).sort((a, b) => a[1][0] - b[1][0] || a[0] - b[0])[0]; if (!n) break; due.delete(n[0]); now = n[1][0]; n[1][1]() } now = t }
let asked = 0; globalThis.document = {createElement: () => ({}), querySelectorAll: () => { asked++; return [] }}
const {pressed, let_go, on, watch, burns} = await import(pathToFileURL(ui + "/key.js")), {paint, EDGE} = await import(pathToFileURL(ui + "/bones.js")), dots = p => Buffer.from(p.d.buffer).toString("base64")
// ---- the buttons: every one, at rest, pressed, held, held for a purpose, let go early and late, doing nothing. Whoever changes how a button looks, and has a yes for it, writes the new number here
const NOW = "86bc9db09fd081de", SIGNS = "a b x y start select home l1 r1 l2 r2 l3 r3 ls rs".split(" "), hash = createHash("sha256"), T = [0, 10, 20, 40, 60, 90, 130, 200, 280, 330, 400, 480, 560, 700, 1300]
const states = [{}, ...T.flatMap(t => [{is: "down", t}, {is: "held", t, long: 500}, {is: "none", t}, {is: "up", t, had: 80}, {is: "up", t, had: 900}, {is: "up", t, had: 300, long: 500}, {is: "up", t, had: 700, long: 500}])]
for (const fire of ["thor", "box", "go", ""]) { for (const n of SIGNS) for (const s of states) hash.update(dots(paint(n, {fire, ...s}))); for (const n of ["up", "left", "right", "down"]) for (const s of states) hash.update(dots(paint("dpad", {fire, [n]: s}))) }
const got = hash.digest("hex").slice(0, 16); want(`the buttons aren't the ones they were (now ${got})`, got === NOW)
// ---- the keyboard: what's on it, and the room each has on its stone, in dots
const keys = [..."abcdefghijklmnopqrstuvwxyz0123456789"].map(k => [k, 15, 13]).concat([..."@#$%&-+()/*\"':;!?=_\\"].map(k => [k, 15, 13]), [..."[]{}<>^~`,."].map(k => [k, 13, 13]), [["|", 13, 15]], Array.from({length: 12}, (_, i) => ["f" + (i + 1), 17, 8]), [["esc", 17, 8], ["tab", 20, 8], ["ctrl", 25, 8], ["alt", 19, 8], ["signs", 22, 8], ["abc", 22, 8], ["shift", 28, 13], ["back", 19, 13], ["enter", 28, 13], ["win", 17, 13], ["android", 16, 13], ["away", 17, 13], ["space", 60, 13]]), seen = new Map()
for (const [k, w, h] of keys) {
  const n = "k:" + k; let p; try { p = paint(n, {fire: "box"}) } catch (e) { want(`${n} can't be painted`, false, String(e)); continue }
  want(`${n} is too large for its stone`, p.w - 2 * EDGE <= w && p.h - 2 * EDGE - 5 <= h, [p.w - 2 * EDGE, p.h - 2 * EDGE - 5]); want(`${n} at rest isn't at rest`, p.s === 0 && p.heat === 0 && p.x === EDGE && p.y === EDGE + 1, [p.s, p.heat, p.x, p.y])
  if (k !== "space") { const d = dots(p); want(`${n} looks like ${seen.get(d)}`, !seen.has(d)); seen.set(d, n) }
  for (const s of states) { const q = paint(n, {fire: "box", ...s, long: 0}); if (q.w !== p.w || q.h !== p.h || !(q.s >= 0 && q.s <= 3) || !(q.heat >= 0 && q.heat <= 1)) { want(`${n} changes its size, or s and heat are out of bounds`, false, [s, q.w, q.h, q.s, q.heat]); break } }
}
// A, B, X and Y are the very same letters, only without the nail: whatever isn't gold is bone in the same place
for (const k of "abxy") { const a = paint(k, {}), b = paint("k:" + k, {}); let far = 0; for (let i = 0; i < a.d.length; i++) far += a.d[i] !== b.d[i]; want(`the keyboard's ${k} is another letter than the button's`, a.w === b.w && a.h === b.h && far > 3 && far <= 16, far) }
// What is on is bone again and stands in the fire: above its foot nearly as light as at rest
const light = (p, to) => { let s = 0; const d = new Uint8Array(p.d.buffer); for (let y = 0; y < to; y++) for (let x = 0; x < p.w; x++) { const i = 4 * ((y + p.y + p.s) * p.w + x); s += d[i] + d[i + 1] + d[i + 2] } return s }
for (const k of ["shift", "ctrl", "alt", "win"]) for (const stays of [false, true]) for (const t of [900, 3000, 60000]) { const h = k === "shift" || k === "win" ? 8 : 4, a = light(paint("k:" + k, {fire: "box"}), h), b = light(paint("k:" + k, {fire: "box", is: "held", t, lamp: true, stays}), h); want(`${k} can't be read well while it's on`, b > .9 * a, [t, stays, +(b / a).toFixed(2)]) }
// ---- whoever watches: what moves comes at once and together, its last picture says rest, then nothing comes any more. And the page isn't asked for it
burns("go"); const all = []; const off = watch(m => all.push([now, new Map(m)])), of = (n, from = 0) => all.filter(q => q[0] >= from && q[1].has(n)).map(q => [q[0], q[1].get(n)]); asked = 0
until(1000); pressed("k:q"); pressed("k:q"); until(1040); pressed("k:w"); until(1090); let_go("k:q"); until(1120); let_go("k:w"); until(9000)
{ const q = of("k:q"), w = of("k:w"); want("pressed, it isn't told at once", q[0]?.[0] === 1000 && q[0][1].s > 0); want("the last picture of a key isn't the one at rest", [q, w].every(v => v.at(-1)?.[1].rest === true && v.filter(z => z[1].rest).length === 1) && dots(q.at(-1)[1]) === dots(paint("k:q", {fire: "go"})))
  want("two at once aren't told together", all.some(z => z[1].has("k:q") && z[1].has("k:w"))); want("it goes on although nothing moves", q.at(-1)[0] < 1800 && w.at(-1)[0] < 1800, [q.at(-1)[0], w.at(-1)[0]]); want("a key is told that nobody pressed", all.every(z => [...z[1].keys()].every(n => n === "k:q" || n === "k:w"))) }
// Ctrl is tapped and stays on without a finger, few pictures a second; another tap, and it's off
until(10000); pressed("k:ctrl"); until(10080); let_go("k:ctrl"); on("k:ctrl", "once"); until(20000)
{ const q = of("k:ctrl", 10000), late = of("k:ctrl", 15000); want("Ctrl goes out although it's on", !q.some(z => z[1].rest) && late.every(z => z[1].heat > .3 && z[1].s === 1)); want("what stays on costs too many pictures", late.length > 5 && late.length <= 25, late.length); want("it flares up twice for one tap", q.map(z => z[1].heat).filter((v, i, a) => i && v < a[i - 1] && a[i + 1] > v).length === 0) }
pressed("k:ctrl"); until(20080); let_go("k:ctrl"); on("k:ctrl", ""); until(30000); want("switched off it doesn't go out", of("k:ctrl", 20000).at(-1)?.[1].rest === true)
// the same if the keyboard says it before the finger is gone, if it's on without any finger, and if it goes off under the finger
pressed("k:alt"); until(30050); on("k:alt", "held"); until(30100); let_go("k:alt"); until(34000); want("on before let go: it goes out", !of("k:alt").some(z => z[1].rest)); on("k:alt", ""); until(36000); want("off without a finger it doesn't go out", of("k:alt").at(-1)[1].rest === true)
on("k:win", "stays"); until(39000); want("on without a finger it doesn't burn", of("k:win").at(-1)?.[1].heat > .3); pressed("k:win"); until(39050); on("k:win", ""); until(39400); want("off under the finger it goes out before the finger is gone", !of("k:win").at(-1)[1].rest && of("k:win").at(-1)[1].s > 0); let_go("k:win"); until(45000); want("then it doesn't go out", of("k:win").at(-1)[1].rest === true)
// pressed evenly, even as the very first time: it catches once, burns without a dip, goes out once and is at rest again. The next press by itself is an ordinary one
pressed("k:d", true, 0, true); until(45045); let_go("k:d"); until(50000); pressed("k:d"); until(50045); let_go("k:d"); until(54000)
{ const v = of("k:d", 45000), a = v.filter(z => z[0] < 50000).map(z => z[1]), b = v.filter(z => z[0] >= 50000).map(z => z[1]), dips = q => q.filter((p, i) => i && i + 1 < q.length && p.heat < q[i - 1].heat && q[i + 1].heat > p.heat).length
  want("pressed evenly it doesn't burn evenly", a.length > 20 && dips(a) === 0 && a.filter(p => p.heat === 1).length > 12 && a.slice(0, -1).every(p => p.s <= 1), a.map(p => [p.s, p.heat])); want("pressed evenly it doesn't come to rest", a.at(-1).rest && dots(a.at(-1)) === dots(paint("k:d", {fire: "go"}))); want("afterwards an ordinary press isn't one any more", b[0].s === 2 && b.some(p => p.s === 3) && b.at(-1).rest, b.map(p => p.s)) }
want("the page is searched for keys that aren't in it", asked === 0, asked); off(); const n = all.length; pressed("k:z"); let_go("k:z"); until(60000); want("whoever looks away is still told", all.length === n)
if (bad.length) { console.log("WRONG: " + bad.join("\n  ")); process.exit(1) } console.log(`${keys.length} keys painted, the buttons as they were, and only what moves is told: all right`)
