// How he leaves when nobody needs him: a black block rises behind him, the black runs
// off two tall stone doors, they open, and tentacles come out of the gap. They wrap
// around him, one goes in at his mouth and rips the skin off his skull, he bites
// back, they bend his wings until they tear off, and drag him in after them. He turns
// into something else in there and gets one claw back out, but not for long. The doors slam and their tree burns.
// This is when what happens; door.h draws it. Times are in seconds.
#pragma once
#include <algorithm>
#include <cstddef>

namespace gate {
constexpr qreal grabAt = 3.5, goneAt = 7.82, shutAt = 9.25, over = 10.9, rips[3] = {4., 4.42, 4.84}, bites[2] = {5.4, 5.82}, rend[2] = {6.38, 6.78};       // rend: a wing gives way
constexpr qreal holeY = -8.5, shrink = .68, ground = 5.3;                       // in blocks from where he sits
struct Key { qreal t, v; };
template <size_t N> qreal along(const Key (&k)[N], qreal t) {
    if (t <= k[0].t) return k[0].v;
    for (size_t i = 1; i < N; ++i) if (t < k[i].t) { const qreal q = (t - k[i - 1].t) / (k[i].t - k[i - 1].t); return k[i - 1].v + (k[i].v - k[i - 1].v) * q * q * (3 - 2 * q); }
    return k[N - 1].v;
}
// How far in he has been dragged. Below zero he lunges out at them.
inline qreal haul(qreal t) { static constexpr Key k[] = {{3.95, 0}, {4.06, .1}, {4.25, .03}, {4.48, .15}, {4.66, .08}, {4.9, .2}, {5.08, .17}, {5.4, -.13}, {5.62, -.07}, {5.82, -.12}, {6.05, -.02}, {6.38, .05}, {6.5, -.02}, {6.78, .08}, {6.9, .03}, {7.04, .2}, {7.14, .14}, {7.34, .5}, {7.44, .45}, {7.62, .74}, {7.7, .72}, {7.88, 1}}; return along(k, t); }
// The claw that comes back out. It slams onto the edge of the door and holds on. They wrap it and pull, and the door is dragged along,
// because it won't let go. One finger is torn off its hold, the others scrape loose, and the hand falls back into the dark.
constexpr qreal grips = 8.12, letsGo = 8.86;
inline qreal claw(qreal t) { static constexpr Key k[] = {{7.98, 0}, {8.12, 1}, {letsGo, 1}, {8.93, .82}, {9.12, 0}}; return along(k, t); }
inline qreal slide(qreal t) { static constexpr Key k[] = {{8.42, 0}, {8.5, .1}, {8.54, .1}, {8.6, .2}, {8.64, .2}, {8.68, .42}, {8.72, .44}, {letsGo, 1}}; return along(k, t); }       // how far the talons have been dragged through the stone
inline qreal drag(qreal t) { static constexpr Key k[] = {{8.4, 0}, {8.48, .7}, {8.54, .4}, {8.62, 1}, {8.66, 1}, {8.69, .3}, {8.8, 1}, {letsGo, 1}}; return along(k, t); }      // how hard they pull
constexpr qreal pluck = 8.66;       // one finger comes off
inline qreal bent(qreal t) { static constexpr Key k[] = {{8.44, 0}, {8.51, .42}, {8.55, .34}, {8.6, .74}, {8.63, .68}, {8.66, 1}}; return along(k, t); }       // how far they have pulled it back
inline qreal coil(int i, qreal t) { static constexpr qreal from[2] = {8.16, 8.2}; const qreal q = std::clamp((t - from[i]) / .36, 0., 1.); return q * (2 - q); }      // two tentacles, how far along each one is
inline qreal pace(qreal t) { static constexpr Key k[] = {{8.1, 1}, {8.13, .3}, {8.18, .5}, {8.4, .5}, {8.46, .36}, {8.64, .36}, {8.665, .15}, {8.7, .26}, {8.76, .3}, {8.86, .34}, {8.95, .55}, {9.05, 1}}; return along(k, t); }      // slower here, so it can be seen
// How far the doors stand open, in degrees. They creak in jerks and fall shut at once.
inline qreal swing(qreal t) {
    if (t > shutAt - .15) { const qreal q = min(1., (t - shutAt + .15) / .15); return 40 * (1 - q * q); }
    static constexpr Key k[] = {{1.95, 5}, {2.25, 20}, {2.42, 20}, {2.8, 41}, {6.7, 41}, {7.25, 69}, {7.84, 69}, {8.1, 51}, {8.15, 58}, {8.22, 56}, {8.4, 56}, {8.48, 50}, {8.54, 54}, {8.65, 45}, {8.69, 53}, {8.8, 45}, {letsGo, 43}, {8.92, 49}, {9.08, 40}}; return along(k, t);
}
// Cerberus fights for longer. They tear one head off him, the other two get their teeth into them, and he braces himself
// against the doors with his hands. Both hands come back out and hold the doors open, until the doors break his fingers and his arms are dragged in.
namespace dog {
constexpr qreal off = 4.9, bite = 5.4, bite2 = 5.58, through = 6.14, brace[2] = {6.02, 6.1}, tears[2] = {6.36, 6.86}, slip = 7.52, back[2] = {8.1, 8.17}, crush[2] = {8.7, 8.88}, lost[2] = {8.98, 9.03};      // crush: the doors come down on his fingers. lost: a hand is dragged in
// When each finger breaks, the outer ones last.
inline qreal snaps(int side, int k) { static constexpr qreal at[2][4] = {{8.9, 8.72, 8.7, 8.93}, {8.94, 8.71, 8.75, 8.88}}; return at[side][k & 3]; }
// Time runs slower while he struggles, and almost stands still when something comes off.
inline qreal pace(qreal t) { static constexpr Key k[] = {{3.9, 1}, {4.0, .85}, {4.8, .85}, {4.88, .8}, {4.91, .2}, {4.97, .25}, {5.1, .85}, {5.5, .75}, {6., .6}, {7.4, .58}, {7.62, .95}, {7.95, .9}, {8.15, .55}, {8.62, .55}, {8.7, .3}, {8.95, .3}, {9.02, .45}, {9.12, 1}, {9.24, 1}, {9.27, .35}, {9.4, .8}, {9.6, 1}}; return along(k, t); }
inline qreal haul(qreal t) { static constexpr Key k[] = {{3.95, 0}, {4.06, .06}, {4.25, .02}, {4.48, .1}, {4.66, .05}, {4.9, .1}, {5.08, .03}, {5.4, -.1}, {5.62, -.05}, {5.82, -.09}, {5.96, .08}, {6.12, .33}, {6.28, .27}, {6.4, .41}, {6.6, .35}, {6.88, .52}, {7.04, .44}, {7.18, .55}, {7.32, .5}, {7.5, .63}, {7.56, .62}, {7.72, .92}, {7.88, 1}}; return along(k, t); }
inline qreal swing(qreal t) {
    if (t > shutAt - .13) { const qreal q = min(1., (t - shutAt + .13) / .13); return 34 * (1 - q * q); }
    static constexpr Key k[] = {{1.95, 5}, {2.25, 20}, {2.42, 20}, {2.8, 41}, {5.5, 41}, {5.95, 68}, {6.12, 70}, {6.34, 62}, {6.5, 68}, {6.76, 60}, {6.95, 67}, {7.2, 61}, {7.5, 68}, {7.75, 70}, {8.08, 52}, {8.14, 50}, {8.3, 67}, {8.46, 58}, {8.56, 63}, {8.64, 62}, {8.7, 48}, {8.8, 55}, {8.84, 54}, {8.88, 42}, {8.96, 45}, {9.12, 34}}; return along(k, t);
}
inline qreal stretch(qreal t) { static constexpr Key k[] = {{3.7, 0}, {3.8, .12}, {3.98, .1}, {4.06, .42}, {4.26, .34}, {4.42, .38}, {4.5, .7}, {4.68, .6}, {4.76, .64}, {4.9, 1}}; return along(k, t); }     // the neck they pull on
inline qreal coat(qreal t) { static constexpr Key k[] = {{6.3, 0}, {6.4, .5}, {6.8, .55}, {6.9, 1}}; return along(k, t); }                                      // the coat, and what was under it
inline qreal fury(qreal t) { return clamp((t - 4.97) / .12, 0., 1.); }
inline qreal lunge(qreal t) { static constexpr Key k[] = {{4.98, 0}, {5.2, -.35}, {5.4, -.4}, {5.56, 1}, {5.7, .8}, {6.12, .7}, {6.18, -.1}, {6.5, 0}}; return along(k, t); }      // the head on the right goes for the nearest one
// How far each mouth is open.
inline qreal jaws(int head, qreal t) {
    static constexpr Key l[] = {{3.5, .15}, {3.7, 1.1}, {3.98, .7}, {4.06, 1.4}, {4.3, .9}, {4.5, 1.5}, {4.7, 1.1}, {4.9, 1.6}, {5.2, .9}, {5.5, .5}}, m[] = {{3.45, 0}, {3.6, .8}, {3.9, .3}, {4.06, .9}, {4.3, .4}, {4.5, 1.}, {4.8, .5}, {4.96, .5}, {5.16, 1.2}, {5.34, 1.3}, {5.4, .4}, {6.28, .4}, {6.38, 1.25}, {6.6, .7}, {6.86, 1.3}, {7.1, .6}, {7.4, .9}, {7.55, 1.3}},
        r[] = {{3.5, .15}, {3.8, 1.}, {4.2, .3}, {4.5, 1.2}, {4.9, .5}, {5.2, 1.3}, {5.5, 1.5}, {5.58, .35}, {6.12, .3}, {6.2, 1.3}, {6.6, .5}, {6.9, 1.4}, {7.2, .6}, {7.55, 1.4}};
    return head == 0 ? along(l, t) : head == 1 ? along(m, t) : along(r, t);
}
}
inline qreal gripY(int side, bool again) { return again ? (side ? -6.4 : -13.) : (side ? -2. : -11.4); }        // where his hands hold on
inline qreal haul(qreal t, bool hound) { return hound ? dog::haul(t) : haul(t); }
inline qreal swing(qreal t, bool hound) { return hound ? dog::swing(t) : swing(t); }
inline qreal peel(qreal t) { static constexpr Key k[] = {{4., 0}, {4.12, .36}, {4.42, .4}, {4.54, .7}, {4.84, .74}, {4.98, 1}}; return along(k, t); }     // how much skin is off
inline qreal rage(qreal t) { static constexpr Key k[] = {{5.02, 0}, {5.2, 1}, {6.34, 1}, {6.4, 0}, {6.98, 0}, {7.14, 1}}; return along(k, t); }
// His jaws: forced open, then a roar, and two bites. The second one holds until his wings go.
inline qreal jaws(qreal t) { static constexpr Key k[] = {{3.72, 0}, {3.86, .75}, {4.9, .85}, {5.02, .4}, {5.2, 1.15}, {5.33, 1.2}, {5.4, .42}, {5.58, .42}, {5.72, 1.1}, {5.82, .4}, {6.34, .4}, {6.42, 1.2}, {6.62, .75}, {6.8, 1.25}, {7.1, .7}, {7.3, 1.1}}; return along(k, t); }
}
