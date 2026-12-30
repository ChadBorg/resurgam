// legion-glass: the window through which this Go sees the owner's Thor, and touches it.
//
// Started by "legion sight thor" (tools/legion_sight.py). It opens a port on this Go's Tailscale address, only while it waits, and
// lets in the one who proves that the PC introduced it, before a single picture is decoded. What comes in are pictures, sound and
// words; what goes out are fingers, letters and buttons. It keeps nothing. Until the first picture there is his cave, and a tear in it
// that opens onto the other screen. When the line gets thin, the tear begins to close; when it ends, it is shut.
#include "font.h"
#include "line.h"
#include <SDL3/SDL.h>
#include <SDL3/SDL_main.h>
#include <algorithm>
#include <atomic>
#include <cmath>
#include <gst/app/gstappsink.h>
#include <gst/app/gstappsrc.h>
#include <gst/video/video.h>
#include <linux/input-event-codes.h>
#include <opus.h>
#include <thread>

static const bool loud = getenv("NABERIUS_LOUD");
#define TALK(...) do { if (loud) { fprintf(stderr, __VA_ARGS__); fputc('\n', stderr); } } while (0)
static const char *const LEAVING = "Hold both menu buttons, or Esc, to leave";
static uint32_t wake;                                                           // something new to be seen
static void nudge() { SDL_Event e{}; e.type = wake; SDL_PushEvent(&e); }

// ------------------------------------------------------------------ from the line to a picture
class Decoder {
public:
    ~Decoder() { stop(); }
    static std::string can() {                                                  // what the graphics chip decodes by itself; H.264 always works
        std::string s;
        for (const auto &[c, f] : {std::pair{"hevc", "vah265dec"}, {"h264", "vah264dec"}, {"av1", "vaav1dec"}}) if (GstElementFactory *e = gst_element_factory_find(f)) { gst_object_unref(e); s += (s.empty() ? "\"" : ", \"") + std::string(c) + "\""; }
        return s.find("h264") == std::string::npos ? "\"h264\"" : s;
    }
    bool start(const std::string &codec) {
        stop();
        const std::string caps = codec == "av1" ? "video/x-av1,stream-format=obu-stream,alignment=tu" : std::string(codec == "hevc" ? "video/x-h265" : "video/x-h264") + ",stream-format=byte-stream,alignment=au";
        const std::string parse = codec == "av1" ? "av1parse" : codec == "hevc" ? "h265parse" : "h264parse", chip = codec == "av1" ? "vaav1dec" : codec == "hevc" ? "vah265dec" : "vah264dec";
        GstElementFactory *f = gst_element_factory_find(chip.c_str()); if (f) gst_object_unref(f);
        GError *e = nullptr;
        pipe = gst_parse_launch(("appsrc name=in is-live=true format=time max-buffers=16 max-bytes=0 leaky-type=none caps=\"" + caps + "\" ! " + parse + " ! " + (f ? chip + " ! vapostproc" : codec == "h264" ? "openh264dec ! videoconvert" : "decodebin ! videoconvert") + " ! video/x-raw,format=NV12 ! appsink name=out async=false sync=false max-buffers=1 drop=true").c_str(), &e);
        if (e) { TALK("no decoder: %s", e->message); g_error_free(e); stop(); return false; }
        in = gst_bin_get_by_name(GST_BIN(pipe), "in"); out = gst_bin_get_by_name(GST_BIN(pipe), "out");
        GstAppSinkCallbacks c{}; c.new_sample = [](GstAppSink *s, gpointer me) { return static_cast<Decoder *>(me)->made(s); }; gst_app_sink_set_callbacks(GST_APP_SINK(out), &c, this, nullptr);
        GstBus *bus = gst_element_get_bus(pipe);
        gst_bus_set_sync_handler(bus, [](GstBus *, GstMessage *m, gpointer me) {
            if (GST_MESSAGE_TYPE(m) == GST_MESSAGE_ERROR) { GError *e = nullptr; gst_message_parse_error(m, &e, nullptr); TALK("decoder: %s", e->message); g_error_free(e); static_cast<Decoder *>(me)->bad = true; }
            return GST_BUS_PASS; }, this, nullptr);
        gst_object_unref(bus); bad = false; begun = false;
        return gst_element_set_state(pipe, GST_STATE_PLAYING) != GST_STATE_CHANGE_FAILURE;
    }
    void stop() { if (!pipe) return; gst_element_set_state(pipe, GST_STATE_NULL); if (in) gst_object_unref(in); if (out) gst_object_unref(out); gst_object_unref(pipe); pipe = in = out = nullptr; }
    // Nothing before the first key picture. False: a key picture is needed.
    bool give(const char *p, size_t n, bool key, uint64_t when) {
        if (!pipe || (!begun && !key)) return false;
        begun = true; GstBuffer *b = gst_buffer_new_allocate(nullptr, n, nullptr); gst_buffer_fill(b, 0, p, n); GST_BUFFER_PTS(b) = GstClockTime(when) * 1000; if (!key) GST_BUFFER_FLAG_SET(b, GST_BUFFER_FLAG_DELTA_UNIT);
        gst_app_src_push_buffer(GST_APP_SRC(in), b); return true;
    }
    GstSample *newest() { const std::lock_guard l(lock); GstSample *s = last; last = nullptr; return s; }
    std::atomic<bool> bad{false};
private:
    GstFlowReturn made(GstAppSink *s) { GstSample *a = gst_app_sink_pull_sample(s); if (!a) return GST_FLOW_EOS; { const std::lock_guard l(lock); if (last) gst_sample_unref(last); last = a; } nudge(); return GST_FLOW_OK; }
    GstElement *pipe = nullptr, *in = nullptr, *out = nullptr; std::mutex lock; GstSample *last = nullptr; bool begun = false;
};

