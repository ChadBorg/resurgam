// Between Java (Engine.java) and the two C libraries: Moonlight's engine, which speaks with Apollo on the PC, and Opus for the sound of our own line.
// One look at a time. The engine calls from threads of its own; whatever Java throws there is noted and taken as "didn't work".
#include <jni.h>
#include <pthread.h>
#include <stdarg.h>
#include <stdio.h>
#include <string.h>
#include <Limelight.h>
#include <opus.h>
#include <opus_multistream.h>

#define NAME(x) Java_org_resurgam_legion_Engine_##x
#define MOST_FRAMES 5760        // 120 ms, the longest that Opus knows

static JavaVM *vm;
static pthread_key_t mine;
static jobject eye;             // who hears of everything, a Engine.Eye
static jmethodID on_setup, on_room, on_sent, on_sound, on_stage, on_begun, on_over, on_rumble, on_poor, on_log;
static OpusMSDecoder *ear;
static OPUS_MULTISTREAM_CONFIGURATION heard;
static jshortArray pcm;

static void leave(void *env) {
    if (env) (*vm)->DetachCurrentThread(vm);
}

static JNIEnv *here(void) {
    JNIEnv *env = NULL;
    if ((*vm)->GetEnv(vm, (void **)&env, JNI_VERSION_1_6) == JNI_OK) return env;
#ifdef __ANDROID__
    if ((*vm)->AttachCurrentThreadAsDaemon(vm, &env, NULL) != JNI_OK) return NULL;
#else
    if ((*vm)->AttachCurrentThreadAsDaemon(vm, (void **)&env, NULL) != JNI_OK) return NULL;
#endif
    pthread_setspecific(mine, env);
    return env;
}

static int threw(JNIEnv *env) {
    if (!(*env)->ExceptionCheck(env)) return 0;
    (*env)->ExceptionClear(env);
    return 1;
}

JNIEXPORT jint JNICALL JNI_OnLoad(JavaVM *v, void *_) {
    vm = v;
    pthread_key_create(&mine, leave);
    return JNI_VERSION_1_6;
}

// ---------------------------------------------------------------- the picture

static int video_setup(int format, int w, int h, int fps, void *_, int flags) {
    JNIEnv *env = here();
    jint r = (*env)->CallIntMethod(env, eye, on_setup, format, w, h, fps);
    return threw(env) ? -1 : r;
}

static int video_take(PDECODE_UNIT u) {
    JNIEnv *env = here();
    jobject room = (*env)->CallObjectMethod(env, eye, on_room, u->fullLength, (jboolean)(u->frameType == FRAME_TYPE_IDR), (jlong)u->presentationTimeUs, (jint)u->frameHostProcessingLatency);
    if (threw(env) || !room) return DR_NEED_IDR;
    char *to = (*env)->GetDirectBufferAddress(env, room);
    int ok = to && (*env)->GetDirectBufferCapacity(env, room) >= u->fullLength, at = 0;
    if (ok) for (PLENTRY e = u->bufferList; e; e = e->next) {
        memcpy(to + at, e->data, e->length);
        at += e->length;
    }
    (*env)->DeleteLocalRef(env, room);
    jboolean taken = (*env)->CallBooleanMethod(env, eye, on_sent, ok ? at : 0);
    return threw(env) || !ok || !taken ? DR_NEED_IDR : DR_OK;
}

// ---------------------------------------------------------------- the sound

static int audio_init(int kind, const POPUS_MULTISTREAM_CONFIGURATION c, void *_, int flags) {
    JNIEnv *env = here();
    int wrong = 0;
    heard = *c;
    ear = opus_multistream_decoder_create(c->sampleRate, c->channelCount, c->streams, c->coupledStreams, c->mapping, &wrong);
    jshortArray a = (*env)->NewShortArray(env, MOST_FRAMES * c->channelCount);
    if (!ear || !a) return -1;
    pcm = (*env)->NewGlobalRef(env, a);
    (*env)->DeleteLocalRef(env, a);
    return 0;
}

static void audio_end(void) {
    JNIEnv *env = here();
    if (ear) opus_multistream_decoder_destroy(ear);
    if (pcm) (*env)->DeleteGlobalRef(env, pcm);
    ear = NULL;
    pcm = NULL;
}

