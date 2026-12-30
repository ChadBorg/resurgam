// His gun becomes the grand staff, and the staff beside his chair (fused.js, arise.js, great.js): every picture can be drawn, the last one IS the staff, he sits there afterwards as before, also when somebody calls him in the middle of it,
// and with its switch off there's nothing of it. fused.mjs FOLDER_OF_UI
import {readFileSync, cpSync, mkdtempSync, writeFileSync, rmSync} from "node:fs"
import {tmpdir} from "node:os"
import {join} from "node:path"
import {pathToFileURL} from "node:url"
const ui = process.argv[2], bad = [], want = (what, ok, more = "") => { if (!ok) bad.push(`${what} ${more}`.trim()) }, from = dir => f => import(pathToFileURL(join(dir, f)))
const U = from(ui), {Life} = await U("room-life.js"), {fuses, stands, PLAYS, plays} = await U("fused.js"), {arise, CHANGE, LONG} = await U("arise.js"), {great, life, rests, SOUNDS} = await U("great.js"), {draw, build, W, H} = await U("scene.js"), {HOW} = await U("heard.js")
const pose = l => JSON.stringify([l.s.armL.elbow, l.s.armL.wrist, l.s.armL.what, l.s.armR.elbow, l.s.armR.wrist, l.s.armR.what, l.s.book.x, l.s.book.y])
// a stage that shows nothing: it only draws every part once, and knows which ones there were
const stage = () => { const kept = new Map(), st = {layers: {}, names: [], w: W, h: H, out: new Uint8Array(0), layer(n, s) { this.layers[n] = s; this.wide = s.w }, drawn(k, make, once) { let p = kept.get(k); if (!p) { const s = make(); p = {w: s.w, h: s.h, ox: s.ox, oy: s.oy, data: s.data, more: s.more, trimmed() { return this }}; if (!once) kept.set(k, p) } return p }, part(k, make, once) { this.names.push(k); return this.drawn(k, make, once) }, needs: k => kept.has(k), start() { this.names = [] }, dot() {}, sprite() {}, finish() {}, texture: (w, h, data) => ({w, h, data})}; build(st); return st }
const st = stage(), born = () => { const l = new Life(7, {born: true}), said = []; l.onSound = n => said.push([l.n, n]); l.onFeel = () => {}; for (let i = 0; i < 30; i++) l.step(); return [l, said] }
if (PLAYS) {
  // 1. to its end
  { const [l, said] = born(), was = pose(l), a = plays.fuses(l), began = l.n; let n = 0; while (!a.over && n < 400) { l.step(); draw(st, l.state); if (!a.over && l.s.event) want("the old staff stands there as well:", !st.names.some(k => k.startsWith("staff")), `picture ${n}`); n++ }
    want("it doesn't end:", a.over, `after ${n}`); want("it's longer or shorter than it says:", Math.abs(n - LONG) < 15, `${n} pictures, ${LONG} without his hand going home`); want("he doesn't sit there as before:", pose(l) === was, `${was} ${pose(l)}`); want("something is left of it", !l.s.event && !l.s.gone_staff && !l.s.hop && !l.s.hem)
    l.step(); draw(st, l.state); want("the grand staff doesn't stand beside him", st.names.some(k => k.startsWith("grand")) && !st.names.some(k => k.startsWith("staff") || k.startsWith("stone")))
    for (const [i, w] of CHANGE) want("not heard on its picture:", said.some(([n, v]) => v === w && Math.abs(n - began - i - 1) <= 1), `${w} at ${i}`) }
  // 2. somebody calls: free within two seconds, wherever it is
  for (const at of [0, 12, 40, 77, 79, 120, 149]) { const [l] = born(), was = pose(l); let called = false; const a = l.run(fuses(l, {called: () => called}), "show"); for (let i = 0; i <= at; i++) l.step(); called = true; let n = 0; while (!a.over && n < 200) { l.step(); draw(st, l.state); n++ } want("he isn't free soon:", n < 48, `called at ${at}, ${n} pictures`); want("called, and he doesn't sit there as before:", pose(l) === was && !l.s.event && !!l.s.grand, `at ${at}`) }
  // 3. broken off from outside (another scene, the cave goes): nothing of it hangs in the air
  { const [l] = born(), was = pose(l), a = plays.fuses(l); for (let i = 0; i < 60; i++) l.step(); l.stop("show"); want("broken off, and something is left of it", pose(l) === was && !l.s.event && !l.s.gone_staff && !!l.s.grand) }
  // 4. the last picture is the staff itself, dot for dot
  { const a = arise({n: LONG}), g = great({lit: 1, ...life(0)}); let wrong = 0; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const i = (y * g.w + x) * 4, X = x - g.ox + 40, Y = y - g.oy + 194; if (!g.data[i + 3] || X < 0 || Y < 0 || X >= a.w || Y >= a.h) continue; if (g.data[i] !== a.data[(Y * a.w + X) * 4] || g.data[i + 3] !== a.data[(Y * a.w + X) * 4 + 3]) wrong++ } want("its last picture isn't the staff:", !wrong, `${wrong} dots`) }
  // 5. beside his chair: few drawings while it rests, its struggle once it's time, and not while somebody wants him
  { const names = new Set(); for (let i = 0; i < 24 * 600; i++) names.add(JSON.stringify(rests(i / 24))); want("too many drawings for a staff that only breathes:", names.size <= 60, names.size)
    const [l, said] = born(); plays.fights(l); let most = 0; for (let i = 0; i < 500; i++) { l.step(); draw(st, l.state); most = Math.max(most, l.s.grand.tear || 0) } want("it never struggles", most > 10); for (const [, w] of SOUNDS) want("not heard while it struggles:", said.some(([, v]) => v === w), w)
    const [m, quiet] = born(); m.stop("stone"); m.s.grand = rests(0); m.called = true; m.run(stands(m, 0), "stone"); for (let i = 0; i < 300; i++) m.step(); want("it struggles while somebody calls him", !m.s.grand.tear && !quiet.some(([, v]) => v === "howls")) }
  for (const [, w] of [...CHANGE, ...SOUNDS]) want("nobody knows this sound:", HOW[w], w)
}
// 6. the switch, both ways round, on copies of the page. Its names play recordings the app has anyway, so the copy gets one that only "heart" uses: that one may be loaded with the switch on, and never with it off
{ const code = f => !f.includes("/sound") && !/\.(wav|ogg|png)$/.test(f); for (const on of [true, false]) { const dir = mkdtempSync(join(tmpdir(), "fused-")); try {
  cpSync(ui, dir, {recursive: true, filter: code}); writeFileSync(join(dir, "package.json"), '{"type":"module"}'); const put = (f, from, to) => { const t = readFileSync(join(dir, f), "utf8"), o = t.replace(from, to); want("the test doesn't find its place in", from.test(t), f); writeFileSync(join(dir, f), o) }
  put("fused.js", /^export const PLAYS = (true|false)/m, `export const PLAYS = ${on}`); put("heard.js", /\bheart: \[\["beat"\]/, 'heart: [["beat", "only-of-the-staff"]')
  const V = from(dir), {Life: L} = await V("room-life.js"), F = await V("fused.js"), {FILES: files} = await V("heard.js"), l = new L(7, {born: true}); for (let i = 0; i < 30; i++) l.step()
  const was = pose(l), a = l.run(F.fuses(l), "show"); l.step(); want(on ? "switched on, and it doesn't begin" : "switched off, and it begins all the same", on ? !a.over && !!l.s.event : a.over && !l.s.event && !l.s.grand && !l.s.gone_staff && pose(l) === was)
  want(on ? "switched on, and its own recording isn't loaded" : "switched off, and its own recording is loaded", files.includes("only-of-the-staff") === on); want("the recordings of the others are missing", files.includes("beat") && files.includes("wet"))
} finally { rmSync(dir, {recursive: true, force: true}) } } }
console.log(bad.length ? "WRONG:\n  " + bad.slice(0, 30).join("\n  ") : `the change ${LONG} pictures, ${CHANGE.length} sounds, called at seven places, broken off, the switch both ways: all right`); process.exit(bad.length ? 1 : 0)
