// legion-eye: shows this Go's screen to one of the owner's other devices, for as long as that one looks.
//
// Started by the Legion service (tools/legion_sight.py), which writes one line about the look to standard input: whom to call
// and the key that is good for this one time. It opens no port, writes no file and gives nothing out here: the picture goes to
// the one who proves that the PC introduced it, or nowhere. As long as it looks, the bat's open eye is on the screen; without
// the sign there is no picture. KDE's desktop gives its picture through its own screencast protocol (as it
// does to every program outside a sandbox), Game Mode through gamescope's own picture command. Never through PipeWire from gamescope: that ends
// Game Mode when the one who looks leaves (measured: at the 5th, 10th, 16th and 31st time).
#include "font.h"
#include "line.h"
#include "layer-shell.h"
#include "lock-overlay.h"
#include "output-order.h"
#include "screencast.h"
#include <algorithm>
#include <atomic>
#include <csignal>
#include <gio/gio.h>
#include <gst/allocators/gstdmabuf.h>
#include <gst/app/gstappsink.h>
#include <gst/app/gstappsrc.h>
#include <gst/video/video.h>
#include <linux/input.h>
#include <linux/uinput.h>
#include <opus.h>
#include <pipewire/pipewire.h>
#include <spa/param/audio/format-utils.h>
#include <spa/param/video/format-utils.h>
#include <sys/ioctl.h>
#include <sys/mman.h>
#include <sys/stat.h>
#include <sys/un.h>
#include <sys/wait.h>
#include <thread>
#include <utility>
#include <wayland-client.h>
#include <xcb/xcb.h>

static const bool loud = getenv("NABERIUS_LOUD");
static const int64_t launched = now_ms();
#define TALK(...) do { if (loud) { fprintf(stderr, "%6.2f  ", double(now_ms() - launched) / 1000); fprintf(stderr, __VA_ARGS__); fputc('\n', stderr); } } while (0)
static std::mutex faultLock; static std::string fault;                          // where it broke, for the log. The first one counts
static void broke(const std::string &where) { TALK("broken: %s", where.c_str()); const std::lock_guard l(faultLock); if (fault.empty()) fault = where; }
static std::atomic<const char *> ending{nullptr};                               // why it's over, once it is
static int bell = -1;                                                           // wakes the loop below
static void over(const char *why, const std::string &where = {}) { if (!where.empty()) broke(where); const char *none = nullptr; if (ending.compare_exchange_strong(none, why)) TALK("over: %s", why); const uint64_t n = 1; (void)!write(bell, &n, sizeof n); }

// ------------------------------------------------------------------ the picture on its way: made to fit, encoded, sent
class Film {
public:
    Film(Line &line, const Flat &job) : line(line), w0(int(number(job, "w", 320, 3840, 1920))), h0(int(number(job, "h", 240, 2400, 1200))), fps(int(number(job, "fps", 10, 120, 60))),
        stills(job.count("claude") ? int(std::min(number(job, "count", 1, 30, 1), 120 / number(job, "every", 1, 20, 1) + 1)) : 0), every(int(number(job, "every", 1, 20, 1)) * 1000) {
        if (stills) { codec = "png"; return; }
        const std::string codecs = word(job, "codecs");
        for (size_t at = 0; at < codecs.size() && codec.empty();) { const size_t e = std::min(codecs.find(' ', at), codecs.size()); const std::string c = codecs.substr(at, e - at); at = e + 1; if (c == "av1" && w0 * h0 > 1920 * 1200 && codecs != c) continue;           // the chip makes only 26 of those a second in 4K
            if (GstElementFactory *f = c == "hevc" || c == "h264" || c == "av1" ? gst_element_factory_find(maker(c)) : nullptr) { codec = c; gst_object_unref(f); } }
        if (codec.empty()) codec = "h264";
        sum.asked(w0, h0, fps, rate);
    }
    ~Film() { stop(); }
    std::string where = "desktop"; bool steers = false, sounds = false, modes = false; std::atomic<bool> playing{false};
    // On the desktop a game may run, too: the service knows it, and the one who looks gives it its controller
    void plays(bool on) { if (playing.exchange(on) != on && width) { shape(); key(); } }
    const std::string &codec_() const { return codec; }
    int pace() const { return stills ? 5 : std::min(fps, easy ? 30 : fps); }
    bool enough() { const std::lock_guard l(lock); return stills && count.made >= stills && (way.empty() || now_us() - way.front().second > 3000000); }          // and the other end has them
    // As large as the one who looks can use, in the screen's own shape.
    std::pair<int, int> fits(int sw, int sh) const { const double z = std::min({1., double(w0) / sw, double(h0) / sh}); return {std::max(64, int(sw * z + .5) & ~1), std::max(64, int(sh * z + .5) & ~1)}; }
    std::atomic<bool> easy{false}, rest{false};                                 // easy: the game on this Go comes first. rest: nobody looks right now

    bool start() {
        const std::string enc = std::string(maker(codec)) + " name=enc rate-control=vbr target-usage=6 " + (codec == "av1" ? "" : "b-frames=0 ref-frames=1 ") + "key-int-max=1024 bitrate=" + std::to_string(rate);
        const std::string shape = codec == "av1" ? "av1parse ! video/x-av1,stream-format=obu-stream,alignment=tu" : std::string(codec == "hevc" ? "h265parse" : "h264parse") + " config-interval=-1 ! video/x-" + (codec == "hevc" ? "h265" : "h264") + ",stream-format=byte-stream,alignment=au";
        GError *e = nullptr;
        if (stills) pipe = gst_parse_launch("appsrc name=in is-live=true format=time max-buffers=2 max-bytes=0 leaky-type=downstream ! vapostproc name=conv ! capsfilter name=size ! appsink name=mid async=false sync=false max-buffers=1 drop=true "
                                            "appsrc name=raw is-live=true format=time max-buffers=4 max-bytes=0 leaky-type=none ! videoconvert ! video/x-raw,format=RGB ! pngenc name=enc compression-level=3 ! appsink name=out async=false sync=false max-buffers=8", &e);
        else pipe = gst_parse_launch(("appsrc name=in is-live=true format=time max-buffers=2 max-bytes=0 leaky-type=downstream ! vapostproc name=conv ! capsfilter name=size ! appsink name=mid async=false sync=false max-buffers=1 drop=true "
                                 "appsrc name=raw is-live=true format=time max-buffers=4 max-bytes=0 leaky-type=none ! " + enc + " ! " + shape + " ! appsink name=out async=false sync=false max-buffers=8").c_str(), &e);
        if (e) { TALK("no pipeline: %s", e->message); g_error_free(e); return false; }
        auto get = [&](const char *n) { return gst_bin_get_by_name(GST_BIN(pipe), n); };
        in = get("in"); mid = get("mid"); raw = get("raw"); out = get("out"); size = get("size"); enc_ = get("enc"); conv = get("conv");
        GstAppSinkCallbacks a{}, b{};
        a.new_sample = [](GstAppSink *s, gpointer me) { return static_cast<Film *>(me)->fitted(s); }; b.new_sample = [](GstAppSink *s, gpointer me) { return static_cast<Film *>(me)->made(s); };
        gst_app_sink_set_callbacks(GST_APP_SINK(mid), &a, this, nullptr); gst_app_sink_set_callbacks(GST_APP_SINK(out), &b, this, nullptr);
        GstBus *bus = gst_element_get_bus(pipe);
        gst_bus_set_sync_handler(bus, [](GstBus *, GstMessage *m, gpointer) {
            if (GST_MESSAGE_TYPE(m) == GST_MESSAGE_ERROR) { GError *e = nullptr; gchar *more = nullptr; gst_message_parse_error(m, &e, &more); TALK("%s: %s (%s)", GST_OBJECT_NAME(m->src), e->message, more ? more : ""); over("broken", std::string("the picture's way through the chip, ") + GST_OBJECT_NAME(m->src) + ": " + e->message); g_error_free(e); g_free(more); }
            return GST_BUS_PASS; }, nullptr, nullptr);
        gst_object_unref(bus);
        return gst_element_set_state(pipe, GST_STATE_PLAYING) != GST_STATE_CHANGE_FAILURE;
    }
    void stop() {
        if (!pipe) return;
        gst_element_set_state(pipe, GST_STATE_NULL);
        if (last) gst_buffer_unref(last);
        for (GstElement *e : {in, mid, raw, out, size, enc_, conv}) if (e) gst_object_unref(e);
        gst_object_unref(pipe); pipe = nullptr; last = nullptr;
    }
    // What the graphics chip can take in as it lies there, for KDE's side to choose from.
    std::vector<uint64_t> layouts() {
        std::vector<uint64_t> all; GstPad *p = gst_element_get_static_pad(conv, "sink"); GstCaps *c = gst_pad_query_caps(p, nullptr);
        for (guint i = 0; i < gst_caps_get_size(c); ++i) {
            if (!gst_caps_features_contains(gst_caps_get_features(c, i), GST_CAPS_FEATURE_MEMORY_DMABUF)) continue;
            const GValue *v = gst_structure_get_value(gst_caps_get_structure(c, i), "drm-format"); if (!v) continue;
            auto one = [&](const GValue *s) { guint64 m = 0; if (G_VALUE_HOLDS_STRING(s) && gst_video_dma_drm_fourcc_from_string(g_value_get_string(s), &m) == GST_MAKE_FOURCC('X', 'R', '2', '4')) all.push_back(m); };
            if (GST_VALUE_HOLDS_LIST(v)) for (guint k = 0; k < gst_value_list_get_size(v); ++k) one(gst_value_list_get_value(v, k)); else one(v);
        }
        gst_caps_unref(c); gst_object_unref(p); std::sort(all.begin(), all.end()); all.erase(std::unique(all.begin(), all.end()), all.end()); return all;
    }
    // A new picture of the screen. Takes the buffer.
    void take(GstBuffer *b, GstCaps *caps, int sw, int sh, int64_t when) {
        ++count.came;
        if (!current || !gst_caps_is_equal(current, caps)) { gst_caps_replace(&current, caps); gst_app_src_set_caps(GST_APP_SRC(in), caps); sourceW = sw; sourceH = sh; fit(); }
        if (!base) base = when - 1;
        GST_BUFFER_PTS(b) = GstClockTime(when - base) * 1000;
        if (gst_app_src_push_buffer(GST_APP_SRC(in), b) != GST_FLOW_OK) TALK("a picture wasn't taken");
    }
    // Every few milliseconds: what was held back goes once there is room, and what stands still gets sharp.
    void tick() {
        GstBuffer *b = nullptr; const int64_t t = now_us(); bool sharpen = false;
        if (stills) return still_(t);
        { const std::lock_guard l(lock);
          if (last && !rest && (held || wantKey || (still < 6 && t - pushed > 110000))) { sharpen = !held && !wantKey; b = gst_buffer_ref(last); } }
        if (b) encode(b, held ? lastWhen : t, sharpen);
        if (t - judged > 400000) judge(t);
    }
    void seen(uint64_t when) { sum.seen(int64_t(when), 150); const std::lock_guard l(lock); if (int64_t(when) <= sent && int64_t(when) > base) { late += now_us() - int64_t(when); ++shown; } while (!way.empty() && way.front().first <= int64_t(when)) way.pop_front(); }
    void wish(const Flat &f) {
        if (stills) return;
        const std::string q = word(f, "quality");
        if (!q.empty()) { const std::lock_guard l(lock); most = q == "sharp" ? 45000 : q == "quick" ? 9000 : 28000; least = 1500; rate = q == "sharp" ? 25000 : q == "quick" ? 6000 : 14000; small = q == "quick"; }
        if (!q.empty()) { g_object_set(enc_, "bitrate", guint(rate), nullptr); fit(); }
        if (f.count("rest")) { rest = word(f, "rest") == "true"; if (!rest) key(); }
        if (word(f, "key") == "true") key();
    }
    void key() { const std::lock_guard l(lock); wantKey = true; }
    Tally sum;
    struct { std::atomic<long> came{0}, made{0}, left{0}, bytes{0}; } count; std::atomic<int64_t> late{0}, shown{0};               // how long until the other end had shown them
private:
    static size_t most_(uint8_t k) { return ::most(k); }
    // The next one of the series, once its time has come. The sign has stood there for a second by then.
    void still_(int64_t t) {
        GstBuffer *c = nullptr;
        { const std::lock_guard l(lock);
          if (!next) next = t + 1000000;
          if (!last || t < next || asked >= stills) return;
          next = t + every * 1000LL; ++asked; ++inside; c = gst_buffer_copy(last); sent = std::max(sent + 1, t); GST_BUFFER_PTS(c) = GstClockTime(sent - base) * 1000; GST_BUFFER_DTS(c) = GST_BUFFER_DURATION(c) = GST_CLOCK_TIME_NONE; }
        if (gst_app_src_push_buffer(GST_APP_SRC(raw), c) != GST_FLOW_OK) over("broken", "a single picture wasn't taken");
    }
    static const char *maker(const std::string &c) { return c == "hevc" ? "vah265enc" : c == "av1" ? "vaav1enc" : "vah264enc"; }
    void fit() {
        if (!sourceW) return;
        const int mw = small ? std::min(w0, 1280) : w0, mh = small ? std::min(h0, 800) : h0;
        const double z = std::min({1., double(mw) / sourceW, double(mh) / sourceH}); const int w = std::max(64, int(sourceW * z + .5) & ~1), h = std::max(64, int(sourceH * z + .5) & ~1);
        if (w == width && h == height) return;
        width = w; height = h; sum.shape(codec, w, h);
        GstCaps *c = gst_caps_from_string(((stills ? "video/x-raw,format=RGBx,width=" : "video/x-raw(memory:VAMemory),format=NV12,colorimetry=bt709,width=") + std::to_string(w) + ",height=" + std::to_string(h)).c_str());
        g_object_set(size, "caps", c, nullptr); gst_caps_unref(c);
        shape(); key();
    }
    void shape() {
        line.tell(Shape, "{\"codec\": \"" + codec + "\", \"w\": " + std::to_string(width) + ", \"h\": " + std::to_string(height) + ", \"fps\": " + std::to_string(fps) + ", \"turn\": 0, \"sound\": " + (sounds ? "true" : "false") + ", \"steer\": " + (steers ? "[\"pad\", \"touch\", \"mouse\", \"keys\", \"text\"]" : "[]") + ", \"where\": \"" + where + "\"" + (modes ? ", \"modes\": true" : "") + (playing ? ", \"playing\": true}" : "}"));
    }
    GstFlowReturn fitted(GstAppSink *s) {
        GstSample *a = gst_app_sink_pull_sample(s); if (!a) return GST_FLOW_EOS;
        GstBuffer *b = gst_buffer_ref(gst_sample_get_buffer(a)); GstCaps *c = gst_sample_get_caps(a);
        { const std::lock_guard l(lock); if (!fitting || !gst_caps_is_equal(fitting, c)) { gst_caps_replace(&fitting, c); GstCaps *d = gst_caps_copy(c); gst_caps_set_simple(d, "framerate", GST_TYPE_FRACTION, fps, 1, nullptr); gst_app_src_set_caps(GST_APP_SRC(raw), d); gst_caps_unref(d); wantKey = true; } }       // without a number it reckons with 30 a second and spends twice the bits
        gst_sample_unref(a); if (stills) { const std::lock_guard l(lock); if (last) gst_buffer_unref(last); last = b; } else encode(b, base + int64_t(GST_BUFFER_PTS(b) / 1000), false, true);
        return GST_FLOW_OK;
    }
    // Pictures are left out here, before they are encoded, so none that is sent ever leans on one that wasn't.
    void encode(GstBuffer *b, int64_t when, bool again, bool fresh = false) {
        const std::lock_guard l(lock); const int64_t t = now_us();
        if (fresh) { if (last) gst_buffer_unref(last); last = gst_buffer_ref(b); lastWhen = when; still = 0; }
        const bool stuffed = inside >= 3 || (!way.empty() && t - way.front().second > 150000) || way.size() > 16;
        if (rest || stuffed || t - pushed < 700000 / fps) { held = !rest; if (stuffed && fresh) { ++count.left; if (!way.empty()) ++jams; } gst_buffer_unref(b); return; }
        when = std::max(when, sent + 1); sent = when; held = false; pushed = t; ++inside; if (again) ++still; else if (!fresh && !wantKey) still = 0;
        GstBuffer *c = gst_buffer_copy(b); gst_buffer_unref(b); GST_BUFFER_PTS(c) = GstClockTime(when - base) * 1000; GST_BUFFER_DTS(c) = GST_CLOCK_TIME_NONE; GST_BUFFER_DURATION(c) = GST_CLOCK_TIME_NONE;
        if (wantKey) { wantKey = false; gst_element_send_event(out, gst_video_event_new_upstream_force_key_unit(GST_CLOCK_TIME_NONE, TRUE, 0)); }
        if (gst_app_src_push_buffer(GST_APP_SRC(raw), c) != GST_FLOW_OK) --inside;
    }
    GstFlowReturn made(GstAppSink *s) {
        GstSample *a = gst_app_sink_pull_sample(s); if (!a) return GST_FLOW_EOS;
        GstBuffer *b = gst_sample_get_buffer(a); GstMapInfo m;
        if (gst_buffer_map(b, &m, GST_MAP_READ)) {
            constexpr GstClockTime ahead = 3600000 * GST_SECOND;                // GStreamer's encoders count from there, so that nothing falls below zero
            const int64_t when = base + int64_t((GST_BUFFER_PTS(b) >= ahead ? GST_BUFFER_PTS(b) - ahead : GST_BUFFER_PTS(b)) / 1000);
            { const std::lock_guard l(lock); if (!count.made) TALK("the first picture is made"); sum.came(when, m.size); way.emplace_back(when, now_us()); inside = std::max(0, inside - 1); ++count.made; count.bytes += long(m.size); spent += long(m.size); }
            if (m.size > most_(Picture)) over("broken", "a picture that is too large"); else line.tell(Picture, m.data, m.size, !GST_BUFFER_FLAG_IS_SET(b, GST_BUFFER_FLAG_DELTA_UNIT), uint64_t(when)); gst_buffer_unmap(b, &m);
        }
        gst_sample_unref(a); return GST_FLOW_OK;
    }
    // Less at once when it jams, a little more again after a while without.
    void judge(int64_t t) {
        guint now = 0;
        { const std::lock_guard l(lock);
          const double used = double(spent) * 8000 / double(std::max<int64_t>(1, t - judged)); spent = 0; judged = t;           // kbit a second
          if (jams > 1) { rate = std::max(least, rate * 7 / 10); calm = t; now = guint(rate); } else if (t - calm > 4000000 && used > rate * .6 && rate < most) { rate = std::min(most, rate * 6 / 5); calm = t; now = guint(rate); }
          jams = 0; }
        if (now) { g_object_set(enc_, "bitrate", now, nullptr); TALK("%u kbit a second", now); }
    }
    Line &line; const int w0, h0, fps, stills, every; std::string codec; std::mutex lock;                       // stills: for a Claude, so many single pictures instead of a film, every so many ms

