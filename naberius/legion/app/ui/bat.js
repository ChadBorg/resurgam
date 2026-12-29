// Naberius' standard bat, out of src/bat.cpp: same blocks, same colours. The body is 10 blocks wide and starts at 0,0.
// bat(pose) gives a list of blocks [x, y, w, h, tone], tone being one of the names in TONE.
import {MAT as M, Sheet} from "./paint.js"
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
// --- the same bat as blocks for the cave, larger, every block knowing its material
// His head from the front. x and y: the middle of its lower edge.
export function head(s, x, y, {look = 0, ear = 0, mouth = 0, blink = 0, nick = 0, wide = 0, happy = 0}) {
  const face = x + look * 1.6
  s.group(() => {
    for (const d of [-1, 1]) { const c = nick === d ? 2.6 : 0, e = p => p.map(([a, b]) => [x + d * a + ear * (b < -11 ? 1.6 : .5), b + y + (b < -17 ? c : 0)]); s.poly(e([[.8, -8], [6.2, -8], [7, -13], [7.4, -20], [5, -18.4], [2.8, -14.6], [1.2, -11.6]]), M.bat, {puff: 2}); s.poly(e([[2.6, -9.6], [5.2, -9.4], [6, -17], [3.8, -14]]), M.batEar, {flat: true}) }
    s.poly([[x - 5, y - 11], [x + 5, y - 11], [x + 7, y - 9], [x + 7, y - 2], [x + 5.4, y], [x - 5.4, y], [x - 7, y - 2], [x - 7, y - 9]], M.bat, {puff: 3, lift: .3})
  }, M.batRim)
  for (const d of [-1, 1]) { const e = face + d * 3.3; if (happy > .5) s.line([[e - 1.6, y - 5], [e, y - 6.8], [e + 1.6, y - 5]], 1, M.eye, {lift: 1}); else if (blink > .5) s.dot(e - 1, y - 5, M.eye, -2, 2, 1); else s.poly([[e - 1.05, y - 7.4 - wide], [e + 1.05, y - 7.4 - wide], [e + 1.05, y - 4.2], [e - 1.05, y - 4.2]], M.eye, {flat: true, lift: 1}) }
  if (mouth > .1) s.poly([[face - 2.8, y - 3.4], [face + 2.8, y - 3.4], [face + 2 , y - 2.4 + 3.4 * mouth], [face - 2, y - 2.4 + 3.4 * mouth]], M.throat, {flat: true, lift: .6})
  for (const d of [-1, 1]) s.dot(face + d * 2 - .5, y - 3, M.white, 1, 1, mouth > .4 ? 2 : 1)
}
// In flight. 0,0 is the middle of his body. phase: where the wings are, fold: 1 has them at his sides, near: the wing on the left folds before the other, grip: he holds something. room: how much larger his sheet has to be than in the cave
export function flyer({phase = 0, fold = 0, look = 0, mouth = 0, blink = 0, grip = 0, nick = 0, ear = 0, wide = 0, tilt = 0, near = 0, big = .92, room = 1} = {}) {
  const all = fold, s = new Sheet(96 * room, 80 * room, 48 * room, 42 * room), a = Math.sin(phase), l = Math.sin(phase - .75), up = Math.max(0, Math.cos(phase)); s.turn(0, 0, tilt, big)
  for (const d of [-1, 1]) {
    const fold = d < 0 ? Math.min(1, all + near) : all, span = (1 - .24 * up) * (1 - .62 * fold), P = (x, y) => [d * (4 + (x - 4) * span), y + fold * (x - 4) * .35], S = P(4, -5), W = P(17, -7 - 11 * a), T = P(32, -1 - 14 * l), A = P(25, 9 - 9 * l), B = P(15.5, 11 - 5 * a), C = P(4, 6), mid = (p, q, k, o = 0) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k + o]
    s.group(() => {
      s.poly([S, mid(S, W, .5, -1), W, mid(W, T, .5, -2.4), T, mid(T, A, .5, -4.4), A, mid(A, B, .5, -4), B, mid(B, C, .5, -3.4), C], M.batSkin, {puff: 3, tilt: [d * -.12, .1 + .22 * a]})
      for (const e of [A, B]) s.line([W, mid(W, e, .5, -.6), e], .9, M.batArm, {lift: -.6})
      s.line([S, mid(S, W, .5, -1), W], 2.4, M.batArm, {lift: .5}); s.line([W, mid(W, T, .5, -2.2), T], [2, 1.4, 1], M.batArm, {lift: .3}); s.line([W, [W[0] + d * .6, W[1] - 3.4]], 1.4, M.claw, {lift: .6})
    }, M.batRim)
  }
  s.group(() => {
    for (const d of [-1, 1]) { const y = grip ? 11 : 9; s.line([[d * 2.4, 5], [d * (grip ? 3.4 : 2.8), y]], 1.8, M.bat); for (const x of [-1.4, .2, 1.8]) s.line([[d * 3 + x, y], [d * 3 + x * 1.2, y + 2.2]], 1, M.claw, {lift: .8}) }
    s.poly([[-5, -5], [5, -5], [5.6, 1], [3.6, 6.4], [0, 8], [-3.6, 6.4], [-5.6, 1]], M.bat, {puff: 4})
  }, M.batRim)
  head(s, 0, -2.4, {look, ear, mouth, blink, nick, wide}); s.straight(); return s
}
// Asleep: head down, wings closed around him, eyes shut, fangs showing. 0,0 is where his claws hold on. nod: the head bobs, wake: 0 to 1
// ear: how long his ears are, fat: how round, turn: how his head hangs
export function sleeper({nod = 0, sway = 0, wake = 0, big = 1, nick = 0, ear = 1, fat = 1, turn = 0} = {}) {
  const s = new Sheet(50, 56, 25, 4); s.turn(0, 0, sway, big)
  const n = nod * .8 + turn, hx = n, hy = 14 + Math.abs(nod) * .4, W = p => p.map(([x, y]) => [x * fat, y])
  s.group(() => {                                        // a drop of folded wings, narrow at the feet, widest at the shoulders; one lies over the other
    for (const d of [-1, 1]) { s.line([[d * 1.8, 5], [d * 1.6, 1]], 1.6, M.bat); for (const x of [-1, 0, 1]) s.dot(d * 1.8 + x * 1.2 - .5, -.6, M.batArm, 0, 1, 2) }
    s.poly(W([[-1.6, 3], [1.6, 3], [4, 6], [6.4, 10.6], [8, 15], [7.2, 18.6], [4, 20], [-4, 20], [-7.2, 18.6], [-8, 15], [-6.4, 10.6], [-4, 6]]), M.batSkin, {flat: true, lift: -1.2})
    s.poly(W([[.4, 3.4], [2, 3.4], [4.4, 7.4], [6.6, 13], [6.4, 17.4], [3, 19], [-.6, 17], [-1, 9]]), M.batSkin, {flat: true, lift: 0})
    for (const d of [-1, 1]) { s.line(W([[d * 1.4, 3.6], [d * 4, 7.4], [d * 6.8, 13], [d * 7, 17]]), 1.6, M.batArm, {lift: d > 0 ? .4 : -.8}); s.poly(W([[d * 6.8, 13], [d * 9.6, 11], [d * 8.4, 15]]), M.batArm, {flat: true, lift: 0}) }
    for (const p of [[[2.4, 6.4], [3.4, 11], [3, 17]], [[-.6, 5], [-1, 10], [-.4, 16.4]], [[-3, 8], [-3.8, 13], [-3.4, 17]]]) s.line(W(p), 1, M.batSkin, {lift: -2.8})
  }, M.batRim, -1)
  s.group(() => {                                        // the head hangs out of them
    for (const d of [-1, 1]) { const c = nick === d ? 2.6 : 0, e = p => p.map(([x, y]) => { const Y = y > 8 ? 8 + (y - 8) * ear : y; return [hx + d * x + n * .5, hy + Y - (y > 14 ? c : 0)] }); s.poly(e([[.8, 6], [5.8, 6], [6.8, 11], [7.6, 17.4], [5.2, 16], [3, 12.6], [1.2, 9.6]]), M.bat, {flat: true, lift: 0}); s.poly(e([[2.4, 8], [4.9, 7.6], [6.2, 14.6], [3.8, 11.8]]), M.batEar, {flat: true, lift: -1.6}) }
    s.poly([[hx - 4, hy], [hx + 4, hy], [hx + 5.6, hy + 2], [hx + 5.6, hy + 6.4], [hx + 4.4, hy + 8.4], [hx - 4.4, hy + 8.4], [hx - 5.6, hy + 6.4], [hx - 5.6, hy + 2]], M.bat, {flat: true, lift: 0})
  }, M.batRim, -1)
  for (const d of [-1, 1]) {
    s.dot(hx + d * 2.2 - .5, hy - .4, M.white, 1, 1, 3)                 // his fangs point up: he hangs
    if (wake > .3) s.poly([[hx + d * 3.1 - 1, hy + 4], [hx + d * 3.1 + 1, hy + 4], [hx + d * 3.1 + 1, hy + 4.4 + 2.2 * wake], [hx + d * 3.1 - 1, hy + 4.4 + 2.2 * wake]], M.eye, {flat: true, lift: 1})
    else { s.dot(hx + d * 3.2 - 1.5, hy + 4, M.dark, 0, 3, 1); s.dot(hx + d * 3.2 - 1.5, hy + 5, M.batArm, .4, 3, 1); s.dot(hx + d * 5 - .5, hy + 3, M.dark, 0, 1, 1) }      // shut: the lid, and the line where it closes
  }
  s.straight(); return s
}
// Sitting upright on an arm like a falcon, wings folded around him. 0,0 is between his feet. look: -1 to 1, ear: how far they turn, hunch: weight after landing
export function percher({look = 0, ear = 0, mouth = 0, blink = 0, happy = 0, hunch = 0, nod = 0, big = .95, nick = 0} = {}) {
  const s = new Sheet(60, 60, 30, 50), H = hunch * 3; s.turn(0, 0, 0, big)
  s.group(() => {
    s.poly([[-6.4, -14 + H], [6.4, -14 + H], [8.6, -9 + H], [8.4, -4], [6, 0], [2.4, 1], [-2.4, 1], [-6, 0], [-8.4, -4], [-8.6, -9 + H]], M.bat, {puff: 5})
  }, M.batRim)
  s.group(() => {                                        // the folded wings: shoulder high, tips crossed behind his feet
    for (const d of [-1, 1]) {
      s.poly([[d * 5, -15 + H], [d * 8.4, -14 + H], [d * 10, -9 + H], [d * 9, -2], [d * 6.4, 4.4], [d * 5.2, 3], [d * 5, -3], [d * 3.4, -9 + H]], M.batSkin, {puff: 3, lift: .3})
      s.line([[d * 5.4, -14.4 + H], [d * 8.6, -13 + H], [d * 9.4, -8 + H], [d * 8.2, -1], [d * 6.2, 3.8]], 1.5, M.batArm, {lift: .8}); s.line([[d * 6, -11 + H], [d * 6.6, -5], [d * 5.8, 1]], .9, M.batSkin, {lift: -1.4})
    }
  }, M.batRim)
  for (const d of [-1, 1]) { s.dot(d * 3.4 - 1.6, -.6, M.claw, 0, 3, 1); for (const x of [-1.6, 0, 1.6]) s.dot(d * 3.4 + x - .6, .4, M.claw, 1.4, 1, 2); s.dot(d * 3.4 - .8, 2.4, M.dark, 0, 1, 1) }      // his claws go into the cloth
  head(s, 0, -13 + H + nod, {look, ear, mouth, blink, nick, happy}); s.straight(); return s
}
