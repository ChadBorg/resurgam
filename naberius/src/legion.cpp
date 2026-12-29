#include "legion.h"
#include "cool.h"
#include "hold.h"
#include "sayings.h"
#include <fcntl.h>
#include <unistd.h>
#include <QDateTime>
#include <QDesktopServices>
#include <QFile>
#include <QFileInfo>
#include <QJsonArray>
#include <QJsonDocument>
#include <QRegularExpression>
#include <QStandardPaths>
#include <QUrl>

// ---------------------------------------------------------------- what you say
// In these a space stands for anything between two words, " ?" for maybe something, and the names in capitals for the lists below.
static QRegularExpression rx(QString p) {
    static const QList<std::pair<QString, QString>> lists{
        {"PLEASE", R"(^\W*(?:(?:hey|hi|ok|okay|yo|so|um|uh|alright|all right|naberius|neighbou?rs?|nebris|nibrus|please|can you|could you|will you|would you|go ahead and|and|now|then|just|go|i want you to|i need you to|i'd like you to|i want to|i wanna|i'd like to|i need to|you should|let's) )*)"},
        {"ERRAND", "(?:(?:the|my|that|this|our|your|all|both|every|all the|all my) )?errands?"},
        // The mother box as she is heard, and what else the PC gets called. "The computer" alone may be one in the game.
        {"BOX", "(?:(?:(?:the|my|our) )?MOTHER|(?:my|our) (?:(?:home|gaming|actual|big|own|other) )?(?:pc|computer|desktop pc|desktop computer)|(?:the )?home (?:pc|computer)|the (?:pc|computer) at home)"},
        {"MOTHER", "(?:mother|mothers|mother's|mutter|mudder|motha)[ -]*(?:box|boxes|bucks|books|book|fox|blocks|block|bot|bots|bach|vox|bugs|backs|pox)"},
        {"THOR", "(?:(?:the|my|our) (?:ayn )?thor|(?:ayn )?thor|(?:my|our) (?:ayn )?(?:tour|door|store|torr|tor|tore|for|four|thaw|sore|thorn))"},
        {"NAB", "(?:(?:the|my) )?(?:naberius|nebris|nibrus|neighbou?r|one|bat)"},
        {"GO", "(?:(?:the|my|our) )?(?:legion go|lenovo|legion|go)"},
        // Work a PC can do. Not "open" or "start", those are for games and for the stream.
        {"WORK", "(?:find|look|search|check|see|go through|google|research|browse|download|create|make|write|draw|design|draft|summari[sz]e|read|sort|organi[sz]e|clean|rename|convert|edit|transcribe|translate|compare|copy|zip|unzip|fetch|pull|grab|get|count|list|figure|work|dig|collect|gather|put together|build|send|bring|delete|move|back up|calculate|plan|print|scan|tell|remind|do|turn|give|show|use|pick|choose|update|install|fix|trim|cut|shrink|merge|combine|resize|crop|save|upload|email|explain|add|change|fill|prepare|set up)"},
    };
    for (const auto &[name, list] : lists) p.replace(name == "PLEASE" ? QRegularExpression(name) : QRegularExpression("\\b" + name + "\\b"), QString(list));
    p.replace("[ -]", "[\x01-]"); p.replace(" ?", R"(\W*)"); p.replace(' ', R"(\W+)"); p.replace('\x01', ' ');
    return QRegularExpression(p, QRegularExpression::CaseInsensitiveOption);
}
#define IS(name, pattern) static const QRegularExpression name = rx(QStringLiteral(pattern))
static int count(const QString &s) { static const QRegularExpression gap(R"([^\w'’]+)"); return int(s.split(gap, Qt::SkipEmptyParts).size()); }

