// What is left of the bat when it has burst: nine pieces one can count, and flesh, skin and hide. They fall and lie there (fury.js), rise and lock into the gun (clads.js), and the glove grows out of them (gloved.js). So each is drawn once, here, out of points and at every size.
// Learned from a bat's skeleton of 1876 and three in a museum (a wing finger is two thin bowed bones with a knob where they meet), from plates of a wolf's jaw (the heel stands up behind, the lower edge is bowed, one tall fang, a gap, small uneven points) and of a spine (a thorn on every block, the ribs broken off below)
//   Black bones with a silver edge on whatever side is up, and red and wet where they broke off. The claws are the violet silver of those on the glove
import {Sheet} from "./paint.js"
import {SHOT, hand, inked, inks} from "./pest.js"
const R = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k
const DARK = inks({F1: "17141b", F2: "2b2533", F3: "4d4458", RIM: "b8a9b6", CB: "7d7592", SL: "d2c9dc", WG: "1c0d14", WH: "35141f"})
export const NAMES = ["finger0", "finger1", "finger2", "finger3", "finger4", "spine", "jaw", "clawN", "clawF"]
const LONG = [30, 27, 24, 21, 17]
// h: a pen (hand() in pest.js). Every piece has its root at 0,0 and lies along +x. deg: how far the pen is turned, only so that the light is on top. bend: a finger 0 stretched to 1 folded at its joint, the jaw 0 shut to 1 wide open, the spine 0 straight to 1 curled, a claw 0 open to 1 closed. side: 1 or -1, turned over. wet: how red its broken end is, 0 to 1
export function relic(name, h, {deg = 0, bend = 0, side = 1, wet = 1} = {}) {
  const up = [-Math.sin(deg * R), -Math.cos(deg * R) * side], S = l => l.map(([x, y]) => [x, y * side]), lit = (l, d) => S(l.map(([x, y]) => [x + up[0] * d, y + up[1] * d]))
  const line = (ink, l, w = 1, end = w, sm = 0) => h.l(ink, S(l), w, sm, end), form = (ink, l, sm = 0) => h.p(ink, S(l), sm), wide = (l, d) => { const [a, b] = l.reduce(([x, y], p) => [x + p[0] / l.length, y + p[1] / l.length], [0, 0]); return l.map(([x, y]) => { const q = Math.hypot(x - a, y - b) || 1; return [x + (x - a) / q * d, y + (y - b) / q * d] }) }
  const bone = (l, w, end) => { line("K", l, w + 2.2, end + 2.2); line("F2", l, w, end); h.l("RIM", lit(l, w * .42), 1, 0, 1) }, knob = ([x, y], r) => { const c = f => Array.from({length: 10}, (_, i) => [x + (r + f) * Math.cos(i * .628), y + (r + f) * Math.sin(i * .628)]); form("K", c(1.1)); form("F3", c(0)); h.l("SL", lit([[x - .5, y], [x + .5, y]], r * .6), 1.2, 0, 1.2) }
  const torn = (x, y, n = 1) => { if (!wet) return; line("B0", [[x + .6, y - 1], [x - 1.6, y + .4]], 3 * wet, 1.6); line("B1", [[x + .4, y - .4], [x - 1.4, y]], 1.6 * wet, 1); for (let i = 0; i < n; i++) line("H2", [[x - 1, y + i], [x - 3.4 - i, y + 2 + i], [x - 3.6 - i, y + 4 + 2 * i]], 1.3, 1) }
  if (name.startsWith("finger")) {
    // two bones and the claw it ends in, one flowing taper
    const i = +name[6], L = LONG[i], a = 150 * bend * R, J = [L * .44, -1.6], M = [L * .22, -1.5], at = (l, b) => [J[0] + l * Math.cos(a) - b * Math.sin(a), J[1] + l * Math.sin(a) + b * Math.cos(a)], C = at(L * .24, -.5), D = at(L * .42, .4), T = at(L * .57, 3.2)
    // a scrap of the skin between two fingers still hangs on some of them
    if (i % 2) { const n = L * .44, P = [[1, 0], [n * .5, -1], [n, -1], [n * .92, 4], [n * .7, 2.6], [n * .62, 7.4], [n * .4, 3.6], [n * .24, 6], [n * .12, 2.6]]; form("K", wide(P, 1.1)); form("WG", P); form("WH", [[1, 0], [n * .5, -1], [n * .56, 5.4], [n * .4, 3], [n * .26, 4.6]]); line("H2", [[n * .5, 0], [n * .6, 6]], 1, 1) }
    bone([[0, 0], M, J], 2, 1.8); line("K", [C, D, T], 5.2, 1.8); bone([J, C], 1.8, 2.2); line("CB", [C, D, T], 3, .8); h.l("SL", lit([C, D, T], .7), 1.4, 0, .8); knob(J, 1.4); knob([0, 0], 1.6); torn(0, 0, i % 3 ? 1 : 2)
  } else if (name === "spine") {
    const n = 6, P = [[0, 0]], A = []; let a = -.08; for (let i = 0; i < n; i++) { a += bend * .5 + .03; A.push(a); const [x, y] = P.at(-1), d = 4.7 - .2 * i; P.push([x + d * Math.cos(a), y + d * Math.sin(a)]) }
    line("K", P, 4, 3); line("H1", P, 2, 1.4)
    for (let i = n - 1; i >= 0; i--) { const [x, y] = [mix(P[i][0], P[i + 1][0], .5), mix(P[i][1], P[i + 1][1], .5)], c = Math.cos(A[i]), s = Math.sin(A[i]), k = 1 - .05 * i, G = l => l.map(([u, v]) => [x + k * (u * c - v * s), y + k * (u * s + v * c)])
      const rib = [0, 4, 5.6, 4.6, 3, 0][i]; if (rib) { line("K", G([[-.4, 1.2], [.6, rib * .6], [-.4, rib + .4]]), 3, 2.4); line("F3", G([[-.4, 1.2], [.6, rib * .6], [-.4, rib]]), 1.3, 1); if (wet) line("B1", G([[.2, rib - .6], [-.5, rib + .4]]), 1.4, 1) }
      form("K", G([[-2.7, -1.7], [-1.7, -2.6], [.2, -5.6], [1.6, -5.4], [2, -2.6], [2.8, -1.7], [2.8, 2.2], [-2.7, 2.2]])); form("F2", G([[-1.8, -1.5], [1.7, -1.5], [1.7, 1.3], [-1.8, 1.3]])); form("F3", G([[-.8, -1.6], [.6, -4.6], [1.2, -1.6]])); const over = up[1] * c - up[0] * s < 0; h.l("RIM", S(G(over ? [[-1.7, -1.4], [-.8, -1.6], [.6, -4.6], [1.1, -1.6], [1.7, -1.4]] : [[-1.7, 1.2], [1.7, 1.2]])), 1, 0, 1) }
    torn(-.6, 0, 2); if (wet) line("H2", [P.at(-1), [P.at(-1)[0] + 2, P.at(-1)[1] + 1]], 1.6, 1)
  } else if (name === "jaw") {
    const o = 52 * bend * R, G = l => l.map(([x, y]) => [x * Math.cos(o) - y * Math.sin(o), x * Math.sin(o) + y * Math.cos(o)]), F = [[-1, -.2], [.2, -4.6], [2, -5], [3.4, -1.8], [8, -1.3], [12, -1.6], [15.4, -2.4], [16.2, -.6], [14, 1.4], [9, 2.4], [4, 2.2], [.6, 1.4]]
    const fang = (x, y, t, w) => { form("K", G([[x - w - 1.2, y], [x - w * .8, y - t * .55], [x + w * .3, y - t - 1.6], [x + w + .9, y - t * .5], [x + w + 1.1, y]])); form("CB", G([[x - w, y], [x - w * .55, y - t * .55], [x + w * .3, y - t], [x + w * .8, y - t * .5], [x + w, y]])); form("SL", G([[x - w * .2, y], [x, y - t * .55], [x + w * .3, y - t], [x + w * .6, y - t * .5], [x + w * .6, y]])) }
    // the far fang first, then the body, the small uneven points, and the near fang: it stands out over everything
    fang(11.6, -1, 5.4, 1.1); form("K", G(wide(F, 1.1))); for (const [x, t] of [[4.8, 1.8], [6.6, 2.8], [8.6, 1.6]]) { form("K", G([[x - 1.5, -1], [x + .2, -2.4 - t], [x + 1.5, -1]])); form("SL", G([[x - .7, -1], [x + .2, -1.4 - t], [x + .7, -1]])) }
    form("F2", G(F)); form("F3", G([[.4, -3.8], [1.8, -4.2], [3, -1.2], [8, -.6], [13, -.8], [9, .5], [3, .4]])); h.l("RIM", lit(G([[.2, -4], [2, -4.4], [3.4, -1.5], [8, -1], [11.4, -1.2]]), .2), 1, 0, 1); line("H2", G([[4, -1], [8, -.5], [13, -.9]]), 1.1, 1.1); if (wet) line("B1", G([[12.8, -1.4], [15.8, -1.7]]), 1.8, 1.4)
    fang(14.6, -1.4, 6.6, 1.5); if (wet) line("B1", G([[14, 1], [13.8, 3.6]]), 1.2, 1); torn(0, -.6, 1)
  } else {
    // a paw torn off at the wrist: three toes, each a short bone and a hooked claw
    const far = name === "clawF"; if (wet) line("H1", [[-2.4, .4], [1, 0]], 3, 3.6); bone([[-1, 0], [2.6, 0]], 2.6, 3)
    for (const [d, l] of far ? [[-34, 6], [32, 5.6], [0, 6.8]] : [[-32, 6.8], [34, 6], [2, 7.4]]) { const turn = d < 0 ? 1 : d > 9 ? -1 : 1, a = d * (1 - .5 * bend) * R, k = a + turn * (.7 + 1.1 * bend), m = [2.4 + l * .42 * Math.cos(a), l * .5 * Math.sin(a)], t = [m[0] + l * .5 * Math.cos(a + turn * .2), m[1] + l * .5 * Math.sin(a + turn * .2)], e = [t[0] + l * .42 * Math.cos(k), t[1] + l * .42 * Math.sin(k)]; line("K", [[2.4, 0], m], 3.8, 3.8); line("F3", [[2.4, 0], m], 1.8, 1.8); line("K", [m, t, e], 4, 1.8); line("CB", [m, t, e], 2, .8); h.l("SL", lit([[mix(m[0], t[0], .3), mix(m[1], t[1], .3)], t, e], .3), 1, 0, .8) }
    torn(-1.4, 0, 2)
  }
}
//   the same as a finished picture of its own, its root at its 0,0
const ROOM = {spine: 34, jaw: 21, clawN: 16, clawF: 16}
export function piece(name, {deg = 0, size = 1, ...o} = {}) { const r = Math.ceil((ROOM[name] || 34) * size) + 3, s = new Sheet(2 * r, 2 * r, r, r); relic(name, hand(s, SHOT, [0, 0], size, deg), {deg, ...o}); return inked(s, DARK) }
// Its flesh: three lumps, no two alike, with tendons that hang out of them. beat: the first is its heart, and it still can
export function flesh(i, {deg = 0, size = 1, beat = 0} = {}) { const s = new Sheet(Math.ceil(44 * size), Math.ceil(36 * size), Math.ceil(22 * size), Math.ceil(18 * size)), h = hand(s, SHOT, [0, 0], size, deg), P = [[[-6, 1], [-5, -3.4], [-1, -5.4], [3, -4.6], [6.6, -1.6], [6, 2], [2, 3.4], [-3, 3.2]], [[-8, 2], [-6.4, -1.6], [-2, -2.6], [2, -4], [6, -2], [8, 1.6], [3, 2.8]], [[-5, 2], [-4, -2], [0, -3.6], [4, -1.6], [5.4, 2]]][i].map(([x, y]) => [x * (1 + .14 * beat), y * (1 + .2 * beat)])
  for (const l of [[[-5, 0], [-9, 2], [-12, 1.4]], [[5, 0], [9, 1.4], [12.6, 3]], [[2, 2], [4, 4], [3, 6.4]]].slice(0, 3 - (i === 2))) { h.l("K", l, 2.8, 4, 2); h.l("S2", l, 1.1, 4, .8) }
  h.p("K", P.map(([x, y]) => [x * 1.2, y * 1.28]), 4); h.p("H1", P, 4); h.p("H2", P.map(([x, y]) => [x * .74 - .6, y * .7 - .8]), 4); h.p(beat > .4 ? "H4" : "H3", P.map(([x, y]) => [x * .36 - 1.4, y * .36 - 1.6]), 4); h.l("H5", [[-2.4, -2.6], [-1, -3]], 1, 0); return inked(s, DARK) }
