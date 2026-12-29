// Naberius' standard bat, out of src/bat.cpp: same blocks, same colours. The body is 10 blocks wide and starts at 0,0.
// bat(pose) gives a list of blocks [x, y, w, h, tone], tone being one of the names in TONE.
export const TONE = {rim: "#6d6079", body: "#1b171f", skin: "#2b2531", arm: "#443b4d", ear: "#c4213b", eye: "#ff2f49", lid: "#8e1f33", throat: "#b81a33", tooth: "#ffffff"}
const chord = [6.2, 6.4, 6, 5.6, 5.6, 4.9, 4.2, 3.9, 2.7], notch = [.2, -.5, .2, 1.1, -.35, .1, 1.05, -.25, .6]
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// phase: where the wings are in their beat. power: 1 flies, 0 sits. fold: 1 has the wings at his sides. wrap: 1 has them closed around him.
export function bat({phase = 0, power = 1, fold = 0, wrap = 0, mouth = 0, blink = 0, look = 0, lookY = 0, foot = 0, perk = 0, nick = 0, happy = 0, fangs = 0, grip = 0} = {}) {
  const out = [], put = (x, y, w, h, tone) => { if (w > 0 && h > 0) out.push([x, y, w, h, tone]) }
  const wing = [], tuck = Math.max(0, Math.cos(phase)) * .26 * power * (1 - fold), raise = Math.max(0, .55 - power) * .6
  let wx = 0, wy = 0
  for (let i = 0; i < 9; i++) {
    const s = (i + .5) / 9, open = (.16 + raise) * (1 - s * .9) + power * .78 * Math.sin(phase - 1.15 * s) * (1 - .25 * s), a = open * (1 - fold) - fold * (.35 + .5 * s)
    const w = (1 - tuck * (.5 + s)) * (1 - fold * .76) * Math.max(.35, Math.cos(a)); wy -= Math.sin(a) * (1 - fold * .82)
    wing.push([wx, wy, w, Math.max(1.4, chord[i] * (1 - fold * .12 * s) + notch[i] * (1 - fold * .5) - .55 * power * Math.cos(phase - .8 - 1.2 * s) * s * (1 - fold))]); wx += w
  }
  for (const rim of [true, false]) {
    const g = rim ? .5 : 0
    if (wrap < 1) for (const side of [0, 1]) for (const [x, y, w, h] of wing) {
      const X = side ? 9.6 + x : .4 - x - w
      put(X - g, 5.4 + y - g, w + 2 * g, h + 2 * g, rim ? "rim" : "skin"); if (!rim) put(X, 5.4 + y, w, 1.15, "arm")
    }
    for (const x of [1, 3, 6, 8]) put(x + foot * .5 - g, 10.6 - g, 1 + 2 * g, 1.4 + grip * .8 + 2 * g, rim ? "rim" : "body")
    for (const side of [0, 1]) for (const [k, [x, y, w, h]] of [[0, -4.6, 2, 5.4], [2, -3.6, 1, 3.8], [3, -2.6, 1, 2.8]].entries()) {
      const cut = nick && side === (nick > 0 ? 1 : 0) && k === 0 ? 1.1 : 0, up = perk * (k ? .5 : 1), X = side ? 10 - x - w : x         // a notch in one ear tells them apart
      put(X - g, y + 4.6 - g - up + cut, w + 2 * g, h + 2 * g + up - cut, rim ? "rim" : "body")
    }
    if (!rim) for (const side of [0, 1]) { put(side ? 8 : 1, 1, 1, 3, "ear"); put(side ? 7 : 2, 2, 1, 2, "ear") }
    put(-g, 4.8 - g, 10 + 2 * g, 6.2 + 2 * g, rim ? "rim" : "body"); put(1 - g, 4 - g, 8 + 2 * g, (rim ? 1 : 2) + 2 * g, rim ? "rim" : "body")
  }
  if (wrap > 0) {                                        // both wings closed around him like a coat; the face looks out above them
    const w = [[-1.3, 6.2, 1.5, 5.4], [.2, 8.4, 1.6, 3.6], [1.8, 9.3, 1.6, 3.2], [3.4, 9.8, 1.6, 2.4]]
    for (const rim of [true, false]) for (const side of [1, 0]) for (const [x, y, ww, h] of w) { const g = rim ? .5 : 0, X = side ? 10 - x - ww : x; put(X - g, y - g, ww + 2 * g, h * wrap + 2 * g, rim ? "rim" : "skin"); if (!rim) put(X, y, ww, .9, "arm") }
    put(4.75, 9.9, .5, 2.2 * wrap, "rim")
  }
  const dx = look * .95, dy = lookY * .5, ey = wrap > .5 ? 6.6 : 7
  for (const side of [0, 1]) {
    const x = side ? 7 : 2
    if (happy > .5) { for (const [a, b] of [[-1, 0], [0, -1], [1, 0]]) put(x + a + dx, 7 + b + .1 + dy, 1, 1, "eye"); continue }
    if (blink > .8) { put(x - .5 + dx, ey + .3 + dy, 2, .5, "lid"); continue }
    const w = 1 + blink * .7, h = Math.max(.5, 2 * (1 - blink)); put(x + (1 - w) / 2 + dx, ey - h / 2 + blink * .4 + dy, w, h, "eye")
  }
  if (mouth > .02) {
    put(3 + dx, 9, 4, Math.min(1, mouth * 2), "throat"); put(3.5 + dx, 9, 3, 2 * mouth, "throat")
    if (mouth > .3) { put(3 + dx, 9, 1, Math.min(1, mouth * 1.6), "tooth"); put(6 + dx, 9, 1, Math.min(1, mouth * 1.6), "tooth") }
  } else if (fangs) { put(3, 8, 1, 1.5, "tooth"); put(6, 8, 1, 1.5, "tooth") }
  return out
}
// The echo that leaves his mouth: three bent bars like a Wi-Fi sign, one after the other.
export const echoBars = (t, slant = -38) => [0, 1, 2].map(i => { const k = clamp((t * 1.6 - i * .22) % 1.5, 0, 1.5); return {r: 4 + i * 3.2 + k * 1.5, lit: k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0, from: slant - 34, to: slant + 34} })
