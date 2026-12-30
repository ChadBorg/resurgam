"""His side of Legion as the owner meets it: the whole Naberius of Game Mode without a screen, a pretend mother box behind nab-legion, and sentences.
Usage: legion-go.py <naberius> [folder for pictures] [WIDTHxHEIGHT]"""
import json, os, shutil, stat, subprocess, sys, tempfile, time
bat, bad = os.path.abspath(sys.argv[1]), 0; pictures = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else None; size = sys.argv[3] if len(sys.argv) > 3 else "1280x800"
real = os.path.join(os.path.dirname(os.path.realpath(__file__)), "../tools"); tmp = tempfile.mkdtemp(prefix="legion-go-")
FAKE = '''#!%s -I
import json, os, sys
top = os.environ["PRETEND"]; a = sys.argv[1:]
with open(top + "/calls", "a") as f: f.write(json.dumps(a) + "\\n")
def news(change=None):
    with open(top + "/news") as f: n = json.load(f)
    if change: change(n); open(top + "/news", "w").write(json.dumps(n))
    return n
if a[0] == "news": print(json.dumps(news()))
elif a[0] == "told":
    def tick(n):
        for i in list(n["news"]):
            if i["id"] == a[1]:
                if i["kind"] == "question": i["told"] = True
                else: n["news"].remove(i)
    news(tick)
elif a[0] == "answer":
    news(lambda n: n.update(news=[i for i in n["news"] if i.get("question") != a[3]])); print("Okay, I told the mother box.")
elif a[0] == "do": news(lambda n: n.update(open=1)); print("The mother box is on it. It comes to your Thor.")
elif a[0] == "phone": print("Point your phone's camera here.\\nhttp://127.0.0.1/#k=abc")
else: print("Done with " + a[0] + ".")
''' % sys.executable
CLAUDE = '''#!%s -I
import json, os, sys
for line in sys.stdin:
    m = json.loads(line)
    if m.get("type") != "user": continue
    with open(os.environ["PRETEND"] + "/calls", "a") as f: f.write(json.dumps(["claude", *sys.argv[1:], m["message"]["content"] if isinstance(m["message"]["content"], str) else "picture"]) + "\\n")
    print(json.dumps({"type": "stream_event", "event": {"type": "content_block_delta", "delta": {"type": "text_delta", "text": "Go left at the red door."}}}), flush=True)
    print(json.dumps({"type": "result", "subtype": "success", "is_error": False, "session_id": "x"}), flush=True)
''' % sys.executable
def put(path, text, run=False):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as f: f.write(text)
    if run: os.chmod(path, stat.S_IRWXU)
