// The lowest row of the files' page: what the buttons do, and beside it the name of the picture one is at, or what is being copied. Nothing of it may lie over anything else or stick out, with any name, on every shape of screen.
"use strict";
const fs = require("fs"), path = require("path");
const NAMES = {short: "a.png", photo: "IMG_20261229_120134.png", long: "A screenshot with quite a long name that somebody has typed in by hand on a Sunday, the second one of three (final version 2).png", wide: "WWWWWWWWWWWWWWWWWWWWWWW.png", joined: "Screenshot_2026-12-29-19-45-12-345_com.example.game.launcher.of.a.long.name.png", other: "スクリーンショット 2026年12月29日 19時45分12秒のコピー.png", right: "صورة من الرحلة إلى البحر في الصيف الماضي مع العائلة.png"};
const SHAPES = {top: ["first", {w: 1920, h: 1080}], low: ["first", {w: 1240, h: 1080}], upright: ["first", {w: 1080, h: 1920}]};
module.exports = async t => {
    const home = path.join("/work", fs.readdirSync("/work").filter(f => f.startsWith("desk-")).map(f => [fs.statSync("/work/" + f).mtimeMs, f]).sort((a, b) => b[0] - a[0])[0][1], "world");
    const dots = await t.main.evaluate(() => [0, 1, 2, 3].map(i => { const c = document.createElement("canvas"); c.width = 320; c.height = 200; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 320, 200); g.addColorStop(0, ["#27405f", "#5f2740", "#3b5f27", "#5f5027"][i]); g.addColorStop(1, "#0b0910"); x.fillStyle = g; x.fillRect(0, 0, 320, 200); return c.toDataURL("image/png").split(",")[1]; }));
    await t.desk("link"); await t.wait(1500);
    const dir = home + "/go/home/Pictures"; Object.values(NAMES).concat(Array.from({length: 8}, (_, i) => `more ${i}.png`)).forEach((n, i) => { fs.writeFileSync(`${dir}/${n}`, Buffer.from(dots[i % 4], "base64")); const at = 1.79e9 - 100 * i; fs.utimesSync(`${dir}/${n}`, at, at); });
    {
        // The signs know what their buttons do: pressed, held, let go, at rest. Also when the row is written anew meanwhile ("Mark" becomes "Unmark")
        const p = t.main, is = b => p.evaluate(b => document.querySelector(`#foot .key[data-b="${b}"]`)?.dataset.is, b), words = () => p.evaluate(() => document.getElementById("foot").textContent); await p.evaluate(() => { main.open(main.filesPage("go:/Downloads")); return main.page.load(); }); await t.wait(800);
        await p.evaluate(() => { window.sign = document.querySelector(`#foot .key[data-b="y"]`); }); await t.desk("button", {name: "y", down: true}); t.want("pressed: its sign goes down with it, and it's another row already", await t.until(async () => await is("y") === "down", 2) && await t.until(async () => /Unmark/.test(await words()), 2) && /down|held/.test(await is("y")), [await is("y"), await words()]);
        t.want("and it's the same sign as before", await p.evaluate(() => window.sign === document.querySelector(`#foot .key[data-b="y"]`))); t.want("still pressed: held", await t.until(async () => await is("y") === "held", 2)); await t.desk("button", {name: "y", down: false}); t.want("let go", await t.until(async () => await is("y") === "up", 1)); t.want("and at rest", await t.until(async () => await is("y") === "rest", 1)); t.want("the others didn't move", await is("a") === "rest" && await is("start") === "rest");
    }
    // what can be seen of the row and of the words above, each piece as it's drawn: the letters themselves, cut where something cuts them
    const row = p => p.evaluate(() => {
        const got = [], bad = [], walk = document.createTreeWalker(document.getElementById("top"), NodeFilter.SHOW_TEXT);
        for (let n; n = walk.nextNode();) {
            const e = n.parentElement, home = e.closest("#foot, #head"); if (!home || !n.textContent.trim() || getComputedStyle(e).visibility === "hidden") continue; const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); let [a, z] = [b.left, b.right]; if (!b.width) continue;
            for (let c = e; c !== home; c = c.parentElement) if (getComputedStyle(c).overflowX !== "visible") { const k = c.getBoundingClientRect(); a = Math.max(a, k.left); z = Math.min(z, k.right); }
            if (z - a > .5) got.push({what: n.textContent.slice(0, 40), a: Math.round(a), z: Math.round(z), top: b.top, low: b.bottom, name: !!e.closest(".bright"), home: home.id});
        }
        for (const e of document.querySelectorAll("#foot .key, #foot .drop, #head .drop")) { const r = e.getBoundingClientRect(); if (r.width) got.push({what: `[${e.textContent}]`, a: Math.round(r.left), z: Math.round(r.right), top: r.top, low: r.bottom, sign: true, home: e.closest("#foot, #head").id}); }
        for (const [i, x] of got.entries()) { const F = document.getElementById(x.home).getBoundingClientRect(); if (x.z > F.right - 8 || x.a < F.left + 8 || x.low > innerHeight + 1 || x.top < -1) bad.push(`"${x.what}" sticks out, ${x.a} to ${x.z} of ${Math.round(F.left)} to ${Math.round(F.right)}`); for (const y of got.slice(0, i)) if (x.a < y.z - 1 && y.a < x.z - 1 && x.top < y.low - 1 && y.top < x.low - 1 && x.what !== "[" + y.what + "]") bad.push(`"${y.what}" and "${x.what}" lie over each other`); }
        const n = document.querySelector("#foot .bright .name, #head .bright .name"), [x, y] = n ? [...n.querySelectorAll("bdi")].map(e => e.getBoundingClientRect()) : [], cut = n && n.firstChild.scrollWidth > n.firstChild.clientWidth;
        const dots = n && (cut || n.textContent.includes("…")) ? {text: cut ? "… " : n.textContent, gap: Math.abs(y.left - x.right)} : null;
        return {bad, dots, title: got.filter(x => x.home === "head" && !x.name && x.a < innerWidth / 2).slice(0, 2).map(x => `${x.a}-${x.z}`).join(), name: got.filter(x => x.name).reduce((n, x) => n + x.z - x.a, 0), keys: got.filter(x => x.sign && x.what !== "[]" && x.home === "foot").map(x => x.what).join(""), got: got.map(x => `${x.what} ${x.a}-${x.z}`)};
    });
    for (const [shape, [side, size]] of Object.entries(SHAPES)) {
        const p = shape === "top" ? t.main : await t.open(side, size); await t.until(() => p.evaluate(() => !!window.main)); if (!await p.evaluate(() => !!window.main)) { t.want(shape + ": there's a page of files", false); continue; }
        await p.evaluate(() => { main.open(main.filesPage("go:/Pictures")); return main.page.load(); }); await t.until(() => p.evaluate(() => main.page?.count?.() >= 15), 8); await t.wait(700);
        t.want(shape + ": a wall of pictures", await p.evaluate(() => !!main.page.wall));
        const keys = new Set(); for (const [what, name] of Object.entries(NAMES)) for (const marked of [0, 1, 12]) {
            const i = await p.evaluate(n => { for (let i = 0; i < main.page.count(); i++) if (main.page.item(i).at.endsWith("/" + n)) return i; return -1; }, name); if (i < 0) { t.want(`${shape}: ${name} is there`, false); continue; }
            await p.evaluate(([i, n]) => { main.marked.clear(); for (let k = 0; k < n; k++) { const f = main.page.item(k); main.marked.set(f.at, f); } main.list.go(i); main.keyed = null; main.sided(); }, [i, marked]); await t.wait(260);
            const r = await row(p); t.want(`${shape}, ${what} name, ${marked} marked: nothing lies over anything`, !r.bad.length, r.bad.join("; ")); t.want(`${shape}, ${what} name, ${marked} marked: something of the name is to be read`, r.name >= Math.min(100, 5 * name.length), JSON.stringify(r.got)); t.want(`${shape}, ${what} name, ${marked} marked: no gap beside the three dots`, !r.dots || r.dots.gap < 1 && !/\s…|…\s/.test(r.dots.text), JSON.stringify(r.dots)); keys.add(r.keys); keys.add("title " + r.title);
            if (t.words.includes("pictures") && (marked === 0 || what === "long")) await t.shot(p, `${shape}-${what}-${marked}`);
        }
        await p.evaluate(() => { main.marked.clear(); main.sided(); }); t.want(shape + ": the same buttons and the same folder beside every name", keys.size === 2, [...keys].join(" "));
        // something is being copied, beside the names of files in a list. Then it's over
        await p.evaluate(() => { main.open(main.filesPage("go:/Downloads")); return main.page.load(); }); await t.wait(500); const before = await row(p); t.want(shape + ", a list: nothing lies over anything", !before.bad.length, before.bad.join("; "));
        for (const n of [1, 1234]) { const r = (await p.evaluate(n => { for (let i = 0; i < n; i++) main.jobs.set("t" + i, {id: "t" + i, from: "go:/x", to: "box:", state: "going", size: 100, part: .3}); main.burnt(); }, n), await t.wait(150), await row(p)); t.want(`${shape}, ${n} being copied: nothing lies over anything, and it's all there`, !r.bad.length && r.got.some(x => /^30 %/.test(x)), r.bad.join("; ") + JSON.stringify(r.got)); if (t.words.includes("pictures")) await t.shot(p, `${shape}-copies-${n}`); }
        await p.evaluate(() => { for (const k of [...main.jobs.keys()]) if (k[0] === "t") main.jobs.delete(k); main.burnt(); }); await t.wait(150); const after = await row(p); t.want(shape + ": and then the buttons say what they said before", JSON.stringify(after.got) === JSON.stringify(before.got), JSON.stringify([before.got, after.got]));
    }
    t.want("nothing went wrong on the pages", !t.errors.length, t.errors.join("\n"));
};
