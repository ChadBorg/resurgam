// Seeing another device's screen, without any looks: the hole in the page on top, and the hands on the lower one. The way it works is meant to be taken over by the app's own page.
"use strict";
addEventListener("DOMContentLoaded", () => {
    const front = document.createElement("div");        // everything that says something, over the hole
    front.id = "sight";
    document.body.append(front);
    let now = {state: "none"}, drawn = "";
    const cave = () => Shell.screens().role === "cave";

    function show(s) {
        now = s;
        const on = s.state === "on" || s.state === "again", hole = on && !cave(), what = [s.state, s.why, s.words, s.note, s.digits, s.quality, s.sound, cave()].join("|");
        document.documentElement.classList.toggle("hole", hole);        // nothing is painted any more: behind the page is the picture
        if (what === drawn) return;
        drawn = what;
        front.replaceChildren();
        if (s.state === "none") return;
        if (s.digits) front.append(make("h1", s.digits));
        if (!on || s.note || s.state === "again") front.append(make("p", s.note || s.words || s.state));
        if (!on) front.append(make("button", s.state === "over" ? "all right" : "never mind", () => Shell.unsee()));
        if (on && cave()) front.append(...hands(s));
    }

    // ------------------------------------------------ the lower screen

    function hands(s) {
        const pad = make("div", "pointer: tap, two fingers tap, two fingers move, hold and pull");
        pad.id = "pad";
        track(pad);
        const line = document.createElement("input");
        line.placeholder = "type here, it goes over there";
        line.autocapitalize = "off";
        line.autocomplete = "off";
        let had = "";                       // what stands there now has gone over already
        line.addEventListener("input", () => {
            let same = 0;
            while (same < had.length && same < line.value.length && had[same] === line.value[same]) same++;
            for (let i = same; i < had.length; i++) Shell.steer.key(14);
            if (line.value.length > same) Shell.steer.text(line.value.slice(same));
            had = line.value;
        });
        line.addEventListener("keydown", e => {
            if (e.key !== "Enter") return;
            Shell.steer.key(28);
            line.value = had = "";
        });
        const row = document.createElement("div");
        row.append(make("button", "Esc", () => Shell.steer.key(1)), make("button", "Tab", () => Shell.steer.key(15)), make("button", "Windows", () => Shell.steer.key(125)),
            ...["sharp", "even", "quick"].map(q => { const b = make("button", q, () => Shell.seeing({quality: q})); b.classList.toggle("on", s.quality === q); return b; }),
            make("button", s.sound ? "sound off" : "sound on", () => Shell.seeing({sound: !s.sound})), make("button", "close", () => Shell.unsee()));
        return [row, line, pad];
    }

    // One finger moves the pointer, a tap is a click, two fingers are the wheel or the right button, hold and then move pulls.
    function track(e) {
        const all = new Map();
        let begun = 0, far = 0, most = 0, held = false, wait = 0;
        e.style.touchAction = "none";
        e.addEventListener("pointerdown", p => {
            e.setPointerCapture(p.pointerId);
            all.set(p.pointerId, [p.clientX, p.clientY]);
            most = Math.max(most, all.size);
            if (all.size > 1) return clearTimeout(wait);
            begun = performance.now();
            far = 0;
            most = 1;
            wait = setTimeout(() => {
                if (far > 8 || most > 1) return;
                held = true;
                Shell.feel("tap");
                Shell.steer.click(0, true);
            }, 350);
        });
        e.addEventListener("pointermove", p => {
            const was = all.get(p.pointerId);
            if (!was) return;
            const dx = p.clientX - was[0], dy = p.clientY - was[1], way = Math.hypot(dx, dy);
            if (way < 1) return;            // small steps add up instead of being rounded away
            all.set(p.pointerId, [p.clientX, p.clientY]);
            far += way;
            if (all.size > 1) return Shell.steer.wheel(dx * 4, dy * 4);
            const quick = 1.6 + Math.min(2.4, way / 9);
            Shell.steer.move(dx * quick, dy * quick);
        });
        const up = p => {
            if (!all.delete(p.pointerId) || all.size) return;
            clearTimeout(wait);
            if (held) Shell.steer.click(0, false);
            else if (far < 8 && performance.now() - begun < 300) Shell.steer.click(most > 1 ? 1 : 0);
            held = false;
        };
        e.addEventListener("pointerup", up);
        e.addEventListener("pointercancel", up);
    }

    Shell.onSight = show;
    Shell.onNumbers = n => { if (cave()) log(`${n.hz} a second, ${n.ms} ms, ${n.mbit} Mbit`); };
    Shell.onSeen = s => log("seen: " + s.state + " " + (s.words || ""));
    Shell.onHe = h => log(h.here ? "he is here" : "he is on: " + h.at);
    Shell.onTear = t => log(`a tear from ${t.from} to ${t.to} in ${Math.round(t.at - Shell.clock())} ms`);
    window.seeTools = () => [make("button", "see the PC", async () => log((await Shell.see("box")).words)), make("button", "see the Go", async () => log((await Shell.see("go")).words)),
        make("button", "others may press here", async () => log((await Shell.allow("touch")).words)), make("button", "nobody may look", () => Shell.set({shown: false})), make("button", "others may look", () => Shell.set({shown: true})), make("button", "hold Home", async () => log((await Shell.assistant()).words))];
});
