#include <QStandardPaths>
#include <QProcess>
#include "bat.h"
#include "hold.h"
#include "arms.h"
#include "offline.h"
#include "orders.h"
#include "brain.h"
#include "voice.h"
#include <KGlobalAccel>
#include <LayerShellQt/Window>
#include <QAction>
#include <QDBusConnection>
#include <QDBusMessage>
#include <QDir>
#include <QElapsedTimer>
#include <QFile>
#include <QGuiApplication>
#include <QImage>
#include <QJsonObject>
#include <QMargins>
#include <QQmlApplicationEngine>
#include <QQmlContext>
#include <QQuickWindow>
#include <QScreen>
#include <QSocketNotifier>
#include <QTcpServer>
#include <QTimer>
#include <algorithm>
#include <cmath>
#include <cstdio>

class Host : public QObject {
    Q_OBJECT
    Q_CLASSINFO("D-Bus Interface", "org.resurgam.Naberius")
    Q_PROPERTY(int patience MEMBER patience CONSTANT)
    Q_PROPERTY(bool recording MEMBER recording CONSTANT)
    Q_PROPERTY(bool demo MEMBER demo CONSTANT)
    Q_PROPERTY(bool spellTest MEMBER spellTest CONSTANT)
    Q_PROPERTY(bool growTest MEMBER growTest CONSTANT)
    Q_PROPERTY(bool gateTest MEMBER gateTest CONSTANT)
    Q_PROPERTY(QString gateHow MEMBER gateHow CONSTANT)     // hound, the second he is called back, or both (hound6.5). slip: he goes through by himself and comes back (houndslip)
    Q_PROPERTY(QString armsTest MEMBER armsTest CONSTANT)   // heal or turn
    Q_PROPERTY(double zoom MEMBER zoom CONSTANT)            // for pictures of him: how big, and on what colour
    Q_PROPERTY(QString back MEMBER back CONSTANT)
public:
    const int patience = qEnvironmentVariable("NABERIUS_PATIENCE", "120").toInt();      // seconds without a word before he flies off
    double zoom = 0; QString armsTest, back = QStringLiteral("#1d212b");
    const QString gateHow = qEnvironmentVariable("NABERIUS_GATE"); QString wanted;
    bool recording = false, demo = false, spellTest = false, growTest = false, gateTest = false;
    std::vector<double> times;
    // Steps are rounded to whole screen refreshes, so a slightly early or late
    // wake-up never shows as a jerk.
    Q_INVOKABLE double even(double seconds, QWindow *w) {
        const double rate = std::max(30., w->screen()->refreshRate());
        if (demo && ++seen > 30) times.push_back(seconds * 1000);
        return std::min(.05, std::max(1., std::round(seconds * rate)) / rate);
    }
    static void use(QWindow *w, QScreen *s) { w->setScreen(s); LayerShellQt::Window::get(w)->setScreen(s); }
    // After a TV is plugged in or pulled out, move to the screen that is left.
    Q_INVOKABLE void rehome(QWindow *w) { use(w, QGuiApplication::primaryScreen()); }
    // Tests can ask for one screen by name; otherwise it opens on the screen in use.
    Q_INVOKABLE void choose(QWindow *w) { for (QScreen *s : QGuiApplication::screens()) if (s->name() == wanted) use(w, s); }
    // The game as it is right now, without him in it. It is ready a moment later. When the screen shows another device through Legion, there is none: no Claude gets to see that.
    Q_INVOKABLE void shoot() {
        const QString dir = QStandardPaths::writableLocation(QStandardPaths::RuntimeLocation) + "/naberius-look"; QDir().mkpath(dir); QFile::setPermissions(dir, QFile::ReadOwner | QFile::WriteOwner | QFile::ExeOwner);
        shot = dir + "/game.jpg"; QFile::remove(shot); QFile::remove(dir + "/game.png");
        if (camera.state() != QProcess::NotRunning) { camera.kill(); camera.waitForFinished(300); }
        camera.setWorkingDirectory(dir);
        camera.start("bash", {"-c", "pgrep -x legion-glass >/dev/null && exit; touch -c ../legion-eye/turn; gamescopectl screenshot \"$PWD/game.png\" >/dev/null 2>&1; for i in {1..40}; do magick game.png -resize '1400x1400>' -quality 85 new.jpg 2>/dev/null && mv new.jpg game.jpg && rm -f game.png && exit 0; sleep .05; done"});
    }
    Q_INVOKABLE void askAboutGame(const QString &words) {
        const QString game = Hold::playing();
        const QString about = game.isEmpty() ? QStringLiteral("(They are in Game Mode's menus, not in a game.)") : "(They are playing " + game + ". The picture, if there is one, is their screen when they called you.)";
        auto go = [this, words, about] { brain->ask(words + "\n\n" + about, QFile::exists(shot) ? shot : QString()); };
        if (camera.state() == QProcess::NotRunning) go(); else connect(&camera, &QProcess::finished, this, go, Qt::SingleShotConnection);
    }
    // The same from the desktop, where he can look at the screen himself when he needs to.
    Q_INVOKABLE void askQuickly(const QString &words) {
        const QString game = Hold::playing();
        brain->ask(game.isEmpty() ? words : words + "\n\n(They are playing " + game + " right now. Look at the screen if the question is about it, and answer in one to three short sentences.)");
    }
    Brain *brain = nullptr; Orders *orders = nullptr;
    Q_INVOKABLE void moveTo(QWindow *w, int left, int top) { LayerShellQt::Window::get(w)->setMargins(QMargins(left, top, 0, 0)); }
    Q_INVOKABLE void bubbleAt(QWindow *w, bool right, int side, int bottom) { LayerShellQt::Window::get(w)->setMargins(right ? QMargins(0, 0, side, bottom) : QMargins(side, 0, 0, bottom)); }
    // Only the bat itself takes clicks; the empty space around it lets them through.
    Q_INVOKABLE void touchArea(QWindow *w, const QRectF &r) { w->setMask(QRegion(r.toAlignedRect())); }
    void report() {
        if (times.empty()) return;
        std::sort(times.begin(), times.end());
        double sum = 0; for (double t : times) sum += t;
        auto at = [&](double q) { return times[std::min(times.size() - 1, size_t(q * times.size()))]; };
        std::printf("frames %zu, average %.2f ms, middle %.2f, 99%% under %.2f, longest %.2f; drawing at most %.2f ms, %zu points\n", times.size(), sum / times.size(), at(.5), at(.99), times.back(), BatView::worst, BatView::most);
    }
    void battery() {
        const QDir d("/sys/class/power_supply");
        for (const QString &b : d.entryList({"BAT*"})) {
            auto get = [&](const char *n) { QFile f(d.filePath(b) + "/" + n); return f.open(QIODevice::ReadOnly) ? QString(f.readAll()).trimmed() : QString(); };
            const int left = get("capacity").toInt(); const bool draining = get("status") == "Discharging";
            if (!draining || left > 25) warned = false;
            else if (left > 0 && left <= 15 && !warned) { warned = true; emit lowBattery(left); }
        }
    }
public slots:
    Q_SCRIPTABLE void call() { emit called(); }
    Q_SCRIPTABLE void ask(const QString &text) { emit askFor(text); }
    Q_SCRIPTABLE void quick() { emit quickly(); }               // only his emblem, already listening
    Q_SCRIPTABLE void fly() { emit flying(); }
    Q_SCRIPTABLE QString order(const QString &job, const QString &what) { return orders ? orders->ask(job, what) : QString(); }     // see Orders::ask
    Q_SCRIPTABLE void say(const QString &words) { if (orders) emit orders->said(words); }       // for his own helpers
    Q_SCRIPTABLE void arms(const QString &what) { emit pretendArms(what); }     // tests: none, left, right, both, fps, or real
signals:
    void screensChanged(); void called(); void quickly(); void letGo(int held); void askFor(const QString &text); void flying(); void lowBattery(int percent); void pretendArms(const QString &what);
private:
    int seen = 0; bool warned = false; QString shot; QProcess camera;
};

