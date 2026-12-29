#include "sayings.h"
#include <QFile>
#include <QJsonArray>
#include <QJsonDocument>
#include <QJsonObject>
#include <QRegularExpression>
#include <algorithm>

static const QJsonObject &all() {
    static const QJsonObject o = [] { QFile f(":/qt/qml/Naberius/sayings.json"); return f.open(QIODevice::ReadOnly) ? QJsonDocument::fromJson(f.readAll()).object() : QJsonObject(); }();
    return o;
}
QString Sayings::topic(const QString &words) {
    static const QRegularExpression gap(R"([^\w']+)"), small("^(the|a|an|my|your|of|to|for|in|and|making|saving|using|get|getting|it|on|this|that|something|things|stuff|there)$", QRegularExpression::CaseInsensitiveOption);
    QStringList said = words.toLower().split(gap, Qt::SkipEmptyParts); said.removeIf([](const QString &w) { return small.match(w).hasMatch(); });
    if (said.isEmpty() || said.size() > 3) return {};
    const QString s = said.join(' '); const QJsonObject topics = all()["topics"].toObject();
    for (auto i = topics.begin(); i != topics.end(); ++i) for (const QJsonValue v : i.value().toObject()["words"].toArray()) if (s == v.toString()) return i.key();
    return {};
}
// What a line needs before it works. "docked" and the like would only be nice to know, so there is no more than this.
static bool fits(const QJsonObject &s, const Sayings::Now &now) {
    for (const QJsonValue v : s["when"].toArray()) {
        const QString w = v.toString();
        if ((w == "game" && !now.playing) || (w == "game mode" && now.desktop) || (w == "desktop" && !now.desktop)) return false;
    }
    return true;
}
QVariantMap Sayings::sheet(const QString &topic, const Now &now) {
    const QJsonArray sayings = all()["sayings"].toArray(); QVariantList groups; QStringList names;
    for (const QJsonValue g : all()["groups"].toArray()) {
        QVariantList here, later;
        for (const QJsonValue v : sayings) {
            const QJsonObject s = v.toObject(); if (s["group"] != g["id"]) continue;
            if (s["when"].toArray().contains("paired") && !now.paired) continue;            // without Legion nothing of it shows
            if (!topic.isEmpty() && !s["about"].toArray().contains(topic)) continue;
            const bool fit = fits(s, now); if (topic.isEmpty() && (s["rare"].toBool() || (!fit && s["when"].toArray().contains("desktop")))) continue;
            const QStringList also = s["also"].toObject().keys();
            (fit ? here : later) << QVariantMap{{"say", s["say"].toString()}, {"does", s["does"].toString()}, {"more", s["more"].toString(s["does"].toString())}, {"also", also}, {"fits", fit}};
        }
        const qsizetype most = topic.isEmpty() ? 6 : 8; QVariantList lines = here + later; if (lines.size() > most) lines = lines.mid(0, most);
        if (!lines.isEmpty()) groups << QVariantMap{{"name", g["name"].toString()}, {"lines", lines}, {"fits", int(here.size())}, {"later", here.isEmpty() ? QStringLiteral("with a game open") : QString()}};
    }
    if (groups.isEmpty() && !topic.isEmpty()) return sheet({}, now);           // about Legion, without Legion
    // The groups with the most that works right now come first. Equal ones stay as they are.
    std::stable_sort(groups.begin(), groups.end(), [](const QVariant &a, const QVariant &b) { return (a.toMap()["fits"].toInt() > 0) > (b.toMap()["fits"].toInt() > 0); });
    return {{"title", topic.isEmpty() ? QStringLiteral("What you can say") : "About " + all()["topics"][topic]["name"].toString()}, {"topic", topic}, {"groups", groups}};
}