    GstElement *pipe = nullptr, *in = nullptr, *mid = nullptr, *raw = nullptr, *out = nullptr, *size = nullptr, *enc_ = nullptr, *conv = nullptr; GstCaps *current = nullptr, *fitting = nullptr; GstBuffer *last = nullptr;
    std::deque<std::pair<int64_t, int64_t>> way;                                // sent and not yet seen: (picture's time, when it left)
    int64_t base = 0, sent = 0, pushed = 0, judged = now_us(), calm = now_us(), lastWhen = 0; long spent = 0;
    int asked = 0; int64_t next = 0;                                            // of the stills
    int width = 0, height = 0, sourceW = 0, sourceH = 0, still = 0, inside = 0, jams = 0, rate = 14000, most = 28000, least = 1500; bool held = false, wantKey = true, small = false;
};

// ------------------------------------------------------------------ sound, and KDE's picture: both come through PipeWire
class Pipes {
public:
    Pipes(Film &film, Line &line) : film(film), line(line) {}
    bool open() {
        pw_init(nullptr, nullptr); loop = pw_thread_loop_new("legion-eye", nullptr); if (!loop) return false;
        context = pw_context_new(pw_thread_loop_get_loop(loop), nullptr, 0); pw_thread_loop_start(loop); pw_thread_loop_lock(loop);
        core = pw_context_connect(context, nullptr, 0); pw_thread_loop_unlock(loop); return core;
    }
    ~Pipes() {
        if (!loop) return;
        pw_thread_loop_lock(loop); for (pw_stream *s : {video, audio}) if (s) pw_stream_destroy(s); video = audio = nullptr; if (timer) pw_loop_destroy_source(pw_thread_loop_get_loop(loop), timer); if (core) pw_core_disconnect(core); pw_thread_loop_unlock(loop);
        pw_thread_loop_stop(loop); pw_context_destroy(context); pw_thread_loop_destroy(loop); if (opus) opus_encoder_destroy(opus); if (caps) gst_caps_unref(caps); if (fds) gst_object_unref(fds);
    }
    // What this Go plays, whichever way it goes out. Its microphone is never asked for.
    void listen() {
        int e; opus = opus_encoder_create(48000, 2, OPUS_APPLICATION_RESTRICTED_LOWDELAY, &e); if (!opus) return; opus_encoder_ctl(opus, OPUS_SET_BITRATE(128000));
        pw_thread_loop_lock(loop);
        audio = pw_stream_new(core, "legion-eye-sound", pw_properties_new(PW_KEY_MEDIA_TYPE, "Audio", PW_KEY_MEDIA_CATEGORY, "Capture", PW_KEY_MEDIA_ROLE, "Music", PW_KEY_STREAM_CAPTURE_SINK, "true", PW_KEY_NODE_LATENCY, "480/48000", nullptr));
        static const pw_stream_events ev = [] { pw_stream_events v{}; v.version = PW_VERSION_STREAM_EVENTS; v.process = [](void *me) { static_cast<Pipes *>(me)->heard(); }; return v; }();
        pw_stream_add_listener(audio, &audioHook, &ev, this);
        uint8_t buf[512]; spa_pod_builder b; spa_pod_builder_init(&b, buf, sizeof buf); spa_audio_info_raw i{}; i.format = SPA_AUDIO_FORMAT_S16; i.rate = 48000; i.channels = 2; i.position[0] = SPA_AUDIO_CHANNEL_FL; i.position[1] = SPA_AUDIO_CHANNEL_FR;
        const spa_pod *p[1] = {spa_format_audio_raw_build(&b, SPA_PARAM_EnumFormat, &i)};
        pw_stream_connect(audio, PW_DIRECTION_INPUT, PW_ID_ANY, pw_stream_flags(PW_STREAM_FLAG_AUTOCONNECT | PW_STREAM_FLAG_MAP_BUFFERS), p, 1);
        pw_thread_loop_unlock(loop);
    }
    void watch(uint32_t node, std::pair<int, int> screen) {
        layouts = film.layouts(); TALK("%zu ways for the chip to take it in", layouts.size());
        pw_thread_loop_lock(loop);
        video = pw_stream_new(core, "legion-eye", pw_properties_new(PW_KEY_MEDIA_TYPE, "Video", PW_KEY_MEDIA_CATEGORY, "Capture", PW_KEY_MEDIA_ROLE, "Screen", PW_KEY_NODE_DONT_RECONNECT, "true", nullptr));
        static const pw_stream_events ev = [] {
            pw_stream_events v{}; v.version = PW_VERSION_STREAM_EVENTS; v.process = [](void *me) { static_cast<Pipes *>(me)->drawn(); }; v.add_buffer = [](void *me, pw_buffer *b) { auto *x = static_cast<Pipes *>(me); x->there[b] = ++x->numbers; }; v.remove_buffer = [](void *me, pw_buffer *b) { auto *x = static_cast<Pipes *>(me); x->there.erase(b); if (x->early == b) x->early = nullptr; }; v.param_changed = [](void *me, uint32_t id, const spa_pod *p) { static_cast<Pipes *>(me)->agreed(id, p); };
            v.state_changed = [](void *, pw_stream_state, pw_stream_state s, const char *e) { TALK("KDE's stream: %s %s", pw_stream_state_as_string(s), e ? e : ""); if (s == PW_STREAM_STATE_ERROR) over("broken", std::string("KDE's stream: ") + (e ? e : "an error")); }; return v; }();
        pw_stream_add_listener(video, &videoHook, &ev, this);
        timer = pw_loop_add_timer(pw_thread_loop_get_loop(loop), [](void *me, uint64_t) { auto *x = static_cast<Pipes *>(me); if (x->early && x->video) x->show(std::exchange(x->early, nullptr)); }, this);
        uint8_t buf[8192]; const spa_pod *p[2]; const uint32_t n = offer(screen, buf, sizeof buf, p);
        pw_stream_connect(video, PW_DIRECTION_INPUT, node, pw_stream_flags(PW_STREAM_FLAG_AUTOCONNECT | PW_STREAM_FLAG_MAP_BUFFERS), p, n);
        pw_thread_loop_unlock(loop);
    }
    // The screen has another size or lies another way now: KDE makes the picture fit, instead of putting black beside it.
    void follow(std::pair<int, int> screen) {
        if (screen == asked || screen.first < 1 || screen.second < 1) return;
        pw_thread_loop_lock(loop); uint8_t buf[8192]; const spa_pod *p[2]; const uint32_t n = offer(screen, buf, sizeof buf, p); pw_stream_update_params(video, p, n); pw_thread_loop_unlock(loop);
    }
    std::atomic<bool> mute{false};
private:
    uint32_t offer(std::pair<int, int> screen, uint8_t *buf, size_t room, const spa_pod **p) {
        spa_pod_builder b; spa_pod_builder_init(&b, buf, uint32_t(room)); uint32_t n = 0; asked = screen; const auto [wide, high_] = film.fits(screen.first, screen.second); TALK("asking KDE for %dx%d of %dx%d", wide, high_, screen.first, screen.second);
        for (const bool chip : {true, false}) if (!chip || !layouts.empty()) {
            spa_pod_frame f, c; const spa_rectangle size{uint32_t(wide), uint32_t(high_)}, low{16, 16}, high{8192, 8192}; const spa_fraction any{0, 1}, top{240, 1};
            spa_pod_builder_push_object(&b, &f, SPA_TYPE_OBJECT_Format, SPA_PARAM_EnumFormat);
            spa_pod_builder_add(&b, SPA_FORMAT_mediaType, SPA_POD_Id(SPA_MEDIA_TYPE_video), SPA_FORMAT_mediaSubtype, SPA_POD_Id(SPA_MEDIA_SUBTYPE_raw), SPA_FORMAT_VIDEO_format, SPA_POD_Id(SPA_VIDEO_FORMAT_BGRx), 0);
            if (chip) {
                spa_pod_builder_prop(&b, SPA_FORMAT_VIDEO_modifier, SPA_POD_PROP_FLAG_MANDATORY | SPA_POD_PROP_FLAG_DONT_FIXATE); spa_pod_builder_push_choice(&b, &c, SPA_CHOICE_Enum, 0);
                spa_pod_builder_long(&b, int64_t(layouts[0])); for (const uint64_t m : layouts) spa_pod_builder_long(&b, int64_t(m)); spa_pod_builder_pop(&b, &c);
            }
            spa_pod_builder_add(&b, SPA_FORMAT_VIDEO_size, SPA_POD_CHOICE_RANGE_Rectangle(&size, &low, &high), SPA_FORMAT_VIDEO_framerate, SPA_POD_CHOICE_RANGE_Fraction(&any, &any, &top), 0);
            p[n++] = static_cast<const spa_pod *>(spa_pod_builder_pop(&b, &f));
        }
        return n;
    }
    std::vector<uint64_t> layouts; std::pair<int, int> asked;
    void agreed(uint32_t id, const spa_pod *p) {
        if (!p || id != SPA_PARAM_Format) return;
        format = {}; if (spa_format_video_raw_parse(p, &format) < 0) return over("broken", "KDE's stream: a picture of an unknown kind");
        chip = spa_pod_find_prop(p, nullptr, SPA_FORMAT_VIDEO_modifier); TALK("KDE gives %ux%u %s", format.size.width, format.size.height, chip ? "on the chip" : "in memory");
        if (caps) gst_caps_unref(caps);
        gchar *layout = chip ? gst_video_dma_drm_fourcc_to_string(GST_MAKE_FOURCC('X', 'R', '2', '4'), format.modifier) : nullptr;
        gchar *text = chip ? g_strdup_printf("video/x-raw(memory:DMABuf),format=DMA_DRM,drm-format=%s,width=%u,height=%u,framerate=0/1,colorimetry=sRGB", layout, format.size.width, format.size.height) : g_strdup_printf("video/x-raw,format=BGRx,width=%u,height=%u,framerate=0/1,colorimetry=sRGB", format.size.width, format.size.height);
        caps = gst_caps_from_string(text); g_free(text); g_free(layout);
        uint8_t buf[512]; spa_pod_builder b; spa_pod_builder_init(&b, buf, sizeof buf);
        const spa_pod *q[1] = {static_cast<const spa_pod *>(spa_pod_builder_add_object(&b, SPA_TYPE_OBJECT_ParamBuffers, SPA_PARAM_Buffers, SPA_PARAM_BUFFERS_buffers, SPA_POD_CHOICE_RANGE_Int(5, 3, 8), SPA_PARAM_BUFFERS_dataType, SPA_POD_CHOICE_FLAGS_Int(chip ? 1 << SPA_DATA_DmaBuf : 1 << SPA_DATA_MemFd | 1 << SPA_DATA_MemPtr)))};
        pw_stream_update_params(video, q, 1);
    }
    // KDE's picture is given back when the chip is done with it. When the screen turns meanwhile, KDE takes all of them away at once
    // and brings new ones: then there is nothing to give back, though the new one may lie in the same place.
    struct Loan { Pipes *me; pw_buffer *b; uint64_t number; };
    std::map<pw_buffer *, uint64_t> there; uint64_t numbers = 0;                // only ever touched by PipeWire's own thread
    void drawn() {
        pw_buffer *b, *n = nullptr;
        while ((b = pw_stream_dequeue_buffer(video))) { if (n) pw_stream_queue_buffer(video, n); n = b; }
        if (!n) return;
        if (early) pw_stream_queue_buffer(video, std::exchange(early, nullptr));
        // One that comes too soon after the last waits for its turn. Were it left out, and the screen stood still from then on, the other end would keep an old one
        if (const int64_t left = before + 1000000 / (film.pace() + film.pace() / 5) - now_us(); left > 0) { early = n; timespec in{left / 1000000, left % 1000000 * 1000}; pw_loop_update_timer(pw_thread_loop_get_loop(loop), timer, &in, nullptr, false); return; }
        show(n);
    }
    void show(pw_buffer *n) {
        spa_data *d = n->buffer->datas; const int64_t t = now_us();
        if (!caps || (d[0].chunk->flags & SPA_CHUNK_FLAG_CORRUPTED) || (!d[0].chunk->size && !chip) || film.rest) { pw_stream_queue_buffer(video, n); return; }
        before = t;
        GstBuffer *g = gst_buffer_new(); gsize offset[4] = {}; gint stride[4] = {}; const guint planes = std::min(4u, n->buffer->n_datas); gsize whole = 0;
        if (chip) {
            if (!fds) fds = gst_dmabuf_allocator_new();
            for (guint i = 0; i < planes; ++i) {
                bool shared = i && d[i].fd == d[0].fd; struct stat x{}, y{};
                if (i && !shared && !fstat(int(d[i].fd), &x) && !fstat(int(d[0].fd), &y)) shared = x.st_ino == y.st_ino;
                offset[i] = (shared ? 0 : whole) + d[i].chunk->offset; stride[i] = d[i].chunk->stride;
                if (!shared) { const off_t s = lseek(int(d[i].fd), 0, SEEK_END); gst_buffer_append_memory(g, gst_dmabuf_allocator_alloc(fds, fcntl(int(d[i].fd), F_DUPFD_CLOEXEC, 3), gsize(std::max<off_t>(s, 1)))); whole += gsize(std::max<off_t>(s, 1)); }
            }
            gst_buffer_add_video_meta_full(g, GST_VIDEO_FRAME_FLAG_NONE, GST_VIDEO_FORMAT_DMA_DRM, format.size.width, format.size.height, planes, offset, stride);
        } else {
            offset[0] = 0; stride[0] = d[0].chunk->stride; const gsize s = gsize(stride[0]) * format.size.height;
            if (!d[0].data || s > d[0].maxsize) { gst_buffer_unref(g); pw_stream_queue_buffer(video, n); return; }
            gst_buffer_append_memory(g, gst_allocator_alloc(nullptr, s, nullptr)); gst_buffer_fill(g, 0, static_cast<char *>(d[0].data) + d[0].chunk->offset, s);
            gst_buffer_add_video_meta_full(g, GST_VIDEO_FRAME_FLAG_NONE, GST_VIDEO_FORMAT_BGRx, format.size.width, format.size.height, 1, offset, stride);
            pw_stream_queue_buffer(video, n); return film.take(g, caps, int(format.size.width), int(format.size.height), t);
        }
        static const GQuark mark = g_quark_from_static_string("legion-loan");
        gst_mini_object_set_qdata(GST_MINI_OBJECT(g), mark, new Loan{this, n, there[n]}, [](gpointer p) {
            Loan *l = static_cast<Loan *>(p); pw_loop_invoke(pw_thread_loop_get_loop(l->me->loop), [](spa_loop *, bool, uint32_t, const void *, size_t, void *u) { Loan *l = static_cast<Loan *>(u); if (const auto i = l->me->there.find(l->b); l->me->video && i != l->me->there.end() && i->second == l->number) pw_stream_queue_buffer(l->me->video, l->b); delete l; return 0; }, 0, nullptr, 0, false, l); });
        film.take(g, caps, int(format.size.width), int(format.size.height), t);
    }
    void heard() {
        pw_buffer *b = pw_stream_dequeue_buffer(audio); if (!b) return;
        const spa_data &d = b->buffer->datas[0]; const int64_t t = now_us();
        if (d.data && d.chunk->size && !mute && !film.rest) {
            const auto *s = reinterpret_cast<const int16_t *>(static_cast<const char *>(d.data) + d.chunk->offset); pcm.insert(pcm.end(), s, s + d.chunk->size / 2);
            size_t at = 0;
            for (; pcm.size() - at >= 960; at += 960) {
                bool any = false; for (size_t i = at; i < at + 960 && !any; ++i) any = std::abs(pcm[i]) > 1;
                silence = any ? 0 : silence + 1; if (silence > 50) continue;                // nothing plays: nothing is sent
                unsigned char o[1500]; const int n = opus_encode(opus, pcm.data() + at, 480, o, sizeof o); if (n > 0) { line.tell(Sound, o, size_t(n), 0, uint64_t(t)); film.sum.sound(480); }
            }
            pcm.erase(pcm.begin(), pcm.begin() + long(at));
        }
        pw_stream_queue_buffer(audio, b);
    }
    pw_buffer *early = nullptr; spa_source *timer = nullptr;
    Film &film; Line &line; pw_thread_loop *loop = nullptr; pw_context *context = nullptr; pw_core *core = nullptr; pw_stream *video = nullptr, *audio = nullptr; spa_hook videoHook{}, audioHook{};
    spa_video_info_raw format{}; bool chip = false; GstCaps *caps = nullptr; GstAllocator *fds = nullptr; int64_t before = 0; OpusEncoder *opus = nullptr; std::vector<int16_t> pcm; int silence = 0;
};

