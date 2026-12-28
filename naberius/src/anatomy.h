// What is under his skin, for when he is built up from nothing: bones, veins,
// flesh and tendons, bare skin, and last the black. Included by bat.cpp.
//
// Everything is in blocks, in the same places as the finished bat, so each
// layer fits the one under it however he moves.
#pragma once

namespace anatomy {
// When each layer starts and ends, as parts of the whole.
constexpr qreal shedEnd = .06, boneAt = .03, boneEnd = .19, veinAt = .18, veinEnd = .37, fleshAt = .36, fleshEnd = .57, skinAt = .56, skinEnd = .72, inkAt = .79, inkEnd = .97;

inline qreal part(qreal v, qreal a, qreal b) { return clamp((v - a) / (b - a), 0., 1.); }
inline qreal grain(int x, int y) { quint32 h = quint32(x + 64) * 374761393u + quint32(y + 64) * 668265263u; h = (h ^ (h >> 13)) * 1274126177u; return ((h ^ (h >> 16)) & 1023) / 1023.; }
inline qreal patch(qreal x, qreal y) { return clamp(.5 + .3 * sin(1.7 * x + .9 * y + .8) + .24 * sin(1.3 * y - 1.9 * x + 2.1), 0., 1.); }
inline qreal reach(qreal x, qreal y) { return clamp(hypot(x - 5, y - 9.2) / 13, 0., 1.); }      // how far from the heart

enum Kind { Rim, Trunk, Membrane, Arm, EarIn };

// The colour of one small block of him right now. Nothing to draw gives a see-through colour.
inline Rgba cell(qreal form, Kind kind, qreal x, qreal y, int id, quint32 dark, quint32 pale) {
    const int ix = int(std::floor(x * 2)) + id * 31, iy = int(std::floor(y * 2)); const qreal g = grain(ix, iy);
    if (form < shedEnd && g > form / shedEnd) return hex(dark);                                  // the old him, turning to ash
    const qreal ink = inkAt + (inkEnd - inkAt) * .9 * clamp(.5 * y / 12 + .4 * patch(x, y) + .1 * g, 0., 1.);
    if (form >= ink) return form < ink + .016 ? hex(0x85758f) : hex(dark);
    const qreal skin = skinAt + (skinEnd - skinAt) * .9 * clamp(.22 * g + .5 * patch(x + 3, y * 1.2) + .28 * reach(x, y), 0., 1.);
    if (form >= skin) return form < skin + .016 ? hex(0xff9fae) : kind == Trunk && g > .8 ? hex(0xf3dfe4) : hex(pale);
    if (kind == Rim) return {0, 0, 0, 0};
    const qreal flesh = fleshAt + (fleshEnd - fleshAt) * .88 * clamp(.74 * reach(x, y) + .26 * g, 0., 1.);
    if (form < flesh) return {0, 0, 0, 0};
    if (form < flesh + .014) return hex(0xff4a5e);
    if (kind == Membrane) return hex(g > .7 ? 0x6a1526 : 0x560f1f, .86);
    if (kind == EarIn) return hex(0x8e1f33);
    if (kind == Arm) return g > .72 ? hex(0xe9c4b0) : hex(0xb8334a);
    // Muscle runs in rings around the eyes and in slanting bands everywhere else.
    const qreal side = abs(x - 5), eye = hypot(side - 2.4, y - 6.8), fibre = (eye < 2.4 ? sin(eye * 5.2) : sin(side * 2.2 - y * 2.6)) + (g - .5) * .5;
    const bool tendon = (side < .5 && y < 8.4) || (y > 8.3 && y < 9 && side > 2.9 && side < 4.3) || (y > 10.2 && sin(side * 5.2) > .35) || (y < 4.8 && side > 2.4 && g > .45);
    if (tendon) return hex(g > .5 ? 0xf6dcc8 : 0xe0b5a0);
    return hex(fibre < -.6 ? 0x64101f : fibre < .05 ? 0x8c1a2f : fibre < .7 ? 0xb22a41 : 0xd04c5c);
}

// Skull, spine and ribs, two letters to a block. # bone, + its shaded side, o a hollow.
constexpr const char *skeleton[] = {
    "....############....", "..################..", ".##################.", ".##oooo######oooo##.", ".##oooo######oooo##.", ".##oooo######oooo##.", ".##oooo##oo##oooo##.",
    ".+##oo###oo###oo##+.", "..+##############+..", "...+#+##+##+##+#+...", "......#..##..#......", "...+###+.##.+###+...", "..+#.....##.....#+..", "...+###+.##.+###+..."};

constexpr quint32 redVein = 0xd01832, redLit = 0xff5a6e, blueVein = 0x3d86f0;
struct Vessel { std::vector<QPointF> p; qreal from, to; bool blue; };
inline const std::vector<Vessel> &vessels() {           // over the skull and ribs; the other side mirrors these
    static const std::vector<Vessel> v{
        {{{5, 10.4}, {4.8, 8.6}, {5, 7}, {4.7, 5.4}, {4.2, 4.3}}, 0, .45, false}, {{{4.9, 8.9}, {3.7, 8.7}, {1.6, 8.8}, {.7, 7.6}, {.9, 5.9}, {1.7, 4.9}}, .15, .7, false},
        {{{4.8, 5.6}, {3.9, 5.2}, {2.8, 5.1}, {2.1, 4.5}}, .4, .75, true}, {{{3.6, 8.7}, {3.9, 7.6}, {3.8, 6.4}, {4.3, 5.7}}, .35, .8, true}, {{{4.9, 10.3}, {3.4, 10.1}, {2.1, 10.6}, {1.5, 11.6}}, .1, .5, false},
        {{{1.2, 8.7}, {1.6, 9.5}, {2.6, 9.7}}, .5, .8, true}};
    return v;
}
}

// Small blocks along a line, up to a part of its length.
static void crawl(Pen &pen, const std::vector<QPointF> &p, qreal upto, qreal size, Rgba c, bool mirror = false) {
    qreal whole = 0; for (size_t i = 0; i + 1 < p.size(); ++i) whole += hypot(p[i + 1].x() - p[i].x(), p[i + 1].y() - p[i].y());
    qreal left = whole * upto;
    for (size_t i = 0; i + 1 < p.size() && left > 0; ++i) {
        const QPointF d = p[i + 1] - p[i]; const qreal len = hypot(d.x(), d.y());
        for (qreal s = 0; s < min(len, left); s += .25) {
            const QPointF q = p[i] + d * (s / len); const qreal x = std::floor(q.x() * 4) / 4, y = std::floor(q.y() * 4) / 4;
            pen.quad(mirror ? 10 - x - size : x, y, size, size, c);
        }
        left -= len;
    }
}