class Speaker {
public:
    ~Speaker() { if (out) SDL_DestroyAudioStream(out); if (opus) opus_decoder_destroy(opus); }
    int play(const char *p, size_t n) {                                         // how much of it goes to the ear, in 1/48000 s
        if (!out) { int e; const SDL_AudioSpec s{SDL_AUDIO_S16, 2, 48000}; opus = opus_decoder_create(48000, 2, &e); SDL_SetHint(SDL_HINT_AUDIO_DEVICE_SAMPLE_FRAMES, "480"); out = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &s, nullptr, nullptr); if (!out || !opus) return 0; }
        int16_t pcm[5760 * 2]; const int got = opus_decode(opus, reinterpret_cast<const uint8_t *>(p), opus_int32(n), pcm, 5760, 0); if (got <= 0) return 0;
        const int waiting = SDL_GetAudioStreamQueued(out) / 4;                  // more than it needs lies there: it would only get later and later
        const bool much = waiting > 48 * 120; if (much) SDL_ClearAudioStream(out);
        SDL_PutAudioStreamData(out, pcm, got * 4);
        if (!running && waiting + got > 48 * 30) { running = true; SDL_ResumeAudioStreamDevice(out); }
        return got - (much ? waiting : 0);
    }
private:
    OpusDecoder *opus = nullptr; SDL_AudioStream *out = nullptr; bool running = false;
};

// ------------------------------------------------------------------ the line, in a thread of its own
struct Shown { std::string codec, where; int w = 0, h = 0, turn = 0; bool pad = false, touch = false, mouse = false, keys = false, text = false, any = false; };
class Ear {
public:
    explicit Ear(const std::string &at) : at(at) {}
    ~Ear() { quit = true; poke(); if (t.joinable()) t.join(); if (door >= 0) close(door); close(bell); }
    Line line{Shape, Echo}; Decoder eyes; Speaker sound; Tally sum;
    std::atomic<bool> on{false}, over{false}, left{false}; std::atomic<int64_t> heard{0};       // on: the other end is there. over: it was, and is gone. left: it said goodbye
    int open() {                                                                // only on that one address, only for one, only for as long as it waits
        door = socket(AF_INET, SOCK_STREAM | SOCK_CLOEXEC | SOCK_NONBLOCK, 0); sockaddr_in a{}; a.sin_family = AF_INET; socklen_t n = sizeof a;
        if (door < 0 || inet_pton(AF_INET, at.c_str(), &a.sin_addr) != 1 || a.sin_addr.s_addr == INADDR_ANY || bind(door, reinterpret_cast<sockaddr *>(&a), sizeof a) || listen(door, 2) || getsockname(door, reinterpret_cast<sockaddr *>(&a), &n)) return 0;
        return ntohs(a.sin_port);
    }
    void wait_for(const std::string &i, const Bytes &k) { id = i; key = k; t = std::thread([this] { run(); }); }
    Shown shape() { const std::lock_guard l(lock); return shown; }
    std::pair<std::string, std::string> word_() { const std::lock_guard l(lock); return {state, words}; }
private:
    void poke() { const uint64_t n = 1; (void)!write(bell, &n, sizeof n); }
    void run() {
        const int64_t until = now_ms() + 75000; int fd = -1;
        for (int strangers = 0; !quit && fd < 0 && strangers < 5 && now_ms() < until;) {
            if (!ready(door, POLLIN, now_ms() + 200)) continue;
            const int c = accept4(door, nullptr, nullptr, SOCK_CLOEXEC); if (c < 0) continue;
            if (welcome(c, id, key)) fd = c; else { close(c); ++strangers; TALK("a stranger"); }
        }
        close(door); door = -1; std::fill(key.begin(), key.end(), 0);
        if (fd < 0) { over = true; nudge(); return; }
        line.begin(fd); on = true; heard = now_ms(); nudge();
        for (int64_t pinged = 0; !quit;) {
            pollfd p[] = {{fd, short(POLLIN | (line.full() ? POLLOUT : 0)), 0}, {line.poke, POLLIN, 0}, {bell, POLLIN, 0}}; poll(p, 3, 100);
            if (now_ms() - pinged > 500) { pinged = now_ms(); Bytes b; put64(b, uint64_t(now_us())); line.tell(Ping, b); }
            if (!line.push()) break;
            if (p[0].revents && !line.pull([&](uint8_t kind, uint8_t flags, uint64_t when, const char *b, size_t n) { come(kind, flags, when, b, n); })) break;
            heard = line.heard; if (now_ms() - line.heard > QUIET) break;
            if (eyes.bad) { if (++broken > 3 || !eyes.start(shape().codec)) break; line.tell(Wish, "{\"key\": true}"); }
        }
        if (quit) { line.tell(Bye); for (const int64_t e = now_ms() + 200; line.full() && now_ms() < e && line.push();) usleep(3000); }
        puts(sum.json().c_str()); over = true; nudge();
    }
    void come(uint8_t kind, uint8_t flags, uint64_t when, const char *b, size_t n) {
        if (kind == Shape) {
            Flat f; const std::string s(b, n); if (!flat(s, f)) return;
            Shown x; x.codec = word(f, "codec"); x.where = word(f, "where"); x.w = int(number(f, "w", 16, 4096, 0)); x.h = int(number(f, "h", 16, 4096, 0)); x.turn = int(number(f, "turn", 0, 270, 0)) / 90 * 90;
            const size_t at = s.find("\"steer\""), a = at == std::string::npos ? at : s.find('[', at), z = a == std::string::npos ? a : s.find(']', a); const std::string can = z == std::string::npos ? "" : s.substr(a, z - a);
            auto has = [&](const char *w) { return can.find(std::string("\"") + w + "\"") != std::string::npos; }; x.pad = has("pad"); x.touch = has("touch"); x.mouse = has("mouse"); x.keys = has("keys"); x.text = has("text"); x.any = can.find('"') != std::string::npos;
            if (x.codec != "h264" && x.codec != "hevc" && x.codec != "av1") return;
            const bool other = x.codec != shape().codec; { const std::lock_guard l(lock); shown = x; } sum.shape(x.codec, x.w, x.h); if (other && !eyes.start(x.codec)) eyes.bad = true;
            nudge();
        } else if (kind == Picture) { sum.came(int64_t(when), n); if (!eyes.give(b, n, flags & 1, when) && now_ms() - begged > 300) { begged = now_ms(); line.tell(Wish, "{\"key\": true}"); } }
        else if (kind == Sound) { sum.sound(480); sum.heard(sound.play(b, n)); }
        else if (kind == Word) { Flat f; if (!flat(std::string(b, n), f)) return; const std::string s = word(f, "state"); { const std::lock_guard l(lock); state = s; words = word(f, "words"); } if (s == "bye") left = true; nudge(); }
    }
    const std::string at; std::string id; Bytes key; int door = -1, bell = eventfd(0, EFD_NONBLOCK | EFD_CLOEXEC), broken = 0; std::thread t; std::atomic<bool> quit{false}; std::mutex lock; Shown shown; std::string state, words; int64_t begged = 0;
};