static void audio_take(char *data, int size) {
    JNIEnv *env = here();
    jshort *to = (*env)->GetPrimitiveArrayCritical(env, pcm, NULL);
    if (!to) return;
    int n = opus_multistream_decode(ear, (const unsigned char *)data, size, to, heard.samplesPerFrame > 0 && heard.samplesPerFrame <= MOST_FRAMES ? heard.samplesPerFrame : MOST_FRAMES, 0);
    (*env)->ReleasePrimitiveArrayCritical(env, pcm, to, 0);
    if (n <= 0) return;
    (*env)->CallVoidMethod(env, eye, on_sound, pcm, n);
    threw(env);
}

// ---------------------------------------------------------------- how it is going

static void say_stage(int stage, int wrong, int done) {
    JNIEnv *env = here();
    jstring name = (*env)->NewStringUTF(env, LiGetStageName(stage));
    (*env)->CallVoidMethod(env, eye, on_stage, name, wrong, (jboolean)done);
    threw(env);
    (*env)->DeleteLocalRef(env, name);
}

static void stage_begins(int s) { say_stage(s, 0, 0); }
static void stage_done(int s) { say_stage(s, 0, 1); }
static void stage_failed(int s, int wrong) { say_stage(s, wrong ? wrong : -1, 0); }

static void begun(void) {
    JNIEnv *env = here();
    (*env)->CallVoidMethod(env, eye, on_begun);
    threw(env);
}

static void over(int why) {
    JNIEnv *env = here();
    (*env)->CallVoidMethod(env, eye, on_over, why);
    threw(env);
}

static void rumble(unsigned short pad, unsigned short low, unsigned short high) {
    JNIEnv *env = here();
    (*env)->CallVoidMethod(env, eye, on_rumble, (jint)pad, (jint)low, (jint)high);
    threw(env);
}

static void status(int s) {
    JNIEnv *env = here();
    (*env)->CallVoidMethod(env, eye, on_poor, (jboolean)(s == CONN_STATUS_POOR));
    threw(env);
}

// Its own words, for finding mistakes. Only plain letters: what stands in there came over the network.
static void words(const char *format, ...) {
    char line[256];
    va_list all;
    va_start(all, format);
    vsnprintf(line, sizeof line, format, all);
    va_end(all);
    for (char *c = line; *c; c++) if (*c < 32 || *c > 126) *c = ' ';
    JNIEnv *env = here();
    jstring s = (*env)->NewStringUTF(env, line);
    if (s) (*env)->CallVoidMethod(env, eye, on_log, s);
    threw(env);
    if (s) (*env)->DeleteLocalRef(env, s);
}

// ---------------------------------------------------------------- from Java

static void copy(JNIEnv *env, jbyteArray from, char *to) {
    if (from && (*env)->GetArrayLength(env, from) >= 16) (*env)->GetByteArrayRegion(env, from, 0, 16, (jbyte *)to);
}

JNIEXPORT jstring JNICALL NAME(wishes)(JNIEnv *env, jclass _) {
    return (*env)->NewStringUTF(env, LiGetLaunchUrlQueryParameters());
}

