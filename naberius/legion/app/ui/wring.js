// He breaks its back. With one hand he has it by the neck, low and away from himself; with the other he reaches across, takes hold of the spine where it comes out of the skull, and runs up it, joint by joint, till the arm is stretched and it's a blade.
// Everything is given as it is in the picture and handed to the room as it wants to have it (see stroke.js)
import {standing, rolls} from "./stand.js"
import {fist, middle, ROOT, LONG} from "./sword.js"
import {JOINTS} from "./grow.js"
import {CX, GY} from "./scene.js"
import {MAT as M} from "./paint.js"
const R = Math.PI / 180
export const STANCE = "wrings"
// free: his other hand on its way, open, not yet on it: elbow and wrist in the picture, and how far it's turned (100: it points to the left).
// F: the fist that holds it, aim: where it points (0 left, 90 up). bones: how many are broken straight. loose: the way of the rest, from the breaking joint to the sting, in the picture. other: the elbow of the hand that breaks, and how far below the joint it sits
export function wrings({F = [82, 160], aim = 68, elbow = [104, 138], bones = 0, loose, other = {elbow: [128, 128], below: 13}, free, loosen = 0, book = {at: [147, 134], hung: [3, 12], lean: 1}, run = 0, torn = 0, clamp = 0, spurt = 0, gush, tail = 0, stance = STANCE, view = "palm", wings = [1, 1], scream = 1, blade = null, ...more}) {
  const how = standing(stance || "still"), lean = rolls(how.roll), [lx, ly] = lean(-41, -102).map((v, j) => Math.round(v - [-41, -102][j])), [rx, ry] = lean(41, -102).map((v, j) => Math.round(v - [41, -102][j]))
  const A = 124 + Math.round(how.chest[0]) + Math.round(how.out[0]) + lx, U = 166 + Math.round(how.chest[1]) + Math.round(how.tilt[0]) + ly, B = 124 + Math.round(how.chest[0]) + Math.round(how.out[1]) + rx, V = 166 + Math.round(how.chest[1]) + Math.round(how.tilt[1]) + ry
  const own = ([x, y]) => [A - x, y - U], at = own(F), off = fist([0, 0], aim, view), dir = [-Math.cos(aim * R), -Math.sin(aim * R)], G = middle(at, aim), far = k => [A - G[0] + dir[0] * k, U + G[1] + dir[1] * k], end = ROOT + LONG * bones / JOINTS, base = far(end)
  const H = far(end - (other?.below || 0)), turned = 180 - aim, o = fist([0, 0], turned, "cut"), hand = !other ? null : {elbow: [other.elbow[0] - A, other.elbow[1] - U], wrist: [H[0] - A - o[0], H[1] - U - o[1]], aim: turned, lamp: other.lamp ?? 1}
  return {up: 24, stance, stands: 0, tails: 0, chest: 0, breath: 0, armL: {what: "sword", view, aim, elbow: own(elbow), wrist: [at[0] - off[0], at[1] - off[1]], sleeve: "reach", bones, eyes: 1, gem: 0, ...(tail && {tail}), scream, wings, lit: .4, away: 1, other: hand, back: bones < JOINTS && loose ? {pts: [base, ...loose].map(p => own(p).map(v => Math.round(v * 2) / 2)), run, torn, clamp, spurt} : null, ...(gush && {gush: {...gush, at: own(base)}}), ...blade},
    armR: free ? {what: "swing", loose: 1, sleeve: free.sleeve || "folds", elbow: [free.elbow[0] - B, free.elbow[1] - V], wrist: [free.wrist[0] - B, free.wrist[1] - V], roll: free.roll} : !other ? {what: "case", elbow: [48, -52], wrist: [45, -40], sleeve: "hangs", ...(loosen && {loose: loosen})} : {what: "wrings", sleeve: "folds", elbow: [other.elbow[0] - B, other.elbow[1] - V], wrist: [H[0] - B - o[0], H[1] - V - o[1]]}, book: {n: 0, one: true, k: 1, lift: null, ...(other || free ? {lean: book.lean || 0, x: book.at[0] - B, y: book.at[1] - V, hung: book.hung, teeth: book.teeth} : {lean: -2, x: 45, y: -32, hung: null})}, base, ...more}
}

