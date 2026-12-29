#!/usr/bin/bash
# Runs in the container without a network: the parts of the app that need no Android, against the real legion.py. legion-app.sh starts it.
set -euo pipefail
cd /work
android=(/parts/android-all-13-*.jar)
plain=(Away No Key Text Code Halt Line Turns Pull Slice Pictures Files Phone Stage Buttons Jobs Carrier Shell)
rm -rf classes && mkdir -p classes
javac -encoding UTF-8 -nowarn -classpath "${android[0]}" -d classes $(printf '/app/java/org/resurgam/legion/%s.java ' "${plain[@]}") /tests/java/Fake.java /tests/java/"$1".java
name="$1"; shift
exec java -Dworld=/work/world ${PARTS:+"-Dparts=$PARTS"} -cp "classes:${android[0]}" org.resurgam.legion."$name" "$@"