// What a PC keeps, so "open my resume" is work and "open Steam" isn't.
static bool paper(const QString &words) {
    IS(r, "\\b(?:files?|folders?|documents?|docs?|pdfs?|photos?|pictures?|images?|screenshots?|videos?|clips?|spreadsheets?|sheets?|emails?|pages?|websites?|resume|r[ée]sum[ée]|cv|letters?|notes?|essays?|papers?|invoices?|receipts?|downloads?|backups?|scans?|saves?|recipes?|lists?|report|tax(?:es)?)\\b");
    return r.match(words).hasMatch();
}
// Whether there is something in it the PC can start on. "Do that" needs somebody who knows what was said before, and that is Claude.
// Showing the PC here, waking it up and starting a game on it aren't work, they are the stream.
static bool work(const QString &rest) {
    IS(vague, "^\\W*(?:(?:please|just|go|and|to|can|you|do|handle|finish|take care of|work on|help|help me with|with|for|on|try) )*(?:(?:this|that|it|them|these|those|me|us|something|so|all|all of (?:this|that|it)|the (?:rest|job|work|thing))(?: |\\W*$))*(?:(?:for me|please|now|instead|then|too|as well|again)(?: |\\W*$))*$");
    IS(stream, "^\\W*(?:(?:please|just|go|and) )*(?:(?:play (?!around|with)|(?:stream|connect|link|boot|wake|come|sleep|shut|restart|reboot)\\b)|(?:go|get|turn) (?:to sleep|on|off|up|ready)\\W*$"
        "|show (?:me )?(?:(?:the|its|my|your) )?(?:screen|desktop|display)\\b|(?:start|launch|run|open|load|fire up|put on|bring up|pull up|show)(?: up)?(?: [\\w']+){1,4}\\W*$)");
    return count(rest) >= 2 && !vague.match(rest).hasMatch() && (!stream.match(rest).hasMatch() || paper(rest));
}
static bool errand(const QString &words) {
    QRegularExpressionMatch m; auto is = [&](const QRegularExpression &r) { m = r.match(words); return m.hasMatch(); };
    // "Use the mother box to ...", "have her ...", "get her to ..."
    IS(use, "PLEASE(?:use|using|have|let|make) BOX (?!(?:on|in|at|with|near|here|there|or|before|after|against|as|until|inside|under|because|is|was|but|already|yet|ready|now what)\\b)(?:(?:to|and|for|so|then|go) )*(.+)$");
    if (is(use)) return work(m.captured(1));
    IS(order, "PLEASE(?:(?:get|put|i want|i need|i would like|i'd like|want|need) BOX to|(?:send|order|command|tell) BOX (?:to|and)) (?!(?:my|the|a|an|this|that|me|here|sleep|bed)\\b)(.+)$");
    if (is(order)) return work(m.captured(1));
    IS(asks, "PLEASEask BOX (.+)$"); if (is(asks)) return work(m.captured(1));
    IS(could, "^\\W*(?:(?:hey|ok|okay|naberius|please|so) )*(?:can|could|will|would) BOX (?:please )?((?:WORK) .+)$");
    if (is(could)) return work(m.captured(1));
    IS(job, "PLEASE(?:give|hand|send|get) BOX (?:a|an|this|the|that|another|some|my|one more) (?:new |little |small |quick )*(?:job|task|errand|order|mission|assignment|work|homework)\\b\\W*(.*)$");
    if (is(job)) return work(m.captured(1));
    // "I assigned the work to my mother box. Have it find the files and ..."
    IS(assign, "PLEASE(?:(?:i|i've|i have|i'm|we) )?(assign|assigned|assigning|delegate|delegated|hand|handed|give|gave|giving|pass|passed|leave|put|throw|send) (.*?) ?\\b(?:to|for|with|on|over to) BOX\\b\\W*(.*)$");
    if (is(assign)) {
        const QString what = m.captured(2), rest = m.captured(3); if (count(rest) >= 3 && work(rest)) return true;
        IS(job, "^(?:the|a|an|my) (?:job|task|work|errand) .+ .+"); IS(sure, "^(?:assign|delegate)"); if (count(rest) <= 1 && (job.match(what).hasMatch() || sure.match(m.captured(1)).hasMatch())) return work(what);
        return false;
    }
    IS(named, "PLEASE(?:(?:new|another|an|i have an|here's an|here is an) )?errand for BOX\\W+(.+)$"); if (is(named)) return work(m.captured(1));
    // "Mother box, find ..."
    IS(called, "PLEASEBOX\\W+(?:(?:please|can you|could you|would you|i want you to|i need you to|you|go|and|to|hey|now) )*((?:WORK|open) .+)$");
    if (is(called) && work(m.captured(1))) return count(words) >= 4;
    IS(wonders, "PLEASE(?:mother|mutter|mudder)[ -]*(?:box|bucks|books|fox|blocks)\\W+(?:how much (?:room|space|storage)|what's on|what files|do i have|where (?:is|are|did i (?:put|save)) my) .+$|PLEASEBOX\\s*[,:]\\W*(?:is there|are there|what|when|who|which|where|how|does|did|do|is) .{10,}$");
    if (is(wonders)) return true;
    // "On the mother box, find ...", "go to my PC and look up ..."
    IS(there, "PLEASE(?:(?:hop|jump|log|get|over) )?(?:on|onto|to|into|with|through|using|via|in) BOX\\W+(?:(?:please|can you|could you|i want you to|i need you to|you|go|and|then|to|now) )*((?:WORK) .+)$");
    if (is(there)) { IS(only, "^show\\b"); return work(m.captured(1)) && !only.match(m.captured(1)).hasMatch(); }
    // "Search my computer for ..."
    IS(through, "PLEASE(?:search|check|scan|go through|look through|look around|look around on|dig through|clean up|organi[sz]e|back up|sort) BOX (?:for|and|to|if|by) (.+)$");
    if (is(through)) return work(m.captured(1));
    // "Find ... on the mother box and send it to my Thor". Fetching needs something to fetch: "get me on the mother box" is the stream.
    IS(on, "PLEASE(WORK) (.*?) ?\\b(on|in|from|off|through|via|with|using) BOX\\b\\W*(.*)$");
    if (is(on)) {
        const QString verb = m.captured(1).toLower(), what = m.captured(2), rest = m.captured(4); const bool out = QStringList{"from", "off"}.contains(m.captured(3).toLower());
        IS(small, "^\\W*(?:(?:me|us|it|this|that|them|him|her|he|the game|the picture|this game|back|out|over|up|in|into|on|onto|everything|all of (?:it|this|that)|the screen|the stream|for|at|through|around|right|again|to|the|a)(?: |\\W*$))*$");
        const bool thing = !small.match(what).hasMatch(), more = count(rest) >= 3 && work(rest);
        static const QStringList stream{"get", "bring", "show", "turn", "use", "give"};
        if (stream.contains(verb) && !(thing && ((out && work(verb + ' ' + what)) || (verb == "get" && paper(what))))) return false;
        IS(game, "^(?:it|this|the game|this game|the picture|the screen)\\b"); if (verb == "make" && game.match(what).hasMatch()) return false;
        return thing || more;
    }
    // "Find my resume and send it down the chain to my Thor"
    IS(chain, "PLEASE(?:WORK) (.+) (?:down|along|through|over|up) the (?:daisy )?chain\\b"); if (is(chain)) return count(m.captured(1)) >= 3;
    return false;
}

