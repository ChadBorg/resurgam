"""Listening always comes to an end, also when the sound or the speech program breaks off. Only pretend ones: the microphone is never used."""
import os, stat, subprocess, sys, tempfile
bat, bad = os.path.abspath(sys.argv[1]), 0
TALK = f"#!{sys.executable} -I\nimport array, os, time\nos.write(1, array.array('h', [0] * 8000 + [9000, -9000] * 8000 + [0] * 48000).tobytes()); time.sleep(20)\n"
WORDS = "#!/bin/sh\necho ' Stick lights off.'\n"
for name, sound, speech, right in [("he hears", TALK, WORDS, "heard Stick lights off."), ("no program for the microphone", None, WORDS, "nothing"), ("the microphone goes away", "#!/bin/sh\nexit 1\n", WORDS, "nothing"),
        ("it goes away while you talk", TALK.replace("[0] * 48000", "[0] * 100").replace("20)", "0.2)"), WORDS, "nothing"), ("the speech program does not start", TALK, "#!/nowhere/sh\n", "nothing")]:
    with tempfile.TemporaryDirectory() as d:
        for file, text in (("pw-record", sound), ("whisper-cli", speech)):
            if text:
                with open(f"{d}/{file}", "w") as f: f.write(text)
                os.chmod(f"{d}/{file}", stat.S_IRWXU)
        got = subprocess.run([bat, "--check-voice", d], capture_output=True, text=True, timeout=20).stdout.strip()
        left = [f for f in os.listdir(d) if f.endswith(".wav")]
        if got != right or left: bad += 1; print("WRONG", name + ":", got, *left)
sys.exit(bad)
