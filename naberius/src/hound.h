// His other shape: three dog heads, a nobleman's coat and a crow's feet, after the
// engraving in the Dictionnaire Infernal of 1863. Included by bat.cpp.
//
// Drawn like the bat, in blocks, but half the size. # l h black fur, r red ear,
// m snout, n nose, k tooth, t throat, c C coat, g G braid, w v lace, f F feet, e eye.
#pragma once

namespace hound {
using Rows = std::vector<const char *>;
inline const Rows mid{"##.......", "###......", "#rr##....", "#rrr#....", "#rrrr#...", "#rrrr##..", ".########", "l########", "lh#######", "ll##ee###", "lhl#ee###", "ll##ee###", "lhl#ee#mm", "lhll##mmm", "hl.h##mnn", "lh.l##mmn", "l..h.#mmm", "h..l.#kmm"};      // left half
inline const Rows midJaw{"tktt", "mmmm", ".mmm"};
inline const Rows side{"..........##....", "..........###...", ".........#rr#...", ".........#rrr#..", ".........#rrr##.", "......##########", ".....###########", "....##ee########", "..mm##ee########", "nnmmm#ee########", "nnmmmm#########l", "mmmmmmm#######lh", ".k.kmmm######lh."};     // looks left
inline const Rows sideJaw{".kttt##", ".mmmmm#", "..mmmm#"};
inline const Rows neck{"..######", "..######", ".######.", ".#####..", "#####..."};
inline const Rows body{"....CCgwwwwgCC....", "..CCCCgwvvwgCCCC..", ".CCCCCgwwwwgCCCCC.", "cCCCCCCgvvgCCCCCCc", "cCCcCCCgwwgCCCcCCc", "cCCcCCCgvvgCCCcCCc", "cCCcCCCGwwGCCCcCCc", "cCCc.CCg##gCC.cCCc", "cggc.CCg##gCC.cggc", ".ww..CCG##GCC..ww.", "....cCCg##gCCc....", "....cccG..Gccc...."};
inline const Rows armless{"....CCgwwwwgCC....", "...CCCgwvvwgCCC...", "...CCCgwwwwgCCC...", "....CCCgvvgCCC....", "....CCCgwwgCCC....", "....CCCgvvgCCC....", "....CCCGwwGCCC....", ".....CCg##gCC.....", ".....CCg##gCC.....", ".....CCG##GCC.....", "....cCCg##gCCc....", "....cccG..Gccc...."};     // his arms are busy elsewhere
inline const Rows legs{"#......#", "f......f", "f......f"};
inline const Rows foot{"...f...", "..fff..", ".ff.ff.", "f..f..f"};

inline quint32 dark(char c) {
    switch (c) { case '#': return 0x1b171f; case 'l': return 0x2b2531; case 'h': return 0x443b4d; case 'r': return 0xc4213b; case 'e': return 0x1b171f; case 'm': return 0x373041; case 'n': return 0x0b080d; case 'k': return 0xffffff; case 't': return 0xb81a33;
        case 'c': return 0x4a1022; case 'C': return 0x6b1a30; case 'g': return 0xd9ae4f; case 'G': return 0xa67c35; case 'w': return 0xf6f2f8; case 'v': return 0xd3c8dc; case 'f': return 0x8d7f9c; } return 0x6d6079; }
inline quint32 light(char c) {      // while he mends something
    switch (c) { case '#': case 'e': return 0xf6f2f8; case 'l': return 0xdcd3e2; case 'h': return 0xc2b6cc; case 'r': return 0xe8435f; case 'm': return 0xe6dfec; case 'n': return 0x6d6079; } return dark(c); }
}