JNIEXPORT jint JNICALL NAME(begin)(JNIEnv *env, jclass _, jobject who, jstring address, jstring version, jstring gfe, jstring session, jint codecs, jint w, jint h, jint fps, jint kbps, jint packet, jint formats, jint slices,
                                   jboolean invalidates, jbyteArray key, jbyteArray iv) {
    jclass c = (*env)->GetObjectClass(env, who);
    on_setup = (*env)->GetMethodID(env, c, "setup", "(IIII)I");
    on_room = (*env)->GetMethodID(env, c, "room", "(IZJI)Ljava/nio/ByteBuffer;");
    on_sent = (*env)->GetMethodID(env, c, "sent", "(I)Z");
    on_sound = (*env)->GetMethodID(env, c, "sound", "([SI)V");
    on_stage = (*env)->GetMethodID(env, c, "stage", "(Ljava/lang/String;IZ)V");
    on_begun = (*env)->GetMethodID(env, c, "begun", "()V");
    on_over = (*env)->GetMethodID(env, c, "over", "(I)V");
    on_rumble = (*env)->GetMethodID(env, c, "rumble", "(III)V");
    on_poor = (*env)->GetMethodID(env, c, "poor", "(Z)V");
    on_log = (*env)->GetMethodID(env, c, "log", "(Ljava/lang/String;)V");
    if ((*env)->ExceptionCheck(env)) return -1;
    if (eye) (*env)->DeleteGlobalRef(env, eye);
    eye = (*env)->NewGlobalRef(env, who);

    SERVER_INFORMATION server;
    STREAM_CONFIGURATION stream;
    DECODER_RENDERER_CALLBACKS video;
    AUDIO_RENDERER_CALLBACKS audio;
    CONNECTION_LISTENER_CALLBACKS listen;
    LiInitializeServerInformation(&server);
    LiInitializeStreamConfiguration(&stream);
    LiInitializeVideoCallbacks(&video);
    LiInitializeAudioCallbacks(&audio);
    LiInitializeConnectionCallbacks(&listen);
    const char *a = (*env)->GetStringUTFChars(env, address, NULL), *v = (*env)->GetStringUTFChars(env, version, NULL), *g = gfe ? (*env)->GetStringUTFChars(env, gfe, NULL) : NULL, *s = session ? (*env)->GetStringUTFChars(env, session, NULL) : NULL;
    server.address = a;
    server.serverInfoAppVersion = v;
    server.serverInfoGfeVersion = g;
    server.rtspSessionUrl = s;
    server.serverCodecModeSupport = codecs;
    stream.width = w;
    stream.height = h;
    stream.fps = fps;
    stream.bitrate = kbps;
    stream.packetSize = packet;
    stream.streamingRemotely = STREAM_CFG_LOCAL;        // the size of the packets is chosen in Java, to fit into Tailscale
    stream.audioConfiguration = AUDIO_CONFIGURATION_STEREO;
    stream.supportedVideoFormats = formats;
    stream.clientRefreshRateX100 = fps * 100;
    stream.colorSpace = COLORSPACE_REC_709;
    stream.colorRange = COLOR_RANGE_LIMITED;
    stream.encryptionFlags = ENCFLG_AUDIO;              // the picture is inside Tailscale, encrypted there already
    copy(env, key, stream.remoteInputAesKey);
    copy(env, iv, stream.remoteInputAesIv);
    video.setup = video_setup;
    video.submitDecodeUnit = video_take;
    video.capabilities = CAPABILITY_DIRECT_SUBMIT | (slices > 1 ? CAPABILITY_SLICES_PER_FRAME(slices) : 0) | (invalidates ? CAPABILITY_REFERENCE_FRAME_INVALIDATION_HEVC | CAPABILITY_REFERENCE_FRAME_INVALIDATION_AV1 : 0);
    audio.init = audio_init;
    audio.cleanup = audio_end;
    audio.decodeAndPlaySample = audio_take;
    audio.capabilities = CAPABILITY_SUPPORTS_ARBITRARY_AUDIO_DURATION;
    listen.stageStarting = stage_begins;
    listen.stageComplete = stage_done;
    listen.stageFailed = stage_failed;
    listen.connectionStarted = begun;
    listen.connectionTerminated = over;
    listen.rumble = rumble;
    listen.connectionStatusUpdate = status;
    listen.logMessage = words;
    int r = LiStartConnection(&server, &stream, &listen, &video, &audio, NULL, 0, NULL, 0);
    (*env)->ReleaseStringUTFChars(env, address, a);
    (*env)->ReleaseStringUTFChars(env, version, v);
    if (g) (*env)->ReleaseStringUTFChars(env, gfe, g);
    if (s) (*env)->ReleaseStringUTFChars(env, session, s);
    return r;
}

JNIEXPORT void JNICALL NAME(halt)(JNIEnv *env, jclass _) { LiInterruptConnection(); }
JNIEXPORT void JNICALL NAME(end)(JNIEnv *env, jclass _) { LiStopConnection(); }
JNIEXPORT void JNICALL NAME(key)(JNIEnv *env, jclass _) { LiRequestIdrFrame(); }
JNIEXPORT jint JNICALL NAME(waiting)(JNIEnv *env, jclass _) { return LiGetPendingAudioDuration(); }
JNIEXPORT jint JNICALL NAME(can)(JNIEnv *env, jclass _) { return (jint)LiGetHostFeatureFlags(); }

JNIEXPORT jint JNICALL NAME(echo)(JNIEnv *env, jclass _) {
    uint32_t ms, spread;
    return LiGetEstimatedRttInfo(&ms, &spread) ? (jint)ms : -1;
}

JNIEXPORT jint JNICALL NAME(arrive)(JNIEnv *env, jclass _, jint buttons, jint can) {
    return LiSendControllerArrivalEvent(0, 1, LI_CTYPE_XBOX, (uint32_t)buttons, (uint16_t)can);
}

JNIEXPORT jint JNICALL NAME(pad)(JNIEnv *env, jclass _, jint buttons, jint lt, jint rt, jint lx, jint ly, jint rx, jint ry) {
    return LiSendMultiControllerEvent(0, 1, buttons, (unsigned char)lt, (unsigned char)rt, (short)lx, (short)ly, (short)rx, (short)ry);
}

