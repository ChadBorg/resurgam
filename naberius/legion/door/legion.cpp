// The way from KDE's programs into the other devices: legion:/box/Pictures in Dolphin.
// It holds no key and knows no address. Everything is asked from Naberius' service on this Go
// (tools/legion_door.py), over a socket only the owner's account can open, one line of JSON at a time.
#include <KIO/Global>
#include <KIO/UDSEntry>
#include <KIO/WorkerBase>
#include <QCoreApplication>
#include <QJsonArray>
#include <QJsonDocument>
#include <QJsonObject>
#include <QMimeDatabase>
#include <QUrl>
#include <cerrno>
#include <cstring>
#include <poll.h>
#include <sys/socket.h>
#include <sys/stat.h>
#include <sys/un.h>
#include <unistd.h>

using KIO::WorkerResult;

class Legion : public KIO::WorkerBase {
    int fd = -1;
    QByteArray rest;                    // what came behind the last line
    QString name;                       // of the open file, for messages

    void hangUp() { if (fd >= 0) ::close(fd); fd = -1; rest.clear(); }

    bool reach() {
        if (fd >= 0) return true;
        const QByteArray at = qgetenv("XDG_RUNTIME_DIR") + "/naberius/legion/door";
        sockaddr_un a{}; a.sun_family = AF_UNIX;
        if (size_t(at.size()) >= sizeof a.sun_path) return false;
        memcpy(a.sun_path, at.constData(), at.size());
        fd = socket(AF_UNIX, SOCK_STREAM | SOCK_CLOEXEC, 0);
        if (fd < 0 || connect(fd, reinterpret_cast<sockaddr *>(&a), sizeof a) < 0) { hangUp(); return false; }
        return true;
    }

    bool send(const char *p, qint64 n) {
        while (n > 0) {
            const ssize_t w = ::send(fd, p, size_t(n), MSG_NOSIGNAL);
            if (w < 0 && errno == EINTR && !wasKilled()) continue;
            if (w <= 0) return false;
            p += w; n -= w;
        }
        return true;
    }

    // Some more bytes. The service sends at least a sign of life every few seconds.
    bool more() {
        char block[1 << 16];
        for (int waited = 0; waited < 45000; waited += 250) {
            if (wasKilled()) return false;
            pollfd p{fd, POLLIN, 0};
            if (poll(&p, 1, 250) <= 0) continue;
            const ssize_t n = recv(fd, block, sizeof block, 0);
            if (n < 0 && errno == EINTR) continue;
            if (n <= 0) return false;
            rest.append(block, n);
            return true;
        }
        return false;
    }

    // One line of the answer. Nothing: the service went away.
    QJsonObject line() {
        qsizetype end;
        while ((end = rest.indexOf('\n')) < 0) if (rest.size() > (64 << 20) || !more()) { hangUp(); return {}; }
        const QJsonObject o = QJsonDocument::fromJson(rest.left(end)).object();
        rest.remove(0, end + 1);
        return o;
    }

    bool bytes(qint64 n, QByteArray &out) {
        while (rest.size() < n) if (!more()) { hangUp(); return false; }
        out = rest.left(n); rest.remove(0, n);
        return true;
    }

    bool ask(const QJsonObject &what) {
        const QByteArray l = QJsonDocument(what).toJson(QJsonDocument::Compact) + '\n';
        for (int again = 0; again < 2; ++again) {           // the service may have been started anew since the last question
            if (reach() && send(l.constData(), l.size())) return true;
            hangUp();
        }
        return false;
    }

    static WorkerResult gone() { return WorkerResult::fail(KIO::ERR_WORKER_DEFINED, QStringLiteral("Legion isn't running on this Go right now.")); }