// ------------------------------------------------------------------ Game Mode's picture: gamescope writes it where we say, and we say: into memory of our own
class Shots {
public:
    Shots(Film &film, Line &line) : film(film), line(line) {}
    ~Shots() { quit = true; if (t.joinable()) t.join(); for (auto &m : pages) if (m.fd >= 0) close(m.fd); for (auto &m : pages) unlink(m.path.c_str()); if (!turnfile.empty()) unlink(turnfile.c_str()); if (x) xcb_disconnect(x); if (s >= 0) close(s); if (quiet) level("info"); }
    bool open(const std::string &run, const std::string &name) {
        sockaddr_un a{}; a.sun_family = AF_UNIX; const std::string at = run + "/" + name; if (at.size() >= sizeof a.sun_path) return false; memcpy(a.sun_path, at.c_str(), at.size());
        if ((s = socket(AF_UNIX, SOCK_STREAM | SOCK_CLOEXEC, 0)) < 0 || connect(s, reinterpret_cast<sockaddr *>(&a), sizeof a)) return false;
        ask(1, 1, {2}); ask(1, 0, {3});                                         // the list of what it can do, and a mark behind it
        for (const int64_t end = now_ms() + 3000; !done && now_ms() < end;) if (!hear(end)) return false;
        if (!control) return false;
        for (const int64_t end = now_ms() + 1000; !w && now_ms() < end;) if (!hear(end)) return false;
        const std::string dir = run + "/legion-eye"; if (mkdir(dir.c_str(), 0700) && errno != EEXIST) return false;
        for (const char *f; GDir *d = g_dir_open(dir.c_str(), 0, nullptr);) { while ((f = g_dir_read_name(d))) if (const int p = atoi(f); p > 0 && kill(p, 0)) unlink((dir + "/" + f).c_str()); g_dir_close(d); break; }          // what one left behind that was ended the hard way
        for (int i = 0; i < 3; ++i) {                                           // it wants a name that ends like this. The name leads to memory that has none
            pages[i].fd = memfd_create("legion-eye", MFD_CLOEXEC); pages[i].path = dir + "/" + std::to_string(getpid()) + char('a' + i) + ".nv12.bin";
            if (pages[i].fd < 0 || symlink(("/proc/" + std::to_string(getpid()) + "/fd/" + std::to_string(pages[i].fd)).c_str(), pages[i].path.c_str())) return false;
        }
        turnfile = dir + "/turn"; if (const int fd = ::open(turnfile.c_str(), O_CREAT | O_WRONLY | O_CLOEXEC, 0600); fd >= 0) close(fd);
        look_for_steam();
        level("error"); quiet = true;                                           // or it writes a line into the journal for every picture
        t = std::thread([this] { run_(); }); return true;
    }
private:
    struct Page { int fd = -1; std::string path; };
    static void level(const char *l) { if (const pid_t p = fork(); !p) { const int n = ::open("/dev/null", O_RDWR); dup2(n, 1); dup2(n, 2); execlp("gamescopectl", "gamescopectl", "log_xwm", l, nullptr); _exit(1); } else if (p > 0) waitpid(p, nullptr, 0); }
    void ask(uint32_t obj, uint16_t op, std::vector<uint32_t> body, const std::string &text = {}, std::vector<uint32_t> after = {}) {
        if (!text.empty()) { body.push_back(uint32_t(text.size() + 1)); const size_t n = body.size(); body.resize(n + (text.size() + 4) / 4); memcpy(body.data() + n, text.data(), text.size()); }
        body.insert(body.end(), after.begin(), after.end()); std::vector<uint32_t> m{obj, uint32_t((8 + body.size() * 4) << 16 | op)}; m.insert(m.end(), body.begin(), body.end()); (void)!send(s, m.data(), m.size() * 4, MSG_NOSIGNAL);
    }
    bool hear(int64_t until) {
        if (!ready(s, POLLIN, until)) return now_ms() < until;
        char b[65536], room[256]; iovec v{b, sizeof b}; msghdr h{}; h.msg_iov = &v; h.msg_iovlen = 1; h.msg_control = room; h.msg_controllen = sizeof room;
        const ssize_t n = recvmsg(s, &h, MSG_CMSG_CLOEXEC); if (n <= 0) { gone = true; return false; }
        for (cmsghdr *c = CMSG_FIRSTHDR(&h); c; c = CMSG_NXTHDR(&h, c)) if (c->cmsg_type == SCM_RIGHTS) for (size_t i = 0; i < (c->cmsg_len - CMSG_LEN(0)) / 4; ++i) { int fd; memcpy(&fd, CMSG_DATA(c) + i * 4, 4); close(fd); }
        in.append(b, size_t(n));
        while (in.size() >= 8) {
            uint32_t w0[2]; memcpy(w0, in.data(), 8); const size_t size = w0[1] >> 16; const uint16_t op = w0[1] & 0xffff; if (size < 8 || in.size() < size) break;
            const std::string body = in.substr(8, size - 8); in.erase(0, size); auto num = [&](size_t i) { uint32_t x = 0; if (body.size() >= i * 4 + 4) memcpy(&x, body.data() + i * 4, 4); return x; };
            if (w0[0] == 2 && op == 0 && body.size() > 12) {
                const uint32_t len = num(1); if (len < 1 || len + 8 > body.size()) continue; const std::string face = body.substr(8, len - 1); const uint32_t v = num(2 + (len + 3) / 4);
                if (face == "gamescope_control" && v >= 3) { ask(2, 0, {num(0)}, face, {std::min(v, 3u), 4}); control = 4; } else if (face == "wl_output" && !output) { ask(2, 0, {num(0)}, face, {1, 5}); output = 5; }
            } else if (w0[0] == 3) done = true;
            else if (output && w0[0] == output && op == 1 && num(0) & 1) { w = int(num(1)); h_ = int(num(2)); if (num(3)) hz = int(num(3)); TALK("gamescope: %dx%d at %d", w, h_, hz); }
            else if (control && w0[0] == control && op == 2 && body.size() > 4) { const std::string p = body.substr(4, num(0) - 1); bool mine = false; for (int i = 0; i < 3; ++i) if (pages[i].path == p) { took = i; mine = true; } if (!mine) other = true; }
        }
        return true;
    }
    // gamescope keeps room for one wish at a time: whoever asks later before the next picture wins, and the other one hears nothing.
    // Steam and Naberius ask, too, and theirs count more. Steam's wish is written on the X display until it is fulfilled; Naberius
    // touches a file just before he asks. Then this waits for them, one picture long.
    bool others() {
        if (x && !xcb_connection_has_error(x)) for (const xcb_atom_t a : wishes) if (a) if (auto *r = xcb_get_property_reply(x, xcb_get_property(x, 0, root, a, XCB_ATOM_ANY, 0, 1), nullptr)) { const bool there = r->type != XCB_ATOM_NONE; free(r); if (there) return true; }
        struct stat st{}; if (stat(turnfile.c_str(), &st) || (st.st_mtim.tv_sec == touched.tv_sec && st.st_mtim.tv_nsec == touched.tv_nsec)) return false;
        const bool first = !touched.tv_sec; touched = st.st_mtim; return !first;
    }
    void look_for_steam() {
        std::vector<std::string> all; if (const char *n = getenv("DISPLAY"); n && *n) all.push_back(n);
        for (int i = 0; i < 10; ++i) if (!access(("/tmp/.X11-unix/X" + std::to_string(i)).c_str(), F_OK)) all.push_back(":" + std::to_string(i));
        for (const auto &n : all) {
            int screen = 0; x = xcb_connect(n.c_str(), &screen); if (xcb_connection_has_error(x)) { xcb_disconnect(x); x = nullptr; continue; }
            root = xcb_setup_roots_iterator(xcb_get_setup(x)).data->root; bool its = false; const char *mark = "GAMESCOPE_XWAYLAND_SERVER_ID";
            if (auto *a = xcb_intern_atom_reply(x, xcb_intern_atom(x, 1, uint16_t(strlen(mark)), mark), nullptr)) { if (a->atom) if (auto *v = xcb_get_property_reply(x, xcb_get_property(x, 0, root, a->atom, XCB_ATOM_ANY, 0, 1), nullptr)) { its = xcb_get_property_value_length(v) == 4 && !*static_cast<uint32_t *>(xcb_get_property_value(v)); free(v); } free(a); }
            if (its) { TALK("Steam asks on %s", n.c_str()); break; }
            xcb_disconnect(x); x = nullptr;
        }
        if (!x) { TALK("no display of Steam's"); return; }
        const char *names[] = {"GAMESCOPECTRL_REQUEST_SCREENSHOT", "GAMESCOPECTRL_DEBUG_REQUEST_SCREENSHOT"};
        for (int i = 0; i < 2; ++i) if (auto *r = xcb_intern_atom_reply(x, xcb_intern_atom(x, 0, uint16_t(strlen(names[i])), names[i]), nullptr)) { wishes[i] = r->atom; free(r); }
    }
    void run_() {
        int turn = 0, missed = 0; GstCaps *caps = nullptr; GstBuffer *before = nullptr; int cw = 0, ch = 0; int64_t due = now_us(), came = 0;
        while (!quit) {
            if (film.rest) { usleep(30000); due = now_us(); continue; }
            const int64_t beat = 1000000000LL / std::max(24000, std::min(500000, hz)), pace = 1000000 / film.pace(); due = std::max(due + pace, now_us() - 100000);
            if (came) { int64_t at = came; while (at + beat < due - beat / 4) at += beat; while (now_us() < at && !quit) { hear(now_ms()); if (const int64_t left = at - now_us(); left > 0) usleep(useconds_t(std::min<int64_t>(left, 20000))); } } else if (const int64_t wait = due - now_us(); wait > 0) usleep(useconds_t(wait));
            if (others()) { other = false; for (const int64_t end = now_ms() + 90; !other && now_ms() < end && !quit;) hear(std::min(end, now_ms() + 5)); came = now_us(); }
            took = -1; other = false; const int64_t asked = now_us(); ask(4, 2, {}, pages[turn].path, {2, 0});               // 2: everything that is to be seen, menus too
            for (int64_t end = asked + 250000; took != turn && now_us() < end && !quit;) { if (!hear(std::min(now_ms() + 5, end / 1000 + 1)) && gone) { over("broken", "Game Mode hung up"); return; } if (other) { other = false; end = std::min(end, now_us() + beat * 2 + 8000); } }
            if (took != turn) { came = now_us(); turn = (turn + 1) % 3; if (++missed == 8) line.tell(Word, "{\"state\": \"still\", \"words\": \"Nothing is on your Go's screen at the moment.\"}"); continue; }          // no window is there, and it draws none
            if (missed >= 8) line.tell(Word, "{\"state\": \"ok\", \"words\": \"\"}");
            came = now_us(); missed = 0; struct stat st{}; fstat(pages[turn].fd, &st); const size_t size = size_t(st.st_size), row = size_t((w + 255) & ~255), want = row * size_t(h_) * 3 / 2;
            if (!w || size < want) { TALK("a picture of %zu for %dx%d", size, w, h_); w = 0; for (const int64_t e = now_ms() + 50; now_ms() < e;) hear(e); if (!w) { over("broken", "Game Mode's picture has the wrong size"); return; } continue; }
            void *p = mmap(nullptr, size, PROT_READ, MAP_SHARED, pages[turn].fd, 0); if (p == MAP_FAILED) continue;
            const bool same = before && cw == w && ch == h_ && gst_buffer_get_size(before) == want && !gst_buffer_memcmp(before, 0, p, want);
            GstBuffer *g = nullptr; if (!same) { g = gst_buffer_new_allocate(nullptr, want, nullptr); gst_buffer_fill(g, 0, p, want); }
            munmap(p, size); (void)!ftruncate(pages[turn].fd, 0); turn = (turn + 1) % 3; if (same) continue;                  // nothing of it stays there. Nothing moved: nothing is sent
            if (cw != w || ch != h_) { if (caps) gst_caps_unref(caps); cw = w; ch = h_; caps = gst_caps_new_simple("video/x-raw", "format", G_TYPE_STRING, "NV12", "width", G_TYPE_INT, w, "height", G_TYPE_INT, h_, "framerate", GST_TYPE_FRACTION, 0, 1, "colorimetry", G_TYPE_STRING, "2:4:5:1", nullptr); }
            gsize offset[4] = {0, row * size_t(h_)}; gint stride[4] = {gint(row), gint(row)}; gst_buffer_add_video_meta_full(g, GST_VIDEO_FRAME_FLAG_NONE, GST_VIDEO_FORMAT_NV12, guint(w), guint(h_), 2, offset, stride);
            gst_buffer_replace(&before, g); film.take(g, caps, w, h_, asked);
        }
        if (before) gst_buffer_unref(before);
        if (caps) gst_caps_unref(caps);
    }
    Film &film; Line &line; int s = -1, w = 0, h_ = 0, took = -1, hz = 60000; uint32_t control = 0, output = 0; bool done = false, quiet = false, other = false, gone = false; std::string in, turnfile; timespec touched{}; Page pages[3]; xcb_connection_t *x = nullptr; xcb_window_t root = 0; xcb_atom_t wishes[2] = {}; std::atomic<bool> quit{false}; std::thread t;
};

