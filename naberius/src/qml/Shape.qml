import QtQuick

// The Go's arms are his wings. One off: it tears away, then strings itself back on, so FPS mode never leaves him hurt.
// Both off: without wings his seal turns him into Cerberus, until an arm is back. The same on the desktop and in a game.
Item {
    id: shape
    required property Flyer bat
    property bool quiet: false                  // nobody sees it, or he is busy: he just is what he should be
    property point lift                         // where the seal lifts him to
    property bool both: false                   // both arms are off
    readonly property bool busy: second.running || turnNow.running || regrow.running || bat.changing
    signal begins()                             // something is about to come off him, or he changes back

    function armsChanged(left, right, fps) {
        both = !left && !right && !fps;
        regrow.stop();
        if (both && (bat.hound || bat.turning)) return;
        if (quiet || starting.running) { finish(); return; }
        if (both) {
            begins(); if (bat.whole(0)) bat.tear(0); second.start(); turnNow.start();
            return;
        }
        second.stop(); turnNow.stop(); begins();
        if (bat.hound || bat.turning) { bat.unturn(); return; }
        if (!left && bat.whole(0)) bat.tear(0);
        if (!right && bat.whole(1)) bat.tear(1);
        regrow.start();
    }
    function finish() { second.stop(); turnNow.stop(); regrow.stop(); bat.beHound(both); }      // all of it at once

    Timer { id: starting; interval: 4000; running: !host.demo }
    Timer { id: second; interval: 420; onTriggered: if (shape.bat.whole(1)) shape.bat.tear(1) }
    Timer { id: turnNow; interval: 2300; onTriggered: shape.bat.turn(shape.lift.x, shape.lift.y) }
    Timer { id: regrow; interval: 2300; onTriggered: { shape.bat.heal(0); shape.bat.heal(1); } }
    Connections {
        target: arms
        enabled: !host.demo && !host.recording
        function onChanged() { shape.armsChanged(arms.left, arms.right, arms.fps); }
    }
}
