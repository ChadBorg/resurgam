// Whether the cave can really be heard: the real page, the real shell and what the Thor would play, in heard.wav. At rest, during a send, switched off, and when nobody looks.
// And whether a small loudspeaker can give it: what lies above 300 Hz, of the cave and of every sound by itself (small.js).
"use strict";
const fs = require("fs"), path = require("path"), small = require("./small.js");
module.exports = async t => {
    const {main, cave, want, until, wait, desk, shot} = t, on = (p, f, a) => p.evaluate(f, a), clock = () => on(main, () => Shell.clock());
    await on(main, () => Shell.ready); await on(cave, () => Shell.ready); const began = (await desk("began")).clock;
    // how loud it was between two moments of the shared clock: [left, right], in dB below the loudest there is. -120: nothing at all
    const loud = async (from, to) => { await until(async () => await clock() > to + 700, 30); const b = fs.readFileSync(path.join(t.out, "heard.wav")), at = ms => 44 + 4 * Math.max(0, Math.round((ms - began) * 48)), s = [0, 0]; let n = 0; for (let i = at(from); i + 4 <= Math.min(b.length, at(to)); i += 4, n++) for (const k of [0, 1]) s[k] += b.readInt16LE(i + 2 * k) ** 2; return n < 48 ? [0, 0] : s.map(v => Math.round(Math.max(-120, 10 * Math.log10(v / n / 32768 ** 2 + 1e-12)))); };
    // what a small loudspeaker leaves of it, in LUFS
    const left = async (from, to) => { await until(async () => await clock() > to + 700, 30); const b = fs.readFileSync(path.join(t.out, "heard.wav")), at = ms => 44 + 4 * Math.max(0, Math.round((ms - began) * 48)); return small.left(small.sides(b.subarray(at(from), at(to)), 2), 48000); }, within = (v, [a, z]) => v > a && v < z;
    const EARLY = 120;       // what is asked for now goes into the piece the desk is just writing, and that one began a moment ago
    // the loudest sample there has been so far
    const peak = () => { const b = fs.readFileSync(path.join(t.out, "heard.wav")); let m = 0; for (let i = 44; i + 2 <= b.length; i += 2) m = Math.max(m, Math.abs(b.readInt16LE(i))); return 20 * Math.log10(m / 32768); };
    const next = async ms => { const from = await clock(); await wait(ms); return loud(from, from + ms); }, both = (l, ok) => l.every(ok);
    const ready = await clock(); await wait(4500); const first = (() => { const b = fs.readFileSync(path.join(t.out, "heard.wav")); for (let i = 44; i + 2 <= b.length; i += 2) if (Math.abs(b.readInt16LE(i)) > 60) return began + (i - 44) / 4 / 48; return Infinity; })();
    want(`it begins at once: ${((first - ready) / 1000).toFixed(1)} s after the page`, first - ready < 3000, first);
    want("linked", (await desk("link")).ok); want("online", await until(() => on(main, () => Shell.state().online)));
    want("it's on, at 7 of 10", await on(cave, () => Shell.state().set.sound === true && Shell.state().set.volume === .7));
    const row = async name => main.evaluate(n => [...document.querySelectorAll("#mid *")].map(e => e.textContent).filter(x => x.startsWith(n) && x.length > n.length).sort((a, b) => a.length - b.length)[0], name);
    await on(main, () => document.querySelector("[aria-label=Settings]").click()); want("in the settings: the switch", await until(async () => /on/.test(await row("Sound of the cave") || ""), 5), await row("Sound of the cave")); want("and how loud", /7 of 10/.test(await row("How loud") || ""), await row("How loud")); await wait(600); await shot(main, "settings");
    await wait(12000); const rest = await next(5000); want(`at rest: two fires, one on each side (${rest} dB)`, both(rest, v => v > -42 && v < -18), rest);
    const now = await clock(), cave7 = (await left(now - 6000, now - 800)).calm; want(`and a small loudspeaker gives them: ${cave7.toFixed(1)} LUFS above 300 Hz`, within(cave7, small.CAVE), cave7);
    const sent = await clock(); want("a copy", (await on(main, () => Shell.copy("go:/Downloads/big.bin", "box:/Documents"))).status === 200);
    let most = [-120, -120]; for (let i = 0; i < 40; i++) { const l = await loud(sent + 500 * i, sent + 500 * i + 500); most = most.map((v, k) => Math.max(v, l[k])); } want(`during a send he is heard over the fires (${most} dB)`, most[0] > rest[0] + 5 && most[0] < -6, most);
    await wait(8000); await on(main, () => Shell.set({sound: false})); await wait(500); const off = await next(1500); want("switched off: nothing", both(off, v => v < -100), off);
    await on(main, () => Shell.set({sound: true})); await wait(1500); const again = await next(2500); want(`and on again (${again} dB)`, both(again, v => v > -55), again);
    await on(main, () => Shell.set({volume: .2})); await wait(800); const low = await next(2500); want(`2 of 10 is ten decibels quieter (${low} dB)`, both(low, (v, k) => v < again[k] - 6 && v > again[k] - 14), low); await on(main, () => Shell.set({volume: .7})); await wait(800);
    // "How loud" is pressed: one step more, and he turns a page, so one hears how loud it is. The line switches with this one press, so it counts from the moment its word can be read
    await wait(1500); await t.button("down"); await until(() => on(main, () => { const m = window.main; return m.list.i === m.page.row("How loud") && m.list.rows.get(m.list.i)?.word?.told !== false; }), 3); const pressed = await clock(); await t.button("a"); const page = (await left(pressed - EARLY, pressed + 1300)).most, calm = (await left(pressed - 3000, pressed - EARLY)).calm; want("pressed: 8 of 10", await until(() => on(main, () => Shell.state().set.volume === .8), 3) && /8 of 10/.test(await row("How loud") || ""), await row("How loud")); want(`and a page is heard (${page.toFixed(1)} over ${calm.toFixed(1)} LUFS)`, page > calm + 5, page); await on(main, () => Shell.set({volume: .7}));
    for (const [side, size] of [["first", t.TOP], ["second", t.LOW]]) await desk("screen", {side, ...size, seen: false}); await wait(600); const gone = await next(1500); want("nobody looks: nothing", both(gone, v => v < -100), gone);
    for (const [side, size] of [["first", t.TOP], ["second", t.LOW]]) await desk("screen", {side, ...size, seen: true}); await wait(1500); const back = await next(2500); want(`they're back (${back} dB)`, both(back, v => v > -55), back);
    // The cave is gone, and every sound comes by itself, as the page would ask for it at 7 of 10
    await cave.goto("about:blank"); await on(main, () => Shell.hush()); const names = await on(main, async () => { const {HOW, FILES, Ear} = await import("./heard.js"); await Shell.sounds(FILES); window.alone = new Ear({asleep: false, s: {}}); alone.ready = true; return Object.keys(HOW); }), wrong = [], said = [];
    for (const n of names) { await wait(350); const from = await clock(); await on(main, n => alone.says(n), n); await wait(1900); await on(main, () => { Shell.hush(undefined, 100); alone.burning = null; }); const {most} = await left(from - EARLY, from + 1850), how = small.OWN[n] || small.DEED; said.push(`${n} ${most.toFixed(1)}`); if (!within(most, how)) wrong.push(`${n} ${most.toFixed(1)}, not within ${how}`); }
    want(`a small loudspeaker gives every one of them: ${said.join(", ")}`, !wrong.length, wrong);
    for (const v of [1, .1]) { await on(main, v => Shell.set({volume: v}), v); await wait(400); const from = await clock(); await on(main, () => { alone.says("slam"); alone.says("page"); alone.says("claws"); alone.says("tear"); }); await wait(2500); const {most} = await left(from - EARLY, from + 2500); want(v === 1 ? `everything at once at 10 of 10: ${most.toFixed(1)} LUFS, and never over -1 dB (${peak().toFixed(1)})` : `at 1 of 10 still there: ${most.toFixed(1)} LUFS`, v === 1 ? peak() < -1 : within(most, [-34, -20]), most); }
    want("nothing went wrong on the way", !t.errors.length, t.errors);
};