#define LIKE_THAT "(?:that|this|it|them|those|these|(?:that|this|the|my|those|these) (?:(?:last|newest|latest|new|whole) )*(?:ones?|files?|results?|pictures?|photos?|videos?|clips?|documents?|answer|thing|stuff|page))"
#define DOWN "(?:(?:over|back|down|on|along|straight|also|down the chain|down the daisy chain|through the chain|along the chain) )*"
#define TAIL "(?: (?:too|as well|please|now|for me|naberius))*\\W*$"
QString Legion::device(const QString &words) {
    IS(thor, "\\b(?:to|onto|on|for|with) (?:THOR|NAB on THOR)" TAIL); IS(go, "\\b(?:to|onto|on|for) (?:GO|NAB on GO)" TAIL); IS(box, "\\b(?:to|onto|on) (?:BOX|NAB on BOX)" TAIL);
    IS(both, "\\b(?:to|on|onto) (?:both|both of (?:them|you)|my thor and (?:the|my) go|the go and (?:the|my) thor)" TAIL); IS(all, "\\b(?:(?:to|on|onto) (?:all of (?:them|you)|all my devices|everybody|everyone|every one|the whole legion|all the naberiuses)|everywhere)" TAIL);
    IS(other, "\\b(?:to|on|onto) (?:the|my) other (?:one|naberius|bat|head|handheld)" TAIL);
    for (const auto &[r, name] : {std::pair{&both, "both"}, {&all, "all"}, {&other, "other"}, {&thor, "thor"}, {&box, "box"}, {&go, "go"}}) if (r->match(words).hasMatch()) return QString::fromLatin1(name);
    return {};
}
static QString sends(const QString &words) {
    IS(send, "PLEASE(?:send|share|beam|push|forward|transfer|copy) " LIKE_THAT " " DOWN "(?:to|onto|on|for|with|everywhere)\\b.*$"); IS(more, "\\b(?:and|then) (?!(?:the|my) (?:go|legion|thor)\\b)|\\b(?:where|how|what|when)\\b");
    IS(give, "PLEASE(?:give|bring|take|pass|hand|put|throw|drop|get|shoot|move) " LIKE_THAT " " DOWN "(?:to|onto|on) (?:my|our|BOX|NAB on)\\b.*$");         // these are also what people do in games: "bring it to Thor"
    if (more.match(words).hasMatch() || !(send.match(words).hasMatch() || give.match(words).hasMatch())) return {};
    const QString to = Legion::device(words); IS(clear, "\\bthor\\b"); if (to == "thor" && !send.match(words).hasMatch() && !clear.match(words).hasMatch()) return {};        // "bring it to my door"
    return to.isEmpty() ? QString() : "send " + to;
}

// "Remember that my sister's birthday is ..." is for the Vessel. "Remember that boss, where was he" is about the game.
static QString vesselWords(const QString &words) {
    IS(front, "PLEASEforget (?:what|everything|all) (?:i|you)?"); IS(asks, "\\b(?:where|how|which|who|who's|whose|what|what's|whats|why)\\b|\\?\\W*$");
    IS(says, "\\b(?:is|are|was|were|am|i'm|we're|i've|likes?|loves?|hates?|have|has|need|needs|want|wants|prefer|prefers|play|plays|live|lives|works?|born|called|named|keep|use|can|can't|don't|doesn't|never|always)\\b|\\w's\\b");
    IS(that, "PLEASE(?:remember|don't forget|do not forget|never forget|keep in mind|make a note|note|take a note|write down|put in the (?:brass )?vessel)(?: this)? that (?!(?:guy|man|woman|boss|part|place|one|door|time|thing|game|room|spot|key|item|enemy|npc|quest|level|fight|weapon|song|for|please|naberius|again|now)\\b)(.+)$");
    IS(mine, "PLEASE(?:remember|don't forget|keep in mind|note)(?: this)? ((?:my|our|i|i'm|i am|i've|we|we're) .+)$");
    if (!asks.match(QString(words).remove(front)).hasMatch()) {
        if (const auto m = that.match(words); m.hasMatch() && count(m.captured(1)) >= 3) return QStringLiteral("vessel keep");
        if (const auto m = mine.match(words); m.hasMatch() && count(m.captured(1)) >= 4 && says.match(m.captured(1)).hasMatch()) return QStringLiteral("vessel keep");
        IS(drop, "PLEASEforget (?:(that) .+ .+ .+|(?:about )?(?:my|our) (?!last|question|message|order|request|game|build|save).+|(?:what|everything|all) i (?:said|told you) (?:about|on) .+|(?:what|everything|all) (?:(?:i|you) (?:said|told you|know|knew|remember|remembered) )?(?:about|on) (?:my|our|me|us|the) ?.*)$");
        if (const auto m = drop.match(words); m.hasMatch() && (m.captured(1).isEmpty() || says.match(words).hasMatch())) return QStringLiteral("vessel drop");
    }
    IS(recall, "PLEASE(?:what (?:do|did) you (?:still )?remember(?: (?:about|of) (?:me|us|my|our)\\b.*| so far| right now)?|what did i (?:tell|ask) you to (?:remember|keep)|what (?:do|did) (?:i tell )?you know about (?:me|us|my (?!game|save|build|character|weapon|quest)|our )\\b.*|do you (?:still )?remember my .+|(?:what's|what is|show me what's|show me) (?:in )?(?:the|your) (?:brass )?vessel|what's in your memory)\\W*$");
    IS(mygame, "\\b(?:sword|weapon|armou?r|build|quest|save|character|class|key|door|boss|loadout|gun|spell)\\b");
    return recall.match(words).hasMatch() && !mygame.match(words).hasMatch() ? QStringLiteral("vessel ask") : QString();
}

