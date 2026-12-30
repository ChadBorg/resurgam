// Opens the Go's controller for Naberius (hold.cpp), as a small program of its own.
//
// All controller devices share one lock in the system. When a controller gets stuck while somebody holds it, every
// program that opens or closes one waits for good, and can't even be ended any more. A thread would keep all of
// Naberius waiting with it, so this happens here: he goes on without the button, ends when he should, and gets the
// controller as soon as it opens.
//
// He asks for it with one byte and gets one back: d for the made-up Steam Deck controller, x for the Xbox one, n for
// none, and with the first two the open device. A copy stays here until he asks again, so closing it for good is never his to do either.
#include <cstring>
#include <dirent.h>
#include <fcntl.h>
#include <fstream>
#include <iterator>
#include <linux/input.h>
#include <string>
#include <sys/ioctl.h>
#include <sys/socket.h>
#include <unistd.h>
#include <vector>

static std::vector<std::string> in(const std::string &folder, const char *start) {
    std::vector<std::string> all; DIR *d = opendir(folder.c_str()); if (!d) return all;
    while (const dirent *e = readdir(d)) if (!strncmp(e->d_name, start, strlen(start))) all.push_back(e->d_name);
    closedir(d); return all;
}
static bool says(const std::string &file, std::initializer_list<const char *> what) {
    std::ifstream f(file); const std::string all{std::istreambuf_iterator<char>(f), {}};
    for (const char *w : what) if (all.find(w) == std::string::npos) return false;
    return true;
}
// Only reading along must never wait. The opening itself waits whatever one asks for, and a test makes use of that.
static int reach(const std::string &path) { const int f = open(path.c_str(), O_RDONLY | O_CLOEXEC); if (f >= 0) fcntl(f, F_SETFL, O_NONBLOCK); return f; }

static char find(int &fd) {
    const char *t = getenv("NABERIUS_PADS"); const std::string top = t ? t : "";            // a made-up system, for tests
    for (const std::string &n : in(top + "/sys/class/hidraw", "hidraw")) {
        const std::string about = top + "/sys/class/hidraw/" + n + "/device/uevent";
        if (!says(about, {"HID_ID=0003:000028DE:"}) || (says(about, {"HID_PHYS=usb-"}) && !says(about, {"/input2"}))) continue;       // a whole Deck also shows a mouse and a keyboard
        if ((fd = reach(top + "/dev/" + n)) >= 0) return 'd';
    }
    // With both arms off the Go shows them as an Xbox Elite controller instead. Only its Y1 is passed on.
    const std::string made = top + "/sys/devices/virtual/input/";
    for (const std::string &n : in(made, "input")) {
        if (!says(made + n + "/name", {"Elite"})) continue;
        for (const std::string &e : in(made + n, "event")) {
            if ((fd = reach(top + "/dev/input/" + e)) < 0) continue;
            unsigned char keys[KEY_MAX / 8 + 1] = {}, none[KEY_MAX / 8 + 1] = {}; keys[BTN_TRIGGER_HAPPY7 / 8] |= 1 << BTN_TRIGGER_HAPPY7 % 8;
            for (int type : {EV_KEY, EV_ABS, EV_REL, EV_MSC}) { input_mask m{}; m.type = type; m.codes_size = sizeof keys; m.codes_ptr = reinterpret_cast<unsigned long>(type == EV_KEY ? keys : none); ioctl(fd, EVIOCSMASK, &m); }
            return 'x';
        }
    }
    return 'n';
}

int main() {
    // Nothing of his stays open in here: were this stuck when he ends, he would still count as running
    if (const int n = open("/dev/null", O_RDWR); n >= 0) { dup2(n, 1); dup2(n, 2); }
    close_range(3, ~0u, 0);
    int fd = -1;
    for (char ask; recv(0, &ask, 1, 0) == 1;) {
        if (fd >= 0) { close(fd); fd = -1; }
        char what = find(fd); iovec v{&what, 1}; alignas(cmsghdr) char room[CMSG_SPACE(sizeof fd)] = {};
        msghdr m{}; m.msg_iov = &v; m.msg_iovlen = 1;
        if (fd >= 0) {
            m.msg_control = room; m.msg_controllen = sizeof room; cmsghdr *c = CMSG_FIRSTHDR(&m);
            c->cmsg_level = SOL_SOCKET; c->cmsg_type = SCM_RIGHTS; c->cmsg_len = CMSG_LEN(sizeof fd); memcpy(CMSG_DATA(c), &fd, sizeof fd);
        }
        if (sendmsg(0, &m, MSG_NOSIGNAL) != 1) break;
    }
    return 0;
}
