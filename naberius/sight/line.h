// The line between a screen that is seen and the one who looks: the same as in tools/legion_sight.py, for eye.cpp and glass.cpp.
#pragma once
#include <algorithm>
#include <arpa/inet.h>
#include <cerrno>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <ctime>
#include <deque>
#include <fcntl.h>
#include <fstream>
#include <glib.h>
#include <map>
#include <mutex>
#include <netinet/in.h>
#include <netinet/tcp.h>
#include <poll.h>
#include <string>
#include <sys/eventfd.h>
#include <sys/random.h>
#include <sys/resource.h>
#include <sys/socket.h>
#include <unistd.h>
#include <vector>

enum Kind : uint8_t { Shape = 1, Picture, Sound, Word, Echo, Pad = 16, Point, Roll, Ping, Key, Text, Seen, Wish, Bye };
constexpr int SILENT = 1250;                                                    // ms without a word while something is held: it's let go of until the line is back
constexpr int QUIET = 5000;                                                     // ms without a word from the other end: the line is dead
using Bytes = std::string;
using Flat = std::map<std::string, std::string>;

inline int64_t now_us() { timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec * 1000000LL + t.tv_nsec / 1000; }
inline int64_t now_ms() { return now_us() / 1000; }
inline size_t most(uint8_t kind) {
    switch (kind) { case Picture: return 8 << 20; case Echo: case Ping: case Seen: return 8; case Pad: return 14; case Point: case Roll: return 240; case Key: return 3; case Wish: return 1024; case Bye: return 0; default: return 4096; }
}
inline uint16_t get16(const char *p) { return uint16_t(uint8_t(p[0]) << 8 | uint8_t(p[1])); }
inline uint32_t get32(const char *p) { return uint32_t(get16(p)) << 16 | get16(p + 2); }
inline uint64_t get64(const char *p) { return uint64_t(get32(p)) << 32 | get32(p + 4); }
inline void put16(Bytes &b, unsigned v) { b += char(v >> 8); b += char(v); }
inline void put32(Bytes &b, uint32_t v) { put16(b, v >> 16); put16(b, v & 0xffff); }
inline void put64(Bytes &b, uint64_t v) { put32(b, uint32_t(v >> 32)); put32(b, uint32_t(v)); }

// ------------------------------------------------------------------ words
// One flat object of JSON: names with words, numbers, true and false. What is nested is left out. Anything odd: nothing at all.
inline bool flat(const std::string &s, Flat &out) {
    size_t i = 0; out.clear();
    auto gap = [&] { while (i < s.size() && s[i] && strchr(" \t\r\n", s[i])) ++i; };
    auto text = [&](std::string &w) {
        if (i >= s.size() || s[i++] != '"') return false;
        for (; i < s.size() && s[i] != '"'; ++i) {
            if (s[i] != '\\') { w += s[i]; continue; }
            if (++i >= s.size()) return false;
            switch (s[i]) {
            case 'n': w += '\n'; break; case 't': w += '\t'; break; case 'r': case 'b': case 'f': w += ' '; break;
            case 'u': {
                auto four = [&](size_t at) { if (at + 4 > s.size()) return -1L; long v = 0; for (size_t k = at; k < at + 4; ++k) { if (!isxdigit(uint8_t(s[k]))) return -1L; v = v * 16 + g_ascii_xdigit_value(s[k]); } return v; };
                long c = four(i + 1); if (c < 0) return false; i += 4;
                if (c >= 0xd800 && c < 0xdc00 && i + 2 < s.size() && s[i + 1] == '\\' && s[i + 2] == 'u') { const long d = four(i + 3); if (d >= 0xdc00 && d < 0xe000) { c = 0x10000 + ((c - 0xd800) << 10) + (d - 0xdc00); i += 6; } }
                char u[8] = {}; if (c && (c < 0xd800 || c > 0xdfff)) w.append(u, size_t(g_unichar_to_utf8(gunichar(c), u))); break; }
            default: w += s[i];
            }
        }
        return i++ < s.size();
    };
    gap(); if (i >= s.size() || s[i++] != '{') return false;
    for (gap(); i < s.size() && s[i] != '}';) {
        std::string name, value; if (!text(name)) return false;
        gap(); if (i >= s.size() || s[i++] != ':') return false;
        gap(); if (i >= s.size()) return false;
        bool keep = true;
        if (s[i] == '"') { if (!text(value)) return false; }
        else if (s[i] == '{' || s[i] == '[') {
            int deep = 0; bool in = false; keep = false;
            for (; i < s.size(); ++i) { const char c = s[i]; if (in) { if (c == '\\') ++i; else in = c != '"'; } else if (c == '"') in = true; else if (c == '{' || c == '[') ++deep; else if ((c == '}' || c == ']') && !--deep) { ++i; break; } }
            if (deep) return false;
        } else while (i < s.size() && s[i] && !strchr(",} \t\r\n", s[i])) value += s[i++];
        if (keep) out[name] = value;
        gap();
        if (i < s.size() && s[i] == ',') { ++i; gap(); if (i < s.size() && s[i] == '}') return false; } else if (i >= s.size() || s[i] != '}') return false;
    }
    return i < s.size();
}
inline std::string word(const Flat &f, const char *name) { const auto i = f.find(name); return i == f.end() ? std::string() : i->second; }
inline long number(const Flat &f, const char *name, long low, long high, long other) {
    const auto i = f.find(name); if (i == f.end() || i->second.empty()) return other;
    char *end; const double v = g_ascii_strtod(i->second.c_str(), &end); return *end || !(v >= -1e9 && v <= 1e9) ? other : std::min(high, std::max(low, long(v)));
}
inline std::string quoted(const std::string &s) {
    std::string out = "\"";
    for (const char c : s) if (c == '"' || c == '\\') (out += '\\') += c; else if (uint8_t(c) >= 32) out += c; else out += ' ';
    return out + '"';
}