// ------------------------------------------------------------------ what one sees
class Look {
public:
    SDL_Window *win = nullptr; SDL_Renderer *r = nullptr;
    bool open(const std::string &title) {
        if (!SDL_CreateWindowAndRenderer(title.c_str(), 1280, 720, SDL_WINDOW_FULLSCREEN | SDL_WINDOW_HIGH_PIXEL_DENSITY, &win, &r)) { TALK("%s", SDL_GetError()); return false; }
        SDL_SetRenderVSync(r, 1); SDL_HideCursor(); born = now_ms(); return true;
    }
    ~Look() { if (picture) SDL_DestroyTexture(picture); if (r) SDL_DestroyRenderer(r); if (win) SDL_DestroyWindow(win); }
    std::string words, small, yes, no; bool open_ = false, thin = false, dark = false; int64_t bar = 0; float px = -1, py = -1;      // px, py: where the stick points
    bool have() const { return picture; }
    bool take(GstSample *s) {
        GstVideoInfo i; GstVideoFrame f; bool ok = false;
        if (gst_video_info_from_caps(&i, gst_sample_get_caps(s)) && gst_video_frame_map(&f, &i, gst_sample_get_buffer(s), GST_MAP_READ)) {
            const int w = GST_VIDEO_FRAME_WIDTH(&f), h = GST_VIDEO_FRAME_HEIGHT(&f);
            if (!picture || w != tw || h != th) {
                if (picture) SDL_DestroyTexture(picture);
                const SDL_PropertiesID p = SDL_CreateProperties(); SDL_SetNumberProperty(p, SDL_PROP_TEXTURE_CREATE_FORMAT_NUMBER, SDL_PIXELFORMAT_NV12); SDL_SetNumberProperty(p, SDL_PROP_TEXTURE_CREATE_ACCESS_NUMBER, SDL_TEXTUREACCESS_STREAMING); SDL_SetNumberProperty(p, SDL_PROP_TEXTURE_CREATE_WIDTH_NUMBER, w); SDL_SetNumberProperty(p, SDL_PROP_TEXTURE_CREATE_HEIGHT_NUMBER, h); SDL_SetNumberProperty(p, SDL_PROP_TEXTURE_CREATE_COLORSPACE_NUMBER, SDL_COLORSPACE_BT709_LIMITED);
                picture = SDL_CreateTextureWithProperties(r, p); SDL_DestroyProperties(p); tw = w; th = h; if (picture) SDL_SetTextureScaleMode(picture, SDL_SCALEMODE_LINEAR);
            }
            ok = picture && SDL_UpdateNVTexture(picture, nullptr, static_cast<const uint8_t *>(GST_VIDEO_FRAME_PLANE_DATA(&f, 0)), GST_VIDEO_FRAME_PLANE_STRIDE(&f, 0), static_cast<const uint8_t *>(GST_VIDEO_FRAME_PLANE_DATA(&f, 1)), GST_VIDEO_FRAME_PLANE_STRIDE(&f, 1));
            gst_video_frame_unmap(&f);
        }
        return ok;
    }
    void size() { SDL_GetRenderOutputSize(r, &W, &H); b = std::max(2, H / 120); }
    // From a place in the window (0 to 1) to one in the picture. False: beside it.
    bool inside(float x, float y, int turn, uint16_t &ox, uint16_t &oy) const {
        const SDL_FRect d = frame(turn); if (d.w <= 0) return false;
        float u = (x * float(W) - d.x) / d.w, v = (y * float(H) - d.y) / d.h; const bool in = u >= 0 && u <= 1 && v >= 0 && v <= 1; u = std::clamp(u, 0.f, 1.f); v = std::clamp(v, 0.f, 1.f);
        const float a = turn == 90 ? v : turn == 180 ? 1 - u : turn == 270 ? 1 - v : u, c = turn == 90 ? 1 - u : turn == 180 ? 1 - v : turn == 270 ? u : v;
        ox = uint16_t(a * 65535 + .5f); oy = uint16_t(c * 65535 + .5f); return in;
    }
    bool on_bar(float x, float y) const { return now_ms() < bar && y * float(H) < 14.f * float(b) && std::fabs(x - .5f) * float(W) < 30.f * float(b); }
    // Draws all of it. True: something moves by itself, so draw again at once.
    bool draw(int turn) {
        size(); const int64_t t = now_ms(); const float step = float(t - drew) / 420.f; drew = t;
        const float goal = open_ && picture ? (thin ? .55f : 1.f) : 0.f; wide = wide < goal ? std::min(goal, wide + step) : std::max(goal, wide - step);
        fill(0, 0, float(W), float(H), 0xff09070b);
        if (picture && wide > 0) {
            const uint8_t l = thin || dark ? 110 : 255; SDL_SetTextureColorMod(picture, l, l, l); const SDL_FRect d = frame(turn); SDL_FRect q = d;
            if (turn == 90 || turn == 270) { q.w = d.h; q.h = d.w; q.x = d.x + (d.w - q.w) / 2; q.y = d.y + (d.h - q.h) / 2; }
            SDL_RenderTextureRotated(r, picture, nullptr, &q, turn, nullptr, SDL_FLIP_NONE);
        }
        if (wide < 1) tear(t);
        const float low = float(H) * .74f; const float end = words.empty() ? low : say(words, float(W) / 2, low, b * 2 / 3 + 1, 0xfff0e6d6, wide > 0, yes.empty() ? 2 : 1);
        if (!small.empty()) say(small, float(W) / 2, std::max(low + 13.f * float(b), end + 3.f * float(b)), std::max(2, b / 2), 0xff9a8c88, wide > 0);
        for (int i = 0; i < 2 && !yes.empty(); ++i) { const SDL_FRect q = plate(i); fill(q.x, q.y, q.w, q.h, i ? 0xff241a20 : 0xff8e1e2a); say(i ? no : yes, q.x + q.w / 2, q.y + 3.7f * float(b), b * 2 / 3 + 1, 0xfff0e6d6, false); }
        if (t < bar) { const float w = 60.f * float(b); fill((float(W) - w) / 2, 0, w, 13.f * float(b), 0xe609070b); fill((float(W) - w) / 2, 13.f * float(b), w, float(b), 0xff8e1e2a); say("Leave", float(W) / 2, 3.f * float(b), b, 0xffd03b2f, false); }
        if (px >= 0 && wide >= 1) for (int y = 0; y < 7; ++y) for (int x = 0; x < 11; ++x) if (const uint32_t c = ink(EYE[y][x])) { const int s = std::max(2, b / 2); fill(px * float(W) + float((x - 5) * s), py * float(H) + float((y - 3) * s), float(s), float(s), c); }
        SDL_RenderPresent(r);
        return wide != goal || wide == 0 || t < bar;
    }
    float opened() const { return wide; }
    // The two answers to a question, side by side at the bottom. 1 yes, 0 no, -1 beside them.
    int answer(float x, float y) const { for (int i = 0; i < 2; ++i) { const SDL_FRect q = plate(i); const SDL_FPoint p{x * float(W), y * float(H)}; if (SDL_PointInRectFloat(&p, &q)) return 1 - i; } return -1; }
private:
    SDL_FRect plate(int i) const { const float w = 62.f * float(b), g = 5.f * float(b); return {float(W) / 2 + (i ? g / 2 : -g / 2 - w), float(H) - 16.f * float(b), w, 12.f * float(b)}; }
    SDL_FRect frame(int turn) const {
        const float pw = float(turn % 180 ? th : tw), ph = float(turn % 180 ? tw : th); if (pw <= 0 || ph <= 0) return {};
        const float z = std::min(float(W) / pw, float(H) / ph); return {(float(W) - pw * z) / 2, (float(H) - ph * z) / 2, pw * z, ph * z};
    }
    void fill(float x, float y, float w, float h, uint32_t c) { SDL_SetRenderDrawBlendMode(r, c >> 24 == 255 ? SDL_BLENDMODE_NONE : SDL_BLENDMODE_BLEND); SDL_SetRenderDrawColor(r, uint8_t(c >> 16), uint8_t(c >> 8), uint8_t(c), uint8_t(c >> 24)); const SDL_FRect f{x, y, w, h}; SDL_RenderFillRect(r, &f); }
    // The rock on both sides of the tear, in blocks, with blood along its edges. Shut, it is a slit that breathes.
    void tear(int64_t t) {
        const float e = 1 - (1 - wide) * (1 - wide), B = float(b); const int rows = H / b + 1; const float breath = .5f + .5f * std::sin(float(t - born) / 700.f);
        for (int y = 0; y < rows; ++y) {
            const float v = float(y) / float(rows) * 2 - 1, body = std::max(0.f, 1 - v * v), n = float((y * 7919 + y * y * 31) % 13) / 13.f;       // the same crack every time
            const float slit = std::fabs(v) < .5f ? (1 - std::fabs(v) * 2) * (1.2f + breath * 1.6f) * B : 0.f, half = std::floor((slit + e * (float(W) * .5f + 14 * B) * (e * .5f + body * (1 - e * .5f)) + (e > 0 ? n * 5 * B * body : 0)) / B) * B;
            const float mid = float(W) / 2 + std::floor((std::sin(float(y) * .9f) * 1.5f + (n - .5f) * 3) * (1 - e)) * B, l = mid - half, q = mid + half, top = float(y) * B;
            if (l > 0) fill(0, top, l, B, 0xff09070b);
            if (q < float(W)) fill(q, top, float(W) - q, B, 0xff09070b);
            if (half <= 0) continue;
            if (e == 0) { fill(l, top, q - l, B, breath > .55f && std::fabs(v) < .3f ? 0xffd03b2f : 0xff8e1e2a); continue; }
            fill(l - B, top, B * 2, B, y % 3 ? 0xff8e1e2a : 0xffd03b2f); fill(q - B, top, B * 2, B, y % 4 ? 0xff8e1e2a : 0xffd03b2f); fill(l - 2 * B, top, B, B, 0xff3a1016); fill(q + B, top, B, B, 0xff3a1016);
        }
    }
    // Says it in as many lines as it takes and returns where they end. More than `most_low` lines push the first ones up.
    float say(const std::string &s, float x, float y, int z, uint32_t c, bool ground, int most_low = 99) {
        std::vector<std::string> lines{""}; const size_t most = size_t(std::max(10, W * 9 / 10 / (6 * z)));
        for (size_t i = 0; i < s.size();) { size_t e = s.find(' ', i); if (e == std::string::npos) e = s.size(); const std::string w = s.substr(i, e - i); if (!lines.back().empty() && lines.back().size() + 1 + w.size() > most) lines.emplace_back(); lines.back() += (lines.back().empty() ? "" : " ") + w; i = e + 1; }
        const float Z = float(z); y -= 12 * Z * float(std::max(0, int(lines.size()) - most_low));
        for (const auto &l : lines) {
            const float w = float(l.size()) * 6 * Z; float at = std::floor(x - w / 2); if (ground) fill(at - 3 * Z, y - 2 * Z, w + 5 * Z, 12 * Z, 0xd009070b);
            for (const char ch : l) { const uint8_t k = uint8_t(ch); if (k >= 32 && k < 127) for (int j = 0; j < 7; ++j) for (int i = 0; i < 5; ++i) if (LETTERS[k - 32][j] >> (4 - i) & 1) fill(at + float(i) * Z, y + float(j + hangs(k)) * Z, Z, Z, c); at += 6 * Z; }
            y += 12 * Z;
        }
        return y;
    }
    SDL_Texture *picture = nullptr; int tw = 0, th = 0, W = 0, H = 0, b = 8; float wide = 0; int64_t born = 0, drew = 0;
};

