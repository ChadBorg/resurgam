// The page "Fire in the sticks" with the real shell and a folder in place of the lamps: each line does what it says, in the numbers that are written, the two small sticks show the same, and nothing of it is there without rings.
"use strict";
const fs = require("fs");
module.exports = async t => {
    const {want, wait, until, desk, button} = t, m = t.main, on = (f, a) => m.evaluate(f, a), set = () => on(() => Shell.state().set.fire), is = (k, v) => until(async () => (await set())[k] === v, 4), at = i => on(i => { main.list.go(i); main.sided(); }, i);
    const rows = () => on(() => [...document.querySelectorAll("#list .row, .list .row")].map(r => r.textContent)), title = () => on(() => document.getElementById("head").textContent), settings = async () => { await on(() => { while (main.back()); main.open(main.settingsPage()); }); await wait(150); };
    // The names are spells: with the stick one reads the line first, and then a press counts (that an earlier one doesn't, spell.mjs looks at)
    const press = async b => { await until(() => on(() => main.list.rows.get(main.list.i)?.word?.told !== false), 4); await button(b); };
    await desk("link"); await wait(1500);
    await settings(); want("without rings there's no line about them", !(await rows()).some(r => /sticks/i.test(r)) && await on(() => main.page.count() > 5), await rows());

    // caught just while a line is being written the file is empty: then it still shows what it showed before
    const seen = {}, {at: dir} = await desk("lamps"), read = side => { const w = fs.readFileSync(`${dir}/sn3112${side}/led/brightness`, "utf8").trim().split(/[-:]/).map(Number); return w.length === 5 ? seen[side] = w.slice(1, 4) : seen[side] || null; }, theirs = side => { const c = read(side); return !!c && Math.abs(c[0] - 41) < 2 && Math.abs(c[1] - 11) < 2; };
    want("rings are there: a line", await until(async () => { await settings(); return (await rows()).some(r => /Fire in the sticks/.test(r)); }, 5), await rows());
    want("and his fire burns in them", await until(() => { const c = read("l"); return c && c[0] > c[1] && c[1] >= c[2] && c[0] > 12 && !theirs("l"); }, 4), [read("l"), read("r")]);
    want("nobody asks anything about another app", !await on(() => !!main.layers.asking));
    const line = await on(() => { for (let i = 0; i < main.page.count(); i++) if (/Fire in the sticks/.test((main.list.rows.get(i) || {}).textContent)) return i; return -1; }); await at(line); await press("a"); await wait(300);
    want("a press opens its page", /Settings.*Fire in the sticks/.test(await title()), await title()); want("with six lines", (await on(() => main.page.count())) === 6, await rows());
    want("two small sticks beside it", await on(() => !!main.pair.isConnected && main.pair.width === 96));
    // what is drawn is what was written. The flame never stands still, so one can't ask for what was told and for what is written and compare the two: between the questions it has moved on, on a busy computer every time.
    // So every number that is found in the files has to come to the page, sooner or later. From the first one told on, for what was there before nobody has listened
    await on(() => { const f = Shell.onRings; window.told = {l: [], r: []}; Shell.onRings = r => { for (const k in window.told) window.told[k].push(r[k].join()); return f(r); }; });
    const hears = await until(() => on(() => window.told.l.length > 0), 6), found = {l: new Set(), r: new Set()}; await until(() => { for (const k in found) found[k].add(String(read(k))); return found.l.size > 7 && found.r.size > 7; }, 4);
    const missing = () => on(f => Object.keys(f).flatMap(k => f[k].filter(c => !window.told[k].includes(c)).map(c => `${k} ${c}`)), {l: [...found.l], r: [...found.r]}); await until(async () => !(await missing()).length, 6);
    want("they're told the very numbers that were written", hears && found.l.size > 2 && found.r.size > 2 && !(await missing()).length, {hears, found: [found.l.size, found.r.size], missing: await missing()});
    want("and show them, as light", await on(() => { const g = main.pair.getContext("2d"), p = (x, y) => [...g.getImageData(x, y, 1, 1).data], a = p(14 + 7, 17), b = p(81 - 7, 44); return a[0] > 60 && b[0] > 60 && a[0] > a[1] && a[1] >= a[2]; }));

    // each line, with the buttons
    await press("a"); want("off: the owner's own colour, within a second", await until(() => theirs("l") && theirs("r"), 1.6), [read("l"), read("r")]); want("kept", await is("on", false)); want("and the page says so", await until(async () => /off/.test((await rows())[0]), 4), (await rows())[0]); const says = () => on(() => document.querySelector("#side p").textContent); want("and beside it, whose colour that is now", /^Now the rings show the colour from the Thor's own menu/.test(await says()), await says());
    await press("a"); want("on: his fire again", await until(() => !theirs("l") && read("l")[0] > 45, 3), read("l"));
    await button("down"); const was = await until(() => read("l")[0] > 50 && read("l"), 4); for (let i = 0; i < 3; i++) await press("a"); want("three presses brighter: 8", await is("bright", 8), (await set()).bright); want("and it is", await until(() => read("l")[0] > 1.3 * was[0], 3), [was, read("l")]);
    await press("x"); want("X is one back: 7", await is("bright", 7), (await set()).bright); await on(() => Shell.set({fire: {bright: 5}}));
    await button("down"); for (let i = 0; i < 3; i++) await press("a"); want("a fire of its own: blue", await is("hue", "blue") && await until(() => read("l")[2] > read("l")[0], 3), [await set(), read("l")]); await press("a"); await press("a"); want("round once: by itself again", await is("hue", "auto"), (await set()).hue);
    await button("down"); await press("a"); want("how strongly: 4", await is("wild", 4), (await set()).wild); await button("down"); await press("a"); want("how quickly: the last one, then round to the first", await is("quick", 3), (await set()).quick); await press("a"); want("the first", await is("quick", 1), (await set()).quick); await press("a");
    await button("down"); await press("a"); want("what it answers to: eight lines", await until(async () => await on(() => main.page.count()) === 8, 4), await rows()); want("and where one is", /Settings.*Fire in the sticks.*What it answers to/.test(await title()), await title());
    const all = ["candles", "rest", "menu", "him", "files", "warns", "looks", "game"];
    const next = async () => { const i = await on(() => main.list.i); await button("down"); await until(() => on(i => main.list.i !== i, i), 4); };          // on a busy computer the light may still stand on the old line, and a press would only show the new one's word
    for (let i = 0; i < 8; i++) { await press("a"); let now; if (!await until(async () => (now = (await set()).to).length === 7 && !now.includes(all[i]), 2)) want(`line ${i + 1} switches ${all[i]} off, and only that`, false, now); await press("a"); await until(async () => (await set()).to.length === 8, 2); if (i < 7) await next(); } want("each of them switches one thing off and on again", (await set()).to.length === 8, (await set()).to);
    // Down and A in one go, 50 ms apart, as somebody does who knows the way: the line one has gone to switches, whether its word can be read yet or not. Every other pace: presses.mjs
    const lost = []; for (const k of all) { await wait(450); await button("down"); await button("a"); if (!await until(async () => { const {to} = await set(); return to.length === 7 && !to.includes(k); }, 2)) lost.push(k); if ((await set()).to.length === 8) continue; await button("a"); await until(async () => (await set()).to.length === 8, 2); } want("down and A in one go: no press is lost", !lost.length && (await set()).to.length === 8, [lost, (await set()).to]);
    await button("b"); await wait(200); want("back: the line one came from", (await on(() => main.list.i)) === 5 && (await on(() => main.page.count())) === 6); await button("b"); await wait(200); want("and once more: in the settings, on its line", (await on(() => main.list.i)) === line && /Settings/.test(await title()), [await on(() => main.list.i), line]);
    want("nobody looks any more: nothing is told", await until(() => on(() => Shell.onRings === null), 4));

    // with a finger
    await press("a"); await wait(300); const box = await on(() => { const r = main.list.rows.get(0).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }), touch = async (x, y) => { await m.cdp.send("Input.dispatchTouchEvent", {type: "touchStart", touchPoints: [{x, y}]}); await wait(40); await m.cdp.send("Input.dispatchTouchEvent", {type: "touchEnd", touchPoints: []}); };
    await at(2); await touch(...box); want("a finger on the first line switches it off", await until(async () => (await set()).on === false, 2), await set()); await touch(...box); want("and on", await until(async () => (await set()).on, 2));

    // what the page tells the fire: only what the screen shows in the same moment
    // Shell can't be bent, so somebody listens on the line behind it
    await on(() => { const post = MessagePort.prototype.postMessage; window.flares = []; MessagePort.prototype.postMessage = function (m, ...more) { try { const w = JSON.parse(m); if (w.do === "flare") window.flares.push([w.with.what, w.with.way || w.with.of || ""].join(" ").trim()); } catch (e) { /* not ours */ } return post.call(this, m, ...more); }; }); const said = async () => { const a = await on(() => window.flares.splice(0)); return a.join(", "); };
    const heard = async right => { let all = ""; await until(async () => { all = [all, await said()].filter(Boolean).join(", "); return all === right; }, 3); return all; }, none = async () => { await wait(500); return said(); };
    await at(0); await wait(300); await said(); await button("down"); const down = await heard("move down"); want("one step down", down === "move down", down); await button("up"); const up = await heard("move up"); want("and up again", up === "move up", up);
    const place = () => on(() => main.list.i); await button("right"); const beside = await none(); want("to the right there's nothing, so nothing moves and nothing flares", await place() === 0 && beside === "", [await place(), beside]);
    await button("up"); const round = await heard("move up"); want("from the first line up one gets to the last: that's a step as well", await place() === 5 && round === "move up", [await place(), round]);
    await on(() => main.say("It didn't work.", true)); const failed = await heard("fails"); want("something fails", failed === "fails", failed); await on(() => main.say("Done.")); const works = await none(); want("something works: no flare", works === "", works);

    // on every shape of screen no word of it is cut, and the lines are all to be seen
    for (const [name, size] of Object.entries({top: {w: 1920, h: 1080}, low: {w: 1240, h: 1080}})) { await m.cdp.send("Emulation.setDeviceMetricsOverride", {width: Math.round(size.w / t.SCALE), height: Math.round(size.h / t.SCALE), deviceScaleFactor: t.SCALE, mobile: false}); await wait(500);
        for (const [what, open] of [["the page", 0], ["what it answers to", 1]]) { await on(() => { main.open(main.settingsPage()); main.open(main.firePage()); }); if (open) { await wait(150); await at(5); await press("a"); } await wait(400);
            const r = await on(() => ({n: main.page.count(), rows: [...main.list.rows.values()].map(r => { const b = r.getBoundingClientRect(); return {ok: b.top > -1 && b.bottom < innerHeight + 1 && [...r.querySelectorAll("*")].every(e => e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).overflowX === "visible"), words: r.textContent}; }), side: (() => { const s = document.getElementById("side"); return !s || !s.offsetWidth || s.scrollHeight <= s.clientHeight + 1; })()}));
            want(`${name}, ${what}: every line whole, without scrolling`, r.rows.length === r.n && r.rows.every(x => x.ok), r); want(`${name}, ${what}: the words beside it have room`, r.side); if (t.words.includes("pictures")) await t.shot(m, `sticks-${name}-${open}`); } }
    await m.cdp.send("Emulation.setDeviceMetricsOverride", {width: Math.round(1920 / t.SCALE), height: Math.round(1080 / t.SCALE), deviceScaleFactor: t.SCALE, mobile: false});
    want("nothing went wrong on the pages", !t.errors.length, t.errors.join("\n"));
};
