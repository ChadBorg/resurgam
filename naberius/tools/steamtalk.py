"""Asks Steam on this computer something, through the same door Decky uses."""
import base64
import json
import os
import socket
import struct
import subprocess
import time
import urllib.request

STEAM = os.path.expanduser("~/.local/share/Steam")
DOOR = f"{STEAM}/.cef-enable-remote-debugging"          # Steam only opens the door if this is there when it starts


class Shut(OSError):
    """Steam can't be asked, and what to do about it. The door is open to every program on this device, so only the person opens it: nab-setup asks."""
    def __init__(self):
        super().__init__("Steam's door is shut")
        self.say = "Steam isn't answering. Open Steam and try again."
        try:
            if os.path.isdir(STEAM) and not os.path.exists(DOOR):
                self.say = "I'm not allowed to talk to Steam yet. On the desktop, open Konsole and type /usr/libexec/naberius/nab-setup, then I'll ask you."
                return
            ran = subprocess.run(["ps", "-C", "steam", "-o", "etimes="], capture_output=True, text=True).stdout.split()
            if ran and max(map(int, ran)) >= time.time() - os.stat(DOOR).st_mtime:
                self.say = "Steam has to start anew once before I can do that. Restart the Go, then ask me again."
        except (OSError, ValueError):
            pass


def run(js, wait=8):
    try:
        pages = json.load(urllib.request.urlopen("http://127.0.0.1:8080/json", timeout=3))
    except OSError:
        raise Shut from None
    page = next((p for p in pages if p["title"] == "SharedJSContext"), None)
    if not page:
        raise OSError("Steam is still starting")
    s = socket.create_connection(("127.0.0.1", 8080), timeout=wait)
    with s, s.makefile("rb") as f:
        key = base64.b64encode(os.urandom(16)).decode()
        s.sendall(f"GET {page['webSocketDebuggerUrl'].split('8080', 1)[1]} HTTP/1.1\r\nHost: 127.0.0.1:8080\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n".encode())
        while f.readline().strip():
            pass
        d = json.dumps({"id": 1, "method": "Runtime.evaluate", "params": {"expression": js, "awaitPromise": True, "returnByValue": True}}).encode()
        n, mask = len(d), os.urandom(4)
        size = bytes([128 | n]) if n < 126 else b"\xfe" + struct.pack(">H", n) if n < 65536 else b"\xff" + struct.pack(">Q", n)
        s.sendall(b"\x81" + size + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(d)))
        text = b""
        while True:
            a, b = f.read(2)
            n = b & 127
            n = struct.unpack(">H", f.read(2))[0] if n == 126 else struct.unpack(">Q", f.read(8))[0] if n == 127 else n
            text += f.read(n)
            if a & 128:
                m, text = json.loads(text), b""
                if m.get("id") == 1:
                    if "exceptionDetails" in m["result"]:
                        raise OSError("Steam did not understand")
                    return m["result"]["result"].get("value")
