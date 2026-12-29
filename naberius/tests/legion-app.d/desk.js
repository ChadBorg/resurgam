// The app's page in Chromium with the real shell (Desk.java) and the real legion.py, both screens as on the Thor. Runs in the container.
//   desk.js SCRIPT [words]   SCRIPT gets {main, cave, world, button, open, shot, out, words, until, want, desk}. Page folder: $PAGE
"use strict";
const {spawn, execFileSync} = require("child_process"), fs = require("fs"), path = require("path"), https = require("https"), {chromium} = require("/opt/pw/node_modules/playwright-core");
const SCALE = 2.306, TOP = {w: 1920, h: 1080}, LOW = {w: 1240, h: 1080};
let bad = 0;
const want = (what, ok, more) => { if (!ok) bad++; console.log((ok ? "ok    " : "WRONG ") + what + (ok || more === undefined ? "" : "\n        " + (typeof more === "string" ? more : JSON.stringify(more)))); return ok; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (what, seconds = 10) => { for (const end = Date.now() + seconds * 1000; Date.now() < end; await wait(25)) { const got = await what(); if (got) return got; } return what(); };

(async () => {
    const android = fs.readdirSync("/parts").find(f => /^android-all-13-.*\.jar$/.test(f)), page = process.env.PAGE || "/app/ui", out = process.env.OUT || "/work/out";
    fs.mkdirSync(out, {recursive: true});
    const own = fs.mkdtempSync("/work/desk-");              // each run its own: several may follow each other in one container
    execFileSync("keytool", ["-genkeypair", "-keystore", own + "/desk.p12", "-storetype", "PKCS12", "-storepass", "legion", "-alias", "desk", "-keyalg", "EC", "-dname", "CN=legion.local", "-validity", "30"], {stdio: "ignore"});
    const java = spawn("java", ["-cp", `/work/classes:/parts/${android}`, "org.resurgam.legion.Desk", "/app", page, own + "/fake", own + "/desk.p12", "python3", "-I", "/tests/world.py", "/nab/tools/legion.py", own + "/world"], {stdio: ["pipe", "pipe", "inherit"], env: {...process.env, HEARD: path.join(out, "heard.wav")}});
    const port = await new Promise((r, no) => { java.stdout.once("data", d => r(JSON.parse(d).port)); java.once("exit", () => no(new Error("the desk didn't start"))); });
    const desk = (what, more) => new Promise((r, no) => {
        const q = https.request({host: "127.0.0.1", port, path: "/desk/" + what, method: "POST", headers: {Host: "legion.local"}, rejectUnauthorized: false}, a => { let s = ""; a.on("data", d => s += d); a.on("end", () => { const g = JSON.parse(s); g.wrong ? no(new Error(g.wrong)) : r(what === "world" ? g.got : g); }); });
        q.on("error", no);
        q.end(JSON.stringify(more || {}));
    });
    const browser = await chromium.launch({executablePath: "/usr/lib64/chromium-browser/headless_shell", args: ["--no-sandbox", "--ignore-certificate-errors", `--host-resolver-rules=MAP legion.local:443 127.0.0.1:${port}, MAP files.legion.local:443 127.0.0.1:${port}, MAP * ~NOTFOUND`,
        "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--mute-audio", "--autoplay-policy=no-user-gesture-required"]});
    const t = {want, wait, until, desk, browser, out, words: process.argv.slice(3), errors: [], TOP, LOW, SCALE};
    t.world = (what, more) => desk("world", {do: what, ...more});
    t.button = async (name, ms = 30) => { await desk("button", {name, down: true}); await wait(ms); await desk("button", {name, down: false}); await wait(20); };
    t.open = async (side, size = side === "second" ? LOW : TOP) => {
        const context = t[side + "Context"] = t.context || (t.context = await browser.newContext({ignoreHTTPSErrors: true, viewport: null, deviceScaleFactor: undefined}));
        const p = await context.newPage(), c = await context.newCDPSession(p);
        await c.send("Emulation.setDeviceMetricsOverride", {width: Math.round(size.w / SCALE), height: Math.round(size.h / SCALE), deviceScaleFactor: SCALE, mobile: false});
        await c.send("Emulation.setTouchEmulationEnabled", {enabled: true});
        p.cdp = c;
        p.on("console", m => { if (m.type() === "error" || process.env.LOUD) console.log(`    ${side}: ${m.text()}`); if (m.type() === "error") t.errors.push(m.text()); });
        p.on("pageerror", e => { t.errors.push(e.message); console.log(`    ${side}: ${e.stack}`); });
        await desk("screen", {side, ...size, density: SCALE, seen: true});
        await p.goto(`https://legion.local/?side=${side}`);
        return p;
    };
    // the whole screen as the Thor shows it, in its real pixels
    t.shot = async (p, name) => { const at = path.join(out, name + ".png"); const {data} = await p.cdp.send("Page.captureScreenshot", {format: "png"}); fs.writeFileSync(at, Buffer.from(data, "base64")); return at; };
    try {
        t.main = await t.open("first");
        t.cave = await t.open("second");
        await require(path.resolve(process.argv[2]))(t);
    } catch (e) {
        bad++;
        console.log("WRONG " + e.stack);
    }
    await browser.close();
    java.stdin.end();
    await Promise.race([new Promise(r => java.once("exit", r)), wait(8000)]);
    java.kill();
    console.log(bad ? `WRONG: ${bad}` : "The page beside the shell: all checks passed.");
    process.exit(bad ? 1 : 0);
})();
