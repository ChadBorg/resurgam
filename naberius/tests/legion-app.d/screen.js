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
    await t.cave.locator(".hands button", {hasText: "Close"}).click();
    want("Close: the wall is back", await until(async () => await state() === "none" && await m.evaluate(() => getComputedStyle(document.getElementById("page")).visibility === "visible" && !document.getElementById("page").style.clipPath && !document.documentElement.classList.contains("hole")), 4));
    want("and the hands are gone", await until(() => low(() => !document.querySelector(".hands")), 3));
    await t.world("off", {who: "go"});
    await m.evaluate(() => main.see("go"));
    want("the Go is off: it says so, and nothing hangs", await until(async () => /off|sleep/i.test(await m.evaluate(() => document.getElementById("says").innerText)) && !await m.evaluate(() => !!main.waits), 15), await m.evaluate(() => document.getElementById("says").innerText));
    await t.world("on", {who: "go"});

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
    want("nothing went wrong on the pages", t.errors.length === 0, t.errors);
};
