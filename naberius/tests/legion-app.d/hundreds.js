// More than a hundred files sent at once: what the PC hasn't been asked for yet waits in the app. The app may end meanwhile, a page may, or the PC: nothing of it may get lost without a word.
// The real page, the real shell, the real legion.py. Both screens.
"use strict";
module.exports = async t => {
    const {want, until, wait} = t, m = t.main, low = t.cave, words = p => p.evaluate(() => document.getElementById("says")?.innerText || ""), size = side => side === "first" ? t.TOP : t.LOW, screen = (side, seen) => t.desk("screen", {side, ...size(side), density: t.SCALE, seen});
    const heard = p => p.evaluate(() => window.heard || []), hears = p => p.addInitScript(() => { window.heard = []; const hear = () => { const w = document.getElementById("says")?.innerText; if (w && heard.at(-1) !== w) heard.push(w) }; new MutationObserver(hear).observe(document, {childList: true, subtree: true, characterData: true}); });
    const lot = () => m.evaluate(() => { const j = Shell.copies().filter(x => /\/lot\//.test(x.from)); return [j.length, new Set(j.map(x => x.from)).size, j.filter(x => x.state === "done").length]; }), send = (p, n, to = "app:") => p.evaluate(([n, to]) => { main.copy(Array.from({length: n}, (_, i) => ({at: `go:/Downloads/lot/${i}.bin`, size: 20000, kind: "other", name: i + ".bin"})), to); }, [n, to]);
    const waiting = () => m.evaluate(() => window.main?.behind ?? -1), begun = p => until(() => p.evaluate(() => document.documentElement.dataset.ready === "1").catch(() => false), 15), bend = how => t.world("bend", {how});
    await hears(m); // From the page's first moment on: a line said while the other screen still begins isn't missed
    // The app is over, as when Android needs the room or the owner wipes it away, and is opened again: a new shell with what the old one had written down, and new pages
    const ends = async () => { await t.desk("anew", {}); await screen("first", true); await screen("second", true); await m.reload(); await low.reload(); await begun(m); await begun(low); };
    // The first hundred is ordered, and the page has heard it
    const asked = () => until(async () => { const n = await waiting(); return (await lot())[0] >= 100 && n > 0 && n <= 130; }, 10);
    const clean = async () => { await until(() => m.evaluate(() => !main.open_().length && !main.behind), 30); await m.evaluate(() => Shell.forget()); await until(async () => (await lot())[0] === 0, 5); };
    await t.desk("link"); await until(() => m.evaluate(() => Shell.state().online && main.page?.files), 15); await begun(low);
    for (let i = 0; i < 230; i++) await t.world("write", {at: `go:/Downloads/lot/${i}.bin`, seed: i, size: 20000});

    await bend({rate: 300_000}); await send(m, 230); await asked(); const left = await waiting(); want("230 are sent: a hundred at a time, the others wait", left >= 30 && left <= 130, left);
    await ends(); want(`the app ends while ${left} wait: opened again, it says that they go on`, await until(async () => (await heard(m)).some(w => /copies were still waiting for their turn\. They go on\./.test(w)), 12), [await heard(m), await waiting()]);
    await bend({rate: 0}); want("and all 230 arrive", await until(async () => (await lot())[2] === 230, 60), [await lot(), await waiting()]); await wait(1000); want("none comes twice", String(await lot()) === "230,230,230" && await waiting() === 0, [await lot(), await waiting()]); await ends(); await wait(4000); want("once more opened: nothing is left of it, and nothing is said", !(await heard(m)).some(w => /waiting/.test(w)) && String(await lot()) === "230,230,230", [await heard(m), await lot()]); await clean();

    // The PC has got the order, and the app ends before the answer is there
    const orders = (await t.world("count")).orders; await bend({rate: 2_000_000}); await send(m, 230); await until(async () => (await lot())[0] >= 100, 10); await bend({slow: 1, late: 6}); await until(async () => (await t.world("count")).orders > orders + 1, 30); await wait(1200); await ends(); await bend({rate: 0, slow: 0, late: 0});
    want("the app ends while the PC is being asked for the next hundred: 230 arrive", await until(async () => (await lot())[2] === 230, 60), [await lot(), await waiting()]); await wait(1000); want("and none of them twice", String(await lot()) === "230,230,230", await lot()); await clean();

    // Stopped is stopped. An order that was on its way to the PC in that moment may still turn up in the list, but stopped, and nothing of it is copied
    await bend({rate: 300_000}); await send(m, 230); await asked(); await m.evaluate(() => main.stops()); await until(() => m.evaluate(() => !main.open_().length), 15); const stood = await lot(); await ends(); await bend({rate: 0}); await wait(5000);
    want("stopped, and then the app ends: nothing of it comes back", (await lot())[2] <= stood[2] && await m.evaluate(() => !main.open_().length) && await waiting() === 0 && !(await heard(m)).some(w => /waiting/.test(w)), [stood, await lot(), await heard(m)]); await clean();

    // A game has the upper screen, so the files are below. Then the cave comes back there, and what waits stays with that page
    await screen("first", false); await until(() => low.evaluate(() => !!window.main?.page?.files), 10); await bend({rate: 300_000}); await send(low, 230); await until(() => low.evaluate(() => main.behind > 0 && main.behind <= 130 && main.jobs.size >= 100), 10); await screen("first", true); await until(async () => await waiting() > 0, 8); await low.reload(); await begun(low);
    want("the page below ends alone, with what waits there: the page above still counts them", await until(async () => await waiting() > 0, 8), await waiting()); await bend({rate: 0}); want("and they arrive", await until(async () => (await lot())[2] === 230, 60), [await lot(), await waiting()]); await clean();
    await screen("first", false); await until(() => low.evaluate(() => !!window.main?.page?.files), 10); await bend({rate: 300_000}); await send(low, 230); await until(() => low.evaluate(() => main.behind > 0 && main.behind <= 130 && main.jobs.size >= 100), 10); await screen("first", true); await until(async () => await waiting() > 0, 8); await ends();
    want("the whole app ends with them waiting under the cave: it says so above", await until(async () => (await heard(m)).some(w => /still waiting/.test(w)), 12), await heard(m)); await bend({rate: 0}); want("and they arrive, each once", await until(async () => String(await lot()) === "230,230,230", 60), [await lot(), await waiting()]); await clean();

    // Refused after the app was opened again: how many didn't begin is said
    await bend({rate: 300_000}); await send(m, 230); await asked(); await t.world("do", {who: "go", args: ["look", "off"]}); await ends(); await bend({rate: 0});
    want("the Go is closed meanwhile: opened again, it says how many didn't begin", await until(async () => (await heard(m)).some(w => /\d+( copies)? didn't begin/.test(w)), 30), [await heard(m), await lot(), await waiting()]); await t.world("do", {who: "go", args: ["look", "on"]}); await wait(4000); await clean();

    // The PC was away: a device that is there again isn't called off for longer than it is
    const rail = () => m.evaluate(() => main.dev.map(d => d.h + ":" + d.less.textContent).join(" ")), looks = () => m.evaluate(async () => { const r = await Shell.call("GET", "/look"); return r.devices?.find(d => d.head === "go")?.state; });
    for (let i = 0; i < 2; i++) {
        await t.world("off", {who: "box"}); await until(() => m.evaluate(() => !Shell.state().online), 20); await t.world("on", {who: "box"}); await until(() => m.evaluate(() => Shell.state().online), 40); const from = Date.now(); await until(async () => await looks() === "on", 40); const there = Date.now();
        want(`the PC was away and is back: the Go is there ${((there - from) / 1000).toFixed(1)} s after it, and the list says so at once`, await until(async () => !/go:off/.test(await rail()), 3), await rail()); await until(async () => !/go:off/.test(await rail()), 60); console.log(`    the list was right after ${((Date.now() - there) / 1000).toFixed(1)} s`);
    }

    await bend({rate: 300_000}); await send(m, 230); await asked(); await m.evaluate(() => Shell.unlink()); await wait(500); await ends(); await bend({rate: 0}); await t.desk("link"); await until(() => m.evaluate(() => Shell.state().online), 15); await wait(5000);
    want("unlinked: what waited is forgotten with everything else", await waiting() === 0 && !(await heard(m)).some(w => /waiting/.test(w)), [await waiting(), await heard(m)]);
};
