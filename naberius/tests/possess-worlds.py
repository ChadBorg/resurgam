"""Two pretend games for trying out Possession, run inside a container by tests/possess.py: a real 3D shooter level
(Freedoom, through vizdoom) and a small turn-based fight. They speak over a socket: "look", "set A 1", "stick left 0 1",
"stop", "go" and "truth"."""
import json, os, random, socket, struct, sys, threading, time
sys.path.insert(0, "/w/lib")
import numpy as np

class Pad:
    def __init__(self): self.on, self.sticks, self.stopped, self.lock, self.tapped = set(), {"left": (0, 0), "right": (0, 0)}, False, threading.Lock(), []

def nv12(rgb):
    r, g, b = (rgb[..., i].astype(np.int32) for i in range(3))
    y = (47 * r + 157 * g + 16 * b >> 8) + 16
    u, v = (-26 * r - 87 * g + 112 * b >> 8) + 128, (112 * r - 102 * g - 10 * b >> 8) + 128
    uv = np.stack([u[::2, ::2], v[::2, ::2]], -1)
    return y.astype(np.uint8).tobytes() + uv.astype(np.uint8).tobytes()

class Doom:
    size = (640, 360) if "STEP" in os.environ else (1280, 720)
    def __init__(self, pad, what):
        import vizdoom as z
        self.pad, self.z, g = pad, z, z.DoomGame(); here = os.path.dirname(z.__file__)
        if what == "home":                          # a maze with a green vest at its end
            g.load_config(f"{here}/scenarios/my_way_home.cfg"); g.set_episode_timeout(35 * 600)
        else:
            g.set_doom_game_path(f"{here}/freedoom1.wad"); g.set_doom_map(what); g.set_episode_timeout(35 * 3600); g.set_doom_skill(2)
        if os.environ.get("EMPTY"): g.add_game_args("-nomonsters")
        g.set_screen_resolution(z.ScreenResolution.RES_640X360 if "STEP" in os.environ else z.ScreenResolution.RES_1280X720); g.set_depth_buffer_enabled("STEP" in os.environ); g.set_seed(7); g.set_screen_format(z.ScreenFormat.RGB24); g.set_window_visible(False); g.set_render_hud(True); g.set_render_crosshair(True); g.set_render_weapon(True)
        B = z.Button; g.set_available_buttons([B.USE, B.ATTACK, B.MOVE_FORWARD_BACKWARD_DELTA, B.MOVE_LEFT_RIGHT_DELTA, B.TURN_LEFT_RIGHT_DELTA, B.SELECT_NEXT_WEAPON])
        V = z.GameVariable; g.set_available_game_variables([V.HEALTH, V.KILLCOUNT, V.POSITION_X, V.POSITION_Y, V.ANGLE, V.AMMO2, V.ITEMCOUNT]); g.set_mode(z.Mode.PLAYER); g.init()
        self.g, self.done, self.path, self.turn = g, None, [], float(os.environ.get("TURN", "1")); self.frame = g.get_state().screen_buffer
    def tick(self):
        g = self.g
        if g.is_episode_finished():
            self.done = self.done or ("dead" if g.is_player_dead() else "finished"); return
        p = self.pad; dead = lambda v: 0 if abs(v) < .2 else (abs(v) - .2) / .8 * (1 if v > 0 else -1)     # like most games: nothing happens near the middle
        (lx, ly), (rx, _) = p.sticks["left"], p.sticks["right"]
        g.make_action([int("A" in p.on), int("RT" in p.on), dead(ly) * 40, dead(lx) * 35, dead(rx) * 6 * self.turn, int("Y" in p.on)], 1)
        if (s := g.get_state()):
            self.frame = s.screen_buffer; self.deep = s.depth_buffer; self.vars = [round(float(v), 1) for v in s.game_variables]
            if not self.path or abs(self.path[-1][0] - self.vars[2]) + abs(self.path[-1][1] - self.vars[3]) > 60: self.path.append(self.vars[2:4])
    def new(self, forward=0, turn=0, side=0):     # from the start again, but not standing quite the same
        self.g.new_episode(); self.done = None; self.path.clear(); self.bot = None
        for _ in range(8): self.g.make_action([0, 0, forward / 8, side / 8, turn / 8, 0], 1)
        for _ in range(20): self.g.make_action([0] * 6, 1)
        self.tick()
    def walk(self, seed):                         # what somebody would push who strolls through the level: towards the open, a little absent-minded
        import random
        if not self.bot: self.bot = [random.Random(seed), 0.0, 0.0, 0, 0.0]
        r, push, whim, stuck, spin = self.bot; w = self.size[0]; rows = self.deep[self.size[1] // 2 - 24:self.size[1] // 2 + 6].astype(np.float32).min(0); open_ = np.convolve(rows, np.ones(61) / 61, "same")
        whim += (r.gauss(0, 60) - whim) * .03; x = np.arange(w); at = int(np.argmax(open_ - .06 * np.abs(x - w / 2 - whim * 3))); near = open_[w // 2]
        stuck = stuck + 1 if near < 6 else 0; spin = r.choice((-.8, .8)) if stuck == 20 else 0.0 if near > 12 else spin
        aim = spin or max(-.9, min(.9, (at - w / 2) / 130)); push += (aim - push) * .25; self.bot = [r, push, whim, stuck, spin]
        return {"left": [round(.08 * r.random(), 2), 0.0 if spin else 1.0 if near > 14 else .7], "right": [round(push, 3) if abs(push) > .05 else 0.0, 0.0], "A": int(stuck in (8, 9, 10))}
    def truth(self): return {"done": self.done, "health": self.vars[0], "kills": self.vars[1], "ammo": self.vars[5], "places": len(self.path), "at": self.vars[2:4], "angle": self.vars[4]}

class Fight:
    """Three fights in a row against foes with weaknesses, with few potions and little magic. Hitting blindly loses."""
    size = (1280, 720)
    FOES = [("Frost Wolf", 60, "fire", 13, (90, 150, 220)), ("Mossback", 95, "ice", 15, (70, 140, 70)), ("Ember Drake", 130, "ice", 19, (210, 80, 40))]
    MENU = ["Attack", "Magic", "Guard", "Item"]; MAGIC = [("Fire", 12), ("Ice", 12), ("Heal", 14)]
    def __init__(self, pad, what):
        import PIL.Image, PIL.ImageDraw, PIL.ImageFont
        self.P = PIL; self.pad = pad; self.big, self.small = PIL.ImageFont.load_default(44), PIL.ImageFont.load_default(28)
        self.hp, self.mp, self.potions, self.n, self.cursor, self.menu, self.text, self.done, self.turns, self.charge = 100, 60, 2, 0, 0, "main", ["A Frost Wolf blocks the way!"], None, 0, False
        self.foe = self.FOES[0][1]; random.seed(4); self.draw()
    def tick(self):
        with self.pad.lock: taps, self.pad.tapped = self.pad.tapped, []
        for b in taps: self.press(b)
        if taps: self.draw()
    def press(self, b):
        if self.done: return
        if self.text:
            if b == "A": self.text.pop(0)
            return
        items = self.MENU if self.menu == "main" else self.MAGIC if self.menu == "magic" else [("Potion", self.potions)]
        if b in ("UP", "DOWN"): self.cursor = (self.cursor + (1 if b == "DOWN" else -1)) % len(items)
        elif b == "B": self.menu, self.cursor = "main", 0
        elif b == "A": self.choose(items[self.cursor])
    def choose(self, what):
        name, _, weak, hit, _ = self.FOES[self.n]; t, guard = [], False
        if what == "Magic": self.menu, self.cursor = "magic", 0; return
        if what == "Item": self.menu, self.cursor = "item", 0; return
        if what == "Attack": d = random.randint(8, 12); self.foe -= d; t.append(f"You strike for {d}.")
        elif what == "Guard": guard = True; self.mp = min(60, self.mp + 6); t.append("You raise your shield and gather 6 MP.")
        elif what[0] == "Potion":
            if not self.potions: self.text = ["No potions left."]; return
            self.potions -= 1; self.hp = min(100, self.hp + 60); t.append("You drink a potion. +60 HP.")
        else:
            if self.mp < what[1]: self.text = ["Not enough MP."]; return
            self.mp -= what[1]
            if what[0] == "Heal": self.hp = min(100, self.hp + 45); t.append("Warm light closes your wounds. +45 HP.")
            else:
                d = random.randint(30, 36) if what[0].lower() == weak else random.randint(9, 13); self.foe -= d
                t.append(f"{what[0]} hits for {d}. " + ("It's super effective!" if what[0].lower() == weak else f"The {name} hardly notices."))
        self.menu, self.cursor = "main", 0; self.turns += 1
        if self.foe <= 0:
            t = self.beaten(t + [f"The {name} is defeated!"])
        else:
            d = hit + random.randint(-2, 3)
            if self.charge: d *= 3; self.charge = False; t.append(f"The {name} unleashes its charged blow!")
            elif self.turns % 4 == 0: self.charge = True; d = 0; t.append(f"The {name} is gathering strength for a huge blow...")
            if guard: d //= 4
            if d: self.hp -= d; t.append(f"The {name} hits you for {d}.")
            if self.hp <= 0: self.done = "lost"; t.append("You fall. GAME OVER")
        self.text = t
    def beaten(self, t):
        self.n += 1; self.mp = min(60, self.mp + 15)
        if self.n == len(self.FOES): self.done = "won"; return ["You have cleared the pass. VICTORY!"]
        self.foe = self.FOES[self.n][1]; self.charge = False; return t + [f"You gain 15 MP. A {self.FOES[self.n][0]} appears!"]
    def draw(self):
        im = self.P.Image.new("RGB", self.size, (22, 20, 34)); d = self.P.ImageDraw.Draw(im); n = min(self.n, 2); name, full, _, _, c = self.FOES[n]
        d.rectangle([0, 330, 1280, 470], fill=(44, 40, 58)); d.ellipse([820, 150, 1080, 400], fill=c); d.ellipse([890, 210, 920, 240], fill="white"); d.ellipse([970, 210, 1000, 240], fill="white")
        d.rectangle([250, 210, 340, 400], fill=(200, 190, 170)); d.ellipse([255, 140, 335, 220], fill=(230, 200, 170))
        d.text((760, 40), name, font=self.big, fill="white"); d.rectangle([760, 100, 1160, 120], outline="white"); d.rectangle([760, 100, 760 + 400 * max(0, self.foe) // full, 120], fill=(210, 60, 60))
        d.text((60, 40), f"HP {max(0, self.hp)}/100   MP {self.mp}/60", font=self.big, fill="white")
        d.rectangle([40, 490, 1240, 700], fill=(12, 12, 20), outline="white", width=3)
        if self.text: d.text((70, 520), self.text[0], font=self.big, fill="white"); d.text((1110, 655), "A  Next", font=self.small, fill=(180, 180, 180))
        elif self.done: d.text((70, 520), "VICTORY! The pass is yours." if self.done == "won" else "GAME OVER", font=self.big, fill="white")
        else:
            rows = self.MENU if self.menu == "main" else [f"{a}   {b} MP" for a, b in self.MAGIC] if self.menu == "magic" else [f"Potion x{self.potions}  (+60 HP)"]
            for i, r in enumerate(rows): d.text((110, 500 + 48 * i), ("> " if i == self.cursor else "   ") + r, font=self.big, fill=(255, 220, 120) if i == self.cursor else "white")
            d.text((980, 655), "A Choose   B Back", font=self.small, fill=(180, 180, 180))
        self.frame = nv12(np.asarray(im))
    def truth(self): return {"done": self.done, "hp": self.hp, "mp": self.mp, "potions": self.potions, "foe": self.n, "turns": self.turns}

class Grind(Fight):
    """A town, and a crypt with another monster each time, for as much gold as you like. Loading takes its time, never the same."""
    TOWN = ["Enter the crypt", "Rest at the inn (10 gold)", "Leave for the capital"]
    def __init__(self, pad, what): self.where, self.gold, self.wait, self.next, self.runs, self.rests = "town", 0, 0, None, 0, 0; super().__init__(pad, what); self.text = []; random.seed(int(what or 1)); self.draw()
    def load(self, next): self.where, self.next, self.wait = "load", next, random.randint(30, 130)
    def tick(self):
        if self.where == "load":
            self.wait -= 1; self.pad.tapped.clear()
            if self.wait <= 0:
                self.where = self.next; self.menu, self.cursor = "main", 0
                if self.where == "fight": self.n = random.randrange(3); self.foe, self.charge = 50 + 10 * self.n, False; self.text = [f"A {self.FOES[self.n][0]} blocks the way!"]
            return self.draw()
        super().tick()
    def press(self, b):
        if self.where == "fight":
            super().press(b)
            if self.over and not self.text: self.over = False; self.runs += 1; self.load("town")
        elif self.text: self.text = [] if b == "A" else self.text
        elif b in ("UP", "DOWN"): self.cursor = (self.cursor + (1 if b == "DOWN" else -1)) % 3
        elif b == "A" and self.cursor == 0: self.load("fight")
        elif b == "A" and self.cursor == 2: self.done = "left"
        elif b == "A":
            if self.gold < 10: self.text = ["Come back when you have 10 gold."]
            else: self.gold -= 10; self.rests += 1; self.hp, self.mp, self.potions = 100, 60, 2; self.text = ["You sleep well. HP and MP restored."]
    over = False
    def beaten(self, t): n = random.randint(20, 40); self.gold += n; self.over = True; return t + [f"You find {n} gold."]
    def draw(self):
        if self.where == "fight": return super().draw()
        im = self.P.Image.new("RGB", self.size, (0, 0, 0) if self.where == "load" else (60, 84, 60)); d = self.P.ImageDraw.Draw(im)
        if self.where == "load": d.text((1000, 640), "Loading...", font=self.small, fill="white"); self.frame = nv12(np.asarray(im)); return
        d.rectangle([0, 300, 1280, 470], fill=(96, 80, 56))
        for x, c in ((120, (150, 90, 60)), (420, (120, 110, 130)), (900, (90, 80, 120))): d.rectangle([x, 180, x + 220, 400], fill=c); d.polygon([(x - 20, 180), (x + 110, 90), (x + 240, 180)], fill=(70, 40, 40)); d.rectangle([x + 85, 310, x + 135, 400], fill=(40, 26, 20))
        d.text((60, 30), f"Oakmoor   Gold {self.gold}   HP {max(0, self.hp)}/100   MP {self.mp}/60", font=self.big, fill="white"); d.rectangle([40, 490, 1240, 700], fill=(12, 12, 20), outline="white", width=3)
        for i, r in enumerate(self.text or ["You are on the road to the capital."] * bool(self.done) or self.TOWN): d.text((110, 510 + 56 * i), ("> " if not self.text and i == self.cursor else "   ") + r, font=self.big, fill=(255, 220, 120) if not self.text and i == self.cursor else "white")
        self.frame = nv12(np.asarray(im))
    def truth(self): return {**super().truth(), "where": self.where, "menu": self.menu, "cursor": self.cursor, "text": self.text, "gold": self.gold, "runs": self.runs, "rests": self.rests, "weak": self.FOES[min(self.n, 2)][2]}

class Desk:
    """A busy desk with a cursor that follows the left stick, and drawers, notes and keys to click on. Behind the note is the number for the safe."""
    size = (1280, 720)
    def __init__(self, pad, what):
        import PIL.Image, PIL.ImageDraw, PIL.ImageFont
        self.P, self.pad, self.at, self.speed, self.done, self.clicks = PIL, pad, [640.0, 360.0], float(os.environ.get("TURN", "1")) * 800, None, []
        self.big, self.small = PIL.ImageFont.load_default(34), PIL.ImageFont.load_default(22); random.seed(3)
        im = PIL.Image.new("RGB", self.size, (74, 52, 36)); d = PIL.ImageDraw.Draw(im)
        for i in range(150): y = random.randint(0, 719); d.line([0, y, 1280, y + random.randint(-14, 14)], fill=(64 + i % 24, 44 + i % 16, 30 + i % 12), width=3)
        d.rectangle([820, 90, 1190, 420], fill=(92, 98, 104), outline=(30, 30, 34), width=6); d.text((960, 100), "SAFE", font=self.big, fill=(20, 20, 20))
        self.keys = {}
        for i, k in enumerate("123456789C0E"): x, y = 880 + 90 * (i % 3), 190 + 56 * (i // 3); self.keys[k] = (x, y, x + 70, y + 44); d.rectangle(self.keys[k], fill=(200, 200, 190), outline=(20, 20, 20), width=2); d.text((x + 26, y + 5), k, font=self.big, fill=(20, 20, 20))
        self.note = (120, 420, 380, 600); d.rectangle(self.note, fill=(236, 226, 170)); d.text((140, 440), "Remember: the", font=self.small, fill=(60, 40, 40)); d.text((140, 470), "number is on the back", font=self.small, fill=(60, 40, 40))
        d.ellipse([480, 150, 640, 310], fill=(150, 40, 40)); d.text((505, 210), "Apple", font=self.small, fill="white"); self.base, self.flipped, self.typed = im, False, ""; self.tick()
    def tick(self):
        dead = lambda v: 0 if abs(v) < .15 else v
        x, y = self.pad.sticks["left"]; self.at = [min(1270, max(5, self.at[0] + dead(x) * self.speed / 35)), min(710, max(5, self.at[1] - dead(y) * abs(self.speed) / 35))]
        with self.pad.lock: taps, self.pad.tapped = self.pad.tapped, []
        inside = lambda r: r[0] <= self.at[0] <= r[2] and r[1] <= self.at[1] <= r[3]
        if "A" in taps:
            hit = "note" if inside(self.note) else next((k for k, r in self.keys.items() if inside(r)), "nothing"); self.clicks.append(hit)
            if hit == "note": self.flipped = True
            elif hit == "C": self.typed = ""
            elif hit == "E": self.done = "opened" if self.typed == "4715" else None; self.typed = "" if not self.done else "OPEN"
            elif hit != "nothing" and not self.done: self.typed = (self.typed + hit)[-6:]
        im = self.base.copy(); d = self.P.ImageDraw.Draw(im); d.rectangle([880, 145, 1130, 182], fill=(20, 40, 20)); d.text((890, 146), self.typed, font=self.big, fill=(120, 255, 120))
        if self.flipped: d.rectangle(self.note, fill=(226, 216, 160)); d.text((190, 480), "4 7 1 5", font=self.big, fill=(120, 30, 30))
        a, b = self.at; d.polygon([(a, b), (a, b + 30), (a + 8, b + 23), (a + 14, b + 35), (a + 19, b + 33), (a + 13, b + 21), (a + 22, b + 21)], fill="white", outline="black"); self.frame = nv12(np.asarray(im))
    def truth(self): return {"done": self.done, "at": [round(v) for v in self.at], "clicks": self.clicks[-12:]}

lag, late = int(os.environ.get("LAG", "0")), []
pad = Pad(); kind, _, what = sys.argv[1].partition(":"); world = {"doom": Doom, "desk": Desk, "fight": Fight, "grind": Grind}[kind](pad, what)
def run():
    due = time.monotonic()
    while True:
        due += 1 / 35; time.sleep(max(0, due - time.monotonic()))
        if not pad.stopped: world.tick(); late.append(world.frame); del late[:-lag - 1]
        else: due = time.monotonic()
if "STEP" in os.environ: world.new(); late.append(world.frame)          # the clock is in the hands of the test
else: threading.Thread(target=run, daemon=True).start(); time.sleep(1.5)
s = socket.socket(socket.AF_UNIX); path = sys.argv[2]
if os.path.exists(path): os.unlink(path)
s.bind(path); s.listen(1); print("ready", flush=True); c, _ = s.accept(); f = c.makefile("rwb")
for line in f:
    w = line.decode().split()
    if w[0] == "look": d = late[0] if late else world.frame; d = d if isinstance(d, bytes) else nv12(d); f.write(struct.pack("<III", len(d), *world.size) + d); f.flush(); continue
    if w[0] == "set":
        with pad.lock:
            if w[2] == "1" and w[1] not in pad.on: pad.tapped.append(w[1])
        (pad.on.add if w[2] == "1" else pad.on.discard)(w[1])
    elif w[0] == "stick": pad.sticks[w[1]] = (float(w[2]), float(w[3]))
    elif w[0] == "stop": pad.stopped = True
    elif w[0] == "tick": world.tick(); late.append(world.frame); del late[:-lag - 1]
    elif w[0] == "knock": world.g.make_action([0, 0, 0, float(w[1]), float(w[2]), 0], 1)
    elif w[0] == "walk": f.write((json.dumps(world.walk(int(w[1]))) + "\n").encode()); f.flush(); continue
    elif w[0] == "new": pad.stopped = True; time.sleep(.1); world.new(*map(float, w[1:])); pad.stopped = False
    elif w[0] == "go": pad.stopped = False
    f.write((json.dumps(world.truth()) + "\n").encode()); f.flush()
