// The six signs of the row on the left: each is there at rest and lit, fits its place, and at rest nobody looks out of it with a red eye: red means on. rail.mjs FOLDER_OF_UI
import {pathToFileURL} from "node:url"
import {readFileSync} from "node:fs"
const U = process.argv[2], bad = [], want = (what, ok, got) => { if (!ok) bad.push(`${what}${got === undefined ? "" : `: ${JSON.stringify(got)}`}`) }
class E { constructor() { Object.assign(this, {dataset: {}, style: {}, dots: new Map()}) } setAttribute() {} getContext() { const c = this; return {clearRect() { c.dots.clear() }, drawImage(o) { c.dots = new Map(o.dots) }, set fillStyle(v) { c.ink = v }, fillRect(x, y) { c.dots.set(`${x},${y}`, c.ink) }} } }
Object.assign(globalThis, {devicePixelRatio: 2.5, innerWidth: 768, innerHeight: 432, addEventListener() {}, document: {createElement: () => new E(), documentElement: {style: {setProperty() {}}}, querySelectorAll: () => []}, performance: {now: () => 0}, matchMedia: () => ({matches: false, addEventListener() {}})})
const {HIS} = await import(pathToFileURL(U) + "/his.js"), {sign, shine} = await import(pathToFileURL(U) + "/small.js"), main = readFileSync(U + "/main.js", "utf8"), css = readFileSync(U + "/app.css", "utf8")
const HERE = JSON.parse((main.match(/const HERE = (\{[^}]*\})/)?.[1] || "{}").replace(/(\w+):/g, '"$1":')), names = Object.values(HERE); want("the row has six signs of its own", new Set(names).size === 6, names)
for (const p of [...main.matchAll(/\["(\w+)", "[A-Z][\w ]*", \(\) => this\.(?:search|open|visit)\(/g)].map(m => m[1])) want("a page in the row has no sign", !!HERE[p], p)
// how wide the row is, where its words begin, and how long the longest is ("Passed through" at 14 px): the sign must end before the word, and the word before the candle of the list
const rail = +main.match(/rail: slim \? 30 : (\d+)/)?.[1]; want("the row is too narrow for its longest word", rail >= 80, rail); want("the page begins with another width than it gets", Math.abs(parseFloat(css.match(/--rail: ([\d.]+)px/)[1]) - rail * 2.168) < .2)
const RED = new Set("RQq"), across = (r, w) => { const out = [], at = (x, y) => w.has(r[y]?.[x]); r.forEach((l, y) => [...l].forEach((c, x) => { if (at(x, y) && at(x + 1, y) && at(x - 1, y) && at(x, y + 1) && at(x, y - 1) && ![1, -1].some(i => [1, -1].some(j => at(x + i, y + j)))) out.push([x, y]) })); return out }
for (const n of names) {
  const a = HIS[n], b = HIS[n + "+"]; want(`${n} isn't drawn at rest and lit`, a && b); if (!a || !b) continue
  for (const [r, how] of [[a, "at rest"], [b, "lit"]]) { want(`${n} doesn't fit ${how}`, r.length <= 19 && Math.max(...r.map(l => l.length)) <= 21, [r.length, Math.max(...r.map(l => l.length))]); want(`${n} has a dot nobody knows`, /^[.kabcdewxygGHorRQqEmn1-7]*$/.test(r.join("")), r.join("").replace(/[.kabcdewxygGHorRQqEmn1-7]/g, "")); want(`${n} has a cross in it ${how}`, !across(r, new Set("orRQq")).length, across(r, new Set("orRQq"))) }
  want(`${n} glows although nobody is there`, !/[Qq]/.test(a.join(""))); want(`${n} doesn't light up`, /Q/.test(b.join("")))
  // lit 1 is the row at rest, 2 the candle beside it, 3 its page is open: red then, but not in the candle's warm light
  const c = sign(n); const look = l => { shine(c, l); return new Map(c.dots) }, [rest, on, open] = [1, 2, 3].map(look), ink = m => [...m.values()].join(); want(`${n} looks the same with the candle beside it`, ink(rest) !== ink(on)); want(`${n} doesn't say that its page is open`, ink(open) !== ink(rest) && ink(open) !== ink(on)); shine(c, 1); want(`${n} doesn't go back to rest`, ink(c.dots) === ink(rest))
}
// a copy or an update that failed shows the same sign, broken: not one dot is lost
for (const n of ["twice", "helm"]) for (const l of ["", "+"]) { const whole = HIS[n + l].join("").replace(/\./g, ""), broke = (HIS[`${n}/${l}`] || []); want(`${n}/${l} lost something when it broke`, broke.join("").replace(/\./g, "").length === whole.length); want(`${n}/${l} doesn't fit`, broke.length && broke.length <= 20 && Math.max(...broke.map(q => q.length)) <= 22, [broke.length, Math.max(0, ...broke.map(q => q.length))]) }
if (bad.length) { console.log("WRONG, the row on the left:\n  " + bad.join("\n  ")); process.exit(1) }
console.log("the row on the left: six signs, ember at rest, red when on, nothing touches: all right")
