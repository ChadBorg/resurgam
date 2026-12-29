// What stands on the big screen just now, as points of five dots, letter by letter: so a letter can become something else and go back to where it was. Nothing on the page is touched, nothing of it is kept or told to anybody.
import {POINT, dpr} from "../wall.js"
const visible = e => { for (; e && e.id !== "top"; e = e.parentElement) { const c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden" || +c.opacity < .1) return false } return !!e }
const clipOf = e => { let b = [0, 0, innerWidth, innerHeight]; for (; e && e.id !== "page"; e = e.parentElement) if (getComputedStyle(e).overflowX !== "visible" || getComputedStyle(e).contain.includes("strict")) { const r = e.getBoundingClientRect(); b = [Math.max(b[0], r.left), Math.max(b[1], r.top), Math.min(b[2], r.right), Math.min(b[3], r.bottom)] } return b }
const rgb = c => (/[\d.]+/g[Symbol.match](c) || [0, 0, 0]).slice(0, 3).map(Number)
export const WIDE = 384, HIGH = 216
// A generator: works through the page piece by piece. Gives {w, h, things: [{kind: "letter" | "sign", x, y, w, h, dots: [[x, y, r, g, b]]}]}, all in points
export function* reads(top) {
  const k = dpr(), u = POINT / k, w = Math.round(innerWidth / u), h = Math.round(innerHeight / u), things = [], c = document.createElement("canvas"), N = 24; c.width = c.height = N * POINT; const g = c.getContext("2d", {willReadFrequently: true}), walk = document.createTreeWalker(top, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let n = 0
  // what's in the little window at these points, block by block: how much of it is covered, and in which colour
  const take = (kind, bx, by, bw, bh) => { const d = g.getImageData(0, 0, bw * POINT, bh * POINT).data, dots = []; for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { let a = 0, R = 0, G = 0, B = 0; for (let j = 0; j < POINT; j++) for (let i = 0; i < POINT; i++) { const o = ((y * POINT + j) * bw * POINT + x * POINT + i) * 4, v = d[o + 3]; a += v; R += d[o] * v; G += d[o + 1] * v; B += d[o + 2] * v } const full = a / (255 * POINT * POINT); if (full < (kind === "letter" ? .34 : .5)) continue; const m = kind === "letter" ? (full > .62 ? 1 : .66) : 1; dots.push([bx + x, by + y, Math.round(R / a * m), Math.round(G / a * m), Math.round(B / a * m)]) } if (dots.length) things.push({kind, x: bx, y: by, w: bw, h: bh, dots}) }
  for (let e = walk.nextNode(); e; e = walk.nextNode()) {
    if (++n % 8 === 0) yield
    if (e.nodeType === 1) {
      if (!/^(CANVAS|IMG)$/.test(e.tagName) || e.id === "wall" || e.classList.contains("stone") || !e.width || !visible(e)) continue; const r = e.getBoundingClientRect(), b = clipOf(e.parentElement); if (r.width < 2 || r.right <= b[0] || r.left >= b[2] || r.bottom <= b[1] || r.top >= b[3]) continue
      const X = Math.round(r.left / u), Y = Math.round(r.top / u), Wd = Math.round(r.width / u), Hd = Math.round(r.height / u), smooth = e.tagName === "IMG" && e.naturalWidth > 63; if (e.tagName === "IMG" && !e.complete) continue
      for (let y = 0; y < Hd; y += N) for (let x = 0; x < Wd; x += N) { const a = Math.min(N, Wd - x), q = Math.min(N, Hd - y); g.clearRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = smooth; try { g.drawImage(e, -x * POINT, -y * POINT, Wd * POINT, Hd * POINT); take("sign", X + x, Y + y, a, q) } catch { break } yield }
      continue
    }
    const p = e.parentElement, t = e.data; if (!t.trim() || !visible(p)) continue; const s = getComputedStyle(p), clip = clipOf(p), col = rgb(s.color), range = document.createRange(), size = parseFloat(s.fontSize) * k; let i = 0
    for (const ch of t) { const at = i; i += ch.length; if (!ch.trim()) continue; range.setStart(e, at); range.setEnd(e, i); const r = range.getBoundingClientRect(); if (!r.width || r.right < clip[0] + 1 || r.left > clip[2] - r.width * .5 || r.bottom < clip[1] + 1 || r.top > clip[3] - 1) continue
      const X = Math.floor(r.left / u) - 1, Y = Math.floor(r.top / u), a = Math.min(N, Math.ceil(r.width / u) + 3), q = Math.min(N, Math.ceil(r.height / u) + 1); g.clearRect(0, 0, c.width, c.height); g.font = `${s.fontWeight} ${size}px ${s.fontFamily}`; g.fillStyle = `rgb(${col})`; g.textBaseline = "alphabetic"; const m = g.measureText(ch); g.fillText(ch, (r.left / u - X) * POINT, (r.top / u - Y) * POINT + (r.height * k - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent); take("letter", X, Y, a, q); if (++n % 6 === 0) yield }
  }
  return {w, h, things}
}
// The bare wall as it's lit now, in points: one number a point, as a canvas has it
export const stone = main => { const c = main.wallC; try { return new Uint32Array(c.getContext("2d").getImageData(0, 0, c.width, c.height).data.buffer) } catch { return null } }
