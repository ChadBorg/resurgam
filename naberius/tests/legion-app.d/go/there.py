#!/usr/bin/python3 -I
"""What arrives on the device that is seen. Runs beside its screen, in a container, never on the real one.
there.py window FOLDER    a black window over everything that writes down what the mouse and the keys do in it: FOLDER/now.json and FOLDER/log
there.py plug HANDS WORLD what legion-eye would press with the kernel's help (LEGION_EYE_HANDS) goes into this world's own door for such things: gamescope or kwin
there.py programs FOLDER FILE  what our own legion_sight.py (FILE) hears of the real KDE about the programs on its desktop: FOLDER/programs
there.py eyes FOLDER EYE  the real legion-eye for a legion.py that runs in another container: over FOLDER/eye.sock"""
import ctypes as c, json, os, select, socket, subprocess, sys, threading, time

P, I, U, L = c.c_void_p, c.c_int, c.c_uint, c.c_ulong


def window(at):
    x = c.CDLL("libX11.so.6"); x.XOpenDisplay.restype = P; d = P(x.XOpenDisplay(None))
    if not d: sys.exit("no X here")
    for f, back, *args in (("XDefaultRootWindow", L, P), ("XCreateSimpleWindow", L, P, L, I, I, U, U, U, L, L), ("XCreateFontCursor", L, P, U), ("XInternAtom", L, P, c.c_char_p, I), ("XDefineCursor", I, P, L, L), ("XSelectInput", I, P, L, c.c_long), ("XMapRaised", I, P, L),
                           ("XSetInputFocus", I, P, L, I, L), ("XStoreName", I, P, L, c.c_char_p), ("XPending", I, P), ("XNextEvent", I, P, P), ("XFlush", I, P), ("XQueryPointer", I, P, L, P, P, P, P, P, P, P), ("XGetWindowProperty", I, P, L, L, c.c_long, c.c_long, I, L, P, P, P, P, P), ("XFree", I, P), ("XDisplayWidth", I, P, I), ("XDisplayHeight", I, P, I),
                           ("XChangeProperty", I, P, L, L, L, I, I, P, I), ("XDestroyWindow", I, P, L), ("XSync", I, P, I)):
        g = getattr(x, f); g.restype, g.argtypes = back, args
    root = x.XDefaultRootWindow(d); w, h = x.XDisplayWidth(d, 0), x.XDisplayHeight(d, 0)
    win = x.XCreateSimpleWindow(d, root, 0, 0, w, h, 0, 0, 0); x.XStoreName(d, win, b"there"); x.XDefineCursor(d, win, x.XCreateFontCursor(d, 68))
    full = (L * 1)(x.XInternAtom(d, b"_NET_WM_STATE_FULLSCREEN", 0)); x.XChangeProperty(d, win, x.XInternAtom(d, b"_NET_WM_STATE", 0), 4, 32, 0, c.byref(full), 1)
    x.XMapRaised(d, x.XCreateSimpleWindow(d, win, w - 60, h - 60, 40, 40, 0, 0, 0xffffff))           # a white spot, to see whether all of the screen comes along
    x.XSelectInput(d, win, 1 | 2 | 4 | 8 | 64 | 0x8000); x.XMapRaised(d, win); x.XSync(d, 0); time.sleep(.5); x.XSetErrorHandler(c.CFUNCTYPE(I, P, P)(lambda *_: 0)); x.XSetInputFocus(d, win, 1, 0)
    shows, event, log = x.XInternAtom(d, b"GAMESCOPE_CURSOR_VISIBLE_FEEDBACK", 0), (c.c_ubyte * 192)(), open(at + "/log", "a", buffering=1)
    while True:
        while x.XPending(d):
            x.XNextEvent(d, event); kind = c.cast(event, c.POINTER(I))[0]; which = c.cast(c.addressof(event) + 84, c.POINTER(U))[0]        # XKeyEvent.keycode, XButtonEvent.button
            if kind in (2, 3): log.write(f"{'key' if kind == 2 else 'let go'} {which - 8}\n")
            elif kind in (4, 5) and (which < 4 or kind == 4): log.write(f"{'press' if kind == 4 else 'release'} {which}\n")
        a, b, i, m = L(), L(), [I() for _ in range(4)], U(); x.XQueryPointer(d, win, c.byref(a), c.byref(b), *map(c.byref, i), c.byref(m)); seen = None
        kind, form, n, rest, data = L(), I(), L(), L(), P()
        if not x.XGetWindowProperty(d, root, shows, 0, 1, 0, 6, c.byref(kind), c.byref(form), c.byref(n), c.byref(rest), c.byref(data)) and data:
            if n.value: seen = bool(c.cast(data, c.POINTER(L))[0])
            x.XFree(data)
        with open(at + "/now.new", "w") as f:
            json.dump({"x": i[2].value, "y": i[3].value, "w": w, "h": h, "down": m.value >> 8 & 7, "seen": seen}, f)
        os.replace(at + "/now.new", at + "/now.json"); time.sleep(.02)


