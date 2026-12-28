#include "arms.h"
#include <QDBusConnection>
#include <QDBusInterface>
#include <QDBusReply>
#include <QDBusVariant>
#include <QDir>
#include <QFile>
#include <QFileInfo>
#include <QDateTime>
#include <QJsonDocument>
#include <QJsonObject>

static QString text(const QString &file) { QFile f(file); return f.open(QIODevice::ReadOnly) ? QString::fromLatin1(f.read(64)).trimmed() : QString(); }

Arms::Arms(QObject *parent) : QObject(parent) {
    connect(&poll, &QTimer::timeout, this, &Arms::look); poll.start(200);
    wait.setSingleShot(true); connect(&wait, &QTimer::timeout, this, &Arms::settle);
    keep.setInterval(2500); connect(&keep, &QTimer::timeout, this, [this] { if (apart()) show(1); else keep.stop(); });
}
void Arms::pretend(const QString &what) { fake = what == "real" ? QString() : what; look(); }

// How each arm is joined, from the system service. False when it isn't running or has nothing new to say.
bool Arms::sides(bool &nl, bool &nr) {
    const QString file = qEnvironmentVariable("NABERIUS_ARMS", "/run/resurgam/arms");
    if (qint64 age = QFileInfo(file).lastModified().msecsTo(QDateTime::currentDateTime()); QFileInfo::exists(file) && age < 3000)       // written again each second
        if (const QStringList w = text(file).split(' '); w.size() == 2) { nl = w[0] == "on"; nr = w[1] == "on"; return true; }
    return false;
}

void Arms::look() {
    bool nl = true, nr = true, nf = false;
    if (!fake.isEmpty()) { nl = fake != "left" && fake != "both"; nr = fake != "right" && fake != "both" && fake != "fps"; nf = fake == "fps"; }
    else {
        QString id = path.isEmpty() ? QString() : text(path + "/idProduct");
        if (!id.startsWith("618")) {                        // it is plugging itself in again, or was never found
            path.clear();
            const QDir d("/sys/bus/usb/devices");
            for (const QString &n : d.entryList(QDir::Dirs | QDir::NoDotAndDotDot)) if (text(d.filePath(n) + "/idVendor") == "17ef" && (id = text(d.filePath(n) + "/idProduct")).startsWith("618")) { path = d.filePath(n); break; }
            if (path.isEmpty()) return;                     // gone for a second: nothing has changed yet
        }
        nf = id == "6185";
        if (!sides(nl, nr) && (id == "6184" || nf)) nr = false;     // without the service: the right one, as that is the one FPS mode needs
    }
    if (nl == l && nr == r && nf == f) return;
    l = nl; r = nr; f = nf; wait.start(first ? 0 : 400); first = false;
}
void Arms::settle() {
    if (l == left && r == right && f == fps) return;
    left = l; right = r; fps = f; emit changed();
    if (!xbox) return;
    QTimer::singleShot(1200, this, [this] { show(4); });    // the controller needs a moment after it comes off
    if (apart()) keep.start();              // the Game Mode overlay sets the type back each time a game starts
}

// After two-player mode the arms may be anywhere, and nothing changes any more that would say so.
void Arms::allow(bool yes) {
    if (yes == xbox) return;
    xbox = yes; if (!yes) { keep.stop(); return; }
    show(4); if (apart()) keep.start();
}

// Asks InputPlumber, which runs the Go's controllers, to show them as another kind.
void Arms::show(int tries) {
    const bool want = apart(); if (!xbox || (!want && !ours)) return;
    const QString service = "org.shadowblip.InputPlumber"; const auto bus = QDBusConnection::systemBus();
    auto get = [&](const QString &where, const QString &face, const QString &what) {
        QDBusMessage m = QDBusMessage::createMethodCall(service, where, "org.freedesktop.DBus.Properties", "Get"); m << face << what;
        const QDBusReply<QVariant> r = bus.call(m, QDBus::Block, 400); return r.isValid() ? r.value() : QVariant(); };
    const QStringList pads = get("/org/shadowblip/InputPlumber/Manager", "org.shadowblip.InputManager", "GamepadOrder").toStringList();
    if (!pads.isEmpty()) {
        const QString pad = pads.first(), face = "org.shadowblip.Input.CompositeDevice"; QStringList kinds; QString now;
        for (const QString &t : get(pad, face, "TargetDevices").toStringList()) {
            const QString kind = get(t, "org.shadowblip.Input.Target", "DeviceType").toString(); if (kind.isEmpty()) continue;
            if (kind == "mouse" || kind == "keyboard" || kind == "touchpad" || kind == "touchscreen" || kind == "dbus") kinds << kind; else now = kind;
        }
        if (want && !now.startsWith("xbox")) before = now;
        const QString to = want ? QStringLiteral("xbox-elite") : before.isEmpty() ? QStringLiteral("deck-uhid") : before;        // the Elite one keeps the back buttons
        if (!now.isEmpty() && now != to) {
            QDBusMessage m = QDBusMessage::createMethodCall(service, pad, face, "SetTargetDevices"); m << (QStringList{to} + kinds); bus.asyncCall(m); emit controller(to);
        }
        if (!now.isEmpty()) { ours = want || now != to; }
    }
    if (tries > 1) QTimer::singleShot(2500, this, [this, tries, want] { if (want == apart()) show(tries - 1); });      // something else may set it back while it settles
}
