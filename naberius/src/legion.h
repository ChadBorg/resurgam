// Legion: one Naberius on every device, with the PC (the mother box) doing the work. This is his side of it on the Go:
// what of it you say, and showing what comes back. The work itself is done by tools/nab-legion. Without pairing it is all asleep.
// The sheet of everything you can say is here too, and that one always works.
#pragma once
#include <QElapsedTimer>
#include <QFileSystemWatcher>
#include <QJsonObject>
#include <QObject>
#include <QProcess>
#include <QSet>
#include <QTimer>
#include <QVariant>
#include <functional>

class Legion : public QObject {
    Q_OBJECT
    Q_PROPERTY(bool waits READ isWaiting NOTIFY changed)                // something came that you haven't seen yet
    Q_PROPERTY(bool owes MEMBER owed NOTIFY changed)                    // a question the emblem had no room for: the desktop shows all of it
    Q_PROPERTY(bool hidden MEMBER hidden NOTIFY changed)                // part of what it wants to do wasn't on the screen, so a yes doesn't count
    Q_PROPERTY(QString elsewhere READ elsewhere NOTIFY moved)           // there is only one of him: "thor" or "box" while he's there, "window" while he sits in Legion's window here. Nothing: he's here
    Q_PROPERTY(QString meanwhile MEMBER meanwhile CONSTANT)             // what he says until it is done, so that only this is replaced by how it went
public:
    explicit Legion(QObject *parent = nullptr);
    ~Legion() override;
    static bool paired();                                               // costs a look at one file
    static QString vessel();                                            // what the Brass Vessel holds, for Claude's instructions
    static QString meant(const QString &words);                         // such as "errand do", or nothing if it was about something else
    static QString reply(const QString &words);                         // yes, no or later, if it is nothing but that
    static QString device(const QString &words);                        // the one in "... and send it to my Thor", or nothing
    QString heard(const QString &words, bool taken = false);            // does it and gives the answer, or nothing. taken: a yes would be about something else
    QString ask(const QString &job, const QString &what);               // for nab: "legion phone" or "sheet clips"
    void sendFile(const QString &path, const QString &whom);
    bool stopErrand(QString *words);                                    // "stop the mother box" while there is no stream
    bool hasFresh() const { return arrived.isValid() && !arrived.hasExpired(15 * 60 * 1000); }      // files came a moment ago, and no clip since
    void clipped() { arrived.invalidate(); }
    QString pass(const QString &whom);                                  // sends the newest thing on
    void begin();                                                       // look once, and from then on whenever the helper says so
    void look();
    void spoke(const QString &words);
    bool isWaiting() const;
    Q_INVOKABLE QVariantMap next(bool buttons = false);                 // what to show now. buttons: yes and no can be clicked
    Q_INVOKABLE void told(const QString &id);                           // all of it was on the screen
    Q_INVOKABLE void keep(const QString &words, const QString &code);   // there was no moment for this, so it comes later
    Q_INVOKABLE QString answer(const QString &question, const QString &what);
    Q_INVOKABLE void showFolder(const QString &file);
    Q_INVOKABLE bool playing() const;
    QString elsewhere() const { return seat == "go" ? QString() : seat; }
    Q_INVOKABLE void claim(bool here);                                  // he's called here, or he has gone to sleep and the others may have him
    Q_INVOKABLE QVariantMap sheet(const QString &topic, bool desktop) const;
signals:
    void changed();
    void tells(const QString &words, const QString &code);              // how it went, in place of "one moment"
    void asks(const QString &words);                                    // a question you answer by voice right away
    void again();                                                       // the question once more, on the desktop
    void sheetWanted(const QString &topic);
    void moved();
    void tear(const QString &from, const QString &to, int wait);        // something goes from one device to another: in so many milliseconds the air tears open on both
private:
    static QString tool();
    QString hears(const QString &words, bool taken);
    void say(const QString &words, const QString &code = {}) { emit tells(words, code); meanwhile = words; }
    void run(const QStringList &args, bool lines = false, std::function<void(int, const QString &)> then = {});
    QString question(const QJsonObject &n, bool buttons) const;
    QString unseen();
    void where();
    QList<QJsonObject> news; QSet<QString> done; QJsonObject asked; QString meanwhile, mine; QElapsedTimer shown, arrived; QTimer remind;
    QFileSystemWatcher eyes; QTimer pulse; QString seat; QStringList torn; int calling = 0;
    QProcess looker; bool more = false, fresh = false, due = false, owed = false, hidden = false, desk = false; int open = 0, reminders = 0, kept = 0;
};