def plug(hands, world):
    e = c.CDLL("libei.so.1")
    for f, back, *args in (("ei_new_sender", P, P), ("ei_configure_name", None, P, c.c_char_p), ("ei_setup_backend_socket", I, P, c.c_char_p), ("ei_setup_backend_fd", I, P, I), ("ei_get_fd", I, P), ("ei_dispatch", None, P), ("ei_get_event", P, P), ("ei_event_get_type", I, P), ("ei_event_get_seat", P, P), ("ei_event_get_device", P, P), ("ei_event_unref", P, P),
                           ("ei_device_ref", P, P), ("ei_device_start_emulating", None, P, c.c_uint32), ("ei_device_has_capability", c.c_bool, P, I), ("ei_device_pointer_motion", None, P, c.c_double, c.c_double), ("ei_device_button_button", None, P, c.c_uint32, c.c_bool), ("ei_device_scroll_discrete", None, P, c.c_int32, c.c_int32), ("ei_device_keyboard_key", None, P, c.c_uint32, c.c_bool), ("ei_device_frame", None, P, c.c_uint64), ("ei_now", c.c_uint64, P)):
        g = getattr(e, f); g.restype, g.argtypes = back, args
    ei = P(e.ei_new_sender(None)); e.ei_configure_name(ei, b"there")
    if world == "gamescope":
        bad = e.ei_setup_backend_socket(ei, next(n for n in sorted(os.listdir(os.environ["XDG_RUNTIME_DIR"])) if n.startswith("gamescope-") and n.endswith("-ei")).encode())
    else:
        from gi.repository import Gio, GLib
        bus = Gio.bus_get_sync(Gio.BusType.SESSION); got, fds = bus.call_with_unix_fd_list_sync("org.kde.KWin", "/org/kde/KWin/EIS/RemoteDesktop", "org.kde.KWin.EIS.RemoteDesktop", "connectToEIS", GLib.Variant("(i)", (3,)), None, 0, 5000, None, None); bad = e.ei_setup_backend_fd(ei, fds.get(got.unpack()[0]))
    if bad: sys.exit(f"no way in: {bad}")
    have = {}; hear = select.poll(); hear.register(e.ei_get_fd(ei), select.POLLIN)
    def world_says(ms):
        hear.poll(ms); e.ei_dispatch(ei)
        while ev := e.ei_get_event(ei):
            ev = P(ev); kind = e.ei_event_get_type(ev)
            if kind == 3: e.ei_seat_bind_capabilities(P(e.ei_event_get_seat(ev)), I(1), I(4), I(16), I(32), None)
            elif kind == 8:
                dev = P(e.ei_device_ref(P(e.ei_event_get_device(ev)))); e.ei_device_start_emulating(dev, len(have) + 1)
                for cap in (1, 4, 16, 32):
                    if e.ei_device_has_capability(dev, cap): have[cap] = dev
            e.ei_event_unref(ev)
    end = time.monotonic() + 8
    while len(have) < 4 and time.monotonic() < end: world_says(50)
    print("plugged in:", sorted(have), flush=True); open(hands, "a").close()
    with open(hands) as f:
        x = y = 0
        while True:
            if not (line := f.readline()):
                world_says(2); continue
            w = line.split()
            if len(w) != 3 or not w[0].isdigit(): continue
            kind, code, value = map(int, w); on = lambda cap, call, *a: (call(have[cap], *a), e.ei_device_frame(have[cap], e.ei_now(ei)))
            if kind == 2 and code == 0: x = value
            elif kind == 2 and code == 1: on(1, e.ei_device_pointer_motion, x, value); x = 0
            elif kind == 2 and code == 11: on(16, e.ei_device_scroll_discrete, 0, -value)          # up is up on a wheel, and down in here
            elif kind == 2 and code == 12: on(16, e.ei_device_scroll_discrete, value, 0)
            elif kind == 1 and 272 <= code <= 274: on(32, e.ei_device_button_button, code, bool(value))
            elif kind == 1 and code < 248: on(4, e.ei_device_keyboard_key, code, bool(value))


def eyes(at, eye):
    os.umask(0); s = socket.socket(socket.AF_UNIX); s.bind(at + "/eye.sock"); s.listen(9)
    def one(k):
        f = k.makefile("rb"); p = subprocess.Popen([eye], stdin=subprocess.PIPE, stdout=k.fileno(), stderr=open("/tmp/eye.log", "ab"))
        threading.Thread(target=lambda: (p.wait(), k.shutdown(socket.SHUT_RDWR)), daemon=True).start()
        try:
            while b := f.readline(): p.stdin.write(b); p.stdin.flush()
        except OSError: pass
        try: p.stdin.close()
        except OSError: pass
        p.wait()
    def wait(k):
        t = threading.Thread(target=one, args=(k,)); t.start()
    while True: wait(s.accept()[0])


def programs(at, file):
    import importlib.util
    made = importlib.util.spec_from_file_location("legion_sight", file); S = importlib.util.module_from_spec(made); made.loader.exec_module(S); got = None
    for _ in range(40):
        if got := S.open_programs(): break
        time.sleep(.2)
    with open(at + "/programs.new", "w") as f: json.dump(got, f)
    os.replace(at + "/programs.new", at + "/programs")


def relay(at):
    """As if this were legion-eye itself."""
    k = socket.socket(socket.AF_UNIX); k.connect(at + "/eye.sock")
    def there():
        while b := os.read(0, 4096): k.sendall(b)
        k.shutdown(socket.SHUT_WR)
    threading.Thread(target=there, daemon=True).start()
    while b := k.recv(4096): os.write(1, b)
    os._exit(0)


{"window": window, "plug": plug, "eyes": eyes, "programs": programs, "relay": relay}[sys.argv[1]](*sys.argv[2:])
