"""Keeps Legion running on the PC. Starts with the sign-in, has no window.

When Legion breaks off, it is started again: soon at first, then less often. When it ends by itself, there is one already, and this one ends too.
"""
import contextlib
import os
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
PAUSES = (3, 10, 30, 60, 300)           # seconds before the next try
STEADY = 600                            # after so long it counts as running again


def said(folder):
    """What Legion says while it breaks off. Its own log can't hold that when it didn't even begin."""
    at = os.path.join(folder, "broke-off.txt")
    with contextlib.suppress(OSError):
        os.makedirs(folder, exist_ok=True)
        old = os.path.exists(at) and os.path.getsize(at) > 200000
        return open(at, "wb" if old else "ab")
    return open(os.devnull, "wb")


def keep(command, folder, pauses=PAUSES, steady=STEADY, wait=time.sleep):
    tries = 0
    while True:
        begun = time.monotonic()
        with said(folder) as out:
            try:
                code = subprocess.run(command, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=out, check=False, creationflags=0x08000000 if os.name == "nt" else 0).returncode
            except OSError as problem:  # the virus scanner is just looking at it, or it is being replaced
                code = 1
                out.write(f"{problem}\n".encode(errors="replace"))
            if code == 0:
                return
            out.write(time.strftime("%Y-%m-%d %H:%M:%S ").encode() + f"ended with {code}\n\n".encode())
        tries = 0 if time.monotonic() - begun > steady else tries + 1
        wait(pauses[min(max(tries - 1, 0), len(pauses) - 1)])


if __name__ == "__main__":
    base = os.environ.get("NABERIUS_LEGION") or os.path.join(os.environ.get("LOCALAPPDATA") or os.path.expanduser(r"~\AppData\Local"), "Naberius", "Legion")
    keep([sys.executable, "-I", os.path.join(HERE, "legion.py"), "run"], base)
