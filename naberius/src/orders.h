// What he does at once when he hears it, without asking Claude: cool tune, two-player
// mode, the stick lights, connecting to the mother box (your PC), saving a clip of the
// game, starting a game by name, showing the clips on your phone, sparing the battery, and possession: he plays
// for you until you touch the controller.
#pragma once
#include "cool.h"
#include "lights.h"
#include <QElapsedTimer>
#include <QObject>
#include <QProcess>

class Orders : public QObject {
    Q_OBJECT
    Q_PROPERTY(bool two READ isTwo NOTIFY changed)
    Q_PROPERTY(bool possessed READ isPossessed NOTIFY changed)          // he has the controller
public:
    Orders(Cool *cool, Lights *lights, QObject *parent = nullptr);      // cool is only there in Game Mode
    ~Orders() override;
    static QString meant(const QString &words);                         // such as "two on", or nothing if it was about something else
    static QString wanted(const QString &words);                        // the game in "play Hades", or nothing
    Q_INVOKABLE QString heard(const QString &words);                    // does it and gives the answer, or nothing
    QString ask(const QString &job, const QString &what);               // cool, two, lights, box, clip or phone; on, off or status, and seconds for a clip
    void begin() { called.start(); }                                    // he starts listening: a clip ends here, so it doesn't show you talking to him
    bool isPossessed() const { return holding; }
    bool isTwo() const { return players.state() != QProcess::NotRunning; }
signals:
    void changed();
    void said(const QString &words);                                    // something worth telling, a while later
    void instead(const QString &words, const QString &code);            // takes the place of what he just answered; code is an address for your phone's camera
private:
    static QString tool(const char *name); QString box(const QString &what), clip(const QString &what), phone(const QString &what), play(const QString &words), possess(const QString &words), battery(const QString &what); void read(QProcess &from);
    Cool *cool; Lights *lights; QProcess players, clipper, page, spirit; QElapsedTimer called; bool playing = false, toPhone = false, holding = false;
};
