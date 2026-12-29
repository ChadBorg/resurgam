#include <array>
#include <QElapsedTimer>
#include "bat.h"
#include "seal.h"
#include <cstring>
#include <QRandomGenerator>
#include <QSGGeometryNode>
#include <QSGVertexColorMaterial>
#include <QTransform>
#include <cmath>

using std::clamp, std::cos, std::sin, std::max, std::min, std::hypot, std::abs;
static qreal mix(qreal a, qreal b, qreal rate, qreal dt) { return a + (b - a) * (1 - std::exp(-rate * dt)); }
static void spring(qreal &x, qreal &v, qreal to, qreal pull, qreal drag, qreal dt) { v += ((to - x) * pull - v * drag) * dt; x += v * dt; }

#include "gate.h"

// ---------------------------------------------------------------- movement

void Flyer::place(qreal x, qreal y, bool sitting) {
    px = x; py = y; vx = vy = 0; route.clear(); crouch = 0;
    landing = perched = sitting; fold = sitting; foldV = 0; power = sitting ? 0 : 1; tilt = tiltV = 0;
    emit perchedChanged(); emit moved();
}

void Flyer::go(const QVariantList &points, bool land) {
    route.clear();
    for (const QVariant &v : points) {
        const QVariantMap m = v.toMap();
        route.append({m["x"].toReal(), m["y"].toReal(), m.value("speed", 760).toReal()});
    }
    landing = land; told = false;
    if (perched) { crouch = .16; squashV += 1.6; perched = false; emit perchedChanged(); }
}

bool Flyer::lively() const {
    return form < 1 || abs(haul) > .005 || flay > 0 || regrow > 0 || torn() || pain > .02 || spell != None || !motes.empty() || abs(pale - paleTo) > .001 || burst < 2 || !perched || abs(squash) > .003 || abs(squashV) > .03 || fold < .995 || abs(tilt) > .1 || abs(ear) > .1
        || talk > 0 || mouth > .02 || blinkT < .16 || (mood == "happy" ? happy < .99 : happy > .01)
        || (mood == "awake") || (mood == "working") || glow > .01 || (mood == "asleep" ? shut < .99 : shut > .01);
}

void Flyer::step(qreal dt) {
    const bool sat = perched;
    const int n = max(1, int(std::ceil(dt / .004)));
    for (int i = 0; i < n; ++i) tick(dt / n);
    emit moved();
    if (perched && !sat) { emit perchedChanged(); emit landed(); }
}

void Flyer::tick(qreal dt) {
    const qreal u = cell / 6;                               // speeds grow with the bat
    time += dt;
    qreal ax = 0, ay = 0, dist = 0;
    if (crouch > 0) {                                       // gathers itself before it takes off
        crouch -= dt;
        if (crouch <= 0) { vy = -330 * u; squashV -= 3.2; phase = M_PI / 2; }
    } else if (!perched && !route.isEmpty()) {
        const Stop t = route.first();
        const bool last = route.size() == 1;
        const qreal drift = last && !landing ? u : 0;       // it never hangs perfectly still in the air
        const qreal dx = t.x + drift * (15 * sin(time * .9) + 6 * sin(time * 2.1 + 1)) - px;
        const qreal dy = t.y + drift * 9 * sin(time * 1.3 + .6) - py;
        dist = hypot(dx, dy);
        const qreal top = t.speed * u, want = last ? min(top, dist * 2.9) : top, grip = last ? 5.2 : 3.4;
        ax = ((dist > .01 ? dx / dist * want : 0) - vx) * grip;
        ay = ((dist > .01 ? dy / dist * want : 0) - vy) * grip;
        const qreal a = hypot(ax, ay), limit = 2600 * u;
        if (a > limit) { ax *= limit / a; ay *= limit / a; }
        vx += ax * dt; vy += ay * dt; px += vx * dt; py += vy * dt;
        if (!last) { if (dist < 170 * u) route.removeFirst(); }
        else if (landing) {
            if (dist < 1.5 * u) { perched = true; squashV += 2.2; vx = vy = 0; px = t.x; py = t.y; }
        } else if (!told && dist < 26 * u && hypot(vx, vy) < 150 * u) { told = true; emit arrived(); }
    }

    // Wings work harder to climb or speed up, and rest while it drops.
    const bool dragged = isDragged() && castT > gate::grabAt, flits = spell == Taken && slips && castT > 2.3 && castT < gate::shutAt, still = (perched && !dragged && !flits) || wingless();
    const qreal effort = still ? 0 : clamp((-ay * .8 - vy * 1.1) / (1500 * u) + hypot(ax, ay) / (5200 * u), -.6, 1.4);
    beat = mix(beat, dragged || flits ? 6.5 : perched ? 2 : 3.1 + 1.7 * effort, 7, dt);
    power = mix(power, still ? 0 : max(.22, .82 + .42 * effort), perched ? 16 : 8, dt);
    phase = std::fmod(phase + dt * beat * 2 * M_PI, 200 * M_PI);

    // Soft parts follow on springs, so nothing starts or stops dead.
    const qreal settle = landing && route.size() == 1 ? max(0., 1 - dist / (70 * u)) * .35 : 0;
    spring(fold, foldV, flits ? .15 : dragged ? (haul > .3 ? .95 : castT > 5.05 ? .04 : .25) : (spread || torn()) && perched ? 0 : perched && growFor > 0 && form < 1 ? .4 : perched || crouch > 0 ? 1 : settle, growFor > 0 ? 60 : 210, growFor > 0 ? 15 : 23, dt);       // half open while he is built, so all of it shows
    spring(tilt, tiltV, perched || torn() ? lean : clamp(vx / (30 * u) + ax / (210 * u), -24., 24.), 120, 17, dt);
    spring(ear, earV, perched ? 0 : clamp(-vx / (42 * u) - ax / (260 * u), -17., 17.), 190, 13, dt);
    spring(foot, footV, perched ? 0 : clamp(-vx / (420 * u) - ax / (2400 * u), -1.4, 1.4), 90, 8, dt);
    spring(squash, squashV, 0, 330, 19, dt);

    // Face
    qreal lx = clamp(vx / (420 * u), -1., 1.), ly = clamp(vy / (520 * u), -1., 1.);
    if (gazing && hypot(vx, vy) < 160 * u) { lx = clamp((gaze.x() - px) / (260 * u), -1., 1.); ly = clamp((gaze.y() - py) / (260 * u), -1., 1.); }
    if (isDragged()) { lx = castT > 1.7 && castT < 2.4 ? .8 * sin(castT * 9) : 0; ly = castT < .5 ? 0 : dragged ? .8 : -1.5; }      // up at what is behind him, then back at you
    lookX = mix(lookX, lx, 9, dt); lookY = mix(lookY, ly, 9, dt);
    blinkIn -= dt; blinkT += dt;
    if (blinkIn < 0) { auto *r = QRandomGenerator::global(); blinkT = 0; blinkIn = r->bounded(1.) < .18 ? .28 : 2.2 + r->bounded(3.6); }
    talk = max(0., talk - dt);
    limbs(dt); magic(dt);
    const qreal chat = talk > 0 ? .28 + .5 * abs(sin(time * 10.5)) * (.6 + .4 * sin(time * 3.7)) : 0;
    const bool awake = mood == "awake";
    if (spell == Chanting && !hushed) {                     // a chant: five beats and a breath
        const qreal bar = std::fmod(castT, 2.3); mouth = mix(mouth, bar < 1.75 ? .3 + .7 * abs(sin(bar * M_PI / .35)) : .05, 26, dt);
    } else if (spell == Resolving && endT < 1.5) mouth = mix(mouth, 1, 20, dt);
    else mouth = mix(mouth, max(pain * .95, awake ? 1 : chat), 20, dt);
    wide = mix(wide, awake ? 1 : 0, 18, dt);
    happy = mix(happy, mood == "happy" ? 1 : 0, 22, dt);
    shut = mix(shut, mood == "asleep" ? 1 : 0, 10, dt);
    perk = mix(perk, awake ? 5 : mood == "asleep" ? -12 : 0, 12, dt);
    glow = mix(glow, spell == Chanting ? (hushed ? .3 : .8 + .2 * sin(time * 5)) : mood == "working" ? .65 + .35 * sin(time * 4) : 0, 9, dt);
}

// ------------------------------------------------------------------- magic

constexpr qreal sealR = 15.5, sealDown = 13, sealFlat = .34;     // in cells: how big the seal is, how far under him, and how flat it lies
static qreal dice(qreal a, qreal b) { return a + QRandomGenerator::global()->bounded(1.) * (b - a); }

void Flyer::mote(qreal x, qreal y, qreal mx, qreal my, qreal life, qreal size, bool white, bool homing) {
    if (motes.size() < 220) motes.push_back({x, y, mx, my, 0, life, size, white, homing});
}
void Flyer::cast() {
    if (spell == Chanting) return;
    ending = false; spell = Chanting; castT = endT = told01 = shown = 0; dim = 1; spin = 0; hushed = false; flare = 1; sealX = sealY = 0; emit castingChanged(); emit moved();
}
void Flyer::resolve() { if (spell == Chanting) { ending = true; hushed = false; } }      // he finishes turning white first, however quick the job was
void Flyer::fizzle() {
    if (spell != Chanting) return;
    spell = Fizzling; endT = 0; hushed = false; paleTo = 0;
    for (int i = 0; i < 46; ++i) { const qreal a = dice(0, 2 * M_PI), r = sealR * std::sqrt(dice(.1, 1)); mote(cos(a) * r, sealDown + sin(a) * r * sealFlat, dice(-3, 3), dice(-5, 1), dice(.6, 1.2), dice(.35, .8), i % 4 == 0); }
}
// ------------------------------------------------------------ wings off and on

