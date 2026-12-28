"""The one Xbox controller you get with both arms off, and two-player mode: whoever comes first or stays longer, the right controller is
there afterwards. With a made-up InputPlumber on a bus of its own, so the real controller is never touched. Usage: arms.py <naberius>"""
import importlib.machinery
import importlib.util
import os
import subprocess
import sys
import tempfile
import time

PLUMBER, TOP = "org.shadowblip.InputPlumber", "/org/shadowblip/InputPlumber"
PAD, FACE = TOP + "/CompositeDevice0", "org.shadowblip.Input.CompositeDevice"


def serve():
    import dbus, dbus.service
    from dbus.mainloop.glib import DBusGMainLoop
    from gi.repository import GLib
    DBusGMainLoop(set_as_default=True)
    bus = dbus.SystemBus(); name = dbus.service.BusName(PLUMBER, bus); targets = ["deck-uhid", "keyboard", "mouse"]
    texts = lambda x: dbus.Array(x, signature="s")

    class All(dbus.service.FallbackObject):
        @dbus.service.method("org.freedesktop.DBus.Properties", "ss", "v", path_keyword="path")
        def Get(self, face, what, path=None):
            pads = [t for t in targets if t not in ("keyboard", "mouse")]
            return {"GamepadOrder": lambda: texts([PAD] if pads else []), "Name": lambda: "Legion Go", "DeviceType": lambda: path.rsplit("/", 1)[1].replace("_", "-"),
                    "TargetDevices": lambda: texts(f"{TOP}/devices/target/{t.replace('-', '_')}" for t in targets)}[what]()

        @dbus.service.method(FACE, "as", "")
        def SetTargetDevices(self, want):
            targets[:] = map(str, want)

        @dbus.service.method("org.freedesktop.DBus.ObjectManager", "", "a{oa{sa{sv}}}")
        def GetManagedObjects(self):
            return {PAD: {FACE: dbus.Dictionary({}, signature="sv")}}
    All(bus, TOP); print("ready", flush=True); GLib.MainLoop().run()


if sys.argv[1:] == ["serve"]:
    serve()

tmp = tempfile.TemporaryDirectory(); os.environ["XDG_STATE_HOME"] = tmp.name
daemon = subprocess.Popen(["dbus-daemon", "--session", "--nofork", "--print-address", f"--address=unix:path={tmp.name}/bus"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
os.environ["DBUS_SYSTEM_BUS_ADDRESS"] = daemon.stdout.readline().strip().split(",")[0]
service = subprocess.Popen([sys.executable, "-I", __file__, "serve"], stdout=subprocess.PIPE, text=True); assert service.stdout.readline() == "ready\n"
tool = os.path.join(os.path.dirname(os.path.realpath(__file__)), "../tools/nab-two"); sys.dont_write_bytecode = True
loader = importlib.machinery.SourceFileLoader("two", tool); two = importlib.util.module_from_spec(importlib.util.spec_from_loader("two", loader)); loader.exec_module(two)
bad = 0


def pad():
    return next((k for k in two.kinds(PAD) if k not in two.KEEP), "none")


def story(name, *steps):
    """Each step is something that happens, or the controller that should be there within a few seconds."""
    global bad
    two.switch(PAD, ["deck-uhid", "keyboard", "mouse"])
    him = subprocess.Popen([sys.argv[1], "--check-arms"], stdin=subprocess.PIPE, text=True)
    say = lambda s: (him.stdin.write(s + "\n"), him.stdin.flush())
    for s in ("on", *steps):
        if s == "two players":
            say("two yes"); two.hide()
        elif s == "one player":
            two.put_back(); say("two no")
        elif s in ("on", "off"):
            say("none" if s == "on" else "both"); time.sleep(.9)
        else:
            end = time.monotonic() + 6
            while pad() != s and time.monotonic() < end:
                time.sleep(.1)
            time.sleep(.3)
            if pad() != s:
                bad = 1; print(f"WRONG: {name}: {pad()} instead of {s}"); break
    him.stdin.close(); him.wait(5)


try:
    story("arms off and on", "off", "xbox-elite", "on", "deck-uhid")
    story("two players, then clipped on", "off", "xbox-elite", "two players", "none", "on", "one player", "deck-uhid")
    story("asked for before they are off, then clipped on", "two players", "off", "none", "on", "one player", "deck-uhid")
    story("one player again while they are off", "two players", "off", "none", "one player", "xbox-elite", "on", "deck-uhid")
finally:
    service.kill(); daemon.kill(); service.wait(); daemon.wait()
sys.exit(bad)
