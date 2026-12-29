// The ooze, the tentacles and the doors he leaves through. Included by bat.cpp.
//
// The ooze is a grid of half blocks. Each knows how far it is from the surface, so
// separate parts flow into each other, and all of it looks wet from one side.
#pragma once

namespace gate {
using anatomy::part; using anatomy::grain; using anatomy::patch;
inline qreal ease(qreal k) { return k * k * (3 - 2 * k); }
constexpr qreal openW = 9, top = -25.7, tall = ground - top, eyeY = -16.4;         // the doorway

// ------------------------------------------------------------------- the ooze
struct Goo {
    static constexpr int W = 82, H = 78; static constexpr qreal left = -20.5, up = -30;
    std::vector<float> d = std::vector<float>(W * H, 9), one = d; int x0 = W, x1 = -1, y0 = H, y1 = -1; bool used = false;
    static qreal X(int i) { return left + (i + .5) * .5; } static qreal Y(int j) { return up + (j + .5) * .5; }
    void blob(qreal x, qreal y, qreal r) {              // part of the thing being drawn now
        const qreal far = r + 1.6;
        const int a = max(0, int((x - far - left) * 2)), b = min(W - 1, int((x + far - left) * 2)), e = max(0, int((y - far - up) * 2)), f = min(H - 1, int((y + far - up) * 2));
        for (int j = e; j <= f; ++j) for (int i = a; i <= b; ++i) { float &v = one[j * W + i]; v = min(v, float(hypot(X(i) - x, Y(j) - y) - r)); }
        x0 = min(x0, a); x1 = max(x1, b); y0 = min(y0, e); y1 = max(y1, f);
    }
    void merge(float k = 1.1f) { used = true;           // that thing is done: let it flow into the rest
        for (int j = y0; j <= y1; ++j) for (int i = x0; i <= x1; ++i) {
            float &a = d[j * W + i], &b = one[j * W + i]; const float h = max(k - std::abs(a - b), 0.f) / k; a = min(a, b) - h * h * k * .25f; b = 9; }
        x0 = y0 = max(W, H); x1 = y1 = -1;
    }
    template <class F> void fill(F f) { for (int j = 0; j < H; ++j) for (int i = 0; i < W; ++i) one[j * W + i] = float(f(X(i), Y(j))); x0 = y0 = 0; x1 = W - 1; y1 = H - 1; }
    enum Look { Ooze, Skin, Front, Near, Cloth, Black };              // Front: across him, so a little lighter than he is. Near: the one to keep an eye on
    void draw(Pen &pen, qreal t, Look look = Ooze) const {
        auto at = [&](int i, int j) { return i < 0 || j < 0 || i >= W || j >= H ? 9.f : d[j * W + i]; };
        static constexpr quint32 tones[6][4] = {{0x6a5c76, 0x0c090f, 0x2f2539, 0x8d7ca0}, {0x8c1a2f, 0x241c28, 0xb8334a, 0xf6dcc8}, {0x8a7a9b, 0x231a2e, 0x4a3b5b, 0xb3a3c4}, {0xa995be, 0x33264a, 0x68538a, 0xd6c9e4}, {0xb8334a, 0x4a1022, 0x6b1a30, 0xd9ae4f}, {0x6a5c76, 0x0c090f, 0x19131f, 0x3a2f45}};
        const Rgba rim = hex(tones[look][0]), deep = hex(tones[look][1]), murk = hex(0x19131f), wet = hex(tones[look][2]), shine = hex(tones[look][3]); constexpr qreal g = .22, o = .015;
        for (int j = 0; j < H; ++j) for (int i = 0; i < W; ++i) if (at(i, j) < 0 && (at(i - 1, j) >= 0 || at(i + 1, j) >= 0 || at(i, j - 1) >= 0 || at(i, j + 1) >= 0)) pen.quad(left + i * .5 - g, up + j * .5 - g, .5 + 2 * g, .5 + 2 * g, rim);
        auto kind = [&](int i, int j) {
            const float v = at(i, j); if (v >= 0) return 0; if (v > -.3f) return 1;
            if (v < -1.5f) { const qreal x = X(i), y = Y(j); return sin(x * .55 + 1.5 * sin(y * .33 + t * 1.6)) + sin(y * .6 + 1.2 * sin(x * .4 - t * 1.3)) > 1.15 ? 4 : 1; }     // it turns over slowly inside
            const float gx = at(i + 1, j) - at(i - 1, j), gy = at(i, j + 1) - at(i, j - 1), n = max(.01f, std::hypot(gx, gy)), lit = -(gx * .55f + gy * .83f) / n;     // the light comes from above, a little from the left
            return lit > .93f && v > -.9f && (i + 2 * j) % 5 < 2 ? 3 : lit > .5f && v > -1.15f ? 2 : 1; };
        for (int j = 0; j < H; ++j) for (int i = 0; i < W;) {
            const int k = kind(i, j); int run = 1; while (i + run < W && kind(i + run, j) == k) ++run;
            if (k) pen.quad(left + i * .5 - o, up + j * .5 - o, run * .5 + 2 * o, .5 + 2 * o, k == 1 ? deep : k == 2 ? wet : k == 4 ? murk : shine);
            i += run;
        }
    }
};

// How far down the black has run at this place. Every column has its own speed, so it hangs in long drips.
inline qreal runsTo(qreal x, qreal t, qreal from) { const qreal n = clamp(.5 + .3 * sin(x * 1.25 + 1) + .26 * sin(x * .57 + 2.4) + .1 * sin(x * 2.9), 0., 1.), k = part(t, from + .34 * n, from + .34 + .42 * n); return -31 + 38.5 * k * k; }

// The pool on the floor, and at the end what becomes of the doors.
inline void mass(Goo &g, qreal t) {
    const qreal pool = ease(part(t, 0, .7)) * (1 - ease(part(t, over - .4, over - .03)));       // what lies on the floor
    if (pool > .02) { const qreal w = 11.8 * pool, h = 1.05 * min(1., pool * 1.5); g.fill([&](qreal x, qreal y) { const qreal b = 1 + .07 * sin(x * 1.3 + t * 2) + .05 * sin(x * 2.9 - t * 3); return (hypot(x / (w * b), (y - ground - .15) / h) - 1) * h; }); g.merge(); }
    t -= shutAt - 6.95; if (t < 7.4) return;
    // The doors decay: black runs down over them in drips, they lose their shape, and sink away as lumps.
    static constexpr struct { qreal x, top, r, late; } lumps[] = {{.6, -23, 5.4, .3}, {-4.8, -23.8, 4.6, .1}, {5.4, -22, 5., 0}, {-9, -21.6, 3.6, .2}, {9.2, -23, 3.4, .35}, {-9.6, -2, 4.2, .5}, {9.8, -1, 4., .45}};
    const qreal soft = ease(part(t, 7.8, 8.12)); if (t > 8.55) return;
    std::vector<qreal> line(Goo::W); for (int i = 0; i < Goo::W; ++i) line[i] = runsTo(Goo::X(i), t, 7.36);
    g.fill([&](qreal x, qreal y) {
        const qreal qx = abs(x) - openW - 1.35, qy = max(top - 1.35 - y, y - ground); qreal box = max(qx, qy), d = 9; const qreal wx = x + (.6 * sin(y * .45 + t * 4) + .35 * sin(y * 1.1 - t * 6)) * soft;
        if (soft > 0) for (const auto &l : lumps) {
            const qreal k = 1 - std::pow(part(t, 7.9 + .2 * l.late, 8.36 + .26 * l.late), 1.7); if (k <= .01) continue;
            const qreal e = hypot(wx - l.x, y - clamp(y, ground + 1 + (l.top - ground - 1) * k, ground + 1.)) - l.r * (.35 + .65 * k) - .6 * sin(y * .5 - t * 5 + l.x), h = max(2.2 - abs(d - e), 0.) / 2.2; d = min(d, e) - h * h * .55;
        }
        d = box + (d - box) * soft;
        return max(d, (y - line[clamp(int((x - Goo::left) * 2), 0, Goo::W - 1)]) * .5); });
    g.merge(1.6f);
    if (soft > .3) for (int i = 0; i < 12; ++i) {                              // it boils
        const qreal life = std::fmod(t * 1.7 + i * .37, 1.), k = 1 - std::pow(part(t, 7.9, 8.45), 1.7);
        g.blob(-10 + 20. * ((i * 5) % 12) / 11, ground - (22 + 5 * sin(i * 2.)) * k * ((i % 3 + 1) / 3.) - 1.5 * life, (1.1 + .5 * (i % 3)) * sin(life * M_PI) * k); g.merge(1.5f);
    }
}

// -------------------------------------------------------------- the tentacles
// kind: 0 around his body, 1 around a wing, 2 only feels about, 3 goes for his face. from: how high it comes out.
struct Arm { int side; qreal y; int kind; qreal from; };
constexpr Arm arms[] = {{-1, -18, 2, -10.2}, {1, -20.5, 2, -10.8}, {-1, 0, 1, -7.4}, {1, 0, 1, -8.4}, {-1, 4.5, 0, -5}, {1, 0, 3, -6}};       // few enough that his face is always in the clear
inline QPointF curve(QPointF a, QPointF b, QPointF c, QPointF d, qreal s) { const qreal r = 1 - s; return a * (r * r * r) + b * (3 * r * r * s) + c * (3 * r * s * s) + d * (s * s * s); }

// The head they tore off: held up for all to see, then through the door with it. From his blocks to the place around the door.
inline QTransform severed(const Flyer &f, const QTransform &body, qreal t) {
    if (t < dog::off) return houndHead(f, 0) * body;
    const qreal u = t - dog::off, fling = 1 - std::pow(1 - part(u, 0, .2), 3.), in = ease(part(u, .5, .92)), s = .95 - .72 * in; const QPointF from = (houndHead(f, 0) * body).map(QPointF(.8, 2.6));
    const QPointF up(-12.2 + .5 * sin(t * 11), -12.5 + .4 * sin(t * 17)), at = (from + (up - from) * fling) * (1 - in) + QPointF(0, -14.5) * in; QTransform m; m.translate(at.x(), at.y()); m.rotate(31 - 44 * fling + 9 * sin(t * 13) * (1 - in) - 150 * in); m.scale(s, s); m.translate(-.8, -2.6); return m;
}
constexpr qreal goneBy = dog::off + .93;

struct Feeler { int kind; bool bitten; Goo back, front, flap; std::vector<std::array<qreal, 3>> suckers; std::vector<std::array<QPointF, 3>> sinews; };
inline void tentacles(std::vector<Feeler> &all, const Flyer &f, const QTransform &body, qreal t) {
    const bool hd = f.hound; const qreal in = haul(t, hd), size = 1 - shrink * in, angry = hd ? dog::fury(t) : rage(t); const QPointF him(0, in * holeY + .3); const qreal wide = hd ? 5.9 : 6.4;
    for (int i = 0; i < int(std::size(arms)); ++i) {
        const Arm &a = arms[i]; const qreal dir = a.side; if (hd && a.kind == 1 && a.side < 0 && t > goneBy) continue;
        const bool prey = hd && i == 1;                  // the head on the right gets hold of this one
        static constexpr Key comes[] = {{2.28, 0}, {2.5, .2}, {2.68, .24}, {2.98, 1}};       // first the tips, feeling around the edge, and then all of it
        qreal reach = along(comes, t - .045 * ((i * 5) % 6)); if (a.kind == 2) reach *= 1 - ease(part(t, 6.65, 7.2)); if (prey) reach *= 1 - .42 * part(t, dog::through, dog::through + .05); if (reach <= .02) continue;
        const qreal w = prey ? ease(part(t, 5., 5.5)) * (1 - ease(part(t, dog::through, dog::through + .16))) : a.kind == 2 ? 0 : a.kind == 3 ? hd ? ease(part(t, 5.75, 6.2)) : ease(part(t, 3.45, 3.85)) : ease(part(t, 3.08 + .05 * (i - 2), 3.42 + .05 * (i - 2)));
        const bool wingy = a.kind == 1 && !f.hound; const Pose pose = wingy ? poseOf(f, a.side > 0) : Pose(); if (pose.hidden) continue; const auto &limb = f.limb[a.side > 0];
        const qreal taut = wingy && limb.state == Flyer::Tearing ? part(limb.t, 0, .12) : 0; const bool away = limb.state == Flyer::Tearing && limb.t > Flyer::snapAt + .15;
        const QTransform collar = hd && a.kind == 1 ? (a.side < 0 ? severed(f, body, t) : houndHead(f, 1) * body) : QTransform();
        auto onWing = [&](qreal u, qreal h) { if (hd) return collar.map(QPointF(5 + dir * (5.4 - 1.7 * cos(h)), 3.1 - 1.5 * u + .4 * sin(h))); return body.map(pose.t.map(QPointF(5 + dir * (10.5 - 3.8 * u), 7.2 - 2.7 * cos(h)))); };
        all.emplace_back(); all.back().kind = a.kind; all.back().bitten = a.kind == 0 && t > bites[0]; Goo &back = all.back().back, &front = all.back().front; auto &suckers = all.back().suckers;
        const QPointF root(dir * .1, a.from), wing = wingy || (hd && a.kind == 1) ? onWing(0, 0) : him + QPointF(dir * 10.5, -2.7) * size;
        const QPointF touch = a.kind == 1 ? wing : him + QPointF(dir * wide, a.y) * size;
        const QPointF tip = a.kind == 2 ? QPointF(dir * (13.5 + i % 2), a.y) : a.kind == 1 ? QPointF(dir * (17 - i % 2), -10.5 + 2 * (i % 3)) : a.kind == 3 ? QPointF(9, -3) : QPointF(dir * (12 + i % 3), a.y * .9 - 1);
        // The one that goes for his face: in at the mouth, out with the skin in three pulls, and home with it.
        const QPointF mouth = body.map(hd ? a.kind == 3 ? QPointF(6, 6.4) : QPointF(5, 4.7) : QPointF(5, 9.9)), out(11, -10); const qreal torn = a.kind == 3 ? (hd ? dog::coat(t) : peel(t)) : 0, home = a.kind == 3 ? hd ? ease(part(t, 6.98, 7.4)) : ease(part(t, 5.45, 6.2)) : 0;
        const QPointF snout = prey ? (houndHead(f, 1) * body).map(QPointF(13.6, 2.6)) : QPointF();
        const QPointF bite = (mouth + (out - mouth) * std::pow(torn, .8)) * (1 - home) + QPointF(.6, -7) * home;
        const int n = 60; bool was = false, now = false; QPointF end;
        for (int j = 0; j <= n * reach; ++j) {
            const qreal s = qreal(j) / n, stir = (1.5 + .5 * angry) * s, hot = 1 + .5 * angry;
            QPointF p = a.kind == 2 ? curve(root, root + QPointF(dir * 4, 1.2), QPointF(dir * 13, a.from + 1.5), tip, s) : curve(root, root + QPointF(dir * 7, -.5), QPointF(dir * 16, a.from + 1.5), tip, s);
            p += QPointF(stir * sin(t * 3.4 * hot + s * 6.5 + i * 2), stir * cos(t * 2.9 * hot + s * 5 + i));
            bool over = false;
            if (w > 0) {
                QPointF q;
                if (prey) { q = curve(root, root + QPointF(9, -7), snout + QPointF(3.5, -7), snout + QPointF(-1.2, .3) * part(s, .9, 1), s); over = s > .7; }
                else if (a.kind == 3) { const qreal k = 1 - .9 * home; q = curve(root, root + QPointF(13, -3) * k, bite + QPointF(6.5 * (1 - torn), 2.5 - 5 * torn) * k, bite, s); over = home < .35 && s > .22; if (torn > 0 && torn < 1) q += QPointF(.25 * s * sin(t * 70), 0); }
                else if (s < .42) q = curve(root, root + QPointF(dir * 6 * (1 - .8 * max(0., in)), -1) * (1 - .75 * taut), touch + QPointF(dir * 3.6 * (1 - in), -3 * size) * (1 - .8 * taut), touch, s / .42);
                else {
                    const qreal u = (s - .42) / .58;
                    if (a.kind == 0) { const qreal h = u * 2.7 * M_PI; q = him + QPointF(dir * wide * cos(h) * (1 - .06 * u), a.y + .7 * sin(h) + (a.y > 0 ? 1.1 : -.9) * u) * size; over = sin(h) > 0;
                        if (over) { const qreal pull = part(t, bites[0] - .06, bites[0]) * (1 - (hd ? part(t, 6.28, 6.36) : part(t, rend[0], rend[0] + .1))) * ease(clamp(1.6 - abs(q.x() - mouth.x()) / (3.6 * size), 0., 1.)); q.setY(q.y() + (mouth.y() - .25 * size - q.y()) * pull); } }        // the one he gets his teeth into
                    else { const qreal h = u * 3.2 * M_PI; q = wingy || hd ? onWing(u, h) : him + QPointF(dir * (10.5 - 3.8 * u), -2.7 * cos(h)) * size; over = sin(h) > 0 && !away; }
                    q += QPointF(.12 * angry * sin(t * 61 + s * 20), .16 * angry * sin(t * 53 + s * 17 + i));
                }
                p += (q - p) * w;
            }
            now = over && w > .5; const qreal r = ((1.05 + .12 * (i % 2)) * min(1., .3 + 2.6 * s) * (1 - s / max(.35, reach)) + (a.kind == 3 ? .5 : a.kind == 0 && now ? .45 + .35 * part(t, bites[0] - .1, bites[0]) : .4)) * (w > 0 ? 1 - .5 * w * max(0., in) : 1);
            if (j && now != was) { (was ? front : back).blob(p.x(), p.y(), r); (was ? front : back).merge(.5f); }
            (now ? front : back).blob(p.x(), p.y(), r); was = now; end = p;
            if ((now || w <= .5) && j % 5 == 2 && r > .62 && s > .2) suckers.push_back({p.x() + .1, p.y() + r * .35, now ? 1. : 0.});
        }
        (was ? front : back).merge(.5f);
        if (a.kind == 3 && torn > 0 && home < .8) {     // his skin, still hanging on him or already only on the tentacle
            const qreal done = hd ? dog::tears[1] + .06 : rips[2] + .1; const bool loose = t > done; Goo &flap = all.back().flap; const QPointF sway(.6 * sin(t * 9), 0);
            const QPointF from = loose ? end + QPointF(-1.2, 5.2 - 1.5 * part(t, done, done + .2)) + sway : body.map(hd ? QPointF(6.2 + 1.2 * torn, 7. - 2.4 * torn) : QPointF(6.2 + 1.2 * torn, 8.4 - 4 * torn)), mid = (from + end) / 2 + QPointF(-.6, 1.4 - .6 * torn);
            const qreal wide = (loose ? 1.25 : 1.75 * std::sqrt(torn)) * (1 - home); const int m = 16;
            for (int j = 0; j <= m; ++j) { const qreal s = qreal(j) / m; const QPointF p = from * ((1 - s) * (1 - s)) + mid * (2 * s * (1 - s)) + end * (s * s); flap.blob(p.x(), p.y(), (loose ? .5 + wide * sin(M_PI * (.15 + .7 * s)) : wide * (1 - .55 * s)) * (.6 + .62 * grain(j, 3))); }
            flap.merge(.5f);
            for (int k = 0; loose && k < 4; ++k) all.back().sinews.push_back({from + QPointF(-.9 + .6 * k, -.4), from + QPointF(-1.1 + .7 * k, 1), from + QPointF(-1 + .65 * k + .4 * sin(t * 8 + k), 1.2 + .8 * ((k * 3) % 4) * .6)});
            if (!loose) for (int k = 0; k < 4; ++k) { const QPointF at = body.map(hd ? QPointF(3.8 + 1.2 * k, 7.8 - 3 * torn + .5 * (k % 2)) : QPointF(3.2 + 1.5 * k, 9 - 4.4 * torn + .5 * (k % 2))); all.back().sinews.push_back({at, (at + from) / 2 + QPointF(.3 * sin(t * 40 + k), .9), from + QPointF(-.5 + .4 * k, .3)}); }
        }
    }
}

// ------------------------------------------------------------------ the doors
constexpr int leafW = 36, leafH = 124;                  // one door in quarter blocks, 9 by 31 blocks
struct Carving { bool cut[leafH][leafW] = {}; signed char letter[leafH][leafW]; };      // letter: which of the four medallions glows here, or -1; 9 is the tree
// A tree on each door grows out of the gap between them. Its fruits carry the letters of his name, and feathers hang under it.
inline const Carving &carving(int side) {
    static const std::array<Carving, 2> both = [] {
        std::array<Carving, 2> all;
        for (int side : {0, 1}) {
            Carving &c = all[side]; memset(c.letter, -1, sizeof c.letter); int mark = 9;
            auto dot = [&](qreal u, qreal v) { const int x = int(std::floor(u * 4)), y = int(std::floor(v * 4)); if (x >= 0 && y >= 0 && x < leafW && y < leafH) { c.cut[y][x] = true; c.letter[y][x] = mark; } };
            auto wipe = [&](qreal u, qreal v, qreal r) { for (int y = 0; y < leafH; ++y) for (int x = 0; x < leafW; ++x) if (hypot((x + .5) / 4 - u, (y + .5) / 4 - v) < r) { c.cut[y][x] = false; c.letter[y][x] = -1; } };
            auto stroke = [&](std::vector<QPointF> p, qreal thick = .25) { for (size_t i = 0; i + 1 < p.size(); ++i) { const QPointF d = p[i + 1] - p[i]; const int n = max(1, int(hypot(d.x(), d.y()) * 10)); for (int k = 0; k <= n; ++k) { const QPointF q = p[i] + d * (qreal(k) / n); for (qreal w = 0; w < thick; w += .25) dot(q.x() + w, q.y()); } } };
            auto ring = [&](qreal u, qreal v, qreal r) { for (int k = 0; k < 90; ++k) dot(u + r * cos(k * M_PI / 45), v + r * sin(k * M_PI / 45)); };
            // the trunk runs along the gap; the crown spreads at the top
            stroke({{8.4, 21}, {8.1, 17}, {8.45, 13}, {8., 8.5}, {8.3, 5}}, .5);
            const qreal m = side ? .35 : 0;
            stroke({{8.2, 6}, {7, 4.9}, {6.1, 5.3}, {4.9, 4.2}, {3.8, 4.7}, {2.6, 3.6}, {1.2, 4.2 + m}}, .5); stroke({{8.1, 5.4}, {7.5, 3.8}, {6.4, 3.2}, {5.7, 1.8}, {4.7, 1.5}, {4.2, .8}}, .5); stroke({{6.2, 3.1}, {5, 3.2}, {4.1, 2.2}, {2.9, 2.5}, {2.1, 1.5}, {1.1, 1.8}}); stroke({{4.9, 4.2}, {4.3, 5.7}, {3.1, 6}, {2, 5.3 + m}, {1.2, 5.9}}); stroke({{2.6, 3.6}, {1.9, 2.9}, {1, 2.9}}); stroke({{8.2, 4.6}, {8.5, 2.6}, {8, 1.2}});
            if (side) { for (qreal a = .5; a < 2 * M_PI - .5; a += .05) { dot(6.9 + .9 * cos(a), 1.7 + .9 * sin(a)); dot(7.2 + .6 * cos(a), 1.7 + .68 * sin(a)); } }       // a moon on one, a sun on the other
            else { ring(6.9, 1.6, .6); for (int k = 0; k < 8; ++k) { const qreal a = k * M_PI / 4 + .2; stroke({QPointF(6.9 + .9 * cos(a), 1.6 + .9 * sin(a)), QPointF(6.9 + 1.25 * cos(a), 1.6 + 1.25 * sin(a))}); } }
            // the fruits
            const QPointF at[4] = {{2.6, 8.6 + m}, {5.6, 11.2 + 2 * m}, {2.5, 14.2 + m}, {5.5, 17.1 + m}};
            for (int k = 0; k < 4; ++k) {
                mark = 9; const QPointF from(8.1, at[k].y() - 2.2); stroke({from, {(from.x() + at[k].x()) / 2 + .6, at[k].y() - 1.7}, at[k] + QPointF(1.1, -1)}, .5);
                wipe(at[k].x(), at[k].y(), 1.75); ring(at[k].x(), at[k].y(), 1.72); mark = k; ring(at[k].x(), at[k].y(), 1.36); wipe(at[k].x(), at[k].y(), 1.22);
                const auto &l = seal::name[side ? k + 4 : k]; for (int y = 0; y < 7; ++y) for (int x = 0; x < 5; ++x) if (l.rows[y][x] == '#') { const int px = int(at[k].x() * 4) - 2 + (side ? 4 - x : x), py = int(at[k].y() * 4) - 3 + y; c.cut[py][px] = true; c.letter[py][px] = k; }
            }
            // the feathers
            mark = 9;
            for (int k = 0; k < 6; ++k) {
                const qreal a = (6 + 15.5 * k) * M_PI / 180, len = 8.4 - .1 * k - (k == 5 ? .3 : 0); const QPointF hub(9, 22), d(-cos(a), sin(a)), o(d.y(), -d.x());
                for (qreal r = 1.7; r < len; r += .08) { const QPointF q = hub + d * r; dot(q.x(), q.y()); const qreal w = .8 * std::pow(sin(M_PI * clamp((r - 1.9) / (len - 1.9), 0., 1.)), .6); if (int(r * 2.2) % 2) for (qreal e = 0; e < w; e += .1) { const QPointF b = q + d * e * .7; dot(b.x() + o.x() * e, b.y() + o.y() * e); dot(b.x() - o.x() * e, b.y() - o.y() * e); } }
            }
            wipe(9, 22, 1.75); ring(9, 22, 1.75); ring(9, 22, 1.25); ring(9, 22, .45); stroke({{7.75, 22}, {8.5, 22}});
            mark = -1; for (int y = 2; y < leafH - 2; ++y) for (int x = 2; x < leafW - 2; ++x) if (!c.cut[y][x] && grain(x + 91 * side, y / 5) > .985) dot(x / 4. + .1, y / 4. + .1);      // scratches
        }
        return all;
    }();
    return both[side];
}
inline Rgba stone(qreal x, qreal y, int id, qreal bright) {
    constexpr quint32 tone[5] = {0x39373b, 0x424044, 0x4a484c, 0x535155, 0x5e5b5f};
    const int k = clamp(int(5 * (.62 * patch(x * .42 + id * 3, y * .3) + .38 * grain(int(std::floor(x * 2)) + 57 * id, int(std::floor(y * 2))))), 0, 4);
    return blend(0x050406, tone[k], bright);
}
inline QPointF seen(qreal x, qreal y, qreal z) { const qreal s = 1 + z / 62; return {x * s, -9 + (y + 9) * s}; }       // what is nearer looks bigger
// A point on the door on the left, as far from its hinge as r says.
inline QPointF onLeaf(qreal r, qreal y, qreal t) { const qreal a = gate::swing(t) * M_PI / 180; return gate::seen(-(gate::openW - r * cos(a)), y, r * sin(a)); }
// Where the four talons go into the stone: the height, and how far from the hinge. The first is the finger they tear off.
constexpr qreal hold[4][2] = {{-16.6, 1.9}, {-12.4, .7}, {-8.2, .8}, {-4.2, 2.2}};
inline qreal talonAt(int k, qreal t) { return hold[k][1] + (gate::openW - .2 - hold[k][1]) * gate::slide(t); }

// What is behind the doors: the dark, and something that looks back.
inline void inside(Pen &pen, const Flyer &f, qreal t) {
    pen.quad(-openW, top, 2 * openW, tall, hex(0x060407));
    const qreal lid = ease(part(t, 2.3, 2.6)) * (1 - ease(part(t, 7.5, 7.72))) * (1 - max(0., 1 - abs(t - 3.68) / .09)); if (lid < .03) return;
    static constexpr Key lx[] = {{2.56, 0}, {2.63, -1.5}, {2.78, -1.5}, {2.86, 1.4}, {2.99, 1.4}, {3.07, 0}}, ly[] = {{2.86, 0}, {2.99, .1}, {3.09, 1.3}, {7.1, 1.3}, {7.4, .6}};
    const qreal pupil = 1.2 - .5 * (f.hound ? dog::fury(t) : rage(t));     // he bites: it did not see that coming
    const qreal ix = along(lx, t), iy = eyeY + along(ly, t);
    for (int j = -34; j < 34; ++j) for (int i = -36; i < 36;) {
        auto tone = [&](int i) -> quint32 {
            const qreal x = (i + .5) / 4, y = (j + .5) / 4; if (abs(y) >= 8.4 || abs(x) > 8.8 * lid * (1 - std::pow(abs(y) / 8.4, 1.18))) return 0;       // it stands upright, and its lids come from the sides
            const qreal dx = x - ix, dy = eyeY + y - iy, r = hypot(dx, dy);
            if (dx > .4 && dx < 1.9 && dy < -.5 && dy > -2.5 && dx < -dy * .8 + .1) return 0xffffff;
            if (r < pupil) return 0x080609; if (r < 3.8) return r > 3.5 ? 0x29272b : int(r / .46) % 2 ? 0x5d5b60 : 0x86848a;
            return abs(x) > 5 ? 0xc9c6c4 : 0xf3f1ee; };
        const quint32 k = tone(i); int run = 1; while (i + run < 36 && tone(i + run) == k) ++run;
        if (k) pen.quad(i / 4. - .01, eyeY + j / 4. - .01, run / 4. + .02, .27, hex(k)); i += run;
    }
}
inline void frame(Pen &pen) {
    const qreal e = 1.35; pen.quad(-openW - e - .24, top - e - .24, 2 * (openW + e) + .48, e + .3, hex(0x17151a));
    for (int side : {0, 1}) pen.quad(side ? openW : -openW - e - .24, top - .1, e + .24, tall + .1, hex(0x17151a));
    auto block = [&](qreal x, qreal y, qreal lit) { pen.quad(x - .01, y - .01, .52, .52, stone(x, y, 7, lit)); };
    for (qreal x = -openW - e; x < openW + e - .1; x += .5) for (int j = 0; j < 3; ++j) { const qreal w = min(.5, openW + e - x); if (w > .3) block(x, top - e + j * .45, j == 0 ? 1.18 : j == 2 ? .62 : .92); }
    for (int side : {0, 1}) for (qreal y = top; y < ground - .1; y += .5) for (int i = 0; i < 3; ++i) block(side ? openW + i * .42 : -openW - e + i * .42, y, i == (side ? 2 : 0) ? 1.12 : i == (side ? 0 : 2) ? .6 : .9);
}
inline void leaf(Pen &pen, const QTransform &base, int side, qreal angle, qreal t, bool hound, bool clean = false) {       // clean: nobody held on to it
    const qreal dir = side ? 1 : -1, a = angle * M_PI / 180, thick = 1.15, far = openW * sin(a), edge = openW * (1 - cos(a)), bottom = ground;
    auto map = [&](QPointF p1, QPointF p2, QPointF p3, QPointF p4, qreal w, qreal h) { QTransform m; return QTransform::quadToQuad(QPolygonF({{0, 0}, {w, 0}, {w, h}, {0, h}}), QPolygonF({p1, p2, p3, p4}), m) ? m * base : QTransform::fromScale(0, 0); };
    const QPointF ht = seen(dir * openW, top, 0), hb = seen(dir * openW, bottom, 0), ft = seen(dir * edge, top, far), fb = seen(dir * edge, bottom, far);
    if (angle > 1.5) {                                  // the edge you see when it stands open
        const qreal bx = dir * (edge - thick * sin(a)), bz = far - thick * cos(a);
        pen.t = map(ft, seen(bx, top, bz), seen(bx, bottom, bz), fb, 1, tall);
        for (qreal y = 0; y < tall - .1; y += .5) for (int i = 0; i < 2; ++i) pen.quad(i * .5, y, .51, .52, stone(i * .5 + 40, y, 3 + side, i ? 1.12 : 1.36));
    }
    pen.t = map(ht, ft, fb, hb, openW, tall);
    const Carving &c = carving(side); const qreal lit = 1.02 - .3 * sin(a);
    for (int y = 0; y < int(tall * 2); ++y) for (int x = 0; x < 18; ++x) { const bool lip = x == 0 || x == 17 || y == 0 || y == int(tall * 2) - 1; pen.quad(x * .5 - .01, y * .5 - .01, .52, .52, stone(x * .5, y * .5, side, lit * (y == 0 || x == 17 ? 1.22 : lip ? .68 : 1))); }
    auto runs = [&](auto hit, qreal ox, qreal oy, Rgba k, qreal wider = 0) { for (int y = 0; y < leafH; ++y) for (int x = 0; x < leafW;) { if (!hit(x, y)) { ++x; continue; } int n = 1; while (x + n < leafW && hit(x + n, y)) ++n; pen.quad(x / 4. + ox - wider, y / 4. + oy - wider, n / 4. + .01 + 2 * wider, .26 + 2 * wider, k); x += n; } };
    runs([&](int x, int y) { return c.cut[y][x]; }, side ? -.12 : .12, .14, blend(0x050406, 0x7b787d, lit));
    runs([&](int x, int y) { return c.cut[y][x]; }, 0, 0, hex(0x131115));
    if (hound && !clean) for (const bool again : {false, true}) for (int k = 0; k < 4; ++k) {       // where his fingers were dragged off the stone
        const qreal q = again ? part(t, 8.4, 9.1) : part(t, dog::slip, dog::slip + .14), v = gripY(side, again) - top + (k - 1.5) * 1.35 + .7; if (q <= 0) continue;
        for (qreal u = 9 - 3.1; u < 9 - 3.1 + 3.1 * q; u += .25) { pen.quad(u, v + .3 + .12 * sin(u * 5 + k), .27, .22, blend(0x050406, 0x8d8a90, lit)); pen.quad(u, v + .12 * sin(u * 5 + k), .27, .3, hex(k == 2 ? 0x64101f : 0x070608)); } }
    if (!hound && !clean && !side && t > gate::grips) for (int k = 0; k < 4; ++k) {       // what his talons did: a hole where each went in, and a groove from there to the edge, deepest where he held on longest
        const qreal from = hold[k][1], to = min(talonAt(k, k ? t : min(t, 8.6)), openW - .1), v0 = hold[k][0] - top;
        for (qreal u = from; u <= to; u += .125) { const qreal q = (u - from) / (openW - from), v = v0 + .5 * q + .22 * sin(u * 2.6 + k * 2) + .1 * grain(int(u * 8), k), w = .34 + .42 * std::sqrt(sin(M_PI * min(1., .12 + q * .95))) * (k ? 1 : .6);
            pen.quad(u, v + w * .5, .14, .26, blend(0x050406, 0xa3a0a6, lit)); pen.quad(u, v - w * .5 - .12, .14, .14, blend(0x050406, 0x69666c, lit)); pen.quad(u, v - w * .5, .14, w, hex(0x050406)); if (k && grain(int(u * 4), 60 + k) > .8) pen.quad(u, v - .1, .14, .22, hex(0x64101f)); }
        pen.quad(from - .3, v0 - .55, .7, 1.1, hex(0x050406)); for (int c = 0; c < 4; ++c) { qreal x = from, y = v0; for (int i = 0; i < 5 - c % 2; ++i) { x += (c & 1 ? .22 : -.24) + .1 * (grain(c, i) - .5); y += (c & 2 ? .26 : -.26) * (.5 + grain(i, c + k * 5)); pen.quad(x, y, .22, .24, hex(0x131115)); } }       // cracks
    }
    // Shut: the tree burns from its root up into the crown, and his letters light up as it passes them.
    const qreal now = t - shutAt, out = 1 - ease(part(now, .85, 1.15)); if (now <= 0 || out <= 0) return;
    const qreal front = 27 * part(now, .06, .5), beat = .85 + .15 * sin(now * 21);
    auto burns = [&](int x, int y) { return hypot(x / 4. - 9, y / 4. - 22) < front - 1.2 * grain(x, y); };
    auto hot = [&](int x, int y) { return hypot(x / 4. - 9, y / 4. - 22) > front - 3; };
    for (const qreal r : {.55, .3}) runs([&](int x, int y) { return c.letter[y][x] >= 0 && burns(x, y) && (x + y) % 2; }, 0, 0, light(255, 30, 60, (r > .5 ? .1 : .16) * out * beat), r);
    runs([&](int x, int y) { return c.letter[y][x] == 9 && burns(x, y); }, 0, 0, hex(0xff2f49, out * beat));
    runs([&](int x, int y) { return c.letter[y][x] >= 0 && burns(x, y) && (c.letter[y][x] < 9 || hot(x, y)); }, 0, 0, hex(0xffd3da, out));
}

// ------------------------------------------------------------- Cerberus' hands
// Black fingers and talons in a nobleman's sleeve: wine red, gold braid, white lace. First they claw at what holds him,
// then they grip the edges of the doors. Once he is inside they come back out alone and hold the doors open.
struct Reach { int side = 0; bool on = false, grips = false, again = false; QPointF shoulder, elbow, hand, a, b; qreal size = 1, dark = 1; };      // a: the way the fingers point, b: from the first finger to the last
inline QPointF lip(int side, qreal y, qreal t) { const qreal a = dog::swing(t) * M_PI / 180; return seen((side ? 1 : -1) * openW * (1 - cos(a)), y, openW * sin(a)); }
inline QPointF houndHeadAt(const QTransform &body, qreal t) { const qreal k = min(1., dog::stretch(t)); return body.map(QPointF(-1.2 - 1.7 * k, 5.2 - 1.4 * k)); }      // the neck they pull on
inline Reach reachOf(const QTransform &body, int side, qreal t) {
    Reach r; r.side = side; const qreal dir = side ? 1 : -1; if (t < 3.72 || t >= shutAt) return r;
    r.again = t > 7.95; const qreal in = dog::haul(t); auto turn = [](qreal deg) { return QPointF(cos(deg * M_PI / 180), sin(deg * M_PI / 180)); };
    const qreal strain = part(t, dog::brace[side], dog::brace[side] + .1); const QPointF jolt(.1 * strain * sin(t * 77 + side), .13 * strain * sin(t * 61 + side * 2));
    if (r.again) {                                      // out of the dark
        const qreal k = ease(part(t, dog::back[side] - .14, dog::back[side])); if (k <= 0) return r; const QPointF edge = lip(side, gripY(side, true), t);
        r.shoulder = QPointF(dir * -.8, -8.6 + 1.6 * side); r.hand = r.shoulder + (edge + QPointF(-dir * 1.1, 0) - r.shoulder) * k + jolt; r.a = QPointF(dir, .12); r.grips = k >= 1; r.size = .55 + .45 * k; r.dark = k;
        const qreal yank = ease(part(t, dog::lost[side], dog::lost[side] + .11)); if (yank > 0) { r.grips = false; r.hand += (QPointF(-dir * .3, -8.6 + 1.6 * side) - r.hand) * yank; r.shoulder += QPointF(0, .8) * yank; r.size *= 1 - .45 * yank; r.dark = 1 - .95 * yank * yank; if (yank >= 1) return r; }      // and in it goes
    } else {
        const QPointF rest = body.map(QPointF(5 + dir * 4.6, 8.6)), neck = side ? body.map(QPointF(10.6, 6.2)) : (houndHeadAt(body, t)), maul = body.map(QPointF(5 + dir * 4.9, 6.3)), edge = lip(side, gripY(side, false), t) + QPointF(-dir * 1.1, 0);
        const qreal k1 = ease(part(t, 3.74, 3.95)), k2 = ease(part(t, dog::off + .08, dog::off + .32)), k3 = ease(part(t, dog::brace[side] - .2, dog::brace[side])), k4 = ease(part(t, dog::slip, dog::slip + .16));
        r.shoulder = body.map(QPointF(5 + dir * 3.5, 4.9)); QPointF h = rest + (neck - rest) * k1; h += (maul - h) * k2; h += (edge - h) * k3; h += (QPointF(dir * 1.5, -9) - h) * k4;
        r.hand = h + jolt * (1 - k4) + QPointF(.2 * sin(t * 41 + side), .2 * sin(t * 37)) * k1 * (1 - k3); const qreal up = side ? -72 : -108, deg = (90 + (up - 90) * k1) * (1 - k3) + (side ? 6 : -186) * k3; r.a = turn(deg); r.grips = k3 >= 1 && k4 <= 0; r.size = .74 + .2 * k3; r.dark = 1 - .7 * k4; if (k4 >= 1) return r;
    }
    r.on = true; r.b = QPointF(0, 1); if (!r.grips && abs(r.a.y()) > .5) r.b = QPointF(-r.a.y() * dir * .95, r.a.x() * dir * .95) ;
    const QPointF d = r.hand - r.shoulder; const qreal len = max(.1, hypot(d.x(), d.y())), arm = 8.4 * max(.7, r.size), bend = len < arm ? std::sqrt(arm * arm - len * len) * .42 : 0; QPointF n(-d.y() / len, d.x() / len); if (n.y() < 0) n = -n; r.elbow = r.shoulder + d * .5 + n * bend; return r;
}
struct Finger { QPointF root, bend, tip, nail; qreal broken = 0; };
inline Finger fingerOf(const Reach &r, int k, qreal t) {
    const qreal z = r.size, dig = .22 * sin(t * (r.grips ? 31 : 19) + k * 1.7), fan = (k - 1.5) * .3, when = dog::snaps(r.side, k), snap = r.again ? part(t, when, when + .02) : 0; QPointF a = r.a + r.b * fan; a /= hypot(a.x(), a.y());
    const QPointF root = r.hand + r.b * ((k - 1.5) * 1.62 * z) + r.a * ((.75 + (k == 1 || k == 2 ? .4 : 0)) * z), bend = root + (a * 2.5 + QPointF(0, -.5 + .35 * snap)) * z; QPointF on = a * (1.8 + dig) + QPointF(0, .75), end = a * .55 + QPointF(0, .75);
    if (snap > 0) { const qreal turn = -(r.side ? 1 : -1) * (112 + 17 * ((k * 3) % 4) + 9 * sin(t * 47 + k * 2)) * snap * M_PI / 180, c = cos(turn), s = sin(turn); auto bent = [&](QPointF p) { return QPointF(p.x() * c - p.y() * s, p.x() * s + p.y() * c); }; on = bent(on); end = bent(end); }      // the wrong way
    const QPointF tip = bend + on * z; return {root, bend, tip, tip + end * z, snap};
}

}

