"""Made-up mice, keyboards and controllers, so no test ever touches a real one."""
import os


def plug(top, event, keys, moves=(), vendor="17ef", bus="0003", where="devices/pci0/usb1"):
    """A made-up device below top. Whatever is written to the file this gives, happened on it."""
    def bits(codes):
        words = [0] * (max(codes, default=0) // 64 + 1)
        for c in codes:
            words[c // 64] |= 1 << c % 64
        return " ".join(f"{w:x}" for w in reversed(words))
    here = f"{top}/{where}/input/{event}"
    for name, text in (("capabilities/key", bits(keys)), ("capabilities/rel", bits(moves)), ("id/vendor", vendor), ("id/bustype", bus)):
        os.makedirs(os.path.dirname(f"{here}/device/{name}"), exist_ok=True)
        with open(f"{here}/device/{name}", "w") as g:
            g.write(text)
    os.makedirs(top + "/dev", exist_ok=True); os.makedirs(top + "/input", exist_ok=True)
    os.symlink(here, f"{top}/input/{event}"); os.mkfifo(f"{top}/dev/{event}")
    return os.open(f"{top}/dev/{event}", os.O_RDWR)