// What is left of the neck: a stub that points out and up, raw at the end, with the bone in it. head: where the other end is, while anything still holds them together.
static void drawStump(Pen &pen, const Flyer &f, const QTransform &base, const QTransform *head) {
    using anatomy::grain; pen.t = base; const bool loose = !head; const qreal beat = .5 + .5 * sin(f.time * 17);
    for (int j = -5; j <= 5; ++j) for (int i = 0; i <= 9; ++i) {        // along the neck, and across it
        const qreal u = i / 9., v = j / 5., x = 2.4 - 3.7 * u + 1.35 * v * .55, y = 4.3 - 2.3 * u + 1.35 * v * .85; const bool end = i >= 7 - int(2 * grain(j + 9, 4)); const qreal qx = std::floor(x * 2) / 2, qy = std::floor(y * 2) / 2;
        pen.quad(qx - .01, qy - .01, .52, .52, hex(!end ? (abs(v) > .85 ? 0x6d6079 : 0x1b171f) : abs(v) < .3 ? 0xf1e8d5 : grain(i, j + 7) > .6 ? 0xb8334a : 0x8c1a2f)); }
    if (loose) { pen.quad(-2.1, 1.5, .9, .7, hex(0xf1e8d5)); pen.quad(-2.4, 1.2, .5, .5, hex(0xc9b99c)); }
    static constexpr quint32 col[6] = {0xf6dcc8, 0xb8334a, 0xe0b5a0, 0x8c1a2f, 0xf6dcc8, 0xb8334a}; static constexpr qreal size[6] = {.34, .5, .32, .55, .34, .42};
    const qreal k = f.spell == Flyer::Taken ? gate::dog::stretch(f.castT) : 1 - .6 * anatomy::part(1 - f.regrow, .5, .85);
    for (int i = 0; i < 6; ++i) {
        const QPointF a(-1.7 + .32 * i, 1.0 + .5 * i);
        if (head) { const QPointF b = head->map(QPointF(.1 + .55 * i, 3.5)); if (i % 3 == 1 && k > .62 && f.spell == Flyer::Taken) thread(pen, a, a + QPointF(-.8, .7), a + QPointF(-1.2, 1.5 + .4 * sin(f.time * 9 + i)), size[i], hex(col[i])); else thread(pen, a, (a + b) / 2 + QPointF(.2 * sin(f.time * 50 + i), .5 * sin(i * 2.) + .8 * (1 - k)), b, size[i] * (1.25 - .55 * k), hex(col[i])); }
        else { const qreal sway = .5 * sin(f.time * 6 + i * 1.4); thread(pen, a, a + QPointF(-.9, .3), a + QPointF(-1. + sway, 1.1 + .55 * ((i * 2) % 5)), size[i], hex(col[i])); }
    }
    if (loose) for (int i = 0; i < 3; ++i) { const qreal h = (.8 + 1.5 * beat) * (1 - .25 * i); pen.quad(-1.9 - .5 * i, 1.4 - h - .3 * i, .45, h, hex(i % 2 ? 0xb8334a : 0xc4213b)); }       // it still pumps
}
// The other end: torn flesh under the head and, once it is off, the spine that came out with it.
static void drawNeckEnd(Pen &pen, const Flyer &f, const QTransform &t, bool off) {
    using anatomy::grain; pen.t = t;
    for (int i = 0; i < 7; ++i) { const qreal h = .5 + .9 * grain(i, 21); pen.quad(-.05 + .5 * i, 3.1, .52, h, hex(i % 3 == 1 ? 0xb8334a : i % 3 ? 0x8c1a2f : 0x64101f)); }
    if (!off) return;
    qreal x = 1.4, y = 3.7; for (int i = 0; i < 6; ++i) { const qreal w = 1.15 - .12 * i; pen.quad(x - w / 2 - .16, y - .12, w + .32, .74, hex(0x4a0f1c)); pen.quad(x - w / 2, y, w, .5, hex(0xf1e8d5)); pen.quad(x - w / 2, y + .32, w, .18, hex(0xc9b99c)); x += .34 * sin(f.time * 7 - i * .8) + .1; y += .78; }
    for (int i = 0; i < 4; ++i) { const QPointF a(.1 + .8 * i, 3.7); thread(pen, a, a + QPointF(.2, 1), a + QPointF(.6 * sin(f.time * 8 + i), 1.6 + .5 * ((i * 3) % 4)), .32, hex(i % 2 ? 0xf6dcc8 : 0xb8334a)); }
}
// The coat goes, and most of what was under it.
static void drawChest(Pen &pen, const Flyer &f, const QTransform &base) {
    using anatomy::grain; pen.t = base; const qreal o = f.flay, beat = std::pow(.5 + .5 * sin(f.time * 13), 3.);
    for (int y = 0; y < 11; ++y) for (int x = 4; x < 14; ++x) {
        const char c = hound::armless[y][x]; if (c == '.') continue; const qreal g = grain(x, y + 40), at = clamp(.72 * hypot((x - 10.5) / 7.5, (y - 4.) / 7.) + .3 * g, 0., 1.); if (at > o) continue;
        const qreal px = (11 + x - 20) / 2. + 5, py = (18 + y - 35) / 2. + 12, m = abs(x - 8.5); quint32 k = 0x23080f;
        if (at > o - .13) k = g > .6 ? 0xff7484 : 0xb8334a; else if (m < 1) k = y % 2 ? 0xc9b99c : 0xf1e8d5; else if (y < 9 && (y + int(m * .5)) % 3 == 0) k = m > 4 ? 0xc9b99c : 0xf1e8d5; else if (g > .55) k = 0x64101f;
        pen.quad(px - .01, py - .01, .52, .52, hex(k));
    }
    if (o > .45) { const qreal s = .55 + .25 * beat; pen.quad(5.9 - s, 5.4 - s, 2 * s, 2 * s, blend(0xb8334a, 0xff2f49, beat)); pen.quad(5.9 - s * .5, 5.4 - s * .6, .3, .3, hex(0xffd3da)); }
}