// ------------------------------------------------------------------ the hands: buttons of the one who looks, as things plugged into this Go
class Hands {
public:
    Hands() { dry = getenv("LEGION_EYE_HANDS"); may = dry || access("/dev/uinput", W_OK) == 0; }
    ~Hands() { let_go(); for (int fd : {pad, touch, point, mouse, keys}) if (fd >= 0) { if (!dry) ioctl(fd, UI_DEV_DESTROY); close(fd); } }
    bool may = false;
    void ready_() {                                                             // these nobody sees; the controller comes with its first button, so Steam doesn't announce one that isn't used
        if (!may) return;
        touch = plug("Legion touch", 0x0001, [](int fd) { ioctl(fd, UI_SET_PROPBIT, INPUT_PROP_DIRECT); bit(fd, UI_SET_EVBIT, {EV_KEY, EV_ABS}); bit(fd, UI_SET_KEYBIT, {BTN_TOUCH}); for (int c : {ABS_X, ABS_Y, ABS_MT_POSITION_X, ABS_MT_POSITION_Y}) axis(fd, c, 0, 65535, c == ABS_X || c == ABS_MT_POSITION_X ? 300 : 480); axis(fd, ABS_MT_SLOT, 0, 9); axis(fd, ABS_MT_TRACKING_ID, 0, 65535); });
        point = plug("Legion pointer", 0x0002, [](int fd) { bit(fd, UI_SET_EVBIT, {EV_KEY, EV_ABS}); bit(fd, UI_SET_KEYBIT, {BTN_LEFT, BTN_RIGHT, BTN_MIDDLE}); axis(fd, ABS_X, 0, 65535); axis(fd, ABS_Y, 0, 65535); });
        mouse = plug("Legion mouse", 0x0003, [](int fd) { bit(fd, UI_SET_EVBIT, {EV_KEY, EV_REL}); bit(fd, UI_SET_KEYBIT, {BTN_LEFT, BTN_RIGHT, BTN_MIDDLE}); bit(fd, UI_SET_RELBIT, {REL_X, REL_Y, REL_WHEEL, REL_HWHEEL, REL_WHEEL_HI_RES, REL_HWHEEL_HI_RES}); });
        keys = plug("Legion keyboard", 0x0004, [](int fd) { bit(fd, UI_SET_EVBIT, {EV_KEY}); for (int k = 1; k < 248; ++k) if (fine(k)) ioctl(fd, UI_SET_KEYBIT, k); });
    }
    void buttons(const char *p) {
        if (!may) return;
        if (pad < 0) { static const char none[14] = {}; if (!memcmp(p, none, 14)) return;
            pad = plug("Legion pad", 0x028e, [](int fd) { bit(fd, UI_SET_EVBIT, {EV_KEY, EV_ABS}); for (const auto &[b, c] : map) ioctl(fd, UI_SET_KEYBIT, c); for (int c : {ABS_X, ABS_Y, ABS_RX, ABS_RY}) axis(fd, c, -32768, 32767, 0, 16, 128); for (int c : {ABS_Z, ABS_RZ}) axis(fd, c, 0, 255); for (int c : {ABS_HAT0X, ABS_HAT0Y}) axis(fd, c, -1, 1); }, 0x045e);
            fresh = now_ms(); }
        memcpy(theirs, p, 14); ours(); press();
    }
    // The line fell silent in the middle of something, and nobody here can know whether it's still held over there: it's let go of, and remembered. When the line is back, back() presses again what the
    // other one hasn't let go of since. mice: the mouse's buttons, too. On a desktop they stay down, or a file would fall wherever it is just then
    bool quiet = false;
    bool holds(bool mice) const {
        bool stick = uint8_t(state[12]) > 20 || uint8_t(state[13]) > 20; for (int i = 4; i < 12; i += 2) stick |= abs(int(int16_t(get16(state + i)))) > 4000;
        return get32(state) || stick || !held.empty() || (mice && (clicks[0] | clicks[1]));
    }
    void hush(bool mice) {
        quiet = true; kept = get32(theirs); ours(); press(); lost = held; while (!held.empty()) key(held.back(), false, true);
        for (int d = 0; mice && d < 2; ++d) if (const int all = clicks[d]) { for (int b = 0; b < 3; ++b) if (all >> b & 1) click(d, b, false); missed[d] = all; send(d ? mouse : point, EV_SYN, SYN_REPORT, 0); }
    }
    void back() {
        quiet = false; ours(); press(); for (const int k : std::exchange(lost, {})) key(k, true);
        for (int d = 0; d < 2; ++d) if (const int all = std::exchange(missed[d], 0)) { for (int b = 0; b < 3; ++b) if (all >> b & 1) click(d, b, true); send(d ? mouse : point, EV_SYN, SYN_REPORT, 0); }
    }
    void tick() { if (pad >= 0 && fresh && now_ms() - fresh > 400) { fresh = 0; memset(was, 0x5a, sizeof was); press(); } }      // whoever noticed it late gets it all once more
    void fingers(const char *p, size_t n) {
        for (; n >= 6; p += 6, n -= 6) {
            const int what = uint8_t(p[0]), f = uint8_t(p[1]), x = get16(p + 2), y = get16(p + 4);
            if (what <= 3 && touch >= 0) {
                if (what == 3) { for (int i = 0; i < 10; ++i) if (down >> i & 1) lift(i); } else if (f > 9) continue;
                else if (what == 2) { if (down >> f & 1) lift(f); }
                else { send(touch, EV_ABS, ABS_MT_SLOT, f); if (!(down >> f & 1)) { down |= 1 << f; send(touch, EV_ABS, ABS_MT_TRACKING_ID, ++count & 0xffff); } send(touch, EV_ABS, ABS_MT_POSITION_X, x); send(touch, EV_ABS, ABS_MT_POSITION_Y, y); if (f == 0) { send(touch, EV_ABS, ABS_X, x); send(touch, EV_ABS, ABS_Y, y); } }
                send(touch, EV_KEY, BTN_TOUCH, down != 0); send(touch, EV_SYN, SYN_REPORT, 0);
            } else if (what >= 8 && what <= 14 && point >= 0) {
                send(point, EV_ABS, ABS_X, x); send(point, EV_ABS, ABS_Y, y);
                if (what > 8) { const int b = (what - 9) / 2, on = (what - 9) % 2 == 0; click(0, b, on); }
                send(point, EV_SYN, SYN_REPORT, 0);
            }
        }
    }
    void roll(const char *p, size_t n) {
        for (; n >= 6 && mouse >= 0; p += 6, n -= 6) {
            const int x = int16_t(get16(p + 2)), y = int16_t(get16(p + 4));
            if (p[0] == 0) { send(mouse, EV_REL, REL_X, x); send(mouse, EV_REL, REL_Y, y); }
            else if (p[0] == 1) { notch(REL_WHEEL_HI_RES, REL_WHEEL, y, wheelY); notch(REL_HWHEEL_HI_RES, REL_HWHEEL, x, wheelX); }
            else if (p[0] <= 7) click(1, (p[0] - 2) / 2, p[0] % 2 == 0);          // where the pointer stands
            send(mouse, EV_SYN, SYN_REPORT, 0);
        }
    }
    void key(int code, bool on, bool silent = false) { if (keys < 0 || !fine(code)) return; if (!silent) lost.erase(std::remove(lost.begin(), lost.end(), code), lost.end()); if (on) held.push_back(code); else held.erase(std::remove(held.begin(), held.end(), code), held.end()); send(keys, EV_KEY, code, on); send(keys, EV_SYN, SYN_REPORT, 0); }
    // What was typed on the other device's own keyboard. The letters of an American keyboard only, as on this Go; the rest is left out.
    void type(const std::string &s) {
        static const char *low = "`1234567890-=qwertyuiop[]asdfghjkl;'\\zxcvbnm,./ \n\t\b", *high = "~!@#$%^&*()_+QWERTYUIOP{}ASDFGHJKL:\"|ZXCVBNM<>?";
        static const uint8_t code[] = {41, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 57, 28, 15, 14};
        for (const char c : s) { if (!c) continue; const char *a = strchr(low, c), *b = strchr(high, c); if (!a && !b) continue; const int k = code[a ? a - low : b - high]; if (b && !a) key(KEY_LEFTSHIFT, true); key(k, true); key(k, false); if (b && !a) key(KEY_LEFTSHIFT, false); }
    }
    void let_go() {
        quiet = false; memset(theirs, 0, sizeof theirs); lost.clear(); missed[0] = missed[1] = clicks[0] = clicks[1] = 0; ours(); press();
        for (int i = 0; i < 10; ++i) if (down >> i & 1) { lift(i); send(touch, EV_KEY, BTN_TOUCH, 0); send(touch, EV_SYN, SYN_REPORT, 0); }
        for (const int fd : {point, mouse}) if (fd >= 0) { for (const int b : {BTN_LEFT, BTN_RIGHT, BTN_MIDDLE}) send(fd, EV_KEY, b, 0); send(fd, EV_SYN, SYN_REPORT, 0); }
        while (!held.empty()) key(held.back(), false);
    }
private:
    static constexpr std::pair<int, int> map[] = {{0, BTN_A}, {1, BTN_B}, {2, BTN_X}, {3, BTN_Y}, {4, BTN_TL}, {5, BTN_TR}, {6, BTN_SELECT}, {7, BTN_START}, {8, BTN_MODE}, {9, BTN_THUMBL}, {10, BTN_THUMBR}};
    static bool fine(int k) { return k > 0 && k < 248 && k != KEY_SYSRQ && k != KEY_POWER && k != KEY_SLEEP && k != KEY_SUSPEND && k != KEY_WAKEUP && k != KEY_POWER2; }        // nobody turns this Go off from afar, or talks to the kernel
    static void bit(int fd, unsigned long what, std::initializer_list<int> all) { for (int b : all) ioctl(fd, what, b); }
    static void axis(int fd, int code, int low, int high, int res = 0, int fuzz = 0, int flat = 0) { uinput_abs_setup a{}; a.code = uint16_t(code); a.absinfo.minimum = low; a.absinfo.maximum = high; a.absinfo.resolution = res; a.absinfo.fuzz = fuzz; a.absinfo.flat = flat; ioctl(fd, UI_SET_ABSBIT, code); ioctl(fd, UI_ABS_SETUP, &a); }
    template <class F> int plug(const char *name, int product, F set, int vendor = 0x4c47) {
        if (dry) { const int fd = open(dry, O_WRONLY | O_CREAT | O_APPEND | O_CLOEXEC, 0600); dprintf(fd, "plugged %s\n", name); return fd; }
        const int fd = open("/dev/uinput", O_WRONLY | O_NONBLOCK | O_CLOEXEC); if (fd < 0) return -1;
        set(fd); uinput_setup s{}; s.id.bustype = BUS_VIRTUAL; s.id.vendor = uint16_t(vendor); s.id.product = uint16_t(product); s.id.version = 0x0110; g_strlcpy(s.name, name, sizeof s.name);
        if (ioctl(fd, UI_DEV_SETUP, &s) || ioctl(fd, UI_DEV_CREATE)) { close(fd); return -1; }
        return fd;
    }
    void send(int fd, int type, int code, int value) { if (fd < 0) return; if (dry) { if (type) dprintf(fd, "%d %d %d\n", type, code, value); else dprintf(fd, "-\n"); return; } input_event e{}; e.type = uint16_t(type); e.code = uint16_t(code); e.value = value; (void)!write(fd, &e, sizeof e); }
    // What this Go is given of the other one's controller: all of it. After a silence neither its sticks nor what was held then, until it's sure again; what is pressed anew counts at once
    void ours() { memcpy(state, theirs, 14); if (!quiet) return; const uint32_t b = get32(theirs); kept &= b; Bytes w; put32(w, b & ~kept); memcpy(state, w.data(), 4); memset(state + 4, 0, 10); }
    void click(int d, int b, bool on) { if (b < 0 || b > 2) return; (on ? clicks[d] |= 1 << b : clicks[d] &= ~(1 << b)); missed[d] &= ~(1 << b); send(d ? mouse : point, EV_KEY, b == 0 ? BTN_LEFT : b == 1 ? BTN_RIGHT : BTN_MIDDLE, on); }
    void lift(int f) { down &= ~(1 << f); send(touch, EV_ABS, ABS_MT_SLOT, f); send(touch, EV_ABS, ABS_MT_TRACKING_ID, -1); }
    void notch(int fine, int coarse, int v, int &rest) { if (!v) return; send(mouse, EV_REL, fine, v); rest += v; if (const int n = rest / 120; n) { send(mouse, EV_REL, coarse, n); rest -= n * 120; } }
    void press() {
        if (pad < 0 || !memcmp(state, was, 14)) return;
        const uint32_t b = get32(state), o = get32(was); for (const auto &[n, c] : map) if ((b ^ o) >> n & 1) send(pad, EV_KEY, c, b >> n & 1);
        auto hat = [](uint32_t v, int low, int high) { return int(v >> high & 1) - int(v >> low & 1); };
        send(pad, EV_ABS, ABS_HAT0Y, hat(b, 11, 12)); send(pad, EV_ABS, ABS_HAT0X, hat(b, 13, 14));
        const int axes[] = {ABS_X, ABS_Y, ABS_RX, ABS_RY}; for (int i = 0; i < 4; ++i) send(pad, EV_ABS, axes[i], int16_t(get16(state + 4 + i * 2)));
        send(pad, EV_ABS, ABS_Z, uint8_t(state[12])); send(pad, EV_ABS, ABS_RZ, uint8_t(state[13])); send(pad, EV_SYN, SYN_REPORT, 0); memcpy(was, state, 14);
    }
    const char *dry = nullptr; int pad = -1, touch = -1, point = -1, mouse = -1, keys = -1, down = 0, count = 0, wheelX = 0, wheelY = 0; char state[14] = {}, was[14] = {}, theirs[14] = {}; int64_t fresh = 0; std::vector<int> held, lost; uint32_t kept = 0; int clicks[2] = {}, missed[2] = {};          // of the pointer that is laid somewhere, and of the one that is moved
};

