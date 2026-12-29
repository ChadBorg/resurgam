// Naberius' standard bat, out of src/bat.cpp: same blocks, same colours. The body is 10 blocks wide and starts at 0,0.
// bat(pose) gives a list of blocks [x, y, w, h, tone], tone being one of the names in TONE.
import {MAT as M, Sheet, smooth, lock, locks} from "./paint.js"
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
// --- the same bat for the cave, larger, every point knowing its material
// Who is who in the flock: no two are alike. skin: his wings, lift: how light, ear: how long, fat, notch: which ear is torn, ring: gold in his ear, old: grey at the chin, open: one wing hangs loose, fang: which one is short
export const FLOCK = [{skin: M.batSkin, lift: 0, ear: 1, fat: 1}, {skin: M.iron, lift: -1.2, ear: .74, fat: .88, notch: 1, tongue: 1}, {skin: M.lining, lift: 1.1, ear: 1.1, fat: .96, notch: -1}, {skin: M.batSkin, lift: .5, ear: .9, fat: 1.2, fang: 1, snore: 1}, {skin: M.tome, lift: .6, ear: 1.3, fat: .84}, {skin: M.batSkin, lift: -.4, ear: 1.05, fat: 1, ring: 1}, {skin: M.mist, lift: .2, ear: 1.3, fat: .92, open: 1}, {skin: M.lining, lift: .7, ear: .84, fat: 1.12, fang: -1, open: -1, snore: 1}, {skin: M.fur, lift: 1, ear: .96, fat: 1, old: 1, notch: 1}]
const who = n => FLOCK[((n % FLOCK.length) + FLOCK.length) % FLOCK.length]
const mix = (p, q, k, o = 0) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k + o]
const earOf = (s, e, w, tip) => { s.poly(e([[.6, -8], [6.4, -8], [7.2, -13], [7.6, -tip], [5.2, -tip + 1.6], [2.8, -14.6], [1, -11.4]]), M.bat, {puff: 1.6, lift: .2}); s.poly(e([[2.4, -9.4], [5.4, -9.4], [6.2, -tip + 3.4], [3.9, -14]]), M.batEar, {flat: true, lift: -.9, tone: (x, y) => 0}); s.poly(e([[3.6, -9.6], [5, -9.6], [5.8, -tip + 5], [4.4, -14]]), M.batEar, {flat: true, lift: .3}); s.line(e([[6.8, -9], [7.2, -13], [7.5, -tip + .8]]), .4, M.bat, {lift: 2.4}) }
// His head from the front. x and y: the middle of its lower edge.
function head(s, x, y, {look = 0, ear = 0, mouth = 0, blink = 0, nick = 0, wide = 0, happy = 0}) {
  const face = x + look * 1.6
  s.group(() => {
    for (const d of [-1, 1]) { const c = nick === d ? 3 : 0, turn = ear * (d > 0 ? 1 : 1); earOf(s, p => p.map(([a, b]) => [x + d * a + turn * (b < -11 ? 1.8 : .5), b + y + (b < -17 ? c : 0)]), d, 20) }
    s.poly(smooth([[x - 5, y - 11.4], [x, y - 11.9], [x + 5, y - 11.4], [x + 7, y - 9], [x + 7.3, y - 5], [x + 6.6, y - 1.6], [x + 4.6, y + .2], [x - 4.6, y + .2], [x - 6.6, y - 1.6], [x - 7.3, y - 5], [x - 7, y - 9]], 3), M.bat, {puff: 3, lift: .4})
    for (const d of [-1, 1]) { lock(s, [x + d * 5.6, y - 4], [x + d * 8.6, y - .4], 2.6, M.bat, {lift: .5, light: 1.6}); lock(s, [x + d * 5, y - 2], [x + d * 6.6, y + 2], 2.4, M.bat, {lift: .2, light: 1.4}) }
    locks(s, [[x - 2.4, y - 9.4], [x + 2.4, y - 9.4]], 3, 2.2, M.bat, (i, t) => [(t - .5) * 3.4, -4], {lift: .8, light: 1.4, dark: -1.6})
  }, M.batRim)
  for (const d of [-1, 1]) {
    const e = face + d * 3.4
    if (happy > .5) { s.line([[e - 1.8, y - 5], [e - .9, y - 6.6], [e, y - 7], [e + .9, y - 6.6], [e + 1.8, y - 5]], .9, M.eye, {lift: 1}); continue }
    s.poly([[e - 1.9, y - 8 - wide], [e + 1.9, y - 8 - wide], [e + 1.9, y - 3.6], [e - 1.9, y - 3.6]], M.dark, {flat: true, lift: -1}); if (blink > .5) { s.line([[e - 1.6, y - 5.2], [e, y - 4.6], [e + 1.6, y - 5.2]], .7, M.eye, {lift: -1}); continue }
    s.poly([[e - 1.4, y - 7.5 - wide], [e + 1.4, y - 7.5 - wide], [e + 1.4, y - 4.1], [e - 1.4, y - 4.1]], M.eye, {flat: true, lift: 1}); s.line([[e - 1.2, y - 7.3 - wide], [e + 1.2, y - 7.3 - wide]], .4, M.eye, {lift: -1}); s.line([[e - 1, y - 4.3], [e + 1, y - 4.3]], .4, M.eye, {lift: 2}); s.dot(e - 1.1 + look * .3, y - 6.7 - wide, M.white, 4, .8, .8)
    s.line([[e - d * 1.8, y - 8 - wide], [e + d * 2.2, y - 9 - wide]], .8, M.bat, {lift: 1.4})
  }
  s.poly([[face - 1, y - 4.6], [face + 1, y - 4.6], [face, y - 3.4]], M.dark, {flat: true})
  if (mouth > .1) { const o = 3.6 * mouth; s.poly([[face - 3, y - 3], [face + 3, y - 3], [face + 2.2, y - 2.2 + o], [face, y - 1.6 + o], [face - 2.2, y - 2.2 + o]], M.throat, {flat: true, lift: -1}); s.poly(smooth([[face - 1.4, y - 1.8 + o * .5], [face + 1.4, y - 1.8 + o * .5], [face + 1.2, y - 2.2 + o], [face - 1.2, y - 2.2 + o]], 2), M.throat, {flat: true, lift: 1}) } else s.line([[face - 2.8, y - 3.2], [face - 1.4, y - 2.4], [face, y - 2.9], [face + 1.4, y - 2.4], [face + 2.8, y - 3.2]], .4, M.dark)
  for (const d of [-1, 1]) s.poly([[face + d * 2.7, y - 3], [face + d * 1.3, y - 3], [face + d * 2, y - .9 + mouth]], M.white, {flat: true, lift: 1})
}
// A wing's skin between its fingers: darker towards the middle of each field, with veins
const vein = (s, p, q, k, mat, lift = -1.7) => s.line([p, mix(p, q, .5, k), q], .4, mat, {lift})
// In flight. 0,0 is the middle of his body. phase: where the wings are, fold: 1 has them at his sides, grip: he holds something
export function flyer({phase = 0, fold = 0, look = 0, mouth = 0, blink = 0, grip = 0, nick = 0, ear = 0, wide = 0, tilt = 0, kind = 0, big = .92} = {}) {
  const s = new Sheet(96, 80, 48, 42), a = Math.sin(phase), l = Math.sin(phase - .75), up = Math.max(0, Math.cos(phase)), K = who(kind); s.turn(0, 0, tilt, big)
  for (const d of [-1, 1]) {
    const span = (1 - .24 * up) * (1 - .62 * fold), P = (x, y) => [d * (4 + (x - 4) * span), y + fold * (x - 4) * .35], S = P(4, -5), W = P(17, -7 - 11 * a), T = P(32, -1 - 14 * l), A = P(25, 9 - 9 * l), B = P(15.5, 11 - 5 * a), C = P(4, 6)
    s.group(() => {
      s.poly(smooth([S, mix(S, W, .5, -1), W, mix(W, T, .5, -2.4), T], 3, false).concat(smooth([T, mix(T, A, .5, -3.6), A], 4, false), smooth([A, mix(A, B, .5, -3.4), B], 4, false), smooth([B, mix(B, C, .5, -3), C], 4, false)), K.skin, {puff: 2, lift: K.lift + .4, tilt: [d * -.12, .1 + .22 * a]})
      for (const [p, q] of [[mix(W, T, .55, -1), mix(T, A, .5, -3)], [mix(W, A, .4), mix(A, B, .5, -3.4)], [mix(S, W, .5), mix(B, C, .5, -3)], [mix(W, A, .5), mix(T, A, .7, -2)]]) vein(s, p, q, .8, K.skin)
      for (const e of [A, B]) { s.line([W, mix(W, e, .5, -.6), e], .9, M.batArm, {lift: -.4}); s.line([mix(W, e, .1, .6), mix(W, e, .9, .6)], .4, K.skin, {lift: -2.2}) }
      s.line([S, mix(S, W, .5, -1), W], 2.4, M.batArm, {lift: .5}); s.line([W, mix(W, T, .5, -2.2), T], [2, 1.4, 1], M.batArm, {lift: .3}); lock(s, [W[0], W[1]], [W[0] + d * 1.2, W[1] - 4], 1.4, M.claw, {lift: 1, dark: 0}); s.dot(W[0] - .8, W[1] - .8, M.batArm, 2, 1.4, .8)
    }, M.batRim)
  }
  s.group(() => {
    for (const d of [-1, 1]) { const y = grip ? 11 : 9; s.line([[d * 2.4, 5], [d * (grip ? 3.4 : 2.8), y]], 1.8, M.bat); for (const x of [-1.4, .2, 1.8]) s.line([[d * 3 + x, y], [d * 3 + x * 1.2, y + 2.4]], .8, M.claw, {lift: 1}) }
    s.poly(smooth([[-5, -5], [5, -5], [5.6, 1], [3.6, 6.4], [0, 8], [-3.6, 6.4], [-5.6, 1]], 3), M.bat, {puff: 4}); for (const [y, n] of [[3, 3], [0, 4], [-3, 4]]) locks(s, [[-3.4, y], [3.4, y]], n, 2.4, M.bat, () => [0, 3.8], {lift: .4, light: 1.4, seed: y})
  }, M.batRim)
  head(s, 0, -2.4, {look, ear, mouth, blink, nick, wide}); s.straight(); return s
}
// Asleep: head down, wings closed around him, eyes shut, fangs showing. 0,0 is where his claws hold on. nod: the head bobs, wake: 0 to 1
export function sleeper({nod = 0, sway = 0, wake = 0, big = 1, kind = 0} = {}) {
  const s = new Sheet(52, 60, 26, 7), K = who(kind), n = nod * .8, hx = n, hy = 14 + Math.abs(nod) * .4, w = K.fat, open = K.open || 0; s.turn(0, 0, sway, big)
  s.group(() => {                                        // a drop of folded wings, narrow at the feet, widest at the shoulders; the right one lies over the left
    for (const d of [-1, 1]) { s.line([[d * 1.6, 5], [d * 1.9, .6]], 1.7, M.bat, {lift: 1.4}); for (const x of [-1.3, 0, 1.3]) s.line([[d * 1.9 + x * .4, 1], [d * 1.9 + x, -.6], [d * 1.9 + x * 1.1, -1.8], [d * 1.9 + x * .7, -2.6]], [1, .9, .8, .5], M.claw, {lift: 1}) }
    for (const d of [-1, 1]) {
      const o = open === d ? 2.4 : 0, X = p => p.map(([x, y]) => [d * x * w + (x > 6 ? d * o : 0), y + (y > 15 ? o * .9 : 0)]); s.poly(smooth(X([[-1.6, 3], [1.6, 2.6], [4, 5.4], [6.6, 10.4], [8.2, 15], [7.4, 18.8], [5, 20.6], [3.4, 18.8], [1.4, 19.8], [-1.6, 17.6], [-2.4, 12], [-1.4, 7]]), 3), K.skin, {puff: 3.4, lift: K.lift + .3 + (d > 0 ? .3 : 0)})
      for (const p of [[[1.8, 4], [2.8, 10], [3.6, 18.4]], [[1.2, 4.4], [.6, 11], [1.2, 19]]]) { s.line(smooth(X(p), 4, false), .7, M.batArm, {lift: .2}); s.line(smooth(X(p.map(([x, y]) => [x + .6, y])), 4, false), .4, K.skin, {lift: K.lift - 2}) }
      for (const [p, q] of [[[4.6, 9], [5.4, 18]], [[2.6, 8], [2.4, 15]], [[5.6, 11], [4.4, 15]]]) s.line(X([p, q]), .4, K.skin, {lift: K.lift - 1.4})
      s.line(smooth(X([[1.4, 3.2], [4, 6.8], [7, 12.6], [7.6, 17]]), 4, false), [1.8, 1.7, 1.6, 1.5, 1.4], M.batArm, {lift: .9}); lock(s, X([[7.2, 13]])[0], X([[10, 10.4]])[0], 1.6, M.claw, {lift: 1.2, dark: 0})      // the arm along the edge, and the thumb
      if (d > 0) s.line(smooth(X([[-1.6, 3], [-1.6, 7], [-2.5, 12], [-1.7, 17.4]]), 4, false), .4, K.skin, {lift: K.lift + 2})
    }
    locks(s, [[hx * .6 - 4, 16.6], [hx * .6 + 4, 16.6]], 5, 2.4, M.bat, (i, t) => [(t - .5) * 2, 3.4], {lift: .6, light: 1.6})
  }, M.batRim)
  s.group(() => {                                        // the head hangs out of them
    for (const d of [-1, 1]) earOf(s, p => p.map(([x, y]) => { const Y = -y - 2; return [hx + d * x * .9 + n * .5, hy + Y * (Y > 10 ? .9 + .1 * K.ear : 1) - (K.notch === d && Y > 15 ? 3 : 0)] }), d, 15.4 + 4 * K.ear)
    s.poly(smooth([[hx - 4, hy - 1], [hx + 4, hy - 1], [hx + 5.8, hy + 2], [hx + 5.9, hy + 5.6], [hx + 4.4, hy + 8.4], [hx, hy + 9], [hx - 4.4, hy + 8.4], [hx - 5.9, hy + 5.6], [hx - 5.8, hy + 2]], 3), M.bat, {puff: 3, lift: 1.1}); locks(s, [[hx - 2, hy + 7.4], [hx + 2, hy + 7.4]], 3, 2, M.bat, (i, t) => [(t - .5) * 3, 3], {lift: .8, light: 1.4, dark: 0})
    if (K.old) { locks(s, [[hx - 2.6, hy + 1.2], [hx + 2.6, hy + 1.2]], 5, 1.9, M.iron, (i, t) => [(t - .5) * 2.4, -3.4], {lift: 1.4, dark: 0}); for (const d of [-1, 1]) lock(s, [hx + d * 1.8, hy + 6.8], [hx + d * 5.4, hy + 7.6], 1.4, M.iron, {lift: 1.6, dark: 0}) }
  }, M.batRim)
  for (const d of [-1, 1]) {
    if (K.ring && d > 0) { const p = []; for (let i = 0; i <= 14; i++) p.push([hx + 6.6 + 1.6 * Math.cos(i / 7 * Math.PI), hy + 14 + 1.8 * Math.sin(i / 7 * Math.PI)]); s.line(p, .6, M.gold, {lift: .6}) }
    const e = hx + d * 3.1
    if (wake > .3) { s.poly([[e - 1.7, hy + 3], [e + 1.7, hy + 3], [e + 1.7, hy + 4 + 3 * wake], [e - 1.7, hy + 4 + 3 * wake]], M.dark, {flat: true, lift: -1}); s.poly([[e - 1.2, hy + 3.5], [e + 1.2, hy + 3.5], [e + 1.2, hy + 3.5 + 3 * wake], [e - 1.2, hy + 3.5 + 3 * wake]], M.eye, {flat: true, lift: 1}); s.dot(e - .9, hy + 4, M.white, 4, .8, .8) }
    else { s.poly(smooth([[e - 2, hy + 4.6], [e, hy + 6.4], [e + 2, hy + 4.6], [e, hy + 3.6]], 3), M.bat, {flat: true, lift: 2.1}); s.line([[e - 2, hy + 4.4], [e - 1, hy + 3.5], [e, hy + 3.2], [e + 1, hy + 3.5], [e + 2, hy + 4.4]], .5, M.eye, {lift: -.9}); s.dot(e + d * 2.2 - .2, hy + 2.8, M.eye, -.9, .5, .5) }      // shut: a full lid and the line where it closes
  }
  s.dot(hx - .5, hy + 2.4, M.dark, 0, 1, .8)
  if (K.snore) { s.poly(smooth([[hx - 1.7, hy + 1.6], [hx + 1.7, hy + 1.6], [hx + 1.3, hy - .4 - 1.2 * Math.max(0, nod)], [hx - 1.3, hy - .4 - 1.2 * Math.max(0, nod)]], 3), M.throat, {flat: true, lift: -1}) }
  if (K.tongue) s.poly(smooth([[hx - 1, hy + 1.6], [hx + 1, hy + 1.6], [hx + 1.1, hy - 1.6], [hx, hy - 2.6], [hx - 1, hy - 1.6]], 3), M.throat, {flat: true, lift: 1.6})
  for (const d of [-1, 1]) s.poly([[hx + d * 1.4, hy + 2.4], [hx + d * 2.9, hy + 2.2], [hx + d * 2.4, hy - (K.fang === d ? .2 : 1.6)]], M.white, {flat: true, lift: 2.4})                 // his fangs point up: he hangs
  s.straight(); return s
}
// Sitting upright on an arm like a falcon, wings folded around him. 0,0 is between his feet. look: -1 to 1, ear: how far they turn, hunch: weight after landing
export function percher({look = 0, ear = 0, mouth = 0, blink = 0, happy = 0, hunch = 0, nod = 0, big = .95, nick = 0, kind = 5} = {}) {
  const s = new Sheet(60, 60, 30, 50), H = hunch * 3, K = who(kind); s.turn(0, 0, 0, big)
  s.group(() => {
    s.poly(smooth([[-6.4, -14 + H], [6.4, -14 + H], [8.6, -9 + H], [8.4, -4], [6, 0], [2.4, 1], [-2.4, 1], [-6, 0], [-8.4, -4], [-8.6, -9 + H]], 3), M.bat, {puff: 5, lift: .2})
    for (const [y, n, l] of [[-4.6, 4, .2], [-7.8, 5, .5], [-11 + H, 5, .8]]) locks(s, [[-4, y], [4, y]], n, 2.6, M.bat, (i, t) => [(t - .5) * -1, 4.4], {lift: l, light: 1.6, seed: y})      // the fur on his chest
  }, M.batRim)
  s.group(() => {                                        // the folded wings: shoulder high, tips crossed behind his feet
    for (const d of [-1, 1]) {
      s.poly(smooth([[d * 5, -15 + H], [d * 8.4, -14 + H], [d * 10.2, -9 + H], [d * 9.2, -2], [d * 7, 4.6], [d * 5.4, 2.6], [d * 5.2, -3], [d * 3.4, -9 + H]], 3), K.skin, {puff: 2.4, lift: K.lift + .6})
      for (const [p, q] of [[[7, -12 + H], [6.4, 1.4]], [[8.4, -10 + H], [7, 2.6]]]) { s.line([[d * p[0], p[1]], [d * (p[0] + q[0] + .6) / 2, (p[1] + q[1]) / 2], [d * q[0], q[1]]], .6, M.batArm, {lift: 0}); s.line([[d * (p[0] - .6), p[1] + 1], [d * (q[0] - .5), q[1] - .6]], .4, K.skin, {lift: K.lift - 1.8}) }
      s.line(smooth([[d * 5.4, -14.4 + H], [d * 8.6, -13 + H], [d * 9.6, -8 + H], [d * 8.4, -1], [d * 6.8, 4]], 3, false), 1.5, M.batArm, {lift: .8}); lock(s, [d * 8.4, -13 + H], [d * 10.6, -16.4 + H], 1.6, M.claw, {lift: 1.2, dark: 0})
    }
  }, M.batRim)
  s.group(() => { for (const d of [-1, 1]) { s.line([[d * 3.4, -2.4], [d * 3.4, .4]], 2.2, M.bat, {lift: .3}); for (const x of [-1.7, 0, 1.7]) s.line([[d * 3.4 + x * .5, -.4], [d * 3.4 + x, 1.4], [d * 3.4 + x * 1.2, 3.8]], [1.2, 1.1, .6], M.claw, {lift: 1}) } }, M.batRim, -5)      // his claws, closed round the arm
  head(s, 0, -13 + H + nod, {look, ear, mouth, blink, nick, happy})
  if (K.ring) { const p = []; for (let i = 0; i <= 14; i++) p.push([7.4 + ear * 1.4 + 1.6 * Math.cos(i / 7 * Math.PI), -24 + H + nod + 1.8 * Math.sin(i / 7 * Math.PI)]); s.line(p, .6, M.gold, {lift: .8}) }
  s.straight(); return s
}
