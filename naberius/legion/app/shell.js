// The page's side of the shell: window.Shell. What it can do stands in SHELL.md. The other side is Shell.java; between them runs one
// line that Android gives to this page alone.
"use strict";
(() => {
    for (const way of ["RTCPeerConnection", "webkitRTCPeerConnection"]) delete window[way];     // the one way out that the rules for the page don't close
    const FILES = "https://files.legion.local", MOST = 256 * 1024;
    const events = ["News", "State", "Copy", "Screens", "Tell", "Button", "Stick", "Tilt", "Forgot", "Shared", "Words", "Sense", "Sight", "Numbers", "Seen", "He", "Tear", "Given", "Tight", "Keyboard", "Rings"];
    const mark = Math.random().toString(36).slice(2, 10);
    let line = null, shift = 0, best = Infinity, number = 0, version = 0, played = 0;
    let state = {linked: false, online: false, look: true, why: "", words: "", can: {speak: false, wake: false, notify: false, tilt: false, hold: false, fire: false},
        set: {swapab: false, second: "auto", feel: true, sound: true, volume: 0.7, drives: true, hold: false}, version: {number: 0, date: "", there: 0, may: false, step: "", words: "", new: []}, app: "", webview: "", android: 0, fake: false};
    let screens = {role: "only", place: "top", both: false, me: {w: 0, h: 0, density: 1, hz: 60}, other: null, hinge: null, swapped: false};
    let sight = {state: "none"}, seen = {state: "none"}, he = {here: true, at: ""};
    const jobs = new Map(), shares = new Map(), waiting = new Map(), early = [], hears = {}, kept = {};
    let begun;
    const ready = new Promise(done => { begun = done; });

    // ------------------------------------------------ the line

    const post = what => { if (line) line.postMessage(JSON.stringify(what)); else early.push(what); };

    const ask = (what, more) => new Promise(done => {
        const n = ++number;
        waiting.set(n, done);
        post({do: what, n, with: more || {}});
    });

    const tell = (what, more) => post({do: what, with: more || {}});

    addEventListener("message", e => {
        if (e.data !== "legion" || !e.ports || !e.ports.length) return;
        e.stopImmediatePropagation();
        line = e.ports[0];
        line.onmessage = heard;
        begin();
    });

    async function begin() {
        for (let i = 0; i < 8; i++) await clocked();
        const now = await ask("hello");
        version = now.version;
        state = now.state;
        screens = now.screens;
        for (const job of now.copies) jobs.set(job.id, job);
        if (now.sight.state !== "none") say("Sight", sight = now.sight);
        if (now.seen.state !== "none") say("Seen", seen = now.seen);
        if (!now.he.here) say("He", he = now.he);
        begun({state, screens, copies: copies(), sight, seen, he, has: now.has});
        for (const what of early.splice(0)) post(what);
    }

    // The quickest of some questions tells best what the time is on the other side.
    async function clocked() {
        const a = performance.now(), there = (await ask("clock")).clock, b = performance.now();
        if (b - a > best) return;
        best = b - a;
        shift = there - (a + b) / 2;
    }

    addEventListener("visibilitychange", () => {
        if (document.hidden || !line) return;
        best = Infinity;                    // the clocks may have stood still for different times
        (async () => { for (let i = 0; i < 6; i++) await clocked(); })();
    });

    function heard(e) {
        const m = JSON.parse(e.data);
        if (m.n) {
            const done = waiting.get(m.n);
            waiting.delete(m.n);
            if (done) done(m.got);
            return;
        }
        switch (m.on) {
            case "news": say("News", m.with); break;
            case "state": say("State", state = m.with); break;
            case "screens": say("Screens", screens = m.with); break;
            case "copy": jobs.set(m.with.id, m.with); say("Copy", m.with, m.when); break;
            case "shared": shares.set(m.with.id, m.with); say("Shared", m.with); break;
            case "given":
                shares.delete(m.with);
                if (kept.Shared) kept.Shared = kept.Shared.filter(x => x[0].id !== m.with);
                say("Given", m.with);
                break;
            case "words": say("Words", m.with); break;
            case "forgot": for (const id of m.with) jobs.delete(id); say("Forgot", m.with); break;
            case "tell": say("Tell", m.with, m.when); break;
            case "button": say("Button", m.with); break;
            case "stick": say("Stick", m.with); break;
            case "sense": say("Sense", m.with); break;
            case "tilt": say("Tilt", m.with); break;
            case "tight": say("Tight"); break;
            case "keyboard": if (hears.Keyboard) say("Keyboard", m.with); break;      // only now: later nobody has asked for it any more
            case "sight": say("Sight", sight = m.with); break;
            case "seen": say("Seen", seen = m.with); break;
            case "he": say("He", he = m.with); break;
            case "tear": say("Tear", m.with); break;
            case "numbers": say("Numbers", m.with); break;
            case "rings": if (hears.Rings) say("Rings", m.with); break;
        }
    }

    // ------------------------------------------------ events

    // What comes before there is somebody to hear it waits. Of the things that only count now, the newest.
    const only = {State: 1, Screens: 1, Stick: 1, Tilt: 1, Sense: 1, Sight: 1, Numbers: 1, Seen: 1, He: 1};

    function say(name, what, when) {
        if (hears[name]) return call(hears[name], what, when);
        if (name === "Tell" && what && what.bone) return;       // a knock is a moment: whoever wasn't there didn't hear it
        const q = kept[name] = kept[name] || [];
        if (only[name] || name === "News" && what.all) q.length = 0;
        if (name === "Copy") {              // of each copy the last word
            const old = q.findIndex(x => x[0].id === what.id);
            if (old >= 0) q.splice(old, 1);
        }
        q.push([what, when]);
        if (q.length > 500) q.shift();
    }

    // A mistake in the page's own function doesn't stop the line.
    function call(f, what, when) {
        try {
            f(what, when);
        } catch (e) {
            setTimeout(() => { throw e; });
        }
    }

    // ------------------------------------------------ what the page uses

    const copies = () => [...jobs.values()].sort((a, b) => b.made - a.made);
    const well = s => { s = String(s); return s.toWellFormed ? s.toWellFormed() : s; };
    const file = (kind, where, item) => FILES + "/" + kind + "?w=" + encodeURIComponent(well(where)) + (item ? "&v=" + encodeURIComponent(typeof item === "object" ? (item.time || 0) + "-" + (item.size || 0) : well(item)) : "");

    const Shell = {
        get version() { return version || 3; },
        ready,
        state: () => state,
        screens: () => screens,
        copies,
        shares: () => [...shares.values()],
        clock: () => performance.now() + shift,
        call: (method, path, body, more) => ask("call", {method: String(method), path: String(path), body: body || undefined, patience: more && more.patience || 15}),
        wake: () => ask("wake"),
        echo: head => ask("echo", {head: String(head)}),
        at: (where, item) => file("at", where, item),
        picture: (where, item) => file("picture", where, item),
        small: (where, item) => file("small", where, item),
        text: (where, item) => file("text", where, item),
        copy: (from, to, id) => ask("copy", {from: (Array.isArray(from) ? from : [from]).map(String), to: String(to), id: String(id || "")}),
        stop: (id, all) => ask("stop", {id: String(id), all: !!all}),
        again: id => ask("again", {id: String(id)}),
        forget: id => ask("forget", {id: id === undefined ? "" : String(id)}),
        row: words => tell("row", {row: String(words)}),
        rows: () => ask("rows"),
        open: what => ask("open", {what: String(what)}),
        share: what => ask("open", {what: String(what), share: true}),
        pick: to => ask("pick", {to: String(to)}),
        give: (id, to) => ask("give", {id: String(id), to: String(to)}),
        refuse: id => ask("refuse", {id: String(id)}),
        assistant: () => ask("assistant"),
        see: head => ask("see", {head: String(head)}),
        unsee: () => tell("unsee"),
        sight: () => sight,
        seen: () => seen,
        hide: () => tell("hide"),
        show: head => ask("show", {head}),
        he: () => he,
        come: () => tell("come"),
        allow: what => ask("allow", {what: String(what)}),
        seeing: how => ask("sight", how),
        veil: on => tell("veil", {on: !!on}),
        steer: Object.freeze({
            move: (x, y) => tell("steer", {what: "move", x: Math.round(x), y: Math.round(y)}),
            wheel: (x, y) => tell("steer", {what: "wheel", x: Math.round(x), y: Math.round(y)}),
            click: (button, down) => {
                if (down !== false) tell("steer", {what: "click", button, down: true});
                if (down !== true) tell("steer", {what: "click", button, down: false});
            },
            key: (code, down) => tell("steer", {what: "key", key: code, down: down === undefined ? -1 : down ? 1 : 0}),
            text: words => tell("steer", {what: "text", text: String(words).slice(0, 4000)})
        }),
        speak: () => ask("speak"),
        feel: what => tell("feel", {what: String(what)}),
        glows: how => { if (state.can.fire) tell("glows", how); },
        flare: (what, how) => { if (state.can.fire) tell("flare", {...how, what: String(what)}); },
        rings: on => tell("rings", {on: !!on}),
        sounds: names => ask("sounds", {names: [...names].map(String)}),
        sound: (name, how) => {
            const id = mark + ++played;
            tell("sound", {...how, id, name: String(name)});
            return id;
        },
        tune: (id, how) => tell("tune", {...how, id: String(id)}),
        hush: (id, fade) => tell("hush", {id: id === undefined ? "" : String(id), fade}),
        vibrate: ms => tell("vibrate", {ms: Math.round(ms)}),
        log: words => tell("log", {words: String(words).slice(0, 500)}),
        leave: () => tell("leave"),
        link: (code, address) => ask("link", {code: String(code), at: address ? String(address) : ""}),
        unlink: async () => {
            const r = await ask("unlink");
            jobs.clear();
            try { localStorage.clear(); } catch (e) { /* there was none */ }
            return r;
        },
        has: record => ask("has", {has: JSON.stringify(record)}),
        swap: () => tell("swap"),
        update: what => ask("update", {what: String(what)}),
        tilt: on => tell("tilt", {on: !!on}),
        sense: on => tell("sense", {on: !!on}),
        set: more => ask("set", more),
        tell: what => {
            const words = JSON.stringify(what);
            if (!screens.both || words === undefined || words.length > MOST) return false;
            tell("tell", {what, when: Shell.clock()});
            return true;
        }
    };
    for (const name of events) Object.defineProperty(Shell, "on" + name, {
        enumerable: true,
        get: () => hears[name] || null,
        set: f => {
            hears[name] = typeof f === "function" ? f : null;
            if (hears[name] && kept[name]) for (const [what, when] of kept[name].splice(0)) call(hears[name], what, when);
        }
    });
    Object.defineProperty(window, "Shell", {value: Object.freeze(Shell)});

    // A text field needs the keyboard, and that belongs to the screen that was touched last. The shell brings it here.
    addEventListener("focusin", e => {
        const t = e.target;
        if (t && (t.tagName === "TEXTAREA" || t.isContentEditable || t.tagName === "INPUT" && !/^(button|checkbox|radio|range|color|file|image|reset|submit)$/.test(t.type))) tell("focus");
    });

    fetch("/hello");                        // here I am
})();