    // Why not, in Legion's own words. A few reasons KDE has to know by number, so it asks the right thing.
    static WorkerResult no(const QJsonObject &o, const QUrl &url) {
        if (o.isEmpty()) return gone();
        const QString why = o[QLatin1String("no")].toString(), path = url.toDisplayString(QUrl::PreferLocalFile);
        if (why == QLatin1String("nothing")) return WorkerResult::fail(KIO::ERR_DOES_NOT_EXIST, path);
        if (why == QLatin1String("exists")) return WorkerResult::fail(KIO::ERR_FILE_ALREADY_EXIST, path);
        if (why == QLatin1String("folder")) return WorkerResult::fail(KIO::ERR_IS_DIRECTORY, path);
        if (why == QLatin1String("other way")) return WorkerResult::fail(KIO::ERR_UNSUPPORTED_ACTION, path);
        const QString words = o[QLatin1String("words")].toString();
        return WorkerResult::fail(KIO::ERR_WORKER_DEFINED, words.isEmpty() ? QStringLiteral("Legion on this Go said no, without a reason. Try once more. If it stays so, ask Naberius to look at Legion.") : words);
    }

    static KIO::UDSEntry entry(const QJsonObject &o) {
        KIO::UDSEntry e;
        const bool folder = o[QLatin1String("folder")].toBool();
        e.reserve(9);
        e.fastInsert(KIO::UDSEntry::UDS_NAME, o[QLatin1String("name")].toString());
        if (const QString s = o[QLatin1String("show")].toString(); !s.isEmpty()) e.fastInsert(KIO::UDSEntry::UDS_DISPLAY_NAME, s);
        e.fastInsert(KIO::UDSEntry::UDS_FILE_TYPE, folder ? S_IFDIR : S_IFREG);
        e.fastInsert(KIO::UDSEntry::UDS_ACCESS, folder ? (o[QLatin1String("fixed")].toBool() ? 0500 : 0700) : 0400);      // nothing over there is changed from here
        if (folder) e.fastInsert(KIO::UDSEntry::UDS_MIME_TYPE, QStringLiteral("inode/directory"));
        if (o.contains(QLatin1String("size"))) e.fastInsert(KIO::UDSEntry::UDS_SIZE, qint64(o[QLatin1String("size")].toDouble()));
        if (o.contains(QLatin1String("time"))) e.fastInsert(KIO::UDSEntry::UDS_MODIFICATION_TIME, qint64(o[QLatin1String("time")].toDouble()));
        if (const QString s = o[QLatin1String("icon")].toString(); !s.isEmpty()) e.fastInsert(KIO::UDSEntry::UDS_ICON_NAME, s);
        if (const QString s = o[QLatin1String("to")].toString(); !s.isEmpty()) e.fastInsert(KIO::UDSEntry::UDS_TARGET_URL, s);
        return e;
    }

    static QString path(const QUrl &u) { return u.path(QUrl::FullyDecoded); }

    // Runs until the service says it is done, and shows how far it is.
    WorkerResult follow(const QUrl &url) {
        while (true) {
            const QJsonObject o = line();
            if (o.contains(QLatin1String("end"))) return WorkerResult::pass();
            if (o.isEmpty() || o.contains(QLatin1String("no"))) return no(o, url);
            if (o.contains(QLatin1String("size"))) totalSize(KIO::filesize_t(o[QLatin1String("size")].toDouble()));
            if (o.contains(QLatin1String("done"))) processedSize(KIO::filesize_t(o[QLatin1String("done")].toDouble()));
            if (const QString w = o[QLatin1String("words")].toString(); !w.isEmpty()) infoMessage(w);
        }
    }

public:
    Legion(const QByteArray &pool, const QByteArray &app) : WorkerBase("legion", pool, app) {}
    ~Legion() override { hangUp(); }

