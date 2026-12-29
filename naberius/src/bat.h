// Naberius: how the bat moves (Flyer) and how it is drawn (BatView).
// Nothing is a fixed picture. Every part is worked out for the moment it is
// shown, so it stays smooth at any refresh rate and any size.
#pragma once
#include <QColor>
#include <QPointF>
#include <QQuickItem>
#include <QVariantList>
#include <vector>
#include <qqmlregistration.h>

class Flyer : public QObject {
    Q_OBJECT
    QML_ELEMENT
    Q_PROPERTY(qreal cell MEMBER cell NOTIFY cellChanged)
    Q_PROPERTY(qreal px MEMBER px NOTIFY moved)
    Q_PROPERTY(qreal py MEMBER py NOTIFY moved)
    Q_PROPERTY(bool perched READ isPerched NOTIFY perchedChanged)
    Q_PROPERTY(QString mood READ getMood WRITE setMood NOTIFY moodChanged)
    Q_PROPERTY(bool lively READ lively NOTIFY moved)
    Q_PROPERTY(bool casting READ isCasting NOTIFY castingChanged)
    Q_PROPERTY(qreal pale MEMBER pale NOTIFY moved)
    Q_PROPERTY(bool hushed MEMBER hushed NOTIFY moved)
    Q_PROPERTY(bool spread MEMBER spread NOTIFY moved)
    Q_PROPERTY(bool hound READ isHound NOTIFY shapeChanged)
    Q_PROPERTY(bool turning READ isTurning NOTIFY shapeChanged)
    Q_PROPERTY(bool taken READ isTaken NOTIFY shapeChanged)     // the door has come for him
    Q_PROPERTY(bool changing READ isChanging NOTIFY moved)      // a wing is off or on its way back, or he is between two shapes
public:
    using QObject::QObject;
    // Fly through these places. With land set, it settles on the last one.
    Q_INVOKABLE void go(const QVariantList &points, bool land);
    Q_INVOKABLE void place(qreal x, qreal y, bool sitting);
    Q_INVOKABLE void step(qreal dt);
    Q_INVOKABLE void speak(qreal seconds) { talk = std::max(talk, seconds); }
    Q_INVOKABLE void lookAt(qreal x, qreal y) { gaze = {x, y}; gazing = true; }
    Q_INVOKABLE void lookAhead() { gazing = false; }
    Q_INVOKABLE void nudge(qreal amount) { squashV += amount; }
    // The mending spell. His body turns white as the work goes on, like a progress bar.
    Q_INVOKABLE void cast();
    Q_INVOKABLE void progress(qreal part) { told01 = std::max(told01, std::min(part, .95)); }
    Q_INVOKABLE void surge() { flare = 1; }     // one step of the work is done
    Q_INVOKABLE void resolve();                 // mended: the spell lands and he is fully white
    Q_INVOKABLE void fizzle();                  // stopped or not fixed: the spell falls apart
    // Built up from bones, veins, flesh, bare skin and then the black, over this many seconds.
    Q_INVOKABLE void grow(qreal seconds);
    Q_INVOKABLE void whole();                   // all there at once, with a bang
    Q_INVOKABLE void mendUp() { growFor = 0; }  // let go early: he pulls himself together quickly
    Q_INVOKABLE void darken() { paleTo = 0; }   // back to his usual self
    // The Go's arms are his wings. One that comes off is torn off him, and strings itself back on later.
    Q_INVOKABLE void tear(int side);            // 0 left, 1 right, as seen on the screen
    Q_INVOKABLE void heal(int side);
    Q_INVOKABLE bool whole(int side) const { return limb[side].state == On || limb[side].state == Healing; }
    Q_INVOKABLE void turn(qreal x, qreal y);    // without wings his seal lifts him to this place and turns him into Cerberus
    Q_INVOKABLE void unturn();                  // and back into the bat
    Q_INVOKABLE void beHound(bool yes);         // at once, whatever was going on
    // Nobody needs him: tentacles drag him through a door (see gate.h). Called back in time, he breaks free; false means he was gone already.
    Q_INVOKABLE void beTaken();
    Q_INVOKABLE bool breakFree();
    // There is only one of him for all devices: the same door, but he goes through it by himself. out: he comes from another one.
    Q_INVOKABLE void slip(bool out);
    bool isHound() const { return hound; }
    bool isTurning() const { return spell == Rite; }
    bool isTaken() const { return spell == Taken; }
    bool isDragged() const { return spell == Taken && !slips; }
    bool isChanging() const { return torn() || spell == Rite || form < 1; }
    bool isCasting() const { return spell == Chanting || spell == Resolving || spell == Fizzling; }
    bool isPerched() const { return perched; }
    bool lively() const;                    // still needs every frame drawn
    QString getMood() const { return mood; }
    void setMood(const QString &m) { if (m != mood) { mood = m; emit moodChanged(); emit moved(); } }