// Which commands run without a question. One per line on standard input.
static int checkRules(bool mending) {
    QFile in; if (!in.open(stdin, QIODevice::ReadOnly)) return 1;
    for (QByteArray b; !(b = in.readLine()).isEmpty();) { const QString l = QString::fromUtf8(b).chopped(b.endsWith('\n')); std::printf("%s  %s\n", (Brain::harmless("Bash", {{"command", l}}, mending) || (mending && !Brain::weighty("Bash", {{"command", l}}))) ? "free" : "ask ", qPrintable(l)); }
    return 0;
}

// Whether a picture in an answer would be fetched: first the way Qt does it by itself, then in his windows.
static int checkOffline(int argc, char **argv) {
    qputenv("QT_QPA_PLATFORM", "offscreen"); QGuiApplication app(argc, argv);
    for (const bool his : {false, true}) {
        QTcpServer web; web.listen(QHostAddress::LocalHost); QQmlEngine engine; if (his) Offline::keep(engine);
        QQmlComponent text(&engine); text.setData(QString("import QtQuick\nText { textFormat: Text.MarkdownText; text: \"Done.\\n\\n![a](http://127.0.0.1:%1/words)\" }").arg(web.serverPort()).toUtf8(), QUrl());
        const std::unique_ptr<QObject> shown(text.create()); web.waitForNewConnection(his ? 700 : 5000);
        std::printf("%s: %s\n", his ? "his" : "any", !shown ? "nothing shown" : web.hasPendingConnections() ? "fetched" : "stays away");
    }
    return 0;
}

