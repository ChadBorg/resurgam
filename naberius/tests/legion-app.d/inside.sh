#!/usr/bin/bash
# Runs in the container without a network: inside.sh check | desk SCRIPT [words] | android | sun | monitors
#   check, desk   the parts of the app that need no Android, beside the real legion.py
#   rare [step]   both pages with the pretend shell, about half an hour
#   sun           the PC's screen: the same parts with Moonlight's engine beside a real Sunshine
#   monitors      the same, and that PC has two of them
#   go gamescope|kwin   the Go's screen, with the real legion-eye in another container
#   android       the whole app: only calls that Android promises, and its activities on Robolectric's pretend Android 13 with two screens
set -euo pipefail
cd /work
<<<<<<< HEAD
[ "$1" != check ] || { node /tests/outside.mjs /app/ui && node /tests/together.mjs /app/ui && node /tests/heard.mjs /app/ui && node /tests/away.mjs /app/ui && node /tests/hands.mjs /app/ui && node /tests/stones.mjs /app/ui && node /tests/spine.mjs /app/ui && node /tests/rings.mjs /app/ui && node /tests/real.mjs /app/ui && node /tests/keys.mjs /app/ui && node /tests/board.mjs /app/ui && node /tests/board-light.mjs /app/ui && node /tests/typing.mjs /app/ui && node /tests/keyboard.mjs /app/ui && node /tests/covered.mjs /app/ui && node /tests/says.mjs /app/ui && node /tests/calls.mjs /app/ui && node /tests/opening.mjs /app/ui && node /tests/evening.mjs /app/ui && node /tests/window.mjs /nab/legion/sight.html && node /tests/phone.mjs /nab/legion/page.html && node /tests/errands.mjs /app/ui /nab/tools/legion.py && node /tests/settings.mjs /app/ui && node /tests/spell.mjs /app/ui && node /tests/power.mjs /app/ui && node /tests/battery.mjs /app/ui && node /tests/viewer.mjs /app/ui && node /tests/failed.mjs /app/ui && node /tests/about.mjs /app/ui && node /tests/signs.mjs /app/ui && node /tests/rail.mjs /app/ui && node /tests/wakes.mjs /app/ui && node /tests/wax.mjs /app/ui && node /tests/solid.mjs /app/ui && node /tests/fused.mjs /app/ui && node /tests/quirks.mjs /app/ui && node /tests/nods.mjs /app/ui && node /tests/flashes.mjs /app/ui && node /tests/store.mjs /app/ui && node /tests/rare/dice.mjs /app/ui && node /tests/rare/full.mjs /app/ui && node /tests/rare/wet.mjs /app/ui && node /tests/calendar.mjs /app/ui && node /tests/has.mjs /app/ui && node /tests/waits.mjs /app/ui; }
=======
[ "$1" != check ] || { node /tests/outside.mjs /app/ui && node /tests/together.mjs /app/ui && node /tests/heard.mjs /app/ui && node /tests/away.mjs /app/ui && node /tests/hands.mjs /app/ui && node /tests/stones.mjs /app/ui && node /tests/spine.mjs /app/ui && node /tests/rings.mjs /app/ui && node /tests/real.mjs /app/ui && node /tests/keys.mjs /app/ui && node /tests/board.mjs /app/ui && node /tests/board-light.mjs /app/ui && node /tests/typing.mjs /app/ui && node /tests/keyboard.mjs /app/ui && node /tests/covered.mjs /app/ui && node /tests/says.mjs /app/ui && node /tests/calls.mjs /app/ui && node /tests/window.mjs /nab/legion/sight.html && node /tests/phone.mjs /nab/legion/page.html && node /tests/errands.mjs /app/ui /nab/tools/legion.py && node /tests/settings.mjs /app/ui && node /tests/spell.mjs /app/ui && node /tests/power.mjs /app/ui && node /tests/battery.mjs /app/ui && node /tests/viewer.mjs /app/ui && node /tests/failed.mjs /app/ui && node /tests/about.mjs /app/ui && node /tests/signs.mjs /app/ui && node /tests/rail.mjs /app/ui && node /tests/wakes.mjs /app/ui && node /tests/wax.mjs /app/ui && node /tests/solid.mjs /app/ui && node /tests/quirks.mjs /app/ui && node /tests/nods.mjs /app/ui && node /tests/flashes.mjs /app/ui && node /tests/store.mjs /app/ui && node /tests/rare/dice.mjs /app/ui && node /tests/rare/full.mjs /app/ui && node /tests/rare/wet.mjs /app/ui && node /tests/calendar.mjs /app/ui && node /tests/waits.mjs /app/ui && node /tests/early.mjs /app/ui; }
>>>>>>> c72b6be0
if [ "$1" = rare ]; then
    r=0; node /tests/rare/pages.mjs /app/ui || r=1; node /tests/rare/keys.mjs /app/ui || r=1
    for it in a:02 a:04 a:10 b:01 b:03 b:05 b:06 b:09; do node /tests/rare/events.mjs /app/ui "${it%:*}" "${it#*:}" || r=1; node /tests/rare/breaks.mjs /app/ui "${it#*:}" "${2:-24}" || r=1; done
    exit "$r"
