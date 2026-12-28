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

// How far the view turned from one picture (then) to another (now), both w x h: looks at most `reach` points to the sides of
// the guess (gx, gy). The picture is cut into ten parts that count the same, so one big bright thing close by can't outvote
// the rest, and walking towards something may make it larger, by at most `zoom`. When a camera turns, the edges of the picture
// move more than its middle: `bend` is how much, 0 for a flat picture, 2 for a usual view, 7 for a very wide one (1 / the
// focal length in picture widths, squared). Gives how well all of it fits, from 0 to 1,
// and puts the place into dx and dy and the growth into grown. `row`, if given, gets the fit for each third point sideways
// (or up and down, if `upright`), 2 * (reach / 3) + 1 numbers.
extern "C" float nab_turn(const uint8_t *then, const uint8_t *now, int w, int h, int gx, int gy, int reach, int upright, float zoom, float bend, float *dx, float *dy, float *grown, float *row) {
    const int pw = w / 5, ph = h / 4, n = reach / 3; struct Part { int x, y; }; std::vector<Part> parts;
    auto fit = [&](const Part &p, int mx, int my, int step) {                // -1 when too little of the part is still in the picture
        const uint8_t *a = then + p.y * w + p.x; const int i0 = max(0, -mx), i1 = min(pw, w - mx), j0 = max(0, -my), j1 = min(ph, h * 5 / 6 - my);
        if ((i1 - i0) * 2 < pw || (j1 - j0) * 2 < ph) return -1.f;
        int k = 0; int64_t sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
        for (int j = j0; j < j1; j += step) for (int i = i0; i < i1; i += step) { const int u = a[j * w + i], v = now[(my + j) * w + mx + i]; sa += u; sb += v; saa += u * u; sbb += v * v; sab += u * v; ++k; }
        const double va = double(saa) * k - double(sa) * sa, vb = double(sbb) * k - double(sb) * sb;
        return vb < 4. * k * k ? 0.f : max(0.f, float((double(sab) * k - double(sa) * sb) / std::sqrt(max(1., va) * vb)));
    };
    for (int i = 0; i < 5; ++i) for (int j = 0; j < 2; ++j) {                // not the plain ones, they fit everywhere
        const Part p{(w - pw) * i / 4, h / 14 + j * ph}; int lo = 255, hi = 0;
        for (int y = 0; y < ph; y += 2) for (int x = 0; x < pw; x += 2) { const int v = then[(p.y + y) * w + p.x + x]; lo = min(lo, v); hi = max(hi, v); }
        if (hi - lo > 16) parts.push_back(p);
    }
    auto all = [&](int x, int y, float z, int step) {
        float sum = 0; int count = 0;
        for (auto &p : parts) {
            const float X = (p.x + pw / 2.f - w / 2.f) / w * (1 + z), Y = (p.y + ph / 2.f - h / 2.f) / w * (1 + z), dx = float(x) / w, dy = float(y) / w;
            const float s = max(.3f, 1 - X * dx * bend), X1 = (X + dx) / s, Y1 = Y * std::sqrt(1 + dx * dx * bend) / s, q = max(.3f, 1 - Y1 * dy * bend), X2 = X1 * std::sqrt(1 + dy * dy * bend) / q, Y2 = (Y1 + dy) / q;
            const float f = fit(p, int(std::lround(X2 * w + w / 2.f - pw / 2.f)), int(std::lround(Y2 * w + h / 2.f - ph / 2.f)), step);
            if (f >= 0) sum += f, ++count;
        }
        return count * 2 < int(parts.size()) || count < 3 ? 0.f : sum / count;
    };
    float best = -1, bz = 0; int bx = gx, by = gy; *dx = gx; *dy = gy; *grown = 0;
    if (row) std::fill(row, row + 2 * n + 1, 0.f);
    if (parts.size() < 3) return 0;
    for (int zi = zoom > 0 ? -2 : 0; zi <= (zoom > 0 ? 4 : 0); ++zi) for (int d = -n; d <= n; ++d) for (int e = -2; e <= 2; ++e) {
        const int x = gx + 3 * (upright ? e : d), y = gy + 3 * (upright ? d : e); const float f = all(x, y, zi * zoom / 4, 3);
        if (row) row[d + n] = max(row[d + n], f);
        if (const float g = f - .0012f * float(abs(3 * d) + abs(3 * e)) - .004f * float(abs(zi)); g > best) best = g, bx = x, by = y, bz = zi * zoom / 4;     // when in doubt, the nearer one
    }
    const int mx = bx, my = by; const float mz = bz; best = -1;
    for (int k = zoom > 0 ? -1 : 0; k <= (zoom > 0 ? 1 : 0); ++k) for (int j = -2; j <= 2; ++j) for (int i = -2; i <= 2; ++i)
        if (const float z = mz + float(k) * zoom / 8, f = all(mx + i, my + j, z, 2); f > best) best = f, bx = mx + i, by = my + j, bz = z;
    *dx = float(bx); *dy = float(by); *grown = bz; return best;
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
