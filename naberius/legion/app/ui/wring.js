// He breaks its back. With one hand he has it by the neck, low and away from himself; with the other he reaches across, takes hold of the spine where it comes out of the skull, and runs up it, joint by joint, till the arm is stretched and it's a blade.
// Everything is given as it is in the picture and handed to the room as it wants to have it (see stroke.js)
import {standing, rolls} from "./stand.js"
import {fist, middle, ROOT, LONG} from "./sword.js"
import {JOINTS} from "./grow.js"
const R = Math.PI / 180
export const STANCE = "wrings"
// F: the fist that holds it, aim: where it points (0 left, 90 up). bones: how many are broken straight. loose: the way of the rest, from the breaking joint to the sting, in the picture. other: the elbow of the hand that breaks, and how far below the joint it sits
export function wrings({F = [82, 160], aim = 68, elbow = [104, 138], bones = 0, loose, other = {elbow: [128, 128], below: 13}, book = {at: [154, 137], hung: [5, 15], lean: 0}, run = 0, torn = 0, clamp = 0, stance = STANCE, view = "palm", wings = [1, 1], scream = 1, ...more}) {
  const how = standing(stance), lean = rolls(how.roll), [lx, ly] = lean(-41, -102).map((v, j) => Math.round(v - [-41, -102][j])), [rx, ry] = lean(41, -102).map((v, j) => Math.round(v - [41, -102][j]))
  const A = 124 + Math.round(how.chest[0]) + Math.round(how.out[0]) + lx, U = 166 + Math.round(how.chest[1]) + Math.round(how.tilt[0]) + ly, B = 124 + Math.round(how.chest[0]) + Math.round(how.out[1]) + rx, V = 166 + Math.round(how.chest[1]) + Math.round(how.tilt[1]) + ry
  const own = ([x, y]) => [A - x, y - U], at = own(F), off = fist([0, 0], aim, view), dir = [-Math.cos(aim * R), -Math.sin(aim * R)], G = middle(at, aim), far = k => [A - G[0] + dir[0] * k, U + G[1] + dir[1] * k], end = ROOT + LONG * bones / JOINTS, base = far(end)
  const H = far(end - (other?.below || 0)), turned = 180 - aim, o = fist([0, 0], turned, "cut"), hand = !other ? null : {elbow: [other.elbow[0] - A, other.elbow[1] - U], wrist: [H[0] - A - o[0], H[1] - U - o[1]], aim: turned, lamp: other.lamp ?? 1}
  return {up: 24, stance, stands: 0, tails: 0, chest: 0, breath: 0, armL: {what: "sword", view, aim, elbow: own(elbow), wrist: [at[0] - off[0], at[1] - off[1]], sleeve: "reach", bones, eyes: 1, gem: 0, scream, wings, lit: .4, away: 1, other: hand, back: bones < JOINTS ? {pts: [base, ...loose].map(p => own(p).map(v => Math.round(v * 2) / 2)), run, torn, clamp} : null},
    armR: !other ? {what: "case", elbow: [48, -52], wrist: [45, -40], sleeve: "hangs"} : {what: "wrings", sleeve: "folds", elbow: [other.elbow[0] - B, other.elbow[1] - V], wrist: [H[0] - B - o[0], H[1] - V - o[1]]}, book: {n: 0, one: true, k: 1, lift: null, ...(other ? {lean: book.lean || 0, x: book.at[0] - B, y: book.at[1] - V, hung: book.hung, teeth: book.teeth} : {lean: -2, x: 45, y: -32, hung: null})}, base, ...more}
}