// ------------------------------------------------------------------ the sign, and the way to KDE's picture
class Sign {
public:
    std::string by; bool game = false, claude = false, buttons = true; uint32_t node = 0; bool shown = false, refused = false;
    wl_display *d = nullptr;
    ~Sign() { if (stream) zkde_screencast_stream_unstable_v1_close(stream); if (layer) zwlr_layer_surface_v1_destroy(layer); if (surface) wl_surface_destroy(surface); if (d) { wl_display_flush(d); wl_display_disconnect(d); } }
    bool open(const std::string &socket) {
        d = wl_display_connect(socket.c_str()); if (!d) return false;
        static const wl_registry_listener rl = {[](void *me, wl_registry *r, uint32_t n, const char *i, uint32_t v) { static_cast<Sign *>(me)->offered(r, n, i, v); }, [](void *me, wl_registry *, uint32_t n) { auto *s = static_cast<Sign *>(me); for (auto &o : s->outs) if (o->id == n && o->out == s->mine) over("broken", "that screen was switched off"); }};
        wl_registry_add_listener(wl_display_get_registry(d), &rl, this); wl_display_roundtrip(d); wl_display_roundtrip(d);
        if (!compositor || !shm || !shell || outs.empty()) { broke("no room for a sign on " + socket); return false; }
        Out *o = outs[0].get(); for (auto &x : outs) if (x->name == first) o = x.get();
        mine = o->out; TALK("the screen: %s, %dx%d, turned %d, size %d", o->name.c_str(), o->w, o->h, o->turn, o->scale); scale = game ? 1 : o->scale; const int high = std::max(480, o->h / std::max(1, scale)); block = std::max(2, int(high / 520. + .5));
        surface = wl_compositor_create_surface(compositor); layer = zwlr_layer_shell_v1_get_layer_surface(shell, surface, mine, ZWLR_LAYER_SHELL_V1_LAYER_OVERLAY, "legion-eye");
        if (above) kde_lockscreen_overlay_v1_allow(above, surface);             // over KDE's lock, too
        static const zwlr_layer_surface_v1_listener ll = {[](void *me, zwlr_layer_surface_v1 *l, uint32_t n, uint32_t, uint32_t) { zwlr_layer_surface_v1_ack_configure(l, n); static_cast<Sign *>(me)->placed = true; static_cast<Sign *>(me)->draw(); }, [](void *, zwlr_layer_surface_v1 *) { over("broken", "the sign was taken away"); }};         // no sign, no picture
        zwlr_layer_surface_v1_add_listener(layer, &ll, this); zwlr_layer_surface_v1_set_anchor(layer, ZWLR_LAYER_SURFACE_V1_ANCHOR_TOP | ZWLR_LAYER_SURFACE_V1_ANCHOR_RIGHT); zwlr_layer_surface_v1_set_margin(layer, 4 * block, 4 * block, 0, 0); zwlr_layer_surface_v1_set_exclusive_zone(layer, -1);
        measure(); wl_surface_commit(surface); wl_display_flush(d);
        int64_t drew = now_ms();
        for (const int64_t end = now_ms() + 4000; !shown && !ending && now_ms() < end;) {
            wl_display_flush(d); if (ready(wl_display_get_fd(d), POLLIN, std::min(end, now_ms() + 100))) { if (wl_display_dispatch(d) < 0) { broke(std::string("the sign: ") + strerror(wl_display_get_error(d))); return false; } } else wl_display_dispatch_pending(d);
            if (now_ms() - drew > 700) { drew = now_ms(); TALK("the sign once more, %s", placed ? "it was placed" : "never placed"); if (placed) draw(); else wl_surface_commit(surface); }          // gamescope swallows it, one time in some hundred
        }
        born = now_ms(); return shown;
    }
    // Asks KDE for its screen. The answer is the number of a stream.
    bool cast() {
        if (!caster) return false;
        static const zkde_screencast_stream_unstable_v1_listener sl = {[](void *, zkde_screencast_stream_unstable_v1 *) { over("broken", "KDE closed its stream"); }, [](void *me, zkde_screencast_stream_unstable_v1 *, uint32_t n) { static_cast<Sign *>(me)->node = n; }, [](void *me, zkde_screencast_stream_unstable_v1 *, const char *e) { broke(std::string("KDE says no: ") + e); static_cast<Sign *>(me)->refused = true; }, [](void *, zkde_screencast_stream_unstable_v1 *, uint32_t, uint32_t) {}};
        stream = zkde_screencast_unstable_v1_stream_output(caster, mine, ZKDE_SCREENCAST_UNSTABLE_V1_POINTER_EMBEDDED); zkde_screencast_stream_unstable_v1_add_listener(stream, &sl, this);
        for (const int64_t end = now_ms() + 3000; !node && !refused && now_ms() < end;) { wl_display_flush(d); if (ready(wl_display_get_fd(d), POLLIN, end) && wl_display_dispatch(d) < 0) return false; }
        return node;
    }
    // How large this screen is as one sees it: the Go's own panel lies on its side.
    std::pair<int, int> size() const { for (const auto &o : outs) if (o->out == mine) return o->turn & 1 ? std::pair{o->h, o->w} : std::pair{o->w, o->h}; return {0, 0}; }
    void tick() { if (!small && !claude && now_ms() - born > 7000) { small = true; measure(); wl_surface_commit(surface); wl_display_flush(d); } }          // first with words, then only the eye
private:
    struct Out { wl_output *out; uint32_t id; int w = 0, h = 0, scale = 1, turn = 0; std::string name; };
    void offered(wl_registry *r, uint32_t n, const char *i, uint32_t v) {
        auto is = [&](const wl_interface &f) { return !strcmp(i, f.name); };
        if (is(wl_compositor_interface)) compositor = static_cast<wl_compositor *>(wl_registry_bind(r, n, &wl_compositor_interface, std::min(v, 4u)));
        else if (is(wl_shm_interface)) shm = static_cast<wl_shm *>(wl_registry_bind(r, n, &wl_shm_interface, 1));
        else if (is(zwlr_layer_shell_v1_interface)) shell = static_cast<zwlr_layer_shell_v1 *>(wl_registry_bind(r, n, &zwlr_layer_shell_v1_interface, 1));
        else if (is(zkde_screencast_unstable_v1_interface)) caster = static_cast<zkde_screencast_unstable_v1 *>(wl_registry_bind(r, n, &zkde_screencast_unstable_v1_interface, std::min(v, 4u)));
        else if (is(kde_lockscreen_overlay_v1_interface)) above = static_cast<kde_lockscreen_overlay_v1 *>(wl_registry_bind(r, n, &kde_lockscreen_overlay_v1_interface, 1));
        else if (is(kde_output_order_v1_interface)) { static const kde_output_order_v1_listener ol = {[](void *me, kde_output_order_v1 *, const char *name) { auto *s = static_cast<Sign *>(me); if (s->first.empty()) s->first = name; }, [](void *, kde_output_order_v1 *) {}}; kde_output_order_v1_add_listener(static_cast<kde_output_order_v1 *>(wl_registry_bind(r, n, &kde_output_order_v1_interface, 1)), &ol, this); }
        else if (is(wl_seat_interface) && !seat) { seat = static_cast<wl_seat *>(wl_registry_bind(r, n, &wl_seat_interface, 1)); static const wl_seat_listener el = {[](void *me, wl_seat *s, uint32_t c) { static_cast<Sign *>(me)->fingers(s, c); }, [](void *, wl_seat *, const char *) {}}; wl_seat_add_listener(seat, &el, this); }
        else if (is(wl_output_interface)) {
            auto o = std::make_unique<Out>(); o->id = n; o->out = static_cast<wl_output *>(wl_registry_bind(r, n, &wl_output_interface, std::min(v, 4u)));
            static const wl_output_listener ol = {[](void *o, wl_output *, int32_t, int32_t, int32_t, int32_t, int32_t, const char *, const char *, int32_t t) { static_cast<Out *>(o)->turn = t; }, [](void *o, wl_output *, uint32_t f, int32_t w, int32_t h, int32_t) { if (f & 1) { static_cast<Out *>(o)->w = w; static_cast<Out *>(o)->h = h; } }, [](void *, wl_output *) {}, [](void *o, wl_output *, int32_t s) { static_cast<Out *>(o)->scale = s; }, [](void *o, wl_output *, const char *s) { static_cast<Out *>(o)->name = s; }, [](void *, wl_output *, const char *) {}};
            wl_output_add_listener(o->out, &ol, o.get()); outs.push_back(std::move(o));
        }
    }
    // A press on the eye closes it. Only on the desktop: over a game no window gets fingers.
    void fingers(wl_seat *s, uint32_t can) {
        if (can & WL_SEAT_CAPABILITY_POINTER && !pointer) { pointer = wl_seat_get_pointer(s); static const wl_pointer_listener pl = [] { wl_pointer_listener l{}; l.enter = [](void *, wl_pointer *, uint32_t, wl_surface *, wl_fixed_t, wl_fixed_t) {}; l.leave = [](void *, wl_pointer *, uint32_t, wl_surface *) {}; l.motion = [](void *, wl_pointer *, uint32_t, wl_fixed_t, wl_fixed_t) {}; l.button = [](void *, wl_pointer *, uint32_t, uint32_t, uint32_t, uint32_t on) { if (on) over("stopped"); }; l.axis = [](void *, wl_pointer *, uint32_t, uint32_t, wl_fixed_t) {}; return l; }(); wl_pointer_add_listener(pointer, &pl, nullptr); }
        if (can & WL_SEAT_CAPABILITY_TOUCH && !touch) { touch = wl_seat_get_touch(s); static const wl_touch_listener tl = [] { wl_touch_listener l{}; l.down = [](void *, wl_touch *, uint32_t, uint32_t, wl_surface *, int32_t, wl_fixed_t, wl_fixed_t) { over("stopped"); }; l.up = [](void *, wl_touch *, uint32_t, uint32_t, int32_t) {}; l.motion = [](void *, wl_touch *, uint32_t, int32_t, wl_fixed_t, wl_fixed_t) {}; l.frame = [](void *, wl_touch *) {}; l.cancel = [](void *, wl_touch *) {}; return l; }(); wl_touch_add_listener(touch, &tl, nullptr); }
    }
    std::vector<std::string> words() const { return small ? std::vector<std::string>{} : std::vector<std::string>{claude ? "Claude is looking" : "Seen on " + by, !game ? "Touch the eye to close it" : buttons ? "Both volume buttons close it" : claude ? "It ends by itself" : "Close it on " + by}; }
    void measure() { size_t n = 0; for (const auto &s : words()) n = std::max(n, s.size()); w = (4 + 11 + (n ? 4 + int(n) * 6 : 0) + (n ? 0 : 0)) * block; h = (n ? 21 : 11) * block; zwlr_layer_surface_v1_set_size(layer, uint32_t(w), uint32_t(h)); }
    void draw() {
        const int bw = w * scale, bh = h * scale, b = block * scale; const size_t size = size_t(bw) * size_t(bh) * 4;
        const int fd = memfd_create("legion-sign", MFD_CLOEXEC); if (fd < 0 || ftruncate(fd, off_t(size))) return over("broken", "no memory for the sign");
        auto *px = static_cast<uint32_t *>(mmap(nullptr, size, PROT_READ | PROT_WRITE, MAP_SHARED, fd, 0)); if (px == MAP_FAILED) { close(fd); return over("broken", "no memory for the sign"); }
        auto fill = [&](int x, int y, int fw, int fh, uint32_t c) { for (int j = std::max(0, y); j < std::min(bh, y + fh); ++j) for (int i = std::max(0, x); i < std::min(bw, x + fw); ++i) px[j * bw + i] = c; };
        fill(0, 0, bw, bh, 0xe609070b); fill(0, bh - b, bw, b, 0xff8e1e2a);
        for (int y = 0; y < 7; ++y) for (int x = 0; x < 11; ++x) if (const uint32_t c = ink(EYE[y][x])) fill((2 + x) * b, ((small ? 2 : 7) + y) * b - (small ? b / 2 : 0), b, b, c);
        const auto all = words();
        for (size_t l = 0; l < all.size(); ++l) for (size_t n = 0; n < all[l].size(); ++n) { const uint8_t c = uint8_t(all[l][n]); if (c >= 32 && c < 127) for (int y = 0; y < 7; ++y) for (int x = 0; x < 5; ++x) if (LETTERS[c - 32][y] >> (4 - x) & 1) fill((17 + int(n) * 6 + x) * b, (2 + int(l) * 9 + y + hangs(c)) * b, b, b, l ? 0xff9a8c88 : 0xfff0e6d6); }
        munmap(px, size);
        wl_shm_pool *pool = wl_shm_create_pool(shm, fd, int32_t(size)); wl_buffer *buffer = wl_shm_pool_create_buffer(pool, 0, bw, bh, bw * 4, WL_SHM_FORMAT_ARGB8888); wl_shm_pool_destroy(pool); close(fd);
        static const wl_buffer_listener bl = {[](void *, wl_buffer *b) { wl_buffer_destroy(b); }}; wl_buffer_add_listener(buffer, &bl, nullptr);
        wl_surface_set_buffer_scale(surface, scale); wl_surface_attach(surface, buffer, 0, 0); wl_surface_damage(surface, 0, 0, w, h);
        static const wl_callback_listener cl = {[](void *me, wl_callback *c, uint32_t) { wl_callback_destroy(c); static_cast<Sign *>(me)->shown = true; }}; wl_callback_add_listener(wl_surface_frame(surface), &cl, this);
        wl_surface_commit(surface); wl_display_flush(d);
    }
    wl_compositor *compositor = nullptr; wl_shm *shm = nullptr; zwlr_layer_shell_v1 *shell = nullptr; kde_lockscreen_overlay_v1 *above = nullptr; zkde_screencast_unstable_v1 *caster = nullptr; zkde_screencast_stream_unstable_v1 *stream = nullptr; wl_seat *seat = nullptr; wl_pointer *pointer = nullptr; wl_touch *touch = nullptr;
    wl_surface *surface = nullptr; zwlr_layer_surface_v1 *layer = nullptr; wl_output *mine = nullptr; std::vector<std::unique_ptr<Out>> outs; std::string first; int w = 0, h = 0, block = 3, scale = 1; bool small = false, placed = false;
public:
    int64_t born = 0;
};