put(f"{tmp}/tools/nab-legion", FAKE, True); put(f"{tmp}/home/.local/bin/claude", CLAUDE, True); put(f"{tmp}/home/.local/share/naberius/voice/small.en.bin", "x")
for f, state in ("nab-possess", "on"), ("nab-show", "watching"), ("nab-freeze", "frozen"):        # as long as there is no file called "over"
    put(f"{tmp}/tools/{f}", f'''#!/bin/sh
case "$1" in release|list|--thaw) exit 0;; esac
echo '{{"state":"{state}"}}'; while [ ! -e "$PRETEND/over" ]; do /usr/bin/sleep .1; done; echo '{{"state":"off"}}'
''', True)
put(f"{tmp}/nothing/bash", "#!/bin/sh\nexit 0\n", True)          # takes no picture of the game, and there is nothing else: no microphone, no Steam
for f in ("nab", "nab-cool", "naberius-game.md", "naberius.md", "naberius-legion.md"): shutil.copy(f"{real}/{f}", f"{tmp}/tools/{f}")
os.makedirs(f"{tmp}/bin"); shutil.copy(bat, f"{tmp}/bin/naberius"); os.makedirs(f"{tmp}/run", 0o700)
w, h = map(int, size.split("x")); put(f"{tmp}/screen.json", json.dumps({"synchronousWindowSystemEvents": False, "windowFrameMargins": False, "screens": [{"name": "Pretend", "x": 0, "y": 0, "width": w, "height": h, "logicalDpi": 96, "logicalBaseDpi": 96, "dpr": 1}]}))
put(f"{tmp}/news", json.dumps({"open": 0, "news": []})); put(f"{tmp}/calls", "")
bus = subprocess.Popen(["dbus-daemon", "--session", "--nofork", "--print-address", f"--address=unix:path={tmp}/bus"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True); at = bus.stdout.readline().strip().split(",")[0]
env = {"HOME": f"{tmp}/home", "PATH": f"{tmp}/nothing", "XDG_RUNTIME_DIR": f"{tmp}/run", "DBUS_SESSION_BUS_ADDRESS": at, "DBUS_SYSTEM_BUS_ADDRESS": at, "NABERIUS_RUN": f"{tmp}/run", "NABERIUS_ARMS": "none", "PRETEND": tmp, "LANG": "C.UTF-8", "NABERIUS_PATIENCE": "4",
       "QT_QPA_PLATFORM": f"offscreen:configfile={tmp}/screen.json", "QT_QUICK_BACKEND": "software", "QT_LOGGING_RULES": "qt.qpa.*=false", "QT_FORCE_STDERR_LOGGING": "1"}       # otherwise they go to the journal, and nobody here hears them
if pictures: os.makedirs(pictures, exist_ok=True); env["NABERIUS_PICTURES"] = pictures
settings = f"{tmp}/home/.local/state/naberius/legion/settings.json"
def calls(): return [json.loads(l) for l in open(f"{tmp}/calls").read().split("\n")[:-1]]          # read in one go, and what stands behind the last end of a line is still being written
def wrong(*what):
    global bad; bad = 1; print("WRONG:", *what)
def bus_call(method, *a): return subprocess.run(["gdbus", "call", "--session", "--dest", "org.resurgam.Naberius", "--object-path", "/Naberius", "--method", f"org.resurgam.Naberius.{method}", *a], env=dict(env, PATH=os.environ["PATH"]), capture_output=True, text=True)
def until(what, seconds=12):
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        if what(): return True
        time.sleep(.1)
    return False
def news(*items, open_=0): put(f"{tmp}/new", json.dumps({"open": open_, "news": list(items)})); os.replace(f"{tmp}/new", f"{tmp}/news"); bus_call("order", "legion", "{}")
def came(*start, since=0, seconds=12, name=""):
    if not until(lambda: any(c[:len(start)] == list(start) for c in calls()[since:]), seconds): wrong(name or "never happened:", *start, "| instead:", [c[:4] for c in calls()[since:]])
def never(*start, since=0, seconds=2.5, name=""):
    time.sleep(seconds)
    if any(c[:len(start)] == list(start) for c in calls()[since:]): wrong(name or "should not have happened:", *start)
def begin():
    him = subprocess.Popen([f"{tmp}/bin/naberius", "--game"], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    if not until(lambda: "org.resurgam" in subprocess.run(["gdbus", "call", "--session", "--dest", "org.freedesktop.DBus", "--object-path", "/", "--method", "org.freedesktop.DBus.ListNames"], env=dict(env, PATH=os.environ["PATH"]), capture_output=True, text=True).stdout): wrong("he did not start"); print(him.stderr.read() if him.poll() is not None else ""); raise SystemExit(1)
    return him
def end(him):
    him.terminate(); err = him.communicate(timeout=10)[1]
    for l in err.splitlines():
        if (".qml" in l or l.startswith("qml:")) and "layershell" not in l: wrong("QML:", l)
def quiet(): time.sleep(.3); until(lambda: False, 1)
him = None
try:
    # ---- without pairing there is nothing of it
    him = begin()
    bus_call("ask", "use the mother box to find my resume"); time.sleep(2)
    if calls(): wrong("asked the mother box without being linked:", calls())
    bus_call("ask", "find the lease on my computer"); came("claude", name="unlinked, my computer may be this one"); n = len(calls())
    bus_call("ask", "remember that my sister's birthday is on May third"); came("claude", since=n, name="unlinked, Claude answers this as before")
    if "Naberiuses share" in " ".join(map(str, calls()[-1])): wrong("Claude hears of Legion without it")
    end(him)
    # ---- linked
    put(settings, "{}"); put(f"{tmp}/home/.local/state/naberius/legion/vessel.txt", "What they asked you to remember:\n- The sister's birthday is on May third"); put(f"{tmp}/calls", "")
    question = {"id": "n2", "kind": "question", "question": "q1", "short": "Delete the 3 old videos?", "words": "The mother box asks: Delete the 3 old videos? Say yes or no.", "detail": "a.mp4 b.mp4 c.mp4", "files": [], "time": 2}
    done = {"id": "n1", "kind": "done", "short": "The mother box found your resume. It's in Downloads, Legion.", "words": "The mother box found your resume. It's in Downloads, Legion. It is the one from March, the older one has two pages less.", "files": ["/x/resume.pdf"], "time": 1}
    put(f"{tmp}/news", json.dumps({"open": 0, "news": [done]}))
    him = begin(); came("news", "--json", name="he looks by himself when he starts"); came("told", "n1", name="what came while he was off is shown")
    n = len(calls()); time.sleep(1); bus_call("ask", "use the mother box to find my resume and send it to my Thor"); came("do", "use the mother box to find my resume and send it to my Thor", since=n)
    # a result while Claude's answer is being read waits, then comes
    n = len(calls()); bus_call("ask", "where do I go now"); came("claude", since=n); c = calls()[-1]
    if "Go left" and not any("May third" in str(x) for x in c): wrong("what the Vessel holds isn't in Claude's instructions")
    news(dict(done, id="n3")); never("told", "n3", since=n, seconds=2, name="a result covered an answer"); came("told", "n3", since=n, seconds=25)
    # a question, and the yes to it
    news(question, open_=1); came("told", "n2", seconds=25); n = len(calls()); time.sleep(1)
    bus_call("ask", "yes, where do I go now"); came("claude", since=n); never("answer", since=n, seconds=1, name="a yes about the game went to the mother box")
    n = len(calls()); time.sleep(1); bus_call("ask", "yes"); never("answer", since=n, seconds=1.5, name="a yes after talking about something else went to the mother box")
    news(dict(question, id="n4", question="q2"), open_=1); came("told", "n4", seconds=25); n = len(calls()); time.sleep(1); bus_call("ask", "Yeah, go ahead."); came("answer", "yes", "--question", "q2", since=n)
    news(dict(question, id="n5", question="q3", open=True, short="Which one, the red or the blue one?"), open_=1); came("told", "n5", seconds=25); n = len(calls()); time.sleep(1)
    bus_call("ask", "tell the mother box the red one"); came("answer", "the red one", "--question", "q3", since=n)
    # what it would do exactly doesn't fit: a yes to that doesn't count here, a no does. Then "I need" is work again
    news(dict(question, id="n7", question="q4", short="Run a command on the PC? It is meant to: Tidy up.", detail="Get-ChildItem\n" * 5 + "Remove-Item everything"), open_=1); came("told", "n7", seconds=25); n = len(calls()); time.sleep(1)
    bus_call("ask", "yes"); never("answer", since=n, seconds=1.5, name="a yes to something you haven't seen"); bus_call("ask", "tell the mother box yes"); never("answer", since=n, seconds=1.5, name="a yes to something you haven't seen, said to her")
    bus_call("ask", "no"); came("answer", "no", "--question", "q4", since=n); time.sleep(1)
    n = len(calls()); bus_call("ask", "tell the mother box I need my resume"); came("do", "tell the mother box I need my resume", since=n)
    for words, *call in (("what's the mother box doing", "status"), ("is it done", "status"), ("what did the mother box say", "last"), ("send that to my tour", "send", "last", "thor"), ("remember that my sister's birthday is on May third", "remember", "my sister's birthday is on May third"),
                         ("forget what I said about my sister", "forget"), ("what do you remember", "recall"), ("open legion on my phone", "phone"), ("stop the errand", "stop"), ("stop the mother box", "stop"), ("join legion KTRW MPXV", "join", "KTRWMPXV")):
        news(open_=1); until(lambda: False, .4); n = len(calls()); bus_call("ask", words); came(*call, since=n, name=f'"{words}" should do')
    # nothing to stop, nothing to be done: then "is it done" is about the game
    news(open_=0); time.sleep(.6); n = len(calls()); bus_call("ask", "is it done"); came("claude", since=n)
    bus_call("ask", "what can I say"); time.sleep(2.5); news(dict(done, id="n6")); n = len(calls()); never("told", "n6", since=n, seconds=2, name="a result came over the sheet")
    bus_call("ask", "what can I say about the mother box"); time.sleep(2.5); end(him)
    # while he plays, while you show him something and while the game stands still, nothing comes in between. Afterwards it does
    env["NABERIUS_PLAYING"] = "Some Game"; news(); him = begin()
    for i, (words, job, state) in enumerate((("take over", "possess", "I have the controller"), ("watch me", "show", "watching"), ("hold on", "freeze", "stands still"))):
        if os.path.exists(f"{tmp}/over"): os.unlink(f"{tmp}/over")
        bus_call("ask", words); time.sleep(1); n = len(calls()); news(dict(done, id=f"m{i}"))
        if state not in (now := bus_call("order", job, "status").stdout): wrong(words, "did nothing:", now)
        never("told", f"m{i}", since=n, seconds=12, name=f'a result came in between after "{words}"')
        put(f"{tmp}/over", ""); came("told", f"m{i}", since=n, seconds=30, name=f'the result got lost after "{words}"')
finally:
    if him and him.poll() is None: end(him)
    bus.kill(); bus.wait(); shutil.rmtree(tmp, ignore_errors=True)
sys.exit(bad)