void Flyer::gore(int side, int n, qreal force) {            // flat red drops from a shoulder
    const qreal dir = side ? 1 : -1;
    for (int i = 0; i < n; ++i) { mote(dir * dice(5, 6.2), dice(-1.6, 1.6), dir * dice(-.2, 1) * force, dice(-1, .35) * force, dice(.45, .95), dice(.35, .75), false); motes.back().gore = true; }
}
void Flyer::tear(int side) { if (hound || spell == Rite || limb[side].state == Tearing || limb[side].state == Off) return; limb[side] = {Tearing, 0}; if (mood == "asleep") setMood("calm"); emit moved(); }
void Flyer::heal(int side) { if (limb[side].state == Off) limb[side] = {Healing, 0}; emit moved(); }
void Flyer::turn(qreal x, qreal y) {
    if (hound || spell != None) return;
    limb[0] = limb[1] = {Off, 0}; spell = Rite; castT = endT = shown = change = 0; dim = 1; spin = 0; hushed = false; flare = .6; sealX = sealY = 0; riseX = x; riseY = y;
    route.clear(); landing = false; vx = vy = 0; squashV += 2; emit shapeChanged(); emit moved();
}
void Flyer::unturn() {
    const bool midway = spell == Rite; if (midway) spell = None;
    hound = false; change = 0; limb[0] = limb[1] = {}; grow(1.9); finish = true; emit shapeChanged(); if (midway) emit turned();
}
void Flyer::beHound(bool yes) {
    if (spell == Rite) spell = None;
    if (!isCasting()) motes.clear();
    hound = yes; change = yes; limb[0] = limb[1] = {}; form = 1; growFor = 0; finish = false; pain = 0; emit shapeChanged(); emit moved();
}
void Flyer::beTaken() {
    if (spell != None) return;
    spell = Taken; slips = false; castT = 0; haul = 0; route.clear(); vx = vy = 0; emit shapeChanged(); emit moved();
}
void Flyer::slip(bool out) {
    if (spell != None) return;
    spell = Taken; slips = true; comes = out; castT = .18; endT = 0; haul = out; route.clear(); vx = vy = 0; emit shapeChanged(); emit moved();
}
bool Flyer::breakFree() {
    if (spell != Taken) return false;
    if (slips && comes) return true;        // he's on his way
    const bool there = slips ? endT < .6 : castT < gate::goneAt; spell = None; emit shapeChanged();
    if (there && !slips && hound && castT > gate::dog::off) regrow = 1;        // so does the head
    if (!there) { haul = flay = 0; limb[0] = limb[1] = {}; return false; }
    for (Limb &l : limb) { if (l.state == Tearing) l = l.t < snapAt ? Limb{} : Limb{Off, 0}; if (l.state == Off) l = {Healing, 0}; }        // his wings string themselves back on
    for (int i = 0; i < 60; ++i) { const qreal a = dice(0, 2 * M_PI), v = dice(8, 34); mote(cos(a) * dice(2, 8), sin(a) * dice(2, 9) - 5, cos(a) * v, sin(a) * v - 6, dice(.5, 1.2), dice(.4, 1.1), false); motes.back().ash = true; }
    if (!hound) { const Stop seat{px, py, 700}; py += haul * gate::holeY * cell; go({}, true); crouch = 0; perched = false; fold = .2; power = 1; vy = -160 * cell / 6; route = {seat}; emit perchedChanged(); }
    squashV -= 3; blinkT = 1; emit moved(); return true;
}
void Flyer::limbs(qreal dt) {
    qreal hurt = 0, to = 0;
    for (int side : {0, 1}) {
        Limb &l = limb[side]; const qreal dir = side ? 1 : -1, was = l.t; if (l.state == On) continue;
        l.t += dt;
        if (l.state == Tearing) {
            if (l.t < snapAt) { to += dir * 7 * l.t / snapAt; hurt = max(hurt, .45 * l.t / snapAt); if (dice(0, 1) < dt * 14 * l.t / snapAt) gore(side, 1, 5); }
            else hurt = 1;
            if (was < snapAt && l.t >= snapAt) { gore(side, 26, 17); squashV += 3; tiltV -= dir * 330; }
            if (l.t >= tearFor) l = {Off, 0};
        } else if (l.state == Off) { if (dice(0, 1) < dt * 2.4) gore(side, 1, 2); hurt = max(hurt, .8 * max(0., 1 - l.t / .5)); }
        else {
            const qreal k = l.t / healFor, a = was / healFor;
            if (k > .28 && k < .64) to += dir * 5 * sin((k - .28) / .36 * M_PI);
            if (a < .64 && k >= .64) { squashV -= 2.4; tiltV -= dir * 150; gore(side, 7, 7); }        // it is back in its place
            if (k > .05 && k < .6 && dice(0, 1) < dt * 30) { const qreal r = dice(5, 9), b = dice(-1.4, 1.4), life = dice(.35, .6); mote(dir * (5.5 + r * cos(b)), r * sin(b), -dir * r * cos(b) / life, -r * sin(b) / life, life, dice(.3, .6), false); motes.back().gathers = true; }
            if (k >= 1) { l = {}; squashV -= 2; if (!torn()) emit healed(); }
        }
    }
    if (spell == Rite) hurt = max(hurt, .7 * clamp(1 - castT / 1.2, 0., 1.));
    if (spell == Taken && slips) {              // the door opens, he's through, and it slams
        using namespace gate; const qreal t = castT; auto at = [&](qreal when) { return t < when && castT >= when; };
        if (castT < ajar) castT = min(ajar, castT + dt * 2.6);
        else if (endT < 1) { endT = min(1., endT + dt / through); const qreal k = endT * endT * (3 - 2 * endT); haul = comes ? 1 - k : k; if (endT >= 1) { castT = shutAt - .13; if (comes) { squashV += 2.4; blinkT = 0; } } }
        else castT += dt * 1.15;
        if (at(1.22)) { squashV += 1.6; for (int i = 0; i < 22; ++i) { mote(dice(-11, 11), ground, dice(-8, 8), dice(-8, -1), dice(.4, .9), dice(.3, .8), false); motes.back().ash = true; } }
        if (at(shutAt)) for (int i = 0; i < 40; ++i) { const bool low = i % 2; mote(low ? dice(-11, 11) : dice(-.6, .6), low ? ground : dice(-24, 4), dice(-11, 11), low ? dice(-9, -1) : dice(-3, 2), dice(.5, 1.3), dice(.3, .9), false); motes.back().ash = true; }
        if (castT >= over) { spell = None; slips = false; haul = 0; emit shapeChanged(); if (!comes) emit swallowed(); }
    } else if (spell == Taken) {
        const qreal t = castT; dt *= hound ? gate::dog::pace(castT) : gate::pace(castT); castT += dt; haul = gate::haul(castT, hound); auto at = [&](qreal when) { return t < when && castT >= when; };
        const qreal hx = 0, hy = haul * gate::holeY, angry = hound ? gate::dog::fury(castT) : gate::rage(castT);
        auto spray = [&](int n, qreal x, qreal y, qreal dir, qreal up, qreal force, bool ooze) { for (int i = 0; i < n; ++i) { mote(hx + x + dice(-1.6, 1.6), hy + y + dice(-1.4, 1.4), (dir + dice(-.7, .7)) * force, (up + dice(-.7, .5)) * force, dice(.45, 1.1), dice(.35, .85), false); (ooze ? motes.back().ash : motes.back().gore) = true; } };
        if (at(.45)) { setMood("calm"); blinkT = 0; squashV += 1.4; }           // something is dripping
        if (at(1.05)) { setMood("awake"); squashV -= 2.6; }
        if (at(2.72)) { squashV += 2.4; blinkT = 0; }                           // here they come
        if (at(gate::grabAt)) squashV -= 4;
        if (castT > gate::grabAt) { to += 5 * sin(castT * 19) * (1 - max(0., haul)); if (castT < 5) hurt = 1; }
        if (!hound) {
            flay = gate::peel(castT);
            if (at(3.84)) { squashV += 3; tiltV -= 120; spray(5, 0, 2.6, .3, -.2, 7, false); }                      // it goes in
            for (int i = 0; i < 3; ++i) if (at(gate::rips[i] + .03)) { spray(15 + 4 * i, 2.6, -.5 - 1.5 * i, .95, -.75, 20 + 2 * i, false); squashV += 3.4; tiltV += 330; }
            if (castT > 4 && castT < 7.6 && dice(0, 1) < dt * 16) spray(1, dice(-3, 3), 2, 0, .5, 4, false);        // it keeps bleeding
            if (at(5.12)) { squashV -= 5; tiltV -= 150; }                                                           // now he has had enough
            if (angry > 0 && castT < 7.4 && dice(0, 1) < dt * 14) { const int side = dice(0, 1) < .5 ? -1 : 1; mote(hx + side * 2.6, hy - .6, dice(-2, 2) - side, dice(-9, -3), dice(.3, .7), dice(.25, .5), false); motes.back().floats = true; }
            for (qreal b : gate::bites) if (at(b)) { for (int side : {-1, 1}) spray(13, side * 4.2, 2.6, side * .9, -.3, 15, true); squashV += 4; }
            if (castT > gate::bites[1] && castT < gate::rend[0]) { to += 13 * sin((castT - gate::bites[1]) * 27) * (1 - max(0., haul)); if (dice(0, 1) < dt * 26) { const int side = dice(0, 1) < .5 ? -1 : 1; spray(1, side * 4, 3, side * .8, .2, 13, true); } }      // shakes it like a dog
        }
        if (!hound) for (int side : {0, 1}) if (at(gate::rend[side] - snapAt)) limb[side] = {Tearing, 0};       // it had to learn the hard way
        if (hound) {
            using namespace gate; const qreal z = 1 - shrink * haul; auto chips = [&](qreal x, qreal y, int n) { for (int i = 0; i < n; ++i) { mote(x + dice(-1, 1), y + dice(-2.4, 2.4), dice(-9, 9), dice(-11, 0), dice(.35, .9), dice(.3, .75), false); motes.back().ash = true; } };
            flay = dog::coat(castT);
            for (qreal tug : {4.02, 4.46}) if (at(tug)) { spray(tug < 4.3 ? 10 : 20, -6.6, -4, -.7, -.5, 15, false); squashV += 2.6; tiltV -= 260; }
            if (castT > 4.1 && castT < dog::off && dice(0, 1) < dt * 30) spray(1, -6.4, -4, -.5, .2, 7, false);
            if (at(dog::off)) { spray(46, -7, -4.6, -.75, -.75, 27, false); squashV += 5; tiltV += 520; }                           // there it goes
            if (castT > dog::off && castT < 7.5 && dice(0, 1) < dt * (castT < 5.6 ? 70 : 34)) { spray(1, -6.8 * z, -5 * z, -.35 + .3 * sin(castT * 17), -.9, 12 + 5 * sin(castT * 17), false); }      // it pumps
            if (at(5.1)) { squashV -= 5; tiltV -= 170; }
            if (at(dog::bite)) { for (int side : {-1, 1}) spray(13, side * 2.6, -2, side * .9, -.3, 15, true); squashV += 4; }
            if (at(dog::bite2)) { spray(18, 10.5, -7.5, .6, -.5, 17, true); tiltV += 200; }
            if (castT > dog::bite && castT < 6.28) { to += 9 * sin((castT - dog::bite) * 31) * (1 - max(0., haul)); if (dice(0, 1) < dt * 34) dice(0, 1) < .5 ? spray(1, 10.5, -7.5, .7, .1, 13, true) : spray(1, dice(-3, 3), -2, 0, .4, 9, true); }
            if (at(dog::through)) spray(30, 11, -9, .7, -.7, 22, true);                                                            // bitten right through
            for (int side : {0, 1}) { if (at(dog::brace[side])) { chips((side ? 1 : -1) * 5.5, gripY(side, false), 16); squashV -= 2.2; } if (at(dog::back[side])) chips((side ? 1 : -1) * 4, gripY(side, true), 16); }
            for (qreal rip : dog::tears) if (at(rip + .02)) { spray(28, 1.5 * z, 0, .8, -.6, 22, false); for (int i = 0; i < 5; ++i) { spray(1, 0, dice(-2, 2), dice(-.6, 1), -.9, 18, false); motes.back().gore = false; motes.back().gold = true; motes.back().size = .55; } squashV += 3.6; tiltV += 240; }
            if (castT > 6.1 && castT < dog::slip && dice(0, 1) < dt * 40) { const int side = dice(0, 1) < .5; mote((side ? 1 : -1) * dice(5, 8), gripY(side, false) + dice(-2.5, 2.5), dice(-3, 3), dice(-3, 2), dice(.4, .8), dice(.25, .5), false); (dice(0, 1) < .6 ? motes.back().ash : motes.back().gore) = true; }
            if (at(dog::slip)) for (int side : {0, 1}) chips((side ? 1 : -1) * 6, gripY(side, false), 14);
            if (castT > 8.2 && castT < 9. && dice(0, 1) < dt * 40) { const int side = dice(0, 1) < .5; mote((side ? 1 : -1) * dice(1.5, 6), gripY(side, true) + dice(-2.5, 3), dice(-3, 3), dice(-4, 2), dice(.4, .9), dice(.3, .65), false); (dice(0, 1) < .35 ? motes.back().ash : motes.back().gore) = true; }
            for (int side : {0, 1}) for (int k = 0; k < 4; ++k) if (at(dog::snaps(side, k))) { for (int i = 0; i < 7; ++i) { mote((side ? 1 : -1) * dice(4, 6.5), gripY(side, true) + (k - 1.5) * 1.1 + dice(-.4, .4), (side ? 1 : -1) * dice(-3, 14), dice(-13, 1), dice(.3, .7), dice(.25, .6), false); motes.back().gore = true; } }        // crack
            for (qreal c : dog::crush) if (at(c)) for (int side : {0, 1}) chips((side ? 1 : -1) * 4.4, gripY(side, true), 9);
            if (at(shutAt)) for (int side : {0, 1}) for (int i = 0; i < 12; ++i) { mote(dice(-.4, .4), dice(-12, -5), (side ? 1 : -1) * dice(2, 16), dice(-11, 3), dice(.5, 1.2), dice(.35, .9), false); motes.back().gore = true; }
        }
        for (qreal tug : {6.95, 7.2, 7.44}) if (at(tug)) squashV += 2.8;
        if (!hound && at(gate::grips)) for (int i = 0; i < 40; ++i) { mote(dice(-9, -4), dice(-16, -5), dice(-14, 5), dice(-13, 0), dice(.4, 1), dice(.3, .8), false); motes.back().ash = true; }       // stone chips
        if (!hound && at(8.5)) for (int i = 0; i < 9; ++i) { mote(-3.4 + dice(-1, 1), -12.8, dice(-7, 8), dice(-12, -2), dice(.4, .8), dice(.3, .6), false); motes.back().gore = true; }
        if (!hound && at(gate::pluck)) for (int i = 0; i < 44; ++i) { mote(-3.4 + dice(-1.2, 1.2), -13 + dice(-1, 1), dice(-12, 16), dice(-24, -2), dice(.45, 1.1), dice(.35, .9), false); motes.back().gore = true; }        // off it comes
        if (!hound && castT > gate::pluck && castT < 9. && dice(0, 1) < dt * 60) { mote(-3.2 * gate::claw(castT) + dice(-.6, .6), -12.8, dice(-3, 3), dice(-13, -5), dice(.4, .8), dice(.3, .6), false); motes.back().gore = true; }
        if (!hound) for (qreal grip : {8.3, 8.41, 8.5, 8.6}) if (at(grip)) for (int i = 0; i < 6; ++i) { mote(dice(-6, 1), dice(-12, -5), dice(-9, 9), dice(-9, 2), dice(.35, .7), dice(.3, .6), false); motes.back().ash = true; }      // each one closes with a jerk
        if (!hound && castT > 8.42 && castT < gate::letsGo && dice(0, 1) < dt * 150 * gate::drag(castT)) { const int k = 1 + int(dice(0, 3)); static constexpr qreal y[4] = {-16.6, -12.4, -8.2, -4.2}; const qreal x = -8.4 + 4.4 * gate::slide(castT); mote(x + dice(-.4, .4), y[k] + dice(-.3, .3), dice(-5, 2), dice(-5, 1), dice(.35, .8), dice(.25, .55), false); motes.back().ash = true; }      // stone dust from the grooves
        if (at(gate::shutAt)) {
            for (int i = 0; i < (hound ? 40 : 60); ++i) { const bool low = i % 2; mote(low ? dice(-11, 11) : dice(-.6, .6), low ? gate::ground : dice(-24, 4), dice(-11, 11), low ? dice(-9, -1) : dice(-3, 2), dice(.5, 1.3), dice(.3, .9), false); motes.back().ash = true; }
            if (!hound) for (int i = 0; i < 34; ++i) { mote(dice(-.4, .4), dice(-12, 0), dice(-14, 14), dice(-9, 3), dice(.4, .9), dice(.3, .75), false); motes.back().gore = true; }
        }
        if (castT >= gate::over) { spell = None; haul = flay = 0; limb[0] = limb[1] = {}; emit shapeChanged(); emit swallowed(); }
    } else { haul = mix(haul, 0, 9, dt); flay = max(0., flay - dt / .9); if (regrow > 0 && (regrow -= dt / 1.9) <= 0) { regrow = 0; squashV -= 2; } }       // got away: the skin closes again
    lean = to; pain = mix(pain, hurt, 18, dt);
}

