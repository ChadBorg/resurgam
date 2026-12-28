// His windows show what Claude wrote. A picture in there would be fetched by itself, from
// any address, and an address can carry words out. So the windows get no network at all.
// He reaches Claude through another program.
#pragma once
#include <QNetworkAccessManager>
#include <QNetworkRequest>
#include <QQmlEngine>
#include <QQmlNetworkAccessManagerFactory>

class Offline : public QQmlNetworkAccessManagerFactory {
    struct Nowhere : QNetworkAccessManager {
        using QNetworkAccessManager::QNetworkAccessManager;
        QNetworkReply *createRequest(Operation what, const QNetworkRequest &, QIODevice *out) override { return QNetworkAccessManager::createRequest(what, QNetworkRequest(), out); }
    };
public:
    QNetworkAccessManager *create(QObject *parent) override { return new Nowhere(parent); }
    static void keep(QQmlEngine &engine) { static Offline all; engine.setNetworkAccessManagerFactory(&all); }
};
