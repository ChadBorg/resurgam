"""The sharper picture without Steam: which games can have it, and that a game's own settings always come back as they were."""
import importlib.machinery
import importlib.util
import json
import os
import re
import subprocess
import sys
import tempfile

TOOLS = os.path.join(os.path.dirname(os.path.realpath(__file__)), "..", "tools")
top = tempfile.TemporaryDirectory(); steam = top.name + "/Steam"
os.environ.update(NABERIUS_STEAM=steam, NABERIUS_CHIP="0x15bf", XDG_STATE_HOME=top.name + "/state")
sys.path.insert(0, TOOLS)
import steamtalk

GAMES = {"New Game": (10, ["bin/amd_fidelityfx_dx12.dll"]), "Newest Game": (11, ["Win64/AMD_FidelityFX_Upscaler_DX12.dll", "nvngx_dlss.dll"]), "Green Game": (12, ["nvngx_dlss.dll"]),
         "Old Game": (13, ["game.exe", "ffx_fsr3upscaler_x64.dll"]), "Call of Duty": (15, ["amd_fidelityfx_dx12.dll"]), "Online Game": (14, ["amd_fidelityfx_dx12.dll", "EasyAntiCheat/EasyAntiCheat_EOS_Setup.exe"])}
os.makedirs(steam + "/steamapps")
with open(steam + "/steamapps/libraryfolders.vdf", "w") as f:
    f.write(f'"libraryfolders" {{ "0" {{ "path"  "{steam}" }} "1" {{ "path"  "/nowhere" }} }}')
for name, (app, files) in GAMES.items():
    with open(f"{steam}/steamapps/appmanifest_{app}.acf", "w") as f:
        f.write(f'"AppState"\n{{\n\t"appid"\t\t"{app}"\n\t"name"\t\t"{name}"\n\t"installdir"\t\t"{name}"\n}}')
    for x in files:
        os.makedirs(os.path.dirname(f"{steam}/steamapps/common/{name}/{x}"), exist_ok=True); open(f"{steam}/steamapps/common/{name}/{x}", "w").close()

own = {app: {"options": "", "resolution": "Default", "proton": ""} for app, _ in GAMES.values()}
open_now = []


def run(js, wait=8):
    """Steam, as far as these tools need it."""
    if "RunningApps" in js:
        return json.dumps(open_now)
    if "allAppsCollection" in js:
        return json.dumps([[n, a, True] for n, (a, _) in GAMES.items()])
    if m := re.search(r"RegisterForAppDetails\((\d+)", js):
        return json.dumps({**own[int(m[1])], "uses": "Proton"})
    for call, app, value in re.findall(r"SteamClient\.Apps\.(\w+)\((\d+),(\"(?:[^\"\\]|\\.)*\")\)", js):
        own[int(app)][{"SetAppLaunchOptions": "options", "SetAppResolutionOverride": "resolution", "SpecifyCompatTool": "proton"}[call]] = json.loads(value)


steamtalk.run = run


def tool(name):
    spec = importlib.util.spec_from_loader(name, importlib.machinery.SourceFileLoader(name, f"{TOOLS}/nab-{name}"))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


def do(name, *words):
    m = tool(name); sys.argv = ["nab-" + name, *words]
    return m.main()


bad = 0


def expect(what, got, want):
    global bad
    if got != want and not (isinstance(want, re.Pattern) and want.search(got)):
        bad = 1; print(f"WRONG: {what}: {got!r} instead of {want!r}")


has = lambda t: re.compile(t)
FSR = "DXVK_CONFIG=dxgi.customDeviceId=7480 FSR4_UPGRADE=1 %command%"
expect("list", do("sharp", "list"), "These can have the sharper picture: New Game, Newest Game.")
expect("nothing open", do("sharp", "on"), has("^Open the game first"))
for game, why in (("Green Game", "NVIDIA"), ("Old Game", "without AMD's newer"), ("Online Game", "guard against cheating"), ("Call of Duty", "Other people play")):
    expect(game, do("sharp", "on", game), has(why)); expect(game + " untouched", own[GAMES[game][0]]["options"], "")