    WorkerResult listDir(const QUrl &url) override {
        if (!ask({{QStringLiteral("do"), QStringLiteral("list")}, {QStringLiteral("at"), path(url)}})) return gone();
        while (true) {
            const QJsonObject o = line();
            if (o.contains(QLatin1String("end"))) return WorkerResult::pass();
            if (o.isEmpty() || o.contains(QLatin1String("no"))) return no(o, url);
            KIO::UDSEntryList all;
            const QJsonArray items = o[QLatin1String("items")].toArray();
            for (const QJsonValue &i : items) all.append(entry(i.toObject()));
            listEntries(all);
        }
    }

    WorkerResult stat(const QUrl &url) override {
        if (!ask({{QStringLiteral("do"), QStringLiteral("stat")}, {QStringLiteral("at"), path(url)}})) return gone();
        const QJsonObject o = line();
        if (!o.contains(QLatin1String("name"))) return no(o, url);
        statEntry(entry(o));
        return WorkerResult::pass();
    }

    WorkerResult get(const QUrl &url) override {
        if (!ask({{QStringLiteral("do"), QStringLiteral("get")}, {QStringLiteral("at"), path(url)}})) return gone();
        bool first = true; KIO::filesize_t done = 0;
        while (true) {
            const QJsonObject o = line();
            const bool end = o.contains(QLatin1String("end"));
            if (!end && !o.contains(QLatin1String("data")) && !o.contains(QLatin1String("size"))) return no(o, url);
            if (o.contains(QLatin1String("size"))) totalSize(KIO::filesize_t(o[QLatin1String("size")].toDouble()));
            QByteArray b;
            if (const qint64 n = qint64(o[QLatin1String("data")].toDouble()); n > 0 && !bytes(n, b)) return gone();
            if (first && (end || !b.isEmpty())) { mimeType(QMimeDatabase().mimeTypeForFileNameAndData(url.fileName(), b.left(16384)).name()); first = false; }
            if (!b.isEmpty()) { data(b); processedSize(done += KIO::filesize_t(b.size())); }
            if (end) { data(QByteArray()); return WorkerResult::pass(); }
        }
    }

    // A film is read piece by piece, wherever the player jumps to, and never comes here as a whole.
    WorkerResult open(const QUrl &url, QIODevice::OpenMode mode) override {
        if (mode & (QIODevice::Append | QIODevice::Truncate)) return WorkerResult::fail(KIO::ERR_WRITE_ACCESS_DENIED, url.toDisplayString());
        if (!ask({{QStringLiteral("do"), QStringLiteral("open")}, {QStringLiteral("at"), path(url)}})) return gone();
        const QJsonObject o = line();
        if (!o.contains(QLatin1String("size"))) return no(o, url);
        name = url.toDisplayString();
        mimeType(QMimeDatabase().mimeTypeForFile(url.fileName(), QMimeDatabase::MatchExtension).name());
        totalSize(KIO::filesize_t(o[QLatin1String("size")].toDouble())); position(0);
        return WorkerResult::pass();
    }

    WorkerResult read(KIO::filesize_t size) override {
        if (fd < 0 || !ask({{QStringLiteral("do"), QStringLiteral("read")}, {QStringLiteral("size"), qint64(size)}})) return gone();
        const QJsonObject o = line();
        if (!o.contains(QLatin1String("data"))) return no(o, QUrl(name));
        QByteArray b;
        if (const qint64 n = qint64(o[QLatin1String("data")].toDouble()); n > 0 && !bytes(n, b)) return gone();
        data(b);
        return WorkerResult::pass();
    }

    WorkerResult seek(KIO::filesize_t to) override {
        if (fd < 0 || !ask({{QStringLiteral("do"), QStringLiteral("seek")}, {QStringLiteral("to"), qint64(to)}})) return gone();
        const QJsonObject o = line();
        if (!o.contains(QLatin1String("end"))) return no(o, QUrl(name));
        position(to);
        return WorkerResult::pass();
    }

    WorkerResult write(const QByteArray &) override { return WorkerResult::fail(KIO::ERR_CANNOT_WRITE, name); }
    WorkerResult truncate(KIO::filesize_t) override { return WorkerResult::fail(KIO::ERR_CANNOT_WRITE, name); }

