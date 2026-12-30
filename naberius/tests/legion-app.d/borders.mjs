// Every graphics chip gives a dot the same tone. A dot's height is read back out of a byte, and many tones change exactly at such a height: a chip that comes out a hair above or below it paints another colour than the pictures that were approved. borders.mjs FOLDER_OF_UI
// The formula is taken out of light.js as it stands there and worked out for all 256 bytes as four chips would: with 32 or with 16 bits, dividing by 255 or multiplying by one 255th. Each time it has to be exactly the byte / 16 - 8
import {pathToFileURL} from "node:url"
const L = await import(pathToFileURL(process.argv[2]) + "/light.js"), found = [...L.lightF.matchAll(/float own = ([^;]+);/g)], wrong = []
const bits = n => v => { if (!v || !Number.isFinite(v)) return v; const e = Math.floor(Math.log2(Math.abs(v))), k = 2 ** (Math.max(e, n === 11 ? -14 : -126) - n + 1), q = v / k, f = Math.floor(q), r = q - f; return (r > .5 || r === .5 && f % 2 ? f + 1 : f) * k }          // so many digits, the last one rounded to the even one
// a formula out of a shader: + - * / floor() and brackets, rounded after every step
const works = (text, a, f) => {
  const t = text.match(/g\.a|floor|\d*\.?\d+\.?|[-+*/()]/g); let i = 0; if (t.join("") !== text.replace(/\s/g, "")) throw Error("borders.mjs can't read: " + text)
  const one = () => { const w = t[i++]; if (w === "(") { const v = sum(); i++; return v } if (w === "floor") { i++; const v = Math.floor(sum()); i++; return v } return w === "g.a" ? a : f(Number(w)) }
  const times = () => { let v = one(); while (t[i] === "*" || t[i] === "/") { const o = t[i++], w = one(); v = f(o === "*" ? v * w : v / w) } return v }, sum = () => { let v = times(); while (t[i] === "+" || t[i] === "-") { const o = t[i++], w = times(); v = f(o === "+" ? v + w : v - w) } return v }
  return sum()
}
const beside = text => [24, 11].flatMap(n => { const f = bits(n), third = f(1 / 255); return [["dividing", a => f(a / 255)], ["multiplying", a => f(f(a) * third)]].map(([how, reads]) => [`${n === 24 ? 32 : 16} bits, ${how}`, Array.from({length: 256}, (_, a) => a).filter(a => works(text, reads(a), f) !== a / 16 - 8)]) }).filter(([, l]) => l.length)
if (found.length !== 1) wrong.push(`light.js reads the height ${found.length} times, this test knows of one`)
for (const [, text] of found) for (const [chip, l] of beside(text)) wrong.push(`${chip}: ${l.length} of 256 bytes come out beside, the first ${l.slice(0, 5).join(", ")}. It has to be rounded: ${text}`)
if (!beside("g.a * 255. / 16. - 8.").length) wrong.push("the test itself: it no longer sees that the formula without rounding is wrong")
if (/precision (mediump|lowp) float/.test(L.lightF)) wrong.push("light.js asks for less than 32 bits")
console.log(wrong.length ? "borders: WRONG\n  " + wrong.join("\n  ") : "borders: every chip gives a dot the same tone"); process.exit(wrong.length ? 1 : 0)