constexpr qreal anatomyFrom = .06;
void Flyer::grow(qreal seconds) {
    growFor = seconds; growT = 0; form = .001; paleTo = pale = 0;
    for (int i = 0; i < 44; ++i) { mote(dice(-6, 6), dice(-7, 5), dice(-4, 4), dice(-6, 0), dice(.5, 1.1), dice(.4, .9), false); motes.back().ash = true; }
    emit moved();
}
void Flyer::whole() {
    if (form >= 1) return;
    form = 1; growFor = 0; burst = 0; squashV -= 4.5; blinkT = 1;
    for (int i = 0; i < 60; ++i) { const qreal a = dice(0, 2 * M_PI), v = dice(14, 44); mote(cos(a) * 4, sin(a) * 4 - 1, cos(a) * v, sin(a) * v - 4, dice(.5, 1.2), dice(.4, 1.), i % 3 == 0); motes.back().ash = i % 3 == 1; }
    emit moved();
}
void Flyer::magic(qreal dt) {
    flare = max(0., flare - dt * 1.6); burst += dt;
if (form < 1) {
        if (growFor > 0) { growT += dt; form = min(.9995, growT / growFor); if (finish && growT >= growFor) { finish = false; whole(); } } else form = min(1., form + dt / .5);
        auto dieRoll = [] { return QRandomGenerator::global()->bounded(1.); };
        if (growFor > 0 && form > anatomyFrom && form < .8 && dieRoll() < dt * 46) {        // what he is made of drifts in from around him
            const qreal a = dice(M_PI * .95, M_PI * 2.05), r = dice(12, 17), life = dice(.5, .9);
            mote(cos(a) * r, sin(a) * r + 2, -cos(a) * r * .8 / life, (-sin(a) * r * .8 - 1) / life, life, dice(.3, .7), form < .18 || form > .57); motes.back().gathers = true;
        }
    }
    if (spell == Chanting) {
        castT += dt;
        const qreal creep = .82 * (1 - std::exp(-castT / 80));              // always inches forward, never pretends to be done
        if (ending) shown = min(.93, shown + dt / 2.6); else shown = mix(shown, max(told01, creep), .8, dt);
        paleTo = shown;
        if (ending && shown >= .93 && castT > 2.4) { spell = Resolving; endT = 0; }
        spin += dt * (hushed ? 2 : 9 + 30 * flare + (ending ? 40 : 0)); dim = mix(dim, hushed ? .3 : 1, 6, dt);
        const qreal bar = std::fmod(castT, 2.3);
        if (!hushed && bar < 1.75 && QRandomGenerator::global()->bounded(1.) < dt * 26)
            mote(dice(-1.2, 1.2), -1.5, dice(-9, 9), dice(-2, 5), dice(1, 1.5), dice(.4, .85), QRandomGenerator::global()->bounded(1.) < shown, true);
        if (QRandomGenerator::global()->bounded(1.) < dt * (hushed ? 4 : 22)) { const qreal a = dice(0, 2 * M_PI); mote(cos(a) * 15, sealDown + sin(a) * 15 * sealFlat, 0, dice(-22, -12), dice(.9, 1.6), dice(.3, .7), QRandomGenerator::global()->bounded(1.) < shown); motes.back().floats = true; }
    } else if (spell == Resolving) {
        const qreal before = endT; endT += dt;
        shown = mix(shown, 1, 7, dt); paleTo = max(paleTo, min(1., .5 + shown * .5)); dim = 1;
        spin += dt * (30 + 900 * std::pow(clamp(endT / 1.05, 0., 1.), 2));
        if (before < 1.05 && endT >= 1.05) {                                 // everything lands in him at once
            pale = paleTo = 1; burst = 0; squashV -= 5.5; vy -= 150 * cell / 6; phase = M_PI / 2; power = 1.5;
            for (int i = 0; i < 70; ++i) { const qreal a = dice(0, 2 * M_PI), s = dice(14, 46); mote(cos(a) * 3, sin(a) * 3 - 1, cos(a) * s, sin(a) * s - 4, dice(.6, 1.5), dice(.4, 1.1), i % 4 != 0); }
        }
        if (before < 2.1 && endT >= 2.1) { spell = None; emit castingChanged(); emit resolved(); }
    } else if (spell == Rite) {                             // his seal takes the bat apart and puts Cerberus together
        const qreal before = castT; castT += dt; shown = clamp(castT / 1.7, 0., 1.); spin += dt * (20 + 260 * change); dim = 1;
        if (castT > .4) { perched = false; px = mix(px, riseX, 2.6, dt); py = mix(py, riseY + 3 * cell / 6 * sin(time * 2.2), 2.6, dt); }
        if (before < 1.8 && castT >= 1.8) { flare = 1; squashV += 2.5; for (int side : {0, 1}) gore(side, 12, 13); }
        change = clamp((castT - 1.8) / 2.1, 0., 1.);
        if (!hound) {
            if (dice(0, 1) < dt * 34) { const qreal a = dice(0, 2 * M_PI); mote(cos(a) * 15, sealDown + sin(a) * 15 * sealFlat, 0, dice(-24, -13), dice(.7, 1.3), dice(.3, .8), dice(0, 1) < .3); motes.back().floats = true; }
            if (change > 0 && dice(0, 1) < dt * 60) { const qreal a = dice(0, 2 * M_PI), r = dice(11, 16), life = dice(.35, .6); mote(cos(a) * r, sin(a) * r, -cos(a) * r * .8 / life, -sin(a) * r * .8 / life, life, dice(.35, .75), change > .5); motes.back().gathers = true; }
            if (change >= 1) {
                hound = true; limb[0] = limb[1] = {}; burst = 0; flare = 1; squashV -= 5; endT = .55; emit shapeChanged();
                for (int i = 0; i < 70; ++i) { const qreal a = dice(0, 2 * M_PI), v = dice(16, 50); mote(cos(a) * 5, sin(a) * 5 - 2, cos(a) * v, sin(a) * v - 4, dice(.5, 1.3), dice(.4, 1.1), i % 3 == 0); motes.back().ash = i % 3 == 1; }
            }
        } else if ((endT += dt) > 1.9) { spell = None; endT = 0; emit shapeChanged(); emit turned(); }
    } else if (spell == Fizzling) {
        endT += dt; dim = max(0., 1 - endT / .7) * (.55 + .45 * sin(endT * 60));
        if (endT > .9) { spell = None; emit castingChanged(); emit faded(); }
    }
    const qreal was = pale;
    pale += clamp(paleTo - pale, -dt / 1.7, dt / .35);                       // drains slowly, back to black
    if (was > .02 && pale < was && QRandomGenerator::global()->bounded(1.) < dt * 24) mote(dice(-7, 7), 5 - 15 * pale, dice(-1.5, 1.5), dice(1, 4), dice(.5, .9), dice(.35, .7), true);
    // the seal hangs behind his movement a little
    sealX = mix(sealX, clamp(-vx / cell * .05, -2., 2.), 5, dt); sealY = mix(sealY, clamp(-vy / cell * .05, -2., 2.), 5, dt);
    for (Mote &m : motes) {
        m.age += dt;
        if (m.homing) { const qreal a = std::fmod(m.life * 977, 2 * M_PI), tx = cos(a) * sealR * .8, ty = sealDown + sin(a) * sealR * .8 * sealFlat; m.vx += (tx - m.x) * 9 * dt; m.vy += (ty - m.y) * 9 * dt; const qreal d = std::exp(-1.4 * dt); m.vx *= d; m.vy *= d; }
        else if (m.gathers) {}
        else if (m.floats) m.vy *= std::exp(-1.1 * dt);
        else { const qreal d = std::exp(-2.6 * dt); m.vx *= d; m.vy = m.vy * d + 11 * dt; }
        m.x += m.vx * dt; m.y += m.vy * dt;
    }
    std::erase_if(motes, [](const Mote &m) { return m.age >= m.life; });
}

