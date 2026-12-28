// Notices when the Go's controllers (its arms) come off, and when FPS mode is on.
//
// The Go's controller plugs itself in again under another number each time: 6182
// with both arms on, 6184 with one off, 6185 in FPS mode. With both off it is 6182
// again, so the number is not enough. Its reports say how each arm is joined: byte
// 12 is the left one and byte 13 the right one, 2 on the Go and 3 on its own. Only
// the system may read those, so a small system service leaves them in a file.
//
// With both arms off the Go shows them to games as one Xbox controller, and as
// what they were before once an arm is back or FPS mode is on.
#pragma once
#include <QElapsedTimer>
#include <QObject>
#include <QStringList>
#include <QTimer>

class Arms : public QObject {
    Q_OBJECT
    Q_PROPERTY(bool left MEMBER left NOTIFY changed)        // on the Go
    Q_PROPERTY(bool right MEMBER right NOTIFY changed)
    Q_PROPERTY(bool fps MEMBER fps NOTIFY changed)
    Q_PROPERTY(bool apart READ apart NOTIFY changed)        // both are off, and it isn't FPS mode
public:
    explicit Arms(QObject *parent = nullptr);
    bool apart() const { return !left && !right && !fps; }
    void pretend(const QString &what);      // for tests: none, left, right, both, fps, or real
    void allow(bool yes);                   // whether it may change the controller type: not during two-player mode, which shows its own
    bool left = true, right = true, fps = false, xbox = true;       // xbox: it may
signals:
    void changed();
    void controller(const QString &type);   // what the Go shows its controllers as from now on
private:
    void look(); void settle(); bool sides(bool &nl, bool &nr); void show(int tries);
    QTimer poll, wait, keep; QString path, before, fake; bool l = true, r = true, f = false, ours = false, first = true;
};
