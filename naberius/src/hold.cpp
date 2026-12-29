#include "hold.h"
#include <QDir>
#include <QFile>
#include <QFileInfo>
#include <QRegularExpression>
#include <algorithm>
#include <fcntl.h>
#include <linux/input.h>
#include <sys/ioctl.h>
#include <unistd.h>

Hold::Hold(QObject *parent) : QObject(parent) {
    connect(&poll, &QTimer::timeout, this, &Hold::look);
    settle.setSingleShot(true); settle.setInterval(800);        // a new keyboard needs a moment before it may be read
    connect(&settle, &QTimer::timeout, this, &Hold::connectKeyboards);
    plugged.addPath("/dev/input"); connect(&plugged, &QFileSystemWatcher::directoryChanged, &settle, qOverload<>(&QTimer::start));
    connectKeyboards();
    clock.start();
    poll.start(100);                        // the reports wait in a queue, so looking ten times a second misses nothing
}
Hold::~Hold() { if (fd >= 0) ::close(fd); for (const Keys &k : std::as_const(keyboards)) { delete k.bell; ::close(k.fd); } }

// Tells the system what to pass on from this keyboard.
static bool filter(int f, bool all) {
    static_assert((KEY_MAX / 8 + 1) % sizeof(long) == 0);           // the system only takes whole blocks of eight
    unsigned char keys[KEY_MAX / 8 + 1], wheel[sizeof keys] = {}, none[sizeof keys] = {};
    std::fill(std::begin(keys), std::end(keys), all ? 0xff : 0);
    for (int k : {KEY_LEFTCTRL, KEY_RIGHTCTRL}) keys[k / 8] |= 1 << k % 8;
    if (all) wheel[REL_WHEEL / 8] |= 1 << REL_WHEEL % 8;
    auto pass = [f](int type, unsigned char *what, size_t size) { input_mask m{}; m.type = type; m.codes_size = size; m.codes_ptr = reinterpret_cast<quintptr>(what); return ::ioctl(f, EVIOCSMASK, &m) == 0; };
    for (int type : {EV_ABS, EV_MSC, EV_LED}) pass(type, none, sizeof none);
    return pass(EV_REL, wheel, sizeof wheel) && pass(EV_KEY, keys, sizeof keys);
}
void Hold::widen(bool all) { if (all != wide) { wide = all; for (const Keys &k : std::as_const(keyboards)) filter(k.fd, all); } }
void Hold::shortcut() { if (down && byKey && !done) { done = true; if (showing) { showing = false; emit letGo(); } } }

void Hold::connectKeyboards() {
    for (const QString &n : QDir("/dev/input").entryList({"event*"}, QDir::System)) {
        const QString path = "/dev/input/" + n; if (keyboards.contains(path)) continue;
        const int f = ::open(qPrintable(path), O_RDONLY | O_NONBLOCK | O_CLOEXEC); if (f < 0) continue;
        unsigned char has[KEY_MAX / 8 + 1] = {}; auto can = [&](int key) { return has[key / 8] & (1 << key % 8); };
        if (::ioctl(f, EVIOCGBIT(EV_KEY, sizeof has), has) < 0 || !can(KEY_LEFTCTRL) || !can(KEY_A) || !can(KEY_ENTER) || !filter(f, wide)) { ::close(f); continue; }     // without the filter it isn't read at all
        auto *bell = new QSocketNotifier(f, QSocketNotifier::Read, this);
        connect(bell, &QSocketNotifier::activated, this, [this, path] { typed(path); });
        keyboards.insert(path, {f, bell});
    }
}
void Hold::lose(const QString &path) { const Keys k = keyboards.take(path); k.bell->setEnabled(false); k.bell->deleteLater(); ::close(k.fd); settle.start(); }
void Hold::typed(const QString &path) {
    Keys &k = keyboards[path]; input_event e; ssize_t n; bool other = false;
    while ((n = ::read(k.fd, &e, sizeof e)) == sizeof e) {
        static const bool trace = qEnvironmentVariableIsSet("NABERIUS_TRACE"); if (trace && e.type != EV_SYN) qInfo("passed on: %s", e.type == EV_KEY && (e.code == KEY_LEFTCTRL || e.code == KEY_RIGHTCTRL) ? "Ctrl" : "something else");     // shows that the filter works
        if (e.type == EV_KEY && (e.code == KEY_LEFTCTRL || e.code == KEY_RIGHTCTRL)) k.down = e.value != 0;
        else if (e.type == EV_REL || (e.type == EV_KEY && e.value == 1)) other = true;
    }
    if (n == 0 || (n < 0 && errno != EAGAIN && errno != EINTR)) lose(path);       // unplugged
    bool any = false; for (const Keys &q : std::as_const(keyboards)) any = any || q.down;
    widen(any); look(); if (other) shortcut();
}