// ------------------------------------------------------------------ whoever knows the key of this look
inline Bytes unhex(const std::string &s) { Bytes b; if (s.size() % 2) return b; for (size_t i = 0; i < s.size(); i += 2) { if (!isxdigit(uint8_t(s[i])) || !isxdigit(uint8_t(s[i + 1]))) return {}; b += char(g_ascii_xdigit_value(s[i]) << 4 | g_ascii_xdigit_value(s[i + 1])); } return b; }
inline std::string dice() { uint8_t r[16]; if (getrandom(r, sizeof r, 0) != sizeof r) abort(); std::string s; char h[3]; for (const uint8_t b : r) { snprintf(h, sizeof h, "%02x", b); s += h; } return s; }
inline bool hexes(const std::string &s, size_t n) { return s.size() == n && s.find_first_not_of("0123456789abcdef") == std::string::npos; }
inline std::string proof(const Bytes &key, const char *side, const std::string &id, const std::string &a, const std::string &b) {
    const std::string s = std::string(side) + "\n1\n" + id + "\n" + a + "\n" + b;
    char *h = g_compute_hmac_for_data(G_CHECKSUM_SHA256, reinterpret_cast<const guchar *>(key.data()), key.size(), reinterpret_cast<const guchar *>(s.data()), s.size());
    std::string out = h; g_free(h); return out;
}
inline bool same(const std::string &a, const std::string &b) { if (a.size() != b.size()) return false; unsigned d = 0; for (size_t i = 0; i < a.size(); ++i) d |= uint8_t(a[i] ^ b[i]); return !d; }

inline bool ready(int fd, short what, int64_t until) { pollfd p{fd, what, 0}; const int64_t left = until - now_ms(); return left > 0 && poll(&p, 1, int(left)) == 1 && !(p.revents & POLLNVAL); }
inline bool say(int fd, const std::string &s, int64_t until) {
    for (size_t at = 0; at < s.size();) { const ssize_t n = send(fd, s.data() + at, s.size() - at, MSG_NOSIGNAL | MSG_DONTWAIT); if (n > 0) at += size_t(n); else if (n < 0 && (errno == EAGAIN || errno == EINTR)) { if (!ready(fd, POLLOUT, until)) return false; } else return false; }
    return true;
}
inline bool one_line(int fd, std::string &s, int64_t until, size_t most = 300) {          // and not a byte behind it
    for (s.clear(); s.size() < most;) { char c; const ssize_t n = recv(fd, &c, 1, MSG_DONTWAIT); if (n == 1) { if (c == '\n') return true; s += c; } else if (n < 0 && (errno == EAGAIN || errno == EINTR)) { if (!ready(fd, POLLIN, until)) return false; } else return false; }
    return false;
}
// The one that is seen proves itself, after it has checked the one who looks.
inline bool greet(int fd, const std::string &id, const Bytes &key) {
    const int64_t until = now_ms() + 5000; const std::string a = dice(); std::string l;
    if (!say(fd, "LEGION SIGHT 1 " + id + " " + a + "\n", until) || !one_line(fd, l, until) || l.size() != 97 || l[32] != ' ') return false;
    const std::string b = l.substr(0, 32);
    return hexes(b, 32) && same(l.substr(33), proof(key, "viewer", id, a, b)) && say(fd, proof(key, "seen", id, a, b) + "\n", until);
}
inline bool welcome(int fd, const std::string &id, const Bytes &key) {
    const int64_t until = now_ms() + 5000; const std::string b = dice(), first = "LEGION SIGHT 1 " + id + " "; std::string l;
    if (!one_line(fd, l, until) || l.size() != first.size() + 32 || l.compare(0, first.size(), first)) return false;
    const std::string a = l.substr(first.size());
    return hexes(a, 32) && say(fd, b + " " + proof(key, "viewer", id, a, b) + "\n", until) && one_line(fd, l, until) && same(l, proof(key, "seen", id, a, b));
}

