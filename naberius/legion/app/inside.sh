#!/usr/bin/bash
# Runs in the container, without a network. build.sh starts it.
set -euo pipefail
cd /work
android=(/parts/android-all-13-*.jar) r8=(/parts/r8-*.jar) sig=(/parts/apksig-*.jar)
case "$1" in
key)    # made once, read by nobody but its owner
    umask 077
    head -c 24 /dev/urandom | base64 | tr -d '/+=\n' >/key/word
    keytool -genkeypair -keystore /key/legion.p12 -storetype PKCS12 -storepass:file /key/word -alias legion -keyalg RSA -keysize 3072 -sigalg SHA256withRSA -validity 36500 -dname "CN=Legion" 2>/dev/null
    ;;
make)
    mkdir -p tool classes gen assets
    python3 -I -c 'import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extract("aapt2", "tool")' /parts/aapt2-*-linux.jar
    chmod +x tool/aapt2
    # what the page is made of, without its tests and notes
    cp /app/shell.js assets/
    mkdir -p assets/ui
    (cd /app/ui 2>/dev/null && find . -type f ! -path './test*' ! -name '*.md' ! -name '*.py' ! -name '.*' -print0 | xargs -0 -r cp --parents -t /work/assets/ui)
    # the small page of the tests only when it's asked for: nobody shall take that one for the app
    if [ -n "${PLAIN:-}" ]; then rm -rf assets/ui && cp -r /tests/page assets/ui; fi
    [ -s assets/ui/index.html ] || { echo "There is no page yet: ui/index.html. PLAIN=1 takes the small one of the tests." >&2; exit 1; }
    tool/aapt2 compile --dir /app/res -o res.zip
    tool/aapt2 link -o plain.apk -I "${android[0]}" --manifest /app/AndroidManifest.xml --java gen -A assets --min-sdk-version 29 --target-sdk-version 33 ${DEBUG:+--debug-mode} res.zip
    javac -encoding UTF-8 --release 8 -classpath "${android[0]}" -Xlint:all,-options,-serial,-classfile,-deprecation -Werror -d classes $(find /app/java gen -name '*.java' | sort)
    java -cp "${r8[0]}" com.android.tools.r8.D8 --release --min-api 29 --lib "$(dirname "$(dirname "$(readlink -f "$(command -v javac)")")")" --lib "${android[0]}" --output dex.zip $(find classes -name '*.class' | sort)
    python3 -I /app/pack.py plain.apk dex.zip packed.apk /engine/libengine.so /app/LICENSE
    ;;
sign)
    java -cp "${sig[0]}" /app/Sign.java packed.apk Legion.apk /key/legion.p12 /key/word /app/signer.txt
    python3 -I /app/stranger.py Legion.apk tool/aapt2 "${PLAIN:-0}" "${DEBUG:-0}"
    ;;
*)  "$@" ;;
esac