static QString about(const QString &words) {
    // how it is going
    IS(doing, "PLEASE(?:what's|what is|whats) BOX (?:doing|working on|up to|busy with)\\b"); IS(going, "PLEASEhow(?:'s| is| are) (?:BOX|ERRAND) (?:doing|going|coming|getting)\\b");
    IS(ready, "PLEASE(?:is|are|has) (?:BOX|ERRAND) (?:(?:still|already) )?(?:done|finished|busy|working|at it|on it|running)\\b"); IS(far, "PLEASEhow (?:far along|long) (?:is|are|does|will) (?:BOX|ERRAND)\\b|PLEASEhow far is (?:ERRAND\\b|BOX with\\b)");
    IS(fresh, "PLEASE(?:(?:is there|are there|got|do you have|have you got) )?(?:any )?(?:news|word|updates?|anything) (?:from|on|about) (?:BOX|ERRAND)\\W*$"); IS(check, "PLEASEcheck (?:in on|up on|in with|on) (?:BOX|ERRAND)\\W*$");
    IS(state, "PLEASE(?:(?:what's|what is|give me|show me|tell me) )?(?:the )?(?:status|state) (?:of|on|from) (?:BOX|ERRAND)\\W*$|PLEASE(?:BOX|ERRAND) status\\W*$|PLEASE(?:what|which) errands? (?:are|is) (?:there|running|open|left)\\W*$"); IS(did, "PLEASE(?:did|has) BOX (?:already )?(?:find|found|finish|finished|get|got|done|make|made|answer|answered|send|sent|do)\\b");
    for (const QRegularExpression *r : {&doing, &going, &ready, &far, &fresh, &check, &state, &did}) if (r->match(words).hasMatch()) return QStringLiteral("errand status");
    IS(last, "PLEASEwhat(?:(?:'s| is| was) the (?:answer|result)s? (?:from|of) BOX| (?:did|has) BOX (?:say|said|find|found|answer|answered|write|tell|told|do|done|make|made)(?: (?:me|you|us|again))?|(?:'s| is| was) the last thing BOX (?:said|found|did))\\W*$");
    if (last.match(words).hasMatch()) return QStringLiteral("errand last");
    IS(maybe, "PLEASE(?:is|are) (?:it|that|you) (?:done|finished)(?: (?:yet|already|now|with (?:it|that|the errand)))*\\W*$"); if (maybe.match(words).hasMatch()) return QStringLiteral("errand maybe");
    IS(stop, "PLEASE(?:(?:stop|cancel|abort|quit|end|call off|kill|drop|scrap|forget|forget about|never mind|nevermind) (?:ERRAND|what BOX is doing|the (?:job|work|task) on BOX)|cancel BOX|(?:tell|have|get|make) BOX (?:to )?(?:cancel|abort|drop it|forget (?:it|that|about it)|never mind|nevermind|call it off|(?:stop|quit)(?: (?:it|that|this|now|working|everything|what (?:it|she|he)(?:'s| is) doing|(?:working )?(?:on )?(?:ERRAND|(?:the|that|this) (?:job|work|task)|it|that)))?)\\b)\\W*(?:please)?\\W*$");
    if (stop.match(words).hasMatch()) return QStringLiteral("errand stop");
    // an answer in your own words to something she asked: "tell the mother box the second one"
    IS(tell, "PLEASE(?:tell|answer|say to) BOX (?!to\\b|and\\b)(.+)$"); if (tell.match(words).hasMatch()) return QStringLiteral("errand answer");
    IS(saying, "PLEASE(?:say|answer) (yes|no) to BOX\\W*$"); if (saying.match(words).hasMatch()) return QStringLiteral("errand answer");
    IS(phone, "PLEASE(?:open|show|get|put|give|add|bring) (?:me )?(?:(?:the )?legion(?: page| link| code)?|BOX|my phone) (?:on|to|for|onto|into) (?:my (?:i ?)?phone|legion)\\W*$"); if (phone.match(words).hasMatch()) return QStringLiteral("legion phone");
    IS(join, "PLEASEjoin (?:legion\\W*$|(?:the )?(?:legion|code|legion with|legion code|legion with (?:the )?code)\\W+(?:[a-z0-9][ -]*){8}\\W*$)"); static const QRegularExpression typed(R"(^\s*join\s+[A-Z2-9]{4}[ -]?[A-Z2-9]{4}\s*$)");
    if (join.match(words).hasMatch() || typed.match(words).hasMatch()) return QStringLiteral("legion join");
    return {};
}