// ------------------------------------------------------------------ hands
static int linux_key(SDL_Scancode s) {                                          // from the keyboard's own numbers to Linux'
    static const uint8_t t[] = {0, 0, 0, 0, 30, 48, 46, 32, 18, 33, 34, 35, 23, 36, 37, 38, 50, 49, 24, 25, 16, 19, 31, 20, 22, 47, 17, 45, 21, 44, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 28, 1, 14, 15, 57, 12, 13, 26, 27, 43, 43, 39, 40, 41, 51, 52, 53, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 87, 88, 99, 70, 119, 110, 102, 104, 111, 107, 109, 106, 105, 108, 103, 69, 98, 55, 74, 78, 96, 79, 80, 81, 75, 76, 77, 71, 72, 73, 82, 83, 86};
    if (s < SDL_arraysize(t)) return t[s];
    switch (s) { case SDL_SCANCODE_LCTRL: return 29; case SDL_SCANCODE_LSHIFT: return 42; case SDL_SCANCODE_LALT: return 56; case SDL_SCANCODE_LGUI: return 125; case SDL_SCANCODE_RCTRL: return 97; case SDL_SCANCODE_RSHIFT: return 54; case SDL_SCANCODE_RALT: return 100; case SDL_SCANCODE_RGUI: return 126; default: return 0; }
}
class Hands {
public:
    explicit Hands(Look &look) : look(look) {}
    Ear *ear = nullptr; bool leave = false;
    void take(const SDL_Event &e) {
        const Shown s = ear ? ear->shape() : Shown{}; const bool on = ear && ear->on && !ear->over; int W = 1, H = 1; SDL_GetWindowSize(look.win, &W, &H);
        switch (e.type) {
        case SDL_EVENT_QUIT: case SDL_EVENT_WINDOW_CLOSE_REQUESTED: leave = true; break;
        case SDL_EVENT_FINGER_DOWN: case SDL_EVENT_FINGER_MOTION: case SDL_EVENT_FINGER_UP: case SDL_EVENT_FINGER_CANCELED: {
            const bool down = e.type == SDL_EVENT_FINGER_DOWN; look.px = -1;
            if (down && look.on_bar(e.tfinger.x, e.tfinger.y)) { leave = true; break; }
            if (down && e.tfinger.y < .015f) look.bar = now_ms() + 4000;
            if (!on || !s.touch) break;
            int f = -1; for (int i = 0; i < 10; ++i) if (fingers[i] == e.tfinger.fingerID) f = i;
            if (down && f < 0) for (int i = 0; i < 10 && f < 0; ++i) if (!fingers[i]) { fingers[i] = e.tfinger.fingerID; f = i; }
            if (f < 0) break;
            const bool up = e.type == SDL_EVENT_FINGER_UP || e.type == SDL_EVENT_FINGER_CANCELED; point(down ? 0 : up ? 2 : 1, f, e.tfinger.x, e.tfinger.y, s.turn); if (up) fingers[f] = 0; break; }
        case SDL_EVENT_MOUSE_MOTION:
            look.px = -1; SDL_ShowCursor(); if (e.motion.y < 3 && high >= 3 && high < float(H) / 3) look.bar = now_ms() + 3000;
            high = e.motion.y;
            if (on && s.mouse) point(8, 0, e.motion.x / float(W), e.motion.y / float(H), s.turn); else if (on && s.touch && held) point(1, 0, e.motion.x / float(W), e.motion.y / float(H), s.turn);
            break;
        case SDL_EVENT_MOUSE_BUTTON_DOWN: case SDL_EVENT_MOUSE_BUTTON_UP: {
            const bool down = e.type == SDL_EVENT_MOUSE_BUTTON_DOWN; const float x = e.button.x / float(W), y = e.button.y / float(H); if (down && look.on_bar(x, y)) { leave = true; break; }
            const int n = e.button.button == SDL_BUTTON_LEFT ? 0 : e.button.button == SDL_BUTTON_RIGHT ? 1 : e.button.button == SDL_BUTTON_MIDDLE ? 2 : 3; if (!on || n > 2) break;
            if (s.mouse) point(9 + n * 2 + !down, 0, x, y, s.turn); else if (n == 1 && down) press(158); else if (s.touch && !n && down != held) { held = down; point(down ? 0 : 2, 0, x, y, s.turn); } break; }
        case SDL_EVENT_MOUSE_WHEEL:
            if (on && s.mouse) { Bytes b; b += char(1); b += '\0'; put16(b, unsigned(int(e.wheel.x * 120))); put16(b, unsigned(int(e.wheel.y * 120))); ear->line.tell(Roll, b); } else if (on && s.touch && !held) stroke(e.wheel.y, s.turn); break;
        case SDL_EVENT_KEY_DOWN: case SDL_EVENT_KEY_UP: {
            const bool down = e.type == SDL_EVENT_KEY_DOWN; if (e.key.scancode == SDL_SCANCODE_ESCAPE) { if (down && !e.key.repeat) escape = now_ms(); if (!down) { if (on && escape && now_ms() - escape < 700) press(s.where == "top" ? 158 : 1); escape = 0; } break; }
            if (!on || e.key.repeat) break;
            if (s.where == "top" || !s.keys) { if (down && s.text) { const SDL_Scancode c = e.key.scancode; if (c == SDL_SCANCODE_RETURN || c == SDL_SCANCODE_KP_ENTER) ear->line.tell(Text, "\n"); else if (c == SDL_SCANCODE_BACKSPACE) ear->line.tell(Text, "\b"); } }      // the Thor takes words, not keys
            else if (const int k = linux_key(e.key.scancode)) key(k, down);
            break; }
        case SDL_EVENT_TEXT_INPUT: if (on && s.text && (s.where == "top" || !s.keys)) ear->line.tell(Text, std::string(e.text.text)); break;
        case SDL_EVENT_GAMEPAD_ADDED: SDL_OpenGamepad(e.gdevice.which); break;
        case SDL_EVENT_GAMEPAD_REMOVED: if (SDL_Gamepad *g = SDL_GetGamepadFromID(e.gdevice.which)) SDL_CloseGamepad(g); break;
        default: break;
        }
    }
    // Every few milliseconds: the controller, and what is held.
    void tick() {
        const int64_t t = now_ms(); const Shown s = ear ? ear->shape() : Shown{}; const bool on = ear && ear->on && !ear->over;
        uint32_t b = 0; int16_t a[4] = {}; uint8_t z[2] = {}; int n = 0; SDL_JoystickID *all = SDL_GetGamepads(&n);
        for (int i = 0; i < n; ++i) if (SDL_Gamepad *g = SDL_GetGamepadFromID(all[i])) {
            static const SDL_GamepadButton order[] = {SDL_GAMEPAD_BUTTON_SOUTH, SDL_GAMEPAD_BUTTON_EAST, SDL_GAMEPAD_BUTTON_WEST, SDL_GAMEPAD_BUTTON_NORTH, SDL_GAMEPAD_BUTTON_LEFT_SHOULDER, SDL_GAMEPAD_BUTTON_RIGHT_SHOULDER, SDL_GAMEPAD_BUTTON_BACK, SDL_GAMEPAD_BUTTON_START, SDL_GAMEPAD_BUTTON_GUIDE, SDL_GAMEPAD_BUTTON_LEFT_STICK, SDL_GAMEPAD_BUTTON_RIGHT_STICK, SDL_GAMEPAD_BUTTON_DPAD_UP, SDL_GAMEPAD_BUTTON_DPAD_DOWN, SDL_GAMEPAD_BUTTON_DPAD_LEFT, SDL_GAMEPAD_BUTTON_DPAD_RIGHT};
            for (size_t k = 0; k < SDL_arraysize(order); ++k) if (SDL_GetGamepadButton(g, order[k])) b |= 1u << k;
            const SDL_GamepadAxis ax[] = {SDL_GAMEPAD_AXIS_LEFTX, SDL_GAMEPAD_AXIS_LEFTY, SDL_GAMEPAD_AXIS_RIGHTX, SDL_GAMEPAD_AXIS_RIGHTY}; for (int k = 0; k < 4; ++k) if (const int16_t v = SDL_GetGamepadAxis(g, ax[k]); std::abs(v) > std::abs(a[k])) a[k] = v;
            z[0] = std::max(z[0], uint8_t(SDL_GetGamepadAxis(g, SDL_GAMEPAD_AXIS_LEFT_TRIGGER) >> 7)); z[1] = std::max(z[1], uint8_t(SDL_GetGamepadAxis(g, SDL_GAMEPAD_AXIS_RIGHT_TRIGGER) >> 7));
        }
        SDL_free(all); for (int i = 0; i < 2; ++i) if (z[i] >= ((was >> (15 + i) & 1) ? 80 : 120)) b |= 1u << (15 + i);         // LT and RT as if they were buttons, for steer. A finger that trembles there doesn't touch twice
        const bool both = (b >> 6 & 1) && (b >> 7 & 1); if (!both) menu = 0; else if (!menu) menu = t; if ((menu && t - menu > 700) || (escape && t - escape > 700)) leave = true;
        if (b) any = t;
        if (on && s.pad) { Bytes p; put32(p, b & (both ? 0x7f3fu : 0x7fffu)); for (const int16_t v : a) put16(p, uint16_t(v)); p += char(z[0]); p += char(z[1]); if (p != sent) { sent = p; ear->line.tell(Pad, p); } }
        else if (on && s.touch) steer(b, a, t, s.turn);
        was = b; before = t;
    }
    int64_t any = 0;
    void drop() { std::fill(std::begin(fingers), std::end(fingers), 0); held = thumb = false; sent.clear(); escape = 0; }
private:
    void point(int what, int finger, float x, float y, int turn) {
        uint16_t ox = 0, oy = 0;
        if (!look.inside(x, y, turn, ox, oy) && (what == 0 || what > 8)) { if (what == 0) fingers[finger] = 0; return; }              // a press beside the picture is none; a stroke may leave it
        Bytes b; b += char(what); b += char(finger); put16(b, ox); put16(b, oy); ear->line.tell(Point, b);
    }
    void key(int k, bool down) { Bytes b; put16(b, unsigned(k)); b += char(down); ear->line.tell(Key, b); }
    void press(int k) { key(k, true); key(k, false); }
    // The Thor takes no controller, so here it is always what it is as a mouse on the Thor's own page (Mouse.java): the right stick leads an eye over the screen, B or RT
    // is the finger that touches there and pulls, X or LT goes back, the left stick pulls the page, and with LB or RB held the eye is slow and exact. A touches, too. START home, Y shows what is open.
    void steer(uint32_t b, const int16_t *a, int64_t t, int turn) {
        const uint32_t down = b & ~was, touch = 1 | 2 | 1 << 16;
        const float dt = float(std::min<int64_t>(50, t - before)) / 1000.f, x = float(a[2]) / 32767.f, y = float(a[3]) / 32767.f, far = std::hypot(x, y), k = std::clamp((far - .13f) / .84f, 0.f, 1.f), way = k > 0 ? (.04f * k + .96f * std::pow(k, 2.6f)) * .9f * dt * (b & 0x30 ? .25f : 1.f) / far : 0;
        if (way > 0 || down & touch) { if (look.px < 0) look.px = look.py = .5f; int W = 16, H = 9; SDL_GetWindowSize(look.win, &W, &H); look.px = std::clamp(look.px + x * way, 0.f, .999f); look.py = std::clamp(look.py + y * way * float(W) / float(H), 0.f, .999f); if (thumb) point(1, 0, look.px, look.py, turn); }
        if (down & touch && !thumb) { thumb = true; point(0, 0, look.px, look.py, turn); } if (!(b & touch) && thumb) { thumb = false; point(2, 0, look.px, look.py, turn); }
        if (down & (4 | 1 << 15)) press(158);
        if (was >> 7 & 1 && !(b >> 7 & 1) && !(was >> 6 & 1)) press(172);
        if (down & 8) press(580);
        if (const float p = float(a[1]) / 32767.f; std::fabs(p) > .35f && !thumb && t - pulled > 260) { pulled = t; stroke(std::clamp(-p * 1.1f, -1.f, 1.f), turn); }
    }
    // One stroke of a finger, up or down, for the wheel and the left stick.
    void stroke(float y, int turn) { const float x = look.px >= 0 ? look.px : .5f, to = std::clamp(y, -1.f, 1.f) * .22f; for (int i = 0; i <= 6; ++i) point(i == 0 ? 0 : 1, 9, x, .5f + to * float(i - 3) / 3.f, turn); point(2, 9, x, .5f + to, turn); }
    Look &look; float high = 0; SDL_FingerID fingers[10] = {}; bool held = false, thumb = false; int64_t escape = 0, menu = 0, before = 0, pulled = 0; uint32_t was = 0; Bytes sent;
};

