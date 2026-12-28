#include "cool.h"
#include "hold.h"
#include <QCoreApplication>
#include <QDir>
#include <QFileInfo>
#include <QJsonDocument>
#include <QJsonObject>
#include <QRegularExpression>
#include <QStandardPaths>

QString Cool::program() {
    const QString here = QCoreApplication::applicationDirPath();
    for (const QString &d : {here + "/../tools", here + "/../libexec/naberius"}) if (QFileInfo::exists(d + "/nab-cool")) return QDir(d).canonicalPath() + "/nab-cool";
    return {};
}
Cool::Cool(QObject *parent) : QObject(parent) {
    connect(&p, &QProcess::readyReadStandardOutput, this, &Cool::read);
    connect(&p, &QProcess::finished, this, [this] { read(); state.clear(); emit changed(); });
    const QString left = QStandardPaths::writableLocation(QStandardPaths::GenericStateLocation) + "/naberius/power-before";
    if (QFileInfo::exists(left)) QProcess::startDetached(program(), {"--put-back"});         // it was cut off last time
}
Cool::~Cool() { p.disconnect(this); if (isOn()) { p.closeWriteChannel(); if (!p.waitForFinished(3000)) p.terminate(), p.waitForFinished(1000); } }

QString Cool::meant(const QString &words) {
    static const QRegularExpression sure(R"(\bcool(ed|ing)?[ -]*(tun(e|es|ed|ing|a)?|toon|tone)\b)", QRegularExpression::CaseInsensitiveOption),
        close(R"(^\W*(start |stop |hey |please )*(pool|cold|cole|school|full|kool|cool)[ -]*(tun(e|es|ed|ing|a)?|toon|tone|too|to|two|june)\W*$)", QRegularExpression::CaseInsensitiveOption),       // the ways it gets misheard, only on its own
        off(R"(\b(stop|off|end|quit|cancel|disable|no more|normal|undo)\b)", QRegularExpression::CaseInsensitiveOption),
        how(R"(\b(how|what|status|is it|still)\b)", QRegularExpression::CaseInsensitiveOption);
    const int n = int(words.split(' ', Qt::SkipEmptyParts).size());
    if (!close.match(words).hasMatch() && !(n <= 12 && sure.match(words).hasMatch())) return {};
    return off.match(words).hasMatch() ? QStringLiteral("off") : how.match(words).hasMatch() ? QStringLiteral("status") : QStringLiteral("on");
}
QString Cool::ask(const QString &what) {
    if (what == "off") { if (!isOn()) return QStringLiteral("Cool tune isn't running. The power is as you set it."); p.closeWriteChannel(); return QStringLiteral("Cool tune is off. The power is back to what it was."); }
    if (what == "status") return !isOn() ? QStringLiteral("Cool tune is off. Say cool tune and I'll start.") : state.isEmpty() ? QStringLiteral("Still trying things out. Keep playing.") : "It's running. " + state + ".";
    if (what != "on") return QStringLiteral("on, off or status");
    if (isOn()) return state.isEmpty() ? QStringLiteral("Already on it. Keep playing.") : "Already on it. " + state + ".";
    if (Hold::playing().isEmpty()) return QStringLiteral("Start a game first, then ask me again.");
    state.clear(); p.start(program(), QStringList());
    if (!p.waitForStarted(2000)) return QStringLiteral("Cool tune didn't start. Ask me on the desktop to look into it.");
    emit changed();
    return QStringLiteral("On it. Keep playing while I try less power. It may stutter for a moment.");
}
void Cool::read() {
    while (p.canReadLine()) {
        const QJsonObject o = QJsonDocument::fromJson(p.readLine()).object();
        if (o.contains("say")) emit said(o["say"].toString());
        if (const QString s = o["state"].toString(); !s.isEmpty() && s != "off") { state = s; emit changed(); }
    }
}
