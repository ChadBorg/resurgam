"""Tries the mother box helper with pretend networks: at home, away, asleep and far away."""
import importlib.machinery, importlib.util, json, os, socket, stat, sys, tempfile
here = os.path.dirname(os.path.realpath(__file__)); path = os.path.join(here, "../tools/nab-box")
loader = importlib.machinery.SourceFileLoader("box", path); box = importlib.util.module_from_spec(importlib.util.spec_from_loader("box", loader)); loader.exec_module(box)
server = socket.create_server(("127.0.0.1", 0)); port = server.getsockname()[1]; bad = 0
def link(peers):
    f = tempfile.NamedTemporaryFile("w", suffix=".sh", delete=False); f.write("#!/bin/sh\ncat <<'X'\n" + json.dumps({"Peer": {str(i): p for i, p in enumerate(peers)}}) + "\nX\n"); f.close(); os.chmod(f.name, stat.S_IRWXU); box.TAILSCALE = f.name
def want(name, got, right):
    global bad; ok = got == right; bad += not ok; print("ok   " if ok else "WRONG", name, "" if ok else got)
pc = lambda *at: {"name": "Some-PC", "port": port, "mac": b"123456", "at": list(at)}
peer = lambda **k: {"HostName": "some-pc", "OS": "windows", "Online": True, "TailscaleIPs": ["127.0.0.1", "fd7a::1"], **k}
dead = "192.0.2.55"
link([peer()]); want("at home, the near way wins", box.find(pc("127.0.0.1")), ("home", None))
want("away", box.find(pc(dead)), ("away", "127.0.0.1"))
link([peer(Online=False)]); want("away, PC asleep", box.find(pc(dead)), (None, None))
link([peer(HostName="renamed", DNSName="other.x.ts.net.")]); want("another name, the only Windows PC", box.find(pc(dead)), ("away", "127.0.0.1"))
link([peer(HostName="a"), peer(HostName="b")]); want("two unknown Windows PCs: no guessing", box.find(pc(dead)), (None, None))
link([peer(HostName="a"), peer(DNSName="some-pc.x.ts.net.")]); want("two PCs, the right name wins", box.find(pc(dead)), ("away", "127.0.0.1"))
link([peer(HostName="thor", OS="android")]); want("only the Thor is there", box.find(pc(dead)), (None, None))
box.TAILSCALE = "/nowhere"; want("no Tailscale", box.find(pc(dead)), (None, None))
want("not my network", box.home(pc(dead)), False)
link([peer()]); real, box.home, tries = box.answers, lambda b: True, []
box.answers = lambda at, port, patience: tries.append(patience) or (at == "127.0.0.1" or patience >= 2)
want("a hiccup at home stays home", box.find(pc(dead)), ("home", None)); box.answers = real
box.check(); sys.exit(bad)