// "What can I say", and "what can I say about clips"
static QString asksSheet(const QString &words) {
    IS(all, "PLEASE(?:(?:and|again|wait) )*(?:what (?:all )?(?:can|could|do|should|may|else can) (?:i|we) (?:all )?(?:say|ask|ask you|tell you|say to you|ask you to do)|what (?:all |else )?can you do|what (?:can|do) you understand|help"
        "|(?:show|give|tell|read)(?: me)? (?:(?:what|everything|all) (?:i can say|you can do|i can ask|i can ask you)|(?:the|your|all the|all your|my|a list of the|the list of) (?:commands?|command list|code words?|codewords|code phrases|phrases|sayings|(?:(?:cheat|command) )?sheet)(?: list| sheet)?)|(?:what are|what were|list|i forgot|i forget) (?:the|your|all the|all your|my) (?:commands|code words|codewords|code phrases|phrases|sayings)|commands|command list|(?:the )?(?:command|cheat) sheet)(?: (?:again|now|right now|please|naberius|for me|with you))*\\W*$");
    if (all.match(words).hasMatch()) return QStringLiteral("sheet on");
    IS(some, "PLEASE(?:(?:what (?:all )?(?:can|could|do|should) i (?:say|ask|ask you|tell you)|show me what i can say|help|(?:what are|show me) (?:the|your) (?:commands|code words|phrases)) (?:about|for|with|to)|(?:what's|what is|what was|what were) the (?:commands?|words?|code words?|phrases?) (?:for|about)) (.{2,40}?)(?: (?:again|please|now))*\\W*$");
    if (const auto m = some.match(words); m.hasMatch()) if (const QString t = Sayings::topic(m.captured(1)); !t.isEmpty()) return "sheet " + t;
    return {};
}

QString Legion::meant(const QString &said) {
    QString words = said; words.replace(QChar(0x2019), '\'');
    IS(dont, "^\\W*(?:(?:hey|ok|okay|naberius|please|no) )*(?:don't|do not|never)\\b(?! (?:forget|mind)\\b)"); if (dont.match(words).hasMatch()) return {};
    for (auto *f : {asksSheet, sends, vesselWords, about}) if (const QString s = f(words); !s.isEmpty()) return s;
    return errand(words) ? QStringLiteral("errand do") : QString();
}
// Nothing but a yes or a no. "Yes, but where do I go" is about the game, and "yes, but only the first" isn't a yes.
QString Legion::reply(const QString &said) {
    QString words = said; words.replace(QChar(0x2019), '\'');
    #define SOFT "(?:please|naberius|thanks|thank you|then|it's fine|that's fine|that's okay|you can|you may|for me|mother box)"
    IS(yes, "^\\W*(?:(?:uh|um|uhm|er|well|oh|hmm|naberius|mother box) )*(?:(?:yes|yeah|yep|yup|yes sir|sure|ok|okay|of course|absolutely|definitely|go ahead|go for it|do it|please do|alright|all right|fine|sounds good|correct|why not|you (?:can|may) (?:do (?:it|that)|(?:delete|send|move|run|install|change|rename) (?:it|them|those|that)))(?:\\W+|$))+(?:(?:" SOFT "|do it|do that|go ahead|delete (?:them|it|those)|send (?:them|it|those)|move (?:them|it|those)|install it|run it)(?:\\W+|$))*$");
    IS(no, "^\\W*(?:(?:please|naberius|uh|um|uhm|er|well|oh|hmm|mother box) )*(?:(?:no|nope|nah|no way|no thanks|no thank you|don't|do not|don't do (?:it|that)|better not|rather not|leave (?:it|them|those)|keep (?:it|them|those)|absolutely not|stop)(?:\\W+|$))+(?:(?:" SOFT "|do it|do that|don't|leave (?:it|them|those)|keep (?:it|them|those)|delete (?:them|it)|send it|alone)(?:\\W+|$))*$");
    IS(later, "^\\W*(?:(?:naberius|hey|please|no|nah|uh|um) )*(?:not now|not right now|later|maybe later|ask me later|ask (?:me )?again later|in a (?:bit|minute|moment)|remind me later)(?: (?:please|naberius))*\\W*$");
    return later.match(words).hasMatch() ? QStringLiteral("later") : no.match(words).hasMatch() ? QStringLiteral("no") : yes.match(words).hasMatch() ? QStringLiteral("yes") : QString();
}

// ---------------------------------------------------------------- doing it
static QString place(QStandardPaths::StandardLocation l, const char *file) { return QStandardPaths::writableLocation(l) + file; }
static QString home() { return place(QStandardPaths::GenericStateLocation, "/naberius/legion"); }
bool Legion::paired() { return QFileInfo::exists(place(QStandardPaths::GenericStateLocation, "/naberius/legion/settings.json")); }         // nab-legion has it there exactly as long
QString Legion::vessel() {
    if (!paired()) return {};
    QFile f(place(QStandardPaths::GenericStateLocation, "/naberius/legion/vessel.txt")); return f.open(QIODevice::ReadOnly) ? QString::fromUtf8(f.read(24000)).left(6000).trimmed() : QString();
}
QString Legion::tool() { const QString c = Cool::program(); return c.isEmpty() ? c : QFileInfo(c).path() + "/nab-legion"; }
static const char *const ALONE = "The mother box isn't part of Legion yet. Open Legion on your PC and pick \"Link a device\". It shows a code, and you type \"join\" and the code to me on the desktop.";
static const char *const BROKEN = "That didn't work. Ask me on the desktop to look into it.";