    struct Stop { qreal x, y, speed; };
    qreal cell = 6, px = 0, py = 0, vx = 0, vy = 0;
    qreal time = 0, phase = 0, beat = 3, power = 1;
    qreal tilt = 0, tiltV = 0, ear = 0, earV = 0, foot = 0, footV = 0;
    qreal fold = 0, foldV = 0, squash = 0, squashV = 0, perk = 0, lookX = 0, lookY = 0;
    qreal blinkIn = 2, blinkT = 1, talk = 0, crouch = 0;
    enum Spell { None, Chanting, Resolving, Fizzling, Rite, Taken };
    enum LimbState { On, Tearing, Off, Healing }; struct Limb { LimbState state = On; qreal t = 0; }; Limb limb[2];
    static constexpr qreal snapAt = .55, tearFor = 1.3, healFor = 2.7;
    static constexpr qreal ajar = 2.8, through = .42; bool slips = false, comes = false;       // slips: by himself. comes: out of it. ajar: when the door stands open, and how long he takes
    bool hound = false; qreal regrow = 0;       // regrow: how much of the lost head is still missing after he got away
    qreal haul = 0, flay = 0;     // haul: how far he has been dragged in. flay: how much of the skin is off his skull
    qreal change = 0, pain = 0, lean = 0, riseX = 0, riseY = 0;       // change: how far he has turned, 1 is all of him
    bool torn() const { return limb[0].state != On || limb[1].state != On; }
    bool wingless() const { return hound || spell == Rite || (limb[0].state == Off && limb[1].state == Off); }
    struct Mote { qreal x, y, vx, vy, age, life, size; bool white, homing, floats = false, gathers = false, ash = false, gore = false, gold = false; };    // small blocks of light, in cells from the bat
    Spell spell = None; qreal castT = 0, endT = 0, told01 = 0, shown = 0, pale = 0, paleTo = 0, flare = 0, spin = 0, dim = 1, sealX = 0, sealY = 0, burst = 9; bool hushed = false, ending = false, spread = false; qreal form = 1, growT = 0, growFor = 0;     // form: how much of him is built, 1 is all of him
    std::vector<Mote> motes;
    qreal mouth = 0, wide = 0, happy = 0, glow = 0, shut = 0;
    qreal blink() const { return std::max(shut, std::max(0., 1 - std::abs(blinkT - .075) / .075)); }
signals:
    void moved(); void perchedChanged(); void moodChanged(); void cellChanged();
    void arrived(); void landed(); void castingChanged(); void resolved(); void faded(); void shapeChanged(); void turned(); void healed(); void swallowed();
private:
    void tick(qreal dt); void magic(qreal dt); void limbs(qreal dt); void gore(int side, int n, qreal force); bool finish = false; void mote(qreal x, qreal y, qreal vx, qreal vy, qreal life, qreal size, bool white, bool homing = false);
    QList<Stop> route; bool landing = false, perched = false, told = false, gazing = false;
    QPointF gaze; QString mood = QStringLiteral("calm");
};

class BatView : public QQuickItem {
    Q_OBJECT
    QML_ELEMENT
    Q_PROPERTY(bool spell MEMBER spell)         // draws the seal instead of the bat
    Q_PROPERTY(bool sparks MEMBER sparks)       // draws the loose light and the burst
    Q_PROPERTY(Flyer *flyer READ getFlyer WRITE setFlyer NOTIFY flyerChanged)
public:
    explicit BatView(QQuickItem *parent = nullptr) : QQuickItem(parent) { setFlag(ItemHasContents); }
    Flyer *getFlyer() const { return f; }
    void setFlyer(Flyer *n) {
        if (n == f) return;
        if (f) f->disconnect(this);
        f = n;
        if (f) connect(f, &Flyer::moved, this, &QQuickItem::update);
        update(); emit flyerChanged();
    }
    static double worst; static size_t most;    // the slowest drawing and the most points, for testing
signals:
    void flyerChanged();
protected:
    QSGNode *updatePaintNode(QSGNode *old, UpdatePaintNodeData *) override;
private:
    Flyer *f = nullptr; bool spell = false, sparks = false;
};

// The small emblem he shows during a game: the bat, or the heads of Cerberus. Only the faces move.
class Emblem : public QQuickItem {
    Q_OBJECT
    QML_ELEMENT
    Q_PROPERTY(qreal dot MEMBER dot NOTIFY changed)         // the size of one block
    Q_PROPERTY(qreal form MEMBER form NOTIFY changed)       // how much of him is there
    Q_PROPERTY(qreal mouth MEMBER mouth NOTIFY changed)
    Q_PROPERTY(qreal awake MEMBER awake NOTIFY changed)     // how bright the eyes are
    Q_PROPERTY(int look MEMBER look NOTIFY changed)
    Q_PROPERTY(bool shut MEMBER shut NOTIFY changed)
    Q_PROPERTY(bool hound MEMBER hound NOTIFY changed)      // the three heads of Cerberus instead of the bat
    Q_PROPERTY(qreal time MEMBER time NOTIFY changed)       // moves the outer heads' jaws while he talks, and the fire
    Q_PROPERTY(qreal fire MEMBER fire NOTIFY changed)       // his eyes burn while he has the controller
public:
    explicit Emblem(QQuickItem *parent = nullptr) : QQuickItem(parent) { setFlag(ItemHasContents); connect(this, &Emblem::changed, this, &QQuickItem::update); }
signals:
    void changed();
protected:
    QSGNode *updatePaintNode(QSGNode *old, UpdatePaintNodeData *) override;
private:
    qreal dot = 5, form = 1, mouth = 0, awake = 0, time = 0, fire = 0; int look = 0; bool shut = false, hound = false;
};
