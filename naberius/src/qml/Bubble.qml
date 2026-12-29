import QtQuick
import QtQuick.Window
import QtQuick.Controls.Basic
import QtQuick.Layouts
import org.kde.layershell as LayerShell

// The speech bubble: what was heard, what Naberius says, and any yes or no question.
Window {
    id: win
    property real u: 1                       // grows with the screen
    property real tailAt: 0                  // where the bat is, from the screen edge
    property bool onLeft: true               // bubble sits left of the bat
    property bool open: false
    property bool lookingAway: false         // stepping out of a screenshot
    property string you: ""
    property string says: ""
    property string status: ""
    property string mode: "talk"             // talk, menu
    property var ask: null                   // { id, what, detail }
    onAskChanged: whole = false
    property bool whole: false               // all of the detail, however long
    readonly property bool cut: !!ask && detail.truncated
    property string shot: ""
    property string code: ""                 // an address for your phone's camera
    property bool listening: false
    property real level: 0
    property bool busy: false
    property bool plainly: false             // words from outside: nothing in them is a link or a picture
    property string file: ""                 // something arrived, and this is where
    property bool batteryTips: true
    property real maxHeight: 600
    signal sent(string text)
    signal micPressed()
    signal answered(string id, bool yes)
    signal stopPressed()
    signal closed()
    signal typed()
    signal menu(string what)
    signal folder(string file)

    readonly property color ink: "#f3edf5"
    readonly property color quiet: "#a79db0"
    readonly property color accent: "#ff2f49"

    LayerShell.Window.scope: "naberius-bubble"
    LayerShell.Window.layer: LayerShell.Window.LayerOverlay
    LayerShell.Window.anchors: LayerShell.Window.AnchorBottom | (onLeft ? LayerShell.Window.AnchorRight : LayerShell.Window.AnchorLeft)
    LayerShell.Window.exclusionZone: 0
    LayerShell.Window.keyboardInteractivity: LayerShell.Window.KeyboardInteractivityOnDemand
    flags: Qt.FramelessWindowHint
    color: "transparent"
    title: "Naberius says"
    width: Math.ceil(430 * u + 14 * u); height: Math.ceil(Math.min(maxHeight, col.implicitHeight + 30 * u))
    onTailAtChanged: place()
    onOnLeftChanged: place()
    Component.onCompleted: place()
    function place() { host.bubbleAt(win, onLeft, Math.round(tailAt), Math.round(10 * u)); }
    function focusField() { field.forceActiveFocus(); }
    function clearField() { field.text = ""; }

    Item {
        anchors.fill: parent
        opacity: win.lookingAway ? 0 : win.open ? 1 : 0
        scale: win.open ? 1 : .94
        transformOrigin: win.onLeft ? Item.BottomRight : Item.BottomLeft
        Behavior on opacity { enabled: !win.lookingAway; NumberAnimation { duration: 140 } }
        Behavior on scale { NumberAnimation { duration: 190; easing.type: Easing.OutBack } }
        Keys.onEscapePressed: win.busy ? win.stopPressed() : win.closed()

        // the tail, in blocks like the bat
        Repeater {
            model: 6
            Rectangle {
                required property int index
                readonly property int n: index % 3
                readonly property real edge: index < 3 ? Math.max(1, 1.5 * win.u) : 0
                readonly property real h: (3 - n) * 7 * win.u
                width: 5 * win.u + 2 * edge; height: h + 2 * edge
                x: (win.onLeft ? parent.width - (15.5 - n * 5) * win.u : (10.5 - n * 5) * win.u) - edge
                y: parent.height - 31 * win.u - height / 2
                color: index < 3 ? "#6d6079" : "#18141d"; z: index < 3 ? -1 : 2
            }
        }
        Rectangle {
            id: panel
            x: win.onLeft ? 0 : 14 * win.u; width: parent.width - 14 * win.u; height: parent.height
            color: "#18141d"; border.color: "#6d6079"; border.width: Math.max(1, 1.5 * win.u); radius: 5 * win.u

            Flickable {
                id: scroll
                anchors { fill: parent; margins: 15 * win.u }
                contentHeight: col.implicitHeight; clip: true; interactive: contentHeight > height
                onContentHeightChanged: if (win.busy) contentY = Math.max(0, contentHeight - height)

                ColumnLayout {
                    id: col
                    width: scroll.width; spacing: 11 * win.u

                    Text {
                        visible: win.mode === "talk" && win.you !== ""
                        Layout.fillWidth: true; wrapMode: Text.Wrap; maximumLineCount: 3; elide: Text.ElideRight
                        text: win.you; color: win.quiet; font.pixelSize: 13 * win.u
                    }
                    Text {
                        visible: win.mode === "talk" && win.says !== ""
                        Layout.fillWidth: true; wrapMode: Text.Wrap; textFormat: win.plainly ? Text.PlainText : Text.MarkdownText; linkColor: win.accent
                        text: win.says; color: win.ink; font.pixelSize: 16 * win.u; lineHeight: 1.18
                        onLinkActivated: link => Qt.openUrlExternally(link)
                    }
                    Image {
                        visible: win.shot !== "" && win.mode === "talk"
                        source: win.shot; cache: false; asynchronous: true; fillMode: Image.PreserveAspectFit
                        Layout.fillWidth: true; Layout.preferredHeight: 110 * win.u; horizontalAlignment: Image.AlignLeft
                    }
                    Loader {
                        visible: win.code !== "" && win.mode === "talk"
                        Layout.preferredWidth: 190 * win.u; Layout.preferredHeight: 190 * win.u
                        source: win.code !== "" ? "Code.qml" : ""
                        onLoaded: item.content = Qt.binding(() => win.code)
                        onStatusChanged: if (status === Loader.Error) { win.says += " " + win.code; win.code = ""; }
                    }
                    Choice { visible: win.file !== "" && win.mode === "talk"; text: "Show the folder"; onClicked: win.folder(win.file) }
                    RowLayout {                               // what it is doing right now
                        visible: win.mode === "talk" && win.status !== "" && !win.ask
                        spacing: 9 * win.u
                        Row {
                            spacing: 3 * win.u
                            Repeater {
                                model: 3
                                Rectangle {
                                    required property int index
                                    width: 6 * win.u; height: width; color: win.accent; opacity: .25
                                    SequentialAnimation on opacity {
                                        running: win.visible && win.status !== ""; loops: Animation.Infinite
                                        PauseAnimation { duration: index * 160 }
                                        NumberAnimation { to: 1; duration: 200 } NumberAnimation { to: .25; duration: 320 }
                                        PauseAnimation { duration: 480 - index * 160 }
                                    }
                                }
                            }
                        }
                        Text { Layout.fillWidth: true; text: win.status; color: win.quiet; font.pixelSize: 14 * win.u; elide: Text.ElideRight }
                    }
                    ColumnLayout {                            // a yes or no question
                        visible: win.mode === "talk" && !!win.ask
                        Layout.fillWidth: true; spacing: 9 * win.u
                        Text {
                            Layout.fillWidth: true; wrapMode: Text.Wrap; textFormat: Text.PlainText; color: win.ink; font.pixelSize: 16 * win.u; font.bold: true
                            text: !win.ask ? "" : win.ask.what.includes("?") ? win.ask.what : win.ask.what.replace(/[.]?$/, "?")
                        }
                        Text {
                            id: detail
                            visible: text !== ""; Layout.fillWidth: true; wrapMode: Text.WrapAnywhere; textFormat: Text.PlainText; maximumLineCount: win.whole ? 9999 : 6; elide: Text.ElideRight
                            text: win.ask ? win.ask.detail : ""; color: win.quiet; font.pixelSize: 12 * win.u; font.family: "monospace"
                        }
                        RowLayout {
                            spacing: 9 * win.u
                            Choice { visible: win.cut; text: "Show all of it"; onClicked: win.whole = true }
                            Choice { visible: !win.cut || !String(win.ask.id).startsWith("legion "); text: "Yes"; strong: true; onClicked: win.answered(win.ask.id, true) }
                            Choice { text: "No"; onClicked: win.answered(win.ask.id, false) }
                        }
                    }
                    ColumnLayout {                            // the right-click menu
                        visible: win.mode === "menu"
                        Layout.fillWidth: true; spacing: 7 * win.u
                        Repeater {
                            model: [["battery", "Low battery warnings: " + (win.batteryTips ? "on" : "off")], ["fresh", "Start a new conversation"], ["hide", "Hide until I call you"], ["quit", "Quit"]]
                            Choice { required property var modelData; Layout.fillWidth: true; text: modelData[1]; onClicked: win.menu(modelData[0]) }
                        }
                    }
                    RowLayout {
                        visible: win.mode === "talk"
                        Layout.fillWidth: true; spacing: 8 * win.u
                        TextField {
                            id: field
                            Layout.fillWidth: true; implicitHeight: 42 * win.u
                            color: win.ink; placeholderTextColor: win.quiet; font.pixelSize: 15 * win.u; leftPadding: 12 * win.u
                            placeholderText: win.listening ? "Listening... or type here" : win.busy ? "Esc to stop" : "Ask me anything"
                            background: Rectangle { color: "#241f2b"; border.color: field.activeFocus ? win.accent : "#443b4d"; border.width: Math.max(1, win.u); radius: 4 * win.u }
                            onTextEdited: win.typed()
                            onAccepted: { const t = text.trim(); if (t !== "" && !win.busy) { text = ""; win.sent(t); } }
                            Keys.onEscapePressed: win.busy ? win.stopPressed() : win.closed()
                        }
                        Choice {
                            id: mic
                            implicitWidth: 46 * win.u; strong: win.listening || win.busy
                            onClicked: win.busy ? win.stopPressed() : win.micPressed()
                            Accessible.name: win.busy ? "Stop" : "Talk"
                            contentItem: Item {
                                Rectangle { visible: win.busy; anchors.centerIn: parent; width: 13 * win.u; height: width; color: win.ink }
                                Row {                         // moves with your voice
                                    visible: !win.busy; anchors.centerIn: parent; spacing: 2.5 * win.u
                                    Repeater {
                                        model: [.45, .8, 1, .8, .45]
                                        Rectangle {
                                            required property real modelData
                                            anchors.verticalCenter: parent.verticalCenter; width: 3 * win.u; color: win.ink
                                            height: (win.listening ? 4 + 20 * win.level * modelData : 15 * modelData) * win.u
                                            Behavior on height { NumberAnimation { duration: 60 } }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    component Choice: Button {
        id: b
        property bool strong: false
        implicitHeight: 42 * win.u; implicitWidth: Math.max(92 * win.u, label.implicitWidth + 30 * win.u)
        contentItem: Text { id: label; text: b.text; color: win.ink; font.pixelSize: 15 * win.u; horizontalAlignment: Text.AlignHCenter; verticalAlignment: Text.AlignVCenter }
        background: Rectangle {
            radius: 4 * win.u; color: b.strong ? (b.down ? "#8f1b2d" : b.hovered ? "#d02a43" : "#b81a33") : (b.down ? "#18141d" : b.hovered ? "#3a3244" : "#2b2531")
            border.width: b.visualFocus ? Math.max(2, 2 * win.u) : 0; border.color: win.ink
        }
    }
}
