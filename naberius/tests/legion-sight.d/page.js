// The PC's window in a real browser, on the real legion.py, with a pretend Go that shows a film. Pictures of it go to /out.
"use strict";
const {spawn} = require("child_process"), {chromium} = require("/opt/pw/node_modules/playwright-core"), lines = require("readline");
let bad = 0;
const want = (what, got, right) => { const ok = JSON.stringify(got) === JSON.stringify(right); if (!ok) bad++; console.log(ok ? `ok     ${what}` : `WRONG  ${what}\n       got ${JSON.stringify(got)}\n       not ${JSON.stringify(right)}`); };
// The pictures are only for looking at. On a busy computer this browser sometimes gives none, and nothing is judged by them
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
    const look = (p, f) => p.evaluate(f), shot = (p, n) => p.screenshot({path: `/out/${n}.png`, timeout: 20000}).catch(e => console.log(`-      no picture ${n}: ${String(e).split("\n")[0]}`)), pressed = async n => (await until(async () => { const l = await ask("pressed"); said.push(...l); return said.length >= n; }, 4), said.splice(0));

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

    // the Go's Game Mode and its desktop: a sign at the upper edge, or F12 held. What would close is asked first
    const quiet = () => ask("pressed"), over = f => look(p, f), changing = to => until(() => over(`!open_ && words === "Your Go is changing to ${to} ..."`), 5), there = where => until(() => over(`open_ && wide === 1 && shape.where === "${where}"`), 15), f12 = async ms => { await p.keyboard.down("F12"); await wait(ms); await p.keyboard.up("F12"); };
    await ask("place"); await ask("ways", JSON.stringify({takes: 2})); p = await open({where: "desktop"}); await there("desktop"); await quiet(); said.length = 0; await p.mouse.move(640, 300); await wait(200); want("no sign as long as the mouse isn't up there", await over(() => tab), null);
    await p.mouse.move(700, 1); await wait(150); await p.mouse.move(700, 60); await wait(900); want("only on the way to the browser's tabs: no sign", await over(() => tab), null); await p.mouse.move(700, 1); want("at the upper edge it comes, with the word for where it leads", await until(() => over(() => tab?.w > 40 && LEADS[leads()])), "To Game Mode"); await p.mouse.move(640, 8); await wait(150); await shot(p, "8-sign"); await wait(1500); want("it stays as long as the mouse is on it", await over(() => !!tab), true); await p.mouse.move(640, 400); want("and goes again", await until(() => over(() => !tab), 9), true); await quiet(); said.length = 0;
    await p.mouse.move(640, 1); await until(() => over(() => tab?.w > 40)); await quiet(); said.length = 0; await p.mouse.move(640, 8); await p.mouse.down(); await p.mouse.up(); want("one press: it says so", await until(() => over(() => state === "changes" && said || !open_ && words), 3), "Your Go is changing to Game Mode ..."); want("nobody pressed anything on the desktop there", (await ask("pressed")).filter(l => /^17 (09|0a)/.test(l)), []);
    want("no broken line, but the same sentence", await changing("Game Mode"), true); await shot(p, "9-between"); want("Game Mode comes by itself", await there("game"), true); want("asked once", await ask("ways", JSON.stringify({takes: 1})), "switch-to-game-mode"); await quiet(); said.length = 0;
    await look(p, () => { hint = now() - 6000; }); await wait(200); await shot(p, "10-hint");
    await f12(80); want("F12 only tapped is an F12 over there", await pressed(2), ["20 005801", "20 005800"]); await wait(300); want("and changes nothing", await ask("ways"), "");
    await ask("game", "620"); await f12(900); want("held: a game runs, so it asks", await until(() => over(() => asks), 5), "A game is still running on your Go. It closes when you switch, and what isn't saved is gone."); await wait(500); await shot(p, "11-asks"); await quiet(); said.length = 0;
    await p.keyboard.press("w"); await p.mouse.move(300, 300); await p.mouse.wheel(0, 100); await p.keyboard.press("Escape"); want("Esc: it stays, and nothing of that went over", [await over(() => asks), await over(() => open_ && !over), await ask("ways"), (await ask("pressed")).filter(l => !l.startsWith("16"))], ["", true, "", []]);
    await f12(900); await until(() => over(() => asks), 5); want("Enter at once is still from before: it goes on asking", await over(() => { asked = now(); dispatchEvent(new KeyboardEvent("keydown", {code: "Enter", key: "Enter", cancelable: true})); return !!asks; }), true); await wait(600); const at = await over(() => ({x: (yes.x + yes.w / 2) / devicePixelRatio, y: (yes.y + yes.h / 2) / devicePixelRatio})); await p.mouse.move(at.x, at.y); await wait(200); await shot(p, "12-switch"); await p.mouse.down(); await p.mouse.up(); await ask("game");
    want("Switch: the desktop", [await changing("the desktop"), await there("desktop"), await ask("ways", JSON.stringify({how: "refuses"}))], [true, true, "switch-to-desktop-mode"]);
    await f12(900); want("it can't: said, and what to do", await until(() => over(() => state === "stays" && said), 5), "Your Go couldn't change to Game Mode. Try it there: the icon on the desktop does the same."); await wait(200); await shot(p, "13-cannot"); want("not for ever", await until(() => over(() => !state), 14), true);
    await ask("place", '{"deaf": true}'); await wait(300); await f12(900); want("no answer: that is said as well", await until(() => over(() => state === "stays" && said), 14), "Your Go didn't answer that. Press it once more."); want("nothing went wrong in the page", p.wrong, []); await look(p, () => leave("")); await wait(900);
    await ask("place"); await ask("ways", JSON.stringify({how: "old"})); p = await open({where: "desktop"}); await there("desktop"); await quiet(); said.length = 0; await p.mouse.move(640, 1); await wait(900); await f12(900); await wait(300); want("a Go that can't: no sign, and F12 is only an F12", [await over(() => [leads(), tab, asks, state]), (await ask("pressed")).filter(l => l.startsWith("20"))], [["", null, "", ""], ["20 005801", "20 005800"]]); await look(p, () => leave("")); await wait(900); await ask("ways");

    p = await browser.newPage(); const a = await ask("ask"); await p.goto(`http://127.0.0.1:${a.port}/sight#wrong`); want("a wrong secret", await until(() => look(p, () => over && words)), "This window is too old. Ask for the screen again.");
    py.stdin.end(); await browser.close(); console.log(bad ? `${bad} wrong` : "The PC's window holds."); process.exit(bad ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1); });
