#!/usr/bin/env python3
"""Makes the desktop start calm with a Wallpaper Engine wallpaper.

Until its first picture is ready, the add-on fills the screen with the words
"Wallpaper Engine". This covers them with a still of the same wallpaper from last time
(black the very first time), which then fades into the moving one.

usage: wallpaper-start.py ADDON_FOLDER"""
import pathlib, sys

scene = pathlib.Path(sys.argv[1], "contents/ui/backend/Scene.qml")
text = scene.read_text()
if "startCover" in text:
    sys.exit("already done")

def swap(old, new):
    global text
    if text.count(old) != 1:
        sys.exit(f"wallpaper-start: expected this once in Scene.qml, found {text.count(old)}: {old.strip()[:60]}")
    text = text.replace(old, new)

swap("import QtQuick 2.5\n", "import QtQuick 2.5\nimport QtCore as Core\n")
swap("                sceneItem.frameShown = true;\n", "                sceneItem.frameShown = true;\n                startCover.ready();\n")
swap("    Component.onCompleted: {\n        background.nowBackend = 'scene';\n", """    // Resurgam: hides the add-on's own name, which it draws until the first real picture.
    Rectangle {
        id: startCover
        anchors.fill: parent
        color: background.backgroundColor
        visible: opacity > 0
        readonly property string file: width > 0 && background.workshopid
            ? Core.StandardPaths.writableLocation(Core.StandardPaths.GenericCacheLocation)
              + "/resurgam-wallpaper-" + background.workshopid + "-" + Math.round(width) + "x" + Math.round(height) + ".png"
            : ""
        function ready() { if (opacity === 1) settle.start(); }
        Image {
            anchors.fill: parent
            source: startCover.file
            cache: false
        }
        // The signal comes just before the picture is on screen, so wait a moment.
        // Then keep a still for the next start, and let the moving picture through.
        Timer {
            id: settle
            interval: 250
            onTriggered: {
                const to = startCover.file;
                if (to) player.grabToImage(result => result.saveToFile(to.replace("file://", "")));
                lift.start();
            }
        }
        NumberAnimation { id: lift; target: startCover; property: "opacity"; to: 0; duration: 500; easing.type: Easing.InOutQuad }
    }

    Component.onCompleted: {
        background.nowBackend = 'scene';
""")
scene.write_text(text)
print("The desktop now starts without the big letters.")
