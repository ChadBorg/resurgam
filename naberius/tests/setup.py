"""Setting up can always be finished, and signing in again too. With a pretend home, a pretend Claude and a pretend terminal."""
import json
import os
import subprocess
import sys
import tempfile
import time

bat, bad = os.path.abspath(sys.argv[1]), 0
TOOLS = os.path.join(os.path.dirname(os.path.realpath(__file__)), "..", "tools")


def want(name, got, right):
    global bad
    if got != right:
        bad = 1; print(f"WRONG: {name}: {got!r} instead of {right!r}")


class Home:
    def __init__(self, *there):
        self.t = tempfile.TemporaryDirectory(); self.at = self.t.name
        for d in (".local/bin", "bin", "run"):
            os.makedirs(f"{self.at}/{d}", mode=0o700)
        self.env = {"HOME": self.at, "PATH": f"{self.at}/bin:/usr/bin:/bin", "XDG_RUNTIME_DIR": self.at + "/run", "QT_QPA_PLATFORM": "offscreen", "DBUS_SESSION_BUS_ADDRESS": "unix:path=/nowhere", "DBUS_SYSTEM_BUS_ADDRESS": "unix:path=/nowhere"}
        self.program("bin/konsole", 'echo "$*" >> "$HOME/opened"')
        if "claude" in there:
            self.claude("Hello.")
        if "ears" in there:
            self.program("bin/whisper-cli", "true"); os.makedirs(f"{self.at}/.local/share/naberius/voice")
            with open(f"{self.at}/.local/share/naberius/voice/small.en.bin", "w") as f:
                f.write("x")

    def program(self, name, does):
        with open(f"{self.at}/{name}", "w") as f:
            f.write("#!/bin/bash\n" + does + "\n")
        os.chmod(f"{self.at}/{name}", 0o755)

    def claude(self, answer, wrong=False, first=None, signed_in=True, login=True):
        """Answers this to everything. Signing in is written down."""
        lines = [first] if first else []
        lines.append({"type": "result", "subtype": "success", "is_error": wrong, "result": answer, "session_id": "1"})
        out = "\n".join(map(json.dumps, lines))
        self.program(".local/bin/claude", f'''case "$1 $2" in "auth status") exit {0 if signed_in else 1} ;; "auth login") {'echo in >> "$HOME/signed-in"; exit' if login else 'exit 1'} ;; esac
read -r _; cat <<'X'
{out}
X
cat > /dev/null''')

    def ask(self):
        return subprocess.run([bat, "--check-claude"], env=self.env, capture_output=True, text=True, timeout=20).stdout.strip()

    def click(self):
        try:
            os.remove(self.at + "/opened")
        except OSError:
            pass
        subprocess.run([bat], env=self.env, capture_output=True, timeout=20)          # without a bus he ends by himself
        for _ in range(20):
            if os.path.exists(self.at + "/opened"):
                return "setup" if "nab-setup" in open(self.at + "/opened").read() else "?"
            subprocess.run(["sleep", ".05"])
        return "nothing"

    def setup(self, steam=""):
        self.program("bin/setsid", "true"); self.program("bin/sleep", "true"); self.program("bin/brew", "exit 1"); self.program("bin/curl", "exit 1")
        r = subprocess.run([TOOLS + "/nab-setup"], env=self.env, input=f"\n{steam}\n\n", capture_output=True, text=True, timeout=20)
        return r.returncode, os.path.exists(self.at + "/signed-in")


want("clicked for the first time", Home().click(), "setup")
want("the setup broke off after Claude", Home("claude").click(), "setup")
h = Home("claude", "ears")
want("all there", (h.click(), h.ask(), h.setup()), ("nothing", "answered", (0, False)))
door = h.at + "/.local/share/Steam/.cef-enable-remote-debugging"; os.makedirs(os.path.dirname(door))
want("Steam opens to other programs only after a yes", [(h.setup(said)[0], os.path.exists(door)) for said in ("", "n", "y", "")], [(0, False), (0, False), (0, True), (0, True)])
for words in ("Not logged in · Please run /login", "Failed to authenticate: OAuth session expired and could not be refreshed", "Failed to authenticate: this login reached its time limit · Sign in again to continue"):
    h.claude(words, wrong=True)
    said = h.ask()
    want("signed out, he says where to sign in: " + words, "signed out" in said and "app menu" in said, True)
    want("and there the setup opens", h.click(), "setup")
    want("which signs in, also when Claude thinks it is still signed in", h.setup(), (0, True))
    os.remove(h.at + "/signed-in")
    want("then all is well again", h.click(), "nothing")
