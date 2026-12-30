// The PC's own window onto another screen (legion/sight.html) without a browser: its real script, a pretend mouse, keyboard and controller, and a pretend other side
// that notes what is held down. Whatever happens in between, nothing may stay pressed over there. window.mjs SIGHT.HTML [SEED [RUNS]]
import fs from "node:fs"
import vm from "node:vm"
const src = fs.readFileSync(process.argv[2], "utf8"), code = src.slice(src.indexOf("<script>") + 8, src.lastIndexOf("</script>"));
let seed = +(process.argv[3] || 29); const runs = +(process.argv[4] || 3000), rnd = () => (seed = Math.imul(seed, 1103515245) + 12345 & 0x7fffffff) / 2147483648, pick = n => Math.floor(rnd() * n);
function world() {
    const on = {}, hears = {}, far = {held: new Set(), pad: 0, out: false}; let clock = 1000, every = [];
    const any = () => new Proxy(function () {}, {get: (t, k) => k === Symbol.toPrimitive ? () => 0 : any(), set: () => true, apply: () => any(), construct: () => any()});
    const canvas = () => ({getContext: () => any(), focus() {}, requestPointerLock() { doc.pointerLockElement = this; return Promise.resolve(); }});
    const doc = {getElementById: canvas, addEventListener: (n, f) => (hears[n] ||= []).push(f), documentElement: {requestFullscreen: async () => {}}, fullscreenElement: null, pointerLockElement: null, exitPointerLock() { this.pointerLockElement = null; }, hasFocus: () => g.focus, hidden: false};
    const g = {focus: true, pads: [], doc, far};
    class Socket { constructor() { this.readyState = 1; g.line = this; } close() { this.readyState = 3; none(); } send(d) { if (typeof d === "string") return; const v = new DataView(d.buffer), k = d[0], p = new DataView(d.buffer, 16); heard(k, p, d.length - 16); } }
    const none = () => { far.held.clear(); far.pad = 0; far.out = false; }, put = (w, down) => down ? far.held.add(w) : far.held.delete(w);
    function heard(k, p, n) {
        if (k === 16) { far.pad = p.getUint32(0); far.out = false; for (let i = 4; i < 14; ++i) if (p.getUint8(i)) far.out = true; }
        if (k === 17) { const w = p.getUint8(0), f = p.getUint8(1); if (w === 3) { for (const x of [...far.held]) if (x.startsWith("finger")) far.held.delete(x); } else if (w <= 2) put("finger " + f, w !== 2); else if (w > 8) put("mouse button " + (w - 9 >> 1), w % 2 === 1); }
        if (k === 20) put("key " + p.getUint16(0), p.getUint8(2) === 1);
        if (k === 24) none();
    }
    const c = {document: doc, location: {hash: "#x", host: "nowhere"}, history: {replaceState() {}}, performance: {now: () => clock}, navigator: {getGamepads: () => g.pads, keyboard: {lock: async () => {}}}, screen: {width: 1920, height: 1080}, devicePixelRatio: 1, innerWidth: 1920, innerHeight: 1080, addEventListener: (n, f) => (on[n] ||= []).push(f),
        requestAnimationFrame() {}, setTimeout() { return 0; }, clearTimeout() {}, setInterval: f => every.push(f), WebSocket: Socket, VideoDecoder: class { static async isConfigSupported() { return {supported: true}; } configure() { this.state = "configured"; } decode() {} close() { this.state = "closed"; } }, EncodedVideoChunk: class {}, AudioContext: any(), AudioDecoder: any(), TextEncoder, TextDecoder, DataView, ArrayBuffer, Uint8Array, BigInt, console, close() {}};
    vm.createContext(c); vm.runInContext("(function(){" + code.replace(/\}\)\(\);\s*$/, "})(); globalThis.T = {come, shot() { frame = {displayWidth: 1280, displayHeight: 720, close() {}}; W = 1920; H = 1080; open_ = shown = true; }}; })();"), c);
    g.fire = (n, e = {}) => { for (const f of on[n] || []) f({preventDefault() {}, button: 0, buttons: 0, pointerId: 1, pointerType: "mouse", clientX: 900, clientY: 500, movementX: 0, movementY: 0, ...e}); };
    g.see = n => { for (const f of hears[n] || []) f({}); }; g.time = ms => { clock += ms; }; g.tick = () => { clock += 4; for (const f of every) f(); };
    g.shape = where => { const b = new TextEncoder().encode(JSON.stringify({codec: "h264", w: 1280, h: 720, fps: 60, where, turn: 0, steer: where === "top" ? ["touch", "text", "keys"] : ["pad", "touch", "mouse", "keys", "text"]})), r = new Uint8Array(16 + b.length); r[0] = 1; r.set(b, 16); c.T.come({data: r.buffer}); };
    g.state = s => c.T.come({data: JSON.stringify({state: s, words: ""})}); g.shot = () => c.T.shot(); g.none = none;
    g.what = () => [...far.held, ...(far.pad ? ["pad " + far.pad.toString(16)] : []), ...(far.out ? ["a stick"] : [])].sort().join(", ");
    g.begin = async where => { await 0; for (let i = 0; i < 20; ++i) await 0; g.line.onopen(); g.shape(where); g.state("on"); g.shot(); g.tick(); };
    return g;
}
let bad = 0, tried = 0; const want = (what, got, need) => { ++tried; if (got !== need) { ++bad; console.log(`WRONG ${what}\n      got  [${got}]\n      not  [${need}]`); } };
const pad = (b, x = 0) => ({connected: true, mapping: "standard", axes: [x, 0, 0, 0], buttons: Array.from({length: 17}, (_, i) => ({pressed: b.includes(i), value: b.includes(i) ? 1 : 0}))});
(async () => {
    let g = world(); await g.begin("desktop");
    g.fire("pointermove"); g.fire("pointerdown", {buttons: 1}); want("the mouse drags", g.what(), "mouse button 0"); g.focus = false; g.fire("blur"); want("the window loses the keys in a drag", g.what(), "");
    g = world(); await g.begin("game"); g.fire("pointerdown", {buttons: 1}); g.fire("pointerup"); g.fire("pointermove", {movementX: 5}); g.fire("pointerdown", {buttons: 1}); want("in a game, caught mouse: shooting", g.what(), "mouse button 0"); g.focus = false; g.fire("blur"); want("... and the window loses the keys; the mouse never moved over it before it was caught", g.what(), "");
    g = world(); await g.begin("game"); g.fire("pointermove"); g.fire("pointerdown", {buttons: 1}); g.fire("pointerup"); g.fire("pointerdown", {buttons: 1}); g.fire("blur"); want("the same after the mouse has moved over it once", g.what(), "");
    g = world(); await g.begin("game"); g.fire("pointermove"); g.fire("pointerdown", {buttons: 1}); g.fire("pointerup"); g.fire("pointerdown", {buttons: 1}); g.shape("desktop"); g.fire("pointerup"); want("the game ends while shooting", g.what(), "");
    g = world(); await g.begin("desktop"); g.fire("keydown", {code: "KeyW", key: "w"}); g.fire("keydown", {code: "ShiftLeft", key: "Shift"}); want("keys", g.what(), "key 17, key 42"); g.state("calling"); want("the line breaks with keys held", g.what(), ""); g.state("on"); g.fire("keydown", {code: "KeyW", key: "w", repeat: true}); want("back, W still held", g.what(), ""); g.fire("keyup", {code: "KeyW"}); g.fire("keydown", {code: "KeyW", key: "w"}); want("the next press counts", g.what(), "key 17");
    g = world(); await g.begin("game"); g.pads = [pad([0], 1)]; g.tick(); want("a controller at the PC", g.what(), "a stick, pad 1"); g.focus = false; g.fire("blur"); g.tick(); want("another window in front, A held", g.what(), ""); g.pads = [pad([0], 1)]; g.focus = true; g.tick(); want("back with A held: it counts again", g.what(), "a stick, pad 1"); g.pads = [null]; g.tick(); want("the controller is unplugged", g.what(), "");
    g.pads = [pad([]), pad([1])]; g.tick(); want("two controllers", g.what(), "pad 2"); g.pads = [pad([])]; g.tick(); want("one of them goes", g.what(), "");
    const how = {}, KEYS = [["KeyW", "w"], ["ShiftLeft", "Shift"], ["Escape", "Escape"], ["Enter", "Enter"], ["MetaLeft", "Meta"]];
    for (let r = 0; r < runs; ++r) {
        const did = []; g = world(); let where = ["desktop", "game", "top"][pick(3)]; await g.begin(where); did.push(where); let buttons = 0, keys = new Set(), fingers = new Set(), b = [], x = 0, on = true; const seen = () => g.focus && !g.doc.hidden;
        for (let i = 3 + pick(12); i; --i) switch (pick(11)) {
            case 0: case 1: { const n = pick(3), bit = [1, 4, 2][n]; if (buttons & bit) { buttons &= ~bit; did.push("mouse up " + n); if (seen()) g.fire(buttons ? "pointermove" : "pointerup", {button: n, buttons}); } else { const first = !buttons; buttons |= bit; did.push("mouse down " + n); if (seen()) g.fire(first ? "pointerdown" : "pointermove", {button: n, buttons}); } break; }
            case 2: did.push("mouse moves"); if (seen()) g.fire("pointermove", {buttons, movementX: 3}); break;
            case 3: { const k = KEYS[pick(5)], d = !keys.has(k[0]); d ? keys.add(k[0]) : keys.delete(k[0]); did.push((d ? "key " : "key up ") + k[0]); if (seen()) g.fire(d ? "keydown" : "keyup", {code: k[0], key: k[1]}); break; }
            case 4: { const f = 5 + pick(3), d = !fingers.has(f); d ? fingers.add(f) : fingers.delete(f); did.push((d ? "finger " : "finger up ") + f); if (seen()) g.fire(d ? "pointerdown" : "pointerup", {pointerId: f, pointerType: "touch"}); break; }
            case 5: b = [[], [0], [1], [6], [9], [0, 9]][pick(6)]; x = pick(2); did.push("controller " + b + " " + x); g.pads = [pad(b, x)]; g.tick(); break;
            case 6: g.focus = !g.focus; did.push(g.focus ? "focus" : "blur"); g.fire(g.focus ? "focus" : "blur"); if (!g.focus) { fingers.clear(); g.tick(); if (g.what()) { how["still pressed behind another window: " + g.what().replace(/\d+/g, "#")] ||= did.join(", "); g.none(); } } break;
            case 7: g.doc.hidden = !g.doc.hidden; did.push(g.doc.hidden ? "hidden" : "to be seen"); g.see("visibilitychange"); if (g.doc.hidden && g.focus) { g.focus = false; g.fire("blur"); } break;
            case 8: if (where !== "top") where = ["desktop", "game"][pick(2)]; did.push("over there " + where); g.shape(where); break;
            case 9: on = !on; did.push(on ? "line back" : "line breaks"); if (!on) g.none(); g.state(on ? "on" : "calling"); if (on) { g.shape(where); g.shot(); } break;
            default: g.time(100); g.tick();
        }
        did.push("all let go"); g.pads = [pad([])];
        if (seen()) { if (buttons) g.fire("pointerup", {buttons: 0}); for (const k of keys) g.fire("keyup", {code: k}); for (const f of fingers) g.fire("pointerup", {pointerId: f, pointerType: "touch"}); }
        g.tick(); if (g.what() && g.line.readyState === 1) { const k = "stays pressed: " + g.what().replace(/\d+/g, "#"); how[k] ||= did.join(", "); }
    }
    for (const k in how) { ++bad; console.log(`WRONG ${k}\n      after: ${how[k]}`); }
    console.log(bad ? `WRONG: ${bad}` : `the PC's own window: ${tried} cases and ${runs} runs in any order, nothing stays pressed`); process.exit(bad ? 1 : 0);
})();
