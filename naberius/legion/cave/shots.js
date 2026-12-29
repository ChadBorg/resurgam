// node shots.js [--out folder] [--workers 6] [--most n] [--quick] [--stays] [film ...]: every moment of each film, point for point, into <film>.raw, and what is known about it into <film>.json
// --stays: he stays in his chair, without his round through the cave. --quick: without the pictures
// A film whose .json is there isn't made again. It stops between two pictures when a file named STOP lies beside this folder, and goes on with the same command.
const {chromium} = require("playwright-core"), http = require("http"), fs = require("fs"), path = require("path"), zlib = require("zlib")
const args = process.argv.slice(2), take = (n, d) => { const i = args.indexOf("--" + n); return i < 0 ? d : args.splice(i, 2)[1] }, flag = n => { const i = args.indexOf("--" + n); if (i >= 0) args.splice(i, 1); return i >= 0 }
const OUT = path.resolve(take("out", path.join(__dirname, "out"))), WORKERS = +take("workers", 3), MOST = +take("most", 1e9), QUICK = flag("quick"), STAYS = flag("stays"), PNG = flag("png"), HERE = __dirname, APP = path.resolve(process.env.APP || path.join(HERE, "..", "app"), "ui"), STOP = path.join(HERE, "..", "STOP")
const CHROME = process.env.CHROME || [process.env.ProgramFiles + "\\Google\\Chrome\\Application\\chrome.exe", process.env["ProgramFiles(x86)"] + "\\Microsoft\\Edge\\Application\\msedge.exe", "/usr/lib64/chromium-browser/headless_shell"].find(f => fs.existsSync(f))
let films = args          // which there are, and in what order, cave.js knows
const TYPES = {html: "text/html", js: "text/javascript"}, stopped = () => fs.existsSync(STOP), say = (...a) => console.log(new Date().toTimeString().slice(0, 8), ...a)
// Only this computer can ask, and only for the drawing
const serve = () => new Promise(r => { const s = http.createServer((q, a) => {
  const u = decodeURIComponent(q.url.split("?")[0]), root = u.startsWith("/cave/") ? HERE : APP, f = path.join(root, u.startsWith("/cave/") ? u.slice(6) : u); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { a.writeHead(404); return a.end() }
  a.writeHead(200, {"Content-Type": TYPES[f.split(".").pop()] || "application/octet-stream"}); fs.createReadStream(f).pipe(a) }); s.listen(0, "127.0.0.1", () => r(s)) })
async function open(port, i) {
  const profile = path.join(OUT, "profile-" + i); fs.rmSync(profile, {recursive: true, force: true})
  const b = await chromium.launchPersistentContext(profile, {executablePath: CHROME, headless: true, viewport: {width: 320, height: 240}, args: ["--mute-audio", "--no-first-run", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", ...(process.platform === "linux" ? ["--no-sandbox"] : [])]})
  const p = b.pages()[0] || await b.newPage(); p.wrong = []; p.on("pageerror", e => p.wrong.push(e.message)); p.on("console", m => m.text().includes("moments") && say("  " + p.film, m.text()))
  await p.goto(`http://127.0.0.1:${port}/cave/cave.html`); await p.waitForFunction("window.ready", null, {timeout: 180000}).catch(() => { throw Error("the page isn't ready: " + p.wrong.join(" | ")) }); if (PNG) await p.evaluate(() => { window.png = true }); return {b, p}
}
async function record(p, film) {
  const raw = path.join(OUT, film + ".raw"), t = Date.now(); p.film = film; const about = await p.evaluate(f => begin(f), film); if (typeof about === "string") throw Error(film + ": " + about)
  const list = [], file = QUICK ? 0 : fs.openSync(raw + ".part", "w")
  try { while (list.length < MOST) {
    if (stopped()) return false
    const m = await p.evaluate(q => next(q), QUICK); if (!m) break; if (typeof m === "string") throw Error(film + ": " + m); if (p.wrong.length) throw Error(film + ": " + p.wrong.join(" | "))
    if (m.png) { m.png.forEach((u, i) => fs.writeFileSync(path.join(OUT, `${film}.${String(list.length).padStart(5, "0")}.${i}.png`), Buffer.from(u.split(",")[1], "base64"))); delete m.png }
    m.pics = m.pics.map(d => { const b = zlib.deflateSync(Buffer.from(d, "base64"), {level: 3}); fs.writeSync(file, b); return b.length }); if (!list.length) m.about = about; list.push(m)
  } } finally { if (file) fs.closeSync(file) }
  if (!QUICK) fs.renameSync(raw + ".part", raw); fs.writeFileSync(path.join(OUT, film + ".json"), JSON.stringify(list)); say(film, list.length, "moments in", Math.round((Date.now() - t) / 1000), "s"); return true
}
;(async () => {
  if (!CHROME) throw Error("no Chrome found: set CHROME to its path"); fs.mkdirSync(OUT, {recursive: true}); const s = await serve(), first = await open(s.address().port, 0); let halt = false
  films = await first.p.evaluate(([only, stays]) => list(only, stays), [films.length ? films : null, STAYS]); const line = films.filter(f => !fs.existsSync(path.join(OUT, f + ".json")))
  say(`${line.length} of ${films.length} films to make, ${Math.min(WORKERS, line.length)} at once`)
  await Promise.all(Array.from({length: Math.min(WORKERS, line.length)}, async (_, i) => { const {b, p} = i ? await open(s.address().port, i) : first; try { for (let f; !halt && (f = line.shift());) if (!await record(p, f)) halt = true } catch (e) { halt = true; throw e } finally { await b.close(); fs.rmSync(path.join(OUT, "profile-" + i), {recursive: true, force: true, maxRetries: 5, retryDelay: 400}) } }))
  if (!line.length && !halt) await first.b.close().catch(() => {}); s.close(); if (halt) { say("STOPPED. The same command goes on; take the file STOP away first."); process.exit(3) }
})().catch(e => { console.error("FAILED:", e.message); process.exit(1) })
