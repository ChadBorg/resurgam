#include <functional>
#include "brain.h"
#include "legion.h"
#include <QCoreApplication>
#include <QDateTime>
#include <QDir>
#include <QFile>
#include <QFileInfo>
#include <QJsonArray>
#include <QJsonDocument>
#include <QLocale>
#include <QRegularExpression>
#include <QStandardPaths>
#include <QUrl>

static QString dataDir() {
    const QString d = QStandardPaths::writableLocation(QStandardPaths::GenericDataLocation) + "/naberius";
    QDir().mkpath(d); return d;
}
static QString outNote() { return dataDir() + "/signed-out"; }
bool Brain::signedOut() { return QFile::exists(outNote()); }
static QString toolsDir() {
    const QString here = QCoreApplication::applicationDirPath();
    for (const QString &d : {here + "/../tools", here + "/../libexec/naberius"}) if (QFileInfo::exists(d + "/nab")) return QDir(d).canonicalPath();
    return here;
}

Brain::Brain(QObject *parent) : QObject(parent) {
    connect(&p, &QProcess::readyReadStandardOutput, this, [this] {
        pending += p.readAllStandardOutput();
        for (qsizetype i; (i = pending.indexOf('\n')) >= 0;) {
            const QJsonDocument d = QJsonDocument::fromJson(pending.left(i)); pending.remove(0, i + 1);
            if (d.isObject()) read(d.object());
        }
    });
    connect(&p, &QProcess::readyReadStandardError, this, [this] { errors = (errors + p.readAllStandardError()).right(2000); });
    connect(&p, &QProcess::finished, this, [this](int code) {
        pending.clear(); asked.clear();
        if (!busy) return;
        setBusy(false);
        qWarning("claude stopped (%d): %s", code, errors.constData());
        if (!session.isEmpty()) forget();       // an old conversation that can't be reopened must not block the next one
        emit finished(stopping, stopping ? QString() : limit.isEmpty() ? QStringLiteral("I lost the connection to Claude. Try asking again.") : limit);
    });
    connect(&p, &QProcess::errorOccurred, this, [this](QProcess::ProcessError e) {
        if (e != QProcess::FailedToStart) return;
        setBusy(false); emit finished(false, "I can't find Claude Code on this device.");
    });
    rest.setSingleShot(true); rest.setInterval(10 * 60 * 1000);     // free the memory when nobody is talking
    connect(&rest, &QTimer::timeout, this, [this] { if (!busy) p.closeWriteChannel(); });
    QFile f(dataDir() + "/session");
    if (f.open(QIODevice::ReadOnly) && QFileInfo(f).lastModified().secsTo(QDateTime::currentDateTime()) < 12 * 3600) session = f.readAll().trimmed();
}
Brain::~Brain() { p.disconnect(this); p.closeWriteChannel(); if (p.state() != QProcess::NotRunning && !p.waitForFinished(1500)) { p.kill(); p.waitForFinished(500); } }

