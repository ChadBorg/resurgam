#include "orders.h"
#include "hold.h"
#include <QDBusInterface>
#include <QDBusReply>
#include <QDir>
#include <QFileInfo>
#include <QHash>
#include <QJsonDocument>
#include <QJsonObject>
#include <QRegularExpression>
#include <QStandardPaths>
#include <algorithm>
#include <utility>

QString Orders::tool(const char *name) { const QString c = Cool::program(); return c.isEmpty() ? c : QFileInfo(c).path() + "/" + name; }

Orders::Orders(Cool *c, Cool *f, Cool *s, Lights *l, QObject *parent) : QObject(parent), cool(c), fast(f), steady(s), lights(l) {
    for (Cool *x : {cool, fast, steady}) if (x) connect(x, &Cool::said, this, &Orders::said);
    for (QProcess *p : {&spirit, &learner, &ice}) p->setProcessChannelMode(QProcess::ForwardedErrorChannel);         // what goes wrong there belongs into the journal
    connect(&players, &QProcess::readyReadStandardOutput, this, [this] { read(players); });
    connect(&players, &QProcess::finished, this, [this] { read(players); playing = false; emit changed(); });
    connect(&spirit, &QProcess::readyReadStandardOutput, this, [this] { read(spirit); });
    connect(&spirit, &QProcess::finished, this, [this](int code, QProcess::ExitStatus how) {
        read(spirit); const bool torn = holding || code || how != QProcess::NormalExit; holding = false; emit changed();
        if (torn) { QProcess::startDetached(tool("nab-possess"), {"release"}); emit said(QStringLiteral("I lost my grip. The controller is yours again.")); }       // whatever happened to it, no button may stay pressed
    });
    connect(&learner, &QProcess::readyReadStandardOutput, this, [this] { read(learner); });
    connect(&learner, &QProcess::finished, this, [this](int code, QProcess::ExitStatus how) {
        read(learner); const bool lost = watches || ((code || how != QProcess::NormalExit) && !wondered.isValid()); watches = false; emit changed();
        if (lost) emit said(QStringLiteral("I lost sight of it. Say \"watch me\" to try again."));
    });
    connect(&ice, &QProcess::readyReadStandardOutput, this, [this] { read(ice); });
    connect(&ice, &QProcess::finished, this, [this](int code, QProcess::ExitStatus how) {
        read(ice); if (still || code || how != QProcess::NormalExit) QProcess::startDetached(tool("nab-freeze"), {"--thaw"});       // whatever happened to it, the game and the controller must come back
        still = false; emit changed();
    });
    connect(&clipper, &QProcess::finished, this, [this] {
        const QJsonObject o = QJsonDocument::fromJson(clipper.readAllStandardOutput()).object(); const QString say = o["say"].toString();
        if (toPhone && o["path"].isString()) { phone("on"); return; }
        if (o["path"].isString() && legion) legion->clipped();
        if (const QString to = std::exchange(onward, {}); !to.isEmpty() && to != "go" && o["path"].isString()) legion->sendFile(o["path"].toString(), to);
        emit instead(say.isEmpty() ? QStringLiteral("That clip didn't work. Ask me on the desktop to look into it.") : say, QString());
    });
    connect(&page, &QProcess::finished, this, [this](int code) {
        const QString at = QString::fromUtf8(page.readAllStandardOutput()).trimmed(), why = QString::fromUtf8(page.readAllStandardError()).trimmed();
        if (code == 0 && at.startsWith("http://")) emit instead(toPhone ? QStringLiteral("Got it. Point your phone's camera here to take it along.") : QStringLiteral("Point your phone's camera here. Your clips open on it."), at);
        else emit instead(why.isEmpty() || why.size() > 120 ? QStringLiteral("I couldn't open the page for your phone.") : why, QString());
        toPhone = false;
    });
    const QString left = QStandardPaths::writableLocation(QStandardPaths::GenericStateLocation) + "/naberius/";     // cut off last time
    if (QFileInfo::exists(left + "controller-before")) QProcess::startDetached(tool("nab-two"), {"--put-back"});
    if (QFileInfo::exists(left + "frozen")) QProcess::startDetached(tool("nab-freeze"), {"--thaw"});
    QProcess::startDetached(tool("nab-play"), {"--mend", "300"});           // entries in the Steam library that lead nowhere
}
Orders::~Orders() { ice.disconnect(this); if (ice.state() != QProcess::NotRunning) { ice.closeWriteChannel(); if (!ice.waitForFinished(3000)) { ice.kill(); QProcess::execute(tool("nab-freeze"), {"--thaw"}); } }
    learner.disconnect(this); if (learner.state() != QProcess::NotRunning) { learner.terminate(); learner.waitForFinished(2000); } spirit.disconnect(this); if (spirit.state() != QProcess::NotRunning) { spirit.terminate(); if (!spirit.waitForFinished(4000)) { spirit.kill(); QProcess::execute(tool("nab-possess"), {"release"}); } }
    players.disconnect(this); if (isTwo()) { players.closeWriteChannel(); if (!players.waitForFinished(9000)) players.terminate(), players.waitForFinished(2000); } }

