// "See its screen" as the owner presses it: the real page, the real shell, the real legion.py and a pretend eye on the Go. Both screens.
"use strict";
module.exports = async t => {
    const {want, until, wait} = t, m = t.main, words = () => m.evaluate(() => document.getElementById("top")?.innerText || ""), state = () => m.evaluate(() => Shell.sight().state), low = (f, with_) => t.cave.evaluate(f, with_);
    const pressed = async () => JSON.stringify(await t.world("pressed"));
    await t.desk("link");
    want("linked, and the first thing under the PC's name is its screen", await until(async () => /See its screen/.test(await words()), 15));
    want("the candle stands at the first folder, not on the button", await m.evaluate(() => !main.page.items[main.list.i].run));
    await m.evaluate(() => main.device("go"));
    want("the same on the Go's page", await until(() => m.evaluate(() => main.page.head === "go" && main.page.items[0]?.name === "See its screen"), 10));
    want("and in the row of buttons", await m.evaluate(() => [...document.querySelectorAll("#foot .hint")].some(h => h.querySelector('.key[data-b="r3"]') && /See its screen$/.test(h.textContent))), await words());
    await t.button("r3");
    want("one press: the Go's screen is there", await until(async () => await state() === "on", 12), await m.evaluate(() => Shell.sight()));
    want("the wall is gone, so the picture behind it is to be seen", await until(() => m.evaluate(() => getComputedStyle(document.getElementById("page")).visibility === "hidden" && getComputedStyle(document.documentElement).backgroundColor === "rgba(0, 0, 0, 0)" && getComputedStyle(document.body).backgroundColor === "rgba(0, 0, 0, 0)"), 3));
    want("the lower screen has hands", await until(() => low(() => /Your Go/.test(document.body.innerText) && /Close/.test(document.body.innerText)), 3));
    await t.shot(t.cave, "hands");
    const box = await low(() => { const r = document.querySelector(".pad_").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }), touch = (type, x, y) => t.cave.cdp.send("Input.dispatchTouchEvent", {type, touchPoints: type === "touchEnd" ? [] : [{x, y}]});
    await touch("touchStart", ...box); await wait(40); await touch("touchEnd");
    want("a tap on the pad is a click over there", await until(async () => /18 020000000000.*18 030000000000/.test(await pressed()), 4), await pressed());
    await touch("touchStart", ...box); for (let i = 1; i < 9; i++) { await touch("touchMove", box[0] + 9 * i, box[1] + 4 * i); await wait(16); } await touch("touchEnd");
    want("a finger moves the pointer", await until(async () => /18 0000/.test(await pressed()), 4), await pressed());
    await t.cave.locator(".hands input").focus(); await t.cave.keyboard.type("Hi"); await t.cave.keyboard.press("Backspace"); await t.cave.keyboard.press("Enter");
    want("what is typed goes over, and what is taken back, too", await until(async () => { const p = await pressed(); return /21 48/.test(p) && /21 69/.test(p) && /20 000e01/.test(p) && /20 001c01/.test(p); }, 4), await pressed());
    const fields = p => p.evaluate(() => { const f = [...document.querySelectorAll("input, textarea")]; return f.length > 0 && f.every(e => /\/search(\/|((\w*\.\w+)?$))/.test(e.form ? new URL(e.form.action).pathname : "")); });
    want("Google isn't asked what kind of field it is: it looks like a search", await fields(t.cave));
    const after = async f => { const was = (await pressed()).length; await f(); await wait(400); return (await pressed()).slice(was - 2); }, input = v => t.cave.evaluate(v => { const i = document.querySelector(".hands input"); i.value = v; i.dispatchEvent(new Event("input")); }, v);
    await input("ab\u{1F600}"); const back = await after(() => input("ab"));
    want("an emoji taken back is one letter", (back.match(/20 000e01/g) || []).length === 1, back);
    await input("\u{1F600}"); const other = await after(() => input("\u{1F601}"));
    want("one changed for another arrives whole", /21 f09f9881/.test(other), other);
    const wheel = await after(async () => { const two = (type, x) => t.cave.cdp.send("Input.dispatchTouchEvent", {type, touchPoints: type === "touchEnd" ? [] : [{x, y: box[1], id: 1}, {x: x + 40, y: box[1] + 20, id: 2}]}); await two("touchStart", box[0]); for (let i = 1; i < 6; i++) { await two("touchMove", box[0] + 8 * i); await wait(16); } await two("touchEnd"); });
    want("two fingers to the right: what is seen goes along, so the wheel turns left", /18 0100ff/.test(wheel) && !/18 010000[0-9a-f][1-9a-f]/.test(wheel), wheel);
    want("the numbers are to be read whole", await until(() => low(() => { const e = document.querySelector(".hands .bar span"); return /\d ms$/.test(e.textContent) && e.scrollWidth <= e.clientWidth; }), 4), await low(() => { const e = document.querySelector(".hands .bar span"); return [e.textContent, e.scrollWidth, e.clientWidth]; }));
    await t.cave.locator(".hands button", {hasText: "Close"}).click();
    want("Close: the wall is back", await until(async () => await state() === "none" && await m.evaluate(() => getComputedStyle(document.getElementById("page")).visibility === "visible" && !document.getElementById("page").style.clipPath && !document.documentElement.classList.contains("hole")), 4));
    want("and the hands are gone", await until(() => low(() => !document.querySelector(".hands")), 3));
    await t.world("off", {who: "go"});
    await m.evaluate(() => main.see("go"));
    want("the Go is off: it says so, and nothing hangs", await until(async () => /off|sleep/i.test(await m.evaluate(() => document.getElementById("says").innerText)) && !await m.evaluate(() => !!main.waits), 15), await m.evaluate(() => document.getElementById("says").innerText));
    await t.world("on", {who: "go"});

    await t.button("r3"); await t.button("b");
    want("R3 and Back right away: nothing comes, and nothing is asked", await until(async () => await state() === "none", 4) && !await until(async () => /Close Legion/.test(await words()) || await state() === "on", 1.5), await words());
    await m.evaluate(() => { main.search(); }); want("the same where one writes on the upper page", await until(() => fields(m), 3));
    const bare = () => m.evaluate(() => { const f = document.querySelector(".card input, .card textarea"), r = f.getBoundingClientRect(); return [[.02, .5], [.5, .1], [.5, .5], [.5, .9], [.98, .5]].filter(([x, y]) => document.elementFromPoint(r.x + r.width * x, r.y + r.height * y) !== f); });
    want("what one writes is to be seen: nothing lies over the field", (await bare()).length === 0, await bare()); await t.button("b");
    await m.evaluate(() => { main.layers.ask("Ask", {long: true, speak: true}); }); await until(() => m.evaluate(() => !!document.querySelector(".card textarea")), 3); want("nor over the large one", (await bare()).length === 0, await bare()); await t.button("b");
    const long = await m.evaluate(() => { const d = main.nothing.cloneNode(false), p = document.createElement("p"); d.hidden = false; d.style.cssText = "right:auto;width:420px"; p.textContent = "The settings of the mother box were damaged, so it shows its files to nobody for now. Open Legion on the PC, it tells you there what to do."; d.append(p); main.top.append(d); const r = document.createRange(); r.selectNodeContents(p); const w = r.getBoundingClientRect(), box = p.getBoundingClientRect(); d.remove(); return [w.top - box.top, box.bottom - w.bottom].map(Math.round); });
    want("a long reason why there is nothing to see stays in its place, also on a narrow page", long.every(n => n > -3), long);          // the letters themselves stand out of their line by a dot
    await m.evaluate(() => main.device("thor"));
    want("the Thor's own page: on which one it's to be shown", await until(() => m.evaluate(() => main.page.head === "thor" && main.page.items.filter(f => f?.run).map(f => f.name).join("|") === "Show this screen on your PC|Show this screen on your Go"), 6));
    await m.evaluate(() => main.list.go(0)); await t.button("start");
    want("such a row is no file: nothing to share", await until(async () => /New folder here/.test(await words()), 3) && !/Share it/.test(await words()), await words());
    await t.button("b");
    await m.evaluate(() => main.device("box"));
    await t.world("off", {who: "box"});
    want("the PC sleeps: its page says so by itself, and why it can't be woken here", await until(async () => /doesn't answer, and I don't know yet how to wake it/.test(await words()), 25), await words());
    await m.evaluate(() => { main.st.can.wake = true; main.st.can.far = ""; main.empty(); main.keys(); });       // as at home: no pretend network reaches as far as a sleeping card
    want("at home both stand side by side: its screen, and waking it", await m.evaluate(() => [...document.querySelectorAll(".nothing .pick span")].map(e => e.firstChild.data).join("|")) === "See its screen|Wake it", await words());
    await t.shot(m, "asleep");
    await t.button("down");
    want("down leads from one to the other", await m.evaluate(() => document.querySelector(".nothing .pick.on").innerText.startsWith("Wake it")));
    await t.world("on", {who: "box"});
    want("awake: the list is back", await until(async () => /Documents/.test(await words()), 30));

    // It has renewed itself, and Android may show nothing of it: said once, in the line, after what's new
    const said = () => m.evaluate(() => document.getElementById("says").innerText), renewed = () => m.evaluate(() => { main.st.version.new = ["The fire crackles."]; main.st.can.notify = false; main.told = false; main.newer(); });
    await renewed(); want("what's new", await until(async () => /The fire crackles/.test(await words()), 3)); await t.button("a");
    want("and that it could tell by itself", await until(async () => /allow Legion's notifications/.test(await said()), 3), await said());
    await until(async () => !/allow/.test(await said()), 15); await renewed(); await until(async () => /The fire crackles/.test(await words()), 3); await t.button("a");
    want("only once", !await until(async () => /allow Legion's notifications/.test(await said()), 1.5), await said());

    // A new version lay here already when the app was opened, because it was swiped away before the minute was over: it asks, once
    const lay = waits => m.evaluate(w => { Object.assign(main.st.version, {step: "ready", may: true, there: 9, waits: w, new: []}); main.offered = false; main.began = performance.now(); main.newer(); }, waits);
    await lay(false); want("just fetched, and it may go in by itself: nobody is asked", !await until(async () => /1\.0\.9 is ready/.test(await words()), 1));
    await lay(true); want("it was here already: it asks", await until(async () => /1\.0\.9 is ready/.test(await words()) && /Now/.test(await words()), 3), await words()); await t.button("b"); await m.evaluate(() => { main.st.version.step = ""; });

    // The two screens come and go: the lower page is the cave, and all of the files while something else has the upper one
    const load = side => (side === "second" ? t.cave : m).goto("https://legion.local/?side=" + side), dump = async () => (await t.desk("dump")).dump;
    const screen = (side, seen, more = 0) => t.desk("screen", {side, w: (side === "second" ? t.LOW.w : t.TOP.w) + more, h: 1080, density: t.SCALE, seen});
    const lower = () => low(() => ({role: Shell.screens().role, caves: document.querySelectorAll("#page > canvas").length, files: !!document.querySelector("#top"), rows: window.main?.page?.items?.length || 0})), is = (o, cave) => cave ? o.role === "cave" && o.caves === 1 && !o.files : o.role === "only" && !o.caves && o.files && o.rows > 0;
    const slow = async r => { await wait(400); await r.continue(); }, caves = async n => (await dump()).split("bottom ")[1].startsWith(`${n ? "cave" : "only"} seen, caves ${n};`), begins = () => until(() => low(() => window.Shell?.version && document.readyState !== "loading").catch(() => false), 5);
    await t.context.route("**/below.js", slow);
    const first = load("second"); await begins(); for (let i = 1; i < 6; i++) { await screen("second", true, i % 2); await wait(60); } await first;
    want("the size changes while the cave is being fetched: one cave", await until(async () => is(await lower(), true) && await caves(1), 6), [await lower(), await dump()]);
    await wait(700); want("and it stays at one, with three sounds that go on", await caves(1) && await until(async () => /loops 3,/.test(await dump()), 5), await dump());
    const second = load("second"); await begins(); await screen("first", false); await second;
    want("the upper screen is taken while the cave is being fetched: the files are there", await until(async () => is(await lower(), false) && await caves(0), 8), [await lower(), await dump()]);
    await t.context.unroute("**/below.js"); await screen("first", true); want("and back: the cave", await until(async () => is(await lower(), true) && await caves(1), 6), [await lower(), await dump()]);
    for (const n of ["first", "second", "third"]) {
        await screen("first", false); want(`the ${n} game on the upper screen: the files are on the lower one`, await until(async () => is(await lower(), false) && await caves(0), 8), [await lower(), await dump()]);
        want("and the fires are silent", await until(async () => /loops 0,/.test(await dump()), 3), await dump());
        await t.button("down"); want("they do what the buttons say", await until(() => low(() => main.list.i > 0), 3)); if (n === "second") await t.shot(t.cave, "files-below");
        await screen("first", true); want("back: one cave, with its fires", await until(async () => is(await lower(), true) && await caves(1) && /loops 3,/.test(await dump()), 8), [await lower(), await dump()]);
    }
    // What was sent below and waits for its turn goes on under the cave, and the page above knows of it (bugs/25)
    const all = () => m.evaluate(() => { const j = Shell.copies().filter(x => /lot/.test(x.from)); return [j.length, j.filter(x => x.state === "done").length]; }), many = n => t.cave.evaluate(n => { main.copy(Array.from({length: n}, (_, i) => ({at: `go:/Downloads/lot/${i}.bin`, size: 20000, kind: "other", name: i + ".bin"})), "app:"); }, n);
    for (let i = 0; i < 230; i++) await t.world("write", {at: `go:/Downloads/lot/${i}.bin`, seed: i, size: 20000});
    await screen("first", false); await until(async () => is(await lower(), false), 8); await t.world("bend", {how: {rate: 1_000_000}}); many(230); await until(() => low(() => main.row.length > 0 && main.jobs.size >= 100), 8);
    await screen("first", true); want("the game ends while many still wait: the page above counts them", await until(() => m.evaluate(() => main.below > 0), 4), await all());
    await t.world("bend", {how: {rate: 0, lose: 1}}); want("230 were sent, 230 arrive", await until(async () => (await all())[1] === 230, 60), await all()); want("though the PC's answer to the last order got lost: none comes twice", (await all())[0] === 230 && !(await t.world("count")).lose, await all()); want("and none waits any more", await until(() => m.evaluate(() => main.below === 0), 4));
    await m.evaluate(() => Shell.forget()); await screen("first", false); await until(async () => is(await lower(), false), 8); await t.world("bend", {how: {rate: 300_000}}); const before = (await t.world("count")).orders; many(230); await until(() => low(() => main.row.length > 0 && main.jobs.size >= 100), 8); await screen("first", true);
    await until(() => m.evaluate(() => main.below > 0), 4); await m.evaluate(() => main.open(main.copiesPage())); const orders = (await t.world("count")).orders; await t.world("bend", {how: {rate: 1_000_000, slow: 2, lose: 1}}); await until(async () => (await t.world("count")).orders > orders, 20); await t.button("start"); await until(async () => /Stop all/.test(await words()), 3); await t.button("down"); await t.button("a");
    // an order is just on its way, and its answer gets lost as well: when they turn up they're stopped. The second or the third, a hundred in each: what comes after it is never asked for
    const asked = Math.min(230, 100 * (orders + 1 - before));
    want("\"Stop all\" above stops those, too", await until(() => m.evaluate(() => main.below === 0 && !main.open_().length), 30), await all()); const then = await all(); await wait(1500); want("and none begins after that", (await all())[0] === then[0] && !await m.evaluate(() => main.open_().length), [then, await all()]);
    await until(async () => (await all())[0] === asked, 15); want(`nor what the PC was just being asked for, ${asked} in all`, asked >= 200 && await until(async () => (await all())[0] === asked && !await m.evaluate(() => main.open_().length), 8) && (await all())[1] <= then[1] + 2, [then, await all()]); console.log("    after \"Stop all\" so many still came: " + ((await all())[1] - then[1]));
    await t.world("bend", {how: {rate: 0, slow: 0}}); await t.button("b");
    // The Go is closed while the cave is there: those that never began are told of above, together with those that broke off
    await m.evaluate(() => Shell.forget()); await screen("first", false); await until(async () => is(await lower(), false), 8); await t.world("bend", {how: {rate: 300_000}}); many(230); await until(() => low(() => main.row.length > 0 && main.jobs.size >= 100), 8); await screen("first", true); await until(() => m.evaluate(() => main.below > 0), 4);
    // Usually that's one sentence. If the page below is slow to hear that its next order was refused, the red one is gone by then, and it's two. How many never began follows from what the PC has taken: exactly that has to be said
    await m.evaluate(() => { const e = document.getElementById("says"); window.heard = []; new MutationObserver(() => heard.push(e.innerText)).observe(e, {childList: true, subtree: true, characterData: true}); });
    const closed = () => m.evaluate(() => { const lot = Shell.copies().filter(j => /lot/.test(j.from)), most = re => Math.max(0, ...heard.flatMap(w => [...w.matchAll(re)].map(x => +x[1]))); return {taken: lot.length, failed: lot.filter(j => j.state === "failed").length, broke: most(/(\d+) cop(?:y|ies) broke off/g), unbegun: most(/(\d+)(?: cop(?:y|ies))? didn't begin/g), below: main.below, open: main.open_().length}; }), right = c => !c.open && !c.below && c.failed > 0 && c.broke === c.failed && c.unbegun === 230 - c.taken;
    await t.world("do", {who: "go", args: ["look", "off"]}); await t.world("bend", {how: {rate: 0}}); want("the Go is closed: the page above says how many broke off and how many didn't begin", await until(async () => right(await closed()), 30), [await closed(), await low(() => [!!globalThis.main?.row, globalThis.main?.row?.length])]); await t.world("do", {who: "go", args: ["look", "on"]}); await wait(8000);

    // Something shared while a game has the upper screen: answered below, it isn't asked above again. Not answered, it's asked wherever the files are (bugs/26)
    const card = p => p.evaluate(() => document.querySelector(".layer .card")?.innerText || ""), share = name => t.desk("share", {files: [{name, size: 1000, ref: "x"}]});
    await screen("first", false); await until(async () => is(await lower(), false), 8); await share("one.jpg"); want("shared during a game: asked below", await until(async () => /one\.jpg/.test(await card(t.cave)), 4), await card(t.cave));
    await low(() => [...document.querySelectorAll(".layer .pick")].find(b => /Don't/.test(b.innerText)).click()); await screen("first", true); want("answered below: not asked above", await until(async () => !await card(m), 3), await card(m));
    await share("two.jpg"); await until(async () => /two\.jpg/.test(await card(m)), 4); await screen("first", false); want("not answered yet when the game comes: asked below", await until(async () => /two\.jpg/.test(await card(t.cave)), 8), await card(t.cave));
    await screen("first", true); await wait(300); want("and above again when it's over", /two\.jpg/.test(await card(m)), await card(m)); await t.button("b"); await until(async () => !await card(m), 3);
    await screen("first", false); await until(async () => is(await lower(), false), 8); await wait(300); want("answered for good", !await card(t.cave), await card(t.cave)); await screen("first", true); await until(async () => is(await lower(), true), 8);
    // "Save data on a hotspot": the line is there as soon as the shell can do it, and what it says is what the shell keeps
    const sparing = () => m.evaluate(() => Shell.state().set.sparing ?? null), was = await sparing(), row = () => m.evaluate(() => { const p = main.page; for (let i = 0; i < p.count(); i++) { const r = document.createElement("div"); p.draw(r, i); if (/Save data on a hotspot/.test(r.textContent)) return [i, r.textContent.replace(/^.*hotspot\s*/s, ""), p.side(i).textContent.length > 40]; } return null; });
    await m.evaluate(() => main.open(main.settingsPage()));
    want("the settings have a line for the hotspot, if the shell knows it", JSON.stringify(await row()) === (was === null ? "null" : JSON.stringify([(await row())?.[0], "on", true])), JSON.stringify([was, await row()]));
    if (was !== null) for (const on of [false, true]) { await m.evaluate(i => main.page.press("a", i), (await row())[0]); want(on ? "on again" : "pressed: off", await until(async () => await sparing() === on && (await row())[1] === (on ? "on" : "off"), 3), JSON.stringify(await row())); }
    // Sent, the answer gets lost, the copies turn up all the same: sent by hand once more, what was stopped meanwhile goes, and nothing comes twice
    for (let i = 0; i < 3; i++) await t.world("write", {at: `go:/Downloads/hand/${i}.bin`, seed: i, size: 3_000_000});
    const hand = () => m.evaluate(() => { const j = Shell.copies().filter(x => /hand/.test(x.from)); return [j.length, j.filter(x => x.state === "done").length, j.filter(x => /going|waiting/.test(x.state)).length]; }), send = () => m.evaluate(() => { main.copy(Array.from({length: 3}, (_, i) => ({at: `go:/Downloads/hand/${i}.bin`, size: 3_000_000, kind: "other", name: i + ".bin"})), "app:"); });
    for (const stop of [true, false]) {
        await m.evaluate(() => Shell.forget()); await t.world("bend", {how: {rate: 200_000, lose: 1}}); await send(); await until(async () => (await hand())[0] === 3, 25); if (stop) { await m.evaluate(() => { main.stops(); }); await until(async () => (await hand())[2] === 0, 15); }
        await t.world("bend", {how: {rate: 0}}); await send(); await until(async () => (await hand())[1] === 3, 25); await wait(1000); want(stop ? "stopped, and sent by hand once more: it goes" : "sent by hand once more: each one once", `${await hand()}` === "3,3,0", await hand());
    }
    // The controller over there: a mouse, or itself. One button for it, below, always in the same place, and what the buttons do as a mouse
    {
        const pad = (...p) => t.desk("pad", {pad: [...p, 0, 0, 0, 0, 0, 0, 0].slice(0, 7)}), hand = () => m.evaluate(() => Shell.sight().hand), signs = () => m.evaluate(() => document.querySelector(".slab.mode")?.innerText.replace(/\s+/g, " ") || "");
        const lower = () => low(() => { const on = [...document.querySelectorAll(".turn .btn")], map = document.querySelector(".map"), r = on.map(b => b.getBoundingClientRect()); return {on: on.filter(b => b.classList.contains("on")).map(b => b.textContent), map: !!map?.offsetParent && map.textContent, at: r.map(x => [x.x, x.y, x.width, x.height].map(Math.round)).join(" "), whole: [...document.querySelectorAll(".map, .map div, .turn .btn")].every(e => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= innerWidth), over: map?.offsetParent ? map.getBoundingClientRect().bottom > document.querySelector(".keys").getBoundingClientRect().top || map.getBoundingClientRect().top < r[0].bottom : false}; });
        await m.evaluate(() => Shell.see("go")); want("the Go's desktop: a mouse, and the picture says so for a moment", await until(async () => await state() === "on", 12) && await until(async () => /^Mouse/.test(await signs()), 3), await signs()); const a = await lower();
        want("below it's the button that is lit, and every button is told", a.on.join() === "Mouse" && /Right stick\s*pointer/.test(a.map) && /BR2\s*click/.test(a.map) && /XL2\s*right/.test(a.map) && /Startheld/.test(a.map) && !/[LR]T|[LR]B/.test(a.map) && a.whole && !a.over, a);
        await low(() => document.querySelector(".map .btn").click()); const others = await lower(); want("the other five after a tap, and back again", /L1R1held/.test(others.map) && /Select/.test(others.map) && /D-pad/.test(others.map) && others.whole && !others.over && await low(() => { document.querySelector(".map .btn").click(); return /pointer/.test(document.querySelector(".map").textContent); }), others);
        want("the sign goes away by itself", await until(async () => await signs() === "", 4), await signs());
        await low(() => [...document.querySelectorAll(".turn .btn")][1].click()); want("pressed: the controller", await until(async () => await hand() === "pad", 2) && await until(async () => /^Xbox controller/.test(await signs()), 2), [await hand(), await signs()]);
        await wait(100); const b = await lower(); want("and the button is where it was", b.on.join() === "Xbox controller" && b.map === false && b.at === a.at, [a, b]);
        const from = (await pressed()).length; await pad(1 << 7); await wait(750); await pad(0); want("Start held: a mouse again", await until(async () => await hand() === "mouse" && /^Mouse/.test(await signs()), 2), [await hand(), await signs()]); want("without a Start over there", !/16 00000080/.test((await pressed()).slice(from)), await pressed());
        const typing = () => low(() => document.activeElement === document.querySelector(".hands input")); await low(() => document.activeElement.blur()); await pad(1 << 3); await pad(0); want("Y: one can type", await until(typing, 2)); await t.desk("typing"); await pad(1 << 3); await pad(0); want("Y once more: no longer", await until(async () => !await typing(), 2));
        await m.evaluate(() => Shell.unsee()); await until(async () => await state() === "none", 5); want("closed: nothing of it is left on the picture", await signs() === "");
    }
    // The Go between Game Mode and its desktop: the button says where it leads, and what would close is asked first
    {
        const keys = () => low(() => { const b = [...document.querySelectorAll(".hands .btn")].filter(b => b.offsetParent), all = [...document.querySelectorAll(".hands .bar > *, .hands .keys > *, .ask p, .ask .btn")].filter(e => e.offsetParent); return {names: b.map(b => b.textContent).join(), way: [...document.querySelectorAll(".keys .btn")].filter(b => b.offsetParent && /^To (the desktop|Game Mode)$/.test(b.textContent)).map(b => `${b.textContent} ${b.disabled ? "waits" : "ready"}`).join(), asks: document.querySelector(".ask")?.offsetParent ? document.querySelector(".ask p").textContent : "", says: document.querySelector(".pad_")?.offsetParent && !document.querySelector(".pad_ p").hidden ? document.querySelector(".pad_ p").textContent : "", inside: all.every(e => e.getBoundingClientRect().right <= innerWidth + .5 && e.getBoundingClientRect().bottom <= innerHeight + .5 && e.scrollWidth <= e.clientWidth + 1)}; });
        const press = name => low(n => [...document.querySelectorAll(".hands .btn")].find(b => b.offsetParent && b.textContent === n).click(), name), over = () => m.evaluate(() => document.querySelector(".slab:not(.mode)")?.innerText || ""), way = async w => (await keys()).way === w;
        await t.world("ways", {takes: 14}); await m.evaluate(() => Shell.see("go")); await until(async () => await state() === "on", 12); want("on the Go's desktop there is a button to Game Mode", await until(() => way("To Game Mode ready"), 3) && (await keys()).inside, await keys()); await t.shot(t.cave, "way");
        await press("To Game Mode"); want("pressed: both screens say what happens, and the button waits", await until(async () => /^Your Go is changing to Game Mode/.test(await over()) && /^Your Go is changing to Game Mode/.test((await keys()).says) && await way("To Game Mode waits"), 4), [await over(), await keys()]);
        await until(async () => await state() === "again", 4); want("no broken line meanwhile", /^Your Go is changing to Game Mode/.test(await over()) && /^Your Go is changing to Game Mode/.test((await keys()).says) && await way("To Game Mode waits"), [await over(), await keys()]); want("there is nothing to be seen or pressed: dark, no sign of the controller, and the keys are dim", await until(async () => await m.evaluate(() => !!document.querySelector(".slab.gone") && !document.querySelector(".slab.mode")) && await low(() => [...document.querySelectorAll(".hands .keys .btn, .hands .keys input")].filter(e => e.offsetParent).every(e => getComputedStyle(e).opacity === "0.45")), 2), await low(() => document.querySelector(".hands .keys").outerHTML)); await t.shot(t.cave, "way-between-low"); await t.shot(t.main, "way-between");
        want("there it's the desktop's button, and the keys are bright", await until(() => way("To the desktop ready"), 25) && await low(() => !document.querySelector(".hands .dead")) && await t.world("ways", {takes: 1}) === "switch-to-game-mode", await keys());
        await t.world("write", {at: "go:/.local/share/Steam/steamapps/appmanifest_620.acf", hex: Buffer.from('"AppState"\n{\n\t"name"\t\t"Portal 2"\n}\n').toString("hex")}); await t.world("game", {on: true}); await press("To the desktop");
        want("a game runs: it asks, with two answers and one way out, and all of it can be read", await until(async () => /^Portal 2 is still running on your Go\. .* gone\.$/.test((await keys()).asks), 5) && /^Picture: [a-z]+,Sound: o[nf]+,Close,BStay,ASwitch$/.test((await keys()).names) && (await keys()).inside, await keys()); await t.shot(t.cave, "way-asks");
        await press("BStay"); want("Stay: all as before", await until(() => way("To the desktop ready"), 3) && !(await keys()).asks && await t.world("ways", {takes: 1}) === "", await keys());
        await press("To the desktop"); await until(async () => (await keys()).asks, 5); await press("ASwitch"); await t.world("game", {on: false}); want("Switch: it's on the desktop", await until(() => way("To Game Mode ready"), 15) && await t.world("ways", {how: "refuses"}) === "switch-to-desktop-mode", await keys());
        await press("To Game Mode"); want("it can't: that is said on both, and what to do instead", await until(async () => /^Your Go couldn't change to Game Mode\. Try it there/.test(await over()) && (await keys()).says === await over(), 5) && await way("To Game Mode ready"), [await over(), await keys()]);
        await m.evaluate(() => Shell.unsee()); await until(async () => await state() === "none", 5); await t.world("ways", {how: "old"}); await m.evaluate(() => Shell.see("go")); await until(async () => await state() === "on", 12); want("a Go that can't do it yet has no such button", await until(() => way(""), 2) && (await keys()).names.includes("Esc"), await keys());
        await m.evaluate(() => Shell.unsee()); await until(async () => await state() === "none", 5); await t.world("ways"); await t.world("place", {how: {}});
    }
    // The bar below while the PC's screen is seen: a button for its other monitor, all of it to be read whole, and a new sentence is seen though the pad was touched already
    {
        await low(async () => { const {Hands} = await import(new URL("hands.js", document.baseURI)); window.h = new Hands(document.body.firstElementChild); });
        const long = "Your PC takes no keys from this Thor yet, so the monitor can't be changed from here. On the PC, on Apollo's page, pick Thor under the devices and allow it everything.";
        const show = o => t.cave.evaluate(o => { h.show({state: "on", see: "box", steer: ["mouse", "keys", "text"], quality: "sharp", sound: false, note: "", ...o}); h.numbers({hz: 119.6, ms: 104}) }, o);
        const seen = () => low(() => { const b = [...document.querySelectorAll(".hands .btn")].filter(b => b.offsetParent), s = document.querySelector(".hands .bar span"), p = document.querySelector(".pad_ p"), all = [...document.querySelectorAll(".hands .bar > *, .hands .keys > .btn, .hands input")].filter(e => e.offsetParent); return {names: b.map(b => b.textContent), whole: s.scrollWidth <= s.clientWidth, inside: all.every(e => e.getBoundingClientRect().right <= innerWidth && e.scrollWidth <= e.clientWidth + 1), rows: new Set(all.map(e => Math.round(e.getBoundingClientRect().top + e.offsetHeight / 2))).size, says: !p.hidden && p.textContent, tall: b.every(b => b.offsetHeight >= 40 && b.offsetHeight < 50)} });
        await show({}); await wait(200); let s = await seen(); want("the PC has a button for its other monitor, and everything in the bar is to be read whole", s.names.includes("Other monitor") && s.whole && s.inside && s.tall, s);
        await show({see: "go"}); s = await seen(); await show({steer: []}); s = await seen(); want("the PC takes no keys: the button is still there, the letters aren't", s.names.includes("Other monitor") && !s.names.includes("Esc") && await low(() => !document.querySelector(".hands input").offsetParent), s); await show({see: "go"}); s = await seen(); want("the Go hasn't", !s.names.includes("Other monitor") && s.whole, s); await show({});
        const box = await low(() => { const r = document.querySelector(".pad_").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }), touch = (type, ...p) => t.cave.cdp.send("Input.dispatchTouchEvent", {type, touchPoints: p.map(([x, y], id) => ({x, y, id}))});
        await touch("touchStart", box); await wait(40); await touch("touchEnd"); await wait(100); want("the first touch takes the words away", (await seen()).says === false, await seen());
        await show({note: long}); s = await seen(); await wait(200); want("a new sentence is seen all the same", s.says === long, s); await show({note: long, hand: "mouse"}); want("also beside what the buttons do: all of it, and nothing over the other", await low(() => { const r = [".turn", ".map", ".pad_ p", ".keys"].map(x => document.querySelector(x).getBoundingClientRect()); return r.every((x, i) => !i || x.top >= r[i - 1].bottom - 1); }), await low(() => [".turn", ".map", ".pad_ p", ".keys"].map(x => { const r = document.querySelector(x).getBoundingClientRect(); return [r.top, r.bottom]; }))); await t.shot(t.cave, "hands-long"); await show({note: ""}); want("and goes again", (await seen()).says === false, await seen());
        await low(() => window.h.show({state: "none"}));
    }
    want("nothing went wrong on the pages", t.errors.length === 0, t.errors);
};