constexpr int eliteY1 = BTN_TRIGGER_HAPPY7;
void Hold::connectPad() {
    if (tried.isValid() && tried.elapsed() < 2000) return;
    tried.start();
    const QDir d("/sys/class/hidraw");
    for (const QString &n : d.entryList({"hidraw*"}, QDir::Dirs | QDir::System | QDir::NoDotAndDotDot)) {
        QFile about(d.filePath(n) + "/device/uevent");
        if (!about.open(QIODevice::ReadOnly)) continue;
        const QByteArray what = about.readAll(); if (!what.contains("HID_ID=0003:000028DE:")) continue;
        if (what.contains("HID_PHYS=usb-") && !what.contains("/input2")) continue;      // a whole Deck also shows a mouse and a keyboard
        fd = ::open(qPrintable("/dev/" + n), O_RDONLY | O_NONBLOCK | O_CLOEXEC);
        if (fd >= 0) { xbox = false; return; }
    }
    // With both arms off the Go shows them as an Xbox Elite controller instead. Only its Y1 is passed on.
    const QDir e("/sys/devices/virtual/input");
    for (const QString &n : e.entryList({"input*"}, QDir::Dirs | QDir::NoDotAndDotDot)) {
        QFile name(e.filePath(n) + "/name"); if (!name.open(QIODevice::ReadOnly) || !name.readAll().contains("Elite")) continue;
        for (const QString &ev : QDir(e.filePath(n)).entryList({"event*"}, QDir::Dirs)) {
            fd = ::open(qPrintable("/dev/input/" + ev), O_RDONLY | O_NONBLOCK | O_CLOEXEC); if (fd < 0) continue;
            unsigned char keys[KEY_MAX / 8 + 1] = {}, none[KEY_MAX / 8 + 1] = {}; keys[eliteY1 / 8] |= 1 << eliteY1 % 8;
            for (int type : {EV_KEY, EV_ABS, EV_REL, EV_MSC}) { input_mask m{}; m.type = type; m.codes_size = sizeof keys; m.codes_ptr = reinterpret_cast<quintptr>(type == EV_KEY ? keys : none); ::ioctl(fd, EVIOCSMASK, &m); }
            xbox = true; return;
        }
    }
}
// Every change of Y1, also the ones between two looks, so quick presses aren't missed.
void Hold::edge(bool now) {
    if (now == pad) return;
    pad = now; if (!now) return;
    if (down && !byKey) { down = false; if (showing) { showing = false; emit letGo(); } }       // let go and pressed again in between
    taps << clock.elapsed(); if (taps.size() > 3) taps.removeFirst();
    if (taps.size() == 3 && taps[2] - taps[0] <= 1000) { if (!last || taps[2] - last > 1500) thrice = true; last = taps[2]; taps.clear(); }      // a few presses too many don't send him away again
}
void Hold::look() {
    if (fd < 0) connectPad();
    bool keys = false; for (const Keys &k : std::as_const(keyboards)) keys = keys || k.down;
    if (!down) byKey = keys;
    if (fd < 0) { pad = false; press(keys); return; }
    unsigned char b[64]; ssize_t n; bool any = false;
    if (xbox) { input_event e; while ((n = ::read(fd, &e, sizeof e)) == sizeof e) if (e.type == EV_KEY && e.code == eliteY1) edge(e.value != 0); }
    else while ((n = ::read(fd, b, sizeof b)) > 0)
        if (n >= 16 && b[0] == 1 && b[2] == 9) { edge(b[13] & 2); any = any || b[8] || b[9] || b[10]; }         // Y1 is the Deck's upper left back button
    if (any) emit touched();
    if (n == 0 || (n < 0 && errno != EAGAIN && errno != EINTR)) { ::close(fd); fd = -1; edge(false); }     // the controller came off or changed; find it again
    press(pad || keys);
    if (thrice) { thrice = false; done = true; emit quick(); }       // the third press isn't the start of a long one
}
void Hold::press(bool now) {
    if (now && !down) { since.start(); done = false; }
    down = now;
    if (!down) { if (showing) { showing = false; emit letGo(); } return; }
    if (done) return;                       // once per hold
    const qint64 ms = since.elapsed();
    if (!showing && ms >= 500) { if ((byKey || !inGames) && !playing().isEmpty()) { done = true; return; } showing = true; emit began(byKey); }
    if (ms >= seconds * 1000) { done = true; showing = false; emit held(); }
}
static QString steamName(const QString &id) {
    static const QRegularExpression folder(R"~("path"\s+"([^"]+)")~"), name(R"~("name"\s+"([^"]+)")~");
    QFile f(QDir::homePath() + "/.local/share/Steam/steamapps/libraryfolders.vdf"); QStringList places{QDir::homePath() + "/.local/share/Steam"};
    if (f.open(QIODevice::ReadOnly)) for (auto i = folder.globalMatch(QString::fromUtf8(f.readAll())); i.hasNext();) places << i.next().captured(1);
    for (const QString &p : std::as_const(places)) { QFile g(p + "/steamapps/appmanifest_" + id + ".acf"); if (g.open(QIODevice::ReadOnly)) if (const auto m = name.match(QString::fromUtf8(g.readAll())); m.hasMatch()) return m.captured(1); }
    return {};
}
// What an entry of the library that isn't from Steam's shop starts: the PC or a game on it, an app from Flatpak, or a program.
QString Hold::entry(const QStringList &what) {
    const QString program = QFileInfo(what.value(0)).completeBaseName();
    if (program == "proton") return entry(what.mid(2));         // a Windows program, behind "waitforexitandrun"
    if (program == "nab-box") return what.value(1) == "play" ? what.mid(2).join(' ').trimmed() + " (from the mother box)" : QStringLiteral("the mother box");
    if (program == "flatpak") for (const QString &w : what.mid(2)) if (!w.startsWith('-') && w.count('.') >= 2) return w.section('.', -1);
    return program.isEmpty() ? QStringLiteral("a game") : program;
}
QString Hold::playing() {
    static const QRegularExpression emulator("^(duckstation|pcsx2|retroarch|dolphin-emu|rpcs3|ryujinx|eden|citron|cemu|ppsspp|azahar|melonds|xemu|xenia|vita3k|shadps4|mgba|mame|scummvm|flycast)", QRegularExpression::CaseInsensitiveOption);
    if (qEnvironmentVariableIsSet("NABERIUS_PLAYING")) return qEnvironmentVariable("NABERIUS_PLAYING");         // a pretend game, for tests
    const QDir d("/proc"); QString found;
    for (const QString &p : d.entryList(QDir::Dirs | QDir::NoDotAndDotDot)) {
        if (!p[0].isDigit()) continue;
        QFile f(d.filePath(p) + "/cmdline"); if (!f.open(QIODevice::ReadOnly)) continue;
        const QList<QByteArray> a = f.read(4096).split('\0');
        if (const auto m = emulator.match(QString::fromUtf8(a[0].mid(a[0].lastIndexOf('/') + 1))); m.hasMatch()) {      // the file it opened names the game
            QString game; for (const QByteArray &x : a.mid(1)) if (const QFileInfo g(QString::fromUtf8(x)); x.startsWith('/') && g.isFile() && !x.endsWith(".so")) game = g.completeBaseName();
            return game.isEmpty() ? m.captured(1) : game + " (in " + m.captured(1) + ")";
        }
        if (!a.contains("SteamLaunch")) continue;
        for (const QByteArray &x : a) if (x.startsWith("AppId=") && x != "AppId=431960") {            // that one is Wallpaper Engine
            const QString n = steamName(QString::fromUtf8(x.mid(6)));
            if (!n.isEmpty()) return n;
            QStringList what; if (const int cut = a.lastIndexOf("--"); cut >= 0) for (const QByteArray &w : a.mid(cut + 1)) if (!w.isEmpty()) what << QString::fromUtf8(w);
            found = entry(what);
        }
    }
    return found;
}
