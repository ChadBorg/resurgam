// legion-glass as it is, and beside it a controller that only exists in here: what is pressed comes as lines of a pipe ($HANDS): "axis 2 32767", "button 1 1".
#define main glass
#include "../../sight/glass.cpp"
#undef main
#include <cstdio>
#include <thread>
int main(int argc, char **argv) {
    std::thread([] {
        std::ifstream in(getenv("HANDS")); SDL_Joystick *stick = nullptr; std::string what; int which, value;
        while (in >> what >> which >> value) {
            while (!SDL_WasInit(SDL_INIT_GAMEPAD)) SDL_Delay(20);
            SDL_LockJoysticks();
            if (!stick) { SDL_VirtualJoystickDesc d; SDL_INIT_INTERFACE(&d); d.type = SDL_JOYSTICK_TYPE_GAMEPAD; d.naxes = SDL_GAMEPAD_AXIS_COUNT; d.nbuttons = SDL_GAMEPAD_BUTTON_COUNT; d.name = "nobody's"; stick = SDL_OpenJoystick(SDL_AttachVirtualJoystick(&d)); SDL_SetJoystickVirtualAxis(stick, 4, -32768); SDL_SetJoystickVirtualAxis(stick, 5, -32768); }
            if (what == "axis") SDL_SetJoystickVirtualAxis(stick, which, Sint16(value)); else SDL_SetJoystickVirtualButton(stick, which, value);
            SDL_UnlockJoysticks();
        }
    }).detach();
    return glass(argc, argv);
}
