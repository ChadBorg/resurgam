// The ring's creature, wherever it comes out of the ring: sword, gauntlet, gun and staff. How it's drawn is in torn.js and victim.js, here it only gets its black
import {MAT as M} from "./paint.js"
import {baked} from "./victim.js"
const {max, min, round} = Math
// The ring's creature is as black as the bats that hang above him: the same two darkest planes, the same pale line round it, red only in its ears, its eyes, its mouth and where it bleeds. Only the ridges of its hide keep a little of the candles, or nobody could read its face
export function black(t, {edge = 0} = {}) {
  const {w, h, data: d} = t, none = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[(y * w + x) * 4 + 3], ends = []; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const m = d[i]; if (m !== M.mane && m !== M.snout && m !== M.dark) continue; const l = none(x - 1, y), r = none(x + 1, y), u = none(x, y - 1), b = none(x, y + 1); if (l || r || u || b) { ends.push([i, (r ? 1 : 0) - (l ? 1 : 0), (b ? 1 : 0) - (u ? 1 : 0)]); continue } if (m === M.dark) continue
    const v = 2.6 + (d[i + 3] - 128) / 32, to = (mat, k) => { d[i] = mat; d[i + 1] = d[i + 2] = 128; d[i + 3] = max(1, min(255, round(128 + 32 * (k - 2.6)))) }, soft = m === M.mane ? 0 : .3
    if (v + soft > 3.7) to(m, 1.9 + .9 * (v + soft - 3.7)); else to(M.pelt, v < 1.3 ? .6 : v < 2 ? 1.6 : v < 2.9 ? 2.6 : 3.4) }
  for (const [i, nx, ny] of ends) { d[i] = M.batRim; d[i + 1] = 128 + 100 * nx; d[i + 2] = 128 + 100 * ny; d[i + 3] = 128 + 16 * edge } return t }
// Its body has no light of its own yet: the candles at the left give it one, so that ribs, knees and elbows stand out of the black
export const dusky = t => black(baked(t, [-.5, -.45, .75], {low: .9, high: 4.3}))