// Where an outer head is while they pull at it, or while it goes for them. In his own blocks.
static QTransform houndHead(const Flyer &f, int s) {
    using namespace gate; QTransform t; const qreal dir = s ? 1 : -1, x = 5 + dir * 5, now = f.castT; if (f.spell != Flyer::Taken && f.regrow <= 0) return t;
    if (f.spell != Flyer::Taken) {                      // hauled back up by its sinews
        if (s) return t; const qreal q = clamp((1 - f.regrow) / .8, 0., 1.), pull = clamp(q * q * (3 - 2 * q) + .07 * sin(q * 5 * M_PI) * (1 - q), 0., 1.);
        t.translate(x + dir * 4.5 * (1 - pull), 1 + 8 * (1 - pull)); t.rotate(dir * 70 * (1 - pull)); t.translate(-x, -1); return t;
    }
    if (s) {
        const qreal l = dog::lunge(now), hold = anatomy::part(now, dog::bite2, dog::bite2 + .05) * (1 - anatomy::part(now, dog::through, dog::through + .04)), mad = anatomy::part(now, 6.2, 6.4);
        t.translate(x + 1.6 * l + .5 * hold * sin(now * 47), 1 - 1.9 * l + .4 * mad * sin(now * 23)); t.rotate(-24 * l + 11 * hold * sin(now * 47) + mad * (9 * sin(now * 15) - 6)); t.translate(-x, -1); return t;
    }
    const qreal k = min(1., dog::stretch(now)), fear = anatomy::part(now, 3.5, 3.7) * (1 - .6 * k);
    t.translate(x - 3.6 * k + .22 * k * sin(now * 83), 1 - 2.1 * k + .16 * k * sin(now * 71)); t.rotate(31 * k + 10 * fear * sin(now * 27)); t.translate(-x, -1); return t;
}

