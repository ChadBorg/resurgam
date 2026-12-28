// Listens through the microphone and turns speech into text on this device.
// Nothing recorded leaves it, and the recording is deleted straight after.
#pragma once
#include <QObject>
#include <QProcess>

class Voice : public QObject {
    Q_OBJECT
    Q_PROPERTY(bool listening READ isListening NOTIFY listeningChanged)
    Q_PROPERTY(qreal level READ getLevel NOTIFY levelChanged)
public:
    explicit Voice(QObject *parent = nullptr);
    ~Voice() override { cancel(); }
    bool isListening() const { return listening; }
    qreal getLevel() const { return level; }
    Q_INVOKABLE void listen();
    Q_INVOKABLE void finish();      // done talking: turn it into text
    Q_INVOKABLE void cancel();
    static QString model();                             // what he understands speech with, once it is downloaded
    static bool there() { return !model().isEmpty() && !program().isEmpty(); }          // whether he can hear
    Q_INVOKABLE bool ready() const { return there(); }
    void feed(const QByteArray &pcm);
signals:
    void listeningChanged(); void levelChanged();
    void understanding();           // recording is over, working out the words
    void heard(const QString &text);
    void nothing();                 // nobody spoke
private:
    void setListening(bool b) { if (b != listening) { listening = b; emit listeningChanged(); } }
    static QString program();
    QProcess mic, whisper; QByteArray sound, partial;
    qreal level = 0, floor = 0; bool listening = false; int loudMs = 0, quietMs = 0, totalMs = 0;
};
