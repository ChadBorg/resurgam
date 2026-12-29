#!/usr/bin/bash
# Runs in the container without a network: inside.sh check | desk SCRIPT [words] | android | sun
#   check, desk   the parts of the app that need no Android, beside the real legion.py
#   sun           the PC's screen: the same parts with Moonlight's engine beside a real Sunshine
#   android       the whole app: only calls that Android promises, and its activities on Robolectric's pretend Android 13 with two screens
set -euo pipefail
cd /work
android=(/parts/android-all-13-*.jar)
if [ "$1" = android ]; then
    PLAIN=1 bash /app/inside.sh make
    python3 -I /tests/public.py classes /parts/current-13*.txt
    mkdir -p robo/com/android/tools jars
    for a in /parts/*.aar; do python3 -I -c 'import sys, zipfile; open(sys.argv[2], "wb").write(zipfile.ZipFile(sys.argv[1]).read("classes.jar"))' "$a" "jars/$(basename "$a").jar"; done
    # Robolectric reads the app's own packed resources and its real manifest
    printf 'android_resource_apk=/work/plain.apk\nandroid_merged_manifest=/app/AndroidManifest.xml\nandroid_merged_assets=/work/assets\nandroid_custom_package=org.resurgam.legion\n' >robo/com/android/tools/test_config.properties
    mkdir -p deps && ln -sf "${android[0]}" deps/
    path="robo:classes:$(printf '%s:' $(ls /parts/*.jar | grep -v 'android-all\|/r8-\|/apksig-\|/aapt2-') jars/*.jar)"
    javac -encoding UTF-8 -nowarn -proc:none -classpath "${path}${android[0]}" -d robo /tests/java/{Fake,Check,Robo}.java
    mkdir -p home && exec java -Djava.library.path=/engine -Duser.home=/work/home -Drobolectric.offline=true -Drobolectric.dependency.dir=/work/deps -Drobolectric.usePreinstrumentedJars=false -Drobolectric.logging=stderr -Dworld="python3 -I /tests/world.py /nab/tools/legion.py /work/world" \
        --add-opens=java.base/java.lang=ALL-UNNAMED --add-opens=java.base/java.util=ALL-UNNAMED --add-opens=java.base/java.io=ALL-UNNAMED --add-opens=java.base/java.net=ALL-UNNAMED --add-opens=java.base/java.security=ALL-UNNAMED --add-opens=java.base/java.text=ALL-UNNAMED --add-opens=java.base/jdk.internal.access=ALL-UNNAMED --enable-native-access=ALL-UNNAMED \
        -cp "$path${android[0]}" org.junit.runner.JUnitCore org.resurgam.legion.Robo
fi
plain=(Away No Key Text Code Halt Engine Apollo Line Ray Codes Nal Papers Lens Sight Scene Shown Turns Pull Slice Far Pictures Files Sounds Phone Stage Buttons Jobs Carrier Shell)
mkdir -p classes
javac -encoding UTF-8 -nowarn -classpath "${android[0]}" -d classes $(printf '/app/java/org/resurgam/legion/%s.java ' "${plain[@]}") /tests/java/{Fake,Check,Desk}.java
case "$1" in
sun)    # in the container with Sunshine
    bash /tests/sun/host.sh && javac -encoding UTF-8 -nowarn -classpath "classes:${android[0]}" -d classes /tests/java/Sun.java
    export APOLLO=47989 DISPLAY=:7; r=0; java -Djava.library.path=/engine --enable-native-access=ALL-UNNAMED -cp "classes:${android[0]}" org.resurgam.legion.Sun /app /work/fake python3 -I /tests/world.py /nab/tools/legion.py /work/world || r=$?
    cp /tmp/*.log /work/fake/app/film.* /out/ 2>/dev/null || true; exit "$r" ;;
check) exec java -Djava.library.path=/engine --enable-native-access=ALL-UNNAMED -Dworld=/work/world ${PARTS:+"-Dparts=$PARTS"} -cp "classes:${android[0]}" org.resurgam.legion.Check /app /work/fake python3 -I /tests/world.py /nab/tools/legion.py /work/world ;;
desk) exec node /tests/desk.js "${@:2}" ;;
esac