// The skin is off his skull, ragged at the edges and raw where it tore.
static void drawFlayed(Pen &pen, const Flyer &f, const QTransform &base) {
    using namespace anatomy; pen.t = base; const qreal o = f.flay;
    auto off = [&](qreal x, qreal y) { return clamp(.8 * hypot((x - 5) * .85, y - 9.2) / 5.9 + .2 * grain(int(x * 2), int(y * 2)) + (x < 5 ? .13 : -.03) * abs(x - 5) / 5, 0., 1.); };
    for (int j = 0; j < 14; ++j) for (int i = 0; i < 20; ++i) {
        const qreal x = i * .5, y = 4 + j * .5, at = off(x + .25, y + .25); if ((y < 4.8 && (x < 1 || x >= 9)) || at > o * 1.06) continue;
        if (at > o * 1.06 - .13) { pen.quad(x - .01, y - .01, .52, .52, cell(.555, Trunk, x, y, 0, 0, 0)); continue; }
        const char c = skeleton[j][i]; pen.quad(x - .01, y - .01, .52, .52, c == '.' ? hex(0x3a0a14) : c == 'o' ? hex(0x120a10) : c == '+' ? hex(0xc9b99c) : grain(i + 5, j) > .86 ? hex(0xd98a8a) : hex(0xf1e8d5));
    }
    if (o < .34) return;
    const qreal angry = f.isDragged() ? gate::rage(f.castT) : 0, pulse = .5 + .5 * sin(f.time * 9), shake = angry * .12 * sin(f.time * 70);
    for (int side : {0, 1}) {
        auto put = [&](qreal x, qreal y, qreal w, qreal h, Rgba c) { pen.quad((side ? 10 - x - w : x) + shake, y, w, h, c); };
        if (angry > 0) {                                // slanted, and burning
            put(1.35, 5.35, 2.3, 2.2, hex(0x120a10)); put(.9, 5.1, 3.1, 2.6, hex(0xff2f49, .1 * angry));
            put(1.2, 5.05, 1.1, .45, hex(0xf1e8d5)); put(2.1, 5.25, .9, .5, hex(0xf1e8d5)); put(2.8, 5.5, .9, .6, hex(0xf1e8d5)); put(3.3, 5.9, .5, .5, hex(0xc9b99c));
            put(1.5, 5.6, .7, .8, hex(0xff2f49)); put(2.1, 5.9, .75, .85, hex(0xff2f49)); put(2.75, 6.25, .65, .75, hex(0xff2f49)); put(2.2, 6.1, .5, .4, hex(0xffd3da));
        } else { put(1.9, 5.9, 1.2, 1.2, hex(0xff2f49, .16 + .14 * pulse)); put(2.2, 6.2, .6, .6, hex(0xff2f49)); }
    }
}
// His jaws once they are more than a mouth. The first half goes behind what is in them, the second in front.
static void drawJaws(Pen &pen, const Flyer &f, const QTransform &base, bool before) {
    const qreal j = f.hound ? .82 * gate::dog::jaws(1, f.castT) : gate::jaws(f.castT); if (j <= .02) return; pen.t = f.hound ? QTransform(.68, 0, 0, .68, 1.6, -2.55) * base : base; const bool bare = !f.hound && f.flay > .34;
    const qreal y = 8.6, b = y + .55 + 2.7 * j; const Rgba bone = hex(0xf1e8d5), shade = hex(0xc9b99c), white = hex(0xffffff), gum = hex(0x8c1a2f);
    if (!before) { pen.quad(2.3, y, 5.4, b - y + .5, hex(0x0b0509)); pen.quad(3.1, y + .5, 3.8, max(0., b - y - .5), hex(0x5a1020)); pen.quad(3.7, y + 1.1, 2.6, max(0., b - y - 1.3), hex(0x8c1a2f)); if (bare) return; }
    if (before && !bare) return;
    pen.quad(2.3, y - .1, 5.4, .3, bare ? shade : gum);
    for (int side : {0, 1}) {
        auto put = [&](qreal x, qreal yy, qreal w, qreal h, Rgba c) { pen.quad(side ? 10 - x - w : x, yy, w, h, c); };
        if (bare) put(1.9, y - .2, .55, b - y + .9, shade);
        put(2.5, y, .85, .8, white); put(2.62, y + .7, .6, .6, white); put(2.75, y + 1.2, .35, .45, white);     // the fangs
        put(3.6, y, .5, .55, bone); put(4.25, y, .5, .45, bone);
        put(2.95, b - .75, .55, .85, white); put(3.07, b - 1.15, .32, .45, white); put(3.75, b - .4, .45, .45, bone); put(4.35, b - .35, .45, .4, bone);
    }
    if (bare) { pen.quad(2.1, b, 5.8, .95, bone); pen.quad(2.6, b + .65, 4.8, .45, shade); } else pen.quad(2.6, b, 4.8, .3, gum);
}