// ----------------------------------------------------------------- drawing

namespace {
struct Rgba { uchar r, g, b, a; };
Rgba hex(quint32 c, qreal o = 1) { return {uchar((c >> 16 & 255) * o), uchar((c >> 8 & 255) * o), uchar((c & 255) * o), uchar(255 * o)}; }
struct Pen {
    std::vector<QSGGeometry::ColoredPoint2D> v;
    QTransform t;
    void soft(qreal x, qreal y, qreal w, qreal h, Rgba c);
    void quad(qreal x, qreal y, qreal w, qreal h, Rgba c) {
        if (w <= 0 || h <= 0) return;
        const QPointF p[4] = {t.map(QPointF(x, y)), t.map(QPointF(x + w, y)), t.map(QPointF(x, y + h)), t.map(QPointF(x + w, y + h))};
        for (int i : {0, 1, 2, 1, 3, 2}) { QSGGeometry::ColoredPoint2D q; q.set(p[i].x(), p[i].y(), c.r, c.g, c.b, c.a); v.push_back(q); }
    }
};
// The same, but its edges fade over one dot.
void Pen::soft(qreal x, qreal y, qreal w, qreal h, Rgba c) {
    const QPointF p[4] = {t.map(QPointF(x, y)), t.map(QPointF(x + w, y)), t.map(QPointF(x + w, y + h)), t.map(QPointF(x, y + h))}, m = (p[0] + p[2]) / 2;
    auto at = [&](QPointF q, bool lit) { QSGGeometry::ColoredPoint2D d; if (lit) d.set(q.x(), q.y(), c.r, c.g, c.b, c.a); else d.set(q.x(), q.y(), 0, 0, 0, 0); v.push_back(d); };
    QPointF in[4], out[4]; for (int i = 0; i < 4; ++i) { const QPointF d = p[i] - m; const qreal l = max(1e-6, hypot(d.x(), d.y())); in[i] = p[i] - d / l * min(.2, l * .4); out[i] = p[i] + d / l * .75; }
    for (int i : {0, 1, 2, 0, 2, 3}) at(in[i], true);
    for (int i = 0; i < 4; ++i) { const int j = (i + 1) % 4; at(in[i], true); at(in[j], true); at(out[i], false); at(in[j], true); at(out[j], false); at(out[i], false); }
}
Rgba blend(quint32 a, quint32 b, qreal t) {
    auto ch = [&](int s) { return quint32(std::lround((a >> s & 255) * (1 - t) + (b >> s & 255) * t)); };
    return hex(ch(16) << 16 | ch(8) << 8 | ch(0));
}
constexpr int cols = 9;
constexpr qreal chord[cols] = {6.2, 6.4, 6.0, 5.6, 5.6, 4.9, 4.2, 3.9, 2.7};    // wing depth from body to tip
constexpr qreal notch[cols] = {.2, -.5, .2, 1.1, -.35, .1, 1.05, -.25, .6};     // the scalloped lower edge
}

#include "anatomy.h"

// His eyes and mouth.
static void drawFace(Pen &pen, const Flyer &f, const QTransform &base) {
    const Rgba red = blend(0xff2f49, 0xe3112e, f.pale), throat = hex(0xb81a33), white = hex(0xffffff);
    QTransform face = base; face.translate(f.lookX * .95, f.lookY * .5); pen.t = face;
    if (f.form < 1) {                                   // a spark in the sockets, then bare eyes, then closed lids
        const qreal k = f.form, pulse = .5 + .5 * sin(f.time * 7);
        for (qreal x : {2., 7.}) {
            if (k < .06) pen.quad(x, 6, 1, 2, red);
            else if (k < .44) { pen.quad(x - .1, 6.3, 1.2, 1.4, hex(0xff2f49, .12 + .1 * pulse)); pen.quad(x + .2, 6.7, .6, .6, hex(0xff2f49, .35 + .5 * pulse)); }
            else if (k < anatomy::skinAt + .06) {       // no lids yet: he can only stare, and look about
                const qreal in = anatomy::part(k, .44, .48), look = .45 * std::round(sin(f.time * 2.6) * 1.4) / 1.4, m = x + .5;
                pen.quad(m - 1.3 * in, 6.9 - 1.1 * in, 2.6 * in, 2.2 * in, hex(0xfbf3ec)); pen.quad(m - 1. * in, 6.9 - 1.4 * in, 2 * in, 2.8 * in, hex(0xfbf3ec)); pen.quad(m - 1 * in, 8.0, 2 * in, .3 * in, hex(0xdcbfb8));
                if (in >= 1) { pen.quad(m - .6 + look, 6.2, 1.2, 1.4, hex(0xe3112e)); pen.quad(m - .25 + look, 6.5, .5, .8, hex(0x1b0a0f)); pen.quad(m - .5 + look, 6.3, .35, .35, hex(0xffffff)); }
            }
            else { const qreal burn = anatomy::part(k, .84, 1); pen.quad(x - .9, 5.9, 2.8, 2.6, hex(0xff2f49, .22 * burn)); pen.quad(x - .35, 7.1, 1.7, .34, blend(0xc77787, 0xff2f49, burn)); }
        }
        if (k > .42 && k < anatomy::skinAt + .05) for (int i = 0; i < 8; ++i) pen.quad(3 + i * .5, 9, .42, i == 0 || i == 7 ? 1. : .5, hex(0xf4ead8));    // teeth, before there are lips
        return;
    }
    const qreal blink = f.blink();
    if (f.pain > .62) {                                 // > <
        for (int side : {0, 1}) for (const auto &q : {QPointF(-.6, -1), QPointF(.1, -.35), QPointF(-.6, .3)}) pen.quad(side ? 7.5 - q.x() - .4 : 1.9 + q.x(), 6.7 + q.y(), .9, .75, red);
    } else for (int side : {0, 1}) {
        const qreal turn = side ? -f.lookX : f.lookX, x = side ? 7 : 2;     // the far eye narrows as the head turns
        if (f.glow > .01) for (qreal r : {2.1, 1.5, 1.}) pen.quad(x + .5 - r, 7 - r * 1.25, 2 * r, 2.5 * r, hex(0xff2f49, f.glow * .13));
        const qreal w = 1 + blink * .7 + min(0., turn) * .22, h = max(.34, (2 + f.wide) * (1 - blink));
        if (f.happy < .5) pen.quad(x + (1 - w) / 2, 7 - h / 2 + blink * .4, w, h, red);
        else for (const auto &q : {QPointF(-1, 0), QPointF(0, -1), QPointF(1, 0)}) pen.quad(x + q.x(), 7 + q.y() + .1, 1, 1, red);
    }
    if (f.mouth > .02) {
        const qreal m = f.mouth;
        pen.quad(3, 9, 4, min(1., m * 2), throat); pen.quad(3.6, 9, 2.8, 1.9 * m, throat);
        pen.quad(3, 9, 1, min(1., m * 1.6), white); pen.quad(6, 9, 1, min(1., m * 1.6), white);
    }
}

