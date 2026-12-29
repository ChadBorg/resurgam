// Pictures of the page as it stands, both screens: at the beginning, linked, during a copy. What it's for: seeing the real page beside the real shell.
"use strict";
module.exports = async t => {
    const both = async name => { await t.wait(600); console.log(await t.shot(t.main, name + "-top"), await t.shot(t.cave, name + "-low")); };
    await both("1-unlinked");
    await t.desk("link");
    await t.wait(1500);
    await both("2-linked");
    await t.world("bend", {how: {rate: 8000000}});
    await t.main.evaluate(() => Shell.copy("go:/Downloads/big.bin", "app:"));
    await t.wait(2500);
    await both("3-copying");
    await t.world("bend", {how: {rate: 0}});
    await t.wait(4000);
    await both("4-done");
};