// Both volume buttons together close it, everywhere: they are on the Go itself, so whoever holds it always can.
class Volume {
public:
    Volume() {
        for (int i = 0; i < 64; ++i) {
            const std::string e = "event" + std::to_string(i); char real[PATH_MAX]; if (!realpath(("/sys/class/input/" + e).c_str(), real) || strstr(real, "/devices/virtual/")) continue;
            const int fd = open(("/dev/input/" + e).c_str(), O_RDONLY | O_NONBLOCK | O_CLOEXEC); if (fd < 0) continue;
            unsigned long k[KEY_MAX / (8 * sizeof(long)) + 1] = {}; auto has = [&](int c) { return k[size_t(c) / (8 * sizeof(long))] >> (size_t(c) % (8 * sizeof(long))) & 1; };
            if (ioctl(fd, EVIOCGBIT(EV_KEY, sizeof k), k) >= 0 && has(KEY_VOLUMEUP) && has(KEY_VOLUMEDOWN)) fds.push_back(fd); else close(fd);
        }
    }
    ~Volume() { for (int f : fds) close(f); }
    void read_(int fd) { input_event e; while (read(fd, &e, sizeof e) == ssize_t(sizeof e)) if (e.type == EV_KEY && (e.code == KEY_VOLUMEUP || e.code == KEY_VOLUMEDOWN)) { bool &b = e.code == KEY_VOLUMEUP ? up : dn; b = e.value; if (up && dn) over("stopped"); } }
    std::vector<int> fds;
private:
    bool up = false, dn = false;
};

