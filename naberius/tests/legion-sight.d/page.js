// The PC's window in a real browser, on the real legion.py, with a pretend Go that shows a film. Pictures of it go to /out.
"use strict";
const {spawn} = require("child_process"), {chromium} = require("/opt/pw/node_modules/playwright-core"), lines = require("readline");
let bad = 0;
const want = (what, got, right) => { const ok = JSON.stringify(got) === JSON.stringify(right); if (!ok) bad++; console.log(ok ? `ok     ${what}` : `WRONG  ${what}\n       got ${JSON.stringify(got)}\n       not ${JSON.stringify(right)}`); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, seconds = 10) => { for (const end = Date.now() + seconds * 1000; Date.now() < end; await wait(30)) { const x = await f(); if (x) return x; } return f(); };
(async () => {
    const py = spawn("python3", ["-I", "/n/tests/legion-sight.d/world.py"], {stdio: ["pipe", "pipe", "inherit"], env: {...process.env, NABERIUS_LEGION_ALONE: "1"}}), said = [], wants = [];
    lines.createInterface(py.stdout).on("line", l => { const w = wants.shift(); if (w) w(JSON.parse(l)); });
    const ask = (...w) => new Promise(r => { wants.push(r); py.stdin.write(w.join(" ") + "\n"); });
    const browser = await chromium.launch({executablePath: "/usr/lib64/chromium-browser/headless_shell", args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"]});
    const open = async (shape = {}) => {
        const a = await ask("ask", JSON.stringify(shape)), p = await browser.newPage({viewport: {width: 1280, height: 720}}); p.wrong = [];
        p.on("pageerror", e => p.wrong.push(String(e))); p.on("console", m => { if (m.type() === "error") p.wrong.push(m.text()); });
        const at = `http://127.0.0.1:${a.port}/sight`; require("fs").writeFileSync("/tmp/open.html", `<body><script>location.replace("${at}#${a.page}")</script>`); await p.goto("file:///tmp/open.html"); await p.waitForURL(u => u.href.startsWith(at)); return p;
    };
    const look = (p, f) => p.evaluate(f), shot = (p, n) => p.screenshot({path: `/out/${n}.png`}), pressed = async n => (await until(async () => { const l = await ask("pressed"); said.push(...l); return said.length >= n; }, 4), said.splice(0));

    let p = await open({where: "desktop"}); await wait(120); await shot(p, "1-before");
    want("the picture opens", await until(() => look(p, () => open_ && wide === 1)), true); await wait(300); await shot(p, "2-open");
    want("the secret isn't in the address any more", p.url().includes("#"), false);
    want("the film moves", await look(p, async () => { const a = frame.timestamp; await new Promise(r => setTimeout(r, 1000)); return frame.timestamp - a > 700000; }), true);
    want("colours are right", await look(p, () => { const c = new OffscreenCanvas(1280, 720).getContext("2d"); c.drawImage(frame, 0, 0); const d = c.getImageData(100, 650, 1, 1).data; return [d[0] > 235, d[1] < 25, d[2] < 25]; }), [true, true, true]);
    await pressed(0); await ask("pressed"); said.length = 0;
    await p.mouse.move(640, 360); await p.mouse.down(); await p.mouse.move(960, 540); await p.mouse.up(); await p.keyboard.press("a"); await p.keyboard.press("Escape"); await look(p, () => { window.wheels = 0; addEventListener("wheel", () => ++wheels); }); await p.mouse.wheel(0, 100); await wait(300); if (!await look(p, () => wheels)) await look(p, () => { dispatchEvent(new WheelEvent("wheel", {deltaY: 100, cancelable: true})); });
    want("mouse, keys, wheel", (await pressed(9)).filter((l, i, all) => l !== all[i - 1]), ["17 080080008000", "17 090080008000", "17 0800bfffbfff", "17 0a00bfffbfff", "20 001e01", "20 001e00", "20 000101", "20 000100", "18 01000000ff88"]);
    await p.keyboard.down("w"); await look(p, () => { dispatchEvent(new Event("blur")); }); want("what is held is let go when the window is left", await pressed(2), ["20 001101", "20 001100"]); await p.keyboard.up("w");
    ask("hold", "2.6"); await wait(1900); want("thin: the tear begins to close", await look(p, () => wide < .6), true); await shot(p, "3-thin"); await until(() => look(p, () => wide === 1)); want("and opens again", await look(p, () => wide), 1);
    await ask("cut"); want("the line breaks: said", await until(() => look(p, () => !open_ && words.startsWith("The line broke."))), true); await shot(p, "4-broken");
    want("and it comes back by itself", await until(() => look(p, () => open_ && wide === 1), 12), true); await shot(p, "5-again");
    want("the command knows it as the same look", (await ask("state")).state, "on");
    await ask("close"); want("closed on the Go", await until(() => look(p, () => over && words)), "Your Go closed its screen."); await wait(700); await shot(p, "6-closed"); want("nothing went wrong in the page", p.wrong, []); await p.close();
    await ask("close", "again"); await wait(400);

    p = await open({where: "top", turn: 90, steer: ["touch", "text", "keys"]}); await until(() => look(p, () => open_ && wide === 1)); await wait(200); await shot(p, "7-turned"); await ask("pressed"); said.length = 0;
    await p.mouse.move(640, 360); await p.mouse.down(); await p.mouse.move(640, 180); await p.mouse.up(); await p.keyboard.type("h"); await look(p, () => { dispatchEvent(new KeyboardEvent("keydown", {key: "é", code: "Digit2", cancelable: true})); }); await p.keyboard.press("Enter"); await p.keyboard.press("Escape"); await p.mouse.click(100, 100); await p.mouse.click(640, 300, {button: "right"});
    want("the Thor: the mouse is a finger, letters are words, beside the picture is nothing", (await pressed(10)).filter((l, i, all) => l !== all[i - 1]), ["17 000080008000", "17 010040008000", "17 020040008000", "21 68", "21 c3a9", "21 0a", "20 009e01", "20 009e00", "20 009e01", "20 009e00"]);
    const g = i => look(p, `navigator.getGamepads = () => [{connected: true, mapping: "standard", axes: [0,0,0,0], buttons: Array.from({length: 17}, (_, n) => ({pressed: ${JSON.stringify(i)}.includes(n), value: 0}))}]`);
    await look(p, () => { document.hasFocus = () => true; }); await g([1]); await wait(100); await g([]); want("B goes back there", await pressed(2), ["20 009e01", "20 009e00"]);
    const gone = p.waitForEvent("close", {timeout: 5000}).then(() => true, () => false); await g([8, 9]); want("both menu buttons: over", await until(() => look(p, () => over).catch(() => true)), true); want("the window closes, or says that it can be closed", await gone || await look(p, () => history.length > 1 && words), await gone || "You can close this window now."); want("over for the PC, too", (await until(async () => { const s = await ask("state"); return s.state === "over" && s; })).why, "left");

    p = await open({where: "game"}); await until(() => look(p, () => open_ && wide === 1)); await ask("pressed"); said.length = 0; await look(p, () => { document.hasFocus = () => true; });
    await g([0, 12]); await wait(80); await g([]); want("the controller in a game", await pressed(2), ["16 00000801" + "0".repeat(20), "16 " + "0".repeat(28)]); await p.keyboard.down("Escape"); want("Esc held: over", await until(() => look(p, () => over).catch(() => true)), true);

    p = await browser.newPage(); const a = await ask("ask"); await p.goto(`http://127.0.0.1:${a.port}/sight#wrong`); want("a wrong secret", await until(() => look(p, () => over && words)), "This window is too old. Ask for the screen again.");
    py.stdin.end(); await browser.close(); console.log(bad ? `${bad} wrong` : "The PC's window holds."); process.exit(bad ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1); });
