// One moment of the cave after the other, for the terminal on the PC: read, asleep, shut, perch, rift, the letter in each fire.
import {Stage} from "/stage.js"
import {build, draw, rest, ROOST, W, H, CX, GY} from "/scene.js"
const PLACE = ROOST.map(r => Array.isArray(r) ? {x: r[0], y: r[1], big: r[2]} : {big: 1, ...r}), MESSENGER = 5
const c = document.querySelector("canvas"); let st
try { st = new Stage(c, W, H); build(st) } catch (e) { console.log(e.stack) }
const still = s => { for (const b of s.bats) { b.sway = 0 } return s }
// page: which one lies open, side: which half he reads, i: how the candles stand just now
const read = (page = 0, side = 0, i = 0) => { const s = still(rest(3.2 + i * .37 + page * 5 + side * 2)); s.breath = side * 1.6; s.book = {n: page, turning: 0}; s.mid.look = side ? .35 : -.35; s.right.lid = 0; s.left.lid = .5; return s }
const turn = (page, i) => { const s = read(page, 1, i); s.book = {n: page, turning: [.28, .55, .82][i]}; return s }
const you = i => { const s = read(0, 0, i); s.mid = {look: 0, lid: 0, down: 0, tip: 0}; s.left = {tip: -4, lid: 0, x: 5, y: -3, look: 0, ear: .6}; s.right = {tip: 4, lid: 0, x: 3, y: -1, ear: .6}; return s }
const yawn = i => { const s = read(1, 1, i); s.left = {tip: -16, lid: 1, x: 5, y: -4, jaw: [.5, 1][i]}; return s }
const peek = i => { const s = read(2, 0, i); Object.assign(s.bats[[7, 1][i]], {wake: 1, nod: 0}); return s }
// one of the flock opens its eyes, and he looks up from the book towards it
const wake = (n, i) => { const s = read(0, 0, i * 2), x = PLACE[n].x; Object.assign(s.bats[n], {wake: 1, nod: 0}); s.mid = {look: x < -40 ? -1 : x > 60 ? 1 : 0, lid: 0, down: 0, tip: x < 0 ? -4 : 4}; return s }
const asleep = () => { const s = still(rest(20)); s.breath = 0; s.duck = .7; Object.assign(s.left, {lid: 1, tip: -16}); Object.assign(s.mid, {lid: 1, down: 1, tip: 0}); Object.assign(s.right, {lid: 1, tip: -10}); s.book = {n: 0, turning: 0, glow: .35}; return s }
const shut = i => { const s = read(); s.mid = {look: .5, lid: 0}; if (i === 0) s.book = {n: 0, k: .5}; else { s.book = {shut: true}; s.armL = {elbow: [40, -60], wrist: [22, -56], what: "shut"} } return s }
const perch = i => { const s = still(rest(4 + i * .3)); Object.assign(s, {book: {shut: true}, armL: {elbow: [40, -60], wrist: [22, -56], what: "shut"}, armR: {elbow: [42, -64], wrist: [70, -72], what: "perch"}, right: {jaw: [.55, .1][i], tip: 5, x: 5, y: 1, ear: .4}, left: {tip: 14, x: 5, look: 0}, mid: {look: .8, lid: .3}}); s.bats.splice(MESSENGER, 1); s.bats.push({sits: true, x: CX + 60, y: GY - 75, look: -1, ear: -1}); return s }
const lift = i => { const s = perch(1); s.bats.pop(); s.right = {tip: 6, x: 3}; s.bats.push({x: CX + 66, y: [96, 78][i], phase: [1.9, 4.6][i], tilt: 14, mouth: 1, look: 1}); return s }
// the letter is burnt: the one that brought it flies back up to its empty place
const home = i => { const s = lift(0); Object.assign(s.bats[s.bats.length - 1], {x: CX + Math.round(66 + (PLACE[MESSENGER].x + 3 - 66) * i / 3), y: Math.round(84 + (PLACE[MESSENGER].y + 13 - 84) * i / 3), phase: [1.9, 3.4, 4.9, .4][i], tilt: [10, 0, -14, -21][i], mouth: 0, look: -1}); return s }
const rift = i => { const s = perch(1); s.bats.pop(); s.right = {tip: 6, x: 3}; if (i === 1) s.bats.push({x: CX + 72, y: 90, phase: 1.9, tilt: 14, mouth: 1, look: 1}); s.rift = [CX + 81, 80, 38, -1.12, [.45, 1, .5][i]]; return s }
const wait = i => { const s = perch(1); s.bats.pop(); s.time = 4 + i * .4; Object.assign(s, {right: {tip: 0}, mid: {look: 1}}); return s }
const fire = (from, k, i) => { const s = perch(1); s.bats.pop(); s.time = 5 + i * .29 + k * 1.7; Object.assign(s, {from, armR: {elbow: [45, -62], wrist: [70, -84], what: "grip"}, letter: {x: CX + 71, y: GY - 117, burnt: [.04, .3, .52, .74, .95][k]}, fire: 1, ring: [.35, 1, 0], own: () => 1, right: {tip: 0}, mid: {look: 1}}); return s }
// There is only one of him: while he's on another device the chair is empty, and the book lies open on it. Everything that is him isn't put on the stage.
const HIM = /^(body|trunk|sleeve|yoke|lap|stands|arm|side|mid|front)/, SEAT = 12, his = new Map(); let absent = false
if (st) { const part = st.part.bind(st), sprite = st.sprite.bind(st); st.part = (k, make) => { const p = part(k, make); his.set(p, HIM.test(k) ? 1 : /^(vee|open)/.test(k) ? 2 : 0); return p }; st.sprite = (p, x, y, o) => { const k = absent && his.get(p); if (k !== 1) sprite(p, x, y + (k === 2 ? SEAT : 0), o) } }
const gone = i => { absent = true; return read(0, 0, i) }
// a bat in the tear, with nobody in the chair: he comes, he goes, or one of them brings a letter
const tear = i => { const s = gone(i); if (i === 1) s.bats.push({x: CX + 72, y: 90, phase: 1.9, tilt: 14, mouth: 1, look: 1}); s.rift = [CX + 81, 80, 38, -1.12, [.45, 1, .5][i]]; return s }
window.show = n => { const [w, a, b, d] = n.split("-"); absent = false; try { draw(st, w === "gone" ? gone(+a) : w === "tear" ? tear(+a) : w === "read" ? read(+a, +b, +d) : w === "turn" ? turn(+a, +b) : w === "wake" ? wake(+a, +b) : w === "you" ? you(+a) : w === "yawn" ? yawn(+a) : w === "peek" ? peek(+a) : w === "asleep" ? asleep() : w === "shut" ? shut(+a) : w === "perch" ? perch(+a) : w === "lift" ? lift(+a) : w === "home" ? home(+a) : w === "rift" ? rift(+a) : w === "wait" ? wait(+a) : fire(a, +b, +d)); return c.toDataURL("image/png") } catch (e) { return "ERROR " + e.stack } }
// where each of the flock hangs, from left to right: x, y, width, height
window.flock = PLACE.map(({x, y, big}) => [Math.round(CX + x - 11 * big), Math.round(y - 1), Math.round(22 * big), Math.round(32 * big)])
window.ready = !!st
