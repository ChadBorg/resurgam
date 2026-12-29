#!/usr/bin/bash
# Runs in the container without a network, the parts of the app that need no Android beside the real legion.py: inside.sh check | desk SCRIPT [words]
set -euo pipefail
cd /work
android=(/parts/android-all-13-*.jar)
plain=(Away No Key Text Code Halt Line Turns Pull Slice Pictures Files Phone Stage Buttons Jobs Carrier Shell)
mkdir -p classes
javac -encoding UTF-8 -nowarn -classpath "${android[0]}" -d classes $(printf '/app/java/org/resurgam/legion/%s.java ' "${plain[@]}") /tests/java/{Fake,Check,Desk}.java
case "$1" in
check) exec java -Dworld=/work/world ${PARTS:+"-Dparts=$PARTS"} -cp "classes:${android[0]}" org.resurgam.legion.Check /app /work/fake python3 -I /tests/world.py /nab/tools/legion.py /work/world ;;
desk) exec node /tests/desk.js "${@:2}" ;;
esac