// ---- in motion, 24 pictures a second. Its back is a chain of joints with a will: the sting wants to get to his eye, every joint wants to bend its own way, and nothing of it can get longer. So a jerk at one end runs through all of it
const DIR = a => [-Math.cos(a * R), -Math.sin(a * R)], EYE = [80, 58], GOAL = [70, 48]          // his eye, and where the sting ends: a finger's width of his before it. It misses, every time
const LOOSE = 13.4, STING = 19, POINTS = [45, 45, 45, 42, 34, 24, 14, 4]          // how long a joint is as long as it hangs in its sinews, and how long its sting. POINTS: how steeply the sting looks down into his eye, for each count of broken joints
export const way = ([elbow, wrist, roll]) => ({elbow, wrist, roll}), hangs = i => ({at: [[151, 149, 146, 143, 142, 143, 145][i] ?? 147, 134], hung: [[7, 5, 2, -1, -2, -1, 1][i] ?? 3, 12], lean: [2, 1, 0, -1, -1, 0, 0][i] ?? 1})          // let go, the book swings out once
// The bow its back makes by itself, from b to where it wants to go: one round line, bent away from him, as long as it is. ls: the lengths of its pieces
const bow = (b, t, ls) => { const S = ls.reduce((a, l) => a + l, 0), dx = t[0] - b[0], dy = t[1] - b[1], c = Math.hypot(dx, dy) || 1, th = Math.atan2(dy, dx); let lo = .02, hi = 3; for (let i = 0; i < 24; i++) { const x = (lo + hi) / 2; if (Math.sin(x) / x > Math.min(.999, c / S)) lo = x; else hi = x } const r = S / (2 * lo), out = [[...b]]; let s = 0; for (const l of ls) { const a = th - lo + (s + l / 2) / r, w = 2 * r * Math.sin(l / (2 * r)), [x, y] = out.at(-1); out.push([x + w * Math.cos(a), y + w * Math.sin(a)]); s += l } return out }
// The clock. What it does in which picture: it comes out by jerks, rears, strikes and is held; he lets go of the book, reaches across; then eight cracks, each a grip and a break, faster and faster; before the last one everything stands still
const OUT = [1, 2, 2, 4, 4, 6, 6, 8], REAR = 6, HELD = 5, GAPS = [6, 5, 5, 4, 4, 3, 3], STILL = 6
// His other hand on its way across to it, before its first grip, and back to the book. elbow, wrist, how far the open hand is turned. It begins slowly and lands fast; on the way back it begins fast and lands softly
export const OVER = [[[168, 118], [161, 129], 0], [[166, 122], [151, 129], 30], [[160, 127], [134, 128], 50], [[152, 131], [113, 124], 65], [[143, 132], [90, 118], 70]], BACK = [[[141, 127], [92, 116], 60], [[152, 127], [120, 126], 50], [[162, 123], [143, 130], 30], [[167, 119], [156, 130], 10], [[168, 117], [160, 129], 0]]
export function* growing({F = [66, 162], aim = 74} = {}) {
  const d = DIR(aim), step = LONG / JOINTS, base = b => [F[0] + d[0] * (13 + ROOT + step * b), F[1] + d[1] * (13 + ROOT + step * b)], shake = [0, 0]
  let bones = 0, T = [30, 60], P = [base(0), base(0).map((v, i) => v + d[i] * STING)], V = P.map(() => [0, 0]), run = 0, torn = 0, clamp = 0, spurt = 0, wound = null, hand = null, wide = .3, wings = 2, n = 0, will = .3, alive = 1, aims = -80
  const elbow = b => { const k = b / 7; return [120 - 20 * k + 6 * k * (1 - k), 132 - 26 * k - 4 * k * (1 - k)] }, heads = {left: {tip: 2, x: 5, y: -8, jaw: 0, lid: .2, look: -1, lip: 0}, mid: {look: -1, down: 0, lid: .2, jaw: 0, x: 0, y: 0, tip: 0, sneer: 0}, right: {tip: 0, lid: 0, jaw: 0, look: 0}}
  let jolt = 0, load = 0; const stances = () => (jolt ? `still>wrings:24,${24 - Math.round(jolt * .6)},${24 - Math.round(jolt)}` : load ? `wrings>struck:0,${load},${load + 1}` : STANCE)          // every crack goes through his shoulders: jolt throws them up, load is how he leans into the last one
  const to = (h, o) => { for (const k in o) heads[h][k] = (heads[h][k] ?? 0) + (o[k] - (heads[h][k] ?? 0)) * .4 }          // no face hops
  const lens = () => [...Array(P.length - 2).fill(bones === 7 ? LOOSE + 6 : LOOSE), STING]          // the last sinew is stretched to the limit
  function* moment(e = {}) {
    for (let sub = 0; sub < 2; sub++) {
      const L = lens(), B = base(bones).map((v, i) => v + shake[i]), deg = (aims ?? POINTS[Math.min(7, bones)]) * R, pre = [T[0] - STING * Math.cos(deg), T[1] - STING * Math.sin(deg)], Q = L.length > 1 ? [...bow(B, pre, L.slice(0, -1)), T] : bow(B, T, L); P[0] = B
      for (let i = 1; i < P.length; i++) { const w = 1.6 * Math.sin(run * 1.3 + i * 1.9) * alive; V[i] = V[i].map((v, j) => v * .62 + (Q[i][j] + (j ? .4 : 1) * w - P[i][j]) * will); P[i] = P[i].map((v, j) => v + V[i][j] / 2) }
      for (let r = 0; r < 12; r++) for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], l = Math.hypot(bx - ax, by - ay) || 1, k = (l - L[i - 1]) / l, f = i === 1 ? 1 : .5; P[i] = [bx - (bx - ax) * k * f, by - (by - ay) * k * f]; if (i > 1) P[i - 1] = [ax + (bx - ax) * k * .5, ay + (by - ay) * k * .5] }
      const tip = P.at(-1); if (tip[0] > GOAL[0] - (GOAL[1] - tip[1]) * .4 && tip[1] > GOAL[1] - 14) { const k = Math.min(1, (tip[0] - GOAL[0]) / 4 + 1); P[P.length - 1] = tip.map((v, j) => v + (GOAL[j] - v) * Math.max(0, k)) }
    }
    run += .55; const at = p => p.map(v => Math.round(v * 2) / 2)
    yield {F: F.map((v, i) => v + Math.round(shake[i])), aim, bones, loose: P.slice(1).map(at), other: hand && {elbow: hand.elbow.map(Math.round), below: hand.below, lamp: -1.6}, run: Math.round(run * 4) / 4, torn, clamp, spurt, ...(wound && wound.age < 5 && {gush: {age: wound.age++, kind: wound.kind, size: wound.size}}), scream: Math.round(wide * 4) / 4, wings: [wings, wings], n: n++, heads: JSON.parse(JSON.stringify(heads)), stance: stances(), ...e}
    shake[0] *= .4; if (jolt) jolt = Math.max(0, jolt - (jolt > 6 ? 5 : 2)); shake[1] *= .4; torn = torn > .3 ? torn - .34 : 0; wide += (.55 - wide) * .35
  }
  // it comes out of its skull by jerks, and gets stuck in between
  for (const [i, k] of OUT.entries()) { while (P.length - 2 < k) { P.splice(1, 0, base(0).map((v, j) => v + d[j] * 2)); V.splice(1, 0, d.map(v => v * 3)); wide = 1; torn = .7; if (i === 1 || i === 5) { shake[0] = -1; shake[1] = 2 } } T = [46 - 2 * i, 96 - 8 * i]; to("left", {lid: .3}); to("mid", {down: 1, lid: .3}); yield* moment() }
  // it rears: back, up, all its legs apart, and one breath long nothing
  T = [30, 14]; aims = -50; will = .34; for (let i = 0; i < REAR; i++) { to("left", {lid: .45, lip: .4}); to("mid", {down: 0}); to("right", {look: -1}); yield* moment() }
  // and strikes. He holds it by the neck, so it ends where he wants it to end
  T = GOAL; aims = null; will = .8; alive = .4; wide = 1; for (let i = 0; i < HELD; i++) { if (i === 2) { shake[0] = 2; shake[1] = 1; will = .5 } to("left", {lid: .5, lip: 1}); to("mid", {lid: .4}); yield* moment() }
  // he opens his other hand; the book stays where it is, at his belt
  for (let i = -2; i < OVER.length; i++) { to("mid", {down: 1}); alive = 1; T = [GOAL[0] - 3 - 3 * Math.sin(i * 2), GOAL[1] - 2]; yield* moment(i < 0 ? {loosen: i < -1 ? 2 : 4} : {free: way(OVER[i]), book: hangs(i)}) }
  for (let b = 1; b <= JOINTS; b++) {
    const last = b === JOINTS, below = Math.min(14, 5 * b - 1)
    if (last) { T = GOAL; will = .7; alive = 0; torn = 0; for (let i = 0; i < STILL; i++) { load = Math.min(3, i + 1); if (i < 2) { to("left", {lid: .6, lip: 1, jaw: .3}); to("mid", {down: .3, lid: .2, jaw: .3, sneer: 1}); to("right", {jaw: .6}) } const o = P.map(p => [...p]); yield* moment(); if (i > 1) { P = o; V = V.map(() => [0, 0]) } } }          // nothing moves any more, the sting before his eye
    // the grip: his hand is at the next joint and turns it against its own way
    { const at = base(b), p = P[1]; if (!last) P[1] = [p[0] + (at[0] - p[0]) * .45, p[1] + (at[1] - p[1]) * .45] } clamp = .5; hand = {elbow: elbow(Math.min(7, b - .5)), below: b > 1 ? below + 5 : -5}; to("mid", {down: 1}); yield* moment()
    // the crack
    bones = b; hand = {elbow: elbow(Math.min(7, b)), below: last ? 18 : below}; clamp = .3; torn = 1; wide = 1; spurt = [24, -14, 30, 6][b % 4]; wound = {age: 0, kind: [0, 3, 1, 3, 0, 1, 0, 1, 0][b], size: last ? 1.5 : 1 + .04 * b}; shake[0] = b % 2 ? -1 : 1; shake[1] = last ? 4 : 2; jolt = last ? 14 : 2 + (b >> 1); load = 0
    if (last) { yield {F: F.map((v, i) => v + shake[i]), aim, bones: JOINTS, loose: null, other: {elbow: elbow(7).map(Math.round), below: 18, lamp: -1.6}, gush: {age: wound.age++, kind: 0, size: wound.size}, scream: 1, wings: [2, 2], stance: stances(), n: n++, last: 1, heads: JSON.parse(JSON.stringify(heads))}; break }
    P.splice(1, 1); V.splice(1, 1); for (let i = 1; i < P.length; i++) { const k = 1 - (i - 1) / P.length; V[i][0] += (b % 2 ? -7 : -4) * k; V[i][1] += (b % 2 ? 2 : -7) * k }          // the jolt runs up through all that's still loose
    T = [GOAL[0] - 20 + 2 * b, GOAL[1] - 16]; will = .3
    to("mid", {down: .8 - .1 * b, sneer: b > 3 ? 1 : 0, lid: .3}); to("left", {jaw: .06 * b}); to("right", {jaw: .1 * b, tip: b, look: -1})
    for (let i = 0; i < GAPS[b - 1] - 1; i++) { if (i === 1) { T = GOAL; will = .5 } if (i > 0) clamp = .5; yield* moment() }
  }
  // it's a blade. Its scream is cut off, its wings go limp, his fist runs down it and lets go
  for (let i = 0; i < 6; i++) { to("mid", {jaw: i < 2 ? .9 : 0, sneer: 0, down: 0, lid: .1}); jolt = Math.max(0, jolt - (jolt > 6 ? 4 : 2)); to("left", {jaw: 0, lip: 0, lid: .1}); to("right", {jaw: 0, look: 0, tip: 0}); yield {F, aim, bones: JOINTS, loose: null, other: {elbow: [100 + 9 * Math.max(0, i - 2), 106 + 5 * Math.max(0, i - 2)], below: 18 + 9 * Math.max(0, i - 2), lamp: -1.6}, scream: i < 1 ? 1 : .25, wings: i < 2 ? [2, 2] : [.6, .6], ...(wound.age < 5 && {gush: {age: wound.age++, kind: 0, size: wound.size}}), stance: stances(), whole: i, n: n++, heads: JSON.parse(JSON.stringify(heads))} }
}