QString Brain::program() {
    const QString exe = QDir::homePath() + "/.local/bin/claude";
    return QFileInfo(exe).isExecutable() ? exe : QStandardPaths::findExecutable("claude", QStringList());
}
void Brain::start() {
    QProcessEnvironment env = QProcessEnvironment::systemEnvironment();
    for (const QString &k : env.keys()) if (k.startsWith("CLAUDE") && k != "CLAUDE_CONFIG_DIR") env.remove(k);
    env.insert("PATH", toolsDir() + ":" + env.value("PATH") + ":/home/linuxbrew/.linuxbrew/bin");
    if (gaming) env.insert("ENABLE_TOOL_SEARCH", "false");   // all his tools at hand from the start: about two seconds faster
    p.setProcessEnvironment(env); p.setWorkingDirectory(QDir::homePath());
    const QString exe = program();
    QFile who(toolsDir() + (gaming ? "/naberius-game.md" : "/naberius.md")); if (!who.open(QIODevice::ReadOnly)) qWarning("naberius.md is missing");
    QString rules = QString::fromUtf8(who.readAll()), may; const bool paired = Legion::paired();        // his other devices cost no word until there are any
    if (QFile more(toolsDir() + "/naberius-legion.md"); paired && more.open(QIODevice::ReadOnly)) { rules += "\n" + QString::fromUtf8(more.readAll()); known = Legion::vessel(); if (!known.isEmpty()) rules += "\n" + known + "\n"; may = ",Bash(nab legion:*)"; }
    QStringList a{"-p", "--input-format", "stream-json", "--output-format", "stream-json", "--include-partial-messages", "--verbose",
        "--permission-prompt-tool", "stdio", "--permission-mode", "default", "--strict-mcp-config", "--setting-sources", "",
        "--model", qEnvironmentVariable("NABERIUS_MODEL", "sonnet"), "--append-system-prompt", rules,
        "--allowedTools", QString(gaming ? "WebSearch,WebFetch,Bash(nab volume:*),Bash(nab brightness:*),Bash(nab status),Bash(nab cool:*),Bash(nab fast:*),Bash(nab steady:*),Bash(nab two:*),Bash(nab lights:*),Bash(nab battery:*),Bash(nab freeze:*),Bash(nab box:*),Bash(nab clip:*),Bash(nab runs:*),Bash(nab play:*),Bash(nab smooth:*),Bash(nab sharp:*),Bash(nab tune:*),Bash(nab phone),Bash(nab possess:*),Bash(nab show:*),Bash(nab sheet:*)" : "Read,Glob,Grep,WebSearch,Bash(nab look),Bash(nab open:*),Bash(nab volume:*),Bash(nab brightness:*),Bash(nab fly),Bash(nab two:*),Bash(nab lights:*),Bash(nab battery:*),Bash(nab freeze:*),Bash(nab box:*),Bash(nab clip:*),Bash(nab runs:*),Bash(nab play:*),Bash(nab smooth:*),Bash(nab sharp:*),Bash(nab tune:*),Bash(nab phone),Bash(nab status),Bash(nab project),Bash(nab cast:*),Bash(nab mend),Bash(nab sheet:*)") + may,
        "--disallowedTools", "Read(~/.ssh/**),Read(~/.gnupg/**),Read(~/.claude/**),Read(~/.local/share/kwalletd/**),Read(~/.mozilla/**),Read(~/.var/app/*/config/**),Read(~/.config/gh/**),Read(~/.local/state/naberius/legion/**),Read(~/.local/share/user-places.xbel*),Read(~/.local/share/recently-used.xbel),Read(~/.cache/thumbnails/**),Read(//run/user/*/kio-fuse*/**)"};
    if (gaming) a << "--tools" << "WebSearch,WebFetch,Bash" << "--effort" << "low";          // a quick answer beats a perfect one in the middle of a game
    if (!session.isEmpty() && !gaming) a << "--resume" << session;
    errors.clear(); p.start(exe, a);
}
void Brain::send(const QJsonObject &o) { p.write(QJsonDocument(o).toJson(QJsonDocument::Compact) + '\n'); }

void Brain::ask(const QString &words, const QString &picture) {
    rest.stop(); limit.clear(); ++asks; spoke = stopping = false; mended = mending = false; emit mendedChanged();
    if (p.state() == QProcess::NotRunning) start();
    setBusy(true);
    QString text = words;
    if (const QString now = Legion::vessel(); now != known) { known = now; text += "\n\n(What you remember has changed: " + (now.isEmpty() ? QStringLiteral("nothing is left of it.") : now) + ")"; }
    QJsonValue content = text;
    if (QFile f(picture); !picture.isEmpty() && f.open(QIODevice::ReadOnly))
        content = QJsonArray{QJsonObject{{"type", "image"}, {"source", QJsonObject{{"type", "base64"}, {"media_type", "image/jpeg"}, {"data", QString::fromLatin1(f.readAll().toBase64())}}}}, QJsonObject{{"type", "text"}, {"text", text}}};
    send({{"type", "user"}, {"message", QJsonObject{{"role", "user"}, {"content", content}}}});
}
void Brain::answer(const QString &id, bool yes) {
    if (!asked.contains(id)) return;
    const QJsonObject input = asked.take(id);
    const QJsonObject r = yes ? QJsonObject{{"behavior", "allow"}, {"updatedInput", input}}
                              : QJsonObject{{"behavior", "deny"}, {"message", gaming ? "Not possible during a game. Answer with what you can see, know or look up." : "The person said no to this. Don't try it another way. Ask what they would like instead."}};
    send({{"type", "control_response"}, {"response", QJsonObject{{"subtype", "success"}, {"request_id", id}, {"response", r}}}});
}
void Brain::stop() {
    if (!busy) return;
    stopping = true;
    for (const QString &id : asked.keys()) answer(id, false);
    interrupt();
}
void Brain::interrupt() {
    send({{"type", "control_request"}, {"request_id", QString("stop-%1").arg(++counter)}, {"request", QJsonObject{{"subtype", "interrupt"}}}});
    QTimer::singleShot(4000, this, [this, now = asks] { if (busy && now == asks) p.kill(); });     // it must stop, even if it doesn't answer
}
void Brain::forget() { session.clear(); QFile::remove(dataDir() + "/session"); if (!busy) p.closeWriteChannel(); }

