// The light rings around the Go's two sticks. They follow Naberius: calm and dim red,
// a quick pulse while he listens, turning while he thinks. A controller that is nearly
// empty pulses orange. In two-player mode each player has a colour.
//
// The controllers draw the movement themselves, so a message goes out only when
// something changes. The system service sends it on (see /usr/libexec/resurgam/arms).
#pragma once
#include <QHash>
#include <QObject>
#include <QTimer>

class Lights : public QObject {
    Q_OBJECT
public:
    explicit Lights(QObject *parent = nullptr);
    void start();                                   // nothing is sent before this
    QString ask(const QString &what);               // on, off or status, and gives the answer
    void set(const char *what, bool now) { if (state.value(what) != now) { state[what] = now; show(); } }       // listening, thinking, two
    static QString look(const QString &side, bool listening, bool thinking, bool two, bool low);
    static bool works();                            // the system service is there and understands lights
signals:
    void low(const QString &side, int percent);     // a controller that is off the Go is nearly empty
private:
    void show(); void check(); bool send(const QStringList &all);
    QHash<QByteArray, bool> state; QHash<QString, bool> empty; QHash<QString, QString> sent; QTimer poll, soon; bool on = true, begun = false;
};