// The same in his room: what he looks like comes from above, what the room does with it from here. The near bats are gone since its first scream on his finger (scares in cut.js), the far ones are awake. Every crack has its blood on the floor, its breath of wind and its sound, the last one the most of all
export function* breaks(me) { me.hush("left", "mid", "right", "armR"); me.s.wicks = {...me.s.wicks}; me.flock.filter(b => b.r.x > 0 && b.mode === "hang").forEach((b, i) => me.run((function* () { yield 3 + 2 * i; b.wake = 1 })())); yield* plays(me, growing()) }
export function* plays(me, pictures, was = 0) {
  const {s} = me; for (const g of pictures) {
    const {heads, last, whole, n, reach, base, does, ...o} = wrings({tail: 3, ...g}), {left, mid, right} = heads; Object.assign(s.left, left, {over: null}); Object.assign(s.mid, mid, {read: 0}); Object.assign(s.right, right); const {book, ...rest} = o
    Object.assign(s, rest, {sag: 0, tails: 0, breath: 0, chest: 0}); s.book = {...s.book, turning: 0, glow: 0, edge: false, lies: false, none: false, ...book}
    if (n === 0) me.onSound?.("shriek"); if (n === 8) me.onSound?.("ribs"); if (n === 14) me.onSound?.("strikes"); does?.(me)
    if (g.bones > was) { was = g.bones; const [x, y] = base, end = was === JOINTS; me.onSound?.(["joint1", "joint2", "joint3", "joint4", "joint5", "joint6", "joint7", "joint8"][was - 1]); for (let i = 0; i < (end ? 14 : 4 + (was >> 1)); i++) me.puff(x - CX - 4, y - GY + 4 * me.rand(), {vx: -.6 - (end ? 3 : 2) * me.rand(), vy: -1.6 * me.rand() - (end ? 1 : .2), g: .24, slow: .97, life: 30, m: i % 3 ? M.throat : M.eye, lift: 1, floor: GY + 4 + 8 * me.rand()}); if (end || was === 1) me.air.blows({x, y, dir: 1, k: end ? 1.5 : .5, long: 5, fast: 30, far: end ? 220 : 90}) }
    yield 1
  }
}
