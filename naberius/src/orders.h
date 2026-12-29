// What he does at once when he hears it, without asking Claude: cool tune, steady beat, two-player
// mode, the stick lights, connecting to the mother box (your PC), saving a clip of the
// game, starting a game by name, showing the clips on your phone, sparing the battery, possession: he plays
// for you until you touch the controller, show him once: he watches you do something and does it again,
// and hold on: the game stands still, cutscenes and all, until you press a button.
#pragma once
#include "cool.h"
#include "legion.h"
#include "lights.h"
#include <QElapsedTimer>
#include <QObject>
#include <QProcess>

class Orders : public QObject {
    Q_OBJECT
    Q_PROPERTY(bool two READ isTwo NOTIFY changed)
    Q_PROPERTY(bool possessed READ isPossessed NOTIFY changed)          // he has the controller
    Q_PROPERTY(bool watching READ isWatching NOTIFY changed)            // you are showing him something
    Q_PROPERTY(bool frozen READ isFrozen NOTIFY changed)                // the game stands still
public:
    Orders(Cool *cool, Cool *fast, Cool *steady, Lights *lights, QObject *parent = nullptr);      // cool is only there in Game Mode
    ~Orders() override;
    static QString meant(const QString &words, bool legion = true);     // such as "two on", or nothing if it was about something else
    static QString wanted(const QString &words);                        // the game in "play Hades", or nothing
    Q_INVOKABLE QString heard(const QString &words);                    // does it and gives the answer, or nothing
    QString ask(const QString &job, const QString &what);               // cool, two, lights, box, clip or phone; on, off or status, and seconds for a clip
    Legion *legion = nullptr;                                           // your other devices, see legion.h
    void begin() { called.start(); }                                    // he starts listening: a clip ends here, so it doesn't show you talking to him
    Q_INVOKABLE void enough() { learner.closeWriteChannel(); }           // you have shown him
    Q_INVOKABLE bool wondering() const { return wondered.isValid() && wondered.elapsed() < 120000; }        // he asked how many times
    Q_INVOKABLE void thaw() { ice.closeWriteChannel(); }                 // and it goes on
    bool isPossessed() const { return holding; }
    bool isFrozen() const { return still; }
    bool isWatching() const { return watches; }
    bool isTwo() const { return players.state() != QProcess::NotRunning; }
signals:
    void changed();
    void said(const QString &words);                                    // something worth telling, a while later
    void tips(const QString &words);                                    // the same, but nothing you are waiting for
    void asks(const QString &words);                                    // a question you answer by voice right away
    void reports(const QString &words);                                 // how it went while you were away: stays until you are back
    void nudged();                                                      // a button was pressed while the game stands still
    void instead(const QString &words, const QString &code);            // takes the place of what he just answered; code is an address for your phone's camera
private:
    static QString tool(const char *name); QString box(const QString &what), thor(const QString &what), clip(const QString &what), phone(const QString &what), play(const QString &words), possess(const QString &words), battery(const QString &what), watch(), repeat(const QString &words), freeze(const QString &what), notNow() const; void read(QProcess &from); QString chained(const QString &job, const QString &what, const QString &words); static bool streaming();
    Cool *cool, *fast, *steady; Lights *lights; QProcess players, clipper, page, spirit, learner, ice; QElapsedTimer called, wondered; QString onward; bool playing = false, toPhone = false, holding = false, watches = false, still = false;
};
