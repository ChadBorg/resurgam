import QtQuick

// The game stands still: darkness creeps in from the edges in blocks, and big red
// numbers made of blocks count you back in. The veil lifts while they do, so you can
// see where you are before everything moves again. Another press stops the count.
Item {
    id: still
    property bool on: false                     // the game is frozen
    property int count: 0                       // 3, 2, 1, and nothing while it only waits
    property real cover: 0                      // how far the darkness has come
    property real clock: 0
    readonly property int across: 32
    readonly property int down: Math.max(1, Math.round(across * height / Math.max(1, width)))
    signal over()                               // counted down: let it go on

    function pressed() { if (!on) return; if (count > 0) { tick.stop(); count = 0; } else { count = 3; tick.restart(); } }
    onOnChanged: if (!on) { tick.stop(); count = 0; }
    Timer { id: tick; interval: 800; repeat: true; onTriggered: if (--still.count <= 0) { stop(); still.count = 0; still.over(); } }

    readonly property real goal: !on ? 0 : count > 0 ? .25 + .2 * count : 1
    Behavior on cover { NumberAnimation { duration: still.on ? 650 : 210; easing.type: Easing.OutQuad } }
    onGoalChanged: cover = goal
    function chance(i) { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }

    Repeater {
        model: still.on || still.cover > .001 ? still.across * still.down : 0
        Rectangle {
            required property int index
            readonly property int col: index % still.across
            readonly property int row: Math.floor(index / still.across)
            // 0 in the middle, 1 in the corners, a little ragged
            readonly property real edge: Math.min(1, Math.hypot((col + .5) / still.across - .5, (row + .5) / still.down - .5) * 1.42)
            readonly property real luck: still.chance(index)
            readonly property real near: Math.max(0, Math.min(1, edge * .85 + luck * .3 - .08))
            x: Math.round(col * still.width / still.across); y: Math.round(row * still.height / still.down)
            width: Math.round((col + 1) * still.width / still.across) - x; height: Math.round((row + 1) * still.height / still.down) - y
            color: luck > .95 && edge > .6 ? "#1d0b14" : luck > .5 ? "#0c0911" : "#09070d"
            opacity: Math.max(0, Math.min(1, still.cover * 1.9 - (1 - near) * .9)) * (.46 + .46 * near)
        }
    }

    readonly property real block: Math.round(height / 30)
    Item {
        id: number
        property int showing: 0
        anchors.centerIn: parent; width: 5 * still.block; height: 7 * still.block
        readonly property int now: still.count
        onNowChanged: if (now > 0) showing = now
        // Every number flies together from its own blocks and comes apart again.
        property real whole: 0
        SequentialAnimation {
            id: beat
            NumberAnimation { target: number; property: "whole"; from: 0; to: 1; duration: 210; easing.type: Easing.OutCubic }
            PauseAnimation { duration: 400 }
            NumberAnimation { target: number; property: "whole"; to: 2; duration: 180; easing.type: Easing.InQuad }
        }
        Connections { target: still; function onCountChanged() { if (still.count > 0) beat.restart(); else { beat.stop(); number.whole = 0; } } }
        Repeater {
            model: 35
            Rectangle {
                required property int index
                readonly property bool lit: { const s = still.glyph(number.showing); return s[index] === "1"; }
                readonly property real away: Math.abs(1 - number.whole)
                readonly property real turn: still.chance(index + 40 * number.showing) * 6.283
                readonly property real far: still.block * (1.5 + 3 * still.chance(index * 3 + 7))
                visible: lit && number.whole > 0 && number.whole < 2
                width: still.block + .5; height: width
                x: index % 5 * still.block + Math.cos(turn) * far * away
                y: Math.floor(index / 5) * still.block + (number.whole > 1 ? far * 1.6 * away : Math.sin(turn) * far * away)
                opacity: 1 - away; scale: 1 - .5 * away
                color: still.chance(index * 5 + number.showing) > .72 ? "#ff5a6c" : still.chance(index * 7 + 2) > .7 ? "#d41c36" : "#ff2f49"
            }
        }
    }
    function glyph(n) {
        return n === 3 ? "01110" + "10001" + "00001" + "00110" + "00001" + "10001" + "01110"
             : n === 2 ? "01110" + "10001" + "00001" + "00110" + "01000" + "10000" + "11111"
             : n === 1 ? "00100" + "01100" + "00100" + "00100" + "00100" + "00100" + "01110" : "";
    }

    Text {
        anchors { horizontalCenter: parent.horizontalCenter; bottom: parent.bottom; bottomMargin: Math.round(parent.height * .07) }
        font.pixelSize: Math.round(parent.height * .0225); color: "#f3edf5"
        text: "Any button brings you back"
        opacity: still.on && still.count === 0 ? Math.max(0, still.cover * 2 - 1) * (.72 + .28 * Math.sin(still.clock * 2.2)) : 0
    }
    Timer { interval: 50; repeat: true; running: still.on; onTriggered: still.clock += .05 }
}