// Where a wing is while it is torn off or strung back on.
struct Pose { QTransform t; qreal form = 1, gone = 0; bool hidden = false; };
static Pose poseOf(const Flyer &f, int side) {
    const auto &l = f.limb[side]; Pose p; if (l.state == Flyer::On) return p; if (l.state == Flyer::Off) { p.hidden = true; return p; }
    const qreal dir = side ? 1 : -1; qreal x = 0, y = 0, turn = 0;
    if (l.state == Flyer::Tearing && f.spell == Flyer::Taken) {     // bent back in jerks until it gives, and then through the door with it
        const qreal u = max(0., l.t - Flyer::snapAt), k = .34 * anatomy::part(l.t, 0, .12) + .28 * anatomy::part(l.t, .2, .3) + .38 * anatomy::part(l.t, .4, Flyer::snapAt), q = anatomy::part(u, .16, .66), e = q * q * (3 - 2 * q), fling = anatomy::part(u, 0, .14);
        const QPointF joint(side ? 10 : 0, 6.6), at = QPointF(dir * (3.9 * k + 2 * fling), -1.7 * k - 2.2 * fling) * (1 - e) + QPointF(5 - joint.x(), -8.2) * e + QPointF(.2 * k * sin(l.t * 75) * (u <= 0), 0);
        const qreal s = 1 - .74 * e; p.hidden = u > .68;
        p.t.translate(joint.x() + at.x(), joint.y() + at.y()); p.t.rotate(-dir * (46 * k + 30 * fling + 150 * e)); p.t.scale(s, s); p.t.translate(-joint.x(), -joint.y()); return p;
    }
    if (l.state == Flyer::Tearing) {
        const qreal k = min(1., l.t / Flyer::snapAt), u = max(0., l.t - Flyer::snapAt);
        x = 2.6 * k * k + .22 * k * sin(l.t * 75) + 11 * u; y = -.5 * k - 7 * u + 25 * u * u; turn = 9 * k + 210 * u; p.gone = clamp((u - .32) / .4, 0., 1.); if (p.gone >= 1) p.hidden = true;
    } else {
        const qreal k = l.t / Flyer::healFor, q = anatomy::part(k, .28, .64), pull = clamp(q * q * (3 - 2 * q) + .07 * sin(q * 5 * M_PI) * (1 - q), 0., 1.);     // hauled up in jerks
        x = 5 * (1 - pull) + 1.2 * sin(pull * M_PI); y = 5.6 * (1 - pull); turn = 64 * (1 - pull); p.form = k < .6 ? .57 : .57 + .43 * anatomy::part(k, .6, 1); p.gone = 1 - anatomy::part(k, .04, .24); if (p.gone >= 1) p.hidden = true; if (p.gone > 0) p.gone *= .999;
    }
    const QPointF joint(side ? 10 : 0, 6.6); p.t.translate(dir * x + joint.x(), y + joint.y()); p.t.rotate(dir * turn); p.t.translate(-joint.x(), -joint.y());
    return p;
}
static void thread(Pen &pen, QPointF a, QPointF bend, QPointF b, qreal size, Rgba c, qreal upto = 1) {      // a sinew, in small blocks
    const int n = max(3, int((hypot(b.x() - a.x(), b.y() - a.y()) + hypot(bend.x() - (a.x() + b.x()) / 2, bend.y() - (a.y() + b.y()) / 2)) / .26));
    for (int i = 0; i <= n * upto; ++i) { const qreal t = qreal(i) / n; const QPointF q = a * ((1 - t) * (1 - t)) + bend * (2 * t * (1 - t)) + b * (t * t); pen.quad(q.x() - size / 2, q.y() - size / 2, size, size, c); }
}
// The torn shoulder, flat and simple, and the sinews between it and the wing.
static void drawShoulders(Pen &pen, const Flyer &f, const QTransform &base) {
    constexpr qreal off[6] = {-1.35, -.75, -.1, .55, 1.15, 1.7}, size[6] = {.34, .55, .32, .6, .34, .46}; constexpr quint32 col[6] = {0xf6dcc8, 0xb8334a, 0xe0b5a0, 0x8c1a2f, 0xf6dcc8, 0xb8334a};
    for (int side : {0, 1}) {
        const auto &l = f.limb[side]; if (l.state == Flyer::On) continue;
        const qreal dir = side ? 1 : -1, sx = side ? 10 : 0, sy = 7, k = l.t / Flyer::healFor; pen.t = base;
        const qreal raw = l.state == Flyer::Tearing ? clamp(l.t / .3, 0., 1.) : l.state == Flyer::Healing ? 1 - anatomy::part(k, .64, .8) : 1;
        auto block = [&](qreal x, qreal y, qreal w, qreal h, quint32 c, qreal g = 0) { pen.quad((side ? sx + x : sx - x - w) - g, sy + y - g, w + 2 * g, h + 2 * g, hex(c)); };
        if (raw > 0) {
            const qreal h = 3.2 * raw; for (const bool rim : {true, false}) { const qreal g = rim ? .22 : 0; block(-.3, -h / 2, .8, h, rim ? 0x4a0f1c : 0x8c1a2f, g); block(.4, -h * .3, .55, h * .62, rim ? 0x4a0f1c : 0x8c1a2f, g); }
            block(-.2, -h * .36, .5, .5, 0xb8334a); block(.4, .1, .5, .5, 0xb8334a); block(-.2, h * .2, .5, .5, 0x64101f);
            if (l.state != Flyer::Tearing || l.t > Flyer::snapAt) { block(.7, -.5, .8, .5, 0xf1e8d5); block(1.35, -.7, .35, .4, 0xf1e8d5); block(1.35, -.2, .35, .4, 0xc9b99c); }
        }
        const Pose pose = poseOf(f, side);
        for (int i = 0; i < 6; ++i) {
            const QPointF a(sx + dir * .45, sy + off[i]), root = pose.t.map(QPointF(sx + dir * .1, sy + off[i] * .9)), mid = (a + root) / 2; const Rgba c = hex(col[i]);
            if (l.state == Flyer::Tearing && l.t < Flyer::snapAt) { const qreal thin = 1 - .45 * l.t / Flyer::snapAt; thread(pen, a, mid + QPointF(0, .5 * sin(i * 2.) + .12 * sin(l.t * 60 + i)), root, size[i] * thin, c); }
            else if (l.state == Flyer::Healing && k < .72) { const qreal q = anatomy::part(k, .28, .6), g = anatomy::part(k, .02 + .025 * i, .2 + .03 * i); if (g > 0) thread(pen, a, mid + QPointF(dir * 1.3 * sin(f.time * 6 + i * 1.7), 1.2 * cos(f.time * 5 + i)) * (1 - q), root, size[i] * (1 + .3 * q), c, g); }
            else if (l.state != Flyer::Healing && i % 2 == 0) { const qreal len = .8 + .45 * (i / 2), sway = .35 * sin(f.time * 4 + i); thread(pen, a, a + QPointF(dir * .8, .2), a + QPointF(dir * .7 + sway, len), size[i], c); }
        }
    }
    pen.t = base;
}

