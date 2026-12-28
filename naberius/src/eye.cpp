// The quick part of seeing, for tools/nab-possess: making a picture of the game small, telling how much of it
// changed, and finding a piece of it again a moment later. A move that follows what it sees does this many times
// a second, which is too much for Python.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <vector>
using std::max, std::min;

// An NV12 picture (brightness first, then colour at half size) down to ow x oh, by averaging.
extern "C" void nab_shrink(const uint8_t *in, int row, int w, int h, uint8_t *out, int ow, int oh) {
    auto plane = [&](const uint8_t *from, int fw, int fh, uint8_t *to, int tw, int th, int step) {
        for (int y = 0; y < th; ++y) {
            const int y0 = int(int64_t(y) * fh / th), y1 = max(y0 + 1, int(int64_t(y + 1) * fh / th)), sy = max(1, (y1 - y0) / 3);
            for (int x = 0; x < tw; ++x) {
                const int x0 = int(int64_t(x) * fw / tw), x1 = max(x0 + 1, int(int64_t(x + 1) * fw / tw)), sx = max(1, (x1 - x0) / 3);
                for (int c = 0; c < step; ++c) {
                    int sum = 0, n = 0;
                    for (int j = y0; j < y1; j += sy) for (int i = x0; i < x1; i += sx) sum += from[j * row + i * step + c], ++n;
                    to[(y * tw + x) * step + c] = uint8_t(sum / n);
                }
            }
        }
    };
    plane(in, w, h, out, ow, oh, 1); plane(in + size_t(row) * h, w / 2, h / 2, out + ow * oh, ow / 2, oh / 2, 2);
}

// The part of n points, from 0 to 1, that differ by more than the limit.
extern "C" float nab_differ(const uint8_t *a, const uint8_t *b, int n, int limit) {
    int d = 0; for (int i = 0; i < n; ++i) d += abs(int(a[i]) - int(b[i])) > limit; return n ? float(d) / n : 0;
}

// Looks for a piece (pw x ph) in a picture (w x h), at most rx and ry away from where its middle was. Gives how well
// the best place fits, from -1 to 1, and puts the place into x and y. Brightness as a whole doesn't matter.
extern "C" float nab_seek(const uint8_t *piece, int pw, int ph, const uint8_t *now, int w, int h, int cx, int cy, int rx, int ry, int *x, int *y) {
    auto fit = [&](int mx, int my, int step) {
        const int left = mx - pw / 2, top = my - ph / 2; int64_t a = 0, b = 0, aa = 0, bb = 0, ab = 0; int n = 0;
        for (int j = max(0, -top); j < ph && top + j < h; j += step) {
            const uint8_t *p = piece + j * pw, *q = now + (top + j) * w + left; const int end = min(pw, w - left);
            int sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0, k = 0;
            for (int i = max(0, -left); i < end; i += step) { const int u = p[i], v = q[i]; sa += u; sb += v; saa += u * u; sbb += v * v; sab += u * v; ++k; }
            a += sa; b += sb; aa += saa; bb += sbb; ab += sab; n += k;
        }
        if (n * step * step * 5 < pw * ph * 2) return -1.f;                  // too little of it is on the picture
        const double va = double(aa) * n - double(a) * a, vb = double(bb) * n - double(b) * b;
        return va < 1 || vb < 1 ? -1.f : float((double(ab) * n - double(a) * b) / std::sqrt(va * vb));
    };
    float best = -2; int bx = cx, by = cy;
    for (int j = -ry; j <= ry; j += 3) for (int i = -rx; i <= rx; i += 3) {
        const float f = fit(cx + i, cy + j, 3) - 1e-4f * float(abs(i) + abs(j)) / 3; if (f > best) best = f, bx = cx + i, by = cy + j;     // when in doubt, the nearer one
    }
    const int mx = bx, my = by; best = -2;
    for (int j = -3; j <= 3; ++j) for (int i = -3; i <= 3; ++i) if (const float f = fit(mx + i, my + j, 1); f > best) best = f, bx = mx + i, by = my + j;
    *x = bx; *y = by; return best;
}

// Where two pictures differ: up to `most` patches, the biggest first, each as how many points, the middle (x, y) and the
// edges (left, top, right, bottom). Points up to two apart belong together. Gives how many there are.
extern "C" int nab_changes(const uint8_t *a, const uint8_t *b, int w, int h, int limit, int least, int *out, int most) {
    std::vector<uint8_t> on(size_t(w) * h); for (int i = 0; i < w * h; ++i) on[i] = abs(int(a[i]) - int(b[i])) > limit;
    std::vector<std::array<int, 7>> found; std::vector<int> todo;
    for (int s = 0; s < w * h; ++s) if (on[s]) {
        std::array<int, 7> c{0, 0, 0, w, h, 0, 0}; int64_t sx = 0, sy = 0; todo.assign(1, s); on[s] = 0;
        while (!todo.empty()) {
            const int k = todo.back(); todo.pop_back(); const int x = k % w, y = k / w; ++c[0]; sx += x; sy += y;
            c[3] = min(c[3], x); c[4] = min(c[4], y); c[5] = max(c[5], x); c[6] = max(c[6], y);
            for (int j = max(0, y - 2); j <= min(h - 1, y + 2); ++j) for (int i = max(0, x - 2); i <= min(w - 1, x + 2); ++i) if (on[j * w + i]) on[j * w + i] = 0, todo.push_back(j * w + i);
        }
        if (c[0] >= least) c[1] = int(sx / c[0]), c[2] = int(sy / c[0]), found.push_back(c);
    }
    std::sort(found.begin(), found.end(), [](auto &p, auto &q) { return p[0] > q[0]; });
    const int n = min(most, int(found.size())); for (int i = 0; i < n; ++i) std::copy(found[i].begin(), found[i].end(), out + 7 * i);
    return n;
}
