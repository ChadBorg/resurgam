#include "lights.h"
#include <QDateTime>
#include <QFile>
#include <QFileInfo>
#include <QSettings>
#include <QStringList>
#include <sys/socket.h>
#include <sys/time.h>
#include <sys/un.h>
#include <unistd.h>

static QString run() { return qEnvironmentVariable("NABERIUS_RUN", "/run/resurgam"); }
static QStringList words(const QString &name) {     // what the service wrote, if it still does
    QFile f(run() + "/" + name); if (QFileInfo(f).lastModified().msecsTo(QDateTime::currentDateTime()) > 4000 || !f.open(QIODevice::ReadOnly)) return {};
    return QString::fromLatin1(f.read(64)).split(' ', Qt::SkipEmptyParts);
}

Lights::Lights(QObject *parent) : QObject(parent) {
    on = QSettings().value("lights", true).toBool();
    poll.setInterval(20000); connect(&poll, &QTimer::timeout, this, &Lights::check);
    soon.setSingleShot(true); soon.setInterval(60); connect(&soon, &QTimer::timeout, this, [this] {      // several changes at once become one
        QStringList all;
        for (const QString &side : {QStringLiteral("left"), QStringLiteral("right")}) {
            const QString want = !on ? QStringLiteral("off") : look(side, state["listening"], state["thinking"], state["two"], empty[side]);
            if (sent.value(side) != want) { all << "light " + side + " " + want; sent[side] = want; }
        }
        if (!all.isEmpty() && !send(all)) sent.clear();
    });
}
void Lights::start() { begun = true; poll.start(); check(); if (on) show(); }
void Lights::show() { if (begun) soon.start(); }
bool Lights::works() { return QFileInfo::exists(run() + "/arms.sock"); }

QString Lights::look(const QString &side, bool listening, bool thinking, bool two, bool low) {
    if (listening) return QStringLiteral("pulse ff1030 100 85");
    if (low) return QStringLiteral("pulse ff6000 60 25");
    if (two) return side == "left" ? QStringLiteral("solid ff1030 70 50") : QStringLiteral("solid 1050ff 70 50");
    if (thinking) return QStringLiteral("spiral ff1030 80 60");
    return QStringLiteral("solid c00018 25 50");
}
QString Lights::ask(const QString &what) {
    if (what == "status") return on ? QStringLiteral("The stick lights are on.") : QStringLiteral("The stick lights are off.");
    if (what != "on" && what != "off") return QStringLiteral("on, off or status");
    if (!works()) return QStringLiteral("The stick lights need the next system update first.");
    on = what == "on"; QSettings().setValue("lights", on); show();
    return on ? QStringLiteral("Lights on.") : QStringLiteral("Lights off.");
}
void Lights::check() {
    const QStringList full = words("arms-battery"), joined = words("arms"); bool changed = false;
    for (int i = 0; i < 2; ++i) {
        const QString side = i ? "right" : "left"; bool ok = false; const int percent = full.value(i).toInt(&ok); const bool was = empty[side];
        const bool off = joined.value(i) == "off" || joined.value(i) == "off\n";
        const bool now = ok && off && percent > 0 && percent <= (was ? 25 : 15);       // it charges on the Go, and 0 means not known
        if (now != was) { empty[side] = now; changed = true; if (now) emit low(side, percent); }
    }
    if (changed) show();
    if (sent.isEmpty() && works()) show();          // the service came later than we did
}
bool Lights::send(const QStringList &all) {
    const QByteArray path = (run() + "/arms.sock").toUtf8(); sockaddr_un a{}; a.sun_family = AF_UNIX; if (path.size() >= int(sizeof a.sun_path)) return false;
    memcpy(a.sun_path, path.constData(), path.size());
    const int s = ::socket(AF_UNIX, SOCK_SEQPACKET | SOCK_CLOEXEC, 0); if (s < 0) return false;
    const timeval t{0, 300000}; setsockopt(s, SOL_SOCKET, SO_RCVTIMEO, &t, sizeof t); setsockopt(s, SOL_SOCKET, SO_SNDTIMEO, &t, sizeof t);
    bool good = ::connect(s, reinterpret_cast<sockaddr *>(&a), sizeof a) == 0;
    for (const QString &one : all) { char answer[32]; const QByteArray b = one.toLatin1(); good = good && ::send(s, b.constData(), b.size(), MSG_NOSIGNAL) == b.size() && ::recv(s, answer, sizeof answer, 0) == 2; }
    ::close(s); return good;
}
