// Another app colours the rings already: ours begins off, it's said once, with the way to that app, and never again.
"use strict";
const fs = require("fs");
module.exports = async t => {
    const {want, wait, until, desk, button} = t, m = t.main, on = (f, a) => m.evaluate(f, a), fire = () => on(() => Shell.state().set.fire), words = () => on(() => document.getElementById("side").textContent), asked = () => on(() => main.layers.asking ? document.getElementById("over")?.textContent || document.body.textContent : "");
    await desk("link"); await wait(1500); const {at: dir} = await desk("lamps", {other: true}), empty = () => !fs.readFileSync(`${dir}/sn3112l/led/brightness`, "utf8");
    want("it's said", await until(async () => /both can't run at once/.test(await asked()), 8), await asked()); want("ours is off, and nothing was written", !(await fire()).on && empty(), await fire());
    await desk("asked"); await button("a"); want("the first choice leads to the other app's page in Android's settings", await until(async () => (await desk("asked")).asked.includes("allow rings"), 3)); want("asked once", (await fire()).card === false, await fire()); want("still nothing written", empty());
    await m.goto("https://legion.local/?side=first"); await until(() => on(() => !!window.main && !!Shell.state().linked), 10); await wait(2500); want("the page comes up again: not asked a second time", !await on(() => !!main.layers.asking));
    await on(() => main.open(main.settingsPage())); await wait(200); await on(() => main.open(main.firePage())); await wait(300); want("the page about it says why it's off", /Bifrost/.test(await words()), await words());
    want("nobody knows what the other one shows: the small sticks stay dark", await on(() => { const g = main.pair.getContext("2d"), p = (x, y) => [...g.getImageData(x, y, 1, 1).data]; return Math.max(...p(14 + 7, 17).slice(0, 3), ...p(81 - 7, 44).slice(0, 3)) < 24; }));
    await desk("asked"); await button("x"); want("and X leads there as well", await until(async () => (await desk("asked")).asked.includes("allow rings"), 3));
    await desk("lamps", {other: false, quietly: true}); want("the other one has been stopped, and nobody says so: ours lights itself", await until(async () => (await fire()).on && !empty(), 5), await fire());
    want("and the page says so at once", await until(async () => /Only burns while Legion is open/.test(await words()), 1), await words());
    // on, and yet nothing burns: then it says why, in the very moment it's so
    await desk("lamps", {menu: "0,0"}); want("both off in the Thor's own menu: it says so", await until(async () => /switched off in the Thor's own menu/.test(await words()), 2) && (await fire()).on, [await words(), await fire()]);
    await desk("lamps", {}); want("and not any more", await until(async () => /Only burns while Legion is open/.test(await words()), 2), await words());
    await desk("spare", {on: true}); want("the battery is being saved: it says so, and that it comes back by itself", await until(async () => /battery/.test(await words()) && /lights itself/.test(await words()), 2), await words());
    await desk("spare", {on: false}); want("and not any more", await until(async () => /Only burns while Legion is open/.test(await words()), 2), await words());
    // switched off by the owner's own hand, with the other one beside it: then nothing lights itself, and the page doesn't promise it
    await button("a"); await button("a"); await until(async () => !(await fire()).on, 2); await desk("lamps", {other: true}); await until(async () => (await fire()).other, 2); await wait(2100); want("the owner's own off, beside the other app: no promise that it lights itself", !/lights itself/.test(await words()) && /Bifrost/.test(await words()), await words());
    want("nothing went wrong on the pages", !t.errors.length, t.errors.join("\n"));
};
