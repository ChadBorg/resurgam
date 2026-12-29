import QtQuick

// Everything you can say to him, on one page: a speech bubble as big as the screen. What works right now is bright and
// comes first. Any button closes it, and so does a while. The words come from tools/sayings.json, see sayings.cpp.
Item {
    id: sheet
    property bool on: false
    property var page: ({ title: "", topic: "", groups: [] })
    property real roomRight: 0                  // he sits there
    property real tailY: -1                     // where the tail points at him, or none
    property real block: Math.max(2, Math.round(height / 1600 * 5.4))
    property real shown: on ? 1 : 0             // for the window around it: how much of it is there
    property real age: 0
    property string way: "Any button closes this"
    signal closed()
    Behavior on shown { NumberAnimation { duration: sheet.on ? 260 : 180; easing.type: Easing.OutQuad } }

    function open(what) { page = what; shrink = 1; age = 0; on = true; }
    function close() { if (on) { on = false; closed(); } }
    function pressed() { if (age > 1) close(); }          // not the button you still had a finger on
    Timer { interval: 250; repeat: true; running: sheet.on; onTriggered: { sheet.age += .25; if (sheet.age > 75) sheet.close(); } }

    readonly property color ink: "#f3edf5"
    readonly property color quiet: "#a79db0"
    readonly property color accent: "#ff2f49"
    readonly property bool single: page.topic !== ""
    property real shrink: 1                     // a page with more on it gets smaller letters, never less on it
    readonly property real size: Math.round(height * .0275 * shrink)
    readonly property int across: single ? 1 : width / height > 1.5 ? 3 : 2
    // The groups in their order, cut where the longest column comes out shortest.
    readonly property var columns: {
        const g = page.groups, tall = g.map(x => x.lines.length + .9), n = Math.min(across, g.length); let best = [g], least = 1e9;
        const cut = (from, left, out, most) => {
            if (left === 1 || from >= g.length) { const last = tall.slice(from).reduce((s, x) => s + x, 0), all = Math.max(most, last); if (all < least - .01) { least = all; best = from < g.length ? out.concat([g.slice(from)]) : out; } return; }
            for (let to = from + 1, sum = tall[from]; to <= g.length; sum += tall[to] || 0, ++to) cut(to, left - 1, out.concat([g.slice(from, to)]), Math.max(most, sum));
        };
        cut(0, n, [], 0); return best;
    }

    visible: shown > .001; opacity: shown
    Rectangle { anchors.fill: parent; color: "#0a0710"; opacity: .72 }
    Rectangle {
        id: panel
        readonly property real edge: Math.round(sheet.height * .035)
        x: edge; y: edge + (1 - sheet.shown) * 4 * sheet.block; width: sheet.width - edge - Math.max(edge, sheet.roomRight); height: sheet.height - 2 * edge
        radius: sheet.block; color: "#f418141d"; border.color: "#6d6079"; border.width: Math.max(1, sheet.block / 3)
        Repeater {                              // the stepped tail, like on his small bubble
            model: sheet.tailY >= 0 ? 3 : 0
            Rectangle { required property int index; x: panel.width - 1 + index * sheet.block; y: sheet.tailY - panel.y + index * sheet.block; width: sheet.block + .5; height: (5 - 2 * index) * sheet.block; color: "#18141d" }
        }
        Item {
            id: inside
            anchors { fill: parent; leftMargin: Math.round(sheet.height * .034); rightMargin: anchors.leftMargin; topMargin: Math.round(sheet.height * .026); bottomMargin: anchors.topMargin }
            Text { id: title; text: sheet.page.title; color: sheet.ink; font { pixelSize: Math.round(sheet.height * .034); bold: true } }
            Text { anchors { right: parent.right; baseline: title.baseline }
                text: sheet.way; color: sheet.quiet; font.pixelSize: Math.round(sheet.height * .021) }
            Rectangle { id: under; y: title.height + Math.round(sheet.height * .012); width: parent.width; height: Math.max(1, Math.round(sheet.block / 2)); color: "#443b4d" }
            Row {
                id: all
                readonly property real gap: Math.round(sheet.height * .035)
                readonly property real room: inside.height - y - foot.height - Math.round(sheet.height * .012)
                y: under.y + Math.round(sheet.height * .022); spacing: gap
                onImplicitHeightChanged: refit()
                onRoomChanged: refit()
                function refit() { if (implicitHeight > room && room > 0 && sheet.shrink > .62) Qt.callLater(() => { if (all.implicitHeight > all.room) sheet.shrink -= .03; }); }
                Repeater {
                    model: sheet.columns
                    Column {
                        id: column
                        required property var modelData
                        width: (inside.width - all.gap * (sheet.across - 1)) / sheet.across; spacing: Math.round(sheet.size * .95)
                        Repeater {
                            model: column.modelData
                            Column {
                                id: group
                                required property var modelData
                                width: parent.width; spacing: Math.round(sheet.size * (sheet.single ? .75 : .42))
                                Row {
                                    visible: !sheet.single; spacing: Math.round(sheet.size * .5); bottomPadding: Math.round(sheet.size * .1)
                                    Grid { columns: 2; anchors.verticalCenter: head.verticalCenter; Repeater { model: 4; Rectangle { required property int index; width: Math.round(sheet.size * .3); height: width; color: index === 1 ? "transparent" : index === 2 ? "#d41c36" : sheet.accent } } }
                                    Text { id: head; text: group.modelData.name; color: sheet.accent; font { pixelSize: Math.round(sheet.size * 1.02); bold: true } }
                                    Text { visible: text !== ""; anchors.baseline: head.baseline; text: group.modelData.later; color: sheet.quiet; font.pixelSize: Math.round(sheet.size * .82) }
                                }
                                Repeater {
                                    model: group.modelData.lines
                                    Column {
                                        id: line
                                        required property var modelData
                                        width: parent.width; spacing: Math.round(sheet.size * .04); opacity: modelData.fits ? 1 : .66
                                        Text { width: parent.width; wrapMode: Text.Wrap; text: "\u201c" + line.modelData.say + "\u201d"; color: sheet.ink; font { pixelSize: Math.round(sheet.size * (sheet.single ? 1.15 : 1)); weight: Font.DemiBold } }
                                        Text { width: parent.width; wrapMode: Text.Wrap; lineHeight: sheet.single ? 1.08 : 1; text: sheet.single ? line.modelData.more + "." : line.modelData.does; color: sheet.single ? "#d8cfdd" : sheet.quiet; font.pixelSize: Math.round(sheet.size * (sheet.single ? .92 : .86)) }
                                        Text { visible: sheet.single && line.modelData.also.length > 0; width: parent.width; wrapMode: Text.Wrap; color: sheet.quiet; font.pixelSize: Math.round(sheet.size * .86)
                                            text: "Also: " + line.modelData.also.map(w => "\u201c" + w + "\u201d").join(", ") }
                                    }
                                }
                            }
                        }
                    }
                }
            }
            Text {
                id: foot
                anchors { left: parent.left; right: parent.right; bottom: parent.bottom } wrapMode: Text.Wrap
                color: sheet.quiet; font.pixelSize: Math.round(sheet.height * .0205); textFormat: Text.StyledText
                text: "Your own words work too. " + (sheet.single ? "For everything: <font color=\"#f3edf5\">\u201cWhat can I say?\u201d</font>" : "For more on one thing: <font color=\"#f3edf5\">\u201cWhat can I say about clips?\u201d</font>")
            }
        }
    }
}