// Only the cave and the tear, with words, while something else fetches the picture: nab-box and Moonlight. Lines on standard input:
// {"words": ..}, {"over": ..} says it and closes after a while, end of input closes at once. Leaving it: number 3.
// {"ask": .., "yes": .., "no": ..} waits for one of the two and says {"yes": true} or {"yes": false}.
static int curtain(const Flat &job) {
    if (!SDL_Init(SDL_INIT_VIDEO | SDL_INIT_GAMEPAD)) return 1;
    wake = SDL_RegisterEvents(1); fcntl(0, F_SETFL, O_NONBLOCK); Look look; if (!look.open("Legion")) return 1;
    Hands hands(look); std::string in; int64_t until = 0, asked = 0; look.words = word(job, "curtain"); look.small = LEAVING;
    // What was still held down from before is no answer, so only what comes half a second later counts.
    auto answer = [&](const SDL_Event &e) {
        if (!asked || now_ms() - asked < 500) return false;
        int n = -1, w = 1, h = 1; SDL_GetWindowSize(look.win, &w, &h);
        if (e.type == SDL_EVENT_FINGER_DOWN) n = look.answer(e.tfinger.x, e.tfinger.y); else if (e.type == SDL_EVENT_MOUSE_BUTTON_DOWN) n = look.answer(e.button.x / float(w), e.button.y / float(h));
        else if (e.type == SDL_EVENT_KEY_DOWN && !e.key.repeat) n = e.key.scancode == SDL_SCANCODE_RETURN || e.key.scancode == SDL_SCANCODE_KP_ENTER ? 1 : e.key.scancode == SDL_SCANCODE_ESCAPE ? 0 : -1;
        else if (e.type == SDL_EVENT_GAMEPAD_BUTTON_DOWN) n = e.gbutton.button == SDL_GAMEPAD_BUTTON_SOUTH ? 1 : e.gbutton.button == SDL_GAMEPAD_BUTTON_EAST ? 0 : -1;
        if (n < 0) return false;
        asked = 0; look.yes = look.no = ""; look.words = ""; look.small = LEAVING; printf("{\"yes\": %s}\n", n ? "true" : "false"); return true;
    };
    while (!hands.leave && !(until && now_ms() > until)) {
        SDL_Event e; for (bool got = SDL_WaitEventTimeout(&e, 1); got; got = SDL_PollEvent(&e)) { if (answer(e)) continue; if (until && now_ms() > until - 6300 && (e.type == SDL_EVENT_FINGER_DOWN || e.type == SDL_EVENT_MOUSE_BUTTON_DOWN || e.type == SDL_EVENT_KEY_DOWN || e.type == SDL_EVENT_GAMEPAD_BUTTON_DOWN)) return 0; hands.take(e); }
        hands.tick(); char c[4096]; const ssize_t n = read(0, c, sizeof c); if (n == 0) return 0;
        if (n > 0) in.append(c, size_t(n));
        for (size_t nl; (nl = in.find('\n')) != std::string::npos; in.erase(0, nl + 1)) { Flat f; if (!flat(in.substr(0, nl), f)) continue; if (f.count("words")) look.words = word(f, "words"); if (f.count("ask")) { look.words = word(f, "ask"); look.yes = word(f, "yes"); look.no = word(f, "no"); look.small = ""; asked = now_ms(); } if (f.count("over")) { look.words = word(f, "over"); look.small = "Press any button"; until = now_ms() + 7000; } }
        look.draw(0);
    }
    return until ? 0 : 3;
}

