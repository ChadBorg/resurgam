import QtQuick
import QtCore
import QtQuick.Window
import org.kde.layershell as LayerShell

// A small see-through window that travels with the bat. Covering the whole
// screen instead would make the graphics chip redraw all of it every frame.
Window {
    id: win
    readonly property size area: host.recording ? Qt.size(1280, 720) : Qt.size(screen.width, screen.height)
    readonly property real cell: host.zoom > 0 ? host.zoom : host.recording && host.armsTest !== "" ? 7 : Math.round(Math.min(area.width, area.height) / 720 * 11) / 2
    readonly property real u: cell / 6
    readonly property real batY: host.recording ? height / 2 : 31 * cell            // where he is inside the window
    readonly property real perchX: Math.max(12 * cell, Math.min(area.width - 12 * cell, area.width * (host.recording ? .5 : keep.perchAt)))
    readonly property real perchY: area.height - 48 - 6 * cell
    property bool talking: false                // the bubble is open
    property bool away: false                   // hidden until called
    property bool sent: false                   // you sent him away, so he doesn't come back by himself either
    property real shade: 1                      // the three-headed one can't fly, so he fades in
    NumberAnimation { id: fadeBack; target: win; property: "shade"; from: 0; to: 1; duration: 500 }
    property bool peeking: false                // called from away: growing from bones, but not whole yet
    readonly property bool resting: !talking && bat.perched

    LayerShell.Window.scope: "naberius"
    LayerShell.Window.layer: resting ? LayerShell.Window.LayerTop : LayerShell.Window.LayerOverlay     // never over a full-screen video or game
    LayerShell.Window.anchors: LayerShell.Window.AnchorTop | LayerShell.Window.AnchorLeft
    LayerShell.Window.exclusionZone: -1
    LayerShell.Window.keyboardInteractivity: LayerShell.Window.KeyboardInteractivityNone
    width: host.recording ? area.width : Math.ceil(42 * cell); height: host.recording ? area.height : Math.ceil(54 * cell)     // room for the seal, the burst and the door
    visible: false; color: host.recording ? host.back : "transparent"
    flags: Qt.FramelessWindowHint
    title: "Naberius"
    onWidthChanged: touchable()
    function touchable() { if (!host.recording) host.touchArea(win, Qt.rect(width / 2 - 7 * cell, batY - 9 * cell, 14 * cell, 17 * cell)); }

    Settings { id: keep; category: "bat"; property real perchAt: .955; property bool batteryTips: true }

    Component.onCompleted: {
        host.choose(win); host.choose(bubble);
        if (host.zoom > 0) { bat.place(area.width / 2, area.height / 2, true); bat.spread = true; } else if (host.spellTest) bat.place(perchX, perchY, true); else if (host.demo || host.recording) { enter(); lap(); } else { bat.mood = "asleep"; bat.place(perchX, perchY, true); bye.restart(); }
        follow(); visible = true; touchable();
    }

    // ------------------------------------------------------------ moving about
    function follow() {                         // the window moves in whole steps; the bat makes up the rest inside it
        if (host.recording) { view.x = bat.px - view.width / 2; view.y = bat.py - view.height / 2; return; }
        const left = bat.px - width / 2, top = bat.py - batY, l = Math.floor(left), t = Math.floor(top);
        host.moveTo(win, l, t); view.x = width / 2 - view.width / 2 + left - l; view.y = batY - view.height / 2 + top - t;
    }
    readonly property var perch: ({ x: perchX, y: perchY })
    function enter() { bat.place(area.width + 16 * cell, area.height * .3, false); }
    function hop() { bat.go([{ x: perchX - 5 * cell, y: perchY - 17 * cell, speed: 620 }, perch], true); }
    function hover() { if (lapping || bat.hound || bat.turning) return; bat.go([{ x: perchX, y: perchY - 24 * cell, speed: 620 }], false); }
    property bool lapping: false                // a lap is finished before anything else moves it
    // Mending: he flies up and chants. No bubble until it is done, unless he needs a yes or no.
    readonly property real castX: Math.max(20 * cell, Math.min(area.width - 20 * cell, perchX))
    readonly property real castY: perchY - 14.5 * cell
    function castSpell() {
        think.stop(); fade.stop(); nap.stop(); voice.cancel(); bubble.open = false; gone.restart(); lapping = false;
        bat.mood = "working"; bat.cast(); bat.go([{ x: castX, y: castY, speed: 560 }], false);
    }
    function reveal() {                         // the spell is over: land and say how it went
        bat.mood = brain.mended ? "happy" : "calm"; calm.restart(); settle(); if (host.recording) return; bubble.status = ""; bubble.visible = true; bubble.open = true; talking = true; bubble.focusField(); fade.restart();
    }
    function settle() { if (!bat.turning && !bat.perched && !lapping) bat.go([perch], true); }
    function lap() {
        const w = area.width, h = area.height; lapping = true;
        bat.go([{ x: w * .74, y: h * .2 }, { x: w * .4, y: h * .58 }, { x: w * .13, y: h * .4 }, { x: w * .24, y: h * .16 }, { x: w * .52, y: h * .3 }, { x: w * .8, y: h * .62 }, { x: w * .9, y: h * .3 }, perch], true);
    }

    Flyer {
        id: bat
        cell: win.cell
        onLanded: { win.lapping = false; if (win.going) win.leave(); }
        onSwallowed: if (host.gateHow.endsWith("slip")) slip(true); else if (host.gateTest) quitter.start(); else if (win.away) { win.visible = false; bat.place(win.perchX, win.perchY, true); bat.mood = "calm"; if (win.lent) back.restart(); }
        onResolved: win.reveal()
        onFaded: win.reveal()
        onTurned: { win.settle(); if (!win.talking) nap.restart(); }
    }
    BatView {
        id: view
        flyer: bat
        width: Math.ceil(41 * bat.cell); height: Math.ceil((bat.taken ? 61 : 30) * bat.cell)
        layer.enabled: true; layer.samples: 4       // smooth edges when he leans
        opacity: bubble.lookingAway ? 0 : win.shade
        MouseArea {
            anchors.centerIn: parent; width: 14 * win.cell; height: 17 * win.cell
            acceptedButtons: Qt.LeftButton | Qt.RightButton; cursorShape: Qt.PointingHandCursor
            property point from; property bool dragging: false
            onPressed: m => { from = Qt.point(m.x, m.y); dragging = false; }
            onPositionChanged: m => {
                if (!(pressedButtons & Qt.LeftButton)) return;
                if (!dragging && Math.hypot(m.x - from.x, m.y - from.y) < 10 * win.u) return;
                if (!dragging) { dragging = true; win.lapping = false; win.shut(); bat.mood = "awake"; }
                bat.go([{ x: bat.px + m.x - width / 2, y: bat.py + m.y - height / 2, speed: 2600 }], false);
            }
            onReleased: m => {                  // it drops onto the taskbar where you let go
                if (!dragging) return;
                dragging = false; keep.perchAt = bat.px / win.area.width; bat.mood = "calm"; win.settle(); nap.restart();
            }
            onClicked: m => { if (dragging) return; if (m.button === Qt.RightButton) win.openMenu(); else win.call(); }
        }
    }
    BatView {                                   // the seal, and all the loose light. He never covers it.
        spell: true; sparks: true; flyer: bat; visible: bat.casting || bat.lively
        x: view.x; y: view.y; width: view.width; height: view.height; opacity: view.opacity
    }
    function step(dt) { bat.step(dt); follow(); if (host.demo || host.recording) script(dt); }
    FrameAnimation {
        running: !host.recording && win.visible && bat.lively
        onTriggered: win.step(host.even(frameTime, win))
    }
    Timer {                                     // sitting still it only needs to know when to blink
        running: win.visible && !bat.lively && (bat.mood !== "asleep" || host.demo); repeat: true; interval: 50
        onTriggered: win.step(.05)
    }

    // ---------------------------------------------------------------- talking
    function call(typed) {                     // typed: the question is already there, so the microphone stays off
        if (brain.busy) { brain.stop(); return; }
        if (bat.casting) return;                // the spell is landing
        if (voice.listening) { voice.finish(); return; }
        const wasAway = away || !win.visible;
        nap.stop(); fade.stop(); going = brief = visiting = false;
        if (wasAway) comeBack();
        else if (bat.perched && !talking && !bat.taken) { bat.mood = "awake"; hop(); }
        claim(true); calm.restart();
        bubble.mode = "talk"; bubble.you = ""; bubble.says = ""; bubble.status = ""; bubble.ask = null; bubble.shot = bubble.code = bubble.file = ""; bubble.plainly = false; bubble.clearField();
        bubble.visible = true; bubble.open = true; talking = true; bubble.focusField();
        if (typed) return;
        if (voice.ready()) voice.listen(); else bubble.says = "I can't hear yet, but you can type.";
    }
    // Three quick presses of Y1: only his emblem, already listening. If he is sitting here, he goes into it and comes back out of it.
    property bool inside: false
    function quickly() {
        if (host.demo || host.recording) return;
        if (talking || bat.casting) { call(); return; }
        if (!quick.on && visible && !away && !bat.taken) { inside = true; nap.stop(); lapping = false; visible = false; }
        quick.summon(); claim(true);
    }
    function outAgain() {
        if (!inside) return;
        inside = false; if (away) return;
        bat.place(perchX, perchY, true); bat.mood = "calm"; follow(); visible = true; touchable(); fadeBack.restart(); nap.restart(); bye.restart();
    }
    Game {
        id: quick
        desktop: true; transientParent: null
        onLeft: win.outAgain()
        onTooMuch: (what, about) => {           // a repair or a question needs all of him
            if (win.inside) win.outAgain(); else win.comeBack();
            nap.stop(); fade.stop(); bubble.mode = "talk"; bubble.you = quick.asked; bubble.says = bubble.status = bubble.shot = bubble.code = ""; bubble.ask = null;
            bubble.visible = true; bubble.open = true; win.talking = true;
            if (what === "question") win.question(about.id, about.what, about.detail); else win.castSpell();
        }
    }
    function question(id, what, detail) {
        think.stop(); bubble.status = ""; bubble.ask = { id: id, what: what, detail: detail }; if (bat.casting) bat.hushed = true; else { bat.mood = "awake"; calm.restart(); settle(); }
        bubble.visible = true; bubble.open = true; talking = true;
    }
    function comeBack() {
        const through = lent; away = sent = lent = false;
        if (bat.taken && bat.breakFree()) { shade = 1; touchable(); bat.mood = "awake"; return; }       // just in time
        if (through) { comeOut(); return; }
        if (bat.hound) { bat.place(perchX, perchY, true); follow(); win.visible = true; touchable(); bat.mood = "awake"; fadeBack.restart(); return; }
        shade = 1; enter(); follow(); win.visible = true; touchable(); bat.mood = "awake"; bat.go([{ x: perchX - 14 * cell, y: perchY - 30 * cell }, perch], true);
    }
    // Nobody has needed him for a while, or you sent him away: a door opens behind him and he is dragged through it.
    property bool going: false                  // he sits down first
    function leave() { if (!bat.perched && !bat.hound) { going = true; return; } going = false; away = true; nap.stop(); bat.beTaken(); claim(false); }
    // There is only one of him for all devices. While the mother box says that he's on another one, he isn't here: he goes through a door by himself, and comes out of one when he's needed here.
    // In doubt he's here, and while a game runs nothing of this is to be seen.
    property bool lent: false                   // that's why he's away
    function claim(here) { if (!host.demo && !host.recording) legion.claim(here); }
    function free() { return !talking && !peeking && !inside && !going && !lapping && !quick.on && !pages.active && later === "" && !brain.busy && !voice.listening && !bat.casting && !bat.turning && !bat.taken && !legion.playing(); }
    function comeOut() { away = false; shade = 1; bat.place(perchX, perchY, true); bat.slip(true); follow(); win.visible = true; touchable(); bat.mood = "awake"; calm.restart(); nap.restart(); bye.restart(); }
    function goOver() { nap.stop(); away = lent = true; bat.mood = "calm"; bat.slip(false); }
    function whereabouts() {
        if (host.demo || host.recording) return;
        if (legion.elsewhere === "") { if (lent && free()) { lent = false; comeOut(); } }
        else if (visible && !away && !stay.running && (bat.perched || bat.hound) && free()) goOver();
    }
    Timer { interval: 5000; repeat: true; running: legion.elsewhere === "" ? win.lent : win.visible && !win.away; onTriggered: win.whereabouts() }
    Timer { id: back; interval: 900; onTriggered: win.whereabouts() }
    // Something goes from one device to another, and the air tears open on both at the same moment. Here he takes it through his door, or comes out of it with what has arrived.
    function carry(from, to) {
        if (sent || !free()) return;
        if (from === "go" && visible && !away && (bat.perched || bat.hound)) goOver();
        else if (to === "go" && away) { stay.restart(); lent = false; comeOut(); bringer = from; brings.restart(); }
    }
    property string bringer: ""
    Timer { id: rip; property string from; property string to; onTriggered: win.carry(from, to) }
    Timer { id: stay; interval: 7000; onTriggered: win.whereabouts() }
    Timer { id: brings; interval: 2800; onTriggered: if (!win.talking && !win.away && !legion.waits) { win.tell("Something came from " + (win.bringer === "box" ? "the mother box." : "your Thor.")); win.brief = true; fade.restart(); } }
    Connections {
        target: legion; enabled: !host.demo && !host.recording
        function onMoved() { win.whereabouts(); }
        function onTear(from, to, wait) { rip.from = from; rip.to = to; rip.interval = Math.max(1, wait); rip.restart(); }
    }
    function openMenu() { nap.stop(); voice.cancel(); bubble.mode = "menu"; bubble.visible = true; bubble.open = true; talking = true; if (bat.mood === "asleep") bat.mood = "calm"; fade.restart(); }
    property string later: ""                   // something to tell once the bubble is free
    property bool visiting: false               // you sent him away, and he only came to tell you something
    function tell(text, tip) {                  // speaks up by itself. A tip can also stay unsaid
        if (quick.on) { quick.speakUp(text); return; }
        if (tip && (talking || sent)) return;
        if (talking || bat.casting) { later = text; return; }
        later = ""; if (sent) visiting = true;
        bubble.mode = "talk"; bubble.you = ""; bubble.says = text; bubble.status = ""; bubble.ask = null; bubble.shot = bubble.code = bubble.file = ""; bubble.plainly = false;
        bubble.visible = true; bubble.open = true; talking = true; if (away) comeBack(); else { bat.mood = "awake"; if (!bat.taken) hop(); } calm.restart(); bat.speak(2); fade.restart();
    }
    // What the mother box found, and what it asks. Only when nothing else is going on, and only his emblem while he is away or a game is open.
    function news() {
        if (talking || later !== "" || quick.on || pages.active || going || peeking || lapping || brain.busy || voice.listening || bat.casting || bat.turning || orders.wondering()) return;
        if (away || !visible || legion.playing()) { quick.deliver(); return; }
        const n = legion.next(true); if (n.id !== undefined) bring(n, "The mother box asks:");
    }
    function bring(n, lead) {
        tell(n.ask ? lead : n.words); bubble.plainly = true; bubble.code = n.code || ""; bubble.file = n.files && n.files.length ? n.files[0] : "";
        if (n.ask) bubble.ask = { id: "legion " + n.question, what: n.what, detail: n.detail || "" };
        fade.restart(); legion.told(n.id); Qt.callLater(seen);
    }
    Timer { interval: 3000; repeat: true; triggeredOnStart: true; running: (legion.waits || legion.owes) && !host.demo && !host.recording; onTriggered: win.news() }
    Connections {
        target: legion
        function onTells(words, code) {         // how it went, in place of "one moment"
            if (quick.on) return;
            if (win.talking && !brain.busy && !voice.listening && bubble.says === legion.meanwhile) { bubble.says = words; bubble.plainly = true; bubble.code = code; bat.speak(1); fade.restart(); } else legion.keep(words, code);
        }
        function onAsks(words) { if (quick.on || brain.busy || voice.listening) return; if (win.talking) { bubble.says = words; bat.speak(1); } else win.tell(words); fade.restart(); hearSoon.restart(); }
        function onAgain() { const n = legion.next(true); if (!quick.on && n.ask) win.bring(n, "There's more to it. Press \"Show all of it\" first:"); }
        function onSheetWanted(topic) { pages.topic = topic; pages.active = true; }
    }
    // Only while the question is there: it goes before your yes is looked at, and what you haven't seen of it stays unseen
    function seen() { if (bubble.ask && String(bubble.ask.id).startsWith("legion ")) legion.hidden = bubble.cut; }
    Connections { target: bubble; function onCutChanged() { win.seen(); } }
    Timer { id: hearSoon; interval: 3500; onTriggered: if (win.talking && voice.ready() && !voice.listening && !brain.busy) voice.listen() }
    Loader {                                    // everything you can say, over the whole screen
        id: pages
        property string topic: ""
        active: false
        sourceComponent: Window {
            id: big
            transientParent: null; visible: true; color: "transparent"; title: "What you can say"; flags: Qt.FramelessWindowHint
            width: screen.width; height: screen.height
            LayerShell.Window.scope: "naberius"; LayerShell.Window.layer: LayerShell.Window.LayerOverlay; LayerShell.Window.exclusionZone: -1
            LayerShell.Window.anchors: LayerShell.Window.AnchorTop | LayerShell.Window.AnchorBottom | LayerShell.Window.AnchorLeft | LayerShell.Window.AnchorRight
            LayerShell.Window.keyboardInteractivity: LayerShell.Window.KeyboardInteractivityOnDemand
            Sheet {
                id: sheet
                anchors.fill: parent; focus: true; way: "Any button or a click closes this"
                Component.onCompleted: { host.choose(big); open(legion.sheet(pages.topic, true)); }
                onClosed: { if (!brain.busy) win.shut(); }
                onShownChanged: if (!on && shown < .001 && age > 0) pages.active = false
                Keys.onPressed: close()
                MouseArea { anchors.fill: parent; onClicked: sheet.close() }
                Connections { target: button; function onTouched() { sheet.pressed(); } }
            }
        }
    }
    function ask(text) {
        bat.darken(); voice.cancel(); fade.stop(); bubble.file = ""; bubble.plainly = false;
        const done = orders.heard(text); brief = /^Connecting/.test(done);
        if (done !== "") { bubble.you = text; bubble.says = done; bubble.shot = bubble.code = ""; bubble.status = ""; bat.mood = "happy"; bat.speak(1); calm.restart(); fade.restart(); return; }
        bubble.you = text; bubble.says = ""; bubble.shot = bubble.code = ""; bubble.status = "Thinking"; bat.mood = "working"; think.restart();
        brain.ask(text);
    }
    function shut() { if (brain.busy || bat.casting) return; bat.darken(); voice.cancel(); fade.stop(); bubble.open = false; talking = brief = false; gone.restart(); settle(); nap.restart(); if (visiting) { visiting = false; sent = true; leave(); } }

    Timer { id: calm; interval: 1100; onTriggered: if (bat.mood === "awake" || bat.mood === "happy") bat.mood = "calm" }
    Timer { id: think; interval: 2500; onTriggered: if (brain.busy && !bubble.ask && !bat.casting) win.hover() }      // a longer job: it takes off and flutters while it works
    property bool brief: false                  // the PC is about to fill the screen, so he steps aside at once
    Timer { id: fade; interval: win.brief ? 3000 : bubble.ask ? 120000 : 30000; onTriggered: if (!brain.busy && !voice.listening) win.shut() }
    Timer { id: nap; interval: Math.min(45, host.patience / 2) * 1000; onTriggered: if (!win.talking) bat.mood = "asleep" }
    Timer { id: bye; interval: host.patience * 1000; onTriggered: if (win.visible && !win.away) { if (bat.perched && !win.talking && !brain.busy && !bat.casting && !bat.turning) win.leave(); else restart(); } }
    onTalkingChanged: { bye.restart(); if (!talking && later !== "") again.restart(); }             // counted from the last time you had something to do with him
    Timer { id: again; interval: 600; onTriggered: if (win.later !== "") win.tell(win.later) }
    Timer { id: gone; interval: 220; onTriggered: if (!bubble.open) bubble.visible = false }
    Timer { id: unhide; interval: 2500; onTriggered: bubble.lookingAway = false }

    Connections {
        target: voice; enabled: !quick.on
        function onUnderstanding() { bubble.status = "Working out what you said"; bat.mood = "working"; }
        function onHeard(text) { win.ask(text); }
        function onNothing() { bubble.status = ""; bat.mood = "calm"; if (win.talking && !brain.busy) { bubble.says = "I didn't catch anything. Press the button to talk, or type."; fade.restart(); } }
    }
    Connections {
        target: orders; enabled: !quick.on
        function onInstead(words, code) { if (win.talking) { if (!brain.busy) { bubble.says = words; bat.speak(1); } else win.later = words; fade.restart(); } else win.tell(words); bubble.code = code; }
        function onTips(words) { win.tell(words, true); }
        function onSaid(words) { if (win.talking && bubble.mode === "talk" && !brain.busy && !voice.listening) { bubble.says = words; bat.speak(1); fade.restart(); } else win.tell(words); }
    }
    Connections {
        target: brain; enabled: !quick.on
        function onWords(more) { bubble.status = ""; bubble.says += more; if (!bat.casting) bat.speak(.3); }
        function onCasting() { win.castSpell(); }
        function onProgress(part) { bat.progress(part); }
        function onParagraph() { bubble.says = ""; }
        function onDoing(what) { bubble.status = what; if (bat.casting) bat.surge(); }
        function onQuestion(id, what, detail) { win.question(id, what, detail); }
        function onLooking() { bubble.lookingAway = true; unhide.restart(); }
        function onLooked(file) { bubble.lookingAway = false; bubble.shot = "file://" + file + "?" + Date.now(); }
        function onFinished(ok, problem) {
            think.stop(); bubble.status = ""; bubble.ask = null; bubble.lookingAway = false;
            if (!ok) bubble.says = problem; else if (bubble.says === "") bubble.says = "Stopped.";
            if (bat.casting) { if (brain.mended) bat.resolve(); else bat.fizzle(); return; }      // the bubble waits for the spell to end
            bat.mood = ok ? "happy" : "calm"; calm.restart(); win.settle(); fade.restart(); bubble.focusField();
        }
    }
    Bubble {
        id: bubble
        transientParent: null; visible: false
        u: win.u; onLeft: win.perchX > win.area.width / 2
        readonly property real batX: bat.casting ? win.castX : win.perchX
        tailAt: (onLeft ? win.area.width - batX : batX) + (bat.casting ? 15.5 : bat.hound ? 12.5 : 10.5) * win.cell
        maxHeight: win.area.height * .62
        listening: voice.listening; level: voice.level; busy: brain.busy; batteryTips: keep.batteryTips
        onSent: text => win.ask(text)
        onTyped: { voice.cancel(); fade.restart(); }
        onMicPressed: { fade.stop(); if (voice.listening) voice.finish(); else { bubble.says = ""; bubble.you = ""; voice.listen(); } }
        onFolder: file => { legion.showFolder(file); win.shut(); }
        onAnswered: (id, yes) => {
            if (id.startsWith("legion ")) { bubble.ask = null; bubble.says = legion.answer(id.slice(7), yes ? "yes" : "no"); fade.restart(); return; }
            bubble.ask = null; bubble.status = yes ? "On it" : "Okay, not doing that"; bat.mood = "working"; if (bat.casting) { bat.hushed = false; bubble.open = false; gone.restart(); } brain.answer(id, yes);
        }
        onStopPressed: brain.stop()
        onClosed: win.shut()
        onMenu: what => {
            if (what === "battery") { keep.batteryTips = !keep.batteryTips; fade.restart(); return; }
            if (what === "fresh") { brain.forget(); bubble.mode = "talk"; bubble.you = ""; bubble.says = "Fresh start. What do you need?"; bubble.focusField(); return; }
            if (what === "quit") Qt.quit();
            win.shut();
            if (what === "hide") { win.sent = true; win.leave(); }
        }
    }

    Connections {
        target: host
        function onCalled() { if (quick.on) quick.hear(); else win.call(); }
        function onQuickly() { win.quickly(); }
        function onLetGo(held) { if (held > 600 && voice.listening) voice.finish(); }        // hold to talk
        function onFlying() { win.lap(); }
        function onLowBattery(percent) { if (keep.batteryTips) win.tell("Battery is at " + percent + "%. Good time to plug me in.", true); }
        function onAskFor(text) { if (quick.on) { voice.cancel(); if (!brain.busy) quick.answer(text); return; } if (!brain.busy && !bat.casting) { voice.cancel(); win.call(true); win.ask(text); } }
        function onScreensChanged() {           // a TV was plugged in or pulled out
            const shown = win.visible;
            win.visible = false; bubble.visible = false; host.rehome(win); host.rehome(bubble);
            win.lapping = false; bat.place(win.perchX, win.perchY, true); win.follow();
            if (shown) { win.visible = true; win.touchable(); }
            bubble.place(); if (win.talking) { bubble.visible = true; bubble.open = true; }
        }
    }

    // Y1 or Ctrl held for five seconds. He is built up from bones over that time, and listens the moment he is whole.
    Connections {
        target: button
        enabled: !host.demo && !host.recording && !quick.on
        function onBegan() {
            if (win.away && bat.taken && bat.breakFree()) { win.away = win.sent = win.lent = false; bye.restart(); return; }       // just in time
            if (win.away) {                     // he grows from bones where he always sits
                win.away = false; win.peeking = true; bat.place(win.perchX, win.perchY, true); bat.mood = "calm"; bat.grow(button.seconds - .5); win.follow(); win.visible = true; win.touchable(); return;
            }
            if (!win.visible) return;
            nap.stop(); if (bat.perched && !brain.busy && !bat.casting) bat.grow(button.seconds - .5); if (bat.mood === "asleep") bat.mood = "calm";
        }
        function onLetGo() {
            if (win.peeking) { win.peeking = false; win.away = true; win.visible = false; bat.beHound(bat.hound); return; }
            bat.mendUp(); if (!win.talking) nap.restart();
        }
        function onHeld() { win.peeking = win.sent = win.lent = false; bat.whole(); win.call(); }
    }

    // Which shape he has follows the Go's arms.
    Shape {
        id: shape
        bat: bat; lift: Qt.point(win.castX, win.castY - 2 * win.cell)
        quiet: !win.visible || win.away || bat.casting       // nobody sees it, or he is busy mending
        onBegins: { nap.stop(); win.lapping = false; if (bat.mood === "asleep") bat.mood = "calm"; win.settle(); if (!win.talking) nap.restart(); }
    }

    // --------------------------------------------------------- demo, for testing
    property real clock: 0; property int scene: 0
    function script(dt) {
        if (host.zoom > 0) return;
        clock += dt;
        if (host.armsTest !== "") {             // the timers don't run while it is being filmed
            const at = (n, t) => { if (scene === n && clock >= t) { scene = n + 1; return true; } return false; };
            if (host.armsTest === "heal") {
                if (at(0, .7)) { bat.mood = "calm"; bat.tear(1); }
                if (at(1, 3.4)) bat.heal(1);
                if (at(2, 7.2)) quitter.start();
            } else {
                if (at(0, .6)) { bat.mood = "calm"; bat.tear(0); }
                if (at(1, 1.05)) bat.tear(1);
                if (at(2, 2.9)) bat.turn(castX, castY - 2 * cell);
                if (at(3, 9.6)) bat.speak(1.6);
                if (at(4, 12)) bat.unturn();
                if (at(5, 15.5)) quitter.start();
            }
            return;
        }
        if (host.gateTest) {
            if (host.gateHow.endsWith("slip")) { if (scene === 0 && clock > .4) { scene = 1; if (host.gateHow === "houndslip") bat.beHound(true); bat.slip(false); } if (clock > 7.6) quitter.start(); return; }
            if (scene === 0 && clock > .4) { scene = 1; if (host.gateHow.startsWith("hound")) bat.beHound(true); win.leave(); }
            if (scene === 1 && clock > .4 + parseFloat(host.gateHow.replace("hound", ""))) { scene = 2; win.comeBack(); }
            if (clock > 17) quitter.start();
            return;
        }
        if (host.growTest) {
            if (scene === 0 && clock > .5) { scene = 1; bat.mood = "calm"; bat.grow(4.5); }
            if (scene === 1 && clock > 5) { scene = 2; bat.whole(); bat.mood = "awake"; calm.restart(); hop(); }
            if (scene === 2 && clock > 7.5) quitter.start();
            return;
        }
        if (!host.spellTest) { if (host.recording) return; if (host.demo && bat.perched && clock > 2) quitter.start(); return; }
        if (scene === 0 && clock > 1) { scene = 1; castSpell(); }
        if (scene === 1) { bat.progress((clock - 2) / 7.5); if (Math.floor(clock / 1.9) !== Math.floor((clock - dt) / 1.9)) bat.surge(); if (clock > 9.5) { scene = 2; bubble.you = "Fix the sound"; bubble.says = "Fixed. The sound was going to the wrong place. I put it back and it plays now."; bat.resolve(); } }
        if (scene === 2 && !bat.casting && clock > 15) { scene = 3; shut(); }
        if (scene === 3 && clock > 18.5) quitter.start();
    }
    Timer { id: quitter; interval: 300; onTriggered: Qt.quit() }
}
