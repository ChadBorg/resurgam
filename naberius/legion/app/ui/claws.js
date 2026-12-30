import {MAT as M, Sheet} from "./paint.js"
// One drawing out of codes: two letters a dot, 00 is nothing. codes: [material, lift]. Everything faces us, only his line round it looks outwards
export function laid(s, {w, h, dots, codes}) {
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : parseInt(dots.substr((y * w + x) * 2, 2), 16)), on = (x, y) => { const c = at(x, y); return c && codes[c - 1][0] !== "rim" ? 1 : 0 }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = at(x, y); if (!c) continue; const [m, l] = codes[c - 1]; m === "rim" ? s.put(x, y, M.rim, on(x - 1, y) - on(x + 1, y), on(x, y - 1) - on(x, y + 1), l) : s.put(x, y, M[m], 0, 0, l) }
}
// under, over: shapes that lie behind it and before it, in dots of the picture: [material, lift, points, how wide a line is]
export const still = ({part, dots, under = [], over = []}) => { const s = new Sheet(248, 216, 0, 0); if (part !== "front") return s; for (const g of under) s.group(() => { for (const [m, lift, p, w] of g) w ? s.line(p, w, M[m], {lift}) : s.poly(p, M[m], {flat: true, lift}) }); if (dots) laid(s, dots); for (const [m, lift, p, w] of over) w ? s.line(p, w, M[m], {lift}) : s.poly(p, M[m], {flat: true, lift}); return s }