int main(int argc, char **argv) {
    leave_nothing(); signal(SIGPIPE, SIG_IGN); setvbuf(stdout, nullptr, _IOLBF, 0);
    std::string s; for (char c; s.size() < 4096 && read(0, &c, 1) == 1 && c != '\n';) s += c;
    Flat job; if (!flat(s, job)) return 1;
    const std::string at = word(job, "listen"), see = word(job, "see");
    for (const auto &[k, v] : {std::pair{SDL_HINT_TOUCH_MOUSE_EVENTS, "0"}, {SDL_HINT_MOUSE_TOUCH_EVENTS, "0"}, {SDL_HINT_JOYSTICK_ALLOW_BACKGROUND_EVENTS, "0"}, {SDL_HINT_APP_NAME, "Legion"}, {SDL_HINT_APP_ID, "legion-glass"}, {SDL_HINT_VIDEO_ALLOW_SCREENSAVER, "0"}}) SDL_SetHint(k, v);
    if (job.count("curtain")) return curtain(job);                              // nothing is seen through this one
    if (below_claude()) { fputs("Only the owner can look at a screen, not Claude.\n", stderr); return 1; }
    gst_init(&argc, &argv); if (!SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO | SDL_INIT_GAMEPAD)) { TALK("%s", SDL_GetError()); if (!SDL_Init(SDL_INIT_VIDEO)) return 1; }
    wake = SDL_RegisterEvents(1); fcntl(0, F_SETFL, O_NONBLOCK);
    Look look; if (!look.open("Legion")) return 1;
    SDL_StartTextInput(look.win);
    Hands hands(look); std::unique_ptr<Ear> ear; std::string in; bool closing = false, touched = false; int tries = 0; int64_t until = 0, began = 0, hint = 0, seen = 0;
    // Opens the port and asks to be introduced. The one who started this has the PC do that, and tells the key.
    auto ask = [&] {
        hands.ear = nullptr; ear = std::make_unique<Ear>(at); hands.ear = ear.get(); hands.drop(); began = now_ms(); touched = false; const int port = ear->open(); if (!port) return false;
        const SDL_DisplayMode *m = SDL_GetCurrentDisplayMode(SDL_GetDisplayForWindow(look.win)); const int w = m ? int(float(m->w) * m->pixel_density) : 1920, h = m ? int(float(m->h) * m->pixel_density) : 1200;
        ear->sum.asked(std::clamp(w, 640, 3840), std::clamp(h, 480, 2400), 60); printf("{\"port\": %d, \"can\": {\"codecs\": [%s], \"w\": %d, \"h\": %d, \"fps\": 60}}\n", port, Decoder::can().c_str(), std::clamp(w, 640, 3840), std::clamp(h, 480, 2400)); return true;
    };
    auto shut = [&](const std::string &words) { look.words = words; look.small = ""; look.open_ = false; closing = true; until = now_ms() + (words.empty() ? 450 : 7000); };
    look.words = "Looking for " + see; look.small = LEAVING; if (!ask()) return 1;
    for (bool moving = true; !hands.leave && !(closing && now_ms() > until);) {
        SDL_Event e; bool got = SDL_WaitEventTimeout(&e, moving ? 1 : 4);
        while (got) { if (closing && now_ms() > until - 6300 && (e.type == SDL_EVENT_FINGER_DOWN || e.type == SDL_EVENT_MOUSE_BUTTON_DOWN || e.type == SDL_EVENT_KEY_DOWN || e.type == SDL_EVENT_GAMEPAD_BUTTON_DOWN)) hands.leave = true; hands.take(e); got = SDL_PollEvent(&e); }
        hands.tick();
        char c[4096]; const ssize_t n = read(0, c, sizeof c); if (n == 0) break; if (n > 0) in.append(c, size_t(n));
        for (size_t nl; (nl = in.find('\n')) != std::string::npos;) {           // from the one who started this
            Flat f; const bool ok = flat(in.substr(0, nl), f); std::fill(in.begin(), in.begin() + long(nl), 0); in.erase(0, nl + 1); if (!ok) continue;
            if (f.count("key")) { const Bytes k = unhex(word(f, "key")); if (hexes(word(f, "id"), 32) && k.size() == 32) ear->wait_for(word(f, "id"), k); }
            if (f.count("words") && !ear->on && !closing) look.words = word(f, "words");
            if (f.count("over") && !closing && (!ear->on || ear->over)) shut(word(f, "over"));
        }
        const int64_t t = now_ms(); const Shown shown = ear->shape(); bool fresh = false;
        if (GstSample *p = ear->eyes.newest()) { if (look.take(p)) { fresh = true; seen = t; Bytes b; put64(b, GST_BUFFER_PTS(gst_sample_get_buffer(p)) / 1000); if (!look.open_ && !closing) { look.open_ = true; hint = t; } gst_sample_unref(p); moving = look.draw(shown.turn); ear->sum.seen(int64_t(get64(b.data())), 50); ear->line.tell(Seen, b); } else gst_sample_unref(p); }
        if (!closing) {
            look.thin = ear->on && look.open_ && t - ear->heard > 900;
            const auto [state, words] = ear->word_(); look.dark = state == "locked" ? false : state == "hidden";
            if (look.open_) {
                if (look.thin) { look.words = "The line is thin. Holding on."; look.small = ""; }
                else if (!state.empty() && state != "ok" && state != "still" && state != "bye") { look.words = words; look.small = ""; }
                else if (t - hint < 5000) { look.words = ""; look.small = LEAVING; }
                else if (t - hint < 13000 && !shown.any) { look.words = ""; look.small = "You can look, but not touch: turn on Legion under Accessibility there."; }
                else look.words = look.small = "";
            }
            if (ear->over) {
                if (ear->left) shut(ear->word_().second.empty() ? "It was closed over there." : ear->word_().second);
                else if (ear->on && ++tries <= 3) { TALK("broken, once more"); look.open_ = false; look.words = "The line broke. Trying once more."; look.small = LEAVING; moving = true; if (!ask()) break; }       // the last picture is behind the rock, the tear is shut
                else shut(ear->on ? "The line broke." : "Nothing came. Try it again.");
            }
        }
        if (!fresh) { if (moving || t - seen > 100) { moving = look.draw(shown.turn); seen = moving ? 0 : t; } }
    }
    look.open_ = false; look.words = look.small = ""; hands.ear = nullptr; ear.reset();
    for (const int64_t e = now_ms() + 480; look.opened() > 0 && now_ms() < e;) look.draw(0);
    return 0;
}
