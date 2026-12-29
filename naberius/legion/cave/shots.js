// shots.js out-folder film...: each moment of it as a PNG, dot for dot
const {chromium} = require("playwright-core"), http = require("http"), fs = require("fs")
const types = {html: "text/html", js: "text/javascript", css: "text/css", woff2: "font/woff2", png: "image/png", json: "application/json"};
(async () => {
  const [out, ...films] = process.argv.slice(2), s = http.createServer((q, a) => { const u = decodeURIComponent(q.url.split("?")[0]), f = u.startsWith("/cave/") ? u : "/app/ui" + u; if (!fs.existsSync(f)) { a.writeHead(404); return a.end() } a.writeHead(200, {"Content-Type": types[f.split(".").pop()] || "application/octet-stream"}); a.end(fs.readFileSync(f)) })
  await new Promise(r => s.listen(0, "127.0.0.1", r))
  const b = await chromium.launch({executablePath: "/usr/lib64/chromium-browser/headless_shell", args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--mute-audio"]})
  let bad = 0; const quick = !!process.env.QUICK          // only what is known about each moment, the pictures are there
  const line = [...films], worker = async () => { for (let film; film = line.shift();) {          // three at a time, and every picture goes to the disk at once
    const p = await b.newPage(); p.on("console", m => console.log(film, m.text())); p.on("pageerror", e => { bad = 1; console.log("ERROR", e.message) })
    await p.goto(`http://127.0.0.1:${s.address().port}/cave/cave.html`); await p.waitForFunction("window.ready", null, {timeout: 60000}).catch(() => process.exit(1))
    const said = await p.evaluate(f => begin(f), film); if (said) { bad = 1; console.log(film, said); await p.close(); continue }
    const list = []; for (;;) { const m = await p.evaluate(q => next(q), quick); if (!m) break; if (typeof m === "string") { bad = 1; console.log(film, m); break } if (m.skip) continue; m.pics.forEach((u, i) => fs.writeFileSync(`${out}/${film}.${String(list.length).padStart(5, "0")}.${i}.png`, Buffer.from(u.split(",")[1], "base64"))); delete m.pics; list.push(m) }
    fs.writeFileSync(`${out}/${film}.json`, JSON.stringify(list)); console.log(film, list.length, "pictures"); await p.close()
  } }
  await Promise.all([worker(), worker(), worker()]); await b.close(); s.close(); process.exit(bad)
})()