JNIEXPORT jint JNICALL NAME(touch)(JNIEnv *env, jclass _, jint what, jint finger, jfloat x, jfloat y) {
    return LiSendTouchEvent((uint8_t)what, (uint32_t)finger, x, y, 0, 0, 0, LI_ROT_UNKNOWN);
}

JNIEXPORT jint JNICALL NAME(moves)(JNIEnv *env, jclass _, jint x, jint y) { return LiSendMouseMoveEvent((short)x, (short)y); }
JNIEXPORT jint JNICALL NAME(points)(JNIEnv *env, jclass _, jint x, jint y, jint w, jint h) { return LiSendMousePositionEvent((short)x, (short)y, (short)w, (short)h); }
JNIEXPORT jint JNICALL NAME(clicks)(JNIEnv *env, jclass _, jint button, jboolean down) { return LiSendMouseButtonEvent(down ? BUTTON_ACTION_PRESS : BUTTON_ACTION_RELEASE, button); }
JNIEXPORT jint JNICALL NAME(rolls)(JNIEnv *env, jclass _, jint x, jint y) { return y ? LiSendHighResScrollEvent((short)y) : LiSendHighResHScrollEvent((short)x); }
JNIEXPORT jint JNICALL NAME(types)(JNIEnv *env, jclass _, jint code, jboolean down, jint with) { return LiSendKeyboardEvent((short)code, down ? KEY_ACTION_DOWN : KEY_ACTION_UP, (char)with); }

JNIEXPORT jint JNICALL NAME(writes)(JNIEnv *env, jclass _, jbyteArray text) {
    char all[1024];
    jsize n = (*env)->GetArrayLength(env, text);
    if (n <= 0 || n > (jsize)sizeof all) return -1;
    (*env)->GetByteArrayRegion(env, text, 0, n, (jbyte *)all);
    return LiSendUtf8TextEvent(all, (unsigned)n);
}

// ---------------------------------------------------------------- Opus for our own line: 48 kHz, stereo

JNIEXPORT jlong JNICALL NAME(ear)(JNIEnv *env, jclass _) {
    int wrong;
    return (jlong)(intptr_t)opus_decoder_create(48000, 2, &wrong);
}

JNIEXPORT jint JNICALL NAME(hear)(JNIEnv *env, jclass _, jlong it, jbyteArray packet, jint size, jshortArray to) {
    unsigned char in[4096];
    if (!it || size < 0 || size > (jint)sizeof in || size > (*env)->GetArrayLength(env, packet)) return -1;
    (*env)->GetByteArrayRegion(env, packet, 0, size, (jbyte *)in);
    int room = (*env)->GetArrayLength(env, to) / 2;
    jshort *out = (*env)->GetPrimitiveArrayCritical(env, to, NULL);
    if (!out) return -1;
    int n = opus_decode((OpusDecoder *)(intptr_t)it, size ? in : NULL, size, out, room, 0);
    (*env)->ReleasePrimitiveArrayCritical(env, to, out, 0);
    return n;
}

JNIEXPORT void JNICALL NAME(deaf)(JNIEnv *env, jclass _, jlong it) { if (it) opus_decoder_destroy((OpusDecoder *)(intptr_t)it); }

JNIEXPORT jlong JNICALL NAME(mouth)(JNIEnv *env, jclass _, jint bits) {
    int wrong;
    OpusEncoder *e = opus_encoder_create(48000, 2, OPUS_APPLICATION_RESTRICTED_LOWDELAY, &wrong);
    if (!e) return 0;
    opus_encoder_ctl(e, OPUS_SET_BITRATE(bits));
    opus_encoder_ctl(e, OPUS_SET_COMPLEXITY(5));
    return (jlong)(intptr_t)e;
}

JNIEXPORT jint JNICALL NAME(speak)(JNIEnv *env, jclass _, jlong it, jshortArray from, jint frames, jbyteArray to) {
    jshort in[960 * 2];
    unsigned char out[4000];
    if (!it || frames < 1 || frames > 960 || (*env)->GetArrayLength(env, from) < frames * 2) return -1;
    (*env)->GetShortArrayRegion(env, from, 0, frames * 2, in);
    int n = opus_encode((OpusEncoder *)(intptr_t)it, in, frames, out, sizeof out);
    if (n > 0 && n <= (*env)->GetArrayLength(env, to)) (*env)->SetByteArrayRegion(env, to, 0, n, (jbyte *)out);
    return n;
}

JNIEXPORT void JNICALL NAME(mute)(JNIEnv *env, jclass _, jlong it) { if (it) opus_encoder_destroy((OpusEncoder *)(intptr_t)it); }
