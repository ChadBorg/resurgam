// Cool tune and full speed: started and stopped by voice during a game. The work is
// done by tools/nab-cool, which looks for the lowest power that keeps the frame rate,
// or tools/nab-fast, which looks for more frames from the same power. Both put
// everything back when they end, even if Naberius is gone.
#pragma once
#include <QObject>
#include <QProcess>

class Cool : public QObject {
    Q_OBJECT
    Q_PROPERTY(bool on READ isOn NOTIFY changed)
public:
    explicit Cool(bool fast = false, QObject *parent = nullptr);
    ~Cool() override;
    bool isOn() const { return p.state() != QProcess::NotRunning; }
    static QString meant(const QString &words);                 // on, off or status, or nothing if it was about something else
    Q_INVOKABLE QString heard(const QString &words) { const QString what = meant(words); return what.isEmpty() ? QString() : ask(what); }
    QString ask(const QString &what);                           // does it, and gives the answer
    static QString program();
    QString tool() const;
    static QString fastMeant(const QString &words);             // the same for full speed
signals:
    void changed();
    void said(const QString &words);                            // something worth telling, a while later
private:
    void read();
    QString text(const char *cool, const char *quick) const { return QString::fromUtf8(fast ? quick : cool); }
    const bool fast; QProcess p; QString state;
};
