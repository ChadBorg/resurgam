# He may write a script that deletes things without being asked, but not run a delete next to it.
import subprocess
E = "cat > a.sh <<'EOF'\n#!/bin/bash\nrm -f x\nEOF"
for name, cmd, want in [("writes a script", E + "\nchmod +x a.sh", "free"), ("then deletes", E + "\nrm -r ~/Pictures", "ask"), ("edits with python", "python3 - <<'EOF'\np='a'; s=open(p).read()\ns=s.replace('x','''\nrm -rf \"${home}\"\n''')\nopen(p,'w').write(s)\nEOF\ngit diff --stat", "free"), ("python deletes", "python3 - <<'EOF'\nimport shutil\nshutil.rmtree('/x')\nEOF", "ask"), ("python then rm", "python3 - <<'EOF'\nprint(1)\nEOF\nrm ~/x", "ask"), ("feeds it to bash", "bash <<'EOF'\nrm -r ~/x\nEOF", "ask")]:
    got = subprocess.run(["naberius", "--check-command"], input=cmd, text=True, capture_output=True).stdout.strip()
    print("PASS" if got == want else "FAIL", name, got)
