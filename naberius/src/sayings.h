// Everything you can say to him, from tools/sayings.json, which is built into the program. The sheet on the screen,
// the table in the README and the tests all come from that one list.
#pragma once
#include <QString>
#include <QVariant>

struct Sayings {
    struct Now { bool desktop, playing, paired; };                      // what is going on, so that what fits comes first
    static QString topic(const QString &words);                         // "clips" for "saving a clip", or nothing
    static QVariantMap sheet(const QString &topic, const Now &now);     // {title, hint, groups: [{name, lines: [{say, does, more, fits}]}]}
};
