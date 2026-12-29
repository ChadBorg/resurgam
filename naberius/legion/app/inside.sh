#!/usr/bin/bash
# Runs in the container, without a network. build.sh starts it.
set -euo pipefail
cd /work
android=(/parts/android-all-13-*.jar) r8=(/parts/r8-*.jar) sig=(/parts/apksig-*.jar)
export JAVA_TOOL_OPTIONS=
case "$1" in
key)    # made once, read by nobody but its owner
    umask 077
    head -c 24 /dev/urandom | base64 | tr -d '/+=\n' >/key/word
    keytool -genkeypair -keystore /key/legion.p12 -storetype PKCS12 -storepass:file /key/word -alias legion -keyalg RSA -keysize 3072 -sigalg SHA256withRSA -validity 36500 -dname "CN=Legion" 2>/dev/null
    ;;
make)
    mkdir -p tool res classes assets
    python3 -I -c 'import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extract("aapt2", "tool")' /parts/aapt2-*-linux.jar
    chmod +x tool/aapt2
    # what the page is made of, without its tests and notes
    cp /app/shell.js assets/
    mkdir -p assets/ui
    (cd /app/ui 2>/dev/null && find . -type f ! -path './test*' ! -name '*.md' ! -name '*.py' ! -name '.*' -print0 | xargs -0 -r cp --parents -t /work/assets/ui)
    javac -nowarn -encoding UTF-8 --release 8 -classpath "${android[0]}" -Xlint:all,-options,-serial,-classfile -Werror -d classes $(find /app/java -name '*.java' | sort) 2>&1 | grep -v 'Note: \|warning: \[options\]' || true
    [ -s classes/org/resurgam/legion/Main.class ]
    java -cp "${r8[0]}" com.android.tools.r8.D8 --release --min-api 29 --lib "$(dirname "$(dirname "$(readlink -f "$(command -v javac)")")")" --lib "${android[0]}" --output dex.zip $(find classes -name '*.class' | sort)
    tool/aapt2 compile --dir /app/res -o res.zip
    tool/aapt2 link -o plain.apk -I "${android[0]}" --manifest /app/AndroidManifest.xml -A assets --min-sdk-version 29 --target-sdk-version 33 ${DEBUG:+--debug-mode} res.zip
    python3 -I /app/pack.py plain.apk dex.zip packed.apk
    ;;
sign)
    java -cp "${sig[0]}" /app/Sign.java packed.apk Legion.apk /key/legion.p12 /key/word
    ;;
*)  "$@" ;;
esac