// The game on this Go comes first: a look costs the graphics chip up to 7 % at 60 pictures a second (counted by the kernel). While
// the chip has nothing left to give and the one who looks only watches, 30 have to do. Whoever plays from there gets all of them.
class Busy {
public:
    Busy() { for (int i = 0; i < 4 && fd < 0; ++i) fd = open(("/sys/class/drm/card" + std::to_string(i) + "/device/gpu_busy_percent").c_str(), O_RDONLY | O_CLOEXEC); }
    ~Busy() { if (fd >= 0) close(fd); }
    int64_t pressed = 0;
    bool easy(int64_t t) {
        if (t - looked < 250 || fd < 0) return now;
        looked = t; char b[8] = {}; if (pread(fd, b, sizeof b - 1, 0) <= 0) return now;
        level += (atoi(b) - level) / 8;                                         // about the last two seconds
        if (now ? level < 88 || t - pressed < 10000 : level > 96 && t - pressed > 10000) { now = !now; TALK("%s", now ? "the game needs the chip: 30 a second" : "room again"); }
        return now;
    }
private:
    int fd = -1; int64_t looked = 0; double level = 50; bool now = false;
};

// ------------------------------------------------------------------ one look
// What shows this Go's screen right now. Names prove nothing: the desktop may be wayland-0 or wayland-1, and whoever ended leaves
// its socket behind. So each one is called, and the kernel says who is at the other end.
struct World { std::string name; bool game = false; explicit operator bool() const { return !name.empty(); } };
static std::string called(pid_t p) { std::ifstream f("/proc/" + std::to_string(p) + "/comm"); std::string s; std::getline(f, s); return s; }
static pid_t behind(const std::string &path) {
    sockaddr_un a{}; a.sun_family = AF_UNIX; if (path.size() >= sizeof a.sun_path) return 0; memcpy(a.sun_path, path.c_str(), path.size());
    const int fd = socket(AF_UNIX, SOCK_STREAM | SOCK_CLOEXEC | SOCK_NONBLOCK, 0); ucred who{}; socklen_t n = sizeof who;
    const bool there = fd >= 0 && !connect(fd, reinterpret_cast<sockaddr *>(&a), sizeof a) && !getsockopt(fd, SOL_SOCKET, SO_PEERCRED, &who, &n) && who.uid == getuid(); if (fd >= 0) close(fd);
    return there ? who.pid : 0;
}
static bool inside_game_mode(pid_t p) {                                         // a desktop in a window of Game Mode isn't this Go's screen
    for (int n = 0; p > 1 && n < 40; ++n) {
        std::ifstream f("/proc/" + std::to_string(p) + "/stat"); std::string s; std::getline(f, s); const size_t e = s.rfind(')'); int up = 0; if (e == std::string::npos || sscanf(s.c_str() + e + 1, " %*c %d", &up) != 1) return false;
        if (!called(p = up).rfind("gamescope", 0)) return true;
    }
    return false;
}
static World world(const std::string &run) {
    auto find = [&](const char *kind, const char *hint, const char *whose) -> std::string {
        std::vector<std::string> all; const char *h = getenv(hint); if (h && !strchr(h, '/')) all.push_back(h);
        std::vector<std::string> rest; if (GDir *d = g_dir_open(run.c_str(), 0, nullptr)) { while (const char *f = g_dir_read_name(d)) if (all.empty() || all[0] != f) rest.push_back(f); g_dir_close(d); } std::sort(rest.begin(), rest.end()); all.insert(all.end(), rest.begin(), rest.end());
        for (const auto &n : all) {
            if (n.rfind(kind, 0) || n.size() == strlen(kind) || n.find_first_not_of("0123456789", strlen(kind)) != std::string::npos) continue;
            const pid_t p = behind(run + "/" + n); const std::string c = p ? called(p) : ""; const bool right = !c.rfind(whose, 0) && !(kind[0] == 'w' && inside_game_mode(p));
            static std::map<std::string, std::string> told; if (const std::string t = p ? c : "nobody there"; told[n] != t) { told[n] = t; TALK("%s: %s", n.c_str(), t.c_str()); }         // said once, not at each try
            if (right) return n;
        }
        return {};
    };
    if (const std::string n = find("wayland-", "WAYLAND_DISPLAY", "kwin_wayland"); !n.empty()) return {n, false};
    return {find("gamescope-", "GAMESCOPE_WAYLAND_DISPLAY", "gamescope"), true};
}
static int call(const Flat &job) {
    const int fd = socket(AF_INET, SOCK_STREAM | SOCK_CLOEXEC | SOCK_NONBLOCK, 0); sockaddr_in a{}; a.sin_family = AF_INET; a.sin_port = htons(uint16_t(number(job, "port", 1, 65535, 0)));
    if (fd < 0 || inet_pton(AF_INET, word(job, "host").c_str(), &a.sin_addr) != 1) return -1;
    int bad = 0; socklen_t n = sizeof bad;
    if ((connect(fd, reinterpret_cast<sockaddr *>(&a), sizeof a) && errno != EINPROGRESS) || !ready(fd, POLLOUT, now_ms() + 5000) || getsockopt(fd, SOL_SOCKET, SO_ERROR, &bad, &n) || bad) { close(fd); return -1; }
    const int one = 1; setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &one, sizeof one);
    if (const std::string door = word(job, "door"); !door.empty()) {            // the PC listens where it always does
        const int64_t until = now_ms() + 25000; std::string l, first;
        if (!say(fd, "GET " + door + " HTTP/1.1\r\nHost: " + word(job, "host") + ":" + word(job, "port") + "\r\nConnection: Upgrade\r\nUpgrade: legion-sight\r\n\r\n", until) || !one_line(fd, first, until, 2000)) { close(fd); return -1; }
        do if (!one_line(fd, l, until, 2000)) { close(fd); return -1; } while (l != "\r" && !l.empty());
        if (first.find(" 101 ") == std::string::npos) { close(fd); return -1; }
    }
    return fd;
}

