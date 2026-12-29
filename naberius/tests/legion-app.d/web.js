// The line between page and shell in a real browser, with the small page of the tests: rules, names, pictures, films, copies, two screens, buttons.
"use strict";
module.exports = async t => {
    const {main, cave, want, until, wait, desk} = t;
    const on = (p, f, a) => p.evaluate(f, a);
    await on(main, () => Shell.ready);
    await on(cave, () => Shell.ready);
    want("two pages, two roles", (await on(main, () => Shell.screens().role)) + (await on(cave, () => Shell.screens().role)) === "maincave");
    want("they know each other", await until(() => on(main, () => Shell.screens().both && Shell.screens().other.w === 1240)));
    const hinge = await on(main, () => Shell.screens().hinge);
    want("the hinge", hinge.side === "bottom" && hinge.from === 340 && hinge.to === 1580, hinge);
    want("not linked", (await on(main, () => Shell.state().why)) === "unlinked");
    want("a wrong code gets words", (await on(main, () => Shell.link("ABCDEFGHJKMN"))).words.startsWith("That code isn't right"));
    want("linked", (await desk("link")).ok);
    want("online on both", await until(async () => (await on(main, () => Shell.state().online)) && on(cave, () => Shell.state().online)));

    // the clocks
    const off = async () => { const a = await on(main, () => [Date.now() + performance.now() % 1, Shell.clock(), performance.timeOrigin + performance.now()]), b = await on(cave, () => [0, Shell.clock(), performance.timeOrigin + performance.now()]); return Math.abs((b[1] - a[1]) - (b[2] - a[2])); };
    const d = await off();
    want(`one clock on both pages, ${d.toFixed(2)} ms apart`, d < 3);
    await on(cave, () => { window.told = []; Shell.onTell = (w, when) => told.push([w, Shell.clock() - when]); });
    want("tell", await on(main, () => Shell.tell({fly: "bat", begin: 1})));
    want("and it's heard soon", await until(() => on(cave, () => told.length === 1 && told[0][0].fly === "bat" && told[0][1] < 200)), await on(cave, () => told));
    want("too much isn't sent", !(await on(main, () => Shell.tell("x".repeat(300000)))));

    // sound: one way out for both pages, at the moment it was asked for
    const first = await on(main, () => Shell.sounds(["knock", "nothing"]));
    want("sounds are loaded, and what's missing is named", !first.ok && first.missing.join() === "nothing", first);
    const began = (await desk("began")).clock, when = await on(cave, () => { const at = Shell.clock() + 300; Shell.sound("knock", {at, pan: -1}); return at; });
    await wait(900);
    const heard = require("fs").readFileSync(require("path").join(t.out, "heard.wav")).subarray(44), knock = [];
    for (let i = 0; i + 4 <= heard.length; i += 4) if (Math.abs(heard.readInt16LE(i)) > 60) { knock.push(began + i / 4 / 48, heard.readInt16LE(i + 2)); break; }
    want(`heard ${(knock[0] - when).toFixed(2)} ms beside the moment, on the left only`, Math.abs(knock[0] - when) < 1 && knock[1] === 0, knock);
    want("on, and as loud as it was liked", await on(main, () => Shell.state().set.sound === true && Shell.state().set.volume === 0.7));
    await on(main, () => Shell.set({sound: false, volume: 0.25}));
    want("off, on both pages", await until(() => on(cave, () => Shell.state().set.sound === false && Shell.state().set.volume === 0.25)));
    await on(main, () => Shell.set({sound: true, volume: 0.7}));

    // "Share" in another app
    for (const p of [main, cave]) await on(p, () => { window.given = []; Shell.onShared = s => given.push(s); });
    await desk("share", {files: [{name: "a b.jpg", size: 5, ref: "pick/none"}, {name: "x.pdf", size: 7, ref: "pick/none"}]});
    want("both pages hear what another app gives", await until(async () => await on(main, () => given.length === 1) && await on(cave, () => given.length === 1)));
    const gift = await on(main, () => given[0]);
    want("with names, sizes and kinds, and no way to the file", gift.files.map(f => f.name + " " + f.kind).join() === "a b.jpg picture,x.pdf other" && gift.size === 12 && !JSON.stringify(gift).includes("pick/"), gift);
    want("they don't want to", (await on(cave, () => Shell.refuse(given[0].id))).ok && !(await on(main, () => Shell.give(given[0].id, "box:"))).ok);

    // the rules
    want("no markup out of text", await on(main, () => { try { document.body.innerHTML = "<b>x</b>"; return false; } catch (e) { return e instanceof TypeError; } }));
    want("no eval", await on(main, () => new Promise(r => setTimeout(() => { try { r((0, Function)("return 1")() !== 1); } catch (e) { r(true); } }))));
    want("no line past the rules", await on(main, () => typeof RTCPeerConnection === "undefined"));
    want("no network", await on(main, () => fetch("https://example.com/").then(() => false, () => true)));
    want("no strange frame", await on(main, async () => { const f = document.createElement("iframe"); f.src = "https://files.legion.local/text?w=go:/Documents/page.html"; document.body.append(f); await new Promise(r => setTimeout(r, 400)); try { return !f.contentDocument || !f.contentDocument.body.textContent; } catch (e) { return true; } finally { f.remove(); } }));
    want("no script from a device's file", await on(main, () => new Promise(r => { const s = document.createElement("script"); try { s.src = "https://files.legion.local/at?w=go:/Documents/page.html"; } catch (e) { return r(true); } s.onerror = () => r(true); s.onload = () => r(false); document.body.append(s); })));
    want("Shell can't be bent", await on(main, () => { try { Shell.call = 1; } catch (e) { /* strict */ } try { window.Shell = 1; } catch (e) { /* strict */ } return typeof Shell.call === "function"; }));

    // files
    const list = await until(async () => { const r = await on(main, () => Shell.call("GET", "/look/list?at=" + encodeURIComponent("go:/Documents"))); return r.status === 200 && r; });
    want("a list", list.items.some(i => i.name === "50% & more + ünï 🦇?#.txt"));
    want("a text with that name", (await on(main, async () => (await fetch(Shell.text("go:/Documents/50% & more + ünï 🦇?#.txt"))).text())) === "found me");
    want("html from a device is only text", (await on(main, async () => { const r = await fetch(Shell.text("go:/Documents/page.html")); return r.headers.get("content-type"); })).startsWith("text/plain"));
    const png = await on(main, async () => { const c = new OffscreenCanvas(3000, 2000), g = c.getContext("2d"); g.fillStyle = "#c01030"; g.fillRect(0, 0, 3000, 2000); return [...new Uint8Array(await (await c.convertToBlob()).arrayBuffer())]; });
    await t.world("write", {at: "go:/Pictures/red.png", hex: Buffer.from(png).toString("hex")});
    for (const [kind, most] of [["picture", 2560], ["small", 320]]) {
        const got = await on(main, ([kind]) => new Promise(r => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => { const c = document.createElement("canvas"); c.width = c.height = 1; const g = c.getContext("2d"); g.drawImage(i, 0, 0); r([i.naturalWidth, ...g.getImageData(0, 0, 1, 1).data]); }; i.onerror = () => r("error"); i.src = Shell[kind]("go:/Pictures/red.png", {time: 1, size: 2}); }), [kind]);
        want(kind + ": the size, and it can go into a canvas", got[0] === most && got[1] > 150 && got[2] < 60, got);
    }
    want("no picture of a text: error", await on(main, () => new Promise(r => { const i = new Image(); i.onload = () => r(false); i.onerror = () => r(true); i.src = Shell.small("go:/Documents/notes.txt"); })));

    // sound that is skipped through: a WAV of 60 s, 8 kHz
    const n = 480000, w = Buffer.alloc(44 + n); w.write("RIFF", 0); w.writeUInt32LE(36 + n, 4); w.write("WAVEfmt ", 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(8000, 24); w.writeUInt32LE(8000, 28); w.writeUInt16LE(1, 32); w.writeUInt16LE(8, 34); w.write("data", 36); w.writeUInt32LE(n, 40); w.fill(128, 44);
    await t.world("write", {at: "go:/Downloads/tone.wav", hex: w.toString("hex")});
    const sound = await on(main, () => new Promise(r => { const a = document.createElement("audio"); a.preload = "auto"; a.onerror = () => r("error " + a.error.code); a.onloadedmetadata = () => { a.currentTime = 50; }; a.onseeked = () => r([Math.round(a.duration), a.currentTime]); a.src = Shell.at("go:/Downloads/tone.wav", {time: 1, size: 1}); document.body.append(a); }));
    want("sound, skipped to 50 s", sound[0] === 60 && sound[1] === 50, sound);

    // copies: the same steps on both, counted from the first byte (before it nothing moves)
    for (const p of [main, cave]) await on(p, () => { window.steps = []; Shell.onCopy = (job, when) => steps.push([job.id, job.part, job.state, when, Shell.clock()]); });
    await t.world("bend", {how: {rate: 15000000}});
    const r = await on(main, () => Shell.copy("go:/Downloads/big.bin", "app:"));
    want("copy", r.status === 200 && r.copies.length === 1, r);
    want("done on both", await until(async () => (await on(main, () => steps.length && steps[steps.length - 1][2] === "done")) && on(cave, () => steps.length && steps[steps.length - 1][2] === "done"), 30));
    const [a, b] = [await on(main, () => steps), await on(cave, () => steps)];
    const middle = a.filter(x => x[1] > 0 && x[2] === "going"), rate = (middle.length - 1) / ((middle[middle.length - 1][3] - middle[0][3]) / 1000);
    const gaps = middle.slice(1).map((x, i) => x[3] - middle[i][3]).sort((x, y) => x - y);
    console.log(`      between two steps: ${gaps[gaps.length >> 1].toFixed(0)} ms, the longest ${gaps.slice(-3).map(x => x.toFixed(0)).join(", ")} ms`);
    want(`${rate.toFixed(1)} steps a second, the same on both`, rate >= 10 && JSON.stringify(a.map(x => x.slice(0, 4))) === JSON.stringify(b.map(x => x.slice(0, 4))));
    want("never backwards, 1 at the end", a.every((x, i) => !i || x[1] >= a[i - 1][1]) && a[a.length - 1][1] === 1);
    await t.world("bend", {how: {rate: 0}});
    want("opening what came", (await on(main, id => Shell.open(id), r.copies[0].id)).ok && (await desk("asked")).asked.some(x => x === "show big.bin 40000000"));

    // buttons go to the page with the work, and change with it
    for (const p of [main, cave]) await on(p, () => { window.pressed = []; Shell.onButton = b => pressed.push(b.name + (b.down ? b.again ? "+" : "v" : "^")); });
    await t.button("x");
    want("x on the page with the work", await until(async () => (await on(main, () => pressed.join(""))) === "xvx^") && (await on(cave, () => pressed.length)) === 0);
    await on(main, () => Shell.swap());
    await until(() => on(cave, () => Shell.screens().role === "main"));
    await t.button("down", 700);
    const held = await on(cave, () => pressed.join(" "));
    want("after the swap on the other, and held it repeats", /^downv (down\+ ?){3,}down\^$/.test(held), held);
    await on(main, () => Shell.swap());

    // the Go's screen behind the page: a hole on top, hands below (page/see.js)
    want("the page can't ask the PC for it by itself", (await on(main, () => Shell.call("POST", "/sight", {see: "go"}))).status === 400);
    want("asked for", (await on(main, () => Shell.see("go"))).ok);
    want("it's there, and the page on top is nothing but a hole", await until(() => on(main, () => Shell.sight().state === "on" && getComputedStyle(document.body).backgroundColor === "rgba(0, 0, 0, 0)" && getComputedStyle(document.getElementById("list")).visibility === "hidden")));
    want("the hands are below", await until(() => on(cave, () => document.querySelectorAll("#pad, #sight input").length === 2)));
    const spot = await on(cave, () => { const r = document.getElementById("pad").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    await cave.mouse.move(spot[0], spot[1]); await cave.mouse.down(); await cave.mouse.move(spot[0] + 40, spot[1] - 20, {steps: 8}); await cave.mouse.up();
    await cave.mouse.click(spot[0], spot[1]);
    await cave.fill("#sight input", "Grüße"); await cave.fill("#sight input", "Grün"); await cave.press("#sight input", "Enter");
    const pressed = await until(async () => { const p = (await t.world("pressed")).split("\n"); return p.includes("20 001c00") && p; });
    want("the pointer moves right and up", pressed && pressed.some(x => /^18 000000[0-7]/.test(x) && /f[0-9a-f]{3}$/.test(x)), pressed);
    want("a tap is a click", pressed && pressed.includes("18 020000000000") && pressed.includes("18 030000000000"));
    want("what is typed goes over, and what is taken back, too", pressed && pressed.join(" ").includes("21 4772c3bcc39f65 20 000e01 20 000e00 20 000e01 20 000e00 21 6e 20 001c01"), pressed);
    await on(cave, () => [...document.querySelectorAll("#sight button")].find(b => b.textContent === "close").click());
    want("closed: the page is whole again", await until(() => on(main, () => Shell.sight().state === "none" && !document.documentElement.classList.contains("hole"))));

    // a screen goes and comes back; a page is loaded anew
    await desk("screen", {side: "second", ...t.LOW, seen: false});
    want("the cave is taken away: alone", await until(() => on(main, () => Shell.screens().role === "only" && !Shell.screens().both && !Shell.tell("x"))));
    await desk("screen", {side: "second", ...t.LOW, seen: true});
    want("it comes back", await until(() => on(main, () => Shell.screens().role === "main" && Shell.screens().both)));
    await cave.reload();
    await on(cave, () => Shell.ready);
    want("a page loaded anew knows everything", await on(cave, () => Shell.copies().length > 0 && Shell.state().online && Shell.screens().role === "cave"));
    await on(cave, () => { Shell.onNews = null; });
    await on(main, () => Shell.copy("go:/Documents/notes.txt", "box:"));
    await wait(1500);
    want("what comes while nobody listens waits", await on(cave, () => new Promise(r => { Shell.onNews = n => r(n.now > 0); setTimeout(() => r(false), 300); })));

    await on(main, () => { localStorage.setItem("x", "1"); });
    want("unlink", (await on(main, () => Shell.unlink())).ok && await until(() => on(cave, () => !Shell.state().linked)) && await on(main, () => localStorage.length === 0));
};
