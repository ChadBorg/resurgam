// "See its screen" as the owner presses it: the real page, the real shell, the real legion.py and a pretend eye on the Go. Both screens.
"use strict";
module.exports = async t => {
    const {want, until, wait} = t, m = t.main, words = () => m.evaluate(() => document.getElementById("top")?.innerText || ""), state = () => m.evaluate(() => Shell.sight().state), low = f => t.cave.evaluate(f);
    const pressed = async () => JSON.stringify(await t.world("pressed"));
    await t.desk("link");
    want("linked, and the first thing under the PC's name is its screen", await until(async () => /See its screen/.test(await words()), 15));
    want("the candle stands at the first folder, not on the button", await m.evaluate(() => !main.page.items[main.list.i].run));
    await m.evaluate(() => main.device("go"));
    want("the same on the Go's page", await until(() => m.evaluate(() => main.page.head === "go" && main.page.items[0]?.name === "See its screen"), 10));
    want("and in the row of buttons", /R3\s*See its screen/.test(await words()), await words());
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
    await m.evaluate(() => { main.search(); }); want("the same where one writes on the upper page", await until(() => fields(m), 3)); await t.button("b");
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
    want("nothing went wrong on the pages", t.errors.length === 0, t.errors);
};
