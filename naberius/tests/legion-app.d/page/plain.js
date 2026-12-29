// A small page without any looks: everything the shell can do, to try it. Not the app's page, that is app/ui/.
"use strict";
let at = "", items = [], here = 0, role = "";
const $ = id => document.getElementById(id);
const make = (tag, words, click) => { const e = document.createElement(tag); e.textContent = words; if (click) e.addEventListener("click", click); return e; };
const log = words => { const l = $("log"); l.textContent = (words + "\n" + l.textContent).slice(0, 2000); };
const join = (at, name) => at + (at.endsWith("/") ? "" : "/") + name;

addEventListener("DOMContentLoaded", async () => {
    Shell.onState = state;
    Shell.onScreens = s => { role = s.role; state(Shell.state()); };
    Shell.onNews = n => log("news " + n.now + (n.all ? " all" : ""));
    Shell.onTell = (what, when) => { log("told " + JSON.stringify(what) + " after " + (Shell.clock() - when).toFixed(1) + " ms"); if (what.open) open(what.open); };
    Shell.onCopy = job => bar(job);
    Shell.onShared = s => $("show").replaceChildren(make("b", s.files.map(f => f.name + " " + f.size).join(", ")), make("button", "to the PC", async () => log(JSON.stringify(await Shell.give(s.id, "box:")))), make("button", "to the Go", async () => log(JSON.stringify(await Shell.give(s.id, "go:")))), make("button", "no", () => Shell.refuse(s.id)));
    Shell.onForgot = ids => ids.forEach(id => { const e = $("c" + id); if (e) e.remove(); });
    Shell.onButton = button;
    Shell.onStick = s => log("stick " + s.x + " " + s.y);
    Shell.onTilt = t => log("tilt " + t.x + " " + t.y);
    const now = await Shell.ready;
    role = now.screens.role;
    now.copies.forEach(bar);
    tools();
    state(now.state);
    if (now.state.linked && role !== "cave") devices();
});

function state(s) {
    const m = Shell.screens();
    $("top").textContent = `${m.role} ${m.place}${m.both ? " both" : ""} ${m.me.w}x${m.me.h} · ${s.online ? "online" : s.words} · app ${s.app}, WebView ${s.webview}, Android ${s.android}`;
}

function tools() {
    const t = $("tools"), code = document.createElement("input");
    code.placeholder = "code";
    t.append(code, make("button", "link", async () => { log((await Shell.link(code.value.split(" at ")[0], code.value.split(" at ")[1])).words); devices(); }),
        make("button", "unlink", async () => log((await Shell.unlink()).words)), make("button", "devices", devices), make("button", "speak", async () => log(JSON.stringify(await Shell.speak()))),
        make("button", "tilt", () => Shell.tilt(true)), make("button", "wake", async () => log((await Shell.wake()).words)), make("button", "swap", () => Shell.swap()),
        make("button", "tell", () => log("tell " + Shell.tell({hello: role}))), make("button", "send up", async () => log(JSON.stringify(await Shell.pick("box:")))),
        ...seeTools(), ...["auto", "activity", "presentation", "off"].map(x => make("button", "2nd: " + x, () => Shell.set({second: x}))));
}

async function devices() {
    const r = await Shell.call("GET", "/look");
    if (r.status !== 200) return log(r.words || r.problem);
    at = "";
    fill(r.devices.map(d => ({name: `${d.name} (${d.state})`, kind: "folder", to: d.head + ":/", head: d.head})));
}

async function open(where) {
    const begun = Shell.clock(), r = await Shell.call("GET", "/look/list?at=" + encodeURIComponent(where));
    if (r.status !== 200) return log(r.words || r.problem);
    log(`${r.total} in ${Math.round(Shell.clock() - begun)} ms`);
    at = r.at;
    fill([...(r.up ? [{name: "..", kind: "folder", to: r.up}] : []), ...r.disks.map(d => ({name: d.name, kind: "folder", to: d.at})), ...r.items]);
}

function fill(all) {
    items = all;
    $("list").replaceChildren(...items.map((x, i) => make("li", (x.kind === "folder" ? "[" + (x.show || x.name) + "]" : (x.show || x.name) + "  " + x.size), () => { mark(i); enter(); })));
    mark(0);
}

function mark(i) {
    here = Math.max(0, Math.min(items.length - 1, i));
    [...$("list").children].forEach((e, n) => e.classList.toggle("on", n === here));
    if ($("list").children[here]) $("list").children[here].scrollIntoView({block: "nearest"});
}

const place = x => x.to || join(at, x.name);

async function enter() {
    const x = items[here];
    if (!x) return;
    if (x.head) log(JSON.stringify(await Shell.echo(x.head)));
    if (x.kind === "folder") return open(place(x));
    const s = $("show");
    s.replaceChildren();
    if (x.kind === "picture") for (const url of [Shell.small(place(x), x), Shell.picture(place(x), x)]) {
        const p = document.createElement("img");
        p.addEventListener("error", () => log("no picture"));
        p.src = url;
        s.append(p);
    } else if (x.kind === "video" || x.kind === "sound") {
        const v = document.createElement("video");
        v.controls = true;
        v.addEventListener("error", () => log("can't play: " + (v.error && v.error.code)));
        v.src = Shell.at(place(x), x);
        s.append(v);
        v.play().catch(() => {});
    } else {
        const r = await fetch(Shell.text(place(x), x));
        s.append(make("pre", (r.ok ? "" : r.status + " ") + (await r.text()).slice(0, 1000)));
    }
    s.append(make("button", "copy to the Thor", () => copy("app:")), make("button", "to the PC", () => copy("box:")), make("button", "to the Go", () => copy("go:")), make("button", "open", async () => log(JSON.stringify(await Shell.open(place(x))))), make("button", "share", () => Shell.share(place(x))));
}

async function copy(to) {
    const r = await Shell.copy(place(items[here]), to);
    log("copy: " + r.status + " " + (r.words || ""));
}

function bar(job) {
    let e = $("c" + job.id);
    if (!e) {
        e = document.createElement("div");
        e.id = "c" + job.id;
        e.append(make("span", ""), document.createElement("progress"), make("button", "stop", () => Shell.stop(job.id)), make("button", "again", () => Shell.again(job.id)), make("button", "forget", () => Shell.forget(job.id)));
        $("copies").prepend(e);
    }
    e.firstChild.textContent = `${job.name}: ${job.state} ${job.words || ""} ${Math.round(job.part * 100)} %`;
    e.children[1].value = job.part;
}

function button(b) {
    if (!b.down) return;
    if (b.name === "up" || b.name === "down") mark(here + (b.name === "up" ? -1 : 1));
    else if (b.name === "a") enter();
    else if (b.name === "x") copy("app:");
    else if (b.name === "b") { if (at) items[0] && items[0].name === ".." ? open(items[0].to) : devices(); else Shell.leave(); }
    else log("button " + b.name);
}