// Claude Code would ask about these, but they only look at things, so the person
// isn't bothered with them. Anything not plainly on this list is still asked about.
// The words the way the shell will see them: quotes are gone, and a space that was inside them is "_". Nothing if a quote stays open.
static QString asShell(const QString &cmd) {
    QString out; QChar in; bool quoted = false, plain = false;
    const auto done = [&] { if (quoted && (out.isEmpty() || out.back().isSpace())) out += '_'; quoted = false; };         // "" is a word too
    for (const QChar c : cmd) {
        if (plain) { plain = false; if (c != '\n') out += c.isSpace() ? QChar('_') : c; }
        else if (c == '\\' && in != '\'') plain = true;
        else if (!in.isNull()) { if (c == in) in = QChar(); else out += c.isSpace() ? QChar('_') : c; }
        else if (c == '"' || c == '\'') { in = c; quoted = true; }
        else { if (c.isSpace()) done(); out += c; }
    }
    done(); return in.isNull() ? out : QString();
}
// Places that hold no secrets. A wildcard or a search through everything there finds nothing private.
static bool isOpen(const QString &path) {
    static const QRegularExpression places(R"(^(?!.*\.\.)(?:(?:~|/(?:var/)?home/[\w.-]+)/(?:Downloads|Documents|Pictures|Videos|Music|Games|Desktop|Resurgam|\.local/share/Steam/(?:steamapps|logs|userdata)|\.local/share/naberius/resurgam)|/(?:usr|etc|sys|opt|boot|run/media|var/log))(?:/|$))");
    return places.match(path).hasMatch();
}
// grep -r, and diff, which reads whole folders by itself: every place named is an open one, or an ordinary folder right here, and there is one:
// without, grep takes everything. Inside his copy of the project they may also be any of its own.
static bool searchesOpen(QString rest, bool grep, bool inside) {
    static const QRegularExpression with(R"((^|\s)-\w*[ABCDdefm]\s+\S+)"), apart(R"((^|\s)--[a-z-]+(\s|$))");
    if (grep) rest.replace(with, " ");
    bool any = inside; int names = !grep ? 0 : apart.match(rest).hasMatch() ? -99 : -1;         // the first one is what it looks for
    for (const QString &w : rest.split(' ', Qt::SkipEmptyParts)) {
        if (w.startsWith('-')) continue;
        if (!(w.contains('/') || w.startsWith('.') || w.startsWith('~'))) { any = any || ++names > 0; continue; }
        if (!isOpen(w) && !(inside && !w.startsWith('/') && !w.startsWith('~') && !w.contains(".."))) return false;
        any = true;
    }
    return any;
}
bool Brain::harmless(const QString &tool, const QJsonObject &input, bool mending) {
    // Its own copy of the Resurgam project. Nothing there reaches anyone until it is sent, and sending asks.
    if (tool == "Edit" || tool == "Write") {
        const QString dir = QFileInfo(dataDir() + "/resurgam").canonicalFilePath(), file = input["file_path"].toString();
        const QString folder = QFileInfo(QFileInfo(file).absolutePath()).canonicalFilePath();
        return !dir.isEmpty() && !QFileInfo(file).isSymLink() && (folder == dir || folder.startsWith(dir + "/")) && !(folder + "/").contains("/.git/");
    }
    if (tool != "Bash" || input["run_in_background"].toBool()) return false;
    QString cmd = input["command"].toString().trimmed();
    static const QRegularExpression web(R"(^nab web https?://[A-Za-z0-9.-]+(/[A-Za-z0-9@._/-]{0,60})?$)");
    if (web.match(cmd).hasMatch()) return true;
    // private places, and anything that writes, substitutes or hides another command
    static const QRegularExpression secret(R"(\.ssh|\.gnupg|\.claude|kwallet|\.mozilla|\.netrc|/gh/|secret|token|passw|credential|cookie|login|shadow|environ|\.env|\.var/app|history|key|naberius/legion|user-places|recently-used|kio-fuse|\blegion:|(^|[\s/])\.[^/\s]*[*?[])", QRegularExpression::CaseInsensitiveOption);          // naberius/legion and the rest: the way into the other devices
    if (secret.match(cmd).hasMatch()) return false;
    cmd.remove(QRegularExpression(R"(\s2>\s?/dev/null|\s2>&1)"));
    static const QRegularExpression risky(R"([`$><\\\n\r(){}&])");
    if (risky.match(QString(cmd).replace("&&", ";")).hasMatch()) return false;
    cmd = asShell(cmd); if (cmd.isEmpty() || secret.match(cmd).hasMatch()) return false;
    static const QRegularExpression wild(R"(^(?=.*[*?[])(?:.*/\.|\.[^/]|/proc/))"), between(R"([\s;|&]+)");         // could stand for any private place
    if (!mending) for (const QString &word : cmd.split(between, Qt::SkipEmptyParts)) if (wild.match(word).hasMatch() && !isOpen(word)) return false;
    // What can write or start something: only these options and names. Named the other way round, there is always one more way to write a bad one.
    #define ONLY(options) "^(?:(?:" options "|(?!-)\\S+)(?:\\s+|$))*$"
    #define ORIGIN "(?: origin(?: (?!-)[\\w./-]+)*)?$"
    static const QHash<QString, QString> looks{       // command -> what may follow it ("" means anything)
        {"ps", "^(?:(?:-[AadefFHjlLMmNTVwyZP]*[oOCupUgGtsqk]\\s+\\S+|-\\S+|[^-e\\s][^e\\s]*)(?:\\s+|$))*$"}, {"cat", ""}, {"ls", ""}, {"head", ""}, {"tail", ""}, {"grep", ""}, {"wc", ""}, {"df", ""}, {"du", ""}, {"free", ""}, {"uptime", ""},
        {"cut", ""}, {"tr", ""}, {"uniq", "^(?:(?:-[cdDiuz]+|-[fsw] ?\\d+|--(?:count|repeated|unique|ignore-case))(?:\\s+|$))*(?:(?!-)\\S+)?$"},
        {"sort", ONLY("-[bdfghiMnRrVcCmsuz]+|-[bdfghiMnRrVsuz]*[kt] ?\\S+|--(?:(?:reverse|(?:general-|human-)?numeric-sort|version-sort|month-sort|unique|stable|ignore-case)|(?:key|field-separator)[= ]\\S+)")},
        {"stat", ""}, {"file", ONLY("-[bhikLNnr]+|--(?:brief|mime|mime-type|mime-encoding|dereference)")}, {"which", ""}, {"sensors", "^(?!.*-s).*$"}, {"lsblk", ""}, {"uname", ""},
        {"lspci", ""}, {"lsusb", ""}, {"echo", ""}, {"pwd", ""}, {"nproc", ""}, {"pgrep", ""}, {"date", "^(?!.*(-s|--set)).*$"}, {"upower", "^(-i \\S+|-e|-d|--dump|--enumerate)$"},
        {"systemctl", "^(--user )?(--no-pager )?(status|is-active|is-enabled|is-failed|list-units|list-timers|--failed|show)\\b(?!.*\\s-(\\w*[HM]|-(h|mac)))"},
        {"journalctl", "^(?!.*--(vac|rot|flu|syn|cursor-f|upd|set)).*$"},
        {"flatpak", "^(list|info|search|remote-ls|history)\\b"}, {"rpm", "(?=-q)" ONLY("-[qailfscdR]+|--(?:last|changelog|requires|provides|whatrequires|whatprovides|info|list|scripts)")}, {"rpm-ostree", "^status\\b"}, {"wpctl", "^(status|get-volume|inspect)\\b"},
        {"git", "^-C \\S*/naberius/resurgam (status\\b|diff\\b|log\\b|show\\b|fetch(?: (?:-[qpv]|--quiet|--prune|--tags|--all|--dry-run))*" ORIGIN "|pull --ff-only(?: -q| --quiet)*" ORIGIN "|ls-files\\b|rev-parse\\b|blame\\b|grep\\b(?!.* (-\\w*O|--op))|branch( -a| -r| -v| --show-current)?$)(?!.*--(ou|ext|up|textc|no-i|cont))(?!.*([\\s=][/~]|(\\s|/)\\.\\.)).*$"}, {"bash", "^-n [^ ;]+$"},
        {"sed", "^-n '?[0-9]+(,[0-9]+)?p'? [^ ;]+$"}, {"diff", ""}, {"true", "^$"}, {"kscreen-doctor", "^-[oj]$"}, {"bluetoothctl", "^(devices|show|info)\\b"}, {"find", "^(?!.*-(exec|ok|delete|fprint|fls|execdir)).*$"}};
    // "cd into the project, then git ..." is the same as pointing git at it
    static const QRegularExpression into(R"(^cd (\S*/naberius/resurgam)/? && )");
    QString inside; if (const auto m = into.match(cmd); m.hasMatch()) { inside = m.captured(1); cmd.remove(0, m.capturedLength()); }
    for (const QString &part : cmd.split(QRegularExpression(R"(\|\||&&|[|;])"))) {
        const QString s = part.trimmed(); if (s.isEmpty()) return false;
        const QString first = s.section(' ', 0, 0); QString rest = s.section(' ', 1).trimmed();
        if (first == "git" && !inside.isEmpty() && !rest.startsWith('-')) rest = "-C " + inside + " " + rest;
        if (!looks.contains(first)) return false;
        static const QRegularExpression through(R"((?:^|\s)-(?:\w*[rRd]|-(?:r|de|di)))");
        if (!mending && (first == "diff" || (first == "grep" && through.match(rest).hasMatch())) && !searchesOpen(rest, first == "grep", !inside.isEmpty())) return false;
        const QString &rule = looks[first];
        if (!rule.isEmpty() && !QRegularExpression(rule).match(rest).hasMatch()) return false;
    }
    return true;
}

