// Resurgam: a calm start for the desktop. Black until the desktop is there, no symbol that
// flashes by. A small spinner fades in only when it takes unusually long.
import QtQuick
import org.kde.kirigami as Kirigami

Rectangle {
    color: "black"
    property int stage

    Image {
        anchors.centerIn: parent
        source: "images/busywidget.svgz"
        sourceSize: Qt.size(Kirigami.Units.gridUnit * 2, Kirigami.Units.gridUnit * 2)
        opacity: 0
        RotationAnimator on rotation { from: 0; to: 360; duration: 2000; loops: Animation.Infinite; running: Kirigami.Units.longDuration > 1 }
        SequentialAnimation on opacity {
            PauseAnimation { duration: 6000 }
            NumberAnimation { to: 0.6; duration: 800 }
        }
    }
}