// They come up out of the pool as one black block, sharp and heavy, already carved. Then the black runs off the stone.
inline void drawBlock(Pen &pen, const QTransform &base, qreal t) {
    using namespace gate; static constexpr Key heave[] = {{.18, 0}, {.48, .28}, {.58, .29}, {.84, .67}, {.94, .68}, {1.22, 1}};
    const qreal up = along(heave, t), e = 1.35; if (up <= 0 || t > 2.2) return;
    const qreal down = (1 - up) * (tall + e); 
    pen.t = QTransform::fromTranslate(up < 1 ? .13 * sin(t * 71) : .5 * std::exp(-14 * (t - 1.22)) * sin(t * 80), down) * base;
    constexpr int W = 42, H = 65; const qreal x0 = -openW - e - .15, y0 = top - e - .15; std::array<int, W> dry{}; for (int i = 0; i < W; ++i) dry[i] = t < 1.36 ? -1 : int((runsTo(x0 + i * .5 + .25, t, 1.36) - y0) * 2);
    const int floor = int((ground - down - y0) * 2);
    auto there = [&](int i, int j) { return i >= 0 && i < W && j >= 0 && j < min(H, floor) && j > dry[i] && (j < 4 || (i > 0 && i < W - 1)); };        // the lintel sticks out a little
    auto tone = [&](int i, int j) -> quint32 {
        const qreal x = abs(x0 + i * .5 + .25), y = y0 + j * .5; const qreal g = grain(i, j);
        if (j == 0) return 0x5a4c66; if (j == 3) return 0x050407; if (j < 3) return g > .7 ? 0x2a2233 : 0x1f1927;
        if (x > openW) return x > openW + .9 ? 0x2f2539 : g > .75 ? 0x1f1927 : 0x17121d;                        // the posts
        if (x > openW - .5 || y < top + .5) return 0x050407; if (x < .3) return 0x030204; if (x < .8) return 0x2a2233;       // the leaves lie deeper, with the crack between them
        return g > .84 ? 0x1f1927 : g > .3 ? 0x141018 : 0x0f0c13; };
    for (int j = 0; j < H; ++j) for (int i = 0; i < W; ++i) if (there(i, j) && (!there(i - 1, j) || !there(i + 1, j) || !there(i, j - 1))) pen.quad(x0 + i * .5 - .22, y0 + j * .5 - .22, .94, .74, hex(0x6a5c76));
    for (int j = 0; j < H; ++j) for (int i = 0; i < W;) { if (!there(i, j)) { ++i; continue; } const quint32 k = tone(i, j); int n = 1; while (i + n < W && there(i + n, j) && tone(i + n, j) == k) ++n; pen.quad(x0 + i * .5 - .01, y0 + j * .5 - .01, n * .5 + .02, .52, hex(k)); i += n; }
    for (const bool lit : {true, false}) for (int side : {0, 1}) {             // the tree, black in black
        const Carving &c = carving(side); const Rgba k = hex(lit ? 0x3a2f45 : 0x040305);
        for (int y = 0; y < leafH; ++y) for (int x = 0; x < leafW;) {
            auto hit = [&](int x) { const qreal px = side ? openW - (x + 1) / 4. : -openW + x / 4., py = top + y / 4.; return c.cut[y][x] && there(int((px + .1 - x0) * 2), int((py + .1 - y0) * 2)); };
            if (!hit(x)) { ++x; continue; } int n = 1; while (x + n < leafW && hit(x + n)) ++n;
            pen.quad((side ? openW - (x + n) / 4. : -openW + x / 4.) + (lit ? .12 : 0), top + y / 4. + (lit ? .13 : 0), n / 4. + .01, .26, k); x += n;
        }
    }
}