// A rag of its wing that caught on an edge: 0,0 is where it hangs. sway: how far it swings
export function rag(sway = 0, size = 1) { const s = new Sheet(Math.ceil(40 * size), Math.ceil(44 * size), Math.ceil(20 * size), Math.ceil(8 * size)), h = hand(s, SHOT, [0, 0], size), q = l => l.map(([x, y]) => [x + sway * y / 14, y]), P = q([[-6, -1], [-2, 0], [3, -1.4], [7, -.6], [6.4, 7], [7.4, 13], [4.4, 11], [4, 20], [1.4, 14], [-1, 24], [-2.6, 15], [-5, 18], [-5.4, 9]])
  h.p("K", P.map(([x, y]) => [x * 1.16, y + (y > 8 ? 1.2 : -1)]), 0); h.p("WG", P, 0); h.p("WH", q([[-2, 0], [3, -1.4], [3, 9], [1, 12], [-1, 20], [-2.4, 12]]), 0); h.l("F3", q([[-4, 0], [-4.4, 8], [-4.8, 15]]), 1.2, 0, 1); h.l("F3", q([[5, 0], [5, 6], [6.6, 12]]), 1.2, 0, 1); h.l("RIM", q([[-6, -1], [-2, 0], [3, -1.4], [7, -.6]]), 1, 0, 1); h.l("B1", q([[-1, 15], [-1, 24]]), 1.2, 0, 1); h.l("B1", q([[4, 12], [4, 19]]), 1, 0, 1); return inked(s, DARK) }
