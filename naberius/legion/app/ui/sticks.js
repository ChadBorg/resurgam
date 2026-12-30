// The Thor's lower half as one has it in one's hands, small, with the light that is in the rings of its sticks just now. For the page "Fire in the sticks".
// The rings as the real ones are built: under the cap of the stick stands an even collar of light. The cap is higher and hides most of it, and as one's eyes are between the two sticks, more of it is seen on the side of the screen.
// Then a dark gap, and the wall of the bowl catches a little. Nothing gets out of the bowl.
const lamp = v => { v = Math.min(1, v / 255 * 3); return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055)) }          // the lamps count light, a screen doesn't
const W = 96, H = 66, AT = [[14, 17], [81, 44]], GRAIN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const INK = {black: "#030204", deep: "#08070a", cap: "#26222d", dish: "#1b181f", up: "#4a4254", low: "#121015", wall: "#17141b", rim: "#3a3342", case: "#211e27", edge: "#4a4254", foot: "#121015", glass: "#0b090d", key: "#3a3342", on: "#5a5166"}
const three = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
// The case with everything that gives no light
const thor = put => {
  const box = (x0, y0, x1, y1, ink) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, ink) }
  for (let y = 0; y < H - 3; y++) { const in_ = [5, 3, 2, 1, 1][Math.min(y, H - 4 - y)] ?? 0; for (let x = in_; x < W - in_; x++) put(x, y, !y || x === in_ && y < 40 ? "edge" : y > H - 6 || x === W - 1 - in_ ? "foot" : "case") }
  box(18, 0, 77, 1, "foot"); box(21, 0, 74, 0, "black")          // the hinge
  box(29, 6, 66, 56, "black"); box(30, 7, 65, 55, "glass"); for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) put(33 + i + k, 19 - i, "wall")          // the screen, and a gleam on it
  box(12, 38, 16, 50, "black"); box(8, 42, 20, 46, "black"); box(13, 38, 15, 48, "key"); box(9, 42, 19, 44, "key"); box(13, 38, 15, 38, "on"); box(9, 42, 12, 42, "on"); box(16, 42, 19, 42, "on"); put(14, 43, "low")          // the cross
  for (const [x, y] of [[81, 10], [75, 16], [87, 16], [81, 22]]) { box(x - 1, y - 2, x + 2, y + 3, "black"); box(x - 2, y - 1, x + 3, y + 2, "black"); box(x - 1, y - 2, x + 1, y + 2, "key"); box(x - 2, y - 1, x + 2, y + 1, "key"); box(x - 1, y - 2, x + 1, y - 2, "on") }          // the four buttons
}
// One stick: what is there without the light, and how much of the light gets there
const stick = (side, put) => {
  const [ax, ay] = AT[side]; for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) {
    const r = Math.hypot(x, y), cx = x + (side ? -1 : 1), cy = y - .5, c = Math.hypot(cx, cy), g = (GRAIN[(y & 3) * 4 + (x & 3)] + .5) / 16, light = -(cx + cy) / (c || 1); let ink, k = 0
    if (c < 6.6) ink = c < 3.8 ? "dish" : c < 4.8 ? (light > .5 ? "up" : "cap") : c > 5.6 && (x + y) % 2 ? "low" : light > .2 ? "cap" : "low"          // the hollow for the thumb, its edge, and the rough side
    else if (r < 8.9) { ink = "deep"; k = r > 8.4 ? .7 : 1 } else if (r < 9.9) ink = "black"
    else if (r < 11.7) { ink = "wall"; k = (r - 9.6) / 2.2 > g * .8 ? .1 : .035 } else if (r < 12.7) { ink = light > .2 ? "black" : light < -.5 ? "edge" : "low"; k = .02 } else continue
    put(ax + x, ay + y, ink, k) }
}
let all, lit
// c: 96 by 66. l, r: [red, green, blue] as the lamps were told, 0 to 255
export function sticks(c, {l, r}) {
  if (!all) { all = new Array(W * H).fill(null); lit = []; thor((x, y, ink) => { all[y * W + x] = three(INK[ink]) }); for (const s of [0, 1]) stick(s, (x, y, ink, k) => { all[y * W + x] = three(INK[ink]); if (k) lit.push([y * W + x, s, k]) }) }
  const g = c.getContext("2d"), im = g.createImageData(W, H), v = [l, r]; all.forEach((p, i) => { if (p) { for (let j = 0; j < 3; j++) im.data[4 * i + j] = p[j]; im.data[4 * i + 3] = 255 } })
  for (const [i, s, k] of lit) for (let j = 0; j < 3; j++) im.data[4 * i + j] = Math.max(im.data[4 * i + j], lamp(v[s][j] * k)); g.putImageData(im, 0, 0)
}
