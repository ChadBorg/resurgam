# The Go's two halves of seeing each other's screens (tools/legion_sight.py starts them): legion-eye shows this Go's screen, legion-glass shows another one's.
cmake_minimum_required(VERSION 3.22)
project(legion-sight LANGUAGES C CXX)
set(CMAKE_CXX_STANDARD 20)
set(CMAKE_AUTOMOC OFF)
find_package(PkgConfig REQUIRED)
pkg_check_modules(gst REQUIRED IMPORTED_TARGET gstreamer-1.0 gstreamer-app-1.0 gstreamer-video-1.0 gstreamer-allocators-1.0 opus glib-2.0)
pkg_check_modules(world REQUIRED IMPORTED_TARGET libpipewire-0.3 wayland-client gio-2.0 xcb)
pkg_check_modules(window REQUIRED IMPORTED_TARGET sdl3)
pkg_get_variable(wayland wayland-protocols pkgdatadir)
pkg_get_variable(wlr wlr-protocols pkgdatadir)
find_path(kde zkde-screencast-unstable-v1.xml PATH_SUFFIXES share/plasma-wayland-protocols plasma-wayland-protocols PATHS /usr REQUIRED)
find_program(scanner wayland-scanner REQUIRED)
foreach(p "layer-shell=${wlr}/unstable/wlr-layer-shell-unstable-v1.xml" "xdg-shell=${wayland}/stable/xdg-shell/xdg-shell.xml" "screencast=${kde}/zkde-screencast-unstable-v1.xml"
          "output-order=${kde}/kde-output-order-v1.xml" "lock-overlay=${kde}/kde-lockscreen-overlay-v1.xml")
    string(REGEX MATCH "^[^=]+" name "${p}")
    string(REGEX REPLACE "^[^=]+=" "" xml "${p}")
    set(made ${CMAKE_CURRENT_BINARY_DIR}/${name})
    add_custom_command(OUTPUT ${made}.h ${made}.c DEPENDS ${xml}
        COMMAND ${scanner} client-header ${xml} ${made}.h COMMAND ${scanner} private-code ${xml} ${made}.c
        COMMAND sed -i "s/\\bnamespace\\b/namespace_/g" ${made}.h VERBATIM)          # a word C++ keeps for itself
    list(APPEND protocols ${made}.h ${made}.c)
endforeach()
add_executable(legion-eye eye.cpp ${protocols})
target_include_directories(legion-eye PRIVATE ${CMAKE_CURRENT_BINARY_DIR})
target_link_libraries(legion-eye PRIVATE PkgConfig::gst PkgConfig::world)
add_executable(legion-glass glass.cpp)
target_link_libraries(legion-glass PRIVATE PkgConfig::gst PkgConfig::window)
install(TARGETS legion-eye legion-glass DESTINATION libexec/naberius)