// Deleting is fine in places that are his: /tmp, folders he made with mktemp,
// and his copy of Resurgam. This takes those deletes out of a command, so that
// only deletes of anything else are left to ask about.
static QString withoutOwnDeletes(const QString &cmd) {
    static const QString word = R"~((?:"[^"\n]*"|'[^'\n]*'|[^\s;&|()<>"'])+)~";
    QHash<QString, QStringList> set;                    // every value each variable is given
    static const QRegularExpression gives(R"~((?:^|[\s;&|(])(\w+)=((?:"?\$\(mktemp[^)]*\)"?)|)~" + word + R"~()(?=\s*(?:[;&\n]|$)))~"), loop(R"~(\bfor +(\w+) +in +([^;\n]+))~"), gap("\\s+"), quotes("[\"']"), inTmp("^/tmp/\\S"), named(R"(^\$\{?(\w+)\}?(/.*)?$)"), project(R"(^(~|\$HOME|\$\{HOME\}|/(var/)?home/[^/]+)/\.local/share/naberius/resurgam(/|$))");
    for (auto i = gives.globalMatch(cmd); i.hasNext();) { const auto m = i.next(); set[m.captured(1)] << m.captured(2); }
    for (auto i = loop.globalMatch(cmd); i.hasNext();) { const auto m = i.next(); set[m.captured(1)] << m.captured(2).trimmed().split(gap); }
    for (const char *n : {"HOME", "PWD", "OLDPWD"}) set.remove(n);
    std::function<bool(QString, int)> his = [&](QString w, int depth) {
        w.remove(quotes); if (depth > 6 || w.contains("..") || w.contains('`')) return false;
        if (w.startsWith("$(mktemp") || inTmp.match(w).hasMatch() || project.match(w).hasMatch()) return true;
        const auto m = named.match(w); if (!m.hasMatch() || !set.contains(m.captured(1))) return false;
        for (const QString &v : std::as_const(set[m.captured(1)])) if (!his(v, depth + 1)) return false;
        return true;
    };
    static const QRegularExpression step(R"~((?:^|(?<=[\s;&|(]))(?:cd +()~" + word + R"~()|rm((?: +)~" + word + R"~()+)))~");
    QString left; int from = 0; bool here = false;      // here: the current folder is his
    for (auto i = step.globalMatch(cmd); i.hasNext();) {
        const auto m = i.next();
        if (!m.captured(1).isEmpty()) { QString to = m.captured(1); to.remove(quotes); here = his(to, 0) || (here && !to.contains("..") && QString("/~$-").indexOf(to[0]) < 0); continue; }
        bool ok = true; int targets = 0;
        for (const QString &w : m.captured(2).trimmed().split(gap)) {
            if (w.startsWith('-')) continue;
            QString t = w; t.remove(quotes); ++targets;
            ok = ok && !t.isEmpty() && (his(t, 0) || (here && !t.contains("..") && QString("/~$`").indexOf(t[0]) < 0));
        }
        left += cmd.mid(from, m.capturedStart() - from); if (!ok || !targets) left += m.captured(); from = m.capturedEnd();
    }
    return left + cmd.mid(from);
}