open_now[:] = [["Wallpaper Engine", 431960], ["New Game", 10]]
expect("on", do("sharp", "on"), has("^Done")); expect("options", own[10], {"options": FSR, "resolution": "Default", "proton": "proton_experimental"})
expect("on twice", do("sharp", "on"), has("already")); expect("status", do("sharp", "status"), has("is on for New Game"))
expect("tune knows", do("tune", "New", "Game").replace("\n", " "), has(r"Sharper picture: on"))
do("sharp", "label"); expect("label", own[10]["options"], 'DXVK_CONFIG=dxgi.customDeviceId=7480 FSR4_UPGRADE=1 env "MLSR-WATERMARK=1" %command%')
do("sharp", "label"); expect("label gone", own[10]["options"], FSR); do("sharp", "label")
expect("off", do("sharp", "off"), has("^Off")); expect("as before", own[10], {"options": "", "resolution": "Default", "proton": ""})
expect("nothing kept", json.load(open(top.name + "/state/naberius/tuned.json")), {})

# with settings of their own, and others he made: only his part goes again
own[11].update(options="gamemoderun %command% -skipintro", proton="GE-Proton")
do("tune", "Newest Game", "limit", "60"); do("sharp", "on", "Newest Game")
expect("both", own[11]["options"], 'DXVK_CONFIG="dxgi.customDeviceId=7480;dxgi.maxFrameRate=60;d3d9.maxFrameRate=60" FSR4_UPGRADE=1 VKD3D_FRAME_RATE=60 gamemoderun %command% -skipintro')
do("sharp", "off", "Newest Game"); expect("limit stays", own[11], {"options": 'DXVK_CONFIG="dxgi.maxFrameRate=60;d3d9.maxFrameRate=60" VKD3D_FRAME_RATE=60 gamemoderun %command% -skipintro', "resolution": "Default", "proton": "GE-Proton"})
do("sharp", "on", "Newest Game"); do("tune", "Newest Game", "undo"); expect("undo", own[11], {"options": "gamemoderun %command% -skipintro", "resolution": "Default", "proton": "GE-Proton"})
expect("off after undo", do("sharp", "off", "Newest Game"), has("isn't on"))
do("tune", "Newest Game", "proton", "stable"); do("sharp", "on", "Newest Game"); do("sharp", "off", "Newest Game"); expect("his Proton stays", own[11]["proton"], "proton_11"); do("tune", "Newest Game", "undo")
own[11]["options"] = "DXVK_CONFIG=x %command%"; expect("clash", do("sharp", "on", "Newest Game"), has("left it alone")); expect("clash untouched", own[11]["options"], "DXVK_CONFIG=x %command%")

# A switch they set themselves already: the shell takes the last one, so ours in front would do nothing
for theirs, want in (
    ('DXVK_CONFIG=dxgi.syncInterval=0 %command%', 'VKD3D_FRAME_RATE=40 DXVK_CONFIG=dxgi.syncInterval=0";dxgi.maxFrameRate=40;d3d9.maxFrameRate=40" %command%'),
    ('env DXVK_CONFIG="a = b;dxgi.maxFrameRate=90" mangohud %command% -DXVK_CONFIG=1', 'VKD3D_FRAME_RATE=40 env DXVK_CONFIG="a = b;dxgi.maxFrameRate=90"";dxgi.maxFrameRate=40;d3d9.maxFrameRate=40" mangohud %command% -DXVK_CONFIG=1'),
    ("VKD3D_FRAME_RATE='60' MY_VKD3D_FRAME_RATE=1 %command%", 'DXVK_CONFIG="dxgi.maxFrameRate=40;d3d9.maxFrameRate=40" VKD3D_FRAME_RATE=40 MY_VKD3D_FRAME_RATE=1 %command%'),
    ('-windowed DXVK_CONFIG=x', 'DXVK_CONFIG="dxgi.maxFrameRate=40;d3d9.maxFrameRate=40" VKD3D_FRAME_RATE=40 %command% -windowed DXVK_CONFIG=x'),
):
    own[13]["options"] = theirs; do("tune", "Old Game", "limit", "40"); expect("beside " + theirs, own[13]["options"], want)
    if "%command%" in theirs:                # and what the shell makes of it
        seen = subprocess.run(["sh", "-c", own[13]["options"].replace("mangohud ", "").replace("%command%", "sh -c 'echo \"$DXVK_CONFIG|$VKD3D_FRAME_RATE\"' x")], capture_output=True, text=True).stdout.strip()
        expect("what the game gets beside " + theirs, seen, has(r"dxgi\.maxFrameRate=40;d3d9\.maxFrameRate=40\|40$"))
    do("tune", "Old Game", "undo"); expect("undone", own[13]["options"], theirs)
os.environ["NABERIUS_CHIP"] = "0x1234"; expect("another chip", do("sharp", "on", "New Game"), has("Legion Go's own graphics"))
sys.exit(bad)