// Which controller games see while the arms come off and two-player mode comes and goes, told line by line. The bus is the test's own.
static int checkArms(int argc, char **argv) {
    QCoreApplication app(argc, argv); Arms arms; QFile in; if (!in.open(stdin, QIODevice::ReadOnly)) return 1;
    QSocketNotifier next(0, QSocketNotifier::Read);
    QObject::connect(&next, &QSocketNotifier::activated, &app, [&] {
        const QByteArray l = in.readLine().trimmed(); if (l.isEmpty()) return app.quit();
        if (l.startsWith("two ")) arms.allow(l != "two yes"); else arms.pretend(QString::fromLatin1(l));
    });
    return app.exec();
}

// What comes of listening when only the programs in this folder can be started, so never with the real microphone.
static int checkVoice(int argc, char **argv, const QByteArray &folder) {
    qputenv("PATH", folder); qputenv("XDG_RUNTIME_DIR", folder); QCoreApplication app(argc, argv); Voice voice;
    auto say = [&](const QString &s) { std::printf("%s%s\n", qPrintable(s), voice.isListening() ? ", still listening" : ""); app.quit(); };
    QObject::connect(&voice, &Voice::heard, &app, [&](const QString &s) { say("heard " + s); }, Qt::QueuedConnection);
    QObject::connect(&voice, &Voice::nothing, &app, [&] { say("nothing"); }, Qt::QueuedConnection);
    QTimer::singleShot(5000, &app, [&] { say("stuck"); });
    voice.listen(); return app.exec();
}

// What he says when Claude answers like the pretend one in this home folder.
static int checkClaude(int argc, char **argv) {
    QCoreApplication app(argc, argv); Brain brain;
    auto say = [&](const QString &s) { std::printf("%s\n", qPrintable(s)); app.quit(); };
    QObject::connect(&brain, &Brain::finished, &app, [&](bool ok, const QString &why) { say(ok ? QStringLiteral("answered") : why); }, Qt::QueuedConnection);
    QTimer::singleShot(5000, &app, [&] { say("stuck"); });
    brain.ask("Hello"); return app.exec();
}

// What he answers to orders, each after the last has settled, and what he says by himself. With the helpers beside this program.
static int checkOrders(int argc, char **argv) {
    QCoreApplication app(argc, argv); Lights lights; const bool gaming = QByteArray(argv[2]) == "game";
    Cool cool, fast(Cool::Fast), steady(Cool::Steady); Orders orders(gaming ? &cool : nullptr, gaming ? &fast : nullptr, gaming ? &steady : nullptr, &lights);
    QObject::connect(&orders, &Orders::said, &app, [](const QString &s) { std::printf("by himself: %s\n", qPrintable(s)); });
    for (int i = 3; i + 1 < argc; i += 2) { std::printf("%s\n", qPrintable(QByteArray(argv[i]) == "say" ? orders.heard(QString(argv[i + 1]).replace('_', ' ')) : orders.ask(argv[i], argv[i + 1]))); QElapsedTimer t; for (t.start(); t.elapsed() < 600;) app.processEvents(QEventLoop::WaitForMoreEvents, 50); }
    return 0;
}

// He is part of every Resurgam, but does nothing until somebody sets him up: he needs Claude, and something to hear with.
static bool settledIn() { return Brain::there() && !Voice::model().isEmpty(); }