// All sizes here are in blocks. The body is 10 blocks wide and starts at 0,0.
static void drawBat(Pen &pen, const Flyer &f, const QTransform &base) {
    struct Tone { quint32 dark, light; };
    const Tone body{0x1b171f, 0xf6f2f8}, skin{0x2b2531, 0xdcd3e2}, arm{0x443b4d, 0xffffff}, edge{0x6d6079, 0x9c90a8}, inner{0xc4213b, 0xe8435f};
    const qreal fold = clamp(f.fold, 0., 1.), amp = f.power, raise = max(0., .55 - f.power) * .6 + (f.form < 1 ? .1 + .05 * sin(f.time * 2.4) : 0);

    // White rises through him from the feet to the ears, in uneven blocks.
    const qreal tide = 14 - 21 * f.pale;
    bool forming = f.form < 1; qreal form = f.form, gone = 0;      // gone: how much of this part has crumbled
    struct { anatomy::Kind kind; qreal x, y; int id; } at{anatomy::Trunk, 0, 0, 0};     // while he is being built: which part this is, and where it is on him
    auto put = [&](qreal x, qreal y, qreal w, qreal h, const Tone &t, qreal lift = 0) {
        if (gone > 0) {
            const int nx = max(1, int(std::lround(w * 2))), ny = max(1, int(std::lround(h * 2))); const qreal cw = w / nx, ch = h / ny;
            for (int j = 0; j < ny; ++j) for (int i = 0; i < nx; ++i) { const qreal g = anatomy::grain(at.id * 31 + i, j + 7 * (at.kind == anatomy::Arm)); if (g > gone) pen.quad(x + i * cw, y + j * ch, cw + .03, ch + .03, g < gone + .12 ? hex(0x5f5368) : hex(f.pale > .5 ? t.light : t.dark)); }
            return;
        }
        if (forming) {
            const int nx = max(1, int(std::lround(w * 2))), ny = max(1, int(std::lround(h * 2))); const qreal cw = w / nx, ch = h / ny;
            for (int j = 0; j < ny; ++j) for (int i = 0; i < nx; ++i) {
                const Rgba c = anatomy::cell(form, at.kind, at.x + (at.id ? i * .5 : x + i * cw), at.y + (at.id ? j * .5 : y + j * ch), at.id, t.dark, t.light);
                if (c.a) pen.quad(x + i * cw, y + j * ch, cw + .03, ch + .03, c);
            }
            return;
        }
        if (f.pale <= .001) return pen.quad(x, y, w, h, hex(t.dark));
        if (f.pale >= .999) return pen.quad(x, y, w, h, hex(t.light));
        const int n = max(1, int(std::ceil(w / 1.3)));
        for (int i = 0; i < n; ++i) {
            const qreal cx = x + w * i / n, cw = w / n + (i + 1 < n ? .04 : 0);
            const qreal cut = clamp(tide - lift + .9 * sin((cx + 20) * 2.7) + .35 * sin(f.time * 3 + cx) - y, 0., h);
            pen.quad(cx, y, cw, cut, hex(t.dark)); pen.quad(cx, y + cut, cw, h - cut, hex(t.light));
            if (cut > 0 && cut < h) pen.quad(cx, y + cut - .16, cw, min(.42, h - cut + .16), hex(0xff8b9b));
        }
    };

    // The wing is a chain. Each piece bends a little later than the one before
    // it, and the wing tucks in on the way up, the way a real bat's does.
    struct { qreal x, y, w, h; } wing[cols];
    const qreal tuck = max(0., cos(f.phase)) * .26 * amp * (1 - fold);
    qreal wx = 0, wy = 0;
    for (int i = 0; i < cols; ++i) {
        const qreal s = (i + .5) / cols;
        const qreal open = (.16 + raise) * (1 - s * .9) + amp * .78 * sin(f.phase - 1.15 * s) * (1 - .25 * s);
        const qreal a = open * (1 - fold) - fold * (.35 + .5 * s);
        const qreal w = (1 - tuck * (.5 + s)) * (1 - fold * .76) * max(.35, cos(a));
        wy -= sin(a) * (1 - fold * .82);
        const qreal billow = -.55 * amp * cos(f.phase - .8 - 1.2 * s) * s * (1 - fold);
        wing[i] = {wx, wy, w, max(1.4, chord[i] * (1 - fold * .12 * s) + notch[i] * (1 - fold * .5) + billow)};
        wx += w;
    }

    if (forming && form < .82) {                        // bones first, with the veins growing over them
        using namespace anatomy;
        const Rgba bone = hex(0xf1e8d5), shade = hex(0xc9b99c), hollow = hex(0x140d13);
        auto set = [&](qreal x, qreal y, qreal w, qreal h, qreal order, Rgba c) {       // each piece drops into place
            const qreal k = part(form, boneAt + (boneEnd - boneAt - .035) * order, boneAt + (boneEnd - boneAt - .035) * order + .035); if (k <= 0) return;
            for (uchar *v : {&c.r, &c.g, &c.b, &c.a}) *v = uchar(*v * k);
            pen.quad(x, y - (1 - k) * (1 - k) * 2.2, w, h, c); };
        const qreal v = part(form, veinAt, veinEnd), pulse = std::pow(max(0., sin(f.time * 7)), 3);
        pen.t = base;
        for (int side : {0, 1}) {                       // arm bone, knuckles and the long fingers
            auto X = [&](qreal x, qreal w) { return side ? 9.6 + x : .4 - x - w; };
            for (int i = 0; i < cols; ++i) set(X(wing[i].x, wing[i].w) - .03, 5.5 + wing[i].y, wing[i].w + .06, .55, .35 + .5 * i / cols, i % 3 == 2 ? shade : bone);
            const QPointF wrist(X(wing[3].x, 0), 5.7 + wing[3].y);
            for (int n = 0; n < 4; ++n) {               // the fingers fan out from the wrist to the points of the wing
                const int i = std::array{0, 3, 6, 8}[n]; const auto &p = wing[i]; const QPointF tip(X(p.x + p.w * (n == 3 ? .8 : .5), 0), 5.3 + p.y + p.h - .2), d = tip - wrist; const qreal len = hypot(d.x(), d.y());
                for (qreal s = 0; s < len; s += .3) { const QPointF q = wrist + d * (s / len) + QPointF(0, -.5 * sin(M_PI * s / len) * (n - .5) * .4); set(q.x() - .19, q.y() - .19, .38, .38, min(1., .5 + .45 * s / len), s > len * .6 ? shade : bone); }
                const QPointF k = wrist + d * .52; set(k.x() - .3, k.y() - .45, .6, .6, .75, bone);
            }
            set(wrist.x() - .5, wrist.y() - .5, 1, 1, .5, bone);
        }
        for (qreal x : {1., 3., 6., 8.}) { set(x + .3, 10.9, .4, 1.1, .5, shade); set(x + .05, 11.7, .9, .3, .55, bone); }
        for (int j = 0; j < 14; ++j) for (int i = 0; i < 20; ++i) {
            const char ch = skeleton[j][i]; if (ch == '.') continue;
            set(i * .5, 4 + j * .5, .52, .52, clamp(.6 * reach(i * .5, 4 + j * .5) + .3 * grain(i, j), 0., 1.), ch == 'o' ? hollow : ch == '+' ? shade : bone);
        }
        auto run = [&](const Vessel &l, bool mirror) { const qreal k = part(v, l.from, l.to); if (k > 0) crawl(pen, l.p, k, .27, l.blue ? hex(blueVein) : blend(redVein, redLit, pulse), mirror); };
        for (const Vessel &l : vessels()) { run(l, false); run(l, true); }
        if (v > 0) {
            for (int side : {0, 1}) {                   // out along the arm and down between the fingers
                auto X = [&](qreal x) { return side ? 9.6 + x : .4 - x; };
                std::vector<QPointF> arm; for (int i = 0; i < cols; ++i) arm.push_back({X(wing[i].x + wing[i].w / 2), 6 + wing[i].y + .15 * (i % 2)});
                crawl(pen, arm, part(v, .3, .85), .27, blend(redVein, redLit, pulse));
                for (int i : {1, 2, 4, 5, 7}) { const auto &p = wing[i]; const qreal m = p.x + p.w / 2; crawl(pen, {{X(m), 6 + p.y}, {X(m + .3), 6 + p.y + p.h * .35}, {X(m - .15), 6 + p.y + p.h * .75}}, part(v, .35 + .055 * i, .65 + .045 * i), .22, i % 2 ? hex(blueVein) : hex(redVein)); }
            }
const qreal u = (.26 + .07 * pulse) * min(1., v * 8);                // a small heart that beats
            pen.quad(5 - u * 5, 10.3 - u * 5, u * 10, u * 10, hex(0xff2f49, .16 + .16 * pulse));
            constexpr const char *heart[] = {".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."};
            for (int y = 0; y < 6; ++y) for (int x = 0; x < 7; ++x) if (heart[y][x] == '#') pen.quad(5 + (x - 3.5) * u, 10.3 + (y - 3) * u, u + .02, u + .02, y < 2 && x == 1 ? hex(0xffb3bd) : hex(0xff2f49));
        }
        for (int side : {0, 1}) {                       // the ears are gristle, not bone
            QTransform e = base; e.translate(side ? 8 : 2, 4.6); e.rotate(f.ear + (side ? 1 : -1) * f.perk); e.scale(side ? -1 : 1, 1); e.translate(-2, 0); pen.t = e;
            const Rgba gristle = hex(0xd8cbb4);
            for (qreal y = .4; y > -4.5; y -= .5) set(.05, y - .1, .62, .54, .5 - y * .09, y < -2.4 ? shade : bone);
            for (const auto &q : {QPointF(.4, -4.6), QPointF(1.1, -4.6), QPointF(1.75, -4.2), QPointF(2.1, -3.6), QPointF(2.7, -3.2), QPointF(3.1, -2.6), QPointF(3.6, -2.2), QPointF(3.6, -1.6), QPointF(3.6, -1), QPointF(3.6, -.4)}) set(q.x(), q.y(), .56, .56, .85 + q.y() * .02, gristle);
            if (v > 0) { crawl(pen, {{2, .4}, {1.2, -1}, {1.1, -3.9}}, part(v, .5, 1), .25, blend(redVein, redLit, pulse)); crawl(pen, {{1.3, -1.4}, {2.3, -2}, {2.5, -3}}, part(v, .7, 1), .22, hex(blueVein)); }
        }
    }

    for (const bool rim : {true, false}) {          // first the thin edge that shows on dark wallpapers, then the bat
        const qreal g = rim ? .24 : 0, o = .05;     // o: neighbours overlap a hair so no gaps show
        pen.t = base;
        for (int side : {0, 1}) { const Pose pose = poseOf(f, side); if (pose.hidden) continue;
          pen.t = pose.t * base; const bool wasForming = forming; const qreal wasForm = form; if (pose.form < 1) { forming = true; form = pose.form; } gone = pose.gone;
          for (const auto &p : wing) {
            const int col = int(&p - wing); at = {rim ? anatomy::Rim : anatomy::Membrane, side ? 10 + col * .8 : -col * .8, 5.4, 1 + col + side * 10};
            const qreal x = side ? 9.6 + p.x : .4 - p.x - p.w;
            put(x - g - o, 5.4 + p.y - g, p.w + 2 * (g + o), p.h + 2 * g, rim ? edge : skin);
            if (!rim) { at.kind = anatomy::Arm; put(x - o, 5.4 + p.y, p.w + 2 * o, 1.15, arm); }
          }
          forming = wasForming; form = wasForm; gone = 0; }
        pen.t = base;
        at = {rim ? anatomy::Rim : anatomy::Trunk, 0, 0, 0};
        for (qreal x : {1., 3., 6., 8.})
            put(x + f.foot * .5 - g, 10.6 - g, 1 + 2 * g, 1.4 + abs(f.foot) * .2 + 2 * g, rim ? edge : body);
        for (int side : {0, 1}) {
            QTransform e = base;
            e.translate(side ? 8 : 2, 4.6); e.rotate(f.ear + (side ? 1 : -1) * f.perk); e.scale(side ? -1 : 1, 1); e.translate(-2, 0);
            pen.t = e;
            constexpr qreal outer[3][4] = {{0, -4.6, 2, 5.4}, {2, -3.6, 1, 3.8}, {3, -2.6, 1, 2.8}};
            for (const auto &q : outer) { at = {rim ? anatomy::Rim : anatomy::Trunk, side ? 10 - q[0] - q[2] : q[0], q[1] + 4.6, 30 + side}; put(q[0] - g - o, q[1] - g, q[2] + 2 * (g + o), q[3] + 2 * g, rim ? edge : body, 4.6); }
            if (!rim) { at = {anatomy::EarIn, side ? 8. : 1., 1, 34 + side}; put(1 - o, -3.6, 1 + 2 * o, 3, inner, 4.6); put(2 - o, -2.6, 1 + o, 2, inner, 4.6); }
        }
        pen.t = base; at = {rim ? anatomy::Rim : anatomy::Trunk, 0, 0, 0};
        put(-g, 4.8 - g, 10 + 2 * g, 6.2 + 2 * g, rim ? edge : body);
        put(1 - g, 4 - g, 8 + 2 * g, (rim ? 1 : 2) + 2 * g, rim ? edge : body);
    }
    if (f.torn()) drawShoulders(pen, f, base);
    if (forming && form > anatomy::fleshAt && form < .95) {             // veins still show on the flesh, and faintly through bare skin
        const qreal o = form < anatomy::skinAt ? .5 : .5 - .34 * anatomy::part(form, anatomy::skinAt, .70); pen.t = base;
        for (const auto &l : anatomy::vessels()) for (bool m : {false, true}) crawl(pen, l.p, 1 - anatomy::part(form, .8, .95), .25, l.blue ? hex(0x3d6fd0, o) : hex(0xd0203c, o), m);
    }
}

#include "hound.h"

// Light adds to what is behind it. Leaving the see-through value at zero does that.
static Rgba light(qreal r, qreal g, qreal b, qreal o, qreal solid = 0) { o = clamp(o, 0., 1.); return {uchar(r * o), uchar(g * o), uchar(b * o), uchar(255 * o * solid)}; }