// ------------------------------------------------------------------ what it came to
// What one look came to, for the log: numbers only, the words are made in tools/legion_sight.py. From any thread.
class Tally {
public:
    void asked(int w, int h, int fps, int kbps = 0) { const std::lock_guard l(lock); wish = std::to_string(w) + "x" + std::to_string(h) + ", " + std::to_string(fps) + " a second"; if (kbps) { char s[32]; snprintf(s, sizeof s, ", %.1f Mbit/s", kbps / 1000.); wish += s; } }
    void shape(const std::string &codec, int w, int h) { const std::lock_guard l(lock); const std::string now = codec + " " + std::to_string(w) + "x" + std::to_string(h); if (got.size() < 90 && (got.size() < now.size() || got.compare(got.size() - now.size(), now.size(), now))) got += (got.empty() ? "" : ", then ") + now; }
    void came(int64_t when, size_t size) { const std::lock_guard l(lock); const int64_t t = now_us(); if (!count++) first = t; bytes += int64_t(size); way.emplace_back(when, t); if (way.size() > 512) way.pop_front(); }
    void seen(int64_t when, int64_t limit) {                                    // each one counts once. What was left out before it never comes any more
        const std::lock_guard l(lock); while (!way.empty() && way.front().first < when) way.pop_front();
        if (way.empty() || way.front().first != when) return;
        const int64_t us = now_us() - way.front().second; way.pop_front(); ++shown; sum += us; most = std::max(most, us); late += us > limit * 1000;
    }
    void gave(long all, long out) { const std::lock_guard l(lock); from = all; left = out; }
    void sound(int frames) { const std::lock_guard l(lock); sounds += frames; }
    void heard(int frames) { const std::lock_guard l(lock); played += frames; }
    std::string json() {
        const std::lock_guard l(lock); const int64_t t = now_us(); char s[900];
        snprintf(s, sizeof s, "{\"tally\": {\"asked\": \"%s\", \"got\": \"%s\", \"s\": %.1f, \"on\": %.3f, \"came\": %ld, \"gave\": %ld, \"left\": %ld, \"seen\": %ld, \"late\": %ld, \"bytes\": %lld, \"first\": %.0f, \"avg\": %.1f, \"most\": %.1f, \"sound\": %.1f, \"heard\": %.1f}}",
                 wish.c_str(), got.c_str(), double(t - begun) / 1e6, first ? double(t - first) / 1e6 : 0., count, from, left, shown, late, static_cast<long long>(bytes), first ? double(first - begun) / 1e3 : 0., shown ? double(sum) / 1e3 / double(shown) : 0., double(most) / 1e3, double(sounds) / 48000., double(played) / 48000.);
        return s;
    }
private:
    std::mutex lock; std::string wish, got; std::deque<std::pair<int64_t, int64_t>> way; const int64_t begun = now_us(); int64_t first = 0, bytes = 0, sum = 0, most = 0, sounds = 0, played = 0; long count = 0, from = 0, left = 0, shown = 0, late = 0;
};