// A huge claw, not quite wolf and not quite crow: feathers and fur on the arm, scales on the toes.
struct Bit { QPointF a, b; qreal ra, rb; };
// fade: over this length it comes out of the dark.
template <class F> static void drawPart(Pen &pen, const std::vector<Bit> &bits, Rgba rim, F tone, qreal fade = 0) {
    auto dim = [&](Rgba c, qreal u) { if (fade <= 0) return c; const qreal k = clamp(u / fade, 0., 1.); auto to = [&](uchar v, int b) { return uchar(b + (v - b) * k); }; return Rgba{to(c.r, 6), to(c.g, 4), to(c.b, 7), c.a}; };
    qreal x0 = 99, x1 = -99, y0 = 99, y1 = -99; for (const Bit &b : bits) for (const auto &[p, r] : {std::pair{b.a, b.ra}, std::pair{b.b, b.rb}}) { x0 = min(x0, p.x() - r); x1 = max(x1, p.x() + r); y0 = min(y0, p.y() - r); y1 = max(y1, p.y() + r); }
    const int i0 = int(std::floor(x0 * 2)) - 1, j0 = int(std::floor(y0 * 2)) - 1, w = int(std::ceil(x1 * 2)) + 2 - i0, h = int(std::ceil(y1 * 2)) + 2 - j0; if (w <= 0 || h <= 0 || w * h > 9000) return;
    struct Spot { bool in = false; qreal u, v, up; }; std::vector<Spot> all(w * h);        // u: how far along, v: across it, up: how far on its upper side
    for (int j = 0; j < h; ++j) for (int i = 0; i < w; ++i) {
        const QPointF p((i0 + i + .5) / 2, (j0 + j + .5) / 2); qreal best = 0, run = 0; Spot &s = all[j * w + i];
        for (const Bit &b : bits) {
            const QPointF d = b.b - b.a, e = p - b.a; const qreal len = max(1e-6, hypot(d.x(), d.y())), k = clamp((e.x() * d.x() + e.y() * d.y()) / (len * len), 0., 1.), r = b.ra + (b.rb - b.ra) * k; const QPointF o = e - d * k; const qreal far = hypot(o.x(), o.y()) - r;
            if (far < best) { best = far; s = {true, run + k * len, (d.x() * e.y() - d.y() * e.x()) / len / r, -o.y() / r}; } run += len;
        }
    }
    auto in = [&](int i, int j) { return i >= 0 && j >= 0 && i < w && j < h && all[j * w + i].in; };
    for (int j = 0; j < h; ++j) for (int i = 0; i < w; ++i) if (in(i, j) && !(in(i - 1, j) && in(i + 1, j) && in(i, j - 1) && in(i, j + 1))) pen.quad((i0 + i) / 2. - .2, (j0 + j) / 2. - .2, .9, .9, dim(rim, all[j * w + i].u));
    for (int j = 0; j < h; ++j) for (int i = 0; i < w; ++i) if (in(i, j)) { const Spot &s = all[j * w + i]; pen.quad((i0 + i) / 2. - .01, (j0 + j) / 2. - .01, .52, .52, dim(tone(s.u, s.v, s.up, gate::grain(i0 + i + 80, j0 + j + 80)), s.u)); }
}
static void drawClaw(Pen &pen, const QTransform &base, qreal t) {
    using namespace gate; const qreal s = claw(t); if (s <= .02) return; pen.t = base;
    const bool in = t < grips + .1; const qreal size = .3 + .6 * s, lit = clamp(.12 + s * 1.1, 0., 1.), grip = in ? ease(part(t, 8.05, grips)) : 1 - ease(part(t, letsGo, letsGo + .05)), pull = drag(t) * grip, open = in ? 1 - grip : ease(part(t, letsGo, letsGo + .07));
    auto say = [&](quint32 c) { return blend(0x060407, c, lit); };
    auto fur = [&](qreal u, qreal v, qreal up, qreal g) -> Rgba { const qreal f = sin(u * 2.3 + v * 5 + g * 2.4); return say(up > .55 && f > -.2 ? 0x46436b : g > .94 ? 0x7f8cba : f > .5 ? 0x2c2543 : 0x16111c); };
    const Rgba dark = say(0x7d6f8c); const QPointF deep(1.6, -6.4), strain(.1 * pull * sin(t * 83), .1 * pull * sin(t * 67));
    // The back of the hand sits on the edge of the door. When they pull it only gives a little: the fingers hold.
    const QPointF edge = onLeaf(openW, -10.4, t), held = edge + QPointF(1.5 + 1.1 * pull, .4 * pull) + strain, back = held + QPointF(1.4, -2.2) * sin(M_PI * part(t, letsGo, 9.08)), hand = deep + ((in ? held : back) - deep) * s, elbow = deep + QPointF(1.6, 2.4) + QPointF(.5, .6) * pull, wrist = hand + (elbow - hand) * .36;
    struct Toe { QPointF a, b, c, n; qreal z; }; std::array<Toe, 4> toes; const qreal torn = bent(t), gone = ease(part(t, pluck + .015, pluck + .24)); const QPointF away(1.2, -18); QPointF socket;
    for (int k = 0; k < 4; ++k) {
        const qreal loose = (198 - 31 * k + (k == 0 ? 14 : 0) + 7 * sin(t * 37 + k * 2)) * M_PI / 180, r = talonAt(k, t); const QPointF d(cos(loose), sin(loose));
        const QPointF root = hand + QPointF(-.9 - (k == 1 || k == 2 ? .5 : 0), -2.7 + 1.8 * k) * size, tip = onLeaf(r, hold[k][0], t), half = root + (tip - root) * .36 + QPointF(-.2, -2. + .25 * k + .5 * pull);
        Toe o{root, half, root + (tip - root) * .66 + QPointF(-.35, -2.3 + .2 * k + .4 * pull), tip, size}; const Toe w{root, root + d * (3.1 * size), root + d * (5. * size) + QPointF(-.4, 1.2) * size, root + d * (5.9 * size) + QPointF(-.6, 3.1) * size, size};
        for (auto p : {&Toe::a, &Toe::b, &Toe::c, &Toe::n}) o.*p = w.*p + (o.*p - w.*p) * grip;
        if (k == 0) { socket = root; if (torn > 0) {       // pried off the stone, bent back, ripped out, and gone into the dark
            QTransform m; m.rotate(40 * torn + 3 * torn * sin(t * 89) + 95 * gone); const qreal small = 1 - .7 * gone; const QPointF off = QPointF(1.3, -2.4) * (torn * size), to = root + off + (away - root - off) * gone; for (auto p : {&Toe::a, &Toe::b, &Toe::c, &Toe::n}) o.*p = to + m.map(o.*p - root) * small; o.z = size * small; } }
        toes[k] = o;
    }
    // feathers stand up along the arm, pointing back
    for (int k = 0; k < 8; ++k) { const qreal q = .3 + .095 * k; const QPointF root = elbow + (hand - elbow) * q; const qreal sway = .3 * sin(t * 23 + k); drawPart(pen, {{root + QPointF(.3, -.5) * size, root + QPointF(2.7 + sway, -3.5 - .7 * (k % 3)) * size, .95 * size, .1}}, blend(0x060407, 0x5d5478, lit * min(1., .25 + .16 * k)), [&](qreal, qreal v, qreal, qreal g) { return blend(0x060407, abs(v) < .2 ? 0x8a97c8 : g > .7 ? 0x3d3a5f : 0x1c1728, lit * min(1., .2 + .16 * k)); }); }
    drawPart(pen, {{elbow, wrist, 1.45 * size, 1.95 * size}, {wrist, hand, 1.95 * size, 2.35 * size}}, dark, [&](qreal u, qreal v, qreal up, qreal g) { return fur(u, v, up, g); }, 3.2);
    if (grip > .5) for (int k = 0; k < 4; ++k) {          // the shade under each finger, and the hole its talon broke into the stone
        if (k == 0 && torn > .3) continue; const Toe &o = toes[k]; for (int i = 0; i <= 14; ++i) { const qreal q = i / 14.; const QPointF p = q < .5 ? o.a + (o.b - o.a) * (q * 2) : o.b + (o.n - o.b) * (q * 2 - 1); if (p.x() < edge.x() + .3) pen.quad(p.x() - .2, p.y() + .9 + 1.1 * sin(M_PI * q), .7, .9, hex(0x08060a, .42)); }
        pen.quad(o.n.x() - .75, o.n.y() - .45, 1.5, 1., hex(0x070608)); pen.quad(o.n.x() - .5, o.n.y() + .55, 1.2, .25, hex(0x8d8a90)); pen.quad(o.n.x() - 1.2, o.n.y() - .1, .5, .3, hex(0x131115)); pen.quad(o.n.x() - .2, o.n.y() - 1., .3, .6, hex(0x131115));
    }
    if (torn > .2) for (int j = -3; j <= 2; ++j) for (int i = -3; i <= 3; ++i) if (hypot(i / 3.2, j / 2.6) < 1) pen.quad(socket.x() + i * .5 * size, socket.y() - .5 * size + j * .5 * size, .52, .52, say(abs(i) < 2 && abs(j) < 1 ? 0xf1e8d5 : grain(i + 9, j + 9) > .5 ? 0xb8334a : 0x8c1a2f));       // where a finger was
    for (int k = 3; k >= 0; --k) {
        const Toe &o = toes[k]; if (k == 0 && gone >= 1) continue; const qreal z = o.z;
        if (k == 0 && torn > 0 && t < pluck) for (int i = 0; i < 5; ++i) { const QPointF s0 = socket + QPointF(-.9 + .45 * i, .3 * (i % 2)) * size, s1 = o.a + QPointF(-.8 + .4 * i, .3) * size; thread(pen, s0, (s0 + s1) / 2 + QPointF(.25 * sin(t * 60 + i), .3), s1, .5 - .2 * torn, say(i % 2 ? 0xf6dcc8 : 0xb8334a)); }
        drawPart(pen, {{o.c + QPointF(.1, -.1), (o.c + o.n) / 2 + QPointF(-.75 * z, -.25), .9 * z, .72 * z}, {(o.c + o.n) / 2 + QPointF(-.75 * z, -.25), o.n, .72 * z, .12}}, say(0xb9a8cc), [&](qreal u, qreal v, qreal, qreal) { return say(v > .25 && u > .3 ? 0x9d8fb0 : 0x120e17); });       // black and glossy, like a crow's
        drawPart(pen, {{o.a, o.b, 1.2 * z, .95 * z}, {o.b, o.c, 1.05 * z, .74 * z}}, dark, [&](qreal u, qreal v, qreal up, qreal g) -> Rgba {
            if (k == 0 && torn > .2 && u < .9 + .5 * g) return abs(v) < .34 ? say(0xf1e8d5) : say(g > .5 ? 0xb8334a : 0x8c1a2f);
            return say(std::fmod(u, 1.1) < .42 ? 0x3a3145 : up > .3 ? 0xb3a5c2 : up < -.45 ? 0x5a4f66 : 0x857792); });
    }
    const qreal fade = clamp(s * 4 - .5, 0., 1.);
    // One takes hold of the top finger.
    if (const qreal grab = ease(part(t, 8.18, 8.38)); grab > 0 && gone < 1) {
        const QPointF mid = toes[0].a + (toes[0].b - toes[0].a) * .55, from(-.4, -23.4); const qreal z = max(.35, size * (1 - .6 * gone));
        Goo lead; for (int j = 0; j <= 26 * grab; ++j) { const qreal q = j / 26.; const QPointF end = mid + QPointF(1.4, -1.) * z, p = curve(from, from + QPointF(1.4, 4) * (1 - .6 * pull), end + QPointF(2.6, -3.) * z, end, q) + QPointF(.3 * sin(t * 15 + q * 6) * sin(M_PI * q) * (1 - .7 * pull), 0); lead.blob(p.x(), p.y(), (.95 - .2 * q) * z); } lead.merge(.5f); lead.draw(pen, t, Goo::Black);
        const qreal round = ease(part(t, 8.32, 8.43)); for (int k = 0; k < 2 && round > 0; ++k) { Goo ring; const QPointF at2 = mid + QPointF(-.95, -.4) * (k * 1.5 * z); for (int j = 0; j <= 12 * clamp(round * 2 - k, 0., 1.); ++j) { const qreal q = M_PI * j / 12; const QPointF p = at2 + QPointF(1.1 * cos(q) - .5 * sin(q), -1.35 * cos(q) + .1 * sin(q)) * (1.25 * z); ring.blob(p.x(), p.y(), (.7 - .12 * k) * z); } ring.merge(.5f); ring.draw(pen, t, Goo::Black); }
    }
    // Two more come out of the dark, one from above around the back of the hand, one from below around the arm. They pull tight.
    const QPointF along = hand - elbow; const qreal len = max(.1, hypot(along.x(), along.y())); const QPointF ahead = along / len, side(-along.y() / len, along.x() / len);
    static constexpr struct { qreal at[2], girth[2]; int up; QPointF from; } winds[2] = {{{.74, .97}, {2.5, 2.85}, 1, {2.6, -21}}, {{.3, .52}, {1.7, 1.95}, 0, {2.6, -.4}}};
    for (int i = 1; i >= 0; --i) {
        const auto &w = winds[i]; const qreal far = coil(i, t) * 3; if (far <= 0) continue; const qreal dir = w.up ? 1 : -1, squeeze = 1 - .08 * pull;
        auto loop = [&](int k, qreal q) { const QPointF mid = elbow + along * w.at[k]; return mid + side * (dir * w.girth[k] * size * squeeze * cos(M_PI * q)) + ahead * ((.5 * sin(M_PI * q) + .8 * (q - .5)) * size); };      // over the front, from one side to the other
        for (int leg = 0; leg < 3; ++leg) {             // the way there, and two times around
            const qreal upto = clamp(far - leg, 0., 1.); if (upto <= 0) break; Goo g; const int n = leg ? 20 : 26;
            for (int j = 0; j <= n * upto; ++j) { const qreal q = qreal(j) / n; QPointF p;
                if (!leg) { const QPointF end = loop(0, 0); p = curve(w.from, w.from + (w.up ? QPointF(.4, 5) : QPointF(-1.2, 1.2)) * (1 - .6 * pull), end + (side * (dir * 2.) - ahead * 1.2) * (1 - .6 * pull), end, q) + QPointF(.35 * sin(t * 13 + q * 5) * sin(M_PI * q) * (1 - .8 * pull), 0); } else p = loop(leg - 1, q);
                g.blob(p.x(), p.y(), (leg == 0 ? 1.05 - .12 * q : leg == 1 ? .9 - .1 * q : .8 - .38 * q) * max(.5, size) * fade); }
            g.merge(.5f); g.draw(pen, t, Goo::Black);
        }
    }
    const qreal a = swing(t) * M_PI / 180, wall = (openW * (1 - cos(a)) - 1.15 * sin(a)) * (1 + openW * sin(a) / 62) - .1;       // where they come from it is dark, up to the edge of the door
    for (qreal y = -25.5; y < -16; y += .5) pen.quad(-wall, y, 2 * wall, .51, hex(0x060407, clamp((-16. - y) / 4.5, 0., 1.)));
    for (int i = 0; i < 5; ++i) { const qreal x = wall - 1.6 + .32 * i; pen.quad(x, -4.8, .33, 7, hex(0x060407, .19 * (i + 1))); }
}

