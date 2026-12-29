#include "voice.h"
#include <QFile>
#include <QRegularExpression>
#include <QStandardPaths>
#include <QThread>
#include <QtEndian>
#include <algorithm>
#include <cmath>

static QString wavPath() { return QStandardPaths::writableLocation(QStandardPaths::RuntimeLocation) + "/naberius-voice.wav"; }
QString Voice::model() { return QStandardPaths::locate(QStandardPaths::GenericDataLocation, "naberius/voice/small.en.bin"); }
QString Voice::program() {
    const QString p = QStandardPaths::findExecutable("whisper-cli");
    return p.isEmpty() ? QStandardPaths::findExecutable("whisper-cli", {"/home/linuxbrew/.linuxbrew/bin"}) : p;
}
bool Voice::ready() const { return !model().isEmpty() && !program().isEmpty(); }

Voice::Voice(QObject *parent) : QObject(parent) {
    connect(&mic, &QProcess::readyReadStandardOutput, this, [this] { feed(mic.readAllStandardOutput()); });
    // The time limits below are counted in sound. When none comes any more, listening has to end here.
    const auto silent = [this] { if (listening) { cancel(); emit nothing(); } };
    connect(&mic, &QProcess::finished, this, silent);
    connect(&mic, &QProcess::errorOccurred, this, silent);
    connect(&whisper, &QProcess::errorOccurred, this, [this](QProcess::ProcessError e) {
        if (e == QProcess::FailedToStart) { QFile::remove(wavPath()); emit nothing(); }
    });
    connect(&whisper, &QProcess::finished, this, [this] {
        QFile::remove(wavPath());
        QString t = QString::fromUtf8(whisper.readAllStandardOutput());
        t.remove(QRegularExpression(R"(\[[^\]]*\]|\([^)]*\)|\*[^*]*\*)"));       // notes such as [BLANK_AUDIO] or (music)
        t = t.simplified();
        if (t.contains(QRegularExpression("[A-Za-z0-9]"))) emit heard(t); else emit nothing();
    });
}
void Voice::listen() {
    if (listening) return;
    sound.clear(); partial.clear(); floor = 0; loudMs = quietMs = totalMs = 0; level = 0;
    QStringList a{"--rate", "16000", "--channels", "1", "--format", "s16", "--latency", "30ms", "--raw"};
    if (const QString t = qEnvironmentVariable("NABERIUS_MIC"); !t.isEmpty()) a << "--target" << t;      // tests use a pretend microphone
    mic.start("pw-record", a << "-");
    setListening(true);
}
void Voice::cancel() {
    setListening(false);
    if (mic.state() != QProcess::NotRunning) { mic.terminate(); if (!mic.waitForFinished(300)) mic.kill(); }
    sound.clear(); level = 0; emit levelChanged();
}
void Voice::feed(const QByteArray &more) {
    if (!listening) return;
    partial += more;
    constexpr int ms = 30, bytes = 16 * ms * 2;
    while (listening && partial.size() >= bytes) {
        const QByteArray b = partial.left(bytes); partial.remove(0, bytes); totalMs += ms;
        if (totalMs <= 240) continue;                           // the microphone pops when it switches on
        sound += b;
        const auto *s = reinterpret_cast<const qint16 *>(b.constData()); double sum = 0;
        for (int i = 0; i < bytes / 2; ++i) sum += double(s[i]) * s[i];
        const double rms = std::sqrt(sum / (bytes / 2)) / 32768;
        floor = totalMs <= 270 ? std::clamp(rms, .0005, .02) : rms < floor ? floor * .7 + rms * .3 : floor * .995 + rms * .005;   // the room's own noise
        floor = std::max(floor, .0005);         // some microphones go completely silent between words
        const bool loud = rms > std::max(.008, floor * 2.6);
        if (loud) { loudMs += ms; quietMs = 0; } else quietMs += ms;
        level = level * .6 + .4 * std::clamp((rms - floor) * 9, 0., 1.); emit levelChanged();
        if (loudMs >= 180 && quietMs > 1500) finish();
        else if (loudMs < 180 && totalMs > 9000) { cancel(); emit nothing(); }
        else if (totalMs > 45000) finish();
    }
}
void Voice::finish() {
    if (!listening) return;
    const QByteArray pcm = sound; cancel();
    if (pcm.size() < 16000) { emit nothing(); return; }         // under half a second
    QByteArray h("RIFF");
    auto u32 = [&](quint32 v) { v = qToLittleEndian(v); h.append(reinterpret_cast<char *>(&v), 4); };
    auto u16 = [&](quint16 v) { v = qToLittleEndian(v); h.append(reinterpret_cast<char *>(&v), 2); };
    u32(36 + pcm.size()); h += "WAVEfmt "; u32(16); u16(1); u16(1); u32(16000); u32(32000); u16(2); u16(16); h += "data"; u32(pcm.size());
    QFile f(wavPath());
    if (!f.open(QIODevice::WriteOnly)) { emit nothing(); return; }
    f.setPermissions(QFile::ReadOwner | QFile::WriteOwner); f.write(h + pcm); f.close();
    emit understanding();
    whisper.start(program(), {"-m", model(), "-f", wavPath(), "-nt", "-np", "-t", QString::number(std::clamp(QThread::idealThreadCount() / 2, 2, 8)),
        "--prompt", "Naberius, Resurgam, Legion Go, Steam, Bazzite, cool tune, full speed, steady, sharper picture, two-player mode, one player, hold on, freeze, stick lights off, connect to the mother box, use the mother box to find it, send that to my Thor, stop the errand."});
}