// ------------------------------------------------------------------ records, both ways, without ever waiting for the other end
class Line {
public:
    int fd = -1, poke = eventfd(0, EFD_NONBLOCK | EFD_CLOEXEC);
    int64_t heard = now_ms();
    Line(uint8_t first, uint8_t last) : first(first), last(last) {}             // what the other end may say
    ~Line() { if (fd >= 0) close(fd); close(poke); }
    void begin(int s) { fd = s; fcntl(fd, F_SETFL, fcntl(fd, F_GETFL) | O_NONBLOCK); const int one = 1, low = 1 << 17; setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &one, sizeof one); setsockopt(fd, IPPROTO_TCP, TCP_NOTSENT_LOWAT, &low, sizeof low); heard = now_ms(); }
    // From any thread. It leaves as soon as there is room for it.
    void tell(uint8_t kind, const void *data = nullptr, size_t size = 0, uint8_t flags = 0, uint64_t time = 0) {
        Bytes b; b.reserve(16 + size); b += char(kind); b += char(flags); put16(b, 0); put32(b, uint32_t(size)); put64(b, time); if (size) b.append(static_cast<const char *>(data), size);
        { const std::lock_guard l(lock); if (waits > 64u << 20) return; waits += b.size(); out.push_back(std::move(b)); }
        const uint64_t n = 1; (void)!write(poke, &n, sizeof n);
    }
    void tell(uint8_t kind, const std::string &s) { tell(kind, s.data(), s.size()); }
    void tell(uint8_t kind, const char *s) { tell(kind, s, strlen(s)); }
    bool full() { const std::lock_guard l(lock); return !out.empty(); }
    bool push() {                                                               // false: the line is gone
        uint64_t n; (void)!read(poke, &n, sizeof n);
        const std::lock_guard l(lock);
        while (!out.empty()) {
            const ssize_t w = send(fd, out.front().data() + at, out.front().size() - at, MSG_NOSIGNAL | MSG_DONTWAIT);
            if (w < 0) return errno == EAGAIN || errno == EINTR;
            at += size_t(w); waits -= size_t(w); if (at == out.front().size()) { out.pop_front(); at = 0; }
        }
        return true;
    }
    // Everything that has come in, one record after the other. False: the line is gone, or something came that may not.
    template <class F> bool pull(F each) {
        char block[1 << 16];
        for (int round = 0; round < 64; ++round) {
            const ssize_t n = recv(fd, block, sizeof block, MSG_DONTWAIT);
            if (n == 0) return false;
            if (n < 0) { if (errno == EAGAIN || errno == EINTR) break; return false; }
            in.append(block, size_t(n)); heard = now_ms();
            size_t from = 0;
            while (in.size() - from >= 16) {
                const char *p = in.data() + from; const uint8_t kind = uint8_t(p[0]); const size_t size = get32(p + 4); const bool known = kind >= first && kind <= last;
                if (size > most(kind) || (!known && ((kind >= Shape && kind <= Echo) || (kind >= Pad && kind <= Bye)))) return false;
                if (in.size() - from < 16 + size) break;
                if (known) each(kind, uint8_t(p[1]), get64(p + 8), p + 16, size);
                from += 16 + size;
            }
            if (from) in.erase(0, from);
        }
        return true;
    }
private:
    const uint8_t first, last; std::mutex lock; std::deque<Bytes> out; size_t at = 0, waits = 0; Bytes in;
};

// A crash must not leave a picture of a screen, or the key, in a file: systemd keeps no memory of a program with this limit.
inline void leave_nothing() { const rlimit none{0, 0}; setrlimit(RLIMIT_CORE, &none); }
// Whether a Claude stands anywhere above this program. He has no business with anybody's screen.
inline bool below_claude() {
    for (const char *n : {"CLAUDECODE", "CLAUDE_CODE_ENTRYPOINT", "CLAUDE_CODE_SSE_PORT", "NABERIUS_ERRAND"}) if (getenv(n)) return true;
    for (int pid = getppid(), n = 0; pid > 1 && n < 60; ++n) {
        std::string cmd, stat;
        { std::ifstream f("/proc/" + std::to_string(pid) + "/cmdline", std::ios::binary); cmd.assign(std::istreambuf_iterator<char>(f), {}); }
        { std::ifstream f("/proc/" + std::to_string(pid) + "/stat"); std::getline(f, stat, '\0'); }
        size_t from = 0;
        for (int w = 0; w < 3 && from < cmd.size(); ++w) {                      // node /usr/lib/.../claude-code/cli.js is one, too
            const std::string a = cmd.c_str() + from; from += a.size() + 1;
            for (size_t i = 0; (i = a.find("claude", i)) != std::string::npos; ++i) { const std::string rest = a.substr(i + 6); if ((i == 0 || a[i - 1] == '/') && (rest.empty() || rest[0] == '/' || rest.rfind("-code", 0) == 0)) return true; }
        }
        const size_t e = stat.rfind(')'); if (e == std::string::npos || sscanf(stat.c_str() + e + 1, " %*c %d", &pid) != 1) break;
    }
    return false;
}
