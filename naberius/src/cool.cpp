#include "cool.h"
#include "hold.h"
#include <QCoreApplication>
#include <QDir>
#include <QFileInfo>
#include <QJsonDocument>
#include <QJsonObject>
#include <QRegularExpression>
#include <QStandardPaths>
#include <algorithm>

QString Cool::program() {
    const QString here = QCoreApplication::applicationDirPath();
    for (const QString &d : {here + "/../tools", here + "/../libexec/naberius"}) if (QFileInfo::exists(d + "/nab-cool")) return QDir(d).canonicalPath() + "/nab-cool";
    return {};
}
Cool::Cool(Kind which, QObject *parent) : QObject(parent), kind(which) {
    connect(&p, &QProcess::readyReadStandardOutput, this, &Cool::read);
    connect(&p, &QProcess::finished, this, [this] { read(); state.clear(); emit changed(); });
    const QString left = QStandardPaths::writableLocation(QStandardPaths::GenericStateLocation) + "/naberius/" + text("power-before", "fast-before", "steady-before");
    if (QFileInfo::exists(left)) QProcess::startDetached(tool(), {"--put-back"});         // it was cut off last time
}
Cool::~Cool() { p.disconnect(this); if (runs()) { p.closeWriteChannel(); if (!p.waitForFinished(3000)) p.terminate(), p.waitForFinished(1000); } }