fi
android=(/parts/android-all-13-*.jar)
if [ "$1" = android ]; then
    # numbers 2 and 1 of the app, really built and signed, with keys that only this test knows. Number 2 also by somebody else, and as another app
    sig=(/parts/apksig-*.jar)
    for who in ours theirs; do
        mkdir -p "key-$who" && echo "$who-0123456789" >"key-$who/word"
        keytool -genkeypair -keystore "key-$who/p12" -storetype PKCS12 -storepass:file "key-$who/word" -alias legion -keyalg RSA -keysize 2048 -sigalg SHA256withRSA -validity 36500 -dname "CN=$who" 2>/dev/null
    done
    signed() { java -cp "${sig[0]}" /app/Sign.java packed.apk "$1.apk" "key-$2/p12" "key-$2/word" /nowhere >/dev/null; }
    NUMBER=2 PLAIN=1 NEW='["It renews itself."]' DATE=2026-12-30 bash /app/inside.sh make
    signed two ours; signed two-theirs theirs
    python3 -I - two.apk two-changed.apk <<'END'
import sys, zipfile
data = bytearray(open(sys.argv[1], "rb").read())
with zipfile.ZipFile(sys.argv[1]) as z:
    i = z.getinfo("assets/shell.js")
data[i.header_offset + 200] ^= 1
open(sys.argv[2], "wb").write(data)
END
    tool/aapt2 link -o other.apk -I "${android[0]}" --manifest /app/AndroidManifest.xml -A assets --min-sdk-version 29 --target-sdk-version 33 --version-code 2 --version-name 2 --replace-version --rename-manifest-package org.resurgam.other res.zip
    python3 -I /app/pack.py other.apk dex.zip packed.apk /engine/libengine.so /app/LICENSE && signed two-other ours
    NUMBER=1 PLAIN=1 NEW='["The first one."]' DATE=2026-12-29 bash /app/inside.sh make
    signed one ours
    python3 -I /tests/public.py classes /parts/current-13*.txt
    mkdir -p robo/com/android/tools jars
    for a in /parts/*.aar; do python3 -I -c 'import sys, zipfile; open(sys.argv[2], "wb").write(zipfile.ZipFile(sys.argv[1]).read("classes.jar"))' "$a" "jars/$(basename "$a").jar"; done
    # Robolectric reads the app's own packed resources and its real manifest
    printf 'android_resource_apk=/work/plain.apk\nandroid_merged_manifest=/app/AndroidManifest.xml\nandroid_merged_assets=/work/assets\nandroid_custom_package=org.resurgam.legion\n' >robo/com/android/tools/test_config.properties
    mkdir -p deps && ln -sf "${android[0]}" deps/
    path="robo:classes:$(printf '%s:' $(ls /parts/*.jar | grep -v 'android-all\|/r8-\|/apksig-\|/aapt2-') jars/*.jar)"
    javac -encoding UTF-8 -nowarn -proc:none -classpath "${path}${android[0]}" -d robo /tests/java/{Fake,Embers,Check,Swiped,Robo}.java
    mkdir -p home && exec java -Xmx1200m -Djava.library.path=/engine -Duser.home=/work/home -Drobolectric.offline=true -Drobolectric.dependency.dir=/work/deps -Drobolectric.usePreinstrumentedJars=false -Drobolectric.logging=stderr -Dworld="python3 -I /tests/world.py /nab/tools/legion.py /work/world" \
        --add-opens=java.base/java.lang=ALL-UNNAMED --add-opens=java.base/java.util=ALL-UNNAMED --add-opens=java.base/java.io=ALL-UNNAMED --add-opens=java.base/java.net=ALL-UNNAMED --add-opens=java.base/java.security=ALL-UNNAMED --add-opens=java.base/java.text=ALL-UNNAMED --add-opens=java.base/jdk.internal.access=ALL-UNNAMED --enable-native-access=ALL-UNNAMED \
        -cp "$path${android[0]}" org.junit.runner.JUnitCore org.resurgam.legion.Robo
fi
plain=(Away No Key Text Code Halt Halves Tally Engine Apollo Line Road Ray Codes Nal Papers Lens Monitors Mouse Sight Scene Shown Turns Pull Slice Far Pictures Files Sounds Phone Stage Buttons Jobs Carrier Fresh Slips Rings Fire Shell)
mkdir -p classes
javac -encoding UTF-8 -nowarn -classpath "${android[0]}" -d classes $(printf '/app/java/org/resurgam/legion/%s.java ' "${plain[@]}") /tests/java/{Fake,Embers,Check,Swiped,Desk}.java
case "$1" in                # 256 MB: as much as Android gives an app
sun)    # in the container with Sunshine
    TELLS=verbose bash /tests/sun/host.sh && javac -encoding UTF-8 -nowarn -classpath "classes:${android[0]}" -d classes /tests/java/{Both,Sun}.java
    export APOLLO=47989 DISPLAY=:7; r=0; java -Djava.library.path=/engine --enable-native-access=ALL-UNNAMED -cp "classes:${android[0]}" org.resurgam.legion.Sun /app /work/fake python3 -I /tests/world.py /nab/tools/legion.py /work/world || r=$?
    cp /tmp/*.log /work/fake/app/film.* /out/ 2>/dev/null || true; exit "$r" ;;
go)     # the Go's screen: beside this container runs another one with its real picture (go/world.sh)
    javac -encoding UTF-8 -nowarn -classpath "classes:${android[0]}" -d classes /tests/java/{Both,Go}.java
    export REAL_EYE=/shared; exec java -Dwide="${WIDE:-1280}" -cp "classes:${android[0]}" org.resurgam.legion.Go /app /work/fake "$2" python3 -I /tests/world.py /nab/tools/legion.py /work/world ;;
monitors)
    export TWO="${TWO:-upright}"; bash /tests/sun/host.sh && javac -encoding UTF-8 -nowarn -classpath "classes:${android[0]}" -d classes /tests/java/Two.java
    export APOLLO=47989 DISPLAY=:7 MONITORS=/tests/sun/monitors.py; r=0; java -Djava.library.path=/engine --enable-native-access=ALL-UNNAMED -cp "classes:${android[0]}" org.resurgam.legion.Two /app /work/fake python3 -I /tests/world.py /nab/tools/legion.py /work/world || r=$?
    cp /tmp/*.log /out/ 2>/dev/null || true; exit "$r" ;;
check) python3 -I /tests/fingers.py /app "${android[0]}" && exec java -Xmx256m -Djava.library.path=/engine --enable-native-access=ALL-UNNAMED -Dworld=/work/world ${PARTS:+"-Dparts=$PARTS"} -cp "classes:${android[0]}" org.resurgam.legion.Check /app /work/fake python3 -I /tests/world.py /nab/tools/legion.py /work/world ;;
desk) exec node /tests/desk.js "${@:2}" ;;
esac
