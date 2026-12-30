// One press on "Check for new update" while the PC has a new version of its own to put in, and is gone for some seconds over it: what the page says meanwhile. The real page, the real shell, the real PC with its keeper.
"use strict";
module.exports = async t => {
    const {want, until, wait} = t, m = t.main, side = () => m.evaluate(() => document.getElementById("side").innerText.trim()), said = () => m.evaluate(() => document.getElementById("says").innerText);
    const row = i => m.evaluate(i => { const r = [...document.querySelectorAll("#mid .row")].find(r => +r.dataset.i === i); return r ? [r.querySelector(".less")?.innerText || "", r.querySelector(".bad") ? "red" : ""].join("|") : ""; }, i), has = (i, what, s) => until(async () => what.test(await row(i)), s);
    await t.desk("phone", {may: true, allows: true, returns: true}); await t.desk("link"); await until(() => m.evaluate(() => Shell.state().online), 30);
    await t.world("renewal", {number: 1, next: 2, size: 3_300_000, away: 6, rude: true}); await until(() => m.evaluate(() => Shell.state().online), 30); await wait(800);
    await m.evaluate(() => { main.open(main.settingsPage()); main.list.go(main.page.row("Version")); }); await t.button("a"); await has(0, /Press here/, 5); await t.button("a");
    want("the PC ends to put its own new one in: that's what the row says, and not in red", await has(0, /^Your PC (is putting its own new version in|has gone quiet)\|$/, 10), await row(0)); want("and beside it what that means for whoever waits", /One moment\.$/.test(await side()) && !await m.evaluate(() => document.querySelector("#side .bad")), await side());
    want("all of it can be read", await m.evaluate(() => { const l = document.querySelector('#mid .row[data-i="0"] .less'); return l.scrollWidth <= l.clientWidth + 1; })); want("nothing lies over the page for it", !await said(), await said());
    await until(() => m.evaluate(() => !Shell.state().online), 4); await wait(1500); want("and the note at the top doesn't say meanwhile that the PC is off or asleep", await m.evaluate(() => !!Shell.state().version.moment && !main.off.getBoundingClientRect().width)); await t.shot(m, "moment");
    want("the same press is enough", await has(0, /^1\.0\.2 is ready\|$/, 30) && await has(1, /^1\.0\.2 is ready\. Legion closes and opens again by itself\.\|$/, 5), [await row(0), await row(1), await said()]); want("and nothing went wrong meanwhile", !/didn't|doesn't/.test(await said()), await said());
    want("the PC has its new one, too", await until(async () => await t.world("number") === 2, 10));
};