static void drawFinger(Pen &pen, const gate::Finger &g, qreal z, qreal lit) {       // black like the rest of him, long and thin
    auto say = [&](quint32 c) { return blend(0x060407, c, lit); }; const qreal joint = hypot(g.bend.x() - g.root.x(), g.bend.y() - g.root.y());
    drawPart(pen, {{g.root, g.bend, .46 * z, .4 * z}, {g.bend, g.tip, .4 * z, .3 * z}, {g.tip, g.nail, .28 * z, .05}}, say(0x6d6079), [&](qreal u, qreal, qreal up, qreal) { return say(u > joint + 1.45 * z ? 0xd3c8dc : up > .3 ? 0x2b2531 : 0x1b171f); });
    if (g.broken <= 0) return;                          // the bone comes through at the joint
    const QPointF p = g.bend; pen.quad(p.x() - .5, p.y() - .15, 1., .7, say(0x8c1a2f)); pen.quad(p.x() - .3, p.y() - .55 * g.broken, .5, .75 * g.broken, say(0xf6f2f8)); pen.quad(p.x() + .1, p.y() + .3, .4, .4, say(0xb8334a));
}
static void drawReach(Pen &pen, const QTransform &base, const gate::Reach &r, int side, qreal t) {
    using namespace gate; if (!r.on) return; pen.t = base; const qreal z = r.size, lit = clamp(.15 + .85 * r.dark, 0., 1.), raw = r.again ? .4 * ease(part(t, 8.36, 8.95)) : .3 * part(t, 6.4, 7.4), dir = side ? 1 : -1; auto say = [&](quint32 c) { return blend(0x060407, c, lit); };
    const QPointF d = r.hand - r.elbow; const qreal len = max(.1, hypot(d.x(), d.y())); const QPointF along = d / len, cuff = r.hand - along * min(len * .5, 2.5 * z), wrist = r.hand - along * min(len * .3, 1.2 * z);
    const qreal whole = hypot(r.elbow.x() - r.shoulder.x(), r.elbow.y() - r.shoulder.y()) + hypot(cuff.x() - r.elbow.x(), cuff.y() - r.elbow.y());
    drawPart(pen, {{r.shoulder, r.elbow, 1.45 * z, 1.35 * z}, {r.elbow, cuff, 1.3 * z, 1.1 * z}}, say(0x8c4a5c), [&](qreal u, qreal v, qreal up, qreal g) -> Rgba {
        if (raw > .1 && patch(u * 1.3 + side * 4, v * 2) + .35 * g > 1.3 - .75 * raw) return say(abs(v) < .25 ? 0xf1e8d5 : g > .5 ? 0xb22a41 : 0x7a1628);       // torn open
        if (u > whole - .75 * z) return say(up > .2 ? 0xf0cd74 : 0xd9ae4f); if (u > whole - 1.2 * z) return say(0x3a0c19);
        return say(up > .45 ? 0x8f2a45 : up < -.35 || sin(u * 1.9) > .82 ? 0x4a1022 : 0x6b1a30); }, r.again ? 2.6 : 0);
    for (int i = -1; i <= 1; ++i) { const QPointF p = cuff + along * .35 + QPointF(-along.y(), along.x()) * (i * .95 * z); drawPart(pen, {{p, p + along * (.75 * z), .72 * z, .6 * z}}, say(0xb9a9c4), [&](qreal u, qreal, qreal up, qreal g) { return say(raw > .4 && g > .72 ? 0xb8334a : up < -.2 || (i && u > .8) ? 0xd3c8dc : 0xf6f2f8); }); }      // lace
    drawPart(pen, {{wrist, r.hand + r.a * (.4 * z), .85 * z, 1.05 * z}, {r.hand - r.b * (1.9 * z), r.hand + r.b * (1.9 * z), .7 * z, .7 * z}}, say(0x6d6079), [&](qreal, qreal, qreal up, qreal g) { return say(up > .45 ? 0x2b2531 : g > .93 ? 0x443b4d : 0x1b171f); });
    if (r.grips) { const QPointF p = r.hand + r.b * (2.5 * z) - r.a * (.4 * z); drawFinger(pen, {p, p + (r.a * .9 + QPointF(0, .9)) * z, p + (r.a * 1.9 + QPointF(0, 1.1)) * z, p + (r.a * 2.6 + QPointF(0, 1.8)) * z}, z, lit); }       // the thumb
    for (int k = 0; k < 4; ++k) drawFinger(pen, fingerOf(r, k, t), z, lit);
}
// All of it, with him in the middle of it. him() draws the bat or Cerberus, body is where he is.
template <class F> static void drawGate(Pen &pen, const Flyer &f, const QTransform &base, const QTransform &body, F him) {
    using namespace gate;
    const bool hd = f.hound; const qreal t = f.castT, in = f.slips ? f.haul : haul(t, hd), now = t - shutAt; const bool door = t > 1.3 && t < shutAt + 1.15, hides = f.slips && f.comes && t < 2.2, within = !hides && in > (f.hound ? .72 : .6), gone = t >= shutAt;        // hides: he's still on the other device
    QTransform shaken = base; if (hd && !f.slips) for (const qreal hit : {dog::off, dog::brace[0], dog::brace[1], dog::tears[0], dog::tears[1], dog::crush[0], dog::crush[1]}) if (t > hit && t < hit + .4) shaken.translate(.3 * std::exp(-11 * (t - hit)) * sin((t - hit) * 95), .16 * std::exp(-11 * (t - hit)) * sin((t - hit) * 80));
    if (!hd) for (const qreal hit : {grips, pluck}) if (t > hit && t < hit + .4) shaken.translate(.34 * std::exp(-13 * (t - hit)) * sin((t - hit) * 95), .16 * std::exp(-13 * (t - hit)) * sin((t - hit) * 80));
    if (now > 0) shaken.translate(.6 * std::exp(-9 * now) * sin(now * 95), .3 * std::exp(-9 * now) * sin(now * 80));
    std::vector<Feeler> feelers; if (!gone && !f.slips) tentacles(feelers, f, body * base.inverted(), t);
    auto feel = [&](bool over) {
        for (const Feeler &a : feelers) {
            pen.t = base;
            if (over) for (const auto &s : a.sinews) for (const auto &[size, c] : {std::pair{.5, 0x64101f}, std::pair{.3, 0xf6dcc8}}) thread(pen, s[0], s[1], s[2], size, hex(c));
            (over ? a.front : a.back).draw(pen, t, !over ? Goo::Ooze : a.kind == 3 || a.bitten ? Goo::Near : Goo::Front); if (a.flap.used && over == (in < .3)) a.flap.draw(pen, t, Goo::Skin);
            for (const auto &s : a.suckers) if ((s[2] > 0) == over) { pen.quad(s[0] - .3, s[1] - .25, .6, .5, hex(0x54304c)); pen.quad(s[0] - .12, s[1] - .1, .28, .24, hex(0x1b0f1a)); }
        }
    };
    auto leaves = [&] { pen.t = shaken; frame(pen); for (int side : {0, 1}) leaf(pen, shaken, side, swing(t, hd), t, hd, f.slips); };
    auto depth = [&] {                                  // the dark between the doors swallows where they begin
        const qreal a = swing(t, hd) * M_PI / 180, half = openW * (1 - cos(a)) - 1.15 * sin(a); if (half < .15) return; pen.t = base;
        for (qreal y = -12.5; y < -3; y += .5) for (int i = 0; i < 12; ++i) { const qreal x = (i - 6) * half / 6, out = abs(x + half / 12) / half; pen.quad(x, y, half / 6 + .01, .51, hex(0x060407, part(y, -12.5, -10.5) * (1 - part(t, 6.62, 6.95)) * clamp(1.75 * (1 - out * out), 0., 1.))); }
    };
    if (door) { pen.t = shaken; if (!gone) inside(pen, f, f.slips ? min(t, 2.2) : t); if (!within) leaves(); }
    if (!within) { drawBlock(pen, base, t); Goo ooze; mass(ooze, t); pen.t = base; ooze.draw(pen, t); }
    auto carried = [&](bool behind) { if (hd && !f.slips && t > dog::off && t < goneBy && behind == (t > dog::off + .62)) { const QTransform at = severed(f, body * base.inverted(), t) * base; drawHound(pen, f, at, 1, &at); } };
    if (!gone) { feel(false); if (!within) depth(); carried(true); if (!hides) him(); if (t > 3.7 && !f.slips) drawJaws(pen, f, body, false); feel(true); if (t > 3.7 && !f.slips) drawJaws(pen, f, body, true);
        carried(false);
        if (hd && !within && !f.slips) for (int side : {0, 1}) drawReach(pen, base, reachOf(body * base.inverted(), side, t), side, t); }
    if (within) {
        if (!gone) { pen.t = base; pen.quad(-openW, top, 2 * openW, tall, hex(0x060407, part(t, 7.83, 7.87)));}
        if (hd) for (const bool over : {false, true}) { if (over && door) leaves(); if (!f.slips) for (int side : {0, 1}) { const Reach r = reachOf(body * base.inverted(), side, t); if ((r.grips || t < 8.5) == over) drawReach(pen, base, r, side, t); } }       // a hand that lost its hold is behind the doors
        const bool reaches = !hd && t > 8.06 && t < letsGo + .04; if (!hd && !reaches) drawClaw(pen, base, t);
        if (door && !hd) leaves();
        if (reaches) { drawClaw(pen, base, t); leaf(pen, shaken, 1, swing(t), t, false); }       // it comes from behind the other door
        if (now > 0 && door && !f.slips) {              // what is left of him runs out through the crack
            pen.t = shaken; for (int i = 0; i < 6; ++i) { const qreal x = (i - 2.5) * .5, y = -9 + 3.1 * ((i * 5) % 7) / 3, len = (3 + 2.4 * ((i * 3) % 4)) * ease(part(now, .02 + .05 * i, .7 + .1 * i)); if (len <= 0) continue; const qreal h = min(len, ground - y); pen.quad(x, y, .5, h, hex(i % 2 ? 0x8c1a2f : 0x64101f)); pen.quad(x - .05, y + h - .6, .6, .6, hex(0xb8334a)); }
        }
        Goo floor; mass(floor, t); pen.t = base; floor.draw(pen, t);
    }
    if (gone && f.slips && f.comes) him();              // it slams behind him
    pen.t = base;
}
