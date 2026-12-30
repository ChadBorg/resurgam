// What the wall goes through when somebody strikes it from behind, up to the arm that breaks through and is dragged back. It's drawn beforehand, because one picture of it takes far too long beside a stream. Here it's only laid down: each picture says which dots have changed.
// The file, unpacked: two bytes, how long the head is; the head: {colours: six letters each, scenes: {name: [where it begins, how many moments]}}; then the pictures. One picture: how many moments the one before it stayed, how many pieces change, and for each piece: how far it is from the last one, how long it is, its colours. A scene of one moment is only its one picture. No pieces: the scene is over
const WIDE = 248
export const FROM = 31, UNTIL = 189          // the rows it lies on: the ones between the buttons
export function reads(bytes) {
  const long = 2 + (bytes[0] | bytes[1] << 8), {colours, scenes} = JSON.parse(new TextDecoder().decode(bytes.subarray(2, long))), hues = new Uint32Array(256)
  for (let i = 0; i * 6 < colours.length; i++) { const v = parseInt(colours.slice(i * 6, i * 6 + 6), 16); hues[i + 1] = (255 << 24 | (v & 255) << 16 | v & 0xff00 | v >> 16) >>> 0 } return {hues, scenes, bytes: bytes.subarray(long)}
}
export async function opens(from = "punch.bin") { const r = await fetch(from); if (!r.ok) throw Error(`${from}: ${r.status}`); return reads(new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("deflate"))).arrayBuffer())) }
// Lays one scene down, picture by picture. onto: the wall's dots, a number of a colour each. It gives how many moments the picture that lies there now stays, and the pieces it has touched: [x0, y0, x1, y1]
export function* lays({bytes, scenes}, name, onto) {
  let [at, long] = scenes[name]; const num = () => { let v = 0, s = 0, b; do { b = bytes[at++]; v |= (b & 127) << s; s += 7 } while (b > 127); return v }; if (long > 1) num()
  for (;;) {
    const many = num(), box = []; if (!many) return
    for (let i = 0, k = FROM * WIDE; i < many; i++) { k += num(); const n = num(), y0 = Math.floor(k / WIDE), y1 = Math.floor((k + n - 1) / WIDE), x0 = y1 > y0 ? 0 : k % WIDE, x1 = y1 > y0 ? WIDE : k % WIDE + n, b = box[(y0 - FROM) >> 5] ||= [x0, y0, x1, y1 + 1]; b[0] = Math.min(b[0], x0); b[2] = Math.max(b[2], x1); b[3] = Math.max(b[3], y1 + 1); onto.set(bytes.subarray(at, at + n), k); at += n; k += n }
    yield {stays: long > 1 ? num() : 1, touched: box.filter(Boolean)}; if (long === 1) return
  }
}
