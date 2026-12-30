// Holding Y1 on the Go's left controller, or Ctrl on a keyboard, calls him. Three
// quick presses of Y1 call just his emblem, without the entrance. A single press
// does nothing, and neither does Ctrl together with anything else.
//
// The Go shows its controllers to the desktop as a Steam Deck controller. This
// only reads along; Steam and everything else keep getting every button.
// From keyboards, the system is told to pass on the Ctrl keys and nothing else, so
// whatever is typed never reaches this program. Only while Ctrl is down does it
// hear that some other key was pressed, to know that it is a shortcut. Which key
// that was is not looked at.
// The controller is opened by a small program of its own (pad.cpp), as that can hang for good.
#pragma once
#include <QElapsedTimer>
#include <QFileSystemWatcher>
#include <QHash>
#include <QObject>
#include <QSocketNotifier>
#include <QTimer>

class Hold : public QObject {
    Q_OBJECT
    Q_PROPERTY(double seconds MEMBER seconds CONSTANT)      // how long it must be held
public:
    explicit Hold(QObject *parent = nullptr);
    ~Hold() override;
    static QString playing();               // the game or emulator that is running, by name
    static QString entry(const QStringList &what);       // the name for what a library entry starts, for one that Steam knows no name for
    bool inGames = false;                   // Y1 also works while playing (Ctrl never does)
signals:
    void began(bool keyboard);              // held long enough that it is no quick press
    void letGo();                           // let go too early
    void held();
    void quick();                           // Y1 three times in a row
    void touched();                         // any button of the controller, so somebody is there
private:
    struct Keys { int fd; QSocketNotifier *bell; bool down = false; };
    void look(); void press(bool now); void connectPad(); void startHelper(); void connectKeyboards(); void typed(const QString &path); void edge(bool now); void widen(bool all); void shortcut(); void lose(const QString &path);
    QHash<QString, Keys> keyboards; QFileSystemWatcher plugged; QTimer settle; bool pad = false, xbox = false, byKey = false, wide = false;
    int fd = -1, line = -1, helper = -1; bool asked = false;       // the controller, and the small program that opens it (pad.cpp)
    double seconds = 5; bool down = false, showing = false, done = false, thrice = false; QTimer poll; QElapsedTimer since, tried, clock; QList<qint64> taps; qint64 last = 0;
};
