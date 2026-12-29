// Cool tune, full speed and steady beat: started and stopped by voice during a game. The
// work is done by tools/nab-cool, which looks for the lowest power that keeps the frame
// rate, tools/nab-fast, which looks for more frames from the same power, or
// tools/nab-steady, which holds the game at a speed the screen shows evenly. All put
// everything back when they end, even if Naberius is gone.
#pragma once
#include <QObject>
#include <QProcess>

class Cool : public QObject {
    Q_OBJECT
    Q_PROPERTY(bool on READ isOn NOTIFY changed)
public:
    enum Kind { Tune, Fast, Steady };
    explicit Cool(Kind kind = Tune, QObject *parent = nullptr);
    ~Cool() override;
    bool isOn() const { return runs() && !ending; }
    static QString meant(const QString &words);                 // on, off or status, or nothing if it was about something else
    Q_INVOKABLE QString heard(const QString &words) { const QString what = meant(words); return what.isEmpty() ? QString() : ask(what); }
    QString ask(const QString &what);                           // does it, and gives the answer
    static QString program();
    QString tool() const;
    static QString fastMeant(const QString &words);             // the same for full speed
    static QString steadyMeant(const QString &words);           // and for steady beat
signals:
    void changed();
    void said(const QString &words);                            // something worth telling, a while later
private:
    void read(); bool runs() const { return p.state() != QProcess::NotRunning; }
    QString text(const char *cool, const char *quick, const char *even) const { return QString::fromUtf8(kind == Fast ? quick : kind == Steady ? even : cool); }
    const Kind kind; QProcess p; QString state; bool ending = false;         // ending: told to stop, and still putting things back
};
