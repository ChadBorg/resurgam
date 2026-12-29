#!/usr/bin/bash
# Runs in the container, without a network: make.sh arm64 | here. arm64 is for the Thor, here is the same code for this computer, for the tests.
set -euo pipefail
api=29 w=/tmp/w; mkdir -p "$w"/{mbed,opus,obj}; cd "$w"
open() { tar --no-same-owner -xf "/parts/$1" -C "$2" "${@:3}"; }
open moonlight.tar.gz .
ml="$(dirname "$(find . -type d -name moonlight-common-c | head -1)")"
open mbedtls.tar.bz2 mbed --strip-components=1
open opus.tar.gz opus --strip-components=1
flags=(-fPIC -O2 -g0 -ffunction-sections -fdata-sections -fvisibility=hidden -fstack-protector-strong -DNDEBUG -ffile-prefix-map="$w"=.)
if [ "$1" = arm64 ]; then
    mkdir -p inc lib start jni log
    open libc-include.tgz inc; mkdir -p kernel; open kernel-uapi.tgz kernel; open arch-common.tgz start; open jni.tgz jni; open liblog.tgz log
    cp -r kernel/uapi/. kernel/android/uapi/. inc/; mv inc/asm-arm64/asm inc/asm; cp jni/jni.h inc/; cp log/include/android/log.h inc/android/
    python3 -I /engine/stubs.py lib "$api" libc=/parts/libc.map.txt libm=/parts/libm.map.txt libdl=/parts/libdl.map.txt >/dev/null
    cc=(clang "--target=aarch64-linux-android$api" -march=armv8-a -mno-outline-atomics -mbranch-protection=standard -D_FORTIFY_SOURCE=2 -nostdinc -isystem "$(clang -print-resource-dir)/include" -isystem "$w/inc")
    # everything has to be found (-z defs), nothing is writable and runnable, and it fits devices with pages of 16 KB
    ld() { ld.lld -shared -soname libengine.so -z now -z relro -z defs -z max-page-size=16384 --build-id=sha1 --hash-style=gnu --gc-sections -s --version-script=/engine/names.txt -o "$1" obj/start/*crtbegin_so.c.o $(find obj -name '*.o' ! -path 'obj/start/*' | sort) obj/start/*crtend_so.S.o -Llib -lc -lm -ldl; }
else
    java="$(dirname "$(dirname "$(readlink -f "$(command -v javac)")")")"
    cc=(clang -I"$java/include" -I"$java/include/linux")
    ld() { clang -shared -Wl,-z,defs -Wl,--gc-sections -Wl,--version-script=/engine/names.txt -fuse-ld=lld -o "$1" $(find obj -name '*.o' | sort) -lm -lpthread -ldl; }
fi
all() {         # all NAME "flags" files: what doesn't compile ends it
    local to="obj/$1"; mkdir -p "$to"
    printf '%s\n' "${@:3}" | xargs -P "$(nproc)" -I{} bash -c 'f="$1"; shift; "$@" -c "$f" -o "'"$to"'/${f//\//_}.o" || exit 255' _ {} "${cc[@]}" "${flags[@]}" $2
}
[ "$1" != arm64 ] || all start "-w" start/crtbegin_so.c start/crtend_so.S
all mbed "-w -DMBEDTLS_NO_UDBL_DIVISION -Imbed/include -Imbed/library" mbed/library/*.c
mapfile -t files < <(cat opus/opus_sources.mk opus/celt_sources.mk opus/silk_sources.mk | tr ' \\=\t' '\n\n\n\n' | grep -E '^(src|celt|silk)/[a-z_A-Z0-9/]+\.c$' | grep -vE '/(x86|arm|mips|tests|fixed)/|demo|compare' | sort -u | sed 's#^#opus/#')
all opus "-w -DOPUS_BUILD -DUSE_ALLOCA -DHAVE_LRINT -DHAVE_LRINTF -DFLOATING_POINT -DPACKAGE_VERSION=\"1.6\" -Iopus/include -Iopus/celt -Iopus/silk -Iopus/silk/float -Iopus/src" "${files[@]}"
c="$ml/moonlight-common-c"
all engine "-w -DHAS_SOCKLEN_T=1 -DLC_ANDROID -DHAVE_CLOCK_GETTIME=1 -DUSE_MBEDTLS -I$c/src -I$c/enet/include -I$c/nanors -I$c/nanors/deps/obl -Imbed/include" $c/src/*.c $(ls $c/enet/*.c | grep -v win32) $c/nanors/rs.c $c/nanors/deps/obl/oblas_common.c $c/nanors/deps/obl/oblas_lite.c
all own "-Wall -Wextra -Wno-unused-parameter -Werror -I$c/src -Iopus/include" /engine/engine.c
ld /out/libengine.so.new
if [ "$1" = arm64 ]; then
    need="$(llvm-readelf -d /out/libengine.so.new | sed -n 's/.*Shared library: \[\(.*\)\]/\1/p' | sort | tr '\n' ' ')"
    [ "$need" = "libc.so libdl.so libm.so " ] || [ "$need" = "libc.so libm.so " ] || { echo "It wants more than Android promises: $need" >&2; exit 1; }
fi
mv /out/libengine.so.new /out/libengine.so
