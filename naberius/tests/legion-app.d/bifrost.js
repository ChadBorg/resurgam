// Another app colours the rings already: ours begins off, it's said once, with the way to that app, and never again.
"use strict";
const fs = require("fs");
module.exports = async t => {
    const {want, wait, until, desk, button} = t, m = t.main, on = (f, a) => m.evaluate(f, a), fire = () => on(() => Shell.state().set.fire), asked = () => on(() => main.layers.asking ? document.getElementById("over")?.textContent || document.body.textContent : "");
    await desk("link"); await wait(1500); const {at: dir} = await desk("lamps", {other: true}), empty = () => !fs.readFileSync(`${dir}/sn3112l/led/brightness`, "utf8");
    want("it's said", await until(async () => /both can't run at once/.test(await asked()), 8), await asked()); want("ours is off, and nothing was written", !(await fire()).on && empty(), await fire());
    await desk("asked"); await button("a"); want("the first choice leads to the other app's page in Android's settings", await until(async () => (await desk("asked")).asked.includes("allow rings"), 3)); want("asked once", (await fire()).card === false, await fire()); want("still nothing written", empty());
    await m.goto("https://legion.local/?side=first"); await until(() => on(() => !!window.main && !!Shell.state().linked), 10); await wait(2500); want("the page comes up again: not asked a second time", !await on(() => !!main.layers.asking));
    await on(() => main.open(main.settingsPage())); await wait(200); await on(() => main.open(main.firePage())); await wait(300); want("the page about it says why it's off", /Bifrost/.test(await on(() => document.getElementById("side").textContent)), await on(() => document.getElementById("side").textContent));
    want("nobody knows what the other one shows: the small sticks stay dark", await on(() => { const g = main.pair.getContext("2d"), p = (x, y) => [...g.getImageData(x, y, 1, 1).data]; return Math.max(...p(14 + 7, 17).slice(0, 3), ...p(81 - 7, 44).slice(0, 3)) < 24; }));
    await desk("asked"); await button("x"); want("and X leads there as well", await until(async () => (await desk("asked")).asked.includes("allow rings"), 3));
    await desk("lamps", {other: false}); want("the other one has been stopped: ours lights itself", await until(async () => (await fire()).on && !empty(), 5), await fire());
    want("nothing went wrong on the pages", !t.errors.length, t.errors.join("\n"));
};
