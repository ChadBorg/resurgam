// The brain is Claude Code itself, running in the background. This passes it
// what the person asked, and passes back words, questions and results.
#pragma once
#include <QHash>
#include <QJsonObject>
#include <QObject>
#include <QProcess>
#include <QTimer>

class Brain : public QObject {
    Q_OBJECT
    Q_PROPERTY(bool busy READ isBusy NOTIFY busyChanged)
    Q_PROPERTY(bool mended MEMBER mended NOTIFY mendedChanged)      // the last job was a repair, and it worked
public:
    explicit Brain(QObject *parent = nullptr);
    ~Brain() override;
    static bool there() { return !program().isEmpty(); }           // whether Claude Code is installed
    static bool signedOut();                // Claude said so the last time. nab-setup asks for the sign-in then
    bool isBusy() const { return busy; }
    Q_INVOKABLE void ask(const QString &text, const QString &picture = {});
    bool gaming = false;                    // answering over a game: he only looks things up, and nothing can ask a question
    Q_INVOKABLE void answer(const QString &id, bool yes);
    Q_INVOKABLE void stop();
    Q_INVOKABLE void forget();              // start a fresh conversation next time
    static bool harmless(const QString &tool, const QJsonObject &input, bool mending = false);     // in a repair he may look everywhere
    static bool weighty(const QString &tool, const QJsonObject &input);      // asked about even while mending
signals:
    void busyChanged(); void mendedChanged();
    void casting();                         // a repair begins
    void progress(double part);
    void words(const QString &more);        // the reply, as it is written
    void paragraph();                       // a new part of the reply starts
    void doing(const QString &what);        // plain words for the current step
    void question(const QString &id, const QString &what, const QString &detail);
    void looking();                         // about to take a picture of the screen
    void looked(const QString &file);
    void finished(bool ok, const QString &problem);
private:
    static QString program();
    void start(), interrupt();
    void send(const QJsonObject &o);
    void read(const QJsonObject &m);
    void setBusy(bool b) { if (b != busy) { busy = b; emit busyChanged(); } }
    static QString plain(const QString &tool, const QJsonObject &input);
    QProcess p; QTimer rest; QByteArray pending, errors;
    QHash<QString, QJsonObject> asked; QHash<QString, QString> steps;
    QString session, limit, known; bool busy = false, spoke = false, stopping = false, mended = false, mending = false; int counter = 0, asks = 0;
};
