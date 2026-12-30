// swing.mjs: how a blow moves the wall, its papers and its glow. 24 pictures a second
import {rnd} from "./kit.mjs"
export const FPS = 24, still = Array(6).fill({}), ease = u => u * u * (3 - 2 * u), key = (list, f) => list[Math.max(0, Math.min(list.length - 1, f))]
export const frame = T => Math.floor(T * FPS + 1e-6)
// the glow: up in two pictures, one long fall
export const glow = (T, top, floor, long) => T < 0 ? floor : [.45, .85, 1][frame(T)] !== undefined ? top * [.45, .85, 1][frame(T)] : floor + (top - floor) * Math.exp(-(T - 2 / FPS) / long)
// the wall: shoved once, back, and out. Heavy things swing slowly and few times
export const shove = {light: [[1, 0], [1, 1], [-1, 0], [-1, 0], [0, 0]], big: [[4, 2], [4, 1], [-3, -1], [-3, -1], [-2, 0], [2, 1], [2, 0], [1, 0], [-1, 0], [-1, 0], [0, 0]], huge: [[6, 2], [5, 2], [-4, -2], [-4, -1], [-3, 0], [3, 1], [2, 1], [2, 0], [1, 0], [0, 0]]}, slack = {big: [1.7, 1.6, .7, .8, .9, 1.25, 1.2, 1], huge: [1.6, 1.5, .75, .8, .9, 1.2, 1.15, 1]}
// paper is light: it swings on long after the stone has come to rest
export const flutter = (T, much, lift = 0) => T < 0 ? still : Array.from({length: 6}, (_, k) => ({sway: (k % 2 ? -1 : 1) * much * (.8 + .4 * rnd(k, 3)) * Math.exp(-1.5 * T) * Math.cos(7.5 * T + k * .6), lift: lift * Math.exp(-2.4 * T) || undefined}))