int main(int argc, char **argv) {
    leave_nothing(); signal(SIGPIPE, SIG_IGN); setvbuf(stdout, nullptr, _IOLBF, 0); bell = eventfd(0, EFD_NONBLOCK | EFD_CLOEXEC);
    for (const int n : {SIGTERM, SIGINT, SIGHUP}) signal(n, [](int) { const char *none = nullptr; ending.compare_exchange_strong(none, "stopped"); const uint64_t one = 1; (void)!write(bell, &one, sizeof one); });
    auto end = [](const char *why, const char *where = "") {
        if (*where) broke(where);
        std::string at; { const std::lock_guard l(faultLock); for (const char c : fault) if (at.size() < 200) at += uint8_t(c) < 32 || c == '"' || c == '\\' ? ' ' : c; }
        if (at.empty()) printf("{\"state\": \"over\", \"why\": \"%s\"}\n", why); else printf("{\"state\": \"over\", \"why\": \"%s\", \"at\": \"%s\"}\n", why, at.c_str());
        return 1; };
    std::string s; for (char c; s.size() < 8192 && read(0, &c, 1) == 1 && c != '\n';) s += c;
    Flat job; if (!flat(s, job)) return end("broken", "no job");
    const char *r = getenv("XDG_RUNTIME_DIR"); const std::string run = r ? r : "";
    if (job.count("world")) { const World w = world(run); printf("{\"world\": \"%s\", \"game\": %s}\n", w.name.c_str(), w && w.game ? "true" : "false"); return 0; }         // only which one it would be
    if (below_claude()) { fputs("Only the owner can show or see a screen, not Claude.\n", stderr); return end("refused"); }
    std::fill(s.begin(), s.end(), 0);
    const std::string id = word(job, "id"); const Bytes key = unhex(word(job, "key")); if (!hexes(id, 32) || key.size() != 32) return end("broken", "a job without a key");
    gst_init(&argc, &argv);

    Line line(Pad, Bye); const int fd = call(job); if (fd < 0) return end("unreached", "nobody answers where the window should be");
    if (!greet(fd, id, key)) { close(fd); return end("broken", "a stranger answered, or nobody"); }               // whoever is there is not who the PC meant. Nothing was looked at yet
    line.begin(fd);
    TALK("greeted");
    // The change from Game Mode to the desktop and back takes a while, and there is no screen in between.
    World here = world(run);
    if (!here) {
        for (int64_t until = now_ms() + 15000, told = 0; !(here = world(run)) && !ending && now_ms() < until;) {
            if (now_ms() - told > 1000) { told = now_ms(); line.tell(Word, "{\"state\": \"wait\", \"words\": \"Your Go has no picture just now. One moment.\"}"); }
            for (const int64_t t = now_ms() + 400; now_ms() < t && !ending; usleep(20000)) if (!line.push() || !line.pull([](uint8_t kind, uint8_t, uint64_t, const char *, size_t) { if (kind == Bye) over("left"); })) over("left");
        }
        if (here) { usleep(1500000); line.tell(Word, "{\"state\": \"ok\", \"words\": \"\"}"); }                // it still has to set itself up
    }
    if (ending) return end(ending);
    if (!here) return end("broken", "neither a desktop nor Game Mode is alive here");
    const bool game = here.game; TALK("this Go shows %s, %s", game ? "Game Mode" : "the desktop", here.name.c_str());
    const bool claude = job.count("claude");                                    // it gets a few single pictures: no film, no sound, and not a finger on anything
    Volume volume; Sign sign; sign.by = word(job, "by"); sign.game = game; sign.claude = claude; sign.buttons = !volume.fds.empty(); if (!sign.open(here.name)) return end("broken", "the sign can't be shown");
    TALK("the sign is up");
    Hands hands; Busy busy;
    int code = 0;
    {
        Film film(line, job); film.where = game ? "game" : "desktop"; film.steers = hands.may && !claude; film.modes = job.count("modes") && !claude; if (!claude) hands.ready_();
        Pipes pipes(film, line); const bool pipe = pipes.open(); film.sounds = pipe && !claude; if (!pipe) TALK("no PipeWire here"); if (!film.start()) return end("broken", "the film can't start"); TALK("the film is ready, %s", film.codec_().c_str());
        Shots shots(film, line);
        if (game ? !shots.open(run, here.name) : !(pipe && sign.cast())) return end("broken", game ? "Game Mode gives no picture" : pipe ? "KDE gives no picture" : "PipeWire doesn't answer, and KDE's picture comes through it");
        TALK("asked for the picture"); if (!game) pipes.watch(sign.node, sign.size());
        if (film.sounds) pipes.listen();
        GDBusConnection *bus = g_bus_get_sync(G_BUS_TYPE_SESSION, nullptr, nullptr);                         // or it goes dark while somebody only watches. It ends with this program
        if (bus && !game && !claude) g_dbus_connection_call(bus, "org.freedesktop.PowerManagement.Inhibit", "/org/freedesktop/PowerManagement/Inhibit", "org.freedesktop.PowerManagement.Inhibit", "Inhibit", g_variant_new("(ss)", "Legion", ("Seen on " + word(job, "by")).c_str()), nullptr, G_DBUS_CALL_FLAGS_NONE, 2000, nullptr, nullptr, nullptr);
        static Line *tells = &line;
        static const auto lock = [](GVariant *v) { gboolean on = FALSE; if (v && g_variant_is_of_type(v, G_VARIANT_TYPE("(b)"))) g_variant_get(v, "(b)", &on); tells->tell(Word, on ? "{\"state\": \"locked\", \"words\": \"Your Go is locked. Unlock it here.\"}" : "{\"state\": \"ok\", \"words\": \"\"}"); };
        if (bus && !game) {
            g_dbus_connection_signal_subscribe(bus, nullptr, "org.freedesktop.ScreenSaver", "ActiveChanged", nullptr, nullptr, G_DBUS_SIGNAL_FLAGS_NONE, [](GDBusConnection *, const char *, const char *, const char *, const char *, GVariant *v, gpointer) { lock(v); }, nullptr, nullptr);
            if (GVariant *v = g_dbus_connection_call_sync(bus, "org.freedesktop.ScreenSaver", "/org/freedesktop/ScreenSaver", "org.freedesktop.ScreenSaver", "GetActive", nullptr, nullptr, G_DBUS_CALL_FLAGS_NO_AUTO_START, 1000, nullptr, nullptr)) { gboolean on; if (g_variant_is_of_type(v, G_VARIANT_TYPE("(b)"))) { g_variant_get(v, "(b)", &on); if (on) lock(v); } g_variant_unref(v); }
        }
        printf("{\"state\": \"on\", \"game\": %s}\n", game ? "true" : "false"); std::string told;
        const int wl = wl_display_get_fd(sign.d); int64_t spoke = now_ms();
        // Whoever looks and says "beats" gives a sign of life every quarter of a second while something is held. So a second and a quarter without a word is a silence, and no hiccup of the Wi-Fi. beats: how many of the
        // numbers in a ping are a millisecond. least: what the quickest of them needed to get here, which is only a difference between two clocks. One that comes about as quickly was sent just now, and all that was
        // on its way before it is known
        double beats = 0, least = 0; int64_t beat = 0, again = 0; bool sure = false;
        while (!ending) {
            while (wl_display_prepare_read(sign.d)) wl_display_dispatch_pending(sign.d);
            wl_display_flush(sign.d);
            std::vector<pollfd> p{{fd, short(POLLIN | (line.full() ? POLLOUT : 0)), 0}, {line.poke, POLLIN, 0}, {wl, POLLIN, 0}, {0, POLLIN, 0}, {bell, POLLIN, 0}}; for (const int v : volume.fds) p.push_back({v, POLLIN, 0});
            poll(p.data(), p.size(), 8);
            if (p[2].revents) { if (wl_display_read_events(sign.d) < 0) over("broken", "the desktop or Game Mode ended"); } else wl_display_cancel_read(sign.d);
            if (wl_display_dispatch_pending(sign.d) < 0) over("broken", "the desktop or Game Mode ended");
            if (!line.push()) over("left");
            if (p[0].revents && !line.pull([&](uint8_t kind, uint8_t, uint64_t, const char *b, size_t n) {
                if (claude && kind != Ping && kind != Seen && kind != Bye) return over("refused", "a Claude wanted more than to look");
                if (kind == Pad || kind == Point || kind == Roll || kind == Key) busy.pressed = now_ms();
                switch (kind) {
                case Ping: if (n == 8) { line.tell(Echo, b, 8); if (beats > 0) { const int64_t t = now_ms(); const double way = double(now_us()) / 1000 - double(get64(b)) / beats; least = beat ? std::min(least + double(t - beat) / 1000, way) : way; beat = t; sure = way - least < 250; } } break;         // the two clocks don't go quite alike, so it may slowly become more
                case Seen: if (n == 8) film.seen(get64(b)); break;
                case Pad: if (n == 14) hands.buttons(b); break;
                case Point: hands.fingers(b, n); break;
                case Roll: hands.roll(b, n); break;
                case Key: if (n == 3) hands.key(get16(b), b[2]); break;
                case Text: hands.type(std::string(b, n)); break;
                case Wish: { Flat f; if (flat(std::string(b, n), f)) { film.wish(f); if (f.count("sound")) pipes.mute = word(f, "sound") == "false"; if (f.count("beats")) beats = std::clamp(atof(word(f, "beats").c_str()), 0., 1e9);
                    if (const std::string to = word(f, "to"); to == "game" || to == "desktop") { printf("{\"to\": \"%s\", \"sure\": %s}\n", to.c_str(), word(f, "sure") == "true" ? "true" : "false"); } } break; }        // the service does that
                case Bye: over("left"); break; } })) over("left");
            if (p[3].revents) {                                                 // the service wants an end, or is gone itself. Or it knows whether a game runs, or has a word for whoever looks
                char c[1024]; const ssize_t n = read(0, c, sizeof c); if (n <= 0) over(claude ? "left" : "stopped"); else told.append(c, size_t(n));
                for (size_t at; (at = told.find('\n')) != std::string::npos; told.erase(0, at + 1)) if (Flat f; flat(told.substr(0, at), f)) { if (f.count("state")) line.tell(Word, told.substr(0, at)); else if (f.count("playing")) film.plays(word(f, "playing") == "true"); }
                if (told.size() > 4000) told.clear(); }
            for (size_t i = 5; i < p.size(); ++i) if (p[i].revents) volume.read_(p[i].fd);
            if (now_ms() - line.heard > QUIET) over("broken", "the one who looks went silent");
            if (const int64_t t = now_ms(); beats > 0 && !claude) {
                if (t - line.heard > SILENT) { again = 0; if (!hands.quiet && hands.holds(game || film.playing)) { TALK("silence: let go of everything"); hands.hush(game || film.playing); } }
                else if (hands.quiet) { if (!again) again = t; if (sure || t - again > 1000) { TALK("the line is back"); hands.back(); } }
                sure = false; }
            while (g_main_context_iteration(nullptr, FALSE)) {}
            if (!game) pipes.follow(sign.size());
            film.easy = busy.easy(now_ms()); film.tick(); hands.tick(); sign.tick();
            if (film.enough() && !line.full() && now_ms() - sign.born > 3500) over("done");         // nobody is looked at for a moment too short to notice
            if (now_ms() - spoke > 1000) { spoke = now_ms(); TALK("%ld pictures of %ld the screen gave, %ld left out, %ld KB, shown after %.1f ms", film.count.made.load(), film.count.came.load(), film.count.left.load(), film.count.bytes.load() / 1024, double(film.late) / 1000. / double(std::max<int64_t>(1, film.shown))); film.count.bytes = 0; film.late = film.shown = 0; }
        }
        hands.let_go();
        if (strcmp(ending, "left") && strcmp(ending, "broken")) { line.tell(Word, std::string("{\"state\": \"bye\", \"why\": \"") + ending.load() + "\", \"words\": \"\"}"); for (const int64_t t = now_ms() + 200; line.full() && now_ms() < t && line.push();) usleep(5000); }
        if (bus) g_object_unref(bus);
        if (!claude) { film.sum.gave(film.count.came.load(), film.count.left.load()); puts(film.sum.json().c_str()); }
    }                                                                           // here the capture ends; the sign goes after it
    // After a Claude it stays long enough to be noticed, whoever hung up. Unless somebody here has just closed it.
    while (claude && strcmp(ending, "stopped") && now_ms() - sign.born < 3500 && wl_display_roundtrip(sign.d) >= 0) usleep(50000);
    end(ending); return code;
}