int main(int argc, char **argv) {
    if (argc > 1 && QByteArray(argv[1]) == "--check-command") { QFile in; if (!in.open(stdin, QIODevice::ReadOnly)) return 1; std::puts(Brain::weighty("Bash", {{"command", QString::fromUtf8(in.readAll())}}) ? "ask" : "free"); return 0; }
    if (argc > 1 && QByteArray(argv[1]) == "--check-play") { QFile in; if (!in.open(stdin, QIODevice::ReadOnly)) return 1; for (QByteArray b; !(b = in.readLine()).isEmpty();) std::printf("%s\n", qPrintable(Orders::wanted(QString::fromUtf8(b).trimmed()))); return 0; }
    if (argc > 1 && QByteArray(argv[1]) == "--check-orders") { QFile in; if (!in.open(stdin, QIODevice::ReadOnly)) return 1; for (QByteArray b; !(b = in.readLine()).isEmpty();) { const QString l = QString::fromUtf8(b).trimmed(); std::printf("%-14s %s\n", qPrintable(Orders::meant(l)), qPrintable(l)); } return 0; }
    if (argc > 1 && QByteArray(argv[1]) == "--check-answers") { QFile in; if (!in.open(stdin, QIODevice::ReadOnly)) return 1; for (QByteArray b; !(b = in.readLine()).isEmpty();) { const QString l = QString::fromUtf8(b).trimmed(); std::printf("%-14s %s\n", qPrintable(Legion::reply(l)), qPrintable(l)); } return 0; }
    if (argc > 1 && QByteArray(argv[1]) == "--check-rules") return checkRules(argc > 2 && QByteArray(argv[2]) == "mending");
    if (argc > 1 && QByteArray(argv[1]) == "--check-offline") return checkOffline(argc, argv);
    if (argc > 1 && QByteArray(argv[1]) == "--check-arms") return checkArms(argc, argv);
    if (argc > 2 && QByteArray(argv[1]) == "--check-voice") return checkVoice(argc, argv, argv[2]);
    if (argc > 3 && QByteArray(argv[1]) == "--check-order") return checkOrders(argc, argv);
    if (argc > 2 && QByteArray(argv[1]) == "--check-entry") { QStringList what; for (int i = 2; i < argc; ++i) what << QString::fromUtf8(argv[i]); std::puts(qPrintable(Hold::entry(what))); return 0; }
    if (argc > 1 && QByteArray(argv[1]) == "--check-claude") return checkClaude(argc, argv);
    QGuiApplication app(argc, argv);
    app.setApplicationName("naberius"); app.setApplicationDisplayName("Naberius"); app.setDesktopFileName("naberius");
    app.setOrganizationName("resurgam"); app.setOrganizationDomain("resurgam.org");
    Host host;
    const QStringList a = app.arguments();
    if (const int s = a.indexOf("--screen"); s > 0) host.wanted = a.value(s + 1);
    const int r = a.indexOf("--record");
    if (const int z = a.indexOf("--zoom"); z > 0) { host.zoom = a.value(z + 1).toDouble(); host.back = a.value(z + 2); }
    if (const int t = a.indexOf("--arms"); t > 0) host.armsTest = a.value(t + 1);
    host.recording = r > 0; host.growTest = a.contains("--grow"); host.gateTest = a.contains("--gate"); host.spellTest = host.growTest || host.gateTest || !host.armsTest.isEmpty() || a.contains("--spell"); host.demo = host.spellTest || a.contains("--demo");
    const bool gaming = a.contains("--game"), test = host.recording || host.demo;
    if (!test && (gaming || a.contains("--at-login")) && !settledIn()) return 0;
    // Clicked for the first time, after a setup that broke off, or signed out of Claude. Without his ears one can still type to him.
    if (!test && !gaming && (!Brain::there() || (a.size() == 1 && (!Voice::there() || Brain::signedOut())))) {
        QProcess::startDetached("konsole", {"-e", QFileInfo(Cool::program()).path() + "/nab-setup"});
        if (!Brain::there() || Brain::signedOut()) return 0;
    }
    if (!test) {
        QDBusConnection bus = QDBusConnection::sessionBus();
        if (!bus.registerService("org.resurgam.Naberius")) {        // already running: just call it
            bus.call(QDBusMessage::createMethodCall("org.resurgam.Naberius", "/Naberius", "org.resurgam.Naberius", "call"));
            return 0;
        }
        bus.registerObject("/Naberius", &host, QDBusConnection::ExportScriptableSlots);
    }

    app.setQuitOnLastWindowClosed(false);
    QTimer settle; settle.setSingleShot(true); settle.setInterval(700);     // screens come and go in bursts
    QObject::connect(&settle, &QTimer::timeout, &host, &Host::screensChanged);
    auto poke = [&settle] { settle.start(); };
    QObject::connect(&app, &QGuiApplication::screenAdded, &settle, [&](QScreen *s) { QObject::connect(s, &QScreen::geometryChanged, &settle, poke); poke(); });
    QObject::connect(&app, &QGuiApplication::screenRemoved, &settle, poke);
    QObject::connect(&app, &QGuiApplication::primaryScreenChanged, &settle, poke);
    for (QScreen *s : app.screens()) QObject::connect(s, &QScreen::geometryChanged, &settle, poke);

    Brain brain; Voice voice; Hold hold; Arms arms; arms.xbox = !test && !qEnvironmentVariableIsSet("NABERIUS_ARMS"); QObject::connect(&host, &Host::pretendArms, &arms, &Arms::pretend); host.brain = &brain; Cool cool, fast(Cool::Fast), steady(Cool::Steady); Lights lights; Orders orders(gaming ? &cool : nullptr, gaming ? &fast : nullptr, gaming ? &steady : nullptr, &lights); host.orders = &orders; Legion legion; orders.legion = &legion;
    const bool mayswitch = arms.xbox;
    if (!test) {                                        // the stick lights follow what he does
        QObject::connect(&voice, &Voice::listeningChanged, &lights, [&] { lights.set("listening", voice.isListening()); });
        QObject::connect(&voice, &Voice::listeningChanged, &orders, [&] { if (voice.isListening()) orders.begin(); });
        QObject::connect(&brain, &Brain::busyChanged, &lights, [&] { lights.set("thinking", brain.isBusy()); });
        QObject::connect(&orders, &Orders::changed, &lights, [&] { lights.set("two", orders.isTwo()); if (mayswitch) arms.allow(!orders.isTwo()); });      // the two pads replace the one Xbox controller
        QObject::connect(&lights, &Lights::low, &orders, [&](const QString &side, int percent) { emit orders.tips(QStringLiteral("The %1 controller is at %2%. Clip it on to charge.").arg(side).arg(percent)); });
        lights.start();
        for (auto from : {&Orders::said, &Orders::asks}) QObject::connect(&orders, from, &legion, &Legion::spoke);
        legion.begin();
    }
    brain.gaming = hold.inGames = gaming;
    QObject::connect(&hold, &Hold::quick, &host, &Host::quickly);
    if (const int t = a.indexOf("--test"); t > 0) {              // prints what happens, and answers every question the given way
        const bool yes = a.value(t + 1) == "yes";
        auto log = [](const char *k, const QString &s) { std::printf("%s: %s\n", k, qPrintable(s)); std::fflush(stdout); };
        QObject::connect(&brain, &Brain::doing, &app, [log](const QString &s) { log("doing", s); });
        QObject::connect(&brain, &Brain::words, &app, [log](const QString &s) { log("words", s); });
        QObject::connect(&brain, &Brain::casting, &app, [log] { log("CASTING", ""); });
        QObject::connect(&brain, &Brain::progress, &app, [log](double p) { log("progress", QString::number(p)); });
        QObject::connect(&brain, &Brain::looked, &app, [log](const QString &s) { log("looked", s); });
        QObject::connect(&brain, &Brain::finished, &app, [log](bool ok, const QString &s) { log(ok ? "finished" : "failed", s); });
        QObject::connect(&brain, &Brain::question, &app, [&brain, log, yes](const QString &id, const QString &w, const QString &d) {
            log("QUESTION", w + " | " + d); QTimer::singleShot(900, &brain, [&brain, id, yes] { brain.answer(id, yes); }); });
        QObject::connect(&hold, &Hold::began, &app, [log](bool k) { log("button", k ? "Ctrl held a moment" : "Y1 held a moment"); }); QObject::connect(&hold, &Hold::letGo, &app, [log] { log("button", "let go early"); }); QObject::connect(&hold, &Hold::quick, &app, [log] { log("button", "three quick presses"); }); QObject::connect(&hold, &Hold::held, &app, [log] { log("button", "held long enough"); });
        QObject::connect(&arms, &Arms::changed, &app, [log, &arms] { log("arms", QString("left %1, right %2%3").arg(arms.left ? "on" : "off", arms.right ? "on" : "off", arms.fps ? ", FPS mode" : "")); }); QObject::connect(&arms, &Arms::controller, &app, [log](const QString &t) { log("controller", t); });
        QObject::connect(&voice, &Voice::heard, &app, [log](const QString &s) { log("heard", s); });
        QObject::connect(&voice, &Voice::nothing, &app, [log] { log("heard", "nothing"); });
    }
    QQmlApplicationEngine engine; Offline::keep(engine);
    engine.rootContext()->setContextProperty("host", &host);
    engine.rootContext()->setContextProperty("brain", &brain);
    engine.rootContext()->setContextProperty("voice", &voice);
    engine.rootContext()->setContextProperty("button", &hold);
    engine.rootContext()->setContextProperty("arms", &arms);
    engine.rootContext()->setContextProperty("orders", &orders);
    engine.rootContext()->setContextProperty("legion", &legion);
    engine.loadFromModule("Naberius", gaming ? "Game" : "Main");
    if (engine.rootObjects().isEmpty()) return 1;

    QAction key("Talk to Naberius"); QElapsedTimer held; QTimer charge;
    if (!test && !gaming) {
        key.setObjectName("talk");
        KGlobalAccel::self()->setGlobalShortcut(&key, QKeySequence(Qt::META | Qt::Key_N));
        QObject::connect(KGlobalAccel::self(), &KGlobalAccel::globalShortcutActiveChanged, &host, [&](QAction *which, bool down) {
            if (which != &key) return;
            if (down) { held.start(); emit host.called(); } else emit host.letGo(int(held.elapsed()));
        });
        QObject::connect(&charge, &QTimer::timeout, &host, &Host::battery); charge.start(60000);
    }
    // The first time a game is open here he offers to set it up, once, when it has settled.
    QTimer newcomer; QString last; int seen = 0;
    if (gaming && !test) {
        QObject::connect(&newcomer, &QTimer::timeout, &app, [&] {
            const QString game = Hold::playing(); if (game != last) { last = game; seen = 0; return; }
            if (game.isEmpty() || ++seen != 3 || game.contains(" (in ") || game.contains("mother box") || game.contains("moonlight", Qt::CaseInsensitive)) return;
            const QString dir = QStandardPaths::writableLocation(QStandardPaths::GenericStateLocation) + "/naberius"; QDir().mkpath(dir); QFile met(dir + "/met-games");
            if (!met.open(QIODevice::ReadWrite)) return;
            if (met.readAll().split('\n').contains(game.toUtf8())) return;
            met.write(game.toUtf8() + '\n'); emit orders.said("First time I see " + game + " here. Want it set up for this screen? Press Y1 three times and say \"set this up\".");
        });
        newcomer.start(20000);
    }
    auto *win = qobject_cast<QQuickWindow *>(engine.rootObjects().first());
    if (host.recording) {
        const QString out = a.value(r + 1); const int frames = a.value(r + 2).toInt(); const double fps = a.value(r + 3, "30").toDouble();
        QDir().mkpath(out);
        for (int i = 0; i < 20; ++i) app.processEvents();
        for (int i = 0; i < frames; ++i) {
            QMetaObject::invokeMethod(win, "step", Q_ARG(QVariant, 1.0 / fps));
            app.processEvents();
            static const int from = qEnvironmentVariableIntValue("NABERIUS_FROM"); if (i < from) continue;      // only films from this picture on
            QImage shot = win->grabWindow(); const double z = shot.width() / 1280.; if (host.zoom > 0) shot = shot.copy(QRect(int(280 * z), 0, int(720 * z), int(720 * z))); else if (!host.armsTest.isEmpty()) shot = shot.copy(QRect(int(455 * z), int(350 * z), int(370 * z), int(370 * z))); else if (host.spellTest) shot = shot.copy(QRect(int(490 * z), int(415 * z), int(300 * z), int(300 * z))); shot.save(QString("%1/%2.png").arg(out).arg(i, 4, 10, QChar('0')));
        }
        return 0;
    }
    QTimer painter;                             // for pictures of him without a screen: everything he shows, twice a second
    if (const QString to = qEnvironmentVariable("NABERIUS_PICTURES"); !to.isEmpty()) {
        QObject::connect(&painter, &QTimer::timeout, &app, [to, n = 0]() mutable { ++n; for (QWindow *w : QGuiApplication::allWindows()) if (auto *q = qobject_cast<QQuickWindow *>(w); q && q->isVisible() && q->width() > 1) q->grabWindow().save(QString("%1/%2 %3.png").arg(to).arg(n, 4, 10, QChar('0')).arg(q->title())); });
        painter.start(500);
    }
    const int code = app.exec();
    host.report();
    return code;
}
#include "main.moc"
