import QtQuick
import org.kde.layershell as LayerShell

// Naberius during a game: a small emblem at the edge of the screen and a little
// bubble next to it. With both of the Go's arms off, the emblem is the heads of
// Cerberus. Nothing flies about, and when he has nothing to say there is no
// window at all, so the game has the screen to itself. On the desktop it is the quick
// way to ask him something: only the emblem, while the bat stays out of it.
Window {
    id: win
    readonly property real sw: screen.width
    readonly property real sh: screen.height
    readonly property real dot: Math.max(2, Math.round(sh / 1600 * 5.4))         // one block of the emblem
    readonly property real text: Math.round(sh * .0212)
    readonly property real pad: Math.round(sh * .014)

    LayerShell.Window.scope: "naberius"
    LayerShell.Window.layer: LayerShell.Window.LayerOverlay
    LayerShell.Window.anchors: LayerShell.Window.AnchorTop | LayerShell.Window.AnchorLeft
    LayerShell.Window.exclusionZone: -1
    LayerShell.Window.keyboardInteractivity: LayerShell.Window.KeyboardInteractivityNone
    readonly property int little: Math.round(sw * .36 + 47 * dot + 3 * pad)
    readonly property int above: Math.round(sh * .2)
    readonly property bool vast: frozen || ice.cover > .001 || sheet.shown > .001       // the game stands still, or everything you can say is on the screen: he covers all of it
    property bool wide: false
    property bool moving: false                 // the window has just changed its size, and is not yet where it belongs
    onVastChanged: if (vast) wide = true; else if (!leaving) wide = false
    onVisibleChanged: if (!visible && !vast) wide = false
    Timer { id: arrive; interval: 130; onTriggered: win.moving = false }
    width: wide ? sw : little; height: wide ? sh : Math.round(sh * .46)
    onWideChanged: { settle(); if (visible) { moving = true; arrive.restart(); } }
    function settle() { host.moveTo(win, wide ? 0 : sw - little, wide ? 0 : above); }
    visible: false; color: "transparent"; title: "Naberius"
    flags: Qt.FramelessWindowHint | Qt.WindowTransparentForInput | Qt.WindowDoesNotAcceptFocus

    property bool desktop: false                // part of the desktop's Naberius, there only while you use it
    property bool on: !desktop
    property bool aside: false                  // stepping out of a screenshot
    property string asked: ""
    property string code: ""                    // an address for your phone's camera, shown as a square code
    signal left()                               // gone again
    signal tooMuch(string what, var about)      // needs the whole bat: a yes or no question, or a repair
    property string mode: ""                    // forming, listening, thinking, talking, holding
    property bool pretend: false
    readonly property bool held: !desktop && (orders.possessed || pretend)          // he has the controller: he stays, and his eyes burn
    property bool pretendIce: false
    readonly property bool frozen: !desktop && (orders.frozen || pretendIce)        // the game stands still
    readonly property bool stays: held || frozen || (!desktop && orders.watching)   // or you are showing him something: he stays too, wide awake
    property bool asking: false                 // he listens right after this question
    property bool lasting: false                // what he said stays until somebody is there again
    property bool handedBack: false             // you just took it back, and his last words about it are on their way
    onFrozenChanged: if (!frozen && !stays && !brain.busy && !voice.listening) leave()
    onStaysChanged: {
        handedBack = !stays;
        if (stays) { if (mode === "") { cut(); emblem.form = 1; appear(); mode = "holding"; } } else if (mode === "holding") settled.restart();
    }
    Timer { id: settled; interval: 400; onTriggered: if (win.mode === "holding" && !win.stays) win.leave() }
    property string says: ""
    property real shown: 0                      // how many letters are out
    property real clock: 0
    property real rest: 0                       // time left after the last word
    property string note: ""
    property bool leaving: false
    property bool staging: false                // his body is there instead of the emblem, while his shape changes
    property real still: 0                      // how long nothing has changed
    property real since: 0                      // how long he has been there

    Component.onCompleted: { host.choose(win); if (host.demo && !desktop) (host.armsTest === "possess" ? possessScript : host.armsTest === "freeze" ? freezeScript : host.armsTest !== "" ? armsScript : script).start(); }
    function appear() { leaving = false; if (!visible) { settle(); visible = true; } }
    function leave() {
        if (sheet.on) { mode = "reading"; says = code = note = ""; shown = 0; return; }        // he stays beside it
        if (visible && !leaving) { leaving = true; mode = ""; }
    }
    function summon() { if (desktop && !on) { on = true; host.rehome(win); } hear(); }          // three quick presses: no entrance, he is there and listens
    function gone() { if (!desktop || !on) return; on = false; left(); }
    function handOver(what, about) { visible = leaving = false; mode = says = note = ""; on = false; tooMuch(what, about); }
    function begin() { sheet.on = false; cut(); rest = 0; code = ""; says = ""; shown = 0; note = ""; mode = "forming"; emblem.form = 0; appear(); }
    function hear() {
        if (orders.watching) { orders.enough(); cut(); emblem.form = 1; appear(); code = says = ""; shown = 0; note = "One moment"; mode = "thinking"; return; }          // calling him ends what you show him
        if (brain.busy) { brain.stop(); return; }
        if (voice.listening) { voice.finish(); return; }
        sheet.on = false; telling = "";
        cut(); emblem.form = 1; appear(); code = ""; says = ""; shown = 0; note = "Listening"; mode = "listening";
        if (!desktop) host.shoot();                           // what is on the screen at the moment you call him
        if (voice.ready()) voice.listen(); else tell("I can't hear yet. Set me up on the desktop first.");
    }
    function ask(words) { cut(); appear(); emblem.form = 1; mode = "thinking"; literal = false; code = ""; says = ""; shown = 0; asked = words;
        if (desktop) { note = "Thinking"; host.askQuickly(words); } else { note = "Looking at your game"; host.askAboutGame(words); }
    }
    property string later: ""                  // something to tell once he is done talking
    function tell(words) { asking = lasting = false; patience = 0; telling = ""; code = ""; literal = false; says = words; shown = 0; note = ""; mode = "talking"; }
    function answer(words) { const done = orders.heard(words); if (sheet.on) read(); else if (done !== "") tell(done); else ask(words); }

    // What the mother box found, and what it asks. It waits until nothing else is going on, and counts as told when all of it was there.
    property string telling: ""
    property bool literal: false                // word for word, stars and all: it may be a command
    property real patience: 0                   // seconds it stays without anybody touching anything. 0: until somebody does
    function idle() { return mode === "" && !visible && !staging && !leaving && !stays && !vast && !aside && later === "" && !brain.busy && !voice.listening && !orders.wondering(); }
    function deliver() { if (on || !legion.waits) return; on = true; host.rehome(win); news(); }        // on the desktop, while the bat is away or a game is open
    function news() {
        if (!legion.waits || !on || !idle()) return;
        const n = legion.next(); if (n.id === undefined) { gone(); return; }
        emblem.form = 0; rest = 0; appear(); tell(n.words); literal = true; code = n.code || ""; telling = n.id; lasting = true; patience = desktop ? 30 : host.patience;
    }
    Timer { interval: 2000; repeat: true; triggeredOnStart: true; running: legion.waits && win.on && !win.desktop; onTriggered: win.news() }
    Connections {
        target: legion; enabled: win.on
        // How it went, in place of "one moment". If you are doing something else by now, it comes afterwards.
        function onTells(words, code) { if (win.mode === "talking" && !win.leaving && win.says === legion.meanwhile && !brain.busy) { win.tell(words); win.code = code; } else legion.keep(words, code); }
        function onAsks(words) { if (brain.busy || voice.listening) return; win.cut(); emblem.form = 1; win.appear(); win.tell(words); win.literal = true; win.asking = true; }
    }
    // Everything you can say, on one page. He sits beside it.
    function read() { cut(); asking = lasting = false; code = says = note = telling = ""; shown = 0; mode = "reading"; emblem.form = 1; appear(); }
    Connections { target: legion; enabled: !win.desktop; function onSheetWanted(topic) { sheet.open(legion.sheet(topic, false)); if (win.mode === "" || brain.busy) win.read(); } }

    // When an arm comes off or back on, he shows himself for a moment where the emblem is: a wing tears and heals,
    // or his seal turns him into Cerberus and back. If you call him meanwhile, he is at once what he should be.
    function cut() { if (staging) { staging = false; shape.finish(); } }
    function step(dt) {
        bat.step(dt); since += dt;
        if (shape.busy) still = 0; else if ((still += dt) > 1.4) leave();
    }
    Flyer { id: bat; cell: 2 * win.dot; spread: true; onTurned: if (!hound) go([{ x: stage.midX, y: stage.midY + 5 * cell }], true) }
    readonly property bool hound: bat.hound
    onHoundChanged: if (mode !== "" && mode !== "forming") emblem.form = 0        // he changes while he is talking to you
    Shape {
        id: shape
        bat: bat; lift: Qt.point(stage.midX, stage.midY - bat.cell); quiet: win.desktop || win.mode !== ""
        onBegins: { win.still = 0; if (!win.staging) { win.staging = true; win.since = 0; bat.place(stage.midX, stage.midY + (bat.hound ? -1 : 5) * bat.cell, true); } win.appear(); }
    }
    FrameAnimation { running: win.staging && win.visible; onTriggered: win.step(host.even(frameTime, win)) }

    Still {
        id: ice
        anchors.fill: parent; on: win.frozen && !win.moving
        onOver: if (win.pretendIce) win.pretendIce = false; else orders.thaw()
    }
    Connections { target: orders; enabled: !win.desktop; function onNudged() { ice.pressed(); } }
    Sheet {
        id: sheet
        width: parent.width; height: parent.height; visible: shown > .001 && !win.moving
        block: win.dot; roomRight: emblem.width + 2.6 * win.pad + 3 * win.dot; tailY: win.above + win.pad + 7 * win.dot
        onClosed: if (win.mode === "reading") { if (win.stays) win.mode = "holding"; else win.leave(); }
    }
    Item {
        id: all
        width: win.little; height: Math.round(win.sh * .46); x: win.width - width; y: win.wide ? win.above : 0; visible: !win.moving
        opacity: win.leaving || win.aside ? 0 : 1
        Behavior on opacity { NumberAnimation { duration: 220 } }
        onOpacityChanged: if (opacity === 0 && win.leaving) { win.visible = false; win.leaving = false; win.staging = false; win.says = win.code = ""; if (win.later !== "") win.speakUp(win.later); else win.gone(); }

        Emblem {
            id: emblem
            hound: bat.hound; visible: !win.staging
            dot: win.dot; width: (hound ? 47 : 43) * dot; height: 24 * dot
            x: parent.width - width - win.pad; y: win.pad
        }
        Item {
            id: stage
            readonly property real midX: all.width - 20.5 * bat.cell; readonly property real midY: 17 * bat.cell
            anchors.fill: parent; visible: win.staging; opacity: Math.min(1, win.since / .22)
            BatView { id: body; flyer: bat; width: 41 * bat.cell; height: 30 * bat.cell; x: bat.px - width / 2; y: bat.py - height / 2; layer.enabled: true; layer.samples: 4 }
            BatView { spell: true; sparks: true; flyer: bat; x: body.x; y: body.y; width: body.width; height: body.height }
        }
        Rectangle {
            id: bubble
            readonly property bool on: win.mode !== "" && win.mode !== "forming" && (win.note !== "" || win.shown > 0)
            anchors { right: emblem.left; rightMargin: win.pad; top: emblem.top; topMargin: 3 * win.dot }
            width: line.implicitWidth > line.maxWidth ? line.maxWidth + 2.4 * win.pad : Math.max(line.contentWidth, 2 * win.text) + 2.4 * win.pad
            height: line.height + 1.7 * win.pad + (square.visible ? square.height + win.pad : 0)
            visible: on; radius: win.dot; color: "#e618141d"; border.color: "#6d6079"; border.width: Math.max(1, win.dot / 3)
            Repeater {                          // the stepped tail points at him
                model: 3
                Rectangle { required property int index; x: bubble.width - 1 + index * win.dot; y: 4 * win.dot + index * win.dot; width: win.dot + .5; height: (5 - 2 * index) * win.dot; color: "#e618141d" }
            }
            Text {
                id: line
                readonly property real maxWidth: win.sw * .33
                x: 1.2 * win.pad; y: .85 * win.pad; width: Math.min(implicitWidth, maxWidth)
                font.pixelSize: win.text; lineHeight: 1.12; wrapMode: Text.Wrap; textFormat: Text.StyledText
                color: win.mode === "talking" ? "#f3edf5" : "#b9aec3"
                // the letters still to come are there but clear, so the lines never jump
                text: win.note !== "" ? win.note + "<font color=\"#ff2f49\">" + "...".slice(0, 1 + Math.floor(win.clock * 2.5) % 3) + "</font><font color=\"#00000000\">" + "...".slice(1 + Math.floor(win.clock * 2.5) % 3) + "</font>"
                    : win.plain(win.says.slice(0, win.shown)) + "<font color=\"#00000000\">" + win.plain(win.says.slice(win.shown)) + "</font>"
            }
            Loader {
                id: square
                visible: win.code !== "" && win.shown >= win.says.length; width: Math.round(win.sh * .17); height: width
                x: line.x; y: line.y + line.height + win.pad
                source: win.code !== "" ? "Code.qml" : ""
                onLoaded: item.content = Qt.binding(() => win.code)
                onStatusChanged: if (status === Loader.Error) { win.says += " " + win.code; win.code = ""; }
            }
            Row {                               // moves with your voice
                visible: win.mode === "listening"; spacing: win.dot * .8
                anchors { right: parent.right; rightMargin: win.pad; bottom: parent.top; bottomMargin: win.dot }
                Repeater { model: [.5, .9, 1, .7, .45]; Rectangle { required property real modelData; anchors.bottom: parent.bottom; width: win.dot; height: win.dot * (1 + 6 * voice.level * modelData); color: "#ff2f49" } }
            }
        }
    }
    function speakUp(words) {                   // by himself, so only when nothing else is going on
        if (stays || handedBack) {
            const free = (mode === "holding" || mode === "talking") && !leaving && !staging; if (!stays) handedBack = false;
            if (free) { tell(words); return; }
            if (mode !== "") return;            // you called him meanwhile, that is more important
        }
        if (mode !== "" || staging || leaving || brain.busy) { later = words; return; }
        later = ""; emblem.form = 0; rest = 0; appear(); tell(words);
    }
    Connections {
        target: orders; enabled: win.on
        function onSaid(words) { win.speakUp(words); }
        function onTips(words) { win.speakUp(words); }
        function onAsks(words) { if (brain.busy || voice.listening) return; win.handedBack = false; win.cut(); emblem.form = 1; win.appear(); win.tell(words); win.asking = true; }
        function onReports(words) { win.speakUp(words); win.lasting = win.mode === "talking" && win.says === words; }
        function onInstead(words, code) {       // how it went, in place of "one moment"
            if (!brain.busy && mode !== "listening") { if (mode === "talking" && !leaving) win.tell(words); else win.speakUp(words); }
            win.code = code;
        }
    }
    Timer { id: back; interval: 2500; onTriggered: win.aside = false }
    function plain(t) { return (literal ? t : t.replace(/\*\*|`|^#+ /gm, "")).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n+/g, "<br>"); }

    Timer {                                     // thirty times a second is plenty for something this small
        interval: win.mode === "holding" || win.mode === "reading" || (win.lasting && win.shown >= win.says.length) ? 100 : 33; repeat: true; running: win.visible && !win.staging
        onTriggered: {
            const dt = interval / 1000; win.clock += dt;
            if (emblem.form < 1) emblem.form = Math.min(1, emblem.form + dt / (win.mode === "forming" ? button.seconds - .5 : 1));
            emblem.fire += ((win.held ? 1 : 0) - emblem.fire) * Math.min(1, dt * 5); if (bat.hound || win.held || emblem.fire > .05) emblem.time = win.clock;
            let mouth = 0;
            if (win.mode === "talking") {
                if (win.shown < win.says.length) {
                    const ch = win.says[Math.floor(win.shown)]; win.shown = Math.min(win.says.length, win.shown + dt * (/[.!?,:]/.test(ch) ? 7 : 38));
                    mouth = /[\s.,!?:;-]/.test(ch) ? .1 : /[aeiou]/i.test(ch) ? 1 : .5; win.rest = 5 + win.says.length * .05 + (win.code !== "" ? 25 : 0);
                } else if (win.asking) { win.asking = false; win.hear(); }
                else if (win.telling !== "") { legion.told(win.telling); win.telling = ""; }
                else if (win.lasting && win.patience > 0) { if ((win.patience -= legion.waits ? 5 * dt : dt) <= 0) win.lasting = false; }
                else if (!brain.busy && !win.lasting && (win.rest -= dt) <= 0) { if (win.stays) { win.mode = "holding"; win.says = win.code = ""; win.shown = 0; } else win.leave(); }
            }
            emblem.mouth += (mouth - emblem.mouth) * .45;
            emblem.look = win.mode === "thinking" ? Math.round(Math.sin(win.clock * 2.4) * 1.3) : win.mode === "holding" ? Math.round(Math.sin(win.clock * .9) * 1.2) : 0;
            emblem.awake = win.mode === "listening" ? 1 : win.mode === "thinking" ? .6 : win.stays ? 1 : .35;
            emblem.shut = win.clock % 3.7 < .1 && win.mode !== "listening";
        }
    }

    Connections {
        target: button; enabled: !win.desktop
        function onBegan() { if (!brain.busy && !voice.listening && !orders.watching) win.begin(); }
        function onTouched() { sheet.pressed(); if (win.lasting && win.shown >= win.says.length) { win.lasting = false; win.rest = 6; } }
        function onLetGo() { if (win.mode === "forming") win.leave(); }
        function onHeld() { win.hear(); }
    }
    Connections {
        target: voice; enabled: win.on
        function onUnderstanding() { if (win.mode === "listening") { win.note = "One moment"; win.mode = "thinking"; } }
        function onHeard(words) { win.answer(words); }
        function onNothing() { win.tell(orders.wondering() ? "I didn't catch that. Press Y1 three times and say how often, or \"not now\"." : "I didn't catch that. Hold the button and try again."); }
    }
    Connections {
        target: brain; enabled: win.on
        function onQuestion(id, what, detail) { if (win.desktop) win.handOver("question", { id: id, what: what, detail: detail }); }
        function onCasting() { if (win.desktop) win.handOver("spell", {}); }
        function onLooking() { win.aside = true; back.restart(); }
        function onLooked(file) { win.aside = false; }
        function onWords(more) { if (win.mode === "") return; win.note = ""; win.mode = "talking"; win.says += more; }
        function onParagraph() { if (win.shown >= win.says.length) { win.says = ""; win.shown = 0; } else if (win.says !== "") win.says += " "; }
        function onDoing(what) { if (win.mode === "talking" && win.shown < win.says.length) return; win.says = ""; win.shown = 0; win.mode = "thinking"; win.note = what; }
        function onFinished(ok, problem) { if (!ok) win.tell(problem); else if (win.says === "") win.leave(); }
    }
    Connections {
        target: host; enabled: !win.desktop
        function onQuickly() { win.summon(); }
        function onCalled() { win.hear(); }
        function onAskFor(words) { if (brain.busy) return; const done = orders.heard(words); if (sheet.on) win.read(); else if (done !== "") { win.cut(); emblem.form = 1; win.appear(); win.tell(done); } else { host.shoot(); win.ask(words); } }
    }
    SequentialAnimation {                       // the arms come off, he answers, and they go back on, for testing
        id: armsScript
        PauseAnimation { duration: 700 }
        ScriptAction { script: host.armsTest === "heal" ? shape.armsChanged(true, false, false) : shape.armsChanged(false, false, false) }
        PauseAnimation { duration: 10500 }
        ScriptAction { script: if (host.armsTest !== "heal") script.start(); else Qt.quit() }
    }
    SequentialAnimation {                       // a pretend possession, for testing
        id: possessScript
        ScriptAction { script: { emblem.form = 1; win.appear(); win.tell("Give me that. Touch anything and you have it back."); } }
        PauseAnimation { duration: 1500 }
        ScriptAction { script: win.pretend = true }
        PauseAnimation { duration: 12000 }
        ScriptAction { script: win.speakUp("Fire against frost. The classics endure.") }
        PauseAnimation { duration: 12000 }
        ScriptAction { script: { win.pretend = false; win.speakUp("You have it back."); } }
        PauseAnimation { duration: 9000 }
        ScriptAction { script: Qt.quit() }
    }
    SequentialAnimation {                       // the game stands still, for testing
        id: freezeScript
        PauseAnimation { duration: 1000 }
        ScriptAction { script: { emblem.form = 1; win.appear(); win.tell("Time stands still."); win.pretendIce = true; } }
        PauseAnimation { duration: 9000 }
        ScriptAction { script: ice.pressed() }
        PauseAnimation { duration: 5000 }
        ScriptAction { script: Qt.quit() }
    }
    SequentialAnimation {                       // a pretend answer, for testing
        id: script
        ScriptAction { script: win.begin() }
        PauseAnimation { duration: 4500 }
        ScriptAction { script: { emblem.form = 1; win.note = "Listening"; win.mode = "listening"; } }
        PauseAnimation { duration: 1600 }
        ScriptAction { script: { win.note = "Looking at your game"; win.mode = "thinking"; } }
        PauseAnimation { duration: 1600 }
        ScriptAction { script: win.tell("That door opens from the other side. Go back to the lift, take it down one floor, and follow the red pipes to the left.") }
        PauseAnimation { duration: 7000 }
        ScriptAction { script: win.leave() }
        PauseAnimation { duration: 700 }
        ScriptAction { script: if (bat.hound) shape.armsChanged(true, true, false) }
        PauseAnimation { duration: host.armsTest === "turn" ? 5000 : 0 }
        ScriptAction { script: Qt.quit() }
    }
}
