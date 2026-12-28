// What he does at once when he hears it, without asking Claude: cool tune, two-player
// mode, the stick lights, connecting to the mother box (your PC), saving a clip of the
// game, starting a game by name, showing the clips on your phone, sparing the battery, possession: he plays
// for you until you touch the controller, and show him once: he watches you do something and does it again.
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
    Q_PROPERTY(bool watching READ isWatching NOTIFY changed)            // you are showing him something
public:
    Orders(Cool *cool, Cool *fast, Lights *lights, QObject *parent = nullptr);      // cool is only there in Game Mode
    ~Orders() override;
    static QString meant(const QString &words);                         // such as "two on", or nothing if it was about something else
    static QString wanted(const QString &words);                        // the game in "play Hades", or nothing
    Q_INVOKABLE QString heard(const QString &words);                    // does it and gives the answer, or nothing
    QString ask(const QString &job, const QString &what);               // cool, two, lights, box, clip or phone; on, off or status, and seconds for a clip
    void begin() { called.start(); }                                    // he starts listening: a clip ends here, so it doesn't show you talking to him
    Q_INVOKABLE void enough() { learner.closeWriteChannel(); }           // you have shown him
    Q_INVOKABLE bool wondering() const { return wondered.isValid() && wondered.elapsed() < 120000; }        // he asked how many times
    bool isPossessed() const { return holding; }
    bool isWatching() const { return watches; }
    bool isTwo() const { return players.state() != QProcess::NotRunning; }
signals:
    void changed();
    void said(const QString &words);                                    // something worth telling, a while later
    void asks(const QString &words);                                    // a question you answer by voice right away
    void reports(const QString &words);                                 // how it went while you were away: stays until you are back
    void instead(const QString &words, const QString &code);            // takes the place of what he just answered; code is an address for your phone's camera
private:
    static QString tool(const char *name); QString box(const QString &what), clip(const QString &what), phone(const QString &what), play(const QString &words), possess(const QString &words), battery(const QString &what), watch(), repeat(const QString &words); void read(QProcess &from);
    Cool *cool, *fast; Lights *lights; QProcess players, clipper, page, spirit, learner; QElapsedTimer called, wondered; bool playing = false, toPhone = false, holding = false, watches = false;
};