// m: how far he has changed, from the bat without wings (0) to all of him (1).
// lone: only the head on the left, wherever it is.
static void drawHound(Pen &pen, const Flyer &f, const QTransform &base, qreal m, const QTransform *lone = nullptr) {
    const bool fight = f.spell == Flyer::Taken && f.castT > gate::grabAt - .1; const qreal fury = fight ? gate::dog::fury(f.castT) : 0;
    using namespace hound; using anatomy::grain; using anatomy::part;
    const qreal roar = f.burst < 1.1 && f.hound ? clamp(1.6 - f.burst * 1.5, 0., 1.) : 0, tide = 14 - 21 * f.pale, build = f.form;
    const bool whole = m >= 1 && build >= 1;
    auto ease = [](qreal k) { return k * k * (3 - 2 * k); }; auto spring = [](qreal k) { return k <= 0 ? 0. : k >= 1 ? 1. : 1 - std::exp(-5.5 * k) * cos(8.5 * k); };
    // One block, as raw flesh, then bare skin, then what it really is.
    auto colour = [&](char c, qreal x, qreal y, int id, qreal shown, bool old) -> Rgba {
        const int ix = int(std::floor(x * 2)) + 37 * id, iy = int(std::floor(y * 2)); const qreal g = grain(ix, iy);
        if (build < 1) { const qreal o = .1 + .5 * g * .6 + .3 * clamp(hypot(x - 5, y - 3) / 14, 0., 1.); if (build < o) return {0, 0, 0, 0}; if (build < o + .2) return hex(g > .55 ? 0xb8334a : 0x8c1a2f); if (build < o + .38) return hex(g > .8 ? 0xf3dfe4 : 0xf6f2f8); }
        else if (m < 1) {
            if (old && m < .02 + .16 * g) return hex(0x1b171f);
            if (shown < g * .5) return {0, 0, 0, 0};
            const qreal skin = .46 + .16 * g + .06 * anatomy::patch(x, y), ink = .8 + .17 * clamp(.5 * (y + 5.5) / 17.5 + .5 * g, 0., 1.);
            if (m < skin) return hex(g > .86 ? 0xf6dcc8 : g > .5 ? 0xb8334a : g > .2 ? 0x8c1a2f : 0x64101f);
            if (m < ink) return hex(m < skin + .03 ? 0xff9fae : g > .8 ? 0xf3dfe4 : 0xf6f2f8);
        }
        if (f.pale > .001 && y > tide + .9 * sin((x + 20) * 2.7)) return hex(light(c));
        return hex(dark(c));
    };
    auto draw = [&](const Rows &rows, qreal ox, qreal oy, bool flip, bool mirror, int id, const QTransform &t, qreal shown = 1, bool old = false) {
        pen.t = t; const int h = int(rows.size()), n = int(strlen(rows[0])), w = mirror ? 2 * n : n;
        auto at = [&](int x, int y) { if (x < 0 || y < 0 || x >= w || y >= h) return '.'; if (flip) x = w - 1 - x; if (mirror && x >= n) x = 2 * n - 1 - x; return rows[y][x]; };
        auto X = [&](int x) { return (ox + x - 20) / 2 + 5; }; auto Y = [&](int y) { return (oy + y - 35) / 2 + 12; };
        const Rgba rim = hex(f.pale > .5 || (m > .28 && m < .84) ? 0xb9a9c4 : 0x6d6079); constexpr qreal g = .24, o = .02;
        for (int y = 0; y < h; ++y) for (int x = 0; x < w; ++x) {          // the thin edge first
            if (at(x, y) == '.' || (at(x - 1, y) != '.' && at(x + 1, y) != '.' && at(x, y - 1) != '.' && at(x, y + 1) != '.')) continue;
            if (!whole) { const Rgba c = colour(at(x, y), X(x), Y(y), id, shown, old); if (!c.a || (m < .62 && !(old && m < .1))) continue; }
            pen.quad(X(x) - g, Y(y) - g, .5 + 2 * g, .5 + 2 * g, rim);
        }
        for (int y = 0; y < h; ++y) for (int x = 0; x < w;) {
            const char c = at(x, y); if (c == '.') { ++x; continue; }
            int run = 1; if (whole && f.pale <= .001) while (x + run < w && at(x + run, y) == c) ++run;
            const Rgba k = colour(c, X(x), Y(y), id, shown, old); if (k.a) pen.quad(X(x) - o, Y(y) - o, run * .5 + 2 * o, .5 + 2 * o, k); x += run;
        }
    };
    const qreal out = m >= 1 ? 1 : spring(part(m, .2, .72)), up = m >= 1 ? 1 : ease(part(m, .22, .66)), grown = part(m, .3, .62), eyes = m >= 1 ? 1 : part(m, .84, .96);
    const qreal nod[3] = {sin(f.time * 1.7) * 1.6, sin(f.time * 1.3 + 2) * .8, sin(f.time * 1.5 + 4) * 1.6}; const bool moves = f.lively();
    const qreal shake = m < 1 && m > 0 ? .16 * sin(f.time * 61) * (1 - part(m, .7, .9)) : 0;
    auto jaw = [&](int i) { if (fight) return 2.4 * gate::dog::jaws(i, f.castT); return std::round(2 * clamp(max(roar, i == 1 ? f.mouth : f.mouth * (.35 + .65 * abs(sin(f.time * 7 + i * 1.9)))) * 1.25, 0., 1.)); };
    auto eye = [&](qreal x, qreal y, qreal turn, bool wideHead) {               // x and y in small blocks
        if (fury > 0 && !lone) {                        // slanted, and burning
            const qreal ex = (x + 1 - 20) / 2 + 5 + turn, ey = (y + 2 - 35) / 2 + 12, in = x > 26 ? 1 : x < 10 ? -1 : x < 19 ? 1 : -1; pen.quad(ex - 1.5, ey - 1.3, 3, 2.7, hex(0xff2f49, .13 * fury));
            for (int i = -1; i <= 1; ++i) pen.quad(ex + i * .5 - .25, ey + i * in * .32 - .5, .51, .95, hex(0xff2f49)); pen.quad(ex - .2, ey - .15, .4, .35, hex(0xffd3da)); return;
        }
        const qreal cx = (x + 1 - 20) / 2 + 5 + turn, cy = (y + 2 - 35) / 2 + 12, shut = lone && f.castT > 5.25 ? 1 : build < 1 ? (build < .8 ? 1 : 0) : f.blink(); if (eyes <= 0 && m < 1) return;
        const qreal glow = max({f.glow, roar, m < 1 ? eyes : 0.}); if (glow > .01) for (qreal r : {1.9, 1.35, .9}) pen.quad(cx - r, cy - r * 1.2, 2 * r, 2.4 * r, hex(0xff2f49, glow * .14));
        const qreal h = max(.3, (wideHead ? 2. : 1.5) * (1 + .25 * f.wide + .2 * roar) * (1 - shut)), w = 1 + .5 * shut;
        if (f.happy > .5) for (const auto &q : {QPointF(-.75, .25), QPointF(-.25, -.25), QPointF(.25, .25)}) pen.quad(cx + q.x(), cy + q.y(), .5, .5, hex(0xff2f49)); else pen.quad(cx - w / 2, cy - h / 2, w, h, hex(0xff2f49));
    };
    if (!lone && (m > .28 || m >= 1)) {
        for (const qreal x : {13., 20.}) draw(foot, x, 31, false, false, 5, base, part(m, .48, .66));
        draw(legs, 16, 29, false, false, 6, base, part(m, .44, .6));
    }
    auto head = [&](int s) {                            // an outer head turns a little on its neck, and comes out of the torn shoulder
        QTransform t = base; const qreal dir = s ? 1 : -1;
        t.translate(5 - dir * 0 + shake, 0); t.translate(-dir * 7.2 * (1 - out), 5.5 * (1 - up) + 1.6 * (1 - out)); t.translate(dir * 5, 1); t.rotate((moves && !fight ? nod[s ? 2 : 0] : 0) - dir * 12 * roar + dir * 26 * (1 - out)); const qreal k = .45 + .55 * min(1., out); t.scale(k, k); t.translate(-dir * 5 - 5, -1); return houndHead(f, s) * t; };
    const bool parted = !lone && ((fight && gate::dog::stretch(f.castT) > .3) || f.regrow > 0), lost = !lone && fight && f.castT >= gate::dog::off;      // the left neck gives way
    const QTransform stuck = houndHead(f, 0);
    if (parted) drawStump(pen, f, base, lost ? nullptr : &stuck);
    if (out > .02) for (int s : {0, 1}) {
        if ((s && lone) || (!s && lost)) continue;
        const QTransform t = lone ? *lone : head(s); const qreal j = jaw(s ? 2 : 0);
        if (!s && (lone || parted)) drawNeckEnd(pen, f, t, lone);
        draw(!s && (lone || parted) ? Rows(neck.begin(), neck.begin() + 3) : neck, s ? 23 : 9, 15, !s, false, 7 + s, t);
        if (j > 1) { pen.t = t; pen.quad(s ? 11.9 : -5.3, 1.6, 3.4, .5 + j / 2, hex(0x5a1020)); for (int i = 0; i < 3; ++i) { const qreal w = i ? .42 : .55, x = s ? 14.6 - i * .95 - w : -4.6 + i * .95; pen.quad(x, 2.4, w, i ? .5 : .95, hex(0xffffff)); pen.quad(x + (s ? -.4 : .4), 1.75 + j / 2 - (i ? .1 : .45), w, i ? .5 : .85, hex(0xffffff)); } }
        draw(sideJaw, s ? 34 : -1, 15 + j, s, false, 9 + s, t); draw(side, s ? 26 : -2, 3, s, false, 11 + s, t); pen.t = t; eye(s ? 34 : 4, 9.5, 0, false);
    }
    if (lone) return;
    if (grown > 0 || m >= 1) draw(fight && f.castT > 3.72 ? armless : body, 11, 18, false, false, 13, base, 1.5 * grown - .5 * 0);
    if (f.flay > 0) drawChest(pen, f, base);
    QTransform t = base; t.translate(shake, 11 * .5 * (1 - up)); t.translate(5, -5.5); const qreal big = 1 + .11 * (1 - up); t.scale(big, big); t.translate(-5, 5.5);
    if (moves && m >= 1) { t.translate(5, 3); t.rotate(fight ? (4 + 5 * fury) * sin(f.castT * (fury > 0 ? 41 : 17)) * (f.castT < 6.3 ? 1 : .5) : nod[1]); t.translate(-5, -3); }
    draw(midJaw, 16, 17 + (up > .5 ? jaw(1) : 0), false, true, 14, t, part(m, .2, .4)); draw(mid, 11, 0, false, true, 15, t, 1, true);
    pen.t = t; for (const qreal x : {15., 23.}) eye(x, 9, f.lookX * .35, true);
}