QString Cool::meant(const QString &words) {
    static const QRegularExpression sure(R"(\bcool(ed|ing)?[ -]*(tun(e|es|ed|ing|a)?|toon|tone)\b)", QRegularExpression::CaseInsensitiveOption),
        close(R"(^\W*(start |stop |hey |please )*(pool|cold|cole|school|full|kool|cool)[ -]*(tun(e|es|ed|ing|a)?|toon|tone|too|to|two|june)\W*$)", QRegularExpression::CaseInsensitiveOption),       // the ways it gets misheard, only on its own
        off(R"(\b(stop|off|end|quit|cancel|disable|no more|normal|undo)\b)", QRegularExpression::CaseInsensitiveOption),
        how(R"(\b(how|what|status|is it|still)\b)", QRegularExpression::CaseInsensitiveOption);
    // "I like cool tune" is nothing to do: beside the name there may only be words that belong to an order.
    static const QRegularExpression beside(R"(^(?:hey|ok|okay|yo|naberius|please|can|could|will|would|you|let's|lets|i|want|need|go|start|begin|run|use|do|give|make|put|set|turn|switch|keep|get|stop|off|end|quit|cancel|disable|no|more|normal|undo|on|in|into|to|for|back|again|now|then|and|the|a|it|this|that|my|me|us|game|mode|how|what|what's|status|is|it's|still|running|working|doing)$)", QRegularExpression::CaseInsensitiveOption), gap(R"([^\w']+)");
    if (!close.match(words).hasMatch()) {
        const QStringList all = QString(words).replace(sure, " ").split(gap, Qt::SkipEmptyParts);
        if (all.size() > 10 || !sure.match(words).hasMatch() || std::any_of(all.begin(), all.end(), [&](const QString &w) { return !beside.match(w).hasMatch(); })) return {};
    }
    return off.match(words).hasMatch() ? QStringLiteral("off") : how.match(words).hasMatch() ? QStringLiteral("status") : QStringLiteral("on");
}
QString Cool::fastMeant(const QString &words) {
    static const auto i = QRegularExpression::CaseInsensitiveOption;
    #define NICE R"(^\W*(?:(?:hey|ok|okay|yo|naberius|please|can you|could you|let's|now|go|go to|give me|give it|i want|i need|turn on|switch to|switch on|start|put it (?:on|in|at)|back to)\W+)*)"
    static const QRegularExpression
        plain(NICE R"((?:full speed|full power|max(?:imum)? (?:speed|power|performance|frames|fps)|speed mode|turbo(?: mode)?|performance mode|more (?:frames|fps|speed)|a higher frame ?rate)(?: mode)?(?: (?:on|off|please|now|status))*\W*$)", i),
        made(NICE R"((?:(?:make|get) (?:it|this|the game|this game)(?: to)?(?: (?:run|go|play))? faster|speed (?:(?:it|this|the game|this game) )?up)(?: please)?\W*$)", i),
        stop(R"(^\W*(?:(?:hey|ok|okay|naberius|please)\W+)*(?:stop|end|quit|cancel|turn off|switch off|no more|undo) (?:the )?(?:full speed|full power|speed mode|turbo|performance mode)(?: mode)?(?: please)?\W*$)", i),
        off(R"(\boff\b)", i), how(R"(\bstatus\b|^\W*(?:is|are) (?:the )?(?:full speed|turbo|speed mode)(?: mode)? (?:still )?on\W*$)", i);
    if (stop.match(words).hasMatch()) return QStringLiteral("off");
    if (how.match(words).hasMatch() && words.contains(QRegularExpression("full speed|turbo|speed mode", i))) return QStringLiteral("status");
    if (!plain.match(words).hasMatch() && !made.match(words).hasMatch()) return {};
    return off.match(words).hasMatch() ? QStringLiteral("off") : QStringLiteral("on");
}
QString Cool::steadyMeant(const QString &words) {
    static const auto i = QRegularExpression::CaseInsensitiveOption;
    #define EVEN R"((?:steady(?: beat| frames?| frame ?rate| fps| mode)?|(?:lock|hold) (?:the |my )?(?:frames?|frame ?rate|fps)(?: steady| even)?|(?:keep|make|hold) (?:it|this|the game|the frames|the frame ?rate|the fps) (?:steady|even|stable)|(?:steady|even|stable) (?:frames|frame ?rate|fps)))"
    static const QRegularExpression
        plain(NICE EVEN R"((?: (?:on|off|please|now|status))*\W*$)", i),
        stop(R"(^\W*(?:(?:hey|ok|okay|naberius|please)\W+)*(?:(?:stop|end|quit|cancel|turn off|switch off|no more|undo) (?:the )?steady(?: beat| frames?| frame ?rate| mode)?|unlock (?:the |my )?(?:frames?|frame ?rate|fps))(?: please)?\W*$)", i),
        off(R"(\boff\b)", i), how(R"(\bstatus\b)", i), still(R"(^\W*(?:is|are) (?:the )?steady(?: beat| frames?| mode)? (?:still )?on\W*$)", i);
    if (stop.match(words).hasMatch()) return QStringLiteral("off");
    if (still.match(words).hasMatch()) return QStringLiteral("status");
    if (!plain.match(words).hasMatch()) return {};
    return how.match(words).hasMatch() ? QStringLiteral("status") : off.match(words).hasMatch() ? QStringLiteral("off") : QStringLiteral("on");
}
QString Cool::tool() const { return kind == Tune ? program() : QFileInfo(program()).path() + text("", "/nab-fast", "/nab-steady"); }
QString Cool::ask(const QString &what) {
    if (what == "off") { if (!isOn()) return text("Cool tune isn't running. The power is as you set it.", "Full speed isn't on.", "Steady isn't on. The game runs free."); ending = true; p.closeWriteChannel(); return text("Cool tune is off. The power is back to what it was.", "Full speed is off. Everything is back as it was, clips too.", "Steady is off. The game runs free again."); }
    if (what == "status") return !isOn() ? text("Cool tune is off. Say cool tune and I'll start.", "Full speed is off. Say full speed and I'll start.", "Steady is off. Say steady and I'll start.") : state.isEmpty() ? QStringLiteral("Still trying things out. Keep playing.") : "It's running. " + state + ".";
    if (what != "on") return QStringLiteral("on, off or status");
    if (isOn()) return state.isEmpty() ? QStringLiteral("Already on it. Keep playing.") : "Already on it. " + state + ".";
    if (runs()) return QStringLiteral("I'm still putting the last one back. Try again in a moment.");
    if (Hold::playing().isEmpty()) return QStringLiteral("Start a game first, then ask me again.");
    ending = false; state.clear(); p.start(tool(), QStringList());
    if (!p.waitForStarted(2000)) return text("Cool tune didn't start. Ask me on the desktop to look into it.", "Full speed didn't start. Ask me on the desktop to look into it.", "Steady didn't start. Ask me on the desktop to look into it.");
    emit changed();
    return text("On it. Keep playing while I try less power. It may stutter for a moment.", "On it. Keep playing for a minute or two while I try things.", "On it. Keep playing for a moment while I watch.");
}
void Cool::read() {
    while (p.canReadLine()) {
        const QJsonObject o = QJsonDocument::fromJson(p.readLine()).object();
        if (o.contains("say")) emit said(o["say"].toString());
        if (const QString s = o["state"].toString(); !s.isEmpty() && s != "off") { state = s; emit changed(); }
    }
}