// While he mends something he has a free hand: look, edit, run and test. These
// few still ask, because they can't be taken back or they leave this computer.
bool Brain::weighty(const QString &tool, const QJsonObject &input) {
    static const QRegularExpression own(R"(\.ssh|\.gnupg|\.claude|kwallet|\.mozilla|\.netrc|config/gh\b|/shadow|Login Data|cookies|libexec/naberius|bin/nab|org\.resurgam\.Naberius|naberius/legion|user-places|recently-used|kio-fuse|\blegion:|bin/legion\b|(?:^|[;&|(`{\n]\s*|-c\s*['"]\s*|\b(?:sudo|env|exec|nohup|time|xargs|command|timeout\s+\S+)\s+)legion(?:\s|$))", QRegularExpression::CaseInsensitiveOption);     // private things, his own rules, and the way into the other devices
    if (tool == "WebFetch" || tool == "WebSearch" || tool == "Glob" || tool == "Grep") return false;
    if (tool == "Edit" || tool == "Write" || tool == "Read") {
        const QFileInfo f(input["file_path"].toString()); const QString folder = QFileInfo(f.absolutePath()).canonicalFilePath(), full = f.exists() ? f.canonicalFilePath() : (folder.isEmpty() ? f.absolutePath() : folder) + "/" + f.fileName();
        return own.match(full).hasMatch() || !(full.startsWith(QFileInfo(QDir::homePath()).canonicalFilePath() + "/") || full.startsWith("/tmp/") || tool == "Read");
    }
    if (tool != "Bash") return true;
    QString cmd = input["command"].toString();
    if (own.match(cmd).hasMatch()) return true;
    // the text of a file he is writing isn't something he runs
    static const QRegularExpression text(R"~((\bcat +>>? *\S+ *<<-? *)['"]?(\w+)['"]?\n.*?\n\2(?=\n|$))~", QRegularExpression::DotMatchesEverythingOption);
    cmd.replace(text, "\\1");
    static const QRegularExpression python(R"~((\bpython3?(?: +-)? *<<-? *)['"]?(\w+)['"]?\n(.*?)\n\2(?=\n|$))~", QRegularExpression::DotMatchesEverythingOption);
static const QRegularExpression pyBig(R"(\b(os\.(remove|unlink|rmdir)|rmtree|removedirs|socket|requests\.(post|put|patch|delete)|http\.client)\b|\.(unlink|rmdir)\(|(?=[\s\S]*\b(subprocess|os\.(system|popen|exec\w*|spawn\w*))\b)[\s\S]*\b(sudo|pkexec|rm|push|reboot|poweroff|ssh|scp|gh|curl)\b)");
    for (auto m = python.match(cmd); m.hasMatch(); m = python.match(cmd)) { if (pyBig.match(m.captured(3)).hasMatch()) return true; cmd.replace(m.capturedStart(), m.capturedLength(), "python3 "); }
    // the short form: only deleting asks, and not in /tmp
    static const QRegularExpression pyShort(R"~(\bpython3?\b[^;&|\n"']*\s-\w*c\s*("(?:[^"\\]|\\.)*"|'[^']*'))~"), pyGone(R"(\b(os\.(remove|unlink|rmdir)|rmtree|removedirs)\b|\.(unlink|rmdir)\()"),
        pyTmp(R"~(\b(os\.(remove|unlink|rmdir|removedirs)|(shutil\.)?rmtree)\(\s*\\?["']/tmp/(?!\.)((?!\.\.)[^"'])+["'])~");
    for (auto i = pyShort.globalMatch(cmd); i.hasNext();) if (pyGone.match(i.next().captured(1).remove(pyTmp)).hasMatch()) return true;
    cmd = withoutOwnDeletes(cmd);
    static const QRegularExpression big(
        R"~((?:^|[;&|\n(`{"']|\b(?:xargs|exec|execdir|ok|then|do|else|command|env|time|nohup|setsid|nice|timeout +\S+)\b(?: +-\S+)*|\bsystemd-run\b[^;&|\n]* ) *(?:\w+=\S* +)*(?:/\S*/|\\)?(sudo|pkexec|su|doas|run0|rm|shred|unlink|dd|wipefs|trash|reboot|poweroff|shutdown|halt|ssh|scp|sftp|rsync|nc|ncat|gh|ujust|ryzenadj|kwallet-query|secret-tool|eval)(?![\w.-]))~"
        R"(|\bmkfs|\s-delete\b|\bgit\b[^;&|\n]*\b(push|clean|reset --hard)\b|\bsystemctl\b[^;&|\n]*\b(reboot|poweroff|halt|suspend|hibernate|hybrid-sleep|isolate|kexec|soft-reboot|exit)\b|\bloginctl\b[^;&|\n]*\b(terminate|kill))"
        R"(|\b(rpm-ostree|bootc)\b(?! status)|\bflatpak\b[^;&|\n]*\b(uninstall|remove)\b|\bbrew\b[^;&|\n]*\b(uninstall|remove|rm)\b|\bpowerprofilesctl set\b)"
        R"(|\bcurl\b[^;&|\n]*\s(-[a-zA-Z]*[dFTX]|--data|--form|--upload|--request|--json)|\bwget\b[^;&|\n]*--(post|method|body)|\b(curl|wget)\b[^;&\n]*\|[^;&\n]*\b(ba|z|da)?sh\b)");
    return big.match(cmd).hasMatch();
}

QString Brain::plain(const QString &tool, const QJsonObject &in) {
    const QString file = QFileInfo(in["file_path"].toString()).fileName();
    if (tool == "Bash" && in["command"].toString().startsWith("nab legion do ")) return "For the mother box: " + in["command"].toString().mid(14).remove('"');      // word for word, not how he describes it
    if (tool == "Bash") return in["description"].toString().isEmpty() ? QString("Run a command") : in["description"].toString();
    if (tool == "Write") return "Save the file " + file;
    if (tool == "Edit" || tool == "NotebookEdit") return "Change the file " + file;
    if (tool == "Read") return "Read " + file;
    if (tool == "Glob" || tool == "Grep") return "Search your files";
    if (tool == "WebSearch") return "Search the web";
    if (tool == "WebFetch") return "Read the page " + QUrl(in["url"].toString()).host();
    return "Use " + tool;
}

void Brain::read(const QJsonObject &m) {
    const QString type = m["type"].toString();
    if (type == "stream_event") {
        if (!m["parent_tool_use_id"].isNull() && !m["parent_tool_use_id"].isUndefined()) return;
        const QJsonObject e = m["event"].toObject();
        if (e["type"] == "content_block_start" && e["content_block"]["type"] == "text" && spoke) emit paragraph();
        if (e["type"] == "content_block_delta" && e["delta"]["type"] == "text_delta") { spoke = true; emit words(e["delta"]["text"].toString()); }
    } else if (type == "assistant") {
        for (const QJsonValue v : m["message"]["content"].toArray()) {
            if (v["type"] != "tool_use" || v["name"] == "ToolSearch") continue;   // looking up his own tools is nobody's business
            const QString command = v["input"]["command"].toString();
            steps[v["id"].toString()] = command;
            if (command.startsWith("nab look")) emit looking();
            static const QRegularExpression spell(R"(^nab (cast|mend)\b\s*(\d*))");
            if (const auto s = spell.match(command); s.hasMatch()) {
                if (s.captured(1) == "mend") { mended = true; emit mendedChanged(); }
                else if (s.captured(2).isEmpty()) { mending = true; emit casting(); } else emit progress(s.captured(2).toDouble() / 100);
                continue;
            }
            emit doing(plain(v["name"].toString(), v["input"].toObject()));
        }
    } else if (type == "user") {
        for (const QJsonValue v : m["message"]["content"].toArray()) {
            const QString command = steps.take(v["tool_use_id"].toString());
            if (!command.startsWith("nab look")) continue;
            const QString out = v["content"].isString() ? v["content"].toString() : v["content"][0]["text"].toString();
            for (const QString &line : out.split('\n')) if (line.startsWith('/') && QFileInfo::exists(line.trimmed())) emit looked(line.trimmed());
        }
    } else if (type == "control_request" && m["request"]["subtype"] == "can_use_tool") {
        const QString id = m["request_id"].toString(), tool = m["request"]["tool_name"].toString();
        const QJsonObject in = m["request"]["input"].toObject();
        asked[id] = in;
        if (stopping || (gaming && !harmless(tool, in))) return answer(id, false);
        if (harmless(tool, in, mending) || (mending && !weighty(tool, in))) return answer(id, true);
        const QString detail = tool == "Bash" ? in["command"].toString() : tool == "WebFetch" ? in["url"].toString() : in["file_path"].toString();
        emit question(id, plain(tool, in), detail);
    } else if (type == "system" && m["subtype"] == "api_retry" && m["attempt"].toInt() >= 3) {        // it goes on trying for three minutes
        if (!m["error_status"].isNull()) emit doing("Claude is busy, I keep trying");
        else if (mending) emit doing("No internet, I keep trying");         // a repair isn't thrown away for that
        else if (!stopping && limit.isEmpty()) { limit = "I can't reach Claude. Check the Wi-Fi, then ask me again."; interrupt(); }
    } else if (type == "rate_limit_event") {
        const QJsonObject r = m["rate_limit_info"].toObject();
        if (r["status"] == "rejected") {
            const QDateTime end = QDateTime::fromSecsSinceEpoch(r["resetsAt"].toInteger()); const qint64 hours = QDateTime::currentDateTime().secsTo(end) / 3600;       // a week is one of the limits too
            limit = "Your Claude plan is used up until " + QLocale::c().toString(end, hours < 18 ? "h:mm AP" : hours < 24 * 6 ? "dddd, h:mm AP" : "dddd, MMMM d, h:mm AP") + ".";
        }
    } else if (type == "result") {
        session = m["session_id"].toString();
        QFile f(dataDir() + "/session"); if (!gaming && f.open(QIODevice::WriteOnly)) f.write(session.toUtf8());
        const bool ok = !m["is_error"].toBool() && m["subtype"] == "success";
        if (!ok || stopping) { mended = false; emit mendedChanged(); }
        steps.clear(); asked.clear(); setBusy(false); rest.start();
        QString why = limit; static const QRegularExpression out(R"(\blog ?in\b|\bsign(ed)?[ -]in\b|authenticat|\boauth\b)", QRegularExpression::CaseInsensitiveOption);
        if (ok) QFile::remove(outNote());
        if (!ok && !stopping && why.isEmpty() && out.match(m["result"].toString()).hasMatch()) {
            why = "I'm signed out of Claude. Go to the desktop and click Naberius in the app menu to sign in again.";
            if (QFile note(outNote()); note.open(QIODevice::WriteOnly)) p.closeWriteChannel();         // the next question starts Claude anew
        }
        if (!ok && !stopping && why.isEmpty()) why = "Something went wrong on Claude's side. Try asking again.";
        emit finished(ok || stopping, ok || stopping ? QString() : why);
    }
}