static void glowLine(Pen &pen, const QTransform &t, const std::vector<QPointF> &p, const std::vector<double> &at, qreal from, qreal upto, qreal width, qreal halo, Rgba core, Rgba soft, qreal thin = 1) {
    if (p.size() < 2 || upto <= max(from, at.front())) return;
    const Rgba none{0, 0, 0, 0};
    std::vector<QPointF> q; q.reserve(p.size());
    for (size_t i = 0; i < p.size(); ++i) {
        if (i + 1 < p.size() && at[i + 1] <= from) continue;           // this part is drawn by the brighter line
        if (at[i] <= from && i + 1 < p.size()) { q.push_back(t.map(p[i] + (p[i + 1] - p[i]) * ((from - at[i]) / max(1e-9, at[i + 1] - at[i])))); continue; }
        if (at[i] <= upto || i == 0) { q.push_back(t.map(p[i])); continue; }
        const qreal k = (upto - at[i - 1]) / max(1e-9, at[i] - at[i - 1]); q.push_back(t.map(p[i - 1] + (p[i] - p[i - 1]) * k)); break;
    }
    const size_t n = q.size(); if (n < 2) return;
    auto side = [&](size_t i) {                         // points outward from the line, evened out at each corner
        const QPointF d = q[min(n - 1, i + 1)] - q[i ? i - 1 : 0]; const qreal l = max(1e-6, hypot(d.x(), d.y())); return QPointF(-d.y() / l, d.x() / l); };
    auto add = [&](QPointF a, QPointF b, QPointF c, QPointF d, Rgba ab, Rgba cd) {
        const QPointF pt[4] = {a, b, c, d}; const Rgba cl[4] = {ab, ab, cd, cd};
        for (int i : {0, 1, 2, 1, 3, 2}) { QSGGeometry::ColoredPoint2D v; v.set(pt[i].x(), pt[i].y(), cl[i].r, cl[i].g, cl[i].b, cl[i].a); pen.v.push_back(v); } };
    for (size_t i = 0; i + 1 < n; ++i) {
        const QPointF s0 = side(i), s1 = side(i + 1), a = q[i], b = q[i + 1];
        // Lines lying flat look thinner where they run sideways. The very edge fades over one dot, so it looks smooth.
        const QPointF h0(s0.x() * halo, s0.y() * halo * thin), h1(s1.x() * halo, s1.y() * halo * thin), w0(s0.x() * width, s0.y() * width * thin), w1(s1.x() * width, s1.y() * width * thin), f0 = s0 * .35, f1 = s1 * .35;
        add(a, b, a + h0, b + h1, soft, none); add(a, b, a - h0, b - h1, soft, none);
        add(a - w0 + f0, b - w1 + f1, a + w0 - f0, b + w1 - f1, core, core); add(a + w0 - f0, b + w1 - f1, a + w0 + f0 * 1.8, b + w1 + f1 * 1.8, core, none); add(a - w0 + f0, b - w1 + f1, a - w0 - f0 * 1.8, b - w1 - f1 * 1.8, core, none);
    }
}

static void drawSeal(Pen &pen, const Flyer &f, qreal cx, qreal cy) {
    const qreal c = f.cell, beat = f.spell == Flyer::Chanting ? f.mouth : 0;
    if (f.spell != Flyer::None && f.spell != Flyer::Taken) {
        qreal size = sealR, drop = 0, o = f.dim;
        if (f.spell == Flyer::Chanting) { const qreal k = clamp(f.castT / .7, 0., 1.); size *= .75 + .25 * (1 - std::pow(1 - k, 3)); o *= k; }
        const bool rush = f.spell == Flyer::Resolving || (f.spell == Flyer::Rite && f.hound), rite = f.spell == Flyer::Rite;
        if (rite) { const qreal k = clamp(f.castT / .7, 0., 1.); size *= .75 + .25 * (1 - std::pow(1 - k, 3)); o *= k; }
        if (rush) {              // draws back, then rushes into him
            const qreal k = clamp((f.endT - .55) / .5, 0., 1.); size *= (1 + .08 * sin(min(1., f.endT / .55) * M_PI)) * (1 - k * k * k); drop = k * k * k; o = f.endT < 1.05 ? 1 : 0; }
        size *= 1 + .02 * beat + .03 * f.flare;
        if (o > .003 && size > .01) {
            const QTransform lie(1, 0, 0, 0, sealFlat, -.13, 0, 0, 1);      // it lies flat under him, so the near edge is bigger
            QTransform still = lie * QTransform::fromScale(size * c, size * c) * QTransform::fromTranslate(cx + f.sealX * c, cy + (sealDown * (1 - drop) + f.sealY) * c);
            if (rush) still.rotate(std::pow(clamp((f.endT - .5) / .55, 0., 1.), 2) * 200);
            QTransform turning = still; turning.rotate(f.spin);
            const qreal seen = clamp(f.castT / (rite ? 1.1 : 2.2), 0., 1.), done = rush ? min(1., f.shown + f.endT / .5) : f.shown;
            const qreal hot = .75 + .25 * beat + .5 * f.flare, w = .2 * c, halo = (1.15 + .5 * beat + 1.2 * f.flare) * c;
            const Rgba dimCore = light(150, 22, 44, .75 * o, .5), dimSoft = light(255, 30, 60, .13 * o * hot);
            const Rgba core = light(255, 238, 242, o, .8), soft = light(255, 62, 92, .42 * o * hot);
            auto both = [&](const QTransform &t, const Stroke &s, qreal width) {
                glowLine(pen, t, s.p, s.at, done, seen, width, halo * .7, dimCore, dimSoft, .5); glowLine(pen, t, s.p, s.at, 0, done, width * 1.1, halo, core, soft, .5); };
            static const std::vector<Stroke> rings = [] {
                std::vector<Stroke> r; for (qreal k : {1., .955, .772}) { Stroke s; const int n = 84; for (int i = 0; i <= n; ++i) { const qreal a = 2 * M_PI * i / n - M_PI / 2; s.p.push_back({k * cos(a), k * sin(a)}); s.at.push_back(qreal(i) / n); } r.push_back(s); } return r; }();
            {                                           // a curtain of light stands on the circle
                const Stroke &r = rings[0]; const size_t n = r.p.size(); const qreal tall = (7 + 5 * f.shown + 2 * beat + 7 * f.flare) * c * (1 - drop);
                for (size_t i = 0; i + 1 < n; i += 2) {
                    const size_t j = min(n - 1, i + 2); if (r.at[i] > seen) break;
                    const QPointF a = still.map(r.p[i]), b = still.map(r.p[j]); const bool on = r.at[i] < done; const qreal wave = .75 + .25 * sin(i * .55 + f.time * 3), v = (on ? .3 : .13) * o * hot * wave;
                    const Rgba lo = on ? light(255, 120, 145, v) : light(255, 30, 60, v), none{0, 0, 0, 0}; const QPointF up(0, -tall * wave);
                    const QPointF pt[4] = {a, b, a + up, b + up}; const Rgba cl[4] = {lo, lo, none, none};
                    for (int k : {0, 1, 2, 1, 3, 2}) { QSGGeometry::ColoredPoint2D q; q.set(pt[k].x(), pt[k].y(), cl[k].r, cl[k].g, cl[k].b, cl[k].a); pen.v.push_back(q); }
                }
            }
            both(still, rings[0], w * 1.3); both(still, rings[1], w * .7); both(still, rings[2], w);
            for (const Stroke &s : seal::figure()) both(still, s, w);
            for (int i = 0; i < 8; ++i) {               // his name circles the seal and lights up letter by letter
                const auto &l = seal::name[i]; const qreal lit = clamp(done * 8 - i, 0., 1.), show = clamp(seen * 8 - i, 0., 1.); if (show <= 0) continue;
                QTransform t = turning; t.rotate(l.angle); t.translate(0, -.864); t.scale(.0225, .0225); t.translate(-2.5, -3.5); pen.t = t;
                const Rgba on = light(150 + 105 * lit, 22 + 216 * lit, 44 + 198 * lit, o * show * (.75 + .25 * lit), .6);
                if (lit > .5) pen.quad(-1.2, -1.2, 7.4, 9.4, light(255, 62, 92, .1 * o * hot));
                for (int y = 0; y < 7; ++y) for (int x = 0; x < 5; ++x) if (l.rows[y][x] == '#') { int n = 1; while (x + n < 5 && l.rows[y][x + n] == '#') ++n; pen.soft(x, y, n, 1, on); x += n; }
            }
        }
    }
}

static void drawSparks(Pen &pen, const Flyer &f, qreal cx, qreal cy) {
    const qreal c = f.cell;
    if (f.burst < 1.3) {                                // the spell lands: rings of light and a flash
        for (int i = 0; i < 3; ++i) {
            const qreal k = (f.burst - i * .11) / (.75 + i * .12); if (k <= 0 || k >= 1) continue;
            const qreal r = (3 + (14 + i * 2) * (1 - std::pow(1 - k, 3))) * c, o = std::pow(1 - k, 1.6);
            Stroke s; for (int j = 0; j <= 72; ++j) { const qreal a = 2 * M_PI * j / 72; s.p.push_back({cx + r * cos(a), cy - 1 * c + r * sin(a)}); s.at.push_back(j / 72.); }
            glowLine(pen, QTransform(), s.p, s.at, -1, 1, .28 * c * (1 - k) + .5, 2.2 * c, light(255, 240, 244, o, .7), light(255, 80, 110, .5 * o));
        }
        const qreal k = clamp(f.burst / .5, 0., 1.), o = std::pow(1 - k, 2);
        for (int i = 0; i < 12 && o > .01; ++i) {       // rays
            const qreal a = i * M_PI / 6 + .2, far = (8 + 9 * k + (i % 2) * 4) * c, wide = .13; const QPointF m(cx, cy - c);
            const qreal near = 7.5 * c; const Rgba lit = light(255, 225, 232, .6 * o), none{0, 0, 0, 0}; if (far <= near) continue;
            const QPointF l(cos(a - wide), sin(a - wide)), r(cos(a + wide), sin(a + wide)), p[4] = {m + l * near, m + r * near, m + l * far, m + r * far}; const Rgba cl[4] = {lit, lit, none, none};
            for (int j : {0, 1, 2, 1, 3, 2}) { QSGGeometry::ColoredPoint2D v; v.set(p[j].x(), p[j].y(), cl[j].r, cl[j].g, cl[j].b, cl[j].a); pen.v.push_back(v); }
        }
    }
    pen.t = QTransform();
    for (const auto &m : f.motes) {
        const qreal k = m.age / m.life, o = min(1., k * 8) * (1 - k * k), s = m.size * c * (1 - .4 * k), x = cx + m.x * c, y = cy + m.y * c;
        if (m.gold) { const qreal z = m.size * c; pen.quad(x - z / 2, y - z / 2, z, z, hex(sin(m.age * 40) > 0 ? 0xf0cd74 : 0xa67c35, k < .8 ? 1 : 0)); continue; }
        if (m.gore) { const qreal z = m.size * c; pen.quad(x - z / 2, y - z / 2, z, z, hex(int(m.life * 1e4) % 3 ? 0xb81a33 : 0x7d1528, k < .8 ? 1 : 0)); continue; }
        if (!m.ash) pen.quad(x - s * 1.5, y - s * 1.5, s * 3, s * 3, light(255, 50, 80, .16 * o));
        pen.quad(x - s / 2, y - s / 2, s, s, m.ash ? hex(0x3a3242, o) : m.white ? light(255, 240, 244, o, .9) : light(255, 47, 73, o, .9));
    }
}

#include "door.h"

// Hands the finished shapes to the graphics chip.
static QSGNode *upload(QSGNode *old, const Pen &pen) {
    if (pen.v.empty()) { delete old; return nullptr; }      // Qt can lose track of a drawing that starts out empty and fills up later
    auto *node = static_cast<QSGGeometryNode *>(old);
    if (!node) {
        node = new QSGGeometryNode;
        auto *geo = new QSGGeometry(QSGGeometry::defaultAttributes_ColoredPoint2D(), 0);
        geo->setDrawingMode(QSGGeometry::DrawTriangles); geo->setVertexDataPattern(QSGGeometry::StreamPattern);
        node->setGeometry(geo); node->setFlag(QSGNode::OwnsGeometry);
        auto *m = new QSGVertexColorMaterial; m->setFlag(QSGMaterial::Blending);
        node->setMaterial(m); node->setFlag(QSGNode::OwnsMaterial);
    }
    auto *geo = node->geometry();
    if (geo->vertexCount() != int(pen.v.size())) geo->allocate(int(pen.v.size()));
    std::copy(pen.v.begin(), pen.v.end(), geo->vertexDataAsColoredPoint2D());
    node->markDirty(QSGNode::DirtyGeometry);
    return node;
}

