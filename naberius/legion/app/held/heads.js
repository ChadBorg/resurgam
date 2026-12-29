// His three heads as a strip of small pictures, for the moment Home is held: Held.java draws them larger. Out of the page's own drawing, so it is the same dog:
//   node heads.js UI_FOLDER OUT.png        (the container of the tests has node)
// Pictures, left to right: reads, looks up half, looks up, looks up with eyes shut, speaks
import {writeFileSync, mkdtempSync, cpSync} from "node:fs"
import {deflateSync, crc32} from "node:zlib"
import {tmpdir} from "node:os"

const box = mkdtempSync(tmpdir() + "/heads-"); cpSync(process.argv[2], box, {recursive: true}); writeFileSync(box + "/package.json", '{"type": "module"}')
const {middle, side} = await import(box + "/naberius.js"), {palette, MATS, CANDLE} = await import(box + "/light.js")
const W = 128, H = 66, ramp = palette(), warm = CANDLE.map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)))
const POSES = [
  [{tip: -12, lid: .5}, {down: 1, lid: .5, look: 0}, {tip: 8, lid: .5}],
  [{tip: -4, lid: .5}, {down: .5, lid: 0, look: 0}, {tip: 4, lid: 0}],
  [{tip: 10, lid: 0}, {down: -.8, lid: 0, look: 0}, {tip: 12, lid: 0, ear: .3}],
  [{tip: 10, lid: 1}, {down: -.8, lid: 1, look: 0}, {tip: 12, lid: 1, ear: .3}],
  [{tip: 8, lid: 0}, {down: -.6, lid: 0, look: 0, jaw: .6}, {tip: 10, lid: 0, jaw: .2}]]
const out = new Uint8Array(W * POSES.length * H * 4)
// a lamp from below on each side, as the candles stand
const lit = (m, nx, ny, own, x, y) => {
  if (m === 25) return own > 2.5 ? [255, 212, 219] : own > .5 ? [255, 47, 73] : own > -1.5 ? [178, 23, 43] : [92, 13, 26]
  const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny))); let hot = 0
  for (const lx of [-14, W + 14]) { const d = [lx - x, H + 10 - y, 30], l = Math.hypot(...d), e = 1 + l * l / 3600; hot += Math.max(0, (nx * d[0] + ny * d[1] + nz * d[2]) / l * .82 + .18) / (e * Math.sqrt(e)) * 1.5 }
  const moon = Math.max(0, (nx * -.12 + ny * -.85 + nz * .3) / .91) * .34 + Math.max(0, 1 - nz * 1.25) * .25; hot = (1 - Math.exp(-hot * 1.15)) * .74
  let lev = (.22 + hot + moon) * 7.2 + own * .5; if (m === 45 || m === 46) lev = 2.45 + Math.max(-1, Math.min(1, lev - own * .5 - 2.6)) * .3 + own * .5
  const i = Math.max(0, Math.min(7, Math.floor(lev))), row = hot > moon * .8 && hot > .05 ? 0 : 1, at = ((m + MATS * row) * 8 + i) * 4; return [ramp[at], ramp[at + 1], ramp[at + 2]] }
POSES.forEach(([left, mid, right], n) => {
  const put = (s, x, y, flip, lift = 0) => { for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const k = (j * s.w + i) * 4, a = s.data[k + 3]; if (!a) continue
    const X = Math.round(flip ? x + s.ox - i - 1 : x - s.ox + i), Y = Math.round(y - s.oy + j); if (X < 0 || Y < 0 || X >= W || Y >= H) continue
    const c = lit(s.data[k], (s.data[k + 1] / 127.5 - 1) * (flip ? -1 : 1), s.data[k + 2] / 127.5 - 1, (a - 128) / 16 + lift, X, Y), t = (Y * W * POSES.length + n * W + X) * 4; out.set([...c, 255], t) } }
  const cx = W / 2, y = H + 2
  put(side(left), cx - 22, y - 8 - 3, false); put(side({...right, low: .24}), cx + 20, y - 8 - 1, true, .9); put(middle(mid), cx, y, false)
})
const chunk = (name, d) => { const b = Buffer.concat([Buffer.from(name), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc32(b)); return Buffer.concat([l, b, c]) }
const w = W * POSES.length, head = Buffer.alloc(13); head.writeUInt32BE(w); head.writeUInt32BE(H, 4); head.set([8, 6, 0, 0, 0], 8)
const raw = Buffer.alloc((w * 4 + 1) * H); for (let y = 0; y < H; y++) raw.set(out.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1)
writeFileSync(process.argv[3], Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw, {level: 9})), chunk("IEND", Buffer.alloc(0))]))