Legion::Legion(QObject *parent) : QObject(parent) {
    looker.setProcessChannelMode(QProcess::ForwardedErrorChannel);
    connect(&looker, &QProcess::finished, this, [this](int code) {
        const QJsonDocument d = QJsonDocument::fromJson(looker.readAllStandardOutput());
        if (code == 0 && !d.isNull()) {
            open = d["open"].toInt(); QList<QJsonObject> now; bool still = false;
            for (const QJsonObject &n : std::as_const(news)) if (n["mine"].toBool()) now << n;
            for (const QJsonValue v : (d.isArray() ? d.array() : d["news"].toArray())) {
                QJsonObject n = v.toObject(); const QString id = n["id"].toString(), to = n["question"].toString();
                const bool asks = n["kind"] == "question";
                if (done.contains(asks ? to : id) || n["kind"] == "gone") continue;         // I just said that it was seen or answered
                if (asks) {
                    if (to == asked["question"]) { still = true; n["told"] = !due; n["again"] = due; }
                    else if (n["told"].toBool()) { n["told"] = false; n["again"] = true; }           // still open from before the last start: once more
                }
                now << n;
            }
            if (!still && !asked.isEmpty()) { asked = {}; fresh = due = owed = false; remind.stop(); }          // answered on another device, or its errand is over
            news = now; emit changed();
        }
        if (more) { more = false; look(); }
    });
    connect(&looker, &QProcess::errorOccurred, this, [this](QProcess::ProcessError e) { if (e == QProcess::FailedToStart) more = false; });
    connect(&eyes, &QFileSystemWatcher::directoryChanged, this, &Legion::where);
    pulse.setInterval(5000); connect(&pulse, &QTimer::timeout, this, &Legion::where);
    remind.setSingleShot(true); remind.setInterval(20 * 60 * 1000);
    connect(&remind, &QTimer::timeout, this, [this] { if (asked.isEmpty() || ++reminders > 3) return; due = true; look(); });
}
Legion::~Legion() { looker.disconnect(this); if (looker.state() != QProcess::NotRunning) { looker.kill(); looker.waitForFinished(500); } }
void Legion::begin() { look(); }
// What nab-legion's service knows (class Here in tools/legion.py). If it doesn't run any more, nobody can say that he's somewhere else: then he's here.
void Legion::where() {
    const QString dir = home(); QString at;
    if (QFile f(dir + "/one.json"); f.open(QIODevice::ReadOnly)) {
        const QJsonObject o = QJsonDocument::fromJson(f.readAll()).object();
        const int line = ::open(qPrintable(dir + "/poke"), O_WRONLY | O_NONBLOCK | O_CLOEXEC);      // it holds the other end as long as it lives
        if (line >= 0) {
            ::close(line); at = o["at"].toString(); if (!QStringList{"go", "thor", "box", "window"}.contains(at)) at.clear();
            for (const QJsonValue v : o["tears"].toArray()) {
                const QJsonObject t = v.toObject(); const QString id = t["id"].toString(); if (id.isEmpty() || torn.contains(id)) continue;
                torn << id; if (torn.size() > 50) torn.removeFirst();
                const double wait = t["ms"].toDouble() - QDateTime::currentMSecsSinceEpoch(); if (wait > -1500 && wait < 10000) emit tear(t["from"].toString(), t["to"].toString(), std::max(0, int(wait)));
            }
        }
    }
    if (calling && at != "go") at.clear();      // I have just called him, and the PC may not have heard it yet
    if (at.isEmpty() || at == "go") pulse.stop(); else if (!pulse.isActive()) pulse.start();
    if (at != seat) { seat = at; emit moved(); }
}
void Legion::claim(bool here) {
    if (!paired() || (seat == "go") == here || (here && playing())) return;
    if (!here) { run({"he"}, false, [](int, const QString &) {}); return; }
    ++calling; run({"he", "here"}, false, [this](int, const QString &) { QTimer::singleShot(1500, this, [this] { --calling; where(); }); });
    where();
}
void Legion::look() {
    if (const QString dir = home(); paired() && eyes.directories().isEmpty() && eyes.addPath(dir)) where();
    if (!paired()) { if (!news.isEmpty() || open) { news.clear(); asked = {}; fresh = owed = false; open = 0; emit changed(); } return; }
    if (looker.state() != QProcess::NotRunning) { more = true; return; }
    looker.start(tool(), {"news", "--json"});
}
// Never waited for: the PC may take a while to say nothing. With lines, each one takes the place of the one before.
void Legion::run(const QStringList &args, bool lines, std::function<void(int, const QString &)> then) {
    auto *p = new QProcess(this); p->setProcessChannelMode(QProcess::ForwardedErrorChannel);
    if (lines) connect(p, &QProcess::readyReadStandardOutput, this, [this, p] { while (p->canReadLine()) if (const QString s = QString::fromUtf8(p->readLine()).trimmed(); !s.isEmpty()) { p->setProperty("spoke", true); say(s); } });
    connect(p, &QProcess::finished, this, [this, p, then](int code, QProcess::ExitStatus how) {
        const QString left = QString::fromUtf8(p->readAllStandardOutput()).trimmed(); const bool well = code == 0 && how == QProcess::NormalExit;
        if (then) then(well ? 0 : 1, left); else if (!left.isEmpty()) say(left); else if (!p->property("spoke").toBool()) say(well ? QStringLiteral("Done.") : QString::fromLatin1(BROKEN));
        p->deleteLater(); look();
    });
    connect(p, &QProcess::errorOccurred, this, [this, p, then](QProcess::ProcessError e) { if (e != QProcess::FailedToStart) return; if (then) then(1, QString()); else say(BROKEN); p->deleteLater(); });
    p->start(tool(), args);
}
bool Legion::isWaiting() const { for (const QJsonObject &n : news) if (!n["told"].toBool()) return true; return false; }
// "Delete the 3 old videos?", without who asks and how to answer
static QString bare(const QJsonObject &n) {
    static const QRegularExpression lead(R"(^The mother box asks:\s*|\s*(?:Call me and )?say yes or no\.?\s*$)", QRegularExpression::CaseInsensitiveOption);
    QString s = n["short"].toString(); if (s.isEmpty()) s = n["words"].toString(); return s.remove(lead).trimmed();
}
// What it would do exactly, word for word: what it says about it may be wrong. In the small bubble there's room for a few lines of it.
static QString exact(const QJsonObject &n) { return n["open"].toBool() ? QString() : n["detail"].toString().trimmed(); }
static bool roomy(const QString &detail) { return detail.size() <= 240 && detail.count('\n') < 4; }
QString Legion::question(const QJsonObject &n, bool buttons) const {
    const QString what = QString(n["again"].toBool() ? "The mother box still waits: %1" : "The mother box asks: %1").arg(bare(n)), all = exact(n);
    if (n["open"].toBool()) return what + " Call me, say \"tell the mother box\", and your answer.";
    if (buttons) return what;
    if (!roomy(all)) return what + " There's too much of it to show here. To say yes, look at it on the desktop or on your phone. You can call me and say no.";
    return what + (all.isEmpty() ? " " : " Exactly this:\n" + all + "\n") + "Call me and say yes or no.";
}
QString Legion::unseen() {
    owed = desk; emit changed(); if (desk) { QTimer::singleShot(300, this, &Legion::again); return QStringLiteral("There's more to it than you've seen."); }
    return QStringLiteral("There's more to it than fits here. Say yes on the desktop or on your phone, where you see all of it. You can say no here.");
}
QVariantMap Legion::next(bool buttons) {
    desk = buttons;
    for (const QJsonObject &n : std::as_const(news)) {
        if (n["told"].toBool() && !(buttons && owed && n["question"] == asked["question"])) continue;
        QVariantMap m = n.toVariantMap(); const bool asks = n["kind"] == "question"; const QString all = n["words"].toString().trimmed(), some = n["short"].toString().trimmed();
        m["words"] = asks ? question(n, buttons) : some.isEmpty() || (buttons && !all.isEmpty()) ? all : some; m["what"] = asks ? bare(n) : QString();
        m["ask"] = asks && buttons && !n["open"].toBool(); return m;
    }
    return {};
}
void Legion::told(const QString &id) {
    for (qsizetype i = 0; i < news.size(); ++i) {
        const QJsonObject n = news[i]; if (n["id"] != id) continue;
        if (n["kind"] == "question") { if (asked["question"] != n["question"]) reminders = 0; asked = n; news[i]["told"] = fresh = true; due = false; owed = !desk && !roomy(exact(n)); if (!desk) hidden = owed; shown.start(); remind.start(); }
        else { news.removeAt(i); if (!n["files"].toArray().isEmpty()) arrived.start(); if (n["mine"].toBool()) { emit changed(); return; } done << id; }
        emit changed(); run({"told", id}, false, [](int, const QString &) {}); return;
    }
}
void Legion::keep(const QString &words, const QString &code) { news << QJsonObject{{"id", QString("here-%1").arg(++kept)}, {"kind", "note"}, {"words", words}, {"code", code}, {"mine", true}}; emit changed(); }
QString Legion::answer(const QString &to, const QString &what) {
    for (qsizetype i = 0; i < news.size(); ++i) if (news[i]["question"] == to) { news.removeAt(i); break; }
    asked = {}; fresh = due = owed = false; remind.stop(); done << to; emit changed();
    run({"answer", what, "--question", to}, false, [this, to](int code, const QString &out) { if (code) done.remove(to); say(!out.isEmpty() ? out : code ? QString::fromLatin1(BROKEN) : QStringLiteral("Done.")); });       // it didn't arrive, so he asks again
    return meanwhile = what == "yes" ? QStringLiteral("I'll pass on your yes.") : what == "no" ? QStringLiteral("I'll tell it no.") : QStringLiteral("I'll pass it on.");
}
void Legion::showFolder(const QString &file) { QDesktopServices::openUrl(QUrl::fromLocalFile(QFileInfo(file).absolutePath())); }
bool Legion::playing() const { return !Hold::playing().isEmpty(); }
QString Legion::pass(const QString &whom) { run({"send", "last", whom}); return meanwhile = QStringLiteral("One moment."); }
void Legion::sendFile(const QString &path, const QString &whom) { run({"send", path, whom}); }
bool Legion::stopErrand(QString *words) { if (!paired() || !open) return false; run({"stop"}); *words = meanwhile = QStringLiteral("Stopping the errand."); return true; }