h.claude("Hello.", signed_in=False, login=False)
want("the sign-in fails, and the click opens the setup again as promised", (h.setup(), h.click()), ((1, False), "setup"))
h.claude("Hello.", signed_in=False)
want("until it works", (h.setup(), h.click()), ((0, True), "nothing"))
h.claude("Overloaded", wrong=True)
want("something else", (h.ask(), h.click()), ("Something went wrong on Claude's side. Try asking again.", "nothing"))
h.claude("Not logged in", wrong=True); h.ask(); h.claude("Hello.")
want("signed in by hand", (h.ask(), h.click()), ("answered", "nothing"))

# When the plan is used up he says until when, with the day if it isn't soon.
for hours, right in ((3, "%-I:%M %p"), (24 * 3, "%A, %-I:%M %p"), (24 * 6 + 12, "%A, %B %-d, %-I:%M %p")):
    end = int(time.time()) + hours * 3600
    h.claude("You've hit your limit", wrong=True, first={"type": "rate_limit_event", "rate_limit_info": {"status": "rejected", "resetsAt": end}})
    want(f"used up for {hours} hours", h.ask(), "Your Claude plan is used up until " + time.strftime(right, time.localtime(end)) + ".")
# Without internet Claude tries again for three minutes. He doesn't let you wait for that.
retry = lambda n: json.dumps({"type": "system", "subtype": "api_retry", "attempt": n, "max_retries": 10, "error_status": None})
failed = json.dumps({"type": "result", "subtype": "error_during_execution", "is_error": True, "result": "", "session_id": "1"})
h.program(".local/bin/claude", f"read -r _; echo '{retry(1)}'; echo '{retry(2)}'; echo '{retry(3)}'; read -r stop; [[ $stop == *interrupt* ]] && echo '{failed}'; cat > /dev/null")
want("no internet", h.ask(), "I can't reach Claude. Check the Wi-Fi, then ask me again.")
os.environ["HOME"] = h.at
h.program(".local/bin/claude", "read -r _; " + "; ".join(f"echo '{retry(n)}'" for n in range(1, 8)) + "; cat > /dev/null")
sys.path.insert(0, TOOLS); sys.dont_write_bytecode = True
import spirit

m = spirit.Mind("somebody", "low")
try:
    m.ask("Hello"); got = "nothing"
except RuntimeError as e:
    got = getattr(e, "say", "")
m.stop(); want("no internet while he plays", "Check the Wi-Fi" in got, True)
h.program(".local/bin/claude", f"read -r _; echo '{retry(1)}'; echo '{json.dumps({'type': 'result', 'subtype': 'success', 'is_error': False, 'result': 'Hello.', 'session_id': '1'})}'; cat > /dev/null")
want("a short gap doesn't matter", h.ask(), "answered")

# Signed out while he plays for you: he says why he lets go.
for words, right in (("Failed to authenticate: this login reached its time limit · Sign in again to continue", "signed out"), ("Not logged in · Please run /login", "signed out"), ("You've hit your limit · resets 3pm", "plan needs a rest"), ("Overloaded", "")):
    h = Home(); h.claude(words, wrong=True); os.environ["HOME"] = h.at; os.environ.pop("XDG_DATA_HOME", None)
    m = spirit.Mind("somebody", "low")
    try:
        m.ask("Hello"); got = "nothing"
    except RuntimeError as e:
        got = getattr(e, "say", "")
    m.stop()
    want("possession, " + words, right in got if right else got == "", True)
    want("and it is noted for the next click", os.path.exists(h.at + "/.local/share/naberius/signed-out"), right == "signed out")
sys.exit(bad)
