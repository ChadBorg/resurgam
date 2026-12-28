// The seal of Naberius, traced from the 1904 edition of the Ars Goetia.
// Points are in the pixels of a 700-wide scan and turned into units of the
// outer ring, so 1 is the edge of the seal.
#pragma once
#include <QPointF>
#include <cmath>
#include <vector>

struct Stroke { std::vector<QPointF> p; std::vector<double> at; };      // at: how far through the drawing each point is, 0 to 1

namespace seal {
inline QPointF unit(double x, double y) { return {(x - 348) / 333, (y - 343) / 333}; }
inline std::vector<QPointF> line(std::initializer_list<QPointF> in) {
    std::vector<QPointF> out, a(in);
    for (size_t i = 0; i + 1 < a.size(); ++i) {
        const double len = std::hypot(a[i + 1].x() - a[i].x(), a[i + 1].y() - a[i].y()); const int n = std::max(1, int(len / 60));
        for (int k = 0; k < n; ++k) out.push_back(a[i] + (a[i + 1] - a[i]) * (double(k) / n));
    }
    out.push_back(a.back()); return out;
}
inline std::vector<QPointF> curve(std::initializer_list<QPointF> in) {  // smooth through every point
    std::vector<QPointF> a(in), out; a.insert(a.begin(), a.front() * 2 - a[1]); a.push_back(a.back() * 2 - a[a.size() - 2]);
    for (size_t i = 1; i + 2 < a.size(); ++i) for (int k = 0; k < 6; ++k) {
        const double t = k / 6., t2 = t * t, t3 = t2 * t;
        out.push_back((a[i] * 2 + (a[i + 1] - a[i - 1]) * t + (a[i - 1] * 2 - a[i] * 5 + a[i + 1] * 4 - a[i + 2]) * t2 + (a[i] * 3 - a[i - 1] - a[i + 1] * 3 + a[i + 2]) * t3) * .5);
    }
    out.push_back(a[a.size() - 2]); return out;
}
inline std::vector<QPointF> ring(double x, double y, double r, double from = -90, int n = 0) {
    std::vector<QPointF> out; if (!n) n = r > 100 ? 120 : 18;
    for (int i = 0; i <= n; ++i) { const double a = (from + 360. * i / n) * M_PI / 180; out.push_back({x + r * std::cos(a), y + r * std::sin(a)}); }
    return out;
}

inline const std::vector<Stroke> &figure() {                            // everything inside the ring, in drawing order
    static const std::vector<Stroke> all = [] {
        using P = QPointF;
        const std::vector<std::vector<P>> raw{
            ring(272, 562, 20, -90), line({P(270, 541), P(270, 198)}), line({P(194, 198), P(326, 198)}), ring(174, 196, 19, 0), ring(344, 200, 19, 180),
            ring(311, 520, 18, 0), curve({P(329, 521), P(370, 511), P(395, 485), P(403, 445)}), ring(484, 523, 18, 180), curve({P(466, 521), P(434, 511), P(411, 485), P(403, 445)}),
            line({P(403, 445), P(403, 205)}), curve({P(403, 205), P(395, 170), P(372, 145), P(334, 126)}), ring(315, 124, 19, 0), curve({P(403, 205), P(411, 175), P(430, 157), P(462, 147)}), ring(480, 148, 18, 180),
            curve({P(100, 305), P(108, 285), P(135, 271), P(160, 269)}), line({P(160, 269), P(500, 269)}), curve({P(500, 269), P(528, 256), P(548, 232), P(560, 206), P(546, 192), P(530, 202), P(534, 218), P(546, 213)}),
            curve({P(112, 346), P(109, 330), P(132, 307), P(180, 297)}), line({P(180, 297), P(403, 297)}),
            curve({P(122, 401), P(111, 383), P(132, 355), P(175, 340)}), line({P(175, 340), P(523, 340)}),
            curve({P(133, 438), P(129, 422), P(153, 396), P(190, 383)}), line({P(190, 383), P(403, 383)}),
            curve({P(171, 473), P(158, 478), P(149, 458), P(168, 427), P(205, 414)}), line({P(205, 414), P(500, 414)}), curve({P(500, 414), P(526, 430), P(546, 456), P(553, 478), P(540, 490), P(525, 480), P(528, 465), P(543, 468)}),
            line({P(376, 311), P(433, 311)}), line({P(376, 299), P(376, 323)}), line({P(433, 298), P(433, 324)}), line({P(370, 364), P(430, 364)}), line({P(370, 352), P(370, 376)}), line({P(430, 350), P(430, 377)}),
            line({P(451, 269), P(451, 414)}), line({P(492, 303), P(492, 378)}), line({P(478, 303), P(506, 303)}), line({P(478, 378), P(506, 378)}), line({P(523, 326), P(523, 354)}),
            ring(492, 286, 6, -90, 8), ring(492, 398, 6, -90, 8), ring(540, 341, 7, -90, 8),
            curve({P(537, 235), P(554, 280), P(562, 340), P(555, 395), P(535, 440)}), ring(582, 342, 20, 180)};
        double total = 0; for (const auto &s : raw) for (size_t i = 1; i < s.size(); ++i) total += std::hypot(s[i].x() - s[i - 1].x(), s[i].y() - s[i - 1].y());
        std::vector<Stroke> out; double done = 0;
        for (const auto &s : raw) {
            Stroke k;
            for (size_t i = 0; i < s.size(); ++i) { if (i) done += std::hypot(s[i].x() - s[i - 1].x(), s[i].y() - s[i - 1].y()); k.p.push_back(unit(s[i].x(), s[i].y())); k.at.push_back(done / total); }
            out.push_back(k);
        }
        return out;
    }();
    return all;
}
// His name around the ring, as in the book, on a 5 by 7 grid.
struct Letter { double angle; const char *rows[7]; };
inline constexpr Letter name[8] = {
    {0, {"#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"}}, {45, {"..#..", ".#.#.", ".#.#.", "#...#", "#####", "#...#", "#...#"}},
    {90, {"####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."}}, {134, {"#####", "#....", "#....", "####.", "#....", "#....", "#####"}},
    {180, {"####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"}}, {225, {"#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"}},
    {270, {"#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."}}, {316, {".####", "#....", "#....", ".###.", "....#", "....#", "####."}}};
}
