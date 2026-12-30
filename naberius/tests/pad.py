"""The Go's controller hangs while it's being opened, as it did for good on 30 December: he starts all the same and does his work, ends when he should,
can be started anew, and has the button as soon as it opens. With a made-up controller, so the real one is never touched. Usage: pad.py <naberius>"""
import os, shutil, signal, stat, subprocess, sys, tempfile, time
bat, bad = os.path.realpath(sys.argv[1]), 0; tmp = tempfile.mkdtemp(prefix="naberius-pad-")


def put(path, text="", run=False):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as f: f.write(text)
    if run: os.chmod(path, stat.S_IRWXU)


def want(name, got, right=True):
    global bad
    if got != right: bad = 1; print(f"WRONG: {name}: {got!r} instead of {right!r}", flush=True)


def until(what, seconds=10):
    end = time.monotonic() + seconds
    while not (got := what()) and time.monotonic() < end: time.sleep(.02)
    return got


put(f"{tmp}/home/.local/bin/claude", "#!/bin/sh\nexec sleep 60\n", True); put(f"{tmp}/home/.local/share/naberius/voice/small.en.bin", "x"); os.makedirs(f"{tmp}/run", 0o700)
# The made-up Deck as the Go has it: its mouse, its keyboard and the one with the buttons. The buttons are a pipe: opening it hangs until somebody holds the other end
node = f"{tmp}/pads/dev/hidraw12"; os.makedirs(os.path.dirname(node)); os.mkfifo(node)
for n, part in (10, 0), (11, 1), (12, 2):
    put(f"{tmp}/pads/sys/class/hidraw/hidraw{n}/device/uevent", f"DRIVER=hid-steam\nHID_ID=0003:000028DE:00001205\nHID_NAME=Valve Corporation Steam Controller\nHID_PHYS=usb-vhci_hcd.0-1/input{part}\n")
    if part < 2: put(f"{tmp}/pads/dev/hidraw{n}")
bus = subprocess.Popen(["dbus-daemon", "--session", "--nofork", "--print-address", f"--address=unix:path={tmp}/bus"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True); at = bus.stdout.readline().strip().split(",")[0]
env = {"HOME": f"{tmp}/home", "PATH": os.environ["PATH"], "XDG_RUNTIME_DIR": f"{tmp}/run", "DBUS_SESSION_BUS_ADDRESS": at, "DBUS_SYSTEM_BUS_ADDRESS": at, "NABERIUS_RUN": f"{tmp}/run", "NABERIUS_ARMS": "none", "NABERIUS_PADS": f"{tmp}/pads",
       "NABERIUS_PLAYING": "Pretend", "LANG": "C.UTF-8", "QT_QPA_PLATFORM": "offscreen", "QT_QUICK_BACKEND": "software", "QT_LOGGING_RULES": "qt.qpa.*=false"}
one = {}


def helpers():
    """The small programs that open the controller, by whose child they are."""
    found = []
    for p in filter(str.isdigit, os.listdir("/proc")):
        try:
            with open(f"/proc/{p}/cmdline", "rb") as f, open(f"/proc/{p}/environ", "rb") as e:
                if f.read().split(b"\0")[0].endswith(b"/naberius-pad") and tmp.encode() in e.read(): found.append(int(p))
        except OSError: pass
    return found


def begin():
    out = open(f"{tmp}/said", "w+"); him = subprocess.Popen([bat, "--game", "--test", "no"], env=env, stdout=out, stderr=subprocess.DEVNULL); one["him"] = him
    want("he starts", bool(until(lambda: "org.resurgam.Naberius" in call("org.freedesktop.DBus", "/", "org.freedesktop.DBus.ListNames"))))
    return him


def call(who, where, what, *a): return subprocess.run(["gdbus", "call", "--session", "--timeout", "5", "--dest", who, "--object-path", where, "--method", what, *a], env=env, capture_output=True, text=True).stdout
def other_end():
    """Whoever holds it lets it open. Only once somebody waits there, or this test would wait instead."""
    def there():
        try: return os.open(node, os.O_WRONLY | os.O_NONBLOCK)
        except OSError: return 0
    end = until(there, 6)
    if not end: want("somebody opens it", False); raise SystemExit(1)
    return end


def said(): return open(f"{tmp}/said").read()
def answers(): return "cool" in call("org.resurgam.Naberius", "/Naberius", "org.resurgam.Naberius.order", "sayings", "").lower() or call("org.resurgam.Naberius", "/Naberius", "org.resurgam.Naberius.order", "x", "y") != ""


def leaves(him, name):
    t = time.monotonic(); him.send_signal(signal.SIGTERM)
    try: him.wait(5)
    except subprocess.TimeoutExpired: him.kill(); him.wait()
    want(f"{name}, he ends at once", time.monotonic() - t < 1)
    want(f"{name}, his place is free", "org.resurgam.Naberius" in call("org.freedesktop.DBus", "/", "org.freedesktop.DBus.ListNames"), False)


try:
    him = begin(); want("somebody opens it for him", len(until(helpers)), 1); time.sleep(2.5)
    want("he answers while it hangs", answers()); stuck = helpers(); want("only one at a time hangs", len(stuck), 1)
    # In the real thing nothing ends it, not even the system. So it may hold nothing of his: that would count as him still running
    want("it holds nothing of his", sorted(os.listdir(f"/proc/{stuck[0]}/fd")), ["0", "1", "2"])
    os.kill(stuck[0], signal.SIGSTOP); leaves(him, "while it hangs"); want("the one that hangs is still there", helpers(), stuck)
    him = begin(); want("he answers the second time", answers())
    # Now it opens
    pad = other_end()
    press = lambda down: os.write(pad, bytes([1, 0, 9]) + bytes(10) + bytes([2 if down else 0]) + bytes(50))
    time.sleep(.6)
    for down in (True, False) * 3: press(down); time.sleep(.09)
    want("he has the button as soon as it opens", bool(until(lambda: "three quick presses" in said(), 3)))
    # It's unplugged and comes back, and this time it hangs again before it opens
    os.close(pad); time.sleep(2.6); want("he answers while the next one hangs", answers())
    pad = other_end(); time.sleep(.6); n = said().count("three quick"); time.sleep(1.2)
    for down in (True, False) * 3: press(down); time.sleep(.09)
    want("he has the button again", bool(until(lambda: said().count("three quick") > n, 3)))
    # The helper is ended by somebody, and the controller goes: he gets a new one
    for p in helpers():
        if p not in stuck: os.kill(p, signal.SIGKILL)
    os.close(pad); want("a new one opens it", bool(until(lambda: [p for p in helpers() if p not in stuck], 5)))
    pad = other_end(); time.sleep(.6); n = said().count("three quick"); time.sleep(1.2)
    for down in (True, False) * 3: press(down); time.sleep(.09)
    want("and he has the button", bool(until(lambda: said().count("three quick") > n, 3)))
    leaves(him, "with the controller"); os.kill(stuck[0], signal.SIGCONT)
    want("the one that hung ends by itself once it opens", bool(until(lambda: not helpers(), 3))); os.close(pad)
finally:
    for p in helpers(): os.kill(p, signal.SIGKILL)
    if one["him"].poll() is None: one["him"].kill()
    bus.kill(); bus.wait(); shutil.rmtree(tmp, ignore_errors=True)
sys.exit(bad)
