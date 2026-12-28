// Presses a pretend Y1 in different ways and counts what Naberius makes of it.
#include <QCoreApplication>
#include <QThread>
#include <cstdio>
#include <fcntl.h>
#include <sys/socket.h>
#include <unistd.h>
#define private public
#include "../src/hold.h"
#undef private

int main(int argc, char **argv) {
    QCoreApplication app(argc, argv); int bad = 0;
    auto run = [&](const char *name, std::initializer_list<int> ms, int quick, int began, int held) {      // down, up, down, up ...
        Hold h; h.inGames = true; h.seconds = 1; int s[2]; socketpair(AF_UNIX, SOCK_SEQPACKET | SOCK_NONBLOCK, 0, s); if (h.fd >= 0) close(h.fd); h.fd = s[0]; h.xbox = false;
        int q = 0, b = 0, l = 0; QObject::connect(&h, &Hold::quick, [&] { ++q; }); QObject::connect(&h, &Hold::began, [&] { ++b; }); QObject::connect(&h, &Hold::held, [&] { ++l; });
        bool down = false; unsigned char r[64] = {1, 0, 9};
        auto wait = [&](int t) { QElapsedTimer e; e.start(); while (e.elapsed() < t) { if (write(s[1], r, 64) < 0) {} app.processEvents(); QThread::msleep(4); } };
        wait(150); for (int t : ms) { down = !down; r[13] = down ? 2 : 0; wait(t); } r[13] = 0; wait(300);
        const bool ok = q == quick && b == began && l == held; bad += !ok;
        std::printf("%s  %-34s quick %d, long begins %d, long done %d\n", ok ? "ok   " : "WRONG", name, q, b, l); std::fflush(stdout); close(s[1]);
    };
    run("three quick presses", {70, 90, 70, 90, 70, 90}, 1, 0, 0);
    run("three very quick presses", {20, 25, 20, 25, 20, 25}, 1, 0, 0);
    run("two presses", {70, 90, 70, 600}, 0, 0, 0);
    run("three slow presses", {100, 500, 100, 500, 100, 500}, 0, 0, 0);
    run("a long hold", {1300, 100}, 0, 1, 1);
    run("let go early", {700, 100}, 0, 1, 0);
    run("the third press held on", {70, 90, 70, 90, 1500, 100}, 1, 0, 0);
    run("six quick presses", {60, 80, 60, 80, 60, 80, 60, 80, 60, 80, 60, 80}, 1, 0, 0);
    run("again two seconds later", {60, 80, 60, 80, 60, 2000, 60, 80, 60, 80, 60, 80}, 2, 0, 0);
    return bad;
}