    WorkerResult close() override {
        if (fd >= 0 && ask({{QStringLiteral("do"), QStringLiteral("close")}})) line();
        return WorkerResult::pass();
    }

    // Between here and there: the service does the work, this only shows it.
    WorkerResult copy(const QUrl &from, const QUrl &to, int, KIO::JobFlags flags) override {
        const bool up = from.isLocalFile();
        if (up == to.isLocalFile()) return WorkerResult::fail(KIO::ERR_UNSUPPORTED_ACTION, to.toDisplayString());         // from one device to another, KDE takes it through here
        if (!ask({{QStringLiteral("do"), up ? QStringLiteral("up") : QStringLiteral("down")}, {QStringLiteral("from"), up ? from.toLocalFile() : path(from)}, {QStringLiteral("to"), up ? path(to) : to.toLocalFile()},
                  {QStringLiteral("over"), bool(flags & KIO::Overwrite)}})) return gone();
        return follow(up ? to : from);
    }

    WorkerResult put(const QUrl &url, int, KIO::JobFlags flags) override {
        if (!ask({{QStringLiteral("do"), QStringLiteral("put")}, {QStringLiteral("to"), path(url)}, {QStringLiteral("over"), bool(flags & KIO::Overwrite)}})) return gone();
        if (const QJsonObject o = line(); !o.contains(QLatin1String("go"))) return no(o, url);
        while (true) {
            QByteArray b;
            dataReq();
            const int n = readData(b);
            if (n < 0) { hangUp(); return WorkerResult::fail(KIO::ERR_CANNOT_READ, url.toDisplayString()); }                 // cut off: the service throws the half away
            const QByteArray head = "{\"data\":" + QByteArray::number(b.size()) + "}\n";
            if (!send(head.constData(), head.size()) || !send(b.constData(), b.size())) return no(line(), url);
            if (n == 0) return follow(url);
        }
    }

    WorkerResult mkdir(const QUrl &url, int) override {
        if (!ask({{QStringLiteral("do"), QStringLiteral("mkdir")}, {QStringLiteral("at"), path(url)}})) return gone();
        const QJsonObject o = line();
        if (o[QLatin1String("no")].toString() == QLatin1String("exists")) return WorkerResult::fail(KIO::ERR_DIR_ALREADY_EXIST, url.toDisplayString());
        return o.contains(QLatin1String("end")) ? WorkerResult::pass() : no(o, url);
    }

    static WorkerResult stays() { return WorkerResult::fail(KIO::ERR_WORKER_DEFINED, QStringLiteral("Legion never deletes, moves or renames anything on another device. Do that there.")); }
    WorkerResult del(const QUrl &, bool) override { return stays(); }
    WorkerResult rename(const QUrl &, const QUrl &, KIO::JobFlags) override { return stays(); }

    WorkerResult fileSystemFreeSpace(const QUrl &url) override {
        if (!ask({{QStringLiteral("do"), QStringLiteral("free")}, {QStringLiteral("at"), path(url)}})) return gone();
        const QJsonObject o = line();
        if (!o.contains(QLatin1String("free"))) return no(o, url);
        setMetaData(QStringLiteral("total"), QString::number(qint64(o[QLatin1String("total")].toDouble())));
        setMetaData(QStringLiteral("available"), QString::number(qint64(o[QLatin1String("free")].toDouble())));
        return WorkerResult::pass();
    }
};

class Plugin : public QObject {
    Q_OBJECT
    Q_PLUGIN_METADATA(IID "org.kde.kio.worker.legion" FILE "legion.json")
};

extern "C" Q_DECL_EXPORT int kdemain(int argc, char **argv) {
    QCoreApplication app(argc, argv);
    if (argc != 4) return 1;
    Legion(argv[2], argv[3]).dispatchLoop();
    return 0;
}

#include "legion.moc"