// How long a clip should be, from "thirty seconds", "the last two and a half minutes" or "a minute and a half".
static int length(const QString &words) {
    static const QHash<QString, double> says{{"a", 0}, {"and", 0}, {"of", 0}, {"half", .5}, {"one", 1}, {"two", 2}, {"couple", 2}, {"few", 3}, {"three", 3}, {"four", 4}, {"five", 5}, {"six", 6}, {"seven", 7}, {"eight", 8}, {"nine", 9}, {"ten", 10}, {"eleven", 11}, {"twelve", 12}, {"fifteen", 15},
        {"twenty", 20}, {"thirty", 30}, {"forty", 40}, {"fifty", 50}, {"sixty", 60}, {"seventy", 70}, {"eighty", 80}, {"ninety", 90}};
    static const QRegularExpression unit("^(second|sec|minute|min)s?$"), gap(R"([^a-z0-9.]+|\.(?!\d))");
    double all = 0, number = 0, before = 0;             // before: the unit right in front, for "a minute and a half"
    auto over = [&] { if (number == .5) all += .5 * before; number = before = 0; };
    for (const QString &w : words.toLower().split(gap, Qt::SkipEmptyParts)) {
        if (unit.match(w).hasMatch()) { before = w.startsWith('m') ? 60 : 1; all += (number > 0 ? number : 1) * before; number = 0; }
        else if (w[0].isDigit()) number = w.toDouble();
        else if (w == "hundred") number = std::max(number, 1.) * 100;
        else if (says.contains(w)) number += says[w];
        else over();
    }
    over(); const int s = qRound(all); return s < 5 ? 60 : std::min(s, 900);
}
// "Possess", "take over and grind to level 20", "beat this boss for me": he plays. Whatever else was said is what they want from him.
#define PLEASE R"(^\W*(?:(?:hey|ok|okay|yo|naberius|please|can you|could you|will you|would you|go ahead and|and|now|just|i want you to|i need you to)\W+)*)"
static bool handsOver(const QString &words) {
    static const QRegularExpression all(PLEASE
        R"((?:(?:possess(?:ed|es|ion)?|posses(?:sed)?)\b(?! (?:the|a|an) (?!game|controller))|take ?over\b(?! (?:the|a|an|that|this) (?!game|controller|fight|controls?|boss|level|part))|take (?:the |my |over the )?(?:controller|controls?|wheel|reins)\b|you (?:play|drive|do it|take over)\b|(?:it's |its )?your turn\W*$)"
        R"(|play (?:(?:this|it|on|the game|this game|the rest|along|a bit|a while|a round|this (?:part|level|bit|fight|one))(?: \w+){0,3} )?for me\b)"
        R"(|(?:beat|finish|win|solve|grind|farm|clear|fight|kill|defeat|complete|do|level|explore|collect|gather|get|walk|find)\b.*\bfor me\b))", QRegularExpression::CaseInsensitiveOption);
    static const QRegularExpression asks(PLEASE R"((?:(?:find|figure) out\b|do you\b|(?:find|get) (?:me )?(?:(?:a|an|some|any|the)\W+)?(?:\w+\W+){0,2}(?:guides?|builds?|walkthroughs?|tips?|videos?|wiki|info|information)\b))", QRegularExpression::CaseInsensitiveOption);     // to be told something, not to have it played
    static const QRegularExpression looksUp(R"(\b(clip|phone|screenshot|look|search|google|tell|volume|brightness|download|install|lights?)\b)", QRegularExpression::CaseInsensitiveOption);
    return words.split(' ', Qt::SkipEmptyParts).size() <= 60 && all.match(words).hasMatch() && !asks.match(words).hasMatch() && !looksUp.match(words).hasMatch();
}
// "Watch me", "let me show you", and later "do that again ten times", "do what I showed you until I have 500 gold".
static QString shown(const QString &words) {
    static const auto i = QRegularExpression::CaseInsensitiveOption;
    static const QRegularExpression
        watch(PLEASE R"((?:(?:watch|learn|study|copy) (?:me|this|closely|carefully|and learn|how i|what i|from me)\b|watch\W*$|remember what i(?:'m)? (?:do|doing)\b|pay attention\W*$|(?:let me|i'll|i will|i'm going to|i am going to|i'm gonna|i wanna|i want to) (?:show|teach) you\b))", i),
        again(PLEASE R"((?:(?:do|run|repeat|redo)\b.*\b(?:again|once more|(?:\w+|\d+) (?:more )?times|twice|all night(?: long)?|over and over|what (?:i|you) (?:just )?(?:showed|did|saw|learned|watched)|(?:like|the way) i (?:did|showed))\b|(?:do|run|repeat) (?:it|this|that|the [\w ]{2,30}?) (?:until|till)\b|(?:another|one more|\w+ more) (?:run|round|lap)s?\W*$))", i),
        other(R"(\b(clips?|videos?|movies?|trailer|youtube|search|google|phone|screenshot|volume|brightness|lights?|install|download|for me)\b)", i);
    if (words.split(' ', Qt::SkipEmptyParts).size() > 40 || other.match(words).hasMatch()) return {};
    return watch.match(words).hasMatch() ? QStringLiteral("show on") : again.match(words).hasMatch() ? QStringLiteral("show again") : QString();
}
// "Hold on": the whole game stands still. Only when nothing else was said, so "hold on, where do I go" is still a question.
static QString stands(const QString &words) {
    static const auto i = QRegularExpression::CaseInsensitiveOption;
    static const QRegularExpression
        stop(PLEASE R"((?:hold (?:on|up|it|everything)|hang on|freeze|(?:freeze|pause|stop|halt) (?:it|this|that|time|everything|the (?:game|world|cutscene|cut scene|scene|movie|video)|this (?:game|cutscene|cut scene|scene))|pause|time ?out|wait|(?:give me|wait|hold on|hang on)(?: for)? (?:a|one|1|two|2|five|5) (?:second|seconds|sec|moment|minute|minutes)|one (?:second|moment|minute)|be right back|brb|i'll be right back)(?: (?:for (?:a|one) (?:second|sec|moment|minute)|a (?:second|sec|moment|minute)|right there|now|please|naberius))*\W*$)", i),
        go(PLEASE R"((?:go on|carry on|continue|resume|unfreeze|unpause|un pause|keep going|let it (?:go|run)|time in|i'm back|im back|i am back|(?:continue|resume|unfreeze|unpause) (?:it|time|everything|the (?:game|world|cutscene)))(?: (?:now|please|naberius))*\W*$)", i);
    return stop.match(words).hasMatch() ? QStringLiteral("freeze on") : go.match(words).hasMatch() ? QStringLiteral("freeze off") : QString();
}
QString Orders::meant(const QString &words, bool legion) {
    if (legion) if (const QString l = Legion::meant(words); !l.isEmpty()) return l;
    static const auto i = QRegularExpression::CaseInsensitiveOption;
    if (const QString s = shown(words); !s.isEmpty()) return s;
    if (const QString s = stands(words); !s.isEmpty()) return s;
    static const QRegularExpression back(R"(\b(stop|end|quit|no more) (the )?possess|\b(let go of|give (me )?back|give me|hand (me )?back) (the |my )?(controller|controls?)\b)", i);
    if (back.match(words).hasMatch()) return QStringLiteral("possess off");
    if (handsOver(words)) return QStringLiteral("possess on");
    static const QRegularExpression full(R"(\bcharge (?:(?:it|this|up|back|to|a|the|my|battery|go|until|till|it's|is)\W+)*(full|fully|all the way|hundred|100)\b|\b(full|fully) charge\b|\bbattery (limit|protection|protector|cap)\b.*\boff\b|\b(turn|switch) off (the |my )?(battery|charge|charging) (limit|protection|protector|cap)\b|\bstop (protecting|limiting) (the |my )?battery\b)", i),
        spare(R"(\bcharge (?:(?:it|this|up|back|to|only|the|my|battery|go|until|till|it's|is|at)\W+)*(80|eighty)\b|\b(protect|limit|cap) (the |my )?(battery|charge|charging)\b|\bbattery (limit|protection|protector|cap)( mode)?( back)?( on)?\W*$|\b(turn|switch) on (the |my )?(battery|charge|charging) (limit|protection|protector|cap)\b|\bstop charging at\b)", i),
        asks(R"(^\W*(how|what|why|when|does|do|is|are|did|will|should)\b)", i), dont(R"(\b(don\W?t|do not|never|did(n\W?t| not)|does(n\W?t| not))\b)", i);
    const bool no = dont.match(words).hasMatch();       // "don't turn off clips" is nothing to do
    if (words.split(' ', Qt::SkipEmptyParts).size() <= 12 && !no && !asks.match(words).hasMatch()) {
        if (full.match(words).hasMatch()) return QStringLiteral("battery off");
        if (spare.match(words).hasMatch()) return QStringLiteral("battery on");
    }
    static const QRegularExpression
        question(R"(\b(is there|are there|does|has|have|which|where|how do|how can|how to|how many|what)\b)", i),
        two(R"(\b(two|2)[ -]*play(er|ers|a)\b|^\W*(?:(?:hey|ok|okay|naberius|please|start|stop|end|quit|switch|go|turn|on|off)\W+)*(to|too)[ -]*play(er|ers|a)\b|\bsplit (up )?(the |my )?(controllers|arms)\b)", i), one(R"(\b(one|won|1|single)[ -]*play(er|ers|a)\b)", i),
        light(R"(\b(joystick|joy stick|stick|sticks|controller|controllers|thumbstick)s?[ -]*(ring )?lights?\b|^\W*(turn |switch |put )?(on |off )?(the |your )?lights?( on| off)?\W*$)", i),
        box(R"(\b(mother|mothers|mutter|mudder)[ -]*(box|boxes|bucks|books|fox|blocks|bot|bach)\b)", i), other(R"(\b(other|brother|another)[ -]*box\b)", i),        // the second one only right after "connect to"
        // Misheard names only where "screen" makes it sure. The whole sentence has to be that, so an errand about files on the Thor stays one.
        thor(R"(^\W*(?:(?:hey|ok|okay|yo|naberius|please|can you|could you|i want to|i wanna|now|and|let's|lets)\W+)*(?:(?:connect|link|jack|hook|put|take|bring|get|switch)(?: me)?(?: up| over| on| back)?(?: in)?(?: on| to| onto| into)+|(?:show|open|give|see|view|watch|mirror|control|steer|use|stream|let me (?:see|use|control|steer|look at)|look at|leave|close|disconnect(?: me)?(?: from)?|get(?: me)? (?:off|out of|back from)|stop (?:showing|watching|mirroring|controlling|streaming|looking at)|unlink from)(?: me)?(?: on)?) )"
             R"((?:(?:my|the) )?(?:ayn )?(?:thor(?:'?s)?(?: screen)?|(?:tour|door|store|tor|torr|tore|thaw|sore|four|thorn)(?:'?s)? screen)(?:[ ,]+(?:here|again|now|please|over here|on (?:this|the|my) (?:go|legion go|screen|tv)))*\W*$)", i),
        leaves(R"(\b(?:leave|close|disconnect|off|out of|back from|stop|unlink)\b)", i),
        to(R"(\b(connect|boot|link|stream|jack)( me)?( up)?( in)?( to| into)?\b)", i), go(R"(\b(connect|boot|link|stream|jack|go|take|open|start|launch|show|switch|bring|get|wake)\b)", i),
        leave(R"(\b(disconnect|leave|close|stop|quit|exit|end|off|out|unlink)\b|\bback\b.*\bfrom\b)", i),
        clips(R"(^\W*((hey|ok|okay|yo|naberius|please|can you|could you|go ahead and|and|now)\W+)*(clip|klip|clipped)\W+(it|that|this|dat|the last|last|the past|past)\b)"
              R"(|^\W*((hey|ok|okay|naberius|please|can you|could you)\W+)*(save|make|take|get|grab|create|record|capture|keep)( me)? (a|the|that|this|my) (last )?clip( of (that|this|it))?( please)?\W*$)"
              R"(|^\W*((hey|ok|okay|naberius|please|can you|could you)\W+)*(save|record|capture|keep|grab) (me )?(the |my )?(last|past) [\w .-]*(second|sec|minute|min)s?\b|^\W*(clip|clips?|click that|flip that|cliff that|quick that|clip dad)\W*$)", i),
        mobile(R"(\b(my|the)? ?(i ?)?phone\b)", i), toMobile(R"(\b(send|show|put|get|share|give|open|move|bring|save)\b.*\b(clips?|videos?|it|that|this|them|those)\b.*\b(to|on|onto) (my |the )?(i ?)?phone\b)", i), showClips(R"(^\W*(show|open|give|see)( me)? (my |the )?clips?\W*$)", i),
        smooth(R"(\b(make|get|want|need)\b.*\bsmoother\b|\b(double|triple) (the |my )?(frames|frame ?rate|fps)\b|\bframe (generation|gen)\b|^\W*(even )?(smoother|smooth mode|extra frames)( mode)?( on| off| please)?\W*$|\b(turn|switch|stop) (on |off )?(the )?(smoother|smooth mode|extra frames)( on| off)?\b)", i),
        sharp(R"(\b(make|get|want|need)\b (me )?((it|this|that|the|my|a)( (game|picture|image|screen|graphics))? )?(look )?sharper( picture| image| graphics)?( please)?\W*$|^\W*(even )?sharper( picture| image| mode)?( on| off| please)?\W*$|\b(turn|switch|stop) (on |off )?(the )?sharper( picture| image| mode)?( on| off)?\b|\bfsr[ -]*(4|four)\b)", i),
        always(R"(\b(clips|clipping|recording)\b)", i), turn(R"(\b(turn|switch|start|stop|enable|disable)\b)", i),
        off(R"(\b(stop|off|end|quit|cancel|disable|no more|undo|out)\b)", i), on(R"(\b(on|start|enable|back)\b)", i);
    if (words.split(' ', Qt::SkipEmptyParts).size() > 12 || (no && !clips.match(words).hasMatch())) return {};
    // A question switches nothing on or off. "Is cool tune still running" gets its answer right away, the others are for Claude.
    #define FIRST R"(^\W*(?:(?:hey|ok|okay|yo|naberius|so|and|but|wait)\W+)*)"
    static const QRegularExpression whether(FIRST R"((?:is|are) (?:the |my |your )?(.+?) (?:still |already |currently )?(?:on|off|running|active)\W*$)", i),
        wonders(FIRST R"((?:why|when|who|where|which|what|how|should|would(?! you)|did|does|do (?:i|you|we|they)|is|are|was|were|has|have|can (?:i|we|this|it|he|they)|could (?:i|we|this|it)|will (?:it|this|he))\b)", i);
    if (const auto m = whether.match(words); m.hasMatch()) {
        static const QStringList all{"cool", "fast", "steady", "two", "lights", "clip", "battery", "sharp", "smooth", "box"};
        if (const QString job = meant(m.captured(1) + " on").section(' ', 0, 0); all.contains(job)) return job + " status";
    }
    const bool asking = wonders.match(words).hasMatch();
    if (const QString c = Cool::meant(words); !c.isEmpty() && (!asking || c == "status")) return "cool " + c;
    if (asking) return {};
    if (const QString f = Cool::fastMeant(words); !f.isEmpty()) return "fast " + f;
    if (const QString s = Cool::steadyMeant(words); !s.isEmpty()) return "steady " + s;
    if (question.match(words).hasMatch()) return {};
    if (thor.match(words).hasMatch()) return leaves.match(words).hasMatch() ? QStringLiteral("thor off") : QStringLiteral("thor on");
    if (const bool sure = box.match(words).hasMatch(); sure || (other.match(words).hasMatch() && to.match(words).hasMatch())) {
        if (leave.match(words).hasMatch()) return QStringLiteral("box off");
        return go.match(words).hasMatch() || (sure && words.split(' ', Qt::SkipEmptyParts).size() <= 3) ? QStringLiteral("box on") : QString();
    }
    if (clips.match(words).hasMatch()) return QString("clip %1%2").arg(length(words)).arg(mobile.match(words).hasMatch() ? "+phone" : "");
    if (smooth.match(words).hasMatch()) return off.match(words).hasMatch() ? QStringLiteral("smooth off") : QStringLiteral("smooth on");
    if (sharp.match(words).hasMatch()) return off.match(words).hasMatch() ? QStringLiteral("sharp off") : QStringLiteral("sharp on");
    if (toMobile.match(words).hasMatch() || showClips.match(words).hasMatch()) return QStringLiteral("phone on");
    static const QRegularExpression bare(R"(^\W*((hey|ok|okay|naberius|please|the|my)\W+)*(clips|clipping)( back)? (on|off)( again| please)?\W*$)", i);
    if (bare.match(words).hasMatch() || (always.match(words).hasMatch() && turn.match(words).hasMatch())) return off.match(words).hasMatch() ? QStringLiteral("clip off") : on.match(words).hasMatch() ? QStringLiteral("clip on") : QString();
    if (one.match(words).hasMatch()) return QStringLiteral("two off");
    if (two.match(words).hasMatch()) return off.match(words).hasMatch() ? QStringLiteral("two off") : QStringLiteral("two on");
    if (light.match(words).hasMatch()) return off.match(words).hasMatch() ? QStringLiteral("lights off") : on.match(words).hasMatch() ? QStringLiteral("lights on") : QString();
    return {};
}
QString Orders::heard(const QString &words) {
    if (legion && (!wondering() || !Legion::meant(words).isEmpty())) if (const QString done = legion->heard(words, wondering()); !done.isEmpty()) return done;
    const QStringList m = meant(words, false).split(' ', Qt::SkipEmptyParts);
    if (wondering()) {        // the answer to "How many times should I do it?"
        static const QRegularExpression no(R"(^\W*(no|nope|nah|not|later|never|none|zero|forget|cancel|nothing|stop|don't|do not)\b)", QRegularExpression::CaseInsensitiveOption),
            often(R"(\b(\d+|once|twice|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|hundred|dozen|couple|few|times?|until|till|all night|forever|as (?:often|long|many|much)|keep|over and over|yes|yeah|yep|sure|okay|ok|go|start|do it)\b)", QRegularExpression::CaseInsensitiveOption);
        wondered.invalidate();
        if (m.isEmpty() && no.match(words).hasMatch()) return QStringLiteral("Fine. Say \"do it again\" when you want it.");
        if (m.isEmpty() && often.match(words).hasMatch()) return repeat(words);
    }
    if (m.isEmpty()) return play(words);
    if (m.size() != 2) return {};
    if (m[0] == "freeze" && (!cool || (m[1] == "off" && !still))) return {};        // nothing stands still, so "go on" was about something else
    if (m[0] == "possess" && m[1] == "on") return possess(words);
    if (m[0] == "show" && m[1] == "again") return repeat(words);
    if (legion && Legion::paired()) if (const QString done = chained(m[0], m[1], words); !done.isEmpty()) return done;
    return ask(m[0], m[1]);
}
// The same words mean a little more once the PC is part of Legion.
QString Orders::chained(const QString &job, const QString &what, const QString &words) {
    static const QRegularExpression stop(R"(\b(stop|quit|end)\b)", QRegularExpression::CaseInsensitiveOption), clips(R"(\bclips?\b)", QRegularExpression::CaseInsensitiveOption);
    if (job == "box" && what == "off" && stop.match(words).hasMatch() && !streaming()) { QString say; if (legion->stopErrand(&say)) return say; }       // no picture to leave, so they mean the errand
    if (job == "phone" && what == "on" && !clips.match(words).hasMatch() && legion->hasFresh()) return legion->pass("phone");      // the newest thing is a result, not a clip
    if (job == "clip" && !what.endsWith("+phone") && clipper.state() == QProcess::NotRunning) onward = Legion::device(words);       // "clip that and send it to my Thor"
    return {};
}
bool Orders::streaming() { return QProcess::execute("pgrep", {"-x", "moonlight"}) == 0; }
// "Play Hades": the game may be here or on the mother box. Anything that isn't one of the games is for Claude.
QString Orders::wanted(const QString &words) {
    static const QRegularExpression start(R"(^\W*(?:(?:hey|ok|okay|yo|naberius|please|can you|could you|let's|lets|i want to|i wanna)\W+)*(?:play|start|launch|open|run|boot|boot up|start up|fire up|put on)\s+(?:up\s+)?(?:some\s+|the game\s+)?(.+?)(?:\s+(?:please|for me|now))*\W*$)", QRegularExpression::CaseInsensitiveOption);
    const auto m = start.match(words); return m.hasMatch() && words.split(' ', Qt::SkipEmptyParts).size() <= 14 ? m.captured(1) : QString();
}
QString Orders::play(const QString &words) {
    const QString game = wanted(words); if (game.isEmpty()) return {};
    QProcess p; p.start(tool("nab-play"), {"--quick", game});
    if (!p.waitForFinished(7000) || p.exitCode() != 0) return {};
    return QString::fromUtf8(p.readAllStandardOutput()).trimmed();
}
QString Orders::ask(const QString &job, const QString &what) {
    if (job == "cool" || job == "fast" || job == "steady") {
        Cool *mine = job == "fast" ? fast : job == "steady" ? steady : cool;
        if (!mine) return QStringLiteral("That works in Game Mode, while a game is open.");
        // Cool tune goes by the frame rate, which the other two change. Those two get along.
        QStringList ended;
        if (what == "on") for (Cool *rival : {cool, fast, steady}) if (rival != mine && (rival == cool || mine == cool) && rival->isOn()) { rival->ask("off"); ended << (rival == cool ? QStringLiteral("cool tune") : rival == fast ? QStringLiteral("full speed") : QStringLiteral("steady")); }
        QString first; if (!ended.isEmpty()) { first = ended.join(" and ") + (ended.size() > 1 ? " are" : " is") + " off for that. "; first[0] = first[0].toUpper(); }
        return first + mine->ask(what);
    }
    if (job == "lights") return lights->ask(what);
    if (legion && (job == "legion" || job == "sheet")) return legion->ask(job, what);
    if (job == "box") return box(what);
    if (job == "thor") return thor(what);
    if (job == "clip") return clip(what);
    if (job == "phone") return phone(what);
    if (job == "battery") return battery(what);
    if (job == "freeze") return freeze(what);
    if (job == "possess") {
        if (what == "status") return holding ? QStringLiteral("I have the controller.") : QStringLiteral("You have the controller.");
        if (what != "off") return possess(what == "on" ? QString() : what);
        if (spirit.state() == QProcess::NotRunning) return QStringLiteral("You already have it."); spirit.terminate(); return QStringLiteral("Letting go.");
    }
    if (job == "show") {
        if (what == "status") return watches ? QStringLiteral("I'm watching.") : holding ? QStringLiteral("I have the controller.") : QStringLiteral("You have the controller.");
        if (what != "off") return what == "on" ? watch() : repeat(what);
        if (!watches) return QStringLiteral("I'm not watching."); enough(); return QStringLiteral("One moment.");
    }
    if (job == "smooth" || job == "sharp") { QProcess p; p.start(tool(job == "sharp" ? "nab-sharp" : "nab-smooth"), {what}); p.waitForFinished(6000); const QString say = QString::fromUtf8(p.readAllStandardOutput()).trimmed(); return say.isEmpty() ? QStringLiteral("That didn't work. Ask me on the desktop to look into it.") : say; }
    if (job != "two") return QStringLiteral("cool, fast, steady, two, lights, box, clip, phone, battery, show, freeze, possess, sheet or legion");
    if (what == "status") return playing ? QStringLiteral("Two-player mode is on.") : isTwo() ? QStringLiteral("Waiting for both controllers to come off.") : QStringLiteral("Two-player mode is off.");
    if (what == "off") { if (!isTwo()) return QStringLiteral("It's already one player."); players.closeWriteChannel(); return QStringLiteral("Back to one player."); }
    if (what != "on") return QStringLiteral("on, off or status");
    if (isTwo()) return QStringLiteral("Two-player mode is already on.");
    if (!Lights::works()) return QStringLiteral("Two-player mode needs the next system update first.");
    players.start(tool("nab-two"), QStringList());
    if (!players.waitForStarted(2000)) return QStringLiteral("Two-player mode didn't start. Ask me on the desktop to look into it.");
    emit changed();
    return QStringLiteral("Two-player mode. One moment.");
}
// Lenovo's own protection: at 80 % the battery rests and the Go runs from the charger. Other limits it doesn't know.
QString Orders::battery(const QString &what) {
    QDBusConnection bus = QDBusConnection::systemBus(); QString at;
    const QDBusReply<QList<QDBusObjectPath>> all = QDBusInterface("org.freedesktop.UPower", "/org/freedesktop/UPower", "org.freedesktop.UPower", bus).call("EnumerateDevices");
    if (all.isValid()) for (const QDBusObjectPath &p : all.value()) if (p.path().contains("/battery_BAT")) at = p.path();
    QDBusInterface pack("org.freedesktop.UPower", at.isEmpty() ? QStringLiteral("/") : at, "org.freedesktop.UPower.Device", bus);
    if (at.isEmpty() || !pack.property("ChargeThresholdSupported").toBool()) return QStringLiteral("This battery has no protection I can switch.");
    if (what == "status") return pack.property("ChargeThresholdEnabled").toBool() ? QStringLiteral("The battery is protected. It stops at 80 percent.") : QStringLiteral("The battery charges all the way to full.");
    if (what != "on" && what != "off") return QStringLiteral("on, off or status");
    if (pack.call("EnableChargeThreshold", what == "on").type() == QDBusMessage::ErrorMessage) return QStringLiteral("I couldn't switch it. Ask me on the desktop to look into it.");
    return what == "on" ? QStringLiteral("The battery stops at 80 percent from now on.") : QStringLiteral("Charging all the way to full. Say \"protect the battery\" to go back to 80.");
}
// Why he can neither play nor watch you play at the moment, or nothing.
QString Orders::notNow() const {
    if (still) return QStringLiteral("The game stands still. Press any button first, and ask me again when it runs.");
    return isTwo() ? QStringLiteral("I can't hold two controllers at once. Clip one back on first, that ends two-player mode.") : QString();
}
QString Orders::possess(const QString &words) {
    static const QRegularExpression bare(PLEASE R"((?:possess\w*(?: (?:it|this|me|the game|this game|the controller))?|posses|take ?over|take (?:the |my )?(?:controller|controls?|wheel|reins)|you (?:play|drive|do it|take over)|(?:it's |its )?your turn|play (?:this |it |on |the game |this game )?for me)(?: (?:for me|now|please|for a bit|a bit))*\W*$)", QRegularExpression::CaseInsensitiveOption);
    if (!cool) return QStringLiteral("I can only do that in Game Mode, with a game open.");
    if (spirit.state() != QProcess::NotRunning) return QStringLiteral("I already have it.");
    if (const QString no = notNow(); !no.isEmpty()) return no;
    const QString game = Hold::playing(); if (game.isEmpty()) return QStringLiteral("Open a game first, then hand it to me.");
    spirit.start(tool("nab-possess"), {"play", game, "--", bare.match(words).hasMatch() ? QString() : words.simplified()});
    if (!spirit.waitForStarted(2000)) return QStringLiteral("That didn't work. Ask me on the desktop to look into it.");
    return QStringLiteral("Give me that. Touch anything and you have it back.");
}
QString Orders::watch() {
    if (!cool) return QStringLiteral("I can only do that in Game Mode, with a game open.");
    if (watches) return QStringLiteral("I'm watching already. Press Y1 three times when you're done.");
    if (const QString no = notNow(); !no.isEmpty()) return no;
    if (learner.state() != QProcess::NotRunning) return QStringLiteral("I'm still thinking about the last one. Try again in a moment.");
    const QString game = Hold::playing(); if (game.isEmpty()) return QStringLiteral("Open a game first, then show me.");
    wondered.invalidate(); learner.start(tool("nab-show"), {"watch", game});
    if (!learner.waitForStarted(2000)) return QStringLiteral("That didn't work. Ask me on the desktop to look into it.");
    return QStringLiteral("Go on, I'm watching. Press Y1 three times when you're done.");
}
QString Orders::freeze(const QString &what) {
    if (what == "status") return still ? QStringLiteral("Time stands still.") : QStringLiteral("Everything runs.");
    if (what == "off") { if (!still) return QStringLiteral("Everything runs already."); emit nudged(); return QStringLiteral("Get ready."); }
    if (what != "on") return QStringLiteral("on, off or status");
    if (!cool) return QStringLiteral("I can only do that in Game Mode, with a game open.");
    if (ice.state() != QProcess::NotRunning) return QStringLiteral("Time stands still already.");
    if (Hold::playing().isEmpty()) return QStringLiteral("Open a game first.");
    if (const QString no = notNow(); !no.isEmpty()) return no;
    if (holding || watches) return QStringLiteral("Not while I have my eyes on the controller.");
    ice.start(tool("nab-freeze"), QStringList());
    if (!ice.waitForStarted(2000)) return QStringLiteral("That didn't work. Ask me on the desktop to look into it.");
    return QStringLiteral("Time stands still.");
}
QString Orders::repeat(const QString &words) {
    if (!cool) return QStringLiteral("I can only do that in Game Mode, with a game open.");
    if (spirit.state() != QProcess::NotRunning) return QStringLiteral("I already have it.");
    if (const QString no = notNow(); !no.isEmpty()) return no;
    const QString game = Hold::playing(); if (game.isEmpty()) return QStringLiteral("Open the game first.");
    QProcess p; p.start(tool("nab-show"), {"list", game});
    if (p.waitForFinished(4000) && p.readAllStandardOutput().trimmed().isEmpty()) return QStringLiteral("Show me first. Say \"watch me\", and do it once.");
    spirit.start(tool("nab-show"), {"repeat", game, "--", words.simplified()});
    if (!spirit.waitForStarted(2000)) return QStringLiteral("That didn't work. Ask me on the desktop to look into it.");
    return QStringLiteral("My turn. Touch anything and you have it back.");
}
QString Orders::clip(const QString &what) {
    if (clipper.state() != QProcess::NotRunning) return QStringLiteral("I'm still on the last one.");
    const double ago = called.isValid() && called.elapsed() < 90000 ? called.elapsed() / 1000. : 0; called.invalidate();
    toPhone = what.endsWith("+phone"); const QString much = what.section('+', 0, 0);
    clipper.start(tool("nab-clip"), {much, "--ago", QString::number(ago, 'f', 1), "--json"});
    return much == "on" || much == "off" || much == "status" ? QStringLiteral("One moment.") : QStringLiteral("Clipping that.");
}
QString Orders::phone(const QString &what) {
    if (what != "on") { QProcess::startDetached(tool("nab-phone"), {"off"}); return QStringLiteral("The page for your phone is closed."); }
    if (page.state() == QProcess::NotRunning) page.start(tool("nab-phone"), QStringList());
    return QStringLiteral("Getting your clips ready.");
}
QString Orders::box(const QString &what) {
    QProcess p; p.start(tool("nab-box"), {"status"}); p.waitForFinished(4500);
    const QString now = QString::fromLatin1(p.readAllStandardOutput()).trimmed();
    if (now == "thor") return what == "off" ? thor(what) : QStringLiteral("You are on your Thor right now. Leave it first, then ask again.");
    if (now == "unpaired") return QStringLiteral("The mother box isn't connected to this Go yet. Open Moonlight and add your PC first.");
    if (now.isEmpty() && what == "on") { QProcess::startDetached(tool("nab-box"), {"go"}); return QStringLiteral("Connecting to the mother box. That can take a moment."); }        // it says itself what is wrong
    if (now.isEmpty()) return QStringLiteral("I couldn't look for the mother box. Ask me on the desktop to look into it.");
    if (now == "waking") {
        if (what == "off") QProcess::startDetached(tool("nab-box"), {"leave"});
        return what == "off" ? QStringLiteral("Fine, I'm not waiting for it any more.") : what == "on" ? QStringLiteral("I'm still waking it up. That can take a minute.") : QStringLiteral("The mother box is waking up.");
    }
    if (now == "open" && what != "off") return what == "on" ? QStringLiteral("Moonlight is open already. Pick your PC there, or close it and ask me again.") : QStringLiteral("Moonlight is open.");
    if (what == "status") return now == "here" ? QStringLiteral("You are on the mother box.") : now == "ready" ? QStringLiteral("The mother box is awake.") : now == "away" ? QStringLiteral("The mother box is awake, and I can reach it from here.") : now == "far" ? QStringLiteral("I can't reach the mother box from here. It's off or asleep.") : QStringLiteral("The mother box is asleep.");
    if (what == "off") { if (now != "here" && now != "open") return QStringLiteral("We aren't connected to the mother box."); QProcess::startDetached(tool("nab-box"), {"leave"}); return QStringLiteral("Leaving the mother box. It keeps running."); }
    if (what != "on") return QStringLiteral("on, off or status");
    if (now == "here") return QStringLiteral("You are already on the mother box.");
    if (now == "far") return QStringLiteral("I can't reach the mother box from here. It's off, asleep, or this Go isn't signed in to Tailscale.");
    QProcess::startDetached(tool("nab-box"), now == "asleep" ? QStringList{"go", "told"} : QStringList{"go"});
    if (now == "away") return QStringLiteral("Connecting to the mother box from afar. The picture is a bit lighter so it keeps up.");
    return now == "ready" ? QStringLiteral("Connecting to the mother box.") : QStringLiteral("The mother box is asleep. I'm waking it up. That can take a minute.");
}
// The Thor's screen on this Go, through Legion.
QString Orders::thor(const QString &what) {
    QProcess p; p.start(tool("nab-box"), {"status"}); p.waitForFinished(4500);
    const QString now = QString::fromLatin1(p.readAllStandardOutput()).trimmed();
    if (what == "off") { if (now != "thor") return QStringLiteral("We aren't on your Thor."); QProcess::startDetached(tool("nab-box"), {"leave"}); return QStringLiteral("Leaving your Thor. It keeps running."); }
    if (what == "status") return now == "thor" ? QStringLiteral("You are on your Thor.") : QStringLiteral("We aren't on your Thor.");
    if (what != "on") return QStringLiteral("on, off or status");
    if (now == "thor") return QStringLiteral("You are already on your Thor.");
    if (now == "here" || now == "open" || now == "waking") return QStringLiteral("The mother box has the screen. Leave it first, then ask again.");
    if (!Legion::paired()) return QStringLiteral("That goes through Legion, and this Go isn't linked yet. Open Legion on your PC and pick \"Link a device\".");
    QProcess::startDetached(tool("nab-box"), {"go", "thor"}); return QStringLiteral("Reaching for your Thor. If it asks something, touch yes on it.");
}
void Orders::read(QProcess &from) {
    while (from.canReadLine()) {
        const QJsonObject o = QJsonDocument::fromJson(from.readLine()).object();
        if (&from == &ice && o["state"] == "pressed") { emit nudged(); continue; }
        if (const QString s = o["state"].toString(); !s.isEmpty()) { (&from == &spirit ? holding : &from == &learner ? watches : &from == &ice ? still : playing) = s == "on" || s == "watching" || s == "frozen"; emit changed(); }
        if (!o.contains("say")) continue;
        const QString say = o["say"].toString();
        if (o["listen"].toBool()) { wondered.start(); emit asks(say); } else if (o["stay"].toBool()) emit reports(say); else emit said(say);
    }
}