double BatView::worst = 0; size_t BatView::most = 0;

QSGNode *BatView::updatePaintNode(QSGNode *old, UpdatePaintNodeData *) {
    if (!f) { delete old; return nullptr; }
    QElapsedTimer cost; cost.start();
    Pen pen;
    const qreal c = f->cell, open = 1 - clamp(f->fold, 0., 1.);
    const qreal sq = f->squash + .032 * f->power * cos(f->phase + .6);
    QTransform t;                                        // the middle of the body sits in the middle of this item
    t.translate(width() / 2, height() / 2 - 1.05 * c * f->power * cos(f->phase) * open);
    if (f->spell == Flyer::Taken) t.translate(0, f->haul * gate::holeY * c);
    if (f->haul != 0) { const qreal s = 1 - gate::shrink * f->haul; t.scale(s, s); }
    t.rotate(f->tilt); t.translate(0, 5 * c); t.scale(c * (1 + sq * .8), c * (1 - sq)); t.translate(-5, -12);
    pen.v.reserve(spell || sparks ? 24000 : 2600);
    if (spell) drawSeal(pen, *f, width() / 2, height() / 2); if (sparks) drawSparks(pen, *f, width() / 2, height() / 2); if (!spell && !sparks) {
        auto him = [&] { if (f->hound || f->change > 0) drawHound(pen, *f, t, f->hound ? 1 : f->change); else { drawBat(pen, *f, t); if (f->flay > 0) drawFlayed(pen, *f, t); if (f->flay < .34) drawFace(pen, *f, t); } };
        if (f->spell == Flyer::Taken) drawGate(pen, *f, QTransform::fromScale(c, c) * QTransform::fromTranslate(width() / 2, height() / 2), t, him); else him();
    }

    QSGNode *node = upload(old, pen);
    worst = std::max(worst, cost.nsecsElapsed() / 1e6); if (pen.v.size() > most) most = pen.v.size();
    return node;
}

// Left half and the middle; the right half mirrors it.
static constexpr const char *emblem[] = {
    "..............##.....", "..............###....", "..............####...", "..#...........####...", "..##..........#####..", ".####.........#######", ".#######......#######",
    "###########.#########", "#####################", "#####################", "#####################", "#####################", "####.################", "###...####.##########",
    "##.....##...#########", "#.......#....########", ".............########", "...............##..##", "....................#"};

// Fire that rises from an eye while he has the controller, block by block. It leans outwards (lean) and changes nine times a second.
template <typename Put> static void burn(const Put &put, qreal x, qreal y, qreal w, qreal lean, qreal fire, qreal time, int seed) {
    const int beat = int(time * 9), tall = int(std::round(fire * (6.5 + 3.5 * anatomy::grain(beat / 2 + seed * 13, seed))));
    put(x - 1.4, y - 1.6, w + 2.8, 6, hex(0xff2f49, .22 * fire));
    for (int r = 0; r < tall; ++r) {
        const qreal up = qreal(r) / tall, wide = max(.8, (w + 1) * (1 - .75 * up)), sway = lean * (.25 * r + .075 * r * r) + (anatomy::grain(beat + r * 3, seed * 5 + r) - .5) * (.4 + 1.2 * up);
        if (r > 4 && anatomy::grain(beat * 3 + r, seed * 11) < .3) continue;          // sparks come loose near the top
        put(x + w / 2 - wide / 2 + sway, y - r - .4, wide, 1.02, hex(r < 1 ? 0xffe2c4 : up < .4 ? 0xffa04e : up < .7 ? 0xff6a3a : 0xff3a3a, fire * (1 - .3 * up)));
    }
}

// The heads come from the same blocks as the big one, one block to a dot, so he can shrink into it without a jump.
static void drawHeads(Pen &pen, qreal d, qreal form, qreal mouth, qreal awake, int look, bool shut, qreal time, qreal fire) {
    using namespace hound; const qreal e = max(1., std::round(d * .5)) / d;
    auto put = [&](qreal x, qreal y, qreal w, qreal h, Rgba c) { pen.quad((x + 3) * d, (y + 1) * d, w * d, h * d, c); };
    auto draw = [&](const Rows &rows, int ox, int oy, bool flip, bool mirror) {
        const int h = int(rows.size()), n = int(strlen(rows[0])), w = mirror ? 2 * n : n;
        auto at = [&](int x, int y) { if (x < 0 || y < 0 || x >= w || y >= h) return '.'; if (flip) x = w - 1 - x; if (mirror && x >= n) x = 2 * n - 1 - x; return rows[y][x]; };
        for (int edge : {1, 0}) for (int y = 0; y < h; ++y) for (int x = 0; x < w; ++x) {
            const char c = at(x, y); if (c == '.' || (edge && at(x - 1, y) != '.' && at(x + 1, y) != '.' && at(x, y - 1) != '.' && at(x, y + 1) != '.')) continue;
            const int X = ox + x, Y = oy + y; const qreal g = anatomy::grain(X + 7, Y);
            const qreal when = .04 + .70 * (.62 * hypot((X - 20) / 22., (Y - 10) / 14.) / 1.25 + .38 * g); if (form < when) continue;     // bone, then flesh, then black
            const bool raw = form < 1 && form < when + .24;
            if (edge) { if (!raw) put(X - e, Y - e, 1 + 2 * e, 1 + 2 * e, hex(0x8d7f9c)); continue; }
            put(X, Y, 1, 1, !raw ? hex(dark(c)) : form < when + .12 ? hex(0xf1e8d5) : hex(g > .5 ? 0xc22a42 : 0x8c1a2f));
        }
    };
    auto open = [&](int i) { return int(std::round(2 * clamp((i == 1 ? mouth : mouth * (.35 + .65 * abs(sin(time * 7 + i * 1.9)))) * 1.25, 0., 1.))); };
    for (int s : {0, 1}) {
        const int j = open(s ? 2 : 0);
        draw(neck, s ? 23 : 9, 15, !s, false); draw(sideJaw, s ? 34 : -1, 15 + j, s, false); draw(side, s ? 26 : -2, 3, s, false);
        if (j && form >= .93) put(s ? 36 : 0, 16, 4, j - 1, hex(0x7d1528));
    }
    const int j = open(1); draw(midJaw, 16, 17 + j, false, true); draw(mid, 11, 0, false, true); if (j && form >= .93) put(17, 18, 6, j - 1, hex(0x7d1528));
    if (form < .93) return;
    for (const auto &q : {QPointF(4, 10), QPointF(34, 10), QPointF(15, 9), QPointF(23, 9)}) {
        const qreal h = q.y() < 10 ? 4 : 3, x = q.x() + (q.y() < 10 ? look : 0);
        if (shut) { put(x, q.y() + h / 2 - .4, 2, .8, hex(0xff2f49)); continue; }
        if (awake > .5) put(x - .7, q.y() - .7, 3.4, h + 1.4, hex(0xff2f49, .3 * awake));
        put(x, q.y(), 2, h, fire > .05 ? blend(0xff5468, 0xffe2c4, fire) : blend(0xe3263f, 0xff5468, awake));
        if (fire > .05) burn(put, x, q.y(), 2, q.x() < 20 ? -1 : 1, fire, time, int(q.x()));
    }
}

QSGNode *Emblem::updatePaintNode(QSGNode *old, UpdatePaintNodeData *) {
    if (hound) { Pen pen; drawHeads(pen, std::round(dot), form, mouth, awake, look, shut, time, fire); return upload(old, pen); }
    constexpr int W = 41, H = 19;
    auto full = [](int x, int y) { if (x < 0 || y < 0 || x >= W || y >= H) return false; return emblem[y][x > 20 ? 40 - x : x] == '#'; };
    Pen pen; const qreal d = std::round(dot); auto put = [&](qreal x, qreal y, qreal w, qreal h, Rgba c) { pen.quad((x + 1) * d, (y + 1) * d, w * d, h * d, c); };
    for (int y = -1; y <= H; ++y) for (int x = -1; x <= W; ++x) {
        const bool in = full(x, y), rim = !in && (full(x - 1, y) || full(x + 1, y) || full(x, y - 1) || full(x, y + 1));
        if (!in && !rim) continue;
        const int m = x > 20 ? 40 - x : x;
        // he comes together from the middle out: bone, then flesh, then black
        const qreal when = .04 + .70 * (.62 * hypot((x - 20) / 20., (y - 10) / 14.) / 1.25 + .38 * anatomy::grain(x, y)); if (form < when) continue;
        if (form < 1 && form < when + .12) { if (in) put(x, y, 1, 1, hex(0xf1e8d5)); continue; }
        if (form < 1 && form < when + .24) { if (in) put(x, y, 1, 1, hex(anatomy::grain(y, x) > .5 ? 0xc22a42 : 0x8c1a2f)); continue; }
        if (rim) { put(x, y, 1, 1, hex(0x8d7f9c, .95)); continue; }
        const bool head = m >= 14, ear = y >= 1 && y <= 3 && (m == 15 || (m == 16 && y > 1));
        put(x, y, 1, 1, ear ? hex(0xd12c45) : head ? hex(0x1b171f) : !full(x, y - 1) ? hex(0x544a60) : (m == 4 || m == 9) && y > 8 ? hex(0x1f1a25) : hex(0x2e2735));
    }
    if (form >= .93) {
        for (int side : {0, 1}) {
            const qreal x = (side ? 23 : 16) + look;
            if (shut) { put(x, 9, 2, .7, hex(0xff2f49)); continue; }
            if (awake > .5) put(x - .7, 7.3, 3.4, 4.4, hex(0xff2f49, .3 * awake));
            put(x, 8, 2, 3, fire > .05 ? blend(0xff5468, 0xffe2c4, fire) : blend(0xe3263f, 0xff5468, awake));
            if (fire > .05) burn(put, x, 8, 2, side ? 1 : -1, fire, time, side + 1);
        }
        const qreal m = std::round(clamp(mouth, 0., 1.) * 3) ;
        if (m > 0) { put(18, 13, 5, m, hex(0xb81a33)); put(18, 13, 1, min(m, 2.), hex(0xffffff)); put(22, 13, 1, min(m, 2.), hex(0xffffff)); }
        else put(18.5, 13, 4, .6, hex(0x54303c));
    }
    return upload(old, pen);
}