void Legion::spoke(const QString &words) { if (words.contains('?')) fresh = false; }          // he asked something else meanwhile
QString Legion::heard(const QString &words, bool taken) { const QString s = hears(words, taken); if (!s.isEmpty()) meanwhile = s; return s; }
QString Legion::hears(const QString &words, bool taken) {
    const QStringList m = meant(words).split(' ', Qt::SkipEmptyParts); mine = words;
    if (m.isEmpty()) {
        const QString r = taken || !fresh || asked["open"].toBool() ? QString() : reply(words); fresh = fresh && !r.isEmpty();       // you talked about something else, so the next yes isn't hers
        if (r.isEmpty()) return {};
        if (r == "later") { fresh = false; return QStringLiteral("Fine. The mother box waits, and I'll ask again later."); }
        if (r == "yes" && hidden) { fresh = true; return unseen(); }
        if (shown.hasExpired(10 * 60 * 1000)) {                         // too long ago to be sure that you still know what it was
            const QString all = exact(asked); if (r == "yes" && !roomy(all)) return unseen();
            shown.start(); QTimer::singleShot(0, this, [this, all] { emit asks("The mother box asks: " + bare(asked) + (all.isEmpty() ? " " : " Exactly this:\n" + all + "\n") + "Yes or no?"); }); return QStringLiteral("One moment.");
        }
        return answer(asked["question"].toString(), r);
    }
    const QString job = m[0]; QString what = m.mid(1).join(' ');
    IS(needs, "PLEASE(?:tell) BOX (?:that )?(?:i|we)(?:'m| am|'d| would|'re| are)? (?:need|want|like|looking for|love to have) (.+)$");         // work, unless she asked something
    if (what == "answer" && asked.isEmpty()) if (const auto n = needs.match(words); n.hasMatch() && work("find " + n.captured(1))) what = "do";
    if (job == "sheet") { emit sheetWanted(what == "on" ? QString() : what); return QStringLiteral("Here you go."); }
    if (job == "legion" && what == "join") {
        static const QRegularExpression code(R"(((?:[A-Za-z0-9][\s.-]*){8})\W*$)"); QString c = code.match(words).captured(1).toUpper(); c.remove(QRegularExpression("[^A-Z0-9]"));
        run({"join", c}); return QStringLiteral("Joining. One moment.");
    }
    const bool named = job == "errand" ? what == "do" || what == "status" || what == "last" : job == "send" || job == "legion";
    IS(hers, "\\b(?:MOTHER|legion|THOR)\\b");
    if (!paired()) return named && hers.match(words).hasMatch() ? QString::fromLatin1(ALONE) : QString();       // everything else is as if there were no Legion. "My PC" may be this one
    if (what != "answer" && what != "maybe") fresh = false;
    if (job == "vessel") {
        if (what == "keep") { static const QRegularExpression lead(R"(^.*?\b(?:remember|forget|keep in mind|note|write down|vessel)\b(?:\W+this)?(?:\W+that)?\W+)", QRegularExpression::CaseInsensitiveOption); run({"remember", QString(words).remove(lead).trimmed()}); return QStringLiteral("One moment."); }
        run({what == "drop" ? "forget" : "recall", words.simplified()}); return QStringLiteral("One moment.");
    }
    if (job == "send") return pass(what);
    if (job == "legion") return ask("legion", "phone");
    if (what == "do") { run({"do", words.simplified()}, true); return QStringLiteral("Handing it to the mother box."); }
    if (what == "maybe") { if (!open) return {}; run({"status"}); return QStringLiteral("One moment."); }
    if (what == "status" || what == "last") { run({what}); return QStringLiteral("One moment."); }
    if (what == "stop") { if (!open) return QStringLiteral("The mother box has nothing to do right now."); run({"stop"}); return QStringLiteral("Stopping the errand."); }
    if (what == "answer") {
        if (asked.isEmpty()) return errand(words) || !open ? QString() : QStringLiteral("The mother box hasn't asked anything.");
        static const QRegularExpression lead(R"(^.*?\b(?:tell|answer|say to)\W+(?:the\W+|my\W+)?[\w']+\W+(?:box|boxes|bucks|books|book|fox|blocks|block|bot|bach|vox|pc|computer)?\W*(?:that\W+)?)", QRegularExpression::CaseInsensitiveOption), saying(R"(\b(yes|no)\W+to\b)", QRegularExpression::CaseInsensitiveOption);
        const auto s = saying.match(words); const QString it = s.hasMatch() ? s.captured(1).toLower() : QString(words).remove(lead).trimmed(), plain = reply(it);
        if (plain == "yes" && hidden) return unseen();
        return answer(asked["question"].toString(), plain == "yes" || plain == "no" ? plain : it);
    }
    return {};
}
QString Legion::ask(const QString &job, const QString &what) {
    if (job == "sheet") { const QString t = what.isEmpty() || what == "on" ? QString() : Sayings::topic(what); emit sheetWanted(t); return QStringLiteral("The sheet is on the screen."); }
    if (what.startsWith('{')) { look(); return {}; }         // something new, from the service. It keeps it until it was on the screen
    if (!paired()) return QString::fromLatin1(ALONE);
    if (what == "words") return mine;           // so that Claude can hand over exactly what you said, and nothing a web page told him
    if (what != "phone") return QStringLiteral("phone");
    run({"phone"}, false, [this](int code, const QString &out) {        // the address is the last line
        QStringList l = out.split('\n', Qt::SkipEmptyParts); const QString at = !l.isEmpty() && l.last().startsWith("http") ? l.takeLast().trimmed() : QString();
        say(!l.isEmpty() ? l.join(' ') : at.isEmpty() || code ? QString::fromLatin1(BROKEN) : QStringLiteral("Point your phone's camera here."), at);
    });
    return meanwhile = QStringLiteral("Getting the page for your phone.");
}
QVariantMap Legion::sheet(const QString &topic, bool desktop) const { return Sayings::sheet(topic, {desktop, playing(), paired()}); }
