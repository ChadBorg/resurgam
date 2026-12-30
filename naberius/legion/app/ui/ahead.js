// Sheets that are finished already. Most of what he does is painted while he sits there and reads, a bite at a time (below.js, bites). For his big scenes that isn't enough: a single sheet of them takes up to a third of a second, he'd stand still meanwhile, and nobody knows when another device's screen is opened.
// So their sheets come along with the app: ahead-NAME.bin, painted by the scenes' own paints() on the computer that makes the app (../../ahead/make.mjs). They only fill the store (stage.js), his light falls on them here as on all others. What isn't in the file is painted as ever, so without it nothing is missing, it's only slower.
// SHIPS: the scenes whose sheets come along. [] keeps all of them out: nothing is fetched, everything is painted here
export const SHIPS = ["evening", "grown"]
// What's in a file, unpacked: how long the head is (4 bytes), the head, then the numbers: first all lists of colours, then all rows, then the dots of the sheets with more than 256 colours, then all others. Every sheet lies in it as in the store (packs in stage.js), so nothing has to be copied
export function book(buffer) {
  const long = new DataView(buffer).getUint32(0, true), {hash, sheets} = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, long))); let at = 4 + long; at += -at & 3
  const size = (n, i) => sheets.reduce((a, s) => a + (i === 1 ? s[6] : i === 2 ? s[2] * 2 : s[6] > 256 ? s[7] : 0), 0) * n, a32 = at, a16 = a32 + size(4, 1), b16 = a16 + size(2, 2), a8 = b16 + size(2, 3), go = [a32, a16, b16, a8], all = []
  for (const [key, w, h, ox, oy, more, many, dots] of sheets) { const list = new Uint32Array(buffer, go[0], many), rows = new Uint16Array(buffer, go[1], h * 2), big = many > 256, d = big ? new Uint16Array(buffer, go[2], dots) : new Uint8Array(buffer, go[3], dots); go[0] += many * 4; go[1] += h * 4; if (big) go[2] += dots * 2; else go[3] += dots; all.push([key, {w, h, ox, oy, more: more ?? undefined, rows, list, dots: d, bytes: rows.byteLength + list.byteLength + d.byteLength}]) }
  return {hash, sheets: all}
}
export async function opens(name) { const r = await fetch(`ahead-${name}.bin`); if (!r.ok) throw Error(`ahead-${name}.bin: ${r.status}`); return book(await new Response(r.body.pipeThrough(new DecompressionStream("deflate"))).arrayBuffer()) }
// There's nothing to do just now: whoever asks comes again in the next moment (below.js, bites)
export const WAIT = Symbol("wait")
export const PATIENCE = 20e3          // ms. A file that takes longer than that doesn't come at all, and he'd sit there and wait for it all evening
// For Cave.ahead, before the scene's own paints: one yield after each bite. It returns true when all of it is in the store, then paints() has nothing left to do
export function* fills(stage, name) {
  if (!SHIPS.includes(name)) return false; let got = null, no = null; const since = performance.now(); opens(name).then(b => { got = b }, e => { no = e }); while (!got && !no) { yield WAIT; if (!got && performance.now() - since > PATIENCE) no ||= Error(`ahead-${name}.bin: it doesn't come`) } if (no) { Shell.log?.(`ahead: ${no.message}`); return false }
  let n = 0; (stage.came ||= new Map()).set(name, got.sheets.map(s => s[0])); for (const [key, p] of got.sheets) { stage.takes(key, p); stage.needs(key); if (++n % 40 === 0) yield } return true          // written down first: if nobody wants the rest any more, the first ones have to leave as well
}
// It has been played, or won't be: its sheets leave the store again
export function drops(stage, name) { const l = stage?.came?.get(name); if (l) { stage.came.delete(name); stage.drops(l) } }
