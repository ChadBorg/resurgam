// shots.js out-folder name...: each moment as a PNG, dot for dot
const {chromium} = require("playwright-core"), http = require("http"), fs = require("fs")
const types = {html: "text/html", js: "text/javascript", css: "text/css", woff2: "font/woff2", png: "image/png", json: "application/json"};
(async () => {
  const [out, ...names] = process.argv.slice(2), s = http.createServer((q, a) => { const u = decodeURIComponent(q.url.split("?")[0]), f = u.startsWith("/cave/") ? u : "/app/ui" + u; if (!fs.existsSync(f)) { a.writeHead(404); return a.end() } a.writeHead(200, {"Content-Type": types[f.split(".").pop()] || "application/octet-stream"}); a.end(fs.readFileSync(f)) })
  await new Promise(r => s.listen(0, "127.0.0.1", r))
  const b = await chromium.launch({executablePath: "/usr/lib64/chromium-browser/headless_shell", args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--mute-audio"]}), p = await b.newPage()
  p.on("console", m => console.log(m.text())); p.on("pageerror", e => console.log("ERROR", e.message))
  await p.goto(`http://127.0.0.1:${s.address().port}/cave/cave.html`); await p.waitForFunction("window.ready", null, {timeout: 60000})
  for (const n of names) { const u = await p.evaluate(n => show(n), n); if (u.startsWith("ERROR")) { console.log(n, u); continue } fs.writeFileSync(`${out}/${n}.png`, Buffer.from(u.split(",")[1], "base64")) }
  fs.writeFileSync(`${out}/flock.json`, JSON.stringify(await p.evaluate(() => window.flock || []))); await b.close(); s.close()
})()
